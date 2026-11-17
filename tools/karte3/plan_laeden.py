# Vorbild: SB10 – Planbild der Läden und Betriebe (laeden.py): ganze Stadt und Nahbilder, Bauzettel Läden „Probe als Planbild der ganzen Stadt plus Nahbilder“.
"""Aufruf: python3 tools/karte3/plan_laeden.py <laeden.json> <bild.png>"""
import json, sys, os, collections
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly
import shapely
from shapely.geometry import Polygon, MultiPolygon, box

GRUPPE = {'kette': ('#d62728', 'Kette'), 'nahrung': ('#ff7f0e', 'Bäcker, Fleischer, Kiosk, Späti, Imbiss'), 'gastro': ('#9467bd', 'Kneipe, Café, Nacht'),
          'laden': ('#1f77b4', 'sonstiger Laden, Dienst'), 'betrieb': ('#8c564b', 'Betrieb, Werkstatt, Lager'), 'eigen': ('#2ca02c', 'eigener Bau'), 'leer': ('#7f7f7f', 'leer')}
NAHR = {'baeckerei', 'fleischer', 'kiosk', 'spaeti', 'imbiss', 'currywurst', 'getraenke'}
GASTRO = {'kneipe', 'hafenkneipe', 'cafe', 'club', 'spielhalle', 'wettbuero', 'sexshop', 'tattoo'}
BETRIEB = {'werkstatt', 'lager', 'spedition', 'schlosserei', 'reifen', 'bootswerft', 'schrottplatz'}

def gruppe(l):
    if l.get('leer'): return 'leer'
    if l['lage'] in ('eigener_bau', 'flaeche', 'flaeche_frei'): return 'eigen'
    if l.get('marke'): return 'kette'
    if l['art'] in NAHR: return 'nahrung'
    if l['art'] in GASTRO: return 'gastro'
    if l['art'] in BETRIEB: return 'betrieb'
    return 'laden'

def flach(G_): return [y for x in shapely.get_parts(G_) for y in (flach(x) if x.geom_type in ('MultiPolygon', 'GeometryCollection') else [x])]
def mp(p): return [q for q in flach(shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))) if q.geom_type == 'Polygon']

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    LD = json.load(open(sys.argv[1])); aus = sys.argv[2]
    D = json.load(open('art/karte3/geo/stand-l2.json')); L = json.load(open('art/karte3/lage.json'))
    SR = mp(D['strassenraum']); BL = [(b, mp(b['p'])) for b in D['bloecke']]
    orte = {o['n']: o['p'] for o in L['orte']}
    stellen = [('ganze Stadt', None), ('Altstadt am Markt', orte['Markt mit Rathaus']), ('Meile', orte['Meile (Kneipen)']), ('Nordvorstadt', (1150, 700)),
               ('Platte und Endstelle', orte['Endstelle und Kaufhalle']), ('Gewerbe am Güterbahnhof', orte['Baumarkt'])]
    fig, axs = plt.subplots(2, 3, figsize=(27, 18)); axs = axs.ravel()
    for ax, (n, c) in zip(axs, stellen):
        ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
        R = None if c is None else (230 if n != 'Platte und Endstelle' else 330)
        B = box(0, 0, 2304, 2304) if c is None else box(c[0] - R, c[1] - R, c[0] + R, c[1] + R)
        for q in SR:
            if q.intersects(B): ax.add_patch(MPoly(list(q.exterior.coords), closed=True, facecolor='#e2e2e2', edgecolor='none'))
        for b, qs in BL:
            for q in qs:
                if q.intersects(B): ax.add_patch(MPoly(list(q.exterior.coords), closed=True, facecolor='#f4f1ea', edgecolor='#bbb', lw=0.3))
        for l in LD['laeden']:
            if l.get('p'): ax.add_patch(MPoly(l['p'], closed=True, facecolor='#2ca02c', alpha=0.5, edgecolor='#2ca02c'))
        for g in GRUPPE:
            xs = [(l['x'], l['y']) for l in LD['laeden'] if gruppe(l) == g]
            if xs: ax.scatter([x for x, _ in xs], [y for _, y in xs], s=(14 if c is None else 60), c=GRUPPE[g][0], label=GRUPPE[g][1], zorder=3, edgecolors='white', linewidths=0.4)
        if c is not None:
            for l in LD['laeden']:
                if B.buffer(-5).contains(shapely.Point(l['x'], l['y'])) and (l.get('name') or l['lage'] != 'haus'):
                    ax.annotate(l.get('name') or l['art'], (l['x'], l['y']), fontsize=7, xytext=(3, 3), textcoords='offset points')
        x0, y0, x1, y1 = B.bounds; ax.set_xlim(x0, x1); ax.set_ylim(y1, y0)
        anz = sum(1 for l in LD['laeden'] if B.contains(shapely.Point(l['x'], l['y'])))
        ax.set_title('%s – %d Läden und Betriebe' % (n, anz), fontsize=11)
        if c is None: ax.legend(loc='lower left', fontsize=9)
    z = collections.Counter(l['viertel'] for l in LD['laeden'])
    fig.suptitle('Läden und Betriebe, Probe (nur Lage): %d insgesamt, %d leer – je Viertel: %s' % (len(LD['laeden']), sum(1 for l in LD['laeden'] if l.get('leer')),
                 ', '.join('%s %d' % (v, n) for v, n in z.most_common())), fontsize=11)
    plt.tight_layout(); plt.savefig(aus, dpi=70); print(aus)
