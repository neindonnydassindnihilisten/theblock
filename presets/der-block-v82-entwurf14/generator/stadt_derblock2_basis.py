# GRUNDLAGE VON KARTE 2 (seit 13.11.2026). Diese Datei war die Einstellung von Karte 1 (512 Felder); tools/stadt_derblock2.py
# streckt sie auf 768 Felder und ergänzt sie. Sie gehört jetzt zu Karte 2 und wird nicht mehr für Karte 1 benutzt.
# Karte 1 und ihre Einstellung liegen eingefroren in alt/. Inhalt unverändert, damit Karte 2 Byte-gleich neu entsteht.
# DER BLOCK – Beschreibung der Stadt für den Kartengenerator (tools/stadtgen.py).
# Hier steht nur, WAS gebaut wird: Kanten (Wasser, Bahn), das Gerüst der Hauptstraßen, die Flächen dazwischen mit Muster und
# Bauart, Bevölkerung, Pflicht-Orte, kaufbare Gebäude. WIE gebaut wird, steht im Generator und in den Projekt-Docs
# (Kartenregeln K1–K15, Aufbau A1–A24, Platte P1–P9, Straßenbau S1–S18, Bevölkerung, Immobilien, Marken).
# Vorlage: Hamburg, St. Pauli und Hafen (Baustufenplan 1950, Hafenkarten). 1 Feld = 3 m, Karte 512 × 512 = 1.536 m.
# Keine echten Namen: „Meile", „Feld", „Wall" sind Arbeitstitel.

CFG = dict(
    name='Der Block', w=512, h=512, seed=1994, massstab=3,

    # ---------------------------------------------------------------- A1: erst die Kanten
    wasser=[
        dict(n='Strom', f=[(-10, 414), (110, 418), (250, 426), (380, 420), (522, 404), (522, 522), (-10, 522)], glatt=5, fliesst=1),
        dict(n='Kanal', p=[(118, -10), (110, 60), (94, 128), (86, 210), (92, 300), (104, 372), (112, 424)], w=11, fliesst=1),
        dict(n='Fischhafen', f=[(128, 403), (192, 406), (192, 430), (126, 430)], fliesst=0),
        dict(n='Wallgraben', p=[(478, 26), (480, 100), (476, 140), (470, 220), (466, 300), (474, 370), (486, 414)], w=6, fliesst=0),
    ],
    # Bahndamm der Fernbahn: trennt die Platte ab; Straßen des Gerüsts gehen als Unterführung hindurch (K3)
    damm=dict(n='Bahndamm', p=[(-10, 128), (150, 132), (300, 146), (420, 150), (522, 132)], w=9),
    # grüner Ring im Osten (alter Stadtgraben, A20); dahinter läge die Innenstadt
    grenzen=[[(336, 164), (336, 146)]],      # Schlachthof | Bahnhofsviertel
    gruen=[dict(n='Westufer', f=[(-10, 24), (108, 24), (104, 60), (88, 128), (80, 210), (86, 300), (98, 372), (104, 412), (-10, 412)]),   # später: der alte Kiez
           dict(n='Felder', f=[(-10, -10), (522, -10), (522, 13), (-10, 13)]),
           dict(n='Wall', f=[(456, 24), (522, 24), (522, 410), (492, 412), (462, 384), (455, 300), (458, 220), (454, 150), (452, 90)])],
    # Anleger quer zum Ufer, je am Ende einer Straße (A10); der breite ist der Fähr-Ponton (A16)
    anleger=[(208, 4, 13), (262, 6, 15), (296, 4, 12), (332, 4, 13), (388, 4, 12), (430, 4, 12)],

    # ---------------------------------------------------------------- Gerüst (S2, K4): n Name, k Klasse, p Punkte
    linien=[
        dict(n='Ring', k='schnell', p=[(-10, 20), (522, 20)], glatt=False),
        dict(n='Magistrale', k='haupt', p=[(150, 84), (300, 86), (440, 86)]),
        dict(n='Westachse', k='haupt', p=[(150, 20), (151, 132), (148, 236), (150, 340), (156, 385)]),
        dict(n='Achse', k='haupt', p=[(268, 20), (270, 144), (266, 286), (264, 346), (262, 390)]),
        dict(n='Wallstraße', k='haupt', p=[(440, 20), (438, 150), (440, 260), (444, 336), (446, 376)]),
        dict(n='Kaistraße', k='haupt', p=[(-10, 378), (100, 382), (156, 385), (262, 390), (360, 388), (446, 376), (522, 362)]),
        dict(n='Meile', k='haupt', p=[(150, 340), (264, 346), (380, 342), (444, 336)]),
        dict(n='Schräge', k='haupt', p=[(-10, 176), (86, 206), (150, 234), (212, 262), (266, 286), (336, 294)]),
        dict(n='Feldstraße', k='sammel', p=[(150, 196), (300, 198), (440, 198)]),
        dict(n='Grenzstraße', k='sammel', p=[(212, 197), (212, 262), (210, 343), (208, 388)]),
        dict(n='Rampenstraße', k='sammel', p=[(336, 162), (336, 198), (336, 294), (334, 342), (332, 389)]),
        dict(n='Bahnhofstraße', k='sammel', p=[(388, 198), (388, 270), (386, 341)]),
        dict(n='Uferstraße', k='sammel', p=[(106, 216), (100, 282), (108, 340), (122, 383)]),
        dict(n='Kanalbrücke', k='sammel', p=[(-10, 276), (60, 279), (100, 282), (149, 284)]),
        dict(n='Stich Ost', k='wohn', p=[(354, 36), (354, 86), (354, 124)]),
        dict(n='Stich West', k='wohn', p=[(208, 36), (208, 85), (208, 120)]),
    ],

    # ---------------------------------------------------------------- Flächen zwischen den Kanten (A1)
    # punkte: je Teilfläche ein Punkt darin · muster: Straßen im Inneren · bau: Bauart · fronten: an welchen Gerüstlinien Häuserzeilen stehen
    flaechen=[
        dict(n='Platte West', viertel='Platte', bau='platte', muster=dict(art='wege', zelle=(52, 44)), punkte=[(180, 50), (238, 50), (180, 108), (238, 108)], zentrum=[(268, 86)]),
        dict(n='Platte Ost', viertel='Platte', bau='platte', muster=dict(art='wege', zelle=(52, 44)), punkte=[(310, 50), (400, 50), (310, 114), (400, 118)], zentrum=[(268, 86), (440, 86)]),
        dict(n='Volkspark', viertel='Platte', bau='park', punkte=[(132, 70)]),
        dict(n='Kanalufer Nord', viertel='Kanalviertel', bau='altbau', muster=dict(art='raster', du=46, dv=46), punkte=[(120, 170)]),
        dict(n='Am Kanal', viertel='Kanalviertel', bau='altbau', muster=dict(art='raster', du=46, dv=46), punkte=[(126, 250), (128, 330)]),
        dict(n='Uferwiese', viertel='Kanalviertel', bau='park', punkte=[(97, 250), (100, 320), (112, 362)]),
        dict(n='Schrägenviertel', viertel='Kanalviertel', bau='altbau', muster=dict(art='raster', du=46, dv=46), punkte=[(182, 212), (180, 300)]),
        dict(n='Schlachthof', viertel='Hafen', bau='hallen', punkte=[(208, 166), (302, 172)]),
        dict(n='Bahnhofsviertel', viertel='Ostkreuz', bau='einfach', muster=dict(art='raster', du=46, dv=46), punkte=[(388, 174), (362, 222), (414, 240)]),
        dict(n='Am Wall', viertel='Ostkreuz', bau='einfach', muster=dict(art='raster', du=46, dv=46), punkte=[(362, 300), (414, 262), (414, 318)]),
        dict(n='Bunkerfeld', viertel='Feld', bau='feld', punkte=[(240, 228)], fronten=['Schräge']),
        dict(n='Festplatz', viertel='Feld', bau='feld', punkte=[(300, 244)], fronten=['Schräge']),
        dict(n='Hinter der Meile', viertel='Mitte', bau='mitte', muster=dict(art='raster', du=46, dv=46), punkte=[(240, 312), (300, 320)]),
        dict(n='Alter Kern', viertel='Mitte', bau='kern', muster=dict(art='kern', du=25, dv=22, gap=14), punkte=[(180, 362), (236, 368), (298, 367), (388, 360)]),
        dict(n='Wallanlagen', viertel='Ostkreuz', bau='park', punkte=[(452, 251), (452, 300), (450, 200), (450, 60), (450, 110)]),
        dict(n='Hafenrand', viertel='Hafen', bau='kai', punkte=[(300, 408), (170, 396), (420, 398)]),
    ],
    # Viertel: n Name · k Viertel-Art des Spiels (Schicht, Passanten, Verkehr) · schicht · benannte Personen (Bevölkerungsplan)
    viertel=[
        dict(n='Platte', k='platte', schicht='arm', benannte=130),
        dict(n='Mitte', k='altstadt', schicht='einfach', benannte=95),
        dict(n='Ostkreuz', k='kiez', schicht='einfach', benannte=70),
        dict(n='Kanalviertel', k='kiez', schicht='einfach', benannte=80),
        dict(n='Feld', k='platte', schicht='arm', benannte=25),
        dict(n='Hafen', k='hafen', schicht='arm', benannte=0),
    ],

    # ---------------------------------------------------------------- feste Bauten (Wahrzeichen und Großbauten)
    bauten=[
        dict(art='bunker', n='Hochbunker', x=232, y=214, b=18, t=16, h=7, d='flach'),          # A18, Platzhalter fürs Wahrzeichen
        dict(art='bahnhof', n='Fernbahnhof Ostkreuz', x=392, y=163, b=44, t=10, h=3, d='grau'),
        dict(art='kaufhalle', n='Kaufhalle', x=296, y=58, b=20, t=13, h=1, d='flach'),
        dict(art='schule', n='Schule', x=404, y=110, b=26, t=10, h=3, d='flach'),
    ],
    plaetze=[
        dict(n='Platz an der Schrägen', boden='WALK', x=266, y=286, r=11),                      # A5
        dict(n='Fischmarkt', boden='WALK', f=[(126, 391), (196, 394), (196, 402), (126, 400)]),
        dict(n='Anleger', boden='WALK', f=[(246, 398), (280, 399), (280, 424), (246, 423)]),
        dict(n='Bahnhofsvorplatz', boden='WALK', f=[(372, 170), (414, 170), (414, 190), (372, 190)]),
    ],
    feld=dict(markt=[(284, 246), (318, 246), (318, 270), (284, 270)]),                           # Festplatz und Schwarzmarkt auf dem Feld

    # ---------------------------------------------------------------- Hochbahn auf eigenem Viadukt (A22), Stationen an Hauptstraßen (A14)
    bahn=dict(w=4.6, h=1.6,
              p=[(-10, 397), (100, 394), (156, 396), (262, 401), (360, 399), (438, 389), (456, 374), (457, 300), (452, 220), (450, 150),
                 (450, 104), (436, 75), (300, 75), (150, 73), (-10, 70)],
              bhf=[dict(n='Fischmarkt', x=176, y=397), dict(n='Anleger', x=286, y=401), dict(n='Wall', x=420, y=392), dict(n='Ostkreuz', x=451, y=172),
                   dict(n='Platte Ost', x=418, y=75), dict(n='Platte Mitte', x=290, y=75), dict(n='Platte West', x=172, y=73)],
              nach=dict(west='kiez', ost=None)),
    buslinien=['Achse', 'Meile', 'Westachse', 'Magistrale'],
    start=(250, 356),

    # ---------------------------------------------------------------- Pflicht-Orte und Läden (Kartenregeln 7, Marken, Immobilien)
    # s Art · spiel = Laden, den das Spiel schon kennt · n Anzahl · wo: linie / fl (Flächenname) · kette (nicht kaufbar) · marke (Arbeitstitel)
    orte=[
        dict(s='kneipe', n=4, linie='Meile'), dict(s='club', n=1, linie='Meile'), dict(s='spielhalle', n=1, linie='Meile'),
        dict(s='wettbuero', n=1, linie='Meile'), dict(s='imbiss', n=2, linie='Meile'), dict(s='hinterzimmer', n=1, fl='Alter Kern'),
        dict(s='kneipe', n=2, fl='Alter Kern'), dict(s='hafenkneipe', n=1, linie='Kaistraße'),
        dict(s='kiosk', spiel='bude', n=3, fl='Platte'), dict(s='kiosk', spiel='bude', n=2, linie='Meile'), dict(s='kiosk', spiel='bude', n=2, linie='Achse'),
        dict(s='kiosk', spiel='bude', n=2, fl='Bahnhofsviertel'), dict(s='kiosk', spiel='bude', n=2, fl='Am Kanal'), dict(s='kiosk', spiel='bude', n=1, fl='Schrägenviertel'),
        dict(s='mixtape', spiel='kopier', n=1, fl='Schrägenviertel'), dict(s='mixtape', spiel='kopier', n=1, fl='Hinter der Meile'), dict(s='mixtape', spiel='kopier', n=1, fl='Bahnhofsviertel'),
        dict(s='hehler', spiel='waffen', n=1, fl='Alter Kern'), dict(s='hehler', spiel='waffen', n=1, fl='Feld'),
        dict(s='klinik', spiel='klinik', n=1, linie='Achse'), dict(s='wache', spiel='wache', n=1, linie='Feldstraße'),
        dict(s='amt', n=1, linie='Achse'), dict(s='bank', n=1, linie='Meile'), dict(s='bank', n=1, fl='Bahnhofsviertel'),
        dict(s='supermarkt', n=1, fl='Platte', kette=1, marke='Penner'), dict(s='supermarkt', n=1, fl='Bahnhofsviertel', kette=1, marke='Alda'),
        dict(s='supermarkt', n=1, linie='Achse', kette=1, marke="E'DICKER"), dict(s='supermarkt', n=1, fl='Am Kanal', kette=1, marke='SHNIDL'),
        dict(s='klamotten', n=1, linie='Meile', kette=1, marke='FIK'), dict(s='klamotten', n=1, linie='Achse', kette=1, marke='Zeh & Haar'),
        dict(s='drogerie', n=1, fl='Hinter der Meile', kette=1, marke='Arschlecker'),
        dict(s='baecker', n=1, fl='Am Kanal'), dict(s='baecker', n=1, fl='Hinter der Meile'), dict(s='baecker', n=1, fl='Bahnhofsviertel'),
        dict(s='friseur', n=1, fl='Bahnhofsviertel'), dict(s='friseur', n=1, fl='Schrägenviertel'), dict(s='cafe', n=1, fl='Am Kanal'),
        dict(s='troedel', n=1, fl='Kanalufer Nord'), dict(s='fitness', n=1, fl='Bahnhofsviertel'), dict(s='waschsalon', n=1, fl='Schrägenviertel'),
        dict(s='jugendtreff', n=1, fl='Platte West'), dict(s='kneipe', n=1, fl='Platte'), dict(s='taxistand', n=1, fl='Bahnhofsviertel'),
        dict(s='lackierer', spiel='lack', n=1, fl='Schlachthof'), dict(s='schrottpresse', spiel='presse', n=1, fl='Schlachthof'),
        dict(s='bastler', spiel='bombe', n=1, fl='Feld'), dict(s='autohaendler', spiel='autos', n=1, fl='Schlachthof'),
        dict(s='tuner', spiel='tuner', n=1, fl='Hafenrand'), dict(s='baumarkt', spiel='baumarkt', n=1, fl='Hafenrand'),
        dict(s='abschlepper', n=1, fl='Schlachthof'), dict(s='tankstelle', n=1, linie='Kaistraße'),
    ],
    # kaufbare Gebäude je Viertel (Immobilienplan Abschnitt 5): Zielzahl
    kaufbar=dict(Mitte=14, Kanalviertel=9, Ostkreuz=9, Platte=9, Feld=4, Hafen=6),
    telefone=14,
)
