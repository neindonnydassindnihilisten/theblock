#!/usr/bin/env python3
# THE BLOCK – Karte 3, Lieferung A, zweiter Teil: Planbild des Flächenplans (15.11.2026). Liest karte.json; ändert nichts.
# Aufruf: python3 tools/karte3/plan_flaechen.py → art/karte3/plan-flaechen.png (ganze Stadt mit Legende) und plan-flaechen-nah.png (vier Ausschnitte mit Grundstücksgrenzen)
import os, json, math, collections
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
K = json.load(open('art/karte3/karte.json')); N = K['w']; M = K['massstab_m']
def rle(r, dt):
    a = np.zeros(N * N, dt); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(N, N)
T = rle(K['t'], np.uint8); NU = rle(K['nutzung'], np.uint8)
FARBE = {0: (240, 236, 226), 1: (95, 95, 98), 2: (200, 196, 188), 3: (160, 196, 135), 4: (120, 165, 200), 5: (120, 90, 70), 8: (232, 214, 182), 9: (150, 150, 150)}
rgb = np.zeros((N, N, 3), np.uint8)
for t, f in FARBE.items(): rgb[T == t] = f
for u in K['nutzungen']: rgb[NU == u['code']] = u['farbe']
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def bild(x0, y0, x1, y1, px_m, titel, grenzen=True):
    j0, j1, i0, i1 = int(y0 / M), min(int(math.ceil(y1 / M)), N), int(x0 / M), min(int(math.ceil(x1 / M)), N)
    W, H = int((i1 - i0) * M * px_m), int((j1 - j0) * M * px_m)
    im = Image.fromarray(rgb[j0:j1, i0:i1]).resize((W, H), Image.NEAREST); d = ImageDraw.Draw(im, 'RGBA')
    f = lambda x, y: ((x - i0 * M) * px_m, (y - j0 * M) * px_m)
    if grenzen:
        for g in K['grundstuecksgrenzen']:
            if x0 - 5 <= g[0] <= x1 + 5 and y0 - 5 <= g[1] <= y1 + 5: d.line([f(g[0], g[1]), f(g[2], g[3])], fill=(90, 70, 50, 200), width=1)
    for pl in K.get('plaetze', []): d.polygon([f(*q) for q in pl['p']], outline=(90, 80, 60))
    for sf in K.get('sonderflaechen', []):
        g = sf['grund']; d.rectangle([f(g[0], g[1]), f(g[2], g[3])], outline=(160, 30, 30), width=2)
        if px_m > .6: d.text(f((g[0] + g[2]) / 2, (g[1] + g[3]) / 2), sf['n'], font=ImageFont.truetype(FB, 12), fill=(120, 20, 20), anchor='mm')
    Ft = ImageFont.truetype(FB, 15); d.rectangle([0, H - 24, W, H], fill=(255, 255, 255, 220)); d.text((6, H - 21), titel, font=Ft, fill=(0, 0, 0))
    return im


ganz = bild(0, 0, N * M, 2120, .55, 'Karte 3 – Flächenplan: Nutzung je Baulandfläche (Grundstücksgrenzen im zweiten Bild)', grenzen=False)
W0, H0 = ganz.size; leg = Image.new('RGB', (W0, 40 + 24 * ((len(K['nutzungen']) + 1) // 2)), 'white'); d = ImageDraw.Draw(leg); Fr = ImageFont.truetype(FR, 13)
zahl = collections.Counter(g['nutzung'] for g in K['grundstuecke']); fl = collections.Counter()
for g in K['grundstuecke']: fl[g['nutzung']] += g['flaeche']
for k, u in enumerate(K['nutzungen']):
    x = 10 + (k % 2) * (W0 // 2); y = 10 + (k // 2) * 24
    d.rectangle([x, y, x + 22, y + 16], fill=tuple(u['farbe']), outline=(80, 80, 80))
    br = ('Breite %g–%g m' % (u['min'], u['max'])) if u['teilung'] == 'front' else 'je Block ein Grundstück'
    d.text((x + 30, y), '%s – %d Grundstücke, %.1f ha, %s' % (u['n'], zahl[u['code']], fl[u['code']] / 1e4, br), font=Fr, fill=(0, 0, 0))
out = Image.new('RGB', (W0, H0 + leg.height), 'white'); out.paste(ganz, (0, 0)); out.paste(leg, (0, H0)); out.save('art/karte3/plan-flaechen.png')
nah = [bild(880, 1560, 1540, 1995, 1.5, 'Altstadt: Giebelhäuser, Sonderflächen, Markt'),
       bild(1700, 1200, 2304, 1700, 1.1, 'Ostvorstadt: Gründerzeit-Blockrand, Kaserne'),
       bild(640, 540, 1200, 900, 1.2, 'Nordvorstadt: Siedlung der 20er (Mitte) und Gründerzeit an den Straßen'),
       bild(0, 1480, 760, 1990, .9, 'Hafenvorstadt und Hafen West')]
Wn = max(nah[0].width, nah[2].width) + max(nah[1].width, nah[3].width) + 10; Hn = max(nah[0].height + nah[2].height, nah[1].height + nah[3].height) + 10
sh = Image.new('RGB', (Wn, Hn), 'white'); sh.paste(nah[0], (0, 0)); sh.paste(nah[2], (0, nah[0].height + 10))
xo = max(nah[0].width, nah[2].width) + 10; sh.paste(nah[1], (xo, 0)); sh.paste(nah[3], (xo, nah[1].height + 10)); sh.save('art/karte3/plan-flaechen-nah.png')
print('Bilder: art/karte3/plan-flaechen.png, art/karte3/plan-flaechen-nah.png')
