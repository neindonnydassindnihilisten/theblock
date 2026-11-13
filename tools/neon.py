"""Gezeichnete Leuchtreklame: 8 Schilder von zwei Blättern (art/neon/src/a.webp, b.webp, je 2 x 2) freistellen.

Aufruf aus dem Projektordner:  python3 tools/neon.py
Ergebnis:
  art/neon/out/neon.webp       Schilder bei Tag (Atlas 1024 x 1024, 2 Spalten x 4 Zeilen, Felder 512 x 256)
  art/neon/out/neon_glow.webp  dasselbe Feld nachts: nur die Röhren hell, mit farbigem Schein drumherum
  art/neon/meta.json           je Schild [u0, v0, u1, v1 (Feld), x0, y0, x1, y1 (Schild im Feld, Anteile), r, g, b (Röhrenfarbe)]
Die seitlichen Haltearme werden abgeschnitten, das Schild hängt flach an der Wand.
"""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/neon/src', 'art/neon/out'
POS = {'a': {'kiosk': (.25, .27), 'imbiss': (.75, .27), 'bar': (.25, .72), 'std24': (.75, .72)},
       'b': {'tattoo': (.27, .27), 'disco': (.76, .27), 'tapes': (.27, .72), 'hotel': (.74, .72)}}
CW, CH, PAD = 512, 256, 36


def cut(sheet):
    im = Image.open(f'{SRC}/{sheet}.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    loose = (np.abs(a - paper).sum(2) < 44) & (a.min(2) > 188) & (a.max(2) - a.min(2) < 30)
    fg = ndimage.binary_opening(~loose, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=5))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = [i + 1 for i in np.argsort(sz)[::-1] if sz[i] > 600]
    cents = {i: ndimage.center_of_mass(lab == i) for i in ids}
    out = {}
    for name, (px, py) in POS[sheet].items():
        i = min(ids, key=lambda j: (cents[j][1] / w - px) ** 2 + (cents[j][0] / h - py) ** 2)
        ys, xs = np.nonzero(lab == i)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        m = (lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1]
        m = ndimage.binary_fill_holes(m)
        # Papier in Kabelschlaufen wieder durchsichtig
        strict = (np.abs(a[y0:y1, x0:x1] - paper).sum(2) < 30) & (a[y0:y1, x0:x1].min(2) > 200)
        hl, hn = ndimage.label(m & strict)
        hs = ndimage.sum(np.ones_like(hl), hl, range(1, hn + 1))
        big = np.zeros(hn + 1, bool); big[1:] = hs > 30
        m &= ~big[hl]
        # Haltearme weg: am Rand (äußere 14 %) die innerste Spalte, die kaum besetzt ist (nur die dünnen Arme)
        col = m[: int(m.shape[0] * .62)].sum(0)
        full = np.percentile(col, 70)
        W = m.shape[1]; e = int(W * .14)
        lo = [j for j in range(e) if col[j] < full * .3]
        hi = [j for j in range(W - e, W) if col[j] < full * .3]
        cx0 = max(lo) + 1 if lo else 0
        cx1 = min(hi) if hi else W
        m[:, :cx0] = False
        m[:, cx1:] = False
        # Kabel unter dem Brett bleiben, aber nur zwischen den Brettkanten
        rgb = a[y0:y1, x0:x1]
        for _ in range(2):
            rim = m & ndimage.binary_dilation(~m) & (rgb.min(2) > 190) & (rgb.max(2) - rgb.min(2) < 34)
            if not rim.any():
                break
            m &= ~rim
        crop = im.crop((x0, y0, x1, y1)).convert('RGBA')
        crop.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))
        crop = crop.crop((cx0, 0, cx1, crop.height))
        bb = crop.getchannel('A').getbbox()
        out[name] = crop.crop(bb)
    return out


def glow(sign):
    a = np.asarray(sign).astype(float)
    rgb, al = a[..., :3], a[..., 3] / 255
    mx, mn = rgb.max(2), rgb.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    tube = (sat > .38) & (mx > 150) & (al > .5)
    tube = ndimage.binary_opening(tube, iterations=1)
    col = np.median(rgb[tube], 0) if tube.any() else np.array([255, 80, 160])
    col = col / max(col.max(), 1) * 255
    core = ndimage.gaussian_filter(tube.astype(float), .8)
    halo = ndimage.gaussian_filter(tube.astype(float), 9) * 2.6 + ndimage.gaussian_filter(tube.astype(float), 3) * .9
    halo = np.clip(halo * 1.25, 0, 1)
    hot = np.clip(rgb * .45 + 255 * .55, 0, 255)       # Röhre: fast weiß, mit Farbstich
    out = np.zeros_like(a)
    k = np.clip(core * 1.6, 0, 1)[..., None]
    out[..., :3] = hot * k + col * (1 - k)
    out[..., 3] = np.clip(np.maximum(core * 1.6, halo * .85), 0, 1) * 255
    return Image.fromarray(out.astype('uint8'), 'RGBA'), [int(c) for c in col]


def main():
    signs = {}
    for s in 'ab':
        signs.update(cut(s))
    day = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    night = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    meta = {}
    for k, (name, im) in enumerate(signs.items()):
        cx, cy = (k % 2) * CW, (k // 2) * CH
        s = min((CW - 2 * PAD) / im.width, (CH - 2 * PAD) / im.height)
        w, h = round(im.width * s), round(im.height * s)
        x, y = cx + (CW - w) // 2, cy + (CH - h) // 2
        sm = im.resize((w, h), Image.LANCZOS)
        day.alpha_composite(sm, (x, y))
        # Schein braucht Platz: im vollen Feld rechnen
        cell = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        cell.alpha_composite(sm, (x - cx, y - cy))
        g, col = glow(cell)
        night.alpha_composite(g, (cx, cy))
        meta[name] = [cx / 1024, cy / 1024, (cx + CW) / 1024, (cy + CH) / 1024,
                      round((x - cx) / CW, 4), round((y - cy) / CH, 4), round((x - cx + w) / CW, 4), round((y - cy + h) / CH, 4)] + col
    day.save(f'{OUT}/neon.webp', quality=88, method=6)
    night.save(f'{OUT}/neon_glow.webp', quality=86, method=6)
    json.dump(meta, open('art/neon/meta.json', 'w'), indent=1)
    print(len(meta), 'Schilder', {k: v[8:] for k, v in meta.items()})


if __name__ == '__main__':
    main()
