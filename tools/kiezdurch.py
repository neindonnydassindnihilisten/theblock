"""Zugemalte Durchfahrten wieder öffnen.

  python3 tools/kiezdurch.py        sucht sie, schreibt art/kiezmal/maske/durchfahrt.npy
  python3 tools/kiezdurch.py zeig   nur anschauen, Bild test/durchfahrt.png

Hintergrund: der Grundriss (tools/kiez.py) sorgt dafür, dass jeder Hinterhof eine
Durchfahrt hat – ohne gemalte Maske sind 98,7 % der Karte am Stück begehbar. Beim Malen
hat das Modell fünf dieser Durchfahrten zugebaut, damit waren 2.414 Felder nicht mehr
erreichbar. Statt neu zu malen (das trifft die Geometrie nicht, siehe CLAUDE.md) wird die
geplante Durchfahrt aus dem gemalten Stück ausgeschnitten: darunter zeichnet das Spiel den
Hof, und von oben sieht man wieder zwischen zwei Häusern hindurch.

Gesucht wird der kürzeste Weg vom abgetrennten Hof zur Hauptfläche, der nur über Felder
läuft, die der Plan als begehbar kennt. Der Weg wird auf Durchfahrtsbreite verbreitert und
nur dort geöffnet, wo die gemalte Maske wirklich zu ist.
"""
import json, os, sys
from collections import deque
import numpy as np
from scipy import ndimage

GEH = (1, 2, 3, 8, 9, 14)          # ROAD WALK GRASS HOF BRIDGE SAND
PLAN, FERTIG = 'art/kiez/kiez_plan.json', 'art/kiez/kiez.json'
ZIEL = 'art/kiezmal/maske/durchfahrt.npy'
BREIT = 1                          # Verbreiterung des Weges in Feldern je Seite (3 Felder gesamt)


def karte(p):
    D = json.load(open(p)); W = D['w']
    o = []
    for k in range(0, len(D['t']), 2): o += [D['t'][k]] * D['t'][k + 1]
    return np.array(o).reshape(W, W)


def haupt(geh):
    lab, n = ndimage.label(geh)
    gr = ndimage.sum(geh, lab, range(1, n + 1))
    return lab, int(np.argmax(gr)) + 1, gr


def weg(frei, start, ziel):
    """kürzester Weg (Feldliste) von einem Feld der Menge start zu ziel, nur über frei"""
    W = frei.shape[0]
    vor = -np.ones((W, W), int)
    q = deque()
    for y, x in zip(*np.where(start)): q.append((y, x)); vor[y, x] = y * W + x
    while q:
        y, x = q.popleft()
        if ziel[y, x]:
            p = []
            while True:
                p.append((y, x)); v = vor[y, x]
                ny, nx = divmod(v, W)
                if (ny, nx) == (y, x): return p
                y, x = ny, nx
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            b, c = y + dy, x + dx
            if 0 <= b < W and 0 <= c < W and frei[b, c] and vor[b, c] < 0:
                vor[b, c] = y * W + x; q.append((b, c))
    return None


def main(zeig=False):
    if not os.path.exists(PLAN):
        print('Erst die Planfassung bauen:  MASKE=- ZIEL=art/kiez/kiez_plan.json python3 tools/kiez.py'); return
    tp, tf = karte(PLAN), karte(FERTIG)
    W = tp.shape[0]
    gp, gf = np.isin(tp, GEH), np.isin(tf, GEH)
    labf, hf, grf = haupt(gf)
    labp, hp, _ = haupt(gp)
    auf = np.zeros((W, W), bool)
    for k in np.argsort(grf)[::-1]:
        if k + 1 == hf or grf[k] < 25: continue
        hof = labf == k + 1
        if not (labp[hof] == hp).any():
            ys, xs = np.where(hof)
            print(f'  {int(grf[k]):5d} Felder bei {int(xs.mean())},{int(ys.mean())}: auch im Plan zu, bleibt zu')
            continue
        p = weg(gp, hof, labf == hf)
        if not p:
            print(f'  {int(grf[k]):5d} Felder: kein Weg im Plan'); continue
        m = np.zeros((W, W), bool)
        for y, x in p: m[y, x] = True
        m = ndimage.binary_dilation(m, iterations=BREIT) & gp & ~gf
        auf |= m
        ys, xs = np.where(hof)
        print(f'  {int(grf[k]):5d} Felder bei {int(xs.mean())},{int(ys.mean())}: Durchfahrt {int(m.sum())} Felder')
    print(f'insgesamt {int(auf.sum())} Felder zu öffnen')
    if zeig:
        img = np.full((W, W, 3), 238, np.uint8)
        img[np.isin(tf, (1, 9))] = (150, 150, 155); img[tf == 2] = (208, 206, 199)
        img[tf == 8] = (214, 196, 158); img[tf == 3] = (165, 198, 135)
        img[np.isin(tf, (5, 6, 7))] = (70, 70, 76)
        img[(labf != hf) & gf] = (255, 170, 0)
        img[auf] = (255, 0, 0)
        from PIL import Image
        Image.fromarray(img).resize((W * 5, W * 5), Image.NEAREST).save('test/durchfahrt.png')
        print('Bild: test/durchfahrt.png')
    else:
        np.save(ZIEL, auf)
        print('gespeichert:', ZIEL)


if __name__ == '__main__':
    main(len(sys.argv) > 1 and sys.argv[1] == 'zeig')
