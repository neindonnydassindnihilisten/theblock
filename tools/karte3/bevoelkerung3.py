# Bevölkerung Karte 3 als Daten (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-bevoelkerung-k3.md).
# Grundlage: bevoelkerung.md (Fassung 3: Zahlen Berlin 1995, Frankfurt 1998, Mischform B), verbindungen.md (Grundsätze), verbindungen-karte3-haeuser.md.
# Neu für Karte 3, kein Code aus Karte 2 oder alt/.
"""Aufruf: python3 tools/karte3/bevoelkerung3.py [--aus art/karte3/bevoelkerung.json] [--saat 1]

Baut aus Häusern, Läden und Spurnetz:
  orte       jede Stelle, an der jemand sein kann (Haus, Laden, Ort der Karte, Parkplatz, „auswärts“) mit Lage und Öffnungszeiten
  personen   die benannten Personen (Zahl wächst mit der Karte, Entscheidung 17.11., 20:32): Alter, Lage, Wohnung, Arbeit, Auto mit Nachtparkplatz,
             Gruppe (Mächte, Straße), Stammorte und Tagesplan je Werktag, Samstag, Sonntag
  stadt      Zahlen je Haus und Viertel (Bewohner, Arbeitsplätze) – die Mischform: die Stadt führt Zahlen, die Benannten leben echt
Alle Namen sind Platzhalter (Regel 10: Namen nur nach Rückfrage).
"""
import json, math, os, sys, collections, random, bisect

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BENANNTE_JE_BEWOHNER = 900 / 30000          # Karte 2: 900 Benannte für rund 30 000 Bewohner; „Wächst mit der Karte“ (17.11., 20:32)
# Alter Berlin 1995 (bevoelkerung.md 2), ab 14 (Kinder nur Kulisse): 14–17 aus 6–17 anteilig (4 von 12 Jahrgängen)
ALTER = [((14, 17), 13 * 4 / 12), ((18, 24), 8), ((25, 34), 19), ((35, 44), 15), ((45, 54), 14), ((55, 64), 12), ((65, 85), 14)]
AUTO_JE_ERWACHSENEM = {'arm': 0.30, 'einfach': 0.45}   # Nacht 18.11.: so, dass rund 350 Pkw je 1 000 Einwohner herauskommen (Berlin 1995, bevoelkerung.md 2); Platte weniger (4.6)
ARM = ('Platte Ost', 'Platte West')
GRUPPEN = [('kiezgroesse', 14, 'Platte Ost'), ('hafenleute', 12, 'Hafenvorstadt mit der Meile'), ('baeckerei', 5, None), ('dealer', 7, None), ('hehler', 4, None),
           ('taschendieb', 6, None), ('autoknacker', 6, None), ('schmuggler', 1, None), ('penner', 4, None), ('flaschensammler', 3, None), ('strassenmusiker', 3, None)]   # 4.4, je 900 Benannte
# Öffnungszeiten 1996 (Ladenschlussgesetz bis 31.10.1996, aus dem Gedächtnis: Mo–Fr 7–18:30, Sa 7–14) in Minuten; Gastwirtschaft und Kiosk eigene Zeiten (eigene Wahl)
LADEN_AUF = {'werktag': (420, 1110), 'samstag': (420, 840), 'sonntag': None}      # der lange Donnerstag (bis 20:30) ist nicht abgebildet: die Pläne kennen nur Werktag, Samstag, Sonntag
GAST = {'kneipe': (660, 1500), 'hafenkneipe': (600, 1500), 'imbiss': (600, 1320), 'currywurst': (630, 1380), 'cafe': (480, 1140), 'kiosk': (360, 1320), 'spaeti': (600, 1440),
        'club': (1320, 1740), 'spielhalle': (600, 1440), 'wettbuero': (600, 1320), 'tankstelle': (360, 1320), 'gaststaette_schale': (660, 1440), 'jugendtreff': (900, 1260),
        'fitness': (480, 1320), 'boxkeller': (960, 1320), 'hotel': (0, 1440), 'videothek': (660, 1320), 'sonnenstudio': (540, 1260)}
EINKAUF = ('kaufhalle', 'supermarkt', 'discounter', 'baeckerei', 'fleischer', 'getraenke', 'drogerie', 'kiosk', 'spaeti')
TAGE = ('werktag', 'samstag', 'sonntag')
# Stellen je Laden (Benannte und Namenlose zusammen; eigene Wahl nach Ladengröße): Kneipe 3, Kaufhalle 15 …
STELLEN = {'club': 12, 'spielhalle': 4, 'wettbuero': 3, 'kaufhalle': 15, 'supermarkt': 10, 'discounter': 8, 'baumarkt': 20, 'hotel': 10, 'autohaendler': 6, 'getraenkemarkt': 5,
           'tankstelle': 5, 'fischhalle': 8, 'post': 6, 'amt': 15, 'bank': 6, 'fitness': 4, 'boxkeller': 2, 'jugendtreff': 3, 'bootswerft': 10, 'schrottplatz': 4, 'schlosserei': 5}


def oeffnung(art, tag):
    """(auf, zu) in Minuten des Tages oder None; zu > 1440 heißt nach Mitternacht."""
    if art in GAST:
        a, z = GAST[art]
        if tag == 'sonntag' and art in ('jugendtreff', 'fitness', 'boxkeller'): return None
        return (a, z)
    if art in ('leer', 'lager', 'werkstatt', 'schlosserei', 'reifen', 'bootswerft', 'schrottplatz', 'autohaendler', 'baumarkt'):
        return None if tag == 'sonntag' else (420, 1080 if tag == 'werktag' else 780)
    return LADEN_AUF['werktag' if tag == 'werktag' else tag]


def baue(H, L, N, saat=1):
    rng = random.Random(saat)
    # ---------- Häuser zusammenfassen (die Felder stehen je Körper; je Haus gilt der größte Wert) ----------
    hs = {}
    for k in H['koerper']:
        h = hs.setdefault(k['haus'], dict(id=k['haus'], viertel=k.get('viertel'), bewohner=0, wohnungen=0, arbeitsplaetze=0, block=k['block'], x=0, y=0, n=0, laden=None))
        for f in ('bewohner', 'wohnungen', 'arbeitsplaetze'): h[f] = max(h[f], k.get(f, 0) or 0)
        t = k.get('tuer') or k.get('mitte')
        if t and h['n'] == 0: h['x'], h['y'], h['n'] = t[0], t[1], 1
        if k.get('laden') and not h['laden']: h['laden'] = k['laden']
    for h in hs.values():
        if h['n'] == 0:
            k = next(x for x in H['koerper'] if x['haus'] == h['id']); xs, ys = zip(*k['p']); h['x'], h['y'] = sum(xs) / len(xs), sum(ys) / len(ys)
    orte = {}
    for h in hs.values():
        if h['bewohner'] or h['arbeitsplaetze']: orte['H:' + h['id']] = dict(art='haus', x=round(h['x'], 1), y=round(h['y'], 1), viertel=h['viertel'], bewohner=h['bewohner'], arbeitsplaetze=h['arbeitsplaetze'])
    for l in L['laeden']:
        orte['L:' + l['id']] = dict(art=l['art'], x=l['x'], y=l['y'], viertel=l['viertel'], name=l.get('name'), leer=l.get('leer', False), arbeitsplaetze=0 if l.get('leer') else STELLEN.get(l['art'], 3),
                                    auf={t: oeffnung(l['art'] if not l.get('leer') else 'leer', t) for t in TAGE})
    LG = json.load(open(os.path.join(ROOT, 'art/karte3/lage.json')))
    for o in LG['orte']:
        orte['O:' + o['n']] = dict(art='ort', x=o['p'][0], y=o['p'][1], viertel=o.get('viertel'))
    orte['A:auswaerts'] = dict(art='auswaerts', x=None, y=None)
    # Draußen (zweiter Prüfer 18.11.: alle Rentner auf einem Platz): Grünflächen ab 0,3 ha und die Plätze der Lage; jede Person hat drei nahe zur Wahl
    import shapely
    from shapely.geometry import Polygon as _P, MultiPolygon as _MP
    D_ = json.load(open(os.path.join(ROOT, 'art/karte3/geo/stand-l2.json')))
    for gi, g in enumerate(D_.get('gruen', [])):
        try: P_ = shapely.make_valid(_MP([_P(r[0], r[1:]) for r in g['p']]) if isinstance(g, dict) else _P(g[0], g[1:]))
        except Exception: continue
        if P_.area >= 3000: c_ = P_.representative_point(); orte['G:%d' % gi] = dict(art='gruen', x=round(c_.x, 1), y=round(c_.y, 1), flaeche=round(P_.area))
    DRAUSSEN = [i for i, o in orte.items() if o['art'] == 'gruen' or i in ('O:Platz der Korbfreunde', 'O:Markt mit Rathaus', 'O:Festplatz')]
    # Parkplätze: Bordstein (Spurnetz), Höfe mit Einfahrt (Block), Parkplätze der Platte (Flächen)
    park = [dict(id='P:' + p['id'], x=p['x'], y=p['y'], plaetze=1, art='bordstein') for p in N['parken']]
    for f in H.get('flaechen', []):
        if f['art'] == 'parkplatz':
            xs, ys = zip(*f['p'][0]) if isinstance(f['p'][0][0], list) else zip(*f['p'])
            fl = 0.5 * abs(sum(xs[i] * ys[i - 1] - xs[i - 1] * ys[i] for i in range(len(xs))))
            park.append(dict(id='P:F%d' % len(park), x=sum(xs) / len(xs), y=sum(ys) / len(ys), plaetze=max(1, int(fl / 25)), art='parkplatz'))
    for b, inf in H.get('block_info', {}).items():
        if inf.get('hof_stellplaetze'):
            hh = [h for h in hs.values() if str(h['block']) == str(b)]
            if hh: park.append(dict(id='P:H%s' % b, x=sum(h['x'] for h in hh) / len(hh), y=sum(h['y'] for h in hh) / len(hh), plaetze=inf['hof_stellplaetze'], art='hof'))
    for p in park: orte[p['id']] = dict(art='parken', x=round(p['x'], 1), y=round(p['y'], 1), plaetze=p['plaetze'], parkart=p['art'])
    # Gitter für „nächste“
    def gitter(liste, g=100):
        G = collections.defaultdict(list)
        for i, o in liste: G[(int(o['x'] // g), int(o['y'] // g))].append(i)
        return G, g
    def naechste(G, x, y, r, filt=lambda i: True):
        GG, g = G; out = []
        for dx in range(-int(r // g) - 1, int(r // g) + 2):
            for dy in range(-int(r // g) - 1, int(r // g) + 2):
                for i in GG.get((int(x // g) + dx, int(y // g) + dy), []):
                    o = orte[i]; d = math.hypot(o['x'] - x, o['y'] - y)
                    if d <= r and filt(i): out.append((d, i))
        return sorted(out)
    LADEN = [(i, o) for i, o in orte.items() if i.startswith('L:') and not o['leer']]
    GL = gitter(LADEN); GP = gitter([(i, o) for i, o in orte.items() if o['art'] == 'parken'])
    # ---------- Wie viele Benannte ----------
    wohnen = [h for h in hs.values() if h['bewohner'] > 0]; summe = sum(h['bewohner'] for h in wohnen)
    n_ben = int(round(summe * BENANNTE_JE_BEWOHNER))
    kum = list(__import__('itertools').accumulate(h['bewohner'] for h in wohnen))
    def haus_ziehen(viertel=None):
        if viertel:
            cand = [h for h in wohnen if h['viertel'] == viertel]; return rng.choices(cand, weights=[h['bewohner'] for h in cand])[0]
        return wohnen[bisect.bisect_left(kum, rng.random() * kum[-1])]
    # Arbeit auf der Karte: Anteil so, dass die Arbeitsplätze der Karte für den Anteil der Bewohner reichen (Erwerbsquote 45 %, ohne Kinder)
    ap = [(i, o) for i, o in orte.items() if o.get('arbeitsplaetze', 0) > 0]
    besetzt = collections.Counter()
    def stelle(kand):                                         # Arbeitsplatz nach Größe ziehen, nie über die Stellen hinaus
        frei = [i for i in kand if besetzt[i] < orte[i]['arbeitsplaetze']]
        if not frei: return 'A:auswaerts'
        i = rng.choices(frei, weights=[orte[i]['arbeitsplaetze'] - besetzt[i] for i in frei])[0]; besetzt[i] += 1; return i
    ap_summe = sum(o['arbeitsplaetze'] for _, o in ap); anteil_karte = min(204 / 484, ap_summe / (summe * 0.45))
    kum_ap = list(__import__('itertools').accumulate(o['arbeitsplaetze'] for _, o in ap))
    belegt_park = collections.Counter(); personen = []
    gruppen = []
    for g, n, wo in GRUPPEN: gruppen += [(g, wo)] * int(round(n * n_ben / 900))
    for nr in range(n_ben):
        gruppe, gwo = gruppen[nr] if nr < len(gruppen) else (None, None)
        h = haus_ziehen(gwo)
        ab = rng.choices(ALTER, weights=[w for _, w in ALTER])[0][0]; alter = rng.randint(*ab)
        if gruppe in ('kiezgroesse', 'hafenleute', 'dealer', 'autoknacker', 'taschendieb', 'hehler'): alter = rng.randint(18, 44)
        # Lage: Arbeit, Rente, Schule/Lehre, ohne Arbeit, zu Hause (bevoelkerung.md 4.2; Arbeitslosigkeit Ost 1996 rund 16 %, eigene Wahl)
        if alter < 18: lage = 'schule'
        elif alter < 25: lage = rng.choices(['schule', 'arbeit', 'ohne'], [35, 45, 20])[0]
        elif alter < 60: lage = rng.choices(['arbeit', 'ohne', 'zuhause'], [74, 15, 11])[0]
        elif alter < 65: lage = rng.choices(['rente', 'arbeit', 'ohne'], [50, 35, 15])[0]
        else: lage = 'rente'
        if gruppe in ('penner', 'flaschensammler', 'strassenmusiker'): lage = 'ohne'
        arbeit = None
        if lage == 'arbeit':
            arbeit = stelle([i for i, _ in ap]) if rng.random() < anteil_karte else 'A:auswaerts'
        if gruppe in ('kiezgroesse', 'hafenleute', 'baeckerei') and lage != 'arbeit': lage = 'arbeit'
        if gruppe == 'kiezgroesse': arbeit = stelle([i for i, o in LADEN if o['art'] in ('club', 'spielhalle', 'wettbuero', 'kneipe', 'boxkeller', 'fitness') and 'Meile' in (o['viertel'] or '')] or [i for i, o in LADEN if o['art'] == 'club'])
        if gruppe == 'hafenleute': arbeit = stelle([i for i, o in orte.items() if o.get('arbeitsplaetze', 0) > 0 and o['viertel'] in ('Hafen West', 'Stadthafen')])
        if gruppe == 'baeckerei': arbeit = stelle([i for i, o in LADEN if o['art'] == 'baeckerei'])
        schicht = 'arm' if h['viertel'] in ARM else 'einfach'
        auto = alter >= 18 and rng.random() < AUTO_JE_ERWACHSENEM[schicht] * (1.6 if gruppe in ('kiezgroesse', 'hafenleute') else 1.0) and gruppe not in ('penner', 'flaschensammler', 'strassenmusiker')
        nacht = None
        if auto:
            for d, i in naechste(GP, h['x'], h['y'], 300):
                if belegt_park[i] < orte[i]['plaetze']: belegt_park[i] += 1; nacht = i; break
            if nacht is None: auto = False                           # kein Platz in 300 m: kein Auto (ehrlicher als ein Auto ohne Platz; gezählt)
        def stamm(arten, r=700, wahl=3):
            c = naechste(GL, h['x'], h['y'], r, lambda i: orte[i]['art'] in arten)
            return c[min(len(c) - 1, int(rng.random() ** 2 * min(wahl, len(c))))][1] if c else None
        dr = sorted(DRAUSSEN, key=lambda i: math.hypot(orte[i]['x'] - h['x'], orte[i]['y'] - h['y']))[:3]
        p = dict(id='P%04d' % nr, name='Person %04d' % nr, draussen=dr, alter=alter, lage=lage, gruppe=gruppe, wohnung='H:' + h['id'], viertel=h['viertel'], schicht=schicht,
                 arbeit=arbeit, auto=auto, nachtparkplatz=nacht, kneipe=stamm(('kneipe', 'hafenkneipe', 'gaststaette_schale'), 900, 6), einkauf=stamm(('kaufhalle', 'supermarkt', 'discounter', 'fleischer', 'getraenke', 'drogerie', 'baeckerei'), 900, 6),
                 baecker=stamm(('baeckerei',), 600), kiosk=stamm(('kiosk', 'spaeti'), 500), rad=rng.random() < 0.22)
        if arbeit and arbeit.startswith('L:') and (orte[arbeit]['art'] in GAST or gruppe == 'kiezgroesse'):     # Schicht im Gastgewerbe und auf der Meile: jeden Tag, auch über Mitternacht (zweiter Prüfer 18.11.)
            au = orte[arbeit]['auf']['werktag']; los = au[0] - 30 + rng.randint(0, 20) if au[0] >= 300 else rng.randint(1080, 1140)
            if gruppe == 'kiezgroesse': los = max(los, rng.randint(1080, 1200))
            p['dienst'] = [los, min(au[1] + 30, los + rng.randint(450, 540), 1740)]
        p['plan'] = {t: tagesplan(p, t, rng, orte) for t in TAGE}
        personen.append(p)
    return dict(stand='Karte 3, 18.11.2026 (Auftrag 2026-11-18-0048)', benannte=n_ben, bewohner=summe, anteil_arbeit_karte=round(anteil_karte, 3),
                orte=orte, personen=personen, regeln=dict(alter=ALTER, auto=AUTO_JE_ERWACHSENEM, laden_auf=LADEN_AUF, gast=GAST))


def tagesplan(p, tag, rng, orte):
    """Liste [anfang, ende, tätigkeit, ort, mittel] in Minuten (0–1440), lückenlos; mittel = wie man zu diesem Ort kam (fuss, rad, tram, auto, –)."""
    plan = []; ort = p['wohnung']; t = 0
    def dist(a, b):
        A, B = orte[a], orte[b]
        if A['x'] is None or B['x'] is None: return 5000.0
        return math.hypot(A['x'] - B['x'], A['y'] - B['y'])
    def mittel(a, b):
        d = dist(a, b)
        if b == 'A:auswaerts' or a == 'A:auswaerts': return 'auto' if (p['auto'] and rng.random() < .85) or (not p['auto'] and p['alter'] >= 18 and rng.random() < .15) else 'tram'
        if p['auto'] and d > 150 and rng.random() < .9: return 'auto'                 # wer ein Auto hat, fährt (Leipzig 1994: MIV 36 % der Wege)
        if not p['auto'] and p['alter'] >= 18 and d > 600 and rng.random() < .2: return 'auto'        # Mitfahrer
        if d > 1000: return 'tram'
        if p['rad'] and d > 250: return 'rad'                       # Frankfurt 1998: Rad 6 % der Wege
        return 'fuss'
    def dauer_weg(a, b, m):
        d = dist(a, b); v = {'fuss': 75, 'rad': 220, 'tram': 250, 'auto': 400}[m]          # Meter je Minute (Tram mit Warten)
        return max(2, int(round(d / v)) + (8 if m == 'tram' else 3 if m == 'auto' else 0)) if b != 'A:auswaerts' and a != 'A:auswaerts' else rng.randint(20, 35)
    def geh(ziel, taetigkeit, bis):
        nonlocal ort, t
        if taetigkeit not in ('arbeit', 'zuhause'): bis = min(bis, 1405)      # vor Mitternacht nach Hause (der Plan ist ein Tag; Nachtschichten laufen über „dienst“)
        bis = min(bis, 1440)
        if ziel is None or bis <= t: return
        if ziel == ort: plan.append([t, bis, taetigkeit, ziel, '-']); t = bis; return
        m = mittel(ort, ziel); w = dauer_weg(ort, ziel, m); an = min(bis - 1, t + w)
        if an > t: plan.append([t, an, 'unterwegs', ziel, m])
        plan.append([an, bis, taetigkeit, ziel, m]); ort = ziel; t = bis
    def offen(i, von, bis):
        o = orte.get(i)
        if not o or not i.startswith('L:'): return True
        a = o['auf'].get('werktag' if tag == 'werktag' else tag)
        return a is not None and a[0] <= von and bis <= a[1]
    j = lambda a, b: rng.randint(a, b)
    sch = p.get('dienst') if p['lage'] == 'arbeit' else None
    if sch:                                                                # Nachtschicht vom Vortag zu Ende, dann nach Hause; abends wieder hin
        if sch[1] > 1440: plan.append([0, sch[1] - 1440, 'arbeit', p['arbeit'], '-']); ort = p['arbeit']; t = sch[1] - 1440
        if p['einkauf'] and sch[0] > 760 and tag != 'sonntag' and offen(p['einkauf'], 600, 640): geh(p['wohnung'], 'zuhause', 600); geh(p['einkauf'], 'einkauf', 640)
        if p['kneipe'] and sch[0] > 900 and rng.random() < .2: geh(p['wohnung'], 'zuhause', t + 60); geh(p['draussen'][0], 'draussen', min(sch[0] - 60, t + j(60, 120)))
        geh(p['wohnung'], 'zuhause', max(t + 20, sch[0] - 15)); geh(p['arbeit'], 'arbeit', min(1440, sch[1]))
        if t < 1440: geh(p['wohnung'], 'zuhause', 1440)
        return plan
    if tag == 'werktag':
        if p['lage'] == 'arbeit':
            los = j(300, 510) if p['arbeit'] != 'A:auswaerts' else j(300, 480); ende = los + j(500, 560)
            geh(p['wohnung'], 'zuhause', los); geh(p['arbeit'], 'arbeit', ende)
            if p['einkauf'] and rng.random() < .4 and offen(p['einkauf'], ende + 25, ende + 50): geh(p['einkauf'], 'einkauf', ende + 50)
            geh(p['wohnung'], 'zuhause', max(t + 40, j(1110, 1170)))
            if p['kneipe'] and rng.random() < .12: geh(p['kneipe'], 'kneipe', t + j(90, 180))
        elif p['lage'] == 'schule':
            geh(p['wohnung'], 'zuhause', j(400, 430)); geh('A:auswaerts', 'schule', j(790, 900))
            geh(p['wohnung'], 'zuhause', t + j(30, 90))
            treff = p['kiosk'] or p['kneipe']
            if treff and rng.random() < .5: geh(treff, 'treffen', t + j(60, 150))
        elif p['lage'] == 'rente':
            geh(p['wohnung'], 'zuhause', j(450, 560))
            if p['baecker'] and offen(p['baecker'], t, t + 60): geh(p['baecker'], 'einkauf', t + j(10, 25))
            if p['einkauf'] and rng.random() < .5 and offen(p['einkauf'], t + 20, t + 60): geh(p['einkauf'], 'einkauf', t + j(20, 40))
            geh(p['wohnung'], 'zuhause', j(840, 900)); park = rng.choice(p['draussen']) if rng.random() < .3 and p['draussen'] else None
            if park: geh(park, 'draussen', t + j(60, 120))
        else:   # ohne Arbeit, zu Hause, Gruppen
            geh(p['wohnung'], 'zuhause', j(540, 660))
            if p['kiosk'] and offen(p['kiosk'], t, t + 60): geh(p['kiosk'], 'kiosk', t + j(15, 40))
            if p['einkauf'] and rng.random() < .6 and offen(p['einkauf'], t + 20, t + 60): geh(p['einkauf'], 'einkauf', t + j(20, 40))
            geh(p['wohnung'], 'zuhause', t + j(120, 240))
            if p['kneipe'] and rng.random() < (.35 if p['lage'] == 'ohne' else .12): geh(p['kneipe'], 'kneipe', t + j(120, 240))
    elif tag == 'samstag' and p['lage'] == 'arbeit' and p['arbeit'] and p['arbeit'].startswith('L:') and orte[p['arbeit']]['auf'].get('samstag'):   # Läden: Samstag bis 14 Uhr
        au = orte[p['arbeit']]['auf']['samstag']; geh(p['wohnung'], 'zuhause', au[0] - 30); geh(p['arbeit'], 'arbeit', au[1] + 15)
        if p['kneipe'] and rng.random() < .18: geh(p['wohnung'], 'zuhause', max(t + 60, j(1080, 1290))); geh(p['kneipe'], 'kneipe', t + j(120, 240))
    elif tag == 'samstag':
        geh(p['wohnung'], 'zuhause', j(450, 760))
        if p['einkauf'] and offen(p['einkauf'], t + 20, t + 60): geh(p['einkauf'], 'einkauf', t + j(20, 35))
        if p['baecker'] and offen(p['baecker'], t + 20, t + 40): geh(p['baecker'], 'einkauf', t + j(5, 15))
        geh(p['wohnung'], 'zuhause', max(t + 30, j(1080, 1290)))
        if p['kneipe'] and rng.random() < .18: geh(p['kneipe'], 'kneipe', t + j(120, 240))
    else:
        geh(p['wohnung'], 'zuhause', j(600, 840))
        if rng.random() < .5 and p['draussen']: geh(rng.choice(p['draussen']), 'draussen', t + j(60, 150))
        geh(p['wohnung'], 'zuhause', t + j(60, 240))
    if t < 1440: geh(p['wohnung'], 'zuhause', 1440)
    return plan


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/bevoelkerung.json'; saat = int(a[a.index('--saat') + 1]) if '--saat' in a else 1
    H = json.load(open('art/karte3/stadt-haeuser/haeuser.json')); L = json.load(open('art/karte3/stadt-haeuser/laeden.json')); N = json.load(open('art/karte3/spurnetz.json'))
    B = baue(H, L, N, saat)
    json.dump(B, open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
    P = B['personen']
    print(json.dumps(dict(bewohner=B['bewohner'], benannte=B['benannte'], lage=dict(collections.Counter(p['lage'] for p in P)), autos=sum(p['auto'] for p in P),
                          gruppen=dict(collections.Counter(p['gruppe'] for p in P if p['gruppe'])), anteil_arbeit_karte=B['anteil_arbeit_karte'], orte=len(B['orte'])), ensure_ascii=False))
