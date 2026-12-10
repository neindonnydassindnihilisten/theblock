<!-- Kopie des Docs https://claude.ai/artifact/6FS5sAzh5hTSH8UPvoQT15, Stand 10.12.2026 nach Linienplan Fassung 2 (22:31 MEZ). Maßgeblich ist das Doc. -->
# THE BLOCK – Bauzettel Karte (Stufe 1, Kartenrunde)

Dec 10, 2026 · @Dudel

Die Karte wird in dieser Runde genau einmal angefasst: alle nachgetragenen Bauten, Orte, Läden und Arbeitsplätze aus B1-K1 bis B1-K3 auf einmal. Entwurf, wartet auf Dudels Freigabe; gebaut wird erst danach.

## Abgleich vor dem Bau (B1-P1)

Geprüft am 10.12. gegen den Gesamtplan, die Bauliste Stufe 1 und die Kartendaten des Fundaments (Zweig des Fundaments, `art/karte3/lage.json`, `stadt-haeuser/haeuser.json`, `laeden.json`, `wirtschaft.json`). Eine Zahl im Plan stimmt nicht mit der Karte überein (Läden im Bahnhofsviertel).

| Bauliste | Plan sagt | Karte heute (nachgezählt) | Befund |
| --- | --- | --- | --- |
| B1-K1 zweite Pfarrkirche | beschlossen 15.11. (V2) | fehlt, keine Sonderfläche | wie im Plan |
| B1-K1 Hochbunker | Wahrzeichen | nur ein Ortspunkt (150, 1200) in der Brache | wie im Plan |
| B1-K1 Stellwerk, besetzte Zeile | beschlossen | nur ein Satz im Gebietstext | wie im Plan |
| B1-K1b Wache | 1, Bahnhofsviertel | nur ein Ortspunkt, kein Bau | Wache ist nicht in K1b genannt; Vorschlag unten |
| B1-K1b Feuerwache, Rettungswache, Betriebshof, Taxistände | fehlen | fehlen | wie im Plan |
| B1-K1c Läden Bahnhofsviertel | heute 33 | **20** (davon 3 leer) | **Plan falsch, Karte hat 20** |
| B1-K1c Arbeitsplätze | 5 746 | 5 746 | stimmt |
| B1-K1c Bewohner | 117 000 | 116 992 | stimmt |
| B1-K1d Spielbank, Trabrennbahn, Taxizentrale, Lackierer, Tuner, Praxis, Bastler | fehlen | fehlen (0 in `wirtschaft.json`) | wie im Plan |
| B1-K1d Spielhalle, Wettbüro, Fitness, Mixtape, Schrottplatz, Baumarkt | je 1–2 | je 1–2 | stimmt |
| B1-K2 Fachwerk | knapp die Hälfte | 574 von 1 274 Vorderhäusern der Altstadt (45 %) | Anteil stimmt; Lage (Nebengassen statt Markt) noch nicht gemessen |
| B1-K3 Zustand je Haus | vier Stufen | kein Feld in den Hausdaten | kommt neu |

Dazu: Die Brache hat heute 0 Bewohner und 4 Bauten (Fitness, Schrottplatz, Supermarkt, Currywurst-Bude). Am Ortspunkt des Hochbunkers steht 45 m daneben der Schrottplatz.

## Was in die Karte kommt

Vierzehn Bauten und vier Arten von Orten. Die Nummern stehen auf dem Lageplan `4-stadt-und-optik/kartenrunde-stufe1/vorschlag-lage.png` im Projektordner. Jede Lage ist ein Vorschlag; das genaue Grundstück wählt der Bau nach der Regel „lieber weniger Häuser mit Innenhof als unlogischer Stadtbau“: ein ganzes Grundstück oder ein ganzer Blockteil, nie ein Bau quer über Grenzen.

| Nr. | Bau | Lage (Vorschlag) | Größe (Vorschlag) | Vorbild (Vorschlag) |
| --- | --- | --- | --- | --- |
| 1 | Zweite Pfarrkirche mit Kirchhof | westliche Altstadt am Westtor, ein Block | 70 × 25 m Kirche, Kirchhof ringsum, Block etwa 90 × 60 m | Backsteingotik einer Hansestadt (St. Jakobi Stralsund, St. Nikolai Wismar) |
| 2 | Hochbunker | Brache, direkt westlich der Werksmauer, damit er mit dem Schornstein zusammen die Silhouette macht | 30 × 30 m, 22 m hoch | rechteckiger Hochbunker der 40er in einer Hafenstadt, Beton mit Wetterflecken |
| 3 | Stellwerk | Bahndamm am Westkopf des Bahnhofs | 8 × 18 m, drei Geschosse | Backstein-Stellwerk der Reichsbahn mit verglaster Kanzel |
| 4 | Besetzte Zeile | Südrand der Brache zur Meile hin, an einer Straße | 5 Altbauhäuser in einer Reihe, etwa 70 m Front, Hof dahinter | besetzte Gründerzeitzeile Anfang der 90er (wie Berlin Mainzer Straße 1990, Leipzig-Connewitz) |
| 5 | Feuerwache (Hauptwache) | Bahnhofsviertel an einer Hauptstraße, mittig in der Karte | 50 × 40 m mit Hof, 4 Tore, Schlauchturm | Gründerzeit-Feuerwache mit Turm |
| 6 | Rettungswache | am Südrand des Krankenhauses | 20 × 15 m, 2 Stellplätze | Flachbau der 80er am Krankenhaus |
| 7 | Betriebshof Bus und Bahn | Gewerbe am Güterbahnhof | 120 × 60 m: Halle, Werkstatt, Abstellfläche | Straßenbahnhof und Busdepot eines Ost-Verkehrsbetriebs |
| 8 | Taxizentrale | Bahnhofsviertel nähe Bahnhof | Büro im Erdgeschoss, Hof mit 6 Stellplätzen | Funktaxi-Zentrale in einem Altbau mit Hofeinfahrt |
| 9 | Spielbank | Stadthafen in einem Speicher am Kai | ein Speicher, etwa 25 × 40 m | Spielbank in einem umgebauten Hafenspeicher |
| 10 | Trabrennbahn | Feldrand West | Ovalbahn 1 000 m, gesamt etwa 420 × 170 m, Tribüne, Ställe | Trabrennbahn der DDR-Zeit mit Holztribüne (wie Berlin-Karlshorst, kleiner) |
| 11 | Lackierer | Gewerbe am Güterbahnhof | Halle 20 × 30 m mit Tor | Hinterhof-Lackiererei |
| 12 | Tuner | Hafen West | Halle mit Tor | Schrauberhalle |
| 13 | Bastler | Brache | Bretterbude (Bausatz 13 der Leitlinie) | Bude mit Wellblech, Pappschild, Kabeln |
| 14 | Praxis (heilen) | Hinterhof an der Meile | Praxis im Erdgeschoss, kein eigener Bau | Hinterhof-Praxis |

| Orte | Zahl (Vorschlag) | Lage (Vorschlag) |
| --- | --- | --- |
| Taxistände | 5 | Bahnhofsvorplatz, Markt, Krankenhaus, Meile, Endstelle |
| Haltestellen | etwa 45 | an Haupt- und Sammelstraßen, etwa alle 400 m, sodass fast jede Haustür höchstens 400 m bis zum Halt hat |
| Telefonzellen | etwa 230 | Regel wie bisher: an Gehweg-Knoten mit Bordsteinplatz bis 40 m, Pflicht an Post, Markt und Bahnhof |
| Baustellen | 10 | Altstadt 3 (Sanierung mit Gerüst), Bahnhofsviertel 1, Ostvorstadt 2, Nordvorstadt 2, Gewerbe 1 (Neubau), Kai 1 (Straße) |

Dazu, ohne neue Bauten:

- **Wache:** bleibt im Bahnhofsviertel; bekommt ein eigenes Grundstück mit Hof statt nur eines Ortspunkts (Frage, weil K1b sie nicht nennt).
- **Läden im Bahnhofsviertel** (B1-K1c): von 20 auf die Zahl aus der Frage unten, in Erdgeschossen an Bahnhofstraße und Vorplatz.
- **Arbeitsplätze** (B1-K1c): von 5 746 auf die Zahl aus der Frage unten, verteilt nach Regel auf Büros in Obergeschossen, Hafen, Gewerbe, Krankenhaus, Schulen, Verwaltung und die neuen Bauten.
- **Fachwerk** (B1-K2): Anteil bleibt 45 %, aber Fachwerk wandert in die Nebengassen; Häuser an Markt und Hauptstraßen werden massive Giebelhäuser (Tausch der Merkmale, kein neues Haus).
- **Zustand je Haus** (B1-K3): neues Feld mit vier Stufen nach S2c/S2d (Grundstufe je Gebiet, Streuung eine Stufe, frisch saniert nur einzeln am Markt). Sichtbar wird es erst mit den Auflagen im Gebäudesystem (B1-G9).

## Linien von Bus und Bahn

Dudel hat am 10.12. um 22:22 entschieden, die Linien gleich mitzuplanen (Frage 7). Fassung 2 (Dudel, 10.12., 22:31): alle Linien laufen am Bahnhof zusammen. Zwei Straßenbahnlinien und vier Buslinien mit festem Takt, nach Vorbild einer Ost-Hafenstadt um 1996 (B2-Ö1). Die Halte liegen etwa alle 420 m. Plan im Projektordner: `4-stadt-und-optik/kartenrunde-stufe1/vorschlag-linien-2.png`.

| Linie | Weg | Länge | Halte |
| --- | --- | --- | --- |
| T1 Straßenbahn | Endstelle Platte, Magistrale, Bahnhof, Nordtor, Wallring Ost, Oststraße bis zur Kaserne | 2,2 km | 6 |
| T2 Straßenbahn | Bahnhof, Bahnparallele, Kreisel, Wallring West, Kaistraße, Stadthafen mit Fähre, Teichgraben | 2,4 km | 7 |
| B1 Bus | Bahnhof, Nordstraße, Werkstraße durch die Brache, Meile, Hafenstraße, Hafen West | 2,5 km | 7 |
| B2 Bus | Platte West, Plattenstraße, Krankenhaus, Nordost-Chaussee, Güterstraße, Bahnparallele, Bahnhof | 2,9 km | 8 |
| B4 Bus (neu) | Bahnhof, Bahnparallele, Güterstraße, Ostvorstadt, Kaistraße Ost | 1,9 km | 5 |
| B3 Bus | Kleingärten West, Nordwest-Chaussee, Kreisel, Bahnhof | 1,4 km | 4 |

Zusammen sind das 37 Halte (der Bahnhof zählt je Linie einmal) statt der etwa 45 nach Regel. B2 und B4 teilen sich das Stück Bahnparallele und Güterstraße zwischen Bahnhof und Nordost-Chaussee. Die Straßenbahn fährt nur auf Straßen, die in `lage.json` schon „mit Straßenbahn“ heißen oder breite Hauptstraßen sind. Die Altstadt hat keine eigene Linie; sie ist über Wallring und Kaistraße höchstens etwa 400 m vom nächsten Halt entfernt (gemessen wird das im Bau). Der Betriebshof (Nr. 7) liegt an der Güterstraße, also an B2 und B4. Ein Gleis von T1 dorthin wird nicht gebaut, die Wagen setzen nur in den Daten ein und aus.

## Zahlen aus drei Quellen

Jede Zahl nennt Wirklichkeit 1996, GTA-Gefühl und Stadtsimulation (Regel 17:13). Wo sie sich widersprechen, steht der Vorschlag nach Spielgefühl in der letzten Spalte; Dudel entscheidet über die Karten.

| Was | Wirklichkeit 1996 | GTA-Gefühl | Stadtsimulation | Vorschlag |
| --- | --- | --- | --- | --- |
| Arbeitsplätze | 6,3 Mio. Erwerbstätige am Arbeitsort in den neuen Ländern und Berlin-Ost bei rund 15,5 Mio. Einwohnern (Einwohnerzahl aus dem Gedächtnis, nicht geprüft): etwa 41 je 100 Einwohner, also rund 48 000 für unsere 117 000 | Arbeitsplätze sieht man nicht, man sieht volle Straßen morgens und abends und belebte Gewerbegebiete | Jobs und Arbeitende werden ausgeglichen, sonst leeren sich Viertel | **24 000** (Hälfte in der Stadt, Hälfte Pendler, Frage 3): gut viermal so viel wie heute |
| Läden Bahnhofsviertel | heute 3 je 1 000 Bewohner mal Faktor 0,6 = Soll 23, gesetzt 20; Altstadt hat Faktor 2,0 | eine belebte Einkaufsstraße am Bahnhof mit Kiosk, Imbiss, Spielhalle, Hotel | Geschäftszonen an Hauptachsen, dicht beim Verkehrsknoten | **50** (Faktor etwa 1,3), an Bahnhofstraße und Vorplatz |
| Telefonzellen | 165 100 öffentliche Telefone 1994 (BT-Drs. 13/5262), 1 je etwa 490 Einwohner, also rund 230 | Zellen sind Auftragsorte und Taxi-Ruf, man soll eine schnell finden | Dienste nach Abdeckung, nicht nach Kopfzahl | **etwa 230**, Regel wie bisher |
| Haltestellen | Einzugsbereich 300 bis 500 m, ungern mehr als 800 m Fußweg (Sonnleitner 2014) | Bus und Bahn als bequemer Weg durch die Stadt, Halt immer in Sicht | Abdeckungsradius je Halt | **etwa 45**, alle 400 m an Haupt- und Sammelstraßen (Zahl aus der Straßenlänge geschätzt, nicht gemessen) |
| Feuerwache | Hilfsfrist 8 Minuten nach Alarm, 90 % der Einsätze (AGBF-Handreichung 2017); Berufsfeuerwehr ab 100 000 Einwohnern | eine Wache je Stadtteil, Löschzug rückt sichtbar aus | Abdeckungsradius je Wache | **1** Hauptwache: die Karte ist 2,3 km breit, eine mittige Wache erreicht alles in 8 Minuten |
| Rettungswache | Hilfsfrist in MV im Gesetz geregelt (Wert nicht geprüft) | Krankenwagen kommt schnell | Abdeckungsradius | **1** am Krankenhaus |
| Taxistände | an Bahnhof, Markt, Krankenhaus, Hotels | Taxi steht da, wo man ankommt | – | **5** |
| Baustellen | 1994 bis 1996 Bauboom Ost durch Sonderabschreibungen (Zahl je Stadt nicht gefunden) | Baustellen als Kletter- und Versteckorte | Baustellen als vorübergehender Zustand | **10** |
| Trabrennbahn | Rennbahnen 800 bis 1 000 m | eine Rennbahn als großer Ort am Stadtrand | – | **1 000 m** am Feldrand |

## Wie es in die Spieldatei kommt

Die Karte bekommt eine neue Datenschicht, der Stadtgenerator läuft nicht neu. Grund: Ein Neulauf der ganzen Kette verschiebt Grundstücke und Häuser in der ganzen Stadt, und die Häuser kommen ohnehin mit dem Gebäudesystem (G1 bis G11) neu.

1. **Eine Datei für die Runde:** `art/karte3/kartenrunde-s1.json`. Darin je Bau das Grundstück (aus `stand-l2.json`), die Nutzung, Größe und Vorbild; je Ort der Punkt; je Haus der Zustand und das Fachwerk-Merkmal; die neuen Läden und Arbeitsplätze. Das Gebäudesystem liest später genau diese Datei.
2. **Bauten im Spiel als Platzhalter-Kasten** wie heute Rathaus oder Kirche: Die Häuser auf dem gewählten Grundstück fallen weg, ein flacher Kasten in Größe und Höhe des Baus steht dort. Kein Haus wird neu erzeugt.
3. **Orte als einfache Marken:** Taxistand, Haltestelle, Telefonzelle, Baustelle als kleiner Pfosten oder Zaun in Platzhalterfarbe, auf dem Stadtplan (M) und mit Sprungpunkten „Test: Karte – …“ im Entwickler-Menü.
4. **Neue Läden** als Ladenachse im Erdgeschoss, so wie die Raster-Stadt heute Läden zeigt; geht das an einer Stelle nicht, bleibt dort eine Marke.
5. **Neue Spieldatei** aus der Fundament-Fassung, neuer Name `0-spielversionen/2026-12-1x-xxxx_kartenrunde-s1.html`; nichts wird überschrieben.

### Was nicht gebaut wird

- Keine Häuser neu, keine Fassaden, keine Innenräume, keine Bilder (0 fal-Bilder in dieser Runde).
- Keine Systeme: kein Taxi, kein Bus, keine Feuerwehr, keine Spielbank als Spiel. Die Orte sind nur da.
- Keine Linienführung von Bus und Bahn; die Haltestellen liegen an den Straßen, die Linien legt Stufe 2 darauf (Frage dazu unten).
- Keine neuen Straßen, keine Änderung an Gelände, Wasser, Bahn.
- Keine Namen und Schilder: Namen sind Design und werden später gefragt.

## Erst messen

Das Prüfwerkzeug `tools/karte3/pruef_kartenrunde.py` wird vor dem Bau geschrieben und läuft zuerst am heutigen Stand (Ausgangswert). Was unbemerkt falsch sein kann und wie es gemessen wird:

| Was schiefgehen kann | Messung | Soll |
| --- | --- | --- |
| Ein Bau ragt über sein Grundstück, auf die Straße oder ins Wasser | Fläche des Kastens außerhalb des Grundstücks | 0 m² |
| Ein Haus außerhalb der gewählten Grundstücke ändert sich | Vergleich aller Körper vorher/nachher | nur die gewollten fehlen |
| Ein Bau hat keinen Zugang | Tor oder Tür am Gehweg-Netz | jeder Bau |
| Ein Ort liegt auf der Fahrbahn, im Haus oder im Wasser | Lage gegen Straßenraum und Körper | 0 |
| Zahlen weichen vom Beschluss ab | Zählung je Art und je Viertel | wie beschlossen |
| Arbeitsplätze landen in Wohnungen der Platte oder auf Grundstücken ohne Haus | Summe je Haus und Gebiet | Summe = Beschluss, Wohngebiete nur mit Läden |
| Zustand und Fachwerk weichen von S2c/S2d und S3 ab | Verteilung je Gebiet, Fachwerk an Markt und Hauptstraßen | wie beschlossen |
| Spieldatei lädt nicht oder die Figur fällt durch | Ladetest, Sturzkarte | ohne Fehler, Sturz 0 |

**Grenzen und Risiken:** Hier gibt es keine Grafikkarte; ob es flüssig läuft, prüft Dudel am Mac. Platzhalter-Kästen sehen grob aus, bis das Gebäudesystem kommt. Wo für einen Bau kein passendes Grundstück da ist, nehme ich das nächste passende und sage es. Geschätzt (nicht gemessen) 50 bis 90 Wohnhäuser fallen für die neuen Bauten weg; die Bewohnerzahl sinkt dadurch um eine Zahl, die der Bau misst und meldet.

**Fertig, wenn:** die Prüfung oben ohne Befund ist, die neue Spieldatei lädt, jeder Bau und jede Ortsart einen Sprungpunkt hat, und Dudel die Bilder der Bildrunde gesehen hat.

## Quellen

- **Gesamtplan** (Doc, Stand 10.12., 20:30): Bauliste Stufe 1 B1-K1 bis K3, B1-G7, B1-P1; Nachfragen 19 und 20; S2 bis S2d; S4-4; SP-2; Regel 17:13.
- **Regeln:** `docs/plan/stadtbau-regeln.md` V2 (Pfarrkirchen verteilt, Lübeck 5, Stralsund 3, Wismar 3); `viertel-karte3.md` (Brache, Bahngelände).
- **Kartendaten** (nachgezählt 10.12.): `art/karte3/lage.json`, `stadt-haeuser/haeuser.json`, `laeden.json`, `wirtschaft.json`.
- **Erfahrung:** `bauzettel-wachen-ab.md` (Telefonzellen 1 je 510, BT-Drs. 13/5262, Statista 4415), `bauzettel-versorgung-ab.md` (Haltestellen, Sonnleitner 2014), `bauzettel-taxi-gd.md` (zwei Stände), `auftrag-karten-betriebe-taxi-oepnv.md` (Taxizentrale, Betriebshof).
- **Wirklichkeit:** [AGBF-Handreichung Brandschutzbedarfsplanung 2017](https://www.staedtetag.de/files/dst/docs/Publikationen/Weitere-Publikationen/Archiv/qualitaetskriterien-brandschutzbedarfsplanung-handreichung-2017-agbf-bund.pdf) (8 Minuten, 90 %); [Thüringer Landesamt für Statistik, Aufsatz 02/1997](https://statistik.thueringen.de/analysen/Aufsatz-02a-1997.pdf) (6,3 Mio. Erwerbstätige neue Länder und Berlin-Ost 1996).
- **GTA-Studien:** `re3-studie.md`, `gta2-studie.md` (Dichte, Wege; für diese Runde nicht neu gelesen).

## Annahmen

- **A1** Die Datenschicht ändert keine Straße und kein Grundstück; nur Häuser auf den gewählten Grundstücken fallen weg. Prüfung: Vergleich aller Körper vorher/nachher.
- **A2** Die Einwohnerzahl der neuen Länder 1996 (15,5 Mio.) ist aus dem Gedächtnis. Prüfung: vor dem Bau eine Quelle suchen; die Arbeitsplatz-Zahl hängt nur grob daran.
- **A3** Die Raster-Stadt kann neue Läden als Ladenachse zeigen, wenn sie in `wirtschaft.json` und den Hausdaten stehen. Prüfung: Ladetest an drei neuen Läden.
- **A4** Für jeden der vierzehn Bauten gibt es in der vorgeschlagenen Gegend ein passendes Grundstück. Prüfung: Suche im Bau; fehlt eins, melde ich es.
- **A5** Die Hilfsfrist des Rettungsdienstes in MV ist nicht nachgesehen. Sie ändert den Vorschlag nicht, solange es eine Wache ist.

## Offene Fragen

Jede Frage kommt als Karte zum Antippen im Thread. Erst wenn alle beantwortet sind und die Antworten als nummerierte Zeilen in der Bauliste stehen, wird gebaut.

1. Weg: Datenschicht mit Platzhalter-Kästen oder ganze Kette neu? Entschieden 22:14: Datenschicht mit Platzhaltern.
2. Lage der vierzehn Bauten wie auf dem Lageplan? Entschieden 22:14: ja, wie im Plan.
3. Größe und Vorbild wie in der Tabelle? Entschieden 22:15: ja, wie in der Tabelle.
4. Arbeitsplätze: 12 000, 24 000 oder 48 000? Entschieden 22:22: 24 000.
5. Läden im Bahnhofsviertel: 35, 50 oder 70? Entschieden 22:22: 50.
6. Telefonzellen: etwa 230 oder etwa 120? Entschieden 22:22: etwa 230.
7. Haltestellen nach Regel oder Linien schon jetzt? Entschieden 22:22: Linien jetzt mitplanen.
8. Baustellen: 5, 10 oder 20? Entschieden 22:22: 10.
9. Wache: eigenes Grundstück mit Hof oder nur Ortspunkt? Entschieden 22:22: eigenes Grundstück.
10. Trabrennbahn: 1 000 m am Feldrand oder 800 m in der Brache? Entschieden 22:23: 1 000 m am Feldrand.
11. Platte größer? Von Dudel um 22:14 verworfen, die Platte bleibt.
12. Linien wie im Linienplan? Erste Fassung (34 Halte) um 22:24 angenommen; Dudel sah danach, dass B2 nicht am Bahnhof hält. Entschieden 22:31: Fassung 2, alle sechs Linien am Bahnhof, 37 Halte.
