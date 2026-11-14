#!/usr/bin/env python3
# THE BLOCK – G5 „Arten sauber trennen“ (Bauzettel „Generator mit Erdbau“, Schritt 2; Okay 14.11.2026, 11:32 „Passt alles“).
# Liest die Karte (art/karte2/block.json) und schreibt art/karte2/arten.json – ändert die Karte nicht.
#   Bauten:     je Haus-Eintrag eine Klasse: gebaeude, bauwerk (Bahndamm), kleinbau (Bude, Imbiss, Tankdach), anlage (Kran, Tank)
#   Freiflächen: jedes Hof-Feld (Feldart 8) bekommt eine Art: Hinterhof, Vorgarten, Platz, Werksgelände, Lagerplatz, Brache, Parkplatz
#               (Liste entschieden 11:32). Höfe der Sonderbauten (Wache, Tankstelle, Autohändler, Klinik) heißen „Betriebshof“ und zählen als Werksgelände.
# Regeln, in dieser Reihenfolge (die erste, die passt, gilt):
#   1 Ort der Karte mit Fläche: Parkplatz → Parkplatz; Lagerplatz → Lagerplatz; Markt-, Fest-, Sport-, Spiel-, Vorplatz, Fischmarkt, Anleger, Skater, Korbfreunde → Platz;
#     „Hof des/der …“, „Vorfahrt …“ → Betriebshof; „Hinterhof des Clubs“ → Hinterhof
#   2 Höfe der Sonderbauten (Feld „hof“): Supermarkt → Parkplatz, Schule → Platz, sonst Betriebshof; Lagerplätze des Hafens → Lagerplatz; Parkplätze der Karte → Parkplatz
#   3 innerhalb der Werksmauer → Werksgelände
#   4 Vorgarten: höchstens 2 Felder (6 m) vom Gehweg und höchstens 3 Felder vom nächsten Wohngebäude
#   5 nächstes Gebäude im selben Block (Kleinbauten zählen nicht), höchstens 15 Felder (45 m) entfernt:
#     Wohnhaus, Club, Schuppen im Wohnviertel → Hinterhof; Halle, Hafenanlagen, Kran, Tank, Kesselhaus, alles im Hafen und im Werk → Werksgelände;
#     Schule, Bahnhof → Platz; Bunker → Brache; sonstiger Sonderbau (Rathaus, Klinik, Wache, Tankstelle, Autohaus, Fitness, Supermarkt) → Betriebshof
#   6 sonst → Brache
#   danach: Splitter unter 8 Feldern gehen in die häufigste Art ringsum.
# Aufruf: python3 tools/karte_arten.py [block.json] [ausgabe.json]   → Zahlen, arten.json, Plan art/karte2/plan-arten.png (+ drei Vergrößerungen)
import sys, os, json, math, collections
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)

ARTEN = ['', 'Hinterhof', 'Vorgarten', 'Platz', 'Werksgelände', 'Lagerplatz', 'Brache', 'Parkplatz', 'Betriebshof']
FARBE = {1: (233, 160, 120), 2: (150, 200, 110), 3: (240, 210, 80), 4: (150, 120, 180), 5: (200, 150, 90), 6: (190, 180, 160), 7: (120, 160, 210), 8: (200, 110, 170)}
WOHN = {'altbau', 'kern', 'einfach', 'mitte', 'platte', 'hinterhaus', 'besetzt'}
WERK = {'halle', 'kran', 'tank', 'kesselhaus', 'fischhalle', 'bootsschuppen', 'werft', 'kontor', 'zollschuppen'}   # Betrieb und Hafen: Fläche ringsum ist Werks- bzw. Hafengelände
KLEIN = {'bude', 'imbiss', 'tankdach'}; ANLAGE = {'kran', 'tank'}; BAUWERK = {'damm'}


def klasse(art):
    if art in BAUWERK: return 'bauwerk'
    if art in KLEIN: return 'kleinbau'
    if art in ANLAGE: return 'anlage'
    return 'gebaeude'


def ort_art(n):
    if n.startswith('Parkplatz'): return 7
    if n.startswith('Lagerplatz'): return 5
    if n.startswith('Hinterhof'): return 1
    if n.startswith(('Hof d', 'Vorfahrt')): return 8
    if any(w in n for w in ('platz', 'Platz', 'markt', 'Anleger')): return 3
    return 0


def raster(P, wert, ziel, SS=4):
    """Polygon in Felder wie stadtgen (poly + feld: 4-fach überabgetastet, Feldmitte entscheidet). Deckt sich mit den Hausfeldern T==5
    (zweiter Prüfer, 14.11.2026; vorher fillPoly in einfacher Auflösung: halber Feld-Versatz, Fehler F38)."""
    a = np.array(P, float); H, W = ziel.shape
    x0 = max(0, int(np.floor(a[:, 0].min())) - 1); y0 = max(0, int(np.floor(a[:, 1].min())) - 1)
    x1 = min(W, int(np.ceil(a[:, 0].max())) + 2); y1 = min(H, int(np.ceil(a[:, 1].max())) + 2)
    if x1 <= x0 or y1 <= y0: return
    c = np.zeros(((y1 - y0) * SS, (x1 - x0) * SS), np.uint8)
    cv2.fillPoly(c, [np.round(a * SS).astype(np.int32) - np.array([x0 * SS, y0 * SS], np.int32)], 1)
    m = c[SS // 2::SS, SS // 2::SS] > 0; ziel[y0:y1, x0:x1][m] = wert


def main():
    bj = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2/block.json'; aus = sys.argv[2] if len(sys.argv) > 2 else 'art/karte2/arten.json'
    B = json.load(open(bj)); W, H = B['w'], B['h']
    T = np.zeros(W * H, np.uint8); i = 0
    for k in range(0, len(B['t']), 2): T[i:i + B['t'][k + 1]] = B['t'][k]; i += B['t'][k + 1]
    T = T.reshape(H, W); hof = T == 8
    def poly(P, wert, ziel): raster(P, wert, ziel)
    G = {g['nr']: g for g in B['gebaeude']}
    # Bauten
    bauten = {}; geb = np.zeros((H, W), np.int32); gart = {}
    for h in B['haus']:
        g = G.get(h['nr'], {}); a = g.get('art', ''); kl = klasse(a); bauten[h['nr']] = dict(art=a, klasse=kl)
        if kl in ('gebaeude', 'anlage'): poly(h['p'], h['nr'] + 1, geb); gart[h['nr'] + 1] = (a, g.get('viertel', ''))
    A = np.zeros((H, W), np.uint8); quelle = np.zeros((H, W), np.uint8)
    # 1 Orte, 2 Sonderbau-Höfe, Hafen-Lagerplätze, Parkplätze
    for o in B['orte']:
        w = ort_art(o['n'])
        if w and o.get('p'): m = np.zeros((H, W), np.uint8); poly(o['p'], 1, m); s = (m > 0) & hof & (A == 0); A[s] = w; quelle[s] = 1
    for sb in B['sonderbauten']:
        if sb.get('hof'):
            w = 7 if sb['s'] == 'supermarkt' else 3 if sb['s'] == 'schule' else 8
            m = np.zeros((H, W), np.uint8); poly(sb['hof'], 1, m); s = (m > 0) & hof & (A == 0); A[s] = w; quelle[s] = 2
    for P in B['hafen'].get('lagerplaetze', []):
        m = np.zeros((H, W), np.uint8); poly(P, 1, m); s = (m > 0) & hof & (A == 0); A[s] = 5; quelle[s] = 2
    for P in B.get('parkplaetze', []):
        m = np.zeros((H, W), np.uint8); poly(P, 1, m); s = (m > 0) & hof & (A == 0); A[s] = 7; quelle[s] = 2
    # 3 Werksmauer
    mp = B['werk'].get('mauer', {}).get('p')
    if mp:
        m = np.zeros((H, W), np.uint8); poly(mp, 1, m); s = (m > 0) & hof & (A == 0); A[s] = 4; quelle[s] = 3
    # Blöcke, Abstand zu Gehweg und Gebäude
    blk = ~np.isin(T, (1, 2, 4, 9)); lab, nb = ndi.label(blk)
    dg = ndi.distance_transform_edt(T != 2)
    dist, (ji, ii) = ndi.distance_transform_edt(geb == 0, return_indices=True)
    nr = geb[ji, ii]; gleicher_block = lab[ji, ii] == lab
    wohn_nah = np.zeros((H, W), bool)
    for k_, (a, v) in gart.items():
        pass
    art_nr = np.zeros(geb.max() + 2, np.uint8)                          # 1 Wohnen → Hinterhof, 2 Betrieb/Hafen → Werksgelände, 4 Platz, 5 Betriebshof, 6 Brache
    for k_, (a, v) in gart.items():
        art_nr[k_] = (1 if a in WOHN or a == 'club' or (a == 'schuppen' and v != 'Hafen') else
                      2 if a in WERK or v in ('Hafen', 'Werk') and a not in ('autohaus',) else
                      4 if a in ('schule', 'bahnhof') else 6 if a == 'bunker' else 5)
    kat = art_nr[nr]
    rest = hof & (A == 0)
    # 4 Vorgarten
    s = rest & (dg <= 2) & (dist <= 3) & (kat == 1) & gleicher_block; A[s] = 2; quelle[s] = 4; rest = hof & (A == 0)
    # 5 nächstes Gebäude
    nah = rest & (dist <= 15) & gleicher_block
    for k_, w in ((1, 1), (2, 4), (4, 3), (5, 8), (6, 6)):
        s = nah & (kat == k_); A[s] = w; quelle[s] = 5
    # 6 Brache
    s = hof & (A == 0); A[s] = 6; quelle[s] = 6
    # Splitter
    for runde in range(3):
        for w in range(1, 9):
            st, ns = ndi.label(A == w)
            if not ns: continue
            fl = ndi.sum(A == w, st, np.arange(1, ns + 1))
            for sid in np.flatnonzero(fl < 8) + 1:
                m = st == sid; um = ndi.binary_dilation(m) & ~m & hof
                if um.any(): v, c = np.unique(A[um], return_counts=True); A[m] = v[np.argmax(c)]
    # Zahlen
    print('Arten (G5) – %s' % bj)
    kc = collections.Counter(b['klasse'] for b in bauten.values())
    print('Bauten: ' + ' · '.join('%s %d' % kv for kv in kc.most_common()))
    print('Freiflächen (Hof-Felder %d, %.1f ha):' % (int(hof.sum()), hof.sum() * 9 / 1e4))
    for w in range(1, 9):
        m = A == w
        if m.any():
            st, ns = ndi.label(m); fl = ndi.sum(m, st, np.arange(1, ns + 1)) * 9
            print('  %-13s %6.1f ha · %3d Flächen · größte %6.0f m² · Median %5.0f m²' % (ARTEN[w], m.sum() * 9 / 1e4, ns, fl.max(), np.median(fl)))
    qn = ['', 'Ort der Karte', 'Sonderbau-Hof, Hafen-Lager, Parkplatz', 'Werksmauer', 'Vorgarten-Regel', 'nächstes Gebäude', 'Rest (Brache)']
    print('Woher die Art kommt: ' + ' · '.join('%s %.0f %%' % (qn[q], 100 * np.mean(quelle[hof] == q)) for q in range(1, 7)))
    json.dump(dict(arten=ARTEN, bauten={str(k): v for k, v in bauten.items()}, rle=rle(A), legende={str(k): ARTEN[k] for k in range(1, 9)}), open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('geschrieben:', aus)
    bild(B, T, A, geb)


def rle(a):
    f = a.ravel(); w = np.flatnonzero(np.diff(f)) + 1; s = np.r_[0, w]; e = np.r_[w, len(f)]
    out = []
    for i, j in zip(s, e): out += [int(f[i]), int(j - i)]
    return out


def bild(B, T, A, geb):
    H, W = T.shape; px = np.zeros((H, W, 3), np.uint8); px[:] = (236, 233, 222)
    px[T == 3] = (205, 220, 185); px[T == 14] = (230, 220, 180); px[T == 4] = (160, 190, 215); px[np.isin(T, (1, 9))] = (120, 120, 120); px[T == 2] = (175, 175, 175)
    for w, c in FARBE.items(): px[A == w] = c
    px[geb > 0] = (70, 70, 70)
    F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
    def leg(d, x, y):
        d.rectangle([x, y, x + 300, y + 34 * 9 + 20], fill=(255, 255, 255), outline=(0, 0, 0))
        for k, w in enumerate(range(1, 9)):
            d.rectangle([x + 12, y + 12 + k * 34, x + 40, y + 36 + k * 34], fill=FARBE[w]); d.text((x + 50, y + 12 + k * 34), ARTEN[w] + (' (zählt als Werksgelände)' if w == 8 else ''), fill=(0, 0, 0), font=F(17))
        d.rectangle([x + 12, y + 12 + 8 * 34, x + 40, y + 36 + 8 * 34], fill=(70, 70, 70)); d.text((x + 50, y + 12 + 8 * 34), 'Gebäude', fill=(0, 0, 0), font=F(17))
    S = 2; im = Image.fromarray(px).resize((W * S, H * S), Image.NEAREST); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 760, 60], fill=(255, 255, 255)); d.text((20, 18), 'Freiflächen nach Art (G5) – Vorschlag zum Prüfen', fill=(0, 0, 0), font=F(26, True))
    leg(d, 10, 80)
    for n, (x0, y0, x1, y1) in AUSSCHNITTE.items():
        d.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], outline=(200, 0, 0), width=4); d.text((x0 * S + 6, y0 * S + 6), n, fill=(200, 0, 0), font=F(22, True))
    im.save('art/karte2/plan-arten.png')
    for n, (x0, y0, x1, y1) in AUSSCHNITTE.items():
        Z = 6; sub = Image.fromarray(px[y0:y1, x0:x1]).resize(((x1 - x0) * Z, (y1 - y0) * Z), Image.NEAREST); d = ImageDraw.Draw(sub)
        d.rectangle([8, 8, 620, 50], fill=(255, 255, 255)); d.text((16, 14), 'Freiflächen: ' + n, fill=(0, 0, 0), font=F(24, True)); leg(d, 8, 60)
        sub.save('art/karte2/plan-arten-%s.png' % n.split()[0].lower())


AUSSCHNITTE = {'Ostkreuz': (430, 210, 660, 330), 'Hafen': (300, 560, 560, 680), 'Kanalviertel': (110, 330, 340, 450)}

if __name__ == '__main__': main()
