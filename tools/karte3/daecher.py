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
import numpy as np
import shapely
import shapely.ops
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


def skelett_genau(Q, brand=(), fn=FN_STANDARD):
    """Neubau (Auftrag 2026-11-18-2343): genaues gerades Skelett mit dem Paket ladybug-geometry-polyskel (Felkel und Obdržálek 1998, Ereignisse statt Schritte).
    Jede Fläche gehört zu einer Außenkante; Höhe jedes Punkts = Abstand zur Geraden dieser Kante · tan(Neigung) – an gemeinsamen Knoten gleich, also ohne Stufen.
    Brandwände wie bisher: Grundriss über die Wand verlängert, Skelett der verlängerten Form, an der Wand geschnitten → Giebel. Gibt (flaechen, giebel) zurück."""
    from ladybug_geometry_polyskel.polyskel import skeleton_as_subtree_list
    from ladybug_geometry.geometry2d import Point2D, Polygon2D
    t = math.tan(math.radians(fn)); ausd = max(Q.bounds[2] - Q.bounds[0], Q.bounds[3] - Q.bounds[1]); L = ausd + 5
    E = Q; aussen = {}
    for a, b in brand:                                                           # über die Brandwand hinaus verlängern (Giebel), weiter als die halbe Hausbreite
        l = math.dist(a, b); d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); n = (-d[1], d[0])
        E = E.union(Polygon([a, b, (b[0] - n[0] * L, b[1] - n[1] * L), (a[0] - n[0] * L, a[1] - n[1] * L)]).buffer(0.001, join_style=2))
        for p_ in (a, b): aussen.setdefault((round(p_[0], 3), round(p_[1], 3)), []).append((p_[0] - n[0] * L, p_[1] - n[1] * L))
    for (x, y), ws in aussen.items():                                            # Brandwand um eine Ecke: Keil zwischen beiden Verlängerungen füllen (sonst Kerbe → falsches Skelett)
        if len(ws) == 2: E = E.union(Polygon([(x, y), ws[0], ws[1]]).buffer(0.001, join_style=2))
    E = orient(max(_teile(shapely.make_valid(E.simplify(0.01))), key=lambda q: q.area), 1.0)
    if E.interiors: E = Polygon(E.exterior)
    K = _kanten(E); C = list(E.exterior.coords)[:-1]
    st = skeleton_as_subtree_list(Polygon2D([Point2D(x, y) for x, y in C]), tolerance=1e-5)
    linien = [LineString([a, b]) for a, b, *_ in K] + [LineString([(s.source.x, s.source.y), (k.x, k.y)]) for s in st for k in s.sinks if math.dist((s.source.x, s.source.y), (k.x, k.y)) > 1e-6]
    zellen = [q for q in shapely.polygonize(list(shapely.union_all(linien).geoms) if hasattr(shapely.union_all(linien), 'geoms') else [shapely.union_all(linien)]).geoms if q.area > 1e-8]
    ebene = collections.defaultdict(list)                                         # Zelle → Kante: Punkt knapp innen neben der Kantenmitte
    for z_ in zellen:
        rand = z_.exterior.buffer(1e-5); ZC = list(z_.exterior.coords)
        laenge = [LineString([a, b]).intersection(rand).length if min(n[0] * x + n[1] * y - c for x, y in ZC) > -1e-3 else 0.0 for a, b, d, n, c in K]   # die Außenkante auf dem Rand der Zelle, vor der die ganze Zelle liegt
        best = max(range(len(K)), key=lambda i: laenge[i])
        if laenge[best] < 1e-4:                                                   # Zelle ohne eigene Kante = Fehler des Verfahrens: winzige weg, sonst ganz neu versuchen (gröber oder geteilt)
            if z_.area < 0.1: FEHLER.append(('Zelle ohne Kante, weggelassen', round(z_.area, 3))); continue   # unsichtbar klein; D2 misst, was fehlt
            raise ValueError('Zelle ohne Kante (%.2f m²)' % z_.area)
        n, c = K[best][3], K[best][4]; ebene[(round(n[0], 6), round(n[1], 6), round(c, 4))].append((best, z_))   # gleiche Gerade (Teilpunkte an Brandwänden) → eine Fläche
    out = []
    for key, liste in ebene.items():
        i = liste[0][0]; n, c = K[i][3], K[i][4]
        g = shapely.make_valid(shapely.union_all([z_ for _, z_ in liste]).intersection(Q))
        for q in _teile(g):
            q = q.simplify(0.001)
            for q2 in [x for x in _teile(shapely.make_valid(q)) if x.area > 1e-3 and not (x.area < .05 and x.area / x.length < .01)]:   # Nadeln (Breite unter 2 cm) weg   # entartete Dreiecke am Schnitt der Brandwand (Fläche 0) weg – D2 misst, dass nichts fehlt
                P = [[round(x, 3), round(y, 3), round(max(0.0, t * (n[0] * x + n[1] * y - c)), 3)] for x, y in list(orient(q2, 1.0).exterior.coords)[:-1]]
                if len(P) >= 3: out.append(P)
    return out, giebel_aus(out, brand)


def skelett_ok(out, Q, brand, fn):
    """Selbstprüfung: Ein Dach aus dem geraden Skelett ist nirgends höher als Abstand zum Rand · tan(Neigung) (Brandwände zählen nicht als Rand, dort läuft das Dach weiter)."""
    t = math.tan(math.radians(fn)); B = shapely.union_all([LineString([a, b]) for a, b in brand]).buffer(0.02) if brand else None
    rand = Q.exterior if B is None else Q.exterior.difference(B)
    if rand.is_empty: return True
    return all(q[2] <= t * rand.distance(Point(q[0], q[1])) + 0.2 or B is not None and B.distance(Point(q[0], q[1])) < 0.05 for f in out for q in f)


def teile_dach(Q, nb, fn):
    """Grundriss an Engstellen in Flügel teilen (Öffnen mit 1,6 m), den Rest der Engstelle dem nächsten Flügel geben; jeder Flügel bekommt sein Skelett,
    an der Teilung steht ein Giebel. Gibt (flaechen, giebel) oder None zurück."""
    for r in (1.6, 2.5, 4.0):
        kerne = _teile(Q.buffer(-r, join_style=2).buffer(r, join_style=2).intersection(Q))
        if len(kerne) < 2: continue
        rest = Q.difference(shapely.union_all(kerne)); lappen = [k for k in kerne]
        for q in _teile(rest):
            j = min(range(len(lappen)), key=lambda j: lappen[j].distance(q)); lappen[j] = lappen[j].union(q)
        lappen = [max(_teile(shapely.make_valid(l_.buffer(0.001, join_style=2).buffer(-0.001, join_style=2))), key=lambda q: q.area) for l_ in lappen]
        fl, gb = [], []
        for j, l_ in enumerate(lappen):
            andere = [x for k_, x in enumerate(lappen) if k_ != j]
            try:
                L2, bk = brandkanten(l_, nb + andere); f2, g2 = skelett_genau(L2, bk, fn)
            except Exception: f2 = None
            if not f2 or not skelett_ok(f2, L2, bk, fn): fl = None; break
            fl += f2; gb += g2
        if fl: return fl, gb
    return None


FLUEGEL_VARIANTE = False   # Versuch 19.11. (Flügel je Straßenfront): an 5 Eckhäusern schlechter als das Skelett (Giebelstücke, Stufen) – aus, bis neu gebaut
FLUEGEL = 14.0   # Flügeltiefe um einen Hof (architektur.md: Haupthaus 12–14 m; SB7 höchstens 16 m)


def hof_fluegel(Q, nb, fn):
    """Grundriss tiefer als 16 m: innen ein Hof, außen ein Ring aus Flügeln (Tiefe FLUEGEL), quer zur langen Seite in zwei Stücke geteilt (jedes ein einfaches Vieleck).
    Gibt [(Vieleck, Flächen, Giebel)] oder None zurück. Die Zahlen der Bewohner und Wohnungen des Hauses bleiben, wie sie sind (nur Probe)."""
    hof = Q.buffer(-FLUEGEL, join_style=2)
    if hof.is_empty or hof.area < 20: return None
    ring = Q.difference(hof); R = Q.minimum_rotated_rectangle; C = list(R.exterior.coords)[:4]
    e = max([(C[0], C[1]), (C[1], C[2])], key=lambda e: math.dist(*e)); u = ((e[1][0] - e[0][0]) / math.dist(*e), (e[1][1] - e[0][1]) / math.dist(*e)); c = hof.centroid; v = (-u[1], u[0]); B = 1e4
    schnitt = LineString([(c.x - v[0] * B, c.y - v[1] * B), (c.x + v[0] * B, c.y + v[1] * B)]).buffer(0.01, cap_style=2)
    stuecke = sorted(_teile(shapely.make_valid(ring.difference(schnitt))), key=lambda q: -q.area)
    if len(stuecke) != 2: return None
    out = []
    for j, L_ in enumerate(stuecke):
        f2 = None
        for tol in (0.01, 0.2, 0.5):
            try:
                L2, bk = brandkanten(orient(L_.simplify(tol), 1.0), nb + [stuecke[1 - j].buffer(0.02)]); f2, g2 = skelett_genau(L2, bk, fn)
                if f2 and skelett_ok(f2, L2, bk, fn): break
            except Exception: pass
            f2 = None
        if not f2: return None
        out.append((L2, f2, g2))
    return out


def fronten(Q, SRF, mindest=3.0):
    """Straßenfronten von Q als Läufe (Kanten fast in einer Flucht, ≤ 15° Knick), gegen den Uhrzeigersinn: links liegt das Haus."""
    Q = orient(Q, 1.0); C = list(Q.exterior.coords); laeufe = []; w0 = None; wl = None
    for a, b in zip(C, C[1:]):
        L_ = math.dist(a, b)
        if L_ < 0.05: continue
        an = LineString([a, b]).intersection(SRF).length > 0.7 * L_
        w_ = math.atan2(b[1] - a[1], b[0] - a[0])
        if an and laeufe and laeufe[-1] is not None and laeufe[-1][-1] == a and abs((w_ - w0 + math.pi) % (2 * math.pi) - math.pi) < math.radians(15) and abs((w_ - wl + math.pi) % (2 * math.pi) - math.pi) < math.radians(25): laeufe[-1].append(b)   # Knick ≤ 15°, vom Anfang des Laufs ≤ 25° (Rundung → mehrere Läufe)
        elif an: laeufe.append([a, b]); wl = w_
        else: laeufe.append(None)
        w0 = w_
    if len(laeufe) > 1 and laeufe[0] and laeufe[-1] and laeufe[-1][-1] == laeufe[0][0]:
        r1 = math.atan2(laeufe[-1][-1][1] - laeufe[-1][0][1], laeufe[-1][-1][0] - laeufe[-1][0][0]); r2 = math.atan2(laeufe[0][-1][1] - laeufe[0][0][1], laeufe[0][-1][0] - laeufe[0][0][0])
        if abs((r1 - r2 + math.pi) % (2 * math.pi) - math.pi) < math.radians(25): laeufe[0] = laeufe.pop()[:-1] + laeufe[0]   # Lauf über den Startpunkt
    return [l_ for l_ in laeufe if l_ and LineString(l_).length >= mindest]


def tiefe_an(Q, lauf, quantil=0.8):
    """Haustiefe hinter einem Frontlauf: Strahlen nach innen alle 1 m, Länge bis zur ersten Außenwand; Quantil."""
    ls = LineString(lauf); d_ = []
    for s_ in np.arange(0.5, ls.length, 1.0):
        p0 = ls.interpolate(s_); p1 = ls.interpolate(min(s_ + 0.1, ls.length)); p_ = ls.interpolate(max(s_ - 0.1, 0))
        dx, dy = p1.x - p_.x, p1.y - p_.y; l_ = math.hypot(dx, dy) or 1; n = (-dy / l_, dx / l_)
        st = LineString([(p0.x + n[0] * 0.05, p0.y + n[1] * 0.05), (p0.x + n[0] * 60, p0.y + n[1] * 60)]).intersection(Q)
        st = min(getattr(st, 'geoms', [st]), key=lambda g: g.distance(p0)) if not st.is_empty else None
        if st is not None and st.length > 0: d_.append(st.length + 0.05)
    return float(np.quantile(d_, quantil)) if d_ else None


def fluegel_variante(Q, nb, fn, SRF):
    """Auswahl 19.11. „Zwei Flügel mit Firsten“ und „Größerer Hof mit Durchfahrt“ (Vorbild SB7: Flügel 12–14 m, höchstens 16 m, Eckhaus traufständig):
    je Straßenfront ein Flügel gleicher Tiefe (80-%-Quantil der Haustiefe, 6–14 m), Flügel vereinigt, Skelett darauf (First waagrecht), auf das Haus geschnitten;
    wo der Flügel über das Haus hinausreicht, steigt die Wand bis unters Dach (Giebelstücke). Was hinter den Flügeln bleibt: über 20 m² ohne Straße → Hof;
    sonst eigener Körper mit eigenem Dach. Gibt dict(teile=[(Vieleck, Flächen, Giebel)], hof=[Vieleck]) oder None."""
    L = fronten(Q, SRF)
    if not L: return None
    baender = []
    for lauf in L:
        T = tiefe_an(Q, lauf)
        if T is None: continue
        T = min(14.0, max(6.0, T))
        b_ = LineString(lauf).buffer(T, single_sided=True, join_style=2, cap_style=2)
        baender.append(b_)
    if not baender: return None
    W = shapely.make_valid(shapely.union_all(baender)).buffer(0.01, join_style=2).buffer(-0.01, join_style=2)
    W = max(_teile(W), key=lambda q: q.area)
    if W.interiors: W = Polygon(W.exterior)
    teile = []; t = math.tan(math.radians(fn))
    for tol in (0.02, 0.2):
        try:
            W2, bk = brandkanten(orient(W.simplify(tol), 1.0), nb); f_, g_ = skelett_genau(W2, bk, fn)
            if f_ and skelett_ok(f_, W2, bk, fn): break
        except Exception: pass
        f_ = None
    if not f_: return None
    haupt = max(_teile(shapely.make_valid(Q.intersection(W2))), key=lambda q: q.area)
    fl = []
    for F in f_:                                                                  # Flächen auf das Haus schneiden, Höhe aus der Ebene der Fläche
        A_ = np.array(F, float); c_, *_ = np.linalg.lstsq(np.c_[A_[:, 0], A_[:, 1], np.ones(len(A_))], A_[:, 2], rcond=None)
        for q in _teile(shapely.make_valid(shapely.make_valid(Polygon([(x, y) for x, y, _ in F])).intersection(haupt))):
            if q.area < 1e-3 or (q.area < .05 and q.area / q.length < .01): continue
            fl.append([[round(x, 3), round(y, 3), round(max(0.0, c_[0] * x + c_[1] * y + c_[2]), 3)] for x, y in list(orient(q, 1.0).exterior.coords)[:-1]])
    g_ = [g for g in g_ if haupt.buffer(0.05).contains(LineString([g[0][:2], g[-1][:2]]))]
    # Wand bis unters Dach, wo der Flügel über das Haus hinausreicht (Rand des Hauses, der nicht Rand des Flügels ist)
    innen = haupt.exterior.difference(W2.exterior.buffer(0.03))
    for seg in getattr(innen, 'geoms', [innen]):
        if seg.length < 0.05: continue
        C_ = list(seg.coords)
        for a, b in zip(C_, C_[1:]):
            za, zb = _hoehe(fl, a), _hoehe(fl, b)
            if za is not None and zb is not None and max(za, zb) > 0.05: g_.append([[a[0], a[1], 0.0], [a[0], a[1], round(za, 3)], [b[0], b[1], round(zb, 3)], [b[0], b[1], 0.0]])
    teile.append((haupt, fl, g_))
    hof = []
    for r in _teile(shapely.make_valid(Q.difference(haupt))):
        if r.area < 0.3: continue
        if r.area > 20 and r.buffer(0.5).intersection(SRF).area < 0.5: hof.append(r); continue
        try:
            r2, bk = brandkanten(orient(r.simplify(0.02), 1.0), nb + [haupt]); f2, g2 = skelett_genau(r2, bk, fn)
        except Exception: return None
        if not f2 or not skelett_ok(f2, r2, bk, fn): return None
        teile.append((r2, f2, g2))
    return dict(teile=teile, hof=hof)


def _hoehe(fl, p_):
    """Dachhöhe an einem Punkt (größte der Flächen, die ihn berühren)."""
    best = None; P_ = Point(p_)
    for F in fl:
        if Polygon([(x, y) for x, y, _ in F]).buffer(0.02).contains(P_):
            A_ = np.array(F, float); c_, *_ = np.linalg.lstsq(np.c_[A_[:, 0], A_[:, 1], np.ones(len(A_))], A_[:, 2], rcond=None); h_ = c_[0] * p_[0] + c_[1] * p_[1] + c_[2]
            best = h_ if best is None else max(best, h_)
    return best


def _wertung(ks, DP, hoefe=(), haus=None, Q=None, SRF=None):
    """Zahl der Befunde der Prüfung (pruef_daecher.py) für die Körper eines Hauses; ein Hof ohne Durchfahrtsmöglichkeit zählt als Befund."""
    import pruef_daecher as PD
    E, _ = PD.pruefe(dict(koerper=[dict(k, haus=k.get('haus', 'X')) for k in ks]), None, DP)
    n = sum(len(E[a]) for a in ('D2', 'D3', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'))
    n += sum(1 for h_ in hoefe if durchfahrt(Q, h_, SRF) is None)
    return n


def durchfahrt(Q, hof, SRF, breite=3.5):
    """Kürzeste Durchfahrt (3,5 m breit, Bauzettel Häuser: Einfahrt für Autos 3,5 × 3,6 m) vom Hof zur Straße durch das Haus; None, wenn keine kürzer als 20 m."""
    best = None
    for s_ in np.arange(0, hof.exterior.length, 1.0):
        p0 = hof.exterior.interpolate(s_)
        ziel = shapely.ops.nearest_points(SRF.boundary, p0)[1] if SRF is not None else None
        if ziel is None: continue
        d_ = p0.distance(ziel)
        if d_ < 20 and (best is None or d_ < best[0]): best = (d_, p0, ziel)
    if best is None: return None
    _, p0, ziel = best; ux, uy = ziel.x - p0.x, ziel.y - p0.y; l_ = math.hypot(ux, uy) or 1; ux, uy = ux / l_, uy / l_
    k_ = LineString([(p0.x - ux * 0.5, p0.y - uy * 0.5), (ziel.x, ziel.y)]).buffer(breite / 2, cap_style=2)
    return k_.intersection(Q.buffer(0.01)) if not k_.intersection(Q).is_empty else None


def giebel_aus(out, brand):
    """Giebel an den Brandwänden: Profil der Dachpunkte auf der Wand."""
    giebel = []
    for a, b in brand:
        l = math.dist(a, b); dv = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); pts = []
        for F in out:
            for x, y, z in F:
                s_ = (x - a[0]) * dv[0] + (y - a[1]) * dv[1]; e = abs((x - a[0]) * dv[1] - (y - a[1]) * dv[0])
                if e < 0.05 and -0.05 <= s_ <= l + 0.05: pts.append((s_, z))
        pts = sorted(set((round(s_, 2), z) for s_, z in pts if z > 0.02))
        if pts: giebel.append([[a[0], a[1], 0.0]] + [[round(a[0] + dv[0] * s_, 3), round(a[1] + dv[1] * s_, 3), z] for s_, z in pts] + [[b[0], b[1], 0.0]])
    return giebel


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
    drin = None if Z is None else {K[i]['haus'] for i in range(len(K)) if P[i].intersects(Z)}   # ganze Häuser, auch wenn nur ein Teil in der Probe liegt (Prüfer 23:08, Befund 9)
    for i, k in enumerate(K):
        if k.get('teil') in DACH and k.get('art') != 'halle' and (drin is None or k['haus'] in drin):
            gruppen[(k['haus'], round(k['oben'], 1))].append(i)
    weg = set(); neu = []; z = collections.Counter()
    SRF = shapely.union_all([shapely.make_valid(Polygon(r[0], r[1:])) for r in D['strassenraum']]).buffer(0.8) if D and D.get('strassenraum') else None
    DP = dict(D or {}, _SRF=SRF)
    for (haus, ob), ii in gruppen.items():
        if all(K[i].get('f') or K[i].get('dachp') for i in ii): z['schon_dach'] += 1; continue      # Häuser mit fertigem Satteldach bleiben, wie sie sind (nur flache Teile werden neu gedeckt)
        U = shapely.union_all([P[i] for i in ii]).buffer(0.02, join_style=2).buffer(-0.02, join_style=2)
        teile = _teile(shapely.make_valid(U))
        if len(teile) != 1: z['nicht_zusammen'] += 1; continue
        Q = teile[0]
        if Q.interiors: Q = Polygon(Q.exterior)
        haupt = max(ii, key=lambda i: (K[i]['teil'] == 'vorder', P[i].area)); kk = dict(K[haupt])
        nb = [P[j] for j in baum.query(Q.buffer(0.3)) if K[j].get('haus') != haus and K[j].get('teil') not in ('sonderbau',) and P[j].distance(Q) < 0.3]   # Fassung 2: Terrassen des Nachbarn zählen (Brandwand mit Giebel)
        Q0 = Q; fl = None
        for tol in (0.05, 0.2, 0.5):                                             # Felkels Verfahren scheitert an manchen Kerben: etwas gröber noch einmal (Selbstprüfung unten)
            Q = max(_teile(shapely.make_valid(Q0.simplify(tol))), key=lambda q: q.area)
            try:
                Q, bk = brandkanten(Q, nb); fl, gb = skelett_genau(Q, bk, kk.get('fn') or FN_STANDARD)
                if fl and skelett_ok(fl, Q, bk, kk.get('fn') or FN_STANDARD): break
                FEHLER.append((haus, 'Skelett falsch bei %.2f m' % tol)); fl = None
            except Exception as e: FEHLER.append((haus, str(e)[:80])); fl = None
        if fl is None:                                                            # letzter Weg: an der engsten Stelle in Flügel teilen (Auswahl 23:39), jeder Flügel sein Dach, Giebel an der Teilung
            Q = max(_teile(shapely.make_valid(Q0.simplify(0.05))), key=lambda q: q.area); fl = teile_dach(Q, nb, kk.get('fn') or FN_STANDARD)
            if fl is None: z['fehler'] += 1; continue
            fl, gb = fl; z['geteilt'] += 1
        if not fl: z['leer'] += 1; continue
        fn_ = kk.get('fn') or FN_STANDARD
        if FLUEGEL_VARIANTE and SRF is not None:                                  # Auswahl 19.11.: Eckhäuser zwei Flügel mit Firsten, tiefe Häuser Hof mit Durchfahrt – nur wenn die Prüfung das bessere Ergebnis zeigt
            k0 = dict(kk, p=[[x, y] for x, y in list(orient(Q, 1.0).exterior.coords)[:-1]], r3=dict(f=fl, g=gb), fn=fn_, oben=kk['oben'], teil='vorder'); w0 = _wertung([k0], DP)
            if w0 > 0:
                try: v = fluegel_variante(Q0, nb, fn_, SRF)
                except Exception as e: FEHLER.append((haus, 'Flügel: ' + str(e)[:60])); v = None
                if v:
                    ks = [dict(kk, p=[[round(x, 2), round(y, 2)] for x, y in list(orient(L_, 1.0).exterior.coords)[:-1]], r3=dict(f=f2, g=g2), fn=fn_, teil='vorder', unten=min(K[i]['unten'] for i in ii)) for L_, f2, g2 in v['teile']]
                    for k2 in ks:
                        for f_ in ('f', 'fr', 'fh', 'dachp', 'first_ueber'): k2.pop(f_, None)
                    w1 = _wertung(ks, DP, hoefe=v['hof'], haus=haus, Q=Q0, SRF=SRF)
                    if w1 < w0:
                        for hof in v['hof']:
                            df = durchfahrt(Q0, hof, SRF)
                            if df is not None: H.setdefault('durchfahrten', []).append(dict(block=kk.get('block'), haus=haus, z=kk['unten'], kasten=[[round(x, 2), round(y, 2)] for x, y in list(df.exterior.coords)[:-1]], automatisch=True, nutzung=kk.get('nutzung'), breite=3.5, hoehe=3.6, dach='hof'))
                        neu.extend(ks); weg.update(ii); z['dach'] += 1; z['fluegel_variante'] += 1; z['hof'] += len(v['hof']); continue
                    z['fluegel_schlechter'] += 1
        if max(q[2] for f in fl for q in f) > 8 * math.tan(math.radians(fn_)) + 0.05:   # tiefer als 16 m (SB7): in Flügel um einen Hof teilen (Auswahl 23:39 „In Flügel teilen“)
            fluegel = hof_fluegel(Q, nb, fn_)
            if fluegel:
                kk['fn'] = fn_; kk['teil'] = 'vorder'; kk['unten'] = min(K[i]['unten'] for i in ii)
                for f_ in ('f', 'fr', 'fh', 'dachp', 'first_ueber'): kk.pop(f_, None)
                for L_, f2, g2 in fluegel:
                    k2 = dict(kk); k2.update(p=[[round(x, 2), round(y, 2)] for x, y in list(orient(L_, 1.0).exterior.coords)[:-1]], r3=dict(f=f2, g=g2)); neu.append(k2)
                weg.update(ii); z['dach'] += 1; z['hof_fluegel'] += 1; continue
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
        E = [(C[j], C[(j + 1) % 4]) for j in range(4)]; lang = max(E, key=lambda e: math.dist(*e))   # Richtung aus dem umschließenden Rechteck; der Grundriss bleibt (zweiter Prüfer 19.11.: kein Aufblasen zum Rechteck, G1408)
        fr = ((lang[1][0] - lang[0][0]) / math.dist(*lang), (lang[1][1] - lang[0][1]) / math.dist(*lang)); c = Q.centroid; nr = (-fr[1], fr[0])
        G = GR.get(k.get('grund'))
        if G is not None:
            plus, minus = Point(c.x + nr[0] * 3, c.y + nr[1] * 3), Point(c.x - nr[0] * 3, c.y - nr[1] * 3)
            if G.boundary.distance(minus) < G.boundary.distance(plus): nr = (-nr[0], -nr[1])
        if len(k['p']) == 4: k.update(f=2, fr=[round(fr[0], 4), round(fr[1], 4)], fh=[round(nr[0], 4), round(nr[1], 4)], fn=25.0); z['pult'] += 1; continue
        tp = math.tan(math.radians(25.0)); Cq = list(orient(Q, 1.0).exterior.coords)[:-1]; s0 = min(x * nr[0] + y * nr[1] for x, y in Cq)   # anderer Grundriss: Pult als Fläche (r3), hoch zur Grenze
        fl_ = [[[round(x, 3), round(y, 3), round(tp * (x * nr[0] + y * nr[1] - s0), 3)] for x, y in Cq]]
        wand = [[[a[0], a[1], 0.0], a, b_, [b_[0], b_[1], 0.0]] for a, b_ in zip(fl_[0], fl_[0][1:] + fl_[0][:1]) if max(a[2], b_[2]) > 0.05]
        k.update(r3=dict(f=fl_, g=wand), pult=True, fh=[round(nr[0], 4), round(nr[1], 4)], fn=25.0); k.pop('f', None); k.pop('dachp', None); z['pult_r3'] += 1
    # Terrassen: Geländer an den freien Kanten; Hallen: Oberlicht-Bänder
    extra = []
    for i, k in enumerate(K):
        if Z is not None and not P[i].intersects(Z): continue
        if k.get('teil') == 'terrasse':
            eigen = [P[j] for j in baum.query(P[i].buffer(0.3)) if j != i and K[j].get('teil') not in ('gelaender', 'oberlicht') and K[j]['oben'] > k['oben'] + 0.5]   # an jeder höheren Wand (eigene und Nachbar) kein Geländer (zweiter Prüfer 19.11., Befund 2)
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
    PROBE = [[940, 1150, 1110, 1260], [1630, 940, 1720, 1030], [1400, 960, 1480, 1030], [780, 1680, 860, 1750], [1720, 1580, 1800, 1660], [660, 1780, 740, 1840], [360, 550, 430, 615]]
    if True:                                                                     # Sprungpunkte „Test: Dächer – …“ (auch in der Stadt an den sieben Probestellen)
        nur_ = nur or PROBE                                                       # Mitte jeder Stelle (Regel 16, F64); haeuser_probe.py legt sie an die nächste Straße
        NAMEN = {(940, 1150): 'Vorplatz Bahnhof (zwei gemeldete Ecken)', (1630, 940): 'Nordvorstadt, rundes Eckhaus', (1400, 960): 'Nordvorstadt, Eckhaus mit Terrasse',
                 (780, 1680): 'Altstadt, Giebelhäuser', (1720, 1580): 'Ostvorstadt, Seitenflügel mit Pultdach', (660, 1780): 'Hafen West, Halle mit Oberlicht', (360, 550): 'Nordvorstadt, tiefes Haus mit Hof'}
        H.setdefault('sonder_orte', {})['Dächer'] = [dict(n=NAMEN.get((round(b[0]), round(b[1])), 'Stelle %d' % (j + 1)), x=round((b[0] + b[2]) / 2, 1), z=round((b[1] + b[3]) / 2, 1)) for j, b in enumerate(nur_)]
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(json.dumps(z)); print(FEHLER[:15])
