#!/usr/bin/env python3
# THE BLOCK – Glas in den Fassadenbildern (Auftrag 2026-12-09-1348-licht, Bauzettel docs/plan/bauzettel-licht.md): Alpha 255 = Wand, 200 = Glas.
# Der Shader (tools/karte3/licht.glsl) lässt nachts nur Glas leuchten. Bei Tabellen-Fassaden trägt das Alpha die Nummer des Fensters (160 + 8 × i), damit ein Fenster als Ganzes an oder aus ist (Befund 22). Rechteck der Öffnung je Bildfamilie (gemessen am Bild, 09.12.), darin nur Bildpunkte,
# die sich vom Putz am Bildrand unterscheiden. Aufruf über welt3.py (LICHT=1); zur Sichtprüfung: python3 tools/karte3/licht_glas.py → art/karte3/licht/glas-blatt.jpg
import re, io, base64
from PIL import Image, ImageFilter
import numpy as np
RECHTECK = [   # (Muster des Schlüssels, (u0, v0, u1, v1) als Anteil, v von oben)
    (r'^ri_og[023]$', (.28, .20, .72, .78)), (r'^ri_og[17]$', (.28, .20, .72, .37)), (r'^ri_og[456]$', (.28, .27, .72, .85)),
    (r'^ri_kiosk_l$', (.12, .29, .95, .78)), (r'^ri_kiosk_r$', (.03, .38, .35, .72)), (r'^ri_tuer$', (.14, .14, .86, .27)),
    (r'^e_og\d$', (.25, .12, .78, .68)), (r'^k_og\d$', (.27, .12, .77, .72)), (r'^p_og\d$', (.10, .20, .92, .68)),
    (r'^g_eg_f\d$', (.25, .12, .75, .62)), (r'^l_schau\d+$', (.04, .24, .96, .76)), (r'^l_tuer\d+$', (.18, .30, .82, .64)),
]
GEMACHT = []
OG = lambda xs, v0, v1: [(a, v0, b, v1) for a, b in xs]
FASSADE = {   # alte Fassadenbilder (1024 × 572, oben Obergeschoss, unten Erdgeschoss; Türen bleiben dunkel), am Bild gemessen 09.12. (Raster 1/20)
    'altbau_bogen': OG([(.14, .21), (.37, .45), (.58, .66), (.80, .875)], .19, .41) + [(.075, .60, .27, .92), (.575, .62, .66, .88), (.80, .62, .88, .88)],
    'altbau_bogen_e': OG([(.12, .21), (.35, .44), (.57, .66), (.79, .89)], .12, .41) + [(.06, .60, .27, .90), (.56, .58, .67, .90)],
    'altbau_mint': OG([(.14, .215), (.37, .445), (.57, .645), (.805, .88)], .17, .39) + [(.09, .60, .28, .88), (.57, .60, .645, .86), (.805, .60, .885, .86)],
    'altbau_mint_e': OG([(.10, .20), (.35, .44), (.59, .67), (.82, .91)], .16, .39) + [(.055, .60, .26, .88), (.58, .60, .67, .84), (.81, .60, .90, .88)],
    'altbau_ocker': OG([(.125, .21), (.37, .45), (.585, .665), (.81, .895)], .16, .40) + [(.07, .62, .29, .95), (.585, .62, .675, .87), (.81, .62, .895, .87)],
    'altbau_ocker_e': OG([(.12, .20), (.35, .435), (.58, .665), (.81, .895)], .16, .41) + [(.07, .62, .27, .95), (.58, .62, .67, .87), (.805, .62, .90, .87)],
    'altbau_rot': OG([(.13, .21), (.36, .44), (.575, .66), (.80, .88)], .17, .405) + [(.11, .61, .30, .97), (.575, .61, .66, .88), (.80, .61, .88, .88)],
    'altbau_rot_e': OG([(.12, .20), (.35, .44), (.57, .655), (.80, .89)], .16, .40) + [(.075, .60, .28, .93), (.80, .60, .89, .88)],
    'fachwerk': OG([(.11, .195), (.35, .44), (.59, .665), (.82, .90)], .11, .35) + [(.06, .62, .25, .86), (.575, .62, .68, .85), (.81, .62, .915, .85)],
    'kiez_backstein': OG([(.125, .22), (.36, .455), (.59, .68), (.82, .91)], .11, .40) + [(.075, .60, .285, .93), (.59, .60, .68, .89), (.82, .60, .91, .89)],
    'kiez_ocker': OG([(.11, .21), (.35, .445), (.575, .675), (.81, .91)], .12, .39) + [(.06, .59, .27, .92), (.575, .60, .675, .88), (.81, .60, .91, .88)],
    'platte': OG([(.075, .20), (.32, .45), (.56, .685), (.805, .93)], .16, .37) + [(.075, .56, .20, .78), (.56, .56, .685, .78), (.805, .56, .93, .78)],
}
FASSADE['fachwerk_e'] = FASSADE['fachwerk']; FASSADE['platte_e'] = FASSADE['platte']
AUTO = r'^f2_(' + '|'.join(FASSADE) + r')$'
KIT_F = {   # Fassaden des Welt-Kits (art/welt/kit/f_*.webp, 768 × 512, gleiche Lage: oben Obergeschoss, unten Erdgeschoss), am Bild gemessen 09.12. (Raster 1/20)
    'f_kern': OG([(.11, .25), (.43, .575), (.755, .895)], .065, .35) + [(.445, .545, .565, .825), (.765, .545, .888, .825)],
    'f_mitte': OG([(.11, .31), (.40, .60), (.695, .895)], .07, .31) + [(.125, .695, .495, .87), (0, .545, .045, .825), (.945, .545, 1, .825)],
    'f_einfach': OG([(.10, .27), (.42, .58)], .06, .27) + [(.725, .06, .895, .245), (.105, .55, .275, .75), (.725, .55, .90, .76)],
    'f_halle': OG([(.055, .27), (.375, .625), (.73, .945)], .065, .375) + [(.055, .58, .25, .805), (.75, .58, .945, .805)],
    'f_altbau': OG([(.12, .24), (.445, .555), (.76, .88)], .056, .347) + [(.12, .563, .24, .848), (.76, .563, .88, .848)],
    'f_platte': OG([(.08, .27), (.73, .92)], .085, .30) + [(.40, .12, .60, .27), (.08, .57, .27, .81), (.73, .57, .92, .81)],
}
def glas_art(k):
    if re.match(AUTO, k): return FASSADE[k[3:]]
    if k in KIT_F: return KIT_F[k]
    for m, r in RECHTECK:
        if re.match(m, k): return r
    return None
def maske(im, r, k=''):
    if isinstance(r, list):   # Rechtecke aus der Tabelle, je Seite 6 % nach innen
        h, w = im.size[1], im.size[0]; out = np.zeros((h, w), 'uint8')
        for i, (u0, v0, u1, v1) in enumerate(r): du, dv = (u1 - u0) * .06, (v1 - v0) * .04; out[int((v0 + dv) * h):int((v1 - dv) * h), int((u0 + du) * w):int((u1 - du) * w)] = i + 1
        return out
    a = np.asarray(im.convert('RGB'), dtype=float); h, w, _ = a.shape
    rand = np.concatenate([a[:, :max(2, w // 14)].reshape(-1, 3), a[:, -max(2, w // 14):].reshape(-1, 3)])
    putz = np.median(rand, axis=0); ab = np.sqrt(((a - putz) ** 2).sum(axis=2)); lu = a @ [.3, .59, .11]
    m = (ab > 46) | (lu < (putz @ [.3, .59, .11]) * .72)
    box = np.zeros_like(m); box[int(r[1] * h):int(r[3] * h), int(r[0] * w):int(r[2] * w)] = True
    m = Image.fromarray(((m & box) * 255).astype('uint8'))
    return np.asarray(m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))) > 127
def mit_glas(k, url):
    r = glas_art(k)
    if not r: return None
    roh = base64.b64decode(url.split(',', 1)[1]); im = Image.open(io.BytesIO(roh)).convert('RGB')
    m = maske(im, r); al = (np.where(m > 0, 152 + 8 * m.astype(int), 255) if m.dtype == np.uint8 else np.where(m, 200, 255)).astype('uint8'); m = m > 0; rgba = Image.merge('RGBA', (*im.split(), Image.fromarray(al)))
    b = io.BytesIO(); rgba.save(b, 'WEBP', quality=90, method=4); GEMACHT.append((k, im, m))
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def blatt(pfad):
    if not GEMACHT: return
    W, H, C = 120, 160, 12; n = len(GEMACHT); s = Image.new('RGB', (W * C, H * ((n + C - 1) // C)), 'white')
    for i, (k, im, m) in enumerate(sorted(GEMACHT, key=lambda q: q[0])):
        a = np.asarray(im, dtype=float); a[m] = a[m] * .35 + np.array([255, 200, 0]) * .65
        s.paste(Image.fromarray(a.astype('uint8')).resize((W, H)), ((i % C) * W, (i // C) * H))
    import os; os.makedirs(os.path.dirname(pfad), exist_ok=True); s.save(pfad, quality=82)
if __name__ == '__main__':
    import glob, os
    for f in sorted(glob.glob('art/spiel/raster/*.webp')) + sorted(glob.glob('art/spiel/grundteile/*.webp')) + sorted(glob.glob('art/spiel/fassade/*.webp')) + ['art/welt/kit/%s.webp' % k for k in KIT_F]:
        k = os.path.basename(f)[:-5]; k = ('ri_' + k) if '/raster/' in f else ('f2_' + k) if '/fassade/' in f else k
        if glas_art(k): mit_glas(k, 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode())
    blatt('art/karte3/licht/glas-blatt.jpg'); print(len(GEMACHT), 'Bilder → art/karte3/licht/glas-blatt.jpg')
