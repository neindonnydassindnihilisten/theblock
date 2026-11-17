# Vorbild: SB15, SB12 – Prüfungen P8 und P9 für „Karte 3 als Geometrie“, Lieferung L3 (bauzettel-karte3-geometrie.md, Teil 4 und Prüfungen);
# vor dem Bau geschrieben (Auftrag 2026-11-16-2354). Bezug ist die Geometrie (art/karte3/geo/stand-l2.json), nicht die Felder.
"""Misst, ob Boden und Felder einer gebauten Welt zur Geometrie passen.

  P8  Boden, ganze Stadt (Raster 0,25 m, in Kacheln): Farbe, wie das Spiel sie zeichnet (Formen zuerst, sonst bodenart() aus welt_motor.html), gegen die
      Klasse des Vielecks an dieser Stelle – Straßenraum (Fahrbahn, Gehweg, Brücke), Grün, Wasser, Grundstück (Farbe seiner Nutzung), Platz.
      Gezählt wird, was weiter als 0,25 m von jeder Klassengrenze liegt (m²), getrennt nach Art. Ausgenommen: Bahn (Damm und Böschung sind Körper
      und Gras) und die Grundflächen der Körper (Brücken, Damm, Bahnhof).
  P8g Formen = Vielecke (nur mit Formen): Dreiecke der Formen gegen die Vielecke von Grundstücken, Plätzen, Grün innerhalb des Geländenetzes (Feldmitte bis
      Feldmitte; am Kartenrand 1,5 m ohne Boden) – Abweichung breiter als 1 cm (m²);
      Formen auf dem Straßenraum, breiter als 1 cm (m²).
  P9a Feldart je Feldmitte gegen die Klasse der Geometrie (eigene Rechnung, unabhängig von geo_karte.py): Straßenraum über Lagewasser 9, sonst in
      der Fahrbahn 1, sonst 2; Wasser 4; Damm- und Bahnhofskörper 5, übrige Bahn (Böschung) 3; Grün 3; Block 8; Mitte auf einer Grenze: größter Anteil
      (Gleichstand: Straßenraum). Ausnahme: Feld, das die Mittellinie eines Wegs ohne Fahrbahn schneidet, Mitte im Grün oder Block → 2 erlaubt. Zahl der Felder anders.
  P9b Änderung der Feldarten gegen Stand A (Kreuztabelle). Grenze (vorab festgelegt): nur dort, wo Stand A nicht zur Geometrie passt (P9a Stand A).
  P9c Erreichbarkeit: Grundstücke (Raster „grund“) ohne ein Feld, das an Fahrbahn, Gehweg, Brücke oder einen Platz grenzt; Zahl der zusammenhängenden
      Wegenetze (Felder 1, 2, 9; 4-Nachbarschaft, ab 10 Feldern). Grenze: nicht mehr als Stand A.
Aufruf: python3 tools/karte3/pruef_l3.py [--ordner art/karte3/l3] [--geo] [--gegenprobe] [--json <aus>]   (ohne --geo: Ausgangswert Stand A ohne Formen)
  --gegenprobe: verschiebt eine Form um 0,6 m, setzt 40 Feldarten falsch, trennt ein Grundstück vom Gehweg – P8, P8g, P9a, P9c müssen anschlagen.
Rückgabewert 1, wenn eine Grenze nicht hält (Ausgangswert: nur gemessen)."""
import sys, os, io, json, contextlib, math
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, Point, box
from scipy import ndimage as ndi
from scipy.ndimage import map_coordinates
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools'); sys.path.insert(0, 'tools/karte3')
a = sys.argv[1:]
ORDNER = a[a.index('--ordner') + 1] if '--ordner' in a else 'art/karte3'
GEO = '--geo' in a; GEGEN = '--gegenprobe' in a
os.environ['KARTE3'] = ORDNER
for k_ in ('BODEN_NEU', 'BODEN_FORMEN', 'GEO'): os.environ.pop(k_, None)
if GEO: os.environ['GEO'] = '1'
src = open('tools/karte3/welt3.py').read(); g = {'__file__': os.path.join(ROOT, 'tools/karte3/welt3.py'), '__name__': 'pruef_l3'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:src.index("BODEN = dict(")], 'welt3_teil', 'exec'), g)
K = g['K']; M = g['M']; N = K['w']; WB = g['WB']; S_ = WB.S; hS = M / S_; fk = 3.0 * WB.K
q8 = lambda D_: np.clip(np.round(128 + D_ * fk), 0, 255)
RQ = q8(g['_R']); GQ = q8(g['_G']); GRr = np.clip(np.round(128 + g['_gf'] * 254), 0, 255); A2N = g['A2N'].copy(); BNG = g['_bng']
FORMEN = [list(f) for f in (g.get('FORMEN') or [])]; FMAP = list(g.get('_fcodes', [])) if FORMEN else []
GEO_FL = g.get('GEO_FL') or []                                   # [(Code, Vieleck)] der Formen (nur mit GEO)
PFL, PARK = g['PFLASTER'], WB.PARKPLATZ

def _flaechig(g): return [t for t in getattr(g, 'geoms', [g]) if t.geom_type in ('Polygon', 'MultiPolygon') and not t.is_empty]
def vv(ps):
    # nur Flächenteile: make_valid spaltet Linien ab, und auf einer GeometryCollection liefert contains_xy falsche Werte (wie F53; L3, 17.11.)
    return shapely.union_all([t for q in ps for t in _flaechig(shapely.make_valid(Polygon(q[0], q[1:])))]) if ps else Polygon()
D = json.load(open('art/karte3/geo/stand-l2.json')); L = json.load(open('art/karte3/lage.json'))
S = vv(D['strassenraum']); W = vv(D['wasser']); B = vv(D['bahn']); GR = vv(D['gruen'])
PL = {b['id']: (vv(b['p']), PFL if b['nutzung'] == 21 else PARK) for b in D['bloecke'] if b.get('platz')}
GS = [(vv(x['p']), x['nutzung'], x['id']) for x in D['grundstuecke']]
KOERPER = shapely.union_all([shapely.make_valid(Polygon(b['p'])) for b in K['koerper'] if len(b['p']) >= 3])
LW = shapely.union_all([shapely.make_valid(Polygon(w['p'])) for w in L['wasser']])
for x_ in (S, W, B, GR, KOERPER, LW): shapely.prepare(x_)
fehl = []; erg = dict(ordner=ORDNER, geo=GEO, gegenprobe=GEGEN)

if GEGEN:
    if FORMEN:                                                 # P8/P8g: eine Form (Grundstück) um 0,6 m nach Osten
        k_ = next(i for i, f in enumerate(FORMEN) if f[0] not in (3, PFL, PARK)); m_ = np.array(FORMEN[k_][2]).reshape(-1, 2) + [0.6, 0]; FORMEN[k_][2] = m_.ravel().tolist()
        import shapely.affinity
        i_ = next(i for i, (c, P) in enumerate(GEO_FL) if c not in (3, PFL, PARK)); GEO_FL = list(GEO_FL); GEO_FL[i_] = (GEO_FL[i_][0], shapely.affinity.translate(GEO_FL[i_][1], .6, 0))

# ---------------------------------------------------------------- P8 Boden
def boden(x, y):
    u = x / hS - .5; v = y / hS - .5
    rb = (map_coordinates(RQ, [v, u], order=1, mode='nearest') - 128) / fk; gb = (map_coordinates(GQ, [v, u], order=1, mode='nearest') - 128) / fk
    ii = np.clip((x / hS).astype(int), 0, A2N.shape[1] - 1); jj = np.clip((y / hS).astype(int), 0, A2N.shape[0] - 1); a_ = A2N[jj, ii]
    gr = map_coordinates(GRr, [v, u], order=1, mode='nearest')
    c = np.where(gr > 128, 3, BNG[jj, ii]); c = np.where(gb > 0, 2, c); c = np.where(rb > 0, 1, c); c = np.where(a_ == 4, 4, c)
    return np.where(np.isin(c, FMAP), 2, c) if FMAP else c

FL_GEO = [(c, P) for c, P in GEO_FL]
def p8(st=.25, kachel=96.0):
    zaehl = dict(strassenraum=0, gruen=0, wasser=0, grundstueck=0, platz=0); stellen = []
    grenzen = shapely.union_all([S.boundary, W.boundary, GR.boundary, B.boundary] + [P.boundary for P, _ in PL.values()] + [P.boundary for P, _, _ in GS]).buffer(.25)
    aus = shapely.union_all([B, KOERPER]).buffer(.25)
    for P_ in (grenzen, aus): shapely.prepare(P_)
    baum = shapely.STRtree([P for P, _, _ in GS]); codes = [c for _, c, _ in GS]
    fb = shapely.STRtree([P for _, P in FL_GEO]) if FL_GEO else None; fc = [c for c, _ in FL_GEO]
    for y0 in np.arange(0, N * M, kachel):
        for x0 in np.arange(0, N * M, kachel):
            xs = np.arange(x0, x0 + kachel, st) + st / 2; X, Y = np.meshgrid(xs, np.arange(y0, y0 + kachel, st) + st / 2); X = X.ravel(); Y = Y.ravel()
            ok = ~shapely.contains_xy(grenzen, X, Y) & ~shapely.contains_xy(aus, X, Y)
            if not ok.any(): continue
            X = X[ok]; Y = Y[ok]; c = boden(X, Y)
            if fb is not None:                                    # Formen zuerst (liegen über dem Boden)
                pts = shapely.points(X, Y); ip, ig = fb.query(pts, predicate='within')
                c[ip] = np.array(fc)[ig]
            soll = np.full(X.shape, -1); art = np.full(X.shape, '', object)
            inS = shapely.contains_xy(S, X, Y); inW = shapely.contains_xy(W, X, Y); inG = shapely.contains_xy(GR, X, Y)
            art[inS] = 'strassenraum'; art[inW] = 'wasser'; art[inG] = 'gruen'
            for P, cd in PL.values():
                m_ = shapely.contains_xy(P, X, Y); art[m_] = 'platz'; soll[m_] = cd
            pts = shapely.points(X, Y); ip, ig = baum.query(pts, predicate='within')
            art[ip] = 'grundstueck'; soll[ip] = np.array(codes)[ig]
            falsch = np.zeros(X.shape, bool)
            falsch |= (art == 'strassenraum') & ~np.isin(c, (1, 2, 9, PFL))
            falsch |= (art == 'wasser') & (c != 4)
            falsch |= (art == 'gruen') & (c != 3)
            falsch |= np.isin(art, ('grundstueck', 'platz')) & (c != soll) & ~((soll == PFL) & (c == 2))
            for k_ in zaehl: zaehl[k_] += int((falsch & (art == k_)).sum())
            if falsch.any() and len(stellen) < 2000: stellen += [(round(float(X[i])), round(float(Y[i])), art[i], int(c[i])) for i in np.flatnonzero(falsch)[:20]]
    m2 = {k_: round(v * st * st, 1) for k_, v in zaehl.items()}
    return m2, stellen

# ---------------------------------------------------------------- P8g Formen = Vielecke
def p8g():
    if not FORMEN: return None
    TRI = {}
    for f in FORMEN:
        m_ = np.array(f[2]).reshape(-1, 3, 2); TRI.setdefault(f[0], []).extend(shapely.polygons(m_))
    soll = {}
    for P, cd in PL.values(): soll.setdefault(cd, []).append(P)
    for P, cd, _ in GS: soll.setdefault(cd, []).append(P)
    soll.setdefault(3, []).append(GR)
    ab = 0.0; netz = box(M / 2, M / 2, N * M - M / 2, N * M - M / 2)       # das Geländenetz reicht von Feldmitte zu Feldmitte; außen (1,5 m am Kartenrand) gibt es keinen Boden
    for cd in set(TRI) | set(soll):
        U = shapely.union_all(TRI.get(cd, [])).intersection(netz); V = shapely.union_all(soll.get(cd, [])).intersection(netz); d_ = U.symmetric_difference(V)
        ab += sum(t.area for t in getattr(d_.buffer(-.005, join_style='mitre'), 'geoms', [d_.buffer(-.005, join_style='mitre')]) if not t.is_empty)
    alle = shapely.union_all([shapely.union_all(v) for v in TRI.values()]); ins = alle.intersection(S).buffer(-.005, join_style='mitre')
    return dict(abweichung_breiter_1cm_m2=round(ab, 3), auf_strassenraum_breiter_1cm_m2=round(ins.area, 3))

# ---------------------------------------------------------------- P9 Felder
T = g['T'].copy()
if GEGEN: T[400, 300:340] = np.where(T[400, 300:340] == 8, 3, 8)
c_ = (np.arange(N) + .5) * M; X_, Y_ = np.meshgrid(c_, c_)
FB = shapely.union_all([LineString(s['p']).buffer(s['w'] / 2, cap_style='flat', join_style='mitre', mitre_limit=2.0) for s in K['strassen'] if s['w'] > 0 and len(s['p']) >= 2] +
                       [Point(w_['x'], w_['y']).buffer(w_['r'], quad_segs=32) for w_ in K.get('wendekreise', [])])
DAMM = shapely.union_all([shapely.make_valid(Polygon(b['p'])) for b in K['koerper'] if b['art'] in ('damm', 'bahnhof') and len(b['p']) >= 3])
BL = shapely.union_all([vv(b['p']) for b in D['bloecke']])
def klasse():
    e = np.full((N, N), 0, np.uint8)
    inS = shapely.contains_xy(S, X_, Y_); e[shapely.contains_xy(BL, X_, Y_)] = 8; e[shapely.contains_xy(GR, X_, Y_)] = 3
    inB = shapely.contains_xy(B, X_, Y_); e[inB] = 3; e[inB & shapely.contains_xy(DAMM, X_, Y_)] = 5
    e[shapely.contains_xy(W, X_, Y_)] = 4
    e[inS] = 2; e[inS & shapely.contains_xy(FB, X_, Y_)] = 1; e[inS & shapely.contains_xy(LW, X_, Y_)] = 9
    for j, i in zip(*np.nonzero(e == 0)):                         # Feldmitte auf einer Grenze: Klasse mit dem größten Anteil am Feld
        f = box(i * M, j * M, (i + 1) * M, (j + 1) * M); fs = f.intersection(S)
        e[j, i] = max([(fs.area + 1e-6, 1 if fs.intersection(FB).area > fs.area / 2 else 2), (f.intersection(W).area, 4), (f.intersection(B).area, 3), (f.intersection(GR).area, 3), (f.intersection(BL).area, 8)])[1]
    inS = inS | (e == 1) | (e == 2)
    # Ausnahme Wege: Felder, deren Inneres die Mittellinie eines Wegs ohne Fahrbahn schneidet (eigene Rechnung: Schnitt Feld × Linie), Mitte im Grün oder Block → 2 erlaubt
    zellen = []
    for s in K['strassen']:
        if s['w'] > 0 or len(s['p']) < 2: continue
        l_ = LineString(s['p']); x0, y0, x1, y1 = l_.bounds
        for j in range(max(int(y0 // M) - 1, 0), min(int(y1 // M) + 2, N)):
            for i in range(max(int(x0 // M) - 1, 0), min(int(x1 // M) + 2, N)):
                # nur Felder, deren Inneres die Linie schneidet (Antwort 17.11., 02:25 „5. Ja“): vorher zählte schon eine Berührung der Kante oder ein
                # Endpunkt auf dem Rand – so galt Gehweg am Markt in Stand A als passend (zweiter Prüfer L3, Befund 5)
                if np.isin(e[j, i], (3, 8)) and l_.intersects(box(i * M + 1e-6, j * M + 1e-6, (i + 1) * M - 1e-6, (j + 1) * M - 1e-6)): zellen.append((j, i))
    erlaubt = np.zeros((N, N), bool)
    for j, i in zellen: erlaubt[j, i] = True
    return e, erlaubt
E, ERL = klasse()
falsch = (T != E) & ~(ERL & (T == 2)) & (E != 0)
erg['P9a'] = dict(felder_anders=int(falsch.sum()), ohne_klasse=int((E == 0).sum()), wegfelder_ausnahme=int((ERL & (T == 2)).sum()),
                  beispiele=[[int(i * M + 1.5), int(j * M + 1.5), int(T[j, i]), int(E[j, i])] for j, i in list(zip(*np.nonzero(falsch)))[:8]])
import boden_formen as BFo
TA = BFo._rle(json.load(open('art/karte3/karte.json'))['t'], N)          # Stand A
fA = (TA != E) & ~(ERL & (TA == 2)) & (E != 0)
anders = T != TA
from collections import Counter
erg['P9b'] = dict(geaendert=int(anders.sum()), grenze_stand_a_falsch=int(fA.sum()), ausserhalb_der_grenze=int((anders & ~fA).sum()),
                  ausserhalb_beispiele=[[int(i * M + 1.5), int(j * M + 1.5), int(TA[j, i]), int(T[j, i]), int(E[j, i]), bool(ERL[j, i])] for j, i in list(zip(*np.nonzero(anders & ~fA)))[:12]],
                  tabelle={'%d→%d' % k_: v for k_, v in Counter(zip(TA[anders].tolist(), T[anders].tolist())).most_common(12)})
GRD = BFo._rle(K['grund'], N) if K.get('grund') else None
weg = np.isin(T, (1, 2, 9))
for P, _ in PL.values(): weg |= shapely.contains_xy(P, X_, Y_)
if GEGEN and GRD is not None:                                    # ein Grundstück vom Gehweg trennen: seine Nachbarfelder zu Grün
    gid = int(GRD[GRD > 0][len(GRD[GRD > 0]) // 2]); m_ = ndi.binary_dilation(GRD == gid) & ~(GRD == gid); weg &= ~m_
if GRD is not None:
    nb = ndi.binary_dilation(weg, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]])
    ids = np.unique(GRD[GRD > 0]); mit = np.unique(GRD[(GRD > 0) & nb])
    erg['P9c'] = dict(grundstuecke_ohne_weg=int(len(set(ids) - set(mit))), beispiele=sorted(set(ids) - set(mit))[:10])
lab, n_ = ndi.label(np.isin(T, (1, 2, 9))); gr_ = np.bincount(lab.ravel()); erg.setdefault('P9c', {})['wegenetze_ab_10_feldern'] = int((gr_[1:] >= 10).sum())

m2, st8 = p8() if '--ohne-p8' not in a else ({}, []); erg['P8'] = dict(m2=m2, summe_m2=round(sum(m2.values()), 1), stellen=st8[:30]); erg['P8g'] = p8g() if '--ohne-p8' not in a else None
txt = json.dumps(erg, ensure_ascii=False, indent=1, default=str)
if '--json' in a: open(a[a.index('--json') + 1], 'w').write(txt)
print(json.dumps({k_: (v if k_ != 'P8' else {kk: vv_ for kk, vv_ in v.items() if kk != 'stellen'}) for k_, v in erg.items()}, ensure_ascii=False, default=str))
if GEO and not GEGEN:
    A0 = json.load(open('art/karte3/geo/ausgangswerte-l3-stand-a.json')) if os.path.exists('art/karte3/geo/ausgangswerte-l3-stand-a.json') else None
    if erg['P9a']['felder_anders']: fehl.append('P9a %d Felder anders als die Geometrie' % erg['P9a']['felder_anders'])
    if erg['P9b']['ausserhalb_der_grenze']: fehl.append('P9b %d Änderungen dort, wo Stand A schon passte' % erg['P9b']['ausserhalb_der_grenze'])
    if A0 and erg['P9c'].get('grundstuecke_ohne_weg', 0) > A0['P9c'].get('grundstuecke_ohne_weg', 0): fehl.append('P9c mehr Grundstücke ohne Weg als Stand A')
    if A0 and erg['P9c']['wegenetze_ab_10_feldern'] > A0['P9c']['wegenetze_ab_10_feldern']: fehl.append('P9c mehr getrennte Wegenetze als Stand A')
    if erg['P8']['summe_m2'] > 0: fehl.append('P8 %.1f m² falsch gezeichnet' % erg['P8']['summe_m2'])
    if erg['P8g'] and (erg['P8g']['abweichung_breiter_1cm_m2'] > .01 or erg['P8g']['auf_strassenraum_breiter_1cm_m2'] > .01): fehl.append('P8g Formen weichen von den Vielecken ab')
    print('ERGEBNIS: ' + ('ok' if not fehl else 'nicht eingehalten: ' + ' · '.join(fehl)))
    sys.exit(1 if fehl else 0)
