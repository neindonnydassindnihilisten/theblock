# DER BLOCK, KARTE 2 – Beschreibung für den Kartengenerator (Stufe 1: Gelände, Wasser, Bahn, Hauptnetz).
# Regeln: docs/plan/kartenregeln.md (Fassung 4), strassenbau.md (Fassung 2), verbindungen-karte2.md (Abschnitt 9).
# 1 Feld = 3 m, Karte 768 × 768 = 2.304 m. Norden ist oben (kleines y). Alle Namen sind Platzhalter.
#
# Grundlage ist die Lage von Karte 1 (heute tools/stadt_derblock2_basis.py, 512 Felder; die Einstellung von Karte 1 selbst liegt eingefroren in alt/tools/stadt_derblock.py). Für Karte 2 werden die LAGEN mit 1,5 gestreckt;
# BREITEN und GRÖSSEN (Kanal, Damm, Bahn, Blockraster, Bauten) bleiben in echten Maßen. Dadurch entstehen mehr Blöcke je Viertel
# statt größerer Blöcke (Kartenregel K1). Darunter stehen die Ergänzungen und Änderungen für Karte 2 ausgeschrieben.
import copy
from stadt_derblock2_basis import CFG as ALT   # eigene Grundlage von Karte 2 (seit der Trennung am 13.11.; Karte 1 liegt in alt/)

F = 1.5
_PUNKTLISTEN = ('f', 'p', 'punkte', 'zentrum', 'markt')


def _pt(q): return (round(q[0] * F, 1), round(q[1] * F, 1))


def _streck(o):
    if isinstance(o, dict):
        n = {}
        for k, v in o.items():
            if k in _PUNKTLISTEN and isinstance(v, (list, tuple)): n[k] = [_pt(q) for q in v]
            elif k in ('x', 'y') and isinstance(v, (int, float)): n[k] = round(v * F, 1)
            else: n[k] = _streck(v)
        return n
    if isinstance(o, list): return [_streck(v) for v in o]
    return o


CFG = _streck(copy.deepcopy(ALT))
CFG.update(name='Der Block', w=768, h=768, seed=1995, massstab=3, kachel=64)
CFG['grenzen'] = [[_pt(q) for q in g] for g in ALT['grenzen']]
CFG['anleger'] = [(round(a[0] * F), a[1], a[2]) for a in ALT['anleger']]
CFG['start'] = _pt(ALT['start'])

# ---------------------------------------------------------------- Gelände (K16, A25, P10; Höhen in Metern über dem Strom)
# Der Block liegt auf einem Geestrücken über dem Strom (Vorbild: Hamburgs Geesthang). Kanal im Westen und Wallgraben im Osten
# liegen in Tälern auf Wasserhöhe; dazwischen steigt das Land von Süden nach Norden. Nördlich der Bahn kommt die Hangkante,
# oben die Platte mit Blick über die Stadt.
CFG['gelaende'] = dict(
    wasserspiegel=0.0,
    # Längsprofil auf dem Rücken, von Süden (großes y) nach Norden: (y, Höhe)
    profil=[(768, 1.0), (664, 1.2), (628, 2.0), (585, 3.0), (555, 6.5), (515, 10.5), (470, 13.5), (420, 15.5), (360, 17.5),
            (300, 19.5), (235, 21.5), (205, 23.0), (188, 26.0), (165, 30.5), (140, 33.0), (100, 34.5), (60, 35.5), (0, 36.0)],   # 12.11., 1:07: Hochfläche der Platte flacher (vorher bis 43 m): Riegel fielen am Hang weg
    tal=dict(breite=58, sohle=2.0),          # Täler an Kanal und Wallgraben: so weit (Felder) reicht der Talhang, Sohle über Wasser
    rauschen=dict(wellen=150, hub=1.6),       # sanfte Buckel
    # Hangkante nördlich der Bahn: wo sie steil ist (Treppen, Steilstücke) und wo sanft (Hauptstraßen steigen dort hinauf)
    # form: (x, Verschiebung der Kante in Feldern, Breite) – plus = Vorsprung nach Süden, minus = Kerbe nach Norden
    hang=dict(y0=206, y1=150, rand=24, steil=[(120, 1.0), (300, 0.5), (400, 0.8), (470, 1.0), (560, 0.55), (640, 0.9)], schaerfe=0.75,
              form=[(318, -30, 34), (455, 20, 46), (566, -16, 30), (628, 12, 28), (250, 8, 26)]),
    # Größte Steigung je Klasse (Straßenbau Abschnitt 2), in Prozent
    steigung=dict(schnell=6, haupt=8, sammel=12, wohn=15, gasse=15, steil=22),
    fernbahn=dict(steigung=1.5, ueber_gelaende=6.0, licht=4.7),     # Fernbahn auf Damm und Viadukt
    hochbahn=dict(steigung=4.0, ueber_gelaende=6.5),                # Hochbahn auf Stützen
    aussicht=[dict(n='Plattenkante', x=420, y=158), dict(n='Kanalblick', x=236, y=150)],
)

# ---------------------------------------------------------------- Gerüst: Ergänzungen für die größere Karte (K4: höchstens 60 Felder zur nächsten Gerüststraße)
for l in CFG['linien']:
    if l['n'] in ('Stich Ost', 'Stich West'): l['k'] = 'sammel'            # in der Platte tragen sie jetzt Verkehr
for l in CFG['linien']:
    if l['n'] == 'Bahnhofstraße': l['p'] = [(582, 258)] + l['p']      # bis vor den Fernbahnhof (K4: Nordteil des Bahnhofsviertels)
CFG['linien'] += [
    dict(n='Hafenstraße', k='sammel', p=[(312, 582), (314, 616), (400, 627), (500, 625), (590, 615), (626, 612), (642, 598), (640, 569)]),   # erschließt den breiteren Hafenrand, unter der Hochbahn hindurch
    dict(n='Hinterm Damm', k='sammel', p=[(402, 190), (468, 188), (531, 186), (596, 189), (660, 195)]),   # nördlich der Fernbahn, von der Achse zur Wallstraße (K4)
    dict(n='Hangstraße', k='sammel', p=[(185, 334), (193, 314), (193, 272), (198, 246), (226, 237)]),   # halb den Kanalhang hinauf: erschließt Kanalufer Nord (K4)
    dict(n='Mittelstraße', k='sammel', p=[(504, 366), (584, 364), (660, 362)]),          # zwischen Feldstraße und Meile, Bahnhofsviertel
]

# ---------------------------------------------------------------- Hörma und Söhne (Platzhalter): altes Werksgelände mit dem Kesselhaus
# Relativ zentral (K7-Ausnahme, A27), zwischen Feldstraße und Fernbahn, westlich der Achse. Alles zerfallen außer dem Kesselhaus; viel Grün.
CFG['werk'] = dict(n='Hörma und Söhne', f=[(236, 232), (392, 236), (392, 290), (236, 290)],
                   kesselhaus=dict(x=330, y=262, b=14, t=8, stock=4, neigung=22, teile=True, schornstein=27, grundstueck=(31, 26)), tor=(318, 292),
                   mauer=dict(west='Westachse', ost='Achse', sued='Feldstraße', nord_y=220.0, bereich=(230, 399), tor_b=4.0, abstand=.07, h_m=3.5, dicke_m=.4,
                              # Kartenrunde 3 (13.11., 15:16): Grundstück halb so groß, Tor genau in der Mitte; links Westpark, rechts Ostpark (Namen vorerst nach Himmelsrichtung)
                              west_x=274.0, ost_x=362.0, parks=[('Westpark', 232.4, 274.0), ('Ostpark', 362.0, 397.3)]))
# Das Tor liegt an der Feldstraße genau in der Flucht der Grenzstraße: Man fährt von Süden gerade auf den Torbogen zu.
# Der Schlachthof behält die Fläche östlich der Achse.

# ---------------------------------------------------------------- Besondere Orte (Stufe 2 setzt sie; hier nur die Lage, damit Stufe 1 sie zeigen kann)
CFG['besondere'] = [
    dict(n='Kesselhaus', x=330, y=262),
    dict(n='Platz der Korbfreunde (unter der Hochbahn)', x=470, y=599),
    dict(n='Rathaus mit Marktplatz', x=372, y=548),
    dict(n='Baumarkt', x=610, y=250),
    dict(n='Skaterplatz', x=176, y=470),
]

CFG['beschriftung'] = [('Platte', 300, 88), ('Kanalviertel', 150, 360), ('Feld', 392, 340), ('Schlachthof', 500, 262), ('Ostkreuz', 590, 330),
                       ('Mitte', 420, 470), ('Alter Kern', 300, 548), ('Hafenrand', 500, 622)]

# Kanalaue: der Talgrund am Kanal unterhalb der Platte bleibt grün (Volkspark am Wasser); die Platte schaut vom Hang darauf (P7, P10)
CFG['gruen'].append(dict(n='Kanalaue', f=[(150, 36), (221, 36), (221, 196), (192, 202), (172, 240), (136, 242), (140, 196)]))

# ---------------------------------------------------------------- Mehr Hafenrand (Entscheidung 12.11., 0:08): das Ufer des Stroms rückt 24 Felder (72 m) nach Süden
UFER = 24
for w_ in CFG['wasser']:
    if w_['n'] == 'Strom': w_['f'] = [(x, y + UFER) if y < 760 else (x, y) for x, y in w_['f']]
    if w_['n'] == 'Fischhafen': w_['f'] = [(x, y + UFER) if y > 620 else (x, y) for x, y in w_['f']]      # das Becken bleibt zum Strom offen und wird länger
    if 'p' in w_: w_['p'] = w_['p'][:-1] + [(w_['p'][-1][0], w_['p'][-1][1] + UFER)]                       # Kanal und Wallgraben münden weiter südlich
for g in CFG['gruen']:
    g['f'] = [(x, y + UFER + 14) if 600 < y < 700 else (x, y) for x, y in g['f']]
    if g['n'] == 'Wall': g['f'] = g['f'] + []; g['f'] = [(x - 14, y + 30) if (x, y) == (693.0, 576.0) else ((x - 40, y + 16) if (x, y) == (738.0, 656.0) else (x, y)) for x, y in g['f']]   # Wallgrün reicht bis an die Mündung                               # Ufergrün der Nachbarufer zieht mit
for pl in CFG['plaetze']:
    if pl['n'] == 'Anleger': pl['f'] = [(x, y + UFER) if y > 620 else (x, y) for x, y in pl['f']]
CFG['anleger'] = [(a[0], a[1] + 0, a[2]) for a in CFG['anleger']]
CFG['hafenrand_tiefe'] = UFER

# ---------------------------------------------------------------- Flächen und Blockraster für Karte 2 (Entscheidung 12.11., 0:15: Mischung)
# Abstand der Straßen = Block + Straße. Altbau-Block etwa 60 × 125 m (A4) → 24 × 46 Felder; kleinteilig wie in GTA 50 bis 80 m → 20 bis 30 Felder.
# gap = kleinster Abstand zweier Einmündungen an derselben Straße (Straßenbau S6b: Wohnstraßen dürfen alle 16 Felder = 48 m einmünden)
_RASTER = {
    'Kanalufer Nord': dict(art='raster', du=30, dv=22, gap=16),       # am Hang, kleinteilig
    'Am Kanal': dict(art='raster', du=44, dv=22, gap=16),             # Altbau, lange Blöcke
    'Schrägenviertel': dict(art='raster', du=42, dv=22, gap=16),      # Altbau
    'Hinter der Meile': dict(art='raster', du=38, dv=22, gap=16),     # Altbau, dicht
    'Bahnhofsviertel': dict(art='raster', du=28, dv=22, gap=16),      # kleinteilig
    'Am Wall': dict(art='raster', du=30, dv=22, gap=16),              # kleinteilig
    'Alter Kern': dict(art='kern', du=24, dv=20, gap=14),             # krumm und eng (A6)
}
for f in CFG['flaechen']:
    if f['n'] in _RASTER: f['muster'] = _RASTER[f['n']]
    if f['n'] == 'Schlachthof': f['punkte'] = [(453, 258)]     # nur noch östlich der Achse
CFG['flaechen'].append(dict(n='Hörma und Söhne', viertel='Werk', bau='werk', punkte=[(312, 249)]))
CFG['viertel'] = [dict(n='Platte', k='platte', schicht='arm', benannte=292), dict(n='Mitte', k='altstadt', schicht='einfach', benannte=214),
                  dict(n='Ostkreuz', k='kiez', schicht='einfach', benannte=158), dict(n='Kanalviertel', k='kiez', schicht='einfach', benannte=180),
                  dict(n='Feld', k='platte', schicht='arm', benannte=56), dict(n='Hafen', k='hafen', schicht='arm', benannte=0),
                  dict(n='Werk', k='hafen', schicht='arm', benannte=0)]

# Bahnhofsgelände: nördlich der Feldstraße im Osten liegen Fernbahnhof, Baumarkt und Lagerplätze – große Grundstücke, kein Wohnraster
CFG['flaechen'].append(dict(n='Bahnhofsgelände', viertel='Ostkreuz', bau='hallen', punkte=[(579, 262), (620, 250)]))
# Böschung zwischen der Straße Hinterm Damm und der Fernbahn: grün
CFG['flaechen'].append(dict(n='Bahnböschung', viertel='Platte', bau='park', punkte=[(534, 203), (460, 200), (620, 207)]))
# Platte (P5, P6): wenige weite Straßen. Zur Magistrale kommt eine zweite Längsstraße, daran hängen später Parkplätze und Garagenhöfe.
CFG['linien'] += [
    dict(n='Plattenweg West', k='wohn', p=[(225, 70), (312, 68), (402, 71)]),      # nördlich der Kaufhalle
    dict(n='Plattenweg Ost', k='wohn', p=[(402, 71), (531, 68), (660, 72)]),
    dict(n='Speicherstraße', k='wohn', p=[(430, 586), (432, 626)]),        # Stiche von der Kaistraße auf den Hafenrand
    dict(n='Lotsenstraße', k='wohn', p=[(560, 580), (562, 618)]),
]

# Sonderbauten (Entscheidung 12.11., 4:33): eigenes Gebäude mit eigener Fläche. bei = Wunschpunkt (Felder), b/t = Front und Tiefe in Feldern (3 m), hof = Tiefe der Freifläche.
# Namen und Marken sind Platzhalter. Maße nach echten Bauten der 90er: Discounter 800–1.000 m², Wache und Klinik als Eckbauten, Tankstelle mit Dach über vier Säulen.
CFG['sonderbauten'] = [
    dict(s='rathaus', art='rathaus', n='Rathaus', bei=(372, 548), b=16, t=9, h=4, d='rot', hof=9, vorplatz=True, hofname='Marktplatz', form='Mittelbau mit Uhrturm und Freitreppe', innen='Halle, Schalter, Sitzungssaal'),
    dict(s='tankstelle', art='tankstelle', n='Tankstelle', bei=(512, 572), b=14, t=4, h=1, d='flach', hof=8, hofname='Tankstelle', dach=(9, 5), form='Kassenhaus, Dach über vier Zapfsäulen, Waschbox', innen='Kasse, Regale, Werkstattgrube'),
    dict(s='wache', art='wache', n='Polizeiwache', bei=(564, 304), b=13, t=8, h=3, d='grau', hof=6, nicht=('Bahnhofsgelände', 'Schlachthof'), hofname='Hof der Wache', parkplatz=True, spiel='wache', form='Eckbau mit vergitterten Fenstern, Tor zum Hof', innen='Wachraum, Zellen, Asservate'),
    dict(s='klinik', art='klinik', n='Klinik', bei=(405, 480), b=17, t=10, h=4, d='flach', hof=6, hofname='Vorfahrt der Klinik', vorplatz=True, spiel='klinik', form='Riegel mit Vordach für den Rettungswagen', innen='Aufnahme, Flur, Behandlungsraum'),
    dict(s='club', art='club', n='Club', bei=(620, 505), b=13, t=10, h=2, d='flach', hof=4, hofname='Hinterhof des Clubs', form='alter Saalbau, fensterlose Front, Leuchtschrift', innen='Tanzfläche, Bar, Empore, Hinterzimmer'),
    dict(s='supermarkt', art='supermarkt', marke='Penner', n='Supermarkt', bei=(564, 79), b=13, t=9, h=1, d='flach', hof=8, hofname='Parkplatz', parkplatz=True, form='Flachbau mit Blechdach und Einkaufswagen-Box', innen='Gänge, Kassen, Pfandecke, Lager'),
    dict(s='supermarkt', art='supermarkt', marke='Alda', n='Supermarkt', bei=(511, 337), b=13, t=9, h=1, d='flach', hof=8, nicht=('Bahnhofsgelände', 'Schlachthof'), hofname='Parkplatz', parkplatz=True, form='Flachbau mit Satteldach', innen='Gänge, Kassen, Lager'),
    dict(s='supermarkt', art='supermarkt', marke="E'DICKER", n='Supermarkt', bei=(386, 508), b=13, t=9, h=1, d='flach', hof=8, hofname='Parkplatz', parkplatz=True, form='Flachbau mit großer Glasfront', innen='Gänge, Frischetheke, Kassen, Lager'),
    dict(s='supermarkt', art='supermarkt', marke='SHNIDL', n='Supermarkt', bei=(174, 527), b=13, t=9, h=1, d='flach', hof=8, umkreis=90, hofname='Parkplatz', parkplatz=True, form='Flachbau, Backstein', innen='Gänge, Kassen, Lager'),
    dict(s='autohaendler', art='autohaus', n='Autohändler', bei=(425, 285), b=11, t=7, h=1, d='flach', hof=10, hofname='Hof des Autohändlers', vorplatz=True, parkplatz=True, spiel='autos', form='Glaskasten mit Fahnenmasten, Hof voller Wagen', innen='Verkaufsraum, Büro, Werkstatt'),
    dict(s='fitness', art='fitness', n='Fitnessstudio', bei=(520, 312), b=17, t=11, h=2, d='flach', hof=6, nicht=('Bahnhofsgelände', 'Schlachthof'), umkreis=70, hofname='Parkplatz', parkplatz=True, form='umgebaute Fabrikhalle mit großen Fenstern', innen='Gerätefläche, Freihanteln, Ring, Umkleide, Sauna'),
]
CFG['grundstuecke'] = [   # weitere Grundstücke für das Bausystem (Entscheidung 12.11., 3:52: alle; Namen Platzhalter). f = (x, y, Breite, Tiefe) in Feldern
    dict(id='G2', n='Brache am Bunkerfeld', f=(340, 300, 12, 9), lage='mitten in der Stadt, jeder sieht es'),
    dict(id='G3', n='Lagerplatz am Hafenrand', f=(323, 606, 12, 9), lage='im Revier der Hafenleute'),
    dict(id='G4', n='Hof am Schlachthof', f=(410, 236, 9, 12), lage='an der Bahn, laut, keiner fragt'),
    dict(id='G5', n='Garagenhof an der Platte', f=(514, 56, 12, 8), lage='Zuhause der Kiezgrößen, viele Augen'),
    dict(id='G6', n='Baulücke im Kanalviertel', f=(301, 446, 9, 7), lage='Hinterhof im Altbau, unauffällig', erlaubt=['schuppen', 'lager', 'werkstatt', 'beete'])]
CFG['einbahn'] = dict(ziel=.18, min=18, umweg=130, bau=('kern', 'altbau', 'einfach'))   # Einbahnstraßen (S11, S19): alter Kern und Altbau-Raster, paarweise
CFG['teilen'] = True                       # Nebennetz durch Teilen der Flächen in Blöcke (stadtgen.nebennetz2)
CFG['hoehe_datei'] = 'art/karte2/hoehe.npy' # aus Stufe 1; Straßen meiden Lagen über 22 %

CFG['ziel'] = 'art/karte2'                  # nicht art/block: dort liegt Karte 1, bis Karte 2 abgenommen ist

# ---------------------------------------------------------------- Nachträge aus dem ersten vollen Lauf (12.11.)
for g in CFG['gruen']:
    if g['n'] == 'Westufer': g['f'] = [(x + 6, y) if 100 < x < 200 else (x, y) for x, y in g['f']]      # reicht bis ins Kanalbett: kein Uferstreifen ohne Zuordnung (K4)
for f in CFG['flaechen']:
    if f['n'] == 'Hafenrand': f['punkte'] = f['punkte'] + [(373, 603), (470, 606), (600, 598), (520, 640)]
# Läden und Pflicht-Orte für Karte 2: keine freien Bäcker mehr (Monopol der Kette, Filialen setzt Stufe 2b/3), Baumarkt am Bahnhofsgelände
CFG['orte'] = [o for o in CFG['orte'] if o['s'] not in ('baecker', 'baumarkt', 'tuner', 'abschlepper')] + [
    dict(s='baumarkt', spiel='baumarkt', n=1, fl='Bahnhofsgelände'), dict(s='tuner', spiel='tuner', n=1, fl='Schlachthof'), dict(s='abschlepper', n=1, fl='Bahnhofsgelände'),
    dict(s='rathaus', n=1, fl='Alter Kern'), dict(s='boxkeller', n=1, fl='Alter Kern'), dict(s='kampfsportschule', n=1, fl='Bahnhofsviertel'), dict(s='ringerverein', n=1, fl='Am Kanal'),
]
CFG['kaufbar'] = dict(Mitte=30, Kanalviertel=20, Ostkreuz=20, Platte=20, Feld=8, Hafen=13, Werk=1)      # Immobilien Fassung 2, Abschnitt 6

# Die Uferstraße läuft über die Kaistraße hinaus auf die Mole am Fischmarkt (K4)
CFG['linien'].append(dict(n='Fischmarktmole', k='wohn', p=[(183, 574.5), (181, 604), (180, 640)]))

# ---------------------------------------------------------------- Stufe 3 (12.11., 0:48): Hafenrand und Hallen
# Hafenrand: lockere Hallen, Lagerplätze, Brachen; dazu die Anlagen der Hafenleute (Crew). Alle Namen sind Platzhalter.
for f in CFG['flaechen']:
    if f['n'] == 'Hafenrand': f['brache'] = .505                      # gut ein Drittel der Fläche liegt brach (Gras, Gestrüpp)
    if f['n'] in ('Schlachthof', 'Bahnhofsgelände'): f['halle'] = (30, 22)   # mehr, kleinere Hallen: Platz für Werkstätten, Tuner, Lackierer
CFG['hafen'] = dict(flaeche='Hafenrand', crew='Hafenleute', hallen=14, lager=10, anlagen=[
    dict(n='Fischhalle', art='fischhalle', x=312, b=22, t=10, h=2, d='grau', wasser=True, ab=8),
    dict(n='Bootsschuppen', art='bootsschuppen', x=352, b=12, t=6, h=1, d='braun', wasser=True, ab=6),
    dict(n='Werft mit Slipanlage', art='werft', x=400, b=22, t=10, h=2, d='karo', wasser=True, ab=7),
    dict(n='Hafenkontor', art='kontor', x=470, b=10, t=8, h=3, d='rot'),
    dict(n='Zollschuppen', art='zollschuppen', x=540, b=24, t=7, h=1, d='flach', wasser=True, ab=9),
    dict(n='Tanklager', art='tank', x=608, b=9, t=9, h=3, d='flach', rund=True),
    dict(n='Tanklager', art='tank', x=622, b=9, t=9, h=3, d='flach', rund=True),
    dict(n='Kran', art='kran', x=440, b=3.4, t=3.4, h=8, d='flach', wasser=True, ab=5),
    dict(n='Kran', art='kran', x=500, b=3.4, t=3.4, h=8, d='flach', wasser=True, ab=5),
    dict(n='Kran', art='kran', x=575, b=3.4, t=3.4, h=8, d='flach', wasser=True, ab=5),
])

# Blockrand (A4, A23): Die Blöcke sind zwischen den Gehwegen rund 12 Felder (36 m) tief. Damit beide Straßenseiten eine Hausreihe bekommen
# und dazwischen ein Hof bleibt, sind die Häuser 12 bis 16 m tief (vorher 21 bis 27 m: die zweite Reihe passte nicht mehr, die Blockränder blieben offen).
CFG['bau_aendern'] = dict(
    mitte=dict(t=(4.6, 5.4), luecke=.02, hinter=.06), kern=dict(t=(4.0, 5.0), luecke=.03, hinter=0),
    altbau=dict(t=(4.4, 5.2), luecke=.03, hinter=.06), einfach=dict(t=(4.0, 4.8), luecke=.06, hinter=.03))
# Sonderbauten haben ihr eigenes Gebäude; sie ziehen nicht zusätzlich in ein normales Haus (muss nach allen Ergänzungen der Orte-Liste stehen)
CFG['orte'] = [o for o in CFG['orte'] if o['s'] not in ('rathaus', 'tankstelle', 'wache', 'klinik', 'club', 'supermarkt', 'autohaendler', 'fitness')]
# Karteneditor (12.11., 4:50): Änderungen als Daten über der Beschreibung. Datei art/karte2/aenderungen.json, geschrieben von tools/kartenedit.py.
import os as _os, json as _json
if _os.path.exists('art/karte2/aenderungen.json'):
    from kartenops import anwenden as _anwenden
    _anwenden(CFG, _json.load(open('art/karte2/aenderungen.json'))['schritte'])
