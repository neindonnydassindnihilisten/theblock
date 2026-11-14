#!/usr/bin/env python3
# THE BLOCK – Kartenvergleich alt gegen neu (Bauzettel B, Lieferung B0; Auftrag 14.11.2026, 03:03). Erst messen, dann bauen (Regel 14).
# Vergleicht zwei Kartendateien (block.json) und sagt, was geblieben, verschoben, weggefallen oder neu ist:
#   Häuser (nach Lage des Grundrisses, Treffer bis 6 m), Läden (Name und Lage, Treffer bis 15 m), Orte und Sonderbauten (nach Name),
#   Straßennetz (Knoten nach Lage bis 6 m, Kanten nach Name und Länge), Höhe der Häuser (Fußboden, Hang)
# Jeder verlorene Laden wird einzeln genannt (Bauzettel B, Abschnitt 6).
# Aufruf: python3 tools/karte_vergleich.py <alt/block.json> <neu/block.json>    Nur lesen.
import sys, json, math, collections
import numpy as np
from scipy.spatial import cKDTree

def mitte(p): a = np.array(p, float); return a.mean(0)

def main():
    if len(sys.argv) < 3: print('Aufruf: karte_vergleich.py <alt> <neu>'); sys.exit(2)
    A, N = (json.load(open(f)) for f in sys.argv[1:3])
    print('Kartenvergleich\n  alt: %s\n  neu: %s\n' % tuple(sys.argv[1:3]))
    # Häuser: Grundriss-Mitte aus 'haus' (Felder), Zuordnung zu 'gebaeude' über nr
    def haeuser(B):
        G = {g['nr']: g for g in B['gebaeude']}; out = []
        for h in B['haus']:
            g = G.get(h['nr']);
            if g: out.append((mitte(h['p']), g))
        return out
    ha, hn = haeuser(A), haeuser(N)
    ta = cKDTree([m for m, _ in ha]); tn = cKDTree([m for m, _ in hn])
    FM = A.get('massstab', 3); lim = 6 / FM
    d, j = tn.query([m for m, _ in ha]); geblieben = d <= lim
    dz = [abs((hn[j[i]][1].get('z_m') or 0) - (g.get('z_m') or 0)) for i, (_, g) in enumerate(ha) if geblieben[i]]
    d2, _ = ta.query([m for m, _ in hn]); neu = int((d2 > lim).sum())
    print('Häuser: alt %d · neu %d · an gleicher Stelle %d · weggefallen oder verschoben %d · neu %d' % (len(ha), len(hn), int(geblieben.sum()), int((~geblieben).sum()), neu))
    if dz: print('        Fußboden geändert (an gleicher Stelle): über 0,5 m %d · über 1,5 m %d · größte %.1f m' % (sum(x > .5 for x in dz), sum(x > 1.5 for x in dz), max(dz)))
    # Läden
    def laeden(B):
        out = []
        for m, g in haeuser(B):
            l = g.get('laden')
            if l: out.append((m, (l.get('n') or l.get('name') or l.get('art') or '?') if isinstance(l, dict) else str(l), g['nr']))
        return out
    la, ln = laeden(A), laeden(N)
    weg = []
    if ln:
        tl = cKDTree([m for m, _, _ in ln])
        for m, n, nr in la:
            dd, jj = tl.query(m, k=min(5, len(ln)))
            dd, jj = np.atleast_1d(dd), np.atleast_1d(jj)
            if not any(ln[q][1] == n and dd[k] <= 15 / FM for k, q in enumerate(jj)): weg.append((n, nr, m))
    else: weg = [(n, nr, m) for m, n, nr in la]
    print('Läden: alt %d · neu %d · verloren oder über 15 m verschoben %d' % (len(la), len(ln), len(weg)))
    for n, nr, m in weg: print('        – %s (Haus %d, Feld %d,%d)' % (n, nr, m[0], m[1]))
    # Orte, Sonderbauten
    for key, nm in (('orte', 'n'), ('sonderbauten', 'n')):
        a = collections.Counter(o.get(nm) for o in A.get(key, [])); n = collections.Counter(o.get(nm) for o in N.get(key, []))
        fehlt = list((a - n).elements()); dazu = list((n - a).elements())
        print('%s: alt %d · neu %d · fehlen %d%s · neu %d%s' % (key.capitalize(), sum(a.values()), sum(n.values()), len(fehlt), (' (' + ', '.join(map(str, fehlt[:8])) + ')') if fehlt else '', len(dazu), (' (' + ', '.join(map(str, dazu[:8])) + ')') if dazu else ''))
    # Netz
    ka = A['netz']['knoten']; kn = N['netz']['knoten']
    tk = cKDTree([(k['x'], k['y']) for k in kn]); dk, _ = tk.query([(k['x'], k['y']) for k in ka])
    print('Netz: Knoten alt %d · neu %d · an gleicher Stelle %d' % (len(ka), len(kn), int((dk <= lim).sum())))
    la_ = collections.defaultdict(float); ln_ = collections.defaultdict(float)
    for k in A['netz']['kanten']: la_[(k['n'], k['kl'])] += k['laenge']
    for k in N['netz']['kanten']: ln_[(k['n'], k['kl'])] += k['laenge']
    ger = [(n, kl) for (n, kl) in la_ if kl in ('schnell', 'haupt', 'sammel') and n]
    ab = [(n, la_[(n, kl)], ln_.get((n, kl), 0)) for n, kl in ger if abs(la_[(n, kl)] - ln_.get((n, kl), 0)) > 15]
    print('      Kanten alt %d · neu %d · Gesamtlänge alt %.1f km · neu %.1f km' % (len(A['netz']['kanten']), len(N['netz']['kanten']), sum(la_.values()) / 1000, sum(ln_.values()) / 1000))
    print('      Gerüststraßen mit über 15 m anderer Länge: %d%s' % (len(ab), (' (' + ', '.join('%s %.0f→%.0f m' % x for x in ab[:8]) + ')') if ab else ''))

def lage(A, N):
    """Lage statt Länge (Bauzettel „Generator mit Erdbau“, Schritt 1): Straßen, Sonderbauten, Orte – je Stück: wie weit liegt es neben seinem Gegenstück?"""
    FM = A.get('massstab', 3); print('\nLage (Verschiebung in m; Zeilen nur, wenn über 3 m):')
    def punkte(B):
        KN = {k['id']: k for k in B['netz']['knoten']}; P = []
        for k in B['netz']['kanten']:
            a, b = KN[k['a']], KN[k['b']]; n = max(2, int(math.hypot(b['x'] - a['x'], b['y'] - a['y'])))
            for t in np.linspace(0, 1, n): P.append((a['x'] + (b['x'] - a['x']) * t, a['y'] + (b['y'] - a['y']) * t, k['kl'], k['n']))
        return P
    pa, pn = punkte(A), punkte(N); tn = cKDTree([(x, y) for x, y, _, _ in pn])
    d, _ = tn.query([(x, y) for x, y, _, _ in pa]); d = d * FM
    je = collections.defaultdict(float)
    for (x, y, kl, n), dd in zip(pa, d):
        key = (n or '(ohne Namen)', kl); je[key] = max(je[key], dd)
    ger = {k: v for k, v in je.items() if k[1] in ('schnell', 'haupt', 'sammel')}
    print('  Straßen: größte Verschiebung %.1f m · Gerüst-Straßen über 3 m verschoben: %d' % (float(d.max()) if len(d) else 0, sum(1 for v in ger.values() if v > 3)))
    for (n, kl), v in sorted(ger.items(), key=lambda kv: -kv[1]):
        if v > 3: print('    – %s (%s) bis %.0f m' % (n, kl, v))
    def mittel(p): q = np.array(p, float); return q.mean(0)
    for key, liste, poly in (('Sonderbauten', 'sonderbauten', 'bau'), ('Orte', 'orte', 'p')):
        fa = collections.defaultdict(list); fn = collections.defaultdict(list)
        for o in A.get(liste, []):
            if o.get(poly): fa[o.get('n')].append(mittel(o[poly]))
        for o in N.get(liste, []):
            if o.get(poly): fn[o.get('n')].append(mittel(o[poly]))
        ab = []
        for n_, L in fa.items():
            M_ = fn.get(n_, [])
            for m in L:
                dd = min((math.hypot(*(m - q)) for q in M_), default=None)
                if dd is None or dd * FM > 3: ab.append((n_, None if dd is None else dd * FM))
        print('  %s: %d · über 3 m verschoben oder fehlend: %d' % (key, sum(len(v) for v in fa.values()), len(ab)))
        for n_, dd in ab[:12]: print('    – %s: %s' % (n_, 'fehlt' if dd is None else '%.0f m' % dd))


if __name__ == '__main__':
    main()
    if len(sys.argv) >= 3: lage(*(json.load(open(f)) for f in sys.argv[1:3]))
