# Bauzettel und Bericht: Nacht 07.12.2026 (Auftrag 2026-12-07-0040-nacht)

**Auftrag (00:40):** „Ich hatte keine Zeit mir alles richtig anzuschauen, mache das morgen. Würde solange aber weiter die stränge laufen lassen bis morgen um 11.“ Auswahl: Türen, Trockenlauf Stadt, Mac-Tests, Leben; (00:41) dazu Grundteile, Läden erkennbar, Licht und Himmel, „die ganzen Böden usw. passend zu den Kartendaten“; fal „Bis 12 Bilder“.
**Freigabe (00:40):** „Alles. Nicht nur geplant sondern gebaut und getestet. Du darfst frei das Spiel ändern, sofern ein Backup bzw. Backups vom Spiel und den letzten Fassungen existieren.“
**Sicherung vor dem Bau:** Zweig `claude/sicherung-2026-12-07` (Stand 310050df = Raster Probe 3); Kopie der Spieldateien (Hauptspieldatei sha1 c2f47f8405d7, Spielfassung, Raster-Probe). Gearbeitet im Zweig `claude/optik-raster`; `main`, `claude/karte3`, `claude/gamedesign` und die Hauptspieldatei `dist/der-block-karte3.html` unverändert.

**Wichtig:** Das Probe-Okay zum Raster steht weiter aus. Alles hier ist gebaut und geprüft, aber **nicht abgenommen** – die Spieldatei `dist/der-block-spiel-raster-stadt.html` ist ein Vorschlag zum Ansehen. Jedes Stück lässt sich einzeln abschalten (Schalter unten).

## Was gebaut ist
| Strang | Was | Prüfung | Abschalten |
|---|---|---|---|
| Raster in der ganzen Stadt | 4 103 Körper, 31 490 Achsen, 2,50–3,60 m; Obergeschoss über der Durchfahrt ohne eigenes Erdgeschoss (Befund des Trockenlaufs: 37 Körper hatten 2,4 m hohe Geschosse) | `test/k3-raster-welt.cjs` R0–R13 grün, Gegenproben rot | `SPIEL_RASTER` weglassen |
| Haustüren als System | `tools/karte3/tueren.py` → `art/karte3/stadt-haeuser/tueren-spiel.json`: Regeln T1–T4 (Tür der Karte bleibt; Haustür neben dem Laden, Ladentür rückt dafür bis 1,5 m; Straßenwand über 25 m bekommt weitere Türen; Haus ohne Tür bekommt eine in der Mitte). 3 239 Haustüren an 3 189 Häusern, 45 Ladentüren verschoben (gelten in der Spielfassung auch für Menü, Marken und Taste O) | `test/k3-tueren.py` U1–U6; Nachtrag 03:20: Regel T1b (Tür, die an einen Laden stößt, rückt bis 1,6 m) und T4 auch über die Seitenstraße eines Eckhauses; **offen nur noch U1 bei G343** (Straßenwand 2,8 m zwischen zwei Ecken, keine 2,2 m frei) | `tueren-spiel.json` löschen |
| Grundteile | 6 fal-Bilder im Stil von Versuch 2 (Erdgeschoss Gründerzeit mit Sockel und Hochparterre, Obergeschosse Klinker, Platte, Nachkrieg, Ladenreihe, Böden) + 2 weitere Ladenreihen; `tools/karte3/grundteile.py` schneidet sie zu Feldern; Bausätze je Bauart (Gründerzeit: altbau/mitte/kern, einfach/hinterhaus, platte); Erdgeschoss-Bilder bringen ihre Zonen selbst mit (`voll`) | R6 prüft jedes Bild gegen den Bausatz der Bauart | `SPIEL_GRUNDTEILE=0` |
| Läden erkennbar | 12 Ladenfronten (Bäcker, Friseur, Gemüse/Eckladen, leer, Kneipe, Bekleidung, Bank/Post, Imbiss, Fleischer, Apotheke/Drogerie, Kaufhalle, Café) nach Ladenart; leerstehende Läden mit zugeklebter Scheibe; Schildbänder leer (Namen sind Design – Frage) | R1/R3 (Ladenachse an der Tür), C4 | mit Grundteilen |
| Böden | Kopfstein, Gehwegplatten, Asphalt, Hofpflaster aus dem Bodenbild (gespiegelt zu Kacheln), Maßstab nach Steingröße; Flächenarten aus den Kartendaten wie im Auftrag des Kollegen (Bild-Codes 101–110) | `test/k3-zugang-welt.cjs` C1–C5 | `SPIEL_BODEN` weglassen |
| Himmel | gedeckter Himmel: die alten Himmel entsättigt und zum Papierton der Referenz 6 gezogen (`tools/karte3/himmel_angleich.py`, keine neuen Bilder) | C2 | `SPIEL_GRUNDTEILE=0` |
| Autos als Bild | 3 fal-Ansichtsblätter (Ost-Kleinwagen, West-Limousine, Ost-Lieferwagen) als Atlas mit Durchsicht; Wagen im Verkehr und geparkt bekommen Seite, Dach (Haube, Kabine, Heck), Front und Heck; Laster über 6,5 m und Zweiräder bleiben Kästen | `test/k3-autos-bild.cjs` AB1–AB4, Gegenprobe | `?autobild=0` |
| Mac-Tests | Test-Brücke im Motor der Spielfassung (postMessage, feste Befehle: fertig, stand, orte, sprung, kamera, schritt, messe, bild; kein eval); `tools/karte3/mac_teilen.py` teilt die Datei für eine Artifact-Seite (Daten und Bilder als eigene Dateien, je unter 32 MiB) | auf dem Mac gemessen, siehe unten | `SPIEL_BRUECKE=0` |

## Gemessen auf dem Mac (07.12., 02:35, eingebauter Browser der Desktop-App, ANGLE Metal, Apple M5)
- Private Artifact-Seite „THE BLOCK GPU-Test Spielfassung“ (`6eeb0e3f-e90a-4385-8615-2b7d3f9d0fac`), Steuerung per postMessage von claude.ai aus.
- Zeichnen eines Bilds (nach `gl.finish`, 120 Bilder je Stelle): Mittel 0,4–0,8 ms, 95 % unter 1,6 ms, höchstens 2,5 ms – an Ampel, Markt, Meile, Platte, in Schulter- und Draufsicht. **Ob `gl.finish` unter Metal wirklich wartet, ist nicht geprüft**; die Zahl ist eher eine Untergrenze.
- Laufende Bildrate des Spiels im **verdeckten** Fenster: 34 Bilder/s (1,76 Mio. Dreiecke, 101 Zeichenaufrufe); im verdeckten Fenster drosselt der Browser, die echte Rate ist eher höher. Vergleich Cloud (SwiftShader): rund 1 Bild/s.
- Verkehr und Leute laufen auf dem Mac: 5–23 Autos und 16–40 Fußgänger im Umkreis je nach Stelle.

## Leben (Bestandsaufnahme)
- Verkehr, Fußgänger und Ampeln sind in der Spielfassung schon da (Rechenkerne `src/k3/verkehr.js`, `fuss.js`). In der Cloud wirkt die Stadt leer, weil das Spiel dort mit rund 1 Bild/s läuft und die Blase nur langsam füllt – auf dem Mac ist sie voll.
- Neu in dieser Nacht: die Wagen sind Bilder statt Kästen. Leute bleiben die gezeichnete Spielfigur, abgetönt (keine eigenen Figurenbilder).
- `test/k3-verkehr-motor.cjs`: an einer Stelle („Festnahme mit Streifenwagen“) zu wenige Autos in der Nähe (2 statt 3) – Befund von vorher, nicht geflickt.

## Was offen ist (Entscheidungen beim Projektinhaber)
1. Probe-Okay zum Raster (Probe 3) – dann gilt das Raster in der Stadt als abgenommen.
2. Bilder ansehen: Grundteile, 12 Ladenfronten, Autos, Himmel – passt der Stil? Ost/West-Autos zu nah an echten Modellen?
3. Ladennamen auf die leeren Schildbänder (Design, Sprüche, Namen: immer fragen).
4. Haustür nur als Bild im Raster oder auch begehbar (Hausdaten, `tueren-spiel.json` als Quelle)?
5. Ein schmales Eckhaus ohne Haustür (G343, 2,8 m Front zwischen zwei Ecken): Eckpfeiler dort weglassen oder so lassen?
6. Die fal-Originale (11 Bilder, Adressen in `art/spiel/grundteile/HERKUNFT.md` und `art/spiel/autos/HERKUNFT.md`) in „Generierte Visuals“ sichern; hier liegt nur die Bildschirmfassung.

## Quellen
- `claude/the-block-optik-plan.md` (06.12.): Reihenfolge Stilprobe → Raster → Grundteile → Läden → Auflagen und Dächer; „Läden erkennbar · Autos und Leute · Straße komplett · Licht und Himmel“.
- `claude/the-block-stilprobe-ergebnis.md` (06.12.): Technik-Absatz Versuch 2, Vorlagen Referenz 4 und 6.
- `docs/plan/bauzettel-raster.md` (06.12., Probe 3).
- `claude/the-block-gpu-tests.md` (06.12.): Weg über die private Artifact-Seite, Test-Brücke.
- `art/stil/final/` (12.11.): Referenz 3 (Autos), 4, 6.

## Annahmen (an den Daten geprüft am 07.12.)
- 3 189 Häuser haben eine Straßenwand; 435 Haustüren lagen auf einer Ladentür (gemessen im Trockenlauf, `rasterStat.tuer_ist_laden`).
- Die Spielfassung bekommt Bilder als data:-Adressen im Kit; Kit-Texturen werden auf 1024 × 1024 gezogen (Motor Zeile 156).
- `D.autos` ist im Motor schon belegt (Liste der Autos) – die Autobilder heißen deshalb `D.autobild` (Fehler beim ersten Bau, behoben).

## Zweiter Prüfer zur Nacht (03:20) – Befunde offen
- **Autos:** „ost“ und „liefer“ sind West-Formen, keine Ost-Wagen; „ost“ erinnert deutlich an VW Jetta I, „west“ an Audi 80 B2 (zu nah), „liefer“ an Escort-/Kadett-Kasten (mittel); alle ohne Kennzeichen, alle gleich verrostet. **Vorschlag: vor einer Abnahme neu zeichnen lassen (erfundene Ost-Formen), fal-Bilder nur nach Rückfrage.** Bis dahin abschaltbar mit `?autobild=0`.
- **Läden:** zu sauber und warm, ohne Spuren von 1996 (Plakate, Graffiti, Werbung); Bank 1996 eher saniert; „Kaufhalle“ im Altbau gibt es nicht → behoben 03:25: Supermärkte bekommen die Lebensmittel-Front, die Kaufhalle ist aus den neutralen Fronten genommen. Gleiche Front an zwei Kneipen nebeneinander (Wiederholung).
- **Einbau:** gespiegelter Asphalt als Muster sichtbar; Wohnstraßen im Gründerzeitviertel mit Asphalt und Mittelstrich statt Kopfstein (Straßenbelag ist eigenes System, nicht Teil der Nacht); Nahsicht verschmiert (Kachelauflösung); Fallrohr im Nachkriegsbild wiederholt sich; Dächer in der Schrägsicht ohne Schornsteine, alte Kit-Texturen neben neuen Zeichnungen.
- **Stil:** Fassaden und Kopfstein weitgehend im Stil, aber sauberer als die Referenzen; Asphalt und Gehwegplatten wirken im Spiel fotografisch.
- Wichtigste Entscheidung laut Prüfer: Grundteile-Weg (Stil Versuch 2) zusammen mit dem Raster-Okay abnehmen oder verwerfen; danach Dächer, Schrägsicht, Böden.
