# THE BLOCK – Fahrzeugkatalog (Entwurf): python3 tools/fahrzeuge.py  →  daten/fahrzeuge.json
# Design vor den Bildern (Entscheidung 12.11., 2:39): viele verschiedene Fahrzeuge als Daten, damit der Verkehr von Anfang an damit rechnet.
# Quelle für Aufbau und Größenordnung: GTA 3 `default.ide` (Klasse und Häufigkeit je Fahrzeug) und `handling.cfg` (Maße, Masse, Höchsttempo),
# am 12.11. direkt auf dem Rechner des Projektinhabers ausgelesen (nur gelesen, nichts kopiert):
#   Im Verkehr fahren 30 Modelle in 7 Klassen: arme Familie 7, reiche Familie 3, Chef 6, Arbeiter 4, groß 6, Taxi 2, besonders 2;
#   22 weitere (Polizei, Rettung, Banden, Missionen) erscheinen nie von selbst.
#   Summe der Häufigkeiten: arm 70, reich 30, Chef 60, Arbeiter 40, groß 56, Taxi 30, besonders 13 → 23 / 10 / 20 / 13 / 19 / 10 / 4 %.
#   Maße: Pkw 4,4–5,5 m lang, 1,9–2,1 m breit, 1.000–1.900 kg; Transporter 5,0–6,5 m, 2.000–3.500 kg; Laster und Busse 6,5–8,0 m, 2,6–3,1 m breit,
#   3.800–9.500 kg. Höchsttempo 110 (Müllwagen) bis 240 km/h (Sportwagen).
# Seit 12.11., 2:53 zusätzlich gelesen: Vice City default.ide und San Andreas vehicles.ide, cargrp.dat (siehe VERGLEICH unten und tools/belegung.py).
#   Die Klassen folgen jetzt San Andreas: arm, normal, gehoben (= reiche Familie), Chef, Arbeiter, groß, Taxi, Zweirad.
# Alle Namen sind Platzhalter (Typbezeichnungen). Keine echten Marken oder Modelle; erfundene Wagen im Geist der 80er und 90er.
import json
K = []
def f(id, name, kl, frq, L, B, H, kg, vmax, zonen='', zeit='', alt='', sitz=4, hinweis='', fraktion=''):
    K.append(dict(id=id, name=name, klasse=kl, fraktion=fraktion, haeufigkeit=frq, laenge_m=L, breite_m=B, hoehe_m=H, masse_kg=kg, vmax_kmh=vmax, zonen=zonen.split() if zonen else [], zeit=zeit, im_spiel=alt, sitze=sitz, hinweis=hinweis))
# --- arm (GTA: poorfamily)
f('rostlaube', 'Rostlaube', 'arm', 10, 4.3, 1.7, 1.4, 1000, 140, alt='klammer')
f('kiste', 'Kiste', 'arm', 10, 4.1, 1.65, 1.4, 950, 150, alt='kritz')
f('kleinwagen_alt', 'Kleinwagen, eckig', 'arm', 10, 3.6, 1.55, 1.4, 780, 135)
f('stufenheck_alt', 'Stufenheck, alt', 'normal', 8, 4.4, 1.7, 1.4, 1050, 150)
f('kombi_alt', 'Kombi, alt, mit Dachträger', 'normal', 8, 4.6, 1.7, 1.45, 1150, 150)
f('zweitakter', 'Zweitakter', 'arm', 6, 3.6, 1.5, 1.45, 650, 105, hinweis='qualmt blau, langsam')
f('heckmotor', 'Rundling mit Heckmotor', 'arm', 5, 4.1, 1.55, 1.5, 820, 125)
f('bulli_alt', 'Kleinbus, alt', 'arm', 4, 4.5, 1.8, 1.95, 1300, 115, sitz=8)
f('mofa', 'Mofa', 'zweirad', 6, 1.8, 0.7, 1.1, 60, 40, alt='moped', sitz=1)
f('moped', 'Moped', 'zweirad', 4, 1.9, 0.7, 1.1, 90, 70, sitz=2)
# --- normal (GTA: richfamily)
f('kompakt', 'Kompaktwagen', 'normal', 10, 4.0, 1.7, 1.4, 1000, 170)
f('mittelklasse', 'Mittelklasse-Limousine', 'gehoben', 10, 4.6, 1.75, 1.4, 1250, 185)
f('kombi', 'Kombi', 'normal', 9, 4.7, 1.75, 1.45, 1350, 180)
f('familienvan', 'Familienvan', 'normal', 5, 4.5, 1.8, 1.7, 1550, 165, sitz=7)
f('coupe_klein', 'Kleines Coupé', 'gehoben', 5, 4.1, 1.7, 1.3, 1050, 190, sitz=2)
f('cabrio', 'Cabrio', 'gehoben', 3, 4.1, 1.7, 1.35, 1100, 180, zeit='tag')
f('gelaendewagen', 'Geländewagen', 'gehoben', 4, 4.4, 1.8, 1.85, 1900, 150)
f('motorrad', 'Motorrad', 'zweirad', 4, 2.1, 0.8, 1.2, 200, 190, sitz=2)
f('roller', 'Roller', 'zweirad', 4, 1.8, 0.7, 1.1, 100, 80, sitz=2)
f('kleinwagen', 'Kleinwagen', 'normal', 10, 3.7, 1.6, 1.4, 850, 155)
f('strassenkreuzer', 'Straßenkreuzer, alt (Achtzylinder)', 'normal', 6, 5.2, 1.9, 1.35, 1650, 175, hinweis='breit, laut, durstig')
f('coupe_alt', 'Coupé, alt, mit Vinyldach', 'normal', 5, 4.7, 1.8, 1.3, 1350, 180)
f('hochdachkombi', 'Hochdachkombi', 'normal', 5, 4.1, 1.7, 1.8, 1200, 145)
f('kombi_gehoben', 'Kombi, gehoben', 'gehoben', 6, 4.8, 1.8, 1.45, 1550, 205)
f('limousine_gehoben', 'Limousine, gehoben', 'gehoben', 8, 4.8, 1.8, 1.42, 1500, 210)
# --- chef (GTA: executive)
f('schlitten', 'Dicker Schlitten', 'chef', 10, 5.0, 1.85, 1.45, 1700, 220, alt='limo')
f('turbo_gt', 'Turbo GT', 'chef', 6, 4.3, 1.75, 1.3, 1300, 240, alt='sport', sitz=2)
f('oberklasse', 'Oberklasse-Limousine', 'chef', 8, 5.1, 1.85, 1.45, 1800, 230)
f('sportcoupe', 'Sportcoupé', 'chef', 6, 4.4, 1.8, 1.3, 1400, 235)
f('roadster', 'Roadster', 'chef', 3, 4.0, 1.7, 1.25, 1100, 215, sitz=2, zeit='tag')
f('stretch', 'Stretch-Limousine', 'chef', 2, 7.0, 1.9, 1.45, 2200, 180, zonen='meile', zeit='nacht', sitz=8)
# --- arbeiter (GTA: worker)
f('boombox_van', 'Boombox Van', 'arbeiter', 8, 5.0, 2.0, 2.1, 2000, 150, alt='van')
f('kastenwagen', 'Kastenwagen', 'arbeiter', 10, 5.2, 2.0, 2.3, 2200, 145)
f('pritsche', 'Pritsche', 'arbeiter', 8, 5.4, 2.0, 2.0, 2100, 140)
f('handwerker_kombi', 'Handwerker-Kombi mit Leiter', 'arbeiter', 6, 4.6, 1.7, 1.6, 1300, 155)
f('lieferwagen_baecker', 'Lieferwagen der Bäckerei-Kette', 'arbeiter', 5, 5.0, 2.0, 2.3, 2100, 140, zeit='frueh', hinweis='Kette, für die Geschichte wichtig')
f('kleinlaster', 'Kleinlaster mit Plane', 'arbeiter', 6, 6.2, 2.2, 2.8, 3500, 120)
f('pickup', 'Pickup', 'arbeiter', 4, 5.0, 1.9, 1.7, 1700, 160)
# --- gross (GTA: big)
f('betonlaster', 'Betonlaster', 'gross', 6, 7.8, 2.5, 3.6, 9000, 95, alt='truck', zonen='industrie hafen bahnhof')
f('linienbus', 'Linienbus', 'gross', 10, 11.0, 2.5, 3.0, 9500, 90, alt='bus', hinweis='fährt nach Fahrplan, nicht als Zufallsverkehr', sitz=40)
f('muellwagen', 'Müllwagen', 'gross', 4, 8.0, 2.5, 3.4, 9000, 85, zeit='frueh')
f('sattelzug', 'Sattelzug', 'gross', 4, 12.0, 2.5, 3.8, 14000, 90, zonen='hafen industrie', hinweis='nur Hauptstraßen und Ring')
f('reisebus', 'Reisebus', 'gross', 2, 11.5, 2.5, 3.4, 11000, 100, zonen='bahnhof meile', sitz=45)
f('geldtransporter', 'Geldtransporter', 'gross', 3, 6.5, 2.3, 2.9, 7000, 130, zeit='tag')
f('abschleppwagen', 'Abschleppwagen', 'gross', 3, 6.5, 2.3, 2.6, 4500, 120)
f('kipper', 'Kipper', 'gross', 4, 7.0, 2.5, 3.0, 8500, 90, zonen='industrie hafen werk')
f('tanklaster', 'Tanklaster', 'gross', 2, 8.5, 2.5, 3.2, 10000, 90, zonen='hafen industrie')
f('gabelstapler', 'Gabelstapler', 'gross', 1, 2.6, 1.2, 2.1, 3000, 20, zonen='hafen', hinweis='nur auf dem Hafengelände')
# --- taxi
f('taxi', 'Nachttaxi', 'taxi', 20, 4.8, 1.8, 1.45, 1450, 180, alt='taxi')
f('grossraumtaxi', 'Großraumtaxi', 'taxi', 6, 4.8, 1.85, 1.9, 1700, 160, sitz=7)
# --- besonders (GTA: special)
f('eiswagen', 'Eiswagen', 'besonders', 3, 5.0, 2.0, 2.5, 1700, 110, alt='eis', zeit='tag')
f('wurstwagen', 'Currywurst-Wagen', 'besonders', 2, 5.0, 2.0, 2.5, 1900, 100)
f('leichenwagen', 'Leichenwagen', 'besonders', 1, 5.2, 1.85, 1.6, 1900, 160)
f('fahrschule', 'Fahrschulauto', 'besonders', 2, 4.0, 1.7, 1.4, 1000, 160, zeit='tag', hinweis='fährt zögerlich, würgt ab')
f('wohnmobil', 'Wohnmobil', 'besonders', 1, 6.0, 2.2, 2.9, 3000, 120)
f('oldtimer', 'Oldtimer', 'besonders', 1, 4.6, 1.7, 1.5, 1200, 130, zeit='tag')
f('tuningkiste', 'Tuning-Kiste', 'besonders', 3, 4.1, 1.7, 1.3, 1000, 200, zonen='meile platte', zeit='nacht', hinweis='tiefergelegt, laut')
f('fahrrad', 'Fahrrad', 'besonders', 0, 1.8, 0.6, 1.1, 15, 30, sitz=1, hinweis='eigenes System (Radverkehr), nicht im Zufallsverkehr')
# --- nie von selbst (GTA: ignore): Einsatz, Crews, Aufträge
f('streife', 'Streifenwagen', 'einsatz', 6, 4.8, 1.8, 1.45, 1600, 200, alt='cop', fraktion='Polizei')
f('zivilstreife', 'Zivilstreife', 'einsatz', 2, 4.6, 1.75, 1.4, 1400, 210, fraktion='Polizei')
f('wanne', 'Mannschaftswagen', 'einsatz', 1, 5.5, 2.1, 2.5, 3000, 150, sitz=9, zonen='meile', zeit='nacht', fraktion='Polizei')
f('raeumpanzer', 'Räumpanzer', 'einsatz', 0, 6.5, 2.6, 2.8, 12000, 80, alt='panzer')
f('krankenwagen', 'Krankenwagen', 'einsatz', 0, 5.6, 2.1, 2.5, 2600, 170, alt='sani')
f('feuerwehr', 'Löschzug', 'einsatz', 0, 7.7, 2.5, 3.3, 9000, 110)
f('kings_coupe', 'Kings Coupé', 'crew', 0, 4.6, 1.8, 1.35, 1400, 210, alt='kuli', fraktion='Karte 1')
f('yard_pickup', 'Yard Pickup', 'crew', 0, 5.0, 1.9, 1.7, 1800, 160, alt='filz', fraktion='Karte 1')
f('bomber_buggy', 'Bomber Buggy', 'crew', 0, 3.5, 1.7, 1.5, 800, 170, alt='leucht', fraktion='Karte 1')
f('crew_schlitten', 'Crew-Schlitten', 'crew', 0, 5.0, 1.85, 1.3, 1600, 220, alt='crew', fraktion='Karte 1')
f('hafen_transporter', 'Transporter der Hafenleute', 'crew', 5, 5.4, 2.0, 2.3, 2300, 140, fraktion='Hafenleute')
f('hafen_pickup', 'Pickup der Hafenleute (Ladefläche mit Netzen und Kisten)', 'crew', 4, 5.0, 1.9, 1.7, 1800, 155, fraktion='Hafenleute')
f('hafen_kombi', 'Alter Kombi der Hafenleute (tiefergelegt hinten, voll beladen)', 'crew', 3, 4.7, 1.75, 1.45, 1400, 165, fraktion='Hafenleute')
f('kiez_limousine', 'Limousine der Kiezgrößen', 'crew', 5, 5.1, 1.85, 1.45, 1800, 230, fraktion='Kiezgrößen')
f('kiez_coupe', 'Sportcoupé der Kiezgrößen (Goldfelgen)', 'crew', 4, 4.5, 1.8, 1.3, 1450, 235, fraktion='Kiezgrößen')
f('kiez_cabrio', 'Cabrio der Kiezgrößen (weiß, Lederausstattung)', 'crew', 2, 4.3, 1.75, 1.35, 1350, 210, fraktion='Kiezgrößen', zeit='nacht')
# Anteile der Klassen im Zufallsverkehr: Ausgang = GTA 3 (Summe der Häufigkeiten), je Schicht der Zone verschoben (Verschiebung ist Schätzung;
# in GTA stehen die Anteile je Stadtteil im Missions-Skript, das nicht lesbar ist).
GTA3 = dict(arm=.23, normal=.10, chef=.20, arbeiter=.13, gross=.19, taxi=.10, besonders=.04)
# Vergleich der drei Spiele, direkt aus den Original-Dateien gezählt (Modelle im Zufallsverkehr / Summe der Häufigkeiten):
VERGLEICH = {'GTA 3 (default.ide)': dict(arm=[7, 70], gehoben=[3, 30], chef=[6, 60], arbeiter=[4, 40], gross=[6, 56], taxi=[2, 30], besonders=[2, 13]),
             'Vice City (default.ide)': dict(arm=[6, 55], normal=[11, 110], gehoben=[6, 60], chef=[7, 57], arbeiter=[7, 70], gross=[6, 54], taxi=[3, 21], zweirad=[4, 40]),
             'San Andreas (vehicles.ide)': dict(arm=[16, 151], normal=[39, 321], gehoben=[18, 138], chef=[16, 94], arbeiter=[24, 153], gross=[3, 12], taxi=[2, 16], zweirad=[8, 65], fahrrad=[3, 19])}
# San Andreas wählt die Klasse nicht nach diesen Häufigkeiten, sondern über die Leute-Gruppen der Zone (cargrp.dat); das steht in tools/belegung.py.
# Recherche Deutschland 90er (12.11.2026, Quellen in docs/plan/verkehr.md):
#   Pkw-Bestand 1995: 40,4 Mio., Durchschnittsalter 6,8 Jahre (Wikipedia „Wirtschaftszahlen zum Automobil/Deutschland“, nach KBA).
#   Westdeutschland 1990: 35,7 Mio. Kfz, davon 30,7 Mio. Pkw (86 %) und 1,4 Mio. Lkw (3,9 %) (GHDI, nach Statistischem Bundesamt).
#   Innenstadtverkehr (Nürnberg, Zählung 2008; ältere Anteile nicht veröffentlicht): Lkw und Lastzüge 2,4 %, Busse 0,7 %, Krafträder 2,2 %;
#   Hafenzufahrten 1999: 33,6 % Lkw und Lastzüge.
#   Lackfarben der Neuzulassungen 1990 bis 1995 (Wikipedia, nach KBA) → FARBEN unten (Mittel dieser Jahre; der Bestand ist im Mittel 6,8 Jahre alt).
FARBEN = dict(rot=24.5, blau=19.3, grau=15.6, schwarz=12.9, weiss=11.4, gruen=10.0, lila=1.5, gelb=1.4, braun=0.8, sonstige=1.6, orange=0.2)
BESONDERS = 0.04            # Eiswagen, Wurstwagen, Leichenwagen …: fester Anteil wie GTA 3 („special" 13 von 299)
SCHICHT = dict(arm=dict(arm=2.0, normal=1.6, chef=.15, arbeiter=1.1, gross=.5, taxi=.5, besonders=1), einfach=dict(arm=1.2, normal=3.0, chef=.4, arbeiter=1.0, gross=.5, taxi=.9, besonders=1),
               **{'besser gestellt': dict(arm=.4, normal=3.5, chef=1.2, arbeiter=.6, gross=.3, taxi=1.0, besonders=1)})
GANG = dict(industrie=dict(gross=2.5, arbeiter=2.0, chef=.5), vergnuegen=dict(taxi=2.5, chef=1.8, gross=.3), park=dict(gross=.3), laden=dict(arbeiter=1.4, taxi=1.3))     # Schätzung
REISE = dict(arm=[21, 30], normal=[27, 42], gehoben=[30, 48], chef=[36, 54], arbeiter=[25, 38], gross=[20, 32], taxi=[27, 42], zweirad=[25, 45], besonders=[21, 36])   # Studie 5.3: arm, normal, Chef, groß; gehoben, Arbeiter, Zweirad geschätzt      # GTA 3: arm, normal, Chef, groß = drei Viertel; Rest daran angelehnt
json.dump(dict(stand='Entwurf 1, 12.11.2026', quelle='GTA 3 default.ide und handling.cfg (Klassen, Häufigkeit, Maße); Namen sind Platzhalter', fahrzeuge=K,
               klassen_gta3=GTA3, vergleich=VERGLEICH, besonders_anteil=BESONDERS, farben_1990_1995=FARBEN, schicht_faktor=SCHICHT, zonengang_faktor=GANG, reise_kmh=REISE), open('daten/fahrzeuge.json', 'w'), indent=1, ensure_ascii=False)
import collections; c = collections.Counter(k['klasse'] for k in K)
print('Fahrzeugkatalog: %d Fahrzeuge (bisher im Spiel: %d) ·' % (len(K), sum(1 for k in K if k['im_spiel'])), ' '.join('%s %d' % x for x in c.items()))
