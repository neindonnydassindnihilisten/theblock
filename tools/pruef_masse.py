#!/usr/bin/env python3
# THE BLOCK – Maßvergleich Karte gegen Welt für jedes Bauwerk (Auftrag 13.11.2026, 16:37). Fragt für alles, was die Welt aus der Karte baut:
# Ist es da, liegt es am richtigen Ort, hat es die Maße der Karte (Breite, Länge, Höhe)? Liest Karte (art/karte2) und gebaute Spieldatei.
# Aufruf: python3 tools/pruef_masse.py [spieldatei] [kartenordner]   → Bericht, art/karte2/pruef-masse.json. Rückgabewert 0 (Bericht).
import sys, os, json, math, io, base64
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import numpy as np
from PIL import Image
import welt_lesen as WL
DATEI = sys.argv[1] if len(sys.argv) > 1 else 'dist/der-block-welt.html'; ORD = sys.argv[2] if len(sys.argv) > 2 else 'art/karte2'
D = WL.laden(DATEI); W = WL.Welt(D); B = json.load(open(ORD + '/block.json')); M = float(B['massstab']); A = D['arten']
ERG = []; FEHLER = 0
def zeile(nr, was, soll, ist, ok, bsp=()):
    global FEHLER
    FEHLER += 0 if ok else 1; ERG.append(dict(nr=nr, was=was, soll=soll, ist=ist, ok=ok, bsp=list(bsp)[:6]))
    print('%-4s %-6s %-58s soll: %-28s ist: %s' % (nr, 'ok' if ok else 'FALSCH', was, soll, ist)); [print('             ' + b) for b in list(bsp)[:6]]
koerper = {}
for h in D['haus']: koerper.setdefault(A[h['a']], []).append(h)
def mitte(P): return (sum(q[0] for q in P) / len(P), sum(q[1] for q in P) / len(P))

# M1 Häuser: jedes Haus der Karte genau einmal, gleicher Umriss, gleiche Höhe und Fußboden
G = {g['nr']: g for g in B['gebaeude']}; welt = {h['nr']: h for h in D['haus'] if h['nr'] < 100000}
fehlt = [h['nr'] for h in B['haus'] if h['nr'] not in welt]; umriss = []; hoch = []; fuss = []
for h in B['haus']:
    w = welt.get(h['nr'])
    if not w: continue
    if len(w['p']) != len(h['p']) or max(abs(a[0] - b[0] * M) + abs(a[1] - b[1] * M) for a, b in zip(w['p'], h['p'])) > .05: umriss.append(h['nr'])
    if h['art'] != 'damm' and abs(w['h'] - G[h['nr']]['hoehe_m']) > .05: hoch.append((h['nr'], w['h'], G[h['nr']]['hoehe_m']))
    if abs(w['z'] - h['z']) > .05:                       # Ausnahme (Karte V1, 13.11.): Fußboden = Boden vor der Tür + 15 cm, wenn die Karte dort eine Stufe über 0,35 m hätte
        e_ = G[h['nr']].get('eingang'); gd = float(W.hoehe(np.array([(e_['x'] + .5) * M]), np.array([(e_['y'] + .5) * M]))[0]) if e_ else None
        if gd is None or abs(w['z'] - (gd + .15)) > .06 or abs(h['z'] - gd) <= .35: fuss.append(h['nr'])
zeile('M1', 'Häuser: da, Umriss, Höhe, Fußboden wie in der Karte', '%d Häuser' % len(B['haus']), '%d da · Umriss anders %d · Höhe anders %d · Fußboden anders %d' % (len(B['haus']) - len(fehlt), len(umriss), len(hoch), len(fuss)),
      not fehlt and not umriss and not hoch and not fuss, ['fehlt Nr. %s' % n for n in fehlt[:3]] + ['Höhe Nr. %s: Welt %.1f, Karte %.1f' % x for x in hoch[:3]])
# M1b Fernbahn-Damm: Krone auf Gleishöhe (die Welt hebt die Damm-Stücke an) – Höhe nur nach oben verändert
dm = [h for h in D['haus'] if h['nr'] < 100000 and A[h['a']] == 'damm']; runter = [h['nr'] for h in dm if h['h'] + .05 < G[h['nr']]['hoehe_m']]
zeile('M1b', 'Fernbahn-Damm: Stücke nur angehoben, nie niedriger als in der Karte', '%d Stücke' % len(dm), '%d niedriger' % len(runter), not runter)

# M2 Straßenbrücken: Platte so breit wie Fahrbahn und Gehweg der Straße, auf der sie liegt (Straße = nächste Linie der Karte zur Mitte der Platte)
br = []
for b_ in D['bruecken']:
    P = b_['p']; mx, mz = P[len(P) // 2][0] / M, P[len(P) // 2][1] / M; best = (1e9, None)
    for e in B['vec']['edges']:
        for p0, p1 in zip(e['p'], e['p'][1:]):
            dx, dz = p1[0] - p0[0], p1[1] - p0[1]; l2 = dx * dx + dz * dz or 1; t = max(0, min(1, ((mx - p0[0]) * dx + (mz - p0[1]) * dz) / l2)); d = math.hypot(p0[0] + t * dx - mx, p0[1] + t * dz - mz)
            if d < best[0]: best = (d, e)
    br.append((b_['n'], (best[1]['w'] + 2 * best[1]['sw']) * M, b_['hw'] * 2))
zeile('M2', 'Straßenbrücken: Breite der Platte = Fahrbahn + Gehwege', ', '.join('%s %.0f m' % (n, s_) for n, s_, i in br), ', '.join('%s %.1f m' % (n, i) for n, s_, i in br),
      bool(br) and all(abs(i - s_) < .5 for n, s_, i in br))

# M3 Straßen im Boden: gezeichnete Fahrbahn- und Gehwegbreite quer zu jeder Straße (Mitte jedes Abschnitts) wie in der Karte
bb = D['boden']; im = np.array(Image.open(io.BytesIO(base64.b64decode(bb['src'].split(',', 1)[1]))).convert('RGB')).astype(np.float32); BS, K = bb['s'], bb['k']
def bodenwerte(xm, zm):     # bilinear wie der Grafikchip: R = Abstand zur Fahrbahnkante, G = zur Gehwegkante (Meter)
    u = xm / M * BS - .5; v = zm / M * BS - .5; i = int(math.floor(u)); j = int(math.floor(v)); a = u - i; b = v - j; H_, W_ = im.shape[:2]
    def px(jj, ii): return im[min(max(jj, 0), H_ - 1), min(max(ii, 0), W_ - 1)]
    c = px(j, i) * (1 - a) * (1 - b) + px(j, i + 1) * a * (1 - b) + px(j + 1, i) * (1 - a) * b + px(j + 1, i + 1) * a * b
    return (c[0] - 128) / K, (c[1] - 128) / K
ab = []; n3 = 0
KNOT = np.array([(k['x'], k['y']) for k in B['netz']['knoten']])
for e in B['vec']['edges']:
    P = e['p']; soll_f, soll_g = e['w'] * M, e['sw'] * M
    for p0, p1 in zip(P, P[1:]):
        l = math.dist(p0, p1)
        if l < 4: continue
        mx, mz = (p0[0] + p1[0]) / 2 * M, (p0[1] + p1[1]) / 2 * M; tx, tz = (p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l
        if W.feldtyp(np.array([mx]), np.array([mz]))[0] in (0, 4, 9) or not np.isnan(W.deck(np.array([mx]), np.array([mz]))[0]): continue      # außerhalb, Wasser, Brücke: dort zeigt der Boden, was darunter liegt
        if np.hypot(KNOT[:, 0] * M - mx, KNOT[:, 1] * M - mz).min() < 30: continue      # an Kreuzungen weitet sich die Fläche – dort nicht messen
        n3 += 1; seiten = []
        for sd in (-1, 1):                 # von der Mitte nach außen: erst bis zur Fahrbahnkante, dann bis zur Gehwegkante
            o = 0.0
            while o < 40 and bodenwerte(mx - tz * o * sd, mz + tx * o * sd)[0] > 0: o += .05
            f_ = o
            while o < 60 and bodenwerte(mx - tz * o * sd, mz + tx * o * sd)[1] > 0: o += .05
            seiten.append((f_, o - f_))
        fb = seiten[0][0] + seiten[1][0]
        if abs(fb - soll_f) > .75 or any(g_ < soll_g - .5 for _, g_ in seiten): ab.append((e['n'] or e['kl'], round(mx / M), round(mz / M), fb, soll_f, seiten[0][1], seiten[1][1], soll_g))
zeile('M3', 'Straßen im Boden: Fahrbahn ±0,75 m, kein Gehweg schmaler als in der Karte (abseits der Kreuzungen; breiter, wo ein Platz anschließt)', '%d Querschnitte' % n3, '%d weichen ab' % len(ab), not ab,
      ['%s bei %d,%d: Fahrbahn %.1f m (Karte %.1f), Gehwege %.1f / %.1f m (Karte je %.1f)' % a for a in ab[:6]])

# M4 Hochbahn: Platte entlang der ganzen Trasse, Breite wie in der Karte; Stationen am Ort der Karte
hb = koerper.get('hochbahn', []); bp = [q for q in B['bahn']['p'] if 0 <= q[0] < B['w'] and 0 <= q[1] < B['h']]
breite = [math.dist(h['p'][0], h['p'][3]) for h in hb]; soll_b = float(B['bahn']['w']) * M
zeile('M4', 'Hochbahn: ein Stück je Trassenabschnitt, Breite wie in der Karte', '%d Stücke, %.1f m' % (len(bp) - 1, soll_b), '%d Stücke, %.1f–%.1f m' % (len(hb), min(breite), max(breite)),
      len(hb) == len(bp) - 1 and all(abs(b_ - soll_b) < .3 for b_ in breite))
st = [n for n in D['namen'] if n[0].startswith('Hochbahn ')]; weg = []
for s in B['bahn'].get('bhf', []):
    t = next((n for n in st if n[0] == 'Hochbahn ' + s['n']), None)
    if not t or math.hypot(t[1] - s['x'] * M, t[2] - s['y'] * M) > 1: weg.append(s['n'])
zeile('M4b', 'Hochbahn-Stationen am Ort der Karte (±1 m)', '%d' % len(B['bahn'].get('bhf', [])), '%d daneben' % len(weg), not weg, weg)
bs = koerper.get('bahnsteig', []); zeile('M4c', 'Bahnsteige: zwei je Station', '%d' % (2 * len(B['bahn'].get('bhf', []))), '%d' % len(bs), len(bs) == 2 * len(B['bahn'].get('bhf', [])))

# M5 Mauer am Werk: Länge, Höhe über dem Boden, Toröffnung
Wk = B.get('werk') or {}; Mw = Wk.get('mauer')
if Mw:
    ms = koerper.get('mauer', []); lang = sum(max(math.dist(h['p'][0], h['p'][1]), math.dist(h['p'][1], h['p'][2])) for h in ms)
    rest_n = sum(1 for m_ in Wk.get('mauern', []))
    haupt = [h for h in ms if abs((h['z'] + h['h']) - max(W.hoehe(np.array([q[0]]), np.array([q[1]]))[0] for q in h['p']) - Mw['h_m']) < .05]
    pf = koerper.get('pfeiler', []); luecke = math.dist(mitte(pf[0]['p']), mitte(pf[1]['p'])) if len(pf) == 2 else 0
    lang_h = sum(max(math.dist(h['p'][0], h['p'][1]), math.dist(h['p'][1], h['p'][2])) for h in haupt)
    zeile('M5', 'Mauer am Werk: Länge der vollen Mauer, Höhe über dem höheren Boden, Tor', '%d m, %.1f m hoch, Tor %.0f m' % (Mw['laenge_m'], Mw['h_m'], Mw['tor']['breite_m']),
          '%.0f m (ohne Überlappung an den Stoßstellen) in %d Stücken genau %.1f m hoch, Pfeilerabstand %.1f m; dazu %d Mauerreste' % (lang_h - Mw.get('dicke_m', .4) * (len(Mw['p']) - 1), len(haupt), Mw['h_m'], luecke, rest_n),
          abs(lang_h - Mw.get('dicke_m', .4) * (len(Mw['p']) - 1) - Mw['laenge_m']) < Mw['laenge_m'] * .02 and abs(luecke - Mw['tor']['breite_m']) < 1.5)
# M6 Dinge der Karte als Körper: Haltestellen, Telefone, Sonderbauten
hs = koerper.get('wartehaus', []); zeile('M6', 'Haltestellen: ein Wartehäuschen (4 Teile) je Haltestelle', '%d' % len(B['netz'].get('haltestellen', [])), '%d' % (len(hs) // 4), len(hs) == 4 * len(B['netz'].get('haltestellen', [])))
ph = [o for o in B.get('obj', []) if o['k'] == 'phone']; tz_ = koerper.get('telefon', [])
zeile('M6b', 'Telefone: eine Zelle je Telefon der Karte', '%d' % len(ph), '%d' % len(tz_), len(ph) == len(tz_))
leer = []
for sb in B.get('sonderbauten', []):
    cx, cz = mitte([(q[0] * M, q[1] * M) for q in sb['bau']])
    treffer = [h for h in D['haus'] if h['nr'] < 100000 and min(q[0] for q in h['p']) <= cx <= max(q[0] for q in h['p']) and min(q[1] for q in h['p']) <= cz <= max(q[1] for q in h['p'])]
    if not treffer: leer.append(sb['n'])
zeile('M6c', 'Sonderbauten: an der Stelle der Karte steht ein Haus', '%d' % len(B.get('sonderbauten', [])), '%d ohne Haus' % len(leer), not leer, leer)
# M7 Markierungen: ein Zebrastreifen je Übergang ohne Ampel, eine Furt je Übergang mit Ampel
Z = D['mark']['z']; zebra = sum(1 for i in range(0, len(Z), 7) if Z[i + 5] == 0); furt = len(Z) // 7 - zebra; U = B['netz']['uebergaenge']
zeile('M7', 'Übergänge: Zebra ohne Ampel, Furt mit Ampel', '%d Zebra, %d Furt' % (sum(1 for u in U if not u['ampel']), sum(1 for u in U if u['ampel'])), '%d Zebra, %d Furt' % (zebra, furt),
      zebra == sum(1 for u in U if not u['ampel']) and furt == sum(1 for u in U if u['ampel']))
# M8 Wasser: jedes Wasserfeld der Karte ist in der Welt Wasser (Bodenart)
T2 = np.repeat(np.repeat(W.T, BS, 0), BS, 1); wb = im[:, :, 2] == 4
anders = int((wb != (T2 == 4)).sum()); unter_bruecke = int((wb & np.isin(T2, (1, 2, 9))).sum())     # unter hohen Platten zeigt der Boden, was darunter liegt (seit „Boden formen“ auch unter neuen Brücken auf Straßenfeldern)
zeile('M8', 'Wasser: jedes Wasserfeld der Karte ist Wasser; dazu nur Brückenfelder unter hohen Platten', '%d Bildpunkte, Rest nur unter Brücken' % int((T2 == 4).sum()),
      '%d anders, davon %d Wasser unter Brücken' % (anders, unter_bruecke), anders == unter_bruecke)
# M9 Läden (Karte V1, Stück 3): jeder Laden der Karte hat an seiner Tür eine Front (Sonderbauten: ein Schild) mit seinem Namen;
#    Front höchstens 4 m neben der Tür (Türfeld liegt vor der Wand), nach außen gewandt (Türfeld vor der Front; die Türrichtung ax/ay der Karte passt an 7 Läden nicht zur Lage), Unterkante am Boden (−1,0 … +0,2 m; am Hang folgt sie dem tiefsten Punkt unter der Front), Bild nicht verzerrt (Breite : Höhe = Bildanteil · 2)
if 'laeden' in D:
    LD = D['laeden']; FR = {f[10]: f for f in LD['fronten']}; SC = {}
    for s_ in LD['schilder']: SC.setdefault(s_[8], []).append(s_)
    SONDER = {'rathaus', 'klinik', 'wache', 'club', 'tankstelle', 'autohaendler', 'fitness'}; fehl9 = []; n9 = 0; abw9 = []
    for g in B['gebaeude']:
        l = g.get('laden')
        if not l: continue
        n9 += 1; e = g.get('eingang') or {}; px, pz = (e.get('x', 0) + .5) * M, (e.get('y', 0) + .5) * M; nm = (l.get('marke') or '').strip()
        if l['s'] in SONDER:
            s_ = SC.get(g['nr'])
            if (nm or g.get('name')) and not s_: fehl9.append('%d %s: kein Schild' % (g['nr'], l['s'])); continue
            continue
        f = FR.get(g['nr'])
        if not f: fehl9.append('%d %s: keine Front' % (g['nr'], l['s'])); continue
        _, x0, z0, x1, z1, y0, y1, u0, u1 = f[:9]; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; br = math.hypot(x1 - x0, z1 - z0); hh = y1 - y0
        nx, nz = -(z1 - z0) / br, (x1 - x0) / br                                     # links → rechts von außen = (nz, -nx) ⇒ außen = (−dz, dx)
        if math.hypot(cx - px, cz - pz) > 4.0: fehl9.append('%d %s: Front %.1f m neben der Tür' % (g['nr'], l['s'], math.hypot(cx - px, cz - pz)))
        if (px - cx) * nx + (pz - cz) * nz < -.3: fehl9.append('%d %s: Tür liegt hinter der Front (Front zeigt nicht nach außen zur Tür)' % (g['nr'], l['s']))
        if (e.get('ax') or e.get('ay')) and nx * e['ax'] + nz * e['ay'] < .5: abw9.append(g['nr'])
        gb = float(W.boden(np.array([cx + nx * .6]), np.array([cz + nz * .6]))[1][0])
        if not (-1.0 <= y0 - gb <= .2): fehl9.append('%d %s: Unterkante %.2f m über dem Boden' % (g['nr'], l['s'], y0 - gb))
        if abs(br / hh - (u1 - u0) * 2) > .02: fehl9.append('%d %s: Bild verzerrt' % (g['nr'], l['s']))
        if nm and not any(LD['namen'][s_[0]][0] == nm for s_ in SC.get(g['nr'], [])): fehl9.append('%d %s: Name „%s“ fehlt' % (g['nr'], l['s'], nm))
    zeile('M9', 'Läden: Front (Sonderbau: Schild) an der Tür, nach außen, am Boden, Name, unverzerrt', '%d Läden' % n9, '%d Fehler; Hinweis: an %d Läden zeigt die Türrichtung der Karte (ax, ay) nicht zur Wand, an der das Türfeld liegt – Front folgt dem Türfeld' % (len(fehl9), len(abw9)), not fehl9, fehl9)
json.dump(dict(datei=DATEI, falsch=FEHLER, ergebnis=ERG), open(ORD + '/pruef-masse.json', 'w'), ensure_ascii=False, indent=1)
print('\n%d von %d Vergleichen FALSCH' % (FEHLER, len(ERG)))
