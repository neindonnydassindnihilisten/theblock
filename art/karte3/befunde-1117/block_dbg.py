import os, sys, json
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
from shapely.geometry import Point
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
for bid in map(int, sys.argv[1:]):
    b = [b for b in D['bloecke'] if b['id'] == bid][0]; Pb = GT.vv(b['p'])
    u_ = dict(NZ.get(b['nutzung']), code=b['nutzung']); c = Pb.representative_point()
    print('=== Block', bid, 'Nutzung', b['nutzung'], 'Fläche', round(Pb.area), 'min/max', u_['min'], u_['max'], 'bbox', [round(v) for v in Pb.bounds])
    U = GT.teile_block(Pb, u_, ZB, int(abs(c.x * 7 + c.y * 13)))
    for g in U: print('  ', g['art'], round(g['P'].area), 'fuell %.2f' % (g['P'].area / g['P'].minimum_rotated_rectangle.area))
