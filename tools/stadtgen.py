# STADTGEN – Kartengenerator für THE BLOCK (11.11.2026, Auftrag des Projektinhabers: „ein vernünftiger Kartengenerator, der komplett
# funktionierende und durchdachte Maps baut – mit unserem gesammelten Material, der Erfahrung, der Kritik und allen Tools").
# Neu gebaut statt geflickt: Der alte Generator (tools/block.py) legte Linien übereinander und schnitt danach weg, was nicht passte.
# Hier ist das Straßennetz von Anfang an ein Graph, und jede Stufe prüft sich selbst.
#   1 Kanten      Wasser, Bahndamm, Grün                         (Kartenregel A1)
#   2 Gerüst      Hauptstraßen als Graph, Enden rasten ein       (S1–S6, K4)
#   3 Flächen     was zwischen den Kanten liegt                  (A1) – jede Fläche hat Muster und Bauart
#   4 Nebennetz   je Fläche Straßen als Graph: rechtwinklig angeschlossen, Abstand je Klasse (S3–S7, S10)
#   5 Felder      Fahrbahn, Gehweg, Boden
#   6 Bebauung    Blockrand, alter Kern, Platte in Höfen (P1–P8), Hallen, Speicher, Feld
#   7 Gebäudedaten Nummer, Eingang, Wohnungen, Bewohner, Laden, Marke, kaufbar, Nebenräume = Bauauftrag (K11, K12, K15)
#   8 Wege für Leute: Übergänge, Haltestellen, Hochbahn        (S13, S14, A14, A22)
#   9 Ausgabe     Karte im Spielformat + netz + gebaeude + Bericht
# Aufruf: python3 tools/stadtgen.py [derblock]   → art/block/block.json, grundriss.png, bauauftrag.json, bericht.json
# Danach: python3 tools/stadt_pruef.py (unabhängige Prüfung) · Karte 2: python3 tools/kartenedit.py bauen --voll (Spurnetz, Belegung, Verkehrsmessung) · Welt: python3 tools/welt_bau.py
import sys, json, math, os, random, collections, importlib
import numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
NAME = sys.argv[1] if len(sys.argv) > 1 else 'derblock'
C = importlib.import_module('stadt_' + NAME).CFG
W, H = C['w'], C['h']; SS = 4; FM = C['massstab']
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
DACH_ST = dict(rot=1, braun=0, grau=2, gelb=0, flach=5, karo=0)
rng = random.Random(C['seed'])
OUT = C.get('ziel', 'art/block')            # Karte 2 schreibt in ihren eigenen Ordner, solange sie nicht abgenommen ist
ZIEL = OUT + '/block.json'; os.makedirs(OUT, exist_ok=True)
hyp = math.hypot
BERICHT = collections.OrderedDict()
# Straßenklassen (Straßenbau Abschnitt 2): Fahrbahn, Gehweg, Art fürs Verkehrssystem, Rang, Mindestabstand der Knoten (S6), Spuren je Richtung
KL = dict(schnell=dict(w=9, sw=1.6, art='schnell', rang=4, gap=40, spuren=2, tempo=70, parken=0),
          haupt=dict(w=6, sw=3, art='haupt', rang=3, gap=24, spuren=1, tempo=50, parken=2),
          sammel=dict(w=5, sw=2.4, art='strasse', rang=2, gap=18, spuren=1, tempo=50, parken=2),
          wohn=dict(w=4.5, sw=2.4, art='strasse', rang=1, gap=14, spuren=1, tempo=30, parken=1),
          gasse=dict(w=3.6, sw=1.8, art='gasse', rang=0, gap=14, spuren=1, tempo=20, parken=0))


# ================================================================ Hilfen
def spline(P, step=6.0):
    P = [np.array(p, float) for p in P]
    if len(P) < 3: return [tuple(p) for p in P]
    Q = [P[0]] + P + [P[-1]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        n = max(1, int(np.linalg.norm(c - b) / step))
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3)))
    out.append(tuple(P[-1])); return out


def laenge(p): return sum(hyp(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:]))


def dicht(p, step=1.0):
    out = []; rest = 0.0
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1])
        if L < 1e-9: continue
        tx, ty = (b[0] - a[0]) / L, (b[1] - a[1]) / L; s = rest
        while s <= L: out.append((a[0] + tx * s, a[1] + ty * s, tx, ty)); s += step
        rest = s - L
    return out


def mal(mask, p, breite, wert=1):
    pts = np.round(np.array(p) * SS).astype(np.int32).reshape(-1, 1, 2)
    cv2.polylines(mask, [pts], False, wert, max(1, int(round(breite * SS))), cv2.LINE_8)
    r = breite * SS / 2
    for q in (p[0], p[-1]): cv2.circle(mask, (int(round(q[0] * SS)), int(round(q[1] * SS))), int(r), wert, -1)


def feld(maskSS): return maskSS[SS // 2::SS, SS // 2::SS] > 0
def poly(mask, P, wert=1): cv2.fillPoly(mask, [np.round(np.array(P) * SS).astype(np.int32)], wert)
def kreis(c, r, n=14): return [(c[0] + math.cos(i / n * 2 * math.pi) * r, c[1] + math.sin(i / n * 2 * math.pi) * r) for i in range(n)]


def recht(cx, cy, w, h, a=0.0):
    ca, sa = math.cos(a), math.sin(a)
    return [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]


def schnitt(a, b, c, d):
    r = (b[0] - a[0], b[1] - a[1]); s = (d[0] - c[0], d[1] - c[1]); den = r[0] * s[1] - r[1] * s[0]
    if abs(den) < 1e-9: return None
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6: return t, u
    return None


class Linie:
    """Linienzug mit Bogenlänge: Punkt, Richtung, nächster Punkt, Teilstück."""
    def __init__(s, p):
        s.p = [(float(q[0]), float(q[1])) for q in p]; s.c = [0.0]
        for a, b in zip(s.p, s.p[1:]): s.c.append(s.c[-1] + hyp(b[0] - a[0], b[1] - a[1]))
        s.len = s.c[-1]

    def bei(s, t):
        t = max(0.0, min(s.len, t)); i = 1
        while i < len(s.p) - 1 and s.c[i] < t: i += 1
        a, b = s.p[i - 1], s.p[i]; l = (s.c[i] - s.c[i - 1]) or 1; u = (t - s.c[i - 1]) / l
        return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u), ((b[0] - a[0]) / l, (b[1] - a[1]) / l)

    def naechst(s, q):
        best = (1e18, 0.0, s.p[0])
        for i, (a, b) in enumerate(zip(s.p, s.p[1:])):
            dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy or 1e-12
            u = max(0.0, min(1.0, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)); P = (a[0] + dx * u, a[1] + dy * u)
            d = hyp(q[0] - P[0], q[1] - P[1])
            if d < best[0]: best = (d, s.c[i] + u * (s.c[i + 1] - s.c[i]), P)
        return best

    def stueck(s, t0, t1, rand=1.5):
        return [s.bei(t0)[0]] + [q for q, c in zip(s.p, s.c) if t0 + rand < c < t1 - rand] + [s.bei(t1)[0]]

    def treffer(s, a, b):
        """Schnittpunkte der Strecke a→b mit dem Linienzug: Liste (u auf a→b, t entlang, Punkt)."""
        out = []
        for i, (c, d) in enumerate(zip(s.p, s.p[1:])):
            r = schnitt(a, b, c, d)
            if r: out.append((r[0], s.c[i] + r[1] * (s.c[i + 1] - s.c[i]), (a[0] + (b[0] - a[0]) * r[0], a[1] + (b[1] - a[1]) * r[0])))
        return out


yy, xx = np.mgrid[0:H, 0:W]
drin = lambda x, y, r=0: r <= x < W - r and r <= y < H - r

# ================================================================ 1 KANTEN
wasserSS = np.zeros((H * SS, W * SS), np.uint8)
for w_ in C['wasser']:
    if 'f' in w_:
        F = w_['f']
        if w_.get('glatt'):                                   # Uferlinie glätten (die ersten Punkte bis zum Kartenrand)
            k = max(i for i, q in enumerate(F) if q[1] < H) + 1; F = spline(F[:k], w_['glatt']) + F[k:]
        w_['F'] = F; poly(wasserSS, F)
    else:
        w_['P'] = spline(w_['p'], 5); mal(wasserSS, w_['P'], w_['w'])
wasser = feld(wasserSS); dwasser = ndimage.distance_transform_edt(~wasser)
DAMM = Linie(spline(C['damm']['p'], 6)) if C.get('damm') else None
dammSS = np.zeros((H * SS, W * SS), np.uint8)
if DAMM: mal(dammSS, DAMM.p, C['damm']['w'])
damm = feld(dammSS)
gruenSS = np.zeros((H * SS, W * SS), np.uint8)
for g in C.get('gruen', []): poly(gruenSS, g['f'])
gruen = feld(gruenSS) & ~wasser

# ================================================================ 2 GERÜST (Graph der Hauptstraßen)
LIN = []
for l in C['linien']:
    P = spline(l['p'], 6) if l.get('glatt', True) and len(l['p']) > 2 else [tuple(map(float, q)) for q in l['p']]
    LIN.append(dict(n=l['n'], k=l['k'], L=Linie(P)))
# S1: Enden rasten auf der nächsten Linie ein (und ragen eine Haaresbreite darüber, damit der Schnittpunkt sicher gefunden wird)
for i, l in enumerate(LIN):
    P = list(l['L'].p)
    for end in (0, -1):
        q = P[end]
        if not drin(q[0], q[1], 6): continue
        best = None
        for j, m in enumerate(LIN):
            if j == i: continue
            d, t, pt = m['L'].naechst(q)
            if d < 8 and (best is None or d < best[0]): best = (d, pt)
        if best:
            o = P[1] if end == 0 else P[-2]; dx, dy = best[1][0] - o[0], best[1][1] - o[1]; Ln = hyp(dx, dy) or 1
            P[end] = (best[1][0] + dx / Ln * .6, best[1][1] + dy / Ln * .6)
    l['L'] = Linie(P)

NODES = []          # [x, y]
NINFO = {}          # Knoten -> dict(art=..., lokal=Fläche)


def knoten(P, r=2.5):
    for k, q in enumerate(NODES):
        if hyp(q[0] - P[0], q[1] - P[1]) < r: return k
    NODES.append([float(P[0]), float(P[1])]); return len(NODES) - 1


cuts = [[] for _ in LIN]
for i in range(len(LIN)):
    for j in range(i + 1, len(LIN)):
        A, B = LIN[i]['L'], LIN[j]['L']
        for a in range(len(A.p) - 1):
            for (u, t, P) in B.treffer(A.p[a], A.p[a + 1]):
                cuts[i].append((A.c[a] + u * (A.c[a + 1] - A.c[a]), P)); cuts[j].append((t, P))
for i in range(len(LIN)):
    for (s, P) in cuts[i]: knoten(P, 3.0)
GE = []             # Gerüstkanten: a, b, L (Linie), k, n, J (Einmündungen: s, Knoten)
for i, l in enumerate(LIN):
    A = l['L']; marken = [(0.0, A.p[0])] + sorted(cuts[i]) + [(A.len, A.p[-1])]
    for (s0, P0), (s1, P1) in zip(marken, marken[1:]):
        if s1 - s0 < 4: continue
        k0, k1 = knoten(P0, 3.0), knoten(P1, 3.0)
        if k0 == k1: continue
        mid = [q for q, c in zip(A.p, A.c) if s0 + 4 < c < s1 - 4]
        GE.append(dict(a=k0, b=k1, L=Linie([tuple(NODES[k0])] + mid + [tuple(NODES[k1])]), k=l['k'], n=l['n'], J=[]))
print('Gerüst:', len(LIN), 'Linien →', len(NODES), 'Knoten,', len(GE), 'Stücke')

# ================================================================ 3 FLÄCHEN
barSS = np.zeros((H * SS, W * SS), np.uint8)
for g in GE: mal(barSS, g['L'].p, 1.6)
barSS[(wasserSS > 0) | (dammSS > 0)] = 1
for gr in C.get('grenzen', []): mal(barSS, gr, 1.6)          # unsichtbare Grenze zwischen zwei Flächen (kein Hindernis im Spiel)
barSS[:SS, :] = 1; barSS[-SS:, :] = 1; barSS[:, :SS] = 1; barSS[:, -SS:] = 1
labSS, nreg = ndimage.label(barSS == 0)
reg = labSS[SS // 2::SS, SS // 2::SS].copy()                 # Fläche je Feld (0 = auf einer Kante)
FL = C['flaechen']; VT = C['viertel']; vnum = {v['n']: i for i, v in enumerate(VT)}
regfl = {}                                                    # Flächennummer -> Index in FL
groesse = np.bincount(reg.ravel(), minlength=nreg + 1)
for r in range(1, nreg + 1):
    if groesse[r] < 40: continue
    ys, xs = np.nonzero(reg == r); best = None
    for fi, f in enumerate(FL):
        for (px, py) in f['punkte']:
            if drin(px, py) and reg[int(py), int(px)] == r: best = fi
    if best is None and not gruen[ys, xs].mean() > .5:
        cx, cy = xs.mean(), ys.mean()
        best = min(((hyp(px - cx, py - cy), fi) for fi, f in enumerate(FL) for (px, py) in f['punkte']))[1]
        if groesse[r] > 400: print('  Hinweis: Fläche bei (%d,%d) mit %d Feldern hat keinen eigenen Punkt → %s' % (cx, cy, groesse[r], FL[best]['n']))
    if best is not None: regfl[r] = best
fid = np.full((H, W), -1, int)
for r, fi in regfl.items(): fid[reg == r] = fi
# Felder auf Kanten gehören zur nächsten Fläche (für Häuser am Straßenrand)
_, (iy, ix) = ndimage.distance_transform_edt(fid < 0, return_indices=True)
fidn = fid[iy, ix]
vid = np.array([vnum[f['viertel']] for f in FL] + [-1])[fidn]
vid[wasser] = -1

# ================================================================ 4 NEBENNETZ je Fläche (S3–S7, S10)
gerSS = np.zeros((H * SS, W * SS), np.uint8)
for g in GE: mal(gerSS, g['L'].p, 1)
dger = ndimage.distance_transform_edt(gerSS == 0)[SS // 2::SS, SS // 2::SS] / SS
dsperr = ndimage.distance_transform_edt(~(wasser | damm))
LOK = []            # lokale Linien: p, kl, fl, richt
VERWORFEN = collections.Counter()


def rand_kanten(r):
    m = ndimage.binary_dilation(reg == r, iterations=4); out = []
    for gi, g in enumerate(GE):
        if any(drin(x, y) and m[int(y), int(x)] for (x, y, _, _) in dicht(g['L'].p, 3)): out.append(gi)
    return out


def hauptwinkel(kanten):
    """Richtung des Rasters: folgt den längsten Kanten der Fläche (A2), nicht der Himmelsrichtung."""
    hist = np.zeros(90)
    for gi in kanten:
        P = GE[gi]['L'].p
        for a, b in zip(P, P[1:]):
            w = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 90; hist[int(w) % 90] += hyp(b[0] - a[0], b[1] - a[1])
    hist = ndimage.uniform_filter1d(np.concatenate([hist, hist, hist]), 9)[90:180]
    w = int(hist.argmax()); return math.radians(w if w < 45 else w - 90)


def ende(o, d, t, sgn, kanten, J2, kl, gap0=None):
    """Ende eines Laufs: an einer Gerüstkante rechtwinklig anschließen (S3) und Knotenabstand prüfen (S5, S6); sonst Wendestelle (S1)."""
    a = (o[0] + d[0] * t, o[1] + d[1] * t); b = (a[0] + d[0] * sgn * 7, a[1] + d[1] * sgn * 7); best = None
    for gi in kanten:
        for (u, s, P) in GE[gi]['L'].treffer(a, b):
            if best is None or u < best[0]: best = (u, gi, s, P)
    if best is None:
        q = (o[0] + d[0] * (t - sgn * 6), o[1] + d[1] * (t - sgn * 6)); return dict(typ='w', pt=q, mid=[])
    _, gi, s, P = best; g = GE[gi]; mid = []
    tau = g['L'].bei(s)[1]
    if abs(d[0] * tau[0] + d[1] * tau[1]) > math.cos(math.radians(78)):          # zu schräg: das letzte Stück schwenkt rechtwinklig ein
        Q = (o[0] + d[0] * (t - sgn * 10), o[1] + d[1] * (t - sgn * 10)); dist, s2, F = g['L'].naechst(Q)
        if not (4 < dist < 24) or not (3 < s2 < g['L'].len - 3): VERWORFEN['Winkel'] += 1; return None
        s, P, mid = s2, F, [Q]
    gap = gap0 or max(KL[g['k']]['gap'], KL[kl]['gap'])
    for sj in [0.0, g['L'].len] + [j['s'] for j in g['J']] + [j[1] for j in J2 if j[0] == gi]:
        if abs(s - sj) < gap: VERWORFEN['Knotenabstand'] += 1; return None
    return dict(typ='k', gi=gi, s=s, pt=P, mid=mid)


def laeufe(o, d, r, kanten, kl, J2, gap0=None):
    """Alle gültigen Stücke einer Geraden innerhalb der Fläche r."""
    R = int(hyp(W, H) / 2) + 40; cur = None; roh = []
    for t in np.arange(-R, R, .5):
        x, y = o[0] + d[0] * t, o[1] + d[1] * t
        inn = drin(x, y) and reg[int(y), int(x)] == r
        if inn: cur = [t, t] if cur is None else [cur[0], t]
        else:
            if cur and cur[1] - cur[0] >= 16: roh.append(cur)
            cur = None
    out = []; J3 = list(J2)
    for (t0, t1) in roh:
        A = ende(o, d, t0, -1, kanten, J3, kl, gap0); B = ende(o, d, t1, 1, kanten, J3, kl, gap0) if A else None
        if not A or not B: continue
        L = t1 - t0
        if A['typ'] == 'w' and B['typ'] == 'w': VERWORFEN['beidseitig Sackgasse'] += 1; continue
        if (A['typ'] == 'w' or B['typ'] == 'w') and L < 34: VERWORFEN['kurze Sackgasse'] += 1; continue
        if A['typ'] == 'k' and B['typ'] == 'k' and A['gi'] == B['gi'] and abs(A['s'] - B['s']) < 30: continue
        pr = [(o[0] + d[0] * t, o[1] + d[1] * t) for t in np.arange(t0 + 12, t1 - 12, 2.0)]
        if pr:
            nahger = np.mean([dger[int(y), int(x)] < 12 for x, y in pr]); nahsp = np.mean([dsperr[int(y), int(x)] < 7 for x, y in pr])
            if nahger > .3 or nahsp > .3: VERWORFEN['zu dicht neben Straße oder Ufer'] += 1; continue      # S10
        p = [A['pt']] + A['mid'] + B['mid'][::-1] + [B['pt']]
        out.append(dict(p=p, A=A, B=B, len=L))
        for e_ in (A, B):
            if e_['typ'] == 'k': J3.append((e_['gi'], e_['s']))
    return out


# ---- Nebennetz für Karte 2: Blöcke durch wiederholtes Teilen (neu gebaut 12.11.2026 statt das Linienraster weiter zu flicken).
# Das alte Verfahren legt gerade Linien quer durch die ganze Fläche; auf der größeren Karte fielen dabei die meisten Linien durch
# (Knotenabstand, Winkel), und ganze Flächen blieben leer. Hier wird jede Fläche so lange quer zur längeren Seite geteilt, bis die
# Blöcke die Zielgröße haben. Jede Teilung ist eine Straße von Rand zu Rand, also immer angeschlossen (S1); es entstehen vor allem
# Einmündungen (S7). Steile Lagen bleiben frei (S20): dort wird später Hanggrün, Treppe oder Stützmauer.
HOEHE2 = None; H3_MAX = 3.0
if C.get('teilen') and os.path.exists(C.get('hoehe_datei', '')):
    HOEHE2 = np.load(C['hoehe_datei'])


def _steigung(pa, pb):
    if HOEHE2 is None: return 0.0
    n = max(2, int(hyp(pb[0] - pa[0], pb[1] - pa[1]))); zs = []
    for i in range(n + 1):
        x = pa[0] + (pb[0] - pa[0]) * i / n; y = pa[1] + (pb[1] - pa[1]) * i / n
        zs.append(float(HOEHE2[min(H - 1, max(0, int(y))), min(W - 1, max(0, int(x)))]))
    zs = np.array(zs); L = hyp(pb[0] - pa[0], pb[1] - pa[1]) / n * FM
    if len(zs) <= 5: return 0.0
    st = np.abs(zs[4:] - zs[:-4]) / (4 * L) * 100
    if (st > 15).sum() * L > 54: return 99.0        # Steilstück länger als erlaubt (höchstens 60 m über 15 %): diese Lage wird Treppe oder bleibt frei
    return float(st.max())


LOKID = np.full((H, W), -1, np.int32)      # welches Feld gehört zu welcher Nebenstraße (Index in LOK): so findet ein Ende genau die Straße, auf die es trifft
LOKALJ = []          # Einmündungen von Nebenstraßen an Gerüststraßen: [Gerüststück, Lage s, Knoten, Zahl der Nebenstraßen]


def nebennetz2(r, f):
    m = f['muster']; kern = m['art'] == 'kern'; kanten = rand_kanten(r)
    if not kanten: return
    a0 = math.radians(m['winkel']) if 'winkel' in m else hauptwinkel(kanten)
    gap = m.get('gap', 16); J2 = []; steil_max = C.get('gelaende', {}).get('steigung', {}).get('steil', 22)
    voll = (reg == r)
    stapel = [(voll.copy(), 0)]; n_zuege = 0
    while stapel:
        mask, tiefe = stapel.pop()
        ys, xs = np.nonzero(mask)
        if len(xs) < 120: continue
        a = a0 + (math.radians(rng.uniform(-4, 4)) if kern else 0); ca, sa = math.cos(a), math.sin(a)
        cx, cy = xs.mean(), ys.mean(); U = (xs - cx) * ca + (ys - cy) * sa; V = -(xs - cx) * sa + (ys - cy) * ca
        u0, u1 = np.percentile(U, 1), np.percentile(U, 99); v0, v1 = np.percentile(V, 1), np.percentile(V, 99)
        # Zielmaße mit Streuung: Mischung aus langen und kurzen Blöcken
        zu = m['du'] * rng.uniform(.85, 1.2); zv = m['dv'] * rng.uniform(.85, 1.2)
        ru, rv = (u1 - u0) / zu, (v1 - v0) / zv
        if ru < 1.5 and rv < 1.5: continue
        for quer_u in ([True, False] if ru >= rv else [False, True]):
            if (ru if quer_u else rv) < 1.5: continue
            lo, hi = (u0, u1) if quer_u else (v0, v1); ziel = zu if quer_u else zv
            mitte = lo + (hi - lo) * (.5 + rng.uniform(-.12, .12)); mitte = min(max(mitte, lo + .72 * ziel), hi - .72 * ziel)
            gut = None
            # erst nahe der Mitte, dann über die ganze Breite suchen: eine Fläche bleibt nur ungeteilt, wenn wirklich keine Lage passt
            versuche = [mitte + sh for sh in (0, 3, -3, 6, -6, 9, -9, 12, -12)] + [lo + (hi - lo) * fr for fr in (.38, .62, .3, .7, .25, .75, .44, .56)]
            # Lagen genau gegenüber einer bestehenden Einmündung der Nachbarfläche (S5): daraus wird eine Kreuzung
            gegen = []
            for (gi_, s_, kn_, n_) in LOKALJ:
                if n_ == 1 and gi_ in kanten:
                    P_ = NODES[kn_]; off_ = ((P_[0] - cx) * ca + (P_[1] - cy) * sa) if quer_u else (-(P_[0] - cx) * sa + (P_[1] - cy) * ca)
                    if lo + .6 * ziel <= off_ <= hi - .6 * ziel: gegen.append(off_)
            gegen.sort(key=lambda v: abs(v - mitte)); versuche = versuche[:3] + gegen[:6] + versuche[3:]
            for vi, off in enumerate(versuche):
                sh = 0 if vi == 0 else 1
                if off < lo + .6 * ziel or off > hi - .6 * ziel: continue
                if quer_u: o = (cx + off * ca, cy + off * sa); d = (-sa, ca)
                else: o = (cx - off * sa, cy + off * ca); d = (ca, sa)
                R = int(max(u1 - u0, v1 - v0)) + 30; cur = None; roh = []
                for t in np.arange(-R, R, .5):
                    x, y = o[0] + d[0] * t, o[1] + d[1] * t
                    inn = drin(x, y) and mask[int(y), int(x)]
                    if inn: cur = [t, t] if cur is None else [cur[0], t]
                    else:
                        if cur and cur[1] - cur[0] >= 14: roh.append(cur)
                        cur = None
                zuege = []; J3 = list(J2)
                for (t0, t1) in roh:
                    enden = []
                    for t, sgn in ((t0, -1), (t1, 1)):
                        q = (o[0] + d[0] * (t + sgn * 1.2), o[1] + d[1] * (t + sgn * 1.2))
                        if not drin(q[0], q[1], 2): enden.append(None); continue
                        rq = reg[int(q[1]), int(q[0])]
                        if rq == r:                                             # an einer Nebenstraße dieser Fläche: genauer Treffpunkt
                            ziel_i = -1
                            for vor in (.6, 1.2, 1.8, 2.4, 3.0):
                                qx, qy = o[0] + d[0] * (t + sgn * vor), o[1] + d[1] * (t + sgn * vor)
                                if drin(qx, qy) and LOKID[int(qy), int(qx)] >= 0: ziel_i = int(LOKID[int(qy), int(qx)]); break
                            if ziel_i < 0: enden.append(None); continue
                            pa_ = (o[0] + d[0] * (t - sgn * 2), o[1] + d[1] * (t - sgn * 2)); pb_ = (o[0] + d[0] * (t + sgn * 6), o[1] + d[1] * (t + sgn * 6))
                            tr = Linie(LOK[ziel_i]['p']).treffer(pa_, pb_)
                            if not tr: enden.append(None); continue
                            Jp = tuple(min(tr)[2]); ZL = Linie(LOK[ziel_i]['p']); sj = ZL.naechst(Jp)[1]; treffer_ = None; zu_nah = False
                            for jx_ in LOK[ziel_i]['jx']:                          # S5: genau gegenüber einrasten, sonst mindestens 14 Felder Abstand
                                ds_ = abs(ZL.naechst(jx_[0])[1] - sj)
                                if ds_ < 2.6 and jx_[1] == 1: treffer_ = jx_
                                elif ds_ < 14: zu_nah = True
                            if treffer_ is None and (zu_nah or sj < 14 or ZL.len - sj < 14): VERWORFEN['Knotenabstand'] += 1; enden.append(None); continue
                            enden.append(dict(typ='l', pt=tuple(treffer_[0]) if treffer_ else Jp, mid=[], auf=ziel_i, jx=treffer_))
                        elif dger[int(q[1]), int(q[0])] < 2.6:
                            e_ = ende(o, d, t, sgn, kanten, [], 'wohn', .01)
                            if not e_ or e_['typ'] != 'k': enden.append(None); continue
                            g_ = GE[e_['gi']]; nah = None
                            for lj in LOKALJ:                                   # genau gegenüber einer Einmündung: einrasten (S5), höchstens vier Arme (S4)
                                if lj[0] == e_['gi'] and lj[3] == 1 and abs(lj[1] - e_['s']) < 2.6: nah = lj
                            if nah is not None:
                                e_ = dict(e_, s=nah[1], pt=tuple(NODES[nah[2]]), snap=nah, mid=[])
                            else:
                                andere = [0.0, g_['L'].len] + [j['s'] for j in g_['J']] + [j[1] for j in J3 if j[0] == e_['gi']]
                                if any(abs(e_['s'] - sj) < gap for sj in andere): VERWORFEN['Knotenabstand'] += 1; enden.append(None); continue
                            enden.append(e_)
                        else: enden.append(dict(typ='w', pt=(o[0] + d[0] * (t - sgn * 5), o[1] + d[1] * (t - sgn * 5)), mid=[]))               # Ufer, Damm, Grün: Wendestelle
                    A, B = enden
                    if not A or not B: continue
                    if A['typ'] == 'w' and B['typ'] == 'w': continue
                    if (A['typ'] == 'w' or B['typ'] == 'w') and (t1 - t0 < 30 or kern): continue
                    if A['typ'] == 'k' and B['typ'] == 'k' and A['gi'] == B['gi'] and abs(A['s'] - B['s']) < 30: continue
                    if _steigung(A['pt'], B['pt']) > steil_max: VERWORFEN['zu steil'] += 1; continue
                    pr = [(o[0] + d[0] * t_, o[1] + d[1] * t_) for t_ in np.arange(t0 + 10, t1 - 10, 2.0)]
                    if pr and (np.mean([dger[int(y_), int(x_)] < 11 for x_, y_ in pr]) > .3 or np.mean([dsperr[int(y_), int(x_)] < 7 for x_, y_ in pr]) > .3):
                        VERWORFEN['zu dicht neben Straße oder Ufer'] += 1; continue      # S10
                    zuege.append(dict(p=[A['pt']] + A['mid'] + B['mid'][::-1] + [B['pt']], A=A, B=B, len=t1 - t0, t=(t0, t1), o=o, d=d))
                    for e_ in (A, B):
                        if e_['typ'] == 'k': J3.append((e_['gi'], e_['s']))
                tot = sum(z['len'] for z in zuege)
                if zuege and (gut is None or tot > gut[0] + 6): gut = (tot, zuege)
                if gut and sh == 0 and len(zuege) == len(roh): break
            if not gut: continue
            kl = ('gasse' if tiefe >= 3 else 'wohn') if kern else 'wohn'
            m8 = mask.astype(np.uint8)
            for z in gut[1]:
                for e_ in (z['A'], z['B']):
                    e_['kn'] = knoten(e_['pt'], 1.0)
                    if e_['typ'] == 'k':
                        if e_.get('snap') is not None: e_['kn'] = e_['snap'][2]; e_['snap'][3] += 1
                        else: GE[e_['gi']]['J'].append(dict(s=e_['s'], kn=e_['kn'])); J2.append((e_['gi'], e_['s'])); LOKALJ.append([e_['gi'], e_['s'], e_['kn'], 1])
                    elif e_['typ'] == 'w': NINFO[e_['kn']] = dict(art='wende')
                for e_ in (z['A'], z['B']):
                    if e_['typ'] == 'l':
                        if e_.get('jx') is not None: e_['jx'][1] += 1
                        else: LOK[e_['auf']]['jx'].append([e_['pt'], 1])
                LOK.append(dict(p=z['p'], kl=kl, fl=r, richt=0 if quer_u else 1, A=z['A'], B=z['B'], kern=kern, jx=[])); n_zuege += 1
                o, d = z['o'], z['d']; t0, t1 = z['t']
                cv2.line(LOKID, (int(round(o[0] + d[0] * (t0 - 2))), int(round(o[1] + d[1] * (t0 - 2)))), (int(round(o[0] + d[0] * (t1 + 2))), int(round(o[1] + d[1] * (t1 + 2)))), len(LOK) - 1, 3)
                cv2.line(m8, (int(round(o[0] + d[0] * (t0 - 2))), int(round(o[1] + d[1] * (t0 - 2)))), (int(round(o[0] + d[0] * (t1 + 2))), int(round(o[1] + d[1] * (t1 + 2)))), 0, 2)
            lab, n = ndimage.label(m8)
            for i in range(1, n + 1):
                teil = lab == i
                if teil.sum() >= 120: stapel.append((teil, tiefe + 1))
            break
    return n_zuege


def nebennetz(r, f):
    m = f.get('muster')
    if not m or m['art'] not in ('raster', 'kern'): return
    if C.get('teilen'): return nebennetz2(r, f)
    kanten = rand_kanten(r); ys, xs = np.nonzero(reg == r)
    if not len(xs) or not kanten: return
    a = math.radians(m['winkel']) if 'winkel' in m else hauptwinkel(kanten); ca, sa = math.cos(a), math.sin(a)
    cx, cy = xs.mean(), ys.mean(); U = (xs - cx) * ca + (ys - cy) * sa; V = -(xs - cx) * sa + (ys - cy) * ca
    kern = m['art'] == 'kern'
    for richt in (0, 1):
        ab = m['du'] if richt == 0 else m['dv']; lo, hi = (U.min(), U.max()) if richt == 0 else (V.min(), V.max())
        n = int((hi - lo) / ab + .35) - 1
        if n < 1: continue
        kl = ('wohn' if richt == 0 else 'gasse') if kern else 'wohn'
        gesetzt = []
        for k in range(n):
            off0 = lo + (hi - lo) * (k + 1) / (n + 1); best = None
            for sh in (0, 3, -3, 6, -6, 9, -9, 12, -12):
                off = off0 + sh
                if any(abs(off - g_) < 14 for g_ in gesetzt): continue
                dw = a + (math.radians(rng.uniform(-3.5, 3.5)) if kern else 0); cw, sw_ = math.cos(dw), math.sin(dw)
                if richt == 0: o = (cx + off * ca, cy + off * sa); d = (-sw_, cw)
                else: o = (cx - off * sa, cy + off * ca); d = (cw, sw_)
                ls = laeufe(o, d, r, kanten, kl, [], m.get('gap')); tot = sum(l_['len'] for l_ in ls)
                if ls and (best is None or tot > best[0] + 6): best = (tot, off, ls)
                if best and sh == 0: break
            if not best: continue
            gesetzt.append(best[1])
            for l_ in best[2]:
                for e_ in (l_['A'], l_['B']):
                    if e_['typ'] == 'k':
                        e_['kn'] = knoten(e_['pt'], 1.0); GE[e_['gi']]['J'].append(dict(s=e_['s'], kn=e_['kn']))
                    else:
                        e_['kn'] = knoten(e_['pt'], 1.0); NINFO[e_['kn']] = dict(art='wende')
                LOK.append(dict(p=l_['p'], kl=kl, fl=r, richt=richt, A=l_['A'], B=l_['B'], kern=kern))


for r, fi in sorted(regfl.items()): nebennetz(r, FL[fi])
print('Nebennetz:', len(LOK), 'Straßenzüge · verworfen:', dict(VERWORFEN))

# ---- alles zu einem Graphen: Gerüstkanten an den Einmündungen teilen, lokale Züge an ihren Kreuzungen
E = []


def kante(a, b, p, kl, n='', fl=-1, lokal=False):
    if a == b or laenge(p) < 1: return
    k = KL[kl]; E.append(dict(a=a, b=b, p=[tuple(q) for q in p], kl=kl, n=n, fl=fl, lokal=lokal, w=k['w'], sw=k['sw'], art=k['art']))


for g in GE:
    L = g['L']; marken = [(0.0, g['a'])] + sorted((j['s'], j['kn']) for j in g['J']) + [(L.len, g['b'])]
    for (s0, k0), (s1, k1) in zip(marken, marken[1:]):
        kante(k0, k1, [tuple(NODES[k0])] + L.stueck(s0, s1, 2.5)[1:-1] + [tuple(NODES[k1])], g['k'], g['n'])
flz = collections.defaultdict(list)
for i, l_ in enumerate(LOK): flz[l_['fl']].append(i)
for r, idx in flz.items():
    Ls = [Linie(LOK[i]['p']) for i in idx]; cuts_ = [[] for _ in idx]
    for a in range(len(idx)):
        for b in range(a + 1, len(idx)):
            A, B = Ls[a], Ls[b]
            for s in range(len(A.p) - 1):
                for (u, t, P) in B.treffer(A.p[s], A.p[s + 1]):
                    ta = A.c[s] + u * (A.c[s + 1] - A.c[s])
                    if 2 < ta < A.len - 2 and 2 < t < B.len - 2: cuts_[a].append((ta, P)); cuts_[b].append((t, P))
    lok_e = []
    for a, i in enumerate(idx):
        l_ = LOK[i]; A = Ls[a]; marken = [(0.0, l_['A']['kn'])] + sorted((s, knoten(P, 2.0)) for s, P in cuts_[a]) + [(A.len, l_['B']['kn'])]
        if C.get('teilen'):                                                             # Karte 2: Treffpunkte sind beim Teilen eingetragen worden
            marken = sorted([(0.0, l_['A']['kn'])] + [(A.naechst(P[0])[1], knoten(P[0], 1.0)) for P in l_.get('jx', [])] + [(A.len, l_['B']['kn'])])
        for (s0, k0), (s1, k1) in zip(marken, marken[1:]):
            if s1 - s0 < (1.0 if C.get('teilen') else 3) or k0 == k1: continue
            lok_e.append((k0, k1, [tuple(NODES[k0])] + A.stueck(s0, s1, 2.0)[1:-1] + [tuple(NODES[k1])], l_['kl'], l_['kern'], k0 == l_['A']['kn'] or k1 == l_['B']['kn']))
    # alter Kern (A6): einzelne innere Stücke fallen weg – aus Kreuzungen werden Einmündungen, das Raster wird unregelmäßig
    deg = collections.Counter()
    for (k0, k1, *_x) in lok_e: deg[k0] += 1; deg[k1] += 1
    for (k0, k1, p, kl, kern, amrand) in lok_e:
        if kern and not amrand and deg[k0] == 4 and deg[k1] == 4 and rng.random() < .3: deg[k0] -= 1; deg[k1] -= 1; continue
        kante(k0, k1, p, kl, '', r, True)
print('Netz:', len(NODES), 'Knoten,', len(E), 'Kanten')

if os.environ.get('NUR_NETZ'):          # Zwischenstand für die Stufen von Karte 2: Netz als Datei, danach Schluss (tools/karte2_stufe2a.py zeichnet und prüft)
    import pickle
    os.makedirs(os.environ['NUR_NETZ'], exist_ok=True)
    pickle.dump(dict(E=E, NODES=[tuple(q) for q in NODES], NINFO=NINFO, wasser=wasser, damm=damm, gruen=gruen, fid=fid, FL=[dict(n=f['n'], viertel=f['viertel'], bau=f.get('bau')) for f in FL],
                     verworfen=dict(VERWORFEN), zuege=len(LOK)), open(os.path.join(os.environ['NUR_NETZ'], 'netz.pkl'), 'wb'))
    print('Netz geschrieben nach', os.environ['NUR_NETZ']); sys.exit()

#NETZ if os.environ.get('NUR_NETZ'):
#NETZ     S = 3; im = Image.new('RGB', (W * S, H * S), (232, 228, 214)); g_ = ImageDraw.Draw(im)
#NETZ     wim = Image.fromarray(((wasser) * 255).astype(np.uint8)).resize((W * S, H * S)); im.paste((142, 178, 200), mask=wim)
#NETZ     dim = Image.fromarray((damm * 255).astype(np.uint8)).resize((W * S, H * S)); im.paste((90, 80, 66), mask=dim)
#NETZ     gim = Image.fromarray((gruen * 255).astype(np.uint8)).resize((W * S, H * S)); im.paste((170, 196, 140), mask=gim)
#NETZ     FC = dict(schnell=(30, 30, 30), haupt=(60, 60, 60), sammel=(110, 110, 110), wohn=(150, 150, 150), gasse=(180, 150, 120))
#NETZ     for e in E: g_.line([(x * S, y * S) for x, y in e['p']], fill=FC[e['kl']], width=int(e['w'] * S * .7))
#NETZ     deg = collections.Counter()
#NETZ     for e in E: deg[e['a']] += 1; deg[e['b']] += 1
#NETZ     for k, q in enumerate(NODES):
#NETZ         c = {1: (220, 40, 40), 2: (240, 200, 40), 3: (40, 160, 60), 4: (40, 90, 200)}.get(deg[k], (200, 0, 200))
#NETZ         g_.ellipse([q[0] * S - 4, q[1] * S - 4, q[0] * S + 4, q[1] * S + 4], fill=c)
#NETZ     im.save('art/block/netz.png'); print('Grade:', sorted(collections.Counter(deg.values()).items())); sys.exit()

# ---- Knoten: Arme, Art, Regelung (S4, S8)
arme = collections.defaultdict(list)
for ei, e in enumerate(E): arme[e['a']].append(ei); arme[e['b']].append(ei)
am_rand = lambda q: not drin(q[0], q[1], 5)
DURCHGANG = set(e['n'] for e in E if e['n'] and (not drin(e['p'][0][0], e['p'][0][1], 5) or not drin(e['p'][-1][0], e['p'][-1][1], 5)))   # Straßen, die am Kartenrand weiterführen
for k in arme:
    ks = sorted((KL[E[ei]['kl']]['rang'] for ei in arme[k]), reverse=True); n = len(ks); inf = NINFO.setdefault(k, {})
    inf['arme'] = n
    inf['art'] = 'ausfahrt' if am_rand(NODES[k]) else 'wende' if n == 1 else 'bogen' if n == 2 else 'einmuendung' if n == 3 else 'kreuzung'
    inf['regel'] = None if n < 3 else 'ampel' if ks[0] >= 3 and ks[1] >= 3 and (n == 4 or ks[2] >= 2) else 'vorfahrt' if ks[0] > ks[-1] else 'rechts-vor-links'
    if C.get('teilen') and n >= 3:
        # Karte 2, S8 genau genommen (12.11.): Ampel nur, wo sich zwei Hauptstraßen treffen (mindestens drei Hauptstraßen-Arme) oder wo eine
        # Sammelstraße eine Hauptstraße kreuzt (vier Arme). Mündet nur eine Sammel- oder Wohnstraße ein, hat die Hauptstraße Vorfahrt.
        # Vorher bekam jede Kreuzung an einer Hauptstraße eine Ampel (47 Stück): Die Hauptstraßen standen im Stau.
        inf['regel'] = 'ampel' if ks[2] >= 3 or (n == 4 and ks[2] == 2 and ks[1] >= 3) else 'vorfahrt' if ks[0] > ks[-1] else 'rechts-vor-links'
        if inf['regel'] == 'ampel':
            # Grünzeit je Achse in Sekunden [Nord-Süd, Ost-West]: Die stärkere Achse bekommt länger Grün.
            ach = [0, 0]
            for ei in arme[k]:
                pp = E[ei]['p']; q = pp[min(3, len(pp) - 1)] if E[ei]['a'] == k else pp[max(0, len(pp) - 4)]
                ax = 1 if abs(q[0] - NODES[k][0]) > abs(q[1] - NODES[k][1]) else 0; ach[ax] = max(ach[ax], KL[E[ei]['kl']]['rang'])
            inf['gruen'] = [10, 10] if ach[0] == ach[1] else [14, 7] if ach[0] > ach[1] else [7, 14]      # gemessen mit Verkehr 2: 10/6 gab der Hauptachse nur ein Drittel des Umlaufs
        elif ks[0] == ks[1] == ks[2] and ks[0] >= 2:
            # Gleichrangige Sammelstraßen (Verkehr 2, Messung 12.11.: rechts vor links staut dort): Die Straße, die aus der Stadt hinausführt oder
            # über eine Brücke läuft, bekommt Vorfahrt; sonst die durchgehende. Kreuzen sich zwei solche, regelt eine Ampel.
            wichtig = [ei for ei in arme[k] if E[ei]['n'] and E[ei]['n'] in DURCHGANG]
            namen = collections.Counter(E[ei]['n'] for ei in arme[k] if E[ei]['n'])
            durch = [ei for ei in arme[k] if namen[E[ei]['n']] >= 2]
            vf = wichtig if 0 < len(wichtig) < n else durch if 0 < len(durch) < n else []
            if vf: inf['regel'] = 'vorfahrt'; inf['vorfahrt'] = vf
            elif n == 4: inf['regel'] = 'ampel'; inf['gruen'] = [10, 10]
for pl in C.get('plaetze', []):
    if 'r' in pl:
        k = min(arme, key=lambda k: hyp(NODES[k][0] - pl['x'], NODES[k][1] - pl['y'])); NINFO[k]['platz'] = pl['n']

# ================================================================ 5 FELDER: Fahrbahn und Gehweg
roadSS = np.zeros((H * SS, W * SS), np.uint8); walkSS = np.zeros((H * SS, W * SS), np.uint8); walkF = np.zeros((H * SS, W * SS), np.uint8)
for e in E:
    mal(walkSS, e['p'], e['w'] + 2 * e['sw']); mal(roadSS, e['p'], e['w']); mal(walkF, e['p'], e['w'] + 2 * e['sw'] - 1.1)
# Wendestellen (S1): runder Wendeplatz am Ende jeder Sackgasse
for k, inf in NINFO.items():
    if inf.get('art') == 'wende':
        q = NODES[k]; cv2.circle(roadSS, (int(q[0] * SS), int(q[1] * SS)), int(4.6 * SS), 1, -1); cv2.circle(walkSS, (int(q[0] * SS), int(q[1] * SS)), int(6.6 * SS), 1, -1); cv2.circle(walkF, (int(q[0] * SS), int(q[1] * SS)), int(6.2 * SS), 1, -1)
road = feld(roadSS); walk = feld(walkF) & ~road

# ================================================================ Hochbahn
BAHN = spline(C['bahn']['p'], 6); BAHN_W = C['bahn']['w']; bd = dicht(BAHN); BL = Linie(BAHN)
BAHNHOF = [dict(b) for b in C['bahn']['bhf']]
for b in BAHNHOF:
    _, s, P = BL.naechst((b['x'], b['y'])); (b['x'], b['y']), (b['tx'], b['ty']) = BL.bei(s)
bahnSS = np.zeros((H * SS, W * SS), np.uint8); mal(bahnSS, BAHN, BAHN_W + 1.0)
unterbahn = feld(bahnSS)

# ================================================================ Belegung, Orte, Häuser
occ = np.zeros((H * SS, W * SS), np.uint8)
occ[walkSS > 0] = 1
occ[cv2.dilate(wasserSS, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(5.5 * SS), int(5.5 * SS)))) > 0] = 1
occ[:SS * 2, :] = 1; occ[-SS * 2:, :] = 1; occ[:, :SS * 2] = 1; occ[:, -SS * 2:] = 1
occ[cv2.dilate(bahnSS, np.ones((3, 3), np.uint8)) > 0] = 1
occ[gruenSS > 0] = 1
grund = np.zeros((H, W), int); ORTE = []; HAUS = []; GR = collections.Counter(); WEGE = []


def platz(P, boden, name, sperr=True):
    m = np.zeros((H * SS, W * SS), np.uint8); poly(m, P)
    if sperr: occ[m > 0] = 1
    f = feld(m) & ~road & ~wasser; grund[f] = boden
    ORTE.append(dict(n=name, p=[[round(x, 2), round(y, 2)] for x, y in P])); return f


def _belegt(P):
    x0 = max(0, int(min(q[0] for q in P) * SS)); y0 = max(0, int(min(q[1] for q in P) * SS)); x1 = min(W * SS, int(max(q[0] for q in P) * SS) + 1); y1 = min(H * SS, int(max(q[1] for q in P) * SS) + 1)
    if x1 <= x0 or y1 <= y0: return 1
    m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round(np.array(P) * SS - (x0, y0)).astype(np.int32)], 1)
    return int((occ[y0:y1, x0:x1][m > 0] > 0).sum())


def haus(P, h, d, a=0.0, rund=False, art='', frei=False, **mehr):
    P = [(float(x), float(y)) for x, y in P]
    cx = sum(p[0] for p in P) / len(P); cy = sum(p[1] for p in P) / len(P)
    fl = abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
    if fl < 9: return None
    x0 = max(0, int(min(p[0] for p in P) * SS) - 2); y0 = max(0, int(min(p[1] for p in P) * SS) - 2)
    x1 = min(W * SS, int(max(p[0] for p in P) * SS) + 3); y1 = min(H * SS, int(max(p[1] for p in P) * SS) + 3)
    if x1 <= x0 or y1 <= y0: return None
    def ras(Q):
        m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((np.array(Q) * SS - (x0, y0))).astype(np.int32)], 1); return m
    if not frei:
        ein = []
        for (x, y) in P:
            L = hyp(cx - x, cy - y) or 1; k = min(.4, L * .3) / L; ein.append((x + (cx - x) * k, y + (cy - y) * k))
        tr = occ[y0:y1, x0:x1][ras(ein) > 0]
        if tr.any(): GR[int(tr.max())] += 1; return None
    if HOEHE2 is not None:                                  # H3: Höhenunterschied unter dem Haus höchstens ein Hanggeschoss (3 m); sonst bleibt die Stelle frei
        ys_, xs_ = np.nonzero(ras(P)); z_ = HOEHE2[np.clip((ys_ + y0) // SS, 0, H - 1), np.clip((xs_ + x0) // SS, 0, W - 1)]
        dz_ = float(z_.max() - z_.min()) if len(z_) else 0.0
        if art != 'damm' and dz_ > H3_MAX: GR['hang'] += 1; return None
        mehr = dict(mehr, z=round(float(z_.max()), 2) if len(z_) else 0.0, hang=round(dz_, 2))      # z = Höhe des Erdgeschosses (bergseitig), talseitig liegt der Sockel frei
    occ[y0:y1, x0:x1] = np.maximum(occ[y0:y1, x0:x1], ras(P) * 2)
    hh = dict(p=P, h=int(h), d=d, a=a, art=art, rund=rund, fl=fl, **mehr); HAUS.append(hh); return hh


# Bahndamm als niedriger, langer Bau: sperrt, ist in beiden Sichten da; wo eine Straße quert, bleibt die Unterführung frei
if DAMM:
    # V79: Der Damm wird dort unterbrochen, wo Fahrbahn oder Gehweg quert (vorher lag das Haus-Vieleck quer über der Straße:
    # die Felder waren frei, aber Bild und Kollision kommen aus dem Vieleck). Lücke = Unterführung, bis es echte Ebenen gibt.
    D_ = dicht(DAMM.p, 1.0); wd = C['damm']['w'] / 2
    def quert(q):
        for o in (-wd, -wd / 2, 0, wd / 2, wd):
            x, y = q[0] - q[3] * o, q[1] + q[2] * o
            if drin(x, y) and (walkSS[int(y * SS), int(x * SS)] or wasserSS[int(y * SS), int(x * SS)]): return True
        return False
    frei_ = [not quert(q) for q in D_]; i = 0; DAMM_LUECKEN = 0
    while i < len(D_) - 1:
        if not frei_[i]: i += 1; continue
        j = i
        while j + 1 < len(D_) and frei_[j + 1] and j - i < 14: j += 1
        if j - i >= 2:
            A, Z = D_[i], D_[j]
            haus([(A[0] - A[3] * wd, A[1] + A[2] * wd), (Z[0] - Z[3] * wd, Z[1] + Z[2] * wd), (Z[0] + Z[3] * wd, Z[1] - Z[2] * wd), (A[0] + A[3] * wd, A[1] - A[2] * wd)],
                 1, 'flach', math.atan2(A[3], A[2]), art='damm', frei=True)
        if j + 1 < len(D_) and not frei_[j + 1]: DAMM_LUECKEN += 1
        i = j + 1 if j > i else i + 1
    print('Bahndamm: Lücken für Straßen und Wasser:', DAMM_LUECKEN)
# Treppentürme der Hochbahn an einer freien Stelle längs der Trasse
for b in BAHNHOF:
    best = None
    for tu in (-10.2, 10.2, -12.5, 12.5, -15, 15, -8.5, 8.5, -18, 18, -21, 21):
        x, y = b['x'] + b['tx'] * tu, b['y'] + b['ty'] * tu
        if not drin(x, y, 5): continue
        bad = sum(1 for dx in range(-3, 4) for dy in range(-3, 4) if road[int(y + dy), int(x + dx)] or wasser[int(y + dy), int(x + dx)])
        sc = bad * 10 + abs(tu) * .15
        if best is None or sc < best[0]: best = (sc, tu, x, y)
    _, tu, x, y = best; b['tu'] = round(tu, 2); b['schlecht'] = best[0] >= 10
    platz(recht(x, y, 7, 7, math.atan2(b['ty'], b['tx'])), T['WALK'], 'Treppe ' + b['n'])
for pl in C.get('plaetze', []):
    platz(kreis((pl['x'], pl['y']), pl['r'], 20) if 'r' in pl else pl['f'], T[pl['boden']], pl['n'])
for sp_ in C.get('sperren', []):                              # Karteneditor: Fläche frei halten (x0, y0, x1, y1)
    m_ = np.zeros((H * SS, W * SS), np.uint8); poly(m_, [(sp_[0], sp_[1]), (sp_[2], sp_[1]), (sp_[2], sp_[3]), (sp_[0], sp_[3])]); occ[m_ > 0] = 1
MARKT = C.get('feld', {}).get('markt') or []
if MARKT: platz(MARKT, T['HOF'], 'Festplatz', sperr=True)
# feste Bauten
for b in C.get('bauten', []):
    hh = haus(recht(b['x'], b['y'], b['b'], b['t'], math.radians(b.get('a', 0))), b['h'], b['d'], math.radians(b.get('a', 0)), art=b['art'], frei=True, name=b['n'], fest=True)

# ---- Sonderbauten (Entscheidung 12.11., 4:33): Rathaus, Tankstelle, Wache, Klinik, Club, Supermärkte, Autohaus, großes Fitnessstudio bekommen ein eigenes Gebäude mit eigener
# Fläche (Hof, Parkplatz, Vorplatz). Sie werden vor den Hausreihen gesetzt; die Häuser bauen darum herum. Lage: nächste freie Stelle am Gehweg beim Wunschpunkt.
SONDER = []
def sonderbauten():
    for sb in C.get('sonderbauten', []):
        bx, by = sb['bei']; b, tf = sb['b'], sb['t']; hof = sb.get('hof', 0); best = None
        for quer in (True, False):                               # quer: Front liegt waagrecht (Straße oben oder unten), sonst senkrecht
            w, h = (b, tf + hof) if quer else (tf + hof, b)
            for dy in range(-sb.get('umkreis', 45), sb.get('umkreis', 45) + 1):
                for dx in range(-sb.get('umkreis', 45), sb.get('umkreis', 45) + 1):
                    X, Y = int(bx + dx - w / 2), int(by + dy - h / 2); d = math.hypot(dx, dy)
                    if best is not None and d >= best[0]: continue
                    if not (drin(X, Y, 4) and drin(X + w, Y + h, 4)): continue
                    if _belegt([(X, Y), (X + w, Y), (X + w, Y + h), (X, Y + h)]): continue
                    if HOEHE2 is not None and float(np.ptp(HOEHE2[Y:Y + h + 1, X:X + w + 1])) > 1.6: continue
                    if 'viertel' in sb:
                        fi_ = int(fidn[Y + h // 2, X + w // 2])
                        if fi_ < 0 or FL[fi_]['viertel'] not in sb['viertel']: continue
                    if sb.get('nicht'):
                        fi_ = int(fidn[Y + h // 2, X + w // 2])
                        if fi_ >= 0 and FL[fi_]['n'] in sb['nicht']: continue
                    # Straßenseite: an welcher Kante liegt der Gehweg? (Streifen 2 Felder außen, mindestens 70 % der Kante)
                    seiten = dict(o=walk[max(0, Y - 2):Y, X:X + w], u=walk[Y + h:Y + h + 2, X:X + w]) if quer else dict(l=walk[Y:Y + h, max(0, X - 2):X], r=walk[Y:Y + h, X + w:X + w + 2])
                    gut = [s_ for s_, m_ in seiten.items() if m_.size and m_.any(axis=0 if quer else 1).mean() >= .7]
                    if not gut: continue
                    best = (d, X, Y, w, h, quer, gut[0])
        if best is None: print('  Sonderbau', sb['s'], sb.get('marke', ''), ': keine freie Stelle am Gehweg gefunden'); continue
        d, X, Y, w, h, quer, seite = best; vor = sb.get('vorplatz')                     # Vorplatz: die freie Fläche liegt an der Straße, der Bau dahinter
        vorn = (seite in ('o', 'l')) != bool(vor)                                        # liegt der Bau an der Kante mit kleiner Koordinate?
        if quer: BAU_ = (X, Y if vorn else Y + hof, b, tf); HOF_ = (X, Y + tf if vorn else Y, b, hof)
        else: BAU_ = (X if vorn else X + hof, Y, tf, b); HOF_ = (X + tf if vorn else X, Y, hof, b)
        R_ = lambda q, e=0.0: [(q[0] + e, q[1] + e), (q[0] + q[2] - e, q[1] + e), (q[0] + q[2] - e, q[1] + q[3] - e), (q[0] + e, q[1] + q[3] - e)]
        hh = haus(R_(BAU_, .3), sb['h'], sb['d'], 0.0, art=sb['art'], frei=True, name=sb['n'], fest=True, sonder=dict(s=sb['s'], marke=sb.get('marke', ''), kette=bool(sb.get('kette', bool(sb.get('marke')))), spiel=sb.get('spiel')))
        if hh is None: print('  Sonderbau', sb['s'], ': Haus nicht gesetzt (Hang)'); continue
        if hof:
            platz(R_(HOF_), T['WALK' if vor else 'HOF'], sb.get('hofname', 'Hof'), sperr=True)
            if sb.get('parkplatz'): PARKPL.append(R_(HOF_, .5))
            if sb.get('dach'):                                    # Tankstelle: Dach über den Zapfsäulen als eigener flacher Bau auf dem Hof
                dw, dt = sb['dach']; cx_, cy_ = HOF_[0] + HOF_[2] / 2, HOF_[1] + HOF_[3] / 2
                haus(recht(cx_, cy_, dw if quer else dt, dt if quer else dw), 1, 'flach', 0.0, art='tankdach', frei=True, name='Zapfsäulen unter Dach', fest=True)
        SONDER.append(dict(s=sb['s'], n=sb['n'], marke=sb.get('marke', ''), bau=[list(q) for q in R_(BAU_)], hof=[list(q) for q in R_(HOF_)] if hof else None, hofname=sb.get('hofname', ''),
                           front_m=b * FM, tiefe_m=tf * FM, stock=sb['h'], seite=seite, verschoben_felder=round(d, 1), innen=sb.get('innen', ''), form=sb.get('form', '')))
    if C.get('sonderbauten'): print('Sonderbauten: %d von %d gesetzt · %s' % (len(SONDER), len(C['sonderbauten']), ' · '.join('%s %.0f' % (s_['s'], s_['verschoben_felder']) for s_ in SONDER)))

# ---- Orte aus Stufe 2b: Plätze und Stände bekommen ihren Platz auf der Karte (Bäckerei-Filialen ziehen später in vorhandene Häuser)
ORTE2 = []; BOLZ = []
def orte_stufe2b(phase):
    # Phase 1 vor den Hausreihen: Plätze (Skater, Sport, Basketball, Bolzen) nehmen sich ihren Platz, die Häuser bauen darum herum
    # (Entscheidung 12.11., 1:17: dafür dürfen Häuser wegfallen). Phase 2 nach den Häusern: Currywurst-Stände in die Lücken.
    pf = OUT + '/stufe2b.json'
    if not (C.get('teilen') and os.path.exists(pf)): return
    MASS = dict(basketball=(10, 6, 'HOF', 'Basketballplatz'), bolzplatz=(15, 9, 'GRASS', 'Bolzplatz'), sport=(14, 9, 'HOF', 'Sportplatz'), currywurst=(3.2, 3.2, '', ''))
    BES = {'Skaterplatz': (16, 10, 'HOF'), 'Platz der Korbfreunde (unter der Hochbahn)': (12, 7, 'HOF')}
    for o in json.load(open(pf))['orte']:
        if (o['art'] == 'currywurst') != (phase == 2): continue
        e = dict(n=o['n'], art=o['art'], x=o['x'], y=o['y'], zone=o.get('zone'), gesetzt=False)
        m = MASS.get(o['art']) or (BES[o['n']] + (o['n'],) if o['n'] in BES else None)
        if m and o['art'] == 'sport' and gruen[int(o['y']), int(o['x'])]:        # Laufstrecke, Trainingsgeräte: liegen im Grünen, brauchen keine eigene Fläche
            e.update(gesetzt=True, im_gruen=True); m = None
        eben = 3.0 if o['n'] == 'Skaterplatz' else 1.0                           # ein Skaterplatz darf am Hang liegen (Rampen, Stufen)
        if m:
            for rr in range(0, 61, 3):
                for wi in range(0, 12 if rr else 1):
                    x = o['x'] + math.cos(wi / 12 * 2 * math.pi) * rr; y = o['y'] + math.sin(wi / 12 * 2 * math.pi) * rr
                    if not drin(x, y, 9): continue
                    unter = o['n'].startswith('Platz der Korbfreunde')
                    if not unter and (_belegt(recht(x, y, m[0] + 1.6, m[1] + 1.6)) or (HOEHE2 is not None and np.ptp(HOEHE2[int(y - m[1] / 2):int(y + m[1] / 2) + 1, int(x - m[0] / 2):int(x + m[0] / 2) + 1]) > eben)): continue
                    if o['art'] == 'currywurst':
                        if not haus(recht(x, y, m[0], m[1]), 1, 'flach', 0, art='imbiss', frei=True, name='Currywurst-Stand'): continue
                    else:
                        P = recht(x, y, m[0], m[1]); platz(P, T[m[2]], m[3], sperr=True); e['f'] = [list(q) for q in P]
                        if o['art'] == 'bolzplatz': BOLZ.append(P)
                    e.update(x=round(x, 1), y=round(y, 1), gesetzt=True); break
                if e['gesetzt']: break
        ORTE2.append(e)
    if phase == 2: print('Orte aus Stufe 2b:', collections.Counter((e['art'], e['gesetzt']) for e in ORTE2 if e['art'] in MASS or e['n'] in BES).most_common())


PARKPL = []
sonderbauten()
orte_stufe2b(1)
for e_ in ORTE2:                                             # das Rathaus steht jetzt als eigener Bau; der besondere Ort zeigt auf ihn
    rh = next((s_ for s_ in SONDER if s_['s'] == 'rathaus'), None)
    if rh and e_['n'].startswith('Rathaus'): e_.update(x=round(sum(q[0] for q in rh['bau']) / 4, 1), y=round(sum(q[1] for q in rh['bau']) / 4, 1), gesetzt=True)

# Bauarten: Grundstücksbreite, Tiefe, Stockwerke, Dächer, Lückenanteil (A23), Abstand vom Gehweg, Boden im Inneren, Hinterhaus-Anteil
BAU = dict(
    mitte=dict(b=(6, 10), t=(8, 10), h=(4, 6), d=['grau', 'grau', 'rot', 'flach', 'braun'], luecke=.05, vor=0, innen='HOF', hinter=.3),
    kern=dict(b=(4.5, 7), t=(6, 7.5), h=(3, 5), d=['rot', 'braun', 'grau', 'rot'], luecke=.06, vor=0, innen='HOF', hinter=.1),
    altbau=dict(b=(5, 8), t=(7, 9), h=(4, 5), d=['rot', 'rot', 'braun', 'grau', 'gelb'], luecke=.07, vor=0, innen='HOF', hinter=.25),
    einfach=dict(b=(5, 8), t=(6, 8), h=(3, 5), d=['rot', 'braun', 'braun', 'grau', 'flach'], luecke=.12, vor=0, innen='HOF', hinter=.15),
    feld=dict(b=(4, 7), t=(5, 8), h=(2, 4), d=['braun', 'grau', 'flach', 'rot'], luecke=.3, vor=0, innen='SAND', hinter=0, art='besetzt'),
    kai=dict(b=(18, 28), t=(8, 10), h=(3, 4), d=['flach', 'grau', 'karo'], luecke=.2, vor=8.8, innen='HOF', hinter=0, art='speicher', nur=['Kaistraße']),
    platte=dict(innen='GRASS'), hallen=dict(innen='HOF'), park=dict(innen='GRASS'),
)
for k_, v_ in C.get('bau_aendern', {}).items(): BAU[k_].update(v_)      # Karte 2: Haustiefen passend zur Blocktiefe (zwei Reihen und ein Hof je Block)
flbau = lambda x, y: FL[fidn[int(y), int(x)]] if fidn[int(y), int(x)] >= 0 else None
rows = 0; KAIST = collections.Counter()
for runde in (0, 1):                                   # erst die Fronten an Hauptstraßen, dann die anderen
    for ei, e in enumerate(E):
        istHaupt = e['kl'] == 'haupt'
        if e['kl'] == 'schnell' or (runde == 0) != istHaupt: continue
        D = dicht(e['p'])
        if len(D) < 8: continue
        for seite in (1, -1):
            F = [(x, y, -ty * seite, tx * seite, tx, ty) for (x, y, tx, ty) in D]
            i = 2
            while i < len(F) - 5:
                x, y, n0, n1, tx, ty = F[i]; o = e['w'] / 2 + e['sw'] + .35
                px, py = x + n0 * (o + 1.5), y + n1 * (o + 1.5)
                if not drin(px, py, 2): i += 2; continue
                f = flbau(px, py); B = BAU.get(f['bau']) if f else None
                if not B or 'b' not in B: i += 3; continue
                if 'fronten' in f and e['n'] not in f['fronten']: i += 3; continue
                if 'nur' in B and e['n'] not in B['nur']: i += 3; continue
                if f['bau'] == 'kai': KAIST['Versuch'] += 1
                b = rng.uniform(*B['b']); j = min(len(F) - 3, i + int(round(b)))
                if j - i < 3: break
                if rng.random() < B['luecke']: i = j + rng.choice((0, 3, 5)); continue
                tiefe = rng.uniform(*B['t']); vor = o + B['vor']; ok = None; j0 = j
                for tf in ((1, .78, .6, -1, -.78) if C.get('teilen') else (1, .78, .6)):      # Karte 2: passt das Haus nicht, kommt ein schmaleres (Baulücken schließen, A23)
                    if tf < 0: j = max(i + 3, i + int((j0 - i) * .6)); tf = -tf
                    A = F[i]; Z = F[j]
                    P = [(A[0] + A[2] * vor, A[1] + A[3] * vor), (Z[0] + Z[2] * vor, Z[1] + Z[3] * vor),
                         (Z[0] + Z[2] * (vor + tiefe * tf), Z[1] + Z[3] * (vor + tiefe * tf)), (A[0] + A[2] * (vor + tiefe * tf), A[1] + A[3] * (vor + tiefe * tf))]
                    if hyp(P[2][0] - P[3][0], P[2][1] - P[3][1]) < 2.2: continue
                    hh = rng.randint(*B['h'])
                    if istHaupt and f['bau'] in ('mitte', 'altbau', 'einfach'): hh = min(6, hh + rng.choice((0, 1)))
                    ok = haus(P, hh, rng.choice(B['d']), math.atan2(ty, tx), art=B.get('art', f['bau']), kante=ei, linie=e['n'], zeile=True)
                    if ok: break
                if not ok: i += 1; continue
                rows += 1
                if rng.random() < B['hinter']:
                    A = F[i]; Z = F[(i + j) // 2]; v0 = vor + tiefe + rng.uniform(2.5, 4); t2 = rng.uniform(4, 6)
                    hi = haus([(A[0] + A[2] * v0, A[1] + A[3] * v0), (Z[0] + Z[2] * v0, Z[1] + Z[3] * v0), (Z[0] + Z[2] * (v0 + t2), Z[1] + Z[3] * (v0 + t2)), (A[0] + A[2] * (v0 + t2), A[1] + A[3] * (v0 + t2))],
                              rng.randint(1, 3), rng.choice(['flach', 'braun', 'grau']), math.atan2(ty, tx), art='hinterhaus', vorderhaus=len(HAUS) - 1)
                    if hi: ok['hinterhaus'] = True
                i = j


# ---- Platte (P1–P8): Riegel bilden offene Höfe, im Hof liegt etwas, Hochhäuser in Gruppen, Parkplätze am Hofrand, Wege dazwischen
def platte(r, f):
    occF = occ[SS // 2::SS, SS // 2::SS] > 0
    lab_, n_ = ndimage.label((reg == r) & ~occF)
    if not n_: return
    gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; frei_r = lab_ == gr_.argmax(); ys, xs = np.nonzero(frei_r)
    if len(xs) < 700: return
    cw, ch = f['muster'].get('zelle', (52, 44)); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    nx = max(1, int(round((x1 - x0) / cw))); ny = max(1, int(round((y1 - y0) / ch))); cw2 = (x1 - x0) / nx; ch2 = (y1 - y0) / ny
    for iy in range(ny):
        for ix in range(nx):
            xa, xb, ya, yb = int(x0 + cw2 * ix), int(x0 + cw2 * (ix + 1)), int(y0 + ch2 * iy), int(y0 + ch2 * (iy + 1))
            sub = frei_r[ya:yb, xa:xb]
            if sub.size == 0: continue
            def lauf(ok):
                best = (0, 0, 0); a = None
                for i_, v_ in enumerate(list(ok) + [False]):
                    if v_ and a is None: a = i_
                    if not v_ and a is not None:
                        if i_ - a > best[0]: best = (i_ - a, a, i_)
                        a = None
                return best
            _, r0, r1 = lauf(sub.mean(1) > .9); sub2 = sub[r0:r1] if r1 > r0 else sub; _, c0, c1 = lauf(sub2.mean(0) > .9)
            if 11 <= r1 - r0 < 24 and c1 - c0 >= 30:                       # schmaler Streifen (z. B. am Bahndamm): eine einzelne Zeile
                P = recht(xa + (c0 + c1) / 2, ya + (r0 + r1) / 2, c1 - c0 - 8, 5.6)
                if _belegt(P) == 0 and haus(P, rng.choice((5, 6)), 'flach', 0, art='platte', frei=True): PLST['Einzelzeile'] += 1
                continue
            if r1 - r0 < 24 or c1 - c0 < 30: PLST['Zelle zu klein'] += 1; continue
            cx = xa + (c0 + c1) / 2; cy = ya + (r0 + r1) / 2
            hw, hh_ = (c1 - c0) / 2 - 3.5, (r1 - r0) / 2 - 3.5; t = 5.6; sy = rng.choice((-1, 1)); sx = rng.choice((-1, 1)); teile = []
            hoch = any(hyp(cx - zx, cy - zy) < 38 for zx, zy in f.get('zentrum', []))
            if hoch:                                                     # P3: Hochhausgruppe an Station und Magistrale
                n = rng.randint(3, 4)
                for k in range(n):
                    teile.append((recht(cx + (k - (n - 1) / 2) * 13, cy + (-1) ** k * min(6, hh_ - 6), 9, 9), rng.choice((14, 16, 18)), 'platte_hoch'))
            else:
                st = rng.choice((5, 6, 6, 10, 11))
                oben = recht(cx, cy - sy * (hh_ - t / 2), 2 * hw, t); unten_lang = recht(cx, cy + sy * (hh_ - t / 2), 2 * hw, t)
                if hh_ < 15: typ = 'I'                                    # flache Zelle: zwei Zeilen gegenüber, dazwischen der Hof
                else: typ = rng.choice('UULZ')
                links = recht(cx - sx * (hw - t / 2), cy + sy * (t + 2.5) / 2, t, 2 * hh_ - t - 2.5)
                rechts = recht(cx + sx * (hw - t / 2), cy + sy * (t + 2.5) / 2, t, 2 * hh_ - t - 2.5)
                unten = recht(cx + sx * hw * .35, cy + sy * (hh_ - t / 2), hw * 1.2, t)
                for P in dict(U=[oben, links, rechts], L=[oben, links], Z=[oben, links, unten], I=[oben, unten_lang])[typ]: teile.append((P, st, 'platte'))
            gebaut = 0
            for P, st, art in teile:
                if _belegt(P) == 0:
                    if haus(P, st, 'flach', 0, art=art, frei=True, hof=(round(cx, 1), round(cy, 1))): gebaut += 1
                else: PLST['Riegel ohne Platz'] += 1
            PLST['Höfe' if gebaut else 'Hof ohne Platz'] += 1
            if not gebaut: continue
            if not hoch and hh_ >= 15:                                   # P2: im Hof liegt etwas
                was = rng.choice(('kita', 'spielplatz', 'spielplatz', 'waescheplatz', 'bolzplatz'))
                if was == 'kita':
                    if _belegt(recht(cx, cy + sy * 3, 16, 10)) == 0: haus(recht(cx, cy + sy * 3, 14, 8), 1, 'flach', 0, art='kita', frei=True, name='Kita')
                else:
                    P = recht(cx, cy + sy * 3, 12 if was == 'bolzplatz' else 8, 7)
                    if _belegt(P) == 0:
                        platz(P, T['SAND'] if was != 'bolzplatz' else T['HOF'], was.capitalize(), sperr=True)
                        if was == 'bolzplatz': BOLZ.append(P)
            elif not hoch:
                P = recht(cx, cy, 2 * hw - 8, max(3, 2 * hh_ - 2 * t - 5))        # P6: Parkplatz zwischen den Zeilen
                if _belegt(P) == 0: platz(P, T['HOF'], 'Parkplatz', sperr=True); PARKPL.append(P)
    for ix in range(1, nx): WEGE.append([(x0 + cw2 * ix, y0), (x0 + cw2 * ix, y1)])                       # P7: Wege zwischen den Höfen
    for iy in range(1, ny): WEGE.append([(x0, y0 + ch2 * iy), (x1, y0 + ch2 * iy)])


# ---- Hallenreihen (A19): Großbetrieb an der Bahn
def hallen(r, f):
    ys, xs = np.nonzero(reg == r)
    if len(xs) < 600: return
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); cw, ch = f.get('halle', (40, 25))
    nx = max(1, int((x1 - x0 - 8) / cw)); ny = max(1, int((y1 - y0 - 8) / ch)); cw2 = (x1 - x0 - 8) / nx; ch2 = (y1 - y0 - 8) / ny
    for iy in range(ny):
        for ix in range(nx):
            cx = x0 + 4 + cw2 * (ix + .5); cy = y0 + 4 + ch2 * (iy + .5); P = recht(cx, cy, cw2 - 9, ch2 - 9)
            if reg[int(cy), int(cx)] == r and _belegt(recht(cx, cy, cw2 - 6, ch2 - 6)) == 0:
                haus(P, rng.choice((1, 2, 2)), rng.choice(('flach', 'karo', 'grau')), 0, art='halle', frei=True)


# ---- Hörma und Söhne (A27): nur das Kesselhaus mit Garten steht noch, dazu ein paar überwachsene Mauerreste (Entscheidung 12.11., 0:48)
WERK = None; GRUNDST = []
def werk(r, f):
    global WERK
    Wk = C['werk']; k = Wk['kesselhaus']; x, y = k['x'], k['y']; gb, gt = k['grundstueck']; rw = random.Random(82)
    gy = y - k['t'] / 2 - gt / 2 + 3                                     # Garten nördlich hinter dem Haus (Blick aus der Wohnung oben)
    garten = recht(x, gy, gb, gt); platz(garten, T['GRASS'], 'Garten am Kesselhaus', sperr=False)
    # Kartenrunde 1 (13.11.): Einzelstück aus mehreren Körpern nach den Fotos der Rückseite (Maße geschätzt, Annahme):
    # Halle mit flachem Satteldach (First längs), höherer Flügel mit Flachdach an der Rückseite, niedriger Anbau mit Pultdach, zweiter runder Turm.
    hh = haus(recht(x, y, k['b'], k['t']), k.get('stock', 3), 'rot', 0, art='kesselhaus', frei=True, name='Kesselhaus', fest=True, tuer=(x, y + k['t'] / 2 + 1), form='sattel', neig=k.get('neigung', 22))
    hn = y - k['t'] / 2; teile = []
    if k.get('teile'):
        fw, ft = 5, 5; fx = x - k['b'] / 2 + fw / 2
        teile.append(haus(recht(fx, hn - ft / 2, fw, ft), k.get('stock', 3) + 1, 'flach', 0, art='kesselhaus', frei=True, name='Kesselhaus Flügel', fest=True, form='flach'))
        aw, at = 9, 3; ax = fx + fw / 2 + 2.4 + aw / 2
        teile.append(haus(recht(ax, hn - at / 2, aw, at), 1, 'rot', 0, art='kesselhaus', frei=True, name='Kesselhaus Anbau', fest=True, form='pult', neig=18))
        teile.append(dict(turm=dict(x=x + k['b'] / 2 + 1.3, y=hn + 1.6, r_m=3.0, h_m=k.get('stock', 3) * 3.2 + 1.5)))
    ws = haus(recht(x + gb / 2 - 4, gy - 2, 5, 4), 1, 'braun', 0, art='schuppen', frei=True, name='Werkstatt im Garten')
    beete = recht(x - gb / 2 + 6, gy - 3, 8, 6); platz(beete, T['SAND'], 'Beete', sperr=True)
    # Zufahrt vom Tor an der Feldstraße: befahrbar (Hofpflaster), führt vor das Haus und auf den Stellplatz.
    # Das Grundstück ist der Parkplatz für eigene und geklaute Autos (Entscheidung 12.11., 1:08).
    tx_, ty_ = Wk['tor']; vy = y + k['t'] / 2 + 3.5; sx_ = x + k['b'] / 2 + 8
    zufahrt = [(tx_, ty_ + 3), (tx_, vy), (sx_, vy)]
    for a_, b_ in zip(zufahrt, zufahrt[1:]):
        platz(recht((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2, abs(b_[0] - a_[0]) + 3.4, abs(b_[1] - a_[1]) + 3.4), T['HOF'], 'Zufahrt Kesselhaus', sperr=True)
    stell = recht(sx_ - 1, y + .5, 7, 6); platz(stell, T['HOF'], 'Stellplatz am Kesselhaus', sperr=True)       # 2 Autos nebeneinander (Entscheidung 12.11., 1:17), erweiterbar
    # Bausystem (Entscheidung 12.11., 1:17): Das Grundstück hat feste Bauplätze. Zwei sind schon belegt (Beete, Werkstatt), drei sind frei.
    gst = [(x - gb / 2 - 2, gy - gt / 2 - 1), (sx_ + 13, gy - gt / 2 - 1), (sx_ + 13, vy + 3), (x - gb / 2 - 2, vy + 3)]
    BP = [dict(id='B1', n='neben dem Stellplatz', f=recht(sx_ + 7.5, y + .5, 8, 6), erlaubt=['stellplatz', 'carport', 'garage']),
          dict(id='B2', n='hinter dem Stellplatz', f=recht(sx_ + 3, y - 8, 9, 7), erlaubt=['garage', 'schuppen', 'lager', 'werkstatt']),
          dict(id='B3', n='im Garten', f=recht(x - 1, gy + (2 if k.get('teile') else 3.6), 8, 4.6), erlaubt=['beete', 'gewaechshaus', 'sitzplatz', 'zwinger']),
          dict(id='B4', n='Beete', f=beete, erlaubt=['beete', 'gewaechshaus'], belegt='beete'),
          dict(id='B5', n='Werkstatt', f=recht(x + gb / 2 - 4, gy - 2, 5, 4), erlaubt=['werkstatt'], belegt='werkstatt')]
    for bp in BP:
        if 'belegt' not in bp:
            xs_ = [q[0] for q in bp['f']]; ys_ = [q[1] for q in bp['f']]
            bp['eben_m'] = round(float(np.ptp(HOEHE2[int(min(ys_)):int(max(ys_)) + 1, int(min(xs_)):int(max(xs_)) + 1])), 2) if HOEHE2 is not None else 0.0
            bp['frei'] = _belegt(bp['f']) == 0
            occ_m = np.zeros((H * SS, W * SS), np.uint8); poly(occ_m, bp['f']); occ[occ_m > 0] = 1          # frei halten: hier wächst nichts anderes hin
        bp['f'] = [[round(q[0], 1), round(q[1], 1)] for q in bp['f']]
    GRUNDST.append(dict(id='G1', n='Grundstück Kesselhaus', haus='Kesselhaus', erwerb='Story (kostenlos, von Anfang an)', f=[[round(q[0], 1), round(q[1], 1)] for q in gst], stellplaetze=2, bauplaetze=BP))
    mauern = []; ys, xs = np.nonzero(reg == r)
    for _ in range(400):
        if len(mauern) >= 9: break
        i = rw.randrange(len(xs)); mx, my = xs[i] + .5, ys[i] + .5; L = rw.uniform(5, 16); a = rw.choice((0, 0, math.pi / 2)) + rw.uniform(-.06, .06)
        if abs(mx - x) < gb / 2 + 10 and abs(my - (y - gt / 2 + 3)) < (gt + k['t']) / 2 + 8: continue
        if any(hyp(mx - m['p'][0][0], my - m['p'][0][1]) < 22 for m in mauern): continue
        A = (mx - math.cos(a) * L / 2, my - math.sin(a) * L / 2); Z = (mx + math.cos(a) * L / 2, my + math.sin(a) * L / 2); pp = [A, Z]
        if rw.random() < .4: pp.append((Z[0] - math.sin(a) * L * .5, Z[1] + math.cos(a) * L * .5))     # Mauerecke
        if _belegt(recht(mx, my, L * 1.2 + 3, L * 1.2 + 3, a)) or any(not drin(q[0], q[1], 3) or reg[int(q[1]), int(q[0])] != r for q in pp): continue
        mauern.append(dict(p=[(round(q[0], 1), round(q[1], 1)) for q in pp], h_m=round(rw.uniform(.6, 2.6), 1), bewachsen=True))
    # Geschlossene Mauer um das ganze Werk-Gelände (Kartenrunde 2, Entscheidungen 13.11., 10:51 / 11:11 / 13:21: „Mauer muss zu“, „um das ganze Grundstück“,
    # „ein großes Tor in der Mitte“, „sodass die Mauer am Gehweg steht“). Die Mauer folgt der Gehweg-Außenkante der drei Straßen; die Nordseite läuft gerade
    # vor dem Bahndamm (der Damm hat Lücken). Würfelt nichts: der Rest der Karte bleibt Byte-gleich.
    mauer = None; Mz = Wk.get('mauer')
    if Mz:
        def _mitte(name, koord, wert):
            i = 1 if koord == 'y' else 0
            for e in E:
                if e['n'] != name: continue
                for a_, b_ in zip(e['p'], e['p'][1:]):
                    if min(a_[i], b_[i]) <= wert <= max(a_[i], b_[i]) and a_[i] != b_[i]:
                        t_ = (wert - a_[i]) / (b_[i] - a_[i]); return a_[1 - i] + t_ * (b_[1 - i] - a_[1 - i]), e['w'] / 2 + e['sw']
            raise SystemExit('Werk-Mauer: Straße %s bei %s=%s nicht gefunden' % (name, koord, wert))
        ab = Mz.get('abstand', .07); ny = Mz['nord_y']; tb = Mz.get('tor_b', 4.0); txm = Wk['tor'][0]
        def _w(y_): c_, h_ = _mitte(Mz['west'], 'y', y_); return c_ + h_ + ab
        def _o(y_): c_, h_ = _mitte(Mz['ost'], 'y', y_); return c_ - h_ - ab
        def _s(x_): c_, h_ = _mitte(Mz['sued'], 'x', x_); return c_ - h_ - ab
        if Mz.get('west_x'):        # Kartenrunde 3 (13.11., 15:16): Grundstück halb so groß, Seiten gerade; links und rechts davon Parks
            _w = lambda y_: Mz['west_x']; _o = lambda y_: Mz['ost_x']
        f0, f1 = Mz['bereich']; ys_ = _s(f0 + 2); xw = _w(ys_); ys_ = _s(xw); xw = _w(ys_); ye_ = _s(f1 - 2); xe = _o(ye_); ye_ = _s(xe); xe = _o(ye_)
        def _reihe(fn, a_, b_, quer, n_=24): return [((fn(a_ + (b_ - a_) * i / n_), a_ + (b_ - a_) * i / n_) if quer else (a_ + (b_ - a_) * i / n_, fn(a_ + (b_ - a_) * i / n_))) for i in range(n_ + 1)]
        west_ = _reihe(_w, ny, ys_, True); sued1 = _reihe(_s, xw, txm - tb / 2, False); sued2 = _reihe(_s, txm + tb / 2, xe, False); ost_ = _reihe(_o, ye_, ny, True)
        zug1 = sued1[::-1] + west_[::-1][1:] + [ost_[-1]] + ost_[::-1][1:] + sued2[::-1][1:]      # vom linken Torpfeiler im Uhrzeigersinn bis zum rechten
        zug1 = [[round(q[0], 2), round(q[1], 2)] for q in zug1]
        mauer = dict(p=zug1, h_m=Mz.get('h_m', 2.6), dicke_m=Mz.get('dicke_m', .4), bewachsen=True,
                     tor=dict(x=txm, y=round(_s(txm), 2), breite_m=round(tb * 3, 1), pfeiler=[zug1[0], zug1[-1]]), laenge_m=round(sum(hyp(b_[0] - a_[0], b_[1] - a_[1]) for a_, b_ in zip(zug1, zug1[1:])) * 3))
        mauern = [m for m in mauern if all(q[1] > ny + 1 for q in m['p'])]          # Mauerreste, die über die neue Nordmauer reichen, entfallen
        if Mz.get('west_x'):
            mauern = [m for m in mauern if not any((min(q[0] for q in m['p']) - 1 < xs_ < max(q[0] for q in m['p']) + 1) for xs_ in (Mz['west_x'], Mz['ost_x']))]   # Reste, die die Seitenmauer berühren, entfallen
            for pn, a_, b_ in Mz.get('parks', []):       # Parks: Wiese wie bisher, frei von Häusern, als Ort mit Namen
                platz([(a_, ny), (b_, ny), (b_, _s(b_) - .1), (a_, _s(a_) - .1)], T['GRASS'], pn)
        print('Werk: Mauer geschlossen, %d m, Tor %.0f m bei x=%s' % (mauer['laenge_m'], tb * 3, txm))
    WERK = dict(n=Wk['n'], kesselhaus=hh is not None, schornstein=(dict(x=x - k['b'] / 2 + 5 + 1.2, y=y - k['t'] / 2 - 1.2, h_m=k['schornstein']) if k.get('teile') else dict(x=x - k['b'] / 2 - 1.2, y=y - 1, h_m=k['schornstein'])), tor=list(Wk['tor']),
                **({'turm': teile[-1]['turm']} if k.get('teile') else {}), zufahrt=[list(q) for q in zufahrt], stellplatz=dict(f=[list(q) for q in stell], plaetze=2, erweiterbar=True, fuer='eigene und geklaute Autos'), garten=[list(q) for q in garten], beete=[list(q) for q in beete], grill=[x - 2, gy + 4], hund=[x + 4, gy + 5], mauern=mauern, **({'mauer': mauer} if mauer else {}))
    print('Werk: Kesselhaus', 'steht' if hh else 'FEHLT', '· Werkstatt', 'steht' if ws else 'fehlt', '· Mauerreste:', len(mauern))


# ---- Hafenrand (Entscheidung 12.11., 0:48): lockere Hallen, Lagerplätze, Brachen, dazu die Anlagen der Hafenleute
HAFEN = None
def hafenrand():
    global HAFEN
    Hf = C['hafen']; fi = next(i for i, f in enumerate(FL) if f['n'] == Hf['flaeche']); rw = random.Random(83)
    ufer = lambda x: next((yy for yy in range(H // 2, H) if wasser[yy, int(x)]), None)
    frei = lambda P: _belegt(P) == 0 and all(drin(q[0], q[1], 3) and fid[int(q[1]), int(q[0])] == fi for q in P)
    anl = []
    for a in Hf['anlagen']:
        ok = None
        for dx in (0, 6, -6, 12, -12, 18, -18, 26, -26, 36, -36):
            x = a['x'] + dx; u = ufer(x)
            if u is None: continue
            for ab in ((a.get('ab', 7), a.get('ab', 7) + 3, a.get('ab', 7) + 6) if a.get('wasser') else (18, 24, 30, 36, 14, 42)):
                y = u - ab - a['t'] / 2
                if a.get('rund'): P = kreis((x, y), a['b'] / 2, 14)
                else: P = recht(x, y, a['b'], a['t'])
                if frei(recht(x, y, a['b'] + 3, a['t'] + 3)):
                    ok = haus(P, a['h'], a.get('d', 'flach'), 0, rund=bool(a.get('rund')), art=a['art'], frei=True, name=a['n'], crew=Hf['crew'], fest=True)
                if ok: break
            if ok: break
        anl.append(dict(n=a['n'], art=a['art'], steht=ok is not None))
    ys, xs = np.nonzero((fid == fi) & (dwasser > 6)); nh = nl = 0
    for _ in range(6000):
        if nh >= Hf['hallen']: break
        i = rw.randrange(len(xs)); b, tf = rw.uniform(14, 26), rw.uniform(8, 13); x, y = xs[i] + .5, ys[i] + .5
        if frei(recht(x, y, b + 5, tf + 4)) and haus(recht(x, y, b, tf), rw.choice((1, 2, 2)), rw.choice(('flach', 'karo', 'grau', 'braun')), 0, art='halle', frei=True): nh += 1
    lager = []
    for _ in range(6000):
        if nl >= Hf['lager']: break
        i = rw.randrange(len(xs)); b, tf = rw.uniform(12, 20), rw.uniform(8, 12); x, y = xs[i] + .5, ys[i] + .5; P = recht(x, y, b, tf)
        if frei(recht(x, y, b + 3, tf + 3)): platz(P, T['HOF'], 'Lagerplatz', sperr=True); lager.append(P); nl += 1
    HAFEN = dict(crew=Hf['crew'], anlagen=anl, hallen=nh, lagerplaetze=[[list(q) for q in P] for P in lager])
    print('Hafenrand: Anlagen %d von %d · Hallen %d · Lagerplätze %d' % (sum(a['steht'] for a in anl), len(anl), nh, nl), [a['n'] for a in anl if not a['steht']])


PLST = collections.Counter()
for r, fi in sorted(regfl.items()):
    f = FL[fi]
    if f['bau'] == 'platte': platte(r, f)
    elif f['bau'] == 'hallen': hallen(r, f)
    elif f['bau'] == 'werk': werk(r, f)
    elif f['bau'] == 'park':
        ys, xs = np.nonzero(reg == r)
        if len(xs) > 1500: platz([(xs.min() + 3, ys.min() + 3), (xs.max() - 3, ys.min() + 3), (xs.max() - 3, ys.max() - 3), (xs.min() + 3, ys.max() - 3)], T['GRASS'], f['n'], sperr=False)
if C.get('hafen'): hafenrand()
orte_stufe2b(2)
# Schuppen und Buden im Blockinneren (Altbau-Höfe) und auf dem Feld
INNEN = dict(altbau=(160, (4, 7), (3.5, 6), (1, 3), ['flach', 'braun', 'grau'], 'schuppen'), mitte=(60, (4, 8), (4, 6), (1, 3), ['flach', 'grau'], 'schuppen'),
             einfach=(120, (4, 7), (3.5, 6), (1, 2), ['flach', 'braun'], 'schuppen'), feld=(26, (3, 6), (3, 5), (1, 1), ['flach', 'braun'], 'bude'))
for fi, f in enumerate(FL):
    if f['bau'] not in INNEN: continue
    n, bb, tt, hh, dd, art = INNEN[f['bau']]; ys, xs = np.where((fid == fi) & (dwasser > 7))
    if not len(xs): continue
    for z in range(n):
        k = rng.randrange(len(xs)); a = rng.choice((0, math.pi / 2)) + rng.uniform(-.05, .05); b, tf = rng.uniform(*bb), rng.uniform(*tt)
        if _belegt(recht(xs[k] + .5, ys[k] + .5, b + 2.4, tf + 2.4, a)) == 0:
            haus(recht(xs[k] + .5, ys[k] + .5, b, tf, a), rng.randint(*hh), rng.choice(dd), a, art=art, frei=True)
print('Platte:', dict(PLST), 'Kai:', dict(KAIST), 'Belegt-Gründe:', dict(GR))
print('Häuser:', len(HAUS), collections.Counter(h['art'] for h in HAUS).most_common())


# ================================================================ Felder
def felder():
    global t, ht, st, pm, special, idmap
    t = np.full((H, W), T['GRASS'], int); ht = np.zeros((H, W), int); st = np.zeros((H, W), int); pm = np.zeros((H, W), int); special = np.zeros((H, W), int); idmap = np.full((H, W), -1, int)
    for fi, f in enumerate(FL): t[fidn == fi] = T[BAU.get(f['bau'], {}).get('innen', 'GRASS')]
    t[gruen] = T['GRASS']
    rs = np.random.RandomState(7); rau = ndimage.gaussian_filter(rs.rand(H, W), 5)
    for fi, f in enumerate(FL):
        if f['bau'] == 'feld': t[(fid == fi) & (rau > .5)] = T['GRASS']
        if f.get('brache'): t[(fid == fi) & (rau > f['brache'])] = T['GRASS']
    t[(dwasser < 5.5) & (dwasser > 0) & (t != T['HOF'])] = T['GRASS']
    t[grund > 0] = grund[grund > 0]
    t[unterbahn & ~wasser] = np.where(np.isin(t[unterbahn & ~wasser], (T['GRASS'], T['SAND'])), T['HOF'], t[unterbahn & ~wasser])
    t[wasser] = T['WATER']; t[walk] = T['WALK']; t[road] = T['ROAD']
    t[road & wasser] = T['BRIDGE']; t[walk & wasser] = T['BRIDGE']
    for (ax, br, lg) in C.get('anleger', []):                 # Anleger quer zum Ufer (A10)
        ys_ = np.nonzero(wasser[:, ax])[0]; ys_ = ys_[ys_ > H // 2]
        if len(ys_): y0 = ys_.min(); t[y0 - 5:y0 + lg, ax - br // 2:ax - br // 2 + br] = np.where(wasser[y0 - 5:y0 + lg, ax - br // 2:ax - br // 2 + br], T['BRIDGE'], t[y0 - 5:y0 + lg, ax - br // 2:ax - br // 2 + br])
    for wg in WEGE:
        m = np.zeros((H * SS, W * SS), np.uint8); mal(m, wg, 1.3); f_ = feld(m) & np.isin(t, (T['GRASS'], T['SAND'])) & (fid >= 0); t[f_] = T['WALK']; special[f_] = 3
    for k, h in enumerate(HAUS):
        m = np.zeros((H * SS, W * SS), np.uint8); poly(m, h['p']); f_ = feld(m) & ~road & ~walk & ~wasser
        t[f_] = T['BUILD']; ht[f_] = h['h']; st[f_] = DACH_ST[h['d']]; pm[f_] = 1; idmap[f_] = k
        h['c'] = (sum(p[0] for p in h['p']) / len(h['p']), sum(p[1] for p in h['p']) / len(h['p']))


# Höfe ohne Zugang öffnen: ist eine Fläche ganz von Häusern umschlossen, fällt das kleinste Haus weg, das sie vom Rest trennt
FEST = ('damm', 'bunker', 'bahnhof', 'kaufhalle', 'schule', 'kesselhaus', 'kran', 'tank', 'kontor', 'fischhalle', 'werft', 'bootsschuppen', 'zollschuppen', 'rathaus', 'tankstelle', 'tankdach', 'wache', 'klinik', 'club', 'supermarkt', 'autohaus', 'fitness')
GEH = (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE'])
for runde in range(10):
    felder()
    lab_, n_ = ndimage.label(np.isin(t, GEH)); gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; main_ = gr_.argmax()
    regs = [i for i in range(1, n_ + 1) if i != main_ and gr_[i] >= 4 and not gruen[lab_ == i].all()]
    if not regs: break
    hauptfl = ndimage.binary_dilation(lab_ == main_, iterations=2); weg = set()
    for i in regs:
        R = ndimage.binary_dilation(lab_ == i, iterations=2); kand = [k for k in set(idmap[R].tolist()) if k >= 0 and HAUS[k]['art'] not in FEST]
        if not kand: continue
        gut = [k for k in kand if (hauptfl & (idmap == k)).any()]; weg.add(min(gut or kand, key=lambda k: (idmap == k).sum()))
    if not weg: break
    print('  Hof-Öffnung Runde', runde, ':', len(regs), 'Höfe,', len(weg), 'Häuser entfernt (Durchfahrt/Baulücke)')
    HAUS = [h for k, h in enumerate(HAUS) if k not in weg]
felder()
lab_, n_ = ndimage.label(np.isin(t, GEH)); gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; dil_ = ndimage.binary_dilation(lab_ == gr_.argmax())
weg = {k for k, sl in enumerate(ndimage.find_objects(idmap + 1)) if sl is not None and k < len(HAUS) and HAUS[k]['art'] not in FEST and not (dil_[sl] & (idmap[sl] == k)).any()}
if weg: print('  Häuser ohne Zugang entfernt:', len(weg)); HAUS = [h for k, h in enumerate(HAUS) if k not in weg]; felder()
erreichbar = lab_ == gr_.argmax() if not weg else None
if erreichbar is None:
    lab_, n_ = ndimage.label(np.isin(t, GEH)); gr_ = np.bincount(lab_.ravel()); gr_[0] = 0; erreichbar = lab_ == gr_.argmax()
print('Häuser nach Hof-Öffnung:', len(HAUS))

# ================================================================ 7 GEBÄUDEDATEN (K11, K12, K15, Bauauftrag)
WOHN = ('mitte', 'kern', 'altbau', 'einfach', 'besetzt', 'platte', 'platte_hoch', 'hinterhaus')
BAUZEIT = dict(mitte='Altbau um 1900', kern='Altbau vor 1900', altbau='Altbau um 1900', einfach='Nachkriegsbau 50er', besetzt='Altbau, verfallen', platte='Platte 70er',
               platte_hoch='Hochhaus 70er', hinterhaus='Hinterhaus', speicher='Speicher', halle='Halle', damm='Bahndamm', bunker='Hochbunker 40er', schuppen='Schuppen', bude='Bude', kesselhaus='Kesselhaus um 1900, Backstein', imbiss='Stand', kran='Hafenkran', tank='Tank', kontor='Kontor', fischhalle='Fischhalle', werft='Werft', bootsschuppen='Bootsschuppen', zollschuppen='Zollschuppen')
SCHICHT = {v['n']: v['schicht'] for v in VT}
sl = ndimage.find_objects(idmap + 1)
nachbar = [(1, 0), (-1, 0), (0, 1), (0, -1)]


def eingang(k, h):
    """Eingang: bei Zeilenhäusern die Mitte der Vorderkante, sonst das nächste erreichbare Feld an der Wand (K12)."""
    s = sl[k] if k < len(sl) else None
    if s is None: return None
    y0, y1, x0, x1 = max(1, s[0].start - 1), min(H - 1, s[0].stop + 1), max(1, s[1].start - 1), min(W - 1, s[1].stop + 1)
    m = idmap[y0:y1, x0:x1] == k; rand_ = ndimage.binary_dilation(m) & ~m & erreichbar[y0:y1, x0:x1] & np.isin(t[y0:y1, x0:x1], (T['WALK'], T['HOF'], T['GRASS'], T['SAND']))
    ys, xs = np.nonzero(rand_)
    if not len(xs): return None
    if h.get('zeile'): zx, zy = (h['p'][0][0] + h['p'][1][0]) / 2, (h['p'][0][1] + h['p'][1][1]) / 2
    else: zx, zy = h.get('tuer') or h['c']
    i = int(np.argmin((xs + x0 + .5 - zx) ** 2 + (ys + y0 + .5 - zy) ** 2 + (0 if h.get('zeile') else -((xs + x0 - h['c'][0]) ** 2 + (ys + y0 - h['c'][1]) ** 2) * 0)))
    ex, ey = int(xs[i] + x0), int(ys[i] + y0); ax = ay = 0
    for a, b in nachbar:
        if idmap[ey + b, ex + a] == k: ax, ay = -a, -b; break
    return dict(x=ex, y=ey, ax=ax, ay=ay)


for k, h in enumerate(HAUS):
    cx, cy = h['c']; fi = int(fidn[int(min(H - 1, max(0, cy))), int(min(W - 1, max(0, cx)))]); f = FL[fi] if fi >= 0 else None
    h['nr'] = k + 1; h['viertel'] = f['viertel'] if f else ''; h['ecke'] = f['n'] if f else ''
    h['m2'] = round(h['fl'] * FM * FM); h['wohnungen'] = int(max(1, round(h['m2'] * h['h'] * .7 / 75))) if h['art'] in WOHN else 0
    h['eingang'] = eingang(k, h); h['bewohner'] = 0
# Bewohner (benannte Personen) auf die Wohnhäuser verteilen: große Häuser zuerst, höchstens 6 je Haus
IST = {}
for v in VT:
    hs = sorted([h for h in HAUS if h['viertel'] == v['n'] and h['wohnungen'] and h['eingang']], key=lambda h: -h['wohnungen']); rest = v['benannte']; runde = 0
    for h in hs: h['kap'] = 6 * max(1, round(math.sqrt(h['fl']) / 5)) if h['art'] in ('platte', 'platte_hoch') else 6
    while rest > 0 and hs and runde < 40:
        for h in hs:
            if rest <= 0: break
            if h['bewohner'] < min(h['kap'], h['wohnungen']): h['bewohner'] += 1; rest -= 1
        runde += 1
    IST[v['n']] = dict(soll=v['benannte'], platz=sum(min(h['kap'], h['wohnungen']) for h in hs), verteilt=v['benannte'] - rest, wohnhaeuser=len(hs), wohnungen=sum(h['wohnungen'] for h in hs))

# ---- Läden, Telefone, Haltestellen (für das Spiel: obj) – Suchhilfen wie im alten Generator, Ziel ist jetzt der Eingang des Hauses
belegt = set(); obj = []
nb = lambda x, y, typ: any(t[y + b, x + a] == typ for a, b in nachbar)


def amwand(x, y):
    if t[y, x] not in (T['WALK'], T['HOF']) or nb(x, y, T['ROAD']): return False
    return any(t[y + b, x + a] == T['BUILD'] and t[y - b, x - a] in (T['WALK'], T['HOF']) for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)))


amrand = lambda x, y: t[y, x] == T['WALK'] and nb(x, y, T['ROAD'])
aufplatz = lambda x, y: all(t[y + b, x + a] in (T['WALK'], T['HOF']) for a in (-1, 0, 1) for b in (-1, 0, 1))
vorhaus = lambda x, y: not nb(x, y, T['ROAD']) and nb(x, y, T['BUILD'])


def such(px, py, test, r=16, arten=(T['WALK'], T['HOF'])):
    x0, y0 = int(px), int(py); bst = None; bd_ = 1e9
    for y in range(max(4, y0 - r), min(H - 4, y0 + r)):
        for x in range(max(4, x0 - r), min(W - 4, x0 + r)):
            if t[y, x] not in arten or not erreichbar[y, x] or not test(x, y): continue
            if any((x + a, y + b) in belegt for a in range(-2, 3) for b in range(-2, 3)): continue
            d = hyp(x - x0, y - y0)
            if d < bd_: bd_ = d; bst = (x, y)
    if bst: belegt.add(bst)
    return bst


def laden_obj(s, px, py, **kw):
    G3 = (T['WALK'], T['HOF'], T['GRASS'], T['SAND']); p = None
    for tst, rr, ar in ((amwand, 6, (T['WALK'], T['HOF'])), (vorhaus, 8, G3), (amwand, 20, (T['WALK'], T['HOF'])), (aufplatz, 24, (T['WALK'], T['HOF']))):
        p = such(px, py, tst, rr, ar)
        if p: break
    if not p: return None
    ax = ay = 0
    for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)):
        if t[p[1] + b, p[0] + a] == T['BUILD']: ax, ay = -a, -b; break
    o = dict(k='shop', x=p[0], y=p[1], s=s, ax=ax, ay=ay, **kw); obj.append(o); return o


KEIN_LADEN = ('damm', 'kita', 'schuppen', 'hinterhaus', 'bunker', 'bahnhof', 'schule', 'kaufhalle', 'kesselhaus', 'kran', 'tank', 'kontor', 'fischhalle', 'werft', 'bootsschuppen', 'zollschuppen', 'imbiss', 'rathaus', 'tankstelle', 'tankdach', 'wache', 'klinik', 'club', 'supermarkt', 'autohaus', 'fitness')
FEHLT = []; benutzt = []
for nr, o in enumerate(C['orte']):
    kand = [h for h in HAUS if h['eingang'] and 'laden' not in h and h['art'] not in KEIN_LADEN
            and ((o.get('linie') and h.get('linie') == o['linie']) or (o.get('fl') and o['fl'] in (h['ecke'], h['viertel'])))]
    if o.get('fl') in ('Feld',): kand = [h for h in kand if h['art'] in ('besetzt', 'bude')]
    rng.shuffle(kand); gesetzt = 0
    if o.get('bei'):                                         # Karteneditor: Laden an einem Punkt → nächstes passendes Haus, ohne Mindestabstand
        kb = sorted((h for h in HAUS if h['eingang'] and 'laden' not in h and h['art'] not in KEIN_LADEN), key=lambda h: hyp(h['c'][0] - o['bei'][0], h['c'][1] - o['bei'][1]))[:o['n']]
        for h in kb: h['laden'] = dict(s=o['s'], kette=bool(o.get('kette')), marke=o.get('marke', '')); benutzt.append(h['c']); gesetzt += 1
        kand = []
    for mind in (22, 12, 5):
        for h in kand:
            if gesetzt >= o['n']: break
            if 'laden' in h or any(hyp(h['c'][0] - q[0], h['c'][1] - q[1]) < mind for q in benutzt): continue
            h['laden'] = dict(s=o['s'], kette=bool(o.get('kette')), marke=o.get('marke', '')); benutzt.append(h['c']); gesetzt += 1
            if o.get('spiel'):
                ob = laden_obj(o['spiel'], h['eingang']['x'] + .5, h['eingang']['y'] + .5, n=len(obj))
                if ob: h['laden']['spiel'] = o['spiel']; h['laden']['obj'] = len(obj) - 1
                else: FEHLT.append('kein Feld vor der Tür für ' + o['s'])
    if gesetzt < o['n']: FEHLT.append('%s: %d von %d (%s)' % (o['s'], gesetzt, o['n'], o.get('linie') or o.get('fl')))
# Bäckerei-Kette (Monopol): Die Filialen aus Stufe 2b ziehen ins nächste Wohnhaus an der Straße. Currywurst-Stände sind Einzelläden.
FILIALEN = 0
for e in ORTE2:
    if e['art'] != 'baeckerei': continue
    kand = sorted((hyp(h['c'][0] - e['x'], h['c'][1] - e['y']), i) for i, h in enumerate(HAUS) if h['eingang'] and 'laden' not in h and h['art'] in WOHN and h['art'] != 'hinterhaus')
    if kand and kand[0][0] < 70:
        h = HAUS[kand[0][1]]; h['laden'] = dict(s='baecker', kette=True, marke=C.get('baecker_marke', 'Bäckerei-Kette')); e.update(gesetzt=True, haus=h['nr'], x=round(h['c'][0], 1), y=round(h['c'][1], 1)); FILIALEN += 1
if ORTE2: print('Bäckerei-Filialen in Häusern: %d von %d' % (FILIALEN, sum(1 for e in ORTE2 if e['art'] == 'baeckerei')))
for h in HAUS:
    if h['art'] == 'imbiss' and h['eingang']: h['laden'] = dict(s='currywurst', kette=False, marke='')
# feste Bauten sind selbst Orte
for h in HAUS:
    if h.get('fest') and h['art'] in ('kaufhalle',): h['laden'] = dict(s='kaufhalle', kette=True, marke=C.get('kaufhalle_marke', 'Fetto'))
    if h.get('sonder') and h['eingang']:                       # Sonderbauten (12.11., 4:33): eigenes Gebäude, eigener Innenraum
        sd = h['sonder']; h['laden'] = dict(s=sd['s'], kette=sd['kette'], marke=sd['marke'], eigenbau=True)
        if sd.get('spiel'):
            ob = laden_obj(sd['spiel'], h['eingang']['x'] + .5, h['eingang']['y'] + .5, n=len(obj))
            if ob: h['laden']['spiel'] = sd['spiel']; h['laden']['obj'] = len(obj) - 1
            else: FEHLT.append('kein Feld vor der Tür für ' + sd['s'])
    elif h.get('sonder'): FEHLT.append('Sonderbau ohne Eingang: ' + h['sonder']['s'])
# Jeder Laden und Ort bekommt eigene Form, eigenes Design und einen eigenen Innenraum mit Innenarchitektur (Entscheidung 12.11., 4:33). Ob Filialen einer Kette
# haben ein gemeinsames Grundbild, jede Filiale mit leichten Unterschieden (Entscheidung 12.11., 4:50: „Leichte Unterschiede wären toll").
for h in HAUS:
    if h.get('laden') and HOEHE2 is not None: h['laden']['design'] = dict(form='eigen', aussen='eigen', innen='eigen', **(dict(kette='gemeinsames Grundbild der Marke, jede Filiale mit leichten Unterschieden') if h['laden'].get('kette') else {}))
# kaufbar (K15): Einzelläden zuerst, dann Wohnhäuser; Nebenräume für Labor und Growhaus
DIENST = ('klinik', 'wache', 'amt', 'bank', 'jugendtreff', 'kaufhalle')
for v in VT:
    ziel = C['kaufbar'].get(v['n'], 0); hs = [h for h in HAUS if h['viertel'] == v['n'] and h['eingang'] and h['art'] not in ('damm', 'kita', 'schuppen', 'bunker', 'bahnhof', 'schule', 'kaufhalle') and not h.get('crew') and not h.get('name', '').startswith('Kesselhaus ')]
    erst = [h for h in hs if 'laden' in h and not h['laden']['kette'] and h['laden']['s'] not in DIENST]; rest = [h for h in hs if 'laden' not in h]; rng.shuffle(rest)
    for h in (erst + rest)[:ziel]:
        neben = []
        if h['art'] in ('mitte', 'kern', 'altbau', 'einfach', 'besetzt'): neben.append('keller')
        if h.get('hinterhaus'): neben.append('hinterhaus')
        if h['d'] in ('rot', 'braun', 'grau') and h['h'] >= 4: neben.append('dachboden')
        if h['art'] in ('platte', 'platte_hoch'): neben.append('leere wohnung')
        if h['art'] in ('halle', 'speicher'): neben.append('lager')
        if h['art'] == 'kesselhaus' and h.get('name') == 'Kesselhaus': neben += ['halle mit dampfmaschine', 'lagerplatz', 'empore', 'wohnung oben', 'garten', 'werkstatt', 'stellplatz für 2 autos (erweiterbar)']
        typ = 'kesselhaus' if h['art'] == 'kesselhaus' else 'laden' if 'laden' in h else 'wohnung' if h['art'] in ('platte', 'platte_hoch') else 'lager' if h['art'] in ('halle', 'speicher') else 'bude' if h['art'] == 'bude' else 'mietshaus'
        h['kaufbar'] = dict(typ=typ, neben=neben, labor='keller' in neben or 'hinterhaus' in neben or 'lager' in neben, grow='dachboden' in neben or 'leere wohnung' in neben)
# Telefone an Hauswänden, verteilt
zeilen = [h for h in HAUS if h.get('zeile') and h['eingang'] and 'laden' not in h]; rng.shuffle(zeilen); tel = []
for h in zeilen:
    if len(tel) >= C.get('telefone', 12): break
    if any(hyp(h['c'][0] - q[0], h['c'][1] - q[1]) < 60 for q in tel): continue
    p = such(h['eingang']['x'], h['eingang']['y'], amwand, 8)
    if p: obj.append(dict(k='phone', x=p[0], y=p[1], g=len(tel) % 3, lvl=len(tel) // 5)); tel.append(h['c'])

# Späte Läden (Kartenrunde 4, 13.11.2026): erst nach Kaufbar und Telefonen, ohne Zufall – so verschiebt sich sonst nichts in der Karte.
#   statt=<Marke>: der Laden mit dieser Marke bekommt Art, Marke und Kette neu (das Haus bleibt) · sonst: nächstes freies Haus mit Eingang beim Punkt bei=(x, y)
for o in C.get('laeden_spaet', []):
    if o.get('statt'):
        tr = [h for h in HAUS if h.get('laden') and h['laden'].get('marke') == o['statt']]
        if len(tr) != 1: FEHLT.append('später Laden: %d Treffer für „%s“' % (len(tr), o['statt'])); continue
        h = tr[0]; h['laden'].update(s=o['s'], marke=o.get('marke', ''), kette=bool(o.get('kette')))
    else:
        kb = sorted((h for h in HAUS if h['eingang'] and 'laden' not in h and h['art'] not in KEIN_LADEN), key=lambda h: hyp(h['c'][0] - o['bei'][0], h['c'][1] - o['bei'][1]))
        if not kb: FEHLT.append('später Laden ohne Haus: ' + o['s']); continue
        h = kb[0]; h['laden'] = dict(s=o['s'], kette=bool(o.get('kette')), marke=o.get('marke', ''))
        if HOEHE2 is not None: h['laden']['design'] = dict(form='eigen', aussen='eigen', innen='eigen', **(dict(kette='gemeinsames Grundbild der Marke, jede Filiale mit leichten Unterschieden') if h['laden'].get('kette') else {}))
        if h.get('kaufbar'):                                  # Ketten sind nicht kaufbar (marken.md 1)
            if h['laden']['kette']: del h['kaufbar']
            else: h['kaufbar']['typ'] = 'laden'

# Namen der Einzelläden (Kartenrunde 4, 13.11.2026): je Art eine Namensliste; Einträge {n, viertel} gehen zuerst an einen Laden in diesem Viertel,
# die übrigen der Reihe nach (Häuser von Nord nach Süd, West nach Ost). Ohne Zufall, nur Läden ohne Marke.
for s_, namen in C.get('ladennamen', {}).items():
    hs = sorted((h for h in HAUS if h.get('laden') and h['laden']['s'] == s_ and not h['laden'].get('marke')), key=lambda h: (round(h['c'][1], 1), round(h['c'][0], 1)))
    frei = list(namen)
    for h in hs:
        n = next((x for x in frei if isinstance(x, dict) and x.get('viertel') == h['viertel']), None)
        if n: h['laden']['marke'] = n['n']; frei.remove(n)
    for h in hs:
        if h['laden'].get('marke'): continue
        n = next((x for x in frei if not isinstance(x, dict)), None) or next(iter(frei), None)
        if n is None: FEHLT.append('Name fehlt für ' + s_); break
        h['laden']['marke'] = n['n'] if isinstance(n, dict) else n; frei.remove(n)

# ================================================================ 8 WEGE FÜR LEUTE: Übergänge (S13), Haltestellen (S14)
UEB = []
for k, inf in NINFO.items():
    if inf.get('arme', 0) < 3: continue
    wmax = max(E[ei]['w'] for ei in arme[k])
    for ei in arme[k]:
        e = E[ei]; L = Linie(e['p'] if e['a'] == k else e['p'][::-1]); dist = wmax / 2 + 2.4
        if L.len < dist * 2 + 2: continue
        (x, y), (tx, ty) = L.bei(dist); UEB.append(dict(kn=k, kante=ei, x=round(x, 2), y=round(y, 2), a=round(math.atan2(ty, tx), 3), b=e['w'], ampel=inf['regel'] == 'ampel'))
HALT = []
for name in C.get('buslinien', []):
    es = [ei for ei, e in enumerate(E) if e['n'] == name and laenge(e['p']) >= 34]
    for z, ei in enumerate(es):
        if z % 2: continue
        e = E[ei]
        for rueck in (0, 1):
            L = Linie(e['p'][::-1] if rueck else e['p']); (x, y), (tx, ty) = L.bei(min(L.len - 6, 13))        # hinter dem Knoten (S14)
            p = such(x - ty * (e['w'] / 2 + 1), y + tx * (e['w'] / 2 + 1), amrand, 6)
            if p: obj.append(dict(k='bus', x=p[0], y=p[1])); HALT.append(dict(x=p[0], y=p[1], linie=name, kante=ei))
for b in BAHNHOF:                                                          # an jeder Hochbahn-Station eine Haltestelle (Umsteigen)
    x, y = b['x'] + b['tx'] * b['tu'], b['y'] + b['ty'] * b['tu']
    if any(hyp(o['x'] - x, o['y'] - y) < 26 for o in obj if o['k'] == 'bus'): continue
    p = such(x, y, amrand, 30)
    if p: obj.append(dict(k='bus', x=p[0], y=p[1])); HALT.append(dict(x=p[0], y=p[1], linie='Hochbahn ' + b['n'], kante=-1))
# S13: Jede Haltestelle hat einen Übergang in der Nähe. Liegt keiner an einer Kreuzung, bekommt die Straße dort einen eigenen (Zebrastreifen, auf Hauptstraßen mit Mittelinsel).
for hs in HALT:
    if any(hyp(u['x'] - hs['x'], u['y'] - hs['y']) <= 14 for u in UEB): continue
    best = None
    for ei, e in enumerate(E):
        d_, s_, P_ = Linie(e['p']).naechst((hs['x'], hs['y']))
        if best is None or d_ < best[0]: best = (d_, ei, s_, P_)
    if best and best[0] < 20:
        e = E[best[1]]; L = Linie(e['p']); s_ = min(max(best[2] + 5, 6), L.len - 6); (x, y), (tx, ty) = L.bei(s_)
        UEB.append(dict(kn=-1, kante=best[1], x=round(x, 2), y=round(y, 2), a=round(math.atan2(ty, tx), 3), b=e['w'], ampel=False, frei=True, insel=e['kl'] in ('haupt', 'schnell')))
sx_, sy_ = C['start']; sp = such(sx_, sy_, aufplatz, 20) or such(sx_, sy_, amwand, 30) or such(sx_, sy_, amrand, 30)
print('Objekte:', dict(collections.Counter(o['k'] for o in obj)), 'Start', sp, '· fehlt:', FEHLT)


# ================================================================ Fahrspuren im alten Format (für Taxi, Bus, Verfolger, bis sie aufs neue Netz umziehen)
def lanes():
    deg = collections.Counter(); breit = {}
    for e in E:
        for k in (e['a'], e['b']): deg[k] += 1; breit[k] = max(breit.get(k, 0), e['w'])
    nodes = []; used = {}; ends = {}
    for ei, e in enumerate(E):
        for di in (0, 1):
            p = e['p'] if di == 0 else e['p'][::-1]; n0, n1 = (e['a'], e['b']) if di == 0 else (e['b'], e['a'])
            tr0 = breit[n0] / 2 + 1.0 if deg[n0] > 1 else 1.2; tr1 = breit[n1] / 2 + 1.0 if deg[n1] > 1 else 1.2
            D = dicht(p); L = len(D) - 1
            sm = [(x - ty * e['w'] / 4, y + tx * e['w'] / 4, math.atan2(ty, tx)) for k, (x, y, tx, ty) in enumerate(D) if tr0 <= k <= L - tr1]
            if not sm and D: x, y, tx, ty = D[len(D) // 2]; sm = [(x - ty * e['w'] / 4, y + tx * e['w'] / 4, math.atan2(ty, tx))]
            ids = []
            for (x, y, ang) in sm:
                if not (0.5 <= x < W - .5 and 0.5 <= y < H - .5): continue
                d = int(round(ang / (math.pi / 2))) % 4; dd = [1, 2, 3, 0][d]; key = (int(y) * W + int(x)) * 4 + dd
                if key in used: continue
                used[key] = len(nodes); nodes.append(dict(x=int(x), y=int(y), d=dd, a=round(ang, 3), px=round(x, 2), py=round(y, 2), nx=[])); ids.append(len(nodes) - 1)
            for a, b in zip(ids, ids[1:]): nodes[a]['nx'].append(b)
            if ids: ends[(ei, di)] = (ids[0], ids[-1], n0, n1)
    for (ei, di), (i0, i1, n0, n1) in ends.items():
        outs = [v for (ej, dj), v in ends.items() if v[2] == n1 and not (ej == ei and dj != di)]
        if not outs and (ei, 1 - di) in ends: outs = [ends[(ei, 1 - di)]]
        for v in outs: nodes[i1]['nx'].append(v[0])
    return nodes


nodes = lanes()
print('Spurknoten:', len(nodes), 'ohne Fortsetzung:', sum(1 for n in nodes if not n['nx']))


# ================================================================ 9 AUSGABE
def rle(a):
    f = a.flatten().tolist(); out = []; i = 0
    while i < len(f):
        j = i
        while j < len(f) and f[j] == f[i]: j += 1
        out += [f[i], j - i]; i = j
    return out


r2 = lambda P: [[round(float(x), 2), round(float(y), 2)] for (x, y) in P]
G = 16
gz = [[int(np.bincount(vid[r:r + G, c:c + G][vid[r:r + G, c:c + G] >= 0].flatten(), minlength=len(VT)).argmax()) if (vid[r:r + G, c:c + G] >= 0).any() else -1 for c in range(0, W, G)] for r in range(0, H, G)]
VART = dict(Platte='platte', Mitte='mitte', Ostkreuz='einfach', Kanalviertel='altbau', Feld='kaputt', Hafen='hafen')


def ebene(e):
    pr = [(q[0], q[1]) for q in dicht(e['p'], 1.0) if drin(q[0], q[1])]
    if any(wasser[int(y), int(x)] for x, y in pr): return 'bruecke'
    if any(damm[int(y), int(x)] for x, y in pr): return 'unterfuehrung'
    return ''


def kernnah(e):
    for (x, y, tx, ty) in dicht(e['p'], 4):
        for sgn in (1, -1):
            px, py = x - ty * 9 * sgn, y + tx * 9 * sgn
            if drin(px, py) and fidn[int(py), int(px)] >= 0 and FL[fidn[int(py), int(px)]]['bau'] == 'kern': return True
    return False


def _freistelle(x, y, w, h, name):
    """nächste Stelle (höchstens 20 Felder entfernt), an der das ganze Rechteck frei ist: kein Haus, kein Gehweg, kein Pfad, kein Platz, kein Schutzgrün, eben (höchstens 1 m)"""
    best = None
    for dy in range(-20, 21):
        for dx in range(-20, 21):
            X, Y = x + dx, y + dy
            if not (drin(X, Y, 3) and drin(X + w, Y + h, 3)): continue
            d = math.hypot(dx, dy)
            if best is not None and d >= best[0]: continue
            if _belegt([(X, Y), (X + w, Y), (X + w, Y + h), (X, Y + h)]): continue
            if HOEHE2 is not None and float(np.ptp(HOEHE2[Y:Y + h + 1, X:X + w + 1])) > 1.0: continue
            if road[Y:Y + h, X:X + w].any() or wasser[Y:Y + h, X:X + w].any(): continue
            best = (d, X, Y)
    if best is None: print('  Grundstück', name, ': keine freie Stelle im Umkreis – bleibt am Vorschlag'); return x, y
    if best[0] > 0: print('  Grundstück %s um %.0f Felder verschoben (frei von Gehweg, Pfad, Schutzgrün)' % (name, best[0]))
    return best[1], best[2]


def grundstuecke_weitere():
    """Weitere Grundstücke für das Bausystem (Entscheidung 12.11., 3:52: alle fünf Vorschläge; G1 gibt es mit der Story, diese hier kauft man).
    Lage fest in der Beschreibung (C['grundstuecke']). Läuft nach allen Häusern und Plätzen und ändert nichts an der Karte: es wird nur geprüft, dass die Stelle frei und eben ist."""
    for gd in C.get('grundstuecke', []):
        x, y, w, h = gd['f']; x, y = _freistelle(x, y, w, h, gd['id']); quer = w >= h; a, b = (w, h) if quer else (h, w)                 # a = lange, b = kurze Seite
        def R(u0, v0, u1, v1):                                                                  # Rechteck im Rahmen des Grundstücks (u entlang der langen Seite)
            P = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
            return [[round(x + (u if quer else v), 1), round(y + (v if quer else u), 1)] for u, v in P]
        st = R(.5, .5, a * .42, b * .48)
        BP = [dict(id='B1', n='neben dem Stellplatz', f=R(a * .42 + .6, .5, a - .5, b * .48), erlaubt=['stellplatz', 'carport', 'garage', 'schuppen']),
              dict(id='B2', n='hinten', f=R(.5, b * .48 + .6, a - .5, b - .5), erlaubt=gd.get('erlaubt', ['garage', 'schuppen', 'lager', 'werkstatt']))]
        for bp in BP:
            xs_ = [q[0] for q in bp['f']]; ys_ = [q[1] for q in bp['f']]
            bp['eben_m'] = round(float(np.ptp(HOEHE2[int(min(ys_)):int(max(ys_)) + 1, int(min(xs_)):int(max(xs_)) + 1])), 2) if HOEHE2 is not None else 0.0
            bp['frei'] = _belegt(bp['f']) == 0
        ganz = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
        GRUNDST.append(dict(id=gd['id'], n=gd['n'], erwerb='kaufen (Preis offen)', lage=gd.get('lage', ''), f=ganz, stellplaetze=2, stellplatz=dict(f=st, plaetze=2, erweiterbar=True, frei=_belegt(st) == 0), bauplaetze=BP))
    if C.get('grundstuecke'): print('Grundstücke:', len(GRUNDST), '· Bauplätze frei:', sum(1 for g_ in GRUNDST for b_ in g_['bauplaetze'] if b_.get('frei')), '· nicht frei:', [g_['id'] + b_['id'] for g_ in GRUNDST for b_ in g_['bauplaetze'] if 'belegt' not in b_ and not b_.get('frei')])


grundstuecke_weitere()

def einbahnen():
    """Einbahnstraßen (Straßenbau S11, S19; Entscheidung 12.11., 2:23 und 3:52): ganze Straßenzüge im alten Kern und im Altbau-Raster, benachbarte Züge in Gegenrichtung
    (paarweise), nur Wohnstraßen und Gassen, nie Bus, Brücke oder Sackgasse. Nach jedem Zug wird geprüft: jeder Knoten bleibt von jedem aus erreichbar, und der Umweg
    zurück zum Anfang des Zuges bleibt klein. Hört auf, wenn der Zielanteil (nach Länge) erreicht ist."""
    cfg = C.get('einbahn')
    if not cfg: return 0
    import heapq
    def seite(e):
        c = collections.Counter()
        for (x, y, tx, ty) in dicht(e['p'], 4):
            for sgn in (1, -1):
                px, py = x - ty * 9 * sgn, y + tx * 9 * sgn
                if drin(px, py) and fidn[int(py), int(px)] >= 0: c[FL[fidn[int(py), int(px)]]['bau']] += 1
        return c.most_common(1)[0][0] if c else ''
    L = [laenge(e['p']) for e in E]; tot = sum(L); grad = collections.Counter()
    for e in E: grad[e['a']] += 1; grad[e['b']] += 1
    kand = {i for i, e in enumerate(E) if e['kl'] in ('wohn', 'gasse') and e['n'] not in C.get('buslinien', []) and not ebene(e) and seite(e) in cfg.get('bau', ('kern', 'altbau', 'einfach'))
            and grad[e['a']] > 1 and grad[e['b']] > 1}
    def richt(i, k):                                             # Richtung der Kante i vom Knoten k weg
        pp = E[i]['p'] if E[i]['a'] == k else E[i]['p'][::-1]; q0, q1 = pp[0], pp[min(len(pp) - 1, 3)]; d = math.hypot(q1[0] - q0[0], q1[1] - q0[1]) or 1
        return ((q1[0] - q0[0]) / d, (q1[1] - q0[1]) / d)
    an = collections.defaultdict(list)
    for i in kand: an[E[i]['a']].append(i); an[E[i]['b']].append(i)
    weiter = {}                                                  # (Kante, Knoten) → Kante geradeaus weiter
    for k, ii in an.items():
        for i in ii:
            di = richt(i, k); best = None
            for j in ii:
                if j == i: continue
                dj = richt(j, k); c_ = -(di[0] * dj[0] + di[1] * dj[1])
                if c_ > .9 and (best is None or c_ > best[0]): best = (c_, j)
            if best: weiter[(i, k)] = best[1]
    zuege = []; gesehen = set()
    for i in sorted(kand):
        if i in gesehen: continue
        zug = [(i, E[i]['a'], E[i]['b'])]; gesehen.add(i)
        for vor in (True, False):
            ki, kn = (i, E[i]['b']) if vor else (i, E[i]['a'])
            while True:
                j = weiter.get((ki, kn))
                if j is None or j in gesehen or weiter.get((j, kn)) != ki: break
                nn = E[j]['b'] if E[j]['a'] == kn else E[j]['a']; gesehen.add(j)
                if vor: zug.append((j, kn, nn))
                else: zug.insert(0, (j, nn, kn))
                ki, kn = j, nn
        zuege.append(zug)
    def info(zug):
        x0, y0 = NODES[zug[0][1]][:2]; x1, y1 = NODES[zug[-1][2]][:2]; quer = abs(x1 - x0) >= abs(y1 - y0)
        return dict(zug=zug, quer=quer, lage=(y0 + y1) / 2 if quer else (x0 + x1) / 2, kern=any(kernnah(E[i]) for i, _, _ in zug), len=sum(L[i] for i, _, _ in zug),
                    vor=(x1 > x0) if quer else (y1 > y0))
    Z_ = [info(z) for z in zuege if sum(L[i] for i, _, _ in z) >= cfg.get('min', 18)]
    Z_.sort(key=lambda z: (not z['kern'], z['quer'], round(z['lage'])))
    ein = {}                                                     # Kante → (von, zu)
    def nachbarn(k):
        for i in INZ[k]:
            e = E[i]
            if i in ein:
                if ein[i][0] == k: yield ein[i][1], L[i]
            else: yield (e['b'] if e['a'] == k else e['a']), L[i]
    INZ = collections.defaultdict(list)
    for i, e in enumerate(E): INZ[e['a']].append(i); INZ[e['b']].append(i)
    def weg(a, b, grenze):
        D = {a: 0}; H_ = [(0, a)]
        while H_:
            d, k = heapq.heappop(H_)
            if k == b: return d
            if d > D.get(k, 1e9) or d > grenze: continue
            for n, l_ in nachbarn(k):
                if d + l_ < D.get(n, 1e9): D[n] = d + l_; heapq.heappush(H_, (d + l_, n))
        return None
    def stark():                                                 # jeder Knoten von jedem erreichbar (hin und zurück vom ersten Knoten)
        start = next(iter(INZ)); vor = {start}; st = [start]
        while st:
            k = st.pop()
            for n, _ in nachbarn(k):
                if n not in vor: vor.add(n); st.append(n)
        if len(vor) < len(INZ): return False
        rueck = collections.defaultdict(list)
        for k in INZ:
            for n, _ in nachbarn(k): rueck[n].append(k)
        zur = {start}; st = [start]
        while st:
            k = st.pop()
            for n in rueck[k]:
                if n not in zur: zur.add(n); st.append(n)
        return len(zur) == len(INZ)
    def gleichsinnig(zug):                                       # zwei Einbahn-Abschnitte in einer Flucht zeigen nie gegeneinander oder auseinander
        for k in {zug[0][1], zug[-1][2]} | {a_ for _, a_, _ in zug} | {b_ for _, _, b_ in zug}:
            ee = [i for i in INZ[k] if i in ein]
            for x_ in range(len(ee)):
                for y_ in range(x_ + 1, len(ee)):
                    i, j = ee[x_], ee[y_]; di, dj = richt(i, k), richt(j, k)
                    if -(di[0] * dj[0] + di[1] * dj[1]) > .8 and (ein[i][0] == k) == (ein[j][0] == k): return False
        return True
    summe = 0; letzte = {}                                       # je Ausrichtung: Richtung des zuletzt gesetzten Zuges (für den Wechsel)
    for z in Z_:
        if summe / tot >= cfg.get('ziel', .18): break
        wunsch = not letzte.get(z['quer'], False)                # Gegenrichtung zum Nachbarzug
        for vor in (wunsch, not wunsch):
            gleich = vor == z['vor']
            for i, a, b in z['zug']: ein[i] = (a, b) if gleich else (b, a)
            a0, b0 = (z['zug'][0][1], z['zug'][-1][2]) if gleich else (z['zug'][-1][2], z['zug'][0][1])
            um = weg(b0, a0, z['len'] + cfg.get('umweg', 130))
            if um is not None and gleichsinnig(z['zug']) and stark(): letzte[z['quer']] = vor; summe += z['len']; break
            for i, _, _ in z['zug']: del ein[i]
    for (x_, y_, was) in cfg.get('fest', []):                   # Karteneditor: einzelne Kante an, aus oder drehen (nächste Kante zum Punkt)
        i = min(range(len(E)), key=lambda j: min(hyp(q[0] - x_, q[1] - y_) for q in E[j]['p'])); e = E[i]; alt = ein.get(i)
        if was == 'aus': ein.pop(i, None)
        elif was == 'drehen': ein[i] = (alt[1], alt[0]) if alt else (e['b'], e['a'])
        else: ein[i] = alt or (e['a'], e['b'])
        if not stark():
            print('  Einbahn von Hand bei (%d,%d) „%s" verworfen: sonst wäre nicht mehr alles erreichbar' % (x_, y_, was))
            if alt: ein[i] = alt
            else: ein.pop(i, None)
    for i, (a, b) in ein.items():
        e = E[i]; e['einbahn'] = True
        if e['a'] != a: e['a'], e['b'] = e['b'], e['a']; e['p'] = e['p'][::-1]
    print('Einbahn: %d Kanten in %d Zügen · %.0f %% der Netzlänge' % (len(ein), sum(1 for z in Z_ if z['zug'][0][0] in ein), summe / tot * 100))
    return len(ein)


einbahnen()
NETZ = dict(
    klassen={k: dict(fahrbahn=v['w'], gehweg=v['sw'], spuren=v['spuren'], tempo=v['tempo'], parken=v['parken']) for k, v in KL.items()},
    knoten=[dict(id=k, x=round(q[0], 2), y=round(q[1], 2), **{a: b for a, b in NINFO.get(k, {}).items()}) for k, q in enumerate(NODES) if k in arme],
    # je Kante alles, was Verkehr und spätere Ausbauten brauchen (Straßenbau 1): Mehrspurigkeit, Einbahn, Parken, Rad, Bus, Ebene
    kanten=[dict(id=i, a=e['a'], b=e['b'], kl=e['kl'], n=e['n'], laenge=round(laenge(e['p']), 1), spuren=KL[e['kl']]['spuren'], einbahn=bool(e.get('einbahn')), parken=KL[e['kl']]['parken'],
                 kern=kernnah(e), rad=e['kl'] in ('haupt', 'sammel'), bus=e['n'] in C.get('buslinien', []), tempo=KL[e['kl']]['tempo'], ebene=ebene(e)) for i, e in enumerate(E)],
    uebergaenge=UEB, haltestellen=HALT, **(dict(regeln_gelten=True) if C.get('teilen') else {}))
# Höhe (N1): je Kante ein Höhenprofil an Wegknoten alle 4 Felder. Über Wasser und durch den Bahndamm läuft die Fahrbahn gerade durch (Brücke, Unterführung).
GELAENDE = None
if HOEHE2 is not None:
    import pickle
    from scipy.spatial import cKDTree
    GRAD = {}                                                   # Gradienten der Hauptstraßen aus Stufe 1: Damm, Brücke, Einschnitt
    if os.path.exists(OUT + '/strassenhoehe.pkl'):
        for l_ in pickle.load(open(OUT + '/strassenhoehe.pkl', 'rb')): GRAD[l_['n']] = (cKDTree(np.array(l_['P'])), np.array(l_['z']), np.array(l_['bauwerk']))
    def _gz(q):                                                 # Höhe der Fahrbahn an einer Stelle: Hauptstraße, wenn eine dort liegt, sonst Gelände
        best = None
        for tr, zz, _ in GRAD.values():
            d_, j_ = tr.query(q[:2])
            if d_ < 3 and (best is None or d_ < best[0]): best = (d_, float(zz[j_]))
        return best[1] if best else float(HOEHE2[min(H - 1, max(0, int(q[1]))), min(W - 1, max(0, int(q[0])))])
    for kd, e in zip(NETZ['kanten'], E):
        pts = [q for q in dicht(e['p'], 4.0)]; xs_ = np.clip([int(q[0]) for q in pts], 0, W - 1); ys_ = np.clip([int(q[1]) for q in pts], 0, H - 1)
        if e['n'] in GRAD:
            tr, zz, bw = GRAD[e['n']]; d_, j_ = tr.query(np.array([q[:2] for q in pts])); z_ = zz[j_].astype(float); kd['bauwerk'] = bool(bw[j_].any())
        else:
            z_ = HOEHE2[ys_, xs_].astype(float); frei_ = ~(wasser[ys_, xs_] | damm[ys_, xs_]); frei_[0] = frei_[-1] = True; ii = np.arange(len(z_))
            z_ = np.interp(ii, ii[frei_], z_[frei_]); z_[0] = _gz(pts[0]); z_[-1] = _gz(pts[-1])       # an der Einmündung gilt die Höhe der Hauptstraße
            if len(z_) > 4: z_[1:-1] = (z_[:-2] + 2 * z_[1:-1] + z_[2:]) / 4                   # Kuppen und Wannen ausrunden
        kd['z'] = [round(float(v), 2) for v in z_]; kd['z_schritt'] = 4
        kd['steigung_max'] = round(float(np.abs(np.diff(z_)).max() / (4 * FM) * 100), 1) if len(z_) > 1 else 0.0
    # S21 und S22 (vor dem Sperren, 12.11., 3:52): Längsschnitte gemeinsam ausgleichen. Alle Arme eines Knotens enden auf derselben Höhe; an Kreuzungen und Einmündungen
    # sind die ersten 12 m jedes Arms höchstens 3,7 % steil; der Steigungswechsel je Wegknoten ist höchstens 5,5 Punkte. Verfahren: Die Bedingungen werden reihum
    # durch kleines Verschieben der beteiligten Punkte erfüllt, bis alles passt (Hauptstraßen und Bauwerke bewegen sich dabei am wenigsten).
    def _ausgleichen():
        KA_ = NETZ['kanten']; grad_ = collections.Counter()
        for k in KA_: grad_[k['a']] += 1; grad_[k['b']] += 1
        zk = {kn['id']: _gz((kn['x'], kn['y'])) for kn in NETZ['knoten']}; z0k = dict(zk)
        Z = [np.array(k['z'], float) for k in KA_]; Z0 = [z.copy() for z in Z]; S_ = 4 * FM
        gew = [.25 if (k.get('bauwerk') or k['kl'] in ('haupt', 'schnell')) else 1.0 for k in KA_]            # wie leicht sich die Punkte einer Kante bewegen
        gk = collections.defaultdict(lambda: 1.0)
        for k, g_ in zip(KA_, gew): gk[k['a']] = min(gk[k['a']], g_); gk[k['b']] = min(gk[k['b']], g_)
        MAXG = dict(schnell=6, haupt=8, sammel=12, wohn=22, gasse=22); E4 = 3.7 / 100 * S_; KR = 5.5 / 100 * S_
        def paar(za, wa, zb, wb, grenze):                          # |zb - za| ≤ grenze; gibt die neuen Werte zurück
            d = zb - za
            if abs(d) <= grenze or wa + wb == 0: return za, zb
            u = (abs(d) - grenze) * (1 if d > 0 else -1); return za + u * wa / (wa + wb), zb - u * wb / (wa + wb)
        for runde in range(600):
            for i, k in enumerate(KA_):
                z = Z[i]; w = gew[i]; n = len(z)
                if n < 2: continue
                z[0] = zk[k['a']]; z[-1] = zk[k['b']]
                wp = [gk[k['a']]] + [w] * (n - 2) + [gk[k['b']]]
                gmax_ = MAXG[k['kl']] / 100 * S_
                for j in range(n - 1):                             # Steigung je Schritt
                    kreuz = (j == 0 and grad_[k['a']] >= 3) or (j == n - 2 and grad_[k['b']] >= 3)
                    z[j], z[j + 1] = paar(z[j], wp[j], z[j + 1], wp[j + 1], E4 if kreuz else gmax_)
                for j in range(1, n - 1):                          # Steigungswechsel: z[j-1] - 2 z[j] + z[j+1]
                    c_ = z[j - 1] - 2 * z[j] + z[j + 1]
                    if abs(c_) > KR:
                        u = (abs(c_) - KR) * (1 if c_ > 0 else -1); ws = wp[j - 1] + 4 * wp[j] + wp[j + 1]
                        if ws > 0: z[j - 1] -= u * wp[j - 1] / ws; z[j] += 2 * u * wp[j] / ws; z[j + 1] -= u * wp[j + 1] / ws
                zk[k['a']] = z[0]; zk[k['b']] = z[-1]
        ab = 0.0
        for k, z, z0 in zip(KA_, Z, Z0):
            z[0] = zk[k['a']]; z[-1] = zk[k['b']]; ab = max(ab, float(np.abs(z - z0).max()))
            k['z'] = [round(float(v), 2) for v in z]; k['steigung_max'] = round(float(np.abs(np.diff(z)).max() / S_ * 100), 1) if len(z) > 1 else 0.0
        print('Längsschnitte ausgeglichen (S21, S22): größte Änderung der Fahrbahnhöhe %.2f m · Knoten höchstens %.2f m' % (ab, max(abs(zk[i] - z0k[i]) for i in zk)))
        return zk
    ZK = _ausgleichen()
    for kn in NETZ['knoten']: kn['z'] = round(float(ZK[kn['id']]), 2)
    GELAENDE = dict(raster=4, einheit='dm', w=W // 4, h=H // 4, z=[int(round(v * 10)) for v in HOEHE2[2::4, 2::4].ravel()])
# Blockrand (A23): Anteil der Straßenfronten in Blockrand-Flächen, an denen ein Haus steht (gemessen 2 Felder hinter der Gehwegkante)
BLOCKRAND = None
if HOEHE2 is not None:
    mg = bb = 0
    for e in E:
        if e['kl'] == 'schnell': continue
        for (x, y, tx, ty) in dicht(e['p'], 1.0)[6:-6]:                        # Kreuzungsbereiche zählen nicht
            for sg in (1, -1):
                o = e['w'] / 2 + e['sw'] + 2.2; px, py = x - ty * sg * o, y + tx * sg * o
                if not drin(px, py, 2) or fid[int(py), int(px)] < 0 or FL[fid[int(py), int(px)]]['bau'] not in ('mitte', 'kern', 'altbau', 'einfach'): continue
                if road[int(py), int(px)] or walk[int(py), int(px)] or wasser[int(py), int(px)]: continue
                mg += 1; bb += 1 if idmap[int(py), int(px)] >= 0 else 0
    BLOCKRAND = dict(moeglich=mg, bebaut=bb, anteil=round(bb / max(1, mg), 3)); print('Blockrand bebaut: %.0f %% von %d Feldern Front' % (BLOCKRAND['anteil'] * 100, mg))
quad = lambda h: len(h['p']) == 4
GEB = []
for h in HAUS:
    fr = hyp(h['p'][1][0] - h['p'][0][0], h['p'][1][1] - h['p'][0][1]) if quad(h) else math.sqrt(h['fl']); tf = hyp(h['p'][2][0] - h['p'][1][0], h['p'][2][1] - h['p'][1][1]) if quad(h) else math.sqrt(h['fl'])
    sch = SCHICHT.get(h['viertel'], 'einfach')
    zust = 'verfallen' if h['art'] in ('besetzt', 'bude') else rng.choice(('abgewohnt', 'abgewohnt', 'verfallen', 'gepflegt') if sch == 'arm' else ('gepflegt', 'abgewohnt', 'abgewohnt'))
    GEB.append(dict(nr=h['nr'], art=h['art'], name=h.get('name', ''), viertel=h['viertel'], ecke=h['ecke'], schicht=sch, bauzeit=BAUZEIT.get(h['art'], ''), zustand=zust,
                    front_m=round(fr * FM, 1), tiefe_m=round(tf * FM, 1), stock=h['h'], hoehe_m=round(h['h'] * 3.2, 1), dach=h['d'], linie=h.get('linie', ''), kante=h.get('kante', -1),
                    eingang=h['eingang'], wohnungen=h['wohnungen'], bewohner=h['bewohner'], laden=h.get('laden'), kaufbar=h.get('kaufbar'),
                    **(dict(z_m=h.get('z'), hang_m=h.get('hang'), crew=h.get('crew', '')) if HOEHE2 is not None else {}), hinterhaus=bool(h.get('hinterhaus')), fassungen=['tag', 'nacht'] + (['offen', 'zu'] if h.get('laden') else [])))
# ---- Kacheln (Voraussetzung für mehrere, größere Stadtteile; Studie R14, Gesamtplan Phase 1) ----
# Die Karte wird in Kacheln geteilt. Jede Kachel kennt ihre Knoten, Kanten, Häuser und Objekte und ihre Last.
# Geladen wird später nur die Umgebung; weitere Stadtteile docken an den Anschlüssen am Rand an.
KG = C.get('kachel', 64)
def _kid(x, y): return '%d_%d' % (min(max(int(x // KG), 0), (W - 1) // KG), min(max(int(y // KG), 0), (H - 1) // KG))
KACH = {}
def _k(x, y):
    return KACH.setdefault(_kid(x, y), dict(knoten=[], kanten=[], haus=[], obj=[], spurfelder=0.0, bewohner=0, laeden=0))
for kn in NETZ['knoten']: _k(kn['x'], kn['y'])['knoten'].append(kn['id'])
for i, e in enumerate(E):
    spz = KL[e['kl']]['spuren'] * 2; seen = set(); pts = dicht(e['p'], 1.0)
    for q in pts:
        if not (0 <= q[0] < W and 0 <= q[1] < H): continue
        kk = _k(q[0], q[1]); kk['spurfelder'] += spz
        if id(kk) not in seen: seen.add(id(kk)); kk['kanten'].append(i)
for i, h in enumerate(HAUS):
    cx = sum(q[0] for q in h['p']) / len(h['p']); cy = sum(q[1] for q in h['p']) / len(h['p']); kk = _k(cx, cy)
    kk['haus'].append(i); kk['bewohner'] += h.get('bewohner', 0); kk['laeden'] += 1 if h.get('laden') else 0
for i, o in enumerate(obj): _k(o['x'], o['y'])['obj'].append(i)
for kk in KACH.values(): kk['spurfelder'] = round(kk['spurfelder'], 1)
# Anschlüsse: Straßen, die am Kartenrand enden (dort dockt später der nächste Stadtteil an), dazu Anleger und Bahn
ANSCHL = []
for i, e in enumerate(E):
    for q in (e['p'][0], e['p'][-1]):
        seite = 'W' if q[0] <= 2 else 'O' if q[0] >= W - 2 else 'N' if q[1] <= 2 else 'S' if q[1] >= H - 2 else None
        if seite: ANSCHL.append(dict(art='strasse', seite=seite, x=round(q[0], 1), y=round(q[1], 1), kl=e['kl'], n=e['n'], kante=i))
for a in C.get('anleger', []):
    ANSCHL.append(dict(art='faehre', seite='ufer', x=a[0], n='Anleger'))
for q in (BAHN[0], BAHN[-1]):
    seite = 'W' if q[0] <= 2 else 'O' if q[0] >= W - 2 else 'N' if q[1] <= 2 else 'S' if q[1] >= H - 2 else None
    if seite: ANSCHL.append(dict(art='bahn', seite=seite, x=round(q[0], 1), y=round(q[1], 1), n='Hochbahn'))
WELT = dict(stadtteil=C['name'], ursprung=C.get('ursprung', [0, 0]), kachel=KG, nx=(W - 1) // KG + 1, ny=(H - 1) // KG + 1, anschluesse=ANSCHL)
print('Kacheln: %d belegt von %d · Anschlüsse am Rand: %s' % (len(KACH), WELT['nx'] * WELT['ny'], ' '.join('%s×%d' % (a, sum(1 for x in ANSCHL if x['art'] == a)) for a in ('strasse', 'faehre', 'bahn'))))
park = next((o['p'] for o in ORTE if o['n'] == 'Volkspark'), [])
data = dict(
    w=W, h=H, name=C['name'], massstab=FM, gen='stadtgen', t=rle(t), ht=rle(ht), st=rle(st), sp=rle(special), stree=[], spawn=list(sp or C['start']), obj=obj, own=[],
    lanes=[[n['x'], n['y'], n['d'], n['a'], n['px'], n['py'], n['nx']] for n in nodes], rail=None, pm=rle(pm),
    haus=[dict(k='%d_%d' % (h['c'][0] * 4, h['c'][1] * 4), p=r2(h['p']), h=h['h'], d=h['d'], a=round(h['a'], 3), w=[0] * len(h['p']), r=1 if h['rund'] else 0, art=h['art'], nr=h['nr'], **({'z': h['z']} if 'z' in h else {}), **({'form': h['form']} if 'form' in h else {}), **({'neig': h['neig']} if 'neig' in h else {}), **({'n': h['name']} if h.get('name', '').startswith('Kesselhaus') else {})) for h in HAUS],
    vec=dict(edges=[dict(p=r2(e['p']), w=e['w'], sw=e['sw'], art=e['art'], kl=e['kl'], n=e['n']) for e in E], canal=[], cw=0, ufer=[], uferplatz=[], markt=r2(MARKT), bolz=[],
             feld=r2(BOLZ[0]) if BOLZ else [], park=park, wege=[r2(w) for w in WEGE[:6]], hand=[]),
    wasser=[dict(n=w_['n'], f=r2(w_['F']), w=0, fliesst=w_.get('fliesst', 0)) if 'F' in w_ else dict(n=w_['n'], p=r2(w_['P']), w=w_['w'], fliesst=w_.get('fliesst', 0)) for w_ in C['wasser']],
    bahn=dict(p=r2(BAHN), w=BAHN_W, h=C['bahn']['h'], nach=C['bahn'].get('nach', {}), bhf=[dict(n=b['n'], x=round(b['x'], 2), y=round(b['y'], 2), tx=round(b['tx'], 3), ty=round(b['ty'], 3), tu=b['tu']) for b in BAHNHOF]),
    viertel=dict(list=[dict(k=v['k'], n=v['n'], art=VART.get(v['n'], 'einfach'), schicht=v['schicht'], benannte=v['benannte']) for v in VT], xs=list(range(0, W + 1, G)), ys=list(range(0, H + 1, G)), c=gz),
    orte=ORTE, **(dict(orte2=ORTE2, gelaende=GELAENDE, werk=WERK, hafen=HAFEN, blockrand=BLOCKRAND, grundstuecke=GRUNDST, sonderbauten=SONDER) if HOEHE2 is not None else {}), netz=NETZ, gebaeude=GEB, ecken=[dict(n=f['n'], viertel=f['viertel'], bau=f['bau']) for f in FL], parkplaetze=[r2(p) for p in PARKPL], welt=WELT, kacheln=KACH)
if HOEHE2 is not None:                                           # Ebenen der Grundstücke (Bauzettel B, B1, 14.11.2026): Höfe auf Ebenen im Abstand von 3 m; Straßen bleiben, wie sie sind
    import karte_ebenen
    data['ebenen'] = karte_ebenen.rechne(np.asarray(t).reshape(H, W), HOEHE2, FM); print('Ebenen der Grundstücke:', json.dumps(data['ebenen']['zahlen'], ensure_ascii=False))
json.dump(data, open(ZIEL, 'w'), separators=(',', ':'), ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o))
# Bauauftrag: alle Gebäude, die ein eigenes Bild brauchen (Läden, feste Bauten, kaufbare) – Vorgaben für die Bildgenerierung
BA = [g for g in GEB if g['laden'] or g['kaufbar'] or g['name']]
json.dump(dict(stadt=C['name'], massstab_m_je_feld=FM, stil='Buntstift, Look A', eintraege=BA), open(OUT + '/bauauftrag.json', 'w'), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o))
print('geschrieben:', ZIEL, os.path.getsize(ZIEL) // 1024, 'KB ·', len(BA), 'Bauaufträge')

# ---- Übersichtsbild
S = 3
COL = {0: (255, 255, 255), 1: (59, 59, 61), 2: (185, 184, 177), 3: (128, 160, 96), 4: (120, 160, 190), 5: (138, 106, 82), 8: (203, 190, 160), 9: (120, 112, 100), 14: (222, 206, 160)}
img = np.zeros((H, W, 3), np.uint8)
for k, c in COL.items(): img[t == k] = c
im = Image.fromarray(img).resize((W * S, H * S), Image.NEAREST); g = ImageDraw.Draw(im)
FARBE_ART = dict(kesselhaus=(150, 60, 44), kran=(230, 190, 40), tank=(200, 200, 205), kontor=(60, 90, 130), imbiss=(240, 120, 40))
DC = dict(rot=(176, 78, 58), braun=(120, 84, 62), grau=(110, 116, 126), gelb=(196, 160, 90), flach=(150, 146, 140), karo=(170, 170, 176))
for h in HAUS:
    c = (84, 74, 62) if h['art'] == 'damm' else (60, 60, 66) if h['art'] == 'bunker' else DC[h['d']]; k = .7 + min(h['h'], 8) * .05
    c = FARBE_ART.get(h['art'], c)
    if h.get('laden') and h['art'] != 'imbiss': c = (232, 90, 200) if not h['laden']['kette'] else (250, 170, 60)
    g.polygon([(x * S, y * S) for x, y in h['p']], fill=tuple(min(255, int(v * k)) for v in c), outline=(30, 26, 24) if h['art'] != 'damm' else None)
    if h.get('kaufbar'): g.rectangle([h['c'][0] * S - 3, h['c'][1] * S - 3, h['c'][0] * S + 3, h['c'][1] * S + 3], fill=(60, 220, 90), outline=(0, 0, 0))
g.line([(x * S, y * S) for x, y in BAHN], fill=(170, 40, 30), width=int(BAHN_W * S * .5))
for b in BAHNHOF: g.ellipse([b['x'] * S - 9, b['y'] * S - 9, b['x'] * S + 9, b['y'] * S + 9], outline=(255, 220, 60), width=3)
for u in UEB: g.rectangle([u['x'] * S - 2, u['y'] * S - 2, u['x'] * S + 2, u['y'] * S + 2], fill=(255, 255, 255))
sym = dict(shop=(255, 59, 208), phone=(0, 224, 255), bus=(255, 255, 255))
for o in obj: g.ellipse([o['x'] * S - 3, o['y'] * S - 3, o['x'] * S + S + 3, o['y'] * S + S + 3], fill=sym[o['k']], outline=(0, 0, 0))
if WERK:
    for m in WERK['mauern']: g.line([(x * S, y * S) for x, y in m['p']], fill=(96, 84, 70), width=3)
    for gs in GRUNDST:
        g.polygon([(x * S, y * S) for x, y in gs['f']], outline=(250, 240, 120))
        for bp in gs['bauplaetze']: g.polygon([(x * S, y * S) for x, y in bp['f']], outline=(250, 250, 250) if 'belegt' not in bp else (150, 150, 150))
    sx, sy = WERK['schornstein']['x'] * S, WERK['schornstein']['y'] * S; g.ellipse([sx - 5, sy - 5, sx + 5, sy + 5], fill=(120, 50, 40), outline=(0, 0, 0))
if HAFEN:
    for P in HAFEN['lagerplaetze']: g.polygon([(x * S, y * S) for x, y in P], outline=(120, 110, 90))
im.save(OUT + '/grundriss.png')
