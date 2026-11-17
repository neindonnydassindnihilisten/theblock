# Vorbild: SB15 (Gehweg bis zur Grundstücksgrenze; Boden aus den Vielecken), SB12 – Karte 3 als Geometrie, Lieferung L3 (bauzettel-karte3-geometrie.md, Teil 4)
"""Boden für L3, nur aus der Geometrie (art/karte3/geo/stand-l2.json):
  formen(D, K, pflaster, parkplatz): Plätze, Grundstücke und Grün als eigene flache Körper, genau ihre Vielecke (keine Zuschnitte, keine Lückenfüllung –
      die Grundstücke enden genau am Straßenraum, L1/L2). Reihenfolge: Grün, Plätze, Grundstücke.
  gehweg_abstand(S, N, M, s, grenze): Abstand jeder Bildpunktmitte der Bodenkarte (s Bildpunkte je Feld) zur Kante des Straßenraums in Feldern, innen positiv –
      die Gehweg-Außenkante im Shader (G) kommt damit aus genau einem Vieleck. Genau gerechnet bis „grenze“ Felder von der Kante, weiter weg ± grenze."""
import numpy as np, shapely
from shapely.geometry import Polygon
from scipy import ndimage as ndi

def _flaechig(g): return [t for t in getattr(g, 'geoms', [g]) if t.geom_type in ('Polygon', 'MultiPolygon') and not t.is_empty]
def vv(ps):
    # nur Flächenteile: make_valid spaltet Linien ab, und auf einer GeometryCollection liefert contains_xy falsche Werte (wie F53; L3, 17.11.)
    return shapely.union_all([t for q in ps for t in _flaechig(shapely.make_valid(Polygon(q[0], q[1:])))]) if ps else Polygon()

def formen(D, pflaster, parkplatz):
    aus = [(3, vv(D['gruen']))]
    for b in D['bloecke']:
        if b.get('platz'): aus.append((pflaster if b['nutzung'] == 21 else parkplatz, vv(b['p'])))
    for x in D['grundstuecke']: aus.append((x['nutzung'], vv(x['p'])))
    return [(c, P) for c, P in aus if not P.is_empty]

def gehweg_abstand(S, N, M, s, grenze=3.0):
    p = M / s; c = (np.arange(N * s) + .5) * p; X, Y = np.meshgrid(c, c)
    shapely.prepare(S); innen = shapely.contains_xy(S, X, Y)
    rand = innen ^ ndi.binary_erosion(innen) | ~innen ^ ndi.binary_erosion(~innen)
    nah = ndi.binary_dilation(rand, iterations=int(np.ceil(grenze * s)) + 1)
    G = np.where(innen, grenze, -grenze).astype(np.float32)
    jj, ii = np.nonzero(nah); kante = S.boundary
    segs = []
    for g in getattr(kante, 'geoms', [kante]):
        xy = np.asarray(g.coords); segs += [shapely.linestrings(np.stack([xy[:-1], xy[1:]], 1))]
    baum = shapely.STRtree(np.concatenate(segs)); pts = shapely.points(X[jj, ii], Y[jj, ii])
    _, d = baum.query_nearest(pts, return_distance=True, all_matches=False)
    d = np.minimum(d / M, grenze); G[jj, ii] = np.where(innen[jj, ii], d, -d)
    return G
