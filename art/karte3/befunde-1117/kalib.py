# Bildschirmfoto -> Weltkoordinaten: Maßstab und Versatz über den Straßenraum suchen (Draufsicht, Kamera senkrecht, Norden oben)
import sys, json, re, numpy as np, shapely
sys.path.insert(0, '/home/claude/theblock/tools/karte3')
from PIL import Image
import geo_boden as GB
D = json.load(open('/home/claude/theblock/art/karte3/geo/stand-l2.json'))
S = GB.vv(D['strassenraum']); shapely.prepare(S)
FELD = json.load(open('/home/claude/werkzeug/l3b/felder.json'))
def lade(name):
    im = np.asarray(Image.open('/home/claude/eingang/z1741/b/%s.png' % name).convert('RGB')).astype(float)
    return im
def maske(im):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx = im.max(-1); mn = im.min(-1)
    grau = (mx - mn < 14) & (mx > 110) & (mx < 215)          # Fahrbahn und Gehweg (grau bis hellgrau), nicht Linien
    return grau
def kalib(name, schritt=14):
    im = lade(name); H, W = im.shape[:2]; f = W / 2000.0
    cx, cy = 1000 * f, 701 * f; top = int(105 * f)
    m = maske(im)
    # HUD-Kästen ausblenden
    ok = np.ones_like(m); ok[:top] = False
    for (x0, y0, x1, y1) in [(15, 118, 355, 270), (805, 118, 1195, 180), (1645, 118, 1985, 245), (15, 1160, 735, 1285), (1660, 385, 1985, 1285), (1660, 1235, 1985, 1285), (610, 185, 1390, 415)]:
        ok[int(y0 * f):int(y1 * f), int(x0 * f):int(x1 * f)] = False
    ys, xs = np.mgrid[top:H:schritt, 0:W:schritt]; sel = ok[ys, xs]; px = xs[sel]; py = ys[sel]; mv = m[ys, xs][sel]
    fx, fy = FELD[name]; X0 = fx * 3 + 1.5; Y0 = fy * 3 + 1.5
    best = None
    for s in np.arange(0.05, 0.40, 0.005):
        for dx in (0,):
            for dy in (0,):
                wx = X0 + dx + (px - cx) / f * s; wy = Y0 + dy + (py - cy) / f * s
                r = shapely.contains_xy(S, wx, wy)
                iou = (r & mv).sum() / max((r | mv).sum(), 1)
                if best is None or iou > best[0]: best = (iou, s, dx, dy)
    # fein
    iou, s0, dx0, dy0 = best
    for s in np.arange(s0 - .006, s0 + .0065, .002):
        for dx in np.arange(dx0 - 1.5, dx0 + 1.6, .5):
            for dy in np.arange(dy0 - 1.5, dy0 + 1.6, .5):
                wx = X0 + dx + (px - cx) / f * s; wy = Y0 + dy + (py - cy) / f * s
                r = shapely.contains_xy(S, wx, wy); i_ = (r & mv).sum() / max((r | mv).sum(), 1)
                if i_ > best[0]: best = (i_, s, dx, dy)
    return dict(iou=round(float(best[0]), 3), s=round(float(best[1]), 4), x0=X0 + best[2], y0=Y0 + best[3])
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(2) as pl: r = pl.map(kalib, sys.argv[1:])
    out = dict(zip(sys.argv[1:], r))
    for n in out: print(n, out[n], flush=True)
    json.dump(out, open('/home/claude/arbeit/l3b/kalib.json', 'w'), indent=1)
