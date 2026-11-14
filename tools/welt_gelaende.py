# THE BLOCK – Boden formen (Bauzettel „Boden formen“, Lieferung 1: Punkte 1–4; Okay 13.11.2026, 17:05 „Los“).
# Aus dem rohen Gelände der Karte (Höhe je Feld, art/karte2/hoehe.npy) und den Höhenprofilen der Straßen (netz.kanten[].z) entsteht der Boden der Welt:
#   1. Höhe je Feld (Punkt in der Feldmitte) statt alle 4 Felder.
#   2. Unter Fahrbahn und Gehweg gilt das Profil der Straße: längs wie in der Karte, quer waagerecht.
#   3. Wo das Profil hoch über dem Gelände liegt (mehr als BRUECKE_AB) oder über Wasser und Brückenfeldern, wird die Straße Brücke (Platte in voller Breite).
#      Das gilt für jede Straße – so wird auch der Ring im Osten zur Brücke.
#   4. Daneben läuft der Boden als Böschung (höchstens 1 : BOESCHUNG) ins Gelände aus; wo zwei feste Höhen zu nah beieinander liegen (Straße neben Wasser,
#      Straße neben Straße auf anderer Höhe), entsteht eine Stützmauer.
# Wasser (seit Karte V1, Stück 1): je Gewässer ein waagerechter Spiegel, Grund 1 m darunter. Plätze und Türen: siehe Bauzettel „Karte V1“.
import math
import numpy as np
from scipy import ndimage as ndi

BRUECKE_AB = 4.0        # m: Profil so hoch über dem Gelände → Platte statt Damm
BRUECKE_MIN = 5         # Punkte (je 3 m): kürzere hohe Stücke werden Damm
BOESCHUNG = 0.6         # höchstes Gefälle neben der Straße (1 : 1,67)
STUETZ_AB = 0.67        # Gefälle zwischen zwei Nachbarfeldern, ab dem eine Stützmauer steht (1 : 1,5)
WASSERTIEFE = 1.0       # m: Grund unter dem Wasserspiegel (Karte V1, Stück 1)
UFERTIEFE = 0.35        # m: Grund der Wasserfelder am Ufer


def _punkte(e, k, M):
    """Punkte alle 3 m entlang der Straßenlinie (Meter) mit Höhe aus dem Profil (wie bisher in welt_bau.py für die Brücken)."""
    P = [(q[0] * M, q[1] * M) for q in e['p']]; ds = [0.0] + [math.dist(P[i - 1], P[i]) for i in range(1, len(P))]; L = sum(ds); zs = k['z']
    n = max(2, int(L / 3.0) + 1); out = []
    for j in range(n):
        s = L * j / (n - 1); acc = 0.0
        for i in range(1, len(P)):
            if acc + ds[i] >= s - 1e-6 or i == len(P) - 1:
                f = min(max((s - acc) / (ds[i] or 1), 0), 1); x = P[i - 1][0] + f * (P[i][0] - P[i - 1][0]); z = P[i - 1][1] + f * (P[i][1] - P[i - 1][1])
                tx, tz = (P[i][0] - P[i - 1][0]) / (ds[i] or 1), (P[i][1] - P[i - 1][1]) / (ds[i] or 1); break
            acc += ds[i]
        u = s / L * (len(zs) - 1); i0 = min(int(u), len(zs) - 2); y = zs[i0] + (u - i0) * (zs[i0 + 1] - zs[i0]); out.append((x, z, float(y), tx, tz))
    return out


def formen(B, roh, M):
    """roh: Höhe je Feld (H × W, Meter). Liefert Boden (H × W), Brücken [dict(kante, n, hw, p=[[x,z,y]], hoch=[bool])], Stützmauern [((x0,z0),(x1,z1),oben,unten)], Zahlen."""
    H, W = roh.shape; T = np.zeros(W * H, np.uint8); i = 0
    for k in range(0, len(B['t']), 2): T[i:i + B['t'][k + 1]] = B['t'][k]; i += B['t'][k + 1]
    T = T.reshape(H, W)
    fest = np.zeros((H, W), bool); hfest = np.zeros((H, W), np.float64); dbest = np.full((H, W), np.inf); unter = np.zeros((H, W), bool); unter_genau = np.zeros((H, W), bool)
    E = B['vec']['edges']; BR = []; st = dict(bruecken=0, bruecken_neu=[], felder_strasse=0)
    def roh_an(x, z):
        return float(roh[min(H - 1, max(0, int(z / M))), min(W - 1, max(0, int(x / M)))])
    def typ_an(x, z):
        fx, fz = int(x / M), int(z / M); return int(T[fz, fx]) if 0 <= fx < W and 0 <= fz < H else 0
    for k in B['netz']['kanten']:
        e = E[k['id']]
        if not k.get('z') or len(k['z']) < 2: continue
        pts = _punkte(e, k, M); hb = (e['w'] / 2 + e['sw']) * M            # halbe Breite in Metern (Fahrbahn + Gehweg)
        # Brückenstücke: Profil hoch über dem Gelände, oder Wasser bzw. Brückenfeld der Karte unter der Mitte
        hoch = np.array([(y - roh_an(x, z) > BRUECKE_AB) or typ_an(x, z) in (4, 9) for x, z, y, _, _ in pts])
        if k.get('ebene') == 'unterfuehrung': hoch[:] = False
        lab, n = ndi.label(hoch)
        for s_ in range(1, n + 1):                                   # zu kurze hohe Stücke ohne Wasser werden Damm
            idx = np.nonzero(lab == s_)[0]
            if len(idx) < BRUECKE_MIN and not any(typ_an(pts[j][0], pts[j][1]) in (4, 9) for j in idx): hoch[idx] = False
        if hoch.any():
            BR.append(dict(kante=k['id'], n=k['n'] or k['kl'], hw=round(hb, 2), p=[[round(x, 2), round(z, 2), round(y, 2)] for x, z, y, _, _ in pts], hoch=[bool(h) for h in hoch]))
            if k.get('ebene') != 'bruecke': st['bruecken_neu'].append(k['n'] or k['kl'])
        # Felder unter Fahrbahn und Gehweg auf das Profil setzen (nicht unter den hohen Stücken – dort liegt der Boden darunter)
        for j in range(len(pts) - 1):
            if hoch[j] and hoch[j + 1]:                                 # unter der Platte: merken, damit dort keine Straßenfläche nachgezogen wird
                (xa, za, *_), (xb, zb, *_) = pts[j], pts[j + 1]
                # genau unter der Platte (Feldmitte, ohne Kappen über die Stückenden) – für das Wasser unter Brücken (13.11., 22:38)
                i0_, i1_ = max(int((min(xa, xb) - hb) / M) - 1, 0), min(int((max(xa, xb) + hb) / M) + 2, W); j0_, j1_ = max(int((min(za, zb) - hb) / M) - 1, 0), min(int((max(za, zb) + hb) / M) + 2, H)
                yy_, xx_ = np.mgrid[j0_:j1_, i0_:i1_]; cx_g, cz_g = (xx_ + .5) * M, (yy_ + .5) * M; dxg, dzg = xb - xa, zb - za; l2g = dxg * dxg + dzg * dzg or 1
                tg = ((cx_g - xa) * dxg + (cz_g - za) * dzg) / l2g; dg = np.hypot(xa + np.clip(tg, 0, 1) * dxg - cx_g, za + np.clip(tg, 0, 1) * dzg - cz_g)
                unter_genau[j0_:j1_, i0_:i1_] |= (tg >= 0) & (tg <= 1) & (dg <= hb)
                for f in (0, .5, 1):
                    cx_, cz_ = xa + (xb - xa) * f, za + (zb - za) * f; r_ = int(hb / M) + 2; ci, cj = int(cx_ / M), int(cz_ / M)
                    yy, xx = np.mgrid[max(cj - r_, 0):min(cj + r_ + 1, H), max(ci - r_, 0):min(ci + r_ + 1, W)]
                    unter[yy[np.hypot((xx + .5) * M - cx_, (yy + .5) * M - cz_) <= hb + M], xx[np.hypot((xx + .5) * M - cx_, (yy + .5) * M - cz_) <= hb + M]] = True
                continue
            (x0, z0, y0, tx, tz), (x1, z1, y1, _, _) = pts[j], pts[j + 1]
            r = hb + .75 * M
            i0, i1 = max(int((min(x0, x1) - r) / M), 0), min(int((max(x0, x1) + r) / M) + 1, W)
            j0, j1 = max(int((min(z0, z1) - r) / M), 0), min(int((max(z0, z1) + r) / M) + 1, H)
            if i0 >= i1 or j0 >= j1: continue
            yy, xx = np.mgrid[j0:j1, i0:i1]; cx = (xx + .5) * M; cz = (yy + .5) * M
            dx, dz = x1 - x0, z1 - z0; l2 = dx * dx + dz * dz or 1; t_roh = ((cx - x0) * dx + (cz - z0) * dz) / l2; t = np.clip(t_roh, 0, 1)
            d = np.hypot(x0 + t * dx - cx, z0 + t * dz - cz); y = y0 + t * (y1 - y0)
            m = (d <= hb + .75 * M - .01) & (d < dbest[j0:j1, i0:i1]) & (T[j0:j1, i0:i1] != 4)
            if hoch[max(0, j - 8):j + 10].any():                          # nahe einer Platte: nicht über die Stückenden hinaus (sonst liegt unter dem Brückenanfang ein Damm auf der Höhe von davor)
                ue = M / math.sqrt(l2)                                       # ... außer am hohen Ende eines Übergangsstücks: ein Feld weiter, auf der Höhe des Plattenendes (Widerlager; sonst Mulde zwischen Plattenende und Straße, 13.11., 18:30)
                lo = -ue if (hoch[j] and not hoch[j + 1]) else 0; hi = 1 + ue if (hoch[j + 1] and not hoch[j]) else 1
                m &= (t_roh >= lo) & (t_roh <= hi)
                # dort die Höhe der Platte selbst (ihr Gefälle weiter), nicht die des Plattenendes – sonst ragt der Boden an geneigten Brücken über die Platte (K6, 13.11., 18:40)
                L = math.sqrt(l2)
                if lo < 0 and j > 0:
                    lp = math.hypot(x0 - pts[j - 1][0], z0 - pts[j - 1][1]) or 1; y = np.where(t_roh < 0, y0 + (pts[j - 1][2] - y0) * (-t_roh * L) / lp, y)
                if hi > 1 and j + 2 < len(pts):
                    ln = math.hypot(pts[j + 2][0] - x1, pts[j + 2][1] - z1) or 1; y = np.where(t_roh > 1, y1 + (pts[j + 2][2] - y1) * ((t_roh - 1) * L) / ln, y)
            # Übergangsstück (ein Ende hoch): Boden folgt dem Profil ganz bis zum hohen Ende – dort beginnt die Platte auf derselben Höhe (keine Stufe)
            hfest[j0:j1, i0:i1][m] = y[m]; dbest[j0:j1, i0:i1][m] = d[m]; fest[j0:j1, i0:i1][m] = True
    # Kreuzungen (Bauzettel B, B1, 14.11.; Befund G): Jede Straße ist quer waagerecht und folgt längs ihrem Profil. Wo zwei Straßen sich treffen, stießen ihre Felder
    # mit bis zu 1,2 m Sprung aneinander (gemessen an Knoten 24, 46, 23) – das Profil stimmt, die Fläche nicht. Um jeden Knoten ab drei Armen wird die Straßenfläche
    # als gespannte Fläche zwischen den Armen gerechnet: Rand fest (dort gilt das Profil der Arme), innen ausgeglichen. Nicht an Brücken.
    st['kreuzungen_geglaettet'] = 0; st['kreuzung_max_m'] = 0.0
    kn_hb = {}
    for k in B['netz']['kanten']:
        e = E[k['id']]; hb_ = (e['w'] / 2 + e['sw']) * M
        for q in (k['a'], k['b']): kn_hb[q] = max(kn_hb.get(q, 0), hb_)
    for kn in B['netz']['knoten']:
        if kn.get('arme', 0) < 3 or kn['id'] not in kn_hb: continue
        R = kn_hb[kn['id']] + 9.0; cx, cz = kn['x'] * M, kn['y'] * M
        i0, i1 = max(int((cx - R) / M) - 1, 0), min(int((cx + R) / M) + 2, W); j0, j1 = max(int((cz - R) / M) - 1, 0), min(int((cz + R) / M) + 2, H)
        if unter[j0:j1, i0:i1].any(): continue
        yy, xx = np.mgrid[j0:j1, i0:i1]; dn = np.hypot((xx + .5) * M - cx, (yy + .5) * M - cz)
        f = fest[j0:j1, i0:i1]; innen = f & (dn <= R - M); h = hfest[j0:j1, i0:i1].copy(); h0 = h.copy()
        if innen.sum() < 4: continue
        for _ in range(400):                                               # Ausgleich: jedes innere Feld wird der Mittelwert seiner festen Nachbarn
            sm = np.zeros_like(h); cn = np.zeros_like(h)
            for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                hs = np.roll(h, (dj, di), (0, 1)); fs = np.roll(f, (dj, di), (0, 1))
                if dj == 1: fs[0, :] = False
                if dj == -1: fs[-1, :] = False
                if di == 1: fs[:, 0] = False
                if di == -1: fs[:, -1] = False
                sm += np.where(fs, hs, 0); cn += fs
            neu = np.where(innen & (cn > 0), sm / np.maximum(cn, 1), h)
            if np.abs(neu - h).max() < 1e-4: h = neu; break
            h = neu
        hfest[j0:j1, i0:i1] = np.where(f, h, hfest[j0:j1, i0:i1]); st['kreuzungen_geglaettet'] += 1; st['kreuzung_max_m'] = round(max(st['kreuzung_max_m'], float(np.abs(h - h0)[f].max())), 2)
    # Plätze (Karte V1, Stück 1, 13.11.; geändert 23:39 nach F33): Sport- und Spielplätze eben, Markt-, Fest-, Park-, Stell- und Lagerplätze als schiefe Ebene (siehe unten). Früher alle waagerecht auf dem Mittelwert
    # (Median) des rohen Geländes darunter; Straßenfelder darin behalten ihr Profil, Wasser bleibt Wasser. Kanten gleichen Böschung und Stützmauer aus.
    from PIL import Image as _Im, ImageDraw as _Dr
    PLATZ = ('Bolzplatz', 'Basketballplatz', 'Skaterplatz', 'Platz der Korbfreunde', 'Parkplatz', 'Stellplatz', 'Festplatz', 'Marktplatz', 'Spielplatz', 'Lagerplatz')
    st['plaetze_eben'] = 0
    SPORT = ('Bolzplatz', 'Basketballplatz', 'Skaterplatz', 'Platz der Korbfreunde', 'Spielplatz'); sport_m = np.zeros((H, W), bool)
    for o in B.get('orte', []):
        if not o.get('n', '').startswith(PLATZ) or len(o.get('p', [])) < 3: continue
        im = _Im.new('1', (W, H), 0); _Dr.Draw(im).polygon([(q[0], q[1]) for q in o['p']], fill=1, outline=1); m = np.array(im, bool) & ~fest & (T != 4)
        if m.sum() < 2: continue
        if o['n'].startswith(SPORT):                                                   # Sport- und Spielplätze: eben (Regel b, 13.11., 23:39); Kanten über 0,35 m werden Bruchkanten (welt_bau.py, seit 14.11.)
            hfest[m] = round(float(np.median(roh[m])), 2); sport_m |= m; st['plaetze_eben'] += 1
        else:                                                                          # Markt-, Fest-, Park-, Stell- und Lagerplätze folgen dem Hang (Regel a, 13.11., 23:39):
            rg = ndi.binary_dilation(m) & ~m & fest                                    # schiefe Ebene durch die festen Höhen am Rand (Straßen, Gehwege), sonst durch das rohe Gelände
            jj, ii = np.nonzero(rg if rg.sum() >= 6 else m); zz = hfest[jj, ii] if rg.sum() >= 6 else roh[jj, ii]
            A_ = np.c_[np.ones(len(jj)), ii, jj]; kf = np.linalg.lstsq(A_, zz, rcond=None)[0]
            kf[1:] = np.clip(kf[1:], -.08 * M, .08 * M)                               # höchstens 8 % Gefälle je Richtung
            mj, mi = np.nonzero(m); hfest[mj, mi] = np.round(kf[0] + kf[1] * mi + kf[2] * mj, 2); st['plaetze_schief'] = st.get('plaetze_schief', 0) + 1
        fest |= m
    # Straßenfelder der Karte, die das Band der Linie nicht erreicht (Gehweg im Feldraster breiter als die Linie): Höhe des nächsten Straßenfeldes
    rest = np.isin(T, (1, 2, 9)) & ~fest & ~unter
    if rest.any():
        _, (jj, ii) = ndi.distance_transform_edt(~fest, return_indices=True)
        nah = rest & (np.hypot(jj - np.mgrid[0:H, 0:W][0], ii - np.mgrid[0:H, 0:W][1]) <= 3)
        hfest[nah] = hfest[jj[nah], ii[nah]]; fest |= nah; st['strassenfelder_nachgezogen'] = int(nah.sum())
    # Bankett: ein Feld rund um die Straße auf derselben Höhe – sonst steigt die äußere Hälfte des letzten Gehwegfeldes schon in die Böschung (Dreiecke zwischen den Feldmitten)
    ring = ndi.binary_dilation(fest, structure=np.ones((3, 3), bool)) & ~fest & ~unter & (T != 4)
    if ring.any():
        _, (jj, ii) = ndi.distance_transform_edt(~fest, return_indices=True)
        hfest[ring] = hfest[jj[ring], ii[ring]]; fest |= ring; st['bankett_felder'] = int(ring.sum())
    st['felder_strasse'] = int(fest.sum())
    # Wasser (Karte V1, Stück 1, 13.11.): je Gewässer ein waagerechter Spiegel (10-%-Wert des rohen Geländes unter dem Gewässer, auf 10 cm).
    # Für Böschungen und Stützmauern zählt das Wasser auf Spiegelhöhe; erst danach sinkt der Grund um WASSERTIEFE – so bleibt das Ufer, wie es war,
    # und der Spiegel (eigene Fläche im Motor) schneidet die Uferböschung: die Uferlinie liegt dort, wo das Gelände den Spiegel erreicht.
    # Wasser unter Brücken (13.11., 22:38): Die Karte hat dort Brückenfelder; liegt eine Platte darüber und ist das nächste Feld, das weder Straße noch Brücke ist,
    # Wasser, gehört das Feld zum Gewässer (sonst lag dort seit dem Wasserspiegel ein Sandstreifen quer durchs Wasser)
    _, (jn, in_) = ndi.distance_transform_edt(np.isin(T, (1, 2, 9)), return_indices=True)
    W4 = (T == 4) | ((T == 9) & unter_genau & (T[jn, in_] == 4) & ~ndi.binary_dilation(fest, structure=np.ones((3, 3), bool)));   # feste Felder (Straße, Widerlager) und ihr Nachbarfeld bleiben (sonst Kante am Widerlager)
    st['wasser_unter_bruecken'] = int((W4 & (T != 4)).sum())
    wasser = W4 & ~fest; lab_w, n_w = ndi.label(W4); spiegel = np.full((H, W), np.nan, np.float32); st['gewaesser'] = []
    for k in range(1, n_w + 1):
        m = (lab_w == k); lv = round(float(np.percentile(roh[m], 10)), 1); spiegel[m] = lv
        if m.sum() >= 20: jj, ii = np.nonzero(m); st['gewaesser'].append(dict(felder=int(m.sum()), um=[int(ii.mean()), int(jj.mean())], spiegel_m=lv, roh_m=[round(float(roh[m].min()), 1), round(float(roh[m].max()), 1)]))
    hfest[wasser] = spiegel[wasser]; fest |= wasser
    # Höfe (Bauzettel „Ufer und Kanten“, 14.11.): gepflastert, also keine Buckel des rohen Geländes. Je zusammenhängender Hof eine schiefe Ebene durch die festen Höhen
    # am Rand (Straßen, Gehwege, Bankett), sonst durch das rohe Gelände; höchstens 8 % Gefälle je Richtung. Höfe am Wasser bleiben mindestens 0,6 m über dem Spiegel
    # (vorher lief der Hof bis auf Wasserhöhe aus und fiel schräg ins Wasser – Meldung 13.11., 23:58; Kaikante siehe welt_bau.py).
    # Ebenen der Grundstücke (Bauzettel B, B1, Okay 14.11., 03:12): Höfe ab 500 m² liegen auf den Ebenen der Karte (Feld „ebenen“, tools/karte_ebenen.py), waagerecht.
    # Die Welt baut daraus: Hofkante zur Straße (Bruchkante ab 0,3 m, welt_bau.py), Stützmauer zwischen zwei Ebenen, Hoframpe zur Straße (9 %, wo die Kante
    # über 0,55 m hoch ist), Treppe zwischen zwei Ebenen desselben Hofs (Rohform: 6 Stufen zu 0,5 m, je 3 m tief). Höfe am Wasser bleiben mindestens 0,6 m über dem Spiegel.
    sp_nah = ndi.maximum_filter(np.nan_to_num(spiegel, nan=-99.0), size=5)
    eb = np.zeros((H, W), bool); rampe = np.zeros((H, W), bool); st['ebenen'] = dict(terrassen=0, eben_zur_strasse=0, stufe_zur_strasse=0, hoframpen=0, ohne_zufahrt=0, innenrampen=0)
    if B.get('ebenen'):
        import karte_ebenen as KE
        EB = B['ebenen']; ix = KE.entpacke(EB, W, H); eb = (ix > 0) & ~fest & ~W4 & (T == 8)
        fv = fest & ~W4                                                               # fest vor den Ebenen: Straße, Gehweg, Bankett, Plätze
        # Feste Flächen ohne Fahrbahn, die an einer Ebene liegen (Platz, Sportplatz oder Gehwegstück mitten im Hof), gehören zur Ebene – sonst steht dort ein Podest
        # (gemessen 14.11.: Gehwegfläche bei Feld 621,590 lag 0,9 bis 1,2 m über dem Hof und war nicht mehr erreichbar)
        lab_f, nf = ndi.label(fv); st['ebenen']['inseln'] = 0
        if nf:
            hat = ndi.maximum(np.isin(T, (1, 9)) & fv, lab_f, np.arange(1, nf + 1)); dist_, (jn_, in__) = ndi.distance_transform_edt(ix == 0, return_indices=True)
            for k_ in np.flatnonzero(np.asarray(hat) == 0) + 1:
                mk_ = lab_f == k_
                if dist_[mk_].min() > 1.01: continue
                ix[mk_] = ix[jn_[mk_], in__[mk_]]; eb |= mk_; fv &= ~mk_; st['ebenen']['inseln'] += 1
        lab_g, ng = ndi.label(np.isin(T, (2, 20)) & ~fest & ~W4)                       # ebenso freie Gehwegstücke im Hof, die keine Straße berühren (Ort „Treppe Wall“ bei Feld 621,590)
        for k_, sl_ in enumerate(ndi.find_objects(lab_g), 1):
            sl3 = tuple(slice(max(0, q.start - 1), min(q.stop + 1, lim)) for q, lim in zip(sl_, (H, W))); mk_ = lab_g[sl3] == k_; um = ndi.binary_dilation(mk_) & ~mk_
            if (um & fv[sl3]).any() or not (um & (ix[sl3] > 0)).any(): continue
            jj_, ii_ = np.nonzero(mk_); jj_ += sl3[0].start; ii_ += sl3[1].start
            ix[jj_, ii_] = ix[jn_[jj_, ii_], in__[jj_, ii_]]; eb[jj_, ii_] = True; st['ebenen']['inseln'] += 1
        ziel = np.maximum(EB['basis'] + EB['stufe'] * (ix.astype(np.float64) - 1), sp_nah + .6)
        stueck = np.zeros((H, W), np.int32); ns = 0
        for e in np.unique(ix[eb]):
            l_, n_ = ndi.label(eb & (ix == e)); stueck[l_ > 0] = l_[l_ > 0] + ns; ns += n_
        hz = np.where(eb, ziel, 0.0); NB = ((0, 1), (0, -1), (1, 0), (-1, 0))
        def kette(start, v, hoehen, sid):                                             # Felder ab start in Richtung v, alle im selben Stück und noch keine Rampe
            fl = []
            for n in range(len(hoehen)):
                j, i = start[0] + v[0] * n, start[1] + v[1] * n
                if not (0 <= j < H and 0 <= i < W) or stueck[j, i] != sid or rampe[j, i]: return None
                fl.append((j, i))
            return fl
        direkt = {}; plan = []                                                        # je Stück: wie es an die Straße kommt; geschrieben wird erst, wenn feststeht, welche Stücke erreichbar sind
        for sid, sl in enumerate(ndi.find_objects(stueck), 1):
            if sl is None: continue
            sl2 = tuple(slice(max(0, q.start - 1), min(q.stop + 1, lim)) for q, lim in zip(sl, (H, W))); m = stueck[sl2] == sid; oj, oi = sl2[0].start, sl2[1].start
            L = float(ziel[sl][stueck[sl] == sid][0]); kont = []
            for dj, di in NB:
                nbm = np.zeros_like(m); src = fv[sl2]
                a_ = (slice(max(dj, 0), m.shape[0] + min(dj, 0)), slice(max(di, 0), m.shape[1] + min(di, 0))); b_ = (slice(max(-dj, 0), m.shape[0] + min(-dj, 0)), slice(max(-di, 0), m.shape[1] + min(-di, 0)))
                nbm[b_] = src[a_]                                                     # Feld hat in Richtung (dj, di) einen festen Nachbarn
                for j, i in zip(*np.nonzero(m & nbm)): kont.append((abs(L - hfest[oj + j + dj, oi + i + di]), oj + j, oi + i, dj, di))
            direkt[sid] = None
            if not kont: continue
            kont.sort()
            if kont[0][0] <= .3: direkt[sid] = 'eben'; continue
            if kont[0][0] <= .55: direkt[sid] = 'stufe'; continue                    # eine Stufe bis 0,55 m: begehbar (Motor: 0,6 m)
            for d_, j, i, dj, di in kont[:12]:
                hb_ = float(hfest[j + dj, i + di]); n_ = int(math.ceil(d_ / .28)) - 1; sg = 1 if L > hb_ else -1
                fl = kette((j, i), (-dj, -di), range(n_), sid)
                if fl is None: continue
                for jj, ii in fl: rampe[jj, ii] = True
                plan.append((sid, [(jj, ii, round(hb_ + sg * .28 * (n + 1), 2)) for n, (jj, ii) in enumerate(fl)])); direkt[sid] = 'rampe'; break
        # Treppe zwischen zwei Ebenen desselben Hofs (eine je Nachbarpaar; Rohform: 5 Felder zu 0,5 m in der oberen Ebene, mit der Kante 6 Stufen)
        paar = {}
        for dj, di in ((0, 1), (1, 0)):
            a = stueck[:H - dj, :W - di]; b = stueck[dj:, di:]; za = ziel[:H - dj, :W - di]; zb = ziel[dj:, di:]
            for j, i in zip(*np.nonzero((a > 0) & (b > 0) & (a != b) & (np.abs(np.abs(za - zb) - EB['stufe']) < .01))):
                if za[j, i] < zb[j, i]: lo, up, v = (j, i), (j + dj, i + di), (dj, di)
                else: lo, up, v = (j + dj, i + di), (j, i), (-dj, -di)
                paar.setdefault((int(stueck[lo]), int(stueck[up])), []).append((lo, up, v))
        innen = []
        for (slo, sup), L_ in sorted(paar.items()):
            mj = sum(q[1][0] for q in L_) / len(L_); mi = sum(q[1][1] for q in L_) / len(L_)
            for lo, up, v in sorted(L_, key=lambda q: (q[1][0] - mj) ** 2 + (q[1][1] - mi) ** 2):
                if rampe[lo]: continue
                fl = kette(up, v, range(5), sup)
                if fl is None: continue
                zl = float(ziel[lo])
                for jj, ii in fl: rampe[jj, ii] = True
                innen.append((slo, sup, [(jj, ii, round(zl + .5 * (n + 1), 2)) for n, (jj, ii) in enumerate(fl)])); break
        # erreichbar: von der Straße (eben, Stufe, Hoframpe) und von dort über Treppen; alles andere bleibt ohne Ebene (Boden wie bisher) – keine Terrasse ohne Zugang
        erreicht = {sid for sid, a_ in direkt.items() if a_}; wachs = True
        while wachs:
            wachs = False
            for slo, sup, _ in innen:
                if (slo in erreicht) != (sup in erreicht): erreicht |= {slo, sup}; wachs = True
        weg_ = ~np.isin(stueck, sorted(erreicht)) & eb; eb &= ~weg_; rampe &= ~weg_; stueck[weg_] = 0
        st['ebenen']['terrassen'] = len(erreicht); st['ebenen']['ohne_zufahrt'] = len(direkt) - len(erreicht)
        for sid, a_ in direkt.items():
            if sid in erreicht and a_: st['ebenen'][dict(eben='eben_zur_strasse', stufe='stufe_zur_strasse', rampe='hoframpen')[a_]] += 1
        for sid, fl in plan:
            if sid in erreicht:
                for jj, ii, h_ in fl: hz[jj, ii] = h_
        for slo, sup, fl in innen:
            if slo in erreicht and sup in erreicht:
                for jj, ii, h_ in fl: hz[jj, ii] = h_
                st['ebenen']['innenrampen'] += 1
        # Stellen zum Ansehen (Regel 16: Sprungpunkte): die Treppe in der größten oberen Ebene, die längste Hoframpe
        gr_ = np.bincount(stueck.ravel()); zo = {}
        tr_ = [q for q in innen if q[0] in erreicht and q[1] in erreicht]
        if tr_: q = max(tr_, key=lambda q: min(gr_[q[0]], gr_[q[1]])); j_, i_, _ = q[2][0]; je_, ie_, _ = q[2][-1]; zo['treppe'] = [int(2 * i_ - ie_ + (i_ - ie_) // 2), int(2 * j_ - je_ + (j_ - je_) // 2), int(ie_), int(je_)]
        rp_ = [q for q in plan if q[0] in erreicht and len(q[1]) >= 2]
        if rp_: q = max(rp_, key=lambda q: len(q[1])); (j_, i_, _), (je_, ie_, _) = q[1][0], q[1][-1]; n_ = len(q[1]); zo['rampe'] = [int(i_ - (ie_ - i_) * 2 // max(n_ - 1, 1)), int(j_ - (je_ - j_) * 2 // max(n_ - 1, 1)), int(ie_), int(je_)]
        st['ebenen']['orte'] = zo
        hfest[eb] = np.round(hz[eb], 2); fest |= eb
        # Rand: ein Feld um jede Ebene liegt auf ihrer Höhe (Haus- und Wiesenfelder) – sonst fällt die äußere Hälfte des letzten Hof-Felds schon zum Nachbarn ab
        # (Höhe steht in der Feldmitte; gemessen 14.11.: 3.606 von 4.986 Stufen der Sturzkarte F lagen in einem einzigen Ebenen-Feld)
        rand_e = ndi.binary_dilation(eb, structure=np.ones((3, 3), bool)) & ~fest & ~W4 & np.isin(T, (0, 3, 5, 14))   # nur Haus, Wiese, Sand – Gehweg und kleine Höfe gehören zur Straße
        if rand_e.any():
            _, (jn_, in__) = ndi.distance_transform_edt(~eb, return_indices=True)
            hfest[rand_e] = hfest[jn_[rand_e], in__[rand_e]]; fest |= rand_e; st['ebenen']['randfelder'] = int(rand_e.sum())
    st['_ebene'] = eb; st['_rampe'] = rampe; st['_fest_vor'] = fv if B.get('ebenen') else (fest & ~W4)
    hof = (T == 8) & ~fest & ~W4; lab_h, n_h = ndi.label(hof); st['hoefe_eben'] = 0; roh = roh.copy()   # Höfe ändern das „rohe“ Gelände; die Böschungsregel unten gilt weiter (keine Sprünge zur Straße)
    for k_, sl in enumerate(ndi.find_objects(lab_h), 1):
        if sl is None: continue
        sl2 = tuple(slice(max(0, q.start - 1), q.stop + 1) for q in sl); m = lab_h[sl2] == k_
        rg = ndi.binary_dilation(m) & ~m & fest[sl2] & ~W4[sl2]
        jj, ii = np.nonzero(rg if rg.sum() >= 6 else m); zz = (hfest[sl2] if rg.sum() >= 6 else roh[sl2])[jj, ii]
        A_ = np.c_[np.ones(len(jj)), ii, jj]; kf = np.linalg.lstsq(A_, zz, rcond=None)[0]; kf[1:] = np.clip(kf[1:], -.08 * M, .08 * M)
        mj, mi = np.nonzero(m); h_ = kf[0] + kf[1] * mi + kf[2] * mj; r_ = roh[sl2][mj, mi]
        if np.abs(h_ - r_).max() > 1.0:                                                # großer Hof über Hügel: keine Ebene, sondern das rohe Gelände geglättet (Buckel weg, Hang bleibt)
            w_ = ndi.gaussian_filter(m.astype(np.float64), 2.0); g_ = ndi.gaussian_filter(np.where(m, roh[sl2], 0.0), 2.0)
            h_ = (g_ / np.maximum(w_, 1e-6))[mj, mi]; st['hoefe_geglaettet'] = st.get('hoefe_geglaettet', 0) + 1
        h_ = np.maximum(h_, sp_nah[sl2][mj, mi] + .6)
        roh[sl2][mj, mi] = np.round(h_, 2); st['hoefe_eben'] += 1
    # Böschungen: jedes freie Feld höchstens BOESCHUNG steil zu jedem festen Feld; sonst bleibt das rohe Gelände
    INF = 1e9; lo = np.where(fest, hfest, -INF); hi = np.where(fest, hfest, INF)
    nb = [(-1, 0, M), (1, 0, M), (0, -1, M), (0, 1, M), (-1, -1, M * 1.4142), (-1, 1, M * 1.4142), (1, -1, M * 1.4142), (1, 1, M * 1.4142)]
    def schieb(A, dj, di, fuell):
        out = np.full_like(A, fuell); sj = slice(max(dj, 0), H + min(dj, 0)); si = slice(max(di, 0), W + min(di, 0))
        tj = slice(max(-dj, 0), H + min(-dj, 0)); ti = slice(max(-di, 0), W + min(-di, 0)); out[sj, si] = A[tj, ti]; return out
    for it in range(60):
        lo2, hi2 = lo.copy(), hi.copy()
        for dj, di, d in nb:
            lo2 = np.maximum(lo2, schieb(lo, dj, di, -INF) - BOESCHUNG * d); hi2 = np.minimum(hi2, schieb(hi, dj, di, INF) + BOESCHUNG * d)
        lo2[fest] = hfest[fest]; hi2[fest] = hfest[fest]
        if np.array_equal(lo2, lo) and np.array_equal(hi2, hi): break
        lo, hi = lo2, hi2
    boden = np.where(fest, hfest, np.clip(roh, lo, np.maximum(lo, hi)))
    st['boeschung_iter'] = it + 1; st['geaendert_felder'] = int((np.abs(boden - roh) > .05).sum()); st['geaendert_max_m'] = round(float(np.abs(boden - roh).max()), 2)
    # Stützmauern: zwischen zwei Nachbarfeldern, die zu steil zueinander liegen (feste Höhen, die die Böschung nicht ausgleichen kann)
    mauern = []
    for dj, di in ((0, 1), (1, 0)):
        a = boden[:H - dj, :W - di]; b = boden[dj:, di:]; steil = np.abs(a - b) > STUETZ_AB * M
        steil &= ~(W4[:H - dj, :W - di] & W4[dj:, di:])
        sp_ = sport_m[:H - dj, :W - di] ^ sport_m[dj:, di:]                       # Rand eines Sportplatzes: ab 0,35 m Höhenunterschied eine Mauer (Regel b, 23:39)
        steil |= sp_ & (np.abs(a - b) > .35) & ~(W4[:H - dj, :W - di] | W4[dj:, di:])
        for j, i in zip(*np.nonzero(steil)):
            # Mauer auf der Grenze zwischen den Feldern, Länge ein Feld
            if di: x0 = x1 = (i + 1) * M; z0, z1 = j * M, (j + 1) * M
            else: z0 = z1 = (j + 1) * M; x0, x1 = i * M, (i + 1) * M
            mauern.append(((x0, z0), (x1, z1), float(max(a[j, i], b[j, i])), float(min(a[j, i], b[j, i]))))
    st['stuetzmauer_stuecke'] = len(mauern); st['bruecken'] = len(BR)
    w_ = W4; ufer = w_ & ndi.binary_dilation(~w_, structure=np.ones((3, 3), bool))     # Wasserfelder am Land: flacher Grund (0,35 m), sonst wird das Ufer zur Kante
    boden = np.where(w_, spiegel - np.where(ufer, UFERTIEFE, WASSERTIEFE), boden)       # Grund unter dem Spiegel
    st['_spiegel'] = spiegel
    st['_sport'] = sport_m; st['_wasser'] = W4
    return boden.astype(np.float32), BR, mauern, st
