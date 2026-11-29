# THE BLOCK – Daten Flohmarkt (Ausbau-Lauf 10 der Spur A, 29.11.2026, Auftrag 2026-11-29-0158-ausbau-a; Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7).
# Ort als Daten, keine neuen Gebäude und keine Bilder: die Sonderfläche „Flohmarkt“ aus karte.json (Hof an einem alten Speicher an der Kaistraße). In ihrer Mitte steht der
# Platzhalter-Körper des Speichers (haeuser.json, teil „platzhalter“, 6 m vom Rand des Grundstücks) – die Stände stehen im 6 m breiten Hof rundherum, je in der Mitte des Streifens:
#   Süd (Kaistraße) und Nord je 8, West und Ost je 4 (zusammen 24); der eigene Platz des Spielers in der Mitte des Weststreifens. Abstand der Stände mindestens 6 m (Handeln bis 2,5 m – die Kreise berühren sich nie).
# Alles fest, byte-gleich bei gleichem Stand. Prüft selbst: jeder Platz im Grundstück, in keinem Körper, mindestens 1,5 m von jedem Körper.
# Aufruf: python3 tools/karte3/flohmarkt_daten.py [ausgabe] → art/karte3/flohmarkt-daten.json
import json, math, hashlib, sys
K = json.load(open('art/karte3/karte.json'))
H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']
fl = next(s for s in K['sonderflaechen'] if s['n'] == 'Flohmarkt')
x0, y0, x1, y1 = fl['grund']
def drin(px, py, P):
    c = False
    for i in range(len(P)):
        ax, ay = P[i]; bx, by = P[i - 1]
        if (ay > py) != (by > py) and px < (bx - ax) * (py - ay) / (by - ay) + ax: c = not c
    return c
def abstand_rand(px, py, P):
    m = 1e9
    for i in range(len(P)):
        ax, ay = P[i]; bx, by = P[i - 1]; dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
        u = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L)); m = min(m, math.hypot(ax + u * dx - px, ay + u * dy - py))
    return m
# der Speicher: der Platzhalter-Körper im Grundstück (genau einer)
sp = [k for k in H if k['teil'] == 'platzhalter' and all(x0 <= p[0] <= x1 and y0 <= p[1] <= y1 for p in k['p'])]
assert len(sp) == 1, 'Speicher (Platzhalter) im Flohmarkt nicht genau einmal: %d' % len(sp)
bx0 = min(p[0] for p in sp[0]['p']); bx1 = max(p[0] for p in sp[0]['p']); by0 = min(p[1] for p in sp[0]['p']); by1 = max(p[1] for p in sp[0]['p'])
ys, yn, xw, xo = (by1 + y1) / 2, (y0 + by0) / 2, (x0 + bx0) / 2, (bx1 + x1) / 2      # Mitte der Streifen: Süd (Kaistraße), Nord, West, Ost
staende = []
for i in range(8): staende.append(dict(id='FM%02d' % len(staende), seite='sued', x=round(x0 + 4 + 7 * i, 1), y=round(ys, 1)))
for i in range(8): staende.append(dict(id='FM%02d' % len(staende), seite='nord', x=round(x0 + 4 + 7 * i, 1), y=round(yn, 1)))
mitte = (by0 + by1) / 2
for seite, x in (('west', xw), ('ost', xo)):
    for dy in (-13.4, -6.7, 6.7, 13.4): staende.append(dict(id='FM%02d' % len(staende), seite=seite, x=round(x, 1), y=round(mitte + dy, 1)))
eigen = dict(id='FMEIGEN', seite='west', x=round(xw, 1), y=round(mitte, 1))
alle = staende + [eigen]
for s in alle:
    assert x0 < s['x'] < x1 and y0 < s['y'] < y1, 'Platz außerhalb des Grundstücks: %s' % s
    for k in H:
        assert not drin(s['x'], s['y'], k['p']), 'Platz %s in Körper %s' % (s['id'], k['haus'])
        if any(abs(p[0] - s['x']) < 60 and abs(p[1] - s['y']) < 60 for p in k['p']): assert abstand_rand(s['x'], s['y'], k['p']) >= 1.5, 'Platz %s zu nah an %s' % (s['id'], k['haus'])
amin = min(math.hypot(a['x'] - b['x'], a['y'] - b['y']) for a in alle for b in alle if a is not b)
assert amin >= 6.0, 'Stände zu eng: %.2f m (Handeln bis 2,5 m: Kreise dürfen sich nicht berühren, dazu 1 m)' % amin
d = dict(stand='29.11.2026, Ausbau-Lauf 10 der Spur A', quelle='tools/karte3/flohmarkt_daten.py; karte.json sonderflaechen „Flohmarkt“, haeuser.json (Platzhalter-Körper des Speichers)',
         n=fl['n'], viertel=fl['viertel'], grund=fl['grund'], speicher=[bx0, by0, bx1, by1], vorbild=fl['vorbild'], staende=staende, eigen=eigen, abstand_min=round(amin, 2))
s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/flohmarkt-daten.json'
open(AUS, 'w').write(s)
print('flohmarkt-daten.json:', len(staende), 'Stände (Süd 8, Nord 8, West 4, Ost 4) und der eigene Platz', (eigen['x'], eigen['y']), '· Speicher', d['speicher'], '· Abstand min %.2f m' % amin, '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
