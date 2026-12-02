# THE BLOCK – Daten Schusswaffen und Waffenhandel (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1056-ausbau-c; Bauzettel docs/plan/bauzettel-schusswaffen-ab.md).
# Orte als Daten zur Probe, keine neuen Gebäude: drei Händler „unter der Hand“ in bestehenden Läden (Hinterzimmer der beiden Hafenkneipen, Pfandhaus an der Meile;
# entschieden nach Vorschlag, 27.–29.11., kippbar). Je Laden der Punkt vor der Ladentür aus npc-daten.json, Öffnungszeiten aus wirtschaft.json.
# Aufruf: python3 tools/karte3/waffen_daten.py [ausgabe]   → art/karte3/waffen-daten.json
import json, hashlib, sys
W = json.load(open('art/karte3/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))
HAENDLER = ['L007', 'L008', 'L145']
L = {l['id']: l for l in W['laeden']}
h = []
for i in HAENDLER:
    l, p = L[i], ND['laeden'].get(i)
    assert p and p[2], 'Laden %s ohne Tür im Gehwegnetz' % i
    h.append(dict(id=i, art=l['art'], viertel=l['v'], x=p[0], y=p[1], auf=l['auf']))
aus = dict(stand='29.11.2026, Ausbau-Lauf C 4', quelle='tools/karte3/waffen_daten.py; wirtschaft.json, npc-daten.json', haendler=h)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/waffen-daten.json'
open(AUS, 'w').write(s)
print('waffen-daten.json:', len(h), 'Händler ·', ', '.join('%s %s (%.1f / %.1f)' % (x['id'], x['art'], x['x'], x['y']) for x in h), '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
