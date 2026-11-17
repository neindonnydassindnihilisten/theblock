# Vorbild: SB5, SB6, SB12, SB15 – Prüfungen P1–P11 für „Karte 3 als Geometrie“ (bauzettel-karte3-geometrie.md, Fassung 2), vor dem Bau geschrieben
# (Auftrag 16.11.2026, 18:47, Lieferung L0).
"""Prüft einen Stand der Karte als Geometrie. Ein Stand ist eine JSON-Datei:
  {"strassenraum": [Vieleck …], "wasser": [...], "bahn": [...], "gruen": [...],   (Vieleck = [Außenring, Loch …] oder ein Ring)
   "bloecke": [{"id", "nutzung", "p": [Vieleck …]}],
   "grundstuecke": [{"id", "block", "nutzung", "p": [Vieleck …]}],
   "linien": [[x0, y0, x1, y1], …]}            (Vieleck = Liste von [x, y] in Metern)
Mit --stand-a wird der heutige Stand A aus art/karte3/karte.json gelesen (Ausgangswert): Grundstücke = K['flaechen'], Blöcke = Grundstücke je
„gruppe“, Straßenraum = Höhenlinie G = 0 des gezeichneten Bands (welt3.py), Bahn = Felder der Art 5, Linien = K['grundstuecksgrenzen'].

  P1  Stadtfläche = Straßenraum ∪ Wasser ∪ Bahn ∪ Grün ∪ Blöcke: Lücke und Überlappung breiter als 1 cm (m²; Haarstreifen aus der Rundung auf 1 cm zählen nicht)
  P2  Block = Summe seiner Grundstücke: Lücke und Überlappung breiter als 1 cm (m²)
  P3  Grundstück ohne Front (Kante am Straßenraum kürzer als min der Nutzung; Nutzungen „ganz“ brauchen 3 m; Hof-Grundstück mit Gang (SB13, SB16) 6 m).
      Geändert 16.11., Auftrag 2158 (zweiter Prüfer L2, Befund 9): vorher ab 0,5 × min.
  P4  Seitengrenze nicht rechtwinklig zur eigenen Front (90° ± 10°), außer an spitzen Blockecken (unter 60°); auch an Plätzen (Auftrag 2158, vorher nur am Straßenraum)
  P5  Breite außerhalb min–max (SB6, ± 30 % N2; Eckgrundstück: kürzere Front ≥ min, längere ≤ max, an der Kopfzone ≤ 20 m N4); Tiefe über 35 m (Nutzungen 30–33);
      Streifen (≥ 60 m und ≥ 5 : 1, nur gezählt). Tiefe = größter Abstand eines Eckpunkts zur Frontlinie (Auftrag 2253). Eckgrundstück im Blockrand: jede Front ≤ 2 × max (Antwort 17.11., 02:25 „3.Ja“; vorher längere Front ≤ 61 m: 35·(1 + cos 60°)/sin 60°), höchstens zwei Fronten. SB16 (Auftrag 2158): Eckgrundstück „bis zur Tiefe beider Reihen“ (art „eck“) – längere Front ≤ max(2 × max, 35 m);
      zusammengelegt (art „zus“) – Front ≤ 2 × max (SB16 c); Hof-Grundstück (art „hof“) ohne Breite und Tiefe, nur gezählt; ein Grundstück je Block
      (art „eins“, SB16 b) wie Nutzungen „ganz“, nur gezählt
  P6  lose Enden: Ende einer Linie, das weder auf einer anderen Linie noch am Straßenraum, Wasser oder Bahn liegt (0,5 m)
  P7  Formmaße Gründerzeit (31) gegen Hamburg Karolinenviertel (art/vorbilder/messung-hamburg-1115/karoviertel-grundstuecke.json):
      Rechteckigkeit ≥ 0,90 und Länge : Breite 1,0–3,0; Anteil innerhalb
  P9  Felder: Feldmitten, deren Feldart nicht zur Geometrie passt (Straßenraum ↔ 1/2, Wasser ↔ 4, Grundstück ↔ 8)
  P10 sichtbare Fehler: Grenzkanten zwischen zwei Grundstücken unter 2 m, an beiden Enden mit Knick ab 20° (Splitter, Stufe); Innenwinkel unter 30° (außer an spitzen Blockecken).
      Versatz zweier Ecken 0,2–3 m nur zur Info: In Hamburg enden die Seitengrenzen der beiden Reihen um einige Meter versetzt auf der
      Rückgrenze (karoviertel-grundstuecke.json) – das ist echt; Splitter zeigen sich als kurze Kante oder spitzer Winkel. Mit --bildstellen: Zahl je Bildstelle von 18:05 (Gegenprobe am Stand A: jede muss anschlagen)
  P12 Form (SB16 a, Auftrag 2158): Ecken je Grundstück (Knick ab 20°) höchstens 5, mit Gang 7; Nutzungen „ganz“ ausgenommen (Blockform). Grundstücke je Block nur gezählt.
  P13 Arm (Auftrag 2026-11-17-0225, Bauzettel teilung-l3b): Teil eines Grundstücks schmaler als 5,8 m (Öffnung mit 2,9 m; ein Gang von 6 m bleibt),
      über 20 m² und über 10 % der Fläche. Nutzungen „ganz“ und art „eins“ ausgenommen (Blockform).
  P14 Füllung (ebenda): Fläche geteilt durch das kleinste umschließende Rechteck unter 0,5 (L-Eckgrundstücke liegen bei rund 0,75); Höfe mit Gang ohne den Gang
      gemessen (Öffnung wie P13); „ganz“ und „eins“ ausgenommen.
  P15 Grenzlinien ohne Knick (Auftrag 2026-11-17-0501, Bauzettel teilung-neubau, SB5 Fassung 14 „Rückgrenze gerade in der Blockmitte“):
      Punkte im Blockinneren, an denen genau zwei Grenzkanten zusammentreffen (kein Abzweig), mit einer Richtungsänderung über 5° –
      also Sprünge, Kerben, Stufen und geknickte Rück- oder Seitengrenzen. Abzweige (drei und mehr Kanten) und der Blockrand zählen nicht.
  P11 Zuordnung zu einem zweiten Stand (--gegen <datei> oder --gegen stand-a): Blöcke ohne 1-zu-1-Partner (gegenseitig größte Überlappung,
      IoU ≥ 0,8), in beide Richtungen; Flächen je Art im Vergleich (Info)
Gegenprobe (--gegenprobe): verfälscht den Stand an sieben Stellen (Grundstück verschoben, Ecke verschoben, Linie gekürzt, Grundstück entfernt,
kurze Kante eingefügt, Front weggeschnitten, drei Grundstücke zusammengelegt) – P2, P3, P4, P5, P6, P10, P12, P13, P14 müssen anschlagen (Arm an einem achten Grundstück, Auftrag 2026-11-17-0225) (verglichen werden nur die Werte
mit Grenze, Auftrag 2253). Dazu je einzeln für die Arten aus SB16, wo es sie gibt: Eckgrundstück mit dem Nachbarn zusammengelegt (P5), zusammengelegtes Grundstück mit
allen Nachbarn (P5), Hof ohne Gang (P3).
--nur <stand.json>: nur die Grundstücke, Blöcke und Linien, die in einem geteilten Block dieses Stands liegen (Ausgangswert am Stand A an den Blöcken einer Probe).
Aufruf: python3 tools/karte3/pruef_geo.py (--stand-a | <stand.json>) [--nur <stand.json>] [--gegenprobe] [--bildstellen] [--gegen <stand.json>] [--json <ausgabe>]
Rückgabewert 1, wenn eine Grenze nicht hält (der Ausgangswert --stand-a darf scheitern; er wird nur gemessen)."""
import sys, os, io, json, math, contextlib
import numpy as np, shapely, shapely.affinity
from shapely.geometry import Polygon, LineString, Point, box
from shapely.strtree import STRtree
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools'); sys.path.insert(0, 'tools/karte3')
import boden_formen as BFo

N = 768; M = 3.0; GROESSE = N * M
# Bildstellen der Meldung 18:05 (Mitten der roten Kreise, aus dem Bildschirmfoto über die Feldanzeige und den Maßstab geschätzt, ±30 %).
# Bild 2 ist ein Fehler des Bodens (P8). Bild 3 oben rechts misst P10 nicht – siehe Bauzettel, Ausgangswert.
BILDSTELLEN = {'bild1_teilung_befund1': (1334, 1497), 'bild2_bahnhofsviertel': (1086, 1134), 'bild3_unten_rechts': (1920, 1451), 'bild3_klein': (1776, 1199),
               'bild3_oben_rechts': (1874, 1207), 'bild4_altstadt_gassen': (882, 1655)}
GEGEN_BILD = ('bild1_teilung_befund1', 'bild3_unten_rechts', 'bild3_klein', 'bild4_altstadt_gassen')

def _vv(p):
    q = shapely.make_valid(Polygon(p)); return q if not q.is_empty else Polygon()
def _union(ps): return shapely.union_all([p for p in ps if p is not None and not p.is_empty]) if ps else Polygon()

def stand_a():
    K = json.load(open('art/karte3/karte.json')); L = json.load(open('art/karte3/lage.json'))
    src = open('tools/karte3/welt3.py').read(); g = {'__file__': os.path.join(ROOT, 'tools/karte3/welt3.py'), '__name__': 'pruef_geo'}
    os.environ.pop('BODEN_NEU', None); os.environ.pop('BODEN_FORMEN', None)
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:src.index("_G0 = _G")], 'welt3_teil', 'exec'), g)
    S = BFo.band(g['_G'], g['_G'].shape[0] // N, M)
    T = BFo._rle(K['t'], N); kaesten = []
    for j in range(N):
        r = np.flatnonzero(np.diff(np.r_[0, (T[j] == 5).astype(np.int8), 0])); kaesten += [box(a * M, j * M, b * M, (j + 1) * M) for a, b in zip(r[::2], r[1::2])]
    gr = {x['id']: x for x in K['grundstuecke']}
    gs = [dict(id=f['id'], block=gr[f['id']]['gruppe'], nutzung=gr[f['id']]['nutzung'], p=f['polys']) for f in K['flaechen']]
    bl = {}
    for x in gs: bl.setdefault(x['block'], []).append(x)
    gk = []
    for j in range(N):
        r = np.flatnonzero(np.diff(np.r_[0, np.isin(T[j], (3, 9)).astype(np.int8), 0])); gk += [box(a * M, j * M, b * M, (j + 1) * M) for a, b in zip(r[::2], r[1::2])]
    return dict(name='Stand A', strassenraum=S, wasser=_union([_vv(w['p']) for w in L['wasser']]), bahn=_union(kaesten), gruen=_union(gk),
                bloecke=[dict(id=b, nutzung=v[0]['nutzung'], P=_union([_vv(q) for x in v for q in x['p']])) for b, v in bl.items()],
                grundstuecke=[dict(x, P=_union([_vv(q) for q in x['p']])) for x in gs], linien=K['grundstuecksgrenzen'], T=T, nutzungen=K['nutzungen'])

def lade(datei):
    D = json.load(open(datei)); K = json.load(open('art/karte3/karte.json'))
    # Vieleck: [Außenring, Löcher …] oder nur ein Ring. Nur die Flächenteile: make_valid kann Linien abspalten, und die Vereinigung wäre dann eine
    # GeometryCollection ohne Rand (boundary None → Abstand nan; dadurch prüften P4, P6, P10 am Rand des Straßenraums nichts – gefunden L2, 16.11.)
    vv = lambda ps: _union([t for q in ps for t in BFo._teile(shapely.make_valid(Polygon(q[0], q[1:])) if q and isinstance(q[0][0], list) else _vv(q))])
    return dict(name=datei, strassenraum=vv(D['strassenraum']), wasser=vv(D.get('wasser', [])), bahn=vv(D.get('bahn', [])), gruen=vv(D.get('gruen', [])),
                bloecke=[dict(b, P=vv(b['p'])) for b in D['bloecke']], grundstuecke=[dict(x, P=vv(x['p'])) for x in D['grundstuecke']],
                linien=D.get('linien', []), T=np.array(D['felder']).reshape(N, N) if 'felder' in D else None, nutzungen=K['nutzungen'], probe=D.get('probe'))

def verfaelsche(St):
    """Gegenprobe: fünf bekannte Fehler einbauen (an Grundstücken der Nutzung 31 mitten in der Stadt)."""
    # einfache Vierecke (ein Hof mit Gang ist ein Vieleck mit vielen Ecken und taugt nicht für den P4-Fall; geändert L2, 16.11.)
    gs = [g for g in St['grundstuecke'] if g['nutzung'] == 31 and isinstance(g['P'], Polygon) and len(g['P'].exterior.coords) == 5]
    gs = gs[len(gs) // 2:len(gs) // 2 + 12]
    a, b, c, d, e = gs[:5]
    a['P'] = shapely.affinity.translate(a['P'], 1.5, 0)                                     # P2: Lücke und Überlappung
    # P4: schiefe Seitengrenze – die Ecke an der Straße, an der eine Seitengrenze beginnt, an der Front entlang verschoben (12 m, höchstens 70 % der Frontkante) (geändert L2,
    # 16.11.: vorher Punkt 0 um 3 m schräg; der lag bei Grundstücken aus Vielecken oft im Block und traf P4 nicht)
    xy = list(b['P'].exterior.coords)[:-1]; S5_ = St['strassenraum'].buffer(.5); n_ = len(xy)
    k = next((i for i in range(n_) if LineString([xy[i - 1], xy[i]]).within(S5_) != LineString([xy[i], xy[(i + 1) % n_]]).within(S5_)), 0)
    j = k - 1 if LineString([xy[k - 1], xy[k]]).within(S5_) else (k + 1) % n_
    v = np.subtract(xy[j], xy[k]); lv = float(np.linalg.norm(v)) or 1; v = v / lv; st = min(12.0, .7 * lv); xy[k] = (xy[k][0] + st * v[0], xy[k][1] + st * v[1]); b['P'] = shapely.make_valid(Polygon(xy))
    St['grundstuecke'] = [g for g in St['grundstuecke'] if g is not c]                    # P2: Lücke
    # P10: kurze Kante, Winkel – an einer Kante, die nicht an der Straße liegt (eine Grenze zum Nachbarn); vorher immer die erste Kante, die bei
    # Grundstücken aus polygonize oft die Front war – dann zählte P10 nichts (Gegenprobe Neubau, 17.11.)
    xy = list(d['P'].exterior.coords)[:-1]; n_d = len(xy)
    i_ = next((i for i in range(n_d) if math.dist(xy[i], xy[(i + 1) % n_d]) > 3 and St['strassenraum'].distance(Point((xy[i][0] + xy[(i + 1) % n_d][0]) / 2, (xy[i][1] + xy[(i + 1) % n_d][1]) / 2)) > 1.0), 0)
    xy = xy[i_:] + xy[:i_]; m = ((xy[0][0] + xy[1][0]) / 2 + 0.6, (xy[0][1] + xy[1][1]) / 2 + 0.6)
    d['P'] = shapely.make_valid(Polygon([xy[0], m, (m[0] + 1.0, m[1]), xy[1]] + xy[2:]))
    if St['linien']:
        # P6: loses Ende – die längste Linie, deren um 3 m gekürztes Ende frei liegt (nicht an einer anderen Linie, nicht an einem Rand); vorher einfach
        # die längste, deren neues Ende im eingeschränkten Stand A zufällig wieder an einer Linie lag (Auftrag 2158)
        ziel = _union([St['strassenraum'].boundary] + [b_['P'].boundary for b_ in St['bloecke']]).buffer(1.0); Ls_ = [LineString([(l[0], l[1]), (l[2], l[3])]) for l in St['linien']]
        for k in sorted(range(len(St['linien'])), key=lambda i: -Ls_[i].length):
            x0, y0, x1, y1 = St['linien'][k]; l = math.hypot(x1 - x0, y1 - y0) or 1
            if l < 6: break
            e_ = Point(x1 - (x1 - x0) / l * 3, y1 - (y1 - y0) / l * 3)
            if ziel.contains(e_) or any(j != k and Ls_[j].distance(e_) < 1.0 for j in range(len(Ls_))): continue
            St['linien'][k] = [x0, y0, e_.x, e_.y]; break
    # P3: Front weggeschnitten (4 m entlang des Straßenraums) – ein Grundstück, das an keiner Seite eines anderen Falls liegt (ergänzt Auftrag 2158)
    benutzt = [a, b, d, e]
    f = next(g for g in gs[5:] if all(g['P'].distance(x['P']) > 1 for x in benutzt))
    f['P'] = shapely.make_valid(f['P'].difference(St['strassenraum'].buffer(4.0))); f['art'] = 'reihe'
    # P5: ein Grundstück mit allen Nachbarn im selben Block zusammengelegt (Front weit über max, SB16 c erlaubt höchstens 2 × max)
    g0 = next(g for g in gs[5:] if g is not f and g['P'].distance(f['P']) > 1 and all(g['P'].distance(x['P']) > 1 for x in benutzt))
    nb = [h for h in St['grundstuecke'] if h is not g0 and h['block'] == g0['block'] and h['P'].boundary.intersection(g0['P'].buffer(.05)).length > 1.0]
    g0['P'] = _union([g0['P']] + [h['P'] for h in nb]); g0['art'] = 'reihe'
    St['grundstuecke'] = [g for g in St['grundstuecke'] if not any(g is h for h in nb)]
    # P13, P14 (Auftrag 2026-11-17-0225): ein 4 m breiter, 60 m langer Arm an Grundstück e, entlang seiner längsten Kante nach außen
    xy = list(e['P'].exterior.coords)[:-1]; n_ = len(xy); k = max(range(n_), key=lambda i: math.dist(xy[i], xy[(i + 1) % n_]))
    p0 = np.array(xy[k]); v = np.subtract(xy[(k + 1) % n_], xy[k]); v = v / (np.linalg.norm(v) or 1); w = np.array([-v[1], v[0]])
    if e['P'].contains(Point(*(p0 + v * 1 + w * 1))): w = -w
    a0 = p0 + v * 3 - w * .5; arm = Polygon([a0, a0 + w * 4, a0 + w * 4 - v * 63, a0 - v * 63])        # 0,5 m überlappend, damit der Arm anhängt
    e['P'] = shapely.make_valid(e['P'].union(arm))
    # P15 (Auftrag 2026-11-17-0501): in eine gemeinsame Grenze zweier Grundstücke (nicht am Blockrand) einen Knick von 1 m einsetzen
    benutzt_ = {id(x) for x in (a, b, c, d, e, f, g0)}
    for h1 in St['grundstuecke']:
        if id(h1) in benutzt_ or not isinstance(h1['P'], Polygon): continue
        nb_ = [h2 for h2 in St['grundstuecke'] if h2 is not h1 and id(h2) not in benutzt_ and h2['block'] == h1['block'] and isinstance(h2['P'], Polygon)
               and h2['P'].boundary.intersection(h1['P'].buffer(.05)).length > 6]
        if not nb_: continue
        h2 = nb_[0]; gr_ = h1['P'].intersection(h2['P'].buffer(.05)).boundary.intersection(h2['P'].boundary.buffer(.05))
        xy1 = list(h1['P'].exterior.coords)[:-1]; n1 = len(xy1)
        k_ = next((i for i in range(n1) if math.dist(xy1[i], xy1[(i + 1) % n1]) > 6 and h2['P'].boundary.distance(Point(xy1[i])) < .05
                   and h2['P'].boundary.distance(Point(xy1[(i + 1) % n1])) < .05), None)
        if k_ is None: continue
        A_, B_ = np.array(xy1[k_]), np.array(xy1[(k_ + 1) % n1]); m_ = (A_ + B_) / 2; v_ = (B_ - A_) / np.linalg.norm(B_ - A_); M_ = m_ + np.array([-v_[1], v_[0]]) * 1.0
        dreieck = Polygon([A_, M_, B_])
        h1['P'] = shapely.make_valid(h1['P'].union(dreieck)) if not h1['P'].contains(Point(M_)) else shapely.make_valid(h1['P'].difference(dreieck))
        h2['P'] = shapely.make_valid(h2['P'].difference(dreieck)) if not h2['P'].contains(Point(M_)) and h1['P'].contains(Point(M_)) else shapely.make_valid(h2['P'].union(dreieck))
        break
    return [a['id'], b['id'], c['id'], d['id'], e['id'], f['id'], g0['id']]

def winkel(a, b, c):
    v1 = np.subtract(a, b); v2 = np.subtract(c, b); n = np.linalg.norm(v1) * np.linalg.norm(v2) or 1e-9
    return math.degrees(math.acos(max(-1, min(1, float(np.dot(v1, v2) / n)))))

def pruefe(St, bildstellen=False):
    E = {}; S = St['strassenraum']; W = St['wasser']; B = St['bahn']; nz = {u['code']: u for u in St['nutzungen']}
    rand = S.boundary
    # P1
    teile = [S, W, B, St['gruen']] + [b['P'] for b in St['bloecke']]
    U = _union(teile); stadt = box(0, 0, GROESSE, GROESSE)
    luecke = stadt.difference(U)
    ueb = []
    baum_t = STRtree(teile)
    for i, t in enumerate(teile):
        for j in baum_t.query(t, predicate='intersects'):
            if j > i: ueb.append(t.intersection(teile[j]))
    ueber = _union([u for u in ueb if u.area > 0])
    breit = lambda g: sum(x.area for x in BFo._teile(g.buffer(-.005, join_style='mitre')))     # Rundung auf 1 cm erzeugt Haarstreifen; gezählt wird, was breiter als 1 cm ist
    E['P1'] = dict(luecke_m2=round(breit(luecke), 2), ueberlappung_m2=round(breit(ueber), 2), luecke_gesamt_m2=round(luecke.area, 1), ueberlappung_gesamt_m2=round(ueber.area, 1),
                   luecke_stuecke_ueber_1m2=sum(t.area > 1 for t in BFo._teile(luecke)), stellen=[[round(t.centroid.x), round(t.centroid.y), round(t.area, 1)] for t in sorted(BFo._teile(luecke) + BFo._teile(ueber), key=lambda t: -t.area)[:6]])
    if not St['grundstuecke']:                                              # Stand ohne Teilung (L1): P2–P7, P10 entfallen
        E['nur_bloecke'] = True
        return E
    # P2
    jeb = {}
    for g in St['grundstuecke']: jeb.setdefault(g['block'], []).append(g)
    l2 = u2 = 0.0; schlecht = []; baum_g = {k: STRtree([g['P'] for g in v]) for k, v in jeb.items()}
    for b in St['bloecke']:
        if St.get('probe') and b['id'] not in jeb: continue                 # Probe (L2): nur die geteilten Blöcke
        if b.get('platz'): continue                                        # Plätze sind kein Bauland, die Teilung lässt sie aus (Auftrag 2323)
        v = jeb.get(b['id'], []); Ub = _union([g['P'] for g in v])
        # wie P1: gezählt wird, was breiter als 1 cm ist (die Rundung der Koordinaten auf 1 cm erzeugt Haarstreifen; geändert L2, 16.11.)
        ueb_ = _union([v[i]['P'].intersection(v[j]['P']) for i in range(len(v)) for j in baum_g[b['id']].query(v[i]['P']) if j > i]) if len(v) > 1 else Polygon()
        l_ = breit(b['P'].difference(Ub)); u_ = breit(ueb_); l2 += l_; u2 += u_
        if l_ > .01 or u_ > .01: schlecht.append(b['id'])
    E['P2'] = dict(luecke_m2=round(l2, 1), ueberlappung_m2=round(u2, 1), bloecke_fehlerhaft=len(schlecht))
    # Fronten, Blockecken
    blockecke = []
    for b in St['bloecke']:
        for q in BFo._teile(b['P']):
            xy = list(q.exterior.coords)[:-1]
            for i in range(len(xy)):
                if winkel(xy[i - 1], xy[i], xy[(i + 1) % len(xy)]) < 60: blockecke.append(xy[i])
    spitz = STRtree([Point(p) for p in blockecke]) if blockecke else None
    an_spitze = lambda p: spitz is not None and len(spitz.query(Point(p).buffer(6.0))) > 0
    # Front: Straße oder Platz (Häuser am Markt, wie flaechen.py; ergänzt L2, 16.11.)
    SP = _union([S] + [b['P'] for b in St['bloecke'] if b.get('platz')]); S5 = SP.buffer(0.5); shapely.prepare(S5); shapely.prepare(rand)
    randP = SP.boundary; shapely.prepare(randP); eins_n = 0; p12 = []; p12n = {}; hof_n = 0; p3 = []; p4 = []; p5b = []; p5t = []; p5s = []; p7 = dict(n=0, innen=0); p10w = []
    for g in St['grundstuecke']:
        P = g['P']; u = nz.get(g['nutzung'], {}); ganz = u.get('teilung') == 'ganz' or g.get('art') == 'eins'   # art „eins“: der Block bleibt ein Grundstück (SB16 b)
        eins_n += g.get('art') == 'eins'
        p4_plot = []; fronten_ = []
        for q in BFo._teile(P):
            front = q.exterior.intersection(S5).length
            mn = 3.0 if ganz else max(u.get('min', 0), 3.0)
            if g.get('art') == 'hof' and g.get('gang'): mn = 6.0                 # Hof-Grundstück mit Gang (SB13, SB16 b; Gang 6 m)
            if front < mn - .05: p3.append(g['id'])
            xy = list(q.exterior.coords)[:-1]; n_ = len(xy)
            for i in range(n_):
                a_, b_, c_ = xy[i - 1], xy[i], xy[(i + 1) % n_]
                w_ = winkel(a_, b_, c_)
                if w_ < 30 and not an_spitze(b_): p10w.append((g['id'], b_))
                # Seitengrenze an der Front: Kante a-b liegt an der Straße, b-c nicht (oder umgekehrt) → Winkel 90 ± 10
                fa = LineString([a_, b_]).within(S5); fc = LineString([b_, c_]).within(S5)
                if fa and math.hypot(b_[0] - a_[0], b_[1] - a_[1]) >= 3: fronten_.append(math.atan2(b_[1] - a_[1], b_[0] - a_[0]))
                if fa != fc and w_ < 170 and not an_spitze(b_) and abs(w_ - 90) > 10 and Point(b_).distance(randP) < 0.5:   # über 170°: keine Ecke (ergänzt L2)
                    fk = (a_, b_) if fa else (b_, c_); p4_plot.append((g['id'], b_, math.atan2(fk[1][1] - fk[0][1], fk[1][0] - fk[0][0])))
            # Durchgehendes Grundstück (zwei gegenüberliegende Fronten, Richtung ± 45° entgegengesetzt): rechtwinklig nur zur eigenen Front (N3) – gezählt
            # wird die Front mit weniger schiefen Ecken; eine gerade Grenze kann bei nicht parallelen Straßen nicht zu beiden rechtwinklig stehen (Auftrag 2253)
            dw = lambda x, y: abs((x - y + math.pi) % (2 * math.pi) - math.pi)
            gr_ = []                                                       # Fronten nach Richtung (± 45°), je mit ihren schiefen Ecken
            for f_ in fronten_:
                for gg in gr_:
                    if dw(f_, gg[0]) < math.radians(45): break
                else: gr_.append([f_, []])
            for h in p4_plot:
                gg = min(gr_, key=lambda x: dw(h[2], x[0])) if gr_ else None
                if gg is not None and dw(h[2], gg[0]) < math.radians(45): gg[1].append(h)
                else: p4.append((h[0], h[1]))
            gegen_ = [(x, y) for i, x in enumerate(gr_) for y in gr_[i + 1:] if abs(dw(x[0], y[0]) - math.pi) < math.radians(45)]
            weg = []
            if gegen_:
                x, y = gegen_[0]; weg = x[1] if len(x[1]) > len(y[1]) else y[1]
            p4 += [(h[0], h[1]) for gg in gr_ for h in gg[1] if not any(h is z for z in weg)]; p4_plot = []; fronten_ = []
            if not ganz:                                                          # P12 Ecken je Grundstück (SB16 a)
                k12 = 0
                for i in range(n_):
                    a_, b_, c_ = xy[i - 1], xy[i], xy[(i + 1) % n_]
                    if math.hypot(b_[0] - a_[0], b_[1] - a_[1]) > 1e-6 and math.hypot(c_[0] - b_[0], c_[1] - b_[1]) > 1e-6 and 180 - winkel(a_, b_, c_) >= 20: k12 += 1
                if k12 > (7 if g.get('gang') else 5): p12.append((g['id'], k12, xy[0]))
                p12n[g['block']] = p12n.get(g['block'], 0) + 1
            if not ganz and u:
                r = q.minimum_rotated_rectangle; rx = np.array(r.exterior.coords); s1 = np.hypot(*(rx[1] - rx[0])); s2 = np.hypot(*(rx[2] - rx[1]))
                breite, tiefe = min(s1, s2), max(s1, s2)
                # Breite = Front an der eigenen Straße. Ein Eckgrundstück liegt an zwei Straßen (SB5); seine Breite ist die kürzere der beiden
                # Fronten (Läufe von Frontkanten, Knick unter 25°). Vorher zählte die Summe beider (geändert L2, 16.11.).
                # Frontläufe: jede Kante genau einmal, beginnend nach einer Unterbrechung (Auftrag 2253: vorher zählte die erste Kante doppelt und ein
                # Lauf über den Startpunkt des Rings wurde in zwei geteilt)
                ist_f = [math.hypot(xy[(i + 1) % n_][0] - xy[i][0], xy[(i + 1) % n_][1] - xy[i][1]) >= .5 and LineString([xy[i], xy[(i + 1) % n_]]).within(S5) for i in range(n_)]
                def _r(i): return math.atan2(xy[(i + 1) % n_][1] - xy[i][1], xy[(i + 1) % n_][0] - xy[i][0])
                st_ = next((i for i in range(n_) if not ist_f[i - 1] or not ist_f[i] or abs((_r(i) - _r(i - 1) + math.pi) % (2 * math.pi) - math.pi) >= math.radians(25)), 0)
                kanten_ = [(xy[(st_ + i) % n_], xy[(st_ + i + 1) % n_]) for i in range(n_)]
                laeufe = []; vor = None
                for a_, b_ in kanten_:
                    if math.hypot(b_[0] - a_[0], b_[1] - a_[1]) < .5 or not LineString([a_, b_]).within(S5): vor = None; continue
                    r_ = math.atan2(b_[1] - a_[1], b_[0] - a_[0])
                    if vor is not None and abs((r_ - vor + math.pi) % (2 * math.pi) - math.pi) < math.radians(25): laeufe[-1] += math.hypot(b_[0] - a_[0], b_[1] - a_[1])
                    else: laeufe.append(math.hypot(b_[0] - a_[0], b_[1] - a_[1]))
                    vor = r_
                # Eckgrundstück (zwei Fronten): kürzere Front ≥ min (× 0,7), längere ≤ max (× 1,3), an der Kopfzone bis 20 m (N4). Nachgebessert
                # nach dem zweiten Prüfer L2 (Befund 4.2: nur die kürzere zu messen versteckte Grundstücke über die ganze Blockbreite)
                laeufe = [x for x in laeufe if x >= 3.0]
                art = g.get('art')
                if art == 'hof':
                    hof_n += 1; laeufe = None
                if laeufe is None: ok_b = True
                elif art == 'eck' and len(laeufe) > 2 and g['nutzung'] in (30, 31, 32, 33):
                    # SB16 b: Eckgrundstück an der Ecke zweier Reihen – drei Fronten sind keins; außer am Ende eines schmalen Blocks, durch den das Grundstück
                    # durchgeht (Querfront höchstens 36 m = zwei Mindestreihen; Auftrag 2253)
                    ok_b = len(laeufe) == 3 and sorted(laeufe)[1] <= 36.0 and min(laeufe) >= u['min'] * .7 and max(laeufe) <= 36.0
                elif art == 'eck' and len(laeufe) >= 2:                          # SB16 b: Eckgrundstück bis zur Tiefe beider Reihen
                    # SB16 b mit der Antwort 17.11., 02:25 („3.Ja“): Eckgrundstück je Front höchstens zwei normale Breiten (2 × max); vorher bis 61 m (Tiefe beider Reihen)
                    ok_b = min(laeufe) >= u['min'] * .7 and max(laeufe) <= 2 * u['max'] + .5
                elif art == 'zus':                                                # SB16 c: zusammengelegt bis 2 × max
                    ok_b = (min(laeufe) if laeufe else front) >= u['min'] * .7 and (max(laeufe) if laeufe else front) <= 2 * u['max']
                elif len(laeufe) >= 2:
                    ok_b = min(laeufe) >= u['min'] * .7 and max(laeufe) <= max(u['max'] * 1.3, 20.5 if g.get('art') == 'kopf' else 0)
                else:
                    ok_b = u['min'] * .7 <= front <= u['max'] * 1.3
                if front >= mn and not ok_b: p5b.append(g['id'])
                # Tiefe ab der Front: größter Abstand eines Eckpunkts zur Frontlinie (Auftrag 2253, zweiter Prüfer L2b Befund 15: vorher die lange Seite
                # des umschließenden Rechtecks – breite Eckgrundstücke zählten als „tief“, tiefe schmale nur zufällig)
                fl_ = q.exterior.intersection(S5)
                tiefe_f = max(Point(p_).distance(fl_) for p_ in xy) if not fl_.is_empty else tiefe
                if g['nutzung'] in (30, 31, 32, 33) and tiefe_f > 35.5 and front >= mn and g.get('art') != 'hof': p5t.append(g['id'])
                if tiefe >= 60 and tiefe / max(breite, 1e-6) >= 5: p5s.append(g['id'])
                if g['nutzung'] == 31:
                    p7['n'] += 1; p7['innen'] += int(q.area / r.area >= .90 and 1.0 <= tiefe / max(breite, 1e-6) <= 3.0)
    # P13 Arm, P14 Füllung (Auftrag 2026-11-17-0225): je Grundstück als Ganzes
    p13 = []; p14 = []
    for g in St['grundstuecke']:
        u = nz.get(g['nutzung'], {})
        if u.get('teilung') == 'ganz' or g.get('art') == 'eins' or g['P'].is_empty: continue
        P = g['P']; o = P.buffer(-2.9, join_style='mitre').buffer(2.9, join_style='mitre').intersection(P); arm = P.area - o.area
        if arm > 20 and arm > .10 * P.area: p13.append((g['id'], round(arm), P.representative_point()))
        og = P.buffer(-3.2, join_style='mitre').buffer(3.2, join_style='mitre').intersection(P) if g.get('gang') else o   # Gang ist 6 m breit: 2,9 m schnitt
        Q_ = og if g.get('gang') and not og.is_empty else P                        # ihn nicht ab (zweiter Prüfer, Auftrag 2026-11-17-0558); Hof mit Gang: ohne den Gang
        Q_ = max(BFo._teile(Q_), key=lambda x: x.area) if BFo._teile(Q_) else P
        f_ = Q_.area / max(Q_.minimum_rotated_rectangle.area, 1e-9)
        if f_ < .5: p14.append((g['id'], round(f_, 2), P.representative_point()))
    E['P13'] = dict(arme=len(p13), flaeche_m2=sum(x[1] for x in p13), beispiele=[[i, a_, round(q.x), round(q.y)] for i, a_, q in sorted(p13, key=lambda z: -z[1])[:8]])
    E['P14'] = dict(fuellung_unter_05=len(p14), beispiele=[[i, f_, round(q.x), round(q.y)] for i, f_, q in sorted(p14, key=lambda z: z[1])[:8]])
    # P15 Grenzlinien ohne Knick (Auftrag 2026-11-17-0501)
    jeb_ = {}
    for g in St['grundstuecke']: jeb_.setdefault(g['block'], []).append(g)
    p15 = []
    for bid_, gl in jeb_.items():
        rand_ = _union([g['P'] for g in gl]).boundary.buffer(.05); kn = {}
        for g in gl:
            for q in BFo._teile(g['P']):
                for ring_ in [q.exterior] + list(q.interiors):
                    c_ = [(round(x, 1), round(y, 1)) for x, y in ring_.coords]
                    for a_, b_ in zip(c_[:-1], c_[1:]):
                        if a_ == b_ or rand_.contains(LineString([a_, b_])): continue
                        kn.setdefault(a_, set()).add(b_); kn.setdefault(b_, set()).add(a_)
        for v_, nb_ in kn.items():
            if len(nb_) != 2 or rand_.contains(Point(v_)): continue
            a_, b_ = list(nb_); w_ = winkel(a_, v_, b_)
            if 180 - w_ > 5: p15.append((v_, round(180 - w_)))
    E['P15'] = dict(knicke=len(p15), beispiele=[[round(v_[0]), round(v_[1]), w_] for v_, w_ in p15[:8]])
    E['P3'] = dict(ohne_front=len(p3)); E['P4'] = dict(schief=len(p4), beispiele=[[round(x), round(y)] for _, (x, y) in p4[:5]], stellen=[[g_, round(x, 1), round(y, 1)] for g_, (x, y) in p4])
    E['P5'] = dict(breite_ausserhalb=len(p5b), tiefer_35m=len(p5t), streifen_nur_gezaehlt=len(p5s), hof_nur_gezaehlt=hof_n, ein_grundstueck_je_block_nur_gezaehlt=eins_n, tief_ids=p5t, breit_ids=p5b)
    E['P12'] = dict(zu_viele_ecken=len(p12), beispiele=[[i, k, round(p[0]), round(p[1])] for i, k, p in p12[:6]],
                    je_block_median=float(np.median(list(p12n.values()))) if p12n else 0, bloecke=len(p12n), grundstuecke=sum(p12n.values()))
    E['P7'] = dict(gruenderzeit=p7['n'], anteil_wie_vorbild=round(p7['innen'] / max(p7['n'], 1), 3))
    # P6 lose Enden
    Ls = [LineString([(l[0], l[1]), (l[2], l[3])]) for l in St['linien'] if math.hypot(l[2] - l[0], l[3] - l[1]) > 1e-6]
    # Ziel eines Linienendes: Rand von Straßenraum, Wasser, Bahn – und jeder Blockrand (Grenze zu Grün, Sonderfläche, Nachbarblock; ergänzt L2, 16.11.)
    baum = STRtree(Ls) if Ls else None; ziel = _union([S.boundary, W.boundary, B.boundary] + [b['P'].boundary for b in St['bloecke']]).buffer(0.5); shapely.prepare(ziel); lose = []
    for i, l in enumerate(Ls):
        for e in (l.coords[0], l.coords[-1]):
            P_ = Point(e)
            if ziel.contains(P_): continue
            if not any(j != i and Ls[j].distance(P_) < .5 for j in baum.query(P_.buffer(.5))): lose.append(e)
    E['P6'] = dict(lose_enden=len(lose), beispiele=[[round(x), round(y)] for x, y in lose[:5]])
    # P10 kurze Grenzkanten (zwischen zwei Grundstücken) und Versatz
    gbaum = STRtree([g['P'] for g in St['grundstuecke']]); kurz = []; ecken = []
    for k, g in enumerate(St['grundstuecke']):
        for q in BFo._teile(g['P']):
            xy = list(q.exterior.coords); n_ = len(xy) - 1
            for i_ in range(n_):
                a_, b_ = xy[i_], xy[i_ + 1]
                l_ = math.hypot(b_[0] - a_[0], b_[1] - a_[1]); m_ = Point((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2)
                if m_.distance(rand) < .5 or m_.distance(W.boundary) < .5 or m_.distance(B.boundary) < .5: continue    # Kante an Straße, Wasser, Bahn
                # Splitter = kurze Kante, an der die Grenze an beiden Enden abknickt (je mindestens 20°). Ein Zwischenpunkt einer gebogenen
                # oder fast geraden Linie (ein Ende unter 20° Knick) ist kein Splitter (geändert L2, 16.11.: Grenzen parallel zu gebogenen Straßen)
                if l_ < 2.0 and winkel(xy[i_ - 1] if i_ > 0 else xy[n_ - 1], a_, b_) <= 160 and winkel(a_, b_, xy[(i_ + 2) % n_]) <= 160: kurz.append((a_, b_))
            ecken += xy[:-1]
    E_ = np.array(ecken); versatz = []
    if len(E_):
        from scipy.spatial import cKDTree
        t = cKDTree(E_)
        for i, j in t.query_pairs(3.0):
            d = float(np.hypot(*(E_[i] - E_[j])))
            if .2 < d < 3.0 and Point(E_[i]).distance(rand) > .5: versatz.append(tuple(E_[i]))
    E['P10'] = dict(kurze_grenzkanten=len(kurz), spitze_winkel=len(p10w), versatz_ecken_info=len(versatz))
    if bildstellen:
        E['P10']['bildstellen'] = {}
        for n_, (x, y) in BILDSTELLEN.items():
            W_ = Point(x, y).buffer(60)
            E['P10']['bildstellen'][n_] = dict(kurze=sum(W_.contains(Point(a_)) for a_, _ in kurz), versatz=sum(W_.contains(Point(p)) for p in versatz),
                                                 spitz=sum(W_.contains(Point(p)) for _, p in p10w), lose=sum(W_.contains(Point(p)) for p in lose))
    # P9 Felder
    if St.get('T') is not None:
        T = St['T']; xs = (np.arange(N) + .5) * M; X, Y = np.meshgrid(xs, xs)
        inS = shapely.contains_xy(S, X, Y); inW = shapely.contains_xy(W, X, Y); inG = shapely.contains_xy(_union([g['P'] for g in St['grundstuecke']]), X, Y)
        falsch = (inS & ~np.isin(T, (1, 2))) | (inW & (T != 4) & ~inS) | (inG & (T != 8))
        E['P9'] = dict(felder_falsch=int(falsch.sum()), von=int(N * N))
    return E

GRENZEN = dict(P1=lambda e: e['luecke_m2'] <= .01 and e['ueberlappung_m2'] <= .01, P2=lambda e: e['luecke_m2'] <= .01 and e['ueberlappung_m2'] <= .01,
               P3=lambda e: e['ohne_front'] == 0, P4=lambda e: e['schief'] == 0, P5=lambda e: e['breite_ausserhalb'] == 0 and e['tiefer_35m'] == 0,
               P6=lambda e: e['lose_enden'] == 0, P7=lambda e: e['anteil_wie_vorbild'] >= .8,
               P9=lambda e: e['felder_falsch'] == 0, P10=lambda e: e['kurze_grenzkanten'] == 0 and e['spitze_winkel'] == 0,
               P12=lambda e: e['zu_viele_ecken'] == 0, P13=lambda e: e['arme'] == 0, P14=lambda e: e['fuellung_unter_05'] == 0, P15=lambda e: e['knicke'] == 0)

GRENZ_WERTE = dict(P2=('luecke_m2', 'ueberlappung_m2'), P3=('ohne_front',), P4=('schief',), P5=('breite_ausserhalb', 'tiefer_35m'), P6=('lose_enden',),
                   P10=('kurze_grenzkanten', 'spitze_winkel'), P12=('zu_viele_ecken',), P13=('arme',), P14=('fuellung_unter_05',), P15=('knicke',))

def arten_faelle(St):
    """Gegenprobe für die Arten aus SB16 (Auftrag 2253), je einzeln und am betroffenen Grundstück allein gemessen (die Summe kann gleich bleiben, wenn
    beim Zusammenlegen schon gezählte Nachbarn wegfallen): Eckgrundstück mit den Nachbarn der Reihe zusammengelegt (P5 Breite), zusammengelegtes Grundstück
    mit allen Nachbarn (P5 Breite), Hof ohne Gang (P3). Gewählt wird ein Grundstück, das vorher bestand. Rückgabe je Fall: (Prüfung, Wert, vorher, nachher, angeschlagen)."""
    out = {}
    def allein(g): return pruefe(dict(St, grundstuecke=[g]))
    def nachbarn(g): return [h for h in St['grundstuecke'] if h is not g and h['block'] == g['block'] and h['P'].boundary.intersection(g['P'].buffer(.05)).length > 1.0]
    for fall, art, pr, wert in (('eck', 'eck', 'P5', 'breite_ausserhalb'), ('zus', 'zus', 'P5', 'breite_ausserhalb'), ('hof', 'hof', 'P3', 'ohne_front')):
        erg = 'nicht anwendbar'
        S5_ = St['strassenraum'].buffer(.5); nz_ = {u['code']: u for u in St['nutzungen']}
        for g in [g for g in St['grundstuecke'] if g.get('art') == art and (art != 'hof' or g.get('gang'))][:40]:
            v0 = allein(g)[pr][wert]
            if v0: continue
            g2 = dict(g)
            if art == 'hof':
                if g['P'].exterior.intersection(S5_).length >= nz_[g['nutzung']]['min']: continue      # nur ein Hof, dessen Front ohne Gang zu kurz ist
                g2['gang'] = False
            else:
                nb = [h for h in nachbarn(g) if h.get('art') in ('reihe', 'kopf', 'eck', 'zus')]
                if not nb: continue
                g2['P'] = _union([g['P']] + [h['P'] for h in nb])
                for _ in range(3 if art == 'eck' else 0):                 # Eckgrundstück: weiter mit den Nachbarn der Nachbarn, bis die Front sicher zu lang ist
                    fr = g2['P'].exterior.intersection(S5_).length if g2['P'].geom_type == 'Polygon' else 0
                    if fr > (2 if g['nutzung'] in (30, 31, 32, 33) else 3) * (61.0 if g['nutzung'] in (30, 31, 32, 33) else max(2 * nz_[g['nutzung']]['max'], 61.0)): break
                    nb2 = [h for h in St['grundstuecke'] if h['block'] == g['block'] and not any(h is x for x in nb) and h is not g and h.get('art') in ('reihe', 'kopf', 'eck', 'zus')
                           and h['P'].boundary.intersection(g2['P'].buffer(.05)).length > 1.0]
                    if not nb2: break
                    nb += nb2; g2['P'] = _union([g2['P']] + [h['P'] for h in nb2])
                fr = g2['P'].exterior.intersection(S5_).length if g2['P'].geom_type == 'Polygon' else 0
                gz_ = 61.0 if g['nutzung'] in (30, 31, 32, 33) else max(2 * nz_[g['nutzung']]['max'], 61.0)
                # die Verfälschung muss die Regel sicher verletzen: Eckgrundstück mit mehr als 2 × (Blockrand) bzw. 3 × (sonst) der Eckgrenze an Front – dann
                # liegt eine Front über der Grenze, oder es sind mehr Fronten als erlaubt (Auftrag 2323: 75 m reichten beim Speicher mit 80 m Grenze nicht)
                if fr <= ((2 if g['nutzung'] in (30, 31, 32, 33) else 3) * gz_ if art == 'eck' else 2 * nz_[g['nutzung']]['max'] + 5): continue
            v1 = allein(g2)[pr][wert]; erg = (pr, wert, v0, v1, v1 > v0); break
        out[fall] = erg
    return out

def zuordnung(A, Bs):
    """Blöcke über die größte Überlappung zuordnen, in beide Richtungen; 1 : 1 nur bei gegenseitiger Wahl und Überdeckung (IoU) ≥ 0,8.
    Dazu die Flächen je Art gegen den zweiten Stand (Straßenraum, Wasser, Bahn, Grün, Blöcke)."""
    ta = STRtree([b['P'] for b in A['bloecke']]); tb = STRtree([b['P'] for b in Bs['bloecke']])
    def best(src, tree, dst):
        out = []
        for b in src:
            k = tree.query(b['P'], predicate='intersects')
            out.append(max(k, key=lambda j: b['P'].intersection(dst[j]['P']).area) if len(k) else -1)
        return out
    ab = best(A['bloecke'], tb, Bs['bloecke']); ba = best(Bs['bloecke'], ta, A['bloecke'])
    iou = lambda p, q: p.intersection(q).area / (p.union(q).area or 1)
    nicht_a = []; nicht_b = []
    for i, j in enumerate(ab):
        if j < 0 or ba[j] != i or iou(A['bloecke'][i]['P'], Bs['bloecke'][j]['P']) < .8:
            nicht_a.append([A['bloecke'][i]['id'], round(A['bloecke'][i]['P'].representative_point().x), round(A['bloecke'][i]['P'].representative_point().y), round(iou(A['bloecke'][i]['P'], Bs['bloecke'][j]['P']), 2) if j >= 0 else 0])
    for j, i in enumerate(ba):
        if i < 0 or ab[i] != j or iou(Bs['bloecke'][j]['P'], A['bloecke'][i]['P']) < .8:
            nicht_b.append([Bs['bloecke'][j]['id'], round(Bs['bloecke'][j]['P'].representative_point().x), round(Bs['bloecke'][j]['P'].representative_point().y), round(iou(Bs['bloecke'][j]['P'], A['bloecke'][i]['P']), 2) if i >= 0 else 0])
    fl = {k: [round(A[k].area / 1e4, 2), round(Bs[k].area / 1e4, 2)] for k in ('strassenraum', 'wasser', 'bahn', 'gruen')}
    fl['bloecke'] = [round(sum(b['P'].area for b in A['bloecke']) / 1e4, 2), round(sum(b['P'].area for b in Bs['bloecke']) / 1e4, 2)]
    return dict(info='ohne Grenze: jede Abweichung muss im Bauzettel erklärt sein', bloecke_dieser=len(A['bloecke']), bloecke_vergleich=len(Bs['bloecke']),
                nicht_1zu1_dieser=len(nicht_a), nicht_1zu1_vergleich=len(nicht_b), liste_dieser=nicht_a[:40], liste_vergleich=nicht_b[:40], flaechen_ha_dieser_vergleich=fl)

if __name__ == '__main__':
    a = sys.argv[1:]
    nur_ = a[a.index('--nur') + 1] if '--nur' in a else None
    St = stand_a() if '--stand-a' in a else lade([x for x in a if x.endswith('.json') and not x.startswith('--') and x != nur_][0])
    if '--nur' in a:                                                            # nur die geteilten Blöcke eines Probe-Stands (ergänzt Auftrag 2158)
        Pr = lade(a[a.index('--nur') + 1]); ids_ = {g['block'] for g in Pr['grundstuecke']}
        Z_ = _union([b['P'] for b in Pr['bloecke'] if b['id'] in ids_]); shapely.prepare(Z_)
        St['grundstuecke'] = [g for g in St['grundstuecke'] if not g['P'].is_empty and Z_.contains(g['P'].representative_point())]
        bl_ = {g['block'] for g in St['grundstuecke']}; St['bloecke'] = [b for b in St['bloecke'] if b['id'] in bl_]
        Zb = Z_.buffer(.5); St['linien'] = [l for l in St['linien'] if Zb.contains(Point(l[0], l[1])) and Zb.contains(Point(l[2], l[3]))]; St['probe'] = True; St['name'] += ' (nur Blöcke von %s)' % a[a.index('--nur') + 1]
    if '--gegenprobe' in a: E0 = pruefe(St); ids = verfaelsche(St)
    E = pruefe(St, bildstellen='--bildstellen' in a)
    if '--gegen' in a: E['P11'] = zuordnung(St, stand_a() if a[a.index('--gegen') + 1] == 'stand-a' else lade(a[a.index('--gegen') + 1]))
    ok = {k: bool(f(E[k])) for k, f in GRENZEN.items() if k in E}
    erg = dict(stand=St['name'], **E, grenzen_eingehalten=ok)
    if '--gegenprobe' in a:
        # nur die Werte mit Grenze vergleichen (Auftrag 2253, zweiter Prüfer L2b Befund 16: vorher schlug P12 über die gezählte Zahl der Grundstücke immer an)
        schlaegt = {k: any(E[k][kk] != E0[k][kk] for kk in GRENZ_WERTE[k]) for k in ('P2', 'P3', 'P4', 'P5', 'P6', 'P10', 'P12', 'P13', 'P14', 'P15')}
        erg['gegenprobe'] = dict(verfaelscht=ids, schlaegt_an=schlaegt)
        St_ = stand_a() if '--stand-a' in a else lade([x for x in a if x.endswith('.json') and not x.startswith('--') and x != nur_][0])
        af = arten_faelle(St_) if any(g.get('art') for g in St_['grundstuecke']) else {}
        erg['gegenprobe']['arten'] = af
        for k_, v_ in af.items():
            if v_ != 'nicht anwendbar': schlaegt['art_' + k_] = v_[4]
    if '--bildstellen' in a:
        erg['bildstellen_teilung_angeschlagen'] = all(E['P10']['bildstellen'][k]['kurze'] + E['P10']['bildstellen'][k]['spitz'] > 0 for k in GEGEN_BILD)
    txt = json.dumps(erg, ensure_ascii=False, indent=1, default=str); print(txt)
    if '--json' in a: open(a[a.index('--json') + 1], 'w').write(txt)
    if '--gegenprobe' in a:
        print('GEGENPROBE: ' + ('ok – alle schlagen an' if all(erg['gegenprobe']['schlaegt_an'].values()) else 'FEHLER – ' + str(erg['gegenprobe']['schlaegt_an'])))
        sys.exit(0 if all(erg['gegenprobe']['schlaegt_an'].values()) else 1)
    print('ERGEBNIS: ' + ('ok' if all(ok.values()) else 'nicht eingehalten: ' + ', '.join(k for k, v in ok.items() if not v)))
    sys.exit(0 if all(ok.values()) or '--stand-a' in a else 1)
