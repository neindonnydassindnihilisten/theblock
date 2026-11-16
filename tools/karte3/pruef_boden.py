# Vorbild: SB15, SB12 – Prüfungen N0–N3 des Bodens (bauzettel-boden-flaechen.md), vor dem Bau geschrieben (Auftrag 16.11.2026, 12:51)
"""Rechnet den Boden auf 0,5 m so nach, wie der Shader ihn zeichnet (welt_motor.html, bodenart: Wasser, Fahrbahn R>0, [feine Karte], Gehweg G>0, sonst Bodenart),
einmal ohne und einmal mit der feinen Bodenkarte (boden_fein.py), und misst:
  N0  Vielecke lückenlos: Bauland ohne Vieleck (Lücke), doppelt belegt; Felder, deren Grundstück nicht dem Vieleck an ihrer Mitte entspricht
  N1  Nähte: Bildpunkte in der Farbe einer Fläche (Bauland, Nutzung, Sonderfläche), an denen keine Fläche ist (kein Vieleck, nach dem Füllen)
  N2  Flächen unter der Fahrbahn; Flächen auf dem Gehwegband (Gehweg wird schmaler) und Keile (Gehweg wird breiter), je größte Tiefe
  N3  Sonderflächen gerade: Rot außerhalb des Vielecks der Sonderfläche und Vieleck ohne Rot, größter Abstand
Gegenprobe (--gegenprobe): verschiebt ein Vieleck der Sonderfläche Rathaus um 2 m und prüft, dass N3 anschlägt.
Aufruf: python3 tools/karte3/pruef_boden.py [--gegenprobe]   (Rückgabewert 1, wenn eine Prüfung mit feiner Karte nicht hält)"""
import sys, os, io, contextlib, json
import numpy as np, cv2
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools'); sys.path.insert(0, 'tools/karte3')
import boden_fein as BF

src = open('tools/karte3/welt3.py').read(); g = {'__file__': os.path.join(ROOT, 'tools/karte3/welt3.py'), '__name__': 'pruef'}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:src.index("_q = lambda D_:")], 'welt3_teil', 'exec'), g)
K = g['K']; T = g['T']; M = g['M']; WB = g['WB']; PF = g['PFLASTER']
GEGEN = float(sys.argv[sys.argv.index('--gegenprobe') + 1]) if '--gegenprobe' in sys.argv and len(sys.argv) > sys.argv.index('--gegenprobe') + 1 else (2.0 if '--gegenprobe' in sys.argv else 0.0)
if GEGEN:                                                       # Gegenprobe: Vieleck des Rathauses um GEGEN Meter nach Osten – N3 (2 m) bzw. N3b (0,3 m) muss anschlagen
    sid = [x['id'] for x in K['grundstuecke'] if x.get('sonder') == 'Rathaus']
    for f in K['flaechen']:
        if f['id'] in sid: f['polys'] = [[[x + GEGEN, y] for x, y in q] for q in f['polys']]
F = BF.F; NF = K['w'] * F; px = M / F
os.environ.pop('BODEN_NEU', None)
FL, lab, z = BF.baue(K, T, g['A'], g['_R'], g['_G'], PF, WB.PARKPLATZ)
Gn, A2Nn = BF.glaetten(FL, g['_R'], g['_G'], g['A2N'], K=K, ueber0=z['ueber0'], ueber_codes=z['ueber_codes'])
Rf = cv2.resize(g['_R'].astype(np.float32), (NF, NF), interpolation=cv2.INTER_LINEAR)
S = g['_R'].shape[0] // K['w']

def zeichne(G_, A_):
    # wie bodenart() im Shader: R, G weich (bilinear), Bodenart hart; das weiche Grün (GR) ist hier nicht nachgebildet
    a = np.repeat(np.repeat(A_, F // S, 0), F // S, 1); Gf_ = cv2.resize(G_.astype(np.float32), (NF, NF), interpolation=cv2.INTER_LINEAR)
    c = a.astype(np.int32).copy(); c[Gf_ > 0] = 2; c[Rf > 0] = 1; c[a == 4] = 4; return c, Gf_
ALT, Gf = zeichne(g['_G'], g['A2N']); NEU, Gfn = zeichne(Gn, A2Nn)
flaeche_farbe = lambda c: (c == 8) | ((c >= 30) & (c <= 39))
# Fläche nach dem Füllen: lab > 0 und kein Platz; die Vielecke vor dem Füllen: neu rastern ohne Füllen
lab0 = np.zeros((NF, NF), np.int32); zz = dict(doppelt=0)
for f in K['flaechen']: BF.fuelle(lab0, f['polys'], f['id'], M, zz)
ist_flaeche = lab0 > 0
# N0
GRD = BF._rle(K['grund'], K['w']); jj, ii = np.nonzero((T == 8) & (GRD > 0))
mitte = lab[jj * F + F // 2, ii * F + F // 2]; abw = int(((mitte != GRD[jj, ii]) & (mitte > 0)).sum())
n0 = dict(luecke_m2=z['m2']['luecke_px'], doppelt_m2=z['m2']['doppelt'], felder_anders=abw, felder=len(jj))
# N1
naht_alt = flaeche_farbe(ALT) & ~ist_flaeche & ~(np.repeat(np.repeat(T == 8, F, 0), F, 1))      # alt: Flächenfarbe auf Nicht-Bauland ohne Vieleck

d_fl_neu = ndi.distance_transform_edt(~(lab > 0)) * px; d_fl_alt = ndi.distance_transform_edt(~ist_flaeche) * px
naht_neu = flaeche_farbe(NEU) & ~(lab > 0) & (d_fl_neu > .5)        # Kante bis 0,5 m neben der Fläche gilt als Kante, nicht als Naht
naht_alt_all = flaeche_farbe(ALT) & ~ist_flaeche & (d_fl_alt > .5)
n1 = dict(alt_m2=round(naht_alt_all.sum() * px * px), alt_strassenfelder_m2=round(naht_alt.sum() * px * px), neu_m2=round(naht_neu.sum() * px * px))
# N2
unter_fb = (lab0 > 0) & (Rf > 0); auf_gw = (lab0 > 0) & (Gf > 0) & ~(Rf > 0) & (NEU != 2); keil = (NEU == 2) & ~(Gf > 0)
tiefe = lambda m: round(float(ndi.distance_transform_edt(m).max() * px), 2) if m.any() else 0.0
def _stellen(m, n=6):
    lab_, k_ = ndi.label(m)
    if not k_: return []
    gr = ndi.sum(m, lab_, range(1, k_ + 1)); idx = np.argsort(-gr)[:n]; cm = ndi.center_of_mass(m, lab_, idx + 1)
    return [(round(float(c[1] * px)), round(float(c[0] * px)), round(float(gr[i] * px * px))) for c, i in zip(cm, idx)]
n2_stellen = dict(unter_fahrbahn=_stellen(unter_fb), auf_gehweg_tief=_stellen(auf_gw & (ndi.distance_transform_edt(auf_gw) * px > 1.0)))
n2 = dict(unter_fahrbahn_m2=round(unter_fb.sum() * px * px), auf_gehweg_m2=round(auf_gw.sum() * px * px), auf_gehweg_tiefe_m=tiefe(auf_gw), keil_m2=round(keil.sum() * px * px), keil_breite_m=tiefe(keil))
# N3
sid = {x['id']: x['sonder'] for x in K['grundstuecke'] if x.get('sonder')}; n3 = {}
for i_, nm in sid.items():
    poly = lab0 == i_
    if not poly.any(): n3[nm] = 'kein Vieleck'; continue
    jb, ib = np.nonzero(ndi.binary_dilation(poly, iterations=12)); sl = (slice(jb.min(), jb.max() + 1), slice(ib.min(), ib.max() + 1))
    rot = NEU[sl] == 39; p_ = poly[sl]
    aus = rot & ~p_; ohne = p_ & ~rot & (Rf[sl] <= 0) & (FL[sl] != 2)            # unter der Fahrbahn und tief im Gehwegband (Bordsteinbogen an der Ecke) darf es fehlen
    da = ndi.distance_transform_edt(~p_)[aus].max() * px if aus.any() else 0.0
    do = ndi.distance_transform_edt(p_)[ohne].max() * px if ohne.any() else 0.0
    rot_alt = ALT[sl] == 39; da_alt = ndi.distance_transform_edt(~p_)[rot_alt & ~p_].max() * px if (rot_alt & ~p_).any() else 0.0
    if do > .5: print('   N3-Stelle %s: Vieleck ohne Rot bei %s' % (nm, [(round(float((ib.min() + c[1]) * px)), round(float((jb.min() + c[0]) * px))) for c in ndi.center_of_mass(ohne, *ndi.label(ohne)[:1], [1])]))
    # unabhängig von den Vielecken: Rot gemessen gegen die Grundfläche der Sonderfläche (sonderflaechen.grund) – an Straßenseiten höchstens 0,5 m darüber, sonst 1,5 m (Feldkante)
    sf_ = [x for x in K['sonderflaechen'] if x['n'] == nm][0]; gx0, gy0, gx1, gy1 = sf_['grund']; art = {q[0]: q[1] for q in sf_['seiten']}
    tol = {k_: (.5 if art.get(k_) in ('bestehend', 'neu') else 1.5) for k_ in ('Nord', 'Ost', 'Süd', 'West')}
    jy, ix = np.nonzero(NEU[sl] == 39); xs_ = (ib.min() + ix + .5) * px; ys_ = (jb.min() + jy + .5) * px
    ueber = dict(West=gx0 - xs_.min(), Ost=xs_.max() - gx1, Nord=gy0 - ys_.min(), Süd=ys_.max() - gy1) if len(xs_) else {}
    schlecht = {k_: round(float(v), 2) for k_, v in ueber.items() if v > tol[k_] + .26}
    n3[nm] = dict(ueber_grundflaeche_m={k_: round(float(v), 2) for k_, v in ueber.items()}, zu_weit=schlecht, rot_ausserhalb_vieleck_m=round(float(da), 2), vieleck_ohne_rot_m=round(float(do), 2), alt_rot_ausserhalb_vieleck_m=round(float(da_alt), 2))
# N2b Kerben: Gehweg gezeichnet, wo die Regel eine Fläche entschieden hat
kerbe = (NEU == 2) & (FL > 2); n2['kerben_m2'] = round(kerbe.sum() * px * px, 1)
# N3b gerade Straßenseiten der Sonderflächen, fein (0,02 m) wie im Shader: Kante je 0,5 m entlang der Seite, ohne 1,5 m an den Ecken
from scipy.ndimage import map_coordinates
hS = M / S; FREI_U = BF.FREI_UEBER
def farbe(xs, ys):
    u = xs / hS - .5; v = ys / hS - .5
    r = map_coordinates(g['_R'], [v, u], order=1, mode='nearest'); gg = map_coordinates(Gn, [v, u], order=1, mode='nearest')
    a = A2Nn[np.clip((ys / hS).astype(int), 0, A2Nn.shape[0] - 1), np.clip((xs / hS).astype(int), 0, A2Nn.shape[1] - 1)]
    return np.where(r > 0, 1, np.where(gg > 0, 2, a))
n3b = {}
for sf_ in K['sonderflaechen']:
    gx0, gy0, gx1, gy1 = sf_['grund']; art = {q[0]: q[1] for q in sf_['seiten']}; abw = []
    for seite in ('Nord', 'Ost', 'Süd', 'West'):
        if art.get(seite) not in ('bestehend', 'neu'): continue
        laengs = np.arange((gx0 if seite in ('Nord', 'Süd') else gy0) + 1.5, (gx1 if seite in ('Nord', 'Süd') else gy1) - 1.5, .5)
        xm, ym = ((gx0 + gx1) / 2, kante_ := {'Nord': gy0, 'Süd': gy1, 'West': gx0, 'Ost': gx1}[seite]) if seite in ('Nord', 'Süd') else ({'Nord': gy0, 'Süd': gy1, 'West': gx0, 'Ost': gx1}[seite], (gy0 + gy1) / 2)
        fussg = map_coordinates(g['_R'], [[ym / hS - .5], [xm / hS - .5]], order=1)[0] < -FREI_U / M      # Seite ohne Fahrbahn in der Nähe: die Sonderfläche bestimmt die Kante
        quer = np.arange(-1.0, 3.0, .02); kante = {'Nord': gy0, 'Süd': gy1, 'West': gx0, 'Ost': gx1}[seite]; rich = 1 if seite in ('Süd', 'Ost') else -1
        for l_ in laengs:
            q_ = kante + rich * quer
            xs, ys = (np.full_like(q_, l_), q_) if seite in ('Nord', 'Süd') else (q_, np.full_like(q_, l_))
            c_ = farbe(xs, ys); aus_ = np.nonzero(c_ != 39)[0]
            if len(aus_) and aus_[0] > 0: abw.append((abs(quer[aus_[0]]), seite, float(l_), bool(fussg)))       # nur, wo die Fläche innen anfängt (sonst Fahrbahn oder Zuschnitt)
    eig = [a_ for a_ in abw if a_[3]]; ban = [a_ for a_ in abw if not a_[3]]
    n3b[sf_['n']] = dict(eigene_kante_m=round(max(eig)[0], 2) if eig else None, wo=max(eig)[1:3] if eig else None, bandkante_m=round(max(ban)[0], 2) if ban else None)
print('N3b Straßenseiten der Sonderflächen, größte Abweichung von der geraden Kante (m):', json.dumps(n3b, ensure_ascii=False))
print('N2b Kerben (Gehweg in einer Fläche): %.1f m²; Stellen %s' % (n2['kerben_m2'], json.dumps(_stellen(kerbe, 6))))
ok = n1['neu_m2'] <= 5 and all(isinstance(v, dict) and not v['zu_weit'] for v in n3.values()) and all(v['eigene_kante_m'] is None or v['eigene_kante_m'] <= .15 for v in n3b.values())
print('N0 Vielecke:', json.dumps(n0, ensure_ascii=False))
print('N1 Nähte (Flächenfarbe ohne Fläche):', json.dumps(n1, ensure_ascii=False)); print('   Stellen (x, y, m²):', json.dumps(_stellen(naht_neu, 8)))
print('N2 Gehweg und Fahrbahn:', json.dumps(n2, ensure_ascii=False)); print('   Stellen (x, y, m²):', json.dumps(n2_stellen))
print('N3 Sonderflächen gerade:'); [print('   %-20s %s' % (k, v)) for k, v in n3.items()]
print('ERGEBNIS: %s' % ('ok' if ok else 'FEHLER'))
np.save('/tmp/pruef_boden_neu.npy', NEU.astype(np.uint8)); np.save('/tmp/pruef_boden_alt.npy', ALT.astype(np.uint8))
sys.exit(0 if ok else 1)
