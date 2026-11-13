"""Baukasten packen: Grundkörper und alle Ebenen (art/kit/out/L_<id>.png) in Spiel-Atlanten
(3 Zellen vorn, hinten, Seite; je 150x240) mit EINER gemeinsamen Abbildung, damit alles passgenau übereinanderliegt.
Aufruf: python3 tools/kitpack.py  -> art/kit/atlas/base_m1.webp, art/kit/atlas/<id>.webp, art/kit/atlas/kit.json"""
import os, sys, json, glob, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from sheet import cutout, split_cols, CW, CH
SRC, OUT, AT = 'art/kit/src', 'art/kit/out', 'art/kit/atlas'
os.makedirs(AT, exist_ok=True)
SHEET = ['front', 'side', 'back']; GAME = ['front', 'back', 'side']

def clean(im, mask, e=8):  # Randlinien des Blatts weg
    mask = mask.copy(); mask[:e] = 0; mask[-e:] = 0; mask[:, :e] = 0; mask[:, -e:] = 0
    a = np.asarray(im).copy(); a[..., 3] = np.where(mask, a[..., 3], 0); return Image.fromarray(a), mask
base_im, base_mask = clean(*cutout(Image.open(f'{SRC}/base_m1.webp')))
boxes = dict(zip(SHEET, split_cols(base_mask, 3)))
W = base_mask.shape[1]
# Spaltengrenzen zwischen den Ansichten (Mitte zwischen den Figuren)
xs = [(boxes['front'][1].stop + boxes['side'][1].start) // 2, (boxes['side'][1].stop + boxes['back'][1].start) // 2]
cols = {'front': (0, xs[0]), 'side': (xs[0], xs[1]), 'back': (xs[1], W)}
P = json.load(open('art/kit/parts.json'))['parts']
layers = {pid: Image.open(f'{OUT}/L_{pid}.png') for pid, _, _ in P if os.path.exists(f'{OUT}/L_{pid}.png')}

# Gemeinsamer Rahmen je Ansicht: Vereinigung aller Ebenen, Füße unten
top = {}; half = {}
for v in SHEET:
    a, b = cols[v]; by = boxes[v]; cx = (by[1].start + by[1].stop) / 2
    t = by[0].start; hw = (by[1].stop - by[1].start) / 2
    for L in layers.values():
        al = np.asarray(L)[:, a:b, 3] > 60
        if al.any():
            ys, xx = np.where(al); t = min(t, ys.min()); hw = max(hw, abs(xx.min() + a - cx), abs(xx.max() + a - cx))
    top[v] = t; half[v] = (cx, hw)
bottom = max(boxes[v][0].stop for v in SHEET)
H = bottom - min(top.values())
K = min((CH - 3) / H, min((CW - 2) / (2 * half[v][1]) for v in SHEET))
print('Maßstab', round(K, 3), 'Höhe', H)

def pack(img, crop_cols=True):
    arr = np.asarray(img.convert('RGBA'))
    atlas = Image.new('RGBA', (CW * 3, CH), (0, 0, 0, 0))
    for i, v in enumerate(GAME):
        a, b = cols[v]; sub = arr.copy(); sub[:, :a, 3] = 0; sub[:, b:, 3] = 0
        cx = half[v][0]; x0 = cx - CW / 2 / K; y0 = bottom - (CH - 1) / K
        crop = Image.fromarray(sub).crop((round(x0), round(y0), round(x0 + CW / K), round(y0 + CH / K)))
        atlas.alpha_composite(crop.resize((CW, CH), Image.LANCZOS), (i * CW, 0))
    return atlas

meta = {'cell': [CW, CH], 'parts': []}
pack(base_im).save(f'{AT}/base_m1.webp', quality=90)
for f in sorted(glob.glob(f'{SRC}/skin_m*.webp')):  # weitere Hauttöne (gleiche Geometrie)
    im, _ = clean(*cutout(Image.open(f))); n = os.path.basename(f)[5:-5]; pack(im).save(f'{AT}/base_{n}.webp', quality=90)
from scipy import ndimage
B1 = np.asarray(Image.open(f'{SRC}/base_m1.webp').convert('RGB')).astype(float)
SK = {os.path.basename(f)[5:-5]: np.asarray(Image.open(f).convert('RGB')).astype(float) for f in sorted(glob.glob(f'{SRC}/skin_m*.webp'))}
meta['skins'] = ['m1'] + list(SK)
for pid, kind, desc in P:
    if pid not in layers: continue
    pack(layers[pid]).save(f'{AT}/{pid}.webp', quality=88)
    meta['parts'].append([pid, kind])
    if kind == 'pants':  # für hängende Hosen: Löcher (Arm, Hand davor) gefüllt + Maske der Löcher
        A = np.asarray(pack(layers[pid])).copy(); m = A[..., 3] > 60; fill = A.copy(); hole = np.zeros_like(A)
        Bp = np.asarray(pack(base_im)).astype(int); bwhite = (Bp[..., :3].min(axis=2) > 185) & ((Bp[..., :3].max(axis=2) - Bp[..., :3].min(axis=2)) < 35)
        for c in range(3):
            sl = np.s_[:, c * CW:(c + 1) * CW]; mc = m[sl]
            reg = ndimage.binary_fill_holes(ndimage.binary_closing(mc, iterations=6)); h = reg & ~mc
            if h.any():
                _, (iy, ix) = ndimage.distance_transform_edt(~mc, return_indices=True)
                sub = fill[sl]; src = A[sl]; sub[h] = src[iy[h], ix[h]]; sub[h, 3] = 255
                hs = hole[sl]; hh = h & ~ndimage.binary_dilation(bwhite[sl], iterations=1); hs[hh] = (0, 0, 0, 255)
        Image.fromarray(fill).save(f'{AT}/{pid}_fill.webp', quality=88); Image.fromarray(hole).save(f'{AT}/{pid}_hole.webp', lossless=True)
    if kind == 'face':  # Gesichter enthalten Haut: je Hautton umfärben (Verhältnis neuer/alter Grundkörper)
        L = np.asarray(layers[pid]).astype(float)
        for n, Bk in SK.items():
            r = np.stack([ndimage.uniform_filter((Bk[..., c] + 8) / (B1[..., c] + 8), 7) for c in range(3)], -1)
            w = np.exp(-np.abs(L[..., :3] - B1).max(axis=2) / 45)[..., None]
            o = L.copy(); o[..., :3] = np.clip(L[..., :3] * (1 + (r - 1) * w), 0, 255)
            pack(Image.fromarray(o.astype(np.uint8))).save(f'{AT}/{pid}_{n}.webp', quality=88)
json.dump(meta, open(f'{AT}/kit.json', 'w'))
tot = sum(os.path.getsize(f) for f in glob.glob(f'{AT}/*.webp'))
print(len(meta['parts']), 'Teile,', round(tot / 1024), 'KB')
