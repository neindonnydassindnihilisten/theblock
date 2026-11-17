# Bauzettel: Karte 3 als Geometrie

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** L0–L3 sind gebaut; daraus stammt der heutige Boden. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 16.11.2026, 18:11, Auftrag 2026-11-16-1811; **Fassung 2 (18:28) nach dem zweiten Prüfer**. Okay zum Schreiben: „Einverstnaden“ auf das Angebot von 18:09. **Gebaut wird erst nach Okay zu diesem Zettel.**

## Warum
- **Raster und Vielecke:** Alle sechs Teile des Generators rechnen zwischen dem 3-m-Raster und Vielecken hin und her. Nachgezählt am 16.11. um 18:06 (Stellen mit Rasterrechnung): lage 8, netz 12, gen 11, flaechen 20, teilung 4, geometrie 6. shapely kommt in keinem vor.
- **Folgen:** Daraus entstehen Treppen, Höcker, Spalten und Zipfel. Die Probe „Boden als Formen“ hat die Zipfel behoben und genau diese Datenfehler sichtbar gemacht (`bauzettel-boden-formen.md`, zweiter Prüfer).
- **Teilung:** Die Fehler auf deinen Bildern von 18:05 sitzen in `teilung.py` und `geometrie.py`: Keile, schräge Rückgrenzen, Fächer, Linien ins Nichts. Die Block-Umrisse, die die Teilung bekommt, sind aus Feldern zurückgerechnet und bis 1 m vereinfacht (`geometrie.umriss`). **Sicher aus dem Raster** kommen nur die Stufen in Bild 2. Bild 1, 3 und 4 kommen teils aus den Regeln selbst (Teil 3, zweiter Prüfer).

**Grundsatz des Neubaus:** Es geht nur noch eine Richtung: **Linien → Vielecke → Formen und Felder.** Kein Schritt rechnet eine Form aus Feldern zurück. Die Felder für die Spiellogik entstehen zuletzt aus den Vielecken.

## Was bleibt
| Was | Datei | Warum |
|---|---|---|
| Lageplan: Viertel, Wasser, Ufer, Bahn, Hauptstraßen, Kreisverkehr, Plätze, Sonderflächen, Nutzungsbereiche, Höhe | `lage.py` → `lage.json` | abgenommen 14.11.; schon als Linien und Vielecke |
| Straßennetz als Mittellinien: 357 Straßen mit Fahrbahn- und Gehwegbreite, Wendekreise | `netz.py` → `karte.json` (`strassen`, `wendekreise`) | schon Linien; abgenommen 14.11. mit Nachbesserungen. **Die Grün-Regeln in `netz.py` arbeiten auf Feldern und ziehen um (Teil 2)** |
| Höhe des Geländes je Feld | `hoehe.npy`, `bruch.npy` | Die Formen legen sich darauf, wie in der Probe |
| Alle SB-Regeln und Entscheidungen, Teilungsregeln Fassung 4 (Stand A) | `stadtbau-regeln.md`, `entscheidungen.md` | Die Regeln bleiben, nur ihre Eingabe wird genau |
| Motor, Verkehr (Spurnetz aus den Straßenlinien), Figur | `welt_motor.html`, `spurnetz` | unberührt |

## Was neu kommt (in dieser Reihenfolge)
**1. Straßenraum als Vieleck** (`geo_raum.py`). Vorbild SB15; Maße wie heute in `welt3.py`.
- Je Straße ein Band aus ihrer Mittellinie: Fahrbahn w/2, Gehweg w/2 + sw.
- Wege und Fußgängerzonen bekommen nur ihre Gehwegbreite. Die Fußgängerzonen enden genau an Platz oder Straße (die 2 m Verlängerung von heute war ein Ausgleich für Feldkanten).
- Dazu kommen die Wendekreise und der Kreisverkehr; seine Insel wird Grün, kein Block.
- **Die Außenkante des Straßenraums bleibt eckig.** Sie ist die Grundstücksgrenze, also bleiben Blockecken und Eckgrundstücke eckig (SB15, Hamburg Eckgrundstück 19 × 16 m).
- **Rund ist nur die Fahrbahnkante** an Einmündungen. Den Bordsteinbogen zeichnet wie heute der Shader (weiches Maximum, auf der Diagonale etwa 0,9 m, ohne Vorbild; Frage 2). Der Keil zwischen eckiger Grenze und rundem Bordstein ist Gehweg (SB15).
- An Brücken hat der Straßenraum Vorrang vor dem Wasser (Teichgrabenbrücke 660 m², vier Kaiwege mit je 7 m²).
- **Wasser** kommt aus dem Lageplan.
- **Bahn:** Abgezogen wird nur der Fuß des Damms und seine Böschung als Vieleck (heute nur als Felder aus der Höhe, `gen.py` Z. 141), dazu Bahnhof und Güterbahnhof (schon Vielecke im Lageplan). Unter dem Viadukt bleibt der Durchgang frei. Hafenbahn und Werksgleis bleiben Linien auf der Fläche, ebenerdig im Pflaster.
- **Plätze** als Vielecke.

**2. Blöcke als Vieleck** (`geo_bloecke.py`). Vorbild SB1–SB4, SB10, SB11.
- Block = Stadtfläche − Straßenraum − Wasser − Bahn.
- **Nutzung je Block** nach denselben Regeln wie heute (`flaechen.plan`).
  - Heute ist ein Block eine Feldgruppe je Viertel, und die Viertel-Vielecke überlappen sich: Die Altstadt liegt ganz in den Wallanlagen, Werk und Brache teilen 6,3 ha. Bisher entscheidet die Reihenfolge je Feld (`gen.py` Z. 72).
  - Neu: dieselbe Reihenfolge, aber für Vielecke. Ein Block in zwei Vierteln wird an der Viertelgrenze geteilt; das betrifft 5 Stücke, darunter 1804/684, 707/1574, 493/1541.
- **Sonderflächen:** Das Rechteck `grund` wird aus dem Block geschnitten, der Rest geteilt wie jeder Block. Ein Block für sich sind sie nur, wo alle Seiten an der Straße liegen (das Rathaus hat im Norden und Westen Nachbarn).
- **Grün:** Die heutigen Regeln aus `netz.py` und `gen.py` werden auf Vielecke umgestellt, mit denselben Grenzwerten. Heute arbeiten sie auf Feldern:
  - Restflächen unter 0,3 bzw. 0,1 ha (`gen.py` Z. 102–103, heute 94 Stück)
  - schmale Reste (Z. 106–108)
  - Zwickel A5 (`netz.py` Z. 597)
  - Streifen an Damm und Wasser (Z. 432, 460)
  - Abstandsgrün der Platte (Z. 245)
  - Böschungen (`gen.py` Z. 141)
  - Insel des Kreisverkehrs (Z. 88)
- **Mischblöcke:** Heute gibt es 2 Baulandstücke mit über 10 % Grün und 2 Grünstücke mit viel Bauland (1476/1096 mit 3 ha, 2003/900 mit 15 ha). Frage 3.

**3. Teilung auf den genauen Blöcken** (`geo_teilung.py`). Vorbild SB5, SB6, SB8b, SB9, SB12; Hamburg Karolinenviertel und Kohlhöfen; Reutershagen.
- **Fronten** wie heute (`flaechen.py` Z. 53–54): die Blockkanten an Straßen mit Zugang. Nicht die Schnellstraße, nicht Wasser oder Bahn. Die Kanten sind jetzt genau bekannt und nicht mehr aus Feldern geschätzt.
- Die Breiten nach Nutzung (min, Ziel, max, ± 30 %) gelten wie in Fassung 4 (SB6, N2).
- **Rückgrenze nach Fassung 4:**
  - Jede Reihe wird parallel zu ihrer eigenen Front geschnitten, höchstens 35 m tief.
  - Die Rückgrenze darf springen wie in Hamburg (33–35 m gegen 22–25 m). Splitter und Keile sind nicht erlaubt.
  - Das widerspricht dem Wortlaut von SB5 („Rückgrenze gerade in der Blockmitte“). **Frage 1.**
  - Eine „Mitte“ zwischen nicht parallelen Langseiten wäre eine Winkelhalbierende. Genau die hat Fassung 4 als Ursache der Keile abgeschafft.
- Die Seitengrenzen stehen rechtwinklig zur **eigenen** Front. An gebogenen Fronten gilt das zum Frontstück, an dem die Grenze beginnt.
- Eckgrundstücke liegen an zwei Straßen; kurze Seiten ab 55 m bekommen eine Kopfzone von 20 m (SB5, N4).
- Ein großer Rest wird ein Hof-Grundstück, ein kleiner geht an den Nachbarn (SB5, 15.11., 22:17).
- **Die Grundstücke sind Teilstücke des Block-Vielecks** (shapely `split`): lückenlos, ohne Überlappung. Die Linien sind die gemeinsamen Kanten (SB12).
- **Was das nicht von selbst löst** (laut Prüfer): Die Keile in Bild 1 entstehen aus der Regel, nicht aus dem Raster. Zickzack und Versätze an schiefen Ecken in Bild 3 entstehen aus Kopfzone, Eckgrundstück und „rechtwinklig zur eigenen Front“. Die Fächer in schmalen gebogenen Blöcken in Bild 4 bleiben, solange es dort keine Regel gibt. Dafür kommt die neue Prüfung P10, und die Probe zeigt genau diese Stellen.
- **Kein Verfahren nach Vanegas u. a.:** Das dort beschriebene Teilen über das Gerippe ordnet jeden Punkt der nächsten Straßenkante zu. Das ist die Regel, die F45 verworfen hat.

**4. Boden und Felder** (`boden_formen.py` aus der Probe, `welt3.py`).
- Formen aus den Grundstücken. Die Hilfsregeln der Probe (DUENN, SPALT, Lückenfüllung) entfallen, weil die Grundstücke genau am Straßenraum enden.
- Fahrbahn- und Gehwegkante für den Shader werden als Abstand zum Straßenraum-Vieleck berechnet. Es gibt dann nur noch eine Quelle für die Kante.
- **Zuletzt:** Die Felder (Feldart, Grundstück, Nutzung) werden aus den Vielecken gerastert, je Feldmitte. Die Spiellogik liest sie wie heute.

## Prüfungen (vorher geschrieben, `pruef_geo.py`, je mit Gegenprobe)
| Nr. | Was | Grenze |
|---|---|---|
| P1 | Stadtfläche = Straßenraum ∪ Wasser ∪ Bahn ∪ Blöcke, je Ebene; an Brücken gilt der Straßenraum | Lücke und Überlappung je ≤ 0,01 m² |
| P2 | Jeder Block = Summe seiner Grundstücke | ≤ 0,01 m². Bei `split` von selbst erfüllt; zählt nur als Wächter gegen Programmfehler |
| P3 | Jedes Grundstück liegt an einer Front | Front ≥ min der Nutzung; sonst Hof mit Gang (6 m) |
| P4 | Seitengrenzen zur eigenen Front | 90° ± 10°; Ausnahme nur an spitzen Blockecken |
| P5 | Breite und Tiefe je Nutzung | Breite in min–max (SB6); Tiefe ≤ 35 m, wo beschlossen; keine Keile außer an spitzen Blockecken. Die Streifen-Grenze (≥ 60 m und ≥ 5 : 1) gilt erst, wenn Frage 4 beschlossen ist |
| P6 | Linien = gemeinsame Kanten (SB12) | 0 lose Enden; bei `split` von selbst erfüllt, nur Wächter |
| **P10** | **Was man auf den Bildern sieht** | Kanten kürzer als 2 m: 0. Versatz zweier Linienenden 0,2–3 m: 0. Kleinster Innenwinkel je Grundstück ≥ 30° (außer an spitzen Blockecken). Zickzack der Rückgrenze: kein Sprung unter 2 m. **Gegenprobe:** die vier Bildstellen von 18:05 im heutigen Stand müssen anschlagen |
| P7 | Formmaße der Grundstücke (Rechteckigkeit, Länge zu Breite, Abweichung zur Front) gegen Vorbildwerte | vor dem Bau 20–30 Grundstücke im Karolinenviertel vermessen (Grundkarte 1 : 5000); Grenze aus der Streuung |
| P8 | Boden: Flächenfarbe außerhalb der Vielecke und andere Farbe darin, **in der ganzen Stadt** (0,25 m), nicht nur an fünf Stellen | S1, S2 = 0 |
| P9 | Spiellogik | Feldart an jeder Feldmitte = Vieleck an dieser Stelle. Gehwegfelder an 2,5-m-Gehwegen dürfen nicht wegfallen (Gehweg-Erreichbarkeit wie heute). Ladetest, Sturzkarte. Änderung der Feldarten gegen heute: Grenze vorab festlegen und begründen |
| P11 | Zuordnung neu gegen alt | Jeder alte Block hat genau einen neuen mit der größten Überlappung und umgekehrt; was nicht 1 : 1 passt, steht in einer Liste |

Ausgangswerte am heutigen Stand A werden in Lieferung 0 gemessen, bevor etwas gebaut wird.

## Probe (je Lieferung 1–3, mit Vorbild daneben)
1. Ostvorstadt, Blockecken (dein Bild 3, um 1716/1359)
2. Altstadt, Teilungsbefund 1 (dein Bild 1, um 1326/1515)
3. Altstadt mit gebogenen Gassen (dein Bild 4, um 888/1677)
4. Bahnhofsviertel, schräge Straße (dein Bild 2, um 1086/1134)
5. Wendekreis Nordvorstadt (1850/683)
6. Rathaus und Markt (1160/1650)

## Lieferungen
- **L0:** Prüfungen schreiben, Ausgangswerte messen, Vorbildwerte für P7 vermessen. Pakete: momepy und geopandas installieren.
- **Vor L1:** die Grün-Regeln aus `netz.py` und `gen.py` sowie die Reihenfolge der Viertel auf Vielecke umstellen, mit gleichen Ergebnissen wie heute (P11).
- **L1:** Straßenraum, Blöcke und Nutzung. Bild der ganzen Stadt und der sechs Stellen; zweiter Prüfer, Okay.
- **Vor L2:** Antworten auf die Fragen 1 und 4.
- **L2:** Teilung. Erst die sechs Stellen, zweiter Prüfer, Okay, dann die Stadt.
- **L3:** Boden und Felder, neue Hauptspieldatei. Sprungpunkte „Test: Geometrie – …“; zweiter Prüfer, Okay.
- **Rückweg:** Bis L3 abgenommen ist, bleibt der heutige Weg und Stand A gesichert (`art/karte3/staende/karte-stand-a.json`).

## L0 – Prüfungen und Ausgangswerte (Okay „okay“ 18:47, erledigt 18:53)
- **Pakete:** momepy 1.0 und geopandas 1.2 sind installiert und stehen in `requirements.txt`.
- **Prüfung:** `tools/karte3/pruef_geo.py` mit P1–P7, P9–P11. Sie liest einen Geometrie-Stand (JSON) oder mit `--stand-a` den heutigen Stand.
- **Vorbildwerte P7:** `art/vorbilder/messung-hamburg-1115/karoviertel-grundstuecke.json`
  - 7 Grundstücke an der Mathildenstraße, abgelesen am 5-m-Gitter, etwa ±1 m.
  - Rechteckigkeit 0,96–0,99, Länge : Breite 1,1 (Eckgrundstück) bis 2,3, Breite 9,6–22,4 m, Tiefe 20,7–24,6 m.
  - **Nur 7 statt 20–30:** Flurstücks- und Gebäudelinien sind in der Karte ähnlich gezeichnet, mehr ließ sich nicht eindeutig trennen.
  - Grenze P7 (≥ 80 % mit Rechteckigkeit ≥ 0,90 und Länge : Breite 1,0–3,0) ist aus diesen Werten plus Magdeburg 18 × 45 m (2,5) abgeleitet.
- **Abweichung vom Zettel bei P10:** Ein Versatz zweier Ecken von 0,2–3 m zählt nur noch zur Info. In Hamburg enden die Seitengrenzen der beiden Reihen um einige Meter versetzt auf der Rückgrenze; das ist echt (Mathildenstraße: 47,5 gegen etwa 46 m). Splitter zeigen sich als kurze Kante oder spitzer Winkel, und das misst P10 weiter.
- **Gegenproben:**
  - Fünf eingebaute Fehler: P2, P4, P6 und P10 schlagen alle an.
  - Bildstellen von 18:05: P10 schlägt an bei Bild 1, Bild 3 unten rechts, Bild 3 kleiner Kreis und Bild 4.
  - **Nicht gemessen** wird Bild 3 oben rechts (dort treffen Linien beider Reihen in ungünstigem Winkel, ohne kurze Kante). Die Lage der Kreise ist aus den Bildschirmfotos geschätzt, ±30 %.
  - Bild 2 ist ein Fehler des Bodens (P8).
- **Noch nicht geschrieben:** P8 für die ganze Stadt. Das kommt in L3, weil es die gebaute Spieldatei braucht; bis dahin gilt `pruef_formen.py` an fünf Stellen.

**Ausgangswerte am Stand A** (`art/karte3/geo/ausgangswerte-stand-a.json`):

| Prüfung | Stand A | Ziel |
|---|---|---|
| P1 Stadtfläche: Lücke / Überlappung | 40 379 m² in 2 950 Stücken / 19 075 m² | ≤ 0,01 / ≤ 0,01 m² |
| P2 Block = Grundstücke: Überlappung | 37 m² in 226 Blöcken | ≤ 0,01 m² |
| P3 ohne Front | 67 Grundstücke | 0 |
| P4 Seitengrenze schief | 429 Ecken | 0 |
| P5 Breite außerhalb / tiefer 35 m / Streifen (nur gezählt) | 948 / 178 / 6 | 0 / 0 / – |
| P6 lose Linienenden | 147 | 0 |
| P7 Gründerzeit wie Vorbild | 73,2 % von 1 629 | ≥ 80 % |
| P9 Feldmitten passen nicht zur Geometrie | 1 409 von 589 824 | 0 |
| P10 kurze Grenzkanten / spitze Winkel (Versatz, Info) | 157 / 51 (3 237) | 0 / 0 |

## L1 – Straßenraum, Blöcke, Nutzung (Antworten 19:04; gebaut 19:05–19:32)
- **Code:** `tools/karte3/geo_raum.py` (Straßenraum, Wasser, Bahn, Plätze), `tools/karte3/geo_bloecke.py` (Blöcke, Nutzung, Grün), Bilder mit `tools/karte3/geo_bild.py`. Stand: `art/karte3/geo/stand-l1.json`.
- Generator, Karte und Spieldatei sind **nicht** verändert.
- **Abweichungen vom Zettel** (Vorschlag, zum Okay):
  1. **Nutzung je Block abgelesen statt umgezogen.** Welche Nutzung ein Block hat (Bauland mit Code oder Grün), wird aus dem heutigen Flächenplan abgelesen: die Mehrheit der Feldmitten im Block. Keine Form entsteht aus Feldern; der abgenommene Flächenplan bleibt. Die Grün-Regeln aus `netz.py` und `gen.py` umzuziehen hätte dasselbe Ergebnis viel teurer erreicht.
  2. **Mischblöcke** werden an der Grenze der Grün-Viertel des Lageplans geteilt, sonst an der verlängerten Achse einer Sackgasse (so ist es heute am Güterbahnhof). Keine Gerade aus Feldern. Ergebnis: 2 Mischblöcke, beide geteilt.
  3. **Güterbahnhof** bleibt Gewerbe wie heute (508 Baulandfelder). Das Bahngelände bleibt Grün (Böschung). Bahn ist nur der Damm (7 m beidseits der Gleisachse, ohne Viadukt) und der Bahnhof.
  4. **Keile:** Was schmaler als 6 m ist, wird Straßenraum (425 m² in 131 Stücken, SB15). Schmale Grünstreifen bleiben Grün (2 765 m²).
- **Messung:**
  - P1: Lücke und Überlappung breiter als 1 cm: 0.
  - P11:
    - 297 neue Blöcke gegen 296 heute.
    - Nicht 1 : 1 sind die 2 Plätze (heute keine eigenen Gruppen) und Block 254.
    - Block 254 an der Sackgasse am Güterbahnhof (2190/1022) umschließt die Sackgasse. Heute waren es zwei Gruppen (156 und 254, Überdeckung 0,66).
  - Flächen in ha (heute → neu):

| Art | heute | neu | Anmerkung |
|---|---|---|---|
| Straßenraum | 85,42 | 85,11 | |
| Wasser | 68,61 | 68,54 | |
| Grün | 162,30 | 162,23 | |
| Bahn | 2,24 | 3,61 | Die Böschung des Damms zählt jetzt zur Bahn |
| Blöcke | 210,13 | 211,36 | |

- **Prüfung geändert:** P1 zählt Lücken und Überlappungen erst ab 1 cm Breite, weil die Rundung der Koordinaten auf 1 cm Haarstreifen erzeugt. P11 zählt in beide Richtungen und verlangt IoU ≥ 0,8. Ohne Grundstücke entfallen P2–P10.
- **Zweiter Prüfer, Runde 1** (nach 19:09, rund 6 Minuten laut Bericht): 7 Fehler, alle behoben:
  - Die Bahn hatte das Bahngelände und den Raum unter dem Viadukt geschluckt.
  - Sonderflächen hinterließen 6 Splitter.
  - An L-Ecken blieben Kerben.
  - 2 Mischblöcke waren nicht geteilt.
  - Eine Teilungsgerade kam aus Feldern.
  - Am Markt blieb ein Keil.
  - Mehrere Blöcke hatten Dorne (Ecken mit fast 0° Innenwinkel); die Rathausfläche hatte eine 3°-Spitze.
  - Dazu war P11 schwach (nur eine Richtung, ohne Überdeckungsmaß).
- **Bilder:** `art/karte3/probe-geo-l1/` (links heute aus Feldern, rechts Vielecke): Stadt, Ostvorstadt, Befund 1, Altstadt-Gassen, Bahnhofsviertel, Wendekreis, Rathaus, Güterbahnhof.
- **Zweiter Prüfer, Runde 2** (fertig vor 19:41): Befunde 1–5 aus Runde 1 bestätigt behoben. Neu gefunden und behoben:
  - Die Verlängerung an Straßenenden machte Zähne an Ringstraßen (713/1095, 667/226, 1262/130) und einen Klotz von 115 m² an der Kaistraße (745/1985). Jetzt werden nur Ecken aus genau zwei Fahrstraßen (30–150°) zu einer Linie verbunden und mit Gehrung gepuffert; Bild nach der Behebung geprüft.
  - P11 prüfte die IoU nur in einer Richtung und hatte vertauschte Namen. Behoben; P11 bleibt ohne Grenze (Info), jede Abweichung steht oben.
  - **Offen als Frage:** Der Damm ist mit 7 m je Seite breiter als die Bahnfelder von heute (3,61 statt 2,24 ha). Kaistraße und Wallring liegen an der Kaikante bei 745/1985 auf derselben Linie übereinander (Datenbefund, nicht untersucht).

## L2 – Teilung, Probe an sechs Stellen (Okay „1. Passt.“ 20:13; gebaut 20:21–20:48)
- **Vorher (Antworten 20:13):** Bahnböschung gehört zur Bahn (als Gras gezeichnet). Der Block am Güterbahnhof wird an der Sackgasse geteilt: Bleibt hinter einem Wendekreis weniger als 12 m bis zur Blockkante, teilt die verlängerte Achse den Block (`geo_bloecke.hals_teilung`; trifft nur Nebenstraße 7). Danach passen alle 298 Blöcke 1 : 1 zu heute außer den zwei Plätzen. Kaistraße/Wallring: nachgesehen, kein Fehler (Bild `probe-geo-l1/kai-wallring.png`).
- **Code:** `tools/karte3/geo_teilung.py` (nur Vielecke), Stand `art/karte3/geo/stand-l2-probe.json` (alle Blöcke im Umkreis von 110 m um die sechs Stellen; 925 Grundstücke). Generator, Karte und Spieldatei unverändert.
- **Regeln** (Fassung 4 auf genauen Blöcken; Einzelheiten im Kopf der Datei): Fronten aus dem Straßenraum mit Zugang und den Plätzen; L-Blöcke an der Innenecke zerlegt; Kopfzone 20 m an Querseiten ab 55 m (Blockrand); **jede Straßenseite ab 24 m trägt eine Reihe** (SB5-Zusatz (a)); Seitengrenzen rechtwinklig zur Straße an der Stelle, über ± eine übliche Breite gemittelt, und nie gekreuzt; **Rückgrenze springend** (je Grundstück halbe Blocktiefe bzw. ganze, im Blockrand höchstens 35 m, parallel zur eigenen Front; gleiche Tiefe, bis die halbe Tiefe 4,4 m darunter liegt, dann Sprung um mindestens 2,2 m); Schnitte der Gegenseite weichen den Ecken der springenden Rückgrenze um 2,1 m aus; Eckgrundstück an der Kopfzone mit einer Grenze rechtwinklig zur langen Straße; Rest groß → Hof mit Gang 6 m, klein → Nachbar; Zwickel unter min × 8 m² am Reihenende gehören zum Endgrundstück; gemeinsame Kanten gemeinsam vereinfacht (0,5 m).
- **Messung an denselben Blöcken** (`pruefung-l2-probe.json` gegen `ausgangswerte-l2-probe-stand-a.json`):

| Prüfung | Stand A | neu | Ziel |
|---|---|---|---|
| P2 Block = Grundstücke (breiter als 1 cm) | 0 | 0 | 0 |
| P3 ohne Front | 33 | 2 (zwei Höfe ohne Gang) | 0 |
| P4 Seitengrenze schief | 74 | 33 | 0 |
| P5 Breite außerhalb / tiefer 35 m / Streifen | 156 / 33 / 4 | 149 / 46 / 1 | 0 / 0 / 0 |
| P6 lose Enden | 3 | 0 | 0 |
| P7 Gründerzeit wie Vorbild | 73,6 % | 78,3 % | ≥ 80 % |
| P10 Stufen unter 2 m / spitze Winkel | 23 / 11 | 35 / 6 | 0 / 0 |

- **Nicht erreicht** (Ursachen, nachgewiesen an den Stellen):
  - P5 tiefer 35 m: kleiner Rest hinter den Reihen geht nach der Entscheidung 22:17 an die Nachbarn, die Reihen reichen dann bis zur Mitte (Blöcke 70–85 m tief, z. B. Dreieck Nordvorstadt 1715/615, Befund 1). Die Regel widerspricht hier der 35-m-Grenze → Frage.
  - P4: Reihen an engen Gassenbögen (die gemittelte Richtung weicht dort mehr als 10° vom Straßenstück ab, z. B. 931/1690) und Kopfgrundstücke an schiefen Ecken.
  - P10: Stufen dort, wo die Kopfzone und zwei schräg zueinander liegende Reihen zusammentreffen (z. B. 1270/1590, 875/1548). Die Eckgrenze rechtwinklig zur Straße halbiert P4 (59 → 33), macht aber Stufen (17 → 35).
- **Prüfung geändert** (jede Änderung mit Gegenprobe, Stand A und Probe schlagen an):
  - **Fehler F53:** Der Loader las den Straßenraum als GeometryCollection; P4, P6 und P10 maßen am Straßenrand nichts (`nan`). Behoben: nur Flächenteile.
  - P2 wie P1 erst ab 1 cm Breite (Rundung auf 1 cm). P3: Plätze sind Front (Häuser am Markt). P4: gerade Fortsetzung (über 170°) ist keine Ecke. P5: Eckgrundstück – kürzere Front ≥ min, längere ≤ max, an der Kopfzone ≤ 20 m (zuerst nur die kürzere gemessen; der zweite Prüfer fand, dass das 126 Fehler versteckte – nachgebessert). P6: Blockrand ist ein gültiges Ende. P10: Stufe = kurze Kante mit Knick an beiden Enden (Zwischenpunkte gebogener Linien zählen nicht). Gegenprobe: P4 verschiebt eine Straßenecke eines einfachen Vierecks, P6 kürzt die längste Linie.
  - Ausgangswert Stand A (ganze Stadt) nach den Änderungen: P10 89 / 51 (vorher 157 / 51).
- **Bilder:** `art/karte3/probe-geo-l2/` – links Stand A, Mitte neu, rechts Vorbild (Hamburg Grundkarte, Reutershagen); schraffiert = außerhalb der Probe.
- **Zweiter Prüfer L2** (fertig 20:56, vor dem Zeigen): **nicht baureif.** Fehler, alle offen (Stadt nicht gebaut):
  1. Zwei Hof-Grundstücke bestehen aus zwei getrennten Stücken, ohne Straße und ohne Gang (bei 1581/1404 und 1634/1270).
  2. 23 Grundstücke greifen mit einem Zipfel von 3–5 m um die Ecke an die Querstraße (z. B. 1212/1575, 1551/1453).
  3. Grundstücke tiefer als 35 m im Blockrand: Das Entfallen der Grenze bei kleinem Rest ist meine Auslegung von 22:17, nicht beschlossen.
  4. Einzelne Grundstücke reichen über die ganze Blockbreite an zwei Querstraßen (1718/1370, 1757/1276, 1116/1565).
  5. Die L-Zerlegung teilt auch einen fast rechteckigen Block (1119/1782); ihre Schwellen (20 %, 150 m², 20°) haben keine Quelle.
  6. 6 spitze Winkel, 35 Stufen unter 2 m (Stand A 23); eine Front von 3,1 m (918/1708).
  7. Die gemittelte Schnittrichtung widerspricht N3 („rechtwinklig zum Stück, an dem sie beginnt“); daher die 33 schiefen Ecken.
  8. Eigene Zahlen ohne Quelle: Sprung 2,2 m (Hamburg zeigt eher 10 m), Ausweichen 2,1 m, Verlängerung 30 m, Vereinfachung 0,5 m.
  9. Prüfer: P5-Eckregel versteckte Fehler (nachgebessert), Gegenprobe fehlt für P3 und P5, P3 misst ab 0,5 × min statt min, P4 prüft nicht an Plätzen. Berechtigt: P10-Knickregel, P6 mit Blockrand, Loader (F53), P2 ab 1 cm.

## L2 – zweite Probe nach SB16 (Auftrag 2026-11-16-2158, Okay „Lets go“ 21:58; Prüfer und Bau zwischen 22:05 und 22:34)
- **Neu gebaut statt geflickt** (Drei-Flicken-Grenze; die erste Probe hatte Ausweichen 2,1 m, gemittelte Richtung, Zwickel-Regeln): `tools/karte3/geo_teilung.py` Fassung 2. Stand `art/karte3/geo/stand-l2-probe.json` (dieselben Blöcke wie die erste Probe); erste Probe im Verlauf (Commit 8ec33e3). Generator, Karte und Spieldatei unverändert.
- **Regeln** (Einzelheiten im Kopf der Datei):
  - Längsseiten (unter 45° zur längsten Seite, ab 24 m bzw. 2 × min) tragen Reihen; Querseiten ab 55 m im Blockrand eine Kopfreihe von 20 m (N4); kürzere Querseiten keine eigene Reihe – die Endgrundstücke reichen bis an sie (Eckgrundstück an zwei Straßen).
  - Tiefe: Die längste Seite misst die Blocktiefe H mit Strahlen; gegenüber eine Reihe → H/2 + 5 m (Sprung rund 10 m, nur 30–32), höchstens 35 m und höchstens H − 12 m; im Blockrand nur in Stufen 35/25/15 m. Die Gegenseite füllt bis zu dieser Rückgrenze, höchstens 35 m; was dahinter bleibt, ist mindestens 12 m tief und wird **ein** Hof-Grundstück mit Gang 6 m.
  - **Eckgrundstück (SB16 b):** Ecke, Fußpunkt auf der einen Front, Schnittpunkt der beiden Rückgrenzen, Fußpunkt auf der anderen Front; beide Seitengrenzen rechtwinklig zur eigenen Straße. Nur bei Eckwinkeln von 30–150°.
  - Seitengrenzen rechtwinklig zum Straßenstück, an dem sie beginnen (keine gemittelte Richtung). Kreuzen sich zwei vor der Rückgrenze, entfällt eine. Springt die Rückgrenze, setzt die Gegenseite eine Grenze genau durch die Sprungecke.
  - **Zusammenlegen statt flicken:** Stücke ohne Front, Keile, zu kleine Grundstücke gehen an den Nachbarn, mit dem die einfachste Form entsteht (wenigste Ecken, rechteckig, höchstens 2 × max breit); nur wenn das Ergebnis selbst sauber ist.
  - **Wahl je Block (SB16 b):** Reihen; wenn sie Formfehler haben, auch „Reihen ohne Eckgrundstücke“ und im Blockrand „Ring um einen Innenhof“ (jede Straßenseite ab min, 20 m tief); genommen wird die Fassung mit den wenigsten Formfehlern (gezählt wie P3, P5, P10, P12). Ein Block bis 4 × die übliche Grundstücksfläche mit Formfehlern bleibt **ein** Grundstück (in der Probe: keiner).
- **Beim Bau gefundene Ursachen** (je an der Ursache behoben, nicht an der Stelle): Mitte der Streifen auf der Richtung des Straßenstücks statt der Achse der Seite gemessen (60 m daneben); Rundungskanten unter 1 m zerschnitten gerade Seiten (16 + 47 + 16 statt 79 m); Ecken nahmen für die Gegenseite 35 m an, gebaut wurden 25 m; einseitiger Puffer von GEOS verliert an Versätzen der Straßenkante (1 m) einen Streifen; Eckfläche aus der geraden Endkante, Reihen aus der geknickten Linie (Versätze unter 1 m); Dornen ohne Fläche aus den Schnitten lösten Ketten von Zusammenlegungen aus.
- **Prüfer ergänzt vor dem Bau** (Befund 9 der ersten Probe): P3 ab min (Hof mit Gang ab 6 m), P4 auch an Plätzen, P5 nach SB16 (Eckgrundstück ≤ max(2 × max, 35 m), zusammengelegt ≤ 2 × max, Hof und „eins“ nur gezählt), neu **P12** Ecken je Grundstück (Knick ab 20°: höchstens 5, mit Gang 7), `--nur` für Ausgangswerte an den Blöcken einer Probe. Gegenprobe jetzt mit sieben Fällen (P2, P3, P4, P5, P6, P10, P12 schlagen an; am Stand A und an beiden Proben); die P6-Gegenprobe wählt eine Linie, deren neues Ende frei liegt.
- **Messung an denselben Blöcken** (`pruefung-l2b-probe.json`; Ausgangswerte `ausgangswerte-l2b-stand-a.json`, `ausgangswerte-l2b-probe1.json`, alle mit dem ergänzten Prüfer):

| Prüfung | Stand A | erste Probe | neue Probe | Ziel |
|---|---|---|---|---|
| P2 Lücke/Überlappung m² | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| P3 ohne Front | 45 | 5 | 1 | 0 |
| P4 schiefe Seitengrenzen | 74 | 33 | 18 | 0 |
| P5 Breite außerhalb | 150 | 145 | 33 | 0 |
| P5 tiefer 35 m | 30 | 45 | 10 | 0 |
| P5 Höfe (gezählt) | 0 | 5 | 13 | – |
| P6 lose Enden | 4 | 0 | 0 | 0 |
| P7 Gründerzeit wie Vorbild | 73,6 % | 78,3 % | 86,4 % | ≥ 80 % |
| P10 kurze Kanten / spitze Winkel | 23 / 11 | 35 / 6 | 29 / 1 | 0 / 0 |
| P12 mehr als 5 Ecken | 20 | 91 | 46 | 0 |
| Grundstücke | 923 | 919 | 866 | darf sinken |

- **Nicht erreicht:** P10 und P12 sind schlechter als Stand A (Altstadt an gebogenen Gassen: Grundstücke über einem Knick der Gasse, Fünf- und Sechsecke; Blöcke 167–175, 225, 268). P5 Breite: meist Grundstücke über einem Knick derselben Gasse, die P5 als Eckgrundstück mit kurzer zweiter Front misst (z. B. 1080/1744: 7,9 + 4,0 m), und Eckgrundstücke der Altstadt mit Fronten bis 50 m (887/1558). P5 Tiefe: Eckgrundstücke an spitzen Ecken (bis 66 m, 1839/778).
- **Bilder:** `art/karte3/probe-geo-l2b/` (sieben Stellen, Vorbild Hamburg und Lübeck rechts).
- **Zweiter Prüfer L2b** (eigener Agent, fertig vor 22:36, rund 4 Minuten): **nicht baureif.** Fehler, alle offen (Stadt nicht gebaut):
  1. Große Hof-Grundstücke mitten in Gründerzeitblöcken (11 Höfe mit 1 177–4 248 m², z. B. 1576/1414 48 × 110 m); im Karolinenviertel ist das Innere durch die Rückgrenzen geteilt, die Kohlhöfen-Flächen sind Nachkriegsnutzung.
  2. Gründerzeitreihen oft nur 20 m tief (96 von 159), Ursache: Ring mit 20 m an allen Seiten; Hamburg 22–35 m.
  3. Altstadtreihen 15 m tief (110 von 421) aus der Stufe 15 m; der SB5-Zusatz (a) nennt 18–30 m.
  4. Eckgrundstücke weit über dem Vorbild (1439/1549 40 × 48 m; 1831/785; 1778/824 68 m tief; 1830/615 mit 54 Ecken).
  5. Ein Grundstück ohne Front (1117/1632).
  6. 46 Grundstücke mit mehr als 5 Ecken (Höfe 12–32).
  7. Ring statt zwei Reihen auch in normal großen Blöcken (SB16 b erlaubt ihn nur bei zu kleinen oder schiefen); Auslöser ist die Fehlerzahl, nicht die Blockform.
  8. Stufen von 10 m zwischen Nachbarn derselben Reihe widersprechen SB16 a („Rückgrenze gerade“); Hamburg zeigt den Unterschied zwischen den beiden Reihen. Die Stufe kann den Sprung umkehren (55 m: 25 gegen 30 m).
  9. 35 m nicht überall: Eckgrundstück 68 m tief; Höfe ausgenommen.
  10. Eckgrundstück im Prüfer bis max(2 × max, 35,5 m), in der Teilung Gesamtfront bis 104 m; SB16 sagt „bis zur Tiefe beider Reihen“ (höchstens 35 m).
  11.–14. Eigene Zahlen ohne Quelle: Stufen 35/25/15, 12 m Reihe und Hof, Eckwinkel 30–150°, Ring 20 m an allen Seiten, Wahl über die Fehlerzahl, Fassung „ohne Eckgrundstücke“, Hof ab 2 × üblich, Eckgrundstück bis 2,5 × 35 m von der Ecke, Strahlen ohne äußere 15 %, L-Zerlegung ab 20 % und 150 m².
  15. **Prüfer:** P5 „tiefer 35 m“ misst die lange Seite des umschließenden Rechtecks, nicht die Tiefe ab der Front (8 von 10 Treffern sind breite Eckgrundstücke, 18–27 m tief).
  16. **Prüfer:** Die Gegenprobe vergleicht auch die nur gezählten Werte (P12 schlägt immer an); die neuen P5-Fälle „eck“, „zus“, „hof“ verfälscht sie nie.
  17. Der Prüfer selbst meldet P3, P4, P5, P10, P12 nicht eingehalten.
- **Vorschlag für die nächste Runde (zur Entscheidung):** Gründerzeit-, Altstadt- und Hafenvorstadtblöcke immer zwei Reihen mit je gerader Rückgrenze, die Gegenseite rund 10 m weniger tief (Hamburg 33–35 gegen 22–25 m), Altstadt mindestens 18 m; keine Stufen in der Reihe. Ring und „ein Grundstück“ nur bei zu kleinen oder schiefen Blöcken mit festem Maß (z. B. kürzer als zwei Reihen oder Eckwinkel unter 60°), nicht über die Fehlerzahl. Blöcke tiefer als 70 m: Hof-Grundstück (SB16 b) oder Blocktiefe im Netz prüfen – Frage. Prüfer: P5-Tiefe ab der Front, Gegenprobe nur über die Grenzwerte und mit Fällen für „eck“, „zus“, „hof“.

## L2 – dritte Probe nach den Antworten von 22:53 (Auftrag 2026-11-16-2253, „1. Ja 2. Hof-Grundstück“; gebaut zwischen 22:55 und 23:15)
- **Zwischenfrage 22:57** („wir können weiter zur Stadt, oder?“): Antwort „Erst Runde fertig“ – die Stadt kommt nach dieser Probe.
- **Prüfer zuerst** (Befunde 15, 16 der Probe L2b): P5-Tiefe ab der Front; Gegenprobe vergleicht nur Werte mit Grenze und prüft die Arten einzeln am betroffenen Grundstück (Eckgrundstück über 75 m Front → P5, zusammengelegt über 2 × max → P5, Hof ohne Gang → P3). Dabei gefunden und behoben: Die Frontläufe zählten die erste Kante doppelt und teilten einen Lauf über den Ringanfang; ein „Eckgrundstück“ mit drei Fronten galt als in Ordnung. Präzisiert: Eckgrundstück im Blockrand bis 61 m Front (Reihen bis 35 m, Ecke ab 60°: 35·(1 + cos 60°)/sin 60°); drei Fronten nur bei durchgehenden Grundstücken schmaler Blöcke (Querfront ≤ 36 m); P4 bei zwei gegenüberliegenden Fronten nur an der eigenen Front (N3: „rechtwinklig zur eigenen Front“; eine gerade Grenze kann bei nicht parallelen Gassen nicht zu beiden rechtwinklig stehen). Gegenprobe am Stand A und an der Probe: alle Fälle schlagen an.
- **Teilung** (`geo_teilung.py` Fassung 2b): Wahl je Block nach festem Maß statt nach Fehlerzahl (gegenüberliegende Straßenseite → Reihen; sonst im Blockrand Ring; unter zwei üblichen Grundstücken ein Grundstück); keine Stufen, eine gerade Rückgrenze je Reihe; Reihe im Blockrand mindestens 18 m; flacher als 36 m → durchgehende Grundstücke bis zur Gegenstraße; Gegenseite füllt bis zur Rückgrenze, über 35 m eine Tiefe für die ganze Reihe mit Hof ≥ 12 m dahinter; Eckgrundstück nur ab 60° Eckwinkel, Fußpunkt bis 60,6 m (vorher 36 und 41 m: an schiefen Ecken entstand gar keins); Fassung „ohne Eckgrundstücke“ und die Wahl über die Fehlerzahl entfallen.
- **Markierte Stellen** (Ursache im Auftrag, Feld `ursache`): Block 211 und 226 bekommen jetzt Reihen (226 durchgehend, 34 m breit), Block 212 (Dreieck) Reihen an der langen Seite; Bild `probe-geo-l2c/2-befund1.png`.
- **Messung an denselben Blöcken, alle mit dem jetzigen Prüfer** (`ausgangswerte-l2c-*.json`, `pruefung-l2c-probe.json`):

| Prüfung | Stand A | erste Probe | zweite Probe | dritte Probe | Ziel |
|---|---|---|---|---|---|
| P3 ohne Front | 45 | 5 | 1 | 3 | 0 |
| P4 schiefe Seitengrenzen | 71 | 33 | 18 | 18 | 0 |
| P5 Breite außerhalb | 145 | 129 | 16 | 28 | 0 |
| P5 tiefer 35 m (ab Front) | 19 | 34 | 2 | 7 | 0 |
| P5 Höfe (gezählt) | 0 | 5 | 13 | 6 | – |
| P6 lose Enden | 4 | 0 | 0 | 0 | 0 |
| P7 Gründerzeit wie Vorbild | 73,6 % | 78,3 % | 86,4 % | 80,6 % | ≥ 80 % |
| P10 kurze Kanten / spitze Winkel | 23 / 11 | 35 / 6 | 29 / 1 | 40 / 3 | 0 / 0 |
| P12 mehr als 5 Ecken | 20 | 91 | 46 | 47 | 0 |
| Grundstücke | 923 | 919 | 866 | 674 | darf sinken |

- **Nicht erreicht:** Gegenüber der zweiten Probe mehr kurze Kanten und Breiten außerhalb – der Ring hatte dort Fehler der Reihen verdeckt. Offen sichtbar: große Eckgrundstücke in der Altstadt (bis 35 × 40 m), kurze zweite Fronten an Gassenknicken, Fünf- und Sechsecke an gebogenen Gassen.
- **Bilder:** `art/karte3/probe-geo-l2c/` (sieben Stellen).
- **Zweiter Prüfer L2c** (eigener Agent, fertig vor 23:18, rund 4 Minuten): **nicht baureif**; folgt den Entscheidungen besser (keine Stufen, 18 m, keine Wahl über die Fehlerzahl), misst aber schlechter als die zweite Probe. Fehler, alle offen:
  1. An der Ellipse ein Eckgrundstück 28 × 57 m (1379/1526), daneben 25 × 37 m (1346/1546).
  2. Im Kreis sieben durchgehende Grundstücke als „Eckgrundstück“ markiert (`eckgrundstuecke()`: jede zweite Front über 3 m); 128 von 302 „Eckgrundstücken“ liegen an keiner Blockecke.
  3. 50 Eckgrundstücke im Blockrand über 600 m² (bis 1 336 m²).
  4. Tiefe Blöcke ohne Hof bekommen große „zus“-Grundstücke bis ins Blockinnere (Block 278, 44).
  5. Blöcke über 70 m ohne Hof: die 70 m werden nirgends geprüft (Blöcke 16, 44, 45, 144, 145, 249, 277, 278); Block 18 (65 m) hat einen.
  6. Sprung rund 10 m nur in flachen Blöcken: 60 m → 35/25, 70 m → 35/35, ab 82 m beide 35 m.
  7. „Zu schief“ nicht gemessen: ein Block mit Rückseite an Grün oder Bahn wird Ring statt eine Reihe von 35 m.
  8.–9. Eckgrundstücke zu groß; 7 Grundstücke über 35 m.
  10.–11. Eigene Zahlen ohne Quelle (unteres Fünftel, 50 %, Hof ab 2 × üblich und 12 m, 60–150°, Ring 20 m, L-Zerlegung, 15 %, G + 1 m); Dateikopf Regel 5 nennt noch 30°.
  12.–17. Prüfer: Eckgrenze 61 m gilt auch an rechten Winkeln (feine Fälle fallen nicht auf); P4 zählt die Front mit weniger Fehlern statt der eigenen; die Ausnahme für drei Fronten prüft nicht, ob das Grundstück durchgeht; Tiefe ab der Front misst bis zur nächsten Front; Hof-Gegenprobe schaltet nur den Merker aus; mit `--gegenprobe` zeigt die Ausgabe Werte des verfälschten Stands.

## L2 – ganze Stadt mit der Teilung der zweiten Probe (Auftrag 2026-11-16-2323, „1. Weiter zur stadt“; gebaut zwischen 23:23 und 23:38)
- **Entscheidung:** Die zweite Probe geht in die Stadt (sie misst besser und sah für den Projektinhaber besser aus), nicht die dritte. `geo_teilung.py` ist aus Commit e249170 wiederhergestellt (Probe damit byte-gleich nachgerechnet); die dritte Fassung liegt im Verlauf (Commit ca1e001). Die Befunde L2b gelten als bekannt und bleiben offen.
- **Ergebnis:** `art/karte3/geo/stand-l2.json` – 3 459 Grundstücke in 296 Blöcken (Reihe 2 129, Eckgrundstück 993, Kopf 166, zusammengelegt 65, Hof 60, ganz 42, ein Grundstück 4), 7 058 Linien; Rechenzeit rund 40 s. Generator, `karte.json` und Spieldatei unverändert (kommen mit L3).
- **Prüfer** (bei der Messung der Stadt gefunden und behoben): P2 zählte die zwei Plätze (keine Grundstücke, kein Bauland) als Lücke von 5 466 m² – Plätze sind jetzt ausgenommen. Die Eck-Gegenprobe verfälschte Fälle, die die Regel nicht sicher verletzen (Speicher: 110 m Front bei 80 m Grenze je Seite) – jetzt über 2 × (Blockrand) bzw. 3 × der Grenze. Gegenprobe an Stadt, Probe und Stand A: alle Fälle schlagen an.
- **Messung ganze Stadt** (`pruefung-l2-stadt.json` gegen `ausgangswerte-l2-stadt-stand-a.json`, gleicher Prüfer):

| Prüfung | Stand A | L2 Stadt | Ziel |
|---|---|---|---|
| P1 Lücke / Überlappung m² | 39 532 / 17 954 | 0 / 0 | 0 / 0 |
| P2 Lücke / Überlappung m² | 0 / 0 | 0 / 0 | 0 / 0 |
| P3 ohne Front | 107 | 6 | 0 |
| P4 schiefe Seitengrenzen | 392 | 115 | 0 |
| P5 Breite außerhalb | 426 | 65 | 0 |
| P5 tiefer 35 m (ab Front) | 99 | 12 | 0 |
| P6 lose Enden | 3 | 0 | 0 |
| P7 Gründerzeit wie Vorbild | 73,2 % | 82,5 % | ≥ 80 % |
| P10 kurze Kanten / spitze Winkel | 89 / 51 | 66 / 9 | 0 / 0 |
| P12 mehr als 5 Ecken | 82 | 138 | 0 |
| Grundstücke | 3 579 | 3 413 (ohne Plätze und „ganz“ gezählt) | darf sinken |

- P11: 298 Blöcke gegen 296, nicht 1 : 1 nur die zwei Plätze (wie L1).
- **Schlechter als Stand A:** P12 (Fünf- und Sechsecke an gebogenen Gassen, Höfe mit vielen Ecken).
- **Bilder:** `art/karte3/probe-geo-l2-stadt/` (ganze Stadt, vier Zufallsstellen außerhalb der Probe).
- **Gegenprobe der Stadt** als Datei: `art/karte3/geo/gegenprobe-l2-stadt.json` (Werte des verfälschten Stands; alle Fälle schlagen an).
- **Zweiter Prüfer L2 Stadt** (eigener Agent, fertig vor 23:44): **als Geometrie-Stand brauchbar** (P1, P2, P6 = 0, unabhängig nachgerechnet; P11 nur die zwei Plätze). Fehler, die es an den Probestellen nicht gab (dort nur Nutzungen 30, 31, 34, 39), alle offen:
  1. Hafen 37: 26 von 27 Grundstücken „eck“, auch mitten im Block; P5 erlaubt dort 260 m Front und beliebig viele Fronten (Block 138 bei 76/1949: zwei Grundstücke je rund 9 600 m², 155 m tief, 4 und 6 Fronten).
  2. Ganze Blöcke als „eck“ statt „eins“ (Hafen West, Block 1 und 2).
  3. Ungleiche Wahl bei gleich großen Blöcken (Hafen Block 4 ganz, Block 5 in 4 Teilen; Gewerbe 254, 256 ganz).
  4. Gewerbe 36: 24 von 34 „eck“, Grenze 180 m; durchgehende Eckgrundstücke mit 3 Fronten; 10 schiefe Seitengrenzen.
  5. Hof-Grundstück an der Straße im Gewerbe (Block 255, 72 × 294 m, 295 m Front) – „hof“ ist von P5 ausgenommen.
  6. Spitze Winkel an Höfen in der Nordvorstadt (601/628, 1617/956, 718/961, 1213/624, 846/607) und bei 703/1567, 2196/1061.
  7. Nordvorstadt: 95 der 113 schiefen Seitengrenzen außerhalb der Probe, meist an „zus“ und „eck“ (Blöcke 79, 37, 41, 87, 91).
  8. Kai: auch Hafen West Block 1 und 2 reichen ans Wasser (Annahme 7 nannte nur den Speicher).
  12. Prüfer: P5 prüft Hafen und Gewerbe praktisch nicht (Eckgrenze max(2 × max, 61), Fronten unbegrenzt); „hof“ ohne Maß.
  13. P11 lässt Änderungen eines Blocks bis 20 % zu.
  14. Gegenprobe der Stadt stand nicht in der Messdatei (jetzt eigene Datei, s. o.).
- **Nächster Schritt:** L3 – Boden und Felder aus den Vielecken, neue Hauptspieldatei, Sprungpunkte „Test: Geometrie – …“; zweiter Prüfer, Okay.

## L3 – Boden und Felder aus der Geometrie (Auftrag 2026-11-16-2354, „1. Weiter gehts mit L3“; gebaut 16.11., 23:55 bis 17.11., 01:02)
- **Prüfung vorher** (`tools/karte3/pruef_l3.py`, geschrieben vor dem Bau): P8 Boden der ganzen Stadt (Raster 0,25 m, Farbe wie das Spiel sie zeichnet, gegen die Klasse des Vielecks; ohne Bahn und Körper, Grenzen ± 0,25 m), P8g Formen = Vielecke (1 cm, innerhalb des Geländenetzes), P9a Feldart je Feldmitte gegen die Geometrie, P9b Änderung gegen Stand A (Grenze vorab: nur wo Stand A nicht zur Geometrie passt), P9c Erreichbarkeit (Grundstücke ohne Weg, getrennte Wegenetze; nicht mehr als Stand A). Gegenprobe: Form verschoben, 40 Feldarten falsch, ein Grundstück vom Gehweg getrennt. Jede Messung braucht rund 3,5 GB Speicher – nur nacheinander laufen lassen.
- **Code:** `tools/karte3/geo_karte.py` → Kartenordner `art/karte3/l3/` (karte.json mit Feldern, Nutzung, „grund“, Grundstücken, Flächen und Linien aus `stand-l2.json`; Höhe, Straßen, Körper wie Stand A; neun Sprungpunkte „Test: Geometrie – …“ in „Neu zum Testen“). `tools/karte3/geo_boden.py`: Formen (Grün, Plätze, Grundstücke) genau aus den Vielecken; Gehweg-Außenkante als Abstand zum Straßenraum-Vieleck. `welt3.py` mit `KARTE3=art/karte3/l3 GEO=1`. Generator unverändert.
- **Feldart je Feldmitte:** Straßenraum (über Lagewasser 9, in der Fahrbahn 1, sonst 2), Wasser 4, Damm- und Bahnhofskörper 5, Böschung 3, Grün 3, Block 8. Mitte genau auf einer Grenze (Straßenkanten liegen auf halben Feldern, 986 Felder) → Klasse mit dem größten Anteil am Feld, Gleichstand zum Straßenraum (gen.py „≤“, SB15). **Wege ohne Fahrbahn:** jedes Feld, das die Mittellinie schneidet (Abtastung alle 0,25 m, an Diagonalsprüngen das Kantenfeld mit dem längeren Schnitt), wird Gehweg, wenn seine Mitte im Grün oder Block liegt – so bleibt jeder Weg ein durchgehendes Band von Feldern (493 Felder).
- **Beim Bau gefunden und behoben:** (1) Der Straßenraum wurde beim Einlesen eine GeometryCollection (Fläche plus Linie); `contains_xy` lieferte darauf falsche Werte – derselbe Fehler wie F53; jetzt in allen drei neuen Dateien nur Flächenteile. (2) Gleichstand an Grenzfeldern fiel durch die Tupel-Reihenfolge an das Bauland (1 272 Gehwegfelder zu Bauland). (3) Wege: erst ein Viertel des Felds (1 755 Grünfelder zu Gehweg), dann die Hälfte (44 getrennte Wegenetze, weil schräge Wege nur über Eck verbunden waren), dann die Mittellinie (13 Netze durch Diagonalsprünge der Abtastung), jetzt mit Kantenfeld: 1 Netz. (4) P8g maß 8 m² am linken Kartenrand, wo das Geländenetz endet (1,5 m ohne Boden) – jetzt nur innerhalb des Netzes. (5) Drei Messungen gleichzeitig brachen am Speicher ab – jetzt nacheinander.
- **Gemessen** (17.11., 00:40–00:53; `art/karte3/geo/pruefung-l3.json`, `pruefung-l3-p9.json`, Ausgangswert `ausgangswerte-l3-stand-a.json`, Gegenprobe `gegenprobe-l3.json`):

| Prüfung | Stand A | L3 | Grenze | Gegenprobe schlägt an |
|---|---|---|---|---|
| P8 Grundstücke falsch gezeichnet | 4 007,9 m² | 0 | 0 | ja (12,8 m²) |
| P8 Grün | 1 063,9 m² | 0 | 0 | – |
| P8 Plätze | 0,1 m² | 0 | 0 | – |
| P8 Straßenraum | 287,8 m² | 1,4 m² | 0 | ja (12,8 m²) |
| P8 Wasser | 1 366,9 m² | 1 367,5 m² | 0 | – |
| P8g Formen ≠ Vielecke (über 1 cm) | – | 0 | ≤ 0,01 m² | ja (15,8 m²) |
| P9a Feldmitten passen nicht zur Geometrie | 1 048 | 0 | 0 | ja (40) |
| P9b geändert / davon außerhalb der Grenze | – | 1 060 / 12 | 0 außerhalb | ja (52) |
| P9c Grundstücke ohne Weg / Wegenetze | 0 / 1 | 0 / 1 | ≤ Stand A | ja (1 Grundstück) |
| Ladetest, Sturzkarte | bestanden, 0 | bestanden, alle Klassen 0 | 0 | – |

- **Nicht eingehalten, offen (nicht behoben, Frage an den Projektinhaber):**
  1. **P8 Wasser 1 367,5 m²:** Der Wasserrand wird weiter aus den Feldern gezeichnet (Bodenkarte), nicht aus dem Wasser-Vieleck – wie in Stand A. Wasser als eigene Form gehört nicht zu L3 (Teil 4 nennt Grundstücke, Plätze, Grün und die Gehwegkante); Vorschlag: Wasserkante wie die Gehwegkante als Abstand zum Vieleck, eigener kleiner Bauzettel.
  2. **P9b 12 Felder außerhalb der Grenze:** 10 Felder in Zeile y 1738 (x 1150–1177) und 2 bei (1120, 1693) und (1177, 1699). Alle 12 Feldmitten liegen im Markt (Block 298, Pflaster); L3 setzt dort 8, das ist nach der Geometrie richtig (Plätze gehen dem Straßenraum vor, L1). Stand A hatte dort Gehweg und galt im Prüfer nur als „passend“, weil die Wege-Ausnahme in `pruef_l3.py` mit `intersects` schon eine Berührung zählt: Die Fußgängerzone „Altstadt, Nebenstraße 1“ läuft genau auf der Feldkante y = 1740, West- und Osttorstraße berühren die zwei anderen Felder nur mit ihrem Endpunkt (zweiter Prüfer, Befund 5). Der Fehler sitzt also im Prüfer. Die vorab festgelegte Grenze ist trotzdem verfehlt und wird nicht nachträglich geändert; Vorschlag: Wege-Ausnahme im Prüfer auf „schneidet das Feld innen“ (wie die Abtastung im Code), dann neu messen.
  3. **P8 Straßenraum 1,4 m²:** zwei Stellen am Kartenrand (x 0–2; P8 nimmt den Rand anders als P8g nicht aus) und Stellen 0,1–0,5 m innerhalb der 3-m-Wege in Kleingärten Ost (Nebenstraßen 5, 7, 8, 9, 11; z. B. 2001/951, 2057/925, 2170/865, 2226/724): dort wird Gras auf den Weg gezeichnet. Ursache nicht nachgewiesen (Vermutung des Prüfers: Glättung der Gehwegkante an schmalen Wegen).
- **P9 neu gemessen (17.11., 02:26–02:45, Antwort „5. Ja“: Wege-Ausnahme nur für Felder, deren Inneres die Mittellinie schneidet; `art/karte3/geo/pruefung-l3-p9-innen.json`):** P9b außerhalb der Grenze 0 (vorher 12), P9c unverändert. Dafür P9a 2: Der Generator (`geo_karte.mittellinien_felder`) setzt zwei Gehwegfelder in den Markt, wo die Nordtor- und die Westtorstraße mit ihrem Endpunkt genau auf einer Feldkante enden (1165/1659, 1119/1695). Zu beheben im nächsten L3-Bau (Abtastung ohne die Endpunkte auf der Kante).
- **Gebaut:** 3 462 Formen, 63 496 Dreiecke, höchstens 3 cm über dem Gelände; **`dist/der-block-karte3.html` ist jetzt L3** (5,95 MB, Stand A 2,6 MB; byte-gleich mit der geprüften Datei). Stand A bleibt in git (Zweig `claude/karte3-stand-a`). Bilder: `art/karte3/probe-geo-l3/` (neun Sprungpunkte von oben und hinter der Figur, Übersicht, Sturzkarte).

### Zweiter Prüfer L3 (17.11., 01:03–01:10, eigener Agent, nichts geändert): „baureif mit Befunden“
Bestätigt: P8g 0/0 nachgerechnet; 16 Feldmitten (8 zufällig, 8 geändert) gegen die rohen Vielecke stimmen bei Feldart, Nutzung und „grund“; Gegenprobe schlägt bei P8, P8g, P9a, P9c an. Befunde (alle offen, nicht behoben):
1. **Streifen am Rathaus** (Sprungpunkt 6): Grundstück 326 (Block 18) hat einen Arm von 4–6 m Breite und rund 54 m Länge entlang des Rathauses (x 1113–1120, y 1612–1665) mit einer Stufe von 1 m bei (1119–1120, 1659). Ursache in der Teilung (L2), sichtbar in L3.
2. **Wasser** (P8, oben Punkt 1): echter Fehlschlag; z. B. (1631, 1574) liegt im Wasser-Vieleck, das Feld ist 3 → Gras.
3. **P8 Straßenraum** (oben Punkt 3): meine erste Erklärung (nur Kartenrand) war unvollständig.
4./5. **P9b** (oben Punkt 2): meine erste Zahl (12 + 2) und Ursache („Abtastung setzt Zeile 580“) waren falsch.
6. **P9a ist nicht unabhängig:** Der Prüfer rechnet die Feldklasse fast wie `geo_karte.py` (gleiche Reihenfolge, gleicher Gleichstand). Die 0 zeigt nur Übereinstimmung; unabhängig ist erst die Stichprobe des Prüfers.
7. **P8 misst Grundstück, Platz und Grün an denselben Vielecken**, aus denen die Formen entstehen; dass das Spiel richtig zeichnet, trägt P8g. Im Straßenraum unterscheidet P8 nicht Fahrbahn und Gehweg; Brücken und Körper sind ausgenommen.
8. Keine Gegenprobe für die Wege-Ausnahme und für Wasser.
9. **„Gehwegfelder an 2,5-m-Gehwegen dürfen nicht wegfallen“ wird nicht gemessen.** Zählung des Prüfers: 8 fallen weg, 10 kommen dazu – u. a. 4 Eckfelder an Wohnstraßen (256/697, 943/772, 1609/781, 1585/805) und 3 Gehweg→Gras an den Ladestraßen am Kai (256/418/511, y 2038; dort ist das Straßenraum-Vieleck schmaler als halbe Fahrbahn plus Gehweg).
10. **Teil 4 nur zum Teil:** Die Fahrbahnkante (Kanal R) kommt weiter aus den Straßenlinien von Stand A, nur die Gehweg-Außenkante aus dem Vieleck.
11. Code (Abtastung, abgerundet) und Prüfer (jede Berührung) nutzen zwei Fassungen der Wege-Regel – daraus Befund 5.
12. Eine frühere Fassung dieses Abschnitts nannte noch die Halbe-Feld-Regel; sie gibt es im Code nicht mehr (jetzt korrigiert).
13. **Gleichstand uneinheitlich:** am Straßenraum-Rand „≤“ (zum Straßenraum), an der Fahrbahnkante strenges `contains` – 5 Felder in Hafen West (Nebenstraße 1, x 646–658, y 1894,5) von 1 zu 2, obwohl Stand A nach „≤“ richtig war.
14. **Damm- und Bahnhofskörper (5) und Plätze als 8** kommen aus Stand A (`K['koerper']`, `K['plaetze']`), nicht aus `stand-l2.json`. P9c zählt Plätze über das Vieleck als Weg. Ob die Spiellogik Markt-Felder (8) als begehbar liest, ist nicht geprüft.
15. Kartenrand uneinheitlich: P8g nimmt die äußeren 1,5 m aus, P8 nicht.
16. `welt3.py` setzt das Markt-Pflaster weiter auf die Feld-Rechtecke von Stand A (`K['plaetze']`); die Unterdrückung des Bordsteins dort wird im GEO-Zweig überschrieben. Unsichtbar, weil die Form darüber liegt.

## Annahmen (vor dem Bau an den Daten geprüft, 16.11. zwischen 18:11 und 18:20, Uhrzeit nicht einzeln erfasst; vom zweiten Prüfer nachgemessen)
1. **Das Band aus den Linien ist das Band von heute.**
   - Mit der Regel von `welt3.py` weicht es um 2 090 m² von 85 ha ab. Davon sind 1 294 m² breiter als 0,5 m, in 80 Stücken.
   - Das größte Stück liegt am Kreisverkehr (251 m²), weil er in der Nachrechnung fehlte.
   - **Ergebnis:** trägt.
2. **Blöcke:**
   - Meine Rechnung: 348 Stücke über 50 m², davon 287 überwiegend Bauland. Die Nachrechnung des Prüfers (ohne Bogen, mit Damm) ergibt 339 Stücke, davon 285 überwiegend Bauland. Heute sind es 288 Blöcke, aber als Feldgruppen je Viertel und ohne die rund 7 Sonderblöcke.
   - **Ergebnis:** Die Zahlen sind nicht vergleichbar; die Gleichheit war Zufall. Nötig ist die Zuordnung über die Überlappung (P11).
3. **Grün:**
   - Meine Rechnung: 3 Mischblöcke, jeder über 10 % Bauland und über 10 % Grün.
   - Der Prüfer zählt anders (wer überwiegt): 2 Baulandstücke mit über 10 % Grün und 2 Grünstücke mit viel Bauland.
   - Grün entsteht heute auf Feldern in `netz.py` und `gen.py`, nicht in `flaechen.plan`. **Ergebnis:** Diese Regeln müssen umgezogen werden (Teil 2). An den Grenzwerten können einzelne Flächen kippen.
4. **Netz:**
   - 32 Straßenenden liegen weder auf einer Straße noch an einem Wendekreis: 5 Hauptstraßen und 1 Schnellstraße am Kartenrand, 8 Sammelstraßen, 13 Wege, 5 Fußgängerzonen.
   - **Nicht einzeln geprüft.** Lose Enden in der Stadt würden Blöcke offen lassen; das zeigt P1.
5. **Pakete:** shapely 2.2 ist installiert. momepy und geopandas sind installierbar (geprüft mit `pip index`, noch nicht installiert).
6. **Höhe:** Sie bleibt das Feldraster.
   - Die Formen liegen auf Ausgleichsebenen, 0,4–2,4 cm über dem Gelände (gemessen in der Probe Formen, H1).
   - **Risiko:** Bruchkanten, Stützmauern und Böschungen bleiben auf Feldkanten. Dort bleibt eine Treppe gegen die genaue Blockkante.
7. **Kai:**
   - Die Speichergrundstücke reichen heute bis an die Kaimauer (Nutzung 38, x 900/1200/1450, y 1996–2045). Für Hafenbahn und Kaistreifen ist dort kein Platz.
   - Das hängt am offenen Bauzettel `bauzettel-kai-ecken.md`.

## Quellen
- `stadtbau-regeln.md` Fassung 9 (SB1–SB15, Hamburger Auswertung, Vorschlag L-Blöcke), gelesen 16.11., 18:12.
- `bauzettel-boden-formen.md` mit den Befunden des zweiten Prüfers, 16.11., 17:50.
- `bauzettel-teilung-fassung4.md` und die Entscheidungen vom 15.11. (22:17, 22:51, Stand A), laut Übergabe Fassung 21; nicht neu gelesen.
- Vanegas u. a., *Procedural Generation of Parcels in Urban Modeling*, Eurographics 2012 ([PDF](https://www.cs.purdue.edu/cgvlab/papers/aliaga/eg2012.pdf)): geprüft und **nicht** übernommen (Teil 3).
- Code: `gen.py` Z. 72, 88, 102–108, 141; `netz.py` Z. 245, 432, 460, 597; `flaechen.py` Z. 53–54, 104–115. Nachgewiesen vom zweiten Prüfer am 16.11. bis 18:27.
- Code am Stand von Commit 370aaa0: `welt3.py` Zeilen 50–90 (Band aus den Linien, weiches Maximum), `geometrie.py` (`umriss`, `teile_block4`, `aufraeumen4`), `flaechen.py` (`plan`), gelesen 16.11., 18:12–18:20.

## Grenzen und Risiken
- **Die Teilung bleibt Gestaltungsarbeit.** Der Neubau beseitigt die Fehlerart „Raster hin und zurück“. Ob Ecken, Kopfzonen und gebogene Gassen gut aussehen, zeigt erst die Probe.
- **Dauer:** vier Lieferungen, jede mit Probe und Prüfer. Das ist keine Sache von einer Stunde.
- **Spiellogik:** Die Felder ändern sich dort, wo heute Rasterfehler liegen. Passanten und Wege lesen die neuen Felder. Die Änderung wird gemessen (P9).
- **Häuser** (Lieferung B) kommen erst danach, dann auf den Grundstücks-Vielecken.
- **Flüssiges Laufen** ist hier nicht prüfbar (ohne Grafikkarte etwa 2 Bilder je Sekunde).

## Fragen an dich
1. **Rückgrenze:** SB5 sagt „gerade in der Blockmitte“, die Hamburger Grundkarte zeigt, dass sie um einige Meter springt (33–35 m gegen 22–25 m). Vorschlag: springen lassen, wie in Fassung 4 (jede Reihe parallel zu ihrer Front, höchstens 35 m tief).
2. **Bordsteinbogen:** Blockecken und Eckgrundstücke bleiben eckig, rund ist nur der Bordstein. Okay? Ein Maß aus einer Quelle für den Bogen habe ich noch nicht, heute sind es etwa 0,9 m auf der Diagonale.
3. **Mischblöcke** (um 1967/954, 1476/1096, 1802/712): Soll der Grünteil ein eigener Grünblock mit gerader Grenze werden, oder bekommt jeder Block nur eine Nutzung?
4. **L-Blöcke:** Der Vorschlag vom 15.11., 20:28 (jede Straßenseite eigene Grundstücke, Rest ein Hof-Grundstück, keine langen Streifen) ist noch nicht beschlossen. Soll er gelten?
5. **Probestellen:** Passen die sechs?

## Zweiter Prüfer (16.11., fertig 18:27 nach rund 6 Minuten, vor dem Okay)
Ergebnis von Fassung 1: **so nicht baureif.** Alle Befunde sind in Fassung 2 eingearbeitet:
1. Rückgrenze „gerade in der Mitte“ widersprach Hamburg und Fassung 4 → Fassung 4, dazu Frage 1.
2. Vanegas trägt die Regel nicht, er teilt über das Gerippe (wie F45) → gestrichen.
3. Ein Bogen von 3,6 m am Rand des Straßenraums hätte alle Blockecken gerundet → eckig, Bogen nur an der Fahrbahn, Frage 2.
4. Sonderfläche „ein Block für sich“ widersprach den Daten (Rathaus hat Nachbarn) → Rechteck ausschneiden.
5. Bahn als Band hätte vier Blöcke zerschnitten → nur Damm und Böschung abziehen.
6. Die Verlängerung der Fußgängerzonen um 2 m war ein Feld-Ausgleich → gestrichen.
7. Fronten ohne Schnellstraße, Wasser und Bahn → wie heute.
8. P1 war unerfüllbar (Brücken) → Vorrang des Straßenraums.
9. P5 hing an einer nicht beschlossenen Regel → an Frage 4 gebunden.
10. Weitere Punkte:
    - Die Grün-Regeln und die Überlappung der Viertel fehlten → Teil 2, vor L1.
    - P2 und P6 sind beim Teilen mit `split` immer erfüllt → nur noch Wächter.
    - Es fehlte eine Prüfung für das, was man auf den Bildern sieht → neue Prüfung P10.
    - P8 maß nur an fünf Stellen → ganze Stadt.
    - P9 hatte keine Grenze → mit Grenze, Gehweg-Erreichbarkeit.
    - Neue und alte Blöcke waren nicht zugeordnet → P11.
11. Die Erklärung der Bilder war zu einfach: Nur Bild 2 kommt sicher aus dem Raster. Bild 1, 3 und 4 kommen teils aus den Regeln → steht jetzt in Teil 3.
