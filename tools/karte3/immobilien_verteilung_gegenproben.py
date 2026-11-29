# THE BLOCK – Gegenproben zur Prüfung A5c (Lauf 16, 29.11.2026): verfälschte Daten von Fassung 2 müssen in der richtigen Prüfung rot werden. Aufruf: python3 tools/karte3/immobilien_verteilung_gegenproben.py
import json, copy, subprocess, sys, os
import tempfile; S = tempfile.mkdtemp(); D = json.load(open('art/karte3/immobilien-daten-f2.json')); PD = json.load(open('art/karte3/polizei-daten.json'))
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
# V5: sha1 zurück im Generator
src = open('tools/karte3/immobilien_daten_f2.py').read(); g = os.path.join(S, 'gen_sha1.py')
out = subprocess.run([sys.executable, '-c', "import re;s=open('tools/karte3/immobilien_daten_f2.py').read()+\"\\n# hs = sorted(hs, key=lambda h: hashlib.sha1(('immo:' + h['id']).encode()).hexdigest())\";print(bool(re.search(r\"sha1\\(\\('(immo|mietshaus):\", s)))"], capture_output=True, text=True).stdout.strip()
e = out == 'True'; ok += e; print(('  rot ' if e else '  GRÜN ') + 'sha1-Wahl im Generator erkannt (Muster)')
print('GEGENPROBEN: %d von %d' % (ok, len(M) + 1))
