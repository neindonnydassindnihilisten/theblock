"""Ego-Sicht: Autoblatt (art/fpcar/src/<name>.webp, 2×2: Seite, Front, Heck, oben) in vier freigestellte Ansichten zerlegen.

Aufruf aus dem Projektordner:  python3 tools/fpcar.py [name ...]
Ergebnis in art/fpcar/out/: <name>_side.webp, <name>_front.webp, <name>_rear.webp, <name>_top.webp und meta.json mit
  - paint: Grundfarbe des Lacks (zum Umfärben im Spiel)
  - prof: Höhenprofil der Seitenansicht (Motorhaube, Dach, Kofferraum als Anteil der Gesamthöhe, dazu wo die Kabine anfängt und aufhört)
"""
import colorsys, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = 'art/fpcar/src', 'art/fpcar/out'
# Blätter, bei denen eine Ansicht falsch herum liegt (Front muss in Seite und Draufsicht rechts sein)
FLIP = {'truck': ['side', 'top'], 'klammer': ['top']}
# von Hand abgelesene Zuordnung Seite -> Draufsicht, wo die automatische Suche nicht greift (Frontscheibe oben/Fuß)
# Papierlöcher oben offen lassen (Dachträger): je Blatt und Ansicht bis zu welcher Höhe (Anteil von oben)
HOLES_OPEN = {'van': {'side': .2, 'front': .16, 'rear': .16}}
TMAP_FIX = {'van': [[0, 0], [.73, .62], [.83, .75], [1, 1]]}


def cut(name):
    im = Image.open(f'{SRC}/{name}.webp').convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    paper = np.median(np.concatenate([a[:10, :10].reshape(-1, 3), a[-10:, -10:].reshape(-1, 3)]), 0)
    mx, mn = a.max(2), a.min(2)
    pap = (np.abs(a - paper).sum(2) < 42) & (mn > 196) & (mx - mn < 28)
    lab, n = ndimage.label(pap)
    sz = ndimage.sum(pap, lab, range(1, n + 1))
    big = np.zeros(n + 1, bool); big[1:] = sz > 120
    fg = ~big[lab]
    fg = ndimage.binary_opening(fg, iterations=1)
    # die vier großen Teile
    lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=4))
    sz = ndimage.sum(fg, lab, range(1, n + 1))
    ids = (np.argsort(sz)[::-1][:4] + 1)
    parts = {}
    for i in ids:
        ys, xs = np.nonzero(lab == i)
        cy, cx = ys.mean() / h, xs.mean() / w
        key = ('side' if cx < .5 else 'front') if cy < .5 else ('rear' if cx < .5 else 'top')
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        m = (lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1]
        m0 = m
        m = ndimage.binary_fill_holes(m)
        rgbc = a[y0:y1, x0:x1]
        cutY = None
        if key in ('side', 'front', 'rear'):
            # Papierstreifen unter dem Auto (vom gezeichneten Schatten eingeschlossen) nicht auffüllen; darunter liegt der Schatten
            holes = m & ~m0
            hl, hn = ndimage.label(holes)
            hh_ = m.shape[0]
            pap_ = (rgbc.min(2) > 196) & (rgbc.max(2) - rgbc.min(2) < 30)
            for j in range(1, hn + 1):
                ys_, xs_ = np.nonzero(hl == j)
                if len(ys_) < 40 or ys_.mean() < hh_ * .68: continue
                if pap_[ys_, xs_].mean() < .6: continue
                m[ys_, xs_] = False
                cutY = max(cutY or 0, ys_.max())
            if cutY is not None:
                m[cutY + 2:] = False
        lim = HOLES_OPEN.get(name, {}).get(key)
        if lim:
            holes = m & ~m0
            hl, hn = ndimage.label(holes)
            pap2 = (rgbc.min(2) > 200) & (rgbc.max(2) - rgbc.min(2) < 30)
            for j in range(1, hn + 1):
                ys_, xs_ = np.nonzero(hl == j)
                if ys_.mean() < m.shape[0] * lim and pap2[ys_, xs_].mean() > .6:
                    m[ys_, xs_] = False
        # heller Papierrand um das Auto wegknabbern (bis 4 px, nur von außen her, stoppt an der dunklen Kontur)
        # gezeichneten Bodenschatten abschneiden: der Schatten ist breiter als die Reifen darüber.
        # Von unten her die schmalste Zeile im unteren Drittel suchen; ist darunter alles deutlich breiter, ab dort weg.
        if key in ('side', 'front', 'rear') and cutY is None:
            hh_ = m.shape[0]
            wd = m.sum(1).astype(float)
            y0_ = int(hh_ * .62)
            seg = wd[y0_:]
            if len(seg) > 4 and seg.max() > 0:
                ym = y0_ + int(np.argmin(np.where(seg > 0, seg, 1e9)))
                below = wd[ym + 1:]
                if len(below) and below.max() > wd[ym] * 1.07:
                    m[ym + 2:] = False
        # Papier, das jetzt von außen erreichbar ist (zwischen den Rädern), und heller Rand: von außen her wegknabbern
        paper_ = (rgbc.min(2) > 205) & (rgbc.max(2) - rgbc.min(2) < 26)
        # tief nur unten (Papier zwischen den Rädern); oben wäre es helles Glas oder weißer Lack an der Kante
        paper_[:int(m.shape[0] * .55)] = False
        loose = (rgbc.min(2) > 188) & (rgbc.max(2) - rgbc.min(2) < 40)
        for it in range(60):
            bg = ~m
            rim = m & ndimage.binary_dilation(bg) & (loose if it < 4 else paper_)
            if not rim.any(): break
            m = m & ~rim
        # unten (Schattenband zwischen den Reifen): auch graue Schraffur von außen her weg, stoppt an Reifen und Konturen
        if key in ('side', 'front', 'rear'):
            hh_ = m.shape[0]
            low = np.zeros_like(m); low[int(hh_ * .8):] = True
            grey = low & (rgbc.min(2) > 135) & (rgbc.max(2) - rgbc.min(2) < 34)
            for it in range(40):
                rim = m & ndimage.binary_dilation(~m) & grey
                if not rim.any(): break
                m = m & ~rim
        m = ndimage.binary_opening(m, iterations=1)
        if key in ('side', 'front', 'rear'):
            # leere Zeilen unten (wo der Schatten war) abschneiden, damit das Auto auf dem Boden steht
            rr_ = np.nonzero(m.any(1))[0]
            if len(rr_) and rr_.max() + 1 < m.shape[0]:
                y1 = y0 + rr_.max() + 1; m = m[:rr_.max() + 1]
        crop = im.crop((x0, y0, x1, y1)).convert('RGBA')
        crop.putalpha(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))
        if key in FLIP.get(name, []):
            crop = crop.transpose(Image.FLIP_LEFT_RIGHT); m = m[:, ::-1]
        parts[key] = (crop, m)
    os.makedirs(OUT, exist_ok=True)
    for k, (c, m) in parts.items():
        c.save(f'{OUT}/{name}_{k}.webp', quality=88, method=6)
    # Lackfarbe: häufigster satter Farbton in der Seitenansicht
    side, sm = parts['side']
    s = np.asarray(side.convert('RGB')).astype(float) / 255
    px = s[sm]
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px[::7]])
    sat = hsv[(hsv[:, 1] > .3) & (hsv[:, 2] > .35)]
    hist, edges = np.histogram(sat[:, 0], bins=36, range=(0, 1))
    hue = (edges[hist.argmax()] + edges[hist.argmax() + 1]) / 2
    sel = sat[np.abs(((sat[:, 0] - hue + .5) % 1) - .5) < .05]
    paint = colorsys.hsv_to_rgb(hue, float(np.median(sel[:, 1])), float(np.median(sel[:, 2])))
    # Höhenprofil: je Spalte die oberste Kante, als Anteil der Gesamthöhe (0 = Boden, 1 = Dach)
    hh, ww = sm.shape
    top = np.array([np.argmax(sm[:, x]) if sm[:, x].any() else hh for x in range(ww)])
    prof = 1 - top / hh
    f = lambda u0, u1: float(np.median(prof[int(ww * u0):int(ww * u1)]))
    hood, trunk, roof = f(.78, .95), f(.04, .18), float(prof.max())
    mid_f, mid_r = (hood + roof) / 2, (trunk + roof) / 2
    xs = np.arange(ww) / ww
    cab0 = float(xs[(prof > mid_r) & (xs < .6)].min()) if ((prof > mid_r) & (xs < .6)).any() else .3
    cab1 = float(xs[(prof > mid_f) & (xs > .4)].max()) if ((prof > mid_f) & (xs > .4)).any() else .7
    # Draufsicht an die Seitenansicht anpassen: Frontscheibe und Heckscheibe in beiden Ansichten suchen,
    # daraus eine stückweise lineare Zuordnung Seite -> Draufsicht (tmap), damit Scheiben auf der Haut dort liegen, wo das Profil steigt
    tmap = [[0, 0], [1, 1]]
    try:
        roofv = float(np.percentile(prof[int(ww * .3):int(ww * .7)], 70))  # Dach ohne Taxischild, Blaulicht, Antenne
        def rise(x_from, step, base):
            # vom Ende her: wo steigt das Profil über base + 25 % bzw. 85 % bis zum Dach
            xs_ = range(x_from, -1, -1) if step < 0 else range(x_from, ww)
            lo = hi = None
            for x in xs_:
                v = prof[x]
                if lo is None and v > base + .25 * (roofv - base): lo = x
                if v > base + .85 * (roofv - base): hi = x; break
            return lo, hi
        fb, ft = rise(ww - 1, -1, hood)      # Frontscheibe: Fuß (an der Haube) und oben (am Dach)
        rb, rt = rise(0, 1, trunk)           # Heckscheibe
        tp, tm = parts['top']
        ta = np.asarray(tp.convert('RGB')).astype(float)
        th_, tw_ = tm.shape
        band = slice(int(th_ * .28), int(th_ * .72))
        mx_, mn_ = ta.max(2), ta.min(2)
        glass = (mx_ < 120) & ((mx_ - mn_) < 40) & tm
        gcol = glass[band].mean(0)
        def run(lo_, hi_):
            idx = [x for x in range(int(tw_ * lo_), int(tw_ * hi_)) if gcol[x] > .3]
            if len(idx) < tw_ * .03: return None
            # größter zusammenhängender Lauf
            best, cur = [], [idx[0]]
            for x in idx[1:]:
                if x - cur[-1] <= 3: cur.append(x)
                else:
                    if len(cur) > len(best): best = cur
                    cur = [x]
            if len(cur) > len(best): best = cur
            return best[0] / tw_, (best[-1] + 1) / tw_
        fg_ = run(.45, .97)
        rg_ = run(.03, .55)
        def good(pts):
            for i in range(len(pts) - 1):
                ds, dt = pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]
                if ds < .02 or dt < .02 or not (.45 < dt / ds < 2.2): return False
            return True
        rear = [[rb / ww, rg_[0]], [rt / ww, rg_[1]]] if (rg_ and rb is not None and rt is not None and rt > rb) else []
        front = [[ft / ww, fg_[0]], [fb / ww, fg_[1]]] if (fg_ and fb is not None and ft is not None and fb > ft) else []
        for cand in ([rear, front], [front], [rear]):
            pts = [[0, 0]] + [q for part in cand for q in part] + [[1, 1]]
            if len(pts) > 2 and good(pts):
                tmap = [[round(a_, 3), round(b_, 3)] for a_, b_ in pts]; break
    except Exception as e:
        print('tmap', name, e)
    tmap = TMAP_FIX.get(name, tmap)
    meta = {'tmap': tmap, 'paint': [round(v * 255) for v in paint], 'hood': round(hood, 3), 'trunk': round(trunk, 3), 'cab0': round(cab0, 3), 'cab1': round(cab1, 3),
            'aspect': round(hh / ww, 4), 'sizes': {k: list(c.size) for k, (c, m) in parts.items()}}
    return meta


def main():
    names = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.webp'))
    path = OUT + '/meta.json'
    meta = json.load(open(path)) if os.path.exists(path) else {}
    for n in names:
        meta[n] = cut(n)
        print(n, meta[n])
    json.dump(meta, open(path, 'w'), indent=1)


if __name__ == '__main__':
    main()
