# Bauzettel: Läden und Betriebe für Karte 3 (16.11.2026, 01:12; zum Okay)

> **Offen für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Läden und Betriebe auf Karte 3 – zum Okay, vier Fragen offen; die Zuordnung alte → neue Viertel darin gegen `viertel-karte3.md` prüfen. Stand: `uebergabe.md`.

Auftrag 2026-11-16-0109: „Ja zum Vorschlag. Das ist auch sinnvoll, weil ich es cool fände wenn manche Läden einzigartige passende Architektur hätten, deshalb lieber diese zuerst generieren bevor man später gezwungen ist Läden in normale Gebäude zu platzieren.“
Kommt **vor** Lieferung B (Häuser). Ergebnis ist nur die **Lage**: welcher Laden auf welchem Grundstück steht und ob er ein eigenes Gebäude bekommt. Keine Bilder, keine Häuser, keine Innenräume.

## Warum jetzt
- Die Häuser in Lieferung B richten sich danach. Ein Eckhaus mit Laden im Erdgeschoss sieht anders aus als ein Wohnhaus, und ein Laden mit eigener Bauform braucht ein passendes Grundstück, frei von einem Wohnhaus.
- Alle Ladenplätze stammen bisher aus Karte 2 (`ladenliste-v1.md`, `viertel.md`). Deren Viertel gibt es in Karte 3 nicht mehr.

## Was es schon gibt (gelesen, mit Stand)
- **Namen und Klassen:** `ladenliste-v1.md`, Abschnitt 0, entschieden 13.11., 20:21 und 20:29. Beispiele: Saufland (Kaufhalle, Platte), Fetto und Penner (Platte), SHNIDL, E'DICKER, Alda, Goldene Kruste (13 Filialen), Halbe Sachen (Baumarkt), Deutsche Wüste (Tankstelle). Die Einzelläden in Abschnitt 2 heißen dort „Nimm deine Vorschläge erstmal“ (20:45), sind also vorläufig.
- **Mengen je Viertel:** `viertel.md`, Punkt 6. Das sind Zahlen aus Karte 2, zusammen rund 90 Läden in 39 Arten (`ladenliste-v1.md`, Abschnitt 1).
- **Regeln:**
  - kartenregeln A4: Läden an der kurzen Seite zur Hauptstraße.
  - A26: Läden an Hauptstraßen und Ecken, Industrie an Gleis und Wasser.
  - O7: Bäckerei-Filialen ziehen ins nächste Wohnhaus, mit Monopol; Currywurst-Stände sind eigene kleine Bauten.
  - SB8b: Im Wohnhof der 50er hat der Eckbau Läden.
- **Lageplan Karte 3:**
  - „Baumarkt (neu nach 1990), Autohändler, Getränkemarkt“ im Gewerbe am Güterbahnhof.
  - „Kaufhalle“ in Platte West.
  - Ein Ort „Endstelle und Kaufhalle“ im Volkspark.
  - „Kneipen, Spielhalle, Club“ an der Meile.
  - „Wache, Hotel, Post“ im Bahnhofsviertel.
- **Kaufen:** Einzelläden sind kaufbar, Ketten vorerst nicht (`immobilien.md`, 11.11.).
- **Grundstücke in Karte 3** (gezählt 16.11. zwischen 01:10 und 01:20, Stand A):

  | Viertel | Grundstücke | an Haupt- und Sammelstraße |
  |---|---|---|
  | Altstadt | 1.453 | 172 |
  | Nordvorstadt | 1.198 | 192 |
  | Ostvorstadt | 515 | 146 |
  | Hafenvorstadt | 283 | 96 |
  | Gewerbe | 35 | – |
  | Hafen West | 31 | – |
  | Stadthafen | 30 | – |
  | Bahnhofsviertel | 26 | – |
  | Platte West | 4 Höfe | – |
  | Platte Ost | 4 Höfe | – |

## Was

### Schritt 1: Zuordnung der alten Viertel (Vorschlag, zur Entscheidung)
| Karte 2 | Karte 3 | Begründung (aus `lage.py`, `viertel.md`) |
|---|---|---|
| Platte | Platte West und Platte Ost | gleiche Rolle: arm, Kiezgrößen, Kaufhalle, Jugendtreff |
| Mitte mit der Meile | Altstadt (Amt, Markt, Einkauf) und Hafenvorstadt mit der Meile (Kneipen, Spielhalle, Wettbüro, Nacht) | Karte 3 trennt Rathausviertel und Meile |
| Ostkreuz | Bahnhofsviertel (Wache, Banken, Club) und Gewerbe am Güterbahnhof (Baumarkt) | Wohnhöfe der 50er; Baumarkt jetzt im Gewerbe |
| Kanalviertel | Ostvorstadt (bessere Häuser am Teich) und Nordvorstadt | Gründerzeit mit Café, Trödel, Waschsalon |
| Feld | Brache (Festplatz, Hochbunker, Schwarzmarkt) | „Ort ohne Macht“ |
| Hafenrand und Schlachthof | Stadthafen und Hafen West | Hafenkneipe, Fischmarkt, Anleger, Werkstätten |
| Werk | Werk | keine Läden |

### Schritt 2: Läden mit eigener Bauform zuerst (dein Wunsch)
Sie bekommen ein ganzes Grundstück und später ein eigenes Gebäude statt eines Erdgeschosses. Platziert werden sie vor allen anderen, auf ein Grundstück passender Größe und Lage. **Jede Bauform ist eine Designfrage, also nur Vorschläge:**

| Laden | Bauform (Vorschlag) | Vorbild | Wo |
|---|---|---|---|
| Kaufhalle Saufland | freistehender Flachbau mit Anlieferung und Vorplatz | In DDR-Neubaugebieten war die Kaufhalle oft eines der ersten fertigen Gebäude (HO-Kaufhalle Wittenberg); im Wohnkomplex gehörte sie zur Grundausstattung neben Schulen und Kindergärten | Platte West, am Ort „Endstelle und Kaufhalle“ |
| Ladenzeile mit Kaufhalle im Plattenbau | Erdgeschoss eines Riegels mit kleinen Läden (für Fetto, Penner, Zeh & Haar, Arschlecker) | Neubrandenburg: Erdgeschoss eines großen Plattenbaus mit kleinen Läden und Kaufhalle | Platte Ost |
| Tankstelle Deutsche Wüste | weit auskragendes Dach über den Zapfsäulen, kleines Kassenhaus | Das Dach gilt als das kennzeichnende Gestaltungsmerkmal im Tankstellenbau; in Berlin wurden DDR-Tankstellen als Typen (B, C74) genehmigt | an einer Hauptstraße am Stadtrand |
| Baumarkt Halbe Sachen | Halle mit Parkplatz und Gartencenter-Zaun (wie Front 12 der Ladenliste) | neu nach 1990 (`lage.py`) | Gewerbe am Güterbahnhof, am Ort „Baumarkt“ |
| Autohändler Fast wie neu | Platz mit Fahnen, Container als Büro | eigene Wahl; Gebrauchtwagen auf der Brache stehen in `viertel.md` | Gewerbe oder Brache |
| Currywurst-Stände, Kioske | freistehende Bude oder Pavillon auf Platz, Gehweg oder an der Haltestelle | O7; HO-Kiosk (Foto Halle, Deutsche Fotothek); Imbisshalle (Foto Berlin-Prenzlauer Berg, 1980) | Ecken, Endstelle, Bahnhof, Kai |
| Gaststätte im Schalenbau | ein Bau mit geschwungenem Betondach am Wasser | Hyparschalen des DDR-Ingenieurs Ulrich Müther, Neubrandenburg | Stadtteich oder Volkspark (Frage: willst du so etwas?) |
| Club Speckschüttler | im Hinterhaus mit Hof (wie Karte 2: „Club mit Hinterhof“) | `viertel.md` | Meile |
| Fischhalle, Fischmarkt | Halle am Kai | `lage.py` (Hafen West: „Fischhalle“) | Hafen West |

### Schritt 3: Läden in normalen Häusern
1. **Kandidaten:**
   - Eckgrundstücke und Grundstücke an Haupt- und Sammelstraßen und am Markt (A4, A26).
   - In der Siedlung der 30er und in Gassen nur Einzelfälle: Kiosk, Kneipe.
   - In Wohnhöfen der 50er der Eckbau (SB8b).
2. **Wie viele je Viertel:** die Liste aus `viertel.md` nach der Zuordnung aus Schritt 1, zur Bestätigung. Dazu eine Obergrenze je Straße, damit nicht alle Läden an einer Straße landen.
3. **Ketten:** gleiches Schild überall (ladenliste-v1). Bäckerei-Filialen haben Abstand zueinander (Monopol, O7).
4. **Leere Läden:** 1996 stehen im Osten viele Läden leer. Ein Teil der Kandidaten bekommt einen leeren Laden statt eines Wohn-Erdgeschosses. Die Quote ist eine Frage an dich (siehe Annahmen).
5. **Ergebnis je Grundstück:** `laden = {art, name, marke, eigener_bau, leer}`. Dazu ein Planbild mit allen Läden und Sprungpunkte „Test: Laden <Name>“.

## Was nicht
- Keine Bilder, kein fal, keine Fronten.
- Keine Häuser (die kommen mit Lieferung B) und keine Innenräume.
- Keine neuen Namen ohne Rückfrage (CLAUDE.md 10). Die vorläufigen Namen aus Abschnitt 2 der Ladenliste bleiben vorläufig.
- Keine Spielmechanik: Kaufen, Mieten und Öffnungszeiten kommen später.

## Quellen
- `ladenliste-v1.md` (13.11., 19:58, Entscheidungen 20:21, 20:29, 20:45), `viertel.md` (Fassung 2, 13.11.), `kartenregeln.md` A4, A26, O7, `stadtbau-regeln.md` SB8b (15.11., 16:00), `immobilien.md` (Fassung 2, 11.11.), `tools/karte3/lage.py` (Viertel und Orte von Karte 3).
- Kaufhalle als eines der ersten fertigen Gebäude im Neubaugebiet: Haus der Geschichte Wittenberg, Foto „HO-Kaufhalle“ (museum-digital).
- Wohnkomplex mit Kaufhalle als Grundausstattung: MieterEcho, „Vom Neubaugebiet zur Großwohnsiedlung“.
- Plattenbau mit Läden und Kaufhalle im Erdgeschoss; Müther-Schalen: Nordkurier, „DDR-Moderne in Neubrandenburg“.
- Das Tankstellendach als kennzeichnendes Merkmal: Denkmalpflege Baden-Württemberg (Uni Heidelberg Journals). Typen B und C74: Standortgenehmigungen Berlin (Deutsche Digitale Bibliothek).
- HO-Kiosk und Imbisshalle: Deutsche Fotothek (Deutsche Digitale Bibliothek).
- Läden je Einwohner und Ladengröße: Leipzig 1972 mit 3.383 Verkaufsstellen, im Mittel 46,2 m² (Erdkunde, Uni Bonn).

## Annahmen (vor dem Bau an den Daten zu prüfen)
- **A1:** Die Zuordnung in Schritt 1 stimmt. **Nicht beschlossen**, deshalb Frage.
- **A2:** Die Mengen aus Karte 2 (rund 90 Läden) passen zu Karte 3. Karte 3 hat 3.587 Grundstücke und davon rund 600 an Haupt- und Sammelstraßen. Zum Vergleich: Leipzig hatte 1972 im Mittel nur 46,2 m² je Verkaufsstelle, also viele kleine Läden. **Nicht geprüft:** Für Karte 3 gibt es keine Einwohnerzahl. Mit 90 Läden wäre die Stadt eher spärlich besetzt. Frage, ob mehr.
- **A3:** Leere Läden 1996: keine Zahl gefunden. Für die Leipziger Gründerzeit sind Verfall und Leerstand belegt, aber nicht für Läden beziffert. Eine Quote wäre eigene Wahl, deshalb Frage.
- **A4:** Jeder Laden mit eigener Bauform findet ein passendes Grundstück, ohne die Teilung zu ändern. Wird vor dem Bau gezählt. Für Tankstelle und Kaufhalle braucht es vermutlich ein ganzes kleines Grundstück oder einen zusammengelegten Block (Platte: ganze Höfe).

## Messen (Prüfungen vor dem Bau, mit Gegenprobe)
| Prüfung | Ziel |
|---|---|
| jeder Laden auf einem Grundstück mit Zugang zur Straße oder zum Platz | 100 % |
| Ladenzahl je Viertel wie beschlossen | genau |
| Läden in normalen Häusern an Ecke, Haupt- oder Sammelstraße oder Platz (Ausnahmen Kiosk und Kneipe) | ≥ 90 % |
| Abstand der Bäckerei-Filialen untereinander | ≥ beschlossener Wert |
| eigener Bau: Grundstück groß genug für die Bauform (Mindestmaß je Bauform) | 100 % |
| keine Kette doppelt im selben Block | 0 Verstöße |

## Ablauf
1. Antworten auf die Fragen unten.
2. Prüfungen schreiben und Gegenproben laufen lassen.
3. Probe als Planbild der ganzen Stadt plus Nahbilder an 4–6 Stellen.
4. Zweiter Prüfer **vor** dem Zeigen.
5. Dein Okay, dann Karte und Spieldatei mit Sprungpunkten.

## Grenzen und Risiken
- Ohne Einwohnerzahl ist die Dichte geschätzt.
- Die Bauformen sind hier nur Namen. Wie sie aussehen, entscheidet sich erst mit den Häusern und Bildern; davor frage ich je Bauform.

## Fragen an dich
1. **Zuordnung** der alten Viertel (Schritt 1): passt sie?
2. **Eigene Bauformen:** Welche aus der Tabelle willst du? Fehlt eine (zum Beispiel Bahnhofskiosk, Videothek, Imbiss im Bauwagen)?
3. **Dichte:** bei rund 90 Läden bleiben, oder deutlich mehr (zum Beispiel ein Laden an jeder zweiten Ecke der Hauptstraßen)?
4. **Leere Läden:** ja oder nein? Wenn ja, ungefähr wie viele?
