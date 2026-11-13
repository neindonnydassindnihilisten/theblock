"""Gezeichneter Boden und Himmel (art/boden/src) -> art/boden/out

Aufruf aus dem Projektordner:  python3 tools/boden.py
Boden: 512 x 512, nahtlos (organische Muster werden am Rand mit der halb verschobenen Kopie überblendet,
       Platten und Klinker nicht, sonst entstehen Doppelfugen).
Himmel: 1024 x 256 (Rundum-Panorama), nur links/rechts nahtlos gemacht.
"""
import numpy as np
from PIL import Image

SRC, OUT = 'art/boden/src', 'art/boden/out'
ORGANISCH = {'asphalt': .1, 'asphalt_einfach': .1, 'asphalt_arm': .08, 'rasen': .1, 'rasen_arm': .1, 'hof': .1, 'sand': .1, 'wasser': .1, 'kopf': .06}
# V55: Platten mit Fugen (kaputt/hafen/kiez haben Fugen im Raster, daher fest)
FEST = ['platten', 'klinker', 'granit', 'sandstein', 'kaputt', 'hafen', 'kiez']
HIMMEL = ['himmel_tag', 'himmel_abend', 'himmel_nacht']


def seamless(a, band, horiz_only=False):
    h, w, _ = a.shape
    s = np.roll(a, w // 2, 1) if horiz_only else np.roll(np.roll(a, h // 2, 0), w // 2, 1)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum(xx, w - 1 - xx) / (band * w)
    if not horiz_only:
        d = np.minimum(d, np.minimum(yy, h - 1 - yy) / (band * h))
    m = np.clip(1 - d, 0, 1)[..., None] ** 1.5
    return a * (1 - m) + s * m


def main():
    for n, b in ORGANISCH.items():
        a = np.asarray(Image.open(f'{SRC}/{n}.webp').convert('RGB')).astype(float)
        Image.fromarray(seamless(a, b).astype('uint8')).resize((512, 512), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=82, method=6)
    for n in FEST:
        Image.open(f'{SRC}/{n}.webp').convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=84, method=6)
    # Betonplatten nicht so weiß (V55)
    e = np.asarray(Image.open(f'{OUT}/platten.webp').convert('RGB')).astype(float) * np.array([.8, .79, .76])
    Image.fromarray(e.clip(0, 255).astype('uint8')).save(f'{OUT}/platten.webp', quality=84, method=6)
    # einfacher Asphalt etwas dunkler (V55)
    e = np.asarray(Image.open(f'{OUT}/asphalt_einfach.webp').convert('RGB')).astype(float) * .86
    Image.fromarray(e.clip(0, 255).astype('uint8')).save(f'{OUT}/asphalt_einfach.webp', quality=82, method=6)
    # Villen-Asphalt (V55): aus dem Stadt-Asphalt, Risse weich, dunkler, ruhiger
    from PIL import ImageFilter
    a = Image.open(f'{OUT}/asphalt.webp').convert('RGB').filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(a).astype(float)
    m = a.mean()
    a = (a - m) * .55 + m * .78
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{OUT}/asphalt_reich.webp', quality=82, method=6)
    for n in HIMMEL:
        a = np.asarray(Image.open(f'{SRC}/{n}.webp').convert('RGB')).astype(float)
        a = seamless(a, .12, horiz_only=True)
        im = Image.fromarray(a.astype('uint8')).resize((1024, 256), Image.LANCZOS)
        im.save(f'{OUT}/{n}.webp', quality=86, method=6)
        h = np.asarray(im).astype(float)
        print(n, 'Horizont', [int(v) for v in h[-12:].reshape(-1, 3).mean(0)], 'oben', [int(v) for v in h[:12].reshape(-1, 3).mean(0)])


if __name__ == '__main__':
    main()
