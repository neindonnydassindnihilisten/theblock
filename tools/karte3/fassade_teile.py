#!/usr/bin/env python3
"""EG-Bausatz (HF1a, Lauf H 26): schneidet die gezeichneten Teile (fal-Vorschauen in art/spiel/fassade/quelle/)
stückweise linear auf die Maße der Tabelle daten/haustypen.json (9 Felder: Ränder fest, Mitte gezogen) und MISST danach
das Glasfeld im fertigen Bild über die Magenta-Fläche (nicht aus der Tabelle). Ausgabe: art/spiel/fassade/<key>.webp
(Magenta → durchsichtig) und art/spiel/fassade/teile.json { key: { bild, px_m, glas_m, gemessen_px } }.
Maßstab 100 px/m. Grenze: Quellen sind 768-px-Vorschauen (Originale nicht ladbar), rund 70–120 px/m."""
import json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
Q = os.path.join(ROOT, 'art/spiel/fassade/quelle'); AUS = os.path.join(ROOT, 'art/spiel/fassade')
PX = 100
MUT = os.environ.get('HF_MUT', '')   # Gegenprobe: sockel (Glas 10 cm zu hoch), rand (Rand 5 cm zu schmal), tuer (Tür 10 cm zu breit) – Ausgabe nach HF_AUS
if os.environ.get('HF_AUS'): AUS = os.environ['HF_AUS']; os.makedirs(AUS, exist_ok=True)
TAB = json.load(open(os.path.join(ROOT, 'daten/haustypen.json')))['typen']['A']['eg']

def maske(a):
    m = (a[:, :, 0] > 180) & (a[:, :, 2] > 180) & (a[:, :, 1] < 90)
    if a.shape[2] == 4: m |= a[:, :, 3] < 128   # Klinker-Bild: Glas kam als durchsichtige Fläche statt Magenta
    return m

def glasbox(a, x0=0, x1=None):
    """größte Magenta-Spaltengruppe im Bereich [x0,x1): (gx0, gx1, gy0, gy1) in px, halboffen"""
    m = maske(a)[:, x0:x1]; cols = m.sum(0) > 5; best = None; x = 0; W = len(cols)
    while x < W:
        if cols[x]:
            s = x
            while x < W and cols[x]: x += 1
            sub = m[:, s:x]; rows = np.nonzero(sub.sum(1) > 0.5 * (x - s))[0]
            runs = np.split(rows, np.nonzero(np.diff(rows) > 1)[0] + 1); rr = max(runs, key=len)   # längster zusammenhängender Zeilenlauf (Randzeilen weg)
            b = (s + x0, x + x0, int(rr.min()), int(rr.max()) + 1)
            if best is None or (b[1] - b[0]) * (b[3] - b[2]) > (best[1] - best[0]) * (best[3] - best[2]): best = b
        x += 1
    return best

def stueck(n_aus, quell, ziel):
    """Abbildung Ausgabe-px → Quell-px, stückweise linear: quell/ziel = Stützstellen (aufsteigend)"""
    return np.interp(np.arange(n_aus) + 0.5, ziel, quell) - 0.5

def resample(a, xs, ys):
    xi = np.clip(np.round(xs).astype(int), 0, a.shape[1] - 1); yi = np.clip(np.round(ys).astype(int), 0, a.shape[0] - 1)
    return a[yi[:, None], xi[None, :]]

def schreibe(key, b):
    m0 = maske(b); g = glasbox(np.dstack([m0 * 255, np.zeros_like(m0, int), m0 * 255]).astype(int))
    m = np.zeros_like(m0); m[g[2]:g[3], g[0]:g[1]] = m0[g[2]:g[3], g[0]:g[1]]   # nur das Glasfeld wird Loch (Randpixel der Vorschau bleiben Wand)
    rgba = np.dstack([b[:, :, :3], np.where(m, 0, 255)]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(AUS, key + '.webp'), lossless=True)
    return m

def miss(m, H):
    """Glasfeld im FERTIGEN Bild messen (Kanten der Magenta-Fläche) → m über Fuß bzw. vom Rand"""
    g = glasbox(np.dstack([m * 255, np.zeros_like(m, int), m * 255]).astype(int))
    W = m.shape[1]
    return g, {'links': g[0] / PX, 'rechts': (W - g[1]) / PX, 'unten': (H - g[3]) / PX, 'oben': (H - g[2]) / PX}

def schau(src, mat, out):
    a = np.asarray(Image.open(os.path.join(Q, src)).convert('RGBA')).astype(int); h0, w0 = a.shape[:2]
    gx0, gx1, gy0, gy1 = glasbox(a)
    pf, ra = TAB['pfeiler']['breite'], TAB['rahmen']['breite']
    for k, hk in (('42', '4.2'), ('36', '3.6')):
        Hm = TAB['hoehen'][hk]; H = round(float(hk) * PX)
        oben_m = float(hk) - Hm['kaempfer_unten']   # Wand über dem Glas (Kämpfer, Band, Gesims)
        ys = stueck(H, [0, gy0, gy1, h0], [0, oben_m * PX, H - (Hm['sockel'] + (0.1 if MUT == 'sockel' else 0)) * PX, H])
        rd = 0.05 if MUT == 'rand' else 0
        for suf, l, r in (('', pf / 2 + ra - rd, pf / 2 + ra), ('_el', pf + ra, pf / 2 + ra), ('_er', pf / 2 + ra, pf + ra), ('_el_er', pf + ra, pf + ra)):
            W = round(2.97 * PX)   # Bezugsbreite (Mitte der Achsbreiten); Mitte wird im Spiel gezogen
            xs = stueck(W, [0, gx0, gx1, w0], [0, l * PX, W - r * PX, W])
            key = 'hf_schau_' + k + suf + ('' if mat == 'putz' else '_' + mat)
            m = schreibe(key, resample(a, xs, ys)); g, gm = miss(m, H)
            out[key] = {'bild': 'art/spiel/fassade/' + key + '.webp', 'px_m': PX, 'quelle': src, 'material': mat, 'groesse_m': [W / PX, H / PX],
                        'glas_m': {kk: round(v, 3) for kk, v in gm.items()}, 'gemessen_px': list(map(int, g)), 'quelle_glas_px': [gx0, gx1, gy0, gy1]}

def tueren(src, out):
    a = np.asarray(Image.open(os.path.join(Q, src)).convert('RGB')).astype(int); h0, w0 = a.shape[:2]
    for art, x0, x1, B, Hh in (('tuer', 0, w0 // 2, TAB['ladentuer']['breite'], TAB['ladentuer']['hoehe']),
                               ('haustuer', w0 // 2, w0, TAB['haustuer']['breite'], TAB['haustuer']['hoehe'])):
        gx0, gx1, gy0, gy1 = glasbox(a, x0, x1)
        sx, sy = (gx1 - gx0) / B, (gy1 - gy0) / Hh            # Quell-px je m (Öffnung = Tabelle)
        rand = 0.3
        for k, hk in (('42', '4.2'), ('36', '3.6')):
            Hm = TAB['hoehen'][hk]; Ht = Hm['kaempfer_unten']   # Teil reicht bis unter den Kämpfer (darüber das Band)
            H = round(Ht * PX); W = round((B + 2 * rand) * PX)
            xs = stueck(W, [gx0 - rand * sx, gx0, gx1, gx1 + rand * sx], [0, rand * PX, W - (rand - (0.1 if MUT == 'tuer' else 0)) * PX, W])
            ys = stueck(H, [gy1 - Ht * sy, gy0, gy1], [0, H - Hh * PX, H])
            key = 'hf_' + art + '_' + k; m = schreibe(key, resample(a, xs, ys)); g, gm = miss(m, H)
            out[key] = {'bild': 'art/spiel/fassade/' + key + '.webp', 'px_m': PX, 'quelle': src, 'groesse_m': [W / PX, H / PX],
                        'glas_m': {'breite': round((g[1] - g[0]) / PX, 3), 'unten': round(gm['unten'], 3), 'oben': round(gm['oben'], 3)},
                        'mitte_versatz_m': round(((g[0] + g[1]) / 2 - W / 2) / PX, 3), 'gemessen_px': list(map(int, g)), 'quelle_glas_px': [gx0, gx1, gy0, gy1],
                        'quelle_px_m': [round(sx, 1), round(sy, 1)]}

if __name__ == '__main__':
    out = {'hinweis': 'Teile-Maße des EG-Bausatzes (Lauf H 26). glas_m im fertigen Bild über die Magenta-Fläche gemessen (tools/karte3/fassade_teile.py), nicht aus der Tabelle. Quellen: 768-px-Vorschauen der fal-Bilder (HERKUNFT.md).'}
    schau('schau_putz.png', 'putz', out)
    if os.path.exists(os.path.join(Q, 'schau_klinker.png')): schau('schau_klinker.png', 'klinker', out)
    tueren('tueren.png', out)
    json.dump(out, open(os.path.join(AUS, 'teile.json'), 'w'), ensure_ascii=False, indent=1)
    for k, v in out.items():
        if k != 'hinweis': print(k, v['groesse_m'], v['glas_m'])
