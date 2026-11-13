#!/usr/bin/env python3
# THE BLOCK – Charaktereditor: Teile aus Spielblättern herauslösen (Stufe 6, Entscheidung 12.11., 14:25)
#
# Methode anziehen (Bestand, figuren.md 3): jedes Teil wird als Bearbeitung des Grundblatts erzeugt
# (gleiche Pose, gleiche Lage). Das Teil ist die Differenz zum Grundblatt.
#   Kopf     = alles oberhalb der Halslinie (engste Stelle am Hals je Ansicht), mit Überlappung nach unten
#   Kleidung = Differenz zum Grundblatt unterhalb der Halslinie
#   Zubehör  = Differenz zum Grundblatt, nur zusammenhängende Flecken ab Mindestgröße
#   Körper   = Grundblatt freigestellt, unterhalb der Halslinie (der Kopf kommt immer aus der Kopf-Ebene)
# Freistellen: cremefarbenes Papier wird vom Rand her geflutet (Flächen, die vom Rand erreichbar sind und
# papierfarben sind, werden durchsichtig). Helle Wäsche im Inneren bleibt so erhalten.
# Hautton: Hautpixel werden im Lab-Farbraum auf einen Zielton verschoben (Helligkeit multiplikativ,
# Farbe additiv), so bleiben Schraffuren erhalten.
#
# Aufruf: python3 tools/editor_teile.py bauen      -> art/editor/teile/*.png, art/editor/teile.json (Maße, Halslinien)
#         python3 tools/editor_teile.py figur <preset|json>  -> Testbild
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import color

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SPEC = 'daten/editor/teile.json'
AUS = 'art/editor/teile/'
ANSICHTEN = [('vorn', 0, 256), ('seite', 256, 512), ('hinten', 512, 768)]   # Spalten im 768er-Blatt


def lade(p):
    return np.asarray(Image.open(p).convert('RGB'), dtype=np.float32) / 255.0


def papierfarbe(rgb):
    rand = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    return np.median(rand, axis=0)


def freistellen(rgb, schwelle=0.075):
    """Alpha 0..1: Papier vom Rand her entfernen."""
    lab = color.rgb2lab(rgb)
    p = color.rgb2lab(papierfarbe(rgb)[None, None, :])[0, 0]
    d = np.sqrt(((lab - p) ** 2).sum(-1)) / 100.0
    d = ndi.gaussian_filter(d, 0.8)
    grau = color.rgb2gray(rgb)
    kante = np.hypot(ndi.sobel(grau, 0), ndi.sobel(grau, 1))           # Bleistiftstriche als Wand, auch helle
    figur = (d > schwelle) | (ndi.gaussian_filter(kante, 0.6) > 0.30)
    figur = ndi.binary_closing(figur, iterations=2)
    hinter = ~figur
    lab_, n = ndi.label(hinter)
    rand = set(np.unique(np.concatenate([lab_[0], lab_[-1], lab_[:, 0], lab_[:, -1]]))) - {0}
    bg = np.isin(lab_, list(rand))
    # Saum: papierfarbene Pixel direkt am Hintergrund gehören zum Papier (Kantenerkennung greift über den Strich hinaus)
    for _ in range(4):
        bg = bg | (ndi.binary_dilation(bg, iterations=1) & (d < 0.06))
    alpha = (~bg).astype(np.float32)
    return np.clip(ndi.gaussian_filter(alpha, 0.6) * 1.3 - 0.15, 0, 1) * (~bg).astype(np.float32) + (~bg) * 0  # weiche Kante innen


def halslinien(rgb, alpha):
    """y der engsten Stelle am Hals je Ansicht (zwischen Kinn und Schultern)."""
    erg = {}
    for name, x0, x1 in ANSICHTEN:
        a = alpha[:, x0:x1] > 0.5
        zeilen = np.where(a.sum(1) > 0)[0]
        oben, unten = zeilen.min(), zeilen.max()
        h = unten - oben
        y0, y1 = int(oben + 0.10 * h), int(oben + 0.22 * h)
        breiten = []
        for y in range(y0, y1):
            xs = np.where(a[y])[0]
            breiten.append(xs.max() - xs.min() if len(xs) else 999)
        erg[name] = int(y0 + int(np.argmin(breiten)))
    return erg


def halsmitte(alpha, hl):
    """x-Mitte des Halses je Ansicht (für das Versetzen von Köpfen auf andere Körper)."""
    erg = {}
    for name, x0, x1 in ANSICHTEN:
        xs = np.where(alpha[hl[name], x0:x1] > 0.5)[0]
        erg[name] = int(x0 + (xs.min() + xs.max()) / 2) if len(xs) else (x0 + x1) // 2
    return erg


def versatz(von, nach, I):
    """Verschiebung je Ansicht von Grundkörper „von“ auf Körper „nach“ (Halslinie und Halsmitte)."""
    a, b = I['koerper'][von], I['koerper'][nach]
    return {v: (b['hals_x'][v] - a['hals_x'][v], b['hals'][v] - a['hals'][v]) for v, _, _ in ANSICHTEN}


def verschieben(rgb, a, off):
    r2, a2 = np.zeros_like(rgb), np.zeros_like(a); H, W = a.shape
    for v, x0, x1 in ANSICHTEN:
        dx, dy = off[v]
        ys, yd = (slice(0, H - dy), slice(dy, H)) if dy >= 0 else (slice(-dy, H), slice(0, H + dy))
        xs = slice(max(x0, x0 - dx), min(x1, x1 - dx)); xd = slice(xs.start + dx, xs.stop + dx)
        r2[yd, xd] = rgb[ys, xs]; a2[yd, xd] = a[ys, xs]
    return r2, a2


def maske_unter(hals, h, w, versatz=0):
    m = np.zeros((h, w), bool)
    for name, x0, x1 in ANSICHTEN:
        m[hals[name] + versatz:, x0:x1] = True
    return m


def differenz(rgb_teil, rgb_grund, schwelle=0.16, min_flaeche=30):
    """Methode anziehen: was sich gegenüber dem Grundblatt geändert hat."""
    a = color.rgb2lab(ndi.gaussian_filter(rgb_teil, (1.6, 1.6, 0)))
    b = color.rgb2lab(ndi.gaussian_filter(rgb_grund, (1.6, 1.6, 0)))
    d = np.sqrt(((a - b) ** 2).sum(-1)) / 100.0
    m = d > schwelle
    m = ndi.binary_opening(m, iterations=1)
    m = ndi.binary_closing(m, iterations=3)
    m = ndi.binary_fill_holes(m)
    lab_, n = ndi.label(m)
    if n:
        groesse = ndi.sum(m, lab_, range(1, n + 1))
        m = np.isin(lab_, [i + 1 for i, g in enumerate(groesse) if g >= min_flaeche])
    m = ndi.binary_dilation(m, iterations=2)          # Kontur des Teils mitnehmen
    return m


def papierabstand(rgb):
    lab = color.rgb2lab(rgb); p = color.rgb2lab(papierfarbe(rgb)[None, None, :])[0, 0]
    return ndi.gaussian_filter(np.sqrt(((lab - p) ** 2).sum(-1)) / 100.0, 0.8)


def waeschemaske(p):
    """Hilfsmaske: Unterwäsche flächig Magenta (#FF00FF) auf dem Grundblatt."""
    r = lade(p); m = (r[..., 0] > 0.75) & (r[..., 2] > 0.75) & (r[..., 1] < 0.45)
    return ndi.binary_dilation(ndi.binary_opening(m, iterations=1), iterations=1)


def kleidmaske(rt, rg, al_t, unten, haut_g=None):
    """Kleidung = alles unterhalb der Halslinie außer Haut, die gegenüber dem Grundblatt unverändert ist.
    Die Haut wird am Grundblatt bestimmt (dort eindeutig: Haut + Feinripp); beige, fleckige Wäsche würde sonst als Haut gelten."""
    diff = differenz(rt, rg, schwelle=0.10)
    if haut_g is None: haut_g = hautmaske(rg, freistellen(rg)) > 0.5
    haut_g = ndi.binary_dilation(haut_g, iterations=1)
    m = (al_t > 0.5) & unten & ~(haut_g & ~diff)
    m = ndi.binary_opening(m, iterations=2)
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2))
    lab_, n = ndi.label(m)
    if n:
        g = ndi.sum(m, lab_, range(1, n + 1)); m = np.isin(lab_, [i + 1 for i, x in enumerate(g) if x >= 80])
    return ndi.binary_dilation(m, iterations=1) & (al_t > 0.05)


def zubehoermaske(rt, rg, al_t):
    """Zubehör = Differenz, auch außerhalb der freigestellten Figur (Kippe, Rauch ragen ins Papier)."""
    m = differenz(rt, rg, schwelle=0.10, min_flaeche=8)
    return m & ((al_t > 0.5) | (papierabstand(rt) > 0.035))


def hautmaske(rgb, alpha):
    hsv = color.rgb2hsv(rgb)
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    haut = (((h < 45) | (h > 340)) & (s > 0.12) & (s < 0.75) & (v > 0.18)) & (alpha > 0.5)
    w = ndi.gaussian_filter(haut.astype(np.float32), 1.2)
    return np.clip(w * 1.3, 0, 1)


def hautmittel(rgb, alpha):
    m = hautmaske(rgb, alpha) > 0.6
    return color.rgb2lab(rgb)[m].mean(0)


def hautton(rgb, alpha, ziel_lab, quelle_lab=None, maske=None):
    """Haut auf Zielton verschieben (def hautton – Regler im Editor). maske: feste Hautmaske (Körper), sonst Farbschätzung (Kopf)."""
    lab = color.rgb2lab(rgb)
    w = (ndi.gaussian_filter(maske.astype(np.float32), 0.7) * alpha if maske is not None else hautmaske(rgb, alpha))[..., None]
    q = quelle_lab if quelle_lab is not None else hautmittel(rgb, alpha)
    neu = lab.copy()
    neu[..., 0] = lab[..., 0] * (ziel_lab[0] / max(q[0], 1))
    neu[..., 1] = lab[..., 1] + (ziel_lab[1] - q[1])
    neu[..., 2] = lab[..., 2] + (ziel_lab[2] - q[2])
    out = color.lab2rgb(lab * (1 - w) + neu * w)
    return np.clip(out, 0, 1)


def rgba(rgb, alpha):
    return Image.fromarray((np.dstack([rgb, alpha]) * 255).astype(np.uint8), 'RGBA')


def bauen():
    S = json.load(open(SPEC)); os.makedirs(AUS, exist_ok=True)
    info = dict(groesse=None, koerper={}, teile={})
    # Körper
    for kid, K in S['koerper'].items():
        rgb = lade(K['bild']); al = freistellen(rgb); hl = halslinien(rgb, al)
        H, W = al.shape; info['groesse'] = [W, H]
        unten = maske_unter(hl, H, W, versatz=0)
        rgba(rgb, al * unten).save(AUS + 'koerper_%s.png' % kid)
        haut = (al > 0.5) & ~waeschemaske(K['waesche']) & unten          # Haut = Figur ohne Unterwäsche, unterhalb der Halslinie
        Image.fromarray((haut * 255).astype(np.uint8)).save(AUS + 'haut_%s.png' % kid)
        lab = color.rgb2lab(rgb)[ndi.binary_erosion(haut, iterations=2)]
        info['koerper'][kid] = dict(hals=hl, hals_x=halsmitte(al, hl), haut_lab=[round(float(x), 2) for x in np.median(lab, 0)], haut_anteil=round(float(haut.mean()), 4))
    # Teile
    for T in S['teile']:
        g = S['koerper'][T['grund']]; rg = lade(g['bild']); rt = lade(T['bild'])
        al_t = freistellen(rt); hl = info['koerper'][T['grund']]['hals']; H, W = al_t.shape
        if T['ebene'] == 'kopf':
            m = ~maske_unter(hl, H, W, versatz=6)       # 6 px Überlappung über den Halsansatz
            a = al_t * m
            haut = waeschemaske(T['hautmaske']) & (a > 0.5)            # Hilfsmaske: Gesichtshaut flächig Magenta
            Image.fromarray((haut * 255).astype(np.uint8)).save(AUS + 'haut_%s.png' % T['id'])
            lab = color.rgb2lab(rt)[ndi.binary_erosion(haut, iterations=2)]
            info['teile'][T['id']] = dict(haut_lab=[round(float(x), 2) for x in np.median(lab, 0)])
        elif T['ebene'] == 'kleidung':
            haut_g = np.asarray(Image.open(AUS + 'haut_%s.png' % T['grund'])) > 127
            a = al_t * kleidmaske(rt, rg, al_t, maske_unter(hl, H, W, versatz=-4), haut_g)
            # sichtbare Haut in der Kleidungsebene = Haut des Grundblatts, die unverändert geblieben ist (Hals, Arme)
            haut_t = haut_g & ~differenz(rt, rg, schwelle=0.10) & (a > 0.5)
            Image.fromarray((haut_t * 255).astype(np.uint8)).save(AUS + 'haut_%s.png' % T['id'])
            info['teile'][T['id']] = {}
        else:
            a = zubehoermaske(rt, rg, al_t).astype(np.float32)
            info['teile'][T['id']] = {}
        rgba(rt, a).save(AUS + '%s.png' % T['id'])
        info['teile'][T['id']]['deckung'] = round(float(a.mean()), 4)
    json.dump(info, open('art/editor/teile.json', 'w'), indent=1)
    print('gebaut:', len(info['koerper']), 'Körper,', len(info['teile']), 'Teile ->', AUS)


def figur(wahl, papier=True):
    """Figur aus Ebenen zusammensetzen: Körper (Hautton) -> Kleidung -> Kopf (Hautton) -> Zubehör."""
    S = json.load(open(SPEC)); I = json.load(open('art/editor/teile.json'))
    W, H = I['groesse']
    def ebene(p):
        im = np.asarray(Image.open(p).convert('RGBA'), dtype=np.float32) / 255.0
        return im[..., :3], im[..., 3]
    ziel = S['hauttoene'][wahl.get('hautton') or 'aus_kopf'] if wahl.get('hautton') else None
    kopf_haut = I['teile'][wahl['kopf']]['haut_lab'] if wahl.get('kopf') else None
    if ziel is None and kopf_haut is not None: ziel = kopf_haut        # Körper an den Kopf anpassen
    bg = np.ones((H, W, 3), np.float32) * (np.array([0.94, 0.92, 0.86]) if papier else 1)
    out = bg.copy()
    def drauf(rgb, a):
        nonlocal out
        out = out * (1 - a[..., None]) + rgb * a[..., None]
    rgb, a = ebene(AUS + 'koerper_%s.png' % wahl['koerper'])
    hm = lambda k: np.asarray(Image.open(AUS + 'haut_%s.png' % k)) > 127
    if ziel is not None: rgb = hautton(rgb, a, ziel, I['koerper'][wahl['koerper']]['haut_lab'], hm(wahl['koerper']))
    drauf(rgb, a)
    for k in wahl.get('kleidung', []):
        rgb, a = ebene(AUS + k + '.png')
        if ziel is not None:                          # sichtbare Haut in der Kleidungsebene (Hals, Arme) mitfärben
            g = next(t['grund'] for t in S['teile'] if t['id'] == k)
            rgb = hautton(rgb, a, ziel, I['koerper'][g]['haut_lab'], hm(k))
        drauf(rgb, a)
    grund = lambda tid: next(t for t in S['teile'] if t['id'] == tid)
    if wahl.get('kopf'):
        rgb, a = ebene(AUS + wahl['kopf'] + '.png')
        if wahl.get('hautton'): rgb = hautton(rgb, a, ziel, kopf_haut, hm(wahl['kopf']))
        drauf(*verschieben(rgb, a, versatz(grund(wahl['kopf'])['grund'], wahl['koerper'], I)))   # Kopf auf die Halslinie des Körpers
    for z in wahl.get('zubehoer', []):
        T = grund(z); rgb, a = ebene(AUS + z + '.png')
        if set(T.get('anker', [])) & {'mund', 'ohr', 'hals'}:          # Kopf-Zubehör wandert mit dem Kopf
            rgb, a = verschieben(rgb, a, versatz(T['grund'], wahl['koerper'], I))
        drauf(rgb, a)
    return Image.fromarray((out * 255).astype(np.uint8))


def pruefbilder():
    """Prüfbilder: alle Ebenen auf Karo (Halslinie rot), alle Presets."""
    from PIL import ImageDraw, ImageFont
    I = json.load(open('art/editor/teile.json')); S = json.load(open(SPEC)); os.makedirs('art/editor/pruef', exist_ok=True)
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
    W, H = I['groesse']
    yy, xx = np.mgrid[0:H, 0:W]; c = (((xx // 12 + yy // 12) % 2) * 40 + 180).astype(np.uint8)
    namen = ['koerper_' + k for k in S['koerper']] + [t['id'] for t in S['teile']]
    w2, h2 = W // 2, H // 2; o = Image.new('RGB', (w2 * 3, (h2 + 22) * ((len(namen) + 2) // 3)), '#111'); d = ImageDraw.Draw(o)
    for i, n in enumerate(namen):
        k = Image.fromarray(np.dstack([c, c, c])).convert('RGBA'); k.alpha_composite(Image.open(AUS + n + '.png').convert('RGBA')); k = k.convert('RGB')
        if n.startswith('koerper_'):
            dk = ImageDraw.Draw(k); hl = I['koerper'][n[8:]]['hals']
            for v, x0, x1 in ANSICHTEN: dk.line([(x0, hl[v]), (x1, hl[v])], fill='red', width=2)
        x = (i % 3) * w2; y = (i // 3) * (h2 + 22); d.text((x + 4, y + 3), n, fill='#fff', font=f); o.paste(k.resize((w2, h2)), (x, y + 22))
    o.save('art/editor/pruef/ebenen.png')
    ps = list(S['presets']); o = Image.new('RGB', (W, H * len(ps)))
    for i, p in enumerate(ps): o.paste(figur(S['presets'][p]), (0, H * i))
    o.save('art/editor/pruef/presets.png'); print('art/editor/pruef/ebenen.png, presets.png')


if __name__ == '__main__':
    if sys.argv[1:2] == ['bauen']: bauen()
    elif sys.argv[1:2] == ['pruef']: pruefbilder()
    elif sys.argv[1:2] == ['figur']:
        S = json.load(open(SPEC)); w = sys.argv[2]
        wahl = S['presets'][w] if w in S['presets'] else json.loads(w)
        ziel = sys.argv[3] if len(sys.argv) > 3 else 'art/editor/test_%s.png' % (w if w in S['presets'] else 'mix')
        figur(wahl).save(ziel); print(ziel)
