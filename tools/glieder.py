#!/usr/bin/env python3
# Gliederpuppe (Auftrag 12.11., 16:20): zerlegt EIN Bild (Figur im Profil ohne Arm + Arm daneben, transparent) in Teile mit Gelenken.
# Ergebnis: art/probe/glieder/atlas.png + rig.json (Maße in Metern, x nach vorn, y nach oben, Ursprung = Hüfte über dem Boden) + pruef_teile.png
import numpy as np, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); D = 'art/probe/glieder/'
GROESSE = 1.77
# Gelenkhöhen als Anteil der Figurhöhe von oben (Hals wird als schmalste Stelle gesucht), Arm als Anteil der Armlänge
ANT = dict(hals=(0.10, 0.20), schulter=0.205, huefte=0.485, knie=0.715, knoechel=0.925, arm_schulter=0.075, ellbogen=0.47)
def bauen(name='raucher_seite'):
    im = Image.open(D + name + '.webp').convert('RGBA'); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); A = np.asarray(im).astype(np.float32) / 255
    al = A[..., 3]; lab, n = ndi.label(al > 0.5); gr = np.bincount(lab.ravel()); gr[0] = 0; ids = np.argsort(gr)[::-1][:2]
    box = {}
    for i in ids: ys, xs = np.where(lab == i); box[i] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    fi, ai = sorted(ids, key=lambda i: box[i][0]); F = box[fi]; R = box[ai]                      # Figur links, Arm rechts
    mf = (lab == fi); ma = (lab == ai); H = F[3] - F[1]; mpp = GROESSE / H
    def reihe(m, y):
        xs = np.where(m[int(y)])[0]; return (xs.min(), xs.max() + 1) if len(xs) else (0, 0)
    mitte = lambda m, y: sum(reihe(m, y)) / 2; breite = lambda m, y: reihe(m, y)[1] - reihe(m, y)[0]
    y0, y1 = F[1] + ANT['hals'][0] * H, F[1] + ANT['hals'][1] * H; yh = min(range(int(y0), int(y1)), key=lambda y: breite(mf, y))
    G = dict(hals=(mitte(mf, yh), yh))
    for k in ['huefte', 'knie', 'knoechel']: y = F[1] + ANT[k] * H; G[k] = (mitte(mf, y), y)
    ys = F[1] + ANT['schulter'] * H; a, b = reihe(mf, ys); G['schulter'] = (a + 0.30 * (b - a), ys)
    LA = R[3] - R[1]; yas = R[1] + ANT['arm_schulter'] * LA; yae = R[1] + ANT['ellbogen'] * LA; GA = dict(schulter=(mitte(ma, yas), yas), ellbogen=(mitte(ma, yae), yae))
    dx, dy = G['schulter'][0] - GA['schulter'][0], G['schulter'][1] - GA['schulter'][1]            # Arm an die Schulter der Figur schieben
    G['ellbogen'] = (GA['ellbogen'][0] + dx, GA['ellbogen'][1] + dy)
    yy, xx = np.mgrid[0:al.shape[0], 0:al.shape[1]]
    def teil(m, oben, unten, gel_oben, gel_unten, src=None):
        # Zeilen zwischen den Schnitten, dazu an jedem Gelenk eine runde Lasche (Scheibe um das Gelenk, so breit wie das Glied dort)
        mk = m & (yy >= (oben if oben is not None else 0)) & (yy < (unten if unten is not None else 1e9))
        for g in (gel_oben, gel_unten):
            if g is None: continue
            r = breite(m, g[1]) / 2 * 1.04; mk |= m & ((xx - g[0]) ** 2 + (yy - g[1]) ** 2 <= r * r)
        return mk
    T = {}
    T['kopf'] = (teil(mf, None, G['hals'][1], None, G['hals']), G['hals'], 0, 0)
    T['rumpf'] = (teil(mf, G['hals'][1], G['huefte'][1], G['hals'], G['huefte']), G['huefte'], 0, 0)
    T['schenkel'] = (teil(mf, G['huefte'][1], G['knie'][1], G['huefte'], G['knie']), G['huefte'], 0, 0)
    T['wade'] = (teil(mf, G['knie'][1], G['knoechel'][1], G['knie'], G['knoechel']), G['knie'], 0, 0)
    T['fuss'] = (teil(mf, G['knoechel'][1], None, G['knoechel'], None), G['knoechel'], 0, 0)
    T['oberarm'] = (teil(ma, None, GA['ellbogen'][1], None, GA['ellbogen']), GA['schulter'], dx, dy)
    T['unterarm'] = (teil(ma, GA['ellbogen'][1], None, GA['ellbogen'], None), GA['ellbogen'], dx, dy)
    # Atlas: alle Teile in einer Reihe
    P = 4; zu = {}; x = P; hoch = 0
    for k, (mk, piv, ox, oy) in T.items():
        ys_, xs_ = np.where(mk); b = (xs_.min(), ys_.min(), xs_.max() + 1, ys_.max() + 1); zu[k] = (b, x); x += b[2] - b[0] + P; hoch = max(hoch, b[3] - b[1])
    W = 1 << int(np.ceil(np.log2(x))); Hh = 1 << int(np.ceil(np.log2(hoch + 2 * P))); at = np.zeros((Hh, W, 4), np.float32); rig = dict(teile={}, gelenke={})
    boden = F[3]; hx = G['huefte'][0]; M = lambda px, py: [round(float((px - hx) * mpp), 4), round(float((boden - py) * mpp), 4)]
    for k, (mk, piv, ox, oy) in T.items():
        b, ax = zu[k]; aus = A[b[1]:b[3], b[0]:b[2]].copy(); aus[..., 3] *= ndi.gaussian_filter(mk[b[1]:b[3], b[0]:b[2]].astype(np.float32), 0.6); at[P:P + b[3] - b[1], ax:ax + b[2] - b[0]] = aus
        p = M(piv[0] + ox, piv[1] + oy); l, o = M(b[0] + ox, b[1] + oy); r, u = M(b[2] + ox, b[3] + oy)
        rig['teile'][k] = dict(uv=[round(ax / W, 5), round(P / Hh, 5), round((ax + b[2] - b[0]) / W, 5), round((P + b[3] - b[1]) / Hh, 5)], recht=[round(l - p[0], 4), round(u - p[1], 4), round(r - p[0], 4), round(o - p[1], 4)])
    for k, g in G.items(): rig['gelenke'][k] = M(*g)
    Image.fromarray((at * 255).astype(np.uint8), 'RGBA').save(D + 'atlas.png'); rig['hoehe'] = GROESSE; rig['quelle'] = name; json.dump(rig, open(D + 'rig.json', 'w'), ensure_ascii=False, indent=1)
    # Prüfbild: Teile auseinandergezogen mit Gelenkpunkten
    pr = Image.new('RGB', (W, Hh), (92, 89, 86)); pr.paste(Image.fromarray((at * 255).astype(np.uint8), 'RGBA'), (0, 0), Image.fromarray((at[..., 3] * 255).astype(np.uint8))); dr = ImageDraw.Draw(pr)
    for k, (mk, piv, ox, oy) in T.items():
        b, ax = zu[k]; cx, cy = ax + piv[0] - b[0], P + piv[1] - b[1]; dr.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], outline=(255, 60, 40), width=3); dr.text((ax, Hh - 16), k, fill=(255, 255, 255))
    pr.save(D + 'pruef_teile.png'); print('Teile:', len(T), 'Atlas', W, Hh, 'Gelenke', rig['gelenke'])
    return rig
def bauen_vh(name):
    # Figur von vorn oder hinten (ohne Arme) + ein Arm daneben: Kopf, Rumpf, linkes und rechtes Bein, Arm (wird für die andere Seite gespiegelt)
    im = Image.open(D + name + '.webp').convert('RGBA'); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); A = np.asarray(im).astype(np.float32) / 255
    al = A[..., 3]; lab, n = ndi.label(al > 0.5); gr = np.bincount(lab.ravel()); gr[0] = 0; ids = np.argsort(gr)[::-1][:2]; box = {}
    for i in ids: ys, xs = np.where(lab == i); box[i] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    fi, ai = sorted(ids, key=lambda i: box[i][0]); F = box[fi]; R = box[ai]; mf = (lab == fi); ma = (lab == ai); H = F[3] - F[1]; mpp = GROESSE / H
    def laeufe(m, y):
        r = m[int(y)]; d = np.diff(np.concatenate([[0], r.astype(np.int8), [0]])); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
    breite = lambda m, y: (lambda L: L[-1][1] - L[0][0] if L else 0)(laeufe(m, y)); mitte = lambda m, y: (lambda L: (L[0][0] + L[-1][1]) / 2 if L else 0)(laeufe(m, y))
    yh = min(range(int(F[1] + ANT['hals'][0] * H), int(F[1] + ANT['hals'][1] * H)), key=lambda y: breite(mf, y))
    ysch = None                                                                                         # Schritt: erste Zeile unterhalb der Hüfte mit einer Lücke in der Mitte
    for y in range(int(F[1] + 0.44 * H), int(F[1] + 0.70 * H)):
        L = laeufe(mf, y)
        if len(L) >= 2 and max(b - a for a, b in L) > 0.05 * H: ysch = y; xm = (L[0][1] + L[1][0]) / 2; break
    if ysch is None: ysch = int(F[1] + 0.52 * H); xm = mitte(mf, ysch)
    ys = F[1] + ANT['schulter'] * H; L = laeufe(mf, ys); a, b = L[0][0], L[-1][1]; G = dict(hals=(mitte(mf, yh), yh), schritt=(xm, ysch), schulter_l=(a + 0.10 * (b - a), ys), schulter_r=(b - 0.10 * (b - a), ys))
    LA = R[3] - R[1]; yas = R[1] + ANT['arm_schulter'] * LA; GA = (mitte(ma, yas), yas)
    yy, xx = np.mgrid[0:al.shape[0], 0:al.shape[1]]; ueb = int(0.035 * H)
    yb = ysch + int(0.02 * H); bl = laeufe(mf, yb); T = {}
    T['kopf'] = (mf & (yy < yh + ueb // 2), G['hals'], 0, 0)
    T['rumpf'] = (mf & (yy >= yh - ueb // 2) & (yy < ysch + ueb), ((F[0] + F[2]) / 2, ysch), 0, 0)
    T['bein_l'] = (mf & (yy >= ysch - ueb * 2) & (xx < xm), ((bl[0][0] + bl[0][1]) / 2, ysch), 0, 0)
    T['bein_r'] = (mf & (yy >= ysch - ueb * 2) & (xx >= xm), ((bl[-1][0] + bl[-1][1]) / 2, ysch), 0, 0)
    T['arm'] = (ma, GA, 0, 0)
    P = 4; zu = {}; x = P; hoch = 0
    for k, (mk, piv, ox, oy) in T.items():
        ys_, xs_ = np.where(mk); bx = (xs_.min(), ys_.min(), xs_.max() + 1, ys_.max() + 1); zu[k] = (bx, x); x += bx[2] - bx[0] + P; hoch = max(hoch, bx[3] - bx[1])
    W = 1 << int(np.ceil(np.log2(x))); Hh = 1 << int(np.ceil(np.log2(hoch + 2 * P))); at = np.zeros((Hh, W, 4), np.float32); rig = dict(teile={}, gelenke={})
    boden = F[3]; hx = (F[0] + F[2]) / 2; M = lambda px, py: [round(float((px - hx) * mpp), 4), round(float((boden - py) * mpp), 4)]
    for k, (mk, piv, ox, oy) in T.items():
        bx, ax = zu[k]; aus = A[bx[1]:bx[3], bx[0]:bx[2]].copy(); aus[..., 3] *= ndi.gaussian_filter(mk[bx[1]:bx[3], bx[0]:bx[2]].astype(np.float32), 0.6); at[P:P + bx[3] - bx[1], ax:ax + bx[2] - bx[0]] = aus
        p = M(*piv); l, o = M(bx[0], bx[1]); r, u = M(bx[2], bx[3])
        rig['teile'][k] = dict(uv=[round(ax / W, 5), round(P / Hh, 5), round((ax + bx[2] - bx[0]) / W, 5), round((P + bx[3] - bx[1]) / Hh, 5)], recht=[round(l - p[0], 4), round(u - p[1], 4), round(r - p[0], 4), round(o - p[1], 4)])
        if k != 'arm': rig['gelenke'][k] = p
    for k in ['hals', 'schulter_l', 'schulter_r']: rig['gelenke'][k] = M(*G[k])
    kurz = name.split('_')[-1]; Image.fromarray((at * 255).astype(np.uint8), 'RGBA').save(D + 'atlas_%s.png' % kurz); rig['hoehe'] = GROESSE; rig['quelle'] = name; json.dump(rig, open(D + 'rig_%s.json' % kurz, 'w'), ensure_ascii=False, indent=1)
    pr = Image.new('RGB', (W, Hh), (92, 89, 86)); pr.paste(Image.fromarray((at * 255).astype(np.uint8), 'RGBA'), (0, 0), Image.fromarray((at[..., 3] * 255).astype(np.uint8))); pr.save(D + 'pruef_teile_%s.png' % kurz)
    print(kurz, 'Teile:', len(T), 'Atlas', W, Hh, 'Schritt bei', round((ysch - F[1]) / H, 3), 'Gelenke', rig['gelenke']); return rig
if __name__ == '__main__':
    bauen(); bauen_vh('raucher_vorn'); bauen_vh('raucher_hinten')
