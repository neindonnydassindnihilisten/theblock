#!/usr/bin/env python3
# THE BLOCK – Karte 3, Lieferung A, erster Schritt: Planbild und Prüfung der sechs Sonderflächen (Vorschlag zum Okay, 15.11.2026, 00:48).
# Liest lage.json (sonderflaechen, Viertel, Plätze, Orte, Wasser) und karte.json (heutige Felder und Straßen). Ändert nichts an der Karte.
# Aufruf: python3 tools/karte3/plan_sonder.py   → art/karte3/plan-sonder.png (ganze Stadt) und art/karte3/plan-sonder-nah.png (drei Ausschnitte)
# Rückgabewert 1, wenn eine Prüfung scheitert.
#   S-A  ganz im eigenen Viertel (ohne ausgenommene Teile), nicht im Wasser, nicht auf Platz oder Pflichtort
#   S-B  Fläche des Grundstücks (Ring minus halbe Straßenbreite) im Bereich nach Art
#   S-C  neue Seiten: Abstand zu bestehenden Straßen (Hauptnetz und feste Straßen) – parallel mindestens 32 m (Altstadt) bzw. 38 m, sonst S10
#   S-D  Enden neuer Seiten auf einer bestehenden Straße: kein anderer Knoten dort näher als S6 (Altstadt 32 m, sonst 44 m, an Haupt-/Sammelstraße 50 m), außer genau gegenüber (≤ 1,5 m: Kreuzung)
#   S-E  keine zwei Sonderflächen überlappen oder teilen sich eine neue Seite zu dicht (unter 32 m parallel)
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from matplotlib.path import Path as _P
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools/karte3'); import netz as NETZ
L = json.load(open('art/karte3/lage.json')); K = json.load(open('art/karte3/karte.json')); N = K['w']; M = K['massstab_m']
T = np.zeros(N * N, np.uint8); i = 0
for k in range(0, len(K['t']), 2): T[i:i + K['t'][k + 1]] = K['t'][k]; i += K['t'][k + 1]
T = T.reshape(N, N)
SF = L['sonderflaechen']
FEST = [s for s in K['strassen'] if 'Nebenstraße' not in s['n'] and s['kl'] not in ('weg', 'fuss')]      # Hauptnetz, feste Straßen, Platte – bleibt beim neuen Teilen
BAND = dict(haupt=None, sammel=None, schnell=None)
FLAECHE = {'Kirche mit Kirchhof': (.5, 1.2), 'Schule': (.35, .8), 'Hospital (Stift)': (.35, .8), 'ehemalige Kaserne': (5, 10), 'Krankenhaus': (3, 6), 'Schule mit Sportplatz': (1.6, 2.8)}
# Bereiche nach Vorbild: Hauptkirche mit Kirchhof 0,5–1,2 ha; Stadtschule 0,35–0,8 ha; Hospital mit Hof 0,35–0,8 ha; Kaserne 5–10 ha; Bezirkskrankenhaus 3–6 ha; POS mit Sportplatz 1,6–2,8 ha


def seg_dist(p, a, b):
    a, b, p = np.asarray(a, float), np.asarray(b, float), np.asarray(p, float); d = b - a; l2 = d @ d or 1e-9
    t = np.clip((p - a) @ d / l2, 0, 1); return float(np.linalg.norm(p - a - t * d)), a + t * d, d / math.sqrt(l2)


def naechst(p, strassen):
    best = (1e9, None, None, None)
    for s in strassen:
        for a, b in zip(s['p'], s['p'][1:]):
            d, q, r = seg_dist(p, a, b)
            if d < best[0]: best = (d, q, r, s)
    return best


def seiten(r):
    x0, y0, x1, y1 = r
    return [('Nord', (x0, y0), (x1, y0)), ('Ost', (x1, y0), (x1, y1)), ('Süd', (x0, y1), (x1, y1)), ('West', (x0, y0), (x0, y1))]


def knoten(strassen):
    """Enden und Schnittpunkte der bleibenden Straßen (Knoten des Netzes, an dem neue Seiten anschließen)."""
    kn = []
    for s in strassen: kn += [tuple(s['p'][0]), tuple(s['p'][-1])]
    segs = [(a, b) for s in strassen for a, b in zip(s['p'], s['p'][1:])]
    for ia in range(len(segs)):
        (p1, p2) = segs[ia]
        for ib in range(ia + 1, len(segs)):
            (p3, p4) = segs[ib]; d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0])
            if abs(d) < 1e-9: continue
            u = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d; v = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d
            if 0 <= u <= 1 and 0 <= v <= 1: kn.append((p1[0] + u * (p2[0] - p1[0]), p1[1] + u * (p2[1] - p1[1])))
    return kn


KN = knoten(FEST)
VIER = {v['n']: v for v in L['viertel']}
fehler = []; zeilen = []; ERG = []
for sf in SF:
    r = sf['ring']; vn = sf['viertel']; alt = vn == 'Altstadt'; info = dict(n=sf['n'], seiten=[])
    inset = {}
    for nm, a, b in seiten(r):
        pts = [np.array(a) + (np.array(b) - np.array(a)) * f for f in np.linspace(.08, .92, 12)]
        dd = [naechst(p, FEST) for p in pts]
        if all(d[0] <= 3.0 for d in dd):
            s = dd[len(dd) // 2][3]; info['seiten'].append((nm, 'bestehend', s['n'], a, b)); inset[nm] = s['w'] / 2 + s['sw']
        else:
            w, sw = NETZ.BREITE[sf['kl']]; info['seiten'].append((nm, 'neu', sf['kl'], a, b)); inset[nm] = w / 2 + sw
    gx0, gy0, gx1, gy1 = r[0] + inset['West'], r[1] + inset['Nord'], r[2] - inset['Ost'], r[3] - inset['Süd']
    if sf['n'] == 'ehemalige Kaserne': gx1 = r[2] - inset['Ost']          # am Ostring: Zaun auf der Böschungskante, kein Zugang (S2)
    info['grund'] = (gx0, gy0, gx1, gy1); ha = (gx1 - gx0) * (gy1 - gy0) / 1e4; info['ha'] = ha
    lo, hi = FLAECHE[sf['n']]
    # S-A
    vp = _P(VIER[vn]['p']); ecken = [(gx0, gy0), (gx1, gy0), (gx1, gy1), (gx0, gy1)]
    raus = [e for e in ecken if not vp.contains_point(e, radius=1e-6) and not vp.contains_point(e, radius=-1e-6)]
    for o in VIER[vn].get('ohne', []):
        if any(_P(VIER[o]['p']).contains_point(e) for e in ecken): raus.append(('ohne', o))
    j0, j1, i0, i1 = int(gy0 / M), int(gy1 / M), int(gx0 / M), int(gx1 / M); feld = T[j0:j1, i0:i1]
    nass = int((feld == 4).sum()); platz = [p['n'] for p in L['plaetze'] if any(gx0 <= x <= gx1 and gy0 <= y <= gy1 for x, y in p['p'])]
    orte = [o['n'] for o in L['orte'] if gx0 - 10 <= o['p'][0] <= gx1 + 10 and gy0 - 10 <= o['p'][1] <= gy1 + 10]
    okA = not raus and nass == 0 and not platz and not orte
    zeilen.append('%s  %-22s %s  %.2f ha (Bereich %.2g–%.2g)  Grundstück %.0f × %.0f m' % ('ok  ' if okA and lo <= ha <= hi else 'FEHL', sf['n'], vn, ha, lo, hi, gx1 - gx0, gy1 - gy0))
    if not okA: fehler.append('S-A %s: außerhalb %s, Wasserfelder %d, Plätze %s, Orte %s' % (sf['n'], raus, nass, platz, orte))
    if not lo <= ha <= hi: fehler.append('S-B %s: %.2f ha außerhalb %.2g–%.2g' % (sf['n'], ha, lo, hi))
    # S-C, S-D
    for nm, art, was, a, b in info['seiten']:
        if art != 'neu': zeilen.append('        %-5s an %s' % (nm, was)); continue
        a_, b_ = np.array(a, float), np.array(b, float); rl = (b_ - a_) / np.linalg.norm(b_ - a_); par_min = 1e9; par_von = ''
        for f in np.linspace(.15, .85, 15):
            p = a_ + (b_ - a_) * f
            for s in FEST:
                for q1, q2 in zip(s['p'], s['p'][1:]):
                    d, qq, rs = seg_dist(p, q1, q2)
                    if min(math.dist(qq, q1), math.dist(qq, q2)) < .5 and abs(float(rs[0] * (p - qq)[1] - rs[1] * (p - qq)[0])) < 1.5: continue    # in gerader Verlängerung (wird Kreuzung), nicht daneben
                    if d < par_min and abs(float(rs @ rl)) > math.cos(math.radians(20)): par_min, par_von = d, s['n']
        grenze = 32.0 if alt else 38.0
        txt = '        %-5s neu (%s), nächste parallele Straße %.0f m (%s)' % (nm, was, par_min, par_von)
        if par_min < grenze: fehler.append('S-C %s %s: %.0f m neben %s (mindestens %.0f)' % (sf['n'], nm, par_min, par_von, grenze))
        for e in (a_, b_):
            d, q, rs, s = naechst(e, FEST)
            if d > 3.0: continue                       # Ecke liegt an einer anderen neuen Seite (Ring), nicht am bestehenden Netz
            g = 32 if alt else (50 if s['kl'] in ('haupt', 'sammel', 'schnell') else 44)
            if s['kl'] == 'schnell': fehler.append('S-D %s %s: Ende an der Schnellstraße %s (S2)' % (sf['n'], nm, s['n']))
            nah = sorted((math.dist(q, k), k) for k in KN if naechst(k, [s])[0] < 1.5)
            nah = [(dk, k) for dk, k in nah if dk > 1.5]
            txt += '; Einmündung in %s, nächster Knoten %s m' % (s['n'], '%.0f' % nah[0][0] if nah else '–')
            if nah and nah[0][0] < g: fehler.append('S-D %s %s: Einmündung in %s %.0f m neben Knoten %s (mindestens %d)' % (sf['n'], nm, s['n'], nah[0][0], tuple(round(v) for v in nah[0][1]), g))
        zeilen.append(txt)
    ERG.append(info)
# S-E
for ia in range(len(SF)):
    for ib in range(ia + 1, len(SF)):
        a, b = SF[ia]['ring'], SF[ib]['ring']
        if a[0] < b[2] + 32 and b[0] < a[2] + 32 and a[1] < b[3] + 32 and b[1] < a[3] + 32: fehler.append('S-E %s und %s zu dicht' % (SF[ia]['n'], SF[ib]['n']))

print('Sonderflächen (Vorschlag), Prüfung gegen das bleibende Netz:'); [print(z) for z in zeilen]
print('Befunde:', len(fehler)); [print('  !', f) for f in fehler]

# ---------------- Bilder ----------------
FARBE = {0: (240, 236, 226), 1: (95, 95, 98), 2: (200, 196, 188), 3: (160, 196, 135), 4: (120, 165, 200), 5: (120, 90, 70), 8: (232, 214, 182), 9: (150, 150, 150)}
rgb = np.zeros((N, N, 3), np.uint8)
for t, f in FARBE.items(): rgb[T == t] = f
neben = np.zeros((N, N), bool)                              # heutige Nebenstraßen blass: werden um die Sonderflächen neu gelegt
FARB_SF = [(178, 34, 52), (40, 90, 170), (120, 60, 150), (90, 100, 40), (200, 110, 20), (20, 130, 120)]
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def bild(x0, y0, x1, y1, px_m, titel, nummern_gross=False):
    j0, j1, i0, i1 = int(y0 / M), int(math.ceil(y1 / M)), int(x0 / M), int(math.ceil(x1 / M))
    a = rgb[j0:j1, i0:i1].astype(float)
    a = (a * .55 + 255 * .45).astype(np.uint8)                # alles blass, das bleibende Netz wird darüber gezeichnet
    W, H = int((i1 - i0) * M * px_m), int((j1 - j0) * M * px_m)
    im = Image.fromarray(a).resize((W, H), Image.NEAREST).convert('RGB'); d = ImageDraw.Draw(im, 'RGBA')
    ox, oy = i0 * M, j0 * M
    f = lambda x, y: ((x - ox) * px_m, (y - oy) * px_m)
    for s in FEST:                                             # bleibendes Netz kräftig
        b = (s['w'] + 2 * s['sw']) * px_m
        d.line([f(*q) for q in s['p']], fill=(70, 70, 74), width=max(2, int(b)))
    for pl in L['plaetze']: d.polygon([f(*q) for q in pl['p']], fill=(205, 190, 160), outline=(90, 80, 60))
    Fk = ImageFont.truetype(FB, 15 if nummern_gross else 12); Fs = ImageFont.truetype(FR, 11)
    for k, (sf, info) in enumerate(zip(SF, ERG)):
        c = FARB_SF[k]; gx0, gy0, gx1, gy1 = info['grund']
        d.rectangle([f(gx0, gy0), f(gx1, gy1)], fill=c + (150,), outline=c + (255,), width=2)
        for nm, art, was, a_, b_ in info['seiten']:
            if art != 'neu': continue
            w, sw = NETZ.BREITE[was]; p0, p1 = np.array(f(*a_)), np.array(f(*b_)); lg = np.linalg.norm(p1 - p0); st = (p1 - p0) / lg
            for t in np.arange(0, lg, 10):                     # neue Straße gestrichelt
                d.line([tuple(p0 + st * t), tuple(p0 + st * min(t + 6, lg))], fill=(200, 20, 20), width=max(2, int((w + 2 * sw) * px_m * .6)))
        cx, cy = f((gx0 + gx1) / 2, (gy0 + gy1) / 2); txt = str(k + 1)
        d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=(255, 255, 255), outline=c, width=2); d.text((cx, cy), txt, font=Fk, fill=c, anchor='mm')
    if not nummern_gross:
        for o in L['orte']:
            if x0 <= o['p'][0] <= x1 and y0 <= o['p'][1] <= y1: q = f(*o['p']); d.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], fill=(0, 0, 0)); d.text((q[0] + 5, q[1] - 6), o['n'].split(' (')[0], font=Fs, fill=(0, 0, 0))
    for s in FEST:                                             # Namen des bleibenden Netzes
        if s['kl'] in ('haupt', 'sammel', 'schnell') and not s['n'].startswith(('Platte', 'Kreisverkehr', 'Lade', 'Kaiweg')):
            pts = [q for q in s['p'] if x0 + 20 <= q[0] <= x1 - 20 and y0 + 20 <= q[1] <= y1 - 20]
            if len(pts) >= 1: q = f(*pts[len(pts) // 2]); d.text((q[0] + 4, q[1] + 3), s['n'], font=Fs, fill=(40, 40, 120))
    # Maßstab und Gitter (100 m)
    for g in range(int(x0 // 100 + 1) * 100, int(x1), 100): gx_, _ = f(g, 0); d.line([gx_, 0, gx_, 6], fill=(0, 0, 0)); d.text((gx_ + 2, 6), str(g), font=Fs, fill=(80, 80, 80))
    for g in range(int(y0 // 100 + 1) * 100, int(y1), 100): _, gy_ = f(0, g); d.line([0, gy_, 6, gy_], fill=(0, 0, 0)); d.text((8, gy_ - 6), str(g), font=Fs, fill=(80, 80, 80))
    Ft = ImageFont.truetype(FB, 16); d.rectangle([0, H - 26, W, H], fill=(255, 255, 255, 220)); d.text((8, H - 22), titel, font=Ft, fill=(0, 0, 0))
    return im


G = K['w'] * M
ganz = bild(0, 0, G, 2100, .5, 'Karte 3 – sechs Sonderflächen als feste Flächen (Vorschlag zum Okay)')
W0, H0 = ganz.size; leg = Image.new('RGB', (W0, 300), (255, 255, 255)); d = ImageDraw.Draw(leg)
Fb = ImageFont.truetype(FB, 14); Fr = ImageFont.truetype(FR, 13)
for k, (sf, info) in enumerate(zip(SF, ERG)):
    y = 10 + k * 26; c = FARB_SF[k]; gx0, gy0, gx1, gy1 = info['grund']
    d.rectangle([10, y, 30, y + 18], fill=c); d.text((20, y + 9), str(k + 1), font=Fb, fill=(255, 255, 255), anchor='mm')
    neu = [nm for nm, art, *_ in info['seiten'] if art == 'neu']; best = ['%s: %s' % (nm, was) for nm, art, was, *_ in info['seiten'] if art == 'bestehend']
    d.text((40, y + 1), '%s – %s, %.1f ha (%.0f × %.0f m)' % (sf['n'], sf['viertel'], info['ha'], gx1 - gx0, gy1 - gy0), font=Fb, fill=(0, 0, 0))
    d.text((520, y + 2), 'neue Straße: %s' % (', '.join(neu) or '–') + ('   ·   bleibt: ' + '; '.join(best) if best else ''), font=Fr, fill=(60, 60, 60))
y = 10 + len(SF) * 26 + 8
d.line([(14, y + 8), (34, y + 8)], fill=(200, 20, 20), width=4); d.text((44, y), 'neue feste Straße an der Sonderfläche (gestrichelt)', font=Fr, fill=(0, 0, 0))
d.rectangle([420, y + 2, 440, y + 14], fill=(70, 70, 74)); d.text((450, y), 'bleibendes Netz (Haupt- und feste Straßen)', font=Fr, fill=(0, 0, 0))
d.text((14, y + 24), 'Blass: heutige Nebenstraßen und Blöcke. Sie werden nach dem Okay um die Sonderflächen herum neu geteilt.', font=Fr, fill=(60, 60, 60))
d.text((14, y + 44), 'Prüfung (tools/karte3/plan_sonder.py): %s' % ('keine Befunde' if not fehler else '%d Befunde – siehe Ausgabe' % len(fehler)), font=Fr, fill=(0, 110, 0) if not fehler else (180, 0, 0))
out = Image.new('RGB', (W0, H0 + 300), (255, 255, 255)); out.paste(ganz, (0, 0)); out.paste(leg, (0, H0)); out.save('art/karte3/plan-sonder.png')
nah = [bild(900, 1600, 1520, 1960, 1.4, 'Altstadt: 1 Kirche mit Kirchhof · 2 Schule · 3 Hospital (Stift)', True),
       bild(640, 520, 1720, 1100, .82, 'Nordvorstadt: 5 Krankenhaus · 6 Schule mit Sportplatz', True),
       bild(1880, 1160, 2304, 1700, 1.0, 'Ostvorstadt: 4 ehemalige Kaserne', True)]
Wn = max(nah[0].width, nah[1].width) + nah[2].width + 10; Hn = nah[0].height + nah[1].height + 10
sheet = Image.new('RGB', (Wn, max(Hn, nah[2].height)), (255, 255, 255)); sheet.paste(nah[0], (0, 0)); sheet.paste(nah[1], (0, nah[0].height + 10)); sheet.paste(nah[2], (max(nah[0].width, nah[1].width) + 10, 0))
sheet.save('art/karte3/plan-sonder-nah.png')
print('Bilder: art/karte3/plan-sonder.png, art/karte3/plan-sonder-nah.png')
sys.exit(1 if fehler else 0)
