# THE BLOCK – Messung Stadtbild (AUSBAU-D, Lauf 6, 30.11.2026; nur lesen): offene Läden je 100 m Haupt-/Sammelstraße je Viertel (Adresse = Straße),
# Länge der Straße im Viertel aus karte.json (beide Seiten zusammen). Vergleich: 4 je 100 m = jedes zweite Haus (Kodydek 2019, WD25) – kein Soll.
import json, sys, collections
from shapely.geometry import LineString, Polygon
root = sys.argv[1] if len(sys.argv) > 1 else '.'
K = json.load(open(root + '/art/karte3/karte.json')); L = json.load(open(root + '/art/karte3/stadt-haeuser/laeden.json'))['laeden']
VI = {v['n']: Polygon(v['p']) for v in json.load(open(root + '/art/karte3/lage.json'))['viertel']}
WOHN = ('Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Bahnhofsviertel', 'Hafenvorstadt mit der Meile', 'Platte West', 'Platte Ost')
laenge = collections.defaultdict(float); haupt = set()
for s in K['strassen']:
    if len(s['p']) < 2 or s['kl'] not in ('haupt', 'sammel'): continue
    g = LineString([(q[0], q[1]) for q in s['p']]); n = (s.get('n') or '').split(' (')[0]; haupt.add(n)
    for v in WOHN: laenge[(v, n)] += g.intersection(VI[v]).length
zahl = collections.Counter((l['viertel'], (l.get('strasse') or '').split(' (')[0]) for l in L if l['art'] != 'leer' and (l.get('strasse') or '').split(' (')[0] in haupt)
for v in WOHN:
    m = sum(x for (vv, n), x in laenge.items() if vv == v); z = sum(c for (vv, n), c in zahl.items() if vv == v)
    if m < 50: continue
    leer_ = sorted(((round(x), n) for (vv, n), x in laenge.items() if vv == v and x >= 150 and not zahl.get((v, n))), reverse=True)[:4]
    print('%-28s %5.0f m Haupt/Sammel, %3d offene Läden → %.1f je 100 m; Straßen ab 150 m ohne offenen Laden: %s' % (v, m, z, 100 * z / m, leer_ or '–'))
