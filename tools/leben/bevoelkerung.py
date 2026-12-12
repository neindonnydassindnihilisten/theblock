#!/usr/bin/env python3
# THE BLOCK – Bevölkerung für Stufe 2 (Bauzettel docs/plan/bauzettel-stufe2-leute.md, Runde 1; Bauliste B2-B1 bis B2-B6, B2-B8).
# Aufruf: python3 tools/leben/bevoelkerung.py [--aus datei]      → art/karte3/leben/bevoelkerung.json
# Wahrheit sind die Hausdaten der Kartenrunde (Bewohner und Arbeitsplätze je Körper). Gleicher Startwert, gleiche Datei.
# Alle Anteile in REGELN sind Platzhalter von Claude, bis Dudel Tagesablauf und Typen entschieden hat; belegt sind Alter und Lagen (bevoelkerung.md 2 und 4.2).
import sys, os, json, math, random, collections
import numpy as np
from scipy.spatial import cKDTree
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
AUS = sys.argv[sys.argv.index('--aus') + 1] if '--aus' in sys.argv else 'art/karte3/leben/bevoelkerung.json'
HAEUSER = 'art/karte3/kartenrunde-s1/haeuser.json'; WIRT = 'art/karte3/kartenrunde-s1/wirtschaft.json'; GEH = 'art/karte3/gehwege.json'; KR = 'art/karte3/kartenrunde-s1.json'; LAGE = 'art/karte3/lage.json'
REGELN = dict(
    startwert=1996, anteil_benannte=0.03,
    alter=[[14, 17, 5], [18, 24, 9], [25, 34, 22], [35, 44, 17], [45, 54, 16], [55, 64, 14], [65, 85, 17]],
    lage={'14-17': {'schule': 1}, '18-24': {'schule': .35, 'arbeit': .45, 'ohne': .15, 'zuhause': .05}, '25-54': {'arbeit': .72, 'ohne': .15, 'zuhause': .13},
          '55-64': {'arbeit': .55, 'rente': .25, 'ohne': .15, 'zuhause': .05}, '65-85': {'rente': 1}},
    ohne_arbeit_faktor={'arm': 2.0, 'einfach': 1.0, 'wohlhabend': 0.2},
    auto={'arm': .30, 'einfach': .45, 'wohlhabend': .80}, rad=.20,
    stammkneipe={'arm': .50, 'einfach': .45, 'wohlhabend': .35},
    arbeit_in_der_stadt=.50,
    gruppen=dict(kiezgroesse=55, hafenleute=47, baeckerei=20, dealer=27, hehler=16, taschendieb=23, autoknacker=23, schmuggler=4, penner=16, flaschensammler=12, strassenmusiker=11), korbfreunde=10,
    gaesteplaetze=dict(kneipe=30, hafenkneipe=40, club=150, cafe=24, gaststaette_schale=60, imbiss=8, currywurst=6, kiosk=4, spielhalle=25, wettbuero=15, fitness=40, boxkeller=25, jugendtreff=30, sonst=12),
    temperamente=['mutig', 'aengstlich', 'neugierig', 'aggressiv'])
Z = random.Random(REGELN['startwert'])
K = json.load(open(HAEUSER))['koerper']; WI = json.load(open(WIRT)); G = json.load(open(GEH)); KRD = json.load(open(KR)); LG = json.load(open(LAGE))
PKT = G['punkte']; par = list(range(len(PKT)))
def f(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for e in G['kanten']: par[f(e[0])] = f(e[1])
gross = collections.Counter(f(i) for i in range(len(par))).most_common(1)[0][0]
HAUPT = [i for i in range(len(par)) if f(i) == gross]; BAUM = cKDTree(np.array([PKT[i] for i in HAUPT]))
def knoten(x, y): return HAUPT[int(BAUM.query([x, y])[1])]
SCHICHT = {h['id']: h['s'] for h in WI['haeuser']}
PLATTE = ('Platte Ost', 'Platte West'); HAFENV = 'Hafenvorstadt mit der Meile'; AUSGEHEN = ('Altstadt', HAFENV, 'Bahnhofsviertel'); KNEIPEN = ('kneipe', 'hafenkneipe', 'club', 'cafe', 'gaststaette_schale')
# ---- Orte: Häuser, Läden, Sonderorte ----
H = collections.OrderedDict()
for k in K:
    h = H.setdefault(k['haus'], dict(b=0, ap=0, v=k.get('viertel'), tuer=None, m=None))
    h['b'] += k.get('bewohner') or 0; h['ap'] += k.get('arbeitsplaetze') or 0; h['tuer'] = h['tuer'] or k.get('tuer')
    if h['m'] is None: h['m'] = [sum(q[0] for q in k['p']) / len(k['p']), sum(q[1] for q in k['p']) / len(k['p'])]
ORTE = []; OI = {}
def im_vieleck(x, y, P):
    drin = False
    for i in range(len(P)):
        (x1, y1), (x2, y2) = P[i], P[(i + 1) % len(P)]
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1): drin = not drin
    return drin
def gebiet_bei(x, y): return next((v['n'] for v in LG['viertel'] if im_vieleck(x, y, v['p'])), '')
def ort(**o):
    o['x'] = round(o['x'], 1); o['y'] = round(o['y'], 1); o['v'] = o.get('v') or gebiet_bei(o['x'], o['y']); ORTE.append(o); OI[o['id']] = o; return o
for hid, h in H.items():
    if h['b'] <= 0 and h['ap'] <= 0: continue
    x, y = h['tuer'] or h['m']; kn = G['tueren'].get(hid)
    if kn is None or f(kn) != gross: kn = knoten(x, y)
    o = ort(id='H:' + hid, art='haus', x=x, y=y, k=kn, v=h['v'], b=h['b'], n=h['b'], ap=h['ap'])
    if h['b'] > 0: o['s'] = SCHICHT[hid]
GP = REGELN['gaesteplaetze']
for l in WI['laeden']:
    x, y = l.get('tuer') or (l['x'], l['y'])
    ort(id='L:' + l['id'], art=l['art'], x=x, y=y, k=knoten(x, y), v=l['v'], ap=l.get('ap') or 0, auf=l['auf'], pl=GP.get(l['art'], GP['sonst']))
vp = LG['bahn']['bahnhof']['vorplatz']; ort(id='O:bahnhof', art='bahnhof', x=(vp[0] + vp[2]) / 2, y=vp[1] + 6, k=knoten((vp[0] + vp[2]) / 2, vp[1] + 6), v='Bahnhofsviertel', pl=400)
nr = collections.Counter()
for q in KRD['orte']:
    if q['art'] == 'baustelle': continue
    nr[q['art']] += 1; ort(id='O:%s:%d' % (q['art'], nr[q['art']]), art=q['art'], x=q['x'], y=q['y'], k=knoten(q['x'], q['y']), v=q.get('viertel') or '', name=q['n'], pl=30 if q['art'] == 'halt' else 2)
for b in KRD['bauten']:
    for wort, art in (('Wache (Polizei)', 'wache'), ('Feuerwache', 'feuerwache'), ('Rettungswache', 'rettungswache')):
        if b['n'].startswith(wort): ort(id='O:' + art, art=art, x=b['x'], y=b['y'], k=knoten(b['x'], b['y']), v=b.get('viertel') or '', pl=20)
for p in LG['plaetze']:
    xs = [q[0] for q in p['p']]; ys = [q[1] for q in p['p']]; x = sum(xs) / len(xs); y = sum(ys) / len(ys)
    ort(id='O:platz:' + p['art'], art='platz', x=x, y=y, k=knoten(x, y), v=p.get('viertel') or '', name=p['n'], pl=200)
wege = [e for e in G['kanten'] if e[2] == 'weg' and f(e[0]) == gross]
for i, e in enumerate(wege[::9]):                                                # Grün: jeder neunte Parkweg als Aufenthaltsort draußen
    x, y = PKT[e[1]]; ort(id='O:gruen:%d' % (i + 1), art='gruen', x=x, y=y, k=e[1], v='', pl=40)
def ortsbaum(arten, gebiete=None):
    L = [o for o in ORTE if o['art'] in arten and (gebiete is None or o['v'] in gebiete)]; return L, cKDTree(np.array([[o['x'], o['y']] for o in L]))
def nahe(baum, x, y, n=1):
    L, T = baum; d, i = T.query([x, y], k=min(n, len(L))); i = np.atleast_1d(i); return L[int(i[Z.randrange(len(i))])]
# ---- Benannte je Gebiet und Haus (3 %, größter Rest) ----
WOHN = [o for o in ORTE if o['art'] == 'haus' and o['b'] > 0]; je_g = collections.defaultdict(list)
for o in WOHN: je_g[o['v']].append(o)
PERS = []; A = REGELN['anteil_benannte']
for g in sorted(je_g):
    L = je_g[g]; soll = round(A * sum(o['b'] for o in L)); z = {o['id']: int(A * o['b']) for o in L}
    rest = sorted(L, key=lambda o: (-(A * o['b'] - int(A * o['b'])), o['id']))
    for o in rest[:max(0, soll - sum(z.values()))]: z[o['id']] += 1
    for o in L:
        for _ in range(z[o['id']]): PERS.append(dict(h=o['id'], s=o['s']))
        o['n'] = o['b'] - z[o['id']]
N = len(PERS)
# Alter: genaue Quoten, dann gemischt
alter = []
for a, b, proz in REGELN['alter']: alter += [Z.randint(a, b) for _ in range(round(N * proz / 100))]
while len(alter) < N: alter.append(Z.randint(25, 54))
alter = alter[:N]; Z.shuffle(alter)
def klasse(a): return '14-17' if a < 18 else '18-24' if a < 25 else '25-54' if a < 55 else '55-64' if a < 65 else '65-85'
for i, p in enumerate(PERS):
    p['id'] = 'P%04d' % (i + 1); p['n'] = 'Person %04d' % (i + 1); p['a'] = alter[i]
    w = dict(REGELN['lage'][klasse(p['a'])])
    if 'ohne' in w: w['ohne'] *= REGELN['ohne_arbeit_faktor'][p['s']]
    r = Z.random() * sum(w.values())
    for lage, g in w.items():
        r -= g
        if r <= 0: break
    p['l'] = lage; p['t'] = Z.choice(REGELN['temperamente'])
    p['auto'] = 1 if p['a'] >= 18 and Z.random() < REGELN['auto'][p['s']] else 0; p['rad'] = 1 if p['a'] < 70 and Z.random() < REGELN['rad'] else 0
def wo(p): return OI[p['h']]
# ---- Gruppen ----
frei = lambda p: not p.get('g')
def nimm(n, pruef, gewicht=lambda p: 1):
    L = [p for p in PERS if frei(p) and pruef(p)]; aus = []
    for _ in range(n):
        if not L: raise SystemExit('Gruppe: zu wenige Leute')
        gw = [gewicht(p) for p in L]; r = Z.random() * sum(gw)
        for j, g in enumerate(gw):
            r -= g
            if r <= 0: break
        aus.append(L.pop(j))
    return aus
GR = REGELN['gruppen']
MEILE = ortsbaum(KNEIPEN, (HAFENV,)); HAFENKN = [o for o in ORTE if o['art'] == 'hafenkneipe']
for p in nimm(GR['kiezgroesse'], lambda p: wo(p)['v'] in PLATTE and 20 <= p['a'] <= 50): p.update(g='kiezgroesse', l='ohne', rv=Z.choice(MEILE[0])['id'])
for p in nimm(GR['hafenleute'], lambda p: wo(p)['v'] == HAFENV and 22 <= p['a'] <= 58): p.update(g='hafenleute', l='arbeit', rv=Z.choice(HAFENKN)['id'])
for p in nimm(GR['baeckerei'], lambda p: p['s'] == 'einfach' and 22 <= p['a'] <= 58): p.update(g='baeckerei', l='arbeit')
krumm_gew = lambda p: 4 if wo(p)['v'] in PLATTE else 3 if wo(p)['v'] == HAFENV else 2 if wo(p)['v'] == 'Bahnhofsviertel' else 1
for g in ('dealer', 'hehler', 'taschendieb', 'autoknacker', 'schmuggler'):
    for p in nimm(GR[g], lambda p: p['s'] != 'wohlhabend' and 16 <= p['a'] <= 45, krumm_gew): p.update(g=g, l='ohne')
for g in ('penner', 'flaschensammler', 'strassenmusiker'):
    for p in nimm(GR[g], lambda p: p['s'] != 'wohlhabend' and (40 if g != 'strassenmusiker' else 18) <= p['a'] <= 70): p.update(g=g, l='ohne', auto=0)
# Reviere der Straße (Platzhalter): fester Ort draußen je Person, nach Gruppe
def orte_art(arten, gebiete=None): return [o for o in ORTE if o['art'] in arten and (gebiete is None or o['v'] in gebiete)]
FEST = [OI['O:bahnhof'], OI['O:platz:markt'], OI['O:platz:vorplatz']]; HALTE = orte_art(('halt',)); GRUEN_W = [o for o in ORTE if o['art'] == 'gruen' and o['x'] < 800]
TEL_M = [o for o in orte_art(('telefonzelle',)) if o['v'] and (HAFENV in o['v'] or 'Bahnhof' in o['v'] or 'Brache' in o['v'])] or orte_art(('telefonzelle',))
REVIER = dict(dealer=TEL_M + [OI['O:bahnhof']], hehler=orte_art(('troedel', 'pfandhaus', 'schrottplatz')), taschendieb=FEST, autoknacker=orte_art(('taxistand',)) + HALTE, schmuggler=HAFENKN,
              penner=[OI['O:bahnhof'], OI['O:platz:vorplatz']] + (GRUEN_W or FEST), flaschensammler=HALTE, strassenmusiker=FEST)
for p in PERS:
    if p.get('g') in REVIER: p['rv'] = Z.choice(REVIER[p['g']])['id']
kx, ky = OI['O:platz:basketball']['x'], OI['O:platz:basketball']['y']
for p in nimm(REGELN['korbfreunde'], lambda p: 16 <= p['a'] <= 30 and math.hypot(wo(p)['x'] - kx, wo(p)['y'] - ky) < 700): p['korb'] = 1
# ---- Arbeit ----
ARB = [p for p in PERS if p['l'] == 'arbeit']; soll_stadt = round(REGELN['arbeit_in_der_stadt'] * len(ARB)); belegt = collections.Counter()
def setz(p, o): p['ar'] = o['id']; belegt[o['id']] += 1
HAFEN = [o for o in ORTE if o['art'] == 'haus' and o['ap'] > 0 and o['v'] in ('Hafen West', 'Stadthafen')]
for p in ARB:
    if p.get('g') == 'hafenleute': setz(p, Z.choices(HAFEN, [o['ap'] for o in HAFEN])[0])
BAECK = [o for o in ORTE if o['art'] == 'baeckerei']; Z.shuffle(BAECK)
for i, p in enumerate([p for p in ARB if p.get('g') == 'baeckerei']): setz(p, BAECK[i % len(BAECK)])
offen = [p for p in ARB if 'ar' not in p]
def naechster(o, L, n=5):
    L2 = sorted(L, key=lambda p: math.hypot(wo(p)['x'] - o['x'], wo(p)['y'] - o['y']) * (1 if p['s'] != 'wohlhabend' else 3))[:n]; return Z.choice(L2)
LAEDEN = [o for o in ORTE if o['id'].startswith('L:') and o['art'] != 'leer' and o['ap'] >= 1]; Z.shuffle(LAEDEN)
for o in LAEDEN:                                                                  # jeder offene Laden bekommt einen Benannten als Personal
    if belegt[o['id']] >= 1 or not offen: continue
    p = naechster(o, offen); offen.remove(p); setz(p, o)
PLAETZE = [o for o in ORTE if (o['art'] == 'haus' or o['id'].startswith('L:')) and o['ap'] > 0 and o['art'] != 'leer']
while sum(1 for p in ARB if 'ar' in p) < soll_stadt and offen:                    # Rest der Stadt-Arbeit: nach Arbeitsplätzen, nahe bevorzugt
    p = offen.pop(Z.randrange(len(offen))); x, y = wo(p)['x'], wo(p)['y']
    gw = [(o['ap'] - belegt[o['id']]) * math.exp(-math.hypot(o['x'] - x, o['y'] - y) / 800) if o['ap'] > belegt[o['id']] else 0 for o in PLAETZE]
    setz(p, Z.choices(PLAETZE, gw)[0])
for p in offen: p['ar'] = 'aus:auto' if p['auto'] and (p['s'] == 'wohlhabend' or Z.random() < .4) else 'aus:bahn'
def dienst(p):
    ar = p['ar']
    if ar.startswith('aus:'): a = int(Z.triangular(410, 500, 450)); return [a, a + 540], 0, 0
    o = OI[ar]
    if o['id'].startswith('L:'):
        auf = o['auf']; a, b = auf['werktag']; zweite = belegt[ar] > 1 and p is not erste.get(ar)
        if b - a > 570: d = [b - 495, b + 15] if zweite else [a - 15, a + 495]
        else: d = [a - 15, b + 15]
        return [d[0] % 1440, d[1] % 1440], 1 if auf.get('samstag') else 0, 1 if auf.get('sonntag') else 0
    if o['v'] in ('Hafen West', 'Stadthafen'): return ([360, 870] if Z.random() < .7 else [840, 1320]), 0, 0
    if o['id'] == 'H:P3286': return Z.choice([[360, 850], [840, 1330], [1320, 370]]), 1, 1                      # Krankenhaus: drei Schichten
    a = int(Z.triangular(390, 540, 450)); return [a, a + 510], 0, 0
erste = {}
for p in ARB:
    if 'ar' in p and p['ar'].startswith('L:'): erste.setdefault(p['ar'], p)
for p in ARB: p['d'], sa, so = dienst(p); p.update({k: 1 for k, v in (('sa', sa), ('so', so)) if v})
for p in PERS:
    if p['l'] == 'schule': p['ar_schule'] = 1; p['d'] = [465, 795] if p['a'] < 18 else [540, 960]
# ---- Stammkneipe, Einkauf, Kiosk, draußen ----
KN_AUS = ortsbaum(KNEIPEN, AUSGEHEN); KN_ALLE = ortsbaum(('kneipe', 'hafenkneipe')); CAFE = ortsbaum(('cafe', 'gaststaette_schale'))
EK = ortsbaum(('supermarkt', 'discounter', 'kaufhalle', 'eckladen')); KI = ortsbaum(('kiosk', 'imbiss', 'currywurst', 'spaeti')); GRUEN = ortsbaum(('gruen', 'platz'))
for p in PERS:
    x, y = wo(p)['x'], wo(p)['y']
    if p.get('rv') and OI[p['rv']]['art'] in KNEIPEN: p['kn'] = p['rv']
    elif p['a'] >= 18 and Z.random() < REGELN['stammkneipe'][p['s']]:
        p['kn'] = (nahe(KN_AUS, x, y, 4) if p['s'] == 'einfach' else nahe(KN_ALLE, x, y, 3) if p['s'] == 'arm' else nahe(CAFE, x, y, 2))['id']
    p['ek'] = nahe(EK, x, y, 2)['id']; p['ki'] = nahe(KI, x, y, 2)['id']; p['gr'] = nahe(GRUEN, x, y, 3)['id']
    p.pop('ar_schule', None)
gebiete = {}
for g in sorted(je_g): gebiete[g] = dict(bewohner=sum(o['b'] for o in je_g[g]), benannte=sum(1 for p in PERS if wo(p)['v'] == g), schicht=collections.Counter(o['s'] for o in je_g[g]).most_common(1)[0][0])
FELDER = ('id', 'n', 'h', 's', 'a', 'l', 't', 'g', 'korb', 'ar', 'd', 'sa', 'so', 'rv', 'auto', 'rad', 'kn', 'ek', 'ki', 'gr')
aus = dict(stand='Stufe 2, Runde 1 (Auftrag 2026-12-12-0127-stufe2-leute)', quelle='tools/leben/bevoelkerung.py aus ' + HAEUSER, bewohner=sum(o['b'] for o in WOHN), benannte=N, namenlose=sum(o['n'] for o in WOHN),
           gebiete=gebiete, regeln=REGELN, orte=ORTE, personen=[{k: p[k] for k in FELDER if k in p and p[k] not in (0, None)} for p in PERS])
os.makedirs(os.path.dirname(AUS) or '.', exist_ok=True)
open(AUS, 'w').write(json.dumps(aus, ensure_ascii=False, separators=(',', ':')))
c = collections.Counter(p['l'] for p in PERS)
print('Bevölkerung: %d Bewohner, %d Benannte, %d Namenlose, %d Orte · Lage %s · Arbeit in der Stadt %d von %d · %s (%d KB)' % (aus['bewohner'], N, aus['namenlose'], len(ORTE), dict(c),
      sum(1 for p in ARB if not p['ar'].startswith('aus:')), len(ARB), AUS, os.path.getsize(AUS) // 1024))
