#!/usr/bin/env python3
# THE BLOCK – Rohbau der ganzen Karte (Bauzettel docs/plan/bauzettel-rohbau.md, Lieferung 1a, Okay 13.11.2026, 0:49)
# Baut dist/der-block-rohbau.html: ganz Karte 2 als begehbare Welt ohne neue Bilder – Boden mit Höhe (H7), Flächen in Papierfarben,
# alle Häuser als schlichte Körper mit Sockel (H3), Kollision am Haus-Vieleck (eine Wahrheit für Bild und Kollision), Figur und drei Kameras.
# Die Karte wird nur gelesen (Preset der-block-v82-entwurf12). Die Geometrie entsteht im Motor (tools/welt_motor.html) aus diesen Daten.
# Lieferung 1b: Straßenbrücken, Fernbahn auf Gleishöhe mit Durchfahrten, Hochbahn auf Stützen.
# NICHT enthalten (Bauzettel Abschnitt 3): Bilder, Bäume, Möbel, Zäune, Verkehr, Passanten, Fahren, Innenräume, Karo.
import os, sys, json, base64, io, math, heapq
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import editor_teile as ET
import glieder as GL

# Eine Quelle (Lieferung 1, Punkt 1.5): Karte, Spurnetz und Belegung kommen aus demselben Ordner. Standard: die Arbeitskarte art/karte2.
KARTE = os.environ.get('KARTE', 'art/karte2/block.json'); ORDNER = os.path.dirname(KARTE)
B = json.load(open(KARTE)); W, H = B['w'], B['h']
M = float(B['massstab'])
if M != 3.0: sys.exit('Maßstab der Karte ist %s m je Feld – das Welt-Werkzeug rechnet mit 3 m' % M)
# Wächter (1.6): jedes Feld der Karte ist hier entweder gelesen oder mit Grund ausgelassen. Ein neues Feld bricht den Bau ab,
# damit nie wieder still etwas in der Karte steht, das die Welt nicht zeigt (Befund Systemcheck 13.11.: 12 von 35 gelesen).
FELDER_GELESEN = {
    'w': 'Breite', 'h': 'Höhe', 'massstab': 'Meter je Feld', 'name': 'Name des Stadtteils (Kopfzeile)', 't': 'Bodenart je Feld',
    'gelaende': 'Höhe', 'haus': 'Häuser (Vielecke, Höhe, Dach)', 'gebaeude': 'Gebäudedaten (Name, Viertel, Geschosse)', 'bahn': 'Fernbahn und Hochbahn',
    'netz': 'Knoten, Kanten (Brücken, Höhen), Übergänge', 'vec': 'Straßenlinien, Markt, Bolzplatz, Wege, Park', 'viertel': 'Viertel', 'werk': 'Kesselhaus, Schornstein, Turm, Stellplatz, Beete, Mauer mit Tor, Mauerreste',
    'orte': 'Sprungpunkte und Wege der Tests, Sportplätze, Namen', 'parkplaetze': 'Parkplätze (Boden und Markierung)', 'sonderbauten': 'Höfe der Sonderbauten (Parkplätze), Namen, Sprungpunkte',
    'obj': 'Telefone als Körper (Haltestellen kommen aus netz.haltestellen; die 25 Laden-Marker im Format des alten Spiels werden nicht gelesen)', 'orte2': 'Namen der Orte mit Art', 'wasser': 'Namen der Gewässer (das Wasser selbst kommt aus den Feldern)'}
FELDER_NICHT = {
    'blockrand': 'Kennzahl des Generators (Anteil geschlossener Blockrand), keine Welt',
    'gen': 'Name des Generators', 'own': 'leer (altes Format: Besitzer der Blöcke)', 'stree': 'leer (altes Format: Straßenbäume)', 'rail': 'leer (altes Format)',
    'ht': 'altes Feld-Format (Hausgeschosse je Feld); die Welt nimmt die Häuser als Vielecke', 'st': 'altes Feld-Format (Hausstil je Feld)', 'pm': 'altes Feld-Format (Häuser je Feld)',
    'sp': 'altes Feld-Format (Markierung besonderer Felder für das alte Spiel)', 'lanes': 'altes Spurformat; der Verkehr nimmt das Spurnetz (spurnetz.json)', 'spawn': 'Startpunkt des alten Spiels; die Welt startet am Bahnhof',
    'kacheln': 'Kachel-Aufbau kommt mit dem Fundament des Motors (systeme.md, Schritt B)', 'welt': 'Anschlüsse an andere Stadtteile – erst mit dem zweiten Stadtteil',
    'ecken': 'Namen der Ecken ohne Lage in der Karte (nur Name, Viertel, Bauart) – braucht erst einen Ort',
    'grundstuecke': 'Grundstücke und Bauplätze – Bausystem (später)', 'hafen': 'Anlagen und Lagerplätze des Hafens – beim Einkleiden des Hafens'}
_unbekannt = sorted(set(B) - set(FELDER_GELESEN) - set(FELDER_NICHT))
if _unbekannt: sys.exit('WÄCHTER: Die Karte hat Felder, die das Welt-Werkzeug nicht kennt: %s – lesen oder mit Grund in FELDER_NICHT eintragen' % ', '.join(_unbekannt))
_fehlen = sorted((set(FELDER_GELESEN) | set(FELDER_NICHT)) - set(B))
print('Wächter: %d Felder der Karte · %d gelesen · %d bewusst nicht%s' % (len(B), len(set(FELDER_GELESEN) & set(B)), len(set(FELDER_NICHT) & set(B)), (' · nicht in dieser Karte: ' + ', '.join(_fehlen)) if _fehlen else ''))
import hashlib, glob as _glob
_h = hashlib.sha256(open(KARTE, 'rb').read()).hexdigest()
KARTE_NAME = 'Arbeitskarte (nicht gesperrt)'
for _pj in sorted(_glob.glob('presets/*/preset.json')):
    _pr = json.load(open(_pj)); _kb = os.path.join(os.path.dirname(_pj), 'karte', 'block.json')
    if _pr.get('gesperrt') and os.path.exists(_kb) and hashlib.sha256(open(_kb, 'rb').read()).hexdigest() == _h: KARTE_NAME = os.path.basename(os.path.dirname(_pj)) + ' (gesperrt)'
print('Karte:', KARTE, '=', KARTE_NAME)
_t = []
for k in range(0, len(B['t']), 2): _t += [B['t'][k]] * B['t'][k + 1]
T = np.array(_t, np.uint8).reshape(H, W)

# ---------- Höhe: Boden geformt (Bauzettel „Boden formen“, Lieferung 1, 13.11., Okay 17:05) ----------
# Höhe je Feld (Punkt in der Feldmitte) aus dem rohen Gelände der Karte (hoehe.npy im Kartenordner); Straßen nach ihrem Profil, quer waagerecht;
# hohe Stücke und Wasser werden Brücken; daneben Böschungen und, wo nötig, Stützmauern (tools/welt_gelaende.py).
import welt_gelaende as WG
ROH = np.load(os.path.join(ORDNER, 'hoehe.npy')).astype(np.float32)
# Erdbau-Probe (Generator mit Erdbau, Schritt 4b, 14.11.): mit ERDBAU=1 liest die Welt das fertige Gelände des Generators (karte_erdbau.py) statt es selbst zu formen
ERDBAU = os.environ.get('ERDBAU')
if ERDBAU:
    BW = json.load(open(os.path.join(ORDNER, 'bauwerke.json'))); _mk = np.load(os.path.join(ORDNER, 'erdbau_masken.npz'))
    Z = np.load(os.path.join(ORDNER, 'hoehe_fertig.npy')).astype(np.float32); BRF = BW['bruecken']; STUETZ = [(tuple(a), tuple(b), o, u) for a, b, o, u in BW['stuetzmauern']]
    GELST = dict(BW['formen']); GELST.update(_sport=_mk['sport'], _wasser=_mk['wasser'], _spiegel=_mk['spiegel'])
    _ek = np.zeros(W * H, np.int32); _i = 0
    for _k in range(0, len(BW['kanten']), 2): _ek[_i:_i + BW['kanten'][_k + 1]] = BW['kanten'][_k]; _i += BW['kanten'][_k + 1]
    ERDKANTEN = _ek.reshape(H, W)
    for _t in BW['treppen']: ERDKANTEN[_t['j'], _t['i']] &= ~(1 if _t['r'] == 'x' else 2)          # an einer Treppe keine Kante (Rampe über ein Feld)
else:
    Z, BRF, STUETZ, GELST = WG.formen(B, ROH, M)
GW, GH, GR = W, H, 1
Z = (np.round(Z * 100) / 100).astype(np.float32)   # so wie die Spieldatei die Höhe speichert (seit 14.11. Zentimeter; vorher Dezimeter – das gab auf jeder Straße mit Gefälle alle 3–6 m eine flache Stelle, am Ring Ost den Buckel) – alle Rechnungen hier sehen denselben Boden wie der Motor
SPORT = GELST.pop('_sport'); WASSER4 = GELST.pop('_wasser'); SPIEGEL = GELST.pop('_spiegel')             # Wasserspiegel je Feld (NaN = kein Wasser), Karte V1 Stück 1
SPIEGEL_RUNS = []                           # je Zeile zusammenhängende Wasserfelder gleicher Spiegelhöhe: [Spiegel in dm, Zeile, erstes Feld, letztes Feld]
for _j in range(H):
    _r = SPIEGEL[_j]; _i = 0
    while _i < W:
        if np.isnan(_r[_i]): _i += 1; continue
        _k = _i
        while _k + 1 < W and _r[_k + 1] == _r[_i]: _k += 1
        SPIEGEL_RUNS += [int(round(float(_r[_i]) * 10)), _j, _i, _k]; _i = _k + 1
print('Boden geformt:', json.dumps(GELST, ensure_ascii=False))
def hoehe(x, z):
    """Höhe in Metern an der Stelle (x, z) in Metern – dieselbe Rechnung wie im Motor (zwei Dreiecke je Rasterfeld)."""
    u = min(max((x / M - GR / 2) / GR, 0), GW - 1.000001); v = min(max((z / M - GR / 2) / GR, 0), GH - 1.000001)
    i, j = int(u), int(v); a, b = u - i, v - j; h00, h10, h01, h11 = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]
    return float(h00 + a * (h10 - h00) + b * (h11 - h10) if a >= b else h00 + b * (h01 - h00) + a * (h11 - h01))

# ---------- Ufer und Kanten (Bauzettel A, 14.11., Okay 00:18) ----------
# 1. Brückenenden: Hinterfüllung nur bis zur Brückenkante (seit 23:22 reichte sie 3 m darüber hinaus und hob Wasserfelder als Sandblock an, Meldung 23:58).
# 2. Aufgefüllte Wasserfelder (Boden über dem Spiegel) werden Land: Gehweg, begehbar, ohne Spiegel (vorher unsichtbare Wand, Meldung 00:08).
# 3. Bruchkanten statt Mauerstücken („ziehe erstmal keine Wände an Kanten, lieber sauber lassen und richtig machen“, 00:08):
#    a) Kai: befestigtes Land über dem Spiegel neben Wasser – senkrechte Kante, der Boden bleibt bis zur Kante eben.
#    b) Steil: zwei Nachbarfelder (kein Wasser, nicht beide Wiese/Sand) mehr als 2 m auseinander – vorher eine 3-m-Stützmauer.
#    c) Sportplatz: Rand über 0,35 m – vorher eine Mauer (Regel b, 13.11., 23:39).
import welt_kanten as WK
ENDEN = []
for bf in BRF:
    pts = bf['p']; hoch = bf['hoch']; bw = bf['hw']
    for j in range(len(pts)):
        if not hoch[j]: continue
        for nb in (j - 1, j + 1):
            if 0 <= nb < len(pts) and not hoch[nb] and ((nb == j - 1 and j + 1 < len(pts) and hoch[j + 1]) or (nb == j + 1 and j - 1 >= 0 and hoch[j - 1])):
                ex, ez, ey = pts[j]; dx, dz = pts[nb][0] - ex, pts[nb][1] - ez; l = math.hypot(dx, dz) or 1
                ENDEN.append(dict(e=(ex, ez, ey), u=(dx / l, dz / l), n=(-dz / l, dx / l), bw=bw, innen=pts[j - 1 if nb == j + 1 else j + 1]))
HINTERFUELLT = 0; HF = np.zeros(Z.shape, bool)
_vx = (np.arange(Z.shape[1]) + .5) * M; _vz = (np.arange(Z.shape[0]) + .5) * M; _VX, _VZ = np.meshgrid(_vx, _vz)
for E in ENDEN:
    (ex, ez, ey), (ux, uz), (nx, nz), bw = E['e'], E['u'], E['n'], E['bw']
    a10 = hoehe(ex + ux * 10.5, ez + uz * 10.5)
    s_ = (_VX - ex) * ux + (_VZ - ez) * uz; l_ = np.abs((_VX - ex) * nx + (_VZ - ez) * nz)
    m_ = (s_ >= -4.5) & (s_ <= 10.5) & (l_ <= bw + M / 2)                 # Felder, die in die Brückenbreite ragen (Mitte bis 1,5 m außerhalb)
    _di = max(1e-3, math.hypot(E['innen'][0] - ex, E['innen'][1] - ez)); _gi = (E['innen'][2] - ey) / _di          # Steigung der Platte nach innen
    ziel = np.where(s_ >= 0, ey + (a10 - ey) * np.clip(s_, 0, 10.5) / 10.5 - .1, ey + _gi * (-s_) - .3)            # unter der Platte: 30 cm unter ihrer Oberseite (in der Platte verborgen)
    neu = m_ & (Z < ziel - .05); HINTERFUELLT += int(neu.sum()); Z[neu] = np.round(ziel[neu] * 100) / 100
    HF |= neu
TROCKEN = (T == 4) & ~np.isnan(SPIEGEL) & (Z > np.nan_to_num(SPIEGEL) + .3)          # aufgefüllt: Land
T[TROCKEN] = 2; SPIEGEL[TROCKEN] = np.nan
_tr = []; _flach = T.ravel()
for _k in range(len(_flach)):
    if _tr and _tr[-2] == _flach[_k]: _tr[-1] += 1
    else: _tr += [int(_flach[_k]), 1]
B['t'] = _tr                                                                          # die Welt bekommt die Felder mit den aufgefüllten Ufern (die Karte bleibt, wie sie ist)
SPIEGEL_RUNS = []
for _j in range(H):
    _r = SPIEGEL[_j]; _i = 0
    while _i < W:
        if np.isnan(_r[_i]): _i += 1; continue
        _k = _i
        while _k + 1 < W and _r[_k + 1] == _r[_i]: _k += 1
        SPIEGEL_RUNS += [int(round(float(_r[_i]) * 10)), _j, _i, _k]; _i = _k + 1
NASS = ~np.isnan(SPIEGEL) & (Z < np.nan_to_num(SPIEGEL))                               # Wasser mit Grund unter dem Spiegel
FEST_T = np.isin(T, (1, 2, 8, 9, 20)); NATUR = np.isin(T, (3, 14, 0))
BRUCH = np.zeros((H, W), np.uint8); KANTEN = dict(kai=0, steil=0, sport=0, widerlager=0)
for bit, (A_, B__) in ((1, (np.s_[:, :-1], np.s_[:, 1:])), (2, (np.s_[:-1, :], np.s_[1:, :]))):
    za, zb = Z[A_], Z[B__]; na, nb_ = NASS[A_], NASS[B__]; d = np.abs(za - zb)
    spa = np.nan_to_num(SPIEGEL[A_], nan=-99); spb = np.nan_to_num(SPIEGEL[B__], nan=-99)
    kai = (na & ~nb_ & FEST_T[B__] & (zb > spa + .3)) | (nb_ & ~na & FEST_T[A_] & (za > spb + .3))
    steil = ~na & ~nb_ & (d > 2.0) & ~(NATUR[A_] & NATUR[B__])
    if ERDBAU: steil = ~na & ~nb_ & (((ERDKANTEN[A_] & bit) > 0) | (steil & np.isin(T[A_], (1, 2, 9)) & np.isin(T[B__], (1, 2, 9))))   # Erdbau: Kanten vom Generator; zwischen zwei Straßenfeldern wie bisher
    sport = (SPORT[A_] ^ SPORT[B__]) & ~na & ~nb_ & (d > .35)
    wl = (HF[A_] ^ HF[B__]) & ~na & ~nb_ & (d > .6)                                   # d) Widerlager: Rand der Hinterfüllung über 0,6 m – Kante statt steiler Böschung
    k_ = kai | steil | sport | wl; BRUCH[A_][k_] |= bit
    KANTEN['kai'] += int(kai.sum()); KANTEN['steil'] += int((steil & ~kai).sum()); KANTEN['sport'] += int((sport & ~kai & ~steil).sum()); KANTEN['widerlager'] += int((wl & ~kai & ~steil & ~sport).sum())
CB = WK.zellen(BRUCH)
KANTEN.update(felder_trocken=int(TROCKEN.sum()), hinterfuellt=HINTERFUELLT, zellen=int(CB.sum()))
WIDERLAGER = dict(enden=len(ENDEN), hinterfuellt=HINTERFUELLT)
print('Ufer und Kanten:', json.dumps(KANTEN))
def hoehe(x, z):
    """Höhe in Metern an (x, z) – dieselbe Rechnung wie im Motor, mit Bruchkanten (tools/welt_kanten.py)."""
    return float(WK.hoehe(Z, BRUCH, M, x, z, CB)[0])

# ---------- Häuser ----------
# Dachform (13.11., „Realistisch“): Die Karte kennt nur die Dachfarbe. Ziegeldächer (rot, braun, grau, gelb) und Blechdächer (karo) werden Sattel- oder Pultdächer,
# Neigung nach Bauart (Annahme, norddeutsche Stadt): Mietshaus traufständig zur Straße 40°, Siedlungshaus 42°, Halle 14°, Schuppen und Hinterhaus als Pultdach.
# First: quer zur Richtung des Eingangs (traufständig); ohne Eingang längs der längeren Seite. Nur Vierecke; alles andere bleibt flach.
NEIG = dict(altbau=40, kern=40, mitte=38, besetzt=40, einfach=42, halle=14, fischhalle=16, bootsschuppen=20, werft=14, kontor=35, bahnhof=30, rathaus=38, wache=35, bude=0)
PULT = dict(schuppen=10, hinterhaus=14)
def dachform(h, g, P):
    form = h.get('form'); neig = h.get('neig'); art = h['art']
    if form is None:
        if (h.get('d') or 'flach') == 'flach' or len(P) != 4: form = 'flach'
        elif art in PULT: form, neig = 'pult', PULT[art]
        elif NEIG.get(art, 30) > 0: form, neig = 'sattel', NEIG.get(art, 30)
        else: form = 'flach'
    if form == 'flach' or len(P) != 4: return {}
    kanten = [(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]) for i in range(4)]; lang = [math.hypot(*k) for k in kanten]
    ein = g.get('eingang') or {}
    if h.get('form') or not (ein.get('ax') or ein.get('ay')):
        i = 0 if lang[0] + lang[2] >= lang[1] + lang[3] else 1; fr = (kanten[i][0] / (lang[i] or 1), kanten[i][1] / (lang[i] or 1)); vorn = (0.0, 1.0)
    else: fr = (-float(ein['ay']), float(ein['ax'])); vorn = (float(ein['ax']), float(ein['ay']))
    if h.get('n') == 'Kesselhaus Anbau': vorn = (0.0, 1.0)                                         # Pultdach steigt zur Halle hin
    return dict(f=1 if form == 'sattel' else 2, fr=[round(fr[0], 3), round(fr[1], 3)], fn=float(neig or 30), fh=[round(vorn[0], 3), round(vorn[1], 3)])
G = {g['nr']: g for g in B['gebaeude']}
ARTEN = sorted({h['art'] for h in B['haus']}); DAECHER = sorted({h.get('d') or 'flach' for h in B['haus']})
HAUS = []; sockel = []; tief = []; TUER_STUFE = .35; TUER_ANGEPASST = []
for h in B['haus']:
    g = G[h['nr']]; P = [[round(p[0] * M, 2), round(p[1] * M, 2)] for p in h['p']]
    gel = [hoehe(p[0], p[1]) for p in P]; z = float(h['z'])
    _e = g.get('eingang')                                                                        # Tür ohne Stufe (Karte V1, Stück 1, 13.11.): liegt der Fußboden der Karte
    if ERDBAU and str(h['nr']) in BW['haeuser']: z = float(BW['haeuser'][str(h['nr'])]['z']); _e = None   # Erdbau: Fußboden aus dem Generator (bergseitig, H3), keine Anpassung
    if _e and h['art'] not in ('damm', 'kran', 'tank', 'kesselhaus'):                       # mehr als TUER_STUFE über oder unter dem Boden vor der Tür, folgt er dem Boden vor der Tür
        _gd = hoehe((_e['x'] + .5) * M, (_e['y'] + .5) * M)                                        # (eine Stufe von 15 cm); die Karte bleibt, wie sie ist (Maßvergleich M1 kennt die Regel)
        if abs(z - _gd) > TUER_STUFE: z = round(_gd + .15, 2); TUER_ANGEPASST.append(h['nr'])
    unten = min(min(gel), z) - 0.4      # Sockel: Wand reicht bis unter den tiefsten Geländepunkt
    sockel.append(z - min(gel)); tief.append(max(gel) - z)
    e = dict(p=P, z=round(z, 2), h=round(float(g['hoehe_m']), 2), u=round(unten, 2), s=int(g['stock']), a=ARTEN.index(h['art']), d=DAECHER.index(h.get('d') or 'flach'), nr=h['nr'])
    e.update(dachform(h, g, P)); HAUS.append(e)
sockel, tief = np.array(sockel), np.array(tief)
# Häuser am Hang (Bauzettel „Ufer und Kanten“, Punkt 7): versucht am 14.11. (Boden in den Hausfeldern auf den Fußboden abgegraben, Bruchkante zum Hang) und zurückgenommen –
# die Hausfelder sind größer als die Häuser, zwischen Wand und Feldgrenze entstanden Gräben bis 1,5 m (Sturzkarte E 154 → 350). Gehört in den Generator (Bauzettel B: Häuser am Hang terrassieren).
PRUEF = dict(haeuser=len(HAUS), sockel_median=round(float(np.median(sockel)), 2), sockel_max=round(float(sockel.max()), 2), sockel_ueber_3m=int((sockel > 3.0).sum()),
             boden_ueber_fussboden_max=round(float(tief.max()), 2), boden_ueber_fussboden_ueber_1m=int((tief > 1.0).sum()), fussboden_an_tuer=len(TUER_ANGEPASST))

# ---------- Lieferung 1b (Okay 13.11., 1:24): Brücken, Fernbahn mit Durchfahrten, Hochbahn auf Stützen ----------
# Die Karte speichert für die Bahnen keine Gleishöhe. Sie entsteht hier nach derselben Regel wie im Generator (tools/karte2_stufe1.py, bahnhoehe):
# Gelände + Höhe über Grund, dann nur anheben, bis die Steigung passt (gelaende.huelle_oben). Werte aus tools/stadt_derblock2.py.
import gelaende as GEO
FERN_UEBER, FERN_PCT, FERN_LICHT, HOCH_UEBER, HOCH_PCT = 6.0, 1.5, 4.7, 6.5, 4.0
ARTEN += ['bruecke', 'bahnbruecke', 'hochbahn', 'stuetze']; DAECHER += ['fahrbahn', 'gleis']; EXTRA = 100000
def koerper(P, oben, unten, art, dach, koll):
    global EXTRA; EXTRA += 1
    HAUS.append(dict(p=[[round(float(x), 2), round(float(z), 2)] for x, z in P], z=round(float(unten), 2), h=round(float(oben - unten), 2), u=round(float(unten), 2), s=1, a=ARTEN.index(art), d=DAECHER.index(dach), nr=EXTRA, k=koll))
def strecke(P): return [0.0] + [math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) for k in range(1, len(P))]
# Fernbahn: die Damm-Stücke der Karte bis auf Gleishöhe, Lücken (Straßen, Wasser, Fugen) mit einer Bahnbrücke geschlossen
dm = sorted([i for i, h in enumerate(B['haus']) if h['art'] == 'damm'], key=lambda i: float(np.mean([q[0] for q in B['haus'][i]['p']])))
cen = [np.mean(np.array(B['haus'][i]['p']), axis=0) * M for i in dm]
basis = np.array([hoehe(c[0], c[1]) for c in cen]) + FERN_UEBER
# Wo eine Straße durch eine Lücke führt, muss die lichte Höhe stimmen (H5, Fernbahn licht 4,7 m): Gleis dort mindestens Straße + 4,7 m + Plattendicke
for k in range(len(dm) - 1):
    xa = max(q[0] for q in B['haus'][dm[k]]['p']); xb = min(q[0] for q in B['haus'][dm[k + 1]]['p'])
    if (xb - xa) * M < 15: continue
    ym = (cen[k][1] + cen[k + 1][1]) / 2
    za = min(min(q[1] for q in B['haus'][dm[k]]['p']), min(q[1] for q in B['haus'][dm[k + 1]]['p'])) * M; zb_ = max(max(q[1] for q in B['haus'][dm[k]]['p']), max(q[1] for q in B['haus'][dm[k + 1]]['p'])) * M
    # lichte Höhe über der ganzen Fläche unter der Brücke prüfen, nicht nur auf einer Linie (Befund K1, 13.11.: Westachse stieg unter der Brücke an, 4,0 m statt 4,7 m)
    gr = [hoehe(x, z) for x in np.linspace(xa * M, xb * M, 15) for z in np.linspace(za, zb_, 9) if int(T[int(z / M), int(x / M)]) in (1, 2)]
    if gr: basis[k] = max(basis[k], max(gr) + FERN_LICHT + 1.3); basis[k + 1] = max(basis[k + 1], max(gr) + FERN_LICHT + 1.3)
gleis = GEO.huelle_oben(basis, strecke(cen), FERN_PCT / 100.0)
for k, i in enumerate(dm): HAUS[i]['h'] = round(max(HAUS[i]['h'], float(gleis[k]) - HAUS[i]['z']), 2)
DURCH = []
for k in range(len(dm) - 1):
    A = sorted(HAUS[dm[k]]['p'], key=lambda q: q[0])[-2:]; Bq = sorted(HAUS[dm[k + 1]]['p'], key=lambda q: q[0])[:2]
    if min(q[0] for q in Bq) - max(q[0] for q in A) < -0.5: continue
    A.sort(key=lambda q: q[1]); Bq.sort(key=lambda q: q[1]); oben = float(gleis[k] + gleis[k + 1]) / 2; unten = oben - 1.3; koerper([A[0], Bq[0], Bq[1], A[1]], oben, unten, 'bahnbruecke', 'gleis', 0)
    breite = (Bq[0][0] + Bq[1][0]) / 2 - (A[0][0] + A[1][0]) / 2
    if breite > 15:
        ym = (A[0][1] + A[1][1] + Bq[0][1] + Bq[1][1]) / 4; xs_ = np.linspace((A[0][0] + A[1][0]) / 2, (Bq[0][0] + Bq[1][0]) / 2, 15)
        typen = sorted({int(T[int(ym / M), int(x / M)]) for x in xs_}); grund = max(hoehe(x, ym) for x in xs_ if int(T[int(ym / M), int(x / M)]) in (1, 2))  if any(int(T[int(ym / M), int(x / M)]) in (1, 2) for x in xs_) else None
        DURCH.append(dict(feld=[round((A[0][0] + Bq[0][0]) / 2 / M), round(ym / M)], breite_m=round(breite), strasse=grund is not None, licht_m=round(unten - grund, 1) if grund is not None else None))
# Hochbahn: Fahrbahnplatte entlang der Trasse, Stützen paarweise, keine Stütze auf Fahrbahn, Gehweg, Wasser oder Haus (B1)
bp = [(q[0] * M, q[1] * M) for q in B['bahn']['p'] if 0 <= q[0] < W and 0 <= q[1] < H]; hw = float(B['bahn']['w']) * M / 2
zb = GEO.huelle_oben(np.array([hoehe(x, z) for x, z in bp]) + HOCH_UEBER, strecke(bp), HOCH_PCT / 100.0)
nrm = []
for k in range(len(bp)):
    a, b = bp[max(k - 1, 0)], bp[min(k + 1, len(bp) - 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz) or 1; nrm.append((-dz / l, dx / l))
stuetzen = 0; ohne = 0; hoch_licht = 1e9
for k in range(len(bp) - 1):
    (x0, z0), (x1, z1), n0, n1 = bp[k], bp[k + 1], nrm[k], nrm[k + 1]; oben = float(zb[k] + zb[k + 1]) / 2
    koerper([(x0 - n0[0] * hw, z0 - n0[1] * hw), (x1 - n1[0] * hw, z1 - n1[1] * hw), (x1 + n1[0] * hw, z1 + n1[1] * hw), (x0 + n0[0] * hw, z0 + n0[1] * hw)], oben, oben - 1.2, 'hochbahn', 'gleis', 0)
    hoch_licht = min(hoch_licht, oben - 1.2 - hoehe(x0, z0))
for k in range(len(bp)):
    for s in (-1, 1):
        x, z = bp[k][0] + nrm[k][0] * (hw - 1.4) * s, bp[k][1] + nrm[k][1] * (hw - 1.4) * s; fx, fy = int(x / M), int(z / M)
        if not (0 <= fx < W and 0 <= fy < H) or int(T[fy, fx]) in (1, 2, 4, 5, 9): ohne += 1; continue
        koerper([(x - .55, z - .55), (x + .55, z - .55), (x + .55, z + .55), (x - .55, z + .55)], float(zb[k]) - 1.2, min(hoehe(x + dx_, z + dz_) for dx_ in (-1.5, -.55, 0, .55, 1.5) for dz_ in (-1.5, -.55, 0, .55, 1.5)) - 0.4, 'stuetze', 'flach', 1); stuetzen += 1
# Straßenbrücken (Boden formen, 13.11.): jede Straße, deren Profil hoch über dem Gelände oder über Wasser liegt (tools/welt_gelaende.py). Platte in voller Breite
# von Fahrbahn und Gehweg (bis 13.11. stand hier die Breite in Feldern statt Metern – Fehler H4), an beiden Rändern ein Geländer. Die Platte beginnt dort,
# wo der Boden aufhört, dem Profil zu folgen – darum keine Stufe am Brückenende. Jedes Stück wird im Motor auf die Steigung geschert.
ARTEN += ['gelaender', 'stuetzmauer']
KN = {k['id']: k for k in B['netz']['knoten']}; BRUECKEN = []; _namen = {}
for bf in BRF: _namen[bf['n']] = _namen.get(bf['n'], 0) + 1
GEL_N = 0
for bf in BRF:
    pts = bf['p']; hoch = bf['hoch']; bw = bf['hw']
    for j in range(len(pts) - 1):
        if not (hoch[j] and hoch[j + 1]): continue          # Platte nur, wo beide Enden hoch liegen; am Übergang trägt der Boden (er folgt dem Profil bis hierher) – sonst liegt ein Stück Platte auf dem Boden und bildet eine Kante (Buckel, 13.11., 18:22)
        (x0, z0, y0), (x1, z1, y1) = pts[j], pts[j + 1]; dx, dz = x1 - x0, z1 - z0; l = math.hypot(dx, dz) or 1; ux, uz = -dz / l, dx / l
        sh = [round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), round(y1 - y0, 3)]
        koerper([(x0 - ux * bw, z0 - uz * bw), (x1 - ux * bw, z1 - uz * bw), (x1 + ux * bw, z1 + uz * bw), (x0 + ux * bw, z0 + uz * bw)], (y0 + y1) / 2, (y0 + y1) / 2 - 0.9, 'bruecke', 'fahrbahn', 0)
        if abs(y1 - y0) > 0.005: HAUS[-1]['sh'] = sh
        if True:                                        # Geländer an beiden Rändern (nur zum Sehen; dass man nicht hinunterfällt, regelt der Motor: kein Schritt mehr als 1,5 m hinab)
            for sd in (-1, 1):
                a0, a1 = bw - .25, bw
                q = [(x0 + ux * a0 * sd, z0 + uz * a0 * sd), (x1 + ux * a0 * sd, z1 + uz * a0 * sd), (x1 + ux * a1 * sd, z1 + uz * a1 * sd), (x0 + ux * a1 * sd, z0 + uz * a1 * sd)]
                koerper(q, (y0 + y1) / 2 + 1.1, (y0 + y1) / 2 - 0.9, 'gelaender', 'flach', 0); GEL_N += 1
                if abs(y1 - y0) > 0.005: HAUS[-1]['sh'] = sh
    n = bf['n'] + ((' (West)' if pts[len(pts) // 2][0] < W * M / 2 else ' (Ost)') if _namen[bf['n']] > 1 else '')
    BRUECKEN.append(dict(n=n, k=bf['kante'], hw=round(bw, 2), p=pts, h=[1 if q else 0 for q in hoch], hoch=int(sum(hoch)), _hm=hoch, _id=bf['kante']))
# Erdbau-Probe (14.11.): Geländer an Mauern des Erdbaus, wo der Gehweg oder die Straße mehr als 1 m über dem Nachbarfeld liegt (Brüstung, zum Sehen wie an den Brücken)
if ERDBAU:
    _gs = np.isin(T, (1, 2, 9))
    for _bit in (1, 2):
        for _j, _i in zip(*np.nonzero(ERDKANTEN & _bit)):
            _j2, _i2 = _j + (_bit == 2), _i + (_bit == 1); _za, _zb = float(Z[_j, _i]), float(Z[_j2, _i2])
            _ob = (_j, _i) if _za > _zb else (_j2, _i2)
            if abs(_za - _zb) <= 1.0 or not _gs[_ob]: continue
            _yo = max(_za, _zb); _s = 1 if _ob == (_j, _i) else -1                       # Geländer auf der hohen Seite, 25 cm breit
            if _bit == 1: _x = (_i + 1) * M; _q = [(_x - _s * .25, _j * M), (_x, _j * M), (_x, (_j + 1) * M), (_x - _s * .25, (_j + 1) * M)]
            else: _z = (_j + 1) * M; _q = [(_i * M, _z - _s * .25), ((_i + 1) * M, _z - _s * .25), ((_i + 1) * M, _z), (_i * M, _z)]
            koerper(_q, _yo + 1.1, _yo - .9, 'gelaender', 'flach', 0); GEL_N += 1
# Brückenenden (Bauzettel „Ufer und Kanten“, 14.11.): keine Flügelmauern, keine Stirnwand, keine Raster-Stützmauern mehr – die Kanten macht der Boden selbst
# (Bruchkanten, tools/welt_kanten.py; Hinterfüllung und Kanten weiter oben gleich nach dem Formen des Bodens).
BR_HOCH = {}
for b in BRUECKEN:
    BR_HOCH[b['_id']] = [(q[0] / M, q[1] / M, bool(h)) for q, h in zip(b['p'], b.pop('_hm'))]; b.pop('_id')
PRUEF.update(widerlager=WIDERLAGER, kanten=KANTEN, boden=GELST, gelaender_stuecke=GEL_N, stuetzmauer_stuecke=0, durchfahrten=DURCH, hochbahn=dict(stuetzen=stuetzen, weggelassen=ohne, licht_min_m=round(float(hoch_licht), 1), breite_m=round(hw * 2, 1)), bruecken=[dict(n=b['n'], laenge_m=b['hoch'] * 3) for b in BRUECKEN])

# ---------- Lieferung 2 (13.11.): Mauern, Stationen, Haltestellen, Telefone, Namen – schlichte Körper am richtigen Ort, kein Design ----------
ARTEN += ['mauer', 'pfeiler', 'bahnsteig', 'stationsdach', 'wartehaus', 'telefon']
L2 = dict(mauer_m=0, mauerstuecke=0, mauerreste=0, stationen=0, haltestellen=0, telefone=0)
def _band(pts_m, hoch, dicke, art='mauer', koll=1, schritt=4.0):
    """Mauer entlang eines Linienzugs (Meter): Stücke bis `schritt` m, jedes mit ebener Krone `hoch` über dem höheren Ende – auf Gefälle stuft die Krone wie bei einer echten Mauer."""
    n = 0
    for (x0, z0), (x1, z1) in zip(pts_m, pts_m[1:]):
        l = math.hypot(x1 - x0, z1 - z0)
        if l < .05: continue
        k = max(1, int(math.ceil(l / schritt))); dx, dz = (x1 - x0) / l, (z1 - z0) / l; nx, nz = -dz * dicke / 2, dx * dicke / 2
        for i in range(k):
            a = l * i / k - (dicke / 2 if i == 0 else 0); b = l * (i + 1) / k + (dicke / 2 if i == k - 1 else 0)      # an den Ecken überlappen, damit keine Lücke bleibt
            ax, az, bx_, bz_ = x0 + dx * a, z0 + dz * a, x0 + dx * b, z0 + dz * b; g0, g1 = hoehe(ax, az), hoehe(bx_, bz_)
            koerper([(ax - nx, az - nz), (bx_ - nx, bz_ - nz), (bx_ + nx, bz_ + nz), (ax + nx, az + nz)], max(g0, g1) + hoch, min(g0, g1) - .4, art, 'flach', koll); n += 1
    return n
_wk = B.get('werk') or {}
if _wk.get('mauer'):
    _m = _wk['mauer']; _pm = [(q[0] * M, q[1] * M) for q in _m['p']]
    L2['mauerstuecke'] = _band(_pm, _m['h_m'], _m.get('dicke_m', .4)); L2['mauer_m'] = round(sum(strecke(_pm)))
    for q in _m['tor']['pfeiler']:                                         # Torpfeiler: 1,2 m im Quadrat, 1 m höher als die Mauer
        x, z = q[0] * M, q[1] * M; koerper([(x - .6, z - .6), (x + .6, z - .6), (x + .6, z + .6), (x - .6, z + .6)], hoehe(x, z) + _m['h_m'] + 1.0, hoehe(x, z) - .4, 'pfeiler', 'flach', 1)
    L2['tor'] = dict(feld=[_m['tor']['x'], _m['tor']['y']], breite_m=_m['tor']['breite_m'])
for _m in _wk.get('mauern', []): _band([(q[0] * M, q[1] * M) for q in _m['p']], _m['h_m'], .5); L2['mauerreste'] += 1
# Hochbahn-Stationen: zwei Seitenbahnsteige auf Gleishöhe und ein Dach auf Stützen. Noch nicht begehbar (keine Treppe), ohne Kollision (liegt über den Köpfen).
STATIONEN = []
for st in B['bahn'].get('bhf', []):
    sx, sz = st['x'] * M, st['y'] * M; k0 = min(range(len(bp)), key=lambda i: (bp[i][0] - sx) ** 2 + (bp[i][1] - sz) ** 2)
    tx, tz = st['tx'], st['ty']; l = math.hypot(tx, tz) or 1; tx, tz = tx / l, tz / l; nx, nz = -tz, tx; gl_ = float(zb[k0]); LB, BBS = 27.0, 3.6     # halbe Länge, Breite des Bahnsteigs
    def _r(a0, a1, q0, q1): return [(sx + tx * a0 + nx * q0, sz + tz * a0 + nz * q0), (sx + tx * a1 + nx * q0, sz + tz * a1 + nz * q0), (sx + tx * a1 + nx * q1, sz + tz * a1 + nz * q1), (sx + tx * a0 + nx * q1, sz + tz * a0 + nz * q1)]
    for s_ in (-1, 1):
        q0, q1 = sorted((s_ * hw, s_ * (hw + BBS))); koerper(_r(-LB, LB, q0, q1), gl_ + .95, gl_ - 1.2, 'bahnsteig', 'flach', 0)
        for a in (-20, -10, 0, 10, 20):
            qm = s_ * (hw + BBS - .5); koerper(_r(a - .2, a + .2, qm - .2, qm + .2), gl_ + 4.6, gl_ + .95, 'stuetze', 'flach', 0)
    koerper(_r(-LB + 2, LB - 2, -(hw + BBS + .4), hw + BBS + .4), gl_ + 4.95, gl_ + 4.6, 'stationsdach', 'flach', 0)
    STATIONEN.append(dict(n=st['n'], x=round(sx, 1), z=round(sz, 1), y=round(gl_ + 5.6, 1), boden=round(hoehe(sx, sz), 1))); L2['stationen'] += 1
# Haltestellen: Wartehäuschen (Rückwand mit Kollision, Dach und Seiten ohne) am hinteren Rand des Gehwegs, längs zur Straße der Linie
_E = B['vec']['edges']
def _fuss(e, x, y):
    best = (1e9, 0, 0, 1, 0)
    for a, b in zip(e['p'], e['p'][1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)); fx, fy = a[0] + t * dx, a[1] + t * dy; d = math.hypot(x - fx, y - fy)
        if d < best[0]: l = math.sqrt(l2); best = (d, fx, fy, dx / l, dy / l)
    return best
HALTE = []
for h_ in B['netz'].get('haltestellen', []):
    x, y = h_['x'] + .5, h_['y'] + .5; d, fx, fy, tx, tz = _fuss(_E[h_['kante']], x, y) if h_['kante'] >= 0 else min(_fuss(e_, x, y) for e_ in _E); ox, oz = (x - fx) / (d or 1), (y - fy) / (d or 1)      # Haltestellen an Stationen haben keine Kante: nächste Straße;          # nach außen, weg von der Straße
    cx, cz = (x + ox * .3) * M, (y + oz * .3) * M; g = hoehe(cx, cz)
    def _r(a0, a1, q0, q1): return [(cx + tx * a0 + ox * q0, cz + tz * a0 + oz * q0), (cx + tx * a1 + ox * q0, cz + tz * a1 + oz * q0), (cx + tx * a1 + ox * q1, cz + tz * a1 + oz * q1), (cx + tx * a0 + ox * q1, cz + tz * a0 + oz * q1)]
    koerper(_r(-1.8, 1.8, -.1, .1), g + 2.3, g - .3, 'wartehaus', 'flach', 1)                     # Rückwand
    for a in (-1.8, 1.7): koerper(_r(a, a + .1, -1.3, -.1), g + 2.3, g - .3, 'wartehaus', 'flach', 0)      # Seitenwände
    koerper(_r(-1.95, 1.95, -1.5, .2), g + 2.5, g + 2.3, 'wartehaus', 'flach', 0)                 # Dach
    HALTE.append(dict(linie=h_.get('linie', ''), x=round(cx, 1), z=round(cz, 1))); L2['haltestellen'] += 1
# Telefone: Zelle 1 × 1 m, 2,3 m hoch, auf einer Feldecke (dort ist sie am weitesten von jeder Feldmitte – kein Feld wird zugestellt)
TELEFONE = []
for o in B.get('obj', []):
    if o['k'] != 'phone': continue
    ecke = next(((ex, ey) for ex, ey in ((o['x'], o['y']), (o['x'] + 1, o['y']), (o['x'], o['y'] + 1), (o['x'] + 1, o['y'] + 1))
                 if all(int(T[ey - b_, ex - a_]) in (2, 8) for a_ in (0, 1) for b_ in (0, 1))), None)
    if ecke is None: L2['telefon_ohne_platz'] = L2.get('telefon_ohne_platz', 0) + 1; continue
    x, z = ecke[0] * M, ecke[1] * M; g = hoehe(x, z); koerper([(x - .5, z - .5), (x + .5, z - .5), (x + .5, z + .5), (x - .5, z + .5)], g + 2.3, g - .3, 'telefon', 'flach', 1)
    TELEFONE.append(dict(x=x, z=z)); L2['telefone'] += 1
# Namen zum Einschalten (Taste N): [Name, x, z, Höhe, Klasse] – Klasse 0 = weit sichtbar (Sonderbau, Station, benanntes Haus, Gewässer, Viertel-Ecke), 1 = nah (Laden, Ort)
NAMEN = []
def _name(n, x, z, y, kl):
    if not n: return
    if any(q[0] == n and math.hypot(q[1] - x, q[2] - z) < (150 if kl == 0 else 30) for q in NAMEN): return     # derselbe Name in der Nähe nur einmal (Sonderbau und sein Haus)
    NAMEN.append([n, round(x, 1), round(z, 1), round(y, 1), kl])
_mitte = lambda P: (sum(q[0] for q in P) / len(P) * M, sum(q[1] for q in P) / len(P) * M)
for sb in B.get('sonderbauten', []):
    x, z = _mitte(sb['bau']); _name(sb['n'] + (' · ' + sb['marke'] if sb.get('marke') and sb['marke'] not in sb['n'] else ''), x, z, hoehe(x, z) + sb.get('stock', 1) * 3.2 + 4, 0)
for st in STATIONEN: _name('Hochbahn ' + st['n'], st['x'], st['z'], st['y'] + 1, 0)
for g_ in B['gebaeude']:
    e = g_.get('eingang')
    if not e: continue
    x, z = (e['x'] + .5) * M, (e['y'] + .5) * M; ld = g_.get('laden')
    if g_.get('name') and g_['art'] not in ('kesselhaus',) or g_.get('name') == 'Kesselhaus': _name(g_['name'], x, z, hoehe(x, z) + g_['hoehe_m'] + 3, 0)
    if ld:
        t = (ld.get('marke') or '').strip(); art = ld['s'].replace('_', ' ').capitalize(); _name((t + ' (' + art + ')') if t and t.lower() != art.lower() else art, x, z, hoehe(x, z) + 4.2, 1)
for o in B.get('orte', []):
    if o['n'] in ('Parkplatz', 'Lagerplatz') or o['n'].startswith(('Zufahrt', 'Treppe')): continue
    x, z = _mitte(o['p']); _name(o['n'], x, z, hoehe(x, z) + 3.5, 1)
for o in B.get('orte2', []): _name(o['n'], o['x'] * M, o['y'] * M, hoehe(o['x'] * M, o['y'] * M) + 3.5, 1)
for w_ in B.get('wasser', []):
    if w_.get('f'): x, z = _mitte(w_['f']); _name(w_['n'], x, z, hoehe(x, z) + 6, 0)
L2['namen'] = len(NAMEN); L2['namen_weit'] = sum(1 for n in NAMEN if n[4] == 0)
PRUEF['lieferung2'] = L2; print('Lieferung 2:', json.dumps(L2, ensure_ascii=False))

# ---------- Bodenkarte und Markierungen aus den Linien der Karte (Lieferung 1, Punkte 1.1–1.4) ----------
import welt_boden as WB
# Felder unter einer Platte, die mehr als 1 m über dem Boden liegt (Feldmitte; nur Plattenstücke mit beiden Enden hoch, ohne Kappen)
UNTER_PLATTE = np.zeros((H, W), bool); _Y, _X = np.mgrid[0:H, 0:W]; _cx = (_X + .5) * M; _cz = (_Y + .5) * M
for b in BRUECKEN:
    P = b['p']; hf = b['h']
    for k in range(len(P) - 1):
        if not (hf[k] and hf[k + 1]): continue
        (ax, az, ay), (bx, bz, by) = P[k], P[k + 1]; i0, i1 = int(min(ax, bx) / M - b['hw'] / M) - 1, int(max(ax, bx) / M + b['hw'] / M) + 2; j0, j1 = int(min(az, bz) / M - b['hw'] / M) - 1, int(max(az, bz) / M + b['hw'] / M) + 2
        sl = np.s_[max(j0, 0):min(j1, H), max(i0, 0):min(i1, W)]; dx, dz = bx - ax, bz - az; l2 = dx * dx + dz * dz or 1
        t = ((_cx[sl] - ax) * dx + (_cz[sl] - az) * dz) / l2; d = np.hypot(ax + np.clip(t, 0, 1) * dx - _cx[sl], az + np.clip(t, 0, 1) * dz - _cz[sl])
        UNTER_PLATTE[sl] |= (t >= 0) & (t <= 1) & (d <= b['hw']) & (Z[sl] < ay + t * (by - ay) - 1.0)
_rgb, _a2, BODEN_ST, _r, _g = WB.bauen(B, BR_HOCH, UNTER_PLATTE)
_bb = io.BytesIO(); Image.fromarray(_rgb).save(_bb, 'PNG', optimize=True)
BODEN = dict(src='data:image/png;base64,' + base64.b64encode(_bb.getvalue()).decode(), s=WB.S, k=WB.K, parkplatz=WB.PARKPLATZ)
MARK, MARK_ST = WB.markierungen(B, BR_HOCH)
_fein = WB.entscheide(_r, _g, _a2); _alt = np.repeat(np.repeat(T, WB.S, 0), WB.S, 1)
PRUEF.update(boden=dict(png_kb=len(_bb.getvalue()) // 1024, bildpunkte_anders_als_feld=int((_fein != _alt).sum()), **BODEN_ST), markierung=MARK_ST)
print('Boden:', PRUEF['boden']); print('Markierung:', MARK_ST)

# ---------- Viertel, Sprungpunkte, Weg Bahnhof -> Tor ----------
V = B['viertel']; VN = [v['n'] for v in V['list']]; VC = np.array(V['c'], np.int8)
hausmaske = T == 5
def naechster_gehweg(fx, fy):
    ys, xs = np.where(T == 2); d = (xs - fx) ** 2 + (ys - fy) ** 2; i = int(d.argmin()); return float(xs[i]) + 0.5, float(ys[i]) + 0.5
ORTE = []
bv = next(o for o in B['orte'] if o['n'] == 'Bahnhofsvorplatz'); bx = float(np.mean([p[0] for p in bv['p']])); by = float(np.mean([p[1] for p in bv['p']]))
tor = B['werk']['tor']; tx, ty = naechster_gehweg(tor[0], tor[1] + 2)
ORTE.append(dict(n='Bahnhofsvorplatz (Start)', x=round(bx * M, 1), z=round(by * M, 1), blick=-1.57))
ORTE.append(dict(n='Tor am Kesselhaus', x=round(tx * M, 1), z=round(ty * M, 1), blick=0.0))
for vi, vn in enumerate(VN):
    pts = [np.mean(h['p'], axis=0) for h in B['haus'] if G[h['nr']]['viertel'] == vn and h['art'] != 'damm']
    if not pts: continue
    c = np.median(np.array(pts), axis=0); gx, gy = naechster_gehweg(c[0], c[1]); ORTE.append(dict(n='Viertel ' + vn, x=round(gx * M, 1), z=round(gy * M, 1), blick=0.0))
def freier_blick(x, z):
    """Blickrichtung mit der längsten freien Sicht (bis 240 m, acht Richtungen) – damit ein Sprungpunkt nicht vor einer Wand landet."""
    best = (0, 0.0)
    for k in range(8):
        w = k * math.pi / 4; dx, dz = math.sin(w), -math.cos(w); n = 0
        while n < 80:
            fx, fy = int((x + dx * n * M) / M), int((z + dz * n * M) / M)
            if not (0 <= fx < W and 0 <= fy < H) or T[fy, fx] in (5, 4): break
            n += 1
        if n > best[0]: best = (n, w)
    return round(best[1], 3)
for o in ORTE[2:]:
    if not o.get('fest'): o['blick'] = freier_blick(o['x'], o['z'])
START = [ORTE[0]['x'], ORTE[0]['z'], ORTE[0]['blick']]

def weg(von, nach):
    """Kürzester Fußweg über Gehweg (billig), Fahrbahn, Hof, Wiese – für den automatischen Lauf (Abnahmepunkt 2)."""
    kost = np.full((H, W), np.inf, np.float32)
    for typ, k in ((2, 1.0), (9, 1.2), (1, 3.0), (8, 2.0), (3, 2.5), (14, 2.5)): kost[T == typ] = k
    s = (int(von[1]), int(von[0])); e = (int(nach[1]), int(nach[0])); D = np.full((H, W), np.inf, np.float32); D[s] = 0; vor = {}; pq = [(0.0, s)]
    while pq:
        d, (y, x) = heapq.heappop(pq)
        if (y, x) == e: break
        if d > D[y, x]: continue
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and kost[yy, xx] < np.inf:
                # gebaute Kante (Bruchkante): hinauf höchstens 0,6 m, hinab höchstens 1,5 m – wie der Motor (seit B1 stehen Hofkanten zwischen Gehweg und Hof; der Autolauf hing an Feld 610,255)
                _kb = BRUCH[min(y, yy), min(x, xx)] & (1 if dx else 2)
                if _kb and not (-1.5 <= float(Z[yy, xx]) - float(Z[y, x]) <= .6): continue
                nd = d + kost[yy, xx]
                if nd < D[yy, xx]: D[yy, xx] = nd; vor[(yy, xx)] = (y, x); heapq.heappush(pq, (nd, (yy, xx)))
    p = [e]
    while p[-1] != s: p.append(vor[p[-1]])
    p = p[::-1]; return [[round((x + .5) * M, 1), round((y + .5) * M, 1)] for y, x in p[::2]] + [[round((e[1] + .5) * M, 1), round((e[0] + .5) * M, 1)]]
_pm = next(o for o in ORTE if o['n'] == 'Viertel Platte'); WEG2 = weg((bx, by), (_pm['x'] / M, _pm['z'] / M))
WEG = weg((bx, by), (tx, ty)); laenge = sum(math.hypot(WEG[i + 1][0] - WEG[i][0], WEG[i + 1][1] - WEG[i][1]) for i in range(len(WEG) - 1))
PRUEF['weg_bahnhof_tor_m'] = round(laenge)
# Test-Sprungpunkte für Lieferung 1b (Entwickler-Hilfe): auf jede Brücke, unter die Ringbrücke, vor jede Durchfahrt, unter die Hochbahn
def _naechst(fx, fy, typen, r=14):
    best = None
    for j in range(max(0, int(fy) - r), min(H, int(fy) + r + 1)):
        for i in range(max(0, int(fx) - r), min(W, int(fx) + r + 1)):
            if T[j, i] in typen:
                d = (i + .5 - fx) ** 2 + (j + .5 - fy) ** 2
                if best is None or d < best[0]: best = (d, i + .5, j + .5)
    return (best[1], best[2]) if best else (fx, fy)
for b in BRUECKEN:
    P = b['p']; m = max(range(len(P)), key=lambda i: P[i][2] - hoehe(P[i][0], P[i][1])); m = min(max(m, 1), len(P) - 2)
    ORTE.append(dict(n='Test: auf Brücke ' + b['n'], x=P[m][0], z=P[m][1], blick=round(math.atan2(P[m + 1][0] - P[m - 1][0], -(P[m + 1][1] - P[m - 1][1])), 3)))
_r = BRUECKEN[0]['p']; _m = min(range(len(_r)), key=lambda i: hoehe(_r[i][0] + 40, _r[i][1] + 24) if T[int((_r[i][1] + 24) / M), int((_r[i][0] + 40) / M)] != 4 else 1e9)
ORTE.append(dict(n='Test: unter der Ringbrücke', x=round(_r[_m][0] + 40, 1), z=round(_r[_m][1] + 24, 1), blick=round(math.atan2(-40, -(-24)), 3), unten=1))
for d in DURCH:
    if not d['strasse']: continue
    gx, gy = _naechst(d['feld'][0], d['feld'][1] + 12, (1,)); ORTE.append(dict(n='Test: Durchfahrt ' + {227: 'Westachse', 405: 'Achse', 656: 'Wallstraße'}.get(d['feld'][0], 'Feld %d' % d['feld'][0]), x=round(gx * M, 1), z=round(gy * M, 1), blick=round(math.atan2(d['feld'][0] + .5 - gx, -(d['feld'][1] - gy)), 3), unten=1))
gx, gy = _naechst(440, 590, (2,)); ORTE.append(dict(n='Test: unter der Hochbahn', x=round(gx * M, 1), z=round(gy * M, 1), blick=1.57, unten=1))
# Test-Sprungpunkte Kartenrunde 1 und Karo-Probe: Kesselhaus von hinten und vorn, zweite Hafenkneipe, ein Plattenbau
def _blickpunkt(name, zx, zy, dx, dy, typen=(1, 2, 3, 8, 14)):
    gx, gy = _naechst(zx + dx, zy + dy, typen, 8); ORTE.append(dict(n=name, x=round(gx * M, 1), z=round(gy * M, 1), blick=round(math.atan2(zx - gx, -(zy - gy)), 3), unten=1, fest=1))
_kh = next(h for h in B['haus'] if h.get('n') == 'Kesselhaus') if any(h.get('n') == 'Kesselhaus' for h in B['haus']) else next(h for h in B['haus'] if h['art'] == 'kesselhaus')
_kx = sum(q[0] for q in _kh['p']) / 4; _ky = sum(q[1] for q in _kh['p']) / 4
_blickpunkt('Test: Kesselhaus Rückseite', _kx, _ky - 3, -9, -17); _blickpunkt('Test: Kesselhaus Vorderseite', _kx, _ky, 4, 16); _blickpunkt('Test: Kesselhaus Giebel', _kx, _ky, -19, 3)
for g in B['gebaeude']:
    if g.get('laden') and g['laden'].get('s') == 'hafenkneipe': _blickpunkt('Test: Hafenkneipe (%s)' % g['viertel'], g['eingang']['x'], g['eingang']['y'], g['eingang']['ax'] * 6, g['eingang']['ay'] * 6, (1, 2))
_pl = max((h for h in B['haus'] if h['art'] == 'platte'), key=lambda h: (G[h['nr']]['stock'] == 5) * 1000 + G[h['nr']]['front_m'])
_px = sum(q[0] for q in _pl['p']) / len(_pl['p']); _py = sum(q[1] for q in _pl['p']) / len(_pl['p']); _e = G[_pl['nr']]['eingang']
_blickpunkt('Test: Plattenbau (Karo-Probe)', _px, _py, _e['ax'] * 12 + 3, _e['ay'] * 12 + 3, (1, 2, 3, 8))
# Gemeldete Stellen (Regel 13.11., 22:10: zu jedem Fix und jedem neuen Stück gleich einen Sprungpunkt): Kanalbrücke Ostende – Streifen Uferboden quer über der Fahrbahn, Mauer am Ufer
ORTE.append(dict(n='Test: Kanalbrücke Ostende (gemeldet 22:10)', x=round(141.5 * M, 1), z=round(426.5 * M, 1), blick=-1.9, fest=1))
ORTE.append(dict(n='Test: Wasser Kanaltal (Spiegel)', x=round(156 * M, 1), z=round(175 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Parkplatz Platte (eben)', x=round(370 * M, 1), z=round(162 * M, 1), blick=0.0, fest=1))
# Kreuzungen ausgeglichen (Bauzettel B, 14.11.; behalten nach dem Rückbau der Ebenen 10:17)
def _blickort(name, von, nach):
    ORTE.append(dict(n=name, x=round((von[0] + .5) * M, 1), z=round((von[1] + .5) * M, 1), blick=round(math.atan2(nach[0] - von[0], -(nach[1] - von[1])), 3), fest=1))
_blickort('Test: Kreuzung eben – Wallstraße / Hinterm Damm', (650, 190), (657, 195))
_blickort('Test: Kreuzung eben – Feldstraße / Wallstraße', (648, 297), (657, 297))
ORTE.append(dict(n='Test: Ring Ost Brückenanfang (Buckel, 14.11.)', x=round(672 * M, 1), z=round(33 * M, 1), blick=1.571, fest=1))
ORTE.append(dict(n='Test: Ring West, Wasser unter der Brücke (22:38)', x=round(179 * M, 1), z=round(16 * M, 1), blick=0.0, fest=1))
ORTE.append(dict(n='Test: Schräge, Brückenende (Widerlager)', x=round(137 * M, 1), z=round(316 * M, 1), blick=-1.2, fest=1))
ORTE.append(dict(n='Test: Kaistraße Ost, Brückenende (Widerlager)', x=round(716 * M, 1), z=round(556 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Kaistraße West, Brückenende (Widerlager)', x=round(166 * M, 1), z=round(573 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Kaistraße West, Loch am Brückenanfang (23:15)', x=round(167 * M, 1), z=round(578.3 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Marktplatz (folgt dem Hang, 23:39)', x=round(385 * M, 1), z=round(491 * M, 1), blick=3.1416, fest=1))
ORTE.append(dict(n='Test: Kaistraße West, unsichtbare Wand auf der Brücke (00:08)', x=round(165.5 * M, 1), z=round(577.5 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Schräge, Hof am Ufer (00:08)', x=round(136 * M, 1), z=round(299 * M, 1), blick=-2.4, fest=1))
ORTE.append(dict(n='Test: Hafen, Hof am Wasser (Kaikante, 23:58)', x=round(170 * M, 1), z=round(583 * M, 1), blick=-0.6, fest=1))
ORTE.append(dict(n='Test: Ufer-Kante am Kai (Kaikante)', x=round(228 * M, 1), z=round(604 * M, 1), blick=3.1416, fest=1))
ORTE.append(dict(n='Test: Ufer-Kante an der Schräge (Kaikante)', x=round(137 * M, 1), z=round(290 * M, 1), blick=-1.571, fest=1))
ORTE.append(dict(n='Test: Wartehäuschen auf der Fahrbahn (offen)', x=round(290 * M, 1), z=round(521 * M, 1), blick=0.0, fest=1))
ORTE.append(dict(n='Test: Hof ohne Zugang (offen)', x=round(301 * M, 1), z=round(392 * M, 1), blick=3.1416, fest=1))
# Hang (Wunsch 13.11., 22:07 „Bitte teleport zum hang“): das Haus, dessen Fußboden am weitesten der Tür gefolgt ist, und das Haus, an dem der Boden am höchsten über dem Fußboden liegt
_hz = {h['nr']: h for h in B['haus']}; _wz = {e['nr']: e for e in HAUS}
if TUER_ANGEPASST:                                                                            # im Erdbau-Modus wird keine Tür angepasst (Bruchstelle aus dem Bauzettel)
  _t1 = max(TUER_ANGEPASST, key=lambda n: abs(_wz[n]['z'] - float(_hz[n]['z'])))
  _e1 = G[_t1]['eingang']; _blickpunkt('Test: Hang, Haustür (Fußboden %+.1f m)' % (_wz[_t1]['z'] - float(_hz[_t1]['z'])), _e1['x'], _e1['y'], _e1['ax'] * 5, _e1['ay'] * 5, (1, 2, 3, 8))
_t2 = max((e for e in HAUS if e['nr'] < 100000 and G[e['nr']]['art'] not in ('damm', 'kesselhaus', 'kran', 'tank')), key=lambda e: max(hoehe(q[0], q[1]) for q in e['p']) - e['z'])
_q2 = max(_t2['p'], key=lambda q: hoehe(q[0], q[1])); _c2 = (sum(q[0] for q in _t2['p']) / len(_t2['p']) / M, sum(q[1] for q in _t2['p']) / len(_t2['p']) / M)
_blickpunkt('Test: Hang, Haus im Hang (Boden %.1f m über Fußboden)' % (hoehe(_q2[0], _q2[1]) - _t2['z']), _c2[0], _c2[1], (_q2[0] / M - _c2[0]) * 1.6, (_q2[1] / M - _c2[1]) * 1.6, (1, 2, 3, 8))
# ---------- Ladenfronten (Karte V1, Stück 3; Bildauftrag docs/plan/bildauftrag-ladenfronten.md, Namen 20:21/20:29/20:45) ----------
# Jeder Laden der Karte bekommt an der Hauswand vor seiner Tür die gezeichnete Front seiner Art (Erdgeschoss, 2 : 1, höchstens 9,6 × 4,8 m, nie verzerrt:
# ist die Wand kürzer, wird das Bild mittig beschnitten); den Namen schreibt der Motor auf das leere Schildfeld. Sonderbauten behalten ihre Fassade und bekommen
# nur ein Schild über der Tür. Hinterzimmer ohne Namen bekommt kein Schild (geheim).
LFRONT_ART = dict(baecker='l_baecker', kiosk='l_kiosk', currywurst='l_wurstbude', kneipe='l_kneipe', hafenkneipe='l_kneipe',
                  supermarkt='l_supermarkt', kaufhalle='l_supermarkt', discounter='l_supermarkt', spielhalle='l_spielhalle', wettbuero='l_spielhalle',
                  amt='l_amt_bank', bank='l_amt_bank', boxkeller='l_tuer', ringerverein='l_tuer', kampfsportschule='l_tuer', jugendtreff='l_tuer', hinterzimmer='l_tuer',
                  lackierer='l_werkstatt', tuner='l_werkstatt', schrottpresse='l_werkstatt', abschlepper='l_werkstatt', baumarkt='l_baumarkt', bastler='l_bretterbude')
# Schrift der Schilder (Wunsch 14.11., 00:19: „Beschriftungen für die Namen bzw. Schilder: angelehnt an die echten Marken“): nur Farben und Schriftart wie das Vorbild,
# kein Logo, kein Zeichen der echten Marke. g = Grund, s = Schrift, f = Schriftart (sans, serif, schreib, eng), gr = Großbuchstaben, r = Rand. Vorbilder in docs/plan/marken.md.
SCHILD_STIL = {
    'Fetto': dict(g='#f5d018', s='#161616', f='sans'),                    # Netto
    'Penner': dict(g='#d3121b', s='#ffffff', f='sans', gr=1),             # Penny
    'Saufland': dict(g='#ffffff', s='#e10915', f='sans', r='#e10915'),    # Kaufland
    'SHNIDL': dict(g='#0050aa', s='#fff000', f='sans', gr=1, r='#e30613'),  # Lidl
    'Alda': dict(g='#0b2559', s='#ffffff', f='sans', gr=1),               # Aldi
    "E'DICKER": dict(g='#ffd400', s='#1a3e8c', f='sans', gr=1),           # Edeka
    'Zeh & Haar': dict(g='#d90f1a', s='#ffffff', f='sans'),               # C&A
    'Arschlecker': dict(g='#ffffff', s='#00489a', f='sans', gr=1, r='#00489a'),  # Schlecker
    'Deutsch & Blank': dict(g='#0018a8', s='#ffffff', f='eng'),           # Deutsche Bank
    'Schweinspart': dict(g='#ee0000', s='#ffffff', f='sans'),             # Sparkasse
    'Goldene Kruste': dict(g='#f3e6c4', s='#7a3d12', f='schreib'),        # Bäckerkette
    'Deutsche Wüste': dict(g='#0063cb', s='#ffffff', f='sans', gr=1),     # Tankstelle (Aral)
    'Glückssträhne': dict(g='#ffcc00', s='#b30000', f='sans', gr=1),      # Spielothek
    'Glückspilz': dict(g='#ffcc00', s='#b30000', f='sans', gr=1),
    'Halbe Sachen': dict(g='#f07d00', s='#ffffff', f='sans', gr=1),       # Baumarkt (Obi)
    'Unsicher': dict(g='#e9e6dc', s='#1d3c6e', f='eng'),                  # Amt
}
LSCHILD_NUR = {'rathaus', 'klinik', 'wache', 'club', 'tankstelle', 'autohaendler', 'fitness'}
def lfront_art(g):
    s = g['laden']['s']
    if s in LSCHILD_NUR: return None
    if s == 'hehler': return 'l_bretterbude' if g['art'] == 'bude' else 'l_tuer'
    if s in LFRONT_ART: return LFRONT_ART[s]
    return 'l_laden_50er' if (g.get('bauzeit', '').startswith('Nachkrieg') or g['art'] == 'platte' or s in ('imbiss', 'taxistand')) else 'l_laden_alt'   # Klamotten, Drogerie, Trödel, Mixtape, Friseur, Café, Waschsalon, Videothek, Imbiss, Taxistand
LAEDEN = None; LFRONT = {}
if os.environ.get('KIT'):
    _lb = sorted(f[:-5] for f in os.listdir('art/welt/laden') if f.startswith('l_') and f.endswith('.webp'))
    LFRONT = {k: 'data:image/webp;base64,' + base64.b64encode(open('art/welt/laden/%s.webp' % k, 'rb').read()).decode() for k in _lb}
    _band = {}                                                     # Schildfeld je Bild: oberer und unterer Rand (Anteil der Bildhöhe), gemessen am dunklen Strich unter dem Schild
    for k in _lb:
        _a = 255 - np.asarray(Image.open('art/welt/laden/%s.webp' % k).convert('L'), float)[:, 100:668].mean(1); _n = len(_a)
        _u = 30 + int(np.argmax(_a[30:100] > 90)); _band[k] = (6 / 384, (_u - 3) / _n)
    _hz = {}
    for e in HAUS:
        if e['nr'] < 100000: _hz.setdefault(e['nr'], []).append(e)
    _namen = []; _fr = []; _sch = []; _ohne = []; _nr_typ = {}
    def _ni(t, brett):
        st = SCHILD_STIL.get(t)
        e = [t, brett] + ([st] if st else [])
        if e not in _namen: _namen.append(e)
        return _namen.index(e)
    for g in B['gebaeude']:
        l = g.get('laden'); e_ = g.get('eingang')
        if not l: continue
        if not e_ or g['nr'] not in _hz: _ohne.append(g['nr']); continue
        px, pz = (e_['x'] + .5) * M, (e_['y'] + .5) * M; ax, ay = float(e_.get('ax') or 0), float(e_.get('ay') or 0)
        best = None
        for h in _hz[g['nr']]:
            P = h['p']; cx = sum(q[0] for q in P) / len(P); cz = sum(q[1] for q in P) / len(P)
            for i in range(len(P)):
                A_, B_ = P[i], P[(i + 1) % len(P)]; dx, dz = B_[0] - A_[0], B_[1] - A_[1]; L = math.hypot(dx, dz)
                if L < 2: continue
                nx, nz = dz / L, -dx / L
                if (A_[0] + B_[0]) / 2 * nx + (A_[1] + B_[1]) / 2 * nz < cx * nx + cz * nz: nx, nz = -nx, -nz      # Normale nach außen
                t = max(0., min(1., ((px - A_[0]) * dx + (pz - A_[1]) * dz) / L / L)); d = math.hypot(A_[0] + t * dx - px, A_[1] + t * dz - pz)
                if ax or ay: d += 4 * max(0., .7 - (nx * ax + nz * ay))                          # Wand, die zur Tür hinaus zeigt, bevorzugt
                if best is None or d < best[0]: best = (d, h, A_, dx / L, dz / L, L, t * L, nx, nz)
        _, h, A_, ex, ez, L, s0, nx, nz = best; f = round(.78 + .22 * max(0., -nx * .5 + nz * .86), 3)
        typ = lfront_art(g); name = (l.get('marke') or (g.get('name') if typ is None else '') or '').strip()
        _nr_typ[g['nr']] = (typ, name)
        if typ:
            top = h['z'] + h['h']; mm = [hoehe(A_[0] + ex * s, A_[1] + ez * s) for s in (max(0, s0 - 4.8), s0, min(L, s0 + 4.8))]
            y0 = min(min(mm), h['z'] - .15) - .05; HH = min(4.8, top - y0); WW = min(2 * HH, L - .2)
            sm = min(max(s0, WW / 2 + .1), L - WW / 2 - .1); du = WW / (2 * HH) / 2
            o = .04; xa, za = A_[0] + ex * (sm - WW / 2) + nx * o, A_[1] + ez * (sm - WW / 2) + nz * o; xb, zb = A_[0] + ex * (sm + WW / 2) + nx * o, A_[1] + ez * (sm + WW / 2) + nz * o
            # Bild von außen gelesen: links → rechts = Richtung (nz, -nx); Kante läuft in (ex, ez)
            if ex * nz - ez * nx < 0: xa, za, xb, zb = xb, zb, xa, za
            _fr.append([_lb.index(typ), round(xa, 2), round(za, 2), round(xb, 2), round(zb, 2), round(y0, 2), round(y0 + HH, 2), round(.5 - du, 4), round(.5 + du, 4), f, g['nr']])
            if name:
                b0, b1 = _band[typ]; bh = (b1 - b0) * HH; hq = min(.8 * bh, .9 * WW / 12.8); wq = hq * 12.8; yq = y0 + HH * (1 - (b0 + b1) / 2)
                o = .07; cxm, czm = A_[0] + ex * sm + nx * o, A_[1] + ez * sm + nz * o; rx, rz = nz, -nx
                _sch.append([_ni(name, 0), round(cxm - rx * wq / 2, 2), round(czm - rz * wq / 2, 2), round(cxm + rx * wq / 2, 2), round(czm + rz * wq / 2, 2), round(yq - hq / 2, 2), round(yq + hq / 2, 2), f, g['nr']])
        elif name:                                                   # Sonderbau: Schild 0,7 m hoch über der Tür, Unterkante 3 m über dem Fußboden
            wq = min(8.0, L - 1.0); hq = wq / 12.8; o = .07; sm = min(max(s0, wq / 2 + .5), L - wq / 2 - .5); cxm, czm = A_[0] + ex * sm + nx * o, A_[1] + ez * sm + nz * o; rx, rz = nz, -nx
            y1 = h['z'] + min(3.0, h['h'] - hq - .4)
            _sch.append([_ni(name, 1), round(cxm - rx * wq / 2, 2), round(czm - rz * wq / 2, 2), round(cxm + rx * wq / 2, 2), round(czm + rz * wq / 2, 2), round(y1, 2), round(y1 + hq, 2), f, g['nr']])
    LAEDEN = dict(bilder=_lb, fronten=_fr, namen=_namen, schilder=_sch)
    PRUEF.update(laeden=dict(laeden=sum(1 for g in B['gebaeude'] if g.get('laden')), fronten=len(_fr), schilder=len(_sch), namen=len(_namen), ohne_tuer=_ohne))
    print('Ladenfronten: %d Fronten (%d Bilder), %d Schilder, %d Namen, ohne Tür: %s' % (len(_fr), len(_lb), len(_sch), len(_namen), _ohne))
    # Sprungpunkte (Regel 22:10): je Bild ein Laden, dazu ein Sonderbau-Schild
    _gez = set()
    for g in sorted(B['gebaeude'], key=lambda g: (not (_nr_typ.get(g['nr']) or (0, ''))[1], g['nr'])):
        tn = _nr_typ.get(g['nr'])
        if not tn or not g.get('eingang'): continue
        k = tn[0] or 'schild'
        if k in _gez: continue
        _gez.add(k); e_ = g['eingang']
        _blickpunkt('Test: Laden %s (%s)' % (k[2:] if k != 'schild' else 'Schild Sonderbau', tn[1] or 'ohne Namen'), e_['x'], e_['y'], (e_.get('ax') or 0) * 5, (e_.get('ay') or 0) * 5, (1, 2, 3, 8, 14))
_i = min(6, len(WEG) - 1); ORTE[0]['blick'] =round(math.atan2(WEG[_i][0] - WEG[0][0], -(WEG[_i][1] - WEG[0][1])), 3); START = [ORTE[0]['x'], ORTE[0]['z'], ORTE[0]['blick']]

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
# Eigene Autos (Fahren): eins am Bahnhof auf der Fahrbahn, eins auf dem Stellplatz am Kesselhaus. Maße eines Kleinwagens der Zeit.
_ax, _ay = bx + 2.2, by + 1.2; _i = min(8, len(WEG) - 1)                 # steht auf dem Vorplatz neben dem Start, nicht auf einer Fahrspur
_st = B['werk']['stellplatz']['f']; _sx = sum(q[0] for q in _st) / 4; _sy = sum(q[1] for q in _st) / 4
AUTOS = [[round(_ax * M, 1), round(_ay * M, 1), round(math.atan2(WEG[_i][0] - WEG[0][0], -(WEG[_i][1] - WEG[0][1])), 2), 3.6, 1.5, 1.44, 'Kleinwagen'], [round(_sx * M - 2, 1), round(_sy * M, 1), 3.14, 4.5, 1.7, 1.42, 'Limousine']]
VERKEHR = {}
if os.environ.get('KIT') or os.environ.get('VERKEHR'):
    VERKEHR = dict(verkehr=dict(netz=json.load(open(os.path.join(ORDNER, 'spurnetz.json'))), beleg=json.load(open(os.path.join(ORDNER, 'belegung.json'))), fz=json.load(open('daten/fahrzeuge.json'))))
# Welt-Kit (13.11.): wenige gezeichnete Flächen, überall wiederverwendet. Je Bauart: Bild, Abtönung. Bilder: art/welt/kit (fal, Links in urls.json).
_FAS = dict(altbau='f_altbau', besetzt='f_altbau', hinterhaus='f_altbau', kern='f_kern', mitte='f_mitte', einfach='f_einfach', bude='f_einfach', imbiss='f_einfach', platte='f_platte',
            halle='f_halle', schuppen='f_halle', fischhalle='f_halle', werft='f_halle', bootsschuppen='f_halle', zollschuppen='f_halle', supermarkt='f_halle', kaufhalle='f_halle', tankstelle='f_halle', tankdach='w_beton',
            kesselhaus='w_beton', damm='b_wiese', bunker='w_beton', kran='w_beton', tank='w_beton', bruecke='w_beton', bahnbruecke='w_beton', hochbahn='w_beton', stuetze='w_beton',
            mauer='w_beton', pfeiler='w_beton', gelaender='w_beton', stuetzmauer='w_beton', bahnsteig='w_beton', stationsdach='w_beton', wartehaus='w_beton', telefon='w_beton')
_TON = dict(hinterhaus=[.86, .84, .82], besetzt=[.9, .86, .8], schuppen=[.8, .74, .7], bude=[.95, .9, .78], imbiss=[1.0, .92, .76], kesselhaus=[1.12, 1.1, 1.06], damm=[.9, .94, .84], bahnbruecke=[.74, .7, .68], hochbahn=[.76, .73, .7], kran=[.8, .86, .9],
            mauer=[.92, .8, .72], pfeiler=[.84, .72, .64], bahnsteig=[.9, .88, .84], stationsdach=[.62, .66, .64], wartehaus=[.7, .78, .8], telefon=[1.15, 1.02, .5], gelaender=[.45, .47, .5], stuetzmauer=[.95, .93, .9])
KITD = {}
if os.environ.get('KIT'):
    KITD = dict(kit={f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open('art/welt/kit/' + f, 'rb').read()).decode() for f in sorted(os.listdir('art/welt/kit')) if f.endswith('.webp')},
                fas=[[_FAS.get(a, 'f_mitte'), _TON.get(a, [1, 1, 1])] for a in ARTEN])
sch = B['werk']['schornstein']; _tu = B['werk'].get('turm')
TUERME = [[round(sch['x'] * M, 2), round(sch['y'] * M, 2), sch['h_m'], 1.5, 1.0, [176, 110, 92]]] + ([[round(_tu['x'] * M, 2), round(_tu['y'] * M, 2), _tu['h_m'], _tu['r_m'], _tu['r_m'], [168, 166, 158]]] if _tu else [])
# Sprungpunkte für Sonderbauten und Stationen (Lieferung 2, Punkt 2.5): auf dem nächsten Gehweg, Blick zum Ziel
for _n, _x, _z in [(sb['n'] + (' ' + sb['marke'] if sb.get('marke') else ''), *_mitte(sb['bau'])) for sb in B.get('sonderbauten', [])] + [('Hochbahn ' + st['n'], st['x'], st['z']) for st in STATIONEN]:
    gx, gy = naechster_gehweg(_x / M, _z / M); ORTE.append(dict(n=_n, x=round(gx * M, 1), z=round(gy * M, 1), blick=round(math.atan2(_x - gx * M, -(_z - gy * M)), 3), fest=1))
# Entwickler-Menü in Gruppen (Wunsch 13.11., 23:57: „pack bitte alles in Kategorien und pack die neuen Tests, die ich durchführen soll, immer in eine einzelne Kategorie ganz oben“).
# NEU_TESTS wird bei jeder Lieferung neu gesetzt: die Sprungpunkte, die der Projektinhaber jetzt ansehen soll (Namensanfang genügt). Sie stehen nur in „Neu zum Testen“.
NEU_TESTS = ['Test: Kreuzung eben – Wallstraße / Hinterm Damm', 'Test: Kreuzung eben – Feldstraße / Wallstraße']   # nach dem Rückbau der Ebenen (14.11., 10:17)
if ERDBAU:                                                                                    # Erdbau-Probe: die Stellen, die der Generator ausgesucht hat (bauwerke.json, testorte)
    for _o in BW.get('testorte', []): _blickort(_o['n'], tuple(_o['von']), tuple(_o['nach']))
    NEU_TESTS = [_o['n'] for _o in BW.get('testorte', [])]
def _gruppe(n):
    if any(n.startswith(t) for t in NEU_TESTS): return 'Neu zum Testen'
    if 'offen' in n: return 'Offene Befunde'
    if n.startswith('Test: Laden'): return 'Läden'
    if n.startswith(('Bahnhofsvorplatz', 'Tor am', 'Viertel ')): return 'Start und Viertel'
    if n.startswith(('Hochbahn ', 'Test: unter der Hochbahn', 'Test: Durchfahrt')): return 'Hochbahn und Durchfahrten'
    if any(w in n for w in ('Brücke', 'brücke', 'Wasser', 'Ufer', 'Kanal')): return 'Brücken und Wasser'
    if any(w in n for w in ('platz', 'Platz', 'Hang')): return 'Plätze und Hang'
    if n.startswith('Test: '): return 'Gebäude'
    return 'Sonderbauten'
for _o in ORTE: _o['k'] = _gruppe(_o['n'])
# Höhe als Bild: 16 bit (Dezimeter + 1000) in Rot und Grün – 99 KB statt 1,5 MB als Zahlenliste
_v = np.round(Z * 100).astype(np.int32) + 10000; assert _v.min() >= 0 and _v.max() < 65536   # Zentimeter + 10.000 (bis 555 m)
_gb = io.BytesIO(); Image.fromarray(np.dstack([(_v >> 8).astype(np.uint8), (_v & 255).astype(np.uint8), BRUCH])).save(_gb, 'PNG', optimize=True)
GEL_BILD = dict(w=GW, h=GH, r=GR, off=10000, q=100, png='data:image/png;base64,' + base64.b64encode(_gb.getvalue()).decode())
D = dict(feld=M, w=W, h=H, t=B['t'], gel=GEL_BILD, haus=HAUS, arten=ARTEN, daecher=DAECHER,
         viertel=dict(xs=V['xs'], ys=V['ys'], c=VC.tolist(), n=VN), orte=ORTE, start=START, wege=[WEG, WEG2], bruecken=BRUECKEN, spiegel=SPIEGEL_RUNS,
         schornstein=[round(sch['x'] * M, 2), round(sch['y'] * M, 2), sch['h_m']], tuerme=TUERME, boden=BODEN, mark=MARK, namen=NAMEN, **KITD, **({'laeden': LAEDEN, 'lfront': LFRONT} if LAEDEN else {}), autos=AUTOS, **VERKEHR, **({'karo': {k: 'data:image/webp;base64,' + base64.b64encode(open('art/probe/karo/platte_%s.webp' % k, 'rb').read()).decode() for k in 'ab'}} if os.environ.get('KARO') else {}), tex=TEX, rig=RIG, oben=OBEN, ego=EGO,
         info=dict(karte=KARTE_NAME, stand='Rohbau 1a + 1b, Welt liest die Karte (Lieferung 1)', haeuser=len(HAUS), meter=[W * M, H * M], pruef=PRUEF))
html = open('tools/welt_motor.html').read().replace('__VERKEHRKERN__', open('src/v2/verkehr2.js').read() if D.get('verkehr') else '').replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
html = html.replace('__MB__', '%.1f' % (len(html.encode()) / 1e6))
AUS = os.environ.get('AUS') or ('dist/der-block-karoprobe.html' if os.environ.get('KARO') else 'dist/der-block-welt.html' if os.environ.get('KIT') else 'dist/der-block-rohbau.html')
os.makedirs('dist', exist_ok=True); open(AUS, 'w').write(html)
os.makedirs('art/welt', exist_ok=True); json.dump(dict(pruef=PRUEF, orte=ORTE, weg_punkte=[len(WEG), len(WEG2)]), open('art/welt/rohbau-info.json', 'w'), indent=1, ensure_ascii=False)
print(AUS, round(len(html.encode()) / 1e6, 2), 'MB'); print(json.dumps(PRUEF, ensure_ascii=False)); print([o['n'] for o in ORTE])
