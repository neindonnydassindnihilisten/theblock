# Vorbild: SB15 (Straßenraum und Flächen, beschlossen 16.11.2026, 12:42), SB12 (Linien und Kanten aus der Regel)
"""Feine Bodenkarte (0,5 m) aus den Vielecken der Karte – eine Art je Bildpunkt, ohne Naht (Auftrag 16.11.2026, 12:51, bauzettel-boden-flaechen.md).

Regeln:
  1. Grundstücke und Sonderflächen (K['flaechen']) und Plätze (K['plaetze']) werden als Vielecke gefüllt; wo zwei sich überlappen, gilt das erste.
  2. Straßenraum ist alles, was kein Vieleck deckt und an der Straße liegt: Felder der Straße (Fahrbahn, Gehweg), deren nächstes Nicht-Straßenfeld
     Bauland ist, und Bauland bis 2 m vor der Straße (der Keil zwischen gerader Grundstückskante und schräger Bordkante). Er wird Gehweg.
  3. Bauland, das kein Vieleck deckt und weiter als 2 m von der Straße liegt, ist eine Lücke zwischen zwei Flächen: es bekommt die nächste Fläche.
  4. Alles andere (Grün, Wasser, Bahn, Straßenfelder neben Grün) bleibt 0: dort zeichnet der Shader wie bisher.
Codes: Nutzung 30–39, Pflaster (Markt), Parkplatz, 2 = Straßenraum (Gehweg), 0 = wie bisher."""
import numpy as np, cv2
from matplotlib.path import Path
from scipy import ndimage as ndi

F = 6                     # Bildpunkte je Feld (3 m) → 0,5 m
STRASSE_NAH = 2.0
SPALT = 0.8               # m: Spalt zwischen Grundstück und Gehwegband bis hierher gehört zum Grundstück (Umriss vereinfacht bis 0,75 m)
FREI_UEBER = 5.0          # m: Sonderflächen und Plätze dürfen ins Gehwegband nur weiter als hier von einer Fahrbahn (Fußgängerzone, Markt)         # m: Bauland so nah an der Straße ist Straßenraum (Keil), weiter weg eine Lücke zwischen Flächen

def _rle(q, n):
    a = np.zeros(n * n, np.int32); k = 0
    for t in range(0, len(q), 2): a[k:k + q[t + 1]] = q[t]; k += q[t + 1]
    return a.reshape(n, n)

def fuelle(lab, polys, wert, M, zaehl):
    """Vielecke (Meter) in lab füllen, nur wo noch 0 (das erste gilt); zaehl['doppelt'] zählt Bildpunkte, die schon belegt waren."""
    s = F / M
    for q in polys:
        p = np.asarray(q, float) * s
        if len(p) < 3: continue
        x0, y0 = np.floor(p.min(0)).astype(int) - 1; x1, y1 = np.ceil(p.max(0)).astype(int) + 2
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, lab.shape[1]), min(y1, lab.shape[0])
        if x0 >= x1 or y0 >= y1: continue
        xs = np.arange(x0, x1) + .5; ys = np.arange(y0, y1) + .5; XX, YY = np.meshgrid(xs, ys)
        mb = Path(p).contains_points(np.c_[XX.ravel(), YY.ravel()]).reshape(XX.shape)   # Bildpunktmitte im Vieleck (cv2.fillPoly nimmt die Kante beidseitig – doppelt gezählt)
        sub = lab[y0:y1, x0:x1]
        zaehl['doppelt'] += int((mb & (sub != 0)).sum()); sub[mb & (sub == 0)] = wert

def baue(K, T, A_erbe, R, G, pflaster, parkplatz):
    """K: Karte; T: Feldarten; A_erbe: Bodenart je Feld nach dem Erben unter Straßen (welt3.py, A); R, G: Abstandsbilder der Straßenbänder (S Bildpunkte je Feld),
    wie der Shader sie liest. Liefert (FL uint8, lab, Zahlen); z['ueber0'], z['ueber_codes'] für glaetten."""
    N = K['w']; M = K['massstab_m']; NF = N * F; px = M / F; z = dict(doppelt=0)
    ueber_codes = (39, pflaster, parkplatz)                    # Sonderflächen und Plätze: gerade Kanten, auch im Gehwegband einer Fußgängerzone
    lab = np.zeros((NF, NF), np.int32); code = {g['id']: g['nutzung'] for g in K['grundstuecke']}
    nid = max(code) + 1; code_von = dict(code)
    for pl in K.get('plaetze', []):                            # Plätze zuerst: der Markt liegt auf dem Raster, Grundstücke enden an ihm
        code_von[nid] = pflaster if pl.get('art') == 'markt' else parkplatz; fuelle(lab, [pl['p']], nid, M, z); nid += 1
    for f in K.get('flaechen', []): fuelle(lab, f['polys'], f['id'], M, z)
    look = np.zeros(nid + 1, np.uint8)
    for i_, c_ in code_von.items(): look[i_] = c_
    Tf = np.repeat(np.repeat(T, F, 0), F, 1); Af = np.repeat(np.repeat(A_erbe, F, 0), F, 1)
    Rf = cv2.resize(R.astype(np.float32), (NF, NF), interpolation=cv2.INTER_LINEAR); Gf = cv2.resize(G.astype(np.float32), (NF, NF), interpolation=cv2.INTER_LINEAR)
    band = (Rf > 0) | (Gf > 0)
    d_lab, (jn, inn) = ndi.distance_transform_edt(lab == 0, return_indices=True); naechste = lab[jn, inn]; d_lab = d_lab * px
    # Spalt zwischen Grundstück und Band bis SPALT: gehört zum Grundstück (sein Umriss ist bis 0,75 m vereinfacht) – sonst Nasen an der Gehwegkante (zweiter Prüfer 13:5x)
    spalt = (lab == 0) & ~band & (d_lab <= SPALT) & ~np.isin(look[naechste], ueber_codes) & (look[naechste] > 2) & np.isin(Tf, (1, 2, 8))
    lab[spalt] = naechste[spalt]; z['spalt_px'] = int(spalt.sum())
    frei = lab == 0
    strasse = frei & np.isin(Tf, (1, 2)) & (Af == 8)             # Straßenfeld, dessen Nachbar Bauland ist → Straßenraum
    d_str = ndi.distance_transform_edt(~(band | strasse)) * px
    bau = frei & (Tf == 8)
    keil = bau & (d_str <= STRASSE_NAH); luecke = bau & ~keil  # Keil an der Straße → Gehweg; Lücke im Block → nächste Fläche
    z['luecke_px'] = int(luecke.sum()); z['keil_px'] = int(keil.sum()); z['strasse_px'] = int(strasse.sum())
    lab[luecke] = naechste[luecke]
    FL = look[lab]; FL[strasse | keil] = 2
    ueber = np.isin(FL, ueber_codes)
    imband = (FL > 2) & ~ueber & (Gf > 0); z['grundstueck_im_band_px'] = int(imband.sum()); FL[imband] = 2      # Grundstücke enden am Gehwegband
    # Schmaler Rest einer anderen Art (Grün, Bahn …) zwischen Gehweg und einer Fläche mit gerader Kante (Markt, Sonderfläche): Gehweg – sonst ein grüner Faden am Markt (Meldung 14:19)
    gw = (FL == 2) | ((FL == 0) & (Gf > 0)); d_gw = ndi.distance_transform_edt(~gw) * px; d_ue = ndi.distance_transform_edt(~ueber) * px
    faden = (FL == 0) & ~(Gf > 0) & (d_gw <= SPALT) & (d_ue <= SPALT) & np.isin(Tf, (1, 2));   # nur Straßenfelder mit geerbter Art – echtes Grün, Bahn, Wasser bleiben (zweiter Prüfer 15:05)
    z['faden_px'] = int(faden.sum()); FL[faden] = 2
    z['ueber0'] = ueber.copy(); z['ueber_codes'] = ueber_codes
    raus = ueber & (Gf > 0) & (Rf > -FREI_UEBER / M)            # an Straßen mit Fahrbahn bestimmt die Straße die Gehwegbreite, auch vor Sonderflächen (zweiter Prüfer 13:5x)
    z['ueber_im_band_px'] = int(raus.sum()); FL[raus] = 2
    z['m2'] = {k: round(v * px * px, 1) for k, v in z.items() if k.endswith('px') or k == 'doppelt'}
    return FL, lab, z


def _kanten_abstand(K, n, M, weit=3.0, nur=None):
    """Genauer Abstand (Meter) jeder Bildpunktmitte des groben Rasters (n × n, Feld/S) zur nächsten Kante eines Vielecks; weiter als `weit`: inf."""
    h = K['w'] * M / n; d = np.full((n, n), np.inf, np.float32)
    polys = [q for f in K.get('flaechen', []) if nur is None or f['id'] in nur for q in f['polys']] + [pl['p'] for pl in K.get('plaetze', [])]
    for q in polys:
        p = np.asarray(q, float)
        for (x0, y0), (x1, y1) in zip(p, np.roll(p, -1, 0)):
            i0 = max(int((min(x0, x1) - weit) / h), 0); i1 = min(int((max(x0, x1) + weit) / h) + 2, n); j0 = max(int((min(y0, y1) - weit) / h), 0); j1 = min(int((max(y0, y1) + weit) / h) + 2, n)
            if i0 >= i1 or j0 >= j1: continue
            X, Y = np.meshgrid((np.arange(i0, i1) + .5) * h, (np.arange(j0, j1) + .5) * h); dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((X - x0) * dx + (Y - y0) * dy) / l2, 0, 1); dd = np.hypot(X - x0 - t * dx, Y - y0 - t * dy)
            d[j0:j1, i0:i1] = np.minimum(d[j0:j1, i0:i1], dd)
    return d

def glaetten(FL, R, G, A2N, M=3.0, K=None, ueber0=None, ueber_codes=()):
    """Statt einer zweiten Bildkarte: das Gehwegband G (Abstand in Feldern, S Bildpunkte je Feld, weich gelesen) wird nahe den Flächen aus der feinen Karte
    neu berechnet – Gehweg ist, was nicht Fläche ist; die Kante liegt damit auf der Grundstücksgrenze und bleibt glatt (der Shader mittelt zwischen Bildpunkten).
    A2N (Bodenart, hart gelesen) bekommt an Rändern die Art der Fläche, die im Bildpunkt liegt. Liefert (G neu, A2N neu)."""
    NF = FL.shape[0]; n = G.shape[0]; k = NF // n; px = M / F
    Gf = cv2.resize(G.astype(np.float32), (NF, NF), interpolation=cv2.INTER_LINEAR); c = k // 2
    leer = np.full((n, n), np.inf, np.float32)
    de_alle = _kanten_abstand(K, n, M) if K is not None else leer
    de_ueber = _kanten_abstand(K, n, M, nur={g['id'] for g in K['grundstuecke'] if g['nutzung'] == 39}) if K is not None else leer   # nur Sonderflächen und (immer mit) Plätze: sonst misst die Kante den Nachbarn
    def sd_genau(m, de):
        """vorzeichenbehafteter Abstand (Meter, > 0 in m) an den groben Bildpunktmitten; nahe einer Vieleckkante deren genauer Abstand"""
        sd = ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m); sd = np.where(m, sd - .5, sd + .5) * px; sk = sd[c::k, c::k]
        ex = np.isfinite(de) & (np.abs(np.abs(sk) - de) < .3); return np.where(ex, np.sign(sk) * de, sk)   # genaue Kante nur, wo sie wirklich die Kante ist (Raster bis 0,25 m genau)
    extra = (FL == 2) & ~(Gf > 0)                           # Straßenraum außerhalb des Bands: Keile, Straßenfelder neben Bauland
    ueber = np.isin(FL, ueber_codes)                          # Sonderflächen und Plätze: ihre Kante gilt auch im Band
    gehweg = (FL == 2) | ((FL == 0) & (Gf > 0))
    if extra.any():                                           # nur nahe den Keilen: dort ist die Kante die Vieleckkante (Abstand zum ganzen Gehweg, nicht nur zum Keil –
        nah_k = ndi.distance_transform_edt(~extra)[c::k, c::k] * px <= 3.0   # sonst liegt die Nulllinie zwischen Keil und Band falsch); sonst bleibt die glatte Bandkante
        Gn = np.where(nah_k, np.maximum(G, (sd_genau(gehweg, de_alle) / M).astype(np.float32)), G).astype(np.float32)
    else: Gn = G.copy()
    if ueber0 is None: Gn = np.minimum(Gn, (-sd_genau(ueber, de_ueber) / M).astype(np.float32)).astype(np.float32)
    else:                                                     # außerhalb der Sonderfläche ist, was außerhalb ihres Vielecks oder zu tief im Band oder zu nah an der Fahrbahn liegt – alles glatt
        aussen = np.maximum((-sd_genau(ueber0, de_ueber) / M).astype(np.float32), np.minimum(G, R + FREI_UEBER / M))   # wie der Zuschnitt in baue, aber glatt
        Gn = np.minimum(Gn, aussen).astype(np.float32)
    A2 = A2N.copy(); mitte = FL[c::k, c::k]; blk = FL.reshape(n, k, n, k).transpose(0, 2, 1, 3).reshape(n, n, k * k)
    wahl = np.zeros((n, n), blk.dtype)                       # Art der Fläche, die der Bildpunktmitte am nächsten liegt (Mitte, dann Seiten, dann Ecken)
    for q in sorted(range(k * k), key=lambda q: (q // k - k // 2) ** 2 + (q % k - k // 2) ** 2):
        v = blk[:, :, q]; wahl = np.where((wahl == 0) & (v > 2), v, wahl)
    A2 = np.where(wahl > 0, wahl, np.where(mitte == 2, 2, A2))   # Straßenraum ohne Fläche: Gehweg, nie die geerbte Farbe (roter Zipfel)
    return Gn, A2.astype(A2N.dtype)
