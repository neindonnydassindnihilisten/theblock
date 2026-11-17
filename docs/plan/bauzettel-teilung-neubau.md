# Bauzettel: Neubau der Teilung (Grundstücke) – zum Okay

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Neubau der Teilung (`geo_teilung2.py`), in der Stadt seit 17.11., 06:49. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 17.11.2026, 05:29 · Auftrag 2026-11-17-0304 (Bauzettel), Okay 05:01 „los“ (Auftrag 2026-11-17-0501) · **Probe gebaut, zweiter Prüfer: nicht zeigbar – nichts in Karte oder Spieldatei**

## Warum
- Die Teilung (`tools/karte3/geo_teilung.py`) wurde seit dem 16.11. mehrfach nachgebessert: zweite Probe, dritte Probe, L2 Stadt, Probe L2d in zwei Runden. Die Drei-Flicken-Grenze ist erreicht (CLAUDE.md 3).
- Die Probe L2d hat gezeigt, woran es liegt: Jede Reihe wird **für sich** als Fläche berechnet, mit Strahlen, Bändern, Stufen und Resten. Danach werden die Reste an Nachbarn gehängt („aufräumen“), und eine Wahl über eine Fehlerzahl nimmt die am wenigsten schlechte Fassung.
- Zwei Reihen, die getrennt gerechnet werden, treffen sich nicht genau. Daraus entstehen 43 Kerben von 0,02–0,5 m an der Rückgrenze. Angehängte Reste werden zu Armen und Streifen, z. B. am Rathaus.

## Grundidee
**Erst die Linien, dann die Flächen.** Für jeden Block entstehen zuerst die Linien:
- die Rückgrenze,
- die Grenzen der Kopfzone,
- die Seitengrenzen.

Aus Blockrand und Linien bildet `shapely.polygonize` die Grundstücke. Jede Grenze gehört dann genau zwei Grundstücken. Es gibt keine Lücke, keine Überlappung und keinen Versatz, weil es nur **eine** Linie gibt. Das ist dieselbe Richtung wie in „Karte 3 als Geometrie“ (Linien → Vielecke → Felder).

## Die Regel (je Block)
| Schritt | Regel | Vorbild |
|---|---|---|
| 1 | **Form des Blocks:** L-Blöcke an der Innenecke in zwei Stücke zerlegen (wie heute `zerlege`). Ein Stück ist regelmäßig, wenn es zwei gegenüberliegende lange Straßenseiten hat (Maß wie `regelmaessig`; 228 von 240 Stücken). | SB5-Zusatz L-Blöcke (16.11., 19:04), SB16 b |
| 2 | **Rückgrenze:** **eine gerade Linie in der Mitte zwischen den beiden langen Fronten**: Richtung = Mittel der beiden Frontrichtungen, Lage = gleicher Abstand zu beiden. | SB5 (Fassung 14: gerade in der Blockmitte), Lübeck (Glindmauer auf der gemeinsamen Rückgrenze, Kloaken in der Blockmitte) |
| 3 | **Tiefe:** Jede Reihe ist höchstens 35 m tief. Ist der Block tiefer als 70 m, liegen zwei gerade Rückgrenzen je 35 m hinter der Front. Dazwischen liegt **ein** Hof-Grundstück mit Gang von 6 m zur kürzeren Straße (35 Stücke). | SB5 (35 m), SB16 präzisiert 22:53 (Hof über 70 m), SB13 (Gang), Hamburg Kohlhöfen |
| 4 | **Flache Blöcke unter 36 m** (41 Stücke): keine Rückgrenze, die Grundstücke gehen von Straße zu Straße durch (zwei Fronten). Grund: keine Reihe unter 18 m. | SB16 22:53 („keine Reihe unter 18 m“), Prüfung P5 (durchgehend bis 36 m, Auftrag 2253) |
| 5 | **Kopfzone:** Eine kurze Seite ab 55 m bekommt eine Kopfzone von 20 m. Ihre Grenze ist eine gerade Linie parallel zur kurzen Seite. Darin stehen Grundstücke zur Querstraße. | SB5 N4, Hamburg Turnerstraße |
| 6 | **Seitengrenzen:** von der Front rechtwinklig zum eigenen Straßenstück (N3) bis zur Rückgrenze bzw. zur Grenze der Kopfzone. Breiten nach SB6 mit ± 30 % (N2). An gebogenen Straßen stehen die Grenzen fächerförmig, aber immer rechtwinklig zur Straße. Kreuzen sich zwei Grenzen vor der Rückgrenze, entfällt eine (das Grundstück wird breiter). | SB5 N2, N3; SB6; Reutershagen (Fächer an gebogener Straße) |
| 7 | **Eckgrundstück:** Die erste Seitengrenze jeder Straße an einer Blockecke liegt höchstens 2 × max hinter der Ecke. Das Stück dazwischen ist das Eckgrundstück an zwei Straßen. | SB16 b mit Antwort 17.11., 02:25 (2 × max) |
| 8 | **Schiefe Stücke** (12) und Dreiecke: Reihen nur an den Seiten mit Front; was ohne Front bleibt, wird **ein** Hof-Grundstück mit Gang. Ist es zu klein für einen Hof, kommt der Rest zum Nachbarn, über die gerade Verlängerung seiner Seitengrenze. Kleine Stücke unter 2 × üblich bleiben ein Grundstück. | SB16 b, SB5 (Keile nur an spitzer Blockecke) |
| 9 | **Kleine Splitter:** Kanten unter 2 m entstehen nicht, weil Linien nur an bestehenden Knoten enden. Eine Seitengrenze, die näher als 2 m an einer anderen oder an einer Blockecke endet, rückt auf diese (Knoten zusammenlegen). | SB16 a (keine Stufen unter 2 m) |

Nicht mehr im neuen Code:
- die Wahl über eine Fehlerzahl
- der Ring
- das Anhängen von Resten an einen beliebigen Nachbarn
- Strahlen je Meter
- Stufen

## Prüfungen (stehen schon, `pruef_geo.py`; dazu eine neue)
- Wie bisher: P1–P6, P10, P12, P13 (Arme), P14 (Füllung).
- **P15 neu, vor dem Bau geschrieben:** Rückgrenze gerade. Je Block wird die gemeinsame Grenze der beiden Reihen gemessen: Abweichung von einer Geraden höchstens 0,1 m, Knick höchstens 0.
- **Gegenprobe:** eine geknickte Rückgrenze in einem Block.
- **Ausgangswert:** L2 Stadt und die Probe-Blöcke (`ausgangswerte-l2d-stadt.json`, `ausgangswerte-l2d-probe.json`).
- **Fertig, wenn:** An den 26 gemeldeten Stellen und den 6 alten Probestellen sind P2, P3, P6, P10, P13, P14 und P15 gleich 0. In der Stadt ist jede Prüfung besser als der Ausgangswert, ausdrücklich auch kurze Kanten (66), Arme (29) und Füllung (39). Tiefer als 35 m: 0 außer bei Hof-Grundstücken.

## Ablauf
1. P15 schreiben, Gegenprobe, Ausgangswert.
2. Neuer Code in einer neuen Datei `tools/karte3/geo_teilung2.py`. Die alte Datei bleibt zum Vergleich und für den gesicherten Stand L3.
3. **Probe** an den 26 Stellen und den 6 alten Probestellen. Bilder: Meldung | L2 | Neubau | Hamburger Vorbild daneben.
4. Zweiter Prüfer („Was davon gibt es in echt nicht?“).
5. **Okay des Projektinhabers zur Probe.**
6. Stadt bauen, danach L3 neu (Boden und Felder; dabei die 2 Gehwegfelder am Markt). Ladetest, Sturzkarte, neue Spieldatei.
7. Danach `bauzettel-wasser-form.md`.

**Bilder:** keine fal-Bilder. **Was nicht in diesem Zettel steht:** Hafen und Gewerbe „realistisch“ (eigene Runde mit Vorbild), Häuser.

## Probe 17.11. (Auftrag 2026-11-17-0501, zwischen 05:01 und 05:29)
- **P15 vorher geschrieben:** Knicke in Grenzlinien (Punkte im Blockinneren mit genau zwei Grenzkanten und über 5° Richtungsänderung). Ausgangswert Stadt L2: 595. Gegenprobe (1 m Knick in einer gemeinsamen Grenze) schlägt an. Dabei die P10-Gegenprobe ortsunabhängig gemacht (sie setzte die kurze Kante immer an die erste Kante – bei Grundstücken aus polygonize oft die Front, dann zählte P10 nichts).
- **Code:** `tools/karte3/geo_teilung2.py` (neu). Probe an 32 Stellen (55 Blöcke): `art/karte3/geo/stand-neubau-probe.json`, Bilder `art/karte3/probe-geo-neubau/` (Meldung | vorher | Neubau; `blatt0-vorbild.png` mit Hamburg). **Während der Probe kamen rund zehn Zusatzregeln dazu** (Linien 5 cm über den Rand, Kopflinie rechtwinklig zu F1, zu lange Fronten nachteilen, Mittellinie in tiefen Zonen, Knick 6 m vor schräg getroffener Straße, Hof mindestens 12 m, schmale Zonen als Hof oder zum Nachbarn, Fächer hinten mindestens halb so breit wie min, spitze Stücke vereinigt; ein Keil-Zweig abgeschaltet).

| Prüfung (dieselben 55 Blöcke) | L2 | Neubau | Stadt L2 | Stadt Neubau (nur gemessen) |
|---|---|---|---|---|
| Lücke, Überlappung | 0 | 0 | 0 | 0 |
| ohne Front | 3 | 1 | 6 | 1 |
| P4 schief | 25 | 23 | 115 | 114 |
| P5 Breite außerhalb | 48 | 22 | 137 | 87 |
| **P5 Tiefe über 35 m** | 3 | **14** | 12 | **92** |
| P10 kurze Grenzkanten | 27 | 8 | 66 | 24 |
| **P10 spitze Winkel** | 2 | **9** | 9 | **21** |
| P12 zu viele Ecken | 54 | 17 | 138 | 59 |
| **P13 Arme** | 23 | **27** | 29 | **43** |
| P14 Füllung unter 0,5 | 16 | 4 | 39 | 24 |
| P15 Knicke | 135 | 103 | 595 | 540 |
| P7 Anteil wie Vorbild | 0,80 | 0,74 | 0,83 | 0,75 |

- **Zweiter Prüfer (eigener Agent, gestartet 05:20): nicht zeigbar.** Behoben 11 von 26 Stellen, teilweise 8, nicht 7. **012806:** das Dreieck ist noch da (Nr. 583, 18 m², 18°), dazu ein Hof als Streifen 12 × 117 m (Nr. 582). **012149:** der Streifen am Rathaus ist weg, aber neu eine Reihe 6 × 6 m (Nr. 172–175). Weitere Befunde: Grundstücke ohne Fläche (unter 0,5 m², 5 Stück); Sterne (mehrere Grenzen in einem Punkt: 013530, 011730, 013557, 013352); diagonaler Keil (012105/012638); Kleinstgrundstücke von 5–7 m Tiefe aus dem Nachteilen (rund 60, gegen A23 Haus 12–16 m); der Knick an den Enden widerspricht „Rückgrenze gerade“; Rest wird wieder mit dem Nachbarn vereinigt (das Aufräumen, das abgeschafft werden sollte); mehrere Schwellen ohne Vermerk „eigene Wahl“. Tiefe über 35 m: Blöcke 201, 277 (Hof bei knapp 12 m nicht erkannt, Streifen an die Reihe → 46 m) und 32.
- **Gut:** regelmäßige Blöcke (228 von 240 Stücken) – gerade Rückgrenze, rechtwinklige Seitengrenzen, keine Kerben (011846, 012359, 013259, 011926, 011703).
- **Schlecht:** gebogene, schiefe, keilförmige und sehr tiefe Blöcke.
- **Nach dem Bauzettel wird nicht weiter geflickt, sondern gefragt.** Eigener Fehler: die Zusatzregeln während der Probe waren wieder Flicken (F55).

## Probe 2 (Auftrag 2026-11-17-0536, „los“ auf drei Vorschläge; zwischen 05:37 und 05:46)
- **Nur die drei Entscheidungen** (Entscheidungen 17.11.): einfache Stücke mit dem Neubau, schwierige (gebogen, Keil, unregelmäßig) als „wenige große Grundstücke“ (`teile_gross`: die Zonen ohne Seitengrenzen); Hof mindestens 30 m breit; Grundstück beim Nachteilen mindestens 12 m tief. Dazu ein Programmfehler behoben: Flächen außerhalb des Blocks (aus den 5 cm verlängerten Linien) werden verworfen – winzige Grundstücke in der Stadt 15 → 6.
- **Gemessen** (Probe 55 Blöcke L2 → Probe 2): ohne Front 3 → 0, schief 25 → 14, kurze Kanten 27 → 3, spitze Winkel 2 → 1, zu viele Ecken 54 → 14, Arme 23 → 7, Füllung 16 → 0, Knicke 135 → 97; **schlechter:** Breite außerhalb 48 → 78, Tiefe über 35 m 3 → 12, Anteil wie Vorbild 0,80 → 0,71.
- **Zweiter Prüfer: nicht zeigbar.** Die schwierigen Blöcke werden zu Riesengrundstücken (012806: 24–33 × 117 m; 012149: drei Grundstücke bis 30 × 120 m; in der Stadt 147 „gross“, das größte 4,2 ha) – so etwas zeigt kein Vorbild. Stern in 013352 bleibt. **Zielkonflikt:** Hof ≥ 30 m gegen 35 m Tiefe – schmalere Mittelzonen gehen an die Reihen, Reihen bis rund 64 m (Tiefe über 35 m in der Stadt 12 → 61). Höfe in der Stadt 60 → 20. Die 6 übrigen winzigen Grundstücke sind nicht geklärt.
- **Nur gemessen: Mischung** (einfache Blöcke aus Probe 2, schwierige aus L2; 209 von 296 Blöcken einfach; `art/karte3/geo/pruefung-mischung-stadt-nur-messung.json`) gegen L2 Stadt: kurze Kanten 66 → 28, zu viele Ecken 138 → 67, schief 115 → 75, Arme 29 → 21, Füllung 39 → 16, Breite 137 → 122; schlechter Tiefe über 35 m 12 → 54 (Hof-Entscheidung), spitze Winkel 9 → 18, Anteil wie Vorbild 0,83 → 0,78.
- Keine weiteren Regeln eingebaut; nach dem Bauzettel wird gefragt.

## In der Stadt: Mischung mit Hof (Auftrag 2026-11-17-0558, „1. wie in L2 lassen, 2. Hof“; bis 06:40)
- **Regel:** Blöcke mit Front-Teilung, deren Stücke alle einfach sind (209 von 296), bekommen den Neubau, alle anderen behalten L2 (`block_einfach`, `L2_ALT`). Hof vor 35 m: Reihen höchstens 35 m, dahinter Hof ab 12 m, ohne Flächenbedingung; erkannt ab 9 m, weil die Rückgrenzen bis rund 5° schräg laufen (`HOF_SPANNE`).
- **Ursachen unterwegs** (gemessen, nicht geraten): Tiefe über 35 m stieg erst auf 73, weil kleine Höfe an die Reihe gingen (Flächenbedingung) und schräge 12-m-Höfe knapp unter 12 m maßen (Block 6: Reihen 46 m). Zweiter Prüfer „baureif mit Befunden“: zwei Haarstreifen-Grundstücke (1 cm × 18–37 m) → `haare_weg` (Teile unter 1 m² zum Nachbarn); P14 schnitt den 6-m-Gang nicht ab → Prüfer mit 3,2 m.
- **Gemessen, ganze Stadt, L2 → jetzt:** schief 115 → 74, Breite außerhalb 137 → 121, kurze Kanten 66 → 26, spitze Winkel 9 → 8, zu viele Ecken 138 → 81, Arme 29 → 21, Füllung (neuer Prüfer) 23 → 12, ohne Front 6 → 5, Lücke/Überlappung 0, Haarstreifen und mehrteilige Grundstücke 0; **schlechter:** Tiefe über 35 m 12 → 31 (24 davon im Neubau, alle 35,5–37,9 m: Rückgrenze leicht schräg), Anteil wie Vorbild 0,83 → 0,80. Höfe 47, alle mit Gang.
- **Spieldatei** neu (`stand-l2.json` = Mischung, L3 neu gebaut): Sturzkarte 0, Gegenprobe ok, P8 wie L3 (Wasser 1 367,5 m², offen bis Wasser-Bauzettel), P8g 0, P9a 2 (Markt, bekannt), P9b 0, P9c 0. Sprungpunkte „Test: Teilung – …“ (9).
- **Offen:** Reihen bis 37,9 m (Frage), die bekannten Stellen der schwierigen Blöcke (bewusst wie L2).

## Grenzen und Risiken
- Die gerade Rückgrenze in der Mitte ist an **schräg zueinander laufenden Fronten** ein Kompromiss. Die Reihen werden zu einer Seite hin tiefer, aber nie über 35 m. Wo der Winkel zwischen den Fronten über 25° liegt, wird das Stück wie ein schiefes behandelt (Schritt 8; eigene Wahl, in der Probe zu prüfen).
- Ohne Sprung sind die Gründerzeit-Blöcke gleichförmiger als in Hamburg. Das ist so entschieden (17.11., 03:04).
- Die Zahl der Grundstücke ändert sich in der ganzen Stadt. Gemessen wird das mit der Zuordnung P11 und der Zahl je Art.
- Aufwand: neuer Code etwa so lang wie heute (600 Zeilen), aber ohne Aufräumen und Wahl. Eine Probe vor der Stadt.

## Quellen
- `stadtbau-regeln.md` SB5 (Fassung 14: gerade Rückgrenze in der Blockmitte, 35 m, N2–N4), SB6, SB13, SB16 b (Präzisierung 22:53; Eckgrundstück 2 × max seit 02:25), Lübeck Gründungsviertel (Glindmauer, Kloaken in der Blockmitte), Hamburg Turnerstraße und Kohlhöfen, Reutershagen (Fächer an gebogener Straße) – Stand Fassung 14, 17.11., 03:04.
- `kartenregeln.md` A23 (zwei Reihen, Hof dazwischen) – Stand Fassung 5.
- `bauzettel-teilung-l3b.md` (Probe L2d, Prüferbefunde Runde 1 und 2) – Stand 17.11., 02:43.
- `bauzettel-karte3-geometrie.md` (Richtung Linien → Vielecke → Felder) – Stand 17.11.

## Annahmen (vor dem Bau an den Daten geprüft, 17.11., zwischen 03:04 und 03:05; `art/karte3/befunde-1117/annahmen_neubau.py`)
- Im Blockrand (Nutzungen 30–33, ohne Plätze) gibt es 234 Blöcke mit 240 Stücken: **228 regelmäßig, 12 schief**. Nur 6 Blöcke werden in zwei Stücke zerlegt. Gemessen.
- Tiefe der regelmäßigen Stücke (Mitte der längsten Front, rechtwinklig): Median 46 m. **Unter 36 m: 41**, 36–70 m: 152, **über 70 m: 35**. Gemessen.
- `shapely.ops.polygonize` ist vorhanden (shapely 2.2.0, per Import geprüft). In unseren Werkzeugen wird es bisher **nicht** benutzt. **Nicht geprüft:** wie schnell es bei 3 500 Grundstücken ist.
