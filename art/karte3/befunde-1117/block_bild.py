import os, sys, json, numpy as np
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
bid = int(sys.argv[1]); aus = sys.argv[2]
b = [b for b in D['bloecke'] if b['id'] == bid][0]; Pb = GT.vv(b['p']); u_ = dict(NZ.get(b['nutzung']), code=b['nutzung']); c = Pb.representative_point(); seed = int(abs(c.x * 7 + c.y * 13))
fig, axs = plt.subplots(1, 3, figsize=(18, 7))
for ax, (name, ring, eck) in zip(axs, (('reihen', False, True), ('ohne Eck', False, False), ('ring', True, True))):
    U = GT._teile_mit(Pb, u_, ZB, seed, ring, eck)
    for g in U:
        for t in GT._teile(g['P']):
            x, y = t.exterior.xy; ax.fill(x, y, fc=(.9, .8, .65), ec='k', lw=.8)
            q = t.representative_point(); ax.text(q.x, q.y, g['art'][:3], fontsize=7, ha='center')
    ax.set_title('%s Fehler %d' % (name, GT.fehlerzahl(U, Pb, u_, ZB))); ax.set_aspect('equal'); ax.invert_yaxis()
plt.tight_layout(); plt.savefig(aus, dpi=70)
