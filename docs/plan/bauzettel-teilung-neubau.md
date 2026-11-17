# Bauzettel: Neubau der Teilung (Grundstücke) – zum Okay

Stand 17.11.2026, 03:05 · Auftrag 2026-11-17-0304 („okay zu allem“ auf „Okay zu einem Neubau der Teilung mit eigenem Bauzettel?“) · **nichts gebaut**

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
