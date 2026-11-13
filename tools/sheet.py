"""Figurenblatt (vorn, Seite, hinten nebeneinander auf Weiß) -> freigestellter Atlas für das Spiel.
Aufruf: python3 sheet.py eingabe.png ausgabe.png [--order front,side,back]
Ausgabe: 3 Zellen nebeneinander in der Reihenfolge vorn, hinten, Seite (so erwartet es das Spiel)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
CW, CH = 150, 240  # Zelle in Pixeln, Füße unten bündig
def cutout(im):
    a = np.asarray(im.convert('RGBA')).astype(np.int16)
    rgb = a[..., :3]
    light = (rgb.min(axis=2) > 232) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 22)
    lab, n = ndimage.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # weiche Kante: einen Pixel nachfassen
    bg = ndimage.binary_erosion(bg, iterations=1) | (bg & ~ndimage.binary_dilation(~bg, iterations=1))
    # Krümel (kleine freie Flecken) wegwerfen
    lab2, n2 = ndimage.label(~bg)
    if n2:
        sz = ndimage.sum(~bg, lab2, range(1, n2 + 1))
        bg |= np.isin(lab2, [i + 1 for i, v in enumerate(sz) if v < 60])
    # heller Rand (Papierschein um die Figur) wegknabbern: helle Randpixel bis 3 px tief
    for _ in range(3):
        rim = ~bg & ndimage.binary_dilation(bg) & (rgb.min(axis=2) > 200)
        if not rim.any(): break
        bg |= rim
    out = a.copy(); out[..., 3] = np.where(bg, 0, 255)
    return Image.fromarray(out.astype(np.uint8), 'RGBA'), ~bg
def figures(mask, want=3):
    # Spalten mit Inhalt suchen, kleine Krümel ignorieren
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=6))
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1][:want] if sizes[i] > mask.sum() * 0.04]
    boxes = [ndimage.find_objects((lab == k).astype(int))[0] for k in keep]
    boxes.sort(key=lambda b: b[1].start)
    return boxes
def split_cols(mask, n):
    # Figuren berühren sich: an den dünnsten Stellen nahe der Drittel trennen
    W = mask.shape[1]; col = ndimage.uniform_filter1d(mask.sum(axis=0).astype(float), 9)
    cuts = [0]
    for k in range(1, n):
        c = W * k // n; lo, hi = c - W // 7, c + W // 7
        cuts.append(lo + int(np.argmin(col[lo:hi])))
    cuts.append(W); boxes = []
    for a, b in zip(cuts, cuts[1:]):
        sub = mask[:, a:b]
        lab, m = ndimage.label(sub)
        if m == 0: continue
        sizes = ndimage.sum(sub, lab, range(1, m + 1)); keep = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v > sizes.max() * 0.02])
        ys, xs = np.where(keep)
        boxes.append((slice(ys.min(), ys.max() + 1), slice(a + xs.min(), a + xs.max() + 1)))
    return boxes
def main():
    src, dst = sys.argv[1], sys.argv[2]
    order = 'front,side,back'
    if '--order' in sys.argv: order = sys.argv[sys.argv.index('--order') + 1]
    order = order.split(',')
    im, mask = cutout(Image.open(src))
    boxes = figures(mask, len(order))
    if len(boxes) != len(order): boxes = split_cols(mask, len(order))
    cells = dict(zip(order, boxes))
    atlas = Image.new('RGBA', (CW * 3, CH), (0, 0, 0, 0))
    hmax = max(b[0].stop - b[0].start for b in boxes)
    k = (CH - 4) / hmax  # gleicher Maßstab für alle Ansichten
    for i, v in enumerate(['front', 'back', 'side']):
        b = cells.get(v) or cells['front']
        part = im.crop((b[1].start, b[0].start, b[1].stop, b[0].stop))
        w, h = part.size; nw, nh = max(1, round(w * k)), max(1, round(h * k))
        if nw > CW - 2: s = (CW - 2) / nw; nw, nh = CW - 2, round(nh * s)
        part = part.resize((nw, nh), Image.LANCZOS)
        atlas.alpha_composite(part, (i * CW + (CW - nw) // 2, CH - nh - 1))
    atlas.save(dst, optimize=True)
    print(dst, atlas.size)
if __name__ == "__main__": main()
