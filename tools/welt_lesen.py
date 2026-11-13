# THE BLOCK – gemeinsame Grundlage der Prüfwerkzeuge für die gebaute Welt (13.11.2026, Auftrag 16:37 „schreibe bitte jetzt alle nötigen Prüfungen“).
# Liest eine gebaute Spieldatei und rechnet Höhe, Bodenart (Feld), Brückenplatte und Hindernisse genau wie der Motor (tools/welt_motor.html):
#   hoehe()   = hoehe(x,z)            zwei Dreiecke je Rasterfeld
#   deck()    = deck(x,z)             nächste Brückenlinie innerhalb ihrer halben Breite hw
#   boden()   = bodenY(x,z) ohne Bezug: Platte, wo sie liegt und > Gelände + 0,3 m
#   gesperrt  = blockiert(x,z,r): Körper mit Kollision (k ≠ 0) als Vieleck plus Radius, Türme
# Alles vektorisiert auf Rastern, damit die ganze Welt (2,3 km × 2,3 km) in Sekunden geprüft werden kann.
import json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

def gel_z(G):
    """Höhenraster der Spieldatei in Metern (Liste in Dezimetern oder, seit „Boden formen“, Bild mit 16 bit)."""
    import base64
    if G.get('png'):
        import io; from PIL import Image
        a = np.array(Image.open(io.BytesIO(base64.b64decode(G['png'].split(',', 1)[1]))).convert('RGB')).astype(np.int32)
        return ((a[:, :, 0] << 8 | a[:, :, 1]) - G['off']).astype(np.float32) / 10
    return np.array(G['z'], np.float32).reshape(G['h'], G['w']) / 10

def laden(datei):
    s = open(datei).read(); D, _ = json.JSONDecoder().raw_decode(s[s.index('const D=') + 8:]); return D

class Welt:
    def __init__(self, D):
        self.D = D; self.FM = D['feld']; self.W, self.H = D['w'], D['h']; G = D['gel']
        self.GW, self.GH, self.GS = G['w'], G['h'], G['r'] * self.FM; self.GZ = gel_z(G)
        T = np.zeros(self.W * self.H, np.uint8); i = 0
        for k in range(0, len(D['t']), 2): T[i:i + D['t'][k + 1]] = D['t'][k]; i += D['t'][k + 1]
        self.T = T.reshape(self.H, self.W); self.WX, self.WZ = self.W * self.FM, self.H * self.FM
        self.BR = D['bruecken']; self.ARTEN = D['arten']
    def hoehe(self, x, z):
        x = np.asarray(x, np.float64); z = np.asarray(z, np.float64)
        u = np.clip((x - self.GS / 2) / self.GS, 0, self.GW - 1.000001); v = np.clip((z - self.GS / 2) / self.GS, 0, self.GH - 1.000001)
        i = u.astype(int); j = v.astype(int); a = u - i; b = v - j; Z = self.GZ
        h00, h10, h01, h11 = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]
        return np.where(a >= b, h00 + a * (h10 - h00) + b * (h11 - h10), h00 + b * (h01 - h00) + a * (h11 - h01))
    def feldtyp(self, x, z):          # wie im Motor: außerhalb der Karte 0
        i = np.floor(np.asarray(x, np.float64) / self.FM).astype(int); j = np.floor(np.asarray(z, np.float64) / self.FM).astype(int)
        drin = (i >= 0) & (j >= 0) & (i < self.W) & (j < self.H); return np.where(drin, self.T[np.clip(j, 0, self.H - 1), np.clip(i, 0, self.W - 1)], 0)
    def deck(self, x, z):
        """Höhe der Brückenplatte (NaN, wo keine) – wie deck() im Motor: nächster Abschnitt innerhalb hw."""
        x = np.asarray(x, np.float64); z = np.asarray(z, np.float64); bd = np.full(x.shape, np.inf); by = np.full(x.shape, np.nan)
        for b in self.BR:
            P = np.array(b['p'], np.float64); hw = b['hw']
            sel = (x >= P[:, 0].min() - hw) & (x <= P[:, 0].max() + hw) & (z >= P[:, 1].min() - hw) & (z <= P[:, 1].max() + hw)
            if not sel.any(): continue
            xs, zs = x[sel], z[sel]; bds, bys = bd[sel], by[sel]
            hf = b.get('h'); ist = lambda q: 0 <= q < len(P) - 1 and (not hf or (hf[q] and hf[q + 1]))
            nd = np.full(xs.shape, np.inf); ny = np.full(xs.shape, np.nan); nok = np.zeros(xs.shape, bool)
            for k in range(len(P) - 1):
                if not ist(k): continue                              # nur wo eine Platte liegt (wie im Motor)
                a, c = P[k], P[k + 1]; dx, dz = c[0] - a[0], c[1] - a[1]; l = dx * dx + dz * dz or 1
                t0 = ((xs - a[0]) * dx + (zs - a[1]) * dz) / l; t = np.clip(t0, 0, 1); d = (a[0] + t * dx - xs) ** 2 + (a[1] + t * dz - zs) ** 2
                m = d < nd; nd = np.where(m, d, nd); ny = np.where(m, a[2] + t * (c[2] - a[2]), ny)
                nok = np.where(m, ~(((t0 < 0) & (not ist(k - 1))) | ((t0 > 1) & (not ist(k + 1)))), nok)   # hinter einem freien Plattenende: keine Platte
            m = nok & (nd < hw * hw) & (nd < bds); bds = np.where(m, nd, bds); bys = np.where(m, ny, bys)
            bd[sel] = bds; by[sel] = bys
        return by
    def boden(self, x, z):
        g = self.hoehe(x, z); t = self.feldtyp(x, z); d = self.deck(x, z)
        auf = ~np.isnan(d) & (d > g - .02)          # wie bodenY im Motor (seit 13.11., 18:22: Platte, sobald sie nicht unter dem Boden liegt)
        return np.where(auf, d, g), g, np.where(auf, d, np.nan), t
    def sperrraster(self, schritt=.5, r=.38):
        """Raster (schritt m) der Stellen, an denen blockiert(x,z,r) wahr ist: Körper mit Kollision, um r vergrößert; Türme."""
        n = int(math.ceil(self.WX / schritt)); m = int(math.ceil(self.WZ / schritt)); im = Image.new('1', (n, m), 0); d = ImageDraw.Draw(im)
        for h in self.D['haus']:
            if h.get('k') == 0: continue
            d.polygon([(q[0] / schritt, q[1] / schritt) for q in h['p']], fill=1, outline=1)
        A = np.array(im, bool)
        rr = int(math.ceil(r / schritt)); A = ndi.binary_dilation(A, iterations=rr) if rr else A
        for s in self.D.get('tuerme', []):
            cx, cz, rad = s[0] / schritt, s[1] / schritt, (s[3] + .2 + r) / schritt
            j0, j1, i0, i1 = int(cz - rad) - 1, int(cz + rad) + 2, int(cx - rad) - 1, int(cx + rad) + 2
            yy, xx = np.mgrid[j0:j1, i0:i1]; A[j0:j1, i0:i1] |= (xx + .5 - cx) ** 2 + (yy + .5 - cz) ** 2 < rad * rad
        self.SR, self.SS = A, schritt; return A
    def gesperrt(self, x, z, r=.38):   # wie blockiert() im Motor; außerhalb der Karte (bis r an den Rand) gesperrt
        x = np.asarray(x, np.float64); z = np.asarray(z, np.float64)
        i = np.clip((x / self.SS).astype(int), 0, self.SR.shape[1] - 1); j = np.clip((z / self.SS).astype(int), 0, self.SR.shape[0] - 1)
        return self.SR[j, i] | (x <= r) | (z <= r) | (x >= self.WX - r) | (z >= self.WZ - r)
