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

# ---------- Messen (Fassung 4: Prüfungen aus geometrie.messen4; vorher = Fassung 3, wie die Stadt heute) ----------
STELLEN = [('Bild 1 – Platte West', 868, 362), ('Bild 2 – Nordvorstadt', 1496, 1004), ('Bild 3 – Nordvorstadt', 1121, 1010),
           ('Bild 4 – Nordvorstadt', 1013, 1007), ('Bild 5 – Altstadt, L-Block (rotes Oval)', 1061, 1796), ('Bild 6 – Hafenvorstadt', 320, 1532),
           ('Bild 7 – Hafenvorstadt, schiefer Block', 476, 1547), ('Bild 8 – Hafenvorstadt', 698, 1592), ('Bild 9 – Altstadt', 868, 1625),
           ('Meldung 22:12 Bild 1 – Fächer', 1660, 779), ('Meldung 22:12 Bild 2 – große Grundstücke', 381, 846),
           ('Meldung 22:12 Bild 3 – Dreiecke', 465, 779), ('Meldung 22:12 Bild 4 – 6.400 m²', 728, 928)]
if os.environ.get('STELLEN'):                           # andere Stellen ansehen: STELLEN="x,y;x,y" (Bild nach PROBE_BILD)
    STELLEN = [('Stelle %d (%s)' % (k + 1, q), float(q.split(',')[0]), float(q.split(',')[1])) for k, q in enumerate(os.environ['STELLEN'].split(';'))]
def block_an(x, y):
    j, i = int(y / M), int(x / M); w_ = BLK[max(j - 8, 0):j + 9, max(i - 8, 0):i + 9]
    return int(np.bincount(w_[w_ > 0]).argmax())
def beide(L_):
    """Stand A (Fassung 4 mit den zwei Fixes von 22:50) und Stand B (dazu die vier Vorschläge) für denselben Block."""
    blk = BLK == L_; nu = int(np.bincount(NU[blk]).argmax()); u_ = NUT[nu]
    jj, ii = np.nonzero(blk); seed = int(abs(ii.mean() * M * 7.0 + jj.mean() * M * 13.0))
    GEO.VARIANTE = 'A'; P, UA = GEO.teile_block4(blk, ZONE_OK, u_, M, seed)
    GEO.VARIANTE = 'B'; P, UB = GEO.teile_block4(blk, ZONE_OK, u_, M, seed); GEO.VARIANTE = 'A'
    return P, u_, UA, UB
SP = (('luecke', 'Lücke m²'), ('doppelt', 'doppelt m²'), ('streifen', 'Streifen'), ('ohne_strasse', 'ohne Straße'), ('tief', 'tiefer 35 m'), ('gross', 'zu groß'), ('keile', 'Keile'), ('breit', 'breiter max'), ('flach', 'flacher 12 m'), ('hof_keil', 'Hof-Zipfel'))
def zeile(m): return ' · '.join('%s %g' % (t, round(m[k], 1)) for k, t in SP) + ' · rechtwinklig %d/%d' % (m['quer_ok'], m['quer'])

if '--gegenprobe' in sys.argv:
    # absichtlich falsche Fälle an einem echten Block: jede Prüfung muss ihren Fall finden (F41)
    P, u_, U3, U4 = beide(block_an(1496, 1004)); U4 = U3; c = P.mean(0); ok = True
    def fall(name, U, schluessel):
        global ok
        m = GEO.messen4(P, U, u_); gut = all(m[k] > 0 for k in schluessel); ok &= gut
        print('Gegenprobe %-38s erwartet %s: %s' % (name, ', '.join(schluessel), 'ok' if gut else 'NICHT ERKANNT'))
    Pt, ut, _, _ = beide(block_an(381, 846)); mt = GEO.messen4(Pt, [dict(polys=[Pt], seite=None, art='reihe')], ut); gut = mt['tief'] > 0 and mt['gross'] > 0; ok &= gut
    print('Gegenprobe %-38s erwartet tief, gross: %s' % ('tiefer Block als ein Grundstück', 'ok' if gut else 'NICHT ERKANNT'))
    fall('Block halb so groß in der Mitte', [dict(polys=[c + (P - c) * .5], seite=None, art='reihe')], ('luecke', 'ohne_strasse'))
    fall('Grundstück doppelt', U4 + [dict(U4[0])], ('doppelt',))
    n = np.array([1.0, 0.0]); d1 = GEO.schneide(P, n, n @ c); k = int(np.argmax(np.linalg.norm(P - c, axis=1)))
    fall('Dreieck mitten im Block', U4 + [dict(polys=[np.array([c, c + [18, 3], c + [18, -3]])], seite=None, art='reihe')], ('keile',))
    sch = dict(a=c, b=c + [1, 0], u=np.array([1.0, 0.0]), n=np.array([0.0, 1.0]))
    fall('Grundstück 60 m breit', [dict(polys=[P], seite=sch, art='reihe')], ('breit',))
    # Grenze schräg zur Straße: ein echtes Reihengrundstück, dessen Seitengrenze um 30° gedreht ist
    g0 = next(g for g in U4 if g['art'] == 'reihe' and len(g['polys']) == 1); se = g0['seite']; mi = g0['polys'][0].mean(0)
    w = math.radians(30); us = np.array([se['u'][0] * math.cos(w) - se['u'][1] * math.sin(w), se['u'][0] * math.sin(w) + se['u'][1] * math.cos(w)])
    m = GEO.messen4(P, [dict(polys=[t], seite=se, art='reihe') for t in (GEO.schneide(P, us, us @ mi), GEO.schneide(P, -us, -(us @ mi)))], u_)
    gut = m['quer'] > 0 and m['quer_ok'] < m['quer']; ok &= gut; print('Gegenprobe %-38s erwartet nicht rechtwinklig: %s (%d von %d rechtwinklig)' % ('Seitengrenze 30° schräg zur Straße', 'ok' if gut else 'NICHT ERKANNT', m['quer_ok'], m['quer']))
    sys.exit(0 if ok else 1)

ERG = []; SUM3 = dict.fromkeys([k for k, _ in SP] + ['quer', 'quer_ok', 'grundstuecke', 'hoefe', 'gaenge', 'gassen'], 0); SUM4 = dict(SUM3)
for name, x, y in STELLEN:
    L_ = block_an(x, y); P, u_, U3, U4 = beide(L_); m3 = GEO.messen4(P, U3, u_); m4 = GEO.messen4(P, U4, u_); ERG.append((name, L_, P, u_, U3, U4, m3, m4))
    for k in SUM3: SUM3[k] += m3[k]; SUM4[k] += m4[k]
    print('%s · Block %d · %s (%.0f m²)' % (name, L_, u_['n'], m4['flaeche']))
    print('   Stand A %3d Grundstücke (%d Hof bis %.0f m², %d Gang) · %s' % (len(U3), m3['hoefe'], m3['hof_max'], m3['gaenge'], zeile(m3)))
    print('   Stand B %3d Grundstücke (%d Hof bis %.0f m², %d Gang, %d Gasse) · %s' % (len(U4) - m4['gassen'], m4['hoefe'], m4['hof_max'], m4['gaenge'], m4['gassen'], zeile(m4)))
print('SUMME Stand A  %d Grundstücke (%d Hof, %d Gang) · %s' % (SUM3['grundstuecke'], SUM3['hoefe'], SUM3['gaenge'], zeile(SUM3)))
print('SUMME Stand B  %d Grundstücke (%d Hof, %d Gang, %d Gasse) · %s' % (SUM4['grundstuecke'] - SUM4['gassen'], SUM4['hoefe'], SUM4['gaenge'], SUM4['gassen'], zeile(SUM4)))
ok = all(m4['luecke'] <= .005 * m4['flaeche'] and m4['doppelt'] <= .005 * m4['flaeche'] and not any(m4[k] for k in ('streifen', 'ohne_strasse', 'tief', 'gross', 'keile')) for *_, m4 in ERG) and SUM4['quer_ok'] >= .95 * max(SUM4['quer'], 1)
print('Messung Stand B: %s' % ('ERFÜLLT (lückenlos, keine Überlappung, keine Streifen, alle an der Straße, keines tiefer als 35 m oder zu groß, keine Keile, ≥ 95 % rechtwinklig)' if ok else 'NICHT ERFÜLLT'))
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
tafeln = []
for name, L_, P, u_, U3, U4, m3, m4 in ERG:
    links, o = grund(P); rechts = links.copy()
    for im_, U_ in ((links, U3), (rechts, U4)):
        d = ImageDraw.Draw(im_)
        for g in U_:
            if g['art'] in ('hof', 'gasse'):
                for t in g['polys']: d.polygon([((q[0] - o[0]) * S, (q[1] - o[1]) * S) for q in t], fill=(196, 178, 140) if g['art'] == 'hof' else (204, 198, 186))
        zeichne(im_, o, GEO.linien4(P, [g for g in U_ if g['art'] != 'gasse']))
    w, h = links.size; w2 = max(2 * w + 12, 760); tafel = Image.new('RGB', (w2, h + 64), 'white'); tafel.paste(links, (0, 64)); tafel.paste(rechts, (max(w + 12, 380), 64))
    d = ImageDraw.Draw(tafel); d.text((4, 2), name + ' · ' + u_['n'], fill=(0, 0, 0), font=FONT); xr = max(w + 16, 384)
    d.text((4, 22), 'Stand A: %d Grundstücke, %d Hof' % (len(U3), m3['hoefe']), fill=(90, 90, 90), font=FONT)
    d.text((4, 42), 'zu groß %d · Keile %d · flacher 12 m %d' % (m3['gross'], m3['keile'], m3['flach']), fill=(150, 60, 40), font=FONT)
    d.text((xr, 22), 'Stand B: %d Grundstücke, %d Hof, %d Gasse' % (len(U4) - m4['gassen'], m4['hoefe'], m4['gassen']), fill=(90, 90, 90), font=FONT)
    d.text((xr, 42), 'zu groß %d · Keile %d · flacher 12 m %d' % (m4['gross'], m4['keile'], m4['flach']), fill=(150, 60, 40), font=FONT)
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
_ziel = os.environ.get('PROBE_BILD', os.path.join(ROOT, 'art/karte3/probe-geometrie-ab.png')); bild.save(_ziel); print('→', _ziel, bild.size)
