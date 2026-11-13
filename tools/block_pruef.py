# Prüft Aufbau und Logik von „Der Block" (art/block/block.json) – wie ein Stadtplaner und wie GTA 2.
# Aufruf: python3 tools/block_pruef.py   → Bericht auf der Konsole, Fehlerkarte art/block/pruef.png
import json, math, collections
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

D = json.load(open('art/block/block.json'))
W, H = D['w'], D['h']
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)


def un(r):
    a = np.empty(W * H, int); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(H, W)


t = un(D['t']); ht = un(D['ht'])
E = D['vec']['edges']; HS = D['haus']; OBJ = D['obj']; LN = D['lanes']
FEHLER = []          # (art, x, y, text)
def fehler(art, x, y, txt): FEHLER.append((art, float(x), float(y), txt))
hyp = math.hypot

print('=== DER BLOCK – Prüfung ===')
print('Felder:', {k: int((t == v).sum()) for k, v in T.items() if (t == v).sum()})

# ------------------------------------------------ 1 Straßennetz
key = lambda q: (round(q[0] * 2), round(q[1] * 2))
deg = collections.Counter(); adj = collections.defaultdict(set); pos = {}
for i, e in enumerate(E):
    a, b = key(e['p'][0]), key(e['p'][-1]); deg[a] += 1; deg[b] += 1; adj[a].add(b); adj[b].add(a); pos[a] = e['p'][0]; pos[b] = e['p'][-1]
rand = lambda q: q[0] < 3 or q[1] < 3 or q[0] > W - 3 or q[1] > H - 3
# Zusammenhang
seen = set(); comps = []
for n in adj:
    if n in seen: continue
    st = [n]; c = []
    while st:
        m = st.pop()
        if m in seen: continue
        seen.add(m); c.append(m); st += list(adj[m])
    comps.append(c)
comps.sort(key=len, reverse=True)
print('\n[Straßennetz] Knoten', len(adj), 'Stücke', len(E), '· zusammenhängende Teile:', [len(c) for c in comps][:6])
for c in comps[1:]:
    q = pos[c[0]]; fehler('netz', q[0], q[1], 'Straßenstück ohne Anschluss ans Netz (%d Knoten)' % len(c))
# Sackgassen
sack = [n for n in adj if deg[n] == 1 and not rand(pos[n])]
print('Sackgassen (nicht am Rand):', len(sack))
for n in sack: fehler('sackgasse', *pos[n], 'Sackgasse')
# Knoten zu dicht beieinander
P = list(pos.items())
nah = 0
for i in range(len(P)):
    for j in range(i + 1, len(P)):
        d = hyp(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1])
        if d < 9 and P[j][0] not in adj[P[i][0]]:
            nah += 1; fehler('knoten', P[i][1][0], P[i][1][1], 'zwei Kreuzungen %.1f Felder auseinander, nicht verbunden' % d)
print('Kreuzungen dichter als 9 Felder ohne Verbindung:', nah)
# spitze Winkel an Kreuzungen
def richt(e, am_anfang):
    p = e['p'] if am_anfang else e['p'][::-1]
    a = p[0]
    for q in p[1:]:
        if hyp(q[0] - a[0], q[1] - a[1]) > 4: return math.atan2(q[1] - a[1], q[0] - a[0])
    q = p[-1]; return math.atan2(q[1] - a[1], q[0] - a[0])
arme = collections.defaultdict(list)
for e in E:
    arme[key(e['p'][0])].append((richt(e, True), e)); arme[key(e['p'][-1])].append((richt(e, False), e))
spitz = 0
for n, A in arme.items():
    if len(A) < 2: continue
    ws = sorted(a for a, _ in A)
    for i in range(len(ws)):
        d = (ws[(i + 1) % len(ws)] - ws[i]) % (2 * math.pi)
        if d < math.radians(28):
            spitz += 1; fehler('winkel', *pos[n], 'spitze Einmündung %d°' % round(math.degrees(d))); break
print('Kreuzungen mit Winkel unter 28°:', spitz)
# kurze Stücke
kurz = [e for e in E if sum(hyp(b[0] - a[0], b[1] - a[1]) for a, b in zip(e['p'], e['p'][1:])) < 10]
print('Straßenstücke kürzer als 10 Felder:', len(kurz))
# Straßen kreuzen sich ohne Knoten (Fahrbahnflächen überlappen ohne gemeinsamen Knoten)
def seg_x(a, b, c, d):
    r = (b[0] - a[0], b[1] - a[1]); s = (d[0] - c[0], d[1] - c[1]); den = r[0] * s[1] - r[1] * s[0]
    if abs(den) < 1e-9: return None
    tt = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    return (a[0] + r[0] * tt, a[1] + r[1] * tt) if 0.02 < tt < 0.98 and 0.02 < u < 0.98 else None
krz = 0
for i in range(len(E)):
    for j in range(i + 1, len(E)):
        pi, pj = E[i]['p'], E[j]['p']
        if max(q[0] for q in pi) < min(q[0] for q in pj) or max(q[0] for q in pj) < min(q[0] for q in pi): continue
        if max(q[1] for q in pi) < min(q[1] for q in pj) or max(q[1] for q in pj) < min(q[1] for q in pi): continue
        for a in range(len(pi) - 1):
            hit = None
            for b in range(len(pj) - 1):
                hit = seg_x(pi[a], pi[a + 1], pj[b], pj[b + 1])
                if hit: break
            if hit:
                # Schnitt nahe an einem gemeinsamen Endknoten zählt nicht
                ends = [pi[0], pi[-1], pj[0], pj[-1]]
                if min(hyp(hit[0] - q[0], hit[1] - q[1]) for q in ends) > 3:
                    krz += 1; fehler('kreuzung', *hit, 'Straßen kreuzen sich ohne Kreuzung (Brücke/Fehler?)')
                break
print('Straßen, die sich ohne Knoten kreuzen:', krz)
# Parallelstraßen zu dicht: Gehweg zweier Straßen überlappt ohne gemeinsamen Knoten (Abtastung)
def proben(e, step=3):
    p = e['p']; out = []
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / step))
        for k in range(n): out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
    return out
PR = [proben(e) for e in E]
par = 0; parset = set()
grid = collections.defaultdict(list)
for i, pr in enumerate(PR):
    for q in pr: grid[(int(q[0] // 12), int(q[1] // 12))].append((i, q))
for i, e in enumerate(E):
    ki = {key(e['p'][0]), key(e['p'][-1])}
    for q in PR[i][2:-2]:
        gx, gy = int(q[0] // 12), int(q[1] // 12)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for j, r in grid[(gx + dx, gy + dy)]:
                    if j <= i or (i, j) in parset: continue
                    f = E[j]
                    if ki & {key(f['p'][0]), key(f['p'][-1])}: continue
                    lim = (e['w'] + f['w']) / 2 + e['sw'] + f['sw'] + 1.5
                    if hyp(q[0] - r[0], q[1] - r[1]) < lim:
                        # nur wenn nicht gerade kreuzend: Winkel ähnlich
                        parset.add((i, j)); par += 1; fehler('parallel', *q, 'zwei Straßen laufen zu dicht nebeneinander (Gehwege überlappen)')
print('Straßenpaare zu dicht nebeneinander:', par)
# Brücken: Straßenstücke übers Wasser
nass = lambda e: [q for q in proben(e, 1) if 0 <= int(q[1]) < H and 0 <= int(q[0]) < W and t[int(q[1]), int(q[0])] in (T['WATER'], T['BRIDGE'])]
br = [(i, e) for i, e in enumerate(E) if nass(e)]
print('Brücken:', len(br), '·', collections.Counter(e['art'] for _, e in br))

# ------------------------------------------------ 2 Häuser
print('\n[Häuser]', len(HS))
from matplotlib.path import Path as MP
haus_in_strasse = 0; haus_ueber = 0; haus_wasser = 0
yy, xx = np.mgrid[0:H, 0:W]
idmap = np.full((H, W), -1, int)
road = np.isin(t, (T['ROAD'], T['BRIDGE'])); walk = t == T['WALK']
wasser = t == T['WATER']
for k, h in enumerate(HS):
    p = np.array(h['p']); x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0: continue
    gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    m = MP(p).contains_points(np.c_[gx.ravel(), gy.ravel()]).reshape(gy.shape)
    if not m.any(): continue
    sub = idmap[y0:y1, x0:x1]
    if (sub[m] >= 0).sum() > 1: haus_ueber += 1; fehler('haus', *p.mean(0), 'Häuser überlappen')
    sub[m] = k
    # Haus auf Fahrbahn: echte Fahrbahnlinie gegen Polygon
    cx, cy = p.mean(0)
    if wasser[y0:y1, x0:x1][m].sum() > 2: haus_wasser += 1; fehler('haus', cx, cy, 'Haus im Wasser')
# Hausfläche schneidet Fahrbahn/Gehweg (aus den Linien gerechnet, nicht aus Feldern)
segs = [(e, a, b) for e in E for a, b in zip(e['p'], e['p'][1:])]
def dseg(q, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy or 1; u = max(0, min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2))
    return hyp(q[0] - a[0] - dx * u, q[1] - a[1] - dy * u)
SG = collections.defaultdict(list)
for s in segs:
    for gx in range(int(min(s[1][0], s[2][0]) // 16) - 1, int(max(s[1][0], s[2][0]) // 16) + 2):
        for gy in range(int(min(s[1][1], s[2][1]) // 16) - 1, int(max(s[1][1], s[2][1]) // 16) + 2): SG[(gx, gy)].append(s)
for h in HS:
    p = h['p']; pts = []
    for a, b in zip(p, p[1:] + p[:1]):
        for k in range(5): pts.append((a[0] + (b[0] - a[0]) * k / 5, a[1] + (b[1] - a[1]) * k / 5))
    worst = 0
    for q in pts:
        for (e, a, b) in SG[(int(q[0] // 16), int(q[1] // 16))]:
            d = e['w'] / 2 + e['sw'] - dseg(q, a, b)
            worst = max(worst, d)
    if worst > .4: haus_in_strasse += 1; fehler('haus', *np.mean(p, 0), 'Haus ragt %.1f Felder in Gehweg/Straße' % worst)
print('ragen in Gehweg/Straße:', haus_in_strasse, '· überlappen:', haus_ueber, '· im Wasser:', haus_wasser)
# Erschließung: Haus braucht einen Zugang (begehbares Feld neben dem Haus, das mit dem Straßennetz verbunden ist)
geh = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE'], T['PAPER']))
lab, n = ndimage.label(geh); groesse = np.bincount(lab.ravel()); groesse[0] = 0; haupt = groesse.argmax()
erreich = lab == haupt
inseln = [(i, groesse[i]) for i in range(1, n + 1) if i != haupt and groesse[i] >= 4]
print('\n[Erreichbarkeit] abgeschlossene Flächen (Höfe ohne Zugang, ≥4 Felder):', len(inseln), '· Felder darin:', sum(g for _, g in inseln))
for i, g in inseln:
    ys, xs = np.where(lab == i); fehler('hof', xs.mean(), ys.mean(), 'abgeschlossener Hof (%d Felder)' % g)
ohne = 0
dil = ndimage.binary_dilation(idmap >= 0) & erreich
for k, h in enumerate(HS):
    m = idmap == k
    if not m.any(): continue
    if not (ndimage.binary_dilation(m, iterations=2) & erreich).any(): ohne += 1; fehler('zugang', *np.mean(h['p'], 0), 'Haus ohne Zugang')
print('Häuser ohne Zugang:', ohne)
# Ausrichtung: Häuser an der Straße – Vorderkante parallel zur nächsten Straße?
schief = 0
for h in HS:
    if h['art'].endswith('_innen') or h['art'] in ('hinterhaus', 'wasserturm', 'gasometer', 'kirchturm'): continue
    p = h['p']; c = np.mean(p, 0)
    best = None
    for (e, a, b) in SG[(int(c[0] // 16), int(c[1] // 16))]:
        d = dseg(c, a, b)
        if best is None or d < best[0]: best = (d, math.atan2(b[1] - a[1], b[0] - a[0]))
    if not best or best[0] > 18: continue
    hw = math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0])
    dw = abs((hw - best[1] + math.pi / 2) % math.pi - math.pi / 2)
    if math.degrees(dw) > 20: schief += 1
print('Randhäuser, die mehr als 20° schief zur nächsten Straße stehen:', schief)
# Höhen je Viertel
VL = D['viertel']['list']; xs_, ys_, C = D['viertel']['xs'], D['viertel']['ys'], D['viertel']['c']
def vbei(x, y):
    c = int(x // 16); r = int(y // 16)
    return C[min(r, len(C) - 1)][min(c, len(C[0]) - 1)]
hv = collections.defaultdict(list)
for h in HS:
    v = vbei(*np.mean(h['p'], 0))
    if v >= 0: hv[VL[v]['n']].append(h['h'])
print('Häuser je Viertel (Anzahl · Ø Stockwerke):', {k: (len(v), round(sum(v) / len(v), 1)) for k, v in hv.items()})

# ------------------------------------------------ 3 Läden, Telefone, Haltestellen
print('\n[Orte]', collections.Counter(o['k'] for o in OBJ))
sh = [o for o in OBJ if o['k'] == 'shop']
print('Läden je Art:', dict(collections.Counter(o['s'] for o in sh)))
sv = collections.Counter(VL[vbei(o['x'], o['y'])]['n'] for o in sh)
print('Läden je Viertel:', dict(sv))
for v in VL:
    if v['n'] not in sv and v['art'] not in ('rand',): fehler('laden', 0, 0, 'Viertel %s ohne Laden' % v['n'])
for o in OBJ:
    if not erreich[o['y'], o['x']]: fehler('laden', o['x'], o['y'], '%s nicht erreichbar' % o.get('s', o['k']))
    if o['k'] == 'shop' and o['s'] != 'bude' and o['ax'] == 0 and o['ay'] == 0: fehler('laden', o['x'], o['y'], 'Laden %s hat keine Hauswand' % o['s'])
# Abstand Kiosk
bus = [o for o in OBJ if o['k'] == 'bus']
for o in bus:
    if not any(t[o['y'] + b, o['x'] + a] in (T['ROAD'],) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): fehler('bus', o['x'], o['y'], 'Haltestelle nicht an der Fahrbahn')
# Abdeckung: größte Lücke ohne Kiosk (Luftlinie)
bud = np.array([(o['x'], o['y']) for o in sh if o['s'] == 'bude'])
wohn = np.argwhere(np.isin(t, (T['WALK'],)))
dmax = 0; wo = None
for (y, x) in wohn[::37]:
    d = np.min(np.hypot(bud[:, 0] - x, bud[:, 1] - y))
    if d > dmax: dmax = d; wo = (x, y)
print('größter Fußweg zum nächsten Kiosk (Luftlinie): %.0f Felder bei %s' % (dmax, wo))

# ------------------------------------------------ 4 Verkehr (Spurgraph)
N = len(LN); nx = [l[6] for l in LN]
# stark zusammenhängend? (Tarjan iterativ)
idx = [-1] * N; low = [0] * N; on = [False] * N; st = []; sccs = []; c = 0
for s in range(N):
    if idx[s] >= 0: continue
    stack = [(s, 0)]
    while stack:
        v, i = stack.pop()
        if i == 0:
            idx[v] = low[v] = c; c += 1; st.append(v); on[v] = True
        rec = False
        for k in range(i, len(nx[v])):
            w = nx[v][k]
            if idx[w] < 0: stack.append((v, k + 1)); stack.append((w, 0)); rec = True; break
            elif on[w]: low[v] = min(low[v], idx[w])
        if rec: continue
        if low[v] == idx[v]:
            comp = []
            while True:
                w = st.pop(); on[w] = False; comp.append(w)
                if w == v: break
            sccs.append(comp)
        if stack:
            u = stack[-1][0]; low[u] = min(low[u], low[v])
sccs.sort(key=len, reverse=True)
klein = [s for s in sccs[1:] if len(s) > 3]
print('\n[Verkehr] Spurknoten', N, '· größter Kreislauf', len(sccs[0]), '(%.1f %%)' % (100 * len(sccs[0]) / N), '· abgetrennte Kreise >3:', len(klein))
fallen = sum(len(s) for s in sccs[1:])
print('Spurknoten, aus denen ein Auto nicht mehr ins Hauptnetz zurückkommt:', fallen)
for s in klein[:30]:
    l = LN[s[0]]; fehler('verkehr', l[4], l[5], 'Spurkreis ohne Anschluss (%d Knoten)' % len(s))
# Sprünge im Spurgraph: über eine Kreuzung hinweg fehlen die Spurpunkte (bei der Schnellstraße bis ~14 Felder), mehr ist ein Loch
spr = 0; dmax = 0
for i, l in enumerate(LN):
    for j in l[6]:
        d = hyp(LN[j][4] - l[4], LN[j][5] - l[5])
        dmax = max(dmax, d)
        if d > 15: spr += 1; fehler('spur', l[4], l[5], 'Spursprung %.0f Felder' % d) if spr < 40 else None
print('Spursprünge über 15 Felder:', spr, '· größter Sprung %.1f' % dmax)
# Spur liegt nicht auf Fahrbahn
neben = sum(1 for l in LN if not road[min(H - 1, int(l[5])), min(W - 1, int(l[4]))])
print('Spurknoten neben der Fahrbahn:', neben)

# ------------------------------------------------ 5 Bahn und Wasser
B = D['bahn']
print('\n[Hochbahn] Bahnhöfe', len(B['bhf']))
for b in B['bhf']:
    tu = b.get('tu', -10.2); x, y = b['x'] + b['tx'] * tu, b['y'] + b['ty'] * tu
    # Treppenturm erreichbar?
    ok = any(erreich[int(y + dy), int(x + dx)] for dx in range(-4, 5) for dy in range(-4, 5) if 0 <= int(y + dy) < H and 0 <= int(x + dx) < W)
    blk = sum(1 for dx in range(-2, 3) for dy in range(-2, 3) if t[int(y + dy), int(x + dx)] in (T['BUILD'], T['WATER'], T['ROAD']))
    print('  %-12s Treppe bei %d,%d · erreichbar %s · Treppe steht auf Haus/Wasser/Straße: %d Felder' % (b['n'], x, y, ok, blk))
    if blk > 3: fehler('bahn', x, y, 'Treppenturm %s steht auf Haus/Wasser/Straße' % b['n'])
    d = min(hyp(b['x'] - o['x'], b['y'] - o['y']) for o in bus) if bus else 99
    if d > 30: fehler('bahn', b['x'], b['y'], 'Bahnhof %s ohne Bushaltestelle in der Nähe (%.0f)' % (b['n'], d))
# Häuser unter der Trasse, die höher als die Trasse sind
BP = B['p']; hoch = 0
for h in HS:
    c = np.mean(h['p'], 0)
    d = min(dseg(c, a, b) for a, b in zip(BP, BP[1:]))
    if d < B['w'] / 2 + 1 and h['h'] * 1.15 > B['h']: hoch += 1; fehler('bahn', *c, 'Haus ragt durch die Hochbahn (%d Stockwerke)' % h['h'])
print('Häuser, durch die die Hochbahn fährt:', hoch)
wl, wn = ndimage.label(wasser)
print('[Wasser] zusammenhängende Gewässer:', wn, [int(x) for x in np.bincount(wl.ravel())[1:]][:6])
lab_land, nland = ndimage.label(~wasser)
print('Landstücke:', nland, sorted([int(x) for x in np.bincount(lab_land.ravel())[1:]], reverse=True)[:6])

# ------------------------------------------------ Zusammenfassung + Karte
HINWEIS = ('sackgasse', 'parallel')     # kommen in echten Städten vor (Wendestraße, Gabelung), werden gezeigt, zählen aber nicht als Fehler
print('\n=== Fehler gesamt:', sum(f[0] not in HINWEIS for f in FEHLER), dict(collections.Counter(f[0] for f in FEHLER if f[0] not in HINWEIS)),
      '· Hinweise:', dict(collections.Counter(f[0] for f in FEHLER if f[0] in HINWEIS)))
S = 3
img = Image.open('art/block/grundriss.png').convert('RGB')
g = ImageDraw.Draw(img)
FAR = dict(netz='#ff00ff', sackgasse='#ff8800', knoten='#ffff00', winkel='#00ffff', kreuzung='#ff0000', parallel='#ff66cc', haus='#ff0000', hof='#00ff00', zugang='#ff3300', laden='#ffffff', bus='#ffffff', verkehr='#0000ff', spur='#3399ff', bahn='#ffcc00')
for a, x, y, txt in FEHLER:
    r = 7; g.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], outline=FAR.get(a, '#fff'), width=3)
img.save('art/block/pruef.png')
json.dump(FEHLER, open('art/block/pruef.json', 'w'))
for a, x, y, txt in FEHLER[:400]:
    if a in ('netz', 'kreuzung', 'zugang', 'verkehr', 'laden', 'bahn', 'hof', 'bus'): print('  %-9s %4d,%4d  %s' % (a, x, y, txt))
