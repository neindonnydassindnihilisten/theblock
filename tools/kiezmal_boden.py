"""Maske der gemalten Häuser je Kiez-Stück, aus dem Grundriss, nach dem gemalt wurde (11.11.).
Die gemalten Stücke art/kiezmal/out/k_X_Y_w.webp enthalten Häuser mit Wand (Dach je Stockwerk um KW nach oben versetzt).
Für die 3D-Stadt wird nur der gemalte Boden gebraucht: diese Maske (weiß = Haus) schneidet die gemalten Häuser heraus.
Grundlage ist art/kiez/kiez_gemalt.json (Stand vor strasse_frei, nach dem die Stücke gemalt wurden), etwas aufgeweitet.
Aufruf: python3 tools/kiezmal_boden.py  ->  art/kiezmal/bodenmaske/k_X_Y.webp"""
import json, os, re
from PIL import Image, ImageDraw, ImageFilter
D = json.load(open('art/kiez/kiez_gemalt.json'))
N, KW, S = 28, .4, 768
PXF = S / (N + 2)
OUT = 'art/kiezmal/bodenmaske/'
os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir('art/kiezmal/out')):
    m = re.match(r'k_(\d+)_(\d+)_w\.webp$', f)
    if not m: continue
    X, Y = int(m[1]), int(m[2])
    im = Image.new('L', (S, S), 0); g = ImageDraw.Draw(im)
    for h in D['haus']:
        xs = [p[0] for p in h['p']]; ys = [p[1] for p in h['p']]
        if max(xs) < X - 2 or min(xs) > X + N + 2 or max(ys) + 1 < Y - 2 or min(ys) - h['h'] * KW > Y + N + 2: continue
        s = h['h'] * KW
        for k in range(9):
            d = s * k / 8
            g.polygon([((p[0] - X + 1) * PXF, (p[1] - d - Y + 1) * PXF) for p in h['p']], fill=255)
    im = im.filter(ImageFilter.MaxFilter(9))   # etwas aufweiten (gemalte Kanten, Dachüberstand)
    im.save(OUT + 'k_%d_%d.webp' % (X, Y), lossless=True)
print('ok')
