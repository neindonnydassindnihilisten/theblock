import os, sys, json, math, numpy as np
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
from shapely.geometry import Point
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
for bid in map(int, sys.argv[1:]):
    b = [b for b in D['bloecke'] if b['id'] == bid][0]; Pb = GT.vv(b['p']); u_ = dict(NZ.get(b['nutzung']), code=b['nutzung']); c = Pb.representative_point()
    seed = int(abs(c.x * 7 + c.y * 13))
    print('=== Block', bid, 'regelmäßig', [GT.regelmaessig(Q, u_, ZB) for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0)])
    for name, ring, eck in (('reihen', False, True), ('ohne Eck', False, False), ('ring', True, True)):
        U = GT._teile_mit(Pb, u_, ZB, seed, ring, eck); bl = []
        for t in GT._teile(Pb):
            xy = np.array(t.exterior.coords)[:-1]
            for k in range(len(xy)):
                a, bb, cc = xy[k - 1], xy[k], xy[(k + 1) % len(xy)]; u1, u2 = a - bb, cc - bb; l = np.linalg.norm(u1) * np.linalg.norm(u2)
                if l > 1e-9 and math.degrees(math.acos(np.clip(u1 @ u2 / l, -1, 1))) < 60: bl.append(bb)
        gr = {}
        for g in U:
            P = g['P']; fl = GT.front_laenge(P, ZB); r = []
            if g['art'] == 'hof':
                if fl < GT.GANG - .5: r.append('gang')
                if GT._innen_spitz(P, bl): r.append('spitz')
                if GT.hat_arm(P): r.append('arm')
                if GT.fuellung(P, bool(g.get('gang'))) < .5: r.append('fuell')
            else:
                if fl < u_['min'] - .5: r.append('front')
                if GT._ecken_zahl(P) > (7 if g.get('gang') else 5): r.append('ecken%d' % GT._ecken_zahl(P))
                if GT._innen_spitz(P, bl): r.append('spitz')
                if GT.hat_arm(P): r.append('arm')
                if GT.fuellung(P) < .5: r.append('fuell')
                if g['art'] == 'eck':
                    lf = GT.front_laeufe(P, ZB)
                    if lf and max(lf) > 2 * u_['max'] + .5: r.append('eckfront%.0f' % max(lf))
            for x in r: gr[x.rstrip('0123456789')] = gr.get(x.rstrip('0123456789'), 0) + 1
        print('  ', name, GT.fehlerzahl(U, Pb, u_, ZB), gr)
