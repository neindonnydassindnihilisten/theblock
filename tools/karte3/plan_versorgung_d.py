#!/usr/bin/env python3
# THE BLOCK – Planbild der Versorgung (AUSBAU-D, Spur D): Häuser (grau, Größe nach Bewohnern), Viertel, Stellen je Art; vorher (Stand f9005ac) und nachher.
# Aufruf: python3 tools/karte3/plan_versorgung_d.py <arten,kommagetrennt> <aus.png> [projektordner]
import json, os, sys, subprocess
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
arten = sys.argv[1].split(','); aus = sys.argv[2]; ROOT = sys.argv[3] if len(sys.argv) > 3 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def lies(p, alt=False):
    if alt: return json.loads(subprocess.run(['git', 'show', 'f9005ac:' + p], capture_output=True, cwd=ROOT).stdout)
    return json.load(open(os.path.join(ROOT, p)))
L = lies('art/karte3/lage.json'); FARBE = {'bank': '#c0392b', 'post': '#f1c40f', 'supermarkt': '#27ae60', 'discounter': '#27ae60', 'kaufhalle': '#27ae60', 'apotheke': '#8e44ad',
    'klamotten': '#2980b9', 'schuhe': '#16a085', 'drogerie': '#d35400', 'getraenke': '#7f8c8d', 'getraenkemarkt': '#7f8c8d', 'telefon': '#000000', 'wache': '#1f3a93'}
fig, ax = plt.subplots(1, 2, figsize=(20, 10.5))
for k, alt in enumerate((True, False)):
    a = ax[k]; W = lies('art/karte3/wirtschaft.json', alt)
    for v in L['viertel']:
        if v.get('p') and len(v['p']) > 2: xs, ys = zip(*(v['p'] + [v['p'][0]])); a.plot(xs, ys, color='#bbbbbb', lw=0.6)
    a.scatter([h['x'] for h in W['haeuser']], [h['y'] for h in W['haeuser']], s=[max(1, h['bw'] / 8) for h in W['haeuser']], c='#d0d0d0', lw=0)
    n = {}
    for l in W['laeden']:
        if l['art'] in arten: a.scatter([l['x']], [l['y']], s=40, c=FARBE.get(l['art'], 'k'), edgecolors='k', lw=0.4, zorder=3); n[l['art']] = n.get(l['art'], 0) + 1
    if 'telefon' in arten or 'wache' in arten:
        P = lies('art/karte3/polizei-daten.json', alt)
        if 'telefon' in arten: a.scatter([t[1] for t in P['telefone']], [t[2] for t in P['telefone']], s=8, c='k', marker='s', zorder=3); n['telefon'] = len(P['telefone'])
        if 'wache' in arten: a.scatter([w['x'] for w in P['wachen']], [w['y'] for w in P['wachen']], s=160, c=FARBE['wache'], marker='*', zorder=4); n['wache'] = len(P['wachen'])
    a.set_title(('vorher (f9005ac)' if alt else 'nachher (Spur D)') + ': ' + ', '.join('%s %d' % x for x in sorted(n.items())), fontsize=11)
    a.set_aspect('equal'); a.invert_yaxis(); a.set_xticks([]); a.set_yticks([])
plt.tight_layout(); plt.savefig(aus, dpi=80); print(aus)
