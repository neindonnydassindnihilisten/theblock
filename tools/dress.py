"""Kleidung als Differenz zum Grundkörper: Das Teil wurde auf dem Grundkörper angezogen (gleiches Blatt),
übrig bleibt nur, was sich geändert hat. Hals, Hände usw. bleiben Körper.
Aufruf: python3 dress.py basis.webp angezogen.webp ausgabe.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def bg_mask(b):
    light = (b.min(axis=2) > 232) & ((b.max(axis=2) - b.min(axis=2)) < 22)
    lab, n = ndimage.label(light); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(edge))
def layer(base_path, dressed_path, thr=34, garment=True):
    b = np.asarray(Image.open(base_path).convert('RGB')).astype(int)
    d = Image.open(dressed_path).convert('RGB')
    if d.size != (b.shape[1], b.shape[0]): d = d.resize((b.shape[1], b.shape[0]), Image.LANCZOS)
    d = np.asarray(d).astype(int)
    diff = np.abs(d - b).max(axis=2)
    m = ndimage.median_filter(diff > thr, size=3)
    m = ndimage.binary_closing(m, iterations=2)
    # kleine Löcher füllen (Schraffur-Lücken), große Löcher (Kragen, Hals) bleiben frei
    holes = ndimage.binary_fill_holes(m) & ~m
    lab, n = ndimage.label(holes)
    if n:
        sz = ndimage.sum(holes, lab, range(1, n + 1)); m |= np.isin(lab, [i + 1 for i, v in enumerate(sz) if v < 120])
    lab, n = ndimage.label(m)
    if n:
        sz = ndimage.sum(m, lab, range(1, n + 1)); m &= np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 150])
    # Löcher im Teil: dort, wo sich das Bild wenigstens leicht verändert hat (hellgrau über Weiß), gehört es dazu
    reg = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=8))
    m |= reg & ndimage.median_filter(diff > 12, size=5) & ~bg_mask(b)
    # Wo der Grundkörper weißes Unterhemd/Shorts trägt und das Teil drumherum liegt, gehört es zum Teil
    # (helle Kleidung über Weiß ergibt sonst Löcher). Hals und Haut bleiben frei.
    bw = (b.min(axis=2) > 200) & ((b.max(axis=2) - b.min(axis=2)) < 30)
    region = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=14))
    if garment: m |= region & bw & ~bg_mask(b)
    # weiche Kante
    a = ndimage.gaussian_filter(m.astype(float), .7)
    out = np.dstack([d, np.clip(a * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')
if __name__ == '__main__':
    layer(sys.argv[1], sys.argv[2]).save(sys.argv[3]); print(sys.argv[3])
