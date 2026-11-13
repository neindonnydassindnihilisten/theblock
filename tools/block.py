# DER BLOCK – Generator für das neue Viertel (V68, 11.11.2026, Wunsch des Projektinhabers:
# „ein ganzes neues, größeres Viertel so realistisch wie möglich nach GTA-2-Vorbild generieren").
# Aufbau von Grund auf, in dieser Reihenfolge (jede Stufe baut nur auf der vorigen auf – nichts wird nachträglich zurechtgeschnitten):
#   1 Wasser      Fluss mit Fließrichtung, Kanal zweigt ab und mündet wieder, Hafenbecken
#   2 Straßen     Schnellstraße, Hauptstraßen (von Hand gelegt), Wohnstraßen und Gassen je Viertel als gedrehtes Raster;
#                 alle Linien werden an ihren Schnittpunkten zu einem Netz verknüpft, Stummel fallen weg (keine Sackgassen wie in GTA 2)
#   3 Hochbahn    Strecke mit vier Bahnhöfen, im Westen weiter in den alten Kiez
#   4 Orte        Bahnhofsplatz, Markt, Kirche, Stadtpark, Bolzplatz, Gasometer, Wasserturm, Schrottplatz
#   5 Häuser      Grundstück für Grundstück entlang der Gehwegkante; ein Haus entsteht nur, wo wirklich frei ist
#   6 Fahrspuren, Läden, Telefone, Haltestellen, Zonen
# Maße aus den Originalkarten übertragen (dort Straße 2–4 Felder, Gehweg 1; unsere Felder sind feiner, Autos 1,6-mal so groß).
# Ergebnis: art/block/block.json (gleiches Format wie art/kiez/kiez.json + wasser, bahn, viertel, orte), Bild art/block/grundriss.png
# Aufruf: python3 tools/block.py
import json, math, os, random, collections
import numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageDraw

W = H = 512
SS = 4                                   # feines Raster für Flächen (4 Punkte je Feld)
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
DACH_ST = dict(rot=1, braun=0, grau=2, gelb=0, flach=5, karo=0)
rng = random.Random(1994)
ZIEL = 'art/block/block.json'
os.makedirs('art/block', exist_ok=True)


# ---------------------------------------------------------------- Linien
def spline(P, step=6.0):
    """Catmull-Rom durch die Punkte, etwa alle `step` Felder ein Punkt."""
    P = [np.array(p, float) for p in P]
    if len(P) < 3:
        return [tuple(p) for p in P]
    Q = [P[0]] + P + [P[-1]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        n = max(1, int(np.linalg.norm(c - b) / step))
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3)))
    out.append(tuple(P[-1]))
    return out


def laenge(p):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:]))


def dicht(p, step=1.0):
    """Linie in gleichmäßigen Schritten abtasten: Liste (x, y, tx, ty)."""
    out = []; rest = 0.0
    for a, b in zip(p, p[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 1e-9: continue
        tx, ty = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        s = rest
        while s <= L:
            out.append((a[0] + tx * s, a[1] + ty * s, tx, ty)); s += step
        rest = s - L
    return out


def mal(mask, p, breite, wert=1):
    pts = np.round(np.array(p) * SS).astype(np.int32).reshape(-1, 1, 2)
    cv2.polylines(mask, [pts], False, wert, max(1, int(round(breite * SS))), cv2.LINE_8)
    r = breite * SS / 2
    for q in (p[0], p[-1]):
        cv2.circle(mask, (int(round(q[0] * SS)), int(round(q[1] * SS))), int(r), wert, -1)


def feld(maskSS):
    """feines Raster -> Felder (Feldmitte zählt)"""
    return maskSS[SS // 2::SS, SS // 2::SS] > 0


def poly(mask, P, wert=1):
    cv2.fillPoly(mask, [np.round(np.array(P) * SS).astype(np.int32)], wert)


def kreis(c, r, n=14):
    return [(c[0] + math.cos(i / n * 2 * math.pi) * r, c[1] + math.sin(i / n * 2 * math.pi) * r) for i in range(n)]


def recht(cx, cy, w, h, a=0.0):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


# ================================================================ 1 WASSER
# Der Fluss kommt von Norden (Quelle außerhalb) und fließt nach Südosten zum Hafen hinaus.
FLUSS = spline([(118, -12), (128, 40), (150, 118), (190, 168), (236, 204), (296, 248), (344, 292), (384, 334), (440, 362), (530, 384)], 5)
FLUSS_W = 15.0
# Der Kanal zweigt oben ab, umrundet die Stadtmitte und mündet unten wieder in den Fluss.
KANAL = spline([(166, 142), (204, 126), (262, 116), (340, 108), (404, 118), (440, 154), (452, 214), (446, 268), (422, 310), (398, 340)], 5)
KANAL_W = 7.0
# Hafenbecken: zweigt am Unterlauf nach Süden ab
BECKEN = [(452, 368), (498, 376), (498, 448), (452, 448)]
wasserSS = np.zeros((H * SS, W * SS), np.uint8)
mal(wasserSS, FLUSS, FLUSS_W); mal(wasserSS, KANAL, KANAL_W); poly(wasserSS, BECKEN)
wasser = feld(wasserSS)
dwasser = ndimage.distance_transform_edt(~wasser)       # Abstand zum Wasser in Feldern

# ================================================================ Viertel
# Land wird vom Wasser in Stücke geteilt; innerhalb eines Stücks gehört jedes Feld zum nächsten Kern.
# art: wie gebaut wird · k: Viertel-Art des Spiels (Schicht, Verkehr, Passanten) · winkel/abst: Straßenraster
VIERTEL = [
    dict(n='Mitte',        art='mitte',    k='altstadt',  kern=(300, 196), winkel=-7,  abst=(50, 40)),
    dict(n='Kanalviertel', art='altbau',   k='kiez',      kern=(392, 238), winkel=14,  abst=(54, 42)),
    dict(n='Nordend',      art='altbau',   k='kiez',      kern=(262, 52),  winkel=4,   abst=(56, 42)),
    dict(n='Wasserturm',   art='altbau',   k='uptown',    kern=(408, 52),  winkel=-5,  abst=(56, 42)),
    dict(n='Ostkreuz',     art='einfach',  k='kiez',      kern=(486, 236), winkel=10,  abst=(52, 40)),
    dict(n='Siedlung',     art='siedlung', k='yard',      kern=(52, 86),   winkel=-10, abst=(46, 31)),
    dict(n='Platte',       art='platte',   k='platte',    kern=(56, 300),  winkel=5,   abst=(62, 54)),
    dict(n='Brache',       art='kaputt',   k='platte',    kern=(176, 286), winkel=22,  abst=(46, 36)),
    dict(n='Gewerbehof',   art='gewerbe',  k='industrie', kern=(286, 392), winkel=38,  abst=(70, 54)),
    dict(n='Hafen',        art='hafen',    k='hafen',     kern=(432, 440), winkel=0,   abst=(64, 60)),
    dict(n='Stadtrand',    art='rand',     k='industrie', kern=(200, 506), winkel=0,   abst=(999, 999)),
]
lab, _ = ndimage.label(~wasser)
yy, xx = np.mgrid[0:H, 0:W]
vid = np.full((H, W), -1, int); best = np.full((H, W), 1e18)
for i, v in enumerate(VIERTEL):
    kx, ky = v['kern']; l = lab[int(min(ky, H - 1)), kx]
    d = (xx - kx) ** 2 + (yy - ky) ** 2
    m = (lab == l) & (d < best); vid[m] = i; best[m] = d[m]
# der Stadtrand liegt südlich der Schnellstraße (wird unten nachgezogen)

# ================================================================ 2 STRASSEN
# (Punkte, Fahrbahnbreite, Gehweg, Art)
STR = []


def strasse(P, w, sw, art, glatt=True):
    STR.append(dict(p=spline(P, 7) if glatt else list(P), w=w, sw=sw, art=art))


# Schnellstraße im Süden (ohne Hausfronten), drei Anschlüsse in die Stadt
strasse([(-8, 452), (70, 462), (150, 474), (250, 484), (350, 486), (430, 480), (520, 462)], 9, 1.6, 'schnell')
# Hauptstraßen
strasse([(62, -8), (66, 60), (74, 130), (92, 226), (106, 330), (116, 400), (122, 470)], 6, 3, 'haupt')                       # Westtangente
strasse([(-8, 204), (50, 214), (92, 226), (170, 236), (238, 218), (292, 198), (368, 190), (444, 180), (520, 168)], 6, 3, 'haupt')  # Hauptstraße West–Ost (zwei Brücken)
strasse([(302, -8), (298, 56), (300, 112), (294, 160), (292, 198), (304, 250), (326, 322), (338, 410), (346, 486)], 6, 3, 'haupt')  # Achse Nord–Süd (Kanal- und Flussbrücke)
strasse([(66, 60), (104, 70), (136, 78), (214, 68), (298, 56), (398, 60), (456, 84), (520, 96)], 6, 3, 'haupt')               # Nordring (Flussbrücke)
strasse([(452, -8), (456, 84), (468, 176), (476, 258), (454, 330), (444, 398), (436, 482)], 6, 3, 'haupt')                    # Osttangente (Flussbrücke)
strasse([(106, 330), (196, 342), (268, 362), (338, 410), (400, 404), (444, 398)], 6, 3, 'haupt')                             # Uferstraße Süd
strasse([(-8, 356), (40, 348), (106, 330)], 5, 2.4, 'strasse')                                                               # Plattenzubringer
strasse([(204, 227), (232, 268), (268, 362), (250, 484)], 5, 2.4, 'strasse')                                                 # Brachenweg zum zweiten Anschluss

haupt = [s for s in STR]
hauptSS = np.zeros((H * SS, W * SS), np.uint8)
for s in haupt: mal(hauptSS, s['p'], 1)
dhaupt = ndimage.distance_transform_edt(hauptSS == 0)[SS // 2::SS, SS // 2::SS] / SS

# Stadtrand: alles südlich der Schnellstraße
sch = dicht(STR[0]['p'])
sy = np.interp(np.arange(W), [q[0] for q in sch], [q[1] for q in sch])
vid[(yy > sy[None, :] + 6) & (vid >= 0)] = len(VIERTEL) - 1

# Orte, die frei bleiben (keine Wohnstraßen hindurch): Stadtpark, Bahnhofsplatz, Markt, Bolzplatz, Schrottplatz
PARK = [(188, 16), (236, 12), (248, 44), (226, 60), (192, 54)]
frei_fuer_raster = np.zeros((H * SS, W * SS), np.uint8); poly(frei_fuer_raster, PARK)
keinraster = feld(frei_fuer_raster)

# Wohnstraßen: je Viertel ein gedrehtes Raster, an Viertelgrenze und Ufer abgeschnitten
ART_STR = dict(mitte=(4.5, 2.4, 3.0), altbau=(4.5, 2.4, 4.5), einfach=(4.5, 2.4, 3.0), siedlung=(4.0, 2.0, 4.0), platte=(5, 2.4, 5),
               kaputt=(4.0, 2.0, 3.0), gewerbe=(5.5, 2.0, 5.5), hafen=(5.5, 2.0, 5.5))


def raster(i, v):
    if v['art'] not in ART_STR: return
    w, sw, w2 = ART_STR[v['art']]
    a = math.radians(v['winkel']); ca, sa = math.cos(a), math.sin(a)
    kx, ky = v['kern']; du, dv = v['abst']
    ok = (vid == i) & (dwasser > 12.5) & ~keinraster
    R = 420
    for richtung in (0, 1):
        ab = du if richtung == 0 else dv
        k = -R // ab
        n = 0
        while k * ab < R:
            off = k * ab + rng.uniform(-.14, .14) * ab; k += 1; n += 1
            # Linie quer (richtung 0: Linien laufen entlang v, versetzt um off entlang u)
            pts = []
            for s in np.arange(-R, R, 1.0):
                u, vv = (off, s) if richtung == 0 else (s, off)
                x, y = kx + u * ca - vv * sa, ky + u * sa + vv * ca
                pts.append((x, y))
            # Stücke im Viertel
            lauf = []
            for (x, y) in pts + [(-99, -99)]:
                inn = 1 <= x < W - 1 and 1 <= y < H - 1 and ok[int(y), int(x)]
                if inn: lauf.append((x, y)); continue
                if len(lauf) >= 14:
                    # Stücke, die lange dicht neben einer Hauptstraße herlaufen, fallen weg
                    nah = [dhaupt[int(q[1]), int(q[0])] < 11 for q in lauf]
                    teil = []; j = 0
                    while j < len(lauf):
                        if nah[j]:
                            e = j
                            while e < len(lauf) and nah[e]: e += 1
                            if e - j > 16:
                                if len(teil) >= 14: fertig(teil, richtung, n, w, sw, w2)
                                teil = []; j = e; continue
                            teil += lauf[j:e]; j = e
                        else:
                            teil.append(lauf[j]); j += 1
                    if len(teil) >= 14: fertig(teil, richtung, n, w, sw, w2)
                lauf = []


def fertig(teil, richtung, n, w, sw, w2):
    # an beiden Enden bis zu 14 Felder verlängern, solange es Land ist (damit die Linie die nächste Straße trifft)
    def ext(p, q):
        dx, dy = p[0] - q[0], p[1] - q[1]; L = math.hypot(dx, dy) or 1; dx /= L; dy /= L
        e = p
        for s in range(1, 46):
            x, y = p[0] + dx * s, p[1] + dy * s
            if not (0 <= x < W and 0 <= y < H) or dwasser[int(y), int(x)] < 7: return p
            if alleSS[int(y * SS), int(x * SS)]: return (x + dx * 2, y + dy * 2)      # Straße getroffen: knapp drüber hinaus
        return p
    a = ext(teil[0], teil[min(3, len(teil) - 1)]); b = ext(teil[-1], teil[-min(4, len(teil))])
    gasse = (richtung == 1 and n % 2 == 0)
    mal(alleSS, [a, b], 1.5)
    STR.append(dict(p=[a, b], w=w2 if gasse else w, sw=sw if not gasse else min(sw, 1.8), art='gasse' if gasse and w2 < 4 else 'strasse'))


# Uferstraßen: auf jedem Landstück läuft in 11 Feldern Abstand eine Straße am Wasser entlang (daran hängen die Wohnstraßen)
for l in range(1, lab.max() + 1):
    m = (lab == l)
    if m.sum() < 3000: continue
    cs, _ = cv2.findContours(((dwasser >= 11) & m).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        pts = [(float(q[0][0]) + .5, float(q[0][1]) + .5) for q in c]
        if len(pts) < 40: continue
        gut = [4 < x < W - 4 and 4 < y < H - 4 and dwasser[int(y), int(x)] < 13.5 and dhaupt[int(y), int(x)] > 10 for x, y in pts]
        k0 = gut.index(False) if False in gut else 0
        pts = pts[k0:] + pts[:k0]; gut = gut[k0:] + gut[:k0]; lauf = []
        for q, g_ in list(zip(pts, gut)) + [(None, False)]:
            if g_: lauf.append(q); continue
            if len(lauf) >= 26:
                eps = cv2.approxPolyDP(np.array(lauf, np.float32).reshape(-1, 1, 2), 2.2, False).reshape(-1, 2)
                STR.append(dict(p=spline([tuple(map(float, q)) for q in eps], 6), w=4.5, sw=2.4, art='strasse', ufer=True))
            lauf = []
alleSS = np.zeros((H * SS, W * SS), np.uint8)
for s_ in STR: mal(alleSS, s_['p'], 1.5)
for i, v in enumerate(VIERTEL): raster(i, v)


# ---- alle Linien zu einem Netz verknüpfen
def schnitt(a, b, c, d):
    r = (b[0] - a[0], b[1] - a[1]); s = (d[0] - c[0], d[1] - c[1]); den = r[0] * s[1] - r[1] * s[0]
    if abs(den) < 1e-9: return None
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6: return t, u
    return None


def netz():
    S = len(STR); cuts = [[] for _ in STR]          # je Straße: (Länge entlang, Punkt)
    cum = []
    for s in STR:
        c = [0.0]
        for a, b in zip(s['p'], s['p'][1:]): c.append(c[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        cum.append(c)
    bb = [(min(q[0] for q in s['p']), min(q[1] for q in s['p']), max(q[0] for q in s['p']), max(q[1] for q in s['p'])) for s in STR]
    for i in range(S):
        for j in range(i + 1, S):
            if bb[i][0] > bb[j][2] or bb[j][0] > bb[i][2] or bb[i][1] > bb[j][3] or bb[j][1] > bb[i][3]: continue
            pi, pj = STR[i]['p'], STR[j]['p']
            for a in range(len(pi) - 1):
                for b in range(len(pj) - 1):
                    r = schnitt(pi[a], pi[a + 1], pj[b], pj[b + 1])
                    if r:
                        t, u = r; P = (pi[a][0] + (pi[a + 1][0] - pi[a][0]) * t, pi[a][1] + (pi[a + 1][1] - pi[a][1]) * t)
                        cuts[i].append((cum[i][a] + t * (cum[i][a + 1] - cum[i][a]), P)); cuts[j].append((cum[j][b] + u * (cum[j][b + 1] - cum[j][b]), P))
    N = []                                           # Knoten: [x, y]

    def knoten(P, r=4.0):
        for k, q in enumerate(N):
            if math.hypot(q[0] - P[0], q[1] - P[1]) < r: return k
        N.append([P[0], P[1]]); return len(N) - 1
    # erst die echten Schnittpunkte, Hauptstraßen zuerst (die bestimmen die Lage)
    for i in range(S):
        for (s, P) in cuts[i]: knoten(P)
    E = []
    for i, st in enumerate(STR):
        c = sorted(cuts[i]); pts = st['p']
        marken = [(0.0, pts[0])] + c + [(cum[i][-1], pts[-1])]
        for (s0, P0), (s1, P1) in zip(marken, marken[1:]):
            if s1 - s0 < 4: continue
            k0, k1 = knoten(P0), knoten(P1)
            if k0 == k1: continue
            mid = [pts[m] for m in range(len(pts)) if s0 + 3 < cum[i][m] < s1 - 3]
            # V70: Punkte nahe an den Knoten fallen weg (der Knoten kann ein paar Felder neben dem Schnittpunkt liegen) und
            # Spitzkehren werden geglättet – sonst rundet das Spiel einen Rückläufer zu einer Gehweg-Schleife
            A_, B_ = tuple(N[k0]), tuple(N[k1])
            mid = [q for q in mid if math.hypot(q[0] - A_[0], q[1] - A_[1]) > 5 and math.hypot(q[0] - B_[0], q[1] - B_[1]) > 5]
            P_ = [A_] + mid + [B_]
            while len(P_) > 2:
                weg = None
                for m in range(1, len(P_) - 1):
                    ax, ay = P_[m][0] - P_[m - 1][0], P_[m][1] - P_[m - 1][1]; bx, by = P_[m + 1][0] - P_[m][0], P_[m + 1][1] - P_[m][1]
                    la, lb = math.hypot(ax, ay) or 1, math.hypot(bx, by) or 1
                    if (ax * bx + ay * by) / (la * lb) < -0.2: weg = m; break
                if weg is None: break
                P_.pop(weg)
            E.append(dict(a=k0, b=k1, p=P_, w=st['w'], sw=st['sw'], art=st['art']))
    # doppelte Kanten zwischen denselben Knoten: die breitere bleibt
    seen = {}
    for e in E:
        k = (min(e['a'], e['b']), max(e['a'], e['b']))
        if k not in seen or seen[k]['w'] < e['w']: seen[k] = e
    E = list(seen.values())
    nass = lambda e: any(dwasser[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))] < 1 for q in dicht(e['p'], 2))
    E = [e for e in E if e['art'] in ('haupt', 'schnell') or not nass(e)]
    # Stummel weg: Kanten, deren Ende nirgends weiterführt (außer am Kartenrand)
    rand = lambda q: q[0] < 3 or q[1] < 3 or q[0] > W - 3 or q[1] > H - 3
    def stummel(E):
        while True:
            deg = collections.Counter()
            for e in E: deg[e['a']] += 1; deg[e['b']] += 1
            weg = [e for e in E if ((deg[e['a']] == 1 and not rand(N[e['a']])) or (deg[e['b']] == 1 and not rand(N[e['b']]))) and laenge(e['p']) < 18]
            if not weg: return E
            E = [e for e in E if e not in weg]
    E = stummel(E)
    # V71 (Prüfung „Aufbau und Logik"): Straßen, die zu dicht neben einer anderen herlaufen (Gehwege überlappen), fallen weg –
    # die schmalere/kürzere zuerst; Hauptstraßen bleiben immer
    def proben(e, step=2.0):
        return [(q[0], q[1]) for q in dicht(e['p'], step)]
    def dseg(q, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy or 1; u = max(0, min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2))
        return math.hypot(q[0] - a[0] - dx * u, q[1] - a[1] - dy * u)
    rang = lambda e: (e['art'] in ('haupt', 'schnell'), e['w'], laenge(e['p']))
    for e in sorted(E, key=rang):
        if e['art'] in ('haupt', 'schnell') or e not in E: continue
        pr = proben(e); pr = pr[3:-3] if len(pr) > 8 else []
        if not pr: continue
        schlecht = 0
        for q in pr:
            for f in E:
                if f is e or {f['a'], f['b']} & {e['a'], e['b']}: continue
                lim = (e['w'] + f['w']) / 2 + e['sw'] + f['sw'] + .5
                if any(dseg(q, a_, b_) < lim for a_, b_ in zip(f['p'], f['p'][1:])): schlecht += 1; break
        if schlecht > .3 * len(pr): E.remove(e)
    # spitze Einmündungen (unter 25°): die schwächere Straße fällt weg
    def ri(e, n):
        p = e['p'] if e['a'] == n else e['p'][::-1]
        for q in p[1:]:
            if math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > 5: return math.atan2(q[1] - p[0][1], q[0] - p[0][0])
        return math.atan2(p[-1][1] - p[0][1], p[-1][0] - p[0][0])
    for _ in range(3):
        arme = collections.defaultdict(list)
        for e in E: arme[e['a']].append(e); arme[e['b']].append(e)
        weg = set()
        for n, A in arme.items():
            for i in range(len(A)):
                for j in range(i + 1, len(A)):
                    d = abs((ri(A[i], n) - ri(A[j], n) + math.pi) % (2 * math.pi) - math.pi)
                    if d < math.radians(25):
                        s_ = min(A[i], A[j], key=rang)
                        if s_['art'] not in ('haupt', 'schnell'): weg.add(id(s_))
        if not weg: break
        E = stummel([e for e in E if id(e) not in weg])
    # V71: Sackgassen, die kurz vor einer anderen Straße enden (übrig nach dem Ausdünnen), werden geradeaus bis dorthin verlängert
    def anschliessen(E):
        neu = 0
        for _ in range(3):
            deg = collections.Counter()
            for e in E: deg[e['a']] += 1; deg[e['b']] += 1
            enden = [(e, n) for e in E for n in (e['a'], e['b']) if deg[n] == 1 and not rand(N[n])]
            if not enden: break
            geaendert = False
            for e, n in enden:
                if e not in E: continue
                p = e['p'] if e['a'] == n else e['p'][::-1]
                q0 = p[0]; q1 = next((q for q in p[1:] if math.hypot(q[0] - q0[0], q[1] - q0[1]) > 4), p[-1])
                dx, dy = q0[0] - q1[0], q0[1] - q1[1]; L = math.hypot(dx, dy) or 1; dx /= L; dy /= L
                ziel = (q0[0] + dx * 18, q0[1] + dy * 18); best = None
                for f in E:
                    if f is e: continue
                    for si, (a_, b_) in enumerate(zip(f['p'], f['p'][1:])):
                        r = schnitt(q0, ziel, a_, b_)
                        if r and r[0] > 1e-3 and (best is None or r[0] < best[0]): best = (r[0], f, si, r[1])
                if not best: continue
                tt_, f, si, u = best; Hp = (q0[0] + (ziel[0] - q0[0]) * tt_, q0[1] + (ziel[1] - q0[1]) * tt_)
                if any(dwasser[min(H - 1, int(q0[1] + dy * k)), min(W - 1, int(q0[0] + dx * k))] < 1 for k in range(int(tt_ * 18) + 1)): continue
                a_, b_ = f['p'][si], f['p'][si + 1]; fw = math.atan2(b_[1] - a_[1], b_[0] - a_[0])
                if abs(math.sin(fw - math.atan2(dy, dx))) < math.sin(math.radians(35)): continue
                # an einen nahen Knoten anhängen oder die Straße teilen
                nn = next((k for k in (f['a'], f['b']) if math.hypot(N[k][0] - Hp[0], N[k][1] - Hp[1]) < 6), None)
                if nn is None:
                    nn = len(N); N.append([Hp[0], Hp[1]])
                    f1 = dict(f, b=nn, p=f['p'][:si + 1] + [Hp]); f2 = dict(f, a=nn, p=[Hp] + f['p'][si + 1:])
                    E.remove(f); E += [f1, f2]
                Q = tuple(N[nn])
                if e['a'] == n: e['p'] = [Q] + e['p']; e['a'] = nn
                else: e['p'] = e['p'] + [Q]; e['b'] = nn
                neu += 1; geaendert = True
            if not geaendert: break
        print('  Sackgassen angeschlossen:', neu)
        return E
    E = anschliessen(E)
    # nur das größte zusammenhängende Netz bleibt (sonst fahren Autos auf Inseln ewig im Kreis)
    adj = collections.defaultdict(set)
    for e in E: adj[e['a']].add(e['b']); adj[e['b']].add(e['a'])
    seen = {}; c = 0
    for n in adj:
        if n in seen: continue
        st_ = [n]
        while st_:
            m = st_.pop()
            if m in seen: continue
            seen[m] = c; st_ += list(adj[m])
        c += 1
    groesste = collections.Counter(seen.values()).most_common(1)[0][0]
    E = [e for e in E if seen[e['a']] == groesste]
    return N, E


N, E = netz()
print('Netz:', len(N), 'Knoten,', len(E), 'Straßenstücke')

# Flächen der Straßen
roadSS = np.zeros((H * SS, W * SS), np.uint8); walkSS = np.zeros((H * SS, W * SS), np.uint8)
for e in E:
    mal(walkSS, e['p'], e['w'] + 2 * e['sw']); mal(roadSS, e['p'], e['w'])
road = feld(roadSS)
# Gehweg-Felder etwas schmaler als das gemalte Band (das Band deckt den Rest zu; sonst schauen eckige Plattenfelder heraus)
walkF = np.zeros((H * SS, W * SS), np.uint8)
for e in E: mal(walkF, e['p'], e['w'] + 2 * e['sw'] - 1.1)
walk = feld(walkF) & ~road

# ================================================================ 3 HOCHBAHN
# Von Westen (weiter in den alten Kiez) über die Platte, die Brache und den Fluss zum Bahnhof Mitte, dann nach Nordosten hinaus.
BAHN = spline([(-10, 318), (60, 322), (128, 300), (180, 268), (228, 232), (286, 186), (350, 160), (412, 128), (470, 98), (524, 80)], 6)
BAHN_W = 4.6
BAHNHOF = [dict(n='Platte', s=0.115), dict(n='Brache', s=0.33), dict(n='Block Mitte', s=0.545), dict(n='Wasserturm', s=0.80)]
bd = dicht(BAHN)
for b in BAHNHOF:
    q = bd[int(b['s'] * (len(bd) - 1))]; b['x'], b['y'], b['tx'], b['ty'] = q
bahnSS = np.zeros((H * SS, W * SS), np.uint8); mal(bahnSS, BAHN, BAHN_W + 1.0)
unterbahn = feld(bahnSS)

# ================================================================ 4 ORTE
# belegt: hier darf kein Haus stehen (feines Raster)
occ = np.zeros((H * SS, W * SS), np.uint8)
occ[walkSS > 0] = 1
ufer = cv2.dilate(wasserSS, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(5.5 * SS), int(5.5 * SS))))
occ[ufer > 0] = 1
occ[:SS * 2, :] = 1; occ[-SS * 2:, :] = 1; occ[:, :SS * 2] = 1; occ[:, -SS * 2:] = 1
occ[cv2.dilate(bahnSS, np.ones((3, 3), np.uint8)) > 0] = 1          # unter der Hochbahn bleibt frei
grund = np.zeros((H, W), int)                                        # Bodenart, die ein Ort vorgibt (0 = nichts)
ORTE = []; HAUS = []; GR=collections.Counter()
plaetze = []


def platz(P, boden, name, sperr=True):
    m = np.zeros((H * SS, W * SS), np.uint8); poly(m, P)
    if sperr: occ[m > 0] = 1
    f = feld(m) & ~road & ~wasser
    grund[f] = boden
    ORTE.append(dict(n=name, p=[[round(x, 2), round(y, 2)] for x, y in P]))
    return f


def haus(P, h, d, a=0.0, rund=False, art='', frei=False):
    """Haus eintragen, wenn die Fläche frei ist (etwas eingerückt geprüft, damit Nachbarn Wand an Wand stehen dürfen)."""
    P = [(float(x), float(y)) for x, y in P]
    cx = sum(p[0] for p in P) / len(P); cy = sum(p[1] for p in P) / len(P)
    fl = abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
    if fl < 9: return None
    x0 = max(0, int(min(p[0] for p in P) * SS) - 2); y0 = max(0, int(min(p[1] for p in P) * SS) - 2)
    x1 = min(W * SS, int(max(p[0] for p in P) * SS) + 3); y1 = min(H * SS, int(max(p[1] for p in P) * SS) + 3)
    if x1 <= x0 or y1 <= y0: return None
    def ras(Q):
        m = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillPoly(m, [np.round((np.array(Q) * SS - (x0, y0))).astype(np.int32)], 1); return m
    if not frei:
        ein = []
        for (x, y) in P:
            L = math.hypot(cx - x, cy - y) or 1; k = min(.4, L * .3) / L
            ein.append((x + (cx - x) * k, y + (cy - y) * k))
        tr = occ[y0:y1, x0:x1][ras(ein) > 0]
        if tr.any():
            GR[int(tr.max())] += 1; return None
    occ[y0:y1, x0:x1] = np.maximum(occ[y0:y1, x0:x1], ras(P)*2)
    hh = dict(p=P, h=int(h), d=d, a=a, art=art, rund=rund); HAUS.append(hh); return hh


# Treppentürme der Bahnhöfe (V71): an einer freien Stelle längs der Trasse, nicht auf Straße oder Wasser; ein kleiner Platz davor
for b in BAHNHOF:
    best = None
    for tu in (-10.2, 10.2, -12.5, 12.5, -15, 15, -8.5, 8.5, -18, 18, -21, 21):
        x, y = b['x'] + b['tx'] * tu, b['y'] + b['ty'] * tu
        if not (5 < x < W - 5 and 5 < y < H - 5): continue
        bad = sum(1 for dx in range(-3, 4) for dy in range(-3, 4) if road[int(y + dy), int(x + dx)] or wasser[int(y + dy), int(x + dx)])
        weich = sum(1 for dx in range(-2, 3) for dy in range(-2, 3) if walk[int(y + dy), int(x + dx)])
        sc = bad * 10 + weich + abs(tu) * .15
        if best is None or sc < best[0]: best = (sc, tu, x, y)
    _, tu, x, y = best; b['tu'] = round(tu, 2)
    platz(recht(x, y, 7, 7, math.atan2(b['ty'], b['tx'])), T['WALK'], 'Treppe ' + b['n'])
# Stadtpark im Nordend mit Wegen
platz(PARK, T['GRASS'], 'Stadtpark')
WEGE = [[(190, 20), (214, 36), (244, 42)], [(214, 14), (214, 36), (222, 58)], [(194, 52), (214, 36), (236, 16)]]
# Bahnhofsplatz und Bahnhofshalle (unter der Hochbahn, am Kreuz der Hauptstraßen)
bm = BAHNHOF[2]; nx, ny = -bm['ty'], bm['tx']
platz(recht(bm['x'] + nx * 15, bm['y'] + ny * 15, 34, 18, math.atan2(bm['ty'], bm['tx'])), T['WALK'], 'Bahnhofsplatz')
# Markt in der Mitte
MARKT = recht(338, 226, 30, 22, math.radians(-7)); platz(MARKT, T['WALK'], 'Markt')
# Bolzplatz in der Platte, Schrottplatz im Gewerbehof
BOLZ = recht(40, 262, 20, 12, math.radians(5)); platz(recht(40, 262, 26, 18, math.radians(5)), T['WALK'], 'Bolzplatz')
platz(recht(232, 420, 34, 26, math.radians(38)), T['HOF'], 'Schrottplatz')
# Hafenkai rund ums Becken
platz([(440, 366), (510, 372), (510, 460), (440, 460)], T['WALK'], 'Kai', sperr=False)

# ================================================================ 5 HÄUSER
# je Bauart: Grundstücksbreite, Tiefe, Stockwerke, Dächer, Lückenanteil, Abstand vom Gehweg, Boden im Blockinneren
BAU = dict(
    mitte=dict(b=(6, 10), t=(8, 10), h=(4, 6), d=['grau', 'grau', 'rot', 'flach', 'braun'], luecke=.03, vor=0, innen='HOF', hinter=.3),
    altbau=dict(b=(5, 8), t=(7, 9), h=(4, 5), d=['rot', 'rot', 'braun', 'grau', 'gelb'], luecke=.05, vor=0, innen='HOF', hinter=.25),
    einfach=dict(b=(5, 8), t=(6, 8), h=(3, 5), d=['rot', 'braun', 'braun', 'grau', 'flach'], luecke=.1, vor=0, innen='HOF', hinter=.15),
    kaputt=dict(b=(4, 7), t=(5, 8), h=(1, 4), d=['braun', 'grau', 'flach', 'flach', 'rot'], luecke=.36, vor=0, innen='HOF', hinter=.08),
    siedlung=dict(b=(4, 5.5), t=(4, 5.5), h=(1, 2), d=['rot', 'rot', 'braun', 'gelb'], luecke=.34, vor=2.6, innen='GRASS', hinter=0),
    platte=dict(b=(22, 34), t=(5, 5.6), h=(6, 9), d=['flach'], luecke=.42, vor=6.5, innen='GRASS', hinter=0),
    gewerbe=dict(b=(12, 22), t=(10, 16), h=(1, 2), d=['flach', 'flach', 'karo', 'grau'], luecke=.3, vor=3, innen='HOF', hinter=0),
    hafen=dict(b=(16, 28), t=(12, 18), h=(1, 2), d=['flach', 'karo', 'grau'], luecke=.34, vor=3.5, innen='HOF', hinter=0),
)

# Wahrzeichen zuerst (sie halten ihren Platz frei)
tx, ty = bm['tx'], bm['ty']
def _frei(P):
    x0 = max(0, int(min(q[0] for q in P) * SS)); y0 = max(0, int(min(q[1] for q in P) * SS)); x1 = min(W * SS, int(max(q[0] for q in P) * SS) + 1); y1 = min(H * SS, int(max(q[1] for q in P) * SS) + 1)
    m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round(np.array(P) * SS - (x0, y0)).astype(np.int32)], 1)
    return int((occ[y0:y1, x0:x1][m > 0] > 0).sum())
# V71: Bahnhofshalle neben die Trasse, wo sie weder Straße noch Gehweg berührt (vorher ragte sie 4,5 Felder in den Gehweg)
_bh = min(((_frei(recht(bm['x'] + sg * nx * o_ + tx * l_, bm['y'] + sg * ny * o_ + ty * l_, b_, 11, math.atan2(ty, tx))), abs(o_) + abs(l_) * .5, (sg, o_, l_, b_))
           for sg in (-1, 1) for o_ in np.arange(9.5, 17, .5) for l_ in (-6, -3, 0, 3, 6) for b_ in (30, 26, 22)), key=lambda z: (z[0] > 0, z[0], z[1]))
sg, o_, l_, b_ = _bh[2]; print('Bahnhofshalle: Seite', sg, 'Abstand', o_, 'Versatz', l_, 'Länge', b_, 'Überlappung', _bh[0])
haus(recht(bm['x'] + sg * nx * o_ + tx * l_, bm['y'] + sg * ny * o_ + ty * l_, b_, 11, math.atan2(ty, tx)), 3, 'grau', math.atan2(ty, tx), art='bahnhof', frei=True)          # Bahnhofshalle
haus(recht(322, 150, 9, 20, math.radians(-7)), 6, 'grau', math.radians(83), art='kirche')                                                    # Kirche mit Schiff
haus(recht(322, 137, 7, 7, math.radians(-7)), 9, 'grau', 0, art='kirchturm')
haus(kreis((388, 30), 5.2), 8, 'grau', 0, rund=True, art='wasserturm')
haus(kreis((300, 446), 9.5, 18), 5, 'flach', 0, rund=True, art='gasometer')
haus(recht(242, 410, 9, 6, math.radians(38)), 1, 'flach', math.radians(38), art='presse')

rows = 0
STAT=collections.Counter()
for runde in (0, 1):                                   # erst die Fronten an Hauptstraßen, dann alle anderen
    for e in E:
        istHaupt = e['art'] == 'haupt'
        if e['art'] == 'schnell' or (runde == 0) != istHaupt: continue
        D = dicht(e['p'])
        if len(D) < 8: continue
        for seite in (1, -1):
            F = []
            for (x, y, tx, ty) in D:
                n = (-ty * seite, tx * seite)
                F.append((x, y, n[0], n[1], tx, ty))
            trim = 2
            i = trim
            while i < len(F) - trim - 3:
                x, y, n0, n1, tx, ty = F[i]
                o = e['w'] / 2 + e['sw'] + .35
                px, py = x + n0 * (o + 1.5), y + n1 * (o + 1.5)
                if not (2 <= px < W - 2 and 2 <= py < H - 2): i += 2; continue
                v = vid[int(py), int(px)]
                if v < 0 or VIERTEL[v]['art'] not in BAU: i += 3; continue
                B = BAU[VIERTEL[v]['art']]
                b = rng.uniform(*B['b']); j = min(len(F) - trim - 1, i + int(round(b)))
                if j - i < 3: break
                if rng.random() < B['luecke']: i = j + (2 if B['vor'] else rng.choice((0, 3, 5))); continue
                tiefe = rng.uniform(*B['t']); vor = o + B['vor']
                ok = None
                for tf in (1, .78, .6):
                    A = F[i]; Z = F[j]
                    P = [(A[0] + A[2] * vor, A[1] + A[3] * vor), (Z[0] + Z[2] * vor, Z[1] + Z[3] * vor),
                         (Z[0] + Z[2] * (vor + tiefe * tf), Z[1] + Z[3] * (vor + tiefe * tf)), (A[0] + A[2] * (vor + tiefe * tf), A[1] + A[3] * (vor + tiefe * tf))]
                    if math.hypot(P[2][0] - P[3][0], P[2][1] - P[3][1]) < 2.2: continue          # Innenkurve zu eng
                    hh = rng.randint(*B['h'])
                    if istHaupt and VIERTEL[v]['art'] in ('mitte', 'altbau', 'einfach'): hh = min(6, hh + rng.choice((0, 1)))
                    ok = haus(P, hh, rng.choice(B['d']), math.atan2(ty, tx), art=VIERTEL[v]['art'])
                    if ok: break
                STAT['versuch']+=1
                if not ok: i += 1; continue
                if ok:
                    rows += 1
                    # Hinterhaus im Hof
                    if rng.random() < B['hinter']:
                        A = F[i]; Z = F[(i + j) // 2]; v0 = vor + tiefe + rng.uniform(2.5, 4); t2 = rng.uniform(4, 6)
                        haus([(A[0] + A[2] * v0, A[1] + A[3] * v0), (Z[0] + Z[2] * v0, Z[1] + Z[3] * v0), (Z[0] + Z[2] * (v0 + t2), Z[1] + Z[3] * (v0 + t2)), (A[0] + A[2] * (v0 + t2), A[1] + A[3] * (v0 + t2))],
                             rng.randint(1, 3), rng.choice(['flach', 'braun', 'grau']), math.atan2(ty, tx), art='hinterhaus')
                i = j
# Innenbebauung: frei stehende Bauten im Blockinneren (Plattenriegel, Hallen, Schuppen, Lauben), am Raster des Viertels ausgerichtet
INNEN = dict(platte=(500, (24, 40), (5, 5.6), (6, 11), ['flach']), gewerbe=(260, (10, 22), (8, 15), (1, 2), ['flach', 'karo', 'grau']), hafen=(260, (10, 28), (7, 16), (1, 2), ['flach', 'karo', 'grau']),
             siedlung=(500, (4, 5.5), (4, 5.5), (1, 2), ['rot', 'braun', 'gelb']), altbau=(420, (4, 7), (3.5, 6), (1, 3), ['flach', 'braun', 'grau']), mitte=(260, (4, 8), (4, 6), (1, 3), ['flach', 'grau']),
             einfach=(200, (4, 7), (3.5, 6), (1, 2), ['flach', 'braun']), kaputt=(160, (3, 6), (3, 5), (1, 2), ['flach', 'braun']), rand=(140, (3, 4), (3, 4), (1, 1), ['rot', 'braun', 'flach']))
# Abstand: um jedes frei stehende Haus bleibt Luft (wird nur für die Prüfung aufgeblasen)
for i, v in enumerate(VIERTEL):
    if v['art'] not in INNEN: continue
    n, bb, tt, hh, dd = INNEN[v['art']]; ys, xs = np.where((vid == i) & (dwasser > (4 if v['art'] == 'hafen' else 7))); luft = dict(platte=3.6, gewerbe=2.6, hafen=2.2, siedlung=2.2, rand=3).get(v['art'], 1.2)
    if not len(xs): continue
    gezielt = v['art'] in ('platte', 'gewerbe', 'hafen')
    def passt(xs_k, ys_k, b, tf, a):
        gross = recht(xs_k + .5, ys_k + .5, b + 2 * luft, tf + 2 * luft, a)
        x0 = max(0, int(min(p[0] for p in gross) * SS)); y0 = max(0, int(min(p[1] for p in gross) * SS)); x1 = min(W * SS, int(max(p[0] for p in gross) * SS) + 1); y1 = min(H * SS, int(max(p[1] for p in gross) * SS) + 1)
        m = np.zeros((max(1, y1 - y0), max(1, x1 - x0)), np.uint8); cv2.fillPoly(m, [np.round(np.array(gross) * SS - (x0, y0)).astype(np.int32)], 1)
        return not (occ[y0:y1, x0:x1][m[:y1 - y0, :x1 - x0] > 0] > 0).any()
    if gezielt:
        # V71: Bauplatz dort suchen, wo Platz ist: Mittelpunkte mit viel Abstand zur Belegung zuerst,
        # Größe aus dem Platz ableiten (vom größten Maß abwärts probieren), nach jedem Bau neu messen
        gesetzt_ = 0; fehl = 0
        while gesetzt_ < n and fehl < 400:
            fr = ndimage.distance_transform_edt(occ[SS // 2::SS, SS // 2::SS] == 0)
            ok_ = (vid == i) & (dwasser > (4 if v['art'] == 'hafen' else 7)) & (fr >= tt[0] / 2 + luft)
            cy_, cx_ = np.where(ok_)
            if not len(cx_): break
            gew = fr[cy_, cx_] ** 3; gew = gew / gew.sum(); frg = ndimage.gaussian_filter(fr, 1.5); gyF, gxF = np.gradient(frg)
            neu = False
            for _ in range(25):
                k2 = int(np.searchsorted(np.cumsum(gew), rng.random())); k2 = min(k2, len(cx_) - 1); X, Y = cx_[k2], cy_[k2]
                a0 = math.radians(v['winkel']) + rng.uniform(-.03, .03)
                tmax = min(tt[1], 2 * (fr[Y, X] - luft) - .3)
                gy_, gx_ = gyF[Y, X], gxF[Y, X]; ag = math.atan2(gy_, gx_) + math.pi / 2 if abs(gx_) + abs(gy_) > .05 else a0
                for a in rng.sample([a0, a0 + math.pi / 2], 2) + [ag, ag + math.pi / 2]:
                    for tf in np.arange(tmax, tt[0] - .01, -1.5):
                        for b in np.arange(bb[1], max(bb[0], tf) - .01, -2.5):
                            if passt(X, Y, b, tf, a):
                                haus(recht(X + .5, Y + .5, b, tf, a), rng.randint(*hh), rng.choice(dd), a, art=v['art'] + '_innen', frei=True); neu = True; break
                        if neu: break
                    if neu: break
                if neu: break
            if neu: gesetzt_ += 1
            else: fehl += 25
        STAT[v['art'] + '_gezielt'] = gesetzt_
        continue
    for z in range(n):
        k = rng.randrange(len(xs)); a = math.radians(v['winkel']) + rng.choice((0, math.pi / 2)) + rng.uniform(-.03, .03)
        b, tf = rng.uniform(*bb), rng.uniform(*tt); xs_k, ys_k = xs[k], ys[k]
        if tf >= 3 and passt(xs_k, ys_k, b, tf, a):
            haus(recht(xs_k + .5, ys_k + .5, b, tf, a), rng.randint(*hh), rng.choice(dd), a if b >= tf else a + math.pi / 2, art=v['art'] + '_innen', frei=True)
print('Häuser:', len(HAUS), dict(STAT), 'Grund 1=Straße/Wasser 2=Haus', dict(GR))

# ================================================================ Felder
def felder():
  global t, ht, st, pm, special, idmap
  t = np.zeros((H, W), int); ht = np.zeros((H, W), int); st = np.zeros((H, W), int); pm = np.zeros((H, W), int); special = np.zeros((H, W), int); idmap = np.full((H, W), -1, int)
  for i, v in enumerate(VIERTEL):
      innen = BAU.get(v['art'], dict(innen='GRASS'))['innen']
      t[vid == i] = T[innen]
  t[vid < 0] = T['GRASS']
  # Brache: Wiese und Sand zwischen den Höfen
  rs = np.random.RandomState(7); rau = ndimage.gaussian_filter(rs.rand(H, W), 5)
  br = vid == [i for i, v in enumerate(VIERTEL) if v['art'] == 'kaputt'][0]
  t[br & (rau > .505)] = T['GRASS']   # V70: keine Sandflecken mehr (ausgefranste Kästchen sahen aus wie übereinanderliegende Texturen)
  t[(dwasser < 5.5) & (dwasser > 0)] = T['GRASS']                    # Uferstreifen
  t[grund > 0] = grund[grund > 0]
  t[unterbahn & ~wasser] = np.where(np.isin(t[unterbahn & ~wasser], (T['GRASS'], T['SAND'])), T['HOF'], t[unterbahn & ~wasser])
  t[wasser] = T['WATER']
  t[walk] = T['WALK']; t[road] = T['ROAD']
  t[road & wasser] = T['BRIDGE']; t[walk & wasser] = T['BRIDGE']
  for wg in WEGE:
      m = np.zeros((H * SS, W * SS), np.uint8); mal(m, wg, 1.2); f = feld(m); t[f & (t == T['GRASS'])] = T['WALK']; special[f] = 3
  cx, cy = xx + .5, yy + .5
  for h in HAUS:
      m = np.zeros((H * SS, W * SS), np.uint8); poly(m, h['p']); f = feld(m) & ~road & ~walk & ~wasser
      t[f] = T['BUILD']; ht[f] = h['h']; st[f] = DACH_ST[h['d']]; pm[f] = 1; idmap[f] = HAUS.index(h)
      h['c'] = (sum(p[0] for p in h['p']) / len(h['p']), sum(p[1] for p in h['p']) / len(h['p']))


# Höfe ohne Zugang öffnen (V71): ist eine Fläche ganz von Häusern umschlossen, fällt das kleinste Haus weg, das sie vom Rest trennt (Baulücke/Durchfahrt)
FEST = ('bahnhof', 'kirche', 'kirchturm', 'wasserturm', 'gasometer', 'presse')
for runde in range(10):
    felder()
    geh_ = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE']))
    lab_, n_ = ndimage.label(geh_); gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; main_ = gr_.argmax()
    regs = [i for i in range(1, n_ + 1) if i != main_ and gr_[i] >= 4]
    if not regs: break
    hauptflaeche = ndimage.binary_dilation(lab_ == main_, iterations=2)
    weg = set()
    for i in regs:
        R = ndimage.binary_dilation(lab_ == i, iterations=2)
        kand = [k for k in set(idmap[R].tolist()) if k >= 0 and HAUS[k]['art'] not in FEST]
        if not kand: continue
        fl = lambda k: (idmap == k).sum()
        gut = [k for k in kand if (hauptflaeche & (idmap == k)).any()]
        weg.add(min(gut or kand, key=fl))
    if not weg: break
    print('  Hof-Öffnung Runde', runde, ':', len(regs), 'Höfe,', len(weg), 'Häuser entfernt')
    HAUS = [h for k, h in enumerate(HAUS) if k not in weg]
# Häuser, an die man nirgends herankommt (z. B. am Kartenrand eingeklemmt), fallen weg
geh_ = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE'])); lab_, n_ = ndimage.label(geh_)
gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; dil_ = ndimage.binary_dilation(lab_ == gr_.argmax())
weg = {k for k, sl in enumerate(ndimage.find_objects(idmap + 1)) if sl is not None and k < len(HAUS) and HAUS[k]['art'] not in FEST
       and not (dil_[sl] & (idmap[sl] == k)).any()}
if weg: print('  Häuser ohne Zugang entfernt:', len(weg)); HAUS = [h for k, h in enumerate(HAUS) if k not in weg]; felder()
print('Häuser nach Hof-Öffnung:', len(HAUS))


# ================================================================ 6 FAHRSPUREN (wie im Kiez: je Richtung eine Spur, rechts der Mitte)
def lanes():
    deg = collections.Counter(); breit = {}
    for e in E:
        for k in (e['a'], e['b']): deg[k] += 1; breit[k] = max(breit.get(k, 0), e['w'])
    nodes = []; used = {}; ends = {}
    for ei, e in enumerate(E):
        for di in (0, 1):
            p = e['p'] if di == 0 else e['p'][::-1]
            n0, n1 = (e['a'], e['b']) if di == 0 else (e['b'], e['a'])
            tr0 = breit[n0] / 2 + 1.0 if deg[n0] > 1 else 1.2; tr1 = breit[n1] / 2 + 1.0 if deg[n1] > 1 else 1.2
            D = dicht(p); L = len(D) - 1
            sm = [(x - ty * e['w'] / 4, y + tx * e['w'] / 4, math.atan2(ty, tx)) for k, (x, y, tx, ty) in enumerate(D) if tr0 <= k <= L - tr1]
            if not sm and D:
                x, y, tx, ty = D[len(D) // 2]; sm = [(x - ty * e['w'] / 4, y + tx * e['w'] / 4, math.atan2(ty, tx))]
            ids = []
            for (x, y, ang) in sm:
                if not (0.5 <= x < W - .5 and 0.5 <= y < H - .5): continue
                d = int(round(ang / (math.pi / 2))) % 4; dd = [1, 2, 3, 0][d]
                key = (int(y) * W + int(x)) * 4 + dd
                if key in used: continue
                used[key] = len(nodes)
                nodes.append(dict(x=int(x), y=int(y), d=dd, a=round(ang, 3), px=round(x, 2), py=round(y, 2), nx=[]))
                ids.append(len(nodes) - 1)
            for a, b in zip(ids, ids[1:]): nodes[a]['nx'].append(b)
            if ids: ends[(ei, di)] = (ids[0], ids[-1], n0, n1)
    for (ei, di), (i0, i1, n0, n1) in ends.items():
        outs = [v for (ej, dj), v in ends.items() if v[2] == n1 and not (ej == ei and dj != di)]
        if not outs and (ei, 1 - di) in ends: outs = [ends[(ei, 1 - di)]]
        for v in outs: nodes[i1]['nx'].append(v[0])
    return nodes


nodes = lanes()
print('Spurknoten:', len(nodes), 'ohne Fortsetzung:', sum(1 for n in nodes if not n['nx']))

# ================================================================ Läden, Telefone, Haltestellen
geh = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE']))
gl, _ = ndimage.label(geh)
gross = np.bincount(gl.flatten()); gross[0] = 0
erreichbar = gl == gross.argmax()
belegt = set(); obj = []
nb = lambda x, y, typ: any(t[y + b, x + a] == typ for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))


def amwand(x, y):
    # V71: auch im Hof vor einer Halle (Gewerbe, Hafen), nicht nur am Gehweg
    if t[y, x] not in (T['WALK'], T['HOF']) or nb(x, y, T['ROAD']): return False
    for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)):
        if t[y + b, x + a] == T['BUILD'] and t[y - b, x - a] in (T['WALK'], T['HOF']): return True
    return False


amrand = lambda x, y: t[y, x] == T['WALK'] and nb(x, y, T['ROAD'])
aufplatz = lambda x, y: all(t[y + b, x + a] in (T['WALK'], T['HOF']) for a in (-1, 0, 1) for b in (-1, 0, 1))


def vorwand(x, y):
    # vor einem Haus mit Vorgarten (Siedlung, Platte): Haus in bis zu 3 Feldern, nicht an der Fahrbahn
    if nb(x, y, T['ROAD']): return False
    return any(t[y + b * k, x + a * k] == T['BUILD'] for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)) for k in (1, 2, 3) if 0 <= y + b * k < H and 0 <= x + a * k < W)


frei_geh = lambda x, y: not nb(x, y, T['ROAD'])


def such(px, py, test, r=16, arten=(T['WALK'], T['HOF'])):
    x0, y0 = int(px), int(py); bst = None; bd = 1e9
    for y in range(max(4, y0 - r), min(H - 4, y0 + r)):
        for x in range(max(4, x0 - r), min(W - 4, x0 + r)):
            if t[y, x] not in arten or not erreichbar[y, x] or not test(x, y): continue
            if any((x + a, y + b) in belegt for a in range(-2, 3) for b in range(-2, 3)): continue
            d = math.hypot(x - x0, y - y0) + (4 if test is amwand and t[y - 1, x] != T['BUILD'] else 0)
            if d < bd: bd = d; bst = (x, y)
    if bst: belegt.add(bst)
    return bst


def laden(s, px, py, test=amwand, r=18, **kw):
    # erst die gewünschte Lage, dann weiter weg an einer Hauswand, dann vor einem Haus mit Vorgarten, zuletzt frei stehend (das Spiel baut dann ein Häuschen)
    p = None; G3 = (T['WALK'], T['HOF'], T['GRASS'])
    for tst, rr, ar in ((test, r, (T['WALK'], T['HOF'])), (amwand, r * 2, (T['WALK'], T['HOF'])), (vorwand, r * 2, G3), (aufplatz, r * 2, (T['WALK'], T['HOF'])), (frei_geh, r * 2, G3)):
        p = such(px, py, tst, rr, ar)
        if p: break
    if not p: print('  kein Platz für', s, px, py); return
    ax = ay = 0
    if not nb(p[0], p[1], T['BUILD']):
        # V71: Haus steht 2–3 Felder weiter (Vorgarten): bis an die Wand heranrücken, damit der Laden eine Tür hat
        for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)):
            for k in (2, 3):
                if 0 <= p[1] + b * k < H and 0 <= p[0] + a * k < W and t[p[1] + b * k, p[0] + a * k] == T['BUILD']:
                    q = (p[0] + a * (k - 1), p[1] + b * (k - 1))
                    if t[q[1], q[0]] in G3 and erreichbar[q[1], q[0]] and not nb(q[0], q[1], T['ROAD']): belegt.discard(p); p = q; belegt.add(p)
                    break
            if nb(p[0], p[1], T['BUILD']): break
    for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)):
        if t[p[1] + b, p[0] + a] == T['BUILD']: ax, ay = -a, -b; break
    obj.append(dict(k='shop', x=p[0], y=p[1], s=s, ax=ax, ay=ay, **kw))


K = {v['n']: v['kern'] for v in VIERTEL}
# Kioske: an jedem Bahnhof und in jedem Wohnviertel
for i, b in enumerate(BAHNHOF): laden('bude', b['x'] + 6, b['y'] + 8, aufplatz if i == 2 else amwand, n=i)
for i, (x, y) in enumerate([(350, 232), K['Nordend'], K['Wasserturm'], K['Ostkreuz'], K['Siedlung'], (96, 300), K['Kanalviertel'], (330, 330), (440, 420), (480, 495), (180, 495), (60, 420)]): laden('bude', x, y, n=4 + i)
laden('kopier', 330, 214); laden('kopier', 250, 70); laden('kopier', 480, 200); laden('kopier', 80, 250)          # Mixtape-Läden (Speichern)
laden('waffen', 190, 300); laden('waffen', 300, 380); laden('waffen', 470, 300)                                    # Hehler: Brache, Gewerbehof, Ostkreuz
laden('klinik', 360, 180); laden('klinik', 80, 130)
laden('wache', 270, 170); laden('wache', 440, 230)
laden('lack', 260, 420); laden('lack', 420, 420); laden('lack', 150, 330)
laden('presse', 236, 416, r=24)
laden('bombe', 200, 262); laden('bombe', 410, 470)
laden('autos', 140, 440); laden('autos', 380, 60)
laden('tuner', 320, 420); laden('tuner', 110, 380)
laden('baumarkt', 380, 430); laden('baumarkt', 30, 180)
tel = [(280, 220), (340, 150), (400, 250), (250, 40), (420, 40), (490, 260), (40, 60), (60, 320), (170, 300), (270, 380), (460, 420), (120, 230), (200, 90), (330, 300), (100, 440)]
for i, (x, y) in enumerate(tel):
    p = such(x, y, amwand) or such(x, y, vorwand, 24, (T['WALK'], T['HOF'], T['GRASS'])) or such(x, y, amrand, 24)
    if p: obj.append(dict(k='phone', x=p[0], y=p[1], g=i % 3, lvl=i // 5))
    else: print('  kein Platz für Telefon', x, y)
# Buslinie: entlang der Hauptstraße West–Ost und der Achse Nord–Süd
for (x, y) in [(40, 212), (130, 232), (262, 208), (330, 192), (410, 184), (490, 172), (300, 80), (298, 130), (316, 290), (334, 380), (90, 110), (110, 360), (470, 110), (462, 300)]:
    p = such(x, y, amrand, 12)
    if p: obj.append(dict(k='bus', x=p[0], y=p[1]))
# an jedem Bahnhof eine Haltestelle (Umsteigen wie in echt)
for b in BAHNHOF:
    x, y = b['x'] + b['tx'] * b['tu'], b['y'] + b['ty'] * b['tu']
    if any(math.hypot(o['x'] - x, o['y'] - y) < 22 for o in obj if o['k'] == 'bus'): continue
    p = such(x, y, amrand, 26)
    if p: obj.append(dict(k='bus', x=p[0], y=p[1]))
sp = such(bm['x'] + nx * 16, bm['y'] + ny * 16, aufplatz, 20) or such(300, 200, amwand, 30)
print('Objekte:', collections.Counter(o['k'] for o in obj), 'Start', sp)


# ================================================================ Ausgabe
def rle(a):
    f = a.flatten().tolist(); out = []; i = 0
    while i < len(f):
        j = i
        while j < len(f) and f[j] == f[i]: j += 1
        out += [f[i], j - i]; i = j
    return out


r2 = lambda P: [[round(float(x), 2), round(float(y), 2)] for (x, y) in P]
# Viertel als grobes Gitter (16 Felder), wie es das Spiel für Viertel kennt
G = 16; gz = [[int(np.bincount(vid[r:r + G, c:c + G][vid[r:r + G, c:c + G] >= 0].flatten(), minlength=len(VIERTEL)).argmax()) if (vid[r:r + G, c:c + G] >= 0).any() else -1 for c in range(0, W, G)] for r in range(0, H, G)]
data = dict(
    w=W, h=H, name='Der Block', t=rle(t), ht=rle(ht), st=rle(st), sp=rle(special), stree=[], spawn=list(sp), obj=obj, own=[],
    lanes=[[n['x'], n['y'], n['d'], n['a'], n['px'], n['py'], n['nx']] for n in nodes],
    rail=None, pm=rle(pm),
    haus=[dict(k='%d_%d' % (h['c'][0] * 4, h['c'][1] * 4), p=r2(h['p']), h=h['h'], d=h['d'], a=round(h['a'], 3), w=[0] * len(h['p']), r=1 if h['rund'] else 0, art=h['art']) for h in HAUS],
    vec=dict(edges=[dict(p=r2(e['p']), w=e['w'], sw=e['sw'], art=e['art']) for e in E], canal=[], cw=0, ufer=[], uferplatz=[], markt=r2(MARKT), bolz=[], feld=r2(BOLZ), park=r2(PARK), wege=[r2(w) for w in WEGE], hand=[]),
    wasser=[dict(n='Fluss', p=r2(FLUSS), w=FLUSS_W, fliesst=1), dict(n='Kanal', p=r2(KANAL), w=KANAL_W, fliesst=1), dict(n='Hafenbecken', f=r2(BECKEN), w=0, fliesst=0)],
    bahn=dict(p=r2(BAHN), w=BAHN_W, h=1.6, nach=dict(west='kiez', ost=None), bhf=[dict(n=b['n'], x=round(b['x'], 2), y=round(b['y'], 2), tx=round(b['tx'], 3), ty=round(b['ty'], 3), tu=b['tu']) for b in BAHNHOF]),
    viertel=dict(list=[dict(k=v['k'], n=v['n'], art=v['art']) for v in VIERTEL], xs=list(range(0, W + 1, G)), ys=list(range(0, H + 1, G)), c=gz),
    orte=ORTE)
json.dump(data, open(ZIEL, 'w'), separators=(',', ':'))
print('geschrieben:', ZIEL, os.path.getsize(ZIEL) // 1024, 'KB')

# ---- Übersichtsbild
S = 3
COL = {0: (255, 255, 255), 1: (59, 59, 61), 2: (185, 184, 177), 3: (111, 154, 76), 4: (47, 95, 143), 5: (138, 106, 82), 8: (203, 182, 140), 9: (107, 107, 112), 14: (224, 200, 144)}
img = np.zeros((H, W, 3), np.uint8)
for k, c in COL.items(): img[t == k] = c
im = Image.fromarray(img).resize((W * S, H * S), Image.NEAREST); g = ImageDraw.Draw(im)
DC = dict(rot=(176, 78, 58), braun=(120, 84, 62), grau=(110, 116, 126), gelb=(196, 160, 90), flach=(150, 146, 140), karo=(170, 170, 176))
for h in HAUS:
    c = DC[h['d']]; k = .7 + h['h'] * .05
    g.polygon([(x * S, y * S) for x, y in h['p']], fill=tuple(min(255, int(v * k)) for v in c), outline=(30, 26, 24))
g.line([(x * S, y * S) for x, y in BAHN], fill=(20, 24, 32), width=int(BAHN_W * S))
g.line([(x * S, y * S) for x, y in BAHN], fill=(150, 154, 162), width=2)
for b in BAHNHOF: g.ellipse([b['x'] * S - 9, b['y'] * S - 9, b['x'] * S + 9, b['y'] * S + 9], outline=(255, 220, 60), width=3)
sym = dict(shop=(255, 59, 208), phone=(0, 224, 255), bus=(255, 255, 255))
for o in obj: g.ellipse([o['x'] * S - 3, o['y'] * S - 3, o['x'] * S + S + 3, o['y'] * S + S + 3], fill=sym[o['k']], outline=(0, 0, 0))
for v in VIERTEL: g.text((v['kern'][0] * S - 20, min(H * S - 14, v['kern'][1] * S)), v['n'], fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
im.save('art/block/grundriss.png')
print('Felder', dict(collections.Counter(t.flatten().tolist())))
