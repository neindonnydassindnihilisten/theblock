# Vorbild: SB17 (Vorschlag, Auftrag 2026-11-18-1705, bauzettel-sonderbauten-k3.md) – Sonderbauten als Rohbau-Körper, je nach einem echten Vorbild.
"""Setzt Sonderbauten in eine Häuser-Datei (Rohbau: Körper mit Satteldach, Schornstein, Mauer). Erste Probe: das Kesselhaus im Werk (Runde 2 nach dem zweiten Prüfer: Vorbild des Projektinhabers, F62).

Aufruf: python3 tools/karte3/sonderbauten.py <haeuser.json> --aus <ordner>
Schreibt <ordner>/haeuser.json = Eingabe + Sonderbauten (teil 'sonderbau', Feld 'sonder', 'rolle': haupt, schornstein, mauer, torpfeiler).

Kesselhaus: Vorbild des Projektinhabers (Funktion kesselhaus); Lage „Kesselhaus mit Garten“ (540, 1250) und Tor zur Feldstraße aus lage.json.
  Eigene Wahl (im Bauzettel genannt, nicht aus einer Quelle): Mauer 2,5 m hoch, 0,5 m dick; Traufe 9,8 m und Neigung 22° (ergibt First 14 m); Maße der Anbauten und des Turms
  aus den Fotos geschätzt; Schornstein 2,6 m Durchmesser; Dächer grau und rot.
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
    lage.json), ohne Straßenraum und 0,5 m Abstand dazu. Dieselbe Fläche misst pruef_sonder.py."""
    from shapely.geometry import box, Point
    A = box(400, 1145, 760, 1370).difference(SR.buffer(.5))
    return next(g for g in getattr(A, 'geoms', [A]) if g.contains(Point(540, 1250)))


def rund(cx, cy, r, n=16):
    """Hilfsfunktion: Kreis als Vieleck."""
    return [[round(cx + r * math.cos(2 * math.pi * i / n), 2), round(cy + r * math.sin(2 * math.pi * i / n), 2)] for i in range(n)]


def kesselhaus(hoehe, SR):
    """Vorbild: SB17 – Kesselhaus nach den Festlegungen des Projektinhabers (entscheidungen.md 11.11., 22:40–23:20; Fotos art/stil/orte/kesselhaus-*):
    Hallenbau etwa 30 × 20 m (Karte 2: 30 × 21 m = ganze Felder), 12–14 m hoch, abgeschrägte Ecken, flacher Giebel; Schauseite (Giebel) mit niedrigem Anbau und rotem
    Ziegeldach, daneben ein grauer runder Betonturm; Rückseite: runder roter Backstein-Schornstein direkt am Gebäude (etwa 25 m) mit Blechhaube, niedriger Anbau mit Ziegeldach;
    Mauer mit einem Tor (Torbogen) zur Feldstraße. Die Schauseite zeigt zum Tor (Osten)."""
    S = []; cx, cy = 540.0, 1250.0; L, B, TRAUFE, NEIGUNG, FASE = 30.0, 21.0, 9.8, 22.0, 2.0
    z = hoehe(cx, cy)
    def k(rolle, p, unten, oben, art, **kw):
        S.append(dict(haus='S-Kesselhaus', sonder='Kesselhaus', teil='sonderbau', rolle=rolle, p=p, unten=round(unten, 2), oben=round(oben, 2), stock=kw.pop('stock', 1),
                      art=art, dach=kw.pop('dach', 'flach'), viertel='Werk', bausatz='Einzelstück: Kesselhaus', k=1, nutzung=0, grund=None, block=None, **kw))
    x0, x1, y0, y1 = cx - L / 2, cx + L / 2, cy - B / 2, cy + B / 2
    halle = [[x0 + FASE, y0], [x1 - FASE, y0], [x1, y0 + FASE], [x1, y1 - FASE], [x1 - FASE, y1], [x0 + FASE, y1], [x0, y1 - FASE], [x0, y0 + FASE]]   # abgeschrägte Ecken
    first_ueber = min(7, B / 2 * math.tan(math.radians(NEIGUNG)))       # so rechnet der Motor das Satteldach (welt_motor.html: r = min(7, tiefe/2·tan))
    k('haupt', halle, z, z + TRAUFE, 'kesselhaus', stock=2, dach='grau', f=1, fr=[1.0, 0.0], fn=NEIGUNG, first_ueber=round(first_ueber, 2),
      dachp=kasten(cx, cy, L - 2 * FASE, B), wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=2)
    # Schauseite (Osten): niedriger Anbau mit rotem Ziegeldach vor dem Giebel (Foto „vorne“), grauer runder Betonturm an der Nordseite
    k('anbau', kasten(x1 + 3.0, cy + 2.0, 6.0, 14.0), z, z + 4.5, 'kesselhaus', dach='rot', f=1, fr=[0.0, 1.0], fn=30.0, tuer=[x1 + 6.0, cy])   # Eingang: grüne Türen im Anbau (Foto „vorne“)
    k('turm', rund(x1 - 4.0, y0 - 2.0, 2.0), z, z + 13.0, 'beton')
    # Rückseite (Westen): runder Backstein-Schornstein direkt am Gebäude mit Blechhaube, daneben der niedrige Anbau mit Ziegeldach
    sx, sy = x0 - 1.3, cy - 5.0
    k('schornstein', rund(sx, sy, 1.3), z, z + 25.0, 'backstein')
    k('schornstein', rund(sx, sy, 1.6), z + 25.0, z + 25.4, 'blech')
    k('anbau', kasten(x0 - 3.5, cy + 4.5, 7.0, 12.0), z, z + 5.5, 'kesselhaus', dach='rot', f=1, fr=[0.0, 1.0], fn=30.0)
    # Werksmauer innen an der Grenze des Geländes, ein Torbogen zur Feldstraße (Tor 3 m breit, 3,6 m licht – architektur.md Abschnitt 1)
    from shapely.geometry.polygon import orient
    G = orient(gelaende_werk(SR), 1.0); C = list(G.exterior.coords); d = 0.5; H_M = 2.5; ty, tb = 1255.0, 3.0
    for (ax, ay), (bx, by) in zip(C, C[1:]):
        l = math.hypot(bx - ax, by - ay)
        if l < .3: continue
        ux, uy = (bx - ax) / l, (by - ay) / l; nx, ny = -uy * d, ux * d                                   # links = innen (Rand gegen den Uhrzeigersinn)
        stuecke = [(0.0, l)]; tor = False
        if abs(ux) < .5 and min(ay, by) <= ty <= max(ay, by) and (ax + bx) / 2 > 640:                    # Ostrand an der Feldstraße: Tor aussparen
            t_ = (ty - ay) / uy; stuecke = [(0.0, t_ - tb / 2), (t_ + tb / 2, l)]; tor = True; tx_, ty_ = ax + ux * t_ + nx / 2, ay + uy * t_ + ny / 2; tu = (ux, uy, nx, ny)
        for s0, s1 in stuecke:
            if s1 - s0 < .3: continue
            p = [[ax + ux * s0, ay + uy * s0], [ax + ux * s1, ay + uy * s1], [ax + ux * s1 + nx, ay + uy * s1 + ny], [ax + ux * s0 + nx, ay + uy * s0 + ny]]
            zm = hoehe(ax + ux * (s0 + s1) / 2, ay + uy * (s0 + s1) / 2)
            k('mauer', [[round(x, 2), round(y, 2)] for x, y in p], zm, zm + H_M, 'mauer', **({'tor_seite': True} if tor else {}))
    ux, uy, nx, ny = tu; zt = hoehe(tx_, ty_)
    ix, iy = nx / d, ny / d; bx_, by_ = tx_ - nx / 2, ty_ - ny / 2                                       # Grenzpunkt des Tors, Einheit nach innen
    for sg in (-1, 1):                                                                                   # Torbogen: zwei Pfeiler 0,8 m (innen an der Grenze), Sturz von 3,6 bis 4,6 m
        px, py = bx_ + ux * sg * (tb / 2 + .4) + ix * .4, by_ + uy * sg * (tb / 2 + .4) + iy * .4
        k('torpfeiler', kasten(px, py, .8, .8), zt, zt + 4.6, 'mauer')
    k('torbogen', [[round(bx_ + ux * sg * (tb / 2 + .8) + ix * f_, 2), round(by_ + uy * sg * (tb / 2 + .8) + iy * f_, 2)] for sg, f_ in ((-1, .02), (1, .02), (1, .8), (-1, .8))],
      zt + 3.6, zt + 4.6, 'mauer', schwebend=True, name='Hörma und Söhne')
    return S


if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    H = json.load(open(a[0])); Z = np.load('art/karte3/l3/hoehe.npy')
    from shapely.geometry import Polygon, MultiPolygon
    import shapely
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]))
    def hoehe(x, y): return float(Z[min(Z.shape[0] - 1, max(0, int(y / M))), min(Z.shape[1] - 1, max(0, int(x / M)))])
    H['koerper'] = [k for k in H['koerper'] if k.get('teil') != 'sonderbau'] + kesselhaus(hoehe, SR)
    json.dump(H, open(os.path.join(aus, 'haeuser.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('Sonderbauten: %d Körper (Kesselhaus)' % sum(1 for k in H['koerper'] if k.get('teil') == 'sonderbau'))
