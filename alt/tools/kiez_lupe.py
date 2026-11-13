"""Ausschnitt der Entwurfskarte vergrößert mit Raster (Bildpunkte) und Straßenlinien – zum Abzeichnen der Häuser.
python3 tools/kiez_lupe.py x0 y0 x1 y1 aus.png [haus]"""
import sys, math
from PIL import Image, ImageDraw
sys.path.insert(0, 'tools'); import kiez
x0, y0, x1, y1 = map(int, sys.argv[1:5]); S = int(__import__("os").environ.get("S", 5))
im = Image.open('art/kiez/entwurf/4.webp').convert('RGB').crop((x0, y0, x1, y1)).resize(((x1 - x0) * S, (y1 - y0) * S), Image.LANCZOS)
g = ImageDraw.Draw(im, 'RGBA')
P = lambda p: ((p[0] - x0) * S, (p[1] - y0) * S)
for x in range((x0 // 10) * 10, x1, 10):
    g.line([P((x, y0)), P((x, y1))], fill=(255, 255, 0, 70 if x % 50 else 150), width=1)
    if x % 20 == 0: g.text((P((x, 0))[0] + 2, 2), str(x), fill=(255, 255, 0))
for y in range((y0 // 10) * 10, y1, 10):
    g.line([P((x0, y)), P((x1, y))], fill=(255, 255, 0, 70 if y % 50 else 150), width=1)
    if y % 20 == 0: g.text((2, P((0, y))[1] + 2), str(y), fill=(255, 255, 0))
for e in kiez.E:
    pts = [kiez.N[e[0]]] + list(e[3]) + [kiez.N[e[1]]]
    for o, c in ((0, (0, 255, 255, 200)), ):
        g.line([P(p) for p in pts], fill=c, width=2)
    # Gehwegkante
    w = (e[2] / 2 + (kiez.SWA if (e[0], e[1]) in kiez.ALLEE else kiez.SW)) * kiez.PX
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        for s in (-1, 1):
            g.line([P((a[0] + nx * w * s, a[1] + ny * w * s)), P((b[0] + nx * w * s, b[1] + ny * w * s))], fill=(255, 0, 255, 160), width=1)
if len(sys.argv) > 6:
    for h in kiez.haeuser():
        g.polygon([P((p[0] * kiez.PX, p[1] * kiez.PX)) for p in h['p']], outline=(255, 255, 255, 255))
im.save(sys.argv[5])
