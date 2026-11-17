# Probebilder L2d: je gemeldete Stelle Foto | vorher (L2) | Probe (mit Sprung) | Variante ohne Sprung, dazu ein Blatt mit dem Vorbild
import os, sys, json, numpy as np
sys.path.insert(0, '/home/claude/theblock/tools/karte3'); import geo_boden as GB, boden_formen as BFo
from PIL import Image, ImageDraw, ImageFont
import shapely
R = '/home/claude/theblock/'
NEU = os.environ.get('NEU', 'art/karte3/geo/stand-neubau-probe.json'); ORD = os.environ.get('ORDNER', 'art/karte3/probe-geo-neubau')
ST = [('vorher (L2)', json.load(open(R + 'art/karte3/geo/stand-l2.json'))), ('Neubau', json.load(open(R + NEU)))]
KAL = json.load(open('/home/claude/arbeit/l3b/kalib.json')); KR = json.load(open(R + 'art/karte3/befunde-1117/kreise.json'))
S = GB.vv(ST[0][1]['strassenraum']); GR = GB.vv(ST[0][1]['gruen']); WA = GB.vv(ST[0][1]['wasser'])
F = ImageFont.load_default()
def plan(D, cx, cy, h, px=420):
    s = 2 * h / px; im = Image.new('RGB', (px, px), 'white'); d = ImageDraw.Draw(im)
    P = lambda x, y: ((x - cx + h) / s, (y - cy + h) / s)
    box = shapely.box(cx - h, cy - h, cx + h, cy + h)
    def z(geom, fill, out=None):
        for t in BFo._teile(geom.intersection(box)):
            d.polygon([P(*c) for c in t.exterior.coords], fill=fill, outline=out)
            for i in t.interiors: d.polygon([P(*c) for c in i.coords], fill='white')
    z(S, (140, 140, 138)); z(GR, (165, 180, 140)); z(WA, (110, 135, 155))
    gs = D['grundstuecke']
    if D is not ST[0][1]:                                           # Probe: nur die geteilten Blöcke, der Rest wie vorher
        ids = {g['block'] for g in gs}; gs = gs + [g for g in ST[0][1]['grundstuecke'] if g['block'] not in ids]
    for g in gs:
        G = GB.vv(g['p'])
        if not G.intersects(box): continue
        z(G, (226, 202, 162), (70, 50, 30))
    return im
os.makedirs(R + ORD, exist_ok=True)
for n, es in KR.items():
    for k, e in enumerate(es):
        if e['groesse'][0] * e['groesse'][1] < 130: continue
        cx, cy = e['mitte']; h = max(e['groesse']) * .5 + 25
        # Foto-Ausschnitt um denselben Weltpunkt
        kal = KAL[n]; f = Image.open('/home/claude/eingang/z1741/b/%s.png' % n).convert('RGB'); W_ = f.size[0] / 2000
        px_ = lambda x, y: (1000 * W_ + (x - kal['x0']) / kal['s'] * W_, 701 * W_ + (y - kal['y0']) / kal['s'] * W_)
        a = px_(cx - h, cy - h); b = px_(cx + h, cy + h)
        foto = f.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))).resize((420, 420))
        teile = [('Meldung %s' % n, foto)] + [(t, plan(D, cx, cy, h)) for t, D in ST]
        bl = Image.new('RGB', ((len(ST) + 1) * 430 + 10, 450), 'white'); d = ImageDraw.Draw(bl)
        for i, (t, im) in enumerate(teile):
            bl.paste(im, (10 + i * 430, 25)); d.text((10 + i * 430, 6), t, fill='black', font=F)
        d.text((10, 437), 'Stelle (%d, %d) · Ausschnitt %d m' % (cx, cy, 2 * h), fill='black', font=F)
        bl.save(R + ORD + '/%s-%d.png' % (n, k))
print('ok')
