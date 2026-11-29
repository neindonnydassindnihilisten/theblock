# THE BLOCK – Daten Heist I: Juwelier (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1600-ausbau-c; Bauzettel docs/plan/bauzettel-heist-juwelier-ab.md).
# Der Juwelier L119 und der Hehler im Pfandhaus L145: Tür aus art/karte3/npc-daten.json (laeden: x, y, Tür im Gehwegnetz), Öffnungszeiten und Namen (Platzhalter) aus art/karte3/wirtschaft.json.
# Aufruf: python3 tools/karte3/heist_daten.py [ausgabe]   → art/karte3/heist-daten.json
import json, hashlib, sys
N = json.load(open('art/karte3/npc-daten.json'))['laeden']
W = {l['id']: l for l in json.load(open('art/karte3/wirtschaft.json'))['laeden']}
def ort(i, art):
    t, l = N[i], W[i]
    assert l['art'] == art, '%s ist %s, nicht %s' % (i, l['art'], art)
    assert t[2] == 1, '%s hat keine Tür im Gehwegnetz' % i
    assert l['auf'], '%s hat keine Öffnungszeiten' % i
    return dict(id=i, name=l['name'], x=t[0], y=t[1], auf=l['auf'])
aus = dict(stand='29.11.2026, Ausbau-Lauf C 4', quelle='tools/karte3/heist_daten.py; npc-daten.json (Türen), wirtschaft.json (Art, Name, Öffnungszeiten)',
           juwelier=ort('L119', 'uhren'), hehler=ort('L145', 'pfandhaus'))
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/heist-daten.json'
open(AUS, 'w').write(s)
print('heist-daten.json: Juwelier %(id)s %(name)s Tür (%(x)s, %(y)s)' % aus['juwelier'], '· Hehler %(id)s %(name)s Tür (%(x)s, %(y)s)' % aus['hehler'], '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
