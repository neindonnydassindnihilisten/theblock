#!/usr/bin/env python3
# THE BLOCK – Karte 3, Lieferung A, zweiter Teil: Flächenplan (Nutzung je Baulandfeld) und Grundstücke (15.11.2026).
# Vorbild: SB6 (Breiten je Nutzung), SB8, SB9, SB10 (Nutzung je Viertel), SB5 (Teilung, ab dem Nachbau aus teilung.py), SB12 (Linien) – docs/plan/stadtbau-regeln.md
# Aufgerufen von gen.py nach dem Netz und den Sonderflächen. Ändert keine Felder (T); schreibt Nutzung und Grundstück je Feld.
# Regeln:
#   - Nutzung je Viertel (Tabelle VIERTEL); Nordvorstadt: Blöcke an Haupt- und Sammelstraßen Gründerzeit, Blöcke in einem Nutzungsbereich der Lage
#     (lage.json, nutzungsbereiche: Siedlung der 30er, kartenregeln P9) Siedlung, sonst Gründerzeit. Sonderflächen je ein Grundstück.
#   - „front“: Teilung nach Vorbild aus teilung.py (seit 15.11.2026, Auftrag 14:42; ersetzt „jedes Feld zur nächsten Straße“, F45): zwei Hausreihen mit
#     Rückgrenze in der Mitte, Seitengrenzen rechtwinklig zur eigenen Front, Breiten streuen in min–max, kurze Seiten ab 55 m mit eigenen Grundstücken.
#     Linien aus teilung.linien (F44); dazu nur die Grenzen zwischen verschiedenen Blöcken (Sonderfläche, Platte) aus dem Umriss.
#   - „ganz“: der ganze Block ist ein Grundstück (Platte: Wohnhof; Sonderflächen).
#   - Aufräumen: abgetrennte Stücke und Grundstücke unter der Mindestfläche gehen an den Nachbarn mit der längsten gemeinsamen Grenze.
# Bauland ist T == 8 ohne Plätze (Markt, Platz der Korbfreunde liegen auch als 8 in den Feldern).
import math, collections
import numpy as np
from scipy import ndimage as ndi
import teilung

# code, Name, Teilung, Breite an der Straße min / Ziel / max (m), Farbe (Karte und Boden), Vorbild
NUTZUNGEN = [
    dict(code=30, n='Giebelhäuser der Altstadt', teilung='front', min=6, ziel=8, max=11, farbe=[226, 196, 160], vorbild='Hansestadt: Giebelhäuser 6–9 m breit, tief, Hof hinten (Stralsund, Wismar)'),
    dict(code=31, n='Gründerzeit-Blockrand', teilung='front', min=12, ziel=18, max=26, farbe=[222, 205, 170], vorbild='Mietshäuser um 1900, 15–22 m Front, Seitenflügel und Hinterhof'),
    dict(code=32, n='Altbau der Hafenvorstadt', teilung='front', min=10, ziel=15, max=22, farbe=[218, 192, 168], vorbild='dichter, älterer Altbau an der Landstraße, schmaler als Gründerzeit'),
    dict(code=33, n='Siedlung der 30er', teilung='front', min=11, ziel=15, max=20, farbe=[205, 214, 168], vorbild='Kleinsiedlung Rostock-Reutershagen (Bebauungsplan, art/vorbilder/reutershagen-1115): ein kleines Haus je Grundstück, vorn Vorgarten, hinten Nutzgarten; Grundstücke 1 : 3 bis 1 : 5; Siedlerstelle bis hinunter auf 600 m² (Wolf 1932, Vorstädtische Kleinsiedlung in Gesetz und Praxis), Freital 1 000–1 800 m²; Breite 11–20 m (eigene Wahl aus 1 : 3 bis 1 : 5)'),
    dict(code=34, n='Wohnhof der 50er', teilung='ganz', min=0, ziel=0, max=0, farbe=[214, 210, 190], vorbild='Reutershagen I (1953–1957, Luftbild art/vorbilder/reutershagen-1115): Riegel am Blockrand um einen grünen Hof, Ecklücken, Eckbau mit Läden; ein Grundstück je Block (Entscheidung 15.11., 16:00)'),
    dict(code=35, n='Platte (Wohnhof)', teilung='ganz', min=0, ziel=0, max=0, farbe=[200, 200, 206], vorbild='Riegel um einen Hof; ein Grundstück je Hof'),
    dict(code=36, n='Gewerbe', teilung='front', min=35, ziel=55, max=90, farbe=[200, 190, 205], vorbild='Baumarkt, Autohändler, Lager nach 1990: große Grundstücke mit Hof und Parkplatz'),
    dict(code=37, n='Hafen', teilung='front', min=50, ziel=80, max=130, farbe=[190, 196, 205], vorbild='Hallen, Werft, Lagerplätze'),
    dict(code=38, n='Speicher', teilung='front', min=18, ziel=28, max=40, farbe=[210, 180, 150], vorbild='Speicher am Kai, um 1900, 20–35 m breit'),
    dict(code=39, n='Sonderfläche', teilung='ganz', min=0, ziel=0, max=0, farbe=[230, 160, 150], vorbild='Rathaus, Kirche, Museum, Hospital, Flohmarkt, Kaserne, Krankenhaus, Fabrik'),
]
NUTZ = {u['code']: u for u in NUTZUNGEN}
VIERTEL = {'Altstadt': 30, 'Ostvorstadt': 31, 'Nordvorstadt': 31, 'Hafenvorstadt mit der Meile': 32, 'Bahnhofsviertel': 34, 'Platte West': 35, 'Platte Ost': 35,
           'Gewerbe am Güterbahnhof': 36, 'Hafen West': 37, 'Stadthafen': 38}
BEREICH_CODE = {'Siedlung der 30er': 33}


def _segs_von(p):
    a = np.array(p, float); return a[:-1], a[1:]


def plan(T, VI, L, strassen, platz_masken, sonder, X, Y, M):
    # Vorbild: SB6, SB8, SB9, SB10; Teilung SB5 (Nachbau nach F45); 50er als Wohnhof und Siedlung nach Reutershagen (SB8b, SB9)
    N = T.shape[0]
    PL = np.zeros_like(T, bool)
    for pm in platz_masken: PL |= pm
    BAU = (T == 8) & ~PL
    NU = np.zeros(T.shape, np.uint8); G = np.zeros(T.shape, np.int32); GS = []; nid = [0]
    vnamen = [v['n'] for v in L['viertel']]
    # Kanten, an denen Grundstücke liegen: alle Straßen außer Schnellstraße (kein Zugang, S2); dazu die Kanten der Plätze (Häuser am Markt)
    kanten = [dict(n=s['n'], kl=s['kl'], p=s['p'], w=s['w'], sw=s['sw']) for s in strassen if s['kl'] != 'schnell' and len(s['p']) >= 2]
    for pl in L.get('plaetze', []): kanten.append(dict(n=pl['n'], kl='platz', p=list(pl['p']) + [pl['p'][0]], w=0.0, sw=0.0))
    BAND = [dict(p=s['p'], r=s['w'] / 2 + s['sw']) for s in strassen if len(s['p']) >= 2]      # sichtbare Straßenbänder (auch Schnellstraße) – Grenzlinien enden davor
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

    GRUPPEN = []                                            # je Straßenseite eines Blocks: Kante, Seite, Anfang, Breite, Zahl der Grundstücke (für die Grenzlinien)
    def neues(code, viertel, cells, gruppe=None, **kw):
        nid[0] += 1; i_ = nid[0]; G[cells] = i_                  # cells: Maske oder (Zeilen, Spalten)
        if gruppe is None: GRUPPEN.append(dict(id=len(GRUPPEN) + 1, kante=-1)); gruppe = len(GRUPPEN)
        kw['gruppe'] = gruppe
        GS.append(dict(id=i_, nutzung=code, viertel=viertel, **kw)); return i_

    ZUG0 = ndi.binary_dilation(np.isin(T, (1, 2)) | PL)                # Felder neben Fahrbahn, Gehweg oder Platz (Front)
    TLIN = []                                                          # Linien der Teilung (teilung.linien), Meter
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
            # Vorbild: SB5, SB6 – Teilung nach Vorbild (teilung.py); Straßenstücke, die wirklich am Block liegen (Abstand unter Band + 6 m zu einem Frontfeld)
            jj, ii = np.nonzero(blk); px = X[jj, ii]; py = Y[jj, ii]
            x0, x1, y0, y1 = px.min() - 40, px.max() + 40, py.min() - 40, py.max() + 40
            sel = ~((np.maximum(SA[:, 0], SB[:, 0]) < x0) | (np.minimum(SA[:, 0], SB[:, 0]) > x1) | (np.maximum(SA[:, 1], SB[:, 1]) < y0) | (np.minimum(SA[:, 1], SB[:, 1]) > y1))
            a = SA[sel]; b = SB[sel]; kk = SK[sel]
            fr_ = blk[jj, ii] & ZUG0[jj, ii]
            if not len(a) or not fr_.any(): neues(code, vn, blk, strasse='', front=0.0); continue
            fx, fy = px[fr_], py[fr_]; d = b - a; l2 = np.maximum((d * d).sum(1), 1e-9)
            t = np.clip(((fx[:, None] - a[None, :, 0]) * d[None, :, 0] + (fy[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
            dist = np.hypot(fx[:, None] - a[None, :, 0] - t * d[None, :, 0], fy[:, None] - a[None, :, 1] - t * d[None, :, 1])
            r_k = np.array([kanten[k_]['w'] / 2 + kanten[k_]['sw'] for k_ in kk]); nah = dist.min(0) < r_k + 6
            if not nah.any(): neues(code, vn, blk, strasse='', front=0.0); continue
            segs = np.c_[a[nah], b[nah]]; kk_n = kk[nah]
            nr, reihen = teilung.teile(blk, X, Y, ZUG0, segs, u, M)
            nr = teilung.keile_weg(nr, blk, X, Y, M)
            TLIN.extend(teilung.linien(np.where(blk, nr, 0), reihen, X, Y, M))
            GRUPPEN.append(dict(id=len(GRUPPEN) + 1, kante=-1, block=True)); gr_ = len(GRUPPEN)
            # je Grundstück: Straße der Front (häufigste nächste Kante seiner Frontfelder), Tiefe (weitester Abstand zur Straße)
            # nächste Straße nach ihrem Band (an Ecken nicht die schmale Querstraße)
            wn = np.argmin(dist[:, nah] - r_k[nah][None, :], 1); kan_f = kk_n[wn]; nr_f = nr[jj[fr_], ii[fr_]]
            dvn = (segs[:, 2:] - segs[:, :2])[wn]; dvn = dvn / np.maximum(np.linalg.norm(dvn, axis=1), 1e-9)[:, None]
            for q in range(1, int(nr.max()) + 1):
                m_ = nr[jj, ii] == q
                if not m_.any(): continue
                rr = next((r for r in reihen if q in r['ids']), None)
                # Straße des Grundstücks = die Front seiner Reihe (parallel zur Richtung der Reihe), nicht die Querstraße am Eckgrundstück
                sel_q = nr_f == q
                if rr is not None and sel_q.any():
                    par_q = np.abs(dvn[sel_q] @ np.array(rr['u'])) > math.cos(math.radians(30))
                    kf = kan_f[sel_q][par_q] if par_q.any() else kan_f[sel_q]
                else: kf = kan_f[sel_q]
                k_st = int(np.bincount(kf).argmax()) if len(kf) else -1
                # liegt das Grundstück an seiner Reihenstraße nur mit einem Stück unter 0,6 × min (Eck- oder Kopfgrundstück), zählt die Straße mit der
                # längsten Front (sonst misst F4/F8 die Breite an der falschen Straße)
                if k_st >= 0 and (kf == k_st).sum() * M < .6 * u['min'] and sel_q.any():
                    k_st = int(np.bincount(kan_f[sel_q]).argmax())
                st = kanten[k_st]['n'] if k_st >= 0 else ''; br = r_br = rr['breiten'][rr['ids'].index(q)] if rr else 0.0
                tiefe_ = float(np.hypot(px[m_][:, None] - fx[None, nr_f == q], py[m_][:, None] - fy[None, nr_f == q]).min(1).max()) + M if (nr_f == q).any() else 0.0
                neues(code, vn, (jj[m_], ii[m_]), gruppe=gr_, strasse=st, front=round(br, 1), tiefe=round(tiefe_, 1), teilung=True)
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
            # Streifen an den Nachbarn: gehörte zur alten Regel; mit der Teilung nach Vorbild (Breiten in min–max) entstünden so L-förmige Grundstücke
            # (gefunden 15.11., Probe der Teilung: Zeilen der 50er) – deshalb nur noch für Grundstücke, die die Teilung nicht kennt
            if runde == 0 and f_ is not None and f_ < .6 * NUTZ[g['nutzung']]['min'] and not g.get('teilung'):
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
    grp_von = np.zeros(nid[0] + 1, np.int32)
    for g in GS: grp_von[g['id']] = g['gruppe']
    GRP = grp_von[G]
    return NU, G, GS, info, dict(GRP=GRP, gruppen=GRUPPEN, kanten=kanten, band=BAND, teilung=TLIN)


def _bandmaske(band, H, W, M, f=4):
    """Sichtbare Straßenbänder auf einem feinen Raster (f Bildpunkte je Feld): Abstand zur Mittellinie unter halber Breite + Gehweg."""
    R = np.zeros((H * f, W * f), bool); c = (np.arange(W * f) + .5) * M / f
    for st in band:
        r = st['r']
        for a_, b_ in zip(st['p'], st['p'][1:]):
            x0, x1 = min(a_[0], b_[0]) - r - 1, max(a_[0], b_[0]) + r + 1; y0, y1 = min(a_[1], b_[1]) - r - 1, max(a_[1], b_[1]) + r + 1
            i0, i1, j0, j1 = max(int(x0 / M * f), 0), min(int(x1 / M * f) + 1, W * f), max(int(y0 / M * f), 0), min(int(y1 / M * f) + 1, H * f)
            if i1 <= i0 or j1 <= j0: continue
            xs, ys = np.meshgrid(c[i0:i1], c[j0:j1]); dx, dy = b_[0] - a_[0], b_[1] - a_[1]; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((xs - a_[0]) * dx + (ys - a_[1]) * dy) / l2, 0, 1)
            R[j0:j1, i0:i1] |= np.hypot(xs - a_[0] - t * dx, ys - a_[1] - t * dy) < r
    return R


def grenzen(G, geo, M):
    # Vorbild: SB12 (Linien aus der Regel)
    """Grenzlinien der Grundstücke in Metern (nur Darstellung: Boden, Karte M, Planbild; maßgeblich bleiben die Felder). Seit 15.11.2026 (Auftrag 14:42):
      (1) die Linien der Teilung aus der Regel (teilung.linien: Seitengrenzen, Rückgrenze, Kopflinie) – weg, wo nach dem Aufräumen zusammengelegt wurde;
      (2) Grenzen zwischen verschiedenen Blöcken (Sonderfläche, Platte, Viertel) aus dem Umriss, vereinfacht;
      (3) alles, was im sichtbaren Straßenband liegt, fällt weg (Grenzen enden an der Gehwegkante)."""
    from skimage.measure import find_contours, approximate_polygon
    GRP = geo['GRP']; H, W = G.shape; f = 4; BM = _bandmaske(geo['band'], H, W, M, f)
    def zelle(A, x, y):
        i, j = int(x / M), int(y / M)
        return A[j, i] if 0 <= j < H and 0 <= i < W else 0
    from matplotlib.path import Path as _Pa
    PLP = [_Pa(k['p']) for k in geo['kanten'] if k['kl'] == 'platz']
    def im_band(x, y):                                                 # im Straßenband oder auf einem Platz (Markt)
        i, j = int(x / M * f), int(y / M * f)
        return (0 <= j < H * f and 0 <= i < W * f and BM[j, i]) or any(pp.contains_point((x, y), radius=.3) for pp in PLP)
    roh = []
    # (1) Linien der Teilung aus der Regel (teilung.linien, F44); weg, wo nach dem Aufräumen links und rechts dasselbe Grundstück liegt (zusammengelegt)
    for x0, y0, x1, y1 in geo.get('teilung', []):
        l = math.hypot(x1 - x0, y1 - y0)
        if l < 1: continue
        t_ = np.array([(x1 - x0) / l, (y1 - y0) / l]); n_ = np.array([-t_[1], t_[0]]); proben = 0; gleich = 0
        for q in np.linspace(.15, .85, 5):
            P_ = np.array([x0, y0]) + t_ * l * q; a_ = zelle(G, *(P_ + n_ * 1.6)); b_ = zelle(G, *(P_ - n_ * 1.6))
            if a_ > 0 and b_ > 0: proben += 1; gleich += a_ == b_
        if proben and gleich > proben / 2: continue
        roh.append([float(x0), float(y0), float(x1), float(y1)])
    # (2) Grenzen zwischen verschiedenen Blöcken (Sonderfläche, Platte, Viertel): Umriss je Gruppe (eine Gruppe je Block), vereinfacht, jede gemeinsame Grenze einmal
    objs = ndi.find_objects(GRP)
    for gid, sl in enumerate(objs, start=1):
        if sl is None: continue
        j0, j1, i0, i1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        m = np.pad((GRP[j0:j1, i0:i1] == gid).astype(float), 1)
        for c in find_contours(m, .5):
            c = approximate_polygon(c, .7)      # 0,7 Felder: gerade genug, und nah an der Grenze der Felder (F11)
            for (ya, xa), (yb, xb) in zip(c, c[1:]):
                l = math.hypot(xb - xa, yb - ya)
                if l < 1e-6: continue
                # je Stück entscheiden (nicht je Probe – sonst gestrichelt an schrägen Treppen): häufigste andere Gruppe 0,6–1,5 Felder neben dem Stück
                ny, nx = (xb - xa) / l, -(yb - ya) / l; zaehl = collections.Counter()
                for kk in range(max(2, int(l * 2))):
                    fy = ya + (yb - ya) * (kk + .5) / max(2, int(l * 2)); fx = xa + (xb - xa) * (kk + .5) / max(2, int(l * 2))
                    for off in (.6, 1.0, 1.5):
                        for sg in (1, -1):
                            jj, ii = j0 + int(round(fy + sg * ny * off)) - 1, i0 + int(round(fx + sg * nx * off)) - 1
                            if 0 <= jj < H and 0 <= ii < W and GRP[jj, ii] not in (0, gid): zaehl[int(GRP[jj, ii])] += 1
                if not zaehl: continue
                ander, cnt = zaehl.most_common(1)[0]
                if ander < gid or cnt < max(2, int(l)): continue
                roh.append([(i0 + xa - 1 + .5) * M, (j0 + ya - 1 + .5) * M, (i0 + xb - 1 + .5) * M, (j0 + yb - 1 + .5) * M])
    # (2b) offene Grundflächen schließen (Meldung 17:58, Bild 1), vor dem Abschneiden – ergänzte Linien enden dann auch genau an der Gehwegkante
    roh, n_neu = _schliessen(roh, G, geo, M)
    print('Grenzlinien: %d Linien für offene Grundflächen ergänzt' % n_neu)
    # (3) im Straßenband abschneiden – genau an der Gehwegkante: Übergang zwischen zwei Proben (0,5 m) halbiert, Band genau gerechnet
    #     (das feine Raster BM hat 0,75 m Bildpunkte; damit endeten Linien bis 1 m vor der Kante, Frage 15.11., 16:00 „Lücken“)
    BS = np.array([[a_[0], a_[1], b_[0], b_[1], st['r']] for st in geo['band'] for a_, b_ in zip(st['p'], st['p'][1:])], float)
    out = []
    for x0, y0, x1, y1 in roh:
        sel = BS[(np.minimum(BS[:, 0], BS[:, 2]) - BS[:, 4] < max(x0, x1) + 2) & (np.maximum(BS[:, 0], BS[:, 2]) + BS[:, 4] > min(x0, x1) - 2)
                 & (np.minimum(BS[:, 1], BS[:, 3]) - BS[:, 4] < max(y0, y1) + 2) & (np.maximum(BS[:, 1], BS[:, 3]) + BS[:, 4] > min(y0, y1) - 2)] if len(BS) else BS
        def drin(x, y):
            if len(sel):
                dx, dy = sel[:, 2] - sel[:, 0], sel[:, 3] - sel[:, 1]; l2 = np.maximum(dx * dx + dy * dy, 1e-9)
                t = np.clip(((x - sel[:, 0]) * dx + (y - sel[:, 1]) * dy) / l2, 0, 1)
                if (np.hypot(x - sel[:, 0] - t * dx, y - sel[:, 1] - t * dy) < sel[:, 4]).any(): return True
            return any(pp.contains_point((x, y), radius=.3) for pp in PLP)
        l = math.hypot(x1 - x0, y1 - y0); n = max(1, int(l / .5))
        def pkt(s_): return (x0 + (x1 - x0) * s_, y0 + (y1 - y0) * s_)
        def kante(s_a, s_b):                                             # s_a draußen, s_b drin: Übergang halbieren
            for _ in range(12):
                m_ = (s_a + s_b) / 2
                if drin(*pkt(m_)): s_b = m_
                else: s_a = m_
            return s_a
        zust = [drin(*pkt(kk / n)) for kk in range(n + 1)]; lauf = None
        for kk in range(n + 1):
            if not zust[kk]:
                if lauf is None: lauf = [kante(kk / n, (kk - 1) / n) if kk > 0 else 0.0, kk / n]
                else: lauf[1] = kk / n
            elif lauf is not None:
                lauf[1] = kante((kk - 1) / n, kk / n)
                if (lauf[1] - lauf[0]) * l > .5: out.append([round(v, 2) for v in (*pkt(lauf[0]), *pkt(lauf[1]))])
                lauf = None
        if lauf is not None and (lauf[1] - lauf[0]) * l > .5: out.append([round(v, 2) for v in (*pkt(lauf[0]), *pkt(lauf[1]))])
    return out


def _offen(seg, G, band, M, f=6):
    """Offene Grundflächen (wie Prüfung F15, aber hier im Generator): feines Raster 0,5 m, Wände = Linien (aufgedickt) und das sichtbare
    Straßenband; gefüllt wird nur Bauland. Gibt (Flächennummern je Bildpunkt, Grundstück je Bildpunkt, Liste offener Flächen) zurück."""
    from skimage.draw import line as _line
    H, W = G.shape; Hf, Wf = H * f, W * f
    wand = np.zeros((Hf, Wf), bool)
    for g in seg:
        r0, c0, r1, c1 = [int(v / M * f) for v in (g[1], g[0], g[3], g[2])]
        rr, cc = _line(min(max(r0, 0), Hf - 1), min(max(c0, 0), Wf - 1), min(max(r1, 0), Hf - 1), min(max(c1, 0), Wf - 1)); wand[rr, cc] = True
    wand = ndi.binary_dilation(wand, np.ones((3, 3), bool))
    cf = (np.arange(max(Hf, Wf)) + .5) * M / f
    for st in band:
        r = st['r']
        for a, b in zip(st['p'], st['p'][1:]):
            i0, i1 = max(int((min(a[0], b[0]) - r) / M * f), 0), min(int((max(a[0], b[0]) + r) / M * f) + 1, Wf)
            j0, j1 = max(int((min(a[1], b[1]) - r) / M * f), 0), min(int((max(a[1], b[1]) + r) / M * f) + 1, Hf)
            if i1 <= i0 or j1 <= j0: continue
            xs, ys = np.meshgrid(cf[i0:i1], cf[j0:j1]); dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((xs - a[0]) * dx + (ys - a[1]) * dy) / l2, 0, 1)
            wand[j0:j1, i0:i1] |= np.hypot(xs - a[0] - t * dx, ys - a[1] - t * dy) < r
    Gf = np.repeat(np.repeat(G, f, 0), f, 1)
    lab, n = ndi.label((Gf > 0) & ~wand)
    rand = np.zeros((Hf, Wf), bool)
    for dj, di in ((0, 1), (1, 0)):
        a_ = Gf[:Hf - dj, :Wf - di] != Gf[dj:, di:]; rand[:Hf - dj, :Wf - di] |= a_; rand[dj:, di:] |= a_
    kern = (ndi.distance_transform_edt(~rand) > 2.0 / M * f) & (lab > 0)
    key = lab[kern].astype(np.int64) * 10000000 + Gf[kern]
    u, c = np.unique(key, return_counts=True); je = collections.defaultdict(list)
    for k_, n_ in zip(u, c):
        if n_ >= 8.0 / (M / f) ** 2: je[int(k_ // 10000000)].append(int(k_ % 10000000))
    return lab, Gf, {k_: L_ for k_, L_ in je.items() if len(L_) >= 2}


def _schliessen(out, G, geo, M, f=6):
    # Vorbild: SB12 (Linien schließen an), SB5 – Meldung 15.11., 17:58, Bild 1: „Grundflächen, die ohne Abgrenzung in eine andere Grundfläche münden“
    """Schließt offene Grundflächen: Wo zwei Grundstücke in einer von Linien umschlossenen Fläche liegen, fehlt zwischen ihnen ein Stück Grenze.
    Dieses Stück wird wie die Rückgrenzen in teilung.linien als Ausgleichsgerade über ihre gemeinsame Feldgrenze gelegt (bei Knick zwei Geraden)
    und an beiden Enden auf die nächste Linie gezogen (Schnitt der Verlängerung bis 4 m, sonst nächster Punkt bis 3 m). Höchstens drei Runden."""
    out = [list(g) for g in out]; neu_n = 0
    for _runde in range(3):
        lab, Gf, offen = _offen(out, G, geo['band'], M, f)
        if not offen: break
        # je offene Fläche: alle Grundstücke mit Kern darin; zwischen je zwei davon, die aneinandergrenzen, die ganze gemeinsame Feldgrenze
        # (auch die Stücke, an denen schon eine Linie liegt – die Lücke ist oft nur 1–2 m breit, zu wenig für eine Gerade; gefunden 15.11. nach 18:02)
        Hf, Wf = Gf.shape; paare = collections.defaultdict(list); sl = ndi.find_objects(lab)
        for k_, gs_ in offen.items():
            s0 = sl[k_ - 1]; pad = int(10 / M * f)
            j0, j1, i0, i1 = max(s0[0].start - pad, 0), min(s0[0].stop + pad, Hf), max(s0[1].start - pad, 0), min(s0[1].stop + pad, Wf)
            sub = Gf[j0:j1, i0:i1]; gs_ = set(gs_) | {int(v) for v, n_ in zip(*np.unique(Gf[s0][lab[s0] == k_], return_counts=True)) if v > 0 and n_ >= 4}   # auch kleine Grundstücke ohne Kern: durch sie läuft die Lücke oft
            for dj, di in ((0, 1), (1, 0)):
                A_, B_ = sub[:sub.shape[0] - dj, :sub.shape[1] - di], sub[dj:, di:]
                m = (A_ != B_) & np.isin(A_, list(gs_)) & np.isin(B_, list(gs_))
                yy, xx = np.nonzero(m)
                for a, b, y_, x_ in zip(A_[yy, xx], B_[yy, xx], yy, xx):
                    paare[(min(a, b), max(a, b))].append(((x_ + i0 + .5 + di / 2) * M / f, (y_ + j0 + .5 + dj / 2) * M / f))
        neu = []
        for (a, b), pts in paare.items():
            Q = np.unique(np.round(np.array(pts), 3), axis=0)
            if len(Q) < 6 or np.ptp(Q[:, 0]) + np.ptp(Q[:, 1]) < 2: continue
            c, d, t0, t1 = teilung._gerade(Q)
            if np.abs((Q - c) @ np.array([-d[1], d[0]])).max() <= 2.0: neu.append(([*(c + (t0 - .5) * d), *(c + (t1 + .5) * d)], (int(a), int(b))))
            else: neu += [(g_, (int(a), int(b))) for g_ in (teilung._knick(Q, M) or [])]
        if not neu: break
        def trennt(g, a, b):                                   # liegt die Linie wirklich zwischen a und b? (Proben 1,6 m links und rechts)
            g = np.array(g, float); L = np.linalg.norm(g[2:] - g[:2])
            if L < 1: return False
            t = (g[2:] - g[:2]) / L; n = np.array([-t[1], t[0]]); ok = 0; k = 0
            for q in np.linspace(.15, .85, 7):
                P = g[:2] + t * L * q; u = [G[int(np.clip((P + sg * n * 1.6)[1] / M, 0, G.shape[0] - 1)), int(np.clip((P + sg * n * 1.6)[0] / M, 0, G.shape[1] - 1))] for sg in (1, -1)]
                k += 1; ok += {int(u[0]), int(u[1])} == {a, b}
            return ok >= .6 * k
        neu = [(g, a, b) for g, (a, b) in neu if trennt(g, a, b)]
        if not neu: break
        alt = np.array(out, float)
        rest = []
        for g, a, b in neu:                                    # liegt eine bestehende Linie fast genau darauf, wird sie verlängert statt verdoppelt
            g = np.array(g, float); d = g[2:] - g[:2]; d /= max(np.linalg.norm(d), 1e-9); verl = False
            for k_, h in enumerate(out):
                h = np.array(h, float); Lh = np.linalg.norm(h[2:] - h[:2])
                if Lh < 1: continue
                dh = (h[2:] - h[:2]) / Lh; nh = np.array([-dh[1], dh[0]])
                if abs(float(d @ dh)) < math.cos(math.radians(10)) or max(abs(float((g[:2] - h[:2]) @ nh)), abs(float((g[2:] - h[:2]) @ nh))) > 1.5: continue
                t_ = sorted([float((g[:2] - h[:2]) @ dh), float((g[2:] - h[:2]) @ dh)])
                if t_[0] > Lh + 8 or t_[1] < -8: continue
                g = np.array([*(h[:2] + t_[0] * dh), *(h[:2] + t_[1] * dh)]); break      # genau auf die Gerade der bestehenden Linie legen (keine Doppellinie)
            rest.append(g)
        alt = np.array(out, float)
        for g in rest:
            g = np.array(g, float)
            for e in (0, 1):
                p_ = g[:2] if e == 0 else g[2:]; q_ = g[2:] if e == 0 else g[:2]; d_ = (p_ - q_) / max(np.linalg.norm(p_ - q_), 1e-9)
                best = None
                for h in alt:
                    hc, hf = h[:2], h[2:]; Lh = np.linalg.norm(hf - hc)
                    if Lh < 1 or min(np.linalg.norm(hc - p_), np.linalg.norm(hf - p_)) > Lh + 6: continue
                    dh = (hf - hc) / Lh; s_ = teilung._schnitt(p_, d_, hc, dh)
                    if s_ is not None and -4 <= s_ <= 4:
                        th = float((p_ + s_ * d_ - hc) @ dh)
                        if -.3 <= th <= Lh + .3 and (best is None or abs(s_) < best[0]): best = (abs(s_), p_ + s_ * d_)
                if best is None:
                    for h in alt:
                        hc, hf = h[:2], h[2:]; Dh = hf - hc; tq = float(np.clip((p_ - hc) @ Dh / max(Dh @ Dh, 1e-9), 0, 1)); q = hc + tq * Dh
                        dq = float(np.linalg.norm(q - p_))
                        if dq <= 3 and (best is None or dq < best[0]): best = (dq, q)
                if best is not None:
                    if e == 0: g[:2] = best[1]
                    else: g[2:] = best[1]
            out.append([round(float(v), 2) for v in g]); neu_n += 1
    return out, neu_n
