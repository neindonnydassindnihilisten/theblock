# THE BLOCK – Daten Wurfwaffen (Ausbau-Lauf C 9, 30.11.2026, Auftrag 2026-11-30-0124-ausbau-c; Bauzettel docs/plan/bauzettel-wurfwaffen-ab.md).
# Läden, die Wurfwaffen verkaufen, als Daten zur Probe (keine neuen Gebäude): Pfandflasche am Späti und im Getränkeladen (nur Läden mit Tür im Gehwegnetz,
# Punkt vor der Tür aus npc-daten.json, Öffnungszeiten aus wirtschaft.json); Molli und Granate nur unter der Hand bei den Waffenhändlern aus C3 (waffen-daten.json).
# Sortiment nach Art: entschieden nach Vorschlag, 30.11., kippbar.
# Aufruf: python3 tools/karte3/wurf_daten.py [ausgabe]   → art/karte3/wurf-daten.json
import json, hashlib, sys
W = json.load(open('art/karte3/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))
WD = json.load(open('art/karte3/waffen-daten.json'))
FLASCHE = ('spaeti', 'getraenke')          # „Flasche Bier 0,5 l“ (daten/wirtschaft.json → spaeti); Getränkemarkt L003 hat keine Tür im Gehwegnetz
laeden, ohne = [], []
for l in sorted(W['laeden'], key=lambda l: l['id']):
    if l['art'] not in FLASCHE: continue
    p = ND['laeden'].get(l['id'])
    if not p or not p[2]: ohne.append(l['id']); continue
    laeden.append(dict(id=l['id'], art=l['art'], viertel=l['v'], x=p[0], y=p[1], auf=l['auf'], sortiment=['flasche'], unter_der_hand=False))
for h in WD['haendler']:
    laeden.append(dict(id=h['id'], art=h['art'], viertel=h['viertel'], x=h['x'], y=h['y'], auf=h['auf'], sortiment=['molli', 'granate'], unter_der_hand=True))
laeden.sort(key=lambda x: x['id'])
aus = dict(stand='30.11.2026, Ausbau-Lauf C 9', quelle='tools/karte3/wurf_daten.py; wirtschaft.json, npc-daten.json, waffen-daten.json', laeden=laeden)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/wurf-daten.json'
open(AUS, 'w').write(s)
print('wurf-daten.json:', len(laeden), 'Läden ·', ', '.join('%s %s' % (x['id'], x['art']) for x in laeden), '· ohne Tür:', ', '.join(ohne) or '–', '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
