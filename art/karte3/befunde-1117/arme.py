# Zählt Grundstücke mit schmalem Arm (Teil schmaler als 2r) – Ausgangswert für die Ausbesserung
import sys, json, numpy as np, shapely, collections
sys.path.insert(0, '/home/claude/theblock/tools/karte3'); import geo_boden as GB
D = json.load(open(sys.argv[1])); r = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
z = collections.Counter(); bsp = []; fl = 0
for g in D['grundstuecke']:
    G = GB.vv(g['p']); o = G.buffer(-r, join_style='mitre').buffer(r, join_style='mitre'); a = G.area - o.intersection(G).area
    if a > 20 and a > .10 * G.area:
        z[(g['nutzung'], g['art'])] += 1; fl += a; bsp.append((g['id'], g['block'], g['art'], round(a)))
print('Grundstücke mit Arm schmaler als %.0f m: %d (Fläche der Arme %.0f m²)' % (2 * r, sum(z.values()), fl))
print(sorted(z.items(), key=lambda x: -x[1])[:15]); print(sorted(bsp, key=lambda x: -x[3])[:20])
