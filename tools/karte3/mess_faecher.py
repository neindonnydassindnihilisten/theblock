"""Messung Fächer und große Ecken (Auftrag 2026-11-17-1403, vor dem Bau geschrieben).

Fächer: durchgehende Grundstücke (art 'durch', von Straße zu Straße), deren Seitengrenzen (Kanten im Blockinneren, länger als 5 m) mehr als 5°
auseinanderlaufen – sie sehen wie die Grenzen in Block 177 schräg und fächerförmig aus (Bild 17.11., 13:45). Dazu der größte Winkel.
Große Ecken: Eckgrundstücke der Altstadt (Nutzung 30) über 2 × 22 m × 20 m = 880 m² (SB16, Antwort 02:25: je Front höchstens 22 m; Kopftiefe
20 m, SB5 N4), wie Block 212 mit 1 393 m² (Bild 13:50); Zahl und größte Fläche. Gemessen je Stand, auf Wunsch nur für die Blöcke einer Liste (--bloecke 1,2,3).
Aufruf: python3 tools/karte3/mess_faecher.py <stand.json> [--bloecke …] [--json <aus>]
Gegenprobe (--gegenprobe): dreht im ersten durchgehenden Grundstück eine Seitengrenze um 8° – die Fächerzahl muss steigen."""
import json, math, os, sys
import numpy as np, shapely
from shapely.geometry import Point
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_teilung as GT

def seitenrichtungen(P, rand):
    out = []
    for q in getattr(P, 'geoms', [P]):
        c = np.array(q.exterior.coords)
        for a, b in zip(c[:-1], c[1:]):
            if np.linalg.norm(b - a) > 5 and rand.distance(Point(*((a + b) / 2))) > .3:
                out.append(math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180)
    return out

def winkel(a, b):
    d = abs(a - b) % 180
    return min(d, 180 - d)

ECK_GROSS = {30: 880}

def messen(St, K, nur=None, dreh=False):
    NZ = {u['code']: u for u in K['nutzungen']}; Z, S = GT.zugang(K, St); ZB = Z.buffer(GT.AN)
    BL = {b['id']: GT.vv(b['p']) for b in St['bloecke']}
    faecher = []; ecken = []; erstes = True
    for g in St['grundstuecke']:
        if nur and g['block'] not in nur: continue
        P = GT.vv(g['p']); Pb = BL.get(g['block'])
        if Pb is None: continue
        if g['art'] == 'durch':
            ws = seitenrichtungen(P, Pb.boundary)
            if dreh and erstes and ws: ws[0] = (ws[0] + 8) % 180; erstes = False
            if len(ws) >= 2:
                m = max(winkel(a, b) for a in ws for b in ws)
                if m > 5: faecher.append((g['block'], g['id'], round(m, 1)))
        if g['art'] == 'eck' and P.area > ECK_GROSS.get(g['nutzung'], 1e12):
            ecken.append((g['block'], g['id'], round(P.area)))
    return dict(faecher=len(faecher), faecher_max_grad=max([f[2] for f in faecher], default=0), faecher_bloecke=sorted({f[0] for f in faecher}),
                ecken_zu_gross=len(ecken), ecke_groesste_m2=max([e[2] for e in ecken], default=0), ecken_bloecke=sorted({e[0] for e in ecken}))

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]
    K = json.load(open('art/karte3/karte.json')); St = json.load(open(a[0]))
    nur = set(int(x) for x in a[a.index('--bloecke') + 1].split(',')) if '--bloecke' in a else None
    E = messen(St, K, nur)
    if '--gegenprobe' in a:
        G = messen(St, K, nur, dreh=True); E['gegenprobe_schlaegt_an'] = G['faecher'] > E['faecher']
    print(json.dumps({k: (v if not isinstance(v, list) else (v if len(v) <= 40 else v[:40] + ['…'])) for k, v in E.items()}, ensure_ascii=False))
    if '--json' in a: json.dump(E, open(a[a.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
