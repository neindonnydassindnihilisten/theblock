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
  Fassung 2 (Auftrag 2026-11-18-2343, nach dem zweiten Prüfer der Probe, vor dem Neubau geschrieben):
  D4  zählt jetzt auch Terrassen des Nachbarn als Nachbar (dort steht in echt eine Brandwand mit Giebel).
  D6  Nähte: an jeder gemeinsamen Kante zweier Dachflächen (≥ 0,3 m) weichen die Höhen beider Ebenen höchstens 1 cm ab.
  D7  keine Spitze: kein Dachpunkt erreicht die Kappe (7 m) und jedes Giebelprofil steigt bis zu genau einer Spitze und fällt dann, nirgends steiler als das Dach.
  D8  keine Splitter: keine Dachfläche unter 0,05 m².
  D9  Tiefe: kein gedeckter Teil tiefer als 16 m (Dachhöhe höchstens 8 m × tan Neigung + 5 cm; SB7).
  D10 kein Zeltdach: an keinem Dachpunkt über 0,5 m treffen fünf oder mehr Flächen zusammen (Eckhaus traufständig, SB7).
--selbsttest: künstliches Walmdach (ohne Befund) und Zeltdach (D10) – für D10, solange am Stand kein Haus ohne Befund ist.
--gegenprobe: ein Dach verschoben (D2), eine Fläche verbogen (D3), eine Brandwand-Kante als Traufe (D4), ein Geländer entfernt (D5), eine Naht 10 cm versetzt (D6),
  ein Giebelpunkt auf die Kappe (D7), eine Splitterfläche dazu (D8), ein Dach 2 m höher (D9), ein Fächer aus sechs Flächen (D10) – jede muss anschlagen.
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


def _flaeche(f):
    """Grundriss einer Dachfläche als (Multi-)Polygon – make_valid kann eine GeometryCollection liefern, deren Rand fehlt (F53)."""
    g = shapely.make_valid(Polygon([(q[0], q[1]) for q in f]))
    teile = [x for x in getattr(g, 'geoms', [g]) if x.geom_type in ('Polygon', 'MultiPolygon')]
    return shapely.union_all(teile) if teile else Polygon()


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
        nb = [P[j] for j in baum.query(P[i].buffer(.3)) if K[j]['haus'] != k['haus'] and K[j]['teil'] not in ('gelaender', 'oberlicht') and P[j].distance(P[i]) < .3]   # Fassung 2: auch Terrassen des Nachbarn (zweiter Prüfer 23:08, Befund 3)
        if nb:
            NB = shapely.union_all(nb).buffer(.3)
            for f in r3['f']:
                for a, b in zip(f, f[1:] + f[:1]):
                    if a[2] < .05 and b[2] < .05 and math.dist(a[:2], b[:2]) > 1:
                        if LineString([a[:2], b[:2]]).intersection(NB).length > 1.0: E['D4'].append((k['haus'], 'Traufe an der Brandwand')); break
        # Fassung 2: D6 Nähte, D7 Spitze und Giebelprofil, D8 Splitter, D9 Tiefe, D10 Zeltdach
        fn = k.get('fn', 40); t = math.tan(math.radians(fn)); ebenen = []
        for f in r3['f']:
            A_ = np.array(f, float); c_, *_ = np.linalg.lstsq(np.c_[A_[:, 0], A_[:, 1], np.ones(len(A_))], A_[:, 2], rcond=None); ebenen.append(c_)
        Fp = [_flaeche(f) for f in r3['f']]; FB = STRtree(Fp); stufe = 0.0
        for a_ in range(len(Fp)):
            for b_ in FB.query(Fp[a_].buffer(.01)):
                if b_ <= a_: continue
                g_ = Fp[a_].boundary.intersection(Fp[b_].boundary)
                if g_.is_empty or g_.length < .3: continue
                for seg in getattr(g_, 'geoms', [g_]):
                    if seg.length < .05 or not hasattr(seg, 'interpolate'): continue
                    for d_ in np.linspace(0, seg.length, max(3, int(seg.length / .25) + 1)):
                        q_ = seg.interpolate(d_); ca, cb = ebenen[a_], ebenen[b_]
                        stufe = max(stufe, abs((ca[0] - cb[0]) * q_.x + (ca[1] - cb[1]) * q_.y + ca[2] - cb[2]))
        if stufe > .01: E['D6'].append((k['haus'], 'Stufe %.2f m an einer Naht' % stufe))
        if max(hs) > KAPPE - .01: E['D7'].append((k['haus'], 'Dach erreicht die Kappe (%.2f m)' % max(hs)))
        for g in r3.get('g', []):
            zs = [q[2] for q in g]; s0 = [math.dist(g[0][:2], q[:2]) for q in g]; top = int(np.argmax(zs))
            auf = all(zs[j + 1] >= zs[j] - .02 for j in range(top)); ab = all(zs[j + 1] <= zs[j] + .02 for j in range(top, len(zs) - 1))
            steil = any(abs(zs[j + 1] - zs[j]) > (t * 1.04) * max(abs(s0[j + 1] - s0[j]), 1e-6) + .02 for j in range(1, len(zs) - 2))   # senkrecht nur an den Enden (Wandecke, an der der nächste Giebel weitergeht)
            if not (auf and ab) or steil: E['D7'].append((k['haus'], 'Giebelprofil mit Knick oder Spitze')); break
        klein = sum(1 for f in Fp if f.area < .05)
        if klein: E['D8'].append((k['haus'], '%d Splitterflächen' % klein))
        if max(hs) > 8 * t + .05: E['D9'].append((k['haus'], 'Dach %.2f m hoch: tiefer als 16 m' % max(hs)))
        treff = collections.defaultdict(set)                                    # verschiedene Flächen je Punkt (eine Fläche kann einen Punkt zweimal berühren)
        for fi_, f in enumerate(r3['f']):
            for q in f:
                if q[2] > .5: treff[(round(q[0], 1), round(q[1], 1))].add(fi_)
        treff = {p_: len(v) for p_, v in treff.items()}
        if treff and max(treff.values()) >= 5: E['D10'].append((k['haus'], '%d Flächen an einem Punkt (Zeltdach)' % max(treff.values())))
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


def selbsttest():
    """Künstliche Häuser: Walmdach 10 × 20 m (sauber) und Zeltdach über einem 17-Eck (D10) – für Prüfungen, die am heutigen Stand nicht gegenzuprüfen sind."""
    t = math.tan(math.radians(40)); h = 5 * t
    walm = [[[0, 0, 0], [10, 0, 0], [5, 5, h]], [[10, 0, 0], [10, 20, 0], [5, 15, h], [5, 5, h]], [[10, 20, 0], [0, 20, 0], [5, 15, h]], [[0, 20, 0], [0, 0, 0], [5, 5, h], [5, 15, h]]]
    n = 17; pts = [(50 + 5 * math.cos(2 * math.pi * i / n), 50 + 5 * math.sin(2 * math.pi * i / n)) for i in range(n)]; zt = 5 * math.cos(math.pi / n) * t
    zelt = [[[*pts[i], 0], [*pts[(i + 1) % n], 0], [50, 50, zt]] for i in range(n)]
    H = {'koerper': [{'haus': 'A', 'teil': 'vorder', 'p': [[0, 0], [10, 0], [10, 20], [0, 20]], 'fn': 40, 'r3': {'f': walm, 'g': []}},
                     {'haus': 'B', 'teil': 'vorder', 'p': [list(q) for q in pts], 'fn': 40, 'r3': {'f': zelt, 'g': []}}]}
    E, _ = pruefe(H); ok = not any(E[a] for a in ('D2', 'D3', 'D6', 'D7', 'D8', 'D9')) and [h for h, _ in E['D10']] == ['B']
    print('SELBSTTEST: ok (Walmdach ohne Befund, Zeltdach D10)' if ok else 'SELBSTTEST: FEHLER ' + str(dict(E))); return ok


if __name__ == '__main__':
    if '--selbsttest' in sys.argv: sys.exit(0 if selbsttest() else 1)
    a = sys.argv[1:]; H = json.load(open(a[0])); nur = [[float(v) for v in t.split(',')] for t in a[a.index('--nur') + 1].split(';')] if '--nur' in a else None
    D = json.load(open(a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'))
    E, z = pruefe(H, nur, D)
    if '--gegenprobe' in a:
        ok = True
        mit = [k for k in H['koerper'] if k.get('r3')]
        for art in ('D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10'):
            H2 = copy.deepcopy(H); K2 = [k for k in H2['koerper'] if k.get('r3')]
            sauber = {h for h, _ in E[art]}; K2 = [k for k in K2 if k['haus'] not in sauber] + [k for k in K2 if k['haus'] in sauber]   # zuerst ein Haus ohne Befund dieser Art, sonst schlägt die Probe nicht sichtbar an
            if art == 'D2': K2[0]['r3']['f'][0] = [[q[0] + 3, q[1], q[2]] for q in K2[0]['r3']['f'][0]]
            if art == 'D3':
                f = max((f for k in K2 for f in k['r3']['f']), key=len); f[0][2] += .5
            if art == 'D4':
                k = next(k for k in K2 if any(q[2] > 1 for f in k['r3']['f'] for q in f))
                for f in k['r3']['f']:
                    for q in f: q[2] = 0.0
            if art == 'D5': H2['koerper'] = [k for k in H2['koerper'] if k.get('rolle') != 'gelaender']
            if art == 'D6':                                                     # eine ganze Fläche 10 cm angehoben: Stufe an ihren Nähten
                k = next(k for k in K2 if len(k['r3']['f']) >= 2)
                for q in k['r3']['f'][0]: q[2] += .1
            if art == 'D7':
                k = K2[0]; k['r3']['f'][0][0][2] = KAPPE
            if art == 'D8':
                k = K2[0]; x, y = k['r3']['f'][0][0][:2]; k['r3']['f'].append([[x, y, 0.0], [x + .1, y, 0.0], [x, y + .1, 0.0]])
            if art == 'D9':
                k = K2[0]
                for f in k['r3']['f']:
                    for q in f: q[2] += 2.0 if q[2] > 0 else 0.0
            if art == 'D10':
                k = K2[0]; x, y = k['r3']['f'][0][0][:2]
                for j in range(6): k['r3']['f'].append([[x + 3, y + 3, 1.0], [x + 3 + math.cos(j), y + 3 + math.sin(j), 0.0], [x + 3 + math.cos(j + 1), y + 3 + math.sin(j + 1), 0.0]])
            E2, _ = pruefe(H2, nur, D); an = len(E2[art]) > len(E[art]) or (art not in ('D4', 'D5') and len({h for h, _ in E2[art]}) > len(sauber)); ok &= an
            if not an and K2 and K2[0]['haus'] in sauber: print('Gegenprobe %s: kein Haus ohne Befund dieser Art – am heutigen Stand nicht prüfbar' % art)
            print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        print('GEGENPROBE: schlägt an' if ok else 'GEGENPROBE: schlägt NICHT an'); sys.exit(0 if ok else 1)
    for p in ('D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10'):
        n = z.get(p, len(E[p])) if p == 'D1' else len(E[p])
        print('%s %s' % (p, 'ok' if not E[p] else 'Befunde %d: %s' % (n, ' · '.join(str(x) for x in E[p][:5]))))
    print('DÄCHER: ok' if not any(E.values()) else 'DÄCHER: %d Befunde' % sum(len(v) for v in E.values())); sys.exit(1 if any(E.values()) else 0)
