#!/usr/bin/env python3
# THE BLOCK – Karte 3: Flächenanteile je Viertel (Vergleich mit dem Hamburger Planrecht, 15.11.2026). Aufruf: python3 tools/karte3/mess_anteile.py art/karte3/karte.json art/karte3/lage.json
# Vorbild: SB10 (Messwerkzeug, keine Bauregel)
# Anteile der Feldarten je Viertel von Karte 3 (1 Fahrbahn, 2 Gehweg, 3 Grün, 4 Wasser, 5 Damm, 8 Bauland, 9 Brücke)
import json, sys, numpy as np
from matplotlib.path import Path
K = json.load(open(sys.argv[1])); L = json.load(open(sys.argv[2])); N = K['w']; M = K['massstab_m']
a = np.zeros(N * N, np.uint8); i = 0; r = K['t']
for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
T = a.reshape(N, N)
yy, xx = np.mgrid[0:N, 0:N]; P = np.c_[(xx.ravel() + .5) * M, (yy.ravel() + .5) * M]
def fl(p): return Path(np.array(p)).contains_points(P).reshape(N, N)
for v in L['viertel']:
    inn = fl(v['p'])
    for o in v.get('ohne', []): inn &= ~fl(next(w['p'] for w in L['viertel'] if w['n'] == o))
    t = T[inn]; n = len(t)
    if n == 0: continue
    f = lambda c: (t == c).sum() / n * 100
    print(f"{v['n']:28s} {n*M*M/1e4:6.1f} ha  Bauland {f(8):4.1f} %  Fahrbahn {f(1):4.1f} %  Gehweg {f(2):4.1f} %  Grün {f(3):4.1f} %  Wasser {f(4):4.1f} %  Verkehr zus. {f(1)+f(2):4.1f} %")
