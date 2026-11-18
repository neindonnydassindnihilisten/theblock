# Vorbild: SB1–SB4, SB10, SB11, SB15 – Karte 3 als Geometrie, Lieferung L1 (bauzettel-karte3-geometrie.md, Fassung 2; Okay 16.11.2026, 18:47,
# Antworten 19:04: „1. Grünblock ist gut 2. Ja 3. Passt“)
"""Blöcke als Vielecke: Block = Stadtfläche − Straßenraum − Wasser − Bahn − Plätze − Kreiselinsel (geo_raum.py).

Nutzung je Block – **Übernahme der heutigen Entscheidung** (Abweichung vom Zettel, siehe Bauzettel L1): Die Vielecke entstehen nur aus Linien;
welche Nutzung ein Block hat (Bauland mit Nutzungscode oder Grün), wird aus dem heutigen Flächenplan abgelesen, gezählt über die Feldmitten
im Block. Damit bleibt der abgenommene Flächenplan, ohne dass eine Form aus Feldern entsteht.
  - Ein Block, dessen größte Klasse mindestens 90 % hat, bekommt diese Klasse.
  - Sonst (Mischblock, Frage 3: „Grünblock ist gut“): Teilung an der Grenze der Grün-Viertel des Lageplans (Vektor, wie gen.py GRUEN);
    jedes Teil bekommt seine größte Klasse. Ein Mischblock ohne solche Grenze bleibt ganz und wird aufgelistet (keine Grenze aus Feldern).
    Ausnahme: Sackgasse (zweiter Prüfer L1, Befund 4) – die Achse einer Sackgasse, bis zur Blockkante verlängert, teilt den Block,
    wenn danach jedes Teil zu mindestens 80 % eine Klasse hat (heute so am Güterbahnhof: Grün westlich, Gewerbe östlich der Sackgasse).
  - Was schmaler als 6 m ist (Keile, Hälse, Ränder, spitze Ecken; Öffnung mit 3 m), gehört zum Straßenraum (SB15: Keil ist Gehweg).
  - Sonderflächen: das Rechteck „grund“, an Straßenseiten bis zur Blockkante verlängert (höchstens 6 m; Regel 16.11., 01:56), wird aus dem
    Block geschnitten (Code 39); der Rest wird wie jeder Block behandelt.
  - Viertel: das erste Viertel des Lageplans, in dem die Blockmitte liegt (gleiche Reihenfolge wie gen.py: das frühere gewinnt).
Schreibt einen Stand für pruef_geo.py: art/karte3/geo/stand-l1.json."""
import os, sys, json, math
import numpy as np, shapely, shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_raum as GR, boden_formen as BFo

N = 768; M = 3.0; G = N * M
GRUEN = 3; DOMINANT = 0.90; MINDEST = 0.10; SONDER_VERL = 6.0; KEIL = 6.0
GRUEN_VIERTEL = {'Wallanlagen', 'Kleingärten West', 'Kleingärten Ost', 'Volkspark', 'Feldrand', 'Ostrand', 'Brache', 'Werk', 'Bahngelände'}   # wie gen.py GRUEN

def _teile(g): return BFo._teile(g)

def klassen(K):
    T = BFo._rle(K['t'], N); NU = BFo._rle(K['nutzung'], N)
    C = np.full((N, N), -1, np.int16); C[T == 3] = GRUEN; m = (T == 8) & (NU > 0); C[m] = NU[m]; C[(T == 8) & (NU == 0)] = 8
    return C

def zaehle(P, C):
    x0, y0, x1, y1 = P.bounds; i0, i1 = max(int(x0 / M), 0), min(int(x1 / M) + 1, N); j0, j1 = max(int(y0 / M), 0), min(int(y1 / M) + 1, N)
    xs = (np.arange(i0, i1) + .5) * M; ys = (np.arange(j0, j1) + .5) * M; X, Y = np.meshgrid(xs, ys)
    inn = shapely.contains_xy(P, X, Y); c = C[j0:j1, i0:i1][inn]; c = c[c >= 0]
    return c, (X[inn], Y[inn], C[j0:j1, i0:i1][inn])

def sackgassen_teilung(P, K):
    """Teilungen von P entlang verlängerter Achsen von Sackgassen (Straßenende ohne andere Straße), die an P grenzen."""
    ep = []
    for s in K['strassen']:
        for i0, i1 in ((0, 1), (-1, -2)): ep.append((np.array(s['p'][i0], float), np.array(s['p'][i1], float)))
    alle = np.array([e[0] for e in ep]); out = []
    for a_, b_ in ep:
        if (np.hypot(*(alle - a_).T) < 0.5).sum() > 1: continue                  # Ecke, keine Sackgasse
        if any(LineString(s['p']).distance(Point(a_)) < 0.5 and not (np.allclose(s['p'][0], a_) or np.allclose(s['p'][-1], a_)) for s in K['strassen']): continue   # Einmündung
        if P.distance(Point(a_)) > 30: continue
        r = a_ - b_; r = r / (np.hypot(*r) or 1)
        Lr = LineString([a_, a_ + r * 3000])
        t = [u for g in shapely.ops.split(P, Lr).geoms for u in _teile(g) if u.area > 1] if P.intersects(Lr) else []
        if len(t) >= 2: out.append(t)
    return out

HALS = 12.0   # Vorbild: kartenregeln A23 (Häuser 12–16 m tief) – schmaler bleibt hinter einem Wendekreis kein Grundstück

def hals_teilung(P, K):
    # Vorbild: SB5, A23; Entscheidung 16.11.2026, 20:13 („3. So wie es passender wäre“ – Block am Güterbahnhof wie heute an der Sackgasse geteilt)
    """Liegt hinter dem Wendekreis einer Sackgasse weniger als HALS bis zur Blockkante (der Block umschließt die Sackgasse nur mit einem schmalen
    Hals), wird P an der verlängerten Achse der Sackgasse geteilt. Gibt die Teile zurück oder [P]."""
    S = {s['n']: s for s in K['strassen']}
    for w in K.get('wendekreise', []):
        p = S[w['strasse']]['p']; a, b = (np.array(p[-1], float), np.array(p[-2], float)) if w['ende'] == 1 else (np.array(p[0], float), np.array(p[1], float))
        if P.distance(Point(w['x'], w['y'])) > w['r'] + w['sw'] + 1: continue
        r = (a - b) / (np.hypot(*(a - b)) or 1); hit = P.intersection(LineString([a, a + r * 400]))
        if hit.is_empty: continue
        seg = min(getattr(hit, 'geoms', [hit]), key=lambda g: Point(a).distance(g))
        if seg.length >= HALS: continue
        t = [u for g in shapely.ops.split(P, LineString([a, a + r * 3000])).geoms for u in _teile(g) if u.area > 1]
        if len(t) >= 2: return [u for q in t for u in hals_teilung(q, K)]
    return [P]

def sonderflaechen(K, Blk):
    """Rechteck je Sonderfläche, an Straßenseiten bis SONDER_VERL verlängert, im Block."""
    out = []
    for sf in K.get('sonderflaechen', []):
        x0, y0, x1, y1 = sf['grund']; seiten = {s[0]: s[1] for s in sf['seiten']}
        st = lambda k: seiten.get(k) in ('bestehend', 'neu')
        R = box(x0 - (SONDER_VERL if st('West') else 0), y0 - (SONDER_VERL if st('Nord') else 0), x1 + (SONDER_VERL if st('Ost') else 0), y1 + (SONDER_VERL if st('Süd') else 0))
        g_ = box(x0, y0, x1, y1); out.append((sf['n'], shapely.union_all([t for t in _teile(R.intersection(Blk)) if t.intersects(g_)]), g_))     # Splitter jenseits der Straße nicht (Prüfer L1, Befund 2)
    return out

def baue(K, L):
    R = GR.raum(K, L); C = klassen(K)
    frei = box(0, 0, G, G).difference(shapely.union_all([R['strassenraum'], R['wasser'], R['bahn'], R['kreisel_gruen']] + [q for _, q, _ in R['plaetze']]))
    z = dict(misch=0, geteilt=0, ohne_klasse=0, misch_bleibt=[])
    SF = sonderflaechen(K, frei); sfu = shapely.union_all([q for _, q, _ in SF]); frei = frei.difference(sfu)
    SF = [(n, q.buffer(-KEIL / 2, join_style='mitre').buffer(KEIL / 2, join_style='mitre').intersection(q), g) for n, q, g in SF]     # Spitzen der Sonderflächen ab (Prüfer L1: Rathaus 3°)
    frei = frei.union(sfu.difference(shapely.union_all([q for _, q, _ in SF])))                                                     # was abgeht, wird wie freies Land behandelt
    bl = []
    viertel = []; vor = Polygon()
    for v in L['viertel']:
        q = shapely.make_valid(Polygon(v['p'])); viertel.append((v['n'], q.difference(vor))); vor = vor.union(q)
    vname = lambda P: next((n for n, q in viertel if q.contains(P.representative_point())), '')
    GV = shapely.union_all([q for n, q in viertel if n in GRUEN_VIERTEL])          # Grün-Viertel (gen.py GRUEN): Grenze aus dem Lageplan
    # Keile und Dorne: was nirgends 6 m breit ist (SB15: Keil zwischen Grundstückskante und Bordkante ist Gehweg) und Spitzen unter 0,05 m → Straßenraum
    sauber = []; zum_raum = []
    for P in _teile(frei):
        Q = P.buffer(-KEIL / 2, join_style='mitre').buffer(KEIL / 2, join_style='mitre').intersection(P)     # was schmaler als 6 m ist (Hälse, Ränder, Spitzen), geht ab
        for t in _teile(Q):
            if t.buffer(-KEIL / 2, join_style='mitre').is_empty: zum_raum.append(t)
            else: sauber.append(t)
        zum_raum += _teile(P.difference(Q))
    gruen_schmal = []; raum_neu = []
    for t in zum_raum:                                                          # schmale Grünstreifen bleiben Grün (SB15 betrifft Bauland), der Rest wird Straßenraum
        c_, _ = zaehle(t, C)
        (gruen_schmal if len(c_) and (c_ == GRUEN).mean() >= .5 else raum_neu).append(t)
    z['zum_strassenraum_m2'] = round(sum(t.area for t in raum_neu), 1); z['zum_strassenraum_stuecke'] = len(raum_neu); z['schmal_gruen_m2'] = round(sum(t.area for t in gruen_schmal), 1)
    R['strassenraum'] = shapely.union_all([R['strassenraum']] + raum_neu)
    def ordne(P, tiefe=0):
        c, _ = zaehle(P, C)
        if len(c) == 0:
            z['ohne_klasse'] += 1; bl.append(dict(P=P, klasse=-1)); return
        k, n = np.unique(c, return_counts=True); o = np.argsort(-n); f = n / n.sum()
        if f[o[0]] >= DOMINANT or tiefe >= 2 or len(k) < 2 or f[o[1]] < MINDEST:
            bl.append(dict(P=P, klasse=int(k[o[0]]), anteil=round(float(f[o[0]]), 3))); return
        if tiefe == 0: z['misch'] += 1
        g_ = P.intersection(GV)
        if GRUEN in (int(k[o[0]]), int(k[o[1]])) and MINDEST * P.area < g_.area < DOMINANT * P.area:      # Mischblock an einer Grün-Viertelgrenze: dort teilen
            z['geteilt'] += 1
            for t in _teile(g_) + _teile(P.difference(GV)):
                if t.area > 1.0: ordne(t, tiefe + 1)
            return
        for t in sackgassen_teilung(P, K):                                   # Mischblock an einer Sackgasse: ihre Achse bis zur Blockkante verlängert teilt ihn
            cs = [zaehle(u, C)[0] for u in t]
            if all(len(c_) and np.bincount(c_ - c_.min()).max() / len(c_) >= .8 for c_ in cs):
                z['geteilt'] += 1
                for u in t: ordne(u, tiefe + 1)
                return
        z['misch_bleibt'].append([round(P.representative_point().x), round(P.representative_point().y), int(k[o[0]]), round(float(f[o[0]]), 2), int(k[o[1]]), round(float(f[o[1]]), 2)])
        bl.append(dict(P=P, klasse=int(k[o[0]]), anteil=round(float(f[o[0]]), 3)))
    z['hals_geteilt'] = 0
    for P in sauber:
        if P.area < 1.0: continue
        t_ = hals_teilung(P, K); z['hals_geteilt'] += len(t_) > 1
        for q in t_: ordne(q)
    st = dict(strassenraum=R['strassenraum'], wasser=R['wasser'], bahn=R['bahn'], gruen=[], bloecke=[])
    gruen = [b['P'] for b in bl if b['klasse'] == GRUEN] + [R['kreisel_gruen']] + gruen_schmal
    nid = 1
    for b in bl:
        if b['klasse'] == GRUEN: continue
        st['bloecke'].append(dict(id=nid, nutzung=b['klasse'], viertel=vname(b['P']), P=b['P'], anteil=b.get('anteil'))); nid += 1
    for n, q, _ in SF:
        for t in _teile(q): st['bloecke'].append(dict(id=nid, nutzung=39, viertel=vname(t), P=t, sonder=n)); nid += 1
    for art, q, n in R['plaetze']:
        st['bloecke'].append(dict(id=nid, nutzung=21 if art == 'markt' else 20, viertel=vname(q), P=q, platz=n)); nid += 1
    st['gruen'] = shapely.union_all(gruen); z['bloecke'] = len(st['bloecke']); z['gruen_stuecke'] = len(_teile(st['gruen']))
    return st, z

def _ring(c): return [[round(x, 2), round(y, 2)] for x, y in c.coords]
def _vl(g): return [[_ring(t.exterior)] + [_ring(i) for i in t.interiors] for t in _teile(g)]     # je Vieleck: Außenring, dann Löcher

def stabile_nummern(st, alt):
    """Block-Nummern bleiben, wenn sich nur einzelne Blöcke ändern (Auftrag 2026-11-18-1847: der Bahnhofsvorplatz verschob alle Nummern; hand.json, Teilung und
    Häuser verweisen auf sie): gleicher Block (Unterschied ≤ 1 m²) behält seine Nummer; ein geänderter Block die des alten mit der größten Überdeckung
    (≥ 50 % des neuen, nur einmal vergeben); neue Blöcke bekommen Nummern hinter der höchsten alten."""
    A = {}
    for b in alt['bloecke']:
        p = b['p']; A[b['id']] = shapely.make_valid(shapely.MultiPolygon([Polygon(r[0], r[1:]) for r in p]) if isinstance(p[0][0][0], list) else Polygon(p[0], p[1:]))
    baum = shapely.STRtree(list(A.values())); ids = list(A.keys()); vergeben = set(); neu = []; z = dict(gleich=0, geaendert=0, neu=0, weg=0)
    for b in st['bloecke']:
        kand = [ids[i] for i in baum.query(b['P'])]
        gl = [i for i in kand if i not in vergeben and A[i].symmetric_difference(b['P']).area <= 1.0]
        if gl: b['id'] = gl[0]; vergeben.add(gl[0]); z['gleich'] += 1
        else: neu.append((b, kand))
    rest = []
    for b, kand in neu:
        ue = sorted(((A[i].intersection(b['P']).area, i) for i in kand if i not in vergeben), reverse=True)
        if ue and ue[0][0] >= .5 * b['P'].area: b['id'] = ue[0][1]; vergeben.add(ue[0][1]); z['geaendert'] += 1
        else: rest.append(b)
    nid = max(ids) + 1
    for b in rest: b['id'] = nid; nid += 1; z['neu'] += 1
    z['weg'] = len(set(ids) - vergeben); st['bloecke'].sort(key=lambda b: b['id'])
    return z

def schreibe(st, datei):
    D = dict(strassenraum=_vl(st['strassenraum']), wasser=_vl(st['wasser']), bahn=_vl(st['bahn']), gruen=_vl(st['gruen']),
             bloecke=[dict(id=b['id'], nutzung=b['nutzung'], viertel=b['viertel'], p=_vl(b['P']), **{k: b[k] for k in ('sonder', 'platz', 'anteil') if b.get(k) is not None})
                      for b in st['bloecke']], grundstuecke=[], linien=[])
    os.makedirs(os.path.dirname(datei), exist_ok=True); json.dump(D, open(datei, 'w'), separators=(',', ':'))

if __name__ == '__main__':
    import shapely.ops
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    K = json.load(open('art/karte3/karte.json')); L = json.load(open('art/karte3/lage.json'))
    st, z = baue(K, L)
    if os.path.exists('art/karte3/geo/stand-l1.json'): z['nummern'] = stabile_nummern(st, json.load(open('art/karte3/geo/stand-l1.json')))
    schreibe(st, 'art/karte3/geo/stand-l1.json'); print(json.dumps(z))
