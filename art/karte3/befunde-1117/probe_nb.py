# Probe Neubau: Blöcke an den 26 gemeldeten Stellen (kreise.json) und den 6 alten Probestellen
import os, sys, json, time
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung2 as T2, geo_teilung as GT
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
KR = json.load(open('art/karte3/befunde-1117/kreise.json'))
pkt = [tuple(e['mitte']) for n, es in KR.items() for e in es if e['groesse'][0] * e['groesse'][1] >= 130]
alt = list(GT.PROBE.values())
t0 = time.time()
gs1, _ = T2.baue(K, D, pkt, 25.0); gs2, _ = T2.baue(K, D, alt, 60.0)
bl = {g['block'] for g in gs1}; gs = gs1 + [g for g in gs2 if g['block'] not in bl]
for i, g in enumerate(gs): g['id'] = i + 1
li = []
import geo_boden as GB
for b in {g['block'] for g in gs}:
    U = [dict(P=GB.vv(g['p'])) for g in gs if g['block'] == b]; Pb = GT.vv(next(x for x in D['bloecke'] if x['id'] == b)['p']); li += GT.linien(U, Pb)
D['grundstuecke'] = gs; D['linien'] = li; D['probe'] = dict(stellen={'%d_%d' % p: list(p) for p in pkt + alt})
aus = os.environ.get('AUSDATEI', 'art/karte3/geo/stand-neubau-probe.json')
json.dump(D, open(aus, 'w'), separators=(',', ':'))
import collections
print(len(pkt) + len(alt), 'Stellen', len(gs), 'Grundstücke', len({g['block'] for g in gs}), 'Blöcke', dict(collections.Counter(g['art'] for g in gs)), '%.0f s' % (time.time() - t0))
