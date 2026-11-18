# Fahren in die bestehende Spieldatei (Aufträge 2026-11-18-2018 und -2050): shapely fehlt in dieser Arbeitsumgebung, darum kein Neubau mit stadt.py.
# Aufruf: python3 tools/karte3/fahren_tausch.py <spieldatei> <alte fahren.js> [<alte welt_motor.html>]
# Tauscht genau den eingebetteten Text der alten src/k3/fahren.js gegen die heutige; mit alter welt_motor.html auch jede geänderte Zeilengruppe des Motors
# (jede alte Gruppe muss genau einmal in der Spieldatei stehen). Setzt die Soll-Texte der Sprungpunkte „Test: Fahren – …“ wie welt3.py und fügt
# „Test: Fahren – Drift Ecke“ nach derselben Regel ein; schon erledigte Schritte werden übersprungen. Bricht ab, wenn ein Text nicht so oft vorkommt wie erwartet.
import json, math, sys, difflib
H, ALT, NEU = sys.argv[1], sys.argv[2], 'src/k3/fahren.js'
h = open(H, encoding='utf-8').read(); alt = open(ALT, encoding='utf-8').read(); neu = open(NEU, encoding='utf-8').read()
def tausch(a, b, n):
    global h
    if h.count(a) != n: sys.exit(f'FEHLER: {a[:60]!r} {h.count(a)}× statt {n}×')
    h = h.replace(a, b)
if alt != neu: tausch(alt, neu, 1)
if len(sys.argv) > 3:                                   # Motor: geänderte Zeilengruppen
    ma = open(sys.argv[3], encoding='utf-8').read().split('\n'); mn = open('tools/welt_motor.html', encoding='utf-8').read().split('\n')
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ma, mn, autojunk=False).get_opcodes():
        if op == 'equal': continue
        if i1 == i2:                                     # reine Einfügung: die alte Zeile davor als Anker (muss genau einmal vorkommen)
            if i1 == 0: sys.exit('FEHLER: Einfügung am Anfang des Motors')
            tausch(ma[i1 - 1], '\n'.join([ma[i1 - 1]] + mn[j1:j2]), 1); continue
        tausch('\n'.join(ma[i1:i2]), '\n'.join(mn[j1:j2]), 1)
if 'Fahrphysik Fassung 5 (18.11., 15:44' in h: tausch("Fahrphysik Fassung 5 (18.11., 15:44, angelehnt an GTA): W Gas, S Bremse, A D lenken, Leertaste Handbremse (Heck kommt, Gegenlenken fängt),",
       "Fahrphysik Fassung 6 (18.11., 20:18): W Gas, S Bremse, A D lenken, Leertaste Handbremse – das Heck bricht nur mit der Handbremse aus; dann hält Gas den Drift, Gegenlenken (bis zum vollen Einschlag, mit leichter Hilfe) nimmt Winkel heraus, Gas weg fängt den Wagen; wer nicht gegenlenkt, dreht sich. Lenkeinschlag 35° langsam bis 12° bei 150 km/h;", 4)
if 'weitere Wagen im Spiel' not in h: tausch("fehlt\":\"Nitro (später), Schaden, Sprünge, Bremslichter, weitere Wagen,", "fehlt\":\"Nitro (später), Schaden, Sprünge, Bremslichter, weitere Wagen im Spiel (Werte für alle 17 stehen in der Tabelle),", 4)
def ecken_einfuegen():                                   # Fassung 7: „Test: Fahren – enge Ecke …“ wie welt3.py (tools/karte3/fahren_orte.py)
    global h
    if 'Test: Fahren – enge Ecke' in h: return
    sys.path.insert(0, 'tools/karte3'); import fahren_orte as FO
    N = json.load(open('art/karte3/spurnetz.json')); LG = json.load(open('art/karte3/lage.json')); bhf = next(o['p'] for o in LG['orte'] if o['n'].startswith('Bahnhof'))
    i = h.find('{"n":"Test: Fahren – Gerade"'); j = h.find('}', h.find('"fehlt"', i)) + 1; g = json.loads(h[i:j]); gs = g['soll'][:g['soll'].index('Hier: ')]
    neu = ''.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ',' for o in FO.orte(N, bhf, gs, g['fehlt']))
    e = h.find('{"n":"Test: Fahren – '); h = h[:e] + neu + h[e:]
    print('ok: enge Ecken eingefügt')
if 'Test: Fahren – Drift Ecke' in h: ecken_einfuegen(); open(H, 'w', encoding='utf-8').write(h); print('ok: Fahren getauscht (Drift Ecke schon da)'); sys.exit(0)
# Drift Ecke: dieselbe Wahl wie welt3.py (rechte Spur, nach Nähe zum Bahnhof sortiert)
N = json.load(open('art/karte3/spurnetz.json')); LG = json.load(open('art/karte3/lage.json'))
bhf = next(o['p'] for o in LG['orte'] if o['n'].startswith('Bahnhof'))
def spur(r): return max(r['spuren'], key=lambda q: q['d'])
def laenge(P): return sum(math.dist(P[i], P[i + 1]) for i in range(len(P) - 1))
def gerade(P):
    (ax, ay), (bx, by) = P[0], P[-1]; L = math.hypot(bx - ax, by - ay) or 1
    return max(abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L for x, y in P)
def punkt(P, s):
    for i in range(len(P) - 1):
        l = math.dist(P[i], P[i + 1])
        if s <= l or i == len(P) - 2:
            t = min(1, s / l) if l else 0; x = P[i][0] + (P[i + 1][0] - P[i][0]) * t; y = P[i][1] + (P[i + 1][1] - P[i][1]) * t
            return x, y, math.atan2(P[i + 1][0] - P[i][0], -(P[i + 1][1] - P[i][1]))
        s -= l
wahl = None
for r in sorted(N['richtungen'], key=lambda r: math.dist(spur(r)['p'][0], bhf)):
    P = spur(r)['p']; L = laenge(P)
    if r['kl'] in ('haupt', 'sammel') and str(r['nach']) in N['phasen'] and L > 170 and not r['kreisel'] and gerade(P) < 1.5: wahl = (r, L - 160); break
if not wahl: sys.exit('FEHLER: keine Strecke für Drift Ecke')
x, y, b = punkt(spur(wahl[0])['p'], wahl[1]); fx, fy = math.sin(b), -math.cos(b)
# Soll-Text wie welt3.py: gemeinsamer Teil aus dem Eintrag „Gerade“, dann der eigene Satz
i = h.find('{"n":"Test: Fahren – Gerade"'); j = h.find('}', h.find('"fehlt"', i)) + 1; g = json.loads(h[i:j])
satz = 'Hier: lange gerade Hauptstraße – hochschalten (0–50 in rund 4 s), Vollbremsung (rund 11 m aus 50 km/h).'
if not g['soll'].endswith(satz): sys.exit('FEHLER: Soll-Text Gerade unerwartet')
o = dict(n='Test: Fahren – Drift Ecke', x=round(x - fx * 4, 1), z=round(y - fy * 4, 1), blick=round(b, 2), auto=[round(x, 1), round(y, 1), round(b, 3)], fest=1, neu=1, k='Neu zum Testen',
         soll=g['soll'][:-len(satz)] + 'Hier: rund 150 m Anlauf auf eine Kreuzung – mit 40–60 km/h (Gang 2–3) einlenken, kurz Leertaste, dann Gas halten und mit A/D den Winkel halten (bis etwa 45°); Gas weg fängt den Wagen.', fehlt=g['fehlt'])
erster = h.find('{"n":"Test: Fahren – '); h = h[:erster] + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ',' + h[erster:]
ecken_einfuegen()
open(H, 'w', encoding='utf-8').write(h)
print('ok: Fahren Fassung 6 eingesetzt; Drift Ecke bei', o['x'], o['z'], 'Strecke', round(laenge(spur(wahl[0])['p'])), 'm, Richtung', wahl[0].get('id', '?'))
