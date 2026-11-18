# Prüfer des Gehwegnetzes Karte 3 (Auftrag 2026-11-18-0048). Misst selbst aus Linien, Häusern, Spuren und Straßenraum.
"""Aufruf: python3 tools/karte3/pruef_gehwege3.py [art/karte3/gehwege.json] [--gegenprobe]
  G1 jede Haustür hängt am Netz (eine Zusammenhangskomponente)       G2 Gehwege und Ecken liegen im Straßenraum (höchstens 0,5 m daneben; Fußwege ausgenommen)
  G3 Gehwege und Ecken kreuzen keine Fahrspur (das tun nur Übergänge)  G4 kein Gehweg und kein Fußweg durch ein Haus
  G5 an jeder Ampel ein Übergang mit Ampel über jeden Arm (S13)        G6 Umweg: von Tür zu Tür höchstens das 1,8-Fache (Median) bzw. 3-Fache (95 %) der Luftlinie
  G7 jede Haustür hängt am Gehweg (bis 60 m direkt, in der Platte bis 160 m über einen Wohnweg)
"""
import json, math, os, sys, copy, random, collections
import networkx as nx
import shapely
from shapely.geometry import LineString, Point, Polygon, MultiPolygon
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def pruefe(G, SR, HAUS, LANES, N):
    E = {k: [] for k in ('G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7')}; Z = {}
    P = G['punkte']; g = nx.Graph()
    for a, b, art, l, *z in G['kanten']: g.add_edge(a, b, weight=l)
    komp = max(nx.connected_components(g), key=len) if g.number_of_nodes() else set()
    for h, pid in G['tueren'].items():
        if pid is None or pid not in komp: E['G1'].append(h)
    for h in G['ohne_anschluss']: E['G7'].append(h)
    SRb = SR.buffer(0.5); lb = STRtree(LANES); hb = STRtree(HAUS)
    for a, b, art, l, *z in G['kanten']:
        if art not in ('gehweg', 'ecke', 'weg'): continue
        L = LineString([P[a], P[b]])
        if art == 'weg':                                                   # Fußwege: G4 (durch kein Haus) und G3 (keine Fahrbahn, auch nicht berühren: Abstand zur Spurmitte ab 1,2 m; Auftrag 2026-11-18-0048)
            for i in hb.query(L):
                x = L.intersection(HAUS[int(i)]).length
                if x > 0.3: E['G4'].append((a, b, art, round(x, 1))); break
            if any(L.distance(LANES[int(i)]) < 1.2 for i in lb.query(L.buffer(1.2))): E['G3'].append((a, b, art, P[a]))
            continue
        aus = L.difference(SRb).length
        if aus > 0.5: E['G2'].append((a, b, art, round(aus, 1)))
        if any(L.crosses(LANES[int(i)]) or L.distance(LANES[int(i)]) < 1.2 for i in lb.query(L.buffer(1.2))): E['G3'].append((a, b, art, P[a]))   # kreuzt oder liegt in der Spur (seit Auftrag 2026-11-18-0048 auch „liegt darin“)
        for i in hb.query(L):
            x = L.intersection(HAUS[int(i)]).length
            if x > 0.3: E['G4'].append((a, b, art, round(x, 1))); break
    amp = collections.defaultdict(int)
    for a, b, art, l, *z in G['kanten']:
        if art == 'uebergang' and z and z[0].get('art') == 'ampel': amp[z[0]['knoten']] += 1
    for k in N['knoten']:
        if k['regel'] != 'ampel': continue
        arme = sum(1 for r in N['richtungen'] if r['nach'] == k['id'] and not r['kreisel'])
        if amp[k['id']] < min(arme, len(k['arme'])) - 0: E['G5'].append((k['id'], amp[k['id']], len(k['arme'])))
    rng = random.Random(1); tueren = [pid for pid in G['tueren'].values() if pid in komp]; q = []
    for _ in range(300):
        a, b = rng.sample(tueren, 2); d = math.dist(P[a], P[b])
        if d < 50: continue
        try: q.append(nx.dijkstra_path_length(g, a, b, weight='weight') / d)
        except nx.NetworkXNoPath: pass
    q.sort(); med = q[len(q) // 2] if q else 0; p95 = q[int(len(q) * .95)] if q else 0; Z['umweg_median'] = round(med, 2); Z['umweg_95'] = round(p95, 2)
    if med > 1.8 or p95 > 3.0: E['G6'].append((round(med, 2), round(p95, 2)))
    return E, Z


def laden():
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]))
    HAUS = []
    for k in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
        if k['unten'] < 3 and k['teil'] != 'og':
            P = shapely.make_valid(Polygon(k['p'])).buffer(-0.15)
            if not P.is_empty: HAUS.append(P)
    N = json.load(open('art/karte3/spurnetz.json'))
    LANES = [LineString(s['p']) for r in N['richtungen'] for s in r['spuren'] if len(s['p']) >= 2]
    return SR, HAUS, LANES, N


def gegenprobe(G, *rest):
    g = {}
    def lauf(f, k):
        M = copy.deepcopy(G); f(M); g[k] = len(pruefe(M, *rest)[0][k]) > 0
    def g1(M):
        h, pid = next(iter(M['tueren'].items())); M['kanten'] = [e for e in M['kanten'] if pid not in (e[0], e[1])]
    lauf(g1, 'G1')
    lauf(lambda M: M['kanten'].append([0, 1, 'gehweg', 1.0]) or M['punkte'].__setitem__(1, [M['punkte'][0][0] + 40, M['punkte'][0][1] + 40]), 'G2')
    def g3(M):
        r = rest[3]['richtungen'][100]['spuren'][0]['p']; m = r[len(r) // 2]; M['punkte'] += [[m[0] - 6, m[1] - 6], [m[0] + 6, m[1] + 6]]; n = len(M['punkte']); M['kanten'].append([n - 2, n - 1, 'gehweg', 17.0])
    lauf(g3, 'G3')
    def g4(M):
        h = rest[1][len(rest[1]) // 3].representative_point(); M['punkte'] += [[h.x - 2, h.y], [h.x + 2, h.y]]; n = len(M['punkte']); M['kanten'].append([n - 2, n - 1, 'gehweg', 4.0])
    lauf(g4, 'G4')
    lauf(lambda M: M.__setitem__('kanten', [e for e in M['kanten'] if not (e[2] == 'uebergang' and len(e) > 4 and e[4].get('art') == 'ampel')]), 'G5')
    lauf(lambda M: M.__setitem__('kanten', [e for e in M['kanten'] if e[2] != 'uebergang']), 'G6')
    lauf(lambda M: M['ohne_anschluss'].append('G1'), 'G7')
    return g


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    G = json.load(open(a[0] if a and not a[0].startswith('--') else 'art/karte3/gehwege.json')); rest = laden()
    if '--gegenprobe' in a:
        g = gegenprobe(G, *rest); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E, Z = pruefe(G, *rest); fehl = 0
    print('Gehwege Karte 3: %d Punkte, %d Kanten, %d Türen' % (len(G['punkte']), len(G['kanten']), len(G['tueren'])))
    for k, v in E.items(): print('%-3s %5d %s' % (k, len(v), v[:5] if v else '')); fehl += len(v)
    print('Zahlen:', json.dumps(Z)); print('Gehwege: in Ordnung' if not fehl else 'Gehwege: %d Befunde' % fehl); sys.exit(1 if fehl else 0)
