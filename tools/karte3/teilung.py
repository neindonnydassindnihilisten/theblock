#!/usr/bin/env python3
# THE BLOCK – Karte 3: Teilung eines Blocks in Grundstücke nach echtem Vorbild (Fassung 2, 15.11.2026, Auftrag 14:42; Fassung 1 nach F45, Probe 13:12).
# Vorbild: SB5 (Teilung), SB6 (Breiten), SB12 (Linien) – docs/plan/stadtbau-regeln.md
# Ersetzt in flaechen.py die Regel „jedes Feld zur nächsten Straße“. Vorbilder:
#   kartenregeln A23 (beide Straßenseiten tragen eine Hausreihe, dazwischen der Hof), A4 (Blöcke länglich), A24 (schiefe Vierecke);
#   Greifswald, Denkmalbereich: „längsrechteckige Parzellen, zumeist in Hausbreite“, „von der Straße in das Blockinnere reichend“;
#   Magdeburg, Gründerzeit 18 × 45 m; Wien, Gründerzeitblock 120 × 60 m;
#   Hamburg, Grundkarte 1:5000 St. Pauli (art/vorbilder/hamburg-1115, gemessen 15.11.): Karolinenviertel – Breiten 8–17 m ungleich im selben Block (N2),
#   Grenzen an der schrägen Turnerstraße rechtwinklig zu ihr (N3), kurze Seite 61 m mit eigenem Grundstück, Eckgrundstück etwa 19 × 16 m, Kopfgrundstück
#   19 m tief (N4); Kataster Dresden (Keile an spitzen Ecken, Grenzen rechtwinklig zur eigenen Straße).
# Regel:
#   1. Richtung des Blocks u = Richtung, in der am meisten Front auf zwei gegenüberliegenden Seiten liegt (schiefe Vierecke, A24).
#   2. N4 – Blockrand rundum: Liegt an einem Ende des Blocks eine Querstraße und ist diese kurze Seite mindestens KOPF_AB (55 m) lang, bekommt sie eine
#      Kopfzone von KOPF_TIEFE (20 m) Tiefe. Darin: zwei Eckgrundstücke, je etwa KOPF_TIEFE × KOPF_TIEFE (an zwei Straßen), dazwischen Grundstücke zur
#      Querstraße. Nur für den Blockrand (Altstadt, Gründerzeit, Hafenvorstadt); Zeilen, Gewerbe, Hafen, Speicher nicht.
#   3. Der Rest: Liegen beide langen Seiten an einer Straße und ist der Block tief genug (2 × Mindesttiefe), zwei Reihen, Rückgrenze auf der Mittellinie
#      zwischen den beiden Fronten. Sonst eine Reihe von der Straße bis zur hinteren Grenze.
#   4. N3 – Jede Reihe (und jede Kopfzone) hat ihre eigene Richtung aus ihrer eigenen Front; die Seitengrenzen stehen rechtwinklig zu dieser Front.
#   5. N2 – Die Breiten streuen um das Ziel der Nutzung (Faktor 0,7–1,3, fester Zufall je Block), immer innerhalb min–max; Summe = Länge der Front.
#   6. Linien entstehen aus dieser Regel (Schnittstellen, Richtungen, Mittellinie, Kopflinie), nicht aus den Feldern zurückgerechnet (F44).
# Keine Diagonalen, keine Dreiecke außer dort, wo der Block selbst schief ist (dann Trapeze wie im echten Kataster).
import math
import numpy as np
from scipy import ndimage as ndi

KOPF_AB = 55.0          # Vorbild: SB5 (N4) – Hamburg, Turnerstraße: kurze Seite 61 m mit eigenem Grundstück; darunter nur die Ecken
KOPF_TIEFE = 20.0       # Vorbild: SB5 (N4) – Hamburg, Karolinenviertel: Eckgrundstück etwa 19 × 16 m, Kopfgrundstück 19 m tief
# Altstadt: Kopfzone wie N4 (20 m). Geprüft und verworfen 15.11. (16:24–16:27, zweiter Prüfer 1.5, 2.5, 3.1, 3.2): 14 m hatte keine Quelle für
# Eckgrundstücke und ließ hinter dem 12–14 m tiefen Haupthaus keinen Hof (SB7). Eigenes Maß erst mit einem Altstadt-Vorbild für Kopfgrundstücke (N1).
KOPF_TIEFE_JE = {}            # Nutzungscode -> Tiefe der Kopfzone, sonst KOPF_TIEFE
BLOCKRAND = {30, 31, 32}  # Vorbild: SB5, SB7 – Blockrand (Altstadt, Gründerzeit, Hafenvorstadt); Zeilen und Gewerbe haben keine Kopfzone
STREU = 0.3             # Vorbild: SB6 (N2) – Karolinenviertel 8–17 m um rund 12 m, also etwa ± 30 %


def _naechste(fx, fy, segs):
    """Index des nächsten Straßenstücks je Punkt und dessen Richtung (Einheitsvektor)."""
    a = segs[:, :2]; d = segs[:, 2:] - a; l2 = np.maximum((d * d).sum(1), 1e-9)
    t = np.clip(((fx[:, None] - a[None, :, 0]) * d[None, :, 0] + (fy[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
    w = np.argmin(np.hypot(fx[:, None] - a[None, :, 0] - t * d[None, :, 0], fy[:, None] - a[None, :, 1] - t * d[None, :, 1]), 1)
    dv = d[w] / np.sqrt(l2[w])[:, None]
    return w, dv


def _front_winkel(fx, fy, segs):
    """Winkel (Grad, mod 180) der Straße, die jedem Frontfeld am nächsten liegt."""
    _, dv = _naechste(fx, fy, segs)
    return np.degrees(np.arctan2(dv[:, 1], dv[:, 0])) % 180


def _mittel_richtung(ang):
    # Vorbild: SB5 (N3 – Richtung der eigenen Front)
    """Mittlere Richtung (Grad, mod 180) über doppelte Winkel → Einheitsvektor."""
    m = float(np.degrees(np.arctan2(np.sin(np.radians(2 * ang)).mean(), np.cos(np.radians(2 * ang)).mean())) / 2)
    return np.array([math.cos(math.radians(m)), math.sin(math.radians(m))])


def richtung(fx, fy, segs):
    # Vorbild: SB5, SB4 (schiefe Vierecke)
    """Richtung der Hausreihen: die Richtung, in der am meisten Front auf zwei gegenüberliegenden Seiten liegt (Straßen bis 20° davon zählen mit –
    schiefe Vierecke A24). Wertung: Front beider Seiten, die kleinere Seite doppelt, damit zwei Reihen vor einer gewinnen."""
    if not len(segs) or not len(fx): return np.array([1.0, 0.0])
    ang = _front_winkel(fx, fy, segs); best = (-1, 0.0)
    for c in np.arange(0, 180, 2.0):
        par = np.abs(((ang - c) + 90) % 180 - 90) < 20
        if not par.any(): continue
        v = np.array([-math.sin(math.radians(c)), math.cos(math.radians(c))]); bb = fx * v[0] + fy * v[1]; bm = (bb.min() + bb.max()) / 2
        lo, hi = int((par & (bb < bm)).sum()), int((par & (bb >= bm)).sum()); wert = lo + hi + 2 * min(lo, hi)
        if wert > best[0]: best = (wert, c)
    c = best[1]; par = np.abs(((ang - c) + 90) % 180 - 90) < 20
    return _mittel_richtung(ang[par]) if par.any() else np.array([math.cos(math.radians(c)), math.sin(math.radians(c))])


def breiten(Lf, u_, rng):
    # Vorbild: SB6 (Breiten je Nutzung), SB5 (N2 – ungleich breit wie im Kataster)
    """Teilt eine Front der Länge Lf in Breiten: Zahl wie bisher aus dem Ziel (innerhalb min–max), dann Streuung ± STREU, immer in min–max."""
    n = max(1, round(Lf / u_['ziel'])); lo, hi = math.ceil(Lf / u_['max']), math.floor(Lf / u_['min'])
    if lo <= hi: n = min(max(n, lo), hi)
    elif Lf < u_['min']: n = 1
    else: n = max(lo, 1)
    if n == 1: return [Lf]
    f = rng.uniform(1 - STREU, 1 + STREU, n); w = Lf * f / f.sum()
    for _ in range(20):                                     # in min–max zurückholen, Rest gleichmäßig auf die übrigen verteilen
        k = np.clip(w, u_['min'], u_['max']); rest = Lf - k.sum(); frei = (k > u_['min'] + 1e-6) & (k < u_['max'] - 1e-6)
        if abs(rest) < 1e-6 or not frei.any(): w = k; break
        k[frei] += rest / frei.sum(); w = k
    return [float(x) for x in w * Lf / w.sum()]


def _schnitte(wl):
    """Schnittstellen (relativ zum Anfang) aus einer Liste von Breiten."""
    return list(np.cumsum(wl)[:-1])


def _zusammen(idx, sch, wl, coord, front, u_, M):
    # Vorbild: SB5 (Keil nur an spitzer Blockecke, sonst Trapez wie im Kataster Iphofen/Dresden), SB6 (Breite mindestens min)
    """Streifen einer Reihe, die zu klein ausfallen, gehen im selben Streifen-Raster an den Nachbarn: Front unter min (bis auf ein halbes Feld; zweiter Prüfer 15.11., Befund 1.5) (Rest am verjüngten Ende
    eines Keilblocks) oder weniger als die Hälfte der Felder eines gleich breiten Streifens (Dreieck zwischen Kopflinie und Reihe). Dabei fällt nur die
    Schnittlinie weg; die übrigen Grenzen bleiben gerade. idx: Streifen je Feld; sch: Schnittstellen; wl: Breiten; coord: Lage entlang der Reihe."""
    sch = list(sch); wl = list(wl)
    for _ in range(len(wl)):
        n = len(wl)
        if n <= 1: break
        cnt = np.bincount(idx, minlength=n).astype(float); soll = cnt.sum() * np.array(wl) / max(sum(wl), 1e-9)
        fe = np.zeros(n)
        for k in range(n):
            m = front & (idx == k)
            fe[k] = (np.ptp(coord[m]) + M) if m.any() else 0.0
        schlecht = [k for k in range(n) if fe[k] < u_['min'] - .5 * M or cnt[k] < .5 * soll[k]]
        paare = []
        for k in schlecht:                                        # Nachbar wählen; zusammen höchstens die größte Breite der Nutzung (SB6)
            for j in ([k + 1] if k == 0 else [k - 1] if k == n - 1 else sorted([k - 1, k + 1], key=lambda q: cnt[q])):
                if wl[k] + wl[j] <= u_['max'] + .5 * u_['min'] + 1e-6: paare.append((cnt[k], k, j)); break
        if not paare: break
        _, k, j = min(paare)
        lo, hi = min(k, j), max(k, j)
        del sch[lo]; wl[lo] = wl[lo] + wl[hi]; del wl[hi]
        idx = np.where(idx >= hi, idx - 1, idx)
    return idx, sch, wl


def teile(blk, X, Y, zug, segs, u_, M):
    # Vorbild: SB5, SB6
    """blk: Maske des Blocks; zug: Felder an Straße oder Platz; segs: Straßenstücke (x0, y0, x1, y1) nahe dem Block; u_: Nutzung (code, min, ziel, max).
    Gibt (Nummer je Feld im Block, Liste der Reihen und Kopfzonen mit Geometrie für die Linien) zurück. Nummern 1..n je Block."""
    jj, ii = np.nonzero(blk); px = X[jj, ii]; py = Y[jj, ii]
    rng = np.random.default_rng(int(abs(px.mean() * 7.0 + py.mean() * 13.0)) % (2 ** 32))     # fester Zufall je Block (gleicher Block → gleiche Teilung)
    front = zug[jj, ii]; u = richtung(px[front], py[front], segs); v = np.array([-u[1], u[0]])
    a = px * u[0] + py * u[1]; b = px * v[0] + py * v[1]; bm = (b.min() + b.max()) / 2; am = (a.min() + a.max()) / 2
    par = np.zeros(len(jj), bool); quer = np.zeros(len(jj), bool); dv_f = np.zeros((len(jj), 2))
    if len(segs) and front.any():
        fidx = np.nonzero(front)[0]; _, dv = _naechste(px[fidx], py[fidx], segs); dv_f[fidx] = dv
        c_ = np.abs(dv @ u); par[fidx] = c_ > math.cos(math.radians(22)); quer[fidx] = c_ < math.cos(math.radians(45))
    vorn_lo = par & (b < bm); vorn_hi = par & (b >= bm)
    def lang(m): return m.sum() > 0 and (a[m].max() - a[m].min()) > .5 * (a.max() - a.min())
    nr = np.zeros(len(jj), int); reihen = []; n0 = 0
    # --- Kopfzonen (N4) ---
    kopf = np.zeros(len(jj), bool)
    if u_.get('code') in BLOCKRAND:
        for ende in (0, 1):
            qf = quer & ((a < am) if ende == 0 else (a >= am))
            if qf.sum() < 3: continue
            # nur die eine Querstraße: Frontfelder, deren Straße bis 15° von der häufigsten Richtung an diesem Ende abweicht (eine schräge dritte Seite
            # gehört nicht dazu)
            wq = np.degrees(np.arctan2(dv_f[qf, 1], dv_f[qf, 0])) % 180
            hist = [int((np.abs(((wq - c0) + 90) % 180 - 90) < 15).sum()) for c0 in range(0, 180, 3)]; c0 = 3 * int(np.argmax(hist))
            q_idx = np.nonzero(qf)[0]; qf = np.zeros(len(jj), bool); qf[q_idx[np.abs(((wq - c0) + 90) % 180 - 90) < 15]] = True
            if qf.sum() < 3: continue
            # und davon nur das zusammenhängende Stück am Ende des Blocks (ein zweites Straßenstück gleicher Richtung weiter innen ist keine Querstraße)
            m_q = np.zeros_like(blk); m_q[jj[qf], ii[qf]] = True; lq, _ = ndi.label(m_q, structure=np.ones((3, 3)))
            q_idx = np.nonzero(qf)[0]; k_end = q_idx[np.argmin(a[q_idx]) if ende == 0 else np.argmax(a[q_idx])]
            qf = qf & (lq[jj, ii] == lq[jj[k_end], ii[k_end]])
            if qf.sum() < 3: continue
            s_e = _mittel_richtung(np.degrees(np.arctan2(dv_f[qf, 1], dv_f[qf, 0])) % 180)
            c_all = px * s_e[0] + py * s_e[1]; cmin, cmax = c_all[qf].min() - M / 2, c_all[qf].max() + M / 2
            if cmax - cmin < KOPF_AB: continue
            m_q = np.zeros_like(blk); m_q[jj[qf], ii[qf]] = True
            dq = ndi.distance_transform_edt(~m_q)[jj, ii] * M + M / 2      # Abstand zur Querstraßen-Front (Feldkante)
            KT = KOPF_TIEFE_JE.get(u_.get('code'), KOPF_TIEFE)
            zone = (dq <= KT) & ~kopf & ((a < am) if ende == 0 else (a >= am))
            if zone.sum() < 3: continue
            n_e = np.array([-s_e[1], s_e[0]])
            if ((px[zone] - px[qf].mean()) * n_e[0] + (py[zone] - py[qf].mean()) * n_e[1]).mean() < 0: n_e = -n_e     # zeigt von der Straße ins Blockinnere
            c = c_all[zone]
            mitte = (cmax - KT) - (cmin + KT)
            wl = [KT] + (breiten(mitte, u_, rng) if mitte >= u_['min'] else []) + [cmax - cmin - KT - (mitte if mitte >= u_['min'] else 0)]
            if mitte < u_['min']: wl = [(cmax - cmin) / 2, (cmax - cmin) / 2]
            sch = _schnitte(wl); idx = np.searchsorted(np.array(sch), c - cmin)
            idx, sch, wl = _zusammen(idx, sch, wl, c, front[zone], u_, M)
            n = len(wl)
            nr[zone] = n0 + 1 + idx
            reihen.append(dict(art='kopf', fseite=1, u=s_e.tolist(), v=n_e.tolist(), a0=float(cmin), schnitte=[float(cmin + x) for x in sch], breiten=wl, n=n,
                               ids=list(range(n0 + 1, n0 + n + 1)), seite=2 + ende, zwei=False, tiefe=KT))
            n0 += n; kopf |= zone
    # --- Reihen (Rest des Blocks) ---
    rest = ~kopf
    if not rest.any():
        out = np.zeros(blk.shape, int); out[jj, ii] = nr
        for r in reihen: r['zwei'] = False
        return out, reihen
    tiefe = b[rest].max() - b[rest].min() + M; zwei = lang(vorn_lo) and lang(vorn_hi) and tiefe >= 2 * max(u_['min'], 12)
    reihe = np.full(len(jj), -1)
    if zwei:
        # Mittellinie gleich weit von beiden Fronten (Abstand im Raster, im Block gemessen): auch bei schiefen Blöcken die Mitte
        m_lo = np.zeros_like(blk); m_lo[jj[vorn_lo], ii[vorn_lo]] = True; m_hi = np.zeros_like(blk); m_hi[jj[vorn_hi], ii[vorn_hi]] = True
        d_lo = ndi.distance_transform_edt(~m_lo)[jj, ii]; d_hi = ndi.distance_transform_edt(~m_hi)[jj, ii]
        reihe[rest] = (d_hi < d_lo)[rest].astype(int)
        # Rückgrenze als Gerade (SB5, F12c): Ausgleichsgerade durch die Felder, die von beiden Fronten gleich weit liegen (Abstände in der Mitte des
        # Blocks gemessen, nicht an den Enden, wo eine Front früher aufhört); die Reihe ergibt sich aus der Seite der Geraden
        gl = rest & (np.abs(d_hi - d_lo) <= 1.0) & (a > a[rest].min() + .15 * np.ptp(a[rest])) & (a < a[rest].max() - .15 * np.ptp(a[rest]))
        if gl.sum() >= 4:
            Q = np.c_[px[gl], py[gl]]; c_m = Q.mean(0); w_m, v_m = np.linalg.eigh(np.cov((Q - c_m).T)); d_m = v_m[:, 1]
            if abs(d_m @ u) > math.cos(math.radians(35)):                  # nur, wenn die Gerade etwa längs der Reihen läuft
                seite_ = ((px - c_m[0]) * -d_m[1] + (py - c_m[1]) * d_m[0]) > 0
                lo_seite = seite_[vorn_lo].mean() > .5
                reihe[rest] = (seite_ != lo_seite)[rest].astype(int)
    else:
        reihe[rest] = 0
    for r in sorted(set(reihe[rest].tolist())):
        m = reihe == r
        # N3: eigene Richtung aus der eigenen Front (nur Frontfelder der Reihe, die parallel zu u liegen); sonst die Blockrichtung
        fr = m & par & ((b < bm) if (zwei and r == 0) else (b >= bm) if zwei else np.ones(len(jj), bool))
        u_r = _mittel_richtung(np.degrees(np.arctan2(dv_f[fr, 1], dv_f[fr, 0])) % 180) if fr.sum() >= 3 else u.copy()
        if u_r @ u < 0: u_r = -u_r
        v_r = np.array([-u_r[1], u_r[0]])
        ar = px[m] * u_r[0] + py[m] * u_r[1]
        # Länge der FRONT dieser Reihe (zweiter Prüfer 15.11., Befund 2.2: nicht die Ausdehnung aller Felder – sonst werden Ecken an Trapezen zu
        # schmal oder zu breit); Felder vor oder hinter der Front gehören zum ersten bzw. letzten Grundstück
        fa = px[fr] * u_r[0] + py[fr] * u_r[1] if fr.sum() >= 2 else ar
        amin, amax = fa.min() - M / 2, fa.max() + M / 2; Lf = amax - amin
        wl = breiten(Lf, u_, rng); sch = _schnitte(wl)
        idx = np.searchsorted(np.array(sch), ar - amin)
        idx, sch, wl = _zusammen(idx, sch, wl, ar, front[m], u_, M); n = len(wl)
        nr[m] = n0 + 1 + idx
        fseite = 1 if (fr.sum() == 0 or (px[fr] * v_r[0] + py[fr] * v_r[1]).mean() <= (px[m] * v_r[0] + py[m] * v_r[1]).mean()) else -1
        reihen.append(dict(art='reihe', fseite=fseite, u=u_r.tolist(), v=v_r.tolist(), a0=float(amin), schnitte=[float(amin + x) for x in sch], breiten=wl,
                           br=float(Lf / n), n=n, ids=list(range(n0 + 1, n0 + n + 1)), seite=r, zwei=zwei))
        n0 += n
    for r in reihen: r['zwei'] = zwei
    out = np.zeros(blk.shape, int); out[jj, ii] = nr
    return out, reihen


def _ecken(px, py, M):
    """Ecken (Winkel, Punkt) der konvexen Hülle der Feldecken, fast gerade Ecken (über 160°) und Kanten unter 4,5 m zusammengefasst."""
    from scipy.spatial import ConvexHull
    ex = np.concatenate([px - M / 2, px + M / 2, px - M / 2, px + M / 2]); ey = np.concatenate([py - M / 2, py - M / 2, py + M / 2, py + M / 2])
    try: hp = np.c_[ex, ey][ConvexHull(np.c_[ex, ey]).vertices]
    except Exception: return []
    pts = [np.array(q, float) for q in hp]; ch = True
    def wink(a, b, c):
        u1, u2 = a - b, c - b; return math.degrees(math.acos(np.clip(u1 @ u2 / max(np.linalg.norm(u1) * np.linalg.norm(u2), 1e-9), -1, 1)))
    while ch and len(pts) > 3:
        ch = False
        for k in range(len(pts)):
            if wink(pts[k - 1], pts[k], pts[(k + 1) % len(pts)]) > 160: pts.pop(k); ch = True; break
        if ch: continue
        kl = [np.linalg.norm(pts[(k + 1) % len(pts)] - pts[k]) for k in range(len(pts))]; k = int(np.argmin(kl))
        if kl[k] < 4.5 and len(pts) > 3: pts[k] = (pts[k] + pts[(k + 1) % len(pts)]) / 2; pts.pop((k + 1) % len(pts)); ch = True
    return [(wink(pts[k - 1], pts[k], pts[(k + 1) % len(pts)]), pts[k]) for k in range(len(pts))]


def keile_weg(nr, blk, X, Y, M):
    # Vorbild: SB5 (keine Dreiecke, Keile nur an spitzer Blockecke – Kataster Dresden; sonst Trapez wie Iphofen)
    """Dreiecke und Grundstücke mit einer Ecke unter 30° gehen an den Nachbarn mit der längsten gemeinsamen Grenze im selben Block – außer an einer
    spitzen Ecke des Blocks selbst (Blockecke unter Winkel + 15° in 9 m Nähe). Entstehen dort, wo eine Kopflinie schräg auf eine Reihe trifft oder
    ein Block sich zu einem Keil verjüngt. Gibt die neue Nummer je Feld zurück (Linien zwischen zusammengelegten Grundstücken fallen in
    flaechen.grenzen weg)."""
    jj, ii = np.nonzero(blk); be = _ecken(X[jj, ii], Y[jj, ii], M)
    sl = (slice(max(jj.min() - 1, 0), jj.max() + 2), slice(max(ii.min() - 1, 0), ii.max() + 2))   # nur im Rechteck um den Block rechnen
    nr_g = nr; nr = nr_g[sl].copy(); blk = blk[sl]; X = X[sl]; Y = Y[sl]
    for _ in range(int(nr.max()) + 1):
        weg = None
        for q in range(1, int(nr.max()) + 1):
            m = nr == q
            if not m.any(): continue
            qj, qi = np.nonzero(m); ek = _ecken(X[qj, qi], Y[qj, qi], M)
            spitz = [b for w, b in ek if w < 30] + ([b for w, b in ek if w < 60] if len(ek) == 3 else [])
            if not spitz: continue
            if all(any(np.linalg.norm(b - bb) < 9 and bw < w + 15 for bw, bb in be) for w, b in ek if (w < 30 or (len(ek) == 3 and w < 60))): continue
            weg = q; break
        if weg is None: break
        m = nr == weg; rand = ndi.binary_dilation(m) & ~m & blk; ids, cnt = np.unique(nr[rand], return_counts=True)
        kand = [(c, i) for i, c in zip(ids, cnt) if i > 0 and i != weg]
        if not kand: break
        nr[m] = max(kand)[1]
    out = nr_g.copy(); out[sl] = nr
    return out


def _gerade(pts):
    """Ausgleichsgerade durch Punkte: (Mittelpunkt, Richtung, Ausdehnung min, max entlang der Richtung)."""
    c = pts.mean(0); w, vv = np.linalg.eigh(np.cov((pts - c).T)); d = vv[:, 1]; t = (pts - c) @ d
    return c, d, t.min(), t.max()


def _knick(Q, M):
    """Grenze zweier Teile mit Knick (L-Form) als höchstens zwei Geraden, die sich im Knick treffen. Punkte der Reihe nach (nächster Nachbar
    ab einem Ende), Teilung an der Stelle, an der beide Ausgleichsgeraden am wenigsten abweichen; jede höchstens 2 m (Treppe des Rasters).
    Gibt [] zurück, wenn das nicht geht (dann bleibt die eine Gerade). Ersetzt die Kette mit Treppen (zweiter Prüfer 1.1–1.2, 15.11.)."""
    Q = np.unique(np.round(Q, 3), axis=0)
    if len(Q) < 8: return []
    c = Q.mean(0); w, vv = np.linalg.eigh(np.cov((Q - c).T))
    rest = list(range(len(Q))); k = int(np.argmin((Q - c) @ vv[:, 1])); folge = [k]; rest.remove(k)
    while rest:
        R = np.array(rest); dd = np.hypot(*(Q[R] - Q[k]).T); j = int(np.argmin(dd))
        if dd[j] > 2.5 * M: return []                                      # zwei getrennte Stücke: nicht als Knick zeichnen
        k = int(R[j]); rest.remove(k); folge.append(k)
    P_ = Q[folge]; best = None
    for i in range(4, len(P_) - 3):
        A, B = P_[:i], P_[i:]; fa = _gerade(A); fb = _gerade(B)
        ea = np.abs((A - fa[0]) @ np.array([-fa[1][1], fa[1][0]])).max(); eb = np.abs((B - fb[0]) @ np.array([-fb[1][1], fb[1][0]])).max()
        if best is None or max(ea, eb) < best[0]: best = (max(ea, eb), fa, fb, A, B)
    if best is None or best[0] > 2.0: return []
    _, (ca, da, *_), (cb, db, *_), A, B = best
    if abs(float(da @ db)) > math.cos(math.radians(5)): return []            # kein Knick (unter 5°)
    s_ = _schnitt(ca, da, cb, db)
    if s_ is None: return []
    X_ = ca + s_ * da
    a0 = ca + float((A[0] - ca) @ da) * da; b1 = cb + float((B[-1] - cb) @ db) * db
    if min(np.linalg.norm(X_ - A[-1]), np.linalg.norm(X_ - B[0])) > 6: return []
    return [[float(a0[0]), float(a0[1]), float(X_[0]), float(X_[1])], [float(X_[0]), float(X_[1]), float(b1[0]), float(b1[1])]]


def _schnitt(p, d, c, e):
    """Schnittpunkt der Geraden p + s·d mit c + t·e; gibt s zurück (None bei parallel)."""
    A = np.array([[d[0], -e[0]], [d[1], -e[1]]])
    if abs(np.linalg.det(A)) < 1e-9: return None
    s, _ = np.linalg.solve(A, c - p); return float(s)


def linien(nr, reihen, X, Y, M):
    # Vorbild: SB12, SB5
    """Linien aus der Regel (nicht aus den Feldern), Fassung 2 (Meldung 15.11., 15:43 „Unfeinheiten“, zweiter Prüfer 1.1 und 2.6):
    - Rückgrenzen je Paar von Teilen (Reihe/Reihe, Kopfzone/Reihe) als eigene Gerade über genau die gemeinsame Grenze – nicht eine Gerade über den
      ganzen Block, die bei schiefen Blöcken durch Grundstücke liefe;
    - Seitengrenzen an den Schnittstellen jeder Reihe und Kopfzone, rechtwinklig zu ihrer eigenen Front, von der Front bis zur ersten Rückgrenze
      dieses Teils (Mittellinie oder Kopflinie), sonst bis zum Ende der Felder.
    Die Felder bestimmen nur, wie weit eine Linie reicht. Segmente (x0, y0, x1, y1) in Metern."""
    jj, ii = np.nonzero(nr); px = X[jj, ii]; py = Y[jj, ii]; out = []
    if not reihen: return out
    P = np.c_[px, py]; rid = np.full(len(jj), -1)
    for k, r in enumerate(reihen): rid[np.isin(nr[jj, ii], r['ids'])] = k
    G = np.zeros(nr.shape, int); G[jj, ii] = rid + 1
    def grenzpunkte(k1, k2):
        """Mittelpunkte der Feldkanten zwischen Teil k1 und Teil k2."""
        pts = []
        for dj, di in ((0, 1), (1, 0)):
            A = G[:G.shape[0] - dj, :G.shape[1] - di]; B_ = G[dj:, di:]
            m = ((A == k1 + 1) & (B_ == k2 + 1)) | ((B_ == k1 + 1) & (A == k2 + 1))
            y_, x_ = np.nonzero(m)
            pts.append(np.c_[(X[y_, x_] + X[y_ + dj, x_ + di]) / 2, (Y[y_, x_] + Y[y_ + dj, x_ + di]) / 2])
        return np.vstack(pts) if pts else np.zeros((0, 2))
    rueck = {}                                                             # (k1, k2) -> (Mittelpunkt, Richtung, t0, t1)
    for k1 in range(len(reihen)):
        for k2 in range(k1 + 1, len(reihen)):
            if reihen[k1]['art'] == 'kopf' and reihen[k2]['art'] == 'kopf': continue
            Q = grenzpunkte(k1, k2)
            if len(Q) < 3: continue
            c, d, t0, t1 = _gerade(Q); rueck[(k1, k2)] = (c, d, t0 - M / 2, t1 + M / 2)
            n_ = np.array([-d[1], d[0]])
            if np.abs((Q - c) @ n_).max() <= 2.0:
                q0 = c + (t0 - M / 2) * d; q1 = c + (t1 + M / 2) * d; out.append([*q0, *q1]); continue
            # Grenze zweier Teile mit Knick (L-Form, etwa Kopfzone neben zwei Reihen): Gerade durch alle Punkte läge bis 9 m daneben und fiel
            # später als „zusammengelegt“ weg (offene Enden, gefunden 15.11. zwischen 16:04 und 16:18 bei (529, 1516)). Stattdessen zwei Geraden
            # mit einem Knick; geht das nicht, bleibt die eine Gerade.
            zwei = _knick(Q, M)
            if zwei: out += zwei
            else: q0 = c + (t0 - M / 2) * d; q1 = c + (t1 + M / 2) * d; out.append([*q0, *q1])
    for k, r in enumerate(reihen):
        m = rid == k
        if not m.any(): continue
        u = np.array(r['u']); v = np.array(r['v']) * r.get('fseite', 1); a = P[m] @ u; b = P[m] @ v
        eigene = [g for kk_, g in rueck.items() if k in kk_]
        for ak in r['schnitte']:
            nah = np.abs(a - ak) < M
            if not nah.any(): continue
            bb = b[nah]; b0, b1 = bb.min() - M / 2, bb.max() + M / 2
            p = ak * u + b0 * v; ende = b1 - b0                               # von der Front (kleines b) ins Innere
            for c, d, t0, t1 in eigene:                                      # bis zur ersten eigenen Rückgrenze, die die Linie wirklich trifft
                s_ = _schnitt(p, v, c, d)
                if s_ is None or not (M < s_ < ende + M): continue
                t_ = float((p + s_ * v - c) @ d)
                if t0 - M <= t_ <= t1 + M: ende = min(ende, s_)
            out.append([*p, *(p + ende * v)])
    return _anschluss(out, nr > 0, X, Y, M)


def _anschluss(seg, im_block, X, Y, M):
    # Vorbild: SB12 (Linien aus der Regel), SB5; Frage 15.11., 16:00 („Lücken zwischen den Linien“ – Häuser in Lieferung B bauen auf diesen Grenzen)
    """Jedes Ende einer Linie, das nicht am Rand des Blocks liegt, wird auf die nächste andere Linie gelegt (Schnittpunkt der Verlängerung,
    höchstens 6 m Verschiebung) oder bis zum Rand des Blocks verlängert (höchstens 8 m). So treffen sich Seitengrenze und Rückgrenze genau in
    einem Punkt, ohne Lücke und ohne Überstand."""
    H_, W_ = im_block.shape
    def rand_abstand(q):
        # Abstand zum Rand des Blocks: zum nächsten Feld außerhalb, gemessen bis zur Feldkante (nicht zur Feldmitte – sonst endet eine Linie
        # 1,5 m vor der Straße und gilt trotzdem als angeschlossen, gefunden 15.11. zwischen 16:04 und 16:18 bei (1828, 1791))
        j0, i0 = int(q[1] // M), int(q[0] // M); best = 9.0
        for dj in (-2, -1, 0, 1, 2):
            for di in (-2, -1, 0, 1, 2):
                jq, iq = j0 + dj, i0 + di
                if not (0 <= jq < H_ and 0 <= iq < W_) or not im_block[jq, iq]:
                    dx = max(iq * M - q[0], 0.0, q[0] - (iq + 1) * M); dy = max(jq * M - q[1], 0.0, q[1] - (jq + 1) * M)
                    best = min(best, math.hypot(dx, dy))
        return best
    S = [np.array(g, float) for g in seg]
    for _ in range(2):
        for k, g in enumerate(S):
            a, b = g[:2], g[2:]; L = np.linalg.norm(b - a)
            if L < 1: continue
            d = (b - a) / L
            for ende in (0, 1):
                e = a if ende == 0 else b; aussen = -d if ende == 0 else d       # Richtung, in der die Linie über dieses Ende hinaus weiterläuft
                if rand_abstand(e) <= .25: continue
                best = None
                for kk, h in enumerate(S):
                    if kk == k: continue
                    c, f = h[:2], h[2:]; Lh = np.linalg.norm(f - c)
                    if Lh < 1: continue
                    dh = (f - c) / Lh; sx = _schnitt(e, aussen, c, dh)
                    if sx is None or abs(sx) > 6: continue
                    q = e + sx * aussen; th = float((q - c) @ dh)
                    if -.3 <= th <= Lh + .3 and (best is None or abs(sx) < abs(best[0])): best = (sx, q)
                for st in np.arange(.25, 8.01, .25):                               # bis zur Kante des Blocks verlängern
                    q = e + st * aussen
                    if rand_abstand(q) <= .25:
                        if best is None or st < abs(best[0]): best = (st, q)
                        break
                if best is None:                                                  # sonst auf den nächsten Punkt einer anderen Linie (bis 3,5 m),
                    for kk, h in enumerate(S):                                    # etwa an einem Knick (gefunden 15.11. zwischen 16:04 und 16:18: Lücken 1–3 m an Knicken)
                        if kk == k: continue
                        c, f = h[:2], h[2:]; Dh = f - c; tq = float(np.clip((e - c) @ Dh / max(Dh @ Dh, 1e-9), 0, 1)); q = c + tq * Dh
                        dq = float(np.linalg.norm(q - e))
                        if dq <= 3.5 and (best is None or dq < best[0]): best = (dq, q)
                if best is not None:
                    if ende == 0: S[k][:2] = best[1]
                    else: S[k][2:] = best[1]
    return [list(map(float, g)) for g in S]
