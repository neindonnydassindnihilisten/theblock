# THE BLOCK – Messung (AUSBAU-D, Lauf 6, 30.11.2026; nur lesen): neue Läden der Spur D im Haus (ohne Eckläden, ohne Fußgängerzone), deren Tür an einer
# Wohnstraße oder Gasse liegt (Adresse = Straße der Tür, haeuser.py), und Abstand der Tür (wirtschaft.json „tuer“) zur Mittellinie der nächsten Haupt-/Sammelstraße.
import json, collections, statistics, sys
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
root = sys.argv[1] if len(sys.argv) > 1 else '.'
K = json.load(open(root + '/art/karte3/karte.json')); kl = {}
HU = unary_union([LineString([(q[0], q[1]) for q in s['p']]) for s in K['strassen'] if len(s['p']) > 1 and s['kl'] in ('haupt', 'sammel', 'schnell')])
for s in K['strassen']: kl.setdefault((s.get('n') or '').split(' (')[0], set()).add(s['kl'])
L = json.load(open(root + '/art/karte3/stadt-haeuser/laeden.json'))['laeden']; W = {l['id']: l for l in json.load(open(root + '/art/karte3/wirtschaft.json'))['laeden']}
alle = [l for l in L if l.get('ausbau') == 'D' and l['art'] != 'eckladen' and l.get('lage') == 'haus']
d = []
for l in alle:
    n = (l.get('strasse') or '').split(' (')[0]
    if kl.get(n, set()) & {'haupt', 'sammel', 'schnell'} or '(Fußgängerzone)' in (l.get('strasse') or ''): continue
    t = W[l['id']]['tuer']; d.append((round(HU.distance(Point(t[0], t[1]))), l['id'], l['art'], l['viertel'], n))
d.sort(); print('neue Läden im Haus (ohne Eckläden):', len(alle), '· Tür an Wohnstraße/Gasse:', len(d), '· Abstand zur Haupt-/Sammelstraße (Mittellinie) Median', statistics.median(x[0] for x in d), 'm, über 20 m', sum(1 for x in d if x[0] > 20), ', über 30 m', sum(1 for x in d if x[0] > 30))
print(collections.Counter(x[2] for x in d).most_common()); print('weiteste:', d[-6:])
