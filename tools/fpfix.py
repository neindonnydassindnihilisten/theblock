"""Kleine Handkorrekturen an Quellbildern der Ego-Hände vor fpcut.py (z. B. Schraffur-Flecken im Papier wegmalen).
   python3 tools/fpfix.py folie_b [folie_b_eklig]"""
import sys, os
from PIL import Image, ImageDraw
SRC = os.path.join(os.path.dirname(__file__), '..', 'art', 'fp', 'src')
FIX = {'folie_b': [(640, 405), (768, 405), (768, 573), (708, 573), (676, 550), (640, 522)]}
for n in sys.argv[1:]:
    base = n.replace('_eklig', '')
    if base not in FIX: continue
    p = os.path.join(SRC, n + '.webp'); im = Image.open(p).convert('RGB')
    paper = im.getpixel((740, 30))
    ImageDraw.Draw(im).polygon(FIX[base], fill=paper)
    im.save(p, quality=95); print('fix', n, paper)
