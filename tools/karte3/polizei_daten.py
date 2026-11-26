# THE BLOCK – Daten Polizei I (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign; Bauzettel docs/plan/bauzettel-polizei-gd.md).
# Orte als Daten zur Probe, keine neuen Gebäude (Nachtrag 25.11., 11:21): Telefonzellen auf dem Gehwegnetz, die Wache der Karte („Ort: Wache“, Bahnhofsviertel).
# Zahl der Telefonzellen nach Vorbild: Mitte der 90er mehr als 160 000 öffentliche Telefone der Telekom (Statista 4415) für rund 81,8 Mio. Einwohner,
# also eines je rund 510 Einwohner – für 82 592 Bewohner 162. Lage: gierig nach Bewohnern im Umkreis 150 m (wer schon eine Zelle nah hat, zählt weniger), dazu je eine an Post und Markt.
# Aufruf: python3 tools/karte3/polizei_daten.py [ausgabe]   → art/karte3/polizei-daten.json
import json, math, hashlib, sys
ZELLEN_JE_EINWOHNER = 1 / 510
R = 150.0
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; K = G['kanten']
W = json.load(open('art/karte3/wirtschaft.json'))
B = json.load(open('art/karte3/bevoelkerung.json'))
H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
bewohner = W['bewohner'] if isinstance(W['bewohner'], (int, float)) else sum(h['b'] for h in W['haeuser'])
n_soll = round(bewohner * ZELLEN_JE_EINWOHNER)              # 82 592 Bewohner (wirtschaft.json → bewohner, gleich bevoelkerung.json)
# Kandidaten: Knoten, an denen mindestens zwei Gehweg-/Ecken-Kanten enden (nie an einer Tür, nie auf einem Übergang)
grad = {}
for e in K:
    if e[2] in ('gehweg', 'ecke'):
        for i in e[:2]: grad[i] = grad.get(i, 0) + 1
kand = sorted(i for i, g in grad.items() if g >= 2)
# Bewohner je Haus (Hintergrund-Häuser von Wirtschaft I und Benannte nach Wohnung): Ort und Zahl
leute = [(h['x'], h['y'], h['b']) for h in W['haeuser']]
gitter = {}
for j, (x, y, b) in enumerate(leute): gitter.setdefault((int(x // R), int(y // R)), []).append(j)
def nah(x, y):
    gx, gy = int(x // R), int(y // R)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for j in gitter.get((gx + dx, gy + dy), ()):
                if math.hypot(leute[j][0] - x, leute[j][1] - y) <= R: yield j
gewicht = [1.0] * len(leute)
nahe = {i: list(nah(*P[i])) for i in kand}
wahl = []
def pflicht(x, y):
    i = min(kand, key=lambda i: (math.hypot(P[i][0] - x, P[i][1] - y), i)); return i
# Pflicht: an der Post und am Markt (dort stand 1996 fast immer eine Zelle) – Annahme
post = next(l for l in W['laeden'] if l['art'] == 'post'); markt = B['orte']['O:Markt mit Rathaus']
for (x, y) in ((post['tuer'] or [post['x'], post['y']]), (markt['x'], markt['y'])):
    i = pflicht(x, y)
    if i not in wahl:
        wahl.append(i)
        for j in nahe[i]: gewicht[j] *= 0.25
while len(wahl) < n_soll:
    best = max(kand, key=lambda i: (sum(leute[j][2] * gewicht[j] for j in nahe[i]) if i not in wahl and all(math.hypot(P[i][0] - P[k][0], P[i][1] - P[k][1]) >= 60 for k in wahl) else -1, -i))
    wahl.append(best)
    for j in nahe[best]: gewicht[j] *= 0.25
# Wache: das Haus mit Tür, das dem Ort „Wache“ der Karte am nächsten liegt
ow = B['orte']['O:Wache']; T = G['tueren']
haus = min((h for h in T), key=lambda h: (math.hypot(P[T[h]][0] - ow['x'], P[T[h]][1] - ow['y']), h))
aus = dict(stand='26.11.2026, Gamedesign-Lauf 7', quelle='tools/karte3/polizei_daten.py; gehwege.json, wirtschaft.json, bevoelkerung.json',
           telefone=[[i, round(P[i][0], 1), round(P[i][1], 1)] for i in wahl],
           wachen=[dict(id='W1', haus=haus, tuer=T[haus], x=round(P[T[haus]][0], 1), y=round(P[T[haus]][1], 1), ort='O:Wache')],
           bewohner=bewohner, je_einwohner=ZELLEN_JE_EINWOHNER)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/polizei-daten.json'
open(AUS, 'w').write(s)
print('polizei-daten.json:', len(wahl), 'Telefonzellen (Soll', n_soll, '), Wache', haus, aus['wachen'][0]['x'], aus['wachen'][0]['y'], '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
