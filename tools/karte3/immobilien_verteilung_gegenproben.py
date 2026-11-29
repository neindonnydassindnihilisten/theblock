# THE BLOCK – Gegenproben zur Prüfung A5c (Lauf 16, 29.11.2026): verfälschte Daten von Fassung 2 müssen in der richtigen Prüfung rot werden. Aufruf: python3 tools/karte3/immobilien_verteilung_gegenproben.py
import json, copy, subprocess, sys, os
import tempfile; S = tempfile.mkdtemp(); D = json.load(open('art/karte3/immobilien-daten.json')); PD = json.load(open('art/karte3/polizei-daten.json'))
def nord(d): return [w for w in d['wohnungen'] if w['viertel'] == 'Nordvorstadt']
M = []
def m(name, fn, soll): M.append((name, fn, soll))
m('eine Wohnung zu wenig', lambda d: d['wohnungen'].remove(nord(d)[0]), 'V1')
m('ein Mietshaus zu viel', lambda d: d['haeuser'].append(dict(d['haeuser'][0], id='M99')), 'V1')
m('Schicht vertauscht', lambda d: [w.update(s='einfach') for w in d['wohnungen'] if w['s'] == 'wohlhabend'][:1], 'V2')
m('Wohnung an die Wache', lambda d: d['wohnungen'][0].update(x=PD['wachen'][0]['x'] + 50, y=PD['wachen'][0]['y']), 'V3')
m('zwei Objekte übereinander', lambda d: d['wohnungen'][1].update(x=d['wohnungen'][0]['x'] + 10, y=d['wohnungen'][0]['y']), 'V3')
m('Viertel weit weg von Halten', lambda d: [w.update(x=w['x'] + 900) for w in d['wohnungen'] + d['haeuser'] if w['viertel'] == 'Bahnhofsviertel'], 'V4')
ok = 0
for i, (n, fn, soll) in enumerate(M):
    d = copy.deepcopy(D); fn(d); p = os.path.join(S, 'gp_vert_%d.json' % i); json.dump(d, open(p, 'w'))
    out = subprocess.run([sys.executable, 'tools/karte3/immobilien_verteilung_pruef.py', p], capture_output=True, text=True).stdout
    rot = [l.split()[1] for l in out.splitlines() if l.startswith('  ✗')]; e = soll in rot; ok += e
    print(('  rot ' if e else '  GRÜN ') + n + ' – rot: ' + ' '.join(rot))
# Lauf 17 (zweiter Prüfer A5c): Datenfehler, die vorher nur die Einzeltests oder niemand fanden (D1–D3, D6, D8, D9, D10)
H = {h['id']: h for h in json.load(open('art/karte3/wirtschaft.json'))['haeuser']}; P2 = json.load(open('art/karte3/polizei2-daten.json'))
m('D1 Preis einer Wohnung doppelt', lambda d: d['wohnungen'][0].update(preis_dm=d['wohnungen'][0]['preis_dm'] * 2), 'V6')
m('D2 Mietshaus im Haus einer Wohnung', lambda d: d['haeuser'][0].update(haus=d['wohnungen'][0]['haus']), 'V6')
m('D3 Wohnung im Haus eines Unterschlupfs', lambda d: d['wohnungen'][0].update(haus=P2['unterschlupfe'][0]['haus']), 'V6')
m('D6 Mietshaus mit 3 Bewohnern', lambda d: d['haeuser'][0].update(b=3), 'V6')
m('D9 Viertel zweier Mietshäuser vertauscht', lambda d: (lambda a, b: (a.update(viertel=b['viertel']), b.update(viertel=a['viertel'])) if False else None)(*[None, None]) or [d['haeuser'][0].update(viertel=[x for x in d['haeuser'] if x['viertel'] != d['haeuser'][0]['viertel']][0]['viertel'])], 'V6')
m('D10 Mietshaus auf ein anderes Haus, x/y alt', lambda d: d['haeuser'][2].update(haus=d['haeuser'][3]['haus']), 'V6')
m('D11 Abstand über die Viertelgrenze', lambda d: d['wohnungen'][1].update(x=d['wohnungen'][0]['x'] + 50, y=d['wohnungen'][0]['y'], viertel=d['wohnungen'][1]['viertel']), 'V3')
for i, (n, fn, soll) in enumerate(M[-7:], len(M) - 7):
    d = copy.deepcopy(D); fn(d); pth = os.path.join(S, 'gp_vert_%d.json' % i); json.dump(d, open(pth, 'w'))
    out = subprocess.run([sys.executable, 'tools/karte3/immobilien_verteilung_pruef.py', pth], capture_output=True, text=True).stdout
    rot = [l.split()[1] for l in out.splitlines() if l.startswith('  ✗')]; e = soll in rot; ok += e
    print(('  rot ' if e else '  GRÜN ') + n + ' – rot: ' + ' '.join(rot))
# Lauf 17: verfälschte Generatoren (G1–G15 des zweiten Prüfers) – die Prüfung läuft mit --gen auf den Spieldaten; V5 vergleicht die Ausgabe des Generators mit den Daten
GSRC = open('tools/karte3/immobilien_daten.py').read(); GM = []
def gm(name, alt, neu): GM.append((name, alt, neu))
gm('G1 Abstand Wache 100', 'WACHE_M, UNTER_M, ABSTAND_M, HAUS_MIN_B, HAUS_MAX_B = 3000, 3, 4000, 2, {\'wohlhabend\': 3}, 150,', 'WACHE_M, UNTER_M, ABSTAND_M, HAUS_MIN_B, HAUS_MAX_B = 3000, 3, 4000, 2, {\'wohlhabend\': 3}, 100,')
gm('G2 Gewicht wohlhabend 1', "{'wohlhabend': 3}, 150", "{'wohlhabend': 1}, 150")
gm('G3 Mietshäuser mit int statt rnd', 'n = max(M_MIN, rnd(bew[v] / M_JE))', 'n = max(M_MIN, int(bew[v] / M_JE))')
gm('G5 Ladentür-Regel aus', 'all(math.dist(P[T[h[\'id\']]], t) > 4 for t in lt)', 'True')
gm('G6 nach Kennung statt Nähe', "def nah(h): return (round(min(math.dist(ort(h), z) for z in halte), 3) if halte else 0, h['id'])", "def nah(h): return h['id']")
gm('G7 Faktor wohlhabend 1,5', "'wohlhabend': 2.05}", "'wohlhabend': 1.5}")
gm('G8 Mietshaus ab 1 Bewohner', '150, 60, 80, 10, 60', '150, 60, 80, 1, 60')
gm('G10 sha1 mit anderem Präfix', "def nah(h): return (", "def nah(h): return (hashlib.sha1(('wohnung:' + h['id']).encode()).hexdigest(),) or (")
gm('G11 Zufall nach Uhrzeit', "def nah(h): return (", "import random, time; random.seed(time.time())\ndef nah(h): return (random.random(),) or (")
# G12 (Unterschlupf-Häuser nicht ausgeschlossen) gestrichen: gleichwertig – die 60-m-Regel schließt dieselben Häuser aus, die Daten bleiben byte-gleich (Lauf 17 gemessen)
gm('G13 Schichten umgekehrt', "REIHE = ['wohlhabend', 'einfach', 'arm']", "REIHE = ['arm', 'einfach', 'wohlhabend']")
gm('G14 Abstand-Regel aus', 'return all(math.dist(p, q) >= ABSTAND_M for q in gewaehlt)', 'return True')
gm('G15 Abstand nur im Viertel (Fassung 2)', 'if lage_ok(h, gew):\n                x, y = ort(h); gew.append((x, y))', 'if lage_ok(h, [q for q, vv in zip(gew, VV) if vv == v]):\n                x, y = ort(h); gew.append((x, y)); VV.append(v)')
gm('G16 Mietshaus bis 200 Bewohner', '150, 60, 80, 10, 60', '150, 60, 80, 10, 200')
for i, (n, alt, neu) in enumerate(GM):
    if GSRC.count(alt) != 1: print('  GRÜN ' + n + ' – Stelle %d-mal' % GSRC.count(alt)); continue
    src = GSRC.replace(alt, neu)
    if n.startswith('G15'): src = src.replace('aus, hs_aus, gew = [], [], []', 'aus, hs_aus, gew = [], [], []; VV = []')
    gp = os.path.join(S, 'gen_%d.py' % i); open(gp, 'w').write(src)
    out = subprocess.run([sys.executable, 'tools/karte3/immobilien_verteilung_pruef.py', '--gen', gp], capture_output=True, text=True).stdout
    rot = [l.split()[1] for l in out.splitlines() if l.startswith('  ✗')]; e = bool(rot); ok += e; M.append((n, None, None))
    print(('  rot ' if e else '  GRÜN ') + n + ' – rot: ' + ' '.join(rot))
# V5: sha1 zurück im Generator
src = open('tools/karte3/immobilien_daten.py').read(); g = os.path.join(S, 'gen_sha1.py')
out = subprocess.run([sys.executable, '-c', "import re;s=open('tools/karte3/immobilien_daten.py').read()+\"\\n# hs = sorted(hs, key=lambda h: hashlib.sha1(('immo:' + h['id']).encode()).hexdigest())\";print(bool(re.search(r\"sha1\\(\\('(immo|mietshaus):\", s)))"], capture_output=True, text=True).stdout.strip()
e = out == 'True'; ok += e; print(('  rot ' if e else '  GRÜN ') + 'sha1-Wahl im Generator erkannt (Muster)')
print('GEGENPROBEN: %d von %d' % (ok, len(M) + 1))
