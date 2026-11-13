#!/usr/bin/env python3
# Vergleicht tools/welt_lesen.py mit dem Motor (Ausgabe von test/welt-lesen-gleich.cjs). Aufruf: python3 tools/welt_lesen_vergleich.py <welt-lesen-motor.json> [spieldatei]
import sys, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import numpy as np, welt_lesen as WL
R = np.array(json.load(open(sys.argv[1])), np.float64); W = WL.Welt(WL.laden(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'dist/der-block-welt.html'))); W.sperrraster(.5, .38)
x, z = R[:, 0], R[:, 1]; b, g, dk, t = W.boden(x, z); fr = (t != 4) & ~W.gesperrt(x, z)
dh = np.abs(g - R[:, 2]); db = np.abs(b - R[:, 3]); dt = (t != R[:, 4]).sum(); dfr = fr != (R[:, 5] > .5)
print('(frei anders: alle %d in Richtung „Raster sperrt, Motor frei“)' % int((dfr & ~fr).sum()) if not (dfr & fr).any() else 'frei: Raster lässt durch, wo der Motor sperrt!')
print('Punkte %d · Höhe: größte Abweichung %.4f m · Boden (mit Platte): größte %.4f m, über 1 cm: %d · Feldart anders: %d · frei anders: %d (%.2f %%; Raster 0,5 m, an Hauskanten erwartet)' % (
    len(R), dh.max(), db.max(), int((db > .01).sum()), int(dt), int(dfr.sum()), dfr.mean() * 100))
mk = R[:, 6] if R.shape[1] > 6 else np.full(len(R), .05); mf = int(((mk < .02) | (mk > .09)).sum())   # Markierung einer Brückenlinie: 2 bis 9 cm über der Laufhöhe (sonst Knick oder Linie unter der Platte, Buckel Ring Ost 13.11.)
print('Markierung über der Laufhöhe: %.3f bis %.3f m, außerhalb 2–9 cm: %d' % (mk.min(), mk.max(), mf))
ok = mf == 0 and dh.max() < .01 and (db > .01).sum() == 0 and dt <= len(R) // 5000 and dfr.mean() < .01 and not (dfr & fr).any()      # Feldart: Rundung genau auf der Feldgrenze; frei: Raster darf nur vorsichtiger sein (sperrt mehr), nie weniger
print('GLEICH' if ok else 'NICHT GLEICH'); sys.exit(0 if ok else 1)
