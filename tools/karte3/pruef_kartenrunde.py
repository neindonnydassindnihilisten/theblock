# THE BLOCK – Prüfung der Kartenrunde Stufe 1 (Auftrag 2026-12-10-2136-kartenrunde-s1; vor dem Bau geschrieben, Regel „erst messen“).
# Bauzettel: Doc „THE BLOCK – Bauzettel Karte (Stufe 1, Kartenrunde)“, Kopie docs/plan/bauzettel-kartenrunde-s1.md, Abschnitt „Erst messen“.
"""Aufruf: python3 tools/karte3/pruef_kartenrunde.py [<kartenrunde-s1.json>] [<haeuser-neu.json>]
Ohne Datenschicht (Ausgangswert) zählt das Werkzeug nur den heutigen Stand. Rückgabewert 1 bei Befund."""
import json, os, sys, math, collections
import numpy as np
from shapely.geometry import Polygon, Point, MultiPolygon
from shapely.prepared import prep

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
SOLL = dict(bauten=15, taxistaende=5, telefonzellen=(220, 240), baustellen=10, linien=6, halte=37, laeden_bhf=50, arbeitsplaetze=24000)

a = sys.argv[1:]
KR = json.load(open(a[0])) if a and os.path.exists(a[0]) else None
H0 = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))
H1 = json.load(open(a[1])) if len(a) > 1 else None
D = json.load(open('art/karte3/geo/stand-l2.json')); L = json.load(open('art/karte3/lage.json'))
SR = MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]).buffer(0); SRp = prep(SR.buffer(-0.5))
WA = MultiPolygon([Polygon(w['p']) for w in L['wasser']]).buffer(0); WAp = prep(WA)
GR = {g['id']: MultiPolygon([Polygon(r[0], r[1:]) for r in g['p']]).buffer(0) for g in D['grundstuecke'] + H0.get('ersatz_grund', [])}   # mit den Ersatz-Grundstücken der Wohnhöfe (Bahnhofsviertel)
befunde = []; zeilen = []
def befund(t): befunde.append(t)
def zeile(t): zeilen.append(t); print(t)

def zaehle(H, titel):
    K = H['koerper']; ap = sum(k.get('arbeitsplaetze') or 0 for k in K); bw = sum(k.get('bewohner') or 0 for k in K)
    ld = {l for k in K if k.get('viertel') == 'Bahnhofsviertel' for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))}
    ldv = {l for k in K if k.get('viertel') == 'Bahnhofsviertel' and not k.get('laden_leer') for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))}
    fw = [k for k in K if k.get('teil') == 'vorder' and k.get('viertel') == 'Altstadt']
    zeile(f'{titel}: Körper {len(K)}, Häuser {len({k["haus"] for k in K})}, Bewohner {bw}, Arbeitsplätze {ap}, Läden Bahnhofsviertel {len(ld)} (belegt {len(ldv)}), '
          f'Fachwerk Altstadt {sum(1 for k in fw if k.get("fachwerk"))}/{len(fw)}, Zustand gesetzt {sum(1 for k in K if k.get("zustand"))}')
    return dict(ap=ap, bw=bw, ld=len(ld), K=K)

z0 = zaehle(H0, 'Ausgangswert (haeuser.json)')
if not KR or not H1:
    zeile('Keine Datenschicht angegeben: nur Ausgangswert. Bauten 0, Orte 0, Linien 0.'); sys.exit(0)
z1 = zaehle(H1, 'Nach der Kartenrunde')

# 1 Bauten: Zahl, Kasten im Grundstück oder auf freiem Land, nicht auf Straße oder Wasser, Zugang
B = KR['bauten']; zeile(f'Bauten: {len(B)} (Soll {SOLL["bauten"]})')
if len(B) != SOLL['bauten']: befund('Zahl der Bauten')
for b in B:
    for kp in b['koerper']:
        P = Polygon(kp['p'])
        if not P.is_valid or P.area < 1: befund(f'{b["n"]}: Körper ungültig'); continue
        aus = P.intersection(SR.buffer(-0.5)).area; nass = P.intersection(WA).area
        if aus > 0.5: befund(f'{b["n"]}: {aus:.1f} m² auf der Straße')
        if nass > 0.5: befund(f'{b["n"]}: {nass:.1f} m² im Wasser')
        if b.get('grund'):
            U = MultiPolygon([g for i in b['grund'] for g in (GR[i].geoms if hasattr(GR[i], 'geoms') else [GR[i]])]).buffer(0.01)
            raus = P.difference(U).area
            if raus > 0.5: befund(f'{b["n"]}: {raus:.1f} m² außerhalb der eigenen Grundstücke')
    if not b.get('zugang'): befund(f'{b["n"]}: kein Zugang am Gehweg')
# 2 nur gewollte Häuser fehlen, nichts sonst geändert außer Merkmalen
weg = set(KR.get('haeuser_weg', [])); h0 = {k['haus'] for k in H0['koerper']}; h1 = {k['haus'] for k in H1['koerper']}
fehlt = h0 - h1; zeile(f'Häuser weg: {len(fehlt)} (gewollt {len(weg)}); Bewohner {z0["bw"]} → {z1["bw"]} ({z1["bw"] - z0["bw"]:+d})')
if fehlt != weg: befund(f'Ungewollt fehlende Häuser: {sorted(fehlt - weg)[:10]}; gewollt, aber noch da: {sorted(weg - fehlt)[:10]}')
geom = lambda K: {(k['haus'], k['teil'], json.dumps(k['p'])) for k in K if k['haus'] in h0}
anders = geom(H0['koerper']) - geom(H1['koerper']) - {g for g in geom(H0['koerper']) if g[0] in weg}
if anders: befund(f'{len(anders)} Körper in Form oder Lage geändert, z. B. {list(anders)[:2]}')
# 3 Orte: nicht auf der Fahrbahn, nicht im Haus, nicht im Wasser
KK = [k for k in H1['koerper'] if k.get('k', 1)]; koerper = [Polygon(k['p']) for k in KK]   # das eigene Zeichen eines Orts (Zelle, Wartehaus, Schild) zählt nicht als Haus
from shapely.strtree import STRtree
baum = STRtree(koerper)
O = KR['orte']; zz = collections.Counter(o['art'] for o in O)
zeile(f'Orte: {dict(zz)}')
for art, s in (('taxistand', SOLL['taxistaende']), ('baustelle', SOLL['baustellen'])):
    if zz[art] != s: befund(f'Zahl {art}: {zz[art]} statt {s}')
if not (SOLL['telefonzellen'][0] <= zz['telefonzelle'] <= SOLL['telefonzellen'][1]): befund(f'Telefonzellen {zz["telefonzelle"]}')
schlecht = collections.Counter()
for o in O:
    if o['art'] == 'baustelle': continue
    p = Point(o['x'], o['y'])
    if WAp.contains(p): schlecht['im Wasser'] += 1
    if any(koerper[i].contains(p) for i in baum.query(p) if KK[i]['haus'] != o['n']): schlecht['im Haus'] += 1
    if o.get('fahrbahn'): schlecht['auf der Fahrbahn'] += 1
if schlecht: befund(f'Orte an falscher Stelle: {dict(schlecht)}')
# 4 Linien und Halte
LI = KR['linien']; nh = sum(len(l['halte']) for l in LI); zeile(f'Linien {len(LI)}, Halte {nh} (Soll {SOLL["linien"]}, {SOLL["halte"]})')
if len(LI) != SOLL['linien'] or nh != SOLL['halte']: befund('Linien oder Halte weichen ab')
for l in LI:
    for h in l['halte']:
        if h.get('abstand_gehweg', 0) > 25: befund(f'{l["id"]}: Halt {h["n"]} {h["abstand_gehweg"]:.0f} m vom Gehweg')
# 5 Zahlen: Läden, Arbeitsplätze
zeile(f'Läden Bahnhofsviertel {z1["ld"]} (Soll {SOLL["laeden_bhf"]}); Arbeitsplätze {z1["ap"]} (Soll {SOLL["arbeitsplaetze"]})')
if z1['ld'] != SOLL['laeden_bhf']: befund('Läden Bahnhofsviertel')
if abs(z1['ap'] - SOLL['arbeitsplaetze']) > 50: befund('Arbeitsplätze')
pl0 = sum(k.get('arbeitsplaetze') or 0 for k in H0['koerper'] if str(k.get('viertel')).startswith('Platte'))
pl1 = sum(k.get('arbeitsplaetze') or 0 for k in H1['koerper'] if str(k.get('viertel')).startswith('Platte'))
zeile(f'Arbeitsplätze Platte {pl0} → {pl1}')
if pl1 > pl0: befund('Arbeitsplätze in der Platte gewachsen')
# 6 Zustand und Fachwerk
GS = KR['regeln']['zustand_grund']; st = collections.defaultdict(collections.Counter)
for k in H1['koerper']:
    if k.get('zustand') and not (k['zustand'] == 1 and k.get('am_markt')): st[k.get('viertel')][k['zustand']] += 1   # frisch saniert am Markt ist die Ausnahme des Bauzettels („nur einzeln am Markt“)
for v, c in sorted(st.items()):
    g = GS.get(v); ok = g is None or all(abs(s - g) <= 1 for s in c)
    zeile(f'Zustand {v}: {dict(sorted(c.items()))} (Grundstufe {g})')
    if not ok: befund(f'Zustand {v} streut mehr als eine Stufe')
fs = [k for k in H1['koerper'] if k.get('zustand') == 1 and not k.get('am_markt')]
if fs: befund(f'{len(fs)} Körper frisch saniert außerhalb des Markts')
fw0 = sum(1 for k in H0['koerper'] if k.get('teil') == 'vorder' and k.get('fachwerk')); fw1 = sum(1 for k in H1['koerper'] if k.get('teil') == 'vorder' and k.get('fachwerk'))
fwh = sum(1 for k in H1['koerper'] if k.get('teil') == 'vorder' and k.get('fachwerk') and k.get('an_hauptstrasse'))
zeile(f'Fachwerk Vorderhäuser {fw0} → {fw1}, davon an Markt oder Haupt-/Sammelstraße {fwh}')
if abs(fw1 - fw0) > 0.03 * fw0: befund('Fachwerk-Anteil verändert')
if fwh: befund(f'{fwh} Fachwerkhäuser an Markt oder Hauptstraße')
print('\nBEFUNDE:' if befunde else '\nOhne Befund.'); [print(' -', b) for b in befunde]
sys.exit(1 if befunde else 0)
