"""Materialien aus den gemalten Kiez-Stücken ernten (neue Bauweise, 10.11.).

  python3 tools/kiezernte.py            schreibt art/kiezernte/out/*.webp + meta.json, Übersicht test/ernte.png

Die 49 gemalten Stücke (art/kiezmal/src, 25,6 px je Feld) taugen nicht als Karte - das Modell trifft die
Geometrie nicht - aber als Materialquelle sind sie Gold: dieselbe Hand, derselbe Strich, der Stil, den der
Projektinhaber mag. Für jede Fläche des Farbplans (Ziegeldach, Schiefer, Hof, Gehweg, Wiese ...) wird in allen
Stücken das größte Quadrat gesucht, das ganz in so einer Fläche liegt (mit Abstand zu den Rändern, damit keine
Tusche hineinragt), herausgeschnitten, nahtlos gemacht und als Kachel abgelegt. Fassadenbänder (die gemalten
Südwände) werden als Streifen geerntet.
"""
import json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image

sys.path.insert(0, 'tools')
import kiezmaske as K
from boden import seamless

SRC, PLAN, OUT = K.SRC, K.PLAN, 'art/kiezernte/out'
S, PXF = K.S, K.PXF
# Plan-Farbe -> Materialname, Mindestgröße (Felder), wie viele Varianten
FLAECHEN = {
    'ziegel':   ('#c0503a', 3.0, 3),
    'schiefer': ('#6a4c9c', 3.0, 3),
    'alt':      ('#7a4a2a', 2.5, 2),
    'gelb':     ('#d4b040', 2.5, 2),
    'flach':    ('#8a7a6a', 2.0, 2),
    'hof':      ('#cbb68c', 4.0, 3),
    'gehweg':   ('#b9b8b1', 3.0, 3),
    'wiese':    ('#6f9a4c', 3.0, 2),
}
WAND = '#f2c79a'


def hx(c): return np.array(K.hx(c))


def plaene():
    for Y in K.GRID:
        for X in K.GRID:
            nm = f'k_{X}_{Y}_w'
            if not (os.path.exists(f'{SRC}/{nm}.webp') and os.path.exists(f'{PLAN}/{nm}.png')): continue
            pa = np.asarray(Image.open(f'{PLAN}/{nm}.png').convert('RGB').resize((S, S), Image.NEAREST)).astype(int)
            im = np.asarray(Image.open(f'{SRC}/{nm}.webp').convert('RGB').resize((S, S), Image.LANCZOS)).astype(float)
            yield nm, pa, im


def quadrate(maske, seite_px, n, lum):
    """die n ruhigsten Quadrate fester Seitenlänge ganz in der Maske: (y, x, halbe Seite, Unruhe).
    Ruhig heißt: wenig grobe Struktur (Grate, Walme, Schattenkanten) - Kacheln brauchen gleichmäßige Fläche,
    die Form macht der Code."""
    h = int(seite_px / 2)
    ok = ndimage.binary_erosion(maske, structure=np.ones((2 * h + 1, 2 * h + 1)))
    if not ok.any(): return []
    gl = ndimage.gaussian_filter(lum, 5)
    gy, gx = np.gradient(gl)
    unruhe = ndimage.uniform_filter(np.hypot(gx, gy), 2 * h)
    unruhe[~ok] = np.inf
    out = []
    for _ in range(n):
        cy, cx = np.unravel_index(unruhe.argmin(), unruhe.shape)
        if not np.isfinite(unruhe[cy, cx]): break
        out.append((int(cy), int(cx), h, float(unruhe[cy, cx])))
        unruhe[max(0, cy - 2 * h):cy + 2 * h, max(0, cx - 2 * h):cx + 2 * h] = np.inf
    return out


def gerade(im, lum, cy, cx, h):
    """Ziegelreihen waagerecht drehen: Hauptrichtung des Helligkeitsgefälles (Strukturtensor), dann so drehen,
    dass sie senkrecht steht - die Reihen liegen quer dazu. Der Code dreht die Kachel später je Haus."""
    H = int(h * 1.5)
    if cy - H < 0 or cx - H < 0 or cy + H > im.shape[0] or cx + H > im.shape[1]: return None
    l = ndimage.gaussian_filter(lum[cy - h:cy + h, cx - h:cx + h], 1.2)
    gy, gx = np.gradient(l)
    jxx, jyy, jxy = (gx * gx).mean(), (gy * gy).mean(), (gx * gy).mean()
    phi = .5 * np.degrees(np.arctan2(2 * jxy, jxx - jyy))           # Richtung des Gefälles
    r = ((90 - phi + 45) % 90) - 45                                  # kleinste Drehung, die es senkrecht stellt
    big = Image.fromarray(im[cy - H:cy + H, cx - H:cx + H].clip(0, 255).astype('uint8')).rotate(-r, resample=Image.BICUBIC)
    a = np.asarray(big).astype(float)
    return a[H - h:H + h, H - h:H + h]


def main():
    os.makedirs(OUT, exist_ok=True)
    kand = {k: [] for k in FLAECHEN}
    waende = []
    for nm, pa, im in plaene():
        lum = im @ [.3, .59, .11]
        for k, (col, mind, _) in FLAECHEN.items():
            m = np.abs(pa - hx(col)).sum(2) < 30
            m = ndimage.binary_erosion(m, iterations=int(PXF * .7))      # Abstand zu Tusche und Nachbarflächen
            for cy, cx, h, u in quadrate(m, mind * PXF, 2, lum):
                q = gerade(im, lum, cy, cx, h) if k in ('ziegel', 'schiefer', 'alt', 'gelb') else im[cy - h:cy + h, cx - h:cx + h]
                if q is None: continue
                kand[k].append((-u, h, nm, q))
        # Fassadenbänder: Wandfarbe im Plan, Zeilen zusammenhängend
        mw = np.abs(pa - hx(WAND)).sum(2) < 30
        lab, nb = ndimage.label(mw)
        for i in range(1, nb + 1):
            ys, xs = np.where(lab == i)
            hgt, wid = ys.max() - ys.min(), xs.max() - xs.min()
            if hgt < PXF * .9 or wid < PXF * 5: continue
            # nur Bänder, die wirklich rechteckig gefüllt sind (keine schrägen)
            if (lab[ys.min():ys.max(), xs.min():xs.max()] == i).mean() < .85: continue
            y0, y1 = ys.min() + 2, ys.max() - 1; x0, x1 = xs.min() + int(PXF * .4), xs.max() - int(PXF * .4)
            waende.append((wid, nm, im[y0:y1, x0:x1]))
    meta = {}
    zeilen = []
    for k, (col, mind, n) in FLAECHEN.items():
        L = sorted(kand[k], key=lambda t: t[0], reverse=True)        # ruhigste zuerst
        gew = []
        for u, h, nm, q in L:
            if any(nm == o[2] for o in gew): continue
            r_, g_, b_ = q.reshape(-1, 3).mean(0)              # Farbe muss zur Dachart passen (das Modell malt nicht jedes Dach wie geplant)
            if k == 'ziegel' and not r_ > g_ + 30: continue
            if k == 'gelb' and not (r_ > b_ + 40 and g_ > b_ + 20): continue
            if k == 'schiefer' and not b_ >= r_ - 10: continue
            gew.append((u, h, nm, q))
            if len(gew) == n: break
        for j, (u, h, nm, q) in enumerate(gew):
            felder = 2 * h / PXF
            a = seamless(q.copy(), .14)
            img = Image.fromarray(a.clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS)
            name = f'{k}{j}'
            img.save(f'{OUT}/{name}.webp', quality=86, method=6)
            meta[name] = dict(art=k, felder=round(felder, 2), quelle=nm)
            zeilen.append((name, img.resize((128, 128)), f'{k} {felder:.1f}F {nm[2:-2]}'))
            print(f'{name:10s} {felder:4.1f} Felder aus {nm}')
    # Wände: nach Breite, höchstens 8
    waende.sort(key=lambda t: -t[0])
    geww = []
    for wid, nm, band in waende:
        if sum(nm == o[1] for o in geww) >= 2: continue
        geww.append((wid, nm, band))
        if len(geww) == 8: break
    for j, (wid, nm, band) in enumerate(geww):
        img = Image.fromarray(band.clip(0, 255).astype('uint8'))
        name = f'wand{j}'
        img.save(f'{OUT}/{name}.webp', quality=90, method=6)
        meta[name] = dict(art='wand', felder=round(band.shape[1] / PXF, 2), hoehe=round(band.shape[0] / PXF, 2), quelle=nm)
        zeilen.append((name, img.resize((128, max(8, int(128 * band.shape[0] / band.shape[1])))), f'Wand {band.shape[1] / PXF:.1f}x{band.shape[0] / PXF:.1f}F {nm[2:-2]}'))
        print(f'{name:10s} {band.shape[1] / PXF:4.1f} x {band.shape[0] / PXF:.1f} Felder aus {nm}')
    json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)
    # Übersicht
    from PIL import ImageDraw
    cols = 6; rows = (len(zeilen) + cols - 1) // cols
    ov = Image.new('RGB', (cols * 140, rows * 160), (245, 243, 238)); d = ImageDraw.Draw(ov)
    for i, (name, im, txt) in enumerate(zeilen):
        x, y = (i % cols) * 140 + 6, (i // cols) * 160 + 6
        ov.paste(im, (x, y)); d.text((x, y + 132), txt, fill=(20, 20, 20))
    ov.save('test/ernte.png'); print('Übersicht: test/ernte.png')


if __name__ == '__main__':
    main()
