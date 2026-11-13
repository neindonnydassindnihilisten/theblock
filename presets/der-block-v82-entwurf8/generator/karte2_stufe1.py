#!/usr/bin/env python3
# KARTE 2, STUFE 1: Gelände, Wasser, Bahn, Hauptnetz – Pläne und Prüfung.
# Aufruf: python3 tools/karte2_stufe1.py [derblock2]
# Schreibt nach art/karte2/: stufe1-hoehe.png, stufe1-netz.png, stufe1-schnitt.png, stufe1.json (Höhenfeld-Kennzahlen, Prüfung),
#                             hoehe.npy (Höhe je Feld in Metern, für Stufe 2)
# Regeln: K4, K14/O1 (vorläufig, noch ohne Häuser), K16, H1, H2/S20, S21, H4, H5.
import sys, os, json, math, importlib, collections
import numpy as np, cv2
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gelaende as G
NAME = sys.argv[1] if len(sys.argv) > 1 else 'derblock2'
C = importlib.import_module('stadt_' + NAME).CFG
W, H, FM = C['w'], C['h'], C['massstab']; GC = C['gelaende']
ZIEL = 'art/karte2'; os.makedirs(ZIEL, exist_ok=True)
hyp = math.hypot
BREITE = dict(schnell=9, haupt=6, sammel=5, wohn=4.5, gasse=3.6)
RANG = dict(schnell=4, haupt=3, sammel=2, wohn=1, gasse=0)

h0, wm = G.grundform(C)

# ---------------------------------------------------------------- Straßen: Höhe entlang der Linien, Ranghohe zuerst
LIN = []
for l in C['linien']:
    P = G.spline(l['p'], 6) if l.get('glatt', True) and len(l['p']) > 2 else [tuple(map(float, q)) for q in l['p']]
    P = [q for q in G.dicht(P, 1.0) if -1 <= q[0] <= W and -1 <= q[1] <= H]
    LIN.append(dict(n=l['n'], k=l['k'], P=P))
LIN.sort(key=lambda l: -RANG[l['k']])
fertig_pts, fertig_z = [], []
for l in LIN:
    fest = {}
    if fertig_pts:
        tree = cKDTree(np.array(fertig_pts)); d, j = tree.query(np.array(l['P']), distance_upper_bound=1.3)
        k = 0
        while k < len(l['P']):                                  # je Kreuzung nur den nächsten Punkt festhalten
            if np.isfinite(d[k]):
                e = k
                while e + 1 < len(l['P']) and np.isfinite(d[e + 1]): e += 1
                m = k + int(np.argmin(d[k:e + 1])); fest[m] = fertig_z[j[m]]; k = e + 1
            else: k += 1
    z, nass = G.linienhoehe(l['P'], h0, wm, GC['steigung'][l['k']], FM, fest=fest, viadukt=(l['k'] == 'schnell'))
    hoch = np.array([z[k] - h0[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))] > 4.0 for k, q in enumerate(l['P'])])
    l['z'] = z; l['nass'] = nass | hoch; l['fest'] = fest
    fertig_pts += l['P']; fertig_z += list(z)

h, strasse = G.angleichen(h0, wm, [(l['P'], l['z'], BREITE[l['k']]) for l in LIN], FM)


def hz(q): return float(h[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))])


# ---------------------------------------------------------------- Fernbahn (Damm, Viadukt) und Hochbahn
def bahnhoehe(P, ueber, pct, quer_licht=None):
    z = np.array([hz(q) for q in P]) + ueber
    ds = np.array([0.0] + [hyp(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) * FM for k in range(1, len(P))])
    return G.huelle_oben(z, ds, pct / 100.0), ds


DAMM = [q for q in G.dicht(G.spline(C['damm']['p'], 6), 1.0) if 0 <= q[0] < W and 0 <= q[1] < H]
zd, _ = bahnhoehe(DAMM, GC['fernbahn']['ueber_gelaende'], GC['fernbahn']['steigung'])
BAHN = [q for q in G.dicht(G.spline(C['bahn']['p'], 6), 1.0) if 0 <= q[0] < W and 0 <= q[1] < H]
zb, _ = bahnhoehe(BAHN, GC['hochbahn']['ueber_gelaende'], GC['hochbahn']['steigung'])

# ---------------------------------------------------------------- Prüfung
PR = []


def regel(nr, text, wert, ok): PR.append(dict(nr=nr, regel=text, wert=wert, ok=bool(ok)))


def steig(P, z, fenster=4):
    out = np.zeros(len(P))
    for k in range(len(P)):
        a, b = max(0, k - fenster // 2), min(len(P) - 1, k + fenster // 2)
        L = sum(hyp(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) for i in range(a, b)) * FM
        out[k] = abs(z[b] - z[a]) / L * 100 if L > 0 else 0
    return out


zeilen = []; schlecht = []
for l in LIN:
    s = steig(l['P'], l['z']); l['s'] = s; lim = GC['steigung'][l['k']]
    L = sum(hyp(b[0] - a[0], b[1] - a[1]) for a, b in zip(l['P'], l['P'][1:])) * FM
    knick = float(np.abs(np.diff(np.diff(l['z']))).max() / FM * 100) if len(l['z']) > 2 else 0
    zeilen.append(dict(n=l['n'], klasse=l['k'], laenge_m=round(L), von_m=round(float(l['z'].min()), 1), bis_m=round(float(l['z'].max()), 1),
                       steigung_max=round(float(s.max()), 1), grenze=lim, bruecke_felder=int(l['nass'].sum())))
    if s.max() > lim + .3: schlecht.append('%s %.1f %% (Grenze %d)' % (l['n'], s.max(), lim))
regel('H2/S20', 'Steigung je Gerüststraße unter der Grenze ihrer Klasse', '%d Straßen, %s' % (len(LIN), 'alle in Ordnung' if not schlecht else '; '.join(schlecht)), not schlecht)

# Fernbahn: Durchfahrten. Wo eine Gerüststraße den Damm kreuzt, zählt die lichte Höhe.
tree = cKDTree(np.array(DAMM)); durch = []; zuwenig = []
for l in LIN:
    d, j = tree.query(np.array(l['P']), distance_upper_bound=1.2); k = 0
    while k < len(l['P']):
        if np.isfinite(d[k]):
            e = k
            while e + 1 < len(l['P']) and np.isfinite(d[e + 1]): e += 1
            m = k + int(np.argmin(d[k:e + 1])); licht = float(zd[j[m]] - 0.8 - l['z'][m])
            durch.append(dict(strasse=l['n'], x=round(l['P'][m][0]), y=round(l['P'][m][1]), strasse_m=round(float(l['z'][m]), 1), bahn_m=round(float(zd[j[m]]), 1), licht_m=round(licht, 1)))
            if licht < GC['fernbahn']['licht']: zuwenig.append('%s %.1f m' % (l['n'], licht))
            k = e + 1
        else: k += 1
regel('H5', 'Durchfahrt unter der Fernbahn mindestens %.1f m' % GC['fernbahn']['licht'], '%d Durchfahrten, kleinste %.1f m%s' % (len(durch), min(x['licht_m'] for x in durch) if durch else 0, '' if not zuwenig else ' – zu niedrig: ' + '; '.join(zuwenig)), durch and not zuwenig)
sd = steig(DAMM, zd, 8)
regel('B-Fern', 'Fernbahn höchstens %.1f %% Steigung' % GC['fernbahn']['steigung'], '%.1f %%, Gleis %.0f bis %.0f m, bis %.0f m über Grund' % (sd.max(), zd.min(), zd.max(), max(zd[k] - hz(DAMM[k]) for k in range(len(DAMM)))), sd.max() <= GC['fernbahn']['steigung'] + .2)
sb = steig(BAHN, zb, 8)
regel('B-Hoch', 'Hochbahn höchstens %.1f %% Steigung' % GC['hochbahn']['steigung'], '%.1f %%, Gleis %.0f bis %.0f m' % (sb.max(), zb.min(), zb.max()), sb.max() <= GC['hochbahn']['steigung'] + .2)
unter_hb = min(zb[k] - hz(BAHN[k]) for k in range(len(BAHN)) if not wm[int(BAHN[k][1]), int(BAHN[k][0])])
regel('B1', 'Hochbahn mindestens 5,5 m über Grund und Straße', '%.1f m' % unter_hb, unter_hb >= 5.5)

# H1: Gelände ohne Sprünge; steile Flächen brauchen später Stützmauer oder Treppe
gy, gx = np.gradient(h); neig = np.hypot(gx, gy) / FM * 100; land = ~wm
bru = np.zeros((H, W), bool)
for l in LIN:
    for q, nz in zip(l['P'], l['nass']):
        if nz and 0 <= int(q[1]) < H and 0 <= int(q[0]) < W: bru[int(q[1]), int(q[0])] = True
ohne_bruecke = land & (ndimage.distance_transform_edt(land) > 2) & (ndimage.distance_transform_edt(~bru) > 14)      # Widerlager der Brücken sind Mauern
sprung = float(np.hypot(gx, gy)[ohne_bruecke].max())
_h1 = np.unravel_index(np.argmax(np.where(ohne_bruecke, np.hypot(gx, gy), 0)), h.shape); print('H1 steilste Stelle: x=%d y=%d' % (_h1[1], _h1[0]))
regel('H1', 'Gelände stetig: kein Sprung über 2 m zwischen Nachbarfeldern (Stellen über 22 % werden Hanggrün, Treppe oder Stützmauer)', 'größter Sprung %.2f m; %.1f %% der Landfläche steiler als 22 %%, %.1f %% steiler als 12 %%' % (
    sprung, (neig[land] > 22).mean() * 100, (neig[land] > 12).mean() * 100), sprung <= 2.0)
regel('H4', 'Wasser liegt überall auf einem Spiegel', 'Spiegel %.1f m, Land mindestens %.1f m' % (GC['wasserspiegel'], float(h[land].min())), float(h[land].min()) >= GC['wasserspiegel'] + .8)

# K16: Höhenstufen der Schichten (Kartenregeln Abschnitt 6), gemessen auf dem Rücken (mittleres Drittel in x)
mitte = slice(int(W * .38), int(W * .62))
stufen = [('Kai', 595, 2, 3.5), ('alter Kern', 560, 3, 8), ('Meile', 515, 8, 12), ('Wohnraster', 420, 12, 20), ('Bahn', 215, 18, 24), ('Platte', 90, 30, 45)]
ist = [(n, float(np.median(h[y, mitte][~wm[y, mitte]])), a, b) for n, y, a, b in stufen]
regel('K16', 'Höhenstufen von Süd nach Nord wie geplant', ' · '.join('%s %.0f m' % (n, v) for n, v, a, b in ist), all(a - 1 <= v <= b + 1 for n, v, a, b in ist))

# K4: jede bebaubare Stelle höchstens 60 Felder von einer Gerüststraße
frei = np.ones((H, W), bool)
for l in LIN:
    for q in l['P']:
        if 0 <= int(q[1]) < H and 0 <= int(q[0]) < W: frei[int(q[1]), int(q[0])] = False
dg = ndimage.distance_transform_edt(frei)
gruen = np.zeros((H, W), np.uint8)
for g in C.get('gruen', []): cv2.fillPoly(gruen, [np.round(np.array(g['f'])).astype(np.int32)], 1)
cv2.fillPoly(gruen, [np.round(np.array(C['werk']['f'])).astype(np.int32)], 1)         # das Werksgelände ist Brache mit eigener Zufahrt
bau = land & (ndimage.distance_transform_edt(gruen == 0) > 4) & (neig <= 22)          # ohne Grünflächen, ohne Hanggrün
_d = ndimage.distance_transform_edt(bau); bau &= ndimage.distance_transform_edt(~(_d > 10)) <= 11      # schmale Molen und Uferzungen (unter 60 m breit) zählen nicht als Bauland
_k4 = np.unravel_index(np.argmax(np.where(bau, dg, 0)), dg.shape); print('K4 weiteste Stelle: x=%d y=%d' % (_k4[1], _k4[0]))
regel('K4', 'Gerüst: jede bebaubare Stelle höchstens 60 Felder von einer Gerüststraße', 'größter Abstand %.0f Felder, 95 %% unter %.0f' % (dg[bau].max(), np.percentile(dg[bau], 95)), dg[bau].max() <= 60)

# K14/O1 (vorläufig, nur Gelände): Schornstein von wie vielen Hauptstraßen aus sichtbar
ke = C['werk']['kesselhaus']; top = hz((ke['x'], ke['y'])) + ke['schornstein']


def sicht(a, za, b, zb_):
    n = int(hyp(b[0] - a[0], b[1] - a[1])) + 1
    for i in range(1, n):
        u = i / n; q = (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
        if hz(q) > za + (zb_ - za) * u + .2: return False
    return True


sehen = [l['n'] for l in LIN if l['k'] in ('haupt', 'schnell') and any(sicht(q, z + 1.7, (ke['x'], ke['y']), top) for q, z in list(zip(l['P'], l['z']))[::12])]
regel('O1', 'Schornstein des Kesselhauses von mindestens drei Hauptstraßen sichtbar (vorläufig: nur Gelände, noch ohne Häuser)', '%d: %s' % (len(sehen), ', '.join(sehen)), len(sehen) >= 3)
dm = hyp(ke['x'] - W / 2, ke['y'] - H / 2) * FM
regel('O1b', 'Kesselhaus höchstens 500 m von der Kartenmitte', '%.0f m' % dm, dm <= 500)

# ---------------------------------------------------------------- Bilder
S = 2


def font(n, fett=False):
    for f in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if fett else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()


def schummerung(h):
    gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), 1.2)); n = np.dstack([-gx / FM * 2.2, -gy / FM * 2.2, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array([-.5, -.6, .62]); L /= np.linalg.norm(L)
    return np.clip((n @ L - .62) * 2.2 + 1, .45, 1.35)


FARB = [(1, (198, 214, 186)), (4, (214, 224, 190)), (10, (232, 228, 190)), (16, (236, 216, 172)), (22, (228, 196, 150)), (30, (214, 172, 132)), (38, (198, 152, 122)), (45, (184, 138, 118))]


def tinte(h):
    xs = [f[0] for f in FARB]; out = np.zeros(h.shape + (3,), np.float32)
    for c in range(3): out[..., c] = np.interp(h, xs, [f[1][c] for f in FARB])
    return out


def grundbild(hell=1.0):
    img = tinte(h) * schummerung(h)[..., None]
    img = img * hell + 255 * (1 - hell)
    img[wm] = (150, 186, 214)
    img = cv2.resize(np.clip(img, 0, 255).astype(np.uint8), (W * S, H * S), interpolation=cv2.INTER_LINEAR)
    return img


def hoehenlinien(img, schritt=2, fett=10):
    hh = cv2.resize(cv2.GaussianBlur(h, (0, 0), 1.0), (W * S, H * S), interpolation=cv2.INTER_CUBIC); wmm = cv2.resize(wm.astype(np.uint8), (W * S, H * S)) > 0
    for lv in np.arange(schritt, 46, schritt):
        m = ((hh >= lv).astype(np.uint8)); k = cv2.morphologyEx(m, cv2.MORPH_GRADIENT, np.ones((2, 2), np.uint8)) > 0
        k &= ~wmm
        if lv % fett == 0: k = cv2.dilate(k.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0; img[k] = (img[k] * .45).astype(np.uint8)
        else: img[k] = (img[k] * .78).astype(np.uint8)
    return hh


def pts(P): return [(q[0] * S, q[1] * S) for q in P]


def rahmen(d, titel, unter):
    d.rectangle([0, 0, W * S, 46], fill=(250, 248, 240)); d.text((12, 6), titel, fill=(20, 20, 20), font=font(22, True)); d.text((12, 30), unter, fill=(70, 70, 70), font=font(12))
    # Maßstab und Nordpfeil
    x0, y0 = W * S - 250, H * S - 30; d.rectangle([x0 - 10, y0 - 22, x0 + 232, y0 + 18], fill=(250, 248, 240))
    L = 500 / FM * S; d.line([x0, y0, x0 + L, y0], fill=(0, 0, 0), width=3); d.text((x0, y0 - 18), '500 m', fill=(0, 0, 0), font=font(12)); d.text((x0 + L + 8, y0 - 12), 'N ↑', fill=(0, 0, 0), font=font(14, True))


# ---- Bild 1: Höhenplan
img = grundbild(); hh = hoehenlinien(img); im = Image.fromarray(img); d = ImageDraw.Draw(im)
for lv, yq in [(10, None), (20, None), (30, None), (40, None)]:
    ys, xs = np.where(np.abs(hh - lv) < .12)
    if len(xs):
        sel = np.argsort(np.abs(xs - W * S * .5))[:1]
        for i in sel: d.text((xs[i] + 3, ys[i] - 7), '%d m' % lv, fill=(60, 40, 20), font=font(12, True))
for w_ in C['wasser']:
    q = w_['f'][1] if 'f' in w_ else w_['p'][len(w_['p']) // 2]
    d.text((q[0] * S + 8, q[1] * S + (16 if 'f' in w_ else 0)), w_['n'], fill=(30, 70, 120), font=font(13, True))
d.line(pts(DAMM), fill=(60, 60, 60), width=4)
for k in range(0, len(DAMM), 5): d.line([DAMM[k][0] * S, DAMM[k][1] * S - 4, DAMM[k][0] * S, DAMM[k][1] * S + 4], fill=(60, 60, 60), width=1)
for l in LIN: d.line(pts(l['P']), fill=(255, 255, 255), width=3 if l['k'] != 'sammel' else 2)
for a in GC.get('aussicht', []):
    d.ellipse([a['x'] * S - 6, a['y'] * S - 6, a['x'] * S + 6, a['y'] * S + 6], outline=(150, 30, 30), width=2); d.text((a['x'] * S + 9, a['y'] * S - 7), 'Aussicht: %s (%.0f m)' % (a['n'], hz((a['x'], a['y']))), fill=(120, 20, 20), font=font(12, True))
ww = C['werk']; d.polygon(pts(ww['f']), outline=(40, 110, 50)); d.text((ww['f'][0][0] * S + 6, ww['f'][0][1] * S + 4), ww['n'], fill=(30, 90, 40), font=font(13, True))
d.rectangle([ke['x'] * S - 10, ke['y'] * S - 7, ke['x'] * S + 10, ke['y'] * S + 7], fill=(170, 60, 50)); d.text((ke['x'] * S + 13, ke['y'] * S - 7), 'Kesselhaus (%.0f m)' % hz((ke['x'], ke['y'])), fill=(120, 30, 20), font=font(12, True))
# Legende
lx, ly = 14, H * S - 196; d.rectangle([lx - 6, ly - 8, lx + 190, ly + 182], fill=(250, 248, 240), outline=(120, 120, 120))
d.text((lx, ly - 4), 'Höhe über dem Strom', fill=(0, 0, 0), font=font(12, True))
for i, (lv, c) in enumerate(FARB): d.rectangle([lx, ly + 16 + i * 17, lx + 26, ly + 30 + i * 17], fill=c, outline=(90, 90, 90)); d.text((lx + 34, ly + 16 + i * 17), '%d m' % lv, fill=(0, 0, 0), font=font(12))
d.text((lx, ly + 156), 'Linien alle 2 m, fett alle 10 m', fill=(60, 60, 60), font=font(11))
rahmen(d, 'DER BLOCK · Karte 2 · Stufe 1 · Höhenplan', '768 × 768 Felder = 2,3 km · Höhen in Metern über dem Strom · weiß: Gerüststraßen · grau: Fernbahn')
im.save(ZIEL + '/stufe1-hoehe.png')

# ---- Bild 2: Netzplan
img = grundbild(.45); im = Image.fromarray(img); d = ImageDraw.Draw(im)
for g in C.get('gruen', []): pass
d.polygon(pts(ww['f']), fill=(196, 222, 190), outline=(60, 130, 70))
# Fernbahn: Damm, Viadukt (hoch über Grund), Einschnitt
for k in range(len(DAMM) - 1):
    ueber = zd[k] - hz(DAMM[k]); col = (40, 40, 40) if ueber < 9 else (120, 60, 160)
    d.line([DAMM[k][0] * S, DAMM[k][1] * S, DAMM[k + 1][0] * S, DAMM[k + 1][1] * S], fill=col, width=6)
for k in range(0, len(DAMM), 4): d.line([DAMM[k][0] * S, DAMM[k][1] * S - 6, DAMM[k][0] * S, DAMM[k][1] * S + 6], fill=(255, 255, 255), width=1)
KF = dict(schnell=((60, 60, 70), 9), haupt=((40, 40, 40), 6), sammel=((90, 90, 90), 4), wohn=((130, 130, 130), 3))
for l in sorted(LIN, key=lambda l: RANG[l['k']]):
    col, wd = KF[l['k']]; lim = GC['steigung'][l['k']]
    d.line(pts(l['P']), fill=(255, 255, 255), width=wd + 4)
    for k in range(len(l['P']) - 1):
        s = l['s'][k]; c = col
        if l['nass'][k]: c = (40, 110, 190)
        elif s > lim + .3: c = (210, 30, 30)
        elif s > lim * .6: c = (220, 130, 20)
        d.line([l['P'][k][0] * S, l['P'][k][1] * S, l['P'][k + 1][0] * S, l['P'][k + 1][1] * S], fill=c, width=wd)
for l in LIN:
    m = len(l['P']) // 2 if l['n'] not in ('Ring',) else len(l['P']) // 3
    q = l['P'][m]; t = '%s  %.0f–%.0f m' % (l['n'], l['z'].min(), l['z'].max())
    bb = d.textbbox((q[0] * S + 6, q[1] * S - 16), t, font=font(11, True)); d.rectangle([bb[0] - 2, bb[1] - 1, bb[2] + 2, bb[3] + 1], fill=(255, 255, 255))
    d.text((q[0] * S + 6, q[1] * S - 16), t, fill=(20, 20, 20), font=font(11, True))
# Hochbahn
d.line(pts(BAHN), fill=(200, 60, 40), width=3)
for k in range(0, len(BAHN), 6): d.ellipse([BAHN[k][0] * S - 2, BAHN[k][1] * S - 2, BAHN[k][0] * S + 2, BAHN[k][1] * S + 2], fill=(200, 60, 40))
tb = cKDTree(np.array(BAHN))
for b in C['bahn']['bhf']:
    _, j = tb.query((b['x'], b['y'])); x, y = b['x'] * S, b['y'] * S
    d.rectangle([x - 7, y - 7, x + 7, y + 7], fill=(255, 255, 255), outline=(200, 60, 40), width=3); d.text((x + 10, y + 4), '%s (Gleis %.0f m)' % (b['n'], zb[j]), fill=(150, 30, 20), font=font(11, True))
for dd in durch:
    x, y = dd['x'] * S, dd['y'] * S; d.ellipse([x - 8, y - 8, x + 8, y + 8], outline=(120, 60, 160), width=3); d.text((x + 10, y - 20), 'Durchfahrt %.1f m' % dd['licht_m'], fill=(90, 40, 130), font=font(11, True))
for a in C['anleger']: d.line([a[0] * S, (C['wasser'][0]['f'][1][1] - 8) * S, a[0] * S, (C['wasser'][0]['f'][1][1] + a[2]) * S], fill=(110, 80, 50), width=4)
for o in C['besondere']:
    x, y = o['x'] * S, o['y'] * S; d.polygon([(x, y - 9), (x + 8, y + 6), (x - 8, y + 6)], fill=(230, 190, 30), outline=(90, 70, 0)); t = o['n']
    bb = d.textbbox((x + 11, y - 7), t, font=font(11, True)); d.rectangle([bb[0] - 2, bb[1] - 1, bb[2] + 2, bb[3] + 1], fill=(255, 250, 220)); d.text((x + 11, y - 7), t, fill=(80, 60, 0), font=font(11, True))
for nm, x, y in C.get('beschriftung', []):
    d.text((x * S, y * S), nm.upper(), fill=(120, 110, 150), font=font(17, True))
d.text((ww['f'][0][0] * S + 6, ww['f'][0][1] * S + 4), 'HÖRMA UND SÖHNE', fill=(40, 100, 50), font=font(13, True))
lx, ly = 14, H * S - 190; d.rectangle([lx - 6, ly - 8, lx + 330, ly + 176], fill=(250, 248, 240), outline=(120, 120, 120))
leg = [((60, 60, 70), 'Schnellstraße'), ((40, 40, 40), 'Hauptstraße'), ((90, 90, 90), 'Sammelstraße'), ((220, 130, 20), 'Steigung über 60 % der Grenze ihrer Klasse'), ((210, 30, 30), 'Steigung über der Grenze'),
       ((40, 110, 190), 'Brücke'), ((40, 40, 40), 'Fernbahn auf Damm'), ((120, 60, 160), 'Fernbahn auf Viadukt · Durchfahrt'), ((200, 60, 40), 'Hochbahn mit Station')]
for i, (c, t) in enumerate(leg): d.line([lx, ly + 8 + i * 18, lx + 30, ly + 8 + i * 18], fill=c, width=5); d.text((lx + 38, ly + i * 18), t, fill=(0, 0, 0), font=font(12))
rahmen(d, 'DER BLOCK · Karte 2 · Stufe 1 · Wasser, Bahn, Gerüst der Straßen', 'Zahlen an den Straßen: tiefster und höchster Punkt · gelbe Dreiecke: geplante Lage besonderer Orte (werden in Stufe 2 gesetzt)')
im.save(ZIEL + '/stufe1-netz.png')

# ---- Bild 3: Schnitte
def schnitt_bild(strecken, datei):
    BW, BH = 1500, 300 * len(strecken) + 30; im = Image.new('RGB', (BW, BH), (250, 248, 240)); d = ImageDraw.Draw(im)
    for i, (titel, P, z, extra) in enumerate(strecken):
        y0 = 30 + i * 300; L = [0.0]
        for a, b in zip(P, P[1:]): L.append(L[-1] + hyp(b[0] - a[0], b[1] - a[1]) * FM)
        X = lambda m: 70 + m / L[-1] * (BW - 110); Y = lambda v: y0 + 250 - v / 50 * 220
        d.text((70, y0 - 4), titel, fill=(0, 0, 0), font=font(15, True))
        for v in range(0, 51, 10): d.line([70, Y(v), BW - 40, Y(v)], fill=(215, 210, 200)); d.text((34, Y(v) - 7), '%d m' % v, fill=(90, 90, 90), font=font(11))
        for m in range(0, int(L[-1]) + 1, 250): d.line([X(m), Y(0), X(m), Y(0) + 5], fill=(90, 90, 90)); d.text((X(m) - 14, Y(0) + 7), '%d m' % m, fill=(90, 90, 90), font=font(10))
        g = [hz(q) for q in P]
        d.polygon([(X(L[0]), Y(0))] + [(X(l_), Y(v)) for l_, v in zip(L, g)] + [(X(L[-1]), Y(0))], fill=(214, 196, 160))
        for k in range(len(P)):
            if wm[min(H - 1, int(P[k][1])), min(W - 1, int(P[k][0]))]: d.line([X(L[k]), Y(0), X(L[k]), Y(.4)], fill=(120, 170, 210), width=2)
        d.line([(X(l_), Y(v)) for l_, v in zip(L, z)], fill=(30, 30, 30), width=3)
        for name, k, col in extra:
            d.line([X(L[k]), Y(z[k]), X(L[k]), Y(z[k]) - 34], fill=col); d.text((X(L[k]) + 3, Y(z[k]) - 46), name, fill=col, font=font(11, True))
        d.text((BW - 330, y0 - 2), '2-fach überhöht · größte Steigung %.1f %%' % steig(P, z).max(), fill=(90, 90, 90), font=font(11))
    im.save(datei)


def marken(l):
    out = []; tr = cKDTree(np.array(l['P']))
    for m in LIN:
        if m is l: continue
        dd, j = tr.query(np.array(m['P'])); k = int(np.argmin(dd))
        if dd[k] < 1.3: out.append((m['n'], int(j[k]), (60, 60, 60)))
    dd, j = tr.query(np.array(DAMM)); k = int(np.argmin(dd))
    if dd[k] < 1.3: out.append(('Fernbahn', int(j[k]), (120, 60, 160)))
    return out


by = {l['n']: l for l in LIN}
schnitt_bild([('Schnitt Achse, von Norden (Ring) nach Süden (Kai)', by['Achse']['P'], by['Achse']['z'], marken(by['Achse'])),
              ('Schnitt Westachse, von Norden nach Süden', by['Westachse']['P'], by['Westachse']['z'], marken(by['Westachse'])),
              ('Schnitt Feldstraße, von Westen nach Osten', by['Feldstraße']['P'], by['Feldstraße']['z'], marken(by['Feldstraße'])),
              ('Schnitt Fernbahn, von Westen nach Osten (Gleis über Grund)', DAMM, zd, [])], ZIEL + '/stufe1-schnitt.png')

np.save(ZIEL + '/hoehe.npy', h.astype(np.float32))
import pickle
pickle.dump([dict(n=l['n'], k=l['k'], P=[(float(q[0]), float(q[1])) for q in l['P']], z=[float(v) for v in l['z']], bauwerk=[bool(v) for v in l['nass']]) for l in LIN], open(ZIEL + '/strassenhoehe.pkl', 'wb'))   # Gradienten der Hauptstraßen (Damm, Brücke, Einschnitt) für den Generator (N1)
json.dump(dict(stadt=C['name'], stufe=1, felder=[W, H], massstab_m=FM, hoehe=dict(min=float(h[land].min()), max=float(h.max()), mittel=float(h[land].mean())),
               strassen=zeilen, durchfahrten=durch, pruefung=PR), open(ZIEL + '/stufe1.json', 'w'), indent=1, ensure_ascii=False)
print('%-8s %-4s %s' % ('Regel', '', 'Ergebnis'))
for r in PR: print('%-8s %-4s %s: %s' % (r['nr'], 'ok' if r['ok'] else 'FEHL', r['regel'], r['wert']))
print()
for z in zeilen: print('  %-14s %-8s %5d m  %5.1f–%5.1f m  max %4.1f %% (Grenze %d)%s' % (z['n'], z['klasse'], z['laenge_m'], z['von_m'], z['bis_m'], z['steigung_max'], z['grenze'], '  Brücke' if z['bruecke_felder'] else ''))
