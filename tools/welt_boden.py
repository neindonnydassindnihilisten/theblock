#!/usr/bin/env python3
# THE BLOCK – Bodenkarte der Welt aus den Linien der Karte (Bauzettel docs/plan/bauzettel-welt-liest-karte.md, Lieferung 1, Okay 13.11.2026, 12:27)
# Eine Wahrheit für die Bodenart: Bild (Shader P_GRUND), Bordstein, Passanten und Messungen fragen dieselbe Karte.
#
# Inhalt der Bodenkarte (2 Bildpunkte je Feld = 1,5 m, 1536 × 1536 für Karte 2):
#   Kanal R  Abstand zur Bordsteinkante der Fahrbahn (aus vec.edges: Linie + Fahrbahnbreite w), vorzeichenbehaftet, innen positiv
#   Kanal G  Abstand zur Außenkante des Gehwegs (Fahrbahn + Gehweg sw je Seite), innen positiv
#   Kanal B  „aussen“: Bodenart außerhalb der Bänder (Zahl, siehe unten), im Shader ohne Mitteln gelesen
#   Wert = 128 + Meter × 16, also 6,25 cm Stufen, Bereich ±8 m. Zwischen den Bildpunkten wird linear gemittelt – für gerade Kanten ist das genau,
#   deshalb hat die Straße keine Stufen mehr, egal wie schräg sie liegt.
#   „aussen“ ist das Feld der Karte, außer:
#     - Stufen-Felder: Fahrbahn- oder Gehwegfelder, die nur wegen der Rasterung neben einem Band liegen, bekommen die Bodenart ihrer Nachbarn
#     - Flächen der Karte (1.4): Parkplätze, Markt, Sportplätze (4 Bolz-, 6 Basketball-, 1 Skaterplatz), Beete, Höfe der Sonderbauten
# Entscheidung je Stelle (Motor und Messung gleich):  Wasser → Wasser · R > 0 → Fahrbahn · G > 0 → Gehweg · sonst „aussen“.
# Brückenkanten zählen nur dort, wo sie auf dem Gelände liegen (über dem Tal liegt die Platte, darunter bleibt das Tal).
# Brückenfelder (9) unter einer erhöhten Platte bekommen die Bodenart darunter (Wasser, Wiese …) – die Brücke selbst ist die Platte im Motor.
# Übrige Brückenfelder (Stege) bleiben 9. Das Bauwerk für Laufen und Höhe bleibt das Feld der Karte (feldtyp im Motor).
import math
import numpy as np

S = 2                     # Bildpunkte je Feld
K = 16.0                  # Stufen je Meter
HART = (4,)               # Wasser bleibt Wasser, auch wenn ein Gehwegband darüber reicht
# Anzeige-Codes über 15 (nur „aussen“): Bild wie ihr Vorbild, Verhalten wie ihr Typ
PARKPLATZ = 20            # sieht aus wie Asphalt, verhält sich wie Hof (Passanten meiden ihn wie jeden Hof)
CODE_TYP = {PARKPLATZ: 8}


def _feldtypen(B):
    W, H = B['w'], B['h']; t = np.zeros(W * H, np.uint8); i = 0; r = B['t']
    for k in range(0, len(r), 2): t[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return t.reshape(H, W)


def _abstand_band(edges, W, H):
    """Vorzeichenbehafteter Abstand (Felder) zu Fahrbahnkante (R) und Gehweg-Außenkante (G), Mitte der Bildpunkte."""
    R = np.full((H * S, W * S), -99.0, np.float32); G = np.full((H * S, W * S), -99.0, np.float32)
    for p, w, sw in edges:
        hb = w / 2 + sw; rand = hb + 8 / 3.0 + 1
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            i0 = max(int((min(x0, x1) - rand) * S), 0); i1 = min(int((max(x0, x1) + rand) * S) + 1, W * S)
            j0 = max(int((min(y0, y1) - rand) * S), 0); j1 = min(int((max(y0, y1) + rand) * S) + 1, H * S)
            if i0 >= i1 or j0 >= j1: continue
            xs = (np.arange(i0, i1) + .5) / S; ys = (np.arange(j0, j1) + .5) / S; X, Y = np.meshgrid(xs, ys)
            dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((X - x0) * dx + (Y - y0) * dy) / l2, 0, 1); d = np.hypot(X - (x0 + t * dx), Y - (y0 + t * dy))
            np.maximum(R[j0:j1, i0:i1], w / 2 - d, out=R[j0:j1, i0:i1]); np.maximum(G[j0:j1, i0:i1], hb - d, out=G[j0:j1, i0:i1])
    return R, G


def strassen(B, bruecken_hoch):
    """Linien der Straßen: (Punkte in Feldern, Fahrbahnbreite, Gehwegbreite). Brückenkanten nur ihre ebenerdigen Stücke.
    bruecken_hoch: {Kanten-Id: [(x, y, hoch), ...]} in Feldern, aus dem Welt-Werkzeug (dieselben Punkte wie die Brückenplatte)."""
    out = []
    for k in B['netz']['kanten']:
        e = B['vec']['edges'][k['id']]
        if k['id'] in bruecken_hoch:
            pts = bruecken_hoch[k['id']]; stueck = []; vorher = None
            for x, y, hoch in pts:
                if hoch:
                    if stueck: stueck.append((x, y))                 # bis an den ersten hohen Punkt: dort beginnt die Platte (sonst Lücke von einem Stück, 13.11., 22:10)
                    if len(stueck) > 1: out.append((stueck, e['w'], e['sw']))
                    stueck = []
                else:
                    if not stueck and vorher is not None and vorher[2]: stueck.append((vorher[0], vorher[1]))   # ab dem letzten hohen Punkt
                    stueck.append((x, y))
                vorher = (x, y, hoch)
            if len(stueck) > 1: out.append((stueck, e['w'], e['sw']))
        else: out.append(([tuple(q) for q in e['p']], e['w'], e['sw']))
    return out


def _rechteck(m, f, wert, nur=None):
    xs = [q[0] for q in f]; ys = [q[1] for q in f]
    i0, i1, j0, j1 = int(round(min(xs) * S)), int(round(max(xs) * S)), int(round(min(ys) * S)), int(round(max(ys) * S))
    blk = m[j0:j1, i0:i1]
    if nur is None: blk[:] = wert
    else: blk[np.isin(blk, nur)] = wert
    return (i1 - i0) * (j1 - j0)


def bauen(B, bruecken_hoch, unter=None):
    W, H = B['w'], B['h']; T = _feldtypen(B); ST = {}
    R, G = _abstand_band(strassen(B, bruecken_hoch), W, H)
    # Abstand an der Feldmitte (für die Stufen-Regel): Mittel der 2 × 2 Bildpunkte
    Gf = G.reshape(H, S, W, S).mean((1, 3))
    # Stufen-Felder: Fahrbahn oder Gehweg, Feldmitte außerhalb des Bandes, aber höchstens ein Feld davon entfernt;
    # sie bekommen die häufigste andere Bodenart ihrer 8 Nachbarn (Haus wird Hof), wenn die anderen Nachbarn überwiegen – sonst ist es ein Platz und bleibt.
    weg = np.isin(T, (1, 2)); kand = weg & (Gf < 0) & (Gf > -1.0)
    A = T.copy(); ersetzt = 0
    for j, i in zip(*np.nonzero(kand)):
        nb = T[max(j - 1, 0):j + 2, max(i - 1, 0):i + 2].ravel().tolist(); gb = Gf[max(j - 1, 0):j + 2, max(i - 1, 0):i + 2].ravel().tolist()
        andere = [8 if v == 5 else v for v, g in zip(nb, gb) if v in (3, 5, 8, 14)]
        strasse_aussen = sum(1 for v, g in zip(nb, gb) if v in (1, 2) and g < 0)
        if andere and len(andere) >= strasse_aussen:
            A[j, i] = max(set(andere), key=andere.count); ersetzt += 1
    ST['stufenfelder_ersetzt'] = ersetzt; ST['stufenfelder_geprueft'] = int(kand.sum())
    # Felder unter erhöhten Platten: Bodenart des nächsten Feldes, das weder Straße noch Brücke ist
    from scipy import ndimage as ndi
    hoch = [(x, y) for pts in bruecken_hoch.values() for x, y, h in pts if h]
    if unter is not None:                     # genau die Felder unter einer Platte, die mehr als 1 m über dem Boden liegt (seit 13.11., 22:10; vorher ein Kreis um jeden hohen Punkt –
        ziel = unter & np.isin(T, (1, 2, 9))  #  der reichte über das Plattenende auf die Straße, dort lag dann Wasser- bzw. Uferboden quer über der Fahrbahn)
        _, (jj, ii) = ndi.distance_transform_edt(np.isin(T, (1, 2, 9)), return_indices=True)
        A[ziel] = T[jj[ziel], ii[ziel]]; A[ziel & (A == 5)] = 8
        ST['brueckenfelder_unter_platte'] = int(ziel.sum())
    elif hoch:
        nah = np.zeros((H, W), bool); Y, X = np.mgrid[0:H, 0:W]
        for (x, y) in hoch:
            i0, i1, j0, j1 = max(int(x) - 8, 0), min(int(x) + 9, W), max(int(y) - 8, 0), min(int(y) + 9, H)
            nah[j0:j1, i0:i1] |= np.hypot(X[j0:j1, i0:i1] + .5 - x, Y[j0:j1, i0:i1] + .5 - y) < 6.5
        ziel = nah & np.isin(T, (1, 2, 9))      # seit „Boden formen“ auch Straßenfelder: unter neuen Brücken (Ring Ost) liegt Gelände; Straßen, die darunter durchführen, zeichnen R und G weiter
        _, (jj, ii) = ndi.distance_transform_edt(np.isin(T, (1, 2, 9)), return_indices=True)
        A[ziel] = T[jj[ziel], ii[ziel]]; A[ziel & (A == 5)] = 8
        ST['brueckenfelder_unter_platte'] = int(ziel.sum())
    A2 = np.repeat(np.repeat(A, S, 0), S, 1)
    # Flächen der Karte (1.4)
    fl = {}
    fl['parkplaetze'] = sum(_rechteck(A2, p, PARKPLATZ, nur=(8, 2)) > 0 for p in B.get('parkplaetze', []))
    PARK_HOF = ('Parkplatz', 'Tankstelle', 'Hof des Autohändlers')
    fl['hoefe_als_parkplatz'] = sum(_rechteck(A2, s['hof'], PARKPLATZ, nur=(8, 2)) > 0 for s in B.get('sonderbauten', []) if s.get('hofname') in PARK_HOF)
    v = B['vec']
    if v.get('markt'): fl['markt_bp'] = _rechteck(A2, v['markt'], 2, nur=(8, 3))
    for o in sportplaetze(B):
        code, nur = (14, (3, 8)) if o['art'] == 'bolz' else (PARKPLATZ, (8, 3))
        fl[o['art'] + '_bp'] = fl.get(o['art'] + '_bp', 0) + _rechteck(A2, o['p'], code, nur=nur); fl[o['art']] = fl.get(o['art'], 0) + 1
    w = B.get('werk', {})
    if w.get('beete'): fl['beete_bp'] = _rechteck(A2, w['beete'], 14, nur=(3, 8))
    ST['flaechen'] = fl
    # Quantisieren
    q = lambda D: np.clip(np.round(128 + D * 3.0 * K), 0, 255).astype(np.uint8)
    RGB = np.dstack([q(R), q(G), A2.astype(np.uint8)])
    return RGB, A2, ST, R, G


def entscheide(R, G, A2):
    """Bodenart je Bildpunkt (für Prüfbilder und Messungen; der Motor rechnet dasselbe pro Bildpunkt auf dem Schirm)."""
    out = A2.copy(); fre = ~np.isin(A2, HART)
    out[fre & (G > 0)] = 2; out[fre & (R > 0)] = 1
    return out


def rle(a):
    f = a.ravel(); out = []; i = 0; n = len(f)
    w = np.flatnonzero(np.diff(f)) + 1; starts = np.concatenate([[0], w]); ends = np.concatenate([w, [n]])
    for s, e in zip(starts, ends): out += [int(f[s]), int(e - s)]
    return out


SPORT = (('Bolzplatz', 'bolz'), ('Basketballplatz', 'korb'), ('Platz der Korbfreunde', 'korb'), ('Skaterplatz', 'skate'))


def sportplaetze(B):
    """Sportplätze der Karte (Orte mit Rechteck): Bolzplatz als Grand (Sand), Basketball- und Skaterplatz als Asphalt. Der Bolzplatz in vec.feld steht auch in den Orten."""
    out = []
    for o in B.get('orte', []):
        art = next((a for n, a in SPORT if o['n'].startswith(n)), None)
        if art and len(o['p']) == 4: out.append(dict(art=art, p=o['p'], n=o['n']))
    return out


def stellplatz_linien(B):
    """Markierungen der Parkplätze: Trennlinien je 2,5 m, Stände 5 m tief an beiden Längsseiten (eine Reihe, wenn schmaler als 12 m)."""
    L = []; rects = list(B.get('parkplaetze', [])) + [s['hof'] for s in B.get('sonderbauten', []) if s.get('hofname') == 'Parkplatz']
    for f in rects:
        xs = [q[0] * 3 for q in f]; ys = [q[1] * 3 for q in f]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); bx, by = x1 - x0, y1 - y0
        laengs_x = bx >= by; lang, kurz = (bx, by) if laengs_x else (by, bx); reihen = [0, 1] if kurz >= 12 else [0]
        n = int((lang - 1.0) // 2.5)
        for r in reihen:
            for s in range(n + 1):
                a = (lang - n * 2.5) / 2 + s * 2.5; t0, t1 = (0.3, 5.0) if r == 0 else (kurz - 5.0, kurz - 0.3)
                if laengs_x: L.append([[x0 + a, y0 + t0], [x0 + a, y0 + t1]])
                else: L.append([[x0 + t0, y0 + a], [x0 + t1, y0 + a]])
    return L


# ---------------------------------------------------------------- Markierungen (1.3)
# Querschnitt wie im Spurnetz (tools/spurnetz.py, querschnitt): Spurmitte in Feldern von der Straßenmitte, Spurbreite 1 Feld.
# Daraus (Annahmen nach deutscher Straßenmarkierung, Stadt 1996 – Gestaltung, kann der Projektinhaber ändern):
#   Hauptstraße 1 + 1: Leitlinie in der Mitte (3 m Strich, 6 m Lücke), durchgezogene Linie zum Parkstreifen
#   Hauptstraße 2 + 2: durchgezogene Mittellinie, Leitlinie zwischen den Spuren, Linie zum Parkstreifen
#   Sammelstraße 1 + 1: Leitlinie in der Mitte
#   Schnellstraße 2 + 2: zwei durchgezogene Linien am Mittelstreifen, Leitlinie zwischen den Spuren, Randlinie
#   Wohnstraße (Tempo 30) und Gasse: keine Markierung
# Vor jedem Knoten enden die Linien dort, wo die Fahrbahn der Querstraße beginnt; an Übergängen sind sie unterbrochen.
# Übergang ohne Ampel: Zebrastreifen (Balken 0,5 m breit, 0,5 m Lücke, 4 m lang). Mit Ampel: Furt (zwei Reihen Blöcke) und Haltelinie (0,5 m) vor der Furt.
STRICH, LUECKE = 3.0, 6.0
ZWEI_VORGABE = ['Achse', 'Magistrale', 'Kaistraße', 'Wallstraße']


def _linien_der_kante(k, e):
    kl = k['kl']; w = e['w'] / 2
    if k.get('einbahn') or kl in ('wohn', 'gasse'): return []
    if kl == 'schnell': return [(1.0, 0, .15), (-1.0, 0, .15), (2.05, 1, .12), (-2.05, 1, .12), (3.15, 0, .15), (-3.15, 0, .15)]
    if kl == 'haupt':
        if k.get('n') in ZWEI_VORGABE: return [(0, 0, .15), (1.0, 1, .12), (-1.0, 1, .12), (2.0, 0, .12), (-2.0, 0, .12)]
        return [(0, 1, .12), (2.0, 0, .12), (-2.0, 0, .12)] if w > 2.4 else [(0, 1, .12)]
    if kl == 'sammel': return [(0, 1, .12)]
    return []


def _stueck(p, s0, s1):
    """Teil der Linie p (Felder) zwischen den Bogenlängen s0 und s1."""
    out = []; acc = 0.0
    for a, b in zip(p, p[1:]):
        l = math.hypot(b[0] - a[0], b[1] - a[1])
        if l < 1e-9: continue
        lo, hi = max(s0, acc), min(s1, acc + l)
        if hi > lo:
            f0, f1 = (lo - acc) / l, (hi - acc) / l; q0 = (a[0] + f0 * (b[0] - a[0]), a[1] + f0 * (b[1] - a[1])); q1 = (a[0] + f1 * (b[0] - a[0]), a[1] + f1 * (b[1] - a[1]))
            if not out: out.append(q0)
            out.append(q1)
        acc += l
    return out


def _versetzt(p, o):
    """Linie p um o Felder nach rechts versetzt (rechts der Laufrichtung, Bild: y nach unten)."""
    out = []
    for i in range(len(p)):
        a, b = p[max(i - 1, 0)], p[min(i + 1, len(p) - 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        out.append((p[i][0] - dy / l * o, p[i][1] + dx / l * o))
    return out


def _bogenlaenge(p, x, y):
    best = (1e9, 0); acc = 0.0
    for a, b in zip(p, p[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]; l2 = dx * dx + dy * dy or 1e-9; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2))
        d = math.hypot(a[0] + t * dx - x, a[1] + t * dy - y)
        if d < best[0]: best = (d, acc + t * math.sqrt(l2))
        acc += math.sqrt(l2)
    return best[1]


def markierungen(B, bruecken_hoch):
    M = 3.0; KN = {n['id']: n for n in B['netz']['knoten']}; KA = B['netz']['kanten']; E = B['vec']['edges']
    ZW = set((B.get('spurplan') or {}).get('zwei_plus_zwei', ZWEI_VORGABE)); ZWEI_VORGABE[:] = list(ZW)
    am = {}
    for k in KA:
        for n in (k['a'], k['b']): am.setdefault(n, []).append(k['id'])
    ueb = {}
    for u in B['netz']['uebergaenge']: ueb.setdefault(u['kante'], []).append(u)
    L = []; Z = []; st = dict(linien=0, zebra=0, furt=0, haltelinien=0)
    def linie(p, breite, strich, br):
        for a, b in zip(p, p[1:]):
            L.extend([round(a[0] * M, 2), round(a[1] * M, 2), round(b[0] * M, 2), round(b[1] * M, 2), breite, STRICH if strich else 0, LUECKE if strich else 0, br])
    for k in KA:
        e = E[k['id']]; p = [tuple(q) for q in e['p']]; br = 1 if k['id'] in bruecken_hoch else 0
        Ltot = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:])); quer = _linien_der_kante(k, e)
        # Schnitt an den Enden: dort beginnt die Fahrbahn der anderen Arme (plus ein halbes Feld)
        def schnitt(n):
            andere = [E[i]['w'] / 2 for i in am.get(n, []) if i != k['id']]
            return (max(andere) + .5) if andere else 0.0
        # welches Ende liegt an a?
        ka, kb = KN[k['a']], KN[k['b']]
        if math.hypot(p[0][0] - ka['x'], p[0][1] - ka['y']) > math.hypot(p[0][0] - kb['x'], p[0][1] - kb['y']): ka, kb = kb, ka
        s0, s1 = schnitt(ka['id']), Ltot - schnitt(kb['id'])
        frei = [(s0, s1)]
        for u in ueb.get(k['id'], []):
            su = _bogenlaenge(p, u['x'], u['y']); halb = 4.0 / M / 2 + (1.6 if u['ampel'] else .4)
            neu = []
            for a, b in frei:
                if su - halb > a: neu.append((a, min(b, su - halb)))
                if su + halb < b: neu.append((max(a, su + halb), b))
            frei = neu
        for o, strich, breite in quer:
            for a, b in frei:
                if b - a < .8: continue
                linie(_versetzt(_stueck(p, a, b), o), breite, strich, br); st['linien'] += 1
        # Übergänge
        for u in ueb.get(k['id'], []):
            ang = u['a']; Z.extend([round(u['x'] * M, 2), round(u['y'] * M, 2), round(ang, 3), round(u['b'] * M, 2), 4.0, 1 if u['ampel'] else 0, br])
            st['furt' if u['ampel'] else 'zebra'] += 1
            if u['ampel']:
                # Haltelinie: auf der Seite, auf der der Verkehr zum Knoten hinfährt, 1,5 m vor der Furt
                n = KN[u['kn']]; dx, dy = n['x'] - u['x'], n['y'] - u['y']; l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l
                hx, hy = u['x'] - dx * (2.0 + 1.5) / M, u['y'] - dy * (2.0 + 1.5) / M; rx, ry = -dy, dx; hb = u['b'] / 2
                L.extend([round((hx + rx * .15) * M, 2), round((hy + ry * .15) * M, 2), round((hx + rx * (hb - .1)) * M, 2), round((hy + ry * (hb - .1)) * M, 2), .5, 0, 0, br]); st['haltelinien'] += 1
    for q in stellplatz_linien(B):
        L.extend([round(q[0][0], 2), round(q[0][1], 2), round(q[1][0], 2), round(q[1][1], 2), .12, 0, 0, 0]); st['linien'] += 1
    # Spielfeldlinien: Rand 0,8 m innen, Mittellinie quer zur langen Seite (Bolz- und Basketballplatz), Skaterplatz nur Rand
    for o in sportplaetze(B):
        xs = [q[0] * M for q in o['p']]; ys = [q[1] * M for q in o['p']]; x0, x1, y0, y1 = min(xs) + .8, max(xs) - .8, min(ys) + .8, max(ys) - .8
        seg = [((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))]
        if o['art'] != 'skate': seg.append((((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1)) if x1 - x0 >= y1 - y0 else ((x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)))
        for a, b in seg: L.extend([round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2), .12, 0, 0, 0])
        st['sportplaetze'] = st.get('sportplaetze', 0) + 1
    return dict(l=L, z=Z), st
