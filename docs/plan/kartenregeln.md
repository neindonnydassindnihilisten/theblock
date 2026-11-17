# THE BLOCK – Kartenregeln für Karte 2 (Fassung 5, 12.11.2026)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1814).** Für Karte 3 gilt `stadtbau-regeln.md`; dort werden die hier noch gültigen Regeln (A1, A4, A23, A24, H3, P1–P10) mit Nummer zitiert. Lage, Höhen und Viertel unten sind Karte 2.

Ersetzt Fassung 4 vollständig. Neu in Fassung 5 (Stufe 3 der Karte): A23 mit Maß, A27 genauer, A28 (Hafenrand), Abschnitt 4b (Bebauung und Höhe: H3, H7, O7). K1 gilt in der Fassung vom ersten vollen Lauf. Gilt zusammen mit `the-block-verbindungen-karte2.md` (was die Karte liefert, Prüfregeln H, Z, G, A, P, O, N), `the-block-strassenbau.md` (S1–S18, N1), `the-block-architektur.md`, `the-block-bevoelkerung.md`, `the-block-immobilien.md`. Bei Widerspruch gilt die Entscheidungsliste.

Karten entstehen nur aus Generator (`tools/stadtgen.py`), Prüfer (`tools/stadt_pruef.py`) und Verkehrssimulation. Die Skizzen `lage-entwurf1–3.png` sind überholt.

## 1. Entscheidungen des Projektinhabers
- **Der Block ist der erste, raue Teil der Stadt.** Weitere Stadtteile docken später an; ihre Hochhausbezirke sind als Skyline sichtbar.
- **Rahmen seit 12.11., 23:38: erfundene ostdeutsche Hafenstadt nach der Wende, 1996** (`viertel.md`). Der Grundriss folgt weiter den Mustern unten (ursprüngliche Vorlage: Hamburg, St. Pauli und Hafen). Der große Hafen liegt am anderen Ufer und ist ein späterer Stadtteil. Hinüber zuerst mit der **Fähre, später Tunnel**; keine Brücke über den Strom.
- **Maßstab: 1 Feld = 3 m. Karte 768 × 768 Felder = 2.304 m.** Kacheln zu 64 Feldern (12 × 12), 3 × 3 geladen.
- **Echte Höhe** in Metern, mit Steilstücken. **Topografie (abgenommen 23:17):** Wasser und Hafen im Süden unten, Altbau und Meile in der Mitte, Platte oben am Hang.
- **Die Platte liegt hinter der Bahn.**
- **Kesselhaus:** relativ zentral in einem alten, zerfallenen Industriegebiet (Arbeitstitel des Gebiets: „Hörma und Söhne"), rundherum grün, mit großem altem Garten. Echte Ruinen sind kein Muss.
- **Besondere Orte** nach `the-block-verbindungen-karte2.md` 9.6: Korbfreunde-Platz unter der Hochbahn, Rathaus mit kleinem Marktplatz, Bäckerei-Filialen (Monopol), Currywurst-Stände, Baumarkt, Sportplätze, mehrere Basketballplätze, ein Skaterplatz, vier Kampfschulen.
- **Zwei Crews** (Kiezgrößen von der Meile, wohnen in der Platte; Hafenleute) und die Bäckerei-Kette als dritte Macht.
- **Kaufbare Gebäude** sind eingeplant und innen einrichtbar (K15).
- **Echte Städte sind die Vorlage;** der Maßstab wird als Ganzes hochgeschraubt, nicht einzelne Teile.
- Echte Orts- und Straßennamen kommen nicht ins Spiel. Alle Namen sind Platzhalter.
- Knast, Kanzlei, Zentrale der Bäckerei liegen nicht auf dieser Karte.

## 2. Quellen (alle vom Projektinhaber)
Luftbild Berlin Spreebogen (90er); Galerie „GTA-Karten und ihre Vorbilder", Liberty City; Viertelkarte Manhattan; Stadtplan Hongkong; Hamburg: Baustufenplan St. Pauli 1950, Stadtplan 2023, Hafenkarten, Hafenzahlen; Luftbilder Plattenbau-Großsiedlung und Hufeisensiedlung; Original-Kartendaten von GTA 3, Vice City, San Andreas (nur Maße und Prinzipien, `the-block-re3-studie.md`).

## 2b. Quellen-Abgleich Karte (12.11., 3:45, vor der Abnahme-Übersicht)
Gelesen: re3-Studie, GTA-2-Studie, Straßenbau, Architektur, Verbindungsplan Karte 2. Stand je Prinzip, das die Karte betrifft:

| Prinzip | Stand in Karte 2 |
|---|---|
| R1 Höhe als echte Zahl überall | Höhe steht in der Karte (H7); die 5-m-Regel für Brücken kommt mit Verkehr und Motor (offen) |
| R5 Menge = Dichte des Viertels × Straßendichte | drin: Zonen mit Art und Schicht, Straßendichte je Kachel (W5); Verkehr 2 rechnet damit |
| R6 Tabellen je Viertel (Autoklassen, Leute, Polizei, Banden) | drin: `art/karte2/belegung.json` aus den Zonen der Karte |
| R31 Bevölkerung nach Gegend × Werktag/Wochenende × Zeitfenster | drin: dieselbe Belegung (Z3; noch nicht als Prüfregel im Prüfer) |
| R19 Geparkte Autos als feste Erzeuger | offen: 14 Parkplätze und Stellplatz am Kesselhaus stehen, Erzeuger kommen mit Verkehr (Parken) |
| R22 Anziehungspunkte mit Warteschlange | offen: Stände, Haltestellen, Kioske, Banken stehen als Orte; Warteschlangen mit der Bevölkerung (Phase 5) |
| R23 Vorbereitete Polizei-Szenen an festen Stellen | offen: mit der Polizei (Phase 6) |

Seit 12.11., 3:52 **im Prüfer:** O1 (Schornstein, echte Sichtlinie über Gelände und Häuser: von 5 Hauptstraßen sichtbar), H6 (Sicht die Straße entlang), Z3, S11, S19, S21, S22. O2–O6 werden weiter über „Orte“ und O7 gezählt.

**H6 – entschieden 12.11., 4:33:** Die 250-m-Grenze ist gestrichen. Weite Sicht ist gewollt („Sichtweite ist super, sofern es stabil läuft“); die Sichtweite begrenzt der Motor (Dunst, Detailstufen, Messung in Phase 2). H6 bleibt als Messwert im Prüfer. **H6b Blickfänge:** Wo eine lange Achse ohne Blickfang endet, kommt später eine Landmarke hin; die Liste (42 Stellen an 17 Achsen) steht in `art/karte2/blickfaenge.json` und ist Aufgabe für den Inhalt, kein Fehler der Karte. K14 gilt entsprechend ohne die 250 m. **Neu:** O8 (Sonderbauten mit eigenem Gebäude und eigener Fläche), O9 (jeder Laden mit Vorgabe eigene Form, eigenes Design, eigener Innenraum); Einzelheiten in `the-block-architektur.md` 5·1.

## 3. Kartenregeln mit Test

| Nr. | Regel | Zahl | Test im Prüfer |
|---|---|---|---|
| K1 | Stark verkleinern, Charakter behalten | 10–40 Blöcke je Viertel, die Mitte mit dem kleinteiligen alten Kern bis 60; Viertel geteilt in benannte Ecken (A12) und Zonen um 240 × 140 m | zählen |
| K2 | Echte Ränder, keine unsichtbare Wand | jede Seite endet an Wasser, Bahn, Schnellstraße, Grün oder Feld | Randfelder |
| K3 | Wenige Übergänge zwischen Teilen | 1–4 je Kante | zählen |
| K4 | Gerüst aus Hauptstraßen | jede Stelle höchstens 60 Felder entfernt | Abstandskarte |
| K5 | Jedes Viertel ein eigenes Straßenmuster | Abschnitt 7 | Blockgrößen und Winkel unterscheiden sich |
| K6 | Eine Schräge bricht das Raster | mindestens eine | vorhanden |
| K7 | Großflächen an den Rand | Schlachthof, Speicher, Gleise am Rand oder Wasser. Ausnahme: „Hörma und Söhne" liegt zentral (Entscheidung) | Lage |
| K8 | Grün als Loch und als Rand | Park, Ufer, Wall, das Feld, Garten und Brache am Kesselhaus | Flächen |
| K9 | Nur etwa die Hälfte ist bebaut | 40–55 % | Flächenanteile |
| K10 | Die Stadt öffnet sich in Stufen | Anschlüsse: Fähre und Tunnel (Süd), Kanalbrücken (West), Wall (Ost), Ring (Nord); in `welt.anschluesse` | benannte Punkte, W3 |
| K11 | Die Karte passt zur Bevölkerung | Wohnraum ≥ 900 Benannte, Pflicht-Orte je Viertel | zählen, Z4 |
| K12 | Die Karte liefert die Verbindungsdaten mit | nach `the-block-verbindungen-karte2.md` | dortige Regeln |
| K13 | Verkehr verträglich | nach `the-block-strassenbau.md` | S1–S18, N1 |
| K14 | Sicht und Engstellen | Schornstein des Kesselhauses von mindestens drei Hauptstraßen sichtbar (echte Sichtlinie mit Höhe); je Kante eine Engstelle; keine Gerade über 250 m ohne Sichtbrecher | O1, H6 |
| K15 | Kaufbare Gebäude sind eingeplant | Zahl und Arten nach `the-block-immobilien.md`; je Haus Art, Grundriss-Vorlage, Viertel-Satz, Zustand, Preisstufe, Stellflächen, Fensterblick; Labor und Growhaus mit nicht einsehbarem Nebenraum | A6 |
| K16 | Die Höhe formt die Stadt | Höhenstufen nach Abschnitt 6; Steilstücke und Treppen zwischen Mitte und Platte; mindestens zwei Aussichtspunkte | H1–H6 |
| K17 | Kacheln | Last ≤ 400 Häuser in 3 × 3 Kacheln; saubere Übergänge | W1–W5 |

## 4. Aufbau-Regeln aus echten Städten (für den Generator)

| Nr. | Regel | Herkunft |
|---|---|---|
| A1 | **Erst die Kanten, dann die Viertel.** Viertelgrenzen laufen auf Hauptstraße, Wasser, Bahn oder Geländekante, nie durch einen Block. | Spreebogen, Manhattan |
| A2 | **Das Raster folgt dem Ufer;** an Knicken entstehen Dreiecke und kleine Plätze. | Manhattan, Hongkong, Hamburg |
| A3 | **Drei Stufen von Straßen in festem Takt;** Brücken, Unterführungen, Stationen liegen an einer Hauptstraße. | Manhattan |
| A4 | **Blöcke sind länglich** (1 zu 2 bis 1 zu 3,5), Läden an der kurzen Seite zur Hauptstraße. Altbau-Block etwa 60 × 125 m. | Manhattan, Hamburg |
| A5 | **Schräge trifft Raster = Platz.** | Manhattan, Hamburg |
| A6 | **Alter Kern am Wasser krumm und eng, nach außen gerade;** die Naht ist eine Hauptstraße. | Manhattan, Hongkong, Hamburg |
| A7 | **Schichten parallel zum Ufer:** Anleger, Speicher, Uferstraße, alter Kern, Vergnügungsmeile, Wohnraster. | Hongkong, Hamburg |
| A8 | **Neues Land am Wasser ist grob,** das Alte dahinter kleinteilig. | Hongkong, Spreebogen |
| A9 | **Eine Hauptader mit schmalen Parallelstraßen** für Markt und Kneipen. | Kowloon, Hamburg |
| A10 | **Anleger quer zum Ufer** in gleichem Abstand, je am Ende einer Straße. | Manhattan, Hongkong, Hamburg |
| A11 | **Parks sind ganze Blöcke.** | Manhattan |
| A12 | **Benannte Ecken:** zwei bis vier je Viertel, je drei bis sechs Blöcke. | Manhattan |
| A13 | **Arm und besser liegen Tür an Tür.** | Manhattan, Berlin |
| A14 | **Stationen in gleichem Abstand,** an Kreuzungen zweier Hauptstraßen. | Hongkong, Hamburg |
| A15 | **Körnung zeigt das Viertel.** | Spreebogen |
| A16 | **Fähre vor Tunnel.** | Hongkong, Hamburg |
| A17 | **Vergnügungsmeile parallel zum Strom,** breit, knapp 900 m, mit Seitengassen; südlich der alte Kern. | Hamburg |
| A18 | **Ein großes leeres Feld mitten im Viertel** (rund 10 ha) mit Hochbunker am Rand; Festplatz, Markt, Leere. | Hamburg |
| A19 | **Großbetriebe an der Bahn** (Schlachthof) mit eigenen Hallenreihen und Toren. | Hamburg |
| A20 | **Alter Stadtgraben als grüner Ring** mit Wasser; Rand zur Innenstadt. | Hamburg |
| A21 | **Hafenbecken schräg zum Strom wie Finger** (für den späteren Hafen-Stadtteil). | Hamburg |
| A22 | **Hochbahn auf dem Viadukt am Kai.** Unter dem Viadukt liegt der Platz der Korbfreunde. | Hamburg |
| A23 | **Blockrand mit Baulücken und Nachkriegszeilen zwischen Altbau.** Beide Straßenseiten eines Blocks tragen eine Hausreihe, dazwischen liegt der Hof. Häuser 12–16 m tief, Lücken 2–6 % der Grundstücke. Prüfung: an mindestens 75 % der Straßenfront in Altbau, Kern, Mitte und einfachem Wohnen steht ein Haus. | Hamburg; Messung am ersten vollen Lauf |
| A24 | **Schiefe Blöcke:** Vierecke mit ungleichen Winkeln; Straßen laufen an Plätzen zusammen. | Hamburg |
| A25 | **Straßen folgen dem Gelände:** Hauptstraßen laufen auf Höhenlinien oder nehmen den Hang schräg; Wohnstraßen dürfen steil sein; wo es zu steil wird, übernimmt eine Treppe. | Messung GTA 3 (Plateaus 0–80 m) |
| A26 | **Dichte fällt vom Zentrum,** Läden an Hauptstraßen und Ecken, Industrie an Gleis und Wasser, Platte am Rand, Grün als Keil. | echte Städte |
| A27 | **Zentrale Industriebrache:** altes Werk mitten in der Stadt, von der Stadt umwachsen; Mauer, ein Tor, alte Bäume. Nur das Kesselhaus steht noch, mit Garten (Beete, Werkstatt, Grillplatz, Hund), Zufahrt vom Tor an der Feldstraße und Schornstein. Sonst nur ein paar überwachsene Mauerreste (4–12), keine weiteren Hallen. Das Kesselhaus ist kaufbar. **Das Grundstück ist der Parkplatz für eigene und geklaute Autos** (befahrbare Zufahrt, Stellplatz für zunächst 2 Autos, erweiterbar; Entscheidungen 12.11., 1:08 und 1:17). Das Grundstück hat feste Bauplätze (Regel G1, `the-block-bausystem.md`). | Entscheidungen 11.11. und 12.11., 0:48; Fotos des Projektinhabers |
| A28 | **Hafenrand locker, aber realistisch belegt:** rund 14 Hallen mit Abstand, rund 10 Lagerplätze, Brachen (gut ein Drittel der Fläche). Dazu die Anlagen der Hafenleute: Fischhalle, Bootsschuppen, Werft mit Slipanlage, Kontor, Zollschuppen, Tanklager, Kräne am Kai. Diese Anlagen gehören der Crew und sind nicht kaufbar. Namen sind Platzhalter. | Entscheidung 12.11., 0:48 |

## 4b. Bebauung und Höhe (Stufe 3)
| Nr. | Regel | Prüfung |
|---|---|---|
| H3 | **Höhenunterschied unter jedem Haus höchstens 3 m.** Bis 0,6 m trägt der Sockel, bis 3 m ein Hanggeschoss (talseitig ein Geschoss mehr). Darüber bleibt die Stelle frei: Hanggrün, Treppe oder Stützmauer. Das Erdgeschoss liegt auf der bergseitigen Höhe. | Prüfer H3 |
| H7 | **Die Höhe steht in der Kartendatei:** Raster alle 4 Felder in Dezimetern (`gelaende`), Höhe je Knoten, Höhenprofil je Kante an Wegknoten alle 4 Felder (N1), Höhe und Hang je Haus. Hauptstraßen tragen ihre Gradiente aus Stufe 1 (Damm, Brücke, Einschnitt), Nebenstraßen folgen dem Gelände und sind ausgerundet. | Prüfer H7, N1 |
| G1 | **Sechs Grundstücke mit Bauplätzen** (Entscheidung 12.11., 3:52: G1 Kesselhaus gibt es kostenlos mit der Story; G2 Brache am Bunkerfeld, G3 Lagerplatz am Hafenrand, G4 Hof am Schlachthof, G5 Garagenhof an der Platte, G6 Baulücke im Kanalviertel kauft man; Namen Platzhalter) stehen in der Kartendatei (`grundstuecke`): mindestens 2 Stellplätze und 2 freie Bauplätze je Grundstück; Bauplätze liegen im Grundstück, sind frei und eben (höchstens 1 m). | Prüfer G1 |
| O7 | **Orte aus Stufe 2b stehen auf der Karte.** Bäckerei-Filialen ziehen in das nächste Wohnhaus (Monopol: keine andere Bäckerei). Currywurst-Stände sind eigene kleine Bauten und als Einzelläden kaufbar. Basketball-, Bolz- und Sportplätze sind ebene Plätze (höchstens 1 m Höhenunterschied); der Skaterplatz darf am Hang liegen (bis 3 m). Die Plätze werden vor den Häusern gesetzt, dafür fallen Häuser weg (Entscheidung 12.11., 1:17). Laufstrecke und Trainingsgeräte liegen im Grünen. | Prüfer O7 |

Die Mauerreste und der Schornstein stehen in der Kartendatei (`werk`), haben aber noch keine Felder für die Kollision; das kommt mit dem Motor.

**Entscheidung 13.11., 10:51 zu A27:** „Mauer muss zu, Kesselhaus hat eigenes ehemaliges Industriegebiet, da gibts keine Tore.“ Heute erzeugt der Generator 9 lose Mauerstücke verstreut auf dem Gelände und ein Tor; das ist keine Grenze. A27 wird mit Kartenrunde 2 neu gefasst und der Prüfer angepasst. **Bestätigt 13.11., 11:11 und 11:22:** Die Mauer läuft um das ganze Werk-Gelände (13 ha) – das ist das Grundstück des Kesselhauses. Ein großes Tor in der Mitte der Straßenseite ist der einzige Eingang; die Zufahrt führt hindurch. Bis dahin gilt die Karte Entwurf 13 unverändert. **Gebaut 13.11., 13:27 (Kartenrunde 2, Entwurf 14, zur Abnahme):** geschlossene Mauer (`werk.mauer`, 1.413 m, 2,6 m hoch) direkt an der Gehweg-Außenkante von Westachse, Feldstraße und Achse („sodass die Mauer am Gehweg steht“, 13:21), Nordseite gerade vor dem Bahndamm; ein Tor, 12 m, an der Feldstraße in der Flucht der Grenzstraße; innen 7 Mauerreste. **Kartenrunde 3, 13.11., 15:40 (Entwurf 15, zur Abnahme):** Grundstück halb so groß (264 × 210 m, Seiten gerade bei x 274 und 362), das Tor liegt genau in der Mitte der Straßenseite; links **Westpark**, rechts **Ostpark** (Namen vorerst nach Himmelsrichtung, Entscheidung 15:16); Mauer 3,5 m hoch, 939 m; 6 Mauerreste (einer entfiel, er lag quer zur neuen Westmauer). A27 verlangt zusätzlich: Tor in der Mitte, beide Parks draußen, kein Mauerrest quer durch die Mauer. Der Prüfer verlangt in A27 jetzt: genau eine Öffnung von Torbreite, Zufahrt durchs Tor, Kesselhaus und Mauerreste innen, kein Haus und keine Fahrbahn auf der Mauer.

## 5. Regeln für die Platte

| Nr. | Regel |
|---|---|
| P1 | **Riegel bilden offene Höfe:** drei bis sechs Riegel in U-, L- oder Mäanderform um einen grünen Hof. |
| P2 | **Im Hof liegt etwas:** Spielplatz, Kita oder Schule als flacher Bau, Wäscheplatz, Bolzplatz, Basketballplatz. |
| P3 | **Hochhäuser stehen in Gruppen** von drei bis fünf, an der Station und an der Magistrale. Sie sind die Silhouette des Blocks. |
| P4 | **Drei Höhen:** 5–6, 10–11 und um 18 Stockwerke (bis etwa 60 m). |
| P5 | **Breite Magistrale mit Bahn und Station mitten hindurch;** an der Station Kaufhalle und Vorplatz. |
| P6 | **Große Parkplätze am Rand der Höfe,** Garagenzeilen. |
| P7 | **Breite grüne und leere Streifen** zwischen den Gruppen; ein Hügel oder eine Brache am Rand. |
| P8 | **Einfamilienhäuser und Lauben grenzen direkt an** (A13). |
| P9 | **Eine Siedlung der 20er als eigene Ecke:** niedrige Zeilen, Mietergärten, eine große Form als Mitte. |
| P10 | **Die Platte liegt oben:** vom Hang geht der Blick über die ganze Stadt bis zum Strom. |

## 6. Die Lage

**Ränder:** Süden der Strom (0 m), am anderen Ufer der große Hafen (später, als Skyline aus Kränen); Westen der Kanal; Norden der Stadtring mit Feldern; Osten der Wall mit Graben, dahinter die Innenstadt (später, Skyline gemischt).

**Innere Kanten:** Der Bahnbogen trennt die Platte ab (Damm und Viadukt, mindestens drei Durchfahrten). Feldstraße und Meile gliedern die Mitte. Die Hangkante liegt nördlich der Bahn.

**Schichten von Süden nach Norden mit Höhe:**

| Schicht | Höhe über dem Strom |
|---|---|
| Anleger, Fähr-Ponton | 0–1 m |
| Speicher, Kaistraße mit Hochbahn-Viadukt | 2 m (Viadukt +7 m) |
| alter Kern | 3–8 m |
| die Meile | 8–12 m |
| Wohnraster, Feld mit Bunker, Hörma und Söhne mit Kesselhaus | 12–20 m |
| Schlachthof, Bahn | 18–22 m |
| Hang mit Steilstücken und Treppen | 22–32 m |
| Platte | 30–45 m |
| Stadtring | um 40 m |

Messung der Lage: folgt aus dem Generator. Die Messwerte von Entwurf 3 gelten nicht mehr.

## 7. Die sieben Viertel

| Viertel | Schicht | Benannte | Straßenmuster | Häuser | Pflicht-Orte |
|---|---|---|---|---|---|
| Platte | arm | 292 | Magistrale, wenige weite Straßen, Wege | Riegel um Höfe, Hochhausgruppen (P1–P10) | Kiosk, Kaufhalle, Schule und Kita, Bolzplatz, Basketballplatz, Kneipe, Jugendtreff, Park, Station, Bäckerei-Filiale; Zuhause der Kiezgrößen |
| Mitte | einfach | 214 | alter Kern krumm, die Meile, nördlich Raster | Altbau mit Hinterhöfen, Baulücken | Rathaus mit kleinem Marktplatz, Kneipen, Club, Spielhalle, Imbiss, Bäckerei-Filialen, Klinik, Wache, Hehler, Anleger, Boxkeller, Tür des alten Türstehers; Revier der Kiezgrößen |
| Ostkreuz | einfach | 158 | um den Bahnhof | Altbau, Nachkriegszeilen | Umsteigebahnhof, Taxistand, Kneipe, Imbiss, Friseur, Bäckerei-Filiale, Kampfsportschule, Baumarkt |
| Kanalviertel | einfach | 180 | lange Straßen am Wasser, die Schräge | Altbau, bessere Häuser am Wasser, Siedlung der 20er (P9) | Uferweg, Café, Bäckerei-Filiale, Trödel, Mixtape-Laden, Fischhafen, Ringerverein, Skaterplatz |
| Feld | arm | 56 | Trampelpfade | Bunker, besetzte Häuserzeile, Buden | Schwarzmarkt, Festplatz, Schrottplatz, Proberaum |
| Hörma und Söhne (Platzhalter) | – | 0 (nur der Spieler) | eine Zufahrt, alte Werkstraßen, Pfade | Kesselhaus als Einzelstück, verfallene Mauern und Hallenreste, viel Grün | Kesselhaus mit Garten, Torbogen, Schornstein |
| Hafenrand und Schlachthof | – | 0 (nur Arbeit) | Hallenreihen, Kai | Speicher, Hallen | Abschlepp-Werkstatt, Lackierer, Schrottpresse, Autohändler, Tankstelle, Hafenkneipe, Platz der Korbfreunde unter der Hochbahn; Revier der Hafenleute |

Überall: Currywurst-Stände an Kreuzungen, Haltestellen, Markt, Kneipen, Hafen; Sportplätze je Wohnzone. Die Zuordnung einzelner Orte zu Vierteln ist ein Vorschlag von Claude und wird am Plan abgenommen.

## 8. Was aus der heutigen Karte wird
Karte 2 wird frisch erzeugt; von der heutigen Karte (512 Felder) wird nichts übernommen außer Generator und Prüfer als Grundlage. Alte Stadt, Kiez-Probe und Level-Editor werden mit dem neuen Motor herausgenommen (Entscheidung „Rausnehmen").

## 9. Offen
- Abnahme der Lage am Plan aus dem Generator (Viertel, Ostkreuz, Lage von Hörma und Söhne).
- Namen der Viertel, Ecken, des Stroms, der Stationen.
- Zuordnung der besonderen Orte zu Vierteln.
