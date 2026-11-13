"""Kiez von Hand (V56): Grundriss aus der Entwurfskarte art/kiez/entwurf/4.webp -> art/kiez/kiez.json

Aufruf aus dem Projektordner:  python3 tools/kiez.py
Alle Punkte sind in Bildpunkten der Entwurfskarte (768 x 768) abgelesen; 4 Bildpunkte = 1 Feld, die Karte hat 192 x 192 Felder.
Erzeugt: Felder (Straße, Gehweg, Haus, Hof, Wiese, Baum, Wasser, Brücke), Haushöhen und -stile, Fahrspuren entlang der
Straßenlinien (auch schräg und geschwungen – der Verkehr fährt die Linie, nicht die Felder-Treppe), Hochbahn-Linie, Läden,
Telefone, Haltestellen, Fundsachen. Dazu art/kiez/grundriss.png (Plan) und art/kiez/vergleich.png (Plan neben Entwurf).
"""
import json, math, random, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

BAU = os.environ.get('BAU', 'neu')   # 'neu': Haus bleibt in seiner Grundfläche, fest = Grundfläche (10.11., mit dem Projektinhaber abgestimmt)
                                      # 'alt': gemalte Schrägsicht, Dach um KW je Stockwerk nach Norden, Kollision aus der gemalten Maske
SLOPP = int(os.environ.get('SLOPP', '1'))   # Spielraum in Feldern für den Malversatz (nur BAU=alt)
MASKE = os.environ.get('MASKE', 'art/kiezmal/maske/anteil.npy')   # Hausmaske aus den gemalten Stücken (tools/kiezmaske.py)
ZIEL = os.environ.get('ZIEL', 'art/kiez/kiez.json')               # MASKE=- ZIEL=... gibt die Karte ohne gemalte Maske (nur Plan)
DURCH = 'art/kiezmal/maske/durchfahrt.npy'                        # von tools/kiezdurch.py geöffnete Durchfahrten

PX = 4.0           # Bildpunkte je Feld (Autos sind gut 1 Feld lang: so stimmt das Verhältnis Auto zu Straße mit dem Entwurf)
W = H = 192
KW = .4   # Look A: Versatz des Dachs je Stockwerk (Felder), wie Kiezmal.KW im Spiel
T = dict(PAPER=0, ROAD=1, WALK=2, GRASS=3, WATER=4, BUILD=5, FENCE=6, TREE=7, HOF=8, BRIDGE=9, SAND=14)
rng = random.Random(1995)

# ---------------------------------------------------------------- Straßen: Knoten (Bildpunkte) und Kanten
N = dict(
    A0=(128, -6), AX=(110, 55), CT=(258, 70), T0=(258, -6), T2=(348, -6), A1=(105, 70), A2=(48, 258), A3=(-6, 338),
    B1=(170, 291), B2=(166, 416), B4=(300, 470),
    C1=(226, 70), C2=(226, 193),
    D1=(190, 606),
    E1=(630, 24), F1=(574, 68), E3=(496, 195), E2=(478, 222),
    G1=(348, 70), G2=(348, 193), X1=(378, 365),
    I0=(630, -6), H3=(637, 222), H5=(666, 545), K0=(672, 774),
    L1=(353, 672), M1=(462, 594), K1=(353, 774), K2=(512, 774), K3=(-6, 756),
    J9=(774, 216), J10=(774, 610),
)
# (von, bis, Breite in Feldern, Zwischenpunkte)
E = [
    ('A0', 'AX', 5, []), ('AX', 'A2', 5, [(105, 70), (72, 160), (58, 205)]),
    ('AX', 'C1', 3, []), ('T0', 'CT', 3, []), ('T2', 'G1', 3, []),          # Straße oben links, unter der Hochbahn durch
    ('A2', 'A3', 4, [(22, 303)]),
    ('A2', 'B1', 4, [(100, 268)]),                               # Brücke über den Kanal
    ('C2', 'B1', 3, [(226, 240), (205, 272)]),                   # Gasse unter der Hochbahn
    ('B1', 'B2', 4, [(166, 350)]),                               # Uferstraße
    ('B2', 'D1', 4, [(142, 452), (146, 552), (160, 590)]),       # geschwungen, westlich vom Bolzplatz
    ('B2', 'B4', 4, [(230, 433)]),
    ('C1', 'C2', 3, []), ('C1', 'CT', 3, []), ('CT', 'G1', 3, []), ('G1', 'F1', 3, []), ('G1', 'G2', 3, []),
    ('C2', 'G2', 3, []), ('G2', 'E3', 3, []), ('G2', 'X1', 3, [(349, 300)]),
    ('E1', 'F1', 4, []), ('F1', 'E3', 4, []), ('E3', 'E2', 4, []), ('E2', 'X1', 4, [(449, 252)]),
    ('X1', 'B4', 4, [(336, 421)]), ('B4', 'D1', 4, [(250, 540)]),
    ('I0', 'E1', 6, []), ('E1', 'H3', 6, []), ('H3', 'H5', 6, [(646, 330), (655, 420)]), ('H5', 'K0', 6, [(670, 650)]),
    ('E2', 'H3', 4, []), ('H3', 'J9', 4, []), ('H5', 'J10', 4, [(700, 566)]),
    ('D1', 'L1', 4, []), ('L1', 'M1', 4, [(416, 642)]), ('M1', 'H5', 4, [(540, 525), (588, 492), (625, 515)]),
    ('L1', 'K1', 4, []),
    ('X1', 'M1', 4, [(424, 485)]), ('M1', 'K2', 4, []),
    ('D1', 'K3', 6, [(100, 680)]),                               # Allee
]
SW, SWA = 2.4, 3.0    # Gehwegbreite, an der Allee
ALLEE = {('D1', 'K3'), ('H3', 'H5'), ('H5', 'K0'), ('E1', 'H3')}   # Straßenbäume
RW = 4.6            # Breite der Hochbahn in Feldern
RAIL = [(-10, 133), (778, 544)]      # Hochbahn: y = 138 + 0.522 x
CW = 26 / PX        # Breite des Kanals in Feldern
CANAL = [(-8, 446), (55, 405), (105, 362), (128, 318), (133, 285), (146, 256)]
BAHNHOF = [((70, 132), 'west'), ((462, 572), 'ost')]     # Bahnsteige entlang der Hochbahn (x von, bis in Bildpunkten)

# Flächen (Bildpunkte)
Z_UFER = [(0, 345), (48, 262), (160, 262), (160, 418), (95, 480), (0, 498)]
Z_UFERPLATZ = [(0, 498), (95, 480), (152, 424), (152, 474), (132, 512), (0, 512)]
Z_MARKT = [(588, 48), (614, 48), (614, 214), (490, 214)]
Z_BOLZ = [(172, 428), (290, 464), (216, 584), (166, 592), (158, 500)]
Z_FELD = [(200, 442), (250, 462), (206, 546), (163, 520)]          # das Spielfeld selbst
Z_PARK = [(366, 398), (396, 412), (420, 490), (446, 596), (412, 636), (376, 652), (350, 668), (322, 642), (232, 596), (240, 566), (284, 520), (300, 482), (335, 440)]   # ganzer Block, Häuser stehen drauf
PARKWEGE = [[(258, 552), (290, 560), (318, 575), (332, 602), (340, 630), (352, 664)], [(318, 575), (345, 560), (368, 542), (376, 514)],
            [(300, 536), (330, 533), (350, 516), (352, 494)], [(280, 588), (298, 576), (318, 575)], [(332, 602), (356, 596), (374, 572), (368, 542)]]


# ---------------------------------------------------------------- Häuser von Hand (abgezeichnet aus dem Entwurf)
# Dach: rot (Ziegel), braun (alte Ziegel), grau (Schiefer/Pappe), gelb (heller Putz), flach (Kies), karo (Dachterrasse)
# R = Häuserzeile: Vorderkante (Punkte an der Straße), Tiefe, Grundstücke (Anteil, Dach, Stockwerke[, eigene Tiefe])
# H = einzelnes Haus als Fläche. Punkte, die auf Gehweg oder Straße liegen, werden an die Gehwegkante geschoben.
HAND = [
    dict(name='Parkblock', mitte=(330, 560), boden='park',
         hof=[[(350, 440), (392, 426), (412, 500), (384, 516), (346, 492)]],
         R=[
             ([(346, 432), (322, 458), (300, 484), (284, 520)], 22, [(.22, 'braun', 4), (.16, 'braun', 3), (.36, 'grau', 5, 30), (.26, 'grau', 3)]),
             ([(384, 410), (420, 490), (446, 596)], 26, [(.12, 'grau', 4), (.1, 'gelb', 3), (.18, 'grau', 4, 34), (.14, 'braun', 3), (.16, 'rot', 4, 31), (.14, 'rot', 4), (.16, 'rot', 4)]),
             ([(444, 604), (412, 636), (376, 652)], 22, [(.3, 'rot', 4), (.35, 'karo', 2), (.35, 'grau', 4, 32)]),
             ([(232, 596), (322, 642)], 26, [(.3, 'rot', 4), (.28, 'rot', 3), (.22, 'grau', 4), (.2, 'grau', 3)]),
         ],
         H=[
             ([(228, 590), (240, 566), (262, 576), (250, 600)], 'rot', 4),                        # Flügel an der Westecke
             ([(364, 592), (398, 585), (404, 616), (372, 628)], 'grau', 3),                       # Hinterhaus
             ([(359, 463), (373, 460), (376, 480), (362, 484)], 'gelb', 2),
             ([(296 + 7 * math.cos(i * math.pi / 5), 526 + 7 * math.sin(i * math.pi / 5)) for i in range(10)], 'braun', 5),   # Türmchen
         ]),
    dict(name='Marktblock', mitte=(545, 320), boden='hof',
         flaeche=[(460, 270), (478, 241), (616, 236), (632, 404), (600, 412), (499, 336), (442, 328), (424, 316)],
         garten=[[(530, 331), (548, 331), (548, 345), (530, 345)], [(555, 268), (580, 268), (580, 290), (555, 290)]],
         baum=[(568, 279), (564, 303), (582, 363), (540, 338)],
         R=[
             ([(478, 241), (616, 236)], 26, [(.25, 'grau', 4), (.42, 'rot', 5), (.33, 'rot', 5)]),
             ([(622, 264), (626, 312), (630, 362), (632, 404)], 30, [(.33, 'rot', 5), (.37, 'rot', 4, 40), (.3, 'grau', 4)]),
             ([(458, 264), (424, 316)], 22, [(.5, 'rot', 4), (.5, 'rot', 4)]),
             # Südwestseite am Markt als eine Zeile (10.11., Projektinhaber: Häuser standen krumm und
             # nicht bündig - sie waren einzeln von Hand abgelesen, 24 bis 33 Grad statt der 27 Grad der Kante)
             ([(447, 331), (578, 398)], 24, [(.36, 'braun', 4), (.32, 'grau', 3), (.32, 'gelb', 3)]),
         ],
         H=[
             ([(476, 276), (514, 301), (503, 320), (465, 294)], 'gelb', 3),
             ([(525, 264), (538, 264), (539, 286), (526, 286)], 'rot', 4),                         # Seitenflügel (war 6, höher als die Vorderhäuser)
             ([(527, 286), (539, 286), (541, 310), (529, 310)], 'grau', 3),
             ([(506, 279), (516, 279), (516, 293), (506, 293)], 'flach', 1),
             ([(546, 293), (554, 293), (555, 309), (547, 309)], 'flach', 1),
             ([(564, 323), (576, 323), (577, 337), (565, 337)], 'flach', 1),
             ([(550, 345), (566, 345), (566, 357), (550, 357)], 'rot', 2),
         ]),
]

HAND += [
    dict(name='Hofblock West', mitte=(175, 150),
         garten=[[(140, 110), (170, 110), (170, 145), (140, 145)]], baum=[(155, 128), (185, 165)],
         R=[([(131, 66), (98, 156)], 24, 'rot5 rot4 rot5'), ([(138, 62), (170, 70)], 22, 'rot4'),
            ([(102, 177), (160, 207), (210, 233)], 24, 'rot4 rot5 grau4 grau3'), ([(219, 152), (219, 205)], 22, 'grau4 rot3')],
         H=[([(172, 78), (219, 90), (219, 150), (172, 140)], 'flach', 2), ([(150, 100), (165, 100), (165, 118), (150, 118)], 'grau', 3)]),
    dict(name='Nordblock', mitte=(195, 30), baum=[(205, 22), (190, 30)],
         R=[([(135, 45), (245, 60)], 22, 'rot4 rot5 rot4 rot4'), ([(133, 2), (125, 40)], 22, 'gelb5 grau4'), ([(250, 2), (250, 45)], 20, 'rot3 grau4')]),
    dict(name='Nord 2', mitte=(300, 30),
         R=[([(266, 58), (340, 58)], 20, 'grau3 grau4 grau3'), ([(266, 2), (266, 38)], 18, 'grau4 rot3'), ([(340, 2), (340, 38)], 18, 'grau5 grau4')]),
    dict(name='Nord 3', mitte=(450, 30), baum=[(500, 30), (540, 25)],
         R=[([(358, 58), (560, 57)], 22, 'grau4 grau3 grau5 braun4 rot5 rot4'), ([(357, 2), (357, 36)], 20, 'grau5 grau3'), ([(600, 10), (566, 45)], 22, 'rot5 rot4')],
         H=[([(440, 8), (466, 8), (466, 34), (440, 34)], 'grau', 3), ([(395, 2), (425, 2), (425, 30), (395, 30)], 'grau', 4)]),
    dict(name='Rasterblock', mitte=(285, 135),
         garten=[[(270, 138), (296, 138), (296, 160), (270, 160)]], baum=[(282, 150)],
         R=[([(233, 84), (233, 186)], 26, 'rot4 rot5 grau4'), ([(262, 186), (342, 186)], 24, 'rot3 rot4 grau4')],
         H=[([(302, 86), (342, 86), (342, 146), (302, 146)], 'flach', 2), ([(262, 86), (296, 86), (296, 104), (262, 104)], 'gelb', 3),
            ([(270, 112), (284, 112), (284, 126), (270, 126)], 'flach', 1), ([(290, 116), (298, 116), (298, 130), (290, 130)], 'flach', 1)]),
    dict(name='Block am Markt Nord', mitte=(420, 135),
         garten=[[(380, 105), (450, 105), (450, 150), (380, 150)]], baum=[(385, 115), (410, 112), (400, 140), (440, 135)],
         R=[([(358, 82), (548, 82)], 20, 'grau3 grau4 grau3 grau5 grau4 grau3 grau4'), ([(552, 86), (500, 172)], 24, 'grau4 rot5 rot4 gelb4'),
            ([(358, 184), (488, 184)], 24, 'rot4 gelb3 rot5 rot4'), ([(358, 104), (358, 160)], 20, 'grau3 rot4')],
         H=[([(455, 105), (498, 105), (498, 150), (455, 150)], 'flach', 2)]),
    dict(name='Block Süd Raster', mitte=(290, 225), baum=[(318, 280), (330, 272), (300, 266)],
         R=[([(236, 202), (342, 202)], 22, 'rot4 gelb3 grau4 grau5'), ([(342, 226), (342, 262)], 22, 'grau4 grau3')],
         H=[([(238, 226), (262, 226), (262, 246), (238, 246)], 'rot', 3), ([(280, 236), (300, 236), (300, 250), (280, 250)], 'flach', 1)]),
    dict(name='Dreieck', mitte=(405, 240),
         R=[([(374, 203), (452, 203)], 20, 'grau4 grau5 grau4'), ([(456, 226), (436, 256), (404, 300)], 20, 'grau4 grau3 grau5'), ([(360, 226), (360, 292)], 20, 'grau3 grau4 grau4')]),
    dict(name='Uferblock', mitte=(250, 380),
         garten=[[(235, 380), (300, 385), (295, 410), (240, 405)]], baum=[(268, 345), (300, 372), (230, 392)],
         R=[([(222, 290), (290, 312), (352, 338)], 26, 'grau4 gelb3 grau5 rot4 rot5'), ([(352, 372), (322, 416), (296, 452)], 22, 'rot4 grau4 karo3 karo3'),
            ([(182, 408), (232, 420), (280, 446)], 22, 'grau4 grau3 grau5 grau4'), ([(182, 300), (180, 392)], 22, 'grau3 grau4 grau3 grau5')],
         H=[([(215, 345), (240, 345), (240, 372), (215, 372)], 'grau', 2), ([(262, 352), (290, 360), (284, 380), (256, 372)], 'flach', 1)]),
    dict(name='Bahnblock', mitte=(480, 500), baum=[(455, 455), (500, 540)],
         R=[([(404, 392), (436, 485), (458, 580)], 24, 'grau4 grau3 grau5 grau4 grau3 grau4 gelb4'), ([(418, 388), (482, 424), (532, 452), (578, 478)], 26, 'rot4 rot5 rot5 grau4'),
            ([(474, 572), (540, 512), (578, 486)], 16, 'karo3 gelb4 karo3 gelb4')],
         H=[([(470, 470), (495, 480), (488, 500), (463, 490)], 'grau', 2), ([(505, 490), (528, 497), (522, 516), (500, 509)], 'grau', 3), ([(450, 520), (476, 528), (470, 548), (444, 540)], 'flach', 1)]),
    dict(name='Südblock Mitte', mitte=(560, 690), baum=[(600, 740), (575, 668), (540, 668)],
         R=[([(478, 598), (545, 540), (572, 516)], 22, 'grau4 grau3 grau5 grau4', (540, 600)), ([(474, 606), (488, 650)], 22, 'grau4 grau3', (540, 600)),
            ([(500, 668), (570, 624), (640, 578)], 20, 'grau3 grau4 grau3 grau4 rot4'), ([(645, 600), (648, 690), (652, 766)], 24, 'rot5 grau4 rot4 grau5 rot4'),
            ([(490, 672), (516, 766)], 22, 'rot4 grau3 rot4')],
         H=[([(596, 512), (634, 534), (634, 558), (604, 552)], 'rot', 4), ([(505, 585), (530, 575), (540, 600), (515, 610)], 'grau', 3), ([(520, 620), (548, 608), (556, 628), (528, 640)], 'grau', 2),
            ([(520, 690), (548, 690), (548, 766), (520, 766)], 'rot', 4), ([(548, 740), (592, 740), (592, 766), (548, 766)], 'rot', 3),
            ([(556, 696), (590, 696), (590, 730), (556, 730)], 'flach', 2), ([(596, 690), (622, 690), (622, 722), (596, 722)], 'grau', 3)]),
    dict(name='Südblock West', mitte=(420, 720), baum=[(430, 745), (410, 690)],
         R=[([(366, 682), (418, 658), (458, 618)], 22, 'grau4 rot4 rot5 rot4'), ([(468, 640), (498, 766)], 22, 'rot4 rot5 grau4 rot4'), ([(364, 700), (364, 766)], 22, 'grau4 grau5')],
         H=[([(400, 700), (430, 700), (430, 730), (400, 730)], 'flach', 1)]),
    dict(name='Ost Süd', mitte=(735, 690), baum=[(745, 630), (730, 705)],
         R=[([(690, 590), (694, 680), (696, 766)], 26, 'grau5 rot4 rot5 grau4 grau4'), ([(712, 584), (766, 616)], 20, 'grau4 grau3')],
         H=[([(735, 650), (766, 650), (766, 690), (735, 690)], 'rot', 3), ([(738, 715), (766, 715), (766, 750), (738, 750)], 'grau', 2)]),
    dict(name='Ost Mitte', mitte=(720, 330),
         garten=[[(705, 260), (760, 260), (760, 292), (705, 292)]], baum=[(715, 270), (740, 275), (720, 350), (750, 430)],
         R=[([(658, 236), (666, 330), (674, 420), (678, 468)], 28, 'grau5 grau4 grau5 grau4 rot4 rot5 rot4'), ([(690, 234), (766, 232)], 22, 'rot4 rot5 rot4')],
         H=[([(712, 300), (745, 300), (745, 330), (712, 330)], 'grau', 3), ([(730, 360), (766, 360), (766, 400), (730, 400)], 'rot', 4), ([(700, 400), (740, 405), (736, 450), (700, 445)], 'rot', 4)]),
    dict(name='Nordost', mitte=(720, 100),
         garten=[[(715, 100), (738, 100), (738, 140), (715, 140)]], baum=[(705, 85), (720, 112), (725, 160), (715, 30)],
         R=[([(652, 4), (656, 110), (658, 200)], 28, 'rot5 rot4 rot5 grau5 grau4'), ([(688, 204), (766, 200)], 24, 'grau5 grau4 grau5')],
         H=[([(740, 20), (766, 20), (766, 80), (740, 80)], 'grau', 4), ([(740, 84), (766, 84), (766, 150), (740, 150)], 'grau', 5), ([(684, 40), (735, 40), (735, 58), (684, 58)], 'rot', 4),
            ([(700, 95), (712, 95), (712, 135), (700, 135)], 'flach', 1), ([(690, 150), (705, 150), (705, 165), (690, 165)], 'flach', 1)]),
    dict(name='Nordwest', mitte=(40, 60), baum=[(25, 25), (22, 50), (60, 110)],
         R=[([(108, 2), (92, 55), (84, 80), (60, 140)], 22, 'gelb5 gelb5 rot4 rot4')],
         H=[([(0, 60), (55, 75), (48, 100), (0, 90)], 'rot', 4), ([(0, 95), (45, 105), (40, 130), (0, 122)], 'rot', 3), ([(30, 20), (60, 25), (55, 50), (28, 45)], 'grau', 3)]),
    dict(name='West an der Bahn', mitte=(15, 225), garten=[[(0, 225), (20, 228), (15, 262), (0, 262)]],
         R=[([(50, 182), (36, 212), (28, 250)], 20, 'grau3 rot4 grau3')], H=[([(0, 190), (22, 196), (18, 222), (0, 220)], 'grau', 2)]),
    dict(name='Südwest', mitte=(60, 590), baum=[(75, 572), (30, 620), (100, 575)],
         R=[([(4, 516), (126, 516)], 24, 'braun4 grau4 rot5 grau3 rot4'), ([(130, 518), (132, 560), (146, 598)], 24, 'rot5 rot4 rot4'),
            ([(150, 622), (92, 668), (4, 732)], 24, 'gelb5 grau4 gelb5 grau4 gelb4 grau5')],
         H=[([(40, 560), (62, 560), (62, 590), (40, 590)], 'rot', 3), ([(80, 600), (110, 596), (114, 620), (84, 624)], 'grau', 2), ([(8, 560), (30, 560), (30, 600), (8, 600)], 'rot', 4)]),
    dict(name='Süd', mitte=(230, 720), baum=[(160, 700), (200, 680), (240, 690), (300, 715)],
         R=[([(208, 626), (342, 682)], 26, 'rot5 rot4 braun4 grau4 rot5'), ([(190, 634), (120, 690), (40, 750)], 24, 'rot4 gelb5 grau4 gelb4 grau5'), ([(342, 700), (342, 766)], 22, 'rot4 rot4')],
         H=[([(178, 700), (240, 700), (240, 724), (178, 724)], 'grau', 3), ([(178, 728), (240, 728), (240, 766), (178, 766)], 'flach', 2),
            ([(246, 722), (286, 722), (286, 766), (246, 766)], 'rot', 4), ([(290, 735), (330, 735), (330, 766), (290, 766)], 'rot', 3)]),
]
DACH_ST = dict(rot=1, braun=0, grau=2, gelb=0, flach=5, karo=0)


def _raus(p):
    """Punkt (Felder) aus Straße und Gehweg an die Gehwegkante schieben"""
    x, y = p
    for _ in range(3):
        for e in E:
            pts = edge_pts(e); lim = e[2] / 2 + (SWA if (e[0], e[1]) in ALLEE else SW) + .12
            for a, b in zip(pts, pts[1:]):
                dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy or 1
                u = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)); qx, qy = a[0] + u * dx, a[1] + u * dy
                d = math.hypot(x - qx, y - qy)
                if d < lim:
                    if d < 1e-6: continue
                    x, y = qx + (x - qx) / d * lim, qy + (y - qy) / d * lim
    return (x, y)


def _ran(p):
    """Punkt (Felder) an die Gehwegkante der nächsten Straße ziehen, wenn er knapp dahinter liegt (kein Dreckstreifen vor dem Haus)"""
    x, y = _raus(p); best = None
    for e in E:
        pts = edge_pts(e); lim = e[2] / 2 + (SWA if (e[0], e[1]) in ALLEE else SW) + .12
        for a, b in zip(pts, pts[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy or 1
            u = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)); qx, qy = a[0] + u * dx, a[1] + u * dy
            d = math.hypot(x - qx, y - qy)
            if d - lim < 3.2 and (best is None or d - lim < best[0]): best = (d - lim, qx, qy, d, lim)
    if best and best[0] > .05:
        _, qx, qy, d, lim = best
        x, y = qx + (x - qx) / d * lim, qy + (y - qy) / d * lim
    return _raus((x, y))


def _zeile(front, tiefe, plots, mitte):
    """Häuserzeile in einzelne Häuser teilen: Vorderkante folgt der Straße, Rückseite um die Tiefe nach innen"""
    f = [_ran(t2(p)) for p in front]; m = t2(mitte)
    seg = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(f, f[1:])]; tot = sum(seg)
    def nrm(i):          # Normale des Abschnitts i, nach innen
        a, b = f[i], f[i + 1]; L = seg[i] or 1; nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        if (m[0] - a[0]) * nx + (m[1] - a[1]) * ny < 0: nx, ny = -nx, -ny
        return nx, ny
    def at(s):           # Punkt und Normale bei Länge s
        s = max(0, min(tot, s)); i = 0
        while i < len(seg) - 1 and s > seg[i]: s -= seg[i]; i += 1
        a, b = f[i], f[i + 1]; u = s / (seg[i] or 1)
        return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u), nrm(i)
    cum = [0]
    for q in seg: cum.append(cum[-1] + q)
    out = []; s0 = 0
    for pl in plots:
        s1 = s0 + pl[0] * tot; d = (pl[3] if len(pl) > 3 else tiefe) / PX
        fr = [at(s0)] + [((f[i][0], f[i][1]), None) for i in range(1, len(f) - 1) if s0 + .3 < cum[i] < s1 - .3] + [at(s1)]
        vorn = []; hinten = []
        for k, (p, n) in enumerate(fr):
            if n is None:    # Knick: gemittelte Normale
                i = [j for j in range(1, len(f) - 1) if f[j] == p][0]; n1, n2 = nrm(i - 1), nrm(i); L = math.hypot(n1[0] + n2[0], n1[1] + n2[1]) or 1
                n = ((n1[0] + n2[0]) / L, (n1[1] + n2[1]) / L)
            vorn.append(p); hinten.append((p[0] + n[0] * d, p[1] + n[1] * d))
        a, b = vorn[0], vorn[-1]
        poly = organisch(vorn, hinten, m, random.Random(int(s0 * 97 + f[0][0] * 31 + f[0][1] * 7)))
        out.append(dict(p=poly, d=pl[1], h=pl[2], a=math.atan2(b[1] - a[1], b[0] - a[0])))
        s0 = s1
    return out


def organisch(vorn, hinten, m, r):
    """Kleine, feste Abweichungen je Haus, damit eine Zeile nicht wie am Lineal aussieht (10.11., Wunsch des
    Projektinhabers: die leichten Verschiebungen der gemalten Fassung wirkten organisch). Die Vorderkante geht nie
    über die Gehwegkante hinaus - sie weicht höchstens zurück. So bleibt Zeichnung = Kollision.
      - Rückseite ungleich tief (je Ecke 88 bis 112 %)
      - leicht verdreht (bis 1,3 Grad), die vorgerückte Ecke wird zurückgeschoben
      - kleine Fuge zum Nachbarn (0 bis 0,25 Felder) oder ein kleiner Rücksprung (0,15 bis 0,45 Felder)"""
    a, b = vorn[0], vorn[-1]
    ux, uy = b[0] - a[0], b[1] - a[1]; L = math.hypot(ux, uy) or 1; ux /= L; uy /= L
    nx, ny = -uy, ux                                     # Normale nach innen (zur Blockmitte)
    if (m[0] - a[0]) * nx + (m[1] - a[1]) * ny < 0: nx, ny = -nx, -ny
    # Rückseite ungleich tief
    hinten = [(vx + (hx - vx) * r.uniform(.88, 1.12), vy + (hy - vy) * r.uniform(.88, 1.12)) for (vx, vy), (hx, hy) in zip(vorn, hinten)]
    pts = vorn + hinten[::-1]
    # Fuge oder Rücksprung
    fuge = r.uniform(0, .25) if r.random() < .6 else 0
    ruck = r.uniform(.15, .45) if r.random() < .3 else 0
    def schieb(q, ds, dn): return (q[0] + ux * ds + nx * dn, q[1] + uy * ds + ny * dn)
    pts = [schieb(q, (fuge if i in (len(vorn) - 1, len(vorn)) else 0) * -1, ruck) for i, q in enumerate(pts)]
    # leicht verdrehen um die Mitte der Vorderkante, dann so weit zurück, dass keine Ecke vor der Kante liegt
    w = math.radians(r.uniform(-1.3, 1.3)); cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    def dreh(q):
        dx, dy = q[0] - cx, q[1] - cy
        return (cx + dx * math.cos(w) - dy * math.sin(w), cy + dx * math.sin(w) + dy * math.cos(w))
    pts = [dreh(q) for q in pts]
    vor = min((q[0] - a[0]) * nx + (q[1] - a[1]) * ny for q in pts)   # negativ = vor der Kante
    if vor < 0: pts = [schieb(q, 0, -vor) for q in pts]
    return pts


def haeuser():
    """alle von Hand gesetzten Häuser als Flächen in Feldern, im Uhrzeigersinn, mit First-Richtung und sichtbaren Wänden"""
    hs = []
    hr = random.Random(77)
    for B in HAND:
        for R in B.get('R', []):
            front, tiefe, plots = R[0], R[1], R[2]
            if isinstance(plots, str):      # 'rot4 grau3:30 gelb5*1.4' = Dach+Stockwerke[:Tiefe][*Breite]
                pl = []
                for w in plots.split():
                    g = 1.0
                    if '*' in w: w, g = w.split('*'); g = float(g)
                    tf = None
                    if ':' in w: w, tf = w.split(':'); tf = float(tf)
                    d = w.rstrip('0123456789'); hh = int(w[len(d):])
                    if hr.random() < .4: hh = max(2, min(6, hh + hr.choice([-1, 1, 1])))
                    g *= hr.uniform(.8, 1.25)
                    pl.append([g, d, hh] + ([tf] if tf else []))
                tot = sum(p[0] for p in pl)
                plots = [tuple([p[0] / tot] + p[1:]) for p in pl]
            for h in _zeile(front, tiefe, plots, R[3] if len(R) > 3 else B['mitte']): h['b'] = B['name']; hs.append(h)
        for (poly, d, h) in B.get('H', []):
            p = [_raus(t2(q)) for q in poly]
            # First entlang der längsten Kante
            k = max(range(len(p)), key=lambda i: math.hypot(p[(i + 1) % len(p)][0] - p[i][0], p[(i + 1) % len(p)][1] - p[i][1]))
            a, b = p[k], p[(k + 1) % len(p)]
            hs.append(dict(p=p, d=d, h=h, a=math.atan2(b[1] - a[1], b[0] - a[0]), b=B['name'], rund=len(p) >= 8))
    for h in hs:
        p = h['p']; A = sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))
        if A < 0: p.reverse()
    return hs


def schluessel(h):
    """fester Name je Haus (für die gemalten Hausbilder, tools/kiezhausplan.py): Lage der Mitte in halben Feldern.
    Rückt ein Haus um mehr als ein halbes Feld, gilt es als neues Haus und wird neu gemalt; alles andere bleibt zugeordnet."""
    p = h['p']; cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
    return f'{int(round(cx * 2))}_{int(round(cy * 2))}'


def nachbarn(hs):
    """je Kante: Höhe des Nachbarn dahinter (0 = frei, >= eigene Höhe = Wand unsichtbar)"""
    def drin(q, o):
        return bool(in_poly(np.array([q[0]]), np.array([q[1]]), o['p'])[0])
    for h in hs:         # je Kante: Höhe des Nachbarn dahinter (0 = frei, >= eigene Höhe = Wand unsichtbar)
        p = h['p']; w = []
        for i in range(len(p)):
            a, b = p[i], p[(i + 1) % len(p)]; L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = (b[1] - a[1]) / L, -(b[0] - a[0]) / L
            best = 0
            for u in (.25, .5, .75):
                q = (a[0] + (b[0] - a[0]) * u + nx * .3, a[1] + (b[1] - a[1]) * u + ny * .3)
                hh = max([o['h'] for o in hs if o is not h and drin(q, o)] or [0])
                best = hh if u == .25 else min(best, hh)
            w.append(best)
        h['w'] = w
    return hs


# ---------------------------------------------------------------- Häuser entwirren: Überlappungen wegschneiden, zugebaute Höfe öffnen
def _fl(p):
    return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2


def _halb(poly, n, c):
    """Teil des Vielecks mit n·p <= c"""
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        da, db = n[0] * a[0] + n[1] * a[1] - c, n[0] * b[0] + n[1] * b[1] - c
        if da <= 0: out.append(a)
        if (da < 0 < db) or (db < 0 < da):
            u = da / (da - db); out.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))
    return out


def _huelle(pts):
    P = sorted(set((round(x, 4), round(y, 4)) for x, y in pts))
    if len(P) < 3: return P
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in P:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def _schnitt(P, A):
    """Fläche von P innerhalb der (konvexen) Hülle von A"""
    for i in range(len(A)):
        a, b = A[i], A[(i + 1) % len(A)]; dx, dy = b[0] - a[0], b[1] - a[1]
        P = _halb(P, (dy, -dx), dy * a[0] - dx * a[1])
        if len(P) < 3: return 0
    return abs(_fl(P))


def _bb(p):
    xs = [q[0] for q in p]; ys = [q[1] for q in p]
    return min(xs), min(ys), max(xs), max(ys)


def entwirren(hs):
    """spätere Häuser an früheren abschneiden (am Rand der früheren Hülle, wo am meisten übrig bleibt)"""
    kept = []
    for h in hs:
        P = list(h['p']); A0 = abs(_fl(P))
        for k in kept:
            a, b = _bb(P), k['bb']
            if a[2] < b[0] or b[2] < a[0] or a[3] < b[1] or b[3] < a[1]: continue
            Hk = k['hull']
            if _schnitt(P, Hk) < .08: continue
            best = None
            for i in range(len(Hk)):
                q, r = Hk[i], Hk[(i + 1) % len(Hk)]; dx, dy = r[0] - q[0], r[1] - q[1]
                Q = _halb(P, (-dy, dx), -dy * q[0] + dx * q[1])
                if len(Q) >= 3 and (best is None or abs(_fl(Q)) > abs(_fl(best))): best = Q
            P = best or []
            if len(P) < 3: break
        if len(P) >= 3 and abs(_fl(P)) >= max(1.5, .3 * A0):
            if _fl(P) < 0: P.reverse()
            h['p'] = P; h['bb'] = _bb(P); h['hull'] = _huelle(P); kept.append(h)
    return kept


def strasse_frei(hs):
    """Häuser an der Gehwegkante abschneiden (11.11., Meldung des Projektinhabers: Haus ragt auf die Straße).
    _raus schiebt nur die Eckpunkte hinaus; eine gerade Hauskante zwischen zwei Ecken kann an einer Kurve trotzdem
    in Gehweg und Fahrbahn schneiden. Je Straßenstück, dessen Bereich das Haus überdeckt, wird das Haus an der
    Parallelen im Abstand Fahrbahn/2 + Gehweg abgeschnitten (auf der Seite, auf der das Haus steht)."""
    out = []
    for h in hs:
        P = list(h['p']); A0 = abs(_fl(P))
        for e in E:
            pts = edge_pts(e); lim = e[2] / 2 + (SWA if (e[0], e[1]) in ALLEE else SW) + .05
            for a, b in zip(pts, pts[1:]):
                if len(P) < 3: break
                dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
                if L < 1e-6: continue
                ux, uy = dx / L, dy / L; nx, ny = -uy, ux
                pr = [(q[0] - a[0]) * ux + (q[1] - a[1]) * uy for q in P]
                if max(pr) < -.3 or min(pr) > L + .3: continue
                sd = [(q[0] - a[0]) * nx + (q[1] - a[1]) * ny for q in P]
                if min(abs(v) for v in sd) > lim + 2 and (min(sd) > 0 or max(sd) < 0): continue
                cx_ = sum(q[0] for q in P) / len(P); cy_ = sum(q[1] for q in P) / len(P)
                sg = 1 if (cx_ - a[0]) * nx + (cy_ - a[1]) * ny >= 0 else -1
                # behalten: sg * (n·(p-a)) >= lim  <=>  (-sg*n)·p <= -sg*(n·a) - lim
                P = _halb(P, (-sg * nx, -sg * ny), -sg * (nx * a[0] + ny * a[1]) - lim)
        if len(P) >= 3 and abs(_fl(P)) >= max(1.5, .3 * A0):
            if _fl(P) < 0: P.reverse()
            if abs(_fl(P)) < A0 - .05: h['p'] = P; h['bb'] = _bb(P); h['hull'] = _huelle(P)
            out.append(h)
    return out


def teilen(h, s0, gap=2.6):
    """Haus quer zur Firstrichtung bei Längenposition s0 teilen, Lücke = Durchfahrt"""
    ux, uy = math.cos(h['a']), math.sin(h['a'])
    pr = [q[0] * ux + q[1] * uy for q in h['p']]; lo, hi = min(pr), max(pr)
    s0 = max(lo + 1.6 + gap / 2, min(hi - 1.6 - gap / 2, s0))
    out = []
    if s0 - gap / 2 - lo >= 1.4:
        out.append(dict(h, p=_halb(h['p'], (ux, uy), s0 - gap / 2)))
    if hi - s0 - gap / 2 >= 1.4:
        out.append(dict(h, p=_halb(h['p'], (-ux, -uy), -(s0 + gap / 2))))
    for o in out:
        o['bb'] = _bb(o['p']); o['hull'] = _huelle(o['p'])
    return out


def t2(p):
    return (p[0] / PX, p[1] / PX)


def seg_dist(px, py, a, b):
    ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy or 1e-9
    u = np.clip(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1)
    return np.hypot(px - (ax + u * dx), py - (ay + u * dy))


def poly_dist(px, py, pts):
    d = np.full(px.shape, 1e9)
    for a, b in zip(pts, pts[1:]):
        d = np.minimum(d, seg_dist(px, py, a, b))
    return d


def in_poly(px, py, poly):
    inside = np.zeros(px.shape, bool)
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        c = ((y1 > py) != (y2 > py)) & (px < (x2 - x1) * (py - y1) / ((y2 - y1) or 1e-9) + x1)
        inside ^= c
    return inside


def edge_pts(e):
    return [t2(N[e[0]])] + [t2(p) for p in e[3]] + [t2(N[e[1]])]


def build():
    yy, xx = np.mgrid[0:H, 0:W]
    cx, cy = xx + .5, yy + .5
    t = np.zeros((H, W), int)                 # 0 = noch frei (Blockinneres)
    res = np.zeros((H, W), bool)              # reservierte Flächen (keine Häuser)
    special = np.zeros((H, W), int)           # nur für den Malplan: 1 Markt, 2 Spielfeld, 3 Parkweg, 4 unter der Hochbahn, 5 Ufermauer

    # Kanal und Flächen
    dcan = poly_dist(cx, cy, [t2(p) for p in CANAL])
    ufer = in_poly(cx, cy, [t2(p) for p in Z_UFER])
    t[ufer] = T['GRASS']; res |= ufer
    wasser = (dcan < CW / 2) & (cy > 245 / PX)
    t[wasser] = T['WATER']; res |= wasser
    special[(dcan >= CW / 2) & (dcan < CW / 2 + .8) & ufer] = 5
    up = in_poly(cx, cy, [t2(p) for p in Z_UFERPLATZ]); t[up] = T['WALK']; res |= up
    markt = in_poly(cx, cy, [t2(p) for p in Z_MARKT]); t[markt] = T['WALK']; res |= markt; special[markt] = 1
    bolz = in_poly(cx, cy, [t2(p) for p in Z_BOLZ]); t[bolz] = T['WALK']; res |= bolz
    feld = in_poly(cx, cy, [t2(p) for p in Z_FELD]); t[feld] = T['HOF']; special[feld] = 2
    park = in_poly(cx, cy, [t2(p) for p in Z_PARK])

    # Straßen und Gehwege
    road = np.zeros((H, W), bool); walk = np.zeros((H, W), bool)
    for e in E:
        d = poly_dist(cx, cy, edge_pts(e))
        w = e[2]
        road |= d < w / 2
        walk |= d < w / 2 + (SWA if (e[0], e[1]) in ALLEE else SW)
    walk &= ~road
    t[walk & (t != T['WATER'])] = T['WALK']
    t[road & (t == T['WATER'])] = T['BRIDGE']
    t[road & (t != T['BRIDGE'])] = T['ROAD']
    special[road | walk] = np.where(special[road | walk] == 5, 0, special[road | walk])

    # unter der Hochbahn: Streifen ohne Häuser
    drail = poly_dist(cx, cy, [t2(p) for p in RAIL])
    unter = (drail < RW / 2 + .5) & (t == 0)
    t[unter] = T['HOF']; res |= unter
    special[(drail < RW / 2 + .5) & (special == 0)] = 4

    # Blöcke: Randbebauung mit Hinterhof
    ht = np.zeros((H, W), int); st = np.zeros((H, W), int)
    frei = (t == 0) | (park & (t == 0))
    lab, n = ndimage.label(frei)
    dist = ndimage.distance_transform_edt(frei)
    handk = {}
    for B in HAND:
        mx, my = t2(B['mitte']); handk[int(lab[int(my), int(mx)])] = B
    for k in range(1, n + 1):
        m = lab == k
        if k in handk:       # Block von Hand: Boden jetzt, Häuser weiter unten
            B = handk[k]
            if B.get('flaeche'):
                t[m & in_poly(cx, cy, [t2(p) for p in B['flaeche']])] = T['HOF']
            elif B.get('boden') != 'park':
                t[m] = T['HOF']
            continue
        # Blöcke ohne Hand-Eintrag (Stand V56: zwei Reste am Kanal und im Südosten) sind in Look A als offene Höfe gemalt – also offener Platz, keine Code-Häuser
        t[m] = T['HOF']
        continue
        area = int(m.sum())
        ys, xs = np.where(m)
        ccx, ccy = xs.mean(), ys.mean()
        tief = 4.5 if area > 290 else 12
        ring = m & (dist <= tief)
        innen = m & ~ring
        if innen.sum() < 27:
            ring = m; innen = np.zeros_like(m)
        # Häuser: Abschnitte rund um den Blockmittelpunkt, je eigene Höhe und eigener Stil
        per = max(4, int(round(math.sqrt(area) * 4 / 8)))
        ang = np.arctan2(cy - ccy, cx - ccx)
        sek = np.floor((ang + math.pi) / (2 * math.pi) * per).astype(int) % per
        hs = [rng.choice([3, 3, 4, 4, 5]) for _ in range(per)]
        ss = [rng.choice([0, 1, 2]) for _ in range(per)]
        t[ring] = T['BUILD']
        ht[ring] = np.array(hs)[sek[ring]]
        st[ring] = np.array(ss)[sek[ring]]
        t[innen] = T['HOF']
        # Hinterhof: Wiese, Bäume, Schuppen
        iy, ix = np.where(innen)
        cand = list(zip(ix.tolist(), iy.tolist()))
        rng.shuffle(cand)
        for (x, y) in cand[:max(0, len(cand) // 22)]:
            for a in range(-1, 2):
                for b in range(-1, 2):
                    if 0 <= x + a < W and 0 <= y + b < H and innen[y + b, x + a] and rng.random() < .7:
                        t[y + b, x + a] = T['GRASS']
        for (x, y) in cand[:len(cand) // 14]:
            t[y, x] = T['TREE']; ht[y, x] = 1; st[y, x] = rng.randrange(4)
        sch = [c for c in cand if dist[c[1], c[0]] > tief + 1.2][: len(cand) // 40]
        for (x, y) in sch:
            hh = rng.choice([1, 1, 2]); s2 = rng.choice([0, 1, 2])
            for a in range(2):
                for b in range(rng.choice([1, 2])):
                    if x + a < W and y + b < H and innen[y + b, x + a]:
                        t[y + b, x + a] = T['BUILD']; ht[y + b, x + a] = hh; st[y + b, x + a] = s2
        # Durchfahrten: vom Gehweg in den Hof
        if innen.sum() >= 27:
            rand = [(x, y) for (x, y) in zip(xs.tolist(), ys.tolist()) if ring[y, x]]
            rng.shuffle(rand)
            made = 0
            for (x, y) in rand:
                if made >= (2 if area > 2000 else 1):
                    break
                for (a, b) in ((0, -1), (1, 0), (0, 1), (-1, 0)):
                    ox, oy = x - a, y - b
                    if not (0 <= ox < W and 0 <= oy < H) or t[oy, ox] != T['WALK']:
                        continue
                    weg = []; q = (x, y); ok = False
                    for _ in range(12):
                        if not (0 <= q[0] < W and 0 <= q[1] < H) or not m[q[1], q[0]]:
                            break
                        if innen[q[1], q[0]]:
                            ok = True; break
                        weg.append(q); q = (q[0] + a, q[1] + b)
                    if ok and len(weg) >= 2:
                        for (wx, wy) in weg:
                            t[wy, wx] = T['HOF']; ht[wy, wx] = 0
                        made += 1
                        break

    # Park (liegt in einem Block): Wiese, Wege, Bäume; an der Straße offen
    pk = park & ~road & ~walk
    t[pk] = T['GRASS']; ht[pk] = 0
    for w in PARKWEGE:
        d = poly_dist(cx, cy, [t2(p) for p in w])
        pw = pk & (d < .7)
        t[pw] = T['WALK']; special[pw] = 3

    # Blöcke von Hand: Höfe, Gärten, Häuser
    pm = np.zeros((H, W), int)
    for B in HAND:
        for q in B.get('hof', []):
            mm = in_poly(cx, cy, [t2(p) for p in q]) & ~road & ~walk; t[mm] = T['HOF']
        for q in B.get('garten', []):
            mm = in_poly(cx, cy, [t2(p) for p in q]) & ~road & ~walk; t[mm] = T['GRASS']
    hs = strasse_frei(entwirren(haeuser()))
    # Splitter raus (10.11.): Reste des Entwirrens, dünner als 2 Felder oder kleiner als 8 Felder - als Haus unglaubwürdig
    def _dick(h):
        # Fläche und Radius des größten einbeschriebenen Kreises (feines Raster): ein Keil hat viel Fläche, aber keinen Platz
        p = h['p']; A = abs(_fl(p)); a = _bb(p); F = 8
        gx, gy = np.meshgrid(np.arange(a[0] - 1, a[2] + 1, 1 / F) + .5 / F, np.arange(a[1] - 1, a[3] + 1, 1 / F) + .5 / F)
        m = in_poly(gx, gy, p)
        return A, ndimage.distance_transform_edt(m).max() / F
    frei_t = (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['TREE'], T['ROAD'], T['BRIDGE'], 0)
    def maske(h):
        a = _bb(h['p']); x0, y0 = max(0, int(a[0]) - 1), max(0, int(a[1]) - 1); x1, y1 = min(W, int(a[2]) + 2), min(H, int(a[3]) + 2)
        m = np.zeros((H, W), bool); m[y0:y1, x0:x1] = in_poly(cx[y0:y1, x0:x1], cy[y0:y1, x0:x1], h['p'])
        return m & ~road & ~walk
    def silhouette(h):   # Look A: Dach um Stockwerke*KW nach oben versetzt (gemalte Schrägsicht) – im Hof/auf der Wiese ist das auch Haus
        s = h['h'] * KW if BAU == 'alt' else 0; a = _bb(h['p']); x0, y0 = max(0, int(a[0]) - 1), max(0, int(a[1] - s) - 1); x1, y1 = min(W, int(a[2]) + 2), min(H, int(a[3]) + 2)
        m = np.zeros((H, W), bool)
        for k in range(5):
            d = s * k / 4; m[y0:y1, x0:x1] |= in_poly(cx[y0:y1, x0:x1], cy[y0:y1, x0:x1], [(q[0], q[1] - d) for q in h['p']])
        return m & ~road & ~walk
    offen = 0; aufg = np.zeros((H, W), bool)
    for runde in range(80):
        M = [silhouette(h) for h in hs]
        bau = np.zeros((H, W), bool)
        for m in M: bau |= m
        geh = np.isin(t, frei_t) & ~bau
        lab2, n2 = ndimage.label(geh)
        drau = set(np.unique(lab2[(road | walk) & geh]).tolist()) - {0}
        zu = [k for k in range(1, n2 + 1) if k not in drau and (lab2 == k).sum() >= 4 and not (aufg & (lab2 == k)).any()]
        if not zu: break
        k = zu[0]; comp = lab2 == k; ring = ndimage.binary_dilation(comp, iterations=2)
        aussen = ndimage.binary_dilation(np.isin(lab2, list(drau)), iterations=2)
        best = None
        for i, h in enumerate(hs):
            if not (M[i] & ring).any() or not (M[i] & aussen).any(): continue
            ux, uy = math.cos(h['a']), math.sin(h['a'])
            pr = [q[0] * ux + q[1] * uy for q in h['p']]; L = max(pr) - min(pr); tief = abs(_fl(h['p'])) / max(L, .1)
            if L < 6.4: continue
            if best is None or tief < best[0]: best = (tief, i)
        if best is None:          # nicht zu öffnen: Hof wird Garten, nichts darf dort liegen
            t[comp & (t != T['TREE'])] = T['GRASS']; special[comp] = 6; aufg |= comp; offen += 1; print('  zu bleibt bei', int(np.where(comp)[1].mean()), int(np.where(comp)[0].mean()), 'Felder', int(comp.sum())); continue
        i = best[1]; h = hs[i]; ys, xs = np.where(comp)
        s0 = (xs.mean() + .5) * math.cos(h['a']) + (ys.mean() + .5) * math.sin(h['a'])
        hs[i:i + 1] = teilen(h, s0)
    print('Höfe geöffnet nach', runde, 'Runden, nicht erreichbar:', offen)
    # erst jetzt, nach dem Teilen: Schuppen dürfen klein sein, Häuser nicht (Innenradius mind. 1,25 Felder)
    vorher = len(hs); hs = [h for h in hs if (lambda A, r: A >= 8 and r >= (.9 if h['h'] <= 1 else 1.25))(*_dick(h))]
    print('Splitter entfernt:', vorher - len(hs))
    nachbarn(hs)
    # Was man sieht, ist auch da (V56): Liegt die Maske aus den gemalten Stücken vor
    # (tools/kiezmaske.py alle), gilt sie statt der Plan-Silhouette. fal malt Häuser kleiner
    # und etwas versetzt; ohne das läuft man gegen Nichts und durch gemalte Wände.
    # Straßenfelder bleiben frei, sonst stehen Autos vor gemalten Dachüberständen.
    durch = np.load(DURCH) if (BAU == 'alt' and os.path.exists(DURCH)) else None
    bild = None
    if BAU == 'alt' and os.path.exists(MASKE):
        anteil = np.load(MASKE)
        bild = anteil >= .5
        # Durchfahrten, die das Modell zugemalt hat, wieder öffnen (tools/kiezdurch.py)
        pass
        # Nischen: ein Feld, das auf drei Seiten von Haus umgeben ist und selbst zu einem
        # Drittel unter gemaltem Dach liegt, gehört dazu. Das sind Sackgassen zwischen zwei
        # Häusern – so bleibt die Karte sogar besser begehbar (97,1 % statt 96,3 %).
        nb = sum(np.roll(bild, s, ax).astype(int) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)))
        bild |= (anteil >= .3) & (nb >= 3)
        bild &= ~np.isin(t, (T['ROAD'], T['BRIDGE']))
        print('Maske aus den gemalten Stücken:', int(bild.sum()), 'Felder Haus')
    # Die Grundfläche aus dem Plan gilt immer. Grund (Meldung des Projektinhabers, 10.11.,
    # "ich kann immer noch auf der Wand laufen"): Die gemalten Stücke haben auf Wunsch keine
    # schwarzen Umrisse. Unten geht die Fassade deshalb ohne Linie in den Gehweg über, meine
    # Flächenerkennung schlägt beides zu einer Fläche zusammen, und die ist überwiegend
    # Gehweg – die ganze Wand fiel aus der Maske. Das Bild kann die Wand also gar nicht
    # melden. Darum: Grundfläche (Plan) fest, der gemalte Überhang kommt nur dazu.
    def grund(h):
        a = _bb(h['p']); x0, y0 = max(0, int(a[0]) - 1), max(0, int(a[1]) - 1)
        x1, y1 = min(W, int(a[2]) + 2), min(H, int(a[3]) + 2)
        m = np.zeros((H, W), bool)
        m[y0:y1, x0:x1] = in_poly(cx[y0:y1, x0:x1], cy[y0:y1, x0:x1], h['p'])
        # fal setzt das Haus beim Malen bis zu einem Feld daneben (gemessen: kein fester
        # Versatz, es weicht je Haus ab). Damit niemand auf dem gemalten Wandfuß steht,
        # reicht die feste Fläche ein Feld über die Grundfläche hinaus - nie auf die Fahrbahn.
        # Nur nach Süden, denn dort steht die gemalte Wand. Der Streifen darf auch in Höfe
        # und Wiesen reichen; zugemauerte Durchfahrten macht tools/kiezdurch.py danach
        # wieder auf. Die Fahrbahn bleibt immer frei.
        zu = m.copy()
        for _ in range(SLOPP): zu |= np.roll(zu, 1, 0)
        weich = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND']))
        return (m | (zu & weich)) & ~road
    for h in sorted(hs, key=lambda h: h['h']):
        mm = silhouette(h)
        if bild is not None: mm = (mm & bild) | grund(h)
        if durch is not None: mm &= ~durch        # zugemalte Durchfahrten bleiben offen
        t[mm] = T['BUILD']; ht[mm] = h['h']; st[mm] = DACH_ST[h['d']]; pm[mm] = 1
    if bild is not None:
        # gemalte Hausfelder, die keine Plan-Silhouette trifft: dem nächsten Haus zuschlagen
        rest = bild & (t != T['BUILD'])
        if durch is not None: rest &= ~durch
        if rest.any():
            _, (iy, ix) = ndimage.distance_transform_edt(t != T['BUILD'], return_indices=True)
            ys, xs = np.where(rest)
            t[rest] = T['BUILD']; pm[rest] = 1
            ht[rest] = ht[iy[rest], ix[rest]]; st[rest] = st[iy[rest], ix[rest]]
            print('  dazu', int(rest.sum()), 'Felder ohne Plan-Haus')
    for B in HAND:
        for q in B.get('baum', []):
            x, y = int(q[0] / PX), int(q[1] / PX)
            if t[y, x] in (T['HOF'], T['GRASS']): t[y, x] = T['TREE']; ht[y, x] = 1; st[y, x] = rng.randrange(4)

    # Bäume
    def baeume(mask, anteil, abstand=2):
        ys, xs = np.where(mask)
        c = list(zip(xs.tolist(), ys.tolist())); rng.shuffle(c)
        gesetzt = []
        for (x, y) in c:
            if len(gesetzt) >= len(c) * anteil:
                break
            if any(abs(x - a) < abstand and abs(y - b) < abstand for (a, b) in gesetzt):
                continue
            t[y, x] = T['TREE']; ht[y, x] = 1; st[y, x] = rng.randrange(4); gesetzt.append((x, y))
    baeume(ufer & (t == T['GRASS']) & (dcan > CW / 2 + 1.2), .11)
    baeume(pk & (t == T['GRASS']), .13)
    baeume(markt & (t == T['WALK']) & (ndimage.distance_transform_edt(markt) > 2.5), .035, 4)
    baeume(bolz & (t == T['WALK']) & ~feld & (ndimage.distance_transform_edt(bolz & ~feld) > 1.2), .09, 3)

    # Straßenbäume an Allee und Hauptstraße
    stree = []
    for e in E:
        if (e[0], e[1]) not in ALLEE:
            continue
        pts = edge_pts(e); w = e[2]
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            s = 3.0
            while s < L - 3:
                for side in (-1, 1):
                    x = int(a[0] + ux * s - uy * side * (w / 2 + 1.3)); y = int(a[1] + uy * s + ux * side * (w / 2 + 1.3))
                    if 0 < x < W - 1 and 0 < y < H - 1 and t[y, x] == T['WALK'] and all(t[y + q, x + p] in (T['WALK'], T['ROAD']) for p in (-1, 0, 1) for q in (-1, 0, 1)):
                        t[y, x] = T['TREE']; ht[y, x] = 1; st[y, x] = rng.randrange(4); stree.append(y * W + x)
                s += 5
    t[t == 0] = T['WALK']
    return t, ht, st, special, stree, pm, hs


# ---------------------------------------------------------------- Fahrspuren entlang der Straßenlinien
def lanes(t):
    deg = {}
    for e in E:
        deg[e[0]] = deg.get(e[0], 0) + 1; deg[e[1]] = deg.get(e[1], 0) + 1
    breit = {}
    for e in E:
        for k in (e[0], e[1]):
            breit[k] = max(breit.get(k, 0), e[2])
    nodes = []; used = {}
    ends = {}     # (kante, richtung) -> (erster Knoten, letzter Knoten)

    def sample(pts, off, trim0, trim1):
        # Linie um off nach rechts versetzen, in Schritten von 1 Feld abtasten
        segs = []
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 1e-6:
                continue
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            segs.append(((a[0] - uy * off, a[1] + ux * off), (b[0] - uy * off, b[1] + ux * off), L, math.atan2(uy, ux)))
        tot = sum(s[2] for s in segs)
        out = []; s = trim0
        while s <= tot - trim1 + 1e-6:
            r = s
            for (a, b, L, ang) in segs:
                if r <= L or (a, b, L, ang) == segs[-1]:
                    u = min(1, r / L)
                    out.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, ang)); break
                r -= L
            s += 1.0
        if not out and segs:      # sehr kurze Kante: ein Punkt in der Mitte
            r = tot / 2
            for (a, b, L, ang) in segs:
                if r <= L or (a, b, L, ang) == segs[-1]:
                    u = min(1, r / L); out.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, ang)); break
                r -= L
        return out

    for ei, e in enumerate(E):
        pts = edge_pts(e); w = e[2]
        for di in (0, 1):
            p = pts if di == 0 else pts[::-1]
            n0, n1 = (e[0], e[1]) if di == 0 else (e[1], e[0])
            tr0 = breit[n0] / 2 + 1.0 if deg[n0] > 1 else 1.2
            tr1 = breit[n1] / 2 + 1.0 if deg[n1] > 1 else 1.2
            sm = sample(p, w / 4, tr0, tr1)
            ids = []
            for (x, y, ang) in sm:
                if not (0.5 <= x < W - .5 and 0.5 <= y < H - .5):
                    continue
                d = int(round(ang / (math.pi / 2))) % 4       # 0 Ost, 1 Süd, 2 West, 3 Nord (Winkel) -> DIRS: N O S W
                dd = [1, 2, 3, 0][d]
                key = (int(y) * W + int(x)) * 4 + dd
                if key in used:
                    continue
                used[key] = len(nodes)
                nodes.append(dict(x=int(x), y=int(y), d=dd, a=round(ang, 3), px=round(x, 2), py=round(y, 2), nx=[], key=key))
                ids.append(len(nodes) - 1)
            for a, b in zip(ids, ids[1:]):
                nodes[a]['nx'].append(b)
            if ids:
                ends[(ei, di)] = (ids[0], ids[-1], n0, n1)
    # Kreuzungen: jedes Ende mit jedem Anfang (kein Wenden, außer am Kartenrand oder in der Sackgasse)
    for (ei, di), (i0, i1, n0, n1) in ends.items():
        outs = [(ej, dj, v) for (ej, dj), v in ends.items() if v[2] == n1 and not (ej == ei and dj != di)]
        if not outs:
            outs = [(ei, 1 - di, ends[(ei, 1 - di)])] if (ei, 1 - di) in ends else []
        for (ej, dj, v) in outs:
            nodes[i1]['nx'].append(v[0])
    return nodes


# ---------------------------------------------------------------- Läden, Telefone, Haltestellen, Fundsachen
def objekte(t):
    obj = []
    geh = np.isin(t, (T['WALK'], T['HOF'], T['GRASS'], T['SAND'], T['ROAD'], T['BRIDGE']))
    lab, n = ndimage.label(geh)
    drin = set(np.unique(lab[(t == T['ROAD']) | (t == T['WALK'])]).tolist()) - {0}
    erreichbar = np.isin(lab, list(drin))
    belegt = set()

    def frei(x, y):
        return all((x + a, y + b) not in belegt for a in range(-2, 3) for b in range(-2, 3))

    def such(px, py, test, r=14):
        x0, y0 = int(px / PX), int(py / PX)
        best = None; bd = 1e9
        for y in range(max(1, y0 - r), min(H - 1, y0 + r)):
            for x in range(max(1, x0 - r), min(W - 1, x0 + r)):
                if t[y, x] not in (T['WALK'], T['HOF']) or not erreichbar[y, x] or not frei(x, y) or not test(x, y):
                    continue
                d = math.hypot(x - x0, y - y0) + (4 if test is amwand and t[y - 1, x] != T['BUILD'] else 0)
                if d < bd:
                    bd = d; best = (x, y)
        if best:
            belegt.add(best)
        return best
    nb = lambda x, y, typ: any(t[y + b, x + a] == typ for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    # Läden ein Feld von der Wand weg (Look A: gemalte Dächer ragen über den Gehweg, direkt an der Wand wäre der Laden verdeckt)
    nb8 = lambda x, y, typ: any(t[y + b, x + a] == typ for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b)
    amhaus2 = lambda x, y: t[y, x] == T['WALK'] and not nb8(x, y, T['BUILD']) and any(t[y + b, x + a] == T['BUILD'] for a, b in ((2, 0), (-2, 0), (0, 2), (0, -2)))
    nb24 = lambda x, y, typ: any(t[y + b, x + a] == typ for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2) if a or b)
    amhaus3 = lambda x, y: t[y, x] == T['WALK'] and not nb24(x, y, T['BUILD']) and any(t[y + b, x + a] == T['BUILD'] for a, b in ((3, 0), (-3, 0), (0, 3), (0, -3)))
    # kein Laden nördlich eines Hauses: das gemalte Dach ragt nach Norden über den Gehweg (Look A), dort wäre er verdeckt
    suedfrei = lambda x, y: t[y + 2, x] != T['BUILD'] and t[y + 3, x] != T['BUILD']
    amhaus_alt = lambda x, y: suedfrei(x, y) and (amhaus3(x, y) or amhaus2(x, y))
    # Neue Bauweise (10.11., mit dem Projektinhaber abgestimmt): das Haus bleibt in seiner
    # Grundfläche, nichts hängt über den Gehweg. Läden stehen deshalb direkt an der Wand,
    # bevorzugt an einer Südwand (die ist von oben zu sehen), nie an der Bordsteinkante.
    def amwand(x, y):
        if t[y, x] != T['WALK'] or nb(x, y, T['ROAD']): return False
        for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1)):
            if t[y + b, x + a] == T['BUILD'] and t[y - b, x - a] == T['WALK']: return True
        return False
    amhaus = amwand
    amrand = lambda x, y: t[y, x] == T['WALK'] and nb(x, y, T['ROAD'])
    platz = lambda x, y: all(t[y + b, x + a] in (T['WALK'], T['HOF']) for a in (-1, 0, 1) for b in (-1, 0, 1))

    def laden(s, px, py, test=amhaus, r=14, **kw):
        p = such(px, py, test, r)
        if p:
            # Richtung von der Hauswand weg (Matte und Schild rücken dorthin, weg vom gemalten Dachüberstand)
            ax = ay = 0
            for a, b in ((0, -1), (1, 0), (-1, 0), (0, 1), (2, 0), (-2, 0), (0, 2), (0, -2), (3, 0), (-3, 0), (0, 3), (0, -3)):
                if t[p[1] + b, p[0] + a] == T['BUILD']:
                    ax, ay = -(a > 0) + (a < 0), -(b > 0) + (b < 0)
                    break
            obj.append(dict(k='shop', x=p[0], y=p[1], s=s, ax=ax, ay=ay, **kw))
    laden('kopier', 520, 240, r=24)      # Mixtape-Laden am Markt (r größer: seit strasse_frei liegt die Wand etwas weiter weg)
    laden('bude', 560, 200, platz, n=0)  # Kiosk auf dem Markt
    laden('bude', 110, 240, platz, n=1)  # Kiosk am Bahnhof West
    laden('bude', 130, 640, amhaus, n=2) # Kiosk an der Allee
    laden('bude', 500, 470, platz, n=3)  # Kiosk am Bahnhof Ost
    laden('waffen', 440, 560)            # Hehler
    laden('klinik', 690, 236)
    laden('wache', 690, 590)
    laden('lack', 290, 300, platz)       # unter der Hochbahn
    laden('presse', 430, 395, platz)
    laden('bombe', 80, 500, platz)
    laden('baumarkt', 640, 660, platz)  # Baumarkt im Südosten (neu, Vorbereitung für Heists)
    laden('tuner', 560, 650, platz)     # Werkstatt fürs Autotunen (neu)
    laden('autos', 60, 110, platz)      # Autohändler oben links
    for i, (px, py) in enumerate([(250, 90), (590, 250), (120, 610), (640, 120), (330, 690), (430, 300), (30, 240), (480, 700), (700, 480)]):
        p = such(px, py, amhaus)
        if p:
            obj.append(dict(k='phone', x=p[0], y=p[1], g=i % 3, lvl=i // 3))
    for (px, py) in [(600, 232), (150, 280), (230, 640), (650, 480), (400, 60)]:
        p = such(px, py, amrand)
        if p:
            obj.append(dict(k='bus', x=p[0], y=p[1]))
    picks = ['heal', 'heal', 'armor', 'mp', 'dose', 'flinte', 'granate', 'tinte', 'flamme', 'geld', 'dose', 'geld', 'zettel', 'rausch', 'geld', 'leben', 'zucker', 'blitz']
    lose = [(x, y) for y in range(2, H - 2) for x in range(2, W - 2) if t[y, x] in (T['HOF'], T['GRASS'], T['WALK']) and erreichbar[y, x]]
    rng.shuffle(lose)
    k = 0
    for (x, y) in lose:
        if k >= 60:
            break
        if frei(x, y):
            belegt.add((x, y)); obj.append(dict(k='pick', x=x, y=y, p=picks[k % len(picks)])); k += 1
    k = 0
    for (x, y) in lose:
        if k >= 14:
            break
        if frei(x, y) and t[y, x] in (T['WALK'], T['GRASS']) and sum(t[y + b, x + a] in (T['BUILD'], T['TREE']) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 2:
            belegt.add((x, y)); obj.append(dict(k='heft', x=x, y=y)); k += 1
    sp = such(548, 238, amhaus) or (137, 60)
    return obj, sp


# Crew-Reviere im Kiez (Vorschlag): Kings oben links, Dogs unten rechts, Bombers unten links; Mitte bleibt Niemandsland.
OWN_WUNSCH = [((20, 12), 0), ((60, 22), 0), ((48, 8), 0), ((172, 150), 1), ((150, 176), 1), ((178, 100), 1), ((30, 168), 2), ((19, 134), 2), ((107, 177), 2)]


def own(t):
    out = []
    for (x0, y0), g in OWN_WUNSCH:
        best = None; bd = 1e9
        for y in range(max(1, y0 - 8), min(H - 1, y0 + 8)):
            for x in range(max(1, x0 - 8), min(W - 1, x0 + 8)):
                if t[y, x] == T['BUILD']:
                    d = (x - x0) ** 2 + (y - y0) ** 2
                    if d < bd:
                        bd = d; best = (x, y)
        if best:
            out.append([best[0], best[1], g])
    return out


def vec():
    r2 = lambda pts: [[round(x, 2), round(y, 2)] for (x, y) in pts]
    z = lambda poly: r2([t2(p) for p in poly])
    return dict(edges=[dict(p=r2(edge_pts(e)), w=e[2], sw=SWA if (e[0], e[1]) in ALLEE else SW) for e in E],
                canal=z(CANAL), cw=round(CW, 2), ufer=z(Z_UFER), uferplatz=z(Z_UFERPLATZ), markt=z(Z_MARKT), bolz=z(Z_BOLZ), feld=z(Z_FELD), park=z(Z_PARK),
                wege=[z(w) for w in PARKWEGE],
                hand=[dict(f=z(B['flaeche']) if B.get('flaeche') else None, hof=[z(q) for q in B.get('hof', [])], garten=[z(q) for q in B.get('garten', [])]) for B in HAND])


def rle(a):
    f = a.flatten().tolist(); out = []; i = 0
    while i < len(f):
        j = i
        while j < len(f) and f[j] == f[i]:
            j += 1
        out += [f[i], j - i]; i = j
    return out


COL = {0: '#ffffff', 1: '#3b3b3d', 2: '#b9b8b1', 3: '#6f9a4c', 4: '#2f5f8f', 5: '#8a6a52', 6: '#b9b8b1', 7: '#2f6b2a', 8: '#cbb68c', 9: '#6b6b70', 14: '#e0c890'}


def bild(t, ht, st, special, nodes, obj, pfad, spuren=True):
    S = 6
    im = Image.new('RGB', (W * S, H * S)); g = ImageDraw.Draw(im)
    for y in range(H):
        for x in range(W):
            c = COL[int(t[y, x])]
            if t[y, x] == T['BUILD']:
                v = 110 + int(ht[y, x]) * 14 + int(st[y, x]) * 9
                c = (v, int(v * .72), int(v * .58))
            if special[y, x] == 2: c = '#b56a4a'
            if special[y, x] == 3: c = '#d8c9a0'
            g.rectangle([x * S, y * S, x * S + S - 1, y * S + S - 1], fill=c)
    # Hochbahn
    a, b = [t2(p) for p in RAIL]
    g.line([a[0] * S, a[1] * S, b[0] * S, b[1] * S], fill='#20242c', width=int(RW * S))
    g.line([a[0] * S, a[1] * S, b[0] * S, b[1] * S], fill='#8b8f98', width=2)
    if spuren:
        for n in nodes:
            for j in n['nx']:
                m = nodes[j]
                g.line([n['px'] * S, n['py'] * S, m['px'] * S, m['py'] * S], fill='#ffd84a', width=1)
    sym = {'shop': '#ff3bd0', 'phone': '#00e0ff', 'bus': '#ffffff'}
    for o in obj:
        if o['k'] in sym:
            g.ellipse([o['x'] * S - 3, o['y'] * S - 3, o['x'] * S + S + 3, o['y'] * S + S + 3], fill=sym[o['k']], outline='black')
    im.save(pfad)
    return im


def main():
    t, ht, st, special, stree, pm, hs = build()
    nodes = lanes(t)
    obj, sp = objekte(t)
    a, b = [t2(p) for p in RAIL]
    data = dict(w=W, h=H, name='Kiez', t=rle(t), ht=rle(ht), st=rle(st), sp=rle(special), stree=stree, spawn=list(sp), obj=obj, own=own(t),
                lanes=[[n['x'], n['y'], n['d'], n['a'], n['px'], n['py'], n['nx']] for n in nodes],
                rail=dict(a=[round(a[0], 2), round(a[1], 2)], b=[round(b[0], 2), round(b[1], 2)], w=RW, h=1.6,
                          bhf=[[q[0][0] / PX, q[0][1] / PX] for q in BAHNHOF]),
                pm=rle(pm), haus=[dict(k=schluessel(h), p=[[round(x, 2), round(y, 2)] for (x, y) in h['p']], h=h['h'], d=h['d'], a=round(h['a'], 3), w=h['w'], r=1 if h.get('rund') else 0) for h in hs],
                vec=vec())
    json.dump(data, open(ZIEL, 'w'), separators=(',', ':'))
    im = bild(t, ht, st, special, nodes, obj, 'art/kiez/grundriss.png')
    ent = Image.open('art/kiez/entwurf/4.webp').convert('RGB').resize((W * 6, H * 6))
    V = Image.new('RGB', (W * 12 + 8, H * 6), 'white'); V.paste(ent, (0, 0)); V.paste(im, (W * 6 + 8, 0)); V.save('art/kiez/vergleich.png')
    Image.blend(ent, bild(t, ht, st, special, nodes, obj, 'art/kiez/grundriss-ohne.png', False), .5).save('art/kiez/ueberlagert.png')
    import collections
    print('Felder', dict(collections.Counter(t.flatten().tolist())), 'Spurknoten', len(nodes), 'Objekte', len(obj), 'Start', sp)
    tot = sum(1 for n in nodes if not n['nx'])
    print('Knoten ohne Fortsetzung', tot)


if __name__ == '__main__':
    main()
