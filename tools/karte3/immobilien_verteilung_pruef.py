# THE BLOCK – Prüfung A5c: Verteilung der Immobilien (Ausbau-Lauf 16 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-immobilien-verteilung-ab.md).
# Geschrieben VOR dem neuen Generator (Regel „erst messen, dann bauen“); Ausgangswert an den Daten von Lauf 5: art/karte3/immobilien-verteilung-ausgangswert.txt.
# Liest nur Daten (wirtschaft.json, gehwege.json, polizei-daten.json, polizei2-daten.json, oepnv-daten.json, immobilien-daten.json); Zahlen aus den Daten, keine festen Ladenlisten (Spur D ändert die Stadt).
# Sollwerte (A, kippbar – Wahlen in wahlen-a.md, Lauf 16):
#   V1 Anzahl nach Bewohnern: Wohnungen je Viertel max(3, round(Bewohner / 3000)), Mietshäuser max(2, round(Bewohner / 6000)) – die alte Zahl 3/2 bleibt die Mindestzahl
#   V2 Schichten nach den Häusern des Viertels: Anteil je Schicht = Häuser der Schicht × Gewicht (wohlhabend 3, sonst 1), größte Reste; jede Schicht des Viertels mindestens eine Wohnung, wenn es genug gibt
#   V3 Lage nach Regeln: mindestens 150 m Luftlinie zur Wache, 60 m zu den Platzhalter-Unterschlüpfen, 80 m zwischen den Objekten eines Viertels (wo das Viertel genug Häuser hat)
#   V4 Erreichbarkeit: Mittel der Wege zur nächsten Haltestelle der gewählten Objekte nicht über dem Median der Kandidaten des Viertels
#   V5 Wahl nicht über sha1 (gelesen wird der Generator aus dem Feld quelle der Daten), Daten Byte-gleich bei zweitem Lauf
# Fassung 2 (Lauf 17, nach dem zweiten Prüfer A5c, 18 Befunde): Rundung wie Math.round (floor(x + 0,5), Befund 13); Mietshäuser je 4 000 Bewohner (Befund 2) und nur Häuser mit 10–60 Bewohnern
#   (kein ganzer Plattenblock, Befund 5); Schichten auch für Mietshäuser (Befund 4); Abstand 80 m in der ganzen Stadt (Befund 7); V6 Daten stimmen mit dem Haus (Tür, Viertel, Schicht,
#   Unterschlupf, Ladentür, Größe, Preis, Kennungen; Befunde 10, 12); V5 auch Zufall und andere Prüfsummen, zweiter Lauf byte-gleich (Befund 11). Preis-Faktoren aus daten/erfahrung-altes-spiel.json
#   KLASSE (Befund 1): arm 0,5, einfach 0,85, wohlhabend Mittel der Klassen 3–4 = 2,05 (wie die Ware, A6a).
# Aufruf: python3 tools/karte3/immobilien_verteilung_pruef.py [immobilien-daten.json] [--ausgang]
import json, math, sys, collections, re, os
GEN_ARG = sys.argv[sys.argv.index('--gen') + 1] if '--gen' in sys.argv else None   # Gegenproben: verfälschter Generator statt des Generators aus dem Feld quelle
ARG = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] != '--gen']
DATEI = ARG[0] if ARG else 'art/karte3/immobilien-daten.json'
SOLL = dict(w_je=3000, w_min=3, m_je=4000, m_min=2, m_b=(10, 60), gewicht={'wohlhabend': 3}, wache_m=150, unterschlupf_m=60, abstand_m=80, laden_m=4,
            faktor={'arm': 0.5, 'einfach': 0.85, 'wohlhabend': 2.05}, basis_dm=json.load(open('daten/preise.json'))['preise']['immo']['wohnung']['kauf'])
rnd = lambda x: int(math.floor(x + 0.5))   # wie Math.round der Tests (Befund 13)
W = json.load(open('art/karte3/wirtschaft.json')); G = json.load(open('art/karte3/gehwege.json')); P, T = G['punkte'], G['tueren']
PD = json.load(open('art/karte3/polizei-daten.json')); P2 = json.load(open('art/karte3/polizei2-daten.json')); OE = json.load(open('art/karte3/oepnv-daten.json'))
I = json.load(open(DATEI))
wachen = [(w['x'], w['y']) for w in PD['wachen']]
unter = [(P[T[u['haus']]][0], P[T[u['haus']]][1]) for u in P2['unterschlupfe'] if u.get('haus') in T]
halte = []
for L in OE['linien']:
    for h in L['halte']:
        halte.append((h['x'], h['y']))
H = {h['id']: h for h in W['haeuser']}
bew = collections.Counter(); haus_s = collections.defaultdict(collections.Counter)
for h in W['haeuser']:
    if h['b'] > 0: bew[h['v']] += h['b']; haus_s[h['v']][h['s']] += 1
erg = []
def pruef(name, fehler, beleg):
    erg.append((name, not fehler)); print(('  ✔ ' if not fehler else '  ✗ ') + name + ' – ' + ('FEHLER ' + ' · '.join(fehler[:8]) + ' · ' if fehler else '') + beleg)
def anteile(n, gew):
    # größte Reste; jede Schicht mindestens 1, wenn n reicht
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
wo = collections.defaultdict(list); mh = collections.defaultdict(list)
for x in I['wohnungen']: wo[x['viertel']].append(x)
for x in I['haeuser']: mh[x['viertel']].append(x)
# V1
f = []; bel = []
for v in sorted(bew):
    sw, sm = max(SOLL['w_min'], rnd(bew[v] / SOLL['w_je'])), max(SOLL['m_min'], rnd(bew[v] / SOLL['m_je']))
    if len(wo[v]) != sw: f.append('%s: %d Wohnungen statt %d (%d Bewohner)' % (v, len(wo[v]), sw, bew[v]))
    if len(mh[v]) != sm: f.append('%s: %d Mietshäuser statt %d' % (v, len(mh[v]), sm))
    bel.append('%s %d/%d' % (v.split(' ')[0], len(wo[v]), len(mh[v])))
pruef('V1 Anzahl nach Bewohnern', f, ', '.join(bel))
# V2
f = []; bel = []
for v in sorted(bew):
    n = len(wo[v]); gew = {s: c * SOLL['gewicht'].get(s, 1) for s, c in haus_s[v].items()}; soll = anteile(n, gew) if n else {}
    ist = collections.Counter(x['s'] for x in wo[v])
    if any(ist.get(s, 0) != soll.get(s, 0) for s in set(soll) | set(ist)): f.append('%s: %s statt %s' % (v, dict(ist), soll))
    # Fassung 2: Mietshäuser ebenso, gewichtet nach den Häusern des Viertels mit 10–60 Bewohnern
    gm = collections.Counter(); [gm.update([h['s']]) for h in W['haeuser'] if h['v'] == v and SOLL['m_b'][0] <= h['b'] <= SOLL['m_b'][1]]
    nm = len(mh[v]); sollm = anteile(nm, {s: c * SOLL['gewicht'].get(s, 1) for s, c in gm.items()}) if nm and gm else {}; istm = collections.Counter(x['s'] for x in mh[v])
    if any(istm.get(s, 0) != sollm.get(s, 0) for s in set(sollm) | set(istm)): f.append('%s: Mietshäuser %s statt %s' % (v, dict(istm), sollm))
    for x in wo[v] + mh[v]:
        if x['haus'] not in H or H[x['haus']]['s'] != x['s']: f.append('%s: Schicht passt nicht zum Haus' % x['id'])
pruef('V2 Schichten nach den Häusern des Viertels', f, 'wohlhabende Wohnungen %d von %d, Mietshäuser %d von %d' % (sum(1 for x in I['wohnungen'] if x['s'] == 'wohlhabend'), len(I['wohnungen']), sum(1 for x in I['haeuser'] if x['s'] == 'wohlhabend'), len(I['haeuser'])))
# V3
f = []; d = math.dist
for x in I['wohnungen'] + I['haeuser']:
    p = (x['x'], x['y'])
    if wachen and min(d(p, q) for q in wachen) < SOLL['wache_m']: f.append('%s %.0f m zur Wache' % (x['id'], min(d(p, q) for q in wachen)))
    if unter and min(d(p, q) for q in unter) < SOLL['unterschlupf_m']: f.append('%s %.0f m zum Unterschlupf' % (x['id'], min(d(p, q) for q in unter)))
for v in ['ganze Stadt']:   # Fassung 2: Abstand in der ganzen Stadt, nicht nur im Viertel (Befund 7)
    L = I['wohnungen'] + I['haeuser']
    for i in range(len(L)):
        for j in range(i + 1, len(L)):
            if d((L[i]['x'], L[i]['y']), (L[j]['x'], L[j]['y'])) < SOLL['abstand_m']: f.append('%s–%s %.0f m' % (L[i]['id'], L[j]['id'], d((L[i]['x'], L[i]['y']), (L[j]['x'], L[j]['y']))))
pruef('V3 Lage nach Regeln (Wache, Unterschlupf, Abstand)', f, '%d Objekte, Wache %d, Unterschlüpfe %d' % (len(I['wohnungen']) + len(I['haeuser']), len(wachen), len(unter)))
# V4
f = []; bel = []
lt = [l['tuer'] for l in W['laeden'] if l.get('tuer')]
kand = collections.defaultdict(list)
belegt = {u['haus'] for u in P2['unterschlupfe']}
for h in W['haeuser']:
    if h['b'] > 0 and h['id'] in T and h['id'] not in belegt:
        q = P[T[h['id']]]; kand[h['v']].append(min(d(q, z) for z in halte) if halte else 0)
for v in sorted(bew):
    L = wo[v] + mh[v]
    if not L or not kand[v] or not halte: continue
    m = sorted(kand[v])[len(kand[v]) // 2]; mw = sum(min(d((x['x'], x['y']), z) for z in halte) for x in L) / len(L)
    if mw > m + 1e-6: f.append('%s: Mittel %.0f m über dem Median %.0f m' % (v, mw, m))
    bel.append('%s %.0f/%.0f' % (v.split(' ')[0], mw, m))
pruef('V4 Erreichbarkeit (Haltestelle)', f, 'Mittel/Median m: ' + ', '.join(bel))
# V5
f = []
GEN = (I.get('quelle') or 'tools/karte3/immobilien_daten.py').split(';')[0].strip()   # der Generator, der die Daten schrieb
if GEN_ARG: GEN = GEN_ARG
src = open(GEN).read()
if re.search(r"sha1\(\('(immo|mietshaus):", src): f.append('Wahl über sha1 im Generator')
# Fassung 2 (Befund 11): auch md5, random, hash( und Uhrzeit; der Generator schreibt bei zweitem Lauf dieselben Bytes (nur, wenn die Daten die Spieldaten sind)
wahl = [l for l in src.split('\n') if not l.lstrip().startswith('#') and not l.lstrip().startswith('print(')]
if any(re.search(r"\b(md5|sha1|sha256|random|hash)\s*\(|import random|time\.time|datetime", l) for l in wahl): f.append('Zufall oder Prüfsumme in der Wahl')
if not ARG or os.path.abspath(DATEI) == os.path.abspath('art/karte3/immobilien-daten.json'):
    import subprocess, tempfile; tmpd = tempfile.mkdtemp(); a1, a2 = os.path.join(tmpd, '1.json'), os.path.join(tmpd, '2.json')
    for a in (a1, a2): subprocess.run([sys.executable, GEN, a], capture_output=True)
    if not (os.path.exists(a1) and open(a1, 'rb').read() == open(a2, 'rb').read() == open(DATEI, 'rb').read()): f.append('Generator nicht byte-gleich mit den Daten')
pruef('V5 Wahl nach Regeln, nicht über sha1', f, 'Generator ' + GEN)
# V6 (Fassung 2, Befunde 10, 12): jedes Objekt stimmt mit seinem Haus – x/y an der Gehwegtür, Viertel und Schicht des Hauses, nicht im Haus eines Unterschlupfs, keine Ladentür bis 4 m,
# Mietshaus 10–60 Bewohner, Preis der Wohnung = Basis × Faktor der Schicht, Kennungen eindeutig, kein Haus doppelt
f = []
for x in I['wohnungen'] + I['haeuser']:
    h = H.get(x['haus'])
    if not h or x['haus'] not in T: f.append('%s: kein Haus mit Tür' % x['id']); continue
    q = P[T[x['haus']]]
    if x.get('tuer') != T[x['haus']] or d((x['x'], x['y']), q) > 0.06: f.append('%s: x/y nicht an der Tür des Hauses' % x['id'])
    if x['viertel'] != h['v'] or x['s'] != h['s']: f.append('%s: Viertel/Schicht nicht die des Hauses' % x['id'])
    if x['haus'] in belegt: f.append('%s: im Haus eines Unterschlupfs' % x['id'])
    if any(d(q, t) <= SOLL['laden_m'] for t in lt): f.append('%s: Ladentür bis %d m' % (x['id'], SOLL['laden_m']))
    if x['art'] == 'mietshaus' and not (SOLL['m_b'][0] <= h['b'] <= SOLL['m_b'][1] and x.get('b') == h['b']): f.append('%s: %d Bewohner' % (x['id'], h['b']))
    if x['art'] == 'wohnung' and x.get('preis_dm') != rnd(SOLL['basis_dm'] * SOLL['faktor'][h['s']]): f.append('%s: Preis %s' % (x['id'], x.get('preis_dm')))
alle = I['wohnungen'] + I['haeuser']
if len({x['id'] for x in alle}) != len(alle) or len({x['haus'] for x in alle}) != len(alle): f.append('Kennung oder Haus doppelt')
pruef('V6 Daten stimmen mit dem Haus', f, '%d Objekte gegen wirtschaft.json und gehwege.json' % len(alle))
gruen = sum(1 for _, o in erg if o)
zeile = 'ERGEBNIS: %d von %d Prüfungen' % (gruen, len(erg))
print(zeile)
if '--ausgang' in sys.argv:
    open('art/karte3/immobilien-verteilung-ausgangswert.txt', 'w').write('\n'.join(('✔ ' if o else '✗ ') + n for n, o in erg) + '\n' + zeile + '\n')
sys.exit(0 if gruen == len(erg) else 1)
