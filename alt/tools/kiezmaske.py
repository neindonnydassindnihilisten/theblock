"""Was ist auf dem gemalten Kiez-Stück wirklich ein Haus? (V56, Fundament)

Die gemalten Stücke (art/kiezmal/src/k_X_Y_w.webp) weichen vom Plan ab: fal malt Häuser
etwas größer, verschiebt Dächer, lässt Wände weg. Kollision und Verdeckung sollen sich aber
nach dem Bild richten ("was man sieht, ist auch da"). Dieses Werkzeug liest deshalb aus jedem
gemalten Stück eine Maske aus: 1 = Haus (Dach oder Wand), 0 = Boden.

Verfahren: Der Farbplan sagt, wo Haus und Boden ungefähr liegen. Davon werden sichere Kerne
genommen (eingeschrumpft), die gemalten Farben darin gezählt und daraus gelernt, welche
Farbe im DIESEM Stück Haus und welche Boden bedeutet. Danach wird jedes Pixel zugeordnet.

  python3 tools/kiezmaske.py probe X Y   Kontrollbild art/kiezmal/maske/probe_X_Y.png
  python3 tools/kiezmaske.py alle        alle Stücke -> art/kiezmal/maske/k_X_Y.png + Kontrollbilder
"""
import json, sys, os, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SRC, PLAN, OUT = 'art/kiezmal/src', 'art/kiezmal/plan', 'art/kiezmal/maske'
N = 28                      # Innenteil eines Stücks in Feldern
M = N + 2                   # mit Rand
S = 768                     # Kantenlänge des gemalten Stücks
PXF = S / M                 # Pixel je Feld im gemalten Stück
D = json.load(open('art/kiez/kiez.json'))
KW = .4                     # Dachversatz je Stockwerk (wie in kiezmal.py)

DACH = dict(rot='#c0503a', braun='#7a4a2a', grau='#6a4c9c', gelb='#d4b040', flach='#8a7a6a', karo='#d07ab0')
WANDC = '#f2c79a'


def hx(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def planklassen(X, Y):
    """Aus dem Farbplan: 1 = Haus (Dach/Wand), 2 = Boden, 0 = unklar (Linien, Übergänge)."""
    p = Image.open(f'{PLAN}/k_{X}_{Y}_w.png').convert('RGB').resize((S, S), Image.NEAREST)
    a = np.asarray(p).astype(int)
    bau = np.zeros(a.shape[:2], bool)
    for c in list(DACH.values()) + [WANDC]:
        bau |= (np.abs(a - np.array(hx(c))).sum(2) < 30)
    # alles, was keine Planfarbe des Hauses ist und auch nicht fast schwarz (Trennlinien), ist Boden
    dunkel = a.max(2) < 60
    kl = np.zeros(a.shape[:2], np.uint8)
    kl[bau] = 1
    kl[~bau & ~dunkel] = 2
    return kl


def maske(X, Y, frei=False):
    """Hausmaske des gemalten Stücks (True = Haus), in Bildauflösung S x S.
    frei=True: nur das, was das Bild sagt, ohne sich am Plan festzuhalten (für die Prüfung)."""
    im = Image.open(f'{SRC}/k_{X}_{Y}_w.webp').convert('RGB').resize((S, S), Image.LANCZOS)
    kl = planklassen(X, Y)
    # Jedes gemalte Haus hat eine dunkle Tuschelinie. Die trennt das Bild in Flächen;
    # jede Fläche stimmt als Ganzes ab (Haus oder Boden). So laufen die Kanten der Maske
    # genau auf den gemalten Linien und nicht quer durch Kies, der zufällig wandfarben ist.
    sil = silhouette(X, Y)
    a = np.asarray(im).astype(float)
    lum = a @ [.3, .59, .11]
    gx = ndimage.sobel(lum, 1); gy = ndimage.sobel(lum, 0)
    kante = np.hypot(gx, gy) > 42
    # Nur sehr dunkle Pixel sind Tusche. Vorher galt alles unter 70 als Linie – damit fielen
    # ganze Schieferdächer aus der Flächenerkennung heraus, und ein auf die Straße gemaltes
    # dunkles Haus blieb unsichtbar (Meldung des Projektinhabers, 10.11.).
    kante |= lum < 45
    flaeche, nf = ndimage.label(~kante)
    gross = np.bincount(flaeche.ravel(), minlength=nf + 1).astype(float)
    drin = np.bincount(flaeche[sil].ravel(), minlength=nf + 1).astype(float) / np.maximum(1, gross)
    ist_bau = drin > .6                       # Fläche liegt überwiegend im Planhaus
    boden = drin < .25
    # Rest nach Farbe: Mittelfarbe der sicheren Haus- bzw. Bodenflächen als Vergleich
    mf = np.array([ndimage.mean(a[:, :, k], flaeche, range(nf + 1)) for k in range(3)]).T
    sicher_b = ist_bau & (gross > 400); sicher_g = boden & (gross > 400)
    if sicher_b.any() and sicher_g.any():
        cb, cg = mf[sicher_b], mf[sicher_g]
        for i in np.where(~ist_bau & ~boden & (gross > 0))[0]:
            if i == 0:
                continue
            ist_bau[i] = np.abs(cb - mf[i]).sum(1).min() < np.abs(cg - mf[i]).sum(1).min()
    else:
        ist_bau |= (~boden) & (drin > .4)
    ist_bau[0] = False
    # Flächen, die fast ringsum von Haus umschlossen sind, gehören dazu (heller First, sonnige
    # Dachseite: farblich wie Sand, aber mitten im Dach). Zweimal, damit auch Ketten zugehen.
    for _ in range(2):
        bau = ist_bau[flaeche]
        rand = ndimage.binary_dilation(bau, iterations=3) & ~bau
        for i in np.unique(flaeche[rand]):
            if i == 0 or ist_bau[i] or gross[i] > (PXF * 6) ** 2:
                continue
            fl = flaeche == i
            saum = ndimage.binary_dilation(fl, iterations=3) & ~fl
            if saum.sum() and (saum & bau).sum() / saum.sum() > .72:
                ist_bau[i] = True
    m = ist_bau[flaeche]
    m |= ndimage.binary_dilation(m, iterations=2) & kante   # Tuschelinie gehört zum Haus
    if frei:
        k0 = max(1, int(PXF * .14))
        f = ndimage.binary_closing(m, iterations=k0)
        f = ndimage.binary_opening(f, iterations=k0)
        f = ndimage.binary_fill_holes(f)
        lab0, n0 = ndimage.label(f)
        if n0:
            gr0 = ndimage.sum(f, lab0, range(1, n0 + 1))
            klein0 = np.zeros(n0 + 1, bool); klein0[1:] = gr0 < (PXF * 1.5) ** 2
            f &= ~klein0[lab0]
        return im, f, kl
    # --- Plan und Bild zusammenführen ---
    # Die Flächenabstimmung allein hat Löcher in Ziegeldächern (die Ziegellinien zerlegen das
    # Dach in Krümel), der Plan allein behauptet Dachüberstände, die nicht gemalt sind.
    # Deshalb: Ausgang ist der Plan. Abgezogen wird nur, was im Bild eindeutig nach Boden
    # aussieht UND mit dem Boden außerhalb des Plans zusammenhängt. Ein Loch mitten im
    # Ziegeldach ist ziegelrot und hängt an nichts – es bleibt Haus.
    q = im.quantize(colors=64, method=Image.FASTOCTREE)
    idx = np.asarray(q).astype(int)
    sicher_boden = ~ndimage.binary_dilation(sil, iterations=int(PXF * .5))
    sicher_haus = m & ndimage.binary_erosion(sil, iterations=int(PXF * .3))
    vb = np.bincount(idx[sicher_boden].ravel(), minlength=64).astype(float) / max(1, sicher_boden.sum())
    vh = np.bincount(idx[sicher_haus].ravel(), minlength=64).astype(float) / max(1, sicher_haus.sum())
    bodenfarbe = (vb > vh * 2.0)[idx]                       # Farbe kommt klar öfter am Boden vor
    G = ndimage.binary_opening(bodenfarbe & ~m, iterations=max(1, int(PXF * .2)))
    saat = G & ~sil
    haengt = ndimage.binary_propagation(saat, mask=G)
    m = (sil & ~haengt) | m
    # Nur in der Nähe eines Planhauses darf etwas Haus sein (sonst werden Gras, Kies und
    # Markierungen mitgenommen). fal verschiebt Häuser um gut ein Feld, deshalb 2 Felder Spiel.
    m &= ndimage.binary_dilation(sil, iterations=int(PXF * 2))
    # aufräumen: kleine Löcher und Krümel weg, Kanten glätten
    k = max(1, int(PXF * .14))
    m = ndimage.binary_closing(m, iterations=k)
    m = ndimage.binary_opening(m, iterations=k)
    m = ndimage.binary_fill_holes(m)
    lab, n = ndimage.label(m)
    if n:
        gr = ndimage.sum(m, lab, range(1, n + 1))
        klein = np.zeros(n + 1, bool); klein[1:] = gr < (PXF * 1.2) ** 2
        m &= ~klein[lab]
    return im, m, kl


def haeuser(X, Y):
    """Hauspolygone des Plans, die dieses Stück berühren: (Grundfläche, Silhouette mit Dachversatz)."""
    out = []
    x0, y0 = X - 1, Y - 1
    for h in D['haus']:
        xs = [q[0] for q in h['p']]; ys = [q[1] for q in h['p']]
        if max(xs) < x0 or min(xs) > x0 + M or max(ys) < y0 - 3 or min(ys) > y0 + M:
            continue
        up = h['h'] * KW
        basis = [((q[0] - x0) * PXF, (q[1] - y0) * PXF) for q in h['p']]
        dach = [(p[0], p[1] - up * PXF) for p in basis]
        out.append((basis, dach))
    return out


def silhouette(X, Y):
    """Plan-Silhouette des Stücks: Grundfläche + versetztes Dach + Wand dazwischen."""
    hilf = Image.new('1', (S, S)); hg = ImageDraw.Draw(hilf)
    for basis, dach in haeuser(X, Y):
        hg.polygon(basis, fill=1); hg.polygon(dach, fill=1)
        for i in range(len(basis)):
            a, b = basis[i], basis[(i + 1) % len(basis)]
            c, d = dach[(i + 1) % len(dach)], dach[i]
            hg.polygon([a, b, c, d], fill=1)
    return np.asarray(hilf).astype(bool)


def probe(X, Y):
    os.makedirs(OUT, exist_ok=True)
    im, m, kl = maske(X, Y)
    px = np.asarray(im).astype(float)
    px[m] = px[m] * .55 + np.array([255, 0, 255]) * .45        # Maske als Schleier
    rand = m ^ ndimage.binary_erosion(m, iterations=2)
    px[rand] = (255, 0, 255)
    v = Image.fromarray(px.astype('uint8'))
    g = ImageDraw.Draw(v)
    for basis, dach in haeuser(X, Y):
        g.polygon(basis, outline=(0, 255, 0))
        g.polygon(dach, outline=(0, 220, 255))
    v.save(f'{OUT}/probe_{X}_{Y}.png')
    # Zahlen: wie gut deckt sich die gemalte Maske mit der Plan-Silhouette?
    pm = silhouette(X, Y)
    inter = (pm & m).sum(); uni = (pm | m).sum()
    print(f'k_{X}_{Y}: gemalt {m.mean()*100:.0f}% Haus, Plan {pm.mean()*100:.0f}%, '
          f'Überdeckung {inter/max(1,uni)*100:.0f}%, nur im Bild {(m&~pm).mean()*100:.1f}%, nur im Plan {(pm&~m).mean()*100:.1f}%')


GRID = [0, 28, 56, 84, 112, 140, 168]
W = D['w']


def alle(speichern=True):
    """Alle Stücke auswerten und zu einer Karte zusammensetzen: Anteil Haus je Feld (0..1)."""
    os.makedirs(OUT, exist_ok=True)
    anteil = np.full((W, W), -1.0)
    for Y in GRID:
        for X in GRID:
            if not os.path.exists(f'{SRC}/k_{X}_{Y}_w.webp'):
                print('fehlt k_%d_%d' % (X, Y)); continue
            _, m, _ = maske(X, Y)
            # nur der Innenteil des Stücks (ohne den einen Feld breiten Rand)
            for fy in range(N):
                y = Y + fy
                if y >= W: break
                y0, y1 = int((fy + 1) * PXF), int((fy + 2) * PXF)
                for fx in range(N):
                    x = X + fx
                    if x >= W: break
                    x0, x1 = int((fx + 1) * PXF), int((fx + 2) * PXF)
                    anteil[y, x] = m[y0:y1, x0:x1].mean()
            if speichern:
                # Maske als Bild für die Verdeckung im Spiel (Alpha = Haus), 384 px = 12,8 px je Feld
                g = (ndimage.gaussian_filter(m.astype(float), PXF * .06) * 255).clip(0, 255).astype('uint8')
                al = Image.fromarray(g, 'L').resize((384, 384), Image.LANCZOS)
                w = Image.new('RGBA', (384, 384), (255, 255, 255, 0)); w.putalpha(al)
                w.save(f'{OUT}/k_{X}_{Y}.webp', lossless=True, method=6)
            print('k_%d_%d' % (X, Y), end=' ', flush=True)
    print()
    if speichern:
        np.save(f'{OUT}/anteil.npy', anteil)
    return anteil


def pruef():
    """Karte durchgehen: Wo zeigt das gemalte Bild ein Haus, wo der Grundriss Straße, Wasser
    oder Gehweg sagt? Solche Stellen kann die Maske nicht auffangen (sie hält sich am Plan fest),
    dort fahren Autos durch gemalte Häuser."""
    K = json.load(open('art/kiez/kiez.json'))
    def un(r):
        o = []
        for k in range(0, len(r), 2): o += [r[k]] * r[k + 1]
        return np.array(o).reshape(K['w'], K['w'])
    t = un(K['t'])
    bau = np.full((K['w'], K['w']), 0.0)
    for Y in GRID:
        for X in GRID:
            if not os.path.exists(f'{SRC}/k_{X}_{Y}_w.webp'): continue
            _, f, _ = maske(X, Y, frei=True)
            for fy in range(N):
                y = Y + fy
                if y >= K['w']: break
                y0, y1 = int((fy + 1) * PXF), int((fy + 2) * PXF)
                for fx in range(N):
                    x = X + fx
                    if x >= K['w']: break
                    x0, x1 = int((fx + 1) * PXF), int((fx + 2) * PXF)
                    bau[y, x] = f[y0:y1, x0:x1].mean()
            print('.', end='', flush=True)
    print()
    np.save(f'{OUT}/bild.npy', bau)
    return bau


def strasse():
    """Was bleibt auf der geplanten Fahrbahn sichtbar?

    Seit tools/kiezmal.py die Fahrbahn aus den gemalten Stücken ausschneidet (der Motor
    zeichnet Asphalt, Bordstein und Mittellinie selbst), zählt nicht mehr, was gemalt wurde,
    sondern was davon noch zu sehen ist. Gemessen wird je Feld der Farbabstand zum Asphalt
    des Stücks, gewichtet mit der Deckkraft des Stücks. Ergebnis: maske/strasse_ab.npy."""
    K = json.load(open('art/kiez/kiez.json'))
    W = K['w']
    ab = np.zeros((W, W))
    for Y in GRID:
        for X in GRID:
            nm = f'k_{X}_{Y}_w'
            if not os.path.exists(f'art/kiezmal/out/{nm}.webp'): continue
            o = Image.open(f'art/kiezmal/out/{nm}.webp').convert('RGBA')
            Q = o.width // (N + 2)
            rgb = np.asarray(o).astype(float)[..., :3]
            al = np.asarray(o).astype(float)[..., 3] / 255
            pa = np.asarray(Image.open(f'{PLAN}/{nm}.png').convert('RGB').resize(o.size, Image.NEAREST)).astype(int)
            road = np.abs(pa - np.array([0x3b, 0x3b, 0x3d])).sum(2) < 30
            if road.sum() < Q * Q: continue
            src = np.asarray(Image.open(f'{SRC}/{nm}.webp').convert('RGB').resize(o.size, Image.LANCZOS)).astype(float)
            haus = np.zeros(road.shape, bool)
            for c in list(DACH.values()) + [WANDC]:
                haus |= np.abs(pa - np.array(hx(c))).sum(2) < 30
            weit = road & ~ndimage.binary_dilation(haus, iterations=Q * 3)
            ref = np.median(src[weit if weit.sum() > Q * Q else road].reshape(-1, 3), 0)
            d = np.abs(rgb - ref).sum(2) * al
            for fy in range(N):
                y = Y + fy
                if y >= W: break
                for fx in range(N):
                    x = X + fx
                    if x >= W: break
                    sl = (slice((fy + 1) * Q, (fy + 2) * Q), slice((fx + 1) * Q, (fx + 2) * Q))
                    if road[sl].mean() > .5: ab[y, x] = np.median(d[sl])
            print('.', end='', flush=True)
    print()
    np.save(f'{OUT}/strasse_ab.npy', ab)
    return ab


if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'strasse':
        strasse()
    elif a[1] == 'probe':
        probe(int(a[2]), int(a[3]))
    elif a[1] == 'alle':
        alle()
    elif a[1] == 'pruef':
        pruef()
