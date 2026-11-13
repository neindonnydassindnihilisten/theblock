"""Ego-Sicht: generierte Hände (art/fp/src/<name>.webp) freistellen.

Aufruf aus dem Projektordner:  python3 tools/fpcut.py
Ergebnis in art/fp/out/:
  <name>.webp         das Bild ohne Papier (Alpha)
  <name>_skin.webp    Maske der Haut (weiß, Alpha = Haut) zum Umfärben auf den eigenen Hautton
  <name>_sleeve.webp  Maske des hellgrauen Ärmels zum Einfärben in der Jackenfarbe
  meta.json           je Bild: Größe, Mündung (höchster Punkt der Waffe), Umriss
Eine eklige Fassung heißt <name>_eklig.webp in src und wird genauso behandelt (gleiche Lage wie das Original).
"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT, MAXW = 'art/fp/src', 'art/fp/out', 768


def flood(mask, seeds):
    """Alle Teile der Maske, die einen der Startpunkte berühren (schnell über ndimage.label)."""
    from scipy import ndimage
    lab_, n = ndimage.label(mask)
    if not n:
        return np.zeros_like(mask, dtype=bool)
    ys = np.array([p[0] for p in seeds]); xs = np.array([p[1] for p in seeds])
    ids = np.unique(lab_[ys, xs]); ids = ids[ids > 0]
    keep = np.zeros(n + 1, bool); keep[ids] = True
    return keep[lab_]


def lab(a):
    c = a / 255.0
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    X = (c[..., 0] * .4124 + c[..., 1] * .3576 + c[..., 2] * .1805) / .95047
    Y = c[..., 0] * .2126 + c[..., 1] * .7152 + c[..., 2] * .0722
    Z = (c[..., 0] * .0193 + c[..., 1] * .1192 + c[..., 2] * .9505) / 1.08883
    f = lambda t: np.where(t > .008856, np.cbrt(t), 7.787 * t + 16 / 116)
    fx, fy, fz = f(X), f(Y), f(Z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def cut(path):
    im = Image.open(path).convert('RGB')
    if im.width > MAXW:
        im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    # Papierfarbe aus den oberen Ecken schätzen
    # (nur Ecken, die nach Papier aussehen: hell und kaum farbig; ein Schläger kann eine Ecke verdecken)
    cs = [np.median(c.reshape(-1, 3), 0) for c in (a[:12, :12], a[:12, -12:], a[-12:, :12], a[-12:, -12:])]
    ok = [c for c in cs if c.min() > 190 and c.max() - c.min() < 26] or cs[:2]
    paper = np.median(np.array(ok), 0)
    d = np.abs(a - paper).sum(2)
    mx, mn = a.max(2), a.min(2)
    pap = (d < 40) & (mn > 200) & (mx - mn < 26)
    # Papier, das mit dem oberen, linken oder rechten Rand verbunden ist (unten kommen die Arme rein)
    seeds = [(0, x) for x in range(w)] + [(y, 0) for y in range(h)] + [(y, w - 1) for y in range(h)]
    bg = flood(pap, seeds + [(h - 1, x) for x in range(w)])
    # auch eingeschlossenes Papier (zwischen Armen, im Abzugsbügel) ist Hintergrund, wenn es groß genug ist
    from scipy import ndimage
    lab0, n0 = ndimage.label(pap & ~bg)
    if n0:
        sz0 = ndimage.sum(pap & ~bg, lab0, range(1, n0 + 1))
        big = np.zeros(n0 + 1, bool)
        big[1:] = sz0 >= 160
        # helle Lichter im grauen Ärmel sind kein Papier: Rand fast nur hellgrau -> bleibt Bild
        greyish = (mx - mn < 24) & (mx > 120) & ~pap
        for i in np.nonzero(big)[0]:
            if sz0[i - 1] > 6000:
                continue
            comp = lab0 == i
            ring = ndimage.binary_dilation(comp, iterations=3) & ~comp & ~pap
            if ring.sum() and greyish[ring].mean() > .55:
                big[i] = False
        bg |= big[lab0]
    fg = ~bg
    # kleine Flecken im Papier (Krümel, Staub) entfernen: nur große zusammenhängende Teile bleiben
    lab_, n = ndimage.label(fg)
    if n:
        sizes = ndimage.sum(fg, lab_, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= max(400, sizes.max() * .004)
        fg = keep[lab_]
    alpha = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.9))
    al = np.asarray(alpha) > 40
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sat = (mx - mn) / np.maximum(mx, 1)
    # Haut: warm, mittlere Sättigung (Holz ist satter), nicht ganz hell
    # Haut über Lab-Farben: leicht rötlich, wenig gelb. Holz ist gelb-orange (b hoch), Olivgrün hat a < 0.
    L_, A_, B_ = lab(a)
    skin = al & (L_ > 30) & (L_ < 96) & (A_ > -1) & (A_ < 13.5) & (B_ > 2) & (B_ < 16.5)
    # Ärmel: hellgrau, wenig Sättigung, mit dem unteren Rand verbunden
    grey = al & (mx - mn < 24) & (mx > 120) & (mx < 238)
    sleeve = flood(grey, [(h - 1, x) for x in range(w)] + [(y, 0) for y in range(h // 2, h)] + [(y, w - 1) for y in range(h // 2, h)])
    # Haut gehört zu den Händen: nur Teile, die an einen Ärmel grenzen, Löcher (Lichter) füllen
    skin = ndimage.binary_opening(skin, iterations=1)
    labs, ns = ndimage.label(skin)
    if ns:
        sz = ndimage.sum(skin, labs, range(1, ns + 1))
        keep = np.zeros(ns + 1, bool)
        keep[1:] = sz >= 300
        skin = keep[labs]
    skin = ndimage.binary_fill_holes(ndimage.binary_closing(skin, iterations=3)) & al & ~sleeve
    # Mündung: oberster deckender Punkt (die Waffe zeigt nach oben in die Mitte)
    ys, xs = np.nonzero(al)
    top = ys.min()
    mx_ = float(xs[ys < top + 6].mean())
    rgba = im.convert('RGBA')
    rgba.putalpha(alpha)
    def mask_img(m):
        mi = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
        o = Image.new('RGBA', im.size, (255, 255, 255, 0))
        o.putalpha(mi)
        return o
    return rgba, mask_img(skin), mask_img(sleeve), {'w': w, 'h': h, 'mx': round(mx_ / w, 4), 'my': round(top / h, 4),
                                                     'x0': round(xs.min() / w, 4), 'x1': round(xs.max() / w, 4), 'y0': round(top / h, 4)}


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    names = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.webp'))
    if os.path.exists(OUT + '/meta.json') and sys.argv[1:]:
        meta = json.load(open(OUT + '/meta.json'))
    for n in names:
        rgba, sk, sl, m = cut(f'{SRC}/{n}.webp')
        rgba.save(f'{OUT}/{n}.webp', quality=88, method=6)
        sk.save(f'{OUT}/{n}_skin.webp', quality=80, method=6)
        sl.save(f'{OUT}/{n}_sleeve.webp', quality=80, method=6)
        meta[n] = m
        print(n, m)
    json.dump(meta, open(OUT + '/meta.json', 'w'), indent=1)


if __name__ == '__main__':
    main()
