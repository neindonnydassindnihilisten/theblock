# THE BLOCK – Ebenen der Grundstücke (Bauzettel B, Lieferung B1; Okay 14.11.2026, 03:12 „Einverstanden, los gehts“).
# Entscheidung 03:12 nach der Messung B0: Grundstücke liegen auf Ebenen im Abstand von 3 m, Straßen steigen gleichmäßig.
# Der Kartengenerator (tools/stadtgen.py) ruft rechne() und schreibt das Ergebnis als Feld „ebenen“ in die Kartendatei:
#   basis, stufe          Höhe der untersten Ebene und Abstand (Meter): Ebene k liegt auf basis + stufe · (k − 1)
#   min_hof_m2            nur Höfe ab dieser Größe bekommen Ebenen (kleine Restflächen folgen weiter der Straße)
#   rle                   je Feld die Nummer der Ebene (0 = keine), lauflängencodiert wie „t“
#   zahlen                Flächen und Stücke (für Prüfer und Bericht)
# Was eine Ebene bekommt: jedes Hof-Feld (Art 8) eines Hofs ab min_hof_m2. Die Ebene eines Feldes ist die nächste Ebene zum geglätteten Gelände;
# kleine Splitter (unter SPLITTER Feldern) gehen in die Nachbar-Ebene desselben Hofs auf, damit Terrassen entstehen und keine Flicken.
# Wie die Stufen gebaut werden (Hofkante, Stützmauer, Hoframpe), entscheidet die Welt aus diesen Daten (tools/welt_gelaende.py, tools/welt_bau.py).
import numpy as np
from scipy import ndimage as ndi

BASIS = 2.0; STUFE = 3.0; MIN_HOF_M2 = 500; SPLITTER = 20; GLATT = 2.5; STEIL = 0.20; TIEF = 0.5


def rle(a):
    out = []; f = a.ravel()
    w = np.flatnonzero(np.diff(f)) + 1; s = np.r_[0, w]; e = np.r_[w, len(f)]
    for i, j in zip(s, e): out += [int(f[i]), int(j - i)]
    return out


def entpacke(E, W, H):
    a = np.zeros(W * H, np.uint8); i = 0; r = E['rle']
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(H, W)


def rechne(t, roh, feld_m=3.0):
    """t: Feldarten (H × W), roh: Gelände je Feld in Metern. Liefert das Feld „ebenen“ der Kartendatei."""
    t = np.asarray(t); H, W = t.shape; roh = np.asarray(roh, np.float64)[:H, :W]
    hof = t == 8; lab, n = ndi.label(hof); gr = ndi.sum(hof, lab, np.arange(1, n + 1)) * feld_m * feld_m
    gross = np.isin(lab, np.flatnonzero(gr >= MIN_HOF_M2) + 1)
    g = ndi.gaussian_filter(roh, GLATT); k = np.clip(np.rint((g - BASIS) / STUFE), 0, 250).astype(np.int32) + 1
    gy, gx = np.gradient(g); steil = np.hypot(gx, gy) / feld_m > STEIL                   # Talhänge und Hangkante bleiben Hang (Entscheidung 03:12): dort wären Ebenen nur Splitter
    idx = np.where(gross & ~steil & (g >= BASIS - TIEF), k, 0).astype(np.int32)           # am Kai unter der untersten Ebene bleibt der Boden, wie er ist (Anleger auf 0 bis 1 m)
    for runde in range(6):                                              # Splitter in die Nachbar-Ebene desselben Hofs
        geaendert = 0
        for e in np.unique(idx[idx > 0]):
            st, ns = ndi.label(idx == e)
            if not ns: continue
            fl = ndi.sum(idx == e, st, np.arange(1, ns + 1))
            for s in np.flatnonzero(fl < SPLITTER) + 1:
                m = st == s; rand = ndi.binary_dilation(m) & ~m & (idx > 0) & (lab == lab[m][0])
                if not rand.any(): continue                             # ganzer Hof kleiner als ein Splitter gibt es nicht (min_hof_m2); allein stehendes Stück bleibt
                w, c = np.unique(idx[rand], return_counts=True); nah = np.abs(w - e) <= 1          # nur in eine Ebene direkt darüber oder darunter – sonst entstünde eine Wand über zwei Stufen
                idx[m] = w[nah][np.argmax(c[nah])] if nah.any() else 0; geaendert += 1
        if not geaendert: break
    for runde in range(8):                                              # keine Wand über zwei Stufen: wo Ebenen mit mehr als einer Stufe Abstand aneinanderstoßen, wird der Streifen Hang
        weg = np.zeros(idx.shape, bool)
        for sa, sb in ((np.s_[:, :-1], np.s_[:, 1:]), (np.s_[:-1, :], np.s_[1:, :])):
            x = (idx[sa] > 0) & (idx[sb] > 0) & (np.abs(idx[sa] - idx[sb]) > 1); weg[sa] |= x; weg[sb] |= x
        if not weg.any(): break
        idx[weg] = 0
    for e in np.unique(idx[idx > 0]):                                   # Reste unter Splittergröße ohne Ebene
        st, ns = ndi.label(idx == e)
        if ns: idx[np.isin(st, np.flatnonzero(ndi.sum(idx == e, st, np.arange(1, ns + 1)) < SPLITTER) + 1)] = 0
    idx = idx.astype(np.uint8)
    stuecke = 0; kanten = 0
    for e in np.unique(idx[idx > 0]): stuecke += ndi.label(idx == e)[1]
    for a, b in ((idx[:, :-1], idx[:, 1:]), (idx[:-1, :], idx[1:, :])): kanten += int(((a > 0) & (b > 0) & (a != b)).sum())
    zahlen = dict(hoefe=int(n), hoefe_mit_ebene=int((gr >= MIN_HOF_M2).sum()), hof_felder=int(hof.sum()), felder_mit_ebene=int((idx > 0).sum()),
                  anteil_hofflaeche=round(float((idx > 0).sum() / max(1, hof.sum())), 3), terrassen=int(stuecke), stufenkanten_m=int(kanten * feld_m),
                  ebenen=sorted(float(BASIS + STUFE * (int(e) - 1)) for e in np.unique(idx[idx > 0])))
    return dict(basis=BASIS, stufe=STUFE, min_hof_m2=MIN_HOF_M2, rle=rle(idx), zahlen=zahlen)
