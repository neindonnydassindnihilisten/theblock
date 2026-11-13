"""Einen Block des Kiez-Grundrisses groß und beschriftet zeigen, zum Prüfen der Logik.

  python3 tools/kiezblock.py 118 60 160 104 [aus.png]

Zeigt Felder (Straße, Gehweg, Hof, Wiese), jedes Haus mit Nummer, Stockwerken und Dachart,
die Vorderkante (Kante am Gehweg) dick, Durchfahrten und Objekte (Läden, Telefone, Halte).
"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

D = json.load(open('art/kiez/kiez.json')); W = D['w']
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
FARBE = {0: (240, 238, 232), 1: (70, 70, 74), 2: (200, 198, 190), 3: (160, 200, 130), 4: (90, 140, 190),
         5: (235, 220, 210), 6: (120, 100, 80), 7: (60, 120, 50), 8: (214, 196, 158), 9: (110, 110, 115), 14: (225, 205, 150)}
DACH = dict(rot=(192, 80, 58), braun=(122, 74, 42), grau=(106, 76, 156), gelb=(212, 176, 64), flach=(138, 122, 106), karo=(208, 122, 176))


def un(r):
    o = []
    for k in range(0, len(r), 2): o += [r[k]] * r[k + 1]
    return np.array(o).reshape(W, W)


def main(x0, y0, x1, y1, out):
    t = un(D['t']); S = 22
    w, h = (x1 - x0) * S, (y1 - y0) * S
    im = Image.new('RGB', (w, h), (255, 255, 255)); d = ImageDraw.Draw(im, 'RGBA')
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13); F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    except Exception: F = F2 = ImageFont.load_default()
    P = lambda x, y: ((x - x0) * S, (y - y0) * S)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if 0 <= x < W and 0 <= y < W: d.rectangle([P(x, y), P(x + 1, y + 1)], fill=FARBE.get(int(t[y, x]), (255, 0, 255)))
    for x in range(x0, x1 + 1): d.line([P(x, y0), P(x, y1)], fill=(0, 0, 0, 18))
    for y in range(y0, y1 + 1): d.line([P(x0, y), P(x1, y)], fill=(0, 0, 0, 18))
    walk = t == T['WALK']
    hs = D['haus']; n = 0
    for i, hh in enumerate(hs):
        p = hh['p']; xs = [q[0] for q in p]; ys = [q[1] for q in p]
        if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1: continue
        n += 1
        col = DACH.get(hh['d'], (200, 200, 200))
        d.polygon([P(*q) for q in p], fill=col + (150,), outline=(30, 30, 30))
        cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        # Vorderkante: Kante, deren Außenseite in 1 Feld Abstand Gehweg trifft
        for j in range(len(p)):
            a, b = p[j], p[(j + 1) % len(p)]
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            nx, ny = -(b[1] - a[1]), b[0] - a[0]; l = math.hypot(nx, ny) or 1; nx /= l; ny /= l
            if (mx - cx) * nx + (my - cy) * ny < 0: nx, ny = -nx, -ny
            qx, qy = int(mx + nx * .9), int(my + ny * .9)
            if 0 <= qx < W and 0 <= qy < W and walk[qy, qx]: d.line([P(*a), P(*b)], fill=(0, 0, 0), width=4)
        d.text(P(cx, cy), f"{i}\n{hh['h']}St {hh['d']}", fill=(0, 0, 0), font=F2, anchor='mm', align='center')
    for o in D['obj']:
        if x0 <= o['x'] < x1 and y0 <= o['y'] < y1:
            X, Y = P(o['x'] + .5, o['y'] + .5); r = 7
            d.ellipse([X - r, Y - r, X + r, Y + r], fill=(255, 0, 160) if o['k'] == 'shop' else (0, 120, 255), outline=(0, 0, 0))
            d.text((X + 9, Y - 7), o.get('s', o['k']), fill=(0, 0, 0), font=F)
    im.save(out); print(n, 'Häuser im Ausschnitt ->', out)


if __name__ == '__main__':
    a = [int(v) for v in sys.argv[1:5]]
    main(*a, sys.argv[5] if len(sys.argv) > 5 else 'test/block-plan.png')
