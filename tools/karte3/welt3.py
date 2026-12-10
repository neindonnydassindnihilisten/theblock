#!/usr/bin/env python3
# THE BLOCK – Karte 3: Welt bauen (Schritt 2, Bauzettel docs/plan/bauzettel-karte3.md). Die Welt LIEST NUR (U2):
# Höhe je Feld, Bruchkanten, Wasserspiegel, Felder und Körper kommen fertig aus dem Generator (tools/karte3/gen.py). Hier wird nichts geformt, angepasst oder hinterfüllt.
# Motor, Figur und Kameras sind dieselben wie in Karte 2 (tools/welt_motor.html); der Figur-Teil ist aus tools/welt_bau.py übernommen (Karte 2 bleibt unberührt).
# Aufruf: python3 tools/karte3/welt3.py   → dist/der-block-karte3.html
import subprocess
import math, os, sys, json, base64, io, math, heapq
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import editor_teile as ET
import glieder as GL
import welt_boden as WB
import welt_kanten as WK
ORDNER = os.environ.get('KARTE3', 'art/karte3')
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
if os.environ.get('GEO') == '1' and K.get('geo'):
    import geo_boden as _GB, shapely
    _GD = json.load(open(K['geo']['stand']))
    _G = _GB.gehweg_abstand(_GB.vv(_GD['strassenraum']), W, M, WB.S)
    GEO_FL = _GB.formen(_GD, PFLASTER, WB.PARKPLATZ)
    print('L3: Gehwegkante aus dem Straßenraum-Vieleck; %d Formen (Grün, Plätze, Grundstücke)' % len(GEO_FL))
if os.environ.get('BODEN_NEU') == '1' and K.get('flaechen'):
    import boden_fein as _BF
    _FL, _, _flz = _BF.baue(K, T, A, _R, _G, PFLASTER, WB.PARKPLATZ)
    _G, A2N = _BF.glaetten(_FL, _R, _G, A2N, K=K, ueber0=_flz['ueber0'], ueber_codes=_flz['ueber_codes'])
    print('Boden aus Flächen (SB15): Lücken gefüllt %.1f m², doppelt %.1f m², Keil zu Gehweg %.1f m², Straßenfelder zu Gehweg %.1f m², Spalt zum Grundstück %.1f m², Sonderfläche/Platz aus dem Band %.1f m²' % (
        _flz['m2']['luecke_px'], _flz['m2']['doppelt'], _flz['m2']['keil_px'], _flz['m2']['strasse_px'], _flz['m2']['spalt_px'], _flz['m2']['ueber_im_band_px']))
# Boden als Formen (Auftrag 16.11., 16:05, bauzettel-boden-formen.md): Flächen als eigene flache Körper aus ihren Vielecken; der Boden darunter zeigt dort Gehweg.
# Vorerst nur mit BODEN_FORMEN=1 (Probe, zusammen mit BODEN_NEU=1).
FORMEN = None
if GEO_FL is not None:
    import boden_formen as _BFo
    FORMEN, _drz = _BFo.dreiecke(GEO_FL, Z, BRUCH, M)
    _fcodes = sorted({u['code'] for u in K.get('nutzungen', [])} | {PFLASTER, WB.PARKPLATZ})
    print('L3 Formen: %d Stücke, %d Dreiecke (eben %d, am Netz %d), höchstens %.2f m über dem Gelände' % (len(FORMEN), _drz['dreiecke'], _drz['stuecke_eben'], _drz['netz'], _drz['gehoben_max']))
elif os.environ.get('BODEN_FORMEN') == '1' and K.get('flaechen'):
    import boden_formen as _BFo
    _fl, _flz2 = _BFo.formen(K, _R, _G0, PFLASTER, WB.PARKPLATZ)
    FORMEN, _drz = _BFo.dreiecke(_fl, Z, BRUCH, M)
    _fcodes = sorted({u['code'] for u in K.get('nutzungen', [])} | {PFLASTER, WB.PARKPLATZ})
    _vor = np.isin(A2N, _fcodes)                          # nur gezählt: die Bodenart bleibt (Spiellogik typ() liest sie), der Shader zeichnet diese Codes als Gehweg (zweiter Prüfer 17:2x)
    print('Boden als Formen: %d Stücke, %d Dreiecke (eben %d, am Netz %d), höchstens %.2f m über dem Gelände; Lücken gefüllt %.1f m² (ohne Nachbar %.1f m²), im Band %.1f m², doppelt %.1f m²; im Shader Gehweg statt Fläche: %d Bildpunkte (Spiellogik unverändert)' % (
        len(FORMEN), _drz['dreiecke'], _drz['stuecke_eben'], _drz['netz'], _drz['gehoben_max'], _flz2['luecke_m2'], _flz2['luecke_ohne_nachbar_m2'], _flz2['im_band_m2'], _flz2['doppelt_m2'], int(_vor.sum())))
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
    o['k'] = 'Neu zum Testen' if o.get('neu') else 'Getestet (Schritte 1–2)' if o['n'].startswith('Test: ') else 'Pflichtorte (Lage)' if o['n'].startswith('Ort: ') else 'Start'
    ORTE.append(o)
if FORMEN and GEO_FL is None:                            # Sprungpunkte der Probe „Boden als Formen“ (Auftrag 16.11., 16:05), vorn in „Neu zum Testen“
    _ST, _GEF = _BFo.teststellen(K, _fl, Z, BRUCH, M)
    _SOLL = {'rathaus_suedost': ('Rathaus-Südostecke', 'Die rote Fläche endet genau an der Ecke, kein roter Zipfel auf dem Gehweg.'),
             'einmuendung': ('Einmündung Fußgängerzone', 'Die Grundstücksecke ist eine gerade Ecke, keine Grundstücksfarbe auf dem Gehweg.'),
             'markt_faden': ('Markt, Grünstreifen', 'Zwischen Markt, Sonderfläche und Gehweg kein grüner oder heller Faden.'),
             'steilste_flaeche': ('Steilste Fläche (%.1f %%)' % _GEF, 'Die Fläche liegt am Hang auf dem Boden: nicht schwebend, nicht im Boden versunken, keine Risse.'),
             'wendekreis': ('Wendekreis', 'Grundstücke enden am Gehwegring, der Ring bleibt gleich breit.')}
    _PO = [dict(n='Test: Formen – ' + _SOLL[k][0], x=round(x, 1), z=round(y, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen',
                 soll=_SOLL[k][1] + ' Flächen sind jetzt eigene Körper aus ihren Vielecken (Probe, nur diese Datei).', fehlt='–') for k, (x, y) in _ST.items()]
    ORTE = ORTE[:1] + _PO + ORTE[1:]                     # der Start bleibt vorn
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
AUTOS = [[round(START[0] + 6, 1), round(START[1] + 4, 1), 1.57, 3.6, 1.5, 1.44, 'Kleinwagen']]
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
         tuerme=[], plaetze=[[_pl['n'], [[x / M, y / M] for x, y in _pl['p']]] for _pl in K.get('plaetze', [])], boden=BODEN, **({'formen': FORMEN} if FORMEN else {}), karte=KARTE, mark=MARK, legende=LEGENDE, namen=NAMEN, autos=AUTOS, tex=TEX, rig=RIG, oben=OBEN, ego=EGO,
         info=dict(karte=K['name'], stand='Karte 3, L3: Boden und Felder aus der Geometrie' if GEO_FL is not None else 'Karte 3, Schritt 2: Grundstufe (Gelände, Wasser, Kai, Bahn, Hauptstraßen)', haeuser=GEBAEUDE, meter=[W * M, H * M], pruef=PRUEF))
# Verkehr Karte 3 (Auftrag 2026-11-18-0048): mit VERKEHR3=<spurnetz.json> kommen Fundament, Rechenkern und ein schlankes Spurnetz in die Datei
KERN = ''
if os.environ.get('VERKEHR3'):
    _N = json.load(open(os.environ['VERKEHR3'])); _r = lambda P: [[round(x, 1), round(y, 1)] for x, y in P]
    _netz = dict(knoten=[dict(id=k['id'], art=k['art'], regel=k['regel']) for k in _N['knoten']],
                 # alle Felder der Richtung außer dem Straßennamen (18.11. nachts: hier fehlten 'kante' und 'einspurig' – im Spiel galten die Regeln der einspurigen Gassen nicht, Gegenverkehr stieß zusammen)
                 richtungen=[dict({k: v for k, v in r.items() if k not in ('strasse', 'spuren')}, spuren=[dict(i=q['i'], p=_r(q['p']), l=q['l'], d=q['d']) for q in r['spuren']]) for r in _N['richtungen']],
                 boegen=[dict(id=b['id'], knoten=b['knoten'], von=b['von'], nach=b['nach'], art=b['art'], p=_r(b['p']), l=b['l'], tempo=b['tempo'], feinde=b['feinde'], weicht=b['weicht']) for b in _N['boegen']],
                 phasen=_N['phasen'], parken=[dict(id=q['id'], x=round(q['x'], 1), y=round(q['y'], 1), a=q['a'], richtung=q['richtung'], s=q['s']) for q in _N['parken']])
    _LG = json.load(open('art/karte3/lage.json'))
    D['k3v'] = dict(netz=_netz, beleg=json.load(open('daten/belegung-sa.json')), viertel=[dict(n=v['n'], p=v['p']) for v in _LG['viertel']])
    KERN = open('src/k3/fundament.js').read() + '\n' + open('src/k3/verkehr.js').read()
    if os.path.exists('art/karte3/gehwege.json') and os.environ.get('FUSS3', '1') == '1':   # Fußgänger (Auftrag 2026-11-18-0048): Gehwegnetz schlank (Punkte, Kanten mit Art und Ampel-Phase)
        _G = json.load(open('art/karte3/gehwege.json'))
        D['k3f'] = dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],
                        kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']])
        KERN += '\n' + open('src/k3/fuss.js').read()
        _fw = {}
        _bhf = next(o['p'] for o in _LG['orte'] if o['n'].startswith('Bahnhof'))   # belebte Stelle: je Art der Übergang, der dem Bahnhof am nächsten liegt
        for _e in sorted(_G['kanten'], key=lambda e: math.dist(_G['punkte'][e[0]], _bhf)):   # Sprungpunkte: ein Ampel-Übergang, ein Übergang ohne Ampel an einem Knoten, ein Fußweg über die Straße
            if _e[2] != 'uebergang' or _e[3] < (5 if _e[4].get('weg') else 8): continue
            _m = _e[4]; _art = 'Ampel-Übergang' if _m['art'] == 'ampel' else 'Fußweg über die Straße' if _m.get('weg') else 'Übergang ohne Ampel'
            if _art in _fw: continue
            (_ax, _ay), (_bx, _by) = _G['punkte'][_e[0]], _G['punkte'][_e[1]]
            _nb = [f for f in _G['kanten'] if f is not _e and f[2] in ('gehweg', 'weg') and f[3] >= 6 and _e[0] in (f[0], f[1])]   # 4 m auf dem anschließenden Gehweg stehen, nicht auf der Fahrbahn
            if not _nb: continue
            _o = _G['punkte'][_nb[0][1] if _nb[0][0] == _e[0] else _nb[0][0]]; _l = math.hypot(_o[0] - _ax, _o[1] - _ay)
            _sx, _sy = _ax + (_o[0] - _ax) / _l * 4, _ay + (_o[1] - _ay) / _l * 4
            _bx, _by = (_ax + _bx) / 2, (_ay + _by) / 2
            _fw[_art] = dict(n='Test: Fußgänger – ' + _art, x=round(_sx, 1), z=round(_sy, 1), blick=round(math.atan2(_bx - _sx, -(_by - _sy)), 2), fest=1, neu=1, k='Neu zum Testen',
                             soll='Fußgänger (Rohbau, Puppen): laufen auf dem Gehweg rechts, warten am Bordstein und queren ' + {'Ampel-Übergang': 'nur bei Fußgänger-Grün (Fußgänger-Ampel noch unsichtbar)', 'Übergang ohne Ampel': 'nur mit Lücke; Autos halten vor dem Übergang, solange einer darauf ist', 'Fußweg über die Straße': 'den Fußweg über die Fahrbahn wie einen Übergang'}[_art] + '; niemand erscheint im Bild, Leute gehen auch in Häuser. ?leute=0 schaltet sie ab, ?leute=2 doppelt so viele.', fehlt='Zebrastreifen, Ampelmasten, Ausweichen untereinander und vor dem Spieler')
        D['orte'][1:1] = list(_fw.values())
    if os.environ.get('FAHREN3', '1') == '1':                             # Fahren (Auftrag 2026-11-18-1155): Modul src/k3/fahren.js und vier Sprungpunkte mit hingestelltem Wagen
        KERN += '\n' + open('src/k3/fahren.js').read()
        # Alles ums Fahren (Auftrag 2026-11-18-1432): Modul src/k3/cockpit.js und die Bilder des alten Spiels für Ego am Steuer (am 18.11. unverändert nach art/fahren/cockpit kopiert, Herkunft dort in LIESMICH.md)
        KERN += '\n' + open('src/k3/cockpit.js').read()
        _cm = json.load(open('art/fahren/cockpit/meta.json')); _ck = {}
        for _t in ('dash', 'innen', 'lenkrad', 'lenkrad1', 'schalt', 'tippen'):
            for _n in (_t, _t + '_skin', _t + '_sleeve'):
                _ck[_n] = 'data:image/webp;base64,' + base64.b64encode(open('art/fahren/cockpit/' + _n + '.webp', 'rb').read()).decode()
        D['cockpit'] = dict(src=_ck, meta={_t: _cm[_t] for _t in ('dash', 'innen', 'lenkrad', 'lenkrad1', 'schalt', 'tippen')})
        _bhf = next(o['p'] for o in _LG['orte'] if o['n'].startswith('Bahnhof'))
        _kn = {k['id']: k for k in _N['knoten']}
        def _spur(r): return max(r['spuren'], key=lambda q: q['d'])         # rechte Spur
        def _laenge(P): return sum(math.dist(P[i], P[i + 1]) for i in range(len(P) - 1))
        def _gerade(P):                                                   # Abweichung der Polylinie von der Sehne
            (ax, ay), (bx, by) = P[0], P[-1]; L = math.hypot(bx - ax, by - ay) or 1
            return max(abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L for x, y in P)
        def _punkt(P, s):                                                 # Lage und Richtung s Meter nach dem Anfang
            for i in range(len(P) - 1):
                l = math.dist(P[i], P[i + 1])
                if s <= l or i == len(P) - 2:
                    t = min(1, s / l) if l else 0; x = P[i][0] + (P[i + 1][0] - P[i][0]) * t; y = P[i][1] + (P[i + 1][1] - P[i][1]) * t
                    return x, y, math.atan2(P[i + 1][0] - P[i][0], -(P[i + 1][1] - P[i][1]))
                s -= l
        def _nah(r): return math.dist(_spur(r)['p'][0], _bhf)
        _wahl_f = {}
        _R = sorted(_N['richtungen'], key=_nah)
        for r in _R:
            P = _spur(r)['p']; L = _laenge(P)
            if 'Gerade' not in _wahl_f and r['kl'] == 'haupt' and L > 120 and _gerade(P) < 1.5: _wahl_f['Gerade'] = (r, 15)
            if 'Kreuzung' not in _wahl_f and str(r['nach']) in _N['phasen'] and L > 40 and not r['kreisel']: _wahl_f['Kreuzung'] = (r, L - 30)
            if 'Gasse' not in _wahl_f and r['kl'] == 'gasse' and L > 50: _wahl_f['Gasse'] = (r, 6)
            if 'Kreisel' not in _wahl_f and _kn[r['nach']]['art'] == 'kreisel' and not r['kreisel'] and L > 40: _wahl_f['Kreisel'] = (r, L - 30)
            # Fassung 6 (Auftrag 2026-11-18-2018): Anlauf von rund 150 m auf eine Kreuzung, um mit der Handbremse um die Ecke zu driften
            if 'Drift Ecke' not in _wahl_f and r['kl'] in ('haupt', 'sammel') and str(r['nach']) in _N['phasen'] and L > 170 and not r['kreisel'] and _gerade(P) < 1.5: _wahl_f['Drift Ecke'] = (r, L - 160)
        # Startwagen auf die nächste rechte Spur einer Wohn-, Sammel- oder Hauptstraße neben dem Start (bis 18.11. stand er 6 m neben dem Start – in einem Hof, nicht frei)
        _best = None
        for r in _N['richtungen']:
            if r['kl'] not in ('wohn', 'sammel', 'haupt') or r['einspurig']: continue
            P = _spur(r)['p']; L = _laenge(P)
            if L < 30: continue
            for s_ in range(10, int(L) - 10, 3):
                x, y, b = _punkt(P, s_); d = math.dist((x, y), START[:2])
                if _best is None or d < _best[0]: _best = (d, x, y, b)
        if _best: D['autos'] = [[round(_best[1], 1), round(_best[2], 1), round(_best[3], 3), 3.6, 1.5, 1.44, 'Kleinwagen']]
        for _art, (r, s0) in _wahl_f.items():
            x, y, b = _punkt(_spur(r)['p'], s0); fx, fy = math.sin(b), -math.cos(b)   # du stehst 4 m hinter dem Wagen auf der Spur
            D['orte'].insert(1, dict(n='Test: Fahren – ' + _art, x=round(x - fx * 4, 1), z=round(y - fy * 4, 1), blick=round(b, 2), auto=[round(x, 1), round(y, 1), round(b, 3)], fest=1, neu=1, k='Neu zum Testen',
                soll='Der Wagen steht vor dir auf der Spur (hingehen, F einsteigen) – Start mit dem Turbo GT; im Entwickler-Menü (H) oben den Wagen wählen (alle 17 des alten Spiels, Drift geprüft für Turbo GT und Rostlaube), dann „Auto hierher“. Fahrphysik Fassung 8 (18.11., 22:23): W Gas, S Bremse, A D lenken, Leertaste Handbremse (ab 30 km/h 3 s Zeitlupe mit halber Geschwindigkeit, danach 3 s Pause) – das Heck bricht nur mit der Handbremse aus. Im Drift lenkst du direkt: einlenken = enger Kreis (rund 4–5 m), Taste los = Winkel bleibt (mit Gas), gegenlenken = Nase kommt schnell zurück, Gas weg richtet den Wagen auf. Normales Fahren dreht direkt ein (rund 9–10 m bei 50 km/h), Lenkung 35° langsam, rund 32° bei 80 km/h; Gänge 1–4 von Hand (Turbo GT bis rund 82/134/182/220 km/h, Rostlaube 43/70/96/116), R rückwärts, T Automatik an/aus (dann S im Stand rückwärts); Gewicht wandert, Federung nickt und rollt; im Auto wechselt V die Sicht. Stoß an Wänden ohne Schaden. Dazu alles ums Fahren aus dem alten Spiel (18.11., 14:32): Sicht 3 (Brust) am Steuer mit Armaturenbrett (Tacho, Drehzahl, Gang, Radio), Lenkrad und Händen, Maus zum Umschauen; in Sicht 1 und 2 rechts Lenkrad und Schaltkulisse mit vier Gängen (antippen schaltet); Kamera hinter dem Auto an der Schnur, von oben steigt sie mit dem Tempo (GTA 3); Motor, Quietschen, Radio (B), Hupe (G); Karosserie neigt sich, Reifenspuren, Fahrtwind-Striche, Rütteln beim Aufprall. ' +
                     {'Gerade': 'Hier: lange gerade Hauptstraße – hochschalten (Turbo GT 0–100 in rund 5 s, Rostlaube 0–50 in rund 4 s), Vollbremsung (rund 10–11 m aus 50 km/h).', 'Kreuzung': 'Hier: vor einer Ampel-Kreuzung – Abbiegen, Ampel und Verkehr.', 'Gasse': 'Hier: enge Gasse – Handbremse und R-Gang.', 'Kreisel': 'Hier: vor einem Kreisverkehr – Drift.', 'Drift Ecke': 'Hier: rund 150 m Anlauf auf eine Kreuzung – mit 40–60 km/h (Rostlaube) oder 70–90 km/h (Turbo GT), Gang 2–3, einlenken, kurz Leertaste, dann Gas halten und mit A/D den Winkel halten (bis etwa 45°); Gas weg fängt den Wagen.'}[_art],
                fehlt='Nitro (später), Schaden, Sprünge, Bremslichter, weitere Wagen im Spiel (Werte für alle 17 stehen in der Tabelle), Reifenstaub und Funken, Nacht im Innenraum; Bilder am Steuer noch im alten Stil; Fußgänger weichen dem Wagen nicht aus'))
        # Fassung 7 (Auftrag 2026-11-18-2128-fahren): „Test: Fahren – enge Ecke rechts/links“ an 90°-Ecken zwischen Wohnstraßen (tools/karte3/fahren_orte.py), gleicher Grundtext wie „Gerade“
        import fahren_orte as _FO
        _g = next(o for o in D['orte'] if o['n'] == 'Test: Fahren – Gerade'); _gs = _g['soll'][:_g['soll'].index('Hier: ')]
        for _o in reversed(_FO.orte(_N, _bhf, _gs, _g['fehlt'])): D['orte'].insert(1, _o)
    _wahl = {}                                                           # Sprungpunkte „Test: Verkehr – …“: je eine Ampel, ein Kreisel, eine Vorfahrt, rechts vor links (am Bordstein daneben)
    for _k in _N['knoten']:
        _a = {'ampel': 'Ampel', 'kreisel': 'Kreisel', 'vorfahrt': 'Vorfahrt', 'rvl': 'rechts vor links'}.get(_k['regel'])
        if not _a or _a in _wahl or (_k['regel'] in ('vorfahrt', 'rvl') and _k['art'] != 'kreuzung'): continue
        _pk = min(_N['parken'], key=lambda q: (q['x'] - _k['x']) ** 2 + (q['y'] - _k['y']) ** 2)
        if math.hypot(_pk['x'] - _k['x'], _pk['y'] - _k['y']) > 40: continue
        _sx, _sy = _pk['x'] - math.sin(_pk['a']) * 2.4, _pk['y'] + math.cos(_pk['a']) * 2.4      # vom Parkplatz 2,4 m weiter auf den Gehweg (nicht im geparkten Auto)
        _wahl[_a] = dict(n='Test: Verkehr – ' + _a, x=round(_sx, 1), z=round(_sy, 1), blick=round(math.atan2(_k['x'] - _sx, -(_k['y'] - _sy)), 2), fest=1, neu=1, k='Neu zum Testen',
                         soll='Verkehr (Rohbau, Kästen): Autos halten an der Haltelinie, ' + {'Ampel': 'fahren bei Grün (Umlauf rund 22 s; Ampeln als Platzhalter: Säule mit farbigem Kopf)', 'Kreisel': 'geben im Kreisel Vorfahrt', 'Vorfahrt': 'die Nebenstraße wartet auf die Hauptstraße', 'rechts vor links': 'wer von rechts kommt, fährt zuerst'}[_a] + '; kein Auto erscheint oder verschwindet im Bild, keines fährt durch ein anderes. Geparkte Autos am Bordstein. Uhrzeit mit ?uhr=8 in der Adresse.', fehlt='echte Ampelmasten, Blinker, Bremslichter, Zebrastreifen')
    D['orte'][1:1] = list(_wahl.values())
GELD_PROBE = ''
if os.environ.get('GAMEDESIGN') == '1' and 'k3v' in D:                 # Gamedesign-Läufe 25.–27.11. (Auftrag 2026-11-25-1135-gamedesign): nur Probe-Spieldatei, nie die Hauptspieldatei
    KERN += '\n' + open('src/k3/geld.js').read()
    D['k3g'] = json.load(open('art/karte3/geld-orte.json'))           # dieselbe Datei wie test/k3-geld.cjs (F58)
    GELD_PROBE = open('tools/karte3/geld_probe.js').read()
    for _o in D['orte']:                                               # „Neu zum Testen“ zeigt in dieser Probe nur die Gamedesign-Punkte
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Getestet (vor dem 25.11.)'; _o['neu'] = 0
    _G = json.load(open('art/karte3/gehwege.json')); _GP = _G['punkte']; _GT = _G['tueren']
    def _vor_tuer(a, l=2.0):                                           # 2 m von der Tür hinaus auf den Gehweg (Kante „tuer“), Blick zur Tür
        i = _GT[a['haus']]; e = next((e for e in _G['kanten'] if e[2] == 'tuer' and i in e[:2]), None)
        (tx, ty) = _GP[i]; (ox, oy) = _GP[e[1] if e[0] == i else e[0]] if e else (tx, ty + l)
        d = math.hypot(ox - tx, oy - ty) or 1; sx, sy = tx + (ox - tx) / d * min(l, d), ty + (oy - ty) / d * min(l, d)
        return round(sx, 1), round(sy, 1), round(math.atan2(tx - sx, -(ty - sy)), 2)
    _GA = D['k3g']['automaten']; _eig = next(a for a in _GA if a['eigene'] and a['schalter']); _fr = next(a for a in _GA if not a['eigene'] and a['art'] == 'bank')
    _GS = ('Geld (Probe, Platzhalter-Zettel): P öffnet das Portemonnaie (Bargeld, davon schwarz); ändert sich Bargeld oder Konto, blendet der Betrag 3 s oben ein. '
           'Entwickler-Menü (H) → „Geld (Probe)“: Geld dazu (schwarz/sauber/Konto), Überfall auf mich (Bargeld an einen Platzhalter-Räuber), Tod (Bargeld weg, Konto und Verstecke bleiben), Monatsabschluss (6 DM Kontoführung). ')
    _GF = 'Automat und Versteck sind unsichtbar (nur der Zettel rechts unten, wenn du höchstens 3 m davor stehst); Aussehen, Namen und Bedienung sind Platzhalter; Läden, Kassen, Waschen kommen in den nächsten Paketen.'
    _neu = []
    for _a, _was in ((_eig, 'eigene Bank: abheben ohne Gebühr, höchstens 1 000 DM am Tag in 10-DM-Schritten; Schalter Mo–Fr 8:30–12:30 und 14–16 (Do bis 18) nimmt nur sauberes Bargeld (Uhr startet Montag 14 Uhr); Kontostand nur über den Knopf „Kontostand“; ab 20 000 DM am Tag will die Bank den Ausweis (Ereignis für später).'),
                     (_fr, 'fremde Bank: abheben kostet 4 DM Gebühr (über 400 DM 1 %), kein Schalter.')):
        _x, _y, _b = _vor_tuer(_a)
        if _a.get('vor'): _x, _y = _a['vor']; _b = round(math.atan2(_a['x'] - _x, -(_a['y'] - _y)), 2)   # MH-H H1d: Automat neben der Ladentür, Sprungpunkt davor
        _neu.append(dict(n='Test: Geld – Geldautomat ' + _a['bank'] + (' (eigene Bank)' if _a['eigene'] else ' (fremde Bank)'), x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: ' + _was, fehlt=_GF))
    _v = D['k3g']['verstecke'][0]
    _neu.append(dict(n='Test: Geld – Versteck', x=_v['x'], z=_v['y'], blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: ' + _v['name'] + ' – alles hinein, alles heraus; bleibt bei Tod und Überfall.', fehlt=_GF))
    D['orte'][1:1] = _neu
    # Wirtschaft I (Auftrag 2026-11-25-1221-gamedesign): Kern, Daten (dieselben wie test/k3-wirtschaft.cjs) und Laden-Zettel; drei Sprungpunkte vor Läden nahe dem Start
    KERN += '\n' + open('src/k3/wirtschaft.js').read()
    D['k3w'] = json.load(open('art/karte3/wirtschaft.json')); D['k3wt'] = json.load(open('daten/wirtschaft.json'))
    if os.environ.get('SPIEL') == '1' and os.environ.get('SPIEL_RASTER'):          # Haustüren als System (tools/karte3/tueren.py, Auftrag 2026-12-07-0040-nacht): verschobene Ladentüren gelten überall in der Spielfassung (Menü, Marken, Raster)
        _TU = json.load(open('art/karte3/stadt-haeuser/tueren-spiel.json'))
        for _l in D['k3w']['laeden']:
            if _l['id'] in _TU['laeden']: _l['tuer'] = _TU['laeden'][_l['id']]
    GELD_PROBE += '\n;' + open('tools/karte3/wirtschaft_probe.js').read()
    _LH = {}
    for _k in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
        for _l in (_k.get('laeden') or ([_k['laden']] if _k.get('laden') else [])): _LH.setdefault(_l, _k['haus'])
    _WS = ('Wirtschaft I (Probe, Platzhalter-Zettel): Vor einem Laden (bis 12 m) zeigt rechts ein Zettel Kasse, Umsatz, Lager/Soll je Ware, Preis (+ % bei Mangel) und bestellte Lieferungen. '
           'Entwickler-Menü (H) → „Wirtschaft (Probe)“: Stadt-Kennzahlen, „Lager dieses Ladens leeren“ (Preis steigt bis +30 %, nachbestellt wird beim nächsten Tagesabschluss des Ladens, geliefert am nächsten Morgen 6–10 Uhr), „1 Spieltag vorspulen“. '
           'Die Stadt rechnet im Hintergrund: 3 371 Häuser kaufen täglich bei den nächsten Läden, 2 478 Benannte kaufen bei ihren Besuchen, Lohn und Miete im Monatstakt (1 Spielmonat = 30 Spieltage). ')
    _WF = 'Lieferwagen: eigene Sprungpunkte „Test: Lieferung – …“; Pleite, Überfälle, Schutzgeld, eigene Betriebe: Sprungpunkte „Test: Betriebe – …“; selbst einkaufen: späteres Paket; Aussehen und Namen der Waren sind Platzhalter.'
    _wn = []
    for _art, _was in (('kiosk', 'Kiosk (Einzelladen, Gewinn bleibt in der Stadt).'), ('supermarkt', 'Supermarkt (Kette: Gewinn geht nach auswärts).'), ('kneipe', 'Kneipe (abends voll, offen bis nach Mitternacht).')):
        _c = [l for l in D['k3w']['laeden'] if l['art'] == _art and l['id'] in _LH and _LH[l['id']] in _GT]
        if not _c: continue
        _l = min(_c, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _wn.append(dict(n='Test: Wirtschaft – ' + {'kiosk': 'Kiosk', 'supermarkt': 'Supermarkt', 'kneipe': 'Kneipe'}[_art], x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_WS + 'Hier: ' + (_l.get('name') or _art) + ', ' + _was, fehlt=_WF))
    D['orte'][1 + len(_neu):1 + len(_neu)] = _wn
    # Lieferwagen (Auftrag 2026-11-25-1521-gamedesign): Kern, Probe und Zeichen-Haken; zwei Sprungpunkte vor Läden, an denen der Kern einen Bordsteinplatz findet (gleiche Regeln wie src/k3/lieferwagen.js)
    KERN += '\n' + open('src/k3/lieferwagen.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/lieferwagen_probe.js').read()
    _LKW = ('kaufhalle', 'supermarkt', 'discounter', 'getraenke', 'getraenkemarkt', 'baumarkt')
    _kurz = {r['id']: min(sp['l'] for sp in r['spuren']) for r in _N['richtungen']}; _ende = {}
    for _p in _N['parken']: _ende[_p['richtung']] = max(_ende.get(_p['richtung'], 0), _p['s'])
    def _plaetze(l):
        t = l.get('tuer') or [l['x'], l['y']]
        nah = [q for q in _N['parken'] if math.dist((q['x'], q['y']), t) <= 60 and 10 <= q['s'] <= _kurz[q['richtung']] - 10]
        if l['art'] not in _LKW: return len(nah)
        return sum(1 for a_ in nah for b_ in nah if a_['richtung'] == b_['richtung'] and 0 < b_['s'] - a_['s'] <= 6.5 and _ende[a_['richtung']] <= _kurz[a_['richtung']] - 12)
    _LS = ('Lieferwagen (Probe, Platzhalter-Kasten): Lieferungen der Wirtschaft kommen morgens 6–10 Uhr; nur in der Nähe (Laden bis 200 m) wird daraus ein Wagen. '
           'Entwickler-Menü (H) → „Lieferwagen (Probe)“ → „Lieferung hierher (in 30 Spielminuten)“ bestellt sofort eine für den Laden vor dir. Dann: der Wagen erscheint außer Sicht (110–230 m), '
           'fährt im Verkehr her (meist 20–30 Spielminuten = 40–60 s), parkt am Bordstein (Platz bis 60 m von der Tür), steht bis 15 Spielminuten nach der Lieferzeit und fährt als normales Auto weg. '
           'Der Zettel unter dem Laden-Zettel zeigt den Zustand. Achte darauf: nichts erscheint oder verschwindet vor deinen Augen, der Wagen steht nicht in der Fahrbahn. ')
    _LF = 'Fahrer und Ausladen als Figuren, Aufschrift und Aussehen (Kasten), Halten in zweiter Reihe, Fahrten durch die ganze Stadt: nicht in diesem Paket.'
    _ln = []
    for _wahl, _was in ((_LKW, 'Lkw'), (('kiosk',), 'Transporter')):
        _c = [l for l in D['k3w']['laeden'] if l['art'] in _wahl and l['id'] in _LH and _LH[l['id']] in _GT and _plaetze(l) >= 8]   # mindestens 8 Plätze bzw. Lkw-Paare: rund die Hälfte der Plätze ist belegt (Ladetest 25.11.: Laden mit 3 Paaren hatte keinen frei)
        if not _c: continue
        _l = min(_c, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _ln.append(dict(n='Test: Lieferung – %s (%s)' % (_was, _l['art']), x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_LS + 'Hier: ' + (_l.get('name') or _l['art']) + ' – ' + ('Lkw 7,5 m auf zwei Bordsteinplätzen.' if _was == 'Lkw' else 'Transporter 5,2 m auf einem Platz.'), fehlt=_LF))
    D['orte'][1:1] = _ln
    # Betriebe / Wirtschaft II (Auftrag 2026-11-25-1821-gamedesign): Kern und Probe; drei Sprungpunkte vor Läden nahe dem Start (Kiosk, Kneipe, Supermarkt; Tankstellen haben keine Tür im Gehwegnetz)
    KERN += '\n' + open('src/k3/betriebe.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/betriebe_probe.js').read()
    _BS = ('Betriebe (Probe, Platzhalter-Zettel links): Vor einem Laden (bis 8 m) zeigt der Zettel „Betrieb“ Not-Tage, Geld am Tresen, Schutzgeld, Kaufpreis und deine Fächer. '
           'Entwickler-Menü (H) → „Betriebe (Probe)“: Überfall (7 s hierbleiben, Beute = Geld am Tresen, kommt als Schwarzgeld; danach 7 Tage nur ein Viertel am Tresen), Schutzgeld fordern/abholen '
           '(250 DM/Woche kleiner, 500 DM mittlerer Laden, montags fällig, sammelt bis 4 Wochen), Betrieb kaufen (2 Jahresgewinne, nur sauberes Geld aus Bargeld und Konto; Geld dazu im Menü „Geld (Probe)“), Einnahmen abholen (sauber), '
           '1 000 DM Schwarzgeld einlegen (je Tag wird höchstens die Hälfte des Vortagsumsatzes sauber, 15 % Umsatzsteuer gehen ab), Pleite erzwingen (Schild „zu vermieten“, nach 14 Spieltagen neuer Laden), 1 Spielwoche vorspulen. '
           'Pleite von selbst: 30 Tage in Folge in Not (Kasse unter den Monatskosten; AUSBAU-A, Paket A1: vorher 14). ')
    _BF = 'Waffe, Gegenwehr, Zeugen, Polizei, Weigern beim Schutzgeld, Verkauf des Betriebs, Preise im eigenen Laden: spätere Pakete; Schild, Zettel und Texte sind Platzhalter.'
    _bn = []
    for _art, _was in (('kiosk', 'Kiosk (klein): Überfall, Schutzgeld 250 DM/Woche, kaufen.'), ('kneipe', 'Kneipe (klein, offen bis 1 Uhr): kaufen, Schwarzgeld einlegen und waschen, Einnahmen abholen.'), ('supermarkt', 'Supermarkt (Kette): Überfall ja, kaufen und Schutzgeld nein.')):
        _c = [l for l in D['k3w']['laeden'] if l['art'] == _art and l['id'] in _LH and _LH[l['id']] in _GT]
        if not _c: continue
        _l = min(_c, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _bn.append(dict(n='Test: Betriebe – ' + {'kiosk': 'Kiosk', 'kneipe': 'Kneipe', 'supermarkt': 'Supermarkt (Kette)'}[_art], x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_BS + 'Hier: ' + (_l.get('name') or _art) + ', ' + _was, fehlt=_BF))
    D['orte'][1:1] = _bn
    # NPC I (Auftrag 2026-11-25-2121-gamedesign): Kern, Daten (dieselben wie test/k3-npc.cjs) und Probe; drei Sprungpunkte „Test: Leute – …“ am Markt (belebt)
    if 'k3f' in D:
        KERN += '\n' + open('src/k3/npc.js').read()
        D['k3n'] = json.load(open('art/karte3/npc-daten.json'))
        GELD_PROBE += '\n;' + open('tools/karte3/npc_probe.js').read()
        _mk = next(o['p'] for o in _LG['orte'] if o['n'].startswith('Markt'))
        _NS = ('Leute (Probe): Die Läufer nehmen Ereignisse wahr – sehen (bis zur Sichtweite, ±100° um die Gehrichtung, keine Hauswand dazwischen, nachts weniger weit) oder hören (durch Wände halb so weit) – '
               'und reagieren je nach Typ (Gruppe der Gegend, Angst, Jähzorn, Gesetzestreue nach GTA Vice City, Alter): ignorieren, schauen, gaffen, fliehen (nah am Ort manchmal in einen offenen Laden), Polizei rufen (geht zügig weg, wird Zeuge), einmischen (kommt bis 5 m heran). '
               'Kästchen über den Köpfen (Platzhalter): rot flieht, gelb gafft oder schaut, blau ruft die Polizei, orange mischt sich ein. Wer flieht, steckt Leute in der Nähe an (Panik, nur einmal weitergegeben). '
               'Zettel rechts: was gerade los ist, Zeugen des letzten Verbrechens, Eigenschaften des nächsten Läufers. Entwickler-Menü (H) → „Leute (Probe)“: Streit hier, Gefahr hier (Platzhalter für Schuss/Explosion, hörbar bis 150 m); '
               'Überfall auf einen Laden unter „Betriebe (Probe)“, Überfall auf dich unter „Geld (Probe)“ (braucht Bargeld). ')
        _NF = 'Melden an der Telefonzelle oder Wache und Zeugen aufhalten (Paket Polizei), Erinnerung, Gerüchte, Ansprechen/Bedrohen/Bestechen (Paket NPC II), Sprüche, Gesichter: nicht in diesem Paket; alles Sichtbare ist Platzhalter.'
        _mkd = (1102.5, 1732.5)                                          # die belebteste Stelle am Markt: Läufer je 15-m-Feld, gemessen 25.11.2026 (fuss.js, 120 s, 14 Uhr; 1,4 Läufer im Schnitt)
        _g = min((e for e in _G['kanten'] if e[2] == 'gehweg' and e[3] > 10), key=lambda e: math.dist([(_GP[e[0]][0] + _GP[e[1]][0]) / 2, (_GP[e[0]][1] + _GP[e[1]][1]) / 2], _mkd))
        _gx, _gy = (_GP[_g[0]][0] + _GP[_g[1]][0]) / 2, (_GP[_g[0]][1] + _GP[_g[1]][1]) / 2
        _nn = [dict(n='Test: Leute – Markt (Streit, Gefahr)', x=round(_gx, 1), z=round(_gy, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_NS + 'Hier: Gehweg am Markt, wo tagsüber die meisten vorbeikommen – warte, bis jemand nah ist, dann „Streit hier“ (meist schauen und gaffen, in rund 9 von 10 Streits mit mindestens 3 Zuschauern mischt sich einer ein), dann „Gefahr hier“ (die meisten fliehen).', fehlt=_NF)]
        _kc = [l for l in D['k3w']['laeden'] if l['art'] == 'kiosk' and l.get('tuer') and D['k3n']['laeden'].get(l['id'], [0, 0, 0])[2]]
        if _kc:
            _l = min(_kc, key=lambda l: math.dist((l['x'], l['y']), _mk)); _x, _y = D['k3n']['laeden'][_l['id']][:2]; _t = _l.get('tuer') or [_l['x'], _l['y']]; _b = round(math.atan2(_t[0] - _x, -(_t[1] - _y)), 2)   # Punkt vor der Ladentür (npc-daten.json), Blick zur Tür
            _nn.append(dict(n='Test: Leute – Überfall mit Zeugen (Kiosk)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_NS + 'Hier: ' + (_l.get('name') or 'Kiosk') + ' nahe dem Markt – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“; danach zeigt der Zettel die Zeugen (sahen es, können dich beschreiben, wollen melden). Ängstliche fliehen, Gesetzestreue rufen die Polizei, Jähzornige kommen heran.', fehlt=_NF))
        if '_spur' in globals():
            _best = None
            for r in _N['richtungen']:
                if r['kl'] not in ('haupt', 'sammel') or r['einspurig']: continue
                P = _spur(r)['p']; L = _laenge(P)
                if L < 60: continue
                for s_ in range(20, int(L) - 20, 4):
                    x, y, b = _punkt(P, s_); d = math.dist((x, y), _mk)
                    if _best is None or d < _best[0]: _best = (d, x, y, b)
            if _best:
                _, x, y, b = _best; fx, fy = math.sin(b), -math.cos(b)
                _nn.append(dict(n='Test: Leute – Auto auf Leute zu', x=round(x - fx * 4, 1), z=round(y - fy * 4, 1), blick=round(b, 2), auto=[round(x, 1), round(y, 1), round(b, 3)], fest=1, neu=1, k='Neu zum Testen', soll=_NS + 'Hier: Straße am Markt, der Wagen steht vor dir (F einsteigen). Fahr schneller als rund 15 km/h auf Leute auf dem Gehweg zu: wer dich sieht oder hört (bis 12 m), springt vorher auf die andere Seite des Gehwegs (rund 1 m neben seiner Linie; fährst du quer über den Gehweg, rennt er weg). Langsam, vorbei oder wegfahrend: keiner reagiert. Auch Gaffer weichen aus.', fehlt=_NF))
        D['orte'][1:1] = _nn
        # NPC II (Auftrag 2026-11-26-0019-gamedesign): Kern, Tagesplan (leute.js, unverändert), Daten (dieselben wie test/k3-npc2.cjs) und Probe; zwei Sprungpunkte „Test: Leute II – …“
        KERN += '\n' + open('src/k3/leute.js').read() + '\n' + open('src/k3/npc2.js').read()
        D['k3n2'] = json.load(open('art/karte3/npc2-daten.json'))
        GELD_PROBE += '\n;' + open('tools/karte3/npc2_probe.js').read()
        _N2S = ('Leute II (Probe): Wer mit dir zu tun hat (Zeuge, angesprochen, bedroht, beraubt, bestochen), wird ein Benannter mit Wohnung in der Nähe, Arbeit und Tagesplan (ab dem nächsten Spieltag) und merkt sich dich (mag dich / mag dich nicht, letzter Vorfall; klingt in 7 Spieltagen zur Hälfte ab). '
                'Verbrechen, die jemand sieht, werden zum Gerücht im Viertel (Zettel rechts unten); Benannte tragen es am nächsten Tag in die Viertel ihrer Wohnung, Arbeit und Kneipe. Freunde (gleiche Arbeit, Kneipe, Wohnung) erfahren es am nächsten Tag; ein Freund in der Nähe mischt sich ein. '
                'Entwickler-Menü (H) → „Leute II (Probe)“, jeweils am nächsten Läufer bis 3 m: Ansprechen (Antwort [freundlich]/[knapp]/[abweisend] nach Typ und Erinnerung), Bedrohen und Geld her (gibt nach – schweigt dann 7 Tage –, flieht, stellt sich, ruft die Polizei; Raub bringt Schwarzgeld aus seinem Haushalt), Bestechen 20/50/100 DM (nimmt er, schweigt er 14 Tage), 1 Spieltag vorspulen. '
                'Läufer bleiben manchmal stehen und plaudern (hellblaues Kästchen). Weißes Kästchen: ein Benannter, der laut Plan gerade zu Fuß unterwegs oder draußen ist. ')
        _N2F = 'Melden an der Telefonzelle oder Wache, Polizei (Paket 6), Kampf, Sätze und Gesichter, Wirkung der Erinnerung auf Preise: nicht in diesem Paket; alles Sichtbare ist Platzhalter.'
        _o38 = D['k3n2']['orte']['G:38']                                 # Grün mit den meisten Benannten draußen am Nachmittag (gemessen 26.11.: 13 bis 110 m um 16 Uhr)
        _g38 = min((e for e in _G['kanten'] if e[2] == 'gehweg' and e[3] > 10), key=lambda e: math.dist([(_GP[e[0]][0] + _GP[e[1]][0]) / 2, (_GP[e[0]][1] + _GP[e[1]][1]) / 2], (_o38['x'], _o38['y'])))
        _bx, _by = (_GP[_g38[0]][0] + _GP[_g38[1]][0]) / 2, (_GP[_g38[0]][1] + _GP[_g38[1]][1]) / 2
        D['orte'][1:1] = [dict(n='Test: Leute II – Markt (ansprechen, bedrohen, bestechen)', x=round(_gx, 1), z=round(_gy, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_N2S + 'Hier: Gehweg am Markt – warte, bis jemand bis 3 m herankommt, dann im Menü ansprechen, bedrohen oder bestechen; der Zettel zeigt, was er von dir hält. Danach „Betriebe (Probe)“ → Überfall am Kiosk nebenan: die Zeugen mögen dich weniger, das Gerücht in der Altstadt steigt; „1 Spieltag vorspulen“ trägt es weiter.', fehlt=_N2F),
                          dict(n='Test: Leute II – Benannte im Grün (15 Uhr)', x=round(_bx, 1), z=round(_by, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_N2S + 'Hier: Grünfläche, auf der nachmittags viele Benannte draußen sind – im Menü „Uhr auf 15:00“, dann kommen sie (weißes Kästchen) außer Sicht dazu und gehen wieder, wenn ihr Plan es sagt. Benannte sind selten (3 % der Einwohner).', fehlt=_N2F)]
        # Polizei I (Auftrag 2026-11-26-0318-gamedesign): Kern, Orte (dieselben wie test/k3-polizei.cjs) und Probe; drei Sprungpunkte „Test: Polizei – …“
        KERN += '\n' + open('src/k3/polizei.js').read()
        D['k3p'] = json.load(open('art/karte3/polizei-daten.json'))
        GELD_PROBE += '\n;' + open('tools/karte3/polizei_probe.js').read()
        _PS = ('Polizei I (Probe): Wer die Polizei rufen will (blaues Kästchen von „Leute“), geht zu Fuß zur nächsten Telefonzelle (graue Säule; 162 in der Stadt, eine je rund 510 Einwohner wie 1996) oder zur Wache, telefoniert 2 Spielminuten – erst dann gibt es eine Meldung (türkis: Melder unterwegs). '
               'Ein überfallener Laden ruft nach 3 Spielminuten selbst an, nicht solange du bis 8 m davor stehst. Stehst du bis 3 m bei einem Melder, bleibt er stehen (15 Spielminuten am Stück: er gibt auf); bedrohen oder bestechen (Menü „Leute II“) bringt ihn zum Schweigen. Sieht eine Streife die Tat, gilt sie sofort als gemeldet. '
               'Stufe 1 (ab 1 Punkt): die nächste von 4 Streifen fährt mit Blaulicht zum Tatort (im Mittel rund 20 Spielminuten) und sucht dort in einem wachsenden Umkreis; Stufe 2 (ab 6): drei Streifen und zwei Sperren; Stufe 3 (ab 12): dazu das SEK. Die Polizei kennt nur den letzten gemeldeten oder gesehenen Ort. '
               'Sie erkennt dich bis 40 m (nachts 24 m) ohne Wand dazwischen, wenn die Beschreibung passt (Kleidung zur Tatzeit oder das Auto); ohne Sichtung endet die Fahndung 20/40/60 Spielminuten nach der letzten Meldung bzw. der Ankunft. '
               'Entwickler-Menü (H) → „Polizei (Probe)“: Kleidung wechseln (Platzhalter), Streife hierher (hält 30 m vor dir), Streifen wieder frei, Fahndung beenden. Zettel links unten: Stufe, letzter Ort, Beschreibung, Melder, Einheiten. ')
        _PF = 'Polizeiwagen als Autos im Verkehr, Verfolgung, Festnahme, Kaution, Loswerden außer Abwarten (Paket 7), Polizisten zu Fuß, Funk, Sprüche: nicht in diesem Paket; Marken, Säulen und Zettel sind Platzhalter.'
        _pn = []
        if _kc:
            _l = min(_kc, key=lambda l: math.dist((l['x'], l['y']), _mk)); _x, _y = D['k3n']['laeden'][_l['id']][:2]; _t = _l.get('tuer') or [_l['x'], _l['y']]; _b = round(math.atan2(_t[0] - _x, -(_t[1] - _y)), 2)
            _pn.append(dict(n='Test: Polizei – Überfall am Kiosk (Zeugen melden)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_PS + 'Hier: ' + (_l.get('name') or 'Kiosk') + ' am Markt – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“, dann weggehen und zusehen: Zeugen gehen zur Zelle (türkis), der Laden ruft nach 3 Spielminuten an, eine Streife kommt und sucht. Probier: einem Melder folgen und bei ihm stehen bleiben; die Kleidung wechseln und an der Streife vorbeigehen.', fehlt=_PF))
        _tm = min(D['k3p']['telefone'], key=lambda t: math.dist((t[1], t[2]), _mkd))
        _pn.append(dict(n='Test: Polizei – Telefonzelle am Markt', x=round(_tm[1] + 8, 1), z=round(_tm[2], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_PS + 'Hier: 8 m neben der Telefonzelle nahe der belebtesten Stelle am Markt (bis 3 m heran: du hältst den Anrufer auf) – „Leute (Probe)“ → „Streit hier“ oder „Leute II“ → „Bedrohen“: wer die Polizei ruft, kommt meist hierher; eine Zelle hat nur einen Platz (der Nächste wartet).', fehlt=_PF))
        _wa = D['k3p']['wachen'][0]
        if _wa['haus'] in _GT:
            _x, _y, _b = _vor_tuer(dict(haus=_wa['haus']))
            _pn.append(dict(n='Test: Polizei – Wache', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_PS + 'Hier: die Wache der Karte (Bahnhofsviertel) – wer hier näher ist als an einer Zelle, meldet am Schalter (geht durch die Tür hinein). „Streife hierher“ und mit passender oder gewechselter Kleidung vorbeigehen.', fehlt=_PF))
        D['orte'][1:1] = _pn
        # Polizei II (Auftrag 2026-11-26-0618-gamedesign): Kern, Orte (dieselben wie test/k3-polizei2.cjs) und Probe; fünf Sprungpunkte „Test: Polizei II – …“
        KERN += '\n' + open('src/k3/polizei2.js').read()
        D['k3p2'] = json.load(open('art/karte3/polizei2-daten.json'))
        GELD_PROBE += '\n;' + open('tools/karte3/polizei2_probe.js').read()
        _P2S = ('Polizei II (Probe): Loswerden – zieh dich um (Kleidungsladen: im Spiel Menü L bzw. Theke je Stück mit eigenem Preis, Ü3; der Probe-Knopf zahlt noch fest 139 DM; oder kostenlos im Unterschlupf), wechsle das Auto oder lass es lackieren (Werkstatt, 1 800 DM, 30 Spielminuten), '
                'tauch im Unterschlupf unter (die Fahndung läuft dann ab) oder nimm an der Wache eine Uniform (nur ohne Fahndung). Das alles hilft nur, wenn dich dabei keine Streife erkennt; '
                'sieht sie dich hineingehen, kommt sie zur Tür. In Uniform fällst du auf, wenn eine Streife 20 echte Sekunden bis 10 m bei dir ist. '
                'Festnahme: eine Streife, die dich erkennt, fährt heran; bleibst du 3 echte Sekunden bis 8 m bei ihr (zu Fuß oder im stehenden Auto), bist du festgenommen – Waffen, Ware und Uniform weg, '
                'Gewahrsam an der Wache, dann Kaution (500 / 2 000 / 5 000 DM nach Stufe, nur Bargeld) oder bis morgen 8 Uhr sitzen. '
                'Entwickler-Menü (H) → „Polizei II (Probe)“; Fahndung zum Probieren mit „Fahndung hier“, Streife mit „Polizei (Probe)“ → „Streife hierher“. Zettel links (über dem Polizei-Zettel). ')
        _P2F = 'Kampf, Verfolgungsjagd, Polizisten zu Fuß, Polizeiwagen im Verkehr, Gericht, eigene Wohnung (Unterschlupf ist Platzhalter), Kleidung als Bild, Sprüche: nicht in diesem Paket.'
        _p2 = []
        def _neben_spur(x, y, m=14.0):                                     # Punkt auf einer Spur bis m Meter von (x, y): für das Auto vor der Werkstatt
            best = None
            for r in _N['richtungen']:
                P = _spur(r)['p']; L = _laenge(P)
                for s_ in range(0, int(L) + 1, 2):
                    px, py, b = _punkt(P, s_); d = math.dist((px, py), (x, y))
                    if d <= m and (best is None or d < best[0]): best = (d, px, py, b)
            return best
        _kl = [k for k in D['k3p2']['klamotten'] if k['id'] in _LH and _LH[k['id']] in _GT]
        if _kl:
            _k = min(_kl, key=lambda k: math.dist((k['x'], k['y']), _mk)); _x, _y, _b = _vor_tuer(dict(haus=_LH[_k['id']]))
            _p2.append(dict(n='Test: Polizei II – Kleidungsladen', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: Kleidungsladen nahe dem Markt (offen werktags 7–18:30, samstags bis 14 Uhr). „Fahndung hier“, dann „Kleidung kaufen“: die Polizei sucht weiter die alte Kleidung. Probier es auch mit einer Streife daneben („Streife hierher“) – dann kennt sie die neue.', fehlt=_P2F))
        for _w in sorted(D['k3p2']['werkstaetten'], key=lambda w: math.dist((w['x'], w['y']), _mk)):
            _ns = _neben_spur(_w['x'], _w['y'])
            if not _ns: continue
            _, _ax, _ay, _ab = _ns; _fx, _fy = math.sin(_ab), -math.cos(_ab)
            _p2.append(dict(n='Test: Polizei II – Lackierer', x=round(_ax - _fx * 4, 1), z=round(_ay - _fy * 4, 1), blick=round(_ab, 2), auto=[round(_ax, 1), round(_ay, 1), round(_ab, 3)], fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: Werkstatt mit einem Auto davor (F einsteigen). „Fahndung hier“ im Auto (die Polizei sucht dann das Auto), dann „Lackieren“: 30 Spielminuten drin („30 Spielminuten warten“), danach neue Farbe – die Beschreibung passt nicht mehr.', fehlt=_P2F))
            break
        _s1 = D['k3p2']['unterschlupfe'][0]
        if _s1['haus'] in _GT:
            _x, _y, _b = _vor_tuer(dict(haus=_s1['haus']))
            _p2.append(dict(n='Test: Polizei II – Unterschlupf (Markt)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: Platzhalter-Wohnung am Markt. „Fahndung hier“, „Unterschlupf: rein“, „30 Spielminuten warten“: die Fahndung ist vorbei. Oder vorher „Streife hierher“ – dann sieht sie dich hineingehen und kommt zur Tür.', fehlt=_P2F))
        if _wa['haus'] in _GT:
            _x, _y, _b = _vor_tuer(dict(haus=_wa['haus']))
            _p2.append(dict(n='Test: Polizei II – Wache (Uniform, Gewahrsam)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: die Wache. „Uniform nehmen“ (nur ohne Fahndung, nur zu Fuß). Solange nicht nach dir in Uniform gesucht wird, fällst du einer Einheit erst auf, wenn sie 20 echte Sekunden am Stück bis 10 m bei dir ist (dann: Tat vor den Augen der Polizei, Fahndung) – vorbeigehen, ohne stehen zu bleiben, geht gut. Achtung: „Fahndung hier“ NACH dem Anziehen beschreibt dich in Uniform, dann erkennt dich jede Einheit, die dich sieht, sofort; die Uniform hilft nur gegen eine Beschreibung in anderer Kleidung (Tat vor dem Anziehen). Die Uniform vor den Augen einer Einheit zu nehmen, ist selbst eine Tat, die sie meldet. Nach einer Festnahme stehst du hier: „Kaution zahlen“ oder „Bis morgen sitzen“.', fehlt=_P2F))   # AUSBAU-A (Paket A1): Text nach dem Kern polizei2.js berichtigt (F80); Lauf 2: „jede Einheit, die dich sieht“, Uniform nehmen vor einer Einheit (zweiter Prüfer)
        _p2.append(dict(n='Test: Polizei II – Festnahme (Streife kommt)', x=round(_gx, 1), z=round(_gy, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: Gehweg am Markt. „Waffe + Ware dazu“, „Fahndung hier“, dann unter „Polizei (Probe)“ „Streife hierher“: sie erkennt dich, fährt heran; stehen bleiben = Festnahme nach 3 s, weglaufen = sie folgt, aus der Sicht = sie sucht wieder.', fehlt=_P2F))
        D['orte'][1:1] = _p2
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1':
    # ÖPNV I (Auftrag 2026-11-26-0929-gamedesign): Kern, Linien und Halte (dieselbe Datei wie test/k3-oepnv.cjs) und Probe; drei Sprungpunkte „Test: Bus – …“
    KERN += '\n' + open('src/k3/oepnv.js').read()
    D['k3oe'] = json.load(open('art/karte3/oepnv-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/oepnv_probe.js').read()
    _OS = ('ÖPNV I (Probe): drei Buslinien (Nummern sind Platzhalter) fahren im festen Takt – an jedem Halt alle 60 Spielminuten (= 2 echte Minuten), Betrieb 5–23 Uhr. '
           'Fern ist ein Bus nur seine Lage im Fahrplan; kommt er dir nahe (110–230 m, außer Sicht), fährt er als 12-m-Kasten mit gelbem Dachstreifen im Verkehr, hält an jedem Halt in der rechten Spur '
           '(mindestens 8 echte Sekunden, nie vor dem Plan – der Verkehr dahinter wartet) und fährt weiter. Haltestelle = gelb-grüne Säule; Zettel rechts unten (bis 12 m): nächste Abfahrten (Spieluhr und echte Sekunden), Busse in der Nähe, Verspätung. '
           'Entwickler-Menü (H) → „ÖPNV (Probe)“: Fahrschein kaufen (3,20 DM am Automaten – Endhalte, Markt, Bahnhof; bis 3 m am Schild), nächster Bus hierher (in rund 1 echten Minute). ')
    _OF = 'Einsteigen, Mitfahren, Vorspulen, Kontrolleure, Kauf beim Fahrer, Straßenbahn, Taxi, Wartende an der Haltestelle: Paket 9; Namen der Linien und Halte, Aussehen von Bus und Schild: Platzhalter.'
    _on = []
    def _halt_punkt(h, l=1.5):                                         # neben dem Schild, vom Bus weg, Blick zur Straße
        dx, dy = h['sx'] - h['x'], h['sy'] - h['y']; d = math.hypot(dx, dy) or 1
        x, y = h['sx'] + dx / d * l, h['sy'] + dy / d * l
        return round(x, 1), round(y, 1), round(math.atan2(h['x'] - x, -(h['y'] - y)), 2)
    _L = {L['id']: L for L in D['k3oe']['linien']}
    for _n, _h, _was in (('Test: Bus – Haltestelle am Markt (Linie 1)', next(h for h in _L['L1']['halte'] if h['anker'] == 'Markt'), 'Halt am Wallring nahe dem Markt (in die Altstadt fährt kein Bus – nur Gassen). Warte auf den Bus oder hol ihn mit „Nächster Bus hierher“; kaufe einen Fahrschein am Automaten.'),
                         ('Test: Bus – Bahnhof (Linien 2 und 3)', next(h for h in _L['L2']['halte'] if h['anker'] == 'Bahnhof'), 'Halt am Bahnhof, hier treffen sich Linie 2 und 3 (Umsteigen später). Achte darauf, dass der Bus in der rechten Spur hält und der Verkehr dahinter wartet.'),
                         ('Test: Bus – Endhalt Platte West (Linie 2)', _L['L2']['halte'][0], 'Endhalt: hier wendet der Bus (Wende rund 1–2 echte Minuten, holt Verspätung auf) und fährt die nächste Runde.')):
        _x, _y, _b = _halt_punkt(_h)
        _on.append(dict(n=_n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_OS + 'Hier: ' + _h['id'] + ', ' + _was, fehlt=_OF))
    D['orte'][1:1] = _on
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1':
    # Mitfahren, ÖPNV II Teil 9a (Auftrag 2026-11-26-1223-gamedesign): Kern und Probe auf ÖPNV I; zwei Sprungpunkte „Test: Mitfahren – …“
    KERN += '\n' + open('src/k3/mitfahren.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/mitfahren_probe.js').read()
    _MS = ('Mitfahren (Probe, ÖPNV II Teil 9a): steht ein Bus am Halt (bis 4 m am Schild), Entwickler-Menü (H) → „Mitfahren (Probe)“: einsteigen mit Fahrschein '
           '(ein Schein aus dem Portemonnaie wird entwertet, sonst beim Fahrer 3,20 DM) oder ohne (schwarz). Du fährst echt mit (die Figur steht im Bus-Kasten); am Halt aussteigen, '
           'oder vorspulen bis zum nächsten Halt bzw. zur Endstation (Uhr springt auf die Ankunft laut Fahrplan, nur ohne Fahndung, nur vor 23 Uhr). An der Endstation und nach Betriebsschluss musst du raus. '
           'Kontrolleure steigen bei jeder Abfahrt mit 4 % zu (Knopf „immer“ zum Ausprobieren): schwarz kostet 60 DM bar, ohne Geld Personalien und am nächsten Halt raus. Zettel rechts. ')
    _MF = 'Taxi und Straßenbahn: Paket 9b; Fahrgäste und Kontrolleure als Figuren, Umsteigen mit einem Schein, Folgen einer offenen Forderung: später; Aussehen und Bedienung: Platzhalter.'
    _mp = []
    for _n, _hid, _was in (('Test: Mitfahren – Halt am Markt (Linie 1)', 'L1-H04', 'Halt am Wallring nahe dem Markt. „ÖPNV (Probe)“ → „Nächster Bus hierher“, warten, bis er steht, dann einsteigen; mitfahren bis L1-H05 oder vorspulen bis zur Endstation L1-H06.'),
                           ('Test: Mitfahren – Bahnhof (Linie 3, Endstation)', 'L3-H06', 'Endhalt der Linie 3 am Bahnhof: hier wendet der Bus. Einsteigen, vorspulen bis zur Endstation Platte Ost; oder schwarz mit „Kontrolleure: immer“ und ohne Geld (Personalien, raus am nächsten Halt).')):
        _h = next(h for L in D['k3oe']['linien'] for h in L['halte'] if h['id'] == _hid); _x, _y, _b = _halt_punkt(_h)
        _mp.append(dict(n=_n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_MS + 'Hier: ' + _was, fehlt=_MF))
    D['orte'][1:1] = _mp
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1':
    # Taxi, ÖPNV II Teil 9b (Auftrag 2026-11-26-1523-gamedesign): Kern und Probe auf Verkehr, Geld, Polizei I (Zellen) und ÖPNV I (Halte); drei Sprungpunkte „Test: Taxi – …“
    KERN += '\n' + open('src/k3/taxi.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/taxi_probe.js').read()
    _TS = ('Taxi (Probe, ÖPNV II Teil 9b): Entwickler-Menü (H) → „Taxi (Probe)“. Winken: ein freies Taxi (heller Kasten auf dem Dach) in Sicht bis 120 m hält an einem Bordsteinplatz bis 40 m bei dir; '
           'Taxi rufen an einer Telefonzelle (graue Säule, bis 3 m): die Zentrale schickt eins, es kommt außer Sicht in den Verkehr und hält nahe der Zelle; Taxistand am Bahnhof und am Markt (je zwei Taxis). '
           'Einsteigen bis 5 m, Ziel wählen (Viertel oder Stand), losfahren: du fährst echt mit (Figur im Taxi), Zähler 3,00 DM + 1,93 DM je km (22–6 Uhr 2,10 DM); aussteigen, wenn das Taxi steht oder langsam ist; '
           'vorspulen bis zum Ziel (nur ohne Fahndung). Ab Fahndungsstufe 2 hält kein Taxi. Bezahlt wird bar (Schwarzgeld zuerst); reicht es nicht, bleibt die Forderung offen. Zettel rechts. ')
    _TF = 'Straßenbahn: Paket 9c; Fahrer als Figur, Sicht hinten im Taxi, Taxameter als Bild, Wartezeit-Tarif, Halten in der Spur an Hauptstraßen: später; Aussehen und Bedienung: Platzhalter.'
    _tp = []
    _hb = next(h for L in D['k3oe']['linien'] for h in L['halte'] if h['anker'] == 'Bahnhof')
    _x, _y, _b = _halt_punkt(_hb)
    _tp.append(dict(n='Test: Taxi – Stand am Bahnhof', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_TS + 'Hier: Halt am Bahnhof; der Taxistand liegt rund 25–30 m daneben. Bis 5 m an ein stehendes Taxi, einsteigen, Ziel wählen, losfahren (oder vorspulen). Nach 5 Spielminuten rückt ungesehen ein neues Taxi nach.', fehlt=_TF))
    _PK = D['k3v']['netz']['parken']
    def _nn(x, y): return min(math.dist((x, y), (q['x'], q['y'])) for q in _PK)
    _zc = sorted((t for t in D.get('k3p', {}).get('telefone', []) if 10 < _nn(t[1], t[2]) <= 35), key=lambda t: math.dist((t[1], t[2]), (_hb['sx'], _hb['sy'])))
    if _zc:
        _z = _zc[0]
        _tp.append(dict(n='Test: Taxi – Telefonzelle (Taxi rufen)', x=round(_z[1] + 1.5, 1), z=round(_z[2], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_TS + 'Hier: Telefonzelle nahe dem Bahnhof mit Bordsteinplätzen in der Nähe. „Taxi rufen“, warten (im Mittel rund 1 echte Minute), einsteigen. An Zellen ohne Bordsteinplatz bis 40 m (rund jede fünfte, an Hauptstraßen) kommt kein Taxi.', fehlt=_TF))
    _hw = next(h for L in D['k3oe']['linien'] for h in L['halte'] if h['id'] == 'L2-H05')
    _x, _y, _b = _halt_punkt(_hw)
    _tp.append(dict(n='Test: Taxi – Straßenrand (winken)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_TS + 'Hier: Straße am Bahnhof mit Verkehr. Warte, bis ein freies Taxi (heller Kasten auf dem Dach) zu sehen ist, dann „Taxi winken“. Rund 8 % der Autos sind Taxis, gut die Hälfte davon frei.', fehlt=_TF))
    D['orte'][1:1] = _tp
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1':
    # Straßenbahn, ÖPNV II Teil 9c (Auftrag 2026-11-26-1826-gamedesign): Kern auf ÖPNV I und Probe (dieselbe Datei tram-daten.json wie test/k3-strassenbahn.cjs); drei Sprungpunkte „Test: Straßenbahn – …“
    KERN += '\n' + open('src/k3/strassenbahn.js').read()
    D['k3sb'] = json.load(open('art/karte3/tram-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/strassenbahn_probe.js').read()
    _SS = ('Straßenbahn (Probe, ÖPNV II Teil 9c): Linie T1 (Platzhalter) auf dem Gleis der Bahnhofstraße und Magistrale, Nordtor – Bahnhof – Nordvorstadt – Plattenstraße – Endstelle, '
           'alle 30 Spielminuten (= 1 echte Minute), 5–23 Uhr. Der Wagen (18 m, langer heller Kasten) fährt auf der inneren Spur im Verkehr mit; an den Endstellen steht er an der Ankunft, '
           'wechselt das Gleis (Sprung zur Seite – die Karte hat keine Wendeschleife) und fährt nach der Wende zurück. Entwickler-Menü (H) → „Straßenbahn (Probe)“: nächste Bahn hierher, '
           'Fahrschein (gilt für Bus und Bahn), einsteigen mit/ohne Schein, aussteigen am Halt, vorspulen (nur ohne Fahndung), Kontrolleure „immer“. Zettel rechts. ')
    _SF = 'Gleise und Oberleitung als Bild, Wendeschleife in der Karte, Haltestelleninsel, Vorrang der Bahn an Ampeln, Fahrgäste als Figuren: später; Namen und Aussehen: Platzhalter.'
    _sb = []
    _HS = {h['id']: h for h in D['k3sb']['linien'][0]['halte']}
    for _n, _hid, _was in (('Test: Straßenbahn – Nordtor (Endstelle Süd)', 'T1-H01', 'Endstelle am Wallring. „Nächste Bahn hierher“, einsteigen, vorspulen bis zur Endstelle Nord – oder echt mitfahren bis zum Bahnhof und aussteigen.'),
                           ('Test: Straßenbahn – Bahnhof', 'T1-H02', 'Halt am Bahnhofsvorplatz Richtung Endstelle. Achte darauf, dass die Autos hinter der haltenden Bahn warten und die äußere Spur weiterfährt.'),
                           ('Test: Straßenbahn – Endstelle Nord (Gleiswechsel)', 'T1-H06', 'Endstelle an der Kaufhalle. Die Bahn hält an der Ankunft (Gleis zur Mitte hin), springt nach 8 s auf das Gegengleis und wendet 20 s – ansehen, ob das als Platzhalter reicht.')):
        _x, _y, _b = _halt_punkt(_HS[_hid])
        _sb.append(dict(n=_n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_SS + 'Hier: ' + _hid + ', ' + _was, fehlt=_SF))
    D['orte'][1:1] = _sb
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1':
    # Gesamtwelt, Paket 10a (Auftrag 2026-11-26-2121-gamedesign): Messen an allen Kernen der Seite (liest nur); drei Sprungpunkte „Test: Gesamt – …“
    KERN += '\n' + open('src/k3/gesamt.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/gesamt_probe.js').read()
    # Vorführung aller Systeme (Auftrag 2026-11-27-1113-vorfuehrung): Gruppe „Vorführung“ ganz oben im Entwickler-Menü, kein eigenes System in der Welt
    GELD_PROBE += '\n;' + open('tools/karte3/vorfuehrung_probe.js').read()
    _GS = ('Gesamtwelt (Probe, Paket 10a): alle Systeme laufen zusammen in einer Welt (Geld, Wirtschaft, Lieferwagen, Betriebe, Leute, Polizei, Bus, Bahn, Taxi). '
           'Entwickler-Menü (H) → „Messwerte (Probe)“ → „Messwerte zeigen“: Zettel links unten mit Rechenzeit je Runde, Ereignissen, Meldungen und Fahndungen, Warten am Halt, gerufenem Taxi, Zusammenstößen, Geld der Stadt. ')
    _GF = 'Abstimmen der Zahlen (Paket 10b) und Schlussbericht (10c) folgen; Aussehen und Bedienung: Platzhalter.'
    _gs = []
    _hm = next(h for L in D['k3oe']['linien'] for h in L['halte'] if h['anker'] == 'Markt'); _x, _y, _b = _halt_punkt(_hm)
    _gs.append(dict(n='Test: Gesamt – Markt (alles zusammen, Messwerte)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: Halt am Markt. Messwerte zeigen, warten, bis der Bus kommt (Wartezeit erscheint im Zettel; seit Lauf 14 räumt die Blase Busse im Stau nicht mehr ab – gemessen 3–18 s statt bis 128 s); dann bei „Betriebe (Probe)“ am nächsten Laden einen Überfall machen und weggehen: Meldung und Fahndung erscheinen im Zettel.', fehlt=_GF))
    _ht = next(h for h in D['k3sb']['linien'][0]['halte'] if h['id'] == 'T1-H01'); _x, _y, _b = _halt_punkt(_ht)
    # Lauf 14 (Paket 10b, Befund G-3 behoben): Bus und Bahn warten fern hinter Autos, statt unsichtbar vorbeizufahren; fahrende Wagen im Stau räumt die Blase nicht mehr ab
    _gs.append(dict(n='Test: Gesamt – Nordtor (Bahn hinter Autos, behoben)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: Endstelle der Bahn. Befund G-3 (behoben in Lauf 14): stand ein Auto auf dem Gleis, fuhr eine Bahn, die laut Fahrplan kam, unsichtbar an dir vorbei (bis 108 s Warten). Jetzt wartet sie außer Sicht hinter den Autos (höchstens 1 echte Minute) und kommt dann; gemessen in 8 Läufen 5–59 s Warten. Einfach hingehen und warten (nicht „Bahn hierher“): kommt sie in rund 1 echten Minute?', fehlt=_GF))
    _x, _y, _b = _halt_punkt(_hm, 0.5)
    _gs.append(dict(n='Test: Gesamt – Bus mit Fahndung (keine Festnahme während der Fahrt)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: Halt am Markt. „Polizei II (Probe)“ → „Fahndung hier“, in den nächsten Bus steigen, „Polizei (Probe)“ → „Streife hierher“: solange der Bus fährt, nimmt dich die Streife nicht fest (Befund der Gesamtprüfung, behoben); hält der Bus, schon.', fehlt=_GF))
    # Lauf 15 (Paket 10b Teil 2, Befund 2.8 behoben): ein verspäteter Bus, der außer Sicht am Endhalt ankommt und dort stehend in den Verkehr kommt, steht 8 s (vorher fuhr er sofort ab)
    _L1 = D['k3oe']['linien'][0]; _he = next(h for h in _L1['halte'] if h.get('ende') and h is not _L1['halte'][0]); _x, _y, _b = _halt_punkt(_he)
    _gs.append(dict(n='Test: Gesamt – Endhalt Linie 1 (verspäteter Bus steht 8 s)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: Endhalt der Linie 1 (' + _he['id'] + '). „ÖPNV (Probe)“ → „Nächster Bus hierher“ (der Bus ist dann verspätet), sofort rund 100 m weggehen und dem Halt den Rücken zukehren; nach rund einer echten Minute umdrehen und zurückgehen: der Bus steht noch am Halt und fährt erst rund 8 s nach seiner Ankunft (Befund 2.8, behoben in Lauf 15 – vorher fuhr ein verspäteter Bus, der außer Sicht ankam, sofort weiter).', fehlt=_GF))
    # Lauf 17 (Paket 10d, Lücke 3.9 behoben): beim Einsetzen vor einem Bogen aus der anderen Spur gelten Platz und Sicht der Zielspur (vorher: eigene Spur)
    _NB = D['k3v']['netz']['boegen']; _sw = None
    for _w in _L1['wege']:
        for _k in range(1, len(_w)):
            _p0, _p1 = _NB[_w[_k - 1]], _NB[_w[_k]]
            if _sw is None and _p0['nach'][0] == _p1['von'][0] and _p0['nach'][1] != _p1['von'][1]: _sw = (_p0['nach'][0], _p0['nach'][1], _p1['von'][1])
    if _sw:
        _sp = next(x for x in D['k3v']['netz']['richtungen'][_sw[0]]['spuren'] if x['i'] == _sw[1])['p']; _a, _c = _sp[0], _sp[-1]
        _m = ((_a[0] + _c[0]) / 2, (_a[1] + _c[1]) / 2); _dx, _dy = _c[0] - _a[0], _c[1] - _a[1]; _ln = math.hypot(_dx, _dy) or 1
        _gs.append(dict(n='Test: Gesamt – Bus wechselt beim Einsetzen die Spur (behoben)', x=round(_m[0] - _dy / _ln * 9, 1), z=round(_m[1] + _dx / _ln * 9, 1), blick=round(math.atan2(-_dy, -_dx), 3), fest=1, neu=1, k='Neu zum Testen',
            soll=_GS + 'Hier: Stück der Linie 1 (Richtung %d im Spurnetz) – der Bus fährt laut Fahrplan auf Spur %d und biegt danach aus Spur %d ab; kommt er auf diesem Stück in den Verkehr, setzt ihn der Kern gleich in Spur %d. Lücke 3.9 (behoben in Lauf 17): Platz und Sicht galten für die eigene Spur – stand ein Auto hinter ihm in der Zielspur, fuhr er unsichtbar weiter; stand eins in der eigenen Spur, wartete er, obwohl die Zielspur frei war. In den Verkehr kommt ein Bus nur 110–255 m vom Spieler und außer Sicht: von hier rund 150 m weggehen, dem Stück den Rücken zukehren, 1–2 echte Minuten warten (Bus alle 2 echten Minuten), dann umdrehen und zurückgehen. Worauf achten: der Bus steht nie in einem Auto, fährt in der Spur, aus der er abbiegt, und ist nicht vor deinen Augen aufgetaucht. Nicht „Nächster Bus hierher“ nehmen (der Bus steht dann am Halt).' % (_sw[0], _sw[1], _sw[2], _sw[2]), fehlt=_GF))
    D['orte'][1:1] = _gs
# AUSBAU-GESAMT Anfang (Zusammenführen 02.12.2026, Auftrag 2026-12-02-1335-gesamt): merkt nach jedem Spur-Block, welche Sprungpunkte „neu“ sind;
# nur wenn mindestens zwei Spuren an sind, stehen am Ende alle wieder in „Neu zum Testen“ (je Spur ein Kopfpunkt zuerst). Mit einer Spur oder ohne bleibt die Ausgabe byte-gleich.
_GES_AN = [k for k, v in (('A', os.environ.get('AUSBAU_A') == '1' and os.environ.get('GAMEDESIGN') == '1'), ('B', os.environ.get('AUSBAU_B') == '1'), ('C', os.environ.get('AUSBAU_C') == '1'), ('D', os.environ.get('AUSBAU_D') == '1'), ('E', os.environ.get('INNEN') == '1')) if v]
_GES_NEU = {'vorher': [o['n'] for o in D['orte'] if o.get('k') == 'Neu zum Testen']}
def _ges_merke(spur):
    _alt = set(n for v in _GES_NEU.values() for n in v); _GES_NEU[spur] = [o['n'] for o in D['orte'] if o.get('k') == 'Neu zum Testen' and o['n'] not in _alt]
# AUSBAU-GESAMT Ende
# AUSBAU-A Anfang (Ausbau-Läufe 27.–28.11.2026, Spur A „Geld und Aufstieg“): nur mit AUSBAU_A=1 → Probe-Spieldatei der Spur dist/der-block-karte3-probe-a.html; nie die Hauptspieldatei
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1' and os.environ.get('AUSBAU_A') == '1':
    KERN += '\n' + open('src/k3/arbeit.js').read()   # Paket A2: Kern Arbeit
    GELD_PROBE += '\n;' + open('tools/karte3/ausbau_a_probe.js').read()
    _an = []
    # Paket A1 (Auftrag 2026-11-27-1644-ausbau-a): Offene Punkte 5.1 nach Vorschlag
    _A1S = 'Ausbau A1 (Probe): offene Punkte aus dem Schlussbericht, nach Vorschlag entschieden (kippbar). '
    _A1F = 'Ursache der Pleiten in den Daten (Läden, die sich nie tragen), Überfall-Schaden, Zeitmaß der Polizei, Takte: nicht in diesem Paket; alles Sichtbare ist Platzhalter.'
    _o = next((o for o in D['orte'] if o['n'] == 'Test: Leute II – Markt (ansprechen, bedrohen, bestechen)'), None)
    if _o: _an.append(dict(n='Test: A1 – Bestechen, wenn die Benannten voll sind (er schweigt)', x=_o['x'], z=_o['z'], blick=_o.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_A1S + 'Hier: Gehweg am Markt. Entwickler-Menü (H) → „Ausbau A1 (Probe): Benannte voll“ → „Benannte voll setzen“; dann „Geld (Probe)“ → Geld dazu und bei „Leute II (Probe)“ an einem Läufer bis 3 m „Bestechen 100 DM“ oder „Bedrohen“. Nimmt er das Geld oder gibt er nach, zeigt der Zettel rechts unten „namenlos, schweigt (ohne Akte, bis Spieltag …)“: 14 Spieltage nach Bestechung, 7 nach Einschüchterung (die längere Frist gilt). Ein Zeuge kostet auch ohne Akte nach der Schwere dessen, was er gesehen hat (Ladenüberfall mehr als Bedrohung). Ein Namenloser, der durch eine Tür oder außer Sicht (über 130 m) geht, kommt nicht wieder – die Frist sieht man dann nur noch am Zettel, solange er da ist, und daran, dass er als Melder ausfällt. „Obergrenze wieder …“ und danach ansprechen: er bekommt eine Akte und schweigt darin weiter. Vorher (Schlussbericht 5.1 f) nahm er das Geld und meldete trotzdem.', fehlt=_A1F))
    # ein Laden, der in der Messung über 12 Spielmonate von selbst pleitegeht (art/karte3/pleiten-messung-a.txt) und eine Tür am Gehweg hat
    # gemessen im Ladetest test/k3-ausbau-a-welt.cjs (frische Seite, nur dieser Knopf): „in Not“ / „ZU VERMIETEN“ nach so vielen Mal Vorspulen
    _A1_NOT_N = (9, 18)   # gemessen 28.11.2026 (Lauf 3): test/k3-ausbau-a-welt.cjs „Laden in Not (nur Vorspulen)“
    _A1_NOT = 'in der frischen Seite gemessen: „in Not“ steht nach dem %d. Mal, „ZU VERMIETEN“ nach dem %d. Mal' % _A1_NOT_N
    _pl = [l for l in D['k3w']['laeden'] if l['id'] in ('L133', 'L136', 'L137', 'L156', 'L257', 'L265', 'L288', 'L294', 'L312', 'L316', 'L335') and l['id'] in _LH and _LH[l['id']] in _GT]
    if _pl:
        _l = min(_pl, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A1 – Laden in Not (Pleite erst nach 30 Tagen)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A1S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ') – einer der Läden, die sich in der Messung über 12 Spielmonate nicht tragen. Entwickler-Menü (H) → „Betriebe (Probe)“ → „1 Spielwoche vorspulen“ oft drücken (' + _A1_NOT + '): der Zettel „Betrieb“ zeigt „in Not seit … Tagen (Pleite nach 30)“; erst nach 30 Not-Tagen in Folge steht „ZU VERMIETEN“ (vorher 14). Gemessen: 47 statt 57 Pleiten auf 305 Läden im Jahr – dieselben Läden gehen weiter pleite, nur später.', fehlt=_A1F))
    # Paket A2 (Auftrag 2026-11-27-2122-ausbau-a): Anstellung bei Läden und Betrieben – Kiosk, Kneipe (über Mitternacht offen), Bank (keine Stelle ohne Ausbildung)
    _A2S = 'Ausbau A2 (Probe): Anstellung bei Läden und Betrieben, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A2 (Probe): Arbeit“. Der Zettel links unten ist Platzhalter. '
    _A2F = 'Kein Handgriff bei der Arbeit (die Zeit vergeht), kein Trinkgeld, keine Lohnstufen (Aufstieg ist Paket A4), Fahrjobs und Kleinkram sind eigene Pakete; Namen, Sätze, Aussehen sind Platzhalter.'
    _ben = {}
    for _b in D['k3w']['benannte']:
        if _b.get('arbeit'): _ben[_b['arbeit']] = _ben.get(_b['arbeit'], 0) + 1
    def _a2_laden(art, frei=True):
        _c = [l for l in D['k3w']['laeden'] if l['art'] == art and l['id'] in _LH and _LH[l['id']] in _GT and (not frei or l['ap'] - _ben.get(l['id'], 0) >= 1)]
        return min(_c, key=lambda l: math.dist((l['x'], l['y']), START[:2])) if _c else None
    def _a2_auf(l):
        _a = l['auf']['werktag']; return '%d:%02d–%d:%02d Uhr' % (_a[0] // 60, _a[0] % 60, (_a[1] // 60) % 24, _a[1] % 60)
    _l = _a2_laden('kiosk')
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A2 – Kiosk: Stelle annehmen, Schicht arbeiten, Lohn', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A2S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk, werktags ' + _a2_auf(_l) + '). „Stelle hier annehmen“ (nur wenn der Laden offen ist, bis 8 m vor der Tür, nicht gesucht), dann „Schicht beginnen“. Lohn 9,60 DM je Stunde, bezahlt je volle Viertelstunde, sauber auf die Hand – er kommt aus dem Topf der Bewohner und läuft im selben Augenblick über die Kasse des Ladens (die Kasse bleibt, wie sie ohne dich wäre); höchstens 8 Stunden am Spieltag; „Bis Schichtende vorspulen“ springt zum Ladenschluss bzw. zum Ende der 8 Stunden. Während der Schicht: alle 30 Spielminuten (1 echte Minute) Kundschaft – einzelne Passanten gehen zur Tür und bleiben kurz stehen. Gehst du mitten in der Schicht weiter als 25 m weg, endet sie (bezahlt, bis du zuletzt am Laden warst – auch wenn du danach vorspulst), Passanten bleiben stehen und schauen. Drei Arbeitstage (Montag–Freitag) in Folge ohne eine Stunde Schicht: Stelle weg, dieser Laden nimmt dich 14 Spieltage nicht wieder („1 Spieltag vorspulen“ viermal ab Montag; der Tag der Einstellung zählt nicht). Ist der volle Monatslohn (1 650 DM) verdient, beginnt keine Schicht mehr – solche Tage sind keine Fehltage. Keine Kasse der Stadt ändert sich durch deine Arbeit.', fehlt=_A2F))
    _l = _a2_laden('kneipe')
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A2 – Kneipe: Schicht bis nach Mitternacht', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A2S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kneipe, ' + _a2_auf(_l) + ', über Mitternacht offen). Vor der Öffnung sagt „Stelle hier annehmen“: der Laden ist gerade zu. Eine Schicht am späten Abend läuft über Mitternacht bis zum Ladenschluss; die Minuten vor Mitternacht zählen für den alten, die danach für den neuen Spieltag (8 Stunden je Spieltag, Arbeitstag ab 60 Minuten).', fehlt=_A2F))
    _l = _a2_laden('bank', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A2 – Bank: keine Stelle ohne Ausbildung', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A2S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Bank). „Stelle hier annehmen“ → „hier braucht man eine Ausbildung“. Ungelernte nehmen: Kiosk, Späti, Imbiss, Kneipe, Café, Bäckerei, Fleischer, Supermarkt, Tankstelle, Videothek, Lager, Werkstatt und ähnliche (Liste im Bauzettel); Bank, Amt, Post, Apotheke, Friseur und andere nicht.', fehlt=_A2F))
    # Fassung 2 (Lauf 3, Auftrag 2026-11-28-0139-ausbau-a): zwei Stellen zu den Berichtigungen nach dem zweiten Prüfer
    _l = _a2_laden('hotel')
    if _l and _l['auf']['werktag'] == [0, 1440]:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A2 – Hotel: rund um die Uhr (Schicht über Mitternacht)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A2S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Hotel, rund um die Uhr offen). Mitternacht ist hier kein Ladenschluss: eine Schicht ab 20 Uhr läuft 8 Stunden bis 4 Uhr („Bis Schichtende vorspulen“); 4 Stunden zählen für den alten, 4 für den neuen Spieltag – am neuen Tag sind dann noch 4 Stunden möglich. Vorher (Fassung 1) endete die Schicht um Mitternacht.', fehlt=_A2F))
    _vd = [l for l in D['k3w']['laeden'] if l['id'] in ('L041', 'L043', 'L044', 'L050', 'L051', 'L055', 'L056', 'L057') and l['id'] in _LH and _LH[l['id']] in _GT and l['ap'] - _ben.get(l['id'], 0) >= 1]
    if _vd:
        _l = min(_vd, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _an.append(dict(n='Test: A2 – Laden mit Tür in der Hauswand (Passanten sehen die Kundschaft)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A2S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ', werktags ' + _a2_auf(_l) + ') – einer von 76 Läden, deren Türpunkt in den Daten so in der Hauswand liegt, dass ihn kein Passant sieht. Die Job-Ereignisse (Schichtbeginn, Kundschaft alle 30 Spielminuten, „Laden unbesetzt“) liegen jetzt am Sichtpunkt des Ladens vor der Tür, an dem die Leute auch einen Überfall sehen: Stelle annehmen, Schicht beginnen und warten – einzelne Passanten schauen oder kommen zur Tür. Vorher (Fassung 1) nahm an solchen Läden oft niemand etwas wahr. Offen: 32 von 236 Läden mit Stelle haben auch am Sichtpunkt keinen Gehweg in Sicht (Daten der Karte).', fehlt=_A2F))
    # Paket A3 (Auftrag 2026-11-28-1335-ausbau-a): Kleinkram – Pfand, Straßenmusik, Tagelohn (Texte nach dem Kern src/k3/kleinkram.js, F80)
    KERN += '\n' + open('src/k3/kleinkram.js').read()
    _A3S = 'Ausbau A3 (Probe): Kleinkram von der Straße, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A3 (Probe): Kleinkram“. Zettel „Kleinkram“ unten links, Flaschen als grüne Kästchen (Platzhalter). '
    _A3F = 'Keine Handgriffe (Flaschen fliegen nicht, kein Töne-Spiel, kein Verladen), keine Flaschen in Tonnen und Höfen, keine wartenden Tagelöhner am Tor, kein Ordnungsamt; Namen, Sätze, Aussehen sind Platzhalter.'
    _a3 = []
    _l = _a2_laden('kiosk', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a3.append(dict(n='Test: A3 – Pfand: Flaschen aufheben und am Kiosk abgeben', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A3S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk, werktags ' + _a2_auf(_l) + '). Flaschen liegen an 154 Stellen: an jedem Haltestellen-Schild und vor jedem Laden, in dem getrunken wird (Kiosk, Späti, Imbiss, Currywurst, Kneipe, Hafenkneipe) – an jedem Spieltag kommen je Stelle 0, 1 oder 2 dazu, höchstens 3 liegen dort. Zu Fuß bis 2,5 m herangehen: sie kommen in den Beutel (höchstens 20), einzelne Passanten schauen. Im Auto, Bus oder Gewahrsam hebt man nichts auf. „Flaschen abgeben (Laden hier)“ an einem offenen Kiosk, Späti, Supermarkt, Kaufhalle, Discounter, Getränkemarkt oder an einer Tankstelle bis 8 m: 25 Pfennig je Flasche, sauber – das Geld kommt aus dem Topf der Bewohner, die Kasse des Ladens bleibt gleich. Der Zettel zeigt den Weg zur nächsten Stelle mit Flaschen.', fehlt=_A3F))
    _l = _a2_laden('troedel', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a3.append(dict(n='Test: A3 – Gitarre beim Trödel kaufen', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A3S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Trödel, werktags ' + _a2_auf(_l) + '). „Gitarre kaufen (Trödel hier)“: 80 DM aus dem Bargeld (Schwarzgeld zuerst), einmal – danach „du hast schon eine Gitarre“. Geld dazu über „Geld (Probe)“. Andere Läden: „hier gibt es keine Gitarre“.', fehlt=_A3F))
    _o = next((o for o in D['orte'] if o['n'] == 'Test: Leute – Markt (Streit, Gefahr)'), None)
    if _o:
        _a3.append(dict(n='Test: A3 – Straßenmusik am Markt', x=_o['x'], z=_o['z'], blick=_o.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_A3S + 'Hier: Gehweg am Markt. Erst eine Gitarre (Sprungpunkt „Test: A3 – Gitarre beim Trödel kaufen“), dann hier „Musik spielen“. Ein Lied dauert 3 Spielminuten (6 echte Sekunden); zu Beginn jedes Lieds hören es Passanten bis 25 m (einzelne bleiben stehen oder schauen); am Ende gibt jeder Passant bis 12 m mit 10 % eine Münze (50 Pf, 1 DM oder 2 DM), sauber aus dem Topf der Bewohner. Geld nur für Lieder, die zwischen 8 und 22 Uhr enden, und an einer Stelle (60 m) höchstens 20 Lieder am Spieltag. Weiter als 5 m weg, einsteigen, Festnahme oder eine Schicht der Anstellung (auch wenn du über sie hinweg vorspulst): die Musik endet. Während eines Tagelohns spielt man nicht. Die 20 Lieder zählen für den Spieltag, an dem ein Lied endet. Gemessen in der Gesamtwelt (28.11.): am Markt um 11 Uhr nur 0–1 Läufer bis 12 m (36 in der ganzen Blase) – 10 Lieder brachten 3 Zuhörer und 0 DM; mit vielen Läufern (Prüfung K8) rund 9 Zuhörer und 0,67 DM je Lied. Der Zettel zeigt Zuhörer und Münzen des letzten Lieds.', fehlt=_A3F + ' Offen: bei der jetzigen Läufer-Dichte bringt Musik fast nichts.'))
    _l = None
    for _art in ('lager', 'spedition', 'schrottplatz', 'bootswerft', 'baumarkt', 'fischhalle'):
        _l = _a2_laden(_art, False)
        if _l: break
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a3.append(dict(n='Test: A3 – Tagelohn am Betrieb (morgens)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A3S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ', werktags ' + _a2_auf(_l) + '). „Als Tagelöhner anheuern (Betrieb hier)“ nur in den ersten 2 Stunden nach dem Öffnen (werktags und samstags), bis 8 m, einmal am Spieltag, nicht gesucht, nicht in einer Schicht der Anstellung. Dann 4 Stunden am Stück am Betrieb bleiben (bis 25 m, zu Fuß): 32 DM bar auf die Hand, Schwarzgeld, aus dem Topf der Bewohner. Wer vorher weggeht, einsteigt, festgenommen wird, eine Schicht der Anstellung beginnt (auch über sie hinweg vorspult) oder den Betrieb kauft, bekommt nichts – auch wenn er zurückkommt. Während der Musik nimmt dich keiner; während des Tagelohns spielst du nicht. „Bis Tagelohn-Ende vorspulen“ zahlt, wenn du danach noch am Betrieb stehst. Beginn und Ende sieht man am Betrieb (einzelne Passanten schauen). Zu einer anderen Uhrzeit: „1 Spieltag vorspulen“ (Ausbau A2) und die Uhr der Probe.', fehlt=_A3F))
    # Paket A4 (Auftrag 2026-11-28-1440-ausbau-a): Aufstieg – Ruf als Leiter (Text nach dem Kern src/k3/aufstieg.js, F80)
    KERN += '\n' + open('src/k3/aufstieg.js').read()
    _a4 = []
    _l = _a2_laden('kiosk', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a4.append(dict(n='Test: A4 – Ruf durch einen Ladenüberfall', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A4 (Probe): Ruf als Leiter, nach Vorschlag entschieden (kippbar). Zettel „Ruf“ unten rechts (Platzhalter). Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk, werktags ' + _a2_auf(_l) + '). Entwickler-Menü (H) → „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“: mit Beute +2 Ruf; derselbe Laden bringt erst nach 7 Spieltagen wieder Ruf (ein Überfall ohne Beute nie). Schutzgeld bringt +2, wenn es bei einem Laden zum ersten Mal kassiert wird (das Fordern nicht). Ein Raub an einem Passanten mit Beute (Leute II, „Geld her (Raub)“) bringt +1, höchstens 3 am Spieltag. Seit A12b (Entscheidung des Projektinhabers 29.11.): gleiche Taten mit Gewalt (Überfall, Schutzgeld, Raub) bringen in 7 Spieltagen immer weniger (2, 1, 1, 0 …); eine Festnahme kostet ein Viertel des Rufs. „Ausbau A4 (Probe): Ruf“ → „Was darf ich?“: Juwelier ab 12 und 2 Arten, Geldtransporter ab 35 und 3 Arten nach dem Juwelier, Bank ab 70 und 4 Arten nach dem Transporter – die Dinger selbst gibt es noch nicht (Spur C). Alles andere kostet nur Geld.', fehlt='Kein Ruf je Crew, keine Heists (Spur C); Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A12b (Lauf 16, Auftrag 2026-11-29-1949-ausbau-a): Überfall – Tresor, Viertel vorsichtig, stiller Alarm (Text nach src/k3/betriebe.js, F80)
    import re as _re
    _tl = _re.search(r"tresorlos: \[([^\]]*)\]", open('src/k3/betriebe.js').read()); _tl = [t.strip().strip("'") for t in _tl.group(1).split(',')] if _tl else []
    _ct = [l for l in D['k3w']['laeden'] if l['art'] not in _tl and l['id'] in _LH and _LH[l['id']] in _GT and l.get('auf') and l['auf'].get('werktag') and not l.get('kette') and not l.get('gewerbe')]
    if _ct:
        _l = min(_ct, key=lambda l: math.dist((l['x'], l['y']), START[:2])); _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a4.append(dict(n='Test: A12b – Überfall: Tresor, Viertel vorsichtig, stiller Alarm', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A12b (Probe): Entscheidungen des Projektinhabers vom 29.11. (Überfälle schwerer), Zahlen nach Vorschlag (kippbar). Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ', mit Tresor, werktags ' + _a2_auf(_l) + '). Entwickler-Menü (H) → „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“: am Tresen liegen nur 30 % (der Rest im Tresor hinten – Wege zum Tresor kommen später); Kiosk, Imbiss, Currywurst und Späti haben keinen Tresor. Jeder überfallene Laden macht sein Viertel vorsichtig (Halbwert 7 Spieltage): der nächste Laden im selben Viertel hat weniger am Tresen. Derselbe Laden ist danach 30 Spieltage aufgerüstet: ein zweiter Überfall dort löst den stillen Alarm aus – die Polizei kommt ohne Sirene, niemand hört ihn. Telefon-Aufträge (A9): manche Ziele sind kontrolliert (nach dem Abholen zwei blaue Kästen am Ziel); wer dort abgibt, wird gesehen. Kauf von Laden, Wohnung, Mietshaus geht jetzt auch mit Schwarzgeld.', fehlt='Wege zum Tresor (zwingen, Gehör, sprengen, Kombination, bohren), mehr Streifen, Besitzer wehrt sich, Zeugen und Täterprofil, Farbpatrone, notierte Scheine, Gewicht (Spuren C, D, Gamedesign); Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A5a (Auftrag 2026-11-28-1536-ausbau-a): Immobilien – Wohnung als Unterschlupf (Text nach dem Kern src/k3/immobilien.js und polizei2.js, F80)
    KERN += '\n' + open('src/k3/immobilien.js').read()
    D['k3im'] = json.load(open('art/karte3/immobilien-daten.json'))
    _a5 = []
    _w = sorted([w for w in D['k3im']['wohnungen'] if w['s'] == 'einfach'], key=lambda w: math.dist((w['x'], w['y']), START[:2]))
    if _w:
        _w = _w[0]; _ux, _uy = _w['x'], _w['y']
        # Standpunkt 2 m vor der Haustür, Blick zur Tür
        _a5.append(dict(n='Test: A5 – Wohnung kaufen (Unterschlupf und Fach)', x=round(_ux + 2, 1), z=round(_uy, 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A5 (Probe): Immobilien, nach Vorschlag entschieden (kippbar). Hier: Wohnung ' + _w['id'] + ' (' + _w['viertel'] + ', Schicht ' + _w['s'] + ') – gelbes Schild-Kästchen an der Haustür = zu verkaufen, grün = gehört dir. Entwickler-Menü (H) → „Ausbau A5 (Probe): Immobilien“: erst „200 000 DM sauber aufs Konto (Entwickler)“, dann bis 5 m an der Tür „Wohnung kaufen“ (' + str(_w['preis_dm']) + ' DM; seit A12b auch mit Schwarzgeld – erst Schwarzgeld aus dem Bargeld, dann sauberes Bargeld, dann das Konto; nicht gesucht). Danach ist sie ein Unterschlupf: „Polizei II (Probe)“ → „Unterschlupf: rein“ – wer dich nicht hineingehen sah, verliert dich; drinnen umziehen. „100 DM ins Fach“ / „Fach leeren“: Geld bleibt sauber oder schwarz, wie es war. „Wohnung verkaufen (60 %)“: nur mit leerem Fach und nicht von drinnen; der Anteil, der beim Kauf schwarz bezahlt wurde, kommt schwarz ins Bargeld, der Rest sauber aufs Konto (Lauf 18, Befund 12). ' + str(len(D['k3im']['wohnungen'])) + ' Wohnungen in der Stadt, je Viertel nach Bewohnern (A5c); Preise ' + ', '.join(s_ + ' ' + str(min(w5['preis_dm'] for w5 in D['k3im']['wohnungen'] if w5['s'] == s_)) + ' DM' for s_ in ('arm', 'einfach', 'wohlhabend') if any(w5['s'] == s_ for w5 in D['k3im']['wohnungen'])) + '.', fehlt='Kein Einrichten, keine Garage, kein Speichern (A11), Mietshäuser mit Miete erst in A5b; Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A5b: Mietshaus mit Miete (Text nach dem Kern immobilien.js und wirtschaft.js miete_hh)
    _m = sorted([h for h in D['k3im'].get('haeuser', []) if h['s'] == 'einfach'], key=lambda h: math.dist((h['x'], h['y']), START[:2]))
    if _m:
        _m = _m[0]; _mm = round(_m['b'] * D['k3wt']['miete_kopf'] * D['k3wt']['miete_faktor'][_m['s']])
        _a5.append(dict(n='Test: A5 – Mietshaus kaufen, Miete abholen', x=round(_m['x'] + 2, 1), z=round(_m['y'], 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A5b (Probe): Mietshaus, nach Vorschlag entschieden (kippbar). Hier: Mietshaus ' + _m['id'] + ' (' + _m['viertel'] + ', ' + str(_m['b']) + ' Bewohner) – orangefarbenes Schild-Kästchen = zu verkaufen, grün = gehört dir. „Ausbau A5 (Probe): Immobilien“ → „2 Mio. DM sauber aufs Konto (Entwickler)“, dann bis 5 m an der Tür „Mietshaus kaufen“: 12 Jahresmieten = ' + str(12 * 12 * _mm) + ' DM (seit A12b auch mit Schwarzgeld; der Verkauf zahlt den Schwarz-Anteil schwarz zurück, Lauf 18). Die Bewohner zahlen ihre Monatsmiete (' + str(_mm) + ' DM) jetzt nicht mehr nach auswärts, sondern ins Mietfach am Haus – am Monatswechsel, so viel sie haben. „1 Spielmonat vorspulen“, dann „Miete abholen“ (das ganze Fach in die Tasche). „Mietshaus verkaufen (60 %)“ nur mit leerem Mietfach. Mieter ohne Folgen.', fehlt='Keine Mieter mit Folgen (Auszug, Mietschulden), kein Hausmeister, kein Einrichten; Namen und Aussehen sind Platzhalter.'))
    # A5c (Lauf 17, Auftrag des Projektinhabers 29.11., 15:3x): Verteilung nach Bewohnern, mehr wohlhabende Wohnungen, Lage nach Regeln – Sprungpunkt an die nächste wohlhabende Wohnung (Text nach den Daten, F80)
    _wr = sorted([w for w in D['k3im']['wohnungen'] if w['s'] == 'wohlhabend'], key=lambda w: math.dist((w['x'], w['y']), START[:2]))
    if _wr:
        _wr = _wr[0]; _nv = {}
        for _w5 in D['k3im']['wohnungen']: _nv[_w5['viertel']] = _nv.get(_w5['viertel'], 0) + 1
        _a5.append(dict(n='Test: A5c – Wohnung in wohlhabendem Haus (Verteilung nach Bewohnern)', x=round(_wr['x'] + 2, 1), z=round(_wr['y'], 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A5c (Probe): Verteilung der Immobilien, nach Vorschlag entschieden (kippbar). Hier: Wohnung ' + _wr['id'] + ' (' + _wr['viertel'] + ', Schicht wohlhabend, ' + str(_wr['preis_dm']) + ' DM). Wohnungen je Viertel nach Bewohnern (' + ', '.join(k + ' ' + str(_nv[k]) for k in sorted(_nv)) + '; ' + str(len(D['k3im']['wohnungen'])) + ' Wohnungen, ' + str(len(D['k3im'].get('haeuser', []))) + ' Mietshäuser), ' + str(sum(1 for _w5 in D['k3im']['wohnungen'] if _w5['s'] == 'wohlhabend')) + ' davon wohlhabend; Lage nach Regeln: mindestens 150 m zur Wache, 60 m zu den Unterschlüpfen, 80 m untereinander, nah an einer Haltestelle. Wohnung kaufen wie bei „Test: A5 – Wohnung kaufen“.', fehlt='Kein Hof und keine Durchfahrt in den Daten (Frage an Spur D); keine Namen, kein Inneres der Wohnung.'))
    # Lauf 18 (30.11.2026, Befund 12 A12b, nach Vorschlag 30.11., kippbar): Verkauf zahlt den Schwarz-Anteil des Kaufs schwarz zurück – Sprungpunkt an die nächste arme Wohnung (Text nach dem Kern immobilien.js _verkauf, F80)
    _wa = sorted([w for w in D['k3im']['wohnungen'] if w['s'] == 'arm'], key=lambda w: math.dist((w['x'], w['y']), START[:2]))
    if _wa:
        _wa = _wa[0]; _vk = round(_wa['preis_dm'] * 0.6)
        _a5.append(dict(n='Test: A12c – Wohnung mit Schwarzgeld kaufen und verkaufen (Schwarz-Anteil zurück)', x=round(_wa['x'] + 2, 1), z=round(_wa['y'], 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A12c (Probe, Lauf 18): Befund 12 des zweiten Prüfers, nach Vorschlag entschieden (30.11., kippbar). Hier: Wohnung ' + _wa['id'] + ' (' + _wa['viertel'] + ', Schicht arm, ' + str(_wa['preis_dm']) + ' DM). Entwickler-Menü (H) → „Ausbau A5 (Probe): Immobilien“: „200 000 DM schwarz ins Bargeld (Entwickler)“, bis 5 m an der Tür „Wohnung kaufen“ (der Kauf nimmt das Schwarzgeld zuerst), dann „Wohnung verkaufen (60 %)“: ' + str(_vk) + ' DM kommen schwarz zurück ins Bargeld, nichts aufs Konto – Kaufen und Verkaufen wäscht kein Geld mehr. Zum Vergleich „Schwarzgeld aus dem Bargeld nehmen (Entwickler)“, „2 Mio. DM sauber aufs Konto (Entwickler)“ und wieder kaufen: der Verkauf bringt ' + str(_vk) + ' DM sauber aufs Konto. Gemischt bezahlt: anteilig. Der Schwarz-Anteil kommt aus jedem Geld des Topfs der Bewohner (schwarz ins Bargeld), der saubere nur aus seinem sauberen Geld; fehlt dem Topf Geld, wird gekürzt.', fehlt='Keine Anzeige, wie viel vom Kaufpreis schwarz war (nur im Zettel „Verkauf bringt …“); Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A6a (Auftrag 2026-11-28-1753-ausbau-a): Ware und Ticken – Hehler, Ticken am Markt (Text nach dem Kern src/k3/ware.js, F80)
    KERN += '\n' + open('src/k3/ware.js').read()
    _a6 = []
    _A6S = 'Ausbau A6 (Probe): Ware und Ticken, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A6 (Probe): Ware“. Zettel „Ware“ links (Platzhalter); Sorten heißen [Ware 1] … [Ware 9]. '
    _A6F = 'Keine Namen, Bilder der Ware (Nehmen und Wirkung: Paket A10b), kein Strecken, kein Zurückverkaufen an den Hehler, kein Labor (A6b), keine Reviere; Sätze und Aussehen sind Platzhalter.'
    _hh = sorted([l for l in D['k3w']['laeden'] if l['art'] in ('pfandhaus', 'spielhalle', 'wettbuero', 'hafenkneipe') and l['id'] in _LH and _LH[l['id']] in _GT], key=lambda l: l['id'])
    if _hh:
        _l = _hh[0]; _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a6.append(dict(n='Test: A6 – Beim Hehler kaufen', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A6S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ', täglich ' + _a2_auf(_l) + ') – der Hehler sitzt im Hinterzimmer von 5 Läden (Pfandhaus, Spielhalle, Wettbüro, beide Hafenkneipen), nur wenn der Laden offen ist. „Sorte wechseln“, dann „Beim Hehler hier kaufen (10 Stück)“ (bis 8 m an der Tür, zu Fuß): je Stück die halbe Mitte des Straßenpreises (z. B. [Ware 2] 6,00 DM), bar, Schwarzgeld zuerst; das Geld verlässt die Stadt, keine Kasse bekommt etwas. Höchstens 30 Stück in der Tasche. Im Auto und im Gewahrsam geht nichts.', fehlt=_A6F))
    _o = next((o for o in D['orte'] if o['n'] == 'Test: Leute – Markt (Streit, Gefahr)'), None)
    if _o:
        _a6.append(dict(n='Test: A6 – Ticken am Markt', x=_o['x'], z=_o['z'], blick=_o.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_A6S + 'Hier: Gehweg am Markt. Erst Ware beim Hehler (Sprungpunkt „Test: A6 – Beim Hehler kaufen“), dann hier an einen Läufer bis 3 m herangehen und „Nächsten Läufer ansprechen (ticken)“. Jeder Läufer wird am Spieltag einmal gefragt; er lehnt ab nach seiner Schicht (arm 15 %, einfach 22 %, wohlhabend 35 %) oder nimmt 1–3 Stück zum Straßenpreis der Spanne × 0,7 / 0,95 / 1,475; er zahlt aus seinem Haushalt (nach einem Raub hat er bis morgen nichts dabei), bei dir kommt es als Schwarzgeld an. Jeder Verkauf ist ein leises Verbrechen: wer es bis 20 m sieht, kann dich melden (der Kunde nicht), eine Streife bis 20 m meldet es sofort; Ruf +1 je Verkauf, höchstens 3 am Tag. Nach einer Festnahme ist die Tasche leer. Aus einem Unterschlupf heraus geht es nicht.', fehlt=_A6F))
    # Paket A6b (Auftrag 2026-11-28-2309-ausbau-a): Labor in der eigenen Wohnung (Text nach dem Kern src/k3/labor.js, F80)
    KERN += '\n' + open('src/k3/labor.js').read()
    _a6b = []
    _w = sorted([w for w in D['k3im']['wohnungen'] if w['s'] == 'einfach'], key=lambda w: math.dist((w['x'], w['y']), START[:2]))
    if _w:
        _w = _w[0]
        _a6b.append(dict(n='Test: A6b – Labor in der eigenen Wohnung', x=round(_w['x'] + 2, 1), z=round(_w['y'], 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A6b (Probe): Labor in der eigenen Wohnung, nach Vorschlag entschieden (kippbar). Zettel „Labor“ rechts (Platzhalter). Hier: Wohnung ' + _w['id'] + ' (' + _w['viertel'] + ', ' + _w['s'] + '). Erst die Wohnung kaufen (Entwickler-Menü (H) → „Ausbau A5 (Probe): Immobilien“ → „200 000 DM sauber aufs Konto“, „Wohnung kaufen“), dann „Ausbau A6b (Probe): Labor“ → „50 000 DM bar“, „Labor einrichten (Wohnung hier)“: 45 000 DM bar (Schwarzgeld zuerst, das Geld verlässt die Stadt), die Sorte ist die im Zettel „Ware“ (dort „Sorte wechseln“). Nur in eigenen Wohnungen der Schicht arm oder einfach, ein Labor je Wohnung, zu Fuß an der Haustür (5 m), nicht gesucht, nicht im Gewahrsam. Das Labor stellt 1 Stück je Spielstunde her, bis 12 auf Lager; ein volles Lager wartet. „1 Spielstunde vorspulen“ (zweimal), dann „Labor abholen“: so viele Stück in die Tasche, wie hineinpassen (höchstens 30), der Rest bleibt; abholen geht auch gesucht und von drinnen (Unterschlupf). Verkauf der Wohnung: das Labor ist weg (ohne Geld, auch bei sofortigem Rückkauf). Festnahme: das Labor bleibt und stellt weiter her, die abgeholte Ware in der Tasche zieht die Polizei ein.', fehlt='Keine Razzia, kein Geruch, keine Nachbarn, keine Qualität, kein Grundstoff, keine Einrichtung zu sehen; Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A8a (Auftrag 2026-11-29-0010-ausbau-a): Fundsachen – Tonnen, Container, Sperrmüll, Trödler (Text nach dem Kern src/k3/fund.js, F80)
    KERN += '\n' + open('src/k3/fund.js').read()
    D['k3fd'] = json.load(open('art/karte3/fund-daten.json'))
    _a8 = []
    _A8S = 'Ausbau A8 (Probe): Fundsachen, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A8 (Probe): Fundsachen“. Zettel „Fundsachen“ links (Platzhalter); Kästchen: Tonne grau, Container blau, Sperrmüll braun, durchwühlt flach. '
    _A8F = 'Keine Handgriffe (kein Treten, nichts fällt heraus), keine offen liegenden Funde, keine Verstecke, keine Waffen oder Rauschmittel in Sachen, keine Namen der Stücke (Flohmarkt: Sprungpunkte „Test: A8b – …“); Leute reagieren nicht aufs Wühlen.'
    _l = _a2_laden('troedel', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a8.append(dict(n='Test: A8 – Tonnen durchwühlen und beim Trödler verkaufen', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_A8S + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Trödel, werktags ' + _a2_auf(_l) + '). „Zum nächsten vollen Ding“ springt an die nächste nicht durchwühlte Tonne (an jeder Haustür eine); „Durchwühlen“: meist nichts, manchmal ein Stück [Kram] (Wert nach Schicht des Hauses), selten ein Tonträger oder 0,50–5 DM Kleingeld; Plätze mit vielen Bewohnern haben mehr. Danach ist die Tonne 24 Spielstunden leer. Mit Stücken in der Tasche (höchstens 8) zurück und „Alles verkaufen“: ein Drittel des Werts, bar. Sperrmüll steht nur am Termin des Viertels (vom Vorabend 16 Uhr bis zur Abfuhr um 9 Uhr): „Zum nächsten Sperrmüll-Abend vorspulen“, dann „Zum nächsten Sperrmüll“ – dort stecken 1–3 Stück. Im Plattenbau ein Müllplatz je Block.', fehlt=_A8F))
    _c = sorted([c for c in D['k3fd']['container'] if c['laden_art'] == 'lager'], key=lambda c: c['id'])
    if _c:
        _c = _c[0]
        _cv = _c.get('vor') or [_c['x'] + 1.0, _c['y']]   # MH-H H1d: Standpunkt vor dem Container (er steht jetzt an der Wand)
        _a8.append(dict(n='Test: A8 – Container am Lager', x=round(_cv[0], 1), z=round(_cv[1], 1), blick=round(math.atan2(_c['x'] - _cv[0], -(_c['y'] - _cv[1])), 3), fest=1, neu=1, k='Neu zum Testen', soll=_A8S + 'Hier: der Container am Lager ' + _c['laden'] + ' (blaues Kästchen, 1 m vor dir). „Durchwühlen“: Container haben öfter Kram (12 %) und Kleingeld (4 %) als eine Tonne mit 20 Bewohnern; 24 Spielstunden leer („24 Spielstunden vorspulen“, dann wieder durchwühlen).', fehlt=_A8F))
    # Paket A8b (Auftrag 2026-11-29-0158-ausbau-a): Flohmarkt im Hof am Speicher (Text nach dem Kern src/k3/flohmarkt.js, F80)
    KERN += '\n' + open('src/k3/flohmarkt.js').read()
    D['k3fm'] = json.load(open('art/karte3/flohmarkt-daten.json'))
    _a8b = []
    _A8bS = 'Ausbau A8b (Probe): Flohmarkt, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A8b (Probe): Flohmarkt“. Zettel „Flohmarkt“ links (Platzhalter); Stände als braune Kästchen, dein Platz grau (offen: grün). Der Markt ist im Hof um den Speicher (Platzhalter-Körper) an der Kaistraße: Samstag und Sonntag 8–16 Uhr 24 Stände, werktags 10–18 Uhr vier. '
    _A8bF = 'Kein Versteigern, keine Dinge mit Wirkung, keine sichtbaren Besucher (sie sind nur gezählt), kein Ankauf durch Händler (das macht der Trödler), keine Namen, keine Sprüche beim Feilschen; Leute reagieren nicht.'
    _s = D['k3fm']['staende'][3]
    _a8b.append(dict(n='Test: A8b – Flohmarkt: am Stand feilschen', x=_s['x'], z=round(_s['y'] + 1.5, 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_A8bS + 'Hier: Stand ' + _s['id'] + ' (Südseite an der Kaistraße, 1,5 m vor dir). Ist gerade kein Markt, erst „Zum nächsten Samstag, 9 Uhr, vorspulen“. Jeder Händler hat je Tag 3–6 Stücke ([Kram], Tonträger), Anfangspreis = Wert (wie im Trödel-Laden). Er hat eine verdeckte Untergrenze von 0,7 bis 0,9 × Wert: ein Gebot ab da nimmt er an. „Bieten: ein Drittel des Preises“ lehnt er ohne Entgegenkommen ab (Gebot unter der Hälfte); „Bieten: drei Viertel des Preises“ nimmt er an oder sagt einen neuen Preis an (Mitte aus Preis und Gebot, nie unter der Untergrenze). Die dritte Ablehnung verärgert ihn: heute kein Handel mehr. Preise und Gebote in 50 Pf, bezahlt wird nur mit sauberem Bargeld. „Billigstes Stück hier kaufen“ zahlt den angesagten Preis; Tonträger zählen in die Sammlung des Funds (A8).', fehlt=_A8bF))
    _e = D['k3fm']['eigen']
    _a8b.append(dict(n='Test: A8b – Flohmarkt: eigener Stand', x=round(_e['x'] + 1.5, 1), z=_e['y'], blick=round(math.atan2(-1.5, 0), 3), fest=1, neu=1, k='Neu zum Testen', soll=_A8bS + 'Hier: dein Platz (Mitte der Westseite, 1,5 m vor dir). Erst Ware in die Tasche (durchwühlen, am Stand kaufen oder „Tasche mit 8 Stück [Kram] füllen (Entwickler, je 10 DM Wert)“), dann in den ersten 2 Marktstunden „Eigenen Stand aufmachen (Faktor 0,5)“: 20 DM Standgebühr je Markttag (nur sauberes Geld); angeboten wird die ganze Tasche zum Faktor × Wert (auf 50 Pf, mindestens 50 Pf). Besucher kaufen je Stück und Spielminute mit 3 % × (1 − Preis / 70 % des Werts) am Wochenende, werktags fünfmal seltener; ab 70 % des Werts kauft niemand (der Zettel zeigt, wie viele Stücke zu teuer sind). „1 Spielstunde vorspulen (Flohmarkt)“ zeigt die Verkäufe. Der Stand schließt am Marktende, über 10 m weg, im Wagen, im Gewahrsam, drinnen oder mit leerer Tasche.', fehlt=_A8bF))
    # Paket A9 (Auftrag 2026-11-29-0450-ausbau-a): Telefon-Aufträge – klingelnde Zellen, Kurier, Fahrdienst (Text nach dem Kern src/k3/telefon.js, F80)
    KERN += '\n' + open('src/k3/telefon.js').read()
    D['k3tf'] = json.load(open('art/karte3/telefon-daten.json'))
    _a9 = []
    _A9S = ('Ausbau A9 (Probe): Telefon-Aufträge, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A9 (Probe): Telefon-Aufträge“. Zettel „Telefon-Auftrag“ links (Platzhalter). '
            'Je Viertel klingelt eine Telefonzelle (gelbe Säule über der grauen); alle 6 Spielstunden (12 echte Minuten) wird neu gelost (manchmal bleibt es dieselbe). Solange ein Auftrag läuft, klingelt keine; nach einem angenommenen Auftrag klingelt im selben Zeitfenster keine mehr. '
            'Zu Fuß bis 3 m „Abnehmen“ (Angebot des [Auftraggebers]: Art, Lohn, Frist), dann „Annehmen“ – das Angebot verfällt, wenn du weggehst oder das Zeitfenster wechselt. Nicht im Auto, nicht als Fahrgast, nicht ab Fahndung Stufe 2. '
            'Stufe nach Ruf (0 ab 0, 1 ab 12, 2 ab 35): mehr Lohn, knappere Frist. Lohn bei Erfolg Schwarzgeld bar (Kurier 500 / 750 / 1 000 DM, Fahrdienst 300 / 450 / 600 DM je Stufe) und Ruf +3; Scheitern kostet nichts. '
            'Abholen in 5 echten Minuten (rotes Kästchen; beim Fahrdienst auch, Auto holen eingeschlossen), danach die Frist bis zum Ziel (grünes Kästchen); eine Festnahme beendet den Auftrag. „Zum nächsten Zeitfenster vorspulen“ geht nur ohne laufenden Auftrag. ')
    _A9F = 'Nur Kurier und Fahrdienst: Arten mit Kampf, Crews, Autos klauen, Rennen oder Sprühen fehlen (andere Spuren); kein Gespräch, keine Sprüche, kein Wegweiser im Motor; Leute und Polizei reagieren nicht auf Übergaben.'
    _om = next((o for o in D['orte'] if o['n'] == 'Test: Polizei – Telefonzelle am Markt'), None)
    if _om:
        _a9.append(dict(n='Test: A9 – Telefon-Auftrag: Kurier', x=_om['x'], z=_om['z'], blick=_om.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_A9S + 'Hier: 8 m neben der Telefonzelle am Markt (klingelt nur, wenn sie im Zeitfenster dran ist). „Zur nächsten klingelnden Zelle (Kurier)“ springt an eine Zelle mit Kurier-Angebot; „Abnehmen“, „Annehmen“; zur Haustür mit dem roten Kästchen gehen (zu Fuß bis 2 m: Paket abgeholt), dann in der Frist (Netzweg ÷ 3,5 m/s + 24 s bei Stufe 0 – rennen reicht, gehen nicht) zur Haustür mit dem grünen Kästchen. „Zum Ziel des Auftrags springen (Entwickler)“ kürzt den Weg ab. Probe: Auto nehmen und an der Abholung im Auto halten – nichts passiert, erst zu Fuß.', fehlt=_A9F))
        _a9.append(dict(n='Test: A9 – Telefon-Auftrag: Fahrdienst', x=_om['x'], z=_om['z'], blick=_om.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_A9S + 'Hier: 8 m neben der Telefonzelle am Markt. „Zur nächsten klingelnden Zelle (Fahrdienst)“, „Abnehmen“, „Annehmen“; ein Auto nehmen (oder „Auto hierher und einsteigen“) und zum roten Kästchen am Bordstein fahren: bis 8 m anhalten (unter 1 m/s) – der [Fahrgast] steigt ein. In der Frist (Fahrzeit ohne Verkehr ÷ 0,5 + 20 s bei Stufe 0) zum grünen Kästchen und dort bis 8 m anhalten. Steigst du vorher aus oder wechselst das Auto, ist der Fahrgast weg.', fehlt=_A9F))
    # Paket A10a (Auftrag 2026-11-29-0602-ausbau-a): Rauchen, Entzug, Nüchternheit (Text nach dem Kern src/k3/sucht.js, F80)
    KERN += '\n' + open('src/k3/sucht.js').read()
    _a10 = []
    _l = _a2_laden('kiosk', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a10.append(dict(n='Test: A10 – Rauchen: Kippen am Kiosk, Entzug, Nüchternheit', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A10 (Probe): Rauchen, Entzug, Nüchternheit, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A10 (Probe): Rauchen“. Zettel „Rauchen“ unten (Platzhalter). Du bist [Raucher]: zum Start vor 1 Spielstunde geraucht, 5 Kippen dabei. Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk, werktags ' + _a2_auf(_l) + '). „Kippen kaufen (Laden hier)“: eine Schachtel (19) zum Preis des Ladens (5 DM, bei leerem Lager bis 30 % mehr; ausverkauft geht nichts), höchstens 40 dabei; nur zu Fuß draußen, nicht im eigenen Laden (auch Späti und Tankstelle; nachts ist oft alles zu). „Eine rauchen“: 5 Spielminuten, auch drinnen und im eigenen Auto, nicht als Fahrgast, nicht im Gewahrsam. Ohne Kippe ab 2 Spielstunden Verlangen, ab 4 Entzug 1, ab 8 Entzug 2 („4 Spielstunden vorspulen“). Nach 24 Stunden ohne Kippe beginnt die [Entwöhnung] (bis 3 Tage nach der letzten Kippe Entzug 2, bis 10 Tage Entzug 1, dann Verlangen), nach 21 Spieltagen bist du [Nichtraucher] („21 Spieltage vorspulen (Entwickler)“). In der Entwöhnung ist jede Kippe ein Rückfall; als Nichtraucher erst die 3. Kippe in 7 Tagen. Der Zettel zeigt Ruhe und Puste als Zahl – sie wirken noch nirgends.', fehlt='Kein Drehen, kein Rauch-Angriff, keine Kippe im Bild der Ego-Sicht, keine Verwahrlosung der Hände, keine Ware nehmen (A10b), keine Wirkung auf Rennen oder Zielen, keine Zigarettenautomaten an der Straße; Leute reagieren nicht.'))
    # Paket A10b (Auftrag 2026-11-29-0759-ausbau-a): Ware nehmen – Rausch, Absturz, Gewöhnung, ganz nüchtern (Text nach dem Kern src/k3/rausch.js, F80)
    KERN += '\n' + open('src/k3/rausch.js').read()
    _a10b = []
    if _hh:
        _l = _hh[0]; _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a10b.append(dict(n='Test: A10b – Ware nehmen: Rausch, Absturz, Gewöhnung', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A10b (Probe): Ware nehmen, nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A10b (Probe): Ware nehmen“. Zettel „Ware nehmen“ unten (Platzhalter). Hier: Hehler ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['art'] + ') – Ware kaufen über „Ausbau A6 (Probe): Ware“ oder „Je Sorte 1 Stück in die Tasche (Entwickler)“. „Sorte wechseln“ (A6), dann „Ein Stück nehmen“: ein Stück aus der Tasche, zu Fuß, drinnen oder als Fahrgast, nicht am Steuer, nicht im Gewahrsam. Danach Rausch, dann Absturz – je Sorte eigene Dauer (17,5 bis 75 Spielminuten Rausch, bis 45 Absturz; [Ware 6] ohne Absturz) und Wirkung als Zahl (Tempo, Puste, Schlag, Schaden, Heilung, Ruhe). Nachlegen derselben Sorte beginnt den Rausch neu, ihr Absturz entfällt. [Ware 1] und [Ware 7] machen abhängig: 3 Stück mit je mindestens 20 Spielstunden Abstand innerhalb von 7 Tagen („1 Spieltag vorspulen (Ware nehmen)“). Ohne ein neues Stück dann bei [Ware 7] Verlangen nach 6 Spielstunden, Entzug von 12 Stunden bis zum 7. Tag, bei [Ware 1] Verlangen nach 12 Stunden (kein Entzug); frei nach 21 Tagen. Ganz nüchtern ist, wer [Nichtraucher] ist und 21 Tage keine Ware nahm – nur dann gilt der Vorteil der Puste (1,15). Die Zahlen wirken noch nirgends.', fehlt='Keine Bildwirkung (Farbe, Zittern), keine Hände in der Ego-Sicht, kein Drehen, keine Überdosis, keine Verwahrlosung; Leute und Polizei reagieren nicht aufs Nehmen; Namen der Sorten sind Platzhalter.'))
    # Paket A7a (Lauf 18, Auftrag 2026-11-30-0108-ausbau-a): Kurier vom Kiosk – 6 Päckchen an Haustüren (Text nach dem Kern src/k3/kurier.js, F80); Haustüren der Wohnhäuser wie kurier.js tueren_aus
    KERN += '\n' + open('src/k3/kurier.js').read()
    D['k3ku'] = dict(tueren=[[h['id'], round(_GP[_GT[h['id']]][0], 2), round(_GP[_GT[h['id']]][1], 2)] for h in D['k3w']['haeuser'] if h.get('b', 0) > 0 and h['id'] in _GT])
    _a7 = []
    _l = _a2_laden('kiosk', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a7.append(dict(n='Test: A7a – Kurier vom Kiosk: 6 Päckchen an Haustüren', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A7a (Probe, Lauf 18–19): Kurier vom Kiosk, nach Vorschlag entschieden (30.11., kippbar). Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk). Entwickler-Menü (H) → „Ausbau A7a (Probe): Kurier vom Kiosk“ → „Kurier-Runde annehmen (Kiosk hier)“ (offen, nicht gesucht, keine andere Tätigkeit): 6 Päckchen an 6 Haustüren, der Reihe nach (jedes nächste 35–110 m vom vorigen); das nächste Ziel ist ein grüner Kasten, die übrigen kleine blasse. Je Päckchen eine Frist (Weg × 1,32 ÷ 3,5 m/s zu Fuß bzw. ÷ 6,0 m/s im Auto + 24 echte Sekunden, im Zettel „noch … echte s“); zu Fuß bis 2 m an die Tür oder im Auto bis 8 m anhalten (langsamer als 1 m/s). Lohn sauber: 12, 14, 16, 18, 20, 22 DM (zusammen 102 DM), schnell bis +50 % (nach dem Rest der Frist) – aus dem Topf der Bewohner über die Kasse des Kiosks. Eine andere Tätigkeit (Schicht, Tagelohn, Musik, Telefon-Auftrag, eigener Stand, Überfall) beendet die Runde. Zu spät: die übrigen Päckchen gehen zurück. Höchstens 3 Runden je Spieltag. „Zum nächsten Kurier-Ziel springen (Entwickler)“ stellt dich 1 m vor die Tür.', fehlt='Kein Taxi fahren, kein Lieferfahrer, kein Bus und keine Bahn (Verkehr von Spur B, Zusammenführen); kein Fahrrad, kein Ruf (Wahl E5); Namen, Sätze, Aussehen sind Platzhalter.'))
    # Paket A11a (Auftrag 2026-11-29-0943-ausbau-a): Speichern und Laden – Spieler und Besitz (Text nach dem Kern src/k3/spielstand.js, F80)
    KERN += '\n' + open('src/k3/spielstand.js').read()
    _a11 = []
    if _w:
        _a11.append(dict(n='Test: A11 – Speichern in der eigenen Wohnung, Laden', x=round(_ux + 2, 1), z=round(_uy, 1), blick=round(math.atan2(0, -2), 3), fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A11 (Probe): Speichern und Laden (Teil a: Spieler und Besitz), nach Vorschlag entschieden (kippbar). Entwickler-Menü (H) → „Ausbau A11 (Probe): Speichern und Laden“. Zettel „Spielstand“ (Platzhalter). Hier: 2 m vor der Haustür der Wohnung ' + _w['id'] + ' (' + _w['viertel'] + '). Erst die Wohnung kaufen („Ausbau A5 (Probe): Immobilien“ → „2 Mio. DM sauber aufs Konto (Entwickler)“, „Wohnung kaufen“). „Speichern (eigene Wohnung)“: nur bis 5 m an der Haustür oder drinnen, zu Fuß, nicht gesucht, nicht im Gewahrsam, und nur wenn nichts läuft (Schicht, Tagelohn, Musik, Telefon-Auftrag, eigener Flohmarkt-Stand, Ladenüberfall); danach ist es 6 Spielstunden später. Gespeichert werden Geld des Spielers (bar, Konto, Verstecke, Fächer; Tagesgrenzen an Automat und Schalter, Rückstand der Kontoführung), eigene Wohnungen, Mietshäuser, Betriebe, Schutzgeld, Labore, Ruf, Ware, Fundsachen, Flaschenbeutel und Gitarre, die Anstellung mit Sperren und Monatsdeckel, Tagelohn und Musik von heute, Telefon-Pause, Flohmarkt-Gebühr, Kleidung, Rauchen und Ware nehmen. Ein von Hand geänderter Spielstand wird abgelehnt (Siegel). „Laden (Seite neu)“ lädt die Seite neu und schreibt den Spielstand in die frische Stadt (gleiche Saat); seit Teil b (Lauf 15) kommt die Stadt mit: Geld aller Kassen und Haushalte, Lager und Pleiten der Läden, Betriebe, offene Lieferungen, Gerücht je Viertel, Erinnerung fester Personen, durchwühlte Tonnen, liegende Flaschen, Händler des Flohmarkts von heute. Der Spielstand liegt im Speicher des Browsers dieser Datei.', fehlt='Nicht gespeichert: beförderte Namenlose (werden wieder Namenlose), Läufer, Autos, Busse, Meldungen der Polizei; keine Autos und Garagen, keine Waffen, nur ein Speicherplatz, keine Speicherseite im Bild. Beim Laden beginnen neu: die Fahndung, Namenlose beim Ticken und alles, was beim Speichern beendet sein muss.'))
    # Paket A11b (Auftrag 2026-11-29-1248-ausbau-a): Speichern – Stadt-Zahlen (Text nach dem Kern src/k3/spielstand.js Fassung 3, F80)
    _l = _a2_laden('kiosk', False)
    if _l:
        _x, _y, _b = _vor_tuer(dict(haus=_LH[_l['id']]))
        _a11.append(dict(n='Test: A11b – Stadt speichern: Pleite bleibt nach dem Laden', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll='Ausbau A11 (Probe): Speichern und Laden, Teil b: Stadt-Zahlen, nach Vorschlag entschieden (kippbar). Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', Kiosk). Entwickler-Menü (H) → Betriebe: „Pleite erzwingen“ für den Laden vor dir; dann „Ausbau A11 (Probe): Speichern und Laden“ → „Speichern (Entwickler, ohne Wohnung)“ (6 Spielstunden später) und „Laden (Seite neu)“. Nach dem Laden ist der Laden weiter leer (Leerstand läuft weiter, Neueröffnung nach der Pause wie ohne Speichern), seine Angestellten ohne Stelle, die Kassen und Haushalte der Stadt haben dasselbe Geld wie beim Speichern. Zettel „Spielstand“: Läden leer, Kassen zusammen.', fehlt='Beförderte Namenlose, Läufer, Autos, Lieferwagen im Bild und Meldungen der Polizei kommen nicht mit; nach dem Laden geht die Stadt mit neuem Zufall weiter (Leute, Verkehr).'))

    D['orte'][1:1] = _a7 + _a11 + _a10b + _a10 + _a9 + _a8b + _a8 + _a6b + _a6 + _a5 + _a4 + _a3 + _an
# AUSBAU-A Ende
_ges_merke('A')   # AUSBAU-GESAMT
# AUSBAU-B Anfang (Spur B „Verkehr und Autos“, Ausbau-Läufe 27.–28.11.2026, Auftrag 2026-11-27-1655-ausbau-b): Sprungpunkte der Spur.
# Nur mit AUSBAU_B=1 (Probe dist/der-block-karte3-probe-b.html) – ohne den Schalter bleiben Hauptspieldatei und Gamedesign-Probe, wie sie sind.
if os.environ.get('AUSBAU_B') == '1' and 'k3v' in D:
    for _o in D['orte']:                                               # „Neu zum Testen“ zeigt in dieser Probe nur die Punkte der Spur B
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Getestet (Gamedesign 25.–27.11.)'; _o['neu'] = 0
    _ab = []
    # B1a: Blase und Regel 18 fragen die Sicht am ganzen Wagen. Stelle: der Ampel-Übergang am Bahnhof (Punkt auf dem Gehweg, viel Verkehr, lange Sichtlinien)
    _ob = next(o for o in D['orte'] if o['n'] == 'Test: Fußgänger – Ampel-Übergang')
    _ab.append(dict(n='Test: Verkehr B – Autos erscheinen ganz außer Sicht (behoben)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll='Verkehr, Spur B, Paket B1a (behoben): Die Stadt erzeugt und entfernt Autos der Blase nur, wenn der ganze Wagen (der Umriss seines Kastens) außer Sicht ist; '
             'vorher galt das nur für die Nase – gemessen erschienen dadurch rund 5 Autos je Stunde mit Mitte oder Heck im Blick, rund 3 verschwanden so (38 Läufe zu 10 Minuten: 30 und 19; jetzt 0 und 0). '
             'Auch wer ausparkt, entsteht nur, wenn er und der geparkte Wagen am Bordstein außer Sicht sind. '
             'Hier: am Übergang stehen bleiben, Schulter- oder Ego-Sicht, geradeaus die Straße hinunter schauen. Worauf achten: bis rund 240 m taucht in der Mitte des Bilds kein Auto auf und keines verschwindet – '
             'der alte Fehler war vor allem dort zu sehen, am Ende der Sichtweite geradeaus (die Seitenränder des Bilds liegen innerhalb des Blickkegels von ±60°, dort entsteht ohnehin nichts). '
             'Danach ein Stück die Straße hinuntergehen und dasselbe prüfen.',
        fehlt='Gemessen ist der Blickkegel, mit dem der Motor rechnet (60 m rundum, ±60° bis 240 m), nicht der Bildschirm: der Motor zeichnet Autos bis 700 m – geradeaus weiter als 260 m '
              'verschwinden Autos weiterhin mitten im Bild (Sache des Motors, offene Frage). Häuser verdecken für diese Regel nichts. Draufsicht: der Blick ist ein Kreis von max(70 m, Kamerahöhe × 1,1). '
              'Ruf-Taxi und Lieferwagen setzen ihre Wagen über ihre eigenen Kerne in den Verkehr (Stand im Kurzstand der Spur B).'))
    # B1b–B1d (Lauf 4, 28.11.2026, Auftrag 2026-11-28-1335-ausbau-b): Stellen aus den Daten selbst – ändert sich Karte oder Linie, fehlt der Punkt, und der Ladetest wird rot
    _N3 = D['k3v']['netz']; _KN3 = {k['id']: k for k in _N3['knoten']}
    def _bogen_blick(_b, _ab_m=14.0):
        # Spieler 14 m vor der Mitte des Bogens, auf der Seite weg von der Mitte des Knotens, Blick auf den Bogen
        _pp = [q for x in _N3['boegen'] if x['knoten'] == _b['knoten'] for q in x['p']]; _cx = sum(q[0] for q in _pp) / len(_pp); _cy = sum(q[1] for q in _pp) / len(_pp)
        _m = _b['p'][len(_b['p']) // 2]; _dx, _dy = _m[0] - _cx, _m[1] - _cy; _ln = math.hypot(_dx, _dy) or 1
        _x, _y = _m[0] + _dx / _ln * _ab_m, _m[1] + _dy / _ln * _ab_m
        return round(_x, 1), round(_y, 1), round(math.atan2(_m[1] - _y, _m[0] - _x), 3)
    _wege = lambda _li: {b for w in _li.get('wege', []) for b in w}
    _L1 = next((l for l in D.get('k3oe', {}).get('linien', []) if l['name'].startswith('Linie 1')), None)
    _b1b = next((_N3['boegen'][b] for w in (_L1 or {}).get('wege', []) for b in w if _N3['boegen'][b]['art'] == 'links' and _KN3[_N3['boegen'][b]['knoten']]['regel'] == 'ampel' and _N3['boegen'][b].get('feinde')), None)
    if _b1b:
        _x, _y, _bl = _bogen_blick(_b1b)
        _ab.append(dict(n='Test: Verkehr B – Bus biegt ab, Gegenverkehr wartet aufs Heck (behoben)', x=_x, z=_y, blick=_bl, fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Paket B1b (behoben): Das Heck eines langen Wagens (Bus 12 m, Lkw 7,5 m) liegt nach dem Abbiegen auf dem Weg, den er gefahren ist – vorher lag es gerade nach hinten, '
                 'bis 15,6 m daneben, quer über der Kreuzung. Wer kreuzt oder hinterherfährt, wartet, bis auch das Heck aus seinem Weg ist (vorher sah die Freigabe nur Wagen, die mit der Nase im Bogen waren: '
                 'gemessen 12 Zusammenstöße in gebauten Szenen, dazu 347 nicht gezählte; jetzt 0 in 3 802). '
                 'Hier: Ampelkreuzung, an der Linie 1 links abbiegt (Bogen %d, Knoten %d). Stehen bleiben und auf den Bus warten (alle 2 echten Minuten). Worauf achten: Der Bus schwenkt mit dem Heck auf seiner Bahn, '
                 'nicht quer; kein Auto fährt in das Heck, solange es noch im Weg steht; der Wagen hinter dem Bus fährt erst nach.' % (_b1b['id'], _b1b['knoten']),
            fehlt='Die Wagen bleiben starre Kästen (Sehne vom Heck zur Nase): im engen Bogen schneidet die Mitte des Busses die Kurve etwas. Nicht geprüft auf deinem Rechner: ob das Bild des Busses dem Kasten folgt (Motor).'))
    _L2 = next((l for l in D.get('k3oe', {}).get('linien', []) if l['name'].startswith('Linie 2')), None)
    _b1c = _N3['boegen'][221] if len(_N3['boegen']) > 221 and _L2 and 221 in _wege(_L2) and _N3['boegen'][221]['art'] == 'links' and _KN3[_N3['boegen'][221]['knoten']]['regel'] == 'ampel' else None
    if _b1c:
        _x, _y, _bl = _bogen_blick(_b1c)
        _ab.append(dict(n='Test: Verkehr B – Bus an der Ampel neben dem Nachbarbogen (behoben)', x=_x, z=_y, blick=_bl, fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Paket B1c (behoben): Lange Wagen sperrten sich an Ampeln mit Wagen im Nachbarbogen, die sie nie berühren konnten (Freigabe pauschal bei weniger als 3,6 m Abstand der Linien). '
                 'Gemessen in der Prüfung ÖPNV (O9 rot): der Bus der Linie 2 hatte hier 40 s Wartezeit beisammen (Schlange und Rot), dann hielt ihn ein Rechtsabbieger im Nachbarbogen auf, der ihn nie berühren kann, '
                 'bis ihn nach 45 s die Regel „letzter Ausweg“ aus dem Spiel nahm. Jetzt sperrt nur, wer sich mit seinem Kasten auf seinem Weg wirklich mit dem anderen berührt – an diesem Bogen keiner. '
                 'Hier: Ampel-Einmündung (Knoten %d), Linie 2 biegt links ab (Bogen %d). Auf den Bus warten (alle 2 echten Minuten). Worauf achten: Der Bus fährt bei Grün los, auch wenn daneben Autos rechts abbiegen, '
                 'und kein Auto streift ihn. Den Fall „berührt sich wirklich“ zeigt der nächste Punkt.' % (_b1c['knoten'], _b1c['id']),
            fehlt='Gerechnet wird mit Schritten von 0,5 m und 12 cm Zugabe; ob der gezeichnete Bus einem Rechtsabbieger sichtbar nahe kommt, zeigt nur dein Rechner.'))
    # B1e (Lauf 5, Auftrag 2026-11-28-1619-ausbau-b; Befund 17): eine Stelle, an der sich Bus und Rechtsabbieger wirklich berühren können (konflikt13 am Spielnetz, 28.11.: 5 solche Paare
    # auf den Buslinien) – Linie 1, Linksbogen 198 neben dem Rechtsbogen 193 an Knoten 29. Der Ladetest prüft, dass der Kern dort wirklich einen Konflikt rechnet.
    _b1c2 = _N3['boegen'][198] if len(_N3['boegen']) > 198 and _L1 and 198 in _wege(_L1) and _N3['boegen'][198]['art'] == 'links' else None
    if _b1c2:
        _x, _y, _bl = _bogen_blick(_b1c2)
        _ab.append(dict(n='Test: Verkehr B – Bus und Rechtsabbieger nebeneinander, wer länger wartet, fährt (behoben)', x=_x, z=_y, blick=_bl, fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Paket B1c (behoben): An diesem Knoten (%d, rechts vor links) berührt der Bus der Linie 1 beim Linksabbiegen (Bogen %d) mit seinem Kasten einen Wagen, der daneben rechts abbiegt (Bogen %d). '
                 'Dann darf nur einer von beiden in die Kreuzung, und es fährt, wer länger wartet: der Bus verhungert nicht hinter einem Strom von Rechtsabbiegern (in gebauten Szenen an solchen Paaren kamen vorher bis 7 Wagen vor ihm, '
                 'jetzt in 53 Szenen keiner; Prüfung V12). Hier: auf den Bus warten (alle 2 echten Minuten). Worauf achten: Kommen Rechtsabbieger und Bus zugleich, fährt einer nach dem anderen, '
                 'nie beide nebeneinander durch den engen Teil; der Bus wartet höchstens auf die ersten ein, zwei Wagen.' % (_b1c2['knoten'], _b1c2['id'], 193),
            fehlt='Ob gerade Rechtsabbieger kommen, wenn der Bus da ist, hängt vom Verkehr ab; es kann mehrere Busse dauern.'))
    # B1f (Lauf 10, 29.11.2026, Auftrag 2026-11-29-0918-ausbau-b, Bauzettel docs/plan/bauzettel-nebenspur-ab.md): der Knick des Wallrings (Richtung 101), an dem ein 12-m-Wagen der Blase
    # einen Wagen auf der Nachbarspur streifte (Ladetest B1 2-mal rot in 50 Läufen). Spieler 6 m neben der äußeren Spur am Knick, Blick auf den Knick; der Ladetest setzt dort ein Paar ein.
    _r101 = next((r for r in _N3['richtungen'] if r['id'] == 101 and len(r['spuren']) == 2), None)
    if _r101:
        _s0 = next(q for q in _r101['spuren'] if q['i'] == 0)['p'][1]; _s1 = next(q for q in _r101['spuren'] if q['i'] == 1)['p'][1]
        _dx, _dy = _s1[0] - _s0[0], _s1[1] - _s0[1]; _ln = math.hypot(_dx, _dy) or 1
        _x, _y = _s1[0] + _dx / _ln * 6.0, _s1[1] + _dy / _ln * 6.0
        _ab.append(dict(n='Test: Verkehr B – Sattelzug neben der Nachbarspur am Knick (Wallring, behoben)', x=round(_x, 1), z=round(_y, 1), blick=round(math.atan2(_s0[1] - _y, _s0[0] - _x), 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Befund aus dem Prüflauf (B1f, behoben): Am Knick einer Spur liegt der Kasten eines langen Wagens (Sattelzug 12 m, Bus, Lkw 7,5 m) als gerade Linie von Heck zu Nase innen über der Spur '
                 'und reicht in die Nachbarspur. Fuhr dort ein Auto daneben, berührten sich beide (Ladetest B1 in 50 Läufen 2-mal rot: 7 Zusammenstöße hier am Wallring). Jetzt gibt nach, wer mit der Nase hinten liegt: '
                 'er bremst so wenig, wie es reicht (bei 40 m Vorlauf höchstens 3,5 m/s²), und fällt hinter den langen Wagen zurück; steht der Hintere, wartet der Vordere. '
                 'Hier: am Knick des Wallrings stehen bleiben und auf lange Wagen warten (Sattelzüge kommen nur ab und zu). Worauf achten: kein Auto fährt am Knick neben einem langen Wagen, '
                 'das hintere Auto lässt sich zurückfallen, ohne hart zu bremsen; auf geraden Stücken fahren sie weiter nebeneinander.',
            fehlt='Die Gegenrichtung am Knick regelt B1g (eigener Sprungpunkt). '
                  'Ob das Bild des Sattelzugs dem Kasten folgt, zeigt nur dein Rechner (Motor).'))
    # AUSBAU-B Anfang (B1g, Lauf 11, 29.11.2026, Auftrag 2026-11-29-1522-ausbau-b, Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md): der Knick des Wallrings (Richtung 97 gegen 96),
    # an dem der Kasten eines langen Wagens über die Mitte in die Gegenrichtung ragt. Spieler 8 m neben der Gegenspur am Knick, Blick auf den Knick; der Ladetest setzt dort Paare ein.
    _r97 = next((r for r in _N3['richtungen'] if r['id'] == 97), None); _r96 = next((r for r in _N3['richtungen'] if r['id'] == 96), None)
    if _r97 and _r96 and len(_r97['spuren'][0]['p']) == 3 and len(_r96['spuren'][0]['p']) == 3:
        _s0 = _r97['spuren'][0]['p'][1]; _s1 = _r96['spuren'][0]['p'][1]
        _dx, _dy = _s1[0] - _s0[0], _s1[1] - _s0[1]; _ln = math.hypot(_dx, _dy) or 1
        _x, _y = _s1[0] + _dx / _ln * 8.0, _s1[1] + _dy / _ln * 8.0
        _ab.append(dict(n='Test: Verkehr B – Sattelzug wartet am Knick auf den Gegenverkehr (Wallring, StVO § 6)', x=round(_x, 1), z=round(_y, 1), blick=round(math.atan2(_s0[1] - _y, _s0[0] - _x), 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Paket B1g (Antwort des Projektinhabers 29.11.: „Verkehr gibt nach“): Am Knick einer Spur liegt der Kasten eines langen Wagens (Sattelzug, Bus, Lkw) als gerade Linie von Heck zu Nase '
                 'innen über der Spur; in einer Linkskurve reicht er über die Mitte in die Gegenrichtung (an 93 Spurpaaren der Stadt, auf Haupt- und Sammelstraßen an 25). Jetzt wartet der lange Wagen 1 m vor dem Knick, '
                 'solange Gegenverkehr dort ist oder kommt (StVO § 6: „muß entgegenkommende Fahrzeuge durchfahren lassen“); er bremst dafür höchstens etwa 2,5 m/s². Der Gegenverkehr fährt weiter wie sonst – '
                 'nur wenn der lange Wagen schon im Knick ist oder nicht mehr halten kann, wartet der Gegenverkehr. Nach 15–35 s Warten (Fahrstil) fährt der lange Wagen, wenn der Gegenverkehr dafür nur sanft bremsen muss. '
                 'Hier: am Knick des Wallrings stehen bleiben und auf lange Wagen warten. Worauf achten: kein langer Wagen schneidet im Knick ein entgegenkommendes Auto; er hält vor dem Knick, '
                 'nicht in der Kreuzung; der Gegenverkehr bremst nicht für ihn. Seit B1h (Lauf 13): ein Auto auf der Nachbarspur hält hinter der Nase des wartenden langen Wagens, nicht neben ihm '
                 '(beim Anfahren schwenkte der sonst in es); an den ersten und letzten 7,5 m einer Spur, also an der Kreuzung, wartet keiner mehr wegen der Gegenrichtung.',
            fehlt='Offen (Befund, im Kurzstand): im dichten Verkehr mit vielen langen Wagen kommt es beim Lösen nach langem Warten selten noch zu einer Berührung (Langlauf: etwa einmal in 20 Spielminuten). '
                  'Seit B1h (Lauf 13) im Langlauf der Prüfung 0 Berührungen; an der Kreuzung darf der lange Wagen auf den ersten und letzten 7,5 m über die Mitte ragen (Frage an den Projektinhaber). '
                  'Ob das Bild des Sattelzugs dem Kasten folgt, zeigt nur dein Rechner (Motor).'))
    # AUSBAU-B Ende
    # B1d: ein Platz am Knick, den der Kasten eines Lkw überstreicht (Parkverbot im Kern, 72 von 6 972 Plätzen) – der Ladetest prüft, dass der Kern ihn wirklich sperrt.
    # B1e (Befund 18): an einer Sammelstraße (dort fahren Lkw), vorher B6326 in einer Wohnstraße, ein Taxi-Platz
    _pk = next((p for p in _N3['parken'] if p['id'] == 'B416'), None)
    if _pk and _N3['richtungen'][_pk['richtung']]['kl'] == 'sammel':
        _x, _y = _pk['x'] - math.cos(_pk['a']) * 14, _pk['y'] - math.sin(_pk['a']) * 14
        _ab.append(dict(n='Test: Verkehr B – Parkverbot am Knick, Lkw streift nicht (behoben)', x=round(_x, 1), z=round(_y, 1), blick=round(_pk['a'], 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Verkehr, Spur B, Paket B1d (behoben): Ein Lkw (7,5 m) schwenkte an Knicken der Straße mit dem Kasten über geparkte Wagen am Bordstein (gemessen 46 von 6 972 Plätzen, Streifer in 76 von 582 Szenen). '
                 'Jetzt nimmt der Verkehr an jedem Platz, den ein Lkw-Kasten (7,5 m, überall) oder das längste Modell der Stadt (12 m, auf Haupt-, Sammel- und Schnellstraßen) überstreicht, keinen geparkten Wagen an (123 Plätze, 1,8 %%), kein Auto wählt dort ein Parkziel, und auch Taxi und Lieferwagen halten dort nicht. '
                 'Hier: Platz %s am Knick einer Sammelstraße (Richtung %d), 14 m vor dir. Worauf achten: Auf diesem Platz steht nie ein Wagen; die Plätze davor und danach werden belegt wie sonst.' % (_pk['id'], _pk['richtung']),
            fehlt='Lkw sind selten (Klasse „groß“, rund 3 % der Wagen der Blase, nur auf Haupt-, Sammel- und Schnellstraßen); einen vorbeifahren zu sehen, kann dauern. Gerechnet wird für 7,5 m überall und 12 m auf den großen Straßen; ein Bus außerhalb seiner Linie kann weitere Plätze berühren.'))
    # B2 Wagentypen (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b): Katalog als D.k3typ, Kern und Probe; Zuordnung der Zonen zu den Vierteln: Wahl W15 (wahlen-b.md) (B7, Lauf 9: dazu masse_kg für den Schaden)
    _kat = json.load(open('daten/fahrzeuge.json'))
    D['k3typ'] = dict(fahrzeuge=[{k: f[k] for k in ('id', 'name', 'klasse', 'fraktion', 'haeufigkeit', 'laenge_m', 'vmax_kmh', 'zonen', 'zeit', 'masse_kg')} for f in _kat['fahrzeuge']],
                      reise_kmh=_kat['reise_kmh'], besonders_anteil=_kat['besonders_anteil'],
                      zonen={'industrie': ['Stadthafen', 'Hafen West', 'Werk', 'Gewerbe am Güterbahnhof', 'Bahngelände'], 'hafen': ['Stadthafen', 'Hafen West'], 'werk': ['Werk'],
                             'bahnhof': ['Bahnhofsviertel'], 'meile': ['Hafenvorstadt mit der Meile'], 'platte': ['Platte West', 'Platte Ost']})
    KERN += '\n' + open('src/k3/wagentypen.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/wagentypen_probe.js').read()
    _WT = ('Verkehr, Spur B, Paket B2: Jedes Auto der Stadt (nicht Bus, Bahn, Ruf-Taxi und Lieferwagen – die führen eigene Kerne) ist jetzt ein Modell aus dem Katalog (55 Modelle, Namen sind Platzhalter) – '
           'nach Häufigkeit, nur in seinen Gegenden und zu seiner Tageszeit; Länge und Höchsttempo aus dem Katalog; Fahrstil nach Klasse: Chef-Wagen rund 15 % schneller als normale, gehobene 7 %, '
           'Arbeiter 4 % langsamer, besondere 9 %, Laster 12 %, arme 13 %. Lange Wagen (über 6 m) nur auf Haupt-, Sammel- und Schnellstraßen. '
           'Entwickler-Menü (H) → „Wagentypen (Probe)“ → „Modelle in der Nähe zeigen“: Zettel mit den Modellen bis 240 m. ')
    _WF = ('Der Motor zeichnet die Länge jedes Modells, Breite und Höhe aber weiter nach der Länge (über 6 m: 2,4 × 2,9 m, unter 2,5 m: 0,8 × 1,2 m, sonst 1,75 × 1,45 m) – ein Kastenwagen sieht flach aus (Motor, Frage). '
           'Farben je Modell und Bilder: später.')
    def _innen(P, x, y):
        c = False; j_ = len(P) - 1
        for i_ in range(len(P)):
            a, b = P[i_], P[j_]
            if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: c = not c
            j_ = i_
        return c
    _zon = D['k3typ']['zonen']; _kat_z = [f for f in D['k3typ']['fahrzeuge'] if f['haeufigkeit'] > 0 and not f['fraktion'] and f['klasse'] not in ('einsatz', 'crew') and f['id'] not in ('linienbus', 'gabelstapler')]
    def _modelle(zone, zeit):
        return [f for f in _kat_z if zone in f['zonen'] and (not f['zeit'] or f['zeit'] == zeit)]
    # Spuren, auf denen die Blase Wagen erzeugt (länger als 40 m, kein Kreisel), mit ihrer Mitte
    _bl = [(((_sp['p'][0][0] + _sp['p'][-1][0]) / 2, (_sp['p'][0][1] + _sp['p'][-1][1]) / 2)) for _r in _N3['richtungen'] if not _r['kreisel'] for _sp in _r['spuren'] if _sp['l'] > 40]
    _ab_wt = []
    for _vn, _zone, _uhr in (('Stadthafen', 'hafen', 'tag'), ('Hafenvorstadt mit der Meile', 'meile', 'nacht')):
        _v = next((v for v in D['k3v']['viertel'] if v['n'] == _vn), None)
        if not _v: continue
        _zv = [v for v in D['k3v']['viertel'] if v['n'] in _zon[_zone]]
        # Punkt: Mitte einer Haupt- oder Sammelstraße im Viertel, an der im Ring der Blase (110–230 m) die meisten Spuren der Zone liegen (Befunde 22, 24 des zweiten Prüfers B1e/B2)
        _best = None
        for _r in _N3['richtungen']:
            if _r['kl'] not in ('haupt', 'sammel'): continue
            _sp = _r['spuren'][0]['p']; _a, _c = _sp[0], _sp[-1]; _m = ((_a[0] + _c[0]) / 2, (_a[1] + _c[1]) / 2)
            if not _innen(_v['p'], _m[0], _m[1]): continue
            _n = sum(1 for q in _bl if 110 <= math.dist(q, _m) <= 230 and any(_innen(z['p'], q[0], q[1]) for z in _zv))
            if _best is None or _n > _best[0]: _best = (_n, _m, _a, _c)
        if not _best: continue
        _n, _m, _a, _c = _best; _dx, _dy = _c[0] - _a[0], _c[1] - _a[1]; _ln = math.hypot(_dx, _dy) or 1
        _mz = _modelle(_zone, _uhr); _nur = [f for f in _mz if f['zeit'] == _uhr]
        _was = ('Modelle, die nur in bestimmten Zonen fahren, darunter „%s“: %s' % (_zone, ', '.join('%s (%s m)' % (f['name'], str(f['laenge_m']).replace('.', ',')) for f in _mz))) + \
               (('; davon nur %s: %s' % ('tags' if _uhr == 'tag' else 'nachts', ', '.join(f['name'] for f in _nur))) if _nur else '') + \
               ('. Im Ring, in dem neue Wagen entstehen (110–230 m), liegen hier %d Spuren dieser Zone – die übrigen Wagen sind Modelle ohne Zone.' % _n)
        _ab_wt.append(dict(n='Test: Verkehr B – Wagentypen ' + ('Hafen (Tag)' if _uhr == 'tag' else 'Meile (Nacht)'), x=round(_m[0] - _dy / _ln * 9, 1), z=round(_m[1] + _dx / _ln * 9, 1), blick=round(math.atan2(_dy, _dx), 3), fest=1, neu=1, k='Neu zum Testen',
            soll=_WT + 'Hier: ' + _vn + '. ' + _was + (' Entwickler-Menü → „Wagentypen (Probe)“ → „Uhr auf 22:00 (Nacht)“, dann eine Minute warten.' if _uhr == 'nacht' else ' Entwickler-Menü → „Wagentypen (Probe)“ → „Uhr auf 12:00 (Tag)“, dann eine Minute warten.') +
                 ' Worauf achten: verschieden lange Wagen; Laster nur auf den großen Straßen; kein Wagen erscheint im Bild.',
            fehlt=_WF))
    # B3 Verkehrsdynamik (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-dynamik-ab.md): Knöpfe „Panne“ und „Einsatzwagen“ (dynamik_probe.js)
    GELD_PROBE += '\n;' + open('tools/karte3/dynamik_probe.js').read()
    _ab_dy = []
    _kanten = {}
    for _r in _N3['richtungen']: _kanten.setdefault(_r['kante'], []).append(_r['id'])
    # ein Halt auf einer Richtung mit einer Spur und Gegenrichtung, weit genug vor der Kreuzung (Regeln des Kerns: VB.linie_m 25 m, fertig 15 m vor der Kreuzung), Linie 2 zuerst
    _halt = None
    for _li in sorted(D.get('k3oe', {}).get('linien', []), key=lambda l: not l['name'].startswith('Linie 2')):
        for _h in _li['halte']:
            _r = _N3['richtungen'][_h['r']]
            if _h.get('ende') or len(_r['spuren']) != 1 or _r['einspurig'] or _r['kreisel'] or _r['tram'] or len(_kanten[_r['kante']]) != 2: continue
            _Ls = _r['spuren'][0]['l']
            if _Ls - _h['d'] >= 25 and _h['d'] + 4.4 + 3 <= _Ls - 15: _halt = (_li, _h, _r); break
        if _halt: break
    _DY = ('Verkehr, Spur B, Paket B3: Wer hinter einem stehenden Wagen wartet, der nicht in einer Schlange steht (Bus am Halt, Panne), fährt vorbei – über die zweite Spur seiner Richtung oder über die Gegenspur, '
           'wenn sie frei ist, höchstens 20 km/h (StVO § 20: „nur vorsichtig vorbeifahren“); nie in einer Schlange, an der Haltelinie oder bis 15 m vor der Kreuzung. Gemessen in gebauten Straßen, nicht an der Karte '
           '(art/karte3/ausbau-b/b3-test.txt, D1–D4). Entwickler-Menü (H) → „Verkehrsdynamik (Probe)“: „Panne: Auto vor dir hält 40 s“ und „Einsatzwagen: Auto hinter dir“ – vor einem Einsatzwagen fahren die Autos rechts ran, wenn rechts Platz ist (sonst fahren sie weiter, und er folgt), '
           'er fährt links vorbei und an der Kreuzung auch bei Rot, wenn frei (StVO § 38: „sofort freie Bahn zu schaffen“; D5, D6). Jedes Auto hat einen Fahrstil: vorsichtig, normal oder forsch (Abstand, Anfahren, Geduld; D7). ')
    _DF = ('Blaulicht und Horn zeichnet und spielt der Motor nicht (gesperrt): wo der Einsatzwagen ist, zeigt nur der Zettel. Polizeiwagen im Einsatz gibt es seit Paket B5 (Sprungpunkte „Test: Verkehr B – Streife …“, „… Polizei kommt zum Unfall …“); der Knopf hier macht ein beliebiges Auto zum Einsatzwagen. '
           'Beim Vorbeifahren über die Gegenspur liegt der Wagen um einen festen Versatz neben seiner Spur – in Kurven nicht genau auf der Gegenspur (Bauzettel, Grenzen).')
    if _halt:
        _li, _h, _r = _halt; _sp = _r['spuren'][0]['p']; _a, _c = _sp[0], _sp[-1]; _dx, _dy = _c[0] - _a[0], _c[1] - _a[1]; _ln = math.hypot(_dx, _dy) or 1
        _ab_dy.append(dict(n='Test: Verkehr B – Autos fahren am haltenden Bus vorbei', x=round(_h['sx'] - _dx / _ln * 25, 1), z=round(_h['sy'] - _dy / _ln * 25, 1), blick=round(math.atan2(_dy, _dx), 3), fest=1, neu=1, k='Neu zum Testen',
            soll=_DY + 'Hier: Halt %s der %s (%s), eine Spur je Richtung; du stehst 25 m davor auf dem Gehweg und schaust in Fahrtrichtung. Auf den Bus warten (alle 2 echten Minuten) oder mit „Panne“ ein Auto anhalten. '
                 'Worauf achten: Steht der Bus 3 s, schert wer dahinter wartet aus, wenn die Gegenspur frei ist, fährt langsam vorbei und schert vor dem Bus wieder ein; der Gegenverkehr fährt am haltenden Bus langsam; kommt Gegenverkehr, wartet er; '
                 'keiner fährt in einen Entgegenkommenden.' % (_h['id'], _li['name'].split(' (')[0], _h.get('strasse', '')),
            fehlt=_DF))
    _ab_dy.append(dict(n='Test: Verkehr B – Stau an der Ampel löst sich, Einsatzwagen', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_DY + 'Dazu (B3d): Bei Grün fahren die Wagen einer Schlange dicht nacheinander an (im Pulk) – vorher wartete jeder an der Linie, bis der vorige 11 m hinter der Kreuzung war '
             '(in einer gebauten Ampel 6 statt 4 Wagen in 20 s Grün, D8). Hier: am Ampel-Übergang am Bahnhof stehen bleiben und eine Grünphase ansehen; dann „Einsatzwagen: Auto hinter dir“ drücken. '
             'Worauf achten: die Schlange rollt zügig ab, keiner fährt in die Kreuzung, wenn dahinter kein Platz ist; vor dem Einsatzwagen fahren die Autos zur Seite, an der Kreuzung bekommt der Querverkehr keine neue Freigabe, solange er kommt.',
        fehlt=_DF + ' Ob gerade ein Auto hinter dir fährt, hängt vom Verkehr ab (der Knopf nimmt das nächste bis 120 m).'))
    # B4 Passanten reagieren auf Autos und Unfälle (Lauf 6, 28.11.2026, Auftrag 2026-11-28-2325-ausbau-b; Bauzettel docs/plan/bauzettel-verkehrsleute-ab.md): Kern verkehrsleute.js, Probe verkehrsleute_probe.js
    KERN += '\n' + open('src/k3/verkehrsleute.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/verkehrsleute_probe.js').read()
    _VS = ('Verkehr und Leute, Spur B, Paket B4: Passanten reagieren auf Autos und Unfälle. Anlässe: Autos hupen (stehen 6 s vor einem Läufer auf der Fahrbahn oder 4 s vor dir – nicht, wenn sie selbst an Rot warten –, '
           'oder sind ungeduldig hinter einem Stehenden: so lange, wie ihr Fahrstil erlaubt, ohne die Zeit an Rot), Sirene eines Einsatzwagens (wer auf der Fahrbahn ist, eilt weg), '
           'du fährst zu schnell an Leuten vorbei (über 1,2 × Tempo der Straße, abseits der Straße über 29 km/h), Beinahe-Unfall (dein Auto kommt einem Läufer bis 1 m nahe ab 18 km/h, oder einem Wagen bis 0,6 m bei mindestens 14 km/h Unterschied – der hupt dann), '
           'Zusammenstoß (ab 14 km/h Unterschied; darunter ein Rempler, auf den kaum einer achtet) und angefahren (ab 7 km/h, auch quer rutschend). Wer es sieht oder hört (wie bei den Leuten: Blickfeld, Wände, nachts weniger weit), reagiert nach seiner Art: '
           'schimpft, schaut, gafft, flieht, hilft (geht hin) oder ruft die Polizei (geht zur nächsten Telefonzelle und telefoniert dort); das Opfer liegt 20 s (Platzhalter). Wem gehupt wurde oder wer ausweichen musste, schimpft eher, je jähzorniger er ist. '
           'Zahlen: Wahlen W29–W33 (docs/plan/wahlen-b.md), gemessen in art/karte3/ausbau-b/b4-test.txt. Oberes Kästchen über dem Kopf: lila schimpft, grün hilft, weiß liegt, gelb schaut/gafft, blau ruft Polizei oder telefoniert, rot flieht; '
           'Zettel „Leute und Autos (Probe)“ links. Taste G im Auto: hupen. ')
    _VF = ('Ruft jemand die Polizei, kommt seit Paket B5 eine Streife (Sprungpunkt „Test: Verkehr B – Polizei kommt zum Unfall (Markt)“); Polizeiwagen im Einsatz fahren mit Blaulicht. Autos nehmen seit B7 Schaden (Sprungpunkt „Test: Verkehr B – Unfall und Schaden (Bahnhof)“), Fahrer steigen nicht aus, Verletzungen gibt es nicht (Spur C); Sätze und Töne sind Platzhalter. '
           'Die Kästchen zeichnet der Motor als Kästen (keine Figuren-Bewegung wie Fäusteschütteln).')
    _ab_vl = []
    _oa = next((o for o in D['orte'] if o['n'] == 'Test: Leute – Auto auf Leute zu'), None)
    if _oa:
        _ab_vl.append(dict(n='Test: Verkehr B – Leute reagieren auf dein Auto (Markt)', x=_oa['x'], z=_oa['z'], blick=_oa['blick'], auto=_oa['auto'], fest=1, neu=1, k='Neu zum Testen',
            soll=_VS + 'Hier: Straße am Markt, der Wagen steht vor dir (F einsteigen). Fahr langsam an Leuten vorbei, dann schneller als 54 km/h, dann knapp an jemandem vorbei (oder hup mit G). '
                 'Worauf achten: wer ausweicht, schimpft danach (lila) oder schaut; bei Raserei schauen die Leute; wen du triffst, der liegt (weiß), Umstehende gaffen, helfen (grün, gehen hin) oder rufen die Polizei (blau, gehen zur Telefonzelle).',
            fehlt=_VF))
    _om = next((o for o in D['orte'] if o['n'] == 'Test: Leute – Markt (Streit, Gefahr)'), None)
    if _om:
        _ab_vl.append(dict(n='Test: Verkehr B – Unfall am Markt (Knopf)', x=_om['x'], z=_om['z'], blick=_om['blick'], fest=1, neu=1, k='Neu zum Testen',
            soll=_VS + 'Hier: Markt. Entwickler-Menü (H) → „Leute und Autos (Probe)“ → „Zusammenstoß hier“ oder „Hupen hier“ (der Anlass liegt dort, wo du stehst). '
                 'Worauf achten: beim Zusammenstoß gaffen viele, einige gehen hin (helfen), einige gehen zur Telefonzelle (Polizei rufen), Ängstliche gehen weg; beim Hupen schauen nur wenige; wer hinter einer Wand ist, hört es nur halb so weit.',
            fehlt=_VF + ' Der Knopf meldet den Anlass nur (kein Auto dazu).'))
    _ab_vl.append(dict(n='Test: Verkehr B – Hupen an der Ampel (Bahnhof)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_VS + 'Hier: Ampel-Übergang am Bahnhof. Bleib auf der Fahrbahn stehen, wenn die Autos Grün haben: nach 4 s hupt der erste Wagen (dann alle 10 s). '
             'Worauf achten: an Rot hupt keiner, auch nicht im ersten Grün; die Wagen dahinter werden nach ihrem Fahrstil ungeduldig und hupen auch; Leute in der Nähe schauen kurz. Im Langlauf am Bahnhof um 8 Uhr (2,5 Minuten auf der Fahrbahn) hupten 6 Wagen 45-mal (art/karte3/ausbau-b/b4-test.txt, L8).',
        fehlt=_VF))
    # B5 Polizei als Autos im Verkehr (Lauf 7, 29.11.2026, Auftrag 2026-11-29-0112-ausbau-b; Bauzettel docs/plan/bauzettel-polizeiwagen-ab.md): Kern polizeiwagen.js, Probe polizeiwagen_probe.js
    KERN += '\n' + open('src/k3/polizeiwagen.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/polizeiwagen_probe.js').read()
    _PS = ('Polizei, Spur B, Paket B5: Die Streifen (und Sperren, SEK) von Polizei I sind in deiner Nähe Autos im Verkehr statt Marken auf der Fahrbahn: bis 245 m und außer Sicht bekommt eine Einheit ihren Wagen '
           '(4,8 m, Platz für den ganzen Wagen; ist keiner frei, wartet sie dort bis 60 s), ab 255 m und außer Sicht (auf einer Spur, nicht wartend an Rot) wird sie wieder zur Marke und fährt von der Stelle weiter. Der Wagen fährt ihren Weg wie jedes Auto: Ampeln, Vorfahrt, Vordermänner, '
           'auf Streife höchstens 29 km/h (wie die Einheit von Polizei I); im Einsatz nach dem Ausrücken (1 Spielminute) mit Blaulicht (1,2 × Tempo der Straße, höchstens 61 km/h): die Autos vor ihm fahren rechts ran, an der Kreuzung hat er Vorrang, bei Rot fährt er höchstens 30 km/h hinein, Leute auf der Fahrbahn eilen weg (B3, B4). '
           'Steht die Einheit (Zugriff am Ziel, Sperre, SEK), bremst ihr Wagen gleichmäßig und steht; erscheint sie stehend, steht ihr Wagen gleich. Ist ihre Einheit fort (Ende der Fahndung), bremst der Wagen, steht ohne Blaulicht und ist fort, sobald du wegsiehst. Erkennt dich eine Streife, fährt sie heran, die Beamten steigen aus (Polizei II); liegt das Ziel bis 30 m hinter dem Wagen, steigen sie gleich aus, sonst fährt er um den Block. '
           'Nach einem Unfall, zu dem jemand die Polizei ruft (B4), fährt die nach Fahrzeit nächste freie Streife nach dem Ausrücken mit Blaulicht hin und steht dort 20 Spielminuten (auch wenn derweil eine Fahndung endet). Gemessen: art/karte3/ausbau-b/b5-test.txt (P1–P15). '
           'Zettel „Polizeiwagen (Probe)“ rechts unten; Balken auf dem Dach (Platzhalter): dunkel = Streife, blau blinkend = Blaulicht. ')
    _PF = ('Aussehen (Lackierung, Blaulicht, Martinshorn) ist Platzhalter: der Motor zeichnet den Wagen wie jedes Auto (Farbe nach Nummer) und spielt kein Horn. Keine Verfolgungsjagd mit Rammen und Blockieren, '
           'keine Polizisten als Figuren, kein Abschleppwagen (B7: ein Wrack ist fort, wenn keiner hinsieht). Die Sperre steht als Wagen auf der Spur, nicht quer.')
    _ab_pw = []
    _ab_pw.append(dict(n='Test: Verkehr B – Streife im Verkehr (Bahnhof)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_PS + 'Hier: Ampel am Bahnhof. Entwickler-Menü (H) → „Polizeiwagen (Probe)“ → „Streife 180 m hinter dich“, dann umdrehen und warten. '
             'Worauf achten: der Wagen fährt mit dem Verkehr (hält an Rot, folgt dem Vordermann), kein Polizeiwagen taucht im Blick auf oder verschwindet dort; dreh dich weg und geh weiter – außer Sicht wird er wieder zur Marke.',
        fehlt=_PF))
    if _om:
        _ab_pw.append(dict(n='Test: Verkehr B – Polizei kommt zum Unfall (Markt)', x=_om['x'], z=_om['z'], blick=_om['blick'], fest=1, neu=1, k='Neu zum Testen',
            soll=_PS + 'Hier: Markt. „Polizeiwagen (Probe)“ → „Unfall hier melden“ (oder „Leute und Autos (Probe)“ → „Zusammenstoß hier“ und warten, bis jemand telefoniert hat). '
                 'Worauf achten: im Zettel wechselt eine Streife auf „zum Unfall“; sie kommt mit Blaulicht (fern als Marke, nah als Wagen), die Autos vor ihr machen Platz; am Unfall steht sie 20 Spielminuten und fährt dann wieder Streife.',
            fehlt=_PF + ' Am Markt selbst fahren keine Autos (Gassen der Altstadt): der Wagen hält auf der nächsten Fahrbahn.'))
    _of = next((o for o in D['orte'] if o['n'] == 'Test: Polizei II – Festnahme (Streife kommt)'), None)
    if _of:
        _ab_pw.append(dict(n='Test: Verkehr B – Festnahme mit Streifenwagen', x=_of['x'], z=_of['z'], blick=_of['blick'], fest=1, neu=1, k='Neu zum Testen',
            soll=_PS + 'Hier: wie „Polizei II – Festnahme“. „Polizeiwagen (Probe)“ → „Fahndung hier“ und stehen bleiben. '
                 'Worauf achten: eine Streife kommt mit Blaulicht als Wagen durch den Verkehr (langsamer als früher die Marke – sie hält an Vordermännern), erkennt dich, fährt heran und hält; die Beamten steigen aus (Polizei II) und nehmen dich fest. '
                 'In der Prüfung (P10) wurde mit Wagen in 2 von 3 Läufen festgenommen (100 s und 78 s), ohne Wagen in 1 von 3 (38 s).',
            fehlt=_PF))
    # B6 Autos klauen (Lauf 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md): Kern autoklau.js, Probe autoklau_probe.js;
    # die Ereignisarten des Kerns kommen vor allen Probe-Dateien in die Tabelle von NPC I (sonst hören NPC I und Polizei I sie nicht – sie melden sich in npc_probe.js/polizei_probe.js an)
    KERN += '\n' + open('src/k3/autoklau.js').read()
    GELD_PROBE = ';if (window.K3 && window.K3.Autoklau3 && window.K3.Npc3) window.K3.Autoklau3.eintragen(window.K3.Npc3.ARTEN);\n' + GELD_PROBE
    GELD_PROBE += '\n;' + open('tools/karte3/autoklau_probe.js').read()
    _AS = ('Autos, Spur B, Paket B6: Autos klauen. Zu Fuß bis 1,5 m an einem Auto die Taste F (steht ein Wagen des Motors bis 3,4 m, steigst du wie bisher dort ein). '
           'Geparkt (am Bordstein): 3 echte Sekunden aufbrechen und kurzschließen – bleib dabei bis 2,5 m am Wagen, sonst ist es abgebrochen; rund jedes siebte geparkte Auto hat eine Alarmanlage: 30 s lang alle 5 s bis 40 m zu hören (Leute schauen hin oder gehen nachsehen, melden aber nichts); eine Streife bis 20 m bemerkt sie auch ohne Sicht – dann gilt der Aufbruch als von der Polizei gesehen. '
           'Im Verkehr: ein Wagen, der steht oder höchstens 1 m/s fährt (an der Ampel, im Stau) – 1,5 s den Fahrer herausziehen; er steht dann am Gehweg und ruft nach seiner Gesetzestreue die Polizei (geht zur Telefonzelle) oder flieht – dann zeigt er es später an. Nicht: Bus, Bahn, Taxi, Lieferwagen, Polizei, Einsatzwagen, Zweiräder, Lkw. '
           'Wer es sieht oder hört, wird Zeuge und ruft vielleicht an – sah er dich einsteigen, kennt seine Meldung auch das Auto; eine Streife, die es sieht, fahndet sofort (nach deiner Kleidung; im Auto ergänzt sie das Auto, wenn sie dich darin sieht). '
           'Der Besitzer eines geparkten Autos zeigt es nach 30–240 Spielminuten an; ab dann ist es gesucht: erkennt dich eine Streife darin (bis 40 m, nachts 24 m, ohne Wand), beginnt eine Fahndung. Lackieren (Polizei II) macht es unkenntlich. '
           'Stehengelassene Autos bleiben stehen: gerade auf einer Spur (bis 1 m neben ihrer Mitte) werden sie nach 1 s ein stehender Wagen im Verkehr – die anderen warten und fahren dann vorbei, wenn frei (wie an einer Panne) –, sonst halten die anderen davor; Bordsteinplätze darunter bleiben frei von anderen. F neben ihm: wieder einsteigen. Ab 250 m außer Sicht sind sie fort, höchstens 4. Gemessen: art/karte3/ausbau-b/b6-test.txt (K1–K16). '
           'Zettel „Autos klauen (Probe)“ links; beim Aufbrechen ein Kästchen über dem Wagen (gelb, mit Alarm rot blinkend). ')
    _AF = ('Platzhalter: keine Animation (Scheibe, Kurzschließen, Herausziehen), kein Ton (Alarm, Schreien); der Fahrer erscheint am nächsten Gehweg (bis 8 m), statt auszusteigen; er wehrt sich nicht (Kampf: Spur C) und holt sich das Auto nicht zurück. '
           'Der geklaute Wagen fährt mit dem Fahrwerk, das oben gewählt ist (fahren.js gesperrt), Länge und Farbe bleiben. Keine Wegfahrsperre, keine Schlüssel, kein Hehler. Fortgenommene Wagen legt die Probe weit weg.')
    _ab_ak = []
    _ab_ak.append(dict(n='Test: Verkehr B – Auto aufbrechen (Bahnhof)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_AS + 'Hier: Bahnhof. Geh an ein geparktes Auto am Bordstein (rund die Hälfte der Plätze ist belegt) und drück F. '
             'Worauf achten: 3 s lang das gelbe Kästchen (rot blinkend mit Alarm), dann sitzt du im Wagen, an genau seiner Stelle; geh vorher weg – dann ist es abgebrochen; Leute in der Nähe schauen, manche gehen telefonieren. '
             'Fahr weg: der Platz wird frei. Entwickler-Menü (H) → „Autos klauen (Probe)“ → „Anzeige jetzt“ und „Streife 25 m neben dich“: die Streife erkennt den gesuchten Wagen, Fahndung Stufe 1.',
        fehlt=_AF))
    _ab_ak.append(dict(n='Test: Verkehr B – Fahrer herausziehen (Ampel Bahnhof)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_AS + 'Hier: Ampel am Bahnhof. Warte, bis die Autos an Rot stehen, geh an die Seite des ersten Wagens (bis 1,5 m) und drück F. '
             'Worauf achten: der Wagen bleibt 1,5 s stehen (auch wenn es grün wird), dann sitzt du darin; der Fahrer steht am Gehweg und geht zügig zur nächsten Telefonzelle (Zettel der Polizei: Melder); '
             'die Wagen dahinter warten oder fahren vorbei, keiner fährt in ihn. Steig aus und lass ihn auf der Fahrbahn stehen: nach 1 s ist er ein stehender Wagen im Verkehr, die anderen warten und fahren dann vorbei; F neben ihm: wieder drin.',
        fehlt=_AF))
    _ab_ak.append(dict(n='Test: Verkehr B – gesuchtes Auto (Sachfahndung)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_AS + 'Hier: Bahnhof, ohne Zeugen am besten nachts oder abseits. Brich ein geparktes Auto auf, fahr ein Stück, dann „Anzeige jetzt“; der Zettel zeigt GESUCHT. „Streife 25 m neben dich“: Fahndung Stufe 1 mit dem Auto in der Beschreibung. '
             'Worauf achten: vor der Anzeige erkennt dich keine Streife; nach dem Lackieren (Werkstatt, Polizei II) auch nicht mehr; zu Fuß neben dem Auto nicht (gesucht ist das Auto).',
        fehlt=_AF + ' Ob in der Nähe gerade eine Streife fährt, hängt von Polizei I ab – der Knopf stellt eine hin.'))
    # B7 Schaden, Unfälle, Werkstatt (Lauf 9, 29.11.2026, Auftrag 2026-11-29-0533-ausbau-b; Bauzettel docs/plan/bauzettel-schaden-ab.md): Kern schaden.js, Probe schaden_probe.js
    KERN += '\n' + open('src/k3/schaden.js').read()
    GELD_PROBE = ';if (window.K3 && window.K3.Schaden3 && window.K3.Npc3) window.K3.Schaden3.eintragen(window.K3.Npc3.ARTEN);\n' + GELD_PROBE
    GELD_PROBE += '\n;' + open('tools/karte3/schaden_probe.js').read()
    _SS = ('Autos, Spur B, Paket B7: Schaden, Unfälle, Werkstatt. Jeder Wagen hat einen Zustand (100 % neu, 0 % kaputt). Ein Stoß ab 2 m/s Unterschied kostet 0,15 % × Δv² (m/s): 25 km/h rund 7 %, 50 km/h rund 29 %, 72 km/h rund 60 % – '
           'mit Wagen des Verkehrs, geparkten Wagen und Wänden; der leichtere Wagen nimmt mehr (Faktor 2 × Masse des anderen / beide Massen, Wand wie gleich schwer); Busse, Taxis, Polizei- und Lieferwagen nehmen keinen Schaden (Platzhalter). Unter 60 % beschädigt, unter 25 % raucht, bei 0 % ist der Motor aus (der Wagen fährt nicht mehr). '
           'Triffst du einen Wagen mit 14 km/h Unterschied oder mehr, bleibt er stehen (Unfallaufnahme): mindestens 35 Spielminuten, länger, solange die Polizei gerufen ist und kommt (B5b), höchstens 120; die anderen fahren vorbei. Ein Wrack (0 %) ist fort, sobald du wegsiehst (abgeschleppt). '
           'Fährst du jemanden an, ist das eine Tat (Zeugen, Streife bis 40 m). Nach einem Unfall musst du warten: bist du in den ersten 5 Spielminuten mehr als 40 m weg, ist das Fahrerflucht (StGB § 142) – wer am Unfallort steht, sieht es, und der andere Fahrer meldet es. Ein Wagen, den du geklaut und stehen gelassen hast (B6), behält seinen Schaden; ein Wrack lässt sich nicht klauen. '
           'Werkstatt (offen werktags 7–18, samstags 7–13 Uhr): bis 30 m, stehend im Wagen – „Reparieren“ kostet 750 DM × Schaden (auf 10 DM), dauert 10 Spielminuten. Gemessen: art/karte3/ausbau-b/b7-test.txt (S1–S12). '
           'Kästchen über deinem Wagen: grün heil, gelb beschädigt, orange raucht, schwarz kaputt, blau in der Werkstatt; orange blinkend über einem Unfallwagen. Zettel „Schaden (Probe)“ rechts oben. ')
    _SF = ('Platzhalter: keine Beulen, kein Rauch, kein Feuer, keine Explosion (Spur C); kein Abschleppwagen als Fahrzeug (das Wrack ist fort, wenn keiner hinsieht); Fahrer steigen nicht aus. Der Motor kennt den Verkehr nicht als Körper: Stöße mit dem Verkehr erkennt B4 aus der Überlappung.')
    _ab_sc = []
    _ab_sc.append(dict(n='Test: Verkehr B – Unfall und Schaden (Bahnhof)', x=_ob['x'], z=_ob['z'], blick=_ob['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll=_SS + 'Hier: Ampel am Bahnhof. Steig in einen Wagen (F) und fahr einem Wagen hinten auf, erst langsam, dann schneller. '
             'Worauf achten: der Zettel zeigt den Zustand; nach einem richtigen Unfall bleibt der andere Wagen stehen (orange blinkend), Leute gaffen und rufen die Polizei; fahr sofort weg – nach 40 m ist es Fahrerflucht; bleib stehen – dann nicht. Fahr gegen eine Wand: auch Schaden.',
        fehlt=_SF))
    _wk = None
    for _w in D.get('k3p2', {}).get('werkstaetten', []):
        _best = None
        for _r in D['k3v']['netz']['richtungen']:
            for _sp in _r['spuren'][:1]:
                for _i in range(1, len(_sp['p'])):
                    _a, _b = _sp['p'][_i - 1], _sp['p'][_i]; _dx, _dy = _b[0] - _a[0], _b[1] - _a[1]; _L = _dx * _dx + _dy * _dy or 1
                    _u = max(0, min(1, ((_w['x'] - _a[0]) * _dx + (_w['y'] - _a[1]) * _dy) / _L)); _qx, _qy = _a[0] + _u * _dx, _a[1] + _u * _dy; _d = math.hypot(_w['x'] - _qx, _w['y'] - _qy)
                    if _best is None or _d < _best[0]: _best = (_d, _qx, _qy, math.atan2(_dy, _dx))
        if _best and _best[0] <= 12 and (_wk is None or _best[0] < _wk[1][0]): _wk = (_w, _best)
    if _wk:
        _w, (_d, _qx, _qy, _h) = _wk
        _ab_sc.append(dict(n='Test: Verkehr B – Werkstatt (Reparatur)', x=round(_qx - math.sin(_h) * 3, 1), z=round(_qy + math.cos(_h) * 3, 1), blick=round(_h, 3), auto=[round(_qx, 1), round(_qy, 1), round(_h + math.pi / 2, 3)], fest=1, neu=1, k='Neu zum Testen',
            soll=_SS + 'Hier: vor der Werkstatt %s (%.0f m neben der Fahrbahn), der Wagen steht vor dir (F einsteigen). Entwickler-Menü (H) → „Schaden (Probe)“ → „Schaden −30 %%“, dann „Reparieren“ (werktags 7–18 Uhr). '
                 'Worauf achten: es kostet 750 DM × Schaden (bei 30 %% rund 230 DM, vom Bargeld), der Wagen steht 10 Spielminuten (blaues Kästchen), danach 100 %%; geschlossen oder weiter als 30 m: geht nicht.' % (_w['id'], _d),
            fehlt=_SF + ' Die Uhr läuft 30 Spielsekunden je echter Sekunde: 10 Spielminuten sind 20 echte Sekunden.'))
    # B8 Autohändler, Garage, Tuning (Lauf 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b; Bauzettel docs/plan/bauzettel-autohaendler-ab.md): Daten D.k3ah für den Kern autohaendler.js
    # Angebot: Pkw mit Preis in preise.json (über im_spiel in fahrzeuge.json); Händler und Tuner aus wirtschaft.json (Tuner: Werkstatt mit „Tuning“ im Platzhalter-Namen) – Wahl W51
    _pr = json.load(open('daten/preise.json'))['preise']; _fz = json.load(open('daten/fahrzeuge.json'))['fahrzeuge']
    _ang = [dict(modell=f['id'], name=f['name'], preis_dm=_pr['auto'][f['im_spiel']], laenge_m=f['laenge_m'], breite_m=f['breite_m'], masse_kg=f['masse_kg']) for f in _fz
            if f.get('im_spiel') in _pr['auto'] and f['klasse'] in ('arm', 'normal', 'gehoben', 'chef', 'arbeiter')]
    _lw = D['k3w']['laeden']
    # Nitro ab Werk: die Wagen mit nitro:true im alten Spiel (altes Spiel, Fahrzeugtabelle: sport, kuli, leucht, crew), über im_spiel (erfahrungen.md 3, Befund 3 des zweiten Prüfers)
    D['k3ah'] = dict(angebot=sorted(_ang, key=lambda a: a['preis_dm']), tuning=_pr['tuning'], reparatur=_pr['reparatur'], nitro_ab_werk=sorted(f['id'] for f in _fz if f.get('im_spiel') in ('sport', 'kuli', 'leucht', 'crew')),
                     haendler=[dict(id=l['id'], x=l['x'], y=l['y'], auf=l['auf']) for l in _lw if l['art'] == 'autohaendler'],
                     tuner=[dict(id=l['id'], x=l['x'], y=l['y'], auf=l['auf']) for l in _lw if l['art'] == 'werkstatt' and 'Tuning' in (l.get('name') or '')])
    KERN += '\n' + open('src/k3/autohaendler.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/autohaendler_probe.js').read()
    _AS = ('Autos, Spur B, Paket B8: Autohändler, Garage, Tuning. Kaufen beim Händler (%s, werktags 7–18, samstags 7–13 Uhr) zu Fuß bis 40 m, nur mit sauberem Bargeld: %s. '
           'Bis 12 eigene Wagen; ein gekaufter Wagen steht auf dem nächsten freien Bordsteinplatz beim Händler, gehört dir (kein Klauen, keine Fahndung) und bleibt, wo du ihn lässt. '
           '„Holen“ am Händler stellt einen eigenen Wagen dorthin (wo er stand, ist er fort); ein Wrack (0 %%) wird abgeschleppt, sobald keiner hinsieht, und kostet beim Holen 15 %% des Preises (repariert). '
           'Tuning beim Tuner (%s, im eigenen Wagen, stehend, bis 30 m): Motor 3 Stufen (380, 2 900, 7 800 DM), Bremsen 2 (640, 1 500), Reifen 2 (900, 1 700), Panzer 2 (1 300, 3 600), Nitro (2 400) – Preise aus preise.json; '
           'Panzer: −22 %% Schaden je Stufe (B7). Gemessen: art/karte3/ausbau-b/b8-test.txt (H1–H12). Violettes Kästchen über eigenen Wagen, Zettel „Autohändler (Probe)“ links. '
           % (D['k3ah']['haendler'][0]['id'], ', '.join('%s %s DM' % (a['name'], format(a['preis_dm'], ',').replace(',', ' ')) for a in D['k3ah']['angebot']), D['k3ah']['tuner'][0]['id']))
    _AF = ('Platzhalter: Modell- und Ladennamen aus den Daten, keine Lacke, Muster, Felgen (Design: Frage), kein Verkaufen/Schrottpresse, kein Radar (Motor gesperrt), kein Händler als Figur. '
           'Motor, Bremsen, Reifen und Nitro stehen nur als Werte am Wagen – die Fahrphysik (fahren.js) ist gesperrt und liest sie nicht. „Versenkt“ gibt es nicht (kein Wasser für Autos).')
    _ab_ah = []
    def _naechster_platz(x, y):
        return min(D['k3v']['netz']['parken'], key=lambda q: math.hypot(q['x'] - x, q['y'] - y))
    _H = D['k3ah']['haendler'][0]; _q = _naechster_platz(_H['x'], _H['y']); _dx, _dy = _H['x'] - _q['x'], _H['y'] - _q['y']; _dd = math.hypot(_dx, _dy) or 1
    _ab_ah.append(dict(n='Test: Verkehr B – Autohändler (Kaufen und Holen)', x=round(_q['x'] + _dx / _dd * 2.5, 1), z=round(_q['y'] + _dy / _dd * 2.5, 1), blick=round(math.atan2(_dy, _dx), 3), fest=1, neu=1, k='Neu zum Testen',
        soll=_AS + 'Hier: am Gehweg vor dem Händler (%.0f m bis zum Laden). Entwickler-Menü (H) → „Autohändler (Probe)“: „Probe: +10 000 DM sauber“, dann „Kaufen: …“. ' % (_dd - 2.5)
             + 'Worauf achten: der Wagen steht auf einem freien Platz am Bordstein (violettes Kästchen), F steigt ein; fahr ihn weg, lass ihn stehen, komm zurück und „Holen“ – er steht wieder hier; mit Schwarzgeld geht Kaufen nicht.',
        fehlt=_AF))
    _T = D['k3ah']['tuner'][0]; _q2 = _naechster_platz(_T['x'], _T['y']); _dx, _dy = _T['x'] - _q2['x'], _T['y'] - _q2['y']; _dd = math.hypot(_dx, _dy) or 1
    _ab_ah.append(dict(n='Test: Verkehr B – Tuning (Werkstatt)', x=round(_q2['x'] + _dx / _dd * 2.5, 1), z=round(_q2['y'] + _dy / _dd * 2.5, 1), blick=round(math.atan2(_dy, _dx), 3), fest=1, neu=1, k='Neu zum Testen',
        soll=_AS + 'Hier: vor dem Tuner %s (%.0f m). Erst einen Wagen kaufen (Sprungpunkt „Test: Verkehr B – Autohändler (Kaufen und Holen)“), dann hier „Probe: ersten eigenen Wagen neben mich“ (nur in der Probe), einsteigen (F), stehen bleiben, „Tuning: motor“ … ' % (_T['id'], _dd - 2.5)
             + 'Worauf achten: Stufen der Reihe nach, Preise wie oben, Bargeld (Schwarzgeld zuerst); im fremden Wagen, fahrend, weiter als 30 m oder sonntags geht es nicht; mit Panzer weniger Schaden („Schaden −30 %“ zeigt dann −23 %).',
        fehlt=_AF))
    # B9 Straßenrennen bei Nacht (Lauf 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b; Bauzettel docs/plan/bauzettel-rennen-ab.md): Daten D.k3rn für den Kern rennen.js
    # Treffpunkte: drei Hauptstraßen-Punkte (Mitte einer Spur ab 80 m Länge, mit mindestens 3 Bordsteinplätzen bis 40 m), der erste nahe der Kartenmitte, dann je der weiteste (Wahl W55)
    def _treffs():
        _N = D['k3v']['netz']; _pk = _N['parken']; _K = []
        for _r in _N['richtungen']:
            if _r.get('kl') not in ('haupt', 'schnell'): continue
            _P = _r['spuren'][0]['p']; _L = [0.0]
            for _i in range(1, len(_P)): _L.append(_L[-1] + math.dist(_P[_i - 1], _P[_i]))
            if _L[-1] < 80: continue
            # an 7 Stellen der Spur (20 … 80 %, nicht direkt an der Kreuzung – Befund 15; bei 30 … 70 % blieben nur 5 Kandidaten mit Plätzen, die drei Punkte lagen 249 m auseinander) die mit den meisten Bordsteinplätzen bis 40 m (Hauptstraßen haben selbst keine – die Plätze liegen in den Nebenstraßen daneben)
            _best = None
            for _k in range(2, 9):
                _h = _L[-1] * _k / 10; _j = next(_i for _i in range(1, len(_P)) if _L[_i] >= _h); _u = (_h - _L[_j - 1]) / ((_L[_j] - _L[_j - 1]) or 1)
                _x, _y = _P[_j - 1][0] + _u * (_P[_j][0] - _P[_j - 1][0]), _P[_j - 1][1] + _u * (_P[_j][1] - _P[_j - 1][1])
                _n = sum(1 for _q in _pk if abs(_q['x'] - _x) <= 40 and abs(_q['y'] - _y) <= 40 and math.hypot(_q['x'] - _x, _q['y'] - _y) <= 40)
                if _best is None or (_n, -abs(_k - 5)) > (_best[0], -abs(_best[1] - 5)): _best = (_n, _k, _h, _x, _y)
            if _best[0] < 3: continue
            _K.append(dict(r=_r['id'], i=0, d=round(_best[2], 2), x=round(_best[3], 2), y=round(_best[4], 2)))
        _m = 768 * 3 / 2; _W = [min(_K, key=lambda k: (math.hypot(k['x'] - _m, k['y'] - _m), k['r']))]
        while len(_W) < 3: _W.append(max(_K, key=lambda k: (min(math.hypot(k['x'] - w['x'], k['y'] - w['y']) for w in _W), -k['r'])))
        return [dict(id='T%d' % (_n + 1), name='[Treffpunkt %d]' % (_n + 1), **_w) for _n, _w in enumerate(_W)]
    # Gegner wie im alten Spiel (Sport, Kings, Bomber – Platzhalter-Modelle), mit ihrer Spitze aus dem Katalog (Befund 3)
    _vk = {f['id']: f['vmax_kmh'] for f in _fz}
    D['k3rn'] = dict(treffs=_treffs(), einsatz=_pr['rennen'], gegner=[dict(modell=_m, vmax_kmh=_vk[_m]) for _m in ('turbo_gt', 'kings_coupe', 'bomber_buggy')])
    KERN += '\n' + open('src/k3/rennen.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/rennen_probe.js').read()
    _RS = ('Autos, Spur B, Paket B9: Straßenrennen bei Nacht. Drei Treffpunkte an Hauptstraßen (Platzhalter), nur nachts 21–6 Uhr (gelbes Kästchen); dort nachts ohne Rennen ein Tuningtreffen (bunte Wagen auf freien Bordsteinplätzen bis 40 m, kommt und geht nur, wenn du nicht hinsiehst). '
           'Im Wagen am Treffpunkt (bis 15 m, stehend, ohne Fahndung): „Rennen starten“ kostet %d DM Einsatz (Bargeld, Schwarzgeld zuerst); die drei Gegner bringen ihren Einsatz von außerhalb mit. '
           'Die Strecke ist jedes Mal neu und folgt dem Spurnetz: eine Runde (510–1 620 m, zurück bis 40 m an den Start), sonst ein Sprint; letzter Start vor 5 Uhr; Tore alle 54 m (gelbes hohes Kästchen, bis 12 m). '
           'Countdown 3 s (wer rollt: Fehlstart), dann fahren die Gegner (rote Kästchen, aufgestellt 7–17 m hinter der Linie) mit der Spitze ihres Wagens × 0,9 / 0,955 / 1,01, in Kurven höchstens √(7 · Kraft · Radius). Sind alle Gegner im Ziel, ist das Rennen aus. Im Ziel als Erster: %d DM Schwarzgeld; sonst ist der Einsatz weg. '
           'Mehr als 270 m vom nächsten Tor (verfahren), aussteigen oder Wagen kaputt: verloren. Während des Rennens setzt der Verkehr keine neuen Wagen auf die Strecke; Fans (grau) und Absperrautos (dunkel) stehen 7 m daneben. '
           'Das Rennen ist keine Tat (1996 eine Ordnungswidrigkeit nach § 29 StVO, Bußgeld und Fahrverbot; die Polizei hält es hier noch nicht an – Frage). Gemessen: art/karte3/ausbau-b/b9-test.txt (R1–R12). Zettel „Straßenrennen (Probe)“ rechts. ' % (D['k3rn']['einsatz'], 2 * D['k3rn']['einsatz']))
    _RF = ('Platzhalter: Treffpunkt-Namen, keine Fans als Figuren, keine Stimmen, Gegner ohne Körper (kein Rammen, sie fahren durch alles), Kreuzungsverkehr hält nicht an, keine Wetten, keine Razzia; '
           'die Fahrwerte des Tunings (B8) wirken nicht (fahren.js gesperrt). Die Uhr läuft 30 Spielsekunden je echter Sekunde.')
    _T1 = D['k3rn']['treffs'][0]; _sp1 = next(x for x in D['k3v']['netz']['richtungen'][_T1['r']]['spuren'] if x['i'] == _T1['i'])['p']
    _hb = min(range(1, len(_sp1)), key=lambda k: math.hypot((_sp1[k - 1][0] + _sp1[k][0]) / 2 - _T1['x'], (_sp1[k - 1][1] + _sp1[k][1]) / 2 - _T1['y']))
    _h1 = math.atan2(_sp1[_hb][1] - _sp1[_hb - 1][1], _sp1[_hb][0] - _sp1[_hb - 1][0])
    _ab_rn = [dict(n='Test: Verkehr B – Straßenrennen (Treffpunkt, nachts)', x=round(_T1['x'] - math.sin(_h1) * 4, 1), z=round(_T1['y'] + math.cos(_h1) * 4, 1), blick=round(_h1, 3),
                   auto=[_T1['x'], _T1['y'], round(_h1 + math.pi / 2, 3)], fest=1, neu=1, k='Neu zum Testen',
                   soll=_RS + 'Hier: %s, der Wagen steht vor dir auf der Spur (F einsteigen). Entwickler-Menü (H) → „Straßenrennen (Probe)“: „Probe: Uhr auf 23 Uhr“, „Probe: +1 000 DM schwarz“, dann „Rennen starten“. ' % _T1['name']
                        + 'Worauf achten: Countdown, dann fahren die roten Kästchen los; folge dem gelben Tor; der Zettel zeigt Platz, Tor und Zeit; Abbiegen weg von der Strecke: nach 270 m verloren.',
                   fehlt=_RF)]
    D['orte'][1:1] = _ab + _ab_wt + _ab_dy + _ab_vl + _ab_pw + _ab_ak + _ab_sc + _ab_ah + _ab_rn
# AUSBAU-B Ende
_ges_merke('B')   # AUSBAU-GESAMT
# AUSBAU-C Anfang (Ausbau-Läufe 27.–28.11.2026, Spur C „Leben, Kampf, Crews“, Plan docs/plan/ausbau-1127.md): wirkt nur mit AUSBAU_C=1 zusätzlich zu GAMEDESIGN=1,
# also nur in der Probe-Spieldatei der Spur (dist/der-block-karte3-probe-c.html), nie in der Hauptspieldatei und nicht in der Gamedesign-Probe.
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1' and os.environ.get('AUSBAU_C') == '1':
    for _o in D['orte']:                                               # „Neu zum Testen“ zeigt in dieser Probe nur die Punkte der Spur C
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Getestet (Gamedesign 25.–27.11.)'; _o['neu'] = 0
    # C1 Leben (Aufträge 2026-11-27-1709-ausbau-c und 2026-11-27-2107-ausbau-c): Kern, Orte (dieselbe Datei wie test/k3-leben.cjs, F58) und Probe; drei Sprungpunkte „Test: Leben – …“
    KERN += '\n' + open('src/k3/leben.js').read()
    KERN += '\n' + open('src/k3/waren.js').read()   # MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): ein Kauf für Theke und Aktionen, Tabelle D.k3wt
    D['k3lb'] = json.load(open('art/karte3/leben-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/leben_probe.js').read()
    _LS = ('Leben (Probe, Paket C1): Leben 0–100, angezeigt in 6 Stufen; Schaden nur über den Kern (Schlag, Stich, Schuss, Sturz, angefahren). Ab Stufe 2 (Leben bis 33) bist du verletzt und gehst mit 0,75-fachem Tempo; nach einem Sturz aus über 10 m liegst du 0,7 s (so lange auch kein Heilen). '
           'Leben kommt nie von selbst zurück: Behandlung am Krankenhaus (120 DM bar, rund um die Uhr, volles Leben), Verband vor einer offenen Apotheke, Essen vor einem offenen Imbiss – im Spiel (Menü L, Theke) Preis und Wirkung je Ware aus der Tabelle (Ü3: z. B. Döner +15 und 3 Spielstunden satt); die Probe-Knöpfe rechnen noch fest (12 DM +25, 5 DM +10, 2 Spielstunden) – alles zu Fuß und bis 8 m. '
           'Tod (Platzhalter „[Tod]“): Bargeld weg (Konto und Verstecke bleiben), Waffen und Ware weg, die Fahndung endet, du liegst 6 Spielstunden im Krankenhaus und stehst dann mit vollem Leben davor – in der Probe springt die Uhr nach 2 echten Sekunden dorthin (abschaltbar). '
           'Kein Schaden in Gewahrsam, drinnen und als Fahrgast. Entwickler-Menü (H) → „Leben (Probe)“: Schaden je Art, Sturz, angefahren, Behandlung, Verband, Essen, Geld dazu. Zettel links in der Mitte: Leben, Stufe, Zustand, Bargeld, Abstand zu Krankenhaus, Apotheke, Imbiss (und ob dort gerade verkauft wird). ')
    _LF = 'Kampf selbst (C2, C3), Reaktionen der Leute und der Polizei auf Verletzte (C4), echte Fallhöhe und echtes Anfahren aus dem Motor (hier nur Knöpfe), Schutzweste, Bluten, Bank, Rettungswagen, das Tod-Wort und jedes Bild: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _LB = D['k3lb']; _KH = _LB['krankenhaus']; _WL = {l['id']: l for l in json.load(open('art/karte3/wirtschaft.json'))['laeden']}
    def _nah_kh(liste): return min(liste, key=lambda l: math.dist((l['x'], l['y']), (_KH['x'], _KH['y'])))
    def _zum_laden(l): return round(math.atan2(_WL[l['id']]['x'] - l['x'], -(_WL[l['id']]['y'] - l['y'])), 2)
    _ap = _nah_kh(_LB['apotheken']); _im = _nah_kh([l for l in _LB['essen'] if l['art'] == 'imbiss'])
    _lc = [dict(n='Test: Leben – Krankenhaus (Behandlung, Wiedereinstieg)', x=_KH['x'], z=_KH['y'], blick=round(math.pi, 2), fest=1, neu=1, k='Neu zum Testen',
                soll=_LS + 'Hier: der Krankenhaus-Punkt auf dem Gehweg an der Plattenstraße (das Krankenhaus selbst ist noch ein Platzhalter-Körper). Erst „200 DM bar dazu“ (du startest mit 50 DM), ein paar Treffer über die Knöpfe, dann „Behandlung im Krankenhaus“: 120 DM weg, Leben 100. Hier stehst du auch nach jedem Tod.', fehlt=_LF),
           dict(n='Test: Leben – Apotheke (Verband)', x=_ap['x'], z=_ap['y'], blick=_zum_laden(_ap), fest=1, neu=1, k='Neu zum Testen',
                soll=_LS + 'Hier: vor der Tür der Apotheke %s, der nächsten zum Krankenhaus (%d m Luftlinie; werktags 7:00–18:30, samstags 7:00–14:00, sonntags zu). Treffer über die Knöpfe bis „verletzt“ – loslaufen und das langsamere Tempo ansehen –, dann „Verband kaufen“: der Probe-Knopf zahlt fest 12 DM, +25 (im Spiel: Preis der Apotheke und Wirkung aus der Tabelle, Ü3). „Sturz aus 45 m“: [Tod], du stehst am Krankenhaus.' % (_ap['id'], round(math.dist((_ap['x'], _ap['y']), (_KH['x'], _KH['y'])))), fehlt=_LF),
           dict(n='Test: Leben – Imbiss (Essen)', x=_im['x'], z=_im['y'], blick=_zum_laden(_im), fest=1, neu=1, k='Neu zum Testen',
                soll=_LS + 'Hier: vor der Tür des Imbisses %s, des nächsten zum Krankenhaus (%d m Luftlinie; täglich 10–22 Uhr). Ein Treffer, dann „Essen“: 5 DM in die Kasse, +10; ein zweites Essen geht erst nach 2 Spielstunden (4 echte Minuten).' % (_im['id'], round(math.dist((_im['x'], _im['y']), (_KH['x'], _KH['y'])))), fehlt=_LF)]
    D['orte'][1:1] = _lc
    # C2 Nahkampf (Auftrag 2026-11-28-0212-ausbau-c, Fassung 2 im Auftrag 2026-11-29-0959-ausbau-c): Kern und Probe; zwei Sprungpunkte „Test: Nahkampf – …“ an Orten mit Läufern (Markt, Kiosk)
    KERN += '\n' + open('src/k3/nahkampf.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/nahkampf_probe.js').read()
    _NS = ('Nahkampf (Probe, Paket C2): fünf Waffen für die Hand – Faust 8 Punkte, Schlagring 11, Baseballschläger 21 (stößt um: 2 s am Boden), Messer 10, Machete 26; jede mit eigenem Takt (0,3–0,6 s) und eigener Reichweite (1,2–1,7 m). '
           'Getroffen wird der nächste Läufer in Reichweite, im Blick (bis 60° neben der Blickrichtung) und ohne Wand dazwischen. Leute haben Leben 100, Alte 40. Beim ersten Treffer entscheidet der Läufer nach Angst und Jähzorn: '
           'er wehrt sich (bleibt stehen, schlägt einmal je Sekunde mit 8 Punkten zurück – bis 1,5 m oder so weit, wie dein letzter Treffer reichte –, lässt nach 20 s ohne Treffer ab oder wenn du weiter als 10 m weg bist, flieht ab Leben 30) oder er flieht; Alte fliehen immer, auf der Fahrbahn flieht jeder. Er merkt es sich (Leute II: Erinnerung −60). '
           'Leben 0: mit Faust, Schlagring, Baseballschläger umgehauen – liegt 20 s, steht mit Leben 30 auf und flieht; mit Messer oder Machete schwer verletzt – bleibt liegen und wird nach 60 s abgeholt (Platzhalter für den Rettungswagen; ist er ein Bekannter aus Leute II, ist er 3 Spieltage nicht unterwegs; in diesem Paket stirbt niemand). Wer am Boden liegt, lässt sich nicht ansprechen, bedrohen, berauben oder bestechen. '
           'Wer umgehauen wird, lässt in der Hälfte der Fälle seine Geldbörse fallen (Betrag nach Schicht seines Haushalts, einmal am Spieltag): aufheben bis 2 m und nicht durch Wände, das Geld ist schwarz; sonst steckt er sie beim Aufstehen wieder ein. Ein Treffer selbst bringt nie Geld. '
           'Entwickler-Menü (H) → „Nahkampf (Probe)“: an den nächsten Läufer herantreten, zuschlagen (einzeln oder bis er liegt), Waffe nehmen und wählen, Geldbörse aufheben. Zettel links unten: Waffe, nächster Läufer mit Leben und Lage, Geldbörsen. Wer liegt, steht im Bild nur still (Platzhalter) – der Zettel sagt es. ')
    _NF = 'Tasten, Bewegungen, Trefferbilder, Ton (Steuerung und Gefühl später); Kombinationen, Blocken, die vier Stile; Kauf der Waffen (C3); Tod von Leuten (C3); Reaktionen Dritter, Zeugen, Polizei (C4); Nachsetzen eines Gegners abseits des Gehwegs: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _mk = next(o for o in D['orte'] if o['n'].startswith('Test: Leute II – Markt')); _ki = next(o for o in D['orte'] if o['n'].startswith('Test: Leute – Überfall mit Zeugen'))
    _nc = [dict(n='Test: Nahkampf – Markt (Faust: wehren oder fliehen)', x=_mk['x'], z=_mk['z'], blick=_mk['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_NS + 'Hier: der Markt, tagsüber mit Läufern. „An den nächsten Läufer herantreten“, dann „Zuschlagen“ mit der Faust: Der Zettel zeigt, ob er sich wehrt (dann verlierst du je Sekunde 8 Punkte, solange du so nah bei ihm stehst, wie du zugeschlagen hast, mindestens 1,5 m – Leben im Zettel „Leben (Probe)“) oder flieht. Nach 13 Faustschlägen liegt ein Gesunder.', fehlt=_NF),
           dict(n='Test: Nahkampf – Kiosk (Schläger und Messer: umstoßen, umhauen, Geldbörse)', x=_ki['x'], z=_ki['z'], blick=_ki['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_NS + 'Hier: der Gehweg am Kiosk. „Waffe: Baseballschläger“, herantreten, „Zuschlagen, bis er liegt“ (5 Treffer, jeder stößt ihn um); fällt eine Geldbörse, „Zur nächsten Geldbörse gehen“ und „Geldbörse aufheben“ – oder 20 s warten: er steht auf, steckt sie ein und flieht. Dann „Waffe: Messer“ an einem anderen Läufer: er bleibt schwer verletzt liegen und ist nach 60 s abgeholt. Kommt keiner vorbei: „Läufer hinstellen und herantreten“.', fehlt=_NF)]
    D['orte'][1:1] = _nc
    # C3 Schusswaffen und Waffenhandel (Auftrag 2026-11-29-1056-ausbau-c): Kern, Händler-Daten (dieselbe Datei wie test/k3-schuss.cjs, F58) und Probe; zwei Sprungpunkte „Test: Schusswaffen – …“
    KERN += '\n' + open('src/k3/schuss.js').read()
    D['k3sw'] = json.load(open('art/karte3/waffen-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/schuss_probe.js').read()
    _SS = ('Schusswaffen (Probe, Paket C3): sieben Waffen – Pistole 25 Punkte bis 30 m (12 Schuss), Revolver 45 (6), Maschinenpistole 15 bis 25 m (30), Schrotflinte 100 bis 5 m, danach weniger bis 15 m (6), Abgesägte 100 bis 3 m, bis 8 m (2), '
           'Sturmgewehr 30 bis 75 m (30), Scharfschützengewehr 125 bis 100 m (5); jede mit eigenem Takt und Nachladen (1,5–3 s; ein leeres Magazin lädt von selbst nach, auch nach dem Munitionskauf). Geschossen wird in Blickrichtung: Ziel ist der nächste Läufer im Kegel von 10° ohne Wand; '
           'bis zu einem Drittel der Reichweite trifft jeder Schuss, an der Reichweite jeder zweite. Wer angeschossen wird, flieht – auch wer sich im Nahkampf wehrte; wer umgehauen oder schwer verletzt am Boden liegt, stirbt am Schuss. Leben 0 durch einen Schuss: tot, liegt, nach 60 s abgeholt (Platzhalter); ein toter Bekannter aus Leute II kommt nie wieder. '
           'Die Geldbörse fällt wie beim Umhauen; Geld fürs Töten gibt es nie. Händler unter der Hand: Hinterzimmer der beiden Hafenkneipen (täglich 10–1 Uhr) und das Pfandhaus an der Meile (werktags 7–18:30, samstags 7–14 Uhr), bis 3 m vor der Tür und ohne Wand dazwischen, nur bar (schwarz zuerst): '
           'Pistole 400 DM, Revolver 300, Maschinenpistole 800, Schrotflinte 600, Abgesägte 350, Sturmgewehr 1.000, Scharfschützengewehr 2.500, je mit einer Packung (geladen); Packungen 30–90 DM; dazu Baseballschläger 35, Messer 25, Schlagring 20, Machete 40. '
           'Mit einer Schusswaffe in der Hand schlägt man nicht – „Waffe weg (Faust)“. Entwickler-Menü (H) → „Schusswaffen (Probe)“: zum Händler, kaufen, wählen, Läufer in 5 oder 20 m vor dich stellen, schießen, nachladen. Zettel rechts: Waffe, Magazin, Ziel, Trefferchance, Händler. ')
    _SF = 'Zielen mit der Maus, Fadenkreuz, Mündungsfeuer, Ton, Treffer an Autos und Dingen, Kopftreffer, Waffenkönnen, Schutzweste; Wurf- und Sprengwaffen; Reaktionen Dritter, Panik, Zeugen, Polizei und Fahndung für Schüsse und Tote (C4); Gegner mit Waffen (C4, C5): nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _H1 = D['k3sw']['haendler'][0]; _WL3 = {l['id']: l for l in json.load(open('art/karte3/wirtschaft.json'))['laeden']}
    _sc = [dict(n='Test: Schusswaffen – Hafenkneipe (kaufen, Munition)', x=_H1['x'], z=_H1['y'], blick=round(math.atan2(_WL3[_H1['id']]['x'] - _H1['x'], -(_WL3[_H1['id']]['y'] - _H1['y'])), 2), fest=1, neu=1, k='Neu zum Testen',
                soll=_SS + 'Hier: vor der Tür der Hafenkneipe %s (%s), Händler im Hinterzimmer, offen 10–1 Uhr. „1.000 DM bar dazu“, „Kaufen: Pistole“: 400 DM weg, Pistole mit 12 Schuss im Magazin und 38 im Vorrat; „Munition … kaufen“: 45 DM, Vorrat +50. Vor 10 Uhr: „der Laden hat zu“.' % (_H1['id'], _H1['viertel']), fehlt=_SF),
           dict(n='Test: Schusswaffen – Markt (schießen, Schrot nach Abstand, tot)', x=_mk['x'], z=_mk['z'], blick=_mk['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_SS + 'Hier: der Markt. „Entwickler: alle Schusswaffen …“, „Wählen: Schrotflinte“, „Läufer in 5 m vor dich stellen“, „Schießen“: 100 Punkte, tot; „Läufer in 20 m …“ mit der Schrotflinte: nichts (bis 15 m). Mit der Pistole auf 20 m trifft etwa jeder vierte Schuss nicht. Nach 60 s ist der Tote abgeholt.', fehlt=_SF)]
    D['orte'][1:1] = _sc
    # C4 Reaktionen auf Kampf (Auftrag 2026-11-29-1203-ausbau-c): Brückenkern und Probe; zwei Sprungpunkte „Test: Reaktionen – …“ (die Arten stehen in npc.js, polizei.js und npc2.js, Blöcke AUSBAU-C)
    KERN += '\n' + open('src/k3/kampfreaktion.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/kampfreaktion_probe.js').read()
    _RS = ('Reaktionen auf Kampf (Probe, Paket C4): Aus dem Kampf werden Taten, auf die Leute und Polizei wie auf jedes Verbrechen reagieren – Körperverletzung (je Opfer höchstens alle 20 s; man hört sie 15 m, sieht sie 30 m), '
           'Schüsse (je Salve, neu nach 10 s Pause, in einer Schießerei alle 20 s und nach mehr als 30 m Ortswechsel; man hört sie 150 m) und Tötung (man sieht sie 40 m). Wer es wahrnimmt, flieht, gafft, mischt sich ein oder geht zur Telefonzelle melden (Leute I); zu Schüssen und Toten geht keiner hin (wer sich einmischen will, flieht). Das Opfer und das Ziel der Schüsse sind keine Zeugen, wer am Boden liegt, meldet nichts, wer bestochen ist, schweigt. '
           'Die Polizei zählt nur gemeldete Taten – Körperverletzung 1 Punkt, Schüsse 2, Tötung 3, sieht eine Streife es selbst, doppelt (Stufe 1 ab 1, Stufe 2 ab 6, Stufe 3 ab 12 Punkten). '
           'Ab Stufe 2 schießt die Polizei zurück (aus dem Wagen, Platzhalter), wenn eine Einheit dich in der letzten Spielminute gesehen und erkannt hat: die zwei nächsten Einheiten im Einsatz bis 30 m mit freier Sicht, nach einem Takt Zielen; Streife alle 1,5 s mit 40 % Treffern zu 15 Punkten, Sondereinheit alle 1 s mit 50 % zu 20 Punkten; Polizeischüsse sind für die Leute eine Gefahr – nicht ins Auto, nicht im Krankenhaus, in Gewahrsam, drinnen oder als Fahrgast. '
           'Entwickler-Menü (H) → „Reaktionen (Probe)“: Fahndung auf Stufe 2, nächste Streife hierher, Fahndung beenden. Zettel links unten: Taten, Zeugen, Stufe, wer dich im Visier hat. ')
    _RF = 'Polizisten zu Fuß, Aussteigen, Deckung, Schüsse ins Auto, Treffer an Autos; Leute mit Waffen, die zurückschießen (C5); Rettungswagen; neue Reaktionen der Leute (nur neue Arten in der Tabelle); Ton und Bilder: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _rc = [dict(n='Test: Reaktionen – Markt (Zeugen, Panik, Meldung)', x=_mk['x'], z=_mk['z'], blick=_mk['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_RS + 'Hier: der Markt, tagsüber mit Läufern. Einen Läufer mit der Faust schlagen („Nahkampf (Probe)“) und den Zettel „Reaktionen“ ansehen: eine Körperverletzung, Zeugen, die fliehen oder melden gehen; dann mit der Pistole in die Luft schießen („Schusswaffen (Probe)“): die Leute rundum fliehen. Ein Zeuge, der die Telefonzelle erreicht, bringt die Fahndung.', fehlt=_RF),
           dict(n='Test: Reaktionen – Kiosk (Polizei schießt ab Stufe 2)', x=_ki['x'], z=_ki['z'], blick=_ki['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_RS + 'Hier: der Gehweg am Kiosk an der Straße. „Fahndung auf Stufe 2“ (eine von der Polizei gesehene Tötung: 6 Punkte, sie hat dich damit erkannt), dann „nächste Streife hierher“: nach 1,5 s fallen die ersten Schüsse (Zettel „Leben (Probe)“). Ins Auto steigen: keine Schüsse mehr. „Fahndung beenden“ hört damit auf.', fehlt=_RF)]
    D['orte'][1:1] = _rc
    # C5 Crews und Reviere (Auftrag 2026-11-29-1315-ausbau-c): Kern, Daten (Reviere als Viertel) und Probe; zwei Sprungpunkte „Test: Crews – …“
    KERN += '\n' + open('src/k3/crews.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/crews_probe.js').read()
    D['k3cr'] = json.load(open('art/karte3/crews-daten.json'))
    _CS = ('Crews und Reviere (Probe, Paket C5, ohne Sprühen): zwei Crews mit Platzhalter-Namen – [Crew Meile] (Revier: Hafenvorstadt mit der Meile und Platte Ost) und [Crew Hafen] (Hafen West und Stadthafen); die Brache und alle übrigen Viertel gehören keiner. '
           'Jeder zehnte Läufer, der im Revier zuerst gesehen wird, gehört zur Crew dort (keine Alten), jeder zweite davon trägt eine Pistole; Mitglieder sind hart (Angst 20, Jähzorn 65, Gesetz 10) und melden fast nie. '
           'Respekt je Crew von −100 bis +100, am Anfang 0 (sie lassen dich): ein Mitglied schlagen −5 (je Opfer alle 20 s), anschießen −10, töten −15 dazu; die andere Crew freut sich (+1 / +2 / +3); Schüsse im Revier −2; mit der Zeit zurück zur 0 (2 je Spielstunde). '
           'Ab −20 greifen Mitglieder dich in ihrem Revier an, wenn sie dich bis 25 m sehen; ab −50 schießen die Bewaffneten (bis 30 m, alle 1,5 s, 30 % Treffer zu 15 Punkten). Schlägst du ein Mitglied, greifen alle Mitglieder seiner Crew bis 20 m um ihn 60 s lang an – überall. '
           'Höchstens vier zugleich (die nächsten), Faust bis 1,5 m alle 1,2 s mit 3 Punkten (Fassung 3, Lauf 8: „etwas schwächer“ – feindlich rund 50 s bis tot, im Krieg rund 30 s); nie ins Auto, nicht im Krankenhaus, in Gewahrsam, drinnen oder als Fahrgast; wer liegt oder flieht, greift nicht an. Ist eine Fahndung offen und eine Streife bis 40 m da, hauen sie ab. '
           'Entwickler-Menü (H) → „Crews (Probe)“: Respekt je Crew auf −60 oder 0, zum nächsten Mitglied. Zettel unten: Revier, Respekt, Haltung, Mitglieder in der Nähe, Angreifer. ')
    _CF = 'Sprühen, Tags, Blöcke erobern, Revierkämpfe in Wellen, Gegenangriffe, Schutzgeld und Block-Einnahmen; Crew-Autos, Bosse, Namen, Farben, Kleidung; eigene Crew und Mitläufer; Crews gegeneinander; Aufträge der Crews; Mitglieder sehen wie alle Läufer aus (Motor unverändert): nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _H2 = next(h for h in D['k3sw']['haendler'] if h['id'] == 'L008'); _H3 = next(h for h in D['k3sw']['haendler'] if h['id'] == 'L145')
    _cr = [dict(n='Test: Crews – Meile (Revier der [Crew Meile])', x=_H3['x'], z=_H3['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_CS + 'Hier: vor dem Pfandhaus an der Meile, im Revier der [Crew Meile]. Zettel „Crews“: Mitglieder in der Nähe. „Respekt [Crew Meile] auf −60“: wer dich bis 25 m sieht, kommt auf dich zu und schlägt (Zettel „Leben“), Bewaffnete schießen. „… auf 0“: sie lassen dich. Ein Mitglied mit der Faust schlagen: seine Leute bis 20 m greifen an.', fehlt=_CF),
           dict(n='Test: Crews – Hafenkneipe (Revier der [Crew Hafen])', x=_H2['x'], z=_H2['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_CS + 'Hier: vor der Hafenkneipe in Hafen West, im Revier der [Crew Hafen]. „zum nächsten Mitglied“, dann schlagen (Nahkampf) – der Respekt der [Crew Hafen] fällt um 5, der [Crew Meile] steigt um 1; seine Leute bis 20 m greifen an. Mit „Fahndung auf Stufe 2“ und „nächste Streife hierher“ (Reaktionen) hauen sie ab.', fehlt=_CF)]
    D['orte'][1:1] = _cr
    # C6 Szenen am Straßenrand (Auftrag 2026-11-29-1446-ausbau-c): Kern und Probe; zwei Sprungpunkte „Test: Szenen – …“
    KERN += '\n' + open('src/k3/szenen.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/szenen_probe.js').read()
    _ZS = ('Szenen am Straßenrand (Probe, Paket C6): Unter den Läufern um dich passiert von selbst etwas – eine Szene je Spielstunde (alle 2 echten Minuten), höchstens eine zugleich, je zur Hälfte: '
           'Prügelei (zwei Leute bis 3 m auseinander bleiben 30 s stehen und streiten; Leute gaffen, mischen sich ein oder gehen weg; danach flieht einer) oder Handtaschenraub (ein Krimineller sucht sich ein Opfer bis 10 m und rennt sichtbar auf das Opfer zu und reißt ihm bis 2 m die Tasche weg – entwischt es 15 s lang oder über die Straße, gibt er auf; jede andere Reaktion des Täters (Schuss, Auto, Flucht) bricht den Anlauf ab, danach geht er in seine alte Richtung weiter (Fassung 5 und 6, nach Vorschlag 30.11.) – bei zwei Kriminellen der Jähzornigere; das Opfer gerät in Panik, beide rennen auseinander, Leute daneben fliehen oder gaffen; findet sich kein Paar für eine Prügelei, wird es ein Raub, wenn ein Krimineller ein Opfer hat – Fassung 4, Lauf 8; Kriminelle gibt es vor allem nachts). '
           'Beteiligt sind nur Läufer bis 100 m von dir, keine Alten, niemand, der liegt, gerade reagiert oder als Crew-Mitglied angreift, niemand auf der Fahrbahn. Schlägst oder schießt du einen Beteiligten, endet die Szene und beide fliehen (deine Tat zählt wie jede Tat). '
           'Keine Polizei, keine Zeugen, kein Geld, kein Schaden unter Leuten (Platzhalter). Entwickler-Menü (H) → „Szenen (Probe)“: Prügelei oder Handtaschenraub sofort hier. Zettel unten: laufende Szene, nächste Szene in … s. ')
    _ZF = 'Unfall (Spur B), Deal (Spur A), Geld des Opfers, Polizei und Zeugen für Taten unter Leuten, Schaden unter Leuten, Bewegungen, Bilder, Ton, Sprüche: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _sz = [dict(n='Test: Szenen – Markt (Prügelei und Raub unter Leuten)', x=_mk['x'], z=_mk['z'], blick=_mk['blick'], fest=1, neu=1, k='Neu zum Testen',
                soll=_ZS + 'Hier: der Markt, tagsüber mit vielen Läufern. „Prügelei hier“: zwei bleiben stehen, Leute bleiben stehen und gaffen; nach 30 s rennt einer weg. „Handtaschenraub hier“: der Täter rennt auf das Opfer zu, dann rennen beide auseinander, Leute daneben fliehen. Ohne Knopf: nach 2 Minuten von selbst.', fehlt=_ZF),
           dict(n='Test: Szenen – Meile (dazwischengehen)', x=_H3['x'], z=_H3['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_ZS + 'Hier: vor dem Pfandhaus an der Meile. „Prügelei hier“, dann einen der beiden schlagen („Nahkampf (Probe)“): die Szene endet, beide rennen weg; Zettel „Reaktionen“: eine Körperverletzung (deine Tat).', fehlt=_ZF)]
    D['orte'][1:1] = _sz
    # C8 Inventar und Ausrüstung (Auftrag 2026-11-29-1655-ausbau-c): Kern, Läden (dieselbe Datei wie test/k3-inventar.cjs, F58) und Probe; zwei Sprungpunkte „Test: Inventar – …“
    KERN += '\n' + open('src/k3/inventar.js').read()
    D['k3iv'] = json.load(open('art/karte3/inventar-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/inventar_probe.js').read()
    _IS = ('Inventar und Ausrüstung (Probe, Paket C8): sieben Dinge (Platzhalter-Bezeichnungen) – Brecheisen 28 DM, Bolzenschneider 65 DM, Bohrmaschine 129 DM, Sturmhaube 12 DM, Handschuhe 8 DM, Seil 19 DM, Tasche 35 DM. '
           'Du trägst 4 Dinge, mit Tasche 8, höchstens 30 kg; Waffen zählen beim Gewicht mit. Ab 10 kg gehst du langsamer (bei 30 kg 60 %). Beute zählt erst, wenn alles Getragene zusammen 5 000 DM wert ist oder ein Stück über 2 kg wiegt – dann nur mit Tasche (Fassung 4). '
           'Kaufen bis 3 m vor der Tür (ohne Wand), nur zur Öffnungszeit: Baumarkt (alles), Elektro (Bohrmaschine), Hehler im Pfandhaus (Werkzeug, Sturmhaube, Tasche für 60 %, schwarz), Waffenhändler in den Hafenkneipen (Sturmhaube, Handschuhe). '
           'Ablegen und holen an den Verstecken (Unterschlüpfe), je 40 Stück; eigene Wohnungen kommen mit Spur A. Festnahme zieht alles Getragene ein, Tod nimmt es; Abgelegtes bleibt. '
           'Verdächtig: Sturmhaube auf oder großes Werkzeug (Brecheisen, Bolzenschneider, Bohrmaschine, Seil) ohne Tasche – Leute bis 20 m sehen es und können es melden (sofort, dann alle 60 s); die Polizei nimmt es nur bei laufender Fahndung auf – die Sturmhaube allein bringt keine Fahndung, und die Beschreibung behält deine Kleidung (Fassung 4, Projektinhaber 29.11.). '
           'Entwickler-Menü (H) → „Inventar (Probe)“: zum Baumarkt, zum Hehler, zum Versteck, kaufen, Sturmhaube auf/ab, Platzhalter-Beute 10 kg, ablegen, holen. Tresorbohrer und Sprengmittel gibt es nur beim Spezialhändler über Kontakte (ruht mit den Heists). Zettel links unten: Plätze, Gewicht, Tempo, sichtbar. ')
    _IF = 'Klauen von Ausrüstung, Benutzen der Werkzeuge (Türen, Zäune, Tresore), Heists (ruhen, C7a vorläufig und nicht in dieser Probe), Kleidung, Bilder der Dinge, eigene Wohnungen (Spur A), Verkauf der Ausrüstung: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _BM = next(l for l in D['k3iv']['laeden'] if l['art'] == 'baumarkt'); _U1 = json.load(open('art/karte3/polizei2-daten.json'))['unterschlupfe'][0]
    _iv = [dict(n='Test: Inventar – Baumarkt (kaufen, Plätze, Gewicht)', x=_BM['x'], z=_BM['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_IS + 'Hier: der Eingang des Baumarkts %s (am Gehwegnetz, %s m neben der Mitte; werktags 7–18 Uhr, samstags 7–13 Uhr, sonntags zu). „500 DM bar dazu“, dann Brecheisen, Bohrmaschine, Seil kaufen: „Sichtbar“ zeigt sie (ohne Tasche); Tasche kaufen: nicht mehr sichtbar, 8 Plätze. „Platzhalter-Beute 10 kg (6 000 DM)“ zweimal (große Beute ab 5 000 DM nur mit Tasche; kleine Beute zählt nicht): Tempo sinkt, loslaufen.' % (_BM['id'], str(_BM['ersatz_m']).replace('.', ',')), fehlt=_IF),
           dict(n='Test: Inventar – Versteck am Markt (ablegen, Sturmhaube, verdächtig)', x=_U1['x'], z=_U1['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_IS + 'Hier: vor dem Versteck %s am Markt. Erst am Baumarkt eine Sturmhaube und ein Brecheisen kaufen („zum Baumarkt-Eingang“), dann „zum Versteck“: „alles hier ablegen“, „alles hier holen“. „Sturmhaube auf“ unter Leuten: Zettel „verdächtig gesehen“, Leute schauen her; Zettel „Reaktionen“ zeigt Meldungen.' % _U1['id'], fehlt=_IF)]
    D['orte'][1:1] = _iv
    # C9 Wurfwaffen (Auftrag 2026-11-30-0124-ausbau-c, Nachtlauf 30.11.): Kern, Läden (dieselbe Datei wie test/k3-wurf.cjs, F58) und Probe; zwei Sprungpunkte „Test: Wurfwaffen – …“
    KERN += '\n' + open('src/k3/wurf.js').read()
    D['k3wf'] = json.load(open('art/karte3/wurf-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/wurf_probe.js').read()
    _WS = ('Wurfwaffen (Probe, Paket C9, nach Vorschlag 30.11., kippbar): drei Wurfwaffen (Gattungen als Platzhalter) – Pfandflasche (eine volle Bierflasche; bis 15 m, 20 Punkte wie ein Schlag am nächsten Stehenden bis 1 m um den Aufschlag), '
           'Molli (bis 15 m; direkt 25 Punkte bis 1 m, dann brennt es 8 s im Umkreis von 2,5 m, jede Sekunde 10 Punkte; wer Feuer fängt, brennt 3 s weiter – auch du; Fassung 2), Granate (bis 25 m; zündet 3 s nach dem Wurf: bis 3 m 100 Punkte, dann weniger bis 0 bei 8 m – auch an dir; nicht durch Wände, nicht ins Auto). '
           'Geworfen wird in Blickrichtung auf den nächsten Läufer im Kegel von 10° (sonst 10 m geradeaus, bis vor eine Wand); der Wurf geht dorthin, wo er beim Wurf stand, streut bis 5 % der Weite und fliegt 15 m/s – wer sich wegbewegt, wird nicht getroffen. '
           'Eine Hand: mit der Wurfwaffe schlägt und schießt man nicht. Explosion und Brand zählen für Leute und Polizei wie Schüsse (man hört sie 150 m). Kaufen bis 3 m vor der Tür zur Öffnungszeit: Pfandflasche am Späti und im Getränkeladen (1,50 DM), Molli (5 DM) und Granate (150 DM) unter der Hand bei den Waffenhändlern; '
           'höchstens 6 / 8 / 8 Stück, Gewicht 0,9 / 0,9 / 0,6 kg je Stück im Inventar. Festnahme und Tod nehmen sie. Entwickler-Menü (H) → „Wurfwaffen (Probe)“. Zettel rechts oben: Hand, Stück, Ziel, was fliegt, Feuer. ')
    _WF = 'Wurfbogen, Kraft, Zielen mit der Maus, Aussehen von Flug, Scherben, Feuer und Explosion, Ton; Feuer, das sich ausbreitet; Treffer an Autos, Häusern, Polizei-Einheiten; Raketenwerfer, Flammenwerfer, Elektroschocker; Molli selbst bauen; leere Flaschen finden; Verdacht durch eine sichtbare Granate (kommt mit der Stufe „Ermittlung“): nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _SP = next(l for l in D['k3wf']['laeden'] if l['id'] == 'L127'); _HK = next(l for l in D['k3wf']['laeden'] if l['id'] == 'L007')
    _wf = [dict(n='Test: Wurfwaffen – Späti an der Meile (Pfandflaschen kaufen und werfen)', x=_SP['x'], z=_SP['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_WS + 'Hier: vor dem Späti %s an der Meile (täglich 10–24 Uhr). „200 DM bar dazu“, „Kaufen: Pfandflasche“ (1,50 DM in die Kasse des Ladens), „Wählen: Pfandflasche“, „Läufer in 10 m vor dich stellen“, „Werfen“: nach 0,7 s 20 Punkte, er flieht oder wehrt sich; fünf Flaschen hauen einen Gesunden um. Mit der Flasche in der Hand schlägt man nicht (Nahkampf: „geht nicht“).' % _SP['id'], fehlt=_WF),
           dict(n='Test: Wurfwaffen – Hafenkneipe (Molli und Granate)', x=_HK['x'], z=_HK['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_WS + 'Hier: vor der Hafenkneipe %s (Waffenhändler im Hinterzimmer, täglich 10–1 Uhr). „Entwickler: je 4 Stück“ oder kaufen (Granate 150 DM, Molli 5 DM, schwarz zuerst), „Wählen: Granate“, „Läufer in 10 m vor dich stellen“, „Werfen“: der Zettel zeigt, wann sie zündet (3 s); bis 3 m tot. Molli: das Feuer brennt 8 s, wer getroffen ist, brennt 3 s weiter – nicht hineinlaufen. Zettel „Reaktionen“: die Tat „Schüsse“.' % _HK['id'], fehlt=_WF)]
    D['orte'][1:1] = _wf
    # C10 Ermittlung (Auftrag 2026-11-30-0637-ausbau-c, Nachtlauf 30.11.): Kern und Probe; zwei Sprungpunkte „Test: Ermittlung – …“ (Kiosk nächst der Meile, Bank nächst der Meile; Türpunkte aus npc-daten.json)
    KERN += '\n' + open('src/k3/ermittlung.js').read()
    GELD_PROBE += '\n;' + open('tools/karte3/ermittlung_probe.js').read()
    _EN = json.load(open('art/karte3/npc-daten.json'))['laeden']; _EW = json.load(open('art/karte3/wirtschaft.json'))['laeden']
    def _e_laden(art):
        _l = [(((_EN[l['id']][0] - 500) ** 2 + (_EN[l['id']][1] - 1615) ** 2) ** 0.5, l['id']) for l in _EW if l['art'] == art and l['id'] in _EN and _EN[l['id']][2]]
        _i = min(_l)[1]; return dict(id=_i, x=_EN[_i][0], y=_EN[_i][1])
    _EK = _e_laden('kiosk'); _EB = _e_laden('bank')
    _ES = ('Ermittlung (Probe, Paket C10, nach den Antworten des Projektinhabers 29.11.; Zahlen nach Vorschlag 30.11., kippbar): die Stufe vor Fahndung Stufe 1. Sturmhaube oder Werkzeug allein: kein Problem. '
           'Verdächtig ist: vermummt 3 s vor einem offenen Laden stehen (bis 8 m, auch Bank und Post; vorbeigehen nicht) oder eine Waffe sichtbar in der Hand. Zeugen bis 20 m oder eine Streife melden es – das ist ein Hinweis (0 Punkte): '
           'eine Akte ([E] vor den Sternen, Platzhalter), 3 Spielstunden nach dem letzten Hinweis vorbei. Eine Streife fährt hin und schaut sich 60 s um; erkennt sie dich (Kleidung wie beschrieben oder vermummt), steigen die Beamten aus und kontrollieren dich 10 s: '
           'Schusswaffe, Ware oder große Beute (ab 5 000 DM) – Festnahme; Werkzeug, Sturmhaube, Messer – Hinweis in der Akte; sonst nichts. Über 15 m weggehen, wegfahren, hineingehen oder verdächtig vor ihren Augen: Stufe 1. Vorher den Ort verlassen oder umziehen und Sturmhaube ab: nichts. '
           'Entwickler-Menü (H) → „Ermittlung (Probe)“. Zettel oben: Akte, Streife, Kontrolle. ')
    _EF = 'Bestechen in der Kontrolle, hineingehen in Läden (keine Innenräume), Werkzeug an Türen, Polizisten zu Fuß als Figuren, Durchsuchen von Autos, Täterprofil über mehrere Taten (Spur A), Design des Zeichens, Sprüche, Ton: nicht in diesem Paket; Zettel und Knöpfe sind Platzhalter.'
    _er = [dict(n='Test: Ermittlung – Kiosk an der Meile (vermummt warten, Kontrolle)', x=_EK['x'], z=_EK['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_ES + 'Hier: vor dem Kiosk %s. „Sturmhaube geben und aufsetzen“, „Streife hierher“, 3 s stehen bleiben: Zettel „verdächtiges Verhalten“, dann [E]; „Sturmhaube ab“ – die Streife erkennt dich an der Kleidung, die Beamten kommen, Kontrolle 10 s: „Hinweis in der Akte“ (Sturmhaube in der Tasche). Mit „Pistole in die Hand“ stattdessen: Stufe 1.' % _EK['id'], fehlt=_EF),
           dict(n='Test: Ermittlung – Bank (vermummt davor, weglaufen)', x=_EB['x'], z=_EB['y'], blick=0, fest=1, neu=1, k='Neu zum Testen',
                soll=_ES + 'Hier: vor der Bank %s (werktags 7–18:30 offen). Vermummt davor stehen, eine Streife kommt; in der Kontrolle über 15 m weggehen: Stufe 1 (Zettel „Polizei“). Oder vorher weggehen und umziehen: nichts passiert.' % _EB['id'], fehlt=_EF)]
    D['orte'][1:1] = _er
# AUSBAU-C Ende
_ges_merke('C')   # AUSBAU-GESAMT
# AUSBAU-D Anfang (Spur D „Stadtdesign“, Auftrag 2026-11-29-1537-stadtdesign): nur mit AUSBAU_D=1 → Probe-Spieldatei dist/der-block-karte3-probe-d.html; nie die Hauptspieldatei.
# Sprungpunkte „Test: Stadt – …“ an den neuen Stellen der Versorgung (Banken, Automaten, Post, Lebensmittel, Läden, Wachen, Telefonzellen, Wohlhabende); nur Lage und Zettel-Text, keine neuen Bauten.
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1' and os.environ.get('AUSBAU_D') == '1':
    for _o in D['orte']:                                               # „Neu zum Testen“ zeigt in dieser Probe nur die Punkte der Spur D
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Getestet (Gamedesign-Läufe)'; _o['neu'] = 0
    _LD = {l['id']: l for l in json.load(open('art/karte3/stadt-haeuser/laeden.json'))['laeden']}
    _VS = ('Stadtdesign (Spur D, Probe): Versorgung nach Bewohnern und Fußwegen (Messung tools/karte3/pruef_versorgung.py, Bauzettel docs/plan/bauzettel-versorgung-ab.md). '
           'Neue Stellen liegen im Erdgeschoss bestehender Häuser an Ecke, Haupt- oder Sammelstraße (SB10); Namen in eckigen Klammern sind Platzhalter (Name fehlt). Im Rohbau ist ein Laden nur als Tür zu sehen; '
           'Geldautomaten sind unsichtbar (Zettel „Geld“ bis 3 m davor). ')
    _VF = 'Schilder, Fronten, Innenräume, Namen: später (Namen fragt der Projektinhaber); Ärzte, Schulen, Kirchen fehlen der Karte (Auftrag an den Karten-Chat).'
    _dn = []
    def _vor_laden(lid):
        h = _LH.get(lid)
        if not h or h not in _GT: return None
        return _vor_tuer(dict(haus=h))
    def _erste(f):
        c = [l for l in _LD.values() if f(l) and _vor_laden(l['id'])]
        return min(c, key=lambda l: math.dist((l['x'], l['y']), START[:2])) if c else None
    for _n, _f, _was in (
            ('Bank Schweinspart (neue Stelle, Nordvorstadt)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'bank' and l.get('name') == 'Schweinspart' and l['viertel'] == 'Nordvorstadt',
             'neue Sparkassen-Stelle mit dem Schild der beschlossenen Kette; Automat an der Tür, Konto des Spielers (gebührenfrei), Schalter.'),
            ('Bank [Platzhalter] (Genossenschaftsbank)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'bank' and l.get('gruppe') == 'genossenschaft',
             'neue Bank ohne Namen (Platzhalter); fremder Automat (4 DM Gebühr).'),
            ('Großbank am Markt [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] == 'bank' and l.get('gruppe') == 'geschaeftsbank',
             'eine der Banken im Kern um den Markt (Großbank, Platzhalter); Automat an der Tür (fremde Bank).'),
            ('Postamt [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] == 'post', 'neues Postamt (Platzhalter, ohne Automat); 1 je 6 833 Bewohner (Planziel der Post 1996, WD8), Fußweg höchstens 2 000 m.'),
            ('Bank in der Platte', lambda l: l.get('ausbau') == 'D' and l['art'] == 'bank' and l['viertel'].startswith('Platte'), 'Bank im Erdgeschoss eines Riegels neben der Ladenzeile.'),
            ('Supermarkt [Platzhalter] (Nordvorstadt)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'supermarkt' and l['viertel'] == 'Nordvorstadt',
             'neuer Lebensmittelmarkt im Erdgeschoss (Platzhalter); vorher hatte die Nordvorstadt (31 457 Bewohner) keinen.'),
            ('Bekleidung im Kern [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] in ('klamotten', 'schuhe'),
             'neues Bekleidungs- oder Schuhgeschäft in der Innenstadt um den Markt (zentrenrelevant; 1 je 2 130 bzw. 7 100 Bewohner, Brandenburg 1993).'),
            ('Drogerie [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] == 'drogerie', 'neue Drogerie (1 je 13 000 Bewohner, Brandenburg 1993).'),
            ('Apotheke [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] == 'apotheke', 'neue Apotheke (1 je 5 000 Bewohner, Rostock 1997).'),
            # Lauf 3 (Antworten b, c, f, d und D6b; Bauzettel docs/plan/bauzettel-antworten-ab.md, -wohngebiet-ab.md)
            ('Eckladen [Platzhalter] (Nordvorstadt)', lambda l: l['art'] == 'eckladen' and l['viertel'] == 'Nordvorstadt',
             'kleiner Lebensmittelladen im Eckhaus an einer Wohnstraße (80–200 m², Vorbild Konsum/HO; neue Art, Antwort f); 1 je 4 000 Bewohner im Altbau, 150 m zum nächsten Lebensmittelladen.'),
            ('Einkaufsstraße im Kern (Bekleidung nebeneinander)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'klamotten' and any(m['art'] in ('klamotten', 'schuhe') and m['id'] != l['id'] and math.dist((m['x'], m['y']), (l['x'], l['y'])) < 50 for m in _LD.values()),
             'Bekleidung und Schuhe dürfen im Kern nebeneinander liegen (Antwort c); volle Dichte 1 je 2 130 mit Kundschaft aus dem Umland (Antwort d).'),
            ('Reisebüro [Platzhalter] (Nordvorstadt)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'reisebuero' and l['viertel'] == 'Nordvorstadt',
             'neues Reisebüro (1 je 6 100 Bewohner, Nationalatlas Bd. 10); vorher hatte die Nordvorstadt keines.'),
            ('Gaststätte Platte Ost [Platzhalter]', lambda l: l.get('ausbau') == 'D' and l['art'] == 'kneipe' and l['viertel'] == 'Platte Ost',
             'Wohngebietszentrum der Platte: Gaststätte, Fleischer, Bäcker (Goldene Kruste), Post im Erdgeschoss der Riegel an der Ladenzeile (WD24).'),
            # Lauf 4 (Rundgang über die ganze Stadt, Bauzettel docs/plan/bauzettel-rundgang-ab.md)
            ('Fußgängerzone (Bekleidung, Fassung 7)', lambda l: l.get('ausbau') == 'D' and l['art'] in ('klamotten', 'schuhe') and '(Fußgängerzone)' in (l.get('strasse') or ''),
             'Bekleidung und Schuhe zuerst an der Fußgängerzone und am Markt, dann an Haupt- und Sammelstraßen, Gassen erst zuletzt (WD33); vorher lagen 8 von 12 Schuhläden in Gassen.'),
            # Lauf 5 (Nachtauftrag 30.11., Paket N1, Bauzettel docs/plan/bauzettel-fachhandel-ab.md)
            ('Fleischer [Platzhalter] (neu, Lauf 5)', lambda l: l.get('ausbau') == 'D' and l['art'] == 'fleischer' and '22 100' in (l.get('quelle_d') or ''),
             'neuer Fleischer an Haupt- oder Sammelstraße oder im Eckhaus an der Einmündung einer Nebenstraße (1 je 3 700 Bewohner – Meisterbetriebe 1996, schwache Quelle; vorher 13 für die Stadt, 1 je 6 300); Bäcker bleiben 13 (Goldene Kruste, entschieden).')):
        _l = _erste(_f)
        if not _l: continue
        _x, _y, _b = _vor_laden(_l['id'])
        _dn.append(dict(n='Test: Stadt – ' + _n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_VS + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['viertel'] + ') – ' + _was, fehlt=_VF))
    # Lauf 5 (Paket N2, Bauzettel docs/plan/bauzettel-fachaerzte-ab.md): Zahnarzt, Facharzt, Gesundheitszentrum – nur Daten (aerzte-d.json), kein Bau
    _AE = json.load(open('art/karte3/aerzte-d.json'))['praxen'] if os.path.exists('art/karte3/aerzte-d.json') else []
    for _art, _n, _was in (('zahnarzt', 'Zahnarztpraxis (nur Daten)', 'Zahnarztpraxis im 1. Obergeschoss (1 je 1 560 Bewohner, Brandenburg 2000, freie Praxis); die Figur sieht nur das Wohnhaus.'),
                           ('facharzt', 'Facharztpraxis (nur Daten)', 'Facharztpraxis im 1. Obergeschoss (1 je 1 357 Bewohner, Brandenburg 2000; 30 % im Kern nächst dem Markt); Fachrichtungen offen.')):
        _c = [p_ for p_ in _AE if p_.get('art') == _art and p_.get('haus') in _GT]
        if not _c: continue
        _p = min(_c, key=lambda p_: (math.dist((p_['x'], p_['y']), START[:2]), p_['id'])); _x, _y, _b = _vor_tuer(dict(haus=_p['haus']))
        _dn.append(dict(n='Test: Stadt – ' + _n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_VS + 'Hier: ' + _p['id'] + ' (' + _p['viertel'] + ', Haus ' + _p['haus'] + ') – ' + _was, fehlt=_VF))
    for _p in [p_ for p_ in _AE if p_.get('art') == 'poliklinik'][:1]:
        _dn.append(dict(n='Test: Stadt – Gesundheitszentrum (ehemalige Poliklinik, nur Daten)', x=round(_p['x'], 1), z=round(_p['y'], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen',
                        soll=_VS + 'Hier: ' + _p['id'] + ' an der Zufahrt des Krankenhauses (Plattenstraße, Nordvorstadt) – Gesundheitszentrum (ehemalige Poliklinik) mit 5 angestellten Ärzten (Brandenburg 2001: 31 Zentren, 141 Ärzte). Ein eigenes Gebäude ist ein Auftrag für den Karten-Chat.', fehlt=_VF))
    _PDD = json.load(open('art/karte3/polizei-daten.json'))
    for _w in _PDD['wachen'][1:]:
        _x, _y, _b = _vor_tuer(dict(haus=_w['haus']))
        _dn.append(dict(n='Test: Stadt – zweite Wache (Polizeistation, nur Daten)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen',
                        soll=_VS + 'Hier: Haus ' + _w['haus'] + ' – zweite Wache in den Daten (1 Revier oder Station je rund 52 000 Bewohner). Die Kerne Polizei I/II benutzen bisher nur die erste Wache am Bahnhof (Frage an den Projektinhaber).', fehlt=_VF))
    _tz = sorted(_PDD['telefone'], key=lambda t: math.dist((t[1], t[2]), START[:2]))[:1]
    for _t in _tz:
        _dn.append(dict(n='Test: Stadt – Telefonzelle mit Halteplatz', x=round(_t[1] + 1.5, 1), z=round(_t[2], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen',
                        soll=_VS + 'Hier: Telefonzelle nahe dem Start – jede Zelle hat jetzt einen Bordsteinplatz bis 40 m (außer der Pflicht-Zelle am Markt, Fußgängerzone); „Taxi rufen“ (Taxi-Probe) holt ein Taxi hierher.', fehlt=_VF))
    _wh = [h for h in D['k3w']['haeuser'] if h['s'] == 'wohlhabend' and h['v'] == 'Ostvorstadt' and h['id'] in _GT]
    if _wh:
        _h = min(_wh, key=lambda h: (math.dist((h['x'], h['y']), (1627, 1705)), h['id'])); _x, _y, _b = _vor_tuer(dict(haus=_h['id']))
        _dn.append(dict(n='Test: Stadt – wohlhabendes Haus am Teich', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen',
                        soll=_VS + 'Hier: Haus ' + _h['id'] + ' (Ostvorstadt, am Stadtteich) – wohlhabende Bewohner (Schicht in den Daten der Wirtschaft): die 5 % Wohlhabenden wohnen jetzt am Teich (50 %, zuerst Häuser mit großen Wohnungen), in der Siedlung der 30er (25 %) und verstreut um Markt und Kirche (25 %) statt zufällig über Altstadt und Nordvorstadt. Villen als eigene Bauform fehlen (Karten-Chat).', fehlt=_VF))
    # Lauf 6 (30.11., N7, Bericht art/karte3/probe-versorgung/kerne-ursachen-d.txt): Stellen, an denen Prüfungen anderer Kerne rot sind – nur Lage, nichts gebaut
    for _lid, _n, _was in (('L343', 'Anlieferung nur an der Wohnstraße (Supermarkt L343)', 'die Lkw-Plätze dieses Markts liegen nur an Wohnstraßen (dort darf ein Lkw parken, aber nicht starten; auf Fassung 9b streifte ein Lkw an einer Wohnstraße beim Einparken ein Auto – Lieferwagen L10). 11 der 15 neuen Märkte haben kein Lkw-Platzpaar an einer Sammelstraße – Frage (o), Ladezonen.'),
                           ('L352', 'Markt ohne Lkw-Platz (L352)', 'kein Platzpaar für einen Lkw bis 60 m: hier erscheint nie ein Lieferwagen („kein_platz“, gewollt). Ladezone wäre ein Auftrag an Karten-Chat und Spur B.'),
                           ('L349', 'Markt im großen Haus (ab 500 m², N10)', 'neue Lebensmittelmärkte nur noch in Häusern mit Erdgeschoss ab 500 m² brutto (rund 400 m² Verkaufsfläche, WD15/WD51); vorher standen 12 von 18 in Häusern mit 223–393 m². Jetzt 15 neue Märkte (seit N11b vor den Banken gesetzt); 5 Märkte ohne Platz, alle ohne Haus ab 500 m² an der Hauptlage mit Abstand (3 in der Altstadt).'),
                           ('L297', 'Bahnhofstraße (nur leere Läden)', 'die Bahnhofstraße hat an Haupt-/Sammelstraßen des Bahnhofsviertels nur zwei leere Läden (L297, L298); neue Läden dort teilen die Häuser (LD8) – Auftrag an den Karten-Chat.')):
        _l = _LD.get(_lid)
        if not _l or not _vor_laden(_lid): continue
        _x, _y, _b = _vor_laden(_lid)
        _dn.append(dict(n='Test: Stadt – ' + _n, x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_VS + 'Hier: ' + (_l.get('name') or _l['art']) + ' (' + _l['id'] + ', ' + _l['viertel'] + ') – ' + _was, fehlt=_VF))
    _dn.append(dict(n='Test: Stadt – Zeuge bei 1300/2000 (Polizei I P5)', x=1306.5, z=1995.4, blick=0.0, fest=1, neu=1, k='Neu zum Testen',
                    soll=_VS + 'Hier: Ort des Falls „Raub“ der Prüfung Polizei I (P5). Nächste Telefonzelle 165 m Fußweg (vorher 131 m); der Zeuge kommt im Test nicht vor dem Ende der Fahndung an. Weg zur Zelle für die ganze Stadt: halber Weg 76 m, 90 % 145 m (wie vorher).', fehlt=_VF))
    D['orte'][1:1] = _dn
# AUSBAU-D Ende
_ges_merke('D')   # AUSBAU-GESAMT
# AUSBAU-E Anfang: Innenräume (Auftrag 2026-11-29-2319-ausbau-e) – nur mit INNEN=1 (Probe-Spieldatei), sonst bleibt die Ausgabe byte-gleich
if os.environ.get('INNEN') == '1':
    import innen_probe as _IP
    _IP.daten(D, K)
# AUSBAU-E Ende
_ges_merke('E')   # AUSBAU-GESAMT
# AUSBAU-GESAMT Anfang: alle neuen Punkte der Spuren in „Neu zum Testen“, je Spur der erste Punkt oben (Reihenfolge A, B, C, D, E), danach die Spuren der Reihe nach
if len(_GES_AN) >= 2:
    _ges_spur = {n: s for s in 'ABCDE' if s in _GES_AN for n in _GES_NEU.get(s, [])}
    _ges = [o for o in D['orte'] if o['n'] in _ges_spur]; _rest = [o for o in D['orte'][1:] if o['n'] not in _ges_spur]
    for o in _ges: o['k'] = 'Neu zum Testen'; o['neu'] = 1
    _kopf = [next(o for o in _ges if _ges_spur[o['n']] == s) for s in 'ABCDE' if any(_ges_spur[o['n']] == s for o in _ges)]
    _folge = _kopf + [o for s in 'ABCDE' for o in _ges if _ges_spur[o['n']] == s and o not in _kopf]
    D['orte'] = D['orte'][:1] + _folge + _rest
    print('Gesamt-Probe: Neu zum Testen ' + ', '.join('%s %d' % (s, sum(1 for o in _ges if _ges_spur[o['n']] == s)) for s in 'ABCDE' if s in _GES_AN))
# AUSBAU-GESAMT Ende
# SPIELFASSUNG Anfang: Sprungpunkte der Spielfassung (Regel 16) – je Ortsart der Spiel-Schicht der nächste Ort zum Start; nur sie stehen in „Neu zum Testen“
if os.environ.get('SPIEL') == '1':
    _st = D['orte'][0]; _sx, _sy = _st['x'], _st['z']
    for _o in D['orte']:
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Proben (vor der Spielfassung)'
        _o['neu'] = 0
    def _naechst(liste): return min(liste, key=lambda q: math.hypot(q[0] - _sx, q[1] - _sy)) if liste else None
    _L = D['k3w']['laeden']; _tuer = lambda l: (l['tuer'] or [l['x'], l['y']]) if l.get('tuer') else [l['x'], l['y']]
    def _vor(l):                                                       # 3 m vor der Tür, Blick zur Tür (sonst steht die Kamera in der Wand)
        tx, ty = _tuer(l); dx, dy = tx - l['x'], ty - l['y']; d = math.hypot(dx, dy)
        if d < 0.5:                                                    # ohne Tür in den Daten: der nächste Gehwegpunkt, Blick zum Laden
            gx, gy = min(D['k3f']['punkte'], key=lambda q: math.hypot(q[0] - l['x'], q[1] - l['y'])); return (gx, gy, l['x'], l['y'], l.get('name') or l['art'])
        return (tx + 3 * dx / d, ty + 3 * dy / d, tx, ty, l.get('name') or l['art'])
    def _laden(art=None, ids=None): return _naechst([_vor(l) for l in _L if (art is None or l['art'] == art) and (ids is None or l['id'] in ids)])
    _halte = [(h['sx'], h['sy'], h['sx'], h['sy'] - 1, 'Bushaltestelle mit Automat') for _li in D['k3oe']['linien'] for h in (_li.get('halte') or []) if h.get('automat') and 'sx' in h]
    _spo = [('Kiosk (Kurier, Arbeit, Überfall)', _laden('kiosk')), ('Werkstatt (Reparieren, Lackieren)', _laden('werkstatt')), ('Autohändler', _laden('autohaendler')),
            ('Waffenhändler', _laden(ids={h['id'] for h in D['k3sw']['haendler']})), ('Apotheke (Verband)', _laden('apotheke')), ('Imbiss (Essen)', _laden('imbiss')),
            ('Krankenhaus', (D['k3lb']['krankenhaus']['x'], D['k3lb']['krankenhaus']['y'], D['k3lb']['krankenhaus']['x'], D['k3lb']['krankenhaus']['y'] - 1, 'Krankenhaus')),
            ('Bushaltestelle mit Automat', _naechst(_halte)), ('Telefonzelle', _naechst([(z['x'], z['y'], z['x'], z['y'] - 1, 'Telefonzelle') for z in D['k3tf']['zellen']])),
            ('Haus mit Innenraum', _naechst([(o['x'], o['z'], o['x'] + math.sin(o['blick']), o['z'] - math.cos(o['blick']), o['n']) for o in D['innen']['orte'] if 'vor der Tür' in o['n']]))]
    _SPS = 'Spielfassung (Auftrag 2026-12-03-1353-spielfassung): hier mit L das Aktionsmenü öffnen. '
    D['orte'][1:1] = [dict(n='Test: Spiel – ' + _t, x=round(_q[0], 1), z=round(_q[1], 1), blick=round(math.atan2(_q[2] - _q[0], -(_q[3] - _q[1])), 2), fest=1, neu=1, k='Neu zum Testen',
                           soll=_SPS + 'Ort: ' + str(_q[4])) for _t, _q in _spo if _q]
# SPIELFASSUNG Ende
# SPIELFASSUNG Anfang: Texturen aus dem Welt-Kit (art/welt/kit, fal 13./14.11.) – nur mit SPIEL_KIT=1 (Probe, Regel 18: erst 5 Stellen, dann Stadt).
# Der Motor kann sie seit Karte 2 (D.kit, D.fas: je Bauart Fassade und Abtönung); Zuordnung wie tools/welt_bau.py (_FAS, _TON), dazu die Bauarten, die es nur in Karte 3 gibt
if os.environ.get('SPIEL_KIT') == '1':
    import base64 as _b64
    _FAS3 = dict(altbau='f_altbau', hinterhaus='f_altbau', kern='f_kern', mitte='f_mitte', einfach='f_einfach', bude='f_einfach', imbiss='f_einfach', platte='f_platte',
                 halle='f_halle', schuppen='f_halle', kesselhaus='w_beton', damm='b_wiese', bruecke='w_beton', bahnbruecke='w_beton', stuetze='w_beton', mauer='w_beton',
                 gelaender='w_beton', stuetzmauer='w_beton', stationsdach='w_beton', bahnhof='f_kern', backstein='f_halle', blech='f_halle', beton='w_beton', gelbklinker='f_mitte')
    _TON3 = dict(hinterhaus=[.86, .84, .82], schuppen=[.8, .74, .7], bude=[.95, .9, .78], imbiss=[1.0, .92, .76], kesselhaus=[1.12, 1.1, 1.06], damm=[.9, .94, .84], bahnbruecke=[.74, .7, .68],
                 mauer=[.92, .8, .72], stationsdach=[.62, .66, .64], gelaender=[.45, .47, .5], stuetzmauer=[.95, .93, .9], blech=[.78, .8, .84], gelbklinker=[1.08, 1.0, .8])
    D['kit'] = {f[:-5]: 'data:image/webp;base64,' + _b64.b64encode(open('art/welt/kit/' + f, 'rb').read()).decode() for f in sorted(os.listdir('art/welt/kit')) if f.endswith('.webp')}
    D['fas'] = [[_FAS3.get(a, 'f_mitte'), _TON3.get(a, [1, 1, 1])] for a in D['arten']]
# SPIELFASSUNG Ende
# SPIELFASSUNG Anfang: Bilder aus „Generierte Visuals“ (Auftrag 2026-12-03-2003-bilder-einbauen, Bauzettel docs/plan/bauzettel-bilder-einbauen.md) – nur mit SPIEL_KIT=1 und
# SPIEL_BILDER=probe (Häuser bis 70 m um 6 Probestellen, Regel 18) oder SPIEL_BILDER=stadt. Bilder liegen in art/spiel/ (Herkunft: art/spiel/HERKUNFT.md).
# Fassade je Haus fest aus der Haus-Kennung (Flügel eines Hauses gleich), Auswahl nach Bauart und Gebiet; Fachwerk nur, wo die Karte fachwerk trägt.
_SB = os.environ.get('SPIEL_BILDER')
if _SB and os.environ.get('SPIEL_KIT') == '1':
    import base64 as _b64
    _url = lambda pf: 'data:image/webp;base64,' + _b64.b64encode(open(pf, 'rb').read()).decode()
    _ALT = ['altbau_ocker', 'altbau_rot', 'altbau_mint', 'altbau_bogen']
    _SB_FAS = dict(altbau=['f2_' + a for a in _ALT] + ['f2_' + a + '_e' for a in _ALT],
                   kern=['f2_fachwerk', 'f2_fachwerk_e', 'f2_kiez_backstein', 'f2_kiez_ocker', 'f2_altbau_bogen', 'f2_altbau_bogen_e', 'f2_altbau_rot', 'f2_altbau_rot_e'],
                   mitte=['f2_altbau_ocker_e', 'f2_altbau_rot_e', 'f2_altbau_mint_e', 'f2_kiez_backstein', 'f2_kiez_ocker'],
                   einfach=['f_einfach', 'f2_kiez_ocker', 'f2_kiez_backstein'], platte=['f2_platte', 'f2_platte_e'],
                   halle=['f2_halle', 'f2_halle_e'], hinterhaus=['f2_kiez_backstein'], schuppen=['f2_halle_e'])      # nach dem zweiten Prüfer: keine Container als Hauswand, kein Glas, Speicher nur Backstein
    _DRECK = {}                                                                         # Anteil der verdreckten Fassung (_e): überall rund die Hälfte (Kollege 03.12., 20:55: „Mehr Dreck, rund die Hälfte“)
    _SB_ORTE = [(1262, 1644), (1062, 642), (1615, 1491), (500, 1615), (1386, 401), (600, 1780)]               # Probe: Altstadt, Gründerzeit Nord, Ostvorstadt, Meile, Platte Ost, Hafen West
    import hashlib as _hl
    _HJ = {}                                                                            # je Haus und Bauart des Körpers (ein Haus kann Oberlichter, Geländer u. a. tragen)
    for _k in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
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
            if h['fw'] and os.environ.get('SPIEL_BILDER_GEGENPROBE') != 'fachwerk': return ['f2_fachwerk' + e, 'f2_fachwerk' + ('' if e else '_e')]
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
    _probe = lambda h: any(math.hypot(mx - x, my - y) <= 70 for mx, my in h['m'] for x, y in _SB_ORTE)
    _VN = sorted({h['viertel'] or '?' for h in _HJ.values()}); D['viertelN'] = _VN
    D['fasH'] = []; _FI = {}; _gebraucht = set()
    for _i, _hh in enumerate(HAUS):
        _b = K['koerper'][_hh['nr'] - 100001]; _hid = _b.get('haus'); _h = _HJ.get((_hid, _b['art'])) if _hid else None
        if not _h or (_SB == 'probe' and not _probe(_h)): continue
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
    # Menü L und Hände (spiel_bilder.js): Ladenbild je Ladenart, Bild je Automodell (Auswahl des Kollegen „Vorschlag so“), Waren je Menütext, Hände je Waffe
    _LADEN = dict(kiosk='laden_bude', spaeti='laden_bude', autohaendler='laden_autos', waffen='laden_waffen', krankenhaus='laden_klinik', baumarkt='laden_baumarkt', mixtape='laden_kopier')
    # Werkstatt (modernes Auto) und Apotheke (Arztzimmer) vorerst ohne Bild – leeres Blatt (Kollege 03.12., „Werkstatt/Apotheke als Blatt“)
    _AUTO = dict(rostlaube='auto_klammer', kiste='auto_kiste', boombox_van='auto_van', schlitten='auto_limo', turbo_gt='auto_sport')
    _WARE = [['Verband', 'ware_verband'], ['Kleidung', 'ware_jacke'], ['Lackieren', 'ware_farbe'], ['Tuning: motor', 'ware_motor'], ['Tuning: bremsen', 'ware_bremse'],
             ['Tuning: reifen', 'ware_reifen'], ['Tuning: panzer', 'ware_panzerplatte'], ['Tuning: nitro', 'ware_nitro'], ['Sturmhaube', 'ware_sturmhaube'], ['Kurier', 'ware_tasche']]
    _HAENDE = ['faust', 'baseball', 'messer', 'machete', 'schlagring', 'pistole', 'revolver', 'mp', 'flinte', 'abgesaegt', 'kalasch', 'sniper', 'granate', 'flasche', 'lenkrad', 'kippe']
    D['spielBild'] = {}
    for _k in set(_LADEN.values()): D['spielBild'][_k] = _url('art/spiel/laden/' + _k[6:] + '.webp')
    for _k in _AUTO.values(): D['spielBild'][_k] = _url('art/spiel/auto/' + _k[5:] + '.webp')
    for _r, _k in _WARE: D['spielBild'][_k] = _url('art/spiel/ware/' + _k[5:] + '.webp')
    for _k in _HAENDE: D['spielBild']['hand_' + _k] = _url('art/spiel/hand/' + _k + '.webp')
    D['spielBildRegeln'] = dict(FASSADEN=_SB_FAS, LADEN=_LADEN, AUTO=_AUTO, WARE=_WARE)
    if os.environ.get('F2_GEGENPROBE') == '1': D['f2Gegenprobe'] = 1          # MH-M F2: Gegenprobe – Hand im Auto wie vor dem Fix (test/k3-lenkrad-welt.cjs --gegenprobe)
# SPIELFASSUNG Ende
# SPIELFASSUNG Anfang: Fassaden-Raster (Auftrag 2026-12-06-1638-raster, Bauzettel docs/plan/bauzettel-raster.md) – nur mit SPIEL_KIT=1 und
# SPIEL_RASTER=probe (Körper bis 45 m um 5 Probestellen, Regel 18; Bilder der Stilprobe nur an Altbau/Mitte) oder SPIEL_RASTER=stadt (überall, nur Platzhalter).
# Vorbild: architektur.md Abschnitt 1 (Achse 3 m, Erdgeschoss Altbau 4,2 m, Nachkrieg 3,3 m, Platte 2,8 m) und Abschnitt 4 (Eingang in dem Feld, in dem die Karte ihn hat).
# Straßenseite einer Wand: 1 m vor der Wandmitte liegt Straßenraum (stand-l2.json, SB15). Türen und Läden werden der nächsten Wand des eigenen Hauses zugeordnet (Messung 06.12.:
# alle 127 Ladentüren und 471 Haustüren, die nicht an „ihrem“ Körper liegen, liegen höchstens 0,5 m von einem anderen Körper desselben Hauses).
_SR = os.environ.get('SPIEL_RASTER')
if _SR and os.environ.get('SPIEL_KIT') == '1':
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
    _GTJ = json.load(open('art/spiel/grundteile/grundteile.json')) if os.path.exists('art/spiel/grundteile/grundteile.json') and os.environ.get('SPIEL_GRUNDTEILE', '1') == '1' else None   # Grundteile (tools/karte3/grundteile.py, Nacht 07.12.)
    if _GTJ: _RKEYS += [_q for _q in _GTJ['felder'] if not _q.startswith('b_')]
    _GSATZ = {_a: _GTJ['saetze'][_n] for _n in (_GTJ['saetze'] if _GTJ else {}) for _a in _GTJ['saetze'][_n]['arten']}
    import zlib as _rz32
    _RHK = {}
    _RHJ = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
    for _k in _RHJ['koerper']: _RHK[(_k.get('haus'), json.dumps(_k['p']))] = _k
    _RHKL = {_l: True for _k in _RHJ['koerper'] if _k.get('laden_leer') for _l in (_k.get('laeden') or [_k.get('laden')]) if _l}   # leerstehende Läden (Hausdaten)
    _RWL = {_l['id']: _l for _l in D['k3w']['laeden']} if D.get('k3w') else {_l['id']: _l for _l in json.load(open('art/karte3/wirtschaft.json'))['laeden']}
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
    if _SR == 'probe':                                                               # Sprungpunkte „Test: Raster – …“ (Neu zum Testen); die Spiel-Orte rücken in eine eigene Gruppe
        for _o in D['orte']:
            if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Spielfassung (Orte)'; _o['neu'] = 0
        _SRx = _RMP([_RPo(_r[0], _r[1:]) for _r in json.load(open('art/karte3/geo/stand-l2.json'))['strassenraum']]).buffer(-2.5)   # wie haeuser_probe.py: Punkt mitten auf Gehweg oder Fahrbahn
        _neu = []
        for _n, x, y in _RORTE:
            q = _rops.nearest_points(_SRx, _RPt(x, y))[0]
            _neu.append(dict(n='Test: Raster – ' + _n, x=round(q.x, 1), z=round(q.y, 1), blick=round(math.atan2(x - q.x, -(y - q.y)), 2), fest=1, neu=1, k='Neu zum Testen',
                             soll='Fassaden-Raster (Auftrag 2026-12-06-1638-raster): Felder zu rund 3 m; Haustür, Ladenfront und Schaufenster an der Stelle aus der Karte; '
                                  'Altbau mit den Bildern der Stilprobe, sonst Platzhalterfarben (Obergeschoss grau, Fenster hell, Tür braun, Laden rot, Schaufenster orange, Sockel dunkelgrau, Gesims graubraun, vorgemerkte Haustür braun-violett gestreift, Wand der Durchfahrt hell). '
                                  'Probe 2: Erdgeschoss mit Sockel und Gesims (unten in der Mitte umschaltbar: ohne, A, B, C), Achsen 2,5–3,6 m, Eckpfeiler 0,5 m an der Straßenecke, Tür und Durchfahrt als Feld mit Mauer und Sturz, Durchfahrt mit Decke.'))
        D['orte'][1:1] = _neu
    D['rasterLaeden'] = sorted({_l['id'] for _v in D['rasterPruef'].values() for _l in _v.get('laeden', [])})
    D['rasterStat'] = dict(_rz); print('Raster (%s): ' % _SR + json.dumps(_rz, ensure_ascii=False) + ' Wandarten ' + json.dumps(_rart))
# SPIELFASSUNG Ende
# SPIELFASSUNG Anfang: Autos als Bild (Auftrag 2026-12-07-0040-nacht, Freigabe 00:40; Optik-Plan Schritt 2 „Autos und Leute“: Wagen statt Kästen, 1996 Ost neben West,
# stumpfer Lack und Rost wie Referenz 3). Drei Ansichtsblätter (fal, art/spiel/autos/HERKUNFT.md) als Atlas: Seite, Draufsicht, Front, Heck; Rand transparent.
# Gilt im Verkehr Karte 3 und für geparkte Wagen; Laster (über 6,5 m) und Zweiräder (unter 2,5 m) bleiben Kästen. ?autobild=0 schaltet ab (Vergleich, Gegenprobe).
if os.environ.get('SPIEL_KIT') == '1' and os.path.exists('art/spiel/autos/autos.json') and os.environ.get('SPIEL_GRUNDTEILE', '1') == '1':
    import base64 as _ab64
    _AJ = json.load(open('art/spiel/autos/autos.json'))
    D['autobild'] = {_k: dict(kab=_v['kabine'], haube=_v['haube'], heck=_v['heckh'], vs=_v['vorn_seite'], vo=_v['vorn_oben'], S=_v['seite_px'], O=_v['oben_px'], F=[0, 684, 512, 1024], R=[512, 684, 1024, 1024]) for _k, _v in _AJ.items()}
    for _k in _AJ: D['kit']['a_' + _k] = 'data:image/webp;base64,' + _ab64.b64encode(open('art/spiel/autos/%s.webp' % _k, 'rb').read()).decode()
    # MH-H F1 (Auftrag 2026-12-09-0249-f1): fahrbare Wagen auch als Bild; Sprungpunkt am Startwagen (karren[0], 3 m dahinter: F reicht 3,4 m)
    if D.get('autos'):
        _fa = D['autos'][0]; _ffx, _ffy = math.sin(_fa[2]), -math.cos(_fa[2])
        D['orte'].insert(1, dict(n='Test: Auto-Bild – einsteigen', x=round(_fa[0] - _ffx * 3, 1), z=round(_fa[1] - _ffy * 3, 1), blick=round(_fa[2], 2), auto=[_fa[0], _fa[1], _fa[2]], fest=1, neu=1, k='Neu zum Testen',
            soll='Behoben (Fehler 09.12., 01:18, Okay 01:19): der Wagen vor dir ist gezeichnet wie der Verkehr. F einsteigen, losfahren, bremsen: er bleibt gezeichnet (Kamera hinter der Figur und von oben), beim Bremsen und in Kurven neigt sich die Zeichnung mit. Danach einen Wagen aus dem Verkehr klauen: auch er bleibt gezeichnet.',
            fehlt='Laster über 6,5 m und Zweiräder bleiben Kästen (wie im Verkehr); Bilder der drei Modelle noch nicht abgenommen (Befunde Nacht 07.12., „erstmal egal“); in der Ego-Sicht wird der eigene Wagen nicht gezeichnet.'))
# SPIELFASSUNG Ende
# MH-L Sprungpunkte Anfang (Auftrag 2026-12-09-1348-licht, Regel 16): „Test: Licht …“ mit Feld lichtUhr (licht_schicht.js stellt beim Sprung die Uhr vorwärts auf diese Stunde).
# Kein Licht-Punkt liegt genau auf dem Start (sonst stellt jeder Sprung zum Start die Uhr, Befund 29). Orte gemessen in der Probe 09.12.: Start 1075/1140, Laterne 1085,8/1141,8 (Nachbar 1095,4/1163,0), Kiosk 1162/1140 (Blick von 1166,9/1144,9). Nur mit LICHT=1 und SPIEL=1.
if os.environ.get('LICHT') == '1' and os.environ.get('SPIEL') == '1':
    _LF = 'Licht ist neu (Auftrag 09.12.). Läuft es am Mac nicht flüssig: Adresse mit ?licht=1 (ohne Schatten) oder ?licht=0 (ohne Licht) öffnen und Bescheid geben. '
    for _o in reversed([
        dict(n='Test: Licht – Laternen bei Nacht', x=1088.66, z=1148.18, blick=2.714, lichtUhr=23,
             soll='23 Uhr an einer Straße mit Laternen (alle 28 m am Bordstein, warmes Natriumlicht). Unter jeder Laterne ein heller Fleck auf Gehweg und Fahrbahn, dazwischen dunkel; die Lampenköpfe leuchten. '
                  'Autos werfen Scheinwerferkegel nach vorn und haben rote Rücklichter. Fenster: um 23 Uhr leuchtet rund ein Drittel warm, ab Mitternacht immer weniger. Achte auf: Stimmung, zu hell oder zu dunkel, flackert etwas.',
             fehlt='Laternen sind einfache graue Masten (noch kein gezeichnetes Modell); Licht fällt nur von oben auf den Boden und schwach auf die unteren Wände, auch durch Wände hindurch in Höfe (keine Verdeckung); Scheinwerfer nur auf dem Boden.'),
        dict(n='Test: Licht – Fenster am Abend', x=1075.0, z=1143.0, blick=-0.197, lichtUhr=21,
             soll='21 Uhr am Start: die Häuser vor dir haben erleuchtete Fenster (warm, ein paar bläulich wie ein Fernseher), immer ganze Fenster. Schaufenster und Ladentüren sind bis 22 Uhr hell, danach nur noch Kiosk, Tankstelle und Spielhalle. '
                  'Mit Z die Uhr weiterdrehen: ab Mitternacht gehen die meisten Fenster aus, ab 5 Uhr wieder einige an.',
             fehlt='Welche Fenster leuchten, ist zufällig je Fenster und Stunde, nicht an Bewohner gebunden. Innenräume (Häuser begehbar) haben selbst noch kein Licht.'),
        dict(n='Test: Licht – Kiosk in der Nacht', x=1166.95, z=1144.95, blick=-0.785, lichtUhr=2,
             soll='2 Uhr nachts vor einem Kiosk: er hat offen (wie Tankstelle und Spielhalle), seine Scheibe leuchtet und er wirft Licht auf Gehweg und Wand. Gewöhnliche Läden sind um diese Zeit dunkel.',
             fehlt='Der Kiosk-Innenraum ist nicht beleuchtet; keine Leuchtreklame; Tankstelle und Spielhalle leuchten nur als Lichtfleck am Boden, ihre Schaufenster bleiben dunkel.'),
        dict(n='Test: Licht – Schatten am Vormittag', x=1075.0, z=1146.0, blick=-0.197, lichtUhr=9,
             soll='9 Uhr: die Sonne steht im Osten, Häuser, Mauern und Laternenmasten werfen Schatten, die als Graphit-Schraffur gezeichnet sind (Striche statt grauer Fläche, nah deutlicher, in der Ferne weich). '
                  'Mit Z die Uhr weiterdrehen: die Schatten wandern, mittags kurz, abends lang und warm. Sicht 1 (von oben) zeigt es am besten.',
             fehlt='Autos und Leute werfen noch keine Schatten; Schatten reichen rund 100 m weit, dahinter ohne; Bäume gibt es noch nicht.'),
        dict(n='Test: Licht – Morgenhimmel', x=1078.0, z=1140.0, blick=-0.197, lichtUhr=6,
             soll='6 Uhr: grauer Morgen (Wunsch des Kollegen): der Himmel blass und grau-bläulich, das Licht flach und kühl, die Laternen brennen noch und gehen bis 8 Uhr aus, einige Fenster sind schon an. Gegen 8 Uhr kommt die Sonne durch.',
             fehlt='Der Himmel ist das vorhandene Tag-/Abend-/Nacht-Bild mit grauem Schleier, kein eigenes Morgenbild.'),
    ]):
        _o.update(fest=1, neu=1, k='Neu zum Testen', soll=_LF + _o['soll']); D['orte'].insert(1, _o)
# MH-L Sprungpunkte Ende
# MH-H P Anfang (Strang H, Auftrag 2026-12-09-0354-p, Bauzettel docs/plan/bauzettel-kampfprobe-mh.md): Kampf-Prototyp, Testgelände im Hof bei (1041, 1172)
# (Feldtyp Hof, 22 × 16 m frei, Hauswand im Süden mit Türen und Fenstern; gemessen in der Hauptfassung be8263485fac). Nur mit SPIEL=1 und MH_H=1.
if os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1':
    D['kampfprobe'] = dict(mitte=[1041, 1172], r=18, start=[1041, 1178.5, 0.0], auto=[1048.5, 1174.5, 0.0],
                           kisten=[[1038.0, 1173.0, 0.3, 1.0, 1.0, 0.9], [1044.5, 1171.5, 0.0, 1.2, 0.8, 0.9], [1040.5, 1168.5, 0.8, 1.0, 1.0, 0.9]])
    D['orte'].insert(1, dict(n='Test: Kampf', x=1041, z=1178.5, blick=0.0, fest=1, neu=1, k='Neu zum Testen',
        soll='Kampf-Prototyp (Paket P, Wunsch 09.12., 01:00): Hof mit Hauswand, Auto und drei Kisten, drei Gegner – Schläger, Blocker mit Baseballschläger, Schütze mit Pistole. '
             'Maus links: Schlag (Kette bis 5, ab dem 4. Kopf), halten: schwerer Schlag (stößt um, bricht den Block). Holt einer rot aus: Maus rechts kurz vor dem Treffer = Konter (zu früh = du steckst ein; der Blocker verliert den Schläger). '
             'Leertaste: Ausweichen (mit W A S D in eine Richtung). E: Greifen, dann Maus links Kniestoß, E nochmal: Werfen (in andere hinein) – steht eine Kiste daneben: Umgebungs-Angriff. '
             'R: Pistole, Maus rechts halten: Zielen über die Schulter, Maus links: Schuss (Kopf ×4); ohne Zielen streut es mehr, jeder Schuss mehr (Rückstoß). Q an Kiste, Auto oder Wand: Deckung (geduckt; Zielen = herausschauen, Schuss ohne Zielen = blind). 0: Runde neu. '
             'Achte auf: kommt der Schlag sofort, fühlt sich der Treffer an (kurzes Einfrieren, Wackeln, Aufblitzen, Ton), sind Konter-Zeitpunkt und Ausweichen fair, trifft der Schütze dich in der Deckung nie.',
        fehlt='Figuren sind gestellte Papierpuppen aus Strichen (Stop-Motion-Phasen, 10 Bilder/s), noch keine gezeichneten Phasen von fal (Teil Pb); keine vier Stile, kein Ragdoll, keine Wurfwaffen; '
              'Figuren der Schicht werden von Kisten nicht verdeckt, nur von Hauswänden; Leute und Polizei reagieren über die vorhandenen Kerne (Zeugen, Fahndung), Polizisten zu Fuß gibt es nicht.'))
# MH-H P Ende
# MH-H S Anfang (Strang H, Lauf 21, Auftrag 2026-12-10-0350-schleife, Bauzettel docs/plan/bauzettel-spielrunde-mh.md): Spielrunde – Kampf mit Maus gegen echte Leute.
# Sprungpunkt am Markt (gleiche Stelle wie „Test: Gesamt – Markt“: Halt am Markt, viele Läufer). Nur mit SPIEL=1, MH_H=1 und MH_HS=1.
if os.environ.get('MH_HS') == '1' and os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1':
    _gm = next((o for o in D['orte'] if o['n'].startswith('Test: Gesamt – Markt')), None); assert _gm, 'Spielrunde: Sprungpunkt am Markt fehlt (AUSBAU_A–D nötig)'
    D['orte'].insert(1, dict(n='Test: Spielrunde – Waffe, Leute, Polizei', x=_gm['x'], z=_gm['z'], blick=_gm['blick'], fest=1, neu=1, k='Neu zum Testen',
        soll='So probierst du die Schleife (Mittagsfassung 10.12., strang-lauf.md 10c): U öffnet das Entwickler-Menü – „Entwickler: Pistole in die Hand“ (oder „alle Schusswaffen …“). '
             'Schulter-Sicht: erster Klick fängt die Maus (Esc gibt sie frei), dann Maus links auf einen Läufer: Schuss (gehalten: weiter im Takt), R: nachladen; von oben schießt die Figur geradeaus in ihre Blickrichtung. Ohne Schusswaffe („Waffe weg (Faust)“ im Menü L) ist Maus links ein Faustschlag. '
             'Die Leute fliehen oder gaffen; wer es sah, geht zur Telefonzelle und meldet, und wo Leute sind, ruft nach rund 50 s ein Anwohner an, der die Schüsse hörte – erst dann steigt die Fahndung. Die Streife kommt (rund 1–2 min), steigt aus und greift zu; ab Stufe 2 schießt sie. '
             'Abschütteln: weg, außer Sicht (zu Fuß, im geklauten Auto mit F), Kleidung wechseln – nach einer Weile ohne Sichtung endet die Fahndung.',
        fehlt='Polizisten sind noch keine eigenen Figuren (Streife als Wagen, Zugriff zu Fuß als Abstand gerechnet) – auf Polizei schießen geht noch nicht; Leute sehen fast gleich aus (Paket N1, Strang M); '
              'Getroffene liegen ohne eigenes Bild; kein Waffenrad, Zielen ohne Fadenkreuz-Streuung; die Fahndung kommt nur über Zeugen und Anwohner (Entscheidung 11.11.; Anwohner: Wahl WH97/WH99, kippbar); Menüs, Beutel und Drinnen-Ansicht schalten Maus links und R ab.'))
# MH-H S Ende
# MH-H H1 Anfang (Strang H, Auftrag 2026-12-09-0949-h1c, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H1c): Häuser begehbar im Umkreis 60 m.
# Sprungpunkt 2,5 m vor der Haustür des Altbaus 103220 (Haus G1639, 5 Geschosse, in der Prüfung H1 ganz grün). Nur mit SPIEL=1 und MH_H=1.
if os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1' and D.get('rasterKeys'):   # gleiche Bedingung wie die Schicht (Befund 30)
    _hk = next((h for h in HAUS if h.get('nr') == 103220), None); assert _hk, 'H1c: Testhaus 103220 fehlt'
    _tp = (1035.87, 1038.25); _P = _hk['p']
    def _ab(A, B, q):
        dx, dy = B[0] - A[0], B[1] - A[1]; t = max(0, min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dx * dx + dy * dy or 1))); return math.hypot(A[0] + dx * t - q[0], A[1] + dy * t - q[1])
    _i = min(range(len(_P)), key=lambda i: _ab(_P[i], _P[(i + 1) % len(_P)], _tp))
    _A, _B = _P[_i], _P[(_i + 1) % len(_P)]; _L = math.hypot(_B[0] - _A[0], _B[1] - _A[1]); _n = ((_B[1] - _A[1]) / _L, -(_B[0] - _A[0]) / _L)
    _cx = sum(q[0] for q in _P) / len(_P); _cy = sum(q[1] for q in _P) / len(_P)
    if (_tp[0] - _cx) * _n[0] + (_tp[1] - _cy) * _n[1] < 0: _n = (-_n[0], -_n[1])
    D['orte'].insert(1, dict(n='Test: Haus begehbar', x=round(_tp[0] + _n[0] * 2.5, 2), z=round(_tp[1] + _n[1] * 2.5, 2), blick=round(math.atan2(-_n[0], _n[1]), 3), fest=1, neu=1, k='Neu zum Testen',
        soll='Häuser begehbar (Strang H, Paket H1c): vor dir die Haustür eines Altbaus. Geh mit W hinein – kein Schnitt, keine Blende. Hinter der Tür das Treppenhaus: die Treppe hinauf in alle Geschosse, '
             'links und rechts die Wohnungen mit Zimmern und Türen. Jedes Haus mit Fassaden-Raster im Umkreis von 60 m ist so begehbar (jedes Bild wird höchstens ein Haus erzeugt; '
             'große Häuser können beim Erzeugen kurz ruckeln). Achte auf: kommst du durch jede Haustür, hältst du an jeder Wand und jedem Fenster, fällst du nirgends durch, findest du die Treppe.',
        fehlt='Grauraum: Wände, Böden, Decken und Treppen sind graue Kästen, keine Möbel, keine Bilder. Fenster sind seit H1b echte Öffnungen (Sprungpunkt „Test: Fenster offen“). '
              'Von oben (Sicht 1) und isometrisch deckt das Dach das Haus zu (Schnitt fehlt noch). Ladentüren mit eigenem Türbild (Läden ohne Raster) sind vom Türbild versperrt. Im Auto bleiben die Häuser massiv.'))
    # MH-H H1b (Auftrag 2026-12-09-1048-h1b): 8 m vor derselben Haustür, Blick auf die Fassade
    D['orte'].insert(1, dict(n='Test: Fenster offen', x=round(_tp[0] + _n[0] * 8, 2), z=round(_tp[1] + _n[1] * 8, 2), blick=round(math.atan2(-_n[0], _n[1]), 3), fest=1, neu=1, k='Neu zum Testen',
        soll='Fenster als Öffnungen (Strang H, Paket H1b): vor dir die Fassade eines Altbaus. Die Fenster und die Haustür sind jetzt echte Löcher in der gezeichneten Fassade: '
             'von draußen siehst du durch das Glas in die (grauen) Räume, von drinnen hinaus auf die Straße. Innen haben die Fenster eine Laibung und ein Brett, die Brüstung liegt rund 0,9 m hoch. '
             'Das gilt für jedes Haus mit Fassaden-Raster im Umkreis von 60 m. Geh hinein (W), die Treppe hinauf, stell dich ans Fenster. '
             'Achte auf: passt der gezeichnete Rahmen um das Loch, sieht das Glas nach Glas aus, ist von außen ein Feld zu viel oder zu wenig weg, flackert beim Näherkommen etwas.',
        fehlt='Das Loch sitzt an der Achsmitte mit der Größe des Erzeugers; der gezeichnete Fensterrahmen im Bild ist manchmal anders groß oder etwas versetzt (Teile des Rahmens fehlen oder Glas im Bild bleibt stehen). '
              'Glas zerbricht nur über die Schnittstelle (noch nicht beim Schuss). Durch Fenster kann man nicht klettern oder springen. Von oben (Sicht 1) bleibt das Dach zu; isometrisch sieht man durch die Fenster hinein.'))
    # MH-H H2 (Lauf H 9, Auftrag 2026-12-09-1149-h2; eigener Schalter MH_H2=1, bis H2a fertig und geprüft ist): Ladenräume – je ein Sprungpunkt 2,5 m vor der Ladentür eines Fleischers (Vorlage theke) und einer Kneipe (Vorlage gast)
    for _nr, _tp, _name, _soll in () if os.environ.get('MH_H2') != '1' else ((107237, (1163.0, 1024.1), 'Test: Laden begehbar', 'Ladenräume (Strang H, Paket H2a): vor dir die Ladentür eines Fleischers. Geh mit W hinein: ein Verkaufsraum über die ganze Ladenfläche, '
                                     'hinten quer der Tresen (halbe Deckung), dahinter der Gang für den Verkäufer und an der Wand ein Regal für die Waren; durch eine Tür hinten das Lager. Der Durchgang am Ende des Tresens führt hinter die Theke.'),
                                    (106965, (1187.01, 1005.2), 'Test: Kneipe innen', 'Ladenräume (Strang H, Paket H2a): vor dir die Tür einer Kneipe (Vorlage „Gaststätte“). Drinnen der Tresen quer im Raum, davor Tische, hinten das Lager.'),
                                    # MH-H H2a Rest Teil 5 (Lauf H 15, WH70, WH72): Hafenkneipe nur vorn in der Halle; kleiner Schuhladen ohne Durchgang der Nachbarhäuser
                                    (103168, (627.25, 1808.6), 'Test: Kneipe in der Halle', 'Ladenräume (Strang H, Paket H2a, Frage 11 nach Vorschlag): vor dir die Tür einer Hafenkneipe in einer großen Hafenhalle. '
                                     'Die Kneipe hat nur den vorderen Teil (rund 100 m², ein Lager daneben hinter einer neuen Wand mit Tür); der Rest der Halle (rund 5 700 m²) bleibt leer, mit eigener Haustür daneben.'),
                                    (100938, (1048.5, 1708.2), 'Test: Laden ohne Durchgang', 'Ladenräume (Strang H, Paket H2a, Frage 12 nach Vorschlag): vor dir ein Laden in einem Eckhaus. '
                                     'Vorher führte hinten ein Durchgang aus dem Laden in das Nachbarhaus (das keine eigene Tür hat) – die Bewohner liefen durch den Laden. Jetzt kommt das Nachbarhaus anders hinein, der Laden ist zu. '
                                     'So in 63 von 75 Läden; in 12 Läden bleibt der Durchgang, weil die Nachbarhäuser sonst gar keinen Weg nach draußen hätten (Frage 13).')):
        _hk = next((h for h in HAUS if h.get('nr') == _nr), None); assert _hk, 'H2a: Ladenhaus %d fehlt' % _nr
        _P = _hk['p']; _i = min(range(len(_P)), key=lambda i: _ab(_P[i], _P[(i + 1) % len(_P)], _tp))
        _A, _B = _P[_i], _P[(_i + 1) % len(_P)]; _L = math.hypot(_B[0] - _A[0], _B[1] - _A[1]); _n = ((_B[1] - _A[1]) / _L, -(_B[0] - _A[0]) / _L)
        _cx = sum(q[0] for q in _P) / len(_P); _cy = sum(q[1] for q in _P) / len(_P)
        if (_tp[0] - _cx) * _n[0] + (_tp[1] - _cy) * _n[1] < 0: _n = (-_n[0], -_n[1])
        D['orte'].insert(1, dict(n=_name, x=round(_tp[0] + _n[0] * 2.5, 2), z=round(_tp[1] + _n[1] * 2.5, 2), blick=round(math.atan2(-_n[0], _n[1]), 3), fest=1, neu=1, k='Neu zum Testen',
            soll=_soll + ' Jeder Laden mit Tür im Umkreis von 60 m ist so eingerichtet (fünf Vorlagen nach Ladenart: Theke, Gaststätte, Schalter, Bedienen, Halle). '
                 'Achte auf: kommst du am Tresen vorbei hinter die Theke, stehst du nirgends fest, sperrt ein Möbel eine Tür, passt die Vorlage zur Ladenart.',
            fehlt='Grauraum-Kästen ohne Bilder; noch kein Verkäufer, keine Waren, kein Kaufen drinnen (kommt mit H2b über die Aktionsschicht). '
                  'Läden unter 40 m² haben kein eigenes Lager; an drei Plattenbauten teilen sich vier Läden eine Tür (nur einer hat den Raum, Frage 9); Vorlagen je Ladenart nach Vorschlag (Frage 0).'))
    # MH-H H2b (Lauf H 17, Auftrag 2026-12-09-2349-h2b2; nur MH_H2=1): richtige Stores – 2,5 m vor der Tür eines Kiosks mit Regal (L183, Körper 107250; Tür aus dem Erzeuger)
    if os.environ.get('MH_H2') == '1':
        _tp = (1162.99, 778.8); _hk = next((h for h in HAUS if h.get('nr') == 107250), None); assert _hk, 'H2b: Ladenhaus 107250 fehlt'
        _P = _hk['p']; _i = min(range(len(_P)), key=lambda i: _ab(_P[i], _P[(i + 1) % len(_P)], _tp))
        _A, _B = _P[_i], _P[(_i + 1) % len(_P)]; _L = math.hypot(_B[0] - _A[0], _B[1] - _A[1]); _n = ((_B[1] - _A[1]) / _L, -(_B[0] - _A[0]) / _L)
        _cx = sum(q[0] for q in _P) / len(_P); _cy = sum(q[1] for q in _P) / len(_P)
        if (_tp[0] - _cx) * _n[0] + (_tp[1] - _cy) * _n[1] < 0: _n = (-_n[0], -_n[1])
        D['orte'].insert(1, dict(n='Test: Laden kaufen', x=round(_tp[0] + _n[0] * 2.5, 2), z=round(_tp[1] + _n[1] * 2.5, 2), blick=round(math.atan2(-_n[0], _n[1]), 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Richtige Stores (Strang H, Paket H2b): vor dir die Tür eines Kiosks. Geh mit W hinein bis vor den Tresen. Dahinter steht der Verkäufer (graue Platzhalter-Figur) und schaut dich an; '
                 'an der Wand hinter ihm hängen die Waren als Kärtchen mit Preisschild. Schau (Kamera) auf ein Kärtchen: deine Figur zeigt mit dem Arm darauf, das Kärtchen bekommt einen gelben Rahmen '
                 'und unten erscheint der Zettel (Bild-Platzhalter, Ware, Preis, Grundpreis 1996, Lager). Mit E kaufst du: das Geld geht über die Kasse des Ladens, Zigaretten zählen bei der Sucht, der Verkäufer reicht dir die Ware. '
                 'Achte auf: findet der Blick das richtige Kärtchen, stimmt der Preis mit dem Geld, kommt E sonst noch an die Aktionen (ohne Zettel), steht der Verkäufer richtig hinter dem Tresen.',
            fehlt='Grauraum: Verkäufer und Waren sind Platzhalter ohne Bild (keine fal-Bilder, keine Namen). Die Wirtschaft führt je Ladenart höchstens drei Waren (Frage 14); außer Zigaretten hält kein Kern '
                  'die gekaufte Ware (Essen macht nicht satt – H2b3). Der Hinweis der Aktionsschicht „[E] …“ kann im Laden neben dem Zettel stehen; E kauft dann die Ware des Zettels.'))
    # MH-H H1d (Lauf H 10, Auftrag 2026-12-09-1348-h1d; Meldung 09.12., 13:39): Dinge neben der Tür statt im Eingang – Sprungpunkt 4 m vor der Tür des Containers nächst dem Start, der vorher in der Tür stand
    _cs = [c for c in D.get('k3fd', {}).get('container', []) if c.get('vor') and c.get('tuer') and math.dist(c['tuer'], (c['x'], c['y'])) > 0.5]
    if _cs:
        _c = min(_cs, key=lambda c: math.dist(c['tuer'], START[:2]))
        _nx, _ny = _c['vor'][0] - _c['x'], _c['vor'][1] - _c['y']; _nl = math.hypot(_nx, _ny) or 1; _nx, _ny = _nx / _nl, _ny / _nl
        _sx, _sy = _c['tuer'][0] + _nx * 4, _c['tuer'][1] + _ny * 4
        D['orte'].insert(1, dict(n='Test: Dinge an der Tür', x=round(_sx, 2), z=round(_sy, 2), blick=round(math.atan2(_c['tuer'][0] - _sx, -(_c['tuer'][1] - _sy)), 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Dinge frei von Türen (Strang H, Paket H1d, deine Meldung 09.12., 13:39): vor dir der Eingang eines Betriebs (' + _c['laden_art'] + '). Der blaue Container stand vorher am Eingang, '
                 'jetzt steht er daneben an der Wand, längs gedreht. Genauso in der ganzen Stadt: 3 277 Tonnen, der Sperrmüll, 33 Container und 47 Geldautomaten stehen neben der Tür, '
                 'nie in einer Tür, vor einem Fenster bis zum Boden, in einer Wand oder auf der Fahrbahn, auf dem Gehweg bleiben 1,2 m frei (in Gassen 1,0 m), und jedes Ding steht an seinem eigenen Haus oder Laden – '
                 'nur wo dort kein Platz ist (eingebaute Reihenhäuser an Gassen, rund 1 %), an einem Nachbarhaus ohne Laden. '
                 'Geldautomaten: Sprungpunkte „Test: Geld – Geldautomat …“ – der Automat ist jetzt neben der Ladentür der Bank. Achte auf: steht irgendwo noch etwas im Eingang, steht etwas seltsam weit weg oder schräg zur Wand.',
            fehlt='Die Dinge sind noch einfarbige Platzhalter-Kästen (Aussehen ist Strang M); der Geldautomat ist unsichtbar (nur der Zettel bis 3 m). '
                  'Masten, Schilder, Haltestellen und Telefonzellen sind nicht geprüft. Die Kästen schweben noch rund 0,45 m über dem Boden (Zeichnen der Proben, gehört zur Darstellung). '
                  'Fünf Häuser ohne jeden Platz stellen keinen Sperrmüll raus.'))
# MH-H H1 Ende
# MH-H HFP Anfang (Strang H, Lauf H 27, Auftrag 2026-12-10-0949-hf1-probe, Bauzettel docs/plan/bauzettel-fassade-mh.md Abschnitt „Lauf H 27“): Probe EG-Bausatz an sechs Läden.
# Nur mit MH_HFP=1 und MH_HF=1 (Probe, nicht in der Hauptfassung – 10d(4)). Sprungpunkt 7 m vor der Mitte der Ladenzone, Blick auf die Ladenzone. Haus-Nummern aus dem Planer (Lauf H 27).
HFP_LAEDEN = [('L145', 102455, 4, 'Pfandhaus, 3 Achsen (Befund Ladenfront)'), ('L360', 100924, 6, 'Bank, 1 Achse'), ('L149', 100492, 3, 'Boxkeller, 3 Achsen'), ('L062', 100516, 0, 'Bekleidung, 4 Achsen'),
              ('L106', 100708, 4, 'Kneipe am Ende eines Hauskörpers (Eckteil mit ganzem Pfeiler), 2 Achsen'), ('L031', 100949, 2, 'Supermarkt mit Eckteil, 4 Achsen')]   # (Laden, Körper, Wand des Rasters) aus dem Planer
if os.environ.get('MH_HFP') == '1' and os.environ.get('MH_HF') == '1' and os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1' and D.get('rasterKeys'):
    _SO = {h['nr']: h for h in json.load(open('art/karte3/h-innen/soll.json'))['haeuser']}   # Befund 23 (zweiter Prüfer): Mitte der Ladenzone aus den Achsen der Rasterwand, nicht die nächste Wand zur Kartentür
    for _lid, _nr, _wi, _txt in reversed(HFP_LAEDEN):
        _hk = next((h for h in HAUS if h.get('nr') == _nr), None); assert _hk, 'HFP: Haus fehlt ' + str(_nr)
        _P = _hk['p']; _W = next(w for w in _SO[_nr]['waende'] if w['i'] == _wi); _ax = [a for a in _W['achsen'] if a['r'] in ('L', 'S')] or _W['achsen']
        _tp = (sum(a['c'][0] for a in _ax) / len(_ax), sum(a['c'][1] for a in _ax) / len(_ax)); _i = _wi
        _A, _B = _P[_i], _P[(_i + 1) % len(_P)]; _L = math.hypot(_B[0] - _A[0], _B[1] - _A[1]); _n = ((_B[1] - _A[1]) / _L, -(_B[0] - _A[0]) / _L)
        _cx = sum(q[0] for q in _P) / len(_P); _cy = sum(q[1] for q in _P) / len(_P)
        if (_tp[0] - _cx) * _n[0] + (_tp[1] - _cy) * _n[1] < 0: _n = (-_n[0], -_n[1])
        D['orte'].insert(1, dict(n='Test: Ladenfront ' + _lid, x=round(_tp[0] + _n[0] * 7, 2), z=round(_tp[1] + _n[1] * 7, 2), blick=round(math.atan2(-_n[0], _n[1]), 3), fest=1, neu=1, k='Neu zum Testen',
            soll='Probe EG-Bausatz (Strang H, HF1): vor dir ' + _txt + '. Die Ladenzone ist mit den neuen gezeichneten Teilen gebaut: Schaufenster mit Sockel, Rahmen und Kämpfer, '
                 'Ladentür mit Oberlicht, Pfeiler; das Glas liegt genau auf dem Loch, durch das du in den Laden siehst. Geh nah heran und hinein. '
                 'Achte auf: passt das gezeichnete Glas zum Loch, sitzen die Teile neben der alten Fassade, wirken Putz und Klinker wie der Stil der Stadt.',
            fehlt='STIL NICHT ABGENOMMEN (Frage 24): Konturen blasser als die Stadt, Klinker wie Fototextur, Sockel gestaucht. Band mit Markise und Schild fehlt (Bild verworfen). '
                  'Nur diese sechs Läden; die Obergeschosse und der Rest des Hauses bleiben im alten Bild. Von oben (Sicht 1) bleibt die alte Fassade.'))
# MH-H HFP Ende
# MH-M M1c Anfang (Strang M, Auftrag 2026-12-09-0718-m1c, Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 9): Sprungpunkte „Test: Aktion – …“ an Orten der Aktionsschicht,
# je der Ort seiner Art, der dem Start am nächsten liegt (aus denselben Daten, die die Kerne lesen). Nur mit SPIEL=1 und MH_M=1.
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _s0 = D['orte'][0]; _sx0, _sy0 = _s0['x'], _s0['z']
    _nah = lambda L: min(L, key=lambda q: math.hypot(q[0] - _sx0, q[1] - _sy0)) if L else None
    _ma = []
    _ki = [l for l in D.get('k3w', {}).get('laeden', []) if l.get('art') == 'kiosk' and l.get('tuer')]
    _k = _nah([(l['tuer'][0] + 1.5 * (l['tuer'][0] - l['x']) / max(1e-6, math.hypot(l['tuer'][0] - l['x'], l['tuer'][1] - l['y'])),
                l['tuer'][1] + 1.5 * (l['tuer'][1] - l['y']) / max(1e-6, math.hypot(l['tuer'][0] - l['x'], l['tuer'][1] - l['y']))) for l in _ki])
    if _k: _ma.append(('Kiosk', _k, 'kippen_kaufen', 'Vor dem Kiosk: unten in der Mitte steht „[E] … (+n, Auswahl)“ – hier gibt es mehrere Handlungen, darum öffnet E (wie L) das Menü. „Zigaretten kaufen“ wählen (W/S, Enter): Meldung mit dem Ergebnis des Kerns und dem Bargeld.'))
    _ga = _nah([tuple(q['tuer']) for q in D.get('k3g', {}).get('automaten', []) if q.get('tuer')])
    if _ga: _ma.append(('Geldautomat', _ga, 'einzahlen', 'Am Geldautomaten: E öffnet das Menü – „Betrag wählen …“ öffnet die Betragszeile (seit U1b: W/S ± 10 DM, A/D ± 100 DM, Q höchstens, Enter); Einzahlen nur, wo die Bank einen Schalter hat und er offen ist (sonst meldet der Kern den Grund).'))
    _te = _nah([(t[1] + 1.0, t[2]) for t in D.get('k3p', {}).get('telefone', [])])
    if _te: _ma.append(('Telefonzelle', _te, 'taxi_rufen', 'An der Telefonzelle: steht nur „Taxi rufen“ an, führt E es direkt aus; klingelt das Telefon, öffnet E das Menü.'))
    _bh = _nah([(h['sx'], h['sy']) for L_ in D.get('k3oe', {}).get('linien', []) for h in L_.get('halte', []) if h.get('automat') and 'sx' in h])
    if _bh: _ma.append(('Bushalt', _bh, 'bus_schein', 'Am Bushalt mit Automat: Fahrschein kaufen (E), Bus abwarten, im Menü L einsteigen.'))
    _wh = _nah([(h['x'], h['y']) for h in D.get('k3sw', {}).get('haendler', [])])
    if _wh: _ma.append(('Waffenhändler', _wh, 'waffe_kaufen', 'Beim Waffenhändler (offen ab 10 Uhr): L öffnet das Menü – „Waffe kaufen – [pistole] …“, Munition, Ausrüstung; danach im Menü „Waffe in die Hand nehmen“. Hat die oberste Handlung eine Auswahl, öffnet auch E das Menü.'))
    _im = _nah([(q['x'], q['y']) for q in D.get('k3lb', {}).get('essen', [])])
    if _im: _ma.append(('Imbiss', _im, 'essen', 'Am Imbiss: Essen (heilt nur verletzt; sonst meldet der Kern den Grund) – direkt mit E, wenn es das einzige Angebot ist, sonst über das Menü.'))
    for _i, (_n, _q, _h, _soll) in enumerate(_ma):
        D['orte'].insert(1 + _i, dict(n='Test: Aktion – ' + _n, x=round(_q[0], 1), z=round(_q[1], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', handlung=_h,
            soll='Aktionsschicht (Paket M1c, Plan M1 „Aktionsschicht aus dem Gamedesign“): ' + _soll + ' Alle Handlungen kommen aus der Liste docs/plan/aktionen-liste.md, ob sie gehen, sagt der Kern (Grund in eckigen Klammern).',
            fehlt='Texte und Taste sind Platzhalter (Taste E Vorschlag W-M1-9, kippbar); keine Gestaltung (kommt mit U); Auto klauen wird überall angeboten (W-M1-4).'))
# MH-M M1c Ende
# MH-M U1 Anfang (Strang M, Auftrag 2026-12-09-0818-u1, Bauzettel docs/plan/bauzettel-menue-mh.md): Sprungpunkte „Test: Menü – …“ (Start; vor der Wohnung der Probe A11)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _s0 = D['orte'][0]
    _mu = [dict(n='Test: Menü – Pause und Einstellungen', x=_s0['x'], z=_s0['z'], blick=_s0.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
        soll='Hauptmenü und Pause (Paket U1, Plan U „UI und Hauptmenü“, Wunsch 09.12., 00:19): Die Datei startet im Hauptmenü (Welt steht). Hier: Esc oder P = Pause (Welt und Ton stehen); Einstellungen: Auflösung 100/75/50 %, Lautstärke, stumm, Startsicht, Tasten umbelegen (Taste wählen, neue Taste drücken; Esc und 1–4 sind fest). Einstellungen bleiben nach dem Neuladen. Pause → Hauptmenü und Beenden fragen nach.',
        fehlt='Aussehen und Texte sind Platzhalter (Papier, Schrift, [Untertitel]); keine Bilder; HUD, Karte, Telefon, Inventar, Statistik kommen mit U2/U3.')]
    _a11o = next((o for o in D['orte'] if o['n'].startswith('Test: A11 – Speichern in der eigenen Wohnung')), None)
    if _a11o:
        _mu.append(dict(n='Test: Menü – Speichern als Seite', x=_a11o['x'], z=_a11o['z'], blick=_a11o.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
            soll='Speichern als abgerissene Seite (Entscheidung 09.12., 00:36): erst die Wohnung hier kaufen (Entwickler-Menü H → „Ausbau A5 (Probe): Immobilien“ → Geld aufs Konto, Wohnung kaufen), dann Esc → Speichern. Jede Speicherung wird eine Seite, die älteren bleiben als Reste am Rand; die jüngsten 4 lassen sich laden (Pause oder Hauptmenü → Laden). Speichern geht nur an oder in der eigenen Wohnung, ohne Fahndung (Regel von A11, spielstand.js) – sonst steht der Grund grau daneben.',
            fehlt='Ältere Seiten als 4 sind nur noch Reste (Speicher des Browsers); Laden lädt die Seite neu, wenn schon gespielt wurde; Speicherorte außer der eigenen Wohnung (Kesselhaus) kommen mit K1.'))
    for _i, _o in enumerate(_mu): D['orte'].insert(1 + _i, _o)
# MH-M U1 Ende
# MH-M U1b Anfang (Strang M, Auftrag 2026-12-09-1019-u1b, Bauzettel docs/plan/bauzettel-betrag-mh.md): Sprungpunkt am Geldautomaten der eigenen Bank mit Schalter, dem Start am nächsten
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _s0 = D['orte'][0]
    _gb = [q for q in D.get('k3g', {}).get('automaten', []) if q.get('eigene') and q.get('schalter') and q.get('tuer')]
    if _gb:
        _g = min(_gb, key=lambda q: math.hypot(q['tuer'][0] - _s0['x'], q['tuer'][1] - _s0['z']))
        D['orte'].insert(1, dict(n='Test: Aktion – Betrag am Geldautomaten', x=round(_g['tuer'][0], 1), z=round(_g['tuer'][1], 1), blick=0.0, fest=1, neu=1, k='Neu zum Testen', handlung='abheben',
            soll='Betragsmenü (Paket U1b, Wunsch 09.12., 09:41: „simples Menü zum anpassen wäre gut“): Geldautomat ' + _g['id'] + ' der eigenen Bank (ohne Gebühr, mit Schalter). L (oder E) öffnet das Menü; „Geld abheben – Betrag wählen …“ öffnet die Betragszeile: '
                 'W/S ± 10 DM, A/D ± 100 DM, Q höchstens, Enter ausführen, Esc zurück zur Liste; mit der Maus die Zeilen anklicken. Abheben startet bei 100 DM, höchstens 1 000 DM am Spieltag (Kern). '
                 'Einzahlen (Schalter Mo–Fr 8:30–12:30 und 14–16, Do bis 18) startet mit dem ganzen sauberen Bargeld. Genauso am Versteck und am Fach der eigenen Wohnung. Geht etwas nicht, nennt die Meldung den Grund des Kerns in eckigen Klammern.',
            fehlt='Aussehen ist ein Platzhalter (Papierzettel, keine Bilder); Zahlen nicht eintippbar; Waschen und Bestechen behalten ihre festen Beträge.'))
# MH-M U1b Ende
# MH-M U2 Anfang (Strang M, Auftrag 2026-12-09-1119-u2, Bauzettel docs/plan/bauzettel-anzeige-mh.md): Sprungpunkte „Test: Anzeige – …“ am Kiosk und am Waffenhändler der Aktionsschicht
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _az = []
    for _vor, _n, _soll in (('Test: Aktion – Kiosk', 'Geld, Uhr und Portemonnaie', 'Keine Daueranzeige von Geld und Uhr (Entscheidungen 25.11. und 09.12., 00:35). Hier etwas kaufen (L oder E): der Betrag blendet oben rechts 4 s ein (Stand und Änderung). Taste I: Blick ins Portemonnaie (Bargeld, davon schwarz). Taste Z (deutsche Tastatur: Y): Blick aufs Handgelenk (Uhrzeit und Wochentag). Halten = bleibt, Tippen = 2,5 s. Meldungen oben in der Mitte (höchstens 3, gleiche mit ×2). Leben: Entwickler-Fenster U → Leben-Probe „Schlag mit der Faust (8)“ – der Balken bleibt, bis man geheilt ist.'),
                            ('Test: Aktion – Waffenhändler', 'Waffe und Fahndung', 'Waffe kaufen und in die Hand nehmen (L): unten rechts erscheinen Name und Munition, solange sie in der Hand ist; zurück zur Faust: 4 s „Fäuste“. Fahndung: nach einer Tat vor Zeugen (z. B. Überfall in der geführten Runde) erscheinen oben rechts die Lampen 1–3, mit Meldung bei jeder Erhöhung und beim Ende.')):
        _q = next((o for o in D['orte'] if o['n'] == _vor), None)
        if _q:
            _az.append(dict(n='Test: Anzeige – ' + _n, x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
                soll='Anzeige und Meldungen (Paket U2, Plan U „HUD … Meldungen, Aktionsanzeige“): ' + _soll + ' Genannt sind die Tasten der Grundbelegung; nach einer Umbelegung (Pause → Einstellungen → Tasten) nennt die Hilfe oben links die neuen.',
                fehlt='Aussehen ist Platzhalter (Papier-Kästen, Handgelenk und Börse aus CSS, keine Bilder); die Figur hebt den Arm nicht; Stadtplan, Minikarte, Inventar und Telefon kommen mit U3.'))
    for _i, _o in enumerate(_az): D['orte'].insert(1 + _i, _o)
# MH-M U2 Ende
# MH-M U3 Anfang (Strang M, Auftrag 2026-12-09-1318-u3a, Bauzettel docs/plan/bauzettel-karte-mh.md): Sprungpunkt „Test: Karte – …“ am Kiosk der Aktionsschicht (Altstadt, viele Läden)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _q = next((o for o in D['orte'] if o['n'] == 'Test: Aktion – Kiosk'), None)
    if _q:
        _n = 'Stadtplan und Ping'
        D['orte'].insert(1, dict(n='Test: Karte – ' + _n, x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
            soll='Stadtplan und Minikarte (Paket U3a; Entscheidungen 09.12., 00:36/00:37): Taste M öffnet den Stadtplan. Alle Läden und Orte stehen als Emailleschilder darauf (Farbe = Gruppe, zwei Buchstaben der Art). Zeiger auf ein Schild: Name, Art, Abstand und „Hier:“ mit den Handlungen, die man dort machen kann. Die eigene Position blinkt. Viertel und Straßen sind schon in der Grundansicht beschriftet (Namen sind Platzhalter). Oben die Filter je Gruppe – sie bleiben nach dem Neuladen. Linksklick setzt wie bisher das Ziel mit Route; Rechtsklick setzt eine Markierung (Ping), die nur auf Stadtplan und Minikarte steht (60 s, außerhalb der Minikarte als Marke am Rand); Rechtsklick auf die Markierung löscht sie. Nach Umbelegung der Taste (Pause → Einstellungen → Tasten) nennen Kopfzeile und Minikarte die neue Taste.',
            fehlt='Aussehen ist Platzhalter (Schilder, Farben und Marke aus Code, keine Bilder; Frage, ob Bilder per fal kommen sollen); viele Schilder decken sich bei weitem Zoom; Inventar und Telefon (U3b) und Statistik (U3c) folgen.'))
# MH-M U3 Ende
# MH-M U3b Anfang (Strang M, Auftrag 2026-12-09-1418-u3b, Bauzettel docs/plan/bauzettel-beutel-mh.md): Sprungpunkte „Test: Beutel – …“ (Waffenhändler) und „Test: Telefon – …“ (Telefonzelle der Aktionsschicht)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    for _vor, _n, _soll, _fehlt in (('Test: Aktion – Waffenhändler', 'Test: Beutel – Waffen und Ausrüstung',
            'Beutel in vier Reitern (Paket U3b; erfahrungen.md 15 „Beutel in Reitern (Waffen, Währung, Sammlung, Stand), Klick rüstet aus“). Der Sprung legt Pistole, Messer, 3 Flaschen und eine Sturmhaube hinein. Taste Tab öffnet und schließt den Beutel (Esc schließt auch). Reiter mit Klick oder ←/→; Waffen: Klick (oder ↑/↓ und Enter) nimmt die Waffe in die Hand – unten rechts erscheint sie, Fäuste sind immer da. Währung = Portemonnaie (Bargeld, davon schwarz). Sammlung: Ausrüstung, Beute, Ware, Fundsachen, Pfandflaschen, gesammelte Tonträger; Klick auf die Sturmhaube setzt sie auf bzw. ab. Stand: Plätze, Gewicht, Tempo, Leben, vermummt, sichtbar. Das Spiel läuft weiter, solange der Beutel offen ist; Tasten und Maus gehören dann nur ihm.',
            'Aussehen ist Platzhalter (Papierzettel, Dinge als [Kennung], keine Bilder); kein Ablegen oder Wegwerfen im Beutel (das geht am Versteck über L); Statistikseite folgt mit U3c.'),
        ('Test: Aktion – Telefonzelle', 'Test: Telefon – klingelnde Zelle',
            'Telefon-Aufträge über die Telefonzelle (Paket U3b; kein Handy – Entscheidung 09.12., 00:35 Armbanduhr). Der Sprung stellt die Figur an die nächste Zelle, die gerade klingelt (je Viertel eine, Wechsel alle 6 Spielstunden). In 25 m Umkreis meldet sich das Klingeln. E nimmt ab: oben links der Hörer mit Art, Lohn und Zeit nach dem Abholen. E oder L: annehmen. Dann zeigt der Zettel den Schritt (abholen, bringen bzw. Fahrgast fahren) mit Restzeit, und das Ziel steht auf Stadtplan und Minikarte; nach dem Abholen steht dort auch, wenn am Ziel eine Kontrolle wartet. Ende mit Meldung (erledigt mit Lohn oder gescheitert mit Grund).',
            'Aussehen ist Platzhalter; Auftraggeber und Texte sind [Platzhalter]; nach einem angenommenen Auftrag klingelt im selben Zeitfenster keine Zelle mehr (Regel des Kerns) – dann meldet der Sprung das.')):
        _q = next((o for o in D['orte'] if o['n'] == _vor), None)
        if _q:
            D['orte'].insert(1, dict(n=_n, x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen', soll=_soll, fehlt=_fehlt))
# MH-M U3b Ende
# MH-M U3c Anfang (Strang M, Auftrag 2026-12-09-1519-u3c, Bauzettel docs/plan/bauzettel-statistik-mh.md): Sprungpunkt „Test: Fortschritt – …“ (an der Stelle von „Test: Menü – Speichern als Seite“)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _q = next((o for o in D['orte'] if o['n'] == 'Test: Menü – Speichern als Seite'), None) or (D['orte'][0] if D['orte'] else None)
    if _q:
        D['orte'].insert(1, dict(n='Test: Fortschritt – Seite im Pausenmenü', x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
            soll='Fortschritt im Pausenmenü (Paket U3c; Gegencheck 09.12. „Statistik und Fortschritt (Ruf, Besitz, Sammelsachen, Taten) als Seite im Pausenmenü, für Langzeitmotivation“). Esc → „Fortschritt“: Tage in der Stadt; Ruf (Ruf, Arten von Taten, geschaffte große Dinger, das nächste und was fehlt); Besitz (Bargeld, Konto, Verstecke, davon schwarz, Wohnungen, Mietshäuser, Betriebe, Labore, Autos); Sammelsachen (Tonträger n von 40); Taten (18 Zähler: Überfälle, Beute, Autos geklaut, Schüsse, Festnahmen, Aufträge, Schichten …). Zum Ausprobieren: ein paar Schüsse (Test: Beutel), ein Auto klauen, dann wieder Esc → Fortschritt. Die Taten zählen über Speichern und Laden weiter: hier in der Wohnung speichern (wie „Test: Menü – Speichern als Seite“), Seite laden, Fortschritt ansehen.',
            fehlt='Aussehen ist Platzhalter (Papierblatt, keine Bilder); keine Erfolge oder Prozentzahl (Design – Frage); Taten aus Seiten vor U3c beginnen bei 0; Kennungen der großen Dinger als [juwelier] usw.'))
# MH-M U3c Ende
# MH-M K1b Anfang (Strang M, Auftrag 2026-12-09-1819-k1b, Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 7): Sprungpunkte „Test: Kesselhaus – …“ an den Stellflächen des Raums
# kesselhaus aus D['innen'] (Mitte der Fläche; Empore mit innen_y der Ebene) und am Startort; was der Sprung mitbringt, legt basis_schicht.js dazu
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1' and D.get('innen'):
    _KR = next((r for r in D['innen']['raeume'] if r['id'] == 'kesselhaus'), None)
    if _KR:
        _KE = {e['n']: e['y'] for e in _KR['ebenen']}
        def _kh(fid):
            _f = next(f for f in _KR['stellflaechen'] if f['id'] == fid); _p = _f['p']
            return sum(q[0] for q in _p) / len(_p), sum(q[1] for q in _p) / len(_p), _f['ebene']
        _KS = ('Kesselhaus als Basis (Paket K1; Entscheidungen 11.11., 22:02–23:04, 09.12., 00:39; geplant-nicht-im-plan.md 1 und 10). Unterschlupf wie San Andreas: am Bett Schlafen (Uhr 8 Stunden weiter) '
               'und Speichern (wird eine Seite im Pausenmenü, Uhr + 6 Stunden); am Kleiderschrank (Wohnbereich, freie Fläche) Kleidung wechseln – alle je getragenen Kleidungen; am Lagerplatz in der Halle Waffen '
               'und Ware ein- und auslagern (bis 200 Stück). Alles über Taste L (Menü der Handlungen) mit Auswahl. ')
        _KF = 'Aussehen und Texte sind Platzhalter (Blatt aus Papier, [Ladebild …], [Hinweis …]); kein Schrank- oder Lagermöbel (Stellflächen der Innendaten); keine Heilung im Schlaf (Frage); Growhaus, Stellplätze und Einrichten kommen mit K2–K4 (mechaniken-plan.md).'
        _st = next((o for o in D['orte'] if '(Start)' in o['n']), D['orte'][0])
        _kn = []
        for _fid, _n, _z in (('wohnen_bett', 'Test: Kesselhaus – Bett (Schlafen, Speichern)', 'Hier: am Bett auf der Empore. L → „Schlafen (8 Stunden)“ oder „Speichern (Kesselhaus)“. In der Halle darunter wird das Bett nicht angeboten.'),
                             ('wohnen_frei', 'Test: Kesselhaus – Kleiderschrank', 'Hier: an der freien Fläche des Wohnbereichs (Kleiderschrank). Der Sprung legt eine zweite Kleidung in den Schrank. L → „Kleidung wechseln“ → Auswahl.'),
                             ('lager_1', 'Test: Kesselhaus – Lager (Waffe und Ware)', 'Hier: am Lagerplatz in der Halle. Der Sprung gibt eine Pistole und 5 Stück Ware. L → „Waffe ins Lager“ / „Ware ins Lager“ (1, 10, alles), danach „… aus dem Lager“.')):
            _x, _y, _e = _kh(_fid); _o = dict(n=_n, x=round(_x, 2), z=round(_y, 2), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_KS + _z, fehlt=_KF)
            if _e: _o['innen_y'] = _KE[_e]
            _kn.append(_o)
        _kn.append(dict(n='Test: Kesselhaus – Neues Spiel (Anfang)', x=_st['x'], z=_st['z'], blick=_st.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
            soll=_KS + 'Hier: der Anfang eines neuen Spiels (wie „Neues Spiel“ im Hauptmenü): drei Ladebilder als Blatt – [Knast], [Anwalt], [Schlüssel vom anonymen Wohltäter] – weiter mit Enter, Leertaste oder Klick; '
                 'danach stehst du am Bahnhofsvorplatz mit 0 DM (das Startgeld nimmt der Anwalt), das Ziel Kesselhaus steht auf Karte und Minikarte. Betrittst du das Kesselhaus, beginnt der Einstieg: oben in der Mitte '
                 'ein Hinweis – erstes Geld, erster Einkauf, erstes Auto (ohne Sperre, frei spielbar).', fehlt=_KF))
        for _i, _o in enumerate(_kn): D['orte'].insert(1 + _i, _o)
# MH-M K1b Ende
# MH-M K2b Anfang (Strang M, Auftrag 2026-12-09-2217-k2b, Bauzettel docs/plan/bauzettel-growhaus-mh.md Abschnitt 7): Sprungpunkte „Test: Growhaus – …“ an zwei Lagerplätzen
# der Halle (Stellflächen aus D['innen'], wie K1b) und vor der Tür des Baumarkts (D['k3w']['laeden'], Art baumarkt); was der Sprung mitbringt, legt growhaus_schicht.js dazu
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1' and D.get('innen') and '_KR' in globals() and _KR:
    _GS = ('Growhaus im Kesselhaus nach Weed Firm (Paket K2; Entscheidungen „Immobilien und Geld“: Growhaus zuerst; geplant-nicht-im-plan.md 1 und 9). An den Lagerplätzen der Halle stehen Töpfe '
           '(2 von Anfang an, bis 4 je Platz): säen (Samen beim Hehler), gießen (Wasserflaschen aus Getränke- und Lebensmittelläden; hält 12 Spielstunden feucht, 24 Stunden trocken = verwelkt), warten '
           '(1 Spielstunde = 2 echte Minuten, ein Tag 48 Minuten; Schlafen am Bett spult 8 Stunden vor), ernten in die Tasche, Schoki pressen (2 → 3), verkaufen an Leute auf der Straße („Ticken“) oder selbst rauchen. '
           'Plattenspieler (Elektroladen) mit gefundenem Tonträger: alles wächst 1,25-mal so schnell. Rechts oben steht am Lagerplatz eine Tafel mit den Töpfen. Alles über Taste L (Menü der Handlungen). ')
    _GF = 'Töpfe, Pflanzen, Presse und Plattenspieler sind nicht zu sehen (nur Tafel und Menü); Sorten, Texte und Ware sind Platzhalter ([Sorte 1] …); kein Zusammen-Rauchen mit Kunden (Frage); Aufmerksamkeit der Mächte erst mit M3; keine Musik zu hören (Radio M10).'
    _gn = []
    for _fid, _n, _z in (('lager_1', 'Test: Growhaus – Säen und gießen', 'Hier: am ersten Lagerplatz (2 leere Töpfe). Der Sprung gibt Samen und 4 Flaschen Wasser. L → „Samen in einen Topf säen“ (Sorte wählen) → „Pflanzen gießen“; die Tafel rechts oben zeigt Anteil und feucht/trocken. Dann am Bett schlafen und wiederkommen.'),
                         ('lager_2', 'Test: Growhaus – Ernte, Schoki und Musik', 'Hier: am zweiten Lagerplatz. Der Sprung stellt eine reife Pflanze hin und bringt Presse und Plattenspieler. L → „Ernten“ (Ware in die Tasche) → „Schoki pressen“ → „Plattenspieler an/aus“. Danach draußen an Leute verkaufen (Ticken) oder rauchen.')):
        _x, _y, _e = _kh(_fid); _o = dict(n=_n, x=round(_x, 2), z=round(_y, 2), blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_GS + _z, fehlt=_GF, platz=_fid)
        if _e: _o['innen_y'] = _KE[_e]
        _gn.append(_o)
    _bm = next((l for l in D['k3w']['laeden'] if l['art'] == 'baumarkt'), None)
    if _bm:
        _t = _bm.get('tuer') or [_bm['x'], _bm['y']]
        _gn.append(dict(n='Test: Growhaus – Einkauf im Baumarkt', x=round(_t[0], 2), z=round(_t[1], 2), blick=round(math.atan2(_bm['x'] - _t[0], -(_bm['y'] - _t[1])), 2), fest=1, neu=1, k='Neu zum Testen',
            soll=_GS + 'Hier: vor der Tür des Baumarkts (' + _bm['id'] + ', Öffnungszeiten der Wirtschaft; abends und sonntags zu – dann sagt das Menü [zu]). Der Sprung gibt 200 DM. L → „Topf mit Erde kaufen“ (15 DM) oder „Presse kaufen“ (45 DM) – beides steht danach im Kesselhaus. Wasser gibt es in Getränke- und Lebensmittelläden, Samen beim Hehler (Pfandhaus, Spielhalle, Wettbüro, Hafenkneipe), den Plattenspieler im Elektroladen.', fehlt=_GF))
    _k0 = next((i for i, o in enumerate(D['orte']) if o['n'].startswith('Test: Kesselhaus – ')), 1)
    for _i, _o in enumerate(_gn): D['orte'].insert(_k0 + _i, _o)
# MH-M K2b Ende
# MH-M K3b Anfang (Strang M, Auftrag 2026-12-10-0019-k3b, Bauzettel docs/plan/bauzettel-bauen-mh.md Abschnitt 8): Bauplätze als D['bau'] (Daten-Ergänzung art/karte3/bauplaetze.json, keine
# Kartenänderung) und Sprungpunkte „Test: Bauen – …“ am Bauplatz B1 und vor den Türen von Baumarkt und Amt (D['k3w']['laeden']); was der Sprung mitbringt, legt bau_schicht.js dazu
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1' and D.get('k3w') and os.path.exists('art/karte3/bauplaetze.json'):
    D['bau'] = json.load(open('art/karte3/bauplaetze.json'))
    _BS = ('Bausystem am Grundstück des Kesselhauses (Paket K3; Entscheidungen 12.11., 1:17 und 2:23, bausystem.md; geplant-nicht-im-plan.md 18–20). Sieben feste Bauplätze im Hof und Garten, '
           'acht Bauteile in 2–3 Stufen (Stellplatz → Carport → Garage, Werkstatt, Lager, Anbau, Einfriedung, Zwinger, Sitzplatz, Sportecke). Baustoff im Baumarkt kaufen und liefern lassen (+25 DM, '
           'kommt nach einem Spieltag), selbst im Transporter holen oder nachts klauen; bauen selbst: anfangen (Baustoff wird verbraucht, Baugrube), am Bau arbeiten (je 2 Spielstunden; Rohbau, fertig). '
           'Schwarzbau: manchmal kommt ein Brief vom Amt, zwei Tage später der Besuch (500 DM Strafe oder Abriss) – außer man hat beim Amt geschmiert (300 DM, 30 Tage). Alles über Taste L (Menü der Handlungen). ')
    _BF = 'Baustellen und Stufen sind graue/farbige Kästen (Platzhalter, keine Bilder); Namen der Bauteile sind Platzhalter ([Carport] …); die Nutzen (Stellplätze, Werkstatt, Lager …) wirken erst mit M3/M4; keine Crew, die baut; kein Klauen auf Baustellen in der Stadt (Frage).'
    _B1 = next(b for b in D['bau']['bauplaetze'] if b['id'] == 'B1')
    # Standort 1 m vor dem Rand des Bauplatzes auf der Seite des Hofs (Rand-Abstand des Kerns 2 m, W-K3-11): vom Mittelpunkt Richtung Hof, bis außerhalb des Umrisses, dann 1 m weiter
    def _innen(px, py, P):
        c = False
        for i in range(len(P)):
            (x1, y1), (x2, y2) = P[i], P[i - 1]
            if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
        return c
    _hx, _hy = D['bau']['grundstueck']['hof']; _dl = math.hypot(_hx - _B1['x'], _hy - _B1['y']); _ux, _uy = (_hx - _B1['x']) / _dl, (_hy - _B1['y']) / _dl
    _s = 0.0
    while _innen(_B1['x'] + _ux * _s, _B1['y'] + _uy * _s, _B1['p']): _s += 0.05
    _s += 1.0
    _bn = [dict(n='Test: Bauen – Bauplatz (anfangen und arbeiten)', x=round(_B1['x'] + _ux * _s, 2), z=round(_B1['y'] + _uy * _s, 2), blick=round(math.atan2(_ux, -_uy), 2), fest=1, neu=1, k='Neu zum Testen',
                soll=_BS + 'Hier: am Bauplatz B1 neben dem Stellplatz (rechts oben eine Tafel mit Platz, Katalog und Baustoff). Der Sprung legt 60 Baustoff auf den Hof. L → „Bau anfangen“ → Bauteil wählen, dann „Am Bau arbeiten“ bis fertig: Baugrube (dunkel), Rohbau (grau), fertig (Farbe des Bauteils).', fehlt=_BF)]
    for _art, _n, _z in (('baumarkt', 'Test: Bauen – Baustoff im Baumarkt', 'Hier: vor dem Baumarkt (abends und sonntags zu). Der Sprung gibt 300 DM. L → „Baustoff kaufen und liefern lassen“ → Menge; die Lieferung liegt einen Spieltag später auf dem Hof (am Bett schlafen spult vor). Mit einem Transporter: „in den Transporter laden“, am Hof abladen. Ist der Baumarkt zu: „Baustoff klauen“.'),
                         ('amt', 'Test: Bauen – Amt (Brief und Schmieren)', 'Hier: vor dem Amt. Der Sprung gibt 400 DM und einen Brief vom Amt (Besuch in zwei Tagen). L → „Jemanden beim Amt schmieren“ (300 DM) – dann wird der Besuch abgewendet; ohne Schmieren: 500 DM Strafe oder Abriss der jüngsten Stufe.')):
        _L = next((l for l in D['k3w']['laeden'] if l['art'] == _art), None)
        if _L:
            _t = _L.get('tuer') or [_L['x'], _L['y']]
            _bn.append(dict(n=_n, x=round(_t[0], 2), z=round(_t[1], 2), blick=round(math.atan2(_L['x'] - _t[0], -(_L['y'] - _t[1])), 2), fest=1, neu=1, k='Neu zum Testen', soll=_BS + _z, fehlt=_BF))
    _k0 = next((i for i, o in enumerate(D['orte']) if o['n'].startswith('Test: Growhaus – ') or o['n'].startswith('Test: Kesselhaus – ')), 1)
    for _i, _o in enumerate(_bn): D['orte'].insert(_k0 + _i, _o)
# MH-M K3b Ende
# MH-M F2 Anfang (Strang M, Auftrag 2026-12-10-0218-f2, Bauzettel docs/plan/bauzettel-lenkrad-mh.md): Sprungpunkt zum Fix „Lenkrad doppelt“ – derselbe Wagen wie „Test: Fahren – Gerade“
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _g = next((o for o in D['orte'] if o['n'] == 'Test: Fahren – Gerade'), None)
    if _g and _g.get('auto'):
        _o = dict(n='Test: Fahren – Ich-Sicht (ein Lenkrad)', x=_g['x'], z=_g['z'], blick=_g['blick'], auto=list(_g['auto']), fest=1, neu=1, k='Neu zum Testen',
                  soll='Fehler F2 behoben (10.12.): F einsteigen, V bis zur Ich-Sicht – nur das Lenkrad des Armaturenbretts mit den gezeichneten Händen, kein zweites Lenkrad darüber. Aussteigen: die Hand je Waffe ist wieder da.',
                  fehlt='–')
        _k0 = next((i for i, o in enumerate(D['orte']) if o['n'].startswith('Test: Bauen – ')), 1)
        D['orte'].insert(_k0, _o)
# MH-M F2 Ende
# MH-M M1b-10 Anfang (Strang M, Auftrag 2026-12-10-0319-m1b, Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 10): Sprungpunkt „nur Machbares“ am Kiosk
# (dort standen vorher die meisten unmöglichen Angebote: Kündigen, Schicht beenden, Musik aufhören …)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _q = next((o for o in D['orte'] if o['n'] == 'Test: Aktion – Kiosk'), None)
    if _q:
        _o = dict(n='Test: Aktion – nur Machbares', x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
                  soll='Wunsch 10.12., 01:52 umgesetzt: Hinweis [E] und Menü L zeigen nur, was jetzt geht. Ohne Geld fehlen hier die Käufe, ohne Stelle „Kündigen“ und „Schicht beenden“, ohne Gitarre „Straßenmusik“; ist der Laden zu (nachts, Uhr im Entwickler-Fenster), fehlen Überfall und Schutzgeld. Mit Geld (Sprung „Test: Bauen – Baustoff im Baumarkt“ gibt 300 DM) erscheinen die Käufe. Auswahlen, die nicht gehen (zu teure Waffe, leeres Fach), stehen nicht mehr in der Liste.',
                  fehlt='Ob etwas gelingt (Taxi kommt, Person gibt nach, Kunde kauft), zeigt sich weiter erst beim Ausführen. Kesselhaus, Growhaus und Bauen behalten ihre eigenen Regeln.')
        _k0 = next((i for i, o in enumerate(D['orte']) if o['n'] == 'Test: Fahren – Ich-Sicht (ein Lenkrad)'), 1)
        D['orte'].insert(_k0, _o)
# MH-M M1b-10 Ende
# MH-M N1 Anfang (Strang M, Auftrag 2026-12-10-0618-n1, Bauzettel docs/plan/bauzettel-leute-mh.md): Sprungpunkt am Markt für verschiedene Leute, Spiegel-Fehler und Polizei zu Fuß
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _q = next((o for o in D['orte'] if o['n'].startswith('Test: Gesamt – Markt')), None) or next((o for o in D['orte'] if o['n'] == 'Test: Leute – Markt (Streit, Gefahr)'), None)
    if _q:
        D['orte'].insert(1, dict(n='Test: Leute – verschieden, Polizei zu Fuß', x=_q['x'], z=_q['z'], blick=_q.get('blick', 0.0), fest=1, neu=1, k='Neu zum Testen',
            soll='N1/N2 (10.12.): Die Leute am Markt sehen verschieden aus – Jacke, Hose, Haut, Größe und Breite je Person, nach ihrer Gruppe (Arbeiter blau/orange, Geschäftsleute dunkel, Ältere beige/grau, Nachtschwärmer schwarz/lila/türkis …). '
                 'Spring (Leertaste) oder renn: die anderen machen es nicht mehr nach (vorher sprangen alle mit). Ich-Sicht (V): die Leute sind jetzt auch dort zu sehen. '
                 'Polizei: Streifenwagen grün mit weißem Dach; beim Zugriff steigen zwei Beamte in grüner Jacke und beiger Hose aus und kommen zu Fuß auf dich zu (Schleife: Sprungpunkt „Test: Spielrunde – Waffe, Leute, Polizei“).',
            fehlt='Alle tragen noch dieselbe gezeichnete Puppe (ein Gesicht, eine Frisur), nur umgefärbt und gestreckt; keine Mützen, keine eigenen Bilder je Gruppe. Beamte zu Fuß sind nur zu sehen – treffen kann man sie noch nicht (eigener Schritt).'))
# MH-M N1 Ende
# MH-M Abend Anfang (Strang M, Auftrag 2026-12-09-1718-abend, strang-lauf.md Punkt 10: „Neu zum Testen“ zeigt nur die neuen Stellen der Stränge M/H und des Lichts):
# die Sprungpunkte der Spielfassung vom 03.12. („Test: Spiel – …“) rücken in eine eigene Gruppe. Nur mit SPIEL=1 und MH_M=1; Lage, Reihenfolge und Inhalt bleiben gleich.
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    for _o in D['orte']:
        if _o['n'].startswith('Test: Spiel – ') and _o.get('k') == 'Neu zum Testen': _o['k'] = 'Spielfassung (03.12.)'; _o['neu'] = 0
# MH-M Abend Ende
# SPIELFASSUNG Anfang: Böden, Himmel, Zugänge (Auftrag 2026-12-03-2135-boden-zugaenge, Bauzettel docs/plan/bauzettel-boden-zugaenge.md) – nur mit SPIEL_KIT=1 und
# SPIEL_BODEN=probe (Flächen und Türbilder bis 120 m um die 6 Probestellen, Regel 18) oder SPIEL_BODEN=stadt. Himmel, Marken und Taste O gelten überall (Bedienung, keine Bauregel).
_SBo = os.environ.get('SPIEL_BODEN')
if _SBo and os.environ.get('SPIEL_KIT') == '1' and os.environ.get('SPIEL_BILDER'):
    import base64 as _b64
    from shapely.geometry import Point as _Pt, LineString as _LS
    from shapely.strtree import STRtree as _STR
    from scipy.spatial import cKDTree as _KD
    _url = lambda pf: 'data:image/webp;base64,' + _b64.b64encode(open(pf, 'rb').read()).decode()
    _BO_ORTE = [(1262, 1644), (1062, 642), (1615, 1491), (500, 1615), (1386, 401), (600, 1780)]; _BO_R = 120
    _BO_ORTE += [(1149, 1700), (850, 834), (1117, 1258), (1067, 1128), (1845, 1170), (1556, 2008), (2148, 1532)]   # zweiter Prüfer, Befund 18: auch Pflaster/Markt, Siedlung, Wohnhof 50er, Parkplatz, Gewerbe, Speicher, Sonderfläche
    _im = (lambda x, y: any(math.hypot(x - a, y - b) <= _BO_R for a, b in _BO_ORTE)) if _SBo == 'probe' else (lambda x, y: True)
    # Bild-Codes der Flächen (≥ 100); Maßstab in m je Bild und Abtönung (Palette: mattes Grün, nicht kräftig)
    _BB = {101: ('g_rasen', 'rasen', 6.0, [.84, .88, .74]), 102: ('g_rasen_arm', 'rasen_arm', 6.0, [.95, .95, .9]), 103: ('g_hof', 'hof', 6.0, [.95, .95, .95]),
           104: ('g_kopf', 'kopf', 1.4, [.95, .95, .95]), 105: ('g_klinker', 'klinker', 1.5, [.92, .9, .9]), 106: ('g_granit', 'granit', 1.0, [.95, .95, .95]),
           107: ('g_platten', 'platten', 1.0, [.95, .95, .95]), 108: ('g_asphalt', 'asphalt_einfach', 8.0, [.95, .95, .95]), 109: ('g_hafen', 'hafen', 5.0, [.92, .92, .92]),   # Maßstab nach Steingröße (zweiter Prüfer 1–3): Großpflaster ~0,2 m, Klinker ~0,22 m, Platten 0,5 m
           110: ('g_rasen', 'rasen', 6.0, [.84, .88, .74])}          # 110: Rasen mit Plattenwegen (Wohnhof der 50er, Platte)
    if os.path.exists('art/spiel/grundteile/b_kopfstein.webp') and os.environ.get('SPIEL_GRUNDTEILE', '1') == '1':   # Grundteile (Nacht 07.12.): Böden im Stil der Stilprobe; Maßstab nach Steinen je Kachel (Kopfstein ~26 × 0,18 m, Platten 6 × 0,4 m, Hofpflaster ~28 × 0,1 m)
        _BB.update({103: ('g_hof', '../grundteile/b_hof', 2.8, [1, 1, 1]), 104: ('g_kopf', '../grundteile/b_kopfstein', 4.7, [1, 1, 1]),
                    107: ('g_platten', '../grundteile/b_gehweg', 2.4, [1, 1, 1]), 108: ('g_asphalt', '../grundteile/b_asphalt', 8.0, [1, 1, 1])})
    _HV = [(sum(q[0] for q in _k['p']) / len(_k['p']), sum(q[1] for q in _k['p']) / len(_k['p']), _k.get('viertel') or '') for _k in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']]
    _kd = _KD([(a, b) for a, b, _ in _HV])
    _markt = [_pl for _pl in K.get('plaetze', []) if 'markt' in _pl['n'].lower()]
    from shapely.geometry import Polygon as _Pg
    _markt = [_Pg(_pl['p']) for _pl in _markt if len(_pl['p']) >= 3]
    def _bild(t, x, y):
        if os.environ.get('SPIEL_BODEN_GEGENPROBE') == 'flach': return t
        if t == 3: _d, _i = _kd.query((x, y)); return 102 if _d < 150 and _HV[_i][2].startswith('Platte') else 101
        if t == 21: return 106 if any(m.contains(_Pt(x, y)) for m in _markt) else 105
        return {30: 103, 31: 103, 32: 103, 33: 101, 34: 103, 35: 110, 36: 108, 37: 109, 38: 109, 39: 107, 20: 108}.get(t, t)   # 30 Hof wie im Bauzettel, 34 Blockrand: Hof (Prüfer 15)
    _nb = 0
    for _f in D.get('formen') or []:
        _T = _f[2]; _a = 0; _mx = _mz = 0
        for _k in range(0, len(_T), 6):
            _aa = abs((_T[_k + 2] - _T[_k]) * (_T[_k + 5] - _T[_k + 1]) - (_T[_k + 4] - _T[_k]) * (_T[_k + 3] - _T[_k + 1])) / 2; _a += _aa
            _mx += (_T[_k] + _T[_k + 2] + _T[_k + 4]) / 3 * _aa; _mz += (_T[_k + 1] + _T[_k + 3] + _T[_k + 5]) / 3 * _aa
        if not _a or not _im(_mx / _a, _mz / _a): continue
        _n = _bild(_f[0], _mx / _a, _mz / _a)
        if _n != _f[0]: _f[0] = _n; _nb += 1
    for _c, (_k, _d, _m, _t) in _BB.items(): D['kit'][_k] = _url('art/spiel/boden/' + _d + '.webp')
    print('Böden: %d Flächen mit Bild (%s)' % (_nb, _SBo))
    # Türbild an der echten Ladentür: flacher Körper 1,6 × 0,12 m, 2,6 m hoch, mittig auf der nächsten Hauswand (Bild art/spiel/fassade/tuer.webp, nur Erdgeschoss-Hälfte)
    _segs = []; _segh = []
    for _hh in HAUS:
        if _hh['h'] < 2.5: continue                                                   # Wände: alle Körper ab 2,5 m Höhe (k = 0 heißt nur ohne Kollision, z. B. G2004 an L103), keine Dachplatten
        _P = _hh['p']
        for _i in range(len(_P)): _segs.append(_LS([_P[_i], _P[(_i + 1) % len(_P)]])); _segh.append(_hh)
    _tree = _STR(_segs); D['arten'].append('ladentuer'); _ia = len(D['arten']) - 1; D['fas'].append(['f2_tuer', [1, 1, 1], 1.2]); D['kit']['f2_tuer'] = _url('art/spiel/fassade/tuer.webp')
    _nt = 0; D['tueren'] = []; D['tuerNormal'] = {}; _ohne = 0
    for _l in D['k3w']['laeden']:
        if not _l.get('tuer'): continue
        _pt = _Pt(_l['tuer']); _kand = list(_tree.query(_pt.buffer(2.0)))                # Kandidaten bis 2 m, dann der wirklich nächste (nearest allein griff bei L103 daneben)
        _j = min(_kand, key=lambda q: _segs[q].distance(_pt)) if _kand else _tree.nearest(_pt); _sg = _segs[_j]
        if _sg.distance(_pt) > 1.5: _ohne += 1; continue                            # Tür nicht an einer Wand (Daten) – kein Türbild, gezählt
        (_x0, _y0), (_x1, _y1) = _sg.coords; _L = math.hypot(_x1 - _x0, _y1 - _y0) or 1; _tx, _ty = (_x1 - _x0) / _L, (_y1 - _y0) / _L
        _pp = _sg.interpolate(_sg.project(_pt)); _nx, _ny = -_ty, _tx
        if (_l['tuer'][0] - _l['x']) * _nx + (_l['tuer'][1] - _l['y']) * _ny < 0: _nx, _ny = -_nx, -_ny     # Normale nach außen (weg von der Ladenmitte)
        D['tuerNormal'][_l['id']] = [round(_nx, 3), round(_ny, 3)]
        if not _im(*_l['tuer']): continue
        _cx, _cy = _pp.x + _nx * .03, _pp.y + _ny * .03; _hw, _hd = .6, .06                       # Tür 1,2 × 2,4 m (architektur.md 1)
        _poly = [[_cx - _tx * _hw - _nx * _hd, _cy - _ty * _hw - _ny * _hd], [_cx + _tx * _hw - _nx * _hd, _cy + _ty * _hw - _ny * _hd], [_cx + _tx * _hw + _nx * _hd, _cy + _ty * _hw + _ny * _hd], [_cx - _tx * _hw + _nx * _hd, _cy - _ty * _hw + _ny * _hd]]
        if _l['id'] in D.get('rasterLaeden', ()): D['tueren'].append([round(_cx, 2), round(_cy, 2), _l['id']]); continue   # mit Raster sitzt die Ladentür im Fassadenbild (Rolle L); Türkörper nur, wo das Raster den Laden nicht setzen konnte
        _z = _segh[_j]['z']; HAUS.append(dict(p=[[round(a, 3), round(b, 3)] for a, b in _poly], z=_z, h=2.4, u=_z, s=1, a=_ia, d=0, nr=990001 + _nt, k=1)); _nt += 1
        D['tueren'].append([round(_cx, 2), round(_cy, 2), _l['id']])
    print('Türbilder: %d (Türen ohne Wand bis 1,5 m: %d)' % (_nt, _ohne)); D['tuerOhneWand'] = _ohne
    _HS = '_gedeckt' if os.path.exists('art/spiel/himmel/tag_gedeckt.webp') and os.environ.get('SPIEL_GRUNDTEILE', '1') == '1' else ''   # gedeckter Himmel nach Referenz 6 (tools/karte3/himmel_angleich.py)
    for _k in ('tag', 'abend', 'nacht'): D['spielBild']['himmel_' + _k] = _url('art/spiel/himmel/' + _k + _HS + '.webp')
    D['spielBild']['laden_kopier'] = _url('art/spiel/laden/kopier.webp')
    D['spielZugangRegeln'] = dict(BODEN={str(c): [k, m, t] for c, (k, d, m, t) in _BB.items()}, bereich=(dict(orte=_BO_ORTE, r=_BO_R) if _SBo == 'probe' else None),
                                  HIMMEL_RAND={k: v for k, v in ((k, [round(c / 255, 3) for c in Image.open('art/spiel/himmel/' + k + _HS + '.webp').convert('RGB').crop((0, 470, 2048, 512)).resize((1, 1), Image.BOX).getpixel((0, 0))]) for k in ('tag', 'abend', 'nacht'))})
# SPIELFASSUNG Ende
html = open('tools/welt_motor.html').read().replace('__VERKEHRKERN__', KERN).replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
html = html.replace('<b>THE BLOCK · Rohbau</b><small>Karte 2 · ganze Stadt · ohne Bilder · Lieferung 1a + 1b</small>', '<b>THE BLOCK · Karte 3</b><small>%s</small>' % ('L3 · Boden und Felder aus der Geometrie' if GEO_FL is not None else 'Schritt 4/5 · Flächen und Grundstücke'))
if GELD_PROBE: html = html.replace('</script></body></html>', '</script><script>' + GELD_PROBE + '</script></body></html>')   # Probe Geld läuft nach dem Motor (liest window.__k3)
if GELD_PROBE:                                                          # Zeichen-Haken für die stehenden Lieferwagen (nur Probe-Spieldatei): hinter den geparkten Autos
    _alt = "K3V.belegt.get(p.id)!=='fest')continue;kasten(p.x,bodenY(p.x,p.y),p.y,p.a+Math.PI/2,4.3,1.7,1.45,AFARBE[(p.richtung*7+Math.round(p.s))%AFARBE.length])}}"
    assert html.count(_alt) == 1, 'Zeichen-Haken: Stelle im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, _alt[:-1] + 'if(window.__k3zeichne)window.__k3zeichne(kasten,bodenY,eye,AFARBE)}')
# AUSBAU-E Anfang: Kern und Motor-Haken der Innenräume (nur INNEN=1)
if os.environ.get('INNEN') == '1': html = _IP.html(html)
# AUSBAU-E Ende
# AUSBAU-GESAMT Anfang: UI-System (Auftrag 2026-12-02-1746-ui, Bauzettel docs/plan/bauzettel-ui-system.md) – nur in Probe-Dateien (Probe-Code oder INNEN=1),
# sammelt alle Zettel der Proben in ein Entwickler-Fenster mit Reitern; die Hauptspieldatei bleibt byte-gleich
if GELD_PROBE or os.environ.get('INNEN') == '1':
    assert html.count('</script></body></html>') >= 1, 'UI-System: Ende der Seite nicht gefunden'
    _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/ui_system.js').read() + html[_k:]
# AUSBAU-GESAMT Ende
# SPIELFASSUNG Anfang (Auftrag 2026-12-03-1353-spielfassung, Bauzettel docs/plan/bauzettel-spielfassung.md): nur mit SPIEL=1 → dist/der-block-spiel.html;
# Spiel-Schicht über den Kernen (Leiste, Aktionsmenü auf L, geführte Runde, Entwickler-Fenster hinter U); ohne SPIEL=1 bleibt jede Ausgabe byte-gleich
if os.environ.get('SPIEL') == '1':
    assert GELD_PROBE and os.environ.get('INNEN') == '1', 'SPIEL=1 braucht die gemeinsame Probe (GAMEDESIGN=1, AUSBAU_A–D=1, INNEN=1)'
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/spiel.js', 'tools/karte3/spiel_ui.js', 'tools/karte3/spiel_bilder.js', 'tools/karte3/spiel_zugang.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'Code im Zeilenkommentar (F84/F86) – erst beheben:\n' + _pk.stdout   # Sperre beim Bauen statt Erinnerung (viertes Mal: F86)
    _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/karte3/spiel.js').read() + html[_k:]
    # MH-M U3 Anfang (Strang M, Auftrag 2026-12-09-1318-u3a, Bauzettel docs/plan/bauzettel-karte-mh.md): Karten-Kern vor der Spiel-UI, nur mit MH_M=1
    if os.environ.get('MH_M') == '1':
        _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'src/k3/karte.js'], capture_output=True, text=True)
        assert _pk.returncode == 0, 'U3a: Code im Zeilenkommentar (F86): ' + _pk.stdout
        _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('src/k3/karte.js').read() + html[_k:]
    # MH-M U3 Ende
    _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/karte3/spiel_ui.js').read() + html[_k:]   # Spiel-UI (Auftrag 2026-12-03-1618-spiel-ui)
    if os.environ.get('SPIEL_BILDER') and os.environ.get('SPIEL_KIT') == '1':          # Bilder (Auftrag 2026-12-03-2003-bilder-einbauen): Motor-Einsätze nur in der Spielfassung
        for _alt, _neu in (("const F=KIT?D.fas[h.a]:null", "const F=KIT?(h.fz!=null?D.fasH[h.fz]:D.fas[h.a]):null"),
                           ("const n=Math.max(1,Math.round(l/9.6));u0=l<6.2?.34:0;u1=l<6.2?.66:n", "const n=F[2]?l/F[2]:Math.max(1,Math.round(l/9.6));u0=l<6.2&&!F[2]?.34:0;u1=l<6.2&&!F[2]?.66:n"),   # eigene Fassaden: Achse fest 3 m (Bild läuft in Feldern weiter, nicht auf ganze Bilder gedehnt)
                           ("(dn==='flach'||dn==='karo')?'d_flach':'d_ziegel'", "h.dk||((dn==='flach'||dn==='karo')?'d_flach':'d_ziegel')"),
                           ("dtv=(DT[dn]||DT.flach).map(c=>c*ton)", "dtv=(h.dt||DT[dn]||DT.flach).map(c=>c*ton)"),
                           ("const KSKALA={w_beton:5,", "const KSKALA={d2_alt:2,d2_ziegel:2,d2_schiefer:3,d2_blech:5,w_beton:5,")):
            assert html.count(_alt) == 1, 'Bilder: Stelle im Motor nicht genau einmal gefunden: ' + _alt
            html = html.replace(_alt, _neu)
        _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/karte3/spiel_bilder.js').read() + html[_k:]
    if D.get('rasterKeys'):                                                          # Fassaden-Raster (Auftrag 2026-12-06-1638-raster): Wände mit Raster zeichnet RW, nur in der Spielfassung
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
            assert html.count(_alt) == 1, 'Raster: Stelle im Motor nicht genau einmal gefunden: ' + _alt[:60]
            html = html.replace(_alt, _neu)
    if D.get('autobild'):                                                             # Autos als Bild: Programm mit Durchsicht (Alpha), Wagen je Modell in eigenem Puffer, nur im Block des Verkehrs
        _AJS = ("let KB_AN=0,ABV={},ABB={};const AB_AUS=(()=>{try{return new URLSearchParams(location.search).get('autobild')==='0'}catch(e){return false}})();window.__autoBild={n:0,kasten:0,lang:0,kurz:0,keinWagen:0,fahrbar:0,fahrbarKasten:0,eigen:0,neigeAB:0,neigeVorn:null};"
                # MH-H F1 (09.12.): fahrbare Wagen (karren) als Bild – Längen der Bildpuffer merken, neue Ecken erkennen und wie neige() im Motor kippen
                "const abLaenge=()=>{const o={};for(const q in ABV)o[q]=ABV[q].length;return o},abNeu=j0=>{for(const q in ABV)if(ABV[q].length>(j0[q]||0))return true;return false};"
                "function neigeAB(j0,k){const c=k.fz.c;if(!c.pitch&&!c.roll)return;const pa=c.pitch*.05,ra=c.roll*.08,fx=Math.sin(k.b),fz=-Math.cos(k.b),rx=-fz,rz=fx;let sv=0,sl=0,nv=0;"
                "for(const q in ABV){const A=ABV[q];for(let i=j0[q]||0;i<A.length;i+=8){const dx=A[i]-k.x,dz=A[i+2]-k.z,l=dx*fx+dz*fz,d=l*pa+(dx*rx+dz*rz)*ra;A[i+1]+=d;window.__autoBild.neigeAB++;if(l>.1){sv+=d;sl+=l;nv++}}}"
                "if(nv)window.__autoBild.neigeVorn={dy:sv/nv,l:sl/nv,pa:pa}}"
                "function autoBild(x,y,z,b,L,B,H,f){if(AB_AUS)return false;if(L>6.5){window.__autoBild.lang++;return false}if(L<2.5){window.__autoBild.kurz++;return false}if(H<1||B<1.3){window.__autoBild.keinWagen++;return false}const ix=Math.max(0,AFARBE.indexOf(f)),key=L>=4.6?'liefer':(ix%10<6?'ost':'west'),m=D.autobild[key];if(!m)return false;"
                "const fx=Math.sin(b),fz=-Math.cos(b),rx=-fz,rz=fx,P=(l,q,yy)=>[x+fx*l+rx*q,yy,z+fz*l+rz*q],w=B/2,A=ABV[key]||(ABV[key]=[]),t=f.map(v=>.78+.3*v),"
                "U=(R,u)=>(R[0]+(R[2]-R[0])*u)/1024,V=(R,v)=>(R[1]+(R[3]-R[1])*v)/1024,"
                "fq=(a,b2,c2,d,h)=>{for(const q of[a,b2,c2,a,c2,d])A.push(q[0][0],q[0][1],q[0][2],q[1],q[2],t[0]*h,t[1]*h,t[2]*h)},"
                "lv=fr=>L/2-fr*L,su=fr=>m.vs==='L'?fr:1-fr,ou=fr=>m.vo==='L'?fr:1-fr,"
                "seite=(qs,h)=>fq([P(L/2,qs,y),U(m.S,su(0)),V(m.S,1)],[P(-L/2,qs,y),U(m.S,su(1)),V(m.S,1)],[P(-L/2,qs,y+H),U(m.S,su(1)),V(m.S,0)],[P(L/2,qs,y+H),U(m.S,su(0)),V(m.S,0)],h),"
                "dach=(f0,f1,yy)=>fq([P(lv(f0),-w,yy),U(m.O,ou(f0)),V(m.O,0)],[P(lv(f1),-w,yy),U(m.O,ou(f1)),V(m.O,0)],[P(lv(f1),w,yy),U(m.O,ou(f1)),V(m.O,1)],[P(lv(f0),w,yy),U(m.O,ou(f0)),V(m.O,1)],1.05),"
                "quer=(R,l,y0,y1,h)=>fq([P(l,-w,y+y0),U(R,0),V(R,1-y0/H)],[P(l,w,y+y0),U(R,1),V(R,1-y0/H)],[P(l,w,y+y1),U(R,1),V(R,1-y1/H)],[P(l,-w,y+y1),U(R,0),V(R,1-y1/H)],h);"
                "const hh=m.haube*H,hk=m.heck*H;seite(-w,.86);seite(w,.92);dach(0,m.kab[0],y+hh);dach(m.kab[0],m.kab[1],y+H);dach(m.kab[1],1,y+hk);"
                "quer(m.F,L/2,0,hh,.95);quer(m.F,lv(m.kab[0]),hh,H,.95);quer(m.R,-L/2,0,hk,.8);quer(m.R,lv(m.kab[1]),hk,H,.8);window.__autoBild.n++;return true}")
        _APROG = ("const P_AUTO=prog(VS,`#version 300 es\nprecision highp float;in vec2 vuv;in vec3 vc;in float vd;uniform sampler2D T;${NEBEL}out vec4 o;\n"
                  "void main(){vec4 t=texture(T,vuv);if(t.a<.5)discard;o=vec4(dunst(t.rgb*vc,vd),1.);}`);\n")
        _ADRAW = ("KB_AN=0;for(const key in ABV){const a=ABV[key];if(!a.length||!tex['k_a_'+key])continue;const f=new Float32Array(a);if(!ABB[key])ABB[key]=puffer(new Float32Array(8*6),true);"
                  "setz(P_AUTO);gl.uniform1i(gl.getUniformLocation(P_AUTO,'T'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex['k_a_'+key]);gl.bindVertexArray(ABB[key].vao);"
                  "gl.bindBuffer(gl.ARRAY_BUFFER,ABB[key].b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,f.length/8);rufe++}")
        for _alt, _neu in (("let autoB=null,autoV=[];", "let autoB=null,autoV=[];" + _AJS),
                           ("const P_GRUND=prog(VS,", _APROG + "const P_GRUND=prog(VS,"),
                           ("function kasten(x,y,z,b,L,B,H,f){", "function kasten(x,y,z,b,L,B,H,f){if(KB_AN&&autoBild(x,y,z,b,L,B,H,f)){if(KB_AN===2)window.__autoBild.fahrbar++;return}if(KB_AN)window.__autoBild.kasten++;if(KB_AN===2&&L>=2.5&&L<=6.5)window.__autoBild.fahrbarKasten++;"),
                           ("autoV=[];for(const k of karren){", "autoV=[];ABV={};window.__autoBild.n=0;window.__autoBild.kasten=0;window.__autoBild.lang=0;window.__autoBild.kurz=0;window.__autoBild.keinWagen=0;window.__autoBild.fahrbar=0;window.__autoBild.fahrbarKasten=0;window.__autoBild.eigen=0;window.__autoBild.neigeAB=0;window.__autoBild.neigeVorn=null;KB_AN=2;for(const k of karren){"),
                           ("const i0=autoV.length;kasten(k.x,k===imAuto?gy:bodenY(k.x,k.z),k.z,k.b,k.L,k.B,k.H,k.f);if(CK&&k===imAuto&&k.fz)neige(i0,k)}",
                            "const i0=autoV.length,j0=abLaenge();kasten(k.x,k===imAuto?gy:bodenY(k.x,k.z),k.z,k.b,k.L,k.B,k.H,k.f);if(k===imAuto&&abNeu(j0))window.__autoBild.eigen=1;if(CK&&k===imAuto&&k.fz){neige(i0,k);neigeAB(j0,k)}}KB_AN=0;"),
                           ("if(K3V){for(const c of K3V.autos){const q=K3V.koerper(c);", "if(K3V){KB_AN=1;for(const c of K3V.autos){const q=K3V.koerper(c);"),
                           (" if(autoV.length){if(!autoB)autoB=puffer(", " KB_AN=0;if(autoV.length){if(!autoB)autoB=puffer(")):
            assert html.count(_alt) == 1, 'Autos: Stelle im Motor nicht genau einmal gefunden: ' + _alt[:60]
            html = html.replace(_alt, _neu)
        _k = html.index(" rufe+=spurenZeichnen(setz);"); html = html[:_k] + " " + _ADRAW + "\n" + html[_k:]
    if os.environ.get('SPIEL_BRUECKE', '1') == '1':                                   # Test-Brücke (Auftrag 2026-12-07-0040-nacht; claude/the-block-gpu-tests.md): feste Befehle per postMessage, kein eval;
        _BR = ("window.__schritt=(dt,n)=>{for(let i=0;i<n;i++)schritt(dt)}")              # Antwort an e.source. Zeichnet selbst (rAF läuft im verdeckten Fenster nicht verlässlich).
        _BRJS = (";window.addEventListener('message',e=>{const m=e.data;if(!m||m.theblock!==1)return;const an=r=>{try{e.source.postMessage({theblock:1,id:m.id,r},'*')}catch(x){}};try{"
                 "if(m.cmd==='fertig')return an({fertig:!!window.__fertig,fehler:String(window.__fehler||'')});"
                 "if(m.cmd==='stand'){const K=window.__k3?__k3():null;return an({stand:window.__stand||null,autos:K?K.V.autos.length:null,leute:K&&K.F?K.F.leute.length:null,autoBild:window.__autoBild||null,gl:(()=>{const d=gl.getExtension('WEBGL_debug_renderer_info');return d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)})()})}"
                 "if(m.cmd==='orte')return an([...document.querySelectorAll('#devliste button')].map(b=>b.title));"
                 "if(m.cmd==='sprung'){const b=[...document.querySelectorAll('#devliste button')].find(x=>x.title===m.name);if(!b)return an({ok:false});b.click();return an({ok:true})}"
                 "if(m.cmd==='kamera'){kam.modus=+m.modus;return an({ok:true,modus:kam.modus})}"
                 "if(m.cmd==='schritt'){const n=Math.min(3600,+m.n||1),dt=+m.dt||1/30;for(let i=0;i<n;i++)schritt(dt);return an({ok:true})}"
                 "if(m.cmd==='messe'){const n=Math.min(600,+m.n||60),t=[];for(let i=0;i<n;i++){schritt(1/60);const a=performance.now();zeichne(1/60);gl.finish();t.push(performance.now()-a)}t.sort((x,y)=>x-y);"
                 "return an({n,mittel:t.reduce((x,y)=>x+y,0)/n,median:t[n>>1],p95:t[Math.floor(n*.95)],max:t[n-1]})}"
                 "if(m.cmd==='bild'){zeichne(0);return an({url:document.querySelector('canvas').toDataURL('image/jpeg',.8)})}"
                 "an({fehler:'unbekannter Befehl'})}catch(x){an({fehler:String(x)})}});")
        assert html.count(_BR) == 1, 'Test-Brücke: Stelle im Motor nicht genau einmal gefunden'
        html = html.replace(_BR, _BR + _BRJS)
    if D.get('rasterKeys') and D.get('rasterModus') == 'probe':                      # Probe: Erdgeschoss-Variante umschalten (lädt die Seite mit ?rv= neu)
        _k = html.rindex('</script></body></html>')
        html = html[:_k] + ("</script><script>(()=>{const v=(new URLSearchParams(location.search).get('rv'))||D.rasterVariante,b=document.createElement('div');"
                            "b.id='rasterVar';b.style.cssText='position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:50;background:#f4efe2;border:1px solid #333;padding:4px 8px;font:13px Georgia,serif';"
                            "b.innerHTML='Erdgeschoss-Variante: '+['O','A','B','C'].map(q=>'<a href=\"?rv='+q+'\" style=\"margin:0 5px;color:#222;'+(q===v?'font-weight:bold;text-decoration:underline':'')+'\">'+({O:'ohne',A:'A 0,9 m (gewählt)',B:'B 1,1 m',C:'C 1,4 m'})[q]+'</a>').join('');"
                            "document.body.appendChild(b)})();") + html[_k:]
    if D.get('spielZugangRegeln'):                                                     # Böden, Himmel, Zugänge (Auftrag 2026-12-03-2135-boden-zugaenge): Motor-Einsätze nur in der Spielfassung
        _BR = D['spielZugangRegeln']['BODEN']; _keys = sorted({v[0] for v in _BR.values()})
        _glsl = 'uniform sampler2D ' + ','.join('S%d' % i for i in range(len(_keys))) + ';'
        _zw = []
        for _c, (_k, _m, _t) in sorted(_BR.items(), key=lambda q: int(q[0])):
            _zw.append('t==%d.?texture(S%d,q/%.1f).rgb*vec3(%.2f,%.2f,%.2f)' % (int(_c), _keys.index(_k), _m, *_t))
        _ip = _keys.index('g_platten')
        _neu = ("void main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;vec3 c=t>99.?(" + ':'.join(_zw) + ":vec3(1,0,1)):farbe(t);"
                "if(t==101.||t==102.||t==110.)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.6);"            # Rasen entsättigt (zweiter Prüfer 6)
                "if(t==110.){vec2 g=abs(fract(q/14.)-.5)*14.;c=mix(c,texture(S%d,q/1.).rgb*.95,step(min(g.x,g.y),.8));}" % _ip +
                "o=vec4(dunst(raster(c*vc,vp.xz,vd),vd),1.);}`):null;")
        _bind = "if(formB&&P_FORM){setz(P_FORM);kr(P_FORM);" + "[" + ",".join("['S%d','k_%s']" % (i, k) for i, k in enumerate(_keys)) + "].forEach(([u,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[t]);gl.uniform1i(gl.getUniformLocation(P_FORM,u),i)});gl.activeTexture(gl.TEXTURE0);"
        for _alt, _n in (("void main(){vec3 c=farbe(floor(vuv.x+.5));o=vec4(dunst(raster(c*vc,vp.xz,vd),vd),1.);}`):null;", _neu),
                         ("precision highp float;in vec2 vuv;in vec3 vc;in float vd;${NEBEL}${KARO}out vec4 o;${FARBE}\nvoid main(){vec3 c=farbe(floor", None),
                         ("if(formB&&P_FORM){setz(P_FORM);kr(P_FORM);", _bind),
                         ("gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);", "gl.clearColor(.937,.914,.863,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(window.__himmel)window.__himmel(gl,eye,ziel,w,h,fov,kam.modus);"),
                         ("gl.uniform3f(gl.getUniformLocation(p,'nebelf'),.937,.914,.863)", "gl.uniform3fv(gl.getUniformLocation(p,'nebelf'),window.__nebelF||[.937,.914,.863])")):
            if _n is None: continue
            assert html.count(_alt) == 1, 'Zugänge: Stelle im Motor nicht genau einmal gefunden: ' + _alt[:60]
            html = html.replace(_alt, _n)
        _alt = "out vec4 o;${FARBE}\nvoid main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;"           # Sampler-Deklaration vor main (der Shader steht als Vorlage im Motor)
        assert html.count(_alt) == 1, 'Zugänge: Shader-Kopf der Flächen nicht gefunden'
        html = html.replace(_alt, "out vec4 o;${FARBE}" + _glsl + "\nvoid main(){float t=floor(vuv.x+.5);vec2 q=vp.xz;")
        _k = html.rindex('</script></body></html>'); html = html[:_k] + '</script><script>' + open('tools/karte3/spiel_zugang.js').read() + html[_k:]
# SPIELFASSUNG Ende
# MH-H P Anfang: Kern und Schicht des Kampf-Prototyps; Haken für die Kisten im Bild-Durchgang der Wagen (kasten mit KB_AN=0 = Kasten)
if D.get('kampfprobe'):
    _alt = "if(autoV.length){if(!autoB)autoB=puffer("
    assert html.count(_alt) == 1, 'Kampf-Prototyp: Stelle im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, "if(window.__kpKisten)window.__kpKisten(kasten);" + _alt)
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/kampfprobe.js').read() + '\n;' + open('tools/karte3/kampfprobe_schicht.js').read() + html[_k:]
# MH-H P Ende
# MH-H H1 Anfang: Raum-Erzeuger und Schicht „Häuser begehbar“; Haken vor dem Bild-Durchgang der Wagen (Innenwände, Böden, Treppen als Grauraum)
if os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1' and D.get('rasterKeys'):
    _alt = "if(autoV.length){if(!autoB)autoB=puffer("
    assert html.count(_alt) == 1, 'H1c: Stelle im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, "if(window.__hiZeichne)rufe+=__hiZeichne(setz,kr);" + _alt)
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + (open('src/k3/innen_laden.js').read() + '\n;' if os.environ.get('MH_H2') == '1' else '') + open('src/k3/innen_gen.js').read() + '\n;' + ('window.__fensterBild=' + json.dumps(json.load(open('art/karte3/h-innen/fensterbild.json'))['bild']) + ';\n' if os.environ.get('MH_HF8') == '1' else '') + (open('src/k3/fassade_plan.js').read() + '\n;window.__fassadeTab=' + json.dumps(json.load(open('daten/haustypen.json'))) + ';\n' if os.environ.get('MH_HF') == '1' else '') + open('tools/karte3/haus_innen_schicht.js').read() + html[_k:]   # MH-H Fenster (Lauf H 20, Frage 8): Tabelle gemaltes Fenster je Bild vor der Schicht – seit Lauf H 25 nur mit MH_HF8=1; MH-H HF (Lauf H 25): MH_HF=1 bettet den Fassaden-Planer und die Maßtabelle ein (Erzeuger und Schicht lesen den Plan) (Paket ausgesetzt 10.12., 03:14; ohne Tabelle Löcher wie vorher aus der Achse); MH-H H2a: Ladenmodul vor dem Erzeuger
    # MH-H H1b (Auftrag 2026-12-09-1048-h1b): der Raster-Code merkt je Feld die Lage im Bildpuffer (Achse v, Obergeschosse W.ogv) – nur Zahlen, das Bild bleibt byte-gleich
    for _alt, _neu in (("const R=RR(),P=(D.rasterPruef||{})[h.nr];", "const R=RR(),P=(D.rasterPruef||{})[h.nr],HV=k=>grp[k]?grp[k].length/8:0;"),
                       ("achsen:[],og:[]}:null", "achsen:[],og:[],ogv:[]}:null"),
                       ("let tb=0,st=0;if((r==='T'", "let tb=0,st=0,VE=-1;if((r==='T'"),
                       ("quad(key,xa,za,xb,zb,base,base+th)", "VE=HV(key);quad(key,xa,za,xb,zb,base,base+th)"),
                       ("else if(vb&&!oben)quad(key,x0,z0,x1,z1,base,base+eg);", "else if(vb&&!oben){VE=HV(key);quad(key,x0,z0,x1,z1,base,base+eg)}"),
                       ("quad(key,x0,z0,x1,z1,base+so,base+eg-ge)}", "VE=HV(key);quad(key,x0,z0,x1,z1,base+so,base+eg-ge)}"),
                       ("const y0=base+eg+(j-1)*og;quad(RK[ogk[a][j-1]]", "const y0=base+eg+(j-1)*og;if(W)W.ogv.push(HV(RK[ogk[a][j-1]]));quad(RK[ogk[a][j-1]]"),
                       ("so:so,ge:ge,tb:tb,st:st})", "so:so,ge:ge,tb:tb,st:st,v:VE})")):
        assert html.count(_alt) == 1, 'H1b: Stelle im Raster-Code nicht genau einmal gefunden: ' + _alt
        html = html.replace(_alt, _neu)
# MH-H H1 Ende
# MH-H HFP Anfang: Teile des EG-Bausatzes (teile.json, hf_*.webp) und Liste der Probeläden für die Schicht – nur MH_HFP=1 und MH_HF=1
if os.environ.get('MH_HFP') == '1' and os.environ.get('MH_HF') == '1' and os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1' and D.get('rasterKeys'):
    _T = {}
    for _kk, _e in json.load(open('art/spiel/fassade/teile.json')).items():
        if not _kk.startswith('hf_'): continue
        _T[_kk] = dict(url='data:image/webp;base64,' + base64.b64encode(open(_e['bild'], 'rb').read()).decode(), groesse_m=_e['groesse_m'], glas_m=_e['glas_m'], mitte_versatz_m=_e.get('mitte_versatz_m', 0))
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>window.__hfTeile=' + json.dumps(_T) + ';window.__hfProbe=' + json.dumps([q[0] for q in HFP_LAEDEN]) + ';\n' + html[_k:]
# MH-H HFP Ende
# MH-H H2b Anfang (Strang H, Lauf H 17, Auftrag 2026-12-09-2349-h2b2, Bauzettel docs/plan/bauzettel-laden-theke-mh.md Abschnitt H2b2): richtige Stores in der Welt – nur mit MH_H2=1
if os.environ.get('MH_H2') == '1' and os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1' and D.get('rasterKeys'):
    _alt = "if(window.__hiZeichne)rufe+=__hiZeichne(setz,kr);"
    assert html.count(_alt) == 1, 'H2b: Zeichen-Haken der Häuser-Schicht nicht genau einmal gefunden'
    html = html.replace(_alt, _alt + "if(window.__ltZeichne)rufe+=__ltZeichne(setz,kr);")
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/laden_theke.js').read() + '\n;' + open('tools/karte3/laden_theke_schicht.js').read() + html[_k:]
# MH-H H2b Ende
# MH-H S Anfang: Schicht „Spielrunde“ (Maus und Taste auf die Kerne schuss.js und nahkampf.js) – nur mit MH_HS=1
if os.environ.get('MH_HS') == '1' and os.environ.get('MH_H') == '1' and os.environ.get('SPIEL') == '1':
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('tools/karte3/kampf_welt_schicht.js').read() + html[_k:]
# MH-H S Ende
# MH-M M1c Anfang: Kern der Aktionsschicht und ihre Schicht in der Seite (nach allen Proben; nur mit SPIEL=1 und MH_M=1)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _k = html.rindex('</script></body></html>')
    # MH-M M1b-10 (Auftrag 2026-12-10-0319-m1b): machbar.js vor aktionen.js – die Schicht bietet nur an, was jetzt geht
    html = html[:_k] + '</script><script>' + open('src/k3/machbar.js').read() + '\n;' + open('src/k3/aktionen.js').read() + '\n;' + open('tools/karte3/aktionen_schicht.js').read() + html[_k:]
# MH-M M1c Ende
# MH-M K1b Anfang: Basis-Kern und -Schicht direkt nach der Aktionsschicht und vor der Menü-Schicht (die Menü-Schicht ruft __basis beim Laden und bei „Neues Spiel“)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/basis_schicht.js', 'src/k3/basis.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'K1b: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/basis.js').read() + '\n;' + open('tools/karte3/basis_schicht.js').read() + html[_k:]
# MH-M K1b Ende
# MH-M K2b Anfang: Growhaus-Kern und -Schicht direkt nach der Basis und vor der Menü-Schicht (die Menü-Schicht ruft __growhaus beim Speichern und Laden)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/growhaus_schicht.js', 'src/k3/growhaus.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'K2b: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/growhaus.js').read() + '\n;' + open('tools/karte3/growhaus_schicht.js').read() + html[_k:]
# MH-M K2b Ende
# MH-M K3b Anfang: Bau-Kern und -Schicht direkt nach dem Growhaus und vor der Menü-Schicht (die Menü-Schicht ruft __bau beim Speichern und Laden); Zeichen-Haken für die Kästen auf den Bauplätzen
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1' and D.get('bau'):
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/bau_schicht.js', 'src/k3/bauen.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'K3b: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _alt = "if(autoV.length){if(!autoB)autoB=puffer("
    assert html.count(_alt) == 1, 'K3b: Stelle im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, "if(window.__bauZeichne)rufe+=__bauZeichne(setz,kr);" + _alt)
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/bauen.js').read() + '\n;' + open('tools/karte3/bau_schicht.js').read() + html[_k:]
# MH-M K3b Ende
# MH-M U1b Anfang: Betragszeile (tools/karte3/betrag_schicht.js) direkt vor spiel.js – so steht ihr Mauswächter vor der Kampfprobe (LM17)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/betrag_schicht.js', 'tools/karte3/aktionen_schicht.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'U1b: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _sj = open('tools/karte3/spiel.js').read()
    assert html.count(_sj) == 1, 'U1b: spiel.js nicht genau einmal im Bau gefunden'
    html = html.replace(_sj, open('tools/karte3/betrag_schicht.js').read() + '\n</script><script>' + _sj)
# MH-M U1b Ende
# MH-M U1 Anfang: Hauptmenü und Pause – Haken im Motor (Spielschritt anhalten, Auflösung), früher Teil direkt nach <body>, Kern und Schicht nach allen anderen
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _alt = 'zuletzt=t;schritt(dt);'
    assert html.count(_alt) == 1, 'U1: Spielschritt im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, 'zuletzt=t;if(!window.__pause)schritt(dt);')
    _alt = 'Math.min(devicePixelRatio,2)'
    assert html.count(_alt) == 2, 'U1: Zeichenpuffer im Motor nicht genau zweimal gefunden'
    html = html.replace(_alt, 'Math.min(devicePixelRatio,2)*(window.__aufl||1)')
    assert html.count('<body>') == 1, 'U1: <body> nicht genau einmal gefunden'
    html = html.replace('<body>', '<body><script>' + open('tools/karte3/menue_frueh.js').read() + '\n</script>')
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/menue.js').read() + '\n;' + open('src/k3/statistik.js').read() + '\n;' + open('tools/karte3/menue_schicht.js').read() + html[_k:]   # MH-M U3c: statistik.js vor der Menü-Schicht
# MH-M U1 Ende
# MH-M U2 Anfang: Anzeige-Kern und -Schicht nach allen anderen (liest die Teile der Seite und die Welt der Aktionsschicht)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/anzeige_schicht.js', 'src/k3/anzeige.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'U2: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/anzeige.js').read() + '\n;' + open('tools/karte3/anzeige_schicht.js').read() + html[_k:]
# MH-M U2 Ende
# MH-M U3b Anfang: Beutel-Kern und -Schicht nach der Anzeige (liest die Welt der Aktionsschicht, meldet über die Anzeige)
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/beutel_schicht.js', 'src/k3/beutel.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'U3b: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/beutel.js').read() + '\n;' + open('tools/karte3/beutel_schicht.js').read() + html[_k:]
# MH-M U3b Ende
# MH-M N1 Haken (Strang M, Auftrag 2026-12-10-0618-n1, Bauzettel docs/plan/bauzettel-leute-mh.md): Leute zeichnen ohne den Zustand der Spielfigur (N2) und je Person eigene Erscheinung (N1).
# Motor bleibt unverändert; Einsätze an genau einer Stelle je Fundort. ?spiegel=1 = Gegenprobe N2 (Kopplung wieder an), ?leutebunt=0 = Gegenprobe N1 (alle gleich).
if os.environ.get('MH_M') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/leute_bunt.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'N1: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _ers = [
        # N2 Ursache: die Leute werden mit figur() der Spielfigur gezeichnet; zustand() liest sp.luft/sp.rennt, puppeS/puppeV lesen sp.vy/sp.y – die Schleife setzte luft, rennt, vy nicht zurück
        ("for(const p of LEUTE){if(Math.abs(p.x-eye[0])+Math.abs(p.z-eye[2])>160)continue;const m={x:sp.x,z:sp.z,g:gy,geht:sp.geht,ph:sp.phase,y:sp.y,ru:sp.rauchU,st:sp.steh};sp.geht=p.geht;",
         "const N1SP=window.__n1spiegel;for(const p of LEUTE){if(Math.abs(p.x-eye[0])+Math.abs(p.z-eye[2])>160)continue;const m={x:sp.x,z:sp.z,g:gy,geht:sp.geht,ph:sp.phase,y:sp.y,ru:sp.rauchU,st:sp.steh,lu:sp.luft,re:sp.rennt,vy:sp.vy};if(!N1SP){sp.luft=false;sp.rennt=!!p.rennt;sp.vy=0}try{sp.geht=p.geht;"),
        ("figurTon=p.ton;figur(p.x,p.z,p.b);figurTon=null;gy=m.g;sp.geht=m.geht;sp.phase=m.ph;sp.y=m.y;sp.rauchU=m.ru;sp.steh=m.st}", "figurTon=p.ton;figur(p.x,p.z,p.b)}finally{if(figurTon&&figurTon.ob)figurTon.teil=null;figurTon=null;gy=m.g;sp.geht=m.geht;sp.phase=m.ph;sp.y=m.y;sp.rauchU=m.ru;sp.steh=m.st;sp.luft=m.lu;sp.rennt=m.re;sp.vy=m.vy}}"),
        # N2: in der Ich-Sicht nur die eigene Figur weglassen, nicht die Leute
        ("if(kam.modus===2)return;", "if(kam.modus===2&&!(figurTon&&!window.__n1spiegel))return;"),
        # N1: Erscheinung je Läufer (Haken), rennen nach Tempo; danach Beamte zu Fuß dazu
        ("ton:K3TON[m.farbe%8],y:bodenY(q.x,q.y)})}return}", "ton:window.__k3leuteTon?window.__k3leuteTon(m):K3TON[m.farbe%8],rennt:(m.v||0)>2.2,y:bodenY(q.x,q.y)})}if(window.__k3leuteZu)window.__k3leuteZu(LEUTE);return}"),
        # N1: Farbe je Teil der Puppe und Statur (Größe s, Breite b); figurTon bleibt für alles andere ein Farbtripel
        ("const T_=figurTon||[1,1,1]", "const T_=figurTon?(figurTon.ob?(figurTon.teil||figurTon.ob):figurTon):[1,1,1]"),
        ("return[x+rechts[0]*sg*q[0]+nx*lage*.004,gy+Math.max(.01,q[1]+oy),z+rechts[2]*sg*q[0]+nz*lage*.004]",
         "const FS=figurTon&&figurTon.ob?figurTon.s:1,FB=figurTon&&figurTon.ob?figurTon.b:1;return[x+rechts[0]*sg*q[0]*FB+nx*lage*.004,gy+Math.max(.01,q[1]*FS+oy),z+rechts[2]*sg*q[0]*FB+nz*lage*.004]"),
        ("dq(R.tex,P,[[u[0],u[1]],[u[2],u[1]],[u[2],u[3]],[u[0],u[3]]],c*hell)}}",
         "if(figurTon&&figurTon.ob)figurTon.teil=n==='kopf'?figurTon.ko:(n==='oberarm'||n==='unterarm'||n==='arm')?figurTon.arm:(n==='rumpf')?figurTon.ob:figurTon.un;if(figurTon&&figurTon.ob&&window.__n1dq)window.__n1dq(figurTon,n);dq(R.tex,P,[[u[0],u[1]],[u[2],u[1]],[u[2],u[3]],[u[0],u[3]]],c*hell);if(figurTon&&figurTon.ob)figurTon.teil=null}}"),
        # N1: Streifenwagen in Polizeifarbe
        ("AFARBE[c.nr%AFARBE.length])}", "(window.__k3autoFarbe&&window.__k3autoFarbe(c))||AFARBE[c.nr%AFARBE.length])}"),
    ]
    for _alt, _neu in _ers:
        assert html.count(_alt) == 1, 'N1: Stelle im Motor nicht genau einmal gefunden (%d): %s' % (html.count(_alt), _alt[:70])
        html = html.replace(_alt, _neu)
    html = html.replace('<body>', '<body><script>window.__n1spiegel=new URLSearchParams(location.search).get("spiegel")==="1";</script>', 1)
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('tools/karte3/leute_bunt.js').read() + html[_k:]
# MH-M N1 Haken Ende
# MH-L Licht Anfang (Auftrag 2026-12-09-1348-licht, Bauzettel docs/plan/bauzettel-licht.md, Okay 09.12., 13:58 „Okay, Schatten als Schraffur“; nur mit LICHT=1 und SPIEL=1).
# Der Motor bleibt unverändert: Einsätze an genau einer Stelle je Fundort (sonst bricht der Bau ab). Ohne LICHT=1 ist die Datei byte-gleich wie vorher.
#  1. Vertex-Shader gibt die Weltlage zusätzlich als vw aus; 2. NEBEL bekommt das Licht: dunst() rechnet zuerst lLicht() (Sonne, Schatten, Schraffur, Laternen, Fenster);
#  3. prog() legt die Bildeinheiten der Schatten- (15) und Lichtkarte (14) fest; 4. eingebrannte Wandhelligkeit hell() wird gleichmäßig (die Sonne übernimmt);
#  5. Haken vor dem Bild (__lichtVor), in setz (__lichtU), je Fassadenbild (__lichtKey), vor den Figuren (__lichtFlach), Laternen (__lichtZeichne);
#  6. Glas in den Fassadenbildern als Alpha (licht_glas.py), damit der Shader Fenster erkennt.
if os.environ.get('LICHT') == '1' and os.environ.get('SPIEL') == '1':
    _pk = subprocess.run([sys.executable, 'tools/pruef_kommentar.py', 'tools/karte3/licht_schicht.js', 'src/k3/licht.js'], capture_output=True, text=True)
    assert _pk.returncode == 0, 'Licht: Code im Zeilenkommentar (F86): ' + _pk.stdout
    _LGLSL = open('tools/karte3/licht.glsl').read().replace('`', '').replace('${', '')
    _ers = [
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
        ("if(autoV.length){if(!autoB)autoB=puffer(", "if(window.__lichtZeichne)rufe+=__lichtZeichne(setz,kr);if(autoV.length){if(!autoB)autoB=puffer("),
    ]
    if os.environ.get('MH_H') == '1':   # Glas der geöffneten Fenster (H1b, haus_innen_schicht.js): nachts leuchtet ein Teil warm wie die Fenster der Fassade
        _ers.append(("for (const S2 of A.stuecke || []) { gl.uniform1f(ORT_KM,", "for (const S2 of A.stuecke || []) { window.__lichtKey && __lichtKey(P_KIT, S2.key); gl.uniform1f(ORT_KM,"))   # Fassaden der Häuser nahe der Figur (H1b) zeichnet die Schicht selbst: auch dort Glasart je Bild
        _ers.append(("void main(){o=vec4(dunst(vc,vd),.3);}", "void main(){vec3 c=dunst(vc,vd);float a=.3;if(lAn>.5&&lNacht>0.){vec3 z=floor(vw/vec3(2.6,2.9,2.6))+.5;if(lH(z)<lFen){c=mix(c,vec3(1.,.74,.42),lNacht*.9);a=mix(.3,.92,lNacht);}}o=vec4(c,a);}"))
    for _alt, _neu in _ers:
        assert html.count(_alt) == 1, 'Licht: Stelle im Motor nicht genau einmal gefunden (%d): %s' % (html.count(_alt), _alt[:70])
        html = html.replace(_alt, _neu)
    html = html.replace('<body>', '<body><script>window.__lichtAn=(new URLSearchParams(location.search).get("licht")||"2")!=="0";</script>', 1)
    # Glas der Fassadenbilder als Alpha (Wand 255, Glas 200): im selben Bau gerechnet, Masken-Blatt zur Sichtprüfung in art/karte3/licht/glas-blatt.jpg
    sys.path.insert(0, 'tools/karte3'); import licht_glas as _lg
    _n = 0
    for _k, _u in list(D.get('kit', {}).items()):
        if not _lg.glas_art(_k) or not _u.startswith('data:image/'): continue
        _neu = _lg.mit_glas(_k, _u)
        if _neu and html.count(_u): html = html.replace(_u, _neu); _n += 1
    _lg.blatt('art/karte3/licht/glas-blatt.jpg')
    print('Licht: %d Fassadenbilder mit Glas-Maske' % _n)
    _k = html.rindex('</script></body></html>')
    html = html[:_k] + '</script><script>' + open('src/k3/licht.js').read() + '\n;' + open('tools/karte3/licht_schicht.js').read() + html[_k:]
# MH-L Licht Ende
html = html.replace('__MB__', '%.1f' % (len(html.encode()) / 1e6))
AUS = os.environ.get('AUS') or 'dist/der-block-karte3.html'
os.makedirs('dist', exist_ok=True); open(AUS, 'w').write(html)
print(AUS, round(len(html.encode()) / 1e6, 2), 'MB ·', len(HAUS), 'Körper ·', len(ORTE), 'Sprungpunkte · Weg Bahnhof → Tor', round(sum(math.dist(a, b) for a, b in zip(WEG, WEG[1:]))), 'm')
