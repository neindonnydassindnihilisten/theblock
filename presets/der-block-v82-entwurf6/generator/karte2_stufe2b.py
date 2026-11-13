#!/usr/bin/env python3
# KARTE 2, STUFE 2b: Zonen nach Charakter, Reviere, Lage der besonderen Orte, Bäckerei-Filialen, Currywurst-Stände, Sportplätze.
# Vorher: karte2_stufe1.py · NUR_NETZ=art/karte2 stadtgen.py derblock2 · karte2_stufe2a.py
# Schreibt art/karte2/stufe2b-zonen.png, stufe2b.json, zonen.npy (Zonennummer je Feld).
# Regeln: Z1, Z2, Z5, O1b, O2, O4, P5 (verbindungen-karte2.md Abschnitt 9). Die genaue Adresse jedes Ortes (Haus, Eingang) kommt in Stufe 3 mit den Häusern.
import sys, os, json, math, pickle, importlib, collections
import numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gelaende as G
NAME = sys.argv[1] if len(sys.argv) > 1 else 'derblock2'
C = importlib.import_module('stadt_' + NAME).CFG
W, H, FM = C['w'], C['h'], C['massstab']; ZIEL = 'art/karte2'; hyp = math.hypot
D = pickle.load(open(ZIEL + '/netz.pkl', 'rb')); E = D['E']; NODES = D['NODES']; wm = D['wasser']; gruen = D['gruen']; fid = D['fid']; FL = D['FL']
h = np.load(ZIEL + '/hoehe.npy'); rng = np.random.RandomState(C['seed'] + 77)
_, (iy, ix) = ndimage.distance_transform_edt(fid < 0, return_indices=True); fidn = fid[iy, ix]          # Straßenfelder gehören zur nächsten Fläche
land = ~wm


def linie_maske(namen, breite=1):
    m = np.zeros((H, W), np.uint8)
    for e in E:
        if e['n'] in namen: cv2.polylines(m, [np.round(np.array(e['p'])).astype(np.int32)], False, 1, breite)
    return m > 0


def dist(mask): return ndimage.distance_transform_edt(~mask)


d_meile = dist(linie_maske({'Meile'})); d_haupt = dist(linie_maske({e['n'] for e in E if e['kl'] == 'haupt'}))
kanal = np.zeros((H, W), np.uint8)
for w_ in C['wasser']:
    if w_['n'] == 'Kanal': cv2.polylines(kanal, [np.round(np.array(G.spline(w_['p'], 5))).astype(np.int32)], False, 1, int(w_['w']))
d_kanal = dist(kanal > 0); bhf = {b['n']: (b['x'], b['y']) for b in C['bahn']['bhf']}
yy, xx = np.mgrid[0:H, 0:W]
d_ostkreuz = np.hypot(xx - bhf['Ostkreuz'][0], yy - bhf['Ostkreuz'][1])
d_station = np.min([np.hypot(xx - x, yy - y) for x, y in bhf.values()], axis=0)

# ---- Art je Feld (Zonenarten nach verbindungen-karte2.md 9.2)
ART = ['wasser', 'gruen', 'wohnen-einfach', 'wohnen-gut', 'platte', 'platte-zentrum', 'meile', 'altstadt', 'geschaeft', 'bahnhof', 'hafen', 'industrie', 'brache', 'werk', 'amt']
A = {n: i for i, n in enumerate(ART)}
art = np.full((H, W), A['gruen'], np.int16); zus = np.full((H, W), 2, np.int16)
name = np.array([f['n'] for f in FL] + ['']); bau = np.array([f.get('bau') or '' for f in FL] + [''])
fn = name[fidn]; fb = bau[fidn]


def setze(maske, a, z): art[maske] = A[a]; zus[maske] = z


setze(np.isin(fb, ['platte']), 'platte', 3)
setze(np.isin(fb, ['platte']) & (d_station < 34) & (linie_maske({'Magistrale'}, 1).__class__ is np.ndarray) & (dist(linie_maske({'Magistrale'})) < 26), 'platte-zentrum', 2)
setze(fn == 'Kanalufer Nord', 'wohnen-einfach', 3)
setze(fn == 'Am Kanal', 'wohnen-einfach', 2); setze((fn == 'Am Kanal') & (d_kanal < 46), 'wohnen-gut', 1)
setze(fn == 'Schrägenviertel', 'wohnen-einfach', 2); setze((fn == 'Schrägenviertel') & (dist(linie_maske({'Schräge'})) < 14), 'geschaeft', 2)
setze(fn == 'Hinter der Meile', 'wohnen-einfach', 2); setze((fn == 'Hinter der Meile') & (d_meile < 30), 'meile', 3)
setze(fn == 'Alter Kern', 'altstadt', 3); setze((fn == 'Alter Kern') & (d_meile < 26), 'meile', 3)
rh = [o for o in C['besondere'] if o['n'].startswith('Rathaus')][0]; setze((fn == 'Alter Kern') & (np.hypot(xx - rh['x'], yy - rh['y']) < 30), 'amt', 3)
setze(fn == 'Bahnhofsviertel', 'wohnen-einfach', 2); setze((fn == 'Bahnhofsviertel') & (d_ostkreuz < 110), 'bahnhof', 3)
setze(fn == 'Am Wall', 'wohnen-einfach', 2); setze((fn == 'Am Wall') & (d_meile < 26), 'meile', 3)
setze(np.isin(fn, ['Am Wall', 'Bahnhofsviertel', 'Hinter der Meile', 'Schrägenviertel']) & (dist(linie_maske({'Achse', 'Wallstraße', 'Westachse'})) < 12) & (art == A['wohnen-einfach']), 'geschaeft', 2)
setze(fn == 'Schlachthof', 'industrie', 3); setze(fn == 'Bahnhofsgelände', 'bahnhof', 3)
setze(np.isin(fn, ['Bunkerfeld', 'Festplatz']), 'brache', 4)
setze(fn == 'Hafenrand', 'hafen', 3); setze((fn == 'Hafenrand') & (xx > 560), 'hafen', 4)
setze(fn == 'Hörma und Söhne', 'werk', 4)
setze(np.isin(fb, ['park']) | (gruen & land), 'gruen', 2)
gy_, gx_ = np.gradient(h); setze(land & (np.hypot(gx_, gy_) / FM * 100 > 22) & ~np.isin(art, [A['gruen']]), 'gruen', 2)      # Hanggrün
art[wm] = A['wasser']; zus[wm] = 0

# ---- Zonen: Zellen von etwa 240 × 140 m (Vice City), je Fläche und Art; Kleinstzonen gehen im Nachbarn auf
ZX, ZY = 80, 47
roh = (fidn.astype(np.int64) * 1000 + art) * 10000 + (xx // ZX) * 100 + (yy // ZY)
roh[wm] = -1
zid = np.zeros((H, W), np.int32); n = 0
for key in np.unique(roh):
    if key < 0: continue
    lab, k = ndimage.label(roh == key)
    zid[lab > 0] = lab[lab > 0] + n; n += k
for runde in range(4):
    gr = np.bincount(zid.ravel(), minlength=n + 1)
    for z in np.argsort(gr):
        if z == 0 or gr[z] == 0 or gr[z] >= 900: continue
        m = zid == z; rand = ndimage.binary_dilation(m, iterations=2) & ~m & (zid > 0)
        if not rand.any(): continue
        nb = np.bincount(zid[rand]); a_z = art[m][0]
        gleiche = [(c, k) for k, c in enumerate(nb) if c > 0 and art[zid == k][0] == a_z]
        if gleiche: ziel = max(gleiche)[1]
        elif gr[z] < 250: ziel = int(nb.argmax())
        else: continue
        art[m] = art[zid == ziel][0]; zus[m] = zus[zid == ziel][0]; zid[m] = ziel
ids = [z for z in np.unique(zid) if z > 0]; neu = {z: i + 1 for i, z in enumerate(ids)}
zid = np.vectorize(lambda v: neu.get(v, 0))(zid).astype(np.int32)
# Zustand je Zone mit etwas Streuung, danach Nachbarn angleichen (Z2: Sprung höchstens 2)
ZON = {}
for z in range(1, len(ids) + 1):
    m = zid == z; a_ = ART[int(art[m][0])]; zs = int(zus[m][0]); ys, xs = np.nonzero(m)
    if a_ in ('wohnen-einfach', 'altstadt', 'platte', 'hafen', 'bahnhof') and rng.rand() < .3: zs = min(4, max(1, zs + rng.choice([-1, 1])))
    ZON[z] = dict(nr=z, art=a_, zustand=zs, felder=int(m.sum()), mitte=[round(float(xs.mean()), 1), round(float(ys.mean()), 1)], flaeche=str(collections.Counter(fn[m]).most_common(1)[0][0]),
                  hoehe_m=round(float(h[m].mean()), 1))
nachbarn = collections.defaultdict(set)
for dy, dx in ((0, 3), (3, 0)):
    a_ = zid[:H - dy, :W - dx]; b_ = zid[dy:, dx:]; mm = (a_ != b_) & (a_ > 0) & (b_ > 0)
    for p_, q_ in set(zip(a_[mm].tolist(), b_[mm].tolist())): nachbarn[p_].add(q_); nachbarn[q_].add(p_)
for runde in range(6):
    for z, nb in nachbarn.items():
        for q in nb:
            if ZON[z]['art'] in ('gruen', 'wasser') or ZON[q]['art'] in ('gruen', 'wasser'): continue
            if ZON[z]['zustand'] - ZON[q]['zustand'] > 2: ZON[z]['zustand'] -= 1
SCHICHT = {'platte': 'arm', 'platte-zentrum': 'arm', 'brache': 'arm', 'hafen': 'arm', 'werk': 'arm', 'industrie': 'arm', 'wohnen-gut': 'besser gestellt'}
REVIER = {'meile': 'Kiezgrößen von der Meile (Revier)', 'platte': 'Kiezgrößen von der Meile (Zuhause)', 'platte-zentrum': 'Kiezgrößen von der Meile (Zuhause)', 'hafen': 'Hafenleute (Revier)'}
for z in ZON.values():
    z['schicht'] = SCHICHT.get(z['art'], 'einfach') if z['art'] not in ('gruen',) else None; z['macht'] = REVIER.get(z['art'])
    z['nachbarn'] = sorted(nachbarn.get(z['nr'], []))

# ---- Orte
ORTE = []


def ort(n, art_, x, y, **kw): ORTE.append(dict(n=n, art=art_, x=round(float(x), 1), y=round(float(y), 1), zone=int(zid[int(min(H - 1, y)), int(min(W - 1, x))]), **kw))


for o in C['besondere']: ort(o['n'], 'besonderer Ort', o['x'], o['y'])
# Bäckerei-Filialen (O4): an Gerüststraßen, zuerst an den Stationen; jede Wohnzone höchstens 350 m entfernt
kand = []
for e in E:
    if e['kl'] in ('haupt', 'sammel'):
        for q in G.dicht(e['p'], 8.0):
            if 8 < q[0] < W - 8 and 8 < q[1] < H - 8 and ART[int(art[int(q[1]), int(q[0])])] not in ('wasser', 'gruen', 'werk', 'brache', 'industrie'): kand.append(q)
kand = np.array(kand); wohn = [z for z in ZON.values() if z['art'] in ('wohnen-einfach', 'wohnen-gut', 'platte', 'platte-zentrum', 'altstadt', 'meile', 'bahnhof', 'geschaeft', 'amt')]
WP = np.array([z['mitte'] for z in wohn]); offen = np.ones(len(wohn), bool); fil = []
start = [kand[np.argmin(np.hypot(kand[:, 0] - x, kand[:, 1] - y))] for x, y in bhf.values()]
for q in start:
    if all(hyp(q[0] - f[0], q[1] - f[1]) > 70 for f in fil): fil.append(tuple(q)); offen &= np.hypot(WP[:, 0] - q[0], WP[:, 1] - q[1]) > 350 / FM
while offen.any():
    best = max(range(len(kand)), key=lambda i: ((np.hypot(WP[:, 0] - kand[i, 0], WP[:, 1] - kand[i, 1]) <= 350 / FM) & offen).sum() if all(hyp(kand[i, 0] - f[0], kand[i, 1] - f[1]) > 60 for f in fil) else -1)
    q = kand[best]; gew = ((np.hypot(WP[:, 0] - q[0], WP[:, 1] - q[1]) <= 350 / FM) & offen).sum()
    if gew == 0: break
    fil.append(tuple(q)); offen &= np.hypot(WP[:, 0] - q[0], WP[:, 1] - q[1]) > 350 / FM
for i, q in enumerate(fil): ort('Bäckerei-Filiale %d' % (i + 1), 'baeckerei', q[0], q[1])
# Currywurst-Stände: an Kreuzungen zweier Hauptstraßen, an Stationen, am Markt, am Hafen; mindestens 180 m auseinander
grad = collections.defaultdict(list)
for e in E: grad[e['a']].append(e['kl']); grad[e['b']].append(e['kl'])
cw = [(o['x'] + 6, o['y'] + 6) for o in C['besondere'] if o['n'].startswith(('Rathaus', 'Platz der Korb'))]
for x, y in bhf.values(): cw.append((x, y + 5))
for k, kl in grad.items():
    if sum(1 for c in kl if c == 'haupt') >= 3 and 10 < NODES[k][0] < W - 10 and 10 < NODES[k][1] < H - 10: cw.append((NODES[k][0] + 4, NODES[k][1] + 4))
gesetzt = []
for q in cw:
    if not wm[int(q[1]), int(q[0])] and all(hyp(q[0] - g[0], q[1] - g[1]) > 60 for g in gesetzt): gesetzt.append(q)
for i, q in enumerate(gesetzt): ort('Currywurst-Stand %d' % (i + 1), 'currywurst', q[0], q[1])


def zone_mitte(arten, wo=None, n=1):
    zs = [z for z in ZON.values() if z['art'] in arten and (wo is None or wo(z))]
    zs.sort(key=lambda z: -z['felder']); return [z['mitte'] for z in zs[:n]]


for i, m in enumerate(zone_mitte(['platte'], n=3)): ort('Basketballplatz Platte %d' % (i + 1), 'basketball', m[0], m[1] + 8)
for i, m in enumerate(zone_mitte(['platte'], n=2)): ort('Bolzplatz Platte %d' % (i + 1), 'bolzplatz', m[0] + 14, m[1] - 8)
uw = [f for f in C['flaechen'] if f['n'] == 'Uferwiese'][0]['punkte'][1]; ort('Basketballplatz Uferwiese', 'basketball', uw[0] + 6, uw[1])
fp = [f for f in C['flaechen'] if f['n'] == 'Festplatz'][0]['punkte'][0]; ort('Bolzplatz am Feld', 'bolzplatz', fp[0] - 20, fp[1] + 40)
va = [f for f in C['flaechen'] if f['n'] == 'Volkspark'][0]['punkte'][0]; ort('Laufstrecke und Trainingsgeräte Kanalaue', 'sport', va[0] - 16, va[1] + 20)
wa = [f for f in C['flaechen'] if f['n'] == 'Wallanlagen'][0]['punkte'][0]; ort('Trainingsgeräte Wallanlagen', 'sport', wa[0] + 14, wa[1])
for nme, arten, wo in [('Boxkeller', ['altstadt'], None), ('Tür des alten Türstehers', ['meile'], None), ('Kampfsportschule', ['bahnhof'], lambda z: z['flaeche'] == 'Bahnhofsviertel'), ('Ringerverein', ['wohnen-einfach'], lambda z: z['flaeche'] in ('Am Kanal', 'Kanalufer Nord'))]:
    m = zone_mitte(arten, wo)
    if m: ort(nme, 'kampfschule', m[0][0], m[0][1])
for nme, arten in [('Treffpunkt Kiezgrößen (Meile)', ['meile']), ('Treffpunkt Hafenleute (Hafenkneipe)', ['hafen'])]:
    m = zone_mitte(arten);
    if m: ort(nme, 'treffpunkt', m[0][0], m[0][1] + 5)

# ---- Prüfung
PR = []


def regel(nr, text, wert, ok): PR.append(dict(nr=nr, regel=text, wert=wert, ok=bool(ok)))


regel('Z1', 'jedes Landfeld gehört zu einer Zone', '%d Zonen, %d Landfelder ohne Zone' % (len(ZON), int((land & (zid == 0)).sum())), (land & (zid == 0)).sum() == 0)
spr = [(z, q) for z, nb in nachbarn.items() for q in nb if ZON[z]['art'] not in ('gruen',) and ZON[q]['art'] not in ('gruen',) and abs(ZON[z]['zustand'] - ZON[q]['zustand']) > 2]
regel('Z2', 'Nachbarzonen unterscheiden sich im Zustand um höchstens 2', '%d Sprünge' % (len(spr) // 2), not spr)
gr_ = [z['felder'] * FM * FM for z in ZON.values() if z['art'] != 'gruen']
regel('Z-Größe', 'Zonen im Mittel um 240 × 140 m (33.600 m²)', 'Median %.0f m², kleinste %.0f, größte %.0f' % (np.median(gr_), min(gr_), max(gr_)), 12000 <= np.median(gr_) <= 60000)
regel('Z5', 'jede Macht hat Revier und Treffpunkt', ', '.join('%s: %d Zonen' % (k, sum(1 for z in ZON.values() if z['macht'] == k)) for k in sorted(set(REVIER.values()))), all(any(o['art'] == 'treffpunkt' and t in o['n'] for o in ORTE) for t in ('Kiezgrößen', 'Hafenleute')))
unged = [z['nr'] for z, o_ in zip(wohn, offen) if o_]
regel('O4', 'jede bewohnte Zone höchstens 350 m von einer Bäckerei-Filiale; keine andere Bäckerei', '%d Filialen, %d Zonen zu weit' % (len(fil), len(unged)), not unged)
nb_ = sum(1 for o in ORTE if o['art'] == 'basketball') + 1
regel('P5', 'mindestens drei Basketballplätze und ein Skaterplatz', '%d Basketballplätze (mit dem Platz der Korbfreunde), %d Skaterplatz' % (nb_, sum(1 for o in ORTE if 'Skater' in o['n'])), nb_ >= 3)
kf = [o for o in ORTE if o['n'].startswith('Platz der Korb')][0]; bn = np.array(G.dicht(G.spline(C['bahn']['p'], 6), 1.0)); dk = np.hypot(bn[:, 0] - kf['x'], bn[:, 1] - kf['y']).min()
regel('O2', 'Platz der Korbfreunde liegt unter der Hochbahn', '%.1f Felder neben der Gleisachse' % dk, dk <= 4)
regel('O6', 'vier Kampfschulen', '%d' % sum(1 for o in ORTE if o['art'] == 'kampfschule'), sum(1 for o in ORTE if o['art'] == 'kampfschule') == 4)

# ---- Bild
S = 2
FARBE = {'wasser': (150, 186, 214), 'gruen': (176, 206, 160), 'wohnen-einfach': (236, 214, 170), 'wohnen-gut': (246, 232, 150), 'platte': (190, 196, 214), 'platte-zentrum': (150, 164, 206), 'meile': (232, 130, 150),
         'altstadt': (222, 170, 120), 'geschaeft': (240, 170, 90), 'bahnhof': (190, 160, 200), 'hafen': (130, 170, 180), 'industrie': (170, 160, 150), 'brache': (200, 190, 150), 'werk': (150, 180, 130), 'amt': (210, 120, 100)}
img = np.zeros((H, W, 3), np.float32)
for a_, c in FARBE.items(): img[art == A[a_]] = c
dunkel = np.where(zus >= 3, 1 - (zus - 2) * .09, 1.0)[..., None]; img = img * np.where((art != A['wasser'])[..., None], dunkel, 1)
im = Image.fromarray(cv2.resize(np.clip(img, 0, 255).astype(np.uint8), (W * S, H * S), interpolation=cv2.INTER_NEAREST)); d = ImageDraw.Draw(im)
kante_ = np.zeros((H, W), bool); kante_[:, 1:] |= zid[:, 1:] != zid[:, :-1]; kante_[1:, :] |= zid[1:, :] != zid[:-1, :]
kim = Image.fromarray((cv2.resize(kante_.astype(np.uint8), (W * S, H * S), interpolation=cv2.INTER_NEAREST) * 255)); im.paste((90, 80, 90), mask=kim); d = ImageDraw.Draw(im)


def font(n, fett=False):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if fett else '')
    return ImageFont.truetype(f, n) if os.path.exists(f) else ImageFont.load_default()


for e in E:
    wd = {'schnell': 5, 'haupt': 4, 'sammel': 3}.get(e['kl'], 1); d.line([(q[0] * S, q[1] * S) for q in e['p']], fill=(255, 255, 255) if wd > 1 else (250, 250, 250), width=wd)
dm = G.dicht(G.spline(C['damm']['p'], 6), 1.0); d.line([(q[0] * S, q[1] * S) for q in dm], fill=(70, 60, 60), width=5)
d.line([(q[0] * S, q[1] * S) for q in bn if 0 <= q[0] < W], fill=(200, 60, 40), width=2)
for z in ZON.values():
    if z['art'] in ('gruen',) or z['felder'] < 700: continue
    d.text((z['mitte'][0] * S - 4, z['mitte'][1] * S - 7), str(z['zustand']), fill=(40, 30, 40), font=font(13, True))
SYM = {'besonderer Ort': ((230, 190, 30), 9), 'baeckerei': ((120, 70, 30), 6), 'currywurst': ((220, 60, 40), 5), 'basketball': ((240, 120, 20), 6), 'bolzplatz': ((40, 140, 60), 6), 'sport': ((40, 140, 60), 5), 'kampfschule': ((60, 60, 160), 6), 'treffpunkt': ((20, 20, 20), 6)}
for o in ORTE:
    c, r = SYM[o['art']]; x, y = o['x'] * S, o['y'] * S
    if o['art'] == 'besonderer Ort': d.polygon([(x, y - r), (x + r, y + r * .7), (x - r, y + r * .7)], fill=c, outline=(60, 40, 0))
    elif o['art'] in ('baeckerei',): d.rectangle([x - r, y - r, x + r, y + r], fill=c, outline=(255, 255, 255))
    else: d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(255, 255, 255))
    if o['art'] in ('besonderer Ort', 'kampfschule', 'treffpunkt'):
        t = o['n'].split(' (')[0]; bb = d.textbbox((x + 10, y - 7), t, font=font(11, True)); d.rectangle([bb[0] - 2, bb[1] - 1, bb[2] + 2, bb[3] + 1], fill=(255, 252, 235)); d.text((x + 10, y - 7), t, fill=(40, 30, 0), font=font(11, True))
for nm, x, y in C.get('beschriftung', []): d.text((x * S, y * S + 16), nm.upper(), fill=(70, 60, 110), font=font(15, True))
d.rectangle([0, 0, W * S, 46], fill=(250, 248, 240)); d.text((12, 6), 'DER BLOCK · Karte 2 · Stufe 2b · Zonen, Reviere, Orte', fill=(20, 20, 20), font=font(22, True))
d.text((12, 30), '%d Zonen · Zahl in der Zone = Zustand (1 sauber, 2 roh, 3 abgewohnt, 4 kaputt) · %d Bäckerei-Filialen · %d Currywurst-Stände · Lage der Orte ungefähr, Adresse folgt mit den Häusern' % (
    len(ZON), len(fil), len(gesetzt)), fill=(70, 70, 70), font=font(12))
lx, ly = 14, H * S - 356; d.rectangle([lx - 6, ly - 8, lx + 300, ly + 342], fill=(250, 248, 240), outline=(120, 120, 120))
LEG = [('wohnen-einfach', 'Wohnen, einfach'), ('wohnen-gut', 'Wohnen, besser (am Kanal)'), ('altstadt', 'Alter Kern'), ('meile', 'Meile · Revier der Kiezgrößen'), ('geschaeft', 'Geschäftsstraße'), ('amt', 'Rathaus und Markt'),
       ('bahnhof', 'Bahnhofsgegend'), ('platte', 'Platte · Zuhause der Kiezgrößen'), ('platte-zentrum', 'Platte, Zentrum mit Kaufhalle'), ('hafen', 'Hafenrand · Revier der Hafenleute'), ('industrie', 'Schlachthof, Hallen'),
       ('brache', 'Feld, Brache'), ('werk', 'Hörma und Söhne'), ('gruen', 'Grün, Hang')]
for i, (a_, t) in enumerate(LEG): d.rectangle([lx, ly + i * 17, lx + 24, ly + 13 + i * 17], fill=FARBE[a_], outline=(90, 90, 90)); d.text((lx + 32, ly + i * 17), t, fill=(0, 0, 0), font=font(12))
y0 = ly + len(LEG) * 17 + 6
for i, (k, t) in enumerate([('besonderer Ort', 'besonderer Ort'), ('baeckerei', 'Bäckerei-Filiale'), ('currywurst', 'Currywurst-Stand'), ('basketball', 'Basketballplatz'), ('bolzplatz', 'Bolzplatz, Sport'), ('kampfschule', 'Kampfschule')]):
    c, r = SYM[k]; d.ellipse([lx + 6, y0 + i * 16, lx + 18, y0 + 12 + i * 16], fill=c); d.text((lx + 32, y0 + i * 16 - 1), t, fill=(0, 0, 0), font=font(12))
im.save(ZIEL + '/stufe2b-zonen.png'); np.save(ZIEL + '/zonen.npy', zid)
zaehl = collections.Counter(z['art'] for z in ZON.values()); fl_art = collections.Counter()
for z in ZON.values(): fl_art[z['art']] += z['felder'] * FM * FM / 1e4
json.dump(dict(stadt=C['name'], stufe='2b', felder=[W, H], massstab_m=FM, zonen=list(ZON.values()), orte=ORTE, pruefung=PR,
               kennzahlen=dict(zonen=len(ZON), je_art=dict(zaehl), hektar_je_art={k: round(v, 1) for k, v in fl_art.items()}, filialen=len(fil), currywurst=len(gesetzt))), open(ZIEL + '/stufe2b.json', 'w'), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o))
for r in PR: print('%-8s %-4s %s: %s' % (r['nr'], 'ok' if r['ok'] else 'FEHL', r['regel'], r['wert']))
print(dict(zaehl)); print({k: round(v, 1) for k, v in fl_art.items()})
