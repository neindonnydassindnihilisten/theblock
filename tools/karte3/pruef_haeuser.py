# Vorbild: SB7, SB8, SB8b, SB12 – Prüfung der Häuser (Lieferung B, bauzettel-haeuser-b.md), vor der Häuser-Regel geschrieben (Auftrag 2026-11-17-1858).
"""Prüft eine Häuser-Datei (haeuser.py) gegen die Grundstücke eines Stands.

Aufruf: python3 tools/karte3/pruef_haeuser.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--hoehe art/karte3/l3/hoehe.npy] [--gegenprobe]
  H1  jeder Körper liegt ganz auf seinem Grundstück (höchstens 0,05 m² außerhalb)
  H2  Körper verschiedener Häuser überlappen nicht (über 0,05 m²)
  H3  jedes Haus hat eine Tür an seiner Wand; im Blockrand (Nutzung 30, 31, 32) höchstens 0,5 m vom Straßenraum, sonst höchstens 12 m (Vorgarten), Platte 100 m (Wohnwege fehlen noch)
  H4  Fußboden an der Tür höchstens 0,15 m über oder unter dem Gelände dort, sonst muss das Haus „stufe“ tragen
  H5  Geschosse und Höhe je Nutzung im Bereich (bauzettel-haeuser-b.md, architektur.md Abschnitt 1)
  H6  nur gemeldet: Anteil der Straßenfront mit Haus und Anteil leerer Grundstücke in 30, 31, 32 (Ziel 75 % und 2–6 %, erst in der ganzen Stadt aussagekräftig)
  H7  Blockrand: die Wand an der Straße liegt auf der Grundstückslinie (mindestens 90 % der Front des Grundstücks, auf 0,1 m)
  H8  Durchfahrt frei: im Kasten 3 m breit, 3,6 m hoch, durch das Haus hindurch, steht kein Körper unter 3,6 m
  H9  auf Hof-Grundstücken steht kein Haus
  H10 Ersatz-Grundstücke (Bahnhofsviertel: Probe-Teilung als Blockrand, Antwort 19:33): jedes liegt an der Straße
  H11 Platzhalter liegen ganz auf ihrer Sonderfläche
  H12 Zugang (Probe 2, Meldung 19:33 Bild 2): jede freie Fläche ab 60 m² im Inneren eines Blockrand-Blocks (30, 31, 32, 34) berührt den Straßenraum mit
      mindestens 2,5 m – über einen Hof an der Straße, ein Hoftor, eine Baulücke oder eine Durchfahrt (Erdgeschoss offen)
  H13 Haustiefe im Blockrand: mindestens 8 m, außer das Grundstück ist flacher und ganz bebaut (zweiter Prüfer 1.2)
  H14 Dach: viereckiges Eckhaus hat ein Satteldach mit First längs der Straße (traufständig, SB7); giebelständig nur bis 11,5 m Front (SB6: Altstadt 6–11 m)
  H15 Seitenflügel mindestens 4,9 m vor der Rückgrenze (Grenzstücke, die nicht Front sind und etwa parallel zur Front laufen), höchstens halbe Frontbreite
  H16 kein Resthof unter 5 m (Okay 19:41): jede freie Teilfläche eines bebauten Grundstücks über 2 m² hat eine Stelle mit 4,9 m Breite
  H6 ist ab 100 Blockrand-Grundstücken ein Fehler: Front bebaut unter 75 % oder leer nicht in 1,5–6,5 %.
Rückgabewert 1 bei Befund in H1–H5, H7–H16. Die Gegenprobe verfälscht je Prüfung ein Haus und verlangt, dass die Prüfung anschlägt."""
import json, sys, copy, numpy as np, shapely, shapely.ops
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box

BEREICH = {30: (3, 4, 10.5, 16), 31: (4, 5, 14.5, 19.5), 32: (3, 5, 11, 19.5), 33: (1, 2, 3.5, 8), 34: (4, 5, 11.5, 16), 35: (5, 18, 13.5, 51), 36: (1, 2, 5, 10), 37: (1, 1, 7, 13), 38: (5, 7, 18, 27), 39: (1, 6, 4, 25)}
BLOCKRAND = (30, 31, 32, 34)
PLATTE_STOCK = {'riegel': (5, 6), 'hochhaus': (10, 11, 18)}

def _front(P, SR, art):
    fr = P.boundary.intersection(SR)
    if art == 'durch':
        fs = [l for l in getattr(shapely.ops.linemerge(fr) if fr.geom_type == 'MultiLineString' else fr, 'geoms', [fr]) if l.geom_type == 'LineString']
        if fs: fr = max(fs, key=lambda l: l.length)
    return fr

def _ko(P): return [c for q in getattr(P, 'geoms', [P]) if q.geom_type == 'Polygon' for c in q.exterior.coords]

def _segs(L):
    for l in getattr(L, 'geoms', [L]):
        if l.geom_type == 'LineString':
            c = list(l.coords)
            for a, b in zip(c, c[1:]):
                if a != b: yield a, b

def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))

def pruefe(H, D, Z, M=3.0):
    SR = mp(D['strassenraum']).buffer(0.3); shapely.prepare(SR)
    G = {g['id']: g for g in D['grundstuecke']}; GP = {i: mp(g['p']) for i, g in G.items()}
    for r in H.get('ersatz_grund', []): GP[r['id']] = mp(r['p']); G[r['id']] = dict(id=r['id'], nutzung=r['nutzung'], art=r['art'], block=r['block'])
    ersetzt = {r['block'] for r in H.get('ersatz_grund', [])}
    for i in [i for i, g in G.items() if g['block'] in ersetzt and i < 900000]: del G[i]      # Bahnhofsviertel: die Probe-Teilung ersetzt das eine Grundstück je Block
    K = H['koerper']; P = [shapely.make_valid(Polygon(k['p'])) for k in K]
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    E = {k: [] for k in ('H1', 'H2', 'H3', 'H4', 'H5', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16')}
    haeuser = {}
    for i, k in enumerate(K):
        haeuser.setdefault(k['haus'], []).append(i)
        g = GP.get(k['grund'])
        if g is None: E['H1'].append((k['haus'], 'ohne Grundstück')); continue
        if P[i].difference(g.buffer(0.02)).area > 0.05: E['H1' if k['teil'] != 'platzhalter' else 'H11'].append((k['haus'], round(P[i].difference(g).area, 2)))
        if G[k['grund']]['art'] == 'hof': E['H9'].append(k['haus'])
    tree = shapely.STRtree(P)
    for i, j in zip(*tree.query(P, predicate='intersects')):
        if i < j and K[i]['haus'] != K[j]['haus'] and P[i].intersection(P[j]).area > 0.05: E['H2'].append((K[i]['haus'], K[j]['haus']))
    front_ges = front_haus = 0.0; leer = 0; bebaut_ids = {K[ii[0]]['grund'] for ii in haeuser.values()}
    for hid, ii in haeuser.items():
        k = K[ii[0]]; n = k['nutzung']; U = shapely.union_all([P[i] for i in ii])
        if k['teil'] == 'platzhalter': continue
        t = k.get('tuer')
        if not t or U.boundary.distance(Point(t)) > 0.3: E['H3'].append((hid, 'keine Tür an der Wand'))
        elif SR.distance(Point(t)) > (0.5 if n in BLOCKRAND else 100 if n == 35 else 12): E['H3'].append((hid, round(SR.distance(Point(t)), 1)))   # Platte: Wohnwege stehen noch nicht in den Daten
        if t:
            eg = min(K[i]['unten'] for i in ii)
            if abs(eg - hoehe(*t)) > 0.15 and not k.get('stufe'): E['H4'].append((hid, round(eg - hoehe(*t), 2)))
        lo, hi, a, b = BEREICH[n]; st = max(K[i]['stock'] for i in ii); ho = max(K[i]['oben'] for i in ii) - min(K[i]['unten'] for i in ii)
        if not (lo <= st <= hi and a <= ho <= b) or (n == 35 and st not in PLATTE_STOCK.get(k['teil'], (st,))) or any(K[i]['stock'] < 1 for i in ii): E['H5'].append((hid, st, round(ho, 1)))
        if n in BLOCKRAND:
            Pg = GP[k['grund']]; art = G[k['grund']]['art']; fr = _front(Pg, SR, art)     # von Straße zu Straße: nur die längere Front trägt das Haus
            if fr.length > 2:
                Hk = shapely.union_all([P[i] for i in ii if K[i]['teil'] in ('vorder', 'og')]); T = max(fr.distance(Point(q)) for q in _ko(Pg))
                voll = Hk.area >= 0.97 * Pg.area; tH = max(fr.distance(Point(q)) for q in _ko(Hk))
                if tH < 7.9 and not voll: E['H13'].append((hid, round(tH, 1), round(T, 1)))
                frei = Pg.difference(U.buffer(0.05))
                for q in getattr(frei, 'geoms', [frei]):
                    if q.area > 2 and q.buffer(-2.45).is_empty: E['H16'].append((hid, round(q.area, 1))); break
                seg = max(_segs(fr), key=lambda ab: (ab[0][0] - ab[1][0]) ** 2 + (ab[0][1] - ab[1][1]) ** 2, default=None); ko = K[next(i for i in ii if K[i]['teil'] in ('vorder', 'og'))]
                if seg:
                    (ax, ay), (bx, by) = seg; L_ = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5; d = ((bx - ax) / L_, (by - ay) / L_)
                    viereck = Hk.geom_type == 'Polygon' and len(Hk.simplify(0.3).exterior.coords) - 1 == 4
                    quer = bool(ko.get('f')) and abs(ko['fr'][0] * d[0] + ko['fr'][1] * d[1]) < 0.3
                    if art == 'eck' and viereck and (not ko.get('f') or quer): E['H14'].append((hid, 'Eckhaus ohne Dach längs der Straße'))
                    if quer and fr.length > 11.5: E['H14'].append((hid, 'Giebel auf %.1f m Front' % fr.length))
                    hinten = [LineString(ab) for ab in _segs(Pg.boundary.difference(fr.buffer(1))) if abs((ab[1][0] - ab[0][0]) * d[0] + (ab[1][1] - ab[0][1]) * d[1]) > 0.7 * ((ab[1][0] - ab[0][0]) ** 2 + (ab[1][1] - ab[0][1]) ** 2) ** .5 and fr.distance(LineString(ab)) > 8]
                    for i in ii:
                        if K[i]['teil'] == 'fluegel':
                            if hinten and min(P[i].distance(h) for h in hinten) < 4.9: E['H15'].append((hid, round(min(P[i].distance(h) for h in hinten), 1)))
                            br = max(abs((x - ax) * d[0] + (y - ay) * d[1]) for x, y in _ko(P[i])) - min(abs((x - ax) * d[0] + (y - ay) * d[1]) for x, y in _ko(P[i]))
                            if br > fr.length / 2 + 0.3: E['H15'].append((hid, 'breiter als die halbe Front'))
            auf = fr.intersection(U.boundary.buffer(0.1)).length
            if fr.length > 2 and auf < 0.9 * (fr.length - 3.2 * len(k.get('durchfahrt', []))): E['H7'].append((hid, round(auf, 1), round(fr.length, 1)))
    for gid, g in G.items():
        if g['nutzung'] in BLOCKRAND and g['art'] != 'hof' and g['block'] in H['bloecke']:
            fl = _front(GP[gid], SR, g['art']).length; front_ges += fl
            if gid in bebaut_ids: front_haus += fl
            else: leer += 1
    for d in H.get('durchfahrten', []):                     # H8: Kasten quer durch das Haus
        q = Polygon(d['kasten'])
        for i in tree.query(q, predicate='intersects'):
            if K[i].get('k', 1) and K[i]['unten'] < d['z'] + 3.55 and P[i].intersection(q).area > 0.3: E['H8'].append((d['block'], K[i]['haus'])); break
    BP = {b['id']: mp(b['p']) for b in D['bloecke']}                                     # H12: Zugang ins Blockinnere
    for bid in H['bloecke']:
        if next(b for b in D['bloecke'] if b['id'] == bid)['nutzung'] not in BLOCKRAND: continue
        eg = [P[i] for i, k in enumerate(K) if k['block'] == bid and k['teil'] != 'og']
        if not eg: continue
        frei = BP[bid].difference(shapely.union_all(eg).buffer(0.05))
        for q in getattr(frei, 'geoms', [frei]):
            if q.area >= 60 and q.boundary.intersection(SR).length < 2.5: E['H12'].append((bid, round(q.area)))
    hof = {h['block']: Polygon(h['p']) if isinstance(h['p'][0][0], (int, float)) else mp(h['p']) for h in H.get('riegel_hof', [])}
    for r in H.get('ersatz_grund', []):
        if r['art'] != 'hof' and GP[r['id']].boundary.intersection(SR).length < 2: E['H10'].append((r['id'], 'Grundstück ohne Front'))
    for b, h in hof.items():
        if h.boundary.intersection(SR).length < 3: E['H10'].append((b, 'Hof ohne Zugang'))
    n_gr = sum(1 for g in G.values() if g['nutzung'] in BLOCKRAND and g['art'] != 'hof' and g['block'] in H['bloecke'])
    if n_gr >= 100 and (front_haus / front_ges < 0.75 or not 0.015 <= leer / n_gr <= 0.065): E['H6f'] = [(round(100 * front_haus / front_ges), round(100 * leer / n_gr, 1))]
    E['H6'] = dict(front_bebaut_prozent=round(100 * front_haus / front_ges, 1) if front_ges else None, leer=leer, grundstuecke=n_gr, leer_prozent=round(100 * leer / n_gr, 1) if n_gr else None)
    return E

def gegenprobe(H, D, Z):
    """Je Prüfung ein Haus verfälschen; die Prüfung muss mehr Befunde melden als vorher."""
    basis = pruefe(H, D, Z); erg = {}
    def lauf(name, aendern):
        h = copy.deepcopy(H); aendern(h); e = pruefe(h, D, Z); erg[name] = len(e[name]) > len(basis[name])
    br = next(i for i, k in enumerate(H['koerper']) if k['nutzung'] in BLOCKRAND and k['teil'] == 'vorder')
    def schieben(h, dx=1.5): k = h['koerper'][br]; k['p'] = [[x + dx, y + dx] for x, y in k['p']]
    lauf('H1', schieben); lauf('H7', schieben)
    def doppelt(h): k = copy.deepcopy(h['koerper'][br]); k['haus'] = 'x'; h['koerper'].append(k)
    lauf('H2', doppelt)
    lauf('H3', lambda h: h['koerper'][br].update(tuer=None))
    def heben(h):
        for k in h['koerper']:
            if k['haus'] == h['koerper'][br]['haus']: k['unten'] += 0.6; k['oben'] += 0.6
    lauf('H4', heben)
    lauf('H5', lambda h: h['koerper'][br].update(stock=9))
    if H.get('durchfahrten'):
        def zu(h): d = h['durchfahrten'][0]; h['koerper'].append(dict(h['koerper'][br], p=d['kasten'], haus='y', unten=d['z'], oben=d['z'] + 3))
        lauf('H8', zu)
    hofg = next((g for g in D['grundstuecke'] if g['art'] == 'hof' and g['block'] in H['bloecke']), None)
    if hofg:
        def aufhof(h): q = mp(hofg['p']).representative_point().buffer(1.5, 1); h['koerper'].append(dict(h['koerper'][br], p=[list(c) for c in q.exterior.coords[:-1]], haus='z', grund=hofg['id']))
        lauf('H9', aufhof)
    if H.get('riegel_hof'):
        pass
    pl = next((i for i, k in enumerate(H['koerper']) if k['teil'] == 'platzhalter'), None)
    if pl is not None:
        def raus(h): k = h['koerper'][pl]; k['p'] = [[x + 30, y] for x, y in k['p']]
        lauf('H11', raus)
    def keys(n): return [i for i, k in enumerate(H['koerper']) if n(k)]
    eg = keys(lambda k: k['teil'] == 'eg')
    if eg:                                                    # H12: Durchfahrt zumauern → Ring geschlossen
        def ring_zu(h):
            for k in h['koerper']:
                if k['teil'] == 'og': k['teil'] = 'vorder'; k['unten'] = min(x['unten'] for x in h['koerper'] if x['haus'] == k['haus'])
        lauf('H12', ring_zu)
    voll = keys(lambda k: k.get('voll') and k['teil'] == 'vorder')
    if voll:
        def kleiner(h): k = h['koerper'][voll[0]]; q = Polygon(k['p']).buffer(-1.5, join_style=2); k['p'] = [list(c) for c in q.exterior.coords[:-1]]
        lauf('H16', kleiner)
    tief = keys(lambda k: k['teil'] == 'vorder' and not k.get('voll') and k['nutzung'] in BLOCKRAND and k.get('tiefe', 0) > 10)
    if tief:
        def flach(h):
            k = h['koerper'][tief[0]]; g = mp(next(x for x in D['grundstuecke'] if x['id'] == k['grund'])['p']) if k['grund'] < 900000 else mp(next(x for x in h['ersatz_grund'] if x['id'] == k['grund'])['p'])
            fr = g.boundary.intersection(mp(D['strassenraum']).buffer(0.3)); q = max(getattr(fr.buffer(5).intersection(g), 'geoms', [fr.buffer(5).intersection(g)]), key=lambda x: x.area); k['p'] = [list(c) for c in q.exterior.coords[:-1]]
        lauf('H13', flach)
    eckd = keys(lambda k: k.get('eck') and k.get('f'))
    if eckd: lauf('H14', lambda h: [h['koerper'][eckd[0]].pop(x) for x in ('f', 'fr', 'fn')])
    fl = keys(lambda k: k['teil'] == 'fluegel')
    if fl:
        def nach_hinten(h):
            k = h['koerper'][fl[0]]; v = next(x for x in h['koerper'] if x['haus'] == k['haus'] and x['teil'] in ('vorder', 'og')); c = Polygon(k['p']).centroid; t = v['tuer']
            L_ = ((c.x - t[0]) ** 2 + (c.y - t[1]) ** 2) ** .5; k['p'] = [[x + (c.x - t[0]) / L_ * 4.5, y + (c.y - t[1]) / L_ * 4.5] for x, y in k['p']]
        lauf('H15', nach_hinten)
    pl35 = keys(lambda k: k['teil'] == 'hochhaus')
    if pl35: erg['H5 Hochhaus'] = len(pruefe(dict(H, koerper=[dict(k, stock=14) if i == pl35[0] else k for i, k in enumerate(H['koerper'])]), D, Z)['H5']) > len(basis['H5'])
    return erg

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d: a[a.index(n) + 1] if n in a else d
    H = json.load(open(a[0])); D = json.load(open(opt('--stand', 'art/karte3/geo/stand-l2.json'))); Z = np.load(opt('--hoehe', 'art/karte3/l3/hoehe.npy'))
    if '--gegenprobe' in a:
        g = gegenprobe(H, D, Z); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E = pruefe(H, D, Z); fehl = 0
    print('Häuser %d, Körper %d, Blöcke %d' % (len({k['haus'] for k in H['koerper']}), len(H['koerper']), len(H['bloecke'])))
    for k in ('H1', 'H2', 'H3', 'H4', 'H5', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16') + (('H6f',) if 'H6f' in E else ()):
        print('%-4s %3d %s' % (k, len(E[k]), E[k][:6] if E[k] else '')); fehl += len(E[k])
    print('H6  ', E['H6']); sys.exit(1 if fehl else 0)
