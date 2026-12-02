# Vorbild: SB10 – Prüfung der Läden und Betriebe (bauzettel-laeden-karte3.md, Abschnitt „Messen“), geschrieben vor dem Generator (Auftrag 2026-11-17-2248).
"""Prüft eine Läden-Datei (laeden.py) gegen den Stand.

Aufruf: python3 tools/karte3/pruef_laeden.py <laeden.json> [--gegenprobe]
  L1  jeder Laden im Haus oder mit eigenem Bau liegt auf einem Grundstück mit Front zur Straße (mindestens 3 m); freistehende Buden liegen im Straßenraum
      oder auf einem Platz, höchstens 4 m vom Grundstücksrand (Gehweg)
  L2  Zahl je Viertel genau wie das Ziel in der Datei (ziel); insgesamt mindestens 90 (Antwort 22:48 „Mindestens 90“)
  L3  Läden in normalen Häusern: mindestens 90 % an Ecke, Haupt-, Sammel- oder Schnellstraße oder 150 m um Markt oder Meile (A4, A26, SB10)
  L4  Filialen der Bäckereikette mindestens 300 m auseinander (O7) und jede Wohn-Baufläche höchstens rund 350 m von einer Bäckerei (O4, Entscheidung 18:45):
      geprüft an den Mittelpunkten der Wohnblöcke (30–35), höchstens 5 % weiter als 350 m
  L5  eigener Bau: Grundstück bzw. Fläche groß genug für die Bauform (MIN_M2), Grundriss liegt im Grundstück bzw. Block
  L6  keine Kette zweimal im selben Block
  L7  leere Läden: 2–8 % der Läden in normalen Häusern (Antwort 22:48 „Ein paar am Anfang nur“), nie Ketten oder eigene Bauten
  L8  höchstens 12 Läden an derselben Straße (Bauzettel: Obergrenze je Straße), Meile und Markt sowie Betriebe in Gewerbe, Hafen, Speicher ausgenommen
  L9  kein Laden auf einem Hof-Grundstück (außer Club im Hinterhaus und Werkstatt, Lager, Schlosserei im Hof) und keiner auf einer Sonderfläche (39)
  L10 jedes Grundstück trägt höchstens einen Laden (Bahnhofsviertel: höchstens zwei je Block, bis es geteilt ist)
  L12 Läden ohne eigenes Grundstück (Buden, Ladenzeile, Ecken im Bahnhofsviertel) mindestens 8 m auseinander und nicht im Grundriss eines anderen Baus
  Runde 2 (zweiter Prüfer 23:04): L13 einzige Bäckerei ist die Kette (O7, Monopol); L14 gleiche Art (ohne Ketten, ohne leer, Kneipen an der Meile ausgenommen)
      mindestens 50 m auseinander (eigene Wahl); L15 Mindestgröße des Grundstücks für Laden im Haus (MIN_HAUS); L16 entschiedene Namen und Viertel (SOLL, Ladenliste
      Abschnitt 0 und Zuordnung Bauzettel Schritt 1); L17 Werkstatt, Lager, Schlosserei im Wohnviertel nur auf einem Hof-Grundstück; L18 Bude nicht an Fußweg, Weg oder Gasse
      (nächste Straße, unter 6 m breit) und nur an Gehwegen ab 4 m oder in der Fußgängerzone (Runde 3); L19 (Runde 3, ersetzt „20 m vom Blockrand“): Märkte, Hallen, Tankstellen höchstens 25 m von einer befahrbaren Straße und nicht auf Fahrbahn oder Weg – die Häuser der Platte weichen ihnen aus; L20 Schalenbau höchstens 40 m
      vom Wasser (Bauzettel: „am Wasser“); L21 jeder eigene Bau hat einen Grundriss p
  L22 (23:50, Namensvorschläge): jeder offene Laden (nicht leer) trägt einen Namen; Namen außerhalb der Ketten kommen nur einmal vor; kein Name enthält einen
      Kettennamen oder einen gesperrten echten Markennamen (ECHT)
  L11 Namen: Ketten tragen ihren beschlossenen Namen; Einzelläden ohne beschlossenen Namen tragen name = None (Namen werden gefragt, CLAUDE.md 10)
Rückgabewert 1 bei Befund."""
import json, sys, copy, math, collections
import shapely
from shapely.geometry import Polygon, MultiPolygon, Point, LineString

ZUFAHRT = {'supermarkt', 'kaufhalle', 'discounter', 'baumarkt', 'getraenkemarkt', 'autohaendler', 'tankstelle', 'fischhalle'}
ECHT = ['Aldi', 'Lidl', 'Penny', 'Netto', 'Edeka', 'Kaufland', 'KiK', 'C&A', 'Schlecker', 'Rossmann', 'Fielmann', 'Deichmann', 'Neckermann', 'TUI', 'MediaMarkt', 'Media Markt', 'Beate Uhse', 'Trinkgut', 'Getränke Quelle', 'Videoland', 'McDonald', 'Burger King', 'H&M', 'Esprit', 'New Yorker']
MIN_HAUS = {'discounter': 400, 'supermarkt': 400, 'amt': 200, 'bank': 150, 'hotel': 300, 'post': 150}
SOLL = {'Alda': 'Ostvorstadt', "E'DICKER": 'Altstadt', 'SHNIDL': 'Brache', 'Halbe Sachen': 'Gewerbe am Güterbahnhof', 'Fast wie neu': 'Gewerbe am Güterbahnhof',
        'Deutsch & Blank': 'Bahnhofsviertel', 'Pisser': 'Platte Ost', 'Saufland': 'Platte West', 'Speckschüttler': 'Hafenvorstadt mit der Meile', 'Glückssträhne': 'Hafenvorstadt mit der Meile',
        'Glückspilz': 'Hafenvorstadt mit der Meile', 'Unsicher': 'Altstadt', 'Fetto': 'Platte Ost', 'Penner': 'Platte Ost', 'Zeh & Haar': 'Platte Ost', 'Arschlecker': 'Platte Ost',
        'Zum Blauen Peter': 'Stadthafen', 'Klabautermann': 'Hafen West', 'Alles Natur Bruder': 'Brache'}
MIN_M2 = {'baumarkt': 3000, 'autohaendler': 1200, 'getraenkemarkt': 900, 'tankstelle': 600, 'fischhalle': 600, 'kaufhalle': 1000, 'gaststaette_schale': 300, 'club': 150}
KETTEN = {'Fast wie neu', 'Saufland', 'Fetto', 'Penner', 'SHNIDL', "E'DICKER", 'Alda', 'Zeh & Haar', 'Arschlecker', 'FIK', 'Goldene Kruste', 'Halbe Sachen', 'Deutsch & Blank', 'Schweinspart', 'Deutsche Wüste'}
FREI_STRASSE = ('Meile', 'Markt')
# AUSBAU-D Anfang (Lauf 5, N4, Bauzettel docs/plan/bauzettel-obergrenze-meile-ab.md)
def frei_strasse(name):                                                                      # AUSBAU-D Lauf 5 (N4): nur die Straße selbst („Meile“, „Markt“, auch mit Zusatz in Klammern),
    return name.split(' (')[0] in FREI_STRASSE                                               # nicht jede Straße mit dem Wort im Namen (vorher Teilwort: 23 Nebenstraßen „Hafenvorstadt mit der Meile, …“ ohne Obergrenze)
# AUSBAU-D Ende
# AUSBAU-D Anfang (Spur D, Lauf 3, Antworten des Projektinhabers 29.11., 18:4x, Auftrag 2026-11-29-1957-antworten-d; Bauzettel docs/plan/bauzettel-antworten-ab.md)
# (b) „Hauptstraßen höher“: an Haupt-, Sammel- und Schnellstraßen höchstens LAEDEN_JE_100M_D Läden je 100 m Straßenlänge (beide Seiten), mindestens 12; Wohnstraßen bleiben 12.
#     4 je 100 m = jedes zweite Haus bei Parzellen von 20–31 m Front (Kodydek 2019, StadtParterre Berlin, S. 119, Nollendorfstraße – Stelle nicht wörtlich geprüft,
#     Berliner Gründerzeit, für die Altstadt nicht übertragbar) – eigene Wahl WD25; Mindestwert 12 = alter Wert, eigene Wahl.
# (c) „Im Kern nicht“: Bekleidung und Schuhe dürfen in der Innenstadt (Altstadt bis KERN_R_D m um den Markt) nebeneinander liegen; sonst bleiben 50 m (L14).
# (f) „Eckläden als eigene Art“: Art 'eckladen' nur an Eckgrundstücken an Wohnstraßen, nicht in Platte und Bahnhofsviertel (L23).
LAEDEN_JE_100M_D = 4
KERN_R_D = 300
KERN_FREI_D = ('klamotten', 'schuhe')
ECKLADEN_VIERTEL_D = ('Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Hafenvorstadt mit der Meile')
_LAENGE_D = {}
def obergrenze_d(name, K):
    """Obergrenze der Läden an einer Straße (nach Name): Haupt-/Sammel-/Schnellstraße 4 je 100 m, mindestens 12; sonst 12."""
    if not _LAENGE_D:
        for s_ in K['strassen']:
            if len(s_['p']) < 2: continue
            n_ = s_.get('n') or ''; l_ = LineString([(q[0], q[1]) for q in s_['p']]).length
            a_ = _LAENGE_D.setdefault(n_, [0.0, False]); a_[0] += l_; a_[1] = a_[1] or s_['kl'] in ('haupt', 'sammel', 'schnell')
    a_ = _LAENGE_D.get(name)
    if name and '(Fußgängerzone)' in name: return 10 ** 6       # Fassung 7b (zweiter Prüfer Fassung 7, Befund 3): Fußgängerzone ohne Obergrenze je Straße, ein Laden je Grundstück (WD36)
    if not a_ or not a_[1]: return 12
    return max(12, int(a_[0] / 100 * LAEDEN_JE_100M_D))
def bekl_grenze_d(name, K):
    """Nicht mehr benutzt seit Fassung 7 (Rundgang Lauf 4, WD33). Früher: höchstens 4 Bekleidungs- und Schuhläden je 100 m Straße (mindestens 2), WD29."""
    obergrenze_d('', K); a_ = _LAENGE_D.get(name)
    return max(2, int((a_[0] if a_ else 0) / 100 * 4))
ECKLADEN_ABST_D = 150
ECKLADEN_GRUPPE_D = ('eckladen', 'supermarkt', 'discounter', 'kaufhalle', 'spaeti', 'baeckerei', 'fleischer')
ECK_KIOSK_D = 80          # Fassung 6b: zu Kiosk und Getränkeladen 80 m (Vorschlag des zweiten Prüfers, Befund 5; eigene Wahl WD31)
# Fassung 7 (Rundgang Lauf 4, Befunde 1–3, WD33): Hauptlage ohne Kreis um Markt und Meile – Haupt-, Sammel-, Schnellstraße, Fußgängerzone, Eckhaus an der Einmündung
# oder Bahnhofsviertel. Fassung 7b (zweiter Prüfer Fassung 7, Befunde 1, 2, 11): ohne „Kante des Markts“ – gemessen an der Frontmitte liegen alle Türen zum Markt an der
# Fußgängerzone (Front 1–24 m vom Platz), die Gassen-Grundstücke am Markt haben ihre Tür 20–86 m entfernt. Eine Liste für Generator und Prüfung.
HAUPTLAGE_KL_D = ('haupt', 'sammel', 'schnell', 'fuss')
MISCH_R_D = 25             # Fassung 7b (WD37): Bekleidung/Schuhe im Kern – gleiche Art in 25 m zählt gegen eine Stelle (eigene Wahl, rund zwei Altstadt-Parzellen je Seite)
MISCH_ANTEIL_D = 2 / 3     # L26: an der Fußgängerzone stellt keine Art der Spur D mehr als zwei Drittel ihrer neuen Läden (eigene Wahl WD37)
def stufe_kern_d(kl):
    """Reihenfolge für Bekleidung/Schuhe im Kern: 0 Fußgängerzone, 1 Haupt-/Sammel-/Schnellstraße, 2 Gassen und Wohnstraßen."""
    return 0 if kl == 'fuss' else 1 if kl in ('haupt', 'sammel', 'schnell') else 2
def im_kern_d(l, markt):
    return l.get('viertel') == 'Altstadt' and math.dist((l['x'], l['y']), markt) <= KERN_R_D
# AUSBAU-D Ende

def flach(G_): return [y for x in shapely.get_parts(G_) for y in (flach(x) if x.geom_type in ('MultiPolygon', 'GeometryCollection', 'MultiLineString') else [x])]

def mp(p):
    G_ = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p])); q = [x for x in flach(G_) if x.geom_type == 'Polygon']
    return MultiPolygon(q) if len(q) > 1 else q[0]

class Strassen:
    """Straße je Grundstück aus der Geometrie: die Mittellinie (karte.json, strassen) am nächsten zur Mitte der längsten Front. karte.json/grundstuecke ist eine
    ältere Teilung mit anderen Nummern und darf nicht benutzt werden (gemessen 17.11., 22:5x: 3 287 von 3 288 Nummern zeigen woanders hin)."""
    def __init__(self, K, SRb):
        self.S = [s for s in K['strassen'] if len(s['p']) > 1]; self.LS = [LineString([(q[0], q[1]) for q in s['p']]) for s in self.S]; self.T = shapely.STRtree(self.LS); self.SRb = SRb; self.c = {}
    def bude_ok(self, p):
        """Bude nur an Gehwegen ab 4 m oder in einer Fußgängerzone ab 6 m; nie an Weg oder Gasse (der Weg bleibt frei)."""
        s_ = self.S[self.T.nearest(p)]
        if s_['kl'] in ('weg', 'gasse'): return False
        if s_['kl'] == 'fuss': return s_.get('sw', 0) >= 6
        return s_.get('sw', 0) >= 4
    def zufahrt(self, Q):
        """Abstand eines Grundrisses zur Fahrbahn der nächsten befahrbaren Straße; und ob er auf einer Fahrbahn oder einem Weg liegt."""
        dz = min(Q.distance(self.LS[j]) - self.S[j].get('w', 0) / 2 for j in range(len(self.S)) if self.S[j]['kl'] in ('wohn', 'sammel', 'haupt', 'schnell'))
        drauf = any(Q.intersects(self.LS[j].buffer(max(self.S[j].get('w', 0), 2) / 2)) for j in self.T.query(Q.buffer(10)))
        return dz, drauf
    def frontmitte(self, P):
        fr = P.boundary.intersection(self.SRb); ls = [l for l in flach(fr) if l.geom_type == 'LineString']
        return max(ls, key=lambda l: l.length).interpolate(0.5, normalized=True) if ls else None
    def von(self, gid, P):
        if gid not in self.c:
            q = self.frontmitte(P)
            if q is None: self.c[gid] = ('', '?')
            else: i = self.T.nearest(q); self.c[gid] = (self.S[i]['n'], self.S[i]['kl'])
        return self.c[gid]

def pruefe(LD, D, K, L):
    E = {k: [] for k in ('L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13', 'L14', 'L15', 'L16', 'L17', 'L18', 'L19', 'L20', 'L21', 'L22', 'L23', 'L24', 'L25', 'L26')}
    SR = mp(D['strassenraum']); SRb = SR.buffer(0.3); shapely.prepare(SRb)
    RAND = shapely.union_all([LineString(r.coords) for q in flach(SR) if q.geom_type == 'Polygon' for r in [q.exterior, *q.interiors]])
    G = {g['id']: g for g in D['grundstuecke']}; GP = {}
    gp = lambda i: GP.setdefault(i, mp(G[i]['p']))
    BL = {b['id']: b for b in D['bloecke']}
    ST = Strassen(K, SRb)
    orte = {o['n']: Point(o['p']) for o in L['orte']}
    zentren = [orte['Markt mit Rathaus'], orte['Meile (Kneipen)']]
    plaetze = shapely.union_all([Polygon(p['p']) for p in K.get('plaetze', [])])
    LL = LD['laeden']; zaehl = collections.Counter(l['viertel'] for l in LL)
    for v, z in LD['ziel'].items():
        if zaehl.get(v, 0) != z: E['L2'].append((v, zaehl.get(v, 0), z))
    if len(LL) < 90: E['L2'].append(('gesamt', len(LL), 90))
    im_haus = [l for l in LL if l['lage'] == 'haus']; gut = 0; je_str = collections.Counter(); je_grund = collections.Counter(); je_block = collections.Counter()
    for l in LL:
        pt = Point(l['x'], l['y'])
        if l['lage'] in ('haus', 'eigener_bau'):
            g = G.get(l.get('grund'))
            if g is None: E['L1'].append((l['id'], 'ohne Grundstück')); continue
            P = gp(g['id'])
            if P.boundary.intersection(SRb).length < 3: E['L1'].append((l['id'], 'Grundstück ohne Front'))
            if P.distance(pt) > 0.5: E['L1'].append((l['id'], 'Punkt nicht auf dem Grundstück'))
            if (g['art'] == 'hof' and l['art'] not in ('club', 'werkstatt', 'lager', 'schlosserei')) or g['nutzung'] == 39: E['L9'].append((l['id'], g['art'], g['nutzung']))
            if l['lage'] == 'haus':
                if g['nutzung'] == 34: je_block[g['block']] += 1
                else: je_grund[g['id']] += 1
            else: je_grund[g['id']] += 1
            if l['lage'] == 'eigener_bau':
                Q = Polygon(l['p']) if l.get('p') else P
                if Q.area < MIN_M2.get(l['art'], 0): E['L5'].append((l['id'], l['art'], round(Q.area)))
                if Q.difference(P.buffer(0.1)).area > 1: E['L5'].append((l['id'], 'Grundriss ragt aus dem Grundstück'))
        elif l['lage'] == 'frei':
            ok = SR.buffer(0.05).contains(pt) or (plaetze is not None and plaetze.buffer(0.05).contains(pt))
            if not ok or RAND.distance(pt) > 4.0: E['L1'].append((l['id'], 'Bude nicht am Gehweg'))
        elif l['lage'] in ('flaeche', 'ladenzeile'):
            B = mp(BL[l['block']]['p']) if l.get('block') in BL else None
            Q = Polygon(l['p']) if l.get('p') else None
            if B is None: E['L1'].append((l['id'], 'ohne Block')); continue
            if Q is not None:
                if Q.difference(B.buffer(0.1)).area > 1: E['L5'].append((l['id'], 'Grundriss ragt aus dem Block'))
                if Q.area < MIN_M2.get(l['art'], 0): E['L5'].append((l['id'], l['art'], round(Q.area)))
                if Q.distance(SR) > 25: E['L1'].append((l['id'], 'Bau %.0f m von der Straße' % Q.distance(SR)))
            elif B.distance(pt) > 0.5: E['L1'].append((l['id'], 'Punkt nicht im Block'))
        elif l['lage'] == 'flaeche_frei':                                                   # eigener Bau auf einer freien Fläche (Park, Brache): im Viertel, nicht auf einem Grundstück
            V = next((Polygon(v['p']) for v in L['viertel'] if v['n'] == l['viertel'] and v.get('p') and len(v['p']) > 2), None)
            if V is None or not V.buffer(1).contains(pt): E['L1'].append((l['id'], 'Fläche nicht im Viertel'))
            if any(gp(i).contains(pt) for i in G if G[i]['nutzung'] != 39 and gp(i).distance(pt) < 1): E['L1'].append((l['id'], 'Fläche auf einem Grundstück'))
            if l.get('p') and l['viertel'] == 'Volkspark' and not shapely.union_all([shapely.make_valid(Polygon(r[0], r[1:])) for r in D['gruen']]).contains(Polygon(l['p'])): E['L1'].append((l['id'], 'Bau im Park nicht ganz im Grün'))
        else: E['L1'].append((l['id'], 'unbekannte Lage ' + str(l['lage'])))
        # AUSBAU-D Anfang (Lauf 5, N4: frei_strasse statt Teilwort „Meile“/„Markt“, Bauzettel docs/plan/bauzettel-obergrenze-meile-ab.md)
        if l.get('strasse') and not frei_strasse(l['strasse']) and l['lage'] == 'haus' and G.get(l.get('grund'), {}).get('nutzung') not in (36, 37, 38): je_str[l['strasse']] += 1
        # AUSBAU-D Ende
        if l.get('marke') and l.get('name') not in KETTEN: E['L11'].append((l['id'], l.get('name'), 'Kette ohne beschlossenen Namen'))
        if not l.get('marke') and l.get('name') and not l.get('name_quelle'): E['L11'].append((l['id'], l.get('name'), 'Name ohne Quelle'))
    for l in im_haus:
        g = G.get(l.get('grund'))
        if g is None: continue
        s, k_ = ST.von(g['id'], gp(g['id']))
        if g['art'] == 'eck' or k_ in ('haupt', 'sammel', 'schnell') or min(z.distance(Point(l['x'], l['y'])) for z in zentren) <= 150 or g['nutzung'] == 34: gut += 1
    if im_haus and gut < 0.9 * len(im_haus): E['L3'].append((gut, len(im_haus)))
    bk = [l for l in LL if l.get('name') == 'Goldene Kruste']
    for i, a in enumerate(bk):
        for b in bk[i + 1:]:
            d = math.dist((a['x'], a['y']), (b['x'], b['y']))
            if d < 300: E['L4'].append((a['id'], b['id'], round(d)))
    baeck = [Point(l['x'], l['y']) for l in LL if l['art'] == 'baeckerei' and not l.get('leer')]
    wohn = [mp(b['p']).centroid for b in D['bloecke'] if b['nutzung'] in (30, 31, 32, 33, 34, 35)]
    if baeck:
        weit = [w for w in wohn if min(w.distance(p) for p in baeck) > 350]
        if len(weit) > 0.05 * len(wohn): E['L4'].append(('Wohnblöcke weiter als 350 m von einer Bäckerei', len(weit), len(wohn)))
    else: E['L4'].append(('keine Bäckerei',))
    kb = collections.Counter((l['name'], l.get('block')) for l in LL if l.get('marke'))
    E['L6'] = [k for k, n in kb.items() if n > 1]
    leer = [l for l in im_haus if l.get('leer')]
    if im_haus and not 0.02 <= len(leer) / len(im_haus) <= 0.08: E['L7'].append((len(leer), len(im_haus)))
    E['L7'] += [(l['id'], 'leer, aber Kette oder eigener Bau') for l in LL if l.get('leer') and (l.get('marke') or l['lage'] != 'haus')]
    E['L8'] = [(s, n, obergrenze_d(s, K)) for s, n in je_str.items() if n > obergrenze_d(s, K)]   # AUSBAU-D (b)
    E['L10'] = [('Grundstück', g, n) for g, n in je_grund.items() if n > 1] + [('Block', b, n) for b, n in je_block.items() if n > 2]
    pk = [l for l in LL if l['lage'] in ('frei', 'ladenzeile') or (l['lage'] == 'haus' and G.get(l.get('grund'), {}).get('nutzung') == 34)]
    for i, a in enumerate(pk):
        for b in pk[i + 1:]:
            if math.dist((a['x'], a['y']), (b['x'], b['y'])) < 8: E['L12'].append((a['id'], b['id'], round(math.dist((a['x'], a['y']), (b['x'], b['y'])), 1)))
    bauten = [(l['id'], Polygon(l['p'])) for l in LL if l.get('p') and l['lage'] in ('flaeche', 'flaeche_frei')]
    for l in LL:
        for i_, Q in bauten:
            if i_ != l['id'] and Q.buffer(2).contains(Point(l['x'], l['y'])): E['L12'].append((l['id'], 'im Bau ' + i_))
    E['L13'] = [(l['id'], l.get('name')) for l in LL if l['art'] == 'baeckerei' and l.get('name') != 'Goldene Kruste']
    mk_ = (orte['Markt mit Rathaus'].x, orte['Markt mit Rathaus'].y)   # AUSBAU-D (c)
    gleich = [l for l in LL if not l.get('marke') and not l.get('leer') and not (l['art'] == 'kneipe' and l['viertel'] == 'Hafenvorstadt mit der Meile')]
    for i, a in enumerate(gleich):
        for b in gleich[i + 1:]:
            if a['art'] in KERN_FREI_D and a['art'] == b['art'] and im_kern_d(a, mk_) and im_kern_d(b, mk_): continue   # AUSBAU-D (c)
            if a['art'] == b['art'] and math.dist((a['x'], a['y']), (b['x'], b['y'])) < 50: E['L14'].append((a['id'], b['id'], a['art'], round(math.dist((a['x'], a['y']), (b['x'], b['y'])))))
    HAUPT_ = shapely.union_all([LineString([(q[0], q[1]) for q in s_['p']]).buffer(max(s_.get('w', 0), 3) / 2 + s_.get('sw', 0) + 4) for s_ in ST.S if s_['kl'] in ('haupt', 'sammel', 'schnell')])
    for l in LL:                                                                              # AUSBAU-D (f) L23: Eckladen nur an Ecke einer Wohnstraße im Altbau
        if l['art'] != 'eckladen': continue
        g = G.get(l.get('grund'))
        if l['lage'] != 'haus' or g is None or g['art'] != 'eck' or l['viertel'] not in ECKLADEN_VIERTEL_D or ST.von(g['id'], gp(g['id']))[1] != 'wohn': E['L23'].append((l['id'], l['viertel'], g and g['art'])); continue
        if HAUPT_.intersects(gp(g['id'])): E['L23'].append((l['id'], 'an Haupt-/Sammelstraße'))   # Fassung 6 (Prüfer 11); Fassung 7: ohne Kreis um die Zentren wie der Generator (WD33)
        nah_ = [m['id'] for m in LL if m is not l and m['art'] in ECKLADEN_GRUPPE_D and not m.get('leer') and math.dist((m['x'], m['y']), (l['x'], l['y'])) < ECKLADEN_ABST_D]
        nah_ += [m['id'] for m in LL if m['art'] in ('kiosk', 'getraenke') and not m.get('leer') and math.dist((m['x'], m['y']), (l['x'], l['y'])) < ECK_KIOSK_D]
        if nah_: E['L23'].append((l['id'], 'Lebensmittel näher als %d m (Kiosk/Getränke %d m)' % (ECKLADEN_ABST_D, ECK_KIOSK_D), nah_[:3]))   # Fassung 6 (Prüfer 10)
        if not 80 <= (l.get('flaeche_m2') or 0) <= 200: E['L23'].append((l['id'], 'Fläche', l.get('flaeche_m2')))            # Fassung 6 (Prüfer 12)
    # L24 (Fassung 7, Rundgang Lauf 4, Befunde 1–2, WD33): neue Bekleidung/Schuhe im Kern nicht in einer schlechteren Stufe (Gasse vor Fußgängerzone/Markt, vor Haupt-/Sammelstraße),
    # solange ein Grundstück mit Wohnhaus einer besseren Stufe im Kern frei ist (frei = kein Laden darauf, Obergrenze der Straße nicht erreicht, groß genug)
    try: WG_ = set(json.load(open('art/karte3/versorgung-nachfrage.json'))['wohnhaus_grund'])
    except OSError: WG_ = set()
    viertel_von_ = lambda gid: BL.get(G[gid].get('block'), {}).get('viertel')
    stufe_ = lambda gid: stufe_kern_d(ST.von(gid, gp(gid))[1])
    belegt_ = {l.get('grund') for l in LL if l.get('grund') is not None}; je_s_ = collections.Counter(l.get('strasse') for l in LL if l.get('strasse'))
    frei_beste_ = {}
    for gid in WG_:
        if gid in belegt_ or gid not in G or G[gid]['nutzung'] not in (30, 31, 32) or gp(gid).boundary.intersection(SRb).length < 4: continue   # Front ab 4 m wie die Kandidaten in laeden.py
        q_ = ST.frontmitte(gp(gid))
        if q_ is None or math.dist((q_.x, q_.y), mk_) > KERN_R_D or viertel_von_(gid) != 'Altstadt': continue
        n_ = ST.von(gid, gp(gid))[0]
        # AUSBAU-D Anfang (Lauf 5, N4: frei_strasse statt Teilwort „Meile“/„Markt“, Bauzettel docs/plan/bauzettel-obergrenze-meile-ab.md)
        if je_s_[n_] >= obergrenze_d(n_, K) and not (n_ and frei_strasse(n_)): continue   # Lauf 5 (N4): wie Generator, ohne Teilwort
        # AUSBAU-D Ende
        for a_ in KERN_FREI_D:
            if gp(gid).area >= MIN_HAUS.get(a_, 0): frei_beste_[a_] = min(frei_beste_.get(a_, 9), stufe_(gid))
    E['L24'] = [(l['id'], l['art'], stufe_(l['grund']), frei_beste_[l['art']]) for l in LL if l['art'] in KERN_FREI_D and l.get('ausbau') == 'D' and im_kern_d(l, mk_)
                and l.get('grund') in G and l['art'] in frei_beste_ and stufe_(l['grund']) > frei_beste_[l['art']]]
    # L25 (Fassung 7, Rundgang Befund 3): neue Läden der Spur D im Haus nur in der Hauptlage (außer Eckläden und Bekleidung/Schuhe im Kern, die L23/L24 prüfen)
    for l in LL:
        if l.get('ausbau') != 'D' or l['lage'] != 'haus' or l['art'] == 'eckladen' or (l['art'] in KERN_FREI_D and im_kern_d(l, mk_)) or l.get('grund') not in G: continue
        g = G[l['grund']]; kl_ = ST.von(g['id'], gp(g['id']))[1]
        if not (kl_ in HAUPTLAGE_KL_D or (g['art'] == 'eck' and HAUPT_.intersects(gp(g['id']))) or g['nutzung'] == 34): E['L25'].append((l['id'], l['art'], kl_))
    # L26 (Fassung 7b, zweiter Prüfer Fassung 7, Befunde 4, 12): an der Fußgängerzone keine Art der Spur D über zwei Drittel ihrer neuen Läden (WD37)
    fz_ = collections.Counter(l['art'] for l in LL if l.get('ausbau') == 'D' and l.get('grund') in G and ST.von(l['grund'], gp(l['grund']))[1] == 'fuss')
    if sum(fz_.values()) >= 6: E['L26'] = [(a_, n_, sum(fz_.values())) for a_, n_ in fz_.items() if n_ > MISCH_ANTEIL_D * sum(fz_.values())]
    for l in LL:
        if l['lage'] == 'haus' and l['art'] in MIN_HAUS and G.get(l.get('grund')) and gp(l['grund']).area < MIN_HAUS[l['art']] and G[l['grund']]['nutzung'] != 34: E['L15'].append((l['id'], l['art'], round(gp(l['grund']).area)))
        if l['lage'] == 'haus' and l['art'] in ('werkstatt', 'lager', 'schlosserei') and G.get(l.get('grund'), {}).get('nutzung') in (30, 31, 32, 34) and G[l['grund']]['art'] != 'hof': E['L17'].append((l['id'], l['art']))
        if l['lage'] == 'frei' and not ST.bude_ok(Point(l['x'], l['y'])): E['L18'].append((l['id'], ST.S[ST.T.nearest(Point(l['x'], l['y']))]['n']))
        if l['art'] in ZUFAHRT and l.get('p'):                                              # L19 (Runde 3): Zufahrt höchstens 25 m von einer befahrbaren Straße, nicht auf Fahrbahn oder Weg
            dz, drauf = ST.zufahrt(Polygon(l['p']))
            if dz > 25: E['L19'].append((l['id'], l['art'], 'Zufahrt %.0f m' % dz))
            if l['lage'] != 'eigener_bau' and drauf: E['L19'].append((l['id'], l['art'], 'auf Fahrbahn oder Weg'))
        if l['art'] == 'gaststaette_schale':
            W = shapely.union_all([Polygon(w['p']) for w in L['wasser'] if w.get('p') and len(w['p']) > 2])
            if Point(l['x'], l['y']).distance(W) > 40: E['L20'].append((l['id'], round(Point(l['x'], l['y']).distance(W))))
        if l['lage'] in ('eigener_bau', 'flaeche', 'flaeche_frei') and not l.get('p'): E['L21'].append((l['id'], l['art']))
    for n, v in SOLL.items():
        da = [l for l in LL if l.get('name') == n]
        if not da or any(l['viertel'] != v for l in da): E['L16'].append((n, v, [l['viertel'] for l in da]))
    nz = collections.Counter(l['name'] for l in LL if l.get('name') and not l.get('marke'))
    E['L22'] = [(l['id'], l['art'], 'ohne Namen') for l in LL if not l.get('name') and not l.get('leer')] + [(n, k) for n, k in nz.items() if k > 1 and n not in KETTEN]
    E['L22'] += [(l['id'], l['name'], 'Kettenname im Einzelladen') for l in LL if l.get('name') and not l.get('marke') and any(k in l['name'] for k in KETTEN - {'Fast wie neu'})]
    E['L22'] += [(l['id'], l['name'], 'echte Marke') for l in LL if l.get('name') and l['name'] not in KETTEN and any(e.lower() in l['name'].lower() for e in ECHT)]
    E['summe'] = dict(gesamt=len(LL), je_lage=dict(collections.Counter(l['lage'] for l in LL)), leer=len(leer), im_haus=len(im_haus), gut_gelegen=gut,
                      ketten=len([l for l in LL if l.get('marke')]), ohne_namen=len([l for l in LL if not l.get('name')]))
    return E

def gegenprobe(LD, D, K, L):
    GG = {g['id']: g for g in D['grundstuecke']}
    G_klein = lambda l: l.get('grund') in GG and mp(GG[l['grund']]['p']).area < 400
    basis = pruefe(LD, D, K, L); erg = {}
    def lauf(name, f, key=None):                                                             # AUSBAU-D: key für eine zweite Gegenprobe derselben Prüfung
        h = copy.deepcopy(LD); f(h); erg[key or name] = len(pruefe(h, D, K, L)[name]) > len(basis[name])
    i_h = next(i for i, l in enumerate(LD['laeden']) if l['lage'] == 'haus')
    lauf('L1', lambda h: h['laeden'][i_h].update(x=h['laeden'][i_h]['x'] + 200))
    lauf('L2', lambda h: h['laeden'].pop(i_h))
    def weg_von_ecke(h):
        for l in h['laeden']:
            if l['lage'] == 'haus': l['x'] += 0; l['grund'] = next(g['id'] for g in D['grundstuecke'] if g['art'] == 'reihe' and g['nutzung'] == 31); g = next(g for g in D['grundstuecke'] if g['id'] == l['grund']); c = mp(g['p']).representative_point(); l['x'], l['y'] = c.x, c.y
    lauf('L3', weg_von_ecke)
    bk = [i for i, l in enumerate(LD['laeden']) if l.get('name') == 'Goldene Kruste']
    if len(bk) > 1: lauf('L4', lambda h: h['laeden'][bk[1]].update(x=h['laeden'][bk[0]]['x'] + 10, y=h['laeden'][bk[0]]['y']))
    eb = [i for i, l in enumerate(LD['laeden']) if l['lage'] == 'eigener_bau' and l.get('p')]
    if eb: lauf('L5', lambda h: h['laeden'][eb[0]].update(p=[[x + 500, y] for x, y in h['laeden'][eb[0]]['p']]))
    kt = [i for i, l in enumerate(LD['laeden']) if l.get('marke') and l['lage'] == 'haus']
    if kt: lauf('L6', lambda h: h['laeden'].append(dict(h['laeden'][kt[0]], id='x')))
    lauf('L7', lambda h: [l.update(leer=True) for l in h['laeden'] if l['lage'] == 'haus'])
    def strasse(h):
        for l in h['laeden']:
            if l['lage'] == 'haus': l['strasse'] = 'Prüfstraße'
    lauf('L8', strasse)
    hof = next((g for g in D['grundstuecke'] if g['art'] == 'hof'), None)
    if hof: lauf('L9', lambda h: h['laeden'][i_h].update(grund=hof['id'], x=mp(hof['p']).representative_point().x, y=mp(hof['p']).representative_point().y))
    lauf('L10', lambda h: h['laeden'].append(dict(h['laeden'][i_h], id='y', marke=False, name=None)))
    lauf('L11', lambda h: h['laeden'][i_h].update(name='Erfundener Name', marke=False, name_quelle=None))
    gk = [i for i, l in enumerate(LD['laeden']) if l.get('name') == 'Goldene Kruste' and l['lage'] == 'haus']
    if gk: lauf('L13', lambda h: h['laeden'][gk[0]].update(name=None, marke=False))
    ei = [i for i, l in enumerate(LD['laeden']) if l['lage'] == 'haus' and not l.get('marke') and not l.get('leer') and l['art'] != 'kneipe']
    if len(ei) > 1: lauf('L14', lambda h: h['laeden'][ei[1]].update(art=h['laeden'][ei[0]]['art'], x=h['laeden'][ei[0]]['x'] + 5, y=h['laeden'][ei[0]]['y']))
    lauf('L15', lambda h: h['laeden'][ei[0]].update(art='supermarkt') if G_klein(h['laeden'][ei[0]]) else h['laeden'].append(dict(h['laeden'][ei[0]], id='z', art='supermarkt', grund=min((g for g in D['grundstuecke'] if g['art'] == 'reihe' and g['nutzung'] == 30), key=lambda g: mp(g['p']).area)['id'])))
    lauf('L16', lambda h: [l.update(viertel='Altstadt') for l in h['laeden'] if l.get('name') == 'Alda'])
    ew = [i for i in ei if GG.get(LD['laeden'][i].get('grund'), {}).get('nutzung') in (30, 31, 32) and GG[LD['laeden'][i]['grund']]['art'] != 'hof']
    if ew: lauf('L17', lambda h: h['laeden'][ew[0]].update(art='werkstatt'))
    fr0 = [i for i, l in enumerate(LD['laeden']) if l['lage'] == 'frei']
    wege = [s_ for s_ in K['strassen'] if s_['kl'] in ('weg', 'fuss') and len(s_['p']) > 1]
    if fr0 and wege: lauf('L18', lambda h: h['laeden'][fr0[0]].update(x=wege[0]['p'][0][0], y=wege[0]['p'][0][1]))
    kh = [i for i, l in enumerate(LD['laeden']) if l['art'] == 'kaufhalle']
    if kh: lauf('L19', lambda h: h['laeden'][kh[0]].update(p=[[x + 3000, y] for x, y in h['laeden'][kh[0]]['p']]))
    sb = [i for i, l in enumerate(LD['laeden']) if l['art'] == 'gaststaette_schale']
    if sb: lauf('L20', lambda h: h['laeden'][sb[0]].update(x=1175, y=320))
    ebp = [i for i, l in enumerate(LD['laeden']) if l['lage'] in ('flaeche', 'flaeche_frei') and l.get('p')]
    if ebp: lauf('L21', lambda h: h['laeden'][ebp[0]].pop('p'))
    nn = [i for i, l in enumerate(LD['laeden']) if l.get('name') and not l.get('marke')]
    if len(nn) > 1: lauf('L22', lambda h: h['laeden'][nn[1]].update(name=h['laeden'][nn[0]]['name']))
    # AUSBAU-D Gegenproben (b, c, f): Hauptstraße über ihre Obergrenze; zwei Bekleidungsläden außerhalb des Kerns dicht; Eckladen an einer Hauptstraße
    hs_ = max((n_ for n_, a_ in _LAENGE_D.items() if a_[1]), key=lambda n_: _LAENGE_D[n_][0], default=None)
    if hs_:
        # AUSBAU-D Anfang (Lauf 5, N4: frei_strasse statt Teilwort „Meile“/„Markt“, Bauzettel docs/plan/bauzettel-obergrenze-meile-ab.md)
        lauf('L8', key='L8 Hauptstraße', f=lambda h: [l.update(strasse=hs_) for l in h['laeden'] if l['lage'] == 'haus' and not frei_strasse(l.get('strasse') or '')])
        # AUSBAU-D Ende
    # AUSBAU-D Lauf 5 (N4, Kurzstand „frei_kand nimmt ‚Meile‘ im Namen aus“): 13 Läden in eine Nebenstraße der Hafenvorstadt („… mit der Meile, Nebenstraße 2“) → L8 muss anschlagen
    # Grenzfall (Prüfer N4/N5 Befund 3): genau 13 gezählte Läden (12 erlaubt) → Befund; genau 12 → kein Befund
    NB_ = 'Hafenvorstadt mit der Meile, Nebenstraße 2'; GGn = {g['id']: g['nutzung'] for g in D['grundstuecke']}
    zaehlt_ = lambda l: l['lage'] == 'haus' and GGn.get(l.get('grund')) not in (36, 37, 38)
    da_ = sum(1 for l in LD['laeden'] if zaehlt_(l) and l.get('strasse') == NB_)
    nb_ = [i for i, l in enumerate(LD['laeden']) if zaehlt_(l) and l.get('strasse') != NB_ and not frei_strasse(l.get('strasse') or '')]
    lauf('L8', key='L8 Nebenstraße der Meile', f=lambda h: [h['laeden'][i].update(strasse=NB_) for i in nb_[:13 - da_]])
    h12_ = copy.deepcopy(LD); [h12_['laeden'][i].update(strasse=NB_) for i in nb_[:12 - da_]]
    erg['L8 Nebenstraße der Meile, genau 12 (kein Befund)'] = len(pruefe(h12_, D, K, L)['L8']) == len(basis['L8'])
    au_ = [i for i in ei if LD['laeden'][i]['viertel'] == 'Nordvorstadt']
    if len(au_) > 1: lauf('L14', key='L14 außerhalb Kern', f=lambda h: [h['laeden'][au_[k]].update(art='klamotten', x=h['laeden'][au_[0]]['x'] + 5 * k, y=h['laeden'][au_[0]]['y']) for k in (0, 1)])
    ek_ = [i for i, l in enumerate(LD['laeden']) if l['art'] == 'eckladen']
    SRb_ = mp(D['strassenraum']).buffer(0.3); ST_ = Strassen(K, SRb_)
    hl_ = [i for i in ei if ST_.von(LD['laeden'][i].get('grund'), mp(GG[LD['laeden'][i]['grund']]['p']))[1] == 'haupt'] if ei else []
    if hl_: lauf('L23', lambda h: h['laeden'][hl_[0]].update(art='eckladen'))
    if ek_:                                                                                   # Fassung 6: Eckladen neben einen Kiosk; Fläche 400 m²; Bekleidung im Kern auf eine kurze Straße
        ki_ = next((i for i, l in enumerate(LD['laeden']) if l['art'] == 'kiosk'), None)
        if ki_ is not None: lauf('L23', key='L23 Abstand', f=lambda h: h['laeden'][ki_].update(x=h['laeden'][ek_[0]]['x'] + 20, y=h['laeden'][ek_[0]]['y']))
        lauf('L23', key='L23 Fläche', f=lambda h: h['laeden'][ek_[0]].update(flaeche_m2=400))
    bk_ = [i for i, l in enumerate(LD['laeden']) if l['art'] in KERN_FREI_D and l.get('ausbau') == 'D' and l['viertel'] == 'Altstadt']
    # Fassung 7: L24 – eine neue Bekleidung im Kern auf ein Gassen-Grundstück im Kern; L25 – eine neue Bank auf ein Gassen-Grundstück
    SR7_ = mp(D['strassenraum']).buffer(0.3); ST7_ = Strassen(K, SR7_); mk7_ = Point(next(o['p'] for o in L['orte'] if o['n'] == 'Markt mit Rathaus'))
    bel7_ = {l.get('grund') for l in LD['laeden']}
    gasse7_ = next((g['id'] for g in D['grundstuecke'] if g['nutzung'] in (30, 31, 32) and g['id'] not in bel7_ and mp(g['p']).distance(mk7_) < 250 and ST7_.von(g['id'], mp(g['p']))[1] == 'gasse'), None)
    bk7_ = [i for i in bk_ if math.dist((LD['laeden'][i]['x'], LD['laeden'][i]['y']), (mk7_.x, mk7_.y)) <= KERN_R_D]
    if bk7_ and gasse7_ is not None:
        rp7_ = mp(GG[gasse7_]['p']).representative_point()
        lauf('L24', lambda h: h['laeden'][bk7_[0]].update(grund=gasse7_, x=rp7_.x, y=rp7_.y))
        bn7_ = [i for i, l in enumerate(LD['laeden']) if l['art'] == 'bank' and l.get('ausbau') == 'D' and l['lage'] == 'haus']
        if bn7_: lauf('L25', lambda h: h['laeden'][bn7_[0]].update(grund=gasse7_, x=rp7_.x, y=rp7_.y))
    # Fassung 7b: L24 auch mit einer Gasse direkt am Markt (Grundstück bis 12 m vom Platz, Tür an der Gasse – der Fall aus Befund 1/2 des zweiten Prüfers Fassung 7)
    MK7_ = shapely.union_all([Polygon(p_['p']) for p_ in L.get('plaetze', []) if p_.get('art') == 'markt'])
    gm7_ = next((g['id'] for g in D['grundstuecke'] if g['nutzung'] in (30, 31, 32) and mp(g['p']).distance(MK7_) <= 12 and ST7_.von(g['id'], mp(g['p']))[1] == 'gasse'), None)
    if bk7_ and gm7_ is not None:
        rq7_ = mp(GG[gm7_]['p']).representative_point()
        lauf('L24', key='L24 Gasse am Markt', f=lambda h: [h['laeden'].__setitem__(j, dict(l_, grund=None)) for j, l_ in enumerate(h['laeden']) if l_.get('grund') == gm7_] + [h['laeden'][bk7_[0]].update(grund=gm7_, x=rq7_.x, y=rq7_.y)])
    fzi7_ = [i for i, l in enumerate(LD['laeden']) if l.get('ausbau') == 'D' and l.get('grund') in GG and ST7_.von(l['grund'], mp(GG[l['grund']]['p']))[1] == 'fuss']
    if fzi7_: lauf('L26', lambda h: [h['laeden'][i].update(art='klamotten') for i in fzi7_])
    fr = [i for i, l in enumerate(LD['laeden']) if l['lage'] in ('frei', 'ladenzeile')]
    if len(fr) > 1: lauf('L12', lambda h: h['laeden'][fr[1]].update(x=h['laeden'][fr[0]]['x'] + 1, y=h['laeden'][fr[0]]['y']))
    return erg

if __name__ == '__main__':
    import os
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; LD = json.load(open(a[0]))
    D = json.load(open('art/karte3/geo/stand-l2.json')); K = json.load(open('art/karte3/karte.json')); L = json.load(open('art/karte3/lage.json'))
    if '--gegenprobe' in a:
        g = gegenprobe(LD, D, K, L); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E = pruefe(LD, D, K, L); fehl = 0
    for k in ('L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13', 'L14', 'L15', 'L16', 'L17', 'L18', 'L19', 'L20', 'L21', 'L22', 'L23', 'L24', 'L25', 'L26'):
        print('%-4s %3d %s' % (k, len(E[k]), E[k][:5] if E[k] else '')); fehl += len(E[k])
    print('Summe', E['summe']); sys.exit(1 if fehl else 0)
