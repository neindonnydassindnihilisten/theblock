# THE BLOCK – Kartenrunde Stufe 1 als Datenschicht (Auftrag 2026-12-10-2136-kartenrunde-s1, Okay Dudel 10.12., 22:14–22:31 MEZ).
# Bauzettel: Doc „THE BLOCK – Bauzettel Karte (Stufe 1, Kartenrunde)“, Kopie docs/plan/bauzettel-kartenrunde-s1.md.
# Der Generator läuft nicht neu (Frage 1: „Datenschicht mit Platzhaltern“). Dieses Werkzeug liest die heutige Stadt und schreibt:
#   art/karte3/kartenrunde-s1.json            Bauten, Orte, Linien, Regeln (geprüft von tools/karte3/pruef_kartenrunde.py)
#   art/karte3/kartenrunde-s1/haeuser.json    Kopie der Häuser: Häuser auf den Grundstücken der neuen Bauten entfernt, Platzhalter-Kästen dazu,
#                                             Läden Bahnhofsviertel, Arbeitsplätze, Zustand, Fachwerk getauscht, Sprungpunkte (kr_orte)
#   art/karte3/kartenrunde-s1/wirtschaft.json Kopie der Läden: Läden entfernter Häuser raus, neue Läden im Bahnhofsviertel dazu
# Vorbilder: SB-Regeln wie im Bauzettel (ganzes Grundstück oder ganzer Blockteil, nie ein Bau quer über Grenzen).
"""Aufruf: python3 tools/karte3/kartenrunde_s1.py"""
import json, os, math, hashlib, collections, copy
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely.ops import unary_union, nearest_points
from shapely.prepared import prep
from shapely.strtree import STRtree
from shapely import affinity

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
H = json.load(open('art/karte3/stadt-haeuser/haeuser.json')); W = json.load(open('art/karte3/wirtschaft.json'))
D = json.load(open('art/karte3/geo/stand-l2.json')); K = json.load(open('art/karte3/l3/karte.json')); L = json.load(open('art/karte3/lage.json'))
Z = np.load('art/karte3/l3/hoehe.npy'); M = 3.0
GW = json.load(open('art/karte3/gehwege.json'))
zz = lambda t: int(hashlib.md5(str(t).encode()).hexdigest()[:8], 16) / 2 ** 32           # fester Zufall (gleiche Karte = gleiches Ergebnis)
hz = lambda x, y: float(Z[min(767, max(0, int(y / M))), min(767, max(0, int(x / M)))])
ring = lambda P: [[round(x, 2), round(y, 2)] for x, y in list(P.exterior.coords)[:-1]]
mp = lambda p: MultiPolygon([Polygon(r[0], r[1:]) for r in p]).buffer(0)
mitte = lambda k: (sum(q[0] for q in k['p']) / len(k['p']), sum(q[1] for q in k['p']) / len(k['p']))

# ---------- Grundlagen: Grundstücke (mit Ersatz im Bahnhofsviertel), Straßen, Wasser, Körper ----------
ERS = collections.defaultdict(list)
for g in H['ersatz_grund']: ERS[g['block']].append(g)
PL = {}
for g in D['grundstuecke']:
    if g['block'] in ERS: continue
    PL[g['id']] = dict(P=mp(g['p']), block=g['block'], art=g['art'], nutzung=g['nutzung'])
for b, gs in ERS.items():
    for g in gs: PL[g['id']] = dict(P=mp(g['p']), block=g['block'], art=g['art'], nutzung=g['nutzung'])
BLV = {b['id']: b['viertel'] for b in D['bloecke']}
SR = MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]).buffer(0); SRp = prep(SR)
WA = unary_union([Polygon(w['p']).buffer(0) for w in L['wasser']]).buffer(0); WAp = prep(WA)
STR = [dict(n=s['n'], kl=s.get('kl'), w=s.get('w', 0) or 0, sw=s.get('sw', 0) or 0, Ls=LineString(s['p'])) for s in K['strassen'] if len(s['p']) > 1]
FB = unary_union([s['Ls'].buffer(s['w'] / 2, cap_style=2) for s in STR if s['w'] > 0]).buffer(0); FBp = prep(FB)
HAUPT = [s for s in STR if s['kl'] in ('haupt', 'sammel')]
KO = H['koerper']
HAUS_GRUND = collections.defaultdict(set)
for k in KO: HAUS_GRUND[k['grund']].add(k['haus'])
KPOLY = [Polygon(k['p']).buffer(0) for k in KO]; KBAUM = STRtree(KPOLY)
KAR = [Polygon(b['p']).buffer(0) for b in K['koerper']]; KARB = STRtree(KAR)          # Körper der Karte selbst (Damm, Brücken, Kai …)
GWP = np.array(GW['punkte']); from scipy.spatial import cKDTree; GWB = cKDTree(GWP)
markt = [Polygon(p['p']) for p in K['plaetze'] if p['n'] == 'Markt'][0]

def frei_von(P, ohne=(), puffer=1.5, karte=True):
    """True, wenn P weder Straße noch Wasser noch einen Körper berührt (puffer m Abstand)."""
    Q = P.buffer(puffer)
    if SR.intersection(P.buffer(0.5)).area > 0.5 or WAp.intersects(Q): return False
    if any(KPOLY[i].intersects(Q) for i in KBAUM.query(Q) if KO[i]['haus'] not in ohne): return False
    if karte and any(KAR[i].intersects(Q) for i in KARB.query(Q) if K['koerper'][i].get('k', 1)): return False
    return True

def rechteck(cx, cy, w, d, wkl):
    return affinity.rotate(box(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2), wkl, origin=(cx, cy), use_radians=True)

def strassen_winkel(x, y, haupt=False):
    s = min(HAUPT if haupt else STR, key=lambda s: s['Ls'].distance(Point(x, y))); t = s['Ls'].project(Point(x, y))
    a, b = s['Ls'].interpolate(max(0, t - 3)), s['Ls'].interpolate(min(s['Ls'].length, t + 3)); return math.atan2(b.y - a.y, b.x - a.x), s

def einpassen(U, w, d, wkl, vorn=None, min_s=0.6):
    """Größtes Rechteck w×d (bis min_s verkleinert) im Vieleck U; bei vorn: so nah an diesem Punkt wie möglich (Front zur Straße)."""
    Ui = U.buffer(-0.5); Up = prep(Ui); x0, y0, x1, y1 = Ui.bounds
    pts = [Point(x, y) for x in np.arange(x0, x1, 1.5) for y in np.arange(y0, y1, 1.5)]
    pts = [p for p in pts if Up.contains(p)]
    ziel = vorn or Ui.centroid; pts.sort(key=lambda p: p.distance(ziel))
    for s in np.arange(1.0, min_s - 1e-9, -0.05):
        for p in pts:
            R = rechteck(p.x, p.y, w * s, d * s, wkl)
            if Up.contains(R): return R, round(s, 2)
    return None, 0

def frei_suchen(x, y, w, d, wkl, ohne=(), puffer=1.5, max_r=120, karte=True, auf_grund=False):
    """Freies Land nahe (x, y) in Spirale: nicht auf Straße, Wasser oder Körpern, nicht auf einem bebauten Grundstück."""
    for r in np.arange(0, max_r, 2.0):
        n = max(1, int(2 * math.pi * r / 2.0))
        for i in range(n):
            a = 2 * math.pi * i / n; cx, cy = x + r * math.cos(a), y + r * math.sin(a)
            R = rechteck(cx, cy, w, d, wkl)
            if not (0 < R.bounds[0] and R.bounds[2] < 2304 and 0 < R.bounds[1] and R.bounds[3] < 2304): continue
            if frei_von(R, ohne, puffer, karte) and (auf_grund or not any(v['P'].intersects(R) and HAUS_GRUND.get(gid) for gid, v in PL_NAH(R))): return R
    return None
_PLB = STRtree([v['P'] for v in PL.values()]); _PLI = list(PL.items())
PL_NAH = lambda R: [_PLI[i] for i in _PLB.query(R)]

def unten_von(P):
    return round(min(hz(x, y) for x, y in list(P.exterior.coords)[:-1] + [(P.centroid.x, P.centroid.y)]), 2)

def zugang(P):
    """Nächster Punkt des Gehwegnetzes; Abstand in m."""
    c = P.centroid; d, i = GWB.query((c.x, c.y)); q = nearest_points(P.boundary, Point(*GWP[i]))[0]
    d2, i2 = GWB.query((q.x, q.y)); return dict(x=round(float(GWP[i2][0]), 1), y=round(float(GWP[i2][1]), 1), abstand=round(float(d2), 1))

def viertel_bei(x, y):
    d, i = _HVB.query((x, y)); return KO[i].get('viertel') or ''
_HVB = cKDTree([mitte(k) for k in KO])

# ---------- 1 Bauten ----------
NEU = []; BAUTEN = []; WEG = set(); KR_ORTE = []
def kasten(bau, n, P, hoch, art, stock=1, k=1, dach='grau', grund=None, viertel=None, ap=0, unten=None):
    u = unten_von(P) if unten is None else unten; c = P.centroid
    kk = dict(haus=bau['id'], grund=grund, block=PL[grund]['block'] if grund in PL else None, nutzung=None, teil='kartenrunde', p=ring(P), unten=u, oben=round(u + hoch, 2),
              stock=stock, art=art, dach=dach, viertel=viertel or bau.get('viertel') or viertel_bei(c.x, c.y), k=k, bausatz='Kartenrunde S1', wohnungen=0, bewohner=0,
              arbeitsplaetze=ap, stellplaetze=0, kr=n)
    NEU.append(kk); bau['koerper'].append(dict(n=n, p=kk['p'], unten=kk['unten'], oben=kk['oben'], art=art, k=k)); return kk

def bau(id_, n, x, y, viertel=None, vorbild='', soll=''):
    b = dict(id=id_, n=n, x=x, y=y, viertel=viertel, vorbild=vorbild, soll=soll, koerper=[], grund=[], haeuser=[], art='kasten'); BAUTEN.append(b); return b

def grund_waehlen(x, y, flaeche, block=None, ohne_hof=True):
    """Grundstücke des nächsten Blocks, vom Punkt aus, bis die Fläche reicht (ganze Grundstücke, nie quer über Grenzen)."""
    p = Point(x, y)
    if block is None: block = min(PL.values(), key=lambda v: v['P'].distance(p))['block']
    kand = sorted([(gid, v) for gid, v in PL.items() if v['block'] == block and not (ohne_hof and v['art'] == 'hof')], key=lambda t: t[1]['P'].distance(p))
    gew = []; A = 0
    for gid, v in kand:
        gew.append(gid); A += v['P'].area
        if A >= flaeche: break
    return gew, block

def raeumen(b, gids):
    weg = set().union(*[HAUS_GRUND.get(g, set()) for g in gids]); b['grund'] = list(gids); b['haeuser'] = sorted(weg); WEG.update(weg); return weg

# 1 Zweite Pfarrkirche mit Kirchhof: der ganze Block 75 (westliche Altstadt), Kirche geostet (Längsachse Ost-West), Turm im Westen
b = bau('KR01', 'Zweite Pfarrkirche mit Kirchhof', 900, 1610, 'Altstadt', 'Backsteingotik einer Hansestadt (St. Jakobi Stralsund, St. Nikolai Wismar)',
        'Kirche 70 × 25 m im ganzen Block, Kirchhof ringsum, Turm im Westen')
gids = [gid for gid, v in PL.items() if v['block'] == 75]; raeumen(b, gids); U = unary_union([PL[g]['P'] for g in gids])
R, s = einpassen(U.buffer(-6), 58, 22, 0.0); b['massstab'] = s
x0, y0, x1, y1 = R.bounds; turm = box(x0, (y0 + y1) / 2 - 6, x0 + 12, (y0 + y1) / 2 + 6); schiff = box(x0 + 12, y0, x1, y1)
kasten(b, 'Kirchenschiff', schiff, 22, 'backstein', 3, grund=gids[0], ap=3); kasten(b, 'Turm', turm, 52, 'backstein', 1, grund=gids[0])
b['grund_flaeche'] = round(U.area)

# 2 Hochbunker: freies Land der Brache westlich der Werksmauer (Silhouette mit dem Schornstein)
b = bau('KR02', 'Hochbunker', 370, 1230, 'Brache', 'rechteckiger Hochbunker der 40er in einer Hafenstadt', '30 × 30 m, 22 m hoch')
R = frei_suchen(370, 1230, 30, 30, 0.0, puffer=3) or frei_suchen(370, 1230, 26, 26, 0.0, puffer=2)
kasten(b, 'Bunker', R, 22, 'bunker', 6, viertel='Brache')

# 3 Stellwerk: am Westkopf des Bahnhofs, zwischen Nordstraße und Damm
b = bau('KR03', 'Stellwerk', 900, 1082, 'Bahnhofsviertel', 'Backstein-Stellwerk der Reichsbahn mit verglaster Kanzel', '8 × 18 m, drei Geschosse')
R = frei_suchen(900, 1060, 18, 8, 0.0, puffer=0.8, max_r=80, karte=False)
kasten(b, 'Stellwerk', R, 11, 'backstein', 3, ap=12)

# 4 Besetzte Zeile: fünf Altbauhäuser in einer Reihe an der Straße Am Feld (Südrand der Brache) – vorhandene Häuser, nur Merkmal
b = bau('KR04', 'Besetzte Zeile', 230, 1480, 'Hafenvorstadt mit der Meile', 'besetzte Gründerzeitzeile Anfang der 90er (Berlin Mainzer Straße 1990, Leipzig-Connewitz)',
        'fünf Altbauhäuser in einer Reihe, Hof dahinter')
b['art'] = 'haus'
am_feld = [s for s in STR if s['n'] == 'Am Feld'][0]['Ls']
kand = sorted({k['haus'] for k in KO if k['block'] == 99 and k['teil'] == 'vorder' and Polygon(k['p']).distance(am_feld) < 12},
              key=lambda h: am_feld.project(Point(mitte([k for k in KO if k['haus'] == h][0]))))
start = min(range(len(kand) - 4), key=lambda i: Point(mitte([k for k in KO if k['haus'] == kand[i + 2]][0])).distance(Point(230, 1480)))
for k in KO:
    if k['haus'] in kand[start:start + 5]:
        k['besetzt'] = True; b['koerper'].append(dict(n=k['haus'], p=k['p'], unten=k['unten'], oben=k['oben'], art=k['art'], k=1))
b['haeuser_markiert'] = kand[start:start + 5]; b['grund'] = sorted({k['grund'] for k in KO if k['haus'] in b['haeuser_markiert']})

# 5 Feuerwache: Bahnhofsviertel, Wohnhof-Block 217; Riegel 50 × 15 an der Straße mit vier Toren, Schlauchturm, Hof dahinter
b = bau('KR05', 'Feuerwache (Hauptwache)', 1330, 1250, 'Bahnhofsviertel', 'Gründerzeit-Feuerwache mit Turm', '50 × 40 m mit Hof, 4 Tore, Schlauchturm')
gids, blk = grund_waehlen(1330, 1250, 2600); raeumen(b, gids); U = unary_union([PL[g]['P'] for g in gids])
wk, st_ = strassen_winkel(1330, 1250); vorn = nearest_points(st_['Ls'], U)[1]
R, s = einpassen(U, 50, 15, wk, vorn=vorn); b['massstab'] = s
kasten(b, 'Wagenhalle mit vier Toren', R, 10, 'backstein', 2, grund=gids[0], ap=60)
c = R.centroid; ex = R.exterior.coords; e = Point(ex[1]); tu = einpassen(U.difference(R.buffer(0.3)), 5, 5, wk, vorn=e, min_s=0.8)[0]
if tu is not None: kasten(b, 'Schlauchturm', tu, 24, 'backstein', 1, grund=gids[0])
b['grund_flaeche'] = round(U.area)

# 6 Rettungswache: am Südrand des Krankenhauses, Flachbau 20 × 15
b = bau('KR06', 'Rettungswache', 1500, 815, 'Nordvorstadt', 'Flachbau der 80er am Krankenhaus', '20 × 15 m, 2 Stellplätze')
gids, blk = grund_waehlen(1500, 815, 450); raeumen(b, gids); U = unary_union([PL[g]['P'] for g in gids]); wk, st_ = strassen_winkel(1500, 815)   # ein ganzes Grundstück gegenüber dem Krankenhaus (nicht in fremden Höfen)
R, s = einpassen(U, 20, 15, wk, vorn=nearest_points(st_['Ls'], U)[1]); b['massstab'] = s; kasten(b, 'Rettungswache', R, 4.5, 'einfach', 1, grund=gids[0], ap=25); b['grund_flaeche'] = round(U.area)

# 7 Betriebshof Bus und Bahn: Gewerbe am Güterbahnhof, Block 279 ganz (Halle, Werkstatt, Abstellfläche)
b = bau('KR07', 'Betriebshof Bus und Bahn', 1760, 1150, 'Gewerbe am Güterbahnhof', 'Straßenbahnhof und Busdepot eines Ost-Verkehrsbetriebs', '120 × 60 m: Halle, Werkstatt, Abstellfläche')
gids = [gid for gid, v in PL.items() if v['block'] == 279]; raeumen(b, gids); U = unary_union([PL[g]['P'] for g in gids])
wk, st_ = strassen_winkel(1760, 1150, haupt=True)
R, s = einpassen(U, 60, 28, 0.0, vorn=Point(U.bounds[0], U.centroid.y)); b['massstab'] = s
kasten(b, 'Wagenhalle', R, 9, 'halle', 1, grund=gids[0], ap=200)
R2, s2 = einpassen(U.difference(R.buffer(6)), 20, 14, 0.0, vorn=Point(U.bounds[2], U.bounds[1]))
if R2 is not None: kasten(b, 'Werkstatt', R2, 6, 'schuppen', 1, grund=gids[0], ap=50)
b['grund_flaeche'] = round(U.area)

def markiere(id_, n, x, y, filt, vorbild, soll, ap, viertel=None, zusatz=None):
    b = bau(id_, n, x, y, viertel, vorbild, soll); b['art'] = 'haus'
    kand = [k for k in KO if filt(k) and k['haus'] not in WEG]
    k0 = min(kand, key=lambda k: math.dist(mitte(k), (x, y)))
    for k in KO:
        if k['haus'] == k0['haus'] and k['art'] != 'gelaender' and Polygon(k['p']).area >= 1:
            k['nutzung_kr'] = n; b['koerper'].append(dict(n=k['haus'], p=k['p'], unten=k['unten'], oben=k['oben'], art=k['art'], k=1))
    k0['arbeitsplaetze'] = (k0.get('arbeitsplaetze') or 0) + ap
    b['haeuser_markiert'] = [k0['haus']]; b['grund'] = [k0['grund']]; b['viertel'] = k0.get('viertel'); return b

# 8 Taxizentrale, 9 Spielbank, 11 Lackierer, 12 Tuner, 14 Praxis: in vorhandenen Häusern (kein eigener Bau)
markiere('KR08', 'Taxizentrale', 1050, 1235, lambda k: k['teil'] == 'vorder' and k.get('viertel') == 'Bahnhofsviertel' and not k.get('laeden'),
         'Funktaxi-Zentrale in einem Altbau mit Hofeinfahrt', 'Büro im Erdgeschoss, Hof mit 6 Stellplätzen', 120)
markiere('KR09', 'Spielbank', 1250, 2010, lambda k: k['teil'] == 'vorder' and k.get('viertel') == 'Stadthafen' and k['art'] == 'hinterhaus',
         'Spielbank in einem umgebauten Hafenspeicher', 'ein Speicher am Kai', 40)
markiere('KR11', 'Lackierer', 1960, 1150, lambda k: k['teil'] == 'vorder' and k['art'] == 'halle' and k.get('viertel') == 'Gewerbe am Güterbahnhof' and not k.get('laeden'),
         'Hinterhof-Lackiererei', 'Halle mit Tor', 6)
markiere('KR12', 'Tuner', 600, 1720, lambda k: k['teil'] == 'vorder' and k['art'] == 'halle' and k.get('viertel') == 'Hafen West' and not k.get('laeden'),
         'Schrauberhalle', 'Halle mit Tor', 4)
markiere('KR14', 'Praxis (heilen)', 520, 1560, lambda k: k['teil'] == 'vorder' and k.get('viertel') == 'Hafenvorstadt mit der Meile' and not k.get('laeden'),
         'Hinterhof-Praxis', 'Praxis im Erdgeschoss, kein eigener Bau', 5)

# 10 Trabrennbahn: Feldrand West, Ovalbahn 1 000 m (zwei Geraden 233 m, Kurvenradius 85 m), Ränder als Zaunstücke mit zwei Toren, Holztribüne, Ställe
b = bau('KR10', 'Trabrennbahn', 280, 230, 'Feldrand West', 'Trabrennbahn der DDR-Zeit mit Holztribüne (wie Berlin-Karlshorst, kleiner)', 'Ovalbahn 1 000 m, gesamt etwa 420 × 170 m, Tribüne, Ställe')
GER, RAD, BREIT = 233.0, 85.0, 18.0
def oval(r):
    pts = []
    for i in range(0, 181, 4): a = math.radians(90 + i); pts.append((-GER / 2 + r * math.cos(a), r * math.sin(a)))
    for i in range(0, 181, 4): a = math.radians(-90 + i); pts.append((GER / 2 + r * math.cos(a), r * math.sin(a)))
    return pts
cx, cy = 280.0, 240.0
for v in range(0, 160, 4):                                                           # Mitte so wählen, dass die ganze Anlage frei liegt
    ok = None
    for dx, dy in ((0, v), (v, 0), (0, -v), (-v, 0), (v, v), (-v, v), (v, -v), (-v, -v)):
        A = Polygon([(cx + dx + x, cy + dy + y) for x, y in oval(RAD + BREIT / 2 + 30)])
        if frei_von(A, puffer=3): ok = (cx + dx, cy + dy); break
    if ok: cx, cy = ok; break
b['x'], b['y'] = round(cx, 1), round(cy, 1); b['art'] = 'anlage'
for rr, name, tore in ((RAD + BREIT / 2, 'Außenzaun', (0, 46)), (RAD - BREIT / 2, 'Innenzaun', (23,))):
    pts = oval(rr); n = 0
    for i in range(len(pts)):
        if i in tore: continue
        a, c_ = pts[i], pts[(i + 1) % len(pts)]
        seg = LineString([(cx + a[0], cy + a[1]), (cx + c_[0], cy + c_[1])])
        if seg.length < 0.5: continue
        kasten(b, f'{name} {n + 1}', seg.buffer(0.12, cap_style=2), 1.1, 'gelaender', 1, viertel='Feldrand West'); n += 1
    b[name] = n
L_bahn = 2 * GER + 2 * math.pi * RAD; b['bahn_m'] = round(L_bahn)
trib = box(cx - 40, cy + RAD + BREIT / 2 + 8, cx + 40, cy + RAD + BREIT / 2 + 20)
kasten(b, 'Holztribüne', trib, 8, 'schuppen', 2, viertel='Feldrand West', ap=30)
for i, sx in enumerate((-120, 80)):
    kasten(b, f'Stall {i + 1}', box(cx + sx, cy - RAD - BREIT / 2 - 34, cx + sx + 40, cy - RAD - BREIT / 2 - 24), 4.5, 'schuppen', 1, viertel='Feldrand West', ap=10)

# 13 Bastler: Bretterbude in der Brache
b = bau('KR13', 'Bastler', 180, 1300, 'Brache', 'Bude mit Wellblech, Pappschild, Kabeln', 'Bretterbude (Bausatz 13 der Leitlinie)')
R = frei_suchen(180, 1300, 6, 4, 0.0, puffer=1.0)
kasten(b, 'Bretterbude', R, 3.0, 'bude', 1, viertel='Brache', ap=1)

# 15 Wache: eigenes Grundstück mit Hof im Bahnhofsviertel (Frage 9)
b = bau('KR15', 'Wache (Polizei)', 980, 1180, 'Bahnhofsviertel', 'Volkspolizei-Revier der DDR, seit 1990 Polizeirevier, im Altbau mit Hof', 'eigenes Grundstück mit Hof')
gids, blk = grund_waehlen(980, 1180, 900); raeumen(b, gids); U = unary_union([PL[g]['P'] for g in gids])
wk, st_ = strassen_winkel(980, 1180); R, s = einpassen(U, 22, 12, wk, vorn=nearest_points(st_['Ls'], U)[1]); b['massstab'] = s
kasten(b, 'Revier', R, 12, 'mitte', 3, grund=gids[0], ap=50); b['grund_flaeche'] = round(U.area)

for b in BAUTEN:                                                                     # Zugang: nächster Punkt des Gehwegnetzes
    P = unary_union([Polygon(k['p']) for k in b['koerper']]) if b['koerper'] else Point(b['x'], b['y']).buffer(5)
    if b['art'] == 'anlage': P = Point(b['x'], b['y'] + RAD + BREIT / 2 + 25).buffer(3)
    z = zugang(P); b['zugang'] = z if z['abstand'] <= 60 or b['art'] == 'anlage' else None

# ---------- 2 Häuser entfernen, Läden dieser Häuser entfernen ----------
KO2 = [k for k in KO if k['haus'] not in WEG]
weg_laeden = {l for k in KO if k['haus'] in WEG for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))}
LAEDEN2 = [l for l in W['laeden'] if l['id'] not in weg_laeden]

# ---------- 3 Läden im Bahnhofsviertel auf 50 (Frage 5): Erdgeschosse an Bahnhofstraße und Vorplatz zuerst ----------
bv_ids = {l for k in KO2 if k.get('viertel') == 'Bahnhofsviertel' for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))}
brauch = 50 - len(bv_ids)
vorplatz = Point(1075, 1140)
haus_bv = collections.OrderedDict()
for k in KO2:
    if k.get('viertel') == 'Bahnhofsviertel' and k['teil'] == 'vorder' and k.get('laden_moeglich') and not k.get('laeden') and k['haus'] not in haus_bv: haus_bv[k['haus']] = k
kand = sorted(haus_bv.values(), key=lambda k: Point(mitte(k)).distance(vorplatz))
ARTEN_BV = ['imbiss', 'kiosk', 'friseur', 'reisebuero', 'videothek', 'spaeti', 'kneipe', 'eckladen', 'waschsalon', 'sonnenstudio', 'troedel', 'cafe', 'klamotten',
            'schuhreparatur', 'blumen', 'currywurst', 'sexshop', 'getraenke', 'tattoo', 'elektro']
nr = max(int(l['id'][1:]) for l in W['laeden'] if l['id'][1:].isdigit()); neue_laeden = []
for i, k0 in enumerate(kand[:max(0, brauch)]):
    nr += 1; lid = 'L%03d' % nr; art = ARTEN_BV[i % len(ARTEN_BV)]; tu = k0.get('tuer') or list(Polygon(k0['p']).centroid.coords)[0]
    leer = zz('leer' + lid) < 0.12
    for k in KO2:
        if k['haus'] == k0['haus'] and k['teil'] == 'vorder':
            k['laeden'] = [lid]; k['laden'] = lid; k['laden_art'] = 'leer' if leer else art; k['laden_leer'] = leer; k['laden_name'] = None
    ap_ = 0 if leer else 3; k0['arbeitsplaetze'] = (k0.get('arbeitsplaetze') or 0) + ap_
    neue_laeden.append(dict(id=lid, art='leer' if leer else art, x=round(tu[0], 2), y=round(tu[1], 2), v='Bahnhofsviertel', ap=ap_,
                            auf={'werktag': [540, 1080], 'samstag': [540, 780], 'sonntag': None}, name='Laden ' + lid[1:] + ' (Platzhalter)', marke=False, tuer=None, kartenrunde=True))
LAEDEN2 += neue_laeden

# ---------- 4 Merkmale: an Hauptstraße, am Markt ----------
for k in KO2:
    P = Polygon(k['p'])
    k['an_hauptstrasse'] = bool(k['teil'] == 'vorder' and (any(P.distance(s['Ls']) <= s['w'] / 2 + s['sw'] + 4 for s in HAUPT) or P.distance(markt) <= 4))
    k['am_markt'] = bool(P.distance(markt) <= 25)

# ---------- 5 Fachwerk in die Nebengassen (Anteil bleibt) ----------
fw_haus = collections.defaultdict(list)
for k in KO2:
    if k.get('viertel') == 'Altstadt' and k['teil'] == 'vorder': fw_haus[k['haus']].append(k)
raus = [h for h, ks in fw_haus.items() if any(k.get('fachwerk') for k in ks) and any(k['an_hauptstrasse'] for k in ks)]
n_raus = sum(1 for h in raus for k in fw_haus[h] if k.get('fachwerk'))
rein_kand = sorted([h for h, ks in fw_haus.items() if not any(k.get('fachwerk') for k in ks) and not any(k['an_hauptstrasse'] for k in ks) and all(k['art'] == 'kern' for k in ks)],
                   key=lambda h: zz('fw' + h))
for h in raus:
    for k in fw_haus[h]: k['fachwerk'] = False
n_rein = 0; rein = []
for h in rein_kand:
    if n_rein >= n_raus: break
    for k in fw_haus[h]: k['fachwerk'] = True; n_rein += 1
    rein.append(h)

# ---------- 6 Zustand je Haus (S2c/S2d): 1 frisch saniert, 2 gepflegt, 3 abgenutzt, 4 verfallen ----------
ZG = collections.defaultdict(lambda: 3, {'Werk': 4, 'Brache': 4, 'Gewerbe am Güterbahnhof': 2, 'Feldrand West': 3})
zust_haus = {}
for k in KO2 + NEU:
    h = k['haus']
    if h in zust_haus: k['zustand'] = zust_haus[h]; continue
    g = ZG[k.get('viertel') or '']; r = zz('zustand' + h)
    z = g - 1 if r < 0.2 else g + 1 if r > 0.8 else g; z = max(2, min(4, z))
    if any(kk.get('am_markt') for kk in KO2 if kk['haus'] == h) and zz('markt' + h) < 0.35: z = 1
    if k.get('besetzt'): z = 4
    zust_haus[h] = z; k['zustand'] = z
for k in KO2:
    if k['haus'] in zust_haus: k['am_markt'] = any(kk['am_markt'] for kk in KO2 if kk['haus'] == k['haus']) if k['zustand'] == 1 else k['am_markt']

# ---------- 7 Arbeitsplätze auf 24 000 (Frage 4) ----------
SONDER_AP = {'Rathaus': 300, 'Kirche mit Kirchhof': 3, 'Museum': 25, 'Hospital (Stift)': 120, 'Flohmarkt': 0, 'ehemalige Kaserne': 0, 'Krankenhaus': 1500, 'ehemalige Fabrik': 0}
for s in K['sonderflaechen']:
    P = box(*s['grund'])
    for k in KO2:
        if k['teil'] == 'platzhalter' and Polygon(k['p']).intersects(P): k['arbeitsplaetze'] = SONDER_AP.get(s['n'], 0)
for k in KO2:
    if k.get('viertel') in ('Hafen West', 'Gewerbe am Güterbahnhof', 'Stadthafen') and k.get('arbeitsplaetze'): k['arbeitsplaetze'] = int(k['arbeitsplaetze'] * 2)
ALLE = KO2 + NEU; ist = sum(k.get('arbeitsplaetze') or 0 for k in ALLE); rest = 24000 - ist
buero = [k for k in KO2 if k['teil'] == 'vorder' and k['an_hauptstrasse'] and (k.get('stock') or 1) >= 3 and not str(k.get('viertel')).startswith('Platte')
         and k.get('viertel') in ('Altstadt', 'Bahnhofsviertel', 'Nordvorstadt', 'Ostvorstadt', 'Hafenvorstadt mit der Meile') and not k.get('besetzt')]
gew = np.array([Polygon(k['p']).area * (k['stock'] - 1) for k in buero]); anteil = gew / gew.sum() * rest
ganz = np.floor(anteil).astype(int); fehlt_ = rest - ganz.sum()
for i in np.argsort(-(anteil - ganz))[:fehlt_]: ganz[i] += 1
for k, a in zip(buero, ganz): k['arbeitsplaetze'] = (k.get('arbeitsplaetze') or 0) + int(a); k['buero_ap'] = int(a)

# ---------- 8 Orte: Linien und Halte, Taxistände, Telefonzellen, Baustellen ----------
ORTE = []
def bordstein(x, y, seite=None, nur=None, abstand=None):
    """Punkt am Bordstein der nächsten Straße (auf dem Gehweg, 0,8–1,6 m hinter der Kante) und Winkel der Straße."""
    kand = [s for s in (nur or STR) if s['w'] > 0 and s['sw'] >= 2.0]
    s = min(kand, key=lambda s: s['Ls'].distance(Point(x, y))); t = s['Ls'].project(Point(x, y)); q = s['Ls'].interpolate(t)
    a, c_ = s['Ls'].interpolate(max(0, t - 2)), s['Ls'].interpolate(min(s['Ls'].length, t + 2)); wk = math.atan2(c_.y - a.y, c_.x - a.x)
    nx, ny = -math.sin(wk), math.cos(wk)
    if seite is None: seite = 1 if (x - q.x) * nx + (y - q.y) * ny >= 0 else -1
    o = s['w'] / 2 + (abstand if abstand is not None else min(1.6, s['sw'] / 2))
    return q.x + seite * nx * o, q.y + seite * ny * o, wk, s, seite

def stelle_ok(P):
    Q = P.buffer(0.3)
    if WAp.intersects(Q) or FB.intersection(P).area > 0.05: return False
    if any(KPOLY_[i].intersects(Q) for i in KBAUM_.query(Q)): return False
    if any(P2.intersects(Q) for P2 in ORTE_POLY): return False                      # schon gesetzte Zeichen (der Baum oben kennt sie nicht)
    if any(KAR[i].intersects(Q) for i in KARB.query(Q) if K['koerper'][i].get('k', 1)): return False
    return True
KPOLY_ = [Polygon(k['p']).buffer(0) for k in KO2 + NEU if k.get('k', 1)]; KBAUM_ = STRtree(KPOLY_); ORTE_POLY = []

def setze(x, y, w, d, art_k, hoch, name, art_o, nur=None, schritte=(0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20), abstand=None, extra=None):
    for sch in schritte:
        for seite in (None, 1, -1):
            bx, by, wk, s, sd = bordstein(x, y, seite, nur, abstand)
            bx += math.cos(wk) * sch; by += math.sin(wk) * sch
            P = rechteck(bx, by, w, d, wk)
            if stelle_ok(P):
                u = round(hz(bx, by), 2); kk = dict(haus=name, grund=None, block=None, nutzung=None, teil='kartenrunde', p=ring(P), unten=u, oben=round(u + hoch, 2), stock=1,
                                                   art=art_k, dach='grau', viertel=viertel_bei(bx, by), k=1, bausatz='Kartenrunde S1', wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=0, kr=art_o)
                NEU.append(kk); ORTE_POLY.append(P)
                o = dict(art=art_o, n=name, x=round(bx, 1), y=round(by, 1), strasse=s['n'], fahrbahn=bool(FBp.contains(Point(bx, by))), blick=round(wk, 3), **(extra or {})); ORTE.append(o); return o
    return None

# Linien (Fassung 2, Okay 22:31): Halte gleichmäßig etwa alle 420 m; der Bahnhof ist für alle Linien ein gemeinsamer Halt
LIN = [('T1', 'Straßenbahn', 'Endstelle Platte – Magistrale – Bahnhof – Nordtor – Wallring Ost – Oststraße (Kaserne)', [(1175, 320), (1175, 1105), (1175, 1383.5), (1315, 1390), (1505, 1455), (1715, 1545), (1715, 1650), (2200, 1650)]),
       ('T2', 'Straßenbahn', 'Bahnhof – Bahnparallele – Kreisel – Wallring West – Kaistraße – Stadthafen (Fähre) – Teichgraben', [(1175, 1105), (717.75, 1105), (700, 1108), (939.2, 1387.5), (905, 1420), (775, 1545), (745, 1700), (745, 1985), (1625, 1985)]),
       ('B1', 'Bus', 'Bahnhof – Nordstraße – Werkstraße (Brache, Festplatz) – Meile – Hafenstraße – Hafen West', [(1175, 1105), (1175, 1045), (350, 1045), (350, 1475), (340, 1579.5), (60, 1575), (60, 1690), (700, 1730)]),
       ('B2', 'Bus', 'Platte West – Plattenstraße – Krankenhaus – Nordost-Chaussee – Güterstraße – Bahnparallele – Bahnhof', [(500, 560), (2051.8, 560), (1850, 800), (1640, 1062), (1600, 1200), (1490, 1200), (1490, 1105), (1175, 1105)]),
       ('B3', 'Bus', 'Kleingärten West – Nordwest-Chaussee – Kreisel – Bahnhof', [(100, 470), (297, 560), (450, 640), (700, 1005), (700, 1090), (717.75, 1105), (1175, 1105)]),
       ('B4', 'Bus', 'Bahnhof – Bahnparallele – Güterstraße – Ostvorstadt – Kaistraße Ost', [(1175, 1105), (1490, 1105), (1490, 1200), (1950, 1200), (1950, 1985), (1715, 1985)])]
BAHNHOF = Point(1175, 1105); LINIEN = []; HALT_ORT = []                              # physische Halte: nahe Halte mehrerer Linien teilen sich ein Wartehaus
for lid, art_l, weg, pts in LIN:
    ls = LineString(pts); n = max(2, round(ls.length / 420) + 1); halte = []
    for i in range(n):
        q = ls.interpolate(i * ls.length / (n - 1))
        if q.distance(BAHNHOF) < 30: q = BAHNHOF
        geteilt = next((o for o in HALT_ORT if Point(o['lx'], o['ly']).distance(q) < 30), None)
        if geteilt is None:
            nah = [s for s in STR if s['Ls'].distance(q) < 3 and s['w'] > 0] or None
            name = 'Halt ' + ('Bahnhof' if q == BAHNHOF else f'{lid}-{i + 1}')
            o = setze(q.x, q.y, 3.5, 1.4, 'wartehaus', 2.6, name, 'halt', nur=nah, extra=dict(linien=[lid], lx=round(q.x, 1), ly=round(q.y, 1)), abstand=None)
            if o is None: o = setze(q.x, q.y, 0.25, 0.25, 'gelaender', 2.6, name, 'halt', nur=nah, extra=dict(linien=[lid], lx=round(q.x, 1), ly=round(q.y, 1), nur_schild=True), abstand=0.5)
            HALT_ORT.append(o); geteilt = o
        else: geteilt['linien'].append(lid)
        halte.append(dict(n=geteilt['n'], x=geteilt['x'], y=geteilt['y'], abstand_gehweg=round(Point(geteilt['x'], geteilt['y']).distance(q), 1)))
    LINIEN.append(dict(id=lid, art=art_l, weg=weg, p=pts, laenge_m=round(ls.length), halte=halte, takt_min=10 if art_l == 'Straßenbahn' else 20))

# Taxistände (Frage 2/3): Schild am Bordstein
for name, x, y in (('Bahnhofsvorplatz', 1075, 1150), ('Markt', 1150, 1700), ('Krankenhaus', 1500, 805), ('Meile', 500, 1600), ('Endstelle Platte', 1175, 335)):
    setze(x, y, 0.25, 0.25, 'gelaender', 2.8, 'Taxistand ' + name, 'taxistand', abstand=0.5)

# Telefonzellen (Frage 6: etwa 230): an Gehwegen, nach Bewohnern im Umkreis von 150 m, mindestens 60 m Abstand; Pflicht an Post, Markt und Bahnhof
bw_pkt = np.array([(*mitte(k), k.get('bewohner') or 0) for k in KO2 if k.get('bewohner')]); BWB = cKDTree(bw_pkt[:, :2])
kandidaten = []
for s in STR:
    if s['w'] <= 0 or s['sw'] < 2.5: continue
    for t in np.arange(10, s['Ls'].length - 10, 25):
        q = s['Ls'].interpolate(t); kandidaten.append((q.x, q.y))
pflicht = [(l['x'], l['y']) for l in LAEDEN2 if l['art'] == 'post'] + [(1150, 1660), (1075, 1150)]
gesetzt = []
def tz(x, y, name):
    for g in gesetzt:
        if math.dist(g, (x, y)) < 60: return None
    o = setze(x, y, 1.1, 1.1, 'telefon', 2.4, name, 'telefonzelle', schritte=(0, 3, -3, 6, -6), abstand=0.8)
    if o: gesetzt.append((o['x'], o['y']))
    return o
for i, (x, y) in enumerate(pflicht): tz(x, y, f'Telefonzelle P{i + 1}')
wert = np.array([bw_pkt[BWB.query_ball_point((x, y), 150), 2].sum() for x, y in kandidaten])
reihen = list(np.argsort(-wert)); n_tz = sum(1 for o in ORTE if o['art'] == 'telefonzelle')
for i in reihen:
    if n_tz >= 230 or wert[i] <= 0: break
    if tz(*kandidaten[i], f'Telefonzelle {n_tz + 1}'): n_tz += 1

# Baustellen (Frage 8: 10): Gerüst an der Straßenseite eines Hauses (begehbar, k = 0); am Kai Absperrung auf der Fahrbahn
BAUST = [(1050, 1620, 'Altstadt, Sanierung'), (1300, 1600, 'Altstadt, Sanierung'), (1000, 1880, 'Altstadt, Sanierung'), (1200, 1300, 'Bahnhofsviertel'), (1900, 1400, 'Ostvorstadt'),
         (1750, 1700, 'Ostvorstadt'), (600, 800, 'Nordvorstadt'), (1100, 950, 'Nordvorstadt'), (2000, 1050, 'Gewerbe, Neubau'), (900, 2010, 'Kai, Straße')]
for i, (x, y, was) in enumerate(BAUST):
    name = f'Baustelle {i + 1} ({was})'
    if 'Kai' in was:
        bx, by, wk, s, sd = bordstein(x, y, 1, abstand=-1.2)
        for j in range(4):
            P = rechteck(bx + math.cos(wk) * (j * 2.4 - 3.6), by + math.sin(wk) * (j * 2.4 - 3.6), 2.0, 0.3, wk); u = round(hz(bx, by), 2)
            NEU.append(dict(haus=name, grund=None, block=None, nutzung=None, teil='kartenrunde', p=ring(P), unten=u, oben=round(u + 1.0, 2), stock=1, art='gelaender', dach='grau',
                            viertel=viertel_bei(bx, by), k=1, bausatz='Kartenrunde S1', wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=0, kr='baustelle'))
        ORTE.append(dict(art='baustelle', n=name, x=round(bx, 1), y=round(by, 1), strasse=s['n'], fahrbahn=True, blick=round(wk, 3), was='Absperrung am Fahrbahnrand')); continue
    kand = [k for k in KO2 if k['teil'] == 'vorder' and (k.get('stock') or 1) >= 2 and not k.get('besetzt')]
    k0 = min(kand, key=lambda k: math.dist(mitte(k), (x, y))); P = Polygon(k0['p'])
    best = None
    for a, c_ in zip(list(P.exterior.coords)[:-1], list(P.exterior.coords)[1:]):
        e = LineString([a, c_]); m_ = e.interpolate(0.5, normalized=True)
        if e.length < 5: continue
        d = SR.distance(m_) if not SRp.contains(m_) else 0
        if best is None or d < best[0]: best = (d, a, c_)
    _, a, c_ = best; wk = math.atan2(c_[1] - a[1], c_[0] - a[0]); nx, ny = math.sin(wk), -math.cos(wk)
    mx, my = (a[0] + c_[0]) / 2, (a[1] + c_[1]) / 2
    if P.contains(Point(mx + nx, my + ny)): nx, ny = -nx, -ny
    G = Polygon([a, c_, (c_[0] + nx * 1.1, c_[1] + ny * 1.1), (a[0] + nx * 1.1, a[1] + ny * 1.1)])
    NEU.append(dict(haus=name, grund=None, block=None, nutzung=None, teil='kartenrunde', p=ring(G), unten=k0['unten'], oben=round(k0['oben'] + 1.0, 2), stock=1, art='gelaender', dach='grau',
                    viertel=k0.get('viertel'), k=0, bausatz='Kartenrunde S1', wohnungen=0, bewohner=0, arbeitsplaetze=0, stellplaetze=0, kr='baustelle'))
    ORTE.append(dict(art='baustelle', n=name, x=round(mx + nx * 3, 1), y=round(my + ny * 3, 1), haus=k0['haus'], fahrbahn=False, blick=round(math.atan2(-nx, ny), 3), was='Gerüst an der Straßenseite'))

# ---------- 9 Sprungpunkte „Test: Karte – …“ ----------
def sprung(name, x, y, ziel, soll, fehlt):
    q = nearest_points(SR.buffer(-2.0), Point(x, y))[0] if not SR.buffer(-2.0).contains(Point(x, y)) else Point(x, y)
    if q.distance(Point(x, y)) > 60: q = Point(x, y)
    bl = math.atan2(ziel[0] - q.x, -(ziel[1] - q.y))
    KR_ORTE.append(dict(n='Test: Karte – ' + name, x=round(q.x, 1), z=round(q.y, 1), blick=round(bl, 4), soll=soll, fehlt=fehlt))
GRUND = 'Kartenrunde Stufe 1 (10.12.): nur Platzhalter-Kästen in flachen Farben, Lage und Größe zum Ansehen. '
for b in BAUTEN:
    P = unary_union([Polygon(k['p']) for k in b['koerper']]); c = P.centroid
    if b['art'] == 'anlage': c = Point(b['x'], b['y'])
    stand = (min(P.exterior.coords if hasattr(P, 'exterior') else P.convex_hull.exterior.coords, key=lambda q: math.dist(q, (b['zugang']['x'], b['zugang']['y']))) if b.get('zugang') else (c.x, c.y))
    zx, zy = (b['zugang']['x'], b['zugang']['y']) if b.get('zugang') else (c.x + 30, c.y + 30)
    dd = math.hypot(zx - c.x, zy - c.y) or 1; weit = max(20.0, 0.6 * math.sqrt(P.area))      # so weit weg stehen, dass der Bau ins Bild passt
    hin = (zx + (zx - c.x) / dd * weit, zy + (zy - c.y) / dd * weit) if b['art'] != 'anlage' else (b['x'], b['y'] + RAD + 60)
    was = {'haus': 'vorhandenes Haus, nur als ' + b['n'] + ' vermerkt (kein eigener Bau, von außen noch nicht zu sehen)', 'anlage': 'Ovalbahn als Zaun, Tribüne und Ställe',
           'kasten': 'Kasten auf eigenem Grundstück' if b['grund'] else 'Kasten auf freiem Land'}[b['art']]
    sprung(b['n'], hin[0], hin[1], (c.x, c.y), GRUND + f'{b["n"]}: {was}. Vorbild: {b["vorbild"]}. Soll: {b["soll"]}.', 'Gestalt nach Vorbild, Bilder, Fenster, Schrift (Gebäudesystem G1–G11)')
lang = lambda o, m: (o['x'] + math.cos(o['blick']) * m, o['y'] + math.sin(o['blick']) * m)            # entlang der Straße stehen, auf das Zeichen schauen
o = next(o for o in ORTE if o['art'] == 'halt' and o['n'] == 'Halt Bahnhof')
sprung('Halt Bahnhof (alle sechs Linien)', *lang(o, 14), (o['x'], o['y']), GRUND + 'Wartehaus am Bahnhof, hier halten T1, T2, B1, B2, B3 und B4.', 'Bahnen und Busse fahren noch nicht; Schild, Fahrplan')
o = next(o for o in ORTE if o['art'] == 'telefonzelle' and o['n'] == 'Telefonzelle P14'); sprung('Telefonzelle am Markt', *lang(o, 10), (o['x'], o['y']), GRUND + 'Gelbe Telefonzelle am Gehweg (rund 230 in der Stadt).', 'Telefonieren, Bild der Zelle')
o = next(o for o in ORTE if o['art'] == 'taxistand'); sprung('Taxistand Bahnhofsvorplatz', *lang(o, 10), (o['x'], o['y']), GRUND + 'Schild am Bordstein (fünf Taxistände).', 'Taxis, Schild')
o = next(o for o in ORTE if o['art'] == 'baustelle'); sprung('Baustelle mit Gerüst', o['x'] + 6, o['y'] + 6, (o['x'], o['y']), GRUND + 'Gerüst an der Straßenseite, man kann darunter durchgehen (zehn Baustellen).', 'Gerüstbild, Planen, Bauzaun, Container')

# ---------- Ausgabe ----------
KR = dict(stand='Kartenrunde Stufe 1, Auftrag 2026-12-10-2136-kartenrunde-s1', quelle='tools/karte3/kartenrunde_s1.py',
          bauten=[{k: v for k, v in b.items()} for b in BAUTEN], haeuser_weg=sorted(WEG), laeden_weg=sorted(weg_laeden), laeden_neu=[l['id'] for l in neue_laeden],
          orte=ORTE, linien=LINIEN, fachwerk=dict(raus=raus, rein=rein, koerper_raus=n_raus, koerper_rein=n_rein),
          regeln=dict(zustand_grund={v: ZG[v] for v in sorted({k.get('viertel') or '' for k in KO2 + NEU})}, sonder_ap=SONDER_AP,
                      ap_buero=dict(haeuser=len(buero), summe=int(sum(ganz)))))
H2 = copy.copy(H); H2['koerper'] = KO2 + NEU; H2['kr_orte'] = KR_ORTE; H2['wirtschaft_datei'] = 'art/karte3/kartenrunde-s1/wirtschaft.json'
W2 = copy.copy(W); W2['laeden'] = LAEDEN2
os.makedirs('art/karte3/kartenrunde-s1', exist_ok=True)
json.dump(KR, open('art/karte3/kartenrunde-s1.json', 'w'), ensure_ascii=False, indent=1)
json.dump(H2, open('art/karte3/kartenrunde-s1/haeuser.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(W2, open('art/karte3/kartenrunde-s1/wirtschaft.json', 'w'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter(o['art'] for o in ORTE)
print(f'Bauten {len(BAUTEN)}; Häuser weg {len(WEG)} (Bewohner -{sum(k.get("bewohner") or 0 for k in KO if k["haus"] in WEG)}); neue Körper {len(NEU)}; Orte {dict(c)}; '
      f'Linien {len(LINIEN)} mit {sum(len(l["halte"]) for l in LINIEN)} Halten an {len(HALT_ORT)} Stellen; Läden neu {len(neue_laeden)}, weg {len(weg_laeden)}; '
      f'Arbeitsplätze {sum(k.get("arbeitsplaetze") or 0 for k in KO2 + NEU)}; Fachwerk raus {n_raus}, rein {n_rein}; Sprungpunkte {len(KR_ORTE)}')
for b in BAUTEN: print(' ', b['id'], b['n'], b['art'], 'Grund', len(b['grund']), 'Häuser weg', len(b['haeuser']), 'Maßstab', b.get('massstab', '-'), 'Zugang', b.get('zugang'))
