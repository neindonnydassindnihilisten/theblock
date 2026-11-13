"""Fassadenblätter (2 Etagen x 4 Felder, gezeichnet) -> zugeschnittene Blätter fürs Spiel + Fensterrechtecke für die Nacht.
Aufruf: python3 tools/fassade.py   (liest art/fassade/src/*.webp, schreibt art/fassade/out/*.webp und art/fassade/out/meta.json)"""
import json, os, glob, numpy as np
from PIL import Image
from scipy import ndimage
W, H = 768, 384          # 4 x 2 Felder zu je 192 px
def trimbox(a):
    rgb = a[..., :3].astype(int); lum = rgb.mean(2); sat = rgb.max(2) - rgb.min(2)
    paper = (lum > 228) & (sat < 26)
    def cut(prof, n):
        k = 0
        while k < n * .08 and prof[k] > .6: k += 1
        return k
    rows, cols = paper.mean(1), paper.mean(0)
    t, b = cut(rows, len(rows)), cut(rows[::-1], len(rows))
    l, r = cut(cols, len(cols)), cut(cols[::-1], len(cols))
    return t, b, l, r
def windows(a):
    """Glasflächen je Feld als Rechtecke (0..1 im Feld)"""
    rgb = a[..., :3].astype(float); lum = rgb.mean(2); sat = rgb.max(2) - rgb.min(2)
    out = []
    for row in range(2):
        for col in range(4):
            c = (slice(row * 192, row * 192 + 192), slice(col * 192, col * 192 + 192))
            L, S, R, B = lum[c], sat[c], rgb[c][..., 0], rgb[c][..., 2]
            wall = np.median(L)
            glass = ((L < wall * .74) | ((B > R + 12) & (L < wall * .95))) & (L > 18)
            glass = ndimage.binary_closing(glass, iterations=3)
            glass = ndimage.binary_opening(glass, iterations=2)
            lab, n = ndimage.label(glass)
            rects = []
            for sl in ndimage.find_objects(lab):
                h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
                if h * w < 192 * 192 * .025 or w > 186 or h > 186 or w < 14 or h < 14: continue
                fill = (lab[sl] > 0).mean()
                if fill < .45: continue
                rects.append([round(sl[1].start / 192, 3), round(sl[0].start / 192, 3), round(w / 192, 3), round(h / 192, 3)])
            out.append(rects[:4])
    return out
os.makedirs('art/fassade/out', exist_ok=True)
meta = {}
boxes = {}
for f in sorted(glob.glob('art/fassade/src/*.webp'), key=lambda f: f.endswith('_n.webp')):
    n = os.path.basename(f)[:-5]
    a = np.asarray(Image.open(f).convert('RGB'))
    if n.endswith('_n'):                 # Nacht: Ausschnitt vom Tagblatt übernehmen, damit alles deckungsgleich bleibt
        t, b, l, r = boxes[n[:-2]]
        a = a[t:a.shape[0] - b, l:a.shape[1] - r]
    else:
        boxes[n] = trimbox(a); t, b, l, r = boxes[n]
        a = a[t:a.shape[0] - b, l:a.shape[1] - r]
    im = Image.fromarray(a).resize((W, H), Image.LANCZOS)
    im.save('art/fassade/out/' + n + '.webp', quality=80, method=6)
    if not n.endswith('_n'): meta[n] = windows(np.asarray(im))
json.dump(meta, open('art/fassade/out/meta.json', 'w'), separators=(',', ':'))
print(len(meta), 'Blätter', sum(os.path.getsize(p) for p in glob.glob('art/fassade/out/*.webp')) // 1024, 'KB')
