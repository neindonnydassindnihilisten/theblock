# THE BLOCK – Bauzettel „Karte V1“ (13.11.2026, 19:50) – zum Okay, noch nichts gebaut

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Erste komplette Fassung der Welt auf Karte 2 (13.11.), nicht gebaut. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Auftrag (19:37):** „Deshalb würde ich jetzt einfach eine erste Version der kompletten Map fertigstellen, damit man langsam testen kann.“ Antworten des Projektinhabers auf die Rückfragen (19:38–19:45) stehen in Abschnitt 1.
**Ziel:** Eine erste komplette Fassung der Welt, in der man herumlaufen und fahren kann und merkt, was der Karte fürs Spiel fehlt. Kein Feinschliff.

## 1. Was entschieden ist
| Frage | Antwort des Projektinhabers |
|---|---|
| Inhalt | Boden fertig · Grün und Grenzen · Eingänge und Läden · Straßenleben · Licht und Nacht · Kesselhaus fertig · Autos gezeichnet |
| fal-Bilder | Rahmen rund 45; jedes Bild wird trotzdem einzeln mit Beschreibung abgefragt (Regel 4) |
| Fehler unterwegs | nur Blocker sofort (festhängen, durchfallen, nicht weiterkommen); alles andere auf die Befundliste (Abschnitt 8) |
| Karte | Entwurf 15 gesperrt (19:45) – fester Stand für V1 |
| Lieferung | ein Bauzettel, eine Lieferung |
| Läden | Claude schlägt je Viertel eine Liste vor (Art, Name, Marke), der Projektinhaber entscheidet, bevor ein Bild entsteht |
| Tageszeit | Uhr läuft, ein Tag = 48 Minuten; Taste zum Vorspulen |
| Grün | gemischt nach Viertel: Mitte und Kanalviertel gepflegt, Platte und Werk verwildert, Brachen mit Gestrüpp, Hafen fast kahl |
| Geparkte Autos | mittel, nach Viertel: Platte und Mitte voll, Werk und Hafen wenig |
| Autos | echte Modelle der Zeit als Vorbild, ohne Logos, eigene Namen |

## 1a. Designgrundlagen – gelten für jedes Stück (Hinweis des Projektinhabers, 19:45: „Nicht Inspirationen und World Bible vergessen“)
**Pflicht-Leseliste vor dem Bau und vor jedem Bildauftrag** (über `quellencheck.py`; heute gelesen: `stil.md`, Asset-Katalog und Abnahmeliste in `weltaufbau.md`, Läden und Sonderbauten in `architektur.md`, Messlatte in `vorbilder.md`; **noch nicht in dieser Runde gelesen:** die Bible im Wortlaut, `viertel.md`, `marken.md`, `zaeune-durchgaenge.md`, `geschichte.md`):
| Quelle | Was sie für V1 festlegt |
|---|---|
| `stil.md` (final) + neun Referenzbilder + Bible Teil I | German 90s Underground, Bleistift und Buntstift, gedeckte Palette, kräftige Akzente nur an Schildern, Reklame, Graffiti; Vermeiden-Liste; Bild 1 Welt von oben, Bild 3 Autos, Bild 4 Straße nachts, Bild 6 Ort und Zeit |
| Bible Teil III–IV (12–20) | Straßenraum, Street Furniture, Graffiti und Werbung, Vegetation, Licht und Wetter, Fahrzeuge |
| Bible 21–25 | Umgebung erzählt Geschichten; Prüffragen der Qualitätskontrolle (deutsche 90er erkennbar, für 1996 plausibel, passt zum Viertel, unterscheidet sich von den anderen Vierteln, spielbar und lesbar) – sie gehören zu „Fertig, wenn“ |
| `viertel.md` Punkte 6–9, 11 | je Viertel: Läden, Möbel, Vegetation, Schilder, Tag- und Nachtstimmung |
| `weltaufbau.md` 7 | Asset-Katalog A–P: Laternenform je Viertel (Peitschenlaterne Platte, alte Form im Kern, hohe Masten am Hafen), Zaunarten, Bäume (Linde, Kastanie, Birke), Hofmöbel |
| `zaeune-durchgaenge.md` | was sperrt, was offen ist, wo Durchgänge liegen |
| `architektur.md` 4 und 5·1, `marken.md` | Ketten mit einer Front je Marke; Supermärkte „Penner“, „Alda“, „E'DICKER“, „SHNIDL“ nach Viertel und Schicht; gesetzte Namen |
| `vorbilder.md` | Messlatte GTA und Red Dead: Die Welt soll später Leben tragen – Plätze, Bänke, Kioske, Höfe so setzen, dass dort später Figuren etwas tun können |
| `geschichte.md` | Kesselhaus und Weg Bahnhof → Kesselhaus |

**Bezüge zu GTA und den Studien** (Hinweis des Projektinhabers, 19:57; gelesen am 13.11., 19:58: `zaeune-durchgaenge.md` Abschnitte 4 und 7, `re3-studie.md` Abschnitte 10, 18, 25, 31, 32, 37 und Teil B, `gta2-studie.md` Abschnitt 4). Was daraus in V1 gilt:
| Stück | Regel aus den Studien | Quelle |
|---|---|---|
| 2 Grenzen | Vier Klassen A Sperre, B Hürde, C Kante, D offen; Klasse A nur, wo Gelände oder Staatsmacht sperrt. **Kein Zaun ohne Grund.** Sperren stehen in kurzen Gruppen an einer Stelle (Einfahrt, Hof, Kurve), nicht als Band um Blöcke. Kein Riegel länger als 100–200 m ohne Durchlass. Ein Durchgang ist ein Objekt mit Zustand (offen, zu), kein Loch. Jeder Hof zu Fuß erreichbar; große Höfe zwei Zugänge | Zaun-Studie 4.1–4.3, 7.2, 7.7 |
| 2 Grün | Bäume sind die Masse der Dekoration (GTA III: 198 bis 1.103 je Gebiet). Kleinzeug nach Flächenregel: Fläche je Objekt, Mindestabstand, Drehung, Größenspanne (San Andreas: Schutt auf Brache eines je 4–5 m², Büsche am Rand eines je 20–33 m²) | Zaun-Studie 7.3, 7.6; re3 37 |
| 4 Straßenleben | Masse sind Bäume, Schilder, Laternen. **Müll, Bänke, Telefone selten und gezielt** (je Gebiet 30–60), nur wo ein Ort sie begründet (Haltestelle, Platz, Eingang, Kiosk). Laternen alle 15–21 m. Jedes Viertel hat Dinge, die es nur dort gibt | Zaun-Studie 4.4, 7.2, 7.3 |
| 4 alle Dinge | Jedes Ding bekommt in den Daten eine Physik-Klasse (fliegt weg, knickt um, steht fest) und „kletterbar ja/nein“ – in V1 nur als Angabe, das Verhalten kommt mit dem Fahren | Zaun-Studie 7.4, 7.5 |
| 4 Plätze | Bank, Haltestelle, Imbissstand, Geldautomat, Kiosk sind später Anziehungspunkte für Figuren (Vice City). V1 legt sie als Liste mit Ort und Art in die Welt-Daten, damit die Bevölkerung sie später findet | re3 Teil B |
| 5 Licht | Tageszeit als Tabelle: je Stunde Lichtfarbe, Himmelsfarben, Nebel, Sichtweite. Fenster hell von 19 Uhr bis 3 oder 4 Uhr; Leuchtreklame mit Tag- und Nachtfassung. **Fensterlicht nie nach Raster raten** – nur aus gemalten Nachtfassungen oder markierten Fenstern (offener Punkt E-W2) | re3 10, 25, 32 |
| 3 Läden | Eingang als Daten mit Öffnungszeiten; Filialen einer Kette teilen ein Grundbild | re3 18, 37 |
| 7 Autos | Jedes Fahrzeug hat Klasse und Häufigkeit; Farbtabelle mit erlaubten Farben je Wagen (`daten/fahrzeuge.json`, Farben 1990–1995). Geparkte Autos nach Schicht des Viertels | re3 32 |
| alle | Zwei Detailstufen und Sichtweite je Ding (Kleinkram 100 m, Mittel 220 m): Kleinteile werden nur nah gezeichnet – das hält die Bildrate | re3 10, 25 |
| alle | Bilder nur gerade von vorn und gerade von oben | gta2 4 |
Diese Zahlen sind Vergleich und Maßstab; wo sie unserer Welt widersprechen, gilt unsere Welt (Zaun-Studie 7).

**Entschieden am 13.11., 19:54** (drei Stellen, an denen frühere Entscheidungen und dieser Bauzettel nicht zusammenpassten):
1. **Läden:** „Einverstanden“ – in V1 eine Front je Ladenart plus eigenes Schild je Laden; das eigene Design je Laden (Entscheidung 12.11., 4:33) kommt nach V1.
2. **Karoblock:** „Erstmal ohne.“ Das Karo ist eine Einstellung im Motor (Fassung C1 der Karo-Probe) und kann später darübergelegt werden, ohne ein Bild neu zu erzeugen.
3. **Regen und nasses Pflaster:** nicht in V1 – „Das ist ok“.

## 2. Was gebaut wird
| Nr. | Stück | Inhalt | Bilder (Schätzung) |
|---|---|---|---|
| 1 | **Boden fertig** | Wasser je Gewässer waagerecht mit Ufer; Türen ohne Stufe (heute 157 Eingänge über 1 m); Plätze und Höfe eben, wo es ohne Kartenänderung geht | 0 |
| 2 | **Grün und Grenzen** | Bäume, Hecken, Gestrüpp, Zäune und Mauern um Grundstücke und Höfe mit Durchgängen nach `zaeune-durchgaenge.md`; Dichte und Zustand je Viertel | 4–6 |
| 3 | **Eingänge und Läden** | Tür an jedem Eingang der Karte; Ladenfront im Erdgeschoss je Ladenart, Schild mit eigener Marke; Liste je Viertel vorab zum Entscheiden | rund 14 |
| 4 | **Straßenleben** | Laternen, Schilder, Bänke, Mülltonnen, Haltestellen ergänzt; geparkte Autos auf Parkstreifen und Parkplätzen | 2–4 |
| 5 | **Licht und Nacht** | laufende Uhr (48 Min.), Himmel und Licht für Tag, Abend, Nacht; Laternen und Fenster leuchten | rund 6 |
| 6 | **Kesselhaus** | vier Seiten, Dach, Außentreppe begehbar, Schornstein, Tor | 6–8 |
| 7 | **Autos gezeichnet** | je Wagenklasse ein Blatt (Seite, Front, Heck, oben); Verkehr und geparkte Autos nutzen sie | 8–10 |
| | **Summe** | | **40–48** |

**Reihenfolge innen:** 1 → 2 → 4 → 3 → 6 → 7 → 5. Stücke ohne Bilder zuerst; die Ladenliste und die Bildbeschreibungen frage ich gesammelt, damit du nicht für jedes Stück einzeln warten musst.

## 3. Was kann unbemerkt falsch sein – und womit messen wir es? (Werkzeuge vor dem Bau)
| Stück | Was kann unbemerkt falsch sein | Messung | Werkzeug |
|---|---|---|---|
| 1 | Wasser doch schief; Ufer wird Sturzkante; Tür versinkt oder schwebt | Höhenspanne je Gewässer; Sturzkarte A/E am Ufer; Stufe je Eingang | vorhanden: `pruef_welt_karte.py`, `pruef_sturz.py` |
| 2 | Zaun sperrt eine Tür, einen Durchgang oder eine Straße; Hof ohne Zugang; Baum auf Fahrbahn oder Gehwegmitte | Erreichbarkeit: von der Straße zu jeder Tür und in jeden Hof, den die Studie offen will; Objekte auf Fahrbahn = 0 | **neu:** `pruef_wege.py` (Füllsuche über das Sperrraster) |
| 3 | Tür nicht dort, wo die Karte den Eingang hat; Laden ohne Front; Marke im falschen Viertel | je Eingang eine Tür im Abstand unter 0,5 m; je Laden eine Front; Marke gegen die beschlossene Liste | **neu:** Abschnitt in `pruef_masse.py` |
| 4 | Laterne oder Tonne versperrt den Gehweg; geparktes Auto steht in der Spur oder auf dem Zebrastreifen | freie Gehwegbreite mindestens 1,2 m; geparkte Autos gegen Spurnetz und Markierungen | **neu:** in `pruef_wege.py`; Autos in `pruef_welt_karte.py` |
| 5 | Nacht kostet Bildrate; Uhr läuft bei schwacher Bildrate falsch | Zeit je Bild Tag gegen Nacht (bei dir); Uhr nach fester Zahl Rechenschritte | Test `welt-uhr.cjs` (**neu**) |
| 6 | Treppe nicht begehbar oder Sturzkante ohne Geländer; Körper schwebt | Lauf die Treppe hoch im Test; Sturzkarte am Kesselhaus; K2 | `rohbau-kesselhaus.cjs` erweitert |
| 7 | Bild größer oder kleiner als die Kollisionsform; Datei zu groß | Maße je Wagen gegen `daten/fahrzeuge.json`; Dateigröße | **neu:** Abschnitt in `pruef_masse.py` |
| alle | Bildrate bricht ein (viele neue Objekte) | Zahl der Körper und Zeichenaufrufe vorher/nachher; flüssig prüft der Projektinhaber | Messzeile im Bau |

**Ausgangswert** vor dem Bau: ein voller Sammellauf und die Bildrunde auf dem heutigen Stand (der Sammellauf von 18:55 gilt: 10 von 10; Bildrunde fehlt noch).
**Prüfen unterwegs** nach Regel 19:21: je Stück Schnellprüfung; voller Sammellauf und Bildrunde einmal am Ende.

## 4. Was nicht gebaut wird
- Kein Gameplay: keine Aufträge, keine Polizei, keine echte Bevölkerung, kein fertiges Fahren (Grundform bleibt).
- Kein Fundament des Motors (fester Spielschritt, Datenschicht) – außer der Uhr, die als Erstes darauf umzieht, wenn das Fundament kommt.
- Keine Innenräume, keine betretbaren Läden.
- Keine Viertel im Detail (Abnahmelisten aus `weltaufbau.md`), keine Fassaden-Varianten gegen Wiederholung.
- Keine Änderung an der Karte selbst. Fällt beim Bau auf, dass die Karte etwas braucht (siehe Abschnitt 6), frage ich.

## 5. Bilder
Rahmen 45. Höchstens drei Versuche je Bild, Selbstprüfung vor dem Zeigen, eigene Marken, keine echten Logos, keine echten Personen. Danach `python3 tools/originale.py`.

## 6. Grenzen und Risiken
- **Die Karte kennt weder Zäune noch Bäume** (nachgesehen: keine Felder dafür in `block.json`). Grün und Zäune erzeugt das Welt-Werkzeug nach Regeln aus Grundstücken, Höfen und Vierteln – fest und wiederholbar, aber nicht im Karteneditor änderbar. Sollen sie später in die Karte, ist das eine Kartenrunde.
- **Eine Lieferung für sieben Stücke** heißt: Du siehst lange nichts. Fehler in Stück 1 merkst du erst am Ende. Ich schicke deshalb Zwischenbilder, wenn ein Stück steht – ohne dass du etwas abnehmen musst.
- **Dateigröße:** Heute 6,9 MB. 45 Bilder mehr bringen die Datei auf geschätzt 15–20 MB (nicht gemessen).
- **Bildrate:** Mehrere tausend neue Objekte. Hier ohne Grafikkarte nicht messbar; ich zähle Körper und Zeichenaufrufe und halte die Objekte in Sammelkörpern.
- **Nacht ohne Schatten:** Licht aus Laternen und Fenstern als Leuchten und Farbstimmung, keine geworfenen Schatten.
- **Türen ohne Stufe** können an steilen Hängen heißen: Sockel oder kleine Treppe vor dem Haus statt ebenem Eingang.
- **Offen bleibt** der Buckel am Ring Ost (Befundliste).

## 7. Fertig, wenn
1. Wasser: Höhenspanne je Gewässer unter 5 cm; kein Eingang mit über 0,35 m Stufe ohne Treppe.
2. Jede Tür der Karte und jeder offene Hof ist von der Straße erreichbar (Füllsuche: 100 %); kein Objekt auf einer Fahrbahn.
3. Jeder Laden der Karte hat eine Front mit Marke aus der beschlossenen Liste.
4. Uhr läuft: 48 Minuten je Tag, Tag, Abend und Nacht sichtbar verschieden; Laternen an bei Nacht.
5. Kesselhaus: Treppe im Test begehbar, Sturzkarte dort ohne A und D.
6. Verkehr und geparkte Autos zeigen gezeichnete Wagen; Maße stimmen mit der Tabelle.
7. Die Prüffragen der Bible (Abschnitt 25) sind je Stück mit Ja beantwortet, belegt mit der Bildrunde.
7a. Voller Sammellauf ohne Fehler, Maßvergleich ohne „falsch“, Bildrunde vorher/nachher liegt vor.
8. Du kannst vom Bahnhof zum Kesselhaus und zum Hafen laufen und fahren, ohne festzuhängen.

## 8. Befundliste (wird nicht sofort behoben)
| Befund | Ort | Stand |
|---|---|---|
| Buckel am Anfang der Brücke Ring Ost | Feld 677,33 | behoben 14.11., 00:48 – Ursache: Höhe in Dezimetern gespeichert (jetzt Zentimeter) |
| G: 185 Stellen mit Buckel oder Kante, 172 an Kreuzungen | ganze Karte | offen |
| 13 Stellen G auf Strecken, größte 0,4 m (Kaistraße Ost) | 714,552 u. a. | Ursache nicht geprüft |
| 1 Übergang | 240,352 | nächste Kartenrunde |
| Ufermauer am Ostende der Kanalbrücke: Spalt an der Ecke zwischen Mauer und Gehweg (gemeldet 22:10, Bodenstreifen behoben) | 140,427 | offen – Sprungpunkt „Test: Kanalbrücke Ostende“ |
| W2: 3 geschlossene Höfe ohne Zugang (360, 94, 61 m²) | 301,399 · 411,482 · 333,480 | mit Stück 2 (Durchgänge) |
| W3: ein Wartehäuschen steht auf der Fahrbahn | 290,517 | mit Stück 4 |
| Marktplatz: 1 m Stufe zur Straße im Norden und im Süden (Platz waagerecht auf 4 % Gefälle; Regel „Plätze eben“) – ebenso Basketballplatz 0,7 m, Parkplatz 0,6 m | 385,496 · 385,512 | behoben 23:45 (Plätze am Hang, Sportplätze mit Mauer; H = 0) |
| I: Kai- und Uferkante ohne Mauer | 228,606 · 135,290 · 268,608 u. a. | behoben 14.11. (Kaikante); Rest 14 Schritte an 7 Stellen, 0,4–0,6 m | zur Kante eben) |
| Hanghäuser: an 126 Häusern liegt der Boden irgendwo über 1 m über dem Fußboden | ganze Karte | offen – Abgraben versucht und zurückgenommen (Gräben); Generator, Bauzettel B |
| E: 29 Schritte steiler als 1 : 1,5 am Ufer (vorher 7) | am Wasser | offen |
| F: Stufe auf Hof/Platz 0,3–1 m (seit 23:45: 7.463; Plätze über 0,5 m jetzt eigene Fehlerart H) | Höfe | offen – größte Stellen noch ansehen (Regel 23:39) |
| A: Sturz 1,6 m am Ende der Schräge (seit Widerlager 22:52) | 134,316 | behoben 23:22 (Hinterfüllung) |
| Graben (Loch) seitlich hinter 7 Brückenenden, bis 6 m tief (gemeldet 23:15) | Kaistraße, Schräge, Kanalbrücke | behoben 23:22, Prüfung K7 = 0 |
| Aufgefüllte Wasserfelder am Widerlager zeigen Sand, nicht begehbar | 7 Brückenenden | behoben 14.11. (werden Gehweg) |
| Unsichtbare Wand auf der Brücke (Mauern unter der Platte mit Kollision) | Kaistraße West u. a., 44 Körper | behoben 00:13 (K8 = 0) |
| Mauern unter Brückenplatten | Brückenenden | behoben 14.11. – keine Mauerstücke mehr, Kanten im Boden, Kollision mit Höhe |
| Hof am Ufer der Schräge uneben, Treppe aus 3-m-Mauerstücken | 135,300 | behoben 14.11. (Höfe eben, keine Mauerstücke) |
| P1d: 468 Bildpunkte Ufer ohne Wasserspiegel an den Enden der Schräge | 134,316 u. a. | offen |
| W2: Flächen unter Brücken als Inseln (seit 23:22: 3 Inseln, 515 m²) | unter Brücken | offen – meist gewollt (nicht begehbar), Prüfung soll sie ausnehmen |
| Brücken schräg zum Raster (Geländer gegen gerades Ufer) | Kanalbrücke, Kaistraße, Schräge | Entscheidung 23:15: erst Generator wellenfrei umbauen (Bauzettel folgt) |
| Passanten stecken in Brückenplatten (D) | alle Brücken | behoben 14.11. |
| Türrichtung (ax, ay) der Karte passt an 7 Läden nicht zur Wand des Türfelds (z. B. Haus 242, 249, 651, 929) – Dachfirst richtet sich nach ax, ay | Mitte, Ostkreuz, Kanalviertel | offen – Generator |
| Ladenschrift: eine Platzhalter-Schrift für alle | alle Läden | erledigt 14.11., 00:22 (angelehnt an die Vorbilder) |

## 9. Stand der Stücke
### Stück 1 – Boden fertig (13.11., 21:00)
- **Wasser:** je Gewässer ein waagerechter Spiegel als eigene Fläche im Motor (alle sechs Gewässer auf 0,0 m), Grund 1 m darunter, am Ufer 0,35 m; auf dem Boden unter Wasserfeldern Ufer statt Wasserbild. Gemaltes Wasser bleibt nicht begehbar.
- **Türen:** Liegt der Fußboden der Karte mehr als 0,35 m über oder unter dem Boden vor der Tür, folgt er dem Boden vor der Tür (+15 cm Stufe) – 537 Häuser; die Karte bleibt unverändert, der Maßvergleich M1 kennt die Regel. Kesselhaus ausgenommen.
- **Plätze:** alle 42 Plätze der Karte (Sport, Parken, Spiel, Lager, Markt, Fest) waagerecht auf dem Median des Geländes.
- **Messung vorher → nachher:** P1 Wasser schief 5 von 6 → 0 (alte Messung war falsch, siehe F31) · P5b Türen mit Stufe über 1 m 157 → über 0,35 m 0 · P4 Plätze 10 → 1 · Sturzkarte A 5 → 5, E 6 → 29 (Ufer), F 7.221 → 7.697 · K2 0 schweben · Maßvergleich alle ok · W1 0 Türen unerreichbar.
### Stück 3 – Eingänge und Läden (13.11., 23:02)
- 13 Fronten erzeugt und geprüft; 86 Läden mit Front und Name, 7 Sonderbauten mit Schild (siehe entscheidungen 23:02). Prüfung M9: 0 Fehler.
- Offen in Stück 3: Eingänge der Wohnhäuser (Treppen, Türen) – nicht Teil der 13 Bilder.
| C: Brückenplatte endet seitlich am Ende 0,3–0,4 m über der Straße daneben (seit die Flügelmauern weg sind) | 7 Brückenenden | offen – klein |
| G: Kanten an Kreuzungen (1.091 Schritte an 171 Stellen, bis 0,5 m) | Kreuzungen | offen – Ursache nicht gesucht |
