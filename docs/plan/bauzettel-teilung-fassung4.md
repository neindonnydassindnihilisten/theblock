# Bauzettel: Teilung der Grundstücke, Fassung 4 – Tiefe, Reste, Keile (15.11.2026, 22:19; zum Okay)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Teilung auf Feldern (15.11.), überholt; die Entscheidungen (35 m Tiefe, Hof-Grundstück) stehen in `stadtbau-regeln.md`. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Gehört zu `geometrie.py` (Fassung 3, gebaut 21:05). Grundlage sind die Entscheidungen von 22:17 („Einverstanden mit beidem“), die 25 Befunde des zweiten Prüfers (`befunde-1115-2105.md`) und die Meldungen 22:12 (vier Stellen in der Nordvorstadt). Wird erst nach dem Okay gebaut.

## Warum (Ursachen, nachgewiesen in `tools/karte3/geometrie.py`)
1. **Keile und Fächer** (Meldung 22:12 Bild 1 und 3; Prüfer 1.1–1.7, 3.1): Zwischen zwei schräg zueinander laufenden Straßen ist die Rückgrenze die Winkelhalbierende (`teile_stueck`, `schneide(R, dn, ci - cj)`). Zur spitzen Seite hin werden die Grundstücke zu Keilen. Nichts gibt spitze Reste an den Nachbarn. Folge: Bauprüfung F13 meldet 54 Dreiecke und 55 spitze Ecken.
2. **Zu große Grundstücke** (Meldung 22:12 Bild 2 und 4; Prüfer 2.2, 3.4):
   - Die Reihen reichen bis zur Blockmitte, in der Gründerzeit 43–51 m tief.
   - `reihe` schneidet nur innerhalb der Straßenseite. Was darüber hinausgeht, bekommt das letzte Grundstück.
   - Bild 4 ist der Extremfall: `zerlege` schneidet den Block, und eine 40 m kurze Straßenseite trägt danach eine Reihe über 172 m Länge. Ergebnis: ein Grundstück mit 6.400 m² und 3 m Front.
3. **Seitengrenzen an gebogener Straße** (Prüfer 1.11, 2.3): Die Schnitte stehen rechtwinklig zur Sehne der Seite statt zur Straße an der Stelle, 7–24° daneben.
4. **Kopfzone an langen Querseiten** (Prüfer 3.5): Sie greift an jeder Querseite ab 55 m, auch wenn diese fast so lang ist wie die Front (Bild 3: 92 m zu 101 m).
5. **Messung „an der Straße“ zu großzügig** (Prüfer 2.7): Eine Kante bis 2 m vor dem Gehweg zählt als Front. Deshalb fiel ein Keil mit 1,5 m Front durch.

## Entscheidungen (22:17)
- **Tiefe höchstens 35 m** (Hamburg, Karolinenviertel: 22–35 m).
- **Rest hinter den Reihen:** Ein großer Rest wird ein eigenes Hof- oder Werkstattgrundstück (Vorbild Hamburg Neustadt, Kohlhöfen: rechtwinklige Straßengrundstücke, der Rest ein großes Grundstück). Kleine, spitze Reste gehen an den Nachbarn.

## Was
1. **Tiefe:** Jede Reihe endet höchstens 35 m hinter ihrer Straßenseite, mit einem Schnitt parallel zur Seite.
   - Bei Blöcken bis 70 m Tiefe bleibt die gerade Rückgrenze in der Mitte (SB5).
   - Bei tieferen Blöcken entstehen zwei Reihen zu höchstens 35 m, dazwischen der Rest.
2. **Keine Winkelhalbierende über die 35 m hinaus:** Zwei schräg zueinander laufende Reihen treffen sich nur dort, wo beide weniger als 35 m tief sind. Alles dahinter wird Rest.
3. **Rest:**
   - Rest ab der Fläche von zwei üblichen Grundstücken der Nutzung (Gründerzeit: 2 × 423 m²) und mit mindestens 6 m an einer Straße → eigenes Grundstück, Kennzeichen „Hof“.
   - Großer Rest ohne Straße → Zugang über einen **Gang von 6 m** zwischen zwei Reihengrundstücken. Vorbild: Hamburg, Gänge 6–8 m; SB13. Der Gang gehört zum Hofgrundstück.
   - Kleiner Rest → an das Nachbargrundstück mit der längsten gemeinsamen Grenze.
4. **Keile:** An den Nachbarn mit der längsten gemeinsamen Grenze geht jedes Teilstück,
   - dessen Ecke unter 30° nicht an einer spitzen Blockecke liegt (Maß wie Prüfung F13),
   - dessen Front unter der Mindestbreite der Nutzung liegt,
   - oder dessen Fläche unter min × 8 m² liegt (wie bisher im Aufräumen).

   Ein zusammengelegtes Grundstück besteht aus mehreren Vielecken; die gemeinsame Kante wird nicht gezeichnet. shapely ist nicht installiert, deshalb rechne ich ohne Vereinigung der Flächen.
5. **Endgrundstücke:** Auch hinter dem Ende der Straßenseite wird in Breiten der Nutzung geschnitten. Stücke unter der Mindestbreite gehen nach Punkt 4 an den Nachbarn. Kein Endgrundstück ist breiter als max der Nutzung.
6. **Gebogene Straße:** Jeder Schnitt steht rechtwinklig zum Stück der Straße, an dem er beginnt. Vorbild: Reutershagen, Grenzen fächerförmig, aber immer rechtwinklig.
7. **Kopfzone** nur an einer Querseite, die kürzer ist als die Front (N4: „kurze Seite“). Keine neue Zahl.
8. **Messung „an der Straße“:** Abstand zur Gehwegkante höchstens 1 m (der Umriss liegt höchstens 1 m daneben, gemessen im Auftrag 2041).

## Was nicht
- Keine Häuser, kein Netz, keine Nutzungen, keine anderen Viertel-Regeln.
- Die 21 restlichen Linien am Gehweg (F16) bleiben außen vor; sie haben eine andere Ursache und bekommen einen eigenen Vorschlag.
- Keine fal-Bilder (0 Bilder).
- Gewerbe, Hafen, Speicher und Siedlung bleiben ohne 35-m-Grenze; das ist Frage F1 unten.

## Quellen
- **SB5** (`stadtbau-regeln.md`, Fassung 8, Stand 15.11., 14:42/16:00, ergänzt 22:17): zwei Reihen, Rückgrenze gerade in der Mitte, rechtwinklig zur eigenen Front, keine Diagonalen, keine Sterne, Keile nur an spitzer Blockecke; Kopfzone ab 55 m an der kurzen Seite (N4).
- **SB6** (Stand 14:42): Breiten je Nutzung min–max, ± 30 %.
- **SB13** (beschlossen 13:41): Gänge und Höfe im Blockinneren.
- **Hamburg, Grundkarte 1:5000, Karolinenviertel** (gemessen 15.11.): Grundstücke 22–35 m tief, Gänge 6–8 m.
- **Hamburg Neustadt, Kohlhöfen** (gemessen 20:27, `art/vorbilder/messung-hamburg-1115/grundkarte-neustadt-kohlhoefen-10m.png`): Straßengrundstücke rechtwinklig je Straße, der Rest ein großes Grundstück.
- **Reutershagen** (`art/vorbilder/reutershagen-1115/`): Grenzen an gebogener Straße fächerförmig und rechtwinklig.
- **Zweiter Prüfer** 21:05–21:12 (`befunde-1115-2105.md`); **Entscheidungen** 22:17.

## Annahmen (vor dem Bau an den Daten zu prüfen)
- **A1:** 35 m gilt für den Blockrand (Altstadt, Gründerzeit, Hafenvorstadt). Geprüft 22:18: Tiefe im Median 18 / 23 / 24 m, über 35 m liegen 25 / 309 / 41 Grundstücke. In Gewerbe, Hafen und Speicher (Median 58 / 60 / 50 m) wären fast alle betroffen, deshalb Frage F1.
- **A2:** Die meisten großen Reste haben eine Straße oder lassen sich mit einem Gang erschließen. **Nicht geprüft**, wird in der Probe gezählt.
- **A3:** Ein Grundstück aus mehreren Vielecken bricht die Feldzuordnung nicht (Felder über den Mittelpunkt). Wird in der Probe gemessen: Lücke und Überlappung.
- **A4:** Die Probe rechnet wie die Stadt (gemeinsames Modul, geprüft im Auftrag 2105: neun Blöcke mit gleichen Zahlen).

## Messen (Prüfungen vor dem Bau schreiben, Ausgangswert jetzt)
| Prüfung | heute (22:18) | Ziel |
|---|---|---|
| Tiefe über 35 m (Blockrand, ohne Hof-Grundstücke) | Altstadt 25, Gründerzeit 309, Hafenvorstadt 41 | 0 |
| Fläche über max × 35 m (Blockrand, ohne Hof) | 25 / 82 / 3 | 0 |
| F13 Dreiecke im Block / spitze Ecken | 54 / 55 | 0 außer an spitzer Blockecke |
| Grundstück ohne Straße oder Gang (1 m) | neu zu messen | 0 |
| Messung der Geometrie (Lücke, Überlappung, Streifen) | 9 Blöcke über der Grenze | 0 |
| F12a ohne Front / F14 offene Enden | 26 / 38 | nicht schlechter |
| Grenzen rechtwinklig zur Straße an der Stelle (± 10°) | neu zu messen | ≥ 95 % |

Jede neue Prüfung bekommt eine Gegenprobe: Ein absichtlich falscher Fall muss gefunden werden.

## Ablauf
1. Prüfungen schreiben, Gegenproben, Ausgangswerte.
2. Probe an 13 Stellen: die neun Blöcke der Meldung 20:07, die vier der Meldung 22:12 und die Befundstellen. Jeweils vorher/nachher, mit dem Hamburger Vorbild daneben.
3. **Zweiter Prüfer vor dem Zeigen** (F51), danach das Bild an dich.
4. Dein Okay, dann Stadt, Ladetest, Sturzkarte, Spieldatei.
5. Drei-Flicken-Grenze: Zeigt die Probe dieselbe Art Fehler wieder, halte ich an und frage, statt nachzubessern.

## Grenzen und Risiken
- Das Zusammenlegen ohne shapely ist eigener Code. Probleme bei Kanten, die sich nur teilweise überdecken, sind möglich; die Messung zählt sie.
- Die Gänge sind neu. Wie sie im Spiel aussehen (Lieferung B), ist nicht geprüft.
- Rechenzeit der Karte heute rund 1,5 Minuten, danach etwas mehr.

## Woran fertig
- Alle Ziele der Tabelle sind erreicht.
- Der zweite Prüfer findet zu Frage 1 („gibt es in echt nicht“) nichts.
- Du nimmst das Probebild ab.

## Fragen an dich
- **F1:** Soll die 35-m-Grenze auch für Gewerbe, Hafen und Speicher gelten? Mein Vorschlag: nein, dort sind tiefe Grundstücke normal (Höfe, Hallen).
- **F2:** Ist der Gang von 6 m zum Hof in der Gründerzeit in Ordnung? Vorbild sind die Hamburger Gänge; bisher war SB13 nur für die Altstadt beschlossen.
