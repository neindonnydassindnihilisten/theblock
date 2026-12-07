#!/usr/bin/env python3
# THE BLOCK – Haustüren als System (Auftrag 2026-12-07-0040-nacht, Freigabe 00:40; Befund zweiter Prüfer zur Raster-Probe 06.12.: „kaum Haustüren“).
# Vorbild: architektur.md Abschnitt 1 (Haustür 1,6 m im Türfeld, Achse 3 m) und Abschnitt 4 (Eingang in dem Feld, in dem die Karte ihn hat);
# Gründerzeit-Vorderhaus: jedes Haus hat eine eigene Haustür zur Straße, auch wenn im Erdgeschoss ein Laden ist (Laden hat seine eigene Tür).
#
# Liest  art/karte3/stadt-haeuser/haeuser.json (Körper: haus, teil, art, p, tuer, laeden), art/karte3/wirtschaft.json (Läden mit tuer),
#        art/karte3/geo/stand-l2.json (Straßenraum, SB15).
# Schreibt art/karte3/stadt-haeuser/tueren-spiel.json:
#   haeuser: {haus: [[x, y], …]}   Haustüren an Straßenwänden (eigene Tür, nie gleich einer Ladentür)
#   laeden:  {id: [x, y]}          Ladentüren, die für die Haustür verschoben wurden (höchstens 1,5 m entlang der Wand)
#   stat:    Zählung
# Regeln (je Haus, nur Körper am Boden, ohne Obergeschoss über der Durchfahrt):
#   T1 Eine Haustür, die nicht auf einer Ladentür liegt, bleibt, wo die Karte sie hat.
#   T2 Liegt die Haustür auf einer Ladentür (oder fehlt sie), kommt die Haustür neben den Laden: Türachse 2,2 m (Feld 1,6 m + Mauer 2 × 0,3 m)
#      neben der Ladenachse 3,0 m, beide frei von Eckpfeilern (0,5 m) und anderen Türen. Passt das nicht, rückt die Ladentür bis 1,5 m zur Seite.
#   T3 An einer Straßenwand über 25 m liegt kein Stück über 25 m ohne Haustür.
#   T1b Stößt eine Tür der Karte an einen Laden, rückt sie auf die nächste freie Stelle bis 1,6 m daneben.
#   T4 Ein Haus an der Straße ohne Haustür bekommt eine in der Mitte seiner längsten Straßenwand, die eine Tür trägt (Eckhaus: auch die Seitenstraße).
# Aufruf: python3 tools/karte3/tueren.py [--aus <datei>]
import json, math, sys, os
from shapely.geometry import Point, Polygon, MultiPolygon
from shapely.prepared import prep

ARTEN = ('altbau', 'kern', 'mitte', 'einfach', 'platte', 'hinterhaus', 'halle', 'schuppen')
HT, HL, HLS, ECK, ABST = 1.1, 1.5, 1.25, 0.5, 25.0   # halbe Türachse, halbe Ladenachse (schmal 2,5 m), Eckpfeiler, größter Abstand der Haustüren
VERSCHUB = 1.5                                    # Ladentür darf so weit rücken


def _nah(pt, a, b):                               # Hilfsfunktion: Abstand Punkt–Strecke und Lage t (0…1)
    dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1
    t = max(0.0, min(1.0, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / l2))
    return math.hypot(pt[0] - a[0] - t * dx, pt[1] - a[1] - t * dy), t


def strassenwaende(k, strasse):                   # Hilfsfunktion: Wände eines Körpers, vor deren Mitte (1 m) Straßenraum liegt
    P = k['p']; pol = Polygon(P); aus = []
    for j in range(len(P)):
        A, B = P[j], P[(j + 1) % len(P)]; dx, dy = B[0] - A[0], B[1] - A[1]; l = math.hypot(dx, dy)
        if l < 1.0: continue
        nx, ny = dy / l, -dx / l; mx, my = (A[0] + B[0]) / 2, (A[1] + B[1]) / 2
        if pol.contains(Point(mx + nx * 0.3, my + ny * 0.3)): nx, ny = -nx, -ny
        if strasse.contains(Point(mx + nx, my + ny)):
            def knick(Q, R_):                                                           # Winkel zwischen dieser Wand und der Nachbarkante; unter 20° keine Ecke (Teilungspunkt im Grundriss)
                ux, uy = R_[0] - Q[0], R_[1] - Q[1]; lu = math.hypot(ux, uy) or 1
                return abs((dx * ux + dy * uy) / (l * lu)) < math.cos(math.radians(20))
            e0 = ECK if knick(P[j - 1], A) else 0.0; e1 = ECK if knick(B, P[(j + 2) % len(P)]) else 0.0
            aus.append(dict(A=A, B=B, l=l, j=j, e0=e0, e1=e1))
    return aus


def _frei(t, h, belegt, w):                       # Hilfsfunktion: passt eine Achse mit Mitte t und halber Breite h zwischen Eckpfeiler (nur an echten Ecken) und belegte Achsen?
    if t - h < w['e0'] - 1e-6 or t + h > w['l'] - w['e1'] + 1e-6: return False
    return all(t + h <= a + 1e-6 or t - h >= b - 1e-6 for a, b in belegt)


def plane(koerper, laeden, strasse):
    LT = {l['id']: tuple(l['tuer']) for l in laeden if l.get('tuer')}
    haeuser = {}
    for k in koerper:
        if k.get('haus') and k.get('art') in ARTEN and k.get('teil') != 'og': haeuser.setdefault(k['haus'], []).append(k)
    aus_h, aus_l, aus_s = {}, {}, []; st = dict(haeuser=0, an_strasse=0, behalten=0, neben_laden=0, laden_verschoben=0, lang=0, mitte=0, ohne=0)
    for haus, K in haeuser.items():
        st['haeuser'] += 1
        W = [w for k in K for w in strassenwaende(k, strasse)]
        if not W: continue
        st['an_strasse'] += 1
        def wand(pt):
            best = None
            for w in W:
                d, t = _nah(pt, w['A'], w['B'])
                if best is None or d < best[0]: best = (d, w, t * w['l'])
            return best if best and best[0] <= 1.5 else None
        for w in W: w['L'] = []; w['T'] = []
        sl = {}
        for k in K:
            for lid in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])):
                if lid in LT and lid not in sl:
                    r = wand(LT[lid])
                    if r: sl[lid] = r; r[1]['L'].append([r[2], lid])
        eigene = False
        for k in K:                                                                     # T1
            if not k.get('tuer'): continue
            pt = tuple(k['tuer'])
            if any(math.dist(pt, LT[l]) <= 0.5 for l in sl): continue
            r = wand(pt)
            if not r: continue
            lo, hi = r[1]['e0'] + HT, r[1]['l'] - r[1]['e1'] - HT
            if lo > hi: continue                                                        # Wand zu kurz für Eckpfeiler und Türachse: Tür kommt nach T2/T4
            t = min(max(r[2], lo), hi)                                                  # Tür an der Hausecke rückt hinter den Eckpfeiler (höchstens 1,6 m)
            if t != r[2]: st['geklemmt'] = st.get('geklemmt', 0) + 1
            bel = [(q - HT, q + HT) for q in r[1]['T']] + [(q - HL, q + HL) for q, _ in r[1]['L']]
            if any(abs(t - q) < 0.05 for q in r[1]['T']): continue
            if not _frei(t, HT, bel, r[1]):                                             # Tür stößt an einen Laden: nächste freie Stelle bis 1,6 m daneben (T1b)
                t = next((t + d for d in sorted([x * 0.05 for x in range(-32, 33)], key=abs) if lo <= t + d <= hi and _frei(t + d, HT, bel, r[1])), None)
                if t is None: continue
                st['daneben'] = st.get('daneben', 0) + 1
            r[1]['T'].append(t); eigene = True; st['behalten'] += 1
        def belegt(w, ohne=None):
            return [(t - HL, t + HL) for t, lid in w['L'] if lid != ohne] + [(t - HT, t + HT) for t in w['T']]
        if not eigene and sl:                                                           # T2
            ok = False
            for lid, (d, w, tl) in sorted(sl.items(), key=lambda q: -q[1][1]['l']):
                for s in (1, -1):
                    t = tl + s * (HL + HT)
                    if _frei(t, HT, belegt(w), w): w['T'].append(t); ok = True; st['neben_laden'] += 1; break
                if ok: break
                for s, hl in ((1, HL), (-1, HL), (1, HLS), (-1, HLS)):                 # Ladentür rückt von der Türseite weg; zuletzt mit schmaler Ladenachse 2,5 m
                    for v in [x * 0.05 for x in range(1, int(VERSCHUB / 0.05 + 1e-6) + 1)]:
                        tl2 = tl - s * v; t = tl2 + s * (hl + HT); bel = belegt(w, ohne=lid)
                        if _frei(tl2, hl, bel, w) and _frei(t, HT, bel + [(tl2 - hl, tl2 + hl)], w):
                            for q in w['L']:
                                if q[1] == lid: q[0] = tl2
                            f = tl2 / w['l']; aus_l[lid] = [round(w['A'][0] + (w['B'][0] - w['A'][0]) * f, 3), round(w['A'][1] + (w['B'][1] - w['A'][1]) * f, 3)]
                            if hl < HL: aus_s.append(lid)
                            w['T'].append(t); ok = True; st['laden_verschoben'] += 1; break
                    if ok: break
                if ok: break
            eigene = ok
        for w in W:                                                                     # T3
            if w['l'] <= ABST: continue
            for _ in range(12):
                tt = sorted([0.0] + w['T'] + [w['l']]); lang = max(((tt[i + 1] - tt[i], tt[i], tt[i + 1]) for i in range(len(tt) - 1)))
                if lang[0] <= ABST: break
                m = lang[1] + min(ABST - 0.5, lang[0] / 2)                               # bei großen Lücken Schritt um Schritt (höchstens 25 m vom letzten Punkt)
                kand = sorted([m + x * 0.25 for x in range(-80, 81)], key=lambda t: abs(t - m))
                t = next((t for t in kand if lang[1] < t < lang[2] and t - lang[1] <= ABST and _frei(t, HT, belegt(w), w)), None)
                if t is None: break
                w['T'].append(t); st['lang'] += 1; eigene = True
        if not eigene and not any(w['T'] for w in W):                                   # T4: Mitte der längsten Straßenwand, die eine Tür trägt (Eckhaus: auch die Seitenstraße)
            for w in sorted(W, key=lambda w: -w['l']):
                m = w['l'] / 2
                t = next((t for t in sorted([m + x * 0.05 for x in range(-200, 201)], key=lambda t: abs(t - m)) if _frei(t, HT, belegt(w), w)), None)
                if t is not None: w['T'].append(t); st['mitte'] += 1; break
        pts = []
        for w in W:
            for t in w['T']:
                f = t / w['l']; pts.append([round(w['A'][0] + (w['B'][0] - w['A'][0]) * f, 3), round(w['A'][1] + (w['B'][1] - w['A'][1]) * f, 3)])
        if pts: aus_h[haus] = pts
        else: st['ohne'] += 1
    return dict(haeuser=aus_h, laeden=aus_l, schmal=aus_s, stat=st)


def laden(root='.'):
    H = json.load(open(os.path.join(root, 'art/karte3/stadt-haeuser/haeuser.json')))
    L = json.load(open(os.path.join(root, 'art/karte3/wirtschaft.json')))['laeden']
    S = prep(MultiPolygon([Polygon(r[0], r[1:]) for r in json.load(open(os.path.join(root, 'art/karte3/geo/stand-l2.json')))['strassenraum']]).buffer(0))
    return H['koerper'], L, S


if __name__ == '__main__':
    aus = sys.argv[sys.argv.index('--aus') + 1] if '--aus' in sys.argv else 'art/karte3/stadt-haeuser/tueren-spiel.json'
    R = plane(*laden())
    json.dump(R, open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('Haustüren: %s → %s' % (json.dumps(R['stat'], ensure_ascii=False), aus))
