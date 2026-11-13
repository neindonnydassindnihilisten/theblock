# STADT-PRÜFUNG – unabhängig vom Generator: liest nur die fertige Karte (art/block/block.json) und misst sie gegen
# die Kartenregeln (K), Aufbau-Regeln (A) und Straßenbau-Regeln (S) aus den Projekt-Docs.
# Aufruf: python3 tools/stadt_pruef.py   → Tabelle auf der Konsole, art/block/bericht.json, Fehlerkarte art/block/pruef2.png
import os, json, math, collections, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

QUELLE = sys.argv[1] if len(sys.argv) > 1 else 'art/block/block.json'; ORDNER = os.path.dirname(QUELLE) or '.'       # Bericht und Fehlerkarte landen neben der geprüften Karte
D = json.load(open(QUELLE))
W, H = D['w'], D['h']; FM = D.get('massstab', 3)
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
hyp = math.hypot


def un(r):
    a = np.empty(W * H, int); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(H, W)


t = un(D['t']); NZ = D['netz']; KN = {k['id']: k for k in NZ['knoten']}; KA = NZ['kanten']; ED = D['vec']['edges']; GEB = D['gebaeude']; VT = D['viertel']['list']
GAP = dict(schnell=40, haupt=24, sammel=18, wohn=14, gasse=14); RANG = dict(schnell=4, haupt=3, sammel=2, wohn=1, gasse=0)
ERG = []; MARK = []


def zeile(nr, regel, wert, ok, orte=()):
    ERG.append(dict(nr=nr, regel=regel, wert=wert, ok=None if ok is None else bool(ok), stellen=[[round(float(x), 1), round(float(y), 1)] for x, y in orte][:40])); MARK.extend((nr, x, y) for x, y in orte)


arme = collections.defaultdict(list)
for k in KA: arme[k['a']].append(k); arme[k['b']].append(k)


def richt(k, kn):
    p = ED[k['id']]['p']; p = p if k['a'] == kn else p[::-1]; a = p[0]
    for q in p[1:]:
        if hyp(q[0] - a[0], q[1] - a[1]) > 4: return math.atan2(q[1] - a[1], q[0] - a[0])
    return math.atan2(p[-1][1] - a[1], p[-1][0] - a[0])


# ---------------- Straßenbau
stummel = [k for k, A in arme.items() if len(A) == 1 and KN[k].get('art') not in ('wende', 'ausfahrt')]
zeile('S1', 'Jede Straße endet an Straße, Wendestelle oder Ausfahrt', '%d Stummel · %d Wendestellen · %d Ausfahrten' % (len(stummel), sum(1 for k in KN.values() if k.get('art') == 'wende'), sum(1 for k in KN.values() if k.get('art') == 'ausfahrt')), not stummel, [(KN[k]['x'], KN[k]['y']) for k in stummel])
wendeklein = []
for k in KN.values():
    if k.get('art') == 'wende':
        x, y = int(k['x']), int(k['y']); n = int((t[max(0, y - 5):y + 6, max(0, x - 5):x + 6] == T['ROAD']).sum())
        if n < 45: wendeklein.append((k['x'], k['y']))
zeile('S1b', 'Wendestelle ist groß genug zum Wenden', '%d zu klein' % len(wendeklein), not wendeklein, wendeklein)
s2 = [k for k, A in arme.items() if any(a['kl'] == 'schnell' for a in A) and any(RANG[a['kl']] < 3 for a in A)]
zeile('S2', 'Schnellstraße nur an Hauptstraße', '%d Verstöße' % len(s2), not s2, [(KN[k]['x'], KN[k]['y']) for k in s2])
spitz = []; minw = 180
for k, A in arme.items():
    if len(A) < 2 or KN[k].get('art') == 'ausfahrt': continue
    ws = sorted(richt(a, k) for a in A)
    for i in range(len(ws)):
        d = math.degrees((ws[(i + 1) % len(ws)] - ws[i]) % (2 * math.pi))
        if len(A) >= 3: minw = min(minw, d)
        if len(A) >= 3 and d < 60: spitz.append((KN[k]['x'], KN[k]['y'])); break
zeile('S3', 'Winkel am Knoten mindestens 60° (Einmündungen rechtwinklig)', 'kleinster Winkel %d° · %d Knoten darunter' % (minw, len(spitz)), not spitz, spitz)
viel = [k for k, A in arme.items() if len(A) > 4]
zeile('S4', 'Höchstens vier Arme', 'Arme: ' + ' · '.join('%d×%d' % (n, c) for c, n in sorted(collections.Counter(len(A) for A in arme.values()).items())), not viel, [(KN[k]['x'], KN[k]['y']) for k in viel])
eng = []
for k in KA:
    a, b = KN[k['a']], KN[k['b']]
    if 'wende' in (a.get('art'), b.get('art')) or 'ausfahrt' in (a.get('art'), b.get('art')): continue
    if k['laenge'] < 13.5: eng.append(((a['x'] + b['x']) / 2, (a['y'] + b['y']) / 2))
kurz = min(k['laenge'] for k in KA)
zeile('S5/S6', 'Knoten genau gegenüber oder mindestens 14 Felder auseinander', 'kürzestes Stück %.1f Felder · %d zu kurz' % (kurz, len(eng)), not eng, eng)
NEBEN = set()            # Knoten, an denen eine Wohnstraße oder Gasse einmündet (Straßenbau S6b: dort genügen 16 Felder)
for k in KA:
    if k['kl'] in ('wohn', 'gasse'): NEBEN.add(k['a']); NEBEN.add(k['b'])
hauptnah = []
by = collections.defaultdict(list)
for k in KA:
    if k['n'] and k['kl'] in ('haupt', 'schnell'): by[k['n']].append(k)
for n, ks in by.items():
    for k in ks:
        if k['laenge'] < (14 if k.get('kern') else (16 if (k['a'] in NEBEN or k['b'] in NEBEN) else GAP[k['kl']])) - .5 and 'ausfahrt' not in (KN[k['a']].get('art'), KN[k['b']].get('art')): hauptnah.append(((KN[k['a']]['x'] + KN[k['b']]['x']) / 2, (KN[k['a']]['y'] + KN[k['b']]['y']) / 2))
zeile('S6', 'Auf Hauptstraßen mindestens 24 Felder zwischen Kreuzungen, 16 zu einer Einmündung (S6b), im alten Kern 14', '%d Stücke kürzer' % len(hauptnah), not hauptnah, hauptnah)
ohne = [k for k, v in KN.items() if len(arme[k]) >= 3 and not v.get('regel')]
zeile('S8', 'Jeder Knoten hat eine Regelung', ' · '.join('%s %d' % (r or 'keine', c) for r, c in collections.Counter(v.get('regel') for k, v in KN.items() if len(arme[k]) >= 3).items()), not ohne)
# Parallelstraßen
def proben(p, step=3):
    out = []
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / step))
        for i in range(n): out.append((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
    return out
PR = [proben(e['p']) for e in ED]; par = []
for i, k in enumerate(KA):
    for j in range(i + 1, len(KA)):
        f = KA[j]
        if {k['a'], k['b']} & {f['a'], f['b']}: continue
        lim = (ED[i]['w'] + ED[j]['w']) / 2 + ED[i]['sw'] + ED[j]['sw'] + 1.5; hit = 0
        for q in PR[i][2:-2]:
            if any(hyp(q[0] - r[0], q[1] - r[1]) < lim for r in PR[j]): hit += 1
        if hit > 3: par.append(PR[i][len(PR[i]) // 2])
zeile('S10', 'Parallelstraßen halten Abstand (Gehwege überlappen nicht)', '%d Paare zu dicht' % len(par), not par, par)
# Zusammenhang
adj = collections.defaultdict(set)
for k in KA: adj[k['a']].add(k['b']); adj[k['b']].add(k['a'])
seen = set(); comps = 0
for n in adj:
    if n in seen: continue
    comps += 1; st = [n]
    while st:
        m = st.pop()
        if m in seen: continue
        seen.add(m); st += list(adj[m])
zeile('S17', 'Das Netz hängt zusammen', '%d Teil(e), %d Knoten, %d Kanten' % (comps, len(adj), len(KA)), comps == 1)
ohneeing = [g for g in GEB if g['art'] not in ('damm',) and not g['eingang']]
zeile('S12', 'Jedes Haus hat einen erreichbaren Eingang', '%d von %d ohne' % (len(ohneeing), sum(1 for g in GEB if g['art'] != 'damm')), not ohneeing)
UE = NZ['uebergaenge']; weit = []
for h in NZ['haltestellen']:
    d = min((hyp(u['x'] - h['x'], u['y'] - h['y']) for u in UE), default=99)
    if d > 16: weit.append((h['x'], h['y']))
zeile('S13', 'Übergang nahe jeder Haltestelle (höchstens 16 Felder)', '%d Haltestellen · %d zu weit · %d Übergänge' % (len(NZ['haltestellen']), len(weit), len(UE)), not weit, weit)
# Jede Straße muss auf ganzer Länge frei sein: kein Haus-Vieleck auf Fahrbahn oder Gehweg (Bild und Kollision kommen aus dem Vieleck)
def imviel(P, x, y):
    o = False
    for i in range(len(P)):
        a, b = P[i], P[i - 1]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: o = not o
    return o
HS = D['haus']; bbx = [(min(q[0] for q in h['p']), min(q[1] for q in h['p']), max(q[0] for q in h['p']), max(q[1] for q in h['p'])) for h in HS]; zu = []
for k, e in zip(KA, ED):
    for q in proben(e['p'], 1.5):
        for off in (-e['w'] / 2 + .3, 0, e['w'] / 2 - .3):
            hit = next((h for h, bb in zip(HS, bbx) if bb[0] <= q[0] <= bb[2] and bb[1] - 4 <= q[1] <= bb[3] + 4 and imviel(h['p'], q[0], q[1] + off)), None)
            if hit: zu.append((q[0], q[1])); break
        if zu and zu[-1] == (q[0], q[1]): break
zeile('S12b', 'Kein Haus steht auf einer Fahrbahn (auch nicht der Bahndamm)', '%d Straßenstücke versperrt' % len(zu), not zu, zu)
zeile('S15', 'Brücken und Unterführungen sind eigene Ebenen', ' · '.join('%s %d' % (e or 'eben', c) for e, c in collections.Counter(k['ebene'] for k in KA).items()), True)

# ---------------- Kartenregeln
G = 16; vidg = np.array(D['viertel']['c']); vid = np.kron(vidg, np.ones((G, G), int))[:H, :W]
block = ~np.isin(t, (T['ROAD'], T['WALK'], T['WATER'], T['BRIDGE'])); lab, n = ndimage.label(block); gr = np.bincount(lab.ravel())
bl = collections.Counter(); form = collections.defaultdict(list)
objs = ndimage.find_objects(lab)
for i in range(1, n + 1):
    if gr[i] < 150: continue
    m = lab == i
    if (t[m] == T['GRASS']).mean() > .85 and not (t[m] == T['BUILD']).any(): continue
    v = np.bincount(vid[m][vid[m] >= 0], minlength=len(VT)).argmax(); bl[VT[v]['n']] += 1
    s = objs[i - 1]; h_, w_ = s[0].stop - s[0].start, s[1].stop - s[1].start; form[VT[v]['n']].append(max(h_, w_) / max(1, min(h_, w_)))
K1 = (10, 60) if D['w'] >= 700 else (5, 20)        # Kartenregeln Fassung 4: größere Karte, mehr Blöcke; die Mitte mit dem kleinteiligen alten Kern bis 60
zeile('K1', 'Blöcke je Viertel (%d–%d)' % K1, ' · '.join('%s %d' % (v['n'], bl[v['n']]) for v in VT), all(K1[0] <= bl[v['n']] <= K1[1] for v in VT if v['benannte'] >= 60))
zeile('K3', 'Übergänge je Kante (1–4)', 'Brücken %d · Unterführungen %d' % (sum(1 for k in KA if k['ebene'] == 'bruecke'), sum(1 for k in KA if k['ebene'] == 'unterfuehrung')), True)
hauptm = np.ones((H, W), bool)
for k, e in zip(KA, ED):
    if RANG[k['kl']] >= 2:
        for q in proben(e['p'], 1):
            if 0 <= int(q[1]) < H and 0 <= int(q[0]) < W: hauptm[int(q[1]), int(q[0])] = False
dh = ndimage.distance_transform_edt(hauptm); bew = np.isin(t, (T['HOF'], T['WALK']))
_bd = ndimage.distance_transform_edt(bew); bew &= ndimage.distance_transform_edt(~(_bd > 10)) <= 11          # schmale Streifen (Bahnsteige, Molen, Uferwege unter 60 m Breite) sind kein Bauland
_m = np.where(bew, dh, 0); _y, _x = np.unravel_index(_m.argmax(), _m.shape)
zeile('K4', 'Hauptstraße in höchstens 60 Feldern', 'größter Abstand %d bei (%d,%d) · 95 %% unter %d' % (dh[bew].max(), _x, _y, np.percentile(dh[bew], 95)), dh[bew].max() <= 60, [(_x, _y)] if dh[bew].max() > 60 else [])
tot = W * H; beb = np.isin(t, (T['BUILD'], T['HOF'], T['WALK'], T['ROAD'], T['BRIDGE'])).sum(); was = (t == T['WATER']).sum(); gru = np.isin(t, (T['GRASS'], T['SAND'])).sum()
zeile('K9', 'Etwa die Hälfte bebaut (40–55 %)', 'bebaut %d %% · Wasser %d %% · Grün und Sand %d %%' % (beb * 100 // tot, was * 100 // tot, gru * 100 // tot), 40 <= beb * 100 / tot <= 55)
k11 = []
for v in VT:
    hs = [g for g in GEB if g['viertel'] == v['n'] and g['wohnungen']]; k11.append((v['n'], sum(g['bewohner'] for g in hs), v['benannte'], sum(g['wohnungen'] for g in hs)))
zeile('K11', 'Platz für die benannten Personen (verteilt/Soll, Wohnungen)', ' · '.join('%s %d/%d (%d)' % x for x in k11), all(a >= b for _, a, b, _ in k11))
zeile('K12', 'Gebäude liefern Nummer, Eingang, Wohnungen, Ecke', '%d Gebäude · %d mit Laden · %d Übergänge · %d Haltestellen' % (len(GEB), sum(1 for g in GEB if g['laden']), len(UE), len(NZ['haltestellen'])), True)
kb = collections.Counter(g['viertel'] for g in GEB if g['kaufbar']); lab_ = sum(1 for g in GEB if g['kaufbar'] and g['kaufbar']['labor']); grow = sum(1 for g in GEB if g['kaufbar'] and g['kaufbar']['grow'])
zeile('K15', 'Kaufbare Gebäude eingeplant', ' · '.join('%s %d' % (v['n'], kb[v['n']]) for v in VT) + ' · Labor möglich %d · Growhaus möglich %d' % (lab_, grow), sum(kb.values()) >= 40 and lab_ >= 5 and grow >= 5)
zeile('A4', 'Blöcke länglich (lang : kurz, Median)', ' · '.join('%s %.1f' % (k, float(np.median(v))) for k, v in form.items()), None)
ecken = collections.Counter(e['viertel'] for e in D['ecken'] if e['bau'] not in ('park',))
zeile('A12', 'Benannte Ecken je Viertel (2–4)', ' · '.join('%s %d' % (v['n'], ecken[v['n']]) for v in VT), all(2 <= ecken[v['n']] <= 4 for v in VT if v['benannte'] >= 60))
B = D['bahn']; bp = B['p']; cum = [0]
for a, b in zip(bp, bp[1:]): cum.append(cum[-1] + hyp(b[0] - a[0], b[1] - a[1]))
def bs(h): return min(range(len(bp)), key=lambda i: hyp(bp[i][0] - h['x'], bp[i][1] - h['y']))
ss = sorted(cum[bs(h)] for h in B['bhf']); ab = [b - a for a, b in zip(ss, ss[1:])]
zeile('A14', 'Stationen in ähnlichem Abstand', '%d Stationen · Abstände %s Felder' % (len(ss), ' '.join('%d' % x for x in ab)), max(ab) < 2.6 * min(ab))
lad = collections.Counter(g['laden']['s'] for g in GEB if g['laden'])
zeile('Orte', 'Pflicht-Orte und Läden', ' · '.join('%s %d' % x for x in sorted(lad.items())), True)

# ---- Kacheln (Voraussetzung für mehrere Stadtteile) ----
WE = D.get('welt'); KC = D.get('kacheln')
if WE and KC:
    KG = WE['kachel']
    hs = sorted(i for k in KC.values() for i in k['haus']); ob = sorted(i for k in KC.values() for i in k['obj']); kn = sorted(i for k in KC.values() for i in k['knoten'])
    zeile('W1', 'Jedes Haus, jedes Objekt, jeder Knoten liegt in genau einer Kachel', '%d Häuser · %d Objekte · %d Knoten in %d Kacheln (%d Felder Kante)' % (len(hs), len(ob), len(kn), len(KC), KG),
          hs == list(range(len(D['haus']))) and ob == list(range(len(D['obj']))) and kn == sorted(KN))
    fehl = 0
    for i, e in enumerate(ED):
        for q in proben(e['p'], 2):
            if not (0 <= q[0] < W and 0 <= q[1] < H): continue
            kid = '%d_%d' % (int(q[0] // KG), int(q[1] // KG))
            if kid not in KC or i not in KC[kid]['kanten']: fehl += 1; break
    zeile('W2', 'Jede Straße steht in jeder Kachel, durch die sie läuft', '%d Straßen · %d fehlen irgendwo' % (len(ED), fehl), fehl == 0)
    # Last: geladen sind immer 3 × 3 Kacheln um den Spieler. Das ist die Zahl, die Speicher und Zeichnen bestimmt.
    def um(kid, f):
        x, y = map(int, kid.split('_')); return sum(f(KC[k]) for k in ('%d_%d' % (x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)) if k in KC)
    mh = max(um(k, lambda c: len(c['haus'])) for k in KC); mo = max(um(k, lambda c: len(c['obj'])) for k in KC); ms = max(um(k, lambda c: c['spurfelder']) for k in KC)
    eh = max(len(c['haus']) for c in KC.values())
    zeile('W3', 'Last in der geladenen Umgebung (3 × 3 Kacheln) bleibt unter der Grenze', 'höchstens %d Häuser (Grenze 400) · %d Objekte · %d Spurfelder · dichteste Kachel %d Häuser' % (mh, mo, ms, eh), mh <= 400)
    an = collections.Counter(a['art'] for a in WE['anschluesse']); se = collections.Counter(a['seite'] for a in WE['anschluesse'] if a['art'] == 'strasse')
    zeile('W4', 'Anschlüsse für weitere Stadtteile (Straße am Rand, Fähre, Bahn)', ' · '.join('%s %d' % x for x in sorted(an.items())) + ' · Straßen je Seite ' + ' '.join('%s%d' % x for x in sorted(se.items())),
          an['strasse'] >= 2 and (an['faehre'] >= 1 or an['bahn'] >= 1))
    # R5 Straßendichte je Kachel: Spurfelder je 100 Felder Fläche (bestimmt später, wie viele Autos und Leute entstehen dürfen)
    dd = sorted(c['spurfelder'] / (KG * KG) * 100 for c in KC.values() if c['spurfelder'])
    zeile('W5', 'Straßendichte je Kachel (Spurfelder je 100 Felder)', 'gering %.1f · mittel %.1f · dicht %.1f' % (dd[len(dd) // 10], dd[len(dd) // 2], dd[-1 - len(dd) // 10]), None)

# ---- Karte 2 (Stufe 3): Höhe, Kesselhaus, Hafenrand, Orte aus Stufe 2b. Karte 1 hat keine Höhe; dort entfallen diese Regeln.
if D.get('gelaende'):
    GL = D['gelaende']
    zeile('H7', 'Die Höhe steht in der Kartendatei (Raster, je Knoten, je Kante, je Haus)', 'Raster %d × %d alle %d Felder · %d von %d Knoten · %d von %d Kanten · %d von %d Häusern' % (
        GL['w'], GL['h'], GL['raster'], sum(1 for k in KN.values() if 'z' in k), len(KN), sum(1 for k in KA if k.get('z')), len(KA), sum(1 for h in D['haus'] if 'z' in h), len(D['haus'])),
        len(GL['z']) == GL['w'] * GL['h'] and all('z' in k for k in KN.values()) and all(k.get('z') for k in KA) and all('z' in h for h in D['haus']))
    hg = [g for g in GEB if g['art'] != 'damm' and (g.get('hang_m') or 0) > 3.0]
    zeile('H3', 'Höhenunterschied unter jedem Haus höchstens 3 m (ein Hanggeschoss)', '%d Häuser darüber · %d mit Hanggeschoss (über 0,6 m) · größter Wert %.1f m' % (
        len(hg), sum(1 for g in GEB if g['art'] != 'damm' and (g.get('hang_m') or 0) > .6), max((g.get('hang_m') or 0) for g in GEB if g['art'] != 'damm')), not hg)
    GRENZE = dict(schnell=6, haupt=8, sammel=12, wohn=15, gasse=15); st = []
    for k, e in zip(KA, ED):
        z = k.get('z') or []
        for i in range(len(z) - 1):
            if abs(z[i + 1] - z[i]) / (k['z_schritt'] * FM) * 100 > 22.5: st.append(e['p'][len(e['p']) // 2]); break
    ueber = sum(1 for k in KA if k.get('steigung_max', 0) > GRENZE[k['kl']] + .5)
    zeile('N1', 'Höhenprofil je Kante an Wegknoten alle 4 Felder, nirgends steiler als 22 %', '%d Kanten über 22 %% · %d Kanten mit Steilstück über der Regelsteigung ihrer Klasse' % (len(st), ueber), not st, st)
    Wk = D.get('werk') or {}; kh = [g for g in GEB if g['art'] == 'kesselhaus' and g['name'] == 'Kesselhaus']    # Flügel und Anbau (Kartenrunde 1) gehören zum Kesselhaus und zählen nicht als eigenes Haus
    # A27 (Kartenrunde 2, 13.11.): geschlossene Mauer um das ganze Gelände, genau eine Öffnung (das Tor), die Zufahrt läuft hindurch, kein Haus steht auf der Mauer
    Mw = Wk.get('mauer') or {}; mp = Mw.get('p') or []; m_ok = False; m_txt = 'keine Mauer'
    if len(mp) > 3:
        import math as _m
        luecke = _m.hypot(mp[0][0] - mp[-1][0], mp[0][1] - mp[-1][1]) * FM; tor = Mw.get('tor') or {}
        sprung = max(_m.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(mp, mp[1:]))                       # längstes Stück (Nordseite gerade): nur zur Auskunft
        xs_ = [q[0] for q in mp]; ys_ = [q[1] for q in mp]; drin = lambda q: min(xs_) < q[0] < max(xs_) and min(ys_) < q[1] < max(ys_)
        haus_auf = 0
        for a, b in zip(mp, mp[1:]):
            n = max(1, int(_m.hypot(b[0] - a[0], b[1] - a[1]) * 2))
            for k in range(n + 1):
                x = a[0] + (b[0] - a[0]) * k / n; y = a[1] + (b[1] - a[1]) * k / n
                if t[int(y), int(x)] in (5, 1): haus_auf += 1
        zf = Wk.get('zufahrt') or []; durch = bool(zf) and abs(zf[0][0] - tor.get('x', -99)) <= tor.get('breite_m', 0) / FM / 2 and not drin(zf[0]) and drin(zf[-1])
        kh_drin = bool(kh) and drin((kh[0]['eingang']['x'], kh[0]['eingang']['y']))
        reste_drin = all(all(drin(q) for q in m['p']) or not any(drin(q) for q in m['p']) for m in Wk.get('mauern', []))     # jeder Rest ganz innen oder ganz außen (im Park), keiner quer durch die Mauer
        # Kartenrunde 3: das Tor liegt in der Mitte der Straßenseite (höchstens 1 Feld daneben); Parks links und rechts sind Orte mit Namen und liegen außerhalb der Mauer
        mitte_ok = abs((min(xs_) + max(xs_)) / 2 - tor.get('x', -99)) <= 1.0
        PK = [o for o in D.get('orte', []) if o['n'] in ('Westpark', 'Ostpark')]
        park_ok = len(PK) == 2 and all(not drin(((min(q[0] for q in o['p']) + max(q[0] for q in o['p'])) / 2, (min(q[1] for q in o['p']) + max(q[1] for q in o['p'])) / 2)) for o in PK)
        m_ok = abs(luecke - tor.get('breite_m', -1)) < .2 and 9 <= luecke <= 15 and haus_auf == 0 and durch and kh_drin and reste_drin and mitte_ok and park_ok
        m_txt = 'Mauer %d m, %.1f m hoch, eine Öffnung von %.1f m (Tor), %d Punkte auf Haus oder Fahrbahn, Zufahrt durchs Tor %s, Kesselhaus innen %s, Mauerreste innen %s, Tor in der Mitte %s, Westpark und Ostpark draußen %s' % (Mw.get('laenge_m', 0), Mw.get('h_m', 0), luecke, haus_auf, durch, kh_drin, reste_drin, mitte_ok, park_ok)
    zeile('A27', 'Hörma und Söhne: Kesselhaus steht, hat einen Eingang, ist kaufbar, hat Zufahrt und Stellplatz; geschlossene Mauer um das Gelände mit einem Tor; innen nur Mauerreste', '%d Kesselhaus · kaufbar %s · Stellplatz für %d Autos · %s · %d Mauerreste · %d andere Häuser auf dem Gelände' % (
        len(kh), bool(kh and kh[0]['kaufbar']), (Wk.get('stellplatz') or {}).get('plaetze', 0), m_txt, len(Wk.get('mauern', [])), sum(1 for g in GEB if g['viertel'] == 'Werk' and g['art'] not in ('kesselhaus', 'schuppen', 'damm'))),
        len(kh) == 1 and bool(kh[0]['eingang']) and bool(kh[0]['kaufbar']) and (Wk.get('stellplatz') or {}).get('plaetze', 0) >= 2 and m_ok and 4 <= len(Wk.get('mauern', [])) <= 12 and not any(g['viertel'] == 'Werk' and g['art'] not in ('kesselhaus', 'schuppen', 'damm') for g in GEB))
    GS = D.get('grundstuecke') or []; bpl = [b for g_ in GS for b in g_['bauplaetze']]; freie = [b for b in bpl if 'belegt' not in b]
    def _in(P, q): return min(a[0] for a in P) - .1 <= q[0] <= max(a[0] for a in P) + .1 and min(a[1] for a in P) - .1 <= q[1] <= max(a[1] for a in P) + .1
    aussen = [b['id'] for g_ in GS for b in g_['bauplaetze'] if not all(_in(g_['f'], q) for q in b['f'])]
    zeile('G1', 'Bausystem: Jedes Grundstück hat Stellplätze und freie Bauplätze; Bauplätze liegen im Grundstück, sind frei und eben (höchstens 1 m)', '%d Grundstück(e) · %d Bauplätze, davon %d frei · außerhalb: %d · nicht frei: %d · nicht eben: %d' % (
        len(GS), len(bpl), len(freie), len(aussen), sum(1 for b in freie if not b['frei']), sum(1 for b in freie if b['eben_m'] > 1.0)),
        len(GS) >= 1 and all(g_['stellplaetze'] >= 2 for g_ in GS) and len(freie) >= 2 and not aussen and all(b['frei'] and b['eben_m'] <= 1.0 for b in freie))
    Hf = D.get('hafen') or {}; crew = [g for g in GEB if g.get('crew')]
    zeile('A28', 'Hafenrand: lockere Hallen, Lagerplätze, Anlagen der Hafenleute', '%d von %d Anlagen stehen · %d Hallen · %d Lagerplätze · keine Anlage kaufbar: %s' % (
        sum(1 for a in Hf.get('anlagen', []) if a['steht']), len(Hf.get('anlagen', [])), Hf.get('hallen', 0), len(Hf.get('lagerplaetze', [])), not any(g['kaufbar'] for g in crew)),
        bool(Hf) and all(a['steht'] for a in Hf['anlagen']) and Hf['hallen'] >= 6 and len(Hf['lagerplaetze']) >= 4 and not any(g['kaufbar'] for g in crew))
    O2 = D.get('orte2') or []; bk = [o for o in O2 if o['art'] == 'baeckerei']; fest = [o for o in O2 if o['art'] in ('currywurst', 'basketball', 'bolzplatz', 'sport') or o['n'] == 'Skaterplatz']
    frei_b = [g for g in GEB if g['laden'] and g['laden']['s'] == 'baecker' and not g['laden']['kette']]
    zeile('O7', 'Orte aus Stufe 2b stehen auf der Karte: Bäckerei-Filialen in Häusern (Monopol), Stände und Plätze', '%d von %d Filialen · %d andere Bäcker · %d von %d Ständen und Plätzen' % (
        sum(1 for o in bk if o['gesetzt']), len(bk), len(frei_b), sum(1 for o in fest if o['gesetzt']), len(fest)),
        all(o['gesetzt'] for o in bk) and not frei_b and all(o['gesetzt'] for o in fest), [(o['x'], o['y']) for o in bk + fest if not o['gesetzt']])
    SB = D.get('sonderbauten') or []; SOLL = collections.Counter(dict(rathaus=1, tankstelle=1, wache=1, klinik=1, club=1, supermarkt=4, autohaendler=1, fitness=1))
    eig = collections.Counter(g['laden']['s'] for g in GEB if g['laden'] and g['laden'].get('eigenbau') and g['eingang']); dop = [g['laden']['s'] for g in GEB if g['laden'] and not g['laden'].get('eigenbau') and g['laden']['s'] in SOLL]
    klein = [s_['s'] for s_ in SB if s_['front_m'] * s_['tiefe_m'] < (150 if s_['s'] == 'tankstelle' else 600)]; ohnehof = [s_['s'] for s_ in SB if not s_['hof']]
    zeile('O8', 'Sonderbauten: Rathaus, Tankstelle, Wache, Klinik, Club, 4 Supermärkte, Autohändler, großes Fitnessstudio haben ein eigenes Gebäude mit Eingang und eigener Fläche (mindestens 600 m² Grundfläche, Tankstelle 150 m² plus Dach)',
          '%d von %d gesetzt · Grundflächen %s · zusätzlich in normalem Haus: %d · zu klein: %d · ohne Freifläche: %d' % (sum(min(eig[k], v) for k, v in SOLL.items()), sum(SOLL.values()),
          ', '.join('%s %d m²' % (s_['s'], s_['front_m'] * s_['tiefe_m']) for s_ in SB), len(dop), len(klein), len(ohnehof)), all(eig[k] >= v for k, v in SOLL.items()) and not dop and not klein and not ohnehof)
    BR = D.get('blockrand') or dict(anteil=0, moeglich=0)
    zeile('A23', 'Blockrand: In Altbau, Kern, Mitte und einfachem Wohnen steht an mindestens 75 % der Straßenfront ein Haus', '%.0f %% von %d Feldern Front' % (BR['anteil'] * 100, BR['moeglich']), BR['anteil'] >= .75)

    # ---- vor dem Sperren (12.11., 3:52): Einbahn (S11, S19), Längsschnitt (S21), ebene Kreuzungen (S22), Sichtlinien (H6, O1), Belegung (Z3)
    import heapq
    LEN = {k['id']: k['laenge'] for k in KA}; tot = sum(LEN.values()); ein = [k for k in KA if k.get('einbahn')]
    nb = collections.defaultdict(list); rb = collections.defaultdict(list)
    for k in KA:
        nb[k['a']].append((k['b'], k['laenge'])); rb[k['b']].append(k['a'])
        if not k.get('einbahn'): nb[k['b']].append((k['a'], k['laenge'])); rb[k['a']].append(k['b'])
    def _reich(start, G):
        s = {start}; st = [start]
        while st:
            for n in G[st.pop()]:
                n = n[0] if isinstance(n, tuple) else n
                if n not in s: s.add(n); st.append(n)
        return s
    k0 = KA[0]['a']; allek = set(arme); hin = _reich(k0, nb); zur = _reich(k0, rb)
    def _weg(a, b, grenze):
        Dd = {a: 0}; Hq = [(0, a)]
        while Hq:
            d, k = heapq.heappop(Hq)
            if k == b: return d
            if d > Dd.get(k, 1e9) or d > grenze: continue
            for n, l_ in nb[k]:
                if d + l_ < Dd.get(n, 1e9): Dd[n] = d + l_; heapq.heappush(Hq, (d + l_, n))
        return None
    umweg = [(_weg(k['b'], k['a'], 600) or 9999) for k in ein]; weit = [k for k, u in zip(ein, umweg) if u > 400]
    zeile('S11', 'Einbahnstraßen: jeder Knoten bleibt von jedem aus erreichbar; der Weg zurück zum Anfang einer Einbahnstraße ist höchstens 400 Felder (1,2 km) lang',
          '%d Einbahn-Kanten · nicht erreichbar %d · kein Rückweg %d · längster Rückweg %d Felder (Mittel %d)' % (len(ein), len(allek - hin), len(allek - zur), max(umweg or [0]), sum(umweg) / max(1, len(umweg))),
          hin >= allek and zur >= allek and not weit, [ED[k['id']]['p'][len(ED[k['id']]['p']) // 2] for k in weit])
    ant = sum(LEN[k['id']] for k in ein) / tot; zwei = sum(LEN[k['id']] for k in KA if k['spuren'] >= 2 and not k.get('einbahn')) / tot
    zeile('S19', 'Einbahnstraßen: 15–25 % der Netzlänge (Anteil 2 + 2 und 1 + 1 misst das Spurnetz, tools/spurnetz.py)', 'Einbahn %.0f %% der Netzlänge' % (ant * 100), .15 <= ant <= .25)
    knick = []; kmax = 0
    for k, e in zip(KA, ED):
        z = k.get('z') or []; s_ = k['z_schritt'] * FM; gr = [(z[i + 1] - z[i]) / s_ * 100 for i in range(len(z) - 1)]
        for i in range(len(gr) - 1):
            w_ = abs(gr[i + 1] - gr[i]); kmax = max(kmax, w_)
            if w_ > 6.05: knick.append(e['p'][min(len(e['p']) - 1, (i + 1) * len(e['p']) // max(1, len(z)))]); break
    zeile('S21', 'Kuppen und Senken ausgerundet: Steigungswechsel je Wegknoten höchstens 6 Prozentpunkte', '%d Kanten mit Knick · größter Wechsel %.1f Punkte' % (len(knick), kmax), not knick, knick)
    schief = []; smax = 0
    for kn, A in arme.items():
        if len(A) < 3 or 'z' not in KN[kn]: continue
        for k in A:
            z = k.get('z') or []
            if len(z) < 2: continue
            z1 = z[1] if k['a'] == kn else z[-2]; z0 = z[0] if k['a'] == kn else z[-1]; g_ = abs(z1 - z0) / (k['z_schritt'] * FM) * 100; smax = max(smax, g_)
            if g_ > 4.05: schief.append((KN[kn]['x'], KN[kn]['y'])); break
    zeile('S22', 'Kreuzungen liegen eben: Gefälle auf den ersten 12 m jedes Arms höchstens 4 %', '%d von %d Kreuzungen und Einmündungen steiler · größter Wert %.1f %%' % (len(schief), sum(1 for A in arme.values() if len(A) >= 3), smax), not schief, schief)
    # Sichtlinien: Gelände und Häuser als Höhenfeld; Auge und Ziel 1,7 m über dem Boden
    GZ = np.array(GL['z'], float).reshape(GL['h'], GL['w']) * (.1 if GL.get('einheit', 'dm') == 'dm' else 1); BO = ndimage.zoom(GZ, GL['raster'], order=1)[:H, :W]
    if BO.shape != (H, W): BO = np.pad(BO, ((0, H - BO.shape[0]), (0, W - BO.shape[1])), mode='edge')
    OB = BO.copy(); hm = Image.new('F', (W, H), 0); gd_ = ImageDraw.Draw(hm)
    for hs, gb_ in sorted(zip(D['haus'], GEB), key=lambda q: q[1].get('hoehe_m') or 0):
        if gb_['art'] == 'damm': continue
        gd_.polygon([(q[0], q[1]) for q in hs['p']], fill=float((gb_.get('z_m') or hs.get('z') or 0) + (gb_.get('hoehe_m') or hs['h'] * 3.2)))
    hm = np.array(hm); OB = np.maximum(OB, hm); strasse = (t == T['ROAD']) | (t == T['BRIDGE'])
    def _los(x0, y0, h0, x1, y1, h1):                          # freie Sicht von (x0,y0,h0) nach (x1,y1,h1)?
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        if n < 3: return True
        f = np.linspace(0, 1, n)[1:-1]; xs = np.clip((x0 + (x1 - x0) * f).astype(int), 0, W - 1); ys = np.clip((y0 + (y1 - y0) * f).astype(int), 0, H - 1)
        return bool((OB[ys, xs] <= h0 + (h1 - h0) * f + .3).all())
    Wk2 = D.get('werk') or {}; sch = Wk2.get('schornstein')
    if sch:
        sx, sy = sch['x'], sch['y']; sh = float(BO[int(sy), int(sx)]) + sch['h_m'] - 1; sicht = collections.Counter(); naechst = {}
        for k, e in zip(KA, ED):
            if k['kl'] not in ('haupt', 'schnell', 'sammel'): continue
            for q in e['p'][::3]:
                x, y = q[0], q[1]
                if not (0 <= x < W and 0 <= y < H): continue
                if _los(x, y, float(BO[int(y), int(x)]) + 1.7, sx, sy, sh): sicht[(k['n'], k['kl'])] += 1; d_ = hyp(x - sx, y - sy) * FM; naechst[k['n']] = max(naechst.get(k['n'], 0), d_)
        hs_ = sorted({n for (n, kl), c in sicht.items() if kl in ('haupt', 'schnell') and c >= 3})
        zeile('O1', 'Schornstein des Kesselhauses ist von mindestens drei Hauptstraßen aus zu sehen (Sichtlinie über Gelände und Häuser)', '%d Hauptstraßen: %s · dazu Sammelstraßen: %s · weiteste Sicht %d m' % (
            len(hs_), ', '.join(hs_) or '–', ', '.join(sorted({n for (n, kl), c in sicht.items() if kl == 'sammel' and c >= 3})) or '–', max(naechst.values() or [0])), len(hs_) >= 3)
    # H6 (Fassung 12.11., 4:23, Entscheidung „a) Dein Vorschlag“): Sicht die eigene Straße entlang. Vom Messpunkt (alle 6 Felder) geradeaus in beide Richtungen: so weit die
    # Gerade auf der Fahrbahn bleibt (Knick und Querbau beenden sie) und der Punkt 1,7 m über der Fahrbahn vom Auge (1,7 m) aus zu sehen ist (Kuppe beendet sie).
    #   H6  Wohnstraßen und Gassen: höchstens 250 m.
    #   H6b Hauptachsen (schnell, haupt, sammel) dürfen lang sein; wo die Sicht endet, steht ein Blickfang (Haus oder Bauwerk ab 6 m in den nächsten 180 m geradeaus)
    #       oder die Straße verlässt die Karte (Anschluss an einen späteren Stadtteil mit Skyline). Die Sichtweite selbst begrenzt der Motor (Dunst, Detailstufen; Phase 2).
    RW = 520; dd_ = np.arange(1, RW + 1, dtype=float); gmax = (0, 0, 0, ''); npk = 0; wlang = []; achsen = {}
    def _dicht(p, s):
        out = []; rest = 0.0
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            L_ = hyp(x1 - x0, y1 - y0)
            if L_ < 1e-6: continue
            d = rest
            while d < L_: out.append((x0 + (x1 - x0) * d / L_, y0 + (y1 - y0) * d / L_, (x1 - x0) / L_, (y1 - y0) / L_)); d += s
            rest = d - L_
        return out
    for k, e in zip(KA, ED):
        klein = k['kl'] in ('wohn', 'gasse')
        for (x, y, tx, ty) in _dicht([(q[0], q[1]) for q in e['p']], 6.0):
            if not (2 <= x < W - 2 and 2 <= y < H - 2): continue
            npk += 1; auge = float(BO[int(y), int(x)]) + 1.7
            for sg in (1, -1):
                X = x + tx * sg * dd_; Y = y + ty * sg * dd_; inn = (X >= 0) & (X < W) & (Y >= 0) & (Y < H); xi = np.clip(X.astype(int), 0, W - 1); yi = np.clip(Y.astype(int), 0, H - 1)
                auf = inn & strasse[yi, xi]; ab = np.nonzero(~auf)[0]; ende = int(ab[0]) if len(ab) else RW          # erste Stelle neben der Fahrbahn
                if ende < 2: continue
                hind = (OB[yi[:ende], xi[:ende]] - auge) / (dd_[:ende] * FM); vor = np.concatenate([[-1e9], np.maximum.accumulate(hind)[:-1]])
                ziel = (BO[yi[:ende], xi[:ende]] + 1.7 - auge) / (dd_[:ende] * FM); s_ = np.nonzero(ziel >= vor - 1e-6)[0]
                if not len(s_): continue
                w_ = float(dd_[s_[-1]]) * FM
                if w_ > gmax[0]: gmax = (w_, x, y, k['n'] or k['kl'])
                if w_ <= 250: continue
                if klein: wlang.append((w_, x, y)); continue
                j = int(s_[-1]); rand = not inn[min(RW - 1, ende)] if ende < RW else True; j2 = min(RW, j + 60)
                fang = bool(((OB[yi[j:j2], xi[j:j2]] - BO[yi[j:j2], xi[j:j2]]) >= 6).any()) if j2 > j else False
                art = 'Blickfang' if fang else 'Kartenrand' if (rand or not inn[min(RW - 1, j + 60)]) else 'offen'
                a_ = achsen.setdefault(k['n'] or k['kl'], dict(m=0, offen=[], arten=collections.Counter())); a_['m'] = max(a_['m'], w_); a_['arten'][art] += 1
                if art == 'offen': a_['offen'].append((w_, float(X[j]), float(Y[j])))
    # Entscheidung 12.11., 4:33: Die 250-m-Grenze ist gestrichen; weite Sicht ist gewollt, die Sichtweite begrenzt der Motor (Phase 2, „sofern es stabil läuft").
    # H6 bleibt als Messwert. H6b liefert die Liste der Stellen, an denen eine lange Achse ohne Blickfang endet – Aufgabe für den Inhalt (Landmarken), kein Fehler der Karte.
    off = {n: a_ for n, a_ in achsen.items() if a_['offen']}
    zeile('H6', 'Sicht die Straße entlang (Messwert; keine Grenze mehr, die Sichtweite begrenzt der Motor)', 'längste freie Sicht %d m (%s) · %d Achsen über 250 m: %s · Wohnstraßen: %d Messpunkte über 250 m, längste %d m' % (
        gmax[0], gmax[3], len(achsen), ', '.join('%s %d m' % (n, a_['m']) for n, a_ in sorted(achsen.items(), key=lambda q: -q[1]['m'])), len(wlang), max([w for w, _, _ in wlang] or [0])), None)
    BLICK = []
    for n, a_ in sorted(off.items(), key=lambda q: -q[1]['m']):
        gr = []                                                  # Stellen im Abstand unter 30 Feldern sind derselbe Blickfang
        for w_, x, y in sorted(a_['offen'], reverse=True):
            if not any(hyp(x - q[1], y - q[2]) < 30 for q in gr): gr.append((w_, x, y))
        BLICK += [dict(achse=n, sicht_m=int(w_), x=round(x, 1), y=round(y, 1)) for w_, x, y in gr[:3]]
    json.dump(dict(hinweis='Stellen, an denen der Blick eine lange Achse entlang ins Leere läuft. Hier gehört später ein Blickfang hin (Landmarke, Turm, Kran, Reklame, Querbau). Liste für den Inhalt, kein Fehler der Karte.', stellen=BLICK),
              open(os.path.join(ORDNER, 'blickfaenge.json'), 'w'), indent=1, ensure_ascii=False)
    zeile('H6b', 'Blickfänge (Liste für den Inhalt): Stellen, an denen eine lange Achse ohne Blickfang endet', '%d Stellen an %d Achsen → blickfaenge.json' % (len(BLICK), len(off)), None)
    LD = [g for g in GEB if g['laden']]
    zeile('O9', 'Jeder Laden und Ort hat die Vorgabe „eigene Form, eigenes Design, eigener Innenraum"', '%d von %d Läden mit Vorgabe · davon Filialen einer Kette (Grundbild der Marke, leichte Unterschiede je Filiale): %d' % (
        sum(1 for g in LD if (g['laden'].get('design') or {}).get('innen') == 'eigen'), len(LD), sum(1 for g in LD if (g['laden'].get('design') or {}).get('kette'))), all((g['laden'].get('design') or {}).get('innen') == 'eigen' for g in LD))
    bp_ = os.path.join(ORDNER, 'belegung.json'); zp_ = os.path.join(ORDNER, 'stufe2b.json')
    if os.path.exists(bp_) and os.path.exists(zp_):
        BL = json.load(open(bp_)); ZO = json.load(open(zp_))['zonen']
        ohne = [z for z in ZO if str(z['nr']) not in BL['zonen'] or BL['zonen'][str(z['nr'])]['gang'] not in BL['gaenge']]
        halb = [g for g, v in BL['gaenge'].items() if any(len((v.get(tag) or {}).get(sp, [])) != 12 for tag in ('werktag', 'wochenende') for sp in ('leute', 'autos', 'gruppen', 'klassen'))]
        zeile('Z3', 'Jede Zone hat eine Belegungstabelle: Werktag und Wochenende, je 12 Zeitfenster (Leute, Autos, Gruppen)', '%d Zonen · ohne Tabelle %d · Gegendarten %d, unvollständig %d' % (len(ZO), len(ohne), len(BL['gaenge']), len(halb)),
              not ohne and not halb, [z['mitte'] for z in ohne])
    else: zeile('Z3', 'Jede Zone hat eine Belegungstabelle', 'belegung.json oder stufe2b.json fehlt neben der Karte', False)

print('\n=== STADT-PRÜFUNG: %s (%d × %d Felder, 1 Feld = %d m) ===' % (D['name'], W, H, FM))
for e in ERG: print('%-7s %-12s %s\n          %s' % (e['nr'], {True: 'passt', False: 'PASST NICHT', None: 'Hinweis'}[e['ok']], e['regel'], e['wert']))
nok = sum(1 for e in ERG if e['ok'] is False)
print('\n%d Regeln geprüft · %d passen nicht' % (len(ERG), nok))
if os.sep + 'presets' + os.sep in os.path.abspath(ORDNER) + os.sep: print('(Preset: nur gelesen, kein Bericht geschrieben – Fehler F26)'); sys.exit(1 if nok else 0)
json.dump(dict(stadt=D['name'], ergebnis=ERG), open(ORDNER + '/bericht.json', 'w'), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o))
if MARK:
    S = 3; im = Image.open(ORDNER + '/grundriss.png').convert('RGB'); g = ImageDraw.Draw(im)
    for nr, x, y in MARK: g.ellipse([x * S - 12, y * S - 12, x * S + 12, y * S + 12], outline=(255, 0, 0), width=4); g.text((x * S + 14, y * S - 8), nr, fill=(255, 0, 0))
    im.save(ORDNER + '/pruef2.png')
