# Vorbild: SB7, SB8, SB12 – Planbild einer Häuser-Probe (haeuser.py) von oben, je Probestelle ein Ausschnitt; Vorbildbild der Platte daneben (Regel 18).
"""Aufruf: python3 tools/karte3/plan_haeuser.py <haeuser.json> <bild.png> [--vorbild art/vorbilder/archiv-1111/23-platte-luftbild-grosssiedlung.jpg]
Zeichnet Straßenraum, Grundstücke, Häuser (Farbe nach Teil, Flügel getrennt umrandet), Durchfahrten (rot: für Autos, orange: Durchgang/Altstadt),
Hoftore von Hand (blau), Flächen der Platte (Parkplatz grau, Spielplatz grün, Kiosk violett) und je Stelle Wohnungen und Bewohner."""
import json, sys, os
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly
from shapely.geometry import Polygon, MultiPolygon, Point, box
import shapely

FARBE = {'terrasse': '#9fc3d6', 'zwickel': '#e0cdb4', 'vorder': '#c9a27a', 'og': '#c9a27a', 'eg': '#b08560', 'fluegel': '#a9825c', 'riegel': '#9aa3ad', 'hochhaus': '#6f7f8f', 'platzhalter': '#d9b3b3'}
FL = {'parkplatz': '#8c8c8c', 'spielplatz': '#7fbf6a', 'kiosk': '#9a5fc0'}

def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))

def zeichne(ax, G, **kw):
    for q in getattr(G, 'geoms', [G]):
        if q.geom_type == 'Polygon' and not q.is_empty: ax.add_patch(MPoly(list(q.exterior.coords), closed=True, **kw))

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; H = json.load(open(a[0])); aus = a[1]
    vorbild = a[a.index('--vorbild') + 1] if '--vorbild' in a else 'art/vorbilder/archiv-1111/23-platte-luftbild-grosssiedlung.jpg'
    D = json.load(open('art/karte3/geo/stand-l2.json')); SR = mp(D['strassenraum'])
    ers = {g['block'] for g in H.get('ersatz_grund', [])}
    GR = [g for g in D['grundstuecke'] if g['block'] in H['bloecke'] and g['block'] not in ers] + H.get('ersatz_grund', [])
    st = [s for s in H['stellen'] if s[0] != 'wohnhof2'] + [['vorbild', 0, 0, 0]]
    fig, axs = plt.subplots(2, 4, figsize=(24, 12.5)); axs = axs.ravel()
    for ax, (n, x, y, r) in zip(axs, st):
        ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        if n == 'vorbild':
            if os.path.exists(vorbild): ax.imshow(plt.imread(vorbild)); ax.set_title('Vorbild Platte: ' + os.path.basename(vorbild) + ' (ohne Maßstab)', fontsize=9)
            continue
        R = 75 if n != 'platte' else 140; B = box(x - R, y - R, x + R, y + R)
        zeichne(ax, SR.intersection(B), facecolor='#e6e6e6', edgecolor='none')
        for g in GR:
            P = mp(g['p'])
            if P.intersects(B): zeichne(ax, P, facecolor='#f4f1ea' if g['art'] != 'hof' else '#e3efd8', edgecolor='#888', lw=0.4)
        for f in H.get('flaechen', []):
            q = Polygon(f['p'])
            if q.intersects(B): zeichne(ax, q, facecolor=FL[f['art']], edgecolor='none', alpha=0.8)
        wo = be = 0; gesehen = set()
        for k in H['koerper']:
            q = Polygon(k['p'])
            if not q.intersects(B): continue
            zeichne(ax, q, facecolor=FARBE.get(k['teil'], '#ccc'), edgecolor='#333' if not k.get('fluegel') else '#000', lw=0.5 if not k.get('fluegel') else 1.2, alpha=0.95)
            if k.get('f'):
                c = q.centroid; fr = k['fr']; L_ = 3
                ax.plot([c.x - fr[0] * L_, c.x + fr[0] * L_], [c.y - fr[1] * L_, c.y + fr[1] * L_], color='#5a2d0c', lw=0.8)
            if k['teil'] == 'hochhaus': ax.text(q.centroid.x, q.centroid.y, str(k['stock']), ha='center', va='center', fontsize=8, color='white')
            if k['haus'] not in gesehen and q.centroid.within(B): gesehen.add(k['haus']); wo += k.get('wohnungen', 0); be += k.get('bewohner', 0)
        for d in H.get('durchfahrten', []):
            q = Polygon(d['kasten'])
            if q.intersects(B): zeichne(ax, q, facecolor='#d62728' if d.get('breite', 3) >= 3.4 else '#ff7f0e', edgecolor='none')
        for d in D.get('durchfahrten', []):
            if B.contains(Point(d['p'])): ax.plot(*d['p'], 'o', color='#1f77b4', ms=4)
        ax.set_xlim(x - R, x + R); ax.set_ylim(y + R, y - R)
        ax.set_title('%s – %d Häuser, %d Wohnungen, %d Bewohner (Ausschnitt %d m)' % (n, len(gesehen), wo, be, 2 * R), fontsize=9)
    for ax in axs[len(st):]: ax.axis('off')
    fig.suptitle('Häuser-Probe: Flügel schwarz umrandet, hell = flacher Anbau, hellblau = Dachterrasse, Strich = Firstrichtung; rot Einfahrt 3,5 m, orange Durchgang/Altstadt; blau Punkte von Hand; '
                 'grau Parkplatz, grün Spielplatz, violett Kiosk; Zahlen = Geschosse', fontsize=10)
    plt.tight_layout(); plt.savefig(aus, dpi=90); print(aus)
