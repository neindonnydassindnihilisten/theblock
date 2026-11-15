# THE BLOCK – Probe: Teilung der Grundstücke nach SB5 als reine Geometrie (Auftrag 15.11.2026, 20:40, Wortlaut „Ja mach..“)
# Vorbild: SB5 (zwei Reihen, Rückgrenze gerade in der Mitte, Seitengrenzen rechtwinklig zur eigenen Front, Eckgrundstücke an zwei Straßen,
#          Kopfzone N4 ab 55 m kurzer Seite, 20 m tief), SB6 (Breiten je Nutzung, ± 30 %), SB12 (Linien aus der Regel, nicht aus dem Raster)
# Nur eine Probe: liest art/karte3/karte.json, ändert nichts an Karte, Teilung oder Spieldatei.
# Ablauf je Block (keine neue Regel, nur SB5 als Geometrie):
#   1. Block = Fläche bis zur gezeichneten Gehwegkante (Straßenband w/2 + sw, Plätze), als Vieleck.
#   2. Hat der Block eine einspringende Ecke (L-Form), wird er dort mit der Verlängerung einer Kante in zwei Stücke geteilt.
#   3. Je Stück: längste Straßenseite = Front; liegt gegenüber eine Straße, Rückgrenze gerade in der Mitte (zwei Reihen); kurze Straßenseiten
#      ab 55 m bekommen eine Kopfzone (20 m tief, Eckgrundstücke 20 × 20 m); jede Reihe wird rechtwinklig zu ihrer eigenen Front in Breiten
#      der Nutzung geschnitten (teilung.breiten). Alles mit geraden Schnitten durch Vielecke – Linien treffen sich darum von selbst.
# Aufruf: python3 tools/karte3/probe_geometrie.py [--nur-messen]   → art/karte3/probe-geometrie.png
import sys, os, json, math
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
from skimage.measure import find_contours, approximate_polygon
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'tools', 'karte3'))
import teilung, flaechen
K = json.load(open(os.path.join(ROOT, 'art/karte3/karte.json'))); N = K['w']; M = K['massstab_m']
def rle(q):
    a = np.zeros(N * N, np.int32); k = 0
    for t in range(0, len(q), 2): a[k:k + q[t + 1]] = q[t]; k += q[t + 1]
    return a.reshape(N, N)
T = rle(K['t']); NU = rle(K['nutzung']); GR = rle(K['grund'])
NUT = {u['code']: u for u in flaechen.NUTZUNGEN}
SEG = np.array([[a[0], a[1], b[0], b[1], s['w'] / 2, s['w'] / 2 + s['sw']] for s in K['strassen'] for a, b in zip(s['p'], s['p'][1:])], float)
PLP = [Path(p['p']) for p in K.get('plaetze', [])]
BLK, _ = ndi.label((T == 8) & (GR > 0))
F = 2                                                   # feines Raster für den Umriss: 0,5 m

# ---------- Vielecke ----------
def flaeche(P): x, y = P[:, 0], P[:, 1]; return 0.5 * float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))
def schneide(P, n, c):
    """Teil des Vielecks P mit n·p <= c (Sutherland-Hodgman an einer Halbebene)."""
    if len(P) == 0: return P
    out = []; m = len(P)
    for k in range(m):
        a, b = P[k], P[(k + 1) % m]; da, db = n @ a - c, n @ b - c
        if da <= 0: out.append(a)
        if (da <= 0) != (db <= 0): t = da / (da - db); out.append(a + t * (b - a))
    return np.array(out) if len(out) >= 3 else np.zeros((0, 2))
def band_abst(x, y, w='aussen'):
    """Abstand zur Gehwegkante (negativ = im Band); x, y Felder gleicher Form."""
    r = SEG[:, 5] if w == 'aussen' else SEG[:, 4]; d = np.full(np.shape(x), 99.0)
    for (ax, ay, bx, by), rr in zip(SEG[:, :4], r):
        if min(ax, bx) - rr > np.max(x) + 1 or max(ax, bx) + rr < np.min(x) - 1 or min(ay, by) - rr > np.max(y) + 1 or max(ay, by) + rr < np.min(y) - 1: continue
        dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); d = np.minimum(d, np.hypot(x - ax - t * dx, y - ay - t * dy) - rr)
    return d

def umriss(L_):
    """Block L_ als Vieleck bis zur Gehwegkante (Meter, gegen den Uhrzeigersinn im Bild = positive Fläche)."""
    blk = BLK == L_; jj, ii = np.nonzero(blk)
    j0, j1, i0, i1 = max(jj.min() - 4, 0), min(jj.max() + 5, N), max(ii.min() - 4, 0), min(ii.max() + 5, N)
    xs = i0 * M + (np.arange((i1 - i0) * M * F) + .5) / F; ys = j0 * M + (np.arange((j1 - j0) * M * F) + .5) / F
    X, Y = np.meshgrid(xs, ys); d = band_abst(X, Y)
    if PLP:
        pts = np.c_[X.ravel(), Y.ravel()]
        for pp in PLP: d[pp.contains_points(pts).reshape(X.shape)] = -1
    zone = np.repeat(np.repeat(ndi.binary_dilation(blk[j0:j1, i0:i1], iterations=2), M * F, 0), M * F, 1)
    frei = zone & (d > 0); lab, _ = ndi.label(frei)
    db = np.where(blk[j0:j1, i0:i1], 1, 0); kj, ki = np.unravel_index(np.argmax(np.repeat(np.repeat(db, M * F, 0), M * F, 1) * (d.clip(0, 50) + .01)), d.shape)
    m = ndi.binary_fill_holes(lab == lab[kj, ki])
    c = max(find_contours(np.pad(m.astype(float), 1), .5), key=len) - 1
    P = np.c_[i0 * M + (c[:, 1] + .5) / F, j0 * M + (c[:, 0] + .5) / F]
    C = P; P = approximate_polygon(P, 0.75)[:-1]
    P = fast_gerade(P, C)
    if flaeche(P) < 0: P = P[::-1]
    return P, blk

def fast_gerade(P, C, grad=12.0, tol=1.0):
    """Ecken unter 12° Knick und Kanten unter 1,5 m entfernen – aber nur, wenn der ursprüngliche Umriss C dabei höchstens 1 m
    neben der neuen Kante liegt (sonst summieren sich kleine Knicke auf einer gebogenen Straße zu Metern)."""
    idx = [int(np.argmin(((C - p) ** 2).sum(1))) for p in P]; P = [np.array(p) for p in P]; ch = True
    def passt(ia, ic, a, c):
        seg = C[ia:ic + 1] if ia <= ic else np.vstack([C[ia:], C[:ic + 1]])
        v = c - a; L = np.linalg.norm(v)
        if L < 1e-6: return True
        t = np.clip((seg - a) @ v / L ** 2, 0, 1); return float(np.linalg.norm(seg - (a + np.outer(t, v)), axis=1).max()) <= tol
    while ch and len(P) > 3:
        ch = False
        for k in range(len(P)):
            a, b, c = P[k - 1], P[k], P[(k + 1) % len(P)]
            u1, u2 = b - a, c - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2)
            if (l1 < 1e-6 or l2 < 1e-6 or math.degrees(math.acos(np.clip(u1 @ u2 / (l1 * l2), -1, 1))) < grad or min(l1, l2) < 1.5 and l1 + l2 < 6) \
                    and passt(idx[k - 1], idx[(k + 1) % len(P)], a, c):
                P.pop(k); idx.pop(k); ch = True; break
    return np.array(P)

def einspringend(P):
    """Einspringende Ecken (Innenwinkel über 200°) bei positiver Fläche."""
    out = []
    for k in range(len(P)):
        a, b, c = P[k - 1], P[k], P[(k + 1) % len(P)]; u1, u2 = b - a, c - b
        kreuz = u1[0] * u2[1] - u1[1] * u2[0]; w = math.degrees(math.atan2(kreuz, u1 @ u2))
        if w < -20: out.append(k)                      # Rechtskurve bei positiver Fläche = einspringend
    return out

def rechteckig(Q):
    """Fläche / Fläche des kleinsten Rechtecks längs einer Kante (1 = Rechteck)."""
    best = 0
    for k in range(len(Q)):
        u = Q[(k + 1) % len(Q)] - Q[k]; L = np.linalg.norm(u)
        if L < 1: continue
        u /= L; v = np.array([-u[1], u[0]]); a, b = Q @ u, Q @ v
        best = max(best, abs(flaeche(Q)) / max(np.ptp(a) * np.ptp(b), 1e-9))
    return best

def sauber(P):
    """Doppelte Punkte, gerade Zwischenpunkte und Stege (Hin und zurück auf derselben Linie, entstehen beim Schneiden eines L) entfernen."""
    P = [np.array(p) for p in P]; ch = True
    while ch and len(P) >= 3:
        ch = False
        for k in range(len(P)):
            a, b, c = P[k - 1], P[k], P[(k + 1) % len(P)]
            u1, u2 = b - a, c - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2)
            if l1 < .05 or l2 < .05 or abs(u1[0] * u2[1] - u1[1] * u2[0]) / (l1 * l2) < 1e-3:
                P.pop(k); ch = True; break
    return np.array(P) if len(P) >= 3 else np.zeros((0, 2))

def zerlege(P, tiefe=0):
    """L-Form an der einspringenden Ecke teilen: Verlängerung einer der beiden langen Kanten an der Ecke (kurze Fasen an der Ecke
    werden übersprungen, sonst entstünde ein schräger Schnitt), die Wahl mit den rechteckigsten Stücken."""
    P = sauber(P); r = einspringend(P)
    if not r or tiefe > 3: return [P]
    m = len(P); best = None
    def lang_zurueck(k):
        j = k
        for _ in range(m):
            a, b = P[j - 1], P[j]
            if np.linalg.norm(b - a) >= 6: return a, b
            j = (j - 1) % m
        return P[k - 1], P[k]
    def lang_vor(k):
        j = k
        for _ in range(m):
            a, b = P[j], P[(j + 1) % m]
            if np.linalg.norm(b - a) >= 6: return a, b
            j = (j + 1) % m
        return P[k], P[(k + 1) % m]
    for k in r:
        a1, b1 = lang_zurueck(k); a2, b2 = lang_vor(k)
        d1 = (b1 - a1) / np.linalg.norm(b1 - a1); d2 = (b2 - a2) / np.linalg.norm(b2 - a2)
        den = d1[0] * d2[1] - d1[1] * d2[0]
        ecke = P[k] if abs(den) < 1e-6 else a1 + d1 * (((a2 - a1)[0] * d2[1] - (a2 - a1)[1] * d2[0]) / den)
        for u in (d1, d2):
            n = np.array([-u[1], u[0]]); c = n @ ecke
            A, B = sauber(schneide(P, n, c)), sauber(schneide(P, -n, -c))
            if len(A) < 3 or len(B) < 3 or min(abs(flaeche(A)), abs(flaeche(B))) < max(150, .2 * abs(flaeche(P))): continue   # nur echte L-Formen, kein Randstück an einem leichten Knick
            q = rechteckig(A) + rechteckig(B)
            if best is None or q > best[0]: best = (q, A, B)
    if best is None: return [P]
    return zerlege(best[1], tiefe + 1) + zerlege(best[2], tiefe + 1)

# ---------- Teilung eines Stücks nach SB5 ----------
def kanten(Q):
    """Kanten des Stücks; eine Kante, die nur teils an der Straße liegt (Schnittkante in Verlängerung einer Straßenkante),
    wird an der Grenze geteilt – sonst gälte die ganze Kante nach ihrem Mittelpunkt als Straße."""
    E = []
    for k in range(len(Q)):
        a, b = Q[k], Q[(k + 1) % len(Q)]; L = np.linalg.norm(b - a)
        if L < 1e-6: continue
        u = (b - a) / L; nq = max(int(L / .5), 1); t = (np.arange(nq) + .5) / nq; q = a + np.outer(t, b - a)
        st = band_abst(q[:, 0], q[:, 1]) <= 2.0
        grenzen = [0] + [j for j in range(1, nq) if st[j] != st[j - 1]] + [nq]
        for g0, g1 in zip(grenzen[:-1], grenzen[1:]):
            pa, pb = a + (b - a) * (g0 / nq), a + (b - a) * (g1 / nq); Lt = np.linalg.norm(pb - pa)
            if Lt < 1e-6: continue
            E.append(dict(a=pa, b=pb, L=Lt, u=u, n=np.array([-u[1], u[0]]), strasse=bool(st[g0])))   # n zeigt ins Innere
    # kurze Ausreißer (unter 2 m) nicht als eigene Seite werten: der Nachbarkante zuschlagen
    for e in E:
        if e['L'] < 2: e['strasse'] = False
    return E

def seiten(E, grad=25.0):
    """Straßenseiten: aufeinanderfolgende Straßenkanten mit Knick unter 25° zu einer Seite zusammengefasst (Richtung = Sehne);
    sonst zählt eine leicht geknickte lange Straße als zwei kurze, und die kurze Seite würde zur Front."""
    if not E: return []
    m = len(E); k0 = next((k for k in range(m) if not E[k]['strasse'] or abs(math.degrees(math.atan2(E[k - 1]['u'][0] * E[k]['u'][1] - E[k - 1]['u'][1] * E[k]['u'][0], E[k - 1]['u'] @ E[k]['u']))) >= grad), 0)
    gruppen = []; akt = []
    for j in range(m):
        e = E[(k0 + j) % m]
        if akt and (not e['strasse'] or not akt[-1]['strasse'] or abs(math.degrees(math.atan2(akt[-1]['u'][0] * e['u'][1] - akt[-1]['u'][1] * e['u'][0], akt[-1]['u'] @ e['u']))) >= grad):
            gruppen.append(akt); akt = []
        akt.append(e)
    if akt: gruppen.append(akt)
    out = []
    for g in gruppen:
        if not g[0]['strasse']: continue
        a, b = g[0]['a'], g[-1]['b']; L = np.linalg.norm(b - a)
        if L < 1e-6: continue
        u = (b - a) / L; out.append(dict(a=a, b=b, L=L, u=u, n=np.array([-u[1], u[0]]), strasse=True))
    return out

def reihe(R, front, u_, rng):
    """Reihe R (Vieleck) mit Front-Kante front: Schnitte rechtwinklig zur Front in Breiten der Nutzung."""
    # Schnitte nur innerhalb der echten Straßenseite (front a..b); was der Bereich darüber hinaus hat, gehört zum Endgrundstück
    u = front['u']; a = R @ u; amin, amax = max(a.min(), front['a'] @ u), min(a.max(), front['b'] @ u)
    if amax - amin < 1: return [R]
    wl = teilung.breiten(amax - amin, u_, rng)
    stuecke = []; rest = R
    for s in np.cumsum(wl)[:-1]:
        c = amin + s; A = schneide(rest, u, c)
        if len(A): stuecke.append(A)
        rest = schneide(rest, -u, -c)
    if len(rest): stuecke.append(rest)
    return stuecke

def teile_stueck(Q, u_, rng):
    if u_['teilung'] == 'ganz': return [Q]
    E = kanten(Q); S = [e for e in seiten(E) if e['L'] >= 3]
    if not S: return [Q]
    front = max(S, key=lambda e: e['L']); u = front['u']
    rest = Q; teile_ = []
    # Kopfzonen (N4): kurze Straßenseiten ab 55 m, 20 m tief, Eckgrundstücke 20 m breit
    if u_['code'] in teilung.BLOCKRAND:
        for e in S:
            if abs(e['u'] @ u) < math.cos(math.radians(45)) and e['L'] >= teilung.KOPF_AB:
                KT = teilung.KOPF_TIEFE_JE.get(u_['code'], teilung.KOPF_TIEFE); c0 = e['n'] @ e['a']
                Z = schneide(rest, e['n'], c0 + KT); rest = schneide(rest, -e['n'], -(c0 + KT))
                if len(Z) == 0: continue
                a = Z @ e['u']; amin, amax = a.min(), a.max(); mitte = (amax - KT) - (amin + KT)
                wl = [KT] + (teilung.breiten(mitte, u_, rng) if mitte >= u_['min'] else []) + [amax - amin - KT - (mitte if mitte >= u_['min'] else 0)]
                if mitte < u_['min']: wl = [(amax - amin) / 2] * 2
                r_ = Z
                for s in np.cumsum(wl)[:-1]:
                    c = amin + s; A = schneide(r_, e['u'], c)
                    if len(A): teile_.append(A)
                    r_ = schneide(r_, -e['u'], -c)
                if len(r_): teile_.append(r_)
    if len(rest) == 0: return teile_
    # Rückgrenzen (SB5): jeder Punkt gehört zur nächsten tragenden Straßenseite. Bei Front und Gegenseite ist das genau die gerade
    # Mittellinie; bei mehr Seiten dieselbe Regel, so liegt jedes Grundstück an seiner Straße. Kurze Seiten (unter 24 m) tragen keine
    # eigene Reihe – dort reichen die Endgrundstücke der Nachbarreihen hin (Eckgrundstück).
    # Nur Seiten, die mit der Front gleich laufen (unter 45°), tragen Reihen; Querseiten bekommen keine eigene Reihe (sonst schräge
    # Gehrungslinien an den Blockenden, die es im Vorbild nicht gibt) – dort reichen die Endgrundstücke hin (Eckgrundstück, Schritt 4).
    T = [e for e in S if e['L'] >= max(24.0, 2 * u_['min']) and np.abs((rest - e['a']) @ e['n']).min() < 1.0
         and abs(e['u'] @ u) >= math.cos(math.radians(45))]
    if not T: T = [front]
    for i, e in enumerate(T):
        R = rest; ci = e['n'] @ e['a']
        for j, f in enumerate(T):
            if j == i: continue
            cj = f['n'] @ f['a']; dn = e['n'] - f['n']
            if np.linalg.norm(dn) > .15:
                R = schneide(R, dn, ci - cj)                       # n_i·p - c_i ≤ n_j·p - c_j
            else:                                                  # fast gleich gerichtete Seiten: Grenze rechtwinklig in der Mitte zwischen ihnen
                mi, mj = (e['a'] + e['b']) / 2, (f['a'] + f['b']) / 2; d = mj - mi
                R = schneide(R, d, d @ (mi + mj) / 2)
            if len(R) == 0: break
        if len(R): teile_ += reihe(sauber(R), e, u_, rng)
    return teile_

def teile_block(L_):
    P, blk = umriss(L_)
    nu = int(np.bincount(NU[blk]).argmax()); u_ = NUT.get(nu)
    if u_ is None: return P, [P], None
    jj, ii = np.nonzero(blk); rng = np.random.default_rng(int(abs(ii.mean() * M * 7.0 + jj.mean() * M * 13.0)) % (2 ** 32))
    teile_ = []
    for Q in zerlege(P): teile_ += teile_stueck(Q, u_, rng)
    return P, [t for t in teile_ if len(t) >= 3 and abs(flaeche(t)) > 1], u_

# ---------- Messen ----------
def messen(P, teile_):
    x0, y0 = P.min(0) - 1; x1, y1 = P.max(0) + 1
    xs = np.arange(x0, x1, .5) + .25; ys = np.arange(y0, y1, .5) + .25; X, Y = np.meshgrid(xs, ys); pts = np.c_[X.ravel(), Y.ravel()]
    im = Path(P).contains_points(pts); zahl = np.zeros(len(pts), int)
    for t in teile_: zahl += Path(t).contains_points(pts)
    luecke = int((im & (zahl == 0)).sum()); doppelt = int((zahl > 1).sum())
    streifen = 0
    for t in teile_:
        best = None
        for k in range(len(t)):
            u = t[(k + 1) % len(t)] - t[k]; L = np.linalg.norm(u)
            if L < 1: continue
            u /= L; v = np.array([-u[1], u[0]]); a, b = np.ptp(t @ u), np.ptp(t @ v)
            if best is None or a * b < best[0]: best = (a * b, max(a, b), min(a, b))
        if best and best[1] >= 60 and best[1] >= 5 * best[2]: streifen += 1
    # ohne Straße: Grundstück mit weniger als 3 m Rand an der Gehwegkante (Abstand zum Band höchstens 2 m, abgetastet je 0,5 m)
    ohne = 0
    for t in teile_:
        lang = 0.0
        for k in range(len(t)):
            a_, b_ = t[k], t[(k + 1) % len(t)]; L = np.linalg.norm(b_ - a_)
            if L < .1: continue
            nq = max(int(L / .5), 1); q = a_ + np.outer((np.arange(nq) + .5) / nq, b_ - a_)
            lang += float((band_abst(q[:, 0], q[:, 1]) <= 2.0).sum()) * L / nq
        if lang < 3: ohne += 1
    return luecke * .25, doppelt * .25, streifen, abs(flaeche(P)), ohne

STELLEN = [('Bild 1 – Platte West', 868, 362), ('Bild 2 – Nordvorstadt', 1496, 1004), ('Bild 3 – Nordvorstadt', 1121, 1010),
           ('Bild 4 – Nordvorstadt', 1013, 1007), ('Bild 5 – Altstadt, L-Block (rotes Oval)', 1061, 1796), ('Bild 6 – Hafenvorstadt', 320, 1532),
           ('Bild 7 – Hafenvorstadt, schiefer Block', 476, 1547), ('Bild 8 – Hafenvorstadt', 698, 1592), ('Bild 9 – Altstadt', 868, 1625)]
def block_an(x, y):
    j, i = int(y / M), int(x / M); w_ = BLK[max(j - 8, 0):j + 9, max(i - 8, 0):i + 9]
    return int(np.bincount(w_[w_ > 0]).argmax())

ERG = []
for name, x, y in STELLEN:
    L_ = block_an(x, y); P, teile_, u_ = teile_block(L_)
    lu, do, st, fl, oh = messen(P, teile_); ERG.append((name, L_, P, teile_, u_, lu, do, st, fl, oh))
    print('%-42s Block %4d %-28s %3d Grundstücke · Lücke %.1f m² · doppelt %.1f m² von %.0f m² · Streifen %d · ohne Straße %d' % (name, L_, (u_ or {}).get('n', '–'), len(teile_), lu, do, fl, st, oh))
ok = all(e[5] <= .005 * e[8] and e[6] <= .005 * e[8] and e[7] == 0 and e[9] == 0 for e in ERG)
print('Messung der Probe: %s (Lücke und Überlappung je höchstens 0,5 %% der Blockfläche, keine Streifen, jedes Grundstück an der Straße)' % ('lückenlos, ohne Überlappung, keine Streifen, alle an der Straße' if ok else 'NICHT ERFÜLLT'))
if '--nur-messen' in sys.argv: sys.exit(0 if ok else 1)

# ---------- Bild ----------
S = 3.0                                                     # Bildpunkte je Meter
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: FONT = ImageFont.load_default()
def grund(P, rand=12):
    x0, y0 = P.min(0) - rand; x1, y1 = P.max(0) + rand
    w, h = int((x1 - x0) * S), int((y1 - y0) * S)
    xs = x0 + (np.arange(w) + .5) / S; ys = y0 + (np.arange(h) + .5) / S; X, Y = np.meshgrid(xs, ys)
    da = band_abst(X, Y, 'aussen'); di = band_abst(X, Y, 'innen')
    rgb = np.zeros((h, w, 3), np.uint8); rgb[:] = (222, 208, 176)
    tt = T[np.clip((Y / M).astype(int), 0, N - 1), np.clip((X / M).astype(int), 0, N - 1)]
    rgb[(tt == 3) & (da > 0)] = (168, 186, 140); rgb[(tt == 4) & (da > 0)] = (140, 170, 200)
    rgb[da <= 0] = (204, 198, 186); rgb[di <= 0] = (128, 128, 126)
    return Image.fromarray(rgb), (x0, y0)
def zeichne(im, o, linien, farbe=(40, 30, 20), breite=2):
    d = ImageDraw.Draw(im)
    for g in linien: d.line([((g[0] - o[0]) * S, (g[1] - o[1]) * S), ((g[2] - o[0]) * S, (g[3] - o[1]) * S)], fill=farbe, width=breite)
def _kreuz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def innen_kanten(P, teile_):
    """Kanten der Grundstücke, die nicht auf dem Umriss liegen (die Gehwegkante ist schon die Grenze)."""
    out = []; PP = Path(P)
    for t in teile_:
        for k in range(len(t)):
            a, b = t[k], t[(k + 1) % len(t)]
            if np.linalg.norm(b - a) < .3: continue
            m = (a + b) / 2; dmin = min(abs(_kreuz(P[(q + 1) % len(P)] - P[q], m - P[q])) / max(np.linalg.norm(P[(q + 1) % len(P)] - P[q]), 1e-9)
                                       if 0 <= (m - P[q]) @ (P[(q + 1) % len(P)] - P[q]) <= (P[(q + 1) % len(P)] - P[q]) @ (P[(q + 1) % len(P)] - P[q]) else 99 for q in range(len(P)))
            if dmin > .4: out.append([*a, *b])
    return out
tafeln = []
for name, L_, P, teile_, u_, lu, do, st, fl, oh in ERG:
    links, o = grund(P); rechts = links.copy()
    blk = BLK == L_
    alt = [g for g in K['grundstuecksgrenzen'] if blk[min(max(int((g[1] + g[3]) / 2 / M), 0), N - 1), min(max(int((g[0] + g[2]) / 2 / M), 0), N - 1)]
           or (P.min(0)[0] - 2 <= (g[0] + g[2]) / 2 <= P.max(0)[0] + 2 and P.min(0)[1] - 2 <= (g[1] + g[3]) / 2 <= P.max(0)[1] + 2 and Path(P).contains_point(((g[0] + g[2]) / 2, (g[1] + g[3]) / 2)))]
    zeichne(links, o, alt); zeichne(rechts, o, innen_kanten(P, teile_))
    w, h = links.size; tafel = Image.new('RGB', (2 * w + 12, h + 44), 'white'); tafel.paste(links, (0, 44)); tafel.paste(rechts, (w + 12, 44))
    d = ImageDraw.Draw(tafel); d.text((4, 2), name + (' · ' + u_['n'] if u_ else ''), fill=(0, 0, 0), font=FONT)
    d.text((4, 22), 'heute', fill=(90, 90, 90), font=FONT); d.text((w + 16, 22), 'Probe: %d Grundstücke, nur gerade Schnitte' % len(teile_), fill=(90, 90, 90), font=FONT)
    tafeln.append(tafel)
vb = Image.open(os.path.join(ROOT, 'art/vorbilder/messung-hamburg-1115/grundkarte-block-turnerstr-5m.png')).convert('RGB')
vb.thumbnail((900, 600)); kopf = Image.new('RGB', (vb.width, vb.height + 24), 'white'); kopf.paste(vb, (0, 24))
ImageDraw.Draw(kopf).text((4, 2), 'Vorbild SB5: Hamburg, Grundkarte 1:5000, Karolinenviertel (Gitter 5 m)', fill=(0, 0, 0), font=FONT)
spalten = 3; zeilen_ = [tafeln[k:k + spalten] for k in range(0, len(tafeln), spalten)]
B = max(sum(t.width for t in z) + 20 * (len(z) - 1) for z in zeilen_); H = kopf.height + 20 + sum(max(t.height for t in z) + 20 for z in zeilen_)
bild = Image.new('RGB', (max(B, kopf.width), H), 'white'); bild.paste(kopf, (0, 0)); yy = kopf.height + 20
for z in zeilen_:
    xx = 0
    for t in z: bild.paste(t, (xx, yy)); xx += t.width + 20
    yy += max(t.height for t in z) + 20
bild.save(os.path.join(ROOT, 'art/karte3/probe-geometrie.png')); print('→ art/karte3/probe-geometrie.png', bild.size)
