# Bauzettel: Teilung ausbessern nach den Bildern vom 17.11. (L2d) – zum Okay

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Ausbesserung L2d (17.11.), nicht zeigbar – ersetzt durch den Neubau. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 17.11.2026, 02:50 · Auftrag 2026-11-17-0141, Okay 02:25 (Auftrag 2026-11-17-0225) · **Probe gebaut, zweiter Prüfer: nicht zeigbar – nichts in Karte oder Spieldatei**

## Warum
Der Projektinhaber hat L3 an sich abgenommen („An sich ja“), aber 22 Bildschirmfotos mit komischen Stellen geschickt („Archiv 2“; Wortlaut im Auftrag). Erst wenn sie ausgebessert sind, geht es weiter. Alle Stellen liegen in der **Teilung (L2)**, nicht im Boden (L3). Ausnahmen: das Bild „Wasserrand wellig“ (Frage 2 im Auftrag) und das Gewerbe (nächste Runde Hafen/Gewerbe).

## Wie die Stellen gefunden wurden
- Jedes Foto ist der Karte zugeordnet: Der Maßstab und die Lage wurden über den Straßenraum gesucht (Überdeckung 0,51–0,68). Die Stichprobe 012149 liegt deckungsgleich mit dem Plan.
- Die roten Kreise wurden in Weltvielecke umgerechnet und die Grundstücke darin mit Kennzahlen aufgelistet: `art/karte3/befunde-1117/kreise.json`.
- Die Werkzeuge liegen in `art/karte3/befunde-1117/` (Hilfsskripte, ändern nichts).

## Die Ursachen (nachgewiesen mit `GT_DEBUG=1` an den gemeldeten Blöcken)

| Nr. | Was man sieht | Ursache im Code (`tools/karte3/geo_teilung.py`) | Bilder (Uhrzeit des Fotos) |
|---|---|---|---|
| U1 | **Schmale Streifen und Arme**: ein Grundstück läuft als 4–8 m breiter Streifen hinter einer Reihe entlang. Ein Beispiel ist Nr. 326 am Rathaus mit 22 × 68 m bei 549 m². | Variante „Ring“ (`teile_stueck`, Z. 247–248 und 269): Jede Straßenseite bekommt eine Reihe mit fester Tiefe (Altstadt 20 m), egal wie tief der Block ist. Was innen übrig bleibt, ist schmaler als ein Hof (unter 12 m). `aufraeumen` (Z. 487–506) hängt diesen Rest an **einen** Nachbarn, so entsteht ein L mit langem Arm. `fehlerzahl` (Z. 533–560) zählt keine Arme. Deshalb gewinnt „Ring“ die Wahl, z. B. in Block 66 mit 3 gegen 16 Fehler. | 011730, 011846, 012105 = 012638, 012149, 012227 (unten), 012359, 013259 – Wahl „Ring“ nachgewiesen in den Blöcken 15, 18, 66, 151, 175, 192, 213 |
| U2 | **Kerben, Stufen, Doppellinien** von 1–2 m an Rückgrenzen und Ecken | `aufraeumen` (Z. 487–506) hängt auch Kleinstreste von 3–9 m² an einen Nachbarn an (Vereinigung). Dabei entstehen zusätzliche Ecken (5–7 statt 4) und Kanten unter 2 m. Die Grenze wird nicht gerade gezogen. In L2 sind es 66 kurze Grenzkanten, die Grenze von P10 ist 0. | 011703, 011926 (oben, links), 012925, 013352 (links) – nachgewiesen in Block 225 (Reste 3, 3, 4, 9 m²) und Block 16 |
| U3 | **Fächer und spitze Winkel** an gebogenen und schrägen Straßen, Höfe mit Zipfel bis 3° | `schlecht()` (Z. 483–486) prüft nur die Arten Reihe, Kopf, Eck und Zus. **Höfe werden nie geprüft:** 8 der 10 Grundstücke mit Winkeln unter 30° sind Höfe. `keil()` (Z. 439–446) erlaubt Keile an Blockecken unter 60°. | 012736, 012806, 012857, 013214, 013530, 012227 (oben) |
| U4 | **Sehr große Eck- und Hofgrundstücke** an der Straße, z. B. 1 393 m² (Nr. 2547), 1 845 m² (Nr. 1197), Hof mit 1 112 m² bis an die Straße (Nr. 220) | Zusammenlegen nach SB16 c ist bei Eckgrundstücken bis 2 × max(2 × max, 35 m) Front erlaubt (Z. 552), in der Altstadt also bis 70 m. Ein Hof bekommt einen Gang zur Straße (Z. 510–523). Das ist so gebaut und bekannt (Befund L2b „große Eckgrundstücke“). | 011926 (unten), 013557, 013214, 013637 |
| – | Gewerbe am Güterbahnhof | nächste Teilungsrunde Hafen/Gewerbe „realistisch“ mit Vorbild (Entscheidung 23:54) | 013725 |
| – | Wasserrand wellig | Der Wasserrand wird aus 3-m-Feldern gezeichnet (L3, P8 Wasser) | 013343 – Frage 2 |

**Unklar:** Im Foto 012806 steht „Kann weg“ auf dem Krankenhaus, der Kreis daneben liegt um die Ecke der Grundstücke 2862, 2867 und 2868 (kleines Dreieck und gebogene Rückgrenze). Gemeint ist entweder das kleine Stück, das wegkann, oder das Krankenhaus selbst – Frage an den Projektinhaber.

## Was gebaut wird (nach Okay)
1. **Prüfungen zuerst** (`pruef_geo.py`, je mit Gegenprobe):
   - **P13 Arm:** Teil eines Grundstücks, der schmaler als 6 m ist (Öffnung mit 3 m), über 20 m² und über 10 % der Fläche. Ausgangswert L2: 75 Grundstücke.
   - **P14 Füllung:** Fläche geteilt durch das kleinste umschließende Rechteck unter 0,5, außer bei Eckgrundstücken in L-Form. Ausgangswert: 42.
   - P10 zählte Höfe schon (Winkel unter 30°: 10, davon 8 Höfe); die Lücke war im Generator (`schlecht()` prüfte Höfe nie).
   - P10 kurze Grenzkanten: Ausgangswert 66.
   - Alle neuen Zahlen gehen auch in `fehlerzahl` (die Wahl je Block).
2. **U1: SB16 wie am 22:53 präzisiert.** In normal großen Blöcken kein Ring, sondern zwei Reihen (keine unter 18 m), Tiefe aus dem Block: Ist der Hof dahinter schmaler als 12 m, reichen beide Reihen bis zur Mitte (`fuell_tiefe`). Ring oder ein Grundstück nur bei messbar zu kleinen oder schiefen Blöcken. Es bleibt kein Streifen. (Die Präzisierung steckt schon in der dritten Fassung, Commit ca1e001, die schlechter maß – deshalb diesmal mit P13/P14 in der Wahl.)
3. **U2: Reste nicht anhängen, sondern Grenze verschieben.** Ein Rest unter `min × 8` m² wird dem Nachbarn zugeschlagen, indem dessen Grenze **gerade** bis zum Blockrand verlängert wird (Schnitt rechtwinklig zur Front wie N3), nicht durch Vereinigung.
4. **U3: Höfe und Eckgrundstücke an Rundungen prüfen.** `schlecht()` prüft auch Höfe auf spitze Winkel. An gebogenen Straßen gehen die Schnitte vom Mittelpunkt der Rundung aus (Fächer wie bei Hamburger Eckgrundstücken an runden Ecken) – **Vorbild nötig, vor dem Bau suchen** (F48), sonst Frage.
5. **U4 bleibt nach SB16, außer der Projektinhaber will kleinere Ecken.** Frage: Eckgrundstück höchstens so breit wie zwei normale (Altstadt 22 m)?
6. Probe an den 22 Stellen (vorher und nachher nebeneinander), zweiter Prüfer, Okay, dann Stadt, L3 neu bauen (Boden und Felder folgen von selbst), Ladetest, Sturzkarte.

**Nicht in diesem Zettel:** Wasser (Frage 2), Hafen und Gewerbe (eigene Runde mit Vorbild), Häuser.

**Bilder:** keine fal-Bilder. Prüfbilder aus dem Plan und dem Spiel.

**Fertig, wenn:** P13, P14 und kurze Grenzkanten an den 22 Stellen 0, in der Stadt besser als der Ausgangswert und nirgends schlechter (P1–P12); der zweite Prüfer findet an den 22 Stellen nichts mehr; Ladetest und Sturzkarte bestanden.

## Probe 17.11. (Auftrag 2026-11-17-0225, zwei Runden zwischen 02:26 und 02:50)
- **Prüfungen vorher:** P13 Arm und P14 Füllung in `pruef_geo.py`, Eck-Grenze P5 je Front ≤ 2 × max (Antwort 3). Gegenprobe (Arm von 4 × 63 m an einem achten Grundstück) schlägt bei allen an. Ausgangswert Stadt `art/karte3/geo/ausgangswerte-l2d-stadt.json`: P13 29 Arme, P14 39, P5 Breite 137 (mit der neuen Eck-Grenze), P10 66 kurze Kanten.
- **Gebaut (nur Probe, 26 Stellen, 31 Blöcke):** `art/karte3/geo/stand-l2d-probe.json`; Vergleich ohne Sprung `stand-l2d-probe-ohne-sprung.json`; Bilder `art/karte3/probe-geo-l2d/` (je Stelle Meldung | vorher | Probe | ohne Sprung; Übersichten `blatt1-streifen.png`, `blatt2-kerben.png`, `blatt3-rest.png`).
- **Code (`geo_teilung.py`):** Ring nur, wenn unregelmäßige Stücke mehr als die Hälfte des Blocks ausmachen (`regelmaessig`, Maß der dritten Probe); Tiefe je Reihe als Stufe des Medians (Sprung nur zwischen den Reihen); Arme, Füllung, spitze Höfe und Eck-Grenze in `fehlerzahl`; Höfe mit Zipfel gelten als schlecht; Eckgrundstück nicht über 2 × max zusammenlegen; kleine Reste an der Verlängerung einer Seitengrenze teilen (`rest_teilen`). Schwellen als „eigene Wahl“ markiert.
- **Runde 1:** Sprung je Stück statt je Reihe (Befund des zweiten Prüfers) – kurze Kanten 17 → 74. **Runde 2** (Sprung je Reihe, `rest_teilen` nur an Seitengrenzen):

| Prüfung (dieselben Blöcke) | vorher (L2) | Probe | ohne Sprung |
|---|---|---|---|
| P13 Arme | 18 | 7 | 3 |
| P14 Füllung unter 0,5 | 15 | 6 | 3 |
| P3 ohne Front | 3 | 0 | 0 |
| P12 zu viele Ecken | 40 | 35 | 30 |
| P10 kurze Grenzkanten | 17 | **43** | 45 |
| P5 Breite außerhalb | 30 | **42** | 33 |
| P5 Tiefe über 35 m | 3 | **9** | 8 |
| P4 schief | 22 | 23 | 24 |

- **Zweiter Prüfer Runde 2: „nicht zeigbar“.** Behoben: 012359, 011846, 011703, 011926, 012857 (Bogen); teilweise: 011730, 013557, 012227, 013352, 013530. **Nicht behoben: 012149** (Querstreifen etwa 63 × 17 m hinter der Reihe, nur eine Front) und **012806** (das Dreieck ist nur etwa 10 m verschoben). Neu: große Einzelstücke (013352: 31 × 45 m), Zickzack-Naht zweier Fächer (011730). Die 43 kurzen Kanten liegen fast alle an der gemeinsamen Rückgrenze zweier Reihen (Versatz 0,02–0,5 m), gehäuft in den Blöcken 175, 66, 151, 221, 225. Die Ursache ist nicht nachgewiesen. Die Restteilung ist es nicht: Ohne sie waren es in Runde 1 69 statt 74.
- **Nach dem Bauzettel (Grenzen und Risiken) wird nicht weiter geflickt, sondern gefragt.**

## Grenzen und Risiken
- **Drei-Flicken-Grenze:** Die Teilung wurde schon mehrmals nachgebessert. Schritte 2 und 3 ändern deshalb die Regel (Tiefe aus dem Block, Grenzen verschieben statt Reste anhängen) und sind kein Flicken einzelner Stellen. Schlägt die Probe fehl, wird nicht weiter geflickt, sondern gefragt.
- Andere Tiefen ändern Grundstücke auch außerhalb der 22 Stellen. Das wird gemessen (Zuordnung P11, Zahl je Art).
- Ohne Grafikkarte sieht der Projektinhaber das Laufen; ich prüfe Bilder und Zahlen.

## Quellen
- `stadtbau-regeln.md` SB5 (Reihen, 35 m, Sprung), SB13 (Gang), SB16 a–c und Präzisierung 22:53 („Ring oder ein Grundstück nur bei messbar zu kleinen oder schiefen Blöcken“, keine Reihe unter 18 m) – Stand Fassung 12, 16.11., 22:54.
- `kartenregeln.md` A23 (zwei Reihen, Hof dazwischen, Häuser 12–16 m) – Stand 16.11.
- `bauzettel-karte3-geometrie.md` (L2, Befunde L2b, L2c, L2 Stadt; Zweiter Prüfer L3) – Stand 17.11., 01:10.
- Vorbild für Schnitte an runden Ecken: **fehlt noch** (Punkt 4).

## Annahmen (vor dem Bau an den Daten geprüft, 17.11. zwischen 01:50 und 02:14)
- Die Fotos zeigen `dist/der-block-karte3.html` (Titel „L3 · Boden und Felder aus der Geometrie“ in jedem Foto) – geprüft.
- Die Zuordnung Foto → Karte stimmt: Überdeckung des Straßenraums 0,51–0,68 in allen 22 Fotos; 012149 visuell deckungsgleich (Grundstücke 308–327, Rathaus) – geprüft.
- Die Wahl „Ring“ erzeugt die Streifen: in 7 gemeldeten Blöcken mit `GT_DEBUG=1` nachgewiesen (Füllung der Streifen 0,21–0,49) – geprüft.
- Höfe werden in `aufraeumen` nicht geprüft: Z. 485 gibt für „hof“ `False` zurück – geprüft; 8 von 10 spitzen Winkeln sind Höfe – gemessen.
