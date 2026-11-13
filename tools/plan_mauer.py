#!/usr/bin/env python3
# THE BLOCK – Planbild Mauer um das Werk-Gelände (Kartenrunde 2, Vorschlag, noch nicht in der Karte). Auftrag 13.11.2026, 12:27.
# Liest nur die Karte (art/karte2/block.json) und zeichnet: heutige Mauerreste, Kesselhaus, Zufahrt, heutiges Tor,
# die vorgeschlagene geschlossene Mauer (0,5 Feld innerhalb der Gehwegkante) mit einem großen Tor in der Mitte der Straßenseite.
# Aufruf: python3 tools/plan_mauer.py [ziel.png]   (Standard: art/welt/pruef/plan-mauer-werk.png)
import json, sys, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import numpy as np, welt_boden as WB
from PIL import Image, ImageDraw, ImageFont
B = json.load(open('art/karte2/block.json')); T = WB._feldtypen(B); M = float(B['massstab'])
ZIEL = sys.argv[1] if len(sys.argv) > 1 else 'art/welt/pruef/plan-mauer-werk.png'
EINRUECK = 0.5          # Felder innerhalb der Gehweg-Außenkante
TOR_X, TOR_B = B['werk']['tor'][0], 4.0     # Tor-Mitte (heutiges Tor, in der Flucht der Grenzstraße) und Breite in Feldern (12 m)
NORD_Y = 220.0          # Nordseite: gerade vor dem Bahndamm (Damm ist nicht dicht, F19)
E_ = B['vec']['edges']

def mitte(name, koord, wert):
    """Mittellinie der Straße `name` an der Stelle koord=wert (koord 'y': x gesucht; 'x': y gesucht)."""
    for e in E_:
        if e['n'] != name: continue
        for a, b in zip(e['p'], e['p'][1:]):
            i = 1 if koord == 'y' else 0
            if min(a[i], b[i]) <= wert <= max(a[i], b[i]) and a[i] != b[i]:
                t = (wert - a[i]) / (b[i] - a[i]); return (a[1 - i] + t * (b[1 - i] - a[1 - i])), e['w'] / 2 + e['sw']
    raise SystemExit('Straße %s bei %s=%s nicht gefunden' % (name, koord, wert))

def west(y): c, h = mitte('Westachse', 'y', y); return c + h + EINRUECK
def ost(y): c, h = mitte('Achse', 'y', y); return c - h - EINRUECK
def sued(x): c, h = mitte('Feldstraße', 'x', x); return c - h - EINRUECK
# Ecken iterativ (die Straßen sind fast gerade)
ys = sued(232); xs_w = west(ys); ys = sued(xs_w); xs_w = west(ys)
ye = sued(397); xs_e = ost(ye); ye = sued(xs_e); xs_e = ost(ye)
nw, sw_, se, ne = (west(NORD_Y), NORD_Y), (xs_w, ys), (xs_e, ye), (ost(NORD_Y), NORD_Y)

W_ = [(west(y), y) for y in np.linspace(NORD_Y, ys, 24)]
S1 = [(x, sued(x)) for x in np.linspace(xs_w, TOR_X - TOR_B / 2, 24)]
S2 = [(x, sued(x)) for x in np.linspace(TOR_X + TOR_B / 2, xs_e, 24)]
O_ = [(ost(y), y) for y in np.linspace(ye, NORD_Y, 24)]
N_ = [ne, nw]
def laenge(p): return sum(math.dist(a, b) for a, b in zip(p, p[1:]))
L = {k: laenge(v) for k, v in dict(West=W_, Sued=S1, Sued_ost=S2, Ost=O_, Nord=N_).items()}
gesamt = L['West'] + L['Sued'] + L['Sued_ost'] + L['Ost'] + L['Nord']

# ---------------------------------------------------------------- Bild
X0, X1, Y0, Y1, S = 208, 416, 176, 312, 6
PAL = {0: (236, 232, 220), 1: (88, 88, 92), 2: (186, 183, 175), 3: (176, 196, 146), 4: (120, 160, 200), 5: (196, 170, 160), 6: (150, 120, 90),
       7: (120, 160, 110), 8: (214, 206, 186), 9: (120, 120, 128), 14: (222, 212, 168)}
sub = T[Y0:Y1, X0:X1]; rgb = np.zeros(sub.shape + (3,), np.uint8)
for k, v in PAL.items(): rgb[sub == k] = v
im = Image.fromarray(rgb).resize(((X1 - X0) * S, (Y1 - Y0) * S), Image.NEAREST)
KOPF = 92; FUSS = 170
bild = Image.new('RGB', (im.width, im.height + KOPF + FUSS), (250, 248, 242)); bild.paste(im, (0, KOPF)); d = ImageDraw.Draw(bild)
F = lambda g, s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % g, s)
P = lambda q: ((q[0] - X0) * S, (q[1] - Y0) * S + KOPF)
# Garten, Stellplatz, Zufahrt
W = B['werk']
d.polygon([P(q) for q in W['garten']], outline=(90, 130, 70), width=2)
d.polygon([P(q) for q in W['stellplatz']['f']], fill=(214, 206, 186), outline=(120, 110, 90), width=2)
z = W['zufahrt']
for a, b in zip(z, z[1:]):
    n = max(1, int(math.dist(a, b) / 1.6))
    for k in range(0, n, 2):
        p0 = (a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); p1 = (a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n)
        d.line([P(p0), P(p1)], fill=(40, 120, 190), width=4)
# Mauerreste heute
for m in W['mauern']: d.line([P(q) for q in m['p']], fill=(150, 90, 50), width=4)
# vorgeschlagene Mauer
ROT = (176, 52, 36)
for teil in (N_, W_, S1, S2, O_): d.line([P(q) for q in teil], fill=ROT, width=7, joint='curve')
for q in (nw, sw_, se, ne): d.rectangle([P((q[0] - .6, q[1] - .6)), P((q[0] + .6, q[1] + .6))], fill=ROT)
# Tor: zwei Pfeiler, Bogen-Strich
tl, tr = S1[-1], S2[0]
for q in (tl, tr): d.rectangle([P((q[0] - .7, q[1] - .8)), P((q[0] + .7, q[1] + .8))], fill=(60, 30, 25))
d.line([P(tl), P(tr)], fill=(60, 30, 25), width=2)
# heutiges Tor
tx, ty = W['tor']; d.ellipse([P((tx - 1, ty - 1)), P((tx + 1, ty + 1))], outline=(40, 120, 190), width=3)
# Beschriftung
def schild(xy, t, g=15, farbe=(30, 30, 30), mitte_=True, fett='SemiBold', hg=(250, 248, 242)):
    f = F(fett, g); x, y = P(xy); bb = d.textbbox((0, 0), t, font=f); w, h = bb[2] - bb[0], bb[3] - bb[1]
    if mitte_: x -= w / 2; y -= h / 2
    d.rounded_rectangle([x - 5, y - 4, x + w + 5, y + h + 7], 4, fill=hg); d.text((x, y), t, font=f, fill=farbe)
schild((330, 256.5), 'Kesselhaus')
schild((330, 240), 'Garten', 13, (70, 110, 50))
schild((360, 262.5), 'Stellplatz', 12)
schild((TOR_X, sued(TOR_X) + 6.3), 'großes Tor · %d m' % round(TOR_B * M), 15, ROT, fett='Bold')
schild((334, 274.2), 'Zufahrt', 12, (40, 120, 190))
schild((268, 295), 'Feldstraße', 14, (255, 255, 255), hg=(88, 88, 92))
schild((218.5, 250), 'Westachse', 14, (255, 255, 255), hg=(88, 88, 92))
schild((410, 250), 'Achse', 14, (255, 255, 255), hg=(88, 88, 92))
schild((314, 207), 'Bahndamm (nicht dicht)', 13, (110, 80, 70))
schild((300, 228), 'Hörma und Söhne – altes Werk-Gelände', 17, (30, 30, 30), fett='Bold')
# Kopf
d.text((18, 16), 'Mauer um das Werk-Gelände – Vorschlag (Kartenrunde 2)', font=F('Bold', 26), fill=(30, 30, 30))
d.text((18, 54), 'Plan, noch nicht in der Karte. Grundlage: Karte 2, Entwurf 13 (gesperrt). Norden oben.', font=F('Regular', 16), fill=(90, 86, 80))
# Fuß: Legende und Maßstab
y0 = im.height + KOPF + 18
def leg(x, farbe, t, art='linie'):
    if art == 'linie': d.line([(x, y0 + 10), (x + 34, y0 + 10)], fill=farbe, width=7)
    elif art == 'strich':
        for k in range(0, 34, 10): d.line([(x + k, y0 + 10), (x + k + 5, y0 + 10)], fill=farbe, width=4)
    elif art == 'kreis': d.ellipse([x + 10, y0 + 1, x + 28, y0 + 19], outline=farbe, width=3)
    elif art == 'duenn': d.line([(x, y0 + 10), (x + 34, y0 + 10)], fill=farbe, width=4)
    d.text((x + 44, y0), t, font=F('Medium', 15), fill=(40, 40, 40))
leg(18, ROT, 'neue Mauer, geschlossen'); leg(300, (150, 90, 50), 'heutige Mauerreste (%d)' % len(W['mauern']), 'duenn')
leg(580, (40, 120, 190), 'Zufahrt (bleibt)', 'strich'); leg(820, (40, 120, 190), 'heutiges Tor', 'kreis')
y1 = y0 + 40
tx_ = ('Mauer %d m lang (West %d · Süd %d · Ost %d · Nord %d), 0,5 Feld innerhalb der Gehwegkante. '
       'Ein Tor, %d m breit,|an der Stelle des heutigen Tors (in der Flucht der Grenzstraße). ' %
       (round(gesamt * M), round(L['West'] * M), round((L['Sued'] + L['Sued_ost']) * M), round(L['Ost'] * M), round(L['Nord'] * M), round(TOR_B * M)))
a_, b_ = tx_.split('|'); d.text((18, y1), a_, font=F('Regular', 15), fill=(60, 58, 54)); d.text((18, y1 + 24), b_, font=F('Regular', 15), fill=(60, 58, 54))
d.text((18, y1 + 48), 'Nordseite gerade vor dem Bahndamm, weil der Damm Lücken hat. Die Mauerreste innen bleiben als Ruinen stehen (zwei reichen über die neue Nordmauer).', font=F('Regular', 15), fill=(60, 58, 54))
# Maßstab 30 m
mx = im.width - 18 - 10 * S; my = y1 + 86
d.line([(mx, my), (mx + 10 * S, my)], fill=(30, 30, 30), width=3); d.line([(mx, my - 6), (mx, my + 6)], fill=(30, 30, 30), width=2); d.line([(mx + 10 * S, my - 6), (mx + 10 * S, my + 6)], fill=(30, 30, 30), width=2)
d.text((mx - 54, my - 10), '%d m' % round(10 * M), font=F('Medium', 14), fill=(30, 30, 30))
os.makedirs(os.path.dirname(ZIEL), exist_ok=True); bild.save(ZIEL)
print('geschrieben', ZIEL, bild.size, '· Mauer %.0f m, Ecken NW %s SW %s SO %s NO %s, Tor %.1f–%.1f' % (gesamt * M, tuple(round(v, 1) for v in nw), tuple(round(v, 1) for v in sw_), tuple(round(v, 1) for v in se), tuple(round(v, 1) for v in ne), tl[0], tr[0]))
