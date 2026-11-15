# THE BLOCK – Probe: Teilung der Grundstücke nach SB5 als reine Geometrie (Auftrag 15.11.2026, 20:40, Wortlaut „Ja mach..“)
# Vorbild: SB5 (zwei Reihen, Rückgrenze gerade in der Mitte, Seitengrenzen rechtwinklig zur eigenen Front, Eckgrundstücke an zwei Straßen,
#          Kopfzone N4 ab 55 m kurzer Seite, 20 m tief), SB6 (Breiten je Nutzung, ± 30 %), SB12 (Linien aus der Regel, nicht aus dem Raster)
# Nur eine Probe: liest art/karte3/karte.json, ändert nichts an Karte, Teilung oder Spieldatei.
# Ablauf je Block (keine neue Regel, nur SB5 als Geometrie):
#   1. Block = Fläche bis zur gezeichneten Gehwegkante (Straßenband w/2 + sw, Plätze), als Vieleck.
#   2. Hat der Block eine einspringende Ecke (L-Form), wird er dort mit der Verlängerung einer Kante in zwei Stücke geteilt.
#   3. Je Stück: längste Straßenseite = Front; liegt gegenüber eine Straße, Rückgrenze gerade in der Mitte (zwei Reihen); kurze Straßenseiten
#      ab 55 m bekommen eine Kopfzone (20 m tief, Eckgrundstücke 20 × 20 m); jede Reihe wird rechtwinklig zu ihrer eigenen Front in Breiten
#      der Nutzung geschnitten (teilung.breiten). Alles mit geraden Schnitten durch Vielecke – Linien treffen sich darum von selbst.
# Aufruf: python3 tools/karte3/probe_geometrie.py [--nur-messen]   → art/karte3/probe-geometrie.png
import sys, os, json, math
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
from skimage.measure import find_contours, approximate_polygon
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'tools', 'karte3'))
import teilung, flaechen
K = json.load(open(os.path.join(ROOT, 'art/karte3/karte.json'))); N = K['w']; M = K['massstab_m']
def rle(q):
    a = np.zeros(N * N, np.int32); k = 0
    for t in range(0, len(q), 2): a[k:k + q[t + 1]] = q[t]; k += q[t + 1]
    return a.reshape(N, N)
T = rle(K['t']); NU = rle(K['nutzung']); GR = rle(K['grund'])
NUT = {u['code']: u for u in flaechen.NUTZUNGEN}
SEG = np.array([[a[0], a[1], b[0], b[1], s['w'] / 2, s['w'] / 2 + s['sw']] for s in K['strassen'] for a, b in zip(s['p'], s['p'][1:])], float)
PLP = [Path(p['p']) for p in K.get('plaetze', [])]
BLK, _ = ndi.label((T == 8) & (GR > 0))
F = 2                                                   # feines Raster für den Umriss: 0,5 m

# ---------- Geometrie: dasselbe Modul wie der Generator (tools/karte3/geometrie.py, seit Auftrag 21:05) ----------
import geometrie as GEO
GEO.setze(K['strassen'], [p['p'] for p in K.get('plaetze', [])])
flaeche = GEO.flaeche
PLM = np.zeros((N, N), bool)
if PLP:
    _xx, _yy = np.meshgrid((np.arange(N) + .5) * M, (np.arange(N) + .5) * M); _pts = np.c_[_xx.ravel(), _yy.ravel()]
    for _pp in PLP: PLM |= _pp.contains_points(_pts).reshape(N, N)
ZONE_OK = np.isin(T, (1, 2)) | PLM
def band_abst(x, y, w='aussen'):
    """Abstand zur Gehwegkante (aussen) oder zur Fahrbahnkante (innen) – nur fürs Bild."""
    r = SEG[:, 5] if w == 'aussen' else SEG[:, 4]; d = np.full(np.shape(x), 99.0)
    for (ax, ay, bx, by), rr in zip(SEG[:, :4], r):
        if min(ax, bx) - rr > np.max(x) + 1 or max(ax, bx) + rr < np.min(x) - 1 or min(ay, by) - rr > np.max(y) + 1 or max(ay, by) + rr < np.min(y) - 1: continue
        dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); d = np.minimum(d, np.hypot(x - ax - t * dx, y - ay - t * dy) - rr)
    return d
def teile_block(L_):
    blk = BLK == L_; nu = int(np.bincount(NU[blk]).argmax()); u_ = NUT.get(nu)
    jj, ii = np.nonzero(blk); seed = int(abs(ii.mean() * M * 7.0 + jj.mean() * M * 13.0))
    if u_ is None:
        P, _ = GEO.umriss(blk, ZONE_OK, M); return P, [P], None
    P, tl = GEO.teile_block(blk, ZONE_OK, u_, M, seed)
    return P, [t for t, _ in tl], u_

# ---------- Messen ----------
def messen(P, teile_):
    m = GEO.messen(P, [(t, None) for t in teile_]); return m['luecke'], m['doppelt'], m['streifen'], m['flaeche'], m['ohne_strasse']

STELLEN = [('Bild 1 – Platte West', 868, 362), ('Bild 2 – Nordvorstadt', 1496, 1004), ('Bild 3 – Nordvorstadt', 1121, 1010),
           ('Bild 4 – Nordvorstadt', 1013, 1007), ('Bild 5 – Altstadt, L-Block (rotes Oval)', 1061, 1796), ('Bild 6 – Hafenvorstadt', 320, 1532),
           ('Bild 7 – Hafenvorstadt, schiefer Block', 476, 1547), ('Bild 8 – Hafenvorstadt', 698, 1592), ('Bild 9 – Altstadt', 868, 1625)]
if os.environ.get('STELLEN'):                           # andere Stellen ansehen: STELLEN="x,y;x,y" (Bild nach PROBE_BILD)
    STELLEN = [('Stelle %d (%s)' % (k + 1, q), float(q.split(',')[0]), float(q.split(',')[1])) for k, q in enumerate(os.environ['STELLEN'].split(';'))]
def block_an(x, y):
    j, i = int(y / M), int(x / M); w_ = BLK[max(j - 8, 0):j + 9, max(i - 8, 0):i + 9]
    return int(np.bincount(w_[w_ > 0]).argmax())

ERG = []
for name, x, y in STELLEN:
    L_ = block_an(x, y); P, teile_, u_ = teile_block(L_)
    lu, do, st, fl, oh = messen(P, teile_); ERG.append((name, L_, P, teile_, u_, lu, do, st, fl, oh))
    print('%-42s Block %4d %-28s %3d Grundstücke · Lücke %.1f m² · doppelt %.1f m² von %.0f m² · Streifen %d · ohne Straße %d' % (name, L_, (u_ or {}).get('n', '–'), len(teile_), lu, do, fl, st, oh))
ok = all(e[5] <= .005 * e[8] and e[6] <= .005 * e[8] and e[7] == 0 and e[9] == 0 for e in ERG)
print('Messung der Probe: %s (Lücke und Überlappung je höchstens 0,5 %% der Blockfläche, keine Streifen, jedes Grundstück an der Straße)' % ('lückenlos, ohne Überlappung, keine Streifen, alle an der Straße' if ok else 'NICHT ERFÜLLT'))
if '--nur-messen' in sys.argv: sys.exit(0 if ok else 1)

# ---------- Bild ----------
S = 3.0                                                     # Bildpunkte je Meter
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: FONT = ImageFont.load_default()
def grund(P, rand=12):
    x0, y0 = P.min(0) - rand; x1, y1 = P.max(0) + rand
    w, h = int((x1 - x0) * S), int((y1 - y0) * S)
    xs = x0 + (np.arange(w) + .5) / S; ys = y0 + (np.arange(h) + .5) / S; X, Y = np.meshgrid(xs, ys)
    da = band_abst(X, Y, 'aussen'); di = band_abst(X, Y, 'innen')
    rgb = np.zeros((h, w, 3), np.uint8); rgb[:] = (222, 208, 176)
    tt = T[np.clip((Y / M).astype(int), 0, N - 1), np.clip((X / M).astype(int), 0, N - 1)]
    rgb[(tt == 3) & (da > 0)] = (168, 186, 140); rgb[(tt == 4) & (da > 0)] = (140, 170, 200)
    rgb[da <= 0] = (204, 198, 186); rgb[di <= 0] = (128, 128, 126)
    return Image.fromarray(rgb), (x0, y0)
def zeichne(im, o, linien, farbe=(40, 30, 20), breite=2):
    d = ImageDraw.Draw(im)
    for g in linien: d.line([((g[0] - o[0]) * S, (g[1] - o[1]) * S), ((g[2] - o[0]) * S, (g[3] - o[1]) * S)], fill=farbe, width=breite)
def _kreuz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def innen_kanten(P, teile_):
    """Kanten der Grundstücke, die nicht auf dem Umriss liegen (die Gehwegkante ist schon die Grenze)."""
    out = []; PP = Path(P)
    for t in teile_:
        for k in range(len(t)):
            a, b = t[k], t[(k + 1) % len(t)]
            if np.linalg.norm(b - a) < .3: continue
            m = (a + b) / 2; dmin = min(abs(_kreuz(P[(q + 1) % len(P)] - P[q], m - P[q])) / max(np.linalg.norm(P[(q + 1) % len(P)] - P[q]), 1e-9)
                                       if 0 <= (m - P[q]) @ (P[(q + 1) % len(P)] - P[q]) <= (P[(q + 1) % len(P)] - P[q]) @ (P[(q + 1) % len(P)] - P[q]) else 99 for q in range(len(P)))
            if dmin > .4: out.append([*a, *b])
    return out
tafeln = []
for name, L_, P, teile_, u_, lu, do, st, fl, oh in ERG:
    links, o = grund(P); rechts = links.copy()
    blk = BLK == L_
    alt = [g for g in K['grundstuecksgrenzen'] if blk[min(max(int((g[1] + g[3]) / 2 / M), 0), N - 1), min(max(int((g[0] + g[2]) / 2 / M), 0), N - 1)]
           or (P.min(0)[0] - 2 <= (g[0] + g[2]) / 2 <= P.max(0)[0] + 2 and P.min(0)[1] - 2 <= (g[1] + g[3]) / 2 <= P.max(0)[1] + 2 and Path(P).contains_point(((g[0] + g[2]) / 2, (g[1] + g[3]) / 2)))]
    zeichne(links, o, alt); zeichne(rechts, o, innen_kanten(P, teile_))
    w, h = links.size; tafel = Image.new('RGB', (2 * w + 12, h + 44), 'white'); tafel.paste(links, (0, 44)); tafel.paste(rechts, (w + 12, 44))
    d = ImageDraw.Draw(tafel); d.text((4, 2), name + (' · ' + u_['n'] if u_ else ''), fill=(0, 0, 0), font=FONT)
    d.text((4, 22), 'heute', fill=(90, 90, 90), font=FONT); d.text((w + 16, 22), 'Probe: %d Grundstücke, nur gerade Schnitte' % len(teile_), fill=(90, 90, 90), font=FONT)
    tafeln.append(tafel)
vb = Image.open(os.path.join(ROOT, 'art/vorbilder/messung-hamburg-1115/grundkarte-block-turnerstr-5m.png')).convert('RGB')
vb.thumbnail((900, 600)); kopf = Image.new('RGB', (vb.width, vb.height + 24), 'white'); kopf.paste(vb, (0, 24))
ImageDraw.Draw(kopf).text((4, 2), 'Vorbild SB5: Hamburg, Grundkarte 1:5000, Karolinenviertel (Gitter 5 m)', fill=(0, 0, 0), font=FONT)
spalten = 3; zeilen_ = [tafeln[k:k + spalten] for k in range(0, len(tafeln), spalten)]
B = max(sum(t.width for t in z) + 20 * (len(z) - 1) for z in zeilen_); H = kopf.height + 20 + sum(max(t.height for t in z) + 20 for z in zeilen_)
bild = Image.new('RGB', (max(B, kopf.width), H), 'white'); bild.paste(kopf, (0, 0)); yy = kopf.height + 20
for z in zeilen_:
    xx = 0
    for t in z: bild.paste(t, (xx, yy)); xx += t.width + 20
    yy += max(t.height for t in z) + 20
_ziel = os.environ.get('PROBE_BILD', os.path.join(ROOT, 'art/karte3/probe-geometrie.png')); bild.save(_ziel); print('→', _ziel, bild.size)
