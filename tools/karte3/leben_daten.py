# THE BLOCK – Daten Leben (Ausbau-Lauf C 1, 27.11.2026, Auftrag 2026-11-27-1709-ausbau-c; Bauzettel docs/plan/bauzettel-leben-ab.md).
# Orte als Daten zur Probe, keine neuen Gebäude: das Krankenhaus (Sonderfläche „Krankenhaus“ aus lage.json; Punkt = Mitte des längsten Gehwegstücks
# an der Seite zur Plattenstraße, „Hauptzufahrt Plattenstraße“), Apotheken (Laden-Art apotheke) und Essen (Laden-Arten imbiss, currywurst).
# Je Laden der Punkt vor der Ladentür aus npc-daten.json (nur Läden mit Tür im Gehwegnetz), Öffnungszeiten aus wirtschaft.json,
# Preis der Mahlzeit = erste Ware der Laden-Art aus daten/wirtschaft.json (dieselbe Zahl, mit der die Wirtschaft rechnet).
# Aufruf: python3 tools/karte3/leben_daten.py [ausgabe]   → art/karte3/leben-daten.json
import json, math, hashlib, sys
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']
W = json.load(open('art/karte3/wirtschaft.json'))
WT = json.load(open('daten/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))
LG = json.load(open('art/karte3/lage.json'))
def laeden(art, mit_preis=False):
    r = []
    for l in sorted(W['laeden'], key=lambda l: l['id']):
        p = ND['laeden'].get(l['id'])
        if l['art'] != art or not p or not p[2]: continue
        d = dict(id=l['id'], art=art, x=p[0], y=p[1], auf=l['auf'])
        if mit_preis: d['preis'] = WT['arten'][art]['waren'][0][1]
        r.append(d)
    return r
KH = [s for s in LG['sonderflaechen'] if s['n'] == 'Krankenhaus']
assert len(KH) == 1, 'genau ein Krankenhaus erwartet'
x0, y0, x1, y1 = KH[0]['ring']
PS = next(s for s in LG['hauptstrassen'] if s['n'] == 'Plattenstraße')
ys = sorted(p[1] for p in PS['p'])[1]                                   # Achse der Plattenstraße (waagrechtes Stück)
assert abs(ys - y0) < 1, 'Plattenstraße liegt nicht am Nordrand des Krankenhauses'
# Gehwegstücke auf der Krankenhaus-Seite der Plattenstraße: beide Enden bis 16 m südlich der Achse, innerhalb der Breite der Fläche (± 15 m)
kand = []
for e in G['kanten']:
    if e[2] != 'gehweg': continue
    a, b = P[e[0]], P[e[1]]
    if all(ys < q[1] <= ys + 16 and x0 - 15 <= q[0] <= x1 + 15 for q in (a, b)): kand.append((math.dist(a, b), e[0], e[1]))
assert kand, 'kein Gehweg vor dem Krankenhaus'
l, i, j = max(kand)
kh = dict(id='KH1', flaeche='Krankenhaus', x=round((P[i][0] + P[j][0]) / 2, 1), y=round((P[i][1] + P[j][1]) / 2, 1), gehweg=[i, j], auf=None)
aus = dict(stand='27.11.2026, Ausbau-Lauf C 1', quelle='tools/karte3/leben_daten.py; lage.json, gehwege.json, wirtschaft.json, npc-daten.json, daten/wirtschaft.json',
           krankenhaus=kh, apotheken=laeden('apotheke'), essen=laeden('imbiss', True) + laeden('currywurst', True))
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/leben-daten.json'
open(AUS, 'w').write(s)
print('leben-daten.json: Krankenhaus', kh['x'], kh['y'], '(Gehwegstück %.0f m) ·' % l, len(aus['apotheken']), 'Apotheken ·', len(aus['essen']), 'Essen ·', 'sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
