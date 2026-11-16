# Vorbild: SB5, SB6, SB12, SB13, SB15 – Karte 3 als Geometrie, Lieferung L2: Teilung der genauen Blöcke (bauzettel-karte3-geometrie.md, Teil 3;
# Okay zu L2 16.11.2026, 20:13 „1. Passt.“ auf „Dann teile ich in Schritt 2 die Blöcke in Grundstücke, erst an den sechs Probestellen“).
"""Teilt die Blöcke aus stand-l1.json in Grundstücke. Nur Vielecke (shapely), kein Feld wird gelesen.

Regeln (Fassung 4 vom 15.11., Entscheidungen 22:17, 22:24, 16.11. 19:04):
  1. Fronten: Blockkanten am Straßenraum mit Zugang (alle Straßen außer der Schnellstraße, S2) oder an einem Platz (Häuser am Markt).
     Kante = an der Front, wo sie höchstens 0,3 m neben diesem Raum liegt (die Blöcke enden genau an ihm, L1).
  2. L-Blöcke (SB5-Zusatz, beschlossen 16.11., 19:04): an der einspringenden Ecke an der Verlängerung einer Kante in zwei Stücke zerlegt,
     wenn beide mindestens 20 % der Fläche haben; jedes Stück für sich.
  3. Straßenseiten: Frontkanten mit Knick unter 25° bilden eine Seite; die längste ist die Front des Stücks.
  4. Kopfzone (N4, nur Blockrand 30–32): eine Querseite (≥ 45° zur Front) ab 55 m, kürzer als die Front, bekommt 20 m Tiefe mit Eckgrundstücken
     von 20 m und Grundstücken zur Querstraße dazwischen.
  5. Reihen an allen Straßenseiten ohne Kopfzone ab 24 m bzw. 2 × min (SB5-Zusatz (a)), die längste zuerst. Breiten nach SB6 (± 30 %); jede Seitengrenze steht
     rechtwinklig zum Stück der Straße, an dem sie beginnt (N3, Reutershagen); die Endgrundstücke reichen höchstens bis max über die Seite hinaus.
  6. **Rückgrenze springend** (SB5, geändert 16.11., 19:04): Jedes Grundstück reicht von seiner Front so weit, wie es die Hälfte der Blocktiefe an
     seiner Stelle erlaubt (gegenüber liegt eine tragende Seite) bzw. die ganze Tiefe (gegenüber keine Reihe), im Blockrand höchstens 35 m.
     Die Rückgrenze läuft parallel zur eigenen Front (versetzte Kurve der Straßenseite). Benachbarte Grundstücke behalten dieselbe Tiefe, solange
     die halbe Blocktiefe bis 4,4 m darunter liegt – dann springt sie um mindestens 2,2 m (kein Sprung unter 2 m, Prüfung P10). Die längere Seite wird zuerst geteilt; die Gegenseite
     bekommt, was bis zu ihren 35 m übrig ist. Ist der Rest hinter allen Reihen kleiner als zwei übliche Grundstücke, fällt die 35-m-Grenze in
     diesem Stück weg (Entscheidung 22:17: kleiner Rest an die Nachbarn).
  7. Rest: groß (ab zwei üblichen Grundstücken) → Hof-Grundstück, ohne Straße mit einem Gang von 6 m (SB13, Antwort F2 22:24); klein → an den
     Nachbarn mit der längsten gemeinsamen Grenze. Keile (Ecke unter 30° außerhalb einer spitzen Blockecke), Front unter min, Fläche unter
     min × 8 m² → ebenso an den Nachbarn.
  8. Linien = gemeinsame Kanten der Grundstücke (SB12); Grundstücke sind Teilstücke des Blocks (lückenlos, ohne Überlappung).
Aufruf: python3 tools/karte3/geo_teilung.py [--probe] [--aus <datei>]   (--probe: nur die Blöcke an den sechs Probestellen)"""
import os, sys, json, math
import numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, LineString, Point, MultiLineString, box
from shapely.strtree import STRtree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import teilung as TE

TIEFE_MAX = 35.0     # Vorbild: SB5 (Entscheidung 15.11., 22:17) – Hamburg, Karolinenviertel 22–35 m; nur Blockrand (F1 22:24: nicht Gewerbe, Hafen, Speicher)
GANG = 6.0           # Vorbild: SB13 – Hamburg, Gänge 6–8 m (Antwort F2, 15.11., 22:24)
SPRUNG = 2.2         # Vorbild: SB5 springend (Hamburg 33–35 gegen 22–25 m); ein Sprung unter 2 m wäre ein Splitter (P10) – eigene Wahl knapp darüber.
                     # Eine Tiefe gilt weiter, solange die halbe Blocktiefe zwischen ihr − 2 × SPRUNG und ihr liegt; dann neu: halbe Tiefe + SPRUNG.
                     # Die zuerst geteilte Seite nimmt so nie weniger als die Hälfte – die Gegenseite bleibt unter ihren 35 m (kein Streifen dazwischen).
UEBLICH = {30: 135.0, 31: 423.0, 32: 360.0, 33: 436.5, 36: 2664.0, 37: 4338.0, 38: 1377.0}   # Median der Karte (Auftrag 15.11., 2224), wie geometrie.py
AN = 0.3             # Kante an der Front: höchstens 0,3 m neben dem Raum mit Zugang (L1: Blöcke enden genau daran)
KNICK = 25.0         # Seiten: Knick unter 25° gehört zur selben Seite (wie geometrie.seiten)
PROBE = {'ostvorstadt': (1716, 1359), 'befund1': (1326, 1515), 'gassen': (888, 1677), 'bahnhof': (1086, 1134), 'wendekreis': (1850, 683), 'rathaus': (1160, 1650)}
PROBE_R = 110.0
BIG = 5000.0
DUENN = 0.0          # m – Splitter-Abgabe; in der Probe 16.11. aus (0), weil sie neue Stufen machte; die Schnitte weichen den Ecken aus (reihe)
VEREINFACHT = 0.3    # m – Zacken und Splitter unter einem halben Meter aus Schnitt und versetzter Kurve verschwinden; eigene Wahl (Probe 16.11.)

def _teile(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [t for x in getattr(g, 'geoms', []) for t in _teile(x)]

def halb(n, c):
    """Halbebene n·p ≤ c als großes Vieleck."""
    n = np.asarray(n, float); n = n / np.linalg.norm(n); u = np.array([-n[1], n[0]]); p = n * c
    return Polygon([p + u * BIG, p - u * BIG, p - u * BIG - n * BIG, p + u * BIG - n * BIG])

def schnitt(G, n, c):
    return [t for t in _teile(G.intersection(halb(n, c))) if t.area > .05]

def vv(ps): return shapely.union_all([shapely.make_valid(Polygon(q[0], q[1:])) for q in ps])

def _ring(c):
    out = []
    for x, y in c.coords:
        q = [round(x, 2), round(y, 2)]
        if not out or q != out[-1]: out.append(q)                    # nach dem Runden doppelte Punkte weg (P10 zählte sie als Kanten von 0 m)
    return out

def _vl(g): return [[_ring(t.exterior)] + [_ring(i) for i in t.interiors] for t in _teile(g)]

# ---------------------------------------------------------------- Fronten
def zugang(K, D):
    """Raum mit Zugang: Straßenraum ohne die Teile, die nur zur Schnellstraße gehören (S2), dazu die Plätze."""
    S = vv(D['strassenraum'])
    hb = lambda s: s['w'] / 2 + s['sw'] if s['w'] > 0 else s['sw']
    sch = [LineString(s['p']).buffer(hb(s), cap_style='flat', join_style='mitre') for s in K['strassen'] if s['kl'] == 'schnell' and len(s['p']) >= 2]
    andere = [LineString(s['p']).buffer(hb(s) + 1.0) for s in K['strassen'] if s['kl'] != 'schnell' and len(s['p']) >= 2]
    nur_schnell = shapely.union_all(sch).difference(shapely.union_all(andere)) if sch else Polygon()
    pl = [vv(b['p']) for b in D['bloecke'] if b.get('platz')]
    Z = S.difference(nur_schnell).union(shapely.union_all(pl)) if pl else S.difference(nur_schnell)
    return Z, S

def kanten(Q, ZB):
    """Kanten des Außenrings; teils an der Front liegende Kanten an der Grenze geteilt (Abtastung 0,25 m)."""
    xy = np.array(Q.exterior.coords)[:-1]
    if Polygon(xy).exterior.is_ccw is False: xy = xy[::-1]
    E = []
    for k in range(len(xy)):
        a, b = xy[k], xy[(k + 1) % len(xy)]; L = float(np.linalg.norm(b - a))
        if L < 1e-6: continue
        u = (b - a) / L; nq = max(int(L / .25), 1); t = (np.arange(nq) + .5) / nq; q = a + np.outer(t, b - a)
        st = shapely.contains_xy(ZB, q[:, 0], q[:, 1])
        gz = [0] + [j for j in range(1, nq) if st[j] != st[j - 1]] + [nq]
        for g0, g1 in zip(gz[:-1], gz[1:]):
            pa, pb = a + (b - a) * (g0 / nq), a + (b - a) * (g1 / nq); Lt = float(np.linalg.norm(pb - pa))
            if Lt > 1e-6: E.append(dict(a=pa, b=pb, L=Lt, u=u, n=np.array([-u[1], u[0]]), strasse=bool(st[g0])))   # ccw: n zeigt ins Innere
    for e in E:
        if e['L'] < 1.0: e['strasse'] = False
    return E

def _knick(u1, u2): return abs(math.degrees(math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1 @ u2)))

def seiten(E):
    # Vorbild: SB5 (Straßenseite), wie geometrie.seiten
    if not E: return []
    m = len(E); k0 = next((k for k in range(m) if not E[k]['strasse'] or not E[k - 1]['strasse'] or _knick(E[k - 1]['u'], E[k]['u']) >= KNICK), 0)
    gr = []; akt = []
    for j in range(m):
        e = E[(k0 + j) % m]
        if akt and (not e['strasse'] or not akt[-1]['strasse'] or _knick(akt[-1]['u'], e['u']) >= KNICK): gr.append(akt); akt = []
        akt.append(e)
    if akt: gr.append(akt)
    out = []
    for g in gr:
        if not g[0]['strasse']: continue
        a, b = g[0]['a'], g[-1]['b']; L = float(np.linalg.norm(b - a))
        if L < 1e-6: continue
        u = (b - a) / L
        out.append(dict(a=a, b=b, L=sum(e['L'] for e in g), sehne=L, u=u, n=np.array([-u[1], u[0]]), kette=g,
                        linie=LineString([g[0]['a']] + [e['b'] for e in g])))
    return out

# ---------------------------------------------------------------- L-Blöcke
def einspringend(Q):
    xy = np.array(Q.exterior.coords)[:-1]
    if not Q.exterior.is_ccw: xy = xy[::-1]
    out = []
    for k in range(len(xy)):
        a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = b - a, c - b
        w = math.degrees(math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1 @ u2))
        if w < -20 and np.linalg.norm(u1) >= 3 and np.linalg.norm(u2) >= 3: out.append((b, u1 / np.linalg.norm(u1), u2 / np.linalg.norm(u2)))
    return out

def rechteckig(Q):
    r = Q.minimum_rotated_rectangle; return Q.area / max(r.area, 1e-9)

def zerlege(Q, tiefe=0):
    # Vorbild: SB5-Zusatz L-Blöcke (b): an der Innenecke in zwei Rechtecke zerlegt (beschlossen 16.11., 19:04)
    """L-Form an der einspringenden Ecke an der Verlängerung einer der beiden Kanten teilen; beide Stücke ≥ 20 % und ≥ 150 m²."""
    if tiefe > 3: return [Q]
    best = None
    for ecke, d1, d2 in einspringend(Q):
        for d in (d1, d2):
            n = np.array([-d[1], d[0]]); c = float(n @ ecke)
            A = shapely.union_all(schnitt(Q, n, c)); B = shapely.union_all(schnitt(Q, -n, -c))
            if A.is_empty or B.is_empty or min(A.area, B.area) < max(150, .2 * Q.area): continue
            if len(_teile(A)) > 1 or len(_teile(B)) > 1: continue
            q = rechteckig(A) + rechteckig(B)
            if best is None or q > best[0]: best = (q, A, B)
    if best is None or best[0] <= rechteckig(Q) + .05: return [Q]
    return zerlege(best[1], tiefe + 1) + zerlege(best[2], tiefe + 1)

# ---------------------------------------------------------------- Teilung eines Stücks
def _lokal(seite, c):
    """Straßenstück der Seite an der Stelle c (entlang seite['u']): Richtung und Punkt auf der Straße."""
    u = seite['u']; best = None
    for k in seite['kette']:
        if k['L'] < .5: continue
        k0, k1 = sorted((k['a'] @ u, k['b'] @ u)); d = 0 if k0 <= c <= k1 else min(abs(c - k0), abs(c - k1))
        if best is None or d < best[0]: best = (d, k)
    k = best[1]; den = k['u'] @ u
    pt = k['a'] + k['u'] * ((c - k['a'] @ u) / den) if abs(den) > 1e-6 else (k['a'] + k['b']) / 2
    return k['u'], pt, k

def _verlaengert(seite, um):
    """Linie der Straßenseite, an beiden Enden in Richtung der Endkanten um 'um' verlängert (für die versetzte Rückgrenze der Endgrundstücke)."""
    xy = [np.array(p) for p in seite['linie'].coords]
    a0 = xy[0] - seite['kette'][0]['u'] * um; a1 = xy[-1] + seite['kette'][-1]['u'] * um
    return LineString([a0] + xy + [a1])

def tiefe_an(Q, p, n, seiten_alle, eigen):
    """Tiefe an Punkt p (auf der Front) in Richtung n. Liegt eine andere tragende Seite gegenüber (der Strahl trifft ihre um 30 m verlängerte
    Linie), ist das der Abstand bis zu ihr und 'gegen' wahr – auch wenn der Strahl den Block vorher über eine Querseite verlässt (sonst bekäme
    ein Grundstück an einer Ecke die ganze Tiefe, Probe 16.11., Block 173). Sonst der Abstand bis zum Blockrand."""
    ray = LineString([p + n * .05, p + n * 600]); best = None
    for s in seiten_alle:
        if s is eigen: continue
        L_ = _verlaengert(s, 30.0); h = L_.intersection(ray)
        if h.is_empty: continue
        for g in getattr(h, 'geoms', [h]):
            d = Point(p).distance(g)
            if best is None or d < best: best = d
    if best is not None: return float(best), True
    h = Q.intersection(ray)
    if h.is_empty: return 0.0, False
    seg = min([g for g in getattr(h, 'geoms', [h]) if g.length > 0] or [h], key=lambda g: Point(p).distance(g))
    return float(np.linalg.norm(np.array(seg.coords[-1]) - p)), False

def reihe(R, Q, seite, u_, rng, TR, cap, fremd_ecken=None):
    """Grundstücke einer Reihe in R (Vieleck oder Liste) an ihrer Seite. Gibt Liste dict(P, seite, art) und Reste zurück."""
    # Vorbild: SB5 (N3 rechtwinklig zur eigenen Front, springende Rückgrenze), SB6 (Breiten, auch am Ende)
    G = shapely.union_all(R) if isinstance(R, list) else R
    if G.is_empty: return [], []
    u = seite['u']; a = np.array([p for t in _teile(G) for p in t.exterior.coords]) @ u
    s0, s1 = seite['a'] @ u, seite['b'] @ u; lo, hi = max(a.min(), min(s0, s1)), min(a.max(), max(s0, s1))
    if hi - lo < 1: return [], [G]
    wl = TE.breiten(hi - lo, u_, rng)
    c0 = lo - max(u_['max'] - wl[0], 0); c1 = hi + max(u_['max'] - wl[-1], 0)
    reste = []
    # Was hinter dem Endgrundstück übrig bliebe und kleiner als min × 8 m² ist (Zwickel an einer schrägen Querseite), gehört zum Endgrundstück –
    # sonst ginge es beim Aufräumen als Zipfel an irgendeinen Nachbarn (Probe 16.11., Block 173)
    if a.min() < c0 - .5 and sum(t.area for t in schnitt(G, u, c0)) >= u_['min'] * 8: reste += schnitt(G, u, c0); G = shapely.union_all(schnitt(G, -u, -c0))
    if a.max() > c1 + .5 and sum(t.area for t in schnitt(G, -u, -c1)) >= u_['min'] * 8: reste += schnitt(G, -u, -c1); G = shapely.union_all(schnitt(G, u, c1))
    # Schnitte: rechtwinklig zur Straße an der Stelle (N3), die Richtung der Straße über ± eine übliche Breite gemittelt (an engen Bögen
    # stünden die Grenzen sonst so schief zueinander, dass sie sich im Grundstück kreuzen – Keil, Bild 4 von 18:05). Kreuzen sich zwei
    # benachbarte Schnitte trotzdem vor der größten Tiefe, bekommen beide die mittlere Richtung (Reutershagen: fächerförmig, nie gekreuzt).
    pos = [lo + s for s in np.cumsum(wl)[:-1]]
    sch = []
    for c in pos:
        _, pt, _ = _lokal(seite, c); _, p1, _ = _lokal(seite, c - u_['ziel']); _, p2, _ = _lokal(seite, c + u_['ziel'])
        d = p2 - p1; d = d / (np.linalg.norm(d) or 1)
        if d @ u < 0: d = -d
        sch.append([d, pt])
    reichweite = (cap or 200.0) + 10
    for _ in range(6):
        ok = True
        for i in range(len(sch) - 1):
            (d1, p1), (d2, p2) = sch[i], sch[i + 1]
            A_ = np.array([[-d1[1], d2[1]], [d1[0], -d2[0]]])          # p1 + s·n1 = p2 + t·n2, n = Normale der Straße (Richtung des Schnitts)
            if abs(np.linalg.det(A_)) < 1e-9: continue
            st = np.linalg.solve(A_, p2 - p1)
            if 0 < st[0] < reichweite or 0 < -st[0] < reichweite:
                q = p1 + st[0] * np.array([-d1[1], d1[0]])
                if G.distance(Point(q)) < 1.0:
                    m = d1 + d2; m = m / np.linalg.norm(m); sch[i][0] = m; sch[i + 1][0] = m; ok = False
        if ok: break
    # Schnitte an Ecken einer schon geteilten Gegenseite ausrichten (springende Rückgrenze): liegt eine Ecke der fremden Rückgrenze näher als
    # 2,5 m am Schnitt, läuft der Schnitt durch diese Ecke – sonst entstünde ein Stück unter 2 m (P10)
    # Gegen Stufen unter 2 m an der springenden Rückgrenze: trifft ein Schnitt die schon geteilte Gegenseite näher als 2,1 m neben einer ihrer
    # Ecken, wird er (gleiche Richtung) so weit verschoben, dass die Ecke 2,1 m daneben liegt – die Breite ändert sich um höchstens 2,1 m (SB6 ± 30 %)
    if fremd_ecken is not None and len(fremd_ecken):
        for k_, (d, pt) in enumerate(sch):
            nn = np.array([-d[1], d[0]]); tief_ = (fremd_ecken - pt) @ nn
            nahe = [float(x) for x in (fremd_ecken @ d - d @ pt)[np.abs(tief_) < reichweite]]
            for _ in range(3):
                schlecht_ = [x for x in nahe if abs(x) < 2.1]
                if not schlecht_: break
                x = min(schlecht_, key=abs); t_ = min((x - 2.1, x + 2.1), key=abs)
                pt = pt + d * t_; nahe = [y - t_ for y in nahe]
            sch[k_][1] = pt
    streifen = []; rest = G
    for d, pt in sch:
        A = shapely.union_all(schnitt(rest, d, d @ pt)); streifen.append(A); rest = shapely.union_all(schnitt(rest, -d, -(d @ pt)))
    streifen.append(rest)
    # Tiefe je Streifen: Hälfte (Gegenseite trägt eine Reihe) oder ganz, im Blockrand höchstens cap; Sprung erst ab SPRUNG
    mitten = [lo + sum(wl[:i]) + wl[i] / 2 for i in range(len(wl))]
    tiefen = []
    for c in mitten:
        ul, pt, k = _lokal(seite, c); n = k['n']; D, gegen = tiefe_an(Q, pt, n, TR, seite)
        d = D / 2 if gegen else D
        if cap is not None: d = min(d, cap)
        tiefen.append(d)
    t_q = []; cur = None
    for d in tiefen:
        if cur is None or d > cur + 1e-6 or d <= cur - 2 * SPRUNG: cur = d + SPRUNG
        t_q.append(cur if cap is None else min(cur, cap))
    linie = _verlaengert(seite, u_['max'] + 5)
    out = []
    for A, d in zip(streifen, t_q):
        if A.is_empty: continue
        band = linie.buffer(d, cap_style='flat', join_style='mitre')
        vorn = A.intersection(band); hinten = A.difference(band)
        vt = [t for t in _teile(vorn) if t.area > .5]
        if vt:
            # nur das Stück an der eigenen Front; andere Stücke (hinter einem Hals) sind Rest
            haupt = max(vt, key=lambda t: t.exterior.distance(seite['linie']) * -1e6 + t.area)
            out.append(dict(P=haupt, seite=seite, art='reihe', tiefe=d)); reste += [t for t in vt if t is not haupt]
        reste += [t for t in _teile(hinten) if t.area > .05]
    return out, reste

def teile_stueck(Q, u_, rng, ZB):
    # Vorbild: SB5 (Reihen, Kopfzone N4, springende Rückgrenze, 35 m), SB6
    S = [e for e in seiten(kanten(Q, ZB)) if e['L'] >= 3]
    if not S: return [], [Q]
    front = max(S, key=lambda e: e['L']); u = front['u']; rest = Q; teile_ = []; reste = []; blockrand = u_['code'] in TE.BLOCKRAND; kopf_ids = set(); kopf_info = []
    if blockrand:
        for e in S:
            if abs(e['u'] @ u) < math.cos(math.radians(45)) and e['L'] >= TE.KOPF_AB and e['L'] < front['L']:
                KT = TE.KOPF_TIEFE_JE.get(u_['code'], TE.KOPF_TIEFE); c0 = e['n'] @ e['a']
                Z = shapely.union_all(schnitt(rest, e['n'], c0 + KT)); rest = shapely.union_all(schnitt(rest, -e['n'], -(c0 + KT)))
                if Z.is_empty: continue
                kopf_ids.add(id(e))
                a = np.array([p for t in _teile(Z) for p in t.exterior.coords]) @ e['u']; amin, amax = a.min(), a.max(); mitte = (amax - KT) - (amin + KT)
                wl = [KT] + (TE.breiten(mitte, u_, rng) if mitte >= u_['min'] else []) + [amax - amin - KT - (mitte if mitte >= u_['min'] else 0)]
                if mitte < u_['min']: wl = [(amax - amin) / 2] * 2
                r_ = Z; kz = []
                for s in np.cumsum(wl)[:-1]:
                    # Schnitt rechtwinklig zur Querstraße an der Stelle (N3, wie die Reihen; vorher zur Sehne der Seite – an leicht gebogenen
                    # Querstraßen bis 10° schief, P4)
                    c = amin + s; _, pt, _ = _lokal(e, c); _, q1, _ = _lokal(e, c - u_['ziel'] / 2); _, q2, _ = _lokal(e, c + u_['ziel'] / 2)
                    d = q2 - q1; d = d / (np.linalg.norm(d) or 1); d = d if d @ e['u'] >= 0 else -d
                    A = shapely.union_all(schnitt(r_, d, d @ pt))
                    if not A.is_empty: kz.append(dict(P=A, seite=e, art='kopf'))
                    r_ = shapely.union_all(schnitt(r_, -d, -(d @ pt)))
                if not r_.is_empty: kz.append(dict(P=r_, seite=e, art='kopf'))
                teile_ += kz; kopf_info.append((e, c0 + KT, kz))
    if rest.is_empty: return teile_, reste
    # Tragende Seiten: jede Straßenseite ab 24 m bzw. 2 × min, die keine Kopfzone hat (SB5-Zusatz (a), beschlossen 16.11., 19:04: „Jede Straßenseite
    # eines Blocks bekommt Grundstücke rechtwinklig zu ihr“) – auch schräge Seiten dreieckiger Blöcke; die längste zuerst
    TR = sorted([e for e in S if e['L'] >= max(24.0, 2 * u_['min']) and rest.distance(e['linie']) < 1.0 and id(e) not in kopf_ids],
                key=lambda e: -e['L']) or [front]
    def runde(cap):
        frei = rest; out = []; rr = []
        for e in TR:
            # Bereich der Seite: nur dort, wo sie liegt (Länge ± max), wie Fassung 4
            lo_ = e['a'] @ e['u'] - u_['max']; hi_ = e['b'] @ e['u'] + u_['max']
            lo_, hi_ = min(lo_, hi_), max(lo_, hi_)
            bereich = shapely.union_all([t for t in _teile(frei.intersection(halb(e['u'], hi_)).intersection(halb(-e['u'], -lo_)))])
            if bereich.is_empty: continue
            vergeben = rest.difference(frei)
            fe = np.array([q for t in _teile(vergeben) for q in t.exterior.coords[:-1] if Q.exterior.distance(Point(q)) > 1.0]) if not vergeben.is_empty else np.zeros((0, 2))
            p_, r_ = reihe(bereich, rest, e, u_, rng, TR, cap, fe)
            out += p_; frei = frei.difference(shapely.union_all([g['P'] for g in p_])) if p_ else frei
        rr = [t for t in _teile(frei) if t.area > .05]
        return out, rr
    cap = TIEFE_MAX if blockrand else None
    zustand = rng.bit_generator.state
    p_, r_ = runde(cap)
    if cap is not None and r_ and sum(t.area for t in r_) < 2 * UEBLICH[u_['code']]:
        rng.bit_generator.state = zustand; p_, r_ = runde(None)        # kleiner Rest: die Reihen reichen bis zur Mitte (Entscheidung 22:17)
    # Eckgrundstück an der Kopfzone (N4 mit N3): Die Kopflinie läuft parallel zur Querstraße und träfe die lange Straße an einem schiefen Block
    # schräg – die Seitengrenze zwischen Eckgrundstück und erstem Reihengrundstück stünde dann nicht rechtwinklig zur eigenen Front (Bild 3 von
    # 18:05, „Zickzack an schiefen Ecken“). Diese eine Grenze wird rechtwinklig zur langen Straße gestellt, durch den Punkt, an dem die Kopflinie
    # die Straße trifft; Eckgrundstück und Reihengrundstück tauschen das Dreieck dazwischen.
    for e, ck, kz in kopf_info:
        kl = LineString([e['a'] + e['n'] * (ck - e['n'] @ e['a']) - e['u'] * 500, e['a'] + e['n'] * (ck - e['n'] @ e['a']) + e['u'] * 500])
        for f in TR:
            h = kl.intersection(_verlaengert(f, 5.0))
            if h.is_empty or h.geom_type != 'Point': continue
            P_ = np.array(h.coords[0]); Pp = Point(P_)
            K = min(kz, key=lambda g: g['P'].distance(Pp)) if kz else None
            R = [g for g in p_ if g['seite'] is f and g['P'].distance(Pp) < 1.0]
            if K is None or K['P'].distance(Pp) > 1.0 or not R: continue
            R = max(R, key=lambda g: gemeinsam(g['P'], K['P']))
            if gemeinsam(R['P'], K['P']) < 1.0: continue
            c = f['u'] @ P_; _, q1, _ = _lokal(f, c - u_['ziel'] / 2); _, q2, _ = _lokal(f, c + u_['ziel'] / 2)
            d = q2 - q1; d = d / (np.linalg.norm(d) or 1)
            U2 = K['P'].union(R['P']); A = shapely.union_all(schnitt(U2, d, d @ P_)); B = shapely.union_all(schnitt(U2, -d, -(d @ P_)))
            if A.geom_type != 'Polygon' or B.geom_type != 'Polygon' or min(A.area, B.area) < .3 * min(K['P'].area, R['P'].area): continue
            if A.intersection(K['P']).area < B.intersection(K['P']).area: A, B = B, A
            K['P'], R['P'] = A, B
    return teile_ + p_, reste + r_

# ---------------------------------------------------------------- Aufräumen
def _ecken(P):
    """Ecken (Winkel, Punkt) der konvexen Hülle wie Prüfung F13: fast gerade über 160° entfallen, Kanten unter 1,5 m werden ein Punkt."""
    pts = [np.array(q) for q in np.array(P.convex_hull.exterior.coords)[:-1]] if P.convex_hull.geom_type == 'Polygon' else []
    if len(pts) < 3: return []
    def w(a, b, c):
        u1, u2 = a - b, c - b; return math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1)))
    ch = True
    while ch and len(pts) > 3:
        ch = False
        for k in range(len(pts)):
            if w(pts[k - 1], pts[k], pts[(k + 1) % len(pts)]) > 160: pts.pop(k); ch = True; break
        if ch: continue
        kl = [np.linalg.norm(pts[(k + 1) % len(pts)] - pts[k]) for k in range(len(pts))]; k = int(np.argmin(kl))
        if kl[k] < 1.5: pts[k] = (pts[k] + pts[(k + 1) % len(pts)]) / 2; pts.pop((k + 1) % len(pts)); ch = True
    return [(w(pts[k - 1], pts[k], pts[(k + 1) % len(pts)]), pts[k]) for k in range(len(pts))]

def _innen_spitz(P, bl_ecken):
    """Innenwinkel unter 30° am Vieleck selbst (wie P10), die nicht an einer spitzen Blockecke liegen."""
    out = []
    for t in _teile(P):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
            if l < 1e-9: continue
            w = math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1)))
            if w < 30 and not any(np.linalg.norm(b - q) < 6 for q in bl_ecken): out.append(b)
    return out

def keil(P, bhull, bl_ecken):
    # Vorbild: SB5 (Dreiecke und spitze Keile nur an einer spitzen Blockecke)
    ek = _ecken(P)
    if not ek: return False
    erlaubt = lambda w, b: any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in bhull)
    if len(ek) == 3 and not any(erlaubt(w, b) for w, b in ek if w < 60): return True
    return any(w < 30 and not erlaubt(w, b) for w, b in ek)

def gemeinsam(A, B):
    return A.boundary.intersection(B.buffer(.05)).length

def front_laenge(P, ZB):
    return P.boundary.intersection(ZB).length

def aufraeumen(Pblock, U, reste, u_, ZB, rng):
    # Vorbild: SB5 (Keile nur an spitzer Blockecke; Rest groß = Hof, Hamburg Neustadt Kohlhöfen; klein → Nachbar), SB6 (Front ≥ min), SB13 (Gang 6 m)
    bhull = _ecken(Pblock)
    bl_ecken = []
    for t in _teile(Pblock):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
            if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 60: bl_ecken.append(b)
    U = [dict(g) for g in U] + [dict(P=r, seite=None, art='rest') for r in reste if r.area > .5]
    # Reste, die aneinander liegen, zusammenfassen
    ch = True
    while ch:
        ch = False; R_ = [g for g in U if g['art'] == 'rest']
        for i, g in enumerate(R_):
            for h in R_[i + 1:]:
                if gemeinsam(g['P'], h['P']) >= 1.0: g['P'] = g['P'].union(h['P']); U.remove(h); ch = True; break
            if ch: break
    gross = 2 * UEBLICH.get(u_['code'], 1e9)
    for g in U:
        if g['art'] == 'rest' and g['P'].area >= gross: g['art'] = 'hof'
    def schlecht(g):
        if g['art'] == 'rest': return True
        if g['art'] not in ('reihe', 'kopf'): return False
        return g['P'].area < u_['min'] * 8 or front_laenge(g['P'], ZB) < u_['min'] - .5 or keil(g['P'], bhull, bl_ecken)
    fest = set()
    for _ in range(500):
        B = sorted([g for g in U if id(g) not in fest and schlecht(g)], key=lambda g: g['P'].area)
        if not B: break
        g = B[0]; best = None
        for h in U:
            if h is g: continue
            l = gemeinsam(g['P'], h['P'])
            if l > .5 and (best is None or (h['art'] != 'rest', l) > best[0]): best = ((h['art'] != 'rest', l), h)
        if best is None: fest.add(id(g)); continue
        h = best[1]; neu = shapely.union_all([h['P'], g['P']]).buffer(0)
        if os.environ.get('GT_DEBUG'): print('merge', g['art'], round(g['P'].area), 'front', round(front_laenge(g['P'], ZB), 1), 'keil', keil(g['P'], bhull, bl_ecken), [round(w) for w, _ in _ecken(g['P'])], [(round(q[0],2),round(q[1],2)) for q in _innen_spitz(g['P'], bl_ecken)][:3], list(g['P'].exterior.coords)[:8] if g['P'].area < 100 else '', '→', round(h['P'].area))
        if neu.geom_type != 'Polygon': neu = neu.buffer(.01, join_style='mitre').buffer(-.01, join_style='mitre')
        h['P'] = neu; U.remove(g)
    # Gang für Höfe ohne Straße: 6 m vom breitesten Nachbarn an der Straße, der danach noch min breit ist
    for g in [g for g in U if g['art'] == 'hof' and front_laenge(g['P'], ZB) < GANG - .5]:
        kand = sorted([h for h in U if h['art'] in ('reihe', 'kopf') and h['seite'] is not None and gemeinsam(g['P'], h['P']) > 1], key=lambda h: -front_laenge(h['P'], ZB))
        for h in kand:
            u = h['seite']['u']; xs = np.array(h['P'].exterior.coords) @ u
            for st in (shapely.union_all(schnitt(h['P'], u, xs.min() + GANG)), shapely.union_all(schnitt(h['P'], -u, -(xs.max() - GANG)))):
                re_ = h['P'].difference(st)
                if st.is_empty or re_.is_empty or re_.geom_type != 'Polygon' or st.geom_type != 'Polygon': continue
                if gemeinsam(st, g['P']) > 1 and front_laenge(st, ZB) >= GANG - 1 and front_laenge(re_, ZB) >= u_['min'] - .5:
                    h['P'] = re_; g['P'] = g['P'].union(st); g['gang'] = True; break
            if g.get('gang'): break
    for g in U:
        if g['art'] == 'rest': g['art'] = 'reihe'          # ohne Nachbarn bleibt er stehen; die Messung zählt es
    return U

# ---------------------------------------------------------------- Block, Stadt
def teile_block(Pb, u_, ZB, seed):
    rng = np.random.default_rng(seed % (2 ** 32))
    if u_.get('teilung') != 'front': return [dict(P=Pb, seite=None, art='ganz')]
    teile_ = []; reste = []
    for Q0 in _teile(Pb):
        for Q in zerlege(Q0):
            t_, r_ = teile_stueck(Q, u_, rng, ZB); teile_ += t_; reste += r_
    U = aufraeumen(Pb, teile_, reste, u_, ZB, rng)
    # Lückenlos (P2): was zwischen den Teilen fehlt (Rundung), geht an den Nachbarn mit der längsten Grenze
    fehlt = [t for t in _teile(Pb.difference(shapely.union_all([g['P'] for g in U]))) if t.area > 1e-4]
    for t in fehlt:
        h = max(U, key=lambda g: gemeinsam(t, g['P'])); h['P'] = h['P'].union(t)
    if os.environ.get('GT_DEBUG'): print('nach fehlt', round(Pb.difference(shapely.union_all([g['P'] for g in U])).area, 4), [round(t.area, 4) for t in fehlt])
    for g in U: g['P'] = shapely.union_all(_teile(g['P'].intersection(Pb)))
    U = [g for g in U if not g['P'].is_empty]
    if os.environ.get('GT_DEBUG'): print('nach schnitt', round(Pb.difference(shapely.union_all([g['P'] for g in U])).area, 4))
    # Splitter weg (SB5: keine Keile; P10): was an einem Grundstück schmaler als DUENN ist (Zipfel zwischen zwei Reihen, deren Grenzen sich
    # spitz treffen), geht an den Nachbarn mit der längsten gemeinsamen Grenze – wie die Keile im Aufräumen, nur für Teile eines Grundstücks
    for _ in range(2 if DUENN > 0 else 0):
        for g in U:
            Q = g['P'].buffer(-DUENN / 2, join_style='mitre').buffer(DUENN / 2, join_style='mitre').intersection(g['P'])
            for t in _teile(g['P'].difference(Q)):
                if t.area < .01: continue
                kand = [(gemeinsam(t, h['P']), h) for h in U if h is not g]
                l, h = max(kand, key=lambda x: x[0]) if kand else (0, None)
                if h is None or l < .3: continue
                g['P'] = shapely.union_all(_teile(g['P'].difference(t))); h['P'] = shapely.union_all(_teile(h['P'].union(t)))
    U = [g for g in U if not g['P'].is_empty]
    # Kleinstformen weg (SB12 – Linien wie gezeichnet, nicht aus Rechenresten): gemeinsame Kanten gemeinsam vereinfacht (Abweichung höchstens
    # VEREINFACHT), der Blockrand bleibt genau; so verschwinden Zwischenpunkte aus Schnitten und versetzten Kurven, ohne Lücken zwischen Nachbarn
    if len(U) > 1:
        neu = shapely.coverage_simplify([shapely.set_precision(g['P'], .001) for g in U], VEREINFACHT, simplify_boundary=False)
        for g, q in zip(U, neu): g['P'] = shapely.union_all(_teile(shapely.make_valid(q)))
        for g in U:                                              # abgetrennte Kleinstteile (unter 1 m²) an den Nachbarn mit der längsten Grenze
            t = _teile(g['P'])
            if len(t) < 2: continue
            gross_ = max(t, key=lambda x: x.area)
            for x in t:
                if x is gross_ or x.area >= 1.0: continue
                kand = [(gemeinsam(x, h['P']), h) for h in U if h is not g]
                l, h = max(kand, key=lambda z: z[0]) if kand else (0, None)
                if h is not None and l > 0: h['P'] = shapely.union_all(_teile(h['P'].union(x))); g['P'] = shapely.union_all(_teile(g['P'].difference(x)))
    return U or [dict(P=Pb, seite=None, art='ganz')]

def linien(U, Pb):
    """Gemeinsame Kanten der Grundstücke (SB12): Ränder ohne den Blockrand."""
    rand = Pb.boundary.buffer(.05)
    # auf 5 cm gerastert: fast deckungsgleiche Ränder zweier Nachbarn (Abweichung um 1 cm) werden eine Linie, nicht zwei übereinander
    L = shapely.set_precision(shapely.union_all([g['P'].boundary for g in U]), .05).difference(rand)
    L = shapely.ops.linemerge(L) if not L.is_empty and L.geom_type != 'LineString' else L
    out = []
    for l in ([L] if L.geom_type == 'LineString' else list(getattr(L, 'geoms', []))):
        c = list(l.coords)
        out += [[round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2)] for a, b in zip(c, c[1:]) if math.hypot(b[0] - a[0], b[1] - a[1]) > .05]
    return out

def baue(K, D, nur=None):
    NZ = {u['code']: u for u in K['nutzungen']}; Z, S = zugang(K, D); ZB = Z.buffer(AN); shapely.prepare(ZB)
    gs = []; li = []; gid = 1
    for b in D['bloecke']:
        Pb = vv(b['p'])
        if nur is not None and not any(Pb.distance(Point(x, y)) < PROBE_R for x, y in nur): continue
        if b.get('platz'): continue                                       # Plätze sind kein Bauland (Zugang für die Nachbarn)
        u_ = dict(NZ.get(b['nutzung'], dict(teilung='ganz', min=0, ziel=0, max=0)), code=b['nutzung'])
        c = Pb.representative_point(); U = teile_block(Pb, u_, ZB, int(abs(c.x * 7 + c.y * 13)))
        for g in U:
            gs.append(dict(id=gid, block=b['id'], nutzung=b['nutzung'], art=g['art'], p=_vl(g['P']), **({'gang': True} if g.get('gang') else {}))); gid += 1
        li += linien(U, Pb)
    return gs, li

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]
    K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
    aus = a[a.index('--aus') + 1] if '--aus' in a else ('art/karte3/geo/stand-l2-probe.json' if '--probe' in a else 'art/karte3/geo/stand-l2.json')
    gs, li = baue(K, D, list(PROBE.values()) if '--probe' in a else None)
    D['grundstuecke'] = gs; D['linien'] = li
    if '--probe' in a: D['probe'] = dict(stellen=PROBE, r=PROBE_R)
    json.dump(D, open(aus, 'w'), separators=(',', ':'))
    print(json.dumps(dict(grundstuecke=len(gs), linien=len(li), hoefe=sum(g['art'] == 'hof' for g in gs), gaenge=sum(bool(g.get('gang')) for g in gs), aus=aus)))
