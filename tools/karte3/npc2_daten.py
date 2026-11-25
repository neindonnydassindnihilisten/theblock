# THE BLOCK – Daten für NPC II (Gamedesign-Lauf 6, 26.11.2026, Auftrag 2026-11-26-0019-gamedesign; Bauzettel docs/plan/bauzettel-npc2-gd.md).
# Schreibt art/karte3/npc2-daten.json, die eine Datei, die der Kern src/k3/npc2.js im Node-Test UND in der Probe-Spieldatei liest (F58):
#  – personen: die Benannten (bevoelkerung.json) mit dem, was NPC II braucht (Wohnung, Arbeit, Kneipe, Viertel, Lage, Alter, Schicht, Crew, Tagesplan)
#  – orte: alle Orte, auf die ein Plan zeigt (Lage, Art, Viertel)
#  – haeuser: Hintergrund-Häuser aus wirtschaft.json (Id, Lage, Bevölkerungs-Viertel, Schicht, Bewohner) – ihr Geld-Topf heißt hh:<Id> (Wirtschaft I)
#  – tueren: Haus → Punkt im Gehwegnetz; laden_haus: Laden → Haus; viertel: die 19 Viertel aus lage.json als Polygone
# Aufruf: python3 tools/karte3/npc2_daten.py [ausgabe]
import json, sys

B = json.load(open('art/karte3/bevoelkerung.json'))
W = json.load(open('art/karte3/wirtschaft.json'))
G = json.load(open('art/karte3/gehwege.json'))
H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
LG = json.load(open('art/karte3/lage.json'))

laden_haus = {}
for k in H['koerper']:
    for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])): laden_haus.setdefault(l, k['haus'])
personen, benutzt = [], set()
for p in B['personen']:
    for t in p['plan'].values():
        for s in t: benutzt.add(s[3])
    benutzt.add(p['wohnung'])
    personen.append(dict(id=p['id'], wohnung=p['wohnung'], arbeit=p.get('arbeit'), kneipe=p.get('kneipe'), viertel=p['viertel'], lage=p['lage'], alter=p['alter'],
                         schicht=p['schicht'], crew=p.get('gruppe'), plan=p['plan']))
fehlt = sorted(o for o in benutzt if o not in B['orte'])
assert not fehlt, 'Orte fehlen: %s' % fehlt[:5]
orte = {}
for k in sorted(benutzt | {'H:' + h['id'] for h in W['haeuser']} | {p['kneipe'] for p in B['personen'] if p.get('kneipe')} | {p['arbeit'] for p in B['personen'] if p.get('arbeit')}):
    o = B['orte'].get(k)
    if o is None: continue
    orte[k] = dict(art=o['art'], x=o['x'], y=o['y'], viertel=o.get('viertel'))
haeuser = [[h['id'], h['x'], h['y'], h['v'], h['s'], h['b']] for h in W['haeuser']]
aus = dict(stand='26.11.2026, Lauf 6', quelle='bevoelkerung.json, wirtschaft.json, gehwege.json, haeuser.json, lage.json',
           personen=personen, orte=orte, haeuser=haeuser, tueren=G['tueren'], laden_haus=laden_haus,
           viertel=[dict(n=v['n'], p=v['p']) for v in LG['viertel']])
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/npc2-daten.json'          # anderer Ort: Prüfung „frisch aus den Quellen“ (test/k3-npc2.cjs B10)
json.dump(aus, open(AUS, 'w'), separators=(',', ':'), ensure_ascii=False)
print('npc2-daten.json:', len(personen), 'Benannte,', len(orte), 'Orte,', len(haeuser), 'Häuser,', len(G['tueren']), 'Türen,', len(laden_haus), 'Läden mit Haus,', len(aus['viertel']), 'Viertel')
