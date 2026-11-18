# Vorbild: SB2 (Netz als Graph), S13 (Übergänge an jeder Ampel) – Gehwegnetz für Karte 3 (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-simulation-k3.md).
# verbindungen.md Abschnitt 3, „Wege“: Gehwege mit Ecken und Übergängen; jeder Übergang gehört zu Fahrspur und Gehweg. Neu für Karte 3.
"""Aufruf: python3 tools/karte3/gehwege3.py [--aus art/karte3/gehwege.json]

Baut aus den Straßenlinien (karte.json) und den Häusern (stadt-haeuser/haeuser.json):
  punkte   Knoten des Gehwegnetzes (Meter)
  kanten   [a, b, art, länge, zusatz]: art = gehweg (entlang der Straße, auf der äußeren Hälfte des Gehwegs, weil am Bordstein geparkt wird),
           ecke (um die Straßenecke), uebergang (über einen Arm am Knoten; an Ampeln mit der Phase, in der der Arm Rot hat), weg (Fußweg, Park),
           tuer (Haustür zum nächsten Gehweg)
Ohne Ampel ist ein Übergang frei: wer geht, wartet auf eine Lücke (wie SUMO: nur, wenn der Übergang für die ganze Querungszeit frei bleibt).
"""
import json, math, os, sys, collections
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'karte3'))
import spurnetz3 as SN


def baue(K, H, N):
    ST, KN, KANTEN, ARME = SN.graph(K)
    P = []; E = []; idx = {}
    def punkt(x, y):
        k = (round(x, 1), round(y, 1))
        if k not in idx: idx[k] = len(P); P.append([k[0], k[1]])
        return idx[k]
    def kante(a, b, art, z=None):
        if a == b: return
        E.append([a, b, art, round(math.dist(P[a], P[b]), 2)] + ([z] if z is not None else []))
    regel = {k['id']: k for k in N['knoten']}
    phasen = N.get('phasen', {})
    # Abstand der Gehweg-Enden vom Knoten: halbe größte Fahrbahn + Gehweg (dort liegt die Ecke)
    t_knoten = {}
    for n, arme in ARME.items():
        t_knoten[n] = 0.0 if len(arme) <= 1 else max(ST[KANTEN[ki]['k']]['w'] / 2 + ST[KANTEN[ki]['k']]['sw'] for ki, _ in arme) + 0.5
        if len(arme) == 2: t_knoten[n] = 0.0
    enden = collections.defaultdict(list)          # knoten -> [(arm-kante, seite ±1, punkt-id, richtung vom Knoten weg)]
    for i, e in enumerate(KANTEN):
        s = ST[e['k']]; off = s['w'] / 2 + max(s['sw'] * 0.5, s['sw'] - 0.6)
        L = LineString(e['p']); ta, tb = t_knoten[e['a']], t_knoten[e['b']]
        if L.length - ta - tb < 1.0: ta = tb = max(0.0, (L.length - 1.0) / 2)
        for seite in (1, -1):
            O = L.offset_curve(seite * off, join_style=2, mitre_limit=3.0)
            if O.geom_type != 'LineString': O = max(O.geoms, key=lambda g: g.length)
            q = SN.stueck(list(O.coords), ta * O.length / max(L.length, 1e-6), O.length - tb * O.length / max(L.length, 1e-6))
            ids = [punkt(*c) for c in q]
            for a, b in zip(ids, ids[1:]): kante(a, b, 'gehweg')
            # „außen rechts“: vom Knoten weg gesehen rechts (seite +1 ist rechts der Linienrichtung a → b; am Ende b kehrt sich das um)
            enden[e['a']].append((i, seite == 1, ids[0], q[1] if len(q) > 1 else q[0])); enden[e['b']].append((i, seite == -1, ids[-1], q[-2] if len(q) > 1 else q[-1]))
    uebergaenge = 0
    for n, lst in enden.items():
        k = regel.get(n, {}); x, y = KN[n]
        # Ecken: je zwei benachbarte Arme (nach Winkel um den Knoten) – die einander zugewandten Seiten verbinden
        arme = collections.defaultdict(list); innen = {}
        for i, rechts, pid, nachbar in lst: arme[i].append((rechts, pid)); innen[pid] = nachbar
        if len(arme) == 1:                          # Wendestelle oder Kartenrand: um das Ende herum
            (i, l), = arme.items()
            if k.get('art') != 'rand' and len(l) == 2: kante(l[0][1], l[1][1], 'uebergang', dict(knoten=n, art='frei')); uebergaenge += 1
            elif len(l) == 2: pass
            continue
        winkel = {i: math.atan2(sum(P[pid][1] for _, pid in l) / len(l) - y, sum(P[pid][0] for _, pid in l) / len(l) - x) for i, l in arme.items()}
        reihe = sorted(arme, key=lambda i: winkel[i])
        def ecke(p1, p2):                         # um die Ecke: beide Gehweglinien bis zu ihrem Schnittpunkt verlängern (bleibt auf dem Gehweg, schneidet keine Hausecke)
            a0, a1 = innen[p1], P[p1]; b0, b1 = innen[p2], P[p2]
            da = (a1[0] - a0[0], a1[1] - a0[1]); db = (b1[0] - b0[0], b1[1] - b0[1]); den = da[0] * db[1] - da[1] * db[0]
            if abs(den) > 1e-6 * (math.hypot(*da) * math.hypot(*db) + 1e-9):
                t = ((b1[0] - a1[0]) * db[1] - (b1[1] - a1[1]) * db[0]) / den; u = ((b1[0] - a1[0]) * da[1] - (b1[1] - a1[1]) * da[0]) / den
                c = (a1[0] + da[0] * t, a1[1] + da[1] * t)
                if t > 0 and u > 0 and math.dist(c, a1) < 25 and math.dist(c, b1) < 25: m = punkt(*c); kante(p1, m, 'ecke'); kante(m, p2, 'ecke'); return
            kante(p1, p2, 'ecke')
        if len(reihe) == 2:                         # Knick ohne Kreuzung: rechte Seite des einen an die linke des anderen und umgekehrt
            a_, b_ = reihe
            for r in (True, False):
                p1 = next((pid for rr, pid in arme[a_] if rr == r), None); p2 = next((pid for rr, pid in arme[b_] if rr != r), None)
                if p1 is not None and p2 is not None: ecke(p1, p2)
            continue
        for a_, b_ in zip(reihe, reihe[1:] + reihe[:1]):  # nach Winkel (y nach unten: steigender Winkel = im Uhrzeigersinn): rechte Seite von a an die linke von b
            p1 = next((pid for rr, pid in arme[a_] if rr), None); p2 = next((pid for rr, pid in arme[b_] if not rr), None)
            if p1 is not None and p2 is not None: ecke(p1, p2)
        # Übergänge: über jeden Arm (S13: an jeder Ampel; sonst frei an der Ecke)
        for i, l in arme.items():
            if len(l) != 2 or ST[KANTEN[i]['k']].get('kreisel'): continue
            l = sorted(l)          # über den Kreisring wird nicht gequert, nur über die Zufahrten
            z = dict(knoten=n, art='frei')
            if k.get('regel') == 'ampel' and str(n) in phasen:            # Fußgänger queren, wenn der Arm Rot hat: in der Phase, deren Grün diesen Arm nicht enthält
                ph = phasen[str(n)]; bog = {b['id']: b for b in N['boegen'] if b['knoten'] == n}
                kante_r = [r['id'] for r in N['richtungen'] if r['kante'] == i]
                for pi, p in enumerate(ph['phasen']):
                    if not any(bog[b]['von'][0] in kante_r for b in p['gruen'] if b in bog): z = dict(knoten=n, art='ampel', phase=pi); break
            kante(l[0][1], l[1][1], 'uebergang', z); uebergaenge += 1
    # Fußwege und Parkwege (Klassen weg, fuss): als Linien, Enden an den nächsten Gehweg (bis 15 m)
    baum_pts = None
    for s in K['strassen']:
        if s['kl'] not in ('weg', 'fuss'): continue
        ids = [punkt(*c) for c in s['p']]
        for a, b in zip(ids, ids[1:]): kante(a, b, 'weg')
    # Anschlüsse: Weg-Enden und Haustüren an das nächste Gehwegstück (Lot auf die Kante, neuer Punkt)
    geh = [(a, b) for a, b, art, *_ in E if art in ('gehweg', 'ecke', 'weg')]
    linien = [LineString([P[a], P[b]]) for a, b in geh]; baum = STRtree(linien)
    geh2 = [(a, b) for a, b, art, *_ in E if art in ('gehweg', 'ecke')]; linien2 = [LineString([P[a], P[b]]) for a, b in geh2]; baum2 = STRtree(linien2)
    def anschluss(x, y, art, rmax):
        pt = Point(x, y)
        if art == 'weg':                                   # Weg-Enden an den Gehweg, nicht an den eigenen Weg
            j = int(baum2.nearest(pt)); d = linien2[j].distance(pt)
            if d > rmax: return None
            q = linien2[j].interpolate(linien2[j].project(pt)); a, b = geh2[j]; m = punkt(q.x, q.y)
            if m not in (a, b): kante(a, m, 'gehweg'); kante(m, b, 'gehweg')
            return m, d
        j = baum.nearest(pt)
        if j is None: return None
        j = int(j); d = linien[j].distance(pt)
        if d > rmax: return None
        q = linien[j].interpolate(linien[j].project(pt)); a, b = geh[j]; m = punkt(q.x, q.y)
        if m not in (a, b): kante(a, m, 'gehweg'); kante(m, b, 'gehweg')
        return m, d
    for s in K['strassen']:
        if s['kl'] not in ('weg', 'fuss'): continue
        for e in (s['p'][0], s['p'][-1]):
            r = anschluss(e[0], e[1], 'weg', 15.0)
            if r: kante(punkt(*e), r[0], 'weg')
    tueren = {}
    for k_ in H['koerper']:
        t = k_.get('tuer')
        if t and k_['haus'] not in tueren: tueren[k_['haus']] = t
    ohne = []
    for h, t in tueren.items():
        r = anschluss(t[0], t[1], 'tuer', 60.0)
        if r: kante(punkt(*t), r[0], 'tuer', dict(haus=h))
        else:
            r = anschluss(t[0], t[1], 'tuer', 160.0)                 # Platte: Wohnweg quer über den Hof zum nächsten Gehweg (eigene Wahl, bis die Platte eigene Wege hat)
            if r: kante(punkt(*t), r[0], 'weg', dict(haus=h, wohnweg=True))
            else: ohne.append(h)
    # Fußwege (und kurze Gehweg-Enden) queren Fahrbahnen nur über einen Übergang (Auftrag 2026-11-18-0048, Befund des Fußgänger-Tests: 76 Fußwege liefen ohne Übergang über die Fahrbahn).
    # Fahrbahn = jede Spur-Mittellinie ± 1,6 m; das Stück des Wegs darin (+ 0,3 m je Seite) wird eine Kante 'uebergang' (art 'frei'), der Rest bleibt 'weg'.
    fahr = unary_union([LineString(q['p']).buffer(1.6) for r in N['richtungen'] for q in r['spuren']])
    neuE = []; geteilt = 0
    for e in E:
        if e[2] not in ('weg', 'gehweg', 'ecke'): neuE.append(e); continue
        L = LineString([P[e[0]], P[e[1]]]); x = L.intersection(fahr)
        if x.is_empty or x.length < 0.3: neuE.append(e); continue
        if e[2] != 'weg' and x.length > 6: neuE.append(e); continue     # Gehweg-Enden in der Fahrbahn (Fußgängerzone, die mitten auf eine Gasse trifft) ja; lange Gehwege neben einer fremden Spur nicht (Kaistraße/Wallring bei 745/1975 – Befund G3)
        teile = sorted([sorted((L.project(Point(g.coords[0])), L.project(Point(g.coords[-1])))) for g in getattr(x, 'geoms', [x]) if g.length > 0.05])
        zus = []
        for a_, b_ in teile:
            if zus and a_ - zus[-1][1] < 1.0: zus[-1][1] = max(zus[-1][1], b_)
            else: zus.append([a_, b_])
        cut = [(0.0, None)]
        for a_, b_ in zus: cut += [(max(0.0, a_ - 0.3), 'weg'), (min(L.length, b_ + 0.3), 'uebergang')]
        cut.append((L.length, 'weg'))
        ids = [punkt(*L.interpolate(t).coords[0]) if 0 < t < L.length else (e[0] if t == 0 else e[1]) for t, _ in cut]
        z = e[4] if len(e) > 4 else None
        for (t0, _), (t1, art), i0, i1 in zip(cut, cut[1:], ids, ids[1:]):
            if i0 == i1: continue
            if art == 'uebergang': neuE.append([i0, i1, 'uebergang', round(math.dist(P[i0], P[i1]), 2), dict(knoten=None, art='frei', weg=True)]); uebergaenge += 1
            else: neuE.append([i0, i1, e[2], round(math.dist(P[i0], P[i1]), 2)] + ([z] if z is not None else []))
        geteilt += 1
    E[:] = neuE; print('Fußwege an Fahrbahnen geteilt:', geteilt)
    return dict(version=1, einheit='m', punkte=P, kanten=E, tueren={h: idx.get((round(t[0], 1), round(t[1], 1))) for h, t in tueren.items()}, ohne_anschluss=ohne, uebergaenge=uebergaenge)


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/gehwege.json'
    K = json.load(open('art/karte3/karte.json')); H = json.load(open('art/karte3/stadt-haeuser/haeuser.json')); N = json.load(open('art/karte3/spurnetz.json'))
    G = baue(K, H, N); json.dump(G, open(aus, 'w'), separators=(',', ':'))
    c = collections.Counter(e[2] for e in G['kanten']); amp = sum(1 for e in G['kanten'] if e[2] == 'uebergang' and e[4]['art'] == 'ampel')
    print(json.dumps(dict(punkte=len(G['punkte']), kanten=dict(c), km=round(sum(e[3] for e in G['kanten'] if e[2] in ('gehweg', 'ecke', 'weg')) / 1000, 1),
                          uebergaenge=G['uebergaenge'], an_ampeln=amp, tueren=len(G['tueren']), ohne_anschluss=len(G['ohne_anschluss'])), ensure_ascii=False))
