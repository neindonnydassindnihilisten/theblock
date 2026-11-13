# Baukasten 2: Fassaden-Teile (Holzstift, GPT Image 2.6) zu einem Atlas fürs Spiel packen.
# Quelle: art/baukasten2/src/*.webp (768-px-Vorschauen), Ziel: art/baukasten2/out/atlas.webp + meta.json
# Jedes Wandfeld = 1 Fensterachse breit, 1 Stockwerk hoch, 256 x 256 px. Leisten (Dachkante, Gesims) als schmale Streifen.
# Aufruf: python3 tools/baukasten2.py
import json, os
from PIL import Image, ImageOps

SRC = 'art/baukasten2/src/'
OUT = 'art/baukasten2/out/'
C = 256
os.makedirs(OUT, exist_ok=True)

def lade(n):
    return Image.open(SRC + n + '.webp').convert('RGB')

def feld(im):
    return im.resize((C, C), Image.LANCZOS)

# Wandfelder: Name im Spiel -> Quelldatei
FELDER = [
    ('fenster', 'kiez_fenster'), ('fenster2', 'kiez_fenster2'), ('fenster3', 'kiez_fenster3'),
    ('zugenagelt', 'kiez_zugenagelt'), ('fallrohr', 'kiez_fallrohr'), ('gitter', 'kiez_gitter'),
    ('durchfahrt', 'kiez_durchfahrt'), ('rolltor', 'kiez_rolltor'),
    # Set „kaputt" (bis es Kiez-Fassungen gibt, nimmt der Kiez Tür und Laden von hier)
    ('k_fenster', 'teil_b_fenster'), ('k_tuer', 'teil_b_tuer'), ('k_fallrohr', 'teil_b_fallrohr'),
    ('k_laden', 'teil_b_laden'), ('k_balkon', 'teil_b_balkon'),
]
A = Image.new('RGB', (2048, 1024), (235, 228, 214))
meta = {}
for i, (k, n) in enumerate(FELDER):
    x, y = (i % 8) * C, (i // 8) * C
    A.paste(feld(lade(n)), (x, y))
    meta[k] = [x, y, x + C, y + C]

# Schlichte Wand (für Giebel und Lückenfüller): linker Teil der Fallrohr-Wand, gespiegelt angesetzt – ohne Rohr
fr = lade('kiez_fallrohr')
w = fr.width
links = fr.crop((0, 0, int(w * .44), fr.height))
wand = Image.new('RGB', (links.width * 2, fr.height))
wand.paste(links, (0, 0))
wand.paste(ImageOps.mirror(links), (links.width, 0))
i = len(FELDER)
x, y = (i % 8) * C, (i // 8) * C
A.paste(feld(wand), (x, y))
meta['wand'] = [x, y, x + C, y + C]

# Leisten (Reihe 3): Dachkante oben aus dem Bild (Ziegelkante, Rinne, Zahnfries), Gesimsband aus der Mitte
def leiste(n, y0, y1, ziel_y, hoehe):
    im = lade(n)
    s = im.crop((0, int(im.height * y0), im.width, int(im.height * y1))).resize((C * 2, hoehe), Image.LANCZOS)
    A.paste(s, (0, ziel_y))
    return [0, ziel_y, C * 2, ziel_y + hoehe]

meta['dachkante'] = leiste('kiez_dachkante', 0.0, 0.30, 768, 80)
meta['gesims'] = leiste('kiez_gesims', 0.20, 0.78, 856, 80)
meta['sockel'] = leiste('kiez_sockel', 0.30, 0.95, 944, 80)

# Ladenfronten (art/laden/out, gleicher Strich, je Laden Tag und Nacht) in die freien Felder
LADEN_K = ['bude', 'waffen', 'lack', 'presse', 'kopier', 'klinik', 'wache', 'bombe', 'autos', 'tuner', 'baumarkt']
frei = [(c * C, r * C) for r in range(3) for c in range(8)][len(FELDER) + 1:] + [(c * C, 3 * C) for c in range(2, 8)]
import numpy as np
E = np.zeros((1024, 2048, 3), np.float32)   # Leuchtbild: nur was nachts heller ist als der Tag
for k, (x, y) in zip(LADEN_K, frei):
    t = Image.open('art/laden/out/front_' + k + '.webp').convert('RGB').resize((C, C), Image.LANCZOS)
    n = Image.open('art/laden/out/front_' + k + '_n.webp').convert('RGB').resize((C, C), Image.LANCZOS)
    A.paste(t, (x, y))
    meta['laden_' + k] = [x, y, x + C, y + C]
    tn, nn = np.asarray(t, np.float32), np.asarray(n, np.float32)
    E[y:y + C, x:x + C] = np.clip((nn - tn * .55) * 1.7, 0, 255)
Image.fromarray(E.astype(np.uint8)).save(OUT + 'atlas_emit.webp', quality=85)

# Draufsicht (V61b, Wunsch: lesbar wie GTA 2): dieselben Teile kräftiger – mehr Kontrast, dunklere Fenster, etwas Farbe.
# Die feine Fassung atlas.webp bleibt für die Ego-Sicht.
from PIL import ImageEnhance
a = np.asarray(A, np.float32) / 255
a = np.power(a, 1.25)                       # Mitten dunkler: Glas, Schatten, Fugen treten hervor
O = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
O = ImageEnhance.Contrast(O).enhance(1.3)
O = ImageEnhance.Color(O).enhance(1.2)
O.save(OUT + 'atlas_oben.webp', quality=88)
A.save(OUT + 'atlas.webp', quality=88)
json.dump({'w': 2048, 'h': 1024, 'f': meta}, open(OUT + 'meta.json', 'w'))
print('ok', len(meta), 'Teile')
