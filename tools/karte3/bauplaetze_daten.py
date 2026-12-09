#!/usr/bin/env python3
"""THE BLOCK – Bauplätze am Grundstück des Kesselhauses als Daten-Ergänzung (Strang M, Paket K3a; Auftrag 2026-12-09-2319-k3; Bauzettel docs/plan/bauzettel-bauen-mh.md).

Keine Karten- oder Generatoränderung: liest die Körper des Kesselhauses aus art/karte3/stadt-haeuser/haeuser.json (sonderbauten.py), bestimmt daraus den Rahmen am Tor
(a = vom Tor ins Werk, r = rechts; wie sonderbauten.py), legt die Bauplätze im Rahmen fest (bausystem.md 2: B1 neben dem Stellplatz, B2 hinter dem Stellplatz,
B3 im Garten, B4 Beete belegt, B5 Werkstatt belegt; dazu B6 zweiter Gartenplatz und B7 Gartenrand für die Einfriedung – Wahl W-K3-1) und prüft sie:
  P1 jeder Bauplatz liegt ganz im Grundstück (sonder_gelaende Kesselhaus)
  P2 kein Bauplatz schneidet einen Körper (außer B5: der Werkstatt-Körper, auf dem er liegt)
  P3 eben: höchstens 1 m Höhenunterschied im Platz (bausystem.md Prüfregel G1; Gelände wie der Motor)
  P4 Zufahrt bleibt frei: kein Bauplatz in der Zufahrt (6 m) und vor der Tür des Anbaus (3 m)
  P5 mindestens 2 freie Bauplätze (G1)
Aufruf: python3 tools/karte3/bauplaetze_daten.py [--pruefen]  → art/karte3/bauplaetze.json (mit --pruefen nur prüfen; Rückgabewert 1 bei Fehlern)."""
import json, math, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
from shapely.geometry import Polygon

# Bauplätze im Rahmen am Tor: (s0, s1, q0, q1) in Metern; erlaubt = Bauteile aus bausystem.md 3; belegt = Bauteil und Stufe, die schon stehen
PLAETZE = [
    dict(id='B1', n='[Bauplatz neben dem Stellplatz]', r=(25.0, 32.0, 5.0, 10.0), erlaubt=['stellplatz']),
    dict(id='B2', n='[Bauplatz hinter dem Stellplatz]', r=(22.5, 33.0, -19.0, -13.0), erlaubt=['stellplatz', 'lager', 'werkstatt']),
    dict(id='B3', n='[Bauplatz im Garten]', r=(78.0, 92.0, -56.0, -44.0), erlaubt=['anbau', 'sitzplatz', 'zwinger', 'sportecke']),
    dict(id='B4', n='[Beete]', r=(66.0, 76.0, -42.0, -34.0), erlaubt=['anbau'], belegt={'bauteil': 'anbau', 'stufe': 1}),
    dict(id='B5', n='[Werkstatt]', r=(62.0, 74.0, -27.0, -17.0), erlaubt=['werkstatt'], belegt={'bauteil': 'werkstatt', 'stufe': 1}, auf='werkstatt'),
    dict(id='B6', n='[zweiter Platz im Garten]', r=(80.0, 92.0, -40.0, -32.0), erlaubt=['sitzplatz', 'zwinger', 'sportecke']),
    dict(id='B7', n='[Gartenrand]', r=(76.0, 100.0, -64.0, -62.5), erlaubt=['einfriedung']),
]


def rahmen(K):
    tp = [k for k in K if k['rolle'] == 'torpfeiler']
    c = [(sum(p[0] for p in k['p']) / len(k['p']), sum(p[1] for p in k['p']) / len(k['p'])) for k in tp]
    T = ((c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2)
    A = next(k['fr'] for k in K if k['rolle'] == 'haupt')                 # a: vom Tor ins Werk (sonderbauten.py: haupt fr=A_)
    R = next(k['fr'] for k in K if k['rolle'] == 'anbau' and k.get('fr') != A)   # r: rechts (anbau vorn fr=R_)
    return T, A, R


def main():
    H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
    K = [k for k in H['koerper'] if k.get('haus') == 'S-Kesselhaus']
    T, A, R = rahmen(K)
    P = lambda s, q: [round(T[0] + A[0] * s + R[0] * q, 2), round(T[1] + A[1] * s + R[1] * q, 2)]
    G = Polygon(H['sonder_gelaende']['Kesselhaus']).buffer(0)
    sys.path.insert(0, 'tools/karte3'); import innen_daten as ID
    hoehe = ID.gelaende()
    fehler, out = [], []
    zuf = Polygon([P(0, -3), P(22, -3), P(22, 3), P(0, 3)])                 # Zufahrt 6 m (sonderbauten.py)
    tuer = Polygon([P(31, -0.5), P(34, -0.5), P(34, 3.5), P(31, 3.5)])     # vor der Tür des Anbaus (P(34, 1.5)), 3 m
    for B in PLAETZE:
        s0, s1, q0, q1 = B['r']; ring = [P(s0, q0), P(s0, q1), P(s1, q1), P(s1, q0)]; Q = Polygon(ring)
        if not G.contains(Q): fehler.append('P1 %s nicht ganz im Grundstück' % B['id'])
        for k in K:
            if B.get('auf') and k['rolle'] == B['auf']: continue
            if k['rolle'] == 'mauer': continue                                   # die Werksmauer ist die Grenze (P1)
            if k['rolle'] == 'boden' and k.get('art_boden') == 'Hof': continue   # Pflaster des Hofs: begehbar, ohne Kollision (Stellplätze und Zufahrt zählen)
            if Q.intersection(Polygon(k['p']).buffer(0)).area > 0.01: fehler.append('P2 %s schneidet Körper %s' % (B['id'], k['rolle']))
        zs = [hoehe(*P(s0 + (s1 - s0) * i / 4, q0 + (q1 - q0) * j / 4)) for i in range(5) for j in range(5)]
        if max(zs) - min(zs) > 1.0: fehler.append('P3 %s nicht eben: %.2f m' % (B['id'], max(zs) - min(zs)))
        if Q.intersects(zuf) or Q.intersects(tuer): fehler.append('P4 %s in Zufahrt oder vor der Tür' % B['id'])
        m = P((s0 + s1) / 2, (q0 + q1) / 2)
        out.append(dict(id=B['id'], n=B['n'], p=ring, x=m[0], y=m[1], h=round(sum(zs) / len(zs), 2), eben_m=round(max(zs) - min(zs), 2),
                        erlaubt=B['erlaubt'], belegt=B.get('belegt'), frei=not B.get('belegt')))
    if sum(1 for b in out if b['frei']) < 2: fehler.append('P5 weniger als 2 freie Bauplätze')
    D = dict(stand='K3a 09.12.2026 (Auftrag 2026-12-09-2319-k3)', quelle='tools/karte3/bauplaetze_daten.py aus haeuser.json (S-Kesselhaus) – keine Kartenänderung',
             grundstueck=dict(id='G1', n='[Grundstück Kesselhaus]', p=[[round(x, 2), round(y, 2)] for x, y in G.exterior.coords][:-1], stellplaetze=2,
                              hof=P(28, 0), tor=[round(T[0], 2), round(T[1], 2)]),
             bauplaetze=out)
    for f in fehler: print('FEHLER', f)
    print('Bauplätze: %d, frei %d, Fehler %d' % (len(out), sum(1 for b in out if b['frei']), len(fehler)))
    for b in out: print(' ', b['id'], b['x'], b['y'], 'eben', b['eben_m'], b['erlaubt'], 'belegt' if b['belegt'] else 'frei')
    if '--pruefen' not in sys.argv and not fehler:
        json.dump(D, open('art/karte3/bauplaetze.json', 'w'), ensure_ascii=False, indent=1); print('geschrieben: art/karte3/bauplaetze.json')
    return 1 if fehler else 0


if __name__ == '__main__': sys.exit(main())
