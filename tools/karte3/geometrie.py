# THE BLOCK – Karte 3: Teilung der Blöcke in Grundstücke als reine Geometrie (Auftrag 15.11.2026, 21:05, „Lass die Stadt bauen“;
# Probe abgenommen: art/karte3/probe-geometrie.png, Auftrag 20:41).
# Vorbild: SB5 (zwei Reihen, Rückgrenze gerade in der Mitte, Seitengrenzen rechtwinklig zur eigenen Front, Eckgrundstücke an zwei Straßen,
#          keine Diagonalen, keine Sterne; Kopfzone N4 ab 55 m kurzer Seite im Blockrand, 20 m tief), SB6 (Breiten je Nutzung ± 30 %),
#          SB12 (Linien aus der Regel, nicht aus dem Raster) – docs/plan/stadtbau-regeln.md
# Ein Modell für Probe und Generator (probe_geometrie.py und flaechen.py rufen dieses Modul).
# Ablauf je Block:
#   1. Umriss bis zur Gehwegkante (Straßenband w/2 + sw, Plätze) als Vieleck; Vereinfachung höchstens 1 m neben dem echten Umriss.
#   2. L-Form (einspringende Ecke, beide Stücke ab 20 % der Fläche) an der Verlängerung einer Kante teilen.
#   3. Je Stück: Straßenseiten (Kanten an der Gehwegkante, Knicke unter 25° zusammengefasst); Front = längste; Kopfzone im Blockrand;
#      jeder Punkt zur nächsten mit der Front gleich laufenden Seite (= gerade Mittellinie); jede Reihe rechtwinklig zu ihrer Seite
#      geschnitten, nur innerhalb der Seite (Rest zum Endgrundstück).
import math
import numpy as np
from scipy import ndimage as ndi
from matplotlib.path import Path
from skimage.measure import find_contours, approximate_polygon
import teilung

F = 2                                   # feines Raster für den Umriss: 0,5 m
_SEG_BAND = np.zeros((0, 6)); _SEG_ZUG = np.zeros((0, 6)); _PLP = []
_L_BAND = _SEG_BAND; _L_ZUG = _SEG_ZUG


def setze(strassen, plaetze):
    """strassen: Liste mit p, w, sw, kl; plaetze: Liste von Vielecken (Punkte in Metern).
    Band (Umriss): alle Straßen. Zugang (Straßenseite): alle außer Schnellstraße (S2), dazu die Kanten der Plätze."""
    global _SEG_BAND, _SEG_ZUG, _PLP, _L_BAND, _L_ZUG
    sb = [[a[0], a[1], b[0], b[1], s['w'] / 2, s['w'] / 2 + s['sw']] for s in strassen if len(s['p']) >= 2 for a, b in zip(s['p'], s['p'][1:])]
    sz = [[a[0], a[1], b[0], b[1], s['w'] / 2, s['w'] / 2 + s['sw']] for s in strassen if len(s['p']) >= 2 and s.get('kl') != 'schnell' for a, b in zip(s['p'], s['p'][1:])]
    for p in plaetze:
        q = list(p) + [p[0]]; sz += [[a[0], a[1], b[0], b[1], 0.0, 0.0] for a, b in zip(q, q[1:])]
    _SEG_BAND = np.array(sb, float).reshape(-1, 6); _SEG_ZUG = np.array(sz, float).reshape(-1, 6); _PLP = [Path(p) for p in plaetze]
    _L_BAND, _L_ZUG = _SEG_BAND, _SEG_ZUG


def _lokal(x0, y0, x1, y1, rand=40.0):
    """Nur die Straßenstücke nahe dem Block (schneller)."""
    global _L_BAND, _L_ZUG
    def sel(S):
        if not len(S): return S
        r = S[:, 5] + rand
        return S[(np.maximum(S[:, 0], S[:, 2]) + r > x0) & (np.minimum(S[:, 0], S[:, 2]) - r < x1) & (np.maximum(S[:, 1], S[:, 3]) + r > y0) & (np.minimum(S[:, 1], S[:, 3]) - r < y1)]
    _L_BAND, _L_ZUG = sel(_SEG_BAND), sel(_SEG_ZUG)


def _abst(S, x, y):
    d = np.full(np.shape(x), 99.0)
    if not len(S) or np.size(x) == 0: return d
    xmin, xmax, ymin, ymax = np.min(x), np.max(x), np.min(y), np.max(y)
    for ax, ay, bx, by, _, rr in S:
        if min(ax, bx) - rr > xmax + 1 or max(ax, bx) + rr < xmin - 1 or min(ay, by) - rr > ymax + 1 or max(ay, by) + rr < ymin - 1: continue
        dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); d = np.minimum(d, np.hypot(x - ax - t * dx, y - ay - t * dy) - rr)
    return d


def band_abst(x, y):
    """Abstand zur Gehwegkante (negativ = im Band), alle Straßen – für den Umriss."""
    return _abst(_L_BAND, x, y)


def zug_abst(x, y):
    """Abstand zur nächsten Gehwegkante mit Zugang (ohne Schnellstraße) oder Platzkante – für Straßenseiten und Messung."""
    return _abst(_L_ZUG, x, y)


# ---------- Vielecke ----------
def flaeche(P):
    x, y = P[:, 0], P[:, 1]; return 0.5 * float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def schneide(P, n, c):
    """Teil des Vielecks P mit n·p <= c (Sutherland-Hodgman an einer Halbebene)."""
    if len(P) == 0: return P
    out = []; m = len(P)
    for k in range(m):
        a, b = P[k], P[(k + 1) % m]; da, db = n @ a - c, n @ b - c
        if da <= 0: out.append(a)
        if (da <= 0) != (db <= 0): t = da / (da - db); out.append(a + t * (b - a))
    return np.array(out) if len(out) >= 3 else np.zeros((0, 2))


def sauber(P):
    """Doppelte Punkte, gerade Zwischenpunkte und Stege entfernen."""
    P = [np.array(p) for p in P]; ch = True
    while ch and len(P) >= 3:
        ch = False
        for k in range(len(P)):
            a, b, c = P[k - 1], P[k], P[(k + 1) % len(P)]
            u1, u2 = b - a, c - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2)
            if l1 < .05 or l2 < .05 or abs(u1[0] * u2[1] - u1[1] * u2[0]) / (l1 * l2) < 1e-3:
                P.pop(k); ch = True; break
    return np.array(P) if len(P) >= 3 else np.zeros((0, 2))


def fast_gerade(P, C, grad=12.0, tol=1.0):
    """Ecken unter 12° Knick und Kanten unter 1,5 m entfernen – nur, wenn der ursprüngliche Umriss C dabei höchstens 1 m neben der neuen Kante liegt."""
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


def umriss(blk, zone_ok, M):
    """Block (Feldmaske blk) als Vieleck bis zur Gehwegkante. zone_ok: Felder, in die der Umriss über den Block hinaus wachsen darf
    (Fahrbahn, Gehweg, Plätze – nicht Grün, Wasser oder ein Nachbarblock). Positive Fläche."""
    N0, N1 = blk.shape; jj, ii = np.nonzero(blk)
    j0, j1, i0, i1 = max(jj.min() - 4, 0), min(jj.max() + 5, N0), max(ii.min() - 4, 0), min(ii.max() + 5, N1)
    _lokal(i0 * M, j0 * M, i1 * M, j1 * M)
    xs = i0 * M + (np.arange((i1 - i0) * M * F) + .5) / F; ys = j0 * M + (np.arange((j1 - j0) * M * F) + .5) / F
    X, Y = np.meshgrid(xs, ys); d = band_abst(X, Y)
    if _PLP:
        pts = np.c_[X.ravel(), Y.ravel()]
        for pp in _PLP:
            ext = pp.get_extents()
            if ext.x1 < xs[0] or ext.x0 > xs[-1] or ext.y1 < ys[0] or ext.y0 > ys[-1]: continue
            d[pp.contains_points(pts).reshape(X.shape)] = -1
    b_ = blk[j0:j1, i0:i1]; zc = b_ | (ndi.binary_dilation(b_, iterations=2) & zone_ok[j0:j1, i0:i1])
    zone = np.repeat(np.repeat(zc, M * F, 0), M * F, 1)
    frei = zone & (d > 0); lab, _ = ndi.label(frei)
    db = np.repeat(np.repeat(b_, M * F, 0), M * F, 1) * (d.clip(0, 50) + .01)
    kj, ki = np.unravel_index(np.argmax(db), d.shape)
    if lab[kj, ki] == 0: return np.zeros((0, 2)), (j0, i0)
    m = ndi.binary_fill_holes(lab == lab[kj, ki])
    cs = find_contours(np.pad(m.astype(float), 1), .5)
    if not cs: return np.zeros((0, 2)), (j0, i0)
    c = max(cs, key=len) - 1
    P = np.c_[i0 * M + (c[:, 1] + .5) / F, j0 * M + (c[:, 0] + .5) / F]
    C = P; P = approximate_polygon(P, 0.75)[:-1]
    if len(P) < 3: return np.zeros((0, 2)), (j0, i0)
    P = fast_gerade(P, C)
    if flaeche(P) < 0: P = P[::-1]
    return P, (j0, i0)


def einspringend(P):
    out = []
    for k in range(len(P)):
        a, b, c = P[k - 1], P[k], P[(k + 1) % len(P)]; u1, u2 = b - a, c - b
        kreuz = u1[0] * u2[1] - u1[1] * u2[0]; w = math.degrees(math.atan2(kreuz, u1 @ u2))
        if w < -20: out.append(k)
    return out


def rechteckig(Q):
    best = 0
    for k in range(len(Q)):
        u = Q[(k + 1) % len(Q)] - Q[k]; L = np.linalg.norm(u)
        if L < 1: continue
        u = u / L; v = np.array([-u[1], u[0]]); a, b = Q @ u, Q @ v
        best = max(best, abs(flaeche(Q)) / max(np.ptp(a) * np.ptp(b), 1e-9))
    return best


def zerlege(P, tiefe=0):
    """L-Form an der einspringenden Ecke teilen (Verlängerung einer langen Kante; nur wenn beide Stücke ab 20 % der Fläche haben)."""
    P = sauber(P); r = einspringend(P)
    if not r or tiefe > 3 or len(P) < 3: return [P]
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
        l1_, l2_ = np.linalg.norm(b1 - a1), np.linalg.norm(b2 - a2)
        if l1_ < 1e-6 or l2_ < 1e-6: continue
        d1 = (b1 - a1) / l1_; d2 = (b2 - a2) / l2_
        den = d1[0] * d2[1] - d1[1] * d2[0]
        ecke = P[k] if abs(den) < 1e-6 else a1 + d1 * (((a2 - a1)[0] * d2[1] - (a2 - a1)[1] * d2[0]) / den)
        for u in (d1, d2):
            n = np.array([-u[1], u[0]]); c = n @ ecke
            A, B = sauber(schneide(P, n, c)), sauber(schneide(P, -n, -c))
            if len(A) < 3 or len(B) < 3 or min(abs(flaeche(A)), abs(flaeche(B))) < max(150, .2 * abs(flaeche(P))): continue
            q = rechteckig(A) + rechteckig(B)
            if best is None or q > best[0]: best = (q, A, B)
    if best is None: return [P]
    return zerlege(best[1], tiefe + 1) + zerlege(best[2], tiefe + 1)


# ---------- Teilung eines Stücks nach SB5 ----------
def kanten(Q):
    """Kanten des Stücks; eine Kante, die nur teils an der Straße liegt, wird an der Grenze geteilt."""
    E = []
    for k in range(len(Q)):
        a, b = Q[k], Q[(k + 1) % len(Q)]; L = np.linalg.norm(b - a)
        if L < 1e-6: continue
        u = (b - a) / L; nq = max(int(L / .5), 1); t = (np.arange(nq) + .5) / nq; q = a + np.outer(t, b - a)
        st = zug_abst(q[:, 0], q[:, 1]) <= 2.0
        gz = [0] + [j for j in range(1, nq) if st[j] != st[j - 1]] + [nq]
        for g0, g1 in zip(gz[:-1], gz[1:]):
            pa, pb = a + (b - a) * (g0 / nq), a + (b - a) * (g1 / nq); Lt = np.linalg.norm(pb - pa)
            if Lt < 1e-6: continue
            E.append(dict(a=pa, b=pb, L=Lt, u=u, n=np.array([-u[1], u[0]]), strasse=bool(st[g0])))   # n zeigt ins Innere
    for e in E:
        if e['L'] < 2: e['strasse'] = False
    return E


def _knick(u1, u2):
    return abs(math.degrees(math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1 @ u2)))


def seiten(E, grad=25.0):
    """Straßenseiten: aufeinanderfolgende Straßenkanten mit Knick unter 25° zu einer Seite zusammengefasst (Richtung = Sehne)."""
    if not E: return []
    m = len(E); k0 = next((k for k in range(m) if not E[k]['strasse'] or _knick(E[k - 1]['u'], E[k]['u']) >= grad), 0)
    gruppen = []; akt = []
    for j in range(m):
        e = E[(k0 + j) % m]
        if akt and (not e['strasse'] or not akt[-1]['strasse'] or _knick(akt[-1]['u'], e['u']) >= grad):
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
    """Reihe R mit ihrer Straßenseite front: Schnitte rechtwinklig zur Front in Breiten der Nutzung, nur innerhalb der Seite."""
    u = front['u']; a = R @ u; amin, amax = max(a.min(), front['a'] @ u), min(a.max(), front['b'] @ u)
    if amax - amin < 1: return [(R, front)]
    wl = teilung.breiten(amax - amin, u_, rng)
    stuecke = []; rest = R
    for s in np.cumsum(wl)[:-1]:
        c = amin + s; A = schneide(rest, u, c)
        if len(A): stuecke.append((A, front))
        rest = schneide(rest, -u, -c)
    if len(rest): stuecke.append((rest, front))
    return stuecke


def teile_stueck(Q, u_, rng):
    """Liste von (Vieleck, Straßenseite) für ein Stück des Blocks."""
    S = [e for e in seiten(kanten(Q)) if e['L'] >= 3]
    if not S: return [(Q, None)]
    front = max(S, key=lambda e: e['L']); u = front['u']
    rest = Q; teile_ = []
    # Kopfzonen (N4): kurze Straßenseiten ab 55 m im Blockrand, 20 m tief, Eckgrundstücke 20 m breit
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
                    if len(A): teile_.append((A, e))
                    r_ = schneide(r_, -e['u'], -c)
                if len(r_): teile_.append((r_, e))
    if len(rest) == 0: return teile_
    # Rückgrenzen (SB5): jeder Punkt zur nächsten mit der Front gleich laufenden Straßenseite (bei zwei Seiten die gerade Mittellinie);
    # Querseiten tragen keine eigene Reihe (keine Diagonalen) – dort reichen die Endgrundstücke hin (Eckgrundstück).
    TR = [e for e in S if e['L'] >= max(24.0, 2 * u_['min']) and np.abs((rest - e['a']) @ e['n']).min() < 1.0
          and abs(e['u'] @ u) >= math.cos(math.radians(45))]
    if not TR: TR = [front]
    for i, e in enumerate(TR):
        R = rest; ci = e['n'] @ e['a']
        for j, f in enumerate(TR):
            if j == i: continue
            cj = f['n'] @ f['a']; dn = e['n'] - f['n']
            if np.linalg.norm(dn) > .15:
                R = schneide(R, dn, ci - cj)
            else:
                mi, mj = (e['a'] + e['b']) / 2, (f['a'] + f['b']) / 2; d = mj - mi
                R = schneide(R, d, d @ (mi + mj) / 2)
            if len(R) == 0: break
        if len(R):
            R = sauber(R)
            if len(R): teile_ += reihe(R, e, u_, rng)
    return teile_


def teile_block(blk, zone_ok, u_, M, seed):
    """Umriss P und Liste von (Vieleck, Straßenseite) eines Blocks."""
    P, _ = umriss(blk, zone_ok, M)
    if len(P) < 3: return P, []
    rng = np.random.default_rng(seed % (2 ** 32))
    if u_['teilung'] == 'ganz': return P, [(P, None)]
    out = []
    for Q in zerlege(P):
        if len(Q) >= 3: out += teile_stueck(Q, u_, rng)
    return P, [(t, s) for t, s in out if len(t) >= 3 and abs(flaeche(t)) > 1]


def linien(P, teile_, tol=.05):
    """Sichtbare Linien eines Blocks: Kanten der Grundstücke, die nicht auf dem Umriss liegen; jede gemeinsame Kante einmal
    (eine Kante, die auf einer längeren liegt, entfällt)."""
    def auf_umriss(p):
        best = 1e9
        for k in range(len(P)):
            a, b = P[k], P[(k + 1) % len(P)]; v = b - a; l2 = v @ v
            t = 0 if l2 < 1e-12 else np.clip((p - a) @ v / l2, 0, 1); best = min(best, np.linalg.norm(p - a - t * v))
        return best < tol
    seg = []
    for t, _ in teile_:
        for k in range(len(t)):
            a, b = t[k], t[(k + 1) % len(t)]
            if np.linalg.norm(b - a) < .3: continue
            if auf_umriss((a + b) / 2) and auf_umriss(a * .75 + b * .25): continue
            seg.append((a, b))
    out = []
    for i, (a, b) in enumerate(seg):
        v = b - a; L = np.linalg.norm(v); u = v / L; n = np.array([-u[1], u[0]]); drin = False
        for j, (c, d) in enumerate(seg):
            if j == i: continue
            w = d - c; Lw = np.linalg.norm(w)
            if Lw + 1e-9 < L or (abs(Lw - L) < 1e-9 and j > i): continue      # nur gegen längere (bei gleicher Länge eine von beiden behalten)
            if abs((c - a) @ n) > tol or abs((d - a) @ n) > tol: continue
            s0, s1 = sorted(((c - a) @ u, (d - a) @ u))
            if s0 <= tol and s1 >= L - tol: drin = True; break
        if not drin: out.append([float(a[0]), float(a[1]), float(b[0]), float(b[1])])
    return out


def messen(P, teile_):
    """Lücke, Überlappung (m², Raster 0,5 m), Streifen (≥ 60 m und ≥ 5 × so lang wie breit), Grundstücke ohne Straße (unter 3 m Rand an der Gehwegkante)."""
    polys = [t for t, _ in teile_]
    x0, y0 = P.min(0) - 1; x1, y1 = P.max(0) + 1
    _lokal(x0, y0, x1, y1)
    xs = np.arange(x0, x1, .5) + .25; ys = np.arange(y0, y1, .5) + .25; X, Y = np.meshgrid(xs, ys); pts = np.c_[X.ravel(), Y.ravel()]
    im = Path(P).contains_points(pts); zahl = np.zeros(len(pts), int)
    for t in polys: zahl += Path(t).contains_points(pts)
    luecke = int((im & (zahl == 0)).sum()); doppelt = int((zahl > 1).sum())
    streifen = 0; ohne = 0
    for t in polys:
        best = None
        for k in range(len(t)):
            u = t[(k + 1) % len(t)] - t[k]; L = np.linalg.norm(u)
            if L < 1: continue
            u = u / L; v = np.array([-u[1], u[0]]); a, b = np.ptp(t @ u), np.ptp(t @ v)
            if best is None or a * b < best[0]: best = (a * b, max(a, b), min(a, b))
        if best and best[1] >= 60 and best[1] >= 5 * best[2]: streifen += 1
        lang = 0.0
        for k in range(len(t)):
            a_, b_ = t[k], t[(k + 1) % len(t)]; L = np.linalg.norm(b_ - a_)
            if L < .1: continue
            nq = max(int(L / .5), 1); q = a_ + np.outer((np.arange(nq) + .5) / nq, b_ - a_)
            lang += float((zug_abst(q[:, 0], q[:, 1]) <= 2.0).sum()) * L / nq
        if lang < 3: ohne += 1
    return dict(luecke=luecke * .25, doppelt=doppelt * .25, streifen=streifen, ohne_strasse=ohne, flaeche=abs(flaeche(P)))
