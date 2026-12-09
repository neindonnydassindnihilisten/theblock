# Bauzettel Licht – Sonne, Schatten, Tag und Nacht, Laternen, Fenster (Fassung 1, 09.12.2026, 13:48; Okay 13:58 „Okay, Schatten als Schraffur“; gebaut, Ergebnis in Abschnitt 9)

Auftrag `2026-12-09-1348-licht`. Meldung des Projektinhabers (09.12., 13:43): „Was mir auffällt, es gibt keine Beleuchtung generell. Deswegen wirkt alles etwas dull, obwohl es schon Texturen gibt.“ Wunsch laut Projekt-Chat: so authentisch und immersiv wie möglich, Leistung am Mac wichtig.

## 0. Befund (gemessen, nichts geändert)
- **Der Motor hat kein Licht, nur eingebrannte Helligkeit.** Jede Ecke trägt eine feste Zahl in der Farbe `c` (`tools/welt_motor.html` Z. 183 Boden: feste Richtung `L=[-.35,1,-.3]`; Z. 224 Wände: `hell(nx,nz)=.78+.22*…`). Alle Shader rechnen `Bild × c`, dann Dunst (`dunst`, Z. 91). Es gibt keine Sonne, keine Schatten, keine Lampen, kein Umgebungslicht.
- **Nur der Himmel kennt die Uhr.** `tools/karte3/spiel_zugang.js` Z. 30–46 mischt Tag, Abend und Nacht nach `w.uhr` und färbt den Dunst. Häuser und Boden bleiben gleich hell.
- **Ausgangswert** (Hauptfassung AKTUELL sha1 1f8e694f540e, SwiftShader, 960 × 600, Start am Bahnhof, Mittel der unteren Bildhälfte): 11 Uhr **141,3**, 19 Uhr **141,3**, 23 Uhr **141,3** (Schultersicht); von oben 140,9 zu allen drei Zeiten. Blatt: `art/karte3/licht/vorher-blatt.jpg` – um 23 Uhr Sternenhimmel über einer taghellen Stadt.

## 1. Was gebaut wird (in drei Stufen, jede einzeln abnehmbar)
**Stufe 1 – Sonne und Tageslauf** (der größte Gewinn für „dull“)
- Sonnenstand aus der Spieluhr (Aufgang rund 6, Untergang rund 19 Uhr, passend zu den Himmelszeiten in `spiel_zugang.js`), Mond in der Nacht.
- Echtes Richtungslicht auf jeder Fläche. Die Flächenrichtung rechnet der Shader aus dem Dreieck selbst (`dFdx`/`dFdy` der Weltlage). Kein neuer Puffer, keine neue Geometrie.
- Umgebungslicht als Himmel-und-Boden-Licht: oben kühler, unten warm zurückgeworfen; Farbe und Stärke je Tageszeit (Morgen grau, Mittag gedeckt-warm, Abend orange gedämpft, Nacht blau-dunkel). Nach `stil.md`: gedeckt, Papierlicht, nicht knallig.
- **Morgenstimmung am Himmel** (offener Wunsch des Kollegen, Hinweis 09.12., 14:04): heute zeigt der Himmel morgens das Abendbild (`spiel_zugang.js` Z. 33). Morgens wird es kühl-grau getönt (Bible 19: „Morgens: graues Licht“), ohne neues Bild.
- **„Nacht dunkler mit Laternen“** (zweiter offener Wunsch des Kollegen) ist Stufe 1 und 3 dieses Bauzettels.
- Die eingebrannte Helligkeit (`hell`, Bodenlicht) wird bei eingeschaltetem Licht durch die echte Sonne ersetzt, damit es nicht doppelt wirkt.

**Stufe 2 – Schatten**
- Eine Schattenkarte von der Sonne (2048², rund 200 × 200 m um die Figur, weicher Rand durch mehrere Abtastungen). Häuser, Dächer, Brücken und Autos werfen Schatten auf Boden, Wände und Figuren.
- Neu gezeichnet wird sie nur, wenn die Figur 15 m weiter ist oder die Sonne sich merklich gedreht hat, sonst wiederverwendet. Hinter 120 m blendet der Schatten weich aus.
- Kontaktschatten unten an Wänden (schmaler dunkler Saum am Boden), damit Häuser „stehen“.
- **Schattenlook (deine Wahl):** (a) Schatten als **Graphit-Schraffur**: im Schatten erscheinen feine, schräge Bleistiftstriche, dichter je dunkler, an der Welt festgemacht, damit sie beim Gehen nicht schwimmen. Passt zu „Graphit-, Kreuz- und Parallelschraffur“ (`stil.md` 1). (b) Schatten **glatt abgedunkelt** wie in üblichen Spielen.

**Stufe 3 – Nacht: Laternen, Fenster, Läden**
- **Straßenlaternen** entlang der Gehwege (`art/karte3/gehwege.json`, Kanten „gehweg“), etwa alle 28 m, am Fahrbahnrand, versetzt. Mast und Leuchte als schlichter Körper (Platzhalter in Code, kein Bild). Abends ab Sonnenuntergang an, morgens aus.
- Ihr Licht als **Lichtkarte von oben**: alle Lichtkegel in der Nähe werden einmal in ein Bild (rund 380 × 380 m um die Figur) gezeichnet und nur beim Weitergehen erneuert; Boden und untere Wandmeter lesen daraus. So kosten hunderte Laternen fast nichts. Warm-gelb (Natriumdampf, wie 1996 im Osten üblich), mit Lichtpfützen und dunklen Stellen dazwischen.
- **Fenster:** nachts leuchten einzelne Fenster warm. Welche, entscheidet ein Zufall je Fenster und die Uhrzeit (abends viele, ab Mitternacht wenige, morgens ab 5 Uhr wieder einige). Woran der Shader das Glas im Fassadenbild erkennt, wird beim Laden einmal je Fassadenbild gemessen (dunkle Glasfläche im Feld). Nach `stil.md` warm und gedämpft, kein Neon.
- **Läden, Kiosk, Kneipe, Spielhalle, Tankstelle:** Erdgeschoss-Fenster leuchten, solange der Laden offen ist; Kiosk, Spielhalle und Tankstelle die ganze Nacht (Referenz 4 „warmes Kiosklicht“). Lichtfleck vor der Tür auf dem Gehweg.
- **Autos nachts:** zwei Scheinwerferkegel auf der Straße vor jedem fahrenden Wagen in der Nähe, rote Rücklichter als Punkte.
- **Nachthelligkeit:** Die Stadt wird dunkel, aber spielbar (Mondlicht blau-grau, Mindesthelligkeit, damit man Wege und Leute erkennt).

## 2. Was nicht gebaut wird
Kein Wetter (Regen, nasses Pflaster, Nebelbänke), keine Spiegelungen, kein Neon mit Schrift, keine Lichter in Innenräumen (H-Strang), keine Änderung an Karte, Häusern, Fassadenbildern, Kernen der Stränge M und H. Keine Ampel- oder Blaulicht-Beleuchtung (bleibt wie heute). Keine Einstellung im Menü (kommt mit Strang M; bis dahin `?licht=0|1|2` in der Adresse und ein Knopf im Entwickler-Menü).

## 3. Bilder
**Keine.** Alles entsteht im Shader und als schlichte Körper. Kein fal-Bild nötig. Falls später eine gezeichnete Laterne gewünscht ist: eigene Frage mit Anzahl.

## 4. Wie es eingebaut wird, ohne den Strängen etwas zu überschreiben
- Eigener Zweig `claude/project-thread-fbtpil` (vom Stand `claude/project-thread-u7fbq2`), eigener Schalter **`LICHT=1`** beim Bau. Ohne Schalter ist die Datei byte-gleich wie vorher.
- Neue Dateien: `src/k3/licht.js` (Kern ohne Seite: Sonnenstand, Farben je Uhrzeit, Laternenliste, Fensterzufall – in Node prüfbar), `tools/karte3/licht_schicht.js` (Schattenkarte, Lichtkarte, Uniforms).
- In `welt3.py` ein markierter Abschnitt `# MH-L Licht Anfang/Ende` mit Einsätzen in den Motor wie bei den anderen Paketen (Stelle muss genau einmal vorkommen, sonst bricht der Bau ab). `tools/welt_motor.html` selbst bleibt unverändert. Der Einsatz hängt sich an die Dunst-Funktion, die jeder Shader am Ende aufruft – so bekommen alle Flächen (auch Innenräume und Glas des H-Strangs) dasselbe Licht.
- Probe `dist/probe-licht.html`; in die Hauptfassung erst nach deinem Okay zur Probe, mit frischem Stand beider Stränge und grünem Ladetest. Eintrag in `auto-lauf-mh.json` (erledigt) und Hinweis in beiden Kurzständen, damit die Läufe `LICHT=1` mitbauen.

## 5. Leistung (Mac)
- Gemessen am 07.12. auf dem Mac: 0,4–0,8 ms je Bild bei 1,76 Mio. Dreiecken (`5-technik/the-block-gpu-tests.md`). Viel Luft.
- Licht im Shader: einige Rechenschritte je Bildpunkt, keine Texturen außer Schatten- und Lichtkarte.
- Schattenkarte: ein zusätzlicher Durchgang nur durch die Puffer in der Nähe, **nicht jedes Bild**, sondern nach 15 m Weg oder Sonnendrehung.
- Ziel: höchstens +1,5 ms je Bild am Mac. Messen kann ich hier nur ohne Grafikkarte (Verhältnis mit/ohne Licht in SwiftShader, Zeichenaufrufe, Dreiecke je Schattendurchgang); das echte Gefühl prüfst du. `?licht=1` schaltet Schatten aus, falls es ruckelt.

## 6. Prüfung zuerst (`test/k3-licht-welt.cjs`, vor dem Bau geschrieben, Ausgangswert auf AKTUELL)
| Nr. | Prüft | Soll | Ausgangswert |
|---|---|---|---|
| LI1 | Welt nachts dunkler als mittags (Mittel untere Bildhälfte, gleiche Stelle) | Nacht ≤ 55 % von Mittag | 100 % (141,3 / 141,3) |
| LI2 | Sonnenseite gegen Schattenseite eines Hauses (zwei Wände, 11 Uhr) | Unterschied ≥ 25 % | eingebrannt rund 15 %, fest |
| LI3 | Schatten wandert: Bodenstelle neben einem Haus um 9 und um 16 Uhr | eine im Schatten, die andere nicht | gleich |
| LI4 | Laterne: Boden unter der Leuchte gegen Mitte zwischen zwei Laternen, 23 Uhr | ≥ 1,8 × heller; mittags kein Unterschied | keine Laternen |
| LI5 | Fenster: Anteil leuchtender Fensterfelder im Bild | 21 Uhr 30–70 %, 3 Uhr ≤ 15 %, 12 Uhr 0 % | 0 % |
| LI6 | Läden: Kiosk um 2 Uhr hell, normaler Laden geschlossen dunkel | ja | nein |
| LI7 | Keine Seitenfehler, Ladetest grün, Welttests der Stränge (Anzeige, Aktionen, Häuser) wie vorher | gleich | – |
| LI8 | Leistung: Schattendurchgänge bei 60 s Gehen ≤ 8; SwiftShader-Bildzeit mit Licht ≤ 1,6 × ohne | ja | – |
**Gegenproben:** `?licht=0` muss LI1–LI6 rot machen; eine Fassung ohne Schattenkarte LI3; ohne Laternen LI4. **Bildrunde:** 6 Stellen (Platte, Altbaustraße, Markt, Hafen, Kiosk, Hinterhof) zu 8, 13, 18, 21 und 2 Uhr, vorher und nachher nebeneinander.

## 7. Woran fertig
LI1–LI8 grün, Gegenproben rot, Bildrunde geprüft (zweiter Prüfer: „Was davon gibt es in echt nicht?“ und Stil gegen Referenz 4 und 6), dein Okay zur Probe, dann Hauptfassung als AKTUELL in `0-spielversionen` mit Sprungpunkten „Test: Licht – …“ in „Neu zum Testen“.

## 8. Was unbemerkt falsch sein kann
- Schattenakne oder schwebende Schatten (Versatz falsch) → Bildrunde aus der Nähe, LI3.
- Flächenrichtung aus `dFdx` an Billboards (Figuren, Autos als Bild) falsch → Figuren bekommen eigenes, weiches Licht ohne Richtung.
- Innenräume des H-Strangs bekommen Sonne durch die Wand → Innen nur Umgebungslicht und Schatten (die Wand wirft ihn).
- Fenstererkennung trifft Mauerwerk → Anteil je Fassadenbild ins Prüfprotokoll, Probebild je Fassade.
- Nacht zu dunkel zum Spielen → Mindesthelligkeit, LI1 hat eine Untergrenze (≥ 18 % von Mittag).

## 9. Ergebnis (09.12.2026, abends)
**Gebaut:** Stufen 1–3 hinter dem Schalter `LICHT=1` (Abschnitt MH-L in `welt3.py`); Kern `src/k3/licht.js`, Schicht `tools/karte3/licht_schicht.js`, Shader `tools/karte3/licht.glsl`, Glasmasken `tools/karte3/licht_glas.py` (Blatt `art/karte3/licht/glas-blatt.jpg`, 81 Bilder; bei Tabellen-Fassaden trägt das Alpha die Fensternummer, damit ein Fenster ganz an oder aus ist). 2 317 Laternen. 5 Sprungpunkte „Test: Licht …“ stellen beim Sprung die Uhr (Feld `lichtUhr`). URL: `?licht=0` aus, `?licht=1` ohne Schatten, `?fenster=0` ohne Fenster- und Ladenlicht.

**Zweiter Prüfer (35 Befunde) – behoben:** Ladentüren leuchteten die ganze Nacht (jetzt wie Schaufenster bis 22 Uhr); rund um die Uhr offen nur Kiosk, Tankstelle, Spielhalle (wie Stufe 3); halbe und gesprenkelte Fenster (Fensternummer im Alpha, Hausfarbe gerundet, Raster 1 m); Lichtkarte wackelte (auf Texel eingerastet) und lief tagsüber weiter; Scheinwerfer am Wagen dunkel und bei Fahrtrichtung genau Nord/Süd ganz weg; Schattenversatz 0,48 m (jetzt rund 0,14 m); Laternenlicht an Wänden schwächer und nur bis 5 m Höhe; nachts keine Schraffur mehr (nur Schatten am Tag); Fenster weniger grell; Sprungpunkt „Fenster am Abend“ lag genau auf dem Start (jeder Sprung zum Start hätte die Uhr gestellt); Glasregel ri_og7; Texte der Sprungpunkte. Prüfung: LI4 misst den Ring 1–2,5 m um die Laterne (ohne Lampenkopf), LI8 verlangt ≥ 15 m Weg und mindestens einen Schattendurchgang, LI7 liest auch die Fehler der Schicht.

**Abweichungen vom Bauzettel (offen, nicht gebaut):** Kontaktschatten am Wandfuß fehlt; Autos und Leute werfen keine Schatten; eingebranntes Bodenlicht des Motors (Z. 183) bleibt; „innen nur Umgebungslicht“ fehlt (Innenräume bekommen das Licht wie außen); Laternenlicht ohne Verdeckung (fällt auch in Höfe hinter Häusern); Laternenseite aus dem Feldraster `typ()` statt aus dem Spurnetz (A3); eigene Öffnungszeiten-Liste statt der Abfrage aus `aktionen.js` (A4); die Schattenkarte zeichnet alle Puffer der Stadt (Abschnitt 5 versprach nur die nahen) – am Mac auf Ruckeln alle 15 m achten. **LI2 und LI3 im Test sind schwächer als die Tabelle in Abschnitt 6** (F88): LI2 misst dieselbe Fassade um 9 und 15 Uhr (≥ 12 %), LI3 den Anteil geänderter Bildpunkte von oben (≥ 4 %); die Fassung nach Tabelle (zwei Wände um 11 Uhr ≥ 25 %; eine Bodenstelle 9/16 Uhr) ist noch zu schreiben. LI5 prüft das Bild nur um 21 Uhr.

**Frage an den Projektinhaber (Design):** Laternenfarbe. Gebaut ist warmes Natriumlicht (gelb-orange). Der zweite Prüfer merkt an, dass in vielen DDR-Städten weiß-bläuliche Quecksilberdampf-Leuchten standen (nicht geprüft). Beides geht mit einer Zahl.

## Quellen
- `docs/plan/stil.md` Fassung 2 (12.11.2026): gedeckte Palette, Graphit-/Kreuzschraffur, „Kräftige Akzente nur an … Schildern, Reklame“ – Stand gelesen 09.12.
- `docs/plan/art-direction/WORLD_CREATION_BIBLE.md` Abschnitt 19 „Licht, Wetter und Atmosphäre“ (Morgen grau, Abend Laternen und Kioske, Nacht dunkle Höfe, beleuchtete Tankstellen) – gelesen 09.12.
- Referenzbild 4 `art/stil/final/04_kiosk_spielhalle_nacht.png` (warmes Kiosklicht), Referenz 6 (gedecktes Papierlicht) – `himmel_angleich.py` Z. 3.
- `4-stadt-und-optik/the-block-optik-plan.md` Schritt 4 „Licht und Himmel … Abend und Nacht mit Kiosk- und Straßenlicht nach Referenz 4“ (06.12.).
- `5-technik/the-block-gpu-tests.md` (Mac-Messung 07.12.).
- `docs/plan/strang-lauf.md` Punkt 3b (gemeinsame Dateien nur in markierten Abschnitten), Punkt 8 (Motor nur über Haken).

## Annahmen (vor dem Bau an den Daten geprüft)
- A1 Alle Fragment-Shader rufen `dunst()` auf: geprüft für P_TEX, P_BODEN, P_FORM, P_WAND, P_KIT, P_GRUND, P_FARBE (`welt_motor.html` Z. 102–133), P_AUTO (`welt3.py` Z. 2320), P_INNEN, P_GLAS (`innen_motor.js` Z. 75, `haus_innen_schicht.js` Z. 55). Beim Bau mit Zählung belegen.
- A2 Uhr: `w.uhr.t` in Sekunden, Stunde = `(t/3600)%24` (`spiel_zugang.js` Z. 31). Geprüft.
- A3 Gehwegnetz: 14 042 Punkte, 19 022 Kanten mit Art „gehweg“/„uebergang“ (`art/karte3/gehwege.json`, gezählt 09.12.). Seite zur Fahrbahn beim Bau aus dem Spurnetz bestimmen und an 6 Stellen im Bild prüfen.
- A4 Öffnungszeiten der Läden: fragt der Kern selbst (`aktionen.js` Z. 185, „offen sagt der Kern“) – beim Bau dieselbe Abfrage benutzen, keine eigene Liste.
- A5 Fassadenfelder sind einzelne Vierecke je Achse und Geschoss mit eigenem Bildschlüssel (`haus_innen_schicht.js` Z. 59–70) – Grundlage für den Fensterzufall je Feld.
