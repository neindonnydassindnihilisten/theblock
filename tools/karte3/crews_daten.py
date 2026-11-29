# THE BLOCK – Daten Crews und Reviere (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1315-ausbau-c; Bauzettel docs/plan/bauzettel-crews-ab.md).
# Zwei Crews mit Platzhalter-Namen, Reviere als ganze Viertel von Karte 3 (art/karte3/lage.json, Abschnitt „viertel“, Vielecke in Metern); entschieden nach Vorschlag, 27.–29.11., kippbar.
# Aufruf: python3 tools/karte3/crews_daten.py [ausgabe]   → art/karte3/crews-daten.json
import json, hashlib, sys
L = json.load(open('art/karte3/lage.json'))
CREWS = [
    dict(id='meile', name='[Crew Meile]', reviere=['Hafenvorstadt mit der Meile', 'Platte Ost'], treff='Meile (Kneipen)'),
    dict(id='hafen', name='[Crew Hafen]', reviere=['Hafen West', 'Stadthafen'], treff='Hafenkneipe'),
]
namen = {v['n'] for v in L['viertel']}
orte = {o['n']: o['p'] for o in L['orte']}
for c in CREWS:
    for r in c['reviere']: assert r in namen, 'Viertel %s fehlt in lage.json' % r
    assert c['treff'] in orte, 'Ort %s fehlt in lage.json' % c['treff']
    c['treff_xy'] = orte[c['treff']]
von = {r: c['id'] for c in CREWS for r in c['reviere']}
assert len(von) == sum(len(c['reviere']) for c in CREWS), 'ein Viertel gehört zwei Crews'
viertel = [dict(n=v['n'], crew=von.get(v['n']), p=v['p']) for v in L['viertel']]
aus = dict(stand='29.11.2026, Ausbau-Lauf C 4', quelle='tools/karte3/crews_daten.py; lage.json (viertel, orte)', crews=CREWS, viertel=viertel)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/crews-daten.json'
open(AUS, 'w').write(s)
print('crews-daten.json:', len(CREWS), 'Crews ·', '; '.join('%s: %s' % (c['id'], ', '.join(c['reviere'])) for c in CREWS), '·', len(viertel), 'Viertel · sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
