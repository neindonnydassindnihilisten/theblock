#!/usr/bin/env python3
# THE BLOCK – Karte 3: Welt bauen (Schritt 2, Bauzettel docs/plan/bauzettel-karte3.md). Die Welt LIEST NUR (U2):
# Höhe je Feld, Bruchkanten, Wasserspiegel, Felder und Körper kommen fertig aus dem Generator (tools/karte3/gen.py). Hier wird nichts geformt, angepasst oder hinterfüllt.
# Motor, Figur und Kameras sind dieselben wie in Karte 2 (tools/welt_motor.html); der Figur-Teil ist aus tools/welt_bau.py übernommen (Karte 2 bleibt unberührt).
# Aufruf: python3 tools/karte3/welt3.py   → dist/der-block-karte3.html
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
        _neu.append(dict(n='Test: Geld – Geldautomat ' + _a['bank'] + (' (eigene Bank)' if _a['eigene'] else ' (fremde Bank)'), x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: ' + _was, fehlt=_GF))
    _v = D['k3g']['verstecke'][0]
    _neu.append(dict(n='Test: Geld – Versteck', x=_v['x'], z=_v['y'], blick=0.0, fest=1, neu=1, k='Neu zum Testen', soll=_GS + 'Hier: ' + _v['name'] + ' – alles hinein, alles heraus; bleibt bei Tod und Überfall.', fehlt=_GF))
    D['orte'][1:1] = _neu
    # Wirtschaft I (Auftrag 2026-11-25-1221-gamedesign): Kern, Daten (dieselben wie test/k3-wirtschaft.cjs) und Laden-Zettel; drei Sprungpunkte vor Läden nahe dem Start
    KERN += '\n' + open('src/k3/wirtschaft.js').read()
    D['k3w'] = json.load(open('art/karte3/wirtschaft.json')); D['k3wt'] = json.load(open('daten/wirtschaft.json'))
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
           'Pleite von selbst: 14 Tage in Folge in Not (Kasse unter den Monatskosten). ')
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
        _P2S = ('Polizei II (Probe): Loswerden – zieh dich um (Kleidungsladen 139 DM, oder kostenlos im Unterschlupf), wechsle das Auto oder lass es lackieren (Werkstatt, 1 800 DM, 30 Spielminuten), '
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
            _p2.append(dict(n='Test: Polizei II – Wache (Uniform, Gewahrsam)', x=_x, z=_y, blick=_b, fest=1, neu=1, k='Neu zum Testen', soll=_P2S + 'Hier: die Wache. „Uniform nehmen“ (nur ohne Fahndung); dann „Fahndung hier“ – in Uniform erkennt dich die Streife nicht, bis sie 20 s bei dir ist. Nach einer Festnahme stehst du hier: „Kaution zahlen“ oder „Bis morgen sitzen“.', fehlt=_P2F))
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
# AUSBAU-C Anfang (Ausbau-Läufe 27.–28.11.2026, Spur C „Leben, Kampf, Crews“, Plan docs/plan/ausbau-1127.md): wirkt nur mit AUSBAU_C=1 zusätzlich zu GAMEDESIGN=1,
# also nur in der Probe-Spieldatei der Spur (dist/der-block-karte3-probe-c.html), nie in der Hauptspieldatei und nicht in der Gamedesign-Probe.
if GELD_PROBE and os.environ.get('GAMEDESIGN') == '1' and os.environ.get('AUSBAU_C') == '1':
    for _o in D['orte']:                                               # „Neu zum Testen“ zeigt in dieser Probe nur die Punkte der Spur C
        if _o.get('k') == 'Neu zum Testen': _o['k'] = 'Getestet (Gamedesign 25.–27.11.)'; _o['neu'] = 0
    # C1 Leben (Aufträge 2026-11-27-1709-ausbau-c und 2026-11-27-2107-ausbau-c): Kern, Orte (dieselbe Datei wie test/k3-leben.cjs, F58) und Probe; drei Sprungpunkte „Test: Leben – …“
    KERN += '\n' + open('src/k3/leben.js').read()
    D['k3lb'] = json.load(open('art/karte3/leben-daten.json'))
    GELD_PROBE += '\n;' + open('tools/karte3/leben_probe.js').read()
    _LS = ('Leben (Probe, Paket C1): Leben 0–100, angezeigt in 6 Stufen; Schaden nur über den Kern (Schlag, Stich, Schuss, Sturz, angefahren). Ab Stufe 2 (Leben bis 33) bist du verletzt und gehst mit 0,75-fachem Tempo; nach einem Sturz aus über 10 m liegst du 0,7 s (so lange auch kein Heilen). '
           'Leben kommt nie von selbst zurück: Behandlung am Krankenhaus (120 DM bar, rund um die Uhr, volles Leben), Verband vor einer offenen Apotheke (12 DM, +25), Essen vor einem offenen Imbiss (5 DM, +10, danach 2 Spielstunden satt) – alles zu Fuß und bis 8 m. '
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
                soll=_LS + 'Hier: vor der Tür der Apotheke %s, der nächsten zum Krankenhaus (%d m Luftlinie; werktags 7:00–18:30, samstags 7:00–14:00, sonntags zu). Treffer über die Knöpfe bis „verletzt“ – loslaufen und das langsamere Tempo ansehen –, dann „Verband kaufen“: 12 DM in die Kasse des Ladens, +25. „Sturz aus 45 m“: [Tod], du stehst am Krankenhaus.' % (_ap['id'], round(math.dist((_ap['x'], _ap['y']), (_KH['x'], _KH['y'])))), fehlt=_LF),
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
html = open('tools/welt_motor.html').read().replace('__VERKEHRKERN__', KERN).replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
html = html.replace('<b>THE BLOCK · Rohbau</b><small>Karte 2 · ganze Stadt · ohne Bilder · Lieferung 1a + 1b</small>', '<b>THE BLOCK · Karte 3</b><small>%s</small>' % ('L3 · Boden und Felder aus der Geometrie' if GEO_FL is not None else 'Schritt 4/5 · Flächen und Grundstücke'))
if GELD_PROBE: html = html.replace('</script></body></html>', '</script><script>' + GELD_PROBE + '</script></body></html>')   # Probe Geld läuft nach dem Motor (liest window.__k3)
if GELD_PROBE:                                                          # Zeichen-Haken für die stehenden Lieferwagen (nur Probe-Spieldatei): hinter den geparkten Autos
    _alt = "K3V.belegt.get(p.id)!=='fest')continue;kasten(p.x,bodenY(p.x,p.y),p.y,p.a+Math.PI/2,4.3,1.7,1.45,AFARBE[(p.richtung*7+Math.round(p.s))%AFARBE.length])}}"
    assert html.count(_alt) == 1, 'Zeichen-Haken: Stelle im Motor nicht genau einmal gefunden'
    html = html.replace(_alt, _alt[:-1] + 'if(window.__k3zeichne)window.__k3zeichne(kasten,bodenY,eye,AFARBE)}')
html = html.replace('__MB__', '%.1f' % (len(html.encode()) / 1e6))
AUS = os.environ.get('AUS') or 'dist/der-block-karte3.html'
os.makedirs('dist', exist_ok=True); open(AUS, 'w').write(html)
print(AUS, round(len(html.encode()) / 1e6, 2), 'MB ·', len(HAUS), 'Körper ·', len(ORTE), 'Sprungpunkte · Weg Bahnhof → Tor', round(sum(math.dist(a, b) for a, b in zip(WEG, WEG[1:]))), 'm')
