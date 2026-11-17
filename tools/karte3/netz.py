# THE BLOCK – Karte 3, Schritt 3: Nebenstraßen und Blöcke (Bauzettel docs/plan/bauzettel-karte3-schritt3.md, Okay 14.11.2026, 18:06).
# Vorbild: SB2, SB3, SB4 (Netz und Blöcke), SB11 (Sonderflächen) – docs/plan/stadtbau-regeln.md
# Wird von gen.py aufgerufen, nachdem die Hauptstraßen und das Wasser in den Feldern stehen. Ergebnis: neue Straßen (Linien in Metern) mit Klasse und Breite.
# Verfahren „Teilen statt Raster“ (strassenbau.md 4b, in Karte 2 bewährt): Jede freie Fläche eines Viertels wird quer zu ihrer längeren Seite geteilt, bis sie das
# Zielmaß des Viertels hat. Jede Teilung ist eine Straße von Straße zu Straße (S1); das letzte Stück schwenkt rechtwinklig auf die Zielstraße ein (S3);
# die Lage einer Teilung wird so verschoben, dass ihre Enden auf eine bestehende Einmündung treffen oder mindestens 42 m davon weg liegen (S5, S6).
# Feste Teile kommen aus der Lage: Markt, Torstraßen, Wallgasse (lage.json, feste_strassen). Die Platte bekommt je eine Ringstraße mit Anschlüssen.
import math, os
DEBUG = bool(os.environ.get('NETZ_DEBUG'))
DEBUG_AT = tuple(float(v) for v in os.environ['NETZ_AT'].split(',')) if os.environ.get('NETZ_AT') else None
import numpy as np
from scipy import ndimage as ndi

BREITE = dict(sammel=(7.5, 3.0), wohn=(6.0, 2.5), gasse=(4.0, 1.5), weg=(0.0, 1.5), fuss=(0.0, 4.0))     # fuss: Fußgängerzone, gepflastert über die ganze Breite (Breite je Straße)
MUSTER = {   # Abstand der Straßen (lang × kurz, Meter), Klasse, Winkelstreuung (Grad); Werte aus dem Bauzettel, Tabelle „Was gebaut wird“
    'Altstadt': dict(tl=50, ts=38, kl='gasse', streu=4, einbahn=True, ausrichten=True, richtung=(1.0, 0.0)),   # Hansestadt: Gassen parallel und quer zum Hafen (Rostock, Stralsund, Wismar)
    'Hafenvorstadt mit der Meile': dict(tl=75, ts=62, kl='wohn', streu=0, ausrichten=True),
    'Ostvorstadt': dict(tl=125, ts=64, kl='wohn', streu=0, ausrichten=True, enden=('gruen',)),
    'Nordvorstadt': dict(tl=125, ts=64, kl='wohn', streu=0, ausrichten=True, enden=('gruen',)),
    'Bahnhofsviertel': dict(tl=120, ts=82, kl='wohn', streu=0, ausrichten=True, enden=('gruen',)),
    'Hafen West': dict(tl=160, ts=100, kl='sammel', streu=0, ausrichten=True, enden=('kai',)),
    'Gewerbe am Güterbahnhof': dict(tl=140, ts=90, kl='sammel', streu=0, ausrichten=True, enden=('gleis',)),
    'Kleingärten West': dict(tl=80, ts=45, kl='weg', streu=0, ausrichten=True),     # Wege rechtwinklig zu den Straßen am Rand (Meldung 23:38)
    'Kleingärten Ost': dict(tl=80, ts=45, kl='weg', streu=0, ausrichten=True),
    'Brache': dict(tl=220, ts=160, kl='weg', streu=8),
    'Platte West': dict(tl=260, ts=200, kl='weg', streu=0),          # Wohnwege zwischen den Höfen innerhalb der Ringstraße
    'Platte Ost': dict(tl=260, ts=200, kl='weg', streu=0),
}
# Zielgrößen der Blöcke je Viertel (ha), aus dem Bauzettel; Altstadt seit 19:23 mit 30 m Knotenabstand. Prüfer (K5) und Sonderflächen lesen diese Tabelle.
ZIEL = {'Altstadt': (.06, .5), 'Hafenvorstadt mit der Meile': (.2, .9), 'Ostvorstadt': (.3, 1.1), 'Nordvorstadt': (.3, 1.1),
        'Bahnhofsviertel': (.4, 1.4), 'Platte West': (1.5, 9), 'Platte Ost': (1.5, 9), 'Hafen West': (.6, 3.0), 'Gewerbe am Güterbahnhof': (.5, 3.0)}
# Sonderflächen (Lieferung A): feste Flächen aus der Lage (lage.json, sonderflaechen). Fläche des Grundstücks nach Vorbild (ha) – Planbild, Generator und Prüfer lesen diese Tabelle.
# Rathaus am Markt 0,15–0,4; Hauptkirche mit Kirchhof 0,5–1,2; Stadtmuseum 0,3–0,8; Hospital mit Hof 0,35–0,8; Flohmarkt-Hof 0,2–0,5; Kaserne 5–10; Bezirkskrankenhaus 3–6; Fabrik um 1900 1,2–3
SONDER_FLAECHE = {'Rathaus': (.15, .4), 'Kirche mit Kirchhof': (.5, 1.2), 'Museum': (.3, .8), 'Hospital (Stift)': (.35, .8), 'Flohmarkt': (.2, .5),
                  'ehemalige Kaserne': (5, 10), 'Krankenhaus': (3, 6), 'ehemalige Fabrik': (1.2, 3.0)}
PLATTE = ('Platte West', 'Platte Ost'); RING_ABSTAND = 52.0
RADIUS = dict(sammel=18.0, wohn=18.0, gasse=18.0, weg=8.0)          # Wege: Bogen 8 m statt Knick (Meldung 23:20)          # S16: Kurven außer Schnell- und Hauptstraße mindestens 6 Felder (18 m) Radius
WENDE_R = dict(sammel=12.5, wohn=11.0, gasse=11.0)         # Wendekreis (Fahrbahn, Radius): 22 m Durchmesser für Müllwagen (Halle), 25 m für Lastzug/Wendeschleife (Landkreis Potsdam-Mittelmark)
EINSCHWENK = 22.0                                          # letztes Stück rechtwinklig auf die Zielstraße (S3); lang genug für den Bogen davor (S16)


def glaetten(p, R):
    # Hilfsfunktion (Kurvenbögen S16, strassenbau.md)
    """Ersetzt jede Ecke über 2° durch einen Kreisbogen mit Radius R (S16); bei zu kurzen Schenkeln kleinerer Radius (der Prüfer meldet es). Geschlossene Ringe bleiben geschlossen."""
    zu = len(p) > 3 and math.dist(p[0], p[-1]) < 1e-6
    P = [np.array(q, float) for q in (p[:-1] if zu else p)]; n = len(P); out = []
    for k in range(n):
        if not zu and k in (0, n - 1): out.append(P[k]); continue
        a, b, c = P[k - 1], P[k], P[(k + 1) % n]; u1 = b - a; u2 = c - b; l1 = np.linalg.norm(u1); l2 = np.linalg.norm(u2)
        if l1 < 1e-6 or l2 < 1e-6: out.append(b); continue
        t1, t2 = u1 / l1, u2 / l2; th = math.acos(max(-1.0, min(1.0, float(t1 @ t2))))
        if th < math.radians(2): out.append(b); continue
        lim1 = l1 if (not zu and k - 1 == 0) else l1 / 2; lim2 = l2 if (not zu and k + 1 == n - 1) else l2 / 2
        tl = R * math.tan(th / 2); lim = min(lim1, lim2)
        R_ = R if tl <= lim else lim / math.tan(th / 2); tl = min(tl, lim)
        p1 = b - t1 * tl; sgn = 1.0 if (t1[0] * t2[1] - t1[1] * t2[0]) > 0 else -1.0; n1 = np.array([-t1[1], t1[0]]) * sgn
        steps = max(1, min(int(math.ceil(math.degrees(th) / 10)), int(R_ * th / 3)))      # Sehnen mindestens 3 m (Rundung auf 0,1 m verfälscht kürzere)
        for i in range(steps + 1):
            ph = th * i / steps; out.append(p1 + R_ * (math.sin(ph) * t1 + (1 - math.cos(ph)) * n1))
    if zu: out.append(out[0])
    return [[float(q[0]), float(q[1])] for q in out]


def _knicke(p):
    """Ecken über 20° der rohen Linie mit dem Bereich, in dem nichts münden darf (S3): 14 m oder Bogenlänge + 6 m."""
    out = []; zu = len(p) > 3 and math.dist(p[0], p[-1]) < 1e-6; Q = p[:-1] if zu else p; n = len(Q)
    for k in (range(n) if zu else range(1, n - 1)):
        a, b, c = Q[k - 1], Q[k], Q[(k + 1) % n]
        w1 = math.atan2(b[1] - a[1], b[0] - a[0]); w2 = math.atan2(c[1] - b[1], c[0] - b[0]); th = abs((w2 - w1 + math.pi) % (2 * math.pi) - math.pi)
        if th > math.radians(20): out.append((tuple(b), max(14.0, 18.0 * math.tan(th / 2) + 6)))
    return out
FAHR = ('schnell', 'haupt', 'sammel', 'wohn', 'gasse')


def _segs(streets, nur_fahr=True):
    out = []
    for s in streets:
        if nur_fahr and s['kl'] not in FAHR: continue
        for a, b in zip(s['p'], s['p'][1:]):
            if math.dist(a, b) > 1e-6: out.append((a[0], a[1], b[0], b[1]))
    return np.array(out, float) if out else np.zeros((0, 4))


SEGSTR = []
OFFEN = {}                    # Enden neuer Straßen auf einer Straße: [Zahl der Einmündungen, Richtung des Arms]; bei 1 darf genau GEGENÜBER eine weitere münden (wird Kreuzung, S5b)
def _segkl(streets, nur_fahr=True):
    return [s['kl'] for s in streets if not (nur_fahr and s['kl'] not in FAHR) for a, b in zip(s['p'], s['p'][1:]) if math.dist(a, b) > 1e-6]


def _segstr(streets, nur_fahr=True):
    out = []
    for s in streets:
        if nur_fahr and s['kl'] not in FAHR: continue
        for a, b in zip(s['p'], s['p'][1:]):
            if math.dist(a, b) > 1e-6: out.append(s['p'])
    return out


def _parallel_nah(S, x, y, rl, grenze=38.0, winkel=20.0):
    """Liegt irgendein Segment von S näher als grenze und fast parallel (unter winkel Grad) zur Richtung rl? (S10, wie der Prüfer: alle Segmente, nicht nur das nächste)"""
    if not len(S): return False
    dx = S[:, 2] - S[:, 0]; dy = S[:, 3] - S[:, 1]; l2 = dx * dx + dy * dy
    t = np.clip(((x - S[:, 0]) * dx + (y - S[:, 1]) * dy) / l2, 0, 1); vx = S[:, 0] + t * dx - x; vy = S[:, 1] + t * dy - y; d = np.hypot(vx, vy)
    c = np.abs(dx * rl[0] + dy * rl[1]) / np.sqrt(l2)
    seit = np.abs(vx * rl[1] - vy * rl[0])            # seitlicher Abstand: eine Straße, die genau in der Verlängerung liegt (gegenüber über die Kreuzung), läuft nicht „daneben“
    return bool(np.any((d < grenze) & (d >= 1) & (seit > 8) & (c > math.cos(math.radians(winkel)))))


def _neben(S, x, y, rl, grenze, winkel=20.0):
    """Läuft die Richtung rl am Punkt (x, y) neben einem Segment von S her – seitlich näher als grenze, fast parallel, und der Punkt liegt NEBEN dem Segment
    (Fußpunkt im Inneren)? Für die Seiten der Sonderflächen: anders als _parallel_nah zählt hier auch 1–8 m seitlich (eine Linie, die 4 m neben der Seite herläuft,
    ist keine Fortsetzung). Eine Linie in gerader Verlängerung hinter dem Ende der Seite zählt nicht."""
    if not len(S): return False
    dx = S[:, 2] - S[:, 0]; dy = S[:, 3] - S[:, 1]; l2 = dx * dx + dy * dy; t = ((x - S[:, 0]) * dx + (y - S[:, 1]) * dy) / l2
    seit = np.abs((x - S[:, 0]) * dy - (y - S[:, 1]) * dx) / np.sqrt(l2); c = np.abs(dx * rl[0] + dy * rl[1]) / np.sqrt(l2)
    return bool(np.any((t > .02) & (t < .98) & (seit < grenze) & (c > math.cos(math.radians(winkel)))))


def _quer_seg(S, q, lin):
    """Unter den Segmenten durch q (bis 1,5 m) das, das am steilsten zur Richtung lin steht."""
    dx = S[:, 2] - S[:, 0]; dy = S[:, 3] - S[:, 1]; l2 = dx * dx + dy * dy; t = np.clip(((q[0] - S[:, 0]) * dx + (q[1] - S[:, 1]) * dy) / l2, 0, 1)
    d = np.hypot(S[:, 0] + t * dx - q[0], S[:, 1] + t * dy - q[1]); nah = np.nonzero(d < 1.5)[0]
    if not len(nah): return int(np.argmin(d))
    return int(max(nah, key=lambda i: abs(lin[0] * dy[i] - lin[1] * dx[i]) / math.sqrt(l2[i])))


def sonder_seiten(sf, strassen, plaetze):
    # Vorbild: SB11 (Sonderfläche ist ein Block für sich)
    """Seiten einer Sonderfläche (Lage, sonderflaechen) gegen das bleibende Netz: „bestehend“ (die ganze Seite liegt bis 3 m an einer Straße), „platz“ (am Rand eines
    Platzes), „nachbar“ (laut Lage: grenzt an andere Grundstücke), sonst „neu“ (wird Straße der Klasse sf['kl']). Grundstück = Ring abzüglich der halben Straßenbreite.
    Gemeinsam für Generator (bauen, Schritt 1b), Planbild (plan_sonder.py) und Prüfer – eine Regel an einer Stelle (F43)."""
    x0, y0, x1, y1 = sf['ring']; out = []; ins = {}
    pl = [np.array(p_['p'], float) for p_ in plaetze]
    def am_platz(q):
        for P in pl:
            for a, b in zip(P, np.roll(P, -1, 0)):
                d = b - a; t = np.clip((q - a) @ d / (d @ d), 0, 1)
                if np.linalg.norm(q - a - t * d) <= 3.0: return True
        return False
    for nm, a, b in (('Nord', (x0, y0), (x1, y0)), ('Ost', (x1, y0), (x1, y1)), ('Süd', (x0, y1), (x1, y1)), ('West', (x0, y0), (x0, y1))):
        pts = [np.array(a, float) + (np.array(b, float) - np.array(a, float)) * f for f in np.linspace(.08, .92, 12)]
        if sf.get('seiten', {}).get(nm) == 'nachbar': out.append((nm, 'nachbar', '', a, b)); ins[nm] = 0.0; continue
        if all(am_platz(q) for q in pts): out.append((nm, 'platz', '', a, b)); ins[nm] = 0.0; continue
        treff = []
        for q in pts:
            best = (1e9, None)
            for st in strassen:
                for c, e in zip(st['p'], st['p'][1:]):
                    c_, e_ = np.array(c, float), np.array(e, float); d = e_ - c_; l2 = d @ d
                    if l2 < 1e-9: continue
                    t = np.clip((q - c_) @ d / l2, 0, 1); dd = float(np.linalg.norm(q - c_ - t * d))
                    if dd < best[0]: best = (dd, st)
            treff.append(best)
        if all(d <= 3.0 for d, _ in treff):
            st = treff[len(treff) // 2][1]; out.append((nm, 'bestehend', st['n'], a, b)); ins[nm] = st['w'] / 2 + st['sw']
        else:
            w, sw = BREITE[sf['kl']]; out.append((nm, 'neu', sf['kl'], a, b)); ins[nm] = w / 2 + sw
    return out, (x0 + ins['West'], y0 + ins['Nord'], x1 - ins['Ost'], y1 - ins['Süd'])


def sonder_maske(sf, X, Y, B):
    # Vorbild: SB11 (Sonderfläche ist ein Block für sich; ihr Grundstück reicht wie jedes andere bis an den Gehweg oder den Platz)
    """Felder einer Sonderfläche: das Grundstück (sf['grund']) und dazu an jeder Seite an einer bestehenden Straße das Bauland zwischen Grundstück und Ring
    (Mitte der Straße), dessen Feldmitte höchstens 3 m vor der Grundfläche liegt (auch seitlich) und das an der Fläche hängt. Das Grundstück ist ein Rechteck, eine schräge Straße läuft daneben – der Keil dazwischen ist schmaler als ein Feld und wurde sonst zu
    einem Streifen des Nachbarblocks (Rathaus, Nr. 299; Auftrag 16.11., 01:56). B: Bauland. Gemeinsam für Generator, Flächenplan und Prüfer (F43)."""
    gx0, gy0, gx1, gy1 = sf['grund']; r = (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1)
    rx0, ry0, rx1, ry1 = sf.get('ring', sf['grund']); im_ring = (X >= rx0) & (X <= rx1) & (Y >= ry0) & (Y <= ry1)
    art = {s_[0]: s_[1] for s_ in sf.get('seiten', [])}
    r = r & B; dazu = np.zeros_like(r); d = 3.0                        # Feldmitte höchstens 3 m über die Grundfläche hinaus (das Feld also bis 4,5 m)
    quer_x = (X >= gx0 - d) & (X <= gx1 + d); quer_y = (Y >= gy0 - d) & (Y <= gy1 + d)      # auch seitlich nur bis 3 m: an Ecken kein Griff bis an die Ringecke (zweiter Prüfer 02:30)
    for nm, streifen in (('Nord', (Y < gy0) & (Y >= gy0 - d) & quer_x), ('Ost', (X > gx1) & (X <= gx1 + d) & quer_y), ('Süd', (Y > gy1) & (Y <= gy1 + d) & quer_x), ('West', (X < gx0) & (X >= gx0 - d) & quer_y)):
        if art.get(nm) == 'bestehend': dazu |= streifen & im_ring & B      # nur an bestehender Straße: bei „neu“ liegt die Straße genau an der Grundfläche, am Platz ist Ring = Grundfläche
    lab, n = ndi.label(dazu)
    if n: an = np.unique(lab[ndi.binary_dilation(r) & dazu]); r = r | np.isin(lab, an[an > 0])      # nur Felder, die an der Sonderfläche hängen
    return r


def sonder_linien(seiten):
    # Vorbild: SB11
    """Zusammenhängende neue Seiten (im Uhrzeigersinn) als je eine Linie; alle vier neu: geschlossener Ring, der in der Mitte der Nordseite beginnt (Ecken bekommen Bögen)."""
    ecken = [seiten[0][3], seiten[1][3], seiten[2][4], seiten[2][3]]        # NW, NO, SO, SW
    neu = [s_[1] == 'neu' for s_ in seiten]
    if all(neu):
        m = [(ecken[0][0] + ecken[1][0]) / 2, ecken[0][1]]
        return [[m, list(ecken[1]), list(ecken[2]), list(ecken[3]), list(ecken[0]), m]]
    out = []; start = next(k for k in range(4) if not neu[k])
    k = (start + 1) % 4; lauf = []
    for _ in range(4):
        if neu[k]: lauf.append(k)
        if (not neu[k] or _ == 3) and lauf: out.append([list(ecken[j]) for j in lauf] + [list(ecken[(lauf[-1] + 1) % 4])]); lauf = []
        k = (k + 1) % 4
    return out


def _naechst(S, x, y):
    """Nächster Punkt auf den Segmenten S: (Abstand, Punkt, Segment-Index)."""
    if not len(S): return 1e9, None, -1
    dx = S[:, 2] - S[:, 0]; dy = S[:, 3] - S[:, 1]; l2 = dx * dx + dy * dy
    t = np.clip(((x - S[:, 0]) * dx + (y - S[:, 1]) * dy) / l2, 0, 1); qx = S[:, 0] + t * dx; qy = S[:, 1] + t * dy
    d = np.hypot(qx - x, qy - y); i = int(np.argmin(d)); return float(d[i]), (float(qx[i]), float(qy[i])), i


def bauen(L, T, WASSER, X, Y, flaeche, haupt, plaetze_masken, G, M, rng):
    # Vorbild: SB2, SB3, SB4 (Teilen statt Raster, strassenbau.md 4b), SB11
    """Gibt die neuen Straßen zurück und schreibt ihre Bänder in T (1 Fahrbahn, 2 Gehweg/Weg)."""
    neu = []; zaehler = {}
    def name(v):
        zaehler[v] = zaehler.get(v, 0) + 1; return '%s, Nebenstraße %d' % (v, zaehler[v])
    def band(s):
        w, sw = s['w'], s['sw']; d = np.full(T.shape, np.inf)
        for a, b in zip(s['p'], s['p'][1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1e-9
            x0, x1 = min(a[0], b[0]) - w - sw - 3, max(a[0], b[0]) + w + sw + 3; y0, y1 = min(a[1], b[1]) - w - sw - 3, max(a[1], b[1]) + w + sw + 3
            j0, j1, i0, i1 = max(int(y0 / M), 0), min(int(y1 / M) + 1, T.shape[0]), max(int(x0 / M), 0), min(int(x1 / M) + 1, T.shape[1])
            sl = np.s_[j0:j1, i0:i1]; t = np.clip(((X[sl] - a[0]) * dx + (Y[sl] - a[1]) * dy) / l2, 0, 1)
            d[sl] = np.minimum(d[sl], np.hypot(X[sl] - a[0] - t * dx, Y[sl] - a[1] - t * dy))
        return d
    def eintragen(s):
        d = band(s); w, sw = s['w'], s['sw']
        if s['kl'] == 'weg': T[(d <= max(sw, M * .75)) & np.isin(T, (3, 8))] = 2        # mindestens die Felder, durch die der Weg führt
        else: T[(d <= w / 2 + sw) & (T != 1) & ~WASSER] = 2; T[(d <= w / 2) & ~WASSER] = 1
        return d
    KNICK = []          # (Punkt, Radius): an einer Ecke einer Straße mündet nichts (S3)
    def strasse(n, kl, p, viertel, **x):
        w, sw = BREITE[kl]
        if kl in RADIUS: KNICK.extend(_knicke(p)); p = glaetten(p, RADIUS[kl])
        s = dict(n=n, kl=kl, p=[[round(a, 2), round(b, 2)] for a, b in p], w=w, sw=sw, viertel=viertel, neu=1, **x); neu.append(s); eintragen(s); return s

    # 1. feste Teile aus der Lage (Torstraßen, Wallgasse)
    for f in L.get('feste_strassen', []):
        strasse(f['n'], f['kl'], f['p'], 'Altstadt' if f['n'] == 'Wallgasse' else 'Hafen West' if f['n'].startswith(('Ladestraße', 'Kaiweg')) else 'Hafenvorstadt mit der Meile' if f['n'] == 'Am Feld' else 'Wallanlagen', **({'wende': list(f['wende'])} if f.get('wende') else {}))
    # 2. Platte: Ringstraße 45 m innerhalb des Rands, Anschlüsse rechtwinklig zur Plattenstraße und zur Magistrale
    for vn in PLATTE:
        P = np.array(next(v['p'] for v in L['viertel'] if v['n'] == vn), float); c = P.mean(0); R = []
        for k in range(len(P)):
            a, b = P[k], P[(k + 1) % len(P)]; t = (b - a) / np.linalg.norm(b - a); nrm = np.array([-t[1], t[0]])
            if np.dot(c - a, nrm) < 0: nrm = -nrm
            R.append((a + nrm * RING_ABSTAND, t))
        ring = []
        for k in range(len(R)):
            (p1, t1), (p2, t2) = R[k - 1], R[k]; den = t1[0] * t2[1] - t1[1] * t2[0]
            if abs(den) < 1e-6: continue
            u = ((p2[0] - p1[0]) * t2[1] - (p2[1] - p1[1]) * t2[0]) / den; ring.append(list(p1 + u * t1))
        ring.append(ring[0]); strasse(vn + ', Ringstraße', 'sammel', ring, vn)
        _innen = flaeche(ring[:-1]); _vm = flaeche(next(v['p'] for v in L['viertel'] if v['n'] == vn)); T[_vm & ~_innen & (T == 8)] = 3      # außerhalb des Rings: Abstandsgrün der Großsiedlung
        ys = max(q[1] for q in ring[:-1]); xs = sorted(q[0] for q in ring[:-1])
        unten = [q for q in ring[:-1] if abs(q[1] - ys) < 1]
        x0, x1 = min(q[0] for q in unten), max(q[0] for q in unten)
        for f in (.3, .7):
            x = x0 + (x1 - x0) * f; strasse(vn + ', Anschluss Süd', 'sammel', [[x, ys], [x, 560.0]], vn)
        ym = 330.0                    # beide Platten auf derselben Höhe: an der Magistrale eine Kreuzung statt zweier versetzter Einmündungen (S5)
        if vn == 'Platte West': xr = max(q[0] for q in ring[:-1]); strasse(vn + ', Anschluss Magistrale', 'sammel', [[xr, ym], [1175.0, ym]], vn)
        else: xl = min(q[0] for q in ring[:-1]); strasse(vn + ', Anschluss Magistrale', 'sammel', [[xl, ym], [1175.0, ym]], vn)
    # 3. Wallweg: Fußweg im Grünring, Nord- und Westbogen (im Osten liegt der Teich)
    _c = (1150, 1715); _w = [[800, 1880], [790, 1720], [820, 1580], [930, 1480], [1100, 1445], [1300, 1455], [1460, 1520]]
    _ww = [[_c[0] + (x - _c[0]) * 1.07, _c[1] + (y - _c[1]) * 1.07] for x, y in _w]
    strasse('Wallweg', 'weg', [[776.5, 1985.0]] + _ww + [[1500.0, 1578.6]], 'Wallanlagen')      # endet an Kaistraße und Osttorstraße, nicht mitten im Grün (Meldung 00:00, Bild 4)

    # 1b. Sonderflächen (Lage, sonderflaechen; Lieferung A): neue Seiten als feste Straßen, das Grundstück spart das Teilen aus
    RES = np.zeros(T.shape, bool); SONDER = []; plan_ = []
    for sf in L.get('sonderflaechen', []):
        seiten_, grund = sonder_seiten(sf, haupt + neu, L.get('plaetze', []))
        gx0, gy0, gx1, gy1 = grund; RES |= (X >= gx0) & (X <= gx1) & (Y >= gy0) & (Y <= gy1); plan_.append((sf, seiten_, grund))
    gassen_ = []
    for sf, seiten_, grund in plan_:
        # Gassen (Altstadt): jede neue Seite eine eigene gerade Gasse (Altstadt-Raster, keine 18-m-Bögen um kleine Blöcke); sonst zusammenhängende Seiten als eine Linie mit Bögen (S16)
        linien = [[list(a_), list(b_)] for _, art_, _, a_, b_ in seiten_ if art_ == 'neu'] if sf['kl'] == 'gasse' else sonder_linien(seiten_)
        namen = []
        for p_ in linien:
            st_ = strasse(name(sf['viertel']), sf['kl'], p_, sf['viertel'], sonder=sf['n']); namen.append(st_['n'])
            if sf['kl'] == 'gasse': gassen_.append(st_)
        SONDER.append(dict(n=sf['n'], viertel=sf['viertel'], grund=[round(v, 1) for v in grund], ring=sf['ring'], seiten=[[a_, b_, c_] for a_, b_, c_, *_ in seiten_], strassen=namen, vorbild=sf.get('vorbild', '')))
    # Gassen an Sonderflächen laufen gerade bis zur nächsten Straße durch (höchstens 160 m), wie in einer gewachsenen Altstadt: Die Ecken werden Kreuzungen, und zwischen
    # Sonderfläche und Torstraße bleiben keine U-förmigen Restblöcke, die das Teilen nicht kleiner bekommt (gefunden 15.11.: 1,9 ha um die Kirche)
    verlaengert = 0
    for st_ in gassen_:
        p_ = st_['p']
        for ie in (0, 1):
            e_ = np.array(p_[0] if ie == 0 else p_[-1], float); n_ = np.array(p_[1] if ie == 0 else p_[-2], float); u_ = (e_ - n_) / np.linalg.norm(e_ - n_)
            andere_ = [x_ for x_ in haupt + neu if x_ is not st_ and x_['kl'] in FAHR]; S_ = _segs(andere_, True); STR_ = _segstr(andere_, True); ziel_ = None
            for f_ in np.arange(2.0, 160.1, 1.0):
                q_ = e_ + u_ * f_; j_, i_ = int(q_[1] / M), int(q_[0] / M)
                if not (0 <= j_ < T.shape[0] and 0 <= i_ < T.shape[1]) or RES[j_, i_] or WASSER[j_, i_] or any(pm[j_, i_] for pm in plaetze_masken): break
                if f_ > 6 and _neben(S_, q_[0], q_[1], u_, 32.0): break          # S10: nicht neben einer anderen Straße her
                d_, qq_, si_ = _naechst(S_, *q_)
                if d_ <= 1.0: ziel_ = (qq_, si_); break
            if ziel_ is None: continue
            qq_, si_ = ziel_; sg_ = S_[si_]; t_ = (sg_[2:] - sg_[:2]) / np.linalg.norm(sg_[2:] - sg_[:2])
            if abs(float(t_ @ u_)) > math.cos(math.radians(75)): continue          # S3: rechtwinklig (75–105°) auf die Zielstraße, sonst nicht verlängern
            S_l = _segs([dict(p=STR_[si_], kl='wohn')], True); knoten_ = [tuple(q__) for x_ in andere_ for q__ in (x_['p'][0], x_['p'][-1]) if x_['p'] is not STR_[si_] and _naechst(S_l, *q__)[0] < 1.5]
            if any(1.5 < math.dist(qq_, k_) < 32.0 for k_ in knoten_): continue     # S6: kein Knoten 1,5–32 m daneben auf der Zielstraße
            ziel_ = qq_
            if ie == 0: p_.insert(0, [round(ziel_[0], 2), round(ziel_[1], 2)])
            else: p_.append([round(ziel_[0], 2), round(ziel_[1], 2)])
            verlaengert += 1
        eintragen(st_)
    SCHNELL = np.zeros(T.shape, bool)
    for s_ in haupt:
        if s_['kl'] == 'schnell': SCHNELL |= band(s_) <= s_['w'] / 2
    S_SONDER = _segs([s_ for s_ in neu if s_.get('sonder')], True); SONDER_P = {id(s_['p']) for s_ in neu if s_.get('sonder')}
    # 4. Teilen je Viertel
    VM = {}
    for v in L['viertel']:
        m = flaeche(v['p'])
        for o in v.get('ohne', []): m &= ~flaeche(next(w['p'] for w in L['viertel'] if w['n'] == o))
        VM[v['n']] = m
    PLM = np.zeros(T.shape, bool)
    for pm in plaetze_masken: PLM |= pm
    GRUEN = np.zeros(T.shape, bool)
    for vn_ in ('Kleingärten West', 'Kleingärten Ost', 'Feldrand', 'Brache', 'Wallanlagen', 'Volkspark'): GRUEN |= VM[vn_]
    _fb = L['bahn']['fernbahn']['p']; DAMM = np.full(T.shape, np.inf)                  # Bahndamm: bis 7 m von der Gleisachse (der Körper reicht 5 m), dazu das Bahngelände
    for a_, b_ in zip(_fb, _fb[1:]):
        dx_, dy_ = b_[0] - a_[0], b_[1] - a_[1]; t_ = np.clip(((X - a_[0]) * dx_ + (Y - a_[1]) * dy_) / (dx_ * dx_ + dy_ * dy_), 0, 1); DAMM = np.minimum(DAMM, np.hypot(X - a_[0] - t_ * dx_, Y - a_[1] - t_ * dy_))
    DAMM = (DAMM <= 7) | VM['Bahngelände']
    # Knoten des bestehenden Netzes (Enden und Schnittpunkte), damit neue Enden nicht zu dicht daneben münden (S5, S6)
    def schnitte(p, q):
        out = []
        for a_, b_ in zip(p, p[1:]):
            for c_, d_ in zip(q, q[1:]):
                r = (b_[0] - a_[0], b_[1] - a_[1]); s_ = (d_[0] - c_[0], d_[1] - c_[1]); den = r[0] * s_[1] - r[1] * s_[0]
                if abs(den) < 1e-9: continue
                t = ((c_[0] - a_[0]) * s_[1] - (c_[1] - a_[1]) * s_[0]) / den; u = ((c_[0] - a_[0]) * r[1] - (c_[1] - a_[1]) * r[0]) / den
                if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6: out.append((a_[0] + t * r[0], a_[1] + t * r[1]))
        return out
    KNOTEN = []; KREUZ = set()        # KREUZ: Knoten, die schon Kreuzung sind oder sein können (Schnitte des Hauptnetzes) – dort gilt S6 nach Klasse
    alle = [s_ for s_ in haupt + neu if s_['kl'] in FAHR]
    for i_, s1 in enumerate(alle):
        KNOTEN += [tuple(s1['p'][0]), tuple(s1['p'][-1])]
        for s2 in alle[i_ + 1:]: _x = schnitte(s1['p'], s2['p']); KNOTEN += _x; KREUZ.update(_x)
    for s1 in haupt: KNICK.extend(_knicke(s1['p']))
    # Einmündungen, die schon stehen (Hauptnetz, Torstraßen, Anschlüsse der Platte): gegenüber darf eine neue Straße genau anschließen (aus T wird Kreuzung)
    for s1 in alle:
        for e_, n_ in ((s1['p'][0], s1['p'][1]), (s1['p'][-1], s1['p'][-2])):
            if min(e_[0], e_[1], G - e_[0], G - e_[1]) <= 4: continue
            andere = [s2 for s2 in alle if s2 is not s1 and _naechst(_segs([s2], True), *e_)[0] < 1.0]
            if not andere: continue
            arm = np.array(n_, float) - np.array(e_, float); arm /= (np.linalg.norm(arm) or 1)
            k_ = next((k__ for k__ in OFFEN if math.dist(k__, e_) <= 1.5), None)
            if k_ is None: OFFEN[tuple(e_)] = [1, arm]
            else: OFFEN[k_][0] += 1
    NOAUTO = GRUEN & np.isin(T, (3, 8))                             # Grünflächen der Viertel ohne Autos (Kleingärten, Wall, Park, Brache, Feld): keine Fahrstraße hindurch
    def strassenlinie(si_):
        """Linie der Straße, zu der Segment si_ gehört."""
        return SEGSTR[si_]
    WABST = ndi.distance_transform_edt(~WASSER) * M          # Abstand jedes Feldes zum Wasser in m
    def pfad_bauen(enden, lin, S, w, sw, par=38.0):
        """Linie mit Einschwenken (S3); False, wenn sie dicht und parallel neben einer Straße läuft (S10) oder dem Wasser zu nah kommt."""
        a, b = enden[0][1], enden[1][1]
        # Kurze Verbindung zwischen zwei parallelen Straßen (z. B. zwischen zwei Sonderflächen): gerade und rechtwinklig statt schräg (Streuung der Altstadt) –
        # sonst bleibt zwischen den beiden Einschwenk-Stücken ein Knick, für den der Bogen nicht passt (15.11.)
        if enden[0][0] == 'strasse' and enden[1][0] == 'strasse' and math.dist(a, b) < 90 and any(id(SEGSTR[e_[2]]) in SONDER_P for e_ in enden):
            s0, s1 = S[enden[0][2]], S[enden[1][2]]; t0 = (s0[2:] - s0[:2]) / np.linalg.norm(s0[2:] - s0[:2]); t1 = (s1[2:] - s1[:2]) / np.linalg.norm(s1[2:] - s1[:2])
            if abs(t0[0] * t1[1] - t0[1] * t1[0]) < math.sin(math.radians(5)):
                A_ = np.array(a, float); fb = s1[:2] + ((A_ - s1[:2]) @ t1) * t1; tt_ = (fb - s1[:2]) @ t1
                S_l1 = _segs([dict(p=SEGSTR[enden[1][2]], kl='wohn')], True)
                frei_ = not any(1.5 < math.dist(fb, k_) < 32.0 and _naechst(S_l1, *k_)[0] < 1.5 for k_ in KNOTEN)       # S5/S6 auch nach dem Geradesetzen
                if .3 < math.dist(fb, b) < 6 and 0 <= tt_ <= np.linalg.norm(s1[2:] - s1[:2]) and frei_:
                    b = (float(fb[0]), float(fb[1])); enden[1] = ('strasse', b, enden[1][2])
        pfad = [list(a), list(b)]
        for idx, (art, qq, si) in ((0, enden[0]), (1, enden[1])):      # Einschwenken (S3): die letzten EINSCHWENK m rechtwinklig auf der Zielstraße
            if art != 'strasse': continue
            # Zielsegment: unter allen Segmenten durch den Endpunkt das, das am steilsten zur neuen Linie steht (an einem Knoten treffen sich mehrere)
            dxs = S[:, 2] - S[:, 0]; dys = S[:, 3] - S[:, 1]; l2s = dxs * dxs + dys * dys; tts = np.clip(((qq[0] - S[:, 0]) * dxs + (qq[1] - S[:, 1]) * dys) / l2s, 0, 1)
            dd_ = np.hypot(S[:, 0] + tts * dxs - qq[0], S[:, 1] + tts * dys - qq[1]); nahe_ = np.nonzero(dd_ < 1.5)[0]
            if len(nahe_): si = int(max(nahe_, key=lambda i_: abs(lin[0] * dys[i_] - lin[1] * dxs[i_]) / math.sqrt(l2s[i_])))
            x1, y1, x2, y2 = S[si]; t = np.array([x2 - x1, y2 - y1]); t /= np.linalg.norm(t); nrm = np.array([-t[1], t[0]])
            inn = np.array(pfad[1 - idx]) - np.array(qq)
            if np.dot(inn, nrm) < 0: nrm = -nrm
            knick = list(np.array(qq) + nrm * EINSCHWENK)
            if idx == 0: pfad.insert(1, knick)
            else: pfad.insert(len(pfad) - 1, knick)
        # S10 auch für die fertige Linie mit ihren Knicken: nirgends parallel und dicht neben einer anderen Straße (außer an den eigenen Enden)
        lp = sum(math.dist(a_, b_) for a_, b_ in zip(pfad, pfad[1:])); zu_nah = False
        pf_ = glaetten(pfad, 18.0) if w > 0 else pfad            # auf der fertigen, gerundeten Linie messen (der Bogen dreht Stücke parallel, die im Knick-Pfad schräg sind)
        for (a_, b_) in zip(pf_, pf_[1:]):
            a_, b_ = np.array(a_), np.array(b_); ls = np.linalg.norm(b_ - a_)
            if ls < 1: continue
            rl = (b_ - a_) / ls
            for f_ in np.arange(0, ls, 6.0):
                q_ = a_ + rl * f_
                if min(np.linalg.norm(q_ - np.array(pfad[0])), np.linalg.norm(q_ - np.array(pfad[-1]))) < 6: continue
                if _parallel_nah(S, q_[0], q_[1], rl, par, 25.0): zu_nah = True; break
            if zu_nah: break
        # keine Fahrbahn und kein Gehweg im Wasser oder auf der Kaikante (die Linie hält überall Abstand halbe Breite + 1 m zum Wasser)
        if not zu_nah:
            for (a_, b_) in zip(pfad, pfad[1:]):
                a_, b_ = np.array(a_), np.array(b_); ls = np.linalg.norm(b_ - a_)
                for f_ in np.arange(0, ls + .1, 2.0):
                    q_ = a_ + (b_ - a_) * (f_ / max(ls, 1e-6)); i_, j_ = int(q_[0] / M), int(q_[1] / M)
                    if 0 <= i_ < WASSER.shape[1] and 0 <= j_ < WASSER.shape[0] and WABST[j_, i_] < w / 2 + sw + 1: zu_nah = True; break
                if zu_nah: break
        # keine Fahrstraße durch Grün ohne Autos (Kleingärten, Wall, Park, Brache, Feld) – auch nicht mit dem Einschwenk-Stück; bis 6 m am Rand
        if w > 0:
            gr_ = 0
            for (a_, b_) in zip(pfad, pfad[1:]):
                a_, b_ = np.array(a_), np.array(b_); ls = np.linalg.norm(b_ - a_)
                for f_ in np.arange(.5, ls, 1.0):
                    q_ = a_ + (b_ - a_) * (f_ / ls); j_, i_ = min(int(q_[1] / M), T.shape[0] - 1), min(int(q_[0] / M), T.shape[1] - 1)
                    if GRUEN[j_, i_] and T[j_, i_] in (3, 8): gr_ += 1
            if gr_ > 6: zu_nah = True
        # nicht neben einer Seite einer Sonderfläche herlaufen (gefunden 15.11.: Gassen 3–5 m neben dem Hospital, die _parallel_nah als Fortsetzung durchließ)
        if not zu_nah and len(S_SONDER):
            for (a_, b_) in zip(pf_, pf_[1:]):
                a_, b_ = np.array(a_), np.array(b_); ls = np.linalg.norm(b_ - a_)
                if ls < 1: continue
                rl = (b_ - a_) / ls
                for f_ in np.arange(0, ls, 3.0):
                    q_ = a_ + rl * f_
                    if min(np.linalg.norm(q_ - np.array(pfad[0])), np.linalg.norm(q_ - np.array(pfad[-1]))) < 6: continue
                    if _neben(S_SONDER, q_[0], q_[1], rl, par): zu_nah = True; break
                if zu_nah: break
        # nie durch eine Sonderfläche (auch nicht mit dem Band der Straße)
        if not zu_nah:
            for (a_, b_) in zip(pfad, pfad[1:]):
                a_, b_ = np.array(a_), np.array(b_); ls = np.linalg.norm(b_ - a_)
                for f_ in np.arange(0, ls + .1, 1.5):
                    q_ = a_ + (b_ - a_) * (f_ / max(ls, 1e-6)); i_, j_ = int(q_[0] / M), int(q_[1] / M)
                    # nur das Feld der Mittellinie: eine Gasse, die an der Ringstraße endet, liegt mit dem Ende am Rand der Fläche (die erste Fassung mit
                    # Feldern rundum verwarf genau diese Linien – 15.11., Altstadt blieb ungeteilt); neben der Seite her fängt _neben ab
                    if 0 <= i_ < T.shape[1] and 0 <= j_ < T.shape[0] and RES[j_, i_]: zu_nah = True; break
                if zu_nah: break
        # S16: für jeden Knick muss der Bogen mit vollem Radius auf die Schenkel passen
        for k_ in range(1, len(pfad) - 1):
            a_, b_, c_ = (np.array(q) for q in pfad[k_ - 1:k_ + 2]); u1 = b_ - a_; u2 = c_ - b_; l1 = np.linalg.norm(u1); l2 = np.linalg.norm(u2)
            th = math.acos(max(-1.0, min(1.0, float(u1 @ u2) / (l1 * l2 or 1))))
            lim1 = l1 if k_ - 1 == 0 else l1 / 2; lim2 = l2 if k_ + 1 == len(pfad) - 1 else l2 / 2
            if 18.0 * math.tan(th / 2) > min(lim1, lim2) - 3: zu_nah = True
        return pfad, not zu_nah
    wenden = 0; stopp = 0; gruen_a5 = [0]
    for vn, cfg in MUSTER.items():
        kl = cfg['kl']; w, sw = BREITE[kl]; einbahn = 1
        T[VM[vn] & DAMM & (T == 8)] = 3                             # Streifen am Bahndamm: Bahnböschung, kein Bauland
        frei = VM[vn] & np.isin(T, (3, 8)) & ~PLM & ~DAMM & ~RES      # Sonderflächen teilt niemand
        if kl != 'weg': frei &= ~GRUEN                              # Viertel überlappen am Rand: Grün ohne Autos gehört nicht zur Fläche der Fahrstraßen
        lab, n = ndi.label(frei); stapel = [(lab == k, None) for k in range(1, n + 1)]
        runden = 0
        while stapel:
            m, richt = stapel.pop(); runden += 1
            if richt is None and cfg.get('richtung'): richt = np.array(cfg['richtung'], float)
            if runden > 4000: raise RuntimeError('Teilen hört nicht auf: ' + vn)
            if m.sum() * M * M < 900: continue
            pts = np.c_[X[m], Y[m]]; c = pts.mean(0); cov = np.cov((pts - c).T); ew, ev = np.linalg.eigh(cov)
            u = ev[:, 1]
            if cfg.get('ausrichten'):
                if richt is None:            # Richtung der angrenzenden Hauptstraßen (längengewichtet, Achse modulo 180°) – das Raster folgt der Straße, nicht der Form der Fläche
                    rand = ndi.binary_dilation(m, iterations=4) & ~m; rp = np.c_[X[rand], Y[rand]]
                    S0 = _segs(haupt, True); acc = np.zeros(2)
                    for x_, y_ in rp[::3]:
                        d_, q_, si_ = _naechst(S0, x_, y_)
                        if d_ < 25: t_ = S0[si_, 2:] - S0[si_, :2]; t_ /= np.linalg.norm(t_); a2 = 2 * math.atan2(t_[1], t_[0]); acc += [math.cos(a2), math.sin(a2)]
                    if np.linalg.norm(acc) > 0:
                        a1 = math.atan2(acc[1], acc[0]) / 2; richt = np.array([math.cos(a1), math.sin(a1)])
                if richt is not None:
                    u = richt if abs(richt @ u) >= abs(np.array([-richt[1], richt[0]]) @ u) else np.array([-richt[1], richt[0]])
            v_ = np.array([-u[1], u[0]])
            pu = (pts - c) @ u; pv = (pts - c) @ v_; Lu = pu.max() - pu.min() + M; Lv = pv.max() - pv.min() + M
            if Lu < Lv: u, v_, pu, pv, Lu, Lv = v_, u, pv, pu, Lv, Lu
            if Lu <= cfg['tl'] * 1.3 and Lv <= cfg['ts'] * 1.6: continue  # Block fertig
            if Lv < cfg['ts'] * .9 and (ndi.binary_dilation(m, iterations=3) & (WASSER | DAMM)).any() or Lv < cfg['ts'] * .55:
                T[m & (T == 8)] = 3; continue                             # schmaler Streifen am Wasser oder am Bahndamm, oder zu schmal für Häuser: Grün statt Blockrand
            achsen = [(u, v_, pu, Lu, cfg['tl']), (v_, u, pv, Lv, cfg['ts'])]
            if Lu / cfg['tl'] < Lv / cfg['ts']: achsen.reverse()
            best = None; grund = {}
            for achse, lin, pa, Lx, ziel in achsen:       # zuerst quer zur längeren Seite (im Zielmaß), sonst die andere Richtung
              if best is not None: break
              if Lx <= ziel * 1.05: continue
              if cfg['streu']:
                  a = math.radians(rng.uniform(-cfg['streu'], cfg['streu'])); ca, sa = math.cos(a), math.sin(a)
                  lin = np.array([lin[0] * ca - lin[1] * sa, lin[0] * sa + lin[1] * ca]); achse = np.array([-lin[1], lin[0]])
                  pa = (pts - c) @ achse; Lx = pa.max() - pa.min() + M
              S = _segs(haupt + neu, nur_fahr=(kl != 'weg')); SEGSTR[:] = _segstr(haupt + neu, kl != 'weg'); SEGKL = _segkl(haupt + neu, kl != 'weg')
              grund = {}
              mitte = (pa.max() + pa.min()) / 2
              for stufe in (0, 1):             # 0: nur Enden an Straße, Platz, Kartenrand; 1: dazu Enden, die das Viertel erlaubt (Kai, Gleis, Grün) als Wendestelle
                  if stufe == 1 and not cfg.get('enden'): break
                  kand = sorted(np.arange(-.45 * Lx, .45 * Lx + .1, 1.0), key=abs)
                  paare = []
                  if kl != 'weg' and stufe == 0:   # Paare offener Einmündungen auf beiden Seiten der Fläche, fast in Teilungsrichtung (bis 12°)
                      rnd_ = ndi.binary_dilation(m, iterations=6)
                      oo = [np.array(k_) for k_, z_ in OFFEN.items() if z_[0] == 1 and rnd_[min(int(k_[1] / M), T.shape[0] - 1), min(int(k_[0] / M), T.shape[1] - 1)]]
                      for ia in range(len(oo)):
                          for ib in range(ia + 1, len(oo)):
                              dv = oo[ib] - oo[ia]; lg = np.linalg.norm(dv)
                              if lg > 40 and abs(dv @ lin) / lg > math.cos(math.radians(12)): paare.append((abs(((oo[ia] + oo[ib]) / 2 - c) @ achse - mitte), oo[ia], oo[ib]))
                      paare = [('paar', a_, b_) for _, a_, b_ in sorted(paare, key=lambda z: z[0])]
                  if kl != 'weg':                  # zuerst Lagen genau gegenüber einer bestehenden Einmündung (aus T wird Kreuzung, S5b) – im Umkreis der Fläche
                      rnd = ndi.binary_dilation(m, iterations=6)
                      gg = [(np.array(k_) - c) @ achse - mitte for k_, z_ in OFFEN.items() if z_[0] == 1 and rnd[min(int(k_[1] / M), T.shape[0] - 1), min(int(k_[0] / M), T.shape[1] - 1)]]
                      kand = sorted([g_ for g_ in gg if abs(g_) <= .45 * Lx], key=abs) + kand
                  for versatz in paare + kand:
                      lin_c = lin
                      if isinstance(versatz, tuple):        # Knoten zu Knoten: die Teilung verbindet zwei Einmündungen gegenüber (durchgehende Straße, aus zwei T werden Kreuzungen)
                          _, A_, B_ = versatz; lin_c = (B_ - A_) / np.linalg.norm(B_ - A_); pos = ((A_ + B_) / 2 - c) @ achse
                          if min(pos - pa.min(), pa.max() - pos) < .33 * ziel: grund['klein'] = grund.get('klein', 0) + 1; continue
                          lg_ = np.linalg.norm(B_ - A_); drin = 0; quer = False
                          for f_ in np.arange(0, lg_, 3.0):
                              q_ = A_ + lin_c * f_; j_, i_ = min(int(q_[1] / M), T.shape[0] - 1), min(int(q_[0] / M), T.shape[1] - 1)
                              if m[j_, i_]: drin += 1
                              elif 15 < f_ < lg_ - 15 and (T[j_, i_] in (1, 2, 4, 5) or RES[j_, i_]): quer = True; break
                          if quer or drin * 3.0 < lg_ - 40: grund['paar'] = grund.get('paar', 0) + 1; continue
                          enden = [('strasse', tuple(A_), _quer_seg(S, A_, lin_c)), ('strasse', tuple(B_), _quer_seg(S, B_, lin_c))]      # Zielstraße ist die quer liegende, nicht die Einmündung gegenüber
                      else:
                          pos = mitte + versatz; p0 = c + achse * pos
                          if min(pos - pa.min(), pa.max() - pos) < .33 * ziel: grund['klein'] = grund.get('klein', 0) + 1; continue
                          q = (pts - p0) @ achse; nahe = np.abs(q) <= M * .75
                          if nahe.sum() < 3: grund['wenig'] = grund.get('wenig', 0) + 1; continue
                          tt = np.sort((pts[nahe] - p0) @ lin)
                          k0 = int(np.argmin(np.abs(tt))); lo = hi = k0
                          while lo > 0 and tt[lo] - tt[lo - 1] < 6.5: lo -= 1          # Feldmitten liegen schräg zur Linie bis 4,3 m auseinander
                          while hi < len(tt) - 1 and tt[hi + 1] - tt[hi] < 6.5: hi += 1
                          enden = []; ok = True
                          for t_end, sg in ((tt[lo], -1), (tt[hi], 1)):
                              e = p0 + lin * t_end; treffer = None; im_gruen = 0
                              for schritt in np.arange(0, 61, 1.0):
                                  x, y = e + lin * sg * schritt; j_, i_ = min(int(y / M), T.shape[0] - 1), min(int(x / M), T.shape[1] - 1)
                                  if min(x, y, G - x, G - y) <= 3:
                                      # Kartenrand: offen sind nur die Hauptstraßen der Lage (Meile, Hafenstraße); eine neue Fahrstraße endet davor mit Wendestelle
                                      treffer = ('rand', (x, y), -1) if kl == 'weg' else ('wende', tuple(np.array((x, y)) - lin * sg * (w / 2 + sw + WENDE_R.get(kl, 0) + 2)), -1); break
                                  if RES[j_, i_]: break                                      # an eine Sonderfläche ohne Straße stößt keine Teilung (Grundstücksgrenze)
                                  if PLM[j_, i_]: treffer = ('platz', (x, y), -1); break   # endet am Markt; das letzte Stück wird danach Fußgängerzone (Entscheidung 20:52, Variante A)
                                  if DAMM[j_, i_] and kl == 'weg': treffer = ('zaun', tuple(e + lin * sg * max(schritt - 2, 0)), -1); break   # Weg endet am Zaun zum Bahndamm
                                  if DAMM[j_, i_] and not (stufe == 1 and 'gleis' in cfg.get('enden', ())): break   # nie durch den Bahndamm (Unterführungen gibt es nur an Hauptstraßen)
                                  if kl != 'weg' and NOAUTO[j_, i_]:
                                      im_gruen += 1
                                      if im_gruen * 1.0 > 6 and not (stufe == 1 and 'gruen' in cfg.get('enden', ())): break   # nie durch Kleingärten, Wall, Park, Brache (Bauzettel: keine Autos)
                                  d, qq, si = _naechst(S, x, y)
                                  if d <= 1.0:
                                      if SEGKL[si] == 'schnell':    # S2: an die Schnellstraße schließen nur Hauptstraßen an; keine Teilung endet dort (die Blöcke liegen längs der Schnellstraße)
                                          treffer = ('zaun', tuple(np.array((x, y)) - lin * sg * 14), -1) if kl == 'weg' else None      # Weg endet am Zaun vor der Schnellstraße
                                      else: treffer = ('strasse', qq, _quer_seg(S, qq, lin))      # an einem Knoten: die quer liegende Straße, nicht die Einmündung gegenüber
                                      break
                                  if stufe == 1:
                                      if 'kai' in cfg['enden'] and WASSER[j_, i_]: treffer = ('wende', tuple(e + lin * sg * (schritt - (w / 2 + sw + 2))), -1); break
                                      if 'gleis' in cfg['enden'] and DAMM[j_, i_]: treffer = ('wende', tuple(e + lin * sg * (schritt - (w / 2 + sw + 2))), -1); break     # Wendestelle mit Abstand vor dem Damm (auch zurück ins Grundstück)
                                      if 'gruen' in cfg['enden'] and GRUEN[j_, i_]:
                                          for weiter in np.arange(1, 7, 1.0):                   # liegt gleich dahinter (bis 6 m Grün) eine Straße, dort anschließen statt einer Wendestelle davor
                                              d2, q2, s2_ = _naechst(S, *(e + lin * sg * (schritt + weiter)))
                                              if d2 <= 1.0 and SEGKL[s2_] != 'schnell': treffer = ('strasse', q2, s2_); break
                                          if treffer is None: treffer = ('wende', tuple(e + lin * sg * max(schritt - 2, 0)), -1)
                                          break
                              if treffer is None:
                                  ok = False; break                                      # auch Wege enden an Straße, Weg, Platz oder Rand – nicht mitten im Grün (Meldung 00:00)
                              enden.append(treffer)
                          if not ok: grund['ende'] = grund.get('ende', 0) + 1; continue
                      if kl != 'weg' and not any(e_[0] == 'strasse' for e_ in enden): grund['ohne Anschluss'] = grund.get('ohne Anschluss', 0) + 1; continue
                      # Einrasten: liegt bis 15 m neben dem Ende eine offene Einmündung gegenüber (gleiche Straße, Arm entgegen), dorthin verschieben – aus T wird Kreuzung
                      if kl != 'weg':
                          for ie, (art, qq, si) in enumerate(enden):
                              if art != 'strasse': continue
                              arm_neu = lin_c if ie == 0 else -lin_c; S_l = _segs([dict(p=SEGSTR[si], kl='wohn')], True)
                              kand_ = [k_ for k_, z_ in OFFEN.items() if z_[0] == 1 and 1.5 < math.dist(k_, qq) <= 15 and float(np.dot(arm_neu, z_[1])) < -.7 and _naechst(S_l, *k_)[0] < 1.5]
                              if kand_: _kq = min(kand_, key=lambda k_: math.dist(k_, qq)); enden[ie] = ('strasse', _kq, _quer_seg(S, _kq, lin_c))
                      # S5/S6: auf derselben Straße kein Knoten (Ende oder Kreuzung) zwischen 1,5 und 42 m; bestehende Knoten des Netzes auch nicht genau getroffen
                      konflikt = False
                      for ie, (art, qq, si) in enumerate(enden):
                          if art != 'strasse': continue
                          linie = SEGSTR[si]; arm_neu = lin_c if ie == 0 else -lin_c           # Richtung des neuen Arms vom Endpunkt in die Fläche
                          # S6/S6b nach Klasse der Zielstraße (strassenbau.md): Einmündung an Haupt-/Sammelstraße ≥ 48 m, Kreuzungen an der Hauptstraße ≥ 72 m, an der
                          # Sammelstraße ≥ 54 m, sonst ≥ 42 m; im alten Kern überall 42 m. Je 2 m Reserve.
                          klz = SEGKL[si]; alt = bool(VM['Altstadt'][min(int(qq[1] / M), T.shape[0] - 1), min(int(qq[0] / M), T.shape[1] - 1)])
                          g_ein = 32 if alt else 44 if klz not in ('haupt', 'sammel', 'schnell') else 50
                          g_kreuz = 32 if alt else {'haupt': 74, 'schnell': 74, 'sammel': 56}.get(klz, 44)
                          if kl == 'weg': g_ein = g_kreuz = 18          # Wege: Einmündungen mindestens 18 m auseinander oder genau gegenüber (Meldung 23:38: fünf Wege in einem Punkt)
                          S_l = _segs([dict(p=linie, kl='wohn')], True); gegenueber = None
                          for e2 in KNOTEN:
                              dd = math.dist(qq, e2)
                              if dd >= max(g_ein, g_kreuz) or _naechst(S_l, *e2)[0] >= 1.5: continue
                              if dd <= 1.5:      # derselbe Knoten kann mehrfach in der Liste stehen (Ende einer Straße und Schnittpunkt, um Rundung verschieden): offene Einmündung in 1,5 m Umkreis suchen
                                  ko_ = next((k__ for k__ in OFFEN if math.dist(k__, e2) <= 1.5), None)
                                  if ko_ is not None and OFFEN[ko_][0] == 1 and float(np.dot(arm_neu, OFFEN[ko_][1])) < -.7: gegenueber = ko_; continue
                              if dd < g_ein:
                                  konflikt = True; grund['k_ein'] = grund.get('k_ein', 0) + 1
                                  if DEBUG_AT and math.dist(c, DEBUG_AT) < 15 and grund['k_ein'] < 40: print('    k_ein', [round(v_) for v_ in qq], 'Knoten', [round(v_) for v_ in e2], round(dd), g_ein, klz, SEGSTR[si][0], 'ende', ie, 'alle', [(a__, [round(v_) for v_ in q__]) for a__, q__, _ in enden])
                                  break
                          if not konflikt and gegenueber is not None:      # wird Kreuzung: Abstand zu anderen Kreuzungen auf dieser Straße
                              for e2 in KNOTEN:
                                  dd = math.dist(qq, e2)
                                  if 1.5 < dd < g_kreuz and _naechst(S_l, *e2)[0] < 1.5 and (e2 in KREUZ or (e2 in OFFEN and OFFEN[e2][0] >= 2)): konflikt = True; grund['k_kreuz'] = grund.get('k_kreuz', 0) + 1; break
                          if not konflikt and any(math.dist(qq, k_) < r_ for k_, r_ in KNICK): konflikt = True; grund['k_knick'] = grund.get('k_knick', 0) + 1
                          if konflikt: break
                      if konflikt: grund['konflikt'] = grund.get('konflikt', 0) + 1; continue
                      # S10: die neue Linie läuft nicht parallel und dicht neben einer bestehenden Straße (unter 30 m, unter 20°)
                      pa_, pb_ = np.array(enden[0][1]), np.array(enden[1][1]); lang = np.linalg.norm(pb_ - pa_)
                      if lang < (40 if any(e_[0] == 'wende' for e_ in enden) else 1): grund['kurz'] = grund.get('kurz', 0) + 1; continue
                      rl = (pb_ - pa_) / lang; parallel = False
                      for f_ in np.linspace(.05, .95, max(5, int(lang / 8))):
                          q_ = pa_ + (pb_ - pa_) * f_
                          if _parallel_nah(S, q_[0], q_[1], rl, 32.0 if vn == 'Altstadt' else 38.0): parallel = True; break
                      if parallel: grund['parallel'] = grund.get('parallel', 0) + 1; continue
                      pfad, gut = pfad_bauen(enden, lin_c, S, w, sw, 32.0 if vn == 'Altstadt' else 38.0)
                      if not gut: grund['linie'] = grund.get('linie', 0) + 1; continue
                      best = (enden, lin_c, pfad); break
                  if best: break
            if best is None:
                stopp += 1
                an_schnell = bool((ndi.binary_dilation(m, iterations=4) & SCHNELL).any())
                if kl != 'weg' and m.sum() * M * M > 10000 and (set(grund) <= {'ende', 'klein', 'wenig'} or (an_schnell and kl == 'wohn' and Lv < 1.25 * cfg['ts'])):     # schmaler Rest an der Schnellstraße im Wohnviertel: Lärmschutzgrün (15.11.; Gewerbe bleibt Bauland – zweiter Prüfer)
                    T[m & (T == 8)] = 3; gruen_a5[0] += 1                  # A5: Restfläche ohne jeden Anschluss (Zwickel zwischen Chaussee, Damm und Grün) wird Grün
                    continue
                if DEBUG and m.sum() * M * M > 15000: print('  ! %s nicht geteilt %.2f ha bei' % (vn, m.sum() * M * M / 1e4), c.round(), 'Lu %.0f Lv %.0f' % (Lu, Lv), grund, flush=True)
                continue
            enden, lin, pfad = best
            x = {}
            an_sonder = any(e_[0] == 'strasse' and id(SEGSTR[e_[2]]) in SONDER_P for e_ in enden)      # an einer Sonderfläche: in beide Richtungen (sonst kommt man dort nicht wieder heraus, S11)
            if cfg.get('einbahn') and all(e_[0] == 'strasse' for e_ in enden) and not an_sonder: x['einbahn'] = einbahn; einbahn = -einbahn
            if any(e_[0] == 'wende' for e_ in enden): x['wende'] = [i_ for i_, e_ in enumerate(enden) if e_[0] == 'wende']; wenden += len(x['wende'])
            if any(e_[0] == 'zaun' for e_ in enden): x['zaun'] = [i_ for i_, e_ in enumerate(enden) if e_[0] == 'zaun']
            s = strasse(name(vn), kl, pfad, vn, **x)
            for art, qq, si in enden:
                if art != 'strasse': continue
                treff = next((k_ for k_ in OFFEN if math.dist(k_, qq) <= 1.5), None)
                arm = (np.array(pfad[1] if math.dist(pfad[0], qq) < 1e-6 else pfad[-2]) - np.array(qq)); arm = arm / (np.linalg.norm(arm) or 1)
                if treff is not None: OFFEN[treff][0] += 1; KREUZ.add(treff)
                else: KNOTEN.append(tuple(qq)); OFFEN[tuple(qq)] = [1, arm]
            rest = m & np.isin(T, (3, 8))
            if rest.sum() >= m.sum() - 2: stopp += 1; continue        # die Teilung hat die Fläche nicht geteilt
            lab2, n2 = ndi.label(rest)
            for k in range(1, n2 + 1): stapel.append((lab2 == k, richt if cfg.get('ausrichten') else None))
    # 4b. Markt nur für Fußgänger (Entscheidung 20:52, Variante A): jede Fahrstraße, die am Markt endet, wird an ihrer letzten Kreuzung davor geteilt;
    #     das Stück bis zum Markt wird Fußgängerzone (Pflaster über die ganze Straßenbreite). Autos biegen an der Kreuzung ab – keine Sackgasse, kein Wendekreis.
    def _bogen_pkt(p, f):
        acc = 0.0
        for a_, b_ in zip(p, p[1:]):
            l_ = math.dist(a_, b_)
            if acc + l_ >= f: t_ = (f - acc) / l_; return [a_[0] + t_ * (b_[0] - a_[0]), a_[1] + t_ * (b_[1] - a_[1])]
            acc += l_
        return list(p[-1])
    def _teil(p, f0, f1):
        out = [_bogen_pkt(p, f0)]; acc = 0.0
        for q_, (a_, b_) in zip(p[1:], zip(p, p[1:])):
            acc += math.dist(a_, b_)
            if f0 < acc < f1: out.append(list(q_))
        out.append(_bogen_pkt(p, f1)); return out
    def _bogen_von(p, q):
        best_ = (1e9, 0.0); acc = 0.0
        for a_, b_ in zip(p, p[1:]):
            dx_, dy_ = b_[0] - a_[0], b_[1] - a_[1]; l2_ = dx_ * dx_ + dy_ * dy_ or 1e-9; t_ = max(0, min(1, ((q[0] - a_[0]) * dx_ + (q[1] - a_[1]) * dy_) / l2_))
            d_ = math.hypot(q[0] - a_[0] - t_ * dx_, q[1] - a_[1] - t_ * dy_)
            if d_ < best_[0]: best_ = (d_, acc + t_ * math.sqrt(l2_))
            acc += math.sqrt(l2_)
        return best_
    fz_neu = []; teil_kn = []
    for s_ in [x_ for x_ in neu if x_['kl'] in FAHR]:
        p_ = s_['p']; lg_ = sum(math.dist(a_, b_) for a_, b_ in zip(p_, p_[1:]))
        for ie in (0, 1):
            e_ = p_[0] if ie == 0 else p_[-1]; j_, i_ = min(int(e_[1] / M), T.shape[0] - 1), min(int(e_[0] / M), T.shape[1] - 1)
            if not ndi.binary_dilation(PLM, iterations=3)[j_, i_]: continue
            # Knoten auf dieser Straße: Enden anderer Fahrstraßen auf ihr, Schnitte mit ihnen (Bogenlänge vom Markt-Ende aus)
            kn_ = []
            for o_ in haupt + neu:
                if o_ is s_ or o_['kl'] not in FAHR: continue
                for q_ in (o_['p'][0], o_['p'][-1]):
                    d_, f_ = _bogen_von(p_, q_)
                    if d_ < 1.5: kn_.append(f_)
                for q_ in schnitte(p_, o_['p']): kn_.append(_bogen_von(p_, q_)[1])
            kn_ = sorted((f_ if ie == 0 else lg_ - f_) for f_ in kn_)
            kn_ = [f_ for f_ in kn_ if f_ > 3]
            f_kn = kn_[0] if kn_ else lg_                                   # letzte Kreuzung vor dem Markt (vom Markt aus die erste)
            f0, f1 = (0.0, f_kn) if ie == 0 else (lg_ - f_kn, lg_)
            fz_neu.append(dict(n=s_['n'] + ' (Fußgängerzone)', kl='fuss', p=[[round(a_, 2), round(b_, 2)] for a_, b_ in _teil(p_, f0, f1)], w=0.0, sw=round(s_['w'] / 2 + s_['sw'], 2), viertel=s_['viertel'], neu=1))
            rest_ = (_teil(p_, f_kn, lg_) if ie == 0 else _teil(p_, 0.0, lg_ - f_kn)) if f_kn < lg_ - 1 else None
            s_['_weg'] = True if rest_ is None else False
            if rest_ is not None: s_['p'] = [[round(a_, 2), round(b_, 2)] for a_, b_ in rest_]; p_ = s_['p']; lg_ = sum(math.dist(a_, b_) for a_, b_ in zip(p_, p_[1:]))
            if s_.get('wende'): s_['wende'] = [x__ for x__ in s_['wende'] if x__ != ie] or None
            if not s_.get('wende'): s_.pop('wende', None)
            if rest_ is None: s_.pop('einbahn', None)
            teil_kn.append(_bogen_pkt(p_, 0.0 if ie == 0 else lg_) if rest_ is not None else None)
            if rest_ is None: break
    if fz_neu:
        neu[:] = [x_ for x_ in neu if not x_.get('_weg')]
        for x_ in neu: x_.pop('_weg', None)
        for z_ in fz_neu: d_ = band(z_); T[(d_ <= z_['sw']) & (T == 1)] = 2; neu.append(z_)
        for x_ in neu:                                                       # Fahrbahnen wieder herstellen, wo eine Kreuzung im Pflaster lag
            if x_['kl'] in FAHR: d_ = band(x_); T[(d_ <= x_['w'] / 2) & ~WASSER] = 1
        # An der Kreuzung vor der Fußgängerzone darf keine Einbahnstraße die einzige Abzweigung sein (zweiter Prüfer, Runde 3: sonst bleibt nur Wenden) –
        # Einbahn auf allen Straßen, die diese Kreuzungen berühren, aufheben
        for q_ in [q for q in teil_kn if q is not None]:
            for x_ in neu:
                if x_.get('einbahn') and _bogen_von(x_['p'], q_)[0] < 2.0: x_.pop('einbahn')
    # 5. Wendekreise an allen Wendestellen (Fahrbahn rund, Gehweg drumherum). Mitte so nah am Ende wie möglich, notfalls zur Seite oder zurück versetzt,
    #    damit der Kreis samt Gehweg nicht ins Wasser, auf den Damm, auf einen Körper oder einen Platz reicht.
    schlecht = WASSER | DAMM | np.isin(T, (5, 9)) | PLM | RES
    schlecht[0, :] = schlecht[-1, :] = schlecht[:, 0] = schlecht[:, -1] = True     # Kartenrand (Geländer)
    DB = ndi.distance_transform_edt(~schlecht) * M
    WK = []; ohne_platz = []
    for s_ in neu:
        for ie in s_.get('wende', []):
            R = WENDE_R.get(s_['kl'])
            if R is None: continue
            pp = s_['p']; e = np.array(pp[-1] if ie == 1 else pp[0], float); vor = np.array(pp[-2] if ie == 1 else pp[1], float)
            r_in = (vor - e) / (np.linalg.norm(vor - e) or 1); quer = np.array([-r_in[1], r_in[0]]); best_ = None
            for zur in np.arange(0, 2 * R + s_['sw'] + 4.1, 1.0):
                for seit in sorted(np.arange(-(R - s_['w'] / 2), R - s_['w'] / 2 + .1, 1.0), key=abs):
                    cc = e + r_in * zur + quer * seit; j_, i_ = int(cc[1] / M), int(cc[0] / M)
                    if not (0 <= j_ < T.shape[0] and 0 <= i_ < T.shape[1]): continue
                    if DB[j_, i_] - M / 2 >= R + s_['sw']:
                        if best_ is None or zur + abs(seit) < best_[0]: best_ = (zur + abs(seit), cc)
                        break
            if best_ is None: ohne_platz.append('%s (%.0f, %.0f)' % (s_['n'], *e)); continue
            cx_, cy_ = best_[1]; d = np.hypot(X - cx_, Y - cy_)
            T[(d <= R + s_['sw']) & np.isin(T, (3, 8))] = 2; T[(d <= R) & np.isin(T, (2, 3, 8))] = 1
            WK.append(dict(x=round(float(cx_), 1), y=round(float(cy_), 1), r=R, sw=s_['sw'], strasse=s_['n'], ende=ie))
            # Die Straße endet, wo ihre Achse dem Kreismittelpunkt am nächsten ist (Meldung 17.11., 12:15, Auftrag 2026-11-17-1231): sonst ragt sie bei einem
            # zur Seite versetzten Kreis aus ihm heraus (Ausbuchtung, Hafen West). Nur kürzen, nie verlängern; die Felder T bleiben (L3 rechnet sie aus der Geometrie).
            zur_ = float(np.dot(np.array([cx_, cy_]) - e, r_in))
            if zur_ > 0.01:
                q_ = e + r_in * zur_; q_ = [float(q_[0]), float(q_[1])]   # genau auf der Achse, nicht gerundet (gerundet drehte sich die Straße um Zentimeter: Nadel 85 m, zweiter Prüfer 1231)
                if ie == 1: s_['p'][-1] = q_
                else: s_['p'][0] = q_
    return neu, dict(sonder=SONDER, sonder_verlaengert=verlaengert, gestoppt=stopp, gruen_a5=gruen_a5[0], fussgaengerzonen=len(fz_neu), wendestellen=wenden, wendekreise=len(WK), ohne_platz=ohne_platz), WK
