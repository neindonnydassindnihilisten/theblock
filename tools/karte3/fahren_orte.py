# THE BLOCK – Sprungpunkte „Test: Fahren – enge Ecke“ (Auftrag 2026-11-18-2128-fahren, Fassung 7: enge Drifts an echten Ecken).
# Wählt aus dem Spurnetz (art/karte3/spurnetz.json) 90°-Abbiegungen zwischen zwei Wohnstraßen (Fahrbahn rund 6 m, Hamburg Karolinenviertel):
# Bogen „rechts“ oder „links“, beide Richtungen Klasse „wohn“, Winkel 80–100°, Anlauf mindestens 70 m gerade, Ausfahrt mindestens 35 m.
# Je eine Ecke rechts und links, jeweils die dem Bahnhof nächste (belebte Stelle, wie die übrigen Fahr-Sprungpunkte in welt3.py).
# Benutzt von tools/karte3/welt3.py und tools/karte3/fahren_tausch.py; das Feld „ecke“ liest test/k3-ecke-welt.cjs.
import math

def _spur(r): return max(r['spuren'], key=lambda q: q['d'])            # rechte Spur
def _laenge(P): return sum(math.dist(P[i], P[i + 1]) for i in range(len(P) - 1))
def _gerade(P):
    (ax, ay), (bx, by) = P[0], P[-1]; L = math.hypot(bx - ax, by - ay) or 1
    return max(abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L for x, y in P)
def _richtung(a, b): return math.atan2(b[0] - a[0], -(b[1] - a[1]))
def _punkt(P, s):                                                         # Lage und Richtung s Meter nach dem Anfang
    for i in range(len(P) - 1):
        l = math.dist(P[i], P[i + 1])
        if s <= l or i == len(P) - 2:
            t = min(1, s / l) if l else 0
            return P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t, _richtung(P[i], P[i + 1])
        s -= l

ANLAUF = 60                                                               # Meter vor dem Ende der Anfahrtsspur, wo der Wagen steht

def ecken(N, bhf):
    R = {r['id']: r for r in N['richtungen']}; K = {k['id']: k for k in N['knoten']}; wahl = {}
    kand = []
    for b in N['boegen']:
        if b['art'] not in ('rechts', 'links'): continue
        ri, ro = R.get(b['von'][0]), R.get(b['nach'][0])
        if not ri or not ro or ri['kl'] != 'wohn' or ro['kl'] != 'wohn' or ri['einspurig'] or ro['einspurig']: continue
        Pi, Po = _spur(ri)['p'], _spur(ro)['p']
        if _laenge(Pi) < ANLAUF + 10 or _laenge(Po) < 35 or _gerade(Pi) > 1.5 or _gerade(Po) > 1.5: continue
        bi, bo = _richtung(Pi[-2], Pi[-1]), _richtung(Po[0], Po[1]); dw = math.degrees(math.atan2(math.sin(bo - bi), math.cos(bo - bi)))
        if not 80 <= abs(dw) <= 100: continue
        k = K[b['knoten']]; kand.append((math.dist((k['x'], k['y']), bhf), b, ri, ro, k, dw))
    for d, b, ri, ro, k, dw in sorted(kand, key=lambda c: c[0]):
        art = 'rechts' if dw > 0 else 'links'
        if art in wahl: continue
        Pi, Po = _spur(ri)['p'], _spur(ro)['p']
        x, y, _ = _punkt(Pi, _laenge(Pi) - ANLAUF); bi = _richtung((x, y), Pi[-1]); xo, yo, _ = _punkt(Po, 30); bo = _richtung(Po[0], (xo, yo))   # Richtung als Sehne (die Spuren sind leicht gebogen)
        wahl[art] = dict(art=art, auto=[round(x, 1), round(y, 1), round(bi, 3)],
                         ecke=dict(knoten=[k['x'], k['y']], ende=[round(Pi[-1][0], 1), round(Pi[-1][1], 1)], aus=[round(Po[0][0], 1), round(Po[0][1], 1), round(bo, 3)],
                                   ziel=[round(xo, 1), round(yo, 1)], winkel=round(dw), bogen_r=b['r'], strasse_ein=ri['strasse'], strasse_aus=ro['strasse']))
    return [wahl[a] for a in ('rechts', 'links') if a in wahl]

def orte(N, bhf, grund_soll, fehlt):
    # Sprungpunkte wie die übrigen „Test: Fahren – …“ (du stehst 4 m hinter dem Wagen); grund_soll ist der gemeinsame Soll-Text der Fahr-Sprungpunkte
    aus = []
    for e in ecken(N, bhf):
        x, y, b = e['auto']; fx, fy = math.sin(b), -math.cos(b); E = e['ecke']
        aus.append(dict(n='Test: Fahren – enge Ecke ' + e['art'], x=round(x - fx * 4, 1), z=round(y - fy * 4, 1), blick=round(b, 2), auto=e['auto'], ecke=E, fest=1, neu=1, k='Neu zum Testen',
                        soll=grund_soll + f"Hier: enge 90°-Ecke nach {e['art']} zwischen zwei Wohnstraßen ({E['strasse_ein']} → {E['strasse_aus']}, Fahrbahn rund 6 m) – {ANLAUF} m Anlauf, mit 40–50 km/h kurz Leertaste und einlenken, Gas halten, mit A/D um die Ecke (Drift-Kreis rund 6–8 m).",
                        fehlt=fehlt))
    return aus
