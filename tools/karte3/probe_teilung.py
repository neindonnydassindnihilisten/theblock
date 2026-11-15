# THE BLOCK – Probebild der Teilung nach Vorbild (15.11.2026, nach F45): sechs Blöcke, links bisher, rechts neu (tools/karte3/teilung.py). Ändert nichts an der Karte.
# Aufruf: python3 tools/karte3/probe_teilung.py → art/karte3/probe-teilung.png
import sys, json, math, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
from matplotlib.path import Path
import teilung, flaechen as FL
K = json.load(open(os.path.join(ROOT, 'art/karte3/karte.json'))); N = K['w']; M = 3
def rle(r, dt):
    a = np.zeros(N * N, dt); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(N, N)
T = rle(K['t'], np.uint8); NU = rle(K['nutzung'], np.uint8); G = rle(K['grund'], np.int32)
c = (np.arange(N) + .5) * M; X, Y = np.meshgrid(c, c); P = np.c_[X.ravel(), Y.ravel()]
PL = np.zeros((N, N), bool)
for pl in K['plaetze']: PL |= Path(pl['p']).contains_points(P).reshape(N, N)
BAU = (T == 8) & ~PL & (NU > 0) & (NU != 39) & (NU != 35)
ZUG = ndi.binary_dilation(np.isin(T, (1, 2)) | PL)
lab, _ = ndi.label(BAU)
SEG = np.array([[a[0], a[1], b[0], b[1], s['w'] / 2 + s['sw']] for s in K['strassen'] if s['kl'] != 'schnell' for a, b in zip(s['p'], s['p'][1:])])
NUT = {u['code']: u for u in K['nutzungen']}
ORTE = [('Altstadt (Bild 1)', 859, 1663), ('Hafenvorstadt (Bild 2)', 700, 1612), ('Bahnhofsviertel (Bild 3)', 783, 1332), ('Bahnhofsviertel (Bild 4)', 976, 1354), ('Ostvorstadt', 1900, 1450), ('Altstadt am Markt', 1250, 1880)]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16); S = 8
tafeln = []
for name, x, y in ORTE:
    j, i = int(y / M), int(x / M); w_ = lab[max(j-6,0):j+7, max(i-6,0):i+7]; L_ = int(np.bincount(w_[w_ > 0]).argmax()) if (w_ > 0).any() else 0
    if L_ == 0: print('kein Block bei', name); continue
    blk = lab == L_; jj, ii = np.nonzero(blk); u_ = NUT[int(np.bincount(NU[blk]).argmax())]
    bx0, bx1, by0, by1 = X[jj, ii].min() - 20, X[jj, ii].max() + 20, Y[jj, ii].min() - 20, Y[jj, ii].max() + 20
    sel = SEG[(np.maximum(SEG[:, 0], SEG[:, 2]) > bx0) & (np.minimum(SEG[:, 0], SEG[:, 2]) < bx1) & (np.maximum(SEG[:, 1], SEG[:, 3]) > by0) & (np.minimum(SEG[:, 1], SEG[:, 3]) < by1)]
    # nur Stücke, die wirklich am Block liegen (Abstand < Band + 6 m zu einem Frontfeld)
    fj, fi = np.nonzero(blk & ZUG); fx, fy = X[fj, fi], Y[fj, fi]; nah = []
    for s in sel:
        d = s[2:4] - s[:2]; l2 = max(d @ d, 1e-9); t = np.clip(((fx - s[0]) * d[0] + (fy - s[1]) * d[1]) / l2, 0, 1)
        nah.append(np.hypot(fx - s[0] - t * d[0], fy - s[1] - t * d[1]).min() < s[4] + 6)
    segs = sel[np.array(nah, bool), :4] if len(sel) else sel
    neu, reihen = teilung.teile(blk, X, Y, ZUG, segs, u_, M)
    j0, j1, i0, i1 = jj.min() - 6, jj.max() + 7, ii.min() - 6, ii.max() + 7
    def bild(Z, titel):
        sub = Z[j0:j1, i0:i1]; t = T[j0:j1, i0:i1]
        rgb = np.full(sub.shape + (3,), 245, np.uint8); rgb[np.isin(t, (1,))] = (130, 130, 130); rgb[t == 2] = (205, 200, 190); rgb[t == 3] = (170, 200, 150)
        rgb[sub > 0] = (232, 214, 182)
        im = Image.fromarray(rgb).resize((sub.shape[1] * S, sub.shape[0] * S), Image.NEAREST); d = ImageDraw.Draw(im)
        if titel.startswith('neu'):
            ox, oy = i0 * M, j0 * M
            for x0_, y0_, x1_, y1_ in teilung.linien(np.where(blk, neu, 0), reihen, X, Y, M):
                d.line([((x0_ - ox) / M * S, (y0_ - oy) / M * S), ((x1_ - ox) / M * S, (y1_ - oy) / M * S)], fill=(60, 40, 25), width=3)
            d.rectangle([0, 0, im.width, 22], fill=(255, 255, 255)); d.text((4, 2), titel, font=F, fill=(0, 0, 0)); return im
        for (dj, di) in ((0, 1), (1, 0)):
            a_ = sub[:sub.shape[0] - dj, :sub.shape[1] - di]; b_ = sub[dj:, di:]
            for q, p in zip(*np.nonzero((a_ != b_) & (a_ > 0) & (b_ > 0))):
                if di: d.line([((p + 1) * S, q * S), ((p + 1) * S, (q + 1) * S)], fill=(80, 60, 40), width=2)
                else: d.line([(p * S, (q + 1) * S), ((p + 1) * S, (q + 1) * S)], fill=(80, 60, 40), width=2)
        d.rectangle([0, 0, im.width, 20], fill=(255, 255, 255)); d.text((4, 2), titel, font=F, fill=(0, 0, 0)); return im
    alt = np.where(blk, G, 0); a1 = bild(alt, '%s: bisher' % name); a2 = bild(np.where(blk, neu, 0), 'neu: %d Grundstücke, %s' % (neu.max(), 'zwei Reihen' if reihen[0]['zwei'] else 'eine Reihe'))
    t = Image.new('RGB', (a1.width * 2 + 10, a1.height), 'white'); t.paste(a1, (0, 0)); t.paste(a2, (a1.width + 10, 0)); tafeln.append(t)
    print(name, u_['n'], 'Block %.0f × %.0f' % (X[jj, ii].max() - X[jj, ii].min() + 3, Y[jj, ii].max() - Y[jj, ii].min() + 3), 'neu', neu.max(), [(r['n'], round(r['br'], 1)) for r in reihen])
W = max(t.width for t in tafeln); H = sum(t.height + 10 for t in tafeln)
out = Image.new('RGB', (W, H), 'white'); y = 0
for t in tafeln: out.paste(t, (0, y)); y += t.height + 10
out.save(os.path.join(ROOT, 'art/karte3/probe-teilung.png')); print(out.size)
