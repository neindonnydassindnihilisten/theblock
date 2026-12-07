#!/usr/bin/env python3
# THE BLOCK – Grundteile schneiden (Auftrag 2026-12-07-0040-nacht, Freigabe 00:40; Optik-Schritt 3 „Grundteile“, Plan 06.12.).
# Vorbild: Machart der Stilprobe Versuch 2 („Viel besser“, 06.12.); Felder des Fassaden-Rasters (bauzettel-raster.md): Achse 3 m, Erdgeschoss mit
# Sockel, Öffnung, Gesims; Obergeschoss je Achse ein Feld.
# Liest art/spiel/grundteile/quelle/*.png (Bildschirmfassung 1296 × 864 bzw. 864 × 864 der fal-Originale, Adressen in HERKUNFT.md).
# Schreibt art/spiel/grundteile/<satz>_<feld>.webp und art/spiel/grundteile/grundteile.json:
#   felder: {schlüssel: {"datei", "voll": [Fensterunterkante, Gesims] als Anteil der Feldhöhe – nur Erdgeschoss-Bilder, die ihre Zonen selbst zeigen}}
#   saetze: Bauart-Satz → Schlüssel je Rolle (Erdgeschoss) und Obergeschoss-Zellen
# Aufruf: python3 tools/karte3/grundteile.py
import json, os
from PIL import Image, ImageOps
Q = 'art/spiel/grundteile/quelle/'; A = 'art/spiel/grundteile/'
F = {}

def schnitt(quelle, box, name, voll=None, w=None, h=None):      # Hilfsfunktion
    im = Image.open(Q + quelle).convert('RGB').crop(box)
    if w and h: im = im.resize((w, h), Image.LANCZOS)
    im.save(A + name + '.webp', quality=86, method=6); F[name] = dict(datei=name + '.webp', **({'voll': voll} if voll else {}))

# Erdgeschoss Gründerzeit: drei Achsen zu 432 px; Sockel 690–864 px, Fensterbank ≈ 580 px, Gesims 0–100 px (gemessen am Bild, 07.12.)
schnitt('eg_gruender.png', (0, 0, 432, 864), 'g_eg_f0', voll=[(864 - 580) / 864, 100 / 864])
schnitt('eg_gruender.png', (864, 0, 1296, 864), 'g_eg_f1', voll=[(864 - 580) / 864, 100 / 864])
schnitt('eg_gruender.png', (432, 0, 864, 864), 'g_eg_t', voll=[0.0, 100 / 864])
schnitt('eg_gruender.png', (0, 0, 95, 864), 'g_eg_b', voll=[(864 - 690) / 864, 100 / 864])
# Obergeschosse: 4 Achsen × 2 Geschosse, Zelle 324 × 432 (Zeile 0 = oberes Geschoss)
for satz in ('klinker', 'platte', 'einfach'):
    for r in range(2):
        for c in range(4): schnitt('og_%s.png' % satz, (c * 324, r * 432, c * 324 + 324, r * 432 + 432), '%s_og%d' % (satz[0], r * 4 + c))
schnitt('og_klinker.png', (300, 0, 385, 432), 'k_wand')
_t = Image.open(Q + 'og_platte.png').convert('RGB').crop((20, 325, 305, 420)); _k = Image.new('RGB', (285, 380))   # Platte: Brüstungsstreifen viermal gestapelt statt gestreckt
for _r in range(4): _k.paste(_t, (0, _r * 95))
_k.save(A + 'p_wand.webp', quality=86, method=6); F['p_wand'] = dict(datei='p_wand.webp')
schnitt('og_einfach.png', (600, 0, 720, 432), 'e_wand')
# Ladenfronten: vier Läden, Erdgeschoss von Gesims (255 px) bis Sockel (775 px); je Laden Schaufenster (S) und Tür (L)
LADEN = [((15, 230), (230, 322)), ((355, 548), (548, 636)), ((662, 868), (868, 952)), ((985, 1182), (1182, 1284))]
for i, ((s0, s1), (t0, t1)) in enumerate(LADEN):
    schnitt('laden_fronten.png', (s0, 255, s1, 775), 'l_schau%d' % i, voll=[(775 - 672) / 520, 30 / 520])
    schnitt('laden_fronten.png', (t0, 255, t1, 775), 'l_tuer%d' % i, voll=[0.0, 30 / 520])
# weitere Ladenfronten (Nacht 07.12., Bild 10 und 11; Bildschirmfassung 1040 × 693): je Laden Schaufenster (S) und Tür (L), Erdgeschoss vom Schildband bis zur Sockelunterkante
for q, (y0, y1, bank), FR in (('laden_fronten2.png', (220, 628, 530), [((20, 180), (180, 258)), ((285, 447), (447, 510)), ((538, 690), (690, 765)), ((862, 1028), (795, 862))]),
                              ('laden_fronten3.png', (228, 655, 558), [((15, 185), (185, 255)), ((275, 445), (445, 512)), ((530, 700), (700, 768)), ((785, 955), (955, 1030))])):
    for (s0, s1), (t0, t1) in FR:
        i = len(LADEN); LADEN.append(None)
        schnitt(q, (s0, y0, s1, y1), 'l_schau%d' % i, voll=[(y1 - bank) / (y1 - y0), 0.04])
        schnitt(q, (t0, y0, t1, y1), 'l_tuer%d' % i, voll=[0.0, 0.04])
# Böden: vier Felder, gespiegelt zu nahtlosen Kacheln (Kante an Kante gleich)
BOX = {'kopfstein': (12, 12, 422, 422), 'gehweg': (440, 12, 850, 422), 'asphalt': (12, 440, 422, 850), 'hof': (440, 440, 850, 850)}
for n, b in BOX.items():
    t = Image.open(Q + 'boden.png').convert('RGB').crop(b); w, h = t.size; k = Image.new('RGB', (2 * w, 2 * h))
    k.paste(t, (0, 0)); k.paste(ImageOps.mirror(t), (w, 0)); k.paste(ImageOps.flip(t), (0, h)); k.paste(ImageOps.flip(ImageOps.mirror(t)), (w, h))
    k = k.resize((1024, 1024), Image.LANCZOS); k.save(A + 'b_' + n + '.webp', quality=86, method=6); F['b_' + n] = dict(datei='b_' + n + '.webp')
SAETZE = {
    'gruender': dict(arten=['altbau', 'mitte', 'kern'], F=['g_eg_f0', 'g_eg_f1'], T=['g_eg_t'], H=['g_eg_t'], B=['g_eg_b'], E=['g_eg_b'],
                     og=[['ri_og%d' % i for i in range(8)], ['k_og%d' % i for i in range(8)]], og_wand=['ri_wand', 'k_wand']),
    'einfach': dict(arten=['einfach', 'hinterhaus'], og=[['e_og%d' % i for i in range(8)]], og_wand=['e_wand']),
    'platte': dict(arten=['platte'], og=[['p_og%d' % i for i in range(8)]], og_wand=['p_wand']),
}
_ALLG = [2, 5]                                                                    # neutrale Fronten für Arten ohne eigenes Bild (Gemüse, Bekleidung); die Kaufhalle (10) nicht im Altbau (zweiter Prüfer 07.12., Befund 5)
ART = {a: n for n, arten in {0: 'baeckerei', 1: 'friseur sonnenstudio', 2: 'eckladen blumen getraenke spaeti supermarkt discounter', 4: 'kneipe hafenkneipe',
       5: 'klamotten schuhe troedel uhren optiker buchladen elektro videothek mixtape schuhreparatur', 6: 'bank post reisebuero fahrschule',
       7: 'imbiss currywurst', 8: 'fleischer', 9: 'apotheke drogerie', 11: 'cafe'}.items() for a in arten.split()}
LAEDEN = dict(S=['l_schau%d' % i for i in range(len(LADEN))], L=['l_tuer%d' % i for i in range(len(LADEN))], S_leer=['l_schau3'], L_leer=['l_tuer3'], art=ART, allg=_ALLG)
json.dump(dict(felder=F, saetze=SAETZE, laeden=LAEDEN), open(A + 'grundteile.json', 'w'), ensure_ascii=False, indent=1)
print('Grundteile: %d Felder → %sgrundteile.json' % (len(F), A))
