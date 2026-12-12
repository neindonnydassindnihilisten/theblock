#!/usr/bin/env python3
# THE BLOCK – Gegenproben zur Prüfung der Bevölkerung (LB1–LB9): je Prüfung eine absichtlich falsche Datei; die Prüfung muss am richtigen Teil rot werden.
# Aufruf: python3 tools/leben/pruef_bevoelkerung_gegenproben.py [bevoelkerung.json]
import sys, os, json, copy, subprocess, tempfile, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
DATEI = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/leben/bevoelkerung.json'
B0 = json.load(open(DATEI)); G = json.load(open('art/karte3/gehwege.json'))
par = list(range(len(G['punkte'])))
def f(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for e in G['kanten']: par[f(e[0])] = f(e[1])
gross = collections.Counter(f(i) for i in range(len(par))).most_common(1)[0][0]; insel = next(i for i in range(len(par)) if f(i) != gross)
def lb1(B):
    oi = {o['id']: o for o in B['orte']}; weg = [p for p in B['personen'] if oi[p['h']]['v'] == 'Nordvorstadt' and not p.get('g') and p['l'] == 'rente'][:30]
    for p in weg: oi[p['h']]['n'] += 1; B['personen'].remove(p)
def lb2(B): next(o for o in B['orte'] if o.get('b', 0) > 5)['n'] += 1
def lb3(B): next(o for o in B['orte'] if o['art'] == 'kneipe')['k'] = insel
def lb4(B):
    for p in [p for p in B['personen'] if p['l'] == 'ohne' and not p.get('g')][:300]: p['a'] = 16; p.pop('auto', None)
def lb5(B):
    for p in [p for p in B['personen'] if p['l'] == 'arbeit' and p['ar'].startswith('H:') and not p.get('g')][:100]: p['ar'] = 'aus:bahn'
def lb6(B):
    L = next(o for o in B['orte'] if o['art'] == 'friseur'); ziel = next(o for o in B['orte'] if o['id'] == 'H:P3286')
    for p in B['personen']:
        if p.get('ar') == L['id']: p['ar'] = ziel['id']
def lb7(B): del next(p for p in B['personen'] if p.get('g') == 'dealer')['g']
def lb8(B): p = next(p for p in B['personen'] if p['s'] == 'einfach' and not p.get('g')); p['s'] = 'arm'
PROBEN = [('LB1', lb1), ('LB2', lb2), ('LB3', lb3), ('LB4', lb4), ('LB5', lb5), ('LB6', lb6), ('LB7', lb7), ('LB8', lb8), ('LB9', None)]
tmp = tempfile.mkdtemp(); gut = 0
for nr, fn in PROBEN:
    pf = os.path.join(tmp, nr + '.json')
    if fn: B = copy.deepcopy(B0); fn(B); open(pf, 'w').write(json.dumps(B, ensure_ascii=False, separators=(',', ':')))
    else: open(pf, 'w').write(open(DATEI).read() + ' ')                            # LB9: Datei weicht vom Generator ab
    r = subprocess.run([sys.executable, 'tools/leben/pruef_bevoelkerung.py', pf] + ([] if nr == 'LB9' else ['--ohne-lb9']), capture_output=True, text=True)
    rot = [z.split()[1] for z in r.stdout.split('\n') if z.startswith('ROT')]
    ok = rot == [nr]; gut += ok; print(('rot (gut) ' if ok else 'FALSCH    ') + nr + ': rot sind ' + (', '.join(rot) or 'keine'))
print('Gegenproben Bevölkerung: %d von %d rot am richtigen Teil' % (gut, len(PROBEN))); sys.exit(0 if gut == len(PROBEN) else 1)
