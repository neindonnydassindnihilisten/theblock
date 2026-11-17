import os, sys, json, numpy as np
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung2 as T2, geo_teilung as GT
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json')); NZ = {u['code']: u for u in K['nutzungen']}
Z, S = GT.zugang(K, D); ZB = Z.buffer(GT.AN)
ids = [int(x) for x in sys.argv[1].split(',')]; aus = sys.argv[2]
fig, axs = plt.subplots(1, len(ids), figsize=(8 * len(ids), 8)); axs = np.atleast_1d(axs)
for ax, bid in zip(axs, ids):
    b = [b for b in D['bloecke'] if b['id'] == bid][0]; Pb = GT.vv(b['p']); u_ = dict(NZ[b['nutzung']], code=b['nutzung'])
    for g in T2.teile_block(Pb, u_, ZB):
        for t in GT._teile(g['P']):
            x, y = t.exterior.xy; ax.fill(x, y, fc={'eck': (.93, .77, .6), 'hof': (.8, .85, .7), 'durch': (.9, .85, .67)}.get(g['art'], (.9, .8, .65)), ec='k', lw=.8)
    for Q in [Q for Q0 in GT._teile(Pb) for Q in GT.zerlege(Q0)]:
        S_, zl = T2.zonenlinien(Q, u_, ZB)
        for l in zl: x, y = l.xy; ax.plot(x, y, 'r--', lw=1.2)
        for i, s in enumerate(S_): x, y = s['linie'].xy; ax.plot(x, y, 'b-', lw=2); m = s['linie'].interpolate(.5, normalized=True); ax.text(m.x, m.y, str(i), color='b')
    ax.set_title('Block %d (Nutzung %d)' % (bid, b['nutzung'])); ax.set_aspect('equal'); ax.invert_yaxis()
plt.tight_layout(); plt.savefig(aus, dpi=60)
