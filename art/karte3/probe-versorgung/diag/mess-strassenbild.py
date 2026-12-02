# THE BLOCK – Messung Stadtbild (AUSBAU-D, Lauf 6, 30.11.2026; nur lesen): offene Läden je 100 m Haupt-/Sammelstraße je Viertel (Adresse = Straße),
# Länge der Straße im Viertel aus karte.json (beide Seiten zusammen). Vergleich: 4 je 100 m = jedes zweite Haus (Kodydek 2019, WD25) – kein Soll.
# Fassung 3: Stücke auf der Viertelgrenze (in keinem Polygon) zählen für die Viertel bis 15 m, dann wie unten. Fassung 2 (Rundgang-Prüfer Lauf 6, Befund 6): die Viertel-Polygone überlappen – jedes 5-m-Stück der Straße zählt nur für ein Viertel (das des nächsten Ladens dieser Straße,
# sonst das erste, das es enthält); gezählt werden nur Läden mit Adresse an der Hauptstraße (Eckhäuser mit Tür an der Nebenstraße nicht); die Platte hat ihre Läden an der
# Ladenzeile (ohne Straßenadresse) – dort ist 0 kein Befund.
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
    k_ = max(1, int(g.length // 5))
    for i_ in range(k_):
        q_ = g.interpolate((i_ + 0.5) * g.length / k_); vs = [v for v in WOHN if VI[v].contains(q_)]
        if not vs:                                                         # Fassung 3 (Rundgang-Prüfer Runde 2): Straße auf der Viertelgrenze – alle Viertel bis 15 m
            vs = [v for v in WOHN if VI[v].distance(q_) <= 15]
            if not vs: continue
        if len(vs) > 1:
            nah = [l for l in L if (l.get('strasse') or '').split(' (')[0] == n and l['viertel'] in vs]
            if nah: vs = [min(nah, key=lambda l: (l['x'] - q_.x) ** 2 + (l['y'] - q_.y) ** 2)['viertel']]
        laenge[(vs[0], n)] += g.length / k_
zahl = collections.Counter((l['viertel'], (l.get('strasse') or '').split(' (')[0]) for l in L if l['art'] != 'leer' and (l.get('strasse') or '').split(' (')[0] in haupt)
for v in WOHN:
    m = sum(x for (vv, n), x in laenge.items() if vv == v); z = sum(c for (vv, n), c in zahl.items() if vv == v)
    if m < 50: continue
    leer_ = sorted(((round(x), n) for (vv, n), x in laenge.items() if vv == v and x >= 150 and not zahl.get((v, n))), reverse=True)[:4]
    print('%-28s %5.0f m Haupt/Sammel, %3d offene Läden → %.1f je 100 m; Straßen ab 150 m ohne offenen Laden: %s' % (v, m, z, 100 * z / m, leer_ or '–'))
