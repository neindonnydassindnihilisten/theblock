#!/usr/bin/env python3
# AUSBAU-E (Auftrag 2026-11-29-2319-ausbau-e, Bauzettel docs/plan/bauzettel-innen-ab.md): Innenräume aus den Vorlagen (daten/innen/*.json) in die Welt setzen.
"""Aufruf: python3 tools/karte3/innen_daten.py [haeuser.json] [--aus art/karte3/innen/innen-daten.json]

Liest daten/innen/kesselhaus.json (Einzelstück, nahtlos) und daten/innen/laden-hinterzimmer.json (Vorlage, Schnitt), die Häuser (Hülle des Kesselhauses,
Haus des Ladens), Läden, Türen (gehwege.json) und das Gelände wie der Motor (art/karte3/l3, welt_kanten.hoehe auf Zentimeter gerundet wie welt3.py).
Schreibt alles in Weltkoordinaten (x, z, Höhe y absolut): Umriss, Böden je Ebene, Treppen, Körper für die Kollision (Wand, Geländer, Säule, Möbel, Treppe),
Wandstücke fürs Bild (mit Bezug auf den Körper der Hülle, damit der Motor Farbe und Geschosslinien genau wie draußen rechnet), Öffnungen, Stellflächen, Türen.
Dieselbe Datei lesen die Probe-Spieldatei (welt3.py mit INNEN=1) und test/k3-innen.cjs (F58).
Nichts hier ändert Stadtdaten, Häuser oder die Hauptspieldatei."""
import json, math, os, sys
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box, MultiLineString
from shapely.ops import unary_union
import shapely

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import welt_kanten as WK

R2 = lambda v: round(float(v), 3)


def gelaende():
    """Höhe wie der Motor (welt3.py: Z auf Zentimeter, Bruchkanten aus bruch.npy)."""
    K = json.load(open('art/karte3/l3/karte.json')); M = float(K['massstab_m'])
    Z = np.load('art/karte3/l3/hoehe.npy').astype(np.float32); Z = (np.round(Z * 100) / 100).astype(np.float32)
    B = np.load('art/karte3/l3/bruch.npy').astype(np.uint8); CB = WK.zellen(B)
    return lambda x, z: float(WK.hoehe(Z, B, M, x, z, CB)[0])


def hoechster(hoehe, poly, schritt=0.5):
    """Hilfsfunktion: höchster Geländepunkt im Vieleck (Raster schritt), damit der Boden innen nicht unter dem Gelände liegt."""
    x0, z0, x1, z1 = poly.bounds; m = -1e9
    for x in np.arange(x0, x1 + 1e-6, schritt):
        for z in np.arange(z0, z1 + 1e-6, schritt):
            if poly.buffer(1e-6).contains(Point(x, z)): m = max(m, hoehe(x, z))
    return m


def quad(P, s0, s1, q0, q1): return [P(s0, q0), P(s1, q0), P(s1, q1), P(s0, q1)]


def prisma(liste, p, y0, y1, art, name=None, **kw):
    liste.append(dict(p=[[R2(a), R2(b)] for a, b in p], y0=R2(y0), y1=R2(y1), art=art, **({'name': name} if name else {}), **kw))


def rechtecke_ohne(t0, t1, y0, y1, loecher):
    """Hilfsfunktion: Rechteck [t0,t1]×[y0,y1] ohne die Öffnungen (je (a, b, c, d) = t von a bis b, y von c bis d) als Liste von Rechtecken."""
    ts = sorted({t0, t1} | {min(max(v, t0), t1) for o in loecher for v in o[:2]}); out = []
    for a, b in zip(ts, ts[1:]):
        if b - a < 1e-4: continue
        m = (a + b) / 2; ys = sorted({y0, y1} | {min(max(v, y0), y1) for o in loecher if o[0] <= m <= o[1] for v in o[2:]})
        for c, d in zip(ys, ys[1:]):
            if d - c < 1e-4: continue
            if any(o[0] <= m <= o[1] and o[2] <= (c + d) / 2 <= o[3] for o in loecher): continue
            out.append((a, b, c, d))
    return out


def kesselhaus(H, hoehe):
    V = json.load(open('daten/innen/kesselhaus.json'))
    KH = [k for k in H['koerper'] if k.get('sonder') == 'Kesselhaus']
    hp = next(k for k in KH if k['rolle'] == 'haupt')['p']                       # rechteck(40, 53, -7.25, 7.25): vl, vr, hr, hl (sonderbauten.py)
    vl, vr, hl = np.array(hp[0]), np.array(hp[1]), np.array(hp[3])
    a = (hl - vl) / 13.0; r = (vr - vl) / 14.5; T = vl - a * 40 + r * 7.25
    assert abs(np.linalg.norm(a) - 1) < 2e-3 and abs(np.linalg.norm(r) - 1) < 2e-3 and abs(a @ r) < 2e-3, 'Rahmen des Kesselhauses passt nicht'
    P = lambda s, q: (float(T[0] + a[0] * s + r[0] * q), float(T[1] + a[1] * s + r[1] * q))
    L = lambda x, z: (float((np.array([x, z]) - T) @ a), float((np.array([x, z]) - T) @ r))
    # Hülle: Körper je Rolle und Lage im Rahmen
    def finde(h):
        for k in KH:
            if k['rolle'] != h['rolle']: continue
            cs, cq = L(*Polygon(k['p']).centroid.coords[0])
            if h['s'][0] - .5 <= cs <= h['s'][1] + .5 and h['q'][0] - .5 <= cq <= h['q'][1] + .5: return k
        raise SystemExit('Hülle nicht gefunden: %s' % h)
    HU = [dict(spec=h, k=finde(h)) for h in V['huelle']]
    AUF = [k for k in KH if k['rolle'] in {x['rolle'] for x in V['aufsatz']}]
    umriss = unary_union([Polygon(h['k']['p']) for h in HU]).buffer(0)
    assert umriss.geom_type == 'Polygon', 'Umriss ist kein einfaches Vieleck'
    unten = min(h['k']['unten'] for h in HU)
    y0 = max(unten, hoechster(hoehe, umriss) + .03)                              # Boden innen: über dem Gelände (sonst deckt es den Boden)
    y1 = y0 + V['ebenen'][1]['y']; d = V['wand_dicke']
    W = []; KOERPER = []; OEFF = []
    # Wandstücke aus den Kanten der Hülle: Kante, die eine andere Hülle teilt, nur über deren Traufe (Wand über dem niedrigeren Dach)
    for hi, h in enumerate(HU):
        k = h['k']; p = k['p']; n = len(p); top = k['oben']; lauf = 0.0
        poly = Polygon(p)
        for e in range(n):
            A = np.array(p[e]); B = np.array(p[(e + 1) % n]); l = float(np.linalg.norm(B - A)); u = (B - A) / l
            nrm = np.array([u[1], -u[0]])
            if poly.contains(Point(*(A + u * l / 2 + nrm * .05))): nrm = -nrm            # nrm zeigt nach außen
            stuecke = [(0.0, l, k['unten'], top)]
            for hj, g in enumerate(HU):
                if hj == hi: continue
                seg = LineString([p[e], p[(e + 1) % n]]); ov = seg.buffer(.03, cap_style=2).intersection(Polygon(g['k']['p']).exterior)
                if ov.is_empty or ov.length < .5: continue
                ts = [float((np.array(c) - A) @ u) for gg in getattr(ov, 'geoms', [ov]) for c in gg.coords]
                ta, tb = max(0.0, min(ts)), min(l, max(ts)); neu = []
                for (s0, s1, c0, c1) in stuecke:
                    for (q0, q1) in ((s0, min(s1, ta)), (max(s0, ta), min(s1, tb)), (max(s0, tb), s1)):
                        if q1 - q0 < 1e-3: continue
                        if q0 >= ta - 1e-3 and q1 <= tb + 1e-3: c0n = max(c0, g['k']['oben'])            # geteilt: nur über dem Nachbarn
                        else: c0n = c0
                        if c1 - c0n > 1e-3: neu.append((q0, q1, c0n, c1))
                stuecke = neu
            loecher = []
            for o in V['oeffnungen']:
                if o['art'] == 'tuer': oa, ob = P(o['s'], o['q'][0]), P(o['s'], o['q'][1])
                else: oa, ob = P(o['s'][0], o['q']), P(o['s'][1], o['q'])
                if LineString([oa, ob]).distance(LineString([p[e], p[(e + 1) % n]])) > .05: continue
                t1_, t2_ = sorted(((np.array(oa) - A) @ u, (np.array(ob) - A) @ u))
                c0 = unten if o['art'] == 'tuer' else y0 + o['y'][0]; c1 = y0 + o['y'][1]
                loecher.append((float(t1_), float(t2_), c0, c1))
                OEFF.append(dict(id=o['id'], art=o['art'], name=o['name'], a=[R2(v) for v in A + u * t1_], b=[R2(v) for v in A + u * t2_], y0=R2(c0), y1=R2(c1), n=[R2(nrm[0]), R2(nrm[1])], dicke=d))
            for (s0, s1, c0, c1) in stuecke:
                for (ta, tb, ya, yb) in rechtecke_ohne(s0, s1, c0, c1, loecher):
                    pa, pb = A + u * ta, A + u * tb
                    W.append(dict(rolle=hi, e=e, lauf=R2(lauf), t0=R2(ta), t1=R2(tb), y0=R2(ya), y1=R2(yb), a=[R2(v) for v in pa], b=[R2(v) for v in pb], n=[R2(nrm[0]), R2(nrm[1])], dicke=d))
                    prisma(KOERPER, [pa, pb, pb - nrm * d, pa - nrm * d], ya, yb, 'wand')
            lauf += l
    # Empore: Flächen, Platte, Geländer an den freien Kanten, Säulen darunter
    EM = V['empore']
    innen_ = umriss.buffer(-d, join_style=2)                                       # Empore endet an der Innenseite der Wände (auch an der Fase des Flügels)
    def _gross(g): return max(getattr(g, 'geoms', [g]), key=lambda x: x.area)
    eflaechen = [_gross(Polygon(quad(P, f['s'][0], f['s'][1], f['q'][0], f['q'][1])).intersection(innen_)) for f in EM['flaechen']]
    # AUSBAU-E Lauf 3: die Flächen stoßen nur in Gleitkomma aneinander – ohne Schließen blieb die Vereinigung in drei Teilen, und das Geländer lief über die Nähte
    # (der rechte Umlauf war von der Treppe aus nicht zu erreichen; Prüfung test/k3-innen-naehte.cjs B4). Schließen um 1 cm mit spitzen Ecken.
    E = unary_union(eflaechen).buffer(.01, join_style=2).buffer(-.01, join_style=2).buffer(0)
    # Treppe allgemein: Fuß „von“, Kopf „nach“ (im Rahmen s, q), Breite; Rechteck in der Welt
    tr = V['treppen'][0]; fu = np.array(P(*tr['von'])); ko = np.array(P(*tr['nach'])); tl = float(np.linalg.norm(ko - fu)); td = (ko - fu) / tl; tq = np.array([-td[1], td[0]]); hb = tr['breite'] / 2
    TRE = lambda t0, t1, q0, q1: [tuple(fu + td * t0 + tq * q0), tuple(fu + td * t1 + tq * q0), tuple(fu + td * t1 + tq * q1), tuple(fu + td * t0 + tq * q1)]
    TQ = Polygon(TRE(0, tl, -hb, hb))
    luecke = Polygon(TRE(tl - .25, tl + .25, -hb, hb))
    frei_ = umriss.buffer(-(d + .15))
    gl = E.boundary.intersection(frei_).difference(luecke)
    gl_linien = [g for g in getattr(gl, 'geoms', [gl]) if g.geom_type == 'LineString' and g.length > .2]
    for g in gl_linien:
        c = list(g.coords)
        for (x0, z0), (x1, z1) in zip(c, c[1:]):
            ll = math.hypot(x1 - x0, z1 - z0)
            if ll < .05: continue
            ux, uz = (x1 - x0) / ll, (z1 - z0) / ll; nx, nz = -uz * .04, ux * .04
            prisma(KOERPER, [(x0 + nx, z0 + nz), (x1 + nx, z1 + nz), (x1 - nx, z1 - nz), (x0 - nx, z0 - nz)], y1, y1 + EM['gelaender_hoehe'], 'gelaender', '[Geländer]')
            # Säulen unter der Platte: an beiden Enden und alle saeulen_abstand m, 0,25 m in die Empore hinein, nicht vor dem Fuß der Treppe
            m = max(1, round(ll / EM['saeulen_abstand']))
            for i in range(m + 1):
                px, pz = x0 + (x1 - x0) * i / m, z0 + (z1 - z0) * i / m
                for sg in (1, -1):
                    cx, cz = px + sg * -uz * .25, pz + sg * ux * .25
                    if E.contains(Point(cx, cz)): break
                fuss = Polygon(TRE(-1.8, .2, -hb - .2, hb + .2))
                if fuss.distance(Point(cx, cz)) < .4 or TQ.distance(Point(cx, cz)) < .3: continue
                s_ = EM['saeule'] / 2
                prisma(KOERPER, [(cx - s_, cz - s_), (cx + s_, cz - s_), (cx + s_, cz + s_), (cx - s_, cz + s_)], y0, y1 - EM['dicke'], 'saeule', '[Säule]')
    # Treppe: Rampe vom Fuß zum Kopf, Wangen je 1 m als Stufen (unten geschlossen, oben Geländer 1 m); Unterseite am Kopf zu (unter der Treppe kommt keiner hin)
    TREPPE = dict(id=tr['id'], name=tr['name'], p=[[R2(x), R2(z)] for x, z in TQ.exterior.coords[:-1]], a=[R2(v) for v in fu], d=[R2(v) for v in td], l=R2(tl), y0=R2(y0 + tr['y'][0]), y1=R2(y0 + tr['y'][1]))
    nseg = int(round(tl))
    for q0, q1 in ((-hb - tr['rand'], -hb), (hb, hb + tr['rand'])):
        for i in range(nseg):
            hoch = y0 + tr['y'][0] + (tr['y'][1] - tr['y'][0]) * (i + 1) / nseg + 1.0
            prisma(KOERPER, TRE(tl * i / nseg, tl * (i + 1) / nseg, q0, q1), y0, hoch, 'treppe', '[Treppenwange]')
    prisma(KOERPER, TRE(tl - .02, tl + tr['rand'], -hb - tr['rand'], hb + tr['rand']), y0, y0 + tr['y'][1] - tr['unterseite_zu'], 'treppe', '[Treppe Unterseite]')
    # Innenwände (im Rahmen), Stützen, Unterzüge
    for iw in V.get('innenwaende', []):
        A_, B_ = np.array(P(*iw['a'])), np.array(P(*iw['b'])); ll = float(np.linalg.norm(B_ - A_)); uu = (B_ - A_) / ll; nn = np.array(P(iw['a'][0] + iw['nach'][0], iw['a'][1] + iw['nach'][1])) - A_
        o = iw.get('oeffnung'); ta = abs(o['q'][0] - iw['a'][1]); tb = abs(o['q'][1] - iw['a'][1]); ta, tb = min(ta, tb), max(ta, tb)
        for (a_, b_, c_, e_) in rechtecke_ohne(0, ll, 0, iw['y'][1], [(ta, tb, 0, o['y'][1])] if o else []):
            pp = [A_ + uu * a_, A_ + uu * b_, A_ + uu * b_ + nn * d, A_ + uu * a_ + nn * d]
            prisma(KOERPER, pp, y0 + c_, y0 + e_, 'wand', iw['name'], innen=1)
    for st in V.get('stuetzen', []):
        b2 = st['breite'] / 2; prisma(KOERPER, quad(P, st['s'] - b2, st['s'] + b2, st['q'] - b2, st['q'] + b2), y0 + st['y'][0], y0 + st['y'][1], 'saeule', st['name'])
    for uz in V.get('unterzuege', []):
        prisma(KOERPER, quad(P, uz['s'][0], uz['s'][1], uz['q'][0], uz['q'][1]), y0 + uz['y'][0], y0 + uz['y'][1], 'saeule', uz['name'])
    for m_ in V['moebel']:
        prisma(KOERPER, quad(P, m_['s'][0], m_['s'][1], m_['q'][0], m_['q'][1]), y0 + m_['y'][0], y0 + m_['y'][1], 'moebel', m_['name'], ebene=m_.get('ebene', 0))
    yE = {e['n']: y0 + e['y'] for e in V['ebenen']}
    STELL = [dict(id=s_['id'], zweck=s_['zweck'], name=s_['name'], ebene=s_['ebene'], y=R2(yE[s_['ebene']] + s_.get('y', 0)),
                  p=[[R2(x), R2(z)] for x, z in quad(P, s_['s'][0], s_['s'][1], s_['q'][0], s_['q'][1])]) for s_ in V['stellflaechen']]
    tuer = next(o for o in OEFF if o['id'] == V['eingang']['tuer']); tm = np.array([(tuer['a'][0] + tuer['b'][0]) / 2, (tuer['a'][1] + tuer['b'][1]) / 2]); tn = np.array(tuer['n'])
    aus = tm + tn * V['eingang']['aussen_abstand']
    TUER = dict(id=tuer['id'], art='nahtlos', name=tuer['name'], x=R2(tm[0]), z=R2(tm[1]), n=tuer['n'], breite=R2(math.dist(tuer['a'], tuer['b'])),
                aussen=dict(x=R2(aus[0]), z=R2(aus[1]), y=R2(hoehe(*aus)), blick=R2(math.atan2(tn[0], -tn[1]))), schwelle_y=R2(max(hoehe(*(tm + tn * t_)) for t_ in (.05, .3, .6))), innen=dict(x=R2(tm[0] - tn[0] * 1.6), z=R2(tm[1] - tn[1] * 1.6), y=R2(y0), blick=R2(math.atan2(-tn[0], tn[1]))))
    # AUSBAU-E Lauf 4 (N6a, Wahlen W48–W50): zweiter Eingang von der Außentreppe. Die Tür (Öffnung „tuer_empore“) liegt in der Fensterwand des Flügels auf Emporenhöhe;
    # davor das Podest des Sonderbaus (Lage aus haeuser.json, nicht erfunden), das der Empore am nächsten liegt. Es wird ein Boden „aussen“ (begehbar, zählt nicht als drinnen),
    # dazu die Schwelle in der Wanddicke und ein Geländer an den freien Kanten des Podests. Die Läufe zwischen den Podesten gehören zum Sonderbau (Bauzettel 15, 17).
    TUEREN = [TUER]; AUSSEN = []; AT = V.get('aussentreppe')
    if AT:
        to = next(o for o in OEFF if o['id'] == AT['tuer']); tnn = np.array(to['n']); ta_, tb_ = np.array(to['a']), np.array(to['b']); tmm = (ta_ + tb_) / 2
        assert abs(to['y0'] - y1) < .03, 'Tür zur Außentreppe nicht auf Emporenhöhe'
        PO = [k for k in KH if k['rolle'] == 'treppe' and k.get('schwebend')]; po = min(PO, key=lambda k: abs(k['oben'] - y1))
        assert abs(po['oben'] - y1) < .2, 'kein Podest der Außentreppe auf Emporenhöhe (%.2f gegen %.2f)' % (po['oben'], y1)
        pp = Polygon(po['p']); assert pp.contains(Point(*(tmm + tnn * .3))), 'Tür zur Außentreppe führt nicht auf das Podest'
        AUSSEN.append(dict(ebene=1, p=[[R2(x), R2(z)] for x, z in po['p']], y=R2(po['oben']), aussen=1, name=AT['podest']))
        sw = [ta_, tb_, tb_ - tnn * (d + .01), ta_ - tnn * (d + .01)]
        AUSSEN.append(dict(ebene=1, p=[[R2(x), R2(z)] for x, z in sw], y=R2(y1), aussen=1, name='[Schwelle]'))     # trägt auch knapp außerhalb des Umrisses (Rundung der Fassade)
        for e in range(len(po['p'])):
            A_, B_ = np.array(po['p'][e]), np.array(po['p'][(e + 1) % len(po['p'])])
            if umriss.exterior.distance(Point(*((A_ + B_) / 2))) < .05: continue          # Kante an der Fassade: kein Geländer
            ll = float(np.linalg.norm(B_ - A_)); ux, uz = (B_ - A_) / ll; ni = np.array([-uz, ux])
            if not pp.contains(Point(*((A_ + B_) / 2 + ni * .1))): ni = -ni                  # nach innen: das Geländer (8 cm) steht auf dem Podest, nicht daneben
            prisma(KOERPER, [A_, B_, B_ + ni * .08, A_ + ni * .08], po['oben'], po['oben'] + AT['gelaender_hoehe'], 'gelaender', AT['gelaender'], aussen=1)
        ai, aa = tmm - tnn * AT['innen_abstand'], tmm + tnn * AT['aussen_abstand']
        TUEREN.append(dict(id=to['id'], art='nahtlos', name=to['name'], x=R2(tmm[0]), z=R2(tmm[1]), n=to['n'], breite=R2(math.dist(to['a'], to['b'])),
                           aussen=dict(x=R2(aa[0]), z=R2(aa[1]), y=R2(po['oben']), blick=R2(math.atan2(tnn[0], -tnn[1]))), schwelle_y=R2(y1),
                           innen=dict(x=R2(ai[0]), z=R2(ai[1]), y=R2(y1), blick=R2(math.atan2(-tnn[0], tnn[1]))), podest=dict(p=[[R2(x), R2(z)] for x, z in po['p']], y=R2(po['oben']))))
    # Platte der Empore als Dreiecke (eingeschränkte Delaunay) und Ränder; Boden unten als Dreiecke
    def dreiecke(g):
        out = []
        for t in getattr(shapely.constrained_delaunay_triangles(g), 'geoms', []):
            c = t.exterior.coords[:3]; out += [R2(v) for xy in c for v in xy]
        return out
    BILD = dict(boden=dreiecke(umriss), empore=dreiecke(E), empore_rand=[[R2(v) for xy in g.coords for v in xy] for g in getattr(E.boundary, 'geoms', [E.boundary])])
    raum = dict(id=V['id'], name=V['name'], art='nahtlos', vorlage=V['vorlage'], umriss=[[R2(x), R2(z)] for x, z in umriss.exterior.coords[:-1]], y0=R2(y0), y_unten=R2(unten), dach=R2(max(h['k']['oben'] for h in HU)),
                ebenen=[dict(n=e['n'], name=e['name'], y=R2(yE[e['n']])) for e in V['ebenen']],
                boeden=[dict(ebene=0, p=[[R2(x), R2(z)] for x, z in umriss.exterior.coords[:-1]], y=R2(y0))] + [dict(ebene=1, p=[[R2(x), R2(z)] for x, z in f.exterior.coords[:-1]], y=R2(y1), **({'name': ff['name']} if ff.get('name') else {})) for f, ff in zip(eflaechen, EM['flaechen'])] + AUSSEN,
                empore_dicke=EM['dicke'], treppen=[TREPPE], koerper=KOERPER, waende=W, oeffnungen=OEFF, stellflaechen=STELL, tueren=TUEREN, bild=BILD,
                huelle=[dict(rolle=h['k']['rolle'], name=h['spec']['name'], p=h['k']['p'], unten=h['k']['unten'], oben=h['k']['oben']) for h in HU],
                aufsatz=[dict(rolle=k['rolle'], p=k['p']) for k in AUF],
                nachbarn=[dict(rolle=k['rolle'], p=k['p']) for k in KH if k['rolle'] in ('turm', 'schornstein', 'kopfbau', 'treppe', 'nebenbau', 'torbogen', 'werkstatt')],
                rahmen=dict(T=[R2(v) for v in T], a=[R2(v) for v in a], r=[R2(v) for v in r]))
    return raum


VORLAGEN_SCHNITT = ['laden-hinterzimmer', 'altbauwohnung', 'plattenwohnung', 'garage-werkstatt', 'keller', 'laube']   # AUSBAU-E Nachtarbeit N1: Reihenfolge = Reihenfolge der Räume (Laden bleibt Raum 1)
SICHT_SPERRT = ('gehweg', 'ecke', 'uebergang')                                    # Gehwegkanten, die als „Straße“ gelten (nicht „tuer“ und nicht „weg“ in Parks und Höfen)


def front(k):
    """Hilfsfunktion: Frontkante des Hauses an der Tür (nächste Kante), Normale nach außen, Länge der Kante."""
    poly = Polygon(k['p']); tx, tz = k['tuer']; n = len(k['p']); best = None
    for e in range(n):
        A, B = np.array(k['p'][e]), np.array(k['p'][(e + 1) % n]); dd = LineString([A, B]).distance(Point(tx, tz))
        if best is None or dd < best[0]: best = (dd, A, B)
    assert best[0] < .3, 'Tür liegt nicht auf einer Kante des Hauses (%s)' % k['haus']
    _, A, B = best; u = (B - A) / np.linalg.norm(B - A); nrm = np.array([u[1], -u[0]])
    if poly.contains(Point(tx + nrm[0] * .05, tz + nrm[1] * .05)): nrm = -nrm
    return best, nrm


class Blick:
    """Fensterblick (architektur.md 5a: „Fensterblick zeigt die echte Straße vor dem Haus“): Strahl von der Fassade nach außen; das Erste, was er trifft –
    eine Gehwegkante (Straße) oder ein Haus, das in Augenhöhe steht (Haus: Hof, Brandwand, Nachbar) –, sonst frei bis 80 m."""
    def __init__(self, H, G):
        self.H = [k for k in H['koerper'] if len(k['p']) > 2]; self.P = [Polygon(k['p']).buffer(0) for k in self.H]
        self.S = [LineString([G['punkte'][a], G['punkte'][b]]) for a, b, art, *_ in G['kanten'] if art in SICHT_SPERRT]
        self.tH = shapely.STRtree(self.P); self.tS = shapely.STRtree(self.S)
    def __call__(self, k, x, z, nx, nz, y):
        A = Point(x + nx * .05, z + nz * .05); L = LineString([(A.x, A.y), (A.x + nx * 80, A.y + nz * 80)])
        steht = lambda i: self.H[i] is not k and self.H[i]['unten'] <= y <= self.H[i]['oben']
        # Brandwand: der Punkt 5 cm vor dem Fenster liegt schon in einem anderen Haus in Augenhöhe (zweiter Prüfer N1, Befund 1)
        for i in self.tH.query(A):
            if steht(i) and self.P[i].contains(A): return dict(ziel='wand', zx=R2(A.x), zz=R2(A.y), abstand=0.05, haus=self.H[i]['haus'])
        def treffer(baeume, geo, ok):
            out = []
            for i in baeume.query(L):
                if not ok(i): continue
                q = L.intersection(geo(i))
                for g in getattr(q, 'geoms', [q]):
                    if g.is_empty: continue
                    for c in (g.coords if g.geom_type != 'Point' else [g.coords[0]]): out.append((math.dist((A.x, A.y), c), c, i))
            return sorted(out, key=lambda t: t[0])
        gs = treffer(self.tS, lambda i: self.S[i], lambda i: True); hs = treffer(self.tH, lambda i: self.P[i].exterior, steht)
        if hs and (not gs or hs[0][0] < gs[0][0]):
            d, c, i = hs[0]; return dict(ziel='haus', zx=R2(c[0]), zz=R2(c[1]), abstand=R2(d + .05), haus=self.H[i]['haus'])
        if gs:
            d, c, _ = gs[0]; out = dict(ziel='strasse', zx=R2(c[0]), zz=R2(c[1]), abstand=R2(d + .05))
            # gegenüber: das erste Haus in Augenhöhe hinter dem Gehweg (Gegenfassade), sonst frei bis 80 m (Befund 2)
            out['gegenueber'] = dict(haus=self.H[hs[0][2]]['haus'], x=R2(hs[0][1][0]), z=R2(hs[0][1][1]), abstand=R2(hs[0][0] + .05)) if hs else None
            return out
        return dict(ziel='frei', zx=R2(A.x + nx * 80), zz=R2(A.y + nz * 80), abstand=80.0)


def schnitt_raum(V, an, H, hoehe, G, blick):
    """Baukasten für alle Vorlagen mit Schnitt (Bauzettel Abschnitt 8.3). Rahmen: u längs der Front (von außen gesehen links → rechts), v von der Front ins Haus;
    die Eingangstür liegt in der Frontwand genau über der Haustür. an = Anwendung auf ein Haus der Karte; an = None: Probe in neutralem Rahmen (Vorlage ohne Ort)."""
    B_, Tf, d = V['masse']['breite'], V['masse']['tiefe'], V['wand_dicke']; T_ = V['tuer']; uc = (T_['u'][0] + T_['u'][1]) / 2
    if an is not None:
        if an.get('laden'): k = next(k for k in H['koerper'] if k.get('laden') == an['laden'] and k.get('haus') == an['haus'])
        else:
            ks = [k for k in H['koerper'] if k.get('haus') == an['haus'] and k.get('tuer') and (not an.get('teil') or k.get('teil') == an['teil'])]
            assert len(ks) == 1, 'Haus %s: %d Körper mit Tür – Feld „teil“ in der Anwendung angeben' % (an['haus'], len(ks)); k = ks[0]
        poly = Polygon(k['p']); tx, tz = k['tuer']
        best, nrm = front(k)
        # Kante des Hauses an der Tür und Normale nach außen (geprüft gegen die Kante „tuer“ zum Gehweg in gehwege.json)
        i = G['tueren'][an['haus']]; kante = next(e for e in G['kanten'] if e[2] == 'tuer' and i in e[:2]); j = kante[1] if kante[0] == i else kante[0]
        gw = np.array(G['punkte'][j]) - np.array(G['punkte'][i]); assert gw @ nrm > 0, 'Tür zeigt nicht zum Gehweg'
        assert gw @ nrm > .7 * np.linalg.norm(gw), 'Kante zum Gehweg weicht mehr als 45° von der Normalen ab (%s)' % an['haus']
        tuer = np.array([tx, tz]); yb = hoehe(*(tuer + nrm * T_['aussen_abstand'])); gh = (k['oben'] - k['unten']) / max(1, k['stock'])
    else:
        k = None; nrm = np.array([0.0, -1.0]); tuer = np.array([uc, 0.0]); yb = 0.0; gh = None
    ev = -nrm; eu = np.array([-ev[1], ev[0]])                                     # Motor: rechts = (−vorn_y, vorn_x); vorn = in den Raum
    yr = round(yb + V['hoehe_ueber_tuer'], 2)
    Hh = round(gh - V['decke_dicke'], 2) if V.get('hoehe') == 'geschoss' else V['masse']['hoehe']
    O = tuer - eu * uc
    W_ = lambda uu, vv: (float(O[0] + eu[0] * uu + ev[0] * vv), float(O[1] + eu[1] * uu + ev[1] * vv))
    q = lambda u0, u1, v0, v1: [W_(u0, v0), W_(u1, v0), W_(u1, v1), W_(u0, v1)]
    KOERPER = []; WB = []; OEFF = []
    def wand(u0, u1, v0, v1, loecher_u, y0_, y1_, name):
        """Hilfsfunktion: Wand als Prisma, längs u oder v; Löcher (a, b, y0, y1) entlang der langen Seite."""
        lang_u = (u1 - u0) >= (v1 - v0); t0, t1 = (u0, u1) if lang_u else (v0, v1)
        for (a_, b_, c_, e_) in rechtecke_ohne(t0, t1, y0_, y1_, loecher_u):
            pp = q(a_, b_, v0, v1) if lang_u else q(u0, u1, a_, b_)
            prisma(KOERPER, pp, yr + c_, yr + e_, 'wand', name)
            WB.append(dict(p=[[R2(x), R2(z)] for x, z in pp], y0=R2(yr + c_), y1=R2(yr + e_)))
    wand(-d, B_ + d, -d, 0, [(T_['u'][0], T_['u'][1], 0, T_['y'][1])], 0, Hh, '[Wand]')
    OEFF.append(dict(id=T_['id'], art='tuer', name=T_['name'], a=[R2(v) for v in W_(T_['u'][0], 0)], b=[R2(v) for v in W_(T_['u'][1], 0)], y0=yr, y1=R2(yr + T_['y'][1]), n=[R2(nrm[0]), R2(nrm[1])], dicke=d))
    wand(-d, B_ + d, Tf, Tf + d, [], 0, Hh, '[Wand]')
    wand(-d, 0, 0, Tf, [], 0, Hh, '[Wand]'); wand(B_, B_ + d, 0, Tf, [], 0, Hh, '[Wand]')
    for iw in V['innenwaende']:
        tl = iw['tueren'] if 'tueren' in iw else [iw['tuer']] if 'tuer' in iw else []
        if 'v' in iw and not isinstance(iw['v'], list):                          # quer: v fest, längs u (Tür-Lage in u)
            wand(iw['u'][0], iw['u'][1], iw['v'] - .06, iw['v'] + .06, [(t['u'][0], t['u'][1], 0, t['y'][1]) for t in tl], 0, Hh, '[Trennwand]')
            for n_, t in enumerate(tl):
                OEFF.append(dict(id=iw['id'] + '_tuer' + ('' if n_ == 0 else str(n_ + 1)), art='tuer_innen', name=t['name'], a=[R2(v) for v in W_(t['u'][0], iw['v'])], b=[R2(v) for v in W_(t['u'][1], iw['v'])], y0=yr, y1=R2(yr + t['y'][1]), n=[R2(-ev[0]), R2(-ev[1])], dicke=.12))
        else:                                                                       # längs: u fest, längs v (Tür-Lage in v)
            wand(iw['u'] - .06, iw['u'] + .06, iw['v'][0], iw['v'][1], [(t['v'][0], t['v'][1], 0, t['y'][1]) for t in tl], 0, Hh, '[Trennwand]')
            for n_, t in enumerate(tl):
                OEFF.append(dict(id=iw['id'] + '_tuer' + ('' if n_ == 0 else str(n_ + 1)), art='tuer_innen', name=t['name'], a=[R2(v) for v in W_(iw['u'], t['v'][0])], b=[R2(v) for v in W_(iw['u'], t['v'][1])], y0=yr, y1=R2(yr + t['y'][1]), n=[R2(-eu[0]), R2(-eu[1])], dicke=.12))
    for m_ in V['moebel']:
        prisma(KOERPER, q(m_['u'][0], m_['u'][1], m_['v'][0], m_['v'][1]), yr + m_['y'][0], yr + m_['y'][1], 'moebel', m_['name'], ebene=0)
    STELL = []
    for s_ in V['stellflaechen']:
        STELL.append(dict(id=s_['id'], zweck=s_['zweck'], name=s_['name'], ebene=0, zone=s_['zone'], y=R2(yr + s_.get('y', 0)), p=[[R2(x), R2(z)] for x, z in q(s_['u'][0], s_['u'][1], s_['v'][0], s_['v'][1])],
                          **({'auf': s_['auf']} if s_.get('auf') else {}), **({'unter': s_['unter']} if s_.get('unter') else {}), **({'in': s_['in']} if s_.get('in') else {})))
    innen_tuer = np.array(W_(uc, 0)); innen = innen_tuer + ev * T_['innen_abstand']; aus = tuer + nrm * T_['aussen_abstand']
    TUER = dict(id=T_['id'], art='schnitt', name=T_['name'], x=R2(tuer[0]), z=R2(tuer[1]), n=[R2(nrm[0]), R2(nrm[1])], breite=R2(T_['u'][1] - T_['u'][0]),
                innen_tuer=dict(x=R2(innen_tuer[0]), z=R2(innen_tuer[1]), y=yr),
                aussen=dict(x=R2(aus[0]), z=R2(aus[1]), y=R2(yb), blick=R2(math.atan2(nrm[0], -nrm[1]))),
                innen=dict(x=R2(innen[0]), z=R2(innen[1]), y=yr, blick=R2(math.atan2(ev[0], -ev[1]))))
    umr = q(0, B_, 0, Tf)
    if k is not None:
        # Maße des Hauses an der Tür: Breite = Länge der Frontkante, Tiefe = Ausdehnung des Grundrisses gegen die Normale
        pr = [float((np.array(c) - tuer) @ ev) for c in k['p']]
        hausmasse = dict(breite=R2(float(np.linalg.norm(best[2] - best[1]))), tiefe=R2(max(pr) - min(pr)))
    zonen = [dict(id=z_['id'], name=z_['name'], p=[[R2(x), R2(zz)] for x, zz in q(*(z_.get('u', [0, B_]) + z_['v']))]) for z_ in V['zonen']]
    def fenster_q(b_):
        w = b_.get('wand', 'vorn'); t = b_.get('u', b_.get('v'))
        return {'vorn': lambda: q(t[0], t[1], 0, .03), 'hinten': lambda: q(t[0], t[1], Tf - .03, Tf), 'links': lambda: q(0, .03, t[0], t[1]), 'rechts': lambda: q(B_ - .03, B_, t[0], t[1])}[w]()
    blind = [dict(name=b_['name'], p=[[R2(x), R2(z)] for x, z in fenster_q(b_)], y0=R2(yr + b_['y'][0]), y1=R2(yr + b_['y'][1])) for b_ in V['blinde_fenster']]
    raum = dict(id=V['id'] + ':' + (an.get('laden') or an['haus'] if an else 'probe'), vorlage_id=V['id'], name=V['name'], laden=an.get('laden') if an else None, laden_name=k.get('laden_name') if k else None, haus=an['haus'] if an else None, art='schnitt', vorlage=True,
                umriss=[[R2(x), R2(z)] for x, z in umr], y0=yr, y_unten=yr, dach=R2(yr + Hh), decke=dict(p=[[R2(x), R2(z)] for x, z in q(-d, B_ + d, -d, Tf + d)], y0=R2(yr + Hh), y1=R2(yr + Hh + .1)),
                ebenen=[dict(n=0, name=V.get('ebene_name', '[Laden]'), y=yr)], boeden=[dict(ebene=0, p=[[R2(x), R2(z)] for x, z in umr], y=yr)], treppen=[], koerper=KOERPER, waende_frei=WB, oeffnungen=OEFF,
                stellflaechen=STELL, tueren=[TUER], zonen=zonen, blinde_fenster=blind, masse=V['masse'], **({'hausmasse': hausmasse, 'haus_p': k['p']} if k is not None else {}),
                rahmen=dict(O=[R2(v) for v in O], u=[R2(v) for v in eu], v=[R2(v) for v in ev]))
    if an is None: raum['probe'] = True
    # AUSBAU-E Nachtarbeit N1: Fensterblick als Daten (je blindes Fenster: Punkt auf der echten Fassade, Augenhöhe des Geschosses, Richtung, was davor liegt)
    et = V.get('etage', 0); raum['etage'] = et; raum['zweck'] = V.get('zweck')
    if k is not None:
        raum['geschoss'] = R2(gh); raum['haus_unten'] = R2(k['unten'])
        ay = k['unten'] + (V['augen_keller'] if et < 0 else et * gh + V['augen_ueber_boden'])
        FB = []
        for b_ in V['blinde_fenster']:
            w = b_.get('wand', 'vorn'); t = b_.get('u', b_.get('v')); m = (t[0] + t[1]) / 2
            fx, fz = {'vorn': lambda: W_(m, 0), 'hinten': lambda: W_(m, Tf), 'links': lambda: W_(0, m), 'rechts': lambda: W_(B_, m)}[w]()
            nn = {'vorn': -ev, 'hinten': ev, 'links': -eu, 'rechts': eu}[w]
            # Punkt genau auf der Fassade: wo die Linie durch das Fenster (längs der Normalen) den Umriss des Hauses schneidet (der Raum kann bis 0,3 m kürzer sein als das Haus)
            sch = LineString([(fx - nn[0] * .5, fz - nn[1] * .5), (fx + nn[0] * .5, fz + nn[1] * .5)]).intersection(Polygon(k['p']).exterior)
            pk = [c for g in getattr(sch, 'geoms', [sch]) if not g.is_empty for c in g.coords]
            assert pk, 'Fenster %s von %s liegt nicht an der Fassade des Hauses' % (b_['name'], V['id'])
            fx, fz = min(pk, key=lambda c: math.dist(c, (fx, fz)))
            FB.append(dict(wand=w, x=R2(fx), z=R2(fz), y=R2(ay), n=[R2(nn[0]), R2(nn[1])], **blick(k, fx, fz, float(nn[0]), float(nn[1]), ay)))
        raum['fensterblick'] = FB
    return raum


VORLAGEN_NAHTLOS = ['kneipe', 'lagerhalle']        # AUSBAU-E Nachtarbeit N2: nahtlose Räume in gewöhnlichen Häusern (Auftrag: „Bahnhof, Hallen und Kneipen nahtlos“)


def nahtlos_raum(V, an, H, hoehe):
    """Nahtloser Raum im Erdgeschoss eines gewöhnlichen Hauses (Bauzettel Abschnitt 10): Hülle = der Hauskörper der Karte; seine Wände kommen aus den Raumdaten
    (mit Tür und Fenstern, in voller Höhe bis zur Traufe, damit das Haus von außen gleich aussieht), Decke über dem Erdgeschoss (oder keine: Halle bis unters Dach),
    Einbauten im Rahmen u (längs der Front, von außen links → rechts) und v (ins Haus), Ursprung u = 0 am Punkt tuer − u_tür."""
    ks = [k for k in H['koerper'] if k.get('haus') == an['haus'] and k.get('tuer') and (not an.get('teil') or k.get('teil') == an['teil'])]
    assert len(ks) == 1, 'Haus %s: %d Körper mit Tür' % (an['haus'], len(ks)); k = ks[0]
    if an.get('laden'): assert k.get('laden') == an['laden'], 'Haus %s hat nicht den Laden %s' % (an['haus'], an['laden'])
    poly = Polygon(k['p']); best, nrm = front(k); tuer = np.array(k['tuer']); ev = -nrm; eu = np.array([-ev[1], ev[0]]); d = V['wand_dicke']
    T_ = V['tuer']; uc = (T_['u'][0] + T_['u'][1]) / 2; O = tuer - eu * uc
    W_ = lambda uu, vv: (float(O[0] + eu[0] * uu + ev[0] * vv), float(O[1] + eu[1] * uu + ev[1] * vv))
    q = lambda u0, u1, v0, v1: [W_(u0, v0), W_(u1, v0), W_(u1, v1), W_(u0, v1)]
    gh = (k['oben'] - k['unten']) / max(1, k['stock']); unten = k['unten']
    y0 = max(unten, hoechster(hoehe, poly) + .03)
    Hh = round(gh - V['decke_dicke'], 2) if V.get('hoehe') == 'geschoss' else round(k['oben'] - y0, 2)
    innen_ = poly.buffer(-d, join_style=2)
    def drin(pp, name):
        assert innen_.buffer(1e-6).contains(Polygon(pp)), '%s: %s liegt nicht innerhalb der Wände von %s' % (V['id'], name, k['haus'])
    KOERPER = []; WN = []; OEFF = []
    # Öffnungen der Hülle in Weltkoordinaten: Tür und Fenster der Front (v = 0)
    oeff = [dict(id=T_['id'], art='tuer', name=T_['name'], a=W_(T_['u'][0], 0), b=W_(T_['u'][1], 0), y=(None, T_['y'][1]))]
    for i_, t_ in enumerate(V.get('tueren_aussen', [])):      # weitere Türen in der Hülle (Hauseingang, Hintertür, Notausgang): auf die nächste Kante gelegt (zweiter Prüfer N2)
        pa_, pb_ = (W_(t_['u'][0], t_['v']), W_(t_['u'][1], t_['v'])) if isinstance(t_['u'], list) else (W_(t_['u'], t_['v'][0]), W_(t_['u'], t_['v'][1]))
        m_ = Point((pa_[0] + pb_[0]) / 2, (pa_[1] + pb_[1]) / 2); ed = min(range(len(k['p'])), key=lambda e: LineString([k['p'][e], k['p'][(e + 1) % len(k['p'])]]).distance(m_))
        L_ = LineString([k['p'][ed], k['p'][(ed + 1) % len(k['p'])]]); assert L_.distance(m_) < .6, '%s: Tür %s liegt nicht an der Hülle' % (V['id'], t_['name'])
        pr_ = lambda q_: L_.interpolate(L_.project(Point(q_))).coords[0]
        oeff.append(dict(id='tuer_%d' % (i_ + 2), art='tuer', name=t_['name'], a=pr_(pa_), b=pr_(pb_), y=(None, t_['y'][1])))
    for i_, f_ in enumerate(V.get('fenster', [])): oeff.append(dict(id='fenster_%d' % (i_ + 1), art='fenster', name=f_['name'], a=W_(f_['u'][0], 0), b=W_(f_['u'][1], 0), y=tuple(f_['y'])))
    p_ = k['p']; n_ = len(p_); lauf = 0.0; gefunden = set()
    for e in range(n_):
        A = np.array(p_[e]); B = np.array(p_[(e + 1) % n_]); l = float(np.linalg.norm(B - A)); u = (B - A) / l; nn = np.array([u[1], -u[0]])
        if poly.contains(Point(*(A + u * l / 2 + nn * .05))): nn = -nn
        loecher = []
        for o in oeff:
            if LineString([o['a'], o['b']]).distance(LineString([A, B])) > .05: continue
            gefunden.add(o['id']); t1_, t2_ = sorted(((np.array(o['a']) - A) @ u, (np.array(o['b']) - A) @ u))
            c0 = unten if o['art'] == 'tuer' else y0 + o['y'][0]; c1 = y0 + o['y'][1]; loecher.append((float(t1_), float(t2_), c0, c1))
            OEFF.append(dict(id=o['id'], art=o['art'], name=o['name'], a=[R2(v) for v in A + u * t1_], b=[R2(v) for v in A + u * t2_], y0=R2(c0), y1=R2(c1), n=[R2(nn[0]), R2(nn[1])], dicke=d))
        for (ta, tb, ya, yb) in rechtecke_ohne(0.0, l, unten, k['oben'], loecher):
            pa, pb = A + u * ta, A + u * tb
            WN.append(dict(rolle=0, e=e, lauf=R2(lauf), t0=R2(ta), t1=R2(tb), y0=R2(ya), y1=R2(yb), a=[R2(v) for v in pa], b=[R2(v) for v in pb], n=[R2(nn[0]), R2(nn[1])], dicke=d))
            # Körper für die Kollision auf den Grundriss geschnitten (an spitzen und einspringenden Ecken ragte das Rechteck sonst hinaus)
            g = Polygon([pa, pb, pb - nn * d, pa - nn * d]).intersection(poly); g = max(getattr(g, 'geoms', [g]), key=lambda x: x.area)
            prisma(KOERPER, list(g.exterior.coords)[:-1], ya, yb, 'wand')
        lauf += l
    assert gefunden == {o['id'] for o in oeff}, '%s: Öffnungen nicht auf der Front: %s' % (V['id'], {o['id'] for o in oeff} - gefunden)
    for iw in V.get('innenwaende', []):
        tl = iw.get('tueren', [])
        if 'v' in iw and not isinstance(iw['v'], list): pp_ = (iw['u'][0], iw['u'][1], iw['v'] - .06, iw['v'] + .06); lang = 'u'
        else: pp_ = (iw['u'] - .06, iw['u'] + .06, iw['v'][0], iw['v'][1]); lang = 'v'
        t0, t1 = (pp_[0], pp_[1]) if lang == 'u' else (pp_[2], pp_[3])
        # Enden, die nah an der Hülle liegen, bis in die Außenwand verlängern (sonst bleibt an schrägen Wänden ein Schlitz – zweiter Prüfer N2, Befund 2)
        mq = (pp_[2] + pp_[3]) / 2 if lang == 'u' else (pp_[0] + pp_[1]) / 2
        end = lambda t: Point(*(W_(t, mq) if lang == 'u' else W_(mq, t)))
        if innen_.exterior.distance(end(t0)) < .6: t0 -= 1.0
        if innen_.exterior.distance(end(t1)) < .6: t1 += 1.0
        for (a_, b_, c_, e_) in rechtecke_ohne(t0, t1, 0, Hh, [(t[lang][0], t[lang][1], 0, t['y'][1]) for t in tl]):
            pp = q(a_, b_, pp_[2], pp_[3]) if lang == 'u' else q(pp_[0], pp_[1], a_, b_)
            g = Polygon(pp).intersection(poly); g = max(getattr(g, 'geoms', [g]), key=lambda x: x.area); pp = list(g.exterior.coords)[:-1]
            prisma(KOERPER, pp, y0 + c_, y0 + e_, 'wand', '[Trennwand]', innen=1)
        for n2, t in enumerate(tl):
            a_, b_ = (W_(t['u'][0], iw['v']), W_(t['u'][1], iw['v'])) if lang == 'u' else (W_(iw['u'], t['v'][0]), W_(iw['u'], t['v'][1]))
            nv = -ev if lang == 'u' else -eu
            OEFF.append(dict(id=iw['id'] + '_tuer' + ('' if n2 == 0 else str(n2 + 1)), art='tuer_innen', name=t['name'], a=[R2(v) for v in a_], b=[R2(v) for v in b_], y0=R2(y0), y1=R2(y0 + t['y'][1]), n=[R2(nv[0]), R2(nv[1])], dicke=.12))
    for m_ in V['moebel']:
        pp = q(m_['u'][0], m_['u'][1], m_['v'][0], m_['v'][1]); drin(pp, m_['name'])
        prisma(KOERPER, pp, y0 + m_['y'][0], y0 + m_['y'][1], 'moebel', m_['name'], ebene=0)
    STELL = []
    for s_ in V['stellflaechen']:
        pp = q(s_['u'][0], s_['u'][1], s_['v'][0], s_['v'][1]); drin(pp, s_['id'])
        STELL.append(dict(id=s_['id'], zweck=s_['zweck'], name=s_['name'], ebene=0, zone=s_['zone'], y=R2(y0 + s_.get('y', 0)), p=[[R2(x), R2(z)] for x, z in pp],
                          **({'auf': s_['auf']} if s_.get('auf') else {}), **({'unter': s_['unter']} if s_.get('unter') else {}), **({'in': s_['in']} if s_.get('in') else {})))
    zonen = [dict(id=z_['id'], name=z_['name'], p=[[R2(x), R2(zz)] for x, zz in q(*(z_['u'] + z_['v']))]) for z_ in V['zonen']]
    td = next(o for o in OEFF if o['id'] == T_['id']); tm = (np.array(td['a']) + np.array(td['b'])) / 2; tn = np.array(td['n']); aus = tm + tn * V['eingang']['aussen_abstand']
    TUER = dict(id=td['id'], art='nahtlos', name=td['name'], x=R2(tm[0]), z=R2(tm[1]), n=td['n'], breite=R2(math.dist(td['a'], td['b'])),
                aussen=dict(x=R2(aus[0]), z=R2(aus[1]), y=R2(hoehe(*aus)), blick=R2(math.atan2(tn[0], -tn[1]))), schwelle_y=R2(max(hoehe(*(tm + tn * t_)) for t_ in (.05, .3, .6))),
                innen=dict(x=R2(tm[0] - tn[0] * 1.6), z=R2(tm[1] - tn[1] * 1.6), y=R2(y0), blick=R2(math.atan2(-tn[0], tn[1]))))
    def dreiecke(g):
        out = []
        for t in getattr(shapely.constrained_delaunay_triangles(g), 'geoms', []):
            c = t.exterior.coords[:3]; out += [R2(v) for xy in c for v in xy]
        return out
    um = [[R2(x), R2(z)] for x, z in k['p']]
    nachbarn = [dict(rolle='nachbar', p=b['p']) for b in H['koerper'] if b['haus'] == k['haus'] and b is not k and Polygon(b['p']).buffer(0).intersects(poly)]
    if k.get('dachp') and k.get('f') and len(k['p']) != 4 and not k.get('r3'): nachbarn.append(dict(rolle='dach', p=k['dachp']))       # flaches Dach als eigener Körper (haeuser_probe.py)
    raum = dict(id=V['id'] + ':' + (an.get('laden') or an['haus']), vorlage_id=V['id'], name=V['name'], laden=an.get('laden'), laden_name=k.get('laden_name'), haus=an['haus'], art='nahtlos', vorlage=V['id'],
                umriss=um, y0=R2(y0), y_unten=R2(unten), dach=R2(k['oben']), ebenen=[dict(n=0, name=V.get('ebene_name', '[Erdgeschoss]'), y=R2(y0))],
                boeden=[dict(ebene=0, p=um, y=R2(y0))], empore_dicke=0, treppen=[], koerper=KOERPER, waende=WN, oeffnungen=OEFF, stellflaechen=STELL, tueren=[TUER],
                bild=dict(boden=dreiecke(poly)), zonen=zonen,
                huelle=[dict(rolle='haus', name='[Haus]', p=k['p'], unten=unten, oben=k['oben'])], aufsatz=[], nachbarn=nachbarn,
                rahmen=dict(O=[R2(v) for v in O], u=[R2(v) for v in eu], v=[R2(v) for v in ev]), geschoss=R2(gh), zweck=V.get('zweck'), hausmasse=dict(breite=R2(float(np.linalg.norm(best[2] - best[1])))))
    if V.get('hoehe') == 'geschoss':
        raum['decke'] = dict(p=[[R2(x), R2(z)] for x, z in poly.buffer(-d - .01, join_style=2).exterior.coords[:-1]], y0=R2(y0 + Hh), y1=R2(y0 + gh - 0.0 if y0 + gh <= k['oben'] else k['oben']))
    return raum


def vorlagen(H, hoehe):
    """Alle Vorlagen mit Schnitt: je Anwendung ein Raum (in der Welt), ohne Anwendung eine Probe im neutralen Rahmen."""
    G = json.load(open('art/karte3/gehwege.json')); blick = Blick(H, G); R = []; PR = []
    for vid in VORLAGEN_SCHNITT:
        V = json.load(open('daten/innen/%s.json' % vid))
        V.setdefault('augen_ueber_boden', 1.5); V.setdefault('augen_keller', 0.3); V.setdefault('decke_dicke', 0.3)
        if V.get('anwendung'):
            for an in V['anwendung']: R.append(schnitt_raum(V, an, H, hoehe, G, blick))
        else: PR.append(schnitt_raum(V, None, H, hoehe, G, blick))
    for vid in VORLAGEN_NAHTLOS:
        V = json.load(open('daten/innen/%s.json' % vid))
        for an in V['anwendung']: R.append(nahtlos_raum(V, an, H, hoehe))
    return R, PR


def fensterblick_nahtlos(r, H, blick):
    """AUSBAU-E Lauf 3, N7 (Bauzettel Abschnitt 16): Fensterblick auch für die Fenster nahtloser Räume (vorher nur Räume mit Schnitt). Punkt = Mitte der Öffnung auf der Fassade,
    Richtung = ihre Normale nach außen, Auge = Boden der Ebene unter dem Fenster + 1,5 m, aber im Fenster (10 cm vom Rand; Wahl W46, kippbar); Strahl wie bei den Vorlagen (Blick)."""
    eigen = [k for k in H['koerper'] if len(k['p']) > 2 and any(h['p'] == k['p'] for h in r['huelle'])]
    FB = []
    for o in [o for o in r['oeffnungen'] if o['art'] == 'fenster']:
        x, z = (o['a'][0] + o['b'][0]) / 2, (o['a'][1] + o['b'][1]) / 2
        k = min(eigen, key=lambda k: Polygon(k['p']).exterior.distance(Point(x, z)))
        boden = max(e['y'] for e in r['ebenen'] if e['y'] <= o['y0'] + .01)
        ay = min(max(boden + 1.5, o['y0'] + .1), o['y1'] - .1)
        # Lauf 3 (zweiter Prüfer N7, Befunde 1, 2, 4): ein Strahl aus der Mitte in Augenhöhe übersieht, was in der Öffnung steht (Podeste der Außentreppe vor dem Wohnbereich).
        # Darum zusätzlich drei Spalten über die Breite der Öffnung (15/50/85 %) bis 2 m vor der Fassade: welcher Teil der Fensterhöhe von Körpern davor verdeckt ist (Höhen der
        # Körper gegen die Öffnung von unten bis oben, zusammengelegt), im Mittel der Spalten, und der nächste Körper davor (Wahl W47, kippbar).
        nn = np.array(o['n'], dtype=float); a_, b_ = np.array(o['a'], dtype=float), np.array(o['b'], dtype=float); hits = []; anteil = 0.0; hoch = o['y1'] - o['y0']
        for t_ in (.15, .5, .85):
            q0 = a_ + (b_ - a_) * t_ + nn * .05; L = LineString([tuple(q0), tuple(q0 + nn * 2.0)]); iv = []
            for i in blick.tH.query(L):
                h_ = blick.H[i]; u_, w_ = max(h_['unten'], o['y0']), min(h_['oben'], o['y1'])
                if h_ is k or w_ <= u_ or not blick.P[i].intersects(L): continue
                iv.append((u_, w_)); hits.append((0.0 if blick.P[i].contains(Point(*q0)) else Point(*q0).distance(blick.P[i]), h_))
            iv.sort(); bed = 0.0; e_ = None
            for u_, w_ in iv:
                if e_ is None or u_ > e_: bed += w_ - u_; e_ = w_
                elif w_ > e_: bed += w_ - e_; e_ = w_
            anteil += bed / hoch / 3
        nah = dict(anteil=R2(anteil), haus=None, rolle=None, abstand=None)
        if hits: d0, h0 = min(hits, key=lambda t: t[0]); nah.update(haus=h0['haus'], rolle=h0.get('rolle'), abstand=R2(d0 + .05))
        FB.append(dict(fenster=o['id'], x=R2(x), z=R2(z), y=R2(ay), n=o['n'], verdeckt=nah, **blick(k, x, z, float(o['n'][0]), float(o['n'][1]), ay)))
    return FB


def sprungpunkte(R):
    K_, L_ = R[0], R[1]; out = []
    Tk = K_['tueren'][0]; Tl = L_['tueren'][0]
    rk = K_['rahmen']; P = lambda s, q: (rk['T'][0] + rk['a'][0] * s + rk['r'][0] * q, rk['T'][1] + rk['a'][1] * s + rk['r'][1] * q)
    bl = lambda vx, vz: round(math.atan2(vx, -vz), 3)
    ax, az = rk['a']; rx, rz = rk['r']
    vor = (Tk['x'] + Tk['n'][0] * 4, Tk['z'] + Tk['n'][1] * 4)
    out.append(dict(id='k_tuer', n='Test: Innen – Kesselhaus vor der Tür (nahtlos hinein)', x=vor[0], z=vor[1], blick=bl(-Tk['n'][0], -Tk['n'][1])))
    p = P(43.0, 0.6); out.append(dict(id='k_halle', n='Test: Innen – Kesselhaus Halle unten (Dampfmaschine, Lagerplatz)', x=p[0], z=p[1], blick=bl(ax, az)))
    t_ = K_['treppen'][0]; p = (t_['a'][0] - t_['d'][0] * .9, t_['a'][1] - t_['d'][1] * .9); out.append(dict(id='k_treppe', n='Test: Innen – Kesselhaus Fuß der Treppe (hinauf zur Empore)', x=p[0], z=p[1], blick=bl(*t_['d'])))
    p = P(49.65, 11.8); out.append(dict(id='k_empore', n='Test: Innen – Kesselhaus Empore, Wohnbereich (Blick auf den Lagerplatz)', x=p[0], z=p[1], blick=bl(-rx, -rz), ebene_y=K_['ebenen'][1]['y']))
    p = P(43.0, 0.6); out.append(dict(id='k_iso', n='Test: Innen – Kesselhaus isometrisch (Sicht 5)', x=p[0], z=p[1], blick=bl(ax, az), sicht=4))
    p = P(43.0, 0.6); out.append(dict(id='k_oben', n='Test: Innen – Kesselhaus von oben (Sicht 1, Dach blendet aus)', x=p[0], z=p[1], blick=bl(ax, az), sicht=0))
    # Lauf 3 (Behebung des zweiten Prüfers N4a/N5): die Naht zweier Emporenplatten, an der die Figur durchfiel (Befund 14), und oben an der Treppe, wo die Kamera am Kopf blieb (Befund 3)
    # Naht: Mitte der gemeinsamen Kante der Platten hinten links (dort fiel die Figur, 653,90 | 1257,02 liegt 0,27 m am Geländer und ist kein Standplatz); oben an der Treppe: 0,8 m hinter ihrem Kopf auf der Empore
    out.append(dict(id='k_naht', n='Test: Innen – Kesselhaus Empore an der Naht zweier Platten (Lauf 3: kein Fall)', x=653.783, z=1257.740, blick=bl(-0.163, 0.987), ebene_y=K_['ebenen'][1]['y']))
    s_ = t_['l'] + .8; out.append(dict(id='k_treppe_oben', n='Test: Innen – Kesselhaus oben an der Treppe (Lauf 3: Kamera hebt sich, Sicht 2)', x=t_['a'][0] + t_['d'][0] * s_, z=t_['a'][1] + t_['d'][1] * s_, blick=bl(*t_['d']), ebene_y=K_['ebenen'][1]['y'], sicht=1))
    # AUSBAU-E Lauf 4 (N6a): auf dem Podest der Außentreppe vor der zweiten Tür (Blick auf die Tür)
    for t2 in K_['tueren'][1:]:
        out.append(dict(id='k_aussentreppe', n='Test: Innen – Kesselhaus Außentreppe oben (Podest 6 m, Tür in den Wohnbereich)', x=t2['aussen']['x'], z=t2['aussen']['z'], blick=bl(-t2['n'][0], -t2['n'][1]), ebene_y=t2['aussen']['y']))
    vor = (Tl['x'] + Tl['n'][0] * 3, Tl['z'] + Tl['n'][1] * 3)
    out.append(dict(id='l_tuer', n='Test: Innen – Laden vor der Tür (Schnitt hinein, %s)' % (L_['laden_name'] or L_['laden']), x=vor[0], z=vor[1], blick=bl(-Tl['n'][0], -Tl['n'][1])))
    ro = L_['rahmen']; W_ = lambda uu, vv: (ro['O'][0] + ro['u'][0] * uu + ro['v'][0] * vv, ro['O'][1] + ro['u'][1] * uu + ro['v'][1] * vv)
    p = W_(4.2, 1.6); out.append(dict(id='l_verkauf', n='Test: Innen – Laden Verkaufsraum (Tresen, Kasse, Vitrinen)', x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=L_['y0']))
    p = W_(3.0, 9.0); out.append(dict(id='l_hinten', n='Test: Innen – Laden Hinterzimmer (Tresorplatz)', x=p[0], z=p[1], blick=bl(-ro['u'][0], -ro['u'][1]), ebene_y=L_['y0']))
    p = W_(4.2, 1.6); out.append(dict(id='l_iso', n='Test: Innen – Laden isometrisch (Sicht 5)', x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=L_['y0'], sicht=4))
    # AUSBAU-E Nachtarbeit N1: je weitere Vorlage mit Ort zwei Sprungpunkte – vor der Tür (Schnitt hinein) und drinnen (Stelle aus der Vorlage, Feld „sprung“)
    for r in R[2:]:
        V = json.load(open('daten/innen/%s.json' % r['vorlage_id'])); T = r['tueren'][0]; ro = r['rahmen']; nm = V['name'].strip('[]')
        W_ = lambda uu, vv: (ro['O'][0] + ro['u'][0] * uu + ro['v'][0] * vv, ro['O'][1] + ro['u'][1] * uu + ro['v'][1] * vv)
        if r['art'] == 'nahtlos':          # AUSBAU-E Nachtarbeit N2: vor der Tür, drinnen, von oben, isometrisch
            out.append(dict(id='v_%s_tuer' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s vor der Tür (nahtlos hinein, Haus %s)' % (nm, r['haus']), x=T['x'] + T['n'][0] * 4, z=T['z'] + T['n'][1] * 4, blick=bl(-T['n'][0], -T['n'][1])))
            p = W_(V['sprung']['u'], V['sprung']['v'])
            out.append(dict(id='v_%s_innen' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s drinnen' % nm, x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=r['y0']))
            out.append(dict(id='v_%s_oben' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s von oben (Sicht 1, Dach und obere Stockwerke blenden aus)' % nm, x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=r['y0'], sicht=0))
            out.append(dict(id='v_%s_iso' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s isometrisch (Sicht 5)' % nm, x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=r['y0'], sicht=4))
            continue
        out.append(dict(id='v_%s_tuer' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s vor der Tür (Schnitt hinein, Haus %s)' % (nm, r['haus']), x=T['x'] + T['n'][0] * 3, z=T['z'] + T['n'][1] * 3, blick=bl(-T['n'][0], -T['n'][1])))
        p = W_(V['sprung']['u'], V['sprung']['v'])
        out.append(dict(id='v_%s_innen' % r['vorlage_id'], vorlage=r['vorlage_id'], n='Test: Innen – %s drinnen' % nm, x=p[0], z=p[1], blick=bl(*ro['v']), ebene_y=r['y0']))
    for o in out: o['x'] = round(o['x'], 2); o['z'] = round(o['z'], 2)
    return out


if __name__ == '__main__':
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1] if '--aus' in a else 'art/karte3/innen/innen-daten.json'
    hp = next((x for x in a if not x.startswith('--') and x != aus), 'art/karte3/stadt-haeuser/haeuser.json')
    H = json.load(open(hp)); hoehe = gelaende()
    VR, PROBEN = vorlagen(H, hoehe)
    R = [kesselhaus(H, hoehe)] + VR
    _bl = Blick(H, json.load(open('art/karte3/gehwege.json')))
    for r in R:
        if r['art'] == 'nahtlos': r['fensterblick'] = fensterblick_nahtlos(r, H, _bl)
    import hashlib
    q = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:12] for f in ['daten/innen/kesselhaus.json'] + ['daten/innen/%s.json' % v for v in VORLAGEN_SCHNITT + VORLAGEN_NAHTLOS] + [hp, 'art/karte3/gehwege.json', 'art/karte3/l3/hoehe.npy']}
    D = dict(version=1, hinweis='AUSBAU-E: erzeugt von tools/karte3/innen_daten.py – nicht von Hand ändern', quelle=q, schnitt_ueber=2.6, raeume=R, orte=sprungpunkte(R), proben=PROBEN)
    os.makedirs(os.path.dirname(aus), exist_ok=True); json.dump(D, open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(aus, '·', ', '.join('%s (%s): %d Körper, %d Stellflächen, Boden %.2f m' % (r['id'], r['art'], len(r['koerper']), len(r['stellflaechen']), r['y0']) for r in R))
