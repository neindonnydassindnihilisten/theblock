# THE BLOCK – Systemcheck (13.11.2026, 10:30): Sind die Systeme richtig gebaut und aktuell?

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Systemcheck vom 13.11. an Karte 2. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

Anlass (10:11): „Lass uns nochmal checken ob die Systeme richtig gebaut sind und aktuell sind“ – dazu der erste Blick des Projektinhabers auf die Welt: läuft stabil; es stören große offene Flächen; kein Bahnhof?; manche Straßen leicht stufenförmig; Innenhof der Platte leer; das Kesselhaus-Grundstück hat Durchgänge zur Platte und keine Grenzen.
Es wurde **nichts gebaut**, nur nachgesehen. Jede Zeile nennt, womit geprüft wurde.

## 1. Kurz
- **Die Grundlage stimmt:** eine Karte, ein Rechenkern für den Verkehr, eine Höhenfunktion, eine Kollision; alle Prüfer und Tests bestehen.
- **Die Welt ist nur ein Ausschnitt der Karte:** Das Welt-Werkzeug liest 12 von 35 Feldern der Karte. Vier der sechs Beobachtungen kommen genau daher.
- **Drei Dinge der Nacht sind nicht nach dem beschlossenen Entwurf gebaut:** kein Aufbau in Kacheln, Boden aus Feldern statt aus Straßenlinien, Passanten ohne das Bevölkerungs-System.
- **Die Docs hängen hinterher:** Verbindungsplan und Gesamtplan kennen den neuen Motor nicht.

## 2. Was richtig und aktuell ist
| System | Befund | Geprüft mit |
|---|---|---|
| Karte 2 | Entwurf 13 gesperrt; Arbeitskarte und Preset Byte für Byte gleich | Dateivergleich |
| Kartenprüfer, Spurnetz-Regeln | 48 Regeln, 0 passen nicht; Spurnetz ohne Fehler | `tools/abnahme.py` |
| Spurnetz und Belegung | nach der Karte neu gebaut (Zeitstempel 3:01 und 3:36) | Dateizeiten |
| Verkehr, Rechenkern | derselbe Kern wie in der Messung, unverändert in der Welt; volle Messung bestanden | `bauen --voll`, eingebettete Datei |
| Höhe und Kollision | eine Höhenfunktion; Haus-Vieleck ist Bild und Kollision; 123.793 Felder frei, beide Autoläufe kommen an – im Rohbau und in der Welt | `test/welt-felder-autolauf.cjs`, `test/rohbau-1b.cjs` |
| Altes Spiel V55 | baut weiter (47 MB), Karte 1 unverändert | `node build.mjs`, Abnahme |
| Sicherung | git mit sechs Ständen der Nacht; Sicherungspaket | `git log` |
| Abnahme- und Quellen-Check | ohne Fehler | `tools/abnahme.py`, `tools/quellencheck.py` |

## 3. Deine Beobachtungen und ihre Ursache
| Beobachtung | Ursache | Steht es in der Karte? |
|---|---|---|
| **Kein Bahnhof** | Es gibt ihn: „Fernbahnhof Ostkreuz“, 132 × 30 m, 3 Geschosse. Er trägt die Fassade eines Geschäftshauses und ist deshalb nicht zu erkennen. Dasselbe gilt für alle 11 Sonderbauten (Rathaus, Polizeiwache, Klinik, Tankstelle, Club, vier Supermärkte, Autohändler, Fitnessstudio – berichtigt 13.11., 11:10: eine Schule ist nicht darunter; der Bahnhof selbst ist kein Sonderbau, sondern ein benanntes Haus). Die 7 Hochbahn-Stationen fehlen ganz. | ja (Haus 50, `sonderbauten`, `bahn.bhf`) – wird nicht gelesen |
| **Kesselhaus ohne Grenzen, Durchgänge zur Platte** | Die Karte hat 9 Mauerstücke am Werk (zusammen 397 m, 0,7–2,6 m hoch). Die Welt zeichnet keins davon. Dazu: Die Mauer ist nach Regel A27 absichtlich nur in Resten da („ein paar überwachsene Mauerreste“), die Lücken sind als Schleichwege gedacht. | ja (`werk.mauern`) – wird nicht gelesen |
| **Innenhof der Platte leer, große offene Flächen** | 38,7 % der Karte sind Wiese, 11,6 % Hof – und darauf steht nichts. Die Karte hat je eine Fläche für Park, Markt und Feld, 6 Wege, 20 Parkplätze, 25 Haltestellen, 14 Telefone; die Welt liest keins davon. (~~Berichtigt 13.11., 11:10: Bolzplätze stehen nur als drei Orts-Punkte in der Karte, nicht als Fläche.~~ Diese Berichtigung war selbst falsch – berichtigt 13.11., 12:55: 4 Bolzplätze, 4 Basketballplätze, Platz der Korbfreunde und Skaterplatz stehen als Rechtecke in `orte`; seit Lieferung 1 zeichnet die Welt sie.) **Bäume, Hecken, Zäune, Hofmöbel stehen gar nicht in der Karte** – dafür gibt es noch keine Regeln. | teils (`vec.park/wege/markt/feld`, `parkplaetze`, `obj`) – nicht gelesen; Rest fehlt |
| **Straßen leicht stufenförmig** | Der Boden wird aus den Feldern (3 m) gebaut. Die Karte hat die Straßen auch als Linien mit Breite; der Verkehr fährt schon darauf. Der beschlossene Entwurf (`weltaufbau.md` 4) sagt „Straßenflächen aus dem Netz“ – das ist nicht umgesetzt. | ja (`vec.edges`) – nur für Brücken gelesen |

## 4. Was nicht nach Entwurf gebaut oder nicht aktuell ist
| Nr. | System | Befund | Folge |
|---|---|---|---|
| S1 | Welt-Werkzeug (`tools/welt_bau.py`) | liest 12 von 35 Feldern der Karte. Nicht gelesen u. a.: `werk.mauern`, `werk.garten/beete/zufahrt`, `obj`, `parkplaetze`, `bahn.bhf`, `sonderbauten`, `grundstuecke`, `hafen`, `wasser`, `vec.park/wege/bolz/markt`, `kacheln`, `welt`. Vom Gebäude nur 8 von 25 Angaben (nicht: Name, Bauzeit, Zustand, Schicht, kaufbar, Crew, Fassungen) | siehe Abschnitt 3 |
| S2 | Kachel-Aufbau (E1, angenommen) | Die Karte hat 107 Kacheln; die Welt baut alles in einem Stück | läuft heute (120 Bilder/s), aber nicht der beschlossene Aufbau |
| S3 | Boden | aus Feldern statt aus Straßenlinien; zwei Wahrheiten für die Straße (Feld für Bild und Kollision, Linie für den Verkehr) | Stufen; Bordstein und Markierung lassen sich so nicht sauber legen |
| S4 | Objekt-Format und Asset-Katalog (E3, E4, angenommen) | nicht begonnen; es gibt kein einziges Objekt in der Welt | leere Höfe und Flächen |
| S5 | Verkehr in der Welt | Neue Autos entstehen 190–220 m entfernt. In der Draufsicht der Messung war das außerhalb des Bildes, in der Welt sieht man so weit. Die Messlatte „nichts im Bild erzeugt“ ist für die Welt **nicht gemessen**. Dazu: feste Uhrzeit, Ampeln unsichtbar, die Halte-Regel für den Spieler sitzt außerhalb des Kerns | Autos können sichtbar auftauchen; offene Punkte aus dem Quellen-Register (Z-CARLA, Z-CTW) |
| S6 | Fahren | eigene Autos und Fahrwerte stehen im Motor, nicht in `daten/fahrzeuge.json`; kein Verbindungsplan | zwei Stellen für Fahrzeugdaten |
| S7 | Passanten | benutzen weder `bevoelkerung.md` noch `npc-system.md` | Platzhalter, muss beim echten Bau ersetzt werden |
| S8 | Dachform | Regel steht im Welt-Werkzeug; die Karte kennt nur die Dachfarbe | zweite Stelle neben der Karte |
| S9 | Welt-Kit | 6 Fassaden; keine für Sonderbauten; Türen nicht am Eingang der Karte; Läden ohne Front, obwohl die Karte 90 Gebäude mit Laden-Fassungen („offen“, „zu“) kennt | Bahnhof, Läden nicht erkennbar |
| S10 | Docs | `verbindungen.md` und `gesamtplan.md` kennen den neuen Motor nicht (0 Treffer); `weltaufbau.md`, `viertel.md`, `zaeune-durchgaenge.md` nennen noch Entwurf 12 und alte Werte (Schornstein 25 m, „3 Häuser“ am Werk); das Quellen-Register hat keine Einträge für Fahren, Passanten, Welt-Kit | Regel „erst der Verbindungsplan“ ist für die Nacht nicht erfüllt |
| S11 | Werkzeuge | Der Editor würfelt Zustand und kaufbar neu, wenn Häuser dazukommen; `kartenedit sichern` setzt den Namen doppelt; `node build.mjs` löscht `dist/web/verkehr-zuschauen.html` (heute wiederhergestellt); kein Sammellauf für die Welt-Tests; `pack.sh` nicht angepasst; git enthält 1,2 GB Testbilder | Reibung, kein Fehler im Spiel |
| S12 | Welt-Werkzeug, Quellen | Karte kommt aus dem Preset, Spurnetz aus dem Arbeitsordner | gleich, solange dazwischen nichts gebaut wird |

## 5. Nicht geprüft
- Ob die übrigen 23 Felder der Karte inhaltlich stimmen (nur ihr Vorhandensein).
- `bildplan.md`, `bevoelkerung.md`, `npc-system.md`, `immobilien.md`, `mehrspieler.md` auf Aktualität.
- Figuren, Editor, Probe-Straße (ruhen).
- Der Verkehr in der Welt gegen seine Messlatte.

## 6. Vorschlag (Bauzettel dazu seit 13.11., 11:10: `bauzettel-welt-liest-karte.md`; Überblick aller Systeme: `systeme.md`)
**Ein Schritt „Die Welt liest die ganze Karte“ behebt S1, S3 und vier der sechs Beobachtungen, fast ohne neue Bilder:**
1. Mauern am Werk als Bänder mit Kollision. (Entscheidung 10:51: Die Mauer muss zu – die 9 Stücke der Karte stehen lose im Gelände und bilden keine Grenze; das braucht erst eine Kartenrunde.)
2. Straßenflächen, Bordstein und Mittellinie aus den Linien der Karte – eine Wahrheit für Bild, Kollision und Verkehr.
3. Park, Wege, Markt, Parkplätze als Flächen; Haltestellen, Telefone, Läden als Platzhalter-Körper am richtigen Ort.
4. Hochbahn-Stationen als Körper; Sonderbauten gekennzeichnet (Name über dem Eingang als Entwickler-Schild, bis sie eigene Fassaden haben).
5. Tür dort, wo die Karte den Eingang hat.
Danach erst Regeln für das, was in der Karte fehlt (Bäume, Hecken, Zäune, Hofmöbel) – das ist Gestaltung und braucht deine Entscheidungen je Viertel.

## 7. Nachtrag 13.11., 11:45 – was seit dem Check erledigt ist
| Nr. | Stand |
|---|---|
| S10 Docs | Verbindungsplan (Abschnitt 9), Gesamtplan (Stand je Phase), Weltaufbau, Viertel, Zäune nachgezogen; Quellen-Register hat Fahren, Bevölkerung, Welt-Kit (noch nie abgeglichen) |
| S11 Werkzeuge | `pack.sh`, `build.mjs` und die alten Tests liegen in `alt/` – der Bau des alten Spiels räumt nichts mehr auf der neuen Seite weg. Die Testbilder (1,2 GB) liegen in `alt/test`. Offen bleiben: Editor würfelt Zustand und kaufbar neu; `kartenedit sichern` setzt den Namen doppelt; kein Sammellauf; die Tests der Welt schreiben ihre Bilder ins aktuelle Verzeichnis |
| S12 Zwei Quellen | offen (Bauzettel Punkt 1.5) |
| neu | Alt und Neu getrennt (`alt/`), Überblick `systeme.md`, Erfahrungen `erfahrungen.md`. Die Liste der fal-Originale war seit der Nacht nicht nachgezogen (17 Bilder fehlten) – behoben |
| S1 bis S9 | unverändert offen; S1 und S3 im Bauzettel `bauzettel-welt-liest-karte.md` |

## 8. Nachtrag 13.11., 14:06 – Höhe der Straßen geprüft (Auftrag 13:58)
Werkzeug: `python3 tools/pruef_strassenhoehe.py` (liest nur die Karte, rechnet die Höhe wie die Welt). 12.096 Proben auf 356 Straßen, alle 3 m. Bilder: `art/welt/pruef/strassenhoehe-fehler.jpg`.

| Nr. | Befund | Maß | Wo |
|---|---|---|---|
| H1 | **Der Ring stürzt im Osten ins Tal.** Die Karte führt ihn dort als Bauwerk auf 27–35 m Höhe; die Welt legt die Fahrbahn auf den Talboden | 28 m zu tief, Gefälle bis 54 % | Ring, Felder 660–783 / 30 (370 m) |
| H2 | **Eine Wohnstraße am Hang liegt schief.** Die Welt legt jede Straße auf das rohe Gelände; quer zur Fahrbahn gleicht nichts aus | bis 20,5 % quer (2,8 m auf 14 m Fahrbahn), 270 m lang | Wohnstraße ohne Namen, Felder 166 / 227–263 |
| H3 | **Stufe an jedem Brückenende.** Die Platte beginnt erst, wo sie 30 cm über dem Boden liegt | 12 Enden an 5 Brücken; 30 cm im Laufen und Fahren, im Bild bis 1,8 m Kante am Widerlager | Ring, Kaistraße (2), Schräge, Kanalbrücke |
| H4 | Sonst folgt der Boden dem Höhenprofil der Karte | Median 3 cm, 95 % unter 24 cm; Querneigung Median 0,3 %, 95 % unter 3,4 %; Längsknicke über 12 % nur am Ring (H1) | ganze Stadt |

**Ursache für H1 bis H3 ist dieselbe:** Die Karte hat für jede Straße ein ausgeglichenes Höhenprofil (Damm, Brücke, Einschnitt). Die Welt nutzt es nur an den fünf Kanten mit Ebene „Brücke“; überall sonst zeichnet sie die Fahrbahn auf das Gelände, dessen Raster 12 m weit ist. **Nicht behoben** – das ist ein eigener Schritt („Straßen bekommen ihr Planum“), kein Flicken: Vorschlag und Rückfrage in der Antwort vom 13.11..
**Nicht geprüft:** Gehwege und Plätze abseits der Fahrbahn; Häuser am Hang (dafür gibt es die Sockel-Messung im Rohbau); die drei Unterführungen.

## 9. Nachtrag 13.11., 14:44 – Suchlauf „Was versteckt sich noch?“ (Auftrag 14:42)
Werkzeug: `python3 tools/pruef_welt_karte.py` (liest Karte und Spurnetz, rechnet Höhe und Bodenart wie die Welt). Acht Fragen „zeigt die Welt, was die Karte weiß?“, Stand Entwurf 14.

| Nr. | Frage | Befund | Gewicht |
|---|---|---|---|
| P1 | Liegt das Wasser waagerecht? | **Nein, bei allen 6 Gewässern.** Die Welt malt Wasser auf das Gelände: Kanal bis 2,1 m schief, Strom 1,4 m | hoch |
| P5b | Passt der Boden vor der Tür zum Fußboden des Hauses? | **111 von 1.248 Eingängen** mit mehr als 1 m Stufe (bis 3,2 m), vor allem am Hang im Westen | hoch, sobald es Türen gibt |
| P7, P8 | Knoten und Gehwegrand auf der Höhe der Karte? | 6 von 221 Knoten über 0,5 m daneben (bis 2,0 m); 15 Stellen mit über 1,5 m quer – dieselbe Hanglage wie H2 | gehört zu H1–H3 |
| P4 | Sind Plätze eben? | 8 von 42 nicht: Skaterplatz 2,9 m auf 48 m, zwei Parkplätze 2,6 und 3,6 m auf 120 m, Festplatz 1,8 m | mittel |
| P5a | Ist das Feld vor jeder Tür frei? | 3 Eingänge führen in ein Haus (Tankdach Nr. 55, Hinterhäuser Nr. 580 und 713) | klein |
| P2 | Steht ein Haus auf Fahrbahn oder Gehweg? | 1 von 1.296 (Altbau Nr. 489, 14 m² auf dem Gehweg) | klein |
| P3 | Liegen die Spuren des Verkehrs auf der Fahrbahn? | 15 von 25.721 Punkten daneben (Bögen in Knoten über die Gehwegecke) | klein |
| P6 | Enden die Übergänge am Gehweg? | 1 von 701 nicht (Feld 240,352) | klein |

**Noch nicht gemessen (Vermutungen, die als Nächstes ein Werkzeug brauchen):** lichte Höhe der drei Unterführungen in der Welt; Höhen von Hochbahn und Fernbahn (rechnet die Welt selbst, die Karte hat keine Gleishöhen – es gibt nichts zum Vergleichen); Markierungen auf steilen Stücken; alles, was nur das Auge sieht (Flimmern, verzogene Bilder, Lücken zwischen Körpern) – dafür fehlt eine feste Bildrunde über die ganze Karte; Bildrate über die ganze Karte (misst nur der Projektinhaber).
**Nichts davon ist behoben.** P1 und H1–H3 haben dieselbe Wurzel wie das Planum (die Welt formt den Boden nicht); Vorschlag: ein Bauzettel „Boden formen“ (Straßen nach Profil, Wasser waagerecht, Plätze eben, Boden an Türen).

## 10. Nachtrag 13.11., 16:30 – „Haben wir alles überprüft?“ (Auftrag 16:25)
| Nr. | Befund | Stand |
|---|---|---|
| H4 | **Brücken nur 12 m breit statt 29–37 m.** Das Welt-Werkzeug rechnet die Breite der Straße in Feldern und setzt sie als Meter ein (`welt_bau.py`, Straßenbrücken, seit Rohbau 1b). Wer auf einer Brücke am Rand läuft, fällt: Ring bis 31 m, Schräge 8 m, Kanalbrücke 4 m, Kaistraße 3 m. 1.626 von 2.442 Querproben neben der Platte (neue Prüfung K5). Autos nicht betroffen: alle 894 Spurpunkte liegen auf der Platte. Die weißen Streifen unter der Ringbrücke (Bildrunde Nr. 15) sind Markierungen, die über die Plattenkante hängen | gemessen, nicht behoben – Lieferung 1 „Boden formen“, Punkt 4 |
| K1 | 4,0 m lichte Höhe unter der Fernbahn über der Westachse (Regel H5: 4,7 m). Ursache: Das Welt-Werkzeug prüft die Straßenhöhe nur auf einer Linie quer durch die Damm-Lücke; die Straße steigt unter der Brücke an | Ursache gefunden, nicht behoben – Lieferung 1 |
| – | Höhenraster der Welt um ein halbes Feld (1,5 m) versetzt: bestätigt (mit Versatz passt die Karte besser: Eingänge Median 0,21 statt 0,23 m). Wirkung klein; verschwindet mit dem feinen Raster (Punkt je Feldmitte) | geklärt |
| – | Kleinigkeiten aus dem Suchlauf (3 versperrte Eingänge, 1 Haus auf dem Gehweg, 1 Übergang) sollten in die nächste Kartenrunde – Kartenrunde 3 hat sie **nicht** mitgenommen (mein Versäumnis) | offen, vor dem Sperren von Entwurf 15 |
| – | Quellen-Check „weltaufbau“ hatte einen Fehler (kartenregeln geändert, nicht abgeglichen); Q-WA10 ist gebaut | behoben |
| – | Bildrunde Entwurf 15: alle 9 Vergleichsblätter angesehen; neu nur die weißen Streifen an der Ringbrücke (H4). Bekannt und gewollt: Rathaus, Klinik, Wache sehen aus wie Wohnhäuser (Fassaden fehlen) | angesehen |
| – | Nach dem Umbau der Entwickler-Hilfen liefen 3 von 10 Tests, nicht der ganze Sammellauf | läuft vor Lieferung 1 |

## 11. Nachtrag 13.11., 17:44 – Stand nach „Boden formen“, Lieferung 1
Behoben: H1 (Ring stürzt ins Tal – jetzt Brücke), H2 (schiefe Wohnstraße – quer waagerecht), H3 (Stufen an Brückenenden), H4 (Brücken zu schmal – volle Breite mit Geländer), K1 (4,0 m unter der Fernbahn – jetzt 4,9 m), Versatz des Höhenrasters, Wallstraße und Westachse zu steil. Offen für Lieferung 2: Wasser schief (im feinen Raster bis 7,7 m sichtbar), Eingänge mit Stufe (157), unebene Plätze (10), 11 Häuser mit Boden über dem Fußboden, unter Brücken über Wasser ist der Boden begehbar, obwohl er als Wasser gezeichnet ist. Für eine Kartenrunde: 1 Übergang endet auf der Fahrbahn (240,352); Höfe und Plätze am Hang (Sturzkarte F).
