"""Baukasten (V58, Blick wie GTA 2): Fassaden gerade von vorn und Dächer von oben, gemalt mit Bild A als einziger
Stilvorlage. Schneidet die fal-Vorschauen (art/baukasten/src) in das Format, das das Spiel erwartet.

  python3 tools/baukasten.py

Fassaden -> art/fassade/out/kiez_<name>.webp: 768 x 384, 4 Felder x 2 Stockwerke zu je 192 px,
oben das Obergeschoss, unten das Erdgeschoss in der Reihenfolge Laden, Tür, Fenster, Fenster (wie FPFAS_DEF).
Dächer  -> art/dach/out/<name>_neu.webp: 512 x 512, nahtlos.

Je Blatt steht unten im SCHNITT, wo die Felder liegen (aus dem Bild abgelesen): x-Bereich der 4 Felder, Zeile des
Gesimses zwischen den Stockwerken und welche Spalte im Erdgeschoss Laden, Tür und Fenster ist."""
import numpy as np
from PIL import Image
import sys
sys.path.insert(0, 'tools')
from boden import seamless

C = 192
# name: (x0, x1, gesims_y, erdgeschoss-spalten in der Reihenfolge laden, tür, fenster, fenster)
SCHNITT = {
    'ocker':     (47, 731, 228, [0, 1, 2, 3]),
    'backstein': (0, 768, 214, [3, 2, 0, 1]),
}

def fassade(name):
    x0, x1, gy, eg = SCHNITT[name]
    im = Image.open(f'art/baukasten/src/fas_{name}.webp').convert('RGB')
    w = (x1 - x0) / 4
    out = Image.new('RGB', (4 * C, 2 * C))
    for col in range(4):
        oben = im.crop((round(x0 + col * w), 0, round(x0 + (col + 1) * w), gy)).resize((C, C), Image.LANCZOS)
        out.paste(oben, (col * C, 0))
    for ziel, quelle in enumerate(eg):
        unten = im.crop((round(x0 + quelle * w), gy, round(x0 + (quelle + 1) * w), im.height)).resize((C, C), Image.LANCZOS)
        out.paste(unten, (ziel * C, C))
    out.save(f'art/fassade/out/kiez_{name}.webp', quality=90, method=6)
    print('Fassade', name, '->', f'art/fassade/out/kiez_{name}.webp')

def dach(name):
    a = np.asarray(Image.open(f'art/baukasten/src/dach_{name}.webp').convert('RGB')).astype(float)
    a = seamless(a, .12)
    Image.fromarray(a.clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS).save(f'art/dach/out/{name}_neu.webp', quality=88, method=6)
    print('Dach', name, '->', f'art/dach/out/{name}_neu.webp')

if __name__ == '__main__':
    for n in SCHNITT: fassade(n)
    dach('schiefer')
