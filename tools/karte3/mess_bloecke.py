#!/usr/bin/env python3
# THE BLOCK – Karte 3: Blockmaße je Nutzung messen (Vergleich mit den Vorbildern, 15.11.2026). Aufruf: python3 tools/karte3/mess_bloecke.py art/karte3/karte.json
# Vorbild: SB2, SB3, SB5 (Messwerkzeug, keine Bauregel)
# Misst Blöcke von Karte 3: Fläche, kurze und lange Seite (gedrehtes Rechteck), je Viertel; Grundstückstiefe = Fläche / Front
import json, sys, numpy as np
from scipy import ndimage as ndi
K = json.load(open(sys.argv[1])); N = K['w']; M = K['massstab_m']
def rle(r, dt):
    a = np.zeros(N * N, dt); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(N, N)
T = rle(K['t'], np.uint8); NU = rle(K['nutzung'], np.uint8)
lab, n = ndi.label(T == 8)
VN = {30: 'Altstadt (Giebel)', 31: 'Gründerzeit', 32: 'Hafenvorstadt', 33: '30er', 34: '50er', 36: 'Gewerbe', 37: 'Hafen', 38: 'Speicher'}
res = {}
for sl, b in zip(ndi.find_objects(lab), range(1, n + 1)):
    m = lab[sl] == b; jj, ii = np.nonzero(m); nu = np.bincount(NU[sl][m]).argmax()
    if nu not in VN or len(jj) < 20: continue
    P = np.c_[ii, jj].astype(float) * M; P -= P.mean(0)
    best = None
    for a in np.radians(np.arange(0, 90, 2)):
        u = np.array([np.cos(a), np.sin(a)]); v = np.array([-u[1], u[0]])
        du = np.ptp(P @ u) + M; dv = np.ptp(P @ v) + M
        if best is None or du * dv < best[0]: best = (du * dv, min(du, dv), max(du, dv))
    res.setdefault(VN[nu], []).append((len(jj) * M * M / 1e4, best[1], best[2]))
for k, v in res.items():
    v = np.array(v)
    print(f"{k:18s} {len(v):3d} Blöcke  Fläche Median {np.median(v[:,0]):.2f} ha  kurz (netto) Median {np.median(v[:,1]):.0f} m (25–75 %: {np.percentile(v[:,1],25):.0f}–{np.percentile(v[:,1],75):.0f})  lang Median {np.median(v[:,2]):.0f} m")
gs = [g for g in K['grundstuecke'] if not g.get('sonder') and g.get('front', 0) > 0]
for c, nm in VN.items():
    t = np.array([g['flaeche'] / g['front'] for g in gs if g['nutzung'] == c])
    if len(t): print(f"Tiefe {nm:18s} Median {np.median(t):.0f} m  (25–75 %: {np.percentile(t,25):.0f}–{np.percentile(t,75):.0f})")
