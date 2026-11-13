"""Kiez malen (V56): Farbplan je Stück direkt aus dem Grundriss (art/kiez/kiez.json: Linien, Flächen, Häuser) und Zuschnitt der gemalten Stücke.
  python3 tools/kiezmal.py plan X Y [N]   -> art/kiezmal/plan/k_X_Y.png  (Innenteil N×N Felder ab X,Y, dazu 1 Feld Rand; 32 px je Feld)
  python3 tools/kiezmal.py cut  X Y [N]   -> art/kiezmal/out/k_X_Y.webp  (aus art/kiezmal/src/k_X_Y.webp, 24 px je Feld (Q=), weicher Rand)
Farben: Straße dunkelgrau, Gehweg hellgrau, Hof beige, Wiese grün, Wasser blau, Baumscheibe braun; Dächer je Art eine eigene Farbe, schwarze Linien trennen Häuser."""
import json, sys, os, math
import numpy as np
from PIL import Image, ImageDraw

P = 32
UP = int(os.environ.get('UP', '448'))
WAND = os.environ.get('WAND') == '1'; KW = .4; WANDC = '#f2c79a'
D = json.load(open('art/kiez/kiez.json'))
V = D['vec']; W = D['w']
COL = dict(road='#3b3b3d', walk='#b9b8b1', hof='#cbb68c', gras='#6f9a4c', wasser='#2f5f8f', mauer='#7a4a3a', weg='#d9c7a0', pit='#5b4127',
           feld='#7b7d80', unter='#9a8f7c', mark='#f4f2ea')
DACH = dict(rot='#c0503a', braun='#7a4a2a', grau='#6a4c9c', gelb='#d4b040', flach='#8a7a6a', karo='#d07ab0')


def rund(pts, r):
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        A, B, C = pts[i - 1], pts[i], pts[i + 1]
        la, lc = math.hypot(A[0] - B[0], A[1] - B[1]), math.hypot(C[0] - B[0], C[1] - B[1])
        if la < .01 or lc < .01: out.append(B); continue
        ua = ((A[0] - B[0]) / la, (A[1] - B[1]) / la); uc = ((C[0] - B[0]) / lc, (C[1] - B[1]) / lc)
        th = math.acos(max(-1, min(1, -(ua[0] * uc[0] + ua[1] * uc[1]))))
        d = min(r * math.tan(th / 2), la * .48, lc * .48)
        if d < .15: out.append(B); continue
        Pp = (B[0] + ua[0] * d, B[1] + ua[1] * d); Q = (B[0] + uc[0] * d, B[1] + uc[1] * d)
        for k in range(9):
            t = k / 8; u = 1 - t
            out.append((u * u * Pp[0] + 2 * u * t * B[0] + t * t * Q[0], u * u * Pp[1] + 2 * u * t * B[1] + t * t * Q[1]))
    out.append(pts[-1]); return out


def kurz(pts, d):
    S = [math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) for i in range(1, len(pts))]; L = sum(S)
    if L < 2 * d + 1.5: return None
    def at(s):
        i = 0
        while i < len(S) - 1 and s > S[i]: s -= S[i]; i += 1
        u = s / (S[i] or 1); return (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u)
    out = [at(d)]; c = 0
    for i in range(1, len(pts) - 1):
        c += S[i - 1]
        if d < c < L - d: out.append(pts[i])
    out.append(at(L - d)); return out


def plan(X, Y, N):
    x0, y0, M = X - 1, Y - 1, N + 2
    im = Image.new('RGB', (M * P, M * P), COL['hof']); g = ImageDraw.Draw(im)
    T = lambda q: ((q[0] - x0) * P, (q[1] - y0) * P)
    poly = lambda pts, c: g.polygon([T(q) for q in pts], fill=c)
    def strich(pts, w, c):
        pp = [T(q) for q in pts]; ww = max(1, int(round(w * P)))
        g.line(pp, fill=c, width=ww, joint='curve')
        for q in (pp[0], pp[-1]): g.ellipse([q[0] - ww / 2, q[1] - ww / 2, q[0] + ww / 2, q[1] + ww / 2], fill=c)
    # Grund: Kacheln (Wiese, Hof) – Gehwegplatten kommen über die Linien
    t = []
    for k in range(0, len(D['t']), 2): t += [D['t'][k]] * D['t'][k + 1]
    t = np.array(t).reshape(W, W)
    # Kachelflächen weich: je Art eine Maske, verwischt und wieder geschnitten -> runde statt treppiger Ränder
    from scipy import ndimage
    sub = np.full((M, M), 8)
    for yy in range(M):
        for xx in range(M):
            x, y = x0 + xx, y0 + yy
            if 0 <= x < W and 0 <= y < W:
                v = int(t[y, x])
                if v == 7: v = 3 if any(0 <= y + b < W and 0 <= x + a < W and t[y + b, x + a] == 3 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else 2
                sub[yy, xx] = v
    big = np.kron(sub, np.ones((P, P), int))
    rgb = np.zeros(big.shape + (3,), np.uint8); rgb[:] = (0xb9, 0xb8, 0xb1)
    for v, c in ((8, COL['hof']), (3, COL['gras'])):
        m = ndimage.gaussian_filter((big == v).astype(float), P * .45) > .5
        rgb[m] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    im.paste(Image.fromarray(rgb))
    for B in V.get('hand', []):
        if B['f']: poly(B['f'], COL['hof'])
        for q in B['hof']: poly(q, COL['hof'])
        for q in B['garten']: poly(q, COL['gras'])
    for k in ('ufer', 'park'): poly(V[k], COL['gras'])
    for k in ('uferplatz', 'markt', 'bolz'): poly(V[k], COL['walk'])
    for w in V['wege']: strich(rund(w, 4), 1.1, COL['weg'])
    poly(V['feld'], COL['feld'])
    R = D['rail']; strich([R['a'], R['b']], R['w'] + 2.2, COL['unter'])
    c = rund(V['canal'], 10); strich(c, V['cw'] + 1.1, COL['mauer']); strich(c, V['cw'], COL['wasser'])
    E = [dict(w=e['w'], sw=e['sw'], p=rund(e['p'], 7)) for e in V['edges']]
    for e in E: strich(e['p'], e['w'] + 2 * e['sw'], COL['walk'])
    for e in E: strich(e['p'], e['w'], COL['road'])
    for e in E:      # Mittellinie gestrichelt, endet vor Kreuzungen
        if e['w'] < 3.5: continue
        q = kurz(e['p'], e['w'] * .5 + 2.6)
        if not q: continue
        dash, gap = (1.1, .9) if e['w'] >= 6 else (.7, .9)
        for a, b in zip(q, q[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); s = 0
            while s < L:
                s1 = min(L, s + dash); u0, u1 = s / L, s1 / L
                g.line([T((a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0)), T((a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1))], fill=COL['mark'], width=4)
                s += dash + gap
    # Straßenbäume als Baumscheiben
    for i in D['stree']:
        x, y = i % W, i // W
        if x0 <= x < x0 + M and y0 <= y < y0 + M:
            g.rectangle([(x - x0) * P + 6, (y - y0) * P + 6, (x - x0) * P + P - 7, (y - y0) * P + P - 7], fill=COL['pit'])
    if WAND:   # Häuser schräg von oben: sichtbare Südwand + Dach um die Höhe nach oben versetzt (wie in Bild A), hinten zuerst
        for h in sorted(D['haus'], key=lambda h: max(q[1] for q in h['p'])):
            P0 = h['p']; sh = h['h'] * KW; up = [(q[0], q[1] - sh) for q in P0]
            cx = sum(q[0] for q in P0) / len(P0); cy = sum(q[1] for q in P0) / len(P0)
            for i in range(len(P0)):
                A, B = P0[i], P0[(i + 1) % len(P0)]
                nx, ny = B[1] - A[1], A[0] - B[0]                     # eine Normale; nach außen drehen
                if nx * ((A[0] + B[0]) / 2 - cx) + ny * ((A[1] + B[1]) / 2 - cy) < 0: nx, ny = -nx, -ny
                if ny > 1e-6: poly([A, B, up[(i + 1) % len(P0)], up[i]], WANDC)
            dc = DACH[h['d']]; dk = '#' + ''.join('%02x' % int(int(dc[i:i + 2], 16) * .55) for i in (1, 3, 5))
            pp = [T(q) for q in up]; g.polygon(pp, fill=dc); g.line(pp + [pp[0]], fill=dk, width=2)
    else:
     # Häuser: Fläche in Dachfarbe, schwarze Linie rundum
     for h in D['haus']:
        pp = [T(q) for q in h['p']]
        g.polygon(pp, fill=DACH[h['d']]); g.line(pp + [pp[0]], fill='#141010', width=3)
    fn = f'art/kiezmal/plan/k_{X}_{Y}' + ('_w' if WAND else '') + '.png'
    im.quantize(colors=24, dither=Image.Dither.NONE).save(fn, optimize=True)
    up = fn.replace('.png', '_up.png')   # kleine Fassung fuer den Upload per Base64 (unter 64 KB)
    im.resize((UP, UP), Image.NEAREST).quantize(colors=16, dither=Image.Dither.NONE).save(up, optimize=True)
    print(fn, os.path.getsize(fn), 'Bytes, up', os.path.getsize(up))


def cut(X, Y, N):
    Q = int(os.environ.get("Q", "24")); M = N + 2; S = M * Q   # 24 px je Feld = Quelle (768 px auf 32 Felder), 48 waere nur Hochskalieren
    nm = f'k_{X}_{Y}' + ('_w' if WAND else '')
    a = Image.open(f'art/kiezmal/src/{nm}.webp').convert('RGB').resize((S, S), Image.LANCZOS)
    r = np.arange(S) / Q
    w = np.clip(r, 0, 1) * np.clip(M - r, 0, 1)
    al = np.outer(w, w)
    # Fahrbahn aussparen: das Spiel zeichnet Asphalt, Bordstein und Mittellinie selbst, und zwar
    # genau dort, wo die Autos fahren. Das Modell trifft die Straßenbreite nicht zuverlaessig
    # (gemalte Haeuser ragen bis zu vier Felder in die Fahrbahn). Das Loch endet eine knappe
    # halbe Feldbreite vor dem Bordstein, die Kante verlaeuft weich.
    if os.environ.get('STRASSE', '1') == '1':
        from scipy import ndimage
        pa = np.asarray(Image.open(f'art/kiezmal/plan/{nm}.png').convert('RGB').resize((S, S), Image.NEAREST)).astype(int)
        road = np.abs(pa - np.array([0x3b, 0x3b, 0x3d])).sum(2) < 30
        # Der Motor streicht den Asphalt gut ein halbes Feld breiter, als der Plan ihn
        # als Feld einträgt. Das Loch wird deshalb geweitet, sonst bleibt an jedem
        # Straßenrand ein Streifen gemaltes Bild über dem gezeichneten Asphalt stehen.
        road = ndimage.binary_dilation(road, iterations=max(1, int(Q * .45)))
        al = al * (1 - ndimage.gaussian_filter(road.astype(float), Q * .22))
    # Zugemalte Durchfahrten freilegen (tools/kiezdurch.py): das Modell hat fünf geplante
    # Durchgänge zugebaut, damit waren 2.160 Felder Hinterhof nicht mehr erreichbar.
    DU = 'art/kiezmal/maske/durchfahrt.npy'
    if os.path.exists(DU):
        from scipy import ndimage
        d = np.load(DU); W = d.shape[0]
        f = np.zeros((M, M), bool)                      # Felder des Stücks samt Rand
        for fy in range(M):
            y = Y - 1 + fy
            if not 0 <= y < W: continue
            for fx in range(M):
                x = X - 1 + fx
                if 0 <= x < W: f[fy, fx] = d[y, x]
        if f.any():
            al = al * (1 - ndimage.gaussian_filter(np.kron(f, np.ones((Q, Q))), Q * .3))
    Image.fromarray(np.dstack([np.asarray(a), (al * 255).astype('uint8')]), 'RGBA').save(f'art/kiezmal/out/{nm}.webp', quality=88, method=6)
    print('cut', X, Y)


GRID = [0, 28, 56, 84, 112, 140, 168]   # 7 x 7 Stuecke zu 28 Feldern decken 192 Felder (letzte Spalte/Zeile ragt 4 Felder ueber den Rand)


if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'alle':   # alle Plaene des Rasters
        for Y in GRID:
            for X in GRID: plan(X, Y, 28)
    else:
        N = int(a[4]) if len(a) > 4 else 28
        {'plan': plan, 'cut': cut}[a[1]](int(a[2]), int(a[3]), N)
