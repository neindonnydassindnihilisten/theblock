#!/usr/bin/env python3
# THE BLOCK – Karte 3, Schritt 3: Netz-Prüfer (geschrieben VOR dem Generator der Nebenstraßen, Regel „Erst messen, dann bauen“, F27).
# Baut den Straßengraphen selbst aus den Linien in art/karte3/karte.json (nicht aus einem Graphen des Generators) und misst die Regeln aus strassenbau.md:
#   S1  keine Straße endet im Nichts (Ende an Straße, Platz, Kartenrand; Wendestelle nur, wo die Karte sie ausweist)
#   S3  Winkel am Knoten 75–105°        S4  höchstens vier Arme        S5  Versatz gegenüberliegender Einmündungen 0 oder mindestens 42 m
#   S6  Knotenabstand entlang einer Straße mindestens 42 m             S10 Parallelstraßen mindestens 36 m auseinander (Ausnahme: Gasse neben der Meile, A9)
#   S11 Einbahn: jeder Knoten von jedem erreichbar (gerichtet)         S17 Netz zusammenhängend, jedes Viertel mit Nebenstraßen hat mindestens zwei Anschlüsse
#   S22 Kreuzungen eben (höchstens 4 % im Umkreis 9 m)                 K5  Blockgrößen je Viertel im Zielbereich (aus dem Bauzettel), Restflächen unter 0,1 ha
# Regeln gelten für Knoten und Straßen, an denen eine NEUE Straße (nicht in der Lage) beteiligt ist; das Hauptnetz der Lage ist abgenommen und wird nur gemeldet.
# Aufruf: python3 tools/karte3/pruef_netz.py [ordner]   → „Netz Karte 3: in Ordnung“ oder „… FEHLER“ (Rückgabewert 1)
import os, sys, json, math
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
ORDNER = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3'
K = json.load(open(os.path.join(ORDNER, 'karte.json'))); LG = json.load(open(os.path.join(ORDNER, 'lage.json')))
Z = np.load(os.path.join(ORDNER, 'hoehe.npy')); M = K['massstab_m']; N = K['w']; G = N * M
T = np.zeros(N * N, np.uint8); i = 0
for k in range(0, len(K['t']), 2): T[i:i + K['t'][k + 1]] = K['t'][k]; i += K['t'][k + 1]
T = T.reshape(N, N)
HAUPT = {s['n'] for s in LG['hauptstrassen']}
FAHR = ('schnell', 'haupt', 'sammel', 'wohn', 'gasse')
ST = [s for s in K['strassen'] if s['kl'] in FAHR]
NEU = [s['n'] not in HAUPT for s in ST]
PL = [Path(p['p']) for p in K.get('plaetze', [])]
VP = {v['n']: Path(v['p']) for v in LG['viertel']}
_OHNE = {v['n']: v.get('ohne', []) for v in LG['viertel']}
GV = {v: VP[v] for v in ('Kleingärten West', 'Kleingärten Ost', 'Wallanlagen', 'Volkspark', 'Brache', 'Feldrand')}
def im_viertel(v, q): return VP[v].contains_point(q) and not any(VP[o].contains_point(q) for o in _OHNE[v])
fehl = []; zeilen = []
def melde(ok, text):
    zeilen.append(('ok    ' if ok else 'FEHLER') + ' ' + text)
    if not ok: fehl.append(text)

# ---------- Graph: Knoten an Enden und Schnittpunkten (Toleranz 2,5 m), zusammengefasst bis 4 m ----------
def seg(s): return [(a, b) for a, b in zip(s['p'], s['p'][1:]) if math.dist(a, b) > 1e-6]
def fuss(pt, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy; t = max(0, min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / l2)); q = (a[0] + t * dx, a[1] + t * dy); return q, math.dist(pt, q), t
LEN = [[math.dist(a, b) for a, b in seg(s)] for s in ST]
def bogen(k, j, t): return sum(LEN[k][:j]) + t * LEN[k][j]
PUNKTE = []                                   # (x, y, strasse, bogenlänge)
for k, s in enumerate(ST):
    for e, sl in ((s['p'][0], 0.0), (s['p'][-1], sum(LEN[k]))): PUNKTE.append((e[0], e[1], k, sl))
    for k2, s2 in enumerate(ST):
        if k2 == k: continue
        for e in (s['p'][0], s['p'][-1]):                   # Ende von s auf s2 (Einmündung): nur das nächste Segment (bei kurzen Segmenten eines Bogens liegen mehrere in Reichweite)
            d, q, j2, t = min((fuss(e, a2, b2)[1], fuss(e, a2, b2)[0], j2, fuss(e, a2, b2)[2]) for j2, (a2, b2) in enumerate(seg(s2)))
            if d <= 2.5: PUNKTE.append((q[0], q[1], k2, bogen(k2, j2, t)))
        if k2 < k: continue
        for j, (a, b) in enumerate(seg(s)):                 # echte Schnittpunkte
            for j2, (c, d_) in enumerate(seg(s2)):
                r = (b[0] - a[0], b[1] - a[1]); q_ = (d_[0] - c[0], d_[1] - c[1]); den = r[0] * q_[1] - r[1] * q_[0]
                if abs(den) < 1e-9: continue
                t = ((c[0] - a[0]) * q_[1] - (c[1] - a[1]) * q_[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
                if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6:
                    x, y = a[0] + t * r[0], a[1] + t * r[1]; PUNKTE += [(x, y, k, bogen(k, j, t)), (x, y, k2, bogen(k2, j2, u))]
KN = []; KN_ID = []
for x, y, k, sl in PUNKTE:
    for n, (kx, ky) in enumerate(KN):
        if math.hypot(kx - x, ky - y) <= 4.0: KN_ID.append(n); break
    else: KN.append((x, y)); KN_ID.append(len(KN) - 1)
AUF = {}                                       # Straße -> [(bogenlänge, knoten)]
for (x, y, k, sl), n in zip(PUNKTE, KN_ID): AUF.setdefault(k, []).append((sl, n))
KANTEN = []                                    # (a, b, straße, länge, richtung: 0 beide, 1 vorwärts, -1 rückwärts)
for k, lst in AUF.items():
    lst = sorted(set(lst)); uniq = []
    for sl, n in lst:
        if uniq and uniq[-1][1] == n: continue
        uniq.append((sl, n))
    for (s0, a), (s1, b) in zip(uniq, uniq[1:]):
        if a != b and s1 - s0 > .5: KANTEN.append((a, b, k, s1 - s0, int(ST[k].get('einbahn', 0)), s0, s1))
ARME = {}
BOG = {}                                       # (knoten, nachbar, straße) -> (bogenlänge hier, bogenlänge dort) – auch für geschlossene Ringe eindeutig
for a, b, k, l, r, s0, s1 in KANTEN: ARME.setdefault(a, []).append((b, k)); ARME.setdefault(b, []).append((a, k)); BOG[(a, b, k)] = (s0, s1); BOG[(b, a, k)] = (s1, s0)
def richtung(n, k, nach):
    """Richtung des Arms von Knoten n entlang Straße k, 8 m weit (aus der Linie, nicht aus dem Nachbarknoten)."""
    x, y = KN[n]; sl, so = BOG[(n, nach, k)]; w8 = 1.5 if ST[k].get('kreisel') else 8; ziel = sl + min(w8, (so - sl) / 2) if so > sl else sl - min(w8, (sl - so) / 2)
    px, py = punkt(k, ziel); return math.atan2(py - y, px - x)
def bogen_von(k, n):
    x, y = KN[n]; return min(((d, bogen(k, j, t)) for j, (a, b) in enumerate(seg(ST[k])) for q, d, t in [fuss((x, y), a, b)]))[1]
def punkt(k, sl):
    acc = 0.0
    for (a, b), l in zip(seg(ST[k]), LEN[k]):
        if acc + l >= sl: t = (sl - acc) / l; return a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])
        acc += l
    return ST[k]['p'][-1]
def neu_am(n): return any(NEU[k] for _, k in ARME.get(n, []))
def winkel(a, b): d = abs((a - b + math.pi) % (2 * math.pi) - math.pi); return math.degrees(d)

# S1 Enden
s1 = 0; wende = 0; s1_ort = []; WK = K.get('wendekreise', [])
for k, s in enumerate(ST):
    wl = s.get('wende', []); wl = [0, 1] if wl == 1 else wl                      # Wendestelle je Ende (0 Anfang, 1 Ende der Linie)
    for ie, e in enumerate((s['p'][0], s['p'][-1])):
        n = next((n for n, (kx, ky) in enumerate(KN) if math.hypot(kx - e[0], ky - e[1]) <= 4.0), None)
        if n is not None and len(ARME.get(n, [])) >= 2: continue
        if min(e[0], e[1], G - e[0], G - e[1]) <= 4 and not NEU[k]: continue      # Kartenrand: Ausfahrt nur für Hauptstraßen der Lage (Meile, Hafenstraße …)
        if not NEU[k] and any(p.contains_point(e, radius=6) or p.contains_point(e, radius=-6) for p in PL): continue   # Markt nur für Fußgänger (19:23): neue Straßen brauchen davor einen Wendekreis
        if ie in wl and any(math.hypot(w_['x'] - e[0], w_['y'] - e[1]) <= 2 * w_['r'] + w_['sw'] + 5 and w_['strasse'] == s['n'] for w_ in WK): wende += 1; continue   # Wendestelle mit gebautem Wendekreis (am Ende oder kurz davor, wo das Ende an Wasser, Markt oder Rand stößt)
        if NEU[k]: s1 += 1; s1_ort.append('%s (%.0f, %.0f)%s' % (s['n'], e[0], e[1], ' Wendestelle ohne Wendekreis' if ie in wl else ''))
melde(s1 == 0, 'S1 neue Straßen, die im Nichts enden (auch am Kartenrand, auch Wendestelle ohne Wendekreis): %d%s · Wendestellen mit Wendekreis: %d' % (s1, (' – ' + '; '.join(s1_ort[:4])) if s1_ort else '', wende))
# Wendekreis darf nicht an einer anderen Fahrstraße liegen (Meldung 23:15: Sackgasse mit Wendekreis direkt an der Feldstraße – sie hätte einmünden müssen)
wk_nah = []
for w_ in WK:
    for k, x_ in enumerate(ST):
        if x_['n'] == w_['strasse']: continue
        dmin = min(fuss((w_['x'], w_['y']), a_, b_)[1] for a_, b_ in seg(x_))
        if dmin < w_['r'] + w_['sw'] + x_['w'] / 2 + x_['sw'] + 3: wk_nah.append('%s an %s (%.0f m)' % (w_['strasse'], x_['n'], dmin)); break
melde(not wk_nah, 'Wendekreise an einer anderen Straße: %d%s' % (len(wk_nah), (' – ' + '; '.join(wk_nah[:4])) if wk_nah else ''))
# Wege, die mitten im Grün enden (Meldung 00:00, Bild 4: Wallweg endete an beiden Seiten im Nichts) – ein Weg endet an Straße, Weg, Platz oder Kartenrand
WEGE = [x for x in K['strassen'] if x['kl'] == 'weg']; ALLE_L = [x for x in K['strassen']]
weg_frei = []
for z in WEGE:
    for ie_, e in enumerate((z['p'][0], z['p'][-1])):
        if ie_ in z.get('zaun', []): continue                              # endet am Zaun zu Bahndamm oder Schnellstraße (Kleingartenanlage)
        if min(e[0], e[1], G - e[0], G - e[1]) <= 4: continue
        if any(p.contains_point(e, radius=6) or p.contains_point(e, radius=-6) for p in PL): continue
        if any(o is not z and min(fuss(e, a_, b_)[1] for a_, b_ in seg(o)) <= 2.5 for o in ALLE_L if len(seg(o))): continue
        if any(math.hypot(w_['x'] - e[0], w_['y'] - e[1]) <= w_['r'] + w_['sw'] + 1 for w_ in WK): continue     # am Wendekreis
        weg_frei.append('%s (%.0f, %.0f)' % (z['n'], e[0], e[1]))
melde(not weg_frei, 'Wege, die im Grün enden (außer am Zaun zu Damm/Schnellstraße: %d): %d%s' % (sum(len(z.get('zaun', [])) for z in WEGE), len(weg_frei), (' – ' + '; '.join(weg_frei[:5])) if weg_frei else ''))
# S2 Schnellstraße nur an Hauptstraßen
s2 = []
for n, arme in ARME.items():
    kls = {ST[k]['kl'] for _, k in arme}
    if 'schnell' in kls and any(NEU[k] for _, k in arme): s2.append('(%.0f, %.0f) %s' % (*KN[n], ', '.join(sorted({ST[k]['n'] for _, k in arme if NEU[k]}))))
melde(not s2, 'S2 neue Straßen an der Schnellstraße: %d%s' % (len(s2), (' – ' + '; '.join(s2[:4])) if s2 else ''))
# Markt nur für Fußgänger (Entscheidung 20:52, Variante A): Fußgängerzonen verbinden den Markt mit einer Fahrstraße; kein Wendekreis am Markt
FZ = [x for x in K['strassen'] if x['kl'] == 'fuss']; fz_fehl = []
for z in FZ:
    am_platz = any(p.contains_point(e, radius=6) or p.contains_point(e, radius=-6) for e in (z['p'][0], z['p'][-1]) for p in PL)
    am_netz = any(any(fuss(e, a_, b_)[1] <= 2.5 for k_, x_ in enumerate(ST) for a_, b_ in seg(x_)) for e in (z['p'][0], z['p'][-1]))
    if not (am_platz and am_netz): fz_fehl.append(z['n'])
wk_markt = [w_['strasse'] for w_ in K.get('wendekreise', []) for p in PL if p.contains_point((w_['x'], w_['y']), radius=-2 * (w_['r'] + w_['sw'] + 3)) or p.contains_point((w_['x'], w_['y']), radius=2 * (w_['r'] + w_['sw'] + 3))]
melde(len(FZ) > 0 and not fz_fehl and not wk_markt, 'Markt für Fußgänger: %d Fußgängerzonen, ohne Verbindung %d%s, Wendekreise am Markt %d' % (len(FZ), len(fz_fehl), (' – ' + '; '.join(fz_fehl[:4])) if fz_fehl else '', len(wk_markt)))
# S3, S4
s3 = s4 = 0; s3_ort = []; s3_ausn = []
for n, arme in ARME.items():
    if len(arme) < 3: continue                                     # alle Knoten, auch die des Hauptnetzes (seit Lieferung 0; vorher nur Knoten mit neuen Straßen – Lücke wie F41)
    if any(math.dist(KN[n], q_) < 6 for q_ in LG.get('ausnahmen_s3', [])): s3_ausn.append(n); continue
    if len(arme) > 4: s4 += 1; zeilen.append('       S4 bei (%.0f, %.0f): %d Arme – %s' % (*KN[n], len(arme), ', '.join(sorted({ST[k]['n'] for _, k in arme})))); continue
    w = [richtung(n, k, b) for b, k in arme]; paare = [(i, j) for i in range(len(w)) for j in range(i + 1, len(w)) if winkel(w[i], w[j]) > 160]
    if len(arme) == 3:
        if not paare: s3 += 1; s3_ort.append('(%.0f, %.0f) Y %s' % (*KN[n], ', '.join(sorted({ST[k]['n'] for _, k in arme})))); continue
        i, j = paare[0]; r = [x for x in range(3) if x not in (i, j)][0]; a = winkel(w[r], w[i])
        if not 75 <= a <= 105: s3 += 1; s3_ort.append('(%.0f, %.0f) %.0f° %s' % (*KN[n], a, ', '.join(sorted({ST[k]['n'] for _, k in arme}))))
    else:
        if len(paare) < 2: s3 += 1; s3_ort.append('(%.0f, %.0f) 4 Arme ohne zwei Linien' % KN[n]); continue
        a = winkel(w[paare[0][0]], w[paare[1][0]]); a = min(a, 180 - a) if a > 90 else a
        if not 75 <= max(a, 180 - a) <= 105 and not 75 <= a <= 105: s3 += 1; s3_ort.append('(%.0f, %.0f) %.0f°' % (*KN[n], a))
melde(s3 == 0, 'S3 Winkel am Knoten außerhalb 75–105° (alle Knoten; gemeldete Ausnahmen: %d): %d%s' % (len(s3_ausn), s3, (' – ' + '; '.join(s3_ort[:4])) if s3_ort else ''))
melde(s4 == 0, 'S4 Knoten mit mehr als vier Armen: %d' % s4)
# S5, S6 entlang jeder Straße
s5 = s6 = 0; s6_min = 1e9; s56_ort = []
for k, lst in AUF.items():
    lst = sorted({(round(sl, 1), n) for sl, n in lst}); knoten = []
    for sl, n in lst:
        if knoten and knoten[-1][1] == n: continue
        knoten.append((sl, n))
    innen = [(sl, n) for sl, n in knoten if len(ARME.get(n, [])) >= 3]
    for (s0, a), (s1_, b) in zip(innen, innen[1:]):
        if not (NEU[k] or neu_am(a) or neu_am(b)): continue
        d = s1_ - s0; kl_ = ST[k]['kl']
        # S6/S6b (strassenbau.md): Kreuzungen (4 Arme) an Haupt-/Schnellstraße ≥ 72 m, an Sammelstraße ≥ 54 m; Einmündungen an Haupt-/Sammelstraße ≥ 48 m; sonst ≥ 42 m; Altstadt ≥ 36 m
        alt = im_viertel('Altstadt', KN[a]) or im_viertel('Altstadt', KN[b])
        if alt: grenze = 30                                                     # Altstadt: kleinere Abstände erlaubt (Entscheidung 14.11., 19:23: 10 Felder; S5 und S10 dort ebenso)
        elif len(ARME[a]) >= 4 and len(ARME[b]) >= 4: grenze = {'haupt': 72, 'schnell': 72, 'sammel': 54}.get(kl_, 42)
        else: grenze = 48 if kl_ in ('haupt', 'sammel', 'schnell') else 42
        if d < grenze: s6 += 1; s6_min = min(s6_min, d); s56_ort.append('%s %.0f m (mind. %d)' % (ST[k]['n'], d, grenze))
        # S5: zwei Einmündungen (3 Arme) auf verschiedenen Seiten näher als 42 m
        if len(ARME[a]) == 3 and len(ARME[b]) == 3 and d < (30 if alt else 42):
            def seite(n):
                x, y = KN[n]; o = [(bb, kk) for bb, kk in ARME[n] if kk != k]
                if not o: return 0
                ww = richtung(n, o[0][1], o[0][0]); wl = richtung(n, k, b if n == a else a)
                return 1 if math.sin(ww - wl) > 0 else -1
            if seite(a) * seite(b) < 0: s5 += 1
melde(s5 == 0, 'S5 versetzte Einmündungen gegenüber unter 42 m (Altstadt 30 m): %d' % s5)
melde(s6 == 0, 'S6 Knotenabstand nach Klasse (Altstadt 30, sonst 42/48/54/72 m): %d%s' % (s6, (' (%s)' % '; '.join(s56_ort[:5])) if s6 else ''))
# S16 Kurvenradius neuer Fahrstraßen (≥ 18 m, 10 % Toleranz für die Rundung auf 0,1 m): Umkreis durch drei Punkte je 6 m auseinander, entlang der Linie alle 1 m
s16 = []
for k, s in enumerate(ST):
    if not NEU[k] or s['kl'] in ('schnell', 'haupt'): continue
    gesamt = sum(LEN[k]); zu = math.dist(s['p'][0], s['p'][-1]) < 1e-6; schlimm = None
    for f in np.arange(0 if zu else 9, gesamt - (0 if zu else 9), 1.0):
        a_, b_, c_ = punkt(k, (f - 9) % gesamt), punkt(k, f), punkt(k, (f + 9) % gesamt)
        A = math.dist(b_, c_); B = math.dist(a_, c_); C = math.dist(a_, b_); fl2 = abs((b_[0] - a_[0]) * (c_[1] - a_[1]) - (b_[1] - a_[1]) * (c_[0] - a_[0]))
        if fl2 < 1e-6: continue
        r = A * B * C / (2 * fl2)
        if r < 18 * .9 and (schlimm is None or r < schlimm[0]): schlimm = (r, b_)
    if schlimm: s16.append('%s (%.0f, %.0f) r %.0f m' % (s['n'], schlimm[1][0], schlimm[1][1], schlimm[0]))
melde(not s16, 'S16 neue Straßen mit Kurvenradius unter 18 m: %d%s' % (len(s16), (' – ' + '; '.join(s16[:4])) if s16 else ''))
# Keine Autos in Kleingärten, Wall, Park, Brache, Feldrand (Bauzettel Schritt 3); erlaubt: die Torstraßen der Lage und bis 12 m am Rand
FESTE = {f['n'] for f in LG.get('feste_strassen', [])}
gr = []
for k, s in enumerate(ST):
    if not NEU[k] or s['n'] in FESTE or ', Anschluss' in s['n']: continue     # Torstraßen der Lage, Anschlüsse der Platte (Bauzettel P5/P6)
    lang = 0.0
    for a_, b_ in seg(s):
        l = math.dist(a_, b_)
        for f in np.arange(.75, l, 1.5):
            q = (a_[0] + (b_[0] - a_[0]) * f / l, a_[1] + (b_[1] - a_[1]) * f / l)
            if any(im_viertel(v, q) for v in GV): lang += 1.5
    if lang > 12: gr.append('%s %.0f m' % (s['n'], lang))
melde(not gr, 'Fahrstraßen durch Grün ohne Autos (Kleingärten, Wall, Park, Brache, Feld): %d%s' % (len(gr), (' – ' + '; '.join(gr[:4])) if gr else ''))
# S10 Parallelstraßen
s10 = 0; s10_ort = []
SEG = [(k, a, b) for k, s in enumerate(ST) for a, b in seg(s)]
for k, s in enumerate(ST):
    if not NEU[k]: continue
    L_ = sum(LEN[k])
    for sl in np.arange(20, L_ - 20, 10):
        x, y = punkt(k, sl); x2, y2 = punkt(k, min(L_, sl + 1)); w0 = math.atan2(y2 - y, x2 - x)
        for k2, a, b in SEG:
            if k2 == k: continue
            q, d, t = fuss((x, y), a, b)
            if d >= (30 if im_viertel('Altstadt', (x, y)) else 36) or d < 1 or not (0.05 < t < 0.95): continue
            w1 = math.atan2(b[1] - a[1], b[0] - a[0]); dw = winkel(w0, w1); dw = min(dw, 180 - dw)
            if dw > 15: continue
            if s['kl'] == 'gasse' and ST[k2]['n'] == 'Meile': continue           # Ausnahme A9: Parallelgasse an der Meile
            s10 += 1; s10_ort.append('%s / %s %.0f m' % (s['n'], ST[k2]['n'], d)); break
melde(s10 == 0, 'S10 Parallelstraßen unter 36 m (Proben alle 10 m): %d%s' % (s10, (' – ' + '; '.join(sorted(set(s10_ort))[:4])) if s10_ort else ''))
# S11, S17
import collections
adj = collections.defaultdict(set); radj = collections.defaultdict(set); und = collections.defaultdict(set)
for a, b, k, l, r, s0, s1 in KANTEN:
    und[a].add(b); und[b].add(a)
    if r >= 0: adj[a].add(b); radj[b].add(a)
    if r <= 0: adj[b].add(a); radj[a].add(b)
def erreichbar(start, g):
    seen = {start}; st = [start]
    while st:
        v = st.pop()
        for w in g[v]:
            if w not in seen: seen.add(w); st.append(w)
    return seen
alle = set(und); start = max(alle, key=lambda n: len(und[n])) if alle else None
zus = erreichbar(start, und) if start is not None else set()
melde(len(zus) == len(alle), 'S17 Netz zusammenhängend: %d von %d Knoten%s' % (len(zus), len(alle), ('' if len(zus) == len(alle) else ' – getrennt: ' + '; '.join('(%.0f, %.0f) %s' % (*KN[n], ', '.join(sorted({ST[k]['n'] for _, k in ARME.get(n, [])}))) for n in list(alle - zus)[:4]))))
vor = erreichbar(start, adj); rueck = erreichbar(start, radj); stark = vor & rueck
melde(len(stark) == len(zus), 'S11 Einbahnstraßen: %d von %d Knoten in beide Richtungen erreichbar%s' % (len(stark), len(zus), ('' if len(stark) == len(zus) else ' – nicht: ' + '; '.join('(%.0f, %.0f) %s' % (*KN[n], ', '.join(sorted({ST[k]['n'] for _, k in ARME.get(n, [])}))) for n in list(zus - stark)[:4]))))
# S11b Wendefalle (zweiter Prüfer, Runde 3): Wer über eine Kante an einen Knoten fährt, muss ihn über eine ANDERE Kante wieder verlassen können
# (ausgenommen echte Enden mit Wendekreis oder am Kartenrand); S11 allein merkt das nicht, weil der Graph das Wenden am Knoten erlaubt.
aus_k = collections.defaultdict(list); ein_k = collections.defaultdict(list)
for idx_, (a, b, k, l, r, s0, s1) in enumerate(KANTEN):
    if r >= 0: aus_k[a].append(idx_); ein_k[b].append(idx_)
    if r <= 0: aus_k[b].append(idx_); ein_k[a].append(idx_)
falle = []
for n in alle:
    if len(ARME.get(n, [])) < 2: continue                                 # Ende (Wendekreis, Kartenrand): S1
    for e_ in ein_k[n]:
        if not any(o_ != e_ for o_ in aus_k[n]):
            falle.append('(%.0f, %.0f) %s' % (*KN[n], ', '.join(sorted({ST[k]['n'] for _, k in ARME.get(n, [])})))); break
melde(not falle, 'S11b Knoten, an denen man nur wenden kann (Einbahn): %d%s' % (len(falle), (' – ' + '; '.join(falle[:4])) if falle else ''))
# Anschlüsse je Viertel: Knoten, an denen eine neue Straße auf eine Hauptstraße trifft
VP = {v['n']: Path(v['p']) for v in LG['viertel']}; ansch = collections.Counter()
for n, arme in ARME.items():
    ks = {kk for _, kk in arme}
    if any(NEU[kk] for kk in ks) and any(not NEU[kk] for kk in ks):
        for vn, p in VP.items():
            if p.contains_point(KN[n], radius=-25) or p.contains_point(KN[n], radius=25): ansch[vn] += 1
mit_neu = {ST[k].get('viertel') for k in range(len(ST)) if NEU[k] and ST[k].get('viertel') in VP}
wenig = [vn for vn in mit_neu if ansch[vn] < 2]
melde(not wenig, 'S17 Viertel mit Nebenstraßen und weniger als zwei Anschlüssen ans Hauptnetz: %s' % (', '.join(wenig) or 'keins'))
# S22 Kreuzungen eben
# Gefälle nur zwischen Straßenfeldern messen: der Sprung an einer Kaimauer neben dem Gehweg ist kein Gefälle der Kreuzung (sonst 67 % am Becken)
strasse_ = np.isin(T, (1, 2)); hang = np.zeros(Z.shape)
for ax in (0, 1):
    d_ = np.abs(np.diff(Z, axis=ax)) / M * 100; beide = strasse_[(slice(1, None),) * 1 + (slice(None),) if ax == 0 else (slice(None), slice(1, None))] & strasse_[(slice(None, -1), slice(None)) if ax == 0 else (slice(None), slice(None, -1))]
    d_ = np.where(beide, d_, 0)
    if ax == 0: hang[1:, :] = np.maximum(hang[1:, :], d_); hang[:-1, :] = np.maximum(hang[:-1, :], d_)
    else: hang[:, 1:] = np.maximum(hang[:, 1:], d_); hang[:, :-1] = np.maximum(hang[:, :-1], d_)
s22 = 0; s22_max = 0.0
strasse = np.isin(T, (1, 2))
for n in ARME:
    if len(ARME[n]) < 3 or not neu_am(n): continue
    x, y = KN[n]; i0, j0 = int(x / M), int(y / M); sl = np.s_[max(j0 - 3, 0):j0 + 4, max(i0 - 3, 0):i0 + 4]
    h = float(np.max(np.where(strasse[sl], hang[sl], 0))); s22_max = max(s22_max, h)
    if h > 4.0: s22 += 1; zeilen.append('       S22 bei (%.0f, %.0f): %.1f %% – %s' % (x, y, h, ', '.join(sorted({ST[k]['n'] for _, k in ARME[n]}))))
melde(s22 == 0, 'S22 Kreuzungen steiler als 4 %%: %d (steilste %.1f %%)' % (s22, s22_max))
# K5 Blockgrößen (Zielbereiche aus dem Bauzettel, Fläche je Block in ha) und Restflächen
# Altstadt: Bauzettel „Abstand 40–70 m“ → Blöcke etwa 0,06–0,5 ha; möglich, seit Knoten in der Altstadt 30 m auseinander liegen dürfen (Entscheidung 14.11., 19:23).
sys.path.insert(0, os.path.join(ROOT, 'tools', 'karte3')); import netz as _NETZ
ZIEL = _NETZ.ZIEL                                                       # eine Tabelle für Generator und Prüfer (netz.py)
cx = (np.arange(N) + .5) * M; X, Y = np.meshgrid(cx, cx); PTS = np.c_[X.ravel(), Y.ravel()]
rest = 0; k5 = []; gross = []
SONDER = K.get('sonderflaechen', []); SMASKE = np.zeros((N, N), bool)          # Sonderflächen sind keine gewöhnlichen Blöcke: aus K5/K5b heraus, eigene Prüfung K5c
SONDER = [sf for sf in SONDER if 'grund' in sf]      # alte Karten: Vorschläge ohne Grundstück zählen nicht
for sf in SONDER: SMASKE |= _NETZ.sonder_maske(sf, X, Y, np.ones((N, N), bool))      # Grundstück bis an Gehweg und Platz (Auftrag 16.11., 01:56)
for vn, (lo, hi) in ZIEL.items():
    vm = VP[vn].contains_points(PTS).reshape(N, N)
    for o in next(v for v in LG['viertel'] if v['n'] == vn).get('ohne', []): vm &= ~VP[o].contains_points(PTS).reshape(N, N)
    for _p in K.get('plaetze', []): vm &= ~Path(_p['p']).contains_points(PTS).reshape(N, N)      # Plätze sind keine Blöcke
    lab, n = ndi.label(vm & (T == 8) & ~SMASKE); fl = np.bincount(lab.ravel())[1:] * M * M / 1e4
    rest += int((fl < .1).sum()); fl = fl[fl >= .1]
    if not len(fl): k5.append('%s: keine Blöcke' % vn); continue
    med = float(np.median(fl)); aus = float(((fl < lo) | (fl > hi)).mean())
    ok = lo <= med <= hi and aus <= .25
    zeilen.append('       %-28s %3d Blöcke, Median %.2f ha (Ziel %.2f–%.2f), außerhalb %.0f %%' % (vn, len(fl), med, lo, hi, aus * 100))
    for kk in np.nonzero(np.bincount(lab.ravel())[1:] * M * M / 1e4 > 2 * hi)[0]:
        jj, ii = np.nonzero(lab == kk + 1); gross.append('%s %.1f ha bei (%.0f, %.0f)' % (vn, len(jj) * M * M / 1e4, ii.mean() * M, jj.mean() * M))
    if not ok: k5.append(vn); zeilen.append('         zu klein %d, zu groß %d (größte %.2f ha)' % ((fl < lo).sum(), (fl > hi).sum(), fl.max()))
melde(not k5, 'K5 Blockgrößen im Zielbereich (Median im Bereich, höchstens 25 %% außerhalb)%s' % ((': nicht bei ' + ', '.join(k5)) if k5 else ''))
melde(rest == 0, 'K5 Restflächen unter 0,1 ha als Bauland: %d' % rest)
# K5b Großblöcke: über das Doppelte der Obergrenze (Hinweis des zweiten Prüfers 18:55). Seit Lieferung A (15.11.) werden Sonderflächen nicht mehr aus Resten ausgewiesen:
# jeder Großblock außerhalb der festen Sonderflächen ist ein Befund.
melde(not gross, 'K5b Großblöcke über 2 × Obergrenze außerhalb der Sonderflächen: %d%s' % (len(gross), (' – ' + '; '.join(gross)) if gross else ''))
# K5c Sonderflächen (Lage, sonderflaechen): alle aus der Lage da; Grundstück unzerteilt und fast ganz Bauland (Bögen der Ringstraße nehmen die Ecken, bis 5 %);
# keine Fahrbahn und kein Gehweg darin; Fläche im Bereich nach Vorbild (netz.SONDER_FLAECHE); jede neue Seite als Straße mit Kennung „sonder“ vorhanden.
k5c = []; LS = [sf['n'] for sf in LG.get('sonderflaechen', [])]
if sorted(LS) != sorted(sf['n'] for sf in SONDER): k5c.append('Lage %s, Karte %s' % (LS, [sf['n'] for sf in SONDER]))
for sf in SONDER:
    gx0, gy0, gx1, gy1 = sf['grund']; r = (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1); b = _NETZ.sonder_maske(sf, X, Y, T == 8)
    _, nb = ndi.label(b)
    ecke = np.zeros_like(r)
    for ex, ey in ((gx0, gy0), (gx1, gy0), (gx0, gy1), (gx1, gy1)): ecke |= np.hypot(X - ex, Y - ey) < 20      # Ecken: dort nehmen die Bögen der Ringstraße gewollt ein paar Felder
    innen = ndi.binary_erosion(r) & ~ecke; str_in = int((innen & np.isin(T, (1, 2))).sum())       # nur die äußerste Reihe (Gehwegkante) ausgenommen – vorher 3 Reihen, blinde Stelle (zweiter Prüfer)
    ha = b.sum() * M * M / 1e4; lo, hi = _NETZ.SONDER_FLAECHE[sf['n']]; r1 = ndi.binary_erosion(r); anteil = (r1 & (T == 8)).sum() / max(r1.sum(), 1)      # Randfelder liegen genau auf der Kante des Gehwegs
    neue = [st for st in K['strassen'] if st.get('sonder') == sf['n']]
    # jede neue Seite einzeln: ihre Mitte liegt bis 2 m an einer Straße mit Kennung „sonder“ dieser Fläche (zweiter Prüfer 15.11.: vorher reichte eine Straße je Fläche)
    x0, y0, x1, y1 = sf['ring']; mitte = {'Nord': ((x0 + x1) / 2, y0), 'Ost': (x1, (y0 + y1) / 2), 'Süd': ((x0 + x1) / 2, y1), 'West': (x0, (y0 + y1) / 2)}
    S_n = _NETZ._segs(neue, True)
    fehlt = sum(1 for nm, art, _ in sf['seiten'] if art == 'neu' and _NETZ._naechst(S_n, *mitte[nm])[0] > 2.0)
    # Mittellinien aller Straßen: keine Probe im Grundstück (1 m vom Rand) – fängt auch Straßen, die innen längs am Rand liegen (blinde Stelle der Feldprüfung)
    quer = 0
    for st in K['strassen']:
        for a, c in zip(st['p'], st['p'][1:]):
            for f in np.linspace(0, 1, max(2, int(math.dist(a, c) / 1.5) + 1)):
                qx, qy = a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f
                if gx0 + 1 < qx < gx1 - 1 and gy0 + 1 < qy < gy1 - 1: quer += 1
    str_in += quer
    zeilen.append('       K5c %-22s %.2f ha (Bereich %.2g–%.2g), Bauland %.0f %%, Teile %d, Straße innen %d (Felder + Linienproben), neue Straßen %d, neue Seiten ohne Straße %d' % (sf['n'], ha, lo, hi, anteil * 100, nb, str_in, len(neue), fehlt))
    if not (lo <= ha <= hi) or anteil < .95 or nb != 1 or str_in or fehlt: k5c.append(sf['n'])
melde(not k5c and SONDER, 'K5c Sonderflächen unzerteilt, Bauland, Fläche nach Vorbild, Straßen da: %d von %d%s' % (sum(1 for sf in SONDER if sf['n'] not in k5c), len(LS), (' – Befund: ' + ', '.join(k5c)) if k5c else ''))
print('Netz: %d Straßen (%d neu), %d Knoten, %d Kanten' % (len(ST), sum(NEU), len(KN), len(KANTEN)))
print('\n'.join(zeilen))
print('Netz Karte 3: in Ordnung' if not fehl else 'Netz Karte 3: %d FEHLER' % len(fehl))
sys.exit(1 if fehl else 0)
