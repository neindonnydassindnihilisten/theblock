# Prüft, ob Häuser in Fahrbahn oder Gehweg ragen (Meldung des Projektinhabers 11.11.: Haus ragt auf die Straße)
import json, math
d = json.load(open('art/kiez/kiez.json'))
E = d['vec']['edges']
def segd(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)
def proben(P):
    out = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / .25))
        for k in range(n):
            out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
    return out
fahr, geh = [], []
for hi, h in enumerate(d['haus']):
    worst = (9, None)
    for p in proben(h['p']):
        for e in E:
            pts = e['p']
            for j in range(len(pts) - 1):
                dd = segd(p, pts[j], pts[j + 1])
                halb = e['w'] / 2
                ein = dd - halb            # < 0: in der Fahrbahn
                ein2 = dd - halb - e['sw'] # < 0: auf dem Gehweg
                if ein2 < worst[0]: worst = (ein2, (round(ein, 2), p, e['w']))
    if worst[1] and worst[1][0] < -0.05: fahr.append((hi, h['k'], worst[1]))
    elif worst[0] < -0.3: geh.append((hi, h['k'], round(worst[0], 2)))
print('in der Fahrbahn:', len(fahr))
for f in fahr: print('  ', f)
print('tief im Gehweg (>0.3):', len(geh))
for g in geh[:40]: print('  ', g)
