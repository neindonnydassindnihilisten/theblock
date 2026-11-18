# Planbild des Spurnetzes Karte 3 (Auftrag 2026-11-18-0048): Übersicht und Ausschnitte an typischen Knoten.
"""Aufruf: python3 tools/karte3/plan_spurnetz3.py [art/karte3/spurnetz.json] [bild.png]
Grau Straßenraum, braun Häuser; Spuren blau (Pfeil = Fahrtrichtung), Bögen grün (gerade), orange (rechts), violett (links), rot (wenden);
Knoten: rot Ampel, gelb Vorfahrt, weiß rechts vor links, blau Kreisel; graue Punkte Parkplätze am Bordstein."""
import json, os, sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly
from shapely.geometry import Polygon, MultiPolygon, box
import shapely

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FB = {'gerade': '#3a9a4a', 'rechts': '#e08a1e', 'links': '#8a4fc0', 'wende': '#d02a2a'}
FK = {'ampel': '#d02a2a', 'vorfahrt': '#f2c230', 'rvl': '#ffffff', 'kreisel': '#2a6fd0', 'frei': '#999999'}


def flaeche(ax, G, **kw):
    for g in getattr(G, 'geoms', [G]):
        if g.geom_type == 'Polygon' and not g.is_empty: ax.add_patch(MPoly(list(g.exterior.coords), closed=True, **kw))


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]
    N = json.load(open(a[0] if a else 'art/karte3/spurnetz.json')); aus = a[1] if len(a) > 1 else 'art/karte3/spurnetz-plan.png'
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]))
    H = json.load(open('art/karte3/stadt-haeuser/haeuser.json')) if os.path.exists('art/karte3/stadt-haeuser/haeuser.json') else {'koerper': []}
    KN = N['knoten']
    amp = [k for k in KN if k['regel'] == 'ampel']; krs = [k for k in KN if k['regel'] == 'kreisel']; vf = [k for k in KN if k['regel'] == 'vorfahrt' and k['art'] == 'kreuzung']
    rvl = [k for k in KN if k['regel'] == 'rvl' and k['art'] == 'kreuzung']
    stellen = [('Ampel', amp[len(amp) // 2]), ('Ampel', amp[0]), ('Kreisel', krs[0]), ('Vorfahrt', vf[len(vf) // 3]), ('rechts vor links', rvl[len(rvl) // 2])]
    fig, axs = plt.subplots(2, 3, figsize=(24, 16)); axs = axs.ravel()
    ax = axs[0]; ax.set_aspect('equal'); ax.set_title('Übersicht: Spuren nach Klasse, Knoten nach Regelung (%d Ampeln)' % len(amp), fontsize=10)
    farbe_kl = {'schnell': '#202020', 'haupt': '#c0392b', 'sammel': '#e08a1e', 'wohn': '#7f8c8d', 'gasse': '#bdc3c7'}
    for r in N['richtungen']:
        for s in r['spuren']: x, y = zip(*s['p']); ax.plot(x, y, color=farbe_kl[r['kl']], lw=0.4 if r['kl'] in ('wohn', 'gasse') else 0.9)
    for k in KN:
        if k['regel'] in ('ampel', 'kreisel'): ax.plot(k['x'], k['y'], 'o', color=FK[k['regel']], ms=5, mec='k', mew=.5)
    for i, (n, k) in enumerate(stellen): ax.text(k['x'], k['y'], ' %d' % (i + 1), fontsize=11, weight='bold')
    ax.invert_yaxis(); ax.set_xticks([]); ax.set_yticks([])
    for ax, (n, k) in zip(axs[1:], stellen):
        R = 45; B = box(k['x'] - R, k['y'] - R, k['x'] + R, k['y'] + R); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        flaeche(ax, SR.intersection(B), facecolor='#e2e2e2', edgecolor='none')
        for h in H['koerper']:
            if h['unten'] < 3:
                P = Polygon(h['p'])
                if P.intersects(B): flaeche(ax, P, facecolor='#c9a27a', edgecolor='#6b5540', lw=.4)
        for r in N['richtungen']:
            for s in r['spuren']:
                x, y = zip(*s['p'])
                if min(x) > k['x'] + R or max(x) < k['x'] - R or min(y) > k['y'] + R or max(y) < k['y'] - R: continue
                ax.plot(x, y, color='#2a6fd0', lw=1.2)
                if len(s['p']) >= 2 and s['l'] > 6:
                    p0, p1 = s['p'][-2], s['p'][-1]; ax.annotate('', xy=p1, xytext=p0, arrowprops=dict(arrowstyle='->', color='#2a6fd0', lw=1.2), annotation_clip=True)
        for b in N['boegen']:
            if b['knoten'] == k['id']: x, y = zip(*b['p']); ax.plot(x, y, color=FB[b['art']], lw=1.0, alpha=.85)
        for p in N['parken']:
            if abs(p['x'] - k['x']) < R and abs(p['y'] - k['y']) < R: ax.plot(p['x'], p['y'], 's', color='#555', ms=3)
        for q in KN:
            if abs(q['x'] - k['x']) < R and abs(q['y'] - k['y']) < R: ax.plot(q['x'], q['y'], 'o', color=FK[q['regel']], ms=8, mec='k', mew=.6)
        ax.set_xlim(k['x'] - R, k['x'] + R); ax.set_ylim(k['y'] + R, k['y'] - R)
        ph = N['phasen'].get(str(k['id']))
        ax.set_title('%d %s – Knoten %d, %d Bögen%s (Ausschnitt 90 m)' % (stellen.index((n, k)) + 1, n, k['id'], sum(1 for b in N['boegen'] if b['knoten'] == k['id']),
                                                                      ', Umlauf %.0f s' % ph['umlauf'] if ph else ''), fontsize=10)
    fig.suptitle('Spurnetz Karte 3 – blau Spuren mit Fahrtrichtung, Bögen grün geradeaus / orange rechts / violett links, graue Quadrate Parkplätze am Bordstein, Knoten rot Ampel / gelb Vorfahrt / weiß rechts vor links / blau Kreisel', fontsize=11)
    plt.tight_layout(); plt.savefig(aus, dpi=80); print(aus)
