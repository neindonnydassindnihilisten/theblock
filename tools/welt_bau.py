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
    'netz': 'Knoten, Kanten (Brücken, Höhen), Übergänge', 'vec': 'Straßenlinien, Markt, Bolzplatz, Wege, Park', 'viertel': 'Viertel', 'werk': 'Kesselhaus, Schornstein, Turm, Stellplatz, Beete',
    'orte': 'Sprungpunkte und Wege der Tests', 'parkplaetze': 'Parkplätze (Boden und Markierung)', 'sonderbauten': 'Höfe der Sonderbauten (Parkplätze)'}
FELDER_NICHT = {
    'blockrand': 'Kennzahl des Generators (Anteil geschlossener Blockrand), keine Welt',
    'gen': 'Name des Generators', 'own': 'leer (altes Format: Besitzer der Blöcke)', 'stree': 'leer (altes Format: Straßenbäume)', 'rail': 'leer (altes Format)',
    'ht': 'altes Feld-Format (Hausgeschosse je Feld); die Welt nimmt die Häuser als Vielecke', 'st': 'altes Feld-Format (Hausstil je Feld)', 'pm': 'altes Feld-Format (Häuser je Feld)',
    'sp': 'altes Feld-Format (Markierung besonderer Felder für das alte Spiel)', 'lanes': 'altes Spurformat; der Verkehr nimmt das Spurnetz (spurnetz.json)', 'spawn': 'Startpunkt des alten Spiels; die Welt startet am Bahnhof',
    'kacheln': 'Kachel-Aufbau kommt mit dem Fundament des Motors (systeme.md, Schritt B)', 'welt': 'Anschlüsse an andere Stadtteile – erst mit dem zweiten Stadtteil',
    'obj': 'Haltestellen, Telefone, Laden-Marker – Lieferung 2 (Körper und Namen)', 'orte2': 'Orte mit Art – Lieferung 2 (Namen)', 'ecken': 'Namen der Ecken – Lieferung 2 (Namen)',
    'grundstuecke': 'Grundstücke und Bauplätze – Bausystem (später)', 'hafen': 'Anlagen und Lagerplätze des Hafens – beim Einkleiden des Hafens', 'wasser': 'Namen der Gewässer – Lieferung 2 (Namen); das Wasser selbst steht in t'}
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

# ---------- Höhe: Raster alle 4 Felder, Punkt (i, j) liegt in der Mitte seiner 4 × 4 Felder (geprüft gegen Knoten- und Haushöhen) ----------
GEL = B['gelaende']; GW, GH, GR = GEL['w'], GEL['h'], GEL['raster']; Z = np.array(GEL['z'], np.float32).reshape(GH, GW) / 10.0
def hoehe(x, z):
    """Höhe in Metern an der Stelle (x, z) in Metern – dieselbe Rechnung wie im Motor (zwei Dreiecke je Rasterfeld)."""
    u = min(max((x / M - GR / 2) / GR, 0), GW - 1.000001); v = min(max((z / M - GR / 2) / GR, 0), GH - 1.000001)
    i, j = int(u), int(v); a, b = u - i, v - j; h00, h10, h01, h11 = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]
    return float(h00 + a * (h10 - h00) + b * (h11 - h10) if a >= b else h00 + b * (h01 - h00) + a * (h11 - h01))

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
HAUS = []; sockel = []; tief = []
for h in B['haus']:
    g = G[h['nr']]; P = [[round(p[0] * M, 2), round(p[1] * M, 2)] for p in h['p']]
    gel = [hoehe(p[0], p[1]) for p in P]; z = float(h['z']); unten = min(min(gel), z) - 0.4      # Sockel: Wand reicht bis unter den tiefsten Geländepunkt
    sockel.append(z - min(gel)); tief.append(max(gel) - z)
    e = dict(p=P, z=round(z, 2), h=round(float(g['hoehe_m']), 2), u=round(unten, 2), s=int(g['stock']), a=ARTEN.index(h['art']), d=DAECHER.index(h.get('d') or 'flach'), nr=h['nr'])
    e.update(dachform(h, g, P)); HAUS.append(e)
sockel, tief = np.array(sockel), np.array(tief)
PRUEF = dict(haeuser=len(HAUS), sockel_median=round(float(np.median(sockel)), 2), sockel_max=round(float(sockel.max()), 2), sockel_ueber_3m=int((sockel > 3.0).sum()),
             boden_ueber_fussboden_max=round(float(tief.max()), 2), boden_ueber_fussboden_ueber_1m=int((tief > 1.0).sum()))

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
    ym = (cen[k][1] + cen[k + 1][1]) / 2; gr = [hoehe(x, ym) for x in np.linspace(xa * M, xb * M, 15) if int(T[int(ym / M), int(x / M)]) in (1, 2)]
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
        koerper([(x - .55, z - .55), (x + .55, z - .55), (x + .55, z + .55), (x - .55, z + .55)], float(zb[k]) - 1.2, hoehe(x, z) - 0.4, 'stuetze', 'flach', 1); stuetzen += 1
# Straßenbrücken: die fünf Kanten mit Ebene „bruecke“ tragen ihren eigenen Höhenverlauf; wo er über dem Gelände liegt, entsteht die Platte
KN = {k['id']: k for k in B['netz']['knoten']}; BRUECKEN = []
for k in B['netz']['kanten']:
    if k.get('ebene') != 'bruecke': continue
    e = B['vec']['edges'][k['id']]; P = [(q[0] * M, q[1] * M) for q in e['p']]; ds = strecke(P); L = sum(ds); zs = k['z']; pts = []; s = 0.0
    n = max(2, int(L / 3.0) + 1)
    for j in range(n):
        s = L * j / (n - 1); acc = 0.0
        for i in range(1, len(P)):
            if acc + ds[i] >= s - 1e-6 or i == len(P) - 1:
                f = min(max((s - acc) / (ds[i] or 1), 0), 1); x = P[i - 1][0] + f * (P[i][0] - P[i - 1][0]); z = P[i - 1][1] + f * (P[i][1] - P[i - 1][1]); break
            acc += ds[i]
        u = s / L * (len(zs) - 1); i0 = min(int(u), len(zs) - 2); y = zs[i0] + (u - i0) * (zs[i0 + 1] - zs[i0]); pts.append((x, z, float(y)))
    bw = (e['w'] + 2 * e['sw']) / 2; hochm = np.array([p[2] - hoehe(p[0], p[1]) > 0.3 for p in pts]); hochm = ndi.binary_dilation(hochm, iterations=1)
    for j in range(len(pts) - 1):
        if not (hochm[j] and hochm[j + 1]): continue
        (x0, z0, y0), (x1, z1, y1) = pts[j], pts[j + 1]; dx, dz = x1 - x0, z1 - z0; l = math.hypot(dx, dz) or 1; nx, nz = -dz / l * bw, dx / l * bw
        koerper([(x0 - nx, z0 - nz), (x1 - nx, z1 - nz), (x1 + nx, z1 + nz), (x0 + nx, z0 + nz)], (y0 + y1) / 2, (y0 + y1) / 2 - 0.9, 'bruecke', 'fahrbahn', 0)
        # Steigung (13.11., 13:21, „Brücken mit Steigung sind treppenförmig“): das Stück wird im Motor geschert – Höhe y0 am Anfang, y1 am Ende, wie deck()
        if abs(y1 - y0) > 0.005: HAUS[-1]['sh'] = [round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), round(y1 - y0, 3)]
    BRUECKEN.append(dict(n=k['n'], hw=round(bw, 2), p=[[round(x, 2), round(z, 2), round(y, 2)] for x, z, y in pts], hoch=int(hochm.sum()), _hm=[p[2] - hoehe(p[0], p[1]) > 0.3 for p in pts], _id=k['id']))   # _hm ohne Aufweitung: nur wo die Platte wirklich über dem Gelände liegt
BR_HOCH = {}
for b in BRUECKEN:
    BR_HOCH[b['_id']] = [(q[0] / M, q[1] / M, bool(h)) for q, h in zip(b['p'], b.pop('_hm'))]; b.pop('_id')
PRUEF.update(durchfahrten=DURCH, hochbahn=dict(stuetzen=stuetzen, weggelassen=ohne, licht_min_m=round(float(hoch_licht), 1), breite_m=round(hw * 2, 1)), bruecken=[dict(n=b['n'], laenge_m=b['hoch'] * 3) for b in BRUECKEN])

# ---------- Bodenkarte und Markierungen aus den Linien der Karte (Lieferung 1, Punkte 1.1–1.4) ----------
import welt_boden as WB
_rgb, _a2, BODEN_ST, _r, _g = WB.bauen(B, BR_HOCH)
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
    ORTE.append(dict(n='Test: auf Brücke ' + b['n'] + (' (West)' if b['n'] == 'Kaistraße' and P[0][0] < 1000 else ' (Ost)' if b['n'] == 'Kaistraße' else ''), x=P[m][0], z=P[m][1], blick=round(math.atan2(P[m + 1][0] - P[m - 1][0], -(P[m + 1][1] - P[m - 1][1])), 3)))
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
_i = min(6, len(WEG) - 1); ORTE[0]['blick'] = round(math.atan2(WEG[_i][0] - WEG[0][0], -(WEG[_i][1] - WEG[0][1])), 3); START = [ORTE[0]['x'], ORTE[0]['z'], ORTE[0]['blick']]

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
            kesselhaus='w_beton', damm='b_wiese', bunker='w_beton', kran='w_beton', tank='w_beton', bruecke='w_beton', bahnbruecke='w_beton', hochbahn='w_beton', stuetze='w_beton')
_TON = dict(hinterhaus=[.86, .84, .82], besetzt=[.9, .86, .8], schuppen=[.8, .74, .7], bude=[.95, .9, .78], imbiss=[1.0, .92, .76], kesselhaus=[1.12, 1.1, 1.06], damm=[.9, .94, .84], bahnbruecke=[.74, .7, .68], hochbahn=[.76, .73, .7], kran=[.8, .86, .9])
KITD = {}
if os.environ.get('KIT'):
    KITD = dict(kit={f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open('art/welt/kit/' + f, 'rb').read()).decode() for f in sorted(os.listdir('art/welt/kit')) if f.endswith('.webp')},
                fas=[[_FAS.get(a, 'f_mitte'), _TON.get(a, [1, 1, 1])] for a in ARTEN])
sch = B['werk']['schornstein']; _tu = B['werk'].get('turm')
TUERME = [[round(sch['x'] * M, 2), round(sch['y'] * M, 2), sch['h_m'], 1.5, 1.0, [176, 110, 92]]] + ([[round(_tu['x'] * M, 2), round(_tu['y'] * M, 2), _tu['h_m'], _tu['r_m'], _tu['r_m'], [168, 166, 158]]] if _tu else [])
D = dict(feld=M, w=W, h=H, t=B['t'], gel=dict(w=GW, h=GH, r=GR, z=[int(v) for v in GEL['z']]), haus=HAUS, arten=ARTEN, daecher=DAECHER,
         viertel=dict(xs=V['xs'], ys=V['ys'], c=VC.tolist(), n=VN), orte=ORTE, start=START, wege=[WEG, WEG2], bruecken=BRUECKEN,
         schornstein=[round(sch['x'] * M, 2), round(sch['y'] * M, 2), sch['h_m']], tuerme=TUERME, boden=BODEN, mark=MARK, **KITD, autos=AUTOS, **VERKEHR, **({'karo': {k: 'data:image/webp;base64,' + base64.b64encode(open('art/probe/karo/platte_%s.webp' % k, 'rb').read()).decode() for k in 'ab'}} if os.environ.get('KARO') else {}), tex=TEX, rig=RIG, oben=OBEN, ego=EGO,
         info=dict(karte=KARTE_NAME, stand='Rohbau 1a + 1b, Welt liest die Karte (Lieferung 1)', haeuser=len(HAUS), meter=[W * M, H * M], pruef=PRUEF))
html = open('tools/welt_motor.html').read().replace('__VERKEHRKERN__', open('src/v2/verkehr2.js').read() if D.get('verkehr') else '').replace('__DATEN__', json.dumps(D, ensure_ascii=False, separators=(',', ':')))
html = html.replace('__MB__', '%.1f' % (len(html.encode()) / 1e6))
AUS = 'dist/der-block-karoprobe.html' if os.environ.get('KARO') else 'dist/der-block-welt.html' if os.environ.get('KIT') else 'dist/der-block-rohbau.html'
os.makedirs('dist', exist_ok=True); open(AUS, 'w').write(html)
os.makedirs('art/welt', exist_ok=True); json.dump(dict(pruef=PRUEF, orte=ORTE, weg_punkte=[len(WEG), len(WEG2)]), open('art/welt/rohbau-info.json', 'w'), indent=1, ensure_ascii=False)
print(AUS, round(len(html.encode()) / 1e6, 2), 'MB'); print(json.dumps(PRUEF, ensure_ascii=False)); print([o['n'] for o in ORTE])
