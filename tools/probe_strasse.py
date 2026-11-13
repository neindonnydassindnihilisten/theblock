#!/usr/bin/env python3
# THE BLOCK – Probe-Straße im neuen Motor (Bildplan Stufe 2 / Gesamtplan Phase 2, Auftrag 12.11., 14:47)
# Baut dist/probe-strasse.html: ein Ausschnitt von Karte 2 (Straße am Kesselhaus) als 3D-Welt mit den Bildern im neuen Look,
# drei Kameras (oben, Third Person, Ego), Spielfigur aus dem Charaktereditor (Kettenraucher). Eigene Datei, das alte Spiel bleibt unberührt.
# Die Karte wird nur gelesen (Preset der-block-v82-entwurf12). Geometrie entsteht hier, der Motor (WebGL2) steckt in tools/probe_motor.html.
import os, sys, json, base64, io, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import editor_teile as ET

KARTE = 'presets/der-block-v82-entwurf12/karte/block.json'
X0, X1, Y0, Y1 = 258, 394, 183, 334            # Ausschnitt in Feldern
M = 3.0                                        # Meter je Feld
S1, S2 = 'art/probe/stufe1/', 'art/probe/strasse/'
B = json.load(open(KARTE)); _t = []
for k in range(0, len(B['t']), 2): _t += [B['t'][k]] * B['t'][k + 1]
T = np.array(_t).reshape(B['h'], B['w']); TC = T[Y0:Y1, X0:X1]; HF, WF = TC.shape
rng = np.random.default_rng(1998)
wp = lambda p: ((p[0] - X0) * M, (p[1] - Y0) * M)


def tile(fx, fy):
    x, y = int(math.floor(fx)), int(math.floor(fy))
    return int(T[y, x]) if 0 <= x < B['w'] and 0 <= y < B['h'] else 0


# ---------- Texturen ----------
TEX = {}
def url(im, q=86):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def tex(name, im, wrap='cc'):
    TEX[name] = dict(src=url(im), wrap=wrap, w=im.width, h=im.height); return name
def frei(path):
    rgb = ET.lade(path); a = ET.freistellen(rgb); a = a * ndi.binary_erosion(a > 0.5, iterations=1); return rgb, a
def rgba(rgb, a): return Image.fromarray((np.dstack([rgb, a]) * 255).astype(np.uint8), 'RGBA')
def bbox(a, thr=3):
    r = np.where((a > 0.5).sum(1) > thr)[0]; c = np.where((a > 0.5).sum(0) > thr)[0]
    return (c.min(), r.min(), c.max() + 1, r.max() + 1) if len(r) and len(c) else None
def laeufe(a, luecke=5):
    c = (a > 0.5).sum(0) > 1; runs = []; s = None
    for i, v in enumerate(list(c) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if runs and s - runs[-1][1] < luecke: runs[-1][1] = i
            else: runs.append([s, i])
            s = None
    return [r for r in runs if r[1] - r[0] > 6]
def stuecke(rgb, a, minfl=500):
    """Einzelne Dinge eines Blatts als RGBA-Bilder, von links nach rechts (zusammenhängende Flächen)."""
    lab, n = ndi.label(a > 0.5); out = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = lab[sl] == i
        if m.sum() >= minfl: out.append((sl[1].start, rgba(rgb[sl], a[sl] * m)))
    return [im for _, im in sorted(out, key=lambda t: t[0])]
def viertel(path, i, rand=12):
    im = Image.open(path).convert('RGB'); w, h = im.size; x = (i % 2) * w // 2; y = (i // 2) * h // 2
    return im.crop((x + rand, y + rand, x + w // 2 - rand, y + h // 2 - rand))


# Boden: 8 Schichten, im Motor nach Maske gemischt (scharf in jeder Entfernung, gespiegelt gekachelt = ohne Nähte)
SCHICHT = [('asphalt', Image.open(S2 + 'asphalt.webp'), 6.0), ('gehweg', Image.open(S2 + 'gehweg.webp'), 4.0), ('wiese', Image.open(S2 + 'wiese.webp'), 6.0),
           ('sand', viertel(S2 + 'boden_2.webp', 1), 5.0), ('kopfstein', Image.open(S2 + 'kopfstein.webp'), 4.0), ('brache', viertel(S2 + 'boden_2.webp', 2), 6.0),
           ('schotter', viertel(S2 + 'boden_2.webp', 3), 3.0), ('beton', viertel(S1 + 'boden.webp', 3), 5.0)]
CODE = {1: 0, 2: 1, 3: 2, 4: 2, 14: 3, 8: 4, 9: 6, 5: 7}
PX = 4
up = np.kron(TC, np.ones((PX, PX), int)); wts = np.zeros((8,) + up.shape, np.float32)
for c, l in CODE.items(): wts[l] += (up == c)
n = ndi.gaussian_filter(rng.standard_normal(up.shape), 14); br = (n > np.percentile(n, 74)) & (up == 3)
wts[5] += br; wts[2] -= br
wts = np.stack([ndi.gaussian_filter(w, 1.0) for w in wts]); wts /= np.maximum(wts.sum(0), 1e-6)
def maske(i):
    z = np.zeros(up.shape, np.float32); ch = [wts[j] if j < 8 else z for j in (i, i + 1, i + 2)]
    return 'data:image/png;base64,' + base64.b64encode((lambda b: (Image.fromarray((np.dstack(ch) * 255).astype(np.uint8)).save(b, 'PNG'), b.getvalue())[1])(io.BytesIO())).decode()
BODEN = dict(masken=[maske(0), maske(3), maske(6)], schichten=[url(im.convert('RGB').resize((768, 768), Image.LANCZOS), 84) for _, im, _ in SCHICHT], groesse=[g for _, _, g in SCHICHT])

# ---------- Geometrie ----------
GEO, FLACH = {}, {}
def quad(t, P, UV, col=(1, 1, 1), ziel=None):
    z = GEO if ziel is None else ziel
    for i in (0, 1, 2, 0, 2, 3): z.setdefault(t, []).extend([*P[i], *UV[i], *col])
def tri(t, P, UV, col=(1, 1, 1)):
    for i in (0, 1, 2): GEO.setdefault(t, []).extend([*P[i], *UV[i], *col])
def aussen(pts):
    A = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2
    out = []
    for i in range(len(pts)):
        p, q = pts[i], pts[(i + 1) % len(pts)]; dx, dz = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dz) or 1
        out.append(((dz / L, -dx / L) if A > 0 else (-dz / L, dx / L)))
    return out
def hell(nrm): return 0.84 + 0.16 * max(0.0, nrm[0] * 0.3 + nrm[1] * 0.95)
def wand(t, p, q, h, nrm, u0, u1, col=(1, 1, 1), v0=0.0, v1=1.0, y0=0.0):
    r = (nrm[1], -nrm[0])                                   # rechts aus Sicht des Betrachters vor der Wand
    L, R = (p, q) if (q[0] - p[0]) * r[0] + (q[1] - p[1]) * r[1] > 0 else (q, p)
    s = hell(nrm); c = tuple(round(x * s, 3) for x in col)
    quad(t, [(L[0], y0, L[1]), (R[0], y0, R[1]), (R[0], h, R[1]), (L[0], h, L[1])], [(u0, v1), (u1, v1), (u1, v0), (u0, v0)], c)
def laenge(p, q): return math.hypot(q[0] - p[0], q[1] - p[1])
def in_poly(x, z, P):
    c = False
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c

# Wandtexturen
for nme, f in [('altA', S1 + 'altbau_fassade.webp'), ('altB', S2 + 'altbau_fassade_2.webp'), ('altC', S2 + 'altbau_fassade_3.webp'), ('altD', S2 + 'altbau_fassade_4.webp'),
               ('hof', S2 + 'altbau_hof.webp'), ('platte', S1 + 'platte_fassade.webp'), ('adach', S1 + 'altbau_dach.webp'), ('pdach', S1 + 'platte_dach.webp')]:
    tex(nme, Image.open(f).convert('RGB'), 'rc')
tex('kiosk', viertel(S2 + 'nebenbauten.webp', 0), 'cc'); tex('holz', viertel(S2 + 'nebenbauten.webp', 1), 'mc')
tex('bunker', viertel(S2 + 'nebenbauten.webp', 2), 'mc'); tex('ziegel', viertel(S2 + 'nebenbauten.webp', 3), 'mm')
tex('schotter', SCHICHT[6][1], 'mm'); tex('beton', SCHICHT[7][1], 'mm')
# Straßenquerschnitt maßstäblich aus den großen Texturen (40 px je Meter, 16 m lang, 22 m quer); der gezeichnete Querschnitt
# strasse_quer.webp liefert nur den Granit-Bordstein (seine Platten wären im Spiel über 2 m groß).
def querschnitt():
    PM, LG, QU = 40, 16, 22; im = Image.new('RGB', (LG * PM, QU * PM))
    def band(src, gr, a, b, hell_=1.0):
        t = src.convert('RGB').resize((int(gr * PM), int(gr * PM)), Image.LANCZOS)
        if hell_ != 1.0: t = Image.fromarray(np.clip(np.asarray(t, np.float32) * hell_, 0, 255).astype(np.uint8))
        y0, y1 = int((a + 3) * PM), int((b + 3) * PM)
        for y in range(y0 - (y0 % t.height), y1, t.height):
            for x in range(0, im.width, t.width):
                im.paste(t.crop((0, max(0, y0 - y), t.width, min(t.height, y1 - y))), (x, max(y, y0)))
    asph, geh, kopf = SCHICHT[0][1], SCHICHT[1][1], SCHICHT[4][1]; q = Image.open(S2 + 'strasse_quer.webp').convert('RGB')
    band(geh, 4, -3, 0); band(kopf, 4, 0.6, 2.6); band(asph, 8, 2.6, 12.4); band(kopf, 4, 12.4, 14.4); band(geh, 4, 15, 19)
    band(asph, 8, 0.35, 0.6, 0.6); band(asph, 8, 14.4, 14.65, 0.6)                                  # Rinnstein
    granit = q.crop((0, 62, 768, 84)).resize((LG * PM, int(0.35 * PM)), Image.LANCZOS)
    im.paste(granit, (0, int(3 * PM))); im.paste(granit.transpose(Image.FLIP_TOP_BOTTOM), (0, int((14.65 + 3) * PM)))
    mk_ = Image.open(S2 + 'markierungen.webp').convert('L').crop((32, 116, 184, 144)).resize((int(3 * PM), int(0.22 * PM)), Image.LANCZOS)
    weiss = Image.new('RGB', mk_.size, (232, 230, 220)); al_ = mk_.point(lambda v: min(255, int(v * 1.5)))
    for x in (1, 9): im.paste(weiss, (int(x * PM), int((7.5 + 3) * PM) - mk_.height // 2), al_)
    return im
tex('strasse', querschnitt(), 'rc')

HAEUSER = [h for h in B['haus'] if X0 < sum(p[0] for p in h['p']) / len(h['p']) < X1 and Y0 < sum(p[1] for p in h['p']) / len(h['p']) < Y1]
KOLL = []; KREISE = []
TON = dict(rot=(1.0, 0.93, 0.9), braun=(0.96, 0.9, 0.84), grau=(0.93, 0.95, 0.97), gelb=(1.0, 0.98, 0.88), flach=(1, 1, 1), karo=(1, 1, 1))
def klasse(h, i, nrm):
    P = h['p']; a, b = P[i], P[(i + 1) % len(P)]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    x, y = m[0] + nrm[0] * 0.7, m[1] + nrm[1] * 0.7
    for o in HAEUSER:
        if o is not h and in_poly(x, y, o['p']): return 'brand'
    for d in (1.0, 1.75, 2.5, 3.25):
        if tile(m[0] + nrm[0] * d, m[1] + nrm[1] * d) in (1, 2): return 'strasse'
    return 'hof'
def flachdach(t, W, h, s, col):
    if len(W) == 4: quad(t, [(p[0], h, p[1]) for p in W], [(p[0] / s, p[1] / s) for p in W], col)
ZAHL = dict(haeuser=0)
for h in HAEUSER:
    P = h['p']; W = [wp(p) for p in P]; N = aussen(P); art = h['art']; KOLL.append([[round(v, 2) for v in p] for p in W]); ZAHL['haeuser'] += 1
    if art == 'kesselhaus': continue
    if art == 'altbau':
        hm = 15.0 if h['h'] <= 4 else 17.5; col = TON.get(h['d'], (1, 1, 1)); kl = [klasse(h, i, N[i]) for i in range(len(P))]
        for i in range(len(P)):
            p, q = W[i], W[(i + 1) % len(W)]; L = laenge(p, q); n = max(1, round(L / 3.1))
            if kl[i] == 'brand': wand('ziegel', p, q, hm, N[i], 0, L / 6, (0.9, 0.85, 0.82), 0, hm / 6)
            else: wand('alt' + 'ABCD'[h['nr'] % 4] if kl[i] == 'strasse' else 'hof', p, q, hm, N[i], 1 - n / 5, 1, col)
        if len(W) == 4:
            i0 = kl.index('strasse') if 'strasse' in kl else max(range(4), key=lambda i: laenge(W[i], W[(i + 1) % 4]))
            a, b, c, d = (W[(i0 + k) % 4] for k in range(4)); rh = min(4.5, 0.42 * laenge(a, d)); U = max(1, round(laenge(a, b) / 16))
            r1 = ((a[0] + d[0]) / 2, (a[1] + d[1]) / 2); r2 = ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); y1 = hm + rh
            quad('adach', [(a[0], hm, a[1]), (b[0], hm, b[1]), (r2[0], y1, r2[1]), (r1[0], y1, r1[1])], [(0, 1), (U, 1), (U, .5), (0, .5)], (0.95, 0.95, 0.95))
            quad('adach', [(d[0], hm, d[1]), (c[0], hm, c[1]), (r2[0], y1, r2[1]), (r1[0], y1, r1[1])], [(0, 0), (U, 0), (U, .5), (0, .5)], (0.85, 0.85, 0.85))
            tri('ziegel', [(a[0], hm, a[1]), (d[0], hm, d[1]), (r1[0], y1, r1[1])], [(0, 1), (1, 1), (.5, .3)], (0.8, 0.76, 0.74))
            tri('ziegel', [(b[0], hm, b[1]), (c[0], hm, c[1]), (r2[0], y1, r2[1])], [(0, 1), (1, 1), (.5, .3)], (0.8, 0.76, 0.74))
    elif art == 'platte':
        hm = h['h'] * 2.9 + 0.6
        for i in range(len(P)):
            p, q = W[i], W[(i + 1) % len(W)]; L = laenge(p, q); wand('platte', p, q, hm, N[i], 0, max(1, round(L / 3.6)) / 8)
        if len(W) == 4:
            i0 = max(range(4), key=lambda i: laenge(W[i], W[(i + 1) % 4])); a, b, c, d = (W[(i0 + k) % 4] for k in range(4)); U = max(1, round(laenge(a, b) / 45))
            quad('pdach', [(a[0], hm, a[1]), (b[0], hm, b[1]), (c[0], hm, c[1]), (d[0], hm, d[1])], [(0, 1), (U, 1), (U, 0), (0, 0)])
    else:
        hm, wt, dt, wc, dc = dict(damm=(4.5, 'ziegel', 'schotter', (0.8, 0.78, 0.76), (0.9, 0.9, 0.9)), bunker=(16.0, 'bunker', 'beton', (1, 1, 1), (0.7, 0.7, 0.7)),
                                  bude=(3.0, 'holz', 'beton', (1, 1, 1), (0.55, 0.55, 0.55)), schuppen=(3.2, 'holz', 'beton', (0.9, 0.9, 0.9), (0.5, 0.5, 0.5))).get(art, (6.0, 'bunker', 'beton', (1, 1, 1), (0.7, 0.7, 0.7)))
        kl = [klasse(h, i, N[i]) for i in range(len(P))]; front = kl.index('strasse') if 'strasse' in kl else max(range(len(P)), key=lambda i: N[i][1])
        for i in range(len(P)):
            p, q = W[i], W[(i + 1) % len(W)]; L = laenge(p, q)
            if art == 'bude' and i == front: wand('kiosk', p, q, hm, N[i], 0, 1)
            elif wt == 'ziegel': wand(wt, p, q, hm, N[i], 0, L / 6, wc, 0, hm / 6)
            else: wand(wt, p, q, hm, N[i], 0, max(1, round(L / (9 if art == 'bunker' else 4))), wc)
        flachdach(dt, W, hm, 3.0 if dt == 'schotter' else 5.0, dc)

# Kesselhaus (Einzelstück): zwei Ansichten aus einem Blatt, Giebeldach, Schornstein
rgbk, ak = frei(S2 + 'kesselhaus.webp'); kl_, kg_ = stuecke(rgbk, ak, 5000)[:2]; tex('kh_lang', kl_); tex('kh_giebel', kg_)
ga = np.asarray(kg_)[..., 3] > 127; sp = int(ga.shape[1] * 0.06); r_traufe = 1 - np.argmax(ga[:, sp]) / ga.shape[0]
kh = next(h for h in HAEUSER if h['art'] == 'kesselhaus'); a, b, c, d = [wp(p) for p in kh['p']]          # NW, NO, SO, SW
HL, HG = 14.0, 14.4; he = HG * r_traufe; hr = HG - 0.25
wand('kh_lang', a, b, HL, (0, -1), 0, 1); wand('kh_lang', d, c, HL, (0, 1), 0, 1)
wand('kh_giebel', a, d, HG, (-1, 0), 0, 1); wand('kh_giebel', b, c, HG, (1, 0), 0, 1)
r1 = ((a[0] + d[0]) / 2, (a[1] + d[1]) / 2); r2 = ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); gr = (0.5, 0.58, 0.5)
quad('pdach', [(a[0], he, a[1]), (b[0], he, b[1]), (r2[0], hr, r2[1]), (r1[0], hr, r1[1])], [(0, 0), (1, 0), (1, .5), (0, .5)], (0.8, 0.9, 0.82))
quad('pdach', [(d[0], he, d[1]), (c[0], he, c[1]), (r2[0], hr, r2[1]), (r1[0], hr, r1[1])], [(0, 1), (1, 1), (1, .5), (0, .5)], (0.72, 0.82, 0.74))
sx, sz = wp((B['werk']['schornstein']['x'], B['werk']['schornstein']['y'])); SH = B['werk']['schornstein']['h_m']
for i in range(8):
    w0, w1 = i * math.pi / 4, (i + 1) * math.pi / 4; wm = (w0 + w1) / 2; rb, rt = 1.5, 1.0
    quad('ziegel', [(sx + math.cos(w0) * rb, 0, sz + math.sin(w0) * rb), (sx + math.cos(w1) * rb, 0, sz + math.sin(w1) * rb), (sx + math.cos(w1) * rt, SH, sz + math.sin(w1) * rt), (sx + math.cos(w0) * rt, SH, sz + math.sin(w0) * rt)],
         [(i * .25, SH / 6), ((i + 1) * .25, SH / 6), ((i + 1) * .25, 0), (i * .25, 0)], tuple(round(v * hell((math.cos(wm), math.sin(wm))), 3) for v in (0.95, 0.8, 0.76)))
KREISE.append([round(sx, 2), round(sz, 2), 1.7])
for m in B['werk']['mauern']:
    for i in range(len(m['p']) - 1):
        p, q = m['p'][i], m['p'][i + 1]
        if not (X0 < p[0] < X1 and Y0 < p[1] < Y1): continue
        P_, Q_ = wp(p), wp(q); L = laenge(P_, Q_); hm = m['h_m']
        quad('ziegel', [(P_[0], 0, P_[1]), (Q_[0], 0, Q_[1]), (Q_[0], hm, Q_[1]), (P_[0], hm, P_[1])], [(0, hm / 6), (L / 6, hm / 6), (L / 6, 0), (0, 0)], (0.9, 0.86, 0.84))
        dx, dz = (Q_[0] - P_[0]) / L * 0.25, (Q_[1] - P_[1]) / L * 0.25
        KOLL.append([[round(P_[0] - dz, 2), round(P_[1] + dx, 2)], [round(Q_[0] - dz, 2), round(Q_[1] + dx, 2)], [round(Q_[0] + dz, 2), round(Q_[1] - dx, 2)], [round(P_[0] + dz, 2), round(P_[1] - dx, 2)]])

# ---------- Hauptstraße: Querschnitt als Band auf der (leicht schrägen) Fahrbahn ----------
ys, xs = np.where(TC[100:122] == 1); ys = ys + 100
cx = np.arange(WF); mitte = np.array([ys[xs == x].mean() + 0.5 if (xs == x).sum() and (xs == x).sum() < 9 else np.nan for x in cx])
ok = ~np.isnan(mitte); st, ab = np.polyfit(cx[ok], mitte[ok], 1); WR = float(np.median([(xs == x).sum() for x in cx[ok]])) * M
zc = lambda xm: (st * (xm / M) + ab) * M          # Fahrbahnmitte (m) an der Stelle x (m)
_ZEILE, _METER = [0, 62, 85, 130, 335, 395, 430, 512], [-3, 0, 0.6, 2.6, 12.4, 14.4, 15, 19]
quer_m = lambda v: float(np.interp(v, _ZEILE, _METER))          # Marke im Querschnitt (0..512) -> Meter ab Nordkante der Fahrbahn
vz = lambda v: -WR / 2 + quer_m(v)                               # ... -> Versatz zur Fahrbahnmitte
def kreuzung(x, seite):
    y = (st * x + ab) + seite * (WR / M / 2 + 2.6); return tile(x + X0 + .5, y + Y0) == 1
SEG = 2
for x in range(0, WF, SEG):
    sued = any(kreuzung(x + k, 1) for k in range(-1, SEG + 1)); nord = any(kreuzung(x + k, -1) for k in range(-1, SEG + 1))
    v0, v1 = (62 if nord else 0), (430 if sued else 512); xa, xb = x * M, min(WF, x + SEG) * M; ub = 16.0; tv = lambda v: (quer_m(v) + 3) / 22
    quad('strasse', [(xa, .03, zc(xa) + vz(v0)), (xb, .03, zc(xb) + vz(v0)), (xb, .03, zc(xb) + vz(v1)), (xa, .03, zc(xa) + vz(v1))],
         [(xa / ub, tv(v0)), (xb / ub, tv(v0)), (xb / ub, tv(v1)), (xa / ub, tv(v1))], ziel=FLACH)
frei_x = lambda x: not any(kreuzung(int(x / M) + k, s) for k in (-2, -1, 0, 1, 2) for s in (1, -1))
# Zebrastreifen
mk = np.asarray(Image.open(S2 + 'markierungen.webp').convert('L'), np.float32)[55:205, 540:750] / 255
tex('zebra', Image.fromarray((np.dstack([np.full(mk.shape, .9), np.full(mk.shape, .9), np.full(mk.shape, .86), np.clip(mk * 1.6, 0, 1)]) * 255).astype(np.uint8), 'RGBA'), 'rc')
zx = (311.0 - X0) * M
quad('zebra', [(zx, .05, zc(zx) + vz(140)), (zx, .05, zc(zx) + vz(326)), (zx + 4, .05, zc(zx) + vz(326)), (zx + 4, .05, zc(zx) + vz(140))], [(0, 0), (3, 0), (3, 1), (0, 1)], ziel=FLACH)

# Straßendetails als flache Aufkleber
rgbd, ad = frei(S2 + 'strassendetails.webp'); DG = [0.85, 0.6, 1.6, 1.9, 1.7, 1.2, 0.55, 0.8, 0.6, 0.3, 0.6, 0.55]; DET = []
for i in range(12):
    x0, y0 = (i % 4) * 192, (i // 4) * 171; bb = bbox(ad[y0:y0 + 171, x0:x0 + 192], 1)
    DET.append(tex('det%d' % i, rgba(rgbd[y0 + bb[1]:y0 + bb[3], x0 + bb[0]:x0 + bb[2]], ad[y0 + bb[1]:y0 + bb[3], x0 + bb[0]:x0 + bb[2]])))
def aufkleber(i, x, z, w=None):
    g = DG[i] * (0.8 + rng.random() * 0.5); t = TEX[DET[i]]; hx, hz = g / 2, g / 2 * t['h'] / t['w']; al = rng.random() * 6.28 if w is None else w; c, s = math.cos(al), math.sin(al)
    P = [(x + c * dx - s * dz, .06, z + s * dx + c * dz) for dx, dz in ((-hx, -hz), (hx, -hz), (hx, hz), (-hx, hz))]; quad(DET[i], P, [(0, 0), (1, 0), (1, 1), (0, 1)], ziel=FLACH)
for k in range(70):
    x = rng.uniform(4, WF * M - 4); i = int(rng.choice([0, 1, 2, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 9, 10, 10, 11]))
    v = dict([(0, rng.uniform(150, 320)), (1, rng.choice([78, 402])), (5, rng.choice([70, 80, 400, 410])), (7, rng.choice([30, 470])), (9, rng.choice([25, 480])), (10, rng.choice([58, 432, 10, 500]))]).get(i, rng.uniform(100, 380))
    if i in (7, 9, 10, 5) and not frei_x(x): continue
    aufkleber(i, x, zc(x) + vz(v), 0 if i == 1 else None)

# ---------- Autos (Papiermodell aus vier Ansichten) ----------
AUTO = dict(rot=(S1 + 'auto.webp', 3.75, 1.62, 0.70), trabant=(S2 + 'auto_trabant.webp', 3.55, 1.5, 0.70), benz=(S2 + 'auto_benz.webp', 4.74, 1.74, 0.68), barkas=(S2 + 'auto_barkas.webp', 4.5, 1.86, 0.80))
AMASS = {}
# Papiermodell (neu 15:40, „Autotexturen falsch gefaltet“): Die Draufsicht wird über das Höhenprofil der Seitenansicht gefaltet
# (Motorhaube, Scheibe, Dach, Heck), Front und Heck reichen nur bis zur Hauben- bzw. Kofferraumkante. Wie im Bestand tools/fpcar.py.
NPROF = 22
for nme, (f, L, Wd, kt) in AUTO.items():
    rgb, a = frei(f); h2, w2 = a.shape[0] // 2, a.shape[1] // 2; maße = {}
    for i, v in enumerate('stfb'):
        x0, y0 = (i % 2) * w2, (i // 2) * h2; bb = bbox(a[y0:y0 + h2, x0:x0 + w2], 5); al = a[y0 + bb[1]:y0 + bb[3], x0 + bb[0]:x0 + bb[2]]
        im = rgba(rgb[y0 + bb[1]:y0 + bb[3], x0 + bb[0]:x0 + bb[2]], al); tex('auto_%s_%s' % (nme, v), im); maße[v] = im.size
        if v == 's':
            oben = np.array([np.argmax(al[:, c] > 0.5) if (al[:, c] > 0.5).any() else al.shape[0] for c in range(al.shape[1])], np.float32)
            oben = ndi.median_filter(oben, 15); rel = 1 - oben / al.shape[0]                       # Höhe 0..1 je Spalte, Antenne herausgefiltert
            us = np.linspace(0.02, 0.98, NPROF + 1); prof = np.interp(us * (len(rel) - 1), np.arange(len(rel)), rel)
            prof[0] = np.interp(0.05 * (len(rel) - 1), np.arange(len(rel)), rel); prof[-1] = np.interp(0.95 * (len(rel) - 1), np.arange(len(rel)), rel)
    H = L * maße['s'][1] / maße['s'][0]
    AMASS[nme] = dict(L=L, W=Wd, H=H, HF=Wd * maße['f'][1] / maße['f'][0], HB=Wd * maße['b'][1] / maße['b'][0], us=[float(u) for u in us], ys=[float(p_ * H) for p_ in prof])
ANZ = dict(autos=0)
def auto(nme, x, z, kurs, ton=(1, 1, 1)):
    A = AMASS[nme]; hx, hz = math.cos(kurs), math.sin(kurs); sx_, sz_ = -hz, hx; L, Wd, H = A['L'], A['W'], A['H']; ANZ['autos'] += 1
    pos = lambda u, s, y: (x + hx * L * (0.5 - u) + sx_ * Wd / 2 * s, y, z + hz * L * (0.5 - u) + sz_ * Wd / 2 * s)      # u: 0 = Nase, 1 = Heck; s: -1/+1 Seite
    for s in (1, -1):                                                                                                # Seitenwände (Bild: Nase links)
        quad('auto_%s_s' % nme, [pos(0, s, 0), pos(1, s, 0), pos(1, s, H), pos(0, s, H)], [(0, 1), (1, 1), (1, 0), (0, 0)], tuple(v * (1 if s * sz_ > 0 else .88) for v in ton))
    us, ys = A['us'], A['ys']
    for i in range(NPROF):                                                                                           # Draufsicht über das Profil gefaltet
        st_ = (ys[i + 1] - ys[i]) / ((us[i + 1] - us[i]) * L); hl = 0.78 + 0.22 / math.sqrt(1 + st_ * st_)
        quad('auto_%s_t' % nme, [pos(us[i], 1, ys[i]), pos(us[i + 1], 1, ys[i + 1]), pos(us[i + 1], -1, ys[i + 1]), pos(us[i], -1, ys[i])], [(us[i], 0), (us[i + 1], 0), (us[i + 1], 1), (us[i], 1)], tuple(v * hl for v in ton))
    yf, yb = ys[0], ys[-1]                                                                                           # Front und Heck bis zur Kante
    quad('auto_%s_f' % nme, [pos(us[0], 1, 0), pos(us[0], -1, 0), pos(us[0], -1, yf), pos(us[0], 1, yf)], [(0, 1), (1, 1), (1, max(0, 1 - yf / A['HF'])), (0, max(0, 1 - yf / A['HF']))], tuple(v * .95 for v in ton))
    quad('auto_%s_b' % nme, [pos(us[-1], -1, 0), pos(us[-1], 1, 0), pos(us[-1], 1, yb), pos(us[-1], -1, yb)], [(0, 1), (1, 1), (1, max(0, 1 - yb / A['HB'])), (0, max(0, 1 - yb / A['HB']))], tuple(v * .9 for v in ton))
    ecke = lambda a_, b_: [round(x + hx * L / 2 * a_ + sx_ * Wd / 2 * b_, 2), round(z + hz * L / 2 * a_ + sz_ * Wd / 2 * b_, 2)]
    KOLL.append([ecke(1, 1), ecke(-1, 1), ecke(-1, -1), ecke(1, -1)])
for fx, typ in [(276, 'rot'), (289, 'trabant'), (331, 'benz'), (352, 'barkas'), (371, 'trabant')]:
    x = (fx - X0) * M
    if frei_x(x): auto(typ, x, zc(x) + vz(108), math.pi + st)
for fx, typ, ton in [(283, 'benz', (1, 1, 1)), (296, 'rot', (1, 1, 1)), (327, 'trabant', (1, .95, .8)), (345, 'rot', (.8, .9, 1)), (366, 'barkas', (1, 1, 1))]:
    x = (fx - X0) * M
    if frei_x(x): auto(typ, x, zc(x) + vz(364), st, ton)
auto('trabant', *wp((342, 262.6)), math.pi, (.85, 1, .85))

# ---------- Bäume, Stadtmöbel, Kleinkram (Papier-Aufsteller, drehen sich zur Kamera) ----------
rgbb, ab_ = frei(S2 + 'baeume.webp'); BAUM = []
for i, (x0, x1, y0) in enumerate([(4, 300, 0), (300, 451, 0), (451, 600, 0), (576, 766, 282)]):       # Kronen berühren sich: feste Spalten
    ax = ab_[:, x0:x1].copy(); ax[:y0] = 0
    if i == 2: ax[282:, 125:] = 0
    bb = bbox(ax, 1); im = rgba(rgbb[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]], ax[bb[1]:bb[3], bb[0]:bb[2]])
    tex('baum%d' % i, im); hh = [17, 15, 16, 4.2][i]
    kr = np.asarray(im.crop((0, 0, im.width, int(im.height * .6))).resize((256, 256), Image.LANCZOS), np.float32) / 255; yy, xx = np.mgrid[-1:1:256j, -1:1:256j]
    rr = np.hypot(xx, yy) + ndi.gaussian_filter(rng.standard_normal((256, 256)), 9) * 2.2; kr[..., 3] *= (rr < 0.93)          # Krone von oben: rund mit ausgefranstem Rand
    tex('baum%d_o' % i, Image.fromarray((kr * 255).astype(np.uint8), 'RGBA')); BAUM.append(dict(tex='baum%d' % i, oben='baum%d_o' % i, h=hh, w=hh * im.width / im.height))
garten = B['werk']['garten']; BAEUME = []; tries = 0
while len(BAEUME) < 190 and tries < 20000:
    tries += 1; fx, fy = rng.uniform(X0 + 1, X1 - 1), rng.uniform(Y0 + 1, Y1 - 1)
    if any(tile(fx + dx, fy + dy) != 3 for dx in (-1.2, 0, 1.2) for dy in (-1.2, 0, 1.2)): continue
    if garten[0][0] < fx < garten[2][0] and garten[0][1] < fy < garten[2][1] and rng.random() < .85: continue
    x, z = wp((fx, fy))
    if any((x - b_[0]) ** 2 + (z - b_[1]) ** 2 < 49 for b_ in BAEUME) or any(in_poly(x, z, k) for k in KOLL): continue
    ty = int(rng.choice([0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 3])); BAEUME.append([round(x, 1), round(z, 1), ty, round(float(rng.uniform(.8, 1.25)), 2)])
    if ty != 3: KREISE.append([round(x, 1), round(z, 1), 0.5, 99, 'b', round(min(7.0, BAUM[ty]['h'] * BAEUME[-1][3] * 0.5), 1)])            # Baum: kletterbar bis in die Krone
DINGE = []
def blatt(path, hoehen, pre, pxm):
    rgb, a = frei(path); L_ = stuecke(rgb, a, 350); out = []; print(pre, len(L_), 'Stücke', [im.size for im in L_])
    for i, im in enumerate(L_):
        hh = hoehen[i] if len(L_) == len(hoehen) else im.height / pxm; tex('%s%d' % (pre, i), im); out.append(dict(tex='%s%d' % (pre, i), h=hh, w=hh * im.width / im.height))
    return out
MOEBEL = blatt(S2 + 'stadtmoebel.webp', [8.0, 2.5, 3.4, 1.6, 0.9, 1.5, 2.7, 1.0], 'moebel', 100); KRAM = []; rgbq, aq = frei(S2 + 'kleinkram.webp')        # Dinge berühren sich auf dem Blatt: feste Spalten
for i, ((x0, x1), hh) in enumerate(zip([(6, 146), (146, 207), (207, 304), (304, 448), (448, 524), (524, 596), (598, 653), (655, 764)], [0.9, 1.1, 1.0, 1.05, 2.0, 1.1, 1.0, 1.7])):
    bb = bbox(aq[:, x0:x1], 1); im = rgba(rgbq[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]], aq[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]]); tex('kram%d' % i, im); KRAM.append(dict(tex='kram%d' % i, h=hh, w=hh * im.width / im.height))
def ding(liste, i, fx, seite, quer=0.0, r=0.0):
    if i >= len(liste): return
    x = (fx - X0) * M; z = zc(x) + (vz(34) if seite < 0 else vz(466)) + quer; d = liste[i]; DINGE.append([round(x, 2), round(z, 2), d['tex'], round(d['w'], 2), round(d['h'], 2)])
    if r: KREISE.append([round(x, 2), round(z, 2), r, round(d['h'], 2)])                                                                   # mit Höhe: darüber springen oder hängen bleiben
for k, fx in enumerate(range(264, 392, 11)):
    if frei_x((fx - X0) * M): ding(MOEBEL, 0, fx, -1 if k % 2 else 1, -1.4 if k % 2 == 0 else 1.2, 0.25)
for i, fx, s, q, r in [(1, 304.5, 1, 1.0, .7), (2, 299, -1, -0.6, .8), (3, 323.5, 1, 1.2, .5), (4, 286, -1, -1.0, .5), (5, 309, 1, -1.0, .2), (6, 314.5, -1, 0.9, .15), (7, 322.5, -1, 1.0, .15), (7, 310, 1, -1.3, .15),
                      (4, 337, 1, 1.3, .5), (5, 350, -1, .8, .2), (3, 363, -1, -.8, .5), (2, 376, 1, 1.0, .8)]: ding(MOEBEL, i, fx, s, q, r)
for i, fx, s, q, r in [(0, 292, 1, 1.2, .8), (1, 294.5, 1, 1.4, .5), (2, 334, 1, 0.4, .4), (3, 302, -1, -1.2, .3), (4, 320, -1, -1.6, 0), (5, 281, 1, 1.5, .4), (6, 333, 1, 1.6, .4), (7, 357, 1, 1.0, .8),
                      (5, 340, -1, -1.2, .4), (1, 371, 1, 1.5, .5), (3, 279, -1, -1.3, .3)]: ding(KRAM, i, fx, s, q, r)

# ---------- Figuren aus dem Charaktereditor ----------
SPEC = json.load(open(ET.SPEC)); INFO = json.load(open('art/editor/teile.json'))
def figur_rgba(wahl):
    Wd, Hh = INFO['groesse']; out = np.zeros((Hh, Wd, 3), np.float32); oa = np.zeros((Hh, Wd), np.float32)
    def eb(p):
        im = np.asarray(Image.open(p).convert('RGBA'), np.float32) / 255.0; return im[..., :3].copy(), im[..., 3].copy()
    def drauf(rgb, a):
        nonlocal out, oa; out = out * (1 - a[..., None]) + rgb * a[..., None]; oa = oa + (1 - oa) * a
    hm = lambda k: np.asarray(Image.open(ET.AUS + 'haut_%s.png' % k)) > 127; teil = lambda i: next(t for t in SPEC['teile'] if t['id'] == i)
    ziel = INFO['teile'][wahl['kopf']]['haut_lab']; rgb, a = eb(ET.AUS + 'koerper_%s.png' % wahl['koerper'])
    drauf(ET.hautton(rgb, a, ziel, INFO['koerper'][wahl['koerper']]['haut_lab'], hm(wahl['koerper'])), a)
    for k in wahl['kleidung']:
        rgb, a = eb(ET.AUS + k + '.png'); drauf(ET.hautton(rgb, a, ziel, INFO['koerper'][teil(k)['grund']]['haut_lab'], hm(k)), a)
    rgb, a = eb(ET.AUS + wahl['kopf'] + '.png'); drauf(*ET.verschieben(rgb, a, ET.versatz(teil(wahl['kopf'])['grund'], wahl['koerper'], INFO)))
    for z in wahl['zubehoer']: drauf(*eb(ET.AUS + z + '.png'))
    return np.clip(out / np.maximum(oa[..., None], 1e-3), 0, 1), oa
FIG = {}
for nme, rumpf, oben_m in [('kettenraucher', 1.52, 1.4), ('dicke_frau', 1.40, 1.55), ('goldkette', 1.52, 1.4)]:
    wahl = SPEC['presets'][nme]; rgb, a = figur_rgba(wahl); a = a * ndi.binary_erosion(a > 0.5, iterations=1); F = {}
    hals = INFO['koerper'][wahl['koerper']]['hals']['vorn']; bb0 = bbox(a[:, 0:256], 2); mpp = rumpf / (bb0[3] - hals)
    for v, x0 in (('v', 0), ('s', 256), ('h', 512)):
        bb = bbox(a[:, x0:x0 + 256], 1); im = rgba(rgb[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]], a[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]]); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
        F[v] = [tex('fig_%s_%s' % (nme, v), im, 'cc'), round((bb[2] - bb[0]) * mpp, 3), round((bb[3] - bb[1]) * mpp, 3)]
    rgo, ao = frei(S2 + 'oben_%s.webp' % nme); bb = bbox(ao, 2); im = rgba(rgo[bb[1]:bb[3], bb[0]:bb[2]], ao[bb[1]:bb[3], bb[0]:bb[2]])
    F['o'] = [tex('fig_%s_o' % nme, im), oben_m, round(oben_m * im.height / im.width, 3)]; FIG[nme] = F
# Gehbewegung Kettenraucher (Weg B, Einzelbilder): vier Schrittphasen je Ansicht, Standfuß unten, Anker = Kopfmitte
GEH = {}
for v, f in (('v', 'gehen_vorn'), ('s', 'gehen_seite'), ('h', 'gehen_hinten')):
    rgbg, ag = frei(S2 + f + '.webp'); bilder = stuecke(rgbg, ag, 2500)
    if len(bilder) != 4:
        bilder = []
        for k in range(4):
            x0, x1 = k * 192, (k + 1) * 192; bb = bbox(ag[:, x0:x1], 1); bilder.append(rgba(rgbg[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]], ag[bb[1]:bb[3], x0 + bb[0]:x0 + bb[2]]))
    mpp = 1.77 / max(im.height for im in bilder); GEH[v] = []
    for k, im in enumerate(bilder):
        al = np.asarray(im)[..., 3] > 127; kopf = al[:int(al.shape[0] * .18)]; xs_ = np.where(kopf.any(0))[0]; ax = float((xs_.min() + xs_.max()) / 2 / al.shape[1])
        if v == 's': ax -= 0.04
        big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); GEH[v].append([tex('geh_%s%d' % (v, k), big), round(im.width * mpp, 3), round(im.height * mpp, 3), round(ax, 3)])
print('Gehphasen:', {k: len(v) for k, v in GEH.items()})
hand = Image.open('art/probe/ego/hand_kippe_alt.webp').convert('RGBA'); b_ = io.BytesIO(); hand.save(b_, 'WEBP', quality=88); HAND = 'data:image/webp;base64,' + base64.b64encode(b_.getvalue()).decode()
def steh(fx, seite, quer, kurs, nme):
    x = (fx - X0) * M; return [round(x, 2), round(zc(x) + (vz(34) if seite < 0 else vz(466)) + quer, 2), kurs, nme]
NPC = [steh(331.5, 1, 0.6, 0.3, 'dicke_frau'), steh(332.6, -1, 0.3, 2.6, 'goldkette'), steh(293.2, 1, 0.2, 5.2, 'goldkette'), steh(300.5, -1, 0.5, 2.2, 'dicke_frau'), steh(355.5, 1, 0.5, 4.2, 'dicke_frau')]
NPC.append([*[round(v, 2) for v in wp((339.5, 266.3))], 3.4, 'goldkette'])
spx = (313.5 - X0) * M; START = [round(spx, 2), round(zc(spx) + vz(470), 2), 0.35]

# Gliederpuppe (Probe 12.11., 16:20): Raucher von der Seite aus einem Bild, zerlegt von tools/glieder.py
import glieder as _gl
RIG = dict(s=_gl.bauen(), v=_gl.bauen_vh('raucher_vorn'), h=_gl.bauen_vh('raucher_hinten'))
RIG['s']['tex'] = tex('rig_raucher', Image.open('art/probe/glieder/atlas.png')); RIG['v']['tex'] = tex('rig_raucher_v', Image.open('art/probe/glieder/atlas_vorn.png')); RIG['h']['tex'] = tex('rig_raucher_h', Image.open('art/probe/glieder/atlas_hinten.png'))
# Ego-Sicht als Brustkamera: Kinn von unten (um 180° gedreht: Kinn oben am Bildrand, Nase zeigt nach unten = nach vorn), Kippe einzeln
def _durl(im, q=90):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
_k = Image.open('art/probe/ego/kinn2.webp').convert('RGBA'); _ka = np.asarray(_k).astype(np.float32) / 255                 # Kinn von hinten-unten (zweiter Anlauf, 17:06): nur die Unterseite, deckend
_lab, _n = ndi.label(_ka[..., 3] > 0.5); _gr = np.bincount(_lab.ravel()); _gr[0] = 0; _m = _lab == _gr.argmax(); _ys, _xs = np.where(_m); _bx = (_xs.min(), 0, _xs.max() + 1, _ys.max() + 1)
_ka[..., 3] = ndi.gaussian_filter(ndi.binary_fill_holes(_m).astype(np.float32), 0.7); _kinn = Image.fromarray((_ka * 255).astype(np.uint8), 'RGBA').crop(_bx); _mund = (0.38, 0.14)   # Mundwinkel liegt hinter der Kinnkante: 1 - Wert = Lage im Bild
# Kippe in sieben gezeichneten Stufen (frisch -> Stummel) und vier Asche-Einzelbilder (Auftrag 17:04: gezeichnet statt aus dem Code)
def _teile(pfad, maske, nach):
    im = Image.open(pfad).convert('RGBA'); a = np.asarray(im).astype(np.float32) / 255; m = maske(a); lab, n = ndi.label(ndi.binary_dilation(m, iterations=6)); out = []
    for i in range(1, n + 1):
        ys, xs = np.where((lab == i) & m)
        if len(ys) < 150: continue
        b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); t = a[b[1]:b[3], b[0]:b[2]].copy(); t[..., 3] = ndi.gaussian_filter(((lab == i) & m)[b[1]:b[3], b[0]:b[2]].astype(np.float32), 0.7); out.append((b, Image.fromarray((t * 255).astype(np.uint8), 'RGBA')))
    return [t for b, t in sorted(out, key=lambda e: e[0][nach])]
def _nicht_schwarz(a):                                                                          # das Blatt kam mit schwarzem statt transparentem Grund: Schwarz vom Rand her wegfluten
    dunkel = a[..., :3].max(-1) < 0.13; lab, n = ndi.label(dunkel); rand = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); rand.discard(0); return ~np.isin(lab, list(rand))
_st = _teile('art/probe/ego/kippe_stufen_roh.webp', _nicht_schwarz, 1); _as = _teile('art/probe/ego/asche_roh.webp', lambda a: a[..., 3] > 0.6, 0)
print('Kippe: %d Stufen, %d Asche-Bilder' % (len(_st), len(_as)), [t.size for t in _st])
_gross = lambda t: t.resize((t.width * 2, t.height * 2), Image.LANCZOS)
EGO = dict(kinn=_durl(_gross(_kinn)), mund=[round(1 - _mund[0], 3), round(1 - _mund[1], 3)], seiten=round(_kinn.width / _kinn.height, 3), hoehe=1.45,
           stufen=[dict(src=_durl(_gross(t)), w=round(t.width / _st[0].width, 4), h=round(t.height / _st[0].width, 4)) for t in _st],
           asche=[dict(src=_durl(_gross(t)), w=round(t.width / _st[0].width, 4), h=round(t.height / _st[0].width, 4)) for t in _as])

# ---------- Ausgabe ----------
rund = lambda L: [round(float(v), 3) for v in L]
D = dict(welt=[WF * M, HF * M], boden=BODEN, tex=TEX, geo={k: rund(v) for k, v in GEO.items()}, flach={k: rund(v) for k, v in FLACH.items()}, koll=KOLL, kreise=KREISE,
         baum=BAUM, baeume=BAEUME, dinge=DINGE, fig=FIG, geh=GEH, rig=RIG, ego=EGO, npc=NPC, start=START, hand=HAND,
         info=dict(karte='der-block-v82-entwurf12', ausschnitt=[X0, Y0, X1, Y1], meter=[WF * M, HF * M], haeuser=ZAHL['haeuser'], autos=ANZ['autos'], baeume=len(BAEUME), dinge=len(DINGE),
                   dreiecke=sum(len(v) for v in list(GEO.values()) + list(FLACH.values())) // 24, texturen=len(TEX), strasse=dict(breite_m=round(WR, 1), schraege=round(float(st), 4))))
html = open('tools/probe_motor.html').read().replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
os.makedirs('dist', exist_ok=True); open('dist/probe-strasse.html', 'w').write(html)
json.dump(D['info'], open('art/probe/strasse/info.json', 'w'), indent=1)
print('dist/probe-strasse.html', round(len(html) / 1e6, 1), 'MB', D['info'])
