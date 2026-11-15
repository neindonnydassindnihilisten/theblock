#!/usr/bin/env python3
# THE BLOCK – Karte 3, Lieferung A, zweiter Teil: Flächenplan (Nutzung je Baulandfeld) und Grundstücke (15.11.2026).
# Aufgerufen von gen.py nach dem Netz und den Sonderflächen. Ändert keine Felder (T); schreibt Nutzung und Grundstück je Feld.
# Regeln:
#   - Nutzung je Viertel (Tabelle VIERTEL); Nordvorstadt: Blöcke an Haupt- und Sammelstraßen Gründerzeit, Blöcke in einem Nutzungsbereich der Lage
#     (lage.json, nutzungsbereiche: Siedlung der 20er, kartenregeln P9) Siedlung, sonst Gründerzeit. Sonderflächen je ein Grundstück.
#   - „front“: jedes Feld gehört zur nächsten Straße (oder Platzkante) seines Blocks; je Straßenseite wird die Front in gleich breite Grundstücke geteilt
#     (Zielbreite, innerhalb min–max). Das Grundstück reicht von der Straße bis zur Blockmitte (Blockrand mit Hof, kartenregeln A23).
#   - „ganz“: der ganze Block ist ein Grundstück (Platte: Wohnhof; Sonderflächen).
#   - Aufräumen: abgetrennte Stücke und Grundstücke unter der Mindestfläche gehen an den Nachbarn mit der längsten gemeinsamen Grenze.
# Bauland ist T == 8 ohne Plätze (Markt, Platz der Korbfreunde liegen auch als 8 in den Feldern).
import math
import numpy as np
from scipy import ndimage as ndi

# code, Name, Teilung, Breite an der Straße min / Ziel / max (m), Farbe (Karte und Boden), Vorbild
NUTZUNGEN = [
    dict(code=30, n='Giebelhäuser der Altstadt', teilung='front', min=6, ziel=8, max=11, farbe=[226, 196, 160], vorbild='Hansestadt: Giebelhäuser 6–9 m breit, tief, Hof hinten (Stralsund, Wismar)'),
    dict(code=31, n='Gründerzeit-Blockrand', teilung='front', min=12, ziel=18, max=26, farbe=[222, 205, 170], vorbild='Mietshäuser um 1900, 15–22 m Front, Seitenflügel und Hinterhof'),
    dict(code=32, n='Altbau der Hafenvorstadt', teilung='front', min=10, ziel=15, max=22, farbe=[218, 192, 168], vorbild='dichter, älterer Altbau an der Landstraße, schmaler als Gründerzeit'),
    dict(code=33, n='Siedlung der 20er', teilung='front', min=24, ziel=36, max=48, farbe=[205, 214, 168], vorbild='niedrige Zeilen mit Mietergärten; ein Grundstück je Zeilenabschnitt (3–4 Aufgänge)'),
    dict(code=34, n='Zeilen der 50er', teilung='front', min=30, ziel=48, max=70, farbe=[214, 210, 190], vorbild='Zeilen im Abstandsgrün nach dem Krieg; ein Grundstück je Zeile'),
    dict(code=35, n='Platte (Wohnhof)', teilung='ganz', min=0, ziel=0, max=0, farbe=[200, 200, 206], vorbild='Riegel um einen Hof; ein Grundstück je Hof'),
    dict(code=36, n='Gewerbe', teilung='front', min=35, ziel=55, max=90, farbe=[200, 190, 205], vorbild='Baumarkt, Autohändler, Lager nach 1990: große Grundstücke mit Hof und Parkplatz'),
    dict(code=37, n='Hafen', teilung='front', min=50, ziel=80, max=130, farbe=[190, 196, 205], vorbild='Hallen, Werft, Lagerplätze'),
    dict(code=38, n='Speicher', teilung='front', min=18, ziel=28, max=40, farbe=[210, 180, 150], vorbild='Speicher am Kai, um 1900, 20–35 m breit'),
    dict(code=39, n='Sonderfläche', teilung='ganz', min=0, ziel=0, max=0, farbe=[230, 160, 150], vorbild='Rathaus, Kirche, Museum, Hospital, Flohmarkt, Kaserne, Krankenhaus, Fabrik'),
]
NUTZ = {u['code']: u for u in NUTZUNGEN}
VIERTEL = {'Altstadt': 30, 'Ostvorstadt': 31, 'Nordvorstadt': 31, 'Hafenvorstadt mit der Meile': 32, 'Bahnhofsviertel': 34, 'Platte West': 35, 'Platte Ost': 35,
           'Gewerbe am Güterbahnhof': 36, 'Hafen West': 37, 'Stadthafen': 38}
BEREICH_CODE = {'Siedlung der 20er': 33}


def _segs_von(p):
    a = np.array(p, float); return a[:-1], a[1:]


def plan(T, VI, L, strassen, platz_masken, sonder, X, Y, M):
    N = T.shape[0]
    PL = np.zeros_like(T, bool)
    for pm in platz_masken: PL |= pm
    BAU = (T == 8) & ~PL
    NU = np.zeros(T.shape, np.uint8); G = np.zeros(T.shape, np.int32); GS = []; nid = [0]
    vnamen = [v['n'] for v in L['viertel']]
    # Kanten, an denen Grundstücke liegen: alle Straßen außer Schnellstraße (kein Zugang, S2); dazu die Kanten der Plätze (Häuser am Markt)
    kanten = [dict(n=s['n'], kl=s['kl'], p=s['p']) for s in strassen if s['kl'] != 'schnell' and len(s['p']) >= 2]
    for pl in L.get('plaetze', []): kanten.append(dict(n=pl['n'], kl='platz', p=list(pl['p']) + [pl['p'][0]]))
    seg_a = []; seg_b = []; seg_k = []; seg_s0 = []
    for k, s in enumerate(kanten):
        a, b = _segs_von(s['p']); l = np.linalg.norm(b - a, axis=1); s0 = np.concatenate([[0], np.cumsum(l)[:-1]])
        seg_a.append(a); seg_b.append(b); seg_k.append(np.full(len(a), k)); seg_s0.append(s0)
    SA = np.concatenate(seg_a); SB = np.concatenate(seg_b); SK = np.concatenate(seg_k); S0 = np.concatenate(seg_s0)
    HAUPT = np.zeros(T.shape, bool)                         # Band der Haupt- und Sammelstraßen (für die Nordvorstadt)
    for s in strassen:
        if s['kl'] in ('haupt', 'sammel'):
            a, b = _segs_von(s['p'])
            for a_, b_ in zip(a, b):
                x0, x1 = min(a_[0], b_[0]) - 15, max(a_[0], b_[0]) + 15; y0, y1 = min(a_[1], b_[1]) - 15, max(a_[1], b_[1]) + 15
                i0, i1, j0, j1 = max(int(x0 / M), 0), min(int(x1 / M) + 1, N), max(int(y0 / M), 0), min(int(y1 / M) + 1, N)
                xs, ys = X[j0:j1, i0:i1], Y[j0:j1, i0:i1]; d = b_ - a_; l2 = d @ d or 1e-9
                t = np.clip(((xs - a_[0]) * d[0] + (ys - a_[1]) * d[1]) / l2, 0, 1)
                HAUPT[j0:j1, i0:i1] |= np.hypot(xs - a_[0] - t * d[0], ys - a_[1] - t * d[1]) <= s['w'] / 2 + s['sw'] + 4.5
    from matplotlib.path import Path
    BER = []
    for b_ in L.get('nutzungsbereiche', []):
        BER.append((b_, Path(b_['p']).contains_points(np.c_[X.ravel(), Y.ravel()]).reshape(T.shape)))

    def neues(code, viertel, cells, **kw):
        nid[0] += 1; i_ = nid[0]; G[cells] = i_                  # cells: Maske oder (Zeilen, Spalten)
        GS.append(dict(id=i_, nutzung=code, viertel=viertel, **kw)); return i_

    # 1. Sonderflächen: je ein Grundstück
    SMASK = np.zeros(T.shape, bool)
    for sf in sonder:
        gx0, gy0, gx1, gy1 = sf['grund']; r = (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1) & BAU
        SMASK |= r; neues(39, sf['viertel'], r, sonder=sf['n'], strasse='', front=0.0)
    # 2. Blöcke je Viertel
    info = dict(bloecke=0)
    for vk, vn in enumerate(vnamen):
        if vn not in VIERTEL: continue
        lab, nb = ndi.label(BAU & (VI == vk) & ~SMASK)
        for bi, sl in enumerate(ndi.find_objects(lab)):
            if sl is None: continue
            blk = np.zeros(T.shape, bool); blk[sl] = lab[sl] == bi + 1; info['bloecke'] += 1
            code = VIERTEL[vn]
            if vn == 'Nordvorstadt' and not (blk & HAUPT).any():
                jj, ii = np.nonzero(blk); cj, ci = int(np.median(jj)), int(np.median(ii))
                for b_, bm in BER:
                    if b_['viertel'] == vn and bm[cj, ci]: code = BEREICH_CODE[b_['n']]
            u = NUTZ[code]
            if u['teilung'] == 'ganz':
                neues(code, vn, blk, strasse='', front=0.0); continue
            jj, ii = np.nonzero(blk); px = X[jj, ii]; py = Y[jj, ii]
            x0, x1, y0, y1 = px.min() - 40, px.max() + 40, py.min() - 40, py.max() + 40
            sel = ~((np.maximum(SA[:, 0], SB[:, 0]) < x0) | (np.minimum(SA[:, 0], SB[:, 0]) > x1) | (np.maximum(SA[:, 1], SB[:, 1]) < y0) | (np.minimum(SA[:, 1], SB[:, 1]) > y1))
            a = SA[sel]; b = SB[sel]; kk = SK[sel]; s0 = S0[sel]
            if not len(a): neues(code, vn, blk, strasse='', front=0.0); continue
            d = b - a; l2 = np.maximum((d * d).sum(1), 1e-9)
            t = np.clip(((px[:, None] - a[None, :, 0]) * d[None, :, 0] + (py[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
            qx = a[None, :, 0] + t * d[None, :, 0]; qy = a[None, :, 1] + t * d[None, :, 1]
            dist = np.hypot(px[:, None] - qx, py[:, None] - qy); w = np.argmin(dist, 1); r_ = np.arange(len(px))
            kant = kk[w]; s = s0[w] + t[r_, w] * np.sqrt(l2[w]); seite = np.sign((px - a[w, 0]) * d[w, 1] - (py - a[w, 1]) * d[w, 0]); tief = dist[r_, w]
            for key in sorted(set(zip(kant.tolist(), seite.tolist()))):
                g = (kant == key[0]) & (seite == key[1])
                sg = s[g]; smin, smax = sg.min(), sg.max(); Lf = smax - smin + M
                n = max(1, round(Lf / u['ziel'])); lo, hi = math.ceil(Lf / u['max']), math.floor(Lf / u['min'])
                if lo <= hi: n = min(max(n, lo), hi)
                elif Lf < u['min']: n = 1
                else: n = max(lo, 1)
                br = Lf / n; idx = np.minimum(((sg - smin + M / 2) / br).astype(int), n - 1)
                for q in range(n):
                    m_ = idx == q
                    if not m_.any(): continue
                    neues(code, vn, (jj[g][m_], ii[g][m_]), strasse=kanten[key[0]]['n'], front=round(br, 1), tiefe=round(float(tief[g][m_].max()), 1))
    # 3. Aufräumen: abgetrennte Stücke und zu kleine Grundstücke an den Nachbarn mit der längsten gemeinsamen Grenze (gleiche Nutzung, gleiches Viertel)
    GSd = {g['id']: g for g in GS}
    def nachbar(maske, eigen):
        rand = ndi.binary_dilation(maske) & ~maske; ids, cnt = np.unique(G[rand], return_counts=True)
        best = [(c_, i_) for i_, c_ in zip(ids, cnt) if i_ > 0 and i_ != eigen and GSd[i_]['nutzung'] == GSd[eigen]['nutzung'] and GSd[i_]['viertel'] == GSd[eigen]['viertel'] and not GSd[i_].get('sonder')]
        return max(best)[1] if best else None
    def fenster(sl): return (slice(max(sl[0].start - 1, 0), sl[0].stop + 1), slice(max(sl[1].start - 1, 0), sl[1].stop + 1))
    def nachbar_w(sl, m_, eigen):
        rand = ndi.binary_dilation(m_) & ~m_; ids_, cnt_ = np.unique(G[sl][rand], return_counts=True)
        best = [(c_, i_) for i_, c_ in zip(ids_, cnt_) if i_ > 0 and i_ != eigen and i_ in GSd and GSd[i_]['nutzung'] == GSd[eigen]['nutzung'] and GSd[i_]['viertel'] == GSd[eigen]['viertel'] and not GSd[i_].get('sonder') and not GSd[i_].get('weg')]
        return max(best)[1] if best else None
    stuecke = 0; klein_n = 0; ohne_zug = 0; ziel_von = {}
    ZUG = ndi.binary_dilation(np.isin(T, (1, 2)) | PL)                 # Felder neben Fahrbahn, Gehweg (auch Wege, Fußgängerzonen) oder Platz
    for runde in range(3):
        objs = ndi.find_objects(G)
        for i_ in list(GSd):
            if GSd[i_].get('weg') or i_ - 1 >= len(objs) or objs[i_ - 1] is None: continue
            sl = fenster(objs[i_ - 1]); lab, k = ndi.label(G[sl] == i_)
            if k > 1:
                gr = np.bincount(lab.ravel())[1:]; gross = int(np.argmax(gr)) + 1
                for q in range(1, k + 1):
                    if q == gross: continue
                    m_ = lab == q; z = nachbar_w(sl, m_, i_)
                    if z: G[sl][m_] = z; stuecke += 1
        objs = ndi.find_objects(G)
        for g in GS:
            u = NUTZ[g['nutzung']]
            if u['teilung'] != 'front' or g.get('weg') or g['id'] - 1 >= len(objs) or objs[g['id'] - 1] is None: continue
            sl = fenster(objs[g['id'] - 1]); m_ = G[sl] == g['id']; fl = m_.sum() * M * M
            if 0 < fl < u['min'] * 8:
                z = nachbar_w(sl, m_, g['id'])
                if z: G[sl][m_] = z; GSd[z]['front'] = round(GSd[z]['front'] + g['front'], 1); g['weg'] = True; ziel_von[g['id']] = z; klein_n += 1; continue
            if not (m_ & ZUG[sl]).any():                                 # ohne Zugang (Feld an Grün statt an der Straße): an den Nachbarn mit Zugang
                z = nachbar_w(sl, m_, g['id'])
                if z: G[sl][m_] = z; g['weg'] = True; ziel_von[g['id']] = z; ohne_zug += 1
    # Zusammenlegen mit veralteten Ausschnitten kann Felder unter alter Nummer lassen (gefunden 15.11.: 2 Felder ohne Nutzung) – Ketten auflösen und umnummern
    abb = np.arange(nid[0] + 1)
    for a_, z in ziel_von.items():
        while z in ziel_von: z = ziel_von[z]
        abb[a_] = z
    G[:] = abb[G]
    GS = [g for g in GS if not g.get('weg')]
    # 4. Breite an der Straße gemessen, nicht gerechnet (zweiter Prüfer 15.11.: nach dem Zusammenlegen war die gespeicherte Breite bei 7 % falsch):
    #    Frontfelder (neben Fahrbahn, Gehweg oder Platz) auf die eigene Straße projiziert, Ausdehnung + 1 Feld. Danach Streifen (gemessen unter 0,6 × min) an den Nachbarn.
    kant_von = {k['n']: k for k in kanten}
    def miss(g, sl):
        k = kant_von.get(g.get('strasse'))
        if k is None: return None
        m_ = (G[sl] == g['id']) & ZUG[sl]; jj_, ii_ = np.nonzero(m_)
        if not len(jj_): return None
        px_ = X[sl][jj_, ii_]; py_ = Y[sl][jj_, ii_]; a, b = _segs_von(k['p']); d = b - a; l2 = np.maximum((d * d).sum(1), 1e-9); s0 = np.concatenate([[0], np.cumsum(np.sqrt(l2))[:-1]])
        t = np.clip(((px_[:, None] - a[None, :, 0]) * d[None, :, 0] + (py_[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
        di = np.hypot(px_[:, None] - a[None, :, 0] - t * d[None, :, 0], py_[:, None] - a[None, :, 1] - t * d[None, :, 1]); w = np.argmin(di, 1)
        sv = s0[w] + t[np.arange(len(px_)), w] * np.sqrt(l2[w]); near = di[np.arange(len(px_)), w] < di.min() + 3.1    # nur die vorderste Feldreihe an dieser Straße (sonst zählen an Ecken Felder der Querstraße mit)
        return float(sv[near].max() - sv[near].min() + M)
    streifen = 0
    for runde in range(2):
        objs = ndi.find_objects(G); GSd = {g['id']: g for g in GS}
        for g in GS:
            if NUTZ[g['nutzung']]['teilung'] != 'front' or g.get('weg') or g['id'] - 1 >= len(objs) or objs[g['id'] - 1] is None: continue
            sl = fenster(objs[g['id'] - 1]); f_ = miss(g, sl)
            if f_ is not None: g['front'] = round(f_, 1)
            if runde == 0 and f_ is not None and f_ < .6 * NUTZ[g['nutzung']]['min']:
                m_ = G[sl] == g['id']; z = nachbar_w(sl, m_, g['id'])
                if z: G[sl][m_] = z; g['weg'] = True; ziel_von[g['id']] = z; streifen += 1
        GS = [g for g in GS if not g.get('weg')]
        abb = np.arange(nid[0] + 1)
        for a_, z in ziel_von.items():
            while z in ziel_von: z = ziel_von[z]
            abb[a_] = z
        G[:] = abb[G]
    # 5. Kennzahlen je Grundstück
    ids = np.array([g['id'] for g in GS]); cnt = ndi.sum(np.ones(T.shape), G, ids); cx = ndi.mean(X, G, ids); cy = ndi.mean(Y, G, ids)
    leer = []
    for g, c_, x_, y_ in zip(GS, cnt, cx, cy):
        if c_ == 0: leer.append(g['id']); continue
        g['flaeche'] = round(float(c_) * M * M); g['x'] = round(float(x_), 1); g['y'] = round(float(y_), 1)
        if NUTZ[g['nutzung']]['teilung'] == 'ganz': g['front'] = round(math.sqrt(g['flaeche']), 1)
    GS = [g for g in GS if g['id'] not in leer]
    # Nutzung nach dem Aufräumen aus den Grundstücken nachziehen
    code_von = np.zeros(nid[0] + 1, np.uint8)
    for g in GS: code_von[g['id']] = g['nutzung']
    NU = code_von[G]
    info.update(grundstuecke=len(GS), stuecke_umgehaengt=stuecke, klein_zusammengelegt=klein_n, ohne_zugang_zusammengelegt=ohne_zug, streifen_zusammengelegt=streifen)
    return NU, G, GS, info


def grenzen(G, M, tol=0.6):
    """Grenzen zwischen zwei Grundstücken als Linien in Metern, jede gemeinsame Grenze einmal: Umriss je Grundstück auf halber Feldbreite (find_contours),
    vereinfacht (approximate_polygon, tol Felder); davon nur die Stücke, hinter denen ein Grundstück mit größerer Nummer liegt. Fronten zur Straße zeichnet
    schon der Gehweg. Nur Darstellung (Karte M, Boden, Planbild); maßgeblich bleiben die Felder."""
    from skimage.measure import find_contours, approximate_polygon
    out = []; objs = ndi.find_objects(G); H, W = G.shape
    for i_, sl in enumerate(objs, start=1):
        if sl is None: continue
        j0, j1, i0, i1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        m = np.pad((G[j0:j1, i0:i1] == i_).astype(float), 1)                # m[r, c] gehört zu G[j0 + r − 1, i0 + c − 1]
        def zelle(y, x):
            jj, ii = j0 + int(round(y)) - 1, i0 + int(round(x)) - 1
            return G[jj, ii] if 0 <= jj < H and 0 <= ii < W else 0
        def meter(y, x): return [round((i0 + x - 1 + .5) * M, 2), round((j0 + y - 1 + .5) * M, 2)]
        for c in find_contours(m, .5):
            c = approximate_polygon(c, tol)
            for (ya, xa), (yb, xb) in zip(c, c[1:]):
                l = math.hypot(xb - xa, yb - ya)
                if l < 1e-6: continue
                n = max(1, int(math.ceil(l / .5))); ny, nx = (xb - xa) / l, -(yb - ya) / l        # Normale; die Seite, die nicht zum Grundstück gehört, ist außen
                lauf = None
                for k in range(n + 1):
                    if k < n:
                        f = (k + .5) / n; y = ya + (yb - ya) * f; x = xa + (xb - xa) * f
                        aussen = [z for z in (zelle(y + ny * .6, x + nx * .6), zelle(y - ny * .6, x - nx * .6)) if z != i_]
                        zeigen = bool(aussen) and aussen[0] > i_
                    else: zeigen = False
                    if zeigen:
                        pa = (ya + (yb - ya) * k / n, xa + (xb - xa) * k / n); pb = (ya + (yb - ya) * (k + 1) / n, xa + (xb - xa) * (k + 1) / n)
                        lauf = [pa, pb] if lauf is None else [lauf[0], pb]
                    elif lauf is not None:
                        out.append(meter(*lauf[0]) + meter(*lauf[1])); lauf = None
    return out
