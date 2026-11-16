# Vorbild: SB15, SB12 – Prüfung „Boden als Formen“ (bauzettel-boden-formen.md), vor dem Bau geschrieben (Auftrag 16.11.2026, 16:05)
"""Misst, ob die Flächen im Spiel genau auf ihren Vielecken liegen.

An fünf Stellen (Rathaus-Südostecke, Einmündung Fußgängerzone, Markt, steilste Fläche, Wendekreis; boden_formen.teststellen) wird der Boden auf 0,05 m so nachgerechnet, wie das Spiel ihn zeichnet
(Shader bodenart wie welt_motor.html, darüber die Formen):
  S1  Flächenfarbe weiter als 0,05 m außerhalb jedes Vielecks (Zipfel): m² und größter Abstand
  S2  im Vieleck (tiefer als 0,05 m, nach dem Zuschnitt am Band) eine andere Farbe: m²
Für die ganze Stadt, genau (Vielecke, shapely):
  G1  Dreiecke der Formen gegen die zugeschnittenen Flächen: Abweichung breiter als 1 cm in m² (soll 0; die Gesamtfläche nur zur Info, Rundung auf 1 mm)
  G2  Flächen auf der Fahrbahn (R > 0): m²;  G3 Grundstücke im Gehwegband, dicker als 0,3 m: m² (dünnere zur Info: bleiben, gerade Kante)
  G4  Bauland ohne Fläche weiter als 2 m vom Band (zeigt Gehweg im Block): m², ohne die Lücken am Platz (Straßenraum nach SB15)
  L1  Spiellogik unverändert: Bodenart (typ()) wie ohne Formen, Bildpunkte anders (Gegenprobe: einer geändert)
  D1, D2 Datenbefunde (kein Abbruch): Formen auf Straßenfeldern außerhalb des Bands, auf Grün – Stücke dicker als 1 m (m², Anzahl, größte)
  H1  Höhe: Ebene minus Gelände an Ecken, Kantenmitten und Mitten der Dreiecke (ebene Stücke): kleinster und größter Wert (soll 0 … 0,025 m, unter den Grundstücksgrenzen bei 0,035 m; Stücke am Netz liegen bauartbedingt 0,005 m über hoehe() und werden nicht abgetastet)
Aufruf: python3 tools/karte3/pruef_formen.py [--ohne-formen] [--gegenprobe] [--bilder <ordner>]
  --ohne-formen: Ausgangswert (Probe Schritt 2, ohne Formen; nur S1, S2)
  --gegenprobe:  schiebt die Formen des Rathauses um 0,3 m nach Osten und ändert einen Bildpunkt der Bodenart – S1, G1 und L1 müssen anschlagen
Rückgabewert 1, wenn eine Grenze nicht hält."""
import sys, os, io, contextlib, json
import numpy as np, shapely
from shapely.geometry import Polygon, box
from scipy.ndimage import map_coordinates
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools'); sys.path.insert(0, 'tools/karte3')
OHNE = '--ohne-formen' in sys.argv; GEGEN = '--gegenprobe' in sys.argv
BILDER = sys.argv[sys.argv.index('--bilder') + 1] if '--bilder' in sys.argv else None
os.environ['BODEN_NEU'] = '1'
if OHNE: os.environ.pop('BODEN_FORMEN', None)
else: os.environ['BODEN_FORMEN'] = '1'
src = open('tools/karte3/welt3.py').read(); g = {'__file__': os.path.join(ROOT, 'tools/karte3/welt3.py'), '__name__': 'pruef'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:src.index("BODEN = dict(")], 'welt3_teil', 'exec'), g)
import boden_formen as BFo
A2N_REF = None
if not OHNE:                                                    # Bezug für L1: Bodenart der Spiellogik ohne Formen
    os.environ.pop('BODEN_FORMEN'); g0 = {'__file__': g['__file__'], '__name__': 'pruef0'}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:src.index("BODEN = dict(")], 'welt3_teil', 'exec'), g0)
    A2N_REF = g0['A2N']; os.environ['BODEN_FORMEN'] = '1'; del g0
K = g['K']; M = g['M']; S = g['WB'].S; hS = M / S; fk = 3.0 * g['WB'].K
FORMEN = g.get('FORMEN') or []
FMAP = list(g.get('_fcodes', [])) if FORMEN else []
FCODES = sorted({u['code'] for u in K['nutzungen']} | {g['WB'].PARKPLATZ})       # Farben von Flächen (Pflaster 21 sieht aus wie Gehweg)
q8 = lambda D: np.clip(np.round(128 + D * 3.0 * g['WB'].K), 0, 255)
RQ = q8(g['_R']); GQ = q8(g['_G']); GRr = np.clip(np.round(128 + g['_gf'] * 254), 0, 255); A2N = g['A2N']; BNG = g['_bng']

if GEGEN:
    rid = {x['id'] for x in K['grundstuecke'] if x.get('sonder') == 'Rathaus'}
    rp = shapely.union_all([Polygon(p) for f in K['flaechen'] if f['id'] in rid for p in f['polys']])
    for f in FORMEN:
        T = f[2]; m = np.array(T).reshape(-1, 2)
        if shapely.intersects(rp, Polygon(m[:3])): f[2] = (m + [0.3, 0]).ravel().tolist()

def boden(x, y):
    """bodenart() aus welt_motor.html: Wasser, Fahrbahn, Gehweg, weiches Grün, harte Bodenart"""
    u = x / hS - .5; v = y / hS - .5
    rb = (map_coordinates(RQ, [v, u], order=1, mode='nearest') - 128) / fk; gb = (map_coordinates(GQ, [v, u], order=1, mode='nearest') - 128) / fk
    ii = np.clip((x / hS).astype(int), 0, A2N.shape[1] - 1); jj = np.clip((y / hS).astype(int), 0, A2N.shape[0] - 1); a = A2N[jj, ii]
    gr = map_coordinates(GRr, [v, u], order=1, mode='nearest')
    c = np.where(gr > 128, 3, BNG[jj, ii]); c = np.where(gb > 0, 2, c); c = np.where(rb > 0, 1, c); c = np.where(a == 4, 4, c)
    return np.where(np.isin(c, FMAP), 2, c) if FMAP else c      # P_BODEN mit Formen: diese Codes als Gehweg (FMAP im Motor)

DREI = []                                   # (Code, Dreieck als 3×2) aller Formen
for f in FORMEN:
    m = np.array(f[2]).reshape(-1, 3, 2)
    for d in m: DREI.append((f[0], d))
D_BOX = np.array([[d[:, 0].min(), d[:, 1].min(), d[:, 0].max(), d[:, 1].max()] for _, d in DREI]) if DREI else np.zeros((0, 4))

def bild(x0, y0, x1, y1, st=.05):
    xs = np.arange(x0, x1, st) + st / 2; ys = np.arange(y0, y1, st) + st / 2; X, Y = np.meshgrid(xs, ys)
    c = boden(X.ravel(), Y.ravel()).reshape(X.shape)
    if len(D_BOX):
        for k in np.flatnonzero((D_BOX[:, 2] >= x0) & (D_BOX[:, 0] <= x1) & (D_BOX[:, 3] >= y0) & (D_BOX[:, 1] <= y1)):
            t, d = DREI[k]; drin = Path(d).contains_points(np.c_[X.ravel(), Y.ravel()]).reshape(X.shape); c[drin] = t
    return X, Y, c

VIEL = [shapely.make_valid(Polygon(p)) for f in K["flaechen"] for p in f["polys"] if len(p) >= 3] + [shapely.make_valid(Polygon(p["p"])) for p in K.get("plaetze", [])]
ALLE = shapely.union_all(VIEL)
FL, FZ = BFo.formen(K, g['_R'], g['_G0'], g['PFLASTER'], g['WB'].PARKPLATZ)
ZUG = {}
for c_, P_ in FL: ZUG.setdefault(c_, []).append(P_)
ZUG = {c_: shapely.union_all(v) for c_, v in ZUG.items()}

ST, GEF = BFo.teststellen(K, FL, g['Z'], g['BRUCH'], M)
GR_ = {'wendekreis': 15}
STELLEN = {n_: (x - GR_.get(n_, 10), y - GR_.get(n_, 10), x + GR_.get(n_, 10), y + GR_.get(n_, 10)) for n_, (x, y) in ST.items()}
erg = {'ausgangswert' if OHNE else 'formen': True, 'gegenprobe': GEGEN, 'steilste_flaeche_gefaelle_prozent': GEF}
fehl = []
for n_, (x0, y0, x1, y1) in STELLEN.items():
    X, Y, c = bild(x0, y0, x1, y1)
    fl = np.isin(c, FCODES); pts = shapely.points(X[fl], Y[fl]); dist = shapely.distance(ALLE, pts) if fl.any() else np.zeros(0)
    zipf = dist > .05
    S1 = dict(m2=round(float(zipf.sum()) * .0025, 2), max_m=round(float(dist.max()) if dist.size else 0.0, 2))
    # S2: tief im zugeschnittenen Vieleck (über 0,05 m), andere Farbe
    s2 = 0
    for c_, P_ in ZUG.items():
        win = P_.intersection(box(x0, y0, x1, y1)).buffer(-.05)
        if win.is_empty: continue
        inn = shapely.contains_xy(win, X, Y); s2 += int((inn & (c != c_)).sum())
    erg[n_] = dict(S1=S1, S2_m2=round(s2 * .0025, 2))
    if not OHNE and (S1['m2'] > 0 or s2 > 0): fehl.append('%s: S1 %.2f m² (bis %.2f m), S2 %.2f m²' % (n_, S1['m2'], S1['max_m'], s2 * .0025))
    if BILDER:
        from PIL import Image, ImageDraw
        FAR = {1: (136, 134, 130), 2: (205, 198, 184), 3: (166, 178, 138), 4: (140, 166, 180), 20: (136, 134, 130), 21: (205, 198, 184), 8: (239, 233, 220)}
        for u in K['nutzungen']: FAR[u['code']] = tuple(u['farbe'])
        im = np.zeros(c.shape + (3,), np.uint8)
        for v in np.unique(c): im[c == v] = FAR.get(int(v), (255, 0, 255))
        im[np.isin(c, FCODES) & (shapely.distance(ALLE, shapely.points(X, Y)) > .05)] = (230, 0, 0)       # Zipfel rot
        I = Image.fromarray(im[::-1][::-1]).resize((400, 400), Image.NEAREST); d_ = ImageDraw.Draw(I); sx = 400 / (x1 - x0)
        for P_ in VIEL:
            for pp_ in BFo._teile(P_.intersection(box(x0 - 1, y0 - 1, x1 + 1, y1 + 1))): d_.line([((x - x0) * sx, (y - y0) * sx) for x, y in pp_.exterior.coords], fill=(0, 90, 255), width=1)
        os.makedirs(BILDER, exist_ok=True); I.save(os.path.join(BILDER, '%s_%s.png' % (n_, 'vorher' if OHNE else ('gegenprobe' if GEGEN else 'nachher'))))

if not OHNE:
    # L1: Spiellogik unverändert (Bodenart, die typ() liest, wie ohne Formen); Gegenprobe: ein Bildpunkt geändert muss anschlagen
    A_ = A2N.copy()
    if GEGEN: A_[700, 700] = 2 if A_[700, 700] != 2 else 3
    erg['L1_bodenart_anders_px'] = int((A_ != A2N_REF).sum())
    if erg['L1_bodenart_anders_px']: fehl.append('L1 Spiellogik: %d Bildpunkte anders' % erg['L1_bodenart_anders_px'])
    B = FZ['band']; Rb = BFo.band(g['_R'], S, M)
    TRI = {}
    for c_, d in DREI: TRI.setdefault(c_, []).append(Polygon(d))
    g1 = 0.0; g1h = 0.0
    for c_, P_ in ZUG.items():
        U_ = shapely.union_all(TRI.get(c_, [])); d_ = U_.symmetric_difference(P_); g1 += d_.area; g1h += d_.buffer(-.005).area     # Abweichung breiter als 1 cm
    alle_f = shapely.union_all(list(ZUG.values()))
    g2 = alle_f.intersection(Rb).area
    lots = shapely.union_all([P_ for c_, P_ in FL if c_ != 39 and c_ not in (g['PFLASTER'], g['WB'].PARKPLATZ)]); _ue = lots.intersection(B); g3 = sum(t.area for t in BFo._teile(_ue) if not t.buffer(-BFo.DUENN, join_style='mitre').is_empty); g3d = _ue.area - g3
    T_ = BFo._rle(K['t'], K['w']); bau = shapely.union_all([box(i * M, j * M, (i + 1) * M, (j + 1) * M) for j, i in zip(*np.nonzero(T_ == 8))])
    g4 = bau.difference(alle_f).difference(B.buffer(BFo.STRASSE_NAH)).area
    erg.update(G1_m2=round(g1, 3), G1_breiter_1cm_m2=round(g1h, 4), G4_am_platz_m2=FZ['luecke_am_platz_m2'], G2_m2=round(g2, 2), G3_m2=round(g3, 2), G3_duenn_m2=round(g3d, 1), G4_m2=round(g4, 1))
    if g1h > .01: fehl.append('G1 %.3f m² Abweichung breiter als 1 cm' % g1h)
    if g2 > .5: fehl.append('G2 %.2f m²' % g2)
    if g3 > .5: fehl.append('G3 %.2f m²' % g3)
    if g4 - FZ['luecke_am_platz_m2'] > 1: fehl.append('G4 %.1f m² (davon am Platz, Straßenraum: %.1f m²)' % (g4, FZ['luecke_am_platz_m2']))
    # H1: Höhe der ebenen Stücke über dem Gelände (wie hoehe() im Spiel: welt3.hoehe)
    lo, hi = 9e9, -9e9
    for f in FORMEN:
        if not f[1]: continue
        a_, b_, c0 = f[1]; m = np.array(f[2]).reshape(-1, 3, 2)
        P = np.concatenate([m.reshape(-1, 2), (m[:, [0, 1, 2]] + m[:, [1, 2, 0]]).reshape(-1, 2) / 2, m.mean(1)])
        for x, y in P[:: max(1, len(P) // 40)]:
            dz = a_ * x + b_ * y + c0 - g['hoehe'](x, y); lo = min(lo, dz); hi = max(hi, dz)
    erg['H1_m'] = [round(lo, 3), round(hi, 3)]
    if lo < 0 or hi > .025: fehl.append('H1 %.3f … %.3f m (Grundstücksgrenzen liegen 0,035 m über dem Gelände)' % (lo, hi))
if not OHNE:
    # D1–D2 (Datenbefunde, kein Abbruch – Ursache sind die Vielecke in flaechen.py): Formen auf Straßenfeldern außerhalb des Bands, Formen auf Grün
    def _felder(maske):
        k = []
        for j in range(maske.shape[0]):
            r = np.flatnonzero(np.diff(np.r_[0, maske[j].astype(np.int8), 0])); k += [box(a * M, j * M, b * M, (j + 1) * M) for a, b in zip(r[::2], r[1::2])]
        return shapely.union_all(k)
    T_ = BFo._rle(K['t'], K['w'])
    for n_, m_ in (('D1_strassenfeld_ausserhalb_band_info_wie_schritt2', np.isin(T_, (1, 2))), ('D2_gruen', T_ == 3)):
        I_ = alle_f.intersection(_felder(m_)).difference(B) if n_.startswith('D1') else alle_f.intersection(_felder(m_))
        st_ = sorted([t for t in BFo._teile(I_) if not t.buffer(-.5, join_style='mitre').is_empty], key=lambda t: -t.area)   # nur Stücke dicker als 1 m (dünnere: Bandkante mitten im Feld)
        erg[n_] = dict(m2_dicker_1m=round(sum(t.area for t in st_), 1), stuecke=len(st_), m2_alle=round(I_.area, 1), groesste=[(round(t.centroid.x), round(t.centroid.y), round(t.area, 1)) for t in st_[:8]])
print(json.dumps(erg, ensure_ascii=False, indent=1))
print('ERGEBNIS: ' + ('ok' if not fehl else 'FEHLER – ' + ' · '.join(fehl)))
sys.exit(1 if fehl and not OHNE else 0)
