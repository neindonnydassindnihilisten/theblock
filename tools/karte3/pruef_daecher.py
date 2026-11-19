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
    SRF = D['_SRF'] if D and D.get('_SRF') is not None else shapely.union_all([shapely.make_valid(Polygon(r[0], r[1:])) for r in D['strassenraum']] + ([box(*D['vorplatz'])] if D.get('vorplatz') else [])).buffer(.8) if D and D.get('strassenraum') else None   # Straßenfront (D12)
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
        klein = sum(1 for f in Fp if f.area < .2)                              # Fassung 3: 0,2 m² wie im Bauzettel (zweiter Prüfer 00:14, Befund 10)
        if klein: E['D8'].append((k['haus'], '%d Splitterflächen' % klein))
        if max(hs) > 8 * t + .05: E['D9'].append((k['haus'], 'Dach %.2f m hoch: tiefer als 16 m' % max(hs)))
        treff = collections.defaultdict(set)                                    # verschiedene Flächen je Punkt (eine Fläche kann einen Punkt zweimal berühren)
        for fi_, f in enumerate(r3['f']):
            for q in f:
                if q[2] > .5: treff[(round(q[0], 1), round(q[1], 1))].add(fi_)
        treff = {p_: len(v) for p_, v in treff.items()}
        if treff and max(treff.values()) >= 5: E['D10'].append((k['haus'], '%d Flächen an einem Punkt (Zeltdach)' % max(treff.values())))
        # Fassung 3 (Auftrag 2026-11-19-0506): D7b Giebelspitze auf dem First, D11 Firstsenke, D12 an Eckhäusern First an jeder Straßenfront ab 12 m (kürzer: Walm an der Ecke ist traufständig)
        for g in ([] if k.get('pult') else r3.get('g', [])):                     # Pult-Flügel: die Seitenwände steigen bis unters Pult, kein First
            top = max(g, key=lambda q: q[2])
            if top[2] < .3: continue
            an = {fi_ for fi_, f in enumerate(r3['f']) for q in f if math.dist(q[:2], top[:2]) < .05 and abs(q[2] - top[2]) < .05}
            weiter = math.dist(top[:2], g[0][:2]) < .05 or math.dist(top[:2], g[-1][:2]) < .05   # Spitze am Ende: Wand geht um die Ecke, der nächste Giebel steigt weiter
            if weiter and any(g2 is not g and any(math.dist(q[:2], top[:2]) < .05 and q[2] >= top[2] - .05 for q in g2) for g2 in r3['g']): continue
            if len(an) < 2: E['D7'].append((k['haus'], 'Giebelspitze %.2f m nicht auf dem First' % top[2])); break
        nachbar = collections.defaultdict(set); hoehe = {}
        for f in r3['f']:
            for a, b in zip(f, f[1:] + f[:1]):
                if a[2] > .3 and b[2] > .3 and math.dist(a[:2], b[:2]) > .05:
                    ka, kb = (round(a[0], 2), round(a[1], 2)), (round(b[0], 2), round(b[1], 2)); nachbar[ka].add(kb); nachbar[kb].add(ka); hoehe[ka] = a[2]; hoehe[kb] = b[2]
        senke = max([min(sorted(hoehe[u] - hoehe[v] for u in nachbar[v])[-2:]) for v in nachbar if len(nachbar[v]) >= 2] or [0])
        if senke > .5: E['D11'].append((k['haus'], 'Firstsenke %.2f m' % senke))
        fronten = []
        if SRF is not None:                                                     # Ecke = Straßenfronten in mindestens zwei Richtungen (SB7: Eckhaus traufständig an beiden Straßen)
            C_ = list(P[i].exterior.coords) if P[i].geom_type == 'Polygon' else []
            for a, b in zip(C_, C_[1:]):
                L_ = math.dist(a, b)
                if L_ >= 3 and LineString([a, b]).intersection(SRF).length > .7 * L_: fronten.append(math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180)
        eck_ = any(min(abs(x - y), 180 - abs(x - y)) > 30 for x in fronten for y in fronten)
        if SRF is not None and eck_:                                            # je Straßenfront (Kanten fast in einer Flucht zusammengefasst): First ≥ 30 % der Frontlänge
            C_ = list(P[i].exterior.coords); laeufe = []
            for a, b in zip(C_, C_[1:]):
                L_ = math.dist(a, b)
                if L_ < .3 or LineString([a, b]).intersection(SRF).length < .7 * L_: laeufe.append(None); continue
                w_ = math.atan2(b[1] - a[1], b[0] - a[0])
                if laeufe and laeufe[-1] is not None and abs((w_ - laeufe[-1][2] + math.pi) % (2 * math.pi) - math.pi) < math.radians(15): laeufe[-1][1].append(b)
                else: laeufe.append([w_, [a, b], w_])
            for lf in [x for x in laeufe if x]:
                pts = lf[1]; L_ = sum(math.dist(pts[j_], pts[j_ + 1]) for j_ in range(len(pts) - 1))
                if L_ < 12: continue
                linie = LineString(pts); u = (math.cos(lf[0]), math.sin(lf[0]))
                fl_ = [f for f in r3['f'] if any(a[2] < .05 and b[2] < .05 and math.dist(a[:2], b[:2]) > .3 and linie.distance(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) < .1 for a, b in zip(f, f[1:] + f[:1]))]
                if not fl_: continue
                zm = max(q[2] for f in fl_ for q in f); oben_ = [(q[0] - pts[0][0]) * u[0] + (q[1] - pts[0][1]) * u[1] for f in fl_ for q in f if q[2] > zm - .05]
                if max(oben_) - min(oben_) < .3 * L_: E['D12'].append((k['haus'], 'kein First an der Straßenfront (%.0f m)' % L_)); break
    # Fassung 3: D6b Nähte zwischen Körpern desselben Hauses (absolute Höhe), D13 Hof ohne Zugang
    def dachhoehe(k, x, y):
        best = None
        for f in k['r3']['f']:
            if _flaeche(f).distance(Point(x, y)) < .03:
                A_ = np.array(f, float); c_, *_ = np.linalg.lstsq(np.c_[A_[:, 0], A_[:, 1], np.ones(len(A_))], A_[:, 2], rcond=None); h_ = c_[0] * x + c_[1] * y + c_[2]
                best = h_ if best is None else max(best, h_)
        return None if best is None else best + k['oben']
    R = [i for i, k in enumerate(K) if k.get('r3')]
    for x_ in range(len(R)):
        for y_ in range(x_ + 1, len(R)):
            ka, kb = K[R[x_]], K[R[y_]]
            if ka['haus'] != kb['haus'] or P[R[x_]].distance(P[R[y_]]) > .05: continue
            g_ = P[R[x_]].buffer(.02).intersection(P[R[y_]].buffer(.02))
            if g_.area < .1: continue
            linie = P[R[x_]].boundary.intersection(P[R[y_]].buffer(.03)); worst = 0.0
            for seg in getattr(linie, 'geoms', [linie]):
                if not hasattr(seg, 'interpolate') or seg.length < .3: continue
                for d_ in np.linspace(0, seg.length, max(3, int(seg.length / .5) + 1)):
                    q_ = seg.interpolate(d_); ha, hb = dachhoehe(ka, q_.x, q_.y), dachhoehe(kb, q_.x, q_.y)
                    if ha is not None and hb is not None and min(ha, hb) > max(ka['oben'], kb['oben']) + .05: worst = max(worst, abs(ha - hb))
            if worst > .05: E['D6'].append((ka['haus'], 'Stufe %.2f m zwischen zwei Körpern' % worst))
    haeuser = collections.defaultdict(list)
    for i, k in enumerate(K):
        if k['teil'] not in ('gelaender', 'oberlicht'): haeuser[k['haus']].append(P[i])
    DFH = collections.defaultdict(list)
    for d_ in H.get('durchfahrten', []): DFH[d_['haus']].append(shapely.make_valid(Polygon(d_['kasten'])))
    for h_, ps in haeuser.items():
        U_ = shapely.union_all([p_.buffer(.05, join_style=2) for p_ in ps]).buffer(-.05, join_style=2)
        for teil_ in getattr(U_, 'geoms', [U_]):
            for ring in getattr(teil_, 'interiors', []):
                hof = Polygon(ring)
                if hof.area > 2 and not any(d_.intersects(hof.buffer(.5)) for d_ in DFH[h_]): E['D13'].append((h_, 'Hof %.0f m² ohne Zugang' % hof.area))
    gr = {g['id']: shapely.make_valid(shapely.MultiPolygon([Polygon(r[0], r[1:]) for r in g['p']])) for g in ((D or {}).get('grundstuecke', []) + H.get('ersatz_grund', []))}
    for i, k in enumerate(K):
        if k['teil'] == 'fluegel':
            G0 = gr.get(k.get('grund'))                                           # Fassung 3, D14: Flügel bleibt auf dem Grundstück und lässt Durchfahrten frei (zweiter Prüfer 19.11., Befund 1)
            if G0 is not None and P[i].difference(G0).area > .5: E['D14'].append((k['haus'], 'Flügel %.1f m² außerhalb des Grundstücks' % P[i].difference(G0).area))
            for d_ in H.get('durchfahrten', []):
                if P[i].intersection(shapely.make_valid(Polygon(d_['kasten']))).area > .5: E['D14'].append((k['haus'], 'Flügel in einer Durchfahrt')); break
            if k.get('f') != 2 and not k.get('pult'): E['D5'].append((k['haus'], 'Seitenflügel ohne Pultdach')); continue
            G = gr.get(k.get('grund'))
            if G is not None:
                fh = k.get('fh') or [0, 0]; c = P[i].centroid; hoch = Point(c.x + fh[0] * 3, c.y + fh[1] * 3); tief = Point(c.x - fh[0] * 3, c.y - fh[1] * 3)
                if G.boundary.distance(hoch) > G.boundary.distance(tief): E['D5'].append((k['haus'], 'Pultdach fällt zur Grenze'))
        if k['teil'] == 'terrasse':
            gl = [P[j] for j in baum.query(P[i].buffer(.5)) if K[j].get('rolle') == 'gelaender' and K[j]['haus'] == k['haus']]
            hoeher = [P[j] for j in baum.query(P[i].buffer(.3)) if j != i and K[j].get('rolle') not in ('gelaender', 'oberlicht') and K[j]['oben'] > k['oben'] + .5]   # Fassung 3: höhere Wände (auch des Nachbarn) brauchen kein Geländer
            frei = P[i].exterior.difference(shapely.union_all(hoeher or [Polygon()]).buffer(.3))
            for j in baum.query(P[i].buffer(.5)):
                if K[j].get('rolle') == 'gelaender' and K[j]['haus'] == k['haus'] and hoeher and P[j].intersection(shapely.union_all(hoeher).buffer(.15)).area > .3 * P[j].area: E['D5'].append((k['haus'], 'Geländer vor einer höheren Wand')); break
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
    E, _ = pruefe(H); ok = not any(E[a] for a in ('D2', 'D3', 'D6', 'D7', 'D8', 'D9', 'D11', 'D13')) and [h for h, _ in E['D10']] == ['B']
    # Fassung 3: D7b, D11, D12, D13, D6b je mit einem künstlichen Haus, das anschlagen muss (A bleibt sauber)
    sh = lambda F, dx, dy: [[[q[0] + dx, q[1] + dy, q[2]] for q in f] for f in F]
    W = lambda haus, dx, dy, **x: dict(haus=haus, teil='vorder', p=[[dx, dy], [dx + 10, dy], [dx + 10, dy + 20], [dx, dy + 20]], fn=40, oben=10, r3=dict(f=sh(walm, dx, dy), g=x.get('g', [])))
    sattel = lambda h, dx: [[[dx, 0, 0], [dx + 10, 0, 0], [dx + 10, 5, h], [dx, 5, h]], [[dx, 10, 0], [dx, 5, h], [dx + 10, 5, h], [dx + 10, 10, 0]]]
    h7 = 7 * t; walm14 = [[[100, 0, 0], [114, 0, 0], [107, 7, h7]], [[114, 0, 0], [114, 20, 0], [107, 13, h7], [107, 7, h7]], [[114, 20, 0], [100, 20, 0], [107, 13, h7]], [[100, 20, 0], [100, 0, 0], [107, 7, h7], [107, 13, h7]]]
    K3 = [W('A', 0, 0), dict(haus='C', teil='vorder', p=[[100, 0], [114, 0], [114, 20], [100, 20]], fn=40, oben=10, r3=dict(f=walm14, g=[])), W('G7', 200, 0, g=[[[200, 0, 0], [205, 0, 9], [210, 0, 0]]]),
          dict(haus='S11', teil='vorder', p=[[300, 0], [310, 0], [310, 5], [300, 5]], fn=40, oben=10, r3=dict(f=[[[300, 0, 0], [300, 5, 3], [305, 5, 2]], [[305, 5, 2], [310, 5, 3], [310, 0, 0]]], g=[])),
          dict(haus='D6B', teil='vorder', p=[[400, 0], [410, 0], [410, 10], [400, 10]], fn=40, oben=10, r3=dict(f=sattel(5 * t, 400), g=[])),
          dict(haus='D6B', teil='vorder', p=[[410, 0], [420, 0], [420, 10], [410, 10]], fn=40, oben=10, r3=dict(f=sattel(5 * t + .5, 410), g=[]))]
    K3 += [dict(haus='HOF', teil='vorder', p=q, oben=10) for q in ([[500, 0], [530, 0], [530, 10], [500, 10]], [[500, 20], [530, 20], [530, 30], [500, 30]], [[500, 10], [510, 10], [510, 20], [500, 20]], [[520, 10], [530, 10], [530, 20], [520, 20]])]
    Dk = dict(strassenraum=[[[[-12, 0], [-0.5, 0], [-0.5, 20], [-12, 20]]], [[[85, -10], [115, -10], [115, -0.5], [85, -0.5]]], [[[85, 0], [99.5, 0], [99.5, 20], [85, 20]]]])   # A: nur lange Seite (kein Eckhaus); C: Ecke, lange Seite mit First, kurze 10 m Walm – Gegenprobe mit 12 m: C wird 20 × 14 gestreckt
    E3, _ = pruefe(dict(koerper=K3), None, Dk)
    erw = dict(D7={'G7'}, D11={'S11'}, D12={'C'}, D13={'HOF'}); hat = {a_: {h for h, _ in E3[a_]} for a_ in erw}
    ok3 = all(erw[a_] <= hat[a_] and 'A' not in hat[a_] for a_ in erw) and any(h == 'D6B' and 'Körpern' in w for h, w in E3['D6']) and 'A' not in {h for h, _ in E3['D12']}
    if not ok3: print('SELBSTTEST Fassung 3: FEHLER', {a_: sorted(hat[a_]) for a_ in erw}, E3['D6'])
    ok = ok and ok3
    print('SELBSTTEST: ok (Walmdach ohne Befund, Zeltdach D10; Fassung 3: D6b, D7b, D11, D12, D13)' if ok else 'SELBSTTEST: FEHLER ' + str(dict(E))); return ok


if __name__ == '__main__':
    if '--selbsttest' in sys.argv: sys.exit(0 if selbsttest() else 1)
    a = sys.argv[1:]; H = json.load(open(a[0])); nur = [[float(v) for v in t.split(',')] for t in a[a.index('--nur') + 1].split(';')] if '--nur' in a else None
    D = json.load(open(a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'))
    E, z = pruefe(H, nur, D)
    if '--gegenprobe' in a:
        ok = True
        mit = [k for k in H['koerper'] if k.get('r3')]
        for art in ('D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14'):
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
    for p in ('D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14'):
        n = z.get(p, len(E[p])) if p == 'D1' else len(E[p])
        print('%s %s' % (p, 'ok' if not E[p] else 'Befunde %d: %s' % (n, ' · '.join(str(x) for x in E[p][:5]))))
    print('DÄCHER: ok' if not any(E.values()) else 'DÄCHER: %d Befunde' % sum(len(v) for v in E.values())); sys.exit(1 if any(E.values()) else 0)
