# Vorbild: SB17 (Vorschlag, Auftrag 2026-11-18-1705, bauzettel-sonderbauten-k3.md) – Sonderbauten als Rohbau-Körper, je nach einem echten Vorbild.
"""Setzt Sonderbauten in eine Häuser-Datei (Rohbau: Körper mit Satteldach, Schornstein, Mauer). Erste Probe: das Kesselhaus im Werk (Runde 3 nach den Fotos und Antworten des Projektinhabers 18.11., 17:41; Auftrag 2026-11-18-1741).

Aufruf: python3 tools/karte3/sonderbauten.py <haeuser.json> --aus <ordner> [--bahnhof]
Schreibt <ordner>/haeuser.json = Eingabe + Sonderbauten (teil 'sonderbau', Feld 'sonder', 'rolle': haupt, schornstein, mauer, torpfeiler).

Kesselhaus: Vorbild des Projektinhabers (Funktion kesselhaus); Grundstück = östliche Hälfte des Werks (lage.json) mit Tor zur Feldstraße.
Schreibt dazu H['sonder_gelaende'] (Grundstück je Sonderbau, misst pruef_sonder.py) und H['sonder_orte'] (Sprungpunkte, liest haeuser_probe.py).
"""
import json, os, sys, math
import numpy as np

M = 3.0


def kasten(cx, cy, l, b, winkel=0.0):
    c, s = math.cos(winkel), math.sin(winkel)
    return [[round(cx + c * x - s * y, 2), round(cy + s * x + c * y, 2)] for x, y in ((-l / 2, -b / 2), (l / 2, -b / 2), (l / 2, b / 2), (-l / 2, b / 2))]


def achteck(cx, cy, r):
    return [[round(cx + r * math.cos(math.pi / 8 + i * math.pi / 4), 2), round(cy + r * math.sin(math.pi / 8 + i * math.pi / 4), 2)] for i in range(8)]


def gelaende_werk(SR):
    """Hilfsfunktion: Gelände des Werks – Gebiet „Werk“ aus lage.json (400–680 × 1145–1370), nach Osten bis an die Feldstraße (das Tor steht „zur Feldstraße“,
    lage.json), ohne Straßenraum und 0,1 m Abstand dazu (Mauer an der Gehwegkante, 17:41). Dieselbe Fläche misst pruef_sonder.py."""
    from shapely.geometry import box, Point
    A = box(400, 1145, 760, 1370).difference(SR.buffer(.1))
    return next(g for g in getattr(A, 'geoms', [A]) if g.contains(Point(540, 1250)))


def rund(cx, cy, r, n=16):
    """Hilfsfunktion: Kreis als Vieleck."""
    return [[round(cx + r * math.cos(2 * math.pi * i / n), 2), round(cy + r * math.sin(2 * math.pi * i / n), 2)] for i in range(n)]


def halbes_werk(SR):
    """Hilfsfunktion: Grundstück des Kesselhauses = östliche Hälfte des Werks an der Feldstraße (Festlegung 13.11. „halb so groß, rest kann zum Park werden“,
    bestätigt 17:41 „2. Ja“); Schnitt senkrecht, Fläche 50 % (Halbierung auf 1 m²)."""
    from shapely.geometry import box
    W = gelaende_werk(SR); lo, hi = W.bounds[0], W.bounds[2]
    for _ in range(60):
        m = (lo + hi) / 2; a = W.intersection(box(m, 0, 5000, 5000)).area
        if a > W.area / 2: lo = m
        else: hi = m
    G = W.intersection(box(m, 0, 5000, 5000)); return next(g for g in getattr(G, 'geoms', [G]) if g.area > 100), W


def kesselhaus(hoehe, SR):
    """Vorbild: SB17 – Kesselhaus nach den Fotos des Projektinhabers (art/stil/orte/kesselhaus-aussen1/2.jpg vorn, kesselhaus-andere-seite-FREMD.jpg hinten,
    kesselhaus-innen*.jpg innen) und seinen Antworten 18.11., 17:41: „Man sieht von vorne Das Eckdach mit rundem Fenster, den Backsteinturm rechts und den grauen Turm
    links davon. Das Gebäude ist länglich und die Rückseite ist versehen mit den Fenstern und dem Spruch“; Tor 12 m in der Mitte, Mauer 3,5 m an der Gehwegkante,
    Grundstück halb so groß (Rest Park), Höhe wie auf dem Foto. Alles in einem Rahmen am Tor: a = vom Tor ins Werk, r = rechts (wie im Motor).
    Maße vom Foto kesselhaus-aussen2.jpg (Pixel, Traufe 13 m = 535 px) und vom zweiten Prüfer (Runde 3): Halle 14,5 m breit, Giebel 4,2 m hoch (30°); Flügel rechts 7,7 m breit,
    13,5 m flach, 10 m tief; Teil links 7,8 m, Pultdach 10,6 → 13 m; Turm 4 m Durchmesser, 14,5 m hoch; Treppe 6,5 m lang, 9 m hoch; Kopfbau 13 m hinter der Giebelwand, rechts 3 m über den Flügel hinaus (Maß geschätzt, 18:32 „egal“). Eigene Wahl (nicht aus einer Quelle): Kopfbau 22 × 30 m, 9 m hoch (18:32: kleiner und niedriger); Torbogen am Werkstor 4,5 m licht, 1,2 m Sturz; Nebenbau, Werkstatt, Mauerreste nach Lage und Größe geschätzt; Vorplatz 34 m;
    Mauer 0,5 m dick, Torpfeiler 1 × 1 × 4,5 m; Pflaster 6 cm: Zufahrt 6 m breit, Hof 24 × 12 m, zwei Stellplätze 2,5 × 5 m; Walmdach des Anbaus als Satteldach quer (der Motor kann nur Sattel- und Pultdach)."""
    from shapely.geometry import Point, LineString, Polygon
    import shapely as sh
    from shapely.geometry.polygon import orient
    G, W = halbes_werk(SR); G = orient(G, 1.0); ring = G.exterior
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pruef_sonder import front_feld   # dieselbe Bestimmung der Front wie die Prüfung
    C = list(ring.coords); front = front_feld(ring, SR)
    T = front.interpolate(.5, normalized=True); t1, t2 = front.interpolate(front.project(T) - 2), front.interpolate(front.project(T) + 2)
    tx, ty = t2.x - t1.x, t2.y - t1.y; tl = math.hypot(tx, ty); tx, ty = tx / tl, ty / tl
    ax, ay = -ty, tx
    if not G.contains(Point(T.x + ax * 3, T.y + ay * 3)): ax, ay = -ax, -ay                      # a zeigt ins Grundstück
    rx, ry = -ay, ax                                                                             # rechts vom Blick a (Motor: rechts = (−vorn_y, vorn_x))
    P = lambda s_, q_: [round(T.x + ax * s_ + rx * q_, 2), round(T.y + ay * s_ + ry * q_, 2)]
    def rechteck(s0, s1, q0, q1, fase=0.0, ecken=()):
        """Rechteck im Rahmen; fase an den genannten Ecken ('vr' vorn rechts, 'vl', 'hr', 'hl')."""
        e = {'vl': (s0, q0), 'vr': (s0, q1), 'hr': (s1, q1), 'hl': (s1, q0)}; out = []
        for nm, nach in (('vl', 'vr'), ('vr', 'hr'), ('hr', 'hl'), ('hl', 'vl')):
            (sa, qa), (sb, qb) = e[nm], e[nach]
            if nm in ecken:
                ds, dq = (1 if sb > sa else -1 if sb < sa else 0), (1 if qb > qa else -1 if qb < qa else 0)
                ps, pq = {'vl': (1, 0), 'vr': (0, -1), 'hr': (-1, 0), 'hl': (0, 1)}[nm]
                out += [P(sa + ps * fase, qa + pq * fase), P(sa + ds * fase, qa + dq * fase)]
            else: out.append(P(sa, qa))
        return out
    def kreis(s_, q_, r_, n=16): return [P(s_ + r_ * math.cos(2 * math.pi * i / n), q_ + r_ * math.sin(2 * math.pi * i / n)) for i in range(n)]
    S = []; zc = hoehe(*P(52, 0))
    def k(rolle, p, unten, oben, art, **kw):
        S.append(dict(haus='S-Kesselhaus', sonder='Kesselhaus', teil='sonderbau', rolle=rolle, p=p, unten=round(unten, 2), oben=round(oben, 2), stock=kw.pop('stock', 1),
                      art=art, dach=kw.pop('dach', 'flach'), viertel='Werk', bausatz='Einzelstück: Kesselhaus', k=1, nutzung=0, grund=None, block=None, **kw))
    BH = 7.25                                                                                    # halbe Hallenbreite (14,5 m)
    A_ = [round(ax, 4), round(ay, 4)]; R_ = [round(rx, 4), round(ry, 4)]; KB = 53.0                # KB: Kopfbau beginnt 13 m hinter der Giebelwand (rueckseite2-eigen.png: Flügel 10 m + Schornstein 3 m)
    # Hof mit Zufahrt vom Tor und zwei Stellplätzen (architektur.md §5 „Hof, Zufahrt“; 12.11. „2 Plätze“): flache Pflasterflächen, 6 cm
    k('boden', rechteck(.6, 22.0, -3.0, 3.0), hoehe(*P(11, 0)), hoehe(*P(11, 0)) + .06, 'stuetzmauer', dach='flach', art_boden='Zufahrt')
    k('boden', rechteck(22.0, 34.0, -12.0, 12.0), zc, zc + .06, 'stuetzmauer', dach='flach', art_boden='Hof')
    for q0 in (-11.5, -8.8):
        k('boden', rechteck(27.0, 32.0, q0, q0 + 2.5), zc + .06, zc + .08, 'gelaender', dach='karo', art_boden='Stellplatz')
    # Halle: Satteldach, First auf das Tor (Giebel mit Rundfenster vorn), Traufe 13 m, 30° → First 17,2 m; hinten an den Kopfbau
    k('haupt', rechteck(40, KB, -BH, BH), zc, zc + 13.0, 'kesselhaus', stock=2, dach='grau', f=1, fr=A_, fn=30.0, rundfenster='Giebel vorn',
      wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=2, innen='Maschinenhalle: Dampfmaschine mit Schwungrad und Generator, Empore über Eck auf Säulen, Schalttafelwand (Fotos kesselhaus-innen*.jpg)')
    # vor dem Giebel: Anbau über die ganze Hallenbreite, rotes Dach, grüne Türen (Foto vorn, Traufe etwa 5,6 m)
    k('anbau', rechteck(34, 40, -BH, BH), zc, zc + 5.6, 'kesselhaus', dach='rot', f=1, fr=R_, fn=30.0, tuer=P(34, 1.5))
    # rechts: Flügel mit hoher Fensterwand, flach, bündig mit der Giebelwand, Ecke vorn rechts abgeschrägt, bis an den Kopfbau (rueckseite2-eigen.png);
    # kleines Dach mit Oberlicht dahinter (aussen2.jpg; Pyramide → im Rohbau kleines Satteldach)
    k('fluegel', rechteck(40, KB, BH, 15.0, 2.0, ('vr',)), zc, zc + 13.5, 'kesselhaus', fensterwand=True)
    k('oberlicht', rechteck(46.0, 49.0, 9.0, 12.0), zc + 13.5, zc + 14.8, 'kesselhaus', dach='braun', f=1, fr=A_, fn=45.0)
    # Schornstein außen an der Flügelwand in der Ecke zum Kopfbau (Festlegung 13.11., 1:24; rueckseite2-eigen.png: Gesims läuft hinter ihm weiter), mit Blechhaube
    k('schornstein', kreis(51.4, 16.3, 1.3), zc, zc + 25.0, 'backstein')
    k('schornstein', kreis(51.4, 16.3, 1.6), zc + 25.0, zc + 25.4, 'blech')
    # Außentreppe als Stahlgerüst längs der Flügelwand bis an den Schornstein (rueckseite2-eigen.png): 6,5 × 2,5 m, 9 m hoch, Podeste auf 3, 6, 9 m
    for s_, q_ in ((43.5, 15.0), (49.8, 15.0), (43.5, 17.3), (49.8, 17.3)):
        k('treppe', rechteck(s_, s_ + .2, q_, q_ + .2), zc, zc + 9.0, 'gelaender')
    for h_ in (3.0, 6.0, 9.0):
        k('treppe', rechteck(43.5, 50.0, 15.0, 17.5), zc + h_ - .15, zc + h_, 'gelaender', schwebend=True)
    # links: niedrigerer Teil mit rotem Pultdach zur Halle (aussen2.jpg: Traufe etwa 10,6 m, an der Halle etwa 13 m), kleiner Kamin mit Haube;
    # davor der graue Rundturm aus Beton (Mitte q −11, 4 m Durchmesser, 14,5 m; links davon bleibt ein Stück des linken Teils sichtbar)
    k('anbau', rechteck(40, KB, -15.0, -BH), zc, zc + 10.6, 'kesselhaus', dach='rot', f=2, fr=A_, fh=R_, fn=17.2)
    k('kamin', kreis(44.0, -13.6, .45, 12), zc + 10.6, zc + 12.8, 'kesselhaus')
    k('kamin', kreis(44.0, -13.6, .7, 12), zc + 12.8, zc + 13.1, 'blech')
    k('turm', kreis(38.2, -11.0, 2.0), zc, zc + 14.5, 'beton')
    # hinten: Kopfbau, flach, niedriger als die Halle (18:32 „die Halle dahinter ist viel zu groß, vor allem zu hoch“): 22 × 30 m, 9 m; reicht rechts 3 m über den Flügel hinaus (rueckseite1/2-eigen.png);
    # Rückseite mit abgeschrägten Ecken und Spruchband (17:47: „Taubtrüber Ginst am Musenhain“)
    k('kopfbau', rechteck(KB, 75, -12.0, 18.0, 2.5, ('hr', 'hl')), zc, zc + 9.0, 'kesselhaus', spruchband=True, spruch='Taubtrüber Ginst am Musenhain', fensterwand=True)
    # daneben (vom Hof hinten gesehen links): Torbogen 1925 direkt an der Ecke des Kopfbaus (Mauer mit Bogenöffnung 3 m, 3,6 m licht) und gelber Backstein-Nebenbau
    k('nebenbau', rechteck(60, 76, 21.0, 30.0), zc, zc + 5.0, 'gelbklinker', dach='rot', f=1, fr=A_, fn=35.0)   # unter dem Kopfbau (andere-seite-FREMD.jpg: Traufe etwa auf Höhe des Bogens)
    k('torbogen', rechteck(70.0, 71.0, 18.0, 21.0), zc + 3.6, zc + 5.2, 'mauer', schwebend=True, name='1925')
    # Werkstatt hinten links; Mauerreste im Garten (überwachsen)
    k('werkstatt', rechteck(62, 74, -27.0, -17.0), zc, zc + 4.5, 'backstein')
    for s_, q_, l_, b_ in ((96, -30, 9, .6), (104, 24, .6, 7), (60, -44, 6, .6)):
        k('mauerrest', rechteck(s_, s_ + l_, q_, q_ + b_), hoehe(*P(s_, q_)), hoehe(*P(s_, q_)) + 1.2, 'mauer')
    # Werksmauer 3,5 m an der Gehwegkante (Grundstücksgrenze), 0,5 m dick nach innen; Tor 12 m in der Mitte der Front, Torpfeiler 1 × 1 m, 4,5 m
    L = ring.length; sT = ring.project(T); gap = (sT - 6.0, sT + 6.0); d = .5; H_M = 3.5; pos = 0.0
    for (x0, y0), (x1, y1) in zip(C, C[1:]):
        l = math.hypot(x1 - x0, y1 - y0)
        if l < .01: continue
        ux, uy = (x1 - x0) / l, (y1 - y0) / l; nx, ny = -uy * d, ux * d
        teile = [(0.0, l)]; tor = False
        a0, a1 = gap[0] - pos, gap[1] - pos
        if a1 > 0 and a0 < l: teile = [(0.0, max(0.0, a0)), (min(l, a1), l)]; tor = True
        for s0, s1 in teile:
            if s1 - s0 < .3: continue
            q = [[x0 + ux * s0, y0 + uy * s0], [x0 + ux * s1, y0 + uy * s1], [x0 + ux * s1 + nx, y0 + uy * s1 + ny], [x0 + ux * s0 + nx, y0 + uy * s0 + ny]]
            zm = hoehe(x0 + ux * (s0 + s1) / 2, y0 + uy * (s0 + s1) / 2)
            k('mauer', [[round(x, 2), round(y, 2)] for x, y in q], zm, zm + H_M, 'mauer', **({'tor_seite': True} if tor else {}))
        pos += l
    zt = hoehe(T.x, T.y)
    for sg, e in ((-1, gap[0]), (1, gap[1])):
        E_ = ring.interpolate(e % L)                                                             # Pfeiler innen an der Grenze, außerhalb der Lücke
        if Point(E_.x + tx, E_.y + ty).distance(T) > Point(E_.x - tx, E_.y - ty).distance(T): qx, qy = E_.x + ax * .5 + tx * .5, E_.y + ay * .5 + ty * .5
        else: qx, qy = E_.x + ax * .5 - tx * .5, E_.y + ay * .5 - ty * .5
        k('torpfeiler', [[round(qx + c1 * tx * .5 + c2 * ax * .5, 2), round(qy + c1 * ty * .5 + c2 * ay * .5, 2)] for c1, c2 in ((-1, -1), (1, -1), (1, 1), (-1, 1))],
          zt, zt + 5.7, 'mauer')
    pf = [Polygon(q['p']) for q in S if q['rolle'] == 'torpfeiler']                                     # Torbogen über dem Werkstor mit Namen (18:32 „auf jeden Fall mit Torbogen und Name“)
    k('torbogen', [[round(x, 2), round(y, 2)] for x, y in sh.union_all(pf).convex_hull.exterior.coords[:-1]], zt + 4.5, zt + 5.7, 'mauer', schwebend=True, name='Hörma und Söhne')
    blick = lambda vx, vy: round(math.atan2(vx, -vy), 4)                                        # Motor: vorn = (sin b, −cos b)
    orte = [dict(n='vor dem Tor', x=round(T.x - ax * 3, 1), z=round(T.y - ay * 3, 1), blick=blick(ax, ay), was='Blick ins Werk: Giebel mit Rundfenster, Turm links, Schornstein rechts'),
            dict(n='hinten', x=P(112, -6)[0], z=P(112, -6)[1], blick=blick(-ax, -ay), was='Blick auf die Rückseite: Kopfbau mit Fensterwand und Spruchband, links Torbogen 1925 und gelber Nebenbau'),
            dict(n='im Garten', x=P(70, -60)[0], z=P(70, -60)[1], blick=blick(rx, ry), was='Blick von der Seite: länglicher Bau, Turm, Flügel, Schornstein')]
    return S, [[round(x, 2), round(y, 2)] for x, y in G.exterior.coords[:-1]], orte


def bahnhof(hoehe, krone):
    """Vorbild: SB17 – Bahnhof nach Dresden-Neustadt (Empfangsgebäude an der Straße am Fuß der hoch liegenden Gleise, Mittelhalle zwischen zwei Flügeln, zwei
    Eingänge, eine Bahnsteighalle oben; en.wikipedia.org, Dresden-Neustadt station), halb so groß (Faktor 0,565: Front 100 m statt 177 m, Halle 82 m statt 146 m),
    Backstein wie Stralsund Hbf 1905 (Fragerunde 18.11., 19:52–20:04: Backstein; Mittelhalle vortretend, 14–15 m; zwei Mittelbahnsteige, Damm etwa 38 m; zwei
    Eingänge in der Mittelhalle; Damm schräg verjüngt; eine große Halle).
    Eigene Wahl (keine Quelle, im Bauzettel): Bahnsteigdamm 1052–1090, an den Enden auf die 10 m der Fernbahn (1070–1080) verjüngt (x 950 → 995 und 1115 → 1155,
    so lang, wie das Bahngelände reicht – echte Weichenstraßen wären rund 150 m lang); Geländer an der Nordkante;
    Gleisachsen 1055,0 / 1064,9 / 1069,4 / 1079,3 (3 m vom Dammrand, Abstand der Gleise 4,5 m, 3,7 m vom Gleis 1079,3 zur Gebäudewand), Bahnsteigkante 1,7 m von der Achse, Bahnsteige 6,5 m breit und 120 m lang
    (x 995–1115), 0,76 m über dem Gleisbett (Gleise im Rohbau als Gleisbett-Oberfläche des Damms); Halle 82 × 27,5 m (x 1012–1094, über beiden Bahnsteigen), 7 m
    frei über dem Bahnsteig, 20°, Stützen alle 15 m auf den Bahnsteigen; Mittelhalle 29 × 15 m, Traufe 11 m, 15° (First 14,9 m), Giebel zum Vorplatz, Eingänge
    bei x 1046 und 1060; Flügel 35,5 × 10 m, 5 m hinter der Front der Mittelhalle, Traufe 9 m, 30°; Empfangsgebäude steht mit 7 m im Damm (Räume unter dem
    Gleisfeld, hinter dem südlichen Gleis; das Bahngelände ist zwischen den Straßen nur 46 m breit). Rohbau: keine Tunnel, keine Treppen zu den Bahnsteigen."""
    S = []
    def k(rolle, p, unten, oben, art, **kw):
        S.append(dict(haus='S-Bahnhof', sonder='Bahnhof', teil='sonderbau', rolle=rolle, p=[[round(x, 2), round(y, 2)] for x, y in p], unten=round(unten, 2), oben=round(oben, 2),
                      stock=kw.pop('stock', 1), art=art, dach=kw.pop('dach', 'flach'), viertel='Bahngelände', bausatz='Einzelstück: Bahnhof', k=1, nutzung=0, grund=None, block=None, **kw))
    R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
    zb = min(hoehe(x, y) for x in range(960, 1151, 10) for y in (1052, 1090)) - .3
    k('bahnsteigdamm', [[950, 1070], [995, 1052], [1115, 1052], [1155, 1070], [1155, 1080], [1115, 1090], [995, 1090], [950, 1080]], zb, krone, 'stuetzmauer', dach='gleis')
    k('gelaender', R(995, 1052.05, 1115, 1052.15), krone, krone + 1.0, 'gelaender', schwebend=True)          # Geländer an der Nordkante (zweiter Prüfer Runde 2, Befund 3)
    bk = krone + .76
    k('bahnsteig', R(995, 1056.7, 1115, 1063.2), krone, bk, 'bahnsteig')
    k('bahnsteig', R(995, 1071.1, 1115, 1077.6), krone, bk, 'bahnsteig')
    k('halle', R(1012, 1053.0, 1094, 1081.0), bk + 7.0, bk + 7.4, 'stationsdach', dach='grau', schwebend=True, f=1, fr=[1.0, 0.0], fn=20.0)
    for x in range(1015, 1092, 15):
        for y in (1059.95, 1074.35):
            k('stuetze', R(x - .2, y - .2, x + .2, y + .2), bk, bk + 7.0, 'stuetze')
    zs = hoehe(1053, 1094)
    k('empfang', R(1003, 1083.0, 1038.5, 1093), zs, zs + 9.0, 'backstein', dach='grau', f=1, fr=[1.0, 0.0], fn=30.0, stock=2)
    k('empfang', R(1067.5, 1083.0, 1103, 1093), zs, zs + 9.0, 'backstein', dach='grau', f=1, fr=[1.0, 0.0], fn=30.0, stock=2)
    k('mittelhalle', R(1038.5, 1083.0, 1067.5, 1098), zs, zs + 11.0, 'backstein', dach='grau', f=1, fr=[0.0, 1.0], fn=15.0, tuer=[1046.0, 1098.0], tueren=[[1046.0, 1098.0], [1060.0, 1098.0]])
    orte = [dict(n='Vorplatz', x=1053.0, z=1150.0, blick=0.0, was='Blick vom Vorplatz auf Empfangsgebäude, Damm und Bahnsteighalle'),
            dict(n='an der Bahnparallele', x=965.0, z=1106.0, blick=round(math.atan2(1, -.25), 4), was='Blick die Front entlang nach Osten')]
    return S, orte


if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    H = json.load(open(a[0])); Z = np.load('art/karte3/l3/hoehe.npy')
    from shapely.geometry import Polygon, MultiPolygon
    import shapely
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]))
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    S_, gel, orte = kesselhaus(hoehe, SR)
    H['koerper'] = [k for k in H['koerper'] if k.get('teil') != 'sonderbau'] + S_
    H['sonder_gelaende'] = {'Kesselhaus': gel}; H['sonder_orte'] = {'Kesselhaus': orte}
    if '--bahnhof' in a:                                                                         # Probe Bahnhof (Auftrag 2026-11-18-1847), noch nicht in der Stadt
        import pruef_sonder as PS_
        SB, ob = bahnhof(hoehe, PS_.dammkrone('art/karte3/l3/karte.json'))
        H['koerper'] += SB; H['sonder_orte']['Bahnhof'] = ob; H['ersetzt'] = ['Bahnhof']     # der Platzhalter-Kasten „Bahnhof“ aus gen.py fällt in der Spieldatei weg
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('Sonderbauten: %d Körper (%s)' % (sum(1 for k in H['koerper'] if k.get('teil') == 'sonderbau'), ', '.join(sorted({k['sonder'] for k in H['koerper'] if k.get('teil') == 'sonderbau'}))))
