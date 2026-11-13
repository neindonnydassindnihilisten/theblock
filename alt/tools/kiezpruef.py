"""Kiez-Karte durchgehen (V56): sucht Ungereimtheiten zwischen Grundriss, gemaltem Bild und Spielregeln.

  python3 tools/kiezpruef.py          Bericht auf der Konsole + Karte art/kiez/pruef.png

Geprüft wird:
  1  Fahrspuren, die über feste Felder laufen (Autos würden durch Häuser fahren)
  2  gemaltes Haus auf Straße, Brücke oder Wasser (Autos fahren drüber)
  3  feste Felder auf der Fahrbahn (Straße blockiert)
  4  Läden, Telefone, Haltestellen in oder unter einem Haus
  5  begehbare Flächen ohne Verbindung zum Rest (zugemalte Durchfahrten)
  6  Straßen, die zu schmal für ein Auto sind
  7  begehbare Felder, die überwiegend unter gemaltem Dach liegen (man steht auf dem Dach)
"""
import json, os, math
import numpy as np
from scipy import ndimage
from PIL import Image

D = json.load(open('art/kiez/kiez.json'))
W = D['w']
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
MASKE, BILD = 'art/kiezmal/maske/anteil.npy', 'art/kiezmal/maske/bild.npy'


def un(r):
    o = []
    for k in range(0, len(r), 2): o += [r[k]] * r[k + 1]
    return np.array(o).reshape(W, W)


def flecken(m, mind=1):
    """zusammenhängende Flecken, größte zuerst: (Größe, x, y)"""
    lab, n = ndimage.label(m)
    if not n: return []
    gr = ndimage.sum(m, lab, range(1, n + 1))
    out = []
    for i in np.argsort(gr)[::-1]:
        if gr[i] < mind: break
        ys, xs = np.where(lab == i + 1)
        out.append((int(gr[i]), int(xs.mean()), int(ys.mean())))
    return out


def zeig(name, liste, grenze=0, einheit='Felder'):
    n = sum(g for g, _, _ in liste)
    ok = n <= grenze
    print(f'{"ok  " if ok else "!!  "}{name}: {n} {einheit}')
    for g, x, y in liste[:8]:
        print(f'       {g:5d} {einheit} um {x},{y}')
    return 0 if ok else 1


def main():
    t = un(D['t'])
    # Neue Bauweise (BAU=neu, Standard): die gemalte Maske spielt keine Rolle mehr, Zeichnung = Grundfläche = Feld.
    A = np.load(MASKE) if (os.environ.get('BAU', 'neu') == 'alt' and os.path.exists(MASKE)) else np.zeros((W, W))
    B = np.load(BILD) if os.path.exists(BILD) else None
    fest = np.isin(t, (T['BUILD'], T['FENCE'], T['TREE'], T['WATER']))
    fahr = np.isin(t, (T['ROAD'], T['BRIDGE']))
    geh = np.isin(t, (T['ROAD'], T['WALK'], T['GRASS'], T['HOF'], T['SAND'], T['BRIDGE']))
    schlimm = 0
    print(f'Kiez {W}x{W}: {int(fest.sum())} feste Felder, {int(fahr.sum())} Fahrbahn, {int(geh.sum())} begehbar\n')

    # 1 Fahrspuren über feste Felder
    R = D['lanes']
    treffer = np.zeros((W, W), bool)
    for q in R:
        for j in q[6]:
            b = R[j]
            n = max(2, int(math.hypot(b[4] - q[4], b[5] - q[5]) * 3))
            for k in range(n + 1):
                x, y = q[4] + (b[4] - q[4]) * k / n, q[5] + (b[5] - q[5]) * k / n
                if 0 <= int(y) < W and 0 <= int(x) < W and fest[int(y), int(x)]: treffer[int(y), int(x)] = True
    schlimm += zeig('1 Fahrspur über festem Feld', flecken(treffer))

    # 2 Fremdes auf der geplanten Fahrbahn (Farbe je Feld gegen den Asphalt des Stücks).
    # Flächen- oder Farbverfahren über das ganze Bild versagen hier: Schieferdächer sind so
    # stark strukturiert, dass sie in winzige Flecken zerfallen, und farblich liegen sie nah
    # am Asphalt. Feldweise der Median gegen den Median aller Straßenfelder des Stücks ist robust.
    SA = 'art/kiezmal/maske/strasse_ab.npy'
    if os.path.exists(SA):
        ab2 = np.load(SA)
        schlimm += zeig('2 Fremdes auf der geplanten Fahrbahn', flecken(ab2 > 80, 4), grenze=12)

    # 3 feste Felder mitten auf der Fahrbahn
    schlimm += zeig('3 festes Feld auf der Fahrbahn', flecken(fest & fahr))

    # 4 Objekte in Häusern
    schlecht = []
    for o in D['obj']:
        x, y = o['x'], o['y']
        if fest[y, x] or A[y, x] >= .5: schlecht.append((1, x, y))
    schlimm += zeig('4 Objekt in einem Haus', schlecht, einheit='Stück')

    # 5 abgetrennte begehbare Flächen. Reine Wiesenflächen sind gewollt: tools/kiez.py macht
    # aus einem Hof, der sich nicht öffnen lässt, einen ummauerten Garten.
    lab, n = ndimage.label(geh)
    gr = ndimage.sum(geh, lab, range(1, n + 1))
    haupt = int(np.argmax(gr)) + 1
    ab = geh & (lab != haupt)
    garten = np.zeros((W, W), bool)
    for i in range(1, n + 1):
        if i == haupt: continue
        m = lab == i
        if (t[m] == T['GRASS']).all(): garten |= m
    ab &= ~garten
    print(f'    größte begehbare Fläche: {gr.max() / geh.sum() * 100:.1f} % von allem'
          f'  (dazu {int(garten.sum())} Felder ummauerter Garten, gewollt)')
    schlimm += zeig('5 begehbare Fläche ohne Verbindung', flecken(ab, 25), grenze=60)

    # 6 zu schmale Fahrbahn (Auto ist 1,6 Felder breit -> mind. 2 Felder frei quer zur Fahrt)
    schmal = np.zeros((W, W), bool)
    for y in range(1, W - 1):
        for x in range(1, W - 1):
            if not fahr[y, x]: continue
            breit_x = fahr[y, x - 1] + fahr[y, x + 1]
            breit_y = fahr[y - 1, x] + fahr[y + 1, x]
            if breit_x == 0 and breit_y == 0: schmal[y, x] = True
    schlimm += zeig('6 Fahrbahn nur ein Feld breit', flecken(schmal))

    # 7 begehbar, aber überwiegend unter gemaltem Dach
    schlimm += zeig('7 begehbares Feld unter gemaltem Dach (>=60 %)', flecken(geh & ~fahr & (A >= .6), 3), grenze=30)

    # Karte
    img = np.full((W, W, 3), 238, np.uint8)
    img[t == T['ROAD']] = (150, 150, 155); img[t == T['BRIDGE']] = (150, 150, 155)
    img[t == T['WALK']] = (208, 206, 199); img[t == T['HOF']] = (214, 196, 158)
    img[t == T['GRASS']] = (165, 198, 135); img[t == T['WATER']] = (90, 140, 190)
    img[fest] = (70, 70, 76)
    img[ab] = (255, 170, 0)
    if os.path.exists(SA): img[np.load(SA) > 80] = (255, 0, 0)
    img[treffer] = (255, 0, 255)
    img[geh & ~fahr & (A >= .6)] = (0, 180, 255)
    for o in D['obj']:
        if o['k'] == 'shop': img[o['y'], o['x']] = (255, 0, 160)
    Image.fromarray(img).resize((W * 5, W * 5), Image.NEAREST).save('art/kiez/pruef.png')
    print('\nKarte: art/kiez/pruef.png  (orange = abgetrennt, rot = Haus auf Fahrbahn, magenta = Spur im Haus, blau = begehbar unter Dach)')
    print('Ergebnis:', 'alles im Rahmen' if not schlimm else f'{schlimm} Punkt(e) auffällig')


if __name__ == '__main__':
    main()
