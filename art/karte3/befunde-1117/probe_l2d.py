# Probe L2d: nur die Blöcke an den 22 gemeldeten Stellen (Mitten der roten Kreise aus kreise.json) mit der neuen Teilung
import os, sys, json
os.chdir('/home/claude/theblock'); sys.path.insert(0, 'tools/karte3'); sys.path.insert(0, 'tools')
import geo_teilung as GT
K = json.load(open('art/karte3/karte.json')); D = json.load(open('art/karte3/geo/stand-l1.json'))
KR = json.load(open('art/karte3/befunde-1117/kreise.json'))
pkt = []
for n, es in KR.items():
    for e in es:
        if e['groesse'][0] * e['groesse'][1] < 130: continue                 # Schrift „Kann weg“
        pkt.append(tuple(e['mitte']))
GT.PROBE_R = 25.0
if os.environ.get('OHNE_SPRUNG'): GT.MIT_SPRUNG = set()
gs, li = GT.baue(K, D, pkt)
D['grundstuecke'] = gs; D['linien'] = li; D['probe'] = dict(stellen={'%d_%d' % p: list(p) for p in pkt}, r=GT.PROBE_R)
json.dump(D, open('' + os.environ.get('AUSDATEI', 'art/karte3/geo/stand-l2d-probe.json') + '', 'w'), separators=(',', ':'))
print(len(pkt), 'Stellen', len(gs), 'Grundstücke', len({g['block'] for g in gs}), 'Blöcke')
