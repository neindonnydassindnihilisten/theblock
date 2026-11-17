# Rote Markierungen im Foto -> Weltvielecke -> Grundstücke darin mit Kennzahlen
import sys, json, numpy as np, shapely
from shapely.geometry import MultiPoint, Polygon
from scipy import ndimage as ndi
from PIL import Image
sys.path.insert(0, '/home/claude/theblock/tools/karte3')
import geo_boden as GB
D = json.load(open('/home/claude/theblock/art/karte3/geo/stand-l2.json'))
GS = [(g, GB.vv(g['p'])) for g in D['grundstuecke']]
BL = {b['id']: b for b in D['bloecke']}
KAL = json.load(open('/home/claude/arbeit/l3b/kalib.json'))
def kennz(G):
    r = G.minimum_rotated_rectangle; c = np.array(r.exterior.coords)[:4]; l = sorted([np.hypot(*(c[i] - c[(i + 1) % 4])) for i in range(2)])
    P = G if G.geom_type == 'Polygon' else max(G.geoms, key=lambda t: t.area)
    p = np.array(P.exterior.coords)[:-1]; n = len(p); kanten = [np.hypot(*(p[(i + 1) % n] - p[i])) for i in range(n)]
    w = []
    for i in range(n):
        a = p[i - 1] - p[i]; b = p[(i + 1) % n] - p[i]; w.append(np.degrees(np.arccos(np.clip(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9), -1, 1))))
    return dict(flaeche=round(G.area), breite=round(l[0], 1), laenge=round(l[1], 1), ecken=n, kurz=round(min(kanten), 1), winkel=round(min(w)), fuell=round(G.area / r.area, 2))
def kreise(name):
    im = np.asarray(Image.open('/home/claude/eingang/z1741/b/%s.png' % name).convert('RGB')).astype(int); H, W = im.shape[:2]; f = W / 2000
    rot = (im[..., 0] > 200) & (im[..., 1] < 100) & (im[..., 2] < 100)
    cx, cy = 1000 * f, 701 * f; rot[int(cy - 25 * f):int(cy + 25 * f), int(cx - 25 * f):int(cx + 25 * f)] = False
    rot[:int(105 * f)] = False
    lab, n = ndi.label(ndi.binary_dilation(rot, iterations=6)); k = KAL[name]; s = k['s']
    erg = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(xs) < 300: continue
        wx = k['x0'] + (xs - cx) / f * s; wy = k['y0'] + (ys - cy) / f * s
        hull = MultiPoint(np.c_[wx, wy][::7]).convex_hull
        if hull.area < 4: continue
        drin = []
        for g, G in GS:
            if not G.intersects(hull): continue
            a = G.intersection(hull).area
            if a < 0.15 * G.area and a < 0.5 * hull.area: continue
            drin.append(dict(id=g['id'], block=g['block'], art=g['art'], nutzung=g['nutzung'], anteil=round(a / G.area, 2), **kennz(G)))
        erg.append(dict(mitte=[round(hull.centroid.x), round(hull.centroid.y)], groesse=[round(v) for v in np.ptp(np.array(hull.exterior.coords), 0)], grundstuecke=drin))
    return erg
if __name__ == '__main__':
    alle = {}
    for n in KAL:
        alle[n] = kreise(n)
        for e in alle[n]:
            print(n, e['mitte'], e['groesse'], '·', ' | '.join('%d%s b%d n%d %dm² %sx%s k%s w%s' % (g['id'], g['art'][:3], g['block'], g['nutzung'], g['flaeche'], g['breite'], g['laenge'], g['kurz'], g['winkel']) for g in e['grundstuecke']))
    json.dump(alle, open('/home/claude/arbeit/l3b/kreise.json', 'w'), ensure_ascii=False, indent=1)
