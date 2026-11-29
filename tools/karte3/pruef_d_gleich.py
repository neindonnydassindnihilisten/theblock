#!/usr/bin/env python3
# THE BLOCK – Prüfung „nichts außer Läden geändert“ (AUSBAU-D, Spur D Stadtdesign; Bauzettel docs/plan/bauzettel-versorgung-ab.md Abschnitt 1).
# Vergleicht den heutigen Stand mit dem Vergleichs-Commit (Stand vor Spur D, f9005ac):
#   – spurnetz.json, gehwege.json, karte.json, lage.json, l3/, geo/: byte-gleich (Straßen, Netze, Grundstücke, Höhe, Wasser)
#   – haeuser.json: dieselben Körper in derselben Reihenfolge; je Körper alle Felder gleich außer den Feldern, die ein Laden im Erdgeschoss ändern darf (ERLAUBT)
#   – dist/der-block-karte3.html byte-gleich
# Aufruf: python3 tools/karte3/pruef_d_gleich.py [--gegen <commit>] [--selbsttest]   Rückgabewert 0 = gleich, 1 = Befunde, 2 = Selbsttest rot
import json, os, subprocess, sys, hashlib, copy
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
GEGEN = sys.argv[sys.argv.index('--gegen') + 1] if '--gegen' in sys.argv else 'f9005ac'
BYTEGLEICH = ['art/karte3/spurnetz.json', 'art/karte3/gehwege.json', 'art/karte3/karte.json', 'art/karte3/lage.json', 'art/karte3/geo/stand-l2.json', 'art/karte3/l3/karte.json',
              'dist/der-block-karte3.html', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html']
ERLAUBT = {'laden', 'laeden', 'laden_art', 'laden_name', 'laden_leer', 'wohnungen', 'bewohner', 'arbeitsplaetze', 'laden_moeglich'}   # Felder, die ein Laden im Erdgeschoss ändert (haeuser.py Z. 138–149, 325–333)


def alt(pfad):
    r = subprocess.run(['git', 'show', '%s:%s' % (GEGEN, pfad)], capture_output=True)
    if r.returncode != 0: sys.exit('Vergleichs-Commit %s fehlt im Klon (F78: git fetch --deepen) oder Datei %s fehlt' % (GEGEN, pfad))
    return r.stdout


def vergleiche_haeuser(H0, H1):
    B = []
    K0, K1 = H0['koerper'], H1['koerper']
    if len(K0) != len(K1): B.append('haeuser.json: %d statt %d Körper' % (len(K1), len(K0)))
    for i, (a, b) in enumerate(zip(K0, K1)):
        ka = {k: v for k, v in a.items() if k not in ERLAUBT}; kb = {k: v for k, v in b.items() if k not in ERLAUBT}
        if ka != kb:
            d = sorted(k for k in set(ka) | set(kb) if ka.get(k) != kb.get(k))
            B.append('Körper %d (%s, %s): %s geändert' % (i, a.get('haus'), a.get('teil'), ', '.join(d[:6])))
            if len(B) > 30: B.append('…'); break
    for k in H0:
        if k not in ('koerper', 'laeden_datei') and H0[k] != H1.get(k): B.append('haeuser.json: Feld %s geändert' % k)
    return B


def pruefe(H1=None):
    B = []
    for p in BYTEGLEICH:
        if not os.path.exists(p): B.append('%s fehlt' % p); continue
        if hashlib.sha1(open(p, 'rb').read()).hexdigest() != hashlib.sha1(alt(p)).hexdigest(): B.append('%s nicht byte-gleich mit %s' % (p, GEGEN))
    H0 = json.loads(alt('art/karte3/stadt-haeuser/haeuser.json'))
    if H1 is None: H1 = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
    B += vergleiche_haeuser(H0, H1)
    w0 = sum(k.get('wohnungen', 0) for k in H0['koerper'] if k['teil'] == 'vorder'); w1 = sum(k.get('wohnungen', 0) for k in H1['koerper'] if k['teil'] == 'vorder')
    return B, (w0, w1)


if __name__ == '__main__':
    if '--selbsttest' in sys.argv:
        H = json.load(open('art/karte3/stadt-haeuser/haeuser.json')); ok = []
        for name, f in (('Form eines Körpers', lambda h: h['koerper'][5]['p'][0].__setitem__(0, h['koerper'][5]['p'][0][0] + 0.5)),
                        ('Höhe eines Körpers', lambda h: h['koerper'][7].__setitem__('oben', h['koerper'][7]['oben'] + 1)),
                        ('Körper zusätzlich', lambda h: h['koerper'].append(dict(h['koerper'][0]))),
                        ('Durchfahrt geändert', lambda h: h.__setitem__('durchfahrten', [])),
                        ('nur Laden geändert (muss gleich bleiben)', lambda h: h['koerper'][9].update(laden='LX', wohnungen=0))):
            H2 = copy.deepcopy(H); f(H2); B, _ = pruefe(H2); soll_rot = not name.startswith('nur Laden')
            ok.append((name, bool([b for b in B if 'haeuser' in b or 'Körper' in b]) == soll_rot))
        for n, o in ok: print('%s %s' % ('✔' if o else '✘', n))
        print('SELBSTTEST: %d von %d' % (sum(o for _, o in ok), len(ok))); sys.exit(0 if all(o for _, o in ok) else 2)
    B, (w0, w1) = pruefe()
    print('PRÜFUNG GLEICH (gegen %s): %d Befunde · Wohnungen in Vorderhäusern %d → %d (%+d)' % (GEGEN, len(B), w0, w1, w1 - w0))
    for b in B: print('  - ' + b)
    sys.exit(1 if B else 0)
