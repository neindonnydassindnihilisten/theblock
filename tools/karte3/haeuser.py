# Vorbild: SB7, SB8, SB8b, SB9, SB12 – Häuser auf den Grundstücken (Lieferung B, bauzettel-haeuser-b.md); Probe (Auftrag 2026-11-17-1858).
"""Baut Häuser als schlichte Körper aus den Grundstücken eines Stands (art/karte3/geo/stand-l2.json). Ändert den Stand nicht.

Aufruf: python3 tools/karte3/haeuser.py --aus <ordner> [--stellen name:x:y:r,…]   (ohne --stellen: ganze Stadt – erst nach Okay)
Schreibt <ordner>/haeuser.json: koerper (je Körper: haus, grund, block, nutzung, teil, p, unten, oben, stock, dach, f/fr/fn, tuer, viertel, bausatz, fachwerk),
riegel_grund und riegel_hof (Wohnhof der 50er: je Riegel ein Grundstück, Antwort 17.11., 18:45), durchfahrten (Kasten für Prüfung H8), bloecke.
Regeln (Maße: bauzettel-haeuser-b.md, architektur.md Abschnitt 1):
  Blockrand (30 Altstadt, 31 Gründerzeit, 32 Hafenvorstadt): Haus = Grundstück ∩ Streifen hinter der Front (SB7, SB12: Wände auf den Linien).
    Altstadt: Tiefe höchstens Grundstückstiefe − 3 m (Antwort 18:45 „3 m Hof bleibt“), giebelständig; Eckhaus an beiden Straßen (traufständig, SB7).
    Gründerzeit: Seitenflügel an einer Seitengrenze auf tiefen Grundstücken, höchstens halbe Breite, 5 m vor der Rückgrenze (SB7, Lübeck/Dresden).
    Lücken 2–6 % (A23), fest je Grundstück. Durchfahrt 3 × 3,6 m im Erdgeschoss, darüber geht das Haus weiter (architektur.md).
  33 Siedlung der 30er: kleines Haus hinter 5 m Vorgarten (SB9).   34 Wohnhof der 50er: Riegel am Blockrand, Lücken an den Ecken (SB8b, Reutershagen).
  35 Platte: Riegel am Rand der Höfe, Durchgänge (SB8, P1); Platte Ost: Hochhausgruppe 10–11 Geschosse und eines mit 18 an der Endstelle (P3, Antwort 18:45).
  39 Sonderfläche: Platzhalter-Körper (Antwort 18:45).   36–38 Gewerbe, Hafen, Speicher: noch nicht in der Probe."""
import json, sys, os, math, zlib, numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely import affinity

EG = {30: 4.2, 31: 4.2, 32: 4.2, 33: 3.3, 34: 3.3, 35: 2.8}; OG = {30: 3.6, 31: 3.6, 32: 3.6, 33: 2.9, 34: 2.9, 35: 2.8}
STOCK = {30: (3, 4), 31: (4, 5), 32: (3, 5), 33: (1, 2), 34: (4, 5), 35: (5, 6)}
TIEFE = {30: 13.0, 31: 13.0, 32: 12.0}
ART = {30: 'kern', 31: 'altbau', 32: 'mitte', 33: 'einfach', 34: 'einfach', 35: 'platte', 39: 'kesselhaus'}
BAUSATZ = {30: 'Giebelhaus', 31: 'Gründerzeit', 32: 'Gründerzeit einfach', 33: 'Siedlungshaus', 34: 'Nachkriegsbau', 35: 'Platte', 39: 'Einzelstück'}
DACH = {30: 'rot', 31: 'braun', 32: 'braun', 33: 'rot', 34: 'rot', 35: 'flach', 39: 'grau'}
HOF_MIN = 3.0; DF_B = 3.0; DF_H = 3.6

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

def baue(D, Z, L, stellen=None, M=3.0):
    SR = mp(D['strassenraum']); SRb = SR.buffer(0.3); shapely.prepare(SRb)
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    BL = {b['id']: b for b in D['bloecke']}; BP = {i: mp(b['p']) for i, b in BL.items()}
    if stellen: wahl = {i for i, P in BP.items() if any(P.distance(Point(x, y)) < r for _, x, y, r in stellen)}
    else: wahl = set(BP)
    DF = {}
    for d in D.get('durchfahrten', []): DF.setdefault(d['block'], []).append(Point(d['p']))
    endstelle = Point(next(o['p'] for o in L['orte'] if 'Endstelle' in o['n']))
    K = []; RG = []; RH = []; DFK = []; zu_flach = 0; nid = [900000]
    def koerper(haus, g, teil, P, unten, oben, stock, **kw):
        K.append(dict(haus=haus, grund=g['id'], block=g['block'], nutzung=g['nutzung'], teil=teil, p=ring(P), unten=round(unten, 2), oben=round(oben, 2), stock=stock,
                      art=ART[g['nutzung']], dach=kw.pop('dach', DACH[g['nutzung']]), viertel=BL[g['block']].get('viertel'), bausatz=BAUSATZ[g['nutzung']], k=1, **kw))
    for g in D['grundstuecke']:
        if g['block'] not in wahl or g['art'] == 'hof': continue
        n = g['nutzung']; P = mp(g['p']); P = max(teile(P), key=lambda q: q.area) if teile(P) else None
        if P is None or n in (36, 37, 38): continue
        if n == 39:                                                   # Platzhalter: schlichter Körper in ungefährer Größe
            Q = P.buffer(-6, join_style=2)
            for q in teile(Q)[:1]:
                c = q.representative_point(); z = hoehe(c.x, c.y); koerper('P%d' % g['id'], g, 'platzhalter', q.simplify(0.5), z, z + 12, 3, dach='grau')
            continue
        if n == 34: _wohnhof(g, P, SRb, hoehe, koerper, RG, RH, nid); continue
        if n == 35: _platte(g, P, hoehe, koerper, endstelle if BL[g['block']].get('viertel') == 'Platte Ost' and P.distance(endstelle) < 100 else None); continue
        front = P.boundary.intersection(SRb)
        if g['art'] == 'durch':                                               # von Straße zu Straße: Haus an der längeren Front, hinten Hof mit Tor zur zweiten Straße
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
            Q = max(teile(Q), key=lambda q: q.area, default=None) if teile(Q) else None
            if Q is None: continue
            Q = Q.minimum_rotated_rectangle.intersection(Q).simplify(0.2); st = 1 + (wuerfel(g['id'], 's') < .5)
            t = Q.exterior.interpolate(Q.exterior.project(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))); z = hoehe(t.x, t.y)
            koerper(haus, g, 'vorder', Q, z, z + hoehe_haus(n, st), st, tuer=[round(t.x, 2), round(t.y, 2)], **satteldach(Q, laengs=d, neigung=45)); continue
        if not eck and wuerfel(g['id'], 'luecke') < 0.04: continue            # Baulücke (A23: 2–6 %)
        t = TIEFE[n]
        if n == 30: t = min(t, T - HOF_MIN)
        else: t = min(t, T)
        if t < 5: zu_flach += 1; continue
        V = front.buffer(t).intersection(P); V = max(teile(V), key=lambda q: q.area, default=None) if teile(V) else None
        if V is None: continue
        V = V.simplify(0.05).intersection(P); V = max(teile(V), key=lambda q: q.area); lo, hi = STOCK[n]; st = lo + int(wuerfel(g['id'], 'st') * (hi - lo + 1)); st = min(hi, st + (1 if eck and n == 30 else 0))
        dfs = [q for q in DF.get(g['block'], []) if P.boundary.distance(q) < 0.5 and front.distance(q) < 0.5]
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if any(Point(m).distance(q) < 3.5 for q in dfs): m = (m[0] + d[0] * min(4.5, L_ / 2 - .8), m[1] + d[1] * min(4.5, L_ / 2 - .8))
        z = hoehe(m[0] - nrm[0] * 1.5, m[1] - nrm[1] * 1.5); H = hoehe_haus(n, st)
        dach = {} if eck else satteldach(V, quer_zu=d if n == 30 else None, laengs=None if n == 30 else d, neigung=50 if n == 30 else 30)
        if n == 30 and dach: dach = satteldach(V, laengs=nrm, neigung=50)           # giebelständig: First quer zur Straße
        info = dict(tuer=[round(m[0], 2), round(m[1], 2)], fachwerk=bool(n == 30 and wuerfel(g['id'], 'fw') < 0.45), durchfahrt=[[round(q.x, 2), round(q.y, 2)] for q in dfs])
        if dfs:                                                                # Erdgeschoss mit Lücke, darüber das ganze Haus
            kasten = []
            for q in dfs:
                fl = laengstes(front.intersection(q.buffer(4))) or lg; dd = ((fl[2][0] - fl[1][0]) / fl[0], (fl[2][1] - fl[1][1]) / fl[0]); nn = (-dd[1], dd[0])
                if (c.x - q.x) * nn[0] + (c.y - q.y) * nn[1] < 0: nn = (-nn[0], -nn[1])
                kq = Polygon([(q.x - dd[0] * DF_B / 2 - nn[0] * .5, q.y - dd[1] * DF_B / 2 - nn[1] * .5), (q.x + dd[0] * DF_B / 2 - nn[0] * .5, q.y + dd[1] * DF_B / 2 - nn[1] * .5),
                              (q.x + dd[0] * DF_B / 2 + nn[0] * (t + 1), q.y + dd[1] * DF_B / 2 + nn[1] * (t + 1)), (q.x - dd[0] * DF_B / 2 + nn[0] * (t + 1), q.y - dd[1] * DF_B / 2 + nn[1] * (t + 1))])
                kasten.append(kq); DFK.append(dict(block=g['block'], haus=haus, z=round(z, 2), kasten=ring(kq)))
            for q in teile(V.difference(shapely.union_all(kasten))): koerper(haus, g, 'eg', q.simplify(0.05), z, z + DF_H, 1, dach='flach', **info)
            koerper(haus, g, 'og', V, z + DF_H, z + H, st, **info, **dach)
        else: koerper(haus, g, 'vorder', V, z, z + H, st, **info, **dach)
        if n == 31 and not eck and T >= 30 and L_ >= 12:                   # Seitenflügel: halbe Breite (höchstens 6 m), 5 m vor der Rückgrenze
            w = min(L_ / 2, 6.0); s0 = 0 if wuerfel(g['id'], 'fl') < .5 else L_ - w
            if not any(abs((q.x - a[0]) * d[0] + (q.y - a[1]) * d[1] - (s0 + w / 2)) < w / 2 + 2 for q in dfs):
                pt = lambda s, u: (a[0] + d[0] * s + nrm[0] * u, a[1] + d[1] * s + nrm[1] * u)
                F = Polygon([pt(s0, t), pt(s0 + w, t), pt(s0 + w, T - 5), pt(s0, T - 5)]).intersection(P).difference(V)
                for q in teile(F)[:1]:
                    if q.area > 20: koerper(haus, g, 'fluegel', q.simplify(0.05), z, z + hoehe_haus(n, st - 1), st - 1, dach='flach')
    return dict(stand='art/karte3/geo/stand-l2.json', bloecke=sorted(wahl), koerper=K, riegel_grund=RG, riegel_hof=RH, durchfahrten=DFK, zu_flach=zu_flach)

def _seiten(P, mind=40):
    """Gerade Seiten eines Blocks (vereinfacht auf 2 m) mit Innennormale."""
    S = P.simplify(2.0); c = list(S.exterior.coords); aus = []; ccw = S.exterior.is_ccw
    for a, b in zip(c, c[1:]):
        L_ = math.dist(a, b)
        if L_ < mind: continue
        d = ((b[0] - a[0]) / L_, (b[1] - a[1]) / L_); n = (-d[1], d[0]) if ccw else (d[1], -d[0]); aus.append((a, d, n, L_))
    return aus

def _riegel(a, d, n, L_, ab, tiefe, eck, lang, luecke):
    """Rechtecke entlang einer Seite: ab m hinter der Kante, tiefe m tief, an den Ecken eck m frei, Stücke höchstens lang m mit luecke m dazwischen."""
    frei = L_ - 2 * eck
    if frei < 24: return []
    k = max(1, math.ceil((frei + luecke) / (lang + luecke))); stueck = (frei - (k - 1) * luecke) / k; aus = []
    for i in range(k):
        s0 = eck + i * (stueck + luecke); pt = lambda s, u: (a[0] + d[0] * s + n[0] * u, a[1] + d[1] * s + n[1] * u)
        aus.append((Polygon([pt(s0, ab), pt(s0 + stueck, ab), pt(s0 + stueck, ab + tiefe), pt(s0, ab + tiefe)]), Polygon([pt(s0 - 2, 0), pt(s0 + stueck + 2, 0), pt(s0 + stueck + 2, ab + tiefe + 5), pt(s0 - 2, ab + tiefe + 5)]), pt(s0 + stueck / 2, ab)))
    return aus

def _wohnhof(g, P, SRb, hoehe, koerper, RG, RH, nid):
    """SB8b: Riegel am Blockrand um den grünen Hof, Lücken an den Ecken; je Riegel ein Grundstück, der Hof gemeinsam (Antwort 18:45)."""
    plots = []; st = 4 + (wuerfel(g['id'], 'st') < .5)
    for a, d, n, L_ in _seiten(P):
        for R, G_, t in _riegel(a, d, n, L_, 0, 11.0, 18.0, 70.0, 8.0):
            R = R.intersection(P); G_ = G_.intersection(P)
            if R.geom_type != 'Polygon' or R.area < 150 or G_.geom_type != 'Polygon' or any(G_.intersection(p).area > 1 for p in plots) or G_.boundary.intersection(SRb).length < 10: continue   # Riegel nur an einer Straße
            nid[0] += 1; gid = nid[0]; plots.append(G_); RG.append(dict(id=gid, block=g['block'], art='riegel', p=ring(G_)))
            z = hoehe(t[0] + n[0] * 2, t[1] + n[1] * 2); gg = dict(g, id=gid)
            koerper('R%d' % gid, gg, 'riegel', R.simplify(0.05), z, z + hoehe_haus(34, st), st, tuer=[round(t[0], 2), round(t[1], 2)], **satteldach(R, laengs=d, neigung=30))
    hof = P.difference(shapely.union_all(plots)) if plots else P
    hof = max(teile(hof), key=lambda q: q.area) if teile(hof) else hof
    RH.append(dict(block=g['block'], p=ring(hof.simplify(0.05))))

def _platte(g, P, hoehe, koerper, endstelle):
    """SB8/P1: Riegel am Rand, 8 m hinter dem Wohnweg, Durchgänge alle rund 70 m; P3: Hochhausgruppe an der Endstelle (nur der nächste Block)."""
    i = 0; belegt = []
    for a, d, n, L_ in _seiten(P, 60):
        for R, _, t in _riegel(a, d, n, L_, 8.0, 12.0, 26.0, 70.0, 12.0):
            R = R.intersection(P.buffer(-6))
            if R.geom_type != 'Polygon' or R.area < 300 or any(R.distance(b) < 8 for b in belegt): continue
            belegt.append(R); i += 1; st = 5 + (wuerfel(g['id'], i) < .5); z = hoehe(t[0] + n[0] * 2, t[1] + n[1] * 2)
            koerper('L%d_%d' % (g['id'], i), g, 'riegel', R.simplify(0.05), z, z + st * 2.8, st, tuer=[round(t[0], 2), round(t[1], 2)])
    if endstelle is not None:                                         # Hochhausgruppe: vier Punkthäuser mit 10–11 Geschossen und eines mit 18
        inn = P.buffer(-52)
        if not inn.is_empty:
            pk = shapely.ops.nearest_points(inn, endstelle)[0]; c = P.centroid; L_ = math.dist((pk.x, pk.y), (c.x, c.y)) or 1; d = ((c.x - pk.x) / L_, (c.y - pk.y) / L_); n = (-d[1], d[0])
            for j, (s, u, kante, st) in enumerate([(0, 0, 24, 18), (0, -42, 18, 11), (0, 42, 18, 10), (40, -22, 18, 11), (40, 22, 18, 10)]):
                x = pk.x + d[0] * s + n[0] * u; y = pk.y + d[1] * s + n[1] * u; Q = affinity.rotate(box(x - kante / 2, y - kante / 2, x + kante / 2, y + kante / 2), math.degrees(math.atan2(d[1], d[0])), origin=(x, y))
                if not P.buffer(-6).contains(Q) or any(Q.distance(b) < 10 for b in belegt): continue
                belegt.append(Q); z = hoehe(x, y); t = Q.exterior.interpolate(0)
                koerper('T%d_%d' % (g['id'], j), g, 'hochhaus', Q, z, z + st * 2.8, st, tuer=[round(t.x, 2), round(t.y, 2)])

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
                          riegel_grund=len(H['riegel_grund']), durchfahrten=len(H['durchfahrten']), zu_flach=H['zu_flach']), ensure_ascii=False))
