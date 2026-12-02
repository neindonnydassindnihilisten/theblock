# THE BLOCK – Daten Polizei I (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign; Bauzettel docs/plan/bauzettel-polizei-gd.md).
# Orte als Daten zur Probe, keine neuen Gebäude (Nachtrag 25.11., 11:21): Telefonzellen auf dem Gehwegnetz, die Wache der Karte („Ort: Wache“, Bahnhofsviertel).
# Zahl der Telefonzellen nach Vorbild: Mitte der 90er mehr als 160 000 öffentliche Telefone der Telekom (Statista 4415) für rund 81,8 Mio. Einwohner,
# also eines je rund 510 Einwohner – für 82 592 Bewohner 162. Lage: gierig nach Bewohnern im Umkreis 150 m (wer schon eine Zelle nah hat, zählt weniger), dazu je eine an Post und Markt.
# Aufruf: python3 tools/karte3/polizei_daten.py [ausgabe]   → art/karte3/polizei-daten.json
import json, math, hashlib, sys, heapq
from shapely.geometry import Polygon, Point   # AUSBAU-D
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
# AUSBAU-D Anfang (Spur D, Paket D4, Bauzettel docs/plan/bauzettel-wachen-ab.md): Zelle nur dort, wo ein Bordsteinplatz bis 40 m liegt (Regel wie src/k3/taxi.js
# platz_bei: Plätze mit s ≥ 10 m und s ≤ kürzeste Spur − 10 m) – sonst kommt kein gerufenes Taxi (Gamedesign-Bericht 5.2: 33 von 162 ohne Platz).
# Vorbild: Telefonzellen standen am Straßenrand (Gehweg an der Fahrbahn), nicht in Höfen; Pflicht-Zellen (Post, Markt) bis 80 m vom Ort.
SN = json.load(open('art/karte3/spurnetz.json')); RI = {r['id']: r for r in SN['richtungen']}
def _kurz(r): return min(sp['l'] for sp in RI[r]['spuren']) if r in RI and RI[r]['spuren'] else 0
HP = [(p['x'], p['y']) for p in SN['parken'] if p['s'] >= 10 and p['s'] <= _kurz(p['richtung']) - 10]
_hz = {}
for x, y in HP: _hz.setdefault((int(x // 40), int(y // 40)), []).append((x, y))
def halteplatz(i):
    x, y = P[i]; gx, gy = int(x // 40), int(y // 40)
    return any(math.hypot(a - x, b - y) <= 40 for dx in (-1, 0, 1) for dy in (-1, 0, 1) for a, b in _hz.get((gx + dx, gy + dy), ()))
kand_alle = kand
PLATTE_P = [Polygon(v['p']) for v in json.load(open('art/karte3/lage.json'))['viertel'] if v['n'].startswith('Platte')]
def in_platte(i): return any(q.contains(Point(*P[i])) for q in PLATTE_P)
kand = [i for i in kand if halteplatz(i) or in_platte(i)]   # Fassung 2 (zweiter Prüfer D4 A5): in der Platte auch in den Höfen (wenige private Anschlüsse, Zellen an Kaufhalle und in den Höfen)
# AUSBAU-D Ende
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
nahe = {i: list(nah(*P[i])) for i in kand_alle}   # AUSBAU-D: auch für Pflicht-Zellen ohne Platz
wahl = []
def pflicht(x, y):
    i = min(kand, key=lambda i: (math.hypot(P[i][0] - x, P[i][1] - y), i))
    if math.hypot(P[i][0] - x, P[i][1] - y) > 80: i = min(kand_alle, key=lambda i: (math.hypot(P[i][0] - x, P[i][1] - y), i))   # AUSBAU-D: ohne Platz bis 80 m die nächste Stelle
    return i
# Pflicht: an jeder Post und am Markt (dort stand 1996 fast immer eine Zelle) – Annahme; AUSBAU-D: an jeder Post, nicht nur an der ersten
posten = [l for l in W['laeden'] if l['art'] == 'post']; markt = B['orte']['O:Markt mit Rathaus']
for (x, y) in [(p_['tuer'] or [p_['x'], p_['y']]) for p_ in posten] + [(markt['x'], markt['y'])]:
    i = pflicht(x, y)
    if i not in wahl:
        wahl.append(i)
        for j in nahe[i]: gewicht[j] *= 0.25
# AUSBAU-D Lauf 6 (N11b, Polizei I P2 auf Fassung 11b): die Wache ist selbst Meldestelle – keine Zelle näher als 60 m an ihrer Tür (wie zwischen Zellen), sonst ist sie nie die nächste Meldestelle
_ow = B['orte']['O:Wache']; _T = G['tueren']; _w1 = P[_T[min((h for h in _T), key=lambda h: (math.hypot(P[_T[h]][0] - _ow['x'], P[_T[h]][1] - _ow['y']), h))]]
while len(wahl) < n_soll:
    best = max(kand, key=lambda i: (sum(leute[j][2] * gewicht[j] for j in nahe[i]) if i not in wahl and all(math.hypot(P[i][0] - P[k][0], P[i][1] - P[k][1]) >= 60 for k in wahl) and math.hypot(P[i][0] - _w1[0], P[i][1] - _w1[1]) >= 60 else -1, -i))
    wahl.append(best)
    for j in nahe[best]: gewicht[j] *= 0.25
# Wache: das Haus mit Tür, das dem Ort „Wache“ der Karte am nächsten liegt
ow = B['orte']['O:Wache']; T = G['tueren']
haus = min((h for h in T), key=lambda h: (math.hypot(P[T[h]][0] - ow['x'], P[T[h]][1] - ow['y']), h))
# AUSBAU-D Anfang (Paket D4): zweite Wache (Polizeistation) – 1 Revier oder Station je rund 52 000 EW (bpb APuZ „Deutsche Länderpolizeien“, Hessen nach 2001;
# schwache Quelle). Lage: das Haus mit Tür an einer Haupt- oder Sammelstraße, das den mit Bewohnern gewichteten FUSSWEG (Gehwegnetz) zur nächsten Wache am stärksten
# verkürzt (Fassung 2; eigene Wahl WD21 – Lage einer Wache nach dem Weg der Bewohner hat kein Vorbild). Daten zur Probe: das Haus bleibt Wohnhaus wie bei W1; polizei.js liest bisher nur wachen[0].
WACHEN_D = max(1, round(bewohner / 52000))
_str = [sp['p'] for r in SN['richtungen'] if r['kl'] in ('haupt', 'sammel') for sp in r['spuren'][:1]]
_sz = {}
for pl in _str:
    for a, b in zip(pl, pl[1:]):
        for t in range(0, int(math.dist(a, b) // 5) + 1):
            f = t * 5 / max(1e-6, math.dist(a, b)); q = (a[0] + (b[0] - a[0]) * min(1, f), a[1] + (b[1] - a[1]) * min(1, f)); _sz.setdefault((int(q[0] // 20), int(q[1] // 20)), []).append(q)
def an_strasse(i):
    x, y = P[i]; gx, gy = int(x // 20), int(y // 20)
    return any(math.hypot(a - x, b - y) <= 20 for dx in (-1, 0, 1) for dy in (-1, 0, 1) for a, b in _sz.get((gx + dx, gy + dy), ()))
wachen_d = [haus]
# Fassung 2 (zweiter Prüfer D4 A6/A11): Gewinn nach FUSSWEG auf dem Gehwegnetz (der Bahndamm hat wenige Durchgänge); Kandidaten: die 40 besten nach Luftlinie, dann genau
NB = {}
for e in K:
    l_ = float(e[3]) if e[3] else math.dist(P[e[0]], P[e[1]]); NB.setdefault(e[0], []).append((e[1], l_)); NB.setdefault(e[1], []).append((e[0], l_))
def wege(qs):
    d = {q: 0.0 for q in qs}; h = [(0.0, q) for q in qs]
    while h:
        s_, u = heapq.heappop(h)
        if s_ > d[u]: continue
        for v_, l_ in NB.get(u, ()):
            if s_ + l_ < d.get(v_, 1e18): d[v_] = s_ + l_; heapq.heappush(h, (s_ + l_, v_))
    return d
_mit_laden = {k['haus'] for k in H['koerper'] if k.get('laeden') or k.get('laden')}   # Lauf 6 (zweiter Prüfer N10, Befund 1, Runde 2: nach Haus, nicht nach Grundstück – auch Plattenhäuser): keine Wache im Haus eines Ladens (W2 lag im Haus des Markts L032)
wh = [h for h in W['haeuser'] if h['id'] in T and h['b'] > 0 and h['id'] not in _mit_laden]
while len(wachen_d) < WACHEN_D:
    dj = wege([T[w_] for w_ in wachen_d]); dh = [(hh, dj.get(T.get(hh['id'], -1), 5000.0)) for hh in W['haeuser']]
    luft = sorted((h for h in wh if an_strasse(T[h['id']]) and h['id'] not in wachen_d), key=lambda c: c['id'])   # Lauf 6 (Rundgang-Prüfer Befund 3): alle Kandidaten genau nach Fußweg (vorher 40 nach einem gemischten Maß aus Fußweg und Luftlinie)
    def gewinn(c):
        dc = wege([T[c['id']]]); return round(sum(hh['bw'] * (d - min(d, dc.get(T.get(hh['id'], -1), 5000.0))) for hh, d in dh), 1)
    best = max(luft, key=lambda c: (gewinn(c), c['id']))
    wachen_d.append(best['id'])
# AUSBAU-D Ende
aus = dict(stand='26.11.2026, Gamedesign-Lauf 7', quelle='tools/karte3/polizei_daten.py; gehwege.json, wirtschaft.json, bevoelkerung.json',
           telefone=[[i, round(P[i][0], 1), round(P[i][1], 1)] for i in wahl],
           wachen=[dict(id='W1', haus=haus, tuer=T[haus], x=round(P[T[haus]][0], 1), y=round(P[T[haus]][1], 1), ort='O:Wache')] +
                  [dict(id='W%d' % (k_ + 2), haus=h_, tuer=T[h_], x=round(P[T[h_]][0], 1), y=round(P[T[h_]][1], 1), ort=None, ausbau='D') for k_, h_ in enumerate(wachen_d[1:])],   # AUSBAU-D
           bewohner=bewohner, je_einwohner=ZELLEN_JE_EINWOHNER)
s = json.dumps(aus, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/polizei-daten.json'
open(AUS, 'w').write(s)
print('polizei-daten.json:', len(wahl), 'Telefonzellen (Soll', n_soll, '), Wachen', len(aus['wachen']), haus, aus['wachen'][0]['x'], aus['wachen'][0]['y'], '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
