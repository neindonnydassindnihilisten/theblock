#!/usr/bin/env python3
# THE BLOCK – Stufen- und Sturzkarte der ganzen Welt (Auftrag 13.11.2026, 16:37). Fragt nicht nach einer Ursache, sondern nach der Wirkung:
# Wo kann man in der Welt einen Schritt (1,5 m) machen und dabei plötzlich steigen oder fallen, ohne dass eine Wand im Weg steht?
# Rechnet mit derselben Höhe, Brückenplatte und denselben Hindernissen wie der Motor (tools/welt_lesen.py), auf einem Raster von 1,5 m über die ganze Karte.
# Arten:  A Sturz auf befestigter Fläche (> 1 m)   B Stufe auf Straße (0,3–1 m)   F Stufe auf Hof oder Platz   C Brückenplatte endet auf der Straße
#         D Brückenrand ohne Geländer (Platte → Gelände neben der Straße)   E Hang steiler als 1 : 1,5 auf unbefestigtem Boden
#         H Kante auf/an Platz über 0,5 m   I steile Kante am Ufer auf befestigtem Boden (Raster 0,5 m) – beide Fehler, kein Sammelposten (Regel 23:39)
# Aufruf: python3 tools/pruef_sturz.py [spieldatei] [bild.png]    Standard: dist/der-block-rohbau.html. Schreibt art/karte2/pruef-sturz.json und ein Übersichtsbild.
import sys, os, json, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import numpy as np
from scipy import ndimage as ndi
import welt_lesen as WL
DATEI = sys.argv[1] if len(sys.argv) > 1 else 'dist/der-block-rohbau.html'; BILD = sys.argv[2] if len(sys.argv) > 2 else 'art/welt/pruef/sturzkarte.png'
W = WL.Welt(WL.laden(DATEI)); W.sperrraster(.5, .38); S = 1.5
# Geländer (Körper ohne Kollision, Art „gelaender“): halten den, der auf der Platte steht, wie im Motor (dort: kein Schritt mehr als 1,5 m hinab)
from PIL import Image as _I, ImageDraw as _ID
_g = _I.new('1', (int(W.WX / .5) + 1, int(W.WZ / .5) + 1), 0); _gd = _ID.Draw(_g)
for h in W.D['haus']:
    if W.ARTEN[h['a']] == 'gelaender': _gd.polygon([(q[0] / .5, q[1] / .5) for q in h['p']], fill=1, outline=1)
GEL_R = ndi.binary_dilation(np.array(_g, bool), iterations=1)
def am_gelaender(x0, z0, x1, z1):
    for f in np.linspace(0, 1, 7):
        i = int((x0 + (x1 - x0) * f) / .5); j = int((z0 + (z1 - z0) * f) / .5)
        if 0 <= j < GEL_R.shape[0] and 0 <= i < GEL_R.shape[1] and GEL_R[j, i]: return True
    return False
n = int(W.WX / S); m = int(W.WZ / S); xs = (np.arange(n) + .5) * S; zs = (np.arange(m) + .5) * S; X, Z = np.meshgrid(xs, zs)
B_, G_, DK, T_ = W.boden(X.ravel(), Z.ravel()); B_ = B_.reshape(m, n); G_ = G_.reshape(m, n); DK = DK.reshape(m, n); T_ = T_.reshape(m, n)
frei = (T_ != 4) & ~W.gesperrt(X, Z) & (X > .38) & (Z > .38)
FEST = np.isin(T_, (1, 2, 8, 9, 14, 20)) & np.isnan(DK)          # befestigt: Fahrbahn, Gehweg, Hof/Platz, Brücke, Sand (Plätze); 20 = Parkplatz (nur Bodenkarte)
# Bodenebene: Wo eine Platte über dem Punkt liegt (DK), steht man auf der Platte; der Boden darunter ist Gelände unter der Brücke, keine Straße
STRASSE = np.isin(T_, (1, 2, 9)) & np.isnan(DK); PLATZ = np.isin(T_, (8, 14, 20))
fund = []                                           # (art, j, i, j2, i2, delta)
def kein_hindernis(x0, z0, x1, z1):
    return not any(W.gesperrt(np.array([x0 + (x1 - x0) * f]), np.array([z0 + (z1 - z0) * f]))[0] for f in (.2, .4, .6, .8))
for dj, di in ((0, 1), (1, 0)):
    a = (slice(0, m - dj), slice(0, n - di)); b = (slice(dj, m), slice(di, n)); beide = frei[a] & frei[b]
    # Bodenebene gegen Bodenebene
    d = np.abs(G_[a] - G_[b]); fest = FEST[a] & FEST[b]
    beide = beide & ~(W.bruch_kreuzt(X[a], Z[a], X[b], Z[b]) & (d > 1.5))      # Bruchkante über 1,5 m: der Motor sperrt (hinauf über 0,6, hinab über 1,5 m) – wie eine Wand (14.11.)
    strasse = STRASSE[a] & STRASSE[b]
    # Kante mit Bauwerk (Bauzettel B, B1, 14.11.): Bruchkanten sind gebaute Kanten mit Art (Hofkante, Stützmauer, Kai, Sportplatz) – kein Fehler, eigene Zeile J.
    # Auf der Straße selbst (beide Punkte Fahrbahn, Gehweg oder Brücke) bleibt jede Stufe ein Fehler.
    kr = W.bruch_kreuzt(X[a], Z[a], X[b], Z[b]); gebaut = kr & ~strasse
    for j, i in zip(*np.nonzero(beide & gebaut & fest & (d > .3))): fund.append(('J', j, i, j + dj, i + di, float(d[j, i])))
    beide = beide & ~gebaut
    for art, maske in (('A', beide & fest & (d > 1.0)), ('B', beide & strasse & (d > .35) & (d <= 1.0)), ('F', beide & fest & ~strasse & (d > .3) & (d <= 1.0)), ('E', beide & ~fest & (d > 1.0))):
        for j, i in zip(*np.nonzero(maske)): fund.append((art, j, i, j + dj, i + di, float(d[j, i])))
    # Plattenebene: von der Platte zum Nachbarn
    for p, q in ((a, b), (b, a)):
        hat = ~np.isnan(DK[p]) & beide; nb_deck = ~np.isnan(DK[q])
        dd = np.abs(np.where(nb_deck, DK[q], G_[q]) - np.nan_to_num(DK[p]))
        c = hat & ~nb_deck & STRASSE[q] & (dd > .3); dr = hat & ~nb_deck & ~STRASSE[q] & (dd > 1.0); s_ = hat & nb_deck & (dd > .3)
        oj, oi = (0, 0) if p is a else (dj, di); qj, qi = (dj, di) if p is a else (0, 0)
        for art, maske in (('C', c), ('D', dr), ('B', s_)):
            for j, i in zip(*np.nonzero(maske)): fund.append((art, j + oj, i + oi, j + qj, i + qi, float(dd[j, i])))
# G Buckel oder Kante (Auftrag 13.11., 18:22: „Brücke Richtung Osten hat am Anfang einen Bump“): ein Schritt, der sich vom Gefälle davor und danach abhebt –
# also kein gleichmäßiger Hang, sondern ein Sprung. Auf der Höhe, auf der man geht (mit Platte), über Straßen und Platten, Raster 1,5 m.
ging = frei & (np.isin(T_, (1, 2, 9)) | ~np.isnan(DK))
for ax in (0, 1):
    d1 = np.diff(B_, axis=ax)                                                  # Höhenschritt zwischen Nachbarn
    if ax == 0: vor, mit, nach = d1[:-2, :], d1[1:-1, :], d1[2:, :]; ok_ = ging[1:-2, :] & ging[2:-1, :] & ging[:-3, :] & ging[3:, :]
    else: vor, mit, nach = d1[:, :-2], d1[:, 1:-1], d1[:, 2:]; ok_ = ging[:, 1:-2] & ging[:, 2:-1] & ging[:, :-3] & ging[:, 3:]
    sprung = np.abs(mit - (vor + nach) / 2)
    for j, i in zip(*np.nonzero(ok_ & (sprung > .15) & (sprung <= 3.0))):
        jj, ii = (j + 1, i) if ax == 0 else (j, i + 1); j2, i2 = (jj + 1, ii) if ax == 0 else (jj, ii + 1)
        fund.append(('G', jj, ii, j2, i2, float(sprung[j, i])))
# H Kante auf oder an einem Platz: über 0,5 m auf 3 m (steiler als 17 %) (Regel 13.11., 23:39, „c) Ja“): Plätze aus der Karte (Markt, Fest, Park, Sport, Spiel, Lager);
#   jeder Schritt in, aus oder auf einem Platz über 0,5 m ohne Wand ist ein Fehler (vorher im Sammelposten F oder B; Fehler F33)
from PIL import Image as _PI, ImageDraw as _PD
import json as _js
_KB = _js.load(open('art/karte2/block.json')); _FM = W.FM
_PLN = ('Bolzplatz', 'Basketballplatz', 'Skaterplatz', 'Platz der Korbfreunde', 'Parkplatz', 'Stellplatz', 'Festplatz', 'Marktplatz', 'Spielplatz', 'Lagerplatz')
_pi = _PI.new('1', (n, m), 0); _pd = _PD.Draw(_pi)
if W.D.get('plaetze') is not None:                   # Karte 3 (14.11.): die Spieldatei nennt ihre Plätze selbst [Name, Vieleck in Feldern]; vorher immer aus Karte 2 gelesen
    for _n, _p in W.D['plaetze']: _pd.polygon([(q[0] * _FM / S, q[1] * _FM / S) for q in _p], fill=1, outline=1)
else:
  for o in _KB.get('orte', []):
    if str(o.get('n', '')).startswith(_PLN) and len(o.get('p', [])) >= 3: _pd.polygon([(q[0] * _FM / S, q[1] * _FM / S) for q in o['p']], fill=1, outline=1)
PL = np.array(_pi, bool)
for dj, di in ((0, 2), (2, 0)):                       # über 3 m (zwei Rasterschritte): der Boden zwischen zwei Höhenpunkten ist eine schiefe Fläche, keine senkrechte Stufe
    a = (slice(0, m - dj), slice(0, n - di)); b = (slice(dj, m), slice(di, n)); beide = frei[a] & frei[b] & frei[(slice(dj // 2, m - dj // 2), slice(di // 2, n - di // 2))]
    d = np.abs(G_[a] - G_[b]); mk = beide & (PL[a] | PL[b]) & (d > .5) & np.isnan(DK[a]) & np.isnan(DK[b])
    _xm = (X[a] + X[b]) / 2; _zm = (Z[a] + Z[b]) / 2
    mk &= ~(W.bruch_kreuzt(X[a], Z[a], _xm, _zm) | W.bruch_kreuzt(_xm, _zm, X[b], Z[b]))      # gewollte Kante (Bruchkante) – keine Schräge
    for j, i in zip(*np.nonzero(mk)): fund.append(('H', j, i, j + dj, i + di, float(d[j, i])))
# I Steile Kante am Ufer auf befestigtem Boden (Regel 23:39; Fehler F32: Graben am Brückenanfang lag zwischen zwei Rasterpunkten zu 1,5 m):
#   feines Raster 0,5 m in Feldern bis 2 Felder neben Wasser; zwei betretbare Nachbarn auf Straße, Gehweg, Platz oder Sand mit über 0,35 m Höhenunterschied (steiler als 70 %), ohne Wand dazwischen
_fs = .5
_wf = ndi.binary_dilation(np.asarray(W.T) == 4, iterations=2)
_jj, _ii = np.nonzero(_wf); _sub = int(round(W.FM / _fs))
for _f0 in range(0, len(_jj), 20000):
    jj_, ii_ = _jj[_f0:_f0 + 20000], _ii[_f0:_f0 + 20000]
    oy, ox = np.meshgrid(np.arange(_sub), np.arange(_sub), indexing='ij')
    PX = (ii_[:, None, None] * W.FM + (ox[None] + .5) * _fs); PZ = (jj_[:, None, None] * W.FM + (oy[None] + .5) * _fs)
    for ddx, ddz in ((_fs, 0), (0, _fs)):
        x0 = PX.ravel(); z0 = PZ.ravel(); x1 = x0 + ddx; z1 = z0 + ddz
        b0, g0, k0, t0 = W.boden(x0, z0); b1, g1, k1, t1 = W.boden(x1, z1)
        ok = (t0 != 4) & (t1 != 4) & np.isin(t0, (1, 2, 8, 9, 14, 20)) & np.isin(t1, (1, 2, 8, 9, 14, 20)) & (np.abs(b0 - b1) > .35)
        ok &= ~W.gesperrt(x0, z0) & ~W.gesperrt(x1, z1)
        ok &= np.isnan(k0) & np.isnan(k1)                     # Plattenränder prüft D (mit Geländer)
        ok &= ~(W.bruch_kreuzt(x0, z0, x1, z1) & ~(np.isin(t0, (1, 2, 9)) & np.isin(t1, (1, 2, 9))))   # gebaute Kante (Bruchkante) abseits der Straße: Zeile J
        for k in np.nonzero(ok)[0]:
            if kein_hindernis(x0[k], z0[k], x1[k], z1[k]): fund.append(('I', int(z0[k] / S), int(x0[k] / S), int(z1[k] / S), int(x1[k] / S), float(abs(b0[k] - b1[k]))))
# Wände zwischen zwei Punkten prüfen (dünne Mauern liegen zwischen den Rasterpunkten)
fund = [f for f in fund if kein_hindernis(xs[f[2]], zs[f[1]], xs[f[4]], zs[f[3]]) and not (f[0] == 'D' and am_gelaender(xs[f[2]], zs[f[1]], xs[f[4]], zs[f[3]]))] if len(fund) < 400000 else fund
NAMEN = dict(A='Sturz auf Fahrbahn, Gehweg oder Platz (über 1 m)', B='Stufe auf Fahrbahn, Gehweg oder Platte (0,35 bis 1 m: steiler als 23 %, die Karte erlaubt höchstens 22 %)', F='Stufe oder steiles Stück auf Hof oder Platz (0,3 bis 1 m)', C='Brückenplatte endet mitten auf der Straße',
             D='Brückenrand ohne Geländer (Platte zum Gelände daneben, über 1 m)', E='Hang steiler als 1 : 1,5 (Wiese, Ufer)', G='Buckel oder Kante beim Gehen auf Straße oder Platte (Sprung über 15 cm gegen das Gefälle davor und danach)', H='Kante auf oder an einem Platz (über 0,5 m auf 3 m; Fehler)', I='Steile Kante am Ufer auf befestigtem Boden (über 0,35 m auf 0,5 m; Fehler)', J='Gebaute Kante abseits der Straße (Hofkante, Stützmauer; kein Fehler)')
erg = {}
print('Sturzkarte: %s · Raster %.1f m · %d begehbare Punkte' % (DATEI, S, int(frei.sum())))
for art in 'ABFCDEGHIJ':
    F = [f for f in fund if f[0] == art]; M = np.zeros((m, n), bool)
    for f in F: M[f[1], f[2]] = True
    lab, k = ndi.label(M, structure=np.ones((3, 3)))
    stellen = []
    for s_ in ndi.find_objects(lab):
        if s_ is None: continue
        jj, ii = s_; cnt = int((lab[s_] > 0).sum())
        dmax = max(f[5] for f in F if jj.start <= f[1] < jj.stop and ii.start <= f[2] < ii.stop)
        stellen.append(dict(feld=[round((ii.start + ii.stop) / 2 * S / W.FM), round((jj.start + jj.stop) / 2 * S / W.FM)], punkte=cnt, max_m=round(dmax, 1), laenge_m=round(max(jj.stop - jj.start, ii.stop - ii.start) * S)))
    stellen.sort(key=lambda s: -s['punkte'] * s['max_m'])
    erg[art] = dict(was=NAMEN[art], paare=len(F), stellen=len(stellen), liste=stellen)
    print('%s  %-72s %6d Schritte an %4d Stellen' % (art, NAMEN[art], len(F), len(stellen)))
    for s in stellen[:6]: print('       Feld %4d,%-4d  %4d Punkte, %4.0f m lang, bis %.1f m' % (s['feld'][0], s['feld'][1], s['punkte'], s['laenge_m'], s['max_m']))
_ZIEL = 'art/karte3/pruef-sturz.json' if str(W.D.get('info', {}).get('karte', '')).startswith('Karte 3') else 'art/karte2/pruef-sturz.json'   # 14.11.: Karte-3-Läufe schrieben sonst in Karte 2
json.dump(dict(datei=DATEI, raster_m=S, ergebnis=erg), open(_ZIEL, 'w'), ensure_ascii=False, indent=1)
# Übersichtsbild: Karte grau, Funde farbig
from PIL import Image, ImageDraw
im = np.full((m, n, 3), 236, np.uint8); im[STRASSE] = (200, 200, 200); im[T_ == 4] = (190, 210, 230); im[W.gesperrt(X, Z) & (T_ != 4)] = (150, 140, 135)
FARBE = dict(J=(150, 150, 210), H=(120, 0, 0), I=(0, 0, 120), A=(220, 0, 0), B=(255, 140, 0), F=(230, 200, 0), G=(255, 0, 160), C=(160, 0, 200), D=(0, 120, 220), E=(70, 160, 70))
for art in 'JEFDBGCAHI':
    for f in fund:
        if f[0] == art: im[f[1], f[2]] = FARBE[art]
bild = Image.fromarray(im); bild = bild.resize((n // 1, m // 1)); dr = ImageDraw.Draw(bild)
for k_, art in enumerate('ABFCDEGHI'):
    dr.rectangle([10, 10 + k_ * 18, 24, 24 + k_ * 18], fill=FARBE[art]); dr.text((30, 11 + k_ * 18), art + ' ' + NAMEN[art], fill=(0, 0, 0))
os.makedirs(os.path.dirname(BILD), exist_ok=True); bild.save(BILD); print('Bild:', BILD)
