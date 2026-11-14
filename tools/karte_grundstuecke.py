#!/usr/bin/env python3
# THE BLOCK – G6 Grundstücke (Bauzettel „Generator mit Erdbau“, Schritt 3; Okay 14.11.2026, 11:41; neu gefasst nach dem zweiten Prüfer, Lauf 11:50–11:58).
# Liest block.json und arten.json (G5), schreibt art/karte2/grundstuecke.json – ändert die Karte nicht.
# Grenzen liegen auf Feldkanten (ein Grundstück ist eine Menge von Feldern): nur dort darf der Erdbau später eine senkrechte Stufe setzen.
# Raster der Polygone wie stadtgen (karte_arten.raster: 4-fach, Feldmitte) – deckt sich genau mit den Hausfeldern T==5 (Fehler F38).
# Grundstücke liegen nur auf Blockfeldern (nie auf Fahrbahn, Gehweg, Brücke, Wasser).
# Regeln, in dieser Reihenfolge (früher = Vorrang):
#   1 kaufbare Grundstücke der Karte (G1–G6) genau nach ihrem Polygon, das Kesselhaus gehört zu G1; danach gesperrt (geben nichts ab, bekommen nichts dazu)
#   2 Sonderbauten (Rathaus, Wache, Tankstelle, Klinik, Club, Supermärkte, …): Bau und Hof zusammen ein Grundstück
#   3 innerhalb der Werksmauer: ein Grundstück „Werk“
#   4 Hausgrundstücke als Streifen: jedes Hinterhof- oder Vorgartenfeld gehört dem Vorderhaus, dessen Straßenfront ihm am nächsten liegt.
#     Vorderhaus = echtes Wohn- oder Geschäftshaus; Hinterhäuser und Schuppen gehören zum Grundstück, in dem sie stehen. Häuser ohne Front: ein Feld um die Wände.
#   5 Werksgelände, Lagerplatz, Betriebshof: je zusammenhängende Fläche ein Betriebsgrundstück, mit allen Gebäuden, die sie berühren (ganz).
#     Platz und Parkplatz: öffentlich. Brache: je Fläche eines. Übrige Gebäude: an das angrenzende Grundstück, sonst ein eigenes.
#   6 Wachsen (nur zusammenhängend, Feld für Feld): kleine Wiesenreste im Block (bis 12 Felder weit) und Kleinbauten/Anlagen gehen ans Nachbargrundstück.
#     Öffentlich bleiben: benannte Orte (Parks, Sportplätze), Ufer (3 Felder am Wasser), Wiesen ab 1.500 Feldern.
#   7 jedes echte Gebäude ganz in ein Grundstück (das mit dem größten Teil); das Feld vor der Tür gehört zum Grundstück des Hauses
#   8 aufräumen: Splitter (unter 4 Felder oder nirgends 2 Felder dick, ohne Gebäude) und abgetrennte Nebenteile gehen ans Nachbargrundstück
# Selbstprüfung: siehe Ausgabe (a bis h). Aufruf: python3 tools/karte_grundstuecke.py
import sys, os, json, collections
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'tools')
import karte_arten as KA

KREUZ = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)


def entpacke(r, W, H, dt=np.uint8):
    a = np.zeros(W * H, dt); i = 0
    for k in range(0, len(r), 2): a[i:i + r[k + 1]] = r[k]; i += r[k + 1]
    return a.reshape(H, W)


def wachsen(P, ziel, schritte, gesperrt=(), lab=None):
    """Zusammenhängend wachsen: Felder in `ziel` ohne Grundstück übernehmen Schritt für Schritt das Grundstück eines Nachbarfelds (4er-Nachbarschaft).
    Gesperrte Grundstücke geben nichts weiter. Mit `lab` nur innerhalb desselben Blocks."""
    sperr = np.zeros(P.max() + 1, bool); sperr[list(gesperrt)] = True
    for _ in range(schritte):
        frei = ziel & (P == 0)
        if not frei.any(): break
        Q = np.where(sperr[P], 0, P); neu = np.zeros_like(P)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            q = np.roll(np.roll(Q, dy, 0), dx, 1)
            if lab is not None: q = np.where(np.roll(np.roll(lab, dy, 0), dx, 1) == lab, q, 0)
            neu = np.where((neu == 0) & (q > 0), q, neu)
        s = frei & (neu > 0)
        if not s.any(): break
        P[s] = neu[s]
    return P


def mauern(B, H, W):
    """Alle Mauerlinien der Karte als Felder (Werksmauer mit Lücke am Tor, block.werk.mauern). 8er-Linie: ein Weg in 4er-Nachbarschaft kommt nicht durch."""
    m = np.zeros((H, W), np.uint8); W_ = B['werk']
    linien = ([W_['mauer']['p']] if W_.get('mauer', {}).get('p') else []) + [x['p'] for x in W_.get('mauern', []) if x.get('p')]
    for L in linien: cv2.polylines(m, [np.floor(np.array(L, float)).astype(np.int32)], False, 1, 1, cv2.LINE_8)
    return m > 0


def mit_kern(P):
    """Grundstücke mit mindestens einem Feld, dessen 8 Nachbarn alle zum selben Grundstück gehören (3×3-Kern; Nachprüfung des zweiten Prüfers)."""
    c = P[1:-1, 1:-1]; ok = c > 0
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy or dx: ok &= P[1 + dy:P.shape[0] - 1 + dy, 1 + dx:P.shape[1] - 1 + dx] == c
    return set(np.unique(c[ok]).tolist()) - {0}


def main():
    B = json.load(open('art/karte2/block.json')); AR = json.load(open('art/karte2/arten.json')); W, H = B['w'], B['h']
    T = entpacke(B['t'], W, H); A = entpacke(AR['rle'], W, H); KL = {int(k): v for k, v in AR['bauten'].items()}
    G = {g['nr']: g for g in B['gebaeude']}
    R = KA.raster
    def maske(Pp): m = np.zeros((H, W), np.uint8); R(Pp, 1, m); return m > 0
    strasse = np.isin(T, (1, 2, 9)); blk = ~np.isin(T, (1, 2, 4, 9)); lab, nb = ndi.label(blk)
    P = np.zeros((H, W), np.int32); info = {}; nid = [0]
    def neu(art, **kw):
        nid[0] += 1; info[nid[0]] = dict(id=nid[0], art=art, **kw); return nid[0]
    echt = [h['nr'] for h in B['haus'] if KL.get(h['nr'], {}).get('klasse') == 'gebaeude']
    geb = np.zeros((H, W), np.int32)                       # echte Gebäude, Wert nr+1
    zahl = np.zeros((H, W), np.int16); eig = {}
    for h in B['haus']:
        if h['nr'] in echt: m = maske(h['p']); eig[h['nr']] = m; zahl += m; geb[m] = h['nr'] + 1
    allein = zahl == 1                                       # Felder, die nur einem Grundriss gehören (sonst gemeinsame Wand)
    # 1 kaufbare Grundstücke
    kauf = []; kauf_soll = {}; maske_poly = {}
    for g in B['grundstuecke']:
        s = maske(g['f']) & blk & (P == 0)
        if s.any(): i_ = neu('kaufbar', name=g['n'], kennung=g['id']); P[s] = i_; kauf.append(i_); kauf_soll[i_] = s.copy(); maske_poly[i_] = s.copy()
    g1 = next((v['id'] for v in info.values() if v.get('kennung') == 'G1'), None)
    if g1:
        for h in B['haus']:
            if G.get(h['nr'], {}).get('art') == 'kesselhaus': s = maske(h['p']) & blk & (P == 0); P[s] = g1; kauf_soll[g1] |= s
    frei = lambda: (P == 0) & blk
    # 1b Zufahrt (Entscheidung 14.11., 12:30): jedes kaufbare Grundstück ohne Rand an Gehweg/Straße bekommt einen Streifen von 2 Feldern (6 m)
    #    bis zum Gehweg, auf dem kürzesten Weg über freie Felder – nie durch Gebäude, Sonderbauten oder andere kaufbare. block.json bleibt unverändert.
    sonder_m = np.zeros((H, W), bool)
    for sb in B['sonderbauten']:
        sonder_m |= maske(sb['bau']) | (maske(sb['hof']) if sb.get('hof') else False)
    am_weg = ndi.binary_dilation(strasse, KREUZ) & blk
    mauer_m = mauern(B, H, W)                                  # Werksmauer (Lücke = Tor) und alle übrigen Mauern: keine Zufahrt hindurch
    erlaubt = blk & (geb == 0) & ~sonder_m & (T != 4) & ~mauer_m
    zufahrt = {}
    for i_ in kauf:
        m = P == i_
        if (m & am_weg).any(): continue
        # Suche über 2×2-Blöcke (Anker = linke obere Ecke): jede Zufahrt ist überall 2 Felder (6 m) breit und schließt mit ganzer Seite an
        ok = erlaubt & (P == 0); A2 = np.zeros((H, W), bool); A2[:-1, :-1] = ok[:-1, :-1] & ok[1:, :-1] & ok[:-1, 1:] & ok[1:, 1:]
        def seite(M):                                           # 2×2-Block, dessen eine ganze Seite außen an M grenzt
            r = np.zeros((H, W), bool)
            r[1:-1, :-1] |= M[:-2, :-1] & M[:-2, 1:]           # oben
            r[:-2, :-1] |= M[2:, :-1] & M[2:, 1:]              # unten
            r[:-1, 1:-1] |= M[:-1, :-2] & M[1:, :-2]           # links
            r[:-1, :-2] |= M[:-1, 2:] & M[1:, 2:]              # rechts
            return r
        def innen(M):                                           # 2×2-Block, dessen eine ganze Seite in M liegt
            r = np.zeros((H, W), bool)
            r[:-1, :-1] = (M[:-1, :-1] & M[:-1, 1:]) | (M[1:, :-1] & M[1:, 1:]) | (M[:-1, :-1] & M[1:, :-1]) | (M[:-1, 1:] & M[1:, 1:])
            return r
        start = A2 & seite(m); ziel_m = A2 & innen(am_weg)
        vor = np.full((H, W), -1, np.int64); q = collections.deque(); ziel = None
        for y, x in zip(*np.nonzero(start)):
            vor[y, x] = -2; q.append((y, x))
            if ziel_m[y, x]: ziel = (y, x); break
        while q and ziel is None:
            y, x = q.popleft()
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and vor[yy, xx] == -1 and A2[yy, xx]:
                    vor[yy, xx] = y * W + x; q.append((yy, xx))
                    if ziel_m[yy, xx]: ziel = (yy, xx); break
        if ziel is None: zufahrt[i_] = None; continue
        breit = np.zeros((H, W), bool); y, x = ziel; laenge = 0
        while True:
            breit[y:y + 2, x:x + 2] = True; laenge += 1
            if vor[y, x] == -2: break
            y, x = divmod(int(vor[y, x]), W)
        P[breit] = i_; kauf_soll[i_] |= breit; zufahrt[i_] = laenge
    # 2 Sonderbauten
    for sb in B['sonderbauten']:
        m = maske(sb['bau']) | (maske(sb['hof']) if sb.get('hof') else False)
        s = m & frei()
        if s.sum() >= 4:
            i_ = neu('sonderbau', name=sb['n'], sonder=sb['s']); P[s] = i_
            for n in set(geb[s].tolist()) - {0}:                    # Gebäude, die zur Hälfte im Sonderbau liegen, ganz dazu
                e = eig[n - 1] & allein
                if (P[e] == i_).mean() >= .5: P[e & frei()] = i_
    P = wachsen(P, (A == 8) & frei(), 6, kauf, lab)          # Betriebshof-Reste neben einem Sonderbau gehören zum Sonderbau
    # 3 Werk
    mp = B['werk'].get('mauer', {}).get('p')
    if mp:
        s = maske(mp) & frei()
        if s.any(): P[s] = neu('werk', name=B['werk'].get('n', 'Werk'))
    # 4 Hausgrundstücke als Streifen
    wohnart = {'altbau', 'kern', 'einfach', 'mitte', 'platte', 'besetzt', 'club'}
    vorder = [n for n in echt if G[n]['art'] in wohnart or (G[n]['art'] not in ('hinterhaus', 'schuppen') and G[n]['viertel'] not in ('Hafen', 'Werk')
              and KL[n]['art'] not in KA.WERK)]
    gv = np.zeros((H, W), np.int32)
    for n in vorder: gv[eig[n] & (P == 0)] = n + 1
    dh, (ji, ii) = ndi.distance_transform_edt(gv == 0, return_indices=True)
    nah = gv[ji, ii]; gleich = lab[ji, ii] == lab
    front = blk & ndi.binary_dilation(strasse) & gleich & (dh <= 8)
    fo = np.where(front, nah, 0)
    _, (jf, if_) = ndi.distance_transform_edt(fo == 0, return_indices=True)
    streifen = fo[jf, if_]; streifen_ok = (lab[jf, if_] == lab) & (streifen > 0)
    mit_front = np.zeros(gv.max() + 2, bool); mit_front[np.unique(fo[fo > 0])] = True
    zu = np.where(streifen_ok & ~((dh <= 1.5) & ~mit_front[nah]) & (gv == 0), streifen, nah)
    flaeche = (np.isin(A, (1, 2)) | (gv > 0)) & frei() & gleich
    hp = {}
    for n in sorted(set(zu[flaeche].tolist()) - {0}): hp[n] = neu('haus')
    hmap = np.zeros(gv.max() + 2, np.int32)
    for n, i_ in hp.items(): hmap[n] = i_
    P[flaeche] = hmap[zu[flaeche]]
    # 5 Betrieb, öffentlich, Brache – je zusammenhängende Fläche, mit ganzen Gebäuden
    for arten, art in (((4, 5, 8), 'betrieb'), ((3, 7), 'oeffentlich'), ((6,), 'brache')):
        m = np.isin(A, arten) & frei()
        if art == 'betrieb':
            for n in set(geb[ndi.binary_dilation(m) & (geb > 0)].tolist()) - {0}: m |= eig[n - 1] & frei()
        st, ns = ndi.label(m)
        for k_ in range(1, ns + 1):
            s = st == k_
            if s.sum() < 4: continue
            gi = sorted(set(geb[s].tolist()) - {0})
            if art == 'betrieb' and s.sum() * 9 > 15000 and len(gi) >= 2:
                # große Betriebsflächen (über 1,5 ha) je Gebäude teilen: jede Halle mit ihrem Hof (Pachtfläche), Feld zum nächsten Gebäude
                gg = np.where(s, geb, 0); _, (jy, ix) = ndi.distance_transform_edt(gg == 0, return_indices=True)
                for n in gi: P[s & (gg[jy, ix] == n)] = neu(art)
            else: P[s] = neu(art)
    rest = (geb > 0) & frei()
    P = wachsen(P, rest, 60, kauf, lab)                       # übrige Gebäude ans angrenzende Grundstück …
    for n in echt:                                            # … sonst ein eigenes
        s = eig[n] & frei()
        if s.sum() >= 2: P[s] = neu('betrieb' if G[n]['viertel'] in ('Hafen', 'Werk') or KL[n]['art'] in KA.WERK else 'haus')
    # 6 Wachsen: Wiesenreste, Kleinbauten und Anlagen
    orte_m = np.zeros((H, W), bool)
    for o in B['orte']:
        if o.get('p') and len(o['p']) >= 3: orte_m |= maske(o['p'])
    ufer = ndi.binary_dilation(T == 4, iterations=3)
    # Wiese um Plattenbauten bleibt öffentlich (Entscheidung 14.11., 12:30): Wiesenflächen, die an ein Plattenbau-Grundstück grenzen, wachsen nicht an
    platte = np.zeros((H, W), bool)
    for n in echt:
        if G[n]['art'] == 'platte': platte |= eig[n]
    platte_p = np.isin(P, np.unique(P[platte & (P > 0)]))
    wl, nw = ndi.label((T == 3) & frei())
    an_platte = np.zeros(nw + 1, bool); an_platte[np.unique(wl[ndi.binary_dilation(platte_p | platte, iterations=2) & (wl > 0)])] = True; an_platte[0] = False
    wl[an_platte[wl]] = 0
    gr = np.zeros(nw + 1); gr[1:] = ndi.sum(np.ones_like(wl), wl, np.arange(1, nw + 1))
    vor = int(((T == 3) & (P > 0)).sum())
    P = wachsen(P, (wl > 0) & (gr[wl] < 1500) & ~orte_m & ~ufer, 12, kauf, lab)
    wiese_dazu = int(((T == 3) & (P > 0)).sum()) - vor
    kl = np.zeros((H, W), bool)
    for h in B['haus']:
        if KL.get(h['nr'], {}).get('klasse') in ('kleinbau', 'anlage'): kl |= maske(h['p'])
    vor = int((kl & (P > 0)).sum()); P = wachsen(P, kl & blk, 6, kauf, lab); klein_dazu = int((kl & (P > 0)).sum()) - vor
    # 7 Gebäude ganz in ein Grundstück; Türfeld zum Haus
    ks = np.zeros(P.max() + 1 + 10000, bool); ks[kauf] = True
    for n, m in eig.items():
        e = m & allein & blk & ~ks[P]; v = P[e]; v = v[v > 0]
        if len(v): P[e] = np.bincount(v).argmax()
    # 7b Traufstreifen: ein Feld um jedes Gebäude gehört zu seinem Grundstück, wo es noch frei ist (Wiese, Sand) – so liegt die Tür im
    #    eigenen Grundstück, und der Erdbau setzt keine Stufe direkt an die Wand (Nachprüfung des zweiten Prüfers: Plattenbauten nur Grundriss)
    Q = np.where(geb > 0, P, 0); Q[ks[Q]] = 0
    nahQ = ndi.grey_dilation(Q, footprint=np.ones((3, 3), bool))
    s = frei() & (nahQ > 0) & ndi.binary_dilation(geb > 0, structure=np.ones((3, 3), bool)); trauf = int(s.sum()); P[s] = nahQ[s]
    # 7c Vorplatz: vor jeder Tür, die nicht an Straße/Gehweg oder auf einen öffentlichen Platz geht, 3 Felder breit und 2 tief im eigenen
    #    Grundstück (z. B. Hinterhaus, dessen Hof die Streifen dem Nachbarn gegeben hatten). Nicht aus kaufbaren, Sonderbau- und Werksgrundstücken.
    tuer_um = 0; fest = np.zeros(nid[0] + 1, bool); fest[kauf] = True
    for i_, v in info.items():
        if v['art'] in ('sonderbau', 'werk', 'oeffentlich'): fest[i_] = True
    for n in echt:
        e = G[n].get('eingang') or {}; x, y = e.get('x'), e.get('y'); ax, ay = e.get('ax', 0), e.get('ay', 0)
        if x is None or not (2 <= x < W - 2 and 2 <= y < H - 2) or not blk[y, x]: continue
        if P[y, x] and info[P[y, x]]['art'] == 'oeffentlich': continue
        v = P[eig[n] & allein]; v = v[v > 0]
        if not len(v): continue
        soll = np.bincount(v).argmax()
        if any(strasse[y + dy, x + dx] for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))):      # Tür am Gehweg: nur das Türfeld selbst
            if P[y, x] not in (0, soll) and not fest[P[y, x]]: P[y, x] = soll; tuer_um += 1
            continue
        if fest[soll] and info[soll]['art'] == 'kaufbar': continue
        for k in (0, 1):
            for j in (-1, 0, 1):
                xx, yy = x + ax * k + (-ay) * j, y + ay * k + ax * j
                if 0 <= xx < W and 0 <= yy < H and blk[yy, xx] and geb[yy, xx] == 0 and P[yy, xx] != soll and not fest[P[yy, xx]]:
                    P[yy, xx] = soll; tuer_um += 1
    # 8 aufräumen: Splitter und Nebenteile (Gebäudefelder bleiben, kaufbare bleiben)
    for runde in range(3):
        ks = np.zeros(nid[0] + 1, bool); ks[kauf] = True
        fz = np.bincount(P.ravel(), minlength=nid[0] + 1)
        dick = np.zeros(nid[0] + 1, bool); dick[list(mit_kern(P))] = True        # dünn = kein 3×3-Kern
        mitgeb = np.zeros(nid[0] + 1, bool); mitgeb[np.unique(P[geb > 0])] = True
        weg = ((fz < 4) | ~dick) & ~mitgeb & ~ks; weg[0] = False
        loesen = weg[P]
        # Nebenteile: alles außer dem größten zusammenhängenden Teil
        for i_ in range(1, nid[0] + 1):
            if ks[i_] or fz[i_] == 0: continue
            sl = ndi.find_objects((P == i_).astype(np.int32))
            if not sl or sl[0] is None: continue
            y0, y1, x0, x1 = sl[0][0].start, sl[0][0].stop, sl[0][1].start, sl[0][1].stop
            tl, tn = ndi.label(P[y0:y1, x0:x1] == i_)
            if tn > 1:
                grs = ndi.sum(np.ones_like(tl), tl, np.arange(1, tn + 1))
                gb = ndi.sum((geb[y0:y1, x0:x1] > 0).astype(np.int32), tl, np.arange(1, tn + 1))
                k = 1 + int(np.argmax(gb if gb.max() > 0 else grs))       # es bleibt der Teil mit dem Gebäude, sonst der größte
                loesen[y0:y1, x0:x1] |= (tl > 0) & (tl != k)
        if not loesen.any(): break
        ziel = loesen.copy(); P[ziel] = 0
        P = wachsen(P, ziel, 40, kauf, lab)
    # Hoffelder, die noch frei sind, ans Nachbargrundstück (zusammenhängend); Gebäude, die dabei frei geblieben sind, bekommen ein eigenes
    P = wachsen(P, (T == 8) & blk, 20, kauf, lab)
    for n in echt:
        s = eig[n] & frei()
        if s.sum() >= 2: P[s] = neu('betrieb' if G[n]['viertel'] in ('Hafen', 'Werk') or KL[n]['art'] in KA.WERK else 'haus')
    P[~blk] = 0
    # Höfe, die danach noch frei sind (Wohnhöfe zwischen den Plattenbau-Zeilen, seit die Wiese dort öffentlich ist): je Fläche ein öffentliches
    # Grundstück, damit der Erdbau sie als Fläche formt
    hl, hn = ndi.label((T == 8) & frei())
    for k_ in range(1, hn + 1):
        s = hl == k_
        if s.sum() >= 10: P[s] = neu('oeffentlich', name='Wohnhof' if (ndi.binary_dilation(s, iterations=10) & platte).any() else None)
    # leere streichen, Nummern lückenlos
    da = np.unique(P[P > 0]); nn = np.zeros(nid[0] + 1, np.int32); nn[da] = np.arange(1, len(da) + 1)
    P = nn[P]; info = {int(nn[i_]): dict(v, id=int(nn[i_])) for i_, v in info.items() if nn[i_]}
    kauf = [int(nn[i_]) for i_ in kauf if nn[i_]]; kauf_soll = {int(nn[i_]): m for i_, m in kauf_soll.items() if nn[i_]}; N = len(da)
    maske_poly = {int(nn[i_]): m for i_, m in maske_poly.items() if nn[i_]}; zufahrt = {int(nn[i_]): v for i_, v in zufahrt.items() if nn[i_]}
    # Beschriftung: Hauptgebäude je Grundstück (nach dem Aufräumen)
    for i_, v in info.items(): v.pop('haus', None); v.pop('haus_art', None)
    haupt = collections.defaultdict(collections.Counter)
    for n, m in eig.items():
        for p_, c_ in zip(*np.unique(P[m & allein], return_counts=True)):
            if p_: haupt[int(p_)][n] += int(c_)
    for i_, c_ in haupt.items():
        vd = [(k, v) for k, v in c_.most_common() if G[k]['art'] not in ('hinterhaus', 'schuppen')]
        n = (vd or c_.most_common())[0][0]; info[i_].update(haus=n, haus_art=G[n]['art'], viertel=G[n]['viertel'], gebaeude=sorted(c_))
    # ---------------- Selbstprüfung ----------------
    print('Grundstücke (G6)')
    c = collections.Counter(v['art'] for v in info.values())
    print('  ' + ' · '.join('%s %d' % kv for kv in c.most_common()) + ' · zusammen %d' % N)
    fl = np.bincount(P.ravel(), minlength=N + 1) * 9
    for art in ('haus', 'sonderbau', 'betrieb', 'oeffentlich', 'brache', 'werk', 'kaufbar'):
        ids = [i_ for i_, v in info.items() if v['art'] == art]
        if ids: f = fl[ids]; print('  %-11s Fläche: Median %6.0f m² · kleinste %5.0f · größte %7.0f' % (art, np.median(f), f.min(), f.max()))
    print('  Wiesenreste in Grundstücke: %d Felder (%.1f ha) · Kleinbauten und Anlagen: %d Felder · Traufstreifen: %d Felder · Vorplatzfelder vor Türen: %d' % (wiese_dazu, wiese_dazu * 9 / 1e4, klein_dazu, trauf, tuer_um))
    print('Selbstprüfung:')
    fehl = 0
    # a) Gebäude
    ohne_f = 0; ohne_g = 0; geteilt = []
    for n, m in eig.items():
        e = m & allein; f0 = int((e & (P == 0)).sum())
        if f0: ohne_f += f0; ohne_g += 1
        u = set(P[e].tolist()) - {0}
        if len(u) > 1: geteilt.append((n, sorted(info[x]['art'] for x in u)))
    erl = [g for g in geteilt if 'kaufbar' in g[1]]
    print('  a) echte Gebäude mit Feldern ohne Grundstück: %d (%d Felder) · auf mehrere Grundstücke verteilt: %d, davon von einem kaufbaren Grundstück angeschnitten: %d %s (von %d; Raster deckt sich mit T==5)'
          % (ohne_g, ohne_f, len(geteilt), len(erl), [g[0] for g in erl], len(echt)))
    fehl += ohne_g + len(geteilt) - len(erl)
    # b) Blockgrenze (ohne Feld 0 auszublenden)
    ueber = sum(1 for i_ in range(1, N + 1) if len(set(lab[P == i_].tolist())) > 1)
    print('  b) Grundstücke über eine Blockgrenze: %d' % ueber); fehl += ueber
    # c) Zugang
    rand = ndi.binary_dilation(strasse) & ~strasse
    mit = set(P[rand].tolist()) - {0}; ohne_z = [i_ for i_ in info if i_ not in mit]
    cz = collections.Counter(info[i_]['art'] for i_ in ohne_z)
    rz = ndi.binary_dilation(strasse | ((P == 0) & blk)); zu_n = 0; zu_w = 0
    for i_ in ohne_z:
        m = P == i_; r_ = ndi.binary_dilation(m, KREUZ) & ~m
        if any(x in mit for x in set(P[r_].tolist()) - {0, i_}): zu_n += 1
        elif ((P[r_] == 0) & blk[r_]).any(): zu_w += 1
    eing = len(ohne_z) - zu_n - zu_w
    print('  c) Grundstücke ohne Rand an Gehweg oder Straße: %d (%s): über ein Nachbargrundstück erreichbar %d, über Wiese/Sand %d, eingeschlossen %d'
          % (len(ohne_z), ', '.join('%s %d' % kv for kv in cz.most_common()), zu_n, zu_w, eing)); fehl += eing
    # d) auf Straße, Gehweg, Brücke, Wasser
    d_ = int(((P > 0) & ~blk).sum()); print('  d) Grundstücksfelder auf Fahrbahn, Gehweg, Brücke oder Wasser: %d' % d_); fehl += d_
    # e) Teile je Grundstück
    mehr = 0
    for sl_i, sl in enumerate(ndi.find_objects(P), 1):
        if sl is None: continue
        if ndi.label(P[sl] == sl_i)[1] > 1: mehr += 1
    print('  e) Grundstücke aus mehr als einem Teil (4er-Nachbarschaft): %d' % mehr); fehl += mehr
    # f) Türfeld
    tf = collections.Counter(); bsp = []
    for n in echt:
        e = G[n].get('eingang') or {}; x, y = e.get('x'), e.get('y')
        if x is None or not (0 <= x < W and 0 <= y < H): continue
        if strasse[y, x] or not blk[y, x]: tf['auf dem Gehweg'] += 1; continue
        if P[y, x] and info[P[y, x]]['art'] == 'oeffentlich': tf['auf öffentlichen Platz'] += 1; continue
        v = P[eig[n] & allein]; v = v[v > 0]
        if not len(v): continue
        so = np.bincount(v).argmax()
        am = any(strasse[y + dy, x + dx] for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)))
        if am and P[y, x] in (0, so): tf['am Gehweg, Türfeld eigen oder frei'] += 1
        elif P[y, x] == so:
            if any(P[y + dy, x + dx] == so and geb[y + dy, x + dx] == 0 for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))): tf['im eigenen Grundstück'] += 1
            else: tf['im eigenen Grundstück, aber als Ausbuchtung von einem Feld'] += 1; bsp.append((n, x, y))
        elif P[y, x] == 0: tf['auf Fläche ohne Grundstück (Park, Platz)'] += 1
        else: tf['auf fremdem Grundstück'] += 1; bsp.append((n, x, y))
    print('  f) Türen: %s%s' % (' · '.join('%s %d' % kv for kv in tf.most_common()), (' – Beispiele ' + str(bsp[:5])) if bsp else ''))
    fehl += tf['auf fremdem Grundstück'] + tf['im eigenen Grundstück, aber als Ausbuchtung von einem Feld']
    # g) kaufbar = Polygon
    kg = [info[i_]['kennung'] for i_ in kauf if not np.array_equal(P == i_, kauf_soll[i_])]
    print('  g) kaufbare Grundstücke anders als Polygon + Zufahrt: %d %s' % (len(kg), kg)); fehl += len(kg)
    ohne_weg = [info[i_]['kennung'] for i_ in kauf if not ((P == i_) & am_weg).any()]
    zf = np.zeros((H, W), bool)
    for i_ in kauf: zf |= (P == i_) & ~maske_poly[i_]
    q2 = np.zeros((H, W), bool); Pk = np.where(zf | np.isin(P, kauf), P, 0)
    blk2 = (Pk[:-1, :-1] > 0) & (Pk[:-1, :-1] == Pk[1:, :-1]) & (Pk[:-1, :-1] == Pk[:-1, 1:]) & (Pk[:-1, :-1] == Pk[1:, 1:])
    for dy in (0, 1):
        for dx in (0, 1): q2[dy:H - 1 + dy, dx:W - 1 + dx] |= blk2
    schmal = int((zf & ~q2).sum()); durch_mauer = int((zf & mauern(B, H, W)).sum())
    print('  g3) Zufahrtsfelder nicht in einem 2×2-Block des Grundstücks (schmaler als 6 m): %d · Zufahrtsfelder auf einer Mauer: %d' % (schmal, durch_mauer)); fehl += schmal + durch_mauer
    print('  g2) Zufahrt: %s · kaufbare ohne Rand an Gehweg/Straße: %d %s' % (', '.join('%s %s' % (info[i_]['kennung'], 'schon am Gehweg' if i_ not in zufahrt else ('kein Weg gefunden' if zufahrt[i_] is None else '%d m lang' % (zufahrt[i_] * 3))) for i_ in kauf), len(ohne_weg), ohne_weg))
    fehl += len(ohne_weg)
    pl = [i_ for i_, v in info.items() if v.get('haus_art') == 'platte']
    wp = int(((T == 3) & np.isin(P, pl)).sum())
    print('  i) Wiese in Plattenbau-Grundstücken: %d Felder (%.1f ha; nur Traufstreifen und Vorplatz) · Plattenbau-Grundstücke: %d' % (wp, wp * 9 / 1e4, len(pl)))
    # h) Hoffelder ohne Grundstück, dünne Grundstücke
    bg = np.bincount(lab.ravel()); insel = (bg[lab] < 10) & blk
    damm = np.zeros((H, W), bool)
    for h in B['haus']:
        if KL.get(h['nr'], {}).get('klasse') == 'bauwerk': damm |= maske(h['p'])
    insel |= ndi.binary_dilation(damm, iterations=2)                   # Taschen zwischen Bahndamm und Gehweg: Bahngelände
    hof0 = int(((T == 8) & (P == 0) & ~insel).sum()); hof_insel = int(((T == 8) & (P == 0) & insel).sum())
    duenn = sorted(set(range(1, N + 1)) - mit_kern(P))
    print('  h) Hoffelder ohne Grundstück: %d (dazu %d am Bahndamm oder auf Inselchen unter 10 Feldern – Bahngelände, öffentlich) · Grundstücke ohne 3×3-Kern (dünn): %d %s' % (hof0, hof_insel, len(duenn), [(i_, info[i_]['art']) for i_ in duenn[:6]]))
    fehl += hof0 + len(duenn)
    print('  Ergebnis: %s' % ('in Ordnung' if fehl == 0 else '%d Befunde' % fehl))
    json.dump(dict(rle=KA.rle(P.astype(np.int32)), grundstuecke=list(info.values())), open('art/karte2/grundstuecke.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('geschrieben: art/karte2/grundstuecke.json')
    bild(T, P, geb, info, insel, mauern(B, H, W))


FARBE = {'haus': (236, 150, 110), 'sonderbau': (215, 80, 80), 'betrieb': (160, 120, 200), 'oeffentlich': (240, 210, 70), 'brache': (185, 175, 150),
         'werk': (70, 110, 180), 'kaufbar': (80, 170, 80)}
NAMEN = {'haus': 'Hausgrundstück', 'sonderbau': 'Sonderbau mit Hof (Wache, Rathaus …)', 'betrieb': 'Betrieb, Hafen', 'oeffentlich': 'öffentlich (Platz, Parkplatz)',
         'brache': 'Brache', 'werk': 'Werk', 'kaufbar': 'kaufbar (G1–G6)'}


def bild(T, P, geb, info, bahn, mauer=None):
    H, W = T.shape; rng = np.random.RandomState(7)
    pal = np.zeros((P.max() + 1, 3), np.uint8)
    for i_, v in info.items(): pal[i_] = np.clip(np.array(FARBE[v['art']], float) * rng.uniform(.88, 1.1), 0, 255)   # nur heller/dunkler
    px = np.zeros((H, W, 3), np.uint8); px[:] = (255, 255, 255)
    px[T == 3] = (205, 220, 185); px[T == 14] = (230, 220, 180); px[T == 4] = (160, 190, 215); px[np.isin(T, (1, 9))] = (120, 120, 120); px[T == 2] = (175, 175, 175)
    px[((T == 5) | ((T == 8) & bahn)) & (P == 0)] = (110, 95, 80)                                          # Bahndamm, Buden auf öffentlichem Grund
    m = P > 0; px[m] = pal[P[m]]
    px[geb > 0] = (np.array(px[geb > 0], int) * .5).astype(np.uint8)
    if mauer is not None: px[mauer] = (20, 20, 20)
    F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
    teile = []
    for n, (x0, y0, x1, y1) in KA.AUSSCHNITTE.items():
        Z = 5; sub = np.repeat(np.repeat(px[y0:y1, x0:x1], Z, 0), Z, 1).copy(); Ps = P[y0:y1, x0:x1]
        v = np.nonzero(Ps[1:, :] != Ps[:-1, :]); h_ = np.nonzero(Ps[:, 1:] != Ps[:, :-1])
        for j, i in zip(*v): sub[(j + 1) * Z, i * Z:(i + 1) * Z] = 0
        for j, i in zip(*h_): sub[j * Z:(j + 1) * Z, (i + 1) * Z] = 0
        im = Image.fromarray(sub); d = ImageDraw.Draw(im)
        d.rectangle([6, 6, 420, 44], fill=(255, 255, 255), outline=(0, 0, 0)); d.text((14, 12), 'Vergrößerung: ' + n, fill=(0, 0, 0), font=F(22, True))
        im.thumbnail((1100, 700)); teile.append(im)
    g = px.copy()
    gr = np.zeros((H, W), bool); gr[1:, :] |= P[1:, :] != P[:-1, :]; gr[:, 1:] |= P[:, 1:] != P[:, :-1]; g[gr] = 0
    ges = Image.fromarray(g).resize((1100, 1100), Image.NEAREST)
    Bl = Image.new('RGB', (1560, 1240 + sum(t.size[1] + 20 for t in teile)), (255, 255, 255)); d = ImageDraw.Draw(Bl)
    d.text((20, 15), 'Schritt 3: Grundstücke – bitte prüfen', fill=(0, 0, 0), font=F(30, True))
    d.text((20, 58), 'Frage: Sehen die Grundstücke so aus, wie man es in echt erwarten würde?', fill=(60, 60, 60), font=F(22))
    Bl.paste(ges, (20, 100))
    x, y = 1140, 110; d.text((x, y), 'Legende', fill=(0, 0, 0), font=F(22, True)); y += 40
    for a, c in FARBE.items(): d.rectangle([x, y, x + 30, y + 24], fill=c, outline=(0, 0, 0)); d.text((x + 42, y), NAMEN[a], fill=(0, 0, 0), font=F(17)); y += 34
    d.rectangle([x, y, x + 30, y + 24], fill=tuple(int(v * .5) for v in FARBE['haus'])); d.text((x + 42, y), 'Gebäude (dunkel in der Farbe', fill=(0, 0, 0), font=F(17)); y += 22
    d.text((x + 42, y), 'seines Grundstücks)', fill=(0, 0, 0), font=F(17)); y += 34
    d.line([x, y + 12, x + 30, y + 12], fill=(0, 0, 0), width=3); d.text((x + 42, y), 'Grenze (auf Feldkanten)', fill=(0, 0, 0), font=F(17)); y += 34
    d.rectangle([x, y + 6, x + 30, y + 18], fill=(20, 20, 20)); d.text((x + 42, y), 'Mauer (Lücke = Tor)', fill=(0, 0, 0), font=F(17)); y += 44
    d.text((x, y), 'Kein Grundstück (öffentlich):', fill=(0, 0, 0), font=F(17, True)); y += 30
    for c, t in (((120, 120, 120), 'Fahrbahn, Brücke'), ((175, 175, 175), 'Gehweg, Pflasterplatz'), ((205, 220, 185), 'Park, Wiese, Ufer'), ((230, 220, 180), 'Sand'),
                 ((160, 190, 215), 'Wasser'), ((110, 95, 80), 'Bahndamm und -gelände, Bude'), ((255, 255, 255), 'Hof ohne Grundstück (Fehler)')):
        d.rectangle([x, y, x + 30, y + 24], fill=c, outline=(120, 120, 120)); d.text((x + 42, y), t, fill=(0, 0, 0), font=F(17)); y += 34
    y = 1220
    for t in teile: Bl.paste(t, (20, y)); y += t.size[1] + 20
    Bl.save('art/karte2/plan-grundstuecke-blatt.png')


if __name__ == '__main__': main()
