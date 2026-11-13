#!/usr/bin/env python3
# Hintergrund-Test (Auftrag 12.11., 16:20): dasselbe Blatt auf Papier, transparent, Magenta, Grün, Schwarz -> Maske je Verfahren, Messwerte, Vergleichsbild
import numpy as np, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); D = 'art/probe/hintergrund/'
L = lambda k: np.asarray(Image.open(D + k + '.webp').convert('RGBA')).astype(np.float32) / 255
B = {k: L(k) for k in ['papier', 'transparent', 'magenta', 'gruen', 'schwarz']}
def schluessel(im, farbe, t0=0.18, t1=0.45):
    d = np.sqrt(((im[..., :3] - np.array(farbe, np.float32)) ** 2).sum(-1)); return np.clip((d - t0) / (t1 - t0), 0, 1)
def papier_maske(im):                       # bisheriges Verfahren: Flutung vom Rand, Kanten als Wand
    pap = np.median(im[:20, :20, :3].reshape(-1, 3), 0); d = np.sqrt(((im[..., :3] - pap) ** 2).sum(-1)); frei = d < 0.075
    lab, _ = ndi.label(frei); rand = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); rand.discard(0)
    return 1 - np.isin(lab, list(rand)).astype(np.float32)
A = dict(papier=papier_maske(B['papier']), transparent=B['transparent'][..., 3], magenta=schluessel(B['magenta'], B['magenta'][4, 4, :3]),
         gruen=schluessel(B['gruen'], B['gruen'][4, 4, :3]), schwarz=None)
# Schwarz: Differenz zum Papierbild (Zwei-Hintergrund-Verfahren): alpha = 1 - (Papierbild - Schwarzbild) / Papierfarbe
pap = np.median(B['papier'][:20, :20, :3].reshape(-1, 3), 0); A['schwarz'] = np.clip(1 - ((B['papier'][..., :3] - B['schwarz'][..., :3]) / pap).mean(-1), 0, 1)
ref = (np.median(np.stack([A[k] > 0.5 for k in ['transparent', 'magenta', 'gruen']]), 0) > 0.5)           # Mehrheit der drei neuen Verfahren
kern = ndi.binary_erosion(ref, iterations=3); saum = ref & ~ndi.binary_erosion(ref, iterations=2)
M = {}
for k in A:
    m = A[k] > 0.5; im = B[k][..., :3]
    iou = (m & ref).sum() / max(1, (m | ref).sum())
    treue = float(np.abs(im[kern] - B['papier'][..., :3][kern]).mean() * 255)                                 # Abweichung der Figur vom Original (0..255)
    loecher = int(ndi.label(~m)[1]) - 1                                                                      # eingeschlossene freie Flächen
    insel = int((np.bincount(ndi.label(m)[0].ravel())[1:] < 40).sum())                                       # lose Krümel
    r, g, b = im[saum & m].T
    stich = dict(magenta=float(((r + b) / 2 - g).mean() * 255), gruen=float((g - (r + b) / 2).mean() * 255)).get(k, 0.0)
    basis = dict(magenta=float(((B['papier'][..., 0] + B['papier'][..., 2]) / 2 - B['papier'][..., 1])[saum].mean() * 255), gruen=float((B['papier'][..., 1] - (B['papier'][..., 0] + B['papier'][..., 2]) / 2)[saum].mean() * 255)).get(k, 0.0)
    weich = float(((A[k] > 0.03) & (A[k] < 0.97)).sum() / max(1, saum.sum()))
    M[k] = dict(deckung_mit_mehrheit=round(float(iou), 4), abweichung_vom_original=round(treue, 1), freie_flaechen_innen=loecher, kruemel=insel, farbstich_am_rand=round(stich - basis, 1), weiche_kante=round(weich, 2))
json.dump(M, open(D + 'messwerte.json', 'w'), ensure_ascii=False, indent=1)
for k, v in M.items(): print(k, v)
# Vergleichsbild: Figur 2 (Hand, Arm-Lücke) auf Asphaltgrau, vergrößert
x0, x1, y0, y1 = 225, 365, 30, 300; Z = 3; gr = np.array([0.36, 0.35, 0.34], np.float32); W = (x1 - x0) * Z; H = (y1 - y0) * Z
out = Image.new('RGB', (W * 5 + 40, H + 46), (239, 233, 220)); dr = ImageDraw.Draw(out)
for i, k in enumerate(A):
    a = A[k][y0:y1, x0:x1, None]; c = B[k][y0:y1, x0:x1, :3]
    if k == 'schwarz': c = np.clip(c / np.maximum(a, 0.08), 0, 1)                                              # auf Schwarz vormultipliziert -> zurückrechnen
    bild = Image.fromarray(((c * a + gr * (1 - a)) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS); out.paste(bild, (i * (W + 10), 40))
    dr.text((i * (W + 10) + 6, 12), dict(papier='Papier (bisher)', transparent='Transparent vom Modell', magenta='Magenta', gruen='Greenscreen', schwarz='Papier + Schwarz (Differenz)')[k], fill=(30, 26, 22))
out.save(D + 'vergleich.png'); print('->', D + 'vergleich.png')
