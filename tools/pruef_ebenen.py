#!/usr/bin/env python3
# THE BLOCK – Ebenen-Prüfung (Bauzettel B, Lieferung B0; Auftrag 14.11.2026, 03:03 „Yes“). Erst messen, dann bauen (Regel 14).
# Misst, wie weit die Karte die Ebenen aus Bauzettel B (Abschnitt 3.1) schon trägt, und prüft die Annahmen A1, A2, A4, A5:
#   1  Wegknoten der Straßen: auf einer Ebene (±0,5 m), im Hang (über 20,5 m bis unter 33,5 m: Hang bleibt Hang) oder dazwischen
#   2  Höhensprünge im Raster (Nachbarfelder über 0,6 m) – heute alle ohne Bauwerk-Art; in B1 muss jeder eine Art haben
#   3  A1 Tiefe der Ebenen: Breite jeder Ebenen-Fläche quer zu den Stufenlinien (aus dem geglätteten Gelände)
#   4  A2 Gerüst: wo kreuzt jede Gerüststraße eine Stufenlinie, wie weit liegen die Kreuzungen auseinander und von Knoten entfernt,
#      reicht der Platz für eine Rampe ihrer Klasse
#   5  A4 Häuser mit mehr als 3 m Hang (Liste)
#   6  A5 Kaikante über der Wasserfläche (aus der gebauten Welt: Spiegel gegen Boden daneben), wenn eine Spieldatei angegeben ist
#   7  Bild: Plan der Ebenen und Stufenlinien mit Straßen (art/karte2/plan-ebenen.png)
# Aufruf: python3 tools/pruef_ebenen.py [block.json] [spieldatei]   Nur messen, nichts ändern.
import sys, os, json, math, collections
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, 'tools'))

EBENEN = [2.0, 5.0, 8.0, 11.0, 14.0, 17.0, 20.0]      # Bauzettel B 3.1 (Vorschlag, entschieden 03:03)
HANG = (20.5, 33.5)                                   # dazwischen bleibt Hang (Steilstücke, Treppen)
PLATTE = 34.0
STEIG = dict(schnell=6, haupt=8, sammel=12, wohn=15, gasse=15, steil=22)   # Straßenbau Abschnitt 2, Prozent
STUFE = 3.0; AUSRUNDUNG = 10.0; KNOTEN_ABSTAND = 15.0   # Rampe = Stufe / Steigung + Ausrundung; Abstand Stufenlinie – Kreuzung (3.1)

def ebene_von(z):
    z = np.asarray(z, float); e = np.array(EBENEN)
    d = np.abs(z[..., None] - e).min(-1); auf = d <= .5
    hang = (z > HANG[0]) & (z < HANG[1]); platte = z >= HANG[1]
    return auf, hang, platte

def main():
    bj = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2/block.json'
    welt = sys.argv[2] if len(sys.argv) > 2 else ('dist/der-block-welt.html' if os.path.exists('dist/der-block-welt.html') else None)
    B = json.load(open(bj)); W, H = B['w'], B['h']; FM = B.get('massstab', 3)
    T = np.zeros(W * H, np.uint8); i = 0
    for k in range(0, len(B['t']), 2): T[i:i + B['t'][k + 1]] = B['t'][k]; i += B['t'][k + 1]
    T = T.reshape(H, W); nass = T == 4
    G = B['gelaende']; r = G['raster']; Z = np.array(G['z'], np.float32).reshape(G['h'], G['w']) / (10 if G.get('einheit') == 'dm' else 1)
    Zf = ndi.zoom(Z, r, order=1)[:H, :W]                                   # je Feld
    print('Ebenen-Prüfung – %s' % bj)
    print('Ebenen (Bauzettel B 3.1): %s m · Hang %.1f–%.1f m bleibt · Platte ab %.0f m\n' % (', '.join('%g' % e for e in EBENEN), HANG[0], HANG[1], PLATTE))

    # 1 Wegknoten
    K = B['netz']['kanten']; zs = np.array([z for k in K if k.get('z') for z in k['z']])
    auf, hang, platte = ebene_von(zs); zw = ~(auf | hang | platte)
    print('1  Wegknoten der Straßen: %d · auf einer Ebene (±0,5 m) %.0f %% · im Hang %.0f %% · Platte %.0f %% · dazwischen %.0f %%' % (
        len(zs), 100 * auf.mean(), 100 * hang.mean(), 100 * platte.mean(), 100 * zw.mean()))
    print('   Ziel nach B1: auf einer Ebene, im Hang oder auf einer Rampe über 95 %; „dazwischen“ nur auf Rampen\n')

    # 2 Höhensprünge im Raster
    trocken = ~nass
    dx = np.abs(np.diff(Zf, axis=1)); dz = np.abs(np.diff(Zf, axis=0))
    mx = trocken[:, 1:] & trocken[:, :-1]; mz = trocken[1:, :] & trocken[:-1, :]
    n06 = int(((dx > .6) & mx).sum() + ((dz > .6) & mz).sum())
    print('2  Höhensprünge zwischen Nachbarfeldern über 0,6 m (trocken): %d · alle heute ohne Bauwerk-Art (Ziel B1: jeder mit Art)\n' % n06)

    if B.get('ebenen'):                                                   # seit B1: Ebenen der Höfe stehen in der Karte
        z_ = B['ebenen']['zahlen']
        print('2b Ebenen der Höfe (Karte, Feld „ebenen“): %d von %d Höfen (ab %d m²) · %.0f %% der Hoffläche auf einer Ebene · %d Terrassen · %d m Stufenkante zwischen Ebenen · Ebenen %s m' % (
            z_['hoefe_mit_ebene'], z_['hoefe'], B['ebenen']['min_hof_m2'], 100 * z_['anteil_hofflaeche'], z_['terrassen'], z_['stufenkanten_m'], ', '.join('%g' % e for e in z_['ebenen'])))
        print('   Ziel B1: über 85 % der Hoffläche (Talhänge und Kai bleiben, wie sie sind)\n')
    # 3 A1 Tiefe der Ebenen
    Zg = ndi.gaussian_filter(Zf, 8)
    idx = np.full(Zg.shape, -1, np.int16)
    for n, e in enumerate(EBENEN):
        lo = e - 1.5; hi = e + 1.5
        idx[(Zg >= lo) & (Zg < hi) & (Zg < HANG[0])] = n
    idx[nass] = -1
    tiefen = []
    for n in range(len(EBENEN)):
        M = idx == n
        if not M.any(): continue
        lab, nl = ndi.label(M)
        dt = ndi.distance_transform_edt(M) * FM
        for l in range(1, nl + 1):
            sel = lab == l; fl = sel.sum() * FM * FM
            if fl < 5000: continue                                          # Restflächen unter 0,5 ha
            tiefen.append((EBENEN[n], fl / 1e4, 2 * float(dt[sel].max())))
    t = np.array([x[2] for x in tiefen]) if tiefen else np.zeros(0)
    print('3  A1 Tiefe der Ebenen (Flächen ab 0,5 ha, größte Breite quer): %d Flächen' % len(tiefen))
    for e in EBENEN:
        sel = [x for x in tiefen if x[0] == e]
        if sel: print('   %4.0f m: %2d Flächen, zusammen %5.1f ha, Tiefe %s m' % (e, len(sel), sum(x[1] for x in sel), ', '.join('%.0f' % x[2] for x in sorted(sel, key=lambda q: -q[1])[:6])))
    if len(t): print('   Tiefe unter 60 m: %d von %d Flächen (dort zerfallen Blöcke, A1)\n' % (int((t < 60).sum()), len(t)))

    # 4 A2 Gerüst: Stufenlinien-Kreuzungen je Gerüststraße
    mitte = [e + 1.5 for e in EBENEN[:-1]]
    KN = {k['id']: k for k in B['netz']['knoten']}
    lauf = collections.defaultdict(list)
    for k in K:
        if k['kl'] not in ('schnell', 'haupt', 'sammel') or not k.get('z'): continue
        lauf[k['n'] or '?'].append(k)
    print('4  A2 Gerüst: Stufenlinien je Straße (Rampe braucht %.0f m Stufe / Steigung + %.0f m, Abstand zur Kreuzung %.0f m)' % (STUFE, AUSRUNDUNG, KNOTEN_ABSTAND))
    eng = 0; ges = 0
    for n, ks in sorted(lauf.items()):
        kr = []; zu_nah = 0
        for k in ks:
            z = np.array(k['z']); L = k['laenge']; s = np.linspace(0, L, len(z))
            for m in mitte:
                for j in range(len(z) - 1):
                    if (z[j] - m) * (z[j + 1] - m) < 0:
                        p = s[j] + (m - z[j]) / (z[j + 1] - z[j]) * (s[j + 1] - s[j])
                        kr.append((k['id'], p, m)); ges += 1
                        need = STUFE / (STEIG[k['kl']] / 100) / 2 + AUSRUNDUNG / 2 + KNOTEN_ABSTAND
                        if p < need or L - p < need: zu_nah += 1
        eng += zu_nah
        if kr: print('   %-16s %-7s %2d Stufen gekreuzt · davon zu nah an einer Kreuzung: %d' % (n, ks[0]['kl'], len(kr), zu_nah))
    print('   zusammen %d Kreuzungen von Gerüst und Stufenlinie, %d zu nah an einem Knoten (heutige Lage der Linien, A2)' % (ges, eng))
    platz = collections.Counter(); alle = collections.Counter()
    for k in K:
        if k['kl'] not in ('schnell', 'haupt', 'sammel'): continue
        need = 2 * (STUFE / (STEIG[k['kl']] / 100) / 2 + AUSRUNDUNG / 2 + KNOTEN_ABSTAND)
        alle[k['kl']] += 1; platz[k['kl']] += k['laenge'] >= need
    print('   Gerüst-Abschnitte (Knoten zu Knoten), lang genug für eine Rampe: ' + ' · '.join('%s %d von %d' % (kl, platz[kl], alle[kl]) for kl in alle))
    print('   Lesart: Der Generator legt die Stufenlinien so, dass sie Gerüststraßen nur in diesen Abschnitten kreuzen.\n')

    # 5 A4 Häuser über 3 m Hang
    hh = [g for g in B['gebaeude'] if (g.get('hang_m') or 0) > 3]
    print('5  A4 Häuser mit mehr als 3 m Hang: %d' % len(hh))
    c = collections.Counter(g['art'] for g in hh); print('   nach Art: ' + ', '.join('%s %d' % kv for kv in c.most_common()))
    for g in sorted(hh, key=lambda g: -g['hang_m'])[:13]: print('   Nr. %4d %-10s %-14s %5.2f m' % (g['nr'], g['art'], g['viertel'], g['hang_m']))
    print()

    # 6 A5 Kaikante über der Wasserfläche
    if welt:
        import welt_lesen as WL
        D = WL.laden(welt); Wl = WL.Welt(D); hs = []
        sp = np.full((Wl.H, Wl.W), np.nan)
        R = D.get('spiegel', [])
        for q in range(0, len(R), 4): dm, j, i0, i1 = R[q:q + 4]; sp[j, i0:i1 + 1] = dm / 10            # flach: [Spiegel dm, Zeile, erstes, letztes Feld] je Lauf
        print('6  A5 Kaikante über der Wasserfläche (Boden des Nachbarfelds minus Spiegel; Brückenfelder nicht gezählt):')
        for typen, nm in (((1, 2, 8, 20), 'befestigt'), ((3, 14), 'Wiese, Sand')):
            fest = np.isin(Wl.T, typen); rows = []
            for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                j, i = np.nonzero(~np.isnan(sp)); jj, ii = j + dj, i + di
                ok = (jj >= 0) & (ii >= 0) & (jj < Wl.H) & (ii < Wl.W); j, i, jj, ii = j[ok], i[ok], jj[ok], ii[ok]
                m = fest[jj, ii]; j, i, jj, ii = j[m], i[m], jj[m], ii[m]
                b, _, _, _ = Wl.boden((ii + .5) * Wl.FM, (jj + .5) * Wl.FM); rows += list(zip(b - sp[j, i], jj))
            r = np.array(rows)
            for sn, sel in (('Süden (Strom, Hafen)', r[:, 1] >= 560), ('Norden (Kanal, Wallgraben)', r[:, 1] < 560)):
                h = r[sel, 0]
                if len(h): print('   %-11s %-27s %4d Feldkanten · Median %.2f m · Hälfte zwischen %.1f und %.1f m · über 3 m %d %%' % (nm, sn, len(h), float(np.median(h)), *np.percentile(h, [25, 75]), round(100 * float(np.mean(h > 3)))))
        print()

    # 7 Bild
    S = 2; img = Image.new('RGB', (W * S, H * S), (240, 236, 226)); px = np.zeros((H, W, 3), np.uint8)
    farben = [(214, 196, 160), (222, 206, 168), (228, 214, 176), (234, 222, 186), (238, 230, 196), (242, 236, 206), (246, 242, 218)]
    px[:] = (200, 200, 200)
    for n in range(len(EBENEN)): px[idx == n] = farben[n]
    px[(Zg >= HANG[0]) & (Zg < HANG[1])] = (205, 190, 205); px[Zg >= HANG[1]] = (215, 205, 225); px[nass] = (150, 180, 205)
    img = Image.fromarray(px).resize((W * S, H * S), Image.NEAREST); d = ImageDraw.Draw(img)
    for m in mitte:                                                       # Stufenlinien
        M = (Zg >= m) & ~nass; rand = M ^ ndi.binary_erosion(M)
        yy, xx = np.nonzero(rand)
        for y, x in zip(yy, xx): d.rectangle([x * S, y * S, x * S + 1, y * S + 1], fill=(170, 40, 30))
    for k in K:
        a, b = KN[k['a']], KN[k['b']]
        wdt = {'schnell': 4, 'haupt': 3, 'sammel': 2}.get(k['kl'], 1)
        d.line([(a['x'] * S, a['y'] * S), (b['x'] * S, b['y'] * S)], fill=(60, 60, 60), width=wdt)
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
    except Exception: f = None
    d.rectangle([10, 10, 640, 150], fill=(255, 255, 255)); d.text((20, 18), 'Plan der Ebenen (Bauzettel B, B0) – Vorschlag', fill=(0, 0, 0), font=f)
    d.text((20, 50), 'Flächen: Ebene 2 / 5 / 8 / 11 / 14 / 17 / 20 m (hell = höher)', fill=(0, 0, 0), font=f)
    d.text((20, 80), 'rot: Stufenlinie (3 m) · lila: Hang · blau: Wasser', fill=(0, 0, 0), font=f)
    d.text((20, 110), 'Straßen grau (dick = Gerüst) · aus heutigem Gelände, geglättet', fill=(0, 0, 0), font=f)
    out = 'art/karte2/plan-ebenen.png'; img.save(out); print('7  Bild: %s' % out)

if __name__ == '__main__': main()
