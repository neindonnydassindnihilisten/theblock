# Bauzettel: Wasser als eigene Fläche mit Uferkante – zum Okay

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Proben 1–3 zum Ufer; Probe 3 ist in der Spieldatei. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 17.11.2026, 02:38 · Auftrag 2026-11-17-0225 (Antwort „4. Ja“: eigener kleiner Bauzettel nach der Teilung) · **nichts gebaut**

## Warum
- Der Wasserrand ist wellig: Er wird aus 3-m-Feldern gezeichnet und nicht aus dem Wasser-Vieleck. Das zeigt das Foto 013343 vom 17.11. („Wasserrand wellig“) und die Prüfung P8 Wasser mit 1 367 m² falsch gezeichnet.
- Für spätere Boote und für kaufbare Hafengebäude muss das Wasser eine genaue Fläche mit Kante sein (Wunsch in `ideen.md`, 17.11.).

## Was gebaut wird (nach Okay, nach der Teilung)
1. **Prüfung zuerst:**
   - P8 Wasser auf 0 m² (wie Grundstücke und Grün in L3).
   - P8g auch für Wasser (Form = Vieleck auf 1 cm).
   - Neu „Ufer“: Die Uferkante liegt höchstens 0,1 m neben dem Vielecksrand.
   - Ausgangswert ist L3: 1 367,5 m².
   - Gegenprobe: das Vieleck um 1 m verschoben.
2. **Wasser als eigene Form** aus `stand-l2.json` (3 Vielecke, 68,5 ha), mit derselben Technik wie die Grundstücke in L3 (`geo_boden.formen`). Der Wasserspiegel bleibt so hoch wie heute.
3. **Uferkante als Körper** nach der Art in `karte.json` → `ufer`:
   - Kaimauer 2,5 m (Stadthafen, Hafen West)
   - Böschung (Ufer Ost, Stadtteich)
   - Ufermauer (Teichgraben)
   - Wehr
   Jede Kante folgt genau dem Rand des Vielecks.
4. **Felder bleiben die grobe Spiellogik** (Schwimmen, Sturz). Boote würden später das Vieleck nutzen, nicht die Felder. Die Wasserfelder ändern sich nicht, außer wo P9 es verlangt.
5. Sprungpunkte „Test: Wasser – …“ für Stadthafen, Stadtteich, Teichgraben und Wehr. Dazu Ladetest und Sturzkarte (Klassen E und I: Hang und Ufer).

**Nicht in diesem Zettel:**
- Boote selbst
- Liegeplätze (kommen mit der Teilungsrunde Hafen/Gewerbe)
- Durchfahrtshöhe unter Brücken (eigene Messung, siehe unten)
- Wellen und Spiegelung

**Bilder:** keine fal-Bilder.

**Fertig, wenn:**
- P8 Wasser ist 0, P8g für Wasser ist 0, die Uferkante bleibt höchstens 0,1 m neben dem Vieleck.
- Ladetest bestanden, Sturzkarte ohne neue Stellen.
- Die Bilder von Stadthafen und Teich zeigen einen glatten Rand.

## Probe 1 (Auftrag 2026-11-17-0901, „WEITER“; 09:02–09:20) – nicht baureif, zurückgenommen
- **Prüfung zuerst:** `tools/karte3/pruef_wasser.py` misst, wo die gebaute Spieldatei Wasser zeigt (Spiegelfläche, Wassermaske linear wie im Motor, Gelände darunter) gegen das Vieleck, ± 6 m um das Ufer, 0,1 m Spielraum; Gegenprobe (Vieleck 1 m verschoben) schlägt an. **Ausgangswert L3:** 1 835 m² im Vieleck ohne Wasser (davon 1 525 ohne Spiegelfläche, 310 Maske), 409 m² Wasser außerhalb, weitester Punkt 1,8 m (`art/karte3/wasser/ausgangswert-l3.json`).
- **Ursache des welligen Rands** (nachgewiesen): `welt3.py`, Wassermaske = Gauß 0,7 Feld über den 3-m-Wasserfeldern, Schwelle 0,5.
- **Probe** (nur Darstellung, `GEO=1`): Spiegel für 953 vom Vieleck berührte Felder ergänzt, Maske aus dem Abstand zum Vieleck (Diff: `art/karte3/wasser/probe-maske-1117.diff`). Gemessen: Wasser außerhalb 409 → 0,4 m², im Vieleck ohne Wasser 1 835 → 1 518 m² (Rest: Gelände über dem Spiegel), weitester Punkt 0,89 m. Bild von oben: Teich und Ufer Ost glatt (`art/karte3/wasser/vorher-nachher.png`). Sturzkarte 0; P8/P9 wie L3.
- **Zweiter Prüfer: nicht baureif.** (1) Die genaue Maske legt trockene Gruben frei, die die weiche Maske mit Wasser zudeckte: Gelände unter dem Spiegel außerhalb des Vielecks 687 → 1 160 m², davon auf Wasserfeldern 93 → 550 m² (Teichgraben Ost: 1 m breiter trockener Graben vor der Mauer, Ufer Ost bis 1,4 m tief, Teich Ost 203 m²). Von oben nicht zu sehen, aus Sicht der Figur schon; `pruef_wasser.py` misst das noch nicht. (2) Die 953 ergänzten Spiegelfelder zeigen nur 16 m² (am Wehr, dort Wasser über Grünfeldern). (3) Rest bestätigt: Kai Stadthafen Mauer auf der Feldgrenze z 2046 statt Lageplan 2045 (1 364 m²), Hafen West 1761 statt 1760 (105 m²). (4) Ausnahme um Körper zu breit (Geländer). (8) Fertig-Bedingungen nicht erfüllt.
- **Ergebnis:** Gelände (Felder) und Vieleck liegen bis 1,5 m auseinander, in beide Richtungen. Das lässt sich in der Darstellung nicht lösen, nur im Generator. **Zurückgenommen**, Spieldatei = Stand 06:49. Behalten: die Prüfung. **Frage an den Projektinhaber:** Was bestimmt die Lage des Ufers – das Feldraster (Lageplan-Ufer auf 3-m-Linien legen, L1–L3 neu) oder das Vieleck (Generator formt Gelände und Kaimauern nach dem Vieleck)?

## Probe 2 „Wasser endet, wo das Gelände steigt“ (Auftrag 2026-11-17-1115, „Vielleicht doch zuerst wasser“; bis 11:17) – nicht brauchbar, zurückgenommen
- `pruef_wasser.py` erweitert: trockene Gruben (Gelände > 0,2 m unter dem nächsten Spiegel, kein Wasser) und Wasser auf Nicht-Wasserfeldern. **Ausgangswert 06:49:** Gruben 1 037 m², Wasser auf Land 87 m², Land im Vieleck 1 835, Wasser außerhalb 409 m². Ursache der Gruben: Randregel `welt3.py` Z. 45 (nur Felder über dem Spiegel, keine Mauerfelder) plus Feldmaske.
- **Variante** (Schalter, Diff `art/karte3/wasser/probe-gelaende-1115.diff`): keine Maske, Rand auch für tiefe Felder. Gemessen: Gruben 1 037 → 9 m², aber **Wasser auf Land 87 → 1 637 m²** und außerhalb 409 → 1 766 m² (bis 3 m, Teich Ost). Nicht brauchbar, zurückgenommen.
- **Ergebnis beider Proben:** Mit 3-m-Feldern liegt das Gelände-Ufer bis 3 m neben dem Vieleck; Maske genau → Gruben, Maske weg → Wasser auf Land. Lösbar nur im Gelände (Generator) – nicht ohne neuen Bauzettel.

## Probe 3: Teich und Ufer Ost glatt, Kreuzung ohne Beule (Auftrag 2026-11-17-1136, „Ja zu allem“; bis 12:02)
- **Gemeint war** (11:27): der wellige Rand am Stadtteich (Foto 013343), dazu Ufer Ost (Foto 11:31) und eine Beule an der Kreuzung (1146, 1830).
- **Gelände** (`geo_karte.ufer_glatt`, L3-Schritt des Generators): an Böschungsufern (Stadtteich; Strom östlich x 1630, ohne Kartenrand, ohne 9 m um den Teichgraben) Feldhöhe = Spiegel + 0,1 × Abstand der Feldmitte zum Vieleck, Band ± 4,5 m; Land nur absenken (mindestens Spiegel + 2 cm), Grund nur anheben; Straßen und Mauern bleiben. 1 629 Felder. **Wassermaske** dort aus dem Vieleck (`welt3.py`), sonst wie bisher.
- **Gemessen in der Zone** (`pruef_wasser.py --zone`), 06:49 → Probe: Land im Vieleck 291 → 3 m², Wasser außerhalb 306 → 0,1, Gruben 999 → 2, weitester Punkt 1,9 → 0,6 m. Wasser sichtbar auf Landfeldern 83 → 355 m², alles im Vieleck (flacher Uferstreifen).
- **Kreuzung:** zwei Ursachen nachgewiesen und behoben: runde Kappe der Hafentorstraße an einem Knoten, an dem alle Linien enden (`_flach`), und die Fußgängerzone (ohne Fahrbahn) im weichen Maximum der Fahrbahnkante (`_band_glatt`). Gemessen: Fahrbahn weg nur an dieser Kreuzung (≈ 16 m²) und 1 Bildpunkt am Wendekreis Hafen West, nichts dazu; Gehweg unverändert.
- Sturzkarte 0, Ladetest ok. Bilder `art/karte3/wasser/probe-1136-vorher-nachher.png`.
- **Zweiter Prüfer: baureif mit Befunden.** Behoben: Kartenrand zählte als Ufer, drei Felder ohne Spiegel. **Offen, zur Entscheidung:** Laufen folgt weiter den 3-m-Feldern, der sichtbare Rand jetzt dem Vieleck – bis 1,8 m unsichtbare Wand bzw. Waten im flachen Wasser (Prüfer: 455 m² trocken aussehend, aber gesperrt; 413 m² Wasser, aber begehbar). Klein: Knick der Neigung an der Bandgrenze (bis 0,7 m auf 3 m), Stufe im Grund unter Wasser, Versatz am Zonenende am Teichgraben, Bordsteinkanten an 29 Stellen um bis 0,11 m.
- **Code geändert, Spieldatei noch nicht** (wartet auf das Bild-Okay). Probe-Datei für den Projektinhaber.

## In der Spieldatei (Auftrag 2026-11-17-1210, „Laufen im flachen Wasser, ansonsten schwimmen, weiter gehts.“; 12:20)
- Probe 3 übernommen: `art/karte3/l3` und `dist/der-block-karte3.html` neu (Byte-gleich mit der geprüften Probe; Ladetest, Sturzkarte 0; P8/P9 wie vorher).
- Offen: Schwimmen gibt es im Motor nicht (Wasserfelder gesperrt, `welt_motor.html` Z. 266) → Bauzettel flaches Wasser / Schwimmen. Teichufer am Wehr noch wellig (Zone ohne 9 m um den Teichgraben). Brücke und Wendeplatten: Ursachen im Auftrag 1210.

## Wehr, Brücke, Wendeplatten (Auftrag 2026-11-17-1231, „einverstanden mit allem“; bis 13:14)
- **Vorher geprüft:** Generator, L1 und L2 erzeugen den Stand Byte-gleich (ganze Kette reproduzierbar).
- **Teichufer am Wehr** (`geo_karte.ufer_glatt`): Ausnahme nur noch der Graben selbst (1,5 m statt 9 m); Wasserfelder im Uferband auf die Neigung (am Wehr lagen sie noch auf Land-Höhe 2,65 m), Land nur senken (mind. Spiegel + 2 cm); Mauerfelder bis ein halbes Feld vom Ufer; Spiegel im Band bis ein Feld außerhalb; Strom-Band nur östlich x 1630. Zone Teich/Ufer Ost: Land im Vieleck 3,2 m², weitester Punkt 0,57 m, Gruben 0.
- **Brücke** (`gen.py`): Platte nur über den Wasserfeldern + 1 m je Seite, drei Streifen (Gehweg, Fahrbahn, Gehweg), eine Höhe (Mittel der Straße + 2 cm) auch für `deck()`; Motor: Dach „gehweg“ und eine Helligkeit für Brücken (nur Ergänzung).
- **Wendeplatten** (`netz.py`): Straße endet auf der Achse dort, wo sie dem Kreismittelpunkt am nächsten ist (ungerundet). L1: kein Block geändert, Straßenraum nur an den drei Wendeplatten Hafen West (7,45 m²); L2 gleich, nur Nummerntausch 3013/3014 in Block 279 (Umriss beginnt an anderer Ecke).
- **Zweiter Prüfer Runde 1: nicht baureif** (Rundung drehte Straßen → Nadel 85 m; Kamm 17 cm; Streifen auf drei Höhen; Auflager ungleich; Bank an der Mündung) – alles an der Ursache behoben. Sturzkarte 0. Bilder `art/karte3/wasser/1231-vorher-nachher.png`.
- Offen: Grünzwickel an den Wendeplatten zur Kaimauer (Pflaster? – Bauzettel Kai/Ecken); Landkeil 0–1,1 m vor dem Wehr (Ufer läuft schräg zur Wehrwand).

## Grenzen und Risiken
- Unter dem Wasser liegt heute das Gelände aus Feldern. Wo das Vieleck über ein Landfeld ragt, könnte man auf Wasser stehen. Das wird mit der Sturzkarte und P9 gemessen.
- **Nicht geprüft:** wie hoch die Brücken in Karte 3 über dem Wasser liegen. In `karte.json` gibt es eine Brücke (Teichgrabenbrücke); Kaistraße und Wallring liegen am Wasser. Messen vor dem Plan für Boote.

## Quellen
- `bauzettel-karte3-geometrie.md`, Abschnitt L3 und „Zweiter Prüfer L3“ Befund 2 (Wasser aus Feldern) – Stand 17.11., 01:10.
- `ideen.md`, Nachtrag 17.11., 02:25 (Boote als Wunsch) – Stand 17.11.
- `kartenregeln.md`: Anleger und Fähr-Ponton 0–1 m über dem Wasser; A28 Hafenrand mit Bootsschuppen und Werft – Stand Fassung 5.

## Annahmen (vor dem Bau an den Daten geprüft, 17.11., zwischen 02:33 und 02:38)
- `stand-l2.json` hat 3 Wasser-Vielecke mit zusammen 68,5 ha – gemessen.
- Die Uferarten stehen in `karte.json` → `ufer`: Kaimauer 2,5 m, Böschung, Ufermauer, Wehr – gelesen.
- Der Motor zeichnet Wasser heute aus Feldern (Feldart 4, `welt3.py`) – gelesen, Befund 2 des zweiten Prüfers L3.
