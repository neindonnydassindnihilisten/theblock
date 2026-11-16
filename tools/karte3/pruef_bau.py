#!/usr/bin/env python3
# THE BLOCK – Karte 3, Prüfer für Lieferung A, zweiter Teil (Flächenplan und Grundstücke) – vor dem Bau geschrieben (15.11.2026, 11:50).
# Später kommt hier der Teil für Lieferung B (Häuser) dazu (Bauzettel schritt4-5, „Woran man sieht, dass es fertig ist“).
# Aufruf: python3 tools/karte3/pruef_bau.py [ordner]   (Standard art/karte3; liest karte.json und lage.json). Rückgabewert 1 bei Befund.
#   F1  jedes Baulandfeld hat eine Nutzung und ein Grundstück
#   F2  jedes Grundstück grenzt an Fahrbahn, Gehweg, Weg oder Platz (4er-Nachbarschaft)
#   F3  jedes Grundstück ist ein zusammenhängendes Stück
#   F4  Breite an der Straße im Bereich der Nutzung – je Nutzung mindestens 90 % der Grundstücke (Rest: kurze Fronten, Ecken). Die Breite misst der Prüfer selbst:
#       Frontfelder (vorderste Reihe neben Fahrbahn, Gehweg oder Platz) auf die genannte Straße projiziert, Ausdehnung + 1 Feld (nicht der gespeicherte Wert;
#       zweiter Prüfer 15.11.). Bereich mit ± 1,5 m (halbes Feld), weil die Grundstücke aus 3-m-Feldern bestehen: gemessen werden nur Vielfache von 3 m.
#   F5  Grundstücke nur auf Bauland (kein Feld auf Straße, Gehweg, Grün, Wasser, Damm)
#   F6  jede Sonderfläche ist genau ein Grundstück mit ihrem Namen, ganz in ihrem Grundstück aus dem Netz
#   F6c keine Sonderfläche reicht mehr als 4,5 m über ihre Grundfläche hinaus (ein halbes Feld über die 3 m der Regel; unabhängig von netz.sonder_maske)
#   F6b keine Zunge zwischen Sonderfläche und Straße (Auftrag 16.11., 01:56): kein Grundstück mit 3 und mehr Feldern, die auf der einen Seite an die
#       Sonderfläche und auf der gegenüberliegenden an Fahrbahn, Gehweg oder Platz grenzen (Rathaus, Nr. 299: 8 Felder)
#   F7  keine Viertelgrenze durch Bauland: kein Baulandfeld grenzt an Bauland eines anderen Viertels; keine Überlappung der Viertel
#   F8  Fläche je Grundstück nicht unter der Mindestfläche der Nutzung (min × 8 m²); keine Streifen (gemessene Breite unter 0,6 × min oder Tiefe über 6 × Breite)
#   F9  gespeicherte Breite (front) weicht höchstens 3 m von der gemessenen ab (bei mindestens 97 % je Nutzung)
#   F10 Grenze zwischen zwei bebauten Vierteln liegt auf einer Straße (F43): Abschnitte der Grenze, auf denen 4 und mehr Felder hintereinander keine Fahrbahn
#       oder Gehweg sind und Bauland bis 2 Felder daneben liegt, werden gemeldet (Grenzen an Wasser oder durch reines Grün zählen nicht)
#   F11 Grenzlinien (Darstellung) passen zu den Grundstücken (Meldung 15.11., 12:25): Proben je Meter samt Enden – keine auf Fahrbahn;
#       keine im Straßenband (Abstand zur Mittellinie wie im Bild gezeichnet, nicht nach Feldern) oder auf einem Platz; höchstens 0,5 % auf Gehweg;
#       höchstens 3 % mit demselben Grundstück 2 m links und rechts (Linie mitten durch ein Grundstück)
#   F12 Teilung nach Vorbild (SB5; Prüfung vor dem Einbau der neuen Teilung geschrieben, 15.11.2026, Auftrag 14:42). Gemessen an den Feldern, nicht an Wörtern
#       oder Hilfsrastern (F41, F44); die Linien prüft F11 gegen die Felder:
#       a) jedes Grundstück (Teilung „front“) hat eine Front: Felder an Straße oder Platz über mindestens halbe Mindestbreite der Nutzung (kein Hinterlieger)
#       b) Seitengrenzen rechtwinklig zur eigenen Front ± 10°: Grenze zwischen zwei Grundstücken, die an die Straße reicht (mindestens 9 m lang);
#          Richtung = Hauptachse der Grenzpunkte; Front = die Straße beider Grundstücke (Feld „strasse“) an der Grenze, sonst die Straße am nächsten
#          Straßenfeld. Dazu kommt der Fehler des 3-m-Rasters: eine gerade Grenze über L Meter kann um ein Feld versetzt sein, also atan(3 m / L)
#          (bei 12 m 14°, bei 30 m 6°). Mindestens 95 % der Seitengrenzen je Nutzung.
#       c) Rückgrenze gerade: Grenzpunkte zwischen Grundstücken, die in entgegengesetzte Richtungen blicken, liegen je Block auf einer Geraden
#          (mittlere Abweichung höchstens 2 m); und jede Grenze zwischen zwei Grundstücken (ab 9 m Länge) ist gerade: mittlere Abweichung der Grenzpunkte
#          von ihrer Ausgleichsgeraden höchstens 1,5 m (die Treppe einer schrägen Geraden im 3-m-Raster bleibt darunter), mindestens 95 % je Nutzung.
#          (Erste Fassung maß Fläche / konvexe Hülle ≥ 0,85 – verworfen vor dem Bau: ein gedrehtes Rechteck im 3-m-Raster ergibt schon 0,74–0,87, die
#          Prüfung hätte das Raster gemessen, nicht die Regel; F30, F41.)
#   F13 keine Dreiecke, keine Ecken unter 30° (konvexe Hülle der Feldecken, fast gerade Ecken über 160° zusammengefasst). Ausnahme (Kataster Dresden,
#       Hamburg Kaiser-Wilhelm-Straße): Keil oder spitze Ecke dort, wo der Block selbst eine spitze Ecke hat (Blockecke unter Winkel + 15° in 9 m Nähe).
#       Ein Keil mitten im Block bleibt ein Fehler.
#   F16 keine Grenzlinie am Gehweg entlang (Meldung 15.11., 19:37): ganze Linie bis 3,5 m vor der Gehwegkante, längs oder kurz = Rest einer Rastertreppe.
#   F15 Grundflächen geschlossen (Meldung 15.11., 17:58, Bild 1): in jeder von Linien umschlossenen Fläche liegt nur ein Grundstück.
#   F14b Gegenstück: jede Grenze zwischen zwei Grundstücken hat eine Linie (Feldkanten ohne Linie bis 0,5 %; gemessen 15.11. zwischen 16:18 und 16:20: Karte 1,6 %).
#   F14 Linien schließen aneinander an (Frage 15.11., 16:00, „Lücken zwischen den Linien“; wichtig für Lieferung B: Häuser bauen ihre Wände auf
#       diesen Grenzen): jedes Ende einer Grenzlinie liegt höchstens 0,5 m neben einer anderen Grenzlinie oder am Rand des Baulands (Straßenband,
#       Grün, Platz: ein Nicht-Bauland-Feld höchstens 1,6 m entfernt). Gemeldet werden offene Enden mit ihrer Lücke zur nächsten Linie.
#   --gegenprobe: baut absichtlich falsche Fälle in die Felder (schräge Seitengrenze, Dreieck mitten im Block, Hinterlieger, Zacken) und verlangt,
#       dass F12 und F13 jeden davon melden (F41: jede Prüfung mit Gegenprobe).
import os, sys, json, math, collections
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]; GEGENPROBE = '--gegenprobe' in sys.argv
ORDNER = ARGS[0] if ARGS else 'art/karte3'
K = json.load(open(os.path.join(ORDNER, 'karte.json'))); L = json.load(open(os.path.join(ORDNER, 'lage.json')))
N = K['w']; M = K['massstab_m']


def rle(r, dt=np.int32):
    a = np.zeros(N * N, dt); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(N, N)


T = rle(K['t'], np.uint8)
c = (np.arange(N) + .5) * M; X, Y = np.meshgrid(c, c); P = np.c_[X.ravel(), Y.ravel()]
befunde = []; zeilen = []
def melde(ok, text):
    zeilen.append(('ok     ' if ok else 'FEHLER ') + text)
    if not ok: befunde.append(text)


# ---------- F7 Viertelgrenzen (braucht keine Flächendaten) ----------
roh = {v['n']: Path(v['p']).contains_points(P).reshape(N, N) for v in L['viertel']}
VID = np.zeros((N, N), np.int16); mehr = np.zeros((N, N), bool)
for k, v in enumerate(L['viertel']):
    m = roh[v['n']].copy()
    for o in v.get('ohne', []): m &= ~roh[o]
    mehr |= m & (VID > 0); VID[m & (VID == 0)] = k + 1
PLATZ = np.zeros((N, N), bool)
for pl in L.get('plaetze', []): PLATZ |= Path(pl['p']).contains_points(P).reshape(N, N)
B = (T == 8) & ~PLATZ                                                   # Plätze (Markt, Korbfreunde) liegen als 8 in den Feldern, sind aber kein Bauland
grenz = np.zeros((N, N), bool)
for dj, di in ((0, 1), (1, 0)):
    a = B[:N - dj, :N - di] & B[dj:, di:] & (VID[:N - dj, :N - di] != VID[dj:, di:])
    grenz[:N - dj, :N - di] |= a; grenz[dj:, di:] |= a
lab, n = ndi.label(grenz, structure=np.ones((3, 3)))
stellen = []
for k, sl in enumerate(ndi.find_objects(lab)):
    jj, ii = np.nonzero(lab[sl] == k + 1); jj += sl[0].start; ii += sl[1].start
    paar = sorted({L['viertel'][VID[j, i] - 1]['n'] for j, i in zip(jj, ii) if VID[j, i] > 0})
    stellen.append('(%.0f, %.0f) %d Felder %s' % ((ii.mean() + .5) * M, (jj.mean() + .5) * M, len(jj), '/'.join(paar)))
melde(not stellen and not (mehr & B).any(), 'F7 Viertelgrenzen durch Bauland: %d Stellen%s; Bauland in zwei Vierteln zugleich: %d Felder' % (len(stellen), (' – ' + '; '.join(stellen[:8])) if stellen else '', int((mehr & B).sum())))

# ---------- F10 Grenze zwischen bebauten Vierteln auf einer Straße (F43) ----------
bebaut = {k + 1 for k, v in enumerate(L['viertel']) if (B & (VID == k + 1)).any()}
gz = np.zeros((N, N), bool)
for dj, di in ((0, 1), (1, 0)):
    a_, b_ = VID[:N - dj, :N - di], VID[dj:, di:]
    paar = (a_ != b_) & np.isin(a_, list(bebaut)) & np.isin(b_, list(bebaut))
    gz[:N - dj, :N - di] |= paar
strasse = ndi.binary_dilation(np.isin(T, (1, 2)), iterations=1)
off = gz & ~strasse
lab, n = ndi.label(off, structure=np.ones((3, 3))); f10 = []
for k, sl in enumerate(ndi.find_objects(lab)):
    jj, ii = np.nonzero(lab[sl] == k + 1); jj += sl[0].start; ii += sl[1].start
    if len(jj) < 4: continue
    if not B[max(jj.min() - 2, 0):jj.max() + 3, max(ii.min() - 2, 0):ii.max() + 3].any(): continue      # kein Bauland in der Nähe (Grenze an Wasser oder Grün)
    gr = (T[jj, ii] == 3).mean()
    paar = sorted({L['viertel'][VID[j, i] - 1]['n'] for j, i in zip(jj, ii)} | {L['viertel'][VID[min(j + 1, N - 1), i] - 1]['n'] for j, i in zip(jj, ii)} | {L['viertel'][VID[j, min(i + 1, N - 1)] - 1]['n'] for j, i in zip(jj, ii)})
    f10.append('(%.0f, %.0f) %d Felder, %.0f %% Grün, %s' % ((ii.mean() + .5) * M, (jj.mean() + .5) * M, len(jj), gr * 100, '/'.join(paar)))
melde(not f10, 'F10 Grenzen zwischen bebauten Vierteln abseits der Straße: %d Abschnitte%s' % (len(f10), (' – ' + '; '.join(f10[:10])) if f10 else ''))

# ---------- Flächen ----------
if 'grundstuecke' not in K:
    for t in ('F1 Nutzung und Grundstück je Baulandfeld', 'F2 Zugang', 'F3 zusammenhängend', 'F4 Breite', 'F5 nur auf Bauland', 'F6 Sonderflächen', 'F8 Fläche'):
        melde(False, t + ': keine Flächendaten in der Karte (karte.json ohne grundstuecke)')
else:
    NU = rle(K['nutzung'], np.uint8); G = rle(K['grund'], np.int32); GS = {g['id']: g for g in K['grundstuecke']}
    NUT = {u['code']: u for u in K['nutzungen']}
    SN = {s_['n']: s_['p'] for s_ in K['strassen']}
    for pl in K.get('plaetze', []): SN[pl['n']] = list(pl['p']) + [pl['p'][0]]
    ZUG1 = np.isin(T, (1, 2))
    for pl in K.get('plaetze', []): ZUG1 |= Path(pl['p']).contains_points(P).reshape(N, N)
    ZUG1 = ndi.binary_dilation(ZUG1)
    objs0 = ndi.find_objects(G)
    def breite(g):
        p_ = SN.get(g.get('strasse'))
        sl = objs0[g['id'] - 1] if g['id'] - 1 < len(objs0) else None
        if p_ is None or sl is None: return None
        jj, ii = np.nonzero((G[sl] == g['id']) & ZUG1[sl]); px = X[sl][jj, ii]; py = Y[sl][jj, ii]
        if not len(px): return None
        a = np.array(p_[:-1], float); b = np.array(p_[1:], float); d = b - a; l2 = np.maximum((d * d).sum(1), 1e-9); s0 = np.concatenate([[0], np.cumsum(np.sqrt(l2))[:-1]])
        t = np.clip(((px[:, None] - a[None, :, 0]) * d[None, :, 0] + (py[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
        di = np.hypot(px[:, None] - a[None, :, 0] - t * d[None, :, 0], py[:, None] - a[None, :, 1] - t * d[None, :, 1]); w = np.argmin(di, 1)
        sv = s0[w] + t[np.arange(len(px)), w] * np.sqrt(l2[w]); nah = di[np.arange(len(px)), w] < di.min() + 3.1
        return float(sv[nah].max() - sv[nah].min() + M)
    for g in K['grundstuecke']:
        if NUT[g['nutzung']]['teilung'] == 'front': g['_br'] = breite(g)
    ohne_n = int((B & (NU == 0)).sum()); ohne_g = int((B & (G == 0)).sum())
    melde(ohne_n == 0 and ohne_g == 0, 'F1 Baulandfelder ohne Nutzung: %d, ohne Grundstück: %d (von %d)' % (ohne_n, ohne_g, int(B.sum())))
    neben = np.isin(T, (1, 2))                                            # Fahrbahn, Gehweg (Wege und Fußgängerzonen liegen als Gehweg)
    for pl in K.get('plaetze', []): neben |= Path(pl['p']).contains_points(P).reshape(N, N)
    zug = np.zeros((N, N), bool)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)): zug |= np.roll(np.roll(neben, dj, 0), di, 1)
    ids = np.unique(G[G > 0]); fl = ndi.sum(np.ones_like(G), G, ids); hat_zug = ndi.maximum(zug.astype(np.uint8), G, ids)
    ohne_zug = [GS[int(i)] for i, z in zip(ids, hat_zug) if not z]
    melde(not ohne_zug, 'F2 Grundstücke ohne Zugang zu Straße, Weg oder Platz: %d von %d%s' % (len(ohne_zug), len(ids), (' – z. B. ' + '; '.join('%d bei (%.0f, %.0f)' % (g['id'], g['x'], g['y']) for g in ohne_zug[:6])) if ohne_zug else ''))
    teile = []
    objs = ndi.find_objects(G)                                                # Index = Grundstücksnummer − 1 (Lücken in den Nummern möglich)
    for i in ids:
        sl = objs[i - 1]
        if sl is None: continue
        _, k = ndi.label(G[sl] == i)
        if k != 1: teile.append(int(i))
    melde(not teile, 'F3 Grundstücke aus mehreren Stücken: %d%s' % (len(teile), (' – z. B. ' + ', '.join('%d (%.0f, %.0f)' % (t, GS[t]['x'], GS[t]['y']) for t in teile[:6])) if teile else ''))
    f4 = []; f8 = []; f9 = []
    for code, u in sorted(NUT.items()):
        gs = [g for g in K['grundstuecke'] if g['nutzung'] == code]
        if not gs: continue
        if u['teilung'] == 'front':
            gm = [g for g in gs if g.get('_br') is not None]
            im = sum(1 for g in gm if u['min'] - 1.5 <= g['_br'] <= u['max'] + 1.5); ant = im / max(len(gm), 1)      # ± halbes Feld: Grundstücke bestehen aus 3-m-Feldern, gemessen werden 6, 9, 12 … m
            br = sorted(g['_br'] for g in gm) or [0]
            weit = [g for g in gm if abs(g['_br'] - g['front']) > 3]
            if len(weit) > .03 * len(gm): f9.append('%s: %d von %d (z. B. %d bei (%.0f, %.0f): gespeichert %.1f, gemessen %.1f)' % (u['n'], len(weit), len(gm), weit[0]['id'], weit[0]['x'], weit[0]['y'], weit[0]['front'], weit[0]['_br']))
            str_ = [g for g in gm if g['_br'] < .6 * u['min'] or g.get('tiefe', 0) > 6 * g['_br']]
            if str_: f8.append('%s: %d Streifen (z. B. %d bei (%.0f, %.0f), %.1f m breit)' % (u['n'], len(str_), str_[0]['id'], str_[0]['x'], str_[0]['y'], str_[0]['_br']))
            zeilen.append('       %-26s %5d Grundstücke, gemessene Breite Median %.1f m (Bereich %g–%g), im Bereich %.0f %%, Fläche Median %.0f m²' % (u['n'], len(gs), br[len(br) // 2], u['min'], u['max'], ant * 100, sorted(g['flaeche'] for g in gs)[len(gs) // 2]))
            if ant < .9: f4.append('%s %.0f %%' % (u['n'], ant * 100))
            klein = [g for g in gs if g['flaeche'] < u['min'] * 8]
            if klein: f8.append('%s: %d unter %.0f m² (z. B. %d bei (%.0f, %.0f))' % (u['n'], len(klein), u['min'] * 8, klein[0]['id'], klein[0]['x'], klein[0]['y']))
        else:
            zeilen.append('       %-26s %5d Grundstücke (je Block eines), Fläche Median %.0f m²' % (u['n'], len(gs), sorted(g['flaeche'] for g in gs)[len(gs) // 2]))
    melde(not f4, 'F4 Breite an der Straße im Bereich (je Nutzung ≥ 90 %%)%s' % ((' – zu wenig: ' + ', '.join(f4)) if f4 else ''))
    falsch = int(((G > 0) & ~B).sum())
    melde(falsch == 0, 'F5 Grundstücksfelder nicht auf Bauland: %d' % falsch)
    f6 = []; f6c = []
    for sf in K.get('sonderflaechen', []):
        gx0, gy0, gx1, gy1 = sf['grund']; r = (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1) & B      # Rechteck der Grundfläche, nicht die Maske des Generators (zweiter Prüfer 02:30)
        gi = np.unique(G[r]); gi = gi[gi > 0]
        if len(gi) != 1 or GS[int(gi[0])].get('sonder') != sf['n']: f6.append('%s: %d Grundstücke' % (sf['n'], len(gi))); continue
        ab = np.maximum.reduce([gx0 - X, X - gx1, gy0 - Y, Y - gy1]); weit = int(((G == gi[0]) & (ab > 4.5)).sum())
        if weit: f6c.append('%s: %d Felder' % (sf['n'], weit))
    melde(not f6 and K.get('sonderflaechen'), 'F6 Sonderflächen je genau ein Grundstück: %d von %d%s' % (len(K.get('sonderflaechen', [])) - len(f6), len(K.get('sonderflaechen', [])), (' – ' + '; '.join(f6)) if f6 else ''))
    melde(not f6c, 'F6c Sonderflächen höchstens 4,5 m über ihre Grundfläche hinaus%s' % ((': ' + '; '.join(f6c)) if f6c else ': ja'))
    # F6b Zungen: Felder eines gewöhnlichen Grundstücks zwischen Sonderfläche (eine Seite) und Straße oder Platz (gegenüber)
    _SF = np.isin(G, [g['id'] for g in K['grundstuecke'] if g.get('sonder')]); _ST = np.isin(T, (1, 2))
    for pl in K.get('plaetze', []): _ST |= Path(pl['p']).contains_points(P).reshape(N, N)
    def _sh(A, dx, dy):
        Z_ = np.zeros_like(A); Z_[max(dy, 0):N + min(dy, 0), max(dx, 0):N + min(dx, 0)] = A[max(-dy, 0):N + min(-dy, 0), max(-dx, 0):N + min(-dx, 0)]; return Z_
    _zw = ((_sh(_SF, 1, 0) & _sh(_ST, -1, 0)) | (_sh(_SF, -1, 0) & _sh(_ST, 1, 0)) | (_sh(_SF, 0, 1) & _sh(_ST, 0, -1)) | (_sh(_SF, 0, -1) & _sh(_ST, 0, 1))) & (G > 0) & ~_SF
    _ids, _cnt = np.unique(G[_zw], return_counts=True); f6b = ['Nr. %d (%d Felder)' % (i_, c_) for i_, c_ in zip(_ids, _cnt) if c_ >= 3]
    melde(not f6b, 'F6b Zungen zwischen Sonderfläche und Straße: %d%s' % (len(f6b), (' – ' + ', '.join(f6b[:8])) if f6b else ''))
    melde(not f8, 'F8 Grundstücke unter der Mindestfläche oder Streifen%s' % ((' – ' + '; '.join(f8)) if f8 else ': 0'))
    gl = K.get('grundstuecksgrenzen', []); n_ = 0; fb = 0; gw = 0; durch = 0; platz_n = 0
    # sichtbares Straßenband unabhängig vom Generator nachgerechnet: Abstand zur Mittellinie unter halber Fahrbahn (Fahrbahn) bzw. + Gehweg (Gehweg)
    SEG = np.array([[a[0], a[1], b[0], b[1], s_['w'] / 2, s_['w'] / 2 + s_['sw']] for s_ in K['strassen'] for a, b in zip(s_['p'], s_['p'][1:])])
    PLP = [Path(pl['p']) for pl in K.get('plaetze', [])]
    for x0, y0, x1, y1 in gl:
        l = math.hypot(x1 - x0, y1 - y0)
        if l < 2: continue
        tx, ty = (x1 - x0) / l, (y1 - y0) / l
        sel = SEG[(np.minimum(SEG[:, 0], SEG[:, 2]) < max(x0, x1) + 30) & (np.maximum(SEG[:, 0], SEG[:, 2]) > min(x0, x1) - 30) & (np.minimum(SEG[:, 1], SEG[:, 3]) < max(y0, y1) + 30) & (np.maximum(SEG[:, 1], SEG[:, 3]) > min(y0, y1) - 30)]
        for d in list(np.arange(0, l, 1.0)) + [l]:                       # mit beiden Enden (dort ragten die alten Linien in den Gehweg)
            x, y = x0 + tx * d, y0 + ty * d; n_ += 1; ende = d < 1 or d > l - 1
            if len(sel):
                dx, dy = sel[:, 2] - sel[:, 0], sel[:, 3] - sel[:, 1]; l2 = np.maximum(dx * dx + dy * dy, 1e-9); t = np.clip(((x - sel[:, 0]) * dx + (y - sel[:, 1]) * dy) / l2, 0, 1)
                dist = np.hypot(x - sel[:, 0] - t * dx, y - sel[:, 1] - t * dy)
                if (dist < sel[:, 4] - .1).any(): fb += 1
                elif (dist < sel[:, 5] - .1).any(): gw += 1
            if any(pp.contains_point((x, y)) for pp in PLP): platz_n += 1
            if ende: continue
            a = G[int((y - tx * 2) / M), int((x + ty * 2) / M)]; b = G[int((y + tx * 2) / M), int((x - ty * 2) / M)]
            if a == b and a > 0: durch += 1
    melde(fb == 0 and platz_n == 0 and durch <= .03 * max(n_, 1) and gw <= .005 * max(n_, 1), 'F11 Grenzlinien (sichtbares Straßenband nachgerechnet): %d Linien, %d Proben – auf Fahrbahn %d, auf Platz %d, auf Gehweg %.1f %% (bis 0,5 %%), mitten durch ein Grundstück %.1f %% (bis 3 %%)' % (len(gl), n_, fb, platz_n, 100 * gw / max(n_, 1), 100 * durch / max(n_, 1)))
    melde(not f9, 'F9 gespeicherte Breite weicht über 3 m von der gemessenen ab (über 3 %% je Nutzung)%s' % ((' – ' + '; '.join(f9)) if f9 else ': nein'))

    # ---------- F14 Linien schließen aneinander an ----------
    SEG14 = np.array([[a[0], a[1], b[0], b[1], s_['w'] / 2 + s_['sw']] for s_ in K['strassen'] for a, b in zip(s_['p'], s_['p'][1:])], float)
    PLP14 = [Path(pl['p']) for pl in K.get('plaetze', [])]
    def f14(gl, BAUm):
        L_ = np.array([g_ for g_ in gl if math.hypot(g_[2] - g_[0], g_[3] - g_[1]) >= 1.0], float)
        if not len(L_): return [], 0
        A_, B_ = L_[:, :2], L_[:, 2:]; D_ = B_ - A_; l2_ = np.maximum((D_ * D_).sum(1), 1e-9)
        offen = []; n_enden = 0
        for k_ in range(len(L_)):
            for e_ in (A_[k_], B_[k_]):
                n_enden += 1
                # am Rand: bis 0,5 m an der Kante eines Felds außerhalb des Baulands (Kante, nicht Feldmitte – gefunden 15.11. zwischen 16:04 und 16:18)
                j0_, i0_ = int(e_[1] // M), int(e_[0] // M); rd_ = 9.0
                for dj_ in (-2, -1, 0, 1, 2):
                    for di_ in (-2, -1, 0, 1, 2):
                        jq, iq = j0_ + dj_, i0_ + di_
                        if 0 <= jq < N and 0 <= iq < N and not BAUm[jq, iq]:
                            dx_ = max(iq * M - e_[0], 0.0, e_[0] - (iq + 1) * M); dy_ = max(jq * M - e_[1], 0.0, e_[1] - (jq + 1) * M)
                            rd_ = min(rd_, math.hypot(dx_, dy_))
                if rd_ <= .5: continue
                # oder bis 0,5 m an der sichtbaren Gehwegkante (Straßenband nachgerechnet wie F11) bzw. am Platz
                if len(SEG14):
                    dx_, dy_ = SEG14[:, 2] - SEG14[:, 0], SEG14[:, 3] - SEG14[:, 1]; l2b = np.maximum(dx_ * dx_ + dy_ * dy_, 1e-9)
                    tb = np.clip(((e_[0] - SEG14[:, 0]) * dx_ + (e_[1] - SEG14[:, 1]) * dy_) / l2b, 0, 1)
                    if (np.hypot(e_[0] - SEG14[:, 0] - tb * dx_, e_[1] - SEG14[:, 1] - tb * dy_) - SEG14[:, 4] <= .5).any(): continue
                if any(pp.contains_point((float(e_[0]), float(e_[1])), radius=1.0) for pp in PLP14): continue
                t_ = np.clip(((e_[0] - A_[:, 0]) * D_[:, 0] + (e_[1] - A_[:, 1]) * D_[:, 1]) / l2_, 0, 1)
                dd_ = np.hypot(e_[0] - A_[:, 0] - t_ * D_[:, 0], e_[1] - A_[:, 1] - t_ * D_[:, 1]); dd_[k_] = 1e9
                if dd_.min() > .5: offen.append((float(min(dd_.min(), rd_)), float(e_[0]), float(e_[1])))   # Lücke: zur nächsten Linie oder zur Kante
        return offen, n_enden
    def f14b(gl, G_):
        # Gegenstück zu F14: Feldgrenzen zwischen zwei Grundstücken, an denen keine Linie liegt (Kantenmitte über 2 m von jeder Linie)
        from scipy.spatial import cKDTree
        pts = []
        for dj, di in ((0, 1), (1, 0)):
            a = G_[:N - dj, :N - di]; b = G_[dj:, di:]; jj, ii = np.nonzero((a > 0) & (b > 0) & (a != b))
            pts.append(np.c_[(ii + .5 + di / 2) * M, (jj + .5 + dj / 2) * M])
        P_ = np.vstack(pts); S_ = []
        for g_ in gl:
            l_ = math.hypot(g_[2] - g_[0], g_[3] - g_[1]); n_ = max(2, int(l_ / .5) + 1)
            S_.append(np.c_[np.linspace(g_[0], g_[2], n_), np.linspace(g_[1], g_[3], n_)])
        if not len(P_) or not S_: return 0, len(P_)
        d_, _ = cKDTree(np.vstack(S_)).query(P_); return int((d_ > 2).sum()), len(P_)
    off14, n14 = f14(K.get('grundstuecksgrenzen', []), B)
    luecke = sorted(off14, key=lambda t: -t[0])
    melde(not off14, 'F14 Linienenden ohne Anschluss (weder an einer anderen Linie noch an der Gehwegkante oder der Kante des Baulands, je bis 0,5 m): %d von %d Enden%s' % (len(off14), n14, (' – größte Lücken: ' + '; '.join('%.1f m bei (%.0f, %.0f)' % t for t in luecke[:6]) + ('; Median %.1f m' % float(np.median([t[0] for t in off14])))) if off14 else ''))
    G14 = rle(K['grund']); oh14, nk14 = f14b(K.get('grundstuecksgrenzen', []), G14)
    melde(oh14 <= .005 * max(nk14, 1), 'F14b Grundstücksgrenzen ohne Linie (Feldkante zwischen zwei Grundstücken über 2 m von jeder Linie, bis 0,5 %%): %d von %d (%.1f %%)' % (oh14, nk14, 100 * oh14 / max(nk14, 1)))
    def f15(gl, G_, BAUm, f=6):
        """F15 (Meldung 17:58, Bild 1): jede Grundfläche ist von Linien umschlossen. Feines Raster (f Bildpunkte je Feld, 0,5 m); Linien und
        alles außer Bauland sind Wände (Linien 1 Bildpunkt aufgedickt, schließt Lücken bis etwa 1 m – kleinere misst F14). Freie Flächen
        werden gefüllt (4er-Nachbarschaft). Eine Fläche ist „offen“, wenn in ihr der Kern (mehr als 2 m von jeder Grenze im Feldraster) von
        zwei oder mehr Grundstücken liegt, je mindestens 8 m². Gibt [(Fläche in m², x, y, Grundstücke)], Anzahl der Flächen zurück."""
        from skimage.draw import line as _line
        H_ = N * f; W_ = barr = None
        wand = np.zeros((H_, H_), bool)
        for g_ in gl:
            r0, c0, r1, c1 = int(g_[1] / M * f), int(g_[0] / M * f), int(g_[3] / M * f), int(g_[2] / M * f)
            rr, cc = _line(min(max(r0, 0), H_ - 1), min(max(c0, 0), H_ - 1), min(max(r1, 0), H_ - 1), min(max(c1, 0), H_ - 1)); wand[rr, cc] = True
        wand = ndi.binary_dilation(wand, np.ones((3, 3), bool))
        # das sichtbare Straßenband ist auch Wand: Linien enden an der Gehwegkante, das Feldraster des Baulands reicht oft 1–2 m darüber hinaus;
        # ohne das liefe die Füllung am Blockrand von Grundstück zu Grundstück (gefunden 15.11. zwischen 17:59 und 18:00)
        cf = (np.arange(H_) + .5) * M / f
        for a_, b_, r_ in [(a, b, s_['w'] / 2 + s_['sw']) for s_ in K['strassen'] for a, b in zip(s_['p'], s_['p'][1:])]:
            x0_, x1_ = min(a_[0], b_[0]) - r_, max(a_[0], b_[0]) + r_; y0_, y1_ = min(a_[1], b_[1]) - r_, max(a_[1], b_[1]) + r_
            i0_, i1_, j0_, j1_ = max(int(x0_ / M * f), 0), min(int(x1_ / M * f) + 1, H_), max(int(y0_ / M * f), 0), min(int(y1_ / M * f) + 1, H_)
            if i1_ <= i0_ or j1_ <= j0_: continue
            xs_, ys_ = np.meshgrid(cf[i0_:i1_], cf[j0_:j1_]); dx_, dy_ = b_[0] - a_[0], b_[1] - a_[1]; l2_ = dx_ * dx_ + dy_ * dy_ or 1e-9
            t_ = np.clip(((xs_ - a_[0]) * dx_ + (ys_ - a_[1]) * dy_) / l2_, 0, 1)
            wand[j0_:j1_, i0_:i1_] |= np.hypot(xs_ - a_[0] - t_ * dx_, ys_ - a_[1] - t_ * dy_) < r_
        Gf = np.repeat(np.repeat(np.where(BAUm, G_, 0), f, 0), f, 1)
        frei = (Gf > 0) & ~wand
        lab_, nlab_ = ndi.label(frei)
        rand_ = np.zeros_like(frei)
        for dj_, di_ in ((0, 1), (1, 0)):
            a_ = Gf[:H_ - dj_, :H_ - di_] != Gf[dj_:, di_:]; rand_[:H_ - dj_, :H_ - di_] |= a_; rand_[dj_:, di_:] |= a_
        kern = (ndi.distance_transform_edt(~rand_) > 2.0 / M * f) & (lab_ > 0)
        key = lab_[kern].astype(np.int64) * 10000000 + Gf[kern]
        u_, n_ = np.unique(key, return_counts=True); fl_ = u_ // 10000000; gs_ = u_ % 10000000
        px_m2 = (M / f) ** 2; min_px = 8.0 / px_m2
        offen = []
        from collections import defaultdict as _dd
        je = _dd(list)
        for a_, b_, c_ in zip(fl_, gs_, n_):
            if c_ >= min_px: je[int(a_)].append((int(b_), int(c_)))
        if not je: return [], nlab_
        sl_ = ndi.find_objects(lab_)
        for a_, L_ in je.items():
            if len(L_) < 2: continue
            s0 = sl_[a_ - 1]; yy, xx = np.nonzero(lab_[s0] == a_)
            offen.append((float(len(yy) * px_m2), float((xx.mean() + s0[1].start + .5) * M / f), float((yy.mean() + s0[0].start + .5) * M / f), [b_ for b_, _ in sorted(L_, key=lambda t: -t[1])]))
        return offen, nlab_
    off15, nfl15 = f15(K.get('grundstuecksgrenzen', []), G14, B)
    def f16(gl):
        """F16 (Meldung 19:37, Platte West): keine Grenzlinie läuft am Gehweg entlang. Eine Linie, deren Punkte alle höchstens 3,5 m vor der
        sichtbaren Gehwegkante liegen und die längs der Straße läuft (unter 35°) oder kürzer als 3,5 m ist, ist ein Rest einer Treppe aus dem Feldraster (die Straße selbst ist dort die Grenze). Gibt Liste (Länge, x, y)."""
        lang = []
        for g_ in gl:
            l_ = math.hypot(g_[2] - g_[0], g_[3] - g_[1])
            if l_ < .5: continue
            n_ = max(2, int(l_ / .5) + 1); xs_ = np.linspace(g_[0], g_[2], n_); ys_ = np.linspace(g_[1], g_[3], n_)
            S_ = SEG14[(np.minimum(SEG14[:, 0], SEG14[:, 2]) - SEG14[:, 4] - 3 < xs_.max()) & (np.maximum(SEG14[:, 0], SEG14[:, 2]) + SEG14[:, 4] + 3 > xs_.min())
                       & (np.minimum(SEG14[:, 1], SEG14[:, 3]) - SEG14[:, 4] - 3 < ys_.max()) & (np.maximum(SEG14[:, 1], SEG14[:, 3]) + SEG14[:, 4] + 3 > ys_.min())]
            if not len(S_): continue
            dx_, dy_ = S_[:, 2] - S_[:, 0], S_[:, 3] - S_[:, 1]; l2_ = np.maximum(dx_ * dx_ + dy_ * dy_, 1e-9)
            t_ = np.clip(((xs_[:, None] - S_[:, 0]) * dx_ + (ys_[:, None] - S_[:, 1]) * dy_) / l2_, 0, 1)
            d_ = (np.hypot(xs_[:, None] - S_[:, 0] - t_ * dx_, ys_[:, None] - S_[:, 1] - t_ * dy_) - S_[:, 4]).min(1)
            if d_.max() > 3.5: continue
            k_ = int(np.argmin((np.hypot(xs_[n_ // 2] - S_[:, 0] - t_[n_ // 2] * dx_, ys_[n_ // 2] - S_[:, 1] - t_[n_ // 2] * dy_) - S_[:, 4])))
            cw_ = abs((g_[2] - g_[0]) * dx_[k_] + (g_[3] - g_[1]) * dy_[k_]) / (l_ * math.sqrt(l2_[k_]))
            if cw_ >= math.cos(math.radians(35)) or l_ <= 3.5: lang.append((l_, (g_[0] + g_[2]) / 2, (g_[1] + g_[3]) / 2))   # längs der Straße, oder ein kurzes Stück ganz am Band
        return lang
    l16 = f16(K.get('grundstuecksgrenzen', []))
    melde(not l16, 'F16 Grenzlinien am Gehweg entlang (ganze Linie bis 3,5 m vor der Gehwegkante und längs der Straße oder kürzer als 3,5 m – Rest einer Treppe): %d Linien, zusammen %.0f m%s' % (len(l16), sum(t[0] for t in l16), (' – z. B. ' + '; '.join('(%.0f, %.0f) %.1f m' % (t[1], t[2], t[0]) for t in sorted(l16, key=lambda t: -t[0])[:6])) if l16 else ''))
    melde(not off15, 'F15 Grundflächen offen (zwei oder mehr Grundstücke ohne Linie dazwischen in einer Fläche): %d von %d Flächen%s' % (len(off15), nfl15, (' – z. B. ' + '; '.join('(%.0f, %.0f) %d Grundstücke' % (t[1], t[2], len(t[3])) for t in sorted(off15, key=lambda t: -len(t[3]))[:8])) if off15 else ''))

    # ---------- F12, F13 Teilung nach Vorbild (SB5) ----------
    from scipy.spatial import ConvexHull
    FRONT_T = {c_ for c_, u in NUT.items() if u['teilung'] == 'front'}
    def f12_f13(G):
        """Gibt (Zeilen, Befunde, Messwerte) zurück. G: Grundstücksnummer je Feld."""
        z_ = []; bf = []; mw = {}
        STR = np.isin(T, (1, 2))
        for pl in K.get('plaetze', []): STR |= Path(pl['p']).contains_points(P).reshape(N, N)
        DS, (IJ, II) = ndi.distance_transform_edt(~STR, return_indices=True); DS = DS * M   # Abstand zur Straße oder zum Platz und das nächste Straßenfeld
        SEGS = [(a[0], a[1], b[0], b[1], s_['w'] / 2 + s_['sw']) for s_ in K['strassen'] if len(s_['p']) >= 2 for a, b in zip(s_['p'], s_['p'][1:])]
        for pl in K.get('plaetze', []):
            q = list(pl['p']) + [pl['p'][0]]; SEGS += [(a[0], a[1], b[0], b[1], 0.0) for a, b in zip(q, q[1:])]
        SEGS = np.array(SEGS, float)
        def str_richtung(x, y):
            # Straße, in deren Band der Punkt liegt (Abstand zur Mittellinie minus halbe Bandbreite) – an Ecken nicht die schmale Querstraße
            dx, dy = SEGS[:, 2] - SEGS[:, 0], SEGS[:, 3] - SEGS[:, 1]; l2 = np.maximum(dx * dx + dy * dy, 1e-9)
            t = np.clip(((x - SEGS[:, 0]) * dx + (y - SEGS[:, 1]) * dy) / l2, 0, 1); k = np.argmin(np.hypot(x - SEGS[:, 0] - t * dx, y - SEGS[:, 1] - t * dy) - SEGS[:, 4])
            v = np.array([dx[k], dy[k]]); return v / max(np.linalg.norm(v), 1e-9)
        BL, nb = ndi.label(B)
        gsd = {g['id']: g for g in K['grundstuecke']}
        ids_ = np.unique(G[(G > 0)]); ids_ = [int(i) for i in ids_ if i in gsd and gsd[int(i)]['nutzung'] in FRONT_T and not gsd[int(i)].get('sonder')]
        objs_ = ndi.find_objects(G)
        info = {}
        for i in ids_:
            sl = objs_[i - 1]
            if sl is None: continue
            jj, ii = np.nonzero(G[sl] == i); px = X[sl][jj, ii]; py = Y[sl][jj, ii]; ds = DS[sl][jj, ii]
            fr = ds <= M + .1; c0 = np.array([px.mean(), py.mean()])
            # Blickrichtung = zur eigenen Straße (Feld „strasse“, die Front der Reihe); an Eckgrundstücken sonst schräg zwischen zwei Straßen
            pS = SN.get(gsd[i].get('strasse'))
            if pS is not None and len(pS) >= 2:
                A_ = np.array(pS[:-1], float); B_ = np.array(pS[1:], float); D_ = B_ - A_; l2_ = np.maximum((D_ * D_).sum(1), 1e-9)
                t_ = np.clip(((c0[0] - A_[:, 0]) * D_[:, 0] + (c0[1] - A_[:, 1]) * D_[:, 1]) / l2_, 0, 1); Qn = A_ + t_[:, None] * D_
                nrm = Qn[np.argmin(np.hypot(*(Qn - c0).T))] - c0
            else: nrm = np.array([px[fr].mean(), py[fr].mean()]) - c0 if fr.any() else np.zeros(2)
            nl = np.linalg.norm(nrm); nrm = nrm / nl if nl > 1e-6 else nrm
            # Frontlänge: Ausdehnung der Frontfelder entlang der Straße am ersten Frontfeld (auch bei Grundstücken mit Front an zwei Parallelstraßen,
            # deren Frontrichtung sich aufhebt)
            if fr.sum() > 0:
                k0 = int(np.nonzero(fr)[0][0]); tq = str_richtung(px[k0], py[k0])
                fx_, fy_ = px[fr], py[fr]; dd_ = np.abs((fx_ - px[k0]) * -tq[1] + (fy_ - py[k0]) * tq[0]) < M     # Frontfelder an dieser Straße
                fl_ = float(np.ptp(fx_[dd_] * tq[0] + fy_[dd_] * tq[1]) + M)
            else: fl_ = 0.0
            # Ecken der Felder für Hülle und Winkel
            ex = np.concatenate([px - M / 2, px + M / 2, px - M / 2, px + M / 2]); ey = np.concatenate([py - M / 2, py - M / 2, py + M / 2, py + M / 2])
            try:
                H_ = ConvexHull(np.c_[ex, ey]); hp = np.c_[ex, ey][H_.vertices]; sol = len(px) * M * M / H_.volume
            except Exception: hp = None; sol = 1.0
            info[i] = dict(n=nrm, front=fl_, sol=sol, hull=hp, blk=int(BL[sl][jj[0], ii[0]]), nu=gsd[i]['nutzung'], x=float(c0[0]), y=float(c0[1]))
        # a) Front
        ohne = [i for i, v in info.items() if v['front'] < .5 * NUT[v['nu']]['min'] - .1]
        mw['F12a'] = len(ohne)
        z_.append(('ok     ' if not ohne else 'FEHLER ') + 'F12a Grundstücke ohne Front (Front unter halber Mindestbreite): %d von %d%s' % (len(ohne), len(info), (' – z. B. ' + '; '.join('%d (%.0f, %.0f) %.0f m' % (i, info[i]['x'], info[i]['y'], info[i]['front']) for i in ohne[:6])) if ohne else ''))
        if ohne: bf.append('F12a')
        # Grenzpaare der Felder
        pa = []; pb = []; mx = []; my = []
        for dj, di in ((0, 1), (1, 0)):
            a_ = G[:N - dj, :N - di]; b_ = G[dj:, di:]; m_ = (a_ > 0) & (b_ > 0) & (a_ != b_)
            jj, ii = np.nonzero(m_); pa.append(a_[jj, ii]); pb.append(b_[jj, ii])
            mx.append((X[:N - dj, :N - di][jj, ii] + X[dj:, di:][jj, ii]) / 2); my.append((Y[:N - dj, :N - di][jj, ii] + Y[dj:, di:][jj, ii]) / 2)
        pa = np.concatenate(pa); pb = np.concatenate(pb); mx = np.concatenate(mx); my = np.concatenate(my)
        lo = np.minimum(pa, pb); hi = np.maximum(pa, pb); key = lo.astype(np.int64) * 1000003 + hi
        o = np.argsort(key, kind='stable'); key = key[o]; lo = lo[o]; hi = hi[o]; mx = mx[o]; my = my[o]
        dsm = DS[np.clip((my / M).astype(int), 0, N - 1), np.clip((mx / M).astype(int), 0, N - 1)]
        grenzen_ = np.split(np.arange(len(key)), np.nonzero(np.diff(key))[0] + 1) if len(key) else []
        seite = collections.defaultdict(list); rueck = collections.defaultdict(list); gerade = collections.defaultdict(list)
        for g_ in grenzen_:
            a, b = int(lo[g_[0]]), int(hi[g_[0]])
            if a not in info or b not in info or info[a]['blk'] != info[b]['blk']: continue
            cosn = float(info[a]['n'] @ info[b]['n'])
            xs_, ys_, d_ = mx[g_], my[g_], dsm[g_]
            Q0 = np.c_[xs_, ys_]
            if len(Q0) >= 4 and np.ptp(Q0[:, 0]) + np.ptp(Q0[:, 1]) >= 9:
                w0, _ = np.linalg.eigh(np.cov((Q0 - Q0.mean(0)).T)); gerade[info[a]['nu']].append((float(np.sqrt(max(w0[0], 0))), float(xs_.mean()), float(ys_.mean())))
            if cosn < -.5: rueck[info[a]['blk']].append(Q0); continue
            if cosn < .5: pass                                                       # über Eck (Eckgrundstück neben Kopfgrundstück): als Seitengrenze zur berührten Straße
            if d_.min() > 2 * M + .1: continue                                       # erreicht die Straße nicht (Grenze im Blockinneren)
            Q = np.c_[xs_, ys_]
            if np.ptp(Q @ (Q - Q.mean(0)).T.sum(1)) == 0 and len(Q) < 2: continue
            C_ = np.cov((Q - Q.mean(0)).T) if len(Q) > 2 else None
            if C_ is None: continue
            w_, v_ = np.linalg.eigh(C_); d0 = v_[:, 1]; lang_ = float(np.ptp((Q - Q.mean(0)) @ d0))
            if lang_ < 9: continue
            k0 = int(np.argmin(d_)); jq, iq = int(ys_[k0] / M), int(xs_[k0] / M)
            st_a, st_b = gsd[a].get('strasse'), gsd[b].get('strasse')
            if st_a and st_a == st_b and st_a in SN and len(SN[st_a]) >= 2:
                # beide blicken auf dieselbe Straße: deren Richtung an der Stelle, die der Grenze am nächsten liegt (eigene Front)
                A_ = np.array(SN[st_a][:-1], float); B_ = np.array(SN[st_a][1:], float); D_ = B_ - A_; l2_ = np.maximum((D_ * D_).sum(1), 1e-9)
                c_ = Q.mean(0); t_ = np.clip(((c_[0] - A_[:, 0]) * D_[:, 0] + (c_[1] - A_[:, 1]) * D_[:, 1]) / l2_, 0, 1)
                kS = int(np.argmin(np.hypot(*(A_ + t_[:, None] * D_ - c_).T))); sdir = D_[kS] / math.sqrt(l2_[kS])
            else:
                sdir = str_richtung(X[IJ[jq, iq], II[jq, iq]], Y[IJ[jq, iq], II[jq, iq]])     # Straße am nächsten Straßenfeld
            ab = abs(90 - math.degrees(math.acos(min(1, abs(float(d0 @ sdir)))))) - math.degrees(math.atan(M / max(lang_ + M, M)))   # über dem Rasterfehler
            ab = max(ab, 0.0)
            seite[info[a]['nu']].append((ab, a, b, float(xs_[k0]), float(ys_[k0])))
        f12b = []; alle_ab = []
        for nu_, L_ in sorted(seite.items()):
            ab = np.array([t[0] for t in L_]); alle_ab += list(ab); ant = float((ab <= 10).mean())
            z_.append('       F12b %-26s %5d Seitengrenzen, Abweichung von 90° über dem Rasterfehler Median %.1f°, im Bereich ± 10°: %.0f %%' % (NUT[nu_]['n'], len(ab), float(np.median(ab)), ant * 100))
            if ant < .95:
                sch = sorted(L_, key=lambda t: -t[0])[:3]
                f12b.append('%s %.0f %% (z. B. %s)' % (NUT[nu_]['n'], ant * 100, '; '.join('%.0f° bei (%.0f, %.0f)' % (t[0], t[3], t[4]) for t in sch)))
        mw['F12b'] = float((np.array(alle_ab) <= 10).mean()) if alle_ab else None
        mw['F12b_paare'] = {(t[1], t[2]) for L_ in seite.values() for t in L_ if t[0] > 10}   # schiefe Seitengrenzen als Paare: die Gegenprobe verlangt ein neues Paar
        # (Anteil und Anzahl können gleich bleiben, wenn der Umbau nebenbei eine schon schiefe Grenze wegnimmt – gefunden 15.11. kurz nach 16:04)
        z_.append(('ok     ' if not f12b else 'FEHLER ') + 'F12b Seitengrenzen rechtwinklig zur eigenen Front (± 10°, je Nutzung ≥ 95 %%)%s' % ((' – zu wenig: ' + ', '.join(f12b)) if f12b else ''))
        if f12b: bf.append('F12b')
        # c) Rückgrenze gerade, Form ohne Zacken
        krumm = []
        for blk, L_ in rueck.items():
            Q = np.vstack(L_)
            if len(Q) < 4: continue
            w_, v_ = np.linalg.eigh(np.cov((Q - Q.mean(0)).T)); r_ = float(np.sqrt(max(w_[0], 0)))
            if r_ > 2.0: krumm.append((r_, Q.mean(0)))
        f12c = ['%d Blöcke mit krummer Rückgrenze (z. B. %s)' % (len(krumm), '; '.join('%.1f m bei (%.0f, %.0f)' % (r_, q[0], q[1]) for r_, q in sorted(krumm, key=lambda t: -t[0])[:3]))] if krumm else []
        n_krumm = 0; n_alle = 0
        for nu_, L_ in sorted(gerade.items()):
            r_ = np.array([t[0] for t in L_]); kr = r_ > 1.5; n_krumm += int(kr.sum()); n_alle += len(r_)
            if kr.mean() > .05:
                bsp_ = sorted(L_, key=lambda t: -t[0])[:3]
                f12c.append('%s: %d von %d Grenzen krumm (z. B. %s)' % (NUT[nu_]['n'], int(kr.sum()), len(r_), '; '.join('%.1f m bei (%.0f, %.0f)' % t for t in bsp_)))
        mw['F12c_bloecke'] = len(krumm); mw['F12c_zacken'] = n_krumm
        z_.append(('ok     ' if not f12c else 'FEHLER ') + 'F12c Rückgrenze gerade (je Block höchstens 2 m Abweichung: %d von %d Blöcken darüber) und Grenzen gerade (höchstens 1,5 m: %d von %d darüber)%s' % (len(krumm), len(rueck), n_krumm, n_alle, (' – ' + '; '.join(f12c)) if f12c else ''))
        if f12c: bf.append('F12c')
        # F13 Dreiecke und spitze Ecken
        def ecken(hp):
            # Hülle der Feldecken vereinfachen: fast gerade Ecken (über 160°) fallen weg; Kanten unter 4,5 m (abgeschnittene Spitze im 3-m-Raster)
            # werden zu einem Punkt in ihrer Mitte zusammengezogen, damit eine Spitze als Spitze gemessen wird
            pts = [np.array(q, float) for q in hp]; ch = True
            while ch and len(pts) > 3:
                ch = False
                for k in range(len(pts)):
                    a, b, c = pts[k - 1], pts[k], pts[(k + 1) % len(pts)]
                    u1, u2 = a - b, c - b; wk = math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1)))
                    if wk > 160: pts.pop(k); ch = True; break
                if ch: continue
                kl = [np.linalg.norm(pts[(k + 1) % len(pts)] - pts[k]) for k in range(len(pts))]; k = int(np.argmin(kl))
                if kl[k] < 4.5 and len(pts) > 3:
                    mid = (pts[k] + pts[(k + 1) % len(pts)]) / 2; k2 = (k + 1) % len(pts)
                    pts[k] = mid; pts.pop(k2); ch = True
            out = []
            for k in range(len(pts)):
                a, b, c = np.array(pts[k - 1]), np.array(pts[k]), np.array(pts[(k + 1) % len(pts)])
                u1, u2 = a - b, c - b; out.append((math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1))), b))
            return out
        bhull = {}
        for blk in {v['blk'] for v in info.values()}:
            jj, ii = np.nonzero(BL == blk); ex = np.concatenate([X[jj, ii] - M / 2, X[jj, ii] + M / 2, X[jj, ii] - M / 2, X[jj, ii] + M / 2]); ey = np.concatenate([Y[jj, ii] - M / 2, Y[jj, ii] - M / 2, Y[jj, ii] + M / 2, Y[jj, ii] + M / 2])
            try: bhull[blk] = ecken(np.c_[ex, ey][ConvexHull(np.c_[ex, ey]).vertices])
            except Exception: bhull[blk] = []
        dreieck = []; spitz = []; erlaubt = 0
        for i, v in info.items():
            if v['hull'] is None: continue
            ek = ecken(v['hull'])
            if len(ek) == 3: (dreieck if not any(any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in bhull[v['blk']]) for w, b in ek if w < 60) else []).append((i, v['x'], v['y']))
            for w, b in ek:
                if w < 30:
                    if any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in bhull[v['blk']]): erlaubt += 1
                    else: spitz.append((i, v['x'], v['y'], w))
                    break
        mw['F13'] = len(dreieck) + len(spitz)
        z_.append(('ok     ' if not dreieck and not spitz else 'FEHLER ') + 'F13 Dreiecke mitten im Block: %d, Ecken unter 30° ohne spitze Blockecke: %d (an spitzen Blockecken erlaubt: %d)%s' % (len(dreieck), len(spitz), erlaubt, (' – z. B. ' + '; '.join(['Dreieck %d (%.0f, %.0f)' % t for t in dreieck[:3]] + ['%d (%.0f, %.0f) %.0f°' % t for t in spitz[:3]])) if (dreieck or spitz) else ''))
        if dreieck or spitz: bf.append('F13')
        return z_, bf, mw

    z12, b12, MW12 = f12_f13(G)
    for z in z12:
        zeilen.append(z)
        if z.startswith('FEHLER'): befunde.append(z[7:])

    if GEGENPROBE:
        # Absichtlich falsche Fälle (F41): je Fall eine Kopie der Felder ändern; jeder Fall muss die genannte Prüfung auslösen
        rng = np.random.default_rng(7); faelle = []
        kand = [g for g in K['grundstuecke'] if g['nutzung'] == 31 and not g.get('sonder') and g['flaeche'] > 500]
        def nachbarn(gid, G_):
            m_ = ndi.binary_dilation(G_ == gid) & (G_ != gid) & (G_ > 0); return [int(v) for v in np.unique(G_[m_])]
        # 1) schräge Seitengrenze: zwei Nachbarn derselben Reihe bekommen eine Grenze unter 45°
        for g in kand:
            # Nachbar derselben Reihe: gleiche Frontstraße und nicht hinter der Rückgrenze (seit der Kopfzone, N4, ist der erste Nachbar oft
            # das Eckgrundstück an der Querstraße – eine 45°-Grenze dorthin ist keine schräge Seitengrenze, gefunden 15.11. kurz nach 16:04)
            nb_ = [n_ for n_ in nachbarn(g['id'], G) if GS.get(n_, {}).get('nutzung') == 31 and GS[n_].get('strasse') == g.get('strasse')
                   and not GS[n_].get('kopf') and not g.get('kopf')]
            if not nb_: continue
            G1 = G.copy(); m_ = (G1 == g['id']) | (G1 == nb_[0]); jj, ii = np.nonzero(m_)
            c_ = np.array([X[jj, ii].mean(), Y[jj, ii].mean()]); d_ = np.array([GS[nb_[0]]['x'], GS[nb_[0]]['y']]) - np.array([g['x'], g['y']]); d_ /= max(np.linalg.norm(d_), 1e-9)
            r_ = np.array([d_[0] - d_[1], d_[0] + d_[1]]) / math.sqrt(2)          # Grenze um 45° gedreht
            G1[jj, ii] = np.where((X[jj, ii] - c_[0]) * r_[0] + (Y[jj, ii] - c_[1]) * r_[1] < 0, g['id'], nb_[0]); faelle.append(('schräge Seitengrenze', G1, ('F12b', 'F12c'))); break
        # 2) Dreieck und Keil mitten im Block: in einem großen Block (Feld mit mindestens 27 m Abstand zum Rand) ein rechtwinkliges Dreieck
        #    30 × 30 m (45°) und ein Keil 45 × 14 m (rund 17°) als eigene Grundstücke
        EDB = ndi.distance_transform_edt(B) * M; EDB[~np.isin(NU, list(FRONT_T))] = 0
        jc, ic = np.unravel_index(int(np.argmax(EDB)), EDB.shape); xc, yc = X[jc, ic], Y[jc, ic]
        for name, (lx, ly), gid in (('Dreieck', (30, 30), 99999), ('Keil', (45, 14), 99997)):
            G2 = G.copy(); r_ = (X >= xc - lx / 2) & (X < xc + lx / 2) & (Y >= yc - ly / 2) & (Y < yc + ly / 2) & B
            tri = r_ & ((X - (xc - lx / 2)) / lx + (Y - (yc - ly / 2)) / ly < 1)
            alt_id = int(np.bincount(G[r_]).argmax()); G2[tri] = gid; GS[gid] = dict(GS[alt_id], id=gid); K['grundstuecke'].append(GS[gid])
            faelle.append((name, G2, ('F13', 'F12c')))
        # 3) Hinterlieger: hinterste Hälfte eines Grundstücks wird eigenes Grundstück ohne Front
        g = kand[len(kand) // 3]; G3 = G.copy(); jj, ii = np.nonzero(G3 == g['id']); dd = ndi.distance_transform_edt(~np.isin(T, (1, 2)))[jj, ii]
        G3[jj[dd > np.median(dd)], ii[dd > np.median(dd)]] = 99998; GS[99998] = dict(g, id=99998); K['grundstuecke'].append(GS[99998]); faelle.append(('Hinterlieger', G3, ('F12a',)))
        # 4) Zacken: Grenze zweier Nachbarn als Treppe
        for g in kand[::-1]:
            nb_ = [n_ for n_ in nachbarn(g['id'], G) if GS.get(n_, {}).get('nutzung') == 31]
            if not nb_: continue
            G4 = G.copy(); jj, ii = np.nonzero(G4 == g['id']); sel_ = (jj % 4 < 2); jb, ib = np.nonzero(G4 == nb_[0]); selb = (jb % 4 >= 2)
            G4[jj[sel_], ii[sel_]] = nb_[0]; G4[jb[selb], ib[selb]] = g['id']; faelle.append(('Zacken', G4, ('F12c', 'F12b'))); break
        # Erkannt heißt: die Messzahl der erwarteten Prüfung wird gegenüber dem Ausgangsstand schlechter (gilt auch, wenn der Ausgangsstand schon Befunde hat)
        def schlechter(mw0, mw1, pr):
            if pr == 'F12a': return mw1['F12a'] > mw0['F12a']
            if pr == 'F12b': return bool(mw1['F12b_paare'] - mw0['F12b_paare']) or (mw1['F12b'] or 1) < (mw0['F12b'] or 1) - 1e-9
            if pr == 'F12c': return mw1['F12c_zacken'] > mw0['F12c_zacken'] or mw1['F12c_bloecke'] > mw0['F12c_bloecke']
            if pr == 'F13': return mw1['F13'] > mw0['F13']
        # F14: eine innere Linie um 3 m kürzen muss ein offenes Ende ergeben
        gl0 = K.get('grundstuecksgrenzen', []); o0, _ = f14(gl0, B)
        for kq, g_ in enumerate(gl0):
            l_ = math.hypot(g_[2] - g_[0], g_[3] - g_[1])
            if l_ < 15: continue
            g2 = list(g_); g2[2] = g_[2] - (g_[2] - g_[0]) / l_ * 3; g2[3] = g_[3] - (g_[3] - g_[1]) / l_ * 3
            o1, _ = f14(gl0[:kq] + [g2] + gl0[kq + 1:], B)
            if len(o1) > len(o0): print('Gegenprobe %-22s erwartet vor allem F14, schlechter geworden: F14 → ok' % 'Linie 3 m zu kurz'); break
        else: print('Gegenprobe Linie 3 m zu kurz: NICHT ERKANNT'); sys.exit(1)
        # F14b: eine lange Linie weglassen muss Grundstücksgrenzen ohne Linie ergeben
        lang_ = max(range(len(gl0)), key=lambda q: math.hypot(gl0[q][2] - gl0[q][0], gl0[q][3] - gl0[q][1]) if (B[int(gl0[q][1] / M), int(gl0[q][0] / M)]) else 0)
        b0, _ = f14b(gl0, G14); b1, _ = f14b(gl0[:lang_] + gl0[lang_ + 1:], G14)
        print('Gegenprobe %-22s erwartet vor allem F14b, schlechter geworden: %s' % ('Linie weggelassen', 'F14b → ok' if b1 > b0 else '– → NICHT ERKANNT'))
        if b1 <= b0: sys.exit(1)
        # F15: eine Seitengrenze mitten im Block weglassen muss eine offene Fläche ergeben
        o15a, _ = f15(gl0, G14, B)
        for kq, g_ in enumerate(gl0):
            if math.hypot(g_[2] - g_[0], g_[3] - g_[1]) < 15: continue
            mx_, my_ = (g_[0] + g_[2]) / 2, (g_[1] + g_[3]) / 2
            if G14[int(my_ / M), int(mx_ / M)] == 0: continue
            o15b, _ = f15(gl0[:kq] + gl0[kq + 1:], G14, B); break
        ok15 = len(o15b) > len(o15a)
        print('Gegenprobe %-22s erwartet vor allem F15, schlechter geworden: %s' % ('Grenze weggelassen', 'F15 → ok' if ok15 else '– → NICHT ERKANNT'))
        if not ok15: sys.exit(1)
        # F16: eine Linie 1 m vor der Gehwegkante längs einer Straße muss gefunden werden
        s0_ = K['strassen'][0]; a_, b_ = np.array(s0_['p'][0], float), np.array(s0_['p'][1], float); d_ = (b_ - a_) / max(np.linalg.norm(b_ - a_), 1e-9)
        nn_ = np.array([-d_[1], d_[0]]); off_ = s0_['w'] / 2 + s0_['sw'] + 1.0; L_ = min(10.0, float(np.linalg.norm(b_ - a_)))
        q0_ = a_ + nn_ * off_; q1_ = q0_ + d_ * L_
        ok16 = len(f16(gl0 + [[*q0_, *q1_]])) > len(f16(gl0))
        print('Gegenprobe %-22s erwartet vor allem F16, schlechter geworden: %s' % ('Linie längs Gehweg', 'F16 → ok' if ok16 else '– → NICHT ERKANNT'))
        if not ok16: sys.exit(1)
        alle_ok = True
        for name, G_, soll in faelle:
            _, bf_, mw_ = f12_f13(G_); getroffen = [s_ for s_ in soll if schlechter(MW12, mw_, s_)]
            ok_ = getroffen[:1] == [soll[0]]; alle_ok &= ok_
            print('Gegenprobe %-22s erwartet vor allem %s, schlechter geworden: %s → %s' % (name, soll[0], ', '.join(getroffen) or '–', 'ok' if ok_ else 'NICHT ERKANNT'))
        print('Gegenprobe F12/F13: %s' % ('alle Fälle erkannt' if alle_ok else 'FEHLER: nicht alle Fälle erkannt'))
        sys.exit(0 if alle_ok else 1)

print('Prüfung Flächen Karte 3 (%s):' % ORDNER)
for z in zeilen: print(z)
print('Flächen Karte 3: in Ordnung' if not befunde else 'Flächen Karte 3: %d Befunde' % len(befunde))
sys.exit(1 if befunde else 0)
