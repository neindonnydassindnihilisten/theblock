# Bauzettel: Gerade Grenzen und je Block das Bessere (Auftrag 2026-11-17-1403)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Gerade Grenzen und je Block das Bessere, gebaut 17.11. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Anlass: drei Bilder des Projektinhabers (17.11., 13:45, 13:50, 13:55) mit seltsamen Grundstücken. Antwort mit Ursachen 13:5x, Okay 14:03
(„okay, höfe in der skizze sind gut, achte auf einen zugang. prüfe, ist das realistisch?“), Vorschlag 2 nach Messung geändert: „Je Block das Bessere“.

## Was gebaut wird
1. **Gerade Front (Block 177):** Durchgehende Grundstücke (von Straße zu Straße) bekommen ihre Seitengrenzen von der geraderen der beiden Fronten,
   nicht von der um wenige Zentimeter längeren. `geo_teilung2.py`, `knick()` und `teile_stueck()` („Durchgehende Zone“).
2. **Je Block das Bessere:** Die schwierigen Blöcke (nicht „einfach“, 45 von 254) nehmen die Teilung L2 mit weniger Formfehlern
   (`geo_teilung.fehlerzahl`): den eingefrorenen Stand vom 16.11., 23:46 oder dieselbe Teilung mit ihrem heutigen Code. Gleichstand → eingefroren.
   `geo_teilung2.py`, `baue()`.
3. **Höfe:** keine Änderung an der Teilung. Höfe wie in der Skizze `art/karte3/skizze-hoefe-block224.png` (Haus vorn, dahinter je Grundstück
   ein Hof, zusammen der Innenhof). Zugang: siehe „Zugang“.
4. Sprungpunkte „Test: Teilung – Gerade Grenzen (Block 177 …)“, „… Höfe wie Skizze (Block 224 …)“, „… Je Block das Bessere (Block 14)“.

## Was nicht
Keine neue Bauregel; Block 212 (Eck 1 393 m²) bleibt, weil der heutige Code dort mehr Formfehler hat (9 gegen 6) – später Malwerkzeug.
Häuser, Tore und Durchgänge werden hier nicht gebaut (Lieferung B).

## Zugang zu den Höfen
- Gemessen 17.11.: jedes Grundstück hat eine Straßenfront (0 ohne), jedes Hof-Grundstück mindestens 6 m Front (48 Höfe, 0 ohne Zugang).
- Für die Hinterhöfe der Reihen gilt mit Lieferung B: Zugang durch das eigene Haus (Hausflur bis zur Hoftür oder Durchgang im Vorderhaus);
  dazu im Block Tordurchfahrten, damit die Figur in den Innenhof kommt. **Vorschlag zum Okay:** je Blockseite über 40 m eine Tordurchfahrt
  (3 m breit, Erdgeschoss), Mauern zwischen den Höfen rund 2 m.

## Quellen
- `docs/plan/stadtbau-regeln.md` SB5 (Stand 17.11., 03:04): Seitengrenzen rechtwinklig zur eigenen Front (N3); Lübeck: Grenzmauer auf der gemeinsamen Rückgrenze.
- `docs/plan/stadtbau-regeln.md` SB7 (Stand 15.11., 13:41): Häuser an der Front, 12–16 m tief, dahinter Hof.
- `docs/plan/stadtbau-regeln.md` SB13 (Stand 15.11., 13:41): Gänge durch ein Vorderhaus ins Blockinnere (Lübeck).
- `docs/plan/stadtbau-regeln.md` SB16 (Stand 17.11., 02:25): Hof-Grundstück erst bei Blöcken über 70 m; Eckgrundstück je Front höchstens 22 m.
- Lübeck, Archiv-Stichwortsammlungen (Stand abgerufen 17.11.): Vorderhaus „mit Durchgang“, „Tür zum Gang“, Wohnungen hinten mit Aus- und Eingang durch den Gang.
- Graz, Altstadt-Erläuterung (abgerufen 17.11.): Straßenfassade mit Einfahrten in den Hof.

## Annahmen (an den Daten geprüft, 17.11.)
- Block 177 ist „einfach“ und wird neu geteilt: geprüft, `block_einfach` = wahr.
- Die Südfront von 177 hat einen Knick, die Nordfront nicht: geprüft, Mittelstück 21,2 m bei 169,7° gegen −177,5°; Nord gerade (Sehne/Länge 1,000).
- Die Fächer entstehen in `schnitte()`, nicht beim Zusammenrücken: geprüft, Winkel vor und nach `zusammenruecken` gleich (10,3°).
- Der eingefrorene Stand L2 stammt aus älterem Code: geprüft, Stand gesichert 17.11., 03:04; `geo_teilung.py` zuletzt 02:54 geändert, ganze Stadt zuletzt 16.11., 23:46 geteilt; heutiger Code ergibt in Block 212 andere Grundstücke (624, 540, 469, 345 m²).
- Der heutige Code ist nicht überall besser: gemessen, 11 Blöcke besser, 15 schlechter, 19 gleich → je Block das Bessere.

## Zweiter Prüfer
- Runde 1: **nicht baureif** – „das Bessere“ nur nach `GT.fehlerzahl` machte die Blöcke 122 (Eck 75 → 89 m, Keil 5,7°), 213 (Splitter 6,8 m²),
  191 (Eck 26,5 → 41,8 m, durch die gerade Front) und 18 schlechter.
- Behoben: `verschlechtert()` (längere Front über 1 m, mehr Ecken unter 30°, mehr Grundstücke unter 20 m²); beide Änderungen nur, wo die
  Fehlerzahl nicht steigt und nichts davon schlechter wird; die gerade Front je Block mit und ohne gerechnet.
- Runde 2: **baureif mit Befunden** – 122, 191, 213, 18 unverändert, nichts sichtbar schlechter, zweiter Lauf Byte-gleich. Hinweise: P4 +1 in
  Block 175 (Grenzen rechtwinklig zur geraden Ostfront treffen die gebogene Westfront schräg – gibt es in echt); Block 124 unruhiger
  (zusammengelegtes Grundstück 961 m² in der Mitte); `verschlechtert` vergleicht die längste Front des Blocks, nicht je Grundstück, und zählt zu
  breite Reihen nicht (Block 222: 17–18 m) – für eine spätere Runde.

## Messung (vor dem Bau geschrieben: `tools/karte3/mess_faecher.py`, mit Gegenprobe)
| | vorher | nachher |
|---|---|---|
| Fächer (durchgehende Grundstücke, Grenzen über 5° auseinander) | 33 in 17 Blöcken, bis 20,1° | 15 in 11 Blöcken, bis 19,3° |
| Eckgrundstücke Altstadt über 880 m² | 1 (Block 212) | 1 (Block 212) |
| P3 ohne Front | 5 | 5 |
| P4 schiefe Seitengrenze | 74 | 75 |
| P5 Breite außerhalb / tiefer 35 m | 121 / 31 | 112 / 30 |
| P10 kurze Kanten / spitze Winkel | 26 / 8 | 25 / 8 |
| P12 zu viele Ecken | 81 | 76 |
| P13 Arme | 21 | 18 |
| P14 Füllung unter 0,5 | 12 | 12 |
| P15 Knicke | 593 | 592 |
| Höfe ohne Zugang (Front unter 6 m) / Grundstücke ohne Front | 0 / 0 | 0 / 0 |
| Sturzkarte (Klassen A–J) | 0 | 0 |
| L3: P8 / P9a | 1 367,7 m² / 2 | 1 367,7 m² / 2 (unverändert, Wasser und Straßenraum wie Auftrag 1231) |

21 Blöcke geändert (`geaenderte-bloecke.json`); Dateien in `art/karte3/teilung-1403/`.
