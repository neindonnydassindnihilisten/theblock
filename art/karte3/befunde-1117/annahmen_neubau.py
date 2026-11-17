import os, sys, json, math, numpy as np, collections
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
from shapely.geometry import Point
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
z = collections.Counter(); tief = []; stuecke = collections.Counter()
for b in D['bloecke']:
    if b.get('platz') or b['nutzung'] not in (30, 31, 32, 33): continue
    Pb = GT.vv(b['p']); u_ = dict(NZ[b['nutzung']], code=b['nutzung'])
    if u_.get('teilung') != 'front': z['nicht front'] += 1; continue
    Qs = [Q for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0)]; stuecke[len(Qs)] += 1
    for Q in Qs:
        r = GT.regelmaessig(Q, u_, ZB); z['regelmäßig' if r else 'schief'] += 1
        if r:
            S_ = [e for e in GT.seiten(GT.kanten(Q, ZB)) if e['L'] >= 3]; e = max(S_, key=lambda e: e['L'])
            c = (e['a'] @ e['u'] + e['b'] @ e['u']) / 2; k, pt = GT._lokal(e, c); h, _ = GT.strahl(Q, pt, k['n']); tief.append(h)
t = np.array(tief)
print(dict(z), 'Stücke je Block', dict(stuecke))
print('Tiefe regelmäßiger Stücke: Median %.0f m, unter 36 m %d, 36–70 m %d, über 70 m %d' % (np.median(t), (t < 36).sum(), ((t >= 36) & (t <= 70)).sum(), (t > 70).sum()))
