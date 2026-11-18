# Vorbild: SB7, SB8, SB9, SB12 – Häuser auf den Grundstücken (Lieferung B, bauzettel-haeuser-b.md); Probe 1 (Auftrag 2026-11-17-1858), Probe 2 (-1941), Probe 3 (-2044).
"""Baut Häuser als schlichte Körper aus den Grundstücken eines Stands (art/karte3/geo/stand-l2.json). Ändert den Stand nicht.

Aufruf: python3 tools/karte3/haeuser.py --aus <ordner> [--stellen name:x:y:r,…] [--laeden art/karte3/probe-laeden/laeden.json]   (ohne --stellen: ganze Stadt – Okay 17.11., 23:50 „4. Sehr gut“)
Schreibt <ordner>/haeuser.json: koerper (je Körper: haus, grund, block, nutzung, teil, p, unten, oben, stock, dach, f/fr/fn, tuer, viertel, bausatz, fachwerk,
wohnungen, bewohner, arbeitsplaetze, stellplaetze, laden_moeglich), ersatz_grund (Bahnhofsviertel), durchfahrten (Kasten, breite, hoehe, automatisch),
flaechen (Platte: parkplatz mit zufahrt, spielplatz, kiosk), block_info, bloecke.
**Es gilt der Stand Probe 5 am Ende dieses Kopfs; ältere Absätze sind Verlauf.**
Regeln (Maße: bauzettel-haeuser-b.md, architektur.md Abschnitt 1):
  Probe 2 (Auftrag 2026-11-17-1941, nach der Rückmeldung 19:33 und dem zweiten Prüfer):
  Blockrand (30 Altstadt, 31 Gründerzeit, 32 Hafenvorstadt, 34 Bahnhofsviertel): Haus = Grundstück ∩ Streifen hinter der Front (SB7, SB12: Wände auf den Linien),
    13 m tief (34: 12 m). **Kein Resthof unter 5 m** (Okay 19:41): bliebe hinter dem Haus weniger, wird das Grundstück ganz bebaut – auch an Ecken und Blockköpfen.
    Dach: Altstadt giebelständig bis 11,5 m Front (SB6), sonst und an allen Ecken First längs der Straße (traufständig, SB7); Nicht-Vierecke vorerst flach (18:45).
    Gründerzeit: Seitenflügel an einer Seitengrenze ab 30 m Grundstückstiefe, höchstens halbe Front (bis 6 m), 5 m vor der Rückgrenze (SB7, Lübeck/Dresden).
    Lücken rund 4 % (A23: 2–6 %), fest je Grundstück, nie an Ecken. Durchfahrt 3 × 3,6 m im Erdgeschoss, darüber geht das Haus weiter (architektur.md).
    **Zugang** (Antwort 19:33): jeder Block, dessen Inneres die Straße nicht erreicht, bekommt eine Durchfahrt durch das Haus mit der längsten Front am Hof.
    Bahnhofsviertel (Antwort 19:33 „Blockrand wie Gründerzeit“): die Blöcke werden hier für die Probe mit geo_teilung2 wie Gründerzeit geteilt (ersatz_grund);
    der Stand bleibt unverändert.
  33 Siedlung der 30er: kleines Haus hinter 5 m Vorgarten (SB9).
  35 Platte (Antwort 19:33 „orientiere dich an den Referenzen“; art/vorbilder/archiv-1111/23, Schrägluftbild ohne Maßstab – Maße unten sind Annahmen):
    der Block wird in Höfe von rund 100 m geteilt, je Hof vier Riegel am Rand mit offenen Ecken, eine Seite offen (U-Form, P1: 3–6 Riegel um einen Hof);
    Platte Ost: im Hof an der Endstelle statt der Riegel eine Gruppe aus vier Punkthochhäusern (10–11 Geschosse) und einem mit 18 (P3), gerade zum Block.
  39 Sonderfläche: Platzhalter-Körper (Antwort 18:45).   36–38 Gewerbe, Hafen, Speicher: noch nicht in der Probe.
  Probe 3 (Auftrag 2026-11-17-2044; Entscheidungen 20:06, 20:17, 20:32; Quellen: verbindungen-karte3-haeuser.md):
    Haus höchstens 16 m tief: ganz bebaut nur bis 16 m Grundstückstiefe, sonst Haus = min(13, Tiefe − 5 m), damit der Resthof genau 5 m hat.
    Hof je Block: hat ein Block danach keinen Hof (50 m², 6 m breit), werden seine Reihenhäuser ab 13 m Grundstückstiefe auf Tiefe − 5 m gekürzt (mindestens 8 m).
    Eckhaus ab 200 m² mit zwei Fronten ab je 12 m: zwei Flügel, geteilt auf der Winkelhalbierenden der beiden Fronten, je eigener Körper mit Dach längs der eigenen Front.
    Einfahrt (Feuerwehr-Richtlinie: über 12 m lang zwischen Wänden 3,5 m breit, 3,5 m hoch): automatisch 3,5 × 3,6 m an der Hausseite; Altstadt 1,5 m (Durchgang);
      von Hand 3,5 m, Altstadt 2,5 m (alte Hofdurchfahrt 2,30 m). Außerhalb der Altstadt bekommt jeder Block, in dessen größten Hof kein Auto kommt, eine Einfahrt.
    Felder je Haus (Antwort 20:32 „5. Ja“): wohnungen = Wohnfläche ÷ 65 m² (Wohnfläche = 0,8 × Geschossfläche ohne Laden-Erdgeschoss), bewohner = 1,9 je Wohnung,
      arbeitsplaetze = Laden-Erdgeschoss im Eckhaus ÷ 40 m², stellplaetze auf dem Grundstück (Siedlung 1); Hof-Stellplätze je Block mit Einfahrt für Autos.
    Platte (20:06: „fast geschlossene Vierecke aus vier Riegeln“, kartenregeln P3, P6): Höfe von rund 105 m, je Hof vier Riegel 12 m tief, Ecklücken 8 m,
      24 m zwischen den Höfen (Wohnweg und Parkplatz); Platte Ost: Hochhauszeile im Streifen zur Endstelle (vier mit 10–11, eins mit 18 am nächsten),
      25 m auseinander; Flächen (nur Daten und Planbild): Parkplätze an den Riegeln, Spielplatz im Hof, Kiosk an der Hochhauszeile.
  Probe 5 (Auftrag 2026-11-17-2146, „Ich verlasse mich auf deine Recherche“ – eigene Entscheidungen nach den Quellen):
    Eckhaus: je gerades Frontstück ein Dach-Viereck direkt an der Frontlinie (eckdach), Rest flacher Zwickel zum Hof; Frontstücke über 26 m geteilt.
    Einfahrt: lichte Höhe = Erdgeschoss-Höhe, höchstens 3,6 m (Bahnhofsviertel 3,3 m); alte Einfahrt der Altstadt 2,5 × 2,8 m; Durchgang 1,5 × 2,4 m;
      das Erdgeschoss daneben bleibt geschosshoch. Keine Laden-Arbeitsplätze (21:27), nur laden_moeglich.
    Platte: Hochhausgruppe drei vorn, zwei dahinter (22–25 m Abstand); Parkplätze als Taschen, 16 m breit (Fahrgasse und zwei Reihen), mit Zufahrt am Blockrand:
      eine zwischen Hochhausgruppe und Höfen, eine in jeder Gasse zwischen zwei Höfen; Ziel mindestens 0,25 Plätze je Wohnung, der Rest parkt am Bordstein.
  Probe 6 (Auftrag 2026-11-17-2210, Bauzettel „Gehrungs-Streifen“, Okay „Los“): Eckdach = Band entlang der ganzen Front, an Ecken und Knicken auf Gehrung (gehrung);
    eckdach (Probe 5) wird nicht mehr benutzt. Parktaschen höchstens 50 m, jede mit eigener Zufahrt; Reste neben dem Durchgang zugemauert.
  Probe 7 (Auftrag 2026-11-17-2235, „Mach ein Flachdach, dieses soll eine Terasse für Wohnungen am nebenhaus werden“): Stücke eines Eckhauses ohne sauberes Dach und
    flache Reste an der Straße werden Dachterrassen (terrasse_oder, terrassen): ein Geschoss unter dem höchsten Nachbarkörper, terrasse_fuer = dessen Haus."""
import json, sys, os, math, zlib, numpy as np, shapely, shapely.ops
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pruef_haeuser as PH
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely import affinity

EG = {30: 4.2, 31: 4.2, 32: 4.2, 33: 3.3, 34: 3.3, 35: 2.8, 38: 4.5}; OG = {30: 3.6, 31: 3.6, 32: 3.6, 33: 2.9, 34: 2.9, 35: 2.8, 38: 3.5}   # 38 Speicher: eigene Wahl (Speicher 5–7 Geschosse, 18–27 m)
STOCK = {30: (3, 4), 31: (4, 5), 32: (3, 5), 33: (1, 2), 34: (4, 5), 35: (5, 6), 38: (5, 7)}
TIEFE = {30: 13.0, 31: 13.0, 32: 12.0, 34: 12.0, 38: 24.0}      # Speicher 24 m (Stadt v2, eigene Wahl im Bereich 20–30 m)
BLOCKRAND = (30, 31, 32, 34); REST_MIN = 5.0; GIEBEL_MAX = 11.5
ART = {30: 'kern', 31: 'altbau', 32: 'mitte', 33: 'einfach', 34: 'einfach', 35: 'platte', 36: 'halle', 37: 'halle', 38: 'hinterhaus', 39: 'kesselhaus'}
BAUSATZ = {30: 'Giebelhaus', 31: 'Gründerzeit', 32: 'Gründerzeit einfach', 33: 'Siedlungshaus', 34: 'Nachkriegsbau', 35: 'Platte', 36: 'Halle', 37: 'Halle', 38: 'Speicher/Hafen', 39: 'Einzelstück'}
DACH = {30: 'rot', 31: 'braun', 32: 'braun', 33: 'rot', 34: 'rot', 35: 'flach', 36: 'grau', 37: 'grau', 38: 'rot', 39: 'grau'}
DF_H = 3.6; T_MAX = 16.0; HOF_MIN = 50.0; HOF_BREIT = 6.0
def df_breite(n, auto): return (1.5 if n == 30 else 3.5) if auto else (2.5 if n == 30 else 3.5)
WOHNUNG_M2 = 65.0; WOHN_ANTEIL = 0.8; PERSONEN = 1.9; LADEN_M2 = 40.0

def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))
def wuerfel(*k): return zlib.crc32(repr(k).encode()) % 1000 / 1000.0      # fest je Grundstück: gleiche Karte = gleiche Häuser
def ring(P):
    r = [[round(x, 2), round(y, 2)] for x, y in P.exterior.coords[:-1]]
    return [q for i, q in enumerate(r) if q != r[i - 1]]
def teile(G): return [g for g in getattr(G, 'geoms', [G]) if g.geom_type == 'Polygon' and g.area > 4]
def hoehe_haus(n, st): return round(EG[n] + (st - 1) * OG[n], 2)

def laengstes(front):
    best = None
    for l in getattr(front, 'geoms', [front]):
        if l.geom_type != 'LineString': continue
        c = list(l.coords)
        for a, b in zip(c, c[1:]):
            d = math.dist(a, b)
            if best is None or d > best[0]: best = (d, a, b)
    return best

def satteldach(P, quer_zu=None, laengs=None, neigung=40):
    """Satteldach nur auf Vierecken (der Motor kann es nur dort). First längs der gegebenen Richtung."""
    if vier_punkte(P) is None: return {}                                 # gleiches Maß wie das Dach-Viereck (Probe 7)
    d = laengs if laengs else (-quer_zu[1], quer_zu[0])
    return dict(f=1, fr=[round(d[0], 3), round(d[1], 3)], fn=neigung)

def _segs(L):
    for l in getattr(L, 'geoms', [L]):
        if l.geom_type == 'LineString':
            c = list(l.coords)
            for a, b in zip(c, c[1:]):
                if a != b: yield a, b

def bahnhof_teilung(D, bloecke):
    """Bahnhofsviertel als Blockrand: teilt die gewählten Blöcke der Nutzung 34 wie Gründerzeit (geo_teilung2). Gibt Ersatz-Grundstücke zurück; der Stand bleibt."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import geo_teilung as GT, geo_teilung2 as GT2
    K = json.load(open('art/karte3/karte.json')); NZ = {u['code']: u for u in K['nutzungen']}; Z_, S = GT.zugang(K, D); ZB = Z_.buffer(GT.AN); shapely.prepare(ZB)
    aus = []; gid = 900000
    for b in D['bloecke']:
        if b['nutzung'] != 34 or b['id'] not in bloecke: continue
        Pb = GT.vv(b['p']); u_ = dict(NZ[31], code=31)
        for g in GT2.haare_weg(GT2.teile_block(Pb, u_, ZB)):
            gid += 1; aus.append(dict(id=gid, block=b['id'], nutzung=34, art=g['art'], p=GT._vl(g['P'])))
    return aus

def baue(D, Z, L, stellen=None, M=3.0, LD=None):
    SR = mp(D['strassenraum']); G0 = {g['id']: g for g in D['grundstuecke']}
    VPL = [mp(b['p']) for b in D['bloecke'] if b.get('platz') == 'Bahnhofsvorplatz']             # Häuser mit Front zum Bahnhofsvorplatz (Fragerunde 18.11., 20:36: „Häuser mit Front zum Platz“)
    SRb = (shapely.union_all([SR] + VPL) if VPL else SR).buffer(0.3); shapely.prepare(SRb)
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    BL = {b['id']: b for b in D['bloecke']}; BP = {i: mp(b['p']) for i, b in BL.items()}
    wahl = {i for i, P in BP.items() if any(P.distance(Point(x, y)) < r for _, x, y, r in stellen)} if stellen else set(BP)
    ERS = bahnhof_teilung(D, wahl); ersetzt = {g['block'] for g in ERS}
    LL = (LD or {}).get('laeden', []); EIGEN = {l['grund'] for l in LL if l['lage'] == 'eigener_bau'}       # Läden (Auftrag 2026-11-17-2350): eigene Bauten statt Wohnhaus
    LADEN_AUF = {}
    for l in LL:
        if l['lage'] != 'haus': continue
        gid = l['grund']
        if G0.get(gid, {}).get('block') in ersetzt:                       # Bahnhofsviertel: Teil-Grundstück an der Stelle des Ladens
            pt = Point(l['x'], l['y']); kand_ = [r for r in ERS if r['block'] == G0[gid]['block'] and r['art'] != 'hof']
            if kand_: gid = min(kand_, key=lambda r: mp(r['p']).distance(pt))['id']
        LADEN_AUF.setdefault(gid, []).append(l)
    MEIDEN = {}                                                            # Grundrisse der Läden auf Platte-Blöcken: Riegel und Türme weichen aus
    for l in LL:
        if l.get('p') and l['lage'] == 'flaeche': MEIDEN.setdefault(l['block'], []).append(Polygon(l['p']))
    GR = [g for g in D['grundstuecke'] if g['block'] in wahl and g['block'] not in ersetzt] + ERS
    endstelle = Point(next(o['p'] for o in L['orte'] if 'Endstelle' in o['n']))
    FL = []; BINFO = {}
    def felder(K, DFK, BP):
        """Wohnungen, Bewohner, Arbeitsplätze, Stellplätze je Haus (Annahmen im Kopf); Hof-Stellplätze je Block mit Einfahrt für Autos."""
        hs = {}
        for k in K: hs.setdefault(k['haus'], []).append(k)
        for hid, kk in hs.items():
            n = kk[0]['nutzung']
            if kk[0]['teil'] == 'platzhalter':
                for k in kk: k.update(wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=0)
                continue
            laden = bool(kk[0].get('laden')) and not kk[0].get('laden_leer')       # Laden im Erdgeschoss (laeden.json, Auftrag 2026-11-17-2350)
            if kk[0]['teil'] in ('ladenbau', 'hofbau'):
                for k in kk: k.update(wohnungen=0, bewohner=0, arbeitsplaetze=max(1, round(sum(Polygon(x['p']).area for x in kk) / 40)) if k['teil'] != 'ladenbau' or k.get('bauart') != 'dach' else 2, stellplaetze=0)
                continue
            gf = sum(Polygon(k['p']).area * k['stock'] for k in kk if k['teil'] != 'og') + sum(Polygon(k['p']).area * (k['stock'] - 1) for k in kk if k['teil'] == 'og')
            eg = sum(Polygon(k['p']).area for k in kk if k['teil'] in ('vorder', 'eg'))
            if n in (36, 37, 38):                                              # Halle, Hafen, Speicher: keine Wohnungen, 1 Arbeitsplatz je 100 m² Grundfläche (eigene Wahl)
                for k in kk: k.update(wohnungen=0, bewohner=0, arbeitsplaetze=max(1, round(sum(Polygon(x['p']).area for x in kk if x['teil'] != 'og') / 100)), stellplaetze=0)
                continue
            wo = 1 if n == 33 else max(1, round(WOHN_ANTEIL * (gf - (eg if laden else 0)) / WOHNUNG_M2))
            ap = max(1, round(min(eg, 400) / LADEN_M2)) if laden else 0    # 1 je 40 m² Laden (eigene Wahl), höchstens das Erdgeschoss bis 400 m²
            for k in kk: k.update(laden_moeglich=bool(kk[0].get('eck') and n in BLOCKRAND), wohnungen=wo, bewohner=round(wo * PERSONEN), arbeitsplaetze=ap, stellplaetze=1 if n == 33 else 0)
        for bid in wahl:
            if BL[bid]['nutzung'] not in BLOCKRAND: continue
            alle = [Polygon(k['p']).buffer(0) for k in K if k['block'] == bid]
            eg_ = [Polygon(k['p']).buffer(0) for k in K if k['block'] == bid and k['teil'] != 'og']
            einf = BL[bid]['nutzung'] != 30 and PH.autozugang(BP[bid], eg_, SRb)                      # Altstadt: Parken am Bordstein (20:32)
            fr = BP[bid].difference(shapely.union_all(alle).buffer(0.05)) if alle else BP[bid]
            hof = max((q.area for q in getattr(fr, 'geoms', [fr])), default=0)
            BINFO[bid] = dict(nutzung=BL[bid]['nutzung'], auto_in_den_hof=bool(einf), hof_m2=round(hof), hof_stellplaetze=int(hof * 0.5 / 25) if einf else 0)   # halbe Hoffläche, 25 m² je Platz (Annahme)
    DF0 = {}
    for d in D.get('durchfahrten', []): DF0.setdefault(d['block'], []).append(Point(d['p']))

    def lauf(auto):
        K = []; DFK = []; FL.clear()
        def koerper(haus, g, teil, P, unten, oben, stock, **kw):
            if kw.get('f'):                                               # der Motor baut das Satteldach nur auf genau vier Punkten (Prüfer Probe 6, Nr. 1)
                P4 = vier_punkte(P)                                       # Wände bleiben genau; das Dach sitzt als Viereck (dachp) darauf – haeuser_probe.py macht daraus einen eigenen Körper
                if P4 is not None: kw['dachp'] = ring(P4)
                else:
                    [kw.pop(x) for x in ('f', 'fr', 'fn')]; kw['dach'] = 'flach'
                    if kw.get('eck') and teil == 'vorder': teil = 'terrasse'                  # Eckstück ohne Dach-Viereck: Terrasse (22:35)
            K.append(dict(haus=haus, grund=g['id'], block=g['block'], nutzung=g['nutzung'], teil=teil, p=ring(P), unten=round(unten, 2), oben=round(oben, 2), stock=stock,
                          art=ART[g['nutzung']], dach=kw.pop('dach', DACH[g['nutzung']]), viertel=BL[g['block']].get('viertel'), bausatz=BAUSATZ[g['nutzung']], k=1, **kw))
        for g in GR:
            if g['art'] == 'hof' and not LADEN_AUF.get(g['id']): continue
            n = g['nutzung']; P = mp(g['p']); P = max(teile(P), key=lambda q: q.area) if teile(P) else None
            if P is None: continue
            if g['id'] in EIGEN: continue                                      # eigener Bau eines Ladens (ladenbauten)
            if n in (36, 37):                                                  # Halle (Bauzettel Häuser: Gewerbe 1–2, Hafen 1 Geschoss, flach; 6 m vom Rand, eigene Wahl)
                Q = P.buffer(-6, join_style=2); Q = max(teile(Q), key=lambda q: q.area) if teile(Q) else None
                if Q is None or Q.area < 60: continue
                Q = Q.simplify(1.0); st = 1 if n == 37 else 1 + (wuerfel(g['id'], 'h') < .4); hh = (9.0 if n == 37 else 6.0 if st == 1 else 9.0)
                t_ = Q.exterior.interpolate(Q.exterior.project(shapely.ops.nearest_points(SR, Q.centroid)[0])); z = hoehe(t_.x, t_.y)
                koerper('H%d' % g['id'], g, 'vorder', Q, z, z + hh, st, tuer=[round(t_.x, 2), round(t_.y, 2)], dach='grau'); continue
            if g['art'] == 'hof' and LADEN_AUF.get(g['id']):                   # Werkstatt oder Lager im Hof: Hofbau (Schuppen), 1 Geschoss
                Q = P.buffer(-1.5, join_style=2); Q = max(teile(Q), key=lambda q: q.area) if teile(Q) else None
                if Q is not None and Q.area > 30:
                    Q = Q.minimum_rotated_rectangle.intersection(Q); Q = max(teile(Q), key=lambda q: q.area); Q = vier_punkte(Q) or Q
                    if Q.area > 400: Q = affinity.scale(Q, (400 / Q.area) ** .5, (400 / Q.area) ** .5)
                    if Q.difference(P.buffer(-0.5)).area > 0.05: Q = max(teile(Q.intersection(P.buffer(-0.5, join_style=2))), key=lambda q: q.area)   # im eigenen Hof bleiben
                    c_ = Q.centroid; z = hoehe(c_.x, c_.y); t_ = Q.exterior.interpolate(Q.exterior.project(shapely.ops.nearest_points(SR, c_)[0]))
                    K.append(dict(haus='W%d' % g['id'], grund=g['id'], block=g['block'], nutzung=g['nutzung'], teil='hofbau', p=ring(Q), unten=round(z, 2), oben=round(z + 4.0, 2), stock=1,
                                  art='schuppen', dach='flach', viertel=BL[g['block']].get('viertel'), bausatz='Hofbau', k=1, tuer=[round(t_.x, 2), round(t_.y, 2)]))
                continue
            if n == 39:                                                   # Platzhalter: schlichter Körper in ungefährer Größe (Antwort 18:45)
                for q in teile(P.buffer(-6, join_style=2))[:1]:
                    c = q.representative_point(); z = hoehe(c.x, c.y); koerper('P%d' % g['id'], g, 'platzhalter', q.simplify(0.5), z, z + 12, 3, dach='grau')
                continue
            if n == 35: _platte(g, P, hoehe, koerper, endstelle, BL[g['block']].get('viertel') == 'Platte Ost' and P.distance(endstelle) < 100, FL, MEIDEN.get(g['block'], [])); continue
            front = P.boundary.intersection(SRb)
            if g['art'] == 'durch':                                           # von Straße zu Straße: Haus an der längeren Front, hinten Hof mit Tor zur zweiten Straße
                fs = [l for l in getattr(shapely.ops.linemerge(front) if front.geom_type == 'MultiLineString' else front, 'geoms', [front]) if l.geom_type == 'LineString']
                if fs: front = max(fs, key=lambda l: l.length)
            lg = laengstes(front)
            if lg is None or front.length < 2: continue
            _, a, b = lg; L_ = math.dist(a, b); d = ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_); nrm = (-d[1], d[0]); c = P.centroid
            if (c.x - a[0]) * nrm[0] + (c.y - a[1]) * nrm[1] < 0: nrm = (-nrm[0], -nrm[1])
            T = PH.tiefe(P, front)                                                # Grundstückstiefe hinter der Front (auch innen gemessen)
            haus = 'G%d' % g['id']; eck = g['art'] == 'eck'
            if n == 33:                                                           # Siedlungshaus: 5 m Vorgarten, 9,5 m tief, seitlich 3 m frei
                Q = front.buffer(14.5).intersection(P).difference(front.buffer(5.0)).intersection(P.buffer(-3, join_style=2).union(front.buffer(14.5).intersection(P).difference(P.boundary.difference(front.buffer(1)).buffer(3))))
                Q = max(teile(Q), key=lambda q: q.area) if teile(Q) else None
                if Q is None: continue
                Q = Q.minimum_rotated_rectangle.intersection(Q).simplify(0.2); st = 1 + (wuerfel(g['id'], 's') < .5)
                t_ = Q.exterior.interpolate(Q.exterior.project(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))); z = hoehe(t_.x, t_.y)
                koerper(haus, g, 'vorder', Q, z, z + hoehe_haus(n, st), st, tuer=[round(t_.x, 2), round(t_.y, 2)], **satteldach(Q, laengs=d, neigung=45)); continue
            if not eck and wuerfel(g['id'], 'luecke') < 0.04 and not LADEN_AUF.get(g['id']): continue   # Baulücke (A23: 2–6 %), nie auf einem Ladengrundstück
            voll = T <= (12.95 if g['block'] in hofnot and not eck else T_MAX if n != 38 else 26.0)     # ganz bebaut nur bis 16 m (20:06; Speicher bis 26 m); im Block ohne Hof bis 13 m
            t = TIEFE[n] if voll else max(8.0, min(TIEFE[n], T - REST_MIN - 0.5))  # sonst Resthof mindestens 5 m (Okay 19:41), 0,5 m Reserve für schräge Rückgrenzen
            V = P if voll else front.buffer(t).intersection(P)
            V = max(teile(V), key=lambda q: q.area) if teile(V) else None
            if V is None: continue
            if not voll:
                V = V.simplify(0.05).intersection(P); V = max(teile(V), key=lambda q: q.area)
                rest = P.difference(V.buffer(0.05))                                # an Ecken kann trotzdem nur ein Streifen bleiben (Meldung 19:35, Bild 3)
                rr = PH.streif_radius(P, T)
                def streifen(V):
                    r_ = P.difference(V.buffer(0.05)); st_ = r_.difference(r_.buffer(-rr, join_style=2).buffer(rr, join_style=2))
                    return [q for q in getattr(st_, 'geoms', [st_]) if q.area > 2]
                tt = t
                while streifen(V):                                                 # Streifen unter 5 m (Meldung 19:35): ans Haus, solange es höchstens 16 m tief wird,
                    V2 = V.union(shapely.union_all(streifen(V)).buffer(0.02)).intersection(P); V2 = max(teile(V2), key=lambda q: q.area)
                    if PH.tiefe(V2, front) <= T_MAX and not streifen(V2): V = V2; break
                    tt -= 0.5                                                      # sonst das Haus flacher machen (höchstens bis 8 m)
                    if tt < 8: break
                    V = max(teile(front.buffer(tt).intersection(P).simplify(0.05).intersection(P)), key=lambda q: q.area); t = tt
                if streifen(V) and T <= T_MAX: V = P; voll = True                 # schmal und schräg: dann ganz bebaut (bis 16 m)
            lo, hi = STOCK[n]; st = lo + int(wuerfel(g['id'], 'st') * (hi - lo + 1)); st = min(hi, st + (1 if eck and n == 30 else 0))
            dfs = [q for q in DF0.get(g['block'], []) + auto.get(g['id'], []) if P.boundary.distance(q) < 0.5 and front.distance(q) < 0.5]
            ist_auto = {id(q) for q in auto.get(g['id'], [])}
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if any(Point(m).distance(q) < 3.5 for q in dfs): v = min(4.5, L_ / 2 - .8); m = (m[0] + d[0] * v, m[1] + d[1] * v)
            z = hoehe(m[0] - nrm[0] * 1.5, m[1] - nrm[1] * 1.5); H = hoehe_haus(n, st)
            giebel = n == 30 and not eck and front.length <= GIEBEL_MAX           # giebelständig nur auf schmalen Altstadtgrundstücken (SB6, SB7)
            if eck:                                                               # Dach des Eckhauses längs der längsten Front (als Gruppe gemessen, wie die Prüfung)
                fg = sorted(PH._fronten(front, mind=0), key=lambda f: -f[0])
                if fg: d = fg[0][1]
            dach = satteldach(V, laengs=nrm if giebel else d, neigung=50 if giebel else 35 if n == 30 else 30)
            info = dict(tuer=[round(m[0], 2), round(m[1], 2)], fachwerk=bool(n == 30 and wuerfel(g['id'], 'fw') < 0.45), durchfahrt=[[round(q.x, 2), round(q.y, 2)] for q in dfs],
                        voll=voll, eck=eck, tiefe=round(T if voll else t, 1), front=round(L_, 1), mitte=[round((a[0] + b[0]) / 2, 2), round((a[1] + b[1]) / 2, 2)])
            if dfs:                                                                # Erdgeschoss mit Lücke, darüber das ganze Haus
                kasten = []; tk = (T if voll else t) + 1; hd = 0.0
                for q in dfs:
                    fl = laengstes(front.intersection(q.buffer(4))) or lg; dd = ((fl[2][0] - fl[1][0]) / fl[0], (fl[2][1] - fl[1][1]) / fl[0]); nn = (-dd[1], dd[0])
                    if (c.x - q.x) * nn[0] + (c.y - q.y) * nn[1] < 0: nn = (-nn[0], -nn[1])
                    pt = lambda s, u: (q.x + dd[0] * s + nn[0] * u, q.y + dd[1] * s + nn[1] * u)
                    au = id(q) in ist_auto; w = df_breite(n, au); s0 = 0.0
                    if au:                                                         # automatisch: bündig ans Ende des Hauses längs der Front (Prüfer 3: kein Reststück);
                        ss = [(x - q.x) * dd[0] + (y - q.y) * dd[1] for x, y in V.exterior.coords]; Pb_ = P.buffer(0.05); best_ = None
                        for anf, ri in ((min(ss) + w / 2, 1), (max(ss) - w / 2, -1)):   # an schräger Seitengrenze einrücken, bis der Kasten auf dem eigenen Grundstück liegt; das Ende mit weniger Einrücken
                            for k_ in range(17):
                                sx = anf + 0.25 * k_ * ri
                                if Pb_.contains(Polygon([pt(sx - w / 2, 0.2), pt(sx + w / 2, 0.2), pt(sx + w / 2, min(T, tk) - 0.3), pt(sx - w / 2, min(T, tk) - 0.3)])): break
                            if best_ is None or k_ < best_[0]: best_ = (k_, sx)
                        s0 = best_[1]
                    kq = Polygon([pt(s0 - w / 2, -.5), pt(s0 + w / 2, -.5), pt(s0 + w / 2, tk), pt(s0 - w / 2, tk)]); kasten.append(kq); hd = EG[n]                                   # Erdgeschoss bleibt geschosshoch; die lichte Höhe steht in der Durchfahrt
                    DFK.append(dict(block=g['block'], haus=haus, z=round(z, 2), kasten=ring(kq), automatisch=au, nutzung=n, breite=w, hoehe=2.4 if w == 1.5 else 2.8 if w == 2.5 else min(DF_H, EG[n])))
                for q in [x for x in getattr(V.difference(shapely.union_all(kasten)), 'geoms', [V.difference(shapely.union_all(kasten))]) if x.geom_type == 'Polygon' and x.area > 0.5]:
                    koerper(haus, g, 'eg', q.simplify(0.02), z, z + hd, 1, dach='flach', **info)                                # auch schmale Reste: zugemauert (Runde 6)
                koerper(haus, g, 'og', V, z + hd, z + H, st, **info, **dach)
            else:
                if eck and not (dach and PH._fronten(front) and len(PH._fronten(front)) < 2):     # Eckhaus (Runde 5): Dächer von der Frontlinie aus, Rest flacher Zwickel zum Hof
                    ed = gehrung(V, front, T if voll else t)
                    if not any(t_ == 'vorder' for _, t_, _ in ed): ed = [(V, 'vorder', d)]        # Eckgrundstück fast ohne Front: ein Körper wie ein Reihenhaus
                    if front.length >= 6: ed = [(Qv, terrasse_oder(Qv, teil_, dd, front, n), dd) for Qv, teil_, dd in ed]   # 22:35: was kein sauberes Dach wird, wird Terrasse
                    ed = [(Qv, 'terrasse' if t_ == 'vorder' and front.length >= 6 and vier_punkte(Qv) is None else t_, dd) for Qv, t_, dd in ed]
                    for nr_, (Qv, teil_, dd) in enumerate(ed, 1):
                        koerper(haus, g, teil_, Qv, z, z + H, st, **(dict(fluegel=nr_) if teil_ == 'vorder' else {}), **info, **(satteldach(Qv, laengs=dd, neigung=35 if n == 30 else 30) if teil_ == 'vorder' else {'dach': 'flach'}))
                else: koerper(haus, g, 'vorder', V, z, z + H, st, **info, **dach)
            if n == 31 and not eck and not voll and T >= 30 and L_ >= 12:        # Seitenflügel: halbe Front (höchstens 6 m), 5 m vor der Rückgrenze
                w = min(L_ / 2, 6.0); s0 = 0 if wuerfel(g['id'], 'fl') < .5 else L_ - w
                if not any(abs((q.x - a[0]) * d[0] + (q.y - a[1]) * d[1] - (s0 + w / 2)) < w / 2 + 2 for q in dfs):
                    pt = lambda s, u: (a[0] + d[0] * s + nrm[0] * u, a[1] + d[1] * s + nrm[1] * u)
                    hinten = [LineString(ab) for ab in _segs(P.boundary.difference(front.buffer(1))) if abs((ab[1][0] - ab[0][0]) * d[0] + (ab[1][1] - ab[0][1]) * d[1]) > 0.7 * math.dist(*ab) and front.distance(LineString(ab)) > 8]
                    F = Polygon([pt(s0, t), pt(s0 + w, t), pt(s0 + w, T), pt(s0, T)]).intersection(P).difference(V.buffer(0.01))
                    if hinten: F = F.difference(shapely.union_all(hinten).buffer(5.0))
                    if dfs: F = F.difference(shapely.union_all(kasten).buffer(0.6))     # nicht in die Durchfahrt (Stadt 18.11.: H8)
                    for q in sorted(teile(F), key=lambda q: -q.area)[:1]:
                        if q.area > 30 and q.distance(V) < 0.1: koerper(haus, g, 'fluegel', q.simplify(0.05), z, z + hoehe_haus(n, st - 1), st - 1, dach='flach')
        return K, DFK

    hofnot = set()
    def hat_hof(bid, K):
        alle = [Polygon(k['p']).buffer(0) for k in K if k['block'] == bid]
        if not alle: return True
        fr = BP[bid].difference(shapely.union_all(alle).buffer(0.05))
        return any(q.area >= HOF_MIN and not q.buffer(-HOF_BREIT / 2).is_empty for q in getattr(fr, 'geoms', [fr]))
    def zugang(K, auto):
        neu = 0
        for bid in sorted(wahl):                                               # Zugang: Block-Inneres ohne Weg zur Straße → Durchfahrt (Antwort 19:33)
            if BL[bid]['nutzung'] not in BLOCKRAND: continue
            eg = [Polygon(k['p']).buffer(0) for k in K if k['block'] == bid and k['teil'] != 'og']
            if not eg: continue
            frei = BP[bid].difference(shapely.union_all(eg).buffer(0.05))
            nb = BL[bid]['nutzung']; braucht_auto = nb != 30 and not PH.autozugang(BP[bid], eg, SRb)      # Gründerzeit & Co.: Einfahrt für Autos (20:32)
            for q in getattr(frei, 'geoms', [frei]):
                if q.area < 60: continue
                if not braucht_auto and q.boundary.intersection(SRb).length >= (1.2 if nb == 30 else 2.5): continue
                if braucht_auto and q.area < max(x.area for x in getattr(frei, 'geoms', [frei])): continue
                braucht_auto = False
                kand = [k for k in K if k['block'] == bid and k['teil'] == 'vorder' and not k.get('eck') and Polygon(k['p']).distance(q) < 0.3 and k['grund'] not in auto]
                if not kand: continue
                k = max(kand, key=lambda k: (not k['voll'], k['front']))
                g_ = next(x for x in GR if x['id'] == k['grund']); Pg = mp(g_['p']); fr_ = Pg.boundary.intersection(SRb); lg_ = laengstes(fr_)
                if lg_ is None: continue
                _, a_, b_ = lg_; d_ = ((b_[0] - a_[0]) / lg_[0], (b_[1] - a_[1]) / lg_[0]); w = df_breite(BL[bid]['nutzung'], True)
                auto.setdefault(k['grund'], []).append(Point(a_[0] + d_[0] * (w / 2 + 0.15), a_[1] + d_[1] * (w / 2 + 0.15)))   # an der Hausseite (20:17 „3. Ja“)
                neu += 1
        return neu
    auto = {}; K, DFK = lauf(auto)
    if zugang(K, auto): K, DFK = lauf(auto)
    hofnot.update(b for b in wahl if BL[b]['nutzung'] in BLOCKRAND and not hat_hof(b, K))                 # Hof je Block (20:06)
    if hofnot:
        K, DFK = lauf(auto)
        if zugang(K, auto): K, DFK = lauf(auto)
    terrassen(K)
    for k in K:                                                            # Läden im Erdgeschoss (Feld laden am Haus)
        ls = LADEN_AUF.get(k['grund'], [])
        if ls and k['teil'] in ('vorder', 'og', 'eg', 'terrasse', 'zwickel', 'hofbau'): k.update(laden=ls[0]['id'], laeden=[x['id'] for x in ls], laden_art=ls[0]['art'], laden_name=ls[0].get('name'), laden_leer=ls[0].get('leer', False))
    PB = [(i, Polygon(k['p'])) for i, k in enumerate(K) if k['teil'] in ('riegel', 'hochhaus')]
    for l in LL:                                                           # Ladenzeile der Platte: im Erdgeschoss des nächsten Riegels oder Hochhauses (höchstens 25 m)
        if l['lage'] != 'ladenzeile' or l.get('block') not in wahl: continue
        pt = Point(l['x'], l['y']); kand_ = [(q.distance(pt), i) for i, q in PB if K[i]['block'] == l['block']]
        if kand_ and min(kand_)[0] <= 25:
            k = K[min(kand_)[1]]; k.setdefault('laeden', []).append(l['id']); k.setdefault('laden', l['id']); k.setdefault('laden_art', l['art']); k.setdefault('laden_name', l.get('name'))
        else:                                                              # kein Haus in der Nähe (Riegel weichen aus): eigener kleiner Pavillon an der Stelle
            K += ladenbauten([dict(l, lage='frei')], hoehe, BL, G0)
    K += ladenbauten(LL, hoehe, BL, G0, meide=shapely.union_all([shapely.make_valid(Polygon(k['p'])).buffer(0) for k in K]))
    felder(K, DFK, BP)
    return dict(stand='art/karte3/geo/stand-l2.json', bloecke=sorted(wahl), koerper=K, ersatz_grund=ERS, durchfahrten=DFK, auto_durchfahrten=sum(len(v) for v in auto.values()),
                hof_gekuerzt=sorted(hofnot), flaechen=FL, block_info=BINFO)

def terrasse_oder(Q, teil, d, front, n):
    """Entscheidung 17.11., 22:35 („Mach ein Flachdach, dieses soll eine Terasse für Wohnungen am nebenhaus werden“): ein Stück eines Eckhauses, das kein sauberes
    Satteldach trägt (kein Viereck mit vier Punkten, kürzer als 5 m, flacher als 4,5 m, First quer, liegt nicht an der Front), oder ein flacher Rest an der Straße
    wird Dachterrasse. Gibt den Teil-Namen zurück ('vorder', 'zwickel' oder 'terrasse')."""
    an_strasse = front.intersection(Q.buffer(0.2)).length
    if teil == 'zwickel': return 'terrasse' if an_strasse > 0.5 else 'zwickel'
    if vier_punkte(Q) is None: return 'terrasse'
    nq = (-d[1], d[0]); pa = [x * d[0] + y * d[1] for x, y in Q.exterior.coords]; pq = [x * nq[0] + y * nq[1] for x, y in Q.exterior.coords]
    lang, tief = max(pa) - min(pa), max(pq) - min(pq)
    an = sum(math.dist(*ab) for ab in PH._segs(front.intersection(Q.buffer(0.3))) if abs(PH._richtung(*ab)[0] * d[0] + PH._richtung(*ab)[1] * d[1]) > 0.9)
    if lang < 4.9 or tief < 4.4 or (lang < tief / 2 and n != 30) or an < 0.8 * lang: return 'terrasse'
    return 'vorder'

def terrassen(K):
    """Terrasse ein Geschoss unter dem höchsten Nachbarkörper, an den sie auf mindestens 3 m grenzt (eigene Wahl: so treten die Wohnungen dort hinaus);
    terrasse_fuer = Haus dieses Nachbarn; geht das nicht, auf dessen Traufhöhe (Zugang aus dem Dachgeschoss). Ohne solchen Nachbarn bleibt der Teil ein flacher Anbau (zwickel)."""
    PP = [Polygon(k['p']) for k in K]; tree = shapely.STRtree(PP); offen_ = []
    grenzt = lambda i, j: PH._lg(PP[i].buffer(0.2).intersection(PP[j].boundary)) >= 1.5
    for i, k in enumerate(K):
        if k['teil'] != 'terrasse': continue
        k['oben_voll'] = k['oben']; k['stock_voll'] = k['stock']
        nb = [j for j in tree.query(PP[i].buffer(0.2)) if j != i and K[j]['teil'] not in ('terrasse', 'eg', 'platzhalter', 'zwickel') and grenzt(i, j)]
        if not nb: offen_.append(i); continue
        j = max(nb, key=lambda j: K[j]['oben']); og = OG.get(k['nutzung'], 3.6)
        if K[j]['oben'] - og >= k['unten'] + EG.get(k['nutzung'], 3.6): k['oben'] = round(K[j]['oben'] - og, 2); k['stock'] = max(1, K[j]['stock'] - 1)   # ein Geschoss tiefer
        elif K[j].get('f'): k['oben'] = K[j]['oben']; k['stock'] = K[j]['stock']   # sonst auf Traufhöhe: Zugang aus dem Dachgeschoss des Nachbarn
        else: offen_.append(i); continue
        k['terrasse_fuer'] = K[j]['haus']; k['dach'] = 'flach'
    while offen_:                                                         # Terrasse ohne eigenen Nachbarn: gleiche Höhe wie die angrenzende Terrasse (eine Fläche)
        neu = [i for i in offen_ if any(K[j]['teil'] == 'terrasse' and K[j].get('terrasse_fuer') and grenzt(i, j) for j in tree.query(PP[i].buffer(0.2)) if j != i)]
        if not neu: break
        for i in neu:
            j = next(j for j in tree.query(PP[i].buffer(0.2)) if j != i and K[j]['teil'] == 'terrasse' and K[j].get('terrasse_fuer') and grenzt(i, j))
            K[i].update(oben=K[j]['oben'], stock=K[j]['stock'], terrasse_fuer=K[j]['terrasse_fuer'], terrasse_ueber=K[j]['haus'], dach='flach'); offen_.remove(i)
    for i in offen_:                                                      # letzter Ausweg: auf Traufhöhe eines angrenzenden Dachs (Zugang aus dessen Dachgeschoss)
        d_ = [j for j in tree.query(PP[i].buffer(0.2)) if j != i and K[j].get('f') and grenzt(i, j)]
        if d_: j = max(d_, key=lambda j: K[j]['oben']); K[i].update(oben=K[j]['oben'], stock=K[j]['stock'], terrasse_fuer=K[j]['haus'], dach='flach')
        else: K[i].update(terrasse_fuer=K[i]['haus'], dach='flach')       # kein Nachbar: Dachterrasse des eigenen Hauses (Zugang über das eigene Treppenhaus)
    terrassen_begrenzen(K)
    return
    for i, k in enumerate(K):                                             # (alt, bis Stadt v1) flacher Rest an der Straße, der nur an Terrassen grenzt: gehört zur Terrasse
        if k['teil'] == 'zwickel' and k.get('eck'):
            t_ = [j for j in tree.query(PP[i].buffer(0.2)) if j != i and K[j]['teil'] == 'terrasse' and K[j]['haus'] == k['haus'] and grenzt(i, j)]
            andere = [j for j in tree.query(PP[i].buffer(0.2)) if j != i and K[j]['teil'] not in ('terrasse',) and grenzt(i, j)]
            if t_ and not andere: j = t_[0]; k.update(teil='terrasse', oben=K[j]['oben'], stock=K[j]['stock'], terrasse_fuer=K[j]['terrasse_fuer'], terrasse_ueber=K[j]['haus'], dach='flach')

BAUART = {'baumarkt': ('halle', 7.5, 'halle'), 'getraenkemarkt': ('flachbau', 5.0, 'halle'), 'fischhalle': ('halle', 7.0, 'halle'), 'club': ('hinterhaus', 7.0, 'hinterhaus'),
          'kaufhalle': ('flachbau', 5.0, 'einfach'), 'discounter': ('flachbau', 5.0, 'einfach'), 'supermarkt': ('flachbau', 5.0, 'einfach'), 'jugendtreff': ('baracke', 3.0, 'schuppen'),
          'gaststaette_schale': ('schale', 6.0, 'kesselhaus'), 'fitness': ('halle', 6.0, 'halle'), 'currywurst': ('bude', 2.7, 'bude'), 'kiosk': ('bude', 2.7, 'bude')}

def ladenbauten(LL, hoehe, BL, G0, meide=None):
    """Eigene Bauten der Läden als schlichte Körper (Rohbau): Grundriss aus laeden.json, Höhe nach Bauart (eigene Wahl; Kiosk 2,7 m nach Entscheidung „Dachkanten
    realistisch“). Tankstelle: Kassenhaus und ein Dach über den Säulen (schwebend, 4,5–5,2 m); Autohändler und Schrottplatz: Container auf offenem Platz."""
    K = []
    for l in LL:
        if l['lage'] not in ('eigener_bau', 'flaeche', 'flaeche_frei', 'frei') or l['lage'] == 'haus': continue
        g = G0.get(l.get('grund')); blk = l.get('block'); hid = 'B' + l['id']
        if l['lage'] == 'frei':
            x, y = l['x'], l['y']; Q = box(x - 1.5, y - 1.25, x + 1.5, y + 1.25)
            if meide is not None and Q.buffer(0.3).intersects(meide):           # Bude nicht an der Hauswand: vom nächsten Haus wegrücken (bis 3 m)
                q_ = shapely.ops.nearest_points(meide, Point(x, y))[0]; d_ = max(Point(x, y).distance(q_), 0.01); ux, uy = (x - q_.x) / d_, (y - q_.y) / d_
                for f_ in (0.5, 1, 1.5, 2, 2.5, 3):
                    Q2 = affinity.translate(Q, ux * f_, uy * f_)
                    if not Q2.buffer(0.3).intersects(meide): Q = Q2; break
        else: Q = Polygon(l['p']).buffer(-1.0, join_style=2) if l['lage'] == 'eigener_bau' else Polygon(l['p'])
        Q = max(teile(Q), key=lambda q: q.area) if teile(Q) else None
        if Q is None: continue
        c = Q.centroid; z = hoehe(c.x, c.y)
        def k_(P_, bauart, h, art, **kw):
            return dict(haus=hid, grund=g['id'] if g else None, block=blk, nutzung=0, teil='ladenbau', p=ring(P_), unten=round(z + kw.pop('ab', 0), 2), oben=round(z + h, 2),
                        stock=1, art=art, dach='flach', viertel=l['viertel'], bausatz='Laden: ' + l['art'], k=1, laden=l['id'], laden_art=l['art'], laden_name=l.get('name'), bauart=bauart, **kw)
        if l['art'] == 'tankstelle':
            kh = box(c.x - 4, c.y - 3, c.x + 4, c.y + 3); dach = box(c.x - 12, c.y - 8, c.x + 12, c.y + 8).intersection(Q)
            K.append(k_(kh.intersection(Q) if Q.contains(kh) else Q.buffer(-2), 'flachbau', 3.6, 'imbiss'))
            if dach.area > 50: K.append(k_(dach.difference(kh.buffer(0.5)) if False else dach, 'dach', 5.2, 'imbiss', ab=4.5, schwebend=True))
            continue
        if l['art'] in ('autohaendler', 'schrottplatz'):
            K.append(k_(box(c.x - 6, c.y - 1.25, c.x + 6, c.y + 1.25).intersection(Q), 'container', 2.6, 'schuppen')); continue
        ba, h, art = BAUART.get(l['art'], ('flachbau', 5.0, 'einfach'))
        if l['lage'] == 'eigener_bau' and Q.area > 2500 and l['art'] != 'baumarkt': Q = affinity.scale(Q, (2500 / Q.area) ** .5, (2500 / Q.area) ** .5)   # Halle nicht größer als 2 500 m² (eigene Wahl)
        K.append(k_(Q, ba, h, art))
    return K

TERRASSE_MAX = 60.0

def terrassen_begrenzen(K):
    """Stadt v2 (Auftrag 2026-11-18-0029, Vorschlag des zweiten Prüfers): eine Terrasse ist höchstens 60 m² groß und liegt an ihrem Nachbarhaus; der Rest bekommt
    wieder die volle Höhe mit Flachdach (Teil zwickel). Ein Haus wird nie ganz Terrasse; Speicher und Hallen bekommen keine."""
    hs = {}
    for i, k in enumerate(K): hs.setdefault(k['haus'], []).append(i)
    def voll(k): k.update(teil='zwickel', flachdach=True, oben=k.get('oben_voll', k['oben']), stock=k.get('stock_voll', k['stock'])); [k.pop(x, None) for x in ('terrasse_fuer', 'terrasse_ueber')]
    for hid, ii in hs.items():
        if any(K[i]['teil'] == 'terrasse' for i in ii) and (all(K[i]['teil'] in ('terrasse', 'zwickel') for i in ii) or K[ii[0]]['nutzung'] in (36, 37, 38)):
            for i in ii:
                if K[i]['teil'] == 'terrasse': voll(K[i])
    for k in K:                                                           # nur für die Wohnungen am Nebenhaus (22:35): eigene oder angehängte Terrassen werden Flachdach
        if k['teil'] == 'terrasse' and (k.get('terrasse_fuer') in (None, k['haus']) or k.get('terrasse_ueber')): voll(k)
    PP = {i: Polygon(k['p']) for i, k in enumerate(K)}; neu = []
    for i, k in enumerate(list(K)):
        if k['teil'] != 'terrasse' or PP[i].area <= TERRASSE_MAX: continue
        nb = [j for j, x in enumerate(K) if x['haus'] == k.get('terrasse_fuer') and j != i and PP[j].distance(PP[i]) < 0.3]
        if not nb: voll(k); continue
        an = shapely.union_all([PP[j].boundary for j in nb]).intersection(PP[i].buffer(0.3))
        if an.is_empty: voll(k); continue
        lo, hi = 0.5, 30.0
        for _ in range(25):                                                   # Streifen am Nachbarhaus, bis er 60 m² hat
            m_ = (lo + hi) / 2; T_ = PP[i].intersection(an.buffer(m_, cap_style=2))
            if T_.area > TERRASSE_MAX: hi = m_
            else: lo = m_
        T_ = PP[i].intersection(an.buffer(lo, cap_style=2)); T_ = max(teile(T_), key=lambda q: q.area) if teile(T_) else None
        if T_ is None or T_.area < 8: voll(k); continue
        rest = PP[i].difference(T_.buffer(0.01))
        k['p'] = ring(T_.simplify(0.05))
        for q in teile(rest):
            if q.area < 1: continue
            r_ = dict(k, p=ring(q.simplify(0.05))); voll(r_); neu.append(r_)
    K += neu

def vier_punkte(Q):
    """Viereck mit genau vier Punkten innerhalb von Q (für das Satteldach im Motor): vereinfachen und so weit nach innen rücken, bis es in Q liegt. None, wenn es nicht geht."""
    Qb = Q.buffer(0.02)
    for tol in (0.02, 0.1, 0.3, 0.6):
        S = Q.simplify(tol)
        if len(S.exterior.coords) - 1 != 4: continue
        for e in (0, 0.05, 0.1, 0.2, 0.3, 0.45, 0.6):
            R = S.buffer(-e, join_style=2) if e else S
            c_ = list(R.exterior.coords) if R.geom_type == 'Polygon' else []
            if len(c_) - 1 == 4 and min(math.dist(a, b) for a, b in zip(c_, c_[1:])) >= 0.5 and Qb.contains(R) and R.area > 0.8 * Q.area \
               and len(R.simplify(0.3).exterior.coords) - 1 == 4: return R                 # kein Fast-Dreieck (Nacht 18.11.: H20 „ohne Viereck-Dach“)
    return None

def _halb(p0, r, innen_pt, G_=20000):
    """Halbebene: Seite der Geraden durch p0 mit Richtung r, auf der innen_pt liegt."""
    n = (-r[1], r[0])
    if (innen_pt[0] - p0[0]) * n[0] + (innen_pt[1] - p0[1]) * n[1] < 0: n = (-n[0], -n[1])
    return Polygon([(p0[0] + r[0] * G_, p0[1] + r[1] * G_), (p0[0] - r[0] * G_, p0[1] - r[1] * G_), (p0[0] - r[0] * G_ + n[0] * G_, p0[1] - r[1] * G_ + n[1] * G_), (p0[0] + r[0] * G_ + n[0] * G_, p0[1] + r[1] * G_ + n[1] * G_)])

def _viereck_innen(Q, V):
    """Macht aus einem Fast-Viereck (kleine Fase, flacher Knick) ein Viereck im Haus: Ecken, die außerhalb liegen, rücken zur Mitte."""
    S = Q.simplify(0.3)
    if len(S.exterior.coords) - 1 == 4: return Q
    for tol in (0.6, 1.0, 1.5):
        S = Q.simplify(tol)
        if len(S.exterior.coords) - 1 != 4: continue
        Vb = V.buffer(0.01); c = S.centroid; pts = []
        for x, y in S.exterior.coords[:-1]:
            f = 0.0
            while f < 0.3 and not Vb.contains(Point(x + (c.x - x) * f, y + (c.y - y) * f)): f += 0.01
            pts.append((x + (c.x - x) * f, y + (c.y - y) * f))
        R = Polygon(pts)
        if R.is_valid and R.difference(V.buffer(0.02)).area < 0.04 and R.area > 0.9 * Q.area: return R
    return Q

def gehrung(V, front, tiefe_):
    """Eckdach als Gehrungs-Streifen (Bauzettel 17.11., Okay „Los“ 22:10; Drei-Flicken-Grenze nach Probe 3–5): ein Band entlang der ganzen Front, überall gleich tief;
    an jeder Ecke und jedem Knick auf der Winkelhalbierenden geschnitten. Jedes Frontstück ab 3 m ist ein Viereck (Trapez) mit First längs seiner Front; kürzere Stücke
    gehen in den Nachbarn auf; Stücke über 26 m werden gleich geteilt. Reste liegen hinter dem Band (flacher Anbau zum Hof).
    Gibt [(Körper, 'vorder' | 'zwickel', Firstrichtung)]."""
    V = V.buffer(-0.012, join_style=2); aus = []; belegt = []; c = V.representative_point()
    lin = shapely.ops.linemerge(front) if front.geom_type == 'MultiLineString' else front
    for l in getattr(lin, 'geoms', [lin]):
        if l.geom_type != 'LineString' or l.length < 3: continue
        co = list(l.simplify(0.1).coords); seg = [(a, b) for a, b in zip(co, co[1:]) if math.dist(a, b) >= 3]
        if not seg: seg = [(co[0], co[-1])]
        stuecke = []                                                      # (a, b, Richtung, Normale nach innen)
        for a, b in seg:
            L_ = math.dist(a, b); d = ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_); n = (-d[1], d[0]); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if not V.buffer(0.05).contains(Point(m[0] + n[0] * 1.0, m[1] + n[1] * 1.0)): n = (-n[0], -n[1])
            stuecke.append((a, b, d, n))
        D_ = max(min(tiefe_, 13.0), 4.5); mehr = {}                       # Bandtiefe wie das Haus (Bauzettel)
        istecke = lambda i, j: 0 <= j < len(stuecke) and abs(stuecke[i][2][0] * stuecke[j][2][0] + stuecke[i][2][1] * stuecke[j][2][1]) < 0.87
        geaendert = True
        while len(stuecke) > 1 and geaendert:                             # kurze Seitenfront am Ende der Kette: wird zur Giebelseite des Nachbarstücks, das dafür so tief wird wie sie lang ist
            geaendert = False
            for i, j in ((0, 1), (len(stuecke) - 1, len(stuecke) - 2)):
                L_ = math.dist(stuecke[i][0], stuecke[i][1])
                if istecke(i, j) and L_ < D_ + 3.0 and math.dist(stuecke[j][0], stuecke[j][1]) >= L_:
                    mehr[stuecke[j][:2]] = min(16.0, max(D_, L_, mehr.get(stuecke[j][:2], 0))); stuecke.pop(i); geaendert = True; break
        for i in range(1, len(stuecke) - 1):                              # Mittelstück mit zwei Ecken: die Gehrungen dürfen sich nicht treffen
            if istecke(i, i - 1) and istecke(i, i + 1): D_ = min(D_, (math.dist(stuecke[i][0], stuecke[i][1]) - 3.0) / 2)
        D_ = max(D_, 6.0); tiefe0 = D_
        for i, (a, b, d, n) in enumerate(stuecke):
            tiefe_ = mehr.get((a, b), tiefe0) if len(stuecke) == 1 or not (istecke(i, i - 1) or istecke(i, i + 1)) else tiefe0
            L_ = math.dist(a, b); mi = ((a[0] + b[0]) / 2 + n[0] * 0.5, (a[1] + b[1]) / 2 + n[1] * 0.5)
            band = Polygon([(a[0] - d[0] * 500 - n[0] * 0.5, a[1] - d[1] * 500 - n[1] * 0.5), (b[0] + d[0] * 500 - n[0] * 0.5, b[1] + d[1] * 500 - n[1] * 0.5),
                            (b[0] + d[0] * 500 + n[0] * tiefe_, b[1] + d[1] * 500 + n[1] * tiefe_), (a[0] - d[0] * 500 + n[0] * tiefe_, a[1] - d[1] * 500 + n[1] * tiefe_)])
            Q = V.intersection(band)
            for j, ende in ((i - 1, a), (i + 1, b)):                      # Gehrung zum Nachbarstück: Winkelhalbierende durch den Schnittpunkt der beiden Frontgeraden
                if not 0 <= j < len(stuecke): continue
                a2, b2, d2, n2 = stuecke[j]; bis = (n[0] + n2[0], n[1] + n2[1]); lb = math.hypot(*bis)
                if lb < 1e-6: continue
                bis = (bis[0] / lb, bis[1] / lb); den = d[0] * d2[1] - d[1] * d2[0]
                if abs(den) > 1e-6: u_ = ((a2[0] - a[0]) * d2[1] - (a2[1] - a[1]) * d2[0]) / den; p0 = (a[0] + d[0] * u_, a[1] + d[1] * u_)
                else: p0 = ende
                Q = Q.intersection(_halb(p0, bis, mi))
            Q = next((q for q in teile(Q) if q.buffer(0.05).contains(Point(mi))), None)
            if Q is None: continue
            k = max(1, math.ceil(L_ / 24.0))                              # lange Fronten gleich teilen (24 m, damit Gehrung + Teil unter 27 m bleibt) (rechtwinklig zur Front)
            for t_ in range(k):
                Qt = Q
                if k > 1:
                    if t_ > 0: p_ = (a[0] + (b[0] - a[0]) * t_ / k, a[1] + (b[1] - a[1]) * t_ / k); Qt = Qt.intersection(_halb(p_, n, (p_[0] + d[0], p_[1] + d[1])))
                    if t_ < k - 1: p_ = (a[0] + (b[0] - a[0]) * (t_ + 1) / k, a[1] + (b[1] - a[1]) * (t_ + 1) / k); Qt = Qt.intersection(_halb(p_, n, (p_[0] - d[0], p_[1] - d[1])))
                for q in teile(Qt):
                    if any(q.intersection(x).area > 0.05 for x in belegt): q = q.difference(shapely.union_all(belegt).buffer(0.01)); q = max(teile(q), key=lambda x: x.area) if teile(q) else None
                    if q is None or q.area < 8: continue
                    q = _viereck_innen(q, V); aus.append((q, 'vorder', d)); belegt.append(q)
    rest = V.difference(shapely.union_all(belegt).buffer(0.01)) if belegt else V
    for q in getattr(rest, 'geoms', [rest]):
        if q.geom_type != 'Polygon' or q.area < 1: continue
        if q.interiors:
            x0, y0, x1, y1 = q.bounds; xm = (x0 + x1) / 2
            aus += [(t_, 'zwickel', None) for h_ in (box(x0 - 1, y0 - 1, xm, y1 + 1), box(xm, y0 - 1, x1 + 1, y1 + 1)) for t_ in teile(q.intersection(h_))]
        else: aus.append((q, 'zwickel', None))
    return aus

def eckdach(V, front, tmax=16.0):
    """Eckhaus neu (Runde 5, nach zwei Prüfer-Runden): je gerades Frontstück ab 5 m ein Viereck, das an der Frontlinie anliegt (SB7: Haus an der Front).
    Zuerst als Streifen hinter der Frontlinie, dessen Seiten den Hauskanten folgen (auch schiefe Ecken werden gefüllt); geht das nicht als Viereck, das größte
    Rechteck an der Frontlinie. Frontstücke über 26 m werden gleich geteilt; das längste zuerst, die nächsten nehmen, was übrig ist. Rest: flacher Zwickel zum Hof.
    Gibt [(Körper, 'vorder' | 'zwickel', Firstrichtung)]."""
    segs = []
    for l in getattr(front, 'geoms', [front]):
        if l.geom_type != 'LineString': continue
        c = list(l.simplify(0.1).coords)
        for a, b in zip(c, c[1:]):
            L_ = math.dist(a, b)
            if L_ < 5: continue
            k = max(1, math.ceil(L_ / 26.0))
            for i in range(k): segs.append(((a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k), (a[0] + (b[0] - a[0]) * (i + 1) / k, a[1] + (b[1] - a[1]) * (i + 1) / k), k > 1))
    segs.sort(key=lambda ab: -math.dist(ab[0], ab[1])); aus = []; belegt = []; V = V.buffer(-0.004, join_style=2); rest = V     # 4 mm Luft zu den Nachbarn
    for a, b, geteilt in segs:
        L_ = math.dist(a, b); d = ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_); n = (-d[1], d[0]); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if not V.buffer(0.01).contains(Point(m[0] + n[0] * 1.0, m[1] + n[1] * 1.0)): n = (-n[0], -n[1])
        pt = lambda s_, u: (a[0] + d[0] * s_ + n[0] * u, a[1] + d[1] * s_ + n[1] * u); best = None; mp_ = Point(m[0] + n[0] * 0.5, m[1] + n[1] * 0.5)
        sa, sb = (0, L_) if geteilt else (-500, L_ + 500)
        for D in [tmax - 0.5 * i for i in range(int((tmax - 4.5) * 2) + 1)]:          # 1. Streifen hinter der Frontlinie, Seiten folgen dem Haus
            Q = rest.intersection(Polygon([pt(sa, -0.5), pt(sb, -0.5), pt(sb, D), pt(sa, D)]))
            Q = next((q for q in teile(Q) if q.buffer(0.05).contains(mp_)), None)
            if Q is not None and len(Q.simplify(0.3).exterior.coords) - 1 == 4 and not Q.interiors: best = Q.simplify(0.01); break
        if best is None:                                                           # 2. größtes Rechteck an der Frontlinie
            Rb = rest.buffer(0.005); shapely.prepare(Rb); bf = 0
            for D in [tmax - 0.5 * i for i in range(int((tmax - 4.5) * 2) + 1)]:
                for e0 in range(0, 13):
                    for e1 in range(0, 13):
                        if L_ - e0 - e1 < 5: break
                        fl_ = (L_ - e0 - e1) * D
                        if fl_ <= bf: continue
                        R = Polygon([pt(e0, 0.004), pt(L_ - e1, 0.004), pt(L_ - e1, D), pt(e0, D)])
                        if Rb.contains(R): best = R; bf = fl_
        if best is not None:
            aus.append((best, 'vorder', d)); rest = rest.difference(best.buffer(0.01))
            if rest.is_empty: break
    for q in getattr(rest, 'geoms', [rest]):
        if q.geom_type != 'Polygon' or q.area < 1: continue
        if q.interiors:
            x0, y0, x1, y1 = q.bounds; xm = (x0 + x1) / 2
            aus += [(t_, 'zwickel', None) for h_ in (box(x0 - 1, y0 - 1, xm, y1 + 1), box(xm, y0 - 1, x1 + 1, y1 + 1)) for t_ in teile(q.intersection(h_))]
        else: aus.append((q, 'zwickel', None))
    return aus

def _platte(g, P, hoehe, koerper, endstelle, tuerme, FL, meiden=()):
    """Platte nach Entscheidung 20:06 und kartenregeln P1, P3, P6 (Vorbild archiv-1111/23, ohne Maßstab – Maße sind Annahmen):
    Block in Höfe von rund 105 m; je Hof vier Riegel (12 m tief, 8 m Ecklücken), 12 m vom Hofrand, also 24 m zwischen Höfen für Wohnweg und Parkplatz.
    Platte Ost an der Endstelle: Hochhauszeile im 50-m-Streifen zur Endstelle, 25 m auseinander, das mit 18 Geschossen der Endstelle am nächsten."""
    R = P.minimum_rotated_rectangle; c = list(R.exterior.coords)
    kanten = [(c[i], c[i + 1]) for i in range(4)]
    if tuerme:                                                     # Ursprung an die Kante zur Endstelle legen, Zeile entlang dieser Kante
        i0 = min(range(4), key=lambda i: LineString(kanten[i]).distance(endstelle)); o, e1 = kanten[i0]; e2 = kanten[(i0 + 1) % 4][1]
    else: o, e1, e2 = c[0], c[1], c[2]
    W = math.dist(o, e1); Hh = math.dist(e1, e2); u = ((e1[0] - o[0]) / W, (e1[1] - o[1]) / W); v = ((e2[0] - e1[0]) / Hh, (e2[1] - e1[1]) / Hh)
    pt = lambda x, y: (o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y)
    rect = lambda xa, ya, xb, yb: Polygon([pt(xa, ya), pt(xb, ya), pt(xb, yb), pt(xa, yb)])
    innen = P.buffer(-4).difference(shapely.union_all(list(meiden)).buffer(8)) if meiden else P.buffer(-4); y_start = 0.0; gebaut = list(meiden); xg = (0, 0)
    if tuerme:                                                     # Zeile: 4 × 18 m und 1 × 24 m, 25 m Abstand, in der Mitte der Kante das Hohe
        y0 = 10.0; L1 = 18 + 24 + 18 + 2 * 25                        # Gruppe: vorn 18, 24, 18 m; dahinter zwei mit 18 m in den Lücken; 25 m Abstand
        xs = LineString([o, e1]).project(endstelle); x = min(max(xs - L1 / 2, 10.0), W - 10.0 - L1); y1 = y0 + 24 + 22
        vorne = [18, 24, 18]
        if Point(pt(x, y0)).distance(endstelle) < Point(pt(x + L1, y0)).distance(endstelle) - 10: vorne = [24, 18, 18]
        elif Point(pt(x + L1, y0)).distance(endstelle) < Point(pt(x, y0)).distance(endstelle) - 10: vorne = [18, 18, 24]
        plaetze = []; xx = x
        for b_ in vorne: plaetze.append((xx, y0, b_)); xx += b_ + 25
        plaetze += [(plaetze[0][0] + vorne[0] + 12.5 - 9, y1, 18), (plaetze[1][0] + vorne[1] + 12.5 - 9, y1, 18)]
        for k_, (xa, ya, b_) in enumerate(plaetze):
            Q = rect(xa, ya, xa + b_, ya + b_); st_ = 18 if b_ == 24 else (10, 11, 11, 10, 11)[k_]
            if not innen.contains(Q): continue
            cc = Q.centroid; t = Q.exterior.interpolate(Q.exterior.project(endstelle)); z = hoehe(cc.x, cc.y)
            koerper('T%d_%d' % (g['id'], k_), g, 'hochhaus', Q, z, z + st_ * 2.8, st_, tuer=[round(t.x, 2), round(t.y, 2)]); gebaut.append(Q)
        xm = x + 55; xg = (x, x + L1)
        ki = rect(xm + 20, 1, xm + 24, 4); FL.append(dict(art='kiosk', block=g['block'], p=ring(ki))); gebaut.append(ki)
        y_start = y1 + 18 + 14                                     # Streifen der Gruppe, dahinter die Höfe
    nx = max(1, round(W / 105)); ny = max(1, round((Hh - y_start) / 105)); cw = W / nx; ch = (Hh - y_start) / ny
    m, tf, ek = 12.0, 12.0, 8.0; nr = 0; gassen = [i * cw for i in range(1, nx)]
    for i in range(nx):
        for j in range(ny):
            x0, y0 = i * cw, y_start + j * ch; hof = 'H%d_%d_%d' % (g['id'], i, j)
            import itertools                                              # Hof am schrägen Blockrand einrücken: kleinste Verschiebung der vier Seiten (je bis 30 m, 3-m-Schritte)
            for dx0, dx1, dy0, dy1 in sorted(itertools.product(range(0, 31, 3), repeat=4), key=sum):
                if all(innen.contains(rect(*s_)) for s_ in _seiten(x0 + dx0, y0 + dy0, cw - dx0 - dx1, ch - dy0 - dy1, m, tf, ek)): break
            x0 += dx0; y0 += dy0; cw_ = cw - dx0 - dx1; ch_ = ch - dy0 - dy1
            seiten = _seiten(x0, y0, cw_, ch_, m, tf, ek)
            if any(xb - xa < 11 or yb - ya < 11 for xa, ya, xb, yb in seiten): continue
            Qs = [rect(*s_) for s_ in seiten]
            if not all(innen.contains(Q) for Q in Qs): continue
            for s_, Q in zip(seiten, Qs):
                nr += 1; st = 5 + (wuerfel(g['id'], nr) < .5); xa, ya, xb, yb = s_
                t = pt((xa + xb) / 2, ya) if (yb - ya) < (xb - xa) else pt(xa, (ya + yb) / 2); z = hoehe(*pt((xa + xb) / 2, (ya + yb) / 2))
                koerper('L%d_%d' % (g['id'], nr), g, 'riegel', Q, z, z + st * 2.8, st, tuer=[round(t[0], 2), round(t[1], 2)], hof=hof)
                gebaut.append(Q)
            sp = rect(x0 + cw_ / 2 - 12, y0 + ch_ / 2 - 10, x0 + cw_ / 2 + 12, y0 + ch_ / 2 + 10); FL.append(dict(art='spielplatz', block=g['block'], hof=hof, p=ring(sp)))
    _parken(g, P, W, Hh, rect, pt, gebaut, FL, (y_start - 10) if tuerme else None, gassen, y_start, xg, [y_start + j * ch for j in range(1, ny)])

def _parken(g, P, W, Hh, rect, pt, gebaut, FL, y_band, x_gassen, y_start, xg=(0, 0), y_gassen=()):
    """Parkplätze als Taschen (Runde 5; Wunschbild 20:06: Parkplatz zwischen den Blöcken; kartenregeln P6): 16 m breit = Fahrgasse und zwei Reihen,
    Zufahrt am Blockrand an der Straße; 3 m von jeder Hauswand. y_band: Streifen zwischen Hochhausgruppe und Höfen; x_gassen: Mitten der Gassen zwischen den Höfen."""
    zu = shapely.union_all(gebaut).buffer(3.0) if gebaut else Polygon(); innen = P.buffer(-1.0); rand = P.boundary
    kand = []                                                              # kurze Taschen (höchstens 50 m), jede mit eigener Zufahrt am Blockrand (Runde 6)
    if y_band is not None:
        kand += [(rect(1, y_band, 51, y_band + 16), pt(0, y_band + 8)), (rect(W - 51, y_band, W - 1, y_band + 16), pt(W, y_band + 8))]
        kand += [(rect(xg[0] + 18 + 4.5, 1, xg[0] + 18 + 20.5, min(51, y_band - 28)), pt(xg[0] + 30, 0)), (rect(xg[1] - 18 - 20.5, 1, xg[1] - 18 - 4.5, min(51, y_band - 28)), pt(xg[1] - 30, 0))]   # zwischen den vorderen Hochhäusern
        x = xg[0] - 3 - 16                                                 # neben der Hochhausgruppe, quer zur Straße
        while x >= 12: kand.append((rect(x, 1, x + 16, min(51, y_band - 3)), pt(x + 8, 0))); x -= 22
        x = xg[1] + 3
        while x + 16 <= W - 12: kand.append((rect(x, 1, x + 16, min(51, y_band - 3)), pt(x + 8, 0))); x += 22
    kand += [(rect(x - 8, Hh - 51, x + 8, Hh - 1), pt(x, Hh)) for x in x_gassen]
    kand += [(rect(x - 8, 1, x + 8, 51), pt(x, 0)) for x in x_gassen] if y_band is None else []        # Gasse auch vom anderen Ende (Blöcke ohne Hochhäuser)
    kand += [(rect(1, y - 8, 51, y + 8), pt(0, y)) for y in y_gassen] + [(rect(W - 51, y - 8, W - 1, y + 8), pt(W, y)) for y in y_gassen]
    for q, zf in kand:
        q = q.intersection(innen).difference(zu); q = max(teile(q), key=lambda t_: t_.area) if teile(q) else None
        if q is None or q.interiors: continue
        q = q.minimum_rotated_rectangle.intersection(q).simplify(0.2); lang = q.area / 16.0
        if lang < 20 or not 15 <= PH._breite(q.minimum_rotated_rectangle) <= 17: continue
        z_ = shapely.ops.nearest_points(rand, Point(zf))[0]
        if q.distance(z_) > 1.5: z_ = shapely.ops.nearest_points(rand, q)[0]
        FL.append(dict(art='parkplatz', block=g['block'], p=ring(q), plaetze=2 * int(lang / 2.5), reihen=2, zufahrt=[round(z_.x, 2), round(z_.y, 2)]))

def _seiten(x0, y0, cw, ch, m, tf, ek):
    return [(x0 + m, y0 + m, x0 + cw - m, y0 + m + tf), (x0 + m, y0 + ch - m - tf, x0 + cw - m, y0 + ch - m),
            (x0 + m, y0 + m + tf + ek, x0 + m + tf, y0 + ch - m - tf - ek), (x0 + cw - m - tf, y0 + m + tf + ek, x0 + cw - m, y0 + ch - m - tf - ek)]

if __name__ == '__main__':
    import shapely.ops
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    stellen = [(s.split(':')[0], float(s.split(':')[1]), float(s.split(':')[2]), float(s.split(':')[3])) for s in a[a.index('--stellen') + 1].split(',')] if '--stellen' in a else None
    D = json.load(open('art/karte3/geo/stand-l2.json')); Z = np.load('art/karte3/l3/hoehe.npy'); L = json.load(open('art/karte3/lage.json'))
    ld = a[a.index('--laeden') + 1] if '--laeden' in a else None
    H = baue(D, Z, L, stellen, LD=json.load(open(ld)) if ld else None); H['stellen'] = stellen; H['laeden_datei'] = ld
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    from collections import Counter
    print(json.dumps(dict(bloecke=len(H['bloecke']), haeuser=len({k['haus'] for k in H['koerper']}), koerper=len(H['koerper']), teile=dict(Counter(k['teil'] for k in H['koerper'])), satteldach=sum(1 for k in H['koerper'] if k.get('f')),
                          ersatz_grund=len(H['ersatz_grund']), durchfahrten=len(H['durchfahrten']), auto_durchfahrten=H['auto_durchfahrten'], voll=sum(1 for k in H['koerper'] if k.get('voll') and k['teil'] != 'eg')), ensure_ascii=False))
