# THE BLOCK – Daten Immobilien (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a; Bauzettel docs/plan/bauzettel-immobilien-ab.md).
# Orte als Daten, keine neuen Gebäude: je Viertel 3 Wohnungen „zu verkaufen“ in bestehenden Wohnhäusern (Bewohner, Haustür im Gehwegnetz, keine Ladentür bis 4 m an der Haustür –
# dieselbe Regel wie die Unterschlüpfe in polizei2_daten.py), nicht in den Häusern der beiden Platzhalter-Unterschlüpfe. Wahl fest über sha1 der Hauskennung (kein Zufall, byte-gleich).
# Preis nach Schicht des Hauses (daten/preise.json immo.wohnung.kauf × Faktor). Aufruf: python3 tools/karte3/immobilien_daten.py [ausgabe] → art/karte3/immobilien-daten.json
import json, math, hashlib, sys
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
P2 = json.load(open('art/karte3/polizei2-daten.json'))
PR = json.load(open('daten/preise.json'))
JE_VIERTEL = 3
FAKTOR = {'arm': 0.5, 'einfach': 1.0, 'wohlhabend': 2.6}   # erfahrungen.md 11: „Kaufpreis 0,5- bis 2,6-fach“ nach Schicht (A: drei Schichten der Karte 3)
basis = PR['preise']['immo']['wohnung']['kauf']
lt = [l['tuer'] for l in W['laeden'] if l.get('tuer')]
belegt = {u['haus'] for u in P2['unterschlupfe']}
wohn = [h for h in W['haeuser'] if h['b'] > 0 and h['id'] in T and h['id'] not in belegt and all(math.dist(P[T[h['id']]], t) > 4 for t in lt)]
viertel = sorted({h['v'] for h in wohn})
aus = []
for v in viertel:
    hs = sorted((h for h in wohn if h['v'] == v), key=lambda h: hashlib.sha1(('immo:' + h['id']).encode()).hexdigest())[:JE_VIERTEL]
    for h in sorted(hs, key=lambda h: h['id']):
        x, y = P[T[h['id']]]
        aus.append(dict(id='W' + str(len(aus) + 1), art='wohnung', haus=h['id'], viertel=v, s=h['s'], tuer=T[h['id']], x=round(x, 1), y=round(y, 1), preis_dm=round(basis * FAKTOR[h['s']])))
# A5b (Lauf 5, 16:02): je Viertel 2 ganze Mietshäuser zu verkaufen – Wohnhäuser nach derselben Regel mit mindestens 10 Bewohnern, nicht in Häusern der Wohnungen; ohne Preis (den rechnet der Kern aus der Miete der Wirtschaft)
HAUS_JE_VIERTEL, HAUS_MIN_B = 2, 10
mit_wohnung = {a['haus'] for a in aus}; hs_aus = []
for v in viertel:
    hs = sorted((h for h in wohn if h['v'] == v and h['b'] >= HAUS_MIN_B and h['id'] not in mit_wohnung), key=lambda h: hashlib.sha1(('mietshaus:' + h['id']).encode()).hexdigest())[:HAUS_JE_VIERTEL]
    for h in sorted(hs, key=lambda h: h['id']):
        x, y = P[T[h['id']]]
        hs_aus.append(dict(id='M' + str(len(hs_aus) + 1), art='mietshaus', haus=h['id'], viertel=v, s=h['s'], b=h['b'], tuer=T[h['id']], x=round(x, 1), y=round(y, 1)))
d = dict(stand='28.11.2026, Ausbau-Lauf 5 der Spur A', quelle='tools/karte3/immobilien_daten.py; wirtschaft.json, gehwege.json, polizei2-daten.json, daten/preise.json', wohnungen=aus, haeuser=hs_aus, faktor=FAKTOR, basis_dm=basis)
s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/immobilien-daten.json'
open(AUS, 'w').write(s)
print('immobilien-daten.json:', len(aus), 'Wohnungen,', len(hs_aus), 'Mietshäuser in', len(viertel), 'Vierteln (', ', '.join('%s %d' % (s_, sum(1 for a in aus if a['s'] == s_)) for s_ in FAKTOR), ') · Wohnhäuser zur Wahl', len(wohn), '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
