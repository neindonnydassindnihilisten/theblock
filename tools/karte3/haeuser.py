# Vorbild: SB7, SB8, SB9, SB12 – Häuser auf den Grundstücken (Lieferung B, bauzettel-haeuser-b.md); Probe 1 (Auftrag 2026-11-17-1858), Probe 2 (-1941), Probe 3 (-2044).
"""Baut Häuser als schlichte Körper aus den Grundstücken eines Stands (art/karte3/geo/stand-l2.json). Ändert den Stand nicht.

Aufruf: python3 tools/karte3/haeuser.py --aus <ordner> [--stellen name:x:y:r,…]   (ohne --stellen: ganze Stadt – erst nach Okay)
Schreibt <ordner>/haeuser.json: koerper (je Körper: haus, grund, block, nutzung, teil, p, unten, oben, stock, dach, f/fr/fn, tuer, viertel, bausatz, fachwerk),
riegel_grund und riegel_hof (Wohnhof der 50er: je Riegel ein Grundstück, Antwort 17.11., 18:45), durchfahrten (Kasten für Prüfung H8), bloecke.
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
      25 m auseinander; Flächen (nur Daten und Planbild): Parkplätze an den Riegeln, Spielplatz im Hof, Kiosk an der Hochhauszeile."""
import json, sys, os, math, zlib, numpy as np, shapely, shapely.ops
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pruef_haeuser as PH
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely import affinity

EG = {30: 4.2, 31: 4.2, 32: 4.2, 33: 3.3, 34: 3.3, 35: 2.8}; OG = {30: 3.6, 31: 3.6, 32: 3.6, 33: 2.9, 34: 2.9, 35: 2.8}
STOCK = {30: (3, 4), 31: (4, 5), 32: (3, 5), 33: (1, 2), 34: (4, 5), 35: (5, 6)}
TIEFE = {30: 13.0, 31: 13.0, 32: 12.0, 34: 12.0}
BLOCKRAND = (30, 31, 32, 34); REST_MIN = 5.0; GIEBEL_MAX = 11.5
ART = {30: 'kern', 31: 'altbau', 32: 'mitte', 33: 'einfach', 34: 'einfach', 35: 'platte', 39: 'kesselhaus'}
BAUSATZ = {30: 'Giebelhaus', 31: 'Gründerzeit', 32: 'Gründerzeit einfach', 33: 'Siedlungshaus', 34: 'Nachkriegsbau', 35: 'Platte', 39: 'Einzelstück'}
DACH = {30: 'rot', 31: 'braun', 32: 'braun', 33: 'rot', 34: 'rot', 35: 'flach', 39: 'grau'}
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
    S = P.simplify(0.3)
    if len(S.exterior.coords) - 1 != 4: return {}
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

def baue(D, Z, L, stellen=None, M=3.0):
    SR = mp(D['strassenraum']); SRb = SR.buffer(0.3); shapely.prepare(SRb)
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    BL = {b['id']: b for b in D['bloecke']}; BP = {i: mp(b['p']) for i, b in BL.items()}
    wahl = {i for i, P in BP.items() if any(P.distance(Point(x, y)) < r for _, x, y, r in stellen)} if stellen else set(BP)
    ERS = bahnhof_teilung(D, wahl); ersetzt = {g['block'] for g in ERS}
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
            laden = False                                                          # Läden erst mit dem Bauzettel Läden (21:27 „4.“); Eckhäuser tragen nur laden_moeglich
            gf = sum(Polygon(k['p']).area * k['stock'] for k in kk if k['teil'] != 'og') + sum(Polygon(k['p']).area * (k['stock'] - 1) for k in kk if k['teil'] == 'og')
            eg = sum(Polygon(k['p']).area for k in kk if k['teil'] in ('vorder', 'eg'))
            wo = 1 if n == 33 else max(1, round(WOHN_ANTEIL * (gf - (eg if laden else 0)) / WOHNUNG_M2))
            ap = max(1, round(eg / LADEN_M2)) if laden else 0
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
            K.append(dict(haus=haus, grund=g['id'], block=g['block'], nutzung=g['nutzung'], teil=teil, p=ring(P), unten=round(unten, 2), oben=round(oben, 2), stock=stock,
                          art=ART[g['nutzung']], dach=kw.pop('dach', DACH[g['nutzung']]), viertel=BL[g['block']].get('viertel'), bausatz=BAUSATZ[g['nutzung']], k=1, **kw))
        for g in GR:
            if g['art'] == 'hof': continue
            n = g['nutzung']; P = mp(g['p']); P = max(teile(P), key=lambda q: q.area) if teile(P) else None
            if P is None or n in (36, 37, 38): continue
            if n == 39:                                                   # Platzhalter: schlichter Körper in ungefährer Größe (Antwort 18:45)
                for q in teile(P.buffer(-6, join_style=2))[:1]:
                    c = q.representative_point(); z = hoehe(c.x, c.y); koerper('P%d' % g['id'], g, 'platzhalter', q.simplify(0.5), z, z + 12, 3, dach='grau')
                continue
            if n == 35: _platte(g, P, hoehe, koerper, endstelle, BL[g['block']].get('viertel') == 'Platte Ost' and P.distance(endstelle) < 100, FL); continue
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
            if not eck and wuerfel(g['id'], 'luecke') < 0.04: continue            # Baulücke (A23: 2–6 %)
            voll = T <= (12.95 if g['block'] in hofnot and not eck else T_MAX)     # ganz bebaut nur bis 16 m (20:06); im Block ohne Hof bis 13 m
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
                    kq = Polygon([pt(s0 - w / 2, -.5), pt(s0 + w / 2, -.5), pt(s0 + w / 2, tk), pt(s0 - w / 2, tk)]); kasten.append(kq); hd = max(hd, 2.4 if w == 1.5 else DF_H)
                    DFK.append(dict(block=g['block'], haus=haus, z=round(z, 2), kasten=ring(kq), automatisch=au, nutzung=n, breite=w, hoehe=2.4 if w == 1.5 else DF_H))
                for q in teile(V.difference(shapely.union_all(kasten))):
                    if PH._breite(q.minimum_rotated_rectangle) >= 2.5: koerper(haus, g, 'eg', q.simplify(0.05), z, z + hd, 1, dach='flach', **info)   # schmale Reste bleiben offen
                koerper(haus, g, 'og', V, z + hd, z + H, st, **info, **dach)
            else:
                fl = fluegel(V, P, front, n) if eck and V.area >= 200 else None     # große Eckhäuser in zwei Flügel (20:06)
                if fl and sum(q.area for Q, dd in fl for q, t_ in viereck(Q, dd) if t_ == 'zwickel') > 0.4 * V.area and \
                   sum(q.area for q, t_ in viereck(V, d) if t_ == 'zwickel') <= 0.4 * V.area: fl = None      # Flügel zu schief: ein Körper mit Viereck
                if fl:
                    for nr_, (Q, dd) in enumerate(fl, 1):
                        for Qv, teil_ in viereck(Q, dd):                           # 21:27 „Flügel zu Vierecken schneiden“: Viereck mit Dach, Rest flacher Zwickel
                            koerper(haus, g, teil_, Qv, z, z + H, st, fluegel=nr_, **info, **(satteldach(Qv, laengs=dd, neigung=35 if n == 30 else 30) if teil_ == 'vorder' else {'dach': 'flach'}))
                elif eck and not dach:
                    for Qv, teil_ in viereck(V, d): koerper(haus, g, teil_, Qv, z, z + H, st, **info, **(satteldach(Qv, laengs=d, neigung=35 if n == 30 else 30) if teil_ == 'vorder' else {'dach': 'flach'}))
                else: koerper(haus, g, 'vorder', V, z, z + H, st, **info, **dach)
            if n == 31 and not eck and not voll and T >= 30 and L_ >= 12:        # Seitenflügel: halbe Front (höchstens 6 m), 5 m vor der Rückgrenze
                w = min(L_ / 2, 6.0); s0 = 0 if wuerfel(g['id'], 'fl') < .5 else L_ - w
                if not any(abs((q.x - a[0]) * d[0] + (q.y - a[1]) * d[1] - (s0 + w / 2)) < w / 2 + 2 for q in dfs):
                    pt = lambda s, u: (a[0] + d[0] * s + nrm[0] * u, a[1] + d[1] * s + nrm[1] * u)
                    hinten = [LineString(ab) for ab in _segs(P.boundary.difference(front.buffer(1))) if abs((ab[1][0] - ab[0][0]) * d[0] + (ab[1][1] - ab[0][1]) * d[1]) > 0.7 * math.dist(*ab) and front.distance(LineString(ab)) > 8]
                    F = Polygon([pt(s0, t), pt(s0 + w, t), pt(s0 + w, T), pt(s0, T)]).intersection(P).difference(V.buffer(0.01))
                    if hinten: F = F.difference(shapely.union_all(hinten).buffer(5.0))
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
    felder(K, DFK, BP)
    return dict(stand='art/karte3/geo/stand-l2.json', bloecke=sorted(wahl), koerper=K, ersatz_grund=ERS, durchfahrten=DFK, auto_durchfahrten=sum(len(v) for v in auto.values()),
                hof_gekuerzt=sorted(hofnot), flaechen=FL, block_info=BINFO)

def viereck(Q, d):
    """Größtes Rechteck längs der Front (Richtung d) in Q, auf 1 m genau; gibt [(Rechteck, 'vorder'), (Rest, 'zwickel'), …]. Ist Q schon ein Viereck: nur Q."""
    if len(Q.simplify(0.3).exterior.coords) - 1 == 4: return [(Q, 'vorder')]
    import itertools
    n = (-d[1], d[0]); c = Q.centroid; sv = [((x - c.x) * d[0] + (y - c.y) * d[1], (x - c.x) * n[0] + (y - c.y) * n[1]) for x, y in Q.exterior.coords]
    s0, s1 = min(a for a, _ in sv), max(a for a, _ in sv); u0, u1 = min(b for _, b in sv), max(b for _, b in sv); Qb = Q.buffer(0.08); shapely.prepare(Qb)
    pt = lambda a, b: (c.x + d[0] * a + n[0] * b, c.y + d[1] * a + n[1] * b); best = None
    ds, du = max(1.0, (s1 - s0) / 16), max(1.0, (u1 - u0) / 16)                  # Schnitte bis zur halben Ausdehnung je Seite
    for a, b, e, f in itertools.product(range(0, 9), repeat=4):
        a, b, e, f = a * ds, b * ds, e * du, f * du
        if s1 - b - (s0 + a) < 4 or u1 - f - (u0 + e) < 4: continue
        fl_ = (s1 - b - s0 - a) * (u1 - f - u0 - e)
        if best and fl_ <= best[0]: continue
        R = Polygon([pt(s0 + a, u0 + e), pt(s1 - b, u0 + e), pt(s1 - b, u1 - f), pt(s0 + a, u1 - f)])
        if Qb.contains(R): best = (fl_, R)
    if not best or best[0] < 0.4 * Q.area: return [(Q, 'zwickel')]                # kein brauchbares Rechteck: ganz flach (die Prüfung begrenzt den Anteil)
    R = max(teile(best[1].intersection(Q)), key=lambda q: q.area).simplify(0.2)
    if len(R.exterior.coords) - 1 != 4: R = best[1].buffer(-0.1, join_style=2)       # Rechteck ragt 8 cm über: etwas kleiner, dann bleibt es ein Viereck
    aus = [(R, 'vorder')]
    for q in teile(Q.difference(R.buffer(0.01))):
        if q.interiors:                                                   # Rest umschließt das Rechteck: an dessen Mitte teilen (Körper haben keine Löcher)
            x0, y0, x1, y1 = q.bounds; xm = R.centroid.x
            aus += [(t_, 'zwickel') for h_ in (box(x0 - 1, y0 - 1, xm, y1 + 1), box(xm, y0 - 1, x1 + 1, y1 + 1)) for t_ in teile(q.intersection(h_))]
        else: aus.append((q, 'zwickel'))
    return aus

def fluegel(V, P, front, n):
    """Eckhaus in Flügel (20:06): je Front ab 12 m ein Flügel (zwei, am Blockkopf drei); jeder Punkt gehört zur nächsten Front (als Gerade gerechnet).
    Gibt [(Körper, Firstrichtung)] in der Reihenfolge der Frontlängen oder None."""
    fs = [f for f in sorted(PH._fronten(front), key=lambda f: -f[0]) if f[0] >= 12][:3]
    if len(fs) < 2: return None
    c = P.centroid; nn = []
    for _, d, l in fs:
        l1 = max(getattr(l, 'geoms', [l]), key=lambda x: x.length); nrm = (-d[1], d[0]); q = l1.interpolate(0.5, normalized=True)
        if (c.x - q.x) * nrm[0] + (c.y - q.y) * nrm[1] < 0: nrm = (-nrm[0], -nrm[1])
        nn.append((nrm, (q.x, q.y)))
    def halb(i, j):                                                    # Halbebene: näher an Front i als an Front j
        (n1, a1), (n2, a2) = nn[i], nn[j]; w = (n1[0] - n2[0], n1[1] - n2[1]); lw = math.hypot(*w)
        if lw < 1e-6: return None
        w = (w[0] / lw, w[1] / lw); r = (n1[0] * a1[0] + n1[1] * a1[1] - n2[0] * a2[0] - n2[1] * a2[1]) / lw
        tq = (-w[1], w[0]); m = (w[0] * r, w[1] * r); G_ = 20000
        return Polygon([(m[0] + tq[0] * G_, m[1] + tq[1] * G_), (m[0] - tq[0] * G_, m[1] - tq[1] * G_), (m[0] - tq[0] * G_ - w[0] * G_, m[1] - tq[1] * G_ - w[1] * G_), (m[0] + tq[0] * G_ - w[0] * G_, m[1] + tq[1] * G_ - w[1] * G_)])
    aus = []
    for i in range(len(fs)):
        Q = V
        for j in range(len(fs)):
            if j != i:
                Hh = halb(i, j)
                if Hh is not None: Q = Q.intersection(Hh)
        tl = teile(Q)
        if not tl or max(q.area for q in tl) < 30: return None
        aus.append((max(tl, key=lambda q: q.area), fs[i][1]))
    if sum(q.area for q, _ in aus) < 0.97 * V.area: return None          # Splitter gingen verloren: lieber ein Körper
    return aus

def _platte(g, P, hoehe, koerper, endstelle, tuerme, FL):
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
    innen = P.buffer(-4); y_start = 0.0; gebaut = []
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
        xm = x + 55
        ki = rect(xm + 20, 1, xm + 24, 4); FL.append(dict(art='kiosk', block=g['block'], p=ring(ki))); gebaut.append(ki)
        y_start = y1 + 18 + 14                                     # Streifen der Gruppe, dahinter die Höfe
    nx = max(1, round(W / 105)); ny = max(1, round((Hh - y_start) / 105)); cw = W / nx; ch = (Hh - y_start) / ny
    m, tf, ek = 12.0, 12.0, 8.0; nr = 0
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
    _parken(g, P, W, Hh, rect, gebaut, FL)

def _parken(g, P, W, Hh, rect, gebaut, FL):
    """Parkplätze an der Straße (Wunschbild 20:06, Antwort 21:27): Senkrechtparken 5 m tief am Blockrand, 15 m vor den Ecken Schluss, 3 m von jeder Hauswand."""
    zu = shapely.union_all(gebaut).buffer(3.0) if gebaut else Polygon()
    zone = P.buffer(-1.0).difference(P.buffer(-17.0)).difference(zu); x0, y0, x1, y1 = P.bounds; rand = P.boundary
    for i in range(int((x1 - x0) // 25) + 1):                              # in Stücken von 25 m; 16 m tief = Fahrgasse und zwei Reihen (20 m² je Platz), schmaler = eine Reihe (12,5 m²)
        for j in range(int((y1 - y0) // 25) + 1):
            for q in teile(zone.intersection(box(x0 + i * 25, y0 + j * 25, x0 + i * 25 + 25, y0 + j * 25 + 25))):
                q = q.buffer(-2.4, join_style=2).buffer(2.4, join_style=2)       # Zipfel unter 4,8 m weg
                for t_ in teile(q):
                    if t_.area < 60 or t_.interiors or t_.distance(rand) > 1.2: continue
                    br = PH._breite(t_.minimum_rotated_rectangle); zwei = br >= 15
                    FL.append(dict(art='parkplatz', block=g['block'], p=ring(t_.simplify(0.1)), plaetze=int(t_.area / (20 if zwei else 12.5)) if zwei or br <= 6.5 else int(t_.area / 20), reihen=2 if zwei else 1))

def _seiten(x0, y0, cw, ch, m, tf, ek):
    return [(x0 + m, y0 + m, x0 + cw - m, y0 + m + tf), (x0 + m, y0 + ch - m - tf, x0 + cw - m, y0 + ch - m),
            (x0 + m, y0 + m + tf + ek, x0 + m + tf, y0 + ch - m - tf - ek), (x0 + cw - m - tf, y0 + m + tf + ek, x0 + cw - m, y0 + ch - m - tf - ek)]

if __name__ == '__main__':
    import shapely.ops
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    stellen = [(s.split(':')[0], float(s.split(':')[1]), float(s.split(':')[2]), float(s.split(':')[3])) for s in a[a.index('--stellen') + 1].split(',')] if '--stellen' in a else None
    D = json.load(open('art/karte3/geo/stand-l2.json')); Z = np.load('art/karte3/l3/hoehe.npy'); L = json.load(open('art/karte3/lage.json'))
    H = baue(D, Z, L, stellen); H['stellen'] = stellen
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    from collections import Counter
    print(json.dumps(dict(bloecke=len(H['bloecke']), haeuser=len({k['haus'] for k in H['koerper']}), koerper=len(H['koerper']), teile=dict(Counter(k['teil'] for k in H['koerper'])), satteldach=sum(1 for k in H['koerper'] if k.get('f')),
                          ersatz_grund=len(H['ersatz_grund']), durchfahrten=len(H['durchfahrten']), auto_durchfahrten=H['auto_durchfahrten'], voll=sum(1 for k in H['koerper'] if k.get('voll') and k['teil'] != 'eg')), ensure_ascii=False))
