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
import math, collections, os
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
import teilung
import geometrie as GEO
import netz as NETZ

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
    POLY = []                                               # SB15 (Auftrag 16.11., 12:51): Flächen als Vielecke – (vorläufige Nummer, Felder, Vielecke); am Ende der endgültigen Nummer zugeordnet
    def _feld_umriss(cells):
        from skimage.measure import find_contours, approximate_polygon
        m_ = np.zeros(T.shape, float); m_[cells] = 1
        cs = find_contours(np.pad(m_, 1), .5)                          # Stufe 0,5 zwischen Feldmitten = Feldkante; nur Rückfall, wo kein Umriss bis zur Gehwegkante gelingt
        return [np.c_[(approximate_polygon(c, .05)[:, 1] - .5) * M, (approximate_polygon(c, .05)[:, 0] - .5) * M] for c in cs if len(c) >= 4]
    def neues(code, viertel, cells, gruppe=None, polys=None, **kw):
        nid[0] += 1; i_ = nid[0]; G[cells] = i_                  # cells: Maske oder (Zeilen, Spalten)
        if polys is not None: POLY.append((i_, np.nonzero(G == i_) if not isinstance(cells, tuple) else cells, [np.asarray(q, float) for q in polys if len(q) >= 3]))
        if gruppe is None: GRUPPEN.append(dict(id=len(GRUPPEN) + 1, kante=-1)); gruppe = len(GRUPPEN)
        kw['gruppe'] = gruppe
        GS.append(dict(id=i_, nutzung=code, viertel=viertel, **kw)); return i_

    ZUG0 = ndi.binary_dilation(np.isin(T, (1, 2)) | PL)                # Felder neben Fahrbahn, Gehweg oder Platz (Front)
    TLIN = []                                                          # Linien der Teilung (teilung.linien), Meter
    TGEO = []                                                          # Linien der Teilung als Geometrie (geometrie.linien), Meter – stehen ohne Nachrechnen
    GEOINFO = dict(bloecke=0, ohne_umriss=0, ohne_felder=0, luecke_m2=0.0, doppelt_m2=0.0, streifen=0, ohne_strasse=0, stellen=[])
    GEO.setze(strassen, [pl['p'] for pl in L.get('plaetze', [])]); GEO.VARIANTE = os.environ.get('TEILUNG', 'A'); GEOINFO['variante'] = GEO.VARIANTE
    ZONE_OK = np.isin(T, (1, 2)) | PL                                  # Umriss wächst nur in Fahrbahn, Gehweg und Plätze (nicht in Grün oder den Nachbarblock)
    # 1. Sonderflächen: je ein Grundstück
    SMASK = np.zeros(T.shape, bool)
    for sf in sonder:
        r = NETZ.sonder_maske(sf, X, Y, BAU)                         # Grundstück bis an Gehweg und Platz (Auftrag 16.11., 01:56)
        SMASK |= r
        # SB15: Vieleck der Sonderfläche – an Straßenseiten die gerade Kante der Grundfläche (der Keil bis zum Bordstein ist Gehweg), an Nachbar- und Platzseiten
        # die Kante der Felder (dort grenzt der Nachbarblock bzw. der Markt auf dem Raster an)
        jr, ir = np.nonzero(r); fx0, fx1, fy0, fy1 = ir.min() * M, (ir.max() + 1) * M, jr.min() * M, (jr.max() + 1) * M
        gx0, gy0, gx1, gy1 = sf['grund']; art = {s_[0]: s_[1] for s_ in sf.get('seiten', [])}; strasse_ = lambda nm: art.get(nm) in ('bestehend', 'neu')
        qx0 = gx0 if strasse_('West') else fx0; qx1 = gx1 if strasse_('Ost') else fx1; qy0 = gy0 if strasse_('Nord') else fy0; qy1 = gy1 if strasse_('Süd') else fy1
        neues(39, sf['viertel'], r, sonder=sf['n'], strasse='', front=0.0, polys=[[[qx0, qy0], [qx1, qy0], [qx1, qy1], [qx0, qy1]]])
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
                Pg, _ = GEO.umriss(blk, ZONE_OK, M)                      # SB15: Umriss bis zur Gehwegkante wie bei der Teilung
                neues(code, vn, blk, strasse='', front=0.0, polys=[Pg] if len(Pg) >= 3 else _feld_umriss(blk)); continue
            # Vorbild: SB5, SB6, SB12 – Teilung als reine Geometrie (geometrie.py, Auftrag 15.11.2026, 21:05; Probe probe-geometrie.png abgenommen):
            # Vielecke bis zur Gehwegkante, gerade Schnitte; jedes Feld gehört zum Grundstück, das seinen Mittelpunkt enthält; Linien sind die Kanten der Vielecke.
            # Fassung 4 (Auftrag 15.11., 22:50): Tiefe höchstens 35 m im Blockrand, Reste als Hof oder an den Nachbarn, Keile an den Nachbarn.
            # Ein Grundstück kann aus mehreren Vielecken bestehen. TEILUNG=B (Umgebung) baut die Vergleichsfassung mit Gasse und Mindesttiefe.
            jj, ii = np.nonzero(blk); seed = int(abs(ii.mean() * M * 7.0 + jj.mean() * M * 13.0))
            P_, tl = GEO.teile_block4(blk, ZONE_OK, u, M, seed)
            if len(P_) < 3 or not tl: neues(code, vn, blk, strasse='', front=0.0, polys=_feld_umriss(blk)); GEOINFO['ohne_umriss'] += 1; continue
            GEOINFO['bloecke'] += 1
            m_ = GEO.messen4(P_, tl, u)
            for k_ in ('luecke', 'doppelt', 'streifen', 'ohne_strasse', 'tief', 'gross', 'keile', 'breit', 'flach', 'hoefe', 'gaenge', 'gassen', 'hof_keil', 'quer', 'quer_ok'): GEOINFO[k_] = GEOINFO.get(k_, 0) + m_[k_]
            GEOINFO['hof_max'] = max(GEOINFO.get('hof_max', 0), m_['hof_max'])
            if m_['luecke'] > .005 * m_['flaeche'] or m_['doppelt'] > .005 * m_['flaeche'] or m_['streifen'] or m_['ohne_strasse'] or m_['tief'] or m_['keile']:
                GEOINFO['stellen'].append(dict(x=round(float(ii.mean() * M), 1), y=round(float(jj.mean() * M), 1), **{k: round(float(v), 1) for k, v in m_.items()}))
            px = X[jj, ii]; py = Y[jj, ii]; pts = np.c_[px, py]; wem = np.full(len(jj), -1)
            for q, g_ in enumerate(tl):
                for poly in g_['polys']:
                    x0_, y0_ = poly.min(0); x1_, y1_ = poly.max(0); kand = (px >= x0_ - .1) & (px <= x1_ + .1) & (py >= y0_ - .1) & (py <= y1_ + .1) & (wem < 0)
                    if kand.any(): wem[np.nonzero(kand)[0][Path(poly).contains_points(pts[kand])]] = q
            if (wem < 0).any():                                         # Felder, deren Mittelpunkt vor der Gehwegkante liegt: zum nächsten Grundstück im Block
                lok = np.full(blk.shape, -1); lok[jj, ii] = wem; j0_, j1_, i0_, i1_ = jj.min(), jj.max() + 1, ii.min(), ii.max() + 1
                sub = lok[j0_:j1_, i0_:i1_]; _, (nj, ni) = ndi.distance_transform_edt(sub < 0, return_indices=True)
                wem = sub[nj, ni][jj - j0_, ii - i0_]
            TGEO.extend(GEO.linien4(P_, [g_ for g_ in tl if g_['art'] != 'gasse']))
            GRUPPEN.append(dict(id=len(GRUPPEN) + 1, kante=-1, block=True)); gr_ = len(GRUPPEN)
            for q, g_ in enumerate(tl):
                mq = wem == q
                if g_['art'] == 'gasse':                                 # Variante B: öffentliche Gasse – kein Grundstück (in dieser Vergleichsfassung noch keine Straße im Netz)
                    GEOINFO.setdefault('gassen_achsen', []).append([round(float(v), 1) for v in g_['achse'][:4]]); continue
                if not mq.any(): GEOINFO['ohne_felder'] += 1; continue
                seite = g_.get('seite'); alle_ = np.vstack(g_['polys']); st = ''; tf = 0.0
                if seite is not None:
                    mi = (seite['a'] + seite['b']) / 2; d = SB - SA; l2 = np.maximum((d * d).sum(1), 1e-9)
                    t = np.clip(((mi[0] - SA[:, 0]) * d[:, 0] + (mi[1] - SA[:, 1]) * d[:, 1]) / l2, 0, 1)
                    dist = np.hypot(mi[0] - SA[:, 0] - t * d[:, 0], mi[1] - SA[:, 1] - t * d[:, 1]) - np.array([kanten[k_]['w'] / 2 + kanten[k_]['sw'] for k_ in SK])
                    st = kanten[int(SK[int(np.argmin(dist))])]['n']; tf = float(np.ptp(alle_ @ seite['n']))
                neues(code, vn, (jj[mq], ii[mq]), gruppe=gr_, polys=g_['polys'], strasse=st, front=round(float(g_.get('front', 0.0)), 1), tiefe=round(tf, 1), teilung=True, geo=True,
                      **({'hof': True} if g_['art'] == 'hof' else {}), **({'gang': True} if g_.get('gang') else {}))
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
            if g.get('geo'): continue                                   # Geometrie: Fläche und Zugang nach Bau richtig (geometrie.messen); Linien und Felder bleiben gleich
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
    GEOINFO['luecke_m2'] = round(float(GEOINFO.get('luecke', 0)), 1); GEOINFO['doppelt_m2'] = round(float(GEOINFO.get('doppelt', 0)), 1)
    for k_ in list(GEOINFO):
        if isinstance(GEOINFO[k_], (np.integer, np.floating)): GEOINFO[k_] = float(GEOINFO[k_])
    info['geometrie'] = GEOINFO
    info.update(grundstuecke=len(GS), stuecke_umgehaengt=stuecke, klein_zusammengelegt=klein_n, ohne_zugang_zusammengelegt=ohne_zug, streifen_zusammengelegt=streifen)
    grp_von = np.zeros(nid[0] + 1, np.int32)
    for g in GS: grp_von[g['id']] = g['gruppe']
    GRP = grp_von[G]
    # SB15: Vielecke der endgültigen Grundstücke – jedes vorläufige Grundstück geht an das, in dem die meisten seiner Felder gelandet sind
    gueltig = {g['id'] for g in GS}; vk = {}
    for i_, cells, polys in POLY:
        z = G[cells]; z = z[z > 0]
        if not len(z) or not polys: continue
        f = int(np.bincount(z).argmax())
        if f in gueltig: vk.setdefault(f, []).extend(polys)
    FL_POLY = [dict(id=f, polys=[[[round(float(x), 2), round(float(y), 2)] for x, y in q] for q in ps]) for f, ps in sorted(vk.items())]
    info['vielecke'] = dict(grundstuecke=len(FL_POLY), ohne=len(gueltig - set(vk)))
    return NU, G, GS, info, dict(GRP=GRP, gruppen=GRUPPEN, kanten=kanten, band=BAND, teilung=TLIN, teilung_geo=TGEO, vielecke=FL_POLY)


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
    # (1b) Linien der Teilung als Geometrie (geometrie.linien): stehen, wie die Regel sie schneidet
    for x0, y0, x1, y1 in geo.get('teilung_geo', []):
        if math.hypot(x1 - x0, y1 - y0) >= 1.5: roh.append([float(x0), float(y0), float(x1), float(y1)])   # Stücke unter 1,5 m sind Reste kleiner Kerben im Umriss (Meldung 15.11., 23:40 Bild 6)
    # (2) Grenzen zwischen verschiedenen Blöcken (Sonderfläche, Platte, Viertel): Umriss je Gruppe (eine Gruppe je Block), vereinfacht, jede gemeinsame Grenze einmal
    objs = ndi.find_objects(GRP)
    for gid, sl in enumerate(objs, start=1):
        if sl is None: continue
        j0, j1, i0, i1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        m = np.pad((GRP[j0:j1, i0:i1] == gid).astype(float), 1)
        for c in find_contours(m, .5):
            # Ecken herstellen (Auftrag 16.11., 00:06, Meldung 23:40 Bild 5): find_contours schneidet jede Ecke um ein halbes Feld schräg ab
            # (zwei Punkte im Abstand 0,7 Felder); die Vereinfachung behielt je Ecke einen davon, so liefen die Seiten eines geraden Rechtecks
            # (Rathaus) 1,5 m schräg. Jedes solche Punktpaar wird durch die echte Ecke der Felder ersetzt.
            if len(c) > 4:
                zu = np.allclose(c[0], c[-1]); q = list(c[:-1] if zu else c); k = 0; neu_ = []
                if zu and abs(abs(q[-1][0] - q[0][0]) - .5) < 1e-6 and abs(abs(q[-1][1] - q[0][1]) - .5) < 1e-6: q = q[1:] + q[:1]   # nicht mitten in einer Ecke anfangen
                while k < len(q):
                    a_, b_ = q[k], q[(k + 1) % len(q)]
                    if abs(abs(a_[0] - b_[0]) - .5) < 1e-6 and abs(abs(a_[1] - b_[1]) - .5) < 1e-6 and (k + 1 < len(q) or not zu):
                        ya = a_[0] if abs(a_[0] % 1 - .5) < 1e-6 else b_[0]; xa_ = a_[1] if abs(a_[1] % 1 - .5) < 1e-6 else b_[1]
                        neu_.append([ya, xa_]); k += 2
                    else: neu_.append(list(a_)); k += 1
                c = np.array(neu_ + ([neu_[0]] if zu else []))
            c = approximate_polygon(c, .7)      # 0,7 Felder: gerade genug, und nah an der Grenze der Felder (F11)
            for (ya, xa), (yb, xb) in zip(c, c[1:]):
                l = math.hypot(xb - xa, yb - ya)
                if l < 1e-6: continue
                # je Stück entscheiden (nicht je Probe – sonst gestrichelt an schrägen Treppen): häufigste andere Gruppe 0,6–1,5 Felder neben dem Stück, direkt anliegend
                ny, nx = (xb - xa) / l, -(yb - ya) / l; zaehl = collections.Counter()
                for kk in range(max(2, int(l * 2))):
                    fy = ya + (yb - ya) * (kk + .5) / max(2, int(l * 2)); fx = xa + (xb - xa) * (kk + .5) / max(2, int(l * 2))
                    # nur direkte Berührung (Auftrag 15.11., 21:36, F16): je Richtung von innen nach außen; ein Feld ohne Block (Weg, Straße, Grün) dazwischen
                    # beendet die Suche – sonst galt der Block jenseits eines 3-m-Weges als Nachbar, und die Feldtreppe am Weg wurde zur gestückelten Linie
                    for sg in (1, -1):
                        for off in (.6, 1.0, 1.5):
                            jj, ii = j0 + int(round(fy + sg * ny * off)) - 1, i0 + int(round(fx + sg * nx * off)) - 1
                            if not (0 <= jj < H and 0 <= ii < W) or GRP[jj, ii] == 0: break
                            if GRP[jj, ii] != gid: zaehl[int(GRP[jj, ii])] += 1; break
                if not zaehl: continue
                ander, cnt = zaehl.most_common(1)[0]
                if ander < gid or cnt < max(2, int(l)): continue
                roh.append([(i0 + xa - 1 + .5) * M, (j0 + ya - 1 + .5) * M, (i0 + xb - 1 + .5) * M, (j0 + yb - 1 + .5) * M])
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
