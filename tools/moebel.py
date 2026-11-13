"""Stadtmöbel (art/moebel/src/a-d.webp, je 8 Objekte frei auf dem Blatt) freistellen und in einen Atlas packen.

Aufruf aus dem Projektordner:  python3 tools/moebel.py
Ergebnis: art/moebel/out/moebel.webp (Atlas 1024 x 1024) und art/moebel/meta.json
  je Objekt: [u0, v0, u1, v1, Seitenverhältnis Breite/Höhe]
Objekte werden über ihre Lage auf dem Blatt erkannt (POS), nicht über ein festes Raster:
die Laterne ist z. B. höher als eine Zeile.
"""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/moebel/src', 'art/moebel/out'
# erwartete Mitte je Objekt (Anteil von Breite und Höhe des Blatts)
POS = {
    'a': {'lamp': (.13, .5), 'hydrant': (.4, .29), 'poller': (.61, .29), 'bench': (.84, .26),
          'bin': (.26, .74), 'mail': (.41, .69), 'parkuhr': (.61, .67), 'schild': (.83, .63)},
    'b': {'litfass': (.13, .29), 'haltestelle': (.37, .29), 'kiosk': (.65, .28), 'kubel': (.87, .27),
          'stromkasten': (.13, .76), 'bake': (.38, .74), 'rad': (.66, .79), 'ampel': (.88, .63)},
    'c': {'tonne': (.13, .28), 'container': (.39, .3), 'feuertonne': (.61, .29), 'sofa': (.84, .31),
          'matratze': (.14, .73), 'saecke': (.38, .79), 'reifen': (.61, .76), 'palette': (.85, .78)},
    'd': {'muell': (.17, .32), 'wagen': (.41, .3), 'lampion': (.62, .25), 'imbiss': (.84, .27),
          'tische': (.17, .79), 'statue': (.4, .75), 'brunnen': (.63, .81), 'basket': (.85, .64)},
}


def cut(sheet):
    im = Image.open(f'{SRC}/{sheet}.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    loose = (np.abs(a - paper).sum(2) < 40) & (a.min(2) > 190) & (a.max(2) - a.min(2) < 30)
    fg = ndimage.binary_opening(~loose, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=6))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = [i + 1 for i in np.argsort(sz)[::-1] if sz[i] > 400]
    cents = {i: ndimage.center_of_mass(lab == i) for i in ids}
    # strenges Papier: darf auch innen durchsichtig werden (Lücken in Bank, Rad, Wartehäuschen, Korb)
    strict = (np.abs(a - paper).sum(2) < 26) & (a.min(2) > 205) & (a.max(2) - a.min(2) < 24)
    out = {}
    for name, (px, py) in POS[sheet].items():
        i = min(ids, key=lambda j: (cents[j][1] / w - px) ** 2 + (cents[j][0] / h - py) ** 2)
        ys, xs = np.nonzero(lab == i)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        m = (lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1]
        m = ndimage.binary_fill_holes(m)
        st = strict[y0:y1, x0:x1]
        hl, hn = ndimage.label(m & st)
        hs = ndimage.sum(np.ones_like(hl), hl, range(1, hn + 1))
        big = np.zeros(hn + 1, bool); big[1:] = hs > 50
        m &= ~big[hl]
        # heller Rand von außen weg (bis 3 px)
        rgb = a[y0:y1, x0:x1]
        for _ in range(3):
            rim = m & ndimage.binary_dilation(~m) & (rgb.min(2) > 195) & (rgb.max(2) - rgb.min(2) < 34)
            if not rim.any(): break
            m &= ~rim
        crop = im.crop((x0, y0, x1, y1)).convert('RGBA')
        crop.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))
        out[name] = crop
    return out


def main():
    objs = {}
    for s in 'abcd':
        objs.update(cut(s))
    # Regalpacker: nach Höhe sortiert in Reihen, Atlas 1024 breit; passt es nicht, wird alles verkleinert
    W = H = 1024
    pad = 6
    for scale in (1.0, .9, .8, .7, .6, .5):
        items = sorted(objs.items(), key=lambda kv: -kv[1].height)
        x = y = rowh = 0
        place = {}
        ok = True
        for k, im in items:
            w, h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
            if x + w + pad > W:
                x, y, rowh = 0, y + rowh + pad, 0
            if y + h + pad > H:
                ok = False; break
            place[k] = (x + pad, y + pad, w, h)
            x += w + pad; rowh = max(rowh, h)
        if ok: break
    atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    meta = {}
    for k, (x, y, w, h) in place.items():
        atlas.alpha_composite(objs[k].resize((w, h), Image.LANCZOS), (x, y))
        meta[k] = [round(x / W, 5), round(y / H, 5), round((x + w) / W, 5), round((y + h) / H, 5), round(objs[k].width / objs[k].height, 4)]
    atlas.save(f'{OUT}/moebel.webp', quality=90, method=6)
    json.dump(meta, open('art/moebel/meta.json', 'w'), indent=1)
    print('Atlas', W, 'x', H, 'Maßstab', scale, len(meta), 'Objekte')


if __name__ == '__main__':
    main()
