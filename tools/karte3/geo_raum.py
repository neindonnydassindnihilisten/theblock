# Vorbild: SB15 (Straßenraum und Flächen), SB1 (Viertelgrenzen), SB11 (Sonderflächen) – Karte 3 als Geometrie, Lieferung L1
# (bauzettel-karte3-geometrie.md, Fassung 2; Okay 16.11.2026, 18:47 und 19:04)
"""Straßenraum, Wasser, Bahn und Plätze als Vielecke – nur aus Linien und Vielecken der Karte und des Lageplans, nie aus Feldern.

Straßenraum: je Straße ein Band aus ihrer Mittellinie, halbe Breite w/2 + sw (Wege und Fußgängerzonen ohne Fahrbahn: sw), Enden gerade
(flache Kappe), an Knicken mit Gehrung; enden genau zwei Fahrstraßen im selben Punkt (Ecke, 30–150°), werden sie dort zu einer Linie verbunden
und mit Gehrung gepuffert (eckige Außenecke ohne Überstand);
dazu Wendekreise (r + sw). Außenkante eckig: Die Grenze zum Block ist die Grundstücksgrenze (SB15,
Entscheidung 19:04 „3. Passt“). Den Bordsteinbogen zeichnet weiter der Shader an der Fahrbahnkante.
Wasser: Vielecke des Lageplans ohne den Straßenraum (Brücken, Kaiwege liegen darüber).
Bahn: Damm der Fernbahn bis 7 m von der Gleisachse (wie netz.py DAMM), ohne das Viadukt (darunter frei), dazu der Bahnhof; das übrige
Bahngelände ist Böschung und Grün, der Güterbahnhof heute Gewerbe; ohne den Straßenraum (Unterführungen). Hafenbahn und Werksgleis bleiben Linien auf der Fläche.
Plätze: Vielecke des Lageplans; sie gehen dem Straßenraum vor (Fußgängerzonen enden am Markt)."""
import json, math, numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
DAMM_M = 7.0

def _vv(p):
    return shapely.make_valid(Polygon(p))

def _hb(s): return s['w'] / 2 + s['sw'] if s['w'] > 0 else s['sw']

def strassenraum(K):
    teile = []
    for s in K['strassen']:
        teile.append(LineString(s['p']).buffer(_hb(s), cap_style='flat', join_style='mitre', mitre_limit=2.0))
    # Ecke: genau zwei Fahrstraßen (w > 0, nicht geschlossen) enden im selben Punkt, Winkel 30–150°. Dort beide Linien zu einer verbinden und mit
    # Gehrung puffern (kleinere halbe Breite) – die Außenecke wird genau eckig, ohne Überstand (zweiter Prüfer L1, Runde 1 Befund 3, Runde 2 Befunde 7, 8)
    enden = []
    for s in K['strassen']:
        if s['w'] <= 0 or np.allclose(s['p'][0], s['p'][-1]): continue
        enden.append((s, 0)); enden.append((s, -1))
    ep = np.array([s['p'][i] for s, i in enden], float); z_ecke = 0
    for k, (s, i) in enumerate(enden):
        d = np.hypot(*(ep - ep[k]).T); g = [j for j in np.flatnonzero(d < 0.5)]
        if len(g) != 2 or g[0] != k: continue
        s2, i2 = enden[g[1]]
        p1 = s['p'] if i == -1 else s['p'][::-1]; p2 = s2['p'] if i2 == 0 else s2['p'][::-1]       # p1 endet im Knoten, p2 beginnt dort
        a_ = np.subtract(p1[-2], p1[-1]); b_ = np.subtract(p2[1], p2[0])
        w_ = math.degrees(math.acos(max(-1, min(1, float(np.dot(a_, b_) / ((np.hypot(*a_) * np.hypot(*b_)) or 1))))))
        if not 30 <= w_ <= 150: continue
        teile.append(LineString(list(p1[:-1]) + list(p2)).buffer(min(_hb(s), _hb(s2)), cap_style='flat', join_style='mitre', mitre_limit=4.0)); z_ecke += 1
    for w in K.get('wendekreise', []): teile.append(Point(w['x'], w['y']).buffer(w['r'] + w['sw'], quad_segs=32))
    return shapely.union_all(teile)

def kreisel_inseln(L):
    return shapely.union_all([Point(k['x'], k['y']).buffer(k['r'] - k['w'] / 2 - k['sw'], quad_segs=32) for k in L.get('kreisel', [])])

def raum(K, L):
    """Liefert dict mit strassenraum, wasser, bahn, plaetze (Liste (code, Vieleck, name)), kreisel_gruen."""
    S = strassenraum(K)
    insel = kreisel_inseln(L); S = S.difference(insel)
    PL = []
    for p in L.get('plaetze', []):
        q = _vv(p['p'])
        if p.get('art') == 'vorplatz': q = q.difference(S)                   # Vorplatz (Auftrag 2026-11-18-1847): endet am Straßenraum, schneidet keine Straße (anders als der Markt)
        PL.append((p.get('art'), q, p['n']))
    Pu = shapely.union_all([q for _, q, _ in PL]); S = S.difference(Pu)
    W = shapely.union_all([_vv(w['p']) for w in L['wasser']]).difference(S)
    b = L['bahn']; fern = LineString(b['fernbahn']['p']).buffer(DAMM_M, cap_style='flat')
    if b.get('viadukt'): fern = fern.difference(LineString(b['viadukt']['p']).buffer(DAMM_M + 0.5, cap_style='flat'))
    B = shapely.union_all([fern, box(*b['bahnhof']['p'])])     # nur Damm und Bahnhof; Bahngelände ist Böschung und Grün (netz.py Z. 432), der Güterbahnhof heute Gewerbe (zweiter Prüfer L1, Befund 1)
    B = B.difference(S).difference(W).difference(Pu).difference(insel)
    return dict(strassenraum=S, wasser=W, bahn=B, plaetze=PL, kreisel_gruen=insel)
