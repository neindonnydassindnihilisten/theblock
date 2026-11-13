"""Gezeichnete Dächer für die Draufsicht.

Aufruf aus dem Projektordner:  python3 tools/dach.py
Eingang: art/dach/src/<material>.webp (Kacheln, 768 px) und art/dach/src/aufbauten.webp (8 Dachaufbauten auf Papier)
Ergebnis: art/dach/out/<material>.webp (512 px, nahtlos) und art/dach/out/aufbauten.webp + art/dach/meta.json
  meta: je Aufbau [u0, v0, u1, v1, Breite/Höhe]
"""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/dach/src', 'art/dach/out'
MAT = ['ziegel', 'alt', 'schiefer', 'blech', 'container', 'china', 'villa', 'flach', 'hoch']
# diese Blätter haben sichtbare Nähte: Rand mit der halb verschobenen Kopie überblenden
SEAM = {'blech': .1, 'china': .08, 'flach': .1}
POS = {'luke': (.15, .27), 'kamin': (.39, .27), 'klima': (.63, .27), 'schuessel': (.86, .27),
       'luefter': (.14, .72), 'tank': (.39, .72), 'tuer': (.63, .72), 'heli': (.86, .72)}


def seamless(im, band):
    a = np.asarray(im).astype(float)
    h, w, _ = a.shape
    s = np.roll(np.roll(a, h // 2, 0), w // 2, 1)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) / (band * w)
    m = np.clip(1 - d, 0, 1)[..., None] ** 1.5
    return Image.fromarray((a * (1 - m) + s * m).astype('uint8'))


def materials():
    for n in MAT:
        im = Image.open(f'{SRC}/{n}.webp').convert('RGB')
        if n in SEAM:
            im = seamless(im, SEAM[n])
        im.resize((512, 512), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=82, method=6)


def aufbauten():
    im = Image.open(f'{SRC}/aufbauten.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    loose = (np.abs(a - paper).sum(2) < 46) & (a.min(2) > 185) & (a.max(2) - a.min(2) < 32)
    fg = ndimage.binary_opening(~loose, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=4))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = [i + 1 for i in np.argsort(sz)[::-1] if sz[i] > 300]
    cents = {i: ndimage.center_of_mass(lab == i) for i in ids}
    objs = {}
    for name, (px, py) in POS.items():
        i = min(ids, key=lambda j: (cents[j][1] / w - px) ** 2 + (cents[j][0] / h - py) ** 2)
        ys, xs = np.nonzero(lab == i)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        m = ndimage.binary_fill_holes((lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1])
        rgb = a[y0:y1, x0:x1]
        for _ in range(2):
            rim = m & ndimage.binary_dilation(~m) & (rgb.min(2) > 190) & (rgb.max(2) - rgb.min(2) < 34)
            if not rim.any():
                break
            m &= ~rim
        crop = im.crop((x0, y0, x1, y1)).convert('RGBA')
        crop.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))
        objs[name] = crop
    # alle in eine Zeile, 4 x 2 Felder zu je 160 px
    C = 160
    atlas = Image.new('RGBA', (C * 4, C * 2), (0, 0, 0, 0))
    meta = {}
    for k, (name, o) in enumerate(objs.items()):
        s = (C - 8) / max(o.width, o.height)
        ww, hh = round(o.width * s), round(o.height * s)
        x, y = (k % 4) * C + (C - ww) // 2, (k // 4) * C + (C - hh) // 2
        atlas.alpha_composite(o.resize((ww, hh), Image.LANCZOS), (x, y))
        meta[name] = [round(x / atlas.width, 5), round(y / atlas.height, 5), round((x + ww) / atlas.width, 5),
                      round((y + hh) / atlas.height, 5), round(o.width / o.height, 4)]
    atlas.save(f'{OUT}/aufbauten.webp', quality=88, method=6)
    json.dump(meta, open('art/dach/meta.json', 'w'), indent=1)
    print(len(meta), 'Aufbauten')


if __name__ == '__main__':
    materials()
    aufbauten()
