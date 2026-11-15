#!/usr/bin/env python3
# THE BLOCK – Karte 3: Teilung eines Blocks in Grundstücke nach echtem Vorbild (Entwurf 15.11.2026, nach F45). Ersetzt nach dem Okay die Regel „jedes Feld zur
# Vorbild: SB5 (Teilung), SB6 (Breiten), SB12 (Linien) – docs/plan/stadtbau-regeln.md
# nächsten Straße“ in flaechen.py. Vorbild (Bauzettel 4+5, Abschnitt „Teilung nach Vorbild“):
#   kartenregeln A23 (Blockrand: beide Straßenseiten tragen eine Hausreihe, dazwischen der Hof), A4 (Blöcke länglich, etwa 60 × 125 m), A24 (schiefe Vierecke);
#   Greifswald, Denkmalbereich: „längsrechteckige Parzellen, zumeist in Hausbreite“, „von der Straße in das Blockinnere reichend“;
#   Magdeburg, Gründerzeit: Grundstück 18 m breit, 45 m tief; Wien, Gründerzeitblock 120 × 60 m mit 16 Parzellen zu etwa 600 m².
# Regel:
#   1. Richtung des Blocks = Richtung seiner längsten Straßenfront (u). Die beiden Seiten quer dazu (v < 0, v > 0) sind die Hausreihen.
#   2. Liegen beide langen Seiten an einer Straße und ist der Block tief genug (2 × Mindesttiefe), wird er auf der Mittellinie zwischen den beiden Fronten
#      geteilt (Rückgrenze, gleich weit von beiden Fronten). Sonst ist er eine einzige Reihe, die von ihrer Straße bis zur hinteren Grenze reicht.
#   3. Jede Reihe wird in gleich breite Streifen quer zu u geteilt (Ziel, innerhalb min–max). Seitengrenzen stehen rechtwinklig zur Front (gerade).
#   4. Die äußeren Streifen sind die Eckgrundstücke; sie liegen an zwei Straßen.
# Keine Diagonalen, keine Dreiecke außer dort, wo der Block selbst schief ist (dann Trapeze wie im echten Kataster).
import math
import numpy as np
from scipy import ndimage as ndi


def _front_winkel(fx, fy, segs):
    """Winkel (Grad, mod 180) der Straße, die jedem Frontfeld am nächsten liegt."""
    a = segs[:, :2]; d = segs[:, 2:] - a; l2 = np.maximum((d * d).sum(1), 1e-9)
    t = np.clip(((fx[:, None] - a[None, :, 0]) * d[None, :, 0] + (fy[:, None] - a[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
    w = np.argmin(np.hypot(fx[:, None] - a[None, :, 0] - t * d[None, :, 0], fy[:, None] - a[None, :, 1] - t * d[None, :, 1]), 1)
    return np.degrees(np.arctan2(d[w, 1], d[w, 0])) % 180


def richtung(fx, fy, segs):
    # Vorbild: SB5, SB4 (schiefe Vierecke)
    """Richtung der Hausreihen: die Richtung, in der am meisten Front auf zwei gegenüberliegenden Seiten liegt (Straßen bis 20° davon zählen mit –
    schiefe Vierecke A24: zwei leicht schräge lange Seiten sind zusammen die Hauptfront, nicht die kurze gerade Seite). Wertung: Front beider Seiten,
    die kleinere Seite doppelt, damit zwei Reihen vor einer gewinnen."""
    if not len(segs) or not len(fx): return np.array([1.0, 0.0])
    ang = _front_winkel(fx, fy, segs); best = (-1, 0.0)
    for c in np.arange(0, 180, 2.0):
        par = np.abs(((ang - c) + 90) % 180 - 90) < 20
        if not par.any(): continue
        v = np.array([-math.sin(math.radians(c)), math.cos(math.radians(c))]); bb = fx * v[0] + fy * v[1]; bm = (bb.min() + bb.max()) / 2
        lo, hi = int((par & (bb < bm)).sum()), int((par & (bb >= bm)).sum()); wert = lo + hi + 2 * min(lo, hi)
        if wert > best[0]: best = (wert, c)
    c = best[1]; par = np.abs(((ang - c) + 90) % 180 - 90) < 20
    m = float(np.degrees(np.arctan2(np.sin(np.radians(2 * ang[par])).mean(), np.cos(np.radians(2 * ang[par])).mean())) / 2) if par.any() else c
    return np.array([math.cos(math.radians(m)), math.sin(math.radians(m))])


def teile(blk, X, Y, zug, segs, u_, M):
    # Vorbild: SB5, SB6
    """blk: Maske des Blocks; zug: Felder an Straße oder Platz; segs: Straßenstücke (x0, y0, x1, y1) nahe dem Block; u_: Nutzung (min, ziel, max).
    Gibt (Nummer je Feld im Block, Liste der Reihen mit Geometrie für die Linien) zurück. Nummern 1..n je Block."""
    jj, ii = np.nonzero(blk); px = X[jj, ii]; py = Y[jj, ii]
    front0 = zug[jj, ii]; u = richtung(px[front0], py[front0], segs); v = np.array([-u[1], u[0]])
    a = px * u[0] + py * u[1]; b = px * v[0] + py * v[1]; bm = (b.min() + b.max()) / 2
    front = zug[jj, ii]
    # Frontfelder der langen Seiten: Feld liegt an einer Straße, die etwa parallel zu u läuft (bis 25°); Querstraßen zählen nicht zur Hausreihe
    par = np.zeros(len(jj), bool)
    if len(segs) and front.any():
        fx, fy = px[front], py[front]; a0 = segs[:, :2]; d = segs[:, 2:] - a0; l2 = np.maximum((d * d).sum(1), 1e-9)
        t = np.clip(((fx[:, None] - a0[None, :, 0]) * d[None, :, 0] + (fy[:, None] - a0[None, :, 1]) * d[None, :, 1]) / l2[None, :], 0, 1)
        w = np.argmin(np.hypot(fx[:, None] - a0[None, :, 0] - t * d[None, :, 0], fy[:, None] - a0[None, :, 1] - t * d[None, :, 1]), 1)
        par[np.nonzero(front)[0]] = np.abs(d[w] @ u) / np.sqrt(l2[w]) > math.cos(math.radians(22))
    vorn_lo = par & (b < bm); vorn_hi = par & (b >= bm)
    # Front auf einer langen Seite = Frontfelder, deren Straße etwa parallel zu u läuft: Anteil der Länge in a-Richtung
    def lang(m): return m.sum() > 0 and (a[m].max() - a[m].min()) > .5 * (a.max() - a.min())
    tiefe = b.max() - b.min() + M; zwei = lang(vorn_lo) and lang(vorn_hi) and tiefe >= 2 * max(u_['min'], 12)
    reihe = np.zeros(len(jj), int)
    if zwei:
        # Mittellinie gleich weit von beiden Fronten (Abstand im Raster, im Block gemessen): auch bei schiefen Blöcken die Mitte
        m_lo = np.zeros_like(blk); m_lo[jj[vorn_lo], ii[vorn_lo]] = True; m_hi = np.zeros_like(blk); m_hi[jj[vorn_hi], ii[vorn_hi]] = True
        d_lo = ndi.distance_transform_edt(~m_lo)[jj, ii]; d_hi = ndi.distance_transform_edt(~m_hi)[jj, ii]
        reihe = (d_hi < d_lo).astype(int)
    else:
        if not lang(vorn_lo) and lang(vorn_hi): pass
    nr = np.zeros(len(jj), int); reihen = []; n0 = 0
    for r in sorted(set(reihe.tolist())):
        m = reihe == r; ar = a[m]; amin, amax = ar.min(), ar.max(); Lf = amax - amin + M
        n = max(1, round(Lf / u_['ziel'])); lo, hi = math.ceil(Lf / u_['max']), math.floor(Lf / u_['min'])
        if lo <= hi: n = min(max(n, lo), hi)
        elif Lf < u_['min']: n = 1
        else: n = max(lo, 1)
        br = Lf / n; idx = np.minimum(((ar - amin + M / 2) / br).astype(int), n - 1)
        nr[m] = n0 + 1 + idx
        reihen.append(dict(u=u.tolist(), v=v.tolist(), a0=float(amin - M / 2), br=float(br), n=n, ids=list(range(n0 + 1, n0 + n + 1)), seite=r, zwei=zwei))
        n0 += n
    out = np.zeros(blk.shape, int); out[jj, ii] = nr
    return out, reihen


def linien(nr, reihen, X, Y, M):
    # Vorbild: SB12, SB5
    """Linien aus der Regel (nicht aus den Feldern): je Reihe die Seitengrenzen an den Teilungsstellen – gerade, rechtwinklig zur Front, von der Front bis
    zur Rückgrenze –, und die Rückgrenze als Gerade (Ausgleich durch die Grenzpunkte zwischen den beiden Reihen). Segmente (x0, y0, x1, y1) in Metern."""
    jj, ii = np.nonzero(nr); px = X[jj, ii]; py = Y[jj, ii]; out = []
    if not reihen: return out
    u = np.array(reihen[0]['u']); v = np.array(reihen[0]['v']); a = px * u[0] + py * u[1]; b = px * v[0] + py * v[1]
    rid = np.zeros(len(jj), int)
    for k, r in enumerate(reihen): rid[np.isin(nr[jj, ii], r['ids'])] = k
    mitte = None
    if len(reihen) == 2:
        pts = []
        for ab in np.arange(a.min(), a.max() + 1, M):
            m0 = (np.abs(a - ab) < M) & (rid == 0); m1 = (np.abs(a - ab) < M) & (rid == 1)
            if m0.any() and m1.any():
                lo, hi = (b[m0].max(), b[m1].min()) if b[m0].mean() < b[m1].mean() else (b[m1].max(), b[m0].min())
                pts.append((ab, (lo + hi) / 2))
        if len(pts) >= 2:
            P_ = np.array(pts); c1, c0 = np.polyfit(P_[:, 0], P_[:, 1], 1); mitte = (c0, c1)
            a_lo, a_hi = P_[:, 0].min() - M / 2, P_[:, 0].max() + M / 2
            q0 = a_lo * u + (c0 + c1 * a_lo) * v; q1 = a_hi * u + (c0 + c1 * a_hi) * v; out.append([*q0, *q1])
    for k, r in enumerate(reihen):
        m = rid == k
        if not m.any(): continue
        vorn_unten = b[m].mean() < (b.min() + b.max()) / 2 if len(reihen) == 2 else None
        for q in range(1, r['n']):
            ak = r['a0'] + q * r['br']; nah = m & (np.abs(a - ak) < M)
            if not nah.any(): continue
            bb = b[nah]; b0, b1 = bb.min() - M / 2, bb.max() + M / 2
            if mitte is not None:
                bmid = mitte[0] + mitte[1] * ak
                if vorn_unten: b1 = bmid
                else: b0 = bmid
            p0 = ak * u + b0 * v; p1 = ak * u + b1 * v; out.append([*p0, *p1])
    return out
