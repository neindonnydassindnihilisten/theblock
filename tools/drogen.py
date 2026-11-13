"""Drogenblatt (art/drogen/src/blatt.webp, 4 Spalten x 3 Reihen) in einzelne freigestellte Bilder schneiden -> art/drogen/out/<name>.webp
   python3 tools/drogen.py"""
import os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
B = os.path.join(os.path.dirname(__file__), '..', 'art', 'drogen')
ZELLEN = {'schnee': (0, 0), 'mj': (0, 1), 'schoki': (0, 2), 'teile': (1, 0), 'pep': (1, 1), 'pappe': (1, 2),
          'h': (2, 0), 'snief': (2, 2), 'kruste': (2, 3)}
COLS, ROWS = 4, 3

def cut(cell, k=''):
    a = np.asarray(cell).astype(int)
    mx, mn = a.max(2), a.min(2)
    paper = (mn > 196) & (mx - mn < 30)
    obj = ~paper
    obj = ndimage.binary_opening(obj, iterations=1)
    lab, n = ndimage.label(ndimage.binary_dilation(obj, iterations=3))
    if n == 0:
        return None
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * (.25 if k == 'teile' else .08)]
    m = np.isin(lab, keep) & obj
    # Löcher (helles Pulver, Glanz) im Inneren füllen, solange sie eingeschlossen sind
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=2))
    ys, xs = np.where(m)
    y0, y1, x0, x1 = max(0, ys.min() - 3), min(a.shape[0], ys.max() + 4), max(0, xs.min() - 3), min(a.shape[1], xs.max() + 4)
    alpha = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
    rgba = cell.convert('RGBA'); rgba.putalpha(alpha)
    return rgba.crop((x0, y0, x1, y1))

def main():
    im = Image.open(os.path.join(B, 'src', 'blatt.webp')).convert('RGB')
    W, H = im.size; cw, ch = W / COLS, H / ROWS
    os.makedirs(os.path.join(B, 'out'), exist_ok=True)
    for k, (r, c) in ZELLEN.items():
        cell = im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
        o = cut(cell, k)
        if o is None:
            print('leer', k); continue
        if max(o.size) > 256:
            s = 256 / max(o.size); o = o.resize((round(o.width * s), round(o.height * s)), Image.LANCZOS)
        o.save(os.path.join(B, 'out', k + '.webp'), quality=90, method=6)
        print(k, o.size)

if __name__ == '__main__':
    main()
