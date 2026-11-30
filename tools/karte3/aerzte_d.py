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
#   4–5 Ärzte je Zentrum; Dt. Ärzteblatt 43/2001) – eins für die Stadt, auf dem Gelände des Krankenhauses (eigene Wahl WD40), mit 5 der Fachärzte.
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
    import numpy as np
    kand = [h for h in hs if an_strasse(*P[T[h['id']]])]
    HX = np.array([(h['x'], h['y']) for h in hs]); HB = np.array([h['bw'] for h in hs], float)
    KX = np.array([P[T[c['id']]] for c in kand]) if kand else np.zeros((0, 2))
    DK = np.sqrt(((HX[None, :, :] - KX[:, None, :]) ** 2).sum(-1)) if kand else None      # Kandidat × Haus
    for k in range(soll[v]):
        S = [(p['x'], p['y']) for p in praxen]
        dmin = np.sqrt(((HX[:, None, :] - np.array(S)[None, :, :]) ** 2).sum(-1)).min(1) if S else np.full(len(hs), 3000.0)
        gew = (HB[None, :] * np.maximum(0.0, dmin[None, :] - DK)).sum(1) if kand else np.zeros(0)
        best = None
        for j, c in enumerate(kand):
            cx, cy = KX[j]
            if any(math.hypot(cx - x, cy - y) < ABSTAND for x, y in S): continue
            key = (round(float(gew[j]), 1), c['id'])
            if best is None or key > best[0]: best = (key, c)
        if best is None: continue
        c = best[1]
        praxen.append(dict(id='A%02d' % (len(praxen) + 1), art='arzt', haus=c['id'], viertel=v, x=round(P[T[c['id']]][0], 1), y=round(P[T[c['id']]][1], 1), ort='Praxis im 1. Obergeschoss', geschoss=1))
# AUSBAU-D Anfang (Lauf 5, Paket N2): Zahnärzte, Fachärzte, Gesundheitszentrum – angehängt, damit A01 … gleich bleiben
import numpy as np
ARTEN_N2 = [   # (Art, Kennbuchstabe, Einwohner je Praxis, Mindestabstand gleicher Art in m, davon im Gesundheitszentrum)
 ('zahnarzt', 'Z', 1560, 80, 0),
 ('facharzt', 'F', 1357, 80, 5),
]
GZ_AERZTE = 5                                                              # Brandenburg 2001: 141 Ärzte in 31 Zentren ≈ 4,5 (Dt. Ärzteblatt 43/2001)
belegt = {p['haus'] for p in praxen}                                     # ein Haus, eine Praxis (außer Ärztehaus der Platte)
nicht_gesetzt = []
LG = json.load(open('art/karte3/lage.json'))
kh = next(s_ for s_ in LG['sonderflaechen'] if s_['n'] == 'Krankenhaus'); kx0, ky0, kx1, ky1 = kh['ring']
def am_kh(q): return math.hypot(max(kx0 - q[0], 0, q[0] - kx1), max(ky0 - q[1], 0, q[1] - ky1))
gz_p = min(range(len(P)), key=lambda i: (round(am_kh(P[i]), 1), i))      # Gehwegpunkt am Rand des Krankenhausgeländes (Eingang, eigene Wahl)
praxen.append(dict(id='P01', art='poliklinik', haus=None, viertel=kh['viertel'], x=round(P[gz_p][0], 1), y=round(P[gz_p][1], 1), ort='Gesundheitszentrum (ehemalige Poliklinik) auf dem Gelände des Krankenhauses', geschoss=0, aerzte=GZ_AERZTE))
soll_n2 = {}
for art_, kb, je_ew_, abst_, im_gz in ARTEN_N2:
    ges_ = round(sum(bew.values()) / je_ew_); soll_n2[art_] = ges_
    for k in range(im_gz):                                               # Fachärzte im Gesundheitszentrum
        praxen.append(dict(id='%s%02d' % (kb, k + 1), art=art_, haus=None, viertel=kh['viertel'], x=round(P[gz_p][0], 1), y=round(P[gz_p][1], 1), ort='im Gesundheitszentrum', geschoss=1, zentrum='P01'))
    soll_v = verteile_d(ges_ - im_gz, {v: bew.get(v, 0) for v in WOHNVIERTEL_D}, {})
    for v in WOHNVIERTEL_D:
        hs = [h for h in W['haeuser'] if h['v'] == v and h['id'] in T and h['bw'] > 0]
        if not hs: continue
        def neu_p(h, ort):
            praxen.append(dict(id='%s%02d' % (kb, sum(1 for p in praxen if p['art'] == art_) + 1), art=art_, haus=h['id'], viertel=v, x=round(P[T[h['id']]][0], 1), y=round(P[T[h['id']]][1], 1), ort=ort, geschoss=1))
        if v.startswith('Platte'):                                         # im Ärztehaus der Platte (Haus der Hausärzte)
            h0 = next((p['haus'] for p in praxen if p['viertel'] == v and p['art'] == 'arzt'), None); h = next((h for h in hs if h['id'] == h0), None)
            for k in range(soll_v[v]):
                if h is None: nicht_gesetzt.append(dict(art=art_, viertel=v)); continue
                neu_p(h, 'Ärztehaus an der Ladenzeile')
            continue
        kand = [h for h in hs if an_strasse(*P[T[h['id']]]) and h['id'] not in belegt]
        HX = np.array([(h['x'], h['y']) for h in hs]); HB = np.array([h['bw'] for h in hs], float)
        KX = np.array([P[T[c['id']]] for c in kand]) if kand else np.zeros((0, 2))
        DK = np.sqrt(((HX[None, :, :] - KX[:, None, :]) ** 2).sum(-1)) if kand else None
        for k in range(soll_v[v]):
            S = [(p['x'], p['y']) for p in praxen if p['art'] == art_]
            dmin = np.sqrt(((HX[:, None, :] - np.array(S)[None, :, :]) ** 2).sum(-1)).min(1) if S else np.full(len(hs), 3000.0)
            gew = (HB[None, :] * np.maximum(0.0, dmin[None, :] - DK)).sum(1) if kand else np.zeros(0)
            best = None
            for j, c in enumerate(kand):
                if c['id'] in belegt: continue
                cx, cy = KX[j]
                if any(math.hypot(cx - x, cy - y) < abst_ for x, y in S): continue
                key = (round(float(gew[j]), 1), c['id'])
                if best is None or key > best[0]: best = (key, c)
            if best is None: nicht_gesetzt.append(dict(art=art_, viertel=v)); continue
            neu_p(best[1], 'Praxis im 1. Obergeschoss'); belegt.add(best[1]['id'])
# AUSBAU-D Ende
aus = dict(stand='29.11.2026, AUSBAU-D Paket D6 (Auftrag 2026-11-29-1537-stadtdesign); Lauf 5 (30.11.2026, Paket N2): Zahn-, Fachärzte, Gesundheitszentrum', quelle='tools/karte3/aerzte_d.py; wirtschaft.json, gehwege.json, spurnetz.json, laeden.json, lage.json',
           je_ew=JE_EW, soll=gesamt, soll_n2=soll_n2, nicht_gesetzt=nicht_gesetzt, praxen=praxen)
json.dump(aus, open('art/karte3/aerzte-d.json', 'w'), ensure_ascii=False, indent=0)
for a_ in ('arzt', 'zahnarzt', 'facharzt', 'poliklinik'):
    print('aerzte-d.json: %s %d Praxen (Soll %s), je Viertel %s' % (a_, sum(1 for p in praxen if p['art'] == a_), gesamt if a_ == 'arzt' else soll_n2.get(a_, 1), {v: sum(1 for p in praxen if p['viertel'] == v and p['art'] == a_) for v in WOHNVIERTEL_D}))
print('nicht gesetzt: %d %s' % (len(nicht_gesetzt), nicht_gesetzt))
