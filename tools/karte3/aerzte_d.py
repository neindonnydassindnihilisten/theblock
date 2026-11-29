#!/usr/bin/env python3
# THE BLOCK – Arztpraxen als Daten zur Probe (AUSBAU-D, Spur D Stadtdesign, Paket D6; Bauzettel docs/plan/bauzettel-aerzte-ab.md).
# Keine Läden, kein Umbau: eine Praxis liegt im ersten Obergeschoss eines bestehenden Wohnhauses (nach dem Ende der Polikliniken 1990–1992 ließen sich die Ärzte
# in Wohnhäusern nieder; das Erdgeschoss bleibt, Wohnungen und Formen bleiben). Kein Kern liest die Datei bisher; gemessen von tools/karte3/pruef_versorgung.py (arzt).
# Zahl: niedergelassene Allgemein- und praktische Ärzte 31.12.1996: 45 687 = 1 je 1 795 EW (Bundesärztekammer, Ärztestatistik 1996) – eine Praxis je Arzt (eigene Wahl).
# Verteilung: nach Bewohnern auf die Wohnviertel (größte Reste, laeden.verteile_d); in der Platte im Haus an der Ladenzeile (Ärztehaus des Wohngebiets).
# Lage: Wohnhäuser mit Tür an Haupt- oder Sammelstraße (bis 20 m von der Spur), gierig nach dem Gewinn an Fußweg-Nähe (Luftlinie), mindestens 80 m zur nächsten Praxis.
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
aus = dict(stand='29.11.2026, AUSBAU-D Paket D6 (Auftrag 2026-11-29-1537-stadtdesign)', quelle='tools/karte3/aerzte_d.py; wirtschaft.json, gehwege.json, spurnetz.json, laeden.json',
           je_ew=JE_EW, soll=gesamt, praxen=praxen)
json.dump(aus, open('art/karte3/aerzte-d.json', 'w'), ensure_ascii=False, indent=0)
print('aerzte-d.json: %d Praxen (Soll %d), je Viertel %s' % (len(praxen), gesamt, {v: sum(1 for p in praxen if p['viertel'] == v) for v in WOHNVIERTEL_D}))
