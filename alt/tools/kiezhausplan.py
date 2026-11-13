"""Häuser einzeln malen lassen (neue Bauweise, 10.11.): Plan je Haus, Ergebnis auf die Grundfläche zuschneiden.

  python3 tools/kiezhausplan.py probe              Auswahl aller Konstellationen -> druckt die Haus-Nummern
  python3 tools/kiezhausplan.py plan 11 9 8 ...    schreibt art/kiezhaus/plan/h_<id>.png (+ _up.png zum Hochladen)
  python3 tools/kiezhausplan.py prompt 11          druckt den Auftragstext für dieses Haus
  python3 tools/kiezhausplan.py cut 11 9 ...       art/kiezhaus/src/h_<id>.webp (fal-Ergebnis) -> art/kiezhaus/out/h_<id>.webp (RGBA, auf
                                                   die Grundfläche beschnitten) + art/kiezhaus/meta.json (Lage in Feldern, px je Feld)
  python3 tools/kiezhausplan.py blatt 11 9 ...     Übersicht test/haeuser-probe.png (Plan, Ergebnis, Zuschnitt)

Warum einzeln: eine ganze Szene mit 20 Häusern trifft das Modell nicht lagegenau (siehe CLAUDE.md). Ein einzelnes
Haus auf Weiß mit vorgegebenem Umriss trifft es gut - und was daneben geht, schneidet der Umriss aus dem Plan ab.
Damit ist das gemalte Haus *immer* dort, wo die Grundfläche ist: Zeichnung = Kollision.

Geometrie wie im Spiel (Kiezhaus.neu / BAU): Grundfläche = Polygon des Plans; Dach = Grundfläche um h*KW nach
Norden geschoben und auf die Grundfläche beschnitten; der freie Streifen an den Südkanten ist die sichtbare Wand.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

D = json.load(open('art/kiez/kiez.json')); H = D['haus']
K = lambda i: H[i].get('k', str(i))          # fester Name des Hauses (Dateiname)


def idx(a):
    """Haus-Nummer oder Schlüssel -> Index"""
    if a.isdigit() and int(a) < len(H) and '_' not in a: return int(a)
    for i, h in enumerate(H):
        if h.get('k') == a: return i
    raise SystemExit('kein Haus: ' + a)
KW = .4                      # Wandband je Stockwerk in Feldern (gedeckelt in band(), wie BAU.band im Spiel)
PXF = 32                     # Bildpunkte je Feld im Plan
RAND = 1.0                   # weißer Rand in Feldern
PLAN, SRC, OUT = 'art/kiezhaus/plan', 'art/kiezhaus/src', 'art/kiezhaus/out'
DACH = dict(rot='#c0503a', braun='#7a4a2a', grau='#6a4c9c', gelb='#d4b040', flach='#8a7a6a', karo='#d07ab0')
LINIE = dict(rot='#7a2e1e', braun='#3f2412', grau='#3a2a5c', gelb='#8a7020', flach='#55493f', karo='#8a4a70')
WAND = '#f2c79a'
ART = dict(rot='an old red clay-tile pitched roof', braun='a dark brown tar-paper or dark tile pitched roof', grau='a dark grey slate pitched roof',
           gelb='a pale sandy-beige tile pitched roof', flach='a flat gravel or tar-paper roof with a few vents (never water)', karo='a flat roof terrace with a few planters')


def band(h):
    """Höhe des sichtbaren Wandbands in Feldern: 0,4 je Stockwerk, höchstens 35 % der Haustiefe (Nord-Süd-Ausdehnung).
    So viel nimmt sich das Modell ohnehin, wenn es die Fensterreihen malt (Test Haus 206); Plan und Bild stimmen dann überein."""
    ys = [q[1] for q in h['p']]
    return min(h['h'] * KW, .35 * (max(ys) - min(ys)))


def geo(i):
    """Grundfläche, Dach (geschoben, beschnitten), First/Grate - alles in Feldern (Weltkoordinaten)"""
    h = H[i]; P = [tuple(q) for q in h['p']]
    xs = [q[0] for q in P]; ys = [q[1] for q in P]
    if 'c' not in h: h['c'] = (sum(xs) / len(xs), sum(ys) / len(ys))
    d = band(h)
    bb = (min(xs), min(ys), max(xs), max(ys))
    dach = [(x, y - d) for x, y in P]
    ux, uy = math.cos(h['a']), math.sin(h['a']); vx, vy = -uy, ux; cx, cy = h['c'][0], h['c'][1] - d
    L0 = L1 = W0 = W1 = None
    for x, y in P:
        u = (x - cx) * ux + (y - cy) * uy; v = (x - cx) * vx + (y - cy) * vy
        L0 = u if L0 is None else min(L0, u); L1 = u if L1 is None else max(L1, u); W0 = v if W0 is None else min(W0, v); W1 = v if W1 is None else max(W1, v)
    hw = (W1 - W0) / 2; hip0 = hip1 = hw; n = len(P)
    for k in range(n):
        a, b = P[k], P[(k + 1) % n]; ex, ey = b[0] - a[0], b[1] - a[1]; el = math.hypot(ex, ey) or 1
        if abs((ex * ux + ey * uy) / el) > .5: continue
        mu = ((a[0] + b[0]) / 2 - h['c'][0]) * ux + ((a[1] + b[1]) / 2 - h['c'][1]) * uy
        if (h['w'][k] or 0) >= h['h']:
            if mu < 0: hip0 = 0
            else: hip1 = 0
    S = lambda u, v: (cx + ux * u + vx * v, cy + uy * u + vy * v)
    cm = (W0 + W1) / 2; r0, r1 = L0 + hip0, L1 - hip1
    # Grate enden an der echten Dachecke, die der Ecke des umschließenden Rechtecks am nächsten liegt
    def ecke(u, v):
        z = S(u, v); return min(dach, key=lambda q: (q[0] - z[0]) ** 2 + (q[1] - z[1]) ** 2)
    linien = [(S(r0, cm), S(r1, cm))]
    if hip0: linien += [(S(r0, cm), ecke(L0, W0)), (S(r0, cm), ecke(L0, W1))]
    if hip1: linien += [(S(r1, cm), ecke(L1, W0)), (S(r1, cm), ecke(L1, W1))]
    flach = h['d'] in ('flach', 'karo')
    return dict(P=P, dach=dach, bb=bb, d=d, linien=[] if flach else linien, flach=flach, h=h)


def plan(i, up=True):
    g = geo(i); h = g['h']; x0, y0, x1, y1 = g['bb']
    ox, oy = x0 - RAND, y0 - RAND; W = int(math.ceil((x1 - x0 + 2 * RAND) * PXF)); Hh = int(math.ceil((y1 - y0 + 2 * RAND) * PXF))
    im = Image.new('RGB', (W, Hh), (255, 255, 255)); dr = ImageDraw.Draw(im)
    T = lambda q: ((q[0] - ox) * PXF, (q[1] - oy) * PXF)
    dr.polygon([T(q) for q in g['P']], fill=WAND)                                   # Wandband = Grundfläche ...
    dachbild = Image.new('L', (W, Hh), 0); ImageDraw.Draw(dachbild).polygon([T(q) for q in g['dach']], fill=255)
    grund = Image.new('L', (W, Hh), 0); ImageDraw.Draw(grund).polygon([T(q) for q in g['P']], fill=255)
    m = Image.fromarray(np.minimum(np.asarray(dachbild), np.asarray(grund)))         # ... Dach nur innerhalb der Grundfläche
    im.paste(Image.new('RGB', (W, Hh), DACH[h['d']]), (0, 0), m)
    if g['linien']:
        lay = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        for a, b in g['linien']: ld.line([T(a), T(b)], fill=LINIE[h['d']], width=max(1, PXF // 12))
        lay.putalpha(Image.fromarray(np.minimum(np.asarray(lay.split()[3]), np.asarray(m)))); im.paste(lay, (0, 0), lay)
    os.makedirs(PLAN, exist_ok=True)
    im.save(f'{PLAN}/h_{K(i)}.png')
    if up:
        # Upload klein halten (Base64 wird abgetippt): längste Seite 384
        s = 384 / max(W, Hh); u = im.resize((max(8, int(W * s)), max(8, int(Hh * s))), Image.NEAREST) if s < 1 else im
        u.convert('P', palette=Image.ADAPTIVE, colors=8).save(f'{PLAN}/h_{K(i)}_up.png', optimize=True)
    return dict(ox=ox, oy=oy, w=W, h=Hh, pxf=PXF, id=i)


def prompt(i):
    h = H[i]; g = geo(i)
    st = h['h']; wand = 'a flat roof terrace' if h['d'] == 'karo' else ART[h['d']]
    return ("The FIRST image is a flat colour-coded plan of ONE single building on a pure white background, seen from high above at a slight angle "
            "(three-quarter top-down view of a hand-painted game map: we look down from the south, so we see the roof from above and, directly below the "
            "roof, the building's front wall facing us). Repaint this ONE building as a realistic, high-quality hand-drawn coloured-pencil and fine-ink "
            "drawing, in exactly the style, colours and level of detail of the SECOND image (ignore its HUD, notes, phone, map, cars and people) and of the "
            "THIRD image (an approved finished piece of the same map; match its roofs, walls, line weight and palette, not its layout). "
            "Keep the silhouette of the building EXACTLY as in the plan, pixel-aligned: the outer outline, the roof shape, the ridge and hip lines where drawn, "
            "and the front wall band must stay exactly where they are; do not add anything outside the outline. "
            f"The coloured roof area is {wand}" + (", with the ridge and hip lines exactly where the thin dark lines are drawn" if g['linien'] else "") +
            "; paint it in realistic muted colours with fine tile texture, a chimney or two, a skylight, a little moss or dirt, never the flat plan colour. "
            f"The PEACH band at the bottom edge of the building is its front facade wall, seen slightly from above and foreshortened: a calm, well-kept old "
            f"Berlin tenement facade (plaster in ochre, grey or beige, or old brick) with {st} storey{'s' if st != 1 else ''}, so exactly {st} neat row{'s' if st != 1 else ''} of small windows, "
            "a door or a shop window in the bottom row, a darker eave shadow directly under the roof edge, and a soft shadow line where the wall meets the ground. "
            "Light comes from the top left. Everything outside the building stays pure white: no ground, no cast shadow on the ground, no trees, no text, "
            "no people, no black outline around the building.")


def probe():
    """ein Haus je Konstellation: Dachart x Höhe x Form (4 Ecken / mehr) x freie Enden x Zahl der Südwände - höchstens 16"""
    import collections
    def kat(h):
        p = h['p']; n = len(p); ux, uy = math.cos(h['a']), math.sin(h['a'])
        frei = 0
        for k in range(n):
            a, b = p[k], p[(k + 1) % n]; ex, ey = b[0] - a[0], b[1] - a[1]; el = math.hypot(ex, ey) or 1
            if abs((ex * ux + ey * uy) / el) > .5: continue
            if (h['w'][k] or 0) < h['h']: frei += 1
        sued = 0; cx = sum(q[0] for q in p) / n; cy = sum(q[1] for q in p) / n
        for k in range(n):
            a, b = p[k], p[(k + 1) % n]; nx, ny = -(b[1] - a[1]), b[0] - a[0]; l = math.hypot(nx, ny) or 1; nx /= l; ny /= l
            if ((a[0] + b[0]) / 2 - cx) * nx + ((a[1] + b[1]) / 2 - cy) * ny < 0: nx, ny = -nx, -ny
            if ny > .2: sued += 1
        return (h['d'], 'hoch' if h['h'] >= 4 else h['h'], 'eck' if n > 4 else 'quad', min(frei, 2), min(sued, 2))
    C = collections.defaultdict(list)
    for i, h in enumerate(H): C[kat(h)].append(i)
    wunsch = [('rot', 'hoch', 'quad', 2, 2), ('rot', 'hoch', 'quad', 0, 1), ('rot', 'hoch', 'quad', 1, 1), ('grau', 'hoch', 'quad', 2, 2), ('grau', 3, 'quad', 1, 1),
              ('grau', 'hoch', 'eck', 2, 2), ('gelb', 'hoch', 'quad', 1, 2), ('braun', 'hoch', 'quad', 2, 2), ('flach', 1, 'quad', 2, 1), ('flach', 2, 'quad', 2, 1),
              ('karo', 3, 'eck', 2, 2), ('rot', 2, 'eck', 2, 2), ('grau', 2, 'eck', 1, 2), ('rot', 'hoch', 'eck', 2, 2)]
    def breite(i):
        h = H[i]; p = h['p']; ux, uy = math.cos(h['a']), math.sin(h['a']); vs = [-(q[0]) * uy + q[1] * ux for q in p]
        return max(vs) - min(vs)
    out = []
    for k in wunsch:
        L = sorted(C.get(k, []), key=lambda i: -breite(i))       # das kompakteste Haus der Konstellation
        if L: out.append(L[0])
    return out


def cut(i):
    g = geo(i); m = plan(i, up=False)
    src = f'{SRC}/h_{K(i)}.webp'
    if not os.path.exists(src): print('fehlt:', src); return None
    T = lambda q: ((q[0] - m['ox']) * PXF, (q[1] - m['oy']) * PXF)
    # Das Modell ändert gern Bildgröße und Seitenverhältnis. Deshalb wird das gemalte Haus (alles, was nicht
    # weiß ist) über sein umschließendes Rechteck auf das Rechteck der Grundfläche im Plan gelegt.
    from scipy import ndimage
    roh = Image.open(src).convert('RGB'); ra = np.asarray(roh).astype(int)
    sil = ndimage.binary_fill_holes(ndimage.binary_closing(ra.min(2) < 200, iterations=3))   # Silhouette des gemalten Hauses (ohne hellen Schatten)
    lab, nl = ndimage.label(sil)
    if nl > 1:                                               # nur das größte Stück (Krümel, Schattenreste weg)
        gr = ndimage.sum(sil, lab, range(1, nl + 1)); sil = lab == (int(np.argmax(gr)) + 1)
    if sil.sum() < 50: print('leer:', src); return None
    # Hauptachse: das Modell rückt gedrehte Häuser gern gerade. Deshalb wird die Zeichnung so gedreht,
    # dass ihre Hauptachse (zweite Momente) auf der Hauptachse der Grundfläche liegt.
    def achse(mask):
        ys, xs = np.where(mask); x = xs - xs.mean(); y = ys - ys.mean()
        return .5 * math.atan2(2 * (x * y).mean(), (x * x).mean() - (y * y).mean()), (xs.mean(), ys.mean())
    pm = Image.new('L', (m['w'], m['h']), 0); ImageDraw.Draw(pm).polygon([T(q) for q in g['P']], fill=255); pmask = np.asarray(pm) > 0
    a_plan, _ = achse(pmask); a_bild, _ = achse(sil)
    dreh = math.degrees(a_plan - a_bild); dreh = (dreh + 90) % 180 - 90
    # nur kleine Korrekturen, und nur bei länglichen Häusern: bei fast quadratischen ist die Hauptachse
    # mehrdeutig (Schuppen 182 landete um 90 Grad verdreht), und wenn das Modell ein gedrehtes Haus
    # komplett gerade malt, hilft Drehen nicht - das Haus wird dann neu bestellt (Passung unten).
    def laenglich(mask):
        ys, xs = np.where(mask); c = np.cov(np.vstack([xs, ys])); ev = np.linalg.eigvalsh(c); return math.sqrt(ev[1] / max(ev[0], 1e-6))
    if 2 < abs(dreh) <= 12 and laenglich(pmask) > 1.3 and laenglich(sil) > 1.3:
        rgba = Image.fromarray(np.dstack([ra.astype('uint8'), (sil * 255).astype('uint8')]), 'RGBA').rotate(-dreh, resample=Image.BICUBIC, expand=True, fillcolor=(255, 255, 255, 0))
        ra = np.asarray(rgba)[..., :3].astype(int); sil = np.asarray(rgba)[..., 3] > 128; roh = Image.fromarray(ra.astype('uint8'))
    # Vier Ecken der gemalten Silhouette auf die vier Ecken der Grundfläche legen (Perspektiv-Transformation).
    # Das Modell malt jedes Haus mit eigener leichter Perspektive (Fassade gekippt, Traufe steht über); ein
    # Rechteck-auf-Rechteck ließ an den Ecken Lücken, durch die das berechnete Dach schaute.
    import cv2
    def vierecken(mask):
        cs, _ = cv2.findContours(mask.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        hull = cv2.convexHull(max(cs, key=cv2.contourArea))
        per = cv2.arcLength(hull, True)
        for f in np.linspace(.01, .3, 60):
            ap = cv2.approxPolyDP(hull, f * per, True)
            if len(ap) == 4: return ap.reshape(4, 2).astype(float)
            if len(ap) < 4: break
        r = cv2.boxPoints(cv2.minAreaRect(hull)); return r.astype(float)
    def sortiere(pts):
        c = pts.mean(0); a = np.arctan2(pts[:, 1] - c[1], pts[:, 0] - c[0])
        o = pts[np.argsort(a)]                                   # im Uhrzeigersinn (Bild-y nach unten)
        k = int(np.argmin(o[:, 0] + o[:, 1])); return np.roll(o, -k, 0)   # Start oben links
    qb = sortiere(vierecken(sil)); qp = sortiere(vierecken(pmask))
    Mx = cv2.getPerspectiveTransform(qb.astype('float32'), qp.astype('float32'))
    rgba = np.dstack([ra.astype('uint8'), (sil * 255).astype('uint8')])
    w = cv2.warpPerspective(rgba, Mx, (m['w'], m['h']), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=(255, 255, 255, 0))
    im = Image.fromarray(w[..., :3]); deck = Image.fromarray(w[..., 3])
    # Passung: wie gut deckt die gemalte Silhouette die Grundfläche, wenn man sie nur über ihr umschließendes
    # Rechteck auflegt (Schnitt/Vereinigung)? Unter 0,8 hat das Modell die Form nicht gehalten (z. B. ein
    # gedrehtes Haus gerade gemalt) -> neu bestellen. Gemessen VOR dem Verzerren, das kaschiert sonst alles.
    ys_, xs_ = np.where(sil); bb = (xs_.min(), ys_.min(), xs_.max() + 1, ys_.max() + 1)
    pys, pxs = np.where(pmask); pb = (pxs.min(), pys.min(), pxs.max() + 1, pys.max() + 1)
    probe = np.asarray(Image.fromarray((sil[bb[1]:bb[3], bb[0]:bb[2]] * 255).astype('uint8')).resize((pb[2] - pb[0], pb[3] - pb[1]), Image.BILINEAR)) > 128
    dm = np.zeros_like(pmask); dm[pb[1]:pb[3], pb[0]:pb[2]] = probe
    iou = (dm & pmask).sum() / max(1, (dm | pmask).sum())
    mp = f'{OUT}/meta.json'; meta = json.load(open(mp)) if os.path.exists(mp) else {}
    meta.setdefault(f'h_{K(i)}', {})['passung'] = round(float(iou), 3); json.dump(meta, open(mp, 'w'), separators=(',', ':'))
    print(f'h_{K(i)}: Passung {iou:.2f}' + ('' if iou >= .8 else '  <- schwach'))
    mask = Image.new('L', (m['w'], m['h']), 0); ImageDraw.Draw(mask).polygon([T(q) for q in g['P']], fill=255)
    a = np.asarray(mask).astype(float) / 255
    a = ndimage.gaussian_filter(a, .8)                              # weiche Kante, knapp einen Bildpunkt
    a = a * (np.asarray(deck).astype(float) / 255)                  # Weiß wird durchsichtig: darunter liegt das berechnete Haus
    rgba = np.dstack([np.asarray(im), (a * 255).astype('uint8')])
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(rgba, 'RGBA').save(f'{OUT}/h_{K(i)}.webp', quality=90, method=6)
    mp = f'{OUT}/meta.json'; meta = json.load(open(mp)) if os.path.exists(mp) else {}
    meta.setdefault(f'h_{K(i)}', {}).update(ox=round(m['ox'], 3), oy=round(m['oy'], 3), pxf=PXF)
    json.dump(meta, open(mp, 'w'), separators=(',', ':'))
    return f'{OUT}/h_{K(i)}.webp'


def blatt(ids, out='test/haeuser-probe.png'):
    from PIL import ImageDraw as IDr
    zeilen = []
    for i in ids:
        p = Image.open(f'{PLAN}/h_{K(i)}.png'); s = 180 / max(p.size); p = p.resize((int(p.width * s), int(p.height * s)))
        z = [p]
        for pth in (f'{SRC}/h_{K(i)}.webp', f'{OUT}/h_{K(i)}.webp'):
            if os.path.exists(pth):
                q = Image.open(pth).convert('RGBA'); bg = Image.new('RGBA', q.size, (235, 225, 205, 255)); bg.alpha_composite(q); q = bg.convert('RGB')
                q = q.resize((int(p.width), int(p.height))); z.append(q)
        zeilen.append((i, z))
    cols = 3; W = cols * 200 + 20; Hh = sum(max(im.height for im in z) + 26 for _, z in zeilen)
    ov = Image.new('RGB', (W, Hh), (245, 243, 238)); d = IDr.Draw(ov); y = 4
    for i, z in zeilen:
        h = H[i]; d.text((6, y), f"Haus {i}: {h['d']} {h['h']}St, {len(h['p'])} Ecken", fill=(20, 20, 20)); y += 14
        for k, im in enumerate(z): ov.paste(im, (10 + k * 200, y))
        y += max(im.height for im in z) + 12
    ov.save(out); print(out)


if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'probe': print(' '.join(map(str, probe())))
    elif a[1] == 'plan':
        for i in a[2:]: m = plan(idx(i)); print(i, K(idx(i)), m['w'], 'x', m['h'], 'px', os.path.getsize(f"{PLAN}/h_{K(idx(i))}_up.png"), 'B Upload')
    elif a[1] == 'prompt': print(prompt(idx(a[2])))
    elif a[1] == 'cut':
        for i in a[2:]: print(cut(idx(i)))
    elif a[1] == 'blatt': blatt([idx(i) for i in a[2:]])
