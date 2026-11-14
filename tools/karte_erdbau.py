#!/usr/bin/env python3
# THE BLOCK – G7/G8 Erdbau und Ausgabe (Bauzettel „Generator mit Erdbau“, Schritt 4; Okay 14.11.2026, 12:49 „Los.“).
# Liest block.json, hoehe.npy (Rohgelände, Eingabe – wird nie geschrieben), arten.json, grundstuecke.json.
# Schreibt art/karte2/hoehe_fertig.npy (Höhe je Feld, fertig), art/karte2/bauwerke.json (Brücken, Stützmauern, Kanten, Treppen, Häuser), art/karte2/erdbau_masken.npz.
# Ablauf:
#   1 Straßen, Brücken, Kreuzungen, Plätze, Wasser wie bisher (welt_gelaende.formen – dieselbe Rechnung wie die Welt), aber statt der Höfe-Schicht:
#   2 Erdbau je Grundstück: die freien Felder jedes Grundstücks (ohne Haus) bekommen eine Ebene mit höchstem Gefälle je Art (Hof 4 %, Betrieb/Werk 3 %,
#     öffentlich 4 %, Vorgarten 6 %). Benachbarte Grundstücke im selben Block teilen sich eine Ebene, solange sie das Rohgelände um höchstens TOL trifft
#     („eine Ebene je Hof, geteilt nur an Grundstücksgrenzen“). Ein einzelnes Grundstück, das allein mehr als TERR abweicht, wird in Terrassen geteilt
#     (Streifen quer zum Hang, Grenze auf Feldkanten, Mauer). Brache, Wiese, Park bleiben natürlich (Böschung 1 : 1,67 aus formen).
#   3 Kanten: Nachbarfelder mit mehr als STUFE Höhenunterschied werden senkrechte Kante (Mauer) – nur an einer Grenze: Grundstück, Straße, Terrasse, Wasser.
#     Kanten bis STUFE sind Rampen über ein Feld.
#   4 Treppen: jedes Grundstück und jede Tür muss von der Straße aus erreichbar sein (Schritte bis STUFE); sonst eine Treppe an der niedrigsten Kante.
#   5 Häuser: Fußboden bergseitig (H3: höchster Punkt unter dem Grundriss); liegt der Boden vor der Tür höher, folgt der Fußboden ihm.
# Selbstprüfung: siehe Ausgabe. Aufruf: python3 tools/karte_erdbau.py
import sys, os, json, hashlib, heapq, collections, math
import numpy as np
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'tools')
import karte_arten as KA, karte_grundstuecke as KG, welt_gelaende as WG

RANDGEWICHT = 10.0  # Gewicht der Straßenhöhe am Rand einer Fläche (die Fläche soll an die Straße anschließen)
TOL = 1.0          # m: eine gemeinsame Ebene darf das Rohgelände höchstens so weit verfehlen (Abtrag/Auftrag)
TERR = 1.5         # m: ab dieser Abweichung wird ein einzelnes Grundstück in Terrassen geteilt
STUFE = 0.6        # m: bis hier Rampe über ein Feld, darüber Mauer (Bauzettel Abschnitt 2)
GEFAELLE = dict(haus=.04, sonderbau=.04, betrieb=.03, werk=.03, oeffentlich=.04, kaufbar=.04)
VORGARTEN = .06
NISCHE = (2.8, 3.4)  # Mauerhöhen, die es nicht geben soll (bewegung.md)


def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]


def ebene(jj, ii, z, w, grenze):
    """Gewichtete Ausgleichsebene z = a + b·i + c·j, Gefälle höchstens `grenze` (m je m) – Neigung wird gekappt, dann die Höhe neu gemittelt."""
    A_ = np.c_[np.ones(len(jj)), ii, jj] * w[:, None]; k = np.linalg.lstsq(A_, z * w, rcond=None)[0]
    g = math.hypot(k[1], k[2]); gmax = grenze * 3.0                                    # je Feld (3 m)
    if g > gmax: k[1] *= gmax / g; k[2] *= gmax / g
    k[0] = np.sum(w * (z - k[1] * ii - k[2] * jj)) / np.sum(w)
    return k


def main():
    B = json.load(open('art/karte2/block.json')); W, H = B['w'], B['h']; M = B.get('massstab', 3)
    pr_roh = sha('art/karte2/hoehe.npy'); pr_block = sha('art/karte2/block.json')
    roh = np.load('art/karte2/hoehe.npy').astype(np.float32)
    T0 = KG.entpacke(B['t'], W, H); A = KG.entpacke(json.load(open('art/karte2/arten.json'))['rle'], W, H)
    GS = json.load(open('art/karte2/grundstuecke.json')); P = KG.entpacke(GS['rle'], W, H, np.int32); info = {g['id']: g for g in GS['grundstuecke']}
    KL = {int(k): v for k, v in json.load(open('art/karte2/arten.json'))['bauten'].items()}; G = {g['nr']: g for g in B['gebaeude']}
    geb = np.zeros((H, W), np.int32); eig = {}
    for h in B['haus']:
        if KL.get(h['nr'], {}).get('klasse') in ('gebaeude', 'anlage', 'kleinbau'):
            m = np.zeros((H, W), np.uint8); KA.raster(h['p'], 1, m); eig[h['nr']] = m > 0; geb[m > 0] = h['nr'] + 1
    blk = ~np.isin(T0, (1, 2, 4, 9)); lab, _ = ndi.label(blk)
    st = {}; gruppe = np.zeros((H, W), np.int32); terr_kante = np.zeros((H, W), np.uint8)

    def flaechen(c):
        hfest, fest, W4, unter = c['hfest'], c['fest'], c['W4'], c['unter']
        frei = (P > 0) & ~fest & ~W4 & (geb == 0) & ~unter
        brache = np.isin(P, [i for i, v in info.items() if v['art'] == 'brache'])
        frei &= ~brache
        # Einheiten: zusammenhängende freie Felder je Grundstück
        U = np.zeros((H, W), np.int32); einheit = {}; nu = 0
        for i_, sl in enumerate(ndi.find_objects(np.where(frei, P, 0)), 1):
            if sl is None: continue
            ul, un = ndi.label((P[sl] == i_) & frei[sl])
            for k_ in range(1, un + 1):
                nu += 1; U[sl][ul == k_] = nu
                art = info[i_]['art']; einheit[nu] = dict(gs=i_, art=art)
        st['einheiten'] = nu
        jj_all, ii_all = np.nonzero(U); uu = U[jj_all, ii_all]
        order = np.argsort(uu, kind='stable'); jj_all, ii_all, uu = jj_all[order], ii_all[order], uu[order]
        start = np.searchsorted(uu, np.arange(1, nu + 2))
        zellen = {u: (jj_all[start[u - 1]:start[u]], ii_all[start[u - 1]:start[u]]) for u in range(1, nu + 1)}
        # Rand: feste Nachbarfelder (Straße, Gehweg, Platz) mit ihrer Höhe – damit die Ebene an die Straße anschließt
        fest_rand = fest & ~W4
        def grenze_von(us):
            gs = [GEFAELLE.get(einheit[u]['art'], .04) for u in us]
            return min(gs)
        cache = {}
        def passe(us):
            key = tuple(sorted(us))
            if key in cache: return cache[key]
            jj = np.concatenate([zellen[u][0] for u in us]); ii = np.concatenate([zellen[u][1] for u in us])
            z = roh[jj, ii].astype(np.float64); w = np.ones(len(jj))
            # Vorgarten-Anteil: lockeres Gefälle nur, wenn die Gruppe ganz aus Vorgarten besteht
            gr = grenze_von(us)
            if np.all(A[jj, ii] == 2): gr = VORGARTEN
            # Randfelder der Straße mit Gewicht 4
            mk = np.zeros((H, W), bool); mk[jj, ii] = True
            j0, j1, i0, i1 = max(jj.min() - 1, 0), min(jj.max() + 2, H), max(ii.min() - 1, 0), min(ii.max() + 2, W)
            r = ndi.binary_dilation(mk[j0:j1, i0:i1], KG.KREUZ) & ~mk[j0:j1, i0:i1] & fest_rand[j0:j1, i0:i1]
            rj, ri = np.nonzero(r); rj += j0; ri += i0
            jj2 = np.r_[jj, rj]; ii2 = np.r_[ii, ri]; z2 = np.r_[z, hfest[rj, ri]]; w2 = np.r_[w, np.full(len(rj), RANDGEWICHT)]
            k = ebene(jj2.astype(float), ii2.astype(float), z2, w2, gr)
            hz = k[0] + k[1] * ii + k[2] * jj; dev = float(np.abs(hz - z).max()) if len(z) else 0.0
            rdev = float(np.abs(k[0] + k[1] * ri + k[2] * rj - hfest[rj, ri]).max()) if len(rj) else 0.0     # Abstand zur Straße am Rand (Zugang)
            cache[key] = (k, dev, gr, rdev); return cache[key]
        # Nachbarschaft der Einheiten im selben Block (4er)
        nach = collections.defaultdict(set)
        for a_, b_ in ((U[:, :-1], U[:, 1:]), (U[:-1, :], U[1:, :])):
            m = (a_ > 0) & (b_ > 0) & (a_ != b_)
            for x, y in set(zip(a_[m].tolist(), b_[m].tolist())): nach[x].add(y); nach[y].add(x)
        # Zusammenfassen (gierig, die besten Paare zuerst)
        grp = {u: frozenset([u]) for u in range(1, nu + 1)}; von = {u: u for u in range(1, nu + 1)}
        gnach = {u: set(nach[u]) for u in range(1, nu + 1)}
        heap = []
        def darf(a_, b_):
            # zusammen nur, wenn die gemeinsame Ebene das Rohgelände trifft und an der Straße nicht schlechter anschließt als die Teile (Zugang)
            _, d, _, rd = passe(list(grp[a_] | grp[b_])); r0 = max(passe(list(grp[a_]))[3], passe(list(grp[b_]))[3], STUFE)
            return d if (d <= TOL and rd <= r0 + 1e-6) else None
        for a_ in range(1, nu + 1):
            for b_ in gnach[a_]:
                if a_ < b_:
                    d = darf(a_, b_)
                    if d is not None: heapq.heappush(heap, (d, a_, b_))
        lebt = set(range(1, nu + 1)); zus = 0
        while heap:
            d, a_, b_ = heapq.heappop(heap)
            if a_ not in lebt or b_ not in lebt: continue
            neu_ = grp[a_] | grp[b_]
            if darf(a_, b_) is None: continue
            grp[a_] = neu_; lebt.discard(b_); zus += 1
            gnach[a_] = (gnach[a_] | gnach[b_]) - {a_, b_}
            for x in gnach[b_]: gnach[x].discard(b_); gnach[x].add(a_) if x != a_ else None
            del grp[b_]
            for x in gnach[a_]:
                if x in lebt:
                    d2 = darf(a_, x)
                    if d2 is not None: heapq.heappush(heap, (d2, min(a_, x), max(a_, x)))
        st['ebenen'] = len(lebt); st['zusammengefasst'] = zus
        # Höhen setzen; Terrassen für einzelne Einheiten mit zu großer Abweichung
        h_e = np.zeros((H, W), np.float64); m_e = np.zeros((H, W), bool); gid = 0; terr = 0; devs = []
        for a_ in sorted(lebt):
            us = list(grp[a_]); k, dev, gr, _ = passe(us)
            jj = np.concatenate([zellen[u][0] for u in us]); ii = np.concatenate([zellen[u][1] for u in us])
            if dev > TERR and len(us) == 1 and len(jj) >= 12:
                # Terrassen: Streifen quer zum Hang (Richtung des ungekappten Gefälles), so viele, dass jede Terrasse das Rohgelände um höchstens TOL verfehlt
                z = roh[jj, ii].astype(np.float64); A_ = np.c_[np.ones(len(jj)), ii, jj]; kk = np.linalg.lstsq(A_, z, rcond=None)[0]
                g = math.hypot(kk[1], kk[2]) or 1e-6; s = (ii * kk[1] + jj * kk[2]) / g
                n = 2
                while True:
                    q = np.quantile(s, np.linspace(0, 1, n + 1)); band = np.clip(np.searchsorted(q[1:-1], s, side='right'), 0, n - 1); ok = True; teile = []
                    for b_ in range(n):
                        mb = band == b_
                        if mb.sum() < 3: ok = False; break
                        kb = ebene(jj[mb].astype(float), ii[mb].astype(float), z[mb], np.ones(mb.sum()), gr); hb = kb[0] + kb[1] * ii[mb] + kb[2] * jj[mb]
                        teile.append((mb, hb, float(np.abs(hb - z[mb]).max())))
                    if not ok or max(t[2] for t in teile) <= TOL or n >= 6: break
                    n += 1
                if ok:
                    for mb, hb, dv in teile:
                        gid += 1; h_e[jj[mb], ii[mb]] = hb; m_e[jj[mb], ii[mb]] = True; gruppe[jj[mb], ii[mb]] = gid; devs.append(dv)
                    terr += 1; continue
            gid += 1; h_e[jj, ii] = k[0] + k[1] * ii + k[2] * jj; m_e[jj, ii] = True; gruppe[jj, ii] = gid; devs.append(dev)
        # Kleinstflächen (unter 4 Feldern) gehen in die angrenzende Fläche über (zweiter Prüfer: 243 Flächen mit 1–3 Feldern, Treppenfelder am Hang)
        gz = np.bincount(gruppe.ravel(), minlength=gid + 1); klein_g = np.zeros(gid + 1, bool); klein_g[1:] = gz[1:] < 4
        km = klein_g[gruppe] & (gruppe > 0); gross = m_e & ~km
        if km.any() and gross.any():
            dg, (jg, ig) = ndi.distance_transform_edt(~gross, return_indices=True); s_ = km & (dg <= 2)
            h_e[s_] = h_e[jg, ig][s_]; gruppe[s_] = gruppe[jg, ig][s_]
        st['kleinstflaechen_aufgeloest'] = int(klein_g.sum())
        st['terrassierte_grundstuecke'] = terr; st['flaechen'] = int(len(np.unique(gruppe[gruppe > 0])))
        devs = np.array(devs); st['abweichung_median_m'] = round(float(np.median(devs)), 2); st['abweichung_max_m'] = round(float(devs.max()), 2)
        st['flaechen_ueber_tol'] = int((devs > TOL + 1e-6).sum())
        # Boden unter Häusern fest auf dem Rohgelände (sonst zieht die Böschungsregel ihn zum eingeebneten Hof hinunter: Sockel bis 5,6 m, gemessen 14.11.)
        hm = (geb > 0) & ~fest & ~W4 & ~unter & ~m_e
        h_e[hm] = roh[hm]; m_e = m_e | hm; st['hausfelder_fest'] = int(hm.sum())
        return np.round(h_e, 2), m_e, dict(st)

    brache_m = np.isin(P, [i for i, v in info.items() if v['art'] == 'brache'])
    Z, BRF, STUETZ, GELST = WG.formen(B, roh, M, flaechen=flaechen, kein_bankett=(P > 0) | (geb > 0))   # auch Hausfelder: der Boden unter Häusern liegt auf dem Rohgelände, nicht auf Straßenhöhe
    Z = (np.round(Z * 100) / 100).astype(np.float32)
    SP = GELST.pop('_spiegel'); SPORT = GELST.pop('_sport'); W4 = GELST.pop('_wasser'); EM = GELST.pop('_erdbau_maske'); FEST = GELST.pop('_fest')
    EM = EM & (geb == 0)                                                                   # Flächen des Erdbaus (ohne Hausfelder)
    T = T0
    wasser = W4; haus_f = (geb > 0) | (T == 5)                                             # Häuser, Bahndamm, Bauwerke: die Wand ist die Kante
    strasse = np.isin(T, (1, 2, 9)) | (FEST & ~EM & (P == 0) & ~wasser & ~haus_f)          # Straße samt Band und Bankett (öffentliche feste Felder)
    natur = ~FEST & ~wasser & ~haus_f                                                      # natürliches Gelände (Wiese, Park, Brache): Böschung aus formen
    BOE = WG.BOESCHUNG * M                                                                 # so viel schafft eine Böschung über ein Feld
    platz_f = EM & (np.isin(A, (3, 7)) | np.isin(P, [i for i, v in info.items() if v['art'] == 'oeffentlich']))
    # Hausfelder am Rand (zweiter Prüfer 13:50: Gräben zwischen Hauswand und Gehweg, F35): Hausfelder sind nur zum Teil vom Grundriss bedeckt. Jedes Hausfeld,
    # das an Gehweg/Straße grenzt, liegt auf deren Höhe; sonst eines, das an eine Fläche des Erdbaus grenzt, auf deren Höhe. Der Sprung zwischen Straßen- und
    # Hofseite liegt so innen im Haus (verdeckt). Innere Hausfelder bleiben auf dem Rohgelände.
    gh0 = geb > 0; rand_haus = 0; gesetzt = np.zeros((H, W), bool)
    for quelle in (strasse & ~W4, EM):                                                     # zuerst Straße/Gehweg, dann Flächen des Erdbaus
        sm = np.zeros((H, W)); cn = np.zeros((H, W))
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            qq = np.roll(np.roll(quelle, dy, 0), dx, 1); zz = np.roll(np.roll(Z, dy, 0), dx, 1); sm += np.where(qq, zz, 0); cn += qq
        s_ = gh0 & (cn > 0) & ~gesetzt
        Z[s_] = np.round(sm[s_] / cn[s_], 2).astype(np.float32); gesetzt |= s_; rand_haus += int(s_.sum())
        if quelle is not EM: haus_strasse = s_.copy()                                          # Hausfelder auf Gehweghöhe (für Eckkanten)
    st['hausfelder_am_rand'] = rand_haus
    # Torweg (zweiter Prüfer: Toreinfahrt 2,6 m über dem Gehweg bei 172,298): Grundstücksfelder zwischen zwei Hauswänden (links und rechts Haus) am Gehweg
    # liegen auf Gehweghöhe; ins Innere läuft der Torweg eben weiter, bis er den Hof erreicht (dort Kante und, wenn nötig, Treppe)
    hw = haus_f
    zwischen = EM & ((np.roll(hw, 1, 1) & np.roll(hw, -1, 1)) | (np.roll(hw, 1, 0) & np.roll(hw, -1, 0)))
    tl, tn = ndi.label(zwischen); tor_n = 0; gneu = int(gruppe.max()); tor_m = np.zeros((H, W), bool)
    for k_, sl in enumerate(ndi.find_objects(tl), 1):
        if sl is None: continue
        sl2 = tuple(slice(max(0, q.start - 1), q.stop + 1) for q in sl); mt = tl[sl2] == k_
        rnd = ndi.binary_dilation(mt, KG.KREUZ) & ~mt & strasse[sl2]
        if not rnd.any(): continue
        z0 = float(np.median(Z[sl2][rnd]))
        # innen: Fläche hinter dem Torweg (Erdbaufelder, nicht Torweg) – der Torweg steigt als Rampe bis dorthin, wenn sie höchstens 1 : 4 steil wird, sonst eben auf Gehweghöhe
        inn = ndi.binary_dilation(mt, KG.KREUZ) & ~mt & EM[sl2] & ~zwischen[sl2]
        dist_s = ndi.distance_transform_edt(~rnd) if rnd.any() else None
        zz = np.full(mt.shape, z0, np.float32)
        if inn.any():
            z1 = float(np.median(Z[sl2][inn])); dd = dist_s[mt]; L_ = float(dd.max()) + 1
            if abs(z1 - z0) / (L_ * M) <= .25: zz[mt] = z0 + (z1 - z0) * dd / L_
        Z[sl2][mt] = np.round(zz[mt], 2); gneu += 1; gruppe[sl2][mt] = gneu; tor_n += 1; tor_m[sl2][mt] = True
    st['torwege'] = tor_n
    # 3 Kanten über STUFE: Art der Grenze
    absatz = np.zeros((H, W), bool); nische_w = [0]
    def kanten_rechnen():
        kanten = np.zeros((H, W), np.uint8); art_k = collections.Counter(); hoehen = []; nische = []; niemand = []; nische_w[0] = 0
        for bit, (a_, b_) in ((1, (np.s_[:, :-1], np.s_[:, 1:])), (2, (np.s_[:-1, :], np.s_[1:, :]))):
            d = np.abs(Z[a_] - Z[b_]); na, nb_ = natur[a_], natur[b_]
            k = np.where(na | nb_, d > BOE + 1e-6, d > STUFE + 1e-6)                       # neben natürlichem Gelände steht die Mauer erst, wo die Böschung es nicht schafft
            pl_n = (platz_f[a_] & nb_) | (platz_f[b_] & na)                                 # Platz und Parkplatz (Bauzettel: Rand Stufe, sonst Mauer an der Platzkante – keine Böschung)
            k |= pl_n & (d > .5)
            pl_f = (platz_f[a_] | platz_f[b_]) & ~na & ~nb_ & (d > .5) & ~(wasser[a_] | wasser[b_]) & ~(haus_f[a_] | haus_f[b_])   # auf und an Plätzen ab 0,5 m eine Kante (Sturzkarte H)
            k |= pl_f
            # Hauskante (A7): liegt das Hausfeld über STUFE höher als die Fläche daneben (Hanggeschoss zum Hof), steht die Kante auf der Feldgrenze –
            # sonst läge zwischen Wand und Feldgrenze eine freie Rampe. Liegt das Hausfeld tiefer, verdeckt die Hauswand den Übergang.
            gh = geb > 0
            h_k = ((gh[a_] & ~haus_f[b_] & (Z[a_] > Z[b_] + STUFE)) | (gh[b_] & ~haus_f[a_] & (Z[b_] > Z[a_] + STUFE))) & ~(wasser[a_] | wasser[b_]) & ~(strasse[a_] | strasse[b_])
            k &= ~(wasser[a_] & wasser[b_]) & ~(haus_f[a_] | haus_f[b_])                   # sonst an Häusern: die Wand ist die Kante; im Wasser keine
            h_s = ((gh[a_] & strasse[b_]) | (gh[b_] & strasse[a_])) & (d > .15) & ~(wasser[a_] | wasser[b_])   # Hausfeld am Gehweg: Kante an der Hauswand (sonst neigt sich der Gehweg zum Rohgelände unter dem Haus)
            h_e2 = ((haus_strasse[a_] & EM[b_]) | (haus_strasse[b_] & EM[a_])) & (d > STUFE + 1e-6)   # Eckfeld auf Gehweghöhe neben einem Hof anderer Höhe: Stützmauer
            h_k = h_k | h_s | h_e2
            k |= h_k
            # Bord und Stufe an der Straße (Bauzettel: Bord 0,12 m als Bruchkante; Türstufe ab 0,15 m): zwischen Gehweg und Grundstücksfläche ab 0,15 m eine
            # senkrechte Stufe statt einer Rampe über ein halbes Gehwegfeld – sonst neigt sich die äußere Hälfte des Gehwegs zum Grundstück
            stufe_s = (strasse[a_] ^ strasse[b_]) & ((EM[a_] & strasse[b_]) | (EM[b_] & strasse[a_])) & (d > .15) & (d <= STUFE + 1e-6) & ~(wasser[a_] | wasser[b_])
            k |= stufe_s
            k &= ~(na & nb_)                                                               # zwischen zwei natürlichen Feldern: Gelände
            g_p = (P[a_] != P[b_]); g_s = strasse[a_] ^ strasse[b_]; g_w = wasser[a_] ^ wasser[b_]; g_t = (P[a_] == P[b_]) & (gruppe[a_] != gruppe[b_]) & (gruppe[a_] > 0) & (gruppe[b_] > 0)
            g_st = strasse[a_] & strasse[b_]                                               # Straße neben Straße (anderes Profil, Brückenrampe): Stützmauer wie bisher
            g_a = absatz[a_] | absatz[b_]                                                  # Absatz einer hohen Mauer
            grenze = g_p | g_s | g_w | g_t | g_st | g_a | h_k | stufe_s | pl_n
            art_k['Stufe am Gehweg (0,15–0,6 m, begehbar)'] += int(stufe_s.sum())
            for nm, gm in (('Wasser (Kai, Ufer)', g_w), ('Straße/Gehweg', g_s & ~g_w & ~stufe_s), ('Straße neben Straße', g_st & ~g_s & ~g_w), ('Grundstücksgrenze', g_p & ~g_s & ~g_w & ~g_st & ~g_a),
                           ('Terrasse im Grundstück', g_t & ~g_p & ~g_s & ~g_w & ~g_a), ('Absatz', g_a & ~g_s & ~g_w), ('Hauskante (Hanggeschoss)', h_k)):
                art_k[nm] += int((k & gm).sum())
            kanten[a_][k & grenze & ~g_st] |= bit                                          # Straße neben Straße: keine Kante vom Erdbau (Profil der Straße, Welt wie bisher)
            hoehen += d[k & grenze & ~stufe_s].tolist()
            nj, ni = np.nonzero(k & grenze & ~g_w & ~h_k & (d >= NISCHE[0]) & (d <= NISCHE[1]))   # Hauskanten sind Hauswände, keine Mauern; nische += [(int(y), int(x), bit) for x, y in zip(ni.tolist(), nj.tolist())]
            nische_w[0] += int((k & g_w & (d >= NISCHE[0]) & (d <= NISCHE[1])).sum())
            nj, ni = np.nonzero(k & ~grenze); niemand += [(int(x), int(y), bit) for x, y in zip(ni.tolist(), nj.tolist())]
        return kanten, art_k, np.array(hoehen) if hoehen else np.zeros(1), nische, niemand
    kanten, art_k, hoehen, nische, niemand = kanten_rechnen()
    # Absätze (Bauzettel Abschnitt 2: Mauern nie zwischen 2,8 und 3,4 m): das Feld auf der tiefen Seite wird ein Absatz auf halber Höhe –
    # zwei Stufen von rund 1,5 m mit 3 m Tiefe dazwischen. Nicht im Wasser, nicht auf Straße oder Gehweg, nicht unter Häusern.
    n_abs = 0
    for runde in range(3):
        if not nische: break
        for y, x, bit in nische:
            y2, x2 = y + (bit == 2), x + (bit == 1)
            lo_, hi_ = ((y, x), (y2, x2)) if Z[y, x] < Z[y2, x2] else ((y2, x2), (y, x))
            if wasser[lo_] or strasse[lo_] or haus_f[lo_] or absatz[lo_] or tor_m[lo_]:
                lo_, hi_ = hi_, lo_                                                        # sonst die hohe Seite absenken
                if wasser[lo_] or strasse[lo_] or haus_f[lo_] or absatz[lo_] or tor_m[lo_]: continue
                Z[lo_] = np.float32(round((float(Z[lo_]) + float(Z[hi_])) / 2, 2))
            else: Z[lo_] = np.float32(round((float(Z[lo_]) + float(Z[hi_])) / 2, 2))
            absatz[lo_] = True; n_abs += 1
        kanten, art_k, hoehen, nische, niemand = kanten_rechnen()
    st['absaetze'] = n_abs
    # 4 Erreichbarkeit und Treppen: Weg über Felder (ohne Haus, ohne Wasser), Schritt bis STUFE und nicht über eine Kante
    geh = ~haus_f & ~wasser & (T != 0)
    spalt1 = geh & ((np.roll(haus_f, 1, 1) & np.roll(haus_f, -1, 1)) | (np.roll(haus_f, 1, 0) & np.roll(haus_f, -1, 0)))
    geh_weg = geh & ~spalt1                                                                # Lücken von 1 Feld zwischen zwei Häusern zählen nicht als Weg (die Hauskörper lassen dort oft keinen Platz; W2, 14.11.)
    def erreichbar(kn, treppen):
        r = np.zeros((H, W), bool); q = collections.deque()
        for y, x in zip(*np.nonzero(strasse & geh)): r[y, x] = True; q.append((y, x))
        while q:
            y, x = q.popleft()
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                yy, xx = y + dy, x + dx
                if not (0 <= yy < H and 0 <= xx < W) or r[yy, xx] or not geh_weg[yy, xx]: continue
                if dx: kb = kn[y, min(x, xx)] & 1
                else: kb = kn[min(y, yy), x] & 2
                if abs(float(Z[yy, xx]) - float(Z[y, x])) > STUFE + 1e-6 and (min(y, yy), min(x, xx), 1 if dx else 2) not in treppen: continue   # Stufe bis STUFE begehbar (mit oder ohne Kante)
                r[yy, xx] = True; q.append((yy, xx))
        return r
    treppen = set(); runde = 0
    while True:
        r = erreichbar(kanten, treppen); runde += 1
        offen = (P > 0) & geh_weg & ~r
        lo, no = ndi.label(offen)
        if no == 0 or runde > 40: break
        neu = 0
        for k_, sl in enumerate(ndi.find_objects(lo), 1):
            # niedrigste Kante zwischen diesem Stück und dem erreichbaren Bereich
            sl2 = tuple(slice(max(0, s.start - 1), s.stop + 1) for s in sl); m = lo[sl2] == k_; best = None
            for (dy, dx, bit) in ((0, 1, 1), (1, 0, 2), (0, -1, 1), (-1, 0, 2)):
                for y, x in zip(*np.nonzero(m)):
                    y_, x_ = y + sl2[0].start, x + sl2[1].start; yy, xx = y_ + dy, x_ + dx
                    if 0 <= yy < H and 0 <= xx < W and r[yy, xx]:
                        d = abs(float(Z[yy, xx]) - float(Z[y_, x_])) + (10.0 if (strasse[yy, xx] or strasse[y_, x_]) else 0.0)   # Treppe lieber im Grundstück als am Gehweg (sonst neigt sich der Gehweg)
                        if best is None or d < best[0]: best = (d, (min(y_, yy), min(x_, xx), bit))
            if best: treppen.add(best[1]); neu += 1
        if not neu: break
    r = erreichbar(kanten, treppen)
    unerreicht = (P > 0) & geh_weg & ~r
    # 5 Häuser
    haeuser = {}; tuer_unter = 0; tuer_stufen = collections.Counter(); fb_hoch = 0
    for h in B['haus']:
        n = h['nr']
        if n not in eig: continue
        m = eig[n]; zz = Z[m]
        if not len(zz): continue
        fb = float(roh[m].max())                                                           # bergseitig (H3)
        e = G.get(n, {}).get('eingang') or {}; x, y = e.get('x'), e.get('y'); vor = None
        if x is not None and 0 <= x < W and 0 <= y < H and not haus_f[y, x]:
            vor = float(Z[y, x])
            if vor > fb: fb = vor; fb_hoch += 1
            d = fb - vor
            if vor > fb + .15: tuer_unter += 1
            tuer_stufen['eben (bis 0,15 m)' if d <= .15 else 'Stufen bis 1,2 m' if d <= 1.2 else 'Tür ins Hanggeschoss'] += 1
        haeuser[n] = dict(z=round(fb, 2), hang=round(fb - float(zz.min()), 2), vor=None if vor is None else round(vor, 2))
    tr = [dict(j=int(j), i=int(i), r='x' if b == 1 else 'y', von=round(float(Z[j, i]), 2), bis=round(float(Z[j + (b == 2), i + (b == 1)]), 2)) for j, i, b in sorted(treppen)]
    # Teststellen für den Projektinhaber (Regel 12:49: Sprungpunkte statt Bilder) – nach Daten ausgesucht
    geh_ok = ~haus_f & ~wasser & (T != 0)
    frei_um = ndi.binary_erosion(geh_ok, structure=np.ones((3, 3), bool))                # Standpunkt mit einem Feld Abstand zu Wänden und Wasser
    def blick(y, x, dy, dx, name):
        # Standpunkt ringsum 3 bis 6 Felder von der Stelle, auf begehbarem Boden mit Abstand zu Wänden; bevorzugt in Blickrichtung (dy, dx) und auf ähnlicher Höhe
        best = None
        for yy in range(max(0, y - 6), min(H, y + 7)):
            for xx in range(max(0, x - 6), min(W, x + 7)):
                r_ = math.hypot(yy - y, xx - x)
                if not (3 <= r_ <= 6.5) or not frei_um[yy, xx] or not r[yy, xx]: continue    # nur Standpunkte, die man von der Straße aus erreicht
                vorne = -((yy - y) * dy + (xx - x) * dx) / r_ if (dy or dx) else 0          # 1 = genau vor der Stelle
                note = abs(float(Z[yy, xx]) - float(Z[y, x])) - 1.5 * vorne
                if best is None or note < best[0]: best = (note, yy, xx)
        if best is None: return None
        return dict(n=name, von=[int(best[2]), int(best[1])], nach=[int(x), int(y)])
    testorte = []; benutzt = []
    def weit_genug(y, x, r=40): return all(math.hypot(y - yy, x - xx) >= r for yy, xx in benutzt)
    def nimm(t_, y, x):
        if t_: testorte.append(t_); benutzt.append((y, x)); return True
        return False
    kk = []
    for bit in (1, 2):
        for y, x in zip(*np.nonzero(kanten & bit)):
            y2, x2 = y + (bit == 2), x + (bit == 1); d = abs(float(Z[y, x]) - float(Z[y2, x2]))
            tief = (y, x) if Z[y, x] < Z[y2, x2] else (y2, x2); hoch = (y2, x2) if tief == (y, x) else (y, x)
            art = 'wasser' if (wasser[y, x] or wasser[y2, x2]) else 'strasse' if (strasse[y, x] ^ strasse[y2, x2]) else 'absatz' if (absatz[y, x] or absatz[y2, x2]) else 'terrasse' if P[y, x] == P[y2, x2] else 'grenze'
            kk.append((d, art, tief, hoch))
    def beste(art, nm, satz, bereich=None):
        c = [k for k in kk if k[1] == art and geh_ok[k[2]] and (bereich is None or (bereich[0] <= k[2][1] < bereich[2] and bereich[1] <= k[2][0] < bereich[3]))]
        for d, _, (y, x), (y2, x2) in sorted(c, reverse=True)[:60]:
            if not weit_genug(y, x): continue
            if nimm(blick(y, x, y2 - y, x2 - x, 'Test: Erdbau – %s (%.1f m) – %s' % (nm, d, satz)), y, x): return
    # Frage an den Projektinhaber: Terrassen am Kanalhang (zweiter Prüfer, 136,241)
    tz = collections.Counter()
    for d, art, (y, x), _ in kk:
        if art in ('terrasse', 'grenze') and EM[y, x]: tz[lab[y, x]] += 1
    if tz:
        b_ = tz.most_common(1)[0][0]; mm = (lab == b_) & EM & frei_um; ys_, xs_ = np.nonzero(mm)
        ok_ = r[ys_, xs_]; ys_, xs_ = ys_[ok_], xs_[ok_]
        if len(ys_):
            k0 = int(np.argmin(Z[ys_, xs_])); k1 = int(np.argmax(Z[ys_, xs_]))
            nimm(dict(n='Test: Erdbau – FRAGE: Höfe am Hang in viele Terrassen geteilt (%d Mauerstücke im Block) – so lassen, oder lieber weniger, höhere Mauern?' % tz[b_],
                      von=[int(xs_[k0]), int(ys_[k0])], nach=[int(xs_[k1]), int(ys_[k1])]), int(ys_[k0]), int(xs_[k0]))
    beste('grenze', 'höchste Mauer zwischen zwei Grundstücken', 'steht die Mauer auf der Grenze, wirkt der Hof eben?')
    beste('terrasse', 'Terrassen im steilen Grundstück', 'Mauer quer zum Hang')
    beste('absatz', 'Absatz statt 3-m-Mauer', 'zwei Stufen statt einer Wand')
    beste('strasse', 'Mauer am Gehweg mit Geländer', 'Grundstück tiefer als die Straße')
    for nm, ber in (('Hafen', KA.AUSSCHNITTE['Hafen']), ('Ostkreuz', KA.AUSSCHNITTE['Ostkreuz'])):
        beste('grenze', 'Mauer im ' + nm, 'Höfe und Betriebsflächen eben, Mauer auf der Grenze?', ber)
    beste('wasser', 'Kai am Wasser', 'Kante am Ufer, Hof dahinter eben?', KA.AUSSCHNITTE['Hafen'])
    # Platte: größter Wohnhof
    wh = [i_ for i_, v in info.items() if v.get('name') == 'Wohnhof']
    if wh:
        i_ = max(wh, key=lambda i_: int((P == i_).sum())); ys_, xs_ = np.nonzero((P == i_) & frei_um & r)
        if len(ys_):
            c_ = len(ys_) // 2; nimm(dict(n='Test: Erdbau – Wohnhof an der Platte (öffentlich, Wiese ringsum öffentlich) – eben, Kante zur Wiese?', von=[int(xs_[0]), int(ys_[0])], nach=[int(xs_[c_]), int(ys_[c_])]), int(ys_[0]), int(xs_[0]))
    # Toreinfahrt (zweiter Prüfer: 172,298)
    nimm(blick(299, 172, 0, -1, 'Test: Erdbau – Toreinfahrt zwischen zwei Häusern – vom Gehweg als Rampe in den Hof?'), 299, 172)
    if tr:
        for t0 in sorted(tr, key=lambda t: -abs(t['bis'] - t['von'])):
            dy, dx = (0, 1) if t0['r'] == 'x' else (1, 0)
            if not weit_genug(t0['j'], t0['i'], 25): continue
            if nimm(blick(t0['j'], t0['i'], dy, dx, 'Test: Erdbau – Treppe (%.1f m) – hier ist eine Rampe, die Treppe als Körper fehlt noch' % abs(t0['bis'] - t0['von'])), t0['j'], t0['i']): break
    hg = [(v['z'] - v['vor'], n) for n, v in haeuser.items() if v.get('vor') is not None and v['z'] - v['vor'] > 1.2]
    for d_, n in sorted(hg, reverse=True):
        e_ = G[n]['eingang']
        if not weit_genug(e_['y'], e_['x'], 25): continue
        if nimm(blick(e_['y'], e_['x'], -e_['ay'], -e_['ax'], 'Test: Erdbau – Haustür ins Hanggeschoss (Fußboden %.1f m über dem Boden davor)' % d_), e_['y'], e_['x']): break
    # Hinterhof im Kanalviertel: größte Fläche dort, Blick über 15 m
    x0_, y0_, x1_, y1_ = KA.AUSSCHNITTE['Kanalviertel']; gsub = gruppe[y0_:y1_, x0_:x1_]
    if gsub.max():
        g_ = np.bincount(gsub.ravel()); g_[0] = 0; gi = int(g_.argmax()); gm_ = (gruppe == gi) & frei_um & r; ys_, xs_ = np.nonzero(gm_)
        if len(ys_):
            cy, cx = int(np.median(ys_)), int(np.median(xs_)); k0 = int(np.argmin((ys_ - cy) ** 2 + (xs_ - cx) ** 2))
            ty, tx = int(ys_[k0]), int(xs_[k0]); nimm(dict(n='Test: Erdbau – Hinterhof im Kanalviertel als eine Ebene (%d m²) – eben, ohne Buckel?' % int((gruppe == gi).sum() * 9), von=[tx, ty], nach=[min(W - 1, tx + 5), ty]), ty, tx)
    # Ausgabe
    np.save('art/karte2/hoehe_fertig.npy', Z)
    json.dump(dict(stand='Generator mit Erdbau, Schritt 4', bruecken=BRF, stuetzmauern=[[[float(v) for v in a], [float(v) for v in b], float(o), float(u)] for a, b, o, u in STUETZ], kanten=KA.rle(kanten.astype(np.int32)),
                   treppen=tr, testorte=testorte, haeuser={str(k): v for k, v in haeuser.items()}, formen={k: v for k, v in GELST.items() if not k.startswith('_')}),
              open('art/karte2/bauwerke.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    np.savez_compressed('art/karte2/erdbau_masken.npz', spiegel=SP, sport=SPORT, wasser=W4, erdbau=EM, gruppe=gruppe)
    # ---------------- Selbstprüfung ----------------
    e = GELST['erdbau']
    print('Erdbau (G7)')
    print('  Einheiten (freie Fläche je Grundstück): %d · zusammengefasst: %d · Ebenen: %d · davon Grundstücke in Terrassen geteilt: %d · Flächen zusammen: %d'
          % (e['einheiten'], e['zusammengefasst'], e['ebenen'], e['terrassierte_grundstuecke'], e['flaechen']))
    print('  Abweichung der Flächen zum Rohgelände: Median %.2f m · größte %.2f m · Flächen über %.1f m: %d' % (e['abweichung_median_m'], e['abweichung_max_m'], TOL, e['flaechen_ueber_tol']))
    print('  Kanten (Mauern über %.1f m und Stufen am Gehweg): %d · nach Grenze: %s' % (STUFE, int(sum(art_k.values())), ' · '.join('%s %d' % kv for kv in art_k.most_common())))
    print('  Mauerhöhe: Median %.2f m · größte %.2f m · über 3 m: %d' % (float(np.median(hoehen)), float(hoehen.max()), int((hoehen > 3).sum())))
    print('  Treppen: %d · Häuser: Fußboden über Rohgelände wegen Boden vor der Tür angehoben: %d · Türen: %s' % (len(tr), fb_hoch, ' · '.join('%s %d' % kv for kv in tuer_stufen.most_common())))
    print('  Teststellen (Sprungpunkte): %d' % len(testorte))
    for t_ in testorte: print('    %s  Feld %s → %s' % (t_['n'], t_['von'], t_['nach']))
    print('Selbstprüfung:')
    fehl = 0
    # a) Gefälle innerhalb der Flächen
    gm = 0.0; ueber = 0; tor_max = 0.0
    for a_, b_ in ((np.s_[:, :-1], np.s_[:, 1:]), (np.s_[:-1, :], np.s_[1:, :])):
        same = (gruppe[a_] == gruppe[b_]) & (gruppe[a_] > 0) & ~absatz[a_] & ~absatz[b_] & ~tor_m[a_] & ~tor_m[b_]; d = np.abs(Z[a_] - Z[b_])[same] / M
        tm_ = tor_m[a_] & tor_m[b_]; dt_ = np.abs(Z[a_] - Z[b_])[tm_] / M; tor_max = max(tor_max, float(dt_.max()) if len(dt_) else 0.0)
        if len(d): gm = max(gm, float(d.max())); ueber += int((d > VORGARTEN + .005).sum())
    print('  a) größtes Gefälle zwischen Nachbarfeldern derselben Fläche: %.1f %% · über 6 %%: %d · Torwege (%d, Rampe bis 25 %%): steilste %.1f %%' % (gm * 100, ueber, st['torwege'], tor_max * 100)); fehl += ueber + (tor_max > .25 + 1e-6)
    def wer(y, x): return '%s%s%s' % ({1: 'Fahrbahn', 2: 'Gehweg', 3: 'Wiese', 4: 'Wasser', 8: 'Hof', 9: 'Brücke', 14: 'Sand'}.get(int(T[y, x]), 'T%d' % T[y, x]), '·Ebene' if EM[y, x] else '·fest' if FEST[y, x] else '·natürlich', '·' + info[P[y, x]]['art'] if P[y, x] else '')
    nk = collections.Counter(); nb = {}
    for x, y, bit in niemand:
        k_ = tuple(sorted((wer(y, x), wer(y + (bit == 2), x + (bit == 1))))); nk[k_] += 1; nb.setdefault(k_, (x, y))
    print('  b) Kanten über %.1f m ohne Grenze (Kante im Nirgendwo, F37): %d' % (STUFE, len(niemand))); fehl += len(niemand)
    for k_, n_ in nk.most_common(8): print('       %4d  %s | %s  z. B. Feld %s' % (n_, k_[0], k_[1], nb[k_]))
    print('  c) Mauern zwischen %.1f und %.1f m (kein Klettern, kein Durchkommen): %d · Absatzfelder gesetzt: %d · am Wasser (Ufer, Widerlager; Ausstieg über Leitern, später): %d %s' % (NISCHE[0], NISCHE[1], len(nische), st['absaetze'], nische_w[0], [(x, y) for y, x, _ in nische[:6]])); fehl += len(nische)
    lu, nu_ = ndi.label(unerreicht); spalt = 0; echt_u = []; zu_u = []
    for k_ in range(1, nu_ + 1):
        s_ = lu == k_; rand_ = ndi.binary_dilation(s_, KG.KREUZ) & ~s_; ys_, xs_ = np.nonzero(s_)
        if haus_f[rand_].all(): spalt += int(s_.sum())                                     # ringsum Hauswände
        elif (haus_f | spalt1 | wasser)[rand_].all(): zu_u.append((int(s_.sum()), int(xs_.mean()), int(ys_.mean())))   # geschlossener Hof: ringsum Häuser, Lücken, Wasser
        else: echt_u.append((int(s_.sum()), int(xs_.mean()), int(ys_.mean())))
    print('  d) Felder in Grundstücken, die von der Straße nicht erreichbar sind (grenzen an Erreichbares, trotzdem keine Treppe): %d %s' % (sum(u[0] for u in echt_u), echt_u[:6]))
    print('     dazu geschlossene Höfe (ringsum Häuser, Lücken von 1 Feld oder Wasser – brauchen einen Durchgang, Schicht 2): %d Stück, %d Felder %s · Spalten zwischen Hauswänden: %d Felder'
          % (len(zu_u), sum(u[0] for u in zu_u), zu_u[:8], spalt)); fehl += len(echt_u)
    print('  e) Tür unter dem Boden davor (nach dem Anheben der Fußböden): %d · Fußböden angehoben, weil der Boden vor der Tür höher lag: %d' % (tuer_unter, fb_hoch)); fehl += tuer_unter
    # g) Brücken und Straßen gegen die heutige Welt (formen ohne Erdbau)
    Zw, BRw, _, _ = WG.formen(B, roh, M); Zw = np.round(Zw * 100) / 100
    st_f = np.isin(T0, (1, 2, 9)) & ~wasser; dz = np.abs(Z - Zw)[st_f]
    print('  g) Brücken wie in der heutigen Welt: %s (%d) · Straßenfelder: Abweichung zur heutigen Welt über 5 cm: %d von %d, größte %.2f m'
          % (BRw == BRF, len(BRF), int((dz > .05).sum()), int(st_f.sum()), float(dz.max()))); fehl += (BRw != BRF)
    # h) Hausfeld gegen Gehweg/Fläche (zweiter Prüfer 13:50): Stufe über 0,15 m zwischen einem Hausfeld und seinem Nachbarn draußen = Graben oder Absatz vor der Wand
    hg_n = 0; hg_max = 0.0
    hg_k = 0
    for bit, (a_, b_) in ((1, (np.s_[:, :-1], np.s_[:, 1:])), (2, (np.s_[:-1, :], np.s_[1:, :]))):
        dd = np.abs(Z[a_] - Z[b_]); m1 = (geb[a_] > 0) & (strasse[b_] | EM[b_]); m2 = (geb[b_] > 0) & (strasse[a_] | EM[a_])
        mm = (m1 | m2) & (dd > .15) & ~(wasser[a_] | wasser[b_]); kb = (kanten[a_] & bit) > 0
        hg_k += int((mm & kb).sum()); mm &= ~kb; hg_n += int(mm.sum()); hg_max = max(hg_max, float(dd[mm].max()) if mm.any() else 0.0)
    print('  h) Hausfeld gegen Gehweg oder Fläche davor über 0,15 m ohne gebaute Kante (Graben/Rampe vor der Wand): %d · größte %.2f m · mit Kante (Stützmauer/Bord): %d · Hausfelder am Rand auf Nachbarhöhe: %d (heute in der Welt: 4.180 solche Stufen, höchstens 1,84 m)' % (hg_n, hg_max, hg_k, st['hausfelder_am_rand']))
    pr2 = sha('art/karte2/hoehe.npy'); pb2 = sha('art/karte2/block.json')
    print('  f) hoehe.npy unverändert: %s · block.json unverändert: %s' % (pr2 == pr_roh, pb2 == pr_block)); fehl += (pr2 != pr_roh) + (pb2 != pr_block)
    print('  Ergebnis: %s' % ('in Ordnung' if fehl == 0 else '%d Befunde' % fehl))
    print('geschrieben: art/karte2/hoehe_fertig.npy, art/karte2/bauwerke.json, art/karte2/erdbau_masken.npz')


if __name__ == '__main__': main()
