# Bereitet die abgegriffene Geometrie des eigenen Motors für Godot vor: Kacheln zu 256 m, Normalen, Feldkarte, Höhen.
# Aufruf: python3 vorbereiten.py <export/geo> <daten/D.json> <projekt>
import sys, os, json, numpy as np, shutil, base64, io
from PIL import Image
geo, dj, proj = sys.argv[1:4]
D = json.load(open(dj)); KACHEL = 256.0
out = os.path.join(proj, 'daten', 'geo'); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
liste = {}
def normalen_flach(P):
    a, b, c = P[0::3], P[1::3], P[2::3]; n = -np.cross(b - a, c - a)     # Godot: Vorderseite im Uhrzeigersinn; Normale passend zur Vorderseite, Godot dreht sie auf der Rückseite selbst um; l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1; n = n / l
    n[n[:, 1] < -0.0, :] *= 1  # Richtung bleibt; Godot zeichnet beidseitig
    return np.repeat(n, 3, axis=0)
for f in sorted(os.listdir(geo)):
    if not f.endswith('.f32'): continue
    name = f[:-4]; a = np.fromfile(os.path.join(geo, f), dtype=np.float32).reshape(-1, 8)
    if len(a) == 0: continue
    P = a[:, 0:3].astype(np.float64)
    if name == 'boden':                                     # Gelände: weiche Normalen aus gleichen Ecken
        key = np.round(P * 100).astype(np.int64); _, inv = np.unique(key[:, 0] * 10**7 + key[:, 2] + key[:, 1] * 10**15, return_inverse=True)
        fn = normalen_flach(P); acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv, fn); acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-9); N = acc[inv]
    else:
        N = normalen_flach(P)
    M = P.reshape(-1, 3, 3).mean(axis=1); tx = np.clip((M[:, 0] // KACHEL).astype(int), 0, 8); tz = np.clip((M[:, 2] // KACHEL).astype(int), 0, 8)
    tid = np.repeat(tx * 16 + tz, 3)
    V = np.hstack([P, N, a[:, 3:5], a[:, 5:8]]).astype(np.float32)
    os.makedirs(os.path.join(out, name), exist_ok=True); liste[name] = []
    for t in np.unique(tid):
        sel = V[tid == t]; fn_ = '%d_%d.f32' % (t // 16, t % 16); sel.tofile(os.path.join(out, name, fn_)); liste[name].append([fn_, len(sel)])
    print(name, len(a) // 3, 'Dreiecke', len(liste[name]), 'Kacheln')
# Feldkarte (Bodenart je 3-m-Feld) und Höhen
t = D['t']; T = np.repeat(np.array(t[0::2], dtype=np.uint8), np.array(t[1::2])).reshape(768, 768)
Image.fromarray(T, 'L').save(os.path.join(proj, 'daten', 'felder.png'))
im = Image.open(io.BytesIO(base64.b64decode(D['gel']['png'].split(',', 1)[1]))).convert('RGBA'); g = np.array(im).astype(np.int64)
H = ((g[:, :, 0] << 8 | g[:, :, 1]) - D['gel']['off']) / (D['gel']['q'] or 10)
H.astype('<f4').tofile(os.path.join(proj, 'daten', 'hoehe.f32')); print('Höhe', H.min(), H.max())
meta = dict(gruppen=liste, start=D['start'], orte=[dict(n=o['n'], x=o['x'], z=o['z'], blick=o.get('blick', 0)) for o in D['orte'] if not o['n'].startswith('Test: Teilung')],
            rig=D['rig'], oben=D['oben'], ego_hoehe=D['ego']['hoehe'], boden=dict(w=1536, h=1536, k=D['boden']['k'], formcodes=D['boden']['formcodes']),
            gehwege_n=len(D['gehwege']['punkte']), laeden=D['laedenLicht'], kskala=dict(w_beton=5, b_wiese=7, d_ziegel=3.4, d_flach=6, b_asphalt=9, b_hof=7),
            bodenBilder=D['bodenBilder'])
json.dump(meta, open(os.path.join(proj, 'daten', 'meta.json'), 'w'), ensure_ascii=False)
# Laternen: aus dem Gehwegnetz wie im Motor? Hier nur die Punkte des Netzes, Godot wählt jeden n-ten Punkt.
json.dump(D['gehwege'], open(os.path.join(proj, 'daten', 'gehwege.json'), 'w'))
