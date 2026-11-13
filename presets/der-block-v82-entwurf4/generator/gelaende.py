# GELÄNDE für Karte 2: echte Höhe in Metern je Feldecke (Studie R1), aus der Beschreibung CFG['gelaende'].
#   1 Grundform   Längsprofil Süd→Nord auf dem Rücken, Täler an Kanal und Wallgraben, Hangkante nördlich der Bahn, sanfte Buckel
#   2 Straßen     Höhe entlang jeder Gerüstlinie mit begrenzter Steigung je Klasse (S20), Kuppen ausgerundet (S21);
#                 das Gelände wird an die Straße angeglichen (Damm und Einschnitt), Brücken über Wasser bleiben oben
#   3 Bahnen      Fernbahn (Damm, Viadukt) und Hochbahn mit eigener Steigungsgrenze
# Benutzt von tools/karte2_stufe1.py und später vom Generator.
import math
import numpy as np, cv2
from scipy import ndimage

hyp = math.hypot


def spline(P, step=6.0):
    P = [np.array(p, float) for p in P]
    if len(P) < 3: return [tuple(p) for p in P]
    Q = [P[0]] + P + [P[-1]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        n = max(1, int(np.linalg.norm(c - b) / step))
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3)))
    out.append(tuple(P[-1])); return out


def dicht(p, step=1.0):
    """Linienzug in gleichmäßigen Schritten (Felder) abtasten."""
    out = [tuple(p[0])]; rest = 0.0
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1])
        if L < 1e-9: continue
        t = step - rest
        while t <= L:
            out.append((a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L)); t += step
        rest = (rest + L) % step
    if hyp(out[-1][0] - p[-1][0], out[-1][1] - p[-1][1]) > .3: out.append(tuple(p[-1]))
    return out


def smooth(x): return x * x * (3 - 2 * x)


def rauschen(w, h, wellen, seed):
    r = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(3):
        n = max(2, int(max(w, h) / (wellen / 2 ** o)) + 2)
        g = r.rand(n, n).astype(np.float32) * 2 - 1
        out += cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC) * amp; tot += amp; amp *= .5
    return out / tot


def wassermaske(C, W, H, SS=2):
    m = np.zeros((H * SS, W * SS), np.uint8)
    for w_ in C['wasser']:
        if 'f' in w_:
            F = w_['f']
            if w_.get('glatt'):
                k = max(i for i, q in enumerate(F) if q[1] < H) + 1; F = spline(F[:k], w_['glatt']) + F[k:]
            cv2.fillPoly(m, [np.round(np.array(F) * SS).astype(np.int32)], 1)
        else:
            P = spline(w_['p'], 5)
            cv2.polylines(m, [np.round(np.array(P) * SS).astype(np.int32)], False, 1, max(1, int(round(w_['w'] * SS))))
    return m[SS // 2::SS, SS // 2::SS] > 0


def tal_wasser(C, W, H, SS=2):
    """Nur Kanal und Wallgraben (Linien-Gewässer und kleine Becken), ohne den Strom: daran hängen die Seitentäler."""
    m = np.zeros((H * SS, W * SS), np.uint8)
    for w_ in C['wasser']:
        if 'p' in w_:
            P = spline(w_['p'], 5)
            cv2.polylines(m, [np.round(np.array(P) * SS).astype(np.int32)], False, 1, max(1, int(round(w_['w'] * SS))))
    return m[SS // 2::SS, SS // 2::SS] > 0


def grundform(C):
    """Höhe je Feld (H × W, Meter), noch ohne Straßen."""
    W, H = C['w'], C['h']; G = C['gelaende']
    ys = np.array([p[0] for p in G['profil']][::-1], float); hs = np.array([p[1] for p in G['profil']][::-1], float)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    n1 = rauschen(W, H, 260, C['seed'] + 1); n2 = rauschen(W, H, G['rauschen']['wellen'], C['seed'] + 2)
    # Hangkante: je x unterschiedlich steil. Das Profil zwischen y1 und y0 wird zu einer Stufe zusammengeschoben, wo „steil" nahe 1 ist.
    hg = G['hang']; sx = np.array([s[0] for s in hg['steil']], float); sv = np.array([s[1] for s in hg['steil']], float)
    steil = np.interp(xx, sx, sv).astype(np.float32)
    RAND = hg.get('rand', 14)
    n3 = rauschen(W, H, 90, C['seed'] + 3)
    ym = (hg['y0'] + hg['y1']) / 2 + n1 * 20 + n3 * 11                # die Kante läuft nicht schnurgerade
    for fx, fdy, fb in hg.get('form', []):                             # Vorsprünge (nach Süden) und Kerben (nach Norden)
        ym = ym + fdy * np.exp(-((xx - fx) / fb) ** 2)
    yv = yy.copy(); band = (yy > hg['y1'] - RAND) & (yy < hg['y0'] + RAND)
    u = np.clip((yy - (hg['y1'] - RAND)) / ((hg['y0'] + RAND) - (hg['y1'] - RAND)), 0, 1)        # 0 oben, 1 unten
    k = 1 + steil * hg['schaerfe'] * 5
    uc = np.clip(.5 + (u - np.clip((ym - (hg['y1'] - RAND)) / ((hg['y0'] + RAND) - (hg['y1'] - RAND)), .12, .88)) * k, 0, 1)
    us = u * (1 - steil * hg['schaerfe']) + smooth(uc) * steil * hg['schaerfe']
    yv[band] = ((hg['y1'] - RAND) + us * ((hg['y0'] + RAND) - (hg['y1'] - RAND)))[band]
    h = np.interp(yv, ys, hs).astype(np.float32)
    h = cv2.GaussianBlur(h, (0, 0), 5.0)                               # Stufen des Profils verschleifen
    h += n1 * 2.4 * np.clip((h - 4) / 12, 0, 1)                        # das Land liegt nicht in geraden Bändern
    # Buckel: unten am Wasser fast keine, oben mehr
    h += n2 * G['rauschen']['hub'] * np.clip((h - 3) / 10, 0, 1)
    # Seitentäler an Kanal und Wallgraben
    wm = wassermaske(C, W, H); tw = tal_wasser(C, W, H)
    d = ndimage.distance_transform_edt(~tw).astype(np.float32)
    b = np.maximum(G['tal']['breite'] * (1 + n1 * .45 + n3 * .2), 42)       # nie enger als 42 Felder: sonst wird der Talhang zur Wand
    v = smooth(np.clip(d / b, 0, 1))
    sohle = G['tal']['sohle']
    h = np.where(h > sohle, sohle + (h - sohle) * v, h)
    # Ufer: Land liegt mindestens 1 m über Wasser, Wasser auf Spiegelhöhe
    h = np.maximum(h, 1.0); h = cv2.GaussianBlur(h, (0, 0), 3.0)
    h = np.maximum(h, 1.0); h[wm] = G['wasserspiegel']
    return h, wm


def linienhoehe(P, h, wm, maxpct, FM, bruecke=3.0, runden=6, fest=None, viadukt=False):
    """Höhe entlang eines Linienzugs (dicht abgetastet): folgt dem Gelände, Steigung begrenzt, über Wasser als Brücke.
    fest: {index: höhe} für Stellen, die feststehen (Kreuzungen). Rückgabe: Höhen (m) je Punkt."""
    H, W = h.shape
    z = np.array([h[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))] for q in P], np.float64)
    nass = np.array([wm[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))] for q in P])
    # Brücke: über Wasser zwischen den Ufern geradlinig, mindestens „bruecke" Meter über dem Spiegel
    i = 0; n = len(P)
    while i < n:
        if nass[i]:
            j = i
            while j < n and nass[j]: j += 1
            a = max(0, i - 3); b = min(n - 1, j + 2)
            za, zb = max(z[a], bruecke), max(z[b], bruecke)
            for k in range(a, b + 1): z[k] = za + (zb - za) * (k - a) / max(1, b - a)
            i = j
        else: i += 1
    ds = np.array([0.0] + [hyp(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) * FM for k in range(1, n)])
    g = maxpct / 100.0
    if viadukt: z = huelle_oben(z, ds, g * .5)                          # Schnellstraße taucht nicht ins Tal, sie überspannt es
    # Feste Stellen (Kreuzungen) geben je Punkt eine Ober- und Untergrenze vor, damit die Steigung auch neben ihnen stimmt
    lo = np.full(n, -1e9); hi = np.full(n, 1e9)
    if fest:
        cs = np.cumsum(ds)
        for k, v in fest.items():
            dist = np.abs(cs - cs[k]); lo = np.maximum(lo, v - g * dist); hi = np.minimum(hi, v + g * dist)
        hi = np.maximum(hi, lo)                                           # unerfüllbare Vorgaben: Untergrenze gewinnt (wird als Fehler gemeldet)
    for it in range(80):
        z0 = z.copy()
        # ausrunden
        for _ in range(runden):
            zz = z.copy(); zz[1:-1] = (z[:-2] + 2 * z[1:-1] + z[2:]) / 4; z = zz
        z = np.clip(z, lo, hi)
        # Steigung begrenzen: von beiden Seiten
        for k in range(1, n): z[k] = min(max(z[k], z[k - 1] - g * ds[k]), z[k - 1] + g * ds[k])
        for k in range(n - 2, -1, -1): z[k] = min(max(z[k], z[k + 1] - g * ds[k + 1]), z[k + 1] + g * ds[k + 1])
        z = np.clip(z, lo, hi)
        if np.abs(z - z0).max() < .01 and it > 2: break
    return z, nass


def angleichen(h, wm, strecken, FM):
    """Gelände an die Straßen angleichen: unter der Fahrbahn gilt die Straßenhöhe, daneben läuft es als Böschung aus."""
    H, W = h.shape
    ziel = np.zeros((H, W), np.float32); gew = np.zeros((H, W), np.float32)
    for P, z, breite in strecken:
        for q, zz in zip(P, z):
            x, y = int(round(q[0])), int(round(q[1])); r = int(breite / 2 + 1)
            if not (0 <= x < W and 0 <= y < H) or wm[y, x] or zz - h[y, x] > 4.0: continue      # Brücke, Viadukt: kein Damm (Dämme bis 4 m werden geschüttet)
            x0, x1, y0, y1 = max(0, x - r), min(W, x + r + 1), max(0, y - r), min(H, y + r + 1)
            if x0 >= x1 or y0 >= y1: continue
            ziel[y0:y1, x0:x1] += zz; gew[y0:y1, x0:x1] += 1
    kern = gew > 0
    zf = np.where(kern, ziel / np.maximum(gew, 1), 0).astype(np.float32)
    # Straßenhöhe nach außen tragen (nächster Straßenpunkt) und mit dem Abstand ausblenden
    d, idx = ndimage.distance_transform_edt(~kern, return_indices=True)
    nah = zf[idx[0], idx[1]]
    reich = 9.0
    a = np.clip(1 - d / reich, 0, 1).astype(np.float32); a = a * a * (3 - 2 * a)
    out = h * (1 - a) + nah * a
    out = cv2.GaussianBlur(out.astype(np.float32), (0, 0), 1.0)
    out[kern] = zf[kern]
    out[wm] = h[wm]
    out[~wm] = np.maximum(out[~wm], 1.0)
    return out, kern


def huelle_oben(z, ds, g, runden=4):
    """Nur anheben, bis die Steigung passt (für Bahnen, die über allem bleiben müssen)."""
    z = np.array(z, np.float64); n = len(z)
    for _ in range(runden):
        for k in range(1, n): z[k] = max(z[k], z[k - 1] - g * ds[k])
        for k in range(n - 2, -1, -1): z[k] = max(z[k], z[k + 1] - g * ds[k + 1])
        zz = z.copy(); zz[1:-1] = np.maximum(z[1:-1], (z[:-2] + 2 * z[1:-1] + z[2:]) / 4); z = zz
    for k in range(1, n): z[k] = max(z[k], z[k - 1] - g * ds[k])
    for k in range(n - 2, -1, -1): z[k] = max(z[k], z[k + 1] - g * ds[k + 1])
    return z
