# Vorbild: SB7, SB8, SB8b, SB12 – Prüfung der Häuser (Lieferung B, bauzettel-haeuser-b.md), vor der Häuser-Regel geschrieben (Auftrag 2026-11-17-1858).
"""Prüft eine Häuser-Datei (haeuser.py) gegen die Grundstücke eines Stands.

Aufruf: python3 tools/karte3/pruef_haeuser.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--hoehe art/karte3/l3/hoehe.npy] [--gegenprobe]
  H1  jeder Körper liegt ganz auf seinem Grundstück (höchstens 0,05 m² außerhalb)
  H2  Körper verschiedener Häuser überlappen nicht (über 0,05 m²)
  H3  jedes Haus hat eine Tür an seiner Wand; im Blockrand (Nutzung 30, 31, 32) höchstens 0,5 m vom Straßenraum, sonst höchstens 12 m (Vorgarten), Platte 100 m (Wohnwege fehlen noch)
  H4  Fußboden an der Tür höchstens 0,15 m über oder unter dem Gelände dort, sonst muss das Haus „stufe“ tragen
  H5  Geschosse und Höhe je Nutzung im Bereich (bauzettel-haeuser-b.md, architektur.md Abschnitt 1)
  H6  nur gemeldet: Anteil der Straßenfront mit Haus und Anteil leerer Grundstücke in 30, 31, 32 (Ziel 75 % und 2–6 %, erst in der ganzen Stadt aussagekräftig)
  H7  Blockrand: die Wand an der Straße liegt auf der Grundstückslinie (mindestens 90 % der Front des Grundstücks, auf 0,1 m)
  H8  Durchfahrt frei: im Kasten durch das Haus hindurch steht kein Körper unter der Höhe der Durchfahrt (3,6 m, Durchgang 2,4 m)
  H9  auf Hof-Grundstücken steht kein Haus
  H10 Ersatz-Grundstücke (Bahnhofsviertel: Probe-Teilung als Blockrand, Antwort 19:33): jedes liegt an der Straße
  H11 Platzhalter liegen ganz auf ihrer Sonderfläche
  H12 Zugang (Probe 2, Meldung 19:33 Bild 2): jede freie Fläche ab 60 m² im Inneren eines Blockrand-Blocks (30, 31, 32, 34) berührt den Straßenraum mit
      mindestens 2,5 m (Altstadt 1,2 m: Durchgang 1,5 m, Entscheidung 20:32) – über einen Hof an der Straße, ein Hoftor, eine Baulücke oder eine Durchfahrt (Erdgeschoss offen)
  H13 Haustiefe im Blockrand: mindestens 8 m, außer das Grundstück ist flacher und ganz bebaut (zweiter Prüfer 1.2)
  H14 Dach (seit Runde 6 auch: ein Körper mit Satteldach hat genau vier Punkte oder ein Dach-Viereck dachp darin (mindestens 80 % der Fläche), weil der Motor das Dach nur auf vier Punkten baut): viereckiges Eckhaus hat ein Satteldach mit First längs der Straße (traufständig, SB7); giebelständig nur bis 11,5 m Front (SB6: Altstadt 6–11 m)
  H15 Seitenflügel mindestens 4,9 m vor der Rückgrenze (Grenzstücke, die nicht Front sind und etwa parallel zur Front laufen), höchstens halbe Frontbreite
  H16 kein Resthof unter 5 m (Okay 19:41): jede freie Teilfläche eines bebauten Grundstücks über 2 m² hat eine Stelle mit 4,9 m Breite
  Runde 3 (Auftrag 2026-11-17-2044, geschrieben vor der Regel; Plan im Bauzettel, Entscheidungen 20:06, 20:17, 20:32):
  H17 Platte: je Hof genau vier Riegel, Ecklücken zwischen benachbarten Riegeln 6–10 m (fast geschlossen), Riegel verschiedener Höfe mindestens 20 m auseinander;
      Hochhäuser in Gruppen von 3–5 (SB8), untereinander mindestens 20 m, alle im 70-m-Streifen des Blocks zur Endstelle (eigene Wahl), das mit 18 Geschossen am nächsten
  H18 Haustiefe im Blockrand höchstens 16,3 m ab der Front (Seitenflügel ausgenommen; 20:06 „kein Haus tiefer als 16 m“)
  H19 jeder Blockrand-Block behält einen Hof: freie Fläche ab 50 m², die an einer Stelle 6 m breit ist (20:06)
  H20 Eckhaus ab 200 m² mit zwei Fronten ab je 12 m: zwei Flügel mit eigenem Körper; ein viereckiger Flügel hat ein Satteldach längs seiner eigenen Front; kein Flügel über 450 m² (Eckhäuser in einem Körper über 450 m² werden nur gemeldet)
  H21 Einfahrt: automatische Durchfahrt außerhalb der Altstadt 3,5 m breit, an der Hausseite (höchstens 0,6 m von der Seitengrenze; ein Keil bis 0,6 m an schräger Grenze zählt nicht, Nacht 18.11.); Altstadt 1,5 m (Durchgang);
      Durchfahrt von Hand außerhalb der Altstadt 3,5 m, in der Altstadt 2,5 m (Quellen: verbindungen-karte3-haeuser.md Abschnitt 4)
  H22 Felder je Haus: wohnungen, bewohner, arbeitsplaetze, stellplaetze als Zahl ≥ 0; Wohnhaus (30–35) mit mindestens einer Wohnung; Summen je Gebiet werden gemeldet
  H23 Durchfahrt von Hand: liegt in einem Durchfahrt-Kasten oder ist ein Hoftor (kein Erdgeschoss-Körper näher als die halbe Breite)
  H24 Einfahrt für Autos je Block außerhalb der Altstadt (31, 32, 34): ein 3,4 m breites Auto kommt von der Straße in den größten Hof (Entscheidung 20:32, Gründerzeit)
  Runde 4 (Auftrag 2026-11-17-2127, Lücken des zweiten Prüfers): H19 zählt nur Fläche, die 4 m von der Straße liegt; H20 jeder Dachkörper eines Eckhauses ist ein
      Viereck mit Satteldach längs der eigenen Front, flache Zwickel höchstens 50 % (eigene Wahl); zwei Flügel Pflicht ab zwei Fronten von je 16 m; H21 misst Breite, Höhe (Durchgang 2,4 m), Lage und Erdgeschoss-Reste selbst;
      H17 Parkplätze der Platte an der Straße, 3 m von der Hauswand, mindestens 0,2 je Bewohner; H24 Hof schmaler als ein Auto ist ein Fehler
  Runde 5 (Auftrag 2026-11-17-2146, eigene Entscheidung nach den Quellen, „Ich verlasse mich auf deine Recherche“): H20 jeder Dachkörper eines Eckhauses liegt mit
      mindestens 80 % seiner Länge an der Front, ist mindestens 5 m lang und 4,5 m tief, zusammen decken die Dächer 70 % der Front, Zwickel höchstens 40 %; H17 Parkplätze als Taschen
      (16 m breit: Fahrgasse und zwei Reihen) mit Zufahrt an der Straße, mindestens 0,25 Plätze je Wohnung; H21 Höhe: Durchgang 2,4 m, alte Einfahrt 2,8 m, sonst Erdgeschoss-Höhe
  Runde 6 (Auftrag 2026-11-17-2210, Bauzettel Gehrungs-Streifen, Okay „Los“): H20 kein flacher Körper eines Eckhauses liegt über 0,5 m an der Straße, die Dachstücke eines
      Hauses sind gleich tief (± 1 m, Probe 7: Giebelseite und Gehrung verschieben bis 1 m), kein Dachstück über 28 m (Probe 7, eigene Wahl: Teilung bei 24 m plus Gehrung), nur die Traufseite zählt als Front unter Dach; H17 Tasche höchstens 50 m lang, jede Haustür der Platte
      höchstens 60 m von einer Tasche; H21 kein offener Schlitz über 1 m² neben der Durchfahrt
  H25 (Auftrag 2026-11-17-2235): eine Dachterrasse grenzt auf mindestens 1,5 m an das Haus terrasse_fuer und liegt 2,5–4 m unter dessen Traufe (oder auf Traufhöhe eines Nachbarn mit Satteldach: Zugang aus dem Dachgeschoss), ohne Satteldach;
      Terrassen dürfen an der Straße liegen und zählen als gelöste Front (H20)
  H26 (Auftrag 2026-11-17-2350, Häuser mit Läden): jeder Laden aus laeden.json (Datei in haeuser.json: laeden_datei) sitzt in einem Haus auf seinem Grundstück
      (Feld laden am Haus; im Bahnhofsviertel das Teil-Grundstück an der Stelle des Ladens) oder hat einen eigenen Körper (teil ladenbau) mit seinem Grundriss;
      kein Wohnhaus steht auf dem Grundstück eines eigenen Baus; Höhe der eigenen Bauten im Bereich LADEN_H; Werkstatt, Lager im Hof als Hofbau (teil hofbau, 1 Geschoss)
  Stadt v2 (Auftrag 2026-11-18-0029): H25 Terrasse höchstens 60 m², nie das ganze Haus, nie auf Speicher oder Halle; H18 Speicher (38) 16–26,5 m tief, wo das Grundstück es hergibt; H20 lässt Flachdach-Teile in voller Höhe (flachdach, früher zu große Terrasse) an der Straße zu; H24 Auto braucht 3,4 m statt 3,6 m
  Nacht 18.11. (Auftrag 2026-11-18-0048, nach zweitem Prüfer 01:40): H20 unverändert streng; H21 lässt nur einen Keil bis 0,6 m neben der Durchfahrt zu
  H6 ist ab 100 Blockrand-Grundstücken ein Fehler: Front bebaut unter 75 % oder leer nicht in 1,5–6,5 %.
Rückgabewert 1 bei Befund in H1–H5, H7–H24. Die Gegenprobe verfälscht je Prüfung ein Haus und verlangt, dass die Prüfung anschlägt."""
import json, sys, copy, math, numpy as np, shapely, shapely.ops, shapely.affinity
from shapely.affinity import translate as _tr
def affinity_translate(q, dx, dy): return _tr(q, dx, dy)
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box

BEREICH = {30: (3, 4, 10.5, 16), 31: (4, 5, 14.5, 19.5), 32: (3, 5, 11, 19.5), 33: (1, 2, 3.2, 8), 34: (4, 5, 11.5, 16), 35: (5, 18, 13.5, 51), 36: (1, 2, 5, 10), 37: (1, 1, 7, 13), 38: (5, 7, 18, 27), 39: (1, 6, 4, 25)}
BLOCKRAND = (30, 31, 32, 34)
EG_H = {30: 4.2, 31: 4.2, 32: 4.2, 34: 3.3}
TERRASSE_MAX = 60.0; SPEICHER_TIEFE = (16.0, 26.5)
LADEN_H = {'bude': (2.4, 3.0), 'flachbau': (3.5, 7.0), 'halle': (5.0, 10.0), 'dach': (4.0, 6.0), 'hinterhaus': (5.0, 9.0), 'schale': (4.0, 9.0), 'baracke': (2.4, 4.0), 'container': (2.4, 3.2)}
OHNE_WOHNEN = ('platzhalter', 'ladenbau', 'hofbau')
PLATTE_STOCK = {'riegel': (5, 6), 'hochhaus': (10, 11, 18)}
TIEFE_MAX = 16.3; HOF_MIN = 50.0; HOF_BREIT = 6.0; FLUEGEL_MAX = 450.0
FELDER = ('wohnungen', 'bewohner', 'arbeitsplaetze', 'stellplaetze')

def _richtung(a, b):
    L_ = math.dist(a, b); return ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_)

def _fronten(fr, mind=8.0):
    """Straßenfronten eines Grundstücks nach Richtung zusammengefasst (Knick ab 35°): [(länge, richtung, linie)]."""
    seg = sorted(_segs(fr), key=lambda ab: -math.dist(*ab)); grp = []
    for a, b in seg:
        d = _richtung(a, b)
        for g in grp:
            if abs(g[1][0] * d[0] + g[1][1] * d[1]) > math.cos(math.radians(35)): g[0] += math.dist(a, b); g[2].append(LineString([a, b])); break
        else: grp.append([math.dist(a, b), d, [LineString([a, b])]])
    return [(g[0], g[1], shapely.union_all(g[2])) for g in grp if g[0] >= mind]

def flach_poly(G_): return [y for x in shapely.get_parts(G_) for y in (flach_poly(x) if x.geom_type in ('MultiPolygon', 'GeometryCollection') else [x]) if y.geom_type == 'Polygon']

def tiefe(Q, front, schritt=1.0):
    """Größter Abstand eines Punkts der Fläche zur Front (Rand fein abgetastet und ein Raster im Inneren; an Ecken liegt der tiefste Punkt oft innen)."""
    if Q.is_empty: return 0.0
    pts = [Point(c) for q in flach_poly(Q) for r in flach_poly(q.segmentize(0.5)) for c in r.exterior.coords]
    x0, y0, x1, y1 = Q.bounds; shapely.prepare(Q)
    pts += [p for p in (Point(x, y) for x in np.arange(x0, x1, schritt) for y in np.arange(y0, y1, schritt)) if Q.contains(p)]
    return max(front.distance(p) for p in pts) if pts else 0.0

def streif_radius(Pg, T):
    """Halbe Mindestbreite eines Hofs: 2,45 m; auf Grundstücken schmaler als 5 m die halbe Grundstücksbreite (dort ist jeder Hof so schmal wie das Grundstück)."""
    return max(0.5, min(2.45, Pg.area / max(T, 1) / 2 - 0.15))

def autozugang(Bp, eg, SR, halb=1.6):        # Stadt v2: Pkw rund 1,7–2,0 m breit; 3,4 m freie Breite reichen (vorher 3,6 m – damit schlug jede 3,5-m-Einfahrt fehl)
    """Kommt ein Auto (freie Breite 3,2 m plus 0,2 m Spiel) von der Straße in den größten Hof des Blocks? Freie Fläche (Block ohne Erdgeschoss-Körper) plus Straße davor,
    um die halbe Breite geschrumpft: der Hof muss im selben Stück liegen wie die Straße."""
    frei = Bp.difference(shapely.union_all(eg).buffer(0.05)) if eg else Bp
    hof = max(getattr(frei, 'geoms', [frei]), key=lambda q: q.area, default=None)
    if hof is None or hof.is_empty or hof.area < 50: return True                  # kein Hof: H19 meldet das
    if hof.buffer(-halb).is_empty: return False                                   # Hof schmaler als ein Auto (Prüfer 26)
    strasse = SR.intersection(Bp.buffer(12)).difference(Bp)
    Z = frei.union(strasse).buffer(0.1).buffer(-halb - 0.1)
    kern = hof.buffer(-halb)
    for q in getattr(Z, 'geoms', [Z]):
        if q.intersects(kern) and q.intersects(strasse.buffer(-halb)): return True
    return False

def _lg(G_): return 0.0 if G_ is None or G_.is_empty else G_.length

def _breite(Q):
    c = list(Q.exterior.coords); return min(math.dist(c[i], c[i + 1]) for i in range(len(c) - 1))

def _front(P, SR, art):
    fr = P.boundary.intersection(SR)
    if art == 'durch':
        fs = [l for l in getattr(shapely.ops.linemerge(fr) if fr.geom_type == 'MultiLineString' else fr, 'geoms', [fr]) if l.geom_type == 'LineString']
        if fs: fr = max(fs, key=lambda l: l.length)
    return fr

def _ko(P): return [c for q in getattr(P, 'geoms', [P]) if q.geom_type == 'Polygon' for c in q.exterior.coords]

def _segs(L):
    for l in getattr(L, 'geoms', [L]):
        if l.geom_type == 'LineString':
            c = list(l.coords)
            for a, b in zip(c, c[1:]):
                if a != b: yield a, b

def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))

def pruefe(H, D, Z, M=3.0, h6_min=100, L=None):
    SR = mp(D['strassenraum']).buffer(0.3); shapely.prepare(SR)
    SRF = shapely.union_all([SR] + [mp(b['p']).buffer(0.3) for b in D['bloecke'] if b.get('platz') == 'Bahnhofsvorplatz']); shapely.prepare(SRF)   # Front an Straße oder Bahnhofsvorplatz (Fragerunde 18.11., 20:36) – für H3, H10, H18 wie in haeuser.py
    G = {g['id']: g for g in D['grundstuecke']}; GP = {i: mp(g['p']) for i, g in G.items()}
    for r in H.get('ersatz_grund', []): GP[r['id']] = mp(r['p']); G[r['id']] = dict(id=r['id'], nutzung=r['nutzung'], art=r['art'], block=r['block'])
    ersetzt = {r['block'] for r in H.get('ersatz_grund', [])}
    for i in [i for i, g in G.items() if g['block'] in ersetzt and i < 900000]: del G[i]      # Bahnhofsviertel: die Probe-Teilung ersetzt das eine Grundstück je Block
    K = H['koerper']; P = [shapely.make_valid(Polygon(k['p'])) for k in K]
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    E = {k: [] for k in ('H1', 'H2', 'H3', 'H4', 'H5', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16', 'H17', 'H18', 'H19', 'H20', 'H21', 'H22', 'H23', 'H24', 'H25', 'H26')}
    haeuser = {}; summen = {}; gross = []
    for i, k in enumerate(K):
        haeuser.setdefault(k['haus'], []).append(i)
        if k['teil'] == 'ladenbau' and k['grund'] is None: continue                          # eigener Bau auf Fläche, Platz oder Gehweg (H26 prüft)
        g = GP.get(k['grund'])
        if g is None: E['H1'].append((k['haus'], 'ohne Grundstück')); continue
        if P[i].difference(g.buffer(0.02)).area > 0.05: E['H1' if k['teil'] != 'platzhalter' else 'H11'].append((k['haus'], round(P[i].difference(g).area, 2)))
        if G[k['grund']]['art'] == 'hof' and k['teil'] not in ('hofbau', 'ladenbau'): E['H9'].append(k['haus'])
    tree = shapely.STRtree(P)
    for i, j in zip(*tree.query(P, predicate='intersects')):
        if i < j and K[i]['haus'] != K[j]['haus'] and P[i].intersection(P[j]).area > 0.05: E['H2'].append((K[i]['haus'], K[j]['haus']))
    front_ges = front_haus = 0.0; leer = 0; bebaut_ids = {K[ii[0]]['grund'] for ii in haeuser.values()}
    for hid, ii in haeuser.items():
        k = K[ii[0]]; n = k['nutzung']; U = shapely.union_all([P[i] for i in ii])
        if k['teil'] in OHNE_WOHNEN: continue
        for i in ii:                                                                        # der Motor baut das Dach nur auf genau vier Punkten (Prüfer Probe 6)
            if K[i].get('f') and len(K[i]['p']) != 4:
                dp = K[i].get('dachp')
                if not dp or len(dp) != 4 or Polygon(dp).difference(P[i].buffer(0.03)).area > 0.05 or Polygon(dp).area < 0.8 * P[i].area: E['H14'].append((hid, 'Dach ohne Viereck (dachp)'))
        if any(not isinstance(k.get(f), (int, float)) or k.get(f) < 0 for f in FELDER) or (n in (30, 31, 32, 33, 34, 35) and not k.get('wohnungen')): E['H22'].append((hid, 'Felder fehlen'))
        else:
            sm = summen.setdefault(k.get('viertel') or str(n), dict.fromkeys(FELDER, 0))
            for f in FELDER: sm[f] += k[f]
        t = k.get('tuer')
        if not t or U.boundary.distance(Point(t)) > 0.3: E['H3'].append((hid, 'keine Tür an der Wand'))
        elif SRF.distance(Point(t)) > (0.5 if n in BLOCKRAND else 100 if n == 35 else 12): E['H3'].append((hid, round(SRF.distance(Point(t)), 1)))   # Platte: Wohnwege stehen noch nicht in den Daten
        if t:
            eg = min(K[i]['unten'] for i in ii)
            if abs(eg - hoehe(*t)) > 0.15 and not k.get('stufe'): E['H4'].append((hid, round(eg - hoehe(*t), 2)))
        lo, hi, a, b = BEREICH[n]
        if all(K[i]['teil'] == 'terrasse' for i in ii): lo -= 1; a -= 3.7                     # ganz Terrasse: ein Geschoss unter dem Nachbarn (22:35)
        st = max(K[i]['stock'] for i in ii); ho = max(K[i]['oben'] for i in ii) - min(K[i]['unten'] for i in ii)
        if not (lo <= st <= hi and a <= ho <= b) or (n == 35 and st not in PLATTE_STOCK.get(k['teil'], (st,))) or any(K[i]['stock'] < 1 for i in ii): E['H5'].append((hid, st, round(ho, 1)))
        if n == 38 and G[k['grund']]['art'] != 'hof':                                       # Speicher (Stadt v2): tiefer als Wohnhäuser, bis 26 m (eigene Wahl)
            Pg = GP[k['grund']]; fr8 = _front(Pg, SR, G[k['grund']]['art'])
            if fr8.length > 2:
                T8 = tiefe(Pg, fr8); tH8 = tiefe(shapely.union_all([P[i] for i in ii]), fr8)
                if tH8 > SPEICHER_TIEFE[1] or (tH8 < SPEICHER_TIEFE[0] and T8 > SPEICHER_TIEFE[0] + 5.5): E['H18'].append((hid, 'Speicher %.1f m tief (Grundstück %.1f m)' % (tH8, T8)))
        if n in BLOCKRAND:
            Pg = GP[k['grund']]; art = G[k['grund']]['art']; fr = _front(Pg, SRF, art)     # von Straße zu Straße: nur die längere Front trägt das Haus
            if fr.length > 2:
                Hk = shapely.union_all([P[i] for i in ii if K[i]['teil'] in ('vorder', 'og', 'zwickel', 'terrasse')]); T = tiefe(Pg, fr)
                voll = Hk.area >= 0.97 * Pg.area; tH = tiefe(Hk, fr); rr = streif_radius(Pg, T)
                if tH < 7.9 and not (voll and T < 8.5): E['H13'].append((hid, round(tH, 1), round(T, 1)))
                if tH > TIEFE_MAX: E['H18'].append((hid, round(tH, 1)))
                if art == 'eck':
                    fs = _fronten(fr); dach_k = [i for i in ii if K[i]['teil'] in ('vorder', 'og')]; nutz_eck = n
                    for i in dach_k:
                        if K[i].get('fluegel') and P[i].area > FLUEGEL_MAX: E['H20'].append((hid, 'Flügel %d m²' % P[i].area))
                        if not K[i].get('fluegel') and P[i].area > FLUEGEL_MAX: gross.append((hid, round(P[i].area)))
                    tiefen = []; gedeckt = 0.0                                            # Runde 5 (Auftrag 2026-11-17-2146): Dach von der Frontlinie aus
                    for i in dach_k:
                        Q = P[i]
                        if fr.length < 6: continue                                           # Eckgrundstück fast ohne Front: wie ein Reihenhaus (Nicht-Viereck flach)
                        Qd = Polygon(K[i]['dachp']) if K[i].get('dachp') and len(K[i]['dachp']) == 4 else Q      # Dach-Viereck auf den Wänden (Probe 6); gemessen wird an den Wänden
                        if Qd.geom_type != 'Polygon' or len(Qd.simplify(0.3).exterior.coords) - 1 != 4 or not K[i].get('f'): E['H20'].append((hid, 'Körper ohne Viereck-Dach')); continue
                        f_ = K[i]['fr']; qn = (-f_[1], f_[0]); pa = [x * f_[0] + y * f_[1] for x, y in _ko(Q)]; pq = [x * qn[0] + y * qn[1] for x, y in _ko(Q)]
                        lang, quer_ = max(pa) - min(pa), max(pq) - min(pq); tiefen.append(quer_)
                        an = sum(math.dist(*ab) for ab in _segs(fr.intersection(Q.buffer(0.3))) if abs(_richtung(*ab)[0] * f_[0] + _richtung(*ab)[1] * f_[1]) > 0.9); gedeckt += an   # nur die Traufseite zählt (Prüfer 19)
                        if lang > 28.0: E['H20'].append((hid, 'Dachstück %.1f m lang' % lang))
                        if K[i]['teil'] == 'vorder' and an < 0.8 * lang: E['H20'].append((hid, 'Dach nicht an der Front (%.1f von %.1f m)' % (an, lang)))
                        if lang < 4.9 or quer_ < 4.4: E['H20'].append((hid, 'Dach-Viereck %.1f × %.1f m' % (lang, quer_)))
                        if lang < quer_ / 2 and nutz_eck != 30: E['H20'].append((hid, 'First quer zur langen Seite'))
                    for i in ii:                                                          # Runde 6: kein flacher Körper an der Straße (über 1,5 m; kleine Eckfasen bleiben)
                        if (K[i]['teil'] == 'zwickel' or (K[i]['teil'] == 'vorder' and not K[i].get('f'))) and not K[i].get('flachdach') and fr.length >= 6 and fr.intersection(P[i].buffer(0.2)).length > 0.5: E['H20'].append((hid, 'Zwickel %.1f m an der Straße' % fr.intersection(P[i].buffer(0.2)).length))
                    if tiefen and max(tiefen) - min(tiefen) > 1.05 and min(tiefen) > 0: E['H20'].append((hid, 'Dachtiefen %.1f bis %.1f m' % (min(tiefen), max(tiefen))))
                    mitdach = [P[i] for i in dach_k if K[i].get('f')] + [P[i] for i in ii if K[i]['teil'] == 'terrasse' or K[i].get('flachdach')]   # Terrasse zählt als gelöste Front (22:35)                     # Giebelseite an einer kurzen Seitenfront ist auch Hausfront (Prüfer Probe 6, Frage 1)
                    gedeckt = fr.intersection(shapely.union_all(mitdach).buffer(0.3)).length if mitdach else 0.0
                    if fr.length >= 6 and gedeckt < 0.7 * fr.length: E['H20'].append((hid, 'Front nur zu %d %% unter Dach' % (100 * gedeckt / fr.length)))
                    zw = sum(P[i].area for i in ii if K[i]['teil'] == 'zwickel' and not K[i].get('flachdach'))
                    if zw > 0.5 * Hk.area: E['H20'].append((hid, 'Zwickel %d %%' % (100 * zw / Hk.area)))   # Runde 6: flacher Teil hinter dem Band zum Hof; Grenze 50 % (eigene Wahl)
                frei = Pg.difference(U.buffer(0.05))
                for q in getattr(frei, 'geoms', [frei]):
                    if q.area > 2 and q.buffer(-rr).is_empty: E['H16'].append((hid, round(q.area, 1))); break
                    st_ = q.difference(q.buffer(-rr, join_style=2).buffer(rr, join_style=2))      # Streifen an einem breiteren Hof (zweiter Prüfer 2)
                    if any(x.area > 8 for x in getattr(st_, 'geoms', [st_])): E['H16'].append((hid, 'Streifen %.1f m²' % max(x.area for x in getattr(st_, 'geoms', [st_])))); break
                seg = max(_segs(fr), key=lambda ab: (ab[0][0] - ab[1][0]) ** 2 + (ab[0][1] - ab[1][1]) ** 2, default=None); ko = K[next((i for i in ii if K[i]['teil'] in ('vorder', 'og')), ii[0])]
                if not any(K[i]['teil'] in ('vorder', 'og', 'terrasse') or K[i].get('flachdach') for i in ii): E['H20'].append((hid, 'Haus ohne Dachkörper'))   # ganz Terrasse ist erlaubt (22:35)
                if seg:
                    (ax, ay), (bx, by) = seg; L_ = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5; d = ((bx - ax) / L_, (by - ay) / L_)
                    viereck = Hk.geom_type == 'Polygon' and len(Hk.simplify(0.3).exterior.coords) - 1 == 4
                    quer = bool(ko.get('f')) and abs(ko['fr'][0] * d[0] + ko['fr'][1] * d[1]) < 0.3
                    if art == 'eck':                                                     # Eckhaus: Richtung der längsten Front als Gruppe (wie H20)
                        fg = sorted(_fronten(fr, mind=0), key=lambda f: -f[0])
                        if fg: d = fg[0][1]; quer = bool(ko.get('f')) and abs(ko['fr'][0] * d[0] + ko['fr'][1] * d[1]) < 0.3
                    if any(K[i].get('fluegel') for i in ii): pass                       # Flügel: Dach je Flügel prüft H20
                    elif art == 'eck' and viereck and (not ko.get('f') or quer): E['H14'].append((hid, 'Eckhaus ohne Dach längs der Straße'))
                    if quer and fr.length > 11.5 and not any(K[i].get('fluegel') for i in ii): E['H14'].append((hid, 'Giebel auf %.1f m Front' % fr.length))
                    hinten = [LineString(ab) for ab in _segs(Pg.boundary.difference(fr.buffer(1))) if abs((ab[1][0] - ab[0][0]) * d[0] + (ab[1][1] - ab[0][1]) * d[1]) > 0.7 * ((ab[1][0] - ab[0][0]) ** 2 + (ab[1][1] - ab[0][1]) ** 2) ** .5 and fr.distance(LineString(ab)) > 8]
                    for i in ii:
                        if K[i]['teil'] == 'fluegel':
                            if hinten and min(P[i].distance(h) for h in hinten) < 4.9: E['H15'].append((hid, round(min(P[i].distance(h) for h in hinten), 1)))
                            br = max(abs((x - ax) * d[0] + (y - ay) * d[1]) for x, y in _ko(P[i])) - min(abs((x - ax) * d[0] + (y - ay) * d[1]) for x, y in _ko(P[i]))
                            if br > fr.length / 2 + 0.3: E['H15'].append((hid, 'breiter als die halbe Front'))
            auf = fr.intersection(U.boundary.buffer(0.1)).length
            if fr.length > 2 and auf < 0.9 * (fr.length - 3.2 * len(k.get('durchfahrt', []))): E['H7'].append((hid, round(auf, 1), round(fr.length, 1)))
    for gid, g in G.items():
        if g['nutzung'] in BLOCKRAND and g['art'] != 'hof' and g['block'] in H['bloecke']:
            fl = _front(GP[gid], SR, g['art']).length; front_ges += fl
            if gid in bebaut_ids: front_haus += fl
            else: leer += 1
    if H.get('laeden_datei'):                                                               # H26: Läden in Häusern und eigene Bauten
        LD = json.load(open(H['laeden_datei'])); ers = {r['id']: r for r in H.get('ersatz_grund', [])}
        mit = {}
        for k in K:
            for lid in k.get('laeden') or ([k['laden']] if k.get('laden') else []): mit.setdefault(lid, []).append(k)
        for l in LD['laeden']:
            if l.get('block') not in H['bloecke'] and l['lage'] in ('haus', 'eigener_bau', 'flaeche', 'ladenzeile'): continue
            ks = mit.get(l['id'], [])
            if not ks: E['H26'].append((l['id'], l['art'], l['lage'], 'ohne Haus oder Bau')); continue
            if l['lage'] == 'ladenzeile':
                if min(P[K.index(k)].distance(Point(l['x'], l['y'])) for k in ks) > 25.5: E['H26'].append((l['id'], 'Ladenzeile weiter als 25 m vom Haus'))
            if l['lage'] == 'haus':
                g_ = ks[0]['grund']; pt = Point(l['x'], l['y'])
                if g_ not in GP or GP[g_].distance(pt) > 1.0: E['H26'].append((l['id'], 'Haus nicht auf dem Grundstück des Ladens'))
            if l['lage'] in ('eigener_bau', 'flaeche', 'flaeche_frei', 'frei'):
                for k in ks:
                    if k['teil'] != 'ladenbau': E['H26'].append((l['id'], 'eigener Bau als ' + k['teil']))
                    lo, hi = LADEN_H.get(k.get('bauart', ''), (2.4, 10)); hh = k['oben'] - k['unten']
                    if not lo - 0.05 <= hh <= hi + 0.05 and not k.get('schwebend'): E['H26'].append((l['id'], 'Höhe %.1f' % hh))
                if l['lage'] == 'eigener_bau':
                    wohn = [k for k in K if k['grund'] == l.get('grund') and k['teil'] not in OHNE_WOHNEN]
                    if wohn: E['H26'].append((l['id'], 'Wohnhaus auf dem Grundstück eines eigenen Baus'))
            if l['art'] in ('werkstatt', 'lager', 'schlosserei') and G.get(l.get('grund'), {}).get('art') == 'hof':
                if any(k['teil'] != 'hofbau' or k['stock'] != 1 for k in ks): E['H26'].append((l['id'], 'Werkstatt im Hof nicht als Hofbau'))
    for d in H.get('durchfahrten', []):                     # H8: Kasten quer durch das Haus
        q = Polygon(d['kasten'])
        for i in tree.query(q, predicate='intersects'):
            if K[i].get('k', 1) and K[i]['unten'] < d['z'] + d.get('hoehe', 3.6) - 0.05 and P[i].intersection(q).area > 0.3: E['H8'].append((d['block'], K[i]['haus'])); break
    BP = {b['id']: mp(b['p']) for b in D['bloecke']}                                     # H12: Zugang ins Blockinnere
    for bid in H['bloecke']:
        nb = next(b for b in D['bloecke'] if b['id'] == bid)['nutzung']
        if nb not in BLOCKRAND: continue
        eg = [P[i] for i, k in enumerate(K) if k['block'] == bid and k['teil'] != 'og']
        if not eg: continue
        frei = BP[bid].difference(shapely.union_all(eg).buffer(0.05))
        for q in getattr(frei, 'geoms', [frei]):
            if q.area >= 60 and q.boundary.intersection(SR).length < (1.2 if nb == 30 else 2.5): E['H12'].append((bid, round(q.area)))   # Altstadt: Durchgang 1,5 m (20:32)
        if nb != 30 and not autozugang(BP[bid], eg, SR): E['H24'].append(bid)
        alle = shapely.union_all([P[i] for i, k in enumerate(K) if k['block'] == bid])
        frei2 = BP[bid].difference(alle.buffer(0.05)).difference(SR.buffer(4))              # Hof liegt innen: 4 m von der Straße zählen nicht (Prüfer 25)
        if not any(q.area >= HOF_MIN and not q.buffer(-HOF_BREIT / 2).is_empty for q in getattr(frei2, 'geoms', [frei2])): E['H19'].append(bid)
    for d in H.get('durchfahrten', []):                                                    # H21: Breite und Lage der Einfahrt
        q = Polygon(d['kasten']); b = _breite(q); n = next(x for x in D['bloecke'] if x['id'] == d['block'])['nutzung']      # misst selbst (Prüfer 22)
        hand = any(q.buffer(0.3).contains(Point(d0['p'])) for d0 in D.get('durchfahrten', []) if d0['block'] == d['block'])
        soll = (2.5 if n == 30 else 3.5) if hand else (1.5 if n == 30 else 3.5); hs = 2.4 if soll == 1.5 else 2.8 if soll == 2.5 else min(3.6, EG_H.get(n, 3.6))      # Durchgang 2,4; alte Einfahrt 2,8; sonst Erdgeschoss-Höhe, höchstens 3,6
        if abs(b - soll) > 0.1: E['H21'].append((d['block'], d['haus'], 'Breite %.2f statt %.1f' % (b, soll)))
        if abs(d.get('hoehe', 3.6) - hs) > 0.05: E['H21'].append((d['block'], d['haus'], 'Höhe %.1f statt %.1f' % (d.get('hoehe', 3.6), hs)))
        ii = haeuser.get(d['haus'], []); eg_ = [P[i] for i in ii if K[i]['teil'] == 'eg']
        ogk = [P[i] for i in ii if K[i]['teil'] == 'og']                                     # Runde 6: kein offener Schlitz neben dem Kasten
        if ogk:
            offen = shapely.union_all(ogk).difference(shapely.union_all(eg_ + [k_.buffer(0.05) for k_ in [Polygon(x['kasten']) for x in H['durchfahrten'] if x['haus'] == d['haus']]]).buffer(0.02))
            if offen.area > 1.0: E['H21'].append((d['block'], d['haus'], 'offener Schlitz %.1f m²' % offen.area))
        if any(abs(K[i]['oben'] - K[i]['unten'] - EG_H.get(n, 0)) > 0.05 for i in ii if K[i]['teil'] == 'eg'): E['H21'].append((d['block'], d['haus'], 'Erdgeschoss neben der Durchfahrt nicht geschosshoch'))
        if not hand and ii:                                                                 # an der Hausseite: Kasten höchstens 0,6 m vom Ende des Hauses längs der Front
            U = shapely.union_all([P[i] for i in ii]); c = list(q.exterior.coords); e = max(((c[i], c[i + 1]) for i in range(4)), key=lambda ab: math.dist(*ab)); dl = _richtung(*e); dq = (-dl[1], dl[0])
            pr = lambda pts: [x * dq[0] + y * dq[1] for x, y in pts]; ku = pr(c); km = (min(ku) + max(ku)) / 2
            def _kurz(x):
                r = list(x.minimum_rotated_rectangle.exterior.coords); return min(math.dist(r[0], r[1]), math.dist(r[1], r[2]))
            seiten_ = {(sum(pr(_ko(x))) / len(_ko(x))) > km for x in eg_ if _kurz(x) > 0.6}      # Nacht 18.11. (zweiter Prüfer 01:40): Keil bis 0,6 m an schräger Grenze zählt nicht                       # Erdgeschoss-Körper nur auf einer Seite des Kastens = Kasten am Hausende
            if len(seiten_) > 1: E['H21'].append((d['block'], d['haus'], 'nicht an der Hausseite'))
    kaesten = [Polygon(d['kasten']) for d in H.get('durchfahrten', [])]                    # H23: Durchfahrten von Hand
    egk = [P[i] for i, k in enumerate(K) if k['teil'] in ('vorder', 'eg', 'fluegel', 'terrasse', 'zwickel') and k['unten'] < 3]
    egt = shapely.STRtree(egk) if egk else None
    for d0 in D.get('durchfahrten', []):
        if d0['block'] not in H['bloecke']: continue
        q = Point(d0['p'])
        if any(k_.buffer(0.3).contains(q) for k_ in kaesten): continue
        nah = [egk[i] for i in egt.query(q.buffer(d0.get('b', 3) / 2 - 0.1))] if egt else []
        if any(x.distance(q) < d0.get('b', 3) / 2 - 0.1 for x in nah): E['H23'].append((d0['block'], [round(v, 1) for v in d0['p']]))
    pl = [i for i, k in enumerate(K) if k['nutzung'] == 35]                                 # H17: Platte
    if pl:
        endstelle = Point(next(o['p'] for o in (L or json.load(open('art/karte3/lage.json')))['orte'] if 'Endstelle' in o['n']))
        hoefe = {}
        for i in pl:
            if K[i]['teil'] == 'riegel': hoefe.setdefault(K[i].get('hof'), []).append(i)
        for h, ii in hoefe.items():
            if h is None or len(ii) != 4: E['H17'].append((h, '%d Riegel statt 4' % len(ii))); continue
            for i in ii:
                nb = sorted(P[i].distance(P[j]) for j in ii if j != i)[:2]
                if not all(6 - 0.2 <= x <= 10 + 0.2 for x in nb): E['H17'].append((h, 'Ecklücken %s' % [round(x, 1) for x in nb]))
        ri = [i for i in pl if K[i]['teil'] == 'riegel']
        for a_ in ri:
            for b_ in ri:
                if a_ < b_ and K[a_].get('hof') != K[b_].get('hof') and K[a_]['block'] == K[b_]['block'] and P[a_].distance(P[b_]) < 20 - 0.2: E['H17'].append((K[a_]['hof'], K[b_]['hof'], 'Höfe %.1f m' % P[a_].distance(P[b_])))
        for bid in {K[i]['block'] for i in pl}:                                              # Parkplätze an der Straße, genug für 200 Autos je 1 000 Bewohner (21:27)
            pk = [f for f in H.get('flaechen', []) if f['art'] == 'parkplatz' and f['block'] == bid]; andere = [Polygon(f['p']) for f in H.get('flaechen', []) if f['block'] == bid]
            for f in pk:                                                                    # Runde 5: Taschen mit Zufahrt an der Straße, zwei Reihen an einer Fahrgasse (16 m)
                q = Polygon(f['p']); zf = f.get('zufahrt')
                if not zf or SR.distance(Point(zf)) > 1.5 or q.distance(Point(zf)) > 1.5: E['H17'].append((bid, 'Parkplatz ohne Zufahrt an der Straße'))
                if any(P[i].distance(q) < 2.9 for i in pl): E['H17'].append((bid, 'Parkplatz an der Hauswand'))
                if q.difference(BP[bid]).area > 0.5: E['H17'].append((bid, 'Parkplatz außerhalb des Blocks'))
                if sum(q.intersection(x).area for x in andere) > q.area + 0.5: E['H17'].append((bid, 'Parkplatz überlappt eine andere Fläche'))
                if f.get('plaetze', 0) > q.area / 20 + 1 or not 15 <= _breite(q.minimum_rotated_rectangle) <= 17: E['H17'].append((bid, 'Parkplatz: %d Plätze auf %d m², %.1f m breit' % (f.get('plaetze', 0), q.area, _breite(q.minimum_rotated_rectangle))))
            for f in pk:
                if max(math.dist(a_, b_) for a_, b_ in zip(list(Polygon(f['p']).minimum_rotated_rectangle.exterior.coords), list(Polygon(f['p']).minimum_rotated_rectangle.exterior.coords)[1:])) > 51: E['H17'].append((bid, 'Tasche länger als 50 m'))
            for i in pl:                                                                    # Runde 6: jede Haustür höchstens 60 m von einer Tasche
                if K[i]['block'] == bid and K[i].get('tuer') and pk and min(Polygon(f['p']).distance(Point(K[i]['tuer'])) for f in pk) > 60: E['H17'].append((bid, K[i]['haus'], 'Tür %.0f m von der nächsten Tasche' % min(Polygon(f['p']).distance(Point(K[i]['tuer'])) for f in pk)))
            wo = sum(K[i].get('wohnungen', 0) for i in {min(j for j in pl if K[j]['haus'] == K[i]['haus']) for i in pl if K[i]['block'] == bid})
            if sum(f.get('plaetze', 0) for f in pk) < 0.25 * wo: E['H17'].append((bid, '%d Parkplätze für %d Wohnungen' % (sum(f.get('plaetze', 0) for f in pk), wo)))
        gruppen = {}
        for i in pl:
            if K[i]['teil'] == 'hochhaus': gruppen.setdefault(K[i]['block'], []).append(i)
        for bid, ii in gruppen.items():
            if not 3 <= len(ii) <= 5: E['H17'].append((bid, '%d Hochhäuser' % len(ii)))
            for a_ in ii:
                for b_ in ii:
                    if a_ < b_ and P[a_].distance(P[b_]) < 20 - 0.2: E['H17'].append((bid, 'Hochhäuser %.1f m' % P[a_].distance(P[b_])))
            db = BP[bid].distance(endstelle)
            for i in ii:
                if P[i].distance(endstelle) > db + 70: E['H17'].append((bid, K[i]['haus'], 'Hochhaus %.0f m von der Endstelle' % P[i].distance(endstelle)))
            hoch = max(ii, key=lambda i: K[i]['stock'])
            if K[hoch]['stock'] != 18 or P[hoch].distance(endstelle) > min(P[i].distance(endstelle) for i in ii) + 0.5: E['H17'].append((bid, 'Hochhaus mit 18 nicht am nächsten zur Endstelle'))
    SR_VP = shapely.union_all([SR] + [mp(b['p']) for b in D['bloecke'] if b.get('platz') == 'Bahnhofsvorplatz'])
    hof = {h['block']: Polygon(h['p']) if isinstance(h['p'][0][0], (int, float)) else mp(h['p']) for h in H.get('riegel_hof', [])}
    for r in H.get('ersatz_grund', []):
        if r['art'] != 'hof' and GP[r['id']].boundary.intersection(SR_VP).length < 2: E['H10'].append((r['id'], 'Grundstück ohne Front'))   # Front an Straße oder Bahnhofsvorplatz (Fragerunde 18.11., 20:36)
    for b, h in hof.items():
        if h.boundary.intersection(SR).length < 3: E['H10'].append((b, 'Hof ohne Zugang'))
    n_gr = sum(1 for g in G.values() if g['nutzung'] in BLOCKRAND and g['art'] != 'hof' and g['block'] in H['bloecke'])
    if n_gr >= h6_min and (front_haus / front_ges < 0.75 or not 0.015 <= leer / n_gr <= 0.065): E['H6f'] = [(round(100 * front_haus / front_ges), round(100 * leer / n_gr, 1))]
    tr = [i for i, k in enumerate(K) if k['teil'] == 'terrasse']                            # H25: Terrasse für die Wohnungen am Nebenhaus (22:35)
    for i in tr:
        nb = [j for j in tree.query(P[i].buffer(0.2)) if j != i and K[j]['haus'] == K[i].get('terrasse_fuer') and _lg(P[i].buffer(0.2).intersection(P[j].boundary)) >= 1.5]
        if K[i].get('terrasse_fuer') == K[i]['haus']: continue                              # Dachterrasse des eigenen Hauses (kein Nachbar)
        if K[i].get('terrasse_ueber') and K[i].get('terrasse_fuer'):                         # Teil einer größeren Terrasse: grenzt an eine Terrasse gleicher Höhe, die am Nachbarn liegt
            if any(K[j]['teil'] == 'terrasse' and abs(K[j]['oben'] - K[i]['oben']) < 0.05 and K[j].get('terrasse_fuer') == K[i]['terrasse_fuer'] and _lg(P[i].buffer(0.2).intersection(P[j].boundary)) >= 1.5 for j in tree.query(P[i].buffer(0.2)) if j != i): continue
        if not K[i].get('terrasse_fuer') or not nb: E['H25'].append((K[i]['haus'], 'Terrasse ohne Nachbarhaus')); continue
        dh = max(K[j]['oben'] for j in nb) - K[i]['oben']
        if not (2.5 <= dh <= 4.0 or (abs(dh) < 0.05 and any(K[j].get('f') for j in nb))): E['H25'].append((K[i]['haus'], 'Terrasse %.1f m unter dem Nachbarn' % dh))
        if K[i].get('f'): E['H25'].append((K[i]['haus'], 'Terrasse mit Satteldach'))
        if P[i].area > TERRASSE_MAX + 0.5: E['H25'].append((K[i]['haus'], 'Terrasse %d m²' % P[i].area))     # Stadt v2 (00:29): höchstens 60 m²
        if K[i]['nutzung'] in (36, 37, 38): E['H25'].append((K[i]['haus'], 'Terrasse auf Speicher oder Halle'))
    for hid, ii in haeuser.items():
        if any(K[i]['teil'] == 'terrasse' for i in ii) and all(K[i]['teil'] in ('terrasse', 'zwickel') for i in ii): E['H25'].append((hid, 'ganzes Haus als Terrasse'))
    E['summen'] = summen; E['gross'] = gross
    E['H6'] = dict(front_bebaut_prozent=round(100 * front_haus / front_ges, 1) if front_ges else None, leer=leer, grundstuecke=n_gr, leer_prozent=round(100 * leer / n_gr, 1) if n_gr else None)
    return E

def gegenprobe(H, D, Z):
    """Je Prüfung ein Haus verfälschen; die Prüfung muss mehr Befunde melden als vorher."""
    basis = pruefe(H, D, Z); erg = {}
    def lauf(name, aendern):
        h = copy.deepcopy(H); aendern(h); e = pruefe(h, D, Z); erg[name] = len(e[name]) > len(basis[name])
    br = next(i for i, k in enumerate(H['koerper']) if k['nutzung'] in BLOCKRAND and k['teil'] == 'vorder')
    def schieben(h, dx=1.5): k = h['koerper'][br]; k['p'] = [[x + dx, y + dx] for x, y in k['p']]
    lauf('H1', schieben); lauf('H7', schieben)
    def doppelt(h): k = copy.deepcopy(h['koerper'][br]); k['haus'] = 'x'; h['koerper'].append(k)
    lauf('H2', doppelt)
    lauf('H3', lambda h: h['koerper'][br].update(tuer=None))
    def heben(h):
        for k in h['koerper']:
            if k['haus'] == h['koerper'][br]['haus']: k['unten'] += 0.6; k['oben'] += 0.6
    lauf('H4', heben)
    lauf('H5', lambda h: h['koerper'][br].update(stock=9))
    if H.get('durchfahrten'):
        def zu(h): d = h['durchfahrten'][0]; h['koerper'].append(dict(h['koerper'][br], p=d['kasten'], haus='y', unten=d['z'], oben=d['z'] + 3))
        lauf('H8', zu)
    hofg = next((g for g in D['grundstuecke'] if g['art'] == 'hof' and g['block'] in H['bloecke']), None)
    if hofg:
        def aufhof(h): q = mp(hofg['p']).representative_point().buffer(1.5, 1); h['koerper'].append(dict(h['koerper'][br], p=[list(c) for c in q.exterior.coords[:-1]], haus='z', grund=hofg['id']))
        lauf('H9', aufhof)
    if H.get('riegel_hof'):
        pass
    pl = next((i for i, k in enumerate(H['koerper']) if k['teil'] == 'platzhalter'), None)
    if pl is not None:
        def raus(h): k = h['koerper'][pl]; k['p'] = [[x + 30, y] for x, y in k['p']]
        lauf('H11', raus)
    def keys(n): return [i for i, k in enumerate(H['koerper']) if n(k)]
    eg = keys(lambda k: k['teil'] == 'eg')
    if eg:                                                    # H12: Durchfahrt zumauern → Ring geschlossen
        def ring_zu(h):
            for k in h['koerper']:
                if k['teil'] == 'og': k['teil'] = 'vorder'; k['unten'] = min(x['unten'] for x in h['koerper'] if x['haus'] == k['haus'])
        lauf('H12', ring_zu)
    voll = keys(lambda k: k.get('voll') and k['teil'] == 'vorder')
    if voll:
        def kleiner(h): k = h['koerper'][voll[0]]; q = Polygon(k['p']).buffer(-1.5, join_style=2); k['p'] = [list(c) for c in q.exterior.coords[:-1]]
        lauf('H16', kleiner)
    tief = keys(lambda k: k['teil'] == 'vorder' and not k.get('voll') and k['nutzung'] in BLOCKRAND and k.get('tiefe', 0) > 10)
    if tief:
        def flach(h):
            k = h['koerper'][tief[0]]; g = mp(next(x for x in D['grundstuecke'] if x['id'] == k['grund'])['p']) if k['grund'] < 900000 else mp(next(x for x in h['ersatz_grund'] if x['id'] == k['grund'])['p'])
            fr = g.boundary.intersection(mp(D['strassenraum']).buffer(0.3)); q = max(getattr(fr.buffer(5).intersection(g), 'geoms', [fr.buffer(5).intersection(g)]), key=lambda x: x.area); k['p'] = [list(c) for c in q.exterior.coords[:-1]]
        lauf('H13', flach)
    eckd = keys(lambda k: k.get('eck') and k.get('f') and not k.get('fluegel'))
    if eckd: lauf('H14', lambda h: [h['koerper'][eckd[0]].pop(x) for x in ('f', 'fr', 'fn')])
    fl = keys(lambda k: k['teil'] == 'fluegel')
    if fl:
        def nach_hinten(h):
            k = h['koerper'][fl[0]]; v = next(x for x in h['koerper'] if x['haus'] == k['haus'] and x['teil'] in ('vorder', 'og')); c = Polygon(k['p']).centroid; t = v['tuer']
            L_ = ((c.x - t[0]) ** 2 + (c.y - t[1]) ** 2) ** .5; k['p'] = [[x + (c.x - t[0]) / L_ * 4.5, y + (c.y - t[1]) / L_ * 4.5] for x, y in k['p']]
        lauf('H15', nach_hinten)
    if H.get('ersatz_grund'):                                   # H10 (zweiter Prüfer 5): ein Ersatz-Grundstück von der Straße weg schieben
        def weg(h): r = h['ersatz_grund'][0]; r['p'] = [[[[x + 1000, y + 1000] for x, y in ring_] for ring_ in teil] for teil in r['p']]
        h = copy.deepcopy(H); weg(h); erg['H10'] = len(pruefe(h, D, Z)['H10']) > len(basis['H10'])
    def halb(h): h['koerper'] = [k for k in h['koerper'] if k['nutzung'] not in BLOCKRAND or hash(k['haus']) % 2]
    h = copy.deepcopy(H); halb(h); erg['H6f'] = 'H6f' in pruefe(h, D, Z, h6_min=0)          # H6 (zweiter Prüfer 5)
    tf = keys(lambda k: k['teil'] == 'vorder' and k['nutzung'] in BLOCKRAND and not k.get('eck') and not k.get('voll'))
    if tf:
        def tiefer(h):
            k = h['koerper'][tf[0]]; q = Polygon(k['p']); c = q.centroid; t = k['tuer']; L_ = math.dist((c.x, c.y), t) or 1
            k['p'] = [list(x) for x in q.union(affinity_translate(q, (c.x - t[0]) / L_ * 6, (c.y - t[1]) / L_ * 6)).convex_hull.exterior.coords[:-1]]
        lauf('H18', tiefer)
    bl = [b for b in H['bloecke'] if next(x for x in D['bloecke'] if x['id'] == b)['nutzung'] in BLOCKRAND]
    if bl:
        def zubauen(h): b = next(x for x in D['bloecke'] if x['id'] == bl[0]); q = mp(b['p']).buffer(-0.5); q = max(getattr(q, 'geoms', [q]), key=lambda x: x.area); h['koerper'].append(dict(h['koerper'][br], p=[list(c) for c in q.exterior.coords[:-1]], haus='w', block=bl[0], teil='platzhalter'))
        lauf('H19', zubauen)
    ek = keys(lambda k: k.get('eck') and k.get('fluegel'))
    au = [i for i, d in enumerate(H.get('durchfahrten', [])) if d.get('automatisch')]
    if au:
        def schmal(h): d = h['durchfahrten'][au[0]]; q = Polygon(d['kasten']); d['kasten'] = [list(c) for c in shapely.affinity.scale(q, 0.6, 0.6).exterior.coords[:-1]]
        lauf('H21', schmal)
    lauf('H22', lambda h: h['koerper'][br].pop('wohnungen', None))
    if any(d['block'] in H['bloecke'] for d in D.get('durchfahrten', [])):
        def zumauern(h):
            d0 = next(d for d in D['durchfahrten'] if d['block'] in H['bloecke']); q = Point(d0['p']).buffer(2.5, cap_style=3)
            h['durchfahrten'] = []; h['koerper'].append(dict(h['koerper'][br], p=[list(c) for c in q.exterior.coords[:-1]], haus='v', unten=0.0))
        h = copy.deepcopy(H); zumauern(h); erg['H23'] = len(pruefe(h, D, Z)['H23']) > len(basis['H23'])
    b24 = [b for b in bl if next(x for x in D['bloecke'] if x['id'] == b)['nutzung'] != 30]
    if b24:                                                   # H24: alle Durchfahrten und Lücken des Blocks zu
        def zu24(h):
            q = mp(next(x for x in D['bloecke'] if x['id'] == b24[0])['p']).buffer(-0.2); r_ = q.difference(q.buffer(-9)); x0, y0, x1, y1 = q.bounds; xm = (x0 + x1) / 2
            r_ = [r_.intersection(box(x0 - 1, y0 - 1, xm - 0.01, y1 + 1)), r_.intersection(box(xm + 0.01, y0 - 1, x1 + 1, y1 + 1))]   # Ring in zwei Hälften (Körper ohne Loch)
            for t_ in [g_ for x_ in r_ for g_ in getattr(x_, 'geoms', [x_]) if g_.geom_type == 'Polygon']: h['koerper'].append(dict(h['koerper'][br], p=[list(c) for c in t_.exterior.coords[:-1]], haus='u', block=b24[0], teil='platzhalter', unten=0.0))
        lauf('H24', zu24)
    ed = keys(lambda k: k.get('eck') and k.get('f') and k['teil'] == 'vorder')
    if ed:                                                    # H20: Dach von der Front wegrücken
        def weg_von_front(h): k = h['koerper'][ed[0]]; q = Polygon(k['p']).buffer(-1.5, join_style=2); k['p'] = [list(c) for c in q.exterior.coords[:-1]]
        h = copy.deepcopy(H); weg_von_front(h); erg['H20 Front'] = len(pruefe(h, D, Z)['H20']) > len(basis['H20'])
    zk = keys(lambda k: k.get('eck') and k.get('f') and k['teil'] == 'vorder' and k.get('front', 0) >= 8)
    if zk:                                                    # H20 Runde 6: Dach flach machen → flacher Körper an der Straße
        def flach_machen(h): k = h['koerper'][zk[0]]; k['teil'] = 'zwickel'; [k.pop(x, None) for x in ('f', 'fr', 'fn')]
        h = copy.deepcopy(H); flach_machen(h); erg['H20 flach an der Straße'] = any('an der Straße' in str(x) for x in pruefe(h, D, Z)['H20'])
    pk = [i for i, f in enumerate(H.get('flaechen', [])) if f['art'] == 'parkplatz']
    if pk:                                                    # H17: Zufahrt weg; Parkplatz an die Hauswand
        h = copy.deepcopy(H); h['flaechen'][pk[0]].pop('zufahrt', None); erg['H17 Zufahrt'] = len(pruefe(h, D, Z)['H17']) > len(basis['H17'])
        h = copy.deepcopy(H); h['flaechen'] = [f for f in h['flaechen'] if f['art'] != 'parkplatz']; erg['H17 Zahl'] = any('Parkplätze für' in str(x) for x in pruefe(h, D, Z)['H17'])
    if H.get('durchfahrten'):
        h = copy.deepcopy(H); h['durchfahrten'][0]['hoehe'] = 9; erg['H21 Höhe'] = len(pruefe(h, D, Z)['H21']) > len(basis['H21'])
    lb = keys(lambda k: k.get('laden') and not k.get('laeden', [None])[1:])
    if lb and H.get('laeden_datei'): lauf('H26', lambda h: [(k.pop('laden', None), k.pop('laeden', None)) for k in h['koerper'] if k.get('laden') == h['koerper'][lb[0]]['laden']])
    te = keys(lambda k: k['teil'] == 'terrasse')
    if te: lauf('H25', lambda h: h['koerper'][te[0]].update(oben=h['koerper'][te[0]]['oben'] + 3.0))
    rg = keys(lambda k: k['teil'] == 'riegel')
    if rg: lauf('H17', lambda h: h['koerper'].pop(rg[0]))
    pl35 = keys(lambda k: k['teil'] == 'hochhaus')
    if pl35: erg['H5 Hochhaus'] = len(pruefe(dict(H, koerper=[dict(k, stock=14) if i == pl35[0] else k for i, k in enumerate(H['koerper'])]), D, Z)['H5']) > len(basis['H5'])
    return erg

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d: a[a.index(n) + 1] if n in a else d
    H = json.load(open(a[0])); D = json.load(open(opt('--stand', 'art/karte3/geo/stand-l2.json'))); Z = np.load(opt('--hoehe', 'art/karte3/l3/hoehe.npy'))
    if '--gegenprobe' in a:
        g = gegenprobe(H, D, Z); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E = pruefe(H, D, Z); fehl = 0
    print('Häuser %d, Körper %d, Blöcke %d' % (len({k['haus'] for k in H['koerper']}), len(H['koerper']), len(H['bloecke'])))
    for k in ('H1', 'H2', 'H3', 'H4', 'H5', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16', 'H17', 'H18', 'H19', 'H20', 'H21', 'H22', 'H23', 'H24', 'H25', 'H26') + (('H6f',) if 'H6f' in E else ()):
        print('%-4s %3d %s' % (k, len(E[k]), E[k][:6] if E[k] else '')); fehl += len(E[k])
    print('H6  ', E['H6']); print('gross', len(E['gross']), 'Eckhäuser in einem Körper über 450 m² (nur gemeldet):', E['gross'][:6])
    for v, sm in sorted(E['summen'].items()): print('     %-16s %s' % (v, sm))
    sys.exit(1 if fehl else 0)
