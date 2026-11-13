"""Gezeichnete Fundsachen, Telefone, Schilder und Ladenschilder (art/fund/src/a,b,c,s.webp) freistellen und in einen Atlas packen.

Aufruf aus dem Projektordner:  python3 tools/funde.py
Ergebnis: art/fund/out/fund.webp (Atlas 1024 x 2048) und art/fund/meta.json: je Ding [u0, v0, u1, v1, Breite/Höhe]
Blätter: a, b = je 8 Fundsachen (4 x 2), f = 8 Effekte, w = 8 Dinge der Lagerhalle (Seitenansicht), h = 8 Symbole für die Anzeigen (4 x 2), c = Telefon, Telefon ab, Verkaufsschild, Versteck (1 Reihe), s = 9 Ladenschilder (3 x 3)
"""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/fund/src', 'art/fund/out'
X4, Y2 = (.125, .375, .625, .875), (.29, .71)
POS = {
    'a': dict(zip(['heal', 'armor', 'geld', 'ammo', 'dose', 'zettel', 'leben', 'zucker'], [(x, y) for y in Y2 for x in X4])),
    'b': dict(zip(['roller', 'rausch', 'tape', 'platte', 'cd', 'flasche', 'kiste', 'gully'], [(x, y) for y in Y2 for x in X4])),
    'c': {'tel': (.17, .45), 'tel_ab': (.39, .5), 'verkauf': (.62, .5), 'versteck': (.86, .5)},
    'h': dict(zip(['h_handy', 'h_herz', 'h_schuh', 'h_sirene', 'h_dose', 'h_nitro', 'h_schluessel', 'h_krone'], [(x, y) for y in Y2 for x in X4])),
    'f': dict(zip(['fx_boom', 'fx_flamme', 'fx_rauch', 'fx_staub', 'fx_tinte', 'fx_russ', 'fx_glas', 'fx_schutt'], [(x, y) for y in Y2 for x in X4])),
    'w': dict(zip(['w_kiste', 'w_fass', 'w_palette', 'w_tresor', 'w_tresor_auf', 'w_tor', 'w_regal', 'w_lampe'], [(x, y) for y in (.28, .7) for x in X4])),
    's': dict(zip(['s_bude', 's_waffen', 's_lack', 's_presse', 's_kopier', 's_klinik', 's_wache', 's_bombe', 's_autos'],
                  [(x, y) for y in (.19, .5, .81) for x in (.19, .5, .81)])),
    's2': dict(zip(['s_tuner', 's_baumarkt', 's_cafe', 's_baecker', 's_tod', 's_rad', 's_pizza', 's_schloss', 's_anker'],
                   [(x, y) for y in (.19, .5, .81) for x in (.19, .5, .81)])),
}
# Nur hier darf Papier innen durchsichtig werden (Schlaufen von Kette und Kabel); sonst sind helle Flächen Teil des Dings
# Blätter, auf denen ein Ding aus vielen Teilen besteht (Spritzer, Scherben): alles in der Zelle gehört dazu
CELLS = {'f': (4, 2)}
HOLES = {'roller', 'tel', 'tel_ab', 'leben', 'h_schluessel', 'w_palette', 'w_lampe'}


def cut(sheet):
    im = Image.open(f'{SRC}/{sheet}.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    loose = (np.abs(a - paper).sum(2) < 40) & (a.min(2) > 190) & (a.max(2) - a.min(2) < 30)
    fg = ndimage.binary_opening(~loose, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=5))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = [i + 1 for i in np.argsort(sz)[::-1] if sz[i] > 300]
    cents = {i: ndimage.center_of_mass(lab == i) for i in ids}
    strict = (np.abs(a - paper).sum(2) < 26) & (a.min(2) > 205) & (a.max(2) - a.min(2) < 24)
    out = {}
    for name, (px, py) in POS[sheet].items():
        if sheet in CELLS:
            nc, nr = CELLS[sheet]
            cx, cy = int(px * nc), int(py * nr)
            sel = np.zeros_like(fg)
            sel[int(cy * h / nr):int((cy + 1) * h / nr), int(cx * w / nc):int((cx + 1) * w / nc)] = True
            sel &= fg
            ys, xs = np.nonzero(sel)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            m = ndimage.binary_fill_holes(sel[y0:y1, x0:x1])
        else:
            i = min(ids, key=lambda j: (cents[j][1] / w - px) ** 2 + (cents[j][0] / h - py) ** 2)
            ys, xs = np.nonzero(lab == i)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            m0 = np.pad((lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1], 8)
            m = ndimage.binary_fill_holes(ndimage.binary_closing(m0, iterations=6))[8:-8, 8:-8]
        if name in HOLES:
            hl, hn = ndimage.label(m & strict[y0:y1, x0:x1])
            hs = ndimage.sum(np.ones_like(hl), hl, range(1, hn + 1))
            big = np.zeros(hn + 1, bool); big[1:] = hs > 40
            m &= ~big[hl]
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
    for s in ['a', 'b', 'c', 'h', 'f', 'w', 's', 's2']:
        objs.update(cut(s))
    W, H = 1024, 2048
    pad = 4
    for scale in (1.0, .92, .85, .78, .7, .62, .55):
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
    atlas.save(f'{OUT}/fund.webp', quality=90, method=6)
    json.dump(meta, open('art/fund/meta.json', 'w'), indent=1)
    print('Atlas', W, 'x', H, 'Maßstab', scale, len(meta), 'Dinge', {k: objs[k].size for k in objs})


if __name__ == '__main__':
    main()
