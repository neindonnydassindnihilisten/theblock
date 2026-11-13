#!/usr/bin/env python3
# THE BLOCK – Suchlauf „Was versteckt sich noch?“ (Auftrag 13.11.2026, 14:42). Liest nur Karte und Spurnetz, rechnet Höhe und Bodenart wie die Welt.
# Jede Prüfung fragt: Passt, was die Karte weiß, zu dem, was die Welt daraus zeichnet? Ausgabe: je Prüfung Zahl der Stellen und die schlimmsten Felder.
# Aufruf: python3 tools/pruef_welt_karte.py [ordner der karte]      (Standard art/karte2)      Rückgabewert 0 – das ist ein Bericht, kein Tor.
import json, sys, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import numpy as np, welt_boden as WB
from scipy import ndimage as ndi
ORD = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2'
B = json.load(open(ORD + '/block.json')); SN = json.load(open(ORD + '/spurnetz.json')); M = float(B['massstab']); W, H = B['w'], B['h']
GEL = B['gelaende']; GW, GH, GR = GEL['w'], GEL['h'], GEL['raster']; Z = np.array(GEL['z'], np.float32).reshape(GH, GW) / 10.0
# Höhe der WELT (seit „Boden formen“, 13.11.): aus der gebauten Spieldatei, mit Brückenplatte wie bodenY im Motor (tools/welt_lesen.py).
# WELT=<spieldatei> wählt die Datei; ohne Angabe dist/der-block-rohbau.html. KARTE_ROH=1 misst stattdessen das rohe Gelände der Karte (Vergleich).
if not os.environ.get('KARTE_ROH'):
    sys.path.insert(0, os.path.join(ROOT, 'tools')); import welt_lesen as _WL
    _WELT = _WL.Welt(_WL.laden(os.environ.get('WELT') or 'dist/der-block-rohbau.html')); print('Höhe aus', os.environ.get('WELT') or 'dist/der-block-rohbau.html', '(Boden der Welt, mit Brückenplatten)')
    def hoehe(x, z): return float(_WELT.boden(np.array([x]), np.array([z]))[0][0])
else:
    def hoehe(x, z):          # x, z in Metern – wie tools/welt_bau.py
        u = min(max((x / M - GR / 2) / GR, 0), GW - 1.000001); v = min(max((z / M - GR / 2) / GR, 0), GH - 1.000001)
        i, j = int(u), int(v); a, b = u - i, v - j; h00, h10, h01, h11 = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]
        return float(h00 + a * (h10 - h00) + b * (h11 - h10) if a >= b else h00 + b * (h01 - h00) + a * (h11 - h01))

hf = lambda fx, fy: hoehe(fx * M, fy * M)
T = WB._feldtypen(B); RGB, A2, ST, R, G = WB.bauen(B, {}); S = WB.S
def art(fx, fy):          # Bodenart aus der feinen Bodenkarte (ohne Brücken-Sonderfall): 1 Fahrbahn, 2 Gehweg, sonst Feldart
    i = min(max(int(fx * S), 0), W * S - 1); j = min(max(int(fy * S), 0), H * S - 1)
    if A2[j, i] == 4: return 4
    return 1 if R[j, i] > 0 else 2 if G[j, i] > 0 else int(A2[j, i])
ERG = []
def zeile(nr, was, n, von, bsp, einheit='Stellen'):
    ERG.append(dict(nr=nr, was=was, n=n, von=von, bsp=bsp)); print('%-4s %-78s %5d von %-6d %s   %s' % (nr, was, n, von, einheit, ' · '.join(bsp[:4])))

# P1 Wasser (neu gefasst 13.11., Karte V1 Stück 1): Die Welt zeichnet je Gewässer einen waagerechten Spiegel (D.spiegel) über dem Grund.
#    Gemessen: Wasserfelder ohne Spiegel · Gewässer mit mehr als 5 cm Höhenunterschied im Spiegel · Grund nicht mindestens 0,3 m unter dem Spiegel
#    · Landfelder neben dem Wasser, deren Boden unter dem Spiegel liegt (trockene Senke, die kein Wasser zeigt).
#    Früher maß P1 die Laufhöhe und zählte dabei Brückenplatten über dem Wasser mit („7,7 m schief“ war die Platte, nicht das Wasser; 13.11., 20:55).
lab, n = ndi.label(T == 4); schief = []
if os.environ.get('KARTE_ROH'):
    zeile('P1', 'Wasser: nur in der gebauten Welt messbar (KARTE_ROH)', 0, n, [])
else:
    SP = np.full((H, W), np.nan, np.float32); R4 = _WELT.D.get('spiegel', [])
    for k in range(0, len(R4), 4): SP[R4[k + 1], R4[k + 2]:R4[k + 3] + 1] = R4[k] / 10
    ohne = int(((T == 4) & np.isnan(SP)).sum()); jj, ii = np.nonzero(T == 4)
    grund = _WELT.hoehe((ii + .5) * M, (jj + .5) * M); flach = int((grund > SP[jj, ii] - .3).sum())
    for k in range(1, n + 1):
        m = lab == k; v = SP[m]; v = v[~np.isnan(v)]
        if m.sum() >= 20 and len(v) and v.max() - v.min() > .05: ys, xs = np.nonzero(m); schief.append((float(v.max() - v.min()), int(m.sum()), int(xs.mean()), int(ys.mean())))
    WS = ~np.isnan(SP); nah = ndi.binary_dilation(WS) & ~WS;     # Wasser = Felder mit Spiegel (seit 22:38 auch Brückenfelder über Wasser)
    lv = np.where(np.isnan(SP), -np.inf, SP); lvn = ndi.maximum_filter(lv, size=3)
    jj, ii = np.nonzero(nah); g2 = _WELT.hoehe((ii + .5) * M, (jj + .5) * M); senke = [(round(float(lvn[j, i] - g), 2), int(i), int(j)) for g, j, i in zip(g2, jj, ii) if g < lvn[j, i] - .05]
    senke.sort(reverse=True)
    zeile('P1', 'Wasser: Gewässer mit schiefem Spiegel (über 5 cm)', len(schief), n, ['%.2f m auf %d Feldern um %d,%d' % s_ for s_ in schief])
    zeile('P1b', 'Wasserfelder ohne Spiegel · Grund weniger als 0,3 m unter dem Spiegel', ohne + flach, int((T == 4).sum()), ['ohne Spiegel %d' % ohne, 'Grund zu hoch %d' % flach], 'Felder')
    zeile('P1c', 'Landfelder am Wasser, deren Boden unter dem Spiegel liegt (trockene Senke)', len(senke), len(jj), ['%.2f m bei %d,%d' % s_ for s_ in senke], 'Felder')
    # P1d (13.11., 22:10, gemeldet: Uferboden quer über der Fahrbahn am Ende der Kanalbrücke): Bildpunkte, die als Wasser/Ufer gezeichnet werden, aber weder Wasser
    #     haben noch unter einer Platte liegen
    import base64 as _b64, io as _io
    from PIL import Image as _Im
    _bd = _WELT.D['boden']; _a = np.array(_Im.open(_io.BytesIO(_b64.b64decode(_bd['src'].split(',', 1)[1]))))[:, :, 2]; _s = _bd['s']
    jj, ii = np.nonzero(_a == 4); fx, fy = (ii + .5) / _s, (jj + .5) / _s
    ohne_w = np.isnan(SP[np.clip(fy.astype(int), 0, H - 1), np.clip(fx.astype(int), 0, W - 1)])
    falsch = np.ones(int(ohne_w.sum()), bool)      # seit 22:38 auch unter Platten: dort gehört Wasser hin (vorher ausgenommen – so blieb der Sandstreifen unter allen Brücken unbemerkt)
    orte_ = sorted({(int(x) // 4 * 4, int(y) // 4 * 4) for x, y in zip(fx[ohne_w][falsch], fy[ohne_w][falsch])})
    zeile('P1d', 'Bildpunkte mit Wasser- oder Uferboden ohne Wasserspiegel (auch unter Brücken)', int(falsch.sum()), len(jj), ['bei %d,%d' % o for o in orte_[:6]], 'Bildpunkte')

# P2 Häuser auf Fahrbahn oder Gehweg der Linien
auf = []; 
for h in B['haus']:
    if h.get('art') in ('damm',): continue
    P = h['p']; xs = [q[0] for q in P]; ys = [q[1] for q in P]; tr = 0; n_ = 0; geh = 0
    from matplotlib.path import Path as _P
    pf = _P(P); gx = np.arange(min(xs) + .25, max(xs), .5); gy = np.arange(min(ys) + .25, max(ys), .5)
    for y in gy:
        for x in gx:
            if pf.contains_point((x, y)):
                n_ += 1; a_ = art(x, y); tr += a_ == 1; geh += a_ == 2
    if tr * .75 > 1 or geh * .75 > 4: auf.append((tr * .25 * 9, geh * .25 * 9, h.get('nr'), h.get('art'), int(np.mean(xs)), int(np.mean(ys))))
auf.sort(reverse=True); zeile('P2', 'Häuser, die auf der gezeichneten Fahrbahn (über 2 m²) oder dem Gehweg (über 9 m²) stehen', len(auf), len(B['haus']), ['%s Nr. %s bei %d,%d: %.0f m² Fahrbahn, %.0f m² Gehweg' % (a[3], a[2], a[4], a[5], a[0], a[1]) for a in auf], 'Häuser')

# P3 Spuren des Verkehrs: liegt jede Spurlinie auf der gezeichneten Fahrbahn?
neben = []; pts = 0
for was, L in (('Richtung', SN['richtungen']), ('Bogen', SN['boegen'])):
    for r in L:
        for q in r['p']:
            if not (0 <= q[0] < W and 0 <= q[1] < H): continue
            pts += 1; a_ = art(q[0], q[1])
            if a_ != 1 and int(T[int(q[1]), int(q[0])]) != 9: neben.append((was, r.get('n', ''), round(q[0]), round(q[1]), a_))
orte = sorted({(n_[2] // 6 * 6, n_[3] // 6 * 6) for n_ in neben}); zeile('P3', 'Punkte der Spurlinien (Mitte je Richtung, Bögen in Knoten) neben der gezeichneten Fahrbahn', len(neben), pts, ['%s %s %d,%d (Bodenart %d)' % n_ for n_ in neben[:: max(1, len(neben) // 4)]], 'Punkten')

# P4 Ebene Flächen: Sportplätze, Parkplätze, Markt, Stellplatz – Höhenunterschied in der Fläche
fl = [(o['n'], o['p']) for o in B['orte'] if o['n'].startswith(('Bolzplatz', 'Basketballplatz', 'Skaterplatz', 'Platz der Korbfreunde', 'Parkplatz', 'Stellplatz', 'Festplatz', 'Marktplatz', 'Spielplatz', 'Lagerplatz'))]
unb = []
for n_, P in fl:
    xs = [q[0] for q in P]; ys = [q[1] for q in P]; hh = [hf(x, y) for x in np.linspace(min(xs), max(xs), 8) for y in np.linspace(min(ys), max(ys), 8)]; sp = max(hh) - min(hh)
    lang = max(max(xs) - min(xs), max(ys) - min(ys)) * M
    if (sp > .6) if n_.startswith(('Bolz', 'Basket', 'Skater', 'Platz der', 'Spiel')) else (sp > max(.6, .085 * lang)): unb.append((sp, n_, int(np.mean(xs)), int(np.mean(ys)), lang))   # seit 23:39: Markt, Fest, Parken, Lager dürfen dem Hang folgen (bis 8 %)
unb.sort(reverse=True); zeile('P4', 'Plätze mit zu viel Höhenunterschied (Sport über 0,6 m; Markt, Fest, Parken, Lager steiler als 8,5 %)', len(unb), len(fl), ['%s bei %d,%d: %.1f m auf %.0f m' % (u[1], u[2], u[3], u[0], u[4]) for u in unb], 'Plätzen')

# P5 Eingänge: Feld vor der Tür begehbar? Stufe zwischen Fußboden des Hauses (z_m) und Boden vor der Tür?
zu = []; stufe = []; n5 = 0
WZ_FUSS = {} if os.environ.get('KARTE_ROH') else {h['nr']: h['z'] for h in _WELT.D['haus'] if h.get('nr', 0) < 100000}
for g in B['gebaeude']:
    e = g.get('eingang')
    if not e or g['art'] == 'damm': continue
    n5 += 1; vx, vy = e['x'], e['y']          # das Eingangsfeld selbst (liegt außen vor der Wand); bis 13.11. 17:20 wurde ein Feld weiter geprüft – das zählte Türen in 3 m breiten Lücken als versperrt
    if not (0 <= vx < W and 0 <= vy < H) or int(T[vy, vx]) in (4, 5): zu.append((g['nr'], g['art'], e['x'], e['y'], int(T[vy, vx]) if 0 <= vx < W and 0 <= vy < H else -1))
    d = hf(vx + .5, vy + .5) - (WZ_FUSS.get(g['nr'], g['z_m']))      # Fußboden der Welt (seit Karte V1 folgt er an Türen dem Boden davor); ohne Welt der Karte
    if abs(d) > .35: stufe.append((abs(d), d, g['nr'], g['art'], e['x'], e['y']))
stufe.sort(reverse=True)
zeile('P5a', 'Eingänge, deren Eingangsfeld ein Haus oder Wasser ist', len(zu), n5, ['%s Nr. %s bei %d,%d' % (z[1], z[0], z[2], z[3]) for z in zu], 'Eingängen')
zeile('P5b', 'Eingänge mit mehr als 0,35 m Stufe zwischen Boden vor der Tür und Fußboden der Welt', len(stufe), n5, ['%s Nr. %s bei %d,%d: %+.1f m' % (s[3], s[2], s[4], s[5], s[1]) for s in stufe], 'Eingängen')

# P6 Übergänge: Mitte auf der Fahrbahn, beide Enden auf Gehweg oder Platz (nicht Fahrbahn, Wasser, Haus)
schlecht = []
for u in B['netz']['uebergaenge']:
    ca, sa = math.cos(u['a']), math.sin(u['a']); hb = u['b'] / 2 + 1.0 / M
    m = art(u['x'], u['y']); e1 = art(u['x'] - sa * hb, u['y'] + ca * hb); e2 = art(u['x'] + sa * hb, u['y'] - ca * hb)
    if m != 1 or e1 in (1, 4, 5) or e2 in (1, 4, 5): schlecht.append((round(u['x']), round(u['y']), m, e1, e2))
zeile('P6', 'Übergänge, deren Mitte nicht auf der Fahrbahn liegt oder deren Ende auf Fahrbahn, Wasser oder Haus trifft', len(schlecht), len(B['netz']['uebergaenge']), ['%d,%d (Mitte %d, Enden %d/%d)' % s for s in schlecht], 'Übergängen')

# P7 Knoten: Höhe des Knotens in der Karte gegen den Boden der Welt
kn = [(abs(hf(k['x'], k['y']) - k['z']), hf(k['x'], k['y']) - k['z'], k['id'], round(k['x']), round(k['y'])) for k in B['netz']['knoten'] if 0 <= k['x'] < W and 0 <= k['y'] < H]
gr = sorted([k for k in kn if k[0] > .5], reverse=True); zeile('P7', 'Knoten, an denen der Boden der Welt mehr als 0,5 m von der Höhe der Karte abweicht', len(gr), len(kn), ['Knoten %d bei %d,%d: %+.1f m' % (k[2], k[3], k[4], k[1]) for k in gr], 'Knoten')

# P8 Gehweg neben der Fahrbahn: Höhenunterschied quer über Fahrbahn und Gehweg (Bordstein müsste eben anschließen) – Gehweg-Außenkante gegen Fahrbahnmitte
steil = []; n8 = 0
for e in B['vec']['edges']:
    P = e['p']
    for a, b in zip(P, P[1:]):
        l = math.dist(a, b)
        if l < .5: continue
        tx, ty = (b[0] - a[0]) / l, (b[1] - a[1]) / l; mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; o = e['w'] / 2 + e['sw'] - .1   # 30 cm innerhalb der Außenkante (genau auf der Kante endet die Brückenplatte)
        for s_ in (-1, 1):
            n8 += 1; d = hf(mx - ty * o * s_, my + tx * o * s_) - hf(mx, my)
            if abs(d) > 1.5 and int(T[min(H - 1, max(0, int(my)))][min(W - 1, max(0, int(mx)))]) != 9: steil.append((abs(d), d, e['n'] or e['kl'], round(mx), round(my)))
steil.sort(reverse=True); zeile('P8', 'Stellen, an denen der Gehwegrand mehr als 1,5 m über oder unter der Fahrbahnmitte liegt', len(steil), n8, ['%s bei %d,%d: %+.1f m' % (s[2], s[3], s[4], s[1]) for s in steil], 'Stellen')
json.dump(ERG, open(ORD + '/pruef-welt-karte.json', 'w'), ensure_ascii=False, indent=1)
