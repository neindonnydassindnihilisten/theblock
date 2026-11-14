#!/usr/bin/env python3
# THE BLOCK – Karte 3: Prüfung der Generator-Ausgabe (Schritt 2, geschrieben VOR dem Generator, Regel „Erst messen, dann bauen“, F27).
# Liest art/karte3/karte.json, hoehe.npy, bruch.npy, spiegel.npy – also genau das, was die Welt liest – und misst:
#   A  Kante ohne Bauwerk: Nachbarfelder (Land–Land) über 0,2 m auf befestigter Fläche bzw. über 1,0 m (1 : 3) im Grünen, oder Land–Wasser über der Böschungsgrenze ohne Kai/Ufermauer (F39)
#   B  Bruchkante ohne Bauwerk: eine senkrechte Kante, die nicht an einem Kai, einer Ufermauer oder einem Bauwerk der Liste liegt
#   C  größter Höhensprung zwischen Nachbarfeldern auf befestigter Fläche (Straße, Gehweg, Hof, Platz) abseits von Bauwerken (Ziel unter 0,2 m); dazu steilste Böschung
#   D  Gefälle auf Fahrbahn und Gehweg (höchstens 6 %)
#   E  lichte Höhe unter jeder Bahnbrücke über Straßen (mindestens 4,5 m)
#   F  Körper mit Kollision auf der Fahrbahn (0)
#   G  Wasser waagerecht (je Gewässer ein Spiegel)
#   H  Rahmen: Land höchstens 10 m, Kai 2–3 m über dem Wasser
#   K  Karte 2 unverändert (Prüfsumme aller Dateien in art/karte2)
# Aufruf: python3 tools/karte3/pruef.py   → Zeilen „ok …“ / „FEHLER …“, am Ende „Prüfung Karte 3: in Ordnung“ oder „… FEHLER“.
import os, sys, json, math
import numpy as np
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
ORDNER = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3'

K = json.load(open(os.path.join(ORDNER, 'karte.json'))); M = K['massstab_m']; N = K['w']
Z = np.load(os.path.join(ORDNER, 'hoehe.npy')); BR = np.load(os.path.join(ORDNER, 'bruch.npy')); SP = np.load(os.path.join(ORDNER, 'spiegel.npy'))
T = np.zeros(N * N, np.uint8); i = 0
for k in range(0, len(K['t']), 2): T[i:i + K['t'][k + 1]] = K['t'][k]; i += K['t'][k + 1]
T = T.reshape(N, N)
NASS = ~np.isnan(SP); FEST = T == 5; BEF = np.isin(T, (1, 2, 8))
# Wo die Lage eine Mauer am Ufer vorsieht – unabhängig vom Generator aus art/karte3/lage.json gelesen (zweiter Prüfer 17:3x: B nahm jede Kante als Kai an)
from matplotlib.path import Path as _P
_LG = json.load(open(os.path.join(ORDNER, 'lage.json'))); _cx = (np.arange(N) + .5) * M; _X, _Y = np.meshgrid(_cx, _cx); _pts = np.c_[_X.ravel(), _Y.ravel()]
MAUERUFER = np.zeros((N, N), bool); MAUERART = {}
for _u in _LG['ufer']:
    if _u['art'] not in ('kaimauer', 'ufermauer'): continue
    if _u.get('von'):                                          # Kai als Linie: Wasser und Land bis 4,5 m daneben
        (x0, y0), (x1, y1) = _u['von'], _u['bis']; dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy or 1
        t = np.clip(((_X - x0) * dx + (_Y - y0) * dy) / l2, 0, 1); m = np.hypot(_X - x0 - t * dx, _Y - y0 - t * dy) <= 4.5
    else: m = _P(next(w['p'] for w in _LG['wasser'] if w['n'] == _u['n'])).contains_points(_pts).reshape(N, N)
    if _u['n'] == 'Kai Hafen West':                            # „und die Ränder beider Becken“
        for _w in _LG['wasser']:
            if _w['n'].startswith('Hafenbecken'): m |= _P(_w['p']).contains_points(_pts).reshape(N, N)
    MAUERUFER |= m; MAUERART[_u['n']] = (_u['art'], m)                      # Wasser; Feld unter einem festen Körper (Damm, Gebäude)
fehl = []; zeilen = []
def melde(ok, text):
    zeilen.append(('ok    ' if ok else 'FEHLER') + ' ' + text)
    if not ok: fehl.append(text)

# Nachbarpaare (Ost: bit 1, Süd: bit 2)
paare = []
for bit, A, B in ((1, np.s_[:, :-1], np.s_[:, 1:]), (2, np.s_[:-1, :], np.s_[1:, :])):
    paare.append((bit, A, B))
A_n = B_n = C_max = 0; C_ort = None; bruch_ohne = 0
for bit, A, B in paare:
    za, zb = Z[A], Z[B]; na, nb = NASS[A], NASS[B]; fa, fb = FEST[A], FEST[B]; br = (BR[A] & bit) > 0
    land = ~na & ~nb & ~fa & ~fb; d = np.abs(za - zb)
    # A: Land–Land ohne Bruchkante über 0,2 m
    bef = BEF[A] & BEF[B]; a1 = land & ~br & (d > np.where(bef, 0.2, 1.0)); A_n += int(a1.sum())
    # A: Land–Wasser: Land höher als Spiegel + 0,5 m ohne Bruchkante (Kai/Ufermauer)
    spa = np.where(na, SP[A], np.nan); spb = np.where(nb, SP[B], np.nan)
    lw = (na & ~nb & ~fb & (zb > np.nan_to_num(spa, nan=99) + 0.5) & ~br) | (nb & ~na & ~fa & (za > np.nan_to_num(spb, nan=99) + 0.5) & ~br)
    A_n += int(lw.sum())
    # B: Bruchkante muss Land–Wasser sein (Kai, Ufermauer); Land–Land-Kanten gibt es in Schritt 2 nicht
    wehr = na & nb & (np.abs(np.nan_to_num(SP[A]) - np.nan_to_num(SP[B])) > .1) & any(b['n'].startswith('Wehr') for b in K['koerper'])   # Wasser gegen Wasser mit anderem Spiegel: Wehr
    mauer = (na ^ nb) & (MAUERUFER[A] | MAUERUFER[B])                          # Land–Wasser nur dort, wo die Lage eine Mauer vorsieht (Kai, Ufermauer)
    bruch_ohne += int((br & ~mauer & ~wehr).sum())
    # C: größter Sprung Land–Land abseits von Bauwerken (Bruchkanten zählen als Bauwerk)
    dd = np.where(land & ~br & bef, d, 0); G_max = max(globals().get('G_max', 0.0), float(np.where(land & ~br & ~bef, d, 0).max()))
    if dd.max() > C_max:
        C_max = float(dd.max()); j, ii = np.unravel_index(np.argmax(dd), dd.shape); C_ort = (int(ii * M), int(j * M))
melde(A_n == 0, 'A Kante ohne Bauwerk: %d Stellen' % A_n)
melde(bruch_ohne == 0, 'B Bruchkante ohne Kai, Ufermauer oder Wehr: %d' % bruch_ohne)
melde(C_max < 0.2, 'C größter Sprung zwischen Nachbarfeldern auf befestigter Fläche abseits von Bauwerken: %.2f m (bei x %s, y %s m); im Grünen höchstens %.2f m je Feld (Böschung %.0f %%)' % (C_max, *(C_ort or ('–', '–')), G_max, G_max / M * 100))

# D: Gefälle auf Straßenfeldern (zentrale Differenzen, nur zwischen Straßenfeldern)
str_ = np.isin(T, (1, 2)); g = 0.0; g_ort = None
for ax in (0, 1):
    a = np.s_[:-1, :] if ax == 0 else np.s_[:, :-1]; b = np.s_[1:, :] if ax == 0 else np.s_[:, 1:]
    m = str_[a] & str_[b]; s = np.where(m, np.abs(Z[a] - Z[b]) / M * 100, 0)
    if s.max() > g: g = float(s.max()); j, ii = np.unravel_index(np.argmax(s), s.shape); g_ort = (int(ii * M), int(j * M))
melde(g <= 6.0, 'D Gefälle auf Fahrbahn und Gehweg höchstens %.1f %% (bei x %s, y %s m)' % (g, *(g_ort or ('–', '–'))))

# E: lichte Höhe unter Bahnbrücken über Straßen
cx = (np.arange(N) + .5) * M
X, Y = np.meshgrid(cx, cx)
licht_min = 99.0; licht_n = 0
for b in K['koerper']:
    if b['art'] not in ('bahnbruecke',): continue
    pth = Path(b['p']); x0, y0 = np.min(b['p'], 0); x1, y1 = np.max(b['p'], 0)
    i0, i1, j0, j1 = int(x0 / M), int(x1 / M) + 1, int(y0 / M), int(y1 / M) + 1
    sub = np.s_[j0:j1, i0:i1]; drin = pth.contains_points(np.c_[X[sub].ravel(), Y[sub].ravel()]).reshape(X[sub].shape)
    m = drin & np.isin(T[sub], (1, 2))
    if m.any(): licht_min = min(licht_min, float(b['unten'] - Z[sub][m].max())); licht_n += 1
melde(licht_min >= 4.5, 'E lichte Höhe unter %d Bahnbrücken über Straßen: kleinste %.2f m' % (licht_n, licht_min))

# F: Körper mit Kollision auf Fahrbahn oder Gehweg – mit der echten Form (Ecken und Kanten alle 0,5 m) gegen die Straßenbänder (Linie, Breite) der Karte
import math
def _abst(pt, p):
    best = 1e9
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy or 1e-9; t = max(0, min(1, ((pt[0] - x0) * dx + (pt[1] - y0) * dy) / l2)); best = min(best, math.hypot(pt[0] - x0 - t * dx, pt[1] - y0 - t * dy))
    return best
f_n = 0; f_ort = []
for b in K['koerper']:
    if not b.get('k', 1): continue
    P = b['p'] + [b['p'][0]]; proben = []
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        n = max(1, int(math.dist((x0, y0), (x1, y1)) / .5)); proben += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n)]
    for s_ in K['strassen']:
        bx0, by0 = np.min(s_['p'], 0) - 30; bx1, by1 = np.max(s_['p'], 0) + 30
        if max(q[0] for q in P) < bx0 or min(q[0] for q in P) > bx1 or max(q[1] for q in P) < by0 or min(q[1] for q in P) > by1: continue
        hb = s_['w'] / 2 + s_['sw'] - .05
        if any(_abst(q, s_['p']) < hb for q in proben): f_n += 1; f_ort.append('%s an %s' % (b['n'], s_['n'])); break
melde(f_n == 0, 'F Körper mit Kollision auf Fahrbahn oder Gehweg: %d%s' % (f_n, (' (' + '; '.join(f_ort[:5]) + ')') if f_ort else ''))

# G: Wasser waagerecht je Gewässer
g_ok = True
for w in K['wasser']:
    pth = Path(w['p']); m = pth.contains_points(np.c_[X.ravel(), Y.ravel()]).reshape(N, N) & NASS
    werte = np.unique(SP[m])
    if len(werte) > 1: g_ok = False
melde(g_ok, 'G Wasser waagerecht: je Gewässer ein Spiegel (%d Gewässer)' % len(K['wasser']))

# L: keine Straße läuft durchs Wasser, außer auf einer Brücke (Feld 9) – alle Straßen der Karte, Proben alle 1,5 m (14.11., 18:3x: die Osttorstraße lief durch den Teich)
l_n = 0; l_ort = []
for s_ in K['strassen']:
    for (x0, y0), (x1, y1) in zip(s_['p'], s_['p'][1:]):
        n_ = max(1, int(math.dist((x0, y0), (x1, y1)) / 1.5))
        for k_ in range(n_ + 1):
            x, y = x0 + (x1 - x0) * k_ / n_, y0 + (y1 - y0) * k_ / n_; j, i_ = min(int(y / M), N - 1), min(int(x / M), N - 1)
            if NASS[j, i_] and T[j, i_] != 9: l_n += 1; l_ort.append('%s (%.0f, %.0f)' % (s_['n'], x, y)); break
        else: continue
        break
melde(l_n == 0, 'L Straßen im Wasser ohne Brücke: %d%s' % (l_n, (' – ' + '; '.join(l_ort[:4])) if l_ort else ''))

# H: Rahmen – Höhe der Mauer über dem Wasser selbst gemessen an jeder Kante Land–Wasser; Ufermauer über 1 m braucht ein Geländer (Körper bis 1 m von der Kante)
landz = Z[~NASS & ~FEST]; hoeh = {n: [] for n in MAUERART}; ohne_gel = 0
GEL = [b for b in K['koerper'] if b['art'] == 'gelaender']
GELM = np.array([np.mean(b['p'], 0) for b in GEL]) if GEL else np.zeros((0, 2))
for bit, (dj, di) in ((1, (0, 1)), (2, (1, 0))):
    for j, i in zip(*np.nonzero((BR & bit) > 0)):
        j2, i2 = j + dj, i + di
        if NASS[j, i] == NASS[j2, i2]: continue
        jw, iw, jl, il = (j, i, j2, i2) if NASS[j, i] else (j2, i2, j, i); h = float(Z[jl, il] - SP[jw, iw])
        for n, (art, m) in MAUERART.items():
            if m[jw, iw] or m[jl, il]:
                hoeh[n].append(h)
                if art == 'ufermauer' and h > 1.0:
                    ex, ey = ((i + 1) * M, (j + .5) * M) if bit == 1 else ((i + .5) * M, (j + 1) * M)
                    if not len(GELM) or np.min(np.hypot(GELM[:, 0] - ex, GELM[:, 1] - ey)) > 1.6:
                        unter = any(math.dist((ex, ey), b['p'][1][:2]) < 30 for b in K['bruecken'])
                        if not unter: ohne_gel += 1
                break
kai_ok = all(2.0 <= min(v) and max(v) <= 3.0 for n, v in hoeh.items() if v and MAUERART[n][0] == 'kaimauer')
melde(landz.max() <= 10.0 and kai_ok, 'H Land %.1f–%.1f m; Mauern über dem Wasser (gemessen): %s' % (landz.min(), landz.max(), ', '.join('%s %.1f–%.1f m (%d Kanten)' % (n, min(v), max(v), len(v)) for n, v in hoeh.items() if v)))
melde(ohne_gel == 0, 'H2 Ufermauer über 1 m ohne Geländer: %d Kanten' % ohne_gel)

# K: Karte 2 unverändert (gegen den letzten Commit: keine Änderung in art/karte2, auch keine neue Datei)
import subprocess
_st = subprocess.run(['git', 'status', '--porcelain', 'art/karte2'], capture_output=True, text=True).stdout.strip()
melde(_st == '', 'K Karte 2 unverändert' + ('' if not _st else ': ' + _st.replace('\n', ' · ')))
print('\n'.join(zeilen))
print('Prüfung Karte 3: in Ordnung' if not fehl else 'Prüfung Karte 3: %d FEHLER' % len(fehl))
sys.exit(1 if fehl else 0)
