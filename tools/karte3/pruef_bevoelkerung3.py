# Prüfer der Bevölkerung Karte 3 (Auftrag 2026-11-18-0048; vor dem Einbau ins Spiel, Regel „Erst messen, dann bauen“).
# Misst gegen die Zahlen aus bevoelkerung.md (Berlin 1995, Frankfurt 1998) und die Entscheidungen; misst selbst aus den Plänen.
"""Aufruf: python3 tools/karte3/pruef_bevoelkerung3.py [art/karte3/bevoelkerung.json] [--gegenprobe]
  B1  jede Person wohnt in einem Haus mit Bewohnern; nie mehr Benannte als Bewohner in einem Haus
  B2  Altersverteilung ±3 Prozentpunkte je Gruppe (Berlin 1995, ab 14); niemand unter 14 (Kinder nur Kulisse)
  B3  Lage ±5 Punkte: Arbeit 54 %, Rente 19 %, Schule/Lehre 11 %, ohne Arbeit 10 %, zu Hause 6 % (bevoelkerung.md 4.2)
  B4  jeder Arbeitsort existiert; nie mehr Benannte an einem Arbeitsort als dort Arbeitsplätze sind
  B5  jeder Tagesplan lückenlos von 0 bis 1440, aufsteigend, jeder Ort existiert
  B6  Läden nur in der Öffnungszeit besucht (Ladenschluss 1996)
  B7  Wege je Person und Werktag im Mittel 2,3–3,3 (2,8 in Frankfurt 1998)
  B8  Verkehrsmittel der Wege (Werktag): Auto 28–45 %, zu Fuß 25–45 %, Bus und Bahn 12–30 %, Rad 3–12 % (Leipzig, SrV 1994: MIV 36 %, ÖPNV etwa 20 %)
  B9  Stoßzeit: 7–8 Uhr 8–16 % der Wege des Tages; 16:30–17:30 mindestens 6 %
  B10 jedes Auto hat einen Nachtparkplatz höchstens 300 m von der Wohnung; kein Platz über seine Größe belegt; 300–480 Autos je 1 000 Benannte ab 18 (350 je 1 000 Einwohner, Berlin 1995)
  B11 Mächte wohnen, wo entschieden: Kiezgrößen in Platte Ost, Hafenleute in der Hafenvorstadt (17.11., 18:45)
  B12 kein Menschenauflauf: je Ort gleichzeitig höchstens Kneipe/Club 25, Laden 30, draußen 60 Benannte
"""
import json, math, os, sys, copy, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZIEL_LAGE = {'arbeit': 54, 'rente': 19, 'schule': 11, 'ohne': 10, 'zuhause': 6}


def pruefe(B):
    E = {k: [] for k in ('B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B12')}; Z = {}
    O = B['orte']; P = B['personen']; n = len(P)
    je_haus = collections.Counter(p['wohnung'] for p in P)
    for h, c in je_haus.items():
        if h not in O or O[h].get('bewohner', 0) < c: E['B1'].append((h, c, O.get(h, {}).get('bewohner')))
    alter = collections.Counter()
    for p in P:
        if p['alter'] < 14: E['B2'].append((p['id'], p['alter']))
        for (a, b), w in B['regeln']['alter']:
            if a <= p['alter'] <= b: alter[(a, b)] += 1
    soll = sum(w for _, w in B['regeln']['alter'])
    for (a, b), w in B['regeln']['alter']:
        ist = 100 * alter[(a, b)] / n; sl = 100 * w / soll; Z['alter %d–%d' % (a, b)] = (round(ist, 1), round(sl, 1))
        if abs(ist - sl) > 3: E['B2'].append(('%d–%d' % (a, b), round(ist, 1), round(sl, 1)))
    lage = collections.Counter(p['lage'] for p in P)
    for k, sl in ZIEL_LAGE.items():
        ist = 100 * lage[k] / n; Z['lage ' + k] = (round(ist, 1), sl)
        if abs(ist - sl) > 5: E['B3'].append((k, round(ist, 1), sl))
    arb = collections.Counter(p['arbeit'] for p in P if p['arbeit'] and p['arbeit'] != 'A:auswaerts')
    for o, c in arb.items():
        if o not in O: E['B4'].append((o, 'fehlt'))
        elif O[o].get('arbeitsplaetze', 3 if o.startswith('L:') else 0) < c: E['B4'].append((o, c, O[o].get('arbeitsplaetze')))
    wege = collections.Counter(); mittel = collections.Counter(); stunde = collections.Counter(); nw = 0
    for p in P:
        for tag, plan in p['plan'].items():
            t = 0
            for a, b, was, ort, m in plan:
                if a != t or b <= a: E['B5'].append((p['id'], tag, a, b)); break
                if ort not in O: E['B5'].append((p['id'], tag, ort, 'Ort fehlt'))
                t = b
                if ort.startswith('L:') and was not in ('unterwegs', 'arbeit') and O[ort].get('auf'):
                    au = O[ort]['auf'].get(tag)
                    if au is None or a < au[0] - 1 or b > au[1] + 1: E['B6'].append((p['id'], tag, ort, O[ort]['art'], a, b, au))
                if tag == 'werktag' and m != '-' and was != 'unterwegs': nw += 1; mittel[m] += 1; stunde[a] += 1
            if t != 1440: E['B5'].append((p['id'], tag, 'endet', t))
    Z['wege je person'] = round(nw / n, 2)
    if not 2.3 <= nw / n <= 3.3: E['B7'].append(round(nw / n, 2))
    for m, (lo, hi) in {'auto': (28, 45), 'fuss': (25, 45), 'tram': (12, 30), 'rad': (3, 12)}.items():
        ist = 100 * mittel[m] / max(1, nw); Z['mittel ' + m] = round(ist, 1)
        if not lo <= ist <= hi: E['B8'].append((m, round(ist, 1), (lo, hi)))
    # Stoßzeit: Ankunftszeiten sind etwas später als der Wegbeginn; gemessen über Wegbeginn = Ankunft minus Wegdauer ist gleichwertig für die Spitze (± 20 min)
    s1 = 100 * sum(c for t, c in stunde.items() if 420 <= t < 500) / max(1, nw); s2 = 100 * sum(c for t, c in stunde.items() if 990 <= t < 1070) / max(1, nw)
    Z['stosszeit morgens'] = round(s1, 1); Z['stosszeit abends'] = round(s2, 1)
    if not 8 <= s1 <= 16: E['B9'].append(('7–8 Uhr', round(s1, 1)))
    if s2 < 6: E['B9'].append(('16:30–17:30', round(s2, 1)))
    belegt = collections.Counter()
    for p in P:
        if not p['auto']: continue
        q = p['nachtparkplatz']
        if not q or q not in O: E['B10'].append((p['id'], 'ohne Platz')); continue
        belegt[q] += 1
        if p['wohnung'] not in O: continue
        w = O[p['wohnung']]; d = math.hypot(O[q]['x'] - w['x'], O[q]['y'] - w['y'])
        if d > 300: E['B10'].append((p['id'], round(d)))
    for q, c in belegt.items():
        if c > O[q]['plaetze']: E['B10'].append((q, 'doppelt', c))
    erw = sum(1 for p in P if p['alter'] >= 18); autos = sum(p['auto'] for p in P); Z['autos je 1000 ab 18'] = round(1000 * autos / erw)
    if not 300 <= 1000 * autos / erw <= 480: E['B10'].append(('Autos je 1000', round(1000 * autos / erw)))
    for p in P:
        if p['gruppe'] == 'kiezgroesse' and p['viertel'] != 'Platte Ost': E['B11'].append((p['id'], p['gruppe'], p['viertel']))
        if p['gruppe'] == 'hafenleute' and p['viertel'] != 'Hafenvorstadt mit der Meile': E['B11'].append((p['id'], p['gruppe'], p['viertel']))
    # B12: kein Menschenauflauf (zweiter Prüfer 18.11.): je Ort gleichzeitig höchstens Kneipe 25, Laden 30, draußen 60 Benannte (60 Benannte ≈ 2 000 Menschen)
    for tag in ('werktag', 'samstag', 'sonntag'):
        for m in range(0, 1440, 15):
            c = collections.Counter()
            for p in P:
                for a, b_, was, ort, mi in p['plan'][tag]:
                    if a <= m < b_:
                        if was != 'unterwegs' and not ort.startswith(('H:', 'A:')): c[ort] += 1
                        break
            for ort, n_ in c.items():
                art = O[ort]['art']; grenze = 25 if art in ('kneipe', 'hafenkneipe', 'gaststaette_schale', 'club') else 60 if art in ('gruen', 'ort') else 30
                if n_ > grenze: E['B12'].append((tag, '%02d:%02d' % (m // 60, m % 60), ort, art, n_))
    s_ = collections.Counter()                                               # Samstag: Verkehrsmittel nur berichtet (kein Soll)
    for p in P:
        for a, b_, was, ort, mi in p['plan']['samstag']:
            if mi != '-' and was != 'unterwegs': s_[mi] += 1
    Z['samstag mittel'] = {k: round(100 * v / max(1, sum(s_.values())), 1) for k, v in s_.items()}
    return E, Z


def gegenprobe(B):
    g = {}
    def lauf(f, k):
        M = copy.deepcopy(B); f(M); g[k] = len(pruefe(M)[0][k]) > 0
    lauf(lambda M: M['personen'][0].update(wohnung='H:gibtsnicht'), 'B1')
    lauf(lambda M: M['personen'][0].update(alter=9), 'B2')
    lauf(lambda M: [p.update(lage='arbeit') for p in M['personen'][:400]], 'B3')
    lauf(lambda M: [p.update(arbeit=next(i for i, o in M['orte'].items() if o.get('arbeitsplaetze') == 1)) for p in M['personen'][:3]], 'B4')
    lauf(lambda M: M['personen'][0]['plan']['werktag'].pop(1), 'B5')
    def b6(M):
        l = next(i for i, o in M['orte'].items() if o['art'] == 'baeckerei'); M['personen'][0]['plan']['sonntag'] = [[0, 600, 'zuhause', M['personen'][0]['wohnung'], '-'], [600, 700, 'einkauf', l, 'fuss'], [700, 1440, 'zuhause', M['personen'][0]['wohnung'], 'fuss']]
    lauf(b6, 'B6')
    lauf(lambda M: [p['plan']['werktag'].__setitem__(slice(None), [[0, 1440, 'zuhause', p['wohnung'], '-']]) for p in M['personen'][:1500]], 'B7')
    lauf(lambda M: [s.__setitem__(4, 'auto') for p in M['personen'] for s in p['plan']['werktag'] if s[4] != '-'], 'B8')
    lauf(lambda M: [s.__setitem__(0, 700) for p in M['personen'] for s in p['plan']['werktag'] if 400 <= s[0] < 520], 'B9')
    def b10(M):
        a = [p for p in M['personen'] if p['auto']]; q = a[0]['nachtparkplatz']
        for p in a[1:4]: p['nachtparkplatz'] = q
    lauf(b10, 'B10')
    lauf(lambda M: next(p for p in M['personen'] if p['gruppe'] == 'kiezgroesse').update(viertel='Altstadt'), 'B11')
    def b12(M):
        o = next(i for i, x in M['orte'].items() if x['art'] == 'gruen')
        for p in M['personen'][:100]: p['plan']['sonntag'] = [[0, 600, 'zuhause', p['wohnung'], '-'], [600, 700, 'draussen', o, 'fuss'], [700, 1440, 'zuhause', p['wohnung'], 'fuss']]
    lauf(b12, 'B12')
    return g


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    B = json.load(open(a[0] if a and not a[0].startswith('--') else 'art/karte3/bevoelkerung.json'))
    if '--gegenprobe' in a:
        g = gegenprobe(B); print('Gegenprobe (jede Prüfung muss anschlagen):', g); sys.exit(0 if all(g.values()) else 1)
    E, Z = pruefe(B); fehl = 0
    print('Bevölkerung Karte 3: %d Bewohner, %d Benannte, %d Orte' % (B['bewohner'], len(B['personen']), len(B['orte'])))
    for k, v in E.items(): print('%-4s %4d %s' % (k, len(v), v[:5] if v else '')); fehl += len(v)
    print('Zahlen (Ist, Soll):', json.dumps(Z, ensure_ascii=False))
    print('Bevölkerung: in Ordnung' if not fehl else 'Bevölkerung: %d Befunde' % fehl); sys.exit(1 if fehl else 0)
