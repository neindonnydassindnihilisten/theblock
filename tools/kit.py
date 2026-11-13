"""Figuren-Baukasten: Grundkörper und Einzelteile (Kopf, Oberteil, Hose, Schuhe) aus generierten Blättern
auf ein gemeinsames Raster bringen. Jedes Teil wird pro Ansicht auf Ankerlinien des Grundkörpers gesetzt.
Aufruf: python3 kit.py   (liest art/kit/src, schreibt art/kit/out/<teil>.png und eine Vorschau)"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__))
from sheet import cutout, figures, split_cols, CW, CH
SRC, OUT = 'art/kit/src', 'art/kit/out'
os.makedirs(OUT, exist_ok=True)
VIEWS_SHEET = ['front', 'side', 'back']           # Reihenfolge auf den Blättern
VIEWS_GAME = ['front', 'back', 'side']            # Reihenfolge im Spiel

def parts3(path, bottom_only=None):
    im, mask = cutout(Image.open(path))
    if bottom_only:  # nur der untere Teil (z. B. Schuhe, wenn der Generator den Körper mitgemalt hat)
        y0 = int(mask.shape[0] * bottom_only); arr = np.asarray(im).copy(); arr[:y0, :, 3] = 0
        im = Image.fromarray(arr); mask = mask.copy(); mask[:y0] = False
    # Ränder des Blatts ignorieren (dort malt der Generator gern Linien), kleine Krümel weg
    e = 10; mask = mask.copy(); mask[:e] = False; mask[-e:] = False; mask[:, :e] = False; mask[:, -e:] = False
    lab, n = ndimage.label(mask)
    if n:
        lum = np.asarray(im.convert('L')).astype(float)
        sz = ndimage.sum(mask, lab, range(1, n + 1)); dark = ndimage.sum(mask & (lum < 140), lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 60 and (dark[i] > 40 or sz[i] > 3000) and dark[i] / sz[i] > .02])
        mask &= keep; arr = np.asarray(im).copy(); arr[..., 3] = np.where(mask, arr[..., 3], 0); im = Image.fromarray(arr)
    W = mask.shape[1]; boxes = []
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=3))
    for k in range(3):  # Drittel des Blatts, Teile müssen nicht zusammenhängen
        a, b = W * k // 3, W * (k + 1) // 3
        sub = mask[:, a:b].copy(); L = lab[:, a:b]; tot = sub.sum()
        for c in np.unique(L[sub]):
            cm = (L == c) & sub
            if cm.sum() < tot * .15 and (cm[:, :3].any() or cm[:, -3:].any()): sub[cm] = False
        ys, xs = np.where(sub)
        boxes.append(None if len(ys) == 0 else (ys.min(), ys.max() + 1, a + xs.min(), a + xs.max() + 1))
    return im, mask, dict(zip(VIEWS_SHEET, boxes))

base_im, base_mask, _ = parts3(f'{SRC}/base_m1.webp')
bboxes = split_cols(base_mask, 3)
BASE = {}
for v, b in zip(VIEWS_SHEET, bboxes):
    y0, y1, x0, x1 = b[0].start, b[0].stop, b[1].start, b[1].stop
    BASE[v] = dict(y0=y0, y1=y1, x0=x0, x1=x1, h=y1 - y0, m=base_mask[y0:y1, x0:x1])
hmax = max(B['h'] for B in BASE.values()); K = (CH - 4) / hmax  # Blatt -> Zelle

def row(B, f):  # Breite und Mitte der Figur in Höhe f (0 oben, 1 unten)
    r = B['m'][min(B['h'] - 1, int(f * B['h']))]; xs = np.where(r)[0]
    return (xs.max() - xs.min() + 1, B['x0'] + (xs.max() + xs.min()) / 2) if len(xs) else (0, (B['x0'] + B['x1']) / 2)
def headbox(B):
    rows = B['m'][: int(.2 * B['h'])]; xs = np.where(rows.any(axis=0))[0]
    return xs.max() - xs.min() + 1, B['x0'] + (xs.max() + xs.min()) / 2

# Ziel: (Breite, Mitte x, Oberkante y oder None, Unterkante y oder None) im Blatt des Grundkörpers
def target(kind, v):
    B = BASE[v]; H = B['h']; y = lambda f: B['y0'] + f * H
    if kind == 'head':  w, cx = headbox(B); return dict(w=w * 1.1, cx=cx, bottom=y(.285))
    if kind == 'top':   w, cx = row(B, .47); w0, _ = row(B, .3); return dict(box=(min(max(w, w0) * 1.1, (CW - 4) / K), y(.215), y(.665)), cx=cx)
    if kind == 'pants': w1, cx = row(B, .62); w2, _ = row(B, .75); return dict(box=(min(max(w1, w2) * 1.04, (CW - 6) / K), y(.555), y(.95)), cx=cx)
    if kind == 'shoes': w, cx = row(B, .975); f = 1.4 if v == 'side' else 1.15; return dict(box=(w * f, y(.875), y(1.0) + 3), cx=cx + (w * .12 if v == 'side' else 0))
    raise ValueError(kind)

def place(kind, path, bottom_only=None):
    im, mask, boxes = parts3(path, bottom_only)
    atlas = Image.new('RGBA', (CW * 3, CH), (0, 0, 0, 0))
    for i, v in enumerate(VIEWS_GAME):
        b = boxes.get(v)
        if not b: continue
        py0, py1, px0, px1 = b; part = im.crop((px0, py0, px1, py1)); pw, ph = part.size
        t = target(kind, v)
        if 'box' in t: bw, by0, by1 = t['box']; nw, nh = max(1, round(bw)), max(1, round(by1 - by0)); top = by0
        else:
            s = t['w'] / pw if 'w' in t else t['h'] / ph
            nw, nh = max(1, round(pw * s)), max(1, round(ph * s))
            top = t['top'] if 'top' in t else t['bottom'] - nh
        left = t['cx'] - nw / 2
        # Blattkoordinaten -> Zelle (gleiche Abbildung wie der Grundkörper)
        B = BASE[v]; ox = i * CW + CW / 2 - (B['x0'] + B['x1']) / 2 * K; oy = CH - 1 - B['y1'] * K
        cw_, ch_ = max(1, round(nw * K)), max(1, round(nh * K))
        atlas.alpha_composite(part.resize((cw_, ch_), Image.LANCZOS), (round(ox + left * K), round(oy + top * K)))
    atlas.save(f'{OUT}/{kind}_{os.path.basename(path).split("_",1)[1].split(".")[0]}.png')
    return atlas

def place_base():
    atlas = Image.new('RGBA', (CW * 3, CH), (0, 0, 0, 0))
    for i, v in enumerate(VIEWS_GAME):
        B = BASE[v]; part = base_im.crop((B['x0'], B['y0'], B['x1'], B['y1']))
        nw, nh = round(part.size[0] * K), round(part.size[1] * K)
        atlas.alpha_composite(part.resize((nw, nh), Image.LANCZOS), (i * CW + (CW - nw) // 2, CH - 1 - nh))
    atlas.save(f'{OUT}/base_m1.png'); return atlas

def tint(atlas, rgb):
    a = np.asarray(atlas).astype(float); out = a.copy()
    out[..., :3] = np.clip(a[..., :3] * np.array(rgb) / 255 * 1.18, 0, 255)
    return Image.fromarray(out.astype(np.uint8))

if __name__ == '__main__':
    base = place_base()
    shoes = place('shoes', f'{SRC}/shoes_boots.webp', bottom_only=.68)
    pants = place('pants', f'{SRC}/pants_baggy.webp')
    head = place('head', f'{SRC}/head_flattop.webp')
    top = place('top', f'{SRC}/top_windbreaker.webp')
    looks = [((214, 170, 90), (70, 110, 190), (150, 60, 200)), ((240, 240, 235), (40, 40, 45), (220, 40, 40)), ((214, 170, 90), (90, 140, 210), (30, 160, 150))]
    rows = []
    for sh, pa, tp in looks:
        c = base.copy()
        for layer in [tint(shoes, sh), tint(pants, pa), head, tint(top, tp)]: c.alpha_composite(layer)
        rows.append(c)
    prev = Image.new('RGBA', (CW * 3, CH * len(rows)), (255, 0, 255, 255))
    for k, r in enumerate(rows): prev.alpha_composite(r, (0, k * CH))
    prev.save(f'{OUT}/preview.png'); print('ok')
