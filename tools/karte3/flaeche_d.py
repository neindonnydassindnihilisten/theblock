#!/usr/bin/env python3
# THE BLOCK – AUSBAU-D (Spur D „Stadtdesign“, Lauf 6, 30.11.2026, Auftrag 2026-11-30-0710-maerkte-d; Bauzettel docs/plan/bauzettel-maerkte-flaeche-ab.md).
# Schreibt art/karte3/versorgung-flaeche-d.json: Grundfläche (brutto, m²) der Vorderhäuser je Grundstück aus haeuser.json am Stand f9005ac – eingefroren wie
# versorgung-nachfrage.json (WD4), damit laeden.py nicht von seinem eigenen Ergebnis abhängt. Die Häuserformen ändert Spur D nicht (pruef_d_gleich: 0 Befunde).
# Aufruf: python3 tools/karte3/flaeche_d.py   (einmal; Ergebnis wird mit eingecheckt)
import json, os, subprocess, collections
from shapely.geometry import Polygon
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
H = json.loads(subprocess.check_output(['git', 'show', 'f9005ac:art/karte3/stadt-haeuser/haeuser.json']))['koerper']
f = collections.defaultdict(float)
for k in H:
    if k.get('teil') == 'vorder' and k.get('grund') is not None: f[k['grund']] += Polygon(k['p']).area
json.dump(dict(stand='30.11.2026, Lauf 6 (AUSBAU-D), eingefroren', quelle='art/karte3/stadt-haeuser/haeuser.json am Stand f9005ac: Summe der Körper mit teil = vorder je Grundstück (grund), Fläche des Grundrisses in m² (brutto)',
               vorderhaus_m2={str(g): round(a, 1) for g, a in sorted(f.items())}), open('art/karte3/versorgung-flaeche-d.json', 'w'), ensure_ascii=False, indent=0)
print('versorgung-flaeche-d.json:', len(f), 'Grundstücke mit Vorderhaus')
