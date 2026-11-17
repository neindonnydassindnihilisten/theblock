# Vorbild: SB5, SB6, SB12, SB13, SB16 – Neubau der Teilung (Bauzettel bauzettel-teilung-neubau.md, Okay 17.11.2026, 05:01 „los“, Auftrag 2026-11-17-0501).
# Ersetzt geo_teilung.py (bleibt zum Vergleich und für den gesicherten Stand L3). Grundidee: erst die Linien je Block, dann die Flächen (polygonize) –
# jede Grenze gibt es nur einmal, keine Reste, kein Aufräumen, keine Wahl über eine Fehlerzahl.
"""Teilt die Blöcke aus stand-l1.json in Grundstücke.

Je Block (Stücke wie geo_teilung.zerlege an der Innenecke von L-Blöcken):
  1. Straßenseiten wie geo_teilung (Kanten am Raum mit Zugang, Knick unter 25° = eine Seite). Die längste ist F1. Seiten fast parallel zu F1
     (unter 25°) gehören zu ihrer Gruppe (gleiche Richtung) oder zur Gegengruppe G2 (gegenüber).
  2. Rückgrenze (SB5 Fassung 14): eine gerade Linie in der Mitte zwischen G1 und G2 (Richtung = Mittel, Lage = Mittel der Abstände). Tiefe H:
     unter 36 m keine Rückgrenze (Grundstücke von Straße zu Straße, keine Reihe unter 18 m); über 70 m zwei Linien je 35 m hinter den Fronten,
     dazwischen ein Hof-Grundstück mit Gang (SB16 22:53, SB13). Ohne Gegenseite: Linie bei 35 m, wenn dahinter mindestens 12 m bleiben (Hof), sonst
     keine. Gewerbe, Hafen, Speicher ohne 35 m (F1 15.11., 22:24): Mitte bzw. keine Linie.
  3. Kopfseiten (Blockrand, Querseite ab 55 m, N4): gerade Linie parallel zur Kopfseite in der Kopftiefe (20 m). Andere lange Seiten (25–45° zu F1):
     eigene Linie bei min(35 m, halbe Tiefe).
  4. Aus Blockrand und Linien entstehen Zonen (polygonize). Zone ohne Front: ab zwei üblichen Grundstücken und 12 m Breite ein Hof mit Gang,
     sonst zur Nachbarzone mit der längsten gemeinsamen Grenze.
  5. In jeder Zone mit Front: Seitengrenzen rechtwinklig zum eigenen Straßenstück (N3), Breiten ± 30 % um das Ziel in min–max (N2, SB6).
     Kreuzt eine Grenze die vorige, entfällt sie. Eckzone an zwei Straßen: ein Eckgrundstück, solange jede Front höchstens 2 × max ist
     (Antwort 17.11., 02:25), sonst entlang der längeren Front geteilt; das Endstück an der Ecke ist das Eckgrundstück.
  6. Endpunkte von Seitengrenzen, die näher als 2 m an einem anderen Endpunkt oder einer Zonenecke auf derselben Linie liegen, rücken zusammen
     (SB16 a: keine Stufen unter 2 m).
  7. Alle Linien werden gemeinsam genodet; Grundstücke = polygonize (lückenlos, ohne Überlappung, SB12).
Eigene Wahl (zum Okay mit der Probe): 25° für „parallel“, 36 m/70 m aus „keine Reihe unter 18 m“ und 35 m, Hof ab zwei üblichen Grundstücken
und 12 m Breite, 2 m fürs Zusammenrücken, Gang in der Mitte der längsten Front der Nachbarzone.
Aufruf: python3 tools/karte3/geo_teilung2.py [--aus <datei>] [--nur-neubau]   (ohne --nur-neubau: Mischung, schwierige Blöcke wie L2)"""
import os, sys, json, math
import numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, LineString, Point, MultiLineString
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_teilung as GT
import teilung as TE

PARALLEL = 25.0      # eigene Wahl: Seiten unter 25° zu F1 sind „parallel“ (wie KNICK)
ZULAUF = 90.0        # abgeschaltet (Probe 17.11. früh: mit 10° mehr spitze Winkel und ein Eckgrundstück von 121 m in Block 32); Keilblöcke bleiben offen
TIEFE_MAX = GT.TIEFE_MAX                 # Vorbild: SB5 – 35 m (Hamburg Karolinenviertel 22–35 m)
DURCH_BIS = 2 * 18.0                     # Vorbild: SB16 22:53 – keine Reihe unter 18 m: unter 36 m Grundstücke von Straße zu Straße
HOF_AB = 2 * TIEFE_MAX                   # Vorbild: SB16 22:53 – Blöcke tiefer als 70 m bekommen hinter den Reihen ein Hof-Grundstück
HOF_SPANNE = 3.0                         # Rückgrenzen laufen in der gemittelten Richtung beider Fronten bis rund 5° schräg: der 12-m-Hof ist an einem Ende schmaler
#                                          (Block 6, Auftrag 2026-11-17-0558); erkannt wird ein Hof deshalb ab HOF_MIN_BREITE − 3 m
HOF_MIN_BREITE = 12.0                    # Antwort 17.11., 05:58 („2. Hof“): Hof vor 35 m – Reihen höchstens 35 m, der Rest ist Hof, mindestens 12 m (ersetzt 30 m von 05:36)
#                                          (eigene Wahl: rund die halbe Seite von Kohlhöfen); vorher 12 m (eigene Wahl aus A23)
GANG = GT.GANG                           # Vorbild: SB13 – Gänge 6–8 m
MIN_TIEFE = 12.0                         # Antwort 17.11., 05:36: Grundstück mindestens 12 m tief (A23, Haus 12–16 m)
RUECK = 2.0                              # Vorbild: SB16 a – keine Stufen unter 2 m
NETZ = 0.01                              # m – Raster für gemeinsame Knoten

def _seed(Pb):
    c = Pb.representative_point(); return int(abs(c.x * 7 + c.y * 13))

def linie_durch(d, n, c, Q):
    # Vorbild: SB5 Fassung 14 (gerade Linie) – Hilfsfunktion: Gerade {p: n·p = c} mit Richtung d, auf den Block zugeschnitten
    # 5 cm über den Rand hinaus: genau auf dem Rand endende Linien werden beim Runden auf 1 cm sonst nicht genodet (Probe 17.11. früh, Block 10)
    p0 = n * c; L = LineString([p0 - d * GT.BIG, p0 + d * GT.BIG]); s = L.intersection(Q.buffer(.05, join_style='mitre'))
    return [g for g in getattr(s, 'geoms', [s]) if g.geom_type == 'LineString' and g.length > .5]

def _punkte(seiten):
    return np.vstack([np.array(s['linie'].interpolate(t).coords[0]) for s in seiten for t in np.arange(0, s['linie'].length + .01, 1.0)])

def zonenlinien(Q, u_, ZB):
    # Vorbild: SB5 (Fassung 14: gerade Rückgrenze in der Blockmitte; 35 m; N4 Kopfzone), SB16 b (22:53: keine Reihe unter 18 m, Hof über 70 m)
    code = u_['code']; cap = code in GT.MIT_TIEFE_MAX
    S = [e for e in GT.seiten(GT.kanten(Q, ZB)) if e['L'] >= 3]
    if not S: return S, []
    F1 = max(S, key=lambda e: e['L']); cosP = math.cos(math.radians(PARALLEL))
    G1 = [e for e in S if e['u'] @ F1['u'] >= cosP]; G2 = [e for e in S if e['u'] @ F1['u'] <= -cosP]
    G2 = [e for e in G2 if e['L'] >= max(GT.LANG_AB, 2 * u_['min'])]
    if not G2:                                                         # schräg gegenüber (25–45°): dieselbe Mittellinie, Grundstücke als Trapeze (SB5 „schiefe
        G2 = [e for e in S if e['u'] @ F1['u'] <= -math.cos(math.radians(45)) and e['L'] >= max(GT.LANG_AB, 2 * u_['min'])]   # Blöcke ergeben Trapeze“; Probe 17.11. früh)
    out = []
    if G2:
        d = F1['u'] - max(G2, key=lambda e: e['L'])['u']; d = d / np.linalg.norm(d); n = np.array([-d[1], d[0]])
        p1 = _punkte(G1); p2 = _punkte(G2); c1 = float(np.mean(p1 @ n)); c2 = float(np.mean(p2 @ n))
        if c2 < c1: n = -n; d = -d; c1, c2 = -c1, -c2
        H = c2 - c1
        Hmax = float(np.max(p2 @ n) - np.min(p1 @ n))                    # größte Tiefe: ein Keil ist an einem Ende viel tiefer als im Mittel
        if cap and H < DURCH_BIS and Hmax > DURCH_BIS + 12: H = Hmax         # Keil (Probe 17.11. früh, Block 200): nicht von Straße zu Straße, sondern Reihen
        F2 = max(G2, key=lambda e: e['L']); zu = math.degrees(math.acos(min(1, -(F1['u'] @ F2['u']))))
        if zu > ZULAUF and not (cap and H < DURCH_BIS):
            # Fronten laufen schräg zu (über 10°, Keilblock): jede Reihe bekommt ihre eigene gerade Rückgrenze parallel zur eigenen Front, so tief wie die
            # halbe Tiefe an der schmalsten Stelle der Reihe, höchstens 35 m (Probe 17.11. früh, Block 200: die gemittelte Linie gab Reihen bis 100 m)
            for Fa, sg in ((F1, 1), (F2, -1)):
                na = Fa['n']; ca = float(np.mean(_punkte([e for e in (G1 if sg > 0 else G2)]) @ na))
                tiefen = [GT.strahl(Q, np.array(Fa['linie'].interpolate(f, normalized=True).coords[0]), na)[0] for f in (.15, .5, .85)]
                dd = min(TIEFE_MAX if cap else 1e9, max(min(tiefen) / 2, 12.0))
                out += linie_durch(Fa['u'], na, ca + dd, Q)
            return S, [rechtwinklig_enden(l, Q, ZB) for l in out]
        if cap and H < DURCH_BIS: pass                                   # von Straße zu Straße
        elif cap and H > HOF_AB:                                         # zwei Reihen und ein Hof von mindestens 12 m (sonst ein Streifen, Probe 17.11. früh Block 238)
            r = min(TIEFE_MAX, (H - HOF_MIN_BREITE) / 2); out += linie_durch(d, n, c1 + r, Q) + linie_durch(d, n, c2 - r, Q)
        else: out += linie_durch(d, n, (c1 + c2) / 2, Q)
    else:
        n = F1['n']; d = F1['u']; c1 = float(np.mean(_punkte(G1) @ n))
        mitte = F1['linie'].interpolate(.5, normalized=True); k, pt = GT._lokal(F1, F1['u'] @ np.array(mitte.coords[0])); H, _ = GT.strahl(Q, pt, k['n'])
        # über 35 m: Reihe bis 35 m, dahinter ein Hof von mindestens 12 m (bei 35–47 m Tiefe wird die Reihe flacher; Probe 17.11. früh: Reihen von 46 m)
        if cap and H > TIEFE_MAX + .5: out += linie_durch(d, n, c1 + min(TIEFE_MAX, H - HOF_MIN_BREITE), Q)
    KT = TE.KOPF_TIEFE_JE.get(code, TE.KOPF_TIEFE)
    for e in S:
        if any(e is x for x in G1 + G2) or (e['u'] @ F1['u'] <= -cosP): continue
        if G2 and e['u'] @ F1['u'] <= -math.cos(math.radians(45)): continue
        w = math.degrees(math.acos(min(1, abs(e['u'] @ F1['u']))))
        c = float(np.mean(_punkte([e]) @ e['n']))
        if w >= 45 and code in TE.BLOCKRAND and e['L'] >= TE.KOPF_AB:                                                 # Kopfzone (N4)
            # Grenze der Kopfzone rechtwinklig zu F1 (sie ist die Seitengrenze der Eckgrundstücke an F1, N3), KT hinter der Kopfseite (Probe 17.11. früh:
            # parallel zur Kopfseite stand sie an schiefen Blockecken nicht rechtwinklig zur Front, P4)
            a = F1['u'] if e['n'] @ F1['u'] > 0 else -F1['u']; ck = float(np.mean(_punkte([e]) @ a))
            out += linie_durch(F1['n'], a, ck + KT, Q)
        elif w < 45 and e['L'] >= max(GT.LANG_AB, 2 * u_['min']):                                                     # schräge lange Seite
            mitte = e['linie'].interpolate(.5, normalized=True); k, pt = GT._lokal(e, e['u'] @ np.array(mitte.coords[0])); H, _ = GT.strahl(Q, pt, k['n'])
            dd = min(TIEFE_MAX if cap else H, H / 2)
            if dd >= 12: out += linie_durch(e['u'], e['n'], c + dd, Q)
    return S, [rechtwinklig_enden(l, Q, ZB) for l in out]

ENDE_KNICK = 6.0     # eigene Wahl: die letzten 6 m einer Zonenlinie stehen rechtwinklig zur Straße, an der sie endet (N3; Probe 17.11. früh: 36 von 50 schiefen Ecken)

def rechtwinklig_enden(l, Q, ZB):
    # Vorbild: SB5 N3 (Seitengrenzen rechtwinklig zur eigenen Front) – endet eine Rückgrenze oder Kopflinie schräg (über 10°) an einer Straße, knickt sie
    # 6 m vor der Straße und trifft rechtwinklig (wie die Trapez-Ecken an der schrägen Turnerstraße, Hamburg). Kostet einen Knick (P15) statt einer
    # schiefen Ecke (P4).
    c = [np.array(x) for x in l.coords]
    if len(c) != 2 or l.length < 3 * ENDE_KNICK: return l
    ex = Q.exterior; neu = [c[0], c[1]]
    for k in (0, 1):
        e = c[k]; d = c[1 - k] - c[k]; d = d / np.linalg.norm(d)
        s = ex.project(Point(*e)); pe = np.array(ex.interpolate(s).coords[0])
        if not ZB.contains(Point(*pe)): continue
        tg = np.array(ex.interpolate(s + 1.5).coords[0]) - np.array(ex.interpolate(max(0, s - 1.5)).coords[0])
        if np.linalg.norm(tg) < 1e-6: continue
        tg = tg / np.linalg.norm(tg); nf = np.array([-tg[1], tg[0]])
        if nf @ d < 0: nf = -nf
        if math.degrees(math.acos(min(1, abs(nf @ d)))) <= 10: continue
        q = e + d * ENDE_KNICK
        r = LineString([q, q - nf * 60]).intersection(Q.buffer(.05, join_style='mitre'))
        segs = [g for g in getattr(r, 'geoms', [r]) if g.geom_type == 'LineString']
        if not segs: continue
        seg = min(segs, key=lambda g: g.distance(Point(*q))); fern = max((np.array(x) for x in seg.coords), key=lambda x: np.linalg.norm(x - q))
        if k == 0: neu = [fern, q] + neu[1:]
        else: neu = neu[:-1] + [q, fern]
    return LineString(neu)

def _poly(lines):
    U = shapely.set_precision(shapely.union_all(lines), NETZ); U = shapely.node(U) if hasattr(shapely, 'node') else U
    return [p for p in shapely.ops.polygonize(U) if p.area > .01]

def fronten(P, S):
    # Vorbild: SB5 (Front = Grenze an der Straße) – Hilfsfunktion: Länge des Rands je Straßenseite
    b = P.boundary; return {i: b.intersection(s['linie'].buffer(.3)).length for i, s in enumerate(S)}

def breiten(L, u_, rng):
    # Vorbild: SB5 N2 (± 30 % um das Ziel in min–max), SB6
    mn, zi, mx = u_['min'], u_['ziel'], u_['max']
    if L <= mx + .5: return [L]
    n = max(1, int(round(L / zi)))
    while L / n > mx and n < 999: n += 1
    while n > 1 and L / n < mn: n -= 1
    w = np.array([zi * (1 + rng.uniform(-.3, .3)) for _ in range(n)]); w = w * L / w.sum()
    for _ in range(20):
        w = np.clip(w, mn, mx); w = w * L / w.sum()
        if w.min() >= mn - .01 and w.max() <= mx + .01: break
    return list(w)

GERADE_FRONT = True   # Auftrag 2026-11-17-1403: in baue() je Block mit und ohne gerechnet, das Bessere bleibt (zweiter Prüfer: Block 191 wurde schlechter)

def knick(l):
    """Größte Abweichung (Grad) eines Kantenstücks ab 1 m von der Richtung der ganzen Linie (Sehne); 0 = gerade."""
    ls = [g for g in getattr(l, 'geoms', [l]) if g.geom_type == 'LineString' and not g.is_empty]
    if not ls: return 0.0
    g = max(ls, key=lambda g: g.length); c = np.array(g.coords); ch = c[-1] - c[0]
    if np.linalg.norm(ch) < 1e-6: return 0.0
    ch = ch / np.linalg.norm(ch); w = 0.0
    for a, b in zip(c[:-1], c[1:]):
        v = b - a; L = np.linalg.norm(v)
        if L >= 1: w = max(w, math.degrees(math.acos(min(1.0, abs(v @ ch) / L))))
    return w

def verschlechtert(neu, alt, Pb, ZB):
    """Zweiter Prüfer, Auftrag 2026-11-17-1403: GT.fehlerzahl zählt nur, ob ein Fehler da ist, nicht wie groß, und kennt keine Splitter. Eine neue
    Fassung ist schlechter, wenn sie eine längere Front hat (Block 122: Eck 75 → 89 m; Block 191: 26,5 → 41,8 m), mehr Ecken unter 30°
    (Block 122: Keil 5,7°) oder mehr Grundstücke unter 20 m² (Block 213: Splitter 6,8 m²)."""
    def werte(U):
        lauf = max([max(GT.front_laeufe(g['P'], ZB), default=0) for g in U], default=0)
        spitz = 0
        for g in U:
            for q in GT._teile(g['P']):
                xy = np.array(q.exterior.coords)[:-1]
                for k in range(len(xy)):
                    a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
                    if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 30: spitz += 1
        return lauf, spitz, sum(g['P'].area < 20 for g in U)
    ln, sn, kn = werte(neu); la, sa, ka = werte(alt)
    return ln > la + 1.0 or sn > sa or kn > ka

def schnitte(Z, s, u_, rng, frei=None):
    # Vorbild: SB5 N3 – Seitengrenzen rechtwinklig zum eigenen Straßenstück, von der Front bis zum Ende der Zone; kreuzende entfallen (SB16 b)
    fl = s['linie'].intersection(Z.buffer(.3)); fl = max(getattr(fl, 'geoms', [fl]), key=lambda g: g.length) if not fl.is_empty else None
    if fl is None or fl.geom_type != 'LineString' or fl.length < 1: return []
    L = fl.length; pos = []; t = 0.0
    abschnitte = [(0.0, L)] if frei is None else frei(fl)
    for a, b in abschnitte:
        if pos or a > 0: pos.append(a)
        t = a
        for w in breiten(b - a, u_, rng)[:-1]: t += w; pos.append(t)
        if b < L: pos.append(b)
    out = []; out_fern = []
    for t in pos:
        p = np.array(fl.interpolate(t).coords[0])
        # Richtung der Front genau an der Stelle (± 1,5 m auf der Frontlinie): an Bögen aus kurzen Kanten nahm _lokal die nächste lange Kante
        # und die Grenze stand schief (Probe 17.11. früh, P4)
        tg = np.array(fl.interpolate(min(L, t + 1.5)).coords[0]) - np.array(fl.interpolate(max(0, t - 1.5)).coords[0])
        if np.linalg.norm(tg) < 1e-6: k, _ = GT._lokal(s, s['u'] @ p); nrm = k['n']
        else:
            tg = tg / np.linalg.norm(tg); nrm = np.array([-tg[1], tg[0]])
            if not Z.contains(Point(*(p + nrm * 1.0))) and Z.contains(Point(*(p - nrm * 1.0))): nrm = -nrm
        cut = LineString([p - nrm * 2, p + nrm * 400]).intersection(Z.buffer(.05, join_style='mitre'))      # 5 cm darüber hinaus (Knoten)
        segs = [g for g in getattr(cut, 'geoms', [cut]) if g.geom_type == 'LineString' and g.length > .5]
        if not segs: continue
        seg = min(segs, key=lambda g: g.distance(Point(p)))
        if any(seg.crosses(o) for o in out): continue
        # Fächer an Bögen: hinten mindestens halb so breit wie min (eigene Wahl), sonst entfällt die Grenze (SB16 b „breiter statt keilförmig“; Probe 17.11. früh)
        fern = np.array(seg.coords[-1]) if np.linalg.norm(np.array(seg.coords[-1]) - p) > np.linalg.norm(np.array(seg.coords[0]) - p) else np.array(seg.coords[0])
        if out and np.linalg.norm(fern - out_fern[-1]) < .5 * u_['min']: continue
        out.append(seg); out_fern.append(fern)
    return out

def zusammenruecken(cuts, knoten):
    # Vorbild: SB16 a (keine Stufen unter 2 m) – Endpunkte im Blockinneren, die näher als 2 m an einer Zonenecke oder am Endpunkt einer anderen
    # Seitengrenze liegen, rücken zusammen (an die Ecke bzw. beide in die Mitte)
    for i in range(len(cuts)):
        e = np.array(cuts[i].coords[-1]); best = None
        for k in knoten:
            d = np.linalg.norm(np.array(k) - e)
            if 1e-3 < d < RUECK and (best is None or d < best[0]): best = (d, np.array(k), None)
        for m in range(len(cuts)):
            if m == i: continue
            f = np.array(cuts[m].coords[-1]); d = np.linalg.norm(f - e)
            if 1e-3 < d < RUECK and (best is None or d < best[0]): best = (d, (e + f) / 2, m)
        if best is None: continue
        _, ziel, m = best
        c = list(cuts[i].coords); c[-1] = tuple(ziel); cuts[i] = LineString(c)
        if m is not None: c = list(cuts[m].coords); c[-1] = tuple(ziel); cuts[m] = LineString(c)
    return cuts

def spitze_blockecken(Q):
    # Vorbild: SB5 (Keile nur an spitzer Blockecke) – Hilfsfunktion wie die alte Fehlerzahl: Ecken des Blocks unter 60°
    out = []
    for t in GT._teile(Q):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
            if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 60: out.append(b)
    return out

def teile_stueck(Q, u_, ZB, rng):
    # Vorbild: SB5, SB13, SB16 – Zonen aus den geraden Linien, dann Seitengrenzen, dann polygonize
    S, zl = zonenlinien(Q, u_, ZB)
    if not S: return [dict(P=Q, art='eins')]
    zonen = [z for z in _poly([Q.boundary] + zl) if Q.contains(z.representative_point())] if zl else [Q]
    # Zonen mit zwei gegenüberliegenden Fronten, die weiter als 36 m auseinander liegen (z. B. der Mittelstreifen zwischen zwei Rückgrenzen, der an
    # beiden Querstraßen endet), bekommen ihre eigene Mittellinie (Blockrand rundum, N4; Probe 17.11. früh: Streifen von 63 × 17 m am Rathaus)
    cosG = math.cos(math.radians(45))
    for _ in range(3):
        neu = []; geteilt = False
        for z in zonen:
            fr = {i: l for i, l in fronten(z, S).items() if l >= 2}; zl2 = []
            for i in fr:
                for j in fr:
                    if i < j and S[i]['u'] @ S[j]['u'] <= -cosG and max(fr[i], fr[j]) >= max(fr.values()) - .01:   # nur, wenn sie die Hauptfronten der Zone sind
                        d = S[i]['u'] - S[j]['u']; d = d / np.linalg.norm(d); n = np.array([-d[1], d[0]])
                        pi = S[i]['linie'].intersection(z.buffer(.3)); pj = S[j]['linie'].intersection(z.buffer(.3))
                        if pi.is_empty or pj.is_empty: continue
                        ci = float(np.mean([np.array(c) @ n for g in getattr(pi, 'geoms', [pi]) for c in g.coords]))
                        cj = float(np.mean([np.array(c) @ n for g in getattr(pj, 'geoms', [pj]) for c in g.coords]))
                        if abs(cj - ci) > DURCH_BIS: zl2 += linie_durch(d, n, (ci + cj) / 2, z)
            if zl2: neu += _poly([z.boundary] + zl2); geteilt = True
            else: neu.append(z)
        zonen = neu
        if not geteilt: break
    Z = [dict(P=z, fr=fronten(z, S)) for z in zonen]
    # Schmale Zonen (unter 12 m breit) mit Front nur an ihren kurzen Enden – der Streifen zwischen zwei Rückgrenzen – gehen an die Nachbarzone mit der
    # längsten gemeinsamen Grenze (SB16 a: kein Streifen; Probe 17.11. früh, Block 238)
    for z in sorted(Z, key=lambda z: z['P'].area):
        r = z['P'].minimum_rotated_rectangle; xy = np.array(r.exterior.coords); a_, b_ = np.linalg.norm(xy[1] - xy[0]), np.linalg.norm(xy[2] - xy[1])
        if sum(z['fr'].values()) > .5 * max(a_, b_) or len(Z) < 2: continue
        if min(a_, b_) >= HOF_MIN_BREITE - HOF_SPANNE and z['P'].area >= HOF_MIN_BREITE ** 2: z['hof'] = True; continue   # Antwort 05:58 „2. Hof“: Hof vor 35 m, keine Flächenbedingung mehr   # Hof zwischen zwei Rückgrenzen,
        #                                                                                       der an den Querstraßen endet (Zugang ohne Gang)
        nb = [y for y in Z if y is not z and not y.get('weg') and y['P'].boundary.intersection(z['P'].boundary).length > .5]
        if not nb: continue
        y = max(nb, key=lambda y: y['P'].boundary.intersection(z['P'].boundary).length)
        y['P'] = shapely.union_all([y['P'], z['P']]); y['fr'] = fronten(y['P'], S); z['weg'] = True
    Z = [z for z in Z if not z.get('weg')]
    # Zonen ohne Front: Hof (mit Gang) oder zur Nachbarzone
    for z in sorted([z for z in Z if max(z['fr'].values(), default=0) < 2 and not z.get('hof')], key=lambda z: z['P'].area):
        r = z['P'].minimum_rotated_rectangle; xy = np.array(r.exterior.coords); kurz = min(np.linalg.norm(xy[1] - xy[0]), np.linalg.norm(xy[2] - xy[1]))
        if z['P'].area >= HOF_MIN_BREITE ** 2 and kurz >= HOF_MIN_BREITE - HOF_SPANNE: z['hof'] = True; continue   # Antwort 05:58 „2. Hof“
        nb = [y for y in Z if y is not z and not y.get('weg') and y['P'].boundary.intersection(z['P'].boundary).length > .5]
        if not nb: z['hof'] = True; continue
        y = max(nb, key=lambda y: y['P'].boundary.intersection(z['P'].boundary).length)
        y['P'] = shapely.union_all([y['P'], z['P']]); y['fr'] = fronten(y['P'], S); z['weg'] = True
    Z = [z for z in Z if not z.get('weg')]
    # Gang: von jedem Hof durch die Nachbarzone mit der längsten Front zur Straße (SB13)
    gang_in = {}
    for z in [z for z in Z if z.get('hof')]:
        nb = [y for y in Z if not y.get('hof') and y['P'].boundary.intersection(z['P'].boundary).length > GANG + 1]
        if not nb: continue
        y = max(nb, key=lambda y: max(y['fr'].values())); gang_in[id(y)] = z
    cuts = []; knoten = []
    for z in Z:
        if z.get('hof'): continue
        fr = {i: l for i, l in z['fr'].items() if l >= 2}
        if not fr: continue
        i0 = max(fr, key=fr.get)
        # Durchgehende Zone (zwei gegenüberliegende Fronten): die Seitengrenzen gehen von der geraderen Front aus, nicht von der um wenige cm längeren
        # (Block 177: Süd 62,2 m mit 10°-Knick, Nord 61,8 m gerade → Fächer bis 12°; Okay 17.11., 14:03, Auftrag 2026-11-17-1403; Vorbild SB5 N3)
        geg = [i for i in fr if i != i0 and S[i]['u'] @ S[i0]['u'] <= -math.cos(math.radians(PARALLEL)) and fr[i] >= .8 * fr[i0]]
        if geg and GERADE_FRONT: i0 = min([i0] + geg, key=lambda i: (knick(S[i]['linie'].intersection(z['P'].buffer(.3))), -fr[i]))
        s = S[i0]
        andere = [i for i in fr if i != i0 and abs(S[i]['u'] @ s['u']) < math.cos(math.radians(PARALLEL))]
        eck = bool(andere)
        if eck and all(fr[i] <= 2 * u_['max'] + .5 for i in fr): z['art'] = 'eck'; continue           # ein Eckgrundstück (Antwort 02:25)
        frei = None
        if id(z) in gang_in:
            def frei(fl, z=z):
                L = fl.length; m = L / 2; return [(0.0, m - GANG / 2), (m + GANG / 2, L)]
        cuts += schnitte(z['P'], s, u_, rng, frei)
        knoten += [c for c in z['P'].exterior.coords]
    inner = Q.boundary.buffer(.05)
    kn = [k for k in knoten if not inner.contains(Point(k))]
    cuts = zusammenruecken(cuts, kn)
    # nur Flächen im Block: die 5 cm über den Rand verlängerten Linien schließen an einspringenden Ecken winzige Dreiecke außerhalb ein
    # (zweiter Prüfer Probe 1 und 2: Grundstücke unter 1 m² mit 0°-Ecken; Programmfehler, keine neue Regel)
    teile = [P for P in _poly([Q.boundary] + [z['P'].boundary for z in Z] + cuts) if Q.contains(P.representative_point())]
    U = []
    for P in teile:
        z = next((z for z in Z if z['P'].contains(P.representative_point())), None)
        fr = fronten(P, S); f2 = [i for i, l in fr.items() if l >= 2]
        if z is not None and z.get('hof'): art = 'hof'
        elif not f2: art = 'gang'
        elif z is not None and z.get('art') == 'eck': art = 'eck'
        elif len(f2) >= 2 and any(abs(S[i]['u'] @ S[j]['u']) < math.cos(math.radians(PARALLEL)) for i in f2 for j in f2 if i < j): art = 'eck'
        elif len(f2) >= 2: art = 'durch'
        else: art = 'reihe'
        U.append(dict(P=P, art=art))
    # Zu lange Fronten nachteilen (SB16 b mit Antwort 02:25: Eckgrundstück je Front höchstens 2 × max; Reihe höchstens max): am Ende einer
    # durchgehenden Reihe liegt sonst die ganze Blocktiefe an der Querstraße (Probe 17.11. früh: Eckgrundstücke mit 31–42 m Front in der Altstadt)
    for _ in range(2):
        neu = []
        for g in U:
            if g['art'] == 'hof': neu.append(g); continue
            fr = {i: l for i, l in fronten(g['P'], S).items() if l >= 2}
            if not fr: neu.append(g); continue
            grenze = (2 if len(fr) >= 2 else 1) * u_['max'] + .5
            i = max(fr, key=fr.get)
            if fr[i] <= grenze: neu.append(g); continue
            # Mindesttiefe 12 m (Antwort 05:36 „los“ auf „Mindesttiefe eines Altstadt-Grundstücks 12 m, A23 Haus 12–16 m“): nicht nachteilen, wenn
            # die neuen Grundstücke an S[i] weniger tief wären – das Eckgrundstück behält dann seine lange Front (P5 zählt es)
            tief_i, _ = GT.strahl(g['P'], np.array(S[i]['linie'].interpolate(.5, normalized=True).coords[0]), S[i]['n'])
            if tief_i < MIN_TIEFE: neu.append(g); continue
            c_ = schnitte(g['P'], S[i], u_, rng)
            if not c_: neu.append(g); continue
            for P in _poly([g['P'].boundary] + c_):
                f2 = [j for j, l in fronten(P, S).items() if l >= 2]
                ek = len(f2) >= 2 and any(abs(S[a]['u'] @ S[b]['u']) < math.cos(math.radians(PARALLEL)) for a in f2 for b in f2 if a < b)
                neu.append(dict(P=P, art='eck' if ek else ('durch' if len(f2) >= 2 else ('reihe' if f2 else 'gang'))))
        U = neu
    # Spitze Stücke (Innenwinkel unter 30°, nicht an einer spitzen Blockecke) verlieren ihre Seitengrenze: mit dem Nachbarn derselben Zone vereinigt
    # (SB5: Dreiecke und spitze Keile nur an einer spitzen Blockecke; Probe 17.11. früh: Endstücke an schrägen Zonenrändern)
    bl_ecken = spitze_blockecken(Q)
    for _ in range(len(U)):
        sp = [g for g in U if g['art'] != 'hof' and GT._innen_spitz(g['P'], bl_ecken)]
        if not sp: break
        g = sp[0]; zg = next((z for z in Z if z['P'].contains(g['P'].representative_point())), None)
        nb = [h for h in U if h is not g and h['art'] != 'hof' and (zg is None or zg['P'].contains(h['P'].representative_point()))
              and h['P'].boundary.intersection(g['P'].boundary).length > .5]
        if not nb: g['art_fest'] = True; break
        h = max(nb, key=lambda h: h['P'].boundary.intersection(g['P'].boundary).length)
        h['P'] = shapely.union_all([h['P'], g['P']]); U.remove(g)
        if g['art'] == 'eck': h['art'] = 'eck'
    # Gang-Streifen (ohne eigene Front zur Hofseite, aber an der Straße) gehören zum Hof
    for z in [z for z in Z if z.get('hof')]:
        hof = next((g for g in U if g['art'] == 'hof' and z['P'].contains(g['P'].representative_point())), None)
        if hof is None: continue
        for y_id, zz in gang_in.items():
            if zz is not z: continue
            y = next(y for y in Z if id(y) == y_id)
            kand = [g for g in U if g['art'] != 'hof' and y['P'].contains(g['P'].representative_point()) and g['P'].boundary.intersection(hof['P'].boundary).length > GANG - .5]
            if not kand: continue
            st = min(kand, key=lambda g: min(np.linalg.norm(np.subtract(*np.array(g['P'].minimum_rotated_rectangle.exterior.coords)[:2])),
                                             np.linalg.norm(np.subtract(*np.array(g['P'].minimum_rotated_rectangle.exterior.coords)[1:3]))))
            hof['P'] = shapely.union_all([hof['P'], st['P']]); hof['gang'] = True; U.remove(st)
    for g in U:
        if g['art'] == 'gang': g['art'] = 'reihe'
    return U

def einfach(Q, u_, ZB):
    # Vorbild: SB16 b („bei zu kleinen oder schiefen Blöcken wenige breite Grundstücke … oder ein Grundstück“) mit der Antwort 17.11., 05:36 („los“ auf
    # „Neubau nur für regelmäßige Blöcke“): einfach = regelmäßig (Maß der dritten Probe), mit Gegenseite, Fronten höchstens 25° zueinander (PARALLEL),
    # keine Seite ab 20 m stärker gebogen als Sehne/Länge 0,97 (eigene Wahl)
    if not GT.regelmaessig(Q, u_, ZB): return False
    Ss = [e for e in GT.seiten(GT.kanten(Q, ZB)) if e['L'] >= 3]
    if not Ss: return False
    F1 = max(Ss, key=lambda e: e['L'])
    G2 = [e for e in Ss if e['u'] @ F1['u'] <= -math.cos(math.radians(45)) and e['L'] >= max(GT.LANG_AB, 2 * u_['min'])]
    if not G2: return False
    F2 = max(G2, key=lambda e: e['L'])
    if math.degrees(math.acos(min(1, -(F1['u'] @ F2['u'])))) > PARALLEL: return False
    return not any(e['L'] >= 20 and e['sehne'] / e['L'] < .97 for e in Ss)

def teile_gross(Q, u_, ZB):
    # Vorbild: SB16 b – schwierige Stücke (gebogen, Keil, unregelmäßig) bekommen wenige große Grundstücke: die Zonen aus den geraden Linien
    # (Rückgrenze, Kopfzone) ohne Seitengrenzen; Zonen ohne Front zum Nachbarn (Antwort 05:36)
    S, zl = zonenlinien(Q, u_, ZB)
    if not S: return [dict(P=Q, art='eins')]
    zonen = [z for z in _poly([Q.boundary] + zl) if Q.contains(z.representative_point())] if zl else [Q]
    U = [dict(P=z, fr=fronten(z, S)) for z in zonen]
    for z in sorted([z for z in U if max(z['fr'].values(), default=0) < 2], key=lambda z: z['P'].area):
        nb = [y for y in U if y is not z and not y.get('weg') and y['P'].boundary.intersection(z['P'].boundary).length > .5]
        if not nb: continue
        y = max(nb, key=lambda y: y['P'].boundary.intersection(z['P'].boundary).length); y['P'] = shapely.union_all([y['P'], z['P']]); z['weg'] = True
    return [dict(P=z['P'], art='gross') for z in U if not z.get('weg')]

def teile_block(Pb, u_, ZB):
    # Vorbild: SB16 b – kleine Blöcke bleiben ein Grundstück; sonst je Stück Linien zuerst
    if u_.get('teilung') != 'front': return [dict(P=Pb, art='ganz')]
    if Pb.area <= 2 * GT.UEBLICH.get(u_['code'], 0): return [dict(P=Pb, art='eins')]
    rng = np.random.default_rng(_seed(Pb)); U = []
    for Q0 in GT._teile(Pb):
        for Q in GT.zerlege(Q0):
            if Q.area <= 2 * GT.UEBLICH.get(u_['code'], 0): U.append(dict(P=Q, art='eins')); continue
            U += teile_stueck(Q, u_, ZB, rng) if einfach(Q, u_, ZB) else teile_gross(Q, u_, ZB)
    return U

L2_ALT = 'art/karte3/staende/stand-l3/stand-l2.json'   # die Teilung L2, eingefroren mit Stand L3

def block_einfach(Pb, u_, ZB):
    # Antwort 17.11., 05:58 („1. wie in L2 lassen“): nur Blöcke mit Front-Teilung, deren Stücke alle einfach sind, bekommen den Neubau
    return u_.get('teilung') == 'front' and all(einfach(Q, u_, ZB) for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0))

def haare_weg(U, unter=1.0):
    # Programmfehler, kein Regelpunkt (zweiter Prüfer, Auftrag 2026-11-17-0558): Teile unter 1 m² (Haarstreifen 1 cm × 18–37 m aus dem Zusammenfügen
    # der Linien) gehen an das Grundstück mit der längsten gemeinsamen Grenze; ganze Grundstücke aus nur solchen Teilen fallen weg
    klein = []
    for g in U:
        tl = list(getattr(g['P'], 'geoms', [g['P']]))
        gross = [q for q in tl if q.area >= unter]; klein += [q for q in tl if q.area < unter]
        g['P'] = shapely.union_all(gross) if gross else Polygon()
    U = [g for g in U if not g['P'].is_empty]
    for q in klein:
        nb = max(U, key=lambda g: g['P'].boundary.intersection(q.buffer(.02)).length, default=None)
        if nb is not None: nb['P'] = shapely.union_all([nb['P'], q])
    return U

def anpassen(U, Pb):
    """L2-Grundstücke an einen leicht veränderten Block anpassen: auf den Block zuschneiden, neue Reststücke an das Grundstück mit der längsten gemeinsamen Grenze."""
    for g in U: g['P'] = g['P'].intersection(Pb)
    U = [g for g in U if g['P'].area > .01]
    rest = Pb.difference(shapely.union_all([g['P'] for g in U]))
    for q in getattr(rest, 'geoms', [rest]):
        if q.is_empty or q.area < 1e-4: continue
        nb = max(U, key=lambda g: g['P'].boundary.intersection(q.buffer(.05)).length)
        nb['P'] = shapely.union_all([nb['P'], q])
    return U

HAND_GENUTZT = []; HAND_PASST_NICHT = []; HAND_GEN = {}; DURCHFAHRTEN = []
DURCHFAHRT_B = 3.0   # m – Tordurchfahrt im Haus an der Straße (Vorschlag 14:0x „3 m breit, Erdgeschoss“; Antwort vor 15:41 „Durchfahrt oder Gang“)
   # HAND_GEN: Teilung des Generators je Block von Hand (für „Block zurücksetzen“ im Editor)
HAND = 'art/karte3/geo/hand.json'   # Grundstücke von Hand (Grundstücks-Editor, Auftrag 2026-11-17-1505): Linien je Block, der Generator teilt diese Blöcke nicht selbst

def hand_passt(Pb, h):
    """Der Block ist noch derselbe wie beim Zeichnen: Fläche höchstens 0,5 % (mindestens 1 m²) anders, Schwerpunkt höchstens 1 m verschoben."""
    c = Pb.centroid
    return abs(Pb.area - h['flaeche']) <= max(1.0, .005 * Pb.area) and math.hypot(c.x - h['mitte'][0], c.y - h['mitte'][1]) <= 1.0

def hand_art(P, Ss):
    """Art eines Grundstücks von Hand aus seinen Fronten (wie die Teilung: Front = Rand an einer Straßenseite, SB5): keine → innen (ohne Zugang,
    die Prüfung meldet es; Höfe werden im Editor markiert, Auftrag 2026-11-17-1539), zwei nicht parallele → eck, zwei gegenüber → durch, sonst reihe."""
    fr = [i for i, l in fronten(P, Ss).items() if l >= 2]
    if not fr: return 'innen'
    if any(abs(Ss[i]['u'] @ Ss[j]['u']) < math.cos(math.radians(PARALLEL)) for i in fr for j in fr if i < j): return 'eck'
    return 'durch' if len(fr) >= 2 else 'reihe'

def von_hand(Pb, linien, ZB, hoefe=()):
    """Grundstücke eines Blocks aus den Linien von Hand: Blockrand und Linien → Flächen (polygonize). Jede Linie wird an beiden Enden um 20 cm
    verlängert, damit sie den Rand oder die andere Linie sicher trifft: die Linien des Generators enden 5 cm vor dem Blockrand (GT.linien schneidet
    den Rand mit 5 cm Puffer ab; erster Test: 97 m Linien schlossen keine Fläche); Überstände sind lose Enden und fallen beim polygonize weg."""
    # Enden bis 12 cm an eine Ecke (Blockecke, anderes Linienende) ziehen, sonst an die nächste Linie oder den Rand – wie der Editor (flaechen(),
    # Knoten mit 0,12 m), damit Spiel und Editor dieselben Grundstücke zeigen (Auftrag 2026-11-17-1633, Block 200: Linie 1 cm neben der Blockecke,
    # gleich gerichtet wie die Blockkante – die Verlängerung lief am Rand entlang und schloss die Fläche nicht; Editor 20, Karte 19 Grundstücke)
    roh = [l for l in linien if math.hypot(l[2] - l[0], l[3] - l[1]) >= .05]
    ecken = [c for Q in GT._teile(Pb) for c in Q.exterior.coords] + [(l[0], l[1]) for l in roh] + [(l[2], l[3]) for l in roh]
    segs = [LineString([(l[0], l[1]), (l[2], l[3])]) for l in roh]
    linien = []
    for i, l in enumerate(roh):
        pts = [(l[0], l[1]), (l[2], l[3])]
        for k, (x, y) in enumerate(pts):
            nah = [c for c in ecken if 1e-6 < math.hypot(c[0] - x, c[1] - y) < .12 and c != pts[1 - k]]
            if nah: pts[k] = min(nah, key=lambda c: math.hypot(c[0] - x, c[1] - y)); continue
            q = Point(x, y); kand = [Pb.boundary] + [s_ for j, s_ in enumerate(segs) if j != i]
            z = min(kand, key=lambda o: o.distance(q))
            if 1e-6 < z.distance(q) < .12: r = shapely.ops.nearest_points(z, q)[0]; pts[k] = (r.x, r.y)
        linien.append([pts[0][0], pts[0][1], pts[1][0], pts[1][1]])
    L = []
    for x1, y1, x2, y2 in linien:
        a = np.array([x1, y1], float); b = np.array([x2, y2], float); d = b - a; n = np.linalg.norm(d)
        if n < .05: continue
        d = d / n; L.append(LineString([a - d * .2, b + d * .2]))
    teile = [P for P in _poly([Pb.boundary] + L) if Pb.contains(P.representative_point())]
    U = haare_weg([dict(P=P, art='reihe') for P in teile]) if teile else [dict(P=Pb, art='eins')]
    Ss = [e for Q in GT._teile(Pb) for e in GT.seiten(GT.kanten(Q, ZB)) if e['L'] >= 3]
    for g in U: g['art'] = hand_art(g['P'], Ss) if Ss else 'innen'
    # Höfe von Hand (Auftrag 2026-11-17-1539, Antwort „Eigenes Grundstück“): das Grundstück, in dem eine Hof-Marke liegt, ist ein Hof (kein Haus);
    # liegt die Marke auf einer Linie, das nächste Grundstück
    for x, y in hoefe:                                                  # bei Gleichstand (Marke auf der Linie) das Grundstück mit dem größeren Anteil an 1 m um die Marke
        q = Point(x, y); g = min(U, key=lambda g: (round(g['P'].distance(q), 3), -g['P'].intersection(q.buffer(1.0)).area)) if U else None
        if g is not None and g['P'].distance(q) < 1.0: g['art'] = 'hof'
    return U

def baue(K, D, nur=None, r=GT.PROBE_R, alt=None, hand=None):
    # alt: Grundstücke der Teilung L2; ist sie gegeben, behalten alle nicht einfachen Blöcke ihre L2-Grundstücke (Mischung)
    NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN); shapely.prepare(ZB)
    AB = {}
    for g in (alt or []): AB.setdefault(g['block'], []).append(g)
    gs = []; li = []; gid = 1
    for b in D['bloecke']:
        Pb = GT.vv(b['p'])
        if nur is not None and not any(Pb.distance(Point(x, y)) < r for x, y in nur): continue
        if b.get('platz'): continue
        u_ = dict(NZ.get(b['nutzung'], dict(teilung='ganz', min=0, ziel=0, max=0)), code=b['nutzung'])
        U = None
        if alt is not None and not block_einfach(Pb, u_, ZB) and u_.get('teilung') == 'front':
            # „wie in L2 lassen“ (Antwort 05:58): je Block die Teilung L2 mit weniger Formfehlern (GT.fehlerzahl, wie P3, P5, P10, P12–P14) – der
            # eingefrorene Stand vom 16.11., 23:46 oder dieselbe Teilung mit ihrem heutigen Code; gleich viele oder neu schlechter nach verschlechtert()
            # → eingefroren (Okay 17.11., „Je Block das Bessere“, Auftrag 2026-11-17-1403)
            c_ = Pb.representative_point()
            U = [dict(P=g['P'], art=g['art'], gang=g.get('gang'), l2=True) for g in GT.teile_block(Pb, u_, ZB, int(abs(c_.x * 7 + c_.y * 13)))]
            if b['id'] in AB:
                E = [dict(P=GT.vv(g['p']), art=g['art'], gang=g.get('gang'), l2=True) for g in AB[b['id']]]
                dif = shapely.union_all([g['P'] for g in E]).symmetric_difference(Pb).area
                if dif >= 100: E = None                                  # Block stark verändert: der eingefrorene Stand passt nicht mehr, nur der heutige Code der Teilung L2
                elif dif >= 1.0: E = anpassen(E, Pb)                     # leicht verändert (Straßenende gekürzt, Auftrag 2026-11-17-1231)
                # unter 1 m²: Rundung der L2-Grundstücke, unverändert übernehmen (erster Versuch mit 0,01 m²: Lücken 336 m², spitze Winkel 8 → 215)
                if E is not None and (GT.fehlerzahl(E, Pb, u_, ZB) <= GT.fehlerzahl(U, Pb, u_, ZB) or verschlechtert(U, E, Pb, ZB)): U = E
        if U is None:
            # Gerade Front (Auftrag 2026-11-17-1403) nur, wo der Block dadurch nicht schlechter wird (zweiter Prüfer: Block 191, Eck 26,5 → 41,8 m)
            global GERADE_FRONT
            GERADE_FRONT = True; U = haare_weg(teile_block(Pb, u_, ZB))
            GERADE_FRONT = False; U0 = haare_weg(teile_block(Pb, u_, ZB)); GERADE_FRONT = True
            if GT.fehlerzahl(U, Pb, u_, ZB) > GT.fehlerzahl(U0, Pb, u_, ZB) or verschlechtert(U, U0, Pb, ZB): U = U0
        h = (hand or {}).get(str(b['id']))
        if h is not None:                                               # Blöcke von Hand (Auftrag 2026-11-17-1505); die Teilung des Generators bleibt für den Editor
            if hand_passt(Pb, h):
                HAND_GEN[str(b['id'])] = [dict(p=GT._vl(g['P']), art=g['art']) for g in U]
                U = von_hand(Pb, h['linien'], ZB, h.get('hoefe', ())); HAND_GENUTZT.append(b['id'])
                DURCHFAHRTEN.extend(dict(block=b['id'], p=[round(x, 2), round(y, 2)], b=DURCHFAHRT_B) for x, y in h.get('durchfahrten', ()))
            else: HAND_PASST_NICHT.append(b['id'])                    # Block hat sich verändert (Straße verlegt): Generator teilt, Meldung im Lauf
        for g in U:
            gs.append(dict(id=gid, block=b['id'], nutzung=b['nutzung'], art=g['art'], p=GT._vl(g['P']), **({'gang': True} if g.get('gang') else {}))); gid += 1
        li += GT.linien(U, Pb)
    return gs, li

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]
    K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
    aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/geo/stand-l2-neu.json'
    alt = None if '--nur-neubau' in a else json.load(open(L2_ALT))['grundstuecke']
    hd = a[a.index('--hand') + 1] if '--hand' in a else HAND
    hand = json.load(open(hd))['bloecke'] if os.path.exists(hd) else None
    gs, li = baue(K, D, alt=alt, hand=hand)
    if hand: print(json.dumps(dict(hand_datei=hd, hand_bloecke=len(hand), uebernommen=HAND_GENUTZT, passt_nicht=HAND_PASST_NICHT)), file=sys.stderr)
    D['grundstuecke'] = gs; D['linien'] = li
    if HAND_GEN: D['hand_generator'] = HAND_GEN
    if DURCHFAHRTEN: D['durchfahrten'] = DURCHFAHRTEN                 # für Lieferung B (Häuser): hier bleibt das Erdgeschoss offen
    json.dump(D, open(aus, 'w'), separators=(',', ':'))
    print(json.dumps(dict(grundstuecke=len(gs), linien=len(li), hoefe=sum(g['art'] == 'hof' for g in gs), eck=sum(g['art'] == 'eck' for g in gs), aus=aus)))
