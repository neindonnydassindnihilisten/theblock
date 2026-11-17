# Nur Messung: Blöcke, deren Stücke alle „einfach“ sind, aus dem Neubau (Probe 2), alle anderen aus L2
import os, sys, json
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung2 as T2, geo_teilung as GT, geo_boden as GB
K = json.load(open('art/karte3/karte.json')); D1 = json.load(open('art/karte3/geo/stand-l1.json')); NZ = {u['code']: u for u in K['nutzungen']}
Z, S = GT.zugang(K, D1); ZB = Z.buffer(GT.AN)
neu = json.load(open(sys.argv[1])); alt = json.load(open('art/karte3/geo/stand-l2.json'))
einf = set()
for b in D1['bloecke']:
    if b.get('platz'): continue
    u_ = dict(NZ.get(b['nutzung'], dict(teilung='ganz', min=0, ziel=0, max=0)), code=b['nutzung'])
    if u_.get('teilung') != 'front': continue
    Pb = GT.vv(b['p'])
    if all(T2.einfach(Q, u_, ZB) for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0)): einf.add(b['id'])
bn = {g['block'] for g in neu['grundstuecke']}
gs = [g for g in neu['grundstuecke'] if g['block'] in einf] + [g for g in alt['grundstuecke'] if g['block'] in bn and g['block'] not in einf]
for i, g in enumerate(gs): g['id'] = i + 1
li = []
for b in {g['block'] for g in gs}:
    U = [dict(P=GB.vv(g['p'])) for g in gs if g['block'] == b]; Pb = GT.vv(next(x for x in D1['bloecke'] if x['id'] == b)['p']); li += GT.linien(U, Pb)
neu['grundstuecke'] = gs; neu['linien'] = li
json.dump(neu, open(sys.argv[2], 'w'), separators=(',', ':')); print('einfache Blöcke', len(einf & bn), 'von', len(bn))
