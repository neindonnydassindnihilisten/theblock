"""Läden: Ladenfronten, Innenansichten mit Verkäufer, freigestellte Waren.

Aufruf aus dem Projektordner:  python3 tools/laden.py
Eingang art/laden/src:
  front_<laden>.webp, front_<laden>_n.webp  Ladenfront Tag/Nacht (quadratisch, ein Feld breit, Erdgeschoss)
  innen_<laden>.webp                        Blick über die Theke (16:9)
  waren_a.webp, waren_b.webp                je 8 Waren auf Papier (4 x 2)
Ausgang art/laden/out: dieselben Namen (Fronten 384 px), Waren einzeln als ware_<name>.webp (freigestellt)
und art/laden/meta.json mit dem Seitenverhältnis je Ware.
"""
import glob, json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/laden/src', 'art/laden/out'
WAREN = {
    'waren_a': ['kippe', 'dreh', 'flachmann', 'dose', 'zeitung', 'jacke', 'pflaster', 'kaution'],
    'waren_b': ['kassette', 'platten', 'bombe', 'farbe', 'tuete', 'arzttasche', 'schluessel', 'wuerfel'],
    'waren_c': ['luftfilter', 'turbo', 'motor', 'bremse', 'slicks', 'rammbock', 'panzer', 'lachgas'],
    'waren_d': ['brecheisen', 'bolzenschneider', 'flex', 'vorschlag', 'klebeband', 'seil', 'maske', 'tasche'],
}
GRID_X, GRID_Y = (.14, .39, .63, .86), (.28, .72)


def cut_sheet(path, names):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    loose = (np.abs(a - paper).sum(2) < 44) & (a.min(2) > 188) & (a.max(2) - a.min(2) < 30)
    fg = ndimage.binary_opening(~loose, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=6))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = [i + 1 for i in np.argsort(sz)[::-1] if sz[i] > 500]
    cents = {i: ndimage.center_of_mass(lab == i) for i in ids}
    strict = (np.abs(a - paper).sum(2) < 26) & (a.min(2) > 205) & (a.max(2) - a.min(2) < 24)
    out = {}
    for k, name in enumerate(names):
        px, py = GRID_X[k % 4], GRID_Y[k // 4]
        # alle Teile in der Nähe der Rastermitte gehören zur Ware (z. B. Pflaster neben der Dose)
        near = [j for j in ids if abs(cents[j][1] / w - px) < .11 and abs(cents[j][0] / h - py) < .2]
        if not near:
            near = [min(ids, key=lambda j: (cents[j][1] / w - px) ** 2 + (cents[j][0] / h - py) ** 2)]
        m = np.isin(lab, near) & fg
        ys, xs = np.nonzero(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        m = ndimage.binary_fill_holes(m[y0:y1, x0:x1])
        st = strict[y0:y1, x0:x1]
        hl, hn = ndimage.label(m & st)
        hs = ndimage.sum(np.ones_like(hl), hl, range(1, hn + 1))
        # nur große Papierlöcher, die nicht von der Ware umschlossen sind, bleiben offen (weiße Flächen der Ware bleiben)
        big = np.zeros(hn + 1, bool); big[1:] = hs > 60
        big[:] = False
        m &= ~big[hl]
        rgb = a[y0:y1, x0:x1]
        for _ in range(3):
            rim = m & ndimage.binary_dilation(~m) & (rgb.min(2) > 195) & (rgb.max(2) - rgb.min(2) < 34)
            if not rim.any():
                break
            m &= ~rim
        crop = im.crop((x0, y0, x1, y1)).convert('RGBA')
        crop.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))
        out[name] = crop
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(glob.glob(f'{SRC}/front_*.webp')):
        Image.open(f).convert('RGB').resize((384, 384), Image.LANCZOS).save(f'{OUT}/{os.path.basename(f)}', quality=84, method=6)
    for f in sorted(glob.glob(f'{SRC}/innen_*.webp')):
        Image.open(f).convert('RGB').save(f'{OUT}/{os.path.basename(f)}', quality=84, method=6)
    meta = {}
    for sheet, names in WAREN.items():
        for name, im in cut_sheet(f'{SRC}/{sheet}.webp', names).items():
            im.save(f'{OUT}/ware_{name}.webp', quality=88, method=6)
            meta[name] = round(im.width / im.height, 4)
    json.dump(meta, open('art/laden/meta.json', 'w'), indent=1)
    print(len(meta), 'Waren,', len(glob.glob(f'{OUT}/front_*')), 'Fronten,', len(glob.glob(f'{OUT}/innen_*')), 'Innen')


if __name__ == '__main__':
    main()
