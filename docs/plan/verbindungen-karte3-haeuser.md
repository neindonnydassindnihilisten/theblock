# THE BLOCK – Verbindungsplan Karte 3: Häuser ↔ Bevölkerung und NPC ↔ Parken (Fassung 2, 17.11.2026, 20:33; Aufträge 2026-11-17-2017 und -2032)

**Status: Vorschlag von Claude zum Durchgehen, nichts gebaut, nichts beschlossen außer den Antworten unten.** Anlass (20:17): „Parkplätze!! Vor allem für die Bewohner und Arbeiter … Jetzt wäre der richtige Schritt unter anderem, ans Bevölkerungs und NPC System zu denken“ und „1. Weiter, nach durchdenken bzw verbinden des npc systems“. Regel 7: erst der Verbindungsplan, dann das System.
Gelesen dafür: `bevoelkerung.md` (ganz), `npc-system.md` (ganz), `verbindungen-karte2.md` (ganz, beim Auftrag 2026-11-17-1823), `bauzettel-haeuser-b.md`. **Nicht neu gelesen:** `verbindungen.md`, `verkehr.md`, `typen.md`, `immobilien.md`.

## 1. Antwort: Ja – aber nur das, was die Häuser festlegt
Die Häuser sind die Stelle, an der Bevölkerung, Arbeit und Parken an die Karte andocken. Was jetzt nicht mitgedacht wird, kostet später einen Umbau der Häuser: **Wohnungen und Bewohner je Haus, Arbeitsplätze je Haus, Stellplätze und Zufahrten je Grundstück.** Das Verhalten der Leute (Tageslauf, Wahrnehmung, Stufen) hängt nicht an der Form der Häuser und kann später kommen.

## 2. Was jedes Haus tragen muss (Daten, im Rohbau unsichtbar)
| Feld | Woher | Wer braucht es | Darf nie passieren |
|---|---|---|---|
| Wohnungen, Bewohner | Geschossfläche × Anteil Wohnen ÷ Wohnungsgröße; Bewohner je Wohnung nach Gebiet | Bevölkerung (Zuhause), Passanten-Menge, Einbruch | Bewohner ohne Wohnung; Haus mit Tür ohne Gehweg |
| Arbeitsplätze, Nutzung des Erdgeschosses (Wohnen, Laden, Werkstatt, Büro) | Lage an Hauptstraße oder Ecke (SB10), Läden mit Lieferung C | Pendler, Kundschaft, Läden | mehr Arbeitsplätze als Erwerbstätige × 1,3 (alte Regel Z4) |
| Stellplätze auf dem Grundstück (Hof, Garage) und Zufahrt (Durchfahrt, Hoftor, Lücke) mit Breite | Regel je Gebiet (Abschnitt 4) | geparkte Autos als feste Erzeuger (Studie R19), Autodiebstahl, Fahren | Stellplatz im Hof ohne befahrbare Zufahrt |
| Halter-Zuordnung: welches Auto gehört zu welchem Haus | Bewohner mit Auto („Autos gehören Leuten“, `bevoelkerung.md` 3.7) | „Man erkennt Leute im Auto“, Erinnerung | Auto ohne Halter-Haus |
| Tür, Viertel, Bausatz, Zustand, feste Nummer | schon im Bauzettel Häuser | alle | – |

## 3. Wie viel ist das? (grobe Rechnung an Karte 3, 17.11. – **Schätzung, keine Messung an gebauten Häusern**)
Annahmen: Haus 12–13 m tief, mittlere Geschosszahl je Nutzung, 80 % Wohnen, 65 m² je Wohnung, 1,9 Bewohner je Wohnung (aus 46 % Einpersonenhaushalten, `bevoelkerung.md` 2), 350 Pkw je 1 000 Einwohner (Berlin 1995, ebd.), in der Platte 200 („etwa jeder Fünfte“, `viertel.md` – Karte 2). Bordstein: 60 % der Blockfront, 5,5 m je Auto.
| Gebiet | Wohnungen | Bewohner | Autos | Plätze am Bordstein |
|---|---|---|---|---|
| Nordvorstadt | 17 800 | 33 800 | 11 800 | 3 600 |
| Ostvorstadt | 8 100 | 15 300 | 5 400 | 1 500 |
| Altstadt | 7 300 | 13 900 | 4 900 | 2 200 |
| Bahnhofsviertel (zu hoch geschätzt: als ganz bebauter Blockrand gerechnet) | 5 900 | 11 100 | 3 900 | 1 000 |
| Hafenvorstadt | 3 300 | 6 300 | 2 200 | 750 |
| Platte Ost und West | 3 300 | 6 300 | 1 300 | 700 |
| **Summe** | **rund 46 000** | **rund 87 000** | **rund 29 000** | **rund 9 700** |

**Was das sagt:**
1. Karte 3 ist rund dreimal so „bewohnt“ wie Karte 2 (dort 16 139 Wohnungen, rund 30 000 Bewohner). Die 900 benannten Personen sind dann 1 % – die Zahl und die Verteilung je Gebiet müssen neu entschieden werden.
2. **Der Bordstein reicht für ein Drittel der Autos.** Das ist für 1996 nicht falsch (zugeparkte Altbaustraßen), heißt aber: Ohne Stellplätze in Höfen, Garagenhöfe, Parkplätze in der Platte und am Gewerbe steht die Stadt entweder leer oder voll. Im Spiel stehen ohnehin nicht 29 000 Autos – die Regel muss sagen, **welcher Anteil sichtbar ist**.
3. Die Platte ist nach dieser Rechnung dünn (3 300 Wohnungen auf 52 ha) – ein weiterer Grund für die eigene Platte-Runde.

## 4. Vorschlag: Parken je Gebiet (jede Zeile zum Entscheiden)
| Gebiet | Bewohner parken | Arbeiter und Kunden | Folge für Häuser und Grundstücke |
|---|---|---|---|
| Altstadt | am Bordstein, wo die Gasse es erlaubt; Gassen und Markt ohne Autos | wenige Plätze am Rand (Wallring, Kai) | Durchgänge schmal (für Leute); keine Pflicht-Zufahrt (Antwort 20:17: „Altstadt ist davon natürlich ausgenommen teilweise“) |
| Gründerzeit (Nord-, Ost-, Hafenvorstadt, Bahnhofsviertel) | Bordstein beidseitig; dazu Höfe mit Stellplätzen und Garagen | Bordstein; Lieferhöfe an Läden | je Block mindestens eine **Einfahrt für Autos** in den Hof; Hof-Grundstücke als Garagenhof oder Werkstatt möglich |
| Siedlung der 30er | auf dem eigenen Grundstück (Einfahrt neben dem Haus) und Bordstein | – | Haus seitlich versetzt, 3 m Einfahrt |
| Platte | **Parkplätze am Rand der Höfe und Garagenzeilen** (P6; dein Bild 20:06 zeigt genau das: Parkplatz zwischen den Blöcken, Kiosk, Spielplatz, Tankstelle, Garagenhof) | Parkplatz an Kaufhalle und Endstelle | die Platte-Runde plant Parkplätze, Garagenhof, Kiosk, Spielplatz und Kaufhalle als Flächen mit ein |
| Gewerbe, Hafen | – | großer Parkplatz vor der Halle, Hof für Lkw | Halle zurückgesetzt, Zufahrt mit Tor |
| Sonderflächen (Krankenhaus, Rathaus, Kaserne, Bahnhof) | – | eigener Parkplatz, Taxistand am Bahnhof | mit Lieferung C |

**Einfahrt für Autos – Maß mit Quelle (recherchiert 20:33, Antwort 20:32 „schau erst nach quelle, dann mach“):**
| Was | Maß | Quelle |
|---|---|---|
| Alte Hofdurchfahrt der Mietskaserne | 2,30 m breit, 2,80 m hoch (gesetzliches Mindestmaß, oft genau so gebaut) | Berliner Mieterverein, [„Die Bauordnung von 1887“](https://www.berliner-mieterverein.de/?p=11417) |
| Durchfahrt für die Feuerwehr | mindestens 3 m breit, 3,50 m hoch; **3,50 m breit**, wenn sie auf mehr als 12 m Länge beidseitig von Wänden begrenzt ist | Brandenburg, Richtlinie über Flächen für die Feuerwehr ([bravors.brandenburg.de](https://bravors.brandenburg.de/verwaltungsvorschriften/feuerwehrflaechen_2002)); gleich in der Muster-Richtlinie und DIN 14090 |
| Durchgang für Leute | mindestens 1,25 m breit, 2 m hoch | dieselbe Richtlinie und Brandenburgische Bauordnung |

**Daraus für Runde 3:** Unsere Häuser sind 12–13 m tief, die Durchfahrt ist also 12–13 m lang → **Einfahrt für Autos 3,5 m breit, 3,6 m hoch** (die Höhe 3,6 m aus `architektur.md` bleibt). **Altstadt:** Durchgang für Leute 1,5 m breit (über dem Mindestmaß 1,25 m); wo ein Altstadtblock doch eine Einfahrt bekommt, die schmale alte Form 2,5 m (über dem historischen Mindestmaß 2,30 m – Autos passen knapp, Lieferwagen nicht). Die 2,5 m und 1,5 m sind eigene Wahl innerhalb der Quellen. An der Hausseite, davor abgesenkter Bordstein.

**Parken – was die Quellen sagen (und was nicht):**
- **Platte:** Richtlinie für die Planung der Anlagen des ruhenden Verkehrs (DDR, 30.6.1982): Richtwert **1 Stellplatz je Wohnung** in Neubaugebieten (zitiert in Neue Justiz 1983, S. 72, [gvoon.de](https://www.gvoon.de/art/dokumente/1983/zeitschrift-neue-justiz-nj-ddr-1983/pdf/zeitschrift-neue-justiz-nj-ddr-1983-seite_072.pdf)). Das ist der Planwert, nicht der gebaute Zustand – gebaut nicht geprüft. Für die Platte-Runde: Parkplätze und Garagenzeilen für rund 1 Platz je Wohnung als Obergrenze, belegt nach Autodichte.
- **Autodichte:** 1990 im Osten etwa 300 Pkw je 1 000 Einwohner, im Westen 500 (Statistisches Bundesamt 1992, über [German History in Documents and Images](https://germanhistorydocs.org/de/zwei-deutsche-staaten-1961-1989/motorisierung-in-der-brd-und-in-der-ddr-1960-1990)); bis 1996 gestiegen (DIW: „enormer Nachholbedarf in Ostdeutschland“) – die 350 aus `bevoelkerung.md` passen dazu, ein genauer Wert für 1996 je Stadt wurde nicht gefunden.
- **Gründerzeit und Altstadt:** **keine Zahl für 1996 gefunden.** Belegt ist nur (für Leipzig, heutige Berichte), dass in Gründerzeitvierteln öffentliche und private Stellplätze schon für die Anwohner nicht reichen und abends alles voll ist, mit Parken auf Gehwegen und in Zufahrten. Die Regel „Bordstein plus Höfe und Garagen“ bleibt deshalb eigene Wahl; Garagen und Remisen im Hinterhof stehen in `architektur.md` (Bausatz Hinterhof).

**Entschieden 20:32:** Parken je Gebiet wie in der Tabelle („2. Okay“). Sichtbare Autos: **„Probieren wir so, aber etwas voller. GTA style und realistisch“** → Vorschlag: am Bordstein rund die Hälfte der Plätze belegt (statt ein Drittel), nachts mehr, tags weniger; die Zahl wird mit dem Fahren ausprobiert.

## 5. Was am NPC-System jetzt entschieden werden sollte (nur was Häuser und Karte festlegt)
1. **Wie viele Leute zeigt die Stadt?** Entschieden 20:32: die Zahl der Benannten **„Wächst mit der Karte“** (bisher 900 für rund 30 000 Bewohner von Karte 2; im selben Verhältnis wären es rund 2 600 – die Zahl selbst ist offen und kommt mit dem Bevölkerungs-System).
2. **Anteil sichtbarer Autos:** Vorschlag: am Bordstein rund ein Drittel der Plätze belegt (tags weniger, nachts mehr), Höfe und Parkplätze je nach Uhrzeit; jedes geparkte Auto hat ein Halter-Haus.
3. **Wo wird gearbeitet?** Auf Karte 2 arbeiteten 204 von 484 auf der Karte, der Rest pendelte zur Hochbahn. Auf Karte 3: Hafen West, Gewerbe am Güterbahnhof, Läden, Krankenhaus, Rathaus, Bahnhof – und Pendler zur Straßenbahn und zum Bahnhof.
4. **Verteilung der Mächte:** Kiezgrößen wohnen in Platte Ost, Hafenleute in der Hafenvorstadt (entschieden 18:45) – Treffpunkte und Reviere als Flächen mit Lieferung C.

## 6. Was das für die Häuser-Runde 3 heißt
- Jedes Haus bekommt die Felder aus Abschnitt 2 (gerechnet, im Rohbau unsichtbar; entschieden 20:32 „5. Ja“); neue Prüfung: Bewohner, Autos und Stellplätze je Gebiet als Tabelle.
- Einfahrten: je Blockrand-Block (außer Altstadt) mindestens eine Einfahrt für Autos an der Hausseite; in der Altstadt reicht ein Durchgang.
- Platte-Runde mit Parkplätzen, Garagenhof, Kaufhalle, Kiosk, Spielplatz als Flächen (Vorbild: dein Bild und `art/vorbilder/archiv-1111/23`).
- Nicht in Runde 3: Parkstreifen-Markierung, parkende Autos selbst (kommen mit Fahren), Läden.

## 7. Entschieden am 17.11., 20:17
- Runde 3 erst **nach** diesem Durchdenken („1. Weiter, nach durchdenken bzw verbinden des npc systems“).
- Häuser im Rohbau einzeln erkennbar machen: **„2. Noch nicht“.**
- Durchfahrt an die Hausseite: **„3. Ja“**; Einfahrten für Autos breiter, Altstadt teilweise ausgenommen.
- Schräge Sicht: **„4. später, nachdem fahren oder so“**; Vorbild für eine echte isometrische Sicht: Project Zomboid. Das Bild von 20:06 ist Inspiration für das Aussehen – und dafür, was der Plattendistrikt enthalten soll.

## 8. Läden und Betriebe: Reihenfolge (Frage 20:32 „Wann kommen Läden?“ „und andere betriebe?“)
Nachgesehen in `fahrplan.md`, `bauzettel-laeden-karte3.md`, `bauzettel-haeuser-b.md`:
- **Läden:** Der Bauzettel `bauzettel-laeden-karte3.md` (16.11.) liegt zum Okay, vier Fragen offen (Zuordnung der Viertel, eigene Bauformen, Dichte, leere Läden). Er legt nur die **Lage** fest. Dein Wunsch vom 16.11., 01:09: Läden mit eigener Bauform (Kaufhalle, Tankstelle, Baumarkt, Kiosk, Fischhalle) **vor** den Häusern platzieren, damit sie nicht später in normale Häuser gezwängt werden. Der Fahrplan führt Läden dagegen bei Lieferung C nach den Häusern – das passt nicht zusammen und ist zu entscheiden.
- **Andere Betriebe:** Hallen im Gewerbe (25 Grundstücke), Hafen (19) und Speicher (30) stehen im Bauzettel Häuser als einfache Körper, waren aber in keiner Probe. Werkstätten, Garagenhöfe, Kneipen, Büros, Praxen, Ämter haben für Karte 3 noch **keinen Plan**; die großen Arbeitgeber (Krankenhaus, Rathaus, Kaserne, Bahnhof, Werk) sind Sonderflächen der Lieferung C.
- **Vorschlag:** (1) Runde 3 der Häuser als Probe wie geplant, mit den Feldern je Haus; (2) **vor** den Häusern in der ganzen Stadt: Lage der Läden und Betriebe (Bauzettel Läden um Betriebe erweitert, deine vier Antworten, Probe als Planbild) – dann wissen die Häuser, wo ein eigener Bau steht und wo ein Laden ins Erdgeschoss kommt; (3) Häuser in die Stadt; (4) Fahren; (5) Sonderbauten und das Aussehen der Läden (Lieferung C).
