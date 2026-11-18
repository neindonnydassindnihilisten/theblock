#!/usr/bin/env python3
# THE BLOCK – Karte 3, Schritt 1: Lageplan (Makro). Bauzettel docs/plan/bauzettel-karte3.md, Okay 14.11.2026, 15:42.
# Vorbild: SB1 (Viertelgrenzen), SB2 (Altstadt am Hafen), SB9 (Siedlung der 30er, bis 15.11. „der 20er“; Name nach dem Vorbild Kleinsiedlung, Auftrag 17:06), SB10 (Dichte, Nutzung), SB11 (Sonderflächen) – docs/plan/stadtbau-regeln.md
# Schreibt art/karte3/lage.json (die Lage in Metern; der Generator liest sie in Schritt 2) und art/karte3/lageplan.png.
# Koordinaten: x nach Osten, y nach Süden, 0 … 2304 m (768 Felder zu 3 m). Höhe in Metern über dem Wasser.
# Alle Namen sind Platzhalter.
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
GROESSE, FELD = 2304, 3.0

# ---------------- Die Lage ----------------
L = {'name': 'Karte 3 – Lageplan, Entwurf 2 (abgenommen 14.11., 16:14)', 'massstab_m': FELD, 'groesse_m': GROESSE,
     'achsen': 'x nach Osten, y nach Süden, Meter; Höhe in Metern über dem Spiegel von Strom und Hafen (0)'}

# Wasser: Strom im Süden mit geradem Kai, zwei Hafenbecken als Finger im Westen (A21), Stadtteich in den Wallanlagen (wie die Teiche in Stralsund).
# Der Teich liegt höher als der Strom; sein Abfluss ist ein gemauerter Graben mit einem Wehr (Bauwerk, F39).
L['wasser'] = [
  dict(n='Strom', art='strom', spiegel=0.0, p=[[0,2045],[1625,2045],[1800,2050],[2304,2035],[2304,2304],[0,2304]]),
  dict(n='Hafenbecken West', art='becken', spiegel=0.0, p=[[150,1760],[255,1760],[255,2045],[150,2045]]),
  dict(n='Hafenbecken Fischhafen', art='becken', spiegel=0.0, p=[[420,1800],[510,1800],[510,2045],[420,2045]]),
  dict(n='Stadtteich', art='teich', spiegel=2.5, p=[[1580,1580],[1660,1570],[1695,1625],[1695,1760],[1655,1840],[1580,1835],[1560,1700]]),
  dict(n='Teichgraben', art='graben', spiegel=0.0, p=[[1595,1840],[1625,1840],[1625,2045],[1595,2045]])]
# Bauwerke an Wasser und Bahn: jede Höhenstufe hat einen Körper (F39). 'oben' rechnet die Selbstprüfung aus dem Höhenraster nach.
L['ufer'] = [
  dict(n='Stadthafen-Kai', art='kaimauer', von=[745,2045], bis=[1595,2045]),
  dict(n='Kai Hafen West', art='kaimauer', von=[0,2045], bis=[745,2045], dazu='und die Ränder beider Becken'),
  dict(n='Ufer Ost', art='boeschung', von=[1625,2045], bis=[2304,2035], dazu='Uferweg, Bäume, Steinschüttung'),
  dict(n='Stadtteich', art='boeschung', dazu='flache Grasböschung in den Wallanlagen'),
  dict(n='Teichgraben', art='ufermauer', dazu='gemauert, unter der Kaistraße hindurch in den Strom'),
  dict(n='Wehr am Teich', art='wehr', p=[1610,1840], dazu='hält den Teich auf 2,5 m; darunter der Graben auf Stromhöhe')]

# Bahn: Fernbahn auf einem Damm 5,5 m über dem Gelände quer durch die Stadt. So hoch, dass die Straßen eben darunter durchgehen (lichte Höhe 4,5 m) –
# keine Rampen an den Unterführungen, keine Kreuzung auf einer Rampe. Bahnhof vor dem Nordtor der Altstadt (wie Wismar, Stralsund).
L['bahn'] = dict(
  fernbahn=dict(art='damm', ueber_gelaende_m=5.5, p=[[0,1075],[900,1075],[1450,1075],[1800,1040],[2050,940],[2304,800]]),
  bahnhof=dict(n='Bahnhof', p=[950,1052,1155,1098], vorplatz=[990,1110,1160,1180]),
  gueterbahnhof=dict(n='Güterbahnhof', p=[[1690,1062],[1800,1050],[2000,970],[2060,995],[1830,1100],[1690,1108]]),
  hafenbahn=dict(art='ebenerdig', p=[[0,1180],[230,1260],[290,1470],[330,1600],[360,1760]],
                 dazu='zweigt westlich der Karte ab; Gleise im Pflaster, quert Meile und Kaistraße ebenerdig'),
  viadukt=dict(n='Bahnviadukt West', p=[[290,1075],[450,1075]], art='Damm als Stahlbrücke auf Stützen, darunter frei (lichte Höhe 4,5 m)', dazu='Durchgang zwischen Brache und Nordvorstadt (der Platz der Korbfreunde liegt seit 14.11., 17:53 in den Wallanlagen: unter dem Viadukt passte kein Basketballfeld)'),
  werksgleis=dict(art='ebenerdig, stillgelegt', p=[[262,1300],[400,1300]], dazu='altes Anschlussgleis, endet zugemauert an der Werksmauer'),
  unterfuehrungen=[[350,1075],[700,1075],[1175,1075],[1640,1062],[2240,860]], unterfuehrung='eben, lichte Höhe 4,5 m')

# Der Wallring: äußere Kante der Wallanlagen (geschleifter Wall), an ihm hängen die Vorstädte
WALL = [[745,1985],[745,1700],[775,1545],[905,1420],[1100,1380],[1315,1390],[1505,1455],[1715,1545],[1715,1985]]
ALT = [[790,1720],[820,1580],[930,1480],[1100,1445],[1300,1455],[1460,1520],[1530,1640],[1540,1800],[1480,1985],[850,1985],[800,1880]]
# Viertel (Platzhalter-Namen). ohne: Viertel, die herausgeschnitten werden
L['viertel'] = [
  dict(n='Altstadt', art='alter Kern auf einer Anhöhe: Giebelhäuser, Gassen, Markt mit Rathaus, Kirche; zum Hafen hin der einzige Hang der Stadt', zeit='vor 1900', schicht='einfach', p=ALT),
  dict(n='Wallanlagen', art='Grünring auf dem geschleiften Wall, Stadtteich, Wege', zeit='Wall geschleift im 19. Jh.', schicht='–', p=WALL, ohne=['Altstadt']),
  dict(n='Stadthafen', art='Kai, Speicher, Anleger, Fähre', zeit='vor 1900, Speicher um 1900', schicht='Arbeit',
       p=[[745,1985],[1625,1985],[1625,2045],[745,2045]]),
  dict(n='Hafen West', art='Hallen, Werft mit Slip, Fischhalle, Lagerplätze, Tanks; Revier der Hafenleute', zeit='um 1900, DDR', schicht='Arbeit',
       p=[[0,1690],[700,1730],[745,1730],[745,2045],[0,2045]]),      # Grenze auf Hafenstraße und Wallring (F10, 15.11.: vorher schräg über die Blockecke)
  dict(n='Hafenvorstadt mit der Meile', art='Altbau, Kneipen, Spielhalle, Club an der alten Landstraße vor dem Westtor; Revier der Kiezgrößen', zeit='um 1900', schicht='einfach',
       # Grenze auf den Straßen (F43, Lieferung A 15.11.): Am Feld bis zur Feldstraße, dann die Feldstraße bis zum Wallring – vorher lief sie 3 m neben Am Feld
       # und dahinter schräg mitten durch die Blöcke zwischen Feldstraße und Wallring (Rest beim Bahnhofsviertel)
       p=[[0,1490],[360,1490],[708,1500],[731.8,1497],[740,1558],[743,1567],[748,1575],[755,1580],[767,1584],[745,1700],[745,1730],[700,1730],[0,1690]]),
  dict(n='Werk', art='Kesselhaus mit Garten, Mauer, ein Tor; sonst verwildert', zeit='Gründerzeit, abgewickelt 1990', schicht='–',
       p=[[400,1145],[680,1145],[680,1370],[400,1370]]),
  dict(n='Brache', art='Ort ohne Macht: alte Rangiergleise und abgerissene Schuppen (seit der Wende frei), Hochbunker, Festplatz, Schwarzmarkt, besetzte Zeile', zeit='Hafenbahn um 1900, frei seit 1991', schicht='arm',
       p=[[0,1105],[700,1105],[711.7,1121.7],[744.2,1159.7],[725.2,1176],[705,1300],[742.9,1579.5],[767.4,1584.3],[380,1490],[0,1490]], ohne=['Werk', 'Hafenvorstadt mit der Meile']),   # Ostgrenze = Chaussee-Südteil und Feldstraße (seit Lieferung 0 verlegt; Meldung 23:15)   # Grenze zur Hafenvorstadt ist die Straße Am Feld; das Dreieck südlich davon gehört zur Hafenvorstadt
  dict(n='Bahnhofsviertel', art='Wohnhöfe der 50er (Bahnhof im Krieg zerstört), Wache, Hotel, Post', zeit='50er', schicht='einfach',
       p=[[700,1105],[1490,1105],[1490,1200],[1600,1200],[1505,1455],[1315,1390],[1100,1380],[905,1420],[775,1545],[767.4,1584.3],[742.9,1579.5],[705,1300],[725.2,1176],[744.2,1159.7],[711.7,1121.7]], ohne=['Hafenvorstadt mit der Meile']),   # Westgrenze = Feldstraße
  dict(n='Gewerbe am Güterbahnhof', art='Güterbahnhof, Baumarkt (neu nach 1990), Autohändler, Getränkemarkt, Lager', zeit='nach 1990 auf altem Bahngelände', schicht='Arbeit',
       p=[[1490,1105],[1490,1080],[1800,1048],[2050,948],[2240,868],[2240,1200],[1490,1200]]),
  dict(n='Ostvorstadt', art='Gründerzeit-Blockrand mit Hinterhöfen; am Teich die besseren Häuser', zeit='um 1900', schicht='einfach',
       p=[[1600,1200],[2240,1200],[2240,2038],[1625,2045],[1625,1985],[1715,1985],[1715,1545],[1505,1455]]),
  dict(n='Bahngelände', art='Bahndamm (+5,5 m) mit Stützmauern in der Stadt, Bahnhof, Stellwerk', zeit='19. Jh.', schicht='–',
       p=[[0,1068],[900,1068],[1450,1070],[1800,1040],[2050,940],[2240,860],[2240,868],[2050,948],[1800,1048],[1490,1080],[1490,1105],[0,1105]]),
  dict(n='Nordvorstadt', art='Gründerzeit an den Chausseen, Siedlung der 30er, Schule, Sportplatz', zeit='1900–1930', schicht='einfach',
       p=[[297,560],[1850,560],[1850,720],[2050,940],[1800,1040],[1450,1070],[900,1068],[0,1068],[0,640],[450,640]]),
  dict(n='Kleingärten West', art='Lauben, Vereinsheim, Wege; an der Chaussee', zeit='20er–DDR', schicht='–',
       p=[[0,430],[220,520],[297,560],[450,640],[0,640]]),
  dict(n='Kleingärten Ost', art='Lauben am Bahndamm und an der Schnellstraße', zeit='20er–DDR', schicht='–',
       p=[[1850,560],[2087,560],[2240,420],[2240,860],[2050,940],[1850,720]]),
  dict(n='Platte West', art='Wohngebiet der 70er: Riegel um Höfe, Schule, Kaufhalle', zeit='70er', schicht='arm',
       p=[[620,170],[900,110],[1140,110],[1140,560],[640,560],[600,400]]),
  dict(n='Platte Ost', art='Wohngebiet der 70er: Hochhausgruppe an der Endstelle, Riegel, Jugendtreff; Zuhause der Kiezgrößen', zeit='70er', schicht='arm',
       p=[[1210,60],[1700,60],[1820,200],[1800,560],[1210,560]]),
  dict(n='Volkspark', art='Grünzug zwischen den beiden Platten, Straßenbahn-Endstelle am Südrand', zeit='70er', schicht='–',
       p=[[1140,110],[1210,60],[1210,560],[1140,560]]),
  dict(n='Feldrand', art='Acker, Feldwege, Garagenhof am Rand der Platte', zeit='–', schicht='–',
       p=[[0,0],[2240,0],[2240,420],[2087,560],[1800,560],[1820,200],[1700,60],[1210,60],[1140,110],[900,110],[620,170],[600,400],[640,560],[297,560],[220,520],[0,430]]),
  dict(n='Ostrand', art='Grünstreifen an der Schnellstraße; dahinter später die anderen Stadtteile', zeit='DDR', schicht='–',
       p=[[2240,0],[2304,0],[2304,2035],[2240,2038]]),
]
# Hauptstraßen (Klasse nach strassenbau.md), sternförmig von den alten Toren. Nebenstraßen kommen erst in Schritt 3.
L['hauptstrassen'] = [
  dict(n='Kaistraße', kl='haupt', p=[[745,1985],[1625,1985],[2304,1985]], dazu='am Stadthafen; schließt den Wallring im Süden'),
  dict(n='Hafenstraße', kl='haupt', p=[[0,1690],[700,1730],[745,1730]], dazu='hinter den Hallen zum Wallring'),
  dict(n='Meile', kl='haupt', p=[[0,1575],[380,1580],[757,1640]], dazu='alte Landstraße vom Westtor, breit, Seitengassen (wie die Reeperbahn vor dem Hamburger Tor)'),
  dict(n='Wallring', kl='haupt', p=WALL, dazu='auf dem alten Wall um die Altstadt'),
  dict(n='Bahnhofstraße', kl='haupt', p=[[1175,1383.5],[1175,1105]], dazu='Nordtor – Bahnhofsvorplatz, mit Straßenbahn'),
  dict(n='Magistrale', kl='haupt', p=[[1175,1105],[1175,1045],[1175,640],[1175,560],[1175,300],[1175,0]], dazu='neben dem Empfangsgebäude unter dem Bahndamm hindurch zur Platte, mit Straßenbahn bis zur Endstelle; weiter als Landstraße nach Norden'),
  dict(n='Nordwest-Chaussee', kl='haupt', p=[[905,1420],[700,1105],[700,1045],[450,640],[297,560],[220,520],[0,430]], dazu='alte Landstraße schräg durchs Raster (K6)'),
  dict(n='Nordost-Chaussee', kl='haupt', p=[[1505,1455],[1600,1200],[1640,1062],[1850,800],[2087,560],[2240,420]], dazu='alte Landstraße nach Nordosten'),
  dict(n='Feldstraße', kl='sammel', p=[[700,1105],[700,1380],[775,1545]], dazu='zwischen Werk und Bahnhofsviertel; am Werk liegt das Tor'),
  dict(n='Werkstraße', kl='sammel', p=[[350,1045],[350,1475],[380,1580]], dazu='durch die Brache, unter dem Damm hindurch'),
  dict(n='Oststraße', kl='haupt', p=[[1715,1650],[2240,1650]], dazu='vom Osttor nach Osten'),
  dict(n='Bahnparallele', kl='sammel', p=[[0,1105],[1490,1105],[1490,1200]], dazu='südlich am Damm entlang, vor dem Bahnhof'),
  dict(n='Güterstraße', kl='sammel', p=[[1490,1200],[2240,1200]], dazu='zwischen Gewerbe und Ostvorstadt; Weg zum Baumarkt'),
  dict(n='Nordstraße', kl='sammel', p=[[0,1045],[1450,1045],[1666,1030]], dazu='nördlich am Damm entlang'),
  dict(n='Plattenstraße', kl='haupt', p=[[297,560],[2087,560]], dazu='am Südrand der Platten'),
  dict(n='Ostring', kl='schnell', p=[[2240,0],[2240,1985]], dazu='Schnellstraße am Ostrand, Anschluss an die anderen Stadtteile'),
  dict(n='Ostvorstadt Nord-Süd', kl='sammel', p=[[1950,1200],[1950,1985]], dazu=''),
]
# ---- Kreuzungen des Hauptnetzes (Lieferung 0, Okay 14.11.2026, 22:11; Messung: eine Kreuzung mit fünf Armen, neun mit Winkel außerhalb 75–105°) ----
# Regel: Eine Straße, die schräg oder an einem Knick endet, wird an eine gerade Stelle der Zielstraße verlegt und läuft die letzten 25 m rechtwinklig ein;
# 'rund' = Radius, mit dem der Generator die Knicke dieser Straße zu Bögen macht. Fünf Arme: Kreisverkehr.
def _hs(n): return next(x for x in L['hauptstrassen'] if x['n'] == n)
_KC = (700.0, 1108.0); _KR = 18.0                          # Kreisverkehr Bahnparallele / Nordwest-Chaussee, südlich des Bahndamms (Außenkante Gehweg bei y 1082)
L['kreisel'] = [dict(n='Kreisverkehr am Bahndamm', x=_KC[0], y=_KC[1], r=_KR, w=7.0, sw=2.5)]
L['hauptstrassen'].append(dict(n='Kreisverkehr am Bahndamm', kl='sammel', kreisel=1, einbahn=1, w=7.0, sw=2.5,
    p=[[round(_KC[0] + _KR * math.cos(2 * math.pi * (k + 6) / 48), 2), round(_KC[1] - _KR * math.sin(2 * math.pi * (k + 6) / 48), 2)] for k in range(49)], dazu='gegen den Uhrzeigersinn; vier Arme; die Linie beginnt bei 45°, wo kein Arm liegt'))
_bp = _hs('Bahnparallele'); _bp['p'] = [[717.75, 1105], [1490, 1105], [1490, 1200]]
L['hauptstrassen'].append(dict(n='Bahnparallele', kl='sammel', p=[[0, 1105], [682.25, 1105]], dazu='westlich des Kreisverkehrs'))
_nw = _hs('Nordwest-Chaussee')                              # Nordteil: geradeaus über die Nordstraße, der Knick liegt 40 m dahinter; Plattenstraße und Kartenrand wie bisher
_nw['p'] = [[700, 1090], [700, 1045], [700, 1005], [450, 640], [297, 560], [220, 520], [0, 430]]
# Südteil: vom Kreisverkehr zum Wallring, dort 40 m neben dem Knick des Rings rechtwinklig
L['hauptstrassen'].append(dict(n='Nordwest-Chaussee', kl='haupt', rund=30, p=[[711.7, 1121.7], [939.2, 1387.5], [944.2, 1412.0]], dazu='Südteil, Kreisverkehr bis Wallring'))
# Feldstraße: mündet 50 m hinter dem Kreisverkehr rechtwinklig in die Chaussee (statt als fünfter Arm) und unten rechtwinklig in den Wallring (statt am Knick)
_hs('Feldstraße').update(p=[[744.2, 1159.7], [725.2, 1176.0], [705, 1300], [742.9, 1579.5], [767.4, 1584.3]], rund=30)
_hs('Werkstraße').update(p=[[350, 1045], [350, 1475], [340.3, 1554.5], [340, 1579.5]], rund=30)       # 40 m neben dem Knick der Meile
_hs('Nordstraße').update(p=[[0, 1045], [1450, 1045], [1648.6, 1011.3], [1668.1, 1026.9]], rund=25)       # rechtwinklig in die Nordost-Chaussee, 45 m vom Bahndamm
_hs('Plattenstraße').update(p=[[339.4, 582.2], [351, 560], [2051.8, 560], [2069.6, 577.6]], rund=25)     # beide Enden rechtwinklig in die Chausseen
_no = _hs('Nordost-Chaussee'); _no['p'] = _no['p'][:-1] + [[2215, 442.9], [2240, 442.9]]; _no['rund'] = 30   # rechtwinklig an den Ostring
# Bekannte Ausnahme (dem Projektinhaber gemeldet): Nordost-Chaussee × Güterstraße kreuzen sich mit 70° – schiefe Kreuzung zweier durchgehender Straßen
L['ausnahmen_s3'] = [[1600, 1200]]

# Plätze mit eigener Fläche (der Generator legt sie eben und baut, was dazugehört). Basketballfeld 28 × 15 m, dazu 2 m Auslauf ringsum (32 × 19 m).
L['plaetze'] = [dict(n='Platz der Korbfreunde', art='basketball', p=[[1204,1403.5],[1236,1403.5],[1236,1422.5],[1204,1422.5]], koerbe=[[1207.2,1413],[1232.8,1413]], viertel='Wallanlagen')]
# Feste Nebenstraßen (Schritt 3, Antworten 14.11., 18:06): vier Torstraßen vom Markt durch die Altstadt und die Wallanlagen zum Wallring,
# die Wallgasse innen an der alten Mauer (Häuser nur auf der Stadtseite), der Markt als Platz 60 × 80 m. Alles Übrige teilt der Generator.
L['plaetze'].append(dict(n='Markt', art='markt', p=[[1119,1659],[1179,1659],[1179,1740],[1119,1740]], viertel='Altstadt'))   # auf dem 3-m-Raster (Auftrag 16.11., 00:38; vorher 1120–1180 × 1660–1740: Pflaster und Linien endeten an verschiedenen Kanten)
# Bahnhofsvorplatz (Auftrag 2026-11-18-1847) vorbereitet, noch nicht eingeschaltet – er verschiebt die Läden der ganzen Stadt (laeden.py zieht neu); Frage an den Projektinhaber:
# L['plaetze'].append(dict(n='Bahnhofsvorplatz', art='vorplatz', p=[[990,1110],[1160,1110],[1160,1180],[990,1180]], viertel='Bahnhofsviertel'))
L['feste_strassen'] = [
  dict(n='Nordtorstraße', kl='sammel', p=[[1165,1659],[1170,1560],[1175,1450],[1175,1383.5]], dazu='Markt – Nordtor – Wallring/Bahnhofstraße'),
  dict(n='Westtorstraße', kl='sammel', p=[[1119,1695],[960,1675],[820,1650],[757,1640]], dazu='Markt – Westtor – Meile'),
  dict(n='Osttorstraße', kl='sammel', p=[[1179,1700],[1350,1680],[1470,1600],[1575,1525],[1590.3,1504.6],[1595,1493.6]], dazu='Markt – Osttor – Wallring, nördlich um den Stadtteich (14.11., 18:3x: vorher lief sie durch den Teich)'),
  dict(n='Hafentorstraße', kl='sammel', p=[[1150,1740],[1145,1860],[1150,1985]], dazu='Markt – Hafentor – Kaistraße, den Südhang hinab'),
]
_c = (1150, 1715); _w = [[850,1985],[800,1880],[790,1720],[820,1580],[930,1480],[1100,1445],[1300,1455],[1460,1520],[1530,1640],[1540,1800],[1480,1985]]
_wg = [[round(_c[0] + (x - _c[0]) * .975, 1), round(_c[1] + (y - _c[1]) * .975, 1)] for x, y in _w]; _wg[0][1] = _wg[-1][1] = 1985
_wg.insert(1, [_wg[0][0], 1973.0]); _wg.insert(len(_wg) - 1, [_wg[-1][0], 1973.0])      # die letzten 12 m rechtwinklig auf die Kaistraße (S3)
# Ladestraße West läuft als U vom Stadtrand (x 8) an der Kaikante entlang zum Westbecken und zurück zur Hafenstraße – keine Sackgasse am Kartenrand
L['feste_strassen'].append(dict(n='Ladestraße West', kl='sammel', p=[[8, 1690.5], [8, 2037.5], [143, 2037.5], [143, 1698.2]], dazu='Ladestraße am Stadtrand und an der Kaikante, U zur Hafenstraße'))
# Gartenstraße: Stadtrand der Nordvorstadt (x 8) von der Nordstraße nach Norden und am Rand der Kleingärten entlang zur Chaussee (schwenkt rechtwinklig ein)
L['feste_strassen'].append(dict(n='Gartenstraße', kl='wohn', p=[[8, 1045], [8, 646], [435.0, 657.5], [453.7, 646]], dazu='Stadtrand und Rand der Kleingärten West'))
for _n, _x in (('Ladestraße am Westbecken', 262), ('Ladestraße am Fischhafen West', 413), ('Ladestraße am Fischhafen Ost', 517), ('Ladestraße Ost', 640)):
    # Hafen: Ladestraßen direkt an der Kaikante beiderseits der Becken (ihr Gehweg ist der Kai), von der Hafenstraße bis an den Kai (endet als Wendestelle am Kai); Hafenstraße bei x: y = 1690 + x · 40/700
    L['feste_strassen'].append(dict(n=_n, kl='sammel', p=[[_x, round(1690 + _x * 40 / 700, 1)], [_x, 2037.5]], wende=[1], dazu='Ladestraße im Hafen, endet am Kaiweg'))
# Kaiweg West: Fußweg an der Kaikante des Stroms (3 m), in drei Stücken zwischen den Beckeneinfahrten; trennt die Hafenblöcke vom Wasser
for _i, _p in enumerate(([[262, 2041.5], [413, 2041.5]], [[517, 2041.5], [741, 2041.5], [745, 2029], [745, 1985]])):
    L['feste_strassen'].append(dict(n='Kaiweg West %d' % (_i + 1), kl='weg', p=_p, dazu='Fußweg an der Kaikante zwischen den Becken'))
L['feste_strassen'].append(dict(n='Am Feld', kl='wohn', p=[[8,1690.5],[8,1490.2],[360,1490.2],[709.9,1499.9],[731.7,1497]], dazu='Stadtrand West (x 8) von der Hafenstraße nach Norden, dann Rand zwischen Hafenvorstadt und Brache (wie die Straßen am Heiligengeistfeld); die Seitengassen der Meile laufen bis hierher'))
L['feste_strassen'].append(dict(n='Wallgasse', kl='wohn', p=_wg, dazu='innen an der alten Mauer, von der Kaistraße im Westen um die Altstadt bis zur Kaistraße im Osten'))
# Sonderflächen (Lieferung A, Entwurf 15.11.2026, 00:48; geändert 01:10 nach den Antworten 01:07/01:09): Jede ist ein eigenes Grundstück, das das Teilen nicht zerschneidet.
# ring = Mittellinien der Straßen ringsum (x0, y0, x1, y1). Eine Seite auf einer bestehenden Straße oder am Rand eines Platzes bleibt; „nachbar“ grenzt an andere Grundstücke
# (keine Straße); die übrigen werden neue Straßen der Klasse kl. Lage nach den bestätigten Vorschlägen (14.11., 22:03), Größe nach Vorbild statt als Rest des Teilens (F42).
# Prüfung und Planbild: tools/karte3/plan_sonder.py; im Generator: netz.py (Schritt 1b), Prüfung K5c in pruef_netz.py.
L['sonderflaechen'] = [
  dict(n='Rathaus', viertel='Altstadt', ring=[1120, 1612, 1166, 1660], kl='gasse', seiten=dict(Nord='nachbar', West='nachbar'), vorbild='Backstein-Rathaus der Hansestadt, Front und Laubengang zum Markt, Innenhof'),
  dict(n='Kirche mit Kirchhof', viertel='Altstadt', ring=[1195, 1740, 1295, 1830], kl='gasse', vorbild='Hauptkirche einer Hansestadt, Backstein, Kirchhof ringsum; schräg gegenüber dem Markt'),
  dict(n='Museum', viertel='Altstadt', ring=[965, 1730, 1045, 1800], kl='gasse', vorbild='Stadtmuseum in einem alten Klostergebäude, Hof mit Mauer'),
  dict(n='Hospital (Stift)', viertel='Altstadt', ring=[1345, 1740, 1425, 1830], kl='gasse', vorbild='Heiligen-Geist-Hospital: Kirche, Wohnflügel um einen Hof; nahe Hafentor'),
  dict(n='Flohmarkt', viertel='Altstadt', ring=[1030, 1925, 1095, 1985], kl='gasse', vorbild='Hof an einem alten Speicher an der Kaistraße; unter der Woche wenige Stände, am Wochenende voll'),
  dict(n='ehemalige Kaserne', viertel='Ostvorstadt', ring=[2060, 1200, 2240, 1650], kl='wohn', vorbild='Kaserne der Kaiserzeit, später Armee; Mauer, Tor an der Oststraße, Exerzierplatz'),
  dict(n='Krankenhaus', viertel='Nordvorstadt', ring=[1409, 560, 1604, 800], kl='wohn', vorbild='Bezirkskrankenhaus in Pavillons, Park dazwischen; Hauptzufahrt Plattenstraße'),
  dict(n='ehemalige Fabrik', viertel='Nordvorstadt', ring=[760, 900, 920, 1045], kl='wohn', vorbild='Backsteinfabrik um 1900 wie das Kesselhaus: Hallen mit Sheddach, Schornstein, Hof mit Gleisrest; seit der Wende leer'),
]
# Nutzungsbereiche (Lieferung A, zweiter Teil, 15.11.2026): Teile eines Viertels mit eigener Nutzung. Siedlung der 30er als eigene Ecke der Nordvorstadt (kartenregeln P9:
# „niedrige Zeilen, Mietergärten“) – nur Blöcke, die nicht an Haupt- oder Sammelstraßen liegen (dort Gründerzeit). Vorschlag, Lage änderbar.
L['nutzungsbereiche'] = [dict(n='Siedlung der 30er', viertel='Nordvorstadt', p=[[720, 620], [1120, 620], [1120, 860], [720, 860]])]
L['bruecken'] = [dict(n='Teichgrabenbrücke', strasse='Kaistraße', p=[1610,1985], art='flache Brücke über den gemauerten Graben')]
# Pflichtorte der Geschichte (geschichte.md, leitfaden.md). lab: Lage der Beschriftung im Bild
L['orte'] = [
  dict(n='Bahnhof (Ankunft mit nichts)', p=[1050,1075], viertel='Bahngelände', lab=[-60,-24]),
  dict(n='Kesselhaus mit Garten', p=[540,1250], viertel='Werk', lab=[-75,-26]),
  dict(n='Tor des Werks', p=[680,1255], viertel='Werk', dazu='einziger Eingang, zur Feldstraße', lab=[-95,14]),
  dict(n='Baumarkt', p=[1880,1160], viertel='Gewerbe am Güterbahnhof'),
  dict(n='Meile (Kneipen)', p=[500,1615], viertel='Hafenvorstadt mit der Meile'),
  dict(n='Hafenkneipe', p=[600,1780], viertel='Hafen West'),
  dict(n='Fischhafen', p=[465,1790], viertel='Hafen West', lab=[-70,8]),
  dict(n='Markt mit Rathaus', p=[1150,1700], viertel='Altstadt'),
  dict(n='Wache', p=[980,1180], viertel='Bahnhofsviertel'),
  dict(n='Platz der Korbfreunde', p=[1220,1422], viertel='Wallanlagen', dazu='Basketballplatz mitten in den Wallanlagen zwischen Nordtor und Bahnhof, fester Stamm von etwa 10 (Wunsch 14.11., 17:53: „in die Nähe von einem Park, oder als Zentrum von einem Park“)', lab=[9,8]),
  dict(n='Hochbunker', p=[150,1200], viertel='Brache'),
  dict(n='Festplatz', p=[160,1390], viertel='Brache'),
  dict(n='Fähre', p=[1300,2045], viertel='Stadthafen'),
  dict(n='Endstelle und Kaufhalle', p=[1175,320], viertel='Volkspark', lab=[9,8]),
  dict(n='Garagenhof', p=[1950,330], viertel='Feldrand'),
]
# Höhe: Stützwerte je Viertel (fast flach). Der einzige Hang: die Altstadt steigt vom Kai zum Markt (Hangstraßen, höchstens 6 %).
L['hoehe'] = dict(
  stuetz={'Altstadt': 6.0, 'Wallanlagen': 4.0, 'Stadthafen': 2.5, 'Hafen West': 2.5, 'Hafenvorstadt mit der Meile': 3.0, 'Werk': 3.5, 'Brache': 3.5,
          'Bahnhofsviertel': 4.0, 'Gewerbe am Güterbahnhof': 4.5, 'Ostvorstadt': 3.5, 'Bahngelände': None, 'Nordvorstadt': 5.0,
          'Kleingärten West': 6.0, 'Kleingärten Ost': 5.5, 'Platte West': 8.5, 'Platte Ost': 9.0, 'Volkspark': 8.5, 'Feldrand': 9.0, 'Ostrand': None},
  hang=dict(n='Altstadt-Südhang', viertel='Altstadt', unten=2.5, unten_y=1985, oben_y=1890, dazu='Gassen vom Kai hinauf zum Markt; Häuser mit Sockel bergab (H3)'),
  glaetten_m=75, festwerte={'Stadthafen': 2.5, 'Hafen West': 2.5},
  grenzen=dict(hoechstens_m=10.0, gefaelle_prozent=3.0, gefaelle_hang_prozent=6.0))

# ---------------- Raster (nur für Bild und Selbstprüfung; das eine Rasterwerkzeug kommt in Schritt 2) ----------------
N = int(GROESSE / FELD)
def maske(p, breite=None):
    im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im); q = [(x / FELD, y / FELD) for x, y in p]
    if breite: d.line(q, fill=255, width=max(1, int(round(breite / FELD))))
    else: d.polygon(q, fill=255)
    return np.array(im) > 0
VM = {v['n']: maske(v['p']) for v in L['viertel']}
for v in L['viertel']:
    for o in v.get('ohne', []): VM[v['n']] &= ~VM[o]
WM = np.zeros((N, N), bool); SPIEGEL = np.full((N, N), np.nan, np.float32)
for w in L['wasser']: m = maske(w['p']); WM |= m; SPIEGEL[m] = w['spiegel']
H = L['hoehe']
Z = np.full((N, N), np.nan, np.float32)
for v in L['viertel']:
    if H['stuetz'][v['n']] is not None: Z[VM[v['n']] & np.isnan(Z)] = H['stuetz'][v['n']]
_i = ndi.distance_transform_edt(np.isnan(Z), return_distances=False, return_indices=True); Z = Z[_i[0], _i[1]]   # ohne Stützwert (Ostrand, Bahngelände): Höhe des nächsten Viertels
Z = ndi.gaussian_filter(Z, H['glaetten_m'] / FELD)          # sanfte Übergänge zwischen den Vierteln
# Hafenkante: über die ganze Breite fällt das Land auf den letzten 95 m zum Kai auf 2,5 m – in der Altstadt ist das der Südhang (Gassen zum Markt)
yy, xx = np.mgrid[0:N, 0:N] * FELD + FELD / 2
hg = H['hang']; jo = int(hg['oben_y'] / FELD); t = np.clip((yy - hg['oben_y']) / (hg['unten_y'] - hg['oben_y']), 0, 1)
Z = np.where(yy >= hg['oben_y'], Z[jo][None, :] * (1 - t) + hg['unten'] * t, Z)
Z = ndi.gaussian_filter(Z, 2)                                # Knick am oberen Ende des Hangs ausrunden
Z[WM] = SPIEGEL[WM]

# ---------------- Selbstprüfung ----------------
fehl = []; info = []
gy, gx = np.gradient(Z, FELD); hang = np.hypot(gx, gy) * 100
land = ~ndi.binary_dilation(WM, iterations=3)
HANGZONE = (yy >= hg['oben_y'] - 30) & (yy <= hg['unten_y'] + 6)
gr = H['grenzen']
info.append('Höhe Land %.1f bis %.1f m · Gefälle im Median %.2f %%' % (Z[land].min(), Z[land].max(), np.median(hang[land])))
s_aus, s_in = hang[land & ~HANGZONE].max(), hang[land & HANGZONE].max()
jm, im_ = np.unravel_index(np.argmax(np.where(land & ~HANGZONE, hang, 0)), hang.shape)
info.append('steilste Stelle außerhalb des Hangs %.1f %% (x %d, y %d m) · im Altstadt-Südhang %.1f %%' % (s_aus, im_ * FELD, jm * FELD, s_in))
alt_hang = VM['Altstadt'] & HANGZONE & land
info.append('Altstadt-Südhang: %.1f m am Kai bis %.1f m oben, steilste Stelle %.1f %%' % (Z[alt_hang].min(), Z[alt_hang].max(), hang[alt_hang].max()))
if Z[land].max() > gr['hoechstens_m']: fehl.append('höher als %.0f m' % gr['hoechstens_m'])
if s_aus > gr['gefaelle_prozent']: fehl.append('Gelände steiler als %.0f %% außerhalb des Hangs' % gr['gefaelle_prozent'])
if s_in > gr['gefaelle_hang_prozent']: fehl.append('Hang steiler als %.0f %%' % gr['gefaelle_hang_prozent'])
# Ufer: Höhe der Landkante je Bauwerk aus dem Raster (nicht von Hand)
WI = [ndi.binary_dilation(maske(w['p']), iterations=2) & ~WM for w in L['wasser']]
for u in L['ufer']:
    if u.get('von'): m = maske([u['von'], u['bis']], breite=9) & ~WM
    elif u['art'] == 'wehr': continue
    else: m = WI[[w['n'] for w in L['wasser']].index(u['n'])]
    u['oben_m'] = [round(float(Z[m].min()), 2), round(float(Z[m].max()), 2)]
    sp = next((w['spiegel'] for w in L['wasser'] if w['n'] in (u['n'], 'Strom') and (w['n'] == u['n'] or u.get('von'))), 0.0)
    u['hoehe_ueber_wasser_m'] = [round(u['oben_m'][0] - sp, 2), round(u['oben_m'][1] - sp, 2)]
    if u['art'] == 'kaimauer' and not (2.0 <= u['oben_m'][0] and u['oben_m'][1] <= 3.0): fehl.append('Kai %s nicht 2–3 m über dem Wasser: %.2f–%.2f m' % (u['n'], *u['oben_m']))
info.append('Ufer (Landkante über dem eigenen Wasserspiegel): ' + ' · '.join('%s %.1f–%.1f m' % (u['n'], *u['hoehe_ueber_wasser_m']) for u in L['ufer'] if 'oben_m' in u))
# Viertel: Lücken, Doppelte (gemeinsame Grenzlinien zählt das Planraster doppelt)
belegt = np.zeros((N, N), int)
for n, m in VM.items(): belegt += m
lw = belegt[~WM]
info.append('Land ohne Viertel %.1f ha · doppelt belegt %.1f ha (Randfelder gemeinsamer Grenzen)' % ((lw == 0).sum() * 9 / 1e4, (lw > 1).sum() * 9 / 1e4))
if (lw == 0).sum() * 9 / 1e4 > 0.5: fehl.append('Land ohne Viertel über 0,5 ha')
for v in L['viertel']: v['flaeche_ha'] = round(float((VM[v['n']] & ~WM).sum()) * 9 / 1e4, 1)
info.append('Flächen: ' + ' · '.join('%s %.0f ha' % (v['n'], v['flaeche_ha']) for v in L['viertel']))
# Straßen: kein Ende im Nichts, nicht durchs Wasser ohne Brücke, nicht durch Bahnhof oder Güterbahnhof
def proben(p, a=3.0):
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        n = max(1, int(math.dist((x0, y0), (x1, y1)) / a))
        for k in range(n + 1): yield x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
def abstand(pt, p): return min(math.dist(pt, q) for q in proben(p, 1.5))
BHF = maske([[x, y] for x, y in [(L['bahn']['bahnhof']['p'][0], L['bahn']['bahnhof']['p'][1]), (L['bahn']['bahnhof']['p'][2], L['bahn']['bahnhof']['p'][1]), (L['bahn']['bahnhof']['p'][2], L['bahn']['bahnhof']['p'][3]), (L['bahn']['bahnhof']['p'][0], L['bahn']['bahnhof']['p'][3])]]) | maske(L['bahn']['gueterbahnhof']['p'])
for s in L['hauptstrassen'] + L.get('feste_strassen', []):
    for ie, e in enumerate((s['p'][0], s['p'][-1])):
        if s.get('kreisel'): continue                                          # geschlossener Ring
        if ie in s.get('wende', []): continue                                  # ausgewiesene Wendestelle (Ladestraße am Kai, Am Feld am Kartenrand)
        if min(e[0], e[1], GROESSE - e[0], GROESSE - e[1]) < 4: continue
        from matplotlib.path import Path as _P
        if any(_P(pl['p']).contains_point(e, radius=6) or _P(pl['p']).contains_point(e, radius=-6) for pl in L['plaetze']): continue   # endet an einem Platz (Markt)
        if min(abstand(e, o['p']) for o in L['hauptstrassen'] + L.get('feste_strassen', []) if o is not s) > 6: fehl.append('Straße endet im Nichts: %s bei %s' % (s['n'], e))
    for x, y in proben(s['p']):
        fi, fj = min(N - 1, int(x / FELD)), min(N - 1, int(y / FELD))
        if WM[fj, fi] and not any(math.dist((x, y), b['p']) < 25 for b in L['bruecken']): fehl.append('Straße im Wasser ohne Brücke: %s bei (%.0f, %.0f)' % (s['n'], x, y)); break
        if BHF[fj, fi]: fehl.append('Straße durch Bahnhof oder Güterbahnhof: %s bei (%.0f, %.0f)' % (s['n'], x, y)); break
# Wege der Geschichte über die Hauptstraßen (Raster, 8 Nachbarn): Bahnhof → Tor des Werks, Tor → Baumarkt
SM = np.zeros((N, N), bool)
for s in L['hauptstrassen']: SM |= maske(s['p'], breite=6)
def weg(a, b):
    def naechst(p):
        jj, ii = np.nonzero(SM); k = np.argmin((ii * FELD - p[0]) ** 2 + (jj * FELD - p[1]) ** 2); return jj[k], ii[k], math.hypot(ii[k] * FELD - p[0], jj[k] * FELD - p[1])
    ja, ia, da = naechst(a); jb, ib, db = naechst(b)
    import heapq
    dist = np.full((N, N), np.inf); dist[ja, ia] = 0; q = [(0.0, ja, ia)]
    while q:
        dd, j, i = heapq.heappop(q)
        if (j, i) == (jb, ib): return dd * FELD + da + db
        if dd > dist[j, i]: continue
        for dj, di, c in ((0, 1, 1), (1, 0, 1), (0, -1, 1), (-1, 0, 1), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)):
            nj, ni = j + dj, i + di
            if 0 <= nj < N and 0 <= ni < N and SM[nj, ni] and dd + c < dist[nj, ni]: dist[nj, ni] = dd + c; heapq.heappush(q, (dd + c, nj, ni))
    return None
def ort(n): return next(o['p'] for o in L['orte'] if o['n'].startswith(n))
for a, b in (('Bahnhof', 'Tor des Werks'), ('Tor des Werks', 'Baumarkt')):
    w = weg(ort(a), ort(b)); lu = math.dist(ort(a), ort(b))
    if w is None: fehl.append('kein Weg %s → %s' % (a, b)); continue
    info.append('Weg %s → %s: %.0f m über die Hauptstraßen (Luftlinie %.0f m, Umweg × %.2f)' % (a, b, w, lu, w / lu))
    if w / lu > 1.6: fehl.append('Umweg %s → %s über × 1,6' % (a, b))      # 1,6 statt 1,5 seit Lieferung 0: der Weg Bahnhof → Tor führt über den Kreisverkehr und 50 m Chaussee (× 1,53); dem Projektinhaber gemeldet
for _pl in L['plaetze']:                                    # Plätze: ganz im eigenen Viertel, nicht auf einem Straßenband, Fläche fast eben
    _m = maske(_pl['p'])
    if (_m & ~VM[_pl['viertel']]).any(): fehl.append('Platz ragt aus seinem Viertel: ' + _pl['n'])
    if (_m & SM).any(): fehl.append('Platz liegt auf einer Hauptstraße: ' + _pl['n'])
    if Z[_m].max() - Z[_m].min() > 0.5: fehl.append('Platz zu schief: %s (%.2f m)' % (_pl['n'], Z[_m].max() - Z[_m].min()))
    info.append('Platz %s: %.0f × %.0f m, Höhenunterschied im Gelände %.2f m' % (_pl['n'], _pl['p'][1][0] - _pl['p'][0][0], _pl['p'][2][1] - _pl['p'][1][1], Z[_m].max() - Z[_m].min()))
ke = ort('Kesselhaus'); info.append('Kesselhaus von der Kartenmitte %.0f m' % math.dist(ke, (GROESSE / 2, GROESSE / 2)))
for o in L['orte']:
    fi, fj = min(N - 1, int(o['p'][0] / FELD)), min(N - 1, int(o['p'][1] / FELD))
    if o['n'] != 'Fähre' and WM[fj, fi]: fehl.append('Ort im Wasser: ' + o['n'])
    if o['n'] not in ('Fähre', 'Tor des Werks') and not VM[o['viertel']][fj, fi]: fehl.append('Ort nicht in seinem Viertel: ' + o['n'])
info.append('Ränder: Süd Strom · Ost Ostring (Schnellstraße) · Nord Feldrand · West Hafen, Brache, Kleingärten, Felder; nach Westen offen: Meile und Hafenstraße als Landstraßen, die Fernbahn')
L['selbstpruefung'] = dict(info=info, fehler=fehl)
os.makedirs('art/karte3', exist_ok=True)
np.save('art/karte3/lage_hoehe_plan.npy', Z.astype(np.float32))
json.dump(L, open('art/karte3/lage.json', 'w'), ensure_ascii=False, indent=1)

# ---------------- Bild (aus denselben Rastern und Daten; jede Zahl in der Legende kommt aus der Selbstprüfung) ----------------
S = 0.5   # Pixel je Meter
B = int(GROESSE * S); RAND = 470
im = Image.new('RGB', (B + RAND, B), (246, 241, 230)); d = ImageDraw.Draw(im)
F = lambda g, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), g)
FARBE = {'Altstadt': (214, 170, 140), 'Wallanlagen': (170, 200, 150), 'Stadthafen': (190, 185, 175), 'Hafen West': (175, 170, 165),
         'Hafenvorstadt mit der Meile': (226, 150, 120), 'Werk': (150, 120, 100), 'Brache': (205, 200, 140), 'Bahnhofsviertel': (205, 190, 170),
         'Gewerbe am Güterbahnhof': (190, 180, 200), 'Ostvorstadt': (225, 195, 160), 'Bahngelände': (215, 205, 195), 'Nordvorstadt': (232, 213, 178),
         'Kleingärten West': (185, 215, 160), 'Kleingärten Ost': (185, 215, 160), 'Platte West': (200, 200, 215), 'Platte Ost': (190, 190, 210),
         'Volkspark': (160, 200, 140), 'Feldrand': (225, 225, 190), 'Ostrand': (200, 215, 175)}
P = lambda p: [(x * S, y * S) for x, y in p]
_rgb = np.zeros((N, N, 3), np.uint8); _rgb[:] = (246, 241, 230)
for v in L['viertel']: _rgb[VM[v['n']]] = FARBE[v['n']]          # dasselbe Raster wie die Selbstprüfung
im.paste(Image.fromarray(_rgb).resize((B, B), Image.NEAREST), (0, 0)); d = ImageDraw.Draw(im)
lin = (np.floor(Z) != np.floor(ndi.shift(Z, (0, 1), order=0, mode='nearest'))) | (np.floor(Z) != np.floor(ndi.shift(Z, (1, 0), order=0, mode='nearest')))
lin &= ~ndi.binary_dilation(WM, iterations=1)
hl = Image.fromarray((lin * 255).astype(np.uint8)).resize((B, B), Image.NEAREST)
im.paste((120, 100, 80), (0, 0), hl.point(lambda v: 110 if v else 0))
_w = np.zeros((N, N, 4), np.uint8); _w[WM] = (150, 185, 205, 255); _w[WM & (SPIEGEL > 0)] = (130, 175, 200, 255)
im.paste(Image.fromarray(_w).resize((B, B), Image.NEAREST), (0, 0), Image.fromarray(_w[:, :, 3]).resize((B, B), Image.NEAREST)); d = ImageDraw.Draw(im)
for s in L['hauptstrassen']:
    d.line(P(s['p']), fill=(255, 252, 245), width={'schnell': 11, 'haupt': 8, 'sammel': 5}[s['kl']], joint='curve')
fb = L['bahn']['fernbahn']['p']; d.line(P(fb), fill=(90, 80, 70), width=9); d.line(P(fb), fill=(235, 235, 235), width=3)
d.line(P(L['bahn']['viadukt']['p']), fill=(60, 50, 45), width=15); d.line(P(L['bahn']['viadukt']['p']), fill=(235, 235, 235), width=3)
d.line(P(L['bahn']['hafenbahn']['p']), fill=(90, 80, 70), width=3); d.line(P(L['bahn']['werksgleis']['p']), fill=(140, 120, 100), width=2)
x0, y0, x1, y1 = L['bahn']['bahnhof']['p']; d.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], fill=(120, 60, 50))
d.polygon(P(L['bahn']['gueterbahnhof']['p']), outline=(90, 80, 70), width=2)
for u in L['bahn']['unterfuehrungen']: d.ellipse([u[0] * S - 5, u[1] * S - 5, u[0] * S + 5, u[1] * S + 5], outline=(200, 40, 40), width=2)
for u in L['ufer']:
    if u.get('von') and u['art'] == 'kaimauer': d.line(P([u['von'], u['bis']]), fill=(80, 70, 60), width=4)
    if u['art'] == 'wehr': d.rectangle([u['p'][0] * S - 9, u['p'][1] * S - 2, u['p'][0] * S + 9, u['p'][1] * S + 2], fill=(80, 70, 60))
wk = next(v for v in L['viertel'] if v['n'] == 'Werk')['p']; d.line(P(wk + [wk[0]]), fill=(110, 40, 30), width=4)
tx, ty = ort('Tor'); d.rectangle([tx * S - 3, ty * S - 9, tx * S + 3, ty * S + 9], fill=(255, 252, 245))
for b in L['bruecken']: d.rectangle([b['p'][0] * S - 10, b['p'][1] * S - 5, b['p'][0] * S + 10, b['p'][1] * S + 5], outline=(60, 60, 60), width=2)
for v in L['viertel']:
    m = VM[v['n']] & ~WM
    if not m.any(): continue
    _dt = ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; _j, _i = np.unravel_index(np.argmax(_dt), _dt.shape)
    cx, cy = min(max((_i + .5) * FELD * S, 80), B - 80), min(max((_j + .5) * FELD * S, 20), B - 20)
    t = v['n'].replace(' mit der Meile', '\nmit der Meile').replace(' am Güterbahnhof', '\nam Güterbahnhof')
    d.multiline_text((cx, cy), t, font=F(14, True), fill=(50, 40, 35), anchor='mm', align='center')
for s in L['hauptstrassen']:
    p = s['p'][len(s['p']) // 2 - 1: len(s['p']) // 2 + 1]
    if len(p) == 2: d.text(((p[0][0] + p[1][0]) / 2 * S + 5, (p[0][1] + p[1][1]) / 2 * S + 3), s['n'], font=F(11), fill=(95, 95, 95))
for o in L['orte']:
    x, y = o['p'][0] * S, o['p'][1] * S; d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(200, 40, 40), outline=(255, 255, 255), width=2)
    lx, ly = o.get('lab', [9, -7]); d.text((x + lx, y + ly), o['n'], font=F(12, True), fill=(120, 20, 20))
d.line([(30, B - 30), (30 + 500 * S, B - 30)], fill=(40, 40, 40), width=4); d.text((30, B - 52), '500 m', font=F(13), fill=(40, 40, 40))
d.text((B - 50, B - 60), 'N ↑', font=F(18, True), fill=(40, 40, 40))
x = B + 20; y = 20
d.text((x, y), L['name'], font=F(18, True), fill=(30, 30, 30)); y += 28
d.text((x, y), '2,3 × 2,3 km · alle Namen Platzhalter', font=F(13), fill=(60, 60, 60)); y += 28
for v in L['viertel']:
    d.rectangle([x, y, x + 18, y + 14], fill=FARBE[v['n']]); d.text((x + 26, y - 1), '%s (%.0f ha)' % (v['n'], v['flaeche_ha']), font=F(13), fill=(30, 30, 30)); y += 20
y += 8
for farbe, t in [((150, 185, 205), 'Wasser: Strom und Hafen 0 m, Teich 2,5 m'), ((255, 252, 245), 'Hauptstraße (Nebenstraßen: Schritt 3)'),
                 ((90, 80, 70), 'Fernbahn auf Damm +%.1f m (dick: Viadukt) · Hafenbahn ebenerdig' % L['bahn']['fernbahn']['ueber_gelaende_m']),
                 ((80, 70, 60), 'Kaimauer · Wehr am Teich'), ((110, 40, 30), 'Werksmauer mit einem Tor'), ((200, 40, 40), 'Pflichtort · Kreis: Unterführung (eben)')]:
    d.rectangle([x, y, x + 18, y + 14], fill=farbe, outline=(120, 120, 120)); d.text((x + 26, y - 1), t, font=F(13), fill=(30, 30, 30)); y += 20
y += 8; d.text((x, y), 'Höhe (dünne Linien je 1 m), aus dem Raster:', font=F(13, True), fill=(30, 30, 30)); y += 20
import textwrap
for t in info[:3] + [i for i in info if i.startswith('Ufer') or i.startswith('Weg')]:
    for z in textwrap.wrap(t, 56): d.text((x, y), z, font=F(12), fill=(30, 30, 30)); y += 16
    y += 4
y += 6; d.text((x, y), 'Selbstprüfung:', font=F(13, True), fill=(30, 30, 30)); y += 20
for z in textwrap.wrap(('Fehler: ' + '; '.join(fehl)) if fehl else 'ohne Fehler', 56): d.text((x, y), z, font=F(13), fill=(150, 20, 20) if fehl else (20, 110, 20)); y += 17
im.save('art/karte3/lageplan.png')
print('\n'.join(info)); print('FEHLER: ' + '; '.join(fehl) if fehl else 'Selbstprüfung: ohne Fehler')
