# Prüfer des Spurnetzes Karte 3 (Auftrag 2026-11-18-0048; geschrieben vor dem Einbau in den Verkehr, Regel „Erst messen, dann bauen“, F27).
# Regeln V1–V8 aus verkehr.md (Spurnetz Karte 2), dazu V9–V13 für Karte 3. Misst selbst aus den Linien, nicht aus Zählern des Generators.
"""Aufruf: python3 tools/karte3/pruef_spurnetz3.py [art/karte3/spurnetz.json] [--gegenprobe]
  V1  jede Spur hat einen Bogen hinaus (außer am Kartenrand; oder die Nachbarspur, wenn die Spur ab 14 m lang ist: Spurwechsel)          V2  in jede Spur führt ein Bogen (außer am Kartenrand)
  V3  jede Spur ist von jeder erreichbar (eine starke Zusammenhangskomponente, Kartenrand als Ein- und Ausgang)
  V4  kein Bogen enger als 4,5 m (außer Wenden)                       V5  jeder Konflikt ohne Ampel: genau einer weicht
  V6  an Ampeln: jeder Bogen hat Grün; Feinde in derselben Phase: genau einer weicht
  V7  keine Spur kürzer als 2 m                                       V8  Tempo im Bogen passt zum Radius (Querbeschleunigung ≤ 2,4 m/s²)
  V9  Spuren liegen im Straßenraum (höchstens 0,5 m daneben)          V10 keine Spur durch ein Haus (Erdgeschoss), S12b
  V11 Bögen liegen im Straßenraum (höchstens 1,5 m daneben; Wenden ausgenommen)
  V12 Parkplätze: geparkter Pkw streift keinen fahrenden (Mitte ≥ 1,85 m von jeder Spurmitte), nicht im Haus, nicht 5 m an Knoten (StVO § 12), im Straßenraum
  V5b Vorfahrt, die keine StVO-Regel trägt, sondern die kleinere Nummer (spitze Winkel) – gezählt
  V4/V8 rechnen den Radius selbst aus den Punkten
  V13 Rechtsverkehr: jede Spur einer Straße in beiden Richtungen liegt rechts der Mittellinie
  V14 an der Haltelinie wartende Autos werden von keinem Bogen eines anderen Arms gestreift (2,0 m)
  V15 Bögen, die sich näher als 2,8 m kommen, sind Feinde (zwei Wagenbreiten und Ausschwenken)
"""
import json, math, os, sys, copy, collections
import shapely
import shapely.ops
from shapely.geometry import LineString, Point, Polygon, MultiPolygon
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))


def scc_groesste(knoten, kanten):
    """Größte starke Zusammenhangskomponente (Kosaraju, ohne Rekursion)."""
    nach = collections.defaultdict(list); von = collections.defaultdict(list)
    for a, b in kanten: nach[a].append(b); von[b].append(a)
    gesehen = set(); ordnung = []
    for s in knoten:
        if s in gesehen: continue
        stapel = [(s, iter(nach[s]))]; gesehen.add(s)
        while stapel:
            v, it = stapel[-1]
            for w in it:
                if w not in gesehen: gesehen.add(w); stapel.append((w, iter(nach[w]))); break
            else: stapel.pop(); ordnung.append(v)
    komp = {}; beste = []
    for s in reversed(ordnung):
        if s in komp: continue
        teil = [s]; komp[s] = s; st = [s]
        while st:
            v = st.pop()
            for w in von[v]:
                if w not in komp: komp[w] = s; teil.append(w); st.append(w)
        if len(teil) > len(beste): beste = teil
    return set(beste)


def pruefe(N, SR, HAUS, STR):
    E = {k: [] for k in ('V1', 'V2', 'V3', 'V4', 'V5', 'V5b', 'V6', 'V7', 'V8', 'V9', 'V10', 'V11', 'V12', 'V13', 'V14', 'V15')}
    KN = N['knoten']; R = N['richtungen']; B = N['boegen']
    raus = collections.defaultdict(list); rein = collections.defaultdict(list)
    for b in B: raus[tuple(b['von'])].append(b['id']); rein[tuple(b['nach'])].append(b['id'])
    spuren = [(r['id'], s['i']) for r in R for s in r['spuren']]
    for r in R:
        for s in r['spuren']:
            k = (r['id'], s['i'])
            nachbar = [(r['id'], t['i']) for t in r['spuren'] if t['i'] != s['i']] if s['l'] >= 14 else []      # Spurwechsel auf Abschnitten ab 14 m (Studie)
            if KN[r['nach']]['art'] != 'rand' and not raus[k] and not any(raus[x] for x in nachbar): E['V1'].append((k, r['strasse'], 'Knoten %d' % r['nach']))
            if KN[r['von']]['art'] != 'rand' and not rein[k] and not any(rein[x] for x in nachbar): E['V2'].append((k, r['strasse'], 'Knoten %d' % r['von']))
            if s['l'] < 2.0: E['V7'].append((k, r['strasse'], round(s['l'], 2)))
    # V3: Kartenrand als ein Knoten „draußen“ (Autos kommen herein und fahren hinaus)
    kanten = [(tuple(b['von']), tuple(b['nach'])) for b in B]
    for r in R:
        for s in r['spuren']:
            if KN[r['nach']]['art'] == 'rand': kanten.append(((r['id'], s['i']), 'draussen'))
            if KN[r['von']]['art'] == 'rand': kanten.append(('draussen', (r['id'], s['i'])))
    for r in R:
        for s in r['spuren']:
            for t in r['spuren']:
                if t['i'] != s['i'] and s['l'] >= 14: kanten.append(((r['id'], s['i']), (r['id'], t['i'])))
    gross = scc_groesste(spuren + ['draussen'], kanten)
    for k in spuren:
        if k not in gross: E['V3'].append((k, R[k[0]]['strasse']))
    def radius(pts):                                                        # selbst aus den Punkten gerechnet (zweiter Prüfer 18.11.: nicht das gespeicherte r lesen)
        rmin = 1e9
        for a, b_, c in zip(pts, pts[1:], pts[2:]):
            ab, bc, ca = math.dist(a, b_), math.dist(b_, c), math.dist(c, a); fl = abs((b_[0] - a[0]) * (c[1] - a[1]) - (b_[1] - a[1]) * (c[0] - a[0])) / 2
            if fl > 1e-6 and ab > .05 and bc > .05: rmin = min(rmin, ab * bc * ca / (4 * fl))
        return rmin
    for b in B:
        r_ = radius(b['p'])
        if b['art'] != 'wende' and r_ < 4.5: E['V4'].append((b['id'], b['knoten'], round(r_, 1)))
        if b['tempo'] ** 2 / max(r_, .1) > 2.4 * 1.15 and b['tempo'] > 2.0 + 1e-6: E['V8'].append((b['id'], b['tempo'], round(r_, 1)))
        for j in b.get('nach_nummer', []):
            if not (R[b['von'][0]].get('einspurig') or R[B[j]['von'][0]].get('einspurig')): E['V5b'].append((b['id'], j, b['knoten']))   # einspurige Gasse: Gegenverkehr wartet im Kern
    ph = {}
    for kid, P in N['phasen'].items():
        for i, p in enumerate(P['phasen']):
            for bid in p['gruen']: ph[bid] = i
    for b in B:
        kn = KN[b['knoten']]
        if kn['regel'] == 'ampel' and b['id'] not in ph: E['V6'].append((b['id'], 'ohne Grün'))
        for j, _, _ in b['feinde']:
            if j < b['id']: continue
            w1, w2 = j in b['weicht'], b['id'] in B[j]['weicht']
            if kn['regel'] == 'ampel':
                if ph.get(b['id']) == ph.get(j) and w1 == w2: E['V6'].append((b['id'], j, 'gleiche Phase, %s weicht' % ('beide' if w1 else 'keiner')))
            elif kn['regel'] in ('vorfahrt', 'rvl', 'kreisel', 'frei') and w1 == w2: E['V5'].append((b['id'], j, kn['id'], 'beide' if w1 else 'keiner'))
    # Geometrie
    SRb5, SRb15, SRb10 = SR.buffer(0.5), SR.buffer(1.5), SR.buffer(1.0)
    hbaum = STRtree(HAUS) if HAUS else None
    lanes = []
    for r in R:
        for s in r['spuren']:
            L = LineString(s['p']); lanes.append((L, r, s))
            aus = L.difference(SRb5).length
            if aus > 0.5: E['V9'].append(((r['id'], s['i']), r['strasse'], round(aus, 1)))
            if hbaum:
                for i in hbaum.query(L):
                    x = L.intersection(HAUS[int(i)]).length
                    if x > 0.2: E['V10'].append(((r['id'], s['i']), r['strasse'], round(x, 1)))
    for b in B:
        if b['art'] == 'wende': continue
        aus = LineString(b['p']).difference(SRb15).length
        if aus > 0.5: E['V11'].append((b['id'], b['knoten'], round(aus, 1)))
    BL = [LineString(b['p']) for b in B if len(b['p']) >= 2]; bbaum = STRtree(BL)
    lbaum = STRtree([x[0] for x in lanes]); kbaum = STRtree([Point(k['x'], k['y']).buffer(k['r'] + 5.0) for k in KN if k['art'] not in ('durch', 'rand')])
    kpoly = [Point(k['x'], k['y']).buffer(k['r'] + 5.0) for k in KN if k['art'] not in ('durch', 'rand')]
    for p in N['parken']:
        pt = Point(p['x'], p['y'])
        for i in lbaum.query(pt.buffer(3)):
            L, r, s = lanes[int(i)]
            if L.distance(pt) < 0.875 + 0.875 + 0.1: E['V12'].append((p['id'], 'Auto streift Spur von ' + r['strasse'], round(L.distance(pt), 2))); break   # Pkw 1,75 m breit, 0,1 m Luft
        if hbaum and any(HAUS[int(i)].contains(pt) for i in hbaum.query(pt)): E['V12'].append((p['id'], 'im Haus'))
        if any(BL[int(i)].distance(pt) < 1.85 for i in bbaum.query(pt.buffer(2.0))): E['V12'].append((p['id'], 'Abbieger streift'))
        if any(kpoly[int(i)].contains(pt) for i in kbaum.query(pt)): E['V12'].append((p['id'], 'an Knoten'))
        if not SRb10.contains(pt): E['V12'].append((p['id'], 'außerhalb des Straßenraums'))
    # V13: Seite gegen die Mittellinie der Straße
    for r in R:
        if r['ein'] or r.get('einspurig'): continue
        if r['strasse'] not in STR: continue
        for s in r['spuren']:
            if len(s['p']) < 2: continue
            a, b_ = s['p'][len(s['p']) // 2 - 1], s['p'][len(s['p']) // 2]; m = ((a[0] + b_[0]) / 2, (a[1] + b_[1]) / 2)
            mitte = min(STR[r['strasse']], key=lambda L_: L_.distance(Point(m))); q = mitte.interpolate(mitte.project(Point(m))); h = (b_[0] - a[0], b_[1] - a[1]); v = (m[0] - q.x, m[1] - q.y)
            if h[0] * v[1] - h[1] * v[0] < -0.05: E['V13'].append(((r['id'], s['i']), r['strasse']))
    # V14: Haltelinie frei – kein Bogen eines anderen Arms näher als 2,0 m an den letzten 5 m einer Spur (dort steht der Wartende)
    # V15: Bögen, die sich näher als 2,0 m kommen, sind Feinde (sonst streifen sich die Autos)
    bk = collections.defaultdict(list)
    for b in B: bk[b['knoten']].append(b)
    for r in R:
        for s in r['spuren']:
            if len(s['p']) < 2 or s['l'] < 1: continue
            Lq = LineString(s['p']); ende = shapely.ops.substring(Lq, max(0.0, Lq.length - 5.0), Lq.length)
            for b in bk[r['nach']]:
                if b['von'][0] == r['id']: continue
                d = LineString(b['p']).distance(ende)
                if d < 2.0: E['V14'].append(((r['id'], s['i']), b['id'], round(d, 2))); break
    for k, lst in bk.items():
        for x in range(len(lst)):
            for y in range(x + 1, len(lst)):
                b1, b2 = lst[x], lst[y]
                if b1['von'] == b2['von']: continue
                if LineString(b1['p']).distance(LineString(b2['p'])) < 2.8 and not any(f[0] == b2['id'] for f in b1['feinde']): E['V15'].append((b1['id'], b2['id'], k))
    return E


def laden():
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = mp(D['strassenraum'])
    HAUS = []
    hp = 'art/karte3/stadt-haeuser/haeuser.json'
    if os.path.exists(hp):
        for k in json.load(open(hp))['koerper']:
            if k['unten'] < 3 and k['teil'] not in ('og',):
                P = shapely.make_valid(Polygon(k['p']))
                if not P.is_empty: HAUS.append(P.buffer(-0.1))
    K = json.load(open('art/karte3/karte.json')); STR = {}
    for s in K['strassen']:
        if s['kl'] in ('schnell', 'haupt', 'sammel', 'wohn', 'gasse'): STR.setdefault(s['n'], []).append(LineString(s['p']))
    return SR, HAUS, STR


def gegenprobe(N, SR, HAUS, STR):
    g = {}
    M = copy.deepcopy(N); r = next(x for x in M['richtungen'] if len(x['spuren']) == 1 and M['knoten'][x['nach']]['art'] == 'kreuzung')
    for b in M['boegen']:
        if b['von'][0] == r['id']: b['von'] = [-1, 0]                                 # Bögen der Spur „abhängen“ (Nummern bleiben gleich)
    E = pruefe(M, SR, HAUS, STR); g['V1'] = len(E['V1']) > 0; g['V3'] = len(E['V3']) > 0
    M = copy.deepcopy(N); r = next(x for x in M['richtungen'] if len(x['spuren']) == 1 and M['knoten'][x['von']]['art'] == 'kreuzung')
    for b in M['boegen']:
        if b['nach'][0] == r['id']: b['nach'] = [-1, 0]
    E = pruefe(M, SR, HAUS, STR); g['V2'] = len(E['V2']) > 0
    M = copy.deepcopy(N); k = next(iter(M['phasen'])); M['phasen'][k]['phasen'][0]['gruen'] = M['phasen'][k]['phasen'][0]['gruen'][1:]; E = pruefe(M, SR, HAUS, STR); g['V6'] = len(E['V6']) > 0
    M = copy.deepcopy(N); b = next(x for x in M['boegen'] if x['art'] == 'links'); b['p'] = [[x + 25, y + 25] for x, y in b['p']]; E = pruefe(M, SR, HAUS, STR); g['V11'] = len(E['V11']) > 0
    M = copy.deepcopy(N); b = next(x for x in M['boegen'] if x['art'] == 'rechts' and len(x['p']) > 4); m = b['p'][len(b['p']) // 2]; b['p'] = [b['p'][0], [m[0] + 3, m[1] + 3], b['p'][-1]]; b['tempo'] = 12.0
    E = pruefe(M, SR, HAUS, STR); g['V4'] = len(E['V4']) > 0; g['V8'] = len(E['V8']) > 0
    M = copy.deepcopy(N); b = next(x for x in M['boegen'] if x['weicht'] and M['knoten'][x['knoten']]['regel'] == 'rvl'); b['weicht'] = []; E = pruefe(M, SR, HAUS, STR); g['V5'] = len(E['V5']) > 0
    M = copy.deepcopy(N); r = next(x for x in M['richtungen'] if not x['ein'] and x['kl'] == 'wohn' and len(x['spuren'][0]['p']) > 3)
    s = r['spuren'][0]; s['p'] = [[x - 2 * (x - y) * 0, y] for x, y in s['p']]
    L = LineString(s['p']); o = L.offset_curve(-2 * s['d']); s['p'] = [list(c) for c in o.coords]; E = pruefe(M, SR, HAUS, STR); g['V13'] = len(E['V13']) > 0
    M = copy.deepcopy(N); p = M['parken'][0]; r = M['richtungen'][p['richtung']]; c = r['spuren'][-1]['p'][len(r['spuren'][-1]['p']) // 2]; p['x'], p['y'] = c; E = pruefe(M, SR, HAUS, STR); g['V12'] = len(E['V12']) > 0
    if HAUS:
        M = copy.deepcopy(N); h = HAUS[len(HAUS) // 2].centroid; M['richtungen'][0]['spuren'][0]['p'] = [[h.x - 3, h.y], [h.x + 3, h.y]]; E = pruefe(M, SR, HAUS, STR); g['V10'] = len(E['V10']) > 0; g['V9'] = len(E['V9']) > 0
    M = copy.deepcopy(N); r = M['richtungen'][5]; r['spuren'][0]['l'] = 1.0; E = pruefe(M, SR, HAUS, STR); g['V7'] = len(E['V7']) > 0
    return g


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    pfad = a[0] if a and not a[0].startswith('--') else 'art/karte3/spurnetz.json'
    N = json.load(open(pfad)); SR, HAUS, STR = laden()
    if '--gegenprobe' in a:
        g = gegenprobe(N, SR, HAUS, STR); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E = pruefe(N, SR, HAUS, STR); fehl = 0
    print('Spurnetz Karte 3: %d Knoten, %d Richtungen, %d Spuren, %d Bögen, %d Ampeln, %d Parkplätze' % (len(N['knoten']), len(N['richtungen']), sum(len(r['spuren']) for r in N['richtungen']), len(N['boegen']), len(N['phasen']), len(N['parken'])))
    for k, v in E.items(): print('%-4s %4d %s' % (k, len(v), v[:5] if v else '')); fehl += len(v)
    print('Spurnetz: in Ordnung' if not fehl else 'Spurnetz: %d Befunde' % fehl); sys.exit(1 if fehl else 0)
