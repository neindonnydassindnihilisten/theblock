# THE BLOCK – Daten Telefon-Aufträge (Ausbau-Lauf 11 der Spur A, 29.11.2026, Auftrag 2026-11-29-0450-ausbau-a; Bauzettel docs/plan/bauzettel-telefon-ab.md).
# Orte als Daten, keine neuen Gebäude und keine Bilder. Die Zellen sind die 162 Telefonzellen von Polizei I (polizei-daten.json → telefone, eine Wahrheit: hier nur Kennung und Viertel).
# Je Zelle feste Auftrags-Wege (fester Zufall aus der Kennung, byte-gleich bei gleichem Stand):
#   kurier     4 Wege: Abholung an einer Haustür (Netz 80–500 m von der Zelle), Abgabe an einer anderen Haustür (Netz 400–1 200 m von der Abholung) – Weg auf dem Gehwegnetz gemessen
#   fahrdienst 4 Wege: Fahrgast wartet an einem Bordsteinplatz (Luftlinie 80–500 m von der Zelle), Ziel ein Bordsteinplatz 600–2 000 m Fahrweg weiter – Fahrzeit ohne Verkehr
#              auf dem Spurnetz gemessen (Länge ÷ Straßentempo je Richtung, an Knoten der Halbmesser)
# Die Fristen rechnet der Kern aus diesen Messungen (Bauzettel Abschnitt 4). Aufruf: python3 tools/karte3/telefon_daten.py [ausgabe] → art/karte3/telefon-daten.json
import json, math, hashlib, heapq, sys
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; TU = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
PD = json.load(open('art/karte3/polizei-daten.json'))
S = json.load(open('art/karte3/spurnetz.json'))
N_WEGE = 4
K_AB = (80, 500); K_HIN = (400, 1200)          # A: Kurier – Abholung nah an der Zelle, Abgabe in einem anderen Teil der Gegend
F_AB = (80, 500); F_HIN = (600, 2000)          # A: Fahrdienst – Fahrgast nah an der Zelle, Ziel eine echte Fahrt weiter
def rnd(*t):
    h = hashlib.sha1(('tf|' + '|'.join(map(str, t))).encode()).hexdigest(); return int(h[:12], 16) / 16 ** 12
# ---------- Gehwegnetz ----------
nb = [[] for _ in P]
for k in G['kanten']:
    a, b, l = k[0], k[1], k[3]; nb[a].append((b, l)); nb[b].append((a, l))
def dijkstra(q, grenze):
    d = {q: 0.0}; h = [(0.0, q)]
    while h:
        x, u = heapq.heappop(h)
        if x > d.get(u, 1e18) or x > grenze: continue
        for v, l in nb[u]:
            y = x + l
            if y < d.get(v, 1e18) and y <= grenze: d[v] = y; heapq.heappush(h, (y, v))
    return d
# Haustüren bewohnter Häuser (eine Wahrheit: gehwege.json → tueren)
haus = {h['id']: h for h in W['haeuser']}
tueren = sorted(((h, TU[h]) for h in haus if haus[h]['b'] > 0 and TU.get(h) is not None), key=lambda x: x[0])
tuer_an = {}
for h, i in tueren: tuer_an.setdefault(i, []).append(h)
def viertel_an(x, y):
    h = min(W['haeuser'], key=lambda q: (q['x'] - x) ** 2 + (q['y'] - y) ** 2); return h['v']
# ---------- Spurnetz: Fahrzeit ohne Verkehr ----------
R = S['richtungen']; KN = {k['id']: k for k in S['knoten']}
lang = lambda r: max(s['l'] for s in r['spuren'])
aus = {}
for r in R: aus.setdefault(r['von'], []).append(r)
def fahrzeit(pa, pb):
    ra, rb = R[pa['richtung']], R[pb['richtung']]
    if ra['id'] == rb['id'] and pb['s'] >= pa['s']: return (pb['s'] - pa['s']) / ra['tempo'], pb['s'] - pa['s']
    t0 = (lang(ra) - pa['s']) / ra['tempo'] + KN[ra['nach']]['r'] / 5.0; m0 = lang(ra) - pa['s'] + KN[ra['nach']]['r']
    d = {ra['nach']: (t0, m0)}; h = [(t0, m0, ra['nach'])]; best = None
    while h:
        t, m, u = heapq.heappop(h)
        if t > d[u][0]: continue
        if u == rb['von']:
            best = (t + pb['s'] / rb['tempo'], m + pb['s']); break
        for r in aus.get(u, []):
            # Bögen an Knoten mit 5 m/s (Abbiegen), dazu die Länge der Richtung mit ihrem Straßentempo
            t2 = t + lang(r) / r['tempo'] + KN[r['nach']]['r'] / 5.0; m2 = m + lang(r) + KN[r['nach']]['r']
            if t2 < d.get(r['nach'], (1e18,))[0]: d[r['nach']] = (t2, m2); heapq.heappush(h, (t2, m2, r['nach']))
    return best if best else (None, None)
PARK = S['parken']
zellen = []
for t in PD['telefone']:
    tid, x, y = t
    dz = dijkstra(tid, K_AB[1])
    ab = sorted(i for i, dd in dz.items() if K_AB[0] <= dd <= K_AB[1] and i in tuer_an)
    kur = []
    for n in range(N_WEGE * 6):
        if len(kur) >= N_WEGE or not ab: break
        a = ab[int(rnd(tid, 'k-ab', n) * len(ab))]; da = dijkstra(a, K_HIN[1])
        hin = sorted(i for i, dd in da.items() if K_HIN[0] <= dd <= K_HIN[1] and i in tuer_an)
        if not hin: continue
        b = hin[int(rnd(tid, 'k-hin', n) * len(hin))]
        ha, hb = tuer_an[a][0], tuer_an[b][0]
        if any(k['a'] == ha and k['b'] == hb for k in kur): continue
        kur.append(dict(a=ha, ax=round(P[a][0], 1), ay=round(P[a][1], 1), b=hb, bx=round(P[b][0], 1), by=round(P[b][1], 1), netz_m=round(da[b], 1), zelle_m=round(dz[a], 1),
                        luft_m=round(math.dist(P[a], P[b]), 1)))
    pa_ = sorted((p for p in PARK if F_AB[0] <= math.dist((p['x'], p['y']), (x, y)) <= F_AB[1]), key=lambda p: p['id'])
    fd = []
    for n in range(N_WEGE * 8):
        if len(fd) >= N_WEGE or not pa_: break
        a = pa_[int(rnd(tid, 'f-ab', n) * len(pa_))]
        kand = [p for p in PARK if 300 <= math.dist((p['x'], p['y']), (a['x'], a['y'])) <= F_HIN[1]]
        if not kand: continue
        b = kand[int(rnd(tid, 'f-hin', n) * len(kand))]
        s, m = fahrzeit(a, b)
        if s is None or not (F_HIN[0] <= m <= F_HIN[1]): continue
        if any(f['a'] == a['id'] for f in fd): continue
        fd.append(dict(a=a['id'], ax=round(a['x'], 1), ay=round(a['y'], 1), b=b['id'], bx=round(b['x'], 1), by=round(b['y'], 1), fahr_s=round(s, 1), fahr_m=round(m, 1),
                       luft_m=round(math.dist((a['x'], a['y']), (b['x'], b['y'])), 1)))
    zellen.append(dict(id=tid, x=x, y=y, v=viertel_an(x, y), kurier=kur, fahrdienst=fd))
zellen.sort(key=lambda z: z['id'])
d = dict(stand='29.11.2026, Ausbau-Lauf 11 der Spur A', quelle='tools/karte3/telefon_daten.py; polizei-daten.json (telefone), gehwege.json, wirtschaft.json, spurnetz.json',
         zellen=zellen, viertel=sorted({z['v'] for z in zellen}), baender=dict(kurier_ab=K_AB, kurier_hin=K_HIN, fahrdienst_ab=F_AB, fahrdienst_hin=F_HIN), n_wege=N_WEGE)
s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/telefon-daten.json'
open(AUS, 'w').write(s)
nk = sum(len(z['kurier']) for z in zellen); nf = sum(len(z['fahrdienst']) for z in zellen)
um = sorted(k['netz_m'] / k['luft_m'] for z in zellen for k in z['kurier'])
print('telefon-daten.json:', len(zellen), 'Zellen in', len(d['viertel']), 'Vierteln;', nk, 'Kurier-Wege (Zellen ohne:', sum(1 for z in zellen if not z['kurier']), '),', nf, 'Fahrdienst-Wege (Zellen ohne:',
      sum(1 for z in zellen if not z['fahrdienst']), '); Umweg Gehwegnetz/Luftlinie Median %.2f, 90 %% %.2f' % (um[len(um) // 2], um[int(len(um) * .9)]) if um else '', '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
