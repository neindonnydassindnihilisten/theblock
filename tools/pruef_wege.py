# THE BLOCK – Wege-Prüfung (13.11.2026, Bauzettel „Karte V1“, Abschnitt 3: Werkzeug vor dem Bau).
# Fragt für die gebaute Welt: Wohin kommt man zu Fuß vom Start (Bahnhofsvorplatz)? Gerechnet wie der Motor (gang()):
#   ein Punkt ist begehbar, wenn dort kein Körper mit Kollision steht (Radius der Figur 0,38 m) und kein gemaltes Wasser ohne Platte liegt;
#   ein Schritt zum Nachbarn geht, wenn es höchstens 1,5 m hinuntergeht. Hinauf: über eine Bruchkante höchstens 0,6 m (seit 14.11.), auf eine Brückenplatte höchstens 1,5 m.
#   Raster 1 m, Nachbarn in vier Richtungen, gerichtete Breitensuche (scipy).
# W1  Türen: Jeder Eingang der Karte ist vom Start aus erreichbar (Punkt im Eingangsfeld oder höchstens 1,5 m davor).
# W2  Inseln: begehbare Flächen über 30 m², die man vom Start aus nicht erreicht (Höfe ohne Zugang, abgeschnittene Ecken).
# W3  Körper auf der Fahrbahn: Körper mit Kollision, die auf Fahrbahnfeldern stehen (außer Häusern, Brückenpfeilern, Stützen der Hochbahn).
# Aufruf: python3 tools/pruef_wege.py [spieldatei] [bild.png]   – Ergebnis auch nach art/karte2/pruef-wege.json
import sys, os, json, math, time
import numpy as np
from scipy import ndimage as ndi
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import breadth_first_order
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import welt_lesen as WL

t0 = time.time()
DATEI = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('WELT', 'dist/der-block-welt.html')
BILD = sys.argv[2] if len(sys.argv) > 2 else 'art/welt/pruef/wegekarte.png'
D = WL.laden(DATEI); W = WL.Welt(D); FM = W.FM
KB = json.load(open('art/karte2/block.json'))
S = 1.0                                                     # Raster in Metern
NX, NZ = int(W.WX / S), int(W.WZ / S)
xs = (np.arange(NX) + .5) * S; zs = (np.arange(NZ) + .5) * S
X, Z = np.meshgrid(xs, zs)                                  # [NZ, NX]
b, g, dk, t = W.boden(X.ravel(), Z.ravel()); b = b.reshape(NZ, NX); t = t.reshape(NZ, NX); dk = dk.reshape(NZ, NX)
SR = W.sperrraster(.5, .38)                                  # Körper mit Kollision, um den Radius der Figur vergrößert
gi = np.clip((X / .5).astype(int), 0, SR.shape[1] - 1); gj = np.clip((Z / .5).astype(int), 0, SR.shape[0] - 1)
sperr = SR[gj, gi]
auf_platte = ~np.isnan(dk)
geh = ~sperr & ((t != 4) | auf_platte) & (t != 0)
geh[0, :] = geh[-1, :] = geh[:, 0] = geh[:, -1] = False

# gerichtete Kanten a → b
idx = np.arange(NX * NZ).reshape(NZ, NX)
quellen = []; ziele = []
for dz, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    A = np.s_[max(0, -dz):NZ - max(0, dz), max(0, -dx):NX - max(0, dx)]
    Bs = np.s_[max(0, dz):NZ + min(0, dz), max(0, dx):NX + min(0, dx)]
    ga, gb = geh[A], geh[Bs]; ha, hb = b[A], b[Bs]; pb = auf_platte[Bs]
    kr = W.bruch_kreuzt(X[A], Z[A], X[Bs], Z[Bs])                      # Bruchkante: hinauf höchstens 0,6 m (Motor, 14.11.)
    ok = ga & gb & (hb >= ha - 1.5) & ~(pb & (hb > ha + 1.5)) & ~(kr & (hb > ha + .6))
    quellen.append(idx[A][ok]); ziele.append(idx[Bs][ok])
q = np.concatenate(quellen); z_ = np.concatenate(ziele)
G = csr_matrix((np.ones(len(q), np.int8), (q, z_)), shape=(NX * NZ, NX * NZ))
sx, sz = D['start'][0], D['start'][1]
# Start: nächster begehbarer Punkt beim Startpunkt
jj, ii = np.nonzero(geh[max(0, int(sz) - 10):int(sz) + 10, max(0, int(sx) - 10):int(sx) + 10])
k0 = np.argmin((ii + max(0, int(sx) - 10) + .5 - sx) ** 2 + (jj + max(0, int(sz) - 10) + .5 - sz) ** 2)
start = idx[jj[k0] + max(0, int(sz) - 10), ii[k0] + max(0, int(sx) - 10)]
reach = np.zeros(NX * NZ, bool); reach[breadth_first_order(G, start, directed=True, return_predecessors=False)] = True
reach = reach.reshape(NZ, NX)
ERG = dict(datei=os.path.basename(DATEI), raster_m=S, begehbar_m2=int(geh.sum() * S * S), erreichbar_m2=int(reach.sum() * S * S))

# W1 Türen
tueren = []; n1 = 0
for gb_ in KB['gebaeude']:
    e = gb_.get('eingang')
    if not e: continue
    n1 += 1; cx, cz = (e['x'] + .5) * FM, (e['y'] + .5) * FM
    i0, i1 = int((cx - 3) / S), int((cx + 3) / S) + 1; j0, j1 = int((cz - 3) / S), int((cz + 3) / S) + 1
    win = reach[max(0, j0):j1, max(0, i0):i1]
    if not win.any(): tueren.append(dict(nr=gb_['nr'], art=gb_['art'], viertel=gb_['viertel'], feld=[e['x'], e['y']], laden=(gb_.get('laden') or {}).get('marke') or (gb_.get('laden') or {}).get('s', '')))
ERG['W1'] = dict(was='Eingänge, die man vom Start aus nicht erreicht', geprueft=n1, fehl=len(tueren), liste=tueren)

# W2 Inseln
lab, n = ndi.label(geh & ~reach)
gr = np.bincount(lab.ravel())[1:] * S * S
inseln = []
for k in np.argsort(-gr):
    if gr[k] < 30: break
    jj, ii = np.nonzero(lab == k + 1) if len(inseln) < 40 else (None, None)
    if jj is None: inseln.append(dict(m2=int(gr[k]))); continue
    tt = np.bincount(t[jj, ii], minlength=16)
    inseln.append(dict(m2=int(gr[k]), feld=[int(ii.mean() * S / FM), int(jj.mean() * S / FM)], boden={nm: int(tt[c]) for c, nm in ((1, 'Fahrbahn'), (2, 'Gehweg'), (3, 'Wiese'), (8, 'Hof'), (9, 'Brücke'), (14, 'Sand')) if tt[c]}))
ERG['W2'] = dict(was='begehbare Flächen über 30 m², die man vom Start aus nicht erreicht', anzahl=len(inseln), m2=int(sum(i['m2'] for i in inseln)), liste=inseln[:40])

# W3 Körper auf der Fahrbahn
AUSGEN = {'haus', 'bruecke', 'bahnbruecke', 'hochbahn', 'stuetze', 'pfeiler', 'gelaender', 'stuetzmauer', 'bahnsteig', 'stationsdach', 'damm'}
auf = {}
for h in D['haus']:
    if h.get('k') == 0: continue
    art = D['arten'][h['a']] if h.get('a') is not None and h['a'] < len(D['arten']) else '?'
    if art in AUSGEN or h.get('nr', 0) < 100000: continue      # Häuser der Karte haben Nummern unter 100.000, alles Gebaute darüber
    P = np.array(h['p']); c = P.mean(axis=0); pts = np.vstack([P, c[None], (P + c) / 2])
    if (W.feldtyp(pts[:, 0], pts[:, 1]) == 1).any(): auf.setdefault(art, []).append([int(c[0] / FM), int(c[1] / FM)])
ERG['W3'] = dict(was='Körper mit Kollision auf Fahrbahnfeldern (ohne Häuser, Brücken, Stützen, Geländer, Stützmauern)', anzahl=sum(len(v) for v in auf.values()), je_art={k: dict(n=len(v), felder=v[:5]) for k, v in auf.items()})

# Bild: erreichbar grau, nicht erreichbar rot, Türen ohne Weg blau
from PIL import Image, ImageDraw
f = 4
im = np.full((NZ // f, NX // f, 3), 255, np.uint8)
r_ = reach[::f, ::f]; g_ = geh[::f, ::f]
im[g_ & r_] = (200, 200, 200); im[g_ & ~r_] = (220, 40, 40)
img = Image.fromarray(im); d = ImageDraw.Draw(img)
for tu in tueren: x, y = (tu['feld'][0] + .5) * FM / S / f, (tu['feld'][1] + .5) * FM / S / f; d.ellipse([x - 3, y - 3, x + 3, y + 3], outline=(0, 60, 220), width=2)
os.makedirs(os.path.dirname(BILD) or '.', exist_ok=True); img.save(BILD)

print('Wege-Prüfung: %s · Raster %.1f m · begehbar %d m² · vom Start erreichbar %d m² (%.1f %%) · %.0f s' % (ERG['datei'], S, ERG['begehbar_m2'], ERG['erreichbar_m2'], 100 * ERG['erreichbar_m2'] / max(1, ERG['begehbar_m2']), time.time() - t0))
print('W1  %-74s %d von %d' % (ERG['W1']['was'], len(tueren), n1))
for tu in tueren[:8]: print('       Haus %d (%s, %s) Eingang Feld %d,%d %s' % (tu['nr'], tu['art'], tu['viertel'], tu['feld'][0], tu['feld'][1], tu['laden']))
print('W2  %-74s %d Inseln, %d m²' % (ERG['W2']['was'], ERG['W2']['anzahl'], ERG['W2']['m2']))
for i in inseln[:8]: print('       %6d m² bei Feld %s %s' % (i['m2'], i.get('feld'), i.get('boden', '')))
print('W3  %-74s %d' % (ERG['W3']['was'], ERG['W3']['anzahl']))
for k, v in ERG['W3']['je_art'].items(): print('       %s: %d, z. B. Feld %s' % (k, v['n'], v['felder'][:3]))
print('Bild:', BILD)
json.dump(ERG, open('art/karte2/pruef-wege.json', 'w'), ensure_ascii=False, indent=1)
