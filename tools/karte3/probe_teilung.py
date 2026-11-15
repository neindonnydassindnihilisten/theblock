#!/usr/bin/env python3
# THE BLOCK – Probebild der Teilung nach Vorbild (Fassung 2, 15.11.2026, Auftrag 14:42; Fassung 1 nach F45, Probe 13:12). Ändert nichts an der Karte.
# Vorbild: SB5, SB6, SB12 (Probe, keine Bauregel) – oben das Vorbild im selben Maßstab (Hamburg, Grundkarte 1:5000, Karolinenviertel) und das Kataster Dresden.
# Je Block drei Bilder: bisher (Karte), Probe 13:12 (teilung.py aus Commit bac2c87), neu (teilung.py jetzt: N2 Breiten streuen, N3 Grenzen rechtwinklig
# zur eigenen Front, N4 Blockrand rundum).
# Aufruf: python3 tools/karte3/probe_teilung.py → art/karte3/probe-teilung.png (acht Stellen) und art/karte3/probe-teilung-zufall.png (20 zufällige Blöcke)
import sys, json, math, os, subprocess, tempfile, importlib.util, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
from matplotlib.path import Path
import teilung, flaechen
NUT_NEU = {u['code']: u for u in flaechen.NUTZUNGEN}   # „neu“ mit den Nutzungen von jetzt (50er als Wohnhof, Siedlung 11–20 m, Auftrag 16:00)
# Probe 13:12 zum Vergleich: dieselbe Datei aus dem Stand vor dieser Fassung
_alt = subprocess.run(['git', '-C', ROOT, 'show', 'bac2c87:tools/karte3/teilung.py'], capture_output=True, text=True).stdout
_tmp = tempfile.NamedTemporaryFile('w', suffix='.py', delete=False); _tmp.write(_alt); _tmp.close()
_sp = importlib.util.spec_from_file_location('teilung_1312', _tmp.name); teilung_1312 = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(teilung_1312)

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
lab, nlab = ndi.label(BAU)
SEG = np.array([[a[0], a[1], b[0], b[1], s['w'] / 2 + s['sw']] for s in K['strassen'] if s['kl'] != 'schnell' for a, b in zip(s['p'], s['p'][1:])])
NUT = {u['code']: u for u in K['nutzungen']}
ORTE = [('Altstadt (Bild 1)', 859, 1663), ('Hafenvorstadt (Bild 2)', 700, 1612), ('Bahnhofsviertel (Bild 3)', 783, 1332), ('Bahnhofsviertel (Bild 4)', 976, 1354), ('Ostvorstadt', 1900, 1450), ('Altstadt am Markt', 1250, 1880), ('Altstadt mit Kopfzone (Meldung 15:43)', 1476, 1639), ('Siedlung (SB9, Vorbild Reutershagen)', 907, 715)]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); FK = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); S = 8


def segs_am(blk):
    jj, ii = np.nonzero(blk); bx0, bx1, by0, by1 = X[jj, ii].min() - 20, X[jj, ii].max() + 20, Y[jj, ii].min() - 20, Y[jj, ii].max() + 20
    sel = SEG[(np.maximum(SEG[:, 0], SEG[:, 2]) > bx0) & (np.minimum(SEG[:, 0], SEG[:, 2]) < bx1) & (np.maximum(SEG[:, 1], SEG[:, 3]) > by0) & (np.minimum(SEG[:, 1], SEG[:, 3]) < by1)]
    fj, fi = np.nonzero(blk & ZUG); fx, fy = X[fj, fi], Y[fj, fi]; nah = []
    for s in sel:                                            # nur Stücke, die wirklich am Block liegen (Abstand < Band + 6 m zu einem Frontfeld)
        d = s[2:4] - s[:2]; l2 = max(d @ d, 1e-9); t = np.clip(((fx - s[0]) * d[0] + (fy - s[1]) * d[1]) / l2, 0, 1)
        nah.append(np.hypot(fx - s[0] - t * d[0], fy - s[1] - t * d[1]).min() < s[4] + 6)
    return sel[np.array(nah, bool), :4] if len(sel) else sel


def bild(blk, Z, titel, lin=None, S_=S):
    jj, ii = np.nonzero(blk); j0, j1, i0, i1 = max(jj.min() - 6, 0), jj.max() + 7, max(ii.min() - 6, 0), ii.max() + 7
    sub = Z[j0:j1, i0:i1]; t = T[j0:j1, i0:i1]
    rgb = np.full(sub.shape + (3,), 245, np.uint8); rgb[t == 1] = (130, 130, 130); rgb[t == 2] = (205, 200, 190); rgb[t == 3] = (170, 200, 150)
    rgb[sub > 0] = (232, 214, 182)
    im = Image.fromarray(rgb).resize((sub.shape[1] * S_, sub.shape[0] * S_), Image.NEAREST); d = ImageDraw.Draw(im)
    if lin is not None:
        ox, oy = i0 * M, j0 * M
        for x0_, y0_, x1_, y1_ in lin: d.line([((x0_ - ox) / M * S_, (y0_ - oy) / M * S_), ((x1_ - ox) / M * S_, (y1_ - oy) / M * S_)], fill=(60, 40, 25), width=3 if S_ >= 6 else 2)
    else:
        for (dj, di) in ((0, 1), (1, 0)):
            a_ = sub[:sub.shape[0] - dj, :sub.shape[1] - di]; b_ = sub[dj:, di:]
            for q, p in zip(*np.nonzero((a_ != b_) & (a_ > 0) & (b_ > 0))):
                if di: d.line([((p + 1) * S_, q * S_), ((p + 1) * S_, (q + 1) * S_)], fill=(80, 60, 40), width=2)
                else: d.line([(p * S_, (q + 1) * S_), ((p + 1) * S_, (q + 1) * S_)], fill=(80, 60, 40), width=2)
    # 20-m-Balken
    d.line([(6, im.height - 8), (6 + 20 / M * S_, im.height - 8)], fill=(0, 0, 0), width=3); d.text((10 + 20 / M * S_, im.height - 18), '20 m', font=FK, fill=(0, 0, 0))
    d.rectangle([0, 0, im.width, 20], fill=(255, 255, 255)); d.text((4, 2), titel, font=F if S_ >= 6 else FK, fill=(0, 0, 0)); return im


def _zusammengelegt(l, nr):
    """wie flaechen.grenzen: Linie weg, wenn links und rechts dasselbe Grundstück liegt (nach keile_weg)."""
    x0, y0, x1, y1 = l; L_ = math.hypot(x1 - x0, y1 - y0)
    if L_ < 1: return True
    t_ = np.array([(x1 - x0) / L_, (y1 - y0) / L_]); n_ = np.array([-t_[1], t_[0]]); pr = 0; gl = 0
    for q in np.linspace(.15, .85, 5):
        P_ = np.array([x0, y0]) + t_ * L_ * q; a_ = P_ + n_ * 1.6; b_ = P_ - n_ * 1.6
        va = nr[int(a_[1] / M), int(a_[0] / M)] if 0 <= a_[0] < N * M and 0 <= a_[1] < N * M else 0
        vb = nr[int(b_[1] / M), int(b_[0] / M)] if 0 <= b_[0] < N * M and 0 <= b_[1] < N * M else 0
        if va > 0 and vb > 0: pr += 1; gl += va == vb
    return pr > 0 and gl > pr / 2


def teil(blk, u_):
    segs = segs_am(blk)
    un = NUT_NEU.get(u_['code'], u_)
    if un['teilung'] == 'ganz': neu = blk.astype(int); reihen = []; lin = []        # Wohnhof: ein Grundstück je Block
    else:
        neu, reihen = teilung.teile(blk, X, Y, ZUG, segs, un, M); neu = teilung.keile_weg(neu, blk, X, Y, M); lin = teilung.linien(np.where(blk, neu, 0), reihen, X, Y, M)
        lin = [l for l in lin if not _zusammengelegt(l, neu)]
    alt, r_alt = teilung_1312.teile(blk, X, Y, ZUG, segs, u_, M); lin_alt = teilung_1312.linien(np.where(blk, alt, 0), r_alt, X, Y, M)
    return neu, reihen, lin, alt, r_alt, lin_alt


def beschreibung(reihen):
    if not reihen: return 'ein Grundstück (Wohnhof)'
    k = sum(1 for r in reihen if r['art'] == 'kopf'); rr = [r for r in reihen if r['art'] == 'reihe']
    br = [round(w) for r in rr for w in r['breiten']]
    return '%s%s, Breiten %s m' % ('zwei Reihen' if rr and rr[0]['zwei'] else 'eine Reihe', (' + %d Kopf' % k) if k else '', ('%d–%d' % (min(br), max(br))) if br else '–')


# ---------- Vorbild im selben Maßstab (S Bildpunkte je 3 m) ----------
V = Image.open(os.path.join(ROOT, 'art/vorbilder/hamburg-1115/grundkarte-5000-st-pauli-2007.jpg')).convert('RGB')
f_ = S / M * 0.579                                           # Grundkarte: 0,579 m je Bildpunkt
vb = V.crop((880, 220, 1090, 480)); vb = vb.resize((int(vb.width * f_), int(vb.height * f_)), Image.LANCZOS); dv = ImageDraw.Draw(vb)
dv.rectangle([0, 0, vb.width, 20], fill=(255, 255, 255)); dv.text((4, 2), 'Vorbild: Hamburg, Karolinenviertel (Grundkarte 1:5000), gleicher Maßstab', font=F, fill=(0, 0, 0))
dv.line([(6, vb.height - 8), (6 + 20 / M * S, vb.height - 8)], fill=(200, 0, 0), width=3); dv.text((10 + 20 / M * S, vb.height - 22), '20 m', font=F, fill=(200, 0, 0))
dr = Image.open(os.path.join(ROOT, 'art/vorbilder/kataster-1115/dresden-altstadt-blatt21.jpg')).convert('RGB'); dr = dr.resize((int(dr.width * vb.height / dr.height), vb.height)); dd = ImageDraw.Draw(dr)
dd.rectangle([0, 0, dr.width, 20], fill=(255, 255, 255)); dd.text((4, 2), 'Vorbild: Kataster Dresden (ohne Maßstab)', font=F, fill=(0, 0, 0))
rs = Image.open(os.path.join(ROOT, 'art/vorbilder/reutershagen-1115/bebauungsplan-kleinsiedlung-schutow-1930er.jpg')).convert('RGB')   # SB9 (zweiter Prüfer 2.6)
rs = rs.resize((int(rs.width * vb.height / rs.height), vb.height)); dz = ImageDraw.Draw(rs)
dz.rectangle([0, 0, rs.width, 20], fill=(255, 255, 255)); dz.text((4, 2), 'Vorbild SB9: Kleinsiedlung Rostock-Schutow (ohne Maßstab)', font=F, fill=(0, 0, 0))
kopfzeile = Image.new('RGB', (vb.width + dr.width + rs.width + 20, vb.height), 'white'); kopfzeile.paste(vb, (0, 0)); kopfzeile.paste(dr, (vb.width + 10, 0)); kopfzeile.paste(rs, (vb.width + dr.width + 20, 0))

# ---------- acht Stellen ----------
tafeln = [kopfzeile]
for name, x, y in ORTE:
    j, i = int(y / M), int(x / M); w_ = lab[max(j - 6, 0):j + 7, max(i - 6, 0):i + 7]; L_ = int(np.bincount(w_[w_ > 0]).argmax()) if (w_ > 0).any() else 0
    if L_ == 0: print('kein Block bei', name); continue
    blk = lab == L_; jj, ii = np.nonzero(blk); u_ = NUT[int(np.bincount(NU[blk]).argmax())]
    neu, reihen, lin, alt, r_alt, lin_alt = teil(blk, u_)
    a1 = bild(blk, np.where(blk, G, 0), '%s: bisher' % name)
    a2 = bild(blk, np.where(blk, alt, 0), 'Probe 13:12: %d' % alt.max(), lin_alt)
    a3 = bild(blk, np.where(blk, neu, 0), 'neu: %d, %s' % (neu.max(), beschreibung(reihen)), lin)
    t = Image.new('RGB', (a1.width * 3 + 20, a1.height), 'white'); t.paste(a1, (0, 0)); t.paste(a2, (a1.width + 10, 0)); t.paste(a3, (2 * a1.width + 20, 0)); tafeln.append(t)
    print('%-26s %-26s Block %3.0f × %3.0f m  13:12 %3d  neu %3d  %s' % (name, NUT_NEU.get(u_['code'], u_)['n'], X[jj, ii].max() - X[jj, ii].min() + 3, Y[jj, ii].max() - Y[jj, ii].min() + 3, alt.max(), neu.max(), beschreibung(reihen)))
W = max(t.width for t in tafeln); H = sum(t.height + 10 for t in tafeln)
out = Image.new('RGB', (W, H), 'white'); y = 0
for t in tafeln: out.paste(t, (0, y)); y += t.height + 10
out.save(os.path.join(ROOT, 'art/karte3/probe-teilung.png')); print('probe-teilung.png', out.size)

# ---------- 20 zufällige Blöcke (fester Zufall), je bisher | neu ----------
rng = np.random.default_rng(1115); groesse = ndi.sum(BAU, lab, range(1, nlab + 1))
kand = [k + 1 for k in range(nlab) if groesse[k] >= 40]
wahl = rng.choice(kand, size=min(20, len(kand)), replace=False); tafeln = []
for L_ in wahl:
    blk = lab == L_; jj, ii = np.nonzero(blk); u_ = NUT[int(np.bincount(NU[blk]).argmax())]
    neu, reihen, lin, alt, r_alt, lin_alt = teil(blk, u_)
    cx, cy = X[jj, ii].mean(), Y[jj, ii].mean()
    a1 = bild(blk, np.where(blk, G, 0), 'bisher (%.0f, %.0f)' % (cx, cy), S_=5); a2 = bild(blk, np.where(blk, neu, 0), 'neu: %s %d, %s' % (NUT_NEU.get(u_['code'], u_)['n'].split()[0], neu.max(), beschreibung(reihen)), lin, S_=5)
    t = Image.new('RGB', (a1.width + a2.width + 10, a1.height), 'white'); t.paste(a1, (0, 0)); t.paste(a2, (a1.width + 10, 0))
    if t.width > 900: t = t.resize((900, max(1, int(t.height * 900 / t.width))), Image.LANCZOS)     # sehr lange Blöcke (Speicher am Kai) verkleinert
    tafeln.append(t)
    print('zufällig (%4.0f, %4.0f) %-26s neu %3d  %s' % (cx, cy, NUT_NEU.get(u_['code'], u_)['n'], neu.max(), beschreibung(reihen)))
spalten = 3; zeilen_ = math.ceil(len(tafeln) / spalten); bw = max(t.width for t in tafeln)
hz = [max(t.height for t in tafeln[r * spalten:(r + 1) * spalten]) for r in range(zeilen_)]
out = Image.new('RGB', (spalten * (bw + 20), sum(hz) + 10 * zeilen_), 'white'); y = 0
for r in range(zeilen_):
    for s_, t in enumerate(tafeln[r * spalten:(r + 1) * spalten]): out.paste(t, (s_ * (bw + 20), y))
    y += hz[r] + 10
out.save(os.path.join(ROOT, 'art/karte3/probe-teilung-zufall.png')); print('probe-teilung-zufall.png', out.size)
os.unlink(_tmp.name)
