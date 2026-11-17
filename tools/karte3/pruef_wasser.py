# Vorbild: SB15, SB12 – Prüfung „Ufer“ für den Bauzettel bauzettel-wasser-form.md (Auftrag 2026-11-17-0901), geschrieben vor dem Bau.
"""Wo zeigt die gebaute Spieldatei Wasser, und wo liegt es laut Wasser-Vieleck (art/karte3/geo/stand-l2.json)?
  Sichtbares Wasser an einem Punkt = wie der Motor zeichnet: eine Spiegelfläche liegt dort (D.spiegel, Rechtecke je Feldreihe, oder D.wasserf, Dreiecke),
  die Wassermaske (Blau im Bild boden.gruen, linear gelesen wie gl.LINEAR) ist mindestens 128, und das Gelände (welt_lesen.Welt.hoehe, wie der Motor)
  liegt unter dem Spiegel. Gemessen auf 0,25 m im Streifen ± 6 m um das Ufer; ausgenommen Brückenplatten und Körper (± 0,5 m), dort deckt etwas anderes.
  falsch_land_m2: im Vieleck, aber kein Wasser zu sehen; falsch_wasser_m2: Wasser zu sehen, aber außerhalb des Vielecks; jeweils mehr als 0,1 m vom Rand.
  abstand_max_m: weitester falscher Punkt vom Rand. Grenze (Bauzettel): 0 m² außerhalb von 0,1 m.
  gruben_m2 (Auftrag 2026-11-17-1115, zweiter Prüfer 0901): im Streifen kein Wasser zu sehen, obwohl das Gelände mehr als 0,2 m unter dem Spiegel des
  nächsten Wasserfelds liegt (trockene Grube am Ufer). wasser_auf_land_m2: Wasser zu sehen auf einem Feld, das kein Wasserfeld ist (dort läuft man).
Aufruf: python3 tools/karte3/pruef_wasser.py [<spieldatei>] [--gegenprobe] [--json <aus>] [--zone <karte.json>]   (--zone: nur in der Zone ufer_glatt dieser Kartendaten)
  --gegenprobe: das Vieleck um 1 m nach Osten verschoben – muss anschlagen."""
import sys, os, json, base64, io
import numpy as np, shapely
from shapely.geometry import Polygon, box
from shapely import affinity
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..')); sys.path.insert(0, os.path.dirname(__file__))
import welt_lesen as WL, geo_boden as GB

a = sys.argv[1:]
DATEI = next((x for x in a if not x.startswith('--') and x.endswith('.html')), 'dist/der-block-karte3.html')
GEGEN = '--gegenprobe' in a; AUS = a[a.index('--json') + 1] if '--json' in a else None
ST, BAND, TOL = .25, 6.0, .1

D = WL.laden(DATEI); WE = WL.Welt(D); FM = WE.FM
W = GB.vv(json.load(open('art/karte3/geo/stand-l2.json'))['wasser'])
if GEGEN: W = affinity.translate(W, 1.0, 0.0)
shapely.prepare(W)

# Wassermaske wie im Shader: texture(GR, xz/welt).b, Bild mit s Bildpunkten je Feld, linear zwischen den Bildpunktmitten
g = np.array(Image.open(io.BytesIO(base64.b64decode(D['boden']['gruen'].split(',', 1)[1]))).convert('RGB'))[:, :, 2].astype(np.float64)
hs = FM / D['boden']['s']
def maske(x, z):
    u = np.clip(x / hs - .5, 0, g.shape[1] - 1.000001); v = np.clip(z / hs - .5, 0, g.shape[0] - 1.000001)
    i = np.floor(u).astype(int); j = np.floor(v).astype(int); fu = u - i; fv = v - j
    return (g[j, i] * (1 - fu) * (1 - fv) + g[j, i + 1] * fu * (1 - fv) + g[j + 1, i] * (1 - fu) * fv + g[j + 1, i + 1] * fu * fv)

# Spiegelflächen: Rechtecke (D.spiegel: y·10, Zeile, i0, i1) und, falls da, Dreiecke (D.wasserf: [y, x0,z0, x1,z1, x2,z2, …])
spf = []
R = D.get('spiegel') or []
for k in range(0, len(R), 4): spf.append((box(R[k + 2] * FM, R[k + 1] * FM, (R[k + 3] + 1) * FM, (R[k + 1] + 1) * FM), R[k] / 10))
for w in D.get('wasserf') or []:
    y = w[0]; q = w[1:]
    for t in range(0, len(q), 6): spf.append((Polygon([(q[t], q[t + 1]), (q[t + 2], q[t + 3]), (q[t + 4], q[t + 5])]), y))
from scipy import ndimage as _ndi
_SP = np.load('art/karte3/l3/spiegel.npy'); _, (_sj, _si) = _ndi.distance_transform_edt(np.isnan(_SP), return_indices=True)
def nachbarspiegel(x, z):
    i = np.clip((x / FM).astype(int), 0, _SP.shape[1] - 1); j = np.clip((z / FM).astype(int), 0, _SP.shape[0] - 1); return _SP[_sj[j, i], _si[j, i]]
baum = shapely.STRtree([p for p, _ in spf]); ys = np.array([y for _, y in spf])

aus = []
for b in D.get('bruecken', []):
    if len(b['p']) > 1: aus.append(shapely.LineString([(p[0], p[1]) for p in b['p']]).buffer(b['hw'] + .5))
for k in D.get('haus', []) or []:                               # Körper (Mauern, Geländer, Damm, Brücken): dort deckt der Körper
    p = k.get('p')
    if p and len(p) > 2: aus.append(shapely.make_valid(Polygon(p)).buffer(.5))
AUSG = shapely.union_all(aus) if aus else Polygon(); shapely.prepare(AUSG)

rand = W.boundary; streifen = rand.buffer(BAND)
if '--zone' in a: streifen = streifen.intersection(GB.vv(json.load(open(a[a.index('--zone') + 1]))['ufer_glatt']['zone']))
_ = 0; kern = rand.buffer(TOL); shapely.prepare(streifen); shapely.prepare(kern)
x0, z0, x1, z1 = streifen.bounds
erg = dict(gruben=0, wasser_auf_land=0, falsch_land=0, falsch_wasser=0, land_ohne_spiegel=0, land_maske=0, land_gelaende=0); stellen = []; dmax = 0.0
KA = 96.0
for zz in np.arange(z0, z1, KA):
    for xx in np.arange(x0, x1, KA):
        if not streifen.intersects(box(xx, zz, xx + KA, zz + KA)): continue
        X, Z = np.meshgrid(np.arange(xx, xx + KA, ST) + ST / 2, np.arange(zz, zz + KA, ST) + ST / 2); X = X.ravel(); Z = Z.ravel()
        ok = shapely.contains_xy(streifen, X, Z) & ~shapely.contains_xy(kern, X, Z) & ~shapely.contains_xy(AUSG, X, Z) & (X > 0) & (Z > 0) & (X < WE.WX) & (Z < WE.WZ)
        if not ok.any(): continue
        X = X[ok]; Z = Z[ok]
        ip, ig = baum.query(shapely.points(X, Z), predicate='within')
        hy = np.full(X.shape, -1e9); np.maximum.at(hy, ip, ys[ig])        # höchste Spiegelfläche am Punkt
        sicht = (hy > -1e8) & (maske(X, Z) >= 128) & (WE.hoehe(X, Z) < hy)
        soll = shapely.contains_xy(W, X, Z)
        erg['gruben'] += int((~sicht & (WE.hoehe(X, Z) < nachbarspiegel(X, Z) - .2)).sum())
        erg['wasser_auf_land'] += int((sicht & (WE.feldtyp(X, Z) != 4)).sum())
        fl = soll & ~sicht; fw = ~soll & sicht
        erg['wasser_auf_land_im_vieleck'] = erg.get('wasser_auf_land_im_vieleck', 0) + int((sicht & soll & (WE.feldtyp(X, Z) != 4)).sum())
        erg['falsch_land'] += int(fl.sum()); erg['falsch_wasser'] += int(fw.sum())
        erg['land_ohne_spiegel'] += int((fl & (hy < -1e8)).sum()); erg['land_maske'] += int((fl & (hy > -1e8) & (maske(X, Z) < 128)).sum())   # nur zum Verstehen: warum fehlt Wasser
        erg['land_gelaende'] += int((fl & (hy > -1e8) & (maske(X, Z) >= 128)).sum())
        f = fl | fw
        if f.any():
            d = shapely.distance(rand, shapely.points(X[f], Z[f])); dmax = max(dmax, float(d.max()))
            if len(stellen) < 400:
                for i_ in np.argsort(-d)[:8]: stellen.append([round(float(X[f][i_]), 1), round(float(Z[f][i_]), 1), 'land' if fl[f][i_] else 'wasser', round(float(d[i_]), 2)])
m2 = {k: round(v * ST * ST, 1) for k, v in erg.items()}
E = dict(datei=DATEI, gegenprobe=GEGEN, falsch_land_m2=m2['falsch_land'], falsch_wasser_m2=m2['falsch_wasser'], abstand_max_m=round(dmax, 2), gruben_m2=m2['gruben'], wasser_auf_land_m2=m2['wasser_auf_land'], davon_im_vieleck_m2=m2.get('wasser_auf_land_im_vieleck', 0), gruende_land_m2=dict(ohne_spiegel=m2['land_ohne_spiegel'], maske=m2['land_maske'], gelaende=m2['land_gelaende']),
         stellen=sorted(stellen, key=lambda s: -s[3])[:40], spiegelflaechen=len(spf))
print(json.dumps({k: v for k, v in E.items() if k != 'stellen'}, ensure_ascii=False)); print('weiteste Stellen:', E['stellen'][:10])
if AUS: json.dump(E, open(AUS, 'w'), ensure_ascii=False, indent=1)
fehl = m2['falsch_land'] + m2['falsch_wasser'] > 0
if GEGEN: print('GEGENPROBE', 'schlägt an' if fehl else 'SCHLÄGT NICHT AN'); sys.exit(0 if fehl else 1)
sys.exit(1 if fehl else 0)
