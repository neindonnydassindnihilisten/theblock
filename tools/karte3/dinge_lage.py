# THE BLOCK – Lage der Dinge an der Straße neben der Tür statt in der Tür (Paket H1d, Lauf H 10, 09.12.2026, Auftrag 2026-12-09-1348-h1d;
# Bauzettel docs/plan/bauzettel-dinge-frei-mh.md; Befund docs/plan/befund-dinge-tueren.md, Meldung 09.12., 13:39).
# Hilfsmodul für fund_daten.py und geld_orte.py – keine Karten- oder Generatoränderung, nur die Lage der Dinge in den Daten.
# Regel (Vorbild: Mülltonnen und Container stehen in echt neben dem Eingang an der Wand, Geldautomaten in der Fassade neben der Bankentür):
#   Das Ding steht an derselben Wand wie die Tür, mit dem Rücken RUECKEN m vor der Fassade, längs zur Wand gedreht, seitlich so weit,
#   dass es keine Tür (Türbreite + 0,5 m), kein Fenster bis zum Boden, keinen Hauskörper, keine Fahrbahn berührt und auf dem Gehweg 1,2 m frei bleiben;
#   der nächste solche Platz gewinnt (zuerst dieselbe Wand, dann die übrigen Wände desselben Körpers, dann die Wände der Nachbarkörper bis 45 m – z. B. die Hofseite, wenn der Gehweg zu schmal ist).
# Öffnungen und Körper aus art/karte3/h-innen/soll.json (aus der Hauptfassung gezogen – dieselben Achsen, die das Spiel öffnet),
# Fahrbahnen aus art/karte3/karte.json (Mittellinie ± w/2, Gehweg bis w/2 + sw). Die Prüfung test/k3-dinge-frei.cjs rechnet unabhängig davon in JS.
import json, math
REGEL = dict(tuer_rand=0.5, tuer_tief=1.5, fenster_tief=1.0, fenster_bis=0.3, gehweg_frei=1.2, gehweg_frei_gasse=1.0, gasse_sw=2.0, tuer_b=1.2,   # WH54: auf Gehwegen unter 2 m (Gassen, sw 1,5) reichen 1,0 m – sonst hätte die Tonne dort nirgends Platz
            
             rand=0.25,        # Rand zu Tür- und Fensterzone und zu anderen Dingen (A, entschieden nach Vorschlag, kippbar)
             ruecken=0.1,      # Rücken des Dings vor der Fassade (A)
             abstand=1.6,      # Mitte zu Mitte zwischen Dingen verschiedener Häuser: mehr als die Griffweite 1,5 m (fund.js wuehl_m), sonst greift man das Ding des Nachbarn
             schritt=0.25, weit=12.0, nachbar=45.0, fremd=15.0)   # fremd: Wände fremder Häuser ohne Laden höchstens 15 m von der Tür (fester Radius, Befund 6)   # nachbar: Hofseite und Nachbarwände bis 45 m, wenn an der eigenen Wand kein Platz ist (schmaler Gehweg)
KEIN_BODEN = ('og', 'oberlicht')
MASS = dict(tonne=(0.35, 0.35), sperrmuell=(0.35, 0.35), container=(0.9, 0.6), automat=(0.5, 0.5))   # L entlang der Wand, B quer – wie gezeichnet (ausbau_a_probe.js A8a)
Z = 10.0

def _flaeche(P): return sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))) / 2
def _dseg(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy or 1e-9
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
def _wand(P, i):
    a, b = P[i], P[(i + 1) % len(P)]; L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1e-9; u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
    s = 1 if _flaeche(P) > 0 else -1; return dict(a=a, b=b, u=u, n=(u[1] * s, -u[0] * s), L=L)
def rechteck(x, y, L, B, r):
    fx, fy, rx, ry = math.sin(r), -math.cos(r), math.cos(r), math.sin(r); l, b = L / 2, B / 2
    return [(x - fx * l - rx * b, y - fy * l - ry * b), (x + fx * l - rx * b, y + fy * l - ry * b), (x + fx * l + rx * b, y + fy * l + ry * b), (x - fx * l + rx * b, y - fy * l + ry * b)]
def _schnitt(A, B, eps=0.0):
    for P in (A, B):
        for i in range(len(P)):
            p, q = P[i], P[(i + 1) % len(P)]; ax, ay = -(q[1] - p[1]), q[0] - p[0]; n = math.hypot(ax, ay) or 1; ax /= n; ay /= n
            pa = [v[0] * ax + v[1] * ay for v in A]; pb = [v[0] * ax + v[1] * ay for v in B]
            if max(pa) <= min(pb) + eps or max(pb) <= min(pa) + eps: return False
    return True
def _innen(p, P):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        j = i
    return c
def _kreuz(a, b, c, d):
    o = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return o(c, d, a) * o(c, d, b) < 0 and o(a, b, c) * o(a, b, d) < 0
def _im_koerper(F, P):
    if any(_innen(p, P) for p in F) or any(_innen(p, F) for p in P): return True
    return any(_kreuz(F[i], F[(i + 1) % 4], P[j], P[(j + 1) % len(P)]) for i in range(4) for j in range(len(P)))
def _vergroessere(F, e):
    cx = sum(p[0] for p in F) / 4; cy = sum(p[1] for p in F) / 4
    return [(p[0] + (p[0] - cx) / (math.hypot(p[0] - cx, p[1] - cy) or 1) * e * 1.42, p[1] + (p[1] - cy) / (math.hypot(p[0] - cx, p[1] - cy) or 1) * e * 1.42) for p in F]

class Lage:
    def __init__(self, soll='art/karte3/h-innen/soll.json', karte='art/karte3/karte.json'):
        S = json.load(open(soll)); K = json.load(open(karte)); R = REGEL
        self.K, self.Z, self.STR, self.belegt = {}, {}, {}, {}
        self.koerper = []
        # Körper mit Kollision aus haeuser.json (zweiter Prüfer H1d, Befund 1: soll.json hat nur die 4 103 Raster-Körper, 983 weitere fehlten – Schuppen, Buden, Mauern, Geländer);
        # ohne Obergeschoss-Körper (og) und Stationsdächer (oberlicht), die nicht auf dem Boden stehen
        for k_ in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
            P = [tuple(p) for p in k_.get('p') or []]
            if len(P) < 3 or not k_.get('k') or k_.get('teil') in KEIN_BODEN: continue
            k = dict(P=P, haus=k_.get('haus'), laeden=set(k_.get('laeden') or ([k_['laden']] if k_.get('laden') else []))); self.koerper.append(k); self._leg(self.K, P, k)
        for H in S['haeuser']:
            P = [tuple(p) for p in H.get('p') or []]
            if len(P) < 3: continue
            for w in H['waende']:
                W = _wand(P, w['i'])
                for a in w['achsen']:
                    if a['r'] in 'TLHW': self._zone(a['c'], W, a['b'], R['tuer_rand'], R['tuer_tief'], 'tuer')
                    elif a['r'] in 'FSBE' and (a.get('so') or 0) < R['fenster_bis']: self._zone(a['c'], W, a['b'], 0, R['fenster_tief'], 'fenster')
            if H.get('tuer'): self._zone(H['tuer'], _wand(P, self.naechste_wand(P, H['tuer'])[0]), R['tuer_b'], R['tuer_rand'], R['tuer_tief'], 'tuer')
        for t in S['tueren']:
            b = self.wand_an((t[0], t[1]), 1.0)
            if b: self._zone((t[0], t[1]), _wand(b[0]['P'], b[1]), R['tuer_b'], R['tuer_rand'], R['tuer_tief'], 'tuer')
        self.ladentuer = {t[2]: (t[0], t[1]) for t in S['tueren']}
        # auch jeder Türpunkt aus haeuser.json (Gehwegnetz, Fundsachen, Geld lesen ihn), selbst wo das Soll dort keine Achse hat (z. B. Hofhäuser 9001xx)
        for k_ in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
            t = k_.get('tuer')
            if t:
                b = self.wand_an((t[0], t[1]), 1.0)
                if b: self._zone((t[0], t[1]), _wand(b[0]['P'], b[1]), R['tuer_b'], R['tuer_rand'], R['tuer_tief'], 'tuer')
        for s in K['strassen']:
            if s['kl'] in ('weg', 'fuss'): continue
            w, sw = float(s['w']) / 2, float(s['sw'])
            for i in range(len(s['p']) - 1):
                a, b = s['p'][i], s['p'][i + 1]; e = w + sw
                self._leg(self.STR, [(min(a[0], b[0]) - e, min(a[1], b[1]) - e), (max(a[0], b[0]) + e, max(a[1], b[1]) + e)], dict(a=a, b=b, w=w, sw=sw))
    def _leg(self, M, P, o):
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        for i in range(int(math.floor(min(xs) / Z)), int(math.floor(max(xs) / Z)) + 1):
            for j in range(int(math.floor(min(ys) / Z)), int(math.floor(max(ys) / Z)) + 1): M.setdefault((i, j), []).append(o)
    def _nahe(self, M, x, y, r):
        s, out = set(), []
        for i in range(int(math.floor((x - r) / Z)), int(math.floor((x + r) / Z)) + 1):
            for j in range(int(math.floor((y - r) / Z)), int(math.floor((y + r) / Z)) + 1):
                for o in M.get((i, j), ()):
                    if id(o) not in s: s.add(id(o)); out.append(o)
        return out
    def _zone(self, c, W, breite, rand, tief, art):
        l = breite / 2 + rand; u, n = W['u'], W['n']
        P = [(c[0] - u[0] * l, c[1] - u[1] * l), (c[0] + u[0] * l, c[1] + u[1] * l), (c[0] + u[0] * l + n[0] * tief, c[1] + u[1] * l + n[1] * tief), (c[0] - u[0] * l + n[0] * tief, c[1] - u[1] * l + n[1] * tief)]
        self._leg(self.Z, P, dict(P=P, art=art))
    def naechste_wand(self, P, q):
        return min(((i, _dseg(q, P[i], P[(i + 1) % len(P)])) for i in range(len(P))), key=lambda v: v[1])
    def wand_an(self, q, rmax):
        best = None
        for k in self._nahe(self.K, q[0], q[1], rmax + 1):
            i, d = self.naechste_wand(k['P'], q)
            if d <= rmax and (best is None or d < best[2]): best = (k, i, d)
        return best
    def vor_frei(self, v):
        """D9: Standpunkt der Figur vor dem Ding nicht in einem Körper und nicht auf der Fahrbahn."""
        for k in self._nahe(self.K, v[0], v[1], 1):
            if _innen(v, k['P']): return False
        for s in self._nahe(self.STR, v[0], v[1], 1):
            if _dseg(v, s['a'], s['b']) < s['w'] + 0.05: return False
        return True
    def frei(self, F, gruppe=None):
        """Gibt die erste verletzte Regel zurück (D1–D5, 'belegt') oder None."""
        R = REGEL; cx = sum(p[0] for p in F) / 4; cy = sum(p[1] for p in F) / 4; G = _vergroessere(F, R['rand'])
        for z in self._nahe(self.Z, cx, cy, 3):
            if _schnitt(G, z['P']): return 'D1' if z['art'] == 'tuer' else 'D2'
        for k in self._nahe(self.K, cx, cy, 3):
            if _im_koerper(F, k['P']): return 'D3'
        for s in self._nahe(self.STR, cx, cy, 1):
            ds = [_dseg(p, s['a'], s['b']) for p in F]; dmin = min(ds + [_dseg((cx, cy), s['a'], s['b'])])
            if dmin < s['w'] + 0.05: return 'D4'
            if dmin < s['w'] + s['sw'] and max(dmin - s['w'], s['w'] + s['sw'] - max(ds)) < (R['gehweg_frei'] if s['sw'] >= R['gasse_sw'] else R['gehweg_frei_gasse']) + 0.05: return 'D5'
        for o in self._nahe(self.belegt, cx, cy, 2):
            if _schnitt(G, o['F']): return 'belegt'
            if gruppe is None or o['gruppe'] != gruppe:
                if math.hypot(o['c'][0] - cx, o['c'][1] - cy) < R['abstand']: return 'belegt'
        return None
    def belege(self, F, wer, gruppe=None): self._leg(self.belegt, F, dict(F=F, wer=wer, gruppe=gruppe or wer, c=(sum(p[0] for p in F) / 4, sum(p[1] for p in F) / 4)))
    def stelle(self, tuer, art, wer, gruppe=None, hoechstens=None, eigen=None, fremd=None):
        """Platz für ein Ding neben der Tür: dict(x, y, r, vor, F, d, wo) oder None. eigen(k) → Körper gehört zum eigenen Haus/Laden.
        Reihenfolge (nach dem zweiten Prüfer H1d, Befunde 6–9): dieselbe Wand der Tür (≤ weit entlang), dann übrige Wände der eigenen Körper (≤ nachbar Luftlinie),
        zuletzt fremde Körper OHNE Laden bis fremd m – nie an einem fremden Laden. vor = Standpunkt der Figur, muss frei sein (D9)."""
        R = REGEL; L, B = MASS[art]; q = (tuer[0], tuer[1]); eigen = eigen or (lambda k: False); FR = fremd or R['fremd']
        mein = [k for k in self._nahe(self.K, q[0], q[1], 60) if eigen(k)]
        st = None
        for k in mein:
            i, d = self.naechste_wand(k['P'], q)
            if d <= 60 and (st is None or d < st[2]): st = (k, i, d)
        if st is None: st = self.wand_an(q, 3.0) or self.wand_an(q, 60.0)
        if not st: return None
        k0 = st[0]
        def wand_kandidaten(k, i, s0, wo, out):
            W = _wand(k['P'], i); r = math.atan2(W['u'][0], -W['u'][1]); s = L / 2 + 0.05
            while s <= W['L'] - L / 2 - 0.05:
                x = W['a'][0] + W['u'][0] * s + W['n'][0] * (R['ruecken'] + B / 2); y = W['a'][1] + W['u'][1] * s + W['n'][1] * (R['ruecken'] + B / 2)
                out.append((abs(s - s0) if s0 is not None else math.hypot(x - q[0], y - q[1]), x, y, r, W, wo)); s += R['schritt']
        W0 = _wand(k0['P'], st[1]); s0 = (q[0] - W0['a'][0]) * W0['u'][0] + (q[1] - W0['a'][1]) * W0['u'][1]
        a = []; wand_kandidaten(k0, st[1], s0, 'tuerwand', a); a = sorted((c for c in a if c[0] <= R['weit']), key=lambda c: c[0])
        b = []; 
        for k in (mein or [k0]):
            for i in range(len(k['P'])):
                if not (k is k0 and i == st[1]): wand_kandidaten(k, i, None, 'eigen', b)
        b = sorted((c for c in b if c[0] <= R['nachbar']), key=lambda c: c[0])
        c_ = []
        for k in self._nahe(self.K, q[0], q[1], FR):
            if k in mein or k is k0 or k['laeden']: continue
            for i in range(len(k['P'])): wand_kandidaten(k, i, None, 'fremd', c_)
        c_ = sorted((c for c in c_ if c[0] <= FR), key=lambda c: c[0])
        for c in a + b + c_:
            if hoechstens is not None and math.hypot(c[1] - q[0], c[2] - q[1]) > hoechstens: continue
            F = rechteck(c[1], c[2], L, B, c[3])
            if self.frei(F, gruppe) is None:
                W = c[4]; v = (c[1] + W['n'][0] * (B / 2 + 0.6), c[2] + W['n'][1] * (B / 2 + 0.6))
                if not self.vor_frei(v): continue
                return dict(x=round(c[1], 2), y=round(c[2], 2), r=round(c[3], 4), vor=[round(v[0], 2), round(v[1], 2)], F=F, d=c[0], wo=c[5])
        return None
