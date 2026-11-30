#!/usr/bin/env python3
# THE BLOCK – Arztpraxen als Daten zur Probe (AUSBAU-D, Spur D Stadtdesign, Paket D6; Bauzettel docs/plan/bauzettel-aerzte-ab.md).
# Keine Läden, kein Umbau: eine Praxis liegt im ersten Obergeschoss eines bestehenden Wohnhauses (nach dem Ende der Polikliniken 1990–1992 ließen sich die Ärzte
# in Wohnhäusern nieder; das Erdgeschoss bleibt, Wohnungen und Formen bleiben). Kein Kern liest die Datei bisher; gemessen von tools/karte3/pruef_versorgung.py (arzt).
# Zahl: niedergelassene Allgemein- und praktische Ärzte 31.12.1996: 45 687 = 1 je 1 795 EW (Bundesärztekammer, Ärztestatistik 1996) – eine Praxis je Arzt (eigene Wahl).
# Verteilung: nach Bewohnern auf die Wohnviertel (größte Reste, laeden.verteile_d); in der Platte im Haus an der Ladenzeile (Ärztehaus des Wohngebiets).
# Lage: Wohnhäuser mit Tür an Haupt- oder Sammelstraße (bis 20 m von der Spur), gierig nach dem Gewinn an Fußweg-Nähe (Luftlinie), mindestens 80 m zur nächsten Praxis.
# AUSBAU-D Anfang (Lauf 5, 30.11.2026, Paket N2, Bauzettel docs/plan/bauzettel-fachaerzte-ab.md): Zahnärzte, Fachärzte, Gesundheitszentrum (ehemalige Poliklinik).
#   Die Hausarztpraxen A01 … bleiben unverändert (gleiche Regel, gleiche Reihenfolge); danach dieselbe Regel je Art mit eigener Zahl, eigenem Abstand und ohne Haus,
#   das schon eine Praxis hat (außer dem Ärztehaus der Platte). Zahlen: Zahnärzte in freier Praxis Brandenburg 2000: 1 667 = 1 je rund 1 560 EW; Fachärzte in freier
#   Praxis Brandenburg 2000: 1 918 = 1 je rund 1 357 EW (LDS Brandenburg A IV 1 – j/00). Gesundheitszentrum: Brandenburg 2001 31 Zentren mit 141 Ärzten (1 je rund 84 000 EW,
#   4–5 angestellte Ärzte je Zentrum; Dt. Ärzteblatt 43/2001; 1993 noch 1 je rund 45 000 – Untergrenze 1, Ziel 2) – eins für die Stadt, an der Zufahrt des Krankenhauses (eigene Wahl WD40), Ärzte zusätzlich zu den Praxen.
# AUSBAU-D Ende
# Aufruf: python3 tools/karte3/aerzte_d.py  → art/karte3/aerzte-d.json
import json, math, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); sys.path.insert(0, 'tools/karte3')
JE_EW = 1795; ABSTAND = 80
from laeden import verteile_d, WOHNVIERTEL_D
W = json.load(open('art/karte3/wirtschaft.json')); G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
SN = json.load(open('art/karte3/spurnetz.json'))
LD = {l['id']: l for l in json.load(open('art/karte3/stadt-haeuser/laeden.json'))['laeden']}
_sz = {}
for r in SN['richtungen']:
    if r['kl'] not in ('haupt', 'sammel'): continue
    for sp in r['spuren'][:1]:
        for a, b in zip(sp['p'], sp['p'][1:]):
            n = int(math.dist(a, b) // 5) + 1
            for t in range(n + 1):
                q = (a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n); _sz.setdefault((int(q[0] // 20), int(q[1] // 20)), []).append(q)
def an_strasse(x, y):
    gx, gy = int(x // 20), int(y // 20)
    return any(math.hypot(a - x, b - y) <= 20 for dx in (-1, 0, 1) for dy in (-1, 0, 1) for a, b in _sz.get((gx + dx, gy + dy), ()))
bew = {}
for h in W['haeuser']: bew[h['v']] = bew.get(h['v'], 0) + h['bw']
gesamt = round(sum(bew.values()) / JE_EW)
soll = verteile_d(gesamt, {v: bew.get(v, 0) for v in WOHNVIERTEL_D}, {})
# AUSBAU-D Lauf 5 (N2/N3): Geschosse je Wohnhaus, eigener Zufallsstrang
SAAT = 19960301           # eigener Zufallsstrang (fest, damit die Datei bei gleichem Stand byte-gleich bleibt)
STOCK = {}
for k_ in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
    if k_['teil'] in ('vorder', 'riegel', 'hochhaus'): STOCK[k_['haus']] = max(STOCK.get(k_['haus'], 0), k_.get('stock') or 0)
praxen = []
for v in WOHNVIERTEL_D:
    hs = [h for h in W['haeuser'] if h['v'] == v and h['id'] in T and h['bw'] > 0]
    if v.startswith('Platte'):                                             # Ärztehaus: das Wohnhaus nächst der Ladenzeile des Viertels
        lz = [l for l in LD.values() if l['viertel'] == v and l['lage'] == 'ladenzeile']
        if not lz or not hs: continue
        mx = sum(l['x'] for l in lz) / len(lz); my = sum(l['y'] for l in lz) / len(lz)
        h = min(hs, key=lambda h: (math.hypot(h['x'] - mx, h['y'] - my), h['id']))
        for k in range(soll[v]): praxen.append(dict(id='A%02d' % (len(praxen) + 1), art='arzt', haus=h['id'], viertel=v, x=round(P[T[h['id']]][0], 1), y=round(P[T[h['id']]][1], 1), ort='Ärztehaus an der Ladenzeile', geschoss=1))
        continue
    # AUSBAU-D Anfang (Lauf 5, Paket N3, Bauzettel docs/plan/bauzettel-hausaerzte-ab.md): Hausärzte nach derselben Regel wie Zahn- und Fachärzte (Fassung 8d, WD41) –
    # Zufall nach Bewohnern, Wohnhaus mit mindestens 2 Geschossen, 80 m zur nächsten Hausarztpraxis. Vorher (WD22, Lauf 1): gierig nach Weg nur an Haupt-/Sammelstraßen –
    # 15 von 41 Praxen bis 30 m vom Viertelrand (Bewohner dort 16,8 %), Ketten an den Grenzstraßen der Nordvorstadt (zweiter Prüfer N1/N2 Befund 2).
    import random
    rnd_a = random.Random('%d-arzt' % SAAT)
    for k in range(soll[v]):
        S = [(p['x'], p['y']) for p in praxen if p['art'] == 'arzt']
        kand = [h for h in sorted(hs, key=lambda h: h['id']) if STOCK.get(h['id'], 0) >= 2 and h['id'] not in {p['haus'] for p in praxen} and all(math.hypot(P[T[h['id']]][0] - x, P[T[h['id']]][1] - y) >= ABSTAND for x, y in S)]
        if not kand: continue
        c = rnd_a.choices(kand, weights=[h['bw'] for h in kand])[0]
        praxen.append(dict(id='A%02d' % (len(praxen) + 1), art='arzt', haus=c['id'], viertel=v, x=round(P[T[c['id']]][0], 1), y=round(P[T[c['id']]][1], 1), ort='Praxis im 1. Obergeschoss', geschoss=1))
    # AUSBAU-D Ende
# AUSBAU-D Anfang (Lauf 5, Paket N2): Zahnärzte, Fachärzte, Gesundheitszentrum – angehängt, damit A01 … gleich bleiben
# Fassung 8d (zweiter Prüfer Runde 3, LD19): jede gierige Regel nach Weg setzt zwei Arten mit demselben Ziel auf dieselben Häuser (Paare Zahnarzt–Facharzt, 10–11 m)
# und packt sie knapp über dem Mindestabstand (Raster). Darum: Zahn- und Facharztpraxen per eigenem Zufallsstrang, gewichtet mit den Bewohnern des Hauses
# (wo viele wohnen, eröffnen mehr Praxen – eigene Wahl WD41), im 1. Obergeschoss eines Wohnhauses mit mindestens 2 Geschossen, ein Haus eine Praxis,
# Zahnärzte 80 m zur nächsten Zahnarztpraxis, Fachärzte ohne Mindestabstand; Fachärzte mit Kernanteil in der Altstadt (WD42); Platte höchstens 4 Praxen je Haus; Gesundheitszentrum an der Zufahrt.
import numpy as np, random
ARTEN_N2 = [   # (Art, Kennbuchstabe, Einwohner je Praxis, Mindestabstand gleicher Art in m, Anteil in der Altstadt) – Wahlen WD39, WD41, WD42
 ('zahnarzt', 'Z', 1560, 80, 0.0),
 ('facharzt', 'F', 1357, 0, 0.3),    # Fachärzte verschiedener Richtungen sind keine Nachbarn gleicher Art: kein Mindestabstand (Fassung 8d; Raster von 85–99 m in der Altstadt, Prüfer Runde 3)
]
PLATTE_JE_HAUS = 4        # Ärztehaus der Platte: höchstens 4 Praxen je Wohnhaus, die nächsten Häuser an der Ladenzeile danach (eigene Wahl WD41)
GZ_AERZTE = 5             # Brandenburg 2001: 141 angestellte Ärzte in 31 Zentren ≈ 4,5, aufgerundet (Dt. Ärzteblatt 43/2001); angestellt, zusätzlich zu den Praxen
belegt = {p['haus'] for p in praxen}                                     # ein Haus, eine Praxis (außer Ärztehaus der Platte)
nicht_gesetzt = []
LG = json.load(open('art/karte3/lage.json'))
kh = next(s_ for s_ in LG['sonderflaechen'] if s_['n'] == 'Krankenhaus'); kx0, ky0, kx1, ky1 = kh['ring']
# Zufahrt: Mitte des Gehwegs an der Plattenstraße auf der Krankenhausseite – Punkt auf der Gehwegkante (Fassung 8d: auf die Kante projiziert, nicht nur in ihrer Höhe)
_kanten = [(P[e[0]], P[e[1]]) for e in G['kanten'] if e[2] == 'gehweg' and all(kx0 <= q[0] <= kx1 and ky0 <= q[1] <= (ky0 + ky1) / 2 for q in (P[e[0]], P[e[1]])) and abs(P[e[0]][1] - P[e[1]][1]) < 1 and abs(P[e[0]][0] - P[e[1]][0]) > 50]
_ka = min(_kanten, key=lambda k_: k_[0][1])                              # nördlichste waagrechte Gehwegkante des Geländes (an der Plattenstraße)
gz = ((_ka[0][0] + _ka[1][0]) / 2, (_ka[0][1] + _ka[1][1]) / 2)
praxen.append(dict(id='P01', art='poliklinik', haus=None, viertel=kh['viertel'], x=round(gz[0], 1), y=round(gz[1], 1), ort='Gesundheitszentrum (ehemalige Poliklinik) an der Zufahrt des Krankenhauses (Plattenstraße, Krankenhausseite)', geschoss=0, aerzte=GZ_AERZTE,
                   aerzte_art='angestellt, Fachrichtungen offen (Potsdam 2001: 23 Ärzte aus elf Fachrichtungen)'))
soll_n2 = {}
for art_, kb, je_ew_, abst_, kern_anteil in ARTEN_N2:
    rnd = random.Random('%d-%s' % (SAAT, art_))
    ges_ = round(sum(bew.values()) / je_ew_); soll_n2[art_] = ges_; kern = round(ges_ * kern_anteil)
    soll_v = verteile_d(ges_, {v: bew.get(v, 0) for v in WOHNVIERTEL_D}, {})
    if soll_v['Altstadt'] < kern:                                        # Kernanteil deckt den Anteil der Altstadt (wie WD34)
        soll_v = verteile_d(ges_ - kern, {v: bew.get(v, 0) for v in WOHNVIERTEL_D if v != 'Altstadt'}, {}); soll_v['Altstadt'] = kern
    for v in WOHNVIERTEL_D:
        hs = [h for h in W['haeuser'] if h['v'] == v and h['id'] in T and h['bw'] > 0]
        if not hs: continue
        def neu_p(h, ort):
            praxen.append(dict(id='%s%02d' % (kb, sum(1 for p in praxen if p['art'] == art_) + 1), art=art_, haus=h['id'], viertel=v, x=round(P[T[h['id']]][0], 1), y=round(P[T[h['id']]][1], 1), ort=ort, geschoss=1))
        if v.startswith('Platte'):                                         # Ärztehaus: Haus der Hausärzte, dann die nächsten Wohnhäuser an der Ladenzeile, höchstens 4 je Haus
            lz = [l for l in LD.values() if l['viertel'] == v and l['lage'] == 'ladenzeile']
            mx = sum(l['x'] for l in lz) / len(lz); my = sum(l['y'] for l in lz) / len(lz)
            for k in range(soll_v[v]):
                h = next((h for h in sorted(hs, key=lambda h: (math.hypot(h['x'] - mx, h['y'] - my), h['id'])) if sum(1 for p in praxen if p['haus'] == h['id']) < PLATTE_JE_HAUS), None)
                if h is None: nicht_gesetzt.append(dict(art=art_, viertel=v)); continue
                neu_p(h, 'Ärztehaus an der Ladenzeile')
            continue
        hs_s = sorted(hs, key=lambda h: h['id'])
        for k in range(soll_v[v]):
            S = [(p['x'], p['y']) for p in praxen if p['art'] == art_]
            kand = [h for h in hs_s if h['id'] not in belegt and STOCK.get(h['id'], 0) >= 2 and all(math.dist(P[T[h['id']]], s_) >= abst_ for s_ in S)]
            if not kand: nicht_gesetzt.append(dict(art=art_, viertel=v)); continue
            h = rnd.choices(kand, weights=[h['bw'] for h in kand])[0]
            neu_p(h, 'Praxis im 1. Obergeschoss'); belegt.add(h['id'])
# AUSBAU-D Ende
aus = dict(stand='29.11.2026, AUSBAU-D Paket D6 (Auftrag 2026-11-29-1537-stadtdesign); Lauf 5 (30.11.2026, Paket N2): Zahn-, Fachärzte, Gesundheitszentrum', quelle='tools/karte3/aerzte_d.py; wirtschaft.json, gehwege.json, spurnetz.json, laeden.json, lage.json',
           je_ew=JE_EW, soll=gesamt, soll_n2=soll_n2, nicht_gesetzt=nicht_gesetzt, praxen=praxen)
json.dump(aus, open('art/karte3/aerzte-d.json', 'w'), ensure_ascii=False, indent=0)
for a_ in ('arzt', 'zahnarzt', 'facharzt', 'poliklinik'):
    print('aerzte-d.json: %s %d Praxen (Soll %s), je Viertel %s' % (a_, sum(1 for p in praxen if p['art'] == a_), gesamt if a_ == 'arzt' else soll_n2.get(a_, 1), {v: sum(1 for p in praxen if p['viertel'] == v and p['art'] == a_) for v in WOHNVIERTEL_D}))
print('nicht gesetzt: %d %s' % (len(nicht_gesetzt), nicht_gesetzt))
