# THE BLOCK – Daten für NPC I (Gamedesign-Lauf 5, 25.11.2026, Auftrag 2026-11-25-2121-gamedesign; Bauzettel docs/plan/bauzettel-npc-gd.md).
# Schreibt art/karte3/npc-daten.json, die eine Datei, die der Kern src/k3/npc.js im Node-Test UND in der Probe-Spieldatei liest (F58):
#  – waende: Grundrisse der Körper, die am Boden stehen und die Sicht nehmen (ohne Dachteile, ohne Obergeschosse über Durchfahrten)
#  – laeden: je Laden der Punkt vor der Tür (dort sieht man einen Überfall): eigene Ladentür, sonst die Haustür, je 2 m hinaus zum Gehweg
#  – alter: Anteile jung (unter 25) und alt (ab 60) aus den Benannten (art/karte3/bevoelkerung.json, dieselbe Stadt)
# Aufruf: python3 tools/karte3/npc_daten.py [ausgabe]
import json, math, sys

SICHT_TEILE = ('vorder', 'fluegel', 'eg', 'riegel', 'zwickel', 'sonderbau', 'ladenbau', 'hochhaus', 'platzhalter', 'hofbau')   # nicht: og, oberlicht, gelaender, terrasse (Dach oder über einer Durchfahrt)
H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
G = json.load(open('art/karte3/gehwege.json')); GP = G['punkte']; GT = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
B = json.load(open('art/karte3/bevoelkerung.json'))

waende = [[[round(x, 2), round(y, 2)] for x, y in k['p']] for k in H['koerper'] if k['teil'] in SICHT_TEILE]

tuerkante = {}
for e in G['kanten']:
    if e[2] == 'tuer': tuerkante[e[0]] = e[1]; tuerkante[e[1]] = e[0]
laden_haus = {}
for k in H['koerper']:
    for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])): laden_haus.setdefault(l, k['haus'])
laeden = {}
for l in W['laeden']:
    if l.get('tuer'):                                                  # eigene Ladentür (295 von 327): 2 m hinaus zum nächsten Punkt des Gehwegnetzes – die Haustür kann bei großen Häusern weit weg liegen (gemessen 25.11.: bei 86 Läden über 8 m)
        tx, ty = l['tuer']; j = min(range(len(GP)), key=lambda k: (GP[k][0] - tx) ** 2 + (GP[k][1] - ty) ** 2); ox, oy = GP[j]
        d = math.hypot(ox - tx, oy - ty)
        if d > 0.01: s = min(2.0, d); laeden[l['id']] = [round(tx + (ox - tx) / d * s, 1), round(ty + (oy - ty) / d * s, 1), 1]; continue
    h = laden_haus.get(l['id']); i = GT.get(h) if h else None
    if i is None: laeden[l['id']] = [round(l['x'], 1), round(l['y'], 1), 0]; continue     # 0: kein Türpunkt im Gehwegnetz (z. B. Tankstelle) – dann die Mitte, gesehen wird nur, was die Wand nicht verdeckt
    tx, ty = GP[i]; j = tuerkante.get(i); ox, oy = GP[j] if j is not None else (tx, ty + 2)
    d = math.hypot(ox - tx, oy - ty) or 1; s = min(2.0, d)
    laeden[l['id']] = [round(tx + (ox - tx) / d * s, 1), round(ty + (oy - ty) / d * s, 1), 1]

# Türen, durch die man fliehen kann: Häuser mit einem Laden, der nicht leer steht (Wohnhaustüren waren 1996 meist abgeschlossen – zweiter Prüfer, Lauf 5); Punkt-Nummern im Gehwegnetz
offen = sorted({GT[k['haus']] for k in H['koerper'] if k.get('laden') and not k.get('laden_leer') and k['haus'] in GT})
alter = [p['alter'] for p in B['personen']]
aus = dict(stand='25.11.2026, Lauf 5', quelle='haeuser.json, gehwege.json, wirtschaft.json, bevoelkerung.json', sicht_teile=list(SICHT_TEILE),
           waende=waende, laeden=laeden, offene_tueren=offen,
           alter=dict(jung=round(sum(a < 25 for a in alter) / len(alter), 3), alt=round(sum(a >= 60 for a in alter) / len(alter), 3), n=len(alter)))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/npc-daten.json'          # anderer Ort: Prüfung „frisch aus den Quellen“ (test/k3-npc.cjs N10)
json.dump(aus, open(AUS, 'w'), separators=(',', ':'))
print('npc-daten.json:', len(waende), 'Wände,', len(offen), 'offene Türen,', len(laeden), 'Läden (', sum(v[2] for v in laeden.values()), 'mit Tür ), Alter', aus['alter'])
