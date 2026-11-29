# THE BLOCK – Daten Immobilien, FASSUNG 2 (A5c, Lauf 16–17, 29.11.2026; seit Lauf 17 die Spieldaten). Fassung 1: Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a (Bauzettel docs/plan/bauzettel-immobilien-ab.md).
# Orte als Daten, keine neuen Gebäude: Wohnungen „zu verkaufen“ in bestehenden Wohnhäusern (Bewohner, Haustür im Gehwegnetz, keine Ladentür bis 4 m an der Haustür –
# dieselbe Regel wie die Unterschlüpfe in polizei2_daten.py), nicht in den Häusern der beiden Platzhalter-Unterschlüpfe. Kein Zufall, byte-gleich.
# Preis nach Schicht des Hauses (daten/preise.json immo.wohnung.kauf × Faktor). Aufruf: python3 tools/karte3/immobilien_daten.py [ausgabe] → art/karte3/immobilien-daten.json
import json, math, hashlib, sys
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
P2 = json.load(open('art/karte3/polizei2-daten.json'))
PR = json.load(open('daten/preise.json'))
# Fassung 2 (A5c, Lauf 16, 29.11.2026; Bauzettel docs/plan/bauzettel-immobilien-verteilung-ab.md, Prüfung tools/karte3/immobilien_verteilung_pruef.py): Anzahl nach Bewohnern, Schichten nach den Häusern
# des Viertels (wohlhabend × 3), Lage nach Regeln (Wache ≥ 150 m, Unterschlupf ≥ 60 m, untereinander ≥ 80 m, Nähe zur Haltestelle), keine sha1-Wahl. Alle Zahlen A, kippbar (wahlen-a.md, Lauf 16).
# Fassung 3 (Lauf 17, nach dem zweiten Prüfer A5c): Mietshäuser je 4 000 Bewohner, nur Häuser mit 10–60 Bewohnern (kein ganzer Plattenblock), Schichten auch für Mietshäuser, 80 m in der
# ganzen Stadt, feste Reihenfolge (wohlhabend, einfach, arm; erst Wohnungen, dann Mietshäuser; bei Gleichstand Kennung), Rundung wie Math.round. Faktor aus daten/erfahrung-altes-spiel.json KLASSE
# (preis 0,5 / 0,85 / 1,5 / 2,6 für arm / einfach / wohlhabend / reich): Karte 3 kennt drei Schichten, wohlhabend = Mittel der Klassen 3–4 (wie die Ware in A6a). Alle Zahlen A, kippbar.
W_JE, W_MIN, M_JE, M_MIN, GEWICHT, WACHE_M, UNTER_M, ABSTAND_M, HAUS_MIN_B, HAUS_MAX_B = 3000, 3, 4000, 2, {'wohlhabend': 3}, 150, 60, 80, 10, 60
FAKTOR = {'arm': 0.5, 'einfach': 0.85, 'wohlhabend': 2.05}
REIHE = ['wohlhabend', 'einfach', 'arm']
def rnd(x): return int(math.floor(x + 0.5))
PD = json.load(open('art/karte3/polizei-daten.json')); OE = json.load(open('art/karte3/oepnv-daten.json'))
basis = PR['preise']['immo']['wohnung']['kauf']
lt = [l['tuer'] for l in W['laeden'] if l.get('tuer')]
belegt = {u['haus'] for u in P2['unterschlupfe']}
wachen = [(w['x'], w['y']) for w in PD['wachen']]
unter = [tuple(P[T[u['haus']]]) for u in P2['unterschlupfe'] if u.get('haus') in T]
halte = [(h['x'], h['y']) for L in OE['linien'] for h in L['halte']]
wohn = [h for h in W['haeuser'] if h['b'] > 0 and h['id'] in T and h['id'] not in belegt and all(math.dist(P[T[h['id']]], t) > 4 for t in lt)]
viertel = sorted({h['v'] for h in wohn})
bew = {v: sum(h['b'] for h in W['haeuser'] if h['b'] > 0 and h['v'] == v) for v in viertel}
hs_je = {v: {} for v in viertel}
for h in W['haeuser']:
    if h['b'] > 0 and h['v'] in hs_je: hs_je[h['v']][h['s']] = hs_je[h['v']].get(h['s'], 0) + 1
def anteile(n, gew):   # größte Reste, jede Schicht mindestens 1, wenn n reicht (Bauzettel Abschnitt 2)
    S = sorted(gew); tot = sum(gew.values()); roh = {s: n * gew[s] / tot for s in S}; a = {s: int(roh[s]) for s in S}
    if n >= len(S):
        for s in S:
            if a[s] == 0: a[s] = 1
    while sum(a.values()) > n:
        s = max((s for s in S if a[s] > 1), key=lambda s: (a[s] - roh[s], s)); a[s] -= 1
    for s in sorted(S, key=lambda s: (-(roh[s] - int(roh[s])), s)):
        if sum(a.values()) >= n: break
        a[s] += 1
    return a
def ort(h): return tuple(P[T[h['id']]])
def lage_ok(h, gewaehlt):   # gewaehlt: alle bisher gewählten Orte der Stadt (Fassung 3)
    p = ort(h)
    if wachen and min(math.dist(p, q) for q in wachen) < WACHE_M: return False
    if unter and min(math.dist(p, q) for q in unter) < UNTER_M: return False
    return all(math.dist(p, q) >= ABSTAND_M for q in gewaehlt)
def nah(h): return (round(min(math.dist(ort(h), z) for z in halte), 3) if halte else 0, h['id'])
aus, hs_aus, gew = [], [], []
for v in viertel:
    n = max(W_MIN, rnd(bew[v] / W_JE)); soll = anteile(n, {s: c * GEWICHT.get(s, 1) for s, c in hs_je[v].items()})
    for s_ in sorted(soll, key=REIHE.index):
        for h in sorted((h for h in wohn if h['v'] == v and h['s'] == s_), key=nah):
            if sum(1 for a in aus if a['viertel'] == v and a['s'] == s_) >= soll[s_]: break
            if lage_ok(h, gew):
                x, y = ort(h); gew.append((x, y))
                aus.append(dict(id='', art='wohnung', haus=h['id'], viertel=v, s=h['s'], tuer=T[h['id']], x=round(x, 1), y=round(y, 1), preis_dm=rnd(basis * FAKTOR[h['s']])))
aus.sort(key=lambda a: (a['viertel'], a['haus']))
for i, a in enumerate(aus): a['id'] = 'W' + str(i + 1)
# Mietshäuser: Wohnhäuser mit mindestens 10 Bewohnern, nicht in Häusern der Wohnungen, nach denselben Lageregeln; ohne Preis (den rechnet der Kern aus der Miete der Wirtschaft)
mit_wohnung = {a['haus'] for a in aus}
for v in viertel:
    n = max(M_MIN, rnd(bew[v] / M_JE)); gm = {}
    for h in W['haeuser']:
        if h['v'] == v and HAUS_MIN_B <= h['b'] <= HAUS_MAX_B: gm[h['s']] = gm.get(h['s'], 0) + 1
    soll = anteile(n, {s: c * GEWICHT.get(s, 1) for s, c in gm.items()}) if gm else {}
    for s_ in sorted(soll, key=REIHE.index):
      k = 0
      for h in sorted((h for h in wohn if h['v'] == v and h['s'] == s_ and HAUS_MIN_B <= h['b'] <= HAUS_MAX_B and h['id'] not in mit_wohnung), key=nah):
        if k >= soll[s_]: break
        if lage_ok(h, gew):
            x, y = ort(h); gew.append((x, y)); k += 1
            hs_aus.append(dict(id='', art='mietshaus', haus=h['id'], viertel=v, s=h['s'], b=h['b'], tuer=T[h['id']], x=round(x, 1), y=round(y, 1)))
hs_aus.sort(key=lambda a: (a['viertel'], a['haus']))
for i, a in enumerate(hs_aus): a['id'] = 'M' + str(i + 1)
d = dict(stand='29.11.2026, Ausbau-Lauf 16–17 der Spur A (Fassung 3, A5c, nach dem zweiten Prüfer)', quelle='tools/karte3/immobilien_daten.py; wirtschaft.json, gehwege.json, polizei-daten.json, polizei2-daten.json, oepnv-daten.json, daten/preise.json', wohnungen=aus, haeuser=hs_aus, faktor=FAKTOR, basis_dm=basis)
s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/immobilien-daten.json'
open(AUS, 'w').write(s)
print('immobilien-daten.json:', len(aus), 'Wohnungen,', len(hs_aus), 'Mietshäuser in', len(viertel), 'Vierteln (', ', '.join('%s %d' % (s_, sum(1 for a in aus if a['s'] == s_)) for s_ in FAKTOR), ') · Wohnhäuser zur Wahl', len(wohn), '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
