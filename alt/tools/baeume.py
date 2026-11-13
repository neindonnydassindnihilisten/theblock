"""Baumblatt (4 Bäume nebeneinander auf Weiß) -> art/fassade/out/baeume.webp, 4 Zellen 192x384, Fuß unten mittig.
Aufruf: python3 tools/baeume.py"""
import sys, numpy as np
from PIL import Image
sys.path.insert(0, 'tools')
from sheet import cutout, figures, split_cols
im, mask = cutout(Image.open('art/baum/src/baeume.webp'))
boxes = figures(mask, 4)
if len(boxes) != 4: boxes = split_cols(mask, 4)
CW, CH = 192, 384
out = Image.new('RGBA', (CW * 4, CH), (0, 0, 0, 0))
for i, b in enumerate(boxes):
    part = im.crop((b[1].start, b[0].start, b[1].stop, b[0].stop))
    w, h = part.size; k = min((CH - 2) / h, (CW - 2) / w)
    part = part.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    out.alpha_composite(part, (i * CW + (CW - part.width) // 2, CH - part.height - 1))
out.save('art/fassade/out/baeume.webp', quality=82, method=6)
print('ok', [ (b[1].stop-b[1].start, b[0].stop-b[0].start) for b in boxes])
