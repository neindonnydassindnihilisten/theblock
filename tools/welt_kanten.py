# THE BLOCK – Bruchkanten im Boden (Bauzettel „Ufer und Kanten“, 14.11.2026, Okay 00:18).
# Der Boden ist ein Höhenraster mit einem Punkt je Feldmitte (3 m). Zwischen zwei Punkten liegt sonst immer eine Schräge.
# An einer Bruchkante springt der Boden an der Feldgrenze senkrecht: Jedes Feld bleibt bis zur Grenze auf seiner eigenen Höhe, die Seitenfläche
# zeichnet der Motor als Mauerfläche. Gespeichert als Bits je Feld: 1 = Kante zur östlichen Nachbarin (i+1), 2 = Kante zur südlichen (j+1).
# Diese Datei rechnet die Höhe genau wie der Motor (hoehe() in tools/welt_motor.html) – für welt_bau.py und welt_lesen.py dieselbe Rechnung.
#
# Höhe an (x, z):
#   Zelle ohne Bruchkante (zwischen vier Feldmitten): zwei Dreiecke wie bisher (Diagonale von links oben nach rechts unten).
#   Zelle mit Bruchkante: jedes der vier Felder hat darin ein Viertel; im Viertel liegen Feldmitte C, Kantenmitten Ex, Ez und die Ecke K.
#     Ex = C, wenn zur Nachbarin in x eine Bruchkante liegt, sonst Mittel aus C und Nachbarin (ebenso Ez).
#     K  = Mittel der Felder an der Ecke, die ohne Bruchkante mit dem eigenen Feld verbunden sind.
#     Zwei Dreiecke je Viertel, Diagonale von C nach K.
import numpy as np

def zellen(BB):
    """Zelle (ci, cj) zwischen den Feldmitten ci..ci+1, cj..cj+1 enthält eine Bruchkante – Feld der Größe (GH-1, GW-1)."""
    E = (BB & 1) > 0; S = (BB & 2) > 0
    return E[:-1, :-1] | E[1:, :-1] | S[:-1, :-1] | S[:-1, 1:]

def hoehe(GZ, BB, GS, x, z, CB=None):
    x = np.atleast_1d(np.asarray(x, np.float64)); z = np.atleast_1d(np.asarray(z, np.float64)); GH, GW = GZ.shape
    u = np.clip((x - GS / 2) / GS, 0, GW - 1.000001); v = np.clip((z - GS / 2) / GS, 0, GH - 1.000001)
    i = u.astype(int); j = v.astype(int); a = u - i; b = v - j
    h00, h10, h01, h11 = GZ[j, i], GZ[j, i + 1], GZ[j + 1, i], GZ[j + 1, i + 1]
    h = np.where(a >= b, h00 + a * (h10 - h00) + b * (h11 - h10), h00 + b * (h01 - h00) + a * (h11 - h01))
    if BB is None: return h
    if CB is None: CB = zellen(BB)
    # nur Punkte innerhalb des Rasters der Feldmitten (am Rand bleibt es wie bisher)
    innen = ((x - GS / 2) / GS > 0) & ((z - GS / 2) / GS > 0) & ((x - GS / 2) / GS < GW - 1) & ((z - GS / 2) / GS < GH - 1)
    k = np.nonzero(innen)[0]
    if not len(k): return h
    ci, cj = i[k], j[k]; m = CB[cj, ci]; k = k[m]
    if not len(k): return h
    xs, zs = x[k], z[k]
    fi = np.clip(np.floor(xs / GS).astype(int), 0, GW - 1); fj = np.clip(np.floor(zs / GS).astype(int), 0, GH - 1)
    s = xs / GS - fi; t = zs / GS - fj
    qx = np.where(s >= .5, 1, -1); qz = np.where(t >= .5, 1, -1)
    ci = np.minimum(fi, fi + qx); cj = np.minimum(fj, fj + qz)
    ni = np.clip(fi + qx, 0, GW - 1); nj = np.clip(fj + qz, 0, GH - 1)
    E = (BB & 1) > 0; S = (BB & 2) > 0
    bx = E[fj, ci]; bz = S[cj, fi]; bdx = E[nj, ci]; bdz = S[cj, ni]
    hc = GZ[fj, fi]; hx = GZ[fj, ni]; hz = GZ[nj, fi]; hd = GZ[nj, ni]
    Ex = np.where(bx, hc, (hc + hx) / 2); Ez = np.where(bz, hc, (hc + hz) / 2)
    ix = ~bx; iz = ~bz; idg = (~bx & ~bdz) | (~bz & ~bdx)
    K = (hc + ix * hx + iz * hz + idg * hd) / (1 + ix.astype(np.float64) + iz + idg)
    sp = np.abs(s - .5) * 2; tp = np.abs(t - .5) * 2
    h[k] = np.where(sp >= tp, hc + sp * (Ex - hc) + tp * (K - Ex), hc + tp * (Ez - hc) + sp * (K - Ez))
    return h

def viertel(GZ, BB, fi, fj, qx, qz):
    """Höhen (C, Ex, Ez, K) des Viertels von Feld (fi, fj) zur Ecke in Richtung (qx, qz) – wie oben, für ein Feld."""
    GH, GW = GZ.shape; ci = min(fi, fi + qx); cj = min(fj, fj + qz); ni = min(max(fi + qx, 0), GW - 1); nj = min(max(fj + qz, 0), GH - 1)
    E = lambda a, b: bool(BB[b, a] & 1); S = lambda a, b: bool(BB[b, a] & 2)
    bx, bz, bdx, bdz = E(ci, fj), S(fi, cj), E(ci, nj), S(ni, cj)
    hc, hx, hz, hd = float(GZ[fj, fi]), float(GZ[fj, ni]), float(GZ[nj, fi]), float(GZ[nj, ni])
    Ex = hc if bx else (hc + hx) / 2; Ez = hc if bz else (hc + hz) / 2
    g = [hc] + ([hx] if not bx else []) + ([hz] if not bz else []) + ([hd] if ((not bx and not bdz) or (not bz and not bdx)) else [])
    return hc, Ex, Ez, sum(g) / len(g)
