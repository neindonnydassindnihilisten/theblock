#!/usr/bin/env python3
# THE BLOCK – Karte 3, Schritt 2: Generator, Grundstufe (Bauzettel docs/plan/bauzettel-karte3.md, Okay 14.11.2026, 17:08 „weiter gehts“).
# Vorbild: SB1, SB10, SB11 (setzt Lage, Netz und Flächen zusammen; eigene Formregeln nur in netz.py, flaechen.py, teilung.py) – docs/plan/stadtbau-regeln.md
# Liest die abgenommene Lage (art/karte3/lage.json, Höhe lage_hoehe_plan.npy) und schreibt die FERTIGE Karte, die die Welt nur liest:
#   art/karte3/karte.json   Felder (Lauflängen), Straßen, Körper (Damm, Brücken, Bahnhof, Wehr, Stützen, Körbe), Brückenplatten, Orte, Viertel
#   art/karte3/hoehe.npy    fertige Höhe je Feld (Meter, Feldmitte)    – die Welt formt nichts nach
#   art/karte3/bruch.npy    senkrechte Kanten je Feld (1 Ost, 2 Süd)  – nur an Kai und Ufermauer
#   art/karte3/spiegel.npy  Wasserspiegel je Feld (NaN = kein Wasser)
# Grundsätze (Bauzettel „Was diesmal anders ist“): Höhe an einem Ort; ein Rasterwerkzeug (Feldmitte im Vieleck / Abstand zur Linie);
# jede Höhenstufe hat einen Körper (F39): Kai und Ufermauer als Bruchkante, Damm, Brücken, Wehr als Körper.
# NICHT in Schritt 2: Nebenstraßen, Häuser, Läden, Werk mit Mauer, Verkehr, Bordstein (Gehweg liegt bündig mit der Fahrbahn).
import os, json, math
import numpy as np, shapely
from matplotlib.path import Path
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
L = json.load(open('art/karte3/lage.json')); Z0 = np.load('art/karte3/lage_hoehe_plan.npy').astype(np.float64)
M = L['massstab_m']; N = int(L['groesse_m'] / M)
# Der Lageplan hat Wasser mit seinem eigenen Planraster eingetragen (PIL, nicht Feldmitte). Hier zählen nur seine LANDhöhen: Felder, die im Plan Wasser
# waren (Spiegel als Höhe), bekommen die Höhe des nächsten Landfelds; das Wasser setzt dieser Generator mit dem einen Rasterwerkzeug selbst (Lehre F38).
from PIL import Image, ImageDraw
_pw = Image.new('L', (N, N), 0); _d = ImageDraw.Draw(_pw)
for _w in L['wasser']: _d.polygon([(x / M, y / M) for x, y in _w['p']], fill=255)
_pw = np.array(_pw) > 0; _pw = ndi.binary_dilation(_pw, iterations=1)
_, (_jj, _ii) = ndi.distance_transform_edt(_pw, return_indices=True); Z0 = Z0[_jj, _ii]

# ---------------- das eine Rasterwerkzeug ----------------
# Ein Feld gehört zu einer Fläche, wenn seine Mitte darin liegt; zu einem Band, wenn seine Mitte höchstens die halbe Breite von der Linie entfernt ist.
CX = (np.arange(N) + .5) * M; X, Y = np.meshgrid(CX, CX); PUNKTE = np.c_[X.ravel(), Y.ravel()]
def flaeche(p): return Path(p).contains_points(PUNKTE).reshape(N, N)
def abstand(p):
    """Abstand jeder Feldmitte zur Linie p (Meter) und die Bogenlänge des Fußpunkts."""
    d = np.full((N, N), np.inf); s = np.zeros((N, N)); acc = 0.0
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy)
        if l < 1e-9: continue
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / (l * l), 0, 1); dd = np.hypot(X - (x0 + t * dx), Y - (y0 + t * dy))
        m = dd < d; d[m] = dd[m]; s[m] = acc + t[m] * l; acc += l
    return d, s
def laenge(p): return sum(math.dist(a, b) for a, b in zip(p, p[1:]))
def punkt(p, s):
    """Punkt und Richtung auf der Linie p bei Bogenlänge s."""
    acc = 0.0
    for a, b in zip(p, p[1:]):
        l = math.dist(a, b)
        if acc + l >= s or b is p[-1]:
            t = min(max((s - acc) / (l or 1), 0), 1); return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])), ((b[0] - a[0]) / (l or 1), (b[1] - a[1]) / (l or 1))
        acc += l
def schnitt(p, q):
    """Bogenlängen auf p, an denen q die Linie p kreuzt."""
    out = []; acc = 0.0
    for a, b in zip(p, p[1:]):
        for c, d in zip(q, q[1:]):
            r = (b[0] - a[0], b[1] - a[1]); s_ = (d[0] - c[0], d[1] - c[1]); den = r[0] * s_[1] - r[1] * s_[0]
            if abs(den) < 1e-9: continue
            t = ((c[0] - a[0]) * s_[1] - (c[1] - a[1]) * s_[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
            if 0 <= t <= 1 and 0 <= u <= 1: out.append(acc + t * math.dist(a, b))
        acc += math.dist(a, b)
    return out
def zh(x, y):
    """Höhe des Rohgeländes an (x, y), bilinear zwischen Feldmitten."""
    u = min(max(x / M - .5, 0), N - 1.001); v = min(max(y / M - .5, 0), N - 1.001); i, j = int(u), int(v); a, b = u - i, v - j
    return float((Z0[j, i] * (1 - a) + Z0[j, i + 1] * a) * (1 - b) + (Z0[j + 1, i] * (1 - a) + Z0[j + 1, i + 1] * a) * b)

# ---------------- Felder ----------------
# 1 Fahrbahn · 2 Gehweg · 3 Wiese · 4 Wasser · 5 unter festem Körper · 8 Hof/Platz (Platzhalter für Bebauung, kommt in Schritt 3–5)
GRUEN = {'Wallanlagen', 'Kleingärten West', 'Kleingärten Ost', 'Volkspark', 'Feldrand', 'Ostrand', 'Brache', 'Werk', 'Bahngelände'}
T = np.full((N, N), 8, np.uint8); VI = np.full((N, N), -1, np.int16)
for k, v in enumerate(L['viertel']):
    m = flaeche(v['p'])
    for o in v.get('ohne', []): m &= ~flaeche(next(w['p'] for w in L['viertel'] if w['n'] == o))
    T[m] = 3 if v['n'] in GRUEN else 8; VI[m & (VI < 0)] = k
SP = np.full((N, N), np.nan); WASSER = np.zeros((N, N), bool); WNR = np.full((N, N), -1, np.int16)
for k, w in enumerate(L['wasser']):
    m = flaeche(w['p']); SP[m] = w['spiegel']; WASSER |= m; WNR[m] = k
# Straßen: Breiten in Metern (Fahrbahn w, Gehweg je Seite sw). Klasse nach strassenbau.md; Straßenbahn auf Bahnhofstraße und Magistrale.
BREITE = dict(schnell=(15.0, 2.5), haupt=(12.0, 4.0), sammel=(7.5, 3.0))
EIGEN = {'Meile': (14.0, 5.0), 'Magistrale': (16.0, 4.0), 'Bahnhofstraße': (16.0, 4.0), 'Kaistraße': (12.0, 5.0)}
import sys as _sys; _sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netz as NETZ
STR = []
for s in L['hauptstrassen']:
    w, sw = EIGEN.get(s['n'], BREITE[s['kl']])
    if s.get('w'): w, sw = s['w'], s['sw']
    if s.get('rund'): s = dict(s, p=[[round(a_, 2), round(b_, 2)] for a_, b_ in NETZ.glaetten(s['p'], s['rund'])])      # Knicke als Bögen (Lieferung 0)
    d, _ = abstand(s['p'])
    STR.append(dict(n=s['n'], kl=s['kl'], p=s['p'], w=w, sw=sw, tram=s['n'] in ('Magistrale', 'Bahnhofstraße'), **{k_: s[k_] for k_ in ('kreisel', 'einbahn') if s.get(k_)}))
    T[(d <= w / 2 + sw) & (T != 1) & ~WASSER] = 2; T[(d <= w / 2) & ~WASSER] = 1
for _k in L.get('kreisel', []): T[(np.hypot(X - _k['x'], Y - _k['y']) < _k['r'] - _k['w'] / 2 - _k['sw']) & ~WASSER] = 3      # Mittelinsel des Kreisverkehrs: Grün
T[WASSER] = 4

# ---------------- Nebenstraßen und Blöcke (Schritt 3, tools/karte3/netz.py) ----------------
import sys as _sys; _sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netz as NETZ
NEBEN, NETZ_INFO, WENDEKREISE = NETZ.bauen(L, T, WASSER, X, Y, flaeche, STR, [flaeche(p['p']) for p in L.get('plaetze', [])], L['groesse_m'], M, np.random.default_rng(3))
# Restflächen unter 0,1 ha (Bahnhofsviertel 0,3 ha) werden Grün (kein Bauland); Bauland bleibt 8
_pl = np.zeros((N, N), bool)
for _p in L.get('plaetze', []): _pl |= flaeche(_p['p'])
NETZ_INFO['restflaechen_gruen'] = 0
for _v in L['viertel']:                                       # je Viertel getrennt (eine Fläche über eine Viertelgrenze hat in jedem Viertel ihren Teil)
    if _v['n'] not in NETZ.MUSTER and _v['n'] not in NETZ.PLATTE: continue
    _vm = flaeche(_v['p'])
    for _o in _v.get('ohne', []): _vm &= ~flaeche(next(w['p'] for w in L['viertel'] if w['n'] == _o))
    _lab, _n = ndi.label((T == 8) & _vm & ~_pl); _gr = np.bincount(_lab.ravel()); _klein = (_gr * M * M < (3000 if _v['n'] == 'Bahnhofsviertel' else 1000)); _klein[0] = False     # Bahnhofsviertel (Wiederaufbau der 50er, Zeilen im Grün): Reste unter 0,3 ha werden Grünanlage
    T[_klein[_lab]] = 3; NETZ_INFO['restflaechen_gruen'] += int(_klein.sum())

# Schmale Baulandstreifen (unter 12 m breit, mindestens 12 Felder) zwischen Straße und Grün werden Grün – kein Haus passt hinein (Meldung 23:38, Bild 1)
_B = T == 8; _yy, _xx = np.mgrid[-2:3, -2:3]; _thin = _B & ~ndi.binary_opening(_B, structure=(_xx ** 2 + _yy ** 2) <= 4.5)
_lab, _n = ndi.label(_thin); _gr = np.bincount(_lab.ravel()); _gross = _gr >= 12; _gross[0] = False
T[_gross[_lab]] = 3; NETZ_INFO['schmal_gruen'] = int(_gross.sum())

# Sonderflächen (Lieferung A, 15.11.2026): als feste Flächen gesetzt (lage.json → netz.py Schritt 1b). Fläche = Bauland im Grundstück nach dem Teilen;
# Sprungpunkt am Rand des Grundstücks, mit Blick hinein. Großblöcke ohne Ausweisung meldet der Prüfer (K5b) – keine Vorschläge mehr aus Resten des Teilens (F42).
SONDER = []
for _sf in NETZ_INFO.pop('sonder'):
    _gx0, _gy0, _gx1, _gy1 = _sf['grund']; _r = (X >= _gx0) & (X <= _gx1) & (Y >= _gy0) & (Y <= _gy1); _b = NETZ.sonder_maske(_sf, X, Y, T == 8)      # Fläche wie im Flächenplan (Auftrag 16.11., 01:56)
    _cx, _cy = (_gx0 + _gx1) / 2, (_gy0 + _gy1) / 2; _jj, _ii = np.nonzero(_b)
    _q = int(np.argmin((_ii * M + M / 2 - _cx) ** 2 + (_jj * M + M / 2 - _cy) ** 2))
    SONDER.append(dict(_sf, nutzung=_sf['n'], x=round(_cx, 1), y=round(_cy, 1), ha=round(float(_b.sum()) * M * M / 1e4, 2), bauland=round(float((ndi.binary_erosion(_r) & (T == 8)).sum()) / max(int(ndi.binary_erosion(_r).sum()), 1), 3),      # wie K5c: ohne die Randreihe auf der Gehwegkante
                       sprung=[round((_ii[_q] + .5) * M, 1), round((_jj[_q] + .5) * M, 1)]))
NETZ_INFO['sonderflaechen'] = len(SONDER)

# ---------------- Höhe ----------------
Z = Z0.copy()
GRUND = 1.5                                            # Wassertiefe am Ufer (Grund unter dem Spiegel)
Z[WASSER] = SP[WASSER] - GRUND
# Ufer: Kai und Ufermauer als senkrechte Kante (Bruchkante = Mauerfläche im Motor); Böschung: Land fällt auf 18 m bis 0,15 m über den Spiegel und läuft ins Wasser.
def ufer_art(k_wasser, x):
    w = L['wasser'][k_wasser]['n']
    if w == 'Strom': return 'kaimauer' if x < 1625 else 'boeschung'
    return {'Hafenbecken West': 'kaimauer', 'Hafenbecken Fischhafen': 'kaimauer', 'Teichgraben': 'ufermauer', 'Stadtteich': 'boeschung'}[w]
BOESCH = np.zeros((N, N), bool)
for k, w in enumerate(L['wasser']):
    wm = WNR == k
    # Felder am Ufer dieses Gewässers, deren Ufer eine Böschung ist
    dist, (jj, ii) = ndi.distance_transform_edt(~wm, return_indices=True)
    nah = (dist * M <= 18) & ~WASSER & ~np.isin(T, (1, 2))          # Straßen bleiben auf ihrer Höhe; die Böschung liegt zwischen Straße und Wasser
    if not nah.any(): continue
    art = np.vectorize(lambda x: ufer_art(k, x))(X[nah]) if L['wasser'][k]['n'] == 'Strom' else np.full(nah.sum(), ufer_art(k, 0))
    b = np.zeros((N, N), bool); b[nah] = art == 'boeschung'
    sp = w['spiegel'] + .15; f = np.clip((dist[b] - 1) * M / 18, 0, 1)        # erstes Feld am Wasser 0,15 m über dem Spiegel: die Böschung läuft ins Wasser, keine Kante (zweiter Prüfer, 17:3x)
    Z[b] = np.minimum(Z[b], sp + (Z[b] - sp) * f); BOESCH |= b
T[BOESCH & ~np.isin(T, (1, 2))] = 3                    # Böschungen sind Grün (Gras, Steinschüttung), keine befestigte Fläche
BR = np.zeros((N, N), np.uint8)
for bit, A, B_ in ((1, np.s_[:, :-1], np.s_[:, 1:]), (2, np.s_[:-1, :], np.s_[1:, :])):
    wa, wb = WASSER[A], WASSER[B_]; grenz = wa ^ wb
    # an Land–Wasser-Grenzen, wo das Land nicht als Böschung zum Wasser fällt: senkrechte Kante
    hoch = np.where(wa, Z[B_] - np.nan_to_num(SP[A]), Z[A] - np.nan_to_num(SP[B_]))
    BR[A][grenz & (hoch > .5)] |= bit
# Teich gegen Graben (Spiegel 2,5 gegen 0): Wasser–Wasser mit verschiedenem Spiegel – dort steht das Wehr (Körper), die Kante ist eine Mauerfläche
for bit, A, B_ in ((1, np.s_[:, :-1], np.s_[:, 1:]), (2, np.s_[:-1, :], np.s_[1:, :])):
    m = WASSER[A] & WASSER[B_] & (np.abs(np.nan_to_num(SP[A]) - np.nan_to_num(SP[B_])) > .1); BR[A][m] |= bit

# ---------------- Körper ----------------
KOERPER = []
def quad(a, b, hb, ofs=0.0):
    """Viereck entlang a→b, halbe Breite hb (Meter), seitlich um ofs verschoben."""
    dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l
    return [[a[0] + nx * (ofs - hb), a[1] + ny * (ofs - hb)], [b[0] + nx * (ofs - hb), b[1] + ny * (ofs - hb)], [b[0] + nx * (ofs + hb), b[1] + ny * (ofs + hb)], [a[0] + nx * (ofs + hb), a[1] + ny * (ofs + hb)]]
def koerper(n, art, p, unten, oben, k=1, dach='flach', **x):
    KOERPER.append(dict(n=n, art=art, p=[[round(a, 2), round(b, 2)] for a, b in p], unten=round(unten, 2), oben=round(oben, 2), k=k, dach=dach, **x))
def boden_unter(p):
    m = flaeche(p) if len(p) > 2 else None
    if m is None or not m.any():
        return min(zh(x, y) for x, y in p)
    return float(Z[m].min())

# Fernbahn auf dem Damm: Gleishöhe = geglättetes Gelände + 5,5 m; mindestens so hoch, dass unter jeder Bahnbrücke 4,5 m frei bleiben (Platte 1 m).
FB = L['bahn']['fernbahn']['p']; LFB = laenge(FB); UEBER = L['bahn']['fernbahn']['ueber_gelaende_m']; DAMM_HB = 5.0
ss = np.arange(0, LFB + 1, 3.0); g_ = np.array([zh(*punkt(FB, s)[0]) for s in ss]); gleis = ndi.gaussian_filter1d(g_, 10) + UEBER
# Lücken im Damm: Straßen (Fahrbahn + Gehweg + 2 m) und das Viadukt
LUECKEN = []
for s in STR:
    for t in schnitt(FB, s['p']):
        (px, py), (ux, uy) = punkt(FB, t); _, (vx, vy) = punkt(s['p'], min(laenge(s['p']) - .1, max(.1, schnitt(s['p'], FB)[0] if schnitt(s['p'], FB) else 0)))
        sin = abs(ux * vy - uy * vx) or 1; cos = abs(ux * vx + uy * vy); halb = (s['w'] / 2 + s['sw'] + 2) / sin + DAMM_HB * cos / sin   # schräge Straße: die Dammkanten schneiden das Straßenband weiter außen
        LUECKEN.append([t - halb, t + halb, 'strasse', s['n']])
VD = L['bahn']['viadukt']['p']; v0 = min(schnitt(FB, [[VD[0][0], VD[0][1] - 20], [VD[0][0], VD[0][1] + 20]])); v1 = max(schnitt(FB, [[VD[1][0], VD[1][1] - 20], [VD[1][0], VD[1][1] + 20]]))
LUECKEN.append([v0, v1, 'viadukt', 'Bahnviadukt West']); LUECKEN.sort()
for a, b, art, n in LUECKEN:                               # lichte Höhe: Gleis mindestens Straße + 4,5 + 1 m über der ganzen Lücke
    m = (ss >= a - 6) & (ss <= b + 6); boden = max(zh(*punkt(FB, s)[0]) for s in np.arange(a, b + 1, 1.5))
    gleis[m] = np.maximum(gleis[m], boden + 5.55)
pflicht = gleis.copy(); gleis = ndi.gaussian_filter1d(ndi.maximum_filter1d(gleis, 9), 4); gleis = np.maximum(gleis, pflicht)   # sanfter Übergang, die Pflichthöhe bleibt
def gl(s): return float(np.interp(s, ss, gleis))
def in_luecke(s): return next((l for l in LUECKEN if l[0] <= s <= l[1]), None)
# Damm in Stücken bis 9 m: senkrechte Stützmauern (lage: „Bahndamm mit Stützmauern in der Stadt“), oben eben
grenzen = sorted({0.0, LFB} | {x for l in LUECKEN for x in (max(l[0], 0), min(l[1], LFB))})
DAMM_N = 0; BRUECKE_N = 0
for a, b in zip(grenzen, grenzen[1:]):
    if b - a < .5: continue
    lu = in_luecke((a + b) / 2)
    n = max(1, int(math.ceil((b - a) / 9.0)))
    for k in range(n):
        s0, s1 = a + (b - a) * k / n, a + (b - a) * (k + 1) / n; p0, _ = punkt(FB, s0); p1, _ = punkt(FB, s1); oben = (gl(s0) + gl(s1)) / 2
        q = quad(p0, p1, DAMM_HB)
        if lu is None:
            koerper('Bahndamm', 'damm', quad(*[punkt(FB, max(0, s0 - .3))[0], punkt(FB, min(LFB, s1 + .3))[0]], DAMM_HB), boden_unter(q) - .4, oben, 1, 'gleis'); DAMM_N += 1
        else:
            koerper('Bahnbrücke ' + lu[3], 'bahnbruecke', quad(*[punkt(FB, max(0, s0 - .3))[0], punkt(FB, min(LFB, s1 + .3))[0]], DAMM_HB), oben - 1.0, oben, 0, 'gleis'); BRUECKE_N += 1
# Felder unter dem festen Damm: Körper (5)
for b in KOERPER:
    if b['art'] == 'damm': m = flaeche(b['p']); T[m & ~WASSER] = 5
# Viadukt: Stützenpaare alle 16 m, nie auf Straßenband
STUETZ_N = 0; sb = [abstand(s['p'])[0] - (s['w'] / 2 + s['sw']) for s in STR]; sbmin = np.minimum.reduce(sb)
for t in np.arange(v0 + 6, v1 - 3, 16.0):
    (px, py), (ux, uy) = punkt(FB, t)
    for o in (-3.6, 3.6):
        x, y = px - uy * o, py + ux * o; i, j = int(x / M), int(y / M)
        if sbmin[j, i] < 1.0: continue
        koerper('Stütze Viadukt', 'stuetze', [[x - .6, y - .6], [x + .6, y - .6], [x + .6, y + .6], [x - .6, y + .6]], Z[j, i] - .4, gl(t) - 1.0, 1); STUETZ_N += 1
# Plätze aus der Lage (seit 14.11., 17:53: Platz der Korbfreunde in den Wallanlagen): Fläche eben auf die mittlere Höhe, ringsum auf 6 m angeglichen;
# Belag Asphalt (Code 20 in der Bodenkarte), beim Basketballplatz zwei Körbe (Mast 3,05 m)
PLAETZE = []
for pl in L.get('plaetze', []):
    m = flaeche(pl['p']) & ~np.isin(T, (1, 2, 4)); z0 = float(Z[m].mean())
    x0, y0 = np.min(pl['p'], 0); x1, y1 = np.max(pl['p'], 0)
    rand = np.hypot(np.maximum(np.maximum(x0 - X, X - x1), 0), np.maximum(np.maximum(y0 - Y, Y - y1), 0))       # Abstand zum Rechteck (0 innen)
    nah = (rand <= 6) & ~np.isin(T, (1, 2, 4, 5)); f = np.clip(rand[nah] / 6, 0, 1)
    Z[nah] = z0 + (Z[nah] - z0) * f; T[m] = 8
    for x, y in pl.get('koerbe', []):
        koerper('Basketballkorb', 'stuetze', [[x - .15, y - .15], [x + .15, y - .15], [x + .15, y + .15], [x - .15, y + .15]], z0 - .2, z0 + 3.05, 1)
    PLAETZE.append(dict(n=pl['n'], art=pl['art'], p=pl['p'], z=round(z0, 2)))
# Bahnhof: Empfangsgebäude zwischen Damm und Bahnparallele
koerper('Bahnhof', 'bahnhof', [[955, 1081], [1150, 1081], [1150, 1096], [955, 1096]], boden_unter([[955, 1081], [1150, 1081], [1150, 1096], [955, 1096]]) - .4, 0, 1, 'grau', stock=3)
_b = KOERPER[-1]; _b['oben'] = round(_b['unten'] + .4 + 11.0, 2); T[flaeche(_b['p'])] = 5
# Wehr am Teich: Mauer quer über den Graben, Krone 0,4 m über dem Teichspiegel
koerper('Wehr am Teich', 'mauer', [[1593, 1837], [1627, 1837], [1627, 1843], [1593, 1843]], -GRUND - .2, 2.5 + .4, 1)
# Straßenbrücke über den Teichgraben (Kaistraße): Platte auf Straßenhöhe, Geländer an beiden Rändern
BRUECKEN = []
for br in L['bruecken']:
    s = next(q for q in STR if q['n'] == br['strasse']); x, y = br['p']; hw = s['w'] / 2 + s['sw']
    d_, sl = abstand(s['p']); s0 = float(sl[int(y / M), int(x / M)]); (_, _), (ux, uy) = punkt(s['p'], s0)   # Richtung der Straße an der Brücke
    # Platte nur über dem Gewässer (Meldung 17.11., 12:10, Auftrag 2026-11-17-1231; vorher ±25 m = 50 m über einem 30 m breiten Graben,
    # die Platte lag 10 m je Seite auf der schrägen Straße und überdeckte sie fleckig)
    # Ende aus den Wasserfeldern (dort steht die Mauer, bis 1 m neben dem Vieleck) + 1 m Auflager je Seite (Prüfer 1231: Auflager vorher 4,5 / 1,5 m ungleich)
    _ds = np.arange(-40, 40.01, .25); _w = []
    for _d in _ds:
        (_px, _py), _ = punkt(s['p'], min(max(s0 + _d, 0), laenge(s['p'])))
        if WASSER[int(_py / M), int(_px / M)]: _w.append(_d)
    _lo, _hi = (min(_w) - .25, max(_w) + .25) if _w else (-12.0, 12.0)
    a, b = punkt(s['p'], max(0, s0 + _lo - 1))[0], punkt(s['p'], min(laenge(s['p']), s0 + _hi + 1))[0]; ya, yb = zh(*a), zh(*b)
    # drei Streifen wie die Straße: Gehweg, Fahrbahn, Gehweg; eine Höhe für die ganze Platte, 2 cm über der Straßenmitte – dieselbe Höhe auch für deck() im Motor
    y_ = (ya + yb) / 2 + .02
    BRUECKEN.append(dict(n=br['n'], hw=hw, p=[[a[0], a[1], round(y_, 2)], [x, y, round(y_, 2)], [b[0], b[1], round(y_, 2)]], h=[1, 1, 1]))
    for ofs, hb_, dach_ in ((0.0, s['w'] / 2, 'fahrbahn'), (-(s['w'] / 2 + s['sw'] / 2), s['sw'] / 2, 'gehweg'), (s['w'] / 2 + s['sw'] / 2, s['sw'] / 2, 'gehweg')):
        koerper(br['n'], 'bruecke', quad(a, b, hb_, ofs), y_ - .9, y_, 0, dach_)
    for sd in (-1, 1): koerper('Geländer', 'gelaender', quad(a, b, .12, sd * (hw - .12)), y_ - .9, y_ + 1.1, 0)
    # Felder unter der Platte sind Bauwerk (9): Wasser darunter, darüber läuft und fährt man (der Motor sperrt Wasser nur, wo kein Bauwerk ist; zweiter Prüfer 17:3x)
    dd, _ = abstand([list(a), list(b)]); T[(dd <= hw) & WASSER] = 9
# Geländer an der Ufermauer des Teichgrabens (Mauer über 1 m neben Wiese): Stücke je Feldkante auf der Landseite, nicht unter der Brücke
UNTER_BR = np.zeros((N, N), bool)
for b_ in BRUECKEN: dd, _ = abstand([b_['p'][0][:2], b_['p'][-1][:2]]); UNTER_BR |= dd <= b_['hw'] + 1.5
GEL_N = 0; kgr = [w['n'] for w in L['wasser']].index('Teichgraben')
for bit, (dj, di) in ((1, (0, 1)), (2, (1, 0))):
    for j, i in zip(*np.nonzero((BR & bit) > 0)):
        j2, i2 = j + dj, i + di; a_w, b_w = WASSER[j, i], WASSER[j2, i2]
        if a_w == b_w: continue
        jw, iw, jl, il = (j, i, j2, i2) if a_w else (j2, i2, j, i)
        if WNR[jw, iw] != kgr or UNTER_BR[jl, il] or Z[jl, il] - SP[jw, iw] <= 1.0: continue
        yo = float(Z[jl, il])
        if bit == 1: xk = (i + 1) * M; sd = 1 if il > iw else -1; q = [[xk + sd * .02, j * M], [xk + sd * .27, j * M], [xk + sd * .27, (j + 1) * M], [xk + sd * .02, (j + 1) * M]]
        else: yk = (j + 1) * M; sd = 1 if jl > jw else -1; q = [[i * M, yk + sd * .02], [(i + 1) * M, yk + sd * .02], [(i + 1) * M, yk + sd * .27], [i * M, yk + sd * .27]]
        koerper('Geländer Ufermauer', 'gelaender', q, yo - .3, yo + 1.1, 1); GEL_N += 1
# Kartenrand: wo der Kai den Westrand trifft, rechnet der Motor auf den äußersten 1,5 m ohne Bruchkante – dort steht ein Geländer quer (Sturzkarte I, 17:2x)
for j in range(N):
    if WASSER[j, 0] and not WASSER[j - 1, 0]:
        koerper('Geländer Kartenrand', 'gelaender', [[0, j * M - 2.5], [1.8, j * M - 2.5], [1.8, j * M + .5], [0, j * M + .5]], float(Z[j - 1, 0]) - .3, float(Z[j - 1, 0]) + 1.1, 1)
# ---------------- Ufer: Höhe über dem Wasser aus dem fertigen Raster ----------------
UFER = []
for u in L['ufer']:
    if u['art'] == 'wehr': UFER.append(dict(n=u['n'], art='wehr')); continue
    if u.get('von'): d, _ = abstand([u['von'], u['bis']]); m = (d <= 6) & ~WASSER
    else: k = [w['n'] for w in L['wasser']].index(u['n']); m = ndi.binary_dilation(WNR == k, iterations=1) & ~WASSER
    sp = 0.0 if u.get('von') or u['n'] == 'Teichgraben' else next(w['spiegel'] for w in L['wasser'] if w['n'] == u['n'])
    UFER.append(dict(n=u['n'], art=u['art'], ueber_wasser_m=[round(float(Z[m].min() - sp), 2), round(float(Z[m].max() - sp), 2)]))

# ---------------- Orte und Sprungpunkte ----------------
def blick(dx, dy): return round(math.atan2(dx, -dy), 3)          # wie im Motor: 0 = nach Norden (−y)
ORTE = [dict(n='Bahnhofsvorplatz (Start)', x=1075.0, z=1140.0, blick=blick(0, 1))]
TEST = [('Test: Kai Stadthafen (Kaimauer 2,5 m)', 1300, 2032, 0, 1, 0), ('Test: Hafenbecken Fischhafen', 465, 1782, 0, 1, 0),
        ('Test: Unterführung Magistrale (lichte Höhe)', 1175, 1125, 0, -1, 1), ('Test: Bahnviadukt West', 412, 1100, 0, -1, 1), ('Test: Platz der Korbfreunde (Wallanlagen)', 1220, 1442, 0, -1, 0),
        ('Test: Altstadt-Südhang (Gasse zum Markt)', 1150, 1978, 0, -1, 0), ('Test: Teich mit Wehr', 1665, 1872, -1.7, -1, 0),
        ('Test: Teichgrabenbrücke (Kaistraße)', 1560, 1985, 1, 0, 0), ('Test: Ufer Ost (Böschung)', 1900, 2022, 0, 1, 0),
        ('Test: Blick von der Platte', 1175, 545, 0, 1, 0), ('Test: Wallring am Teich', 1715, 1600, 0, 1, 0),
        ('Test: Bahnhof von der Bahnparallele', 1060, 1120, 0, -1, 0),
        # Schritt 3: Nebenstraßen und Blöcke
        ('Test: Markt (nur Fußgänger)', 1150, 1700, 0, -1, 0), ('Test: Fußgängerzone Hafentorstraße', 1149, 1778, 0, -1, 0),
        ('Test: Gasse in der Altstadt (Einbahn)', 1407, 1945, -1, 0, 0), ('Test: Nordtor durch den Wall', 1175, 1425, 0, 1, 0),
        ('Test: Seitenstraße der Meile', 565, 1666, 0, 1, 0), ('Test: Raster Ostvorstadt', 2092, 1817, 0, 1, 0),
        ('Test: Wendekreis am Güterbahnhof', 1930, 1014, 0, 1, 0), ('Test: Ringstraße Platte West', 1088, 420, 0, -1, 0),
        ('Test: Gartenstraße am Stadtrand', 10, 850, 0, -1, 0), ('Test: Ladestraße am Fischhafen', 413, 1875, 0, 1, 0),
        ('Test: Kaiweg West', 658, 2041.5, -1, 0, 0)]
# Teststellen auf erzeugten Straßen: Lage aus dem fertigen Netz nehmen (die Teilung ändert sich, wenn sich das Hauptnetz ändert)
def _mitte(s_):
    p_ = s_['p']; ll = [math.dist(a_, b_) for a_, b_ in zip(p_, p_[1:])]; t_ = sum(ll) / 2
    for (a_, b_), l_ in zip(zip(p_, p_[1:]), ll):
        if t_ <= l_: f_ = t_ / l_; return a_[0] + (b_[0] - a_[0]) * f_, a_[1] + (b_[1] - a_[1]) * f_, (b_[0] - a_[0]) / l_, (b_[1] - a_[1]) / l_
        t_ -= l_
def _lang(s_): return sum(math.dist(a_, b_) for a_, b_ in zip(s_['p'], s_['p'][1:]))
_dyn = {'Test: Gasse in der Altstadt (Einbahn)': [x_ for x_ in NEBEN if x_.get('einbahn') and x_['kl'] == 'gasse'],
        'Test: Seitenstraße der Meile': [x_ for x_ in NEBEN if x_['viertel'] == 'Hafenvorstadt mit der Meile' and x_['kl'] == 'wohn' and abs(_mitte(x_)[3]) > .8],
        'Test: Raster Ostvorstadt': [x_ for x_ in NEBEN if x_['viertel'] == 'Ostvorstadt' and x_['kl'] == 'wohn' and _mitte(x_)[0] > 1980]}
for _i, _t in enumerate(TEST):
    if _t[0] in _dyn and _dyn[_t[0]]: _m = _mitte(max(_dyn[_t[0]], key=_lang)); TEST[_i] = (_t[0], round(_m[0], 1), round(_m[1], 1), _m[2], _m[3], 0)
    if _t[0] == 'Test: Wendekreis am Güterbahnhof':
        _w = [w_ for w_ in WENDEKREISE if w_['strasse'].startswith('Gewerbe')]
        if _w: TEST[_i] = (_t[0], _w[0]['x'], _w[0]['y'], 0, 1, 0)
# Lieferung 0 (22:11): Kreuzungen des Hauptnetzes
TEST += [('Test: Kreisverkehr am Bahndamm', 700, 1150, 0, -1, 0), ('Test: Feldstraße mündet in die Chaussee', 730, 1172, 1, -1, 0),
         ('Test: Feldstraße am Wallring', 745, 1580, 1, 0, 0), ('Test: Chaussee am Wallring', 939, 1385, 0, 1, 0),
         ('Test: Werkstraße an der Meile', 340, 1550, 0, 1, 0), ('Test: Nordstraße an der Nordost-Chaussee', 1640, 1013, 1, 0, 0),
         ('Test: Plattenstraße West an der Chaussee', 365, 560, -1, 0, 0), ('Test: Plattenstraße Ost an der Chaussee', 2040, 560, 1, 0, 0),
         ('Test: Nordost-Chaussee am Ostring', 2200, 446, 1, 0, 0), ('Test: Chaussee über die Nordstraße', 700, 1060, 0, -1, 0),
         ('Test: Schiefe Kreuzung Güterstraße (70°, so gelassen)', 1585, 1200, 1, 0, 0)]
NEU = {n for n, *_ in TEST[-11:]}
# Soll-Texte (Auftrag 20:59: „eine Beschreibung wie es aussehen sollte“): was man am Sprungpunkt sieht – und was dort noch fehlt, mit dem Schritt, der es bringt
_F4 = 'Häuser auf dem Bauland (Schritt 4)'; _F5 = 'Bäume, Bänke, Laternen, Läden (Schritt 5)'; _F6 = 'Autos und Ampeln (Schritt 6)'
SOLL = {
 'Test: Markt (nur Fußgänger)': ('Markt als gepflasterte Fläche für Fußgänger; die Straßen dorthin sind auf dem letzten Stück Fußgängerzone (Pflaster über die ganze Breite). Keine Sackgassen, keine Wendekreise.', 'Marktstände, Brunnen, Rathaus, Häuser rundum (Schritte 4–5)'),
 'Test: Fußgängerzone Hafentorstraße': ('Vor dir: die Fahrbahn der Hafentorstraße endet an dieser Kreuzung, danach Pflaster (Fußgängerzone) bis zum Markt.', 'Poller am Beginn der Fußgängerzone (Schritt 5); ' + _F4),
 'Test: Gasse in der Altstadt (Einbahn)': ('Schmale Gasse (4 m Fahrbahn, schmale Gehwege), ohne Mittellinie, Einbahn.', 'Einbahn-Schilder (Schritt 6); ' + _F4),
 'Test: Nordtor durch den Wall': ('Nordtorstraße quer durch den Grünring der Wallanlagen; links und rechts Grün mit dem Wallweg.', _F5),
 'Test: Seitenstraße der Meile': ('Wohnstraße quer zur Meile, Blöcke etwa 60–90 × 100 m.', _F4),
 'Test: Raster Ostvorstadt': ('Gründerzeit-Raster: gerade Wohnstraßen, Blöcke etwa 70 × 120 m.', _F4),
 'Test: Wendekreis am Güterbahnhof': ('Sackgasse vor dem Bahndamm mit rundem Wendekreis (25 m, für Lastwagen).', 'Lagerhallen und Zäune (Schritte 4–5)'),
 'Test: Ringstraße Platte West': ('Ringstraße um die Großsiedlung, Ecken als Bögen; innen Wege zwischen den Höfen.', 'Plattenbauten (Schritt 4), Parkplätze (Schritt 5)'),
 'Test: Gartenstraße am Stadtrand': ('Wohnstraße am westlichen Kartenrand, statt Sackgassen am Rand.', 'Häuser (Schritt 4); der Kartenrand selbst bleibt eine Grenze mit Geländer'),
 'Test: Ladestraße am Fischhafen': ('Ladestraße direkt an der Kaikante des Beckens; ihr Gehweg ist der Kai.', 'Kräne, Schuppen, Poller an der Kante (Schritt 5)'),
 'Test: Kaiweg West': ('Fußweg an der Kaikante zwischen den Beckeneinfahrten.', 'Geländer oder Poller an der Kante (Schritt 5)'),
}
_ALT = 'Gelände, Wasser, Bahn und Hauptstraßen (Schritt 2, abgenommen).'
_L0 = 'Vorher lief die Straße schräg oder an einem Knick in die andere. Jetzt: die letzten 25 m rechtwinklig, als Bogen.'
SOLL.update({
 'Test: Kreisverkehr am Bahndamm': ('Kreisverkehr mit vier Armen (Bahnparallele West und Ost, Chaussee Nord und Süd), Mittelinsel grün. Vorher: fünf Arme in einem Punkt.', 'Schilder, Zebrastreifen (Schritt 6); ' + _F4),
 'Test: Feldstraße mündet in die Chaussee': ('Die Feldstraße mündet 50 m hinter dem Kreisverkehr rechtwinklig in die Chaussee (sie war der fünfte Arm).', _F4),
 'Test: Feldstraße am Wallring': (_L0, _F4), 'Test: Chaussee am Wallring': (_L0, _F4), 'Test: Werkstraße an der Meile': (_L0, _F4),
 'Test: Nordstraße an der Nordost-Chaussee': (_L0, _F4), 'Test: Plattenstraße West an der Chaussee': (_L0, _F4), 'Test: Plattenstraße Ost an der Chaussee': (_L0, _F4),
 'Test: Nordost-Chaussee am Ostring': (_L0, _F6),
 'Test: Chaussee über die Nordstraße': ('Die Chaussee läuft gerade über die Kreuzung mit der Nordstraße; ihr Knick liegt jetzt 40 m dahinter.', _F4 + '; ' + _F6),
 'Test: Schiefe Kreuzung Güterstraße (70°, so gelassen)': ('Nordost-Chaussee und Güterstraße kreuzen sich mit 70° statt mindestens 75°. Zwei durchgehende Straßen – so gelassen und dir gemeldet.', 'deine Entscheidung, ob das so bleiben darf'),
})
SOLL.update({
 'Test: Kai Stadthafen (Kaimauer 2,5 m)': ('Kaimauer: gerade Kante 2,5 m über dem Wasser, oben der Kai.', 'Poller, Kräne, Schiffe (Schritt 5)'),
 'Test: Hafenbecken Fischhafen': ('Rechteckiges Becken mit Kaimauern; daneben die Ladestraßen.', 'Schuppen, Kräne (Schritte 4–5)'),
 'Test: Unterführung Magistrale (lichte Höhe)': ('Die Straße geht eben unter dem Bahndamm durch (mindestens 4,5 m frei).', 'Licht, Graffiti (Schritt 5 und Einkleiden)'),
 'Test: Bahnviadukt West': ('Bahn auf Stützen, darunter frei begehbar.', 'Bögen und Mauerwerk erst beim Einkleiden'),
 'Test: Platz der Korbfreunde (Wallanlagen)': ('Basketballplatz (Asphalt, eben) im Grünring.', 'Körbe, Linien, Zaun (Schritt 5)'),
 'Test: Altstadt-Südhang (Gasse zum Markt)': ('Der einzige Hang der Stadt (höchstens 3,3 %), zum Hafen hin.', _F4),
 'Test: Teich mit Wehr': ('Teich mit eigenem Wasserstand, Ufer weich gezeichnet; das Wehr zum Graben.', 'Bäume, Bänke, Enten (Schritt 5)'),
 'Test: Teichgrabenbrücke (Kaistraße)': ('Brücke der Kaistraße über den Teichgraben, darunter Wasser.', 'Geländer-Bilder beim Einkleiden'),
 'Test: Ufer Ost (Böschung)': ('Flaches Ufer: Wiese läuft ins Wasser (keine Mauer).', 'Schilf, Weg am Wasser (Schritt 5)'),
 'Test: Blick von der Platte': ('Blick nach Süden über die Magistrale zur Stadt.', 'Plattenbauten (Schritt 4)'),
 'Test: Wallring am Teich': ('Wallring (Hauptstraße) zwischen Altstadt und Teich.', _F4 + '; ' + _F6),
 'Test: Bahnhof von der Bahnparallele': ('Bahnhof als Körper am Damm, davor die Bahnparallele.', 'Bahnhofsgebäude im Stil (Einkleiden)'),
})
          # was der Projektinhaber in dieser Lieferung ansehen soll (Gruppe „Neu zum Testen“)
# ---------------- Flächenplan und Grundstücke (Lieferung A, zweiter Teil, 15.11.2026; tools/karte3/flaechen.py) ----------------
import flaechen as FL
NU, GRD, GRUNDSTUECKE, FL_INFO, FL_GEO = FL.plan(T, VI, L, STR + NEBEN, [flaeche(p['p']) for p in L.get('plaetze', [])], SONDER, X, Y, M)
NETZ_INFO['flaechen'] = FL_INFO
GRENZEN = FL.grenzen(GRD, FL_GEO, M); FL_INFO['grenzen_km'] = round(sum(math.hypot(g[2] - g[0], g[3] - g[1]) for g in GRENZEN) / 1000, 1)
print('Flächenplan: %d Grundstücke in %d Blöcken; %d Stücke umgehängt, %d kleine zusammengelegt' % (FL_INFO['grundstuecke'], FL_INFO['bloecke'], FL_INFO['stuecke_umgehaengt'], FL_INFO['klein_zusammengelegt']))
_gi = FL_INFO['geometrie']; print('Teilung Fassung 4, Stand %s: %d Blöcke · Lücke %.1f m² · doppelt %.1f m² · Streifen %d · ohne Straße %d · tiefer 35 m %d · zu groß %d · Keile %d · breiter max %d · flacher 12 m %d · Höfe %d (größter %.0f m², Zipfel %d) · Gänge %d · Gassen %d · rechtwinklig %d/%d · Stellen über der Grenze %d' % (_gi['variante'], _gi['bloecke'], _gi['luecke_m2'], _gi['doppelt_m2'], _gi.get('streifen', 0), _gi.get('ohne_strasse', 0), _gi.get('tief', 0), _gi.get('gross', 0), _gi.get('keile', 0), _gi.get('breit', 0), _gi.get('flach', 0), _gi.get('hoefe', 0), _gi.get('hof_max', 0), _gi.get('hof_keil', 0), _gi.get('gaenge', 0), _gi.get('gassen', 0), _gi.get('quer_ok', 0), _gi.get('quer', 0), len(_gi['stellen'])))

NEU = set()                                                # Auftrag 2105 (15.11.): neu zum Testen sind die neun gemeldeten Blöcke (Meldung 20:07), die Befunde der Messung und je Nutzung ein Grundstück
# Flächenplan: je Nutzung ein Grundstück zum Ansehen – Breite nahe dem Ziel, nahe der Mitte aller Grundstücke dieser Nutzung; Sprung auf ein Feld des Grundstücks
for _u in FL.NUTZUNGEN:
    _gs = [g for g in GRUNDSTUECKE if g['nutzung'] == _u['code'] and not g.get('sonder')]
    if not _gs: continue
    _mx, _my = np.median([g['x'] for g in _gs]), np.median([g['y'] for g in _gs])
    _g = min(_gs, key=lambda g: (abs(g['front'] - _u['ziel']) > 2 if _u['teilung'] == 'front' else 0, math.hypot(g['x'] - _mx, g['y'] - _my)))
    _jj, _ii = np.nonzero(GRD == _g['id']); _q = int(np.argmin((_ii * M + M / 2 - _g['x']) ** 2 + (_jj * M + M / 2 - _g['y']) ** 2))
    _n = 'Test: Grundstücke – %s' % _u['n']; TEST.append((_n, round((_ii[_q] + .5) * M, 1), round((_jj[_q] + .5) * M, 1), 0, -1, 0)); NEU.add(_n)
    _anz = len(_gs); _ha = sum(g['flaeche'] for g in _gs) / 1e4
    _br = ('Breite an der Straße %.1f m (Bereich %g–%g m)' % (_g['front'], _u['min'], _u['max'])) if _u['teilung'] == 'front' else 'ein Grundstück je Block'
    SOLL[_n] = ('Bodenfarbe „%s“ (%d Grundstücke, %.1f ha). Dieses Grundstück: %s%s, %d m². %s Vorbild: %s.' % (
        _u['n'], _anz, _ha, _br, (' an ' + _g['strasse']) if _g.get('strasse') else '', _g['flaeche'],
        'Dunkle Linien sind Grundstücksgrenzen; sie reichen von der Straße bis zur Rückgrenze und treffen sich ohne Lücke (bis 0,5 m).' if _u['teilung'] == 'front' else 'Ein Grundstück für den ganzen Block; die Häuser kommen als Riegel am Blockrand (Lieferung B).', _u['vorbild']), 'Häuser auf den Grundstücken (Lieferung B), Einrichtung (C)')
_SEITE = {'bestehend': 'an %s', 'platz': 'am Markt', 'nachbar': 'Nachbargrundstücke', 'neu': 'neue Straße'}
for sf in SONDER:                                          # Sonderflächen als Sprungpunkte, mitten im Grundstück
    _n = 'Test: Sonderfläche %s – %s' % (sf['viertel'], sf['n']); TEST.append((_n, sf['sprung'][0], sf['sprung'][1], 0, -1, 0))
    _s = ', '.join('%s %s' % (a, (_SEITE[b] % c) if b == 'bestehend' else _SEITE[b]) for a, b, c in sf['seiten'])
    SOLL[_n] = ('Feste Fläche „%s“ (%.2f ha, Grundstück %.0f × %.0f m), vom Teilen ausgespart. Seiten: %s. Vorbild: %s.' % (sf['n'], sf['ha'], sf['grund'][2] - sf['grund'][0], sf['grund'][3] - sf['grund'][1], _s, sf['vorbild']),
                'die Gebäude und Höfe selbst (Lieferung C); heute nur die Fläche')
# Auftrag 2105 (15.11.): Teilung als Geometrie in der Stadt – die neun gemeldeten Blöcke (Meldung 20:07, Probe probe-geometrie.png) und die Blöcke,
# die die Messung über der Grenze meldet (Befund, offen), als Sprungpunkte (CLAUDE.md 16); 1706 bleibt als Grundstücke je Nutzung
for _k, (_x, _y) in enumerate([(868, 362), (1496, 1004), (1121, 1010), (1013, 1007), (1061, 1796), (320, 1532), (476, 1547), (698, 1592), (868, 1625)]):
    _n = 'Test: Meldung 20:07 Bild %d – Teilung als Geometrie' % (_k + 1)
    TEST.append((_n, float(_x), float(_y), 0, -1, 0)); NEU.add(_n)
    SOLL[_n] = ('Gemeldeter Block, jetzt geteilt wie in der Probe: Grundstücke von der Gehwegkante bis zur geraden Rückgrenze, Seitengrenzen gerade und rechtwinklig zur eigenen Straße, Eckgrundstücke an den Blockenden, alle Linien treffen sich.', 'Häuser (Lieferung B)')
_n = 'Test: Meldung 21:29 – Weg in Platte West ohne gestückelte Linien'; TEST.append((_n, 874.0, 362.0, 0, -1, 0)); NEU.add(_n)
SOLL[_n] = ('Gemeldete Stelle: längs der schmalen Wege keine schwarzen Linienstücke mehr; die Grenze ist die Gehwegkante. Grenzen zwischen Blöcken nur, wo sie sich direkt berühren (F16: 54 → 21 Linien in der Stadt).', '–')
for _k, (_x, _y, _t) in enumerate([(1660, 779, 'Bild 1 – Ecke an der runden Straße (gemeldet 22:50, behoben)'), (381, 846, 'Bild 2 – große Grundstücke'), (465, 779, 'Bild 3 – Dreiecke'), (728, 928, 'Bild 4 – Hof ohne freie Linie (gemeldet 22:50, behoben)')]):
    _n = 'Test: Meldung 22:12 %s' % _t; TEST.append((_n, float(_x), float(_y), 0, -1, 0)); NEU.add(_n)
    SOLL[_n] = ('Teilung Fassung 4: Grundstücke höchstens 35 m tief, großer Rest in der Blockmitte ist ein Hof-Grundstück, Keile gehören zum Nachbarn.', 'Häuser (Lieferung B)')
_n = 'Test: Meldung 23:40 Bild 6 – Markt auf dem Raster'; TEST.append((_n, 1150.0, 1700.0, 0, -1, 0)); NEU.add(_n)
SOLL[_n] = ('Markt liegt jetzt auf dem 3-m-Raster (1119–1179 × 1659–1740 m, 60 × 81 m); die Grundstückslinien enden an der Kante des Pflasters.', 'Marktstände, Brunnen (Lieferung C)')
_n = 'Test: Meldung 23:40 – Rathaus und Block daneben (behoben)'; TEST.append((_n, 1112.0, 1622.0, 0, -1, 0)); NEU.add(_n)
SOLL[_n] = ('Gemeldete Stelle: neben dem Rathaus liegen Grundstücke an der Straße statt eines langen Hof-Streifens; die Linien um das Rathaus liegen gerade auf dem Rand der roten Fläche, keine Doppellinie.', 'Häuser (Lieferung B)')
_n = 'Test: Meldung 01:50 – Rathaus bis an die Fußgängerzone (behoben)'; TEST.append((_n, 1150.0, 1625.0, 0, -1, 0)); NEU.add(_n)
SOLL[_n] = ('Das Rathaus reicht an der Ostseite bis an den Gehweg der Fußgängerzone: kein heller Streifen, keine roten Arme, kein Absatz. Ursache war die rechteckige Grundfläche neben der schrägen Straße (netz.sonder_maske, Auftrag 16.11., 01:56).', 'Häuser (Lieferung B)')
for _k, _st in enumerate(FL_INFO['geometrie']['stellen'][:12]):
    _was = ', '.join(t for t, c in (('%d Streifen' % _st['streifen'], _st['streifen']), ('Überlappung %.0f m²' % _st['doppelt'], _st['doppelt'] > .005 * _st['flaeche']),
                                       ('Lücke %.0f m²' % _st['luecke'], _st['luecke'] > .005 * _st['flaeche']), ('%d ohne Straße' % _st['ohne_strasse'], _st['ohne_strasse']),
                                       ('%d tiefer als 35 m' % _st['tief'], _st['tief']), ('%d Keile' % _st['keile'], _st['keile'])) if c)
    _n = 'Test: Teilung – Befund %d (%s)' % (_k + 1, _was)
    TEST.append((_n, _st['x'], _st['y'], 0, -1, 0)); NEU.add(_n)
    SOLL[_n] = ('BEFUND, noch offen: die Messung der Teilung meldet hier %s. Nicht behoben – Entscheidung beim Projektinhaber.' % _was, 'Behebung nach Okay')
for n, x, y, dx, dy, unten in TEST:
    o = dict(n=n, x=float(x), z=float(y), blick=blick(dx, dy), fest=1, **({'neu': 1} if n in NEU else {}))
    _st = SOLL.get(n, (_ALT, _F4 + '; ' + _F5))
    o['soll'], o['fehlt'] = _st
    if unten: o['unten'] = 1
    ORTE.append(o)
for o in L['orte']:
    x, y = o['p']; i, j = int(x / M), int(y / M)
    if WASSER[j, i] or T[j, i] in (1, 5):                 # auf das nächste begehbare Feld abseits der Fahrbahn
        d, (jj, ii) = ndi.distance_transform_edt(np.isin(T, (1, 4, 5)), return_indices=True); x, y = (ii[j, i] + .5) * M, (jj[j, i] + .5) * M
    ORTE.append(dict(n='Ort: ' + o['n'], x=round(x, 1), z=round(y, 1), blick=0.0, fest=1))

# ---------------- Viertel als grobes Raster für die Anzeige im Spiel ----------------
xs = list(range(0, N + 1, 16)); VC = []
for j in range(0, N, 16):
    zeile = []
    for i in range(0, N, 16):
        v = VI[j:j + 16, i:i + 16].ravel(); v = v[v >= 0]; zeile.append(int(np.bincount(v).argmax()) if len(v) else -1)
    VC.append(zeile)

# ---------------- Ausgabe ----------------
def rle(a):
    f = a.ravel(); out = []; i = 0
    while i < len(f):
        k = i
        while k + 1 < len(f) and f[k + 1] == f[i]: k += 1
        out += [int(f[i]), k - i + 1]; i = k + 1
    return out
Z[WASSER] = SP[WASSER] - GRUND
K = dict(name='Karte 3 – Schritt 4/5, Lieferung A (Flächenplan und Grundstücke)', massstab_m=M, w=N, h=N, t=rle(T), strassen=STR + NEBEN, netz_info=NETZ_INFO, wendekreise=WENDEKREISE, sonderflaechen=SONDER, nutzungen=FL.NUTZUNGEN, nutzung=rle(NU), grund=rle(GRD), grundstuecke=GRUNDSTUECKE, grundstuecksgrenzen=GRENZEN, flaechen=FL_GEO['vielecke'], koerper=KOERPER, bruecken=BRUECKEN, wasser=L['wasser'], ufer=UFER,
         orte=ORTE, viertel=dict(n=[v['n'] for v in L['viertel']], xs=xs, ys=xs, c=VC), plaetze=PLAETZE, luecken=[[round(a, 1), round(b, 1), art, n] for a, b, art, n in LUECKEN],
         info=dict(gelaender_ufermauer=GEL_N, damm_stuecke=DAMM_N, bahnbruecken_stuecke=BRUECKE_N, viadukt_stuetzen=STUETZ_N, boeschung_felder=int(BOESCH.sum()), bruchkanten=int(((BR & 1) > 0).sum() + ((BR & 2) > 0).sum())))
json.dump(K, open('art/karte3/karte.json', 'w'), ensure_ascii=False, separators=(',', ':'))
np.save('art/karte3/hoehe.npy', Z.astype(np.float32)); np.save('art/karte3/bruch.npy', BR); np.save('art/karte3/spiegel.npy', SP.astype(np.float32))
print('Nebenstraßen: %d neu, %s' % (len(NEBEN), NETZ_INFO)); print('Karte 3: %d Hauptstraßen, %d Körper (Damm %d, Bahnbrücke %d, Stützen %d), %d Brücke(n), %d Orte' % (len(STR), len(KOERPER), DAMM_N, BRUECKE_N, STUETZ_N, len(BRUECKEN), len(ORTE)))
print('Lücken im Damm:', ', '.join('%s %.0f m' % (n, b - a) for a, b, art, n in LUECKEN))
print('Ufer:', ' · '.join('%s %s' % (u['n'], u.get('ueber_wasser_m', '')) for u in UFER))
