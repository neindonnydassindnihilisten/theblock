import os, sys, json, math, collections, numpy as np
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json')); NZ = {u['code']: u for u in K['nutzungen']}
Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
def einfach(Q, u_):
    if not GT.regelmaessig(Q, u_, ZB): return 'unregelmäßig'
    Ss = [e for e in GT.seiten(GT.kanten(Q, ZB)) if e['L'] >= 3]; F1 = max(Ss, key=lambda e: e['L'])
    G2 = [e for e in Ss if e['u'] @ F1['u'] <= -math.cos(math.radians(45)) and e['L'] >= max(GT.LANG_AB, 2 * u_['min'])]
    if not G2: return 'ohne Gegenseite'
    F2 = max(G2, key=lambda e: e['L'])
    if math.degrees(math.acos(min(1, -(F1['u'] @ F2['u'])))) > 15: return 'Keil'
    if any(e['L'] >= 20 and e['sehne'] / e['L'] < .97 for e in Ss): return 'gebogen'
    return 'einfach'
z = collections.Counter(); fl = collections.Counter(); bsp = collections.defaultdict(list)
for b in D['bloecke']:
    if b.get('platz') or b['nutzung'] not in (30, 31, 32, 33): continue
    Pb = GT.vv(b['p']); u_ = dict(NZ[b['nutzung']], code=b['nutzung'])
    if u_.get('teilung') != 'front' or Pb.area <= 2 * GT.UEBLICH.get(u_['code'], 0): continue
    for Q in [Q for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0)]:
        k = einfach(Q, u_); z[k] += 1; fl[k] += Q.area; bsp[k].append(b['id'])
print(dict(z)); print({k: round(v / 1e4, 1) for k, v in fl.items()}, 'ha'); print({k: v[:12] for k, v in bsp.items() if k != 'einfach'})
