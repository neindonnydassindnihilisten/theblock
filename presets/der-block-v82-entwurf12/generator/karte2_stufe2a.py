#!/usr/bin/env python3
# KARTE 2, STUFE 2a: das volle Straßennetz – Plan und Kennzahlen.
# Vorher: python3 tools/karte2_stufe1.py   und   NUR_NETZ=art/karte2 python3 tools/stadtgen.py derblock2
# Schreibt art/karte2/stufe2a-netz.png und stufe2a.json.
import sys, os, json, math, pickle, importlib, collections
import numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gelaende as G
NAME = sys.argv[1] if len(sys.argv) > 1 else 'derblock2'
C = importlib.import_module('stadt_' + NAME).CFG
W, H, FM = C['w'], C['h'], C['massstab']; GC = C['gelaende']; ZIEL = 'art/karte2'
D = pickle.load(open(ZIEL + '/netz.pkl', 'rb')); E = D['E']; NODES = D['NODES']; wm = D['wasser']; gruen = D['gruen']; fid = D['fid']; FL = D['FL']
h = np.load(ZIEL + '/hoehe.npy'); hyp = math.hypot
RANG = dict(schnell=4, haupt=3, sammel=2, wohn=1, gasse=0)


def hz(q): return float(h[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))])


def font(n, fett=False):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if fett else '')
    return ImageFont.truetype(f, n) if os.path.exists(f) else ImageFont.load_default()


# ---- Kennzahlen
lang = collections.Counter(); steil = []; grad = collections.Counter()
for e in E:
    P = G.dicht(e['p'], 1.0); L = sum(hyp(b[0] - a[0], b[1] - a[1]) for a, b in zip(P, P[1:])) * FM; lang[e['kl']] += L
    grad[e['a']] += 1; grad[e['b']] += 1
    z = np.array([hz(q) for q in P]); e['P'] = P; e['z'] = z
    if e['lokal'] and len(P) > 5:
        s = np.array([abs(z[min(len(P) - 1, k + 2)] - z[max(0, k - 2)]) / (FM * (min(len(P) - 1, k + 2) - max(0, k - 2))) * 100 for k in range(len(P))]); e['s'] = s
        if s.max() > GC['steigung'][e['kl']]: steil.append(dict(x=round(P[int(s.argmax())][0]), y=round(P[int(s.argmax())][1]), pct=round(float(s.max()), 1), klasse=e['kl'], laenge_m=round(float((s > GC['steigung'][e['kl']]).sum() * FM))))
gesamt = sum(lang.values())
land = ~wm; bauland = land & ~gruen & (fid >= 0)
flaeche_km2 = bauland.sum() * FM * FM / 1e6
# Blöcke: Land zwischen den Straßen
SS = 2; strasse = np.zeros((H * SS, W * SS), np.uint8)
for e in E: cv2.polylines(strasse, [np.round(np.array(e['p']) * SS).astype(np.int32)], False, 1, max(1, int(round((e['w'] + 2 * e['sw']) * SS))))
frei = (strasse[::SS, ::SS] == 0) & bauland
lab, n = ndimage.label(frei); gr = np.bincount(lab.ravel())[1:] * FM * FM
obj = ndimage.find_objects(lab); bl = []
for i, sl in enumerate(obj):
    if gr[i] < 600: continue
    hh, ww = (sl[0].stop - sl[0].start) * FM, (sl[1].stop - sl[1].start) * FM
    bl.append(dict(m2=float(gr[i]), kurz=min(hh, ww), lang=max(hh, ww), fl=int(np.bincount(fid[sl][lab[sl] == i + 1].clip(0)).argmax())))
je_fl = collections.defaultdict(list)
for b in bl: je_fl[FL[b['fl']]['n']].append(b)
kz = dict(strassen_km=round(gesamt / 1000, 1), je_klasse_km={k: round(v / 1000, 1) for k, v in lang.items()}, knoten=len(grad), kanten=len(E),
          knoten_nach_armen={str(k): v for k, v in sorted(collections.Counter(grad.values()).items())}, bauland_km2=round(flaeche_km2, 2),
          dichte_km_je_km2=round(gesamt / 1000 / flaeche_km2, 1), bloecke=len(bl), block_median_m2=round(float(np.median([b['m2'] for b in bl]))),
          block_kurze_seite_median_m=round(float(np.median([b['kurz'] for b in bl]))), block_lange_seite_median_m=round(float(np.median([b['lang'] for b in bl]))),
          zu_steil=len(steil), verworfen=D['verworfen'],
          je_flaeche={k: dict(bloecke=len(v), kurz_m=round(float(np.median([b['kurz'] for b in v]))), lang_m=round(float(np.median([b['lang'] for b in v])))) for k, v in sorted(je_fl.items())})
lose = sum(1 for k, v in grad.items() if v == 1 and 6 < NODES[k][0] < W - 6 and 6 < NODES[k][1] < H - 6 and D['NINFO'].get(k, {}).get('art') != 'wende' and any((e['a'] == k or e['b'] == k) and e['lokal'] for e in E))      # Enden der Gerüststraßen werden Wendestellen
PR = [dict(nr='S1', regel='keine losen Enden (jede Straße endet an Straße, Wendestelle oder Ausfahrt)', wert='%d lose Enden' % lose, ok=lose == 0),
      dict(nr='S4', regel='höchstens vier Arme je Knoten', wert='größte Zahl %d' % max(grad.values()), ok=max(grad.values()) <= 4),
      dict(nr='S20', regel='Nebenstraßen: steiler als ihre Klasse nur als Steilstück (höchstens 22 %, höchstens 60 m)',
           wert='%d Steilstücke, steilstes %.1f %%, längstes %d m' % (len(steil), max([x['pct'] for x in steil] or [0]), max([x['laenge_m'] for x in steil] or [0])),
           ok=all(x['pct'] <= GC['steigung']['steil'] + .5 and x['laenge_m'] <= 60 for x in steil))]
json.dump(dict(stadt=C['name'], stufe='2a', felder=[W, H], massstab_m=FM, kennzahlen=kz, zu_steil=steil, pruefung=PR), open(ZIEL + '/stufe2a.json', 'w'), indent=1, ensure_ascii=False)
for r_ in PR: print('%-4s %-4s %s: %s' % (r_['nr'], 'ok' if r_['ok'] else 'FEHL', r_['regel'], r_['wert']))

# ---- Bild
S = 2
gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), 1.2)); nn = np.dstack([-gx / FM * 2.2, -gy / FM * 2.2, np.ones_like(h)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
Lv = np.array([-.5, -.6, .62]); Lv /= np.linalg.norm(Lv); sch = np.clip((nn @ Lv - .62) * 2.2 + 1, .5, 1.3)
img = np.full((H, W, 3), (238, 232, 216), np.float32) * (sch[..., None] * .35 + .65)
img[gruen & land] = img[gruen & land] * .0 + np.array((196, 216, 178)) * (sch[gruen & land][:, None] * .35 + .65)
img[wm] = (150, 186, 214)
im = Image.fromarray(cv2.resize(np.clip(img, 0, 255).astype(np.uint8), (W * S, H * S), interpolation=cv2.INTER_LINEAR)); d = ImageDraw.Draw(im)
ww = C['werk']; d.polygon([(x * S, y * S) for x, y in ww['f']], fill=(190, 214, 180), outline=(60, 130, 70))
dm = G.dicht(G.spline(C['damm']['p'], 6), 1.0); d.line([(q[0] * S, q[1] * S) for q in dm], fill=(70, 60, 60), width=7)
for k in range(0, len(dm), 4): d.line([dm[k][0] * S, dm[k][1] * S - 6, dm[k][0] * S, dm[k][1] * S + 6], fill=(255, 255, 255), width=1)
KF = dict(schnell=((50, 50, 60), 9), haupt=((35, 35, 35), 7), sammel=((80, 80, 80), 5), wohn=((120, 120, 120), 3), gasse=((150, 120, 90), 2))
for e in sorted(E, key=lambda e: RANG[e['kl']]):
    col, wd = KF[e['kl']]; d.line([(q[0] * S, q[1] * S) for q in e['P']], fill=(255, 255, 255), width=wd + 3)
for e in sorted(E, key=lambda e: RANG[e['kl']]):
    col, wd = KF[e['kl']]; P = e['P']
    if 's' in e:
        lim = GC['steigung'][e['kl']]
        for k in range(len(P) - 1):
            c = (210, 30, 30) if e['s'][k] > GC['steigung']['steil'] else (225, 130, 20) if e['s'][k] > lim else col
            d.line([P[k][0] * S, P[k][1] * S, P[k + 1][0] * S, P[k + 1][1] * S], fill=c, width=wd)
    else: d.line([(q[0] * S, q[1] * S) for q in P], fill=col, width=wd)
bn = G.dicht(G.spline(C['bahn']['p'], 6), 1.0); d.line([(q[0] * S, q[1] * S) for q in bn if 0 <= q[0] < W], fill=(200, 60, 40), width=3)
for b in C['bahn']['bhf']: d.rectangle([b['x'] * S - 6, b['y'] * S - 6, b['x'] * S + 6, b['y'] * S + 6], fill=(255, 255, 255), outline=(200, 60, 40), width=3)
for k, q in enumerate(NODES):
    if grad.get(k) == 1 and 6 < q[0] < W - 6 and 6 < q[1] < H - 6: d.ellipse([q[0] * S - 5, q[1] * S - 5, q[0] * S + 5, q[1] * S + 5], outline=(40, 90, 200), width=2)
for nm, x, y in C.get('beschriftung', []): d.text((x * S, y * S), nm.upper(), fill=(110, 100, 150), font=font(16, True))
d.text((ww['f'][0][0] * S + 6, ww['f'][0][1] * S + 4), 'HÖRMA UND SÖHNE', fill=(40, 100, 50), font=font(13, True))
d.rectangle([0, 0, W * S, 46], fill=(250, 248, 240)); d.text((12, 6), 'DER BLOCK · Karte 2 · Stufe 2a · Straßennetz', fill=(20, 20, 20), font=font(22, True))
d.text((12, 30), '%.0f km Straßen · %d Kreuzungen und Einmündungen · %d Blöcke, im Mittel %d × %d m · %.1f km Straße je km² Bauland' % (
    kz['strassen_km'], sum(v for k, v in collections.Counter(grad.values()).items() if k >= 3), kz['bloecke'], kz['block_kurze_seite_median_m'], kz['block_lange_seite_median_m'], kz['dichte_km_je_km2']), fill=(70, 70, 70), font=font(12))
lx, ly = 14, H * S - 170; d.rectangle([lx - 6, ly - 8, lx + 330, ly + 156], fill=(250, 248, 240), outline=(120, 120, 120))
leg = [((50, 50, 60), 'Schnellstraße'), ((35, 35, 35), 'Hauptstraße'), ((80, 80, 80), 'Sammelstraße'), ((120, 120, 120), 'Wohnstraße'), ((150, 120, 90), 'Gasse'),
       ((225, 130, 20), 'Steilstück (bis 22 %)'), ((210, 30, 30), 'über 22 %: Fehler'), ((200, 60, 40), 'Hochbahn')]
for i, (c, t) in enumerate(leg): d.line([lx, ly + 8 + i * 18, lx + 30, ly + 8 + i * 18], fill=c, width=5); d.text((lx + 38, ly + i * 18), t, fill=(0, 0, 0), font=font(12))
x0, y0 = W * S - 250, H * S - 30; d.rectangle([x0 - 10, y0 - 22, x0 + 232, y0 + 18], fill=(250, 248, 240)); L5 = 500 / FM * S
d.line([x0, y0, x0 + L5, y0], fill=(0, 0, 0), width=3); d.text((x0, y0 - 18), '500 m', fill=(0, 0, 0), font=font(12)); d.text((x0 + L5 + 8, y0 - 12), 'N ↑', fill=(0, 0, 0), font=font(14, True))
im.save(ZIEL + '/stufe2a-netz.png')
print(json.dumps(kz, indent=1, ensure_ascii=False))
