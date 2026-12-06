# Bauzettel: Fassaden-Raster mit Lücken (Schritt 2 der Optik, 06.12.2026; Okay 16:38; Probe 2 nach Okay 17:46 und 17:48 gebaut, wartet auf Probe-Okay)

**Auftrag:** Am 06.12., 16:3x wählte der Projektinhaber „Bauzettel Raster (Vorschlag)“. Grundlage sind die Reihenfolge aus `claude/the-block-optik-plan.md` (Stilprobe → Raster → Grundteile → Läden → Auflagen und Dächer) und die Stilprobe, Versuch 2, mit dem Urteil „Viel besser“ (`claude/the-block-stilprobe-ergebnis.md`).
**Karo:** Es kommt später als eigene Schicht über das ganze Bild und wird nicht in die Bilder gezeichnet (Antwort 16:3x). Dieser Bauzettel enthält kein Karo.

## 1. Was gebaut wird
Bisher bekommt jedes Haus **ein** Fassadenbild, das alle 12 m wiederholt wird. Türen und Schaufenster liegen deshalb im Raster des Bildes, nicht dort, wo sie wirklich sind. Neu:
1. **Raster je Hauswand:**
   - Die Front wird in **Achsen** geteilt: Anzahl = Frontbreite ÷ 3 m, gerundet, mindestens 1; weniger, wenn eine Achse sonst unter 2,4 m fiele.
   - Hat die Wand eine Tür, liegt das Raster so, dass die erste Tür (Laden, sonst Haustür) **mittig** in ihrer Achse sitzt; Reste unter 1 m schluckt die Nachbarachse, Reste von 1–2,4 m an der Hausecke werden ein glattes **Mauerstück** (Rolle B, auch neben Durchfahrten).
   - Wände unter 2,4 m: eine Achse B.
   - Raster bekommen die Straßenwände der Bauarten altbau, kern, mitte, einfach, platte, hinterhaus, halle, schuppen (keine Geländer, Buden, Sonderbauten).
   - Die Höhe wird in **Geschosse** geteilt, nach `stock` und der Höhe (`unten`, `oben`) des Hauskörpers.
2. **Erdgeschoss nach Daten.** Jede Achse im Erdgeschoss bekommt eine Rolle:
   - **Haustür:** die Achse am Türpunkt `tuer`; liegt die Haustür an einer Ladentür (≤ 0,5 m), ist die Ladentür der Eingang (keine eigene Achse)
   - **Ladenfront:** bei Körpern mit Laden die Achse am Türpunkt des Ladens, dazu eine Nachbarachse als Schaufenster
   - **Durchfahrt**, wo die Karte eine hat; ist der Körper um die Lücke geteilt (teil `eg`/`og`), ist die Lücke selbst die Durchfahrt
   - **sonst:** Fenster
3. **Obergeschosse:** Fensterachsen, je Geschoss wiederholt.
4. **Zeichnen mit Platzhaltern:** Jede Rolle bekommt eine eigene, gedämpfte Platzhalterfarbe mit dünnem Rahmen. Damit sieht man in der Welt, ob jede Tür und jede Ladenfront an der richtigen Stelle sitzt.
5. **Nur an den Probestellen** kommen die zwei abgenommenen Bilder aus der Stilprobe, Versuch 2, dazu:
   - Bild 1 als Obergeschoss-Feld je Achse
   - Bild 2 als Erdgeschoss: links Haustür, rechts Kiosk (Kiosk nur bei Läden der Art `kiosk` mit Schaufenster links daneben)
   - Mauerstücke: Putzstreifen aus Bild 1
   - Das gilt nur für Körper der Bauarten altbau und mitte (Gründerzeit); alle anderen Bauarten bleiben bei Platzhaltern.
   - Probestelle = Haus mit einem Körper höchstens 45 m vom Probepunkt (ganzes Haus, nicht einzelne Körper).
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
- **Hochladen geht** (Irrtum korrigiert am 06.12.): Arbeitszweig `claude/optik-raster` auf Basis `claude/ausbau-gesamt`.
- **Häuser mit schiefer oder gebogener Front:** Das Raster geht von gerader Front aus; bei Vielecken nehme ich je Wandstück eigene Achsen. Was dabei schiefgehen kann, misst R4 (siehe Abschnitt 5).
- **Leistung:** Mehr Felder bedeuten mehr Rechenarbeit im Shader. Ohne Grafikkarte kann ich das nicht beurteilen. Gemessen werden sollte auf deinem Mac über den eingebauten Browser der Desktop-App (`claude/the-block-gpu-tests.md`). Bei der Probe ging das nicht: Die Spielfassung hat 30 MB (Grenze einer Artifact-Seite 16 MiB), und die Test-Brücke im Motor fehlt noch. Die Probe ist deshalb in der Cloud (SwiftShader) geprüft.
- **Wiederholung:** Mit einem einzigen Obergeschoss-Bild sieht die Probe eintönig aus. Das ist gewollt; die Vielfalt kommt in Schritt 3.

## 5. Woran man sieht, dass es fertig ist (Prüfungen werden vor dem Bau geschrieben)
| Nr. | Was unbemerkt falsch sein kann | Messung | Ausgangswert heute |
|---|---|---|---|
| R1 | Ladenfront nicht am Laden | Jeder Laden an der Wand hat eine Ladenfront-Achse; der Türpunkt liegt in ihr (Abstand zur Achsmitte ≤ halbe Achsbreite + 0,1 m) | 0 von 645 (heute gibt es keine Ladenfront-Achsen) |
| R2 | Haustür an falscher Stelle | Jeder Körper mit eigener Haustür hat genau eine Tür-Achse, der Türpunkt liegt in ihr | erster Lauf: 20 Befunde (Tür bis 1,5 m neben der Achsmitte) → Tür mittig |
| R3 | Ladenfront ohne Laden | keine Ladenfront an Körpern ohne Laden | – |
| R4 | Achsen zu schmal oder zu breit | Achsbreite 2,4–5,0 m; Mauerstück an der Ecke 1–2,4 m (Rolle B); Wände unter 2,4 m eine Achse B | zweiter Lauf: 38 Endachsen 1,24–1,54 m → Mauerstück |
| R5 | Geschosse falsch | Anzahl der Fensterreihen = `stock`; Erdgeschoss ≥ 2,6 m, Obergeschoss ≥ 2,4 m | – |
| R6 | Bild am falschen Haus | Bilder der Stilprobe nur an altbau/mitte in den Probehäusern; im Probebetrieb kein Raster außerhalb | – |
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

## Stand der Probe (06.12.2026, abends)
- Spieldatei: Spielfassung mit `SPIEL_RASTER=probe` (30,4 MB), 56 Körper an 5 Stellen, 18 Läden, 22 Haustüren.
- Test `test/k3-raster-welt.cjs`: R0–R7 grün; größter Abstand Tür–Achsmitte Laden 0,05 m, Haustür 0,02 m; Achsen 2,42–4,75 m. Gegenprobe (Türen 4 m verschoben): R1 und R2 rot, wie gewollt.
- R8: Ladetest ok, Spiel-UI UI0–UI7 ok, Spielfassung SF0–SF8 ok (im Paralleldurchlauf einmal SF5 „Überfall“ rot, allein grün; auch an der Fassung ohne Raster allein grün).
- Bilder der 5 Stellen mit Vorbild 01 und 04 daneben: Probe-Blatt (Cloud, SwiftShader).
- Behoben in der Probe: Durchfahrt bekam dunkle Platzhalter neben der echten Lücke (jetzt keine D-Achse an geteilten Körpern); Mauerstücke an Bildhäusern waren grau (jetzt Putz aus Bild 1, auch in den Obergeschossen statt gestauchter Fenster).

## Probe 2 (06.12.2026, Okay 17:46 „okay!“, geänderter Umfang 17:48 „passt“)
**Anlass:** Befunde des zweiten Prüfers zu Probe 1 (Erdgeschoss wie Obergeschoss, Fenster 0,4–0,6 m über dem Gehweg, kaum Haustüren, Eckladen nicht an der Ecke, Durchfahrt ohne Decke) und der Wunsch des Projektinhabers (17:46): nicht flicken, sondern Systeme bauen, die zueinander passen.
**Entscheidungen der Fragerunde (17:26–17:40):** Sockel jetzt; Achsen zurück auf 2,5–3,6 m; Tür mittig, Achsen dürfen ungleich breit sein; nicht teilbarer Rest = Fensterachse plus Mauerstück; eigene Haustür; Laden bis an die Ecke; Durchfahrt jetzt mit in die Probe; Ladenname „Spätkauf Rund um die Uhr“ später bei den Läden.

**Was gebaut ist (System statt Flicken):**
1. **Wandart je Wand** (`strasse`, `hof`, `durchfahrt`, `brand`) – die Art bestimmt das Bild (Tabelle `_RWART`): Straße → Raster, Durchfahrt → glatte Wand, Hof und Brandwand → vorerst das bisherige Bild der Bauart.
2. **Achsen 2,5–3,6 m:** Türachse mittig auf dem Türpunkt (halbe Breite 1,25–1,8 m, so gewählt, dass die Stücke daneben teilbar sind); übrige Stücke gleichmäßig geteilt; nicht teilbarer Rest wird Mauerstück (B).
3. **Erdgeschoss-Zonen** als eigene Felder: Sockel, Öffnung, Gesims; Höhen je Rolle in `D.rasterZonen` (Varianten O = ohne, A 0,9/0,3 m, B 1,1/0,4 m, C 1,4/0,5 m; Voreinstellung B; in der Probe unten in der Mitte umschaltbar, `?rv=`). Sockel und Gesims sind Platzhalter; die Bilder der Grundteile kommen in diese Felder.
4. **Vorgemerkte Haustür (H):** Wo die Haustür auf der Ladentür liegt, wo eine Straßenwand über 25 m ohne Haustür ist oder ein Haus an der Straße gar keine hat, markiert das Raster die Stelle (braun-violett gestreift). Keine echte Tür – die kommt über die Hausdaten (eigener Bauzettel, offen).
5. **Laden an der Straßenecke:** Liegt die Mitte der Ladenachse bis 12 m von der Ecke, werden die Achsen bis zur Ecke Schaufenster. Die 12 m sind meine Setzung (gemessen: Ladentüren der Eckhäuser der Probe liegen 10–11 m von der Ecke, der Kiosk 17 m) – **zur Abnahme am Bild**.
6. **Unterseite:** Körper, die mindestens 2 m über dem tiefsten Körper ihres Hauses beginnen, bekommen eine Unterseite (Decke der Durchfahrt; gilt für jeden solchen Körper).
7. Stelle 3 (Wohnstraße) verlegt auf 1062/630 (vorher stand ein Wagen im Bild).

**Prüfungen (vor dem Bau geschrieben, `test/k3-raster-welt.cjs`):** R4 neu, R9 (Fensterachse: Sockel ≥ 0,9 m, Gesims da), R10 (Haustür T/H je Haus an der Straße; kein Stück über 25 m), R11 (Ecke mit Laden), R12 (Decke und Innenwände der Durchfahrt, unabhängig nachgerechnet). Gegenproben: Türen verschoben → R1/R2 rot; `--gegenprobe=zonen` (Variante O) → R9 rot.
**Ergebnis:** R0–R12 grün (R8: Ladetest, SF0–SF8, UI0–UI7 grün, nacheinander gelaufen); 54 Körper, 18 Läden, 20 Haustüren, 18 vorgemerkte Haustüren, 6 Wände mit Laden bis zur Ecke, 2 Durchfahrten mit Decke und 4 Innenwänden; Achsen 2,51–3,59 m; Hauptspieldatei unverändert. Ausgabe: `art/spiel/raster/probe/pruefung-probe2.txt`.
**Fehler in der Prüfung gefunden:** R6 suchte Bildschlüssel mit `^r_`, die Schlüssel heißen `ri_…` – R6 hat in Probe 1 nie ein Bild gesehen. Behoben (`^ri_`).

**Grenzen:**
- Viele Mauerstücke (35 in 97 Wänden): Folge von „Tür mittig“ plus „2,5–3,6 m“. Echte Fassaden verteilen den Rest auf breitere Pfeiler zwischen den Fenstern; das wäre die abgelehnte „breite Achse“. Am Bild entscheiden.
- Wand an der Durchfahrt wird ganz glatt, auch wenn die Durchfahrt nur an einem Teil der Wand liegt (Nachbarhaus).
- Fensterbilder im Erdgeschoss sind in der Höhe gestaucht (Feld 2,7 m statt 4 m) – verschwindet mit eigenen Erdgeschoss-Bildern.
- Getestet in der Cloud (SwiftShader), nicht auf dem Mac (Datei 30 MB, Grenze 16 MiB; Test-Brücke fehlt).

**Zweiter Prüfer zu Probe 2 (06.12., abends) – Befunde offen:**
- Regel: Eckladen (kein Eckpfeiler, Tür fern der Ecke, 12 m zu lang; echt 1–2 Achsen je Seite, Tür an der Ecke); Durchfahrt ohne Sturz/Bogen und achsbreit; Türfeld achsbreit statt türbreit; Sockel zu niedrig und überall gleich (echt Hochparterre 1,4–2 m, je Haus verschieden), kein Schildband über Läden; Achsen ungleich statt symmetrisch, Rest gehört als breitere Pfeiler an beide Hausränder.
- Umsetzung: Sockel bricht an Türbild/Fallrohr ab; Fensterbild gestaucht; Kiosk-Bild überschreibt die Zonen; Boden der Durchfahrt ohne Pflaster; kein Pfeiler zwischen Laden und Haustür.
- Variante: C am ehesten echt, wenn das Erdgeschoss höher wird (3,8–4,5 m); sonst B.

## Probe 3 (06.12.2026, Antwort 18:36: „1. A 2. Ecken sollen einfach normal sein, wie in echt. schaufenster endet halben meter vor der eckkante oder so 3. Nein 4. Ja“)
- **Variante A** ist Voreinstellung (Sockel 0,9 m, Gesims 0,3 m).
- **Ecken normal:** Die Sonderregel „Laden bis an die Ecke“ (12 m) ist entfernt. An jeder Straßenecke steht ein Eckpfeiler von 0,5 m (Rolle E); Laden und Schaufenster bleiben dort, wo die Karte sie hat, und enden vor dem Pfeiler.
- **Mauerstücke** bleiben (stören nicht).
- **Tür und Durchfahrt als Feld in der Achse:** Haustür (vorgemerkt und ohne Bild) 1,6 m breit und höchstens 2,7 m hoch, Mauer links und rechts mit Sockel, Sturz darüber; Durchfahrt-Achse entsprechend (2,2–3,3 m breit, höchstens 3,2 m hoch). Die echte Durchfahrt (Lücke) bekommt vorn und hinten einen Sturz von der lichten Höhe der Hausdaten bis zur Decke (an der Probestelle 3,6 m licht bei 4,2 m Erdgeschoss).
- **Prüfungen:** R11 neu (Eckpfeiler 0,5 m an jeder Straßenecke, 31 Ecken), R13 (Tür-/Durchfahrtfeld mit Mauer und Sturz, 18 Felder; Sturz an der echten Durchfahrt). R0–R13 grün, Gegenproben schlagen an, Ladetest/SF/UI grün; Ausgabe `art/spiel/raster/probe/pruefung-probe3.txt`. Blatt: `art/spiel/raster/probe/raster-probe3-blatt.jpg`.
- **Offen:** zweiter Prüfer zu Probe 3 (läuft vor dem Stadtbau), Probe-Okay; Befunde aus Probe 2, die bleiben: Kiosk-Bild überschreibt die Zonen, Fensterbild gestaucht, Boden der Durchfahrt, Symmetrie der Fassade, Sockelhöhe je Haus, Schildband über Läden, echte Haustüren (Hausdaten).
