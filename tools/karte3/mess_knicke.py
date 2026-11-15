#!/usr/bin/env python3
# THE BLOCK – Karte 3: Knicke und Bögen der Straßen messen (Meldung 15.11.2026, 15:43, „Unfeinheiten in den Straßenverbindungen“). Ändert nichts.
# Vorbild: SB2, SB4 (Messwerkzeug, keine Bauregel)
# Je Straße: Bögen (aufeinanderfolgende Stücke unter 8 m mit Richtungsänderung) mit ihrer Summe an Drehung, Abstand zum nächsten Knoten
# (Kreuzung mit einer anderen Straße); dazu Mini-Stücke unter 2 m (sichtbarer Versatz im Band) und Knicke über 3° ohne Bogen.
# Aufruf: python3 tools/karte3/mess_knicke.py [art/karte3] [--liste]
import sys, json, math, collections, numpy as np
o = ([a for a in sys.argv[1:] if not a.startswith('--')] or ['art/karte3'])[0]
K = json.load(open(o + '/karte.json'))
ST = [s for s in K['strassen'] if len(s['p']) >= 2 and s['kl'] not in ('weg',)]
# Knoten: Endpunkte und Punkte, die auf einer anderen Straße liegen (Abstand < 1 m)
alle = [(np.array(s['p'], float), s) for s in ST]
def an_anderer(q, eigen):
    for P, s in alle:
        if s is eigen: continue
        a, b = P[:-1], P[1:]; d = b - a; l2 = np.maximum((d * d).sum(1), 1e-9)
        t = np.clip(((q[0] - a[:, 0]) * d[:, 0] + (q[1] - a[:, 1]) * d[:, 1]) / l2, 0, 1)
        if np.hypot(q[0] - a[:, 0] - t * d[:, 0], q[1] - a[:, 1] - t * d[:, 1]).min() < 1.0: return True
    return False
boegen = []; mini = []; zaehl = collections.Counter()
for P, s in alle:
    d = np.diff(P, axis=0); L = np.hypot(*d.T); ang = np.degrees(np.arctan2(d[:, 1], d[:, 0]))
    knoten = [k for k in range(len(P)) if k in (0, len(P) - 1) or an_anderer(P[k], s)]
    s_cum = np.concatenate([[0], np.cumsum(L)])
    k = 0
    while k < len(L) - 1:
        if L[k + 1] < 8 or L[k] < 8:
            j = k; dreh = 0.0
            while j < len(L) - 1 and (L[j + 1] < 8 or L[j] < 8):
                dreh += ((ang[j + 1] - ang[j] + 180) % 360) - 180; j += 1
            if abs(dreh) >= 15:
                mitte = (s_cum[k + 1] + s_cum[j]) / 2; abst = min(abs(mitte - s_cum[q]) for q in knoten)
                boegen.append((abs(dreh), abst, s['n'], s['kl'], tuple(np.round(P[(k + j) // 2 + 1], 0))))
            k = j
        else: k += 1
    for q in range(len(L)):
        if L[q] < 2 and 0 < q < len(L) - 1: mini.append((s['n'], s['kl'], tuple(np.round(P[q], 0)), round(float(L[q]), 1)))
    zaehl[s['kl']] += 1
nah = [b for b in boegen if b[1] <= 30]
print('Straßen (ohne Wege): %d · Bögen ab 15°: %d, davon %d höchstens 30 m vor einem Knoten (Einschwenken)' % (len(ST), len(boegen), len(nah)))
for kl in sorted({b[3] for b in boegen}): print('   %-7s %3d Bögen, davon %3d am Knoten' % (kl, sum(b[3] == kl for b in boegen), sum(b[3] == kl for b in nah)))
print('Mini-Stücke unter 2 m mitten in einer Straße (Versatz im Band): %d' % len(mini))
if '--liste' in sys.argv:
    for b in sorted(boegen, key=lambda t: -t[0])[:40]: print('   Bogen %.0f° %4.0f m vom Knoten  %-30s %-7s bei %s' % b)
    for m in mini[:40]: print('   Mini %-30s %-7s bei %s, %.1f m' % m)
