# THE BLOCK – Daten Polizei II (Gamedesign-Lauf 8, 26.11.2026, Auftrag 2026-11-26-0618-gamedesign; Bauzettel docs/plan/bauzettel-polizei2-gd.md).
# Orte als Daten zur Probe, keine neuen Gebäude (Nachtrag 25.11., 11:21): Kleidungsläden (Laden-Art klamotten), Lackierer (Laden-Art werkstatt),
# Uniform (Wache aus polizei-daten.json), zwei Unterschlüpfe als Platzhalter-Wohnungen (Wohnhaus-Tür am Markt und am Geld-Versteck V1).
# Je Laden der Punkt vor der Ladentür aus npc-daten.json (nur Läden mit Tür im Gehwegnetz) und die Öffnungszeiten aus wirtschaft.json.
# Aufruf: python3 tools/karte3/polizei2_daten.py [ausgabe]   → art/karte3/polizei2-daten.json
import json, math, hashlib, sys
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))
PD = json.load(open('art/karte3/polizei-daten.json'))
B = json.load(open('art/karte3/bevoelkerung.json'))
GO = json.load(open('art/karte3/geld-orte.json'))
def laeden(art):
    r = []
    for l in sorted(W['laeden'], key=lambda l: l['id']):
        p = ND['laeden'].get(l['id'])
        if l['art'] != art or not p or not p[2]: continue
        r.append(dict(id=l['id'], art=art, x=p[0], y=p[1], auf=l['auf']))
    return r
# Wohnhäuser: Bewohner > 0, Tür im Gehwegnetz, keine Ladentür bis 4 m an der Haustür
lt = [l['tuer'] for l in W['laeden'] if l.get('tuer')]
wohn = [h for h in W['haeuser'] if h['b'] > 0 and h['id'] in T and all(math.dist(P[T[h['id']]], t) > 4 for t in lt)]
def unterschlupf(uid, x, y, name):
    h = min(wohn, key=lambda h: (math.dist(P[T[h['id']]], (x, y)), h['id']))
    return dict(id=uid, name=name, haus=h['id'], tuer=T[h['id']], x=round(P[T[h['id']]][0], 1), y=round(P[T[h['id']]][1], 1))
mk = B['orte']['O:Markt mit Rathaus']; v1 = next(v for v in GO['verstecke'] if v['id'] == 'V1')
wa = PD['wachen'][0]
aus = dict(stand='26.11.2026, Gamedesign-Lauf 8', quelle='tools/karte3/polizei2_daten.py; wirtschaft.json, npc-daten.json, gehwege.json, polizei-daten.json, geld-orte.json, bevoelkerung.json',
           klamotten=laeden('klamotten'), werkstaetten=laeden('werkstatt'),
           uniform=[dict(id='UW1', art='wache', x=wa['x'], y=wa['y'], auf=None)],   # nur die Wache (Hof mit abgestellten Einsatzwagen); Waschsalons verworfen (zweiter Prüfer: dort liegen keine Dienstuniformen), eine Wäscherei hat die Karte nicht
           unterschlupfe=[unterschlupf('S1', mk['x'], mk['y'], 'Unterschlupf am Markt (Platzhalter)'), unterschlupf('S2', v1['x'], v1['y'], 'Unterschlupf am Versteck V1 (Platzhalter)')],
           wache=dict(x=wa['x'], y=wa['y'], haus=wa['haus']))
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/polizei2-daten.json'
open(AUS, 'w').write(s)
print('polizei2-daten.json:', len(aus['klamotten']), 'Kleidungsläden,', len(aus['werkstaetten']), 'Lackierer,', len(aus['uniform']), 'Uniform-Orte,', [u['haus'] for u in aus['unterschlupfe']], '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
