#!/usr/bin/env python3
# THE BLOCK – Kantenhöhen der gebauten Welt messen (Auftrag 14.11.2026, 02:31 „Weiter gehts“, Schritt 2 vor dem Entwurf der Bewegungsregel).
# Misst, wie hoch die Kanten sind, an denen man klettern könnte, und sortiert sie in die Stufen aus der Kletter-Studie (Abschnitt 5, Werte nach GTA San Andreas):
#   Stufe ≤ 0,6 m (weitergehen) · 0,6–1,8 (hochziehen, auch Fett/Muskel Stufe 2 aus dem Stand) · 1,8–2,3 (Stufe 1 aus dem Stand) · 2,3–2,8 (fit aus dem Stand)
#   · 2,8–3,2 (fit nur aus dem Sprung) · 3,2–6 (zu hoch, erstes Obergeschoss) · über 6 m
# Drei Arten von Kanten:
#   A Bodenkanten (Bruchkanten im Höhenraster): Höhenunterschied quer zur Kante, getrennt nach Kai (eine Seite nasses Wasser) und sonst
#   B Körper (Häuser, Mauern, Schuppen …, nur mit Kollision): Oberkante über dem Boden direkt davor, je 1 m Umriss, 0,6 m außerhalb gemessen
#   C Brückenplatten: Plattenrand über dem Boden darunter (Fallhöhe von der Platte, Kletterhöhe von unten)
# Aufruf: python3 tools/kantenhoehen.py [spieldatei]   (Vorgabe dist/der-block-welt.html). Nur messen, nichts ändern.
import sys, os, math, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import welt_lesen as L

STUFEN = [(0, .6, 'Stufe ≤0,6'), (.6, 1.8, '0,6–1,8'), (1.8, 2.3, '1,8–2,3'), (2.3, 2.8, '2,3–2,8'), (2.8, 3.2, '2,8–3,2'), (3.2, 6, '3,2–6'), (6, 1e9, '>6')]

def stufen(h):
    h = np.asarray(h); n = len(h) or 1
    return [int(((h >= a) & (h < b)).sum()) for a, b, _ in STUFEN], n

def zeile(name, h, einheit):
    c, n = stufen(h)
    return '%-22s %7d %s · Median %5.2f m · ' % (name, len(h), einheit, float(np.median(h)) if len(h) else 0) + ' · '.join('%s %d%%' % (t, round(100 * k / n)) for k, (_, _, t) in zip(c, STUFEN) if k)

def main():
    datei = sys.argv[1] if len(sys.argv) > 1 else 'dist/der-block-welt.html'
    D = L.laden(datei); W = L.Welt(D); FM = W.FM
    print('Kantenhöhen – %s' % datei)
    print('Stufen nach Kletter-Studie 5 (SA): ' + ' | '.join(t for _, _, t in STUFEN) + '\n')

    # A Bodenkanten
    if W.BB is not None:
        nass = W.T == 4
        ka, so = [], []
        for bit, di, dj in ((1, 1, 0), (2, 0, 1)):
            j, i = np.nonzero(W.BB & bit)
            ok = (i + di < W.W) & (j + dj < W.H); j, i = j[ok], i[ok]
            xa = (i + .5) * FM + di * (FM / 2 - .2); za = (j + .5) * FM + dj * (FM / 2 - .2)
            xb = xa + di * .4; zb = za + dj * .4
            if di == 0: xa = xb = (i + .5) * FM
            if dj == 0: za = zb = (j + .5) * FM
            ha, _, _, _ = W.boden(xa, za); hb, _, _, _ = W.boden(xb, zb); d = np.abs(ha - hb)
            kai = nass[j, i] ^ nass[j + dj, i + di]
            ka += list(d[kai]); so += list(d[~kai])
        print('A Bodenkanten (Bruchkanten, je Feldkante 3 m)')
        print('  ' + zeile('Kai (Wasser – Land)', np.array(ka), 'Kanten'))
        print('  ' + zeile('sonst (Stufen, Hang)', np.array(so), 'Kanten'))
        print()

    # B Körper
    ARTEN = D['arten']; je = collections.defaultdict(list); koerper = collections.Counter()
    for hs in D['haus']:
        if hs.get('k') == 0: continue
        P = np.array(hs['p'], np.float64); oben = hs['z'] + hs['h']; c = P.mean(0)
        xs, zs = [], []
        for k in range(len(P)):
            a, b = P[k], P[(k + 1) % len(P)]; L_ = math.hypot(*(b - a))
            if L_ < .3: continue
            nrm = np.array([b[1] - a[1], a[0] - b[0]]) / L_
            if np.dot((a + b) / 2 - c, nrm) < 0: nrm = -nrm
            t = (np.arange(int(L_)) + .5) / max(int(L_), 1)
            q = a + np.outer(t, b - a) + nrm * .6; xs += list(q[:, 0]); zs += list(q[:, 1])
        if not xs: continue
        g, _, _, _ = W.boden(np.array(xs), np.array(zs)); h = oben - g
        art = ARTEN[hs['a']] if isinstance(hs.get('a'), int) else str(hs.get('a')); je[art] += list(h); koerper[art] += 1
    print('B Körper mit Kollision: Oberkante über dem Boden davor (je 1 m Umriss)')
    alle = []
    for art, h in sorted(je.items(), key=lambda kv: float(np.median(kv[1]))):
        print('  ' + zeile('%s (%d)' % (art, koerper[art]), np.array(h), 'm Umriss')); alle += h
    print('  ' + zeile('alle Körper', np.array(alle), 'm Umriss'))
    print()

    # C Brückenplatten
    print('C Brückenplatten: Plattenrand über dem Boden darunter (Fallhöhe)')
    for b in D['bruecken']:
        P = np.array(b['p'], np.float64); hw = b['hw']; hf = b.get('h'); r = []
        for k in range(len(P) - 1):
            if hf and not (hf[k] and hf[k + 1]): continue
            a, e = P[k], P[k + 1]; d = e[:2] - a[:2]; L_ = math.hypot(*d)
            if L_ < .5: continue
            n = np.array([-d[1], d[0]]) / L_; t = (np.arange(int(L_)) + .5) / max(int(L_), 1)
            m = a[:2] + np.outer(t, d); y = a[2] + t * (e[2] - a[2])
            for s in (1, -1):
                q = m + n * s * (hw + .5); g = W.hoehe(q[:, 0], q[:, 1]); r += list(y - g)
        if r: print('  ' + zeile(b.get('n', 'Brücke'), np.array(r), 'm Rand'))

if __name__ == '__main__': main()
