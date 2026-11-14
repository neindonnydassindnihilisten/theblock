#!/usr/bin/env python3
# THE BLOCK – Karte 3: Planbild aus den fertigen Feldern (karte.json) – mein Prüfbild und das des zweiten Prüfers.
# Aufruf: python3 tools/karte3/plan.py [aus.png]   → ganze Karte (1 Bildpunkt = 1,5 m) und Ausschnitte (Altstadt, Ostvorstadt, Platte, Hafen)
import os, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
K = json.load(open('art/karte3/karte.json')); N = K['w']; M = K['massstab_m']
T = np.zeros(N * N, np.uint8); i = 0
for k in range(0, len(K['t']), 2): T[i:i + K['t'][k + 1]] = K['t'][k]; i += K['t'][k + 1]
T = T.reshape(N, N)
FARBE = {0: (240, 236, 226), 1: (95, 95, 98), 2: (200, 196, 188), 3: (160, 196, 135), 4: (120, 165, 200), 5: (120, 90, 70), 8: (232, 214, 182), 9: (150, 150, 150)}
rgb = np.zeros((N, N, 3), np.uint8)
for t, f in FARBE.items(): rgb[T == t] = f
im = Image.fromarray(rgb).resize((N * 2, N * 2), Image.NEAREST); d = ImageDraw.Draw(im)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
AUS = {'Altstadt': (760, 1380, 1560, 2000), 'Ostvorstadt': (1600, 1150, 2250, 2000), 'Platte': (300, 60, 2000, 600), 'Hafen und Meile': (0, 1450, 760, 2050)}
for n, (x0, y0, x1, y1) in AUS.items():
    d.rectangle([x0 / M * 2, y0 / M * 2, x1 / M * 2, y1 / M * 2], outline=(200, 30, 30), width=2); d.text((x0 / M * 2 + 4, y0 / M * 2 + 4), n, font=F, fill=(200, 30, 30))
im.save(sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/plan-netz.png')
for n, (x0, y0, x1, y1) in AUS.items():
    a = Image.fromarray(rgb[int(y0 / M):int(y1 / M), int(x0 / M):int(x1 / M)]); s = 900 / max(a.size)
    a.resize((int(a.width * s), int(a.height * s)), Image.NEAREST).save('art/karte3/plan-netz-%s.png' % n.split()[0].lower())
print('Plan geschrieben')
