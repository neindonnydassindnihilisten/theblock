#!/usr/bin/env python3
# THE BLOCK – Prüfung der gebauten Welt (Bauzettel „Boden formen“, Lieferung 0; Regel „Erst messen, dann bauen“, 13.11.2026).
# Liest die gebaute Spieldatei (alle Körper, Brücken, Höhenraster so, wie der Motor sie bekommt) und das Spurnetz – nicht die Karte.
#   K1 lichte Höhe über jeder Straße (Brücken, Bahnbrücken, Hochbahn, Bahnsteige, Dächer der Stationen)
#   K2 Körper auf dem Boden: schwebt etwas, versinkt etwas?
#   K6 Oberseite der Brückenstücke = Laufhöhe (sonst sichtbare Kante, die keine Laufprüfung findet)
#   K3 Böschungen: wie steil ist der Boden abseits der Straßen, gibt es Sprünge?
#   K8 Unsichtbare Wand: Körper mit Kollision unter einer Brückenplatte (Kollision im Motor ohne Höhe)
#   K7 Widerlager ohne Graben: hinter jedem Plattenende kein Loch zwischen den Flügelmauern
#   K4 Verkehr unter Brücken: würde der Motor ein Auto auf die Brücke heben, das darunter fährt?
# Aufruf: python3 tools/pruef_welt_bau.py [spieldatei] [kartenordner]   (Standard dist/der-block-rohbau.html, art/karte2). Bericht, Rückgabewert 0.
import json, sys, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
import numpy as np
sys.path.insert(0, 'tools')
DATEI = sys.argv[1] if len(sys.argv) > 1 else 'dist/der-block-rohbau.html'; ORD = sys.argv[2] if len(sys.argv) > 2 else 'art/karte2'
s = open(DATEI).read(); D, _ = json.JSONDecoder().raw_decode(s[s.index('const D=') + 8:]); SN = json.load(open(ORD + '/spurnetz.json')); KB = json.load(open(ORD + '/block.json'))
FM = D['feld']; W, H = D['w'], D['h']; G = D['gel']; GW, GH, GS = G['w'], G['h'], G['r'] * FM; GZ = __import__('welt_lesen').gel_z(G)
T = np.zeros(W * H, np.uint8); i = 0
for k in range(0, len(D['t']), 2): T[i:i + D['t'][k + 1]] = D['t'][k]; i += D['t'][k + 1]
T = T.reshape(H, W)
import welt_kanten as _WK
_BB = __import__('welt_lesen').gel_bruch(G); _CB = _WK.zellen(_BB) if _BB is not None else None
def hoehe(x, z): return float(_WK.hoehe(GZ, _BB, GS, x, z, _CB)[0])        # wie der Motor, mit Bruchkanten (14.11.)
def feldtyp(x, z): return int(T[min(H - 1, max(0, int(z / FM))), min(W - 1, max(0, int(x / FM)))])
BR = D['bruecken']
for b in BR: b['bb'] = (min(q[0] for q in b['p']), min(q[1] for q in b['p']), max(q[0] for q in b['p']), max(q[1] for q in b['p']))
def deck(x, z):                         # wie im Motor
    bd = 1e9; by = None; wer = None
    for b in BR:
        a_, b_, c_, d_ = b['bb']; hw = b['hw']
        if x < a_ - hw or x > c_ + hw or z < b_ - hw or z > d_ + hw: continue
        P = b['p']; hf = b.get('h'); ist = lambda q: 0 <= q < len(P) - 1 and (not hf or (hf[q] and hf[q + 1]))
        nd = 1e9; ny = None; nok = False
        for i in range(len(P) - 1):
            if not ist(i): continue
            a, c = P[i], P[i + 1]; dx, dz = c[0] - a[0], c[1] - a[1]; l = dx * dx + dz * dz or 1; t0 = ((x - a[0]) * dx + (z - a[1]) * dz) / l
            t = max(0, min(1, t0)); d = (a[0] + t * dx - x) ** 2 + (a[1] + t * dz - z) ** 2
            if d < nd: nd = d; ny = a[2] + t * (c[2] - a[2]); nok = not ((t0 < 0 and not ist(i - 1)) or (t0 > 1 and not ist(i + 1)))   # hinter einem freien Plattenende: keine Platte
        if nok and nd < hw * hw and nd < bd: bd = nd; by = ny; wer = b['n']
    return by, wer
BR_KANTEN = {b.get('k') for b in D['bruecken'] if b.get('k') is not None}
ARTEN = D['arten']; OBEN = ('bruecke', 'bahnbruecke', 'hochbahn', 'bahnsteig', 'stationsdach', 'gelaender')
def unterkante(h, x, z):                # Unterkante eines Körpers an der Stelle (mit Scherung der Brückenstücke)
    y = h['z']
    if h.get('sh'):
        x0, z0, x1, z1, dy = h['sh']; dx, dz = x1 - x0, z1 - z0; t = ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz or 1); y += (min(1, max(0, t)) - .5) * dy
    return y
def drin(P, x, z):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        j = i
    return c
ZELLE = 30.0; gitter = {}
for h in D['haus']:
    if ARTEN[h['a']] not in OBEN: continue
    xs = [q[0] for q in h['p']]; zs = [q[1] for q in h['p']]; h['bb'] = (min(xs), min(zs), max(xs), max(zs))
    for gi in range(int(min(xs) // ZELLE), int(max(xs) // ZELLE) + 1):
        for gj in range(int(min(zs) // ZELLE), int(max(zs) // ZELLE) + 1): gitter.setdefault((gi, gj), []).append(h)
KA = {k['id']: k for k in KB['netz']['kanten']}
ERG = {}
def zeile(nr, was, wert, bsp=()): ERG[nr] = dict(was=was, wert=wert, bsp=list(bsp)[:8]); print('%-3s %-70s %s' % (nr, was, wert)); [print('      ' + b) for b in list(bsp)[:8]]

# ---- K1 lichte Höhe und K4 Verkehr unter Brücken
licht = {}; gehoben = []; n1 = 0
for r in SN['richtungen']:
    ka = KA.get(r['kante'], {}); eigen_bruecke = ka.get('ebene') == 'bruecke' or r['kante'] in BR_KANTEN
    for q in r['p'][::2]:
        x, z = q[0] * FM, q[1] * FM
        if not (0 <= x < W * FM and 0 <= z < H * FM): continue
        n1 += 1; g = hoehe(x, z); dk, wer = deck(x, z); auf_deck = dk is not None and dk > g - .02
        boden = dk if (auf_deck and eigen_bruecke) else g
        if auf_deck and not eigen_bruecke: gehoben.append((r.get('n', ''), round(q[0]), round(q[1]), wer, round(dk - g, 1)))
        for h in gitter.get((int(x // ZELLE), int(z // ZELLE)), ()):
            a_, b_, c_, d_ = h['bb']
            if x < a_ or x > c_ or z < b_ or z > d_ or not drin(h['p'], x, z): continue
            l = unterkante(h, x, z) - boden
            if l < .6: continue                                   # das ist die eigene Platte unter den Rädern
            if eigen_bruecke and ARTEN[h['a']] in ('bruecke', 'gelaender'): continue   # Teile der eigenen Brücke (Übergang: Platte noch dicht über dem Boden)
            key = (ARTEN[h['a']], r.get('n', '') or ka.get('kl', ''))
            if key not in licht or l < licht[key][0]: licht[key] = (l, round(q[0]), round(q[1]))
eng = sorted([(v[0], k, v[1], v[2]) for k, v in licht.items()])
zeile('K1', 'Lichte Höhe über Straßen: Kreuzungen von Straße und Bauwerk', '%d Stellen · kleinste %.1f m · unter 4,5 m: %d' % (len(eng), eng[0][0] if eng else 0, sum(1 for e in eng if e[0] < 4.5)),
      ['%.1f m  %s über %s bei Feld %d,%d' % (e[0], e[1][0], e[1][1], e[2], e[3]) for e in eng])
orte4 = {}
for g_ in gehoben: orte4.setdefault((g_[0], g_[3]), []).append(g_)
zeile('K4', 'Spurpunkte unter einer Brücke, die der Motor auf die Platte heben würde', '%d von %d Punkten an %d Stellen' % (len(gehoben), n1, len(orte4)),
      ['%s unter Brücke %s: %d Punkte, z. B. Feld %d,%d (Platte %.1f m über dem Boden)' % (k[0] or 'Straße', k[1], len(v), v[0][1], v[0][2], v[0][4]) for k, v in orte4.items()])

# ---- K2 Körper auf dem Boden
schwebt = []; versinkt = []; haengt = 0; n2 = 0
for h in D['haus']:
    a = ARTEN[h['a']]
    if a in OBEN: continue
    n2 += 1; gs = [hoehe(q[0], q[1]) for q in h['p']]; u = h.get('u', h['z']); top = h['z'] + h['h']
    if u - max(gs) > 1.5 and a in ('wartehaus', 'stuetze'): haengt += 1; continue          # Dach des Wartehäuschens, Stützen des Stationsdachs: gewollt über dem Boden
    luft = u - min(gs)
    if luft > .02: schwebt.append((luft, a, h.get('nr'), round(h['p'][0][0] / FM), round(h['p'][0][1] / FM)))
    if top < max(gs) + .5: versinkt.append((max(gs) - top, a, h.get('nr'), round(h['p'][0][0] / FM), round(h['p'][0][1] / FM)))
schwebt.sort(reverse=True); versinkt.sort(reverse=True)
zeile('K2', 'Körper auf dem Boden (%d geprüft, %d hängen gewollt)' % (n2, haengt), 'schwebt: %d · ragt weniger als 0,5 m aus dem Boden: %d' % (len(schwebt), len(versinkt)),
      ['schwebt %.2f m: %s Nr. %s bei %d,%d' % s_ for s_ in schwebt[:4]] + ['versinkt (Boden %.2f m über der Oberkante): %s Nr. %s bei %d,%d' % (v[0] + .5 - .5, v[1], v[2], v[3], v[4]) for v in versinkt[:4]])

SPERR = __import__('welt_lesen').Welt(D); SPERR.sperrraster(.5, .1)
# ---- K3 Böschungen: Gefälle zwischen Nachbarpunkten des Höhenrasters, abseits von Fahrbahn, Gehweg, Brücke, Wasser
st = []; 
for dj, di in ((0, 1), (1, 0)):
    a = GZ[:GH - dj, :GW - di]; b = GZ[dj:, di:]; pct = np.abs(b - a) / GS * 100
    jj, ii = np.nonzero(pct > 0)
    for j, i in zip(jj, ii):
        x0, z0, x1, z1 = (i + .5) * GS, (j + .5) * GS, (i + di + .5) * GS, (j + dj + .5) * GS
        if feldtyp(x0, z0) in (1, 2, 9, 4) or feldtyp(x1, z1) in (1, 2, 9, 4): continue
        if SPERR is not None and SPERR.gesperrt(np.array([(x0 + x1) / 2]), np.array([(z0 + z1) / 2]))[0]: continue     # Stützmauer oder Haus dazwischen
        st.append((float(pct[j, i]), round(x0 / FM), round(z0 / FM), float(abs(b[j, i] - a[j, i]))))
p = np.array([s_[0] for s_ in st]); st.sort(reverse=True)
zeile('K3', 'Böschungen abseits der Straßen (Raster %.0f m, %d Nachbarpaare)' % (GS, len(st)), 'Median %.1f %% · 99 %% unter %.0f %% · größte %.0f %% · über 67 %% (1 : 1,5): %d · über 100 %%: %d · größter Höhensprung %.1f m' % (
    np.median(p), np.percentile(p, 99), p.max(), int((p > 67).sum()), int((p > 100).sum()), max(s_[3] for s_ in st)), ['%.0f %% bei Feld %d,%d (%.1f m)' % s_ for s_ in st[:4]])
# ---- K5 Brücken tragen die ganze Straße: quer über Fahrbahn und Gehweg (Breite aus der Karte) muss der Boden der Welt die Platte sein, wo die Platte hoch liegt
fehl = []; n5 = 0
for k in KB['netz']['kanten']:
    if k.get('ebene') != 'bruecke': continue
    e = KB['vec']['edges'][k['id']]; hb = (e['w'] / 2 + e['sw']) * FM; P = [(q[0] * FM, q[1] * FM) for q in e['p']]
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        l = math.hypot(x1 - x0, z1 - z0); tx, tz = (x1 - x0) / (l or 1), (z1 - z0) / (l or 1)
        for t in np.arange(0, l, 6.0):
            cx, cz = x0 + tx * t, z0 + tz * t; dm, _ = deck(cx, cz)
            if dm is None or dm < hoehe(cx, cz) + 2: continue          # nur wo die Platte in der Mitte deutlich über dem Boden liegt
            for o in np.arange(-hb + .5, hb - .4, 1.0):
                x, z = cx - tz * o, cz + tx * o; n5 += 1; d_, _ = deck(x, z)
                if d_ is None or d_ < hoehe(x, z) + .3: fehl.append((k['n'], round(abs(o), 1), round(x / FM), round(z / FM), round(dm - hoehe(x, z), 1)))
gr5 = {}
for f_ in fehl: gr5.setdefault(f_[0], []).append(f_)
zeile('K5', 'Brückenplatte über die ganze Breite von Fahrbahn und Gehweg', '%d von %d Querproben fallen neben die Platte' % (len(fehl), n5),
      ['%s: %d Proben, ab %.1f m neben der Mitte (Straße ist %.1f m breit), Sturz bis %.0f m' % (n_, len(v), min(f_[1] for f_ in v), 2 * max(f_[1] for f_ in v) + 1, max(f_[4] for f_ in v)) for n_, v in gr5.items()])
# ---- K6 Sichtbare Platte = Laufhöhe (Lehre aus dem Buckel am Ring Ost, 13.11., 18:22): Oberseite jedes Brückenstücks gegen die Höhe, auf der die Figur dort geht.
#      Weicht beides ab, sieht man eine Kante oder einen Buckel, den die Sturzkarte (sie misst nur die Laufhöhe) nicht sieht.
ab6 = []; n6 = 0; ib = ARTEN.index('bruecke')
for h in D['haus']:
    if h['a'] != ib or len(h['p']) != 4: continue
    q = h['p']
    for u_ in np.linspace(.02, .98, 13):
        for v_ in np.linspace(.02, .98, 13):
            ax, az = q[0][0] + (q[1][0] - q[0][0]) * u_, q[0][1] + (q[1][1] - q[0][1]) * u_; bx, bz = q[3][0] + (q[2][0] - q[3][0]) * u_, q[3][1] + (q[2][1] - q[3][1]) * u_
            x, z = ax + (bx - ax) * v_, az + (bz - az) * v_; n6 += 1
            top = unterkante(h, x, z) + h['h']; g = hoehe(x, z); dk, _ = deck(x, z); geh = dk if (dk is not None and dk > g - .02) else g
            if abs(top - geh) > .05: ab6.append((round(top - geh, 2), round(x / FM), round(z / FM)))
ab6.sort(key=lambda t: -abs(t[0]))
zeile('K6', 'Oberseite der Brückenstücke = Laufhöhe (%d Proben)' % n6, '%d Proben weichen über 5 cm ab' % len(ab6), ['%+.2f m bei Feld %d,%d' % t for t in ab6[:6]])
# K7 Widerlager ohne Graben (gemeldet 13.11., 23:15: „Lücken bzw. Löcher seitlich am Anfang der Brücken“): auf dem Land hinter jedem Plattenende,
#    zwischen den Flügelmauern (bis 9 m weit, quer bis 0,3 m vor der Mauer), liegt der Boden nirgends mehr als 0,6 m unter der Platte am Ende
n7 = 0; ab7 = []
for b in D['bruecken']:
    P = b['p']; Hh = b['h']; bw = b['hw']
    for j in range(len(P)):
        if not Hh[j]: continue
        for nb in (j - 1, j + 1):
            if 0 <= nb < len(P) and not Hh[nb] and ((nb == j - 1 and j + 1 < len(P) and Hh[j + 1]) or (nb == j + 1 and j - 1 >= 0 and Hh[j - 1])):
                ex, ez, ey = P[j]; dx, dz = P[nb][0] - ex, P[nb][1] - ez; l = math.hypot(dx, dz) or 1; u = (dx / l, dz / l); nv = (-dz / l, dx / l)
                Sg, Lg = np.meshgrid(np.arange(.5, 9.01, .5), np.arange(-bw + .3, bw - .29, .5)); X = ex + Sg * u[0] + Lg * nv[0]; Zz = ez + Sg * u[1] + Lg * nv[1]
                bb = SPERR.boden(X.ravel(), Zz.ravel())[0]; n7 += bb.size; t7 = bb < ey - .6
                if t7.any(): k = int(np.argmin(bb)); ab7.append((b['n'], int(ex / FM), int(ez / FM), int(t7.sum()), ey - float(bb[k]), int(X.ravel()[k] / FM), int(Zz.ravel()[k] / FM)))
zeile('K7', 'Widerlager ohne Graben: Boden hinter dem Plattenende (%d Proben)' % n7, '%d Enden mit Graben, %d Proben über 0,6 m tiefer' % (len(ab7), sum(t[3] for t in ab7)),
      ['%s Ende Feld %d,%d: %d Proben, bis %.1f m tief bei Feld %d,%d' % t for t in ab7])
# K8 Unsichtbare Wand auf der Brücke (gemeldet 14.11., 00:08, Feld 164,578): Die Kollision im Motor ist flach (ohne Höhe). Ein Körper mit Kollision,
#    der ganz unter einer Brückenplatte liegt, sperrt deshalb auch den Weg auf der Platte darüber.
n8 = 0; ab8 = []
for h in D['haus']:
    if h.get('k') == 0: continue
    P = np.array(h['p'], float); top = h['z'] + h['h']; c = P.mean(axis=0); pts = np.vstack([P, c[None], (P + c) / 2])
    dk = SPERR.deck(pts[:, 0], pts[:, 1]); n8 += 1
    if np.any(~np.isnan(dk) & (dk > top + .05)): ab8.append((D['arten'][h['a']], int(c[0] / FM), int(c[1] / FM), float(np.nanmax(dk) - top)))
zeile('K8', 'Unsichtbare Wand: Körper mit Kollision ganz unter einer Brückenplatte (%d geprüft)' % n8, '%d Körper' % len(ab8), ['%s bei Feld %d,%d, %.1f m unter der Platte' % t for t in ab8])

# ---- K1b lichte Höhe über Wasser (Bauzettel „Generator mit Erdbau“, Schritt 1, 14.11.): Unterkante jeder Brückenplatte über dem Spiegel des Gewässers darunter
SP = np.full((H, W), np.nan); _R = D.get('spiegel', [])
for _q in range(0, len(_R), 4): _dm, _j, _i0, _i1 = _R[_q:_q + 4]; SP[_j, _i0:_i1 + 1] = _dm / 10
k1b = {}
for b in BR:
    P = b['p']; hf = b.get('h')
    for i_ in range(len(P) - 1):
        if hf and not (hf[i_] and hf[i_ + 1]): continue
        a, c = P[i_], P[i_ + 1]
        for t in np.linspace(0, 1, 6):
            x, z, y = a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1]), a[2] + t * (c[2] - a[2])
            fj, fi = int(z / FM), int(x / FM)
            if 0 <= fj < H and 0 <= fi < W and T[fj, fi] in (4, 9) and not np.isnan(SP[fj, fi]):
                l = y - 1.2 - SP[fj, fi]                                   # Unterkante: Platte 1,2 m dick (wie K1)
                if b['n'] not in k1b or l < k1b[b['n']][0]: k1b[b['n']] = (l, fi, fj)
e1b = sorted((v[0], k, v[1], v[2]) for k, v in k1b.items())
zeile('K1b', 'Lichte Höhe über Wasser: Unterkante der Brückenplatte über dem Spiegel', '%d Brücken über Wasser · kleinste %.1f m · unter 3 m: %d' % (len(e1b), e1b[0][0] if e1b else 0, sum(1 for e in e1b if e[0] < 3)),
      ['%.1f m  %s bei Feld %d,%d' % e for e in e1b])
json.dump(ERG, open(ORD + '/pruef-welt-bau.json', 'w'), ensure_ascii=False, indent=1)
