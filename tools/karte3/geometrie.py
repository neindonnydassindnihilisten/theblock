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
TRIMMEN = False                         # Ausrundungen von der Seite abtrennen (Versuch 15.11., 22:50; aus, siehe befunde-1115-2250.md)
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


def _abst(S, x, y, rand=1.0):
    d = np.full(np.shape(x), 99.0)
    if not len(S) or np.size(x) == 0: return d
    xmin, xmax, ymin, ymax = np.min(x), np.max(x), np.min(y), np.max(y)
    for ax, ay, bx, by, _, rr in S:
        if min(ax, bx) - rr > xmax + rand or max(ax, bx) + rr < xmin - rand or min(ay, by) - rr > ymax + rand or max(ay, by) + rr < ymin - rand: continue
        dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy or 1e-9
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); d = np.minimum(d, np.hypot(x - ax - t * dx, y - ay - t * dy) - rr)
    return d


def band_abst(x, y):
    """Abstand zur Gehwegkante (negativ = im Band), alle Straßen – für den Umriss."""
    return _abst(_L_BAND, x, y)


def zug_abst(x, y, rand=1.0):
    """Abstand zur nächsten Gehwegkante mit Zugang (ohne Schnellstraße) oder Platzkante – für Straßenseiten und Messung.
    rand: so weit neben den Punkten werden Straßen berücksichtigt (1 m reicht für „an der Straße“; für Tiefen 60 m nehmen, sonst 99)."""
    return _abst(_L_ZUG, x, y, rand)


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
    """Einspringende Ecken als Läufe (erster, letzter Index): aufeinanderfolgende Rechtsknicke über 5° gehören zu einer (ausgerundeten) Ecke;
    sie zählt wie bisher, wenn ein einzelner Knick über 20° hat."""
    m = len(P); w = []
    for k in range(m):
        a, b, c = P[k - 1], P[k], P[(k + 1) % m]; u1, u2 = b - a, c - b
        w.append(math.degrees(math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1 @ u2)))
    out = []; k0 = next((k for k in range(m) if w[k] >= -5), None)
    if k0 is None: return out
    j = 0
    while j < m:
        k = (k0 + j) % m
        if w[k] < -5:
            lauf = [k]
            while j + 1 < m and w[(k0 + j + 1) % m] < -5: j += 1; lauf.append((k0 + j) % m)
            if min(w[q] for q in lauf) < -20:
                # ausgerundete rechte Ecke (zusammen ab 70°; gemessen 15.11.: Ecken 89–90°, gebogene Straßen 49–53°): eine Ecke.
                # Sonst wie bisher jeder Knick über 20° für sich. Die 70° sind eigene Wahl zwischen diesen Messwerten.
                if sum(w[q] for q in lauf) <= -70: out.append((lauf[0], lauf[-1]))
                else: out += [(q, q) for q in lauf if w[q] < -20]
        j += 1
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
    for k1, k2 in r:                                        # Kante vor und nach der ganzen (ausgerundeten) Ecke
        a1, b1 = lang_zurueck(k1); a2, b2 = lang_vor(k2); k = k1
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
    # Ausrundung einer Ecke (Meldung 15.11., 22:50): viele kleine Knicke summieren sich zu einer Ecke, die Sehne läge dann schräg. Kanten am Anfang
    # oder Ende einer Seite, die 25° oder mehr von der Sehne des Rests abweichen, werden zur eigenen (kurzen) Seite.
    fertig = []
    for g in gruppen:
        if not g[0]['strasse']: fertig.append(g); continue
        g = list(g); vorn = []; hinten = []
        while TRIMMEN and len(g) > 1:
            if _knick(g[0]['u'], g[-1]['b'] - g[1]['a']) >= grad and g[0]['L'] <= g[-1]['L']: vorn.append(g.pop(0))
            elif _knick(g[-1]['u'], g[-2]['b'] - g[0]['a']) >= grad: hinten.insert(0, g.pop())
            elif _knick(g[0]['u'], g[-1]['b'] - g[1]['a']) >= grad: vorn.append(g.pop(0))
            else: break
        fertig += [[e] for e in vorn] + [g] + [[e] for e in hinten]
    gruppen = fertig
    out = []
    for g in gruppen:
        if not g[0]['strasse']: continue
        a, b = g[0]['a'], g[-1]['b']; L = np.linalg.norm(b - a)
        if L < 1e-6: continue
        u = (b - a) / L; out.append(dict(a=a, b=b, L=L, u=u, n=np.array([-u[1], u[0]]), strasse=True, kette=g))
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


# =====================================================================================================================================
# Fassung 4 (Bauzettel docs/plan/bauzettel-teilung-fassung4.md, Okay 15.11.2026, 22:24 „lets go“): Tiefe, Reste, Keile.
# Vorbild: SB5 (Tiefe höchstens 35 m im Blockrand – Hamburg, Karolinenviertel 22–35 m; Rest groß = Hof-Grundstück – Hamburg Neustadt, Kohlhöfen;
#          Keile nur an spitzer Blockecke), SB6 (Breiten min–max), SB13 (Gang zum Hof – Hamburg, Gänge 6–8 m), Reutershagen (Grenzen an gebogener
#          Straße rechtwinklig zur Straße an der Stelle).
# Eigene Funktionen; der Generator ruft sie erst nach dem Okay zur Probe. Ein Grundstück ist hier ein dict: polys (Liste von Vielecken),
# seite (Straßenseite oder None), art ('reihe', 'kopf', 'hof', 'ganz', 'rest').
# =====================================================================================================================================
from scipy.spatial import ConvexHull
TIEFE_MAX = 35.0            # Vorbild: SB5 (Entscheidung 22:17) – Hamburg, Karolinenviertel: Grundstücke 22–35 m tief
GANG = 6.0                  # Vorbild: SB13 – Hamburg, Gänge 6–8 m (Antwort F2, 22:24)
UEBLICH = {30: 135.0, 31: 423.0, 32: 360.0, 33: 436.5, 36: 2664.0, 37: 4338.0, 38: 1377.0}   # übliche Fläche je Nutzung: Median der Karte, gemessen 15.11. im Auftrag 2224
VARIANTE = 'A'              # 'A': Fassung 4 wie abgenommen (15.11., 22:50). 'B': dazu die vier Vorschläge von 22:42 zum Vergleich (Auftrag 2250):
                            #      Mindesttiefe 12 m, Hof nur als Rest hinter den Reihen, breiter Rest durch eine öffentliche Gasse geteilt
TIEFE_MIN = 12.0            # Vorbild: kartenregeln A23 (Häuser 12–16 m tief) – nur Variante B
AN_STRASSE = 1.0            # Kante gilt als an der Straße bis 1 m vor der Gehwegkante (Umriss höchstens 1 m daneben, gemessen im Auftrag 2041)


def _kanten_arr(polys):
    E = [[*t[k], *t[(k + 1) % len(t)]] for t in polys for k in range(len(t))]
    return np.array(E, float).reshape(-1, 4)


def geteilt(EA, EB, tol=.15):
    """Länge der gemeinsamen Grenze zweier Kantenlisten (deckungsgleiche Stücke gleich laufender Kanten)."""
    if not len(EA) or not len(EB): return 0.0
    tot = 0.0
    for x0, y0, x1, y1 in EA:
        a = np.array([x0, y0]); v = np.array([x1 - x0, y1 - y0]); L = np.linalg.norm(v)
        if L < .05: continue
        u = v / L; n = np.array([-u[1], u[0]])
        dc = (EB[:, :2] - a) @ n; dd = (EB[:, 2:] - a) @ n; m = (np.abs(dc) < tol) & (np.abs(dd) < tol)
        if not m.any(): continue
        sc = (EB[m, :2] - a) @ u; sd = (EB[m, 2:] - a) @ u
        tot += float(np.clip(np.minimum(np.maximum(sc, sd), L) - np.maximum(np.minimum(sc, sd), 0), 0, None).sum())
    return tot


def front_laenge(polys, schritt=.2):
    """Länge des Rands an der Gehwegkante (bis AN_STRASSE)."""
    lang = 0.0
    for t in polys:
        for k in range(len(t)):
            a_, b_ = t[k], t[(k + 1) % len(t)]; L = np.linalg.norm(b_ - a_)
            if L < .1: continue
            nq = max(int(L / schritt), 1); q = a_ + np.outer((np.arange(nq) + .5) / nq, b_ - a_)
            lang += float((zug_abst(q[:, 0], q[:, 1]) <= AN_STRASSE).sum()) * L / nq
    return lang


def _ecken(pts):
    """Ecken der konvexen Hülle wie Prüfung F13 (pruef_bau): fast gerade Ecken über 160° fallen weg, Kanten unter 1,5 m werden zum Punkt."""
    try: pts = [np.array(q, float) for q in np.asarray(pts)[ConvexHull(np.asarray(pts)).vertices]]
    except Exception: return []
    ch = True
    while ch and len(pts) > 3:
        ch = False
        for k in range(len(pts)):
            a, b, c = pts[k - 1], pts[k], pts[(k + 1) % len(pts)]; u1, u2 = a - b, c - b
            if math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1))) > 160: pts.pop(k); ch = True; break
        if ch: continue
        kl = [np.linalg.norm(pts[(k + 1) % len(pts)] - pts[k]) for k in range(len(pts))]; k = int(np.argmin(kl))
        if kl[k] < 1.5: pts[k] = (pts[k] + pts[(k + 1) % len(pts)]) / 2; pts.pop((k + 1) % len(pts)); ch = True
    out = []
    for k in range(len(pts)):
        a, b, c = pts[k - 1], pts[k], pts[(k + 1) % len(pts)]; u1, u2 = a - b, c - b
        out.append((math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1))), b))
    return out


def keil(polys, bhull):
    """Dreieck oder Ecke unter 30° (Maß wie Prüfung F13) – erlaubt nur an einer spitzen Blockecke (bhull: Ecken des Blocks)."""
    # Vorbild: SB5 (Dreiecke und spitze Keile nur an einer spitzen Blockecke)
    ek = _ecken(np.vstack(polys))
    if not ek: return False
    def erlaubt(w, b): return any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in bhull)
    if len(ek) == 3 and not any(erlaubt(w, b) for w, b in ek if w < 60): return True
    return any(w < 30 and not erlaubt(w, b) for w, b in ek)


def reihe4(R, front, u_, rng):
    """Reihe mit ihrer Straßenseite: Breiten der Nutzung innerhalb der Seite; jeder Schnitt rechtwinklig zum Stück der Straße, an dem er beginnt;
    das Endgrundstück reicht höchstens bis max über die Seite hinaus, der Rest dahinter ist Rest. R ist ein Vieleck oder eine Liste von Vielecken
    (ein Bereich aus mehreren Stücken wird mit denselben Schnitten geteilt). Gibt (Grundstücke, Reste)."""
    # Vorbild: SB5 (rechtwinklig zur eigenen Front, N3), SB6 (Breiten min–max, auch am Ende), Reutershagen (gebogene Straße)
    Rl = [t for t in (R if isinstance(R, list) else [R]) if len(t) >= 3]
    if not Rl: return [], []
    def teil(L_, n, c): return [x for x in (schneide(t, n, c) for t in L_) if len(x) >= 3]
    u = front['u']; a = np.vstack(Rl) @ u; s0, s1 = front['a'] @ u, front['b'] @ u; lo, hi = max(a.min(), s0), min(a.max(), s1)
    if hi - lo < 1: return [], Rl
    wl = teilung.breiten(hi - lo, u_, rng); reste = []
    c0 = lo - max(u_['max'] - wl[0], 0); c1 = hi + max(u_['max'] - wl[-1], 0)
    if a.min() < c0 - .5: reste += teil(Rl, u, c0); Rl = teil(Rl, -u, -c0)
    if a.max() > c1 + .5: reste += teil(Rl, -u, -c1); Rl = teil(Rl, u, c1)
    kette = [k for k in front.get('kette', []) if k['L'] >= 2] or [front]
    def lokal(c):
        best = None
        for k in kette:
            k0, k1 = sorted((k['a'] @ u, k['b'] @ u)); d = 0 if k0 <= c <= k1 else min(abs(c - k0), abs(c - k1))
            if best is None or d < best[0]: best = (d, k)
        k = best[1]; den = k['u'] @ u
        pt = k['a'] + k['u'] * ((c - k['a'] @ u) / den) if abs(den) > 1e-6 else (k['a'] + k['b']) / 2
        return k['u'], pt
    out = []; rest = Rl
    for s in np.cumsum(wl)[:-1]:
        ul, pt = lokal(lo + s); A = teil(rest, ul, ul @ pt)
        if A: out.append(dict(polys=A, seite=front, art='reihe'))
        rest = teil(rest, -ul, -(ul @ pt))
    if rest: out.append(dict(polys=rest, seite=front, art='reihe'))
    return out, reste


def teile_stueck4(Q, u_, rng):
    """Grundstücke und Reste eines Stücks."""
    # Vorbild: SB5 (zwei Reihen, Rückgrenze gerade in der Mitte; Tiefe höchstens 35 m im Blockrand; Kopfzone N4), SB6
    S = [e for e in seiten(kanten(Q)) if e['L'] >= 3]
    if not S: return [], [Q]
    front = max(S, key=lambda e: e['L']); u = front['u']; rest = Q; teile_ = []; reste = []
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
                    if len(A): teile_.append(dict(polys=[A], seite=e, art='kopf'))
                    r_ = schneide(r_, -e['u'], -c)
                if len(r_): teile_.append(dict(polys=[r_], seite=e, art='kopf'))
    if len(rest) == 0: return teile_, reste
    TR = [e for e in S if e['L'] >= max(24.0, 2 * u_['min']) and np.abs((rest - e['a']) @ e['n']).min() < 1.0
          and abs(e['u'] @ u) >= math.cos(math.radians(45))]
    if not TR: TR = [front]
    def bereiche(cap):
        # Jede Fläche geht an die nächste tragende Seite. Eine Seite tritt aber nur dort an, wo sie liegt (ihre Länge, dazu höchstens max an jedem
        # Ende): sonst teilte eine kurze Gegenseite den Block über seine ganze Länge, und hinter der langen Reihe blieb ein Streifen als „Hof“
        # (Meldung 15.11., 23:40, Bild 7 – Block neben dem Rathaus). Nacheinander vergeben, damit nichts übrig bleibt oder doppelt vergeben wird;
        # ein Bereich kann dabei aus mehreren Stücken bestehen.
        def halb(e, f):
            ci, cj = e['n'] @ e['a'], f['n'] @ f['a']; dn = e['n'] - f['n']
            if np.linalg.norm(dn) > .15: return dn, ci - cj
            mi, mj = (e['a'] + e['b']) / 2, (f['a'] + f['b']) / 2; nn = mj - mi; return nn, nn @ (mi + mj) / 2
        Rs = []; hinten = []; offen = [rest]
        for i, e in enumerate(TR):
            meins = []; weiter = []
            for Q in offen:
                stuecke = [Q]
                for f in TR[i + 1:]:
                    nn, cc = halb(e, f); lo_ = f['a'] @ f['u'] - u_['max']; hi_ = f['b'] @ f['u'] + u_['max']; neu_ = []
                    for t in stuecke:
                        for x in (schneide(t, f['u'], lo_), schneide(t, -f['u'], -hi_)):
                            if len(x) >= 3 and abs(flaeche(x)) > .5: neu_.append(x)
                        mi_ = schneide(schneide(t, -f['u'], -lo_), f['u'], hi_)
                        if len(mi_) < 3: continue
                        w_ = schneide(mi_, -nn, -cc); g_ = schneide(mi_, nn, cc)
                        if len(w_) >= 3 and abs(flaeche(w_)) > .5: weiter.append(w_)
                        if len(g_) >= 3 and abs(flaeche(g_)) > .5: neu_.append(g_)
                    stuecke = neu_
                meins += stuecke
            offen = weiter
            if cap is not None:
                for k in ([k for k in e.get('kette', []) if k['L'] >= 2] or [e]):       # höchstens cap hinter jedem Stück der Straßenseite
                    c = k['n'] @ k['a']; hinten += [x for x in (schneide(t, -k['n'], -(c + cap)) for t in meins) if len(x) >= 3]
                    meins = [x for x in (schneide(t, k['n'], c + cap) for t in meins) if len(x) >= 3]
            Rs.append(meins)
        hinten += offen
        return Rs, hinten
    cap = TIEFE_MAX if u_['code'] in teilung.BLOCKRAND else None
    Rs, hinten = bereiche(cap)
    if cap is not None and hinten and sum(abs(flaeche(h)) for h in hinten) < 2 * UEBLICH[u_['code']]:
        Rs, hinten = bereiche(None)        # kleiner Rest: geht an die Nachbarn – jedes Grundstück der Reihe bekommt das Stück hinter sich (Entscheidung 22:17)
    reste += hinten
    # Flächen, die keiner tragenden Seite am nächsten liegen, gibt es nicht (Teilung nach der nächsten Seite deckt alles); Reihen schneiden
    for R, e in zip(Rs, TR):
        R = [t for t in (sauber(t) for t in R) if len(t) >= 3]
        if R: p_, r_ = reihe4(R, e, u_, rng); teile_ += p_; reste += r_
    return teile_, reste


def _zug_plus(U):
    """Gassen der Variante B zählen als Straße (Zugang, Front): ihre Achsen an die Straßenstücke hängen."""
    global _L_ZUG
    ach = [g['achse'] for g in U if g.get('art') == 'gasse']
    if ach: _L_ZUG = np.vstack([_L_ZUG.reshape(-1, 6), np.array(ach, float)])


def aufraeumen4(P, teile_, reste, u_, rng=None):
    """Reste: groß (ab zwei üblichen Grundstücken) = Hof-Grundstück, sonst an den Nachbarn. Keile, Grundstücke mit Front unter min oder
    Fläche unter min × 8 m² gehen an den Nachbarn mit der längsten gemeinsamen Grenze. Hof ohne Straße bekommt einen Gang (6 m).
    Variante B: ein Rest, der quer mindestens 2 × 12 m + 6 m misst, wird der Länge nach durch eine öffentliche Gasse (6 m, von Straße zu Straße)
    geteilt, beidseits mit Reihen an der Gasse; Grundstücke unter 12 m mittlerer Tiefe gehen an den Nachbarn; spitze Zipfel gehören nicht zum Hof."""
    # Vorbild: SB5 (Keile nur an spitzer Blockecke; Rest groß = Hof, Hamburg Neustadt), SB6 (Front mindestens min), SB13 (Gang; Hamburg: Gänge 6–8 m, durchgehend)
    bhull = _ecken(P); U = [dict(t) for t in teile_] + [dict(polys=[r], seite=None, art='rest') for r in reste if len(r) >= 3 and abs(flaeche(r)) > 1]
    def putz(polys): return [t for t in (sauber(t) for t in polys) if len(t) >= 3 and abs(flaeche(t)) > .5]
    for g in U: g['polys'] = putz(g['polys'])
    U = [g for g in U if g['polys']]
    def frisch(g):
        g['E'] = _kanten_arr(g['polys']); g['fl'] = sum(abs(flaeche(t)) for t in g['polys']); g['front'] = front_laenge(g['polys'])
        pts = np.vstack(g['polys']); g['box'] = (*pts.min(0), *pts.max(0))
    for g in U: frisch(g)
    def nah(g, h): return not (g['box'][2] < h['box'][0] - .5 or h['box'][2] < g['box'][0] - .5 or g['box'][3] < h['box'][1] - .5 or h['box'][3] < g['box'][1] - .5)
    def raus(h): U[:] = [x for x in U if x is not h]
    def reste_fassen():                                      # Reste, die aneinander liegen, zu einem zusammenfassen
        ch = True
        while ch:
            ch = False; R_ = [g for g in U if g['art'] == 'rest' and not g.get('nicht_hof')]
            for i, g in enumerate(R_):
                for h in R_[i + 1:]:
                    if nah(g, h) and geteilt(g['E'], h['E']) >= 1.0: g['polys'] += h['polys']; frisch(g); raus(h); ch = True; break
                if ch: break
        return [g for g in U if g['art'] == 'rest' and not g.get('nicht_hof')]
    gross = 2 * UEBLICH.get(u_['code'], 1e9)
    if VARIANTE == 'B' and u_['code'] in teilung.BLOCKRAND and rng is not None:
        for g in reste_fassen():
            if g['fl'] < gross: continue
            pts = np.vstack(g['polys']); best = None
            for t in g['polys']:
                for k in range(len(t)):
                    d = t[(k + 1) % len(t)] - t[k]; L = np.linalg.norm(d)
                    if L < 3: continue
                    d = d / L; q = np.array([-d[1], d[0]]); a, b = np.ptp(pts @ d), np.ptp(pts @ q)
                    if best is None or a * b < best[0]: best = (a * b, d, q, a, b) if a >= b else (a * b, q, d, b, a)
            if best is None or best[4] < 2 * TIEFE_MIN + GANG: continue          # zu schmal für Gasse und zwei Reihen: bleibt Hof
            _, ul, v, la, br = best; m = (pts @ v).min() + br / 2; h2 = GANG / 2
            mitte = []; seiten_ = {-1: [], 1: []}
            for h in list(U):
                if h['art'] in ('ganz', 'gasse'): continue
                li = putz([schneide(t, v, m - h2) for t in h['polys']]); re_ = putz([schneide(t, -v, -(m + h2)) for t in h['polys']])
                mi = putz([schneide(schneide(t, -v, -(m - h2)), v, m + h2) for t in h['polys']])
                if not mi: continue
                mitte += mi
                if h is g: seiten_[-1] = li; seiten_[1] = re_; raus(h); continue
                teile2 = [x for x in (li, re_) if x]
                if not teile2: raus(h); continue
                h['polys'] = teile2[0]; frisch(h)
                if len(teile2) > 1: n2 = dict(h); n2['polys'] = teile2[1]; frisch(n2); U.append(n2)
            if not mitte: continue
            mp = np.vstack(mitte); p0 = v * m + ul * (mp @ ul).min(); p1 = v * m + ul * (mp @ ul).max()
            gs = dict(polys=mitte, seite=None, art='gasse', achse=[p0[0], p0[1], p1[0], p1[1], h2, h2]); U.append(gs); _zug_plus([gs]); frisch(gs)
            for sg, polys in seiten_.items():                 # Reihen an der Gasse, höchstens 35 m tief; was dahinter liegt, ist wieder Rest
                if not polys: continue
                n = v * sg; us = np.array([n[1], -n[0]]); c = n @ (v * (m + sg * h2)); vorn = []
                for t in polys:
                    hin = schneide(t, -n, -(c + TIEFE_MAX)); t = schneide(t, n, c + TIEFE_MAX)
                    if len(hin) >= 3: U.append(dict(polys=[hin], seite=None, art='rest')); frisch(U[-1])
                    if len(t) >= 3: vorn.append(t)
                if not vorn: continue
                sp = np.vstack(vorn) @ us; q0 = v * (m + sg * h2); se = dict(a=q0 + us * sp.min(), b=q0 + us * sp.max(), L=float(np.ptp(sp)), u=us, n=n, strasse=True, kette=[])
                rest_ = vorn
                for sx in list(np.cumsum(teilung.breiten(float(np.ptp(sp)), u_, rng))[:-1]) + [None]:
                    if sx is None: stueck, rest_ = rest_, []
                    else:
                        cc = sp.min() + sx; stueck = putz([schneide(t, us, cc) for t in rest_]); rest_ = putz([schneide(t, -us, -cc) for t in rest_])
                    if stueck: U.append(dict(polys=stueck, seite=se, art='reihe')); frisch(U[-1])
        for g in U:
            if g['art'] in ('reihe', 'kopf'): frisch(g)          # Front neu: die Gasse zählt jetzt als Straße
    for g in reste_fassen():
        if g['fl'] >= gross:
            g['art'] = 'hof'
            if VARIANTE == 'B':                                  # spitze Zipfel gehören nicht zum Hof: an die Nachbarn
                for t in [t for t in g['polys'] if abs(flaeche(t)) < UEBLICH[u_['code']] and keil([t], bhull)]:
                    if len(g['polys']) > 1:
                        g['polys'] = [x for x in g['polys'] if x is not t]; U.append(dict(polys=[t], seite=None, art='rest', nicht_hof=True)); frisch(U[-1])
                frisch(g)
    def flach(g):
        if VARIANTE != 'B' or g.get('seite') is None: return False
        return g['fl'] / max(float(np.ptp(np.vstack(g['polys']) @ g['seite']['u'])), 1.0) < TIEFE_MIN
    def schlecht(g):
        if g['art'] == 'rest': return True
        if g['art'] not in ('reihe', 'kopf'): return False
        return g['fl'] < u_['min'] * 8 or g['front'] < u_['min'] - .5 or (not g.get('zusammen') and keil(g['polys'], bhull)) or flach(g)
    for _ in range(400):
        B = sorted([g for g in U if schlecht(g) and not g.get('fest')], key=lambda g: g['fl'])
        if not B: break
        g = B[0]; best = None
        for h in U:
            if h is g or h['art'] == 'gasse' or not nah(g, h) or (g.get('nicht_hof') and h['art'] == 'hof'): continue
            l = geteilt(g['E'], h['E'])
            if l > .5 and (best is None or (h['art'] != 'rest', l) > best[0]): best = ((h['art'] != 'rest', l), h)
        if best is None: g['fest'] = True; continue          # kein Nachbar: bleibt stehen, die Messung zählt es
        h = best[1]; h['polys'] += g['polys']; h['zusammen'] = True; frisch(h); raus(g)
    # Gang für Höfe ohne Straße
    for g in [g for g in U if g['art'] == 'hof' and g['front'] < GANG - .5]:
        kand = sorted([h for h in U if h['art'] in ('reihe', 'kopf') and len(h['polys']) == 1 and h['seite'] is not None and nah(g, h)
                       and geteilt(g['E'], h['E']) > 1 and np.ptp(h['polys'][0] @ h['seite']['u']) - GANG >= u_['min']], key=lambda h: -np.ptp(h['polys'][0] @ h['seite']['u']))
        for h in kand:
            A = h['polys'][0]; u = h['seite']['u']; a = A @ u; ok = False
            for st, re_ in ((schneide(A, u, a.min() + GANG), schneide(A, -u, -(a.min() + GANG))), (schneide(A, -u, -(a.max() - GANG)), schneide(A, u, a.max() - GANG))):
                if len(st) >= 3 and len(re_) >= 3 and geteilt(_kanten_arr([st]), g['E']) > 1 and front_laenge([st]) >= GANG - 1:
                    h['polys'] = [re_]; frisch(h); g['polys'].append(st); g['gang'] = True; frisch(g); ok = True; break
            if ok: break
    for g in U:
        for k in ('E', 'box', 'fest', 'nicht_hof'): g.pop(k, None)
        if g['art'] == 'rest': g['art'] = 'reihe'               # Rest ohne Nachbarn bleibt als eigenes Grundstück stehen; die Messung zählt es
    return U


def teile_block4(blk, zone_ok, u_, M, seed):
    """Umriss und Grundstücke eines Blocks nach Fassung 4."""
    P, _ = umriss(blk, zone_ok, M)
    if len(P) < 3: return P, []
    if u_['teilung'] == 'ganz': return P, [dict(polys=[P], seite=None, art='ganz', fl=abs(flaeche(P)), front=front_laenge([P]))]
    rng = np.random.default_rng(seed % (2 ** 32)); teile_ = []; reste = []
    for Q in zerlege(P):
        if len(Q) >= 3: t_, r_ = teile_stueck4(Q, u_, rng); teile_ += t_; reste += r_
    U = aufraeumen4(P, teile_, reste, u_, rng)
    return P, U if U else [dict(polys=[P], seite=None, art='ganz', fl=abs(flaeche(P)), front=front_laenge([P]))]


def linien4(P, U, tol=.15):
    """Sichtbare Linien: Kanten der Vielecke, die nicht auf dem Umriss liegen und nicht zwischen zwei Vielecken desselben Grundstücks."""
    PE = _kanten_arr([P]); out = []
    for g in U:
        for i, t in enumerate(g['polys']):
            andere0 = _kanten_arr([q for j, q in enumerate(g['polys']) if j != i]); eigen = _kanten_arr([t])
            for k in range(len(t)):
                # auch die übrigen Kanten desselben Vielecks: ein Steg (hin und zurück auf derselben Linie, Breite null) ist keine Grenze
                andere = np.vstack([andere0.reshape(-1, 4), np.delete(eigen, k, 0)]); weg = np.vstack([PE, andere])
                a, b = t[k], t[(k + 1) % len(t)]; v = b - a; L = np.linalg.norm(v)
                if L < .3: continue
                u = v / L; n = np.array([-u[1], u[0]])
                # Umriss: bis 1 m daneben gilt als auf dem Umriss (Stücke der L-Teilung liegen bis 1 m neben der Blockkante – sonst Doppellinie
                # neben der Grenze zur Sonderfläche, Meldung 15.11., 23:40 Bild 5); Vielecke desselben Grundstücks: deckungsgleich
                dq = np.r_[np.full(len(PE), 1.0), np.full(len(weg) - len(PE), max(tol, .4))]
                m = (np.abs((weg[:, :2] - a) @ n) < dq) & (np.abs((weg[:, 2:] - a) @ n) < dq)
                iv = sorted((max(min(c, d), 0), min(max(c, d), L)) for c, d in zip((weg[m, :2] - a) @ u, (weg[m, 2:] - a) @ u) if min(max(c, d), L) - max(min(c, d), 0) > 0)
                pos = 0.0
                for c, d in iv + [(L, L)]:
                    if c - pos > .3: out.append([*(a + u * pos), *(a + u * c)])
                    pos = max(pos, d)
    fertig = []                                              # jede gemeinsame Kante einmal: Linie, die ganz auf einer gleich langen oder längeren liegt, entfällt
    A = np.array(out, float).reshape(-1, 4); Ls = np.hypot(A[:, 2] - A[:, 0], A[:, 3] - A[:, 1]) if len(A) else np.zeros(0)
    for i in range(len(A)):
        a = A[i, :2]; u = (A[i, 2:] - a) / Ls[i]; n = np.array([-u[1], u[0]])
        m = (np.abs((A[:, :2] - a) @ n) < tol) & (np.abs((A[:, 2:] - a) @ n) < tol) & ((Ls > Ls[i] + 1e-6) | ((np.abs(Ls - Ls[i]) <= 1e-6) & (np.arange(len(A)) < i)))
        if m.any():
            s0 = np.minimum((A[m, :2] - a) @ u, (A[m, 2:] - a) @ u); s1 = np.maximum((A[m, :2] - a) @ u, (A[m, 2:] - a) @ u)
            if ((s0 <= tol) & (s1 >= Ls[i] - tol)).any(): continue
        fertig.append([float(x) for x in A[i]])
    return fertig


def messen4(P, U, u_):
    """Prüfungen der Fassung 4 je Block (Bauzettel, Abschnitt Messen)."""
    polys = [t for g in U for t in g['polys']]
    x0, y0 = P.min(0) - 1; x1, y1 = P.max(0) + 1; _lokal(x0, y0, x1, y1); _zug_plus(U)
    xs = np.arange(x0, x1, .5) + .25; ys = np.arange(y0, y1, .5) + .25; X, Y = np.meshgrid(xs, ys); pts = np.c_[X.ravel(), Y.ravel()]
    im = Path(P).contains_points(pts); zahl = np.zeros(len(pts), int)
    for t in polys: zahl += Path(t).contains_points(pts)
    m = dict(flach=0, hof_keil=0, hof_max=0.0, gassen=sum(g['art'] == 'gasse' for g in U), luecke=float((im & (zahl == 0)).sum()) * .25, doppelt=float((zahl > 1).sum()) * .25, flaeche=abs(flaeche(P)), grundstuecke=len(U),
             hoefe=sum(g['art'] == 'hof' for g in U), gaenge=sum(bool(g.get('gang')) for g in U), streifen=0, ohne_strasse=0, tief=0, gross=0, keile=0, breit=0, quer=0, quer_ok=0)
    bhull = _ecken(P); blockrand = u_['code'] in teilung.BLOCKRAND; SEG = _L_ZUG; PE4 = _kanten_arr([P])
    for g in U:
        if g['art'] in ('ganz', 'gasse'): continue
        alle = np.vstack(g['polys']); fl = sum(abs(flaeche(t)) for t in g['polys'])
        if front_laenge(g['polys']) < 3: m['ohne_strasse'] += 1
        if g['art'] == 'hof':                                    # Höfe: Größe und spitze Zipfel mitzählen (zweiter Prüfer 22:40, Befund 4.3)
            m['hof_max'] = max(m['hof_max'], fl); m['hof_keil'] += sum(keil([t], bhull) for t in g['polys'] if abs(flaeche(t)) > 20); continue
        if g.get('seite') is not None and fl / max(float(np.ptp(alle @ g['seite']['u'])), 1.0) < TIEFE_MIN: m['flach'] += 1
        best = None
        for t in g['polys']:
            for k in range(len(t)):
                u = t[(k + 1) % len(t)] - t[k]; L = np.linalg.norm(u)
                if L < 1: continue
                u = u / L; v = np.array([-u[1], u[0]]); a, b = np.ptp(alle @ u), np.ptp(alle @ v)
                if best is None or a * b < best[0]: best = (a * b, max(a, b), min(a, b))
        if best and best[1] >= 60 and best[1] >= 5 * best[2]: m['streifen'] += 1
        if blockrand:                                           # Tiefe: größter Abstand eines Punkts im Grundstück (Raster 1,5 m und Ecken) zur Gehwegkante
            tmax = float(zug_abst(alle[:, 0], alle[:, 1], 60).max())
            for t in g['polys']:
                gx, gy = np.meshgrid(np.arange(t[:, 0].min(), t[:, 0].max(), 1.5) + .75, np.arange(t[:, 1].min(), t[:, 1].max(), 1.5) + .75); gp = np.c_[gx.ravel(), gy.ravel()]
                if len(gp):
                    gp = gp[Path(t).contains_points(gp)]
                    if len(gp): tmax = max(tmax, float(zug_abst(gp[:, 0], gp[:, 1], 60).max()))
            if tmax > TIEFE_MAX + 1: m['tief'] += 1
        if blockrand and fl > u_['max'] * TIEFE_MAX: m['gross'] += 1
        if keil(g['polys'], bhull): m['keile'] += 1
        if g.get('seite') is not None and np.ptp(alle @ g['seite']['u']) > u_['max'] + .5: m['breit'] += 1
        # Grenzen, die an der Straße beginnen: Winkel zur Straße an der Stelle (± 10° um 90°)
        for t in g['polys']:
            d = zug_abst(t[:, 0], t[:, 1])
            for k in range(len(t)):
                for a, b, da, db in ((t[k], t[(k + 1) % len(t)], d[k], d[(k + 1) % len(t)]), (t[(k + 1) % len(t)], t[k], d[(k + 1) % len(t)], d[k])):
                    se = g.get('seite')
                    if se is None or da > AN_STRASSE or np.linalg.norm(b - a) < 5 or abs((a - se['a']) @ se['n']) > 3 or abs((b - a) @ se['u']) > abs((b - a) @ se['n']): continue   # nur Seitengrenzen an der eigenen Straße
                    if len(SEG) and geteilt(np.array([[*a, *b]]), PE4, .4) < .5 * np.linalg.norm(b - a):   # nicht die Blockkante selbst
                        dx, dy = SEG[:, 2] - SEG[:, 0], SEG[:, 3] - SEG[:, 1]; l2 = np.maximum(dx * dx + dy * dy, 1e-9)
                        tt = np.clip(((a[0] - SEG[:, 0]) * dx + (a[1] - SEG[:, 1]) * dy) / l2, 0, 1)
                        q = int(np.argmin(np.hypot(a[0] - SEG[:, 0] - tt * dx, a[1] - SEG[:, 1] - tt * dy) - SEG[:, 5]))
                        su = np.array([dx[q], dy[q]]) / math.sqrt(l2[q]); v = (b - a) / max(np.linalg.norm(b - a), 1e-9)
                        w = math.degrees(math.acos(min(abs(float(su @ v)), 1.0))); m['quer'] += 1; m['quer_ok'] += abs(w - 90) <= 10
    return m
