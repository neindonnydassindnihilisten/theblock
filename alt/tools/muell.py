"""Straßenmüll (V55): Blatt 4x4 auf Weiß (art/boden/src/muell.webp) -> art/boden/out/muell.webp
Jede Zelle freigestellt (Weiß -> durchsichtig), mittig in ein 128-px-Feld eines 4x4-Atlas gelegt.
Reihenfolge wie im Blatt: Papierfetzen, Flyer, Zeitung, Plakatecke, Kassenzettel, Kippen, Dose, Chipstüte,
Plastiktüte, Scherben, Becher, Serviette, Laub, Pappe, Ölfleck, Kronkorken."""
import numpy as np
from PIL import Image
from scipy import ndimage

im = np.asarray(Image.open('art/boden/src/muell.webp').convert('RGB')).astype(float)
H, W, _ = im.shape
C = 128
out = np.zeros((C * 4, C * 4, 4), 'uint8')
for r in range(4):
    for c in range(4):
        y0, y1, x0, x1 = int(r * H / 4), int((r + 1) * H / 4), int(c * W / 4), int((c + 1) * W / 4)
        a = im[y0:y1, x0:x1]
        d = 255 - a.min(2)                      # wie weit weg von Weiß
        al = np.clip((d - 10) / 40, 0, 1)
        m = al > .05
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=3))
        if n:
            sz = ndimage.sum(m, lab, range(1, n + 1))
            keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > sz.max() * .02])
            al = al * keep
        ys, xs = np.where(al > .05)
        if not len(ys):
            continue
        a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        al = al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        # Weißreste entsättigen: Farbe von Weiß wegrechnen (un-premultiply gegen Weiß)
        rgb = np.clip((a - 255 * (1 - al[..., None])) / np.maximum(al[..., None], .05), 0, 255)
        rgba = np.dstack([rgb, al * 255]).astype('uint8')
        t = Image.fromarray(rgba, 'RGBA')
        s = (C - 8) / max(t.size)
        t = t.resize((max(1, int(t.size[0] * s)), max(1, int(t.size[1] * s))), Image.LANCZOS)
        ox, oy = c * C + (C - t.size[0]) // 2, r * C + (C - t.size[1]) // 2
        out[oy:oy + t.size[1], ox:ox + t.size[0]] = np.asarray(t)
Image.fromarray(out, 'RGBA').save('art/boden/out/muell.webp', quality=88, method=6)
print('muell ok')
