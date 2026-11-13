"""Malboden (V56, Test-Viertel): Boden am Stück gemalt statt Kacheln.
  python3 tools/malboden.py plan kiez   -> art/malboden/plan/kiez_<x>_<y>.png  (Grundriss je Stück, 18x18 Felder = 16 + 1 Rand, 32 px je Feld)
  python3 tools/malboden.py cut kiez    -> art/malboden/out/kiez_<x>_<y>.webp (gemaltes Stück aus art/malboden/src, mit weichem Rand)
x,y = linke obere Ecke des Stücks (Innenteil) in Feldern. Kacheln kommen aus art/malboden/<viertel>.json (tools/malboden-dump.cjs)."""
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw

P = 32
COL = {0: '#ffffff', 1: '#3b3b3d', 2: '#b9b8b1', 3: '#6f9a4c', 4: '#2f5f8f', 5: '#8a6a52', 6: '#b9b8b1', 7: '#6f9a4c', 8: '#cbb68c', 9: '#9a8a70',
       10: '#3b3b3d', 11: '#3b3b3d', 12: '#3b3b3d', 13: '#3b3b3d', 14: '#e0c890'}
ROAD = {1, 9, 10, 11, 12, 13}


def plan(name):
    d = json.load(open(f'art/malboden/{name}.json'))
    N, x0, y0, S, n = d['N'], d['x0'], d['y0'], d['S'], d['n']
    t = np.array(d['t']).reshape(N, N)
    get = lambda x, y: int(t[y - y0, x - x0]) if 0 <= x - x0 < N and 0 <= y - y0 < N else 2
    isr = lambda v: v in ROAD
    W = N * P
    im = Image.new('RGB', (W, W), 'white'); g = ImageDraw.Draw(im)
    for yy in range(N):
        for xx in range(N):
            v = int(t[yy, xx]); x, y = x0 + xx, y0 + yy
            c = COL.get(v, '#ffffff')
            if v == 7 and any(get(x + a, y + b) == 2 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c = COL[2]
            g.rectangle([xx * P, yy * P, xx * P + P - 1, yy * P + P - 1], fill=c)
            if v == 7:  # Baumscheibe
                g.rectangle([xx * P + 5, yy * P + 5, xx * P + P - 6, yy * P + P - 6], fill='#5b4127')
    # Dächer: Trennlinien zwischen Häusern verschiedener Höhe oder Art (V56)
    ht = np.array(d.get('ht', [0] * (N * N))).reshape(N, N); stt = np.array(d['st']).reshape(N, N)
    for yy in range(N):
        for xx in range(N):
            if t[yy, xx] != 5: continue
            for a, b in ((1, 0), (0, 1)):
                X2, Y2 = xx + a, yy + b
                if X2 < N and Y2 < N and t[Y2, X2] == 5 and (ht[Y2, X2] != ht[yy, xx] or stt[Y2, X2] != stt[yy, xx]):
                    if a: g.rectangle([X2 * P - 1, yy * P, X2 * P, yy * P + P - 1], fill='#2a1d14')
                    else: g.rectangle([xx * P, Y2 * P - 1, xx * P + P - 1, Y2 * P], fill='#2a1d14')
    # Markierungen wie im Spiel (inkTile)
    for yy in range(N):
        for xx in range(N):
            x, y = x0 + xx, y0 + yy
            if get(x, y) != 1:
                continue
            def run(a, b):
                k = 0
                for s in range(1, 10):
                    if isr(get(x + a * s, y + b * s)): k += 1
                    else: break
                return k
            l, r, u, dn = run(-1, 0), run(1, 0), run(0, -1), run(0, 1)
            wx, wy = l + r + 1, u + dn + 1
            px, py = xx * P, yy * P
            if wx <= 6 and wy >= 8:
                c = px + P if (wx % 2 == 0 and l == wx // 2 - 1) else (px + P // 2 if (wx % 2 == 1 and l == (wx - 1) // 2) else 0)
                if c and y % 2 == 0:
                    g.rectangle([c - 1, py + 4, c + 1, py + P - 4], fill='#f2f0e8')
                def cross(k):
                    w = 1; q = x
                    while isr(get(q - 1, y + k)) and w < 9: q -= 1; w += 1
                    q = x
                    while isr(get(q + 1, y + k)) and w < 9: q += 1; w += 1
                    return w > 6
                if cross(-1) or cross(1):
                    top = cross(-1); zy = py + 2 if top else py + P - 11
                    for s in range(px + 2, px + P - 2, 6): g.rectangle([s, zy, s + 2, zy + 9], fill='#f2f0e8')
            if wy <= 6 and wx >= 8:
                c = py + P if (wy % 2 == 0 and u == wy // 2 - 1) else (py + P // 2 if (wy % 2 == 1 and u == (wy - 1) // 2) else 0)
                if c and x % 2 == 0:
                    g.rectangle([px + 4, c - 1, px + P - 4, c + 1], fill='#f2f0e8')
                def cross2(k):
                    w = 1; q = y
                    while isr(get(x + k, q - 1)) and w < 9: q -= 1; w += 1
                    q = y
                    while isr(get(x + k, q + 1)) and w < 9: q += 1; w += 1
                    return w > 6
                if cross2(-1) or cross2(1):
                    left = cross2(-1); zx = px + 2 if left else px + P - 11
                    for s in range(py + 2, py + P - 2, 6): g.rectangle([zx, s, zx + 9, s + 2], fill='#f2f0e8')
    os.makedirs('art/malboden/plan', exist_ok=True)
    for j in range(n):
        for i in range(n):
            c = im.crop((i * S * P, j * S * P, (i * S + S + 2) * P, (j * S + S + 2) * P))
            fn = f'art/malboden/plan/{name}_{x0 + 1 + i * S}_{y0 + 1 + j * S}.png'
            c.save(fn, optimize=True)
            print(fn, os.path.getsize(fn))
    im.save(f'art/malboden/plan/{name}_ganz.png')


def cut(name):
    """Gemalte Stücke (src, 18x18 Felder) -> out: 18 Felder zu 64 px = 1152 px, Alpha-Rand: links/oben 0->1 über 2 Felder (Nachbar malt drunter),
    rechts/unten deckend, außer am Rand des Bereichs (dort auch weich)."""
    d = json.load(open(f'art/malboden/{name}.json'))
    S, n, X, Y = d['S'], d['n'], d['x'], d['y']
    Q = 64; W = (S + 2) * Q
    for j in range(n):
        for i in range(n):
            x, y = X + i * S, Y + j * S
            fn = f'art/malboden/src/{name}_{x}_{y}.webp'
            suf = ''
            if not os.path.exists(fn):  # Stück ohne Dächer (erste Probe): Name endet auf _o
                fn = f'art/malboden/src/{name}_{x}_{y}_o.webp'; suf = '_o'
                if not os.path.exists(fn):
                    continue
            a = Image.open(fn).convert('RGB').resize((W, W), Image.LANCZOS)
            r = np.arange(W) / Q  # in Feldern
            lo = np.clip(r, 0, 1)
            hi = np.clip(S + 2 - r, 0, 1)
            has = lambda a, b: any(os.path.exists(f'art/malboden/src/{name}_{X + a * S}_{Y + b * S}{e}.webp') for e in ('', '_o'))
            ax = lo * (hi if not has(i + 1, j) else 1)
            ay = lo * (hi if not has(i, j + 1) else 1)
            # links/oben: nur weich, wenn dort ein Nachbar drunterliegt oder Bereichsrand (immer weich ist ok)
            al = np.outer(ay, ax)
            o = np.dstack([np.asarray(a), (al * 255).astype('uint8')])
            Image.fromarray(o, 'RGBA').save(f'art/malboden/out/{name}_{x}_{y}{suf}.webp', quality=86, method=6)
            print('cut', x, y)


if __name__ == '__main__':
    {'plan': plan, 'cut': cut}[sys.argv[1]](sys.argv[2])
