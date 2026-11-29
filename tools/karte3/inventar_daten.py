# THE BLOCK – Daten Inventar und Ausrüstung (Ausbau-Lauf C 6, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md).
# Läden, die Ausrüstung verkaufen, als Daten zur Probe (keine neuen Gebäude): je Laden der Punkt vor der Tür aus npc-daten.json, Öffnungszeiten aus wirtschaft.json,
# Sortiment nach Art (entschieden nach Vorschlag, 27.–29.11., kippbar). Der einzige Baumarkt (L001) hat keinen Türpunkt im Gehwegnetz: Eingang = nächster Punkt
# des Gehwegnetzes (gehwege.json), Abstand vermerkt. Die Händler unter der Hand sind die aus C3 (waffen-daten.json). Ablagen kommen nicht hierher: der Kern liest die
# Unterschlüpfe von Polizei II selbst (eine Wahrheit) und die Wohnungen über den Haken wohnungen() (Spur A).
# Aufruf: python3 tools/karte3/inventar_daten.py [ausgabe]   → art/karte3/inventar-daten.json
import json, hashlib, math, sys
W = json.load(open('art/karte3/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))
GP = json.load(open('art/karte3/gehwege.json'))['punkte']
WD = json.load(open('art/karte3/waffen-daten.json'))
SORTIMENT = {
    'baumarkt': ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'handschuhe', 'seil', 'tasche'],
    'elektro': ['bohrmaschine'],
}
HEHLER = {'pfandhaus': ['brecheisen', 'bolzenschneider', 'bohrmaschine', 'sturmhaube', 'tasche']}   # unter der Hand, 60 % des Ladenpreises (Feld anteil)
WAFFEN_H = ['sturmhaube', 'handschuhe']                                                        # Waffenhändler aus C3
laeden = []
for l in sorted(W['laeden'], key=lambda l: l['id']):
    if l['art'] not in SORTIMENT and l['art'] not in HEHLER: continue
    p = ND['laeden'].get(l['id']); assert p, 'Laden %s fehlt in npc-daten.json' % l['id']
    if p[2]: x, y, ersatz = p[0], p[1], None
    else:
        q = min(GP, key=lambda g: (g[0] - l['x']) ** 2 + (g[1] - l['y']) ** 2); x, y = round(q[0], 1), round(q[1], 1); ersatz = round(math.hypot(x - l['x'], y - l['y']), 1)
    laeden.append(dict(id=l['id'], art=l['art'], viertel=l['v'], x=x, y=y, auf=l['auf'], sortiment=SORTIMENT.get(l['art']) or HEHLER[l['art']], unter_der_hand=l['art'] in HEHLER, anteil=0.6 if l['art'] in HEHLER else 1, ersatz_m=ersatz))
# Waffenhändler (C3): Sturmhaube und Handschuhe; ist der Laden schon drin (Pfandhaus), kommt das Sortiment dazu
for h in WD['haendler']:
    da = next((x for x in laeden if x['id'] == h['id']), None)
    if da: da['sortiment'] = da['sortiment'] + [d for d in WAFFEN_H if d not in da['sortiment']]; continue
    laeden.append(dict(id=h['id'], art=h['art'], viertel=h['viertel'], x=h['x'], y=h['y'], auf=h['auf'], sortiment=list(WAFFEN_H), unter_der_hand=True, anteil=1, ersatz_m=None))
laeden.sort(key=lambda x: x['id'])
aus = dict(stand='29.11.2026, Ausbau-Lauf C 6', quelle='tools/karte3/inventar_daten.py; wirtschaft.json, npc-daten.json, gehwege.json, waffen-daten.json', laeden=laeden)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/inventar-daten.json'
open(AUS, 'w').write(s)
print('inventar-daten.json:', len(laeden), 'Läden ·', ', '.join('%s %s%s' % (x['id'], x['art'], ' (Eingang %.1f m neben der Mitte)' % x['ersatz_m'] if x['ersatz_m'] else '') for x in laeden), '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
