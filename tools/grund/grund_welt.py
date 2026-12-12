#!/usr/bin/env python3
# THE BLOCK – Grundfassung: nur Karte und Stadt, ohne Spielsysteme (Auftrag 2026-12-10-1357-systeme-raus, Okay 10.12., 13:57–14:22).
# Aus tools/karte3/welt3.py übernommen sind nur: Gelände, Boden, Wasser, Brücken, Markierungen, Häuser und Dächer, Namen (N), Stadtplan (M), Figur und Kameras,
# Fassadenbilder, Fassaden-Raster, Böden mit Bild, Ladentüren als Bild, Himmel und Licht (Tag und Nacht). Kein Verkehr, keine Leute, keine Autos, kein Fahren,
# keine Innenräume, kein Geld, keine Läden zum Kaufen, keine Menüs, kein Speichern. Es gibt keine Schalter: was hier nicht steht, ist nicht im Spiel.
# Aufruf über tools/grund/grund_bau.py (setzt KARTE3 auf den Arbeitsordner und AUS auf die Ausgabedatei).
import math, os, sys, json, base64, io, math, heapq
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import editor_teile as ET
import glieder as GL
import welt_boden as WB
import welt_kanten as WK
ORDNER = os.environ['KARTE3']
K = json.load(open(os.path.join(ORDNER, 'karte.json'))); M = float(K['massstab_m']); W = H = int(K['w'])
Z = np.load(os.path.join(ORDNER, 'hoehe.npy')).astype(np.float32); BRUCH = np.load(os.path.join(ORDNER, 'bruch.npy')).astype(np.uint8); SPIEGEL = np.load(os.path.join(ORDNER, 'spiegel.npy'))
T = np.zeros(W * H, np.uint8); _i = 0
for _k in range(0, len(K['t']), 2): T[_i:_i + K['t'][_k + 1]] = K['t'][_k]; _i += K['t'][_k + 1]
T = T.reshape(H, W)
Z = (np.round(Z * 100) / 100).astype(np.float32)           # so, wie die Spieldatei die Höhe speichert (Zentimeter)
CB = WK.zellen(BRUCH)
def hoehe(x, z): return float(WK.hoehe(Z, BRUCH, M, x, z, CB)[0])

# ---------- Körper (Damm, Bahnbrücken, Bahnhof, Wehr, Stützen, Brücke, Geländer) – genau wie die Karte sie angibt ----------
ARTEN = []; DAECHER = ['flach', 'grau', 'gleis', 'fahrbahn', 'gehweg']
HAUS = []
for nr, b in enumerate(K['koerper']):
    if b['art'] not in ARTEN: ARTEN.append(b['art'])
    h = b['oben'] - b['unten']
    if b.get('dach', 'flach') not in DAECHER: DAECHER.append(b['dach'])      # Häuser (Lieferung B, Probe 17.11.2026) bringen Dachfarben mit (rot, braun)
    HAUS.append(dict(p=b['p'], z=b['unten'], h=round(h, 2), u=b['unten'], s=int(b.get('stock') or max(1, round(h / 3.2))), a=ARTEN.index(b['art']), d=DAECHER.index(b.get('dach', 'flach')), nr=100001 + nr, k=int(b.get('k', 1)),
                     **({'f': b['f'], 'fr': b['fr'], 'fn': b['fn'], **({'fh': b['fh']} if b.get('fh') else {})} if b.get('f') else {}), **({'r3': b['r3']} if b.get('r3') else {})))   # r3: Dachflächen für jeden Grundriss (bauzettel-daecher.md)   # Satteldach (nur Vierecke): First längs fr, Neigung fn – wie der Motor es für Karte 2 zeichnet
GEBAEUDE = sum(1 for b in K['koerper'] if b['art'] == 'bahnhof' or b.get('haus'))

# ---------- Wasser: Spiegel je Zeile ----------
SPIEGEL_RUNS = []
for _j in range(H):
    _r = SPIEGEL[_j]; _i = 0
    while _i < W:
        if np.isnan(_r[_i]): _i += 1; continue
        _k = _i
        while _k + 1 < W and _r[_k + 1] == _r[_i]: _k += 1
        SPIEGEL_RUNS += [int(round(float(_r[_i]) * 10)), _j, _i, _k]; _i = _k + 1
# Nur zum Zeichnen: der Spiegel reicht ein Feld unter die Böschung. Das Gelände (0,3 m über dem Spiegel an der Feldmitte) verdeckt ihn dort, wo es höher ist –
# so liegt die Uferlinie dort, wo das Gelände den Spiegel schneidet, statt als Treppe auf den Feldgrenzen. Was Wasser IST (Laufen, Prüfungen), ändert sich nicht.
_sp = np.where(np.isnan(SPIEGEL), -99, SPIEGEL); _n = ndi.grey_dilation(_sp, size=3); _rand = np.isnan(SPIEGEL) & (_n > -50) & (Z - _n < 1.0) & (Z > _n) & (BRUCH == 0)
for _j, _i in zip(*np.nonzero(_rand)): SPIEGEL_RUNS += [int(round(float(_n[_j, _i]) * 10)), int(_j), int(_i), int(_i)]

# ---------- Bodenkarte (Kodierung wie welt_boden.py: R Fahrbahnkante, G Gehweg-Außenkante, B Bodenart außen) ----------
def _verl(p, l):
    """Linie an beiden Enden um l Meter verlängern (Fußgängerzone: überlappt Markt und Kreuzung, keine Lücke an Feldkanten)."""
    p = [list(q) for q in p]
    for i0, i1 in ((0, 1), (-1, -2)):
        dx, dy = p[i0][0] - p[i1][0], p[i0][1] - p[i1][1]; d = math.hypot(dx, dy) or 1; p[i0] = [p[i0][0] + dx / d * l, p[i0][1] + dy / d * l]
    return p
# Fußgängerzone: nur Pflaster (Gehweg-Band), keine Fahrbahnkante – sonst malt der Shader dort einen Bordstein auf die Mittelachse (zweiter Prüfer, Runde 3)
# Wege und Fußgängerzonen (keine Fahrbahn): Fahrbahnbreite −2 Felder, Gehweg +1 Feld – sonst liegt die Fahrbahnkante (R = 0) auf der Mittelachse und der Shader malt dort einen Bordstein (Meldungen 21:40 und 23:20)
def _ohne_fb(s): return s['w'] <= 0
_kanten = [([(x / M, y / M) for x, y in (_verl(s['p'], 2.0) if s['kl'] == 'fuss' else s['p'])], (-2.0 if _ohne_fb(s) else s['w'] / M), s['sw'] / M + (1.0 if _ohne_fb(s) else 0)) for s in K['strassen']]     # + 1 Feld: gleicht die negative Fahrbahnbreite aus, sonst ist das Pflaster 3 m zu schmal je Seite (Bild 22:03: Gassen nur als dünne Linie)
_kanten += [([(wk['x'] / M, wk['y'] / M), (wk['x'] / M + 1e-3, wk['y'] / M)], 2 * wk['r'] / M, wk['sw'] / M) for wk in K.get('wendekreise', [])]     # Wendekreise: runde Fahrbahn mit Gehweg
def _band_glatt(edges, W_, H_, k=1.2, flach=None):
    """Wie welt_boden._abstand_band, aber Straßen untereinander mit weichem Maximum verbunden (k in Feldern): an Einmündungen entsteht ein Bordsteinbogen
    statt einer scharfen Ecke (Meldung 23:18, Kreisverkehr). Innerhalb einer Straße hartes Maximum."""
    S_ = WB.S; R = np.full((H_ * S_, W_ * S_), -99.0, np.float32); G = R.copy()
    def smax(a, b):
        h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)
    for ei_, (p, w, sw) in enumerate(edges):
        hb = max(w / 2 + sw, sw); rand = hb + k + 1
        fl0, fl1 = flach[ei_] if flach else (True, True)
        xs_ = [q[0] for q in p]; ys_ = [q[1] for q in p]
        i0 = max(int((min(xs_) - rand) * S_), 0); i1 = min(int((max(xs_) + rand) * S_) + 1, W_ * S_); j0 = max(int((min(ys_) - rand) * S_), 0); j1 = min(int((max(ys_) + rand) * S_) + 1, H_ * S_)
        if i0 >= i1 or j0 >= j1: continue
        X_, Y_ = np.meshgrid((np.arange(i0, i1) + .5) / S_, (np.arange(j0, j1) + .5) / S_); d = np.full(X_.shape, 1e9)
        zu = len(p) > 3 and math.dist(p[0], p[-1]) < 1e-6; nseg = len(p) - 1
        for si_, ((x0, y0), (x1, y1)) in enumerate(zip(p, p[1:])):
            dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy or 1e-9
            tr = ((X_ - x0) * dx + (Y_ - y0) * dy) / l2; t = np.clip(tr, 0, 1); dd = np.hypot(X_ - (x0 + t * dx), Y_ - (y0 + t * dy))
            # Gerade Enden statt runder Kappen (Meldung 23:38: jede einmündende Straße machte mit ihrer Kappe eine Beule auf der anderen Seite der Querstraße)
            if fl0 and not zu and si_ == 0 and l2 > 1e-6: dd = np.where(tr < 0, 1e9, dd)
            if fl1 and not zu and si_ == nseg - 1 and l2 > 1e-6: dd = np.where(tr > 1, 1e9, dd)
            d = np.minimum(d, dd)
        if w > 0: R[j0:j1, i0:i1] = smax(R[j0:j1, i0:i1], w / 2 - d)   # ohne Fahrbahn (Fußgängerzone) kein Beitrag zur Fahrbahnkante: im weichen Maximum hob sie die
        G[j0:j1, i0:i1] = smax(G[j0:j1, i0:i1], w / 2 + sw - d)      # Kante der Querstraße um bis 0,7 m an (Meldung 17.11., 11:33, Auftrag 2026-11-17-1136)
    return R, G
def _flach(e, eigen):
    """Gerades Ende nur, wo das Ende mitten auf einer anderen Straße liegt (Einmündung). Endet dort auch die andere Straße (Ecke, Fortsetzung), rund – sonst fehlt die Außenecke (Meldung 00:00, Bild 1)."""
    for o in K['strassen']:
        if o is eigen or o['kl'] == 'weg' and eigen['kl'] != 'weg': continue
        for a_, b_ in zip(o['p'], o['p'][1:]):
            dx, dy = b_[0] - a_[0], b_[1] - a_[1]; l2 = dx * dx + dy * dy or 1e-9; t = max(0, min(1, ((e[0] - a_[0]) * dx + (e[1] - a_[1]) * dy) / l2))
            if math.hypot(e[0] - a_[0] - t * dx, e[1] - a_[1] - t * dy) < 1.5 and min(math.dist(e, o['p'][0]), math.dist(e, o['p'][-1])) > 3: return True
    # Kreuzung, an der alle Linien im selben Punkt enden (Meldung 17.11., 11:33, Auftrag 2026-11-17-1136): gerade, wenn dort eine andere Fahrbahn gerade durchläuft
    # (zwei andere Enden mit Fahrbahn fast gegenüber) und die eigene Straße nicht selbst Teil einer durchlaufenden Fahrbahn ist; Straßen ohne Fahrbahn zählen nicht.
    if eigen.get('w', 0) <= 0: return False
    def _r(o, q):
        p_ = o['p'] if math.dist(o['p'][-1], q) < 1.5 else o['p'][::-1]
        b_ = next((v for v in reversed(p_[:-1]) if math.dist(v, p_[-1]) > 1), p_[0]); d_ = math.dist(b_, p_[-1]) or 1
        return ((b_[0] - p_[-1][0]) / d_, (b_[1] - p_[-1][1]) / d_)
    an = [o for o in K['strassen'] if o is not eigen and o.get('w', 0) > 0 and o['kl'] != 'weg' and min(math.dist(e, o['p'][0]), math.dist(e, o['p'][-1])) < 1.5]
    if len(an) < 2: return False
    r0 = _r(eigen, e); rs = [_r(o, e) for o in an]
    if any(r0[0] * r[0] + r0[1] * r[1] < -.85 for r in rs): return False
    return any(rs[i][0] * rs[j][0] + rs[i][1] * rs[j][1] < -.85 for i in range(len(rs)) for j in range(i + 1, len(rs)))
_FL = [(_flach(x_['p'][0], x_), _flach(x_['p'][-1], x_)) for x_ in K['strassen']] + [(False, False)] * (len(_kanten) - len(K['strassen']))
print('Straßenenden gerade (Einmündung): %d, rund: %d' % (sum(a + b for a, b in _FL), 2 * len(_FL) - sum(a + b for a, b in _FL)))
_R, _G = _band_glatt(_kanten, W, H, flach=_FL)
# Kreisverkehr: Mittelinsel als sauberer Kreis aus Grün (kein Gehweg innen, keine Kappen der Zufahrten)
_kx = (np.arange(W * WB.S) + .5) / WB.S * M; _KX, _KY = np.meshgrid(_kx, _kx)
for _ks in [x_ for x_ in K['strassen'] if x_.get('kreisel')]:
    _kc = np.array(_ks['p'][:-1]).mean(0); _kr = float(np.mean([math.dist(q, _kc) for q in _ks['p'][:-1]]))
    _sd = (np.hypot(_KX - _kc[0], _KY - _kc[1]) - (_kr - _ks['w'] / 2)) / M - .15     # Abstand zum Inselrand in Feldern (innen negativ) – stetig, damit der Rand rund bleibt
    _R = np.minimum(_R, np.maximum(_sd, -10)).astype(np.float32); _G = np.minimum(_G, np.maximum(_sd, -10)).astype(np.float32)
    print('Kreisverkehr %s: Insel %.1f m Radius' % (_ks['n'], _kr - _ks['w'] / 2))
# Messung (vor dem Bau, Meldung 23:20): Bildpunkte, an denen der Shader einen Bordstein malt, ohne dass eine Fahrbahn in der Nähe ist
_Rf, _ = WB._abstand_band([e for i_, e in enumerate(_kanten) if i_ >= len(K['strassen']) or not _ohne_fb(K['strassen'][i_])], W, H)     # Fahrbahnen samt Wendekreisen
print('Bordstein ohne Fahrbahn (Bildpunkte): %d' % int(((_R > -.21) & (_R <= 0) & (_G > 0) & (_Rf < -1)).sum()))
# Felder unter Straßen und Wegen: außerhalb der gezeichneten Bänder zeigen sie die Fläche daneben (Grün, Hof, Bauland) – nicht mehr „Platz“ in Feldstufen
# (sonst erscheint z. B. der Wallweg doppelt: glatt gezeichnet und darunter stufig als Hof; Kritik 20:45, Bild 2/3)
A = T.copy(); _st = np.isin(A, (1, 2))
if _st.any(): _, (_jn, _in) = ndi.distance_transform_edt(_st | (A == 4), return_indices=True); A[_st] = A[_jn[_st], _in[_st]]      # nie Wasser: Straßen am Kai bleiben Land
A2 = np.repeat(np.repeat(A, WB.S, 0), WB.S, 1)
_cf = (np.arange(W) + .5) * M
PFLASTER = 21                                           # Bodenart Pflaster (Markt, Fußgängerzone); im Spiel wie Gehweg
for _pl in K.get('plaetze', []):                       # Plätze der Karte: Asphalt auf genau den Feldern des Platzes (Feldmitte im Rechteck, wie im Generator)
    _pk = np.array(_pl['p']); _fm = np.outer((_cf >= _pk[:, 1].min()) & (_cf <= _pk[:, 1].max()), (_cf >= _pk[:, 0].min()) & (_cf <= _pk[:, 0].max())) & ((T != 4) if _pl.get('art') == 'markt' else (T == 8))   # Markt: das ganze Rechteck (auch die Felder der Fußgängerzonen darin)
    _fm2 = np.repeat(np.repeat(_fm, WB.S, 0), WB.S, 1); A2[_fm2] = PFLASTER if _pl.get('art') == 'markt' else WB.PARKPLATZ      # Markt: Pflaster für Fußgänger
    _R[_fm2] = np.minimum(_R[_fm2], -10); _G[_fm2] = np.minimum(_G[_fm2], -10)      # auf dem Platz keine Bordsteinkappe der einmündenden Straße: der Platz ist eine Fläche
def _treppen(R_, G_, B_, gruen=None):
    """Messung „Stufen an Grünrändern“ (vor dem Bau geschrieben, Auftrag 20:59): Die Bodenart wird wie im Shader auf einem 0,5-m-Raster ausgewertet
    (Fahrbahn, wenn R > 0; Gehweg, wenn G > 0; sonst Grün bzw. Bodenart), in 300 festen Ausschnitten zu 24 × 24 Feldern. Gezählt werden die Grenzpunkte
    zwischen Grün und Nicht-Grün; Ergebnis: Anteil, der genau auf einer Feldgrenze liegt (±0,25 m). Stufen aus Feldern: fast 100 %; glatte Linien: etwa ein Drittel."""
    from scipy.ndimage import map_coordinates
    rng_ = np.random.default_rng(7); auf = 0; alle = 0; f = 6
    for _ in range(300):
        i0_, j0_ = rng_.integers(0, W - 24), rng_.integers(0, H - 24)
        u = (i0_ + (np.arange(24 * f) + .5) / f); v = (j0_ + (np.arange(24 * f) + .5) / f); UU, VV = np.meshgrid(u, v)
        c = np.array([(VV * WB.S - .5).ravel(), (UU * WB.S - .5).ravel()])
        r = map_coordinates(R_, c, order=1, mode='nearest'); g = map_coordinates(G_, c, order=1, mode='nearest'); b = map_coordinates(B_.astype(float), c, order=0, mode='nearest')
        if gruen is None: gr = (b == 3)
        else: gr = map_coordinates(gruen, c, order=1, mode='nearest') > 0
        st = ((r > 0) | (g > 0) | (b == 4)).reshape(UU.shape); gr = gr.reshape(UU.shape)
        k = np.where(st, 0, np.where(gr, 1, 2))                                # nur Grenzen Grün | Bauland/Hof zählen, nicht die glatten Straßenkanten
        kv = (k[:, 1:] * k[:, :-1] == 2); kh = (k[1:, :] * k[:-1, :] == 2)      # 1·2 = 2: Grün neben Nicht-Grün
        lx = UU[:, 1:] - .5 / f; ly = VV[1:, :] - .5 / f                         # Lage der Grenze zwischen den beiden Bildpunkten (in Feldern)
        auf += int((kv & (np.abs(lx - np.round(lx)) < .01)).sum() + (kh & (np.abs(ly - np.round(ly)) < .01)).sum()); alle += int(kv.sum() + kh.sum())
    return round(100.0 * auf / max(alle, 1), 1)


# Flächenplan (Lieferung A, 15.11.): Bauland zeigt seine Nutzung (Bodenart 30–39); nur für die Bilder des Bodens – Messungen und Grünränder rechnen weiter mit A2
_NN = K['w']; _NU = np.zeros(_NN * _NN, np.uint8); _i = 0
for _k in range(0, len(K.get('nutzung', [])), 2): _NU[_i:_i + K['nutzung'][_k + 1]] = K['nutzung'][_k]; _i += K['nutzung'][_k + 1]
_NU = _NU.reshape(_NN, _NN)
# Felder unter Straßen bekommen außerhalb des gezeichneten Bands auch die Nutzung der Fläche daneben (wie oben die Bodenart), nicht die Farbe
# „Bauland ohne Nutzung“ – sonst stehen an runden Ecken und schrägen Straßen helle Treppen neben der Fläche (Meldung 15.11., 17:58, Bild 2)
_NUf = _NU.copy()
if _st.any():
    _, (_jn2, _in2) = ndi.distance_transform_edt(_st | (T == 4), return_indices=True); _NUf[_st] = _NU[_jn2[_st], _in2[_st]]
def _hell(nu_):                                          # Messung: Bildpunkte außerhalb der Bänder, die als Bauland ohne Nutzung gezeichnet werden
    a_ = A2.copy(); n2_ = np.repeat(np.repeat(nu_, WB.S, 0), WB.S, 1); a_[(A2 == 8) & (n2_ > 0)] = n2_[(A2 == 8) & (n2_ > 0)]
    return int(((a_ == 8) & (_G <= 0) & (_R <= 0) & (np.repeat(np.repeat(_NU > 0, WB.S, 0), WB.S, 1) | np.repeat(np.repeat(_st, WB.S, 0), WB.S, 1))).sum())
print('Helle Treppen (Bauland ohne Nutzung außerhalb der Bänder, Bildpunkte zu %.2f m): vorher %d, jetzt %d' % (M / WB.S, _hell(_NU), _hell(_NUf)))
# Straßenfelder außerhalb des Bands nehmen die Farbe einer Sonderfläche nur an, wo die Sonderfläche bis an die Straße reicht (netz.sonder_maske: Grundstück und
# höchstens ein Feld bis zur bestehenden Straße oder zum Platz) – sonst roter Keil an Ecken und neuen Gassen (Auftrag 16.11., 01:24), aber kein heller Spalt
# zwischen Sonderfläche und Gehweg (Auftrag 16.11., 01:56)
sys.path.insert(0, 'tools/karte3'); import netz as _NZ
_CX, _CY = np.meshgrid(_cf, _cf); _sfz = np.zeros_like(_st)
for _sf in K.get('sonderflaechen', []): _sfz |= _NZ.sonder_maske(_sf, _CX, _CY, np.ones_like(_st))
_sfs = _st & (_NUf == 39) & ~_sfz; _NUf[_sfs] = 0; A2[np.repeat(np.repeat(_sfs, WB.S, 0), WB.S, 1) & (A2 == 8)] = 2
A2N = A2.copy(); _nu2 = np.repeat(np.repeat(_NUf, WB.S, 0), WB.S, 1); A2N[(A2 == 8) & (_nu2 > 0)] = _nu2[(A2 == 8) & (_nu2 > 0)]
# SB15, Neubau des Bodens (Auftrag 16.11., 12:51, bauzettel-boden-flaechen.md): feine Karte (0,5 m) aus den Vielecken der Flächen; daraus das Gehwegband G
# (Gehweg ist, was nicht Fläche ist – Kante auf der Grundstücksgrenze, glatt gelesen) und die Bodenart an Flächenrändern. Vorerst nur mit BODEN_NEU=1 (Probe).
_G0 = _G                                                  # Straßenband wie gezeichnet, vor dem Glätten (für Boden als Formen)
# L3 (Auftrag 16.11., 23:54, bauzettel-karte3-geometrie.md Teil 4): Boden aus der Geometrie – mit GEO=1 und einem Kartenordner aus geo_karte.py (KARTE3=art/karte3/l3).
# Gehweg-Außenkante G = Abstand zum Straßenraum-Vieleck (eine Quelle); Plätze, Grundstücke und Grün als Formen genau aus ihren Vielecken.
GEO_FL = None
if K.get('geo'):
    import geo_boden as _GB, shapely
    _GD = json.load(open(K['geo']['stand']))
    _G = _GB.gehweg_abstand(_GB.vv(_GD['strassenraum']), W, M, WB.S)
    GEO_FL = _GB.formen(_GD, PFLASTER, WB.PARKPLATZ)
    print('L3: Gehwegkante aus dem Straßenraum-Vieleck; %d Formen (Grün, Plätze, Grundstücke)' % len(GEO_FL))
# Boden als Formen (Auftrag 16.11., 16:05, bauzettel-boden-formen.md): Flächen als eigene flache Körper aus ihren Vielecken; der Boden darunter zeigt dort Gehweg.
# Vorerst nur mit BODEN_FORMEN=1 (Probe, zusammen mit BODEN_NEU=1).
FORMEN = None
if GEO_FL is not None:
    import boden_formen as _BFo
    FORMEN, _drz = _BFo.dreiecke(GEO_FL, Z, BRUCH, M)
    _fcodes = sorted({u['code'] for u in K.get('nutzungen', [])} | {PFLASTER, WB.PARKPLATZ})
    print('L3 Formen: %d Stücke, %d Dreiecke (eben %d, am Netz %d), höchstens %.2f m über dem Gelände' % (len(FORMEN), _drz['dreiecke'], _drz['stuecke_eben'], _drz['netz'], _drz['gehoben_max']))
_q = lambda D_: np.clip(np.round(128 + D_ * 3.0 * WB.K), 0, 255).astype(np.uint8)
_bb = io.BytesIO(); Image.fromarray(np.dstack([_q(_R), _q(_G), A2N.astype(np.uint8)])).save(_bb, 'PNG', optimize=True)
# Glatte Grünränder (Auftrag 20:59): Grünanteil je Bildpunkt aus den Feldern, weich gezeichnet (Gauß 0,7 Feld, Wasser zählt nicht mit), Kante bei 0,5.
# Nur Darstellung – das Spiel liest weiter die Felder (B). Zweites Bild: R = Grün (128 ± 127), G = Bodenart, falls hier kein Grün ist (nächste Nicht-Grün-Fläche).
_land = (A2 != 4).astype(float); _gi = ((A2 == 3) & (A2 != 4)).astype(float)
_sig = .7 * WB.S
_gf = np.where(_land > 0, ndi.gaussian_filter(_gi * _land, _sig) / np.maximum(ndi.gaussian_filter(_land, _sig), 1e-6) - .5, -.5)
# Grünstreifen am Bahndamm (Böschung, bis 7 m von der Gleisachse; netz.py DAMM) nach der Bahnlinie zeichnen statt aus den Feldern – sonst wellig (Meldung 00:19)
_fb = json.load(open('art/karte3/lage.json'))['bahn']['fernbahn']['p']; _dd = np.full(_gf.shape, 1e9)
_px = (np.arange(_gf.shape[1]) + .5) / WB.S * M; _PX, _PY = np.meshgrid(_px, _px)
for (_x0, _y0), (_x1, _y1) in zip(_fb, _fb[1:]):
    _dx, _dy = _x1 - _x0, _y1 - _y0; _t = np.clip(((_PX - _x0) * _dx + (_PY - _y0) * _dy) / (_dx * _dx + _dy * _dy), 0, 1); _dd = np.minimum(_dd, np.hypot(_PX - _x0 - _t * _dx, _PY - _y0 - _t * _dy))
_zone = (_dd < 13) & (ndi.maximum_filter((A2 == 3).astype(np.uint8), size=3 * WB.S) > 0)       # nur wo dort auch Grün liegt (nicht an Unterführungen, Bahnhof, Wasser)
_lin = np.clip((8.5 - _dd) / 6.0, -.5, .5); _bnah = ndi.maximum_filter((A2 == 8).astype(np.uint8), size=2 * WB.S + 1) > 0
_gf[_zone] = np.where(_bnah[_zone], _lin[_zone], np.maximum(_lin[_zone], _gf[_zone]))     # an Bauland: Kante nach der Linie; sonst (Bahngelände, Grün) bleibt es grün
print('Böschung am Bahndamm nach der Linie gezeichnet: %.1f ha' % (_zone.sum() * (M / WB.S) ** 2 / 1e4))
_gf[np.isin(A2, (WB.PARKPLATZ, PFLASTER))] = -.5             # Plätze bleiben rechteckig (das weiche Grün rundete ihre Ecken; Meldung 00:00, Bild 3)
_ng = A2 == 3
_, (_jn, _in) = ndi.distance_transform_edt(_ng, return_indices=True); _bng = A2N.copy(); _bng[_ng] = A2N[_jn[_ng], _in[_ng]]
print('Grünränder auf Feldgrenzen: %.1f %% (ohne Glätten: %.1f %%)' % (_treppen(_R, _G, A2, _gf), _treppen(_R, _G, A2)))
# Glatte Ufer (Kritik 20:52: „stufige Randlinien … oder die Gewässer“): B = Wasseranteil weich (Gauß 0,7 Feld); die Wasserfläche wird dort, wo er unter 0,5 ist, nicht gezeichnet.
# An geraden Kaimauern liegt die Kante genau auf der Mauer; an schrägen Ufern wird sie glatt statt treppig. Nur Darstellung.
_wm = ~np.isnan(SPIEGEL)                               # Wasser, wo die Karte einen Spiegel hat (auch unter Brücken, Feldart 9); der Streifen unter der Böschung zählt nicht – mit ihm wird das Ufer wieder treppig
_wf = ndi.gaussian_filter(np.repeat(np.repeat(_wm, WB.S, 0), WB.S, 1).astype(float), _sig) - .5
if GEO_FL is not None and K.get('ufer_glatt'):           # Teich und Ufer Ost (Auftrag 2026-11-17-1136): Rand aus dem Wasser-Vieleck; das Gelände trifft dort genau
    _UZ = _GB.vv(K['ufer_glatt']['zone']); _UW = _GB.vv(_GD['wasser'])   # am Vieleck auf den Spiegel (geo_karte.ufer_glatt). Sonst bleibt die Maske aus den Feldern.
    _wv = np.clip(_GB.gehweg_abstand(_UW, W, M, WB.S, grenze=1.0) * M * 60 / 254, -.5, .5)
    _sx = (np.arange(W * WB.S) + .5) * M / WB.S; _zx, _xx = np.meshgrid(_sx, _sx, indexing='ij')
    _iz = shapely.contains_xy(_UZ, _xx, _zx); _wf = np.where(_iz, _wv, _wf)
    print('Wasser: Rand aus dem Vieleck in %.0f m² (Teich, Ufer Ost)' % (_iz.sum() * (M / WB.S) ** 2))
_gb = io.BytesIO(); Image.fromarray(np.dstack([np.clip(np.round(128 + _gf * 254), 0, 255).astype(np.uint8), _bng.astype(np.uint8), np.clip(np.round(128 + _wf * 254), 0, 255).astype(np.uint8)])).save(_gb, 'PNG', optimize=True)
BODEN = dict(**({'formcodes': _fcodes} if FORMEN else {}), src='data:image/png;base64,' + base64.b64encode(_bb.getvalue()).decode(), s=WB.S, k=WB.K, parkplatz=WB.PARKPLATZ, pflaster=PFLASTER, nutzf=[[u['code']] + u['farbe'] for u in K.get('nutzungen', [])],
             gruen='data:image/png;base64,' + base64.b64encode(_gb.getvalue()).decode())
# Karte im Spiel (Taste M, Wunsch 21:01): Felder in den Farben des Planbilds, Pflaster am Markt, Viertelnamen; 2 Bildpunkte je Feld
from PIL import ImageDraw, ImageFont
_KF = {0: (240, 236, 226), 1: (95, 95, 98), 2: (200, 196, 188), 3: (160, 196, 135), 4: (120, 165, 200), 5: (120, 90, 70), 8: (232, 214, 182), 9: (150, 150, 150)}
_kr = np.zeros((H, W, 3), np.uint8)
for _t, _f in _KF.items(): _kr[T == _t] = _f
for _u in K.get('nutzungen', []): _kr[(T == 8) & (_NU == _u['code'])] = _u['farbe']      # Flächenplan
_ki = Image.fromarray(_kr).resize((W * 2, H * 2), Image.NEAREST); _kd = ImageDraw.Draw(_ki)
_kfont = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
for _g in K.get('grundstuecksgrenzen', []): _kd.line([(_g[0] / M * 2, _g[1] / M * 2), (_g[2] / M * 2, _g[3] / M * 2)], fill=(110, 92, 70), width=1)      # Grundstücksgrenzen
for _v in json.load(open('art/karte3/lage.json'))['viertel']:
    _c = np.array(_v['p'], float).mean(0); _kd.text((_c[0] / M * 2, _c[1] / M * 2), _v['n'], font=_kfont, fill=(43, 38, 32), anchor='mm', stroke_width=3, stroke_fill=(240, 236, 226))
_kb = io.BytesIO(); _ki.save(_kb, 'PNG', optimize=True)
KARTE = dict(src='data:image/png;base64,' + base64.b64encode(_kb.getvalue()).decode())
# Markierung: gestrichelte Mittellinie auf Haupt- und Sammelstraßen ohne Straßenbahn, durchgezogener Mittelstreifen der Schnellstraße.
# Wohnstraßen, Gassen, Wege und Einbahnstraßen bleiben ohne Mittellinie (in echt sind sie nicht markiert).
ML = []
def _abst(q, p):
    best = 1e9
    for a_, b_ in zip(p, p[1:]):
        dx, dy = b_[0] - a_[0], b_[1] - a_[1]; l2 = dx * dx + dy * dy or 1e-9; t = max(0, min(1, ((q[0] - a_[0]) * dx + (q[1] - a_[1]) * dy) / l2))
        best = min(best, math.hypot(q[0] - a_[0] - t * dx, q[1] - a_[1] - t * dy))
    return best
def _kuerzen(p, ende, l):
    """Linie p um l Meter am Anfang (ende 0) oder am Ende (ende 1) kürzen."""
    p = [list(q) for q in (p if ende == 1 else p[::-1])]
    while l > 0 and len(p) > 1:
        a_, b_ = p[-2], p[-1]; d = math.dist(a_, b_)
        if d <= l: p.pop(); l -= d; continue
        f = (d - l) / d; p[-1] = [a_[0] + (b_[0] - a_[0]) * f, a_[1] + (b_[1] - a_[1]) * f]; l = 0
    return p if ende == 1 else p[::-1]
for s in K['strassen']:
    if s.get('tram') or s['kl'] not in ('schnell', 'haupt', 'sammel') or s.get('einbahn') or s.get('kreisel'): continue
    pm = s['p']
    for ende, e in ((0, pm[0]), (1, pm[-1])):          # Mittellinie endet vor der Querstraße, in die die Straße mündet (nicht bis in die Kreuzung)
        quer = [o for o in K['strassen'] if o is not s and o['kl'] != 'weg' and _abst(e, o['p']) < 2]
        if quer: pm = _kuerzen(pm, ende, max(o['w'] / 2 + o['sw'] for o in quer) + 1)
        elif ende in (s.get('wende') or []):                 # Wendestelle: Mittellinie endet vor dem Wendekreis
            wk_ = [w_ for w_ in K.get('wendekreise', []) if w_['strasse'] == s['n'] and w_['ende'] == ende]
            if wk_: pm = _kuerzen(pm, ende, math.dist(e, (wk_[0]['x'], wk_[0]['y'])) + wk_[0]['r'] + 1)
    if len(pm) < 2: continue
    for (x0, z0), (x1, z1) in zip(pm, pm[1:]):
        ML.extend([round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), .12, 0 if s['kl'] == 'schnell' else WB.STRICH, 0 if s['kl'] == 'schnell' else WB.LUECKE, 1])      # 1: auf einer Brückenplatte liegt die Linie auf der Platte
MARK = dict(l=ML, z=[], g=[round(v, 2) for _g in K.get('grundstuecksgrenzen', []) for v in _g])      # g: Grundstücksgrenzen (Flächenplan)
_hex = lambda c: '#%02x%02x%02x' % tuple(c)
LEGENDE = [['#868482', 'Fahrbahn'], ['#cdc6b8', 'Gehweg, Weg, Pflaster'], ['#a6b28a', 'Grün'], ['#8ca6b4', 'Wasser']] + [[_hex(u['farbe']), u['n']] for u in K.get('nutzungen', [])] + [['#6b5c4a', 'Grundstücksgrenze']]

# ---------- Orte, Gruppen, Wege ----------
ORTE = []
for o in K['orte']:
    o = dict(o)
    o['k'] = 'Stadt ansehen' if o.get('neu') else 'Getestet (Schritte 1–2)' if o['n'].startswith('Test: ') else 'Pflichtorte (Lage)' if o['n'].startswith('Ort: ') else 'Start'
    ORTE.append(o)
START = [ORTE[0]['x'], ORTE[0]['z'], ORTE[0]['blick']]
def weg(von, nach):
    """Kürzester Fußweg über Gehweg, Platz, Fahrbahn, Wiese (für den automatischen Lauf der Tests)."""
    kost = np.full((H, W), np.inf, np.float32)
    for typ, k in ((2, 1.0), (8, 1.5), (1, 3.0), (3, 2.5)): kost[T == typ] = k
    s = (int(von[1] / M), int(von[0] / M)); e = (int(nach[1] / M), int(nach[0] / M)); D_ = np.full((H, W), np.inf, np.float32); D_[s] = 0; vor = {}; pq = [(0.0, s)]
    while pq:
        d, (y, x) = heapq.heappop(pq)
        if (y, x) == e: break
        if d > D_[y, x]: continue
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and kost[yy, xx] < np.inf and not (BRUCH[min(y, yy), min(x, xx)] & (1 if dx else 2)):
                nd = d + kost[yy, xx]
                if nd < D_[yy, xx]: D_[yy, xx] = nd; vor[(yy, xx)] = (y, x); heapq.heappush(pq, (nd, (yy, xx)))
    if e not in vor and e != s: return [[round(von[0], 1), round(von[1], 1)]]
    p = [e]
    while p[-1] != s: p.append(vor[p[-1]])
    p = p[::-1]; return [[round((x + .5) * M, 1), round((y + .5) * M, 1)] for y, x in p[::2]] + [[round((e[1] + .5) * M, 1), round((e[0] + .5) * M, 1)]]
_ort = lambda n: next(o for o in ORTE if o['n'].startswith(n))
WEG = weg((START[0], START[1]), (_ort('Ort: Tor des Werks')['x'], _ort('Ort: Tor des Werks')['z']))
WEG2 = weg((START[0], START[1]), (_ort('Ort: Endstelle')['x'], _ort('Ort: Endstelle')['z']))
_i = min(6, len(WEG) - 1); START[2] = ORTE[0]['blick'] = round(math.atan2(WEG[_i][0] - WEG[0][0], -(WEG[_i][1] - WEG[0][1])), 3) if len(WEG) > 1 else START[2]
# Namen (Taste N): Viertel weit sichtbar, Straßen nah
NAMEN = []
VN = K['viertel']['n']; _vc = np.array(K['viertel']['c'])
for k, n in enumerate(VN):
    jj, ii = np.nonzero(_vc == k)
    if len(ii): x, z = (ii.mean() * 16 + 8) * M, (jj.mean() * 16 + 8) * M; NAMEN.append([n, round(x, 1), round(z, 1), round(hoehe(x, z) + 12, 1), 0])
for s in K['strassen']:
    a, b = s['p'][len(s['p']) // 2 - 1], s['p'][len(s['p']) // 2]; x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; NAMEN.append([s['n'], round(x, 1), round(z, 1), round(hoehe(x, z) + 4, 1), 1])
# ---------- Figur (unverändert aus der Probe: Raucher als Gliederpuppe, Bild von oben, Brustkamera mit Kinn und Kippe) ----------
TEX = {}
def url(im, q=88):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def tex(name, im): TEX[name] = url(im); return name
def frei(path):
    rgb = ET.lade(path); a = ET.freistellen(rgb); a = a * ndi.binary_erosion(a > 0.5, iterations=1); return rgb, a
def rgba(rgb, a): return Image.fromarray((np.dstack([rgb, a]) * 255).astype(np.uint8), 'RGBA')
def bbox(a, thr=3):
    r = np.where((a > 0.5).sum(1) > thr)[0]; c = np.where((a > 0.5).sum(0) > thr)[0]; return (c.min(), r.min(), c.max() + 1, r.max() + 1)
RIG = dict(s=GL.bauen(), v=GL.bauen_vh('raucher_vorn'), h=GL.bauen_vh('raucher_hinten'))
RIG['s']['tex'] = tex('rig_s', Image.open('art/probe/glieder/atlas.png')); RIG['v']['tex'] = tex('rig_v', Image.open('art/probe/glieder/atlas_vorn.png')); RIG['h']['tex'] = tex('rig_h', Image.open('art/probe/glieder/atlas_hinten.png'))
rgo, ao = frei('art/probe/strasse/oben_kettenraucher.webp'); bb = bbox(ao, 2); im = rgba(rgo[bb[1]:bb[3], bb[0]:bb[2]], ao[bb[1]:bb[3], bb[0]:bb[2]])
OBEN = [tex('fig_o', im), 1.4, round(1.4 * im.height / im.width, 3)]
_k = Image.open('art/probe/ego/kinn2.webp').convert('RGBA'); _ka = np.asarray(_k).astype(np.float32) / 255
_lab, _n = ndi.label(_ka[..., 3] > 0.5); _gr = np.bincount(_lab.ravel()); _gr[0] = 0; _m = _lab == _gr.argmax(); _ys, _xs = np.where(_m); _bx = (_xs.min(), 0, _xs.max() + 1, _ys.max() + 1)
_ka[..., 3] = ndi.gaussian_filter(ndi.binary_fill_holes(_m).astype(np.float32), 0.7); _kinn = Image.fromarray((_ka * 255).astype(np.uint8), 'RGBA').crop(_bx); _mund = (0.38, 0.14)
def _teile(pfad, maske, nach):
    im = Image.open(pfad).convert('RGBA'); a = np.asarray(im).astype(np.float32) / 255; m = maske(a); lab, n = ndi.label(ndi.binary_dilation(m, iterations=6)); out = []
    for i in range(1, n + 1):
        ys, xs = np.where((lab == i) & m)
        if len(ys) < 150: continue
        b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); t = a[b[1]:b[3], b[0]:b[2]].copy(); t[..., 3] = ndi.gaussian_filter(((lab == i) & m)[b[1]:b[3], b[0]:b[2]].astype(np.float32), 0.7)
        out.append((b, Image.fromarray((t * 255).astype(np.uint8), 'RGBA')))
    return [t for b, t in sorted(out, key=lambda e: e[0][nach])]
def _nicht_schwarz(a):
    dunkel = a[..., :3].max(-1) < 0.13; lab, n = ndi.label(dunkel); rand = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); rand.discard(0); return ~np.isin(lab, list(rand))
_st = _teile('art/probe/ego/kippe_stufen_roh.webp', _nicht_schwarz, 1); _as = _teile('art/probe/ego/asche_roh.webp', lambda a: a[..., 3] > 0.6, 0)
_gross = lambda t: t.resize((t.width * 2, t.height * 2), Image.LANCZOS)
EGO = dict(kinn=url(_gross(_kinn), 90), mund=[round(1 - _mund[0], 3), round(1 - _mund[1], 3)], seiten=round(_kinn.width / _kinn.height, 3), hoehe=1.45,
           stufen=[dict(src=url(_gross(t), 90), w=round(t.width / _st[0].width, 4), h=round(t.height / _st[0].width, 4)) for t in _st],
           asche=[dict(src=url(_gross(t), 90), w=round(t.width / _st[0].width, 4), h=round(t.height / _st[0].width, 4)) for t in _as])

# ---------- Ausgabe ----------
_v = np.round(Z * 100).astype(np.int32) + 10000; assert _v.min() >= 0 and _v.max() < 65536
_gb = io.BytesIO(); Image.fromarray(np.dstack([(_v >> 8).astype(np.uint8), (_v & 255).astype(np.uint8), BRUCH])).save(_gb, 'PNG', optimize=True)
GEL_BILD = dict(w=W, h=H, r=1, off=10000, q=100, png='data:image/png;base64,' + base64.b64encode(_gb.getvalue()).decode())
PRUEF = dict(koerper=len(HAUS), **K.get('info', {}))
D = dict(feld=M, w=W, h=H, t=K['t'], gel=GEL_BILD, haus=HAUS, arten=ARTEN, daecher=DAECHER,
         viertel=dict(xs=K['viertel']['xs'], ys=K['viertel']['ys'], c=K['viertel']['c'], n=VN), orte=ORTE, start=START, wege=[WEG, WEG2], bruecken=K['bruecken'], spiegel=SPIEGEL_RUNS,
         tuerme=[], plaetze=[[_pl['n'], [[x / M, y / M] for x, y in _pl['p']]] for _pl in K.get('plaetze', [])], boden=BODEN, **({'formen': FORMEN} if FORMEN else {}), karte=KARTE, mark=MARK, legende=LEGENDE, namen=NAMEN, tex=TEX, rig=RIG, oben=OBEN, ego=EGO,
         info=dict(karte=K['name'], stand='Karte 3, L3: Boden und Felder aus der Geometrie' if GEO_FL is not None else 'Karte 3, Schritt 2: Grundstufe (Gelände, Wasser, Kai, Bahn, Hauptstraßen)', haeuser=GEBAEUDE, meter=[W * M, H * M], pruef=PRUEF))
# ===== Bilder der Stadt =====
_TU = json.load(open('art/karte3/stadt-haeuser/tueren-spiel.json'))['laeden']
LAEDEN = [dict(id=_l['id'], art=_l['art'], x=_l['x'], y=_l['y'], tuer=_TU.get(_l['id'], _l.get('tuer'))) for _l in json.load(open(os.environ.get('WIRTSCHAFT', 'art/karte3/wirtschaft.json')))['laeden']]
# Welt-Kit (art/welt/kit, fal 13./14.11.): Texturen für Wände, Dächer und Böden.
# Der Motor kann sie seit Karte 2 (D.kit, D.fas: je Bauart Fassade und Abtönung); Zuordnung wie tools/welt_bau.py (_FAS, _TON), dazu die Bauarten, die es nur in Karte 3 gibt
import base64 as _b64
if True:
    _FAS3 = dict(altbau='f_altbau', hinterhaus='f_altbau', kern='f_kern', mitte='f_mitte', einfach='f_einfach', bude='f_einfach', imbiss='f_einfach', platte='f_platte',
                 halle='f_halle', schuppen='f_halle', kesselhaus='w_beton', damm='b_wiese', bruecke='w_beton', bahnbruecke='w_beton', stuetze='w_beton', mauer='w_beton',
                 gelaender='w_beton', stuetzmauer='w_beton', stationsdach='w_beton', bahnhof='f_kern', backstein='f_halle', blech='f_halle', beton='w_beton', gelbklinker='f_mitte',
                 bunker='w_beton', telefon='w_beton', wartehaus='w_beton')   # Kartenrunde Stufe 1 (Auftrag 2026-12-10-2136): Hochbunker Beton, Telefonzelle gelb, Wartehaus grau
    _TON3 = dict(hinterhaus=[.86, .84, .82], schuppen=[.8, .74, .7], bude=[.95, .9, .78], imbiss=[1.0, .92, .76], kesselhaus=[1.12, 1.1, 1.06], damm=[.9, .94, .84], bahnbruecke=[.74, .7, .68],
                 mauer=[.92, .8, .72], stationsdach=[.62, .66, .64], gelaender=[.45, .47, .5], stuetzmauer=[.95, .93, .9], blech=[.78, .8, .84], gelbklinker=[1.08, 1.0, .8], bunker=[.82, .82, .8], telefon=[1.25, 1.05, .35], wartehaus=[.7, .78, .82])
    D['kit'] = {f[:-5]: 'data:image/webp;base64,' + _b64.b64encode(open('art/welt/kit/' + f, 'rb').read()).decode() for f in sorted(os.listdir('art/welt/kit')) if f.endswith('.webp')}
    D['fas'] = [[_FAS3.get(a, 'f_mitte'), _TON3.get(a, [1, 1, 1])] for a in D['arten']]
# Bilder aus „Generierte Visuals“ (Auftrag 2026-12-03-2003-bilder-einbauen, Bauzettel docs/plan/bauzettel-bilder-einbauen.md)
# Fassade je Haus fest aus der Haus-Kennung (Flügel eines Hauses gleich), Auswahl nach Bauart und Gebiet; Fachwerk nur, wo die Karte fachwerk trägt.
if True:
    import base64 as _b64
    _url = lambda pf: 'data:image/webp;base64,' + _b64.b64encode(open(pf, 'rb').read()).decode()
    _ALT = ['altbau_ocker', 'altbau_rot', 'altbau_mint', 'altbau_bogen']
    _SB_FAS = dict(altbau=['f2_' + a for a in _ALT] + ['f2_' + a + '_e' for a in _ALT],
                   kern=['f2_fachwerk', 'f2_fachwerk_e', 'f2_kiez_backstein', 'f2_kiez_ocker', 'f2_altbau_bogen', 'f2_altbau_bogen_e', 'f2_altbau_rot', 'f2_altbau_rot_e'],
                   mitte=['f2_altbau_ocker_e', 'f2_altbau_rot_e', 'f2_altbau_mint_e', 'f2_kiez_backstein', 'f2_kiez_ocker'],
                   einfach=['f_einfach', 'f2_kiez_ocker', 'f2_kiez_backstein'], platte=['f2_platte', 'f2_platte_e'],
                   halle=['f2_halle', 'f2_halle_e'], hinterhaus=['f2_kiez_backstein'], schuppen=['f2_halle_e'])      # nach dem zweiten Prüfer: keine Container als Hauswand, kein Glas, Speicher nur Backstein
    _DRECK = {}                                                                         # Anteil der verdreckten Fassung (_e): überall rund die Hälfte (Kollege 03.12., 20:55: „Mehr Dreck, rund die Hälfte“)
    import hashlib as _hl
    _HJ = {}                                                                            # je Haus und Bauart des Körpers (ein Haus kann Oberlichter, Geländer u. a. tragen)
    for _k in json.load(open(os.environ.get('HAEUSER', 'art/karte3/stadt-haeuser/haeuser.json')))['koerper']:
        _h = _HJ.setdefault((_k['haus'], _k['art']), dict(art=_k['art'], viertel=_k.get('viertel'), fw=False, bank=False, m=[]))
        _h['fw'] = _h['fw'] or bool(_k.get('fachwerk')); _h['bank'] = _h['bank'] or _k.get('laden_art') == 'bank'
        _h['m'].append((sum(q[0] for q in _k['p']) / len(_k['p']), sum(q[1] for q in _k['p']) / len(_k['p'])))
    _zz = lambda t, n: int(_hl.md5((t + '#' + str(n)).encode()).hexdigest()[:8], 16) / 2 ** 32   # fester Zufall je Haus (gleiche Karte = gleiche Stadt)
    def _dreh(liste, z): i = int(z * len(liste)); return liste[i:] + liste[:i]
    def _wahl(hid, h):
        """Fassaden in Reihenfolge der Vorliebe: zuerst die feste Wahl des Hauses, dann die übrigen derselben Art (für den Nachbar-Ausgleich)."""
        a, v = h['art'], h['viertel']; e = '_e' if _zz(hid, 1) < _DRECK.get(v, .5) else ''; z = _zz(hid, 2)
        if a == 'altbau': return ['f2_' + x + e for x in _dreh(_ALT, z)]
        if a == 'kern':
            if h['fw']: return ['f2_fachwerk' + e, 'f2_fachwerk' + ('' if e else '_e')]
            return _dreh(['f2_kiez_backstein', 'f2_kiez_ocker', 'f2_altbau_bogen' + e, 'f2_altbau_rot' + e], z)
        if a == 'mitte': return _dreh(['f2_altbau_ocker_e', 'f2_altbau_rot_e', 'f2_altbau_mint_e', 'f2_kiez_backstein', 'f2_kiez_ocker'], z)
        if a == 'einfach': return _dreh(['f_einfach', 'f2_kiez_ocker', 'f2_kiez_backstein'], z) if v == 'Bahnhofsviertel' else []   # Siedlungshäuser behalten das Kit (keine Ladenfront)
        if a == 'platte': return ['f2_platte_e', 'f2_platte'] if _zz(hid, 1) < .5 else ['f2_platte', 'f2_platte_e']
        if a == 'halle': return ['f2_halle'] if v == 'Gewerbe am Güterbahnhof' else _dreh(['f2_halle', 'f2_halle_e'], z)   # Gewerbe: Neubau nach 1990 (viertel-karte3)
        if a == 'hinterhaus': return ['f2_kiez_backstein']
        if a == 'schuppen': return ['f2_halle_e']
        return []
    def _dach(hid, h, dach):                                                            # ruhigere Dächer (Prüfer-Befund 11): Biberschwanz, Schiefer, Blech, Beton
        if h['art'] in ('halle', 'schuppen'): return 'd2_blech'                          # Hallen immer Blech (zweiter Prüfer: vorher Schiefer auf 39 von 43 Hallen)
        if dach == 'grau': return 'd2_schiefer'
        if dach in ('braun', 'rot'): return 'd2_ziegel' if dach == 'rot' and _zz(hid, 3) < .25 else 'd2_alt'
        return None                                                                     # Flachdach (auch Platte) behält das Kit-Flachdach
        return None
    # Nachbar-Ausgleich (weltaufbau.md 8.2 „Nachbarn sehen nicht gleich aus“): in fester Reihenfolge je Haus die erste Fassade, die kein schon belegtes Haus bis 25 m trägt
    _GZ = {}; _FW = {}
    for _key in sorted(_HJ, key=lambda k: _zz(k[0] + k[1], 4)):
        _h = _HJ[_key]; _opt = _wahl(_key[0], _h)
        if not _opt: continue
        _nb = set()
        for mx, my in _h['m']:
            for gi in (-1, 0, 1):
                for gj in (-1, 0, 1):
                    for (ox, oy, of) in _GZ.get((int(mx // 25) + gi, int(my // 25) + gj), []):
                        if math.hypot(ox - mx, oy - my) <= 25: _nb.add(of)
        _f = next((x for x in _opt if x not in _nb), _opt[0]); _FW[_key] = _f
        for mx, my in _h['m']: _GZ.setdefault((int(mx // 25), int(my // 25)), []).append((mx, my, _f))
    _DT = dict(d2_ziegel=[.82, .8, .78], d2_alt=[.92, .9, .88], d2_schiefer=[.95, .95, .97], d2_blech=[.95, .95, .95], d2_flach=[.92, .92, .92])
    _VN = sorted({h['viertel'] or '?' for h in _HJ.values()}); D['viertelN'] = _VN
    D['fasH'] = []; _FI = {}; _gebraucht = set()
    for _i, _hh in enumerate(HAUS):
        _b = K['koerper'][_hh['nr'] - 100001]; _hid = _b.get('haus'); _h = _HJ.get((_hid, _b['art'])) if _hid else None
        if not _h: continue
        _f = _FW.get((_hid, _b['art']))
        if not _f: continue
        if _f not in _FI: _FI[_f] = len(D['fasH']); D['fasH'].append([_f, [1, 1, 1] if _f == 'f2_glas' else [.93, .92, .9], 9.6 if _f.startswith('f_') else 12.0])
        _hh['fz'] = _FI[_f]; _hh['hid'] = _hid; _hh['hv'] = _VN.index(_h['viertel'] or '?'); _gebraucht.add(_f)
        if _h['fw']: _hh['hfw'] = 1
        _d = _dach(_hid, _h, _b.get('dach', 'flach'))
        if _d: _hh['dk'] = _d; _hh['dt'] = _DT[_d]; _gebraucht.add(_d)
    for _f in sorted(_gebraucht):
        if _f.startswith('f2_'): D['kit'][_f] = _url('art/spiel/fassade/' + _f[3:] + '.webp')
        elif _f.startswith('d2_'): D['kit'][_f] = _url('art/spiel/dach/' + _f[3:] + '.webp')
# Fassaden-Raster (Auftrag 2026-12-06-1638-raster, Bauzettel docs/plan/bauzettel-raster.md)
# Vorbild: architektur.md Abschnitt 1 (Achse 3 m, Erdgeschoss Altbau 4,2 m, Nachkrieg 3,3 m, Platte 2,8 m) und Abschnitt 4 (Eingang in dem Feld, in dem die Karte ihn hat).
# Straßenseite einer Wand: 1 m vor der Wandmitte liegt Straßenraum (stand-l2.json, SB15). Türen und Läden werden der nächsten Wand des eigenen Hauses zugeordnet (Messung 06.12.:
# alle 127 Ladentüren und 471 Haustüren, die nicht an „ihrem“ Körper liegen, liegen höchstens 0,5 m von einem anderen Körper desselben Hauses).
_SR = 'stadt'
if True:
    import base64 as _rb64
    from shapely.geometry import Point as _RPt, Polygon as _RPo, MultiPolygon as _RMP
    from shapely.prepared import prep as _rprep
    import shapely.ops as _rops
    _RORTE = [('Kiosk im Altbau (Nordvorstadt)', 1163, 892), ('Ecke mit Laden (Nordvorstadt)', 1585, 1015), ('Wohnstraße Gründerzeit Nord', 1062, 630),
              ('Haus mit Durchfahrt (Nordvorstadt)', 1187, 752), ('Ladenzeile an der Meile', 500, 1615)]
    _RRAD = 45.0
    _RAKS = {'altbau': 4.2, 'mitte': 4.2, 'kern': 4.2, 'einfach': 3.3, 'platte': 2.8}       # Erdgeschoss je Bauart (architektur.md 1); übrige 4,2 m (Laden)
    _RBILD = ('altbau', 'mitte')                                                    # Stilprobe zeigt einen Gründerzeit-Altbau
    _RARTEN = ('altbau', 'kern', 'mitte', 'einfach', 'platte', 'hinterhaus', 'halle', 'schuppen')   # Häuser; ohne Geländer, Mauern, Stationsdächer, Buden, Sonderbauten
    _RKEYS = ['rp_og', 'rp_fenster', 'rp_tuer', 'rp_laden', 'rp_schau', 'rp_durch', 'rp_blind', 'rp_sockel'] + ['ri_og%d' % _q for _q in range(8)] + ['ri_tuer', 'ri_kiosk_l', 'ri_kiosk_r', 'ri_wand', 'rp_gesims', 'rp_dfwand', 'rp_decke', 'rp_haus']
    _rurl = lambda pf: ('data:image/webp;base64,' if pf.endswith('.webp') else 'data:image/png;base64,') + _rb64.b64encode(open(pf, 'rb').read()).decode()
    _GTJ = json.load(open('art/spiel/grundteile/grundteile.json')) if os.path.exists('art/spiel/grundteile/grundteile.json') else None   # Grundteile (tools/karte3/grundteile.py, Nacht 07.12.)
    if _GTJ: _RKEYS += [_q for _q in _GTJ['felder'] if not _q.startswith('b_')]
    _GSATZ = {_a: _GTJ['saetze'][_n] for _n in (_GTJ['saetze'] if _GTJ else {}) for _a in _GTJ['saetze'][_n]['arten']}
    import zlib as _rz32
    _RHK = {}
    _RHJ = json.load(open(os.environ.get('HAEUSER', 'art/karte3/stadt-haeuser/haeuser.json')))
    for _k in _RHJ['koerper']: _RHK[(_k.get('haus'), json.dumps(_k['p']))] = _k
    _RHKL = {_l: True for _k in _RHJ['koerper'] if _k.get('laden_leer') for _l in (_k.get('laeden') or [_k.get('laden')]) if _l}   # leerstehende Läden (Hausdaten)
    _RWL = {_l['id']: _l for _l in LAEDEN}
    _RTU = json.load(open('art/karte3/stadt-haeuser/tueren-spiel.json'))['haeuser'] if os.path.exists('art/karte3/stadt-haeuser/tueren-spiel.json') else {}
    _RSTR = _rprep(_RMP([_RPo(_r[0], _r[1:]) for _r in json.load(open('art/karte3/geo/stand-l2.json'))['strassenraum']]).buffer(0))
    def _rnah(pt, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1; t = max(0.0, min(1.0, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / l2))
        return math.hypot(pt[0] - a[0] - t * dx, pt[1] - a[1] - t * dy), t
    _RH = {}                                                                         # Haus → [(HAUS-Index, Körper aus haeuser.json)]
    for _i, _hh in enumerate(HAUS):
        if _hh['nr'] >= 990001: continue
        _b = K['koerper'][_hh['nr'] - 100001]; _k = _RHK.get((_b.get('haus'), json.dumps(_b['p'])))
        if _k and _k.get('haus') and _k['art'] in _RARTEN: _RH.setdefault(_k['haus'], []).append((_i, _k))
    _rprobe = lambda P: any(math.hypot(sum(q[0] for q in P) / len(P) - x, sum(q[1] for q in P) / len(P) - y) <= _RRAD for _n, x, y in _RORTE)
    # --- Probe 2 (Okay 06.12., 17:46 „okay!“ und 17:48 „passt“): Wandart je Wand, Achsen 2,5–3,6 m mit mittiger Tür, Erdgeschoss-Zonen, vorgemerkte Haustür, Laden bis an die Ecke, Durchfahrt
    from shapely.strtree import STRtree as _RTree
    _RPOLY = [_RPo(_hh['p']).buffer(0) for _hh in HAUS]; _RTR = _RTree(_RPOLY)
    _RZON = {'O': {},                                                                 # Erdgeschoss-Zonen je Rolle: [Sockel, Gesims] in m; Variante per ?rv=A|B|C (O = ohne, zum Vergleich)
             'A': dict(F=[0.9, 0.3], B=[0.9, 0.3], E=[0.9, 0.3], S=[0.4, 0.3], T=[0, 0.3], L=[0, 0.3], D=[0, 0.3], H=[0, 0.3]),
             'B': dict(F=[1.1, 0.4], B=[1.1, 0.4], E=[1.1, 0.4], S=[0.5, 0.4], T=[0, 0.4], L=[0, 0.4], D=[0, 0.4], H=[0, 0.4]),
             'C': dict(F=[1.4, 0.5], B=[1.4, 0.5], E=[1.4, 0.5], S=[0.6, 0.5], T=[0, 0.5], L=[0, 0.5], D=[0, 0.5], H=[0, 0.5])}
    _RWART = {'strasse': 'raster', 'durchfahrt': 'wand', 'hof': None, 'brand': None}   # Wandart → Bild: Raster, glatte Wand, None = bisheriges Bild der Bauart
    _RPH = {_haus: any(_rprobe(HAUS[_i]['p']) for _i, _k in _L) for _haus, _L in _RH.items()}
    def _raussen(P, A, B):
        dx, dy = B[0] - A[0], B[1] - A[1]; l = math.hypot(dx, dy) or 1; nx, ny = dy / l, -dx / l
        if _RPo(P).contains(_RPt((A[0] + B[0]) / 2 + nx * 0.3, (A[1] + B[1]) / 2 + ny * 0.3)): nx, ny = -nx, -ny
        return l, nx, ny
    _RDW = {}; D['rasterDf'] = []                                                    # Wände an einer Durchfahrt: (HAUS-Index, Wand) → Durchfahrt
    for _q in _RHJ.get('durchfahrten', []):
        if _SR == 'probe' and not _RPH.get(_q['haus']): continue
        _kq = _RPo(_q['kasten']); _kb = _kq.buffer(0.3); _n = 0
        for _i in _RTR.query(_kq.buffer(1.5)):
            _hh = HAUS[int(_i)]
            if _hh['nr'] >= 990001 or _hh['z'] > _q['z'] + 1.5 or _hh['z'] + _hh['h'] < _q['z'] + 1: continue
            P = _hh['p']
            for _j in range(len(P)):
                A, B = P[_j], P[(_j + 1) % len(P)]; l, nx, ny = _raussen(P, A, B)
                if l < 1: continue
                tr = [_kb.contains(_RPt(A[0] + (B[0] - A[0]) * t + nx, A[1] + (B[1] - A[1]) * t + ny)) for t in (0.1, 0.3, 0.5, 0.7, 0.9)]
                if tr[2] or sum(tr) >= 2: _RDW[(int(_i), _j)] = _q; _n += 1
        _og = next((HAUS[_i]['nr'] for _i, _k in _RH.get(_q['haus'], []) if _k.get('teil') == 'og' and _RPOLY[_i].intersects(_kq)), None)
        D['rasterDf'].append(dict(haus=_q['haus'], m=[round(_kq.centroid.x, 2), round(_kq.centroid.y, 2)], z=_q['z'], kasten=_q['kasten'], og=_og, waende=_n))
    D['rasterPruef'] = {}; _rz = dict(koerper=0, waende=0, achsen=0, laeden=0, tueren=0, vorgemerkt=0, mauer=0, versetzt=0, tuer_ist_laden=0, tuer_fern=0, tuer_kein_platz=0, ecklaeden=0, decken=0, df_waende=len(_RDW))
    _rart = {'strasse': 0, 'hof': 0, 'brand': 0, 'durchfahrt': 0}
    def _moeglich(g):                                                                # Anzahl Achsen zu 2,5–3,6 m für die Länge g; None = nicht teilbar
        if g < 1e-3: return 0
        n0 = int(math.ceil(g / 3.6 - 1e-4)); n1 = int(math.floor(g / 2.5 + 1e-4))
        return None if n0 > n1 else min(max(int(g / 3.0 + 0.5), n0), n1)
    def _fuelle(g0, g1, rolle, mauer_bei):                                           # Stück ohne Tür: Achsen der Rolle; nicht teilbarer Rest wird Mauerstück (bei Schaufenster: schmales Schaufenster)
        g = g1 - g0; n = _moeglich(g); rest = 'S' if rolle == 'S' else 'B'
        if n == 0: return []
        if n: return [(g0 + g * k / n, g0 + g * (k + 1) / n, rolle, None) for k in range(n)]
        if g < 2.5: return [(g0, g1, rest, None)]
        n = int(g / 2.5 + 1e-9); r = g - 3.0 * n
        if r < 0.3: n -= 1; r = g - 3.0 * n
        a = [(k * 3.0, (k + 1) * 3.0, rolle, None) for k in range(n)]
        return ([(g0, g0 + r, rest, None)] + [(g0 + r + x, g0 + r + y, ro, q) for x, y, ro, q in a]) if mauer_bei == 0 else ([(g0 + x, g0 + y, ro, q) for x, y, ro, q in a] + [(g1 - r, g1, rest, None)])
    for _haus, _L in _RH.items():
        _hp = _RPH[_haus]
        if _SR == 'probe' and not _hp: continue
        _LD = dict(_L); _W = {}
        for _i, _k in _L:                                                            # alle Wände des Hauses mit Wandart
            P = HAUS[_i]['p']
            for _j in range(len(P)):
                A, B = P[_j], P[(_j + 1) % len(P)]; l, nx, ny = _raussen(P, A, B); mx, my = (A[0] + B[0]) / 2, (A[1] + B[1]) / 2
                rx, ry = ny, -nx; flip = 1 if ((B[0] - A[0]) * rx + (B[1] - A[1]) * ry) < 0 else 0     # rechts aus Sicht von draußen
                if (_i, _j) in _RDW: art = 'durchfahrt'
                elif _RSTR.contains(_RPt(mx + nx, my + ny)): art = 'strasse'
                elif any(int(q) != _i and _RPOLY[int(q)].contains(_RPt(mx + nx * 0.3, my + ny * 0.3)) for q in _RTR.query(_RPt(mx + nx * 0.3, my + ny * 0.3))): art = 'brand'
                else: art = 'hof'
                _W[(_i, _j)] = dict(l=l, flip=flip, art=art, A=A, B=B, pts=[], ecken=[], eckladen=0); _rart[art] += 1
        _str = [(k, w) for k, w in _W.items() if w['art'] == 'strasse']
        for (_i, _j), w in _str:                                                     # Straßenecke: am Wandende beginnt eine andere Straßenwand des Hauses in anderer Richtung
            for e, V in ((0, w['A']), (1, w['B'])):
                for k2, w2 in _str:
                    if k2 == (_i, _j): continue
                    if min(math.dist(V, w2['A']), math.dist(V, w2['B'])) > 0.3: continue
                    c = abs(((w['B'][0] - w['A'][0]) * (w2['B'][0] - w2['A'][0]) + (w['B'][1] - w['A'][1]) * (w2['B'][1] - w2['A'][1])) / (w['l'] * w2['l']))
                    if c < 0.866 and e not in w['ecken']: w['ecken'].append(e)
        def _naechste(pt):
            best = None
            for (_i, _j), w in _W.items():
                if w['art'] == 'durchfahrt' or _LD[_i].get('teil') == 'og': continue      # Obergeschoss über der Durchfahrt hat keine Tür am Boden
                d, t = _rnah(pt, w['A'], w['B'])
                if best is None or d < best[0]: best = (d, _i, _j, t)
            return best
        _tuer = {}; _laeden = {}
        for _pt in _RTU.get(_haus, []): _tuer.setdefault(tuple(_pt), None)            # Haustüren aus tueren.py; ohne Eintrag die Türpunkte der Karte
        for _i, _k in _L:
            if _k.get('tuer') and _haus not in _RTU: _tuer.setdefault(tuple(_k['tuer']), None)
            for _lid in (_k.get('laeden') or ([_k['laden']] if _k.get('laden') else [])):
                if _RWL.get(_lid, {}).get('tuer'): _laeden.setdefault(_lid, tuple(_RWL[_lid]['tuer']))
        _rpk = {}
        def _pk(_i):
            return _rpk.setdefault(_i, dict(nr=HAUS[_i]['nr'], art=_LD[_i]['art'], stock=HAUS[_i]['s'], probe=_hp, tuer=None, laeden=[], haus=_haus, teil=_LD[_i].get('teil')))
        _hl = []                                                                     # Läden, deren Tür zugleich Haustür ist
        for _lid, pt in _laeden.items():
            d, _i, _j, t = _naechste(pt)
            if d <= 1.5: _W[(_i, _j)]['pts'].append((t * _W[(_i, _j)]['l'], 'L', _lid, pt))
        for _i, _k in _L:                                                            # Durchfahrt als Achse nur, wo der Körper nicht um die Lücke geteilt ist
            if _k.get('teil') in ('eg', 'og'): continue
            for q in (_k.get('durchfahrt') or []):
                d, _i2, _j, t = _naechste(q)
                if d <= 1.5: _W[(_i2, _j)]['pts'].append((t * _W[(_i2, _j)]['l'], 'D', None, q))
        for pt in _tuer:
            _nl = [l_ for l_, q in _laeden.items() if math.dist(pt, q) <= 0.5]
            if _nl: _rz['tuer_ist_laden'] += 1; _hl.append(_nl[0]); continue
            d, _i, _j, t = _naechste(pt)
            if d > 1.5: _rz['tuer_fern'] += 1; continue
            _W[(_i, _j)]['pts'].append((t * _W[(_i, _j)]['l'], 'T', None, pt))
        for (_i, _j), w in _W.items():                                               # Achsen legen
            if w['art'] == 'durchfahrt' or (w['art'] != 'strasse' and not w['pts']): continue
            l = w['l']; pts = sorted(w['pts'], key=lambda q: q[0]); ax = []
            lo = 0.5 if (w['art'] == 'strasse' and 0 in w['ecken'] and l >= 3.5) else 0.0; hi = l - (0.5 if (w['art'] == 'strasse' and 1 in w['ecken'] and l >= 3.5) else 0.0)   # Eckpfeiler 0,5 m an der Straßenecke (Antwort 18:36)
            last = lo
            if l < 2.5:
                w['ax'] = [(0.0, l, 'B', None)]; _rz['tuer_kein_platz'] += len(pts); continue
            for k, (t, kind, ref, pt) in enumerate(pts):
                nxt = pts[k + 1][0] if k + 1 < len(pts) else None
                grenze = hi if nxt is None else min(hi, nxt - 1.25)                     # dem nächsten Türpunkt bleibt seine halbe Achse
                best = None
                for q in range(-5, 7):                                               # halbe Achsbreite 1,25–1,8 m: Tür mittig, Stück davor (und am Wandende dahinter) möglichst teilbar
                    hb = 1.5 + 0.05 * q; a0, a1 = t - hb, t + hb
                    if a0 < last - 1e-6 or a1 > grenze + 1e-6: continue
                    wert = ((_moeglich(a0 - last) is None) + (nxt is None and _moeglich(hi - a1) is None), abs(hb - 1.5))
                    if best is None or wert < best[0]: best = (wert, a0, a1)
                if best: a0, a1 = best[1], best[2]
                else:                                                                # kein Platz für eine mittige Achse (Tür nah an Ecke oder Nachbartür): Achse an die Grenze, Tür liegt in ihr
                    a0 = max(last, min(t - 1.25, grenze - 2.5)); a1 = min(grenze, max(a0 + 2.5, t + 0.6))
                    if not (a0 - 1e-6 <= t <= a1 + 1e-6 and a1 - a0 >= 2.5 - 1e-6 and a1 - a0 <= 3.6 + 1e-6): _rz['tuer_kein_platz'] += 1; continue
                    _rz['versetzt'] += 1
                ax.append((a0, a1, kind, (ref, pt))); last = a1
            voll = [(0.0, lo, 'E', None)] if lo else []; last = lo
            for k, a in enumerate(ax):
                voll += _fuelle(last, a[0], 'F', 0 if k == 0 else 1); voll.append(a); last = a[1]
            voll += _fuelle(last, hi, 'F', 1)
            if hi < l: voll.append((hi, l, 'E', None))
            w['ax'] = voll
        for (_i, _j), w in _W.items():                                               # Rollen, Schaufenster links neben der Ladentür (aus Sicht von draußen)
            if 'ax' not in w: continue
            w['cuts'] = [round(a[0], 3) for a in w['ax']] + [round(w['l'], 3)]; w['rol'] = [a[2] for a in w['ax']]; w['n'] = len(w['rol']); w['L'] = []; w['S'] = {}
            for a, q in enumerate(w['ax']):
                if q[2] == 'L': w['L'].append((a, q[3][0])); _pk(_i)['laeden'].append(dict(id=q[3][0], tuer=list(q[3][1]))); _rz['laeden'] += 1
                elif q[2] == 'T': _pk(_i)['tuer'] = list(q[3][1]); _pk(_i).setdefault('tueren', []).append(list(q[3][1])); _rz['tueren'] += 1
            for a, _lid in w['L']:
                links = a - 1 if not w['flip'] else a + 1; rechts = a + 1 if not w['flip'] else a - 1
                for a2 in (links, rechts):
                    if 0 <= a2 < w['n'] and w['rol'][a2] in ('F', 'S'): w['rol'][a2] = 'S'; w['S'][a] = a2; break
            _rz['ecklaeden'] += w['eckladen']; _rz['mauer'] += w['rol'].count('B')
        def _mitte(w, a): return (w['cuts'][a] + w['cuts'][a + 1]) / 2
        def _merke(w, ziel, von=0.0, bis=None):                                      # vorgemerkte Haustür (H): freie Fensterachse, die dem Ziel am nächsten liegt
            bis = w['l'] if bis is None else bis
            kand = [a for a in range(w['n']) if w['rol'][a] == 'F' and von <= _mitte(w, a) <= bis]
            if not kand:                                                             # schmales Ladenhaus ohne Fensterachse: die Haustür nimmt das Schaufenster (Haustür vor zweitem Schaufenster)
                kand = [a for a in range(w['n']) if w['rol'][a] == 'S' and von <= _mitte(w, a) <= bis and 2.5 - 1e-3 <= w['cuts'][a + 1] - w['cuts'][a]]
            if not kand:                                                             # noch schmaler: Mauerstück, das Türfeld 1,6 m plus Mauer 2 × 0,3 m trägt (2,2 m)
                kand = [a for a in range(w['n']) if w['rol'][a] == 'B' and von <= _mitte(w, a) <= bis and w['cuts'][a + 1] - w['cuts'][a] >= 2.2 - 1e-3]
            if not kand: return False
            w['rol'][min(kand, key=lambda a: abs(_mitte(w, a) - ziel))] = 'H'; _rz['vorgemerkt'] += 1; return True
        for _lid in _hl:                                                             # Haustür = Ladentür: Haustür neben dem Laden vormerken
            for w in _W.values():
                for a, l2 in w.get('L', []):
                    if l2 == _lid: _merke(w, _mitte(w, a))
        for (_i, _j), w in _W.items():                                               # lange Straßenwand: kein Stück über 25 m ohne Haustür
            if 'ax' not in w or w['art'] != 'strasse' or w['l'] <= 25: continue
            for _runde in range(6):
                tt = [0.0] + [_mitte(w, a) for a in range(w['n']) if w['rol'][a] in ('T', 'H')] + [w['l']]
                lang = max(((tt[k + 1] - tt[k], tt[k], tt[k + 1]) for k in range(len(tt) - 1)), key=lambda q: q[0])
                if lang[0] <= 25 or not _merke(w, (lang[1] + lang[2]) / 2, lang[1], lang[2]): break
        if _str and not any(r in ('T', 'H') for w in _W.values() if 'ax' in w for r in w['rol']):   # Haus an der Straße ganz ohne Haustür
            for k, w in sorted(_str, key=lambda q: -q[1]['l']):
                if 'ax' in w and _merke(w, w['l'] / 2): break
        _umin = min(HAUS[_i]['u'] for _i, _k in _L)
        for _i, _k in _L:                                                            # Körper, der über dem Boden beginnt (Obergeschoss über der Durchfahrt): Unterseite zeichnen
            if HAUS[_i]['u'] >= _umin + 2.0: HAUS[_i]['us'] = 1; _rz['decken'] += 1
        for (_i, _j), w in _W.items():
            if 'ax' not in w: continue
            _k = _LD[_i]; _hh = HAUS[_i]; s = _hh['s']; bild = _SR == 'probe' and _k['art'] in _RBILD and _hp
            oben_ = _k.get('teil') == 'og'                                           # Körper über der Durchfahrt: das Erdgeschoss ist die Durchfahrt darunter; hier nur stock−1 Obergeschosse, ohne Erdgeschoss-Zonen
            eg = _hh['h'] if s <= 1 else _RAKS.get(_k['art'], 4.2)
            if s > 1 and (_hh['h'] - eg) / (s - 1) < 2.4: eg = max(2.6, _hh['h'] - 2.4 * (s - 1))
            if s > 1 and (eg < 2.6 or (_hh['h'] - eg) / (s - 1) < 2.4): eg = _hh['h'] / s
            _hh['eg'] = round(eg, 3); egk = []; ogk = []
            kiosk = {a: _RWL.get(_lid, {}).get('art') == 'kiosk' for a, _lid in w['L']}
            GS = _GSATZ.get(_k['art']) if (_GTJ and (_SR != 'probe' or _hp)) else None    # Grundteile je Bauart-Satz; ohne Satz Platzhalter (Hallen, Schuppen)
            if bild and not GS: GS = dict(F=['ri_og4', 'ri_og5', 'ri_og6', 'ri_og7'], T=['ri_tuer'], B=['ri_wand'], E=['ri_wand'], og=[['ri_og%d' % q for q in range(8)]], og_wand=['ri_wand'])
            hv = _rz32.crc32(str(_haus).encode()); og_n = hv % len(GS['og']) if GS else 0
            def _ladennr(lid):                                                       # Ladenfront nach Art (grundteile.json „art“), sonst eine der neutralen
                L_ = _GTJ['laeden']; a_ = _RWL.get(lid, {}).get('art')
                return L_['art'][a_] if a_ in L_.get('art', {}) else L_.get('allg', [0, 1, 2])[_rz32.crc32(str(lid).encode()) % len(L_.get('allg', [0, 1, 2]))]
            for a, r in enumerate(w['rol']):
                lid = next((l_ for x, l_ in w['L'] if x == a), None)
                if r == 'L':
                    if kiosk.get(a) and (bild or GS) and w['S'].get(a) == (a - 1 if not w['flip'] else a + 1): key = 'ri_kiosk_r'
                    elif _GTJ and (bild or GS or _SR == 'stadt'): key = (_GTJ['laeden']['L_leer'][0] if _RWL.get(lid, {}).get('leer') or _RHKL.get(lid) else _GTJ['laeden']['L'][_ladennr(lid)])
                    else: key = 'rp_laden'
                elif r == 'S':
                    la = next((x for x, y in w['S'].items() if y == a), None); llid = next((l_ for x, l_ in w['L'] if x == la), None)
                    if (bild or GS) and la is not None and kiosk.get(la) and a == (la - 1 if not w['flip'] else la + 1): key = 'ri_kiosk_l'
                    elif _GTJ and llid is not None and (bild or GS or _SR == 'stadt'): key = (_GTJ['laeden']['S_leer'][0] if _RWL.get(llid, {}).get('leer') or _RHKL.get(llid) else _GTJ['laeden']['S'][_ladennr(llid)])
                    else: key = 'rp_schau'
                elif r == 'T': key = GS['T'][0] if GS and GS.get('T') else 'rp_tuer'
                elif r == 'H': key = 'rp_haus'
                elif r == 'D': key = 'rp_durch'
                elif r in ('B', 'E'): key = (GS['B'][0] if GS.get('B') else GS['og_wand'][og_n % len(GS['og_wand'])]) if GS else 'rp_blind'
                else: key = (GS['F'][a % len(GS['F'])] if GS.get('F') else GS['og'][og_n][4 + a % 4]) if GS else 'rp_fenster'
                egk.append(_RKEYS.index(key))
                ogk.append([_RKEYS.index((GS['og_wand'][og_n % len(GS['og_wand'])] if r in ('B', 'E') else GS['og'][og_n][(a % 4) + 4 * (f % 2)]) if GS else ('rp_blind' if r in ('B', 'E') else 'rp_og')) for f in range(1, s)])
            if oben_:
                ns = max(1, s - 1); egk = [o[0] if o else e_ for o, e_ in zip(ogk, egk)]; ogk = [(o + o[-1:])[1:ns] if o else [] for o in ogk]
                w['rol'] = [r if r in ('B', 'E') else 'F' for r in w['rol']]
            _hh.setdefault('rs', {})[str(_j)] = [w['flip'], ''.join(w['rol']), egk, ogk, w['cuts'], w['art'], w['ecken'], w['eckladen'], _RKEYS.index((GS['og_wand'][og_n % len(GS['og_wand'])]) if GS else 'rp_blind')] + ([1, max(1, s - 1)] if oben_ else [])
            _rz['waende'] += 1; _rz['achsen'] += w['n']
            _pk(_i)
        for _i, v in _rpk.items(): D['rasterPruef'][str(v['nr'])] = v; _rz['koerper'] += 1
    for (_i, _j), _q in _RDW.items():                                               # Wände an der Durchfahrt: glatte Wand über die ganze Höhe (auch am Nachbarhaus)
        _hh = HAUS[_i]; A, B = _hh['p'][_j], _hh['p'][(_j + 1) % len(_hh['p'])]
        _hh.setdefault('rs', {})[str(_j)] = [0, 'W', [_RKEYS.index('rp_dfwand')], [[]], [0.0, round(math.dist(A, B), 3)], 'durchfahrt', [], 0]
        if str(_hh['nr']) not in D['rasterPruef']: D['rasterPruef'][str(_hh['nr'])] = dict(nr=_hh['nr'], art=ARTEN[_hh['a']], stock=_hh['s'], probe=True, tuer=None, laeden=[], haus=None); _rz['koerper'] += 1
    for _q in D['rasterDf']:                                                         # Sturz über der Durchfahrt vorn und hinten, wenn die lichte Höhe (Hausdaten) unter der Erdgeschosshöhe liegt
        _q['sturz'] = 0
        _io = next((_i for _i, _k in _RH.get(_q['haus'], []) if HAUS[_i]['nr'] == _q['og']), None); _dq = next(x for x in _RHJ['durchfahrten'] if x['haus'] == _q['haus'] and x['kasten'] == _q['kasten'])
        if _io is None or _dq.get('hoehe') is None or _q['z'] + _dq['hoehe'] > HAUS[_io]['u'] - 0.2: continue
        p0, p1, p2, p3 = _q['kasten'][:4]; _t = math.dist(p0, p3) or 1; ux, uy = (p3[0] - p0[0]) / _t, (p3[1] - p0[1]) / _t
        _wk = _RKEYS.index('ri_wand' if (_SR == 'probe' and ARTEN[HAUS[_io]['a']] in _RBILD) else 'rp_blind')
        HAUS[_io]['st'] = [[round(p0[0] + ux * 0.5, 3), round(p0[1] + uy * 0.5, 3), round(p1[0] + ux * 0.5, 3), round(p1[1] + uy * 0.5, 3), round(_q['z'] + _dq['hoehe'], 2), HAUS[_io]['u'], _wk],
                           [round(p3[0] - ux * 1.0, 3), round(p3[1] - uy * 1.0, 3), round(p2[0] - ux * 1.0, 3), round(p2[1] - uy * 1.0, 3), round(_q['z'] + _dq['hoehe'], 2), HAUS[_io]['u'], _wk]]
        _q['sturz'] = 1
    D['rasterZonen'] = _RZON; D['rasterVariante'] = 'A'; D['rasterWandart'] = _rart
    D['rasterKeys'] = _RKEYS; D['rasterModus'] = _SR
    if _GTJ:
        D['rasterVoll'] = {_q: _v['voll'] for _q, _v in _GTJ['felder'].items() if _v.get('voll')}
        _ri = ['ri_kiosk_l', 'ri_kiosk_r'] + _GTJ['laeden']['L'] + _GTJ['laeden']['S'] + _GTJ['laeden']['L_leer'] + _GTJ['laeden']['S_leer']
        D['rasterErlaubt'] = {_a: sorted(set(_ri + [_q for _r in ('F', 'T', 'H', 'B', 'E') for _q in _GSATZ[_a].get(_r, [])] + [_q for _l in _GSATZ[_a]['og'] for _q in _l] + _GSATZ[_a]['og_wand'])) for _a in _GSATZ}
        D['rasterErlaubt']['*'] = _ri
    for _q in _RKEYS:
        D['kit'][_q] = _rurl(('art/spiel/raster/' + (('p_' + _q[3:] + '.png') if _q.startswith('rp_') else (_q[3:] + '.webp'))) if _q[:3] in ('rp_', 'ri_') else 'art/spiel/grundteile/' + _GTJ['felder'][_q]['datei'])
    D['rasterLaeden'] = sorted({_l['id'] for _v in D['rasterPruef'].values() for _l in _v.get('laeden', [])})
    D['rasterStat'] = dict(_rz); print('Raster (%s): ' % _SR + json.dumps(_rz, ensure_ascii=False) + ' Wandarten ' + json.dumps(_rart))
# MH-L Sprungpunkte Anfang (Auftrag 2026-12-09-1348-licht, Regel 16): „Test: Licht …“ mit Feld lichtUhr (licht_schicht.js stellt beim Sprung die Uhr vorwärts auf diese Stunde).
# Kein Licht-Punkt liegt genau auf dem Start (sonst stellt jeder Sprung zum Start die Uhr, Befund 29). Orte gemessen in der Probe 09.12.: Start 1075/1140, Laterne 1085,8/1141,8 (Nachbar 1095,4/1163,0), Kiosk 1162/1140 (Blick von 1166,9/1144,9). Nur mit LICHT=1 und SPIEL=1.
if True:
    _LF = 'Licht ist neu (Auftrag 09.12.). Läuft es am Mac nicht flüssig: Adresse mit ?licht=1 (ohne Schatten) oder ?licht=0 (ohne Licht) öffnen und Bescheid geben. '
    for _o in reversed([
        dict(n='Test: Licht – Laternen bei Nacht', x=1088.66, z=1148.18, blick=2.714, lichtUhr=23,
             soll='23 Uhr an einer Straße mit Laternen (alle 28 m am Bordstein, warmes Natriumlicht). Unter jeder Laterne ein heller Fleck auf Gehweg und Fahrbahn, dazwischen dunkel; die Lampenköpfe leuchten. '
                  'Fenster: um 23 Uhr leuchtet rund ein Drittel warm, ab Mitternacht immer weniger. Achte auf: Stimmung, zu hell oder zu dunkel, flackert etwas.',
             fehlt='Laternen sind einfache graue Masten (noch kein gezeichnetes Modell); Licht fällt nur von oben auf den Boden und schwach auf die unteren Wände, auch durch Wände hindurch in Höfe (keine Verdeckung).'),
        dict(n='Test: Licht – Fenster am Abend', x=1075.0, z=1143.0, blick=-0.197, lichtUhr=21,
             soll='21 Uhr am Start: die Häuser vor dir haben erleuchtete Fenster (warm, ein paar bläulich wie ein Fernseher), immer ganze Fenster. Schaufenster und Ladentüren sind bis 22 Uhr hell, danach nur noch Kiosk, Tankstelle und Spielhalle. '
                  'Mit Z die Uhr weiterdrehen: ab Mitternacht gehen die meisten Fenster aus, ab 5 Uhr wieder einige an.',
             fehlt='Welche Fenster leuchten, ist zufällig je Fenster und Stunde, nicht an Bewohner gebunden.'),
        dict(n='Test: Licht – Kiosk in der Nacht', x=1166.95, z=1144.95, blick=-0.785, lichtUhr=2,
             soll='2 Uhr nachts vor einem Kiosk: er hat offen (wie Tankstelle und Spielhalle), seine Scheibe leuchtet und er wirft Licht auf Gehweg und Wand. Gewöhnliche Läden sind um diese Zeit dunkel.',
             fehlt='Der Kiosk-Innenraum ist nicht beleuchtet; keine Leuchtreklame; Tankstelle und Spielhalle leuchten nur als Lichtfleck am Boden, ihre Schaufenster bleiben dunkel.'),
        dict(n='Test: Licht – Schatten am Vormittag', x=1075.0, z=1146.0, blick=-0.197, lichtUhr=9,
             soll='9 Uhr: die Sonne steht im Osten, Häuser, Mauern und Laternenmasten werfen Schatten, die als Graphit-Schraffur gezeichnet sind (Striche statt grauer Fläche, nah deutlicher, in der Ferne weich). '
                  'Mit Z die Uhr weiterdrehen: die Schatten wandern, mittags kurz, abends lang und warm. Sicht 1 (von oben) zeigt es am besten.',
             fehlt='Die Figur wirft noch keinen Schatten; Schatten reichen rund 100 m weit, dahinter ohne; Bäume gibt es noch nicht.'),
        dict(n='Test: Licht – Morgenhimmel', x=1078.0, z=1140.0, blick=-0.197, lichtUhr=6,
             soll='6 Uhr: grauer Morgen (Wunsch des Kollegen): der Himmel blass und grau-bläulich, das Licht flach und kühl, die Laternen brennen noch und gehen bis 8 Uhr aus, einige Fenster sind schon an. Gegen 8 Uhr kommt die Sonne durch.',
             fehlt='Der Himmel ist das vorhandene Tag-/Abend-/Nacht-Bild mit grauem Schleier, kein eigenes Morgenbild.'),
    ]):
        _o.update(fest=1, neu=1, k='Stadt ansehen', soll=_LF + _o['soll']); D['orte'].insert(1, _o)
# MH-L Sprungpunkte Ende
# Böden, Himmel, Zugänge (Auftrag 2026-12-03-2135-boden-zugaenge, Bauzettel docs/plan/bauzettel-boden-zugaenge.md)
if True:
    import base64 as _b64
    from shapely.geometry import Point as _Pt, LineString as _LS
    from shapely.strtree import STRtree as _STR
    from scipy.spatial import cKDTree as _KD
    _url = lambda pf: 'data:image/webp;base64,' + _b64.b64encode(open(pf, 'rb').read()).decode()
    # Bild-Codes der Flächen (≥ 100); Maßstab in m je Bild und Abtönung (Palette: mattes Grün, nicht kräftig)
    _BB = {101: ('g_rasen', 'rasen', 6.0, [.84, .88, .74]), 102: ('g_rasen_arm', 'rasen_arm', 6.0, [.95, .95, .9]), 103: ('g_hof', 'hof', 6.0, [.95, .95, .95]),
           104: ('g_kopf', 'kopf', 1.4, [.95, .95, .95]), 105: ('g_klinker', 'klinker', 1.5, [.92, .9, .9]), 106: ('g_granit', 'granit', 1.0, [.95, .95, .95]),
           107: ('g_platten', 'platten', 1.0, [.95, .95, .95]), 108: ('g_asphalt', 'asphalt_einfach', 8.0, [.95, .95, .95]), 109: ('g_hafen', 'hafen', 5.0, [.92, .92, .92]),   # Maßstab nach Steingröße (zweiter Prüfer 1–3): Großpflaster ~0,2 m, Klinker ~0,22 m, Platten 0,5 m
           110: ('g_rasen', 'rasen', 6.0, [.84, .88, .74])}          # 110: Rasen mit Plattenwegen (Wohnhof der 50er, Platte)
    if os.path.exists('art/spiel/grundteile/b_kopfstein.webp'):   # Grundteile (Nacht 07.12.): Böden im Stil der Stilprobe; Maßstab nach Steinen je Kachel (Kopfstein ~26 × 0,18 m, Platten 6 × 0,4 m, Hofpflaster ~28 × 0,1 m)
        _BB.update({103: ('g_hof', '../grundteile/b_hof', 2.8, [1, 1, 1]), 104: ('g_kopf', '../grundteile/b_kopfstein', 4.7, [1, 1, 1]),
                    107: ('g_platten', '../grundteile/b_gehweg', 2.4, [1, 1, 1]), 108: ('g_asphalt', '../grundteile/b_asphalt', 8.0, [1, 1, 1])})
    _HV = [(sum(q[0] for q in _k['p']) / len(_k['p']), sum(q[1] for q in _k['p']) / len(_k['p']), _k.get('viertel') or '') for _k in json.load(open(os.environ.get('HAEUSER', 'art/karte3/stadt-haeuser/haeuser.json')))['koerper']]
    _kd = _KD([(a, b) for a, b, _ in _HV])
    _markt = [_pl for _pl in K.get('plaetze', []) if 'markt' in _pl['n'].lower()]
    from shapely.geometry import Polygon as _Pg
    _markt = [_Pg(_pl['p']) for _pl in _markt if len(_pl['p']) >= 3]
    def _bild(t, x, y):
        if t == 3: _d, _i = _kd.query((x, y)); return 102 if _d < 150 and _HV[_i][2].startswith('Platte') else 101
        if t == 21: return 106 if any(m.contains(_Pt(x, y)) for m in _markt) else 105
        return {30: 103, 31: 103, 32: 103, 33: 101, 34: 103, 35: 110, 36: 108, 37: 109, 38: 109, 39: 107, 20: 108}.get(t, t)   # 30 Hof wie im Bauzettel, 34 Blockrand: Hof (Prüfer 15)
    _nb = 0
    for _f in D.get('formen') or []:
        _T = _f[2]; _a = 0; _mx = _mz = 0
        for _k in range(0, len(_T), 6):
            _aa = abs((_T[_k + 2] - _T[_k]) * (_T[_k + 5] - _T[_k + 1]) - (_T[_k + 4] - _T[_k]) * (_T[_k + 3] - _T[_k + 1])) / 2; _a += _aa
            _mx += (_T[_k] + _T[_k + 2] + _T[_k + 4]) / 3 * _aa; _mz += (_T[_k + 1] + _T[_k + 3] + _T[_k + 5]) / 3 * _aa
        if not _a: continue
        _n = _bild(_f[0], _mx / _a, _mz / _a)
        if _n != _f[0]: _f[0] = _n; _nb += 1
    for _c, (_k, _d, _m, _t) in _BB.items(): D['kit'][_k] = _url('art/spiel/boden/' + _d + '.webp')
    print('Böden: %d Flächen mit Bild' % _nb)
    # Türbild an der echten Ladentür: flacher Körper 1,6 × 0,12 m, 2,6 m hoch, mittig auf der nächsten Hauswand (Bild art/spiel/fassade/tuer.webp, nur Erdgeschoss-Hälfte)
    _segs = []; _segh = []
    for _hh in HAUS:
        if _hh['h'] < 2.5: continue                                                   # Wände: alle Körper ab 2,5 m Höhe (k = 0 heißt nur ohne Kollision, z. B. G2004 an L103), keine Dachplatten
        _P = _hh['p']
        for _i in range(len(_P)): _segs.append(_LS([_P[_i], _P[(_i + 1) % len(_P)]])); _segh.append(_hh)
    _tree = _STR(_segs); D['arten'].append('ladentuer'); _ia = len(D['arten']) - 1; D['fas'].append(['f2_tuer', [1, 1, 1], 1.2]); D['kit']['f2_tuer'] = _url('art/spiel/fassade/tuer.webp')
    _nt = 0; _ohne = 0
    for _l in LAEDEN:
        if not _l.get('tuer'): continue
        _pt = _Pt(_l['tuer']); _kand = list(_tree.query(_pt.buffer(2.0)))                # Kandidaten bis 2 m, dann der wirklich nächste (nearest allein griff bei L103 daneben)
        _j = min(_kand, key=lambda q: _segs[q].distance(_pt)) if _kand else _tree.nearest(_pt); _sg = _segs[_j]
        if _sg.distance(_pt) > 1.5: _ohne += 1; continue                            # Tür nicht an einer Wand (Daten) – kein Türbild, gezählt
        (_x0, _y0), (_x1, _y1) = _sg.coords; _L = math.hypot(_x1 - _x0, _y1 - _y0) or 1; _tx, _ty = (_x1 - _x0) / _L, (_y1 - _y0) / _L
        _pp = _sg.interpolate(_sg.project(_pt)); _nx, _ny = -_ty, _tx
        if (_l['tuer'][0] - _l['x']) * _nx + (_l['tuer'][1] - _l['y']) * _ny < 0: _nx, _ny = -_nx, -_ny     # Normale nach außen (weg von der Ladenmitte)
        _cx, _cy = _pp.x + _nx * .03, _pp.y + _ny * .03; _hw, _hd = .6, .06                       # Tür 1,2 × 2,4 m (architektur.md 1)
        _poly = [[_cx - _tx * _hw - _nx * _hd, _cy - _ty * _hw - _ny * _hd], [_cx + _tx * _hw - _nx * _hd, _cy + _ty * _hw - _ny * _hd], [_cx + _tx * _hw + _nx * _hd, _cy + _ty * _hw + _ny * _hd], [_cx - _tx * _hw + _nx * _hd, _cy - _ty * _hw + _ny * _hd]]
        if _l['id'] in D.get('rasterLaeden', ()): continue   # mit Raster sitzt die Ladentür im Fassadenbild (Rolle L); Türkörper nur, wo das Raster den Laden nicht setzen konnte
        _z = _segh[_j]['z']; HAUS.append(dict(p=[[round(a, 3), round(b, 3)] for a, b in _poly], z=_z, h=2.4, u=_z, s=1, a=_ia, d=0, nr=990001 + _nt, k=1)); _nt += 1
    print('Türbilder: %d (Türen ohne Wand bis 1,5 m: %d)' % (_nt, _ohne))
    _HS = '_gedeckt' if os.path.exists('art/spiel/himmel/tag_gedeckt.webp') else ''   # gedeckter Himmel nach Referenz 6 (tools/karte3/himmel_angleich.py)
    D['himmel'] = {}
    for _k in ('tag', 'abend', 'nacht'): D['himmel'][_k] = _url('art/spiel/himmel/' + _k + _HS + '.webp')
    D['bodenBilder'] = {str(c): [k, m, t] for c, (k, d, m, t) in _BB.items()}
    D['himmelRand'] = {k: v for k, v in ((k, [round(c / 255, 3) for c in Image.open('art/spiel/himmel/' + k + _HS + '.webp').convert('RGB').crop((0, 470, 2048, 512)).resize((1, 1), Image.BOX).getpixel((0, 0))]) for k in ('tag', 'abend', 'nacht'))}
# ===== Ausgabe =====
# Lichtdaten: Gehwegnetz (nur Punkte und Kanten, für die Laternen) und Lage der Läden (Licht vor der Tür)
_G = json.load(open('art/karte3/gehwege.json'))
D['gehwege'] = dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']], kanten=[e[:4] for e in _G['kanten']])
D['laedenLicht'] = [dict(id=_l['id'], art=_l['art'], x=_l['x'], y=_l['y'], **({'tuer': _l['tuer']} if _l.get('tuer') else {})) for _l in LAEDEN]
# Fundament (Auftrag 2026-12-10-1832-fundament, Okay 10.12., 19:50): Tastentabelle und Warentabelle als Daten, der Kern als eigenes Skript vor dem Motor
D['tasten'] = json.load(open('daten/tasten.json'))['handlungen']
D['waren'] = json.load(open('daten/waren.json'))
# Stufe 2, Leute (Auftrag 2026-12-12-0127-stufe2-leute, Okay 12.12., 01:27 „Stufe 2: lebende Stadt“): nur mit LEBEN=1; ohne den Schalter bleibt die Datei Byte-gleich
LEBEN = os.environ.get('LEBEN') == '1'
if LEBEN:
    import math as _m
    D['leben'] = json.load(open('art/karte3/leben/bevoelkerung.json')); D['tagesablauf'] = json.load(open('daten/tagesablauf.json')); D['belegung'] = json.load(open('daten/belegung.json')); D['reaktionen'] = json.load(open('daten/reaktionen.json'))
    _LO = {_o['id']: _o for _o in D['leben']['orte']}; _NB = {}
    for _e in _G['kanten']: _NB.setdefault(_e[0], []).append((_e[1], _e[3], _e[2])); _NB.setdefault(_e[1], []).append((_e[0], _e[3], _e[2]))
    def _davor(_id, _weit=9.0):                                              # Punkt auf dem Gehweg rund 9 m neben dem Ort, Blick zum Ort (Regel 16: Sprungpunkt zu jedem neuen Stück)
        _o = _LO[_id]; _k0 = _o['k']; _d = {_k0: 0.0}; _r = [_k0]; _best = _k0
        while _r:
            _k = _r.pop(0)
            if _d[_k] >= _weit: _best = _k; break
            for _n, _l, _a in _NB.get(_k, []):
                if _n not in _d and _a != 'tuer' or (_n not in _d and _k == _k0): _d[_n] = _d[_k] + _l; _r.append(_n); _best = _n
        _x, _z = _G['punkte'][_best]; return dict(x=round(_x, 1), z=round(_z, 1), blick=round(_m.atan2(_o['x'] - _x, -(_o['y'] - _z)), 3))
    _LF = 'Die Leute sind Kästen (1,75 m hoch; blau = einfach, braun = arm, rot = wohlhabend, dunkelgrau = Namenlose) – noch keine gezeichneten Figuren. Sie reagieren nicht auf dich, weichen nicht aus und gehen durcheinander hindurch. Keine Autos, Busse und Bahnen. Alle Zeiten und Mengen sind Platzhalter.'
    for _n, _id, _uhr, _soll in (
            ('Markt am Vormittag', 'O:platz:markt', 11, '11 Uhr am Markt: ringsum sind Leute zu Fuß unterwegs, sie kommen aus Haustüren und Läden und verschwinden wieder in einer Tür. Graue Kästen sind Namenlose, farbige sind Benannte mit Tagesplan (Rentner beim Einkauf, Leute auf dem Platz). Entwickler-Hilfen (H), Gruppe „Leute“: Zähler, eine Person verfolgen, Tagesplan zeigen.'),
            ('Berufsverkehr am Bahnhof', 'O:platz:vorplatz', 7, '7 Uhr am Bahnhofsvorplatz: Wer auswärts arbeitet und kein Auto hat, geht jetzt zum Bahnhof und verschwindet im Eingang; zwischen 6:30 und 8 Uhr sind es am meisten. Gegen 16 bis 18 Uhr kommen sie aus dem Bahnhof zurück (mit Z die Uhr vordrehen).'),
            ('Feierabend in der Platte', 'H:T2812_0', 17, '17 Uhr vor dem größten Hochhaus der Platte Ost: Leute kommen von der Arbeit nach Hause und gehen in die Eingänge, andere gehen noch einkaufen oder in die Kneipe.'),
            ('Meile bei Nacht', 'L:L134', 23, '23 Uhr auf der Meile: hier ist nachts mehr los als überall sonst. Stammgäste gehen in die Kneipen und den Club, die Kiezgrößen sind unterwegs.'),
            ('Nachts ist die Stadt leer', 'H:G573', 3, '3 Uhr in der Nordvorstadt: fast niemand ist draußen, höchstens ein einzelner Heimkehrer. Rund 98 von 100 Benannten sind zu Hause (Zähler in den Entwickler-Hilfen).'),
            ('Haltestelle am Morgen', 'O:halt:15', 7, '7 Uhr an einer Haltestelle: Schüler kommen aus den Häusern ringsum und warten hier. Weil noch keine Bahn fährt, verschwinden sie, sobald du wegsiehst; siehst du lange hin, gehen sie nach einer halben Spielstunde zu Fuß zum Bahnhof.')):
        _q = dict(x=_LO[_id]['x'], z=_LO[_id]['y'], blick=0.0) if _id == 'O:platz:markt' else _davor(_id)
        D['orte'].append(dict(n='Test: Leute – ' + _n, k='Leute', fest=1, neu=1, lichtUhr=_uhr, soll=_soll, fehlt=_LF, **_q))
    # Runde 4 (12.12.): Zeugen, Chronik, Gerüchte – ein eigener Sprungpunkt, 4 m neben dem Markt-Punkt (zwei Punkte an derselben Stelle könnte der Uhr-Sprung nicht unterscheiden)
    D['orte'].append(dict(n='Test: Leute – Zeugen am Markt (Test-Tat)', k='Leute', fest=1, neu=1, lichtUhr=17, x=_LO['O:platz:markt']['x'] + 4, z=_LO['O:platz:markt']['y'], blick=0.0,
        soll='17 Uhr am Markt, viele stehen auf dem Platz. Entwickler-Hilfen (H), Gruppe „Leute“: „Test-Tat hier (hart)“ drücken. Wer die Stelle sieht oder in Hörweite ist, wird Zeuge und bekommt eine Marke über dem Kopf: weiß = geht weiter, gelb = bleibt stehen und gafft, rot = läuft weg, hellblau = geht zur nächsten Telefonzelle oder zur Wache. Kleine Marke = nur gehört. Graue Namenlose, die Zeugen werden, werden farbig (sie sind dann Benannte mit Haus und Tagesplan). Unter den Knöpfen stehen die letzte Tat, die Chronik und die Gerüchte je Gebiet.',
        fehlt=_LF + ' Zu Runde 4: Es gibt noch keine echten Taten, nur die Test-Tat. Wer melden geht, kommt an der Telefonzelle an, aber es folgt noch nichts (Polizei kommt in Runde 6). Wer hinter einer Hausecke steht, hört nur. Alle Anteile der Reaktionen sind Platzhalter.'))
    print('Leute: %d Benannte, %d Orte, Sprungpunkte %s' % (len(D['leben']['personen']), len(D['leben']['orte']), json.dumps([[o['n'][14:], o['x'], o['z']] for o in D['orte'] if o.get('k') == 'Leute'], ensure_ascii=False)))
html = open('tools/grund/grund_motor.html').read().replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
_einmal = lambda alt, neu, was: (html.count(alt) == 1 or sys.exit(was + ': Stelle im Motor nicht genau einmal gefunden: ' + alt[:70])) and html.replace(alt, neu)
html = _einmal('<script>\nconst T0=performance.now();', '<script>' + open('tools/fundament/fundament.js').read() + '\n</script><script>\nconst T0=performance.now();', 'Fundament')
# Fassadenbilder der Häuser (aus welt3.py, Auftrag 2026-12-03-2003-bilder-einbauen)
for _alt, _neu in (("const F=KIT?D.fas[h.a]:null", "const F=KIT?(h.fz!=null?D.fasH[h.fz]:D.fas[h.a]):null"),
                   ("const n=Math.max(1,Math.round(l/9.6));u0=l<6.2?.34:0;u1=l<6.2?.66:n", "const n=F[2]?l/F[2]:Math.max(1,Math.round(l/9.6));u0=l<6.2&&!F[2]?.34:0;u1=l<6.2&&!F[2]?.66:n"),
                   ("(dn==='flach'||dn==='karo')?'d_flach':'d_ziegel'", "h.dk||((dn==='flach'||dn==='karo')?'d_flach':'d_ziegel')"),
                   ("dtv=(DT[dn]||DT.flach).map(c=>c*ton)", "dtv=(h.dt||DT[dn]||DT.flach).map(c=>c*ton)"),
                   ("const KSKALA={w_beton:5,", "const KSKALA={d2_alt:2,d2_ziegel:2,d2_schiefer:3,d2_blech:5,w_beton:5,")):
    html = _einmal(_alt, _neu, 'Bilder')
# Fassaden-Raster (aus welt3.py, Auftrag 2026-12-06-1638-raster): Wände mit Raster zeichnet RW
    _RWJS = ("const RV=(()=>{try{return new URLSearchParams(location.search).get('rv')}catch(e){return null}})()||D.rasterVariante,RZ=(D.rasterZonen||{})[RV]||{};"
             "const RR=()=>window.__raster||(window.__raster={modus:D.rasterModus,variante:RV,koerper:[],m:{},decken:[],sturz:[]});"
             "const RW=(h,i,A,B,l,f,hue,F)=>{const e=h.rs&&h.rs[i];if(!e)return false;const flip=e[0],rol=e[1],egk=e[2],ogk=e[3],cu=e[4],n=rol.length,RK=D.rasterKeys,"
             "oben=!!e[9],s=oben?e[10]:h.s,eg=oben?h.h/s:(h.eg||h.h),og=s>1?(h.h-eg)/(s-1):0,base=h.z,dx=(B[0]-A[0])/l,dz=(B[1]-A[1])/l,c=(F?F[1]:[1,1,1]).map((q,j)=>q*f*hue[j]*1.05),S6=6;"
             "const R=RR(),P=(D.rasterPruef||{})[h.nr];"
             "let K=R.m[h.nr];if(!K&&P){K=R.m[h.nr]=Object.assign({},P,{eg:eg,og:og,geschosse:s,waende:[]});R.koerper.push(K)}"
             "const W=K?{i:i,laenge:l,art:e[5],ecken:e[6],eckladen:e[7],achsen:[],og:[]}:null;if(K){K.waende=K.waende.filter(q=>q.i!==i);K.waende.push(W)}"
             "const quad=(key,x0,z0,x1,z1,y0,y1)=>{const ua=flip?S6:0,ub=flip?0:S6;gv(key,x0,y0,z0,ua,S6,c);gv(key,x1,y0,z1,ub,S6,c);gv(key,x1,y1,z1,ub,0,c);gv(key,x0,y0,z0,ua,S6,c);gv(key,x1,y1,z1,ub,0,c);gv(key,x0,y1,z0,ua,0,c)};"
             "for(let a=0;a<n;a++){const x0=A[0]+dx*cu[a],z0=A[1]+dz*cu[a],x1=A[0]+dx*cu[a+1],z1=A[1]+dz*cu[a+1],r=rol[a],key=RK[egk[a]];"
             "if(r==='W'){quad(key,x0,z0,x1,z1,Math.min(h.u,base),base+h.h);if(W)W.achsen.push({c:[(x0+x1)/2,(z0+z1)/2],b:cu[a+1]-cu[a],r:r,key:key,so:0,ge:0});continue}"
             "if(h.u<base-.01)quad('rp_sockel',x0,z0,x1,z1,h.u,base);"
             "const vb=(D.rasterVoll||{})[key],voll=oben||!!vb||key.slice(0,5)==='ri_ki'||key==='ri_tuer',z=RZ[r]||[0,0],ge=vb&&!oben?vb[1]*eg:(voll?0:Math.min(z[1],eg*.2)),so=vb&&!oben?vb[0]*eg:(voll?0:(z[0]>=.9?Math.max(.9,Math.min(z[0],eg-ge-1.6)):z[0]));"
             "let tb=0,st=0;if((r==='T'||r==='H'||r==='D')&&!voll){const b=cu[a+1]-cu[a],wk=RK[e[8]],sf=(RZ.F||[0])[0]||0;tb=r==='D'?Math.min(3.3,Math.max(2.2,b-.6)):1.6;const th=Math.min(r==='D'?3.2:2.7,eg-ge-.3),m=(b-tb)/2,"
             "xa=x0+dx*m,za=z0+dz*m,xb=x1-dx*m,zb=z1-dz*m,top=base+eg-ge;st=top-base-th;"
             "if(sf>0){quad('rp_sockel',x0,z0,xa,za,base,base+sf);quad('rp_sockel',xb,zb,x1,z1,base,base+sf)}quad(wk,x0,z0,xa,za,base+sf,top);quad(wk,xb,zb,x1,z1,base+sf,top);quad(key,xa,za,xb,zb,base,base+th);quad(wk,xa,za,xb,zb,base+th,top)}"
             "else if(vb&&!oben)quad(key,x0,z0,x1,z1,base,base+eg);else{if(so>0)quad('rp_sockel',x0,z0,x1,z1,base,base+so);quad(key,x0,z0,x1,z1,base+so,base+eg-ge)}if(ge>0&&!(vb&&!oben))quad('rp_gesims',x0,z0,x1,z1,base+eg-ge,base+eg);"
             "for(let j=1;j<s;j++){const y0=base+eg+(j-1)*og;quad(RK[ogk[a][j-1]],x0,z0,x1,z1,y0,y0+og);if(W)W.og.push(RK[ogk[a][j-1]])}"
             "if(W)W.achsen.push({c:[(x0+x1)/2,(z0+z1)/2],b:cu[a+1]-cu[a],r:r,key:key,so:so,ge:ge,tb:tb,st:st})}return true};")
    _RUS = "if(KIT&&h.us){const cu_=[.8*ton,.8*ton,.8*ton];for(const q of d)gv('rp_decke',q[0],h.u,q[1],q[0],q[1],cu_);RR().decken.push({nr:h.nr,y:h.u});for(const q of (h.st||[])){const k_=D.rasterKeys[q[6]];gv(k_,q[0],q[4],q[1],0,6,cu_);gv(k_,q[2],q[4],q[3],6,6,cu_);gv(k_,q[2],q[5],q[3],6,0,cu_);gv(k_,q[0],q[4],q[1],0,6,cu_);gv(k_,q[2],q[5],q[3],6,0,cu_);gv(k_,q[0],q[5],q[1],0,0,cu_);RR().sturz.push({nr:h.nr})}}"
    _RUA = "if(h.r3){ // Dachflächen für jeden Grundriss"
    _RA = "let SH=null;const sy=(x,y,z)=>{if(!SH)return y;const dx=SH[2]-SH[0],dz=SH[3]-SH[1],t=((x-SH[0])*dx+(z-SH[1])*dz)/(dx*dx+dz*dz||1);return y+(Math.min(1,Math.max(0,t))-.5)*SH[4]};"
for _alt, _neu in ((_RA, _RA + _RWJS), (_RUA, _RUS + _RUA),
                   ("if(KIT){const c=F[1].map((q,j)=>q*f*hue[j]*1.08);let u0=0", "if(KIT&&h.rs&&RW(h,i,A,B,l,f,hue,F)){lauf+=l;continue}if(KIT){const c=F[1].map((q,j)=>q*f*hue[j]*1.08);let u0=0")):
    html = _einmal(_alt, _neu, 'Raster')
# Test-Brücke (aus welt3.py, claude/the-block-gpu-tests.md): feste Befehle per postMessage, kein eval; ohne Autos und Leute
_BR = "window.__schritt=(dt,n)=>{const k=Math.round(dt*n/Fundament.DT);for(let i=0;i<k;i++)W.schritt()};"   # seit dem Fundament (10.12.): feste Schritte des Fundaments
_BRJS = (";window.addEventListener('message',e=>{const m=e.data;if(!m||m.theblock!==1)return;const an=r=>{try{e.source.postMessage({theblock:1,id:m.id,r},'*')}catch(x){}};try{"
         "if(m.cmd==='fertig')return an({fertig:!!window.__fertig,fehler:String(window.__fehler||'')});"
         "if(m.cmd==='stand')return an({stand:window.__stand||null,uhr:window.__uhr?window.__uhr.t:null,gl:(()=>{const d=gl.getExtension('WEBGL_debug_renderer_info');return d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)})()});"
         "if(m.cmd==='orte')return an([...document.querySelectorAll('#devliste button')].map(b=>b.title));"
         "if(m.cmd==='sprung'){const b=[...document.querySelectorAll('#devliste button')].find(x=>x.title===m.name);if(!b)return an({ok:false});b.click();return an({ok:true})}"
         "if(m.cmd==='kamera'){kam.modus=+m.modus;return an({ok:true,modus:kam.modus})}"
         "if(m.cmd==='schritt'){const n=Math.min(3600,+m.n||1),dt=+m.dt||1/30,k=Math.min(36000,Math.round(n*dt/Fundament.DT));for(let i=0;i<k;i++)W.schritt();return an({ok:true})}"
         "if(m.cmd==='messe'){const n=Math.min(600,+m.n||60),t=[];for(let i=0;i<n;i++){W.schritt();const a=performance.now();zeichne(1/60);gl.finish();t.push(performance.now()-a)}t.sort((x,y)=>x-y);"
         "return an({n,mittel:t.reduce((x,y)=>x+y,0)/n,median:t[n>>1],p95:t[Math.floor(n*.95)],max:t[n-1]})}"
         "if(m.cmd==='bild'){zeichne(0);return an({url:document.querySelector('canvas').toDataURL('image/jpeg',.8)})}"
         "an({fehler:'unbekannter Befehl'})}catch(x){an({fehler:String(x)})}});")
html = _einmal(_BR, _BR + _BRJS, 'Test-Brücke')
# Böden mit Bildern und Himmel (aus welt3.py, Auftrag 2026-12-03-2135-boden-zugaenge; ohne Marken und Taste O)
_BR = D['bodenBilder']; _keys = sorted({v[0] for v in _BR.values()})
_glsl = 'uniform sampler2D ' + ','.join('S%d' % i for i in range(len(_keys))) + ';'
_zw = ['t==%d.?texture(S%d,q/%.1f).rgb*vec3(%.2f,%.2f,%.2f)' % (int(_c), _keys.index(_k), _m, *_t) for _c, (_k, _m, _t) in sorted(_BR.items(), key=lambda q: int(q[0]))]
_ip = _keys.index('g_platten')
_neu = ("void main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;vec3 c=t>99.?(" + ':'.join(_zw) + ":vec3(1,0,1)):farbe(t);"
        "if(t==101.||t==102.||t==110.)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.6);"            # Rasen entsättigt (zweiter Prüfer 6)
        "if(t==110.){vec2 g=abs(fract(q/14.)-.5)*14.;c=mix(c,texture(S%d,q/1.).rgb*.95,step(min(g.x,g.y),.8));}" % _ip +
        "o=vec4(dunst(c*vc,vd),1.);}`):null;")
_bind = "if(formB&&P_FORM){setz(P_FORM);" + "[" + ",".join("['S%d','k_%s']" % (i, k) for i, k in enumerate(_keys)) + "].forEach(([u,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[t]);gl.uniform1i(gl.getUniformLocation(P_FORM,u),i)});gl.activeTexture(gl.TEXTURE0);"
for _alt, _n in (("void main(){vec3 c=farbe(floor(vuv.x+.5));o=vec4(dunst(c*vc,vd),1.);}`):null;", _neu),
                 ("if(formB&&P_FORM){setz(P_FORM);", _bind),
                 ("gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);", "gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(window.__himmel)window.__himmel(gl,eye,ziel,w,h,fov,kam.modus);"),
                 ("gl.uniform3f(gl.getUniformLocation(p,'nebelf'),.937,.914,.863)", "gl.uniform3fv(gl.getUniformLocation(p,'nebelf'),window.__nebelF||[.937,.914,.863])"),
                 ("out vec4 o;${FARBE}\nvoid main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;", "out vec4 o;${FARBE}" + _glsl + "\nvoid main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;")):
    html = _einmal(_alt, _n, 'Böden')
_k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/grund/himmel.js').read() + html[_k:]
# Licht (aus welt3.py, Auftrag 2026-12-09-1348-licht, Okay 09.12., 13:58): Sonne, Schatten als Schraffur, Laternen, Fenster, Ladenlicht; Uhr des Motors (Taste Z +1 h)
import subprocess
_pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/grund/licht_schicht.js', 'tools/grund/himmel.js', 'src/k3/licht.js'], capture_output=True, text=True)
assert _pk.returncode == 0, 'Licht: Code im Zeilenkommentar (F86): ' + _pk.stdout
_LGLSL = open('tools/karte3/licht.glsl').read().replace('`', '').replace('${', '')
for _alt, _neu in [
        ("out vec3 vp;\nvoid main(){vuv=uv;vc=c;vp=p;", "out vec3 vp;out vec3 vw;\nvoid main(){vuv=uv;vc=c;vp=p;vw=p;"),
        ("const NEBEL=`uniform vec3 nebelf;uniform float nebel;vec3 dunst(vec3 c,float d){",
         "const NEBEL=`uniform vec3 nebelf;uniform float nebel;" + _LGLSL + "vec3 dunst(vec3 c,float d){c=lLicht(c,d);"),
        ("gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}",
         "gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));{gl.useProgram(p);const a_=gl.getUniformLocation(p,'lSM'),b_=gl.getUniformLocation(p,'lLM');if(a_)gl.uniform1i(a_,15);if(b_)gl.uniform1i(b_,14)}return p}"),
        ("hell=(nx,nz)=>.78+.22*Math.max(0,-nx*.5+nz*.86)", "hell=(nx,nz)=>window.__lichtAn?.9:.78+.22*Math.max(0,-nx*.5+nz*.86)"),
        ("gl.uniform1f(gl.getUniformLocation(p,'nebel'),nebel)};", "gl.uniform1f(gl.getUniformLocation(p,'nebel'),nebel);window.__lichtU&&__lichtU(p)};"),
        ("gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);", "if(window.__lichtVor)__lichtVor(gl,eye,ziel,w,h);gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);"),
        ("for(const key in kitG){gl.uniform1f(gl.getUniformLocation(P_KIT,'modus'),", "for(const key in kitG){window.__lichtKey&&__lichtKey(P_KIT,key);gl.uniform1f(gl.getUniformLocation(P_KIT,'modus'),"),
        ("else t=texture(T,vuv/skala).rgb;o=vec4(dunst(t*vc,vd),1.);}", "else{vec4 t4=texture(T,vuv/skala);t=t4.rgb;lGlas=t4.a<.9?1.:0.;lUV=vuv/skala;}o=vec4(dunst(t*vc,vd),1.);}"),
        ("textureGrad(T,vec2(vuv.x,v),dFdx(q),dFdy(q)).rgb;}", "textureGrad(T,vec2(vuv.x,v),dFdx(q),dFdy(q)).rgb;if(g>=0.){float a4=textureGrad(T,vec2(vuv.x,v),dFdx(q),dFdy(q)).a;float a8=a4*255.;lGlas=a8<235.?1.:0.;lFm=1.;vec3 vq=floor(vc*64.+.5);lFid=vec3(floor(vuv.x)*9.+floor((a8-152.)/8.+.5)+vq.x*131.,floor(g)+vq.y*71.,vq.z*53.);}}"),
        ("setz(P_TEX);gl.uniform1i(gl.getUniformLocation(P_TEX,'T'),0);let dynD=0;", "setz(P_TEX);gl.uniform1i(gl.getUniformLocation(P_TEX,'T'),0);window.__lichtFlach&&__lichtFlach(P_TEX,1);let dynD=0;"),
        ("\n // Von weit oben ist die Figur zu klein", "\n if(window.__lichtZeichne)rufe+=__lichtZeichne(setz);\n // Von weit oben ist die Figur zu klein")]:
    html = _einmal(_alt, _neu, 'Licht')
html = html.replace('<body>', '<body><script>window.__lichtAn=(new URLSearchParams(location.search).get("licht")||"2")!=="0";</script>', 1)
sys.path.insert(0, 'tools/karte3'); import licht_glas as _lg   # Glas der Fassadenbilder als Alpha (Wand 255, Glas 200), damit der Shader Fenster erkennt
_n = 0
for _k, _u in list(D.get('kit', {}).items()):
    if not _lg.glas_art(_k) or not _u.startswith('data:image/'): continue
    _neu = _lg.mit_glas(_k, _u)
    if _neu and html.count(_u): html = html.replace(_u, _neu); _n += 1
print('Licht: %d Fassadenbilder mit Glas-Maske' % _n)
_k = html.rindex('</script></body></html>')
html = html[:_k] + '</script><script>' + open('src/k3/licht.js').read() + '\n;' + open('tools/grund/licht_schicht.js').read() + html[_k:]
if LEBEN:
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/leben/leben.js', 'tools/leben/leben_schicht.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'Leute: Code im Zeilenkommentar (F86): ' + _pk.stdout
    for _alt, _neu in (("</script><script>\nconst T0=performance.now();", "</script><script>" + open('tools/leben/leben.js').read() + "\n</script><script>\nconst T0=performance.now();"),
                       ("\n // Von weit oben ist die Figur zu klein", "\n if(window.__leuteZeichne)rufe+=__leuteZeichne(setz);\n // Von weit oben ist die Figur zu klein"),
                       ("<b>THE BLOCK · Fundament</b><small>'+D.info.karte+' · leere Stadt mit Fundament</small>'", "<b>THE BLOCK · Stufe 2, Leute</b><small>'+D.info.karte+' · Stadt mit Leuten (Kästen)</small>'")):
        html = _einmal(_alt, _neu, 'Leute')
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('tools/leben/leben_schicht.js').read() + html[_k:]
html = html.replace('__MB__', '%.1f' % (len(html.encode()) / 1e6))
AUS = os.environ['AUS']
open(AUS, 'w').write(html)
print(AUS, round(len(html.encode()) / 1e6, 2), 'MB ·', len(HAUS), 'Körper ·', len(ORTE), 'Sprungpunkte')
