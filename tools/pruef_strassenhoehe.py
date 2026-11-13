#!/usr/bin/env python3
# THE BLOCK – Prüfung: Höhe der Straßen in der Welt (Auftrag 13.11.2026, 13:58: „kurz die Straßen auf Fehler überprüfen, gerade was Höhe angeht“).
# Liest nur die Karte. Rechnet die Höhe genau wie die Welt (tools/welt_bau.py: hoehe(), Raster alle 4 Felder, zwei Dreiecke je Rasterfeld).
# Misst je Straße alle 3 m: (A) Boden der Welt gegen das Höhenprofil der Straße in der Karte, (B) Querneigung der Fahrbahn,
# (C) Knicke in der Längsrichtung, (D) Stufe am Anfang und Ende der Brückenplatten.
# Aufruf: python3 tools/pruef_strassenhoehe.py [karte.json] [bild.png]
import json, sys, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
import numpy as np
B = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'art/karte2/block.json')); M = float(B['massstab'])
GEL = B['gelaende']; GW, GH, GR = GEL['w'], GEL['h'], GEL['raster']; Z = np.array(GEL['z'], np.float32).reshape(GH, GW) / 10.0
# Höhe der WELT (seit „Boden formen“, 13.11.): aus der gebauten Spieldatei, mit Brückenplatte wie bodenY im Motor (tools/welt_lesen.py).
# WELT=<spieldatei> wählt die Datei; ohne Angabe dist/der-block-rohbau.html. KARTE_ROH=1 misst stattdessen das rohe Gelände der Karte (Vergleich).
if not os.environ.get('KARTE_ROH'):
    sys.path.insert(0, os.path.join(ROOT, 'tools')); import welt_lesen as _WL
    _WELT = _WL.Welt(_WL.laden(os.environ.get('WELT') or 'dist/der-block-rohbau.html')); print('Höhe aus', os.environ.get('WELT') or 'dist/der-block-rohbau.html', '(Boden der Welt, mit Brückenplatten)')
    def hoehe(x, z): return float(_WELT.boden(np.array([x]), np.array([z]))[0][0])
else:
    def hoehe(x, z):
        u = min(max((x / M - GR / 2) / GR, 0), GW - 1.000001); v = min(max((z / M - GR / 2) / GR, 0), GH - 1.000001)
        i, j = int(u), int(v); a, b = u - i, v - j; h00, h10, h01, h11 = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]
        return float(h00 + a * (h10 - h00) + b * (h11 - h10) if a >= b else h00 + b * (h01 - h00) + a * (h11 - h01))

E_ = B['vec']['edges']; out = []; quer = []; knick = []; diff = []; lippen = []
for k in B['netz']['kanten']:
    e = E_[k['id']]; P = [(q[0] * M, q[1] * M) for q in e['p']]; ds = [math.dist(a, b) for a, b in zip(P, P[1:])]; L = sum(ds)
    if L < 6: continue
    n = max(2, int(L / 3) + 1); zs = k.get('z') or []; pts = []
    for j in range(n):
        s = L * j / (n - 1); acc = 0
        for i, d in enumerate(ds):
            if acc + d >= s - 1e-6 or i == len(ds) - 1:
                f = min(max((s - acc) / (d or 1), 0), 1); x = P[i][0] + f * (P[i + 1][0] - P[i][0]); z = P[i][1] + f * (P[i + 1][1] - P[i][1]); tx, tz = (P[i + 1][0] - P[i][0]) / (d or 1), (P[i + 1][1] - P[i][1]) / (d or 1); break
            acc += d
        u = s / L * (len(zs) - 1) if len(zs) > 1 else 0; i0 = min(int(u), max(len(zs) - 2, 0)); zk = zs[i0] + (u - i0) * (zs[i0 + 1] - zs[i0]) if len(zs) > 1 else None
        hb = e['w'] * M / 2; g = hoehe(x, z); gl = hoehe(x - tz * hb, z + tx * hb); gr = hoehe(x + tz * hb, z - tx * hb)
        pts.append((s, x, z, g, zk, (gl - gr) / (2 * hb) * 100))
    eb = k.get('ebene') or ''
    if eb == 'bruecke':
        hoch = [p[4] - p[3] > 0.3 for p in pts]
        for j in range(1, len(pts)):
            if hoch[j] != hoch[j - 1]:
                p = pts[j] if hoch[j] else pts[j - 1]; lippen.append(dict(n=k['n'], feld=[round(p[1] / M), round(p[2] / M)], stufe_m=round(p[4] - p[3], 2)))
        continue
    for j, p in enumerate(pts):
        if eb == '' and p[4] is not None: diff.append((abs(p[3] - p[4]), p[3] - p[4], k['n'], k['kl'], round(p[1] / M), round(p[2] / M)))
        if eb == '': quer.append((abs(p[5]), k['n'], k['kl'], round(p[1] / M), round(p[2] / M), e['w'] * M))
        if 0 < j < len(pts) - 1 and eb == '':
            s0 = (p[3] - pts[j - 1][3]) / (p[0] - pts[j - 1][0]) * 100; s1 = (pts[j + 1][3] - p[3]) / (pts[j + 1][0] - p[0]) * 100
            knick.append((abs(s1 - s0), k['n'], k['kl'], round(p[1] / M), round(p[2] / M), s0, s1))
def anteil(L, g): return 100.0 * sum(1 for v in L if v[0] > g) / max(1, len(L))
def schlimmste(L, n=6):
    seen = set(); r = []
    for v in sorted(L, reverse=True):
        if v[1 if len(v) != 6 or isinstance(v[1], str) else 2] in seen: continue
        seen.add(v[1 if isinstance(v[1], str) else 2]); r.append(v)
        if len(r) >= n: break
    return r
print('Proben: %d Punkte auf %d Straßen (alle 3 m, ohne Brücken und Unterführungen)' % (len(quer), len(B['netz']['kanten'])))
d = np.array([v[0] for v in diff]); print('\n(A) Boden der Welt gegen Höhenprofil der Karte: Median %.2f m · 95 %% unter %.2f m · größte %.2f m · über 0,5 m: %.1f %% · über 1 m: %.1f %%' % (np.median(d), np.percentile(d, 95), d.max(), anteil(diff, .5), anteil(diff, 1)))
for v in schlimmste(diff): print('    %-22s %-7s Feld %d,%d   Boden %+.2f m gegenüber Profil' % (v[2], v[3], v[4], v[5], v[1]))
q = np.array([v[0] for v in quer]); print('\n(B) Querneigung der Fahrbahn: Median %.1f %% · 95 %% unter %.1f %% · größte %.1f %% · über 6 %%: %.1f %% · über 10 %%: %.1f %%' % (np.median(q), np.percentile(q, 95), q.max(), anteil(quer, 6), anteil(quer, 10)))
for v in schlimmste(quer): print('    %-22s %-7s Feld %d,%d   %.1f %% quer (%.2f m Höhenunterschied auf %.0f m Fahrbahn)' % (v[1], v[2], v[3], v[4], v[0], v[0] / 100 * v[5], v[5]))
kn = np.array([v[0] for v in knick]); print('\n(C) Knick längs (Änderung der Steigung von einem 3-m-Stück zum nächsten): Median %.1f %% · 95 %% unter %.1f %% · größter %.1f %% · über 8 %%: %.2f %% · über 12 %%: %.2f %%' % (np.median(kn), np.percentile(kn, 95), kn.max(), anteil(knick, 8), anteil(knick, 12)))
for v in schlimmste(knick): print('    %-22s %-7s Feld %d,%d   von %+.1f %% auf %+.1f %%' % (v[1], v[2], v[3], v[4], v[5], v[6]))
print('\n(D) Brückenplatten: Stufe zwischen Boden und Platte an Anfang und Ende')
for l in lippen: print('    %-22s Feld %s   %.2f m' % (l['n'], l['feld'], l['stufe_m']))
json.dump(dict(diff_max=float(d.max()), quer_ueber10=anteil(quer, 10), knick_ueber12=anteil(knick, 12), lippen=lippen, quer=[v for v in quer if v[0] > 10], knick=[v for v in knick if v[0] > 12]), open('/tmp/strassenhoehe.json', 'w'))
