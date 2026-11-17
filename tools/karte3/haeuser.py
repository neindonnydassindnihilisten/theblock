# Vorbild: SB7, SB8, SB8b, SB9, SB12 – Häuser auf den Grundstücken (Lieferung B, bauzettel-haeuser-b.md); Probe (Auftrag 2026-11-17-1858).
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
  39 Sonderfläche: Platzhalter-Körper (Antwort 18:45).   36–38 Gewerbe, Hafen, Speicher: noch nicht in der Probe."""
import json, sys, os, math, zlib, numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely import affinity

EG = {30: 4.2, 31: 4.2, 32: 4.2, 33: 3.3, 34: 3.3, 35: 2.8}; OG = {30: 3.6, 31: 3.6, 32: 3.6, 33: 2.9, 34: 2.9, 35: 2.8}
STOCK = {30: (3, 4), 31: (4, 5), 32: (3, 5), 33: (1, 2), 34: (4, 5), 35: (5, 6)}
TIEFE = {30: 13.0, 31: 13.0, 32: 12.0, 34: 12.0}
BLOCKRAND = (30, 31, 32, 34); REST_MIN = 5.0; GIEBEL_MAX = 11.5
ART = {30: 'kern', 31: 'altbau', 32: 'mitte', 33: 'einfach', 34: 'einfach', 35: 'platte', 39: 'kesselhaus'}
BAUSATZ = {30: 'Giebelhaus', 31: 'Gründerzeit', 32: 'Gründerzeit einfach', 33: 'Siedlungshaus', 34: 'Nachkriegsbau', 35: 'Platte', 39: 'Einzelstück'}
DACH = {30: 'rot', 31: 'braun', 32: 'braun', 33: 'rot', 34: 'rot', 35: 'flach', 39: 'grau'}
DF_B = 3.0; DF_H = 3.6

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
    DF0 = {}
    for d in D.get('durchfahrten', []): DF0.setdefault(d['block'], []).append(Point(d['p']))

    def lauf(auto):
        K = []; DFK = []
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
            if n == 35: _platte(g, P, hoehe, koerper, endstelle if BL[g['block']].get('viertel') == 'Platte Ost' and P.distance(endstelle) < 100 else None); continue
            front = P.boundary.intersection(SRb)
            if g['art'] == 'durch':                                           # von Straße zu Straße: Haus an der längeren Front, hinten Hof mit Tor zur zweiten Straße
                fs = [l for l in getattr(shapely.ops.linemerge(front) if front.geom_type == 'MultiLineString' else front, 'geoms', [front]) if l.geom_type == 'LineString']
                if fs: front = max(fs, key=lambda l: l.length)
            lg = laengstes(front)
            if lg is None or front.length < 2: continue
            _, a, b = lg; L_ = math.dist(a, b); d = ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_); nrm = (-d[1], d[0]); c = P.centroid
            if (c.x - a[0]) * nrm[0] + (c.y - a[1]) * nrm[1] < 0: nrm = (-nrm[0], -nrm[1])
            T = max(front.distance(Point(q)) for q in P.exterior.coords)          # Grundstückstiefe hinter der Front
            haus = 'G%d' % g['id']; eck = g['art'] == 'eck'
            if n == 33:                                                           # Siedlungshaus: 5 m Vorgarten, 9,5 m tief, seitlich 3 m frei
                Q = front.buffer(14.5).intersection(P).difference(front.buffer(5.0)).intersection(P.buffer(-3, join_style=2).union(front.buffer(14.5).intersection(P).difference(P.boundary.difference(front.buffer(1)).buffer(3))))
                Q = max(teile(Q), key=lambda q: q.area) if teile(Q) else None
                if Q is None: continue
                Q = Q.minimum_rotated_rectangle.intersection(Q).simplify(0.2); st = 1 + (wuerfel(g['id'], 's') < .5)
                t_ = Q.exterior.interpolate(Q.exterior.project(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))); z = hoehe(t_.x, t_.y)
                koerper(haus, g, 'vorder', Q, z, z + hoehe_haus(n, st), st, tuer=[round(t_.x, 2), round(t_.y, 2)], **satteldach(Q, laengs=d, neigung=45)); continue
            if not eck and wuerfel(g['id'], 'luecke') < 0.04: continue            # Baulücke (A23: 2–6 %)
            t = TIEFE[n]; voll = T - t < REST_MIN                                 # kein Resthof unter 5 m: ganz bebaut
            V = P if voll else front.buffer(t).intersection(P)
            V = max(teile(V), key=lambda q: q.area) if teile(V) else None
            if V is None: continue
            if not voll:
                V = V.simplify(0.05).intersection(P); V = max(teile(V), key=lambda q: q.area)
                rest = P.difference(V.buffer(0.05))                                # an Ecken kann trotzdem nur ein Streifen bleiben (Meldung 19:35, Bild 3)
                if any(q.area > 2 and q.buffer(-REST_MIN / 2 + .05).is_empty for q in getattr(rest, 'geoms', [rest])): V = P; voll = True
            lo, hi = STOCK[n]; st = lo + int(wuerfel(g['id'], 'st') * (hi - lo + 1)); st = min(hi, st + (1 if eck and n == 30 else 0))
            dfs = [q for q in DF0.get(g['block'], []) + auto.get(g['id'], []) if P.boundary.distance(q) < 0.5 and front.distance(q) < 0.5]
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if any(Point(m).distance(q) < 3.5 for q in dfs): v = min(4.5, L_ / 2 - .8); m = (m[0] + d[0] * v, m[1] + d[1] * v)
            z = hoehe(m[0] - nrm[0] * 1.5, m[1] - nrm[1] * 1.5); H = hoehe_haus(n, st)
            giebel = n == 30 and not eck and front.length <= GIEBEL_MAX           # giebelständig nur auf schmalen Altstadtgrundstücken (SB6, SB7)
            dach = satteldach(V, laengs=nrm if giebel else d, neigung=50 if giebel else 35 if n == 30 else 30)
            info = dict(tuer=[round(m[0], 2), round(m[1], 2)], fachwerk=bool(n == 30 and wuerfel(g['id'], 'fw') < 0.45), durchfahrt=[[round(q.x, 2), round(q.y, 2)] for q in dfs],
                        voll=voll, eck=eck, tiefe=round(T if voll else t, 1), front=round(L_, 1), mitte=[round((a[0] + b[0]) / 2, 2), round((a[1] + b[1]) / 2, 2)])
            if dfs:                                                                # Erdgeschoss mit Lücke, darüber das ganze Haus
                kasten = []; tk = (T if voll else t) + 1
                for q in dfs:
                    fl = laengstes(front.intersection(q.buffer(4))) or lg; dd = ((fl[2][0] - fl[1][0]) / fl[0], (fl[2][1] - fl[1][1]) / fl[0]); nn = (-dd[1], dd[0])
                    if (c.x - q.x) * nn[0] + (c.y - q.y) * nn[1] < 0: nn = (-nn[0], -nn[1])
                    pt = lambda s, u: (q.x + dd[0] * s + nn[0] * u, q.y + dd[1] * s + nn[1] * u)
                    kq = Polygon([pt(-DF_B / 2, -.5), pt(DF_B / 2, -.5), pt(DF_B / 2, tk), pt(-DF_B / 2, tk)]); kasten.append(kq); DFK.append(dict(block=g['block'], haus=haus, z=round(z, 2), kasten=ring(kq), auto=q in auto.get(g['id'], [])))
                for q in teile(V.difference(shapely.union_all(kasten))): koerper(haus, g, 'eg', q.simplify(0.05), z, z + DF_H, 1, dach='flach', **info)
                koerper(haus, g, 'og', V, z + DF_H, z + H, st, **info, **dach)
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

    K, DFK = lauf({}); auto = {}
    for bid in sorted(wahl):                                                   # Zugang: Block-Inneres ohne Weg zur Straße → Durchfahrt (Antwort 19:33)
        if BL[bid]['nutzung'] not in BLOCKRAND: continue
        eg = [Polygon(k['p']).buffer(0) for k in K if k['block'] == bid and k['teil'] != 'og']
        if not eg: continue
        frei = BP[bid].difference(shapely.union_all(eg).buffer(0.05))
        for q in getattr(frei, 'geoms', [frei]):
            if q.area < 60 or q.boundary.intersection(SRb).length >= 2.5: continue
            kand = [k for k in K if k['block'] == bid and k['teil'] == 'vorder' and not k.get('eck') and Polygon(k['p']).distance(q) < 0.3]
            if not kand: continue
            k = max(kand, key=lambda k: (not k['voll'], k['front'])); auto.setdefault(k['grund'], []).append(Point(k['mitte']))
    if auto: K, DFK = lauf(auto)
    return dict(stand='art/karte3/geo/stand-l2.json', bloecke=sorted(wahl), koerper=K, ersatz_grund=ERS, durchfahrten=DFK, auto_durchfahrten=sum(len(v) for v in auto.values()))

def _platte(g, P, hoehe, koerper, endstelle):
    """Höfe nach dem Vorbildbild (archiv-1111/23): Block in Zellen von rund 100 m, je Zelle vier Riegel am Rand, Ecken offen, eine Seite offen (U).
    Annahmen ohne Maßstab im Bild: Zelle 85–125 m, Riegel 12 m tief, 8 m vom Rand, Ecklücke 15 m; Hochhäuser 18 × 18 m und 24 × 24 m."""
    R = P.minimum_rotated_rectangle; c = list(R.exterior.coords); o = c[0]; W = math.dist(c[0], c[1]); Hh = math.dist(c[1], c[2])
    u = ((c[1][0] - o[0]) / W, (c[1][1] - o[1]) / W); v = ((c[2][0] - c[1][0]) / Hh, (c[2][1] - c[1][1]) / Hh)
    nx = max(1, round(W / 105)); ny = max(1, round(Hh / 105)); cw = W / nx; ch = Hh / ny; innen = P.buffer(-7); nr = 0
    pt = lambda x, y: (o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y)
    zellen = [(i, j, Point(pt((i + .5) * cw, (j + .5) * ch))) for i in range(nx) for j in range(ny)]
    turm = min(zellen, key=lambda z_: z_[2].distance(endstelle))[:2] if endstelle is not None else None
    for i, j, mitte in zellen:
        x0, y0 = i * cw, j * ch
        if (i, j) == turm:                                                    # Hochhausgruppe statt der Riegel (P3), gerade zum Block
            for k_, (dx, dy, kante, st) in enumerate([(-32, -17, 18, 11), (-2, -17, 18, 10), (28, -17, 18, 11), (-17, 19, 18, 10), (17, 19, 24, 18)]):
                cx, cy = x0 + cw / 2 + dx, y0 + ch / 2 + dy; Q = Polygon([pt(cx - kante / 2, cy - kante / 2), pt(cx + kante / 2, cy - kante / 2), pt(cx + kante / 2, cy + kante / 2), pt(cx - kante / 2, cy + kante / 2)])
                if not innen.contains(Q): continue
                t = pt(cx, cy - kante / 2); z = hoehe(*pt(cx, cy)); koerper('T%d_%d' % (g['id'], k_), g, 'hochhaus', Q, z, z + st * 2.8, st, tuer=[round(t[0], 2), round(t[1], 2)])
            continue
        m, tf, ek = 8.0, 12.0, 15.0; offen = (i + 2 * j) % 4
        seiten = [((x0 + m + ek, y0 + m), (x0 + cw - m - ek, y0 + m + tf)), ((x0 + cw - m - tf, y0 + m + ek), (x0 + cw - m, y0 + ch - m - ek)),
                  ((x0 + m + ek, y0 + ch - m - tf), (x0 + cw - m - ek, y0 + ch - m)), ((x0 + m, y0 + m + ek), (x0 + m + tf, y0 + ch - m - ek))]
        for s_, ((xa, ya), (xb, yb)) in enumerate(seiten):
            if s_ == offen or xb - xa < 11 or yb - ya < 11: continue
            Q = Polygon([pt(xa, ya), pt(xb, ya), pt(xb, yb), pt(xa, yb)]).intersection(innen)
            if Q.geom_type != 'Polygon' or Q.area < 0.8 * (xb - xa) * (yb - ya): continue
            nr += 1; st = 5 + (wuerfel(g['id'], nr) < .5); t = pt((xa + xb) / 2, ya) if s_ in (0, 2) else pt(xa, (ya + yb) / 2); z = hoehe(*pt((xa + xb) / 2, (ya + yb) / 2))
            koerper('L%d_%d' % (g['id'], nr), g, 'riegel', Q.simplify(0.05), z, z + st * 2.8, st, tuer=[round(t[0], 2), round(t[1], 2)])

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
