# Vorbild: SB12, SB15 – Probebilder für „Karte 3 als Geometrie“ (Hilfswerkzeug, keine Formregel)
"""Bilder von oben: links Stand A (Felder in den Farben des Flächenplans, Grundstücksgrenzen), rechts ein Geometrie-Stand (Vielecke).
Aufruf: python3 tools/karte3/geo_bild.py <stand.json> <ordner> name:x:y:halbe_breite[:vorbild.png[:Text]] …   (ohne Stellen: ganze Stadt)
Blöcke ohne Grundstücke werden schraffiert, wenn der Stand Grundstücke hat (Probe)."""
import os, sys, json
import numpy as np, shapely
from shapely.geometry import Polygon
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); sys.path.insert(0, 'tools/karte3')
import boden_formen as BFo
K = json.load(open('art/karte3/karte.json')); N = 768; M = 3.0
FARBE = {u['code']: tuple(np.array(u['farbe']) / 255) for u in K['nutzungen']}
FARBE.update({8: (.94, .91, .86), 20: (.53, .52, .51), 21: (.80, .78, .72), -1: (1, 0, 1)})
FG, FS, FW, FB = (.65, .70, .54), (.55, .55, .54), (.55, .65, .71), (.47, .44, .41)

def alt(ax, x0, y0, x1, y1):
    T = BFo._rle(K['t'], N); NU = BFo._rle(K['nutzung'], N); im = np.ones((N, N, 3))
    im[np.isin(T, (1, 2))] = FS; im[T == 3] = FG; im[T == 4] = FW; im[T == 5] = FB
    for c, f in FARBE.items():
        if c > 8: im[(T == 8) & (NU == c)] = f
    im[(T == 8) & (NU == 0)] = FARBE[8]
    ax.imshow(im, extent=(0, N * M, N * M, 0), interpolation='nearest')
    for g in K['grundstuecksgrenzen']: ax.plot([g[0], g[2]], [g[1], g[3]], color=(.25, .2, .15), lw=.5)

def neu(ax, D):
    def zeichne(ps, f, ec='none', lw=0):
        for q in ps:
            P = Polygon(q[0], q[1:]) if isinstance(q[0][0], list) else Polygon(q)
            for t in BFo._teile(shapely.make_valid(P)):
                from matplotlib.path import Path as MPath; from matplotlib.patches import PathPatch
                ringe = [np.array(t.exterior.coords)] + [np.array(h.coords)[::-1] for h in t.interiors]
                codes = np.concatenate([[MPath.MOVETO] + [MPath.LINETO] * (len(r) - 2) + [MPath.CLOSEPOLY] for r in ringe])
                ax.add_patch(PathPatch(MPath(np.concatenate(ringe), codes), fc=f, ec=ec, lw=lw))     # mit Löchern
    ax.set_facecolor('white')
    zeichne(D['strassenraum'], FS); zeichne(D['wasser'], FW); zeichne(D['bahn'], FB); zeichne(D['gruen'], FG, (.3, .4, .25), .4)
    for b in D['bloecke']: zeichne(b['p'], FARBE.get(b['nutzung'], (1, 0, 1)), (.15, .1, .05), .6)
    for x0, y0, x1, y1 in D.get('linien', []): ax.plot([x0, x1], [y0, y1], color=(.25, .2, .15), lw=.5)

def bild(D, datei, x0, y0, x1, y1, titel='', vorbild=None):
    n = 3 if vorbild else 2
    fig, axs = plt.subplots(1, n, figsize=(8 * n, 8 * (y1 - y0) / (x1 - x0) + .6), dpi=110)
    alt(axs[0], x0, y0, x1, y1); neu(axs[1], D)
    if D.get('grundstuecke'):                                              # Blöcke ohne Teilung (außerhalb der Probe) schraffiert
        ids = {g['block'] for g in D['grundstuecke']}
        for b in D['bloecke']:
            if b['id'] in ids or b.get('platz') or b['nutzung'] in (34, 35, 39): continue
            for q in b['p']:
                axs[1].add_patch(MP(np.array(q[0]), closed=True, fc='none', ec=(.5, .5, .5), hatch='///', lw=0))
    for ax, t in zip(axs, ('Stand A (Felder)', 'Geometrie (Vielecke)')):
        ax.set_xlim(x0, x1); ax.set_ylim(y1, y0); ax.set_aspect('equal'); ax.set_title(t + ' ' + titel, fontsize=10); ax.tick_params(labelsize=6)
    if vorbild:
        datei_v, text = vorbild
        axs[2].imshow(plt.imread(datei_v)); axs[2].set_title('Vorbild: ' + text, fontsize=10); axs[2].axis('off')
    fig.tight_layout(); fig.savefig(datei); plt.close(fig)

if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); aus = sys.argv[2]; os.makedirs(aus, exist_ok=True)
    stellen = sys.argv[3:] or ['stadt:1152:1152:1152']
    for s in stellen:
        teile = s.split(':'); n, x, y, h = teile[:4]; x, y, h = float(x), float(y), float(h)
        vb = (teile[4], teile[5] if len(teile) > 5 else os.path.basename(teile[4])) if len(teile) > 4 else None     # name:x:y:h[:vorbild.png[:Text]]
        bild(D, os.path.join(aus, n + '.png'), x - h, y - h, x + h, y + h, n, vb); print(n)
