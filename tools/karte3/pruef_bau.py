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
#   F7  keine Viertelgrenze durch Bauland: kein Baulandfeld grenzt an Bauland eines anderen Viertels; keine Überlappung der Viertel
#   F8  Fläche je Grundstück nicht unter der Mindestfläche der Nutzung (min × 8 m²); keine Streifen (gemessene Breite unter 0,6 × min oder Tiefe über 6 × Breite)
#   F9  gespeicherte Breite (front) weicht höchstens 3 m von der gemessenen ab (bei mindestens 97 % je Nutzung)
#   F10 Grenze zwischen zwei bebauten Vierteln liegt auf einer Straße (F43): Abschnitte der Grenze, auf denen 4 und mehr Felder hintereinander keine Fahrbahn
#       oder Gehweg sind und Bauland bis 2 Felder daneben liegt, werden gemeldet (Grenzen an Wasser oder durch reines Grün zählen nicht)
#   F11 Grenzlinien (Darstellung) passen zu den Grundstücken (Meldung 15.11., 12:25): Proben je Meter samt Enden – keine auf Fahrbahn;
#       keine im Straßenband (Abstand zur Mittellinie wie im Bild gezeichnet, nicht nach Feldern) oder auf einem Platz; höchstens 0,5 % auf Gehweg;
#       höchstens 3 % mit demselben Grundstück 2 m links und rechts (Linie mitten durch ein Grundstück)
import os, sys, json, math, collections
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
ORDNER = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3'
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
    f6 = []
    for sf in K.get('sonderflaechen', []):
        gx0, gy0, gx1, gy1 = sf['grund']; r = (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1) & B
        gi = np.unique(G[r]); gi = gi[gi > 0]
        if len(gi) != 1 or GS[int(gi[0])].get('sonder') != sf['n']: f6.append('%s: %d Grundstücke' % (sf['n'], len(gi))); continue
        if int(((G == gi[0]) & ~r).sum()) > 0: f6.append('%s: Grundstück reicht über die Fläche hinaus' % sf['n'])
    melde(not f6 and K.get('sonderflaechen'), 'F6 Sonderflächen je genau ein Grundstück: %d von %d%s' % (len(K.get('sonderflaechen', [])) - len(f6), len(K.get('sonderflaechen', [])), (' – ' + '; '.join(f6)) if f6 else ''))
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

print('Prüfung Flächen Karte 3 (%s):' % ORDNER)
for z in zeilen: print(z)
print('Flächen Karte 3: in Ordnung' if not befunde else 'Flächen Karte 3: %d Befunde' % len(befunde))
sys.exit(1 if befunde else 0)
