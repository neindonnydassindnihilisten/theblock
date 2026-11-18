# Vorbild: SB6/SB7 (Satteldach, Giebel zur Straße bzw. Eckhaus traufständig), Bauzettel docs/plan/bauzettel-daecher.md (Okay 18.11.2026 „Okay, los (Vorschlag)“,
# Auftrag 2026-11-18-2128) – Dächer für jeden Grundriss.
"""Dachflächen aus dem Grundriss (gerades Skelett, „straight skeleton“) – eigene Umsetzung über die Wellenfront: Die Mitre-Innenversätze eines Vielecks
(shapely buffer mit join_style mitre) sind genau die Wellenfront des geraden Skeletts; jedes Stück der Wellenfront ist parallel zu einer Außenkante im Abstand d.
Die Fläche einer Kante ist das Gebiet, das ihr Stück überstreicht; ihre Höhe ist d · tan(Neigung) (eben). Brandwände: der Grundriss wird über die Brandwand hinaus
verlängert, so laufen die Traufflächen bis an die Wand, und dort steht ein Giebel. Über 7 m Firsthöhe bleibt das Dach flach (wie im Motor).

Aufruf: python3 tools/karte3/daecher.py <haeuser.json> --aus <ordner> [--nur x0,y0,x1,y1]
Schreibt <ordner>/haeuser.json: Hausteile mit Dach (vorder, og, zwickel) je Haus und Höhe zusammengelegt, Feld r3 = {'f': Dachflächen, 'g': Giebel} (Punkte [x, y, Höhe
über Traufe]); Seitenflügel mit Pultdach (f = 2, hoch an der Grundstücksgrenze); Terrassen mit Geländer; Hallen mit Oberlicht-Bändern."""
import json, math, os, sys, collections
import shapely
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box
from shapely.geometry.polygon import orient
from shapely.strtree import STRtree

KAPPE = 7.0          # höchste Firsthöhe über der Traufe (wie welt_motor.html: r = min(7, …))
SCHRITT = 0.05       # Schritt der Wellenfront in m
FN_STANDARD = 40.0   # Neigung, wenn das Haus keine hat (eigene Wahl, wie die Häuser-Probe für Altbau)


def _teile(g): return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1e-6]


def _kanten(E):
    """Kanten des Vielecks (gegen den Uhrzeigersinn, innen links): (a, b, Richtung, Innennormale, c) mit Abstand zur Geraden = n·p − c."""
    out = []
    for ring in [E.exterior] + list(E.interiors):
        C = list(ring.coords)
        for a, b in zip(C, C[1:]):
            l = math.dist(a, b)
            if l < 1e-6: continue
            d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); n = (-d[1], d[0])
            out.append((a, b, d, n, n[0] * a[0] + n[1] * a[1]))
    return out


def skelett(Q, brand=(), fn=FN_STANDARD, kappe=KAPPE, schritt=SCHRITT):
    """Dachflächen über Q. brand: Liste von Kanten (a, b) auf Brandwänden (dort Giebel). Gibt (flaechen, giebel) zurück; Punkte [x, y, z]."""
    Q = orient(Q, 1.0); t = math.tan(math.radians(fn)); dcap = kappe / t           # nicht vereinfachen: Teilpunkte an Brandwänden bleiben
    E = Q; L = 2 * dcap + 5                                                      # Verlängerung über die Brandwand: weiter als die Wellenfront läuft
    for a, b in brand:                                                           # über die Brandwand hinaus verlängern (Giebel)
        l = math.dist(a, b); d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); n = (-d[1], d[0])
        a2, b2 = (a[0] - n[0] * L, a[1] - n[1] * L), (b[0] - n[0] * L, b[1] - n[1] * L)
        E = E.union(Polygon([a, b, b2, a2]).buffer(0.001, join_style=2))
    E = orient(max(_teile(shapely.make_valid(E.simplify(0.005))), key=lambda q: q.area), 1.0)
    K = _kanten(E)
    def zuordnen(W, d):                                                          # Segmente der Wellenfront im Abstand d → (Kante, Segment)
        out = []
        for w in [orient(w, 1.0) for w in _teile(W) if w.area > 0.01]:          # gegen den Uhrzeigersinn wie die Kanten (buffer liefert im Uhrzeigersinn)
            for ring in [w.exterior] + list(w.interiors):
                C = list(ring.coords)
                for p0, p1 in zip(C, C[1:]):
                    l = math.dist(p0, p1)
                    if l < 1e-3: continue
                    dd = ((p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l); m = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); best = None
                    for i, (a, b, di, n, c) in enumerate(K):
                        if abs(dd[0] * di[0] + dd[1] * di[1] - 1) > 1e-5: continue
                        f = abs(n[0] * m[0] + n[1] * m[1] - c - d)
                        if f < 2e-3 and (best is None or f < best[0]): best = (f, i)
                    if best: out.append((best[1], p0, p1))
        return out
    # Ring zwischen zwei Wellenfronten: jedes Stück gehört der Kante, deren Segment es bildet (Streifen hinter dem Segment) – eben, ohne Spitzen
    teile = collections.defaultdict(list); prev, dprev = E, 0.0; k = 0; oben = Polygon()
    while True:
        k += 1; d = min(k * schritt, dcap)
        W = E.buffer(-d, join_style=2, mitre_limit=1e6); W = shapely.union_all([w for w in _teile(W) if w.area > 0.01]) if not W.is_empty else W
        ring = shapely.make_valid(prev.difference(W)) if not W.is_empty else prev
        frei = ring; h = (d - dprev) * 1.5
        for i, p0, p1 in zuordnen(prev, dprev):
            n = K[i][3]
            st = Polygon([p0, p1, (p1[0] + n[0] * h, p1[1] + n[1] * h), (p0[0] + n[0] * h, p0[1] + n[1] * h)]).buffer(1e-4)
            g = st.intersection(frei)
            if not g.is_empty and g.area > 1e-7: teile[i].append(g); frei = frei.difference(g)
        if not frei.is_empty and frei.area > 1e-6: teile[-1].append(frei)          # an Ecken übrig: später der Nachbarfläche mit der niedrigsten Ebene
        if W.is_empty: break
        if d >= dcap: oben = W; break
        prev, dprev = W, d
    def poly(g): return shapely.union_all(_teile(shapely.make_valid(g))) if not g.is_empty else Polygon()
    def sauber(g): return poly(poly(g).buffer(-0.005, join_style=2).buffer(0.005, join_style=2))   # Grate und Haarlinien weg
    fertig = [[i, sauber(shapely.union_all(v).buffer(0.003, join_style=2).intersection(Q))] for i, v in teile.items() if i >= 0]
    BIG = 4 * L + 2 * max(Q.bounds[2] - Q.bounds[0], Q.bounds[3] - Q.bounds[1])
    def band(i):                                                                 # Gebiet, in dem die Ebene der Kante i zwischen 0 und der Kappe liegt
        a, b, di, n, c = K[i]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        p0 = (m[0] - di[0] * BIG, m[1] - di[1] * BIG); p1 = (m[0] + di[0] * BIG, m[1] + di[1] * BIG)
        return Polygon([p0, p1, (p1[0] + n[0] * dcap, p1[1] + n[1] * dcap), (p0[0] + n[0] * dcap, p0[1] + n[1] * dcap)])
    fertig = [[i, poly(f.intersection(band(i)))] for i, f in fertig]
    schon = Polygon(); f2 = []
    for i, f in sorted(fertig, key=lambda x: -x[1].area):                         # Überlappungen (Saum der Stücke): die größere Fläche behält
        g = poly(f.difference(schon))
        if g.area > 1e-4: f2.append([i, g]); schon = shapely.union_all([schon, g])
    fertig = f2
    oben = poly(oben.intersection(Q)) if not oben.is_empty else Polygon()
    for r in _teile(poly(shapely.union_all(teile.get(-1, [Polygon()])).intersection(Q))):   # Eckreste: Nachbar mit niedrigster Ebene (untere Hülle)
        cp = r.representative_point()
        kand = sorted((K[i][3][0] * cp.x + K[i][3][1] * cp.y - K[i][4], idx) for idx, (i, f) in enumerate(fertig) if f.distance(r) < 1e-2)
        kand = [x for x in kand if x[0] >= -1e-3]
        if kand: idx = kand[0][1]; fertig[idx][1] = poly(shapely.union_all([fertig[idx][1], r.intersection(band(fertig[idx][0]))]))
    out = []
    def unter(i, j):                                                             # Halbebene, in der die Ebene i nicht über der Ebene j liegt: (ni−nj)·p ≤ ci−cj
        ni, ci = K[i][3], K[i][4]; nj, cj = K[j][3], K[j][4]; gx, gy, gc = ni[0] - nj[0], ni[1] - nj[1], ci - cj; gl = math.hypot(gx, gy)
        if gl < 1e-9: return None
        ux, uy = gx / gl, gy / gl; mc = Q.centroid; s_ = ux * mc.x + uy * mc.y - gc / gl; p0 = (mc.x - ux * s_, mc.y - uy * s_); vx, vy = -uy, ux   # Fußpunkt beim Haus (nicht beim Nullpunkt)
        return Polygon([(p0[0] + vx * BIG, p0[1] + vy * BIG), (p0[0] - vx * BIG, p0[1] - vy * BIG), (p0[0] - vx * BIG - ux * BIG, p0[1] - vy * BIG - uy * BIG), (p0[0] + vx * BIG - ux * BIG, p0[1] + vy * BIG - uy * BIG)])
    # Grate genau: jede Fläche = Grundriss ∩ Band ∩ (nicht über den Ebenen ihrer Nachbarflächen) – die Treppen der Schritte verschwinden, Grate sind gerade
    nach = {a_: [b_ for b_ in range(len(fertig)) if b_ != a_ and fertig[a_][1].distance(fertig[b_][1]) < 0.15 and fertig[a_][1].buffer(0.1).intersection(fertig[b_][1].buffer(0.1)).area > 0.1] for a_ in range(len(fertig))}   # Nachbarn mit gemeinsamer Grenze (≥ rund 0,5 m), nicht nur Eckpunkt
    genau = []
    for a_, (i, fi) in enumerate(fertig):
        g = Q.intersection(band(i))
        for b_ in nach[a_]:
            H_ = unter(i, fertig[b_][0])
            if H_ is None: continue
            if fi.intersection(H_).area < 0.5 * fi.area: H_ = Q.buffer(1.0).difference(H_)      # an einspringenden Ecken liegt die Fläche auf der anderen Seite der Winkelhalbierenden
            g = g.intersection(H_)
        g = poly(g); g = shapely.union_all([q for q in _teile(g) if q.intersection(fi).area > 0.3 * q.area] or [Polygon()])
        genau.append([i, g if g.area > 0.5 * fi.area else fi])
    schon = oben; f3 = []
    for i, g in sorted(genau, key=lambda x: -x[1].area):
        g2 = poly(g.difference(schon))
        if g2.area > 1e-4: f3.append([i, g2]); schon = shapely.union_all([schon, g2])
    luecke = poly(Q.difference(schon))                                           # was noch fehlt: zuerst nach der angenäherten Fläche (Wellenfront), dann Nachbar mit niedrigster Ebene
    if luecke.area > 1e-5:
        for i, fi in fertig:
            st = poly(luecke.intersection(fi).intersection(band(i)))
            if st.area > 1e-6:
                idx = next((x for x, (j, _) in enumerate(f3) if j == i), None)
                if idx is None: f3.append([i, st])
                else: f3[idx][1] = poly(shapely.union_all([f3[idx][1], st]))
                luecke = poly(luecke.difference(st))
        schon = shapely.union_all([oben] + [f for _, f in f3])
    for r in _teile(poly(Q.difference(schon))):
        if r.area < 1e-5: continue
        cp = r.representative_point()
        kand = sorted((K[i][3][0] * cp.x + K[i][3][1] * cp.y - K[i][4], idx) for idx, (i, f) in enumerate(f3) if f.distance(r) < 1e-2)
        kand = [x for x in kand if x[0] >= -1e-3]
        if kand: idx = kand[0][1]; f3[idx][1] = poly(shapely.union_all([f3[idx][1], r.intersection(band(f3[idx][0]))]))
    fertig = f3
    for i, f in fertig:
        a, b, di, n, c = K[i]
        for q in [q for q in _teile(shapely.make_valid(f.simplify(0.002))) if q.area >= 1e-4]:   # nur Punkte auf einer Linie weg: keine Lücken zwischen den Flächen
            P = [[round(x, 3), round(y, 3), round(min(kappe, max(0.0, t * (n[0] * x + n[1] * y - c))), 3)] for x, y in list(q.exterior.coords)[:-1]]
            if len(P) >= 3: out.append(P)
    for q2 in _teile(shapely.make_valid(oben.simplify(0.002))): out.append([[round(x, 3), round(y, 3), kappe] for x, y in list(q2.exterior.coords)[:-1]])
    giebel = []
    for a, b in brand:
        l = math.dist(a, b); dv = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); pts = []
        for F in out:
            for x, y, z in F:
                s = (x - a[0]) * dv[0] + (y - a[1]) * dv[1]; e = abs((x - a[0]) * dv[1] - (y - a[1]) * dv[0])
                if e < 0.05 and -0.05 <= s <= l + 0.05: pts.append((s, z))
        pts = sorted(set((round(s, 2), z) for s, z in pts if z > 0.02))
        if pts:
            g = [[a[0], a[1], 0.0]] + [[round(a[0] + dv[0] * s, 3), round(a[1] + dv[1] * s, 3), z] for s, z in pts] + [[b[0], b[1], 0.0]]
            giebel.append(g)
    return out, giebel


def brandkanten(Q, nachbarn):
    """Teilt die Kanten von Q dort, wo ein Nachbarhaus anfängt oder aufhört (≤ 0,3 m), und gibt (Q mit Teilpunkten, Brandwand-Kanten) zurück."""
    Q = orient(Q.simplify(0.01), 1.0)
    if not nachbarn: return Q, []
    N = shapely.union_all(nachbarn).buffer(0.3); NB = N.boundary; C = list(Q.exterior.coords); neu = []; out = []
    for a, b in zip(C, C[1:]):
        s = LineString([a, b]); neu.append(a); l = s.length
        if l < 1e-6: continue
        cut = s.intersection(NB); ts = sorted({round(s.project(p), 3) for p in getattr(cut, 'geoms', [cut]) if p.geom_type == 'Point'})
        ts = [t_ for t_ in ts if 0.3 < t_ < l - 0.3]
        pts = [a] + [tuple(s.interpolate(t_).coords[0]) for t_ in ts] + [b]
        neu += pts[1:-1]
        for p, q in zip(pts, pts[1:]):
            if math.dist(p, q) > 0.5 and N.contains(Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)): out.append((p, q))
    return orient(Polygon(neu), 1.0), out


DACH = ('vorder', 'og', 'zwickel')
FEHLER = []
DIAG = []


def baue(H, nur=None, D=None):
    K = H['koerper']; Z = shapely.union_all([box(*b) for b in nur]) if nur else None
    P = [shapely.make_valid(Polygon(k['p'])) for k in K]; baum = STRtree(P)
    gruppen = collections.defaultdict(list)
    for i, k in enumerate(K):
        if k.get('teil') in DACH and k.get('art') != 'halle' and (Z is None or P[i].intersects(Z)):
            gruppen[(k['haus'], round(k['oben'], 1))].append(i)
    weg = set(); neu = []; z = collections.Counter()
    for (haus, ob), ii in gruppen.items():
        if all(K[i].get('f') or K[i].get('dachp') for i in ii): z['schon_dach'] += 1; continue      # Häuser mit fertigem Satteldach bleiben, wie sie sind (nur flache Teile werden neu gedeckt)
        U = shapely.union_all([P[i] for i in ii]).buffer(0.02, join_style=2).buffer(-0.02, join_style=2)
        teile = _teile(shapely.make_valid(U))
        if len(teile) != 1: z['nicht_zusammen'] += 1; continue
        Q = teile[0]
        if Q.interiors: Q = Polygon(Q.exterior)
        haupt = max(ii, key=lambda i: (K[i]['teil'] == 'vorder', P[i].area)); kk = dict(K[haupt])
        nb = [P[j] for j in baum.query(Q.buffer(0.3)) if K[j].get('haus') != haus and K[j].get('teil') not in ('terrasse', 'sonderbau') and P[j].distance(Q) < 0.3]
        try: Q, bk = brandkanten(Q, nb); fl, gb = skelett(Q, bk, kk.get('fn') or FN_STANDARD)
        except Exception as e: z['fehler'] += 1; FEHLER.append((haus, str(e)[:80])); continue
        if not fl: z['leer'] += 1; continue
        kk.update(p=[[round(x, 2), round(y, 2)] for x, y in list(orient(Q, 1.0).exterior.coords)[:-1]], unten=min(K[i]['unten'] for i in ii), r3=dict(f=fl, g=gb))
        for f_ in ('f', 'fr', 'fh', 'dachp', 'first_ueber'): kk.pop(f_, None)
        kk['fn'] = K[haupt].get('fn') or FN_STANDARD; kk['teil'] = 'vorder' if any(K[i]['teil'] == 'vorder' for i in ii) else K[haupt]['teil']
        weg.update(ii); neu.append(kk); z['dach'] += 1; z['zusammengelegt'] += len(ii) - 1
    # Seitenflügel: Pultdach, hoch an der Grundstücksgrenze (bauzettel-daecher.md Punkt 4)
    GR = {}
    if D is not None:
        for g in D.get('grundstuecke', []) + H.get('ersatz_grund', []): GR[g['id']] = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in g['p']]))
    for i, k in enumerate(K):
        if k.get('teil') != 'fluegel' or i in weg or (Z is not None and not P[i].intersects(Z)): continue
        Q = P[i]; C = list(orient(Q.minimum_rotated_rectangle, 1.0).exterior.coords)[:4]
        if len(k['p']) != 4: k['p'] = [[round(x, 2), round(y, 2)] for x, y in C]
        E = [(k['p'][j], k['p'][(j + 1) % 4]) for j in range(4)]; lang = max(E, key=lambda e: math.dist(*e))
        fr = ((lang[1][0] - lang[0][0]) / math.dist(*lang), (lang[1][1] - lang[0][1]) / math.dist(*lang)); c = Q.centroid; nr = (-fr[1], fr[0])
        G = GR.get(k.get('grund'))
        if G is not None:
            plus, minus = Point(c.x + nr[0] * 3, c.y + nr[1] * 3), Point(c.x - nr[0] * 3, c.y - nr[1] * 3)
            if G.boundary.distance(minus) < G.boundary.distance(plus): nr = (-nr[0], -nr[1])
        k.update(f=2, fr=[round(fr[0], 4), round(fr[1], 4)], fh=[round(nr[0], 4), round(nr[1], 4)], fn=25.0); z['pult'] += 1
    # Terrassen: Geländer an den freien Kanten; Hallen: Oberlicht-Bänder
    extra = []
    for i, k in enumerate(K):
        if Z is not None and not P[i].intersects(Z): continue
        if k.get('teil') == 'terrasse':
            eigen = [P[j] for j in baum.query(P[i].buffer(0.3)) if j != i and K[j].get('haus') == k['haus']]
            frei = P[i].exterior.difference(shapely.union_all(eigen).buffer(0.3)) if eigen else P[i].exterior
            for s in getattr(frei, 'geoms', [frei]):
                if s.length < 0.5: continue
                g = s.buffer(0.05, cap_style=2).intersection(P[i].buffer(0.05))
                for q in _teile(g):
                    extra.append(dict(haus=k['haus'], grund=k.get('grund'), block=k.get('block'), nutzung=k.get('nutzung'), teil='gelaender', rolle='gelaender', p=[[round(x, 2), round(y, 2)] for x, y in list(q.exterior.coords)[:-1]],
                                      unten=k['oben'], oben=round(k['oben'] + 1.0, 2), stock=1, art='gelaender', dach='flach', viertel=k.get('viertel'), k=1))
            z['gelaender'] += 1
        if k.get('art') == 'halle' and k.get('teil') == 'vorder':
            R = P[i].minimum_rotated_rectangle; C = list(R.exterior.coords)[:4]
            e0, e1 = (C[0], C[1]), (C[1], C[2]); lang, kurz = (e0, e1) if math.dist(*e0) >= math.dist(*e1) else (e1, e0)
            L_ = math.dist(*lang); u = ((lang[1][0] - lang[0][0]) / L_, (lang[1][1] - lang[0][1]) / L_); B_ = math.dist(*kurz); v = (-u[1], u[0]); c = R.centroid
            for s in [x for x in range(-int(L_ / 2) + 6, int(L_ / 2) - 4, 8)]:
                q = Polygon([(c.x + u[0] * (s - 1) + v[0] * (-B_ / 2 + 3), c.y + u[1] * (s - 1) + v[1] * (-B_ / 2 + 3)), (c.x + u[0] * (s + 1) + v[0] * (-B_ / 2 + 3), c.y + u[1] * (s + 1) + v[1] * (-B_ / 2 + 3)),
                             (c.x + u[0] * (s + 1) + v[0] * (B_ / 2 - 3), c.y + u[1] * (s + 1) + v[1] * (B_ / 2 - 3)), (c.x + u[0] * (s - 1) + v[0] * (B_ / 2 - 3), c.y + u[1] * (s - 1) + v[1] * (B_ / 2 - 3))]).intersection(P[i].buffer(-1))
                for q2 in _teile(q):
                    extra.append(dict(haus=k['haus'], grund=k.get('grund'), block=k.get('block'), nutzung=k.get('nutzung'), teil='oberlicht', rolle='oberlicht', p=[[round(x, 2), round(y, 2)] for x, y in list(q2.exterior.coords)[:-1]],
                                      unten=k['oben'], oben=round(k['oben'] + 0.6, 2), stock=1, art='stationsdach', dach='grau', viertel=k.get('viertel'), k=1))
            z['oberlicht'] += 1
    H['koerper'] = [k for i, k in enumerate(K) if i not in weg] + neu + extra
    return H, dict(z)


if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    nur = [[float(v) for v in t.split(',')] for t in a[a.index('--nur') + 1].split(';')] if '--nur' in a else None
    H = json.load(open(a[0])); D = json.load(open('art/karte3/geo/stand-l2.json'))
    H, z = baue(H, nur, D)
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(json.dumps(z)); print(FEHLER[:15])
