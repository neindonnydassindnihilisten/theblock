# THE BLOCK – Bilder für die Spielfassung vorbereiten (Auftrag 2026-12-03-2003-bilder-einbauen, Bauzettel docs/plan/bauzettel-bilder-einbauen.md).
# Liest Bilder aus dem Ordner „Generierte Visuals“ des Projektinhabers (gestaged nach /mnt/user-data/uploads, nur gelesen) und legt verkleinerte WebP unter art/spiel/ ab.
# Aufruf: python3 tools/karte3/spiel_bilder_vorbereiten.py "<Ordner …/Generierte Visuals/art>"
#   laden/  Ladenbild (Verkäufer hinter der Theke) – 640 breit
#   ware/   einzelne Waren aus den Warenblättern (4 × 2 je Blatt), Papier freigestellt
#   auto/   Seite und Front je Wagen (obere Zeile des Blatts), Papier freigestellt
#   hand/   Hände der Ich-Sicht, Papier vom Rand her freigestellt (innen bleibt helles Papier stehen, z. B. im Ärmel)
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
Q = sys.argv[1].rstrip('/') + '/'
AUS = 'art/spiel/'

def papier_weg(im, schwelle=34, gross=0.004, haupt=False):
    """Papier (hell, wenig Farbe, nah am Randton) wird durchsichtig: jede Papierfläche, die den Bildrand berührt oder größer als „gross“ (Anteil am Bild) ist –
    kleine helle Stellen im Motiv (Glanz, Ärmel) bleiben. haupt=True: nur das größte Motiv und was ähnlich groß ist bleibt (Nachbarn im Warenblatt fallen weg). Weicher Rand."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    hell = a.min(axis=2); bunt = a.max(axis=2) - a.min(axis=2)
    ref = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    pap = (np.abs(a - ref).max(axis=2) < schwelle) & (bunt < 40) & (hell > 150)
    lab, n = ndi.label(pap); rand = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fl = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, n + 1)); weg = [i + 1 for i in range(n) if (i + 1) in rand or fl[i] > gross * pap.size]
    motiv = ~np.isin(lab, weg)
    if haupt:
        ml, mn = ndi.label(motiv)
        if mn:
            mf = ndi.sum(np.ones_like(ml), ml, index=np.arange(1, mn + 1)); motiv = np.isin(ml, [i + 1 for i in range(mn) if mf[i] >= 0.15 * mf.max()])
    alpha = ndi.gaussian_filter(ndi.binary_erosion(motiv, iterations=1).astype(np.float32), 1.0)
    return Image.fromarray(np.dstack([a.astype(np.uint8), (np.clip(alpha, 0, 1) * 255).astype(np.uint8)]), 'RGBA')

def zuschneiden(im, rand=6):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bb: return im
    x0, y0, x1, y1 = bb; return im.crop((max(0, x0 - rand), max(0, y0 - rand), min(im.width, x1 + rand), min(im.height, y1 + rand)))

def sichern(im, pfad, breite, q=80):
    if im.width > breite: im = im.resize((breite, round(im.height * breite / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(pfad), exist_ok=True); im.save(pfad, 'WEBP', quality=q, method=6); return os.path.getsize(pfad)

n = 0; summe = 0
# Ladenbilder (11)
for f in sorted(os.listdir(Q + 'laden')):
    if f.startswith('innen_') and f.endswith('.png'):
        summe += sichern(Image.open(Q + 'laden/' + f).convert('RGB'), AUS + 'laden/' + f[6:-4] + '.webp', 640, 78); n += 1
# Waren: Blätter a–d, je 4 Spalten × 2 Zeilen (Reihenfolge wie im Blatt, Namen nach dem, was zu sehen ist)
WAREN = {'a': ['kippen', 'tabak', 'flachmann', 'spruehdose', 'zeitung', 'jacke', 'verband', 'kaution'],
         'b': ['kassette', 'platten', 'bombe', 'farbe', 'tuete', 'arzttasche', 'schluessel', 'schrottwuerfel'],
         'c': ['luftfilter', 'turbo', 'motor', 'bremse', 'reifen', 'rammbuegel', 'panzerplatte', 'nitro'],
         'd': ['brecheisen', 'bolzenschneider', 'flex', 'hammer', 'klebeband', 'seil', 'sturmhaube', 'tasche']}
for b, namen in WAREN.items():
    im = Image.open(Q + 'laden/waren_' + b + '.png').convert('RGB'); W, H = im.size
    for i, nm in enumerate(namen):
        c, r = i % 4, i // 4; t = im.crop((c * W // 4, r * H // 2, (c + 1) * W // 4, (r + 1) * H // 2))
        summe += sichern(zuschneiden(papier_weg(t, haupt=True)), AUS + 'ware/' + nm + '.webp', 160, 82); n += 1
# Autos: obere Zeile des Blatts (Seite und Front), Kiste aus dem großen Blatt
AUTOS = {'klammer': 'fpcar/klammer.png', 'van': 'fpcar/van.png', 'limo': 'fpcar/limo.png', 'sport': 'fpcar/sport.png', 'kiste': 'fp/auto_kiste.png'}
for nm, f in AUTOS.items():
    im = Image.open(Q + f).convert('RGB'); W, H = im.size
    t = papier_weg(im.crop((0, 0, W, int(H * .42))))
    summe += sichern(zuschneiden(t), AUS + 'auto/' + nm + '.webp', 420, 82); n += 1
# Hände
for f in ['faust', 'faust_b', 'baseball', 'baseball_b', 'messer', 'messer_b', 'machete', 'machete_b', 'schlagring', 'schlagring_b', 'pistole_eklig', 'revolver', 'mp', 'flinte',
          'abgesaegt', 'kalasch', 'sniper', 'granate', 'flasche', 'lenkrad', 'kippe', 'joint']:
    im = Image.open(Q + 'fp/' + f + '.png').convert('RGB')
    summe += sichern(papier_weg(im, schwelle=30, gross=0.01), AUS + 'hand/' + f.replace('_eklig', '') + '.webp', 900, 80); n += 1
print('%d Bilder, %.1f MB' % (n, summe / 1e6))
