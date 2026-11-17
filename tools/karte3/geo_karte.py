# Vorbild: SB15 (Straßenraum und Flächen; Felder werden aus den Vielecken abgeleitet), SB12 (Linien aus der Regel) – Karte 3 als Geometrie, Lieferung L3
# (bauzettel-karte3-geometrie.md, Teil 4; Okay „1. Weiter gehts mit L3“, 16.11.2026, 23:54)
"""Schreibt den Kartenordner für L3: eine karte.json, deren Felder, Nutzung, Grundstücke, Flächen und Grundstücksgrenzen aus der Geometrie kommen
(art/karte3/geo/stand-l2.json), nicht aus dem Generator. Alles andere (Straßen, Körper, Höhe, Wasser, Orte) bleibt wie in art/karte3/karte.json.
Richtung nur Linien → Vielecke → Felder: kein Feld wird zurück in eine Form gerechnet.

Feldart je Feldmitte (wie gen.py die Arten meint):
  Straßenraum: über dem Lagewasser 9 (Brücke), in der Fahrbahn (Band w/2 der Mittellinie, Wendekreise r) 1, sonst 2.
  Wasser 4. Bahn: im Damm- oder Bahnhofskörper 5, sonst Böschung 3 (Entscheidung 20:13: Böschung gehört zur Bahn, als Gras). Grün 3. Block 8 (auch Plätze, wie Stand A).
  Schmale Wege: Felder, durch die die Mittellinie eines Wegs ohne Fahrbahn läuft, sind Gehweg (sonst hängen schräge Wege nur über Eck zusammen und
  zerfallen in der Spiellogik; Bauzettel P9, gemessen L3: 44 statt 1 Wegenetz).
  Feldmitte genau auf einer Grenze → Klasse mit dem größten Anteil am Feld; bei Gleichstand der Straßenraum (gen.py „≤“, SB15).
Nutzung und „grund“ je Feldmitte aus dem Grundstück, in dem sie liegt.
Aufruf: python3 tools/karte3/geo_karte.py [--aus art/karte3/l3]"""
import os, sys, json, math, shutil
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, Point
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import boden_formen as BFo

def _flaechig(g): return [t for t in getattr(g, 'geoms', [g]) if t.geom_type in ('Polygon', 'MultiPolygon') and not t.is_empty]
def vv(ps):
    # nur Flächenteile: make_valid spaltet Linien ab, und auf einer GeometryCollection liefert contains_xy falsche Werte (wie F53; L3, 17.11.)
    return shapely.union_all([t for q in ps for t in _flaechig(shapely.make_valid(Polygon(q[0], q[1:])))]) if ps else Polygon()
def rle(a):
    f = a.ravel(); out = []; i = 0
    while i < len(f):
        j = i
        while j + 1 < len(f) and f[j + 1] == f[i]: j += 1
        out += [int(f[i]), j - i + 1]; i = j + 1
    return out

def mittellinien_felder(K, N, M):
    """Felder, durch die die Mittellinie eines Wegs oder einer Fußgängerzone (ohne Fahrbahn) läuft – abgetastet alle 0,25 m (Vorbild SB15: die Linie liegt im Straßenraum).
    Sie bleiben begehbar, auch wo die Mitte des Felds knapp außerhalb des 3 m breiten Bands liegt (schräge Wege: sonst nur über Eck verbunden)."""
    m = np.zeros((N, N), bool)
    for s in K['strassen']:
        if s['w'] > 0 or len(s['p']) < 2: continue
        for (x0, y0), (x1, y1) in zip(s['p'], s['p'][1:]):
            n = max(int(math.hypot(x1 - x0, y1 - y0) / .25), 1); t = np.linspace(0, 1, n + 1)
            i = np.clip(((x0 + (x1 - x0) * t) / M).astype(int), 0, N - 1); j = np.clip(((y0 + (y1 - y0) * t) / M).astype(int), 0, N - 1); m[j, i] = True
            # über Eck (beide Indizes springen): dazu das Kantenfeld, das die Linie länger schneidet – so hängen die Felder über Kanten zusammen
            l_ = LineString([(x0, y0), (x1, y1)])
            for k in np.flatnonzero((np.diff(i) != 0) & (np.diff(j) != 0)):
                a_, b_ = (j[k], i[k + 1]), (j[k + 1], i[k])
                la = l_.intersection(shapely.box(a_[1] * M, a_[0] * M, (a_[1] + 1) * M, (a_[0] + 1) * M)).length
                lb = l_.intersection(shapely.box(b_[1] * M, b_[0] * M, (b_[1] + 1) * M, (b_[0] + 1) * M)).length
                m[a_ if la >= lb else b_] = True
    return m

def felder(K, L, D):
    # Vorbild: SB15 – Felder zuletzt aus den Vielecken, je Feldmitte
    N = K['w']; M = K['massstab_m']; c = (np.arange(N) + .5) * M; X, Y = np.meshgrid(c, c)
    S = vv(D['strassenraum']); W = vv(D['wasser']); B = vv(D['bahn']); GR = vv(D['gruen']); BL = shapely.union_all([vv(b['p']) for b in D['bloecke']])
    LW = shapely.union_all([shapely.make_valid(Polygon(w['p'])) for w in L['wasser']])
    FB = shapely.union_all([LineString(s['p']).buffer(s['w'] / 2, cap_style='flat', join_style='mitre', mitre_limit=2.0) for s in K['strassen'] if s['w'] > 0 and len(s['p']) >= 2] +
                           [Point(w['x'], w['y']).buffer(w['r'], quad_segs=32) for w in K.get('wendekreise', [])])
    DAMM = shapely.union_all([shapely.make_valid(Polygon(b['p'])) for b in K['koerper'] if b['art'] in ('damm', 'bahnhof') and len(b['p']) >= 3])
    for P in (S, W, B, GR, BL, LW, FB, DAMM): shapely.prepare(P)
    T = np.zeros((N, N), np.uint8)
    inS = shapely.contains_xy(S, X, Y)
    T[shapely.contains_xy(BL, X, Y)] = 8; T[shapely.contains_xy(GR, X, Y)] = 3
    inB = shapely.contains_xy(B, X, Y); T[inB] = 3; T[inB & shapely.contains_xy(DAMM, X, Y)] = 5
    T[shapely.contains_xy(W, X, Y)] = 4
    T[inS] = 2; T[inS & shapely.contains_xy(FB, X, Y)] = 1; T[inS & shapely.contains_xy(LW, X, Y)] = 9
    ml = mittellinien_felder(K, N, M) & np.isin(T, (3, 8)) & ~inS; T[ml] = 2; weg = int(ml.sum())
    # Feldmitte genau auf einer Grenze (Straßenkanten liegen auf halben Feldern): die Klasse, die den größten Teil des Felds bedeckt
    leer = T == 0; n_leer = int(leer.sum())
    for j, i in zip(*np.nonzero(leer)):
        f = shapely.box(i * M, j * M, (i + 1) * M, (j + 1) * M)
        kl = [(f.intersection(S).area + 1e-6, 1 if f.intersection(S).intersection(FB).area > f.intersection(S).area / 2 else 2), (f.intersection(W).area, 4),
              (f.intersection(B).area, 3), (f.intersection(GR).area, 3), (f.intersection(BL).area, 8)]
        T[j, i] = max(kl)[1]
    # Nutzung und Grundstück je Feldmitte
    NU = np.zeros((N, N), np.uint8); GRD = np.zeros((N, N), np.int32)
    baum = shapely.STRtree([vv(x['p']) for x in D['grundstuecke']]); pts = shapely.points(X.ravel(), Y.ravel())
    ip, ig = baum.query(pts, predicate='within')
    NU.ravel()[ip] = np.array([x['nutzung'] for x in D['grundstuecke']], np.uint8)[ig]; GRD.ravel()[ip] = np.array([x['id'] for x in D['grundstuecke']])[ig]
    return T, NU, GRD, dict(wegfelder=weg, ohne_klasse=n_leer)

def grundstuecke(K, D):
    """Liste wie Stand A (id, nutzung, viertel, sonder, strasse, front, gruppe, flaeche, x, y) und Flächen (id, polys) aus den Vielecken."""
    S = vv(D['strassenraum']); PLU = shapely.union_all([vv(b['p']) for b in D['bloecke'] if b.get('platz')]); ZB = S.union(PLU).buffer(.3); shapely.prepare(ZB)
    bl = {b['id']: b for b in D['bloecke']}
    st = [s for s in K['strassen'] if s['kl'] != 'schnell' and len(s['p']) >= 2]; sb = shapely.STRtree([LineString(s['p']) for s in st])
    sonder = [(sf['n'], shapely.box(*sf['grund'])) for sf in K.get('sonderflaechen', []) if sf.get('grund')]        # grund: Rechteck x0, y0, x1, y1
    out = []; fl = []
    for x in D['grundstuecke']:
        P = vv(x['p']); r = P.representative_point(); fr = P.boundary.intersection(ZB)
        mitte = fr.interpolate(.5, normalized=True) if fr.length > 0 else r
        s_ = st[int(sb.nearest(mitte))]['n'] if len(st) else ''
        so = next((n for n, Q in sonder if Q.contains(r)), '') if x['nutzung'] == 39 else ''
        out.append(dict(id=x['id'], nutzung=x['nutzung'], viertel=bl[x['block']].get('viertel', ''), sonder=so, strasse=s_, front=round(fr.length, 1), gruppe=x['block'],
                        flaeche=round(P.area), x=round(r.x, 1), y=round(r.y, 1), art=x.get('art', ''), **({'gang': True} if x.get('gang') else {})))
        fl.append(dict(id=x['id'], polys=[q[0] for q in x['p']], loecher=[q[1:] for q in x['p']]))
    return out, fl

TESTS = [  # (Name, x, y, Soll) – Sprungpunkte „Test: Geometrie – …“ (CLAUDE.md 16); die sechs Probestellen und die Befunde des zweiten Prüfers L2 Stadt
    ('Ostvorstadt, Blockecken', 1716, 1359, 'Grundstücke an der schrägen Straße: Seitengrenzen rechtwinklig zur eigenen Straße, Eckgrundstücke an zwei Straßen.'),
    ('Altstadt, markierter Block (Befund 1)', 1326, 1515, 'Die Stelle aus deinem Bild: Reihen an der schrägen Straße, Kopf- und Eckgrundstücke; bekannt: hier noch ein Ring mit Hof (Befund L2b).'),
    ('Altstadt, gebogene Gassen', 888, 1677, 'Schmale Grundstücke an gebogenen Gassen; Grenzen rechtwinklig zum Gassenstück; bekannt: einige Fünfecke.'),
    ('Bahnhofsviertel, schräge Straße', 1086, 1134, 'Kanten des Bodens: Gehweg reicht genau bis zur Grundstücksgrenze, keine Treppen, keine Zipfel.'),
    ('Wendekreis Nordvorstadt', 1850, 683, 'Grundstücke enden am Gehwegring; Ring gleich breit; keine Keile.'),
    ('Rathaus und Markt', 1160, 1650, 'Rathaus (rot) als eigene Fläche, Markt gepflastert, keine Streifen oder Fäden zwischen Markt, Rathaus und Gehweg.'),
    ('Hafen West (Befund)', 300, 1900, 'Bekannt (zweiter Prüfer L2 Stadt): Hafengrundstücke zu groß, viele Fronten – wird in der nächsten Teilungsrunde realistisch gemacht.'),
    ('Gewerbe am Güterbahnhof (Befund)', 2196, 1061, 'Bekannt: ein Hof-Grundstück liegt mit fast 300 m an der Straße – nächste Teilungsrunde.'),
    ('Grünrand am Wall', 1290, 1450, 'Grün als eigene Fläche: glatte Kante zum Gehweg, keine Stufen aus Feldern.'),
]

def orte(K, D, T, M):
    neu = []
    gs = [(vv(x['p']), x) for x in D['grundstuecke'] if x['nutzung'] != 39]
    for n, x, y, soll in TESTS:
        P, g_ = min(gs, key=lambda t: t[0].distance(Point(x, y)))
        r = P.representative_point(); j, i = int(r.y / M), int(r.x / M)
        neu.append(dict(n='Test: Geometrie – ' + n, x=round(r.x, 1), z=round(r.y, 1), blick=0.0, fest=1, neu=1, soll=soll + ' Boden aus den Vielecken (L3): Grundstücke, Plätze und Grün sind eigene Formen; der Gehweg reicht bis an die Grundstücksgrenze.',
                        fehlt='Häuser (Lieferung B); offene Teilungsbefunde im Bauzettel'))
    alt = [dict(o, **({'neu': 0} if o.get('neu') else {})) for o in K['orte']]
    return alt[:1] + neu + alt[1:]

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/l3'
    K = json.load(open('art/karte3/karte.json')); L = json.load(open('art/karte3/lage.json')); D = json.load(open('art/karte3/geo/stand-l2.json'))
    T, NU, GRD, z = felder(K, L, D); gl, fl = grundstuecke(K, D)
    K2 = dict(K, name='Karte 3 – L3: Boden und Felder aus der Geometrie (stand-l2.json)', t=rle(T), nutzung=rle(NU), grund=rle(GRD), grundstuecke=gl, flaechen=fl,
              grundstuecksgrenzen=D['linien'], orte=orte(K, D, T, K['massstab_m']), geo=dict(stand='art/karte3/geo/stand-l2.json', **z),
              info=dict(K.get('info', {}), geo_grundstuecke=len(gl)))
    os.makedirs(aus, exist_ok=True)
    json.dump(K2, open(os.path.join(aus, 'karte.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    for f in ('hoehe.npy', 'bruch.npy', 'spiegel.npy'): shutil.copy(os.path.join('art/karte3', f), os.path.join(aus, f))
    TA = BFo._rle(K['t'], K['w'])
    print(json.dumps(dict(aus=aus, grundstuecke=len(gl), linien=len(D['linien']), felder_geaendert=int((T != TA).sum()), **z)))
