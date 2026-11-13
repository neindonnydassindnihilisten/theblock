# THE BLOCK – Systemcheck (13.11.2026, 10:30): Sind die Systeme richtig gebaut und aktuell?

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
