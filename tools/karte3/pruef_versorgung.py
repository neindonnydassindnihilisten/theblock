#!/usr/bin/env python3
# THE BLOCK – Prüfung Versorgung (AUSBAU-D, Spur D „Stadtdesign“, Paket D1; Auftrag 2026-11-29-1537-stadtdesign; Bauzettel docs/plan/bauzettel-versorgung-ab.md).
# Misst je Art (Banken, Automaten, Post, Lebensmittelmärkte, Apotheken, Ärzte, Wachen, Telefonzellen, Haltestellen, Schulen, Kirchen):
#   Anzahl gegen das Soll je Einwohner (Quelle je Zeile in SOLL), Zahl je Viertel, und den FUSSWEG jedes Bewohners auf dem Gehwegnetz (gehwege.json)
#   von seiner Haustür zur nächsten Stelle dieser Art (Median, 90 %, größter Weg, Anteil über dem Soll-Weg) – gewichtet mit den Bewohnern je Haus.
# Dazu: Läden je 1 000 Bewohner je Viertel, Telefonzellen ohne Halteplatz bis 40 m (Regel wie src/k3/taxi.js platz_bei), Wohlhabende je Bausatz.
# Liest nur, ändert nichts. Die Sollwerte stehen in der eigenen Tabelle SOLL (Anhang E Regel 3, F66) – nie aus den Daten oder Kernen abgeleitet.
# Aufruf: python3 tools/karte3/pruef_versorgung.py [--json aus.json] [--selbsttest]
#   Rückgabewert 0 = kein Befund, 1 = Befunde (stehen im Bericht), 2 = Prüfung kaputt (Selbsttest rot).
import json, math, os, sys, collections, heapq
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
A = 'art/karte3/'

# ---------- Sollwerte mit Quelle (Recherche 29.11.2026, Bauzettel Abschnitt „Quellen“) ----------
# je: Einwohner je Stelle für die Untergrenze (min) und das Ziel; weg: (Anteil der Bewohner, Meter) – höchstens so weit; median: Meter
SPARKASSE_ABST_M = 250   # AUSBAU-D Lauf 6 (N11): eigene Wahl WD53
MARKT_EG_M2 = 500   # AUSBAU-D Lauf 6 (N10): Supermarkt ab 400 m² Verkaufsfläche (WD15), Verkaufsfläche rund 80 % des Grundrisses (eigene Wahl WD51)
SOLL = {
 'bank':        dict(je_min=2455, je_ziel=1863, weg=[(0.9, 1000)], q='Bankstellen neue Länder 2000: 2 455 EW je Bankstelle (Bundesbank, Bankstellenbericht 2000, S. 6); Ziel Bundesgebiet Ende 1996 44 011 Zweigstellen ohne Postbank = 1 je 1 863 (Monatsbericht März 1998, S. 37); Weg: Nahversorgung 500–1 000 m (Thünen 2013) als eigene Wahl übertragen'),
 'automat':     dict(je_min=2181, je_ziel=2181, weg=[(0.9, 1000)], q='37 600 Geldautomaten Ende 1996 = 1 je 2 181 EW (Bundesbank Monatsbericht März 1998, S. 37; BIS CPSS Figures 1996, Tab. 6); Weg wie Bank (eigene Wahl)'),
 'post':        dict(je_min=6833, je_ziel=4824, weg=[(1.0, 2000)], q='Ende 1996 rund 17 000 Filialen = 1 je 4 824 EW (BT-Drs. 13/6556); Untergrenze Planziel 12 000 = 1 je 6 833 (ebd.); Weg: 2 000-m-Regel (BT-Drs. 13/6687), hier als Fußweg'),
 'lebensmittel':dict(je_min=10000, je_ziel=3400, weg=[(0.9, 1000)], median=500, q='Kaufhalle je Einwohner: Rostock-Südstadt 5 Kaufhallen für 17 000 EW = 1 je 3 400 (Magisterarbeit Südstadt 2002, S. 15/23), Berlin-Fennpfuhl 5 für 50 000 = 1 je 10 000 (Untergrenze); Weg: Durchschnitt höchstens 500 m (LWL Nahversorgung 2010), 500–1 000 m (Thünen 2013)'),
 'apotheke':    dict(je_min=5000, je_ziel=3873, weg=[(0.9, 1000)], q='21 119 Apotheken 1995 = 1 je 3 873 EW (ABDA ZDF 2024); Rostock 1997 0,2 je 1 000 = 1 je 5 000 (Sozialatlas Rostock, Karte II.3.3); Weg eigene Wahl'),
 'arzt':        dict(je_min=1795, je_ziel=1795, weg=[(0.9, 1000)], q='45 687 niedergelassene Allgemein- und praktische Ärzte 31.12.1996 = 1 je 1 795 EW (Bundesärztekammer, Ärztestatistik 1996)'),
 'wache':       dict(je_min=52000, je_ziel=52000, weg=[(1.0, 1e8)], q='Hessen nach 2001: 36 Reviere und 80 Stationen für rund 6,1 Mio. EW ≈ 1 Revier oder Station je 52 000 (bpb APuZ „Deutsche Länderpolizeien“; Einwohnerzahl geschätzt) – schwache Quelle, Ost-Zahl nicht gefunden'),
 'telefon':     dict(je_min=510, je_ziel=495, weg=[], q='165 100 öffentliche Telefone 1994 = 1 je 495 EW (BT-Drs. 13/5262); „mehr als 160 000“ Mitte der 90er = 1 je 510 (Statista 4415, polizei_daten.py)'),
 'haltestelle': dict(je_min=None, je_ziel=None, weg=[(0.9, 800)], q='Fahrgäste laufen ungern mehr als 800 m (Sonnleitner 2014, Uni Stuttgart, Literaturauswertung); VDV-Richtwerte nicht gefunden'),
 'kirche':      dict(je_min=None, je_ziel=None, weg=[], q='keine Zahl je Einwohner gefunden (nur gezählt)'),
 'grundschule': dict(je_min=3760, je_ziel=3760, weg=[], q='Thüringen 1996/97 660 Grundschulen, rund 1 je 3 760 EW (Thüringer Landesamt für Statistik, Monatsheft 6/1997; Einwohnerzahl geschätzt)'),
 # Lauf 2 (D6b, Bauzettel docs/plan/bauzettel-wohngebiet-ab.md): Reisebüros – Weg ohne Quelle, nur Zahl
 # Lauf 3 (Antworten des Projektinhabers 29.11., 18:4x; Bauzettel docs/plan/bauzettel-antworten-ab.md): (d) volle Dichte Bekleidung/Schuhe mit Kaufkraft aus dem Umland
 'klamotten':   dict(je_min=2130, je_ziel=2130, weg=[], q='Bekleidung Brandenburg 1993: 1 190 Arbeitsstätten = 1 je rund 2 130 EW (HGZ-1/93 „Unternehmen“, Tab. 3.1, Spalte Arbeitsstätten nach dem Zweig des Unternehmens; HGZ-3/93 nach eigenem Schwerpunkt: 1 347, Landvergleich unten); volle Dichte, weil die Kundschaft aus dem Umland mitkauft (Antwort d des Projektinhabers)'),
 'schuhe':      dict(je_min=7100, je_ziel=7100, weg=[], q='Schuhe und Lederwaren Brandenburg 1993: 357 = 1 je rund 7 100 EW (HGZ-1/93, Tab. 3.1, Spalte Arbeitsstätten nach dem Zweig des Unternehmens; HGZ-3/93: 463); volle Dichte wie Bekleidung'),
 'reisebuero':  dict(je_min=6100, je_ziel=6100, weg=[], q='„In beiden Teilen Deutschlands kommen etwa 6100 Einwohner auf ein Reisebüro“ (Nationalatlas Bundesrepublik Deutschland Bd. 10, S. 124–127, IfL, um 1999/2000, Karten Stand 1998; keine amtliche Statistik)'),
 # AUSBAU-D Anfang (Lauf 5, 30.11.2026, Nachtauftrag 00:31; Bauzettel docs/plan/bauzettel-fachhandel-ab.md, -fachaerzte-ab.md): Fachhandel und Ärzte nach Dichte
 # Fassung 8b (zweiter Prüfer N1/N2, Befunde 10–15): Zahlen aus der Texterkennung gescannter Hefte (Rechercheur 30.11.; Zeilenzuordnung nicht von Hand geprüft) – Vorbehalt in jeder Zeile.
 'fleischer':   dict(je_min=5570, je_ziel=2230, weg=[], q='Untergrenze: Einzelhandel mit Fleisch, Fleischwaren Brandenburg 30.04.1993: 456 Arbeitsstätten = 1 je rund 5 570 EW (LDS Brandenburg, HGZ-3/93, Tab. 3.1, WZ 52.22; Texterkennung, von zwei Lesern gleich gelesen; ohne Ladengeschäfte des Fleischerhandwerks – Nürnberg HGZ 1993 Kap. 2; Einwohner 2,54 Mio. angesetzt). Ziel = Handel + Handwerk: dazu 22 100 Meisterbetriebe 1996 = 1 je rund 3 700 (Bund, ohne Filialen, auf den Osten übertragen; heimischelandwirtschaft.de ohne eigene Quellenangabe – schwache Quelle) → zusammen 1 je rund 2 230 (Summe beider Zählungen; Richtung der Abweichung unbelegt: ohne Filialen eher zu niedrig, Bundeszahl im Osten eher zu hoch). Der Generator setzt 1 je 3 700 (WD38)'),
 'buchladen':   dict(je_min=22100, je_ziel=22100, weg=[], q='Einzelhandel mit Büchern und Fachzeitschriften Brandenburg 1993: 115 Arbeitsstätten = 1 je rund 22 100 EW (LDS Brandenburg, HGZ-3/93, Tab. 3.1, WZ 52.47.2; Texterkennung, über die Summe 52.47 = 234 + 115 + 105 = 454 geprüft; Einwohner angesetzt)'),
 'optiker':     dict(je_min=None, je_ziel=None, weg=[], q='nur gezählt: Zahl der Augenoptiker 1996 nicht gefunden; die Sammelzeile WZ 52.48.4 (feinmech. und opt. Erzeugnisse, Computer u. ä., Brandenburg 1993: 173 = 1 je 14 700) ist keine Obergrenze, weil Optiker Handwerk sind und die Zählung Läden des Handwerks nicht sicher erfasst (zweiter Prüfer, Befund 14)'),
 'zahnarzt':    dict(je_min=1560, je_ziel=1560, weg=[(0.9, 1000)], q='Richtwert: 1 667 Zahnärzte in freier Praxis Brandenburg 2000 = 1 je rund 1 560 EW (LDS Brandenburg, Statistischer Bericht A IV 1 – j/00, Tab. 11; Texterkennung; Einwohner 2,60 Mio. angesetzt), für 1996 übernommen (WD39); Vergleich 1996: 1 854 berufstätige Zahnärzte einschließlich angestellter (ebd. Tab. 4) = 1 je 1 370; Weg wie Hausarzt (eigene Wahl WD23)'),
 'facharzt':    dict(je_min=1357, je_ziel=1357, weg=[], q='Richtwert: Brandenburg 2000: 3 320 Ärzte in freier Praxis, davon 1 092 Allgemeinmedizin und 310 praktische Ärzte – Rest 1 918 = 1 je rund 1 357 EW (LDS Brandenburg, A IV 1 – j/00; Texterkennung; Rest eigene Rechnung, enthält Ärzte ohne Gebiet), für 1996 übernommen (WD39); Vergleich Bund 31.12.1996: 66 973 = 1 je 1 225 (Dt. Ärzteblatt, Ärztestatistik 1996); ohne die angestellten Ärzte des Gesundheitszentrums'),
 'poliklinik':  dict(je_min=84000, je_ziel=45000, weg=[], q='Brandenburg 2001: 31 Gesundheitszentren (Nachfolger der Polikliniken, § 311 SGB V) mit 141 angestellten Ärzten = 1 je rund 84 000 EW (Dt. Ärzteblatt 43/2001, „Gesundheitszentren: Vom Auslaufmodell zur Alternative“; sinngemäß gelesen; Einwohner angesetzt); Ziel: neue Länder 1993 noch 343 Einrichtungen (Ärzte Zeitung 02.10.2015) = 1 je rund 45 000 (Einwohner 15,5 Mio. angesetzt) – die Zahl fiel bis 2001, 1996 lag sie dazwischen'),
 # Lauf 5, N6 (Bauzettel docs/plan/bauzettel-fachhandel2-ab.md, WD48, Fassung 9b): Drogerie nach der Landdichte (HGZ-3/93) als feste Zahl für die Stadt (n_min);
 # Elektro und Getränke zurückgenommen (Zahl wäre aus dem Kern zurückgerechnet) – sie stehen im Landvergleich
 'drogerie9':   dict(je_min=None, je_ziel=None, n_min=9, weg=[], q='Drogerie nach eigenem Schwerpunkt: Land Brandenburg 1993 1 je 9 039 (HGZ-3/93 „Arbeitsstätten“, Tab. 3.1, WZ 52.33.2: 281) → 9 (WD48; der Kern trüge rund 18 – nur Gegenprobe, keine Zahl); die Zeile „drogerie“ (HGZ-1/93, 1 je 13 000) bleibt als Untergrenze'),
 # AUSBAU-D Ende
}
# Lauf 2 (D6b): Grundausstattung eines Wohngebietszentrums in der Platte – je Plattenviertel mindestens eine Stelle jeder Art.
# Vorbild: Wohnkomplex der DDR für etwa 6 000 Menschen mit „Kaufhalle oder sogenannte Dienstleistungswürfel“ (MieterEcho 2018, „Vom Neubaugebiet zur Großwohnsiedlung“);
# die Liste der Arten im Würfel (Post, Sparkasse, Friseur, Apotheke, Bäcker, Fleischer, Gaststätte) ist eigene Wahl WD24 – die Komplexrichtlinie 1985 (GBl. I Nr. 35) wurde nicht gelesen.
# Lauf 3 (f): Eckläden (kleine Lebensmittelläden 80–200 m², Vorbild Konsum/HO) in den Altbau-Wohnvierteln: 1 je ECKLADEN_JE Bewohner dieser Viertel.
# Quelle der Größe: DDR-Durchschnitt 70 m² je Verkaufsstelle (IWH, Wirtschaft im Wandel 4/1998, S. 8, Fn. 5); 1989 rund 22 000 HO- und 30 000 Konsum-Verkaufseinrichtungen
# einschließlich etwa 13 500 Gaststätten (Stat. Bundesamt, Sonderreihe DDR, Heft 21, 1995, S. 7–8) = rund 1 je 425 EW in allen Branchen; 1991 wurden 5 500 HO-Läden
# geschlossen (IWH ebd., Fn. 6). Wie viele 1996 noch an den Ecken lagen, ist nicht belegt: 1 je 4 000 ist eigene Wahl WD27.
# AUSBAU-D Lauf 5 (N5, 30.11.2026, Bauzettel docs/plan/bauzettel-landvergleich-ab.md): Vergleich mit dem Land Brandenburg 1993 – nur Bericht, kein Befund.
# Quelle: LDS Brandenburg, HGZ-3/93 (Arbeitsstätten nach eigenem Schwerpunkt, Stichtag 30.04.1993; Texterkennung, Zeilen über Summen geprüft vom Rechercheur 30.11.):
# Tab. 3.1/3.5 Einzelhandel, Tab. 1.1 Tankstellen, Tab. 4.1 Gastgewerbe; Einwohner 2,54 Mio. angesetzt. Kein Soll: das Land zählt die Dörfer mit (Gasthof, Dorfladen,
# Getränkestützpunkt), die Stadt kauft für das Umland mit (Fachhandel) – die Abweichung je Zeile zeigt nur, wo die Stadt weit vom Land liegt (LD9, LD11).
EINZELHANDEL_D = ('supermarkt', 'discounter', 'kaufhalle', 'eckladen', 'spaeti', 'fischhalle', 'getraenke', 'getraenkemarkt', 'kiosk', 'apotheke', 'drogerie',
                  'klamotten', 'schuhe', 'elektro', 'buchladen', 'blumen', 'uhren', 'troedel', 'mixtape', 'sexshop', 'baumarkt')   # ohne Dienste, Gastgewerbe, Kfz und ohne Handwerksläden (Bäckerei, Fleischer, Optiker), die die HGZ nicht zählt (Prüfer N4/N5 Befund 7)
LAND_BB_1993 = [   # (Zeile, Arbeitsstätten im Land, Arten im Spiel)
 ('Einzelhandel gesamt (52; Spiel ohne Handwerk und Dienste)', 13400, EINZELHANDEL_D),   # 13 400 auch auf S. 12 (Eckdaten); ob 52.6/52.7 (ohne Laden, Reparatur) darin sind, nicht geprüft
 ('Lebensmittel mit Schwerpunkt (52.11)', 2015, ('supermarkt', 'discounter', 'kaufhalle', 'eckladen', 'spaeti')),
 ('Fleisch (52.22, ohne Handwerk – Spiel mit Handwerk)', 456, ('fleischer',)),
 ('Getränke (52.25)', 1255, ('getraenke', 'getraenkemarkt')),
 ('Apotheken (52.31)', 321, ('apotheke',)),
 ('Drogerie (52.33.2)', 281, ('drogerie',)),
 ('Bekleidung (52.42)', 1347, ('klamotten',)),
 ('Schuhe und Lederwaren (52.43)', 463, ('schuhe',)),
 ('Elektro, Rundfunk, TV (52.45)', 642, ('elektro',)),
 ('Bücher (52.47.2)', 115, ('buchladen',)),
 ('Tabak, Zeitschriften, Trinkhallen (52.26 + 52.47.3 + 55.40.4)', 79 + 105 + 45, ('kiosk',)),   # Kioske verkaufen dazu Getränke und Lebensmittel (Spätverkauf) – grobe Zuordnung
 ('Blumen, Pflanzen, Zoo (52.48.3)', 663, ('blumen',)),
 ('Uhren, Schmuck (52.48.5)', 236, ('uhren',)),
 ('Fahrräder (52.48.7, laut Rechercheur mit Sportartikeln; WZ-Gliederung nicht geprüft)', 301, ()),
 ('Spielwaren (52.48.6)', 200, ()),
 ('Antiquitäten, Gebrauchtwaren (52.5)', 54, ('troedel',)),
 ('Tankstellen (50.5; nur Arbeitsstätten des Handels – Agenturtankstellen der Mineralölfirmen vermutlich nicht alle; Zahl unplausibel niedrig)', 159, ('tankstelle',)),
 ('Restaurants mit Bedienung (55.30.1)', 1985, ('gaststaette_schale',)),
 ('Schankwirtschaften (55.40.1)', 945, ('kneipe', 'hafenkneipe')),
 ('Cafés (55.30.3)', 224, ('cafe',)),
 ('Imbisshallen (55.30.5)', 992, ('imbiss', 'currywurst')),
 ('Diskotheken, Tanzlokale (55.40.3)', 83, ('club',)),
 ('Hotels, Gasthöfe, Pensionen (55.1)', 348, ('hotel',)),
]
LAND_BB_EW = 2540000   # angesetzt; amtlich 2 548 174 am 30.04.1993 (A I 1 – m 04/93) – 0,3 % Unterschied, ohne Folge für die Zahlen
# Lauf 5 (N5b, 03:2x): Vergleich mit den vier kreisfreien Städten Brandenburgs 1993 – nur Bericht, kein Befund. HGZ-3/93 Tab. 3.4 (S. 52–53, Arbeitsstätten nach Kreisen
# und Gruppen 52.1–52.6; verglichen werden 52.1–52.5, die Läden in Verkaufsräumen) und Tab. 4.5 (S. 104, Gastgewerbe nach Kreisen); Summen je Stadt über die Gruppen geprüft (Rechercheur 30.11.); Einwohner am
# 30.04.1993: LDS Brandenburg, Statistischer Bericht A I 1 – m 04/93 (Brandenburg an der Havel 90 002, Cottbus 129 140, Frankfurt (Oder) 84 654, Potsdam 139 566; Summen geprüft).
NICHT_HANDEL_D = {'amt', 'autohaendler', 'bank', 'bootswerft', 'boxkeller', 'fahrschule', 'fitness', 'friseur', 'jugendtreff', 'lager', 'pfandhaus', 'post', 'reifen', 'reisebuero', 'schlosserei',
                  'schrottplatz', 'schuhreparatur', 'sonnenstudio', 'spedition', 'spielhalle', 'tankstelle', 'tattoo', 'videothek', 'waschsalon', 'werkstatt', 'wettbuero',
                  'baeckerei', 'fleischer', 'optiker'}   # Dienste, Kfz, Gewerbe (WZ 50, 63, 65, 71, 92, 93 …) und Handwerksläden, die die HGZ nicht zählt
STAEDTE_BB_EW = {'Brandenburg a. d. H.': 90002, 'Cottbus': 129140, 'Frankfurt (Oder)': 84654, 'Potsdam': 139566}
STAEDTE_BB_1993 = [   # (Gruppe, Arbeitsstätten je Stadt in der Reihenfolge von STAEDTE_BB_EW, Arten im Spiel) – Handwerksläden (Bäcker, Fleischer, Optiker) zählt die HGZ nicht
 ('52.1 Waren verschiedener Art (auch Kauf-/Warenhäuser – im Spiel keine)', (58, 57, 49, 79), ('supermarkt', 'discounter', 'kaufhalle', 'eckladen', 'spaeti')),
 ('52.2 Fach-Eh. Nahrungsmittel, Getränke, Tabak – mit Kiosken', (61, 59, 33, 75), ('getraenke', 'getraenkemarkt', 'fischhalle', 'kiosk')),
 ('52.2 dieselbe Gruppe ohne Kioske (Kiosk ist Tabak, Zeitschriften, Getränke zugleich)', (61, 59, 33, 75), ('getraenke', 'getraenkemarkt', 'fischhalle')),   # Prüfer N5b Befunde 1, 2
 ('52.3 Apotheken, med. Artikel, Drogerie', (27, 37, 21, 41), ('apotheke', 'drogerie')),
 ('52.4 sonstiger Facheinzelhandel', (177, 330, 178, 252), ('klamotten', 'schuhe', 'elektro', 'buchladen', 'blumen', 'uhren', 'mixtape', 'sexshop', 'baumarkt')),
 ('52.5 Antiquitäten, Gebrauchtwaren', (2, 3, 2, 4), ('troedel',)),
 ('52.1–52.5 Einzelhandel in Verkaufsräumen', (325, 486, 283, 451), None),
 ('55.1 Hotels, Gasthöfe, Pensionen', (4, 8, 7, 11), ('hotel',)),
 ('55.3 Restaurants, Cafés, Eisdielen, Imbiss', (90, 119, 48, 122), ('cafe', 'imbiss', 'currywurst', 'gaststaette_schale')),
 ('55.4 Schankwirtschaften, Bars, Diskotheken', (31, 43, 18, 30), ('kneipe', 'hafenkneipe', 'club')),
]
ECKLADEN_JE = 4000
ECKLADEN_VIERTEL = ('Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Hafenvorstadt mit der Meile')
WGZ_PLATTE = ('lebensmittel', 'bank', 'post', 'apotheke', 'baeckerei', 'fleischer', 'kneipe', 'friseur')
HALTEPLATZ_M = 40          # src/k3/taxi.js R.rand_m (Spielregel, kein Vorbild): Telefonzelle braucht einen Bordsteinplatz bis 40 m
HALTEPLATZ_ENDE_M = 10     # taxi.js R.ende_m: Plätze näher als 10 m am Anfang/Ende der Spur zählen nicht
LEBENSMITTEL = ('supermarkt', 'discounter', 'kaufhalle', 'verbrauchermarkt')
WOHNVIERTEL = ('Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Bahnhofsviertel', 'Hafenvorstadt mit der Meile', 'Platte West', 'Platte Ost')


def lade():
    D = {}
    D['W'] = json.load(open(A + 'wirtschaft.json'))
    D['L'] = json.load(open(A + 'stadt-haeuser/laeden.json'))['laeden']
    D['G'] = json.load(open(A + 'gehwege.json'))
    D['N2'] = json.load(open(A + 'npc2-daten.json'))
    D['GO'] = json.load(open(A + 'geld-orte.json'))
    D['PD'] = json.load(open(A + 'polizei-daten.json'))
    D['OE'] = json.load(open(A + 'oepnv-daten.json'))
    D['TR'] = json.load(open(A + 'tram-daten.json'))
    D['SN'] = json.load(open(A + 'spurnetz.json'))
    D['LG'] = json.load(open(A + 'lage.json'))
    D['H'] = json.load(open(A + 'stadt-haeuser/haeuser.json'))['koerper']
    D['AE'] = json.load(open(A + 'aerzte-d.json')) if os.path.exists(A + 'aerzte-d.json') else {'praxen': []}   # Arztpraxen (Paket D6, Daten zur Probe)
    return D


class Netz:
    """Gehwegnetz als ungerichteter Graph (Kantenlänge = gehwege.json Spalte 4); Wege mit Dijkstra von allen Stellen einer Art zugleich."""
    def __init__(self, G):
        self.P = G['punkte']; self.T = G['tueren']; self.nb = collections.defaultdict(list)
        for a, b, art, l, *_ in G["kanten"]:
            l = float(l) if l else math.dist(self.P[a], self.P[b])
            self.nb[a].append((b, l)); self.nb[b].append((a, l))
        self.zelle = collections.defaultdict(list)
        for i, (x, y) in enumerate(self.P): self.zelle[(int(x // 30), int(y // 30))].append(i)
    def naechster(self, x, y):
        gx, gy = int(x // 30), int(y // 30)
        for r in range(0, 40):
            k = [i for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r for i in self.zelle.get((gx + dx, gy + dy), ())]
            if k: return min(k, key=lambda i: (math.dist(self.P[i], (x, y)), i))
        return None
    def wege(self, quellen):
        """kürzester Fußweg von der nächsten Quelle zu jedem Punkt; Quellen: Liste (Punkt, Startlänge)."""
        d = {}; h = []
        for q, s in quellen:
            if q is None: continue
            if s < d.get(q, 1e18): d[q] = s; heapq.heappush(h, (s, q))
        while h:
            s, u = heapq.heappop(h)
            if s > d[u]: continue
            for v, l in self.nb[u]:
                t = s + l
                if t < d.get(v, 1e18): d[v] = t; heapq.heappush(h, (t, v))
        return d


def stellen(D, Nz):
    """je Art die Stellen als (Kennung, Viertel, Punkt im Netz, Startlänge, x, y)."""
    T = Nz.T; LH = D['N2'].get('laden_haus', {}); S = collections.defaultdict(list)
    def laden_punkt(l):
        h = LH.get(l['id'])
        if h and h in T: return T[h], 0.0
        q = Nz.naechster(l['x'], l['y']); return q, math.dist(Nz.P[q], (l['x'], l['y']))
    for l in D['W']['laeden']:                          # wirtschaft.json: offene Läden (ohne leere)
        art = 'lebensmittel' if l['art'] in LEBENSMITTEL else l['art']
        if art in ('getraenkemarkt',): art = 'getraenke'                    # Lauf 5 (N6): eine Gruppe wie im Kern
        if art in ('bank', 'post', 'lebensmittel', 'apotheke', 'arzt', 'grundschule', 'kirche', 'reisebuero', 'klamotten', 'schuhe', 'eckladen', 'fleischer', 'buchladen', 'optiker', 'elektro', 'getraenke', 'drogerie'):   # Lauf 3: klamotten, schuhe, eckladen; Lauf 5: fleischer, buchladen, optiker, elektro, getraenke, drogerie
            q, s = laden_punkt(l); S[art].append((l['id'], l['v'], q, s, l['x'], l['y']))
    for p_ in D['AE']['praxen']:
        S[p_.get('art', 'arzt')].append((p_['id'], p_['viertel'], T.get(p_['haus']) if p_['haus'] in T else Nz.naechster(p_['x'], p_['y']), 0.0, p_['x'], p_['y']))   # AUSBAU-D Lauf 5: Zahn-, Fachärzte, Poliklinik je eigene Art
    for a in D['GO']['automaten']:
        q = Nz.naechster(a['x'], a['y']); S['automat'].append((a['id'], a['viertel'], q, math.dist(Nz.P[q], (a['x'], a['y'])), a['x'], a['y']))
    for w in D['PD']['wachen']:
        S['wache'].append((w['id'], None, w['tuer'], 0.0, w['x'], w['y']))
    for t in D['PD']['telefone']:
        S['telefon'].append(('T%d' % t[0], None, t[0], 0.0, t[1], t[2]))
    for li in D['OE']['linien'] + D['TR']['linien']:
        for h in li['halte']:
            x, y = h.get('sx', h['x']), h.get('sy', h['y']); q = Nz.naechster(x, y)
            S['haltestelle'].append((h['id'], None, q, math.dist(Nz.P[q], (x, y)), x, y))
    for s in D['LG']['sonderflaechen']:                 # Sonderflächen der Lage: Kirche, Krankenhaus … (Schulen hat die Karte keine)
        x0, y0, x1, y1 = s['ring']; c = ((x0 + x1) / 2, (y0 + y1) / 2); q = Nz.naechster(*c)
        art = 'kirche' if 'Kirche' in s['n'] or 'Hospital' in s['n'] else ('grundschule' if 'Schule' in s['n'] else 'sonder:' + s['n'])
        S[art].append((s['n'], s['viertel'], q, math.dist(Nz.P[q], c) * 0.5, c[0], c[1]))
    return S


def gewichtet(werte):
    """werte: Liste (Weg, Gewicht) → Median, 90 %, Größtes."""
    w = sorted(werte); ges = sum(g for _, g in w)
    if not w or ges <= 0: return None, None, None
    def q(p):
        s = 0
        for x, g in w:
            s += g
            if s >= p * ges: return x
        return w[-1][0]
    return q(0.5), q(0.9), w[-1][0]


def halteplaetze(D):
    """Bordsteinplätze wie taxi.js: s ≥ 10 m und s ≤ kürzeste Spur der Richtung − 10 m."""
    R = {r['id']: r for r in D['SN']['richtungen']}
    def kurz(r): return min(sp['l'] for sp in R[r]['spuren']) if r in R and R[r]['spuren'] else 0
    return [p for p in D['SN']['parken'] if p['s'] >= HALTEPLATZ_ENDE_M and p['s'] <= kurz(p['richtung']) - HALTEPLATZ_ENDE_M]


def messe(D):
    Nz = Netz(D['G']); S = stellen(D, Nz); W = D['W']
    bew = sum(h['bw'] for h in W['haeuser']); bv = collections.Counter()
    for h in W['haeuser']: bv[h['v']] += h['bw']
    haus_punkt = {}
    for h in W['haeuser']:
        haus_punkt[h['id']] = Nz.T[h['id']] if h['id'] in Nz.T else Nz.naechster(h['x'], h['y'])
    E = dict(bewohner=bew, bewohner_viertel=dict(bv), arten={}, befunde=[])
    for art, soll in SOLL.items():
        st = S.get('drogerie' if art == 'drogerie9' else art, []); n = len(st)   # Lauf 5 (N6): drogerie9 misst die Drogerien gegen die zweite Zahl
        r = dict(anzahl=n, quelle=soll['q'])
        if soll['je_min']:
            r['soll_min'] = max(1, round(bew / soll['je_min'])); r['soll_ziel'] = max(1, round(bew / soll['je_ziel']))
            if n < r['soll_min']: E['befunde'].append('%s: %d Stellen, Soll mindestens %d (Ziel %d)' % (art, n, r['soll_min'], r['soll_ziel']))
        if soll.get('n_min'):                                              # Lauf 5 (N6): feste Zahl für die Stadt (WD48)
            r['soll_min'] = r['soll_ziel'] = soll['n_min']
            if n < soll['n_min']: E['befunde'].append('%s: %d Stellen, Soll mindestens %d (WD48)' % (art, n, soll['n_min']))
        je_v = collections.Counter(v for _, v, *_ in st if v)
        if any(v for _, v, *_ in st): r['je_viertel'] = {v: je_v.get(v, 0) for v in WOHNVIERTEL if bv.get(v)}
        if n and (soll['weg'] or soll.get('median')):
            d = Nz.wege([(q, s) for _, _, q, s, *_ in st])
            werte = []; je_vw = collections.defaultdict(list); ohne = 0
            for h in W['haeuser']:
                x = d.get(haus_punkt[h['id']])
                if x is None: ohne += h['bw']; x = 1e9
                werte.append((x, h['bw'])); je_vw[h['v']].append((x, h['bw']))
            med, p90, mx = gewichtet(werte)
            r.update(weg_median=round(med), weg_90=round(p90), weg_max=round(mx) if mx < 1e8 else 'kein Weg', ohne_weg=ohne,
                     weg_viertel={v: [round(x) if x < 1e8 else None for x in gewichtet(je_vw[v])] for v in WOHNVIERTEL if v in je_vw})
            for anteil, m in soll['weg']:
                ueber = sum(g for x, g in werte if x > m); r['ueber_%d' % m] = ueber
                if ueber > (1 - anteil) * bew + 0.5:
                    E['befunde'].append('%s: %d Bewohner (%.1f %%) haben mehr als %d m Fußweg, Soll höchstens %.0f %%' % (art, ueber, 100 * ueber / bew, m, 100 * (1 - anteil)))
            if soll.get('median') and med > soll['median']:
                E['befunde'].append('%s: halber Weg %d m, Soll höchstens %d m' % (art, med, soll['median']))
        elif not n:
            r['weg_median'] = 'keine Stelle'
        E['arten'][art] = r
    # AUSBAU-D Lauf 5 (Fassung 8b, Prüfer N1/N2 Befund 6): Fachärzte – Dichte fällt vom Zentrum (SB10): in der Altstadt mehr Fachärzte je Bewohner als in jedem anderen Viertel
    fa = collections.Counter(v for _, v, *_ in S.get('facharzt', []) if v)
    if fa:
        dv = {v: fa.get(v, 0) / bv[v] for v in WOHNVIERTEL if bv.get(v)}; E['facharzt_je_1000'] = {v: round(1000 * x, 2) for v, x in dv.items()}
        hoeher = [v for v in dv if v != 'Altstadt' and dv[v] >= dv.get('Altstadt', 0)]
        if hoeher: E['befunde'].append('facharzt: Altstadt nicht am dichtesten (SB10) – %s gleich oder dichter' % ', '.join(hoeher))
        # Fassung 8c (zweiter Prüfer Runde 2, Befund 13): auch in Ringen um den Markt – der innerste Ring (bis 500 m) ist der dichteste (nicht nur je Viertel)
        mk = next(o for o in D['LG']['orte'] if o.get('n') == 'Markt mit Rathaus')['p']; rb = collections.Counter(); rf = collections.Counter()
        for h in W['haeuser']: rb[int(math.dist((h['x'], h['y']), mk) // 500)] += h['bw']
        for s_ in S.get('facharzt', []): rf[int(math.dist((s_[4], s_[5]), mk) // 500)] += 1
        E['facharzt_ringe_je_1000'] = {'%d–%d m' % (500 * r, 500 * r + 500): round(1000 * rf[r] / rb[r], 2) for r in sorted(rb) if rb[r]}
        dichter = [r for r in rb if r > 0 and rb[r] >= 1000 and rf[r] / rb[r] >= rf[0] / max(rb[0], 1)]
        if dichter: E['befunde'].append('facharzt: Ring bis 500 m um den Markt nicht am dichtesten (SB10) – Ring %s gleich oder dichter' % ', '.join('%d–%d m' % (500 * r, 500 * r + 500) for r in sorted(dichter)))
    # AUSBAU-D Lauf 5 (Fassung 8d, zweiter Prüfer Runde 3, LD19): Paare aus dem Rechenweg – Anteil der Praxen je Art (ohne Platte) mit einer anderen Praxis unter 20 m;
    # Zufall nach Bewohnern ergibt im Mittel rund 5 % (Prüfer, 200 Läufe: 2,6 von 55), Grenze 10 % eigene Wahl
    # N3 (Prüfer N3 Befund 3): alle drei Arten, und Nachbarn jeder Art (auch gleicher), außer im selben Punkt des Ärztehauses der Platte
    PR = {a: [s_ for s_ in S.get(a, []) if s_[1] and not s_[1].startswith('Platte')] for a in ('arzt', 'zahnarzt', 'facharzt')}
    ALLE_ = [t for a in ('arzt', 'zahnarzt', 'facharzt') for t in S.get(a, [])]   # Nachbarn auch in der Platte (Prüfer N3 Nachblick Befund 10); gezählt werden Praxen außerhalb
    E['praxen_paare_20m'] = {}
    for a in ('arzt', 'zahnarzt', 'facharzt'):
        if not PR[a]: continue
        n_ = sum(1 for s_ in PR[a] if any(t[0] != s_[0] and math.dist((s_[4], s_[5]), (t[4], t[5])) < 20 for t in ALLE_))   # gleicher Punkt nur im Ärztehaus der Platte, das hier nicht gezählt wird
        E['praxen_paare_20m'][a] = '%d von %d' % (n_, len(PR[a]))
        if n_ > 0.1 * len(PR[a]): E['befunde'].append('%s: %d von %d Praxen mit einer anderen Praxis unter 20 m (Paare aus dem Rechenweg, Grenze 10 %%)' % (a, n_, len(PR[a])))
    # AUSBAU-D Lauf 5 (N3, zweiter Prüfer N1/N2 Befund 2): Ketten an den Grenzstraßen – Anteil der Praxen je Art (ohne Platte) bis 30 m vom Rand ihres Viertels gegen den Anteil
    # der Bewohner dort; Befund, wenn mehr als doppelt so hoch (Grenze eigene Wahl; Zufall nach Bewohnern liegt beim Anteil der Bewohner)
    from shapely.geometry import Polygon as _PolyV, Point as _PtV
    VP = {v['n']: _PolyV(v['p']) for v in D['LG']['viertel'] if v.get('p') and len(v['p']) > 2}
    rnd_ = lambda x, y, v: VP[v].exterior.distance(_PtV(x, y)) if v in VP else 1e9
    hb_ = [(h['bw'], rnd_(h['x'], h['y'], h['v'])) for h in W['haeuser'] if h['v'] in VP and not h['v'].startswith('Platte')]
    anteil_bew = sum(b for b, d in hb_ if d <= 30) / max(1, sum(b for b, _ in hb_)); E['praxen_rand_30m'] = {'bewohner': round(100 * anteil_bew, 1)}
    for a in ('arzt', 'zahnarzt', 'facharzt'):
        q_ = [s_ for s_ in S.get(a, []) if s_[1] in VP and not s_[1].startswith('Platte')]
        if not q_: continue
        n_ = sum(1 for s_ in q_ if rnd_(s_[4], s_[5], s_[1]) <= 30); E['praxen_rand_30m'][a] = '%d von %d' % (n_, len(q_))
        if n_ / len(q_) > 2 * anteil_bew: E['befunde'].append('%s: %d von %d Praxen bis 30 m vom Rand ihres Viertels (%.0f %%; Bewohner dort %.1f %%) – Kette an Grenzstraßen' % (a, n_, len(q_), 100 * n_ / len(q_), 100 * anteil_bew))
    # Telefonzellen ohne Halteplatz bis 40 m
    HP = halteplaetze(D); zelle = collections.defaultdict(list)
    for p in HP: zelle[(int(p['x'] // 40), int(p['y'] // 40))].append(p)
    def platz(x, y):
        gx, gy = int(x // 40), int(y // 40)
        return any(math.hypot(p['x'] - x, p['y'] - y) <= HALTEPLATZ_M for dx in (-1, 0, 1) for dy in (-1, 0, 1) for p in zelle.get((gx + dx, gy + dy), ()))
    from shapely.geometry import Polygon as _Poly, Point as _Pt
    PLATTE_ = [_Poly(v['p']) for v in D['LG']['viertel'] if v['n'].startswith('Platte')]
    in_platte = lambda x, y: any(q.contains(_Pt(x, y)) for q in PLATTE_)
    ohne_alle = [s[0] for s in S['telefon'] if not platz(s[4], s[5])]
    ohne_platz = [s[0] for s in S['telefon'] if not platz(s[4], s[5]) and not in_platte(s[4], s[5])]   # Wahl WD20: in der Platte auch Zellen in den Höfen (ohne Taxi-Platz) – gezählt, kein Befund
    E['telefon_platte_hof'] = len(ohne_alle) - len(ohne_platz)
    E['telefon_ohne_halteplatz'] = len(ohne_platz); E['telefon_ohne_halteplatz_liste'] = ohne_platz
    if ohne_platz: E['befunde'].append('telefon: %d von %d Zellen ohne Halteplatz bis %d m (dort hält kein gerufenes Taxi)' % (len(ohne_platz), len(S['telefon']), HALTEPLATZ_M))
    # Läden je 1 000 Bewohner je Viertel (offene Läden aus wirtschaft.json)
    lv = collections.Counter(l['v'] for l in W['laeden'])
    E['laeden_je_1000'] = {v: round(1000 * lv[v] / bv[v], 1) for v in WOHNVIERTEL if bv.get(v)}
    E['laeden_gesamt'] = len(W['laeden'])
    # Lauf 3 (f): Eckläden je Altbau-Wohnviertel
    ek = collections.Counter(v for _, v, *_ in S.get('eckladen', []))
    E['eckladen'] = {v: dict(anzahl=ek.get(v, 0), soll=round(bv.get(v, 0) / ECKLADEN_JE)) for v in ECKLADEN_VIERTEL}
    for v, r in E['eckladen'].items():
        if r['anzahl'] < r['soll']: E['befunde'].append('eckladen %s: %d Stellen, Soll mindestens %d (1 je %d Bewohner)' % (v, r['anzahl'], r['soll'], ECKLADEN_JE))
    aus_ = [s_[0] for s_ in S.get('eckladen', []) if s_[1] not in ECKLADEN_VIERTEL]
    if aus_: E['befunde'].append('eckladen außerhalb der Altbau-Wohnviertel: %s' % ', '.join(aus_))
    # Lauf 2 (D6b): Wohngebietszentrum der Platte – fehlende Arten je Plattenviertel
    av = collections.defaultdict(collections.Counter)
    for l in W['laeden']: av[l['v']]['lebensmittel' if l['art'] in LEBENSMITTEL else l['art']] += 1
    E['wohngebiet_platte'] = {v: {a: av[v][a] for a in WGZ_PLATTE} for v in WOHNVIERTEL if v.startswith('Platte')}
    for v, r in E['wohngebiet_platte'].items():
        fehlt = [a for a, n in r.items() if not n]
        if fehlt: E['befunde'].append('Wohngebietszentrum %s: es fehlt %s' % (v, ', '.join(fehlt)))
    # Wohlhabende: Häuser, Bewohner und Bausatz (aus haeuser.json, Vorderhaus)
    bs = {}
    for k in D['H']:
        if k.get('bausatz') and k['teil'] in ('vorder', 'riegel', 'hochhaus'): bs.setdefault(k['haus'], k['bausatz'])
    wh = [h for h in W['haeuser'] if h['s'] == 'wohlhabend']
    E['wohlhabend'] = dict(haeuser=len(wh), bewohner=sum(h['bw'] for h in wh), je_viertel=dict(collections.Counter(h['v'] for h in wh)),
                           je_bausatz=dict(collections.Counter(bs.get(h['id'], '?') for h in wh)), bewohner_je_haus_median=sorted(h['bw'] for h in wh)[len(wh) // 2] if wh else None)
    # AUSBAU-D Lauf 5 (N5): Vergleich mit dem Land Brandenburg 1993 (nur Bericht)
    ca = collections.Counter(l['art'] for l in W['laeden'])
    einz_ = sorted({a for z_, _, ar in STAEDTE_BB_1993 if ar and z_.startswith('52.') for a in ar})   # Arten der Gruppen 52.1–52.5 (für die Summenzeile; Menge, Kiosk nur einmal)
    ohne_ = sorted(set(ca) - {a for _, _, ar in STAEDTE_BB_1993 if ar for a in ar} - NICHT_HANDEL_D)            # Prüfer N5b Befund 9: jede Art zugeordnet oder ausdrücklich ausgenommen
    if ohne_: E['befunde'].append('Städtevergleich: Arten ohne Zuordnung und ohne Ausnahme: %s' % ', '.join(ohne_))
    E['staedte_bb_1993'] = [dict(gruppe=z, je_stadt={s_: round(bew * n / ew) for (s_, ew), n in zip(STAEDTE_BB_EW.items(), ns)}, stadt=sum(ca[a] for a in (arten if arten else einz_))) for z, ns, arten in STAEDTE_BB_1993]   # Lauf 5 (N5b)
    E['land_bb_1993'] = [dict(zeile=z, land_je=round(LAND_BB_EW / n), erwartet=round(bew * n / LAND_BB_EW, 1), stadt=sum(ca[a] for a in arten)) for z, n, arten in LAND_BB_1993]
    E['stellen'] = {a: [[s[0], s[1], round(s[4], 1), round(s[5], 1)] for s in v] for a, v in S.items() if a in SOLL}
    # AUSBAU-D Lauf 6 (N10, Bauzettel docs/plan/bauzettel-maerkte-flaeche-ab.md; Rundgang-Prüfer Lauf 6, Befund 2): neue Lebensmittelmärkte nur in Häusern mit Erdgeschoss ab
    # MARKT_EG_M2 m² brutto (Vorderhaus des Grundstücks, gemessen an den heutigen Körpern, nicht am Generator) – WD15/WD51
    from shapely.geometry import Polygon as _PE, Point as _QE
    vg = collections.defaultdict(float); lg = {}
    for k in D['H']:
        if k.get('teil') == 'vorder' and k.get('grund') is not None: vg[k['grund']] += _PE(k['p']).area
        for lid in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])): lg.setdefault(lid, k['grund'])
    im_vorder = {lid for k in D['H'] if k.get('teil') == 'vorder' for lid in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))}   # Lauf 6 (zweiter Prüfer N10, Befund 9)
    for l in D['L']:
        if l.get('ausbau') == 'D' and l['art'] in ('supermarkt', 'discounter') and l.get('lage') == 'haus' and l['id'] not in im_vorder: lg[l['id']] = None   # nicht im Vorderhaus → 0 m², Befund
    klein = [(l['id'], round(vg.get(lg.get(l['id']), 0.0))) for l in D['L'] if l.get('ausbau') == 'D' and l['art'] in ('supermarkt', 'discounter') and l.get('lage') == 'haus' and vg.get(lg.get(l['id']), 0.0) < MARKT_EG_M2]
    E['markt_eg_klein'] = klein
    E['markt_eg'] = {l['id']: round(vg.get(lg.get(l['id']), 0.0)) for l in D['L'] if l.get('ausbau') == 'D' and l['art'] in ('supermarkt', 'discounter') and l.get('lage') == 'haus'}
    if klein: E['befunde'].append('markt: %d neue Lebensmittelmärkte in Häusern mit Erdgeschoss unter %d m² (%s)' % (len(klein), MARKT_EG_M2, ', '.join('%s %d m²' % k for k in klein)))
    # Lauf 6 (Rundgang-Prüfer Befund 1): neue Läden der Hauptlage bis 40 m vom Rand ihres Viertels gegen den Anteil der Bewohner dort – Messung (Ausgangswert), Befund siehe WD52
    rand = {}
    VP = {v['n']: _PE(v['p']) for v in D['LG']['viertel']}
    for v in WOHNVIERTEL:
        if v not in VP or v.startswith('Platte'): continue
        ex = VP[v].exterior; ls_ = [l for l in D['L'] if l.get('ausbau') == 'D' and l['viertel'] == v and l['art'] not in ('eckladen',) and l.get('lage') == 'haus']
        hb = [h for h in W['haeuser'] if h['v'] == v]; bw_ = sum(h['bw'] for h in hb) or 1
        rand[v] = dict(laeden=len(ls_), am_rand=sum(1 for l in ls_ if ex.distance(_QE(l['x'], l['y'])) <= 40), bewohner_rand_anteil=round(sum(h['bw'] for h in hb if ex.distance(_QE(h['x'], h['y'])) <= 40) / bw_, 3))
    E['laeden_rand'] = rand
    # Lauf 6 (zweiter Prüfer N10, Befund 1): keine Wache im Haus eines Ladens (Haus nach Kennung, auch Plattenhäuser)
    mit_l = {k['haus'] for k in D['H'] if k.get('laeden') or k.get('laden')}
    wl = [w['id'] + ' ' + w['haus'] for w in D['PD']['wachen'] if w.get('haus') in mit_l]
    if wl: E['befunde'].append('wache: im Haus eines Ladens (%s)' % ', '.join(wl))
    # Lauf 6 (N11, Rundgang-Prüfer Befund 4): zwei Filialen der Sparkasse nie näher als SPARKASSE_ABST_M (mindestens eine davon neu)
    sk = [l for l in D['L'] if l['art'] == 'bank' and l.get('name') == 'Schweinspart' and not l.get('leer')]
    eng = [(a_['id'], b_['id'], round(math.dist((a_['x'], a_['y']), (b_['x'], b_['y'])))) for i_, a_ in enumerate(sk) for b_ in sk[i_ + 1:]
           if (a_.get('ausbau') == 'D' or b_.get('ausbau') == 'D') and math.dist((a_['x'], a_['y']), (b_['x'], b_['y'])) < SPARKASSE_ABST_M]
    E['sparkasse_eng'] = eng
    if eng: E['befunde'].append('bank: Sparkassen-Filialen unter %d m (%s)' % (SPARKASSE_ABST_M, ', '.join('%s–%s %d m' % e for e in eng)))
    # Lauf 6 (N11b, zweiter Prüfer N11 Befund 11): neue Banken der Vorstädte Sparkasse : Genossenschaftsbank mindestens 3 : 2 (WD7 nennt 2 : 1; Rückfall auf die Genossenschaftsbank darf die Mischung nicht kippen)
    nb = [l for l in D['L'] if l['art'] == 'bank' and l.get('ausbau') == 'D' and l.get('gruppe') in ('sparkasse', 'genossenschaft') and l['viertel'] != 'Altstadt']
    n_sk = sum(1 for l in nb if l.get('gruppe') == 'sparkasse'); n_gb = len(nb) - n_sk; E['bank_mischung_vorstadt'] = [n_sk, n_gb]
    if nb and n_sk < 1.5 * n_gb: E['befunde'].append('bank: Sparkasse : Genossenschaft in den Vorstädten %d : %d (Soll mindestens 3 : 2, WD7)' % (n_sk, n_gb))
    return E


def kurz(v): return {'Platte West': 'PlatteW', 'Platte Ost': 'PlatteO'}.get(v, v.split(' ')[0])


def bericht(E):
    z = ['PRÜFUNG VERSORGUNG (tools/karte3/pruef_versorgung.py) – Bewohner %d' % E['bewohner'],
         'Bewohner je Viertel: ' + ', '.join('%s %d' % (v, n) for v, n in sorted(E['bewohner_viertel'].items(), key=lambda t: -t[1])), '']
    z.append('%-13s %6s %9s %9s %8s %8s %9s  %s' % ('Art', 'Zahl', 'Soll min', 'Soll Ziel', 'Weg 50%', 'Weg 90%', 'Weg max', 'je Viertel'))
    for a, r in E['arten'].items():
        jv = ', '.join('%s %d' % (kurz(v), n) for v, n in (r.get('je_viertel') or {}).items())
        z.append('%-13s %6d %9s %9s %8s %8s %9s  %s' % (a, r['anzahl'], r.get('soll_min', '–'), r.get('soll_ziel', '–'), r.get('weg_median', '–'), r.get('weg_90', '–'), r.get('weg_max', '–'), jv))
    z.append('')
    z.append('Weg je Viertel (Median / 90 % / max, Meter Fußweg):')
    for a, r in E['arten'].items():
        if r.get('weg_viertel'): z.append('  %-12s ' % a + ' · '.join('%s %s/%s/%s' % (kurz(v), *x) for v, x in r['weg_viertel'].items()))
    z.append('')
    z.append('Läden je 1 000 Bewohner (offene Läden, %d): ' % E['laeden_gesamt'] + ', '.join('%s %.1f' % (v, x) for v, x in E['laeden_je_1000'].items()))
    z.append('Eckläden (Zahl/Soll): ' + ' · '.join('%s %d/%d' % (kurz(v), r['anzahl'], r['soll']) for v, r in E['eckladen'].items()))   # Lauf 3
    z.append('Wohngebietszentrum Platte (je Art Zahl): ' + ' · '.join('%s %s' % (kurz(v), ', '.join('%s %d' % (a, n) for a, n in r.items())) for v, r in E['wohngebiet_platte'].items()))
    z.append('Telefonzellen ohne Halteplatz bis %d m: %d (dazu %d in Plattenhöfen, Wahl WD20)' % (HALTEPLATZ_M, E['telefon_ohne_halteplatz'], E['telefon_platte_hof']))
    if 'markt_eg' in E: z.append('Neue Lebensmittelmärkte, Erdgeschoss des Vorderhauses (Soll ab %d m², WD51): %s' % (MARKT_EG_M2, ', '.join('%s %d' % kv for kv in sorted(E['markt_eg'].items()))))   # AUSBAU-D Lauf 6 (N10)
    if 'laeden_rand' in E: z.append('Neue Läden im Haus bis 40 m vom Viertelrand (Läden am Rand / alle, Bewohner dort): ' + ' · '.join('%s %d/%d (%.0f %%)' % (kurz(v), r['am_rand'], r['laeden'], 100 * r['bewohner_rand_anteil']) for v, r in E['laeden_rand'].items()))   # AUSBAU-D Lauf 6
    if E.get('praxen_rand_30m'): z.append('Praxen bis 30 m vom Viertelrand (ohne Platte; Bewohner dort %s %%): %s · mit anderer Praxis unter 20 m: %s · Fachärzte je 1 000 in Ringen um den Markt: %s' % (E['praxen_rand_30m']['bewohner'], ', '.join('%s %s' % (a, n) for a, n in E['praxen_rand_30m'].items() if a != 'bewohner'), ', '.join('%s %s' % x for x in E.get('praxen_paare_20m', {}).items()), E.get('facharzt_ringe_je_1000')))   # AUSBAU-D Lauf 5
    # AUSBAU-D Lauf 4 (zweiter Prüfer Fassung 7, Befund 6): Stellen des Generators ohne Platz – offen für den Karten-Chat (kein Befund dieser Prüfung, eigene Liste)
    try: ng_ = json.load(open(A + 'stadt-haeuser/laeden.json')).get('nicht_gesetzt_d') or []
    except OSError: ng_ = []
    z.append('Stellen ohne Platz: %d – %s' % (len(ng_), ', '.join('%s %s (%s)' % (g['art'], g['viertel'], 'keine freie Ecke an einer Wohnstraße 150 m von Lebensmitteln' if g['art'] == 'eckladen' else ('Karten-Chat: größere Häuser an der Hauptlage – ' + g['grund'] if 'Erdgeschoss' in (g.get('grund') or '') else 'Karten-Chat: kein Grundstück an der Hauptlage')) for g in ng_) or '–'))
    w = E['wohlhabend']; z.append('Wohlhabende: %d Häuser, %d Bewohner, je Viertel %s, je Bausatz %s, Bewohner je Haus (Median) %s' % (w['haeuser'], w['bewohner'], w['je_viertel'], w['je_bausatz'], w['bewohner_je_haus_median']))
    if E.get('staedte_bb_1993'):                                                   # AUSBAU-D Lauf 5 (N5b)
        z.append(''); z.append('Vergleich mit den kreisfreien Städten Brandenburgs 1993 (HGZ-3/93 Tab. 3.4/4.5, auf %d Bewohner umgerechnet; kein Soll):' % E['bewohner'])
        z.append('  %-52s %s  · Spiel' % ('Gruppe', '  '.join('%10s' % s_[:10] for s_ in STAEDTE_BB_EW)))
        for r in E['staedte_bb_1993']:
            lo = min(r['je_stadt'].values()); hi = max(r['je_stadt'].values()); z.append('  %-52s %s  · %4d%s' % (r['gruppe'], '  '.join('%10d' % n for n in r['je_stadt'].values()), r['stadt'], '  (unter allen vier)' if r['stadt'] < lo else ('  (über allen vier)' if r['stadt'] > hi else '')))
    if E.get('land_bb_1993'):                                                      # AUSBAU-D Lauf 5 (N5)
        z.append(''); z.append('Vergleich mit dem Land Brandenburg 1993 (HGZ-3/93, Arbeitsstätten nach eigenem Schwerpunkt; kein Soll – Land mit Dörfern, Stadt mit Umland):')
        for r in E['land_bb_1993']: z.append('  %-38s Land 1 je %6d  → %6.1f erwartet  · Stadt %4d  (%s)' % (r['zeile'], r['land_je'], r['erwartet'], r['stadt'], '%.0f %%' % (100 * r['stadt'] / r['erwartet']) if r['erwartet'] else '–'))
    z.append('')
    z.append('Quellen der Sollwerte:')
    for a, r in E['arten'].items(): z.append('  %s: %s' % (a, r['quelle']))
    z.append('')
    z.append('BEFUNDE: %d' % len(E['befunde']))
    z += ['  - ' + b for b in E['befunde']]
    return '\n'.join(z)


def selbsttest(D):
    """Gegenproben an Kopien der Daten: jede muss einen Befund mehr (oder einen anderen Wert) erzeugen als der unveränderte Stand."""
    import copy
    E0 = messe(D); b0 = set(E0['befunde']); rot = []
    def prob(name, f, erwartet):
        D2 = copy.deepcopy(D); f(D2); E = messe(D2); neu = [b for b in E['befunde'] if b not in b0]
        ok = any(erwartet in b for b in neu); rot.append((name, ok, neu[:2])); return ok
    # 1. alle Banken weg → Befund Bank (Anzahl)
    prob('Banken entfernt', lambda d: d['W'].__setitem__('laeden', [l for l in d['W']['laeden'] if l['art'] != 'bank']), 'bank: 0 Stellen')
    # 2. alle Telefonzellen auf eine Stelle ohne Bordstein (Hofweg) → mehr ohne Halteplatz
    def tel(d):                                         # alle Zellen an einen Gehweg-Punkt außerhalb der Platte, der am weitesten von jedem Bordsteinplatz liegt
        import numpy as np
        from shapely.geometry import Polygon as _Poly, Point as _Pt
        PL = [_Poly(v['p']) for v in d['LG']['viertel'] if v['n'].startswith('Platte')]
        HP = np.array([(p['x'], p['y']) for p in halteplaetze(d)]); PP = np.array(d['G']['punkte'])
        dist = np.array([np.sqrt(((HP - q) ** 2).sum(1)).min() for q in PP[::7]])
        far = int(max((j * 7 for j in np.argsort(-dist)[:50] if not any(q.contains(_Pt(*PP[j * 7])) for q in PL)), key=lambda i: 0))
        d['PD']['telefone'] = [[far, PP[far][0], PP[far][1]] for _ in d['PD']['telefone']]
    n_tel = len(D['PD']['telefone'])
    prob('Telefonzellen an eine Stelle ohne Platz', tel, 'telefon: %d von %d Zellen ohne Halteplatz' % (n_tel, n_tel))
    # 3. Weg: die einzige Post ans äußerste Ende → Weg-Befund Post 2 000 m
    def post(d):
        far = max(range(len(d['G']['punkte'])), key=lambda i: d['G']['punkte'][i][0] + d['G']['punkte'][i][1])
        for l in d['W']['laeden']:
            if l['art'] == 'post': l['x'], l['y'] = d['G']['punkte'][far]; d['N2']['laden_haus'].pop(l['id'], None)
    prob('Post ans Ende der Stadt', post, 'post: ')
    # 4. Bewohner verdoppeln → Soll steigt, Telefonzellen zu wenige
    def doppelt(d):
        for h in d['W']['haeuser']: h['bw'] *= 2
    prob('Bewohner verdoppelt', doppelt, 'telefon: %d Stellen, Soll mindestens' % n_tel)
    # 5. Netz zerschneiden: Kanten um die Lebensmittelmärkte entfernen → Weg länger oder kein Weg
    def schnitt(d):
        ids = {l['id'] for l in d['W']['laeden'] if l['art'] in LEBENSMITTEL}; T = d['G']['tueren']; LH = d['N2']['laden_haus']
        pk = {T[LH[i]] for i in ids if LH.get(i) in T}
        d['G']['kanten'] = [e for e in d['G']['kanten'] if e[0] not in pk and e[1] not in pk]
    prob('Lebensmittelmärkte abgeschnitten', schnitt, 'lebensmittel: halber Weg')
    # 6. (Lauf 2) Bäckereien und Gaststätten der Platte West weg → Befund Wohngebietszentrum
    prob('Bäcker der Platte West entfernt', lambda d: d['W'].__setitem__('laeden', [l for l in d['W']['laeden'] if not (l['v'] == 'Platte West' and l['art'] in ('baeckerei', 'kneipe'))]), 'Wohngebietszentrum Platte West: es fehlt')
    # 7. (Lauf 2) alle Reisebüros bis auf eines weg → Befund Anzahl
    def reise(d):
        r = [l for l in d['W']['laeden'] if l['art'] == 'reisebuero'][1:]; ids = {l['id'] for l in r}
        d['W']['laeden'] = [l for l in d['W']['laeden'] if l['id'] not in ids]
    prob('Reisebüros bis auf eines entfernt', reise, 'reisebuero: 1 Stellen, Soll mindestens')
    # 8. (Lauf 3) ein Eckladen in die Platte verlegt → Befund außerhalb der Altbau-Wohnviertel; Bekleidung halbiert → Befund Soll
    def eck_platte(d):
        ek = [l for l in d['W']['laeden'] if l['art'] == 'eckladen']
        if ek: ek[0]['v'] = 'Platte Ost'
        else: d['W']['laeden'].append(dict(d['W']['laeden'][0], id='EKX', art='eckladen', v='Platte Ost'))
    prob('Eckladen in der Platte', eck_platte, 'eckladen außerhalb der Altbau-Wohnviertel')
    def kl_halb(d):
        k = [l for l in d['W']['laeden'] if l['art'] == 'klamotten']; ids = {l['id'] for l in k[::2]}
        d['W']['laeden'] = [l for l in d['W']['laeden'] if l['id'] not in ids]
    prob('Bekleidung halbiert', kl_halb, 'klamotten:')
    # AUSBAU-D Lauf 5: Fleischer, Zahnärzte, Poliklinik (Fassung 8b: Optiker nur gezählt – keine belegte Obergrenze, Prüfer N1/N2 Befund 14)
    def halb(art):
        def f(d):
            k = [l for l in d['W']['laeden'] if l['art'] == art]; ids = {l['id'] for l in k[::2]}
            d['W']['laeden'] = [l for l in d['W']['laeden'] if l['id'] not in ids]
        return f
    prob('Fleischer halbiert', halb('fleischer'), 'fleischer:')
    def ohne(art):
        def f(d): d['AE']['praxen'] = [p_ for p_ in d['AE']['praxen'] if p_.get('art', 'arzt') != art]
        return f
    prob('Zahnärzte entfernt', ohne('zahnarzt'), 'zahnarzt: 0 Stellen')
    prob('Poliklinik entfernt', ohne('poliklinik'), 'poliklinik: 0 Stellen')
    def fa_weg(d):                                       # Fachärzte der Altstadt in die Nordvorstadt → Altstadt nicht mehr am dichtesten
        for p_ in d['AE']['praxen']:
            if p_.get('art') == 'facharzt' and p_['viertel'] == 'Altstadt': p_['viertel'] = 'Nordvorstadt'
    prob('Fachärzte der Altstadt verlegt', fa_weg, 'facharzt: Altstadt nicht am dichtesten')
    def fa_ring(d):                                      # Fachärzte im Ring bis 500 m nach außen (1 200 m vom Markt) verlegt → Ring-Befund
        mk = next(o for o in d['LG']['orte'] if o.get('n') == 'Markt mit Rathaus')['p']
        for p_ in d['AE']['praxen']:
            if p_.get('art') == 'facharzt' and math.dist((p_['x'], p_['y']), mk) < 500: p_.update(x=mk[0], y=mk[1] - 1200, haus=None)
    prob('Fachärzte aus dem Zentrum verlegt (Ring)', fa_ring, 'facharzt: Ring bis 500 m')
    def paare(d):                                        # jede Facharztpraxis 5 m neben eine Zahnarztpraxis → Paar-Befund
        z = [p_ for p_ in d['AE']['praxen'] if p_.get('art') == 'zahnarzt' and not p_['viertel'].startswith('Platte')]
        f = [p_ for p_ in d['AE']['praxen'] if p_.get('art') == 'facharzt' and not p_['viertel'].startswith('Platte')]
        for k, p_ in enumerate(f): p_.update(x=z[k % len(z)]['x'] + 5, y=z[k % len(z)]['y'], haus=None)
    prob('Fachärzte neben Zahnärzte gelegt (Paare)', paare, 'facharzt: ')
    def kette(d):                                        # alle Zahnarztpraxen der Nordvorstadt an den Rand des Viertels (Grenzstraße) → Ketten-Befund
        from shapely.geometry import Polygon as _P2, Point as _Q2
        vp = _P2(next(v['p'] for v in d['LG']['viertel'] if v['n'] == 'Nordvorstadt')); ex = vp.exterior
        for p_ in d['AE']['praxen']:
            if p_.get('art') == 'zahnarzt' and p_['viertel'] in ('Nordvorstadt', 'Ostvorstadt', 'Altstadt'):
                q = ex.interpolate(ex.project(_Q2(p_['x'], p_['y']))); p_.update(x=q.x, y=q.y, viertel='Nordvorstadt', haus=None)
    prob('Zahnärzte an den Rand gelegt (Kette)', kette, 'zahnarzt: ')
    prob('neue Art ohne Zuordnung (Städtevergleich)', lambda d: d['W']['laeden'].append(dict(d['W']['laeden'][0], id='XNEU', art='moebel')), 'Arten ohne Zuordnung')   # Lauf 5 (N5b)
    def zahn_weit(d):                                   # alle Zahnarztpraxen an einen Punkt → Weg-Befund
        z = [p_ for p_ in d['AE']['praxen'] if p_.get('art') == 'zahnarzt']
        for p_ in z: p_.update(haus=z[0]['haus'], x=z[0]['x'], y=z[0]['y']) if z else None
    prob('Zahnärzte an eine Stelle', zahn_weit, 'zahnarzt: ')
    def markt_klein(d):                                 # Lauf 6 (N10): das Vorderhaus eines neuen Markts auf 10 × 10 m verkleinern → Befund Erdgeschoss
        ids = [l['id'] for l in d['L'] if l.get('ausbau') == 'D' and l['art'] == 'supermarkt' and l.get('lage') == 'haus']
        g_ = next((k['grund'] for k in d['H'] if ids and ids[-1] in (k.get('laeden') or ([k['laden']] if k.get('laden') else []))), None)
        for k in d['H']:
            if k.get('grund') == g_ and k.get('teil') == 'vorder': x0, y0 = k['p'][0]; k['p'] = [[x0, y0], [x0 + 10, y0], [x0 + 10, y0 + 10], [x0, y0 + 10]]
    prob('Markt in einem kleinen Haus', markt_klein, 'markt: ')
    def markt_hof(d):                                   # Lauf 6 (zweiter Prüfer N10, Befund 9): Markt nur noch an einem Hof-Körper → Befund
        lid = next(l['id'] for l in d['L'] if l.get('ausbau') == 'D' and l['art'] == 'supermarkt' and l.get('lage') == 'haus')
        for k in d['H']:
            ls_ = k.get('laeden') or []
            if lid in ls_ and k.get('teil') == 'vorder': k['laeden'] = [x for x in ls_ if x != lid]
            if k.get('laden') == lid and k.get('teil') == 'vorder': k['laden'] = None
    prob('Markt nicht im Vorderhaus', markt_hof, 'markt: ')
    def wache_laden(d):                                 # Lauf 6: zweite Wache in das Haus eines Ladens → Befund
        h_ = next(k['haus'] for k in d['H'] if k.get('laeden'))
        d['PD']['wachen'][-1] = dict(d['PD']['wachen'][-1], haus=h_)
    prob('Wache im Haus eines Ladens', wache_laden, 'wache: im Haus')
    def sk_nah(d):                                      # Lauf 6 (N11): eine neue Sparkasse 20 m neben eine andere → Befund
        sk = [l for l in d['L'] if l['art'] == 'bank' and l.get('name') == 'Schweinspart']
        n_ = next(l for l in sk if l.get('ausbau') == 'D'); a_ = next(l for l in sk if l is not n_); n_['x'], n_['y'] = a_['x'] + 20, a_['y']
    prob('Sparkassen nebeneinander', sk_nah, 'bank: Sparkassen-Filialen unter')
    def sk_weg(d):                                      # Lauf 6 (N11b): Rückfall bei allen neuen Sparkassen → Mischung kippt → Befund
        for l in d['L']:
            if l['art'] == 'bank' and l.get('ausbau') == 'D' and l.get('gruppe') == 'sparkasse': l['gruppe'] = 'genossenschaft'; l['name'] = '[Bank]'
    prob('Sparkassen alle zur Genossenschaft', sk_weg, 'bank: Sparkasse : Genossenschaft')
    return rot


if __name__ == '__main__':
    D = lade()
    if '--selbsttest' in sys.argv:
        R = selbsttest(D)
        for n, ok, neu in R: print('%s %-35s %s' % ('✔' if ok else '✘', n, neu))
        print('SELBSTTEST: %d von %d Gegenproben erkannt' % (sum(1 for r in R if r[1]), len(R)))
        sys.exit(0 if all(r[1] for r in R) else 2)
    E = messe(D); print(bericht(E))
    if '--json' in sys.argv: json.dump(E, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if E['befunde'] else 0)
