# Vorbild: SB5, SB6, SB12, SB13, SB15, SB16 – Karte 3 als Geometrie, Lieferung L2: Teilung der genauen Blöcke (bauzettel-karte3-geometrie.md, Teil 3).
# Fassung 2 (16.11.2026, Auftrag 2026-11-16-2158, „Lets go“ = Okay zu SB16): neu gebaut nach SB16 „Ordnung vor Dichte“ statt die erste Probe zu flicken
# (Drei-Flicken-Grenze; zweiter Prüfer L2 20:56: nicht baureif). Die erste Fassung liegt im Verlauf (Commit 8ec33e3).
"""Teilt die Blöcke aus stand-l1.json in Grundstücke. Nur Vielecke (shapely), kein Feld wird gelesen.

Regeln (SB5 mit den Entscheidungen 15.11. 22:17, 22:24, 16.11. 19:04, 21:14; SB16 beschlossen 21:58):
  1. Fronten: Blockkanten am Straßenraum mit Zugang (alle Straßen außer der Schnellstraße, S2) oder an einem Platz (Häuser am Markt).
  2. L-Blöcke (SB5-Zusatz b, 16.11., 19:04): an der einspringenden Ecke in zwei Stücke zerlegt; jedes Stück für sich.
  3. Straßenseiten: Frontkanten mit Knick unter 25° bilden eine Seite. Längsseiten = Seiten unter 45° zur längsten Seite ab 24 m bzw. 2 × min
     (SB5-Zusatz a). Kopfseiten (nur Blockrand 30–32, N4) = Querseiten ab 55 m, kürzer als die längste Seite. Kürzere Querseiten tragen keine
     eigene Reihe: die Endgrundstücke der Längsreihen reichen bis an sie (Eckgrundstücke an zwei Straßen; N4 „darunter nur die Ecken“).
  4. Tiefe (SB5, 35 m im Blockrand 30–33 immer, Entscheidung 21:14): Die längste Längsseite misst mit Strahlen rechtwinklig zur Front die Blocktiefe H.
     Liegt gegenüber eine andere Längsseite, nimmt sie H/2 + 5 m (Sprung der Rückgrenze rund 10 m wie in Hamburg, 33–35 gegen 22–25 m; nur Blockrand
     30–32), höchstens 35 m und höchstens H − 12 m (die Gegenseite behält eine Reihe von mindestens 12 m, Haustiefe A23); unter 24 m geht ein Grundstück
     durch. Im Blockrand springt die Rückgrenze nur in ganzen Stufen von 10 m (35, 25, 15 m), sonst ist sie gerade (SB16 a): kein Sprung unter 10 m.
     Ohne Gegenseite: ganze Tiefe, höchstens 35 m. Gewerbe, Hafen, Speicher ohne 35 m (F1 22:24), Siedlung 33 mit 35 m, ohne Sprung.
     Die Gegenseite füllt bis zur Rückgrenze der ersten Reihe, höchstens 35 m. Was dahinter bleibt, ist mindestens 12 m tief (sonst nimmt die Reihe
     die nächste kleinere Stufe) und wird **ein** Hof-Grundstück (SB16 b, Hamburg Kohlhöfen).
  5. Eckgrundstück (SB16 b): wo zwei Reihen an einer Blockecke zusammentreffen (Längsreihe und Kopfreihe, oder zwei Längsreihen), **ein** Grundstück
     bis zur Tiefe beider Reihen: Ecke, Fußpunkt auf der einen Front, Schnittpunkt der beiden Rückgrenzen, Fußpunkt auf der anderen Front – beide
     Seitengrenzen rechtwinklig zur eigenen Straße (N3). Spitze Ecken (unter 30°) und fast gerade (über 150°) bekommen keins.
  6. Reihen: Breiten nach SB6 (± 30 %, N2); jede Seitengrenze rechtwinklig zum Straßenstück, an dem sie beginnt (N3; keine gemittelte Richtung).
     Kreuzen sich zwei Seitengrenzen vor der Rückgrenze (enge Bögen), entfällt eine – das Grundstück wird breiter statt keilförmig (SB16 b).
     Springt die Rückgrenze der ersten Reihe, setzt die Gegenseite eine Seitengrenze genau an den Sprung (keine Kerbe, SB16 a).
  7. Zusammenlegen statt flicken (SB16 b, c): Stücke ohne Front, Keile (außer an spitzer Blockecke), Grundstücke unter min × 8 m² oder mit Front
     unter min gehen an den Nachbarn, mit dem die einfachste Form entsteht (größte Rechteckigkeit); zusammengelegte bis 2 × max breit (art „zus“).
     Rest ab zwei üblichen Grundstücken → Hof-Grundstück mit Gang von 6 m (SB13, Antwort F2 22:24).
  8. Linien = gemeinsame Kanten der Grundstücke (SB12); Grundstücke sind Teilstücke des Blocks (lückenlos, ohne Überlappung).
Eigene Zahlen ohne eigenes Vorbild (zum Okay mit der Probe): Mindesttiefe einer Reihe und eines Hofs 12 m (aus A23, Haus 12–16 m); Stufen 35/25/15 m
(aus „Sprung rund 10 m“); Eckgrundstück nur zwischen 30° und 150°.
Aufruf: python3 tools/karte3/geo_teilung.py [--probe] [--aus <datei>]   (--probe: nur die Blöcke an den sechs Probestellen)"""
import os, sys, json, math
import numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, LineString, Point
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import teilung as TE

TIEFE_MAX = 35.0     # Vorbild: SB5 (15.11., 22:17; 16.11., 21:14 „35m grenze sollte immer gelten“) – Hamburg, Karolinenviertel 22–35 m
MIT_TIEFE_MAX = {30, 31, 32, 33}    # Blockrand und Siedlung (Prüfung P5); nicht Gewerbe, Hafen, Speicher (F1, 15.11., 22:24)
SPRUNG = 10.0        # Vorbild: SB5 (16.11., 21:14 „Ja“ zum Hamburger Maß): Karolinenviertel 33–35 gegen 22–25 m
MIT_SPRUNG = {30, 31, 32}           # Blockrand (Hamburg ist Gründerzeit-Blockrand); Siedlung 33 ohne Vorbild für einen Sprung
STUFEN = (35.0, 25.0, 15.0)         # Vorbild: SB16 a (Rückgrenze gerade) mit SB5 (Sprung rund 10 m): nur ganze Stufen
REIHE_MIN = 12.0     # Vorbild: kartenregeln A23 (Häuser 12–16 m tief) – eine Reihe ist mindestens so tief wie ein Haus; eigene Wahl
HOF_MIN = 12.0       # eigene Wahl: ein Hof hinter den Reihen ist mindestens so tief wie eine Reihe (sonst ein Streifen, SB16 a)
GANG = 6.0           # Vorbild: SB13 – Hamburg, Gänge 6–8 m (Antwort F2, 15.11., 22:24)
LANG_AB = 24.0       # Vorbild: SB5-Zusatz (a) wie Fassung 1 (Seite mit Reihe ab 24 m bzw. 2 × min)
ECK_WINKEL = (30.0, 150.0)          # Eckgrundstück nur, wenn die Ecke so viel Platz lässt (sonst Keil oder fast gerade); eigene Wahl
UEBLICH = {30: 135.0, 31: 423.0, 32: 360.0, 33: 436.5, 36: 2664.0, 37: 4338.0, 38: 1377.0}   # Median der Karte (Auftrag 15.11., 2224)
AN = 0.3             # Kante an der Front: höchstens 0,3 m neben dem Raum mit Zugang (L1: Blöcke enden genau daran)
KNICK = 25.0         # Seiten: Knick unter 25° gehört zur selben Seite (wie geometrie.seiten)
PROBE = {'ostvorstadt': (1716, 1359), 'befund1': (1326, 1515), 'gassen': (888, 1677), 'bahnhof': (1086, 1134), 'wendekreis': (1850, 683), 'rathaus': (1160, 1650)}
PROBE_R = 110.0
BIG = 5000.0
VEREINFACHT = 0.3    # m – Zacken unter einem halben Meter aus Schnitten verschwinden (gemeinsam vereinfacht, Blockrand bleibt genau); eigene Wahl
DBG = bool(os.environ.get('GT_DEBUG'))
REST_TEILEN = os.environ.get('GT_REST_TEILEN', '1') == '1'   # Schalter nur für den Vergleich in der Probe (Auftrag 2026-11-17-0225)

def _teile(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [t for x in getattr(g, 'geoms', []) for t in _teile(x)]

def _ohne_dorn(t):
    """Dornen ohne Fläche aus einem Vieleck (Hin und Zurück auf derselben Linie, Winkel unter 1°) – Rechenreste der Schnitte (Probe 16.11., Block 46)."""
    def ring(c):
        xy = [np.array(q) for q in c.coords[:-1]]; ch = True
        while ch and len(xy) > 3:
            ch = False
            for k in range(len(xy)):
                a, b, c_ = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c_ - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
                if l < 1e-12 or math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 1.0: xy.pop(k); ch = True; break
        return xy
    a = ring(t.exterior)
    if len(a) < 3: return Polygon()
    q = shapely.make_valid(Polygon(a, [r for r in (ring(i) for i in t.interiors) if len(r) >= 3]))
    return shapely.union_all([x for x in _teile(q) if x.area > .01]) if not q.is_empty else q

def _poly(g):
    t = [_ohne_dorn(x) for x in _teile(g) if x.area > .01]
    t = [x for y in t for x in _teile(y) if x.area > .01]
    return shapely.union_all(t) if t else Polygon()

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
        if not out or q != out[-1]: out.append(q)
    return out

def _vl(g): return [[_ring(t.exterior)] + [_ring(i) for i in t.interiors] for t in _teile(g)]

# ---------------------------------------------------------------- Fronten (wie Fassung 1)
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
    """Kanten des Außenrings (gegen den Uhrzeigersinn, n zeigt ins Innere); teils an der Front liegende Kanten an der Grenze geteilt."""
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
            if Lt > 1e-6: E.append(dict(a=pa, b=pb, L=Lt, u=u, n=np.array([-u[1], u[0]]), strasse=bool(st[g0])))
    # Kanten unter 1 m: Straße nur, wenn beide Nachbarn Straße sind (Rundungspunkte zerschnitten sonst eine gerade Straßenseite; Probe 16.11., Block 277)
    st0 = [e['strasse'] for e in E]
    for k, e in enumerate(E):
        if e['L'] < 1.0: e['strasse'] = bool(st0[k - 1] and st0[(k + 1) % len(E)])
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

# ---------------------------------------------------------------- L-Blöcke (wie Fassung 1)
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

# ---------------------------------------------------------------- Hilfen an einer Seite
def _lokal(seite, c):
    """Straßenstück der Seite an der Stelle c (entlang seite['u']): Stück und Punkt auf der Straße."""
    u = seite['u']; best = None
    for k in seite['kette']:
        if k['L'] < 2.0 and any(x['L'] >= 2.0 for x in seite['kette']): continue
        k0, k1 = sorted((k['a'] @ u, k['b'] @ u)); d = 0 if k0 <= c <= k1 else min(abs(c - k0), abs(c - k1))
        if best is None or d < best[0]: best = (d, k)
    k = best[1] if best else seite['kette'][0]; den = k['u'] @ u
    pt = k['a'] + k['u'] * ((c - k['a'] @ u) / den) if abs(den) > 1e-6 else (k['a'] + k['b']) / 2
    return k, pt

def _endkante(seite, ende):
    """Erste (ende 0) bzw. letzte (ende −1) Kante der Seite ab 2 m: Rundungskanten unter 1 m haben eine zufällige Richtung (Probe 16.11., Block 277)."""
    k = seite['kette'] if ende == 0 else seite['kette'][::-1]
    return next((x for x in k if x['L'] >= 2.0), max(k, key=lambda x: x['L']))

def _tangente(L, p):
    """Richtung der Linie L im Punkt p (Stück, auf dem p liegt)."""
    xy = np.array(L.coords); best = None
    for a, b in zip(xy[:-1], xy[1:]):
        d = LineString([a, b]).distance(Point(p))
        if np.linalg.norm(b - a) > 1e-6 and (best is None or d < best[0]): best = (d, (b - a) / np.linalg.norm(b - a))
    return best[1]

def _verlaengert(seite, um):
    """Linie der Straßenseite, an beiden Enden in Richtung der Endkanten um 'um' verlängert."""
    xy = [np.array(p) for p in seite['linie'].coords]
    a0 = xy[0] - _endkante(seite, 0)['u'] * um; a1 = xy[-1] + _endkante(seite, -1)['u'] * um
    return LineString([a0] + xy + [a1])

def band(seite, d):
    """Fläche bis zur Tiefe d hinter der Front, parallel zur Front (links der Seite = im Block)."""
    # beidseitig: der einseitige Puffer von GEOS verliert an Versätzen der Straßenkante (1 m) einen Streifen an der Linie (Probe 16.11., Block 277);
    # die Straßenseite fällt beim Schnitt mit dem Block weg
    return _verlaengert(seite, 60.0).buffer(d, cap_style='flat', join_style='mitre')

def strahl(Q, p, n, laenge=600.0):
    """Erster Abschnitt eines Strahls von p in Richtung n im Block: Länge und Endpunkt."""
    h = Q.intersection(LineString([p + n * .05, p + n * laenge]))
    teile = [g for g in getattr(h, 'geoms', [h]) if not g.is_empty and g.length > 0]
    if not teile: return 0.0, p
    seg = min(teile, key=lambda g: Point(p).distance(g)); e = np.array(seg.coords[-1]); s0 = np.array(seg.coords[0])
    if np.linalg.norm(e - p) < np.linalg.norm(s0 - p): e = s0
    return float(np.linalg.norm(e - p)), e

def stufe(d, mit_sprung):
    """Rückgrenze nur in ganzen Stufen (SB16 a mit SB5 „Sprung rund 10 m“); unter der kleinsten Stufe bleibt die Tiefe selbst."""
    if not mit_sprung: return d
    for s in STUFEN:
        if d >= s - .01: return s
    return d

def regelmaessig(Q, u_, ZB):
    # Vorbild: SB16 b mit der Präzisierung 16.11., 22:53 („Ring oder ein Grundstück nur bei messbar zu kleinen oder schiefen Blöcken“): ein Stück ist
    # regelmäßig, wenn die Strahlen der längsten Seite (rechtwinklig, 15–85 % der Länge, je Meter) zu mindestens der Hälfte eine andere Längsseite treffen
    # (gleiches Maß wie die dritte Probe, Commit ca1e001; Schwellen 15–85 %, Hälfte, 45°, 1,5 m eigene Wahl)
    S = [e for e in seiten(kanten(Q, ZB)) if e['L'] >= 3]
    if not S: return False
    front = max(S, key=lambda e: e['L'])
    lang = [e for e in S if abs(e['u'] @ front['u']) >= math.cos(math.radians(45)) and e['L'] >= max(LANG_AB, 2 * u_['min'])]
    if len(lang) < 2: return False
    e = front; cs = np.arange(e['a'] @ e['u'], e['b'] @ e['u'], 1.0); m_ = len(cs)
    cs = cs[int(m_ * .15):max(int(m_ * .85), int(m_ * .15) + 1)] if m_ > 4 else cs
    tr = []
    for c in cs:
        k, pt = _lokal(e, c); h, ende = strahl(Q, pt, k['n'])
        tr.append(any(f is not e and f['linie'].distance(Point(ende)) < 1.5 for f in lang))
    return bool(tr) and float(np.mean(tr)) >= .5

# ---------------------------------------------------------------- Teilung eines Stücks
def teile_stueck(Q, u_, rng, ZB, ring=False, ecken=True):
    # Vorbild: SB5 (Reihen, N3, N4, 35 m, Sprung), SB6 (Breiten), SB16 (Eckgrundstück bis zur Tiefe beider Reihen, Hof, gerade Rückgrenze;
    # ring: „wenige breite Grundstücke rund um einen Innenhof“, Blockrand rundum N4 mit der Tiefe der Kopfzone)
    code = u_['code']; cap = TIEFE_MAX if code in MIT_TIEFE_MAX else None; spr = code in MIT_SPRUNG
    S = [e for e in seiten(kanten(Q, ZB)) if e['L'] >= 3]
    if not S: return [], [Q]
    front = max(S, key=lambda e: e['L'])
    KT = TE.KOPF_TIEFE_JE.get(code, TE.KOPF_TIEFE)
    if ring:                                                           # jede Straßenseite ab min trägt eine Reihe der Tiefe KT, innen ein Hof
        lang = sorted([e for e in S if e['L'] >= u_['min']], key=lambda e: -e['L']) or [front]; kopf = []
    else:
        lang = sorted([e for e in S if abs(e['u'] @ front['u']) >= math.cos(math.radians(45)) and e['L'] >= max(LANG_AB, 2 * u_['min'])], key=lambda e: -e['L']) or [front]
        kopf = [e for e in S if code in TE.BLOCKRAND and abs(e['u'] @ front['u']) < math.cos(math.radians(45)) and e['L'] >= TE.KOPF_AB and e['L'] < front['L']]
    # --- Tiefen der Längsseiten: Strahlen rechtwinklig zur Front (jeden Meter, ohne die äußeren 15 %)
    info = {}
    for e in (lang if not ring else []):
        cs = np.arange(e['a'] @ e['u'], e['b'] @ e['u'], 1.0); m_ = len(cs); cs = cs[int(m_ * .15):max(int(m_ * .85), int(m_ * .15) + 1)] if m_ > 4 else cs
        H = []; geg = []
        for c in cs:
            k, pt = _lokal(e, c); h, ende = strahl(Q, pt, k['n']); H.append(h)
            g_ = None
            for f in lang:
                if f is not e and f['linie'].distance(Point(ende)) < 1.5: g_ = f
            geg.append(g_)
        info[id(e)] = dict(cs=cs, H=np.array(H), geg=geg)
    if ring:
        for e in lang: info[id(e)] = dict(tiefe=KT, fuellt=None, geg=[])
    erst = []                                                          # Seiten, die ihre Tiefe selbst wählen; die Gegenseiten füllen
    for e in (lang if not ring else []):
        gegen_von = [f for f in erst if any(g is f for g in info[id(e)]['geg'])]
        info[id(e)]['fuellt'] = gegen_von[0] if gegen_von else None
        if not gegen_von: erst.append(e)
    def wunsch(e, H, gegen):
        if gegen:
            if H < 2 * REIHE_MIN: return H                                 # zu flach für zwei Reihen: ein Grundstück durch
            d = H / 2 + (SPRUNG / 2 if spr else 0)
            d = min(d, H - REIHE_MIN)
        else:
            d = H
        if cap is not None:
            if d > cap + .5: d = cap if H - cap >= HOF_MIN or gegen else max(REIHE_MIN, H - HOF_MIN)
        return d
    for e in (lang if not ring else []):
        I = info[id(e)]
        if I['fuellt'] is not None: continue
        w = [wunsch(e, h, g is not None) for h, g in zip(I['H'], I['geg'])] or [cap or 20.0]
        # SB16 a mit der Präzisierung 22:53: gerade Rückgrenze je Reihe, die Gegenseite rund 10 m flacher – der Sprung liegt zwischen den Reihen, nicht in
        # der Reihe (zweiter Prüfer L2d, Befund 18; vorher je Meter eine Stufe, das Grundstück nahm die an seiner Mitte → Sprünge mitten in der Reihe)
        if spr: I['tiefe'] = float(stufe(float(np.median(w)), True)) if len(w) else (cap or 20.0)   # eigene Wahl: Median der Wunschtiefen der Reihe
        else: I['tiefe'] = float(min(w))                                                # gerade Rückgrenze über die ganze Reihe
    def fuell_tiefe(G):
        # Gegenseite: bis zur Rückgrenze der ersten Reihe, höchstens 35 m; was dahinter bleibt, ist ein Hof von mindestens 12 m (SB16 b)
        if cap is None or G <= cap + .5: return G
        return cap if G - cap >= HOF_MIN else stufe(max(REIHE_MIN, G - HOF_MIN), spr)
    def tiefe_bei(e, c):
        I = info[id(e)]
        if 'tiefe' in I: return I['tiefe']
        if 'stufe_fn' in I:
            cs, st = I['stufe_fn']
            return float(st[int(np.argmin(np.abs(cs - c)))]) if len(cs) else (cap or 20.0)
        return None                                                    # füllt bis zur Gegenseite
    # --- Reihen in Reihenfolge: Ecken, Kopfreihen, erste Längsreihen, füllende Längsreihen
    reihen = [dict(s=e, art='lang') for e in lang] + [dict(s=e, art='kopf') for e in kopf]
    for r in reihen: r['lo'] = r['s']['a'] @ r['s']['u'] - BIG; r['hi'] = r['s']['b'] @ r['s']['u'] + BIG
    frei = Q; teile_ = []
    def end_tiefe(r, am_ende):
        e = r['s']
        if r['art'] == 'kopf': return KT
        c = (e['b'] @ e['u'] - 5) if am_ende else (e['a'] @ e['u'] + 5)
        d = tiefe_bei(e, c)
        if d is None:                                                  # füllend: Abstand bis zur Rückgrenze der Gegenseite an dieser Stelle
            f = info[id(e)]['fuellt']; k, pt = _lokal(e, c)
            df = tiefe_bei(f, f['u'] @ pt) or 0
            hh = LineString([pt + k['n'] * .05, pt + k['n'] * 600]).intersection(_verlaengert(f, 60).offset_curve(df, join_style='mitre'))
            d = fuell_tiefe(min((Point(pt).distance(g) for g in getattr(hh, 'geoms', [hh]) if not hh.is_empty), default=cap or 30.0))
        return d
    # Ecken (SB16 b): je zwei Reihen, deren Seiten an einer Blockecke aneinanderstoßen
    for r1 in (reihen if ecken else []):
        for r2 in reihen:
            if r1 is r2 or np.linalg.norm(r1['s']['b'] - r2['s']['a']) > 6.0: continue
            k1 = _endkante(r1['s'], -1); k2 = _endkante(r2['s'], 0)
            A_ = np.array([k1['u'], -k2['u']]).T
            if abs(np.linalg.det(A_)) < 1e-6: continue
            t = np.linalg.solve(A_, k2['a'] - k1['a']); C = k1['a'] + k1['u'] * t[0]
            alpha = math.degrees(math.acos(np.clip(-k1['u'] @ k2['u'], -1, 1)))
            if not ECK_WINKEL[0] <= alpha <= ECK_WINKEL[1]: continue
            d1 = end_tiefe(r1, True); d2 = end_tiefe(r2, False)
            # Schnittpunkt X der beiden Rückgrenzen – aus denselben Linien wie die Reihen (versetzte Straßenlinie), sonst Versätze unter 1 m (P10)
            L1 = _verlaengert(r1['s'], 60.0); L2 = _verlaengert(r2['s'], 60.0)
            h = L1.offset_curve(d1, join_style='mitre').intersection(L2.offset_curve(d2, join_style='mitre'))
            pts = [np.array(q) for g in getattr(h, 'geoms', [h]) if not g.is_empty for q in getattr(g, 'coords', [])]
            if not pts: continue
            X = min(pts, key=lambda q: np.linalg.norm(q - C))
            PA = np.array(L1.interpolate(L1.project(Point(X))).coords[0]); PB = np.array(L2.interpolate(L2.project(Point(X))).coords[0])
            t1 = _tangente(L1, PA); t2 = _tangente(L2, PB)
            if (X - C) @ k1['u'] > 0 or (X - C) @ k2['u'] < 0: continue      # X muss im Winkel liegen
            if np.linalg.norm(PA - C) > 2.5 * TIEFE_MAX or np.linalg.norm(PB - C) > 2.5 * TIEFE_MAX: continue
            # Eckgrundstück: zwischen den beiden Seitengrenzen (rechtwinklig zur Straße in PA bzw. PB) und innerhalb der Tiefe einer der beiden Reihen
            E_ = _poly(frei.intersection(halb(-t1, -(t1 @ PA))).intersection(halb(t2, t2 @ PB)).intersection(band(r1['s'], d1).union(band(r2['s'], d2))))
            if E_.is_empty or E_.area < 20: continue
            teile_.append(dict(P=E_, seite=r1['s'], art='eck')); frei = _poly(frei.difference(E_))
            r1['hi'] = min(r1['hi'], PA @ r1['s']['u']); r2['lo'] = max(r2['lo'], PB @ r2['s']['u'])
            r1['hi_schnitt'] = (t1, PA); r2['lo_schnitt'] = (t2, PB)        # genau auf der Seitengrenze des Eckgrundstücks (rechtwinklig zur Endkante)
    # Reihen
    schritte = {}                                                       # Sprünge der ersten Reihen: Punkte, an denen die Gegenseite eine Grenze setzt
    for r in sorted(reihen, key=lambda r: (r['art'] != 'kopf', info.get(id(r['s']), {}).get('fuellt') is not None)):
        e = r['s']; u = e['u']
        lo = r['lo'] if r['lo'] > -BIG / 2 else e['a'] @ u; hi = r['hi'] if r['hi'] < BIG / 2 else e['b'] @ u
        if DBG: print('Reihe', r['art'], 'L=%.0f' % e['L'], 'lo/hi %.1f %.1f' % (lo, hi), 'füllt' if r['art'] == 'lang' and info[id(e)]['fuellt'] is not None else '')
        if hi - lo < 1.0: continue
        wl = TE.breiten(hi - lo, u_, rng); pos = list(lo + np.cumsum(wl)[:-1])
        fuellt = r['art'] == 'lang' and info[id(e)]['fuellt'] is not None
        if fuellt:                                                      # an die Sprünge der Gegenseite anschließen (SB16 a: keine Kerbe)
            for sp in schritte.get(id(info[id(e)]['fuellt']), []):
                k_, _ = _lokal(e, sp @ u); s = (k_['a'] + k_['u'] * ((sp - k_['a']) @ k_['u'])) @ u      # Fußpunkt der Ecke auf dem Straßenstück: der Schnitt geht durch sie
                if not lo + 1 < s < hi - 1: continue
                if pos:
                    j = int(np.argmin([abs(p - s) for p in pos])); neu = sorted(pos[:j] + [s] + pos[j + 1:])
                    br = np.diff([lo] + neu + [hi])
                    if br.min() >= u_['min'] * .7 and br.max() <= u_['max'] * 1.3: pos = neu; continue
                neu = sorted(pos + [s]); br = np.diff([lo] + neu + [hi])
                if br.min() >= u_['min'] * .7: pos = neu
        # Schnitte: rechtwinklig zum Straßenstück, an dem sie beginnen (N3)
        sch = []
        for c in pos:
            k, pt = _lokal(e, c); sch.append((k['u'], pt, k['n']))
        tief_r = KT if r['art'] == 'kopf' else (cap or 400.0)
        weg = True
        while weg and len(sch) > 1:                                     # kreuzen sich zwei Grenzen vor der Rückgrenze: eine entfällt (SB16 b)
            weg = False
            for i in range(len(sch) - 1):
                (u1, p1, n1), (u2, p2, n2) = sch[i], sch[i + 1]
                A_ = np.array([n1, -n2]).T
                if abs(np.linalg.det(A_)) < 1e-9: continue
                st = np.linalg.solve(A_, p2 - p1)
                if 0 < st[0] < tief_r + 5 and 0 < st[1] < tief_r + 5:
                    sch.pop(i + 1 if i + 1 < len(sch) - 1 or i == 0 else i); weg = True; break
        # Streifen zwischen den Schnitten, dann je Streifen die Tiefe
        rest = frei
        if 'lo_schnitt' in r: uu, pp = r['lo_schnitt']; rest = rest.intersection(halb(-uu, -(uu @ pp)))
        if 'hi_schnitt' in r: uu, pp = r['hi_schnitt']; rest = rest.intersection(halb(uu, uu @ pp))
        streifen = []
        for uu, pt, _ in sch:
            streifen.append(_poly(rest.intersection(halb(uu, uu @ pt)))); rest = _poly(rest.intersection(halb(-uu, -(uu @ pt))))
        streifen.append(rest)
        grenzen = [lo] + [pt @ u for uu, pt, _ in sch] + [hi]                 # Lage auf der Achse der Seite (nicht des Straßenstücks)
        vor = None; neue = []
        for i, A in enumerate(streifen):
            if A.is_empty: continue
            cm = (grenzen[i] + grenzen[i + 1]) / 2
            if r['art'] == 'kopf': d = KT
            else:
                d = tiefe_bei(e, cm)
                if d is None:                                           # füllend bis zur Gegenseite, höchstens 35 m, Hof dahinter ≥ 12 m
                    k, pt = _lokal(e, cm); G, _ = strahl(_poly(frei), pt, k['n'])
                    if DBG: print('   füllen: pt', np.round(pt, 1), 'n', np.round(k['n'], 2), 'G %.1f' % G, 'frei enthält', _poly(frei).contains(Point(pt + k['n'] * 1.0)), round(_poly(frei).area))
                    d = fuell_tiefe(G); d = d + 1.0 if d >= G - .01 else d     # bis zur Rückgrenze: 1 m Zugabe, der Rest liegt dort ohnehin nicht mehr frei
            P = _poly(A.intersection(band(e, d)))
            if DBG: print('   Streifen', round(A.area), 'Tiefe %.1f' % d, 'Grundstück', round(P.area), 'Abstand', round(min([t.distance(e['linie']) for t in _teile(P)] or [-1]), 2))
            vt = sorted(_teile(P), key=lambda t: t.distance(e['linie']))
            if not vt or vt[0].distance(e['linie']) > 1.0: continue
            neue.append(dict(P=vt[0], seite=e, art='kopf' if r['art'] == 'kopf' else 'reihe', tiefe=d, c=cm))
        # Sprünge merken (Ecke der Rückgrenze an der Grenze zweier Grundstücke mit verschiedener Tiefe)
        for g, h in zip(neue, neue[1:]):
            if abs(g['tiefe'] - h['tiefe']) > 1.0:
                gr_ = g['P'].boundary.intersection(h['P'].boundary)
                if not gr_.is_empty:
                    pts = [np.array(q) for x in getattr(gr_, 'geoms', [gr_]) for q in getattr(x, 'coords', [])]
                    if pts: schritte.setdefault(id(e), []).append(max(pts, key=lambda q: (q - e['a']) @ e['n']))
        for g in neue:
            teile_.append(g); frei = _poly(frei.difference(g['P']))
    return teile_, [t for t in _teile(frei) if t.area > .05]

# ---------------------------------------------------------------- Aufräumen: zusammenlegen statt flicken (SB16 b, c)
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
            if l < 1e-9 or np.linalg.norm(u1) < .05 or np.linalg.norm(u2) < .05: continue
            w = math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1)))
            if w < 30 and not any(np.linalg.norm(b - q) < 6 for q in bl_ecken): out.append(b)
    return out

def keil(P, bhull, bl_ecken):
    # Vorbild: SB5 (Dreiecke und spitze Keile nur an einer spitzen Blockecke)
    ek = _ecken(P)
    if not ek: return False
    erlaubt = lambda w, b: any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in bhull)
    if len(ek) == 3 and not any(erlaubt(w, b) for w, b in ek if w < 60): return True
    return any(w < 30 and not erlaubt(w, b) for w, b in ek) or bool(_innen_spitz(P, bl_ecken))

def gemeinsam(A, B):
    return A.boundary.intersection(B.buffer(.05)).length

def front_laenge(P, ZB):
    return P.boundary.intersection(ZB).length

def front_laeufe(P, ZB):
    # Vorbild: SB16 b mit der Antwort 17.11., 02:25 („3.Ja“): Fronten je Straße (Läufe von Frontkanten, Knick unter 25°) wie Prüfung P5
    out = []
    for q in _teile(P):
        xy = np.array(q.exterior.coords)[:-1]; n = len(xy)
        ist = [np.linalg.norm(xy[(i + 1) % n] - xy[i]) >= .5 and ZB.contains(Point((xy[i] + xy[(i + 1) % n]) / 2)) for i in range(n)]
        if all(ist): return [P.exterior.length]
        st = next((i for i in range(n) if not ist[i - 1]), 0); vor = None
        for j in range(n):
            i = (st + j) % n
            if not ist[i]: vor = None; continue
            d = xy[(i + 1) % n] - xy[i]; r = math.atan2(d[1], d[0]); L = float(np.linalg.norm(d))
            if vor is not None and abs((r - vor + math.pi) % (2 * math.pi) - math.pi) < math.radians(25): out[-1] += L
            else: out.append(L)
            vor = r
    return [x for x in out if x >= 3.0]

def arm_flaeche(P):
    # Vorbild: SB16 a (einfache Form, keine Zipfel) – Hilfsfunktion wie Prüfung P13: Fläche der Teile schmaler als 5,8 m (ein Gang von 6 m bleibt); 5,8 m eigene Wahl
    o = P.buffer(-2.9, join_style='mitre').buffer(2.9, join_style='mitre').intersection(P)
    return P.area - o.area, o

def hat_arm(P):
    # Vorbild: SB16 a – Hilfsfunktion: Arm über 20 m² und über 10 % der Fläche (Prüfung P13); beide Schwellen eigene Wahl (Bauzettel teilung-l3b)
    a, _ = arm_flaeche(P); return a > 20 and a > .10 * P.area

def fuellung(P, gang=False):
    # Vorbild: SB16 a – Hilfsfunktion wie Prüfung P14: Fläche durch kleinstes umschließendes Rechteck; Hof mit Gang ohne den Gang; Grenze 0,5 eigene Wahl
    Q = arm_flaeche(P)[1] if gang else P
    t_ = _teile(Q); Q = max(t_, key=lambda x: x.area) if t_ else P
    return Q.area / max(Q.minimum_rotated_rectangle.area, 1e-9)

def _ecken_zahl(P):
    """Ecken mit Knick ab 20° (wie Prüfung P12)."""
    n = 0
    for t in _teile(P):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = b - a, c - b
            if np.linalg.norm(u1) > 1e-6 and np.linalg.norm(u2) > 1e-6 and _knick(u1 / np.linalg.norm(u1), u2 / np.linalg.norm(u2)) >= 20: n += 1
    return n

def rest_teilen(R, nachbarn, seiten_u=None):
    # Vorbild: SB16 a („Seitengrenzen gerade … keine Kerben, keine Stufen unter 2 m“) mit N3: ein kleiner Rest wird an der geraden Verlängerung der Grenze
    # zwischen zwei Nachbarn geteilt, statt als Ganzes an einen angehängt zu werden (Auftrag 2026-11-17-0225, U2)
    stuecke = [R]
    for i, A in enumerate(nachbarn):
        for B in nachbarn[i + 1:]:
            gr = A.boundary.intersection(B.boundary)
            for l in [x for x in getattr(gr, 'geoms', [gr]) if x.geom_type == 'LineString' and x.length > .5]:
                c = np.array(l.coords)
                for ende, vor in ((c[-1], c[-2]), (c[0], c[1])):
                    if Point(ende).distance(R) > .3: continue
                    d = ende - vor; n = np.linalg.norm(d)
                    if n < 1e-6: continue
                    d = d / n
                    # nur Seitengrenzen (rechtwinklig zur Front ± 30°, N3) verlängern, keine Rückgrenzen (zweiter Prüfer L2d, Befund 19); eigene Wahl: 30°
                    if seiten_u is not None and not any(abs(d @ u) < math.sin(math.radians(30)) for u in seiten_u): continue
                    L = LineString([ende - d * .5, ende + d * 200])
                    neu = []
                    for s in stuecke:
                        try: teile_ = list(shapely.ops.split(s, L).geoms)
                        except Exception: teile_ = [s]
                        neu += [x for x in teile_ if x.area > .05] if all(x.area > .5 for x in teile_) else [s]
                    stuecke = neu
    return stuecke

def aufraeumen(Pblock, U, reste, u_, ZB):
    # Vorbild: SB16 b, c (zusammenlegen zu weniger, größeren Grundstücken; bis 2 × max), SB5 (Keile nur an spitzer Blockecke; Rest groß = Hof,
    # Hamburg Kohlhöfen), SB13 (Gang 6 m)
    bhull = _ecken(Pblock); bl_ecken = []
    for t in _teile(Pblock):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
            if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 60: bl_ecken.append(b)
    U = [dict(g) for g in U] + [dict(P=r, seite=None, art='rest') for r in reste if r.area > .5]
    ch = True                                                           # Reste, die aneinander liegen, sind ein Rest
    while ch:
        ch = False; R_ = [g for g in U if g['art'] == 'rest']
        for i, g in enumerate(R_):
            for h in R_[i + 1:]:
                if gemeinsam(g['P'], h['P']) >= 1.0: g['P'] = g['P'].union(h['P']); U.remove(h); ch = True; break
            if ch: break
    gross = 2 * UEBLICH.get(u_['code'], 1e9)
    for g in U:
        if g['art'] == 'rest' and g['P'].area >= gross and min(g['P'].minimum_rotated_rectangle.exterior.length / 4, 1e9) >= HOF_MIN / 2: g['art'] = 'hof'
    def schlecht(g):
        if g['art'] == 'rest': return True
        if g['art'] == 'hof': return bool(_innen_spitz(g['P'], bl_ecken))     # Höfe mit spitzem Zipfel (U3; vorher nie geprüft)
        if g['art'] not in ('reihe', 'kopf', 'eck', 'zus'): return False
        return g['P'].area < u_['min'] * 8 or front_laenge(g['P'], ZB) < u_['min'] - .5 or keil(g['P'], bhull, bl_ecken)
    fest = set()
    for _ in range(500):
        B = sorted([g for g in U if id(g) not in fest and schlecht(g)], key=lambda g: g['P'].area)
        if not B: break
        g = B[0]; best = None
        if REST_TEILEN and g['art'] == 'rest' and not g.get('geteilt') and g['P'].area < u_['min'] * 8:
            nb_ = [h for h in U if h is not g and gemeinsam(g['P'], h['P']) > .5]
            stuecke = rest_teilen(g['P'], [h['P'] for h in nb_], [h['seite']['u'] for h in nb_ if h.get('seite') is not None])
            if len(stuecke) > 1:
                U.remove(g); U += [dict(P=s, seite=None, art='rest', geteilt=True) for s in stuecke]; continue
            g['geteilt'] = True
        for h in U:
            if h is g: continue
            l = gemeinsam(g['P'], h['P'])
            if l <= .5: continue
            neu = _poly(shapely.union_all([h['P'], g['P']]).buffer(.01, join_style='mitre').buffer(-.01, join_style='mitre'))
            if neu.geom_type != 'Polygon': continue
            fl = front_laenge(neu, ZB)
            if g['art'] != 'rest' and h['art'] != 'hof' and keil(neu, bhull, bl_ecken): continue     # nur zusammenlegen, wenn das Ergebnis selbst sauber ist
            if 'eck' in (h['art'], g['art']):                                  # Antwort 17.11., 02:25: Eckgrundstück je Front höchstens zwei normale Breiten (alle Nutzungen)
                lf = front_laeufe(neu, ZB)
                if lf and max(lf) > 2 * u_['max'] + .5: continue
            # einfachste Form zuerst (SB16 a): wenige Ecken, rechteckig; zusammengelegt höchstens 2 × max breit (SB16 c); Höfe nehmen Reste
            wert = (h['art'] != 'rest', fl <= 2 * u_['max'] + .5 or h['art'] == 'hof', -_ecken_zahl(neu), round(rechteckig(neu), 2), l)
            if best is None or wert > best[0]: best = (wert, h, neu)
        if best is None: fest.add(id(g)); continue
        h, neu = best[1], best[2]
        if DBG: print('zusammen', g['art'], round(g['P'].area), 'Front %.1f' % front_laenge(g['P'], ZB), 'Keil', keil(g['P'], bhull, bl_ecken), 'spitz', [np.round(q) for q in _innen_spitz(g['P'], bl_ecken)][:2], '→', h['art'], round(h['P'].area), 'Ecken', _ecken_zahl(neu))
        if h['art'] in ('reihe', 'kopf') and g['P'].area > .1 * h['P'].area: h['art'] = 'zus'
        h['P'] = neu; U.remove(g)
    for g in U: g['P'] = _poly(g['P']) or g['P']
    # Gang für Höfe ohne Straße: 6 m vom breitesten Nachbarn an der Straße, der danach noch min breit ist
    for g in [g for g in U if g['art'] == 'hof' and front_laenge(g['P'], ZB) < GANG - .5]:
        kand = sorted([h for h in U if h['art'] in ('reihe', 'kopf', 'zus') and h['seite'] is not None and gemeinsam(g['P'], h['P']) > 1], key=lambda h: -front_laenge(h['P'], ZB))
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
def eckgrundstuecke(U, ZB):
    """Endgrundstücke einer Reihe, die auch an einer zweiten Straße liegen, sind Eckgrundstücke (SB5: „die äußeren sind Eckgrundstücke an zwei Straßen“)."""
    for g in U:
        if g['art'] in ('reihe', 'zus', 'kopf') and g.get('seite') is not None:
            eigen = g['P'].boundary.intersection(g['seite']['linie'].buffer(AN + .3)).length
            if front_laenge(g['P'], ZB) - eigen > 3.0: g['art'] = 'eck'
    return U

def fehlerzahl(U, Pb, u_, ZB):
    """Formfehler eines geteilten Blocks wie die Prüfung (P3, P5, P10, P12): Grundlage der Wahl zwischen Reihen, Ring und einem Grundstück (SB16 b)."""
    cap = TIEFE_MAX if u_['code'] in MIT_TIEFE_MAX else None; bl_ecken = []
    for t in _teile(Pb):
        xy = np.array(t.exterior.coords)[:-1]
        for k in range(len(xy)):
            a, b, c = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - b, c - b; l = np.linalg.norm(u1) * np.linalg.norm(u2)
            if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 60: bl_ecken.append(b)
    rand = Pb.boundary; f = 0
    for g in U:
        P = g['P']; fl = front_laenge(P, ZB)
        if g['art'] == 'hof':                                           # Höfe: Gang, spitze Winkel, Arme, Füllung (Auftrag 2026-11-17-0225, U3)
            f += fl < GANG - .5; f += len(_innen_spitz(P, bl_ecken)); f += hat_arm(P); f += fuellung(P, bool(g.get('gang'))) < .5; continue
        f += hat_arm(P); f += fuellung(P) < .5                          # P13, P14 (U1: Streifen als Arm)
        f += fl < u_['min'] - .5
        f += _ecken_zahl(P) > (7 if g.get('gang') else 5)
        f += len(_innen_spitz(P, bl_ecken))
        r = P.minimum_rotated_rectangle; rx = np.array(r.exterior.coords); tiefe = max(np.hypot(*(rx[1] - rx[0])), np.hypot(*(rx[2] - rx[1])))
        if cap is not None and tiefe > cap + .5: f += 1
        if g['art'] == 'zus' and fl > 2 * u_['max'] + .5: f += 1
        if g['art'] == 'eck':                                           # Antwort 17.11., 02:25 („3.Ja“): je Front höchstens zwei normale Breiten im Blockrand
            lf = front_laeufe(P, ZB)
            if lf and max(lf) > 2 * u_['max'] + .5: f += 1
        for t in _teile(P):                                             # kurze Kanten zwischen zwei Grundstücken mit Knick an beiden Enden (P10)
            xy = np.array(t.exterior.coords)[:-1]; n = len(xy)
            for k in range(n):
                a, b = xy[k], xy[(k + 1) % n]; L = np.linalg.norm(b - a)
                if L >= 2.0 or L < 1e-6 or Point((a + b) / 2).distance(rand) < .5: continue
                v0 = a - xy[k - 1]; v2 = xy[(k + 2) % n] - b
                if np.linalg.norm(v0) > 1e-6 and np.linalg.norm(v2) > 1e-6 and _knick(v0 / np.linalg.norm(v0), (b - a) / L) >= 20 and _knick((b - a) / L, v2 / np.linalg.norm(v2)) >= 20: f += 1
    return f

def _teile_mit(Pb, u_, ZB, seed, ring, ecken=True):
    rng = np.random.default_rng(seed % (2 ** 32)); teile_ = []; reste = []
    for Q0 in _teile(Pb):
        for Q in (zerlege(Q0) if not ring else [Q0]):
            t_, r_ = teile_stueck(Q, u_, rng, ZB, ring, ecken); teile_ += t_; reste += r_
    return _fertig(Pb, eckgrundstuecke(aufraeumen(Pb, teile_, reste, u_, ZB), ZB))

def teile_block(Pb, u_, ZB, seed):
    # Vorbild: SB16 b – Reihen, wo sie gehen; sonst wenige breite Grundstücke um einen Innenhof; ein kleiner Block bleibt ein Grundstück
    if u_.get('teilung') != 'front': return [dict(P=Pb, seite=None, art='ganz')]
    kand = [('reihen', _teile_mit(Pb, u_, ZB, seed, False))]
    f0 = fehlerzahl(kand[0][1], Pb, u_, ZB)
    if f0: kand.append(('ohne Eckgrundstücke', _teile_mit(Pb, u_, ZB, seed, False, False)))
    # Ring nur, wenn ein Stück messbar schief ist (Präzisierung 22:53; vorher gewann der Ring auch in normalen Blöcken und ließ Streifen, Auftrag 2026-11-17-0225 U1)
    # eigene Wahl: schief, wenn unregelmäßige Stücke mehr als die Hälfte der Blockfläche haben (zweiter Prüfer L2d, Befund 26: vorher reichte ein Stück)
    schief = sum(Q.area for Q0 in _teile(Pb) for Q in zerlege(Q0) if not regelmaessig(Q, u_, ZB)) > .5 * Pb.area
    if f0 and u_['code'] in TE.BLOCKRAND and schief: kand.append(('ring', _teile_mit(Pb, u_, ZB, seed, True)))
    werte = [(fehlerzahl(U, Pb, u_, ZB), i) for i, (n, U) in enumerate(kand)]
    f, i = min(werte)
    if f and Pb.area <= 4 * UEBLICH.get(u_['code'], 0): return [dict(P=Pb, seite=None, art='eins')]     # zu klein für Reihen ohne Fehler
    if DBG: print('Wahl', kand[i][0], 'Fehler', [w for w, _ in werte])
    return kand[i][1]

def _fertig(Pb, U):
    if not U: return [dict(P=Pb, seite=None, art='eins')]
    fehlt = [t for t in _teile(Pb.difference(shapely.union_all([g['P'] for g in U]))) if t.area > 1e-4]   # lückenlos (P2)
    for t in fehlt:
        h = max(U, key=lambda g: gemeinsam(t, g['P'])); h['P'] = h['P'].union(t)
    for g in U: g['P'] = shapely.union_all(_teile(g['P'].intersection(Pb)))
    U = [g for g in U if not g['P'].is_empty]
    if len(U) > 1:                                                      # gemeinsame Kanten gemeinsam vereinfacht, Blockrand genau (SB12)
        neu = shapely.coverage_simplify([shapely.set_precision(g['P'], .001) for g in U], VEREINFACHT, simplify_boundary=False)
        for g, q in zip(U, neu): g['P'] = shapely.union_all(_teile(shapely.make_valid(q)))
        for g in U:                                                     # abgetrennte Kleinstteile (unter 1 m²) an den Nachbarn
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
    print(json.dumps(dict(grundstuecke=len(gs), linien=len(li), hoefe=sum(g['art'] == 'hof' for g in gs), gaenge=sum(bool(g.get('gang')) for g in gs),
                          ecken=sum(g['art'] == 'eck' for g in gs), zusammengelegt=sum(g['art'] == 'zus' for g in gs), aus=aus)))
