# THE BLOCK – Abnahme-Übersicht für Karte 2 (Auftrag 12.11.2026, 3:40)
# Aufruf: python3 tools/karte2_abnahme.py [art/karte2]
# Liest nur (block.json, stufe2b.json, zonen.npy, hoehe.npy, grundriss.png) und schreibt drei Bilder + einen Vorschlag:
#   abnahme-1-uebersicht.png   Grundriss mit Vierteln, besonderen Orten (nummeriert) und Grundstücks-Vorschlägen
#   abnahme-2-hoehe-zonen.png  links Höhe mit Höhenlinien, rechts Zonen nach Art mit den Revieren der Crews
#   abnahme-3-ausschnitte.png  Kesselhaus-Grundstück und Hafenrand groß
#   grundstuecke-vorschlag.json  Vorschlag für weitere Grundstücke (NICHT in block.json; erst nach OK des Projektinhabers)
# Die Karte selbst wird nicht verändert.
import sys, json, os, textwrap, numpy as np
from PIL import Image, ImageDraw, ImageFont
ORD = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2'
B = json.load(open(ORD + '/block.json')); S2 = json.load(open(ORD + '/stufe2b.json'))
ZN = np.load(ORD + '/zonen.npy'); HO = np.load(ORD + '/hoehe.npy'); W, H = B['w'], B['h']; M = B.get('massstab', 3)
Z = {q['nr']: q for q in S2['zonen']}
def rle(a):
    out = np.empty(W * H, int); i = 0
    for k in range(0, len(a), 2): out[i:i + a[k + 1]] = a[k]; i += a[k + 1]
    return out.reshape(H, W)
T = rle(B['t']); GRASS, HOF, SAND, ROAD, WALK, WATER, BUILD = 3, 8, 14, 1, 2, 4, 5
def F(n, fett=False): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if fett else ''), n)
def text(g, xy, s, n=22, farbe=(20, 20, 20), fett=False, rand=(255, 255, 255), anker='la'):
    g.text(xy, s, font=F(n, fett), fill=farbe, stroke_width=3 if rand else 0, stroke_fill=rand, anchor=anker)

# ---------- Grundstücks-Vorschläge: freie, ebene Rechtecke an einer Straße ----------
frei = np.isin(T, (GRASS, HOF, SAND))
bel = Image.new('L', (W, H), 0); gb = ImageDraw.Draw(bel)
def poly(p, pad=2):
    xs = [q[0] for q in p]; ys = [q[1] for q in p]; gb.rectangle([min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad], fill=1)
for h in B['haus']: poly(h['p'])
for o in B['orte']:
    if o.get('p'): poly(o['p'])
for p in B['parkplaetze']: poly(p)
for p in B['hafen']['lagerplaetze']: poly(p)
for g_ in B['grundstuecke']: poly(g_['f'], 6)
for m in B['werk'].get('mauern', []): poly(m['p'], 2)
for o in B['orte2']: gb.rectangle([o['x'] - 8, o['y'] - 8, o['x'] + 8, o['y'] + 8], fill=1)
frei &= np.array(bel) == 0
from scipy import ndimage as ndi
dstr = ndi.distance_transform_edt(T != ROAD); dwas = ndi.distance_transform_edt(T != WATER)
ZIELE = [   # (Name, Stimmung, Auswahl der Zonen, Größe in Feldern)
    ('Brache am Bunkerfeld', 'mitten in der Stadt, jeder sieht es – Schwarzbau mit Risiko', lambda q: q['flaeche'] == 'Bunkerfeld', (12, 9)),
    ('Lagerplatz am Hafenrand', 'im Revier der Hafenleute – geht nur mit ihnen oder gegen sie', lambda q: q['art'] == 'hafen', (12, 9)),
    ('Hof am Schlachthof', 'an der Bahn, laut, keiner fragt – gut für Werkstatt und Lager', lambda q: q['art'] == 'industrie', (12, 9)),
    ('Garagenhof an der Platte', 'Zuhause der Kiezgrößen, arm – billig, viele Augen', lambda q: q['art'] in ('platte', 'platte-zentrum') and q['mitte'][1] > 40, (12, 8)),
    ('Baulücke im Kanalviertel', 'Altbau, Hinterhof – klein, unauffällig', lambda q: q['art'] in ('wohnen-einfach', 'wohnen-gut', 'altstadt') and q['mitte'][0] < 330 and q['mitte'][1] > 300, (9, 7)),
]
def summe(a):
    s = np.zeros((H + 1, W + 1)); s[1:, 1:] = a.cumsum(0).cumsum(1); return s
SF = summe(frei.astype(float)); VOR = []
for name, stimmung, wahl, (bw, bh) in (ZIELE if len(B['grundstuecke']) < 2 else []):   # stehen die Grundstücke in der Karte, wird nichts mehr vorgeschlagen
    nrs = [n for n, q in Z.items() if wahl(q)]; inz = np.isin(ZN, nrs); best = None
    for (w_, h_) in ((bw, bh), (bh, bw)):
        voll = (SF[h_:, w_:] - SF[:-h_, w_:] - SF[h_:, :-w_] + SF[:-h_, :-w_]) == w_ * h_
        ys, xs = np.nonzero(voll)
        for y, x in zip(ys[::2], xs[::2]):
            if not inz[y + h_ // 2, x + w_ // 2] or y < 40: continue
            hh = HO[y:y + h_, x:x + w_]; eben = float(hh.max() - hh.min())
            if eben > 1.0: continue
            d = float(dstr[y:y + h_, x:x + w_].min())
            if d > 5 or d < 2 or dwas[y + h_ // 2, x + w_ // 2] < 8: continue
            wert = d + eben * 2 + abs(float(dstr[y + h_ // 2, x + w_ // 2]) - (min(w_, h_) / 2 + 3)) * .3
            if best is None or wert < best[0]: best = (wert, x, y, w_, h_, eben, d)
    if best:
        _, x, y, w_, h_, eben, d = best; x, y = int(x), int(y); q = Z[int(ZN[y + h_ // 2, x + w_ // 2])]
        VOR.append(dict(id='G%d' % (len(VOR) + 2), n=name, stimmung=stimmung, f=[[x, y], [x + w_, y], [x + w_, y + h_], [x, y + h_]], groesse_m=[w_ * M, h_ * M], eben_m=round(eben, 2),
                        zur_strasse_m=round(d * M, 1), zone=q['nr'], zonenart=q['art'], flaeche=q['flaeche'], macht=q.get('macht'), hoehe_m=round(float(HO[y:y + h_, x:x + w_].mean()), 1)))
    else: print('kein Platz gefunden für:', name)
if VOR: json.dump(dict(hinweis='Vorschlag, nicht in block.json. Wird erst nach OK des Projektinhabers als Grundstück in den Generator übernommen (Regel G1).', vorhanden=['G1 Grundstück Kesselhaus'], vorschlag=VOR),
          open(ORD + '/grundstuecke-vorschlag.json', 'w'), indent=1, ensure_ascii=False)

# ---------- Bild 1: Übersicht ----------
K = 3; G0 = Image.open(ORD + '/grundriss.png').convert('RGB'); assert G0.size == (W * K, H * K)
RB = 760; im = Image.new('RGB', (W * K + RB, H * K), (250, 248, 240)); im.paste(G0, (0, 0)); g = ImageDraw.Draw(im)
# Viertel-Namen an den Schwerpunkt ihrer Zonen (Fläche → Viertel über die Zonen-Namen)
VIERTEL = [('PLATTE', lambda q: q['art'] in ('platte', 'platte-zentrum')), ('KANALVIERTEL', lambda q: q['art'].startswith('wohnen') and q['mitte'][0] < 330 and q['mitte'][1] > 290),
           ('OSTKREUZ', lambda q: q['art'] in ('wohnen-einfach', 'wohnen-gut', 'bahnhof', 'geschaeft') and q['mitte'][0] > 500 and q['mitte'][1] > 290 and q['mitte'][1] < 500),
           ('MEILE', lambda q: q['art'] == 'meile'), ('ALTER KERN', lambda q: q['art'] == 'altstadt'), ('BUNKERFELD', lambda q: q['flaeche'] == 'Bunkerfeld'), ('FESTPLATZ', lambda q: q['flaeche'] == 'Festplatz'),
           ('HÖRMA UND SÖHNE', lambda q: q['art'] == 'werk'), ('SCHLACHTHOF', lambda q: q['art'] == 'industrie'), ('HAFENRAND', lambda q: q['art'] == 'hafen'), ('VOLKSPARK', lambda q: q['flaeche'] == 'Volkspark'),
           ('WALLANLAGEN', lambda q: q['flaeche'] == 'Wallanlagen')]
for n, wahl in VIERTEL:
    qs = [q for q in Z.values() if wahl(q)]
    if not qs: continue
    fl = sum(q['felder'] for q in qs); x = sum(q['mitte'][0] * q['felder'] for q in qs) / fl; y = sum(q['mitte'][1] * q['felder'] for q in qs) / fl
    dy = {'HÖRMA UND SÖHNE': -34, 'SCHLACHTHOF': 30}.get(n, 0); dx = {'HÖRMA UND SÖHNE': -30, 'SCHLACHTHOF': 60}.get(n, 0)
    text(g, ((x + dx) * K, (y + dy) * K), n, 40, (25, 25, 25), True, (255, 255, 255), 'mm')
text(g, (W * K / 2, (H - 45) * K), 'DER STROM', 40, (255, 255, 255), True, (60, 90, 130), 'mm'); text(g, (60 * K, 280 * K), 'KANAL', 30, (255, 255, 255), True, (60, 90, 130), 'mm')
# besondere Orte, nummeriert
ORTE = [o for o in B['orte2'] if o['art'] in ('besonderer Ort', 'kampfschule', 'treffpunkt', 'sport')]
def marke(x, y, s, farbe):
    g.ellipse([x - 26, y - 26, x + 26, y + 26], fill=farbe, outline=(255, 255, 255), width=4); g.text((x, y), s, font=F(26, True), fill=(255, 255, 255), anchor='mm')
ty = 30; text(g, (W * K + 30, ty), 'Karte 2 – Der Block', 40, fett=True, rand=None); ty += 56
text(g, (W * K + 30, ty), '768 × 768 Felder = 2,3 km · 1 Feld = 3 m · %d Häuser' % len(B['haus']), 21, rand=None); ty += 46
text(g, (W * K + 30, ty), 'Besondere Orte', 28, fett=True, rand=None); ty += 42
FARBE = {'besonderer Ort': (200, 40, 40), 'kampfschule': (110, 60, 160), 'treffpunkt': (30, 30, 30), 'sport': (30, 130, 70)}
for i, o in enumerate(ORTE):
    marke(o['x'] * K, o['y'] * K, str(i + 1), FARBE[o['art']]); g.ellipse([W * K + 30, ty, W * K + 62, ty + 32], fill=FARBE[o['art']]); g.text((W * K + 46, ty + 16), str(i + 1), font=F(17, True), fill=(255, 255, 255), anchor='mm')
    text(g, (W * K + 74, ty + 3), o['n'].replace(' (unter der Hochbahn)', ' (Hochbahn)'), 21, rand=None); ty += 38
ty += 14; text(g, (W * K + 30, ty), 'Grundstücke für das Bausystem', 28, fett=True, rand=None); ty += 40
text(g, (W * K + 30, ty), 'gelb = steht in der Karte (G1 mit der Story, die anderen kauft man)', 19, (90, 90, 90), rand=None); ty += 36
def kasten(f, s, farbe, voll=True, k=K, gg=None, off=(0, 0)):
    gg = gg or g; xs = [p[0] for p in f]; ys = [p[1] for p in f]; r = [(min(xs) - off[0]) * k, (min(ys) - off[1]) * k, (max(xs) - off[0]) * k, (max(ys) - off[1]) * k]
    gg.rectangle(r, outline=(0, 0, 0), width=9); gg.rectangle(r, outline=farbe, width=5)
    return r
for g_ in B['grundstuecke']:
    r = kasten(g_['f'], g_['id'], (255, 225, 60)); text(g, (r[0], r[1] - 8), g_['id'], 34, (0, 0, 0), True, (255, 225, 60), 'lb')
    text(g, (W * K + 30, ty), '%s  %s' % (g_['id'], g_['n']), 22, fett=True, rand=None); ty += 30
    xs = [p[0] for p in g_['f']]; ys = [p[1] for p in g_['f']]
    text(g, (W * K + 30, ty), '%d × %d m · %d Stellplätze · %d Bauplätze, %d frei' % ((max(xs) - min(xs)) * M, (max(ys) - min(ys)) * M, g_['stellplaetze'], len(g_['bauplaetze']), sum(1 for b_ in g_['bauplaetze'] if b_.get('frei'))), 19, rand=None); ty += 26
    for z_ in textwrap.wrap(('%s · %s' % (g_.get('erwerb', ''), g_.get('lage', ''))).strip(' ·'), 62): text(g, (W * K + 30, ty), z_, 19, (90, 90, 90), rand=None); ty += 26
    ty += 10
    if g_['id'] != 'G1': g.ellipse([(r[0] + r[2]) / 2 - 62, (r[1] + r[3]) / 2 - 62, (r[0] + r[2]) / 2 + 62, (r[1] + r[3]) / 2 + 62], outline=(255, 225, 60), width=4)
for v in VOR:
    r = kasten(v['f'], v['id'], (255, 255, 255)); cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
    g.ellipse([cx - 62, cy - 62, cx + 62, cy + 62], outline=(0, 0, 0), width=8); g.ellipse([cx - 62, cy - 62, cx + 62, cy + 62], outline=(255, 255, 255), width=4)
    text(g, (cx + 68, cy), v['id'], 38, (0, 0, 0), True, (255, 255, 255), 'lm')
    text(g, (W * K + 30, ty), '%s  %s' % (v['id'], v['n']), 22, fett=True, rand=None); ty += 30
    text(g, (W * K + 30, ty), '%d × %d m · eben (%.1f m) · %d m zur Straße' % (v['groesse_m'][0], v['groesse_m'][1], v['eben_m'], round(v['zur_strasse_m'])), 19, rand=None); ty += 26
    for z_ in textwrap.wrap(v['stimmung'], 62): text(g, (W * K + 30, ty), z_, 19, (90, 90, 90), rand=None); ty += 26
    ty += 12
ty += 10; text(g, (W * K + 30, ty), 'Zeichen im Grundriss', 28, fett=True, rand=None); ty += 42
for farbe, s in (((231, 76, 190), 'Laden im Haus (pink)'), ((245, 166, 35), 'Kaufhalle, Supermarkt, Kiosk (orange)'), ((178, 34, 34), 'rote Linie: Hochbahn mit Stationen'), ((64, 54, 46), 'dunkle Blöcke: Bahndamm'),
                 ((203, 190, 160), 'Hof, Platz'), ((225, 210, 160), 'Sand, Brache'), ((126, 160, 96), 'Grün')):
    g.rectangle([W * K + 30, ty + 2, W * K + 62, ty + 26], fill=farbe, outline=(0, 0, 0)); text(g, (W * K + 74, ty), s, 20, rand=None); ty += 34
im.save(ORD + '/abnahme-1-uebersicht.png')

# ---------- Bild 2: Höhe und Zonen ----------
P = 2; strasse = T == ROAD; wasser = T == WATER
def hoehenbild():
    h = HO.copy(); mx = 38.0; a = np.clip(h / mx, 0, 1)
    stops = [(0, (70, 120, 90)), (.15, (150, 180, 110)), (.45, (225, 215, 150)), (.7, (205, 160, 105)), (1, (150, 95, 80))]
    rgb = np.zeros((H, W, 3))
    for (a0, c0), (a1, c1) in zip(stops, stops[1:]):
        m = (a >= a0) & (a <= a1); f = ((a - a0) / (a1 - a0))[m][:, None]; rgb[m] = np.array(c0) * (1 - f) + np.array(c1) * f
    for lv in range(5, 40, 5):
        lin = (h >= lv) ^ ndi.binary_erosion(h >= lv); rgb[lin] = rgb[lin] * .45
    rgb[wasser] = (120, 160, 200); rgb[strasse] = rgb[strasse] * .35 + np.array((40, 40, 40)) * .65; rgb[T == BUILD] = rgb[T == BUILD] * .8
    return Image.fromarray(rgb.astype(np.uint8)).resize((W * P, H * P), Image.NEAREST)
ZF = {'gruen': (140, 175, 110), 'wohnen-einfach': (222, 170, 120), 'wohnen-gut': (240, 215, 140), 'platte': (170, 175, 190), 'platte-zentrum': (120, 130, 160), 'hafen': (95, 140, 165), 'brache': (215, 205, 165),
      'altstadt': (190, 110, 85), 'meile': (225, 80, 150), 'werk': (120, 140, 95), 'bahnhof': (150, 120, 170), 'geschaeft': (240, 150, 60), 'industrie': (140, 125, 115), 'amt': (90, 110, 170)}
ZNAME = {'gruen': 'Grün', 'wohnen-einfach': 'Wohnen einfach', 'wohnen-gut': 'Wohnen gut', 'platte': 'Platte (Wohnen arm)', 'platte-zentrum': 'Platte Zentrum', 'hafen': 'Hafen (Industrie)', 'brache': 'Brache', 'altstadt': 'Alter Kern',
         'meile': 'Meile (Vergnügen)', 'werk': 'Hörma und Söhne', 'bahnhof': 'Bahnhof', 'geschaeft': 'Geschäft', 'industrie': 'Industrie (Schlachthof)', 'amt': 'Amt'}
def zonenbild():
    rgb = np.full((H, W, 3), 235.0)
    for n, q in Z.items(): rgb[ZN == n] = ZF.get(q['art'], (200, 200, 200))
    gr = (ZN != np.roll(ZN, 1, 0)) | (ZN != np.roll(ZN, 1, 1)); rgb[gr] = rgb[gr] * .75
    yy, xx = np.mgrid[0:H, 0:W]
    for n, q in Z.items():
        m_ = q.get('macht') or ''
        if not m_: continue
        mz = ZN == n; rev = 'Revier' in m_; farbe = np.array((214, 51, 138) if 'Kiez' in m_ else (239, 125, 34))
        mu = mz & (((xx + yy) % (6 if rev else 10)) < (2 if rev else 1)); rgb[mu] = farbe
    rgb[wasser] = (120, 160, 200); rgb[strasse] = (60, 60, 60)
    return Image.fromarray(rgb.astype(np.uint8)).resize((W * P, H * P), Image.NEAREST)
LEG = 330; im2 = Image.new('RGB', (W * P * 2 + 30, H * P + LEG), (250, 248, 240)); im2.paste(hoehenbild(), (0, 0)); im2.paste(zonenbild(), (W * P + 30, 0)); g = ImageDraw.Draw(im2)
text(g, (20, 16), 'HÖHE  (Linien alle 5 m)', 34, fett=True); text(g, (W * P + 50, 16), 'ZONEN UND REVIERE', 34, fett=True)
for x, y, s in ((460, 110, None), (330, 262, 'Kesselhaus'), (440, 350, None), (430, 520, None), (440, 610, None), (150, 420, None), (620, 400, None), (440, 255, None)):
    v = float(HO[y, x]); text(g, (x * P, y * P), ('%s %d m' % (s, round(v))) if s else '%d m' % round(v), 26, (0, 0, 0), True, (255, 255, 255), 'mm')
y0 = H * P + 20
for i, z_ in enumerate(('Höhe über dem Strom: Kai 2 m · Meile um %d m · Kesselhaus %d m · Platte bis %d m.' % (round(float(HO[520, 430])), round(float(HO[262, 330])), round(float(HO.max()))),
                        'Der Hang ist seit 12.11. flacher (Hochfläche etwa 36 m statt 43).', 'Höhenunterschied unter jedem Haus höchstens 3 m (Prüfer H3), keine Straße steiler als 22 % (N1).',
                        'Noch nicht gemessen: Sichtlinien (H6), also auch „Schornstein von drei Hauptstraßen sichtbar“.')): text(g, (20, y0 + i * 34), z_, 22, rand=None)
x = W * P + 50; y = y0; i = 0
for k_, n in ZNAME.items():
    cx = x + (i % 3) * 500; cy = y + (i // 3) * 36; g.rectangle([cx, cy, cx + 34, cy + 24], fill=ZF[k_], outline=(0, 0, 0)); text(g, (cx + 44, cy - 1), '%s (%d)' % (n, S2['kennzahlen']['je_art'].get(k_, 0)), 20, rand=None); i += 1
cy = y + ((i + 2) // 3) * 36 + 12
for farbe, s in (((214, 51, 138), 'Kiezgrößen: dicht schraffiert = Revier (Meile), dünn = Zuhause (Platte)'), ((239, 125, 34), 'Hafenleute: Revier am Hafenrand und Kai')):
    g.rectangle([x, cy, x + 34, cy + 24], fill=farbe, outline=(0, 0, 0)); text(g, (x + 44, cy - 1), s, 20, rand=None); cy += 34
text(g, (x, cy + 4), '%d Zonen; Zahl in Klammern = Zonen je Art. Belegung (Leute, Autos, Klassen) je Zone: art/karte2/belegung.json.' % len(Z), 19, (90, 90, 90), rand=None)
im2.save(ORD + '/abnahme-2-hoehe-zonen.png')

# ---------- Bild 3: Ausschnitte ----------
def ausschnitt(x0, y0, x1, y1, k):
    c = G0.crop((x0 * K, y0 * K, x1 * K, y1 * K)).resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST); return c
k1 = 14; ax0, ay0, ax1, ay1 = 262, 205, 372, 300; A = ausschnitt(ax0, ay0, ax1, ay1, k1); ga = ImageDraw.Draw(A)
def pt(x, y, k, o): return ((x - o[0]) * k, (y - o[1]) * k)
G1 = B['grundstuecke'][0]; kasten(G1['f'], 'G1', (255, 225, 60), k=k1, gg=ga, off=(ax0, ay0))
for b_ in G1['bauplaetze']:
    xs = [p[0] for p in b_['f']]; ys = [p[1] for p in b_['f']]; r = [*pt(min(xs), min(ys), k1, (ax0, ay0)), *pt(max(xs), max(ys), k1, (ax0, ay0))]
    ga.rectangle(r, outline=(255, 255, 255) if b_.get('frei') else (60, 60, 60), width=4); text(ga, ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), b_['id'], 22, (0, 0, 0), True, (255, 255, 255), 'mm')
WK = B['werk']; sp = WK['stellplatz']['f']; xs = [p[0] for p in sp]; ys = [p[1] for p in sp]
text(ga, pt((min(xs) + max(xs)) / 2, min(ys) - .3, k1, (ax0, ay0)), 'Stellplatz (2 Autos)', 20, anker='mb'); text(ga, pt(WK['schornstein']['x'] - 1.5, WK['schornstein']['y'], k1, (ax0, ay0)), 'Schornstein 25 m', 20, anker='rm')
text(ga, pt(330, 266.6, k1, (ax0, ay0)), 'KESSELHAUS', 24, fett=True, anker='ma'); text(ga, pt(WK['tor'][0] + 2, WK['tor'][1] - 1, k1, (ax0, ay0)), 'Tor und Zufahrt', 20, anker='lm')
gx = [p[0] for p in WK['garten']]; text(ga, pt(min(gx) + .5, min(p[1] for p in WK['garten']) + .2, k1, (ax0, ay0)), 'Garten', 20)
for m in WK.get('mauern', []):
    p = m['p']; ga.line([pt(p[0][0], p[0][1], k1, (ax0, ay0)), pt(p[1][0], p[1][1], k1, (ax0, ay0))], fill=(90, 70, 60), width=6)
text(ga, (16, 14), 'HÖRMA UND SÖHNE mit Kesselhaus-Grundstück G1 (%d × %d m gezeigt)' % ((ax1 - ax0) * M, (ay1 - ay0) * M), 30, fett=True)
text(ga, (16, 56), 'weiß = freier Bauplatz · grau = belegt (B4 Beete, B5 Werkstatt) · braune Striche = überwachsene Mauerreste (%d)' % len(WK.get('mauern', [])), 20)
text(ga, (16, A.size[1] - 40), 'oben: Bahndamm · unten: Feldstraße', 20)
k2 = 7; bx0, by0, bx1, by1 = 150, 575, 700, 690; Bh = ausschnitt(bx0, by0, bx1, by1, k2); gh = ImageDraw.Draw(Bh)
ANL = {'fischhalle': 'Fischhalle', 'bootsschuppen': 'Bootsschuppen', 'werft': 'Werft', 'kontor': 'Kontor', 'zollschuppen': 'Zollschuppen', 'tank': 'Tank', 'kran': 'Kran'}
for h in B['haus']:
    if h['art'] in ANL:
        xs = [p[0] for p in h['p']]; ys = [p[1] for p in h['p']]; r = [*pt(min(xs), min(ys), k2, (bx0, by0)), *pt(max(xs), max(ys), k2, (bx0, by0))]
        gh.rectangle(r, outline=(239, 125, 34), width=5); text(gh, ((r[0] + r[2]) / 2, r[1] - 4), ANL[h['art']], 20, (0, 0, 0), True, (255, 200, 150), 'mb')
for p in B['hafen']['lagerplaetze']:
    xs = [q[0] for q in p]; ys = [q[1] for q in p]; gh.rectangle([*pt(min(xs), min(ys), k2, (bx0, by0)), *pt(max(xs), max(ys), k2, (bx0, by0))], outline=(255, 255, 255), width=3)
for o in B['orte2']:
    if bx0 < o['x'] < bx1 and by0 < o['y'] < by1 and o['art'] in ('besonderer Ort', 'treffpunkt'):
        x, y = pt(o['x'], o['y'], k2, (bx0, by0)); gh.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(200, 40, 40), outline=(255, 255, 255), width=3); text(gh, (x + 18, y), o['n'].split(' (')[0], 20, fett=True, anker='lm')
for v in VOR:
    if v['zonenart'] == 'hafen':
        r = kasten(v['f'], v['id'], (255, 255, 255), k=k2, gg=gh, off=(bx0, by0)); text(gh, (r[2] + 8, (r[1] + r[3]) / 2), v['id'] + ' Vorschlag', 22, (0, 0, 0), True, (255, 255, 255), 'lm')
text(gh, (16, 14), 'HAFENRAND – Revier der Hafenleute (%d Hallen, %d Lagerplätze, %d Anlagen der Crew)' % (B['hafen']['hallen'], len(B['hafen']['lagerplaetze']), len(B['hafen']['anlagen'])), 30, fett=True)
text(gh, (16, 56), 'orange = Anlagen der Hafenleute (nicht kaufbar) · weiß = Lagerplatz · rote Linie = Hochbahn auf dem Viadukt', 20)
bw = max(A.size[0], Bh.size[0]); im3 = Image.new('RGB', (bw, A.size[1] + Bh.size[1] + 20), (250, 248, 240)); im3.paste(A, ((bw - A.size[0]) // 2, 0)); im3.paste(Bh, ((bw - Bh.size[0]) // 2, A.size[1] + 20))
im3.save(ORD + '/abnahme-3-ausschnitte.png')
# ---------- Bild 4: Einbahnstraßen ----------
import math
E4 = Image.blend(G0, Image.new('RGB', G0.size, (255, 255, 255)), .45); g4 = ImageDraw.Draw(E4); KN_ = {k['id']: k for k in B['netz']['knoten']}; ne = 0; le = 0; lt = 0
for k, e in zip(B['netz']['kanten'], B['vec']['edges']):
    lt += k['laenge']
    if not k.get('einbahn'): continue
    ne += 1; le += k['laenge']; p = [(q[0] * K, q[1] * K) for q in e['p']]
    if (e.get('a', k['a']) != k['a']): p = p[::-1]
    a_, b_ = KN_[k['a']], KN_[k['b']]
    if math.hypot(p[0][0] - a_['x'] * K, p[0][1] - a_['y'] * K) > math.hypot(p[-1][0] - a_['x'] * K, p[-1][1] - a_['y'] * K): p = p[::-1]
    g4.line(p, fill=(230, 90, 20), width=9)
    m = len(p) // 2; (x0, y0), (x1, y1) = p[max(0, m - 1)], p[min(len(p) - 1, m)] if len(p) > 2 else p[-1]
    if (x0, y0) == (x1, y1): (x0, y0), (x1, y1) = p[0], p[-1]
    d = math.hypot(x1 - x0, y1 - y0) or 1; tx, ty_ = (x1 - x0) / d, (y1 - y0) / d; cx, cy = (p[0][0] + p[-1][0]) / 2, (p[0][1] + p[-1][1]) / 2
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    g4.polygon([(cx + tx * 20, cy + ty_ * 20), (cx - tx * 12 - ty_ * 14, cy - ty_ * 12 + tx * 14), (cx - tx * 12 + ty_ * 14, cy - ty_ * 12 - tx * 14)], fill=(20, 20, 20), outline=(255, 255, 255))
text(g4, (30, 24), 'EINBAHNSTRASSEN: %d Abschnitte, %d %% der Netzlänge (Soll 15–25 %%)' % (ne, round(le / lt * 100)), 44, fett=True)
text(g4, (30, 84), 'orange mit Pfeil = Fahrtrichtung · nur Wohnstraßen und Gassen im alten Kern und im Altbau-Raster · Nachbarstraßen in Gegenrichtung', 26)
E4.save(ORD + '/abnahme-4-einbahn.png')
# ---------- Bild 5: Läden ----------
E5 = Image.blend(G0, Image.new('RGB', G0.size, (255, 255, 255)), .5); g5 = ImageDraw.Draw(E5); EIGEN = ('kaufhalle', 'halle', 'imbiss', 'bude', 'bahnhof', 'rathaus', 'tankstelle', 'wache', 'klinik', 'club', 'supermarkt', 'autohaus', 'fitness'); NEU = EIGEN[5:]; ne = ni = 0
for s_ in B.get('sonderbauten', []):
    if s_['hof']: g5.polygon([(q[0] * K, q[1] * K) for q in s_['hof']], fill=(190, 230, 190), outline=(20, 120, 50))
for hs, gb in zip(B['haus'], B['gebaeude']):
    if not gb.get('laden'): continue
    eig = gb['art'] in EIGEN; ne += eig; ni += not eig; farbe = (20, 150, 60) if gb['art'] in NEU else (30, 90, 200) if eig else (200, 40, 40)
    g5.polygon([(q[0] * K, q[1] * K) for q in hs['p']], fill=farbe, outline=(0, 0, 0)); cx = sum(q[0] for q in hs['p']) / len(hs['p']) * K; cy = min(q[1] for q in hs['p']) * K
    if gb['laden']['s'] not in ('currywurst', 'kiosk', 'baecker'): text(g5, (cx, cy - 2), gb['laden']['s'], 17, (0, 0, 0), True, (255, 255, 255), 'mb')
text(g5, (30, 24), 'LÄDEN UND ORTE MIT EINGANG: %d Gebäude' % (ne + ni), 44, fett=True)
text(g5, (30, 84), 'rot = Laden im Erdgeschoss eines normalen Hauses (%d) · blau = eigenes Gebäude (Kaufhalle, Hallen, Buden, Stände) · grün = neuer Sonderbau mit eigener Fläche (hellgrün) · eigene Gebäude zusammen %d' % (ni, ne), 26)
E5.save(ORD + '/abnahme-5-laeden.png')
print('Abnahme-Übersicht geschrieben: 3 Bilder · besondere Orte %d · Grundstücke vorhanden %d · vorgeschlagen %d' % (len(ORTE), len(B['grundstuecke']), len(VOR)))
for v in VOR: print('  %s %s · %s (Zone %d %s) · %d × %d m · eben %.2f m · %.0f m zur Straße · bei Feld %d,%d' % (v['id'], v['n'], v['flaeche'], v['zone'], v['zonenart'], v['groesse_m'][0], v['groesse_m'][1], v['eben_m'], v['zur_strasse_m'], v['f'][0][0], v['f'][0][1]))
