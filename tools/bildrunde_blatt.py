#!/usr/bin/env python3
# THE BLOCK – Blätter der festen Bildrunde (test/welt-bildrunde.cjs).  Aufruf: python3 tools/bildrunde_blatt.py <arbeitsordner> <stand> [<vergleichs-stand>]
# Legt art/welt/pruef/bildrunde/<stand>/blatt-N.jpg an (je 6 Standorte: Augenhöhe und von oben) und kopiert bildrunde.json dazu.
# Mit Vergleichs-Stand (muss schon dort liegen, als einzelne Bilder im Unterordner „einzeln“): Blätter vergleich-N.jpg mit beiden Ständen nebeneinander.
import sys, os, json, glob, shutil
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, STAND = sys.argv[1], sys.argv[2]; VGL = sys.argv[3] if len(sys.argv) > 3 else None
ZIEL = os.path.join(ROOT, 'art/welt/pruef/bildrunde', STAND); os.makedirs(os.path.join(ZIEL, 'einzeln'), exist_ok=True)
J = json.load(open(os.path.join(A, 'bildrunde.json'))); shutil.copy(os.path.join(A, 'bildrunde.json'), os.path.join(ZIEL, 'bildrunde.json'))
F = lambda g, s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % g, s); BW, BH = 450, 280
def klein(pfad): return Image.open(pfad).convert('RGB').resize((BW, BH), Image.LANCZOS)
for st in J['standorte']:
    for art in ('auge', 'oben'):
        q = glob.glob(os.path.join(A, 'br_%s_*_%s.png' % (st['nr'], art)))[0]; klein(q).save(os.path.join(ZIEL, 'einzeln', '%s_%s.jpg' % (st['nr'], art)), quality=82)
def blaetter(name, spalten, kopf):
    S = J['standorte']; n = 0
    for i in range(0, len(S), 6):
        teil = S[i:i + 6]; n += 1; Wd = len(spalten) * (BW + 8) + 8; im = Image.new('RGB', (Wd, 40 + len(teil) * (BH + 34)), (250, 248, 242)); d = ImageDraw.Draw(im)
        for c, t in enumerate(kopf): d.text((8 + c * (BW + 8), 10), t, font=F('Bold', 16), fill=(176, 52, 36) if 'nachher' in t or STAND in t else (40, 40, 40))
        for r, st in enumerate(teil):
            y = 40 + r * (BH + 34); d.text((8, y + 2), '%s · %s · Feld %s,%s · Boden %.1f m%s' % (st['nr'], st['n'], st['feld'][0], st['feld'][1], st['boden'], '' if st['frei'] else ' · STANDORT NICHT FREI'), font=F('SemiBold', 14), fill=(30, 30, 30))
            for c, (ordner, art) in enumerate(spalten):
                pf = os.path.join(ordner, 'einzeln', '%s_%s.jpg' % (st['nr'], art))
                if os.path.exists(pf): im.paste(Image.open(pf), (8 + c * (BW + 8), y + 24))
        im.save(os.path.join(ZIEL, '%s-%d.jpg' % (name, n)), quality=84)
    return n
n = blaetter('blatt', [(ZIEL, 'auge'), (ZIEL, 'oben')], ['%s · Augenhöhe' % STAND, '%s · von oben (75 m)' % STAND])
print('Bildrunde %s: %d Standorte, %d Blätter in %s' % (STAND, len(J['standorte']), n, os.path.relpath(ZIEL, ROOT)))
if VGL:
    V = os.path.join(ROOT, 'art/welt/pruef/bildrunde', VGL)
    m = blaetter('vergleich', [(V, 'auge'), (ZIEL, 'auge'), (V, 'oben'), (ZIEL, 'oben')], ['vorher (%s)' % VGL, 'nachher (%s)' % STAND, 'vorher von oben', 'nachher von oben'])
    print('Vergleich mit %s: %d Blätter' % (VGL, m))
