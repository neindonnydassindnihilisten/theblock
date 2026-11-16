# Vorbild: SB15 (Straßenraum und Flächen, beschlossen 16.11.2026, 12:42), SB12 (Linien und Kanten aus der Regel)
"""Boden als Formen (Auftrag 16.11.2026, 16:05, bauzettel-boden-formen.md): Flächen werden als eigene flache Körper aus ihren Vielecken gezeichnet,
nicht mehr über ein Bild mit 1,5-m-Bildpunkten. Die Kante im Spiel ist die Kante im Vieleck.

Regeln (SB15: Straßenraum ist alles zwischen den Flächen, der Gehweg reicht bis an die Grundstücksgrenze):
  1. Plätze zuerst, dann Grundstücke und Sonderflächen (K['flaechen']); wo zwei sich überlappen, gilt die frühere.
  2. Grundstücke enden am Straßenband (G > 0, so wie der Shader es zeichnet); Überlappungen unter 0,3 m Dicke bleiben (gerade Kante). Was zwischen Grundstück
     und Band liegt, ist Gehweg.
  3. Sonderflächen und Plätze dürfen ins Band nur weiter als FREI_UEBER von einer Fahrbahn (Fußgängerzone, Markt).
  4. Lücken im Block (kein Vieleck, kein Kontakt zum Band) bekommen das Nachbargrundstück mit der längsten gemeinsamen Kante.
  5. Der Shader zeichnet den Boden unter den Formen als Gehweg (Codes in boden.formcodes); die Spiellogik liest die Bodenart unverändert.
Die Körper liegen genau auf dem Geländenetz: Wo das Gelände unter einer Fläche nicht eben ist, wird sie an den Dreiecken des Netzes geschnitten."""
import numpy as np, shapely
from shapely.geometry import Polygon, MultiPolygon, box
from shapely.strtree import STRtree
from skimage import measure

FREI_UEBER = 5.0          # m, wie boden_fein
DUENN = 0.15              # m: Überlappung mit dem Band, die nirgends dicker als 0,3 m ist, wird nicht abgeschnitten (gerade Kante statt Kerbe)
SPALT = 0.8               # m: schmaler als hier ist eine Lücke zwischen zwei Vielecken ein Spalt (Umrisse bis 0,75 m vereinfacht)
STRASSE_NAH = 2.0         # m, wie boden_fein: Bauland ohne Fläche so nah am Band ist Keil (Gehweg), weiter weg eine Lücke im Block
VEREINFACHT = 0.02        # m: größte Abweichung der vereinfachten Bandkante von der Höhenlinie des Abstandsbilds
HEBEN = 0.005             # m über dem Gelände; mit der Streuung (toleranz) höchstens 0,025 m – Markierungen und Grundstücksgrenzen liegen bei 0,035 m darüber

def _rle(q, n):
    a = np.zeros(n * n, np.int32); k = 0
    for t in range(0, len(q), 2): a[k:k + q[t + 1]] = q[t]; k += q[t + 1]
    return a.reshape(n, n)

def band(Fd, S, M, stufe=0.0):
    """Gebiet {Fd > stufe} als Vieleck; Fd ist ein Abstandsbild (Feldeinheiten, S Bildpunkte je Feld), gelesen wie im Shader (bilinear, Bildpunktmitte bei (i+0,5)·M/S)."""
    p = M / S; A = np.pad(Fd.astype(np.float64), 1, constant_values=min(float(Fd.min()), stufe) - 1)
    ringe = [r for r in measure.find_contours(A, stufe) if len(r) >= 4]
    polys = []
    for r in ringe:
        xy = np.c_[(r[:, 1] - 1 + .5) * p, (r[:, 0] - 1 + .5) * p]; q = Polygon(xy)
        if q.area > 1e-6: polys.append((q, shapely.is_ccw(q.exterior)))
    # Außenringe und Löcher am Umlaufsinn trennen: der größte Ring ist ein Außenring
    aussen_ccw = max(polys, key=lambda t: t[0].area)[1]
    aussen = [q for q, c in polys if c == aussen_ccw]; loecher = [q for q, c in polys if c != aussen_ccw]
    baum = STRtree(aussen); zu = {i: [] for i in range(len(aussen))}
    for h in loecher:
        kand = baum.query(h.representative_point(), predicate='within')
        if len(kand): zu[int(min(kand, key=lambda i: aussen[i].area))].append(h.exterior.coords)
    U = shapely.make_valid(MultiPolygon([Polygon(aussen[i].exterior.coords, zu[i]) for i in range(len(aussen))]))
    return shapely.make_valid(U.simplify(VEREINFACHT))           # Punkte der Höhenlinie alle ≤ 1,5 m; gerade Stücke zusammenfassen, Abweichung höchstens VEREINFACHT

def _poly(q):
    return shapely.make_valid(Polygon(q)) if len(q) >= 3 else Polygon()

def formen(K, R, G, pflaster, parkplatz):
    """Liefert [(code, Geometrie)] in Zeichenreihenfolge und Zahlen. R, G: Abstandsbilder wie im Shader."""
    M = K['massstab_m']; S = R.shape[0] // K['w']; z = {}
    B = band(G, S, M); nah = band(R, S, M, -FREI_UEBER / M)                  # Straßenband; Bereich bis FREI_UEBER von einer Fahrbahn
    B_ue = B.intersection(nah)
    code = {x['id']: x['nutzung'] for x in K['grundstuecke']}
    roh = []                                                                       # (code, Vieleck, ist_ueber)
    for pl in K.get('plaetze', []): roh.append((pflaster if pl.get('art') == 'markt' else parkplatz, shapely.union_all([_poly(pl['p'])]), True))
    for f in K.get('flaechen', []): roh.append((code[f['id']], shapely.union_all([_poly(q) for q in f['polys']]), code[f['id']] == 39))
    # 1. frühere gewinnt
    belegt = []; baum_alle = STRtree([r[1] for r in roh]); fertig = []; doppelt = 0.0
    for i, (c, P, ue) in enumerate(roh):
        frueher = [j for j in baum_alle.query(P, predicate='intersects') if j < i]
        if frueher:
            U = shapely.union_all([roh[j][1] for j in frueher]); d = P.intersection(U).area; doppelt += d
            if d > 0: P = P.difference(U)
        fertig.append([c, P, ue])
    z['doppelt_m2'] = round(doppelt, 1)
    # 2./3. am Band schneiden
    im_band = 0.0
    for e in fertig:
        c, P, ue = e; schnitt = B_ue if ue else B
        if P.intersects(schnitt):
            # nur Überlappungen abschneiden, die irgendwo dicker als 2·DUENN sind; dünnere sind Ungenauigkeit der Bandkante – dort gilt die gerade Grundstückskante
            ab = [t for t in _teile(P.intersection(schnitt)) if not t.buffer(-DUENN, join_style='mitre').is_empty]
            if ab: vor = P.area; e[1] = P.difference(shapely.union_all(ab)); im_band += vor - e[1].area
    z['im_band_m2'] = round(im_band, 1)
    # 4. Lücken: schmale Spalten zwischen zwei Vielecken (unter SPALT breit, egal auf welchem Feld) und breite Lücken auf Bauland (Feldart 8), jeweils weiter als
    #    STRASSE_NAH vom Band – sie bekommen das Nachbargrundstück mit der längsten gemeinsamen Kante. Näher am Band ist es der Keil (Gehweg). Was an den Markt
    #    (Pflaster) grenzt, ist Straßenraum (SB15) und bleibt Gehweg.
    T = _rle(K['t'], K['w']); kaesten = []
    for j in range(T.shape[0]):
        r = np.flatnonzero(np.diff(np.r_[0, (T[j] == 8).astype(np.int8), 0]))
        kaesten += [box(a * M, j * M, b * M, (j + 1) * M) for a, b in zip(r[::2], r[1::2])]
    bau = shapely.union_all(kaesten); n_ = K['w'] * M
    frei = box(0, 0, n_, n_).difference(shapely.union_all([e[1] for e in fertig] + [B.buffer(STRASSE_NAH)]))
    duenn = frei.difference(frei.buffer(-SPALT / 2, join_style='mitre').buffer(SPALT / 2, join_style='mitre'))
    baum = STRtree([e[1] for e in fertig])
    spalten = [t for t in _teile(duenn) if len(baum.query(t.buffer(.01), predicate='intersects')) >= 2]   # Spalt nur zwischen zwei Flächen, nicht am Grün, Wasser …
    stuecke = spalten + _teile(frei.intersection(bau).difference(shapely.union_all(spalten)))
    plaetze = shapely.union_all([e[1] for e in fertig if e[0] == pflaster])          # nur der Markt ist Straßenraum (Pflaster); der Basketballplatz ist eine Fläche
    luecke = 0.0; ohne = 0.0; am_platz = 0.0
    for h in stuecke:
        if h.area < 1e-4: continue
        if h.buffer(.01).intersects(plaetze): am_platz += h.area; continue
        kand = [j for j in baum.query(h.buffer(.01), predicate='intersects') if fertig[j][0] != pflaster]   # auch Sonderflächen und Plätze ohne Pflaster (weit vom Band)
        if not kand: ohne += h.area; continue
        j = max(kand, key=lambda j: h.boundary.intersection(fertig[j][1].buffer(.01)).length)
        fertig[j][1] = fertig[j][1].union(h); luecke += h.area
    z['luecke_am_platz_m2'] = round(am_platz, 1)
    z['luecke_m2'] = round(luecke, 1); z['luecke_ohne_nachbar_m2'] = round(ohne, 1)
    return [(c, P) for c, P, _ in fertig if not P.is_empty], dict(z, band=B)

def _teile(P):
    return [q for q in getattr(P, 'geoms', [P]) if isinstance(q, Polygon) and q.area > 1e-6]

def _ebene(q, Z, BR, M):
    """Ausgleichsebene des Geländes unter q: (k, r_max, r_min, bruch) mit y = k0·x + k1·z + k2; Netzpunkte bis M um q herum."""
    H, W = Z.shape; x0, y0, x1, y1 = q.buffer(M).bounds
    i0 = max(int(np.ceil(x0 / M - .5)), 0); i1 = min(int(np.floor(x1 / M - .5)), W - 1)
    j0 = max(int(np.ceil(y0 / M - .5)), 0); j1 = min(int(np.floor(y1 / M - .5)), H - 1)
    w = Z[j0:j1 + 1, i0:i1 + 1].astype(np.float64); jj, ii = np.mgrid[j0:j1 + 1, i0:i1 + 1]
    A_ = np.c_[(ii.ravel() + .5) * M, (jj.ravel() + .5) * M, np.ones(ii.size)]; k_, *_ = np.linalg.lstsq(A_, w.ravel(), rcond=None)
    r = w.ravel() - A_ @ k_
    return k_, float(r.max()), float(r.min()), bool(BR[j0:j1 + 1, i0:i1 + 1].any()), (i0, i1, j0, j1)

def _netz_schnitt(q, BR, M, ij):
    """q an den Dreiecken des Geländenetzes schneiden (Diagonale (i,j)–(i+1,j+1); in Zellen mit Bruchkante vier Viertel mit Diagonale Feldmitte–Ecke)."""
    H, W = BR.shape; i0, i1, j0, j1 = ij; zellen = []
    for j in range(max(j0 - 1, 0), j1 + 1):
        for i in range(max(i0 - 1, 0), i1 + 1):
            ax, ay, bx, by = (i + .5) * M, (j + .5) * M, (i + 1.5) * M, (j + 1.5) * M
            if i + 1 < W and j + 1 < H and (BR[j, i] or BR[j, i + 1] or BR[j + 1, i] or BR[j + 1, i + 1]):
                kx, ky = (i + 1) * M, (j + 1) * M
                for cx, cy in ((ax, ay), (bx, ay), (ax, by), (bx, by)):
                    zellen += [Polygon([(cx, cy), (kx, cy), (kx, ky)]), Polygon([(cx, cy), (kx, ky), (cx, ky)])]
            else:
                zellen += [Polygon([(ax, ay), (bx, ay), (bx, by)]), Polygon([(ax, ay), (bx, by), (ax, by)])]
    return [s_ for t in shapely.intersection(np.array(zellen), q) for s_ in _teile(t)]

def _stuecke(q, Z, BR, M, toleranz, z, tiefe=0):
    """q so lange halbieren, bis das Gelände unter jedem Stück höchstens `toleranz` um seine Ausgleichsebene streut (über und unter) und keine Bruchkante berührt;
    kleiner als zwei Felder und noch nicht eben: am Geländenetz schneiden. Liefert [(ebene oder 0, [Vielecke])]."""
    k_, rmax, rmin, bruch, ij = _ebene(q, Z, BR, M)
    if rmax - rmin <= toleranz and not bruch:
        heb = max(rmax, 0.0) + HEBEN; z['gehoben_max'] = max(z['gehoben_max'], round(heb - rmin, 3))
        return [([round(float(k_[0]), 6), round(float(k_[1]), 6), round(float(k_[2]) + heb, 3)], [q])]
    x0, y0, x1, y1 = q.bounds
    if max(x1 - x0, y1 - y0) <= 2 * M or tiefe > 12:
        z['netz'] += 1; return [(0, _netz_schnitt(q, BR, M, ij))]
    h = box(x0, y0, (x0 + x1) / 2, y1) if x1 - x0 >= y1 - y0 else box(x0, y0, x1, (y0 + y1) / 2)
    aus = []
    for t in (q.intersection(h), q.difference(h)):
        for s_ in _teile(t): aus += _stuecke(s_, Z, BR, M, toleranz, z, tiefe + 1)
    return aus

def dreiecke(liste, Z, BR, M, toleranz=0.02):
    """Körper je Stück: [code, ebene, dreiecke]. ebene = [a, b, c]: Höhe y = a·x + b·z + c (Ausgleichsebene des Geländes, so weit gehoben, dass kein Netzpunkt
    darüber liegt, plus HEBEN). ebene = 0: am Geländenetz geschnitten, die Höhe liest das Spiel je Ecke (hoehe, knapp zur Dreiecksmitte hin)."""
    aus = []; z = dict(teile=0, stuecke_eben=0, netz=0, dreiecke=0, gehoben_max=0.0)
    for c, P in liste:
        for q in _teile(P):
            z['teile'] += 1
            for ebene, vv in _stuecke(q, Z, BR, M, toleranz, z):
                L = []
                for v in vv:
                    for d in shapely.constrained_delaunay_triangles(v).geoms:
                        xy = np.asarray(d.exterior.coords)[:3]
                        if Polygon(xy).area < 1e-6: continue
                        L.extend(np.round(xy.ravel(), 3).tolist()); z['dreiecke'] += 1
                if L: aus.append([int(c), ebene, L]); z['stuecke_eben'] += ebene != 0
    return aus, z

def teststellen(K, liste, Z, BR, M):
    """Die fünf Stellen der Probe (Mitte x, y): Rathaus-Südostecke, Einmündung der Fußgängerzone, Markt (Grünfaden), steilste Fläche, Wendekreis mit den
    meisten Flächen ringsum. Gemeinsam für Prüfung (pruef_formen.py) und Sprungpunkte (welt3.py)."""
    best, hang = 0.0, None
    for c, P in liste:
        for q in _teile(P):
            if q.area < 100 or c == 39: continue
            k_ = _ebene(q, Z, BR, M)[0]; s_ = float(np.hypot(k_[0], k_[1]))
            if s_ > best: best, hang = s_, q.representative_point()
    alle = shapely.union_all([P for _, P in liste])
    wk = max(K['wendekreise'], key=lambda w: alle.intersection(box(w['x'] - 15, w['y'] - 15, w['x'] + 15, w['y'] + 15)).area)
    return {'rathaus_suedost': (1159, 1659), 'einmuendung': (1179, 1662), 'markt_faden': (1180, 1702), 'steilste_flaeche': (hang.x, hang.y), 'wendekreis': (wk['x'], wk['y'])}, round(best * 100, 1)
