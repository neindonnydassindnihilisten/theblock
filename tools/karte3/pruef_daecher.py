# Vorbild: SB6/SB7 (Giebel- und Traufständigkeit), Bauzettel docs/plan/bauzettel-daecher.md – Prüfung der Dächer, vor dem Bau geschrieben (Auftrag 2026-11-18-2128,
# Okay „Okay, los (Vorschlag)“ zum Bauzettel „Dächer für jeden Grundriss“).
"""Prüft die Dächer in einer Häuser-Datei (Körper wie art/karte3/stadt-haeuser/haeuser.json; Dachflächen im Feld r3 = {'f': Flächen, 'g': Giebel}, Punkte [x, y, Höhe über Traufe]).

Aufruf: python3 tools/karte3/pruef_daecher.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--gegenprobe] [--nur <x0,y0,x1,y1>]
  D1  kein Haus mit flachem Teil: Körper der Teile vorder, og, zwickel, fluegel ohne Dach (kein Satteldach f, keine Dachflächen r3, kein Dach-Viereck dachp);
      ausgenommen Hallen (art halle), Platte, Hochhäuser, Ladenbauten, Erdgeschosse, Terrassen (D5). Ausgangswert: heutige Stadt.
  D2  Dachflächen decken den Grundriss genau (≤ 0,5 m² und ≤ 0,5 % daneben oder doppelt), keine Höhe unter 0 oder über 7 m über der Traufe.
  D3  jede Dachfläche eben (alle Punkte ≤ 2 cm von ihrer Ebene) und so steil wie das Haus (fn ± 1°; Flächen auf 7 m Höhe flach).
  D4  an Brandwänden Giebel statt Traufe: keine Dachkante auf Traufhöhe (unter 0,05 m) liegt länger als 1 m auf einer Brandwand (Kante ≤ 0,3 m an einem anderen Haus).
  D5  Seitenflügel mit Pultdach (f = 2), hohe Seite an der Grundstücksgrenze; jede Terrasse mit Geländer (≥ 50 % ihrer freien Kanten); jede Halle mit Oberlicht.
--gegenprobe: ein Dach verschoben (D2), eine Fläche verbogen (D3), eine Brandwand-Kante als Traufe (D4), ein Geländer entfernt (D5) – jede muss anschlagen.
"""
import json, sys, math, copy, collections
import numpy as np
import shapely
from shapely.geometry import Polygon, LineString, Point, box
from shapely.strtree import STRtree

DACHTEILE = ('vorder', 'og', 'zwickel', 'fluegel')
KAPPE = 7.0


def ebene_ok(F, fn):
    P = np.array(F, float)
    if len(P) < 3: return False, 'weniger als 3 Punkte'
    A = np.c_[P[:, 0], P[:, 1], np.ones(len(P))]; c, *_ = np.linalg.lstsq(A, P[:, 2], rcond=None)
    rest = np.abs(A @ c - P[:, 2]).max()
    if rest > .02: return False, 'nicht eben (%.2f m)' % rest
    neig = math.degrees(math.atan(math.hypot(c[0], c[1])))
    flach_oben = np.allclose(P[:, 2], KAPPE, atol=.02)
    Pg = Polygon(P[:, :2])
    if not flach_oben and Pg.area >= 0.2 and Pg.area / Pg.length >= 0.05 and abs(neig - fn) > 1.0: return False, 'Neigung %.1f° statt %.1f°' % (neig, fn)   # Neigung nur an Flächen, an denen sie messbar ist (Splitter: Rundung)
    return True, ''


def pruefe(H, nur=None, D=None):
    K = [k for k in H['koerper'] if k.get('teil') != 'sonderbau']
    if nur: Z = shapely.union_all([box(*b) for b in nur]); K = [k for k in K if Polygon(k['p']).intersects(Z)]
    P = [shapely.make_valid(Polygon(k['p'])) for k in K]; baum = STRtree(P)
    E = collections.defaultdict(list); z = {}
    flach = set()
    for k in K:
        if k['teil'] in DACHTEILE and k.get('art') != 'halle' and not k.get('f') and not k.get('r3') and not k.get('dachp'): flach.add(k['haus'])
    E['D1'] = sorted(flach); z['D1'] = len(flach)
    for i, k in enumerate(K):
        r3 = k.get('r3')
        if not r3: continue
        F = [shapely.make_valid(Polygon([(q[0], q[1]) for q in f])) for f in r3['f']]
        U = shapely.union_all(F); doppelt = sum(f.area for f in F) - U.area; daneben = U.symmetric_difference(P[i]).area
        if daneben > max(.5, .005 * P[i].area) or doppelt > max(.5, .005 * P[i].area): E['D2'].append((k['haus'], 'daneben %.1f m², doppelt %.1f m²' % (daneben, doppelt)))
        hs = [q[2] for f in r3['f'] for q in f]
        if min(hs) < -.01 or max(hs) > KAPPE + .01: E['D2'].append((k['haus'], 'Höhe %.2f bis %.2f m' % (min(hs), max(hs))))
        for f in r3['f']:
            ok, w = ebene_ok(f, k.get('fn', 40))
            if not ok: E['D3'].append((k['haus'], w)); break
        # D4: Traufkanten (beide Enden auf Höhe 0) auf einer Brandwand
        nb = [P[j] for j in baum.query(P[i].buffer(.3)) if K[j]['haus'] != k['haus'] and K[j]['teil'] not in ('terrasse', 'gelaender', 'oberlicht') and P[j].distance(P[i]) < .3]   # Terrasse (mit Geländer) liegt tiefer: dort ist die Wand eine Außenwand
        if nb:
            NB = shapely.union_all(nb).buffer(.3)
            for f in r3['f']:
                for a, b in zip(f, f[1:] + f[:1]):
                    if a[2] < .05 and b[2] < .05 and math.dist(a[:2], b[:2]) > 1:
                        if LineString([a[:2], b[:2]]).intersection(NB).length > 1.0: E['D4'].append((k['haus'], 'Traufe an der Brandwand')); break
    gr = {g['id']: shapely.make_valid(shapely.MultiPolygon([Polygon(r[0], r[1:]) for r in g['p']])) for g in ((D or {}).get('grundstuecke', []) + H.get('ersatz_grund', []))}
    for i, k in enumerate(K):
        if k['teil'] == 'fluegel':
            if k.get('f') != 2: E['D5'].append((k['haus'], 'Seitenflügel ohne Pultdach')); continue
            G = gr.get(k.get('grund'))
            if G is not None:
                fh = k.get('fh') or [0, 0]; c = P[i].centroid; hoch = Point(c.x + fh[0] * 3, c.y + fh[1] * 3); tief = Point(c.x - fh[0] * 3, c.y - fh[1] * 3)
                if G.boundary.distance(hoch) > G.boundary.distance(tief): E['D5'].append((k['haus'], 'Pultdach fällt zur Grenze'))
        if k['teil'] == 'terrasse':
            gl = [P[j] for j in baum.query(P[i].buffer(.5)) if K[j].get('rolle') == 'gelaender' and K[j]['haus'] == k['haus']]
            frei = P[i].exterior.difference(shapely.union_all([P[j] for j in baum.query(P[i].buffer(.3)) if j != i and K[j].get('rolle') != 'gelaender' and K[j]['haus'] == k['haus']] or [Polygon()]).buffer(.3))
            if frei.length > 0 and (not gl or frei.intersection(shapely.union_all(gl).buffer(.3)).length < .5 * frei.length): E['D5'].append((k['haus'], 'Terrasse ohne Geländer'))
        if k.get('art') == 'halle' and k['teil'] == 'vorder':
            if not any(K[j].get('rolle') == 'oberlicht' and K[j]['haus'] == k['haus'] for j in baum.query(P[i])): E['D5'].append((k['haus'], 'Halle ohne Oberlicht'))
    return E, z


if __name__ == '__main__':
    a = sys.argv[1:]; H = json.load(open(a[0])); nur = [[float(v) for v in t.split(',')] for t in a[a.index('--nur') + 1].split(';')] if '--nur' in a else None
    D = json.load(open(a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'))
    E, z = pruefe(H, nur, D)
    if '--gegenprobe' in a:
        ok = True
        mit = [k for k in H['koerper'] if k.get('r3')]
        for art in ('D2', 'D3', 'D4', 'D5'):
            H2 = copy.deepcopy(H); K2 = [k for k in H2['koerper'] if k.get('r3')]
            if art == 'D2': K2[0]['r3']['f'][0] = [[q[0] + 3, q[1], q[2]] for q in K2[0]['r3']['f'][0]]
            if art == 'D3':
                f = max((f for k in K2 for f in k['r3']['f']), key=len); f[0][2] += .5
            if art == 'D4':
                k = next(k for k in K2 if any(q[2] > 1 for f in k['r3']['f'] for q in f))
                for f in k['r3']['f']:
                    for q in f: q[2] = 0.0
            if art == 'D5': H2['koerper'] = [k for k in H2['koerper'] if k.get('rolle') != 'gelaender']
            E2, _ = pruefe(H2, nur, D); an = len(E2[art]) > len(E[art]); ok &= an
            print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        print('GEGENPROBE: schlägt an' if ok else 'GEGENPROBE: schlägt NICHT an'); sys.exit(0 if ok else 1)
    for p in ('D1', 'D2', 'D3', 'D4', 'D5'):
        n = z.get(p, len(E[p])) if p == 'D1' else len(E[p])
        print('%s %s' % (p, 'ok' if not E[p] else 'Befunde %d: %s' % (n, ' · '.join(str(x) for x in E[p][:5]))))
    print('DÄCHER: ok' if not any(E.values()) else 'DÄCHER: %d Befunde' % sum(len(v) for v in E.values())); sys.exit(1 if any(E.values()) else 0)
