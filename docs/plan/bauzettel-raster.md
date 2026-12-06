# Bauzettel: Fassaden-Raster mit Lücken (Schritt 2 der Optik, 06.12.2026, wartet auf Okay)

**Auftrag:** Am 06.12., 16:3x wählte der Projektinhaber „Bauzettel Raster (Vorschlag)“. Grundlage sind die Reihenfolge aus `claude/the-block-optik-plan.md` (Stilprobe → Raster → Grundteile → Läden → Auflagen und Dächer) und die Stilprobe, Versuch 2, mit dem Urteil „Viel besser“ (`claude/the-block-stilprobe-ergebnis.md`).
**Karo:** Es kommt später als eigene Schicht über das ganze Bild und wird nicht in die Bilder gezeichnet (Antwort 16:3x). Dieser Bauzettel enthält kein Karo.

## 1. Was gebaut wird
Bisher bekommt jedes Haus **ein** Fassadenbild, das alle 12 m wiederholt wird. Türen und Schaufenster liegen deshalb im Raster des Bildes, nicht dort, wo sie wirklich sind. Neu:
1. **Raster je Hauswand:**
   - Die Front wird in **Achsen** geteilt: Anzahl = Frontbreite ÷ 3 m, gerundet, mindestens 1; die Achsen sind gleich breit.
   - Die Höhe wird in **Geschosse** geteilt, nach `stock` und der Höhe (`unten`, `oben`) des Hauskörpers.
2. **Erdgeschoss nach Daten.** Jede Achse im Erdgeschoss bekommt eine Rolle:
   - **Haustür:** die Achse, die dem Türpunkt `tuer` des Körpers am nächsten liegt (bei Körpern ohne Laden)
   - **Ladenfront:** bei Körpern mit Laden die Achse am Türpunkt des Ladens, dazu eine Nachbarachse als Schaufenster
   - **Durchfahrt**, wo die Karte eine hat
   - **sonst:** Fenster
3. **Obergeschosse:** Fensterachsen, je Geschoss wiederholt.
4. **Zeichnen mit Platzhaltern:** Jede Rolle bekommt eine eigene, gedämpfte Platzhalterfarbe mit dünnem Rahmen. Damit sieht man in der Welt, ob jede Tür und jede Ladenfront an der richtigen Stelle sitzt.
5. **Nur an den Probestellen** kommen die zwei abgenommenen Bilder aus der Stilprobe, Versuch 2, dazu:
   - Bild 1 als Obergeschoss-Feld je Achse
   - Bild 2 als Erdgeschoss: links Haustür, rechts Kiosk
   - Das gilt nur für Altbau-Körper; alle anderen Bauarten bleiben bei Platzhaltern.
6. **Probe an 5 Stellen, mit Vorbild daneben** (Regel 18):
   - ein Kiosk im Altbau (Nordvorstadt)
   - eine Ecke mit Laden
   - eine Straße nur mit Wohnhäusern
   - ein Haus mit Durchfahrt
   - eine Ladenzeile an der Meile
   - Vorbild: Referenzbild 4 (Kiosk) und Referenzbild 1 (Viertel von oben)
7. **Zweiter Prüfer vor dem Bau der Stadt.** Er bekommt die Frage „Was davon gibt es in echt nicht?“, und seine Befunde gelten als Fehler.
8. Danach dein Okay, dann die ganze Stadt, aber immer noch mit Platzhaltern. Wo Bilder herkommen, bestimmt Schritt 3 (Grundteile).

## 2. Was nicht
- Keine neuen fal-Bilder, kein Karo.
- Keine Dächer, Böden, Autos oder Leute.
- Die Sonderbauten (Kiosk-Bude: 14 Körper der Art `bude`; Tankstelle …) bleiben, wie sie sind.
- Nichts an den Rechenkernen, den Kartendaten und der Hauptspieldatei `dist/der-block-karte3.html`. Sie bleibt byte-gleich.
- Geändert wird nur die **Spielfassung** `dist/der-block-spiel.html`: in `tools/karte3/welt3.py` nur mit `SPIEL=1`, und den Motor nur über Einsätze beim Bauen, wie es der Kollege schon macht.
- Die zwei ruhenden Aufträge des Kollegen (Bilder einbauen; Böden und Zugänge) werden nicht fortgesetzt. Dieser Bau ersetzt aber die Fassaden aus seinem Auftrag „Bilder einbauen“, an den Probestellen und später in der Stadt.

## 3. Wie viele Bilder
**0 neue Bilder.** Verwendet werden die zwei Originale aus Versuch 2 (1536 × 1024). Sie liegen bei fal. Von hier aus kann ich sie nicht laden, nur als verkleinertes Bildschirmbild (1296 × 864). Deshalb: Lädst du sie in „Generierte Visuals“, hole ich sie mir von dort, nur lesend. Ohne das nehme ich für die Probe die verkleinerten Fassungen und sage es dazu.

## 4. Grenzen und Risiken
- **Hochladen ins Repo ist von hier gesperrt.** Ich baue in einer lokalen Kopie des Zweigs `claude/ausbau-gesamt` und liefere dir die Probe-Spieldatei als Datei. Ins Repo kommt der Stand nur über den Kollegen oder eine Sitzung mit Schreibrecht. Das betrifft auch `auftraege.json` und die Abnahme: Ich lasse sie lokal laufen, kann sie aber nicht hochladen.
- **Häuser mit schiefer oder gebogener Front:** Das Raster geht von gerader Front aus; bei Vielecken nehme ich je Wandstück eigene Achsen. Was dabei schiefgehen kann, misst R4 (siehe Abschnitt 5).
- **Leistung:** Mehr Felder bedeuten mehr Rechenarbeit im Shader. Ohne Grafikkarte kann ich das nicht beurteilen. Gemessen wird auf deinem Mac über den eingebauten Browser der Desktop-App (`claude/the-block-gpu-tests.md`). Ist der Mac nicht erreichbar, teste ich in der Cloud und sage das dazu.
- **Wiederholung:** Mit einem einzigen Obergeschoss-Bild sieht die Probe eintönig aus. Das ist gewollt; die Vielfalt kommt in Schritt 3.

## 5. Woran man sieht, dass es fertig ist (Prüfungen werden vor dem Bau geschrieben)
| Nr. | Was unbemerkt falsch sein kann | Messung | Ausgangswert heute |
|---|---|---|---|
| R1 | Ladenfront nicht am Laden | Jeder Körper mit Laden hat eine Ladenfront-Achse; ihre Mitte liegt höchstens 1,5 m vom Türpunkt des Ladens | 0 von 645 (heute gibt es keine Ladenfront-Achsen) |
| R2 | Haustür an falscher Stelle | Jeder Körper mit `tuer` hat genau eine Tür-Achse, höchstens 1,5 m vom Türpunkt | wird vor dem Bau gemessen |
| R3 | Ladenfront ohne Laden | keine Ladenfront an Körpern ohne Laden | – |
| R4 | Achsen zu schmal oder zu breit | Achsbreite 2,5–3,6 m; Wände unter 2,5 m haben eine Achse ohne Tür | – |
| R5 | Geschosse falsch | Anzahl der Fensterreihen = `stock`; die Erdgeschoss-Höhe passt zur Tür (≥ 2,2 m) | – |
| R6 | Bild am falschen Haus | Bilder der Stilprobe nur an Altbau-Körpern der Probestellen | – |
| R7 | Hauptspieldatei verändert | sha1 von `dist/der-block-karte3.html` unverändert (heute `c2f47f8405d7`) | gleich |
| R8 | Spiel bricht | Ladetest, Spielfassung SF0–SF8, Oberfläche UI0–UI7 grün | grün (geprüft 06.12.) |

Jede Prüfung bekommt eine Gegenprobe: Mit absichtlich verschobenen Türen müssen R1 und R2 rot werden.
**Fertig** heißt: R1–R8 grün, Bilder der 5 Probestellen mit Vorbild daneben, zweiter Prüfer ohne offenen Befund, dein Okay zur Probe.

## 6. Geltende Lehren aus der Fehlerliste
- **Erst messen, dann bauen** (F27): R1–R8 entstehen vor dem Bau.
- **Erst Probe, dann Stadt; zweiter Prüfer** (Regel 18, F45).
- **Kommentare im Bau prüfen** (F84, F86): `tools/pruef_kommentar.py` läuft nach jedem Einsatz.
- **Menü und Knopf meinen denselben Ort** (F82): Die Ladenfront nimmt denselben Laden wie das Menü L (`wi.hier`).

## Quellen
- `claude/the-block-optik-plan.md` (06.12.): Reihenfolge der Schichten.
- `claude/the-block-stilprobe-ergebnis.md` (06.12.): abgenommene Machart, die zwei Bilder.
- `art/karte3/stadt-haeuser/haeuser.json` (Zweig `claude/ausbau-gesamt`, 03.12.): Felder `tuer`, `front`, `fr`, `stock`, `unten`, `oben`, `laden`, `laeden`, `laden_art`, `durchfahrt` je Körper.
- `art/karte3/wirtschaft.json` (03.12.): 476 Läden mit Art und Türpunkt.
- `tools/karte3/welt3.py`, Abschnitt Spielfassung/Bilder (03.12.): heute ein Bild je Haus, 12 m je Bild, Auswahl nach Bauart.
- `docs/plan/stil.md` (FINAL, 12.11.) und die Referenzbilder 1 und 4: Vorbild der Probe.
- `docs/plan/arbeitsregeln.md` (Stand 03.12.): Regel 18, Fehlerliste.
- `claude/the-block-gpu-tests.md` (06.12.): Tests mit Bild auf dem Mac.

## Annahmen (an den Daten geprüft am 06.12.)
- 4 131 Körper haben einen Türpunkt `tuer`, 645 einen Laden (gezählt in `haeuser.json`).
- Körper haben `front` (Frontbreite in m), `fr` (Richtung der Front) und `stock`. Ein Gründerzeithaus in der Nordvorstadt hat zum Beispiel 9,7 m Front und 5 Geschosse, also 3 Achsen.
- Es gibt 14 Körper der Art `bude` (eigene Kioskbauten). Sie bekommen kein Raster.
- Ob jeder Ladentürpunkt wirklich auf der Front seines Körpers liegt, ist **noch nicht geprüft**. Das ist die erste Messung vor dem Bau (Ausgangswert R1/R2).
