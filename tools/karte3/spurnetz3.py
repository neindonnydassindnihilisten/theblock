# Vorbild: SB2 (Straßennetz als Graph), Regeln S1–S22 und V1–V8 (strassenbau.md, verkehr.md) – Spurnetz für Karte 3
# (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-spurnetz-k3.md). Neu geschrieben für Karte 3, kein Code aus Karte 2 (tools/spurnetz.py ist Erfahrung).
"""Aufruf: python3 tools/karte3/spurnetz3.py [--aus art/karte3/spurnetz.json] [--haeuser art/karte3/stadt-haeuser/haeuser.json]

Liest die Straßenlinien aus art/karte3/karte.json (Meter) und baut daraus:
  knoten     Kreuzungen, Einmündungen, Kreisel-Punkte, Wendestellen, Kartenrand – mit Regelung (Ampel, Vorfahrt, rechts vor links, Kreisel)
  richtungen je Straßenstück zwei (Einbahn: eine), mit Spuren als Linien (rechts fahren), Tempo, Klasse
  boegen     je erlaubter Bewegung über einen Knoten eine eigene Linie, mit Radius, Höchsttempo, Feinden (wen sie kreuzen, wo) und Vorfahrt (wem sie weichen)
  phasen     an Ampeln: Grün je Achse, Räumzeit, Umlauf, Versatz an einer gemeinsamen Stadtuhr
  parken     Plätze am Bordstein (halb auf dem Gehweg, wie in ostdeutschen Altbaustraßen 1996 üblich), nicht an Knoten, Einfahrten, Haltestellen
Einheiten: Meter und Sekunden. Rechtsverkehr. Koordinaten wie die Karte: x nach rechts, y nach unten (Süden).
"""
import json, math, os, sys, collections
import shapely
import shapely.ops
from shapely.geometry import LineString, Point, Polygon, MultiPolygon
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FAHR = ('schnell', 'haupt', 'sammel', 'wohn', 'gasse')
RANG = {'schnell': 5, 'haupt': 4, 'sammel': 3, 'wohn': 2, 'gasse': 1}
# Tempo in m/s: 1996 innerorts 50 km/h, Tempo-30-Zonen in Wohnstraßen (StVO seit 1990 möglich, in Altbauvierteln Mitte der 90er verbreitet), Gassen Schritt bis 20
TEMPO = {'schnell': 70 / 3.6, 'haupt': 50 / 3.6, 'sammel': 50 / 3.6, 'wohn': 30 / 3.6, 'gasse': 20 / 3.6}
QUER_A = 2.4                   # Querbeschleunigung in Kurven, m/s² (verkehr.md, Spurnetz Karte 2)
KREISEL_TEMPO = 25 / 3.6
PARK_LANG = 5.5                # Platz je Auto am Bordstein (verbindungen-karte3-haeuser.md, Abschnitt 3)
PARK_KNOTEN = 5.0              # StVO § 12 (3): nicht 5 m vor und hinter Kreuzungen und Einmündungen (vom Rand der Fahrbahn)
GRUEN = {'stark': 10, 'schwach': 6, 'gleich': 8}   # S8: Grünzeit je Achse in Sekunden
RAEUMEN = 3.0


def spuren_von(s):
    """Spuren je Richtung, Spurbreite, Mittelabstand – aus Klasse und Fahrbahnbreite (Feld w der Karte)."""
    kl, w, ein = s['kl'], s['w'], bool(s.get('einbahn'))
    if kl in ('schnell', 'haupt'): n = 2
    else: n = 1
    if ein: return dict(n=n if kl in ('schnell', 'haupt') else 1, lw=min(3.5, w / max(1, n)), mitte=0.0, ein=True)
    if kl == 'gasse': return dict(n=1, lw=w, mitte=0.0, ein=False, einspurig=True)   # Gasse in beide Richtungen: eine gemeinsame Spur, Gegenverkehr wartet (zweiter Prüfer 18.11.: 2 × 2 m passt nicht)
    lw = min(3.75, w / (2 * n)); return dict(n=n, lw=lw, mitte=max(0.0, w - 2 * n * lw), ein=False)


def versatz(info, i):
    """Abstand der Spurmitte i (0 = innen, links) von der Straßenmitte nach rechts."""
    if info.get('einspurig'): return 0.0
    if info.get('d') is not None: return info['d']
    if info['ein']: return -info['n'] * info['lw'] / 2 + (i + .5) * info['lw']
    return info['mitte'] / 2 + (i + .5) * info['lw']


def parallel(pts, d):
    """Linie um d nach rechts versetzt (rechts = (-hy, hx) bei y nach unten)."""
    if abs(d) < 1e-9: return [tuple(p) for p in pts]
    L = LineString(pts); o = L.offset_curve(d, join_style=2, mitre_limit=3.0)    # shapely: positiv = links bei y nach oben = rechts bei y nach unten (geprüft 18.11.: Linie nach Osten, +1 → y = +1)
    return list(o.coords) if o.geom_type == 'LineString' else list(max(o.geoms, key=lambda g: g.length).coords)


def richtung_bei(pts, am_ende):
    """Richtung am Ende bzw. Anfang, gemessen über die letzten bzw. ersten 2 m (kurze Reststücke verfälschen sonst die Tangente)."""
    L = LineString(pts); d = min(2.0, L.length / 2)
    if am_ende: a, b = L.interpolate(L.length - d).coords[0], pts[-1]
    else: a, b = pts[0], L.interpolate(d).coords[0]
    l = math.dist(a, b) or 1.0; return ((b[0] - a[0]) / l, (b[1] - a[1]) / l)


def bezier(p0, t0, p3, t1, n=10):
    """Kubische Kurve von p0 (Richtung t0) nach p3 (Richtung t1); Griffe so lang, dass sie einem Kreisbogen nahekommt (k = 4/3·tan(θ/4)·R)."""
    L = math.dist(p0, p3); th = math.acos(max(-1.0, min(1.0, t0[0] * t1[0] + t0[1] * t1[1])))
    if th < 0.05 or th > math.pi - 0.05: k = max(L / 3, 0.5)
    else: R = (L / 2) / math.sin(th / 2); k = max(0.5, 4 / 3 * math.tan(th / 4) * R)
    p1 = (p0[0] + t0[0] * k, p0[1] + t0[1] * k); p2 = (p3[0] - t1[0] * k, p3[1] - t1[1] * k)
    r = []
    for i in range(n + 1):
        u = i / n; a, b, c, d = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3
        r.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return r


def radius(pts):
    rmin = 1e9
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        ab, bc, ca = math.dist(a, b), math.dist(b, c), math.dist(c, a)
        fl = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
        if fl > 1e-6 and ab > .05 and bc > .05: rmin = min(rmin, ab * bc * ca / (4 * fl))
    return rmin


def laenge(pts): return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))


def stueck(pts, s0, s1):
    """Teil einer Linie von Bogenlänge s0 bis s1 (s0 < s1)."""
    L = LineString(pts); s0 = max(0, s0); s1 = min(L.length, s1)
    if s1 - s0 < .05: p = L.interpolate(s0); return [(p.x, p.y), (p.x + 1e-3, p.y)]
    r = [L.interpolate(s0).coords[0]]; acc = 0.0
    for a, b in zip(pts, pts[1:]):
        acc += math.dist(a, b)
        if s0 < acc < s1: r.append(tuple(b))
    r.append(L.interpolate(s1).coords[0]); return [tuple(p) for p in r]


def kreuz(a, b): return a[0] * b[1] - a[1] * b[0]


def graph(K, klassen=FAHR):
    """Straßengraph aus den Linien (Hilfsfunktion, auch für gehwege3.py): Straßen, Knoten, Kanten mit Linie, Arme je Knoten."""
    ST = [s for s in K['strassen'] if s['kl'] in klassen]
    G = K['w'] * K['massstab_m']
    # ---------- Graph (wie der Netz-Prüfer: Knoten an Enden, Einmündungen und Schnittpunkten, zusammengefasst bis 4 m) ----------
    LS = [LineString(s['p']) for s in ST]
    PUNKTE = []
    for k, s in enumerate(ST):
        PUNKTE += [(s['p'][0][0], s['p'][0][1], k, 0.0), (s['p'][-1][0], s['p'][-1][1], k, LS[k].length)]
    baum = STRtree(LS)
    for k, s in enumerate(ST):
        for e in (s['p'][0], s['p'][-1]):
            pe = Point(e)
            for k2 in baum.query(pe.buffer(2.5)):
                k2 = int(k2)
                if k2 == k: continue
                if LS[k2].distance(pe) <= 2.5: sl = LS[k2].project(pe); q = LS[k2].interpolate(sl); PUNKTE.append((q.x, q.y, k2, sl))
        for k2 in baum.query(LS[k]):
            k2 = int(k2)
            if k2 <= k: continue
            X = LS[k].intersection(LS[k2])
            for g in getattr(X, 'geoms', [X]):
                if g.geom_type == 'Point': PUNKTE += [(g.x, g.y, k, LS[k].project(g)), (g.x, g.y, k2, LS[k2].project(g))]
    KN = []; KN_ID = []; gitter = collections.defaultdict(list)
    for x, y, k, sl in PUNKTE:
        gx, gy = int(x // 8), int(y // 8); treffer = None
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for n in gitter[(gx + dx, gy + dy)]:
                    if math.hypot(KN[n][0] - x, KN[n][1] - y) <= 4.0: treffer = n; break
                if treffer is not None: break
            if treffer is not None: break
        if treffer is None: treffer = len(KN); KN.append((x, y)); gitter[(gx, gy)].append(treffer)
        KN_ID.append(treffer)
    AUF = collections.defaultdict(list)
    for (x, y, k, sl), n in zip(PUNKTE, KN_ID): AUF[k].append((sl, n))
    KANTEN = []
    for k, lst in AUF.items():
        lst = sorted(set(lst)); u = []
        for sl, n in lst:
            if u and u[-1][1] == n: continue
            u.append((sl, n))
        for (s0, a), (s1, b) in zip(u, u[1:]):
            if a != b and s1 - s0 > .5: KANTEN.append(dict(a=a, b=b, k=k, s0=s0, s1=s1, p=stueck(ST[k]['p'], s0, s1)))
    ARME = collections.defaultdict(list)                     # knoten -> [(kante, 'a'|'b')]
    for i, e in enumerate(KANTEN): ARME[e['a']].append((i, 'a')); ARME[e['b']].append((i, 'b'))

    return ST, KN, KANTEN, ARME


def baue(K, H=None, D=None):
    G = K['w'] * K['massstab_m']
    ST, KN, KANTEN, ARME = graph(K)

    def arm_richtung(n, ki, seite):
        p = KANTEN[ki]['p']; q = p if seite == 'a' else p[::-1]; L = LineString(q); t = L.interpolate(min(8.0, L.length / 2)); x, y = KN[n]
        l = math.hypot(t.x - x, t.y - y) or 1.0; return ((t.x - x) / l, (t.y - y) / l)

    # ---------- Knoten: Art und Regelung (S8) ----------
    knoten = []
    for n, (x, y) in enumerate(KN):
        arme = ARME.get(n, [])
        kls = [ST[KANTEN[ki]['k']]['kl'] for ki, _ in arme]; krs = [bool(ST[KANTEN[ki]['k']].get('kreisel')) for ki, _ in arme]
        rand = min(x, y, G - x, G - y) < 5
        if len(arme) == 1: art = 'rand' if rand else 'wende'
        elif len(arme) == 2 and not any(krs): art = 'durch'
        elif any(krs): art = 'kreisel'
        else: art = 'kreuzung' if len(arme) >= 4 else 'einmuendung'
        hz = sum(1 for c in kls if c in ('haupt', 'schnell'))
        if art in ('rand', 'wende', 'durch'): regel = 'frei'
        elif art == 'kreisel': regel = 'kreisel'
        elif hz >= 3 or (len(arme) >= 4 and hz >= 2 and all(c in ('haupt', 'schnell', 'sammel') for c in kls)): regel = 'ampel'
        elif len(set(RANG[c] for c in kls)) > 1: regel = 'vorfahrt'
        else: regel = 'rvl'
        # Haltelinie: so weit vom Knoten, dass alle Fahrbahnen des Knotens davor enden (halbe größte Breite + 1,5 m), Kreisel und Durchlauf knapp
        if art == 'durch':                                    # Knick zwischen zwei Straßen: bei starkem Knick wie eine Ecke (Kurve statt Spitze)
            d1, d2 = (arm_richtung(n, ki, sd) for ki, sd in arme); knick = 180 - math.degrees(math.acos(max(-1, min(1, d1[0] * d2[0] + d1[1] * d2[1]))))
            r = 3.0 if knick < 30 else max(ST[KANTEN[ki]['k']]['w'] for ki, _ in arme) / 2 + 5.5
        elif art in ('rand',): r = 0.0
        elif art == 'wende': r = 2.0
        elif art == 'kreisel': r = 8.0                     # Ein- und Ausfahrt im Bogen (Radius ≥ 4,5 m)
        else: r = max(ST[KANTEN[ki]['k']]['w'] for ki, _ in arme) / 2 + 5.5      # halbe Fahrbahn + Furt und Eckausrundung: Rechtsabbieger fährt einen Bogen ≥ 5 m (eigene Wahl, gemessen V4)
        knoten.append(dict(id=n, x=round(x, 2), y=round(y, 2), art=art, regel=regel, r=r, arme=[[ki, sd] for ki, sd in arme]))
    for kn in knoten:                                         # Wendestelle mit Wendekreis der Karte: größerer Bogen
        if kn['art'] == 'wende':
            w = min(K.get('wendekreise', []), key=lambda q: math.hypot(q['x'] - kn['x'], q['y'] - kn['y']), default=None)
            kn['wendekreis'] = round(w['r'], 1) if w and math.hypot(w['x'] - kn['x'], w['y'] - kn['y']) < 20 else None

    # Gassen in beiden Richtungen werden Einbahnstraßen, wo das Netz in beide Richtungen zusammenhängend bleibt (zweiter Prüfer 18.11.: 4 m reichen nicht für Begegnung;
    # gemessen: Ketten einspuriger Gassen verklemmten sich). Richtung abwechselnd nach Kantennummer (wie Karte 2: Nachbarzüge gegenläufig); sonst bleibt sie einspurig mit Warten.
    import networkx as nx
    G_ = K['w'] * K['massstab_m']
    dirs = set()
    for i, e in enumerate(KANTEN):
        dirs.add((i, True))
        if not ST[e['k']].get('einbahn'): dirs.add((i, False))
    def ende(d_): e = KANTEN[d_[0]]; return e['b'] if d_[1] else e['a']
    def anfang(d_): e = KANTEN[d_[0]]; return e['a'] if d_[1] else e['b']
    def rand(n): x, y = KN[n]; return min(x, y, G_ - x, G_ - y) < 5
    def zusammen(D_):                                                    # Abbiegegraph über Richtungen (keine Wende außer an Wendestellen, Kartenrand als Ein- und Ausgang)
        g = nx.DiGraph(); aus = collections.defaultdict(list)
        for d_ in D_: aus[anfang(d_)].append(d_); g.add_node(d_)
        for d_ in D_:
            n = ende(d_)
            if rand(n): g.add_edge(d_, 'rand'); continue
            for o in aus[n]:
                if o[0] != d_[0] or len(ARME[n]) == 1: g.add_edge(d_, o)
            if rand(anfang(d_)): g.add_edge('rand', d_)
        return nx.is_strongly_connected(g) if 'rand' in g else nx.is_strongly_connected(g)
    basis = zusammen(dirs)
    einbahn_gasse = {}
    if basis:
        for i, e in enumerate(KANTEN):
            s_ = ST[e['k']]
            if s_['kl'] != 'gasse' or s_.get('einbahn') or e['a'] == e['b']: continue
            for vor in ((True, False) if i % 2 == 0 else (False, True)):
                weg_ = (i, not vor)
                if weg_ not in dirs: continue
                dirs.discard(weg_)
                if zusammen(dirs): einbahn_gasse[i] = vor; break
                dirs.add(weg_)
    extra = {}                                                    # Haltelinie je Spur weiter zurück, wo ein Abbiegebogen eines anderen Arms zu nah am wartenden Auto vorbeiführt
    for durchgang in (0, 1):
        # ---------- Richtungen und Spuren ----------
        richtungen = []
        for i, e in enumerate(KANTEN):
            s = ST[e['k']]
            if i in einbahn_gasse: s = dict(s, einbahn=1)                # neue Einbahn-Gasse (Richtung über vor_einbahn)
            info0 = spuren_von(s); ein = info0['ein']
            for vor in (((einbahn_gasse.get(i, True),)) if ein else (True, False)):
                info = dict(info0); park = False
                # Parken (zweiter Prüfer 18.11.: geparkte und fahrende Autos überlappten): Pkw halb auf dem Gehweg, ragt 0,9 m in die Fahrbahn;
                # Wohnstraße nur auf einer Seite (die rechte der Richtung a → b bei gerader Kante, sonst die andere), Sammelstraße auf beiden; die Spur daneben rückt zur Mitte
                if not ein and not s.get('kreisel') and s['kl'] in ('wohn', 'sammel'):
                    park = s['kl'] == 'sammel' or (i % 2 == 0) == vor
                    if park: info['d'] = round(s['w'] / 2 - 0.9 - 0.875 - (0.25 if s['kl'] == 'sammel' else 0.2), 2)
                pts = e['p'] if vor else e['p'][::-1]; von, nach = (e['a'], e['b']) if vor else (e['b'], e['a'])
                zu = lambda kn_: 10.0 if knoten[kn_]['art'] == 'kreisel' and not s.get('kreisel') else 0.0      # Zufahrt zum Kreisel: Haltelinie weiter vorn, damit der Bogen in den Ring passt
                ra, rb = knoten[von]['r'] + zu(von), knoten[nach]['r'] + zu(nach); L = laenge(pts)
                if ra + rb > L - 2.0:                             # Stummelspur zwischen dicht liegenden Knoten (Regel 14): Haltelinien zurücknehmen, mindestens 2 m Spur
                    f = max(0.0, (L - 2.0) / (ra + rb)) if ra + rb > 0 else 0; ra, rb = ra * f, rb * f
                sp = []
                for j in range(info['n']):
                    d = versatz(info, j); q = parallel(pts, d); Lq = laenge(q)
                    q = stueck(q, ra, Lq - rb - extra.get((len(richtungen), j), 0.0)); sp.append(dict(i=j, p=[[round(a, 2), round(b, 2)] for a, b in q], l=round(laenge(q), 2), d=round(d, 2)))
                tempo = KREISEL_TEMPO if s.get('kreisel') else TEMPO[s['kl']]
                richtungen.append(dict(id=len(richtungen), kante=i, strasse=s['n'], kl=s['kl'], von=von, nach=nach, tempo=round(tempo, 2), spuren=sp, kreisel=bool(s.get('kreisel')), ein=ein, w=s['w'], tram=bool(s.get('tram')),
                                       park=park, einspurig=bool(info0.get('einspurig'))))
        REIN = collections.defaultdict(list); RAUS = collections.defaultdict(list)
        for r in richtungen: REIN[r['nach']].append(r['id']); RAUS[r['von']].append(r['id'])

        # ---------- Bögen ----------
        boegen = []
        def arm_von(r_id, am_knoten):                           # Arm-Richtung (vom Knoten weg) der Richtung r am Knoten
            r = richtungen[r_id]; e = KANTEN[r['kante']]; seite = 'a' if e['a'] == am_knoten and not (e['a'] == e['b']) else 'b'
            if r['von'] == am_knoten: seite = 'a' if e['a'] == am_knoten and r['spuren'][0]['p'][0] is not None and math.dist(KN[am_knoten], e['p'][0]) <= math.dist(KN[am_knoten], e['p'][-1]) else 'b'
            else: seite = 'a' if math.dist(KN[am_knoten], e['p'][0]) <= math.dist(KN[am_knoten], e['p'][-1]) else 'b'
            return arm_richtung(am_knoten, r['kante'], seite)
        for kn in knoten:
            n = kn['id']
            for ri in REIN[n]:
                rin = richtungen[ri]; hin = arm_von(ri, n); h = (-hin[0], -hin[1])          # Fahrtrichtung beim Ankommen
                for ro in RAUS[n]:
                    rout = richtungen[ro]
                    if rout['kante'] == rin['kante'] and kn['art'] not in ('wende',): continue      # Wenden nur an Wendestellen
                    if kn['art'] == 'rand': continue
                    ha = arm_von(ro, n); dw = math.degrees(math.atan2(kreuz(h, ha), h[0] * ha[0] + h[1] * ha[1]))
                    if rout['kante'] == rin['kante']: art = 'wende'
                    elif abs(dw) < 35: art = 'gerade'
                    elif dw > 0: art = 'rechts'
                    else: art = 'links'
                    if kn['art'] == 'kreisel' and rin['kreisel'] and rout['kreisel']: art = 'gerade'
                    nin, nout = len(rin['spuren']), len(rout['spuren'])
                    for si in range(nin):
                        durch = kn['art'] == 'durch'                                 # Knick ohne Kreuzung: Spur bleibt Spur
                        if not durch and nin == 2 and art == 'links' and si == 1: continue        # innen links und geradeaus, außen rechts und geradeaus (Studie R8); Spurwechsel davor im Rechenkern
                        if not durch and nin == 2 and art == 'rechts' and si == 0: continue
                        so = min(si, nout - 1) if durch else 0 if art in ('links', 'wende') else nout - 1 if art == 'rechts' else min(si, nout - 1)
                        a = rin['spuren'][si]['p']; b = rout['spuren'][so]['p']; p0, p3 = tuple(a[-1]), tuple(b[0])
                        t0 = richtung_bei(a, True); t1 = richtung_bei(b, False)
                        if art == 'wende':
                            R = max(4.5, (kn.get('wendekreis') or 0) - 3.0); m = (p0[0] + t0[0] * R, p0[1] + t0[1] * R)
                            rechts_ = (-t0[1], t0[0]); c = ((p0[0] + p3[0]) / 2 + t0[0] * R, (p0[1] + p3[1]) / 2 + t0[1] * R)
                            pts = bezier(p0, t0, c, (-rechts_[0], -rechts_[1]), 6)[:-1] + bezier(c, (-rechts_[0], -rechts_[1]), p3, t1, 6)
                        else: pts = bezier(p0, t0, p3, t1, 10 if art != 'gerade' else 4)
                        R = radius(pts); v = min(rin['tempo'], rout['tempo'], math.sqrt(QUER_A * R)) if R < 1e8 else min(rin['tempo'], rout['tempo'])
                        boegen.append(dict(id=len(boegen), knoten=n, von=[ri, si], nach=[ro, so], art=art, p=[[round(x, 2), round(y, 2)] for x, y in pts],
                                           l=round(laenge(pts), 2), r=round(min(R, 9999), 1), tempo=round(max(2.0, v), 2), feinde=[], weicht=[]))
        # Spuren ohne eigenen Bogen (zweispurige Zufahrt auf einspurigen Kreisel o. ä.): dieselben Bewegungen wie die Nachbarspur, Einfädeln regelt die Vorfahrt
        hat = {tuple(b['von']) for b in boegen}
        for r in richtungen:
            if knoten[r['nach']]['art'] == 'rand' or len(r['spuren']) < 2: continue
            for s_ in r['spuren']:
                if (r['id'], s_['i']) in hat: continue
                for b0 in [b for b in boegen if b['von'][0] == r['id']]:
                    if any(b['von'] == [r['id'], s_['i']] and b['nach'] == b0['nach'] for b in boegen): continue
                    a_ = s_['p']; p0 = tuple(a_[-1]); t0 = richtung_bei(a_, True); bp = b0['p']; p3 = tuple(bp[-1]); t1 = richtung_bei(bp, True)
                    pts = bezier(p0, t0, p3, t1, 10); R = radius(pts); rin = richtungen[r['id']]; rout = richtungen[b0['nach'][0]]
                    v = min(rin['tempo'], rout['tempo'], math.sqrt(QUER_A * R)) if R < 1e8 else min(rin['tempo'], rout['tempo'])
                    boegen.append(dict(id=len(boegen), knoten=b0['knoten'], von=[r['id'], s_['i']], nach=list(b0['nach']), art=b0['art'], p=[[round(x, 2), round(y, 2)] for x, y in pts],
                                       l=round(laenge(pts), 2), r=round(min(R, 9999), 1), tempo=round(max(2.0, v), 2), feinde=[], weicht=[], ersatz=True))
        if durchgang: break
        # zweiter Prüfer 18.11.: Rechtsabbieger streiften Autos, die am Nachbararm an der Haltelinie stehen. Abstand der Mittellinien mindestens 2,2 m (zwei halbe Pkw-Breiten und 0,45 m Luft)
        for r in richtungen:
            for sp_ in r['spuren']:
                q = sp_['p']
                if len(q) < 2: continue
                ende = LineString(stueck(q, max(0.0, sp_['l'] - 5.0), sp_['l']))
                fehl_ = 0.0
                for b in boegen:
                    if b['knoten'] != r['nach'] or b['von'] == [r['id'], sp_['i']] or b['von'][0] == r['id']: continue
                    d = LineString(b['p']).distance(ende)
                    if d < 2.2: fehl_ = max(fehl_, 2.2 - d + 0.3)
                if fehl_ > 0: extra[(r['id'], sp_['i'])] = min(8.0, fehl_ * 2.0)
    BK = collections.defaultdict(list)
    for b in boegen: BK[b['knoten']].append(b['id'])

    # ---------- Feinde und Vorfahrt ----------
    def arm_zu_bogen(b): return arm_von(b['von'][0], b['knoten'])
    def ist_rechts_von(b1, b2):                             # kommt b2 von rechts (aus Sicht des Fahrers auf b1)?
        h = arm_zu_bogen(b1); h = (-h[0], -h[1]); a2 = arm_zu_bogen(b2); c = kreuz(h, a2); d = h[0] * a2[0] + h[1] * a2[1]
        return c > 0 and d > -.9                              # von rechts: jede Seite rechts der Fahrtrichtung, nur nicht genau von vorn (zweiter Prüfer 18.11.: spitze Winkel fielen sonst auf die Nummer)
    def gegen(b1, b2):
        a1, a2 = arm_zu_bogen(b1), arm_zu_bogen(b2); return a1[0] * a2[0] + a1[1] * a2[1] < -.7
    for kn in knoten:
        ids = BK[kn['id']]; L = {i: LineString(boegen[i]['p']) for i in ids}
        for x in range(len(ids)):
            for y in range(x + 1, len(ids)):
                i, j = ids[x], ids[y]; b1, b2 = boegen[i], boegen[j]
                if b1['von'] == b2['von']: continue                       # aus derselben Spur: hintereinander, kein Feind
                gleich_ende = b1['nach'] == b2['nach']
                X = L[i].intersection(L[j]) if not gleich_ende else Point(b1['p'][-1])
                if X.is_empty:                                                   # kreuzen sich nicht, kommen sich aber näher als zwei Wagenbreiten (zweiter Prüfer 18.11.): auch Feinde
                    if L[i].distance(L[j]) >= 2.8: continue                      # 2,8 m: zwei Wagenbreiten plus Ausschwenken im Bogen
                    pa, pb = shapely.ops.nearest_points(L[i], L[j]); s1, s2 = L[i].project(pa), L[j].project(pb)
                    b1['feinde'].append([j, round(s1, 2), round(s2, 2)]); b2['feinde'].append([i, round(s2, 2), round(s1, 2)]); continue
                q = X if X.geom_type == 'Point' else (X.geoms[0] if hasattr(X, 'geoms') else X.representative_point())
                if q.geom_type != 'Point': q = q.representative_point()
                s1, s2 = L[i].project(q), L[j].project(q)
                b1['feinde'].append([j, round(s1, 2), round(s2, 2)]); b2['feinde'].append([i, round(s2, 2), round(s1, 2)])
    # Rang der Arme und Achsen
    for kn in knoten:
        if kn['regel'] not in ('ampel', 'vorfahrt', 'rvl', 'kreisel', 'frei'): continue
        ids = BK[kn['id']]; arme = sorted({(boegen[i]['von'][0]) for i in ids})
        rang_r = {r: RANG[richtungen[r]['kl']] for r in arme}
        if kn['regel'] == 'vorfahrt':
            top = max(rang_r.values()); haupt = {r for r, v in rang_r.items() if v == top}
        for i in ids:
            b1 = boegen[i]
            for j, _, _ in b1['feinde']:
                b2 = boegen[j]; weicht = False
                if b1['nach'] == b2['nach'] and b1['art'] == b2['art'] and b1['von'][0] == b2['von'][0]:      # zwei Spuren werden eine: die Spur, die die Seite wechselt, fädelt ein (Reißverschluss, StVO § 7 (4))
                    weicht = b1['von'][1] != b1['nach'][1]
                elif kn['regel'] == 'kreisel':
                    weicht = not richtungen[b1['von'][0]]['kreisel'] and richtungen[b2['von'][0]]['kreisel']
                elif kn['regel'] == 'vorfahrt':
                    h1, h2 = b1['von'][0] in haupt, b2['von'][0] in haupt
                    if h1 != h2: weicht = h2
                    elif b1['art'] == 'links' and b2['art'] != 'links' and gegen(b1, b2): weicht = True
                    elif ist_rechts_von(b1, b2) and not (b1['art'] == 'rechts' and b2['art'] == 'rechts'): weicht = True      # gleicher Rang: rechts vor links
                    elif h1 and h2 and b1['art'] in ('rechts', 'links') and b2['art'] == 'gerade' and b1['nach'] == b2['nach']: weicht = True
                elif kn['regel'] == 'rvl':
                    if ist_rechts_von(b1, b2): weicht = True
                    elif b1['art'] == 'links' and b2['art'] != 'links' and gegen(b1, b2): weicht = True
                    elif b1['nach'] == b2['nach'] and b1['art'] != 'gerade' and b2['art'] == 'gerade': weicht = True
                elif kn['regel'] == 'ampel':                               # nur innerhalb derselben Phase nötig; dort: Abbieger weicht dem Geradeaus- und Rechtsverkehr
                    if b1['art'] == 'links' and b2['art'] != 'links': weicht = True
                    elif b1['nach'] == b2['nach'] and b1['art'] != 'gerade' and b2['art'] == 'gerade': weicht = True
                if weicht and i not in b2['weicht']: b1['weicht'].append(j)
        # Gleichstand ohne Regel (beide oder keiner weicht): kleinere Nummer hat Vorfahrt (Grundsatz 3)
        for i in ids:
            b1 = boegen[i]
            for j, _, _ in b1['feinde']:
                if j < i: continue
                b2 = boegen[j]; w12, w21 = j in b1['weicht'], i in b2['weicht']
                if w12 and w21: b2['weicht'].remove(i)
                if not w12 and not w21 and kn['regel'] != 'ampel': b2['weicht'].append(i); b2.setdefault('nach_nummer', []).append(i)      # keine StVO-Regel greift (spitzer Winkel): gezählt in V5b
    # Ampel-Phasen: zwei Achsen (stärkster Arm und sein Gegenüber; der Rest), Grün nach S8, Räumen 3 s, Versatz fest je Knoten
    phasen = {}
    for kn in knoten:
        if kn['regel'] != 'ampel': continue
        ids = BK[kn['id']]; rein = sorted({boegen[i]['von'][0] for i in ids}); dirs = {r: arm_von(r, kn['id']) for r in rein}
        a0 = max(rein, key=lambda r: (RANG[richtungen[r]['kl']], richtungen[r]['w'], -r))
        achse_a = {r for r in rein if dirs[r][0] * dirs[a0][0] + dirs[r][1] * dirs[a0][1] > .5 or dirs[r][0] * dirs[a0][0] + dirs[r][1] * dirs[a0][1] < -.5}
        achse_b = set(rein) - achse_a
        if not achse_b: kn['regel'] = 'vorfahrt'; continue
        sa = max(RANG[richtungen[r]['kl']] for r in achse_a); sb = max(RANG[richtungen[r]['kl']] for r in achse_b)
        ga, gb = (GRUEN['stark'], GRUEN['schwach']) if sa > sb else (GRUEN['schwach'], GRUEN['stark']) if sb > sa else (GRUEN['gleich'], GRUEN['gleich'])
        pa = [i for i in ids if boegen[i]['von'][0] in achse_a]; pb = [i for i in ids if boegen[i]['von'][0] in achse_b]
        umlauf = ga + gb + 2 * RAEUMEN; vs = (kn['id'] * 7.31) % umlauf
        phasen[kn['id']] = dict(umlauf=umlauf, versatz=round(vs, 2), phasen=[dict(gruen=pa, von=0.0, bis=ga), dict(gruen=pb, von=ga + RAEUMEN, bis=ga + RAEUMEN + gb)])
        # weichen nur gegenüber Feinden derselben Phase, sonst trennt die Ampel
        ph = {i: 0 for i in pa}; ph.update({i: 1 for i in pb})
        for i in ids: boegen[i]['weicht'] = [j for j in boegen[i]['weicht'] if ph.get(j) == ph.get(i)]
    # Gelb 3 s am Ende jedes Grüns (in der Grünzeit enthalten; wer noch halten kann, hält). Nahe Ampeln (unter 150 m) laufen versetzt um die Fahrzeit bei 50 km/h (einfache Grüne Welle)
    amp = sorted(phasen)
    for x in range(len(amp)):
        for y in range(x + 1, len(amp)):
            a_, b_ = knoten[amp[x]], knoten[amp[y]]; d = math.hypot(a_['x'] - b_['x'], a_['y'] - b_['y'])
            if d < 150 and phasen[amp[y]]['umlauf'] == phasen[amp[x]]['umlauf']: phasen[amp[y]]['versatz'] = round((phasen[amp[x]]['versatz'] + d / (50 / 3.6)) % phasen[amp[y]]['umlauf'], 2); phasen[amp[y]]['welle'] = amp[x]
    for P_ in phasen.values(): P_['gelb'] = 3.0

    # ---------- Parken am Bordstein ----------
    parken = []
    sperr = []
    if H:
        for d in H.get('durchfahrten', []): sperr.append(Polygon(d['kasten']).buffer(2.0))
        for k in H.get('koerper', []):                                    # Tore der Sonderbauten (Kesselhaus, Auftrag 2026-11-18-1705): nicht vor dem Torbogen parken (StVO § 12 (3) Nr. 3, Grundstücksein- und -ausfahrt)
            if k.get('rolle') == 'torbogen': sperr.append(Polygon(k['p']).buffer(4.0))
        tp = {}                                                           # großes Werkstor zwischen zwei Torpfeilern (Auftrag 2026-11-18-1741: Tor 12 m): ganze Torbreite gesperrt
        for k in H.get('koerper', []):
            if k.get('rolle') == 'torpfeiler': tp.setdefault(k.get('sonder'), []).append(Polygon(k['p']))
        for g in tp.values(): sperr.append(shapely.union_all(g).convex_hull.buffer(4.0))
    for kn in knoten:                                                    # StVO § 12 (1): nicht 10 m vor Lichtzeichen (hier rund um den Ampelknoten)
        if kn['regel'] == 'ampel': sperr.append(Point(kn['x'], kn['y']).buffer(kn['r'] + 10.0))
    sperr_baum = STRtree(sperr) if sperr else None
    bogen_linien = [LineString(b['p']) for b in boegen if len(b['p']) >= 2]; bogen_baum = STRtree(bogen_linien)     # kein Parkplatz, an dem ein Abbieger vorbeistreift
    for r in richtungen:
        if not r['park']: continue
        sp = r['spuren'][-1]; pts = sp['p']
        if len(pts) < 2: continue
        info_w = r['w']; aussen = info_w / 2 + 0.2 - sp['d']          # Mitte des Autos 0,2 m außerhalb der Fahrbahnkante: halb auf dem Gehweg
        q = parallel(pts, aussen + 0.0) if aussen > 0 else pts; Lq = laenge(q)
        s = PARK_KNOTEN + 2.75
        while s + 2.75 <= Lq - PARK_KNOTEN:
            P = LineString(q).interpolate(s); t = LineString(q).interpolate(min(Lq, s + 1)); dx, dy = t.x - P.x, t.y - P.y; l = math.hypot(dx, dy) or 1
            pt = Point(P.x, P.y)
            nah_bogen = any(bogen_linien[int(i)].distance(pt) < 2.6 for i in bogen_baum.query(pt.buffer(2.7)))     # 2,6 m: halbe Breiten und Ausschwenken im Bogen
            L_ = LineString(q); h1 = L_.interpolate(max(0, s - 6)); h2 = L_.interpolate(s); h3 = L_.interpolate(min(Lq, s + 6))     # nicht in Kurven: dort schneidet der fahrende Wagen die Ecke
            w1, w2 = math.atan2(h2.y - h1.y, h2.x - h1.x), math.atan2(h3.y - h2.y, h3.x - h2.x); knick = abs(math.degrees(math.atan2(math.sin(w2 - w1), math.cos(w2 - w1))))
            nah_bogen = nah_bogen or knick > 8
            if not nah_bogen and not (sperr_baum and any(sperr[int(i)].contains(pt) for i in sperr_baum.query(pt))):
                parken.append(dict(id='B%d' % len(parken), art='parken', x=round(P.x, 2), y=round(P.y, 2), a=round(math.atan2(dy / l, dx / l), 3), richtung=r['id'], s=round(s, 1), kl=r['kl']))
            s += PARK_LANG
    return dict(version=1, einheit='m', knoten=knoten, richtungen=richtungen, boegen=boegen, phasen={str(k): v for k, v in phasen.items()}, parken=parken,
                kanten=[dict(a=e['a'], b=e['b'], strasse=ST[e['k']]['n']) for e in KANTEN])


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/spurnetz.json'
    hp = a[a.index('--haeuser') + 1] if '--haeuser' in a else 'art/karte3/stadt-haeuser/haeuser.json'
    K = json.load(open('art/karte3/karte.json')); H = json.load(open(hp)) if os.path.exists(hp) else None
    N = baue(K, H)
    json.dump(N, open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
    c = collections.Counter(k['regel'] for k in N['knoten']); ar = collections.Counter(b['art'] for b in N['boegen'])
    print(json.dumps(dict(knoten=len(N['knoten']), regel=dict(c), richtungen=len(N['richtungen']), spuren=sum(len(r['spuren']) for r in N['richtungen']),
                          spur_km=round(sum(s['l'] for r in N['richtungen'] for s in r['spuren']) / 1000, 1), boegen=len(N['boegen']), art=dict(ar),
                          ampeln=len(N['phasen']), parken=len(N['parken'])), ensure_ascii=False))
