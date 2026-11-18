# THE BLOCK – Alle Prüfungen (Fassung 2, 17.11.2026: Karte 3 zuerst; Auftrag 2026-11-17-1823)

**Regel:** Prüfung und Ausgangswert vor dem Bau (F27); jede Prüfung mit Gegenprobe (F41, F53); „0“ erst glauben, wenn die Gegenprobe am selben Stand anschlägt.

## A. Prüfungen für Karte 3 (gelten jetzt)
| Werkzeug | misst | wann |
|---|---|---|
| `tools/pruef_sturz.py dist/der-block-karte3.html <bild>` | Sturzkarte: jeder Schritt (1,5 m) in der ganzen Welt, Arten A–J (Sturz, Stufe, Brückenende, Rand ohne Geländer, Hang, Buckel, Platzkante, Uferkante, gebaute Kante) | nach jedem Bau der Spieldatei; Soll: alle 0 |
| `test/karte3-lade.cjs` (aus einem Arbeitsordner) | Ladetest mit Fehlerausgabe, Bild an jedem Sprungpunkt „Neu zum Testen“; `ALLE=1` für alle Sprungpunkte (rund 25 Minuten ohne Grafikkarte) | nach jedem Bau; `ALLE=1` nur, wenn sich der Motor ändert |
| `test/karte3-blick.cjs` | Bilder von oben an beliebigen Stellen, vorher/nachher | Proben |
| `tools/karte3/pruef.py` | Generator-Ausgabe: Kanten ohne Bauwerk, Bruchkanten, Höhensprünge | nach `gen.py` |
| `tools/karte3/pruef_netz.py` | Netz: S1, S3–S6, S10, Kreisverkehr, K5 Blöcke, K5c Sonderflächen | nach `gen.py` |
| `tools/karte3/pruef_geo.py` | Geometrie eines Stands (stand-l1/l2): P1–P15 – lückenlos, Fronten, Breiten und Tiefen, Ecken, Stufen und spitze Winkel, Arme, Füllung, Knicke | nach jeder Teilung |
| `tools/karte3/pruef_l3.py` | P8 Boden gegen Vielecke (ganze Stadt, braucht 3,5 GB – nur einzeln), P9 Felder gegen Vielecke | nach `geo_karte.py`, wenn sich Flächen ändern |
| `tools/karte3/pruef_wasser.py` | sichtbares Wasser gegen Wasser-Vieleck, Gruben | nach Änderungen an Ufer und Gelände |
| `tools/karte3/hand_uebernehmen.py <datei> [--nur-pruefen]` | Hand-Datei: Block verändert, Grundstück ohne Front, Hof ohne Zugang, lose Durchfahrt, unter 30 m², Linien ohne Fläche. **Achtung:** `--nur-pruefen` schreibt hand.json und stand-l2-neu.json mit (Hinweis 17.11., nicht behoben) | bei jeder Hand-Datei |
| `test/grund-editor.cjs <html> <block>` | Editor: löschen, zeichnen, rückgängig, Hof, Durchfahrt, speichern | nach Änderungen am Editor |
| `tools/karte3/mess_faecher.py`, `mess_bloecke.py`, `mess_anteile.py`, `mess_knicke.py` | Messungen: Fächer und große Ecken, Blockmaße, Flächenanteile je Gebiet, Knicke der Straßen | bei Bedarf |
| `tools/karte3/pruef_bau.py`, `pruef_boden.py`, `pruef_formen.py` | Prüfer der Feld-Teilung (Stand A) und der Boden-Proben vom 16.11. | **Verlauf** – der Stand aus der Geometrie wird mit `pruef_geo.py` und `pruef_l3.py` gemessen |
| `tools/karte3/pruef_laeden.py <laeden.json> [--gegenprobe]` (17.11.) | Läden und Betriebe: L1 Lage auf Grundstück bzw. am Gehweg, L2 Zahl je Viertel und mindestens 90, L3 Ecke/Haupt-/Sammelstraße, L4 Bäckerei-Abstände und 350 m, L5 Größe eigener Bauten, L6 Kette einmal je Block, L7 leer 2–8 %, L8 12 je Straße, L9 kein Hof/Sonderfläche, L10 ein Laden je Grundstück, L11 Namen, L12 Abstand ohne Grundstück, L13 Bäckerei-Monopol, L14 gleiche Art 50 m, L15 Mindestgröße, L16 entschiedene Namen und Viertel, L17 Werkstatt im Hof, L18 Buden nur an breitem Gehweg, L19 Zufahrt, L20 Schalenbau am Wasser, L21 Grundriss; Planbild `tools/karte3/plan_laeden.py` | nach jedem Lauf von `tools/karte3/laeden.py` |
| `tools/karte3/pruef_haeuser.py <haeuser.json> [--gegenprobe]` (17.11.) | Häuser: H1 auf dem Grundstück, H2 keine Überlappung, H3 Tür, H4 Fußboden an der Tür, H5 Geschosse und Höhe, H6 Front bebaut und Lücken (nur gemeldet), H7 Wand auf der Grundstückslinie, H8 Durchfahrt frei, H9 Hof ohne Haus, H10 Ersatz-Grundstücke an der Straße, H11 Platzhalter, H12 Zugang ins Blockinnere, H13 Mindesttiefe, H14 Dach, H15 Seitenflügel, H16 kein Resthof unter 5 m; **Runde 3:** H17 Platte (vier Riegel je Hof, Ecklücken, Abstände, Hochhäuser zur Endstelle), H18 höchstens 16 m tief, H19 Hof je Block, H20 Eckhaus-Flügel mit eigenem Dach, H21 Breite und Lage der Einfahrt, H22 Felder je Haus, H23 Durchfahrten von Hand, H24 Auto kommt in den Hof (außer Altstadt); seit Probe 6: H14 Dach nur auf vier Punkten (`dachp`), H20 kein flacher Körper an der Straße, Dachtiefen gleich, H17 Parktaschen mit Zufahrt; Planbild: `tools/karte3/plan_haeuser.py <haeuser.json> <bild.png>` | nach jedem Lauf von `haeuser.py` |
| `python3 tools/karte3/stadt.py [--aus dist/der-block-karte3.html]` (18.11.) | ganze Kette Läden → Häuser → Spurnetz → Bevölkerung → Spieldatei, mit allen Prüfberichten (`art/karte3/stadt-haeuser/pruefung*.txt`, `art/karte3/spurnetz-pruefung.txt`, `art/karte3/bevoelkerung-pruefung.txt`) | nach jeder Änderung an Grundstücken, Häusern, Läden oder Netz |
| **`python3 tools/karte3/sammellauf.py [--schnell] [--motor]`** (18.11.) | **Sammellauf Karte 3:** alle Prüfer und Tests oben (ohne `pruef_l3.py`) samt Gegenproben; Zusammenfassung `art/karte3/pruefungen.txt` mit dem Wert des letzten Laufs; rot bei Absturz, rotem Test oder mehr Befunden als vorher. `--schnell` rund 6 min, voll rund 10 min, `--motor` dazu Browser-Tests (rund 25 min) | am Ende jeder Lieferung |
| `tools/karte3/pruef_spurnetz3.py [spurnetz.json] [--gegenprobe]` (18.11.) | Spurnetz: V1/V2 jede Spur mit Bogen hinaus und hinein, V3 alles erreichbar, V4 Bogen ≥ 4,5 m, V5/V6 Vorfahrt und Ampel-Phasen, V7 keine Stummelspur, V8 Tempo nach Radius, V9/V11 im Straßenraum, V10 durch kein Haus, V12 Parkplätze (Abstand zu Bögen, nicht in Kurven), V13 Rechtsverkehr, V14 Haltelinie frei, V15 nahe Bögen sind Feinde, V5b Vorfahrt nur nach Nummer | nach `spurnetz3.py` (läuft in `stadt.py`) |
| `tools/karte3/pruef_bevoelkerung3.py [bevoelkerung.json] [--gegenprobe]` (18.11.) | Bevölkerung: B1 Wohnung, B2 Alter, B3 Lage, B4 Arbeitsstellen, B5 Tagespläne lückenlos, B6 Öffnungszeiten, B7 Wege je Tag, B8 Verkehrsmittel, B9 Stoßzeiten, B10 Autos und Nachtparkplätze, B11 Wohnorte der Mächte, B12 Wochentage (Samstag, Sonntag) | nach `bevoelkerung3.py` (läuft in `stadt.py`) |
| `tools/karte3/pruef_gehwege3.py [gehwege.json] [--gegenprobe]` (18.11.) | Gehwege: G1 jede Haustür am Netz (ein Zusammenhang), G2 Gehwege im Straßenraum, G3 keine Fahrspur gekreuzt oder berührt (Abstand zur Spurmitte ab 1,2 m) außer an Übergängen, auch Fußwege (seit F57), G4 durch kein Haus, G5 Ampel-Übergang über jeden Arm (S13), G6 Umweg Median ≤ 1,8 / 95 % ≤ 3, G7 Tür am Gehweg (60 m, Platte 160 m) | nach `gehwege3.py` (läuft in `stadt.py`) |
| `node test/k3-leute.cjs` (18.11.) | Benannte in der Welt: Ort zu jeder Uhrzeit, Wege lückenlos, Nähe-Abfrage | nach Änderungen an `src/k3/leute.js` oder der Bevölkerung |
| `node test/k3-fundament.cjs` (18.11.) | Fundament F1–F9: Gleichlauf, Bildrate egal, keine Todesspirale, Uhr, Ereignisse, Plätze, Datenschicht, Reihenfolge, Tempo | nach Änderungen an `src/k3/fundament.js` |
| `node test/k3-blase.cjs [minuten] [saaten]` (18.11.) | Verkehr um den Spieler: 6 Stellen × 3 Uhrzeiten + Fahrt quer durch die Stadt; Zusammenstöße, im Bild erzeugt/verschwunden, über 2 min, Soll/Ist | nach Änderungen am Verkehr |
| `node test/k3-verkehr.cjs [autos] [minuten] [saat]` (18.11.) | ganze Stadt als geschlossenes System (Belastung): Zusammenstöße, Hänger, Knoten mit langen Wartezeiten | bei Änderungen an Vorfahrt und Freigabe |
| `node test/k3-fuss.cjs [minuten] [saaten] [--gegenprobe]` (18.11.) | Fußgänger mit Verkehr: angefahren, bei Rot losgegangen, im Bild erzeugt oder verschwunden (Tür zählt nicht), neben dem Übergang auf der Fahrbahn, Zusammenstöße, harte Bremsung (Soll 0); Autos über 45 s mit und ohne Läufer; Gegenprobe: blind queren muss anschlagen | nach Änderungen an `src/k3/fuss.js`, am Verkehr oder an den Gehwegen |
| `node /home/claude/theblock/test/k3-flug.cjs [datei]` (18.11., aus einem Arbeitsordner) | Sicht 4 „Flug“: Taste 4, steigen, fliegen, Shift, sinken, nie unter den Boden, Figur bleibt stehen, Verkehr folgt, zurück mit 2, keine Seitenfehler; Bilder flug_oben.png, flug_schraeg.png | nach Änderungen an Kamera oder Motor |
| `node test/k3-fahren.cjs [--gegenprobe]` (18.11., Fassung 3) | Fahrphysik ohne Welt: **Treue zur alten Formel** (`alt/src/40-world.js` gelesen und ausgeführt, Bahn ≤ 5 cm), gleich bei jeder Bildrate, Spitze je Gang wie die alte Formel, S bremst nur, R rückwärts, Handbremse Querschlupf > 2 m/s; Gegenprobe: Haftung +10 % muss die Treue verletzen | nach Änderungen an `src/k3/fahren.js` |
| `node test/k3-drift.cjs [--datei <fahren.js>] [--wagen sport]` (18.11., Fassung 6; `--wagen` seit Auftrag 2050: Proben mit dem Tempo des Wagens, dazu D9 Spitze, 0–100, Bremsweg) | Drift ohne Welt, Tastatur −1/0/1: D1 Drift halten 25–50° über 3 s, D1b mindestens 6 von 60 festen Einstellungen halten, D2 Abfangen ≤ 1,5 s, D3 Dreher ohne Gegenlenken, D4 ohne Handbremse kein Ausbrechen, D5 Tempo 26–40 km/h nach 3 s Drift aus 45, D6 Einleiten mittel, D7 Lenkeinschlag 35° → 12°, D8 alle 17 Wagen; Gegenprobe: Fassung 5 (`git show 34e7f27:src/k3/fahren.js`) muss D1, D1b, D5, D7, D8 verfehlen | nach Änderungen an `src/k3/fahren.js` |
| `node /home/claude/theblock/test/k3-wagenwahl.cjs [datei]` (18.11., aus einem Arbeitsordner) | Entwickler-Menü: Start mit dem Turbo GT, 17 Wagen wählbar, jeder an der langen Geraden: einsteigen, „Auto hierher“, 3 s Vollgas fährt über 5 km/h, kein NaN, keine Seitenfehler | nach Änderungen an der Wagenwahl oder an `WAGEN` |
| `node /home/claude/theblock/test/k3-fahren-welt.cjs [--gegenprobe] [datei]` (18.11., aus einem Arbeitsordner) | Fahren in der Spieldatei ohne Verkehr: Startwagen und Sprungpunkte frei, 300 Starts ohne Durchfahren, Stoß frontal ≤ 40 % / schräg ≥ 50 % des Tempos vor dem Stoß und nach 0,5 s parallel, Autopilot auf sechs Wegen ohne Hänger; Gegenprobe ohne Wände muss anschlagen | nach Änderungen am Fahren, an `gang()` oder an den Häusern |
| `node test/k3-leistung.cjs [minuten]` (18.11.) | Rechenzeit eines Spielschritts mit Verkehr und Blase an vier Stellen, 8 und 17 Uhr; Grenze Mittel < 1 ms, 99 % < 4 ms (gemessen 0,04–0,14 ms, 99 % bis 1,3 ms; `art/karte3/verkehr-leistung-messung.txt`) | nach Änderungen am Verkehr |
| `node test/k3-verkehr-motor.cjs [datei]` (aus einem Arbeitsordner, 18.11.) | Verkehr in der Spieldatei: an den Sprungpunkten „Test: Verkehr – …“ und „Test: Fußgänger – …“ 60 s, Fußgänger gezählt und gezeichnet, Fehler, Autos in der Nähe, Bilder | nach jedem Bau der Spieldatei mit Verkehr |
| `tools/abnahme.py`, `tools/regelcheck.py`, `tools/quellencheck.py`, `tools/start.py` | Regeln: Auftrag, Okay-Sperre, Startbefehl, Leseliste, Bauzettel, Probe, Übergabe, Quellen | bei jedem Auftrag |

**Was keine Prüfung abdeckt:** wie es aussieht (Bilder, dein Blick); ob es flüssig läuft (nur auf deinem Rechner); Verhalten, das in keinem Lauf vorkommt.

## B. Prüfungen der Welt auf Karte 2 (Verlauf, 13.–15.11.2026)
Die folgenden Abschnitte beschreiben den Sammellauf `tools/welt_tests.sh` und die Prüfer für Karte 2 (`pruef_masse.py`, `pruef_strassenhoehe.py`, `pruef_welt_karte.py`, `pruef_welt_bau.py`, `stadt_pruef.py`, Bildrunde). Sie laufen nicht auf Karte 3. Die Sturzkarte und die Regelprüfungen stammen von hier und gelten weiter (oben).

### Ursprünglicher Kopf (13.11.2026, 16:41; Auftrag 16:37 „schreibe bitte jetzt alle nötigen Prüfungen“)

**Wozu:** Bis heute fragte jedes Werkzeug nach einem Einzelfall; was keins fragte, blieb unbemerkt (Fehler F27). Jetzt gibt es zwei Prüfungen, die nicht nach Ursachen fragen, sondern **alles** abdecken: die **Sturzkarte** (jeder Schritt in der ganzen Welt) und den **Maßvergleich** (jedes Bauwerk gegen die Karte). Die Einzelprüfungen bleiben als genaue Messlatten.
**Wann:** alle laufen im Sammellauf `sh tools/welt_tests.sh <arbeitsordner>`; Zusammenfassung in `<arbeitsordner>/pruefungen.txt`. Vor jeder Lieferung ein Lauf als Ausgangswert, am Ende der Lieferung ein Lauf zum Vergleich, dazu die Bildrunde. **Nach einem kleinen Fehler nur die Schnellprüfung** `sh tools/welt_schnell.sh <arbeitsordner>` (Welt bauen, Sturzkarte, Bauprüfung; gemessen 13.11.: 19 Sekunden) und ein gezielter Blick auf die Stelle (Regel 13.11., 19:21).
**Die Prüfwerkzeuge werden selbst geprüft** (Lehre aus F28): `test/welt-lesen-gleich.cjs` + `tools/welt_lesen_vergleich.py` vergleichen an 20.000 Punkten Höhe, Boden, Feldart und „frei“ (seit 18:22 auch: Markierung einer Brückenlinie 2–9 cm über der Laufhöhe, im Motor selbst gemessen) der Prüfwerkzeuge mit dem Motor. Stand: gleich (Höhe auf 1 mm; „frei“ an 0,25 % der Punkte vorsichtiger als der Motor, nie weniger).

## 1. Prüfungen, die alles abdecken
| Werkzeug | fragt | findet zum Beispiel |
|---|---|---|
| `tools/pruef_sturz.py` | Jeder begehbare Punkt der Welt, alle 1,5 m, mit derselben Höhe, Brückenplatte und denselben Hindernissen wie der Motor: Gibt es zum Nachbarn einen Sprung ohne Wand dazwischen? Arten A Sturz auf befestigter Fläche, B Stufe, C Brückenplatte endet auf der Straße, D Brückenrand ohne Geländer, E Hang steiler als 1 : 1,5. Bild: `art/welt/pruef/sturzkarte.png` | Ring stürzt ins Tal, zu schmale Brücken, Brückenstufen, schiefe Hangstraßen, Steilstücke in Unterführungen. Seit 18:22 auch G Buckel oder Kante beim Gehen auf Straße oder Platte (Sprung über 15 cm gegen das Gefälle davor und danach). Seit 23:45 (Regel 23:39, F32, F33) zwei Fehlerarten ohne Sammelposten: H Kante auf oder an einem Platz über 0,5 m auf 3 m; I steile Kante am Ufer auf befestigtem Boden (Raster 0,5 m, über 0,35 m). |
| `tools/pruef_masse.py` | Für jedes Bauwerk, das die Welt aus der Karte baut: da, am richtigen Ort, mit den Maßen der Karte? M1 Häuser (Umriss, Höhe, Fußboden), M1b Bahndamm, M2 Brückenbreite, M3 Fahrbahn- und Gehwegbreite im Boden, M4 Hochbahn und Stationen, M5 Mauer (Länge, Höhe, Tor), M6 Haltestellen, Telefone, Sonderbauten, M7 Zebrastreifen und Furten, M8 Wasser | Brücken nur ein Drittel so breit |

## 2. Genaue Messlatten
| Werkzeug | misst |
|---|---|
| `tools/pruef_strassenhoehe.py` | Boden gegen Höhenprofil jeder Straße, Querneigung, Knicke, Brückenenden |
| `tools/pruef_welt_karte.py` | Wasser waagerecht, Plätze eben, Eingänge (frei, Stufe), Kreuzungshöhe, Gehwegrand, Häuser auf Straßen, Spuren auf der Fahrbahn, Übergänge |
| `tools/pruef_welt_bau.py` | K1 lichte Höhe über Straßen, K2 Körper auf dem Boden, K3 Böschungen, K4 Autos unter Brücken, K5 Brückenplatte über die ganze Breite, K6 Oberseite der Brückenstücke = Laufhöhe (seit 18:22, F30: was man sieht gegen das, worauf man geht) |
| `tools/stadt_pruef.py` | 48 Regeln der Karte (Prüfer des Generators) |
| Tests `test/*.cjs` im Sammellauf | Felder frei, Autoläufe, Autos auf Fahrbahn (F3), Passanten (F4), Mauer sperrt (F6), Sprungpunkte und Namen (F7), Brücken, Kesselhaus, Bilder, Fahren, Verkehr |
| `tools/karte3/mess_faecher.py` (17.11.) | Karte 3: fächerförmige Grenzen durchgehender Grundstücke, Altstadt-Ecken über 880 m² (Gegenprobe) |
| `tools/karte3/hand_uebernehmen.py` (17.11.) | Karte 3, Blöcke von Hand: Block verändert, Grundstück ohne Front, unter 30 m², Linien ohne Fläche (Gegenprobe); Test `test/grund-editor.cjs` (Editor: löschen, zeichnen, rückgängig, speichern) |
| Feste Bildrunde `test/welt-bildrunde.cjs` + `tools/bildrunde_blatt.py` | 55 Standorte, vorher und nachher – für alles, was nur das Auge sieht |

## 3. Was keine Prüfung abdeckt
- Wie es aussieht (Bilder, Flimmern, Stimmigkeit) – Bildrunde und dein Blick.
- Ob es flüssig läuft – nur auf deinem Rechner messbar (die Anzeige oben rechts zeigt seit F28 die echte Bildzeit, aber nicht unter der Grenze des Bildschirms).
- Verhalten, das in keinem Testlauf vorkommt (z. B. seltene Wege des Verkehrs).
- Fehler in der Karte selbst, die der Prüfer nicht als Regel kennt – die Sturzkarte und der Maßvergleich zeigen aber ihre Wirkung in der Welt.

## 4. Erster Lauf (13.11., 16:43, Entwurf 15, heutige Welt) – das ist die vollständige Fehlerliste vor „Boden formen“
**Selbsttest:** gleich. **Maßvergleich:** 12 von 13 stimmen; falsch nur M2 (Brücken 12 m statt 29–37 m breit). **Sturzkarte:**
| Art | Schritte | Stellen | wo |
|---|---|---|---|
| A Sturz auf befestigter Fläche | 270 | 2 | Ring: Brückenende West (204,30), Ring Ost an der Talkante (680,31) |
| B Stufe 0,3–1 m (Straße steiler als 20 %) | 11.094 | 42 | Ring Ost und West (Tal), **Wallstraße 226 m lang bis 33 % (672,152) und an der Unterführung (656,204)**, **Westachse (188,109)**, Schräge, Kaistraße (226,604), Wohnstraßen am Hang (136,297; 166,230) |
| C Brückenplatte endet auf der Straße | 716 | 12 | alle 5 Brücken (zu schmal) |
| D Brückenrand ohne Geländer | 0 | 0 | – (weil die Platten so schmal sind; nach dem Verbreitern wird D an jeder Brücke auftauchen → Geländer gehören dann in Lieferung 1) |
| E Hang steiler als 1 : 1,5 | 18 | 3 | an den Brückenenden des Rings |
**Einzelprüfungen:** wie in `systemcheck.md` 8–10 (Wasser schief, 111 Eingänge mit Stufe, 8 Plätze uneben, 4,0 m unter der Fernbahn, 3 versperrte Eingänge, 1 Haus auf dem Gehweg).
**Bewertung:** Alles außer den Kleinigkeiten in der Karte hat dieselbe Ursache – die Welt legt Straßen, Wasser und Plätze auf das rohe Gelände und baut die Brücken zu schmal. Genau das ist „Boden formen“, Lieferung 1 und 2. Neu gegenüber den Einzelprüfungen: Wallstraße und Westachse (beide mit Unterführung) sind in der Welt auf langen Stücken viel zu steil.

## 5. Lauf nach „Boden formen“, Lieferung 1 (13.11., 17:44)
Selbsttest gleich · Maßvergleich 13 von 13 · Sturzkarte: A 5, B 287 (Straße steiler als 23 %), F 7.226 (Höfe und Plätze am Hang – Karte), C 1, D 0, E 7 · K1 kleinste lichte Höhe 4,9 m · K2 0 schweben · K4 0 · K5 0 · Straßenhöhe: größte Abweichung 0,09 m, Querneigung höchstens 4 %. Einzelheiten: `bauzettel-boden-formen.md` Abschnitt 10.
**Geändert an den Prüfungen (mit Grund):** Sturzkarte trennt Straße (B) von Hof und Platz (F) und misst B ab 23 % (die Karte erlaubt 22 %); Geländer zählen als Halt auf der Platte (wie die Regel im Motor). P5a prüfte ein Feld zu weit (Türen in 3 m breiten Durchgängen galten als versperrt) – berichtigt. Straßenhöhe und Suchlauf messen jetzt standardmäßig die gebaute Welt (`dist/der-block-rohbau.html`, mit Brückenplatten), `KARTE_ROH=1` das rohe Gelände. Test `rohbau-1b` läuft über feste Rechenschritte statt echter Wartezeit (Lehre F21; das feinere Gelände macht das Zeichnen hier ohne Grafikkarte langsamer).

**Nachtrag 13.11., 23:45:** `pruef_welt_bau.py` K7 Widerlager ohne Graben (Boden hinter jedem Plattenende, zwischen den Flügelmauern, nicht mehr als 0,6 m unter der Platte). Seit 14.11., 00:13: K8 unsichtbare Wand (Körper mit Kollision unter einer Brückenplatte; die Kollision im Motor kennt keine Höhe). `pruef_masse.py` M9 Läden (Front oder Schild an der Tür, nach außen, am Boden, Name, unverzerrt). `pruef_welt_karte.py` P4: Markt, Fest, Parken, Lager dürfen dem Hang folgen (bis 8,5 %).

**Nachtrag 14.11., 00:48 (Bauzettel „Ufer und Kanten“):**
- Bruchkanten: `welt_lesen.Welt.hoehe` rechnet wie der Motor (`tools/welt_kanten.py`). `Welt.bruch_kreuzt()` sagt, ob ein Schritt eine Kante kreuzt.
- Sturzkarte: Ein Schritt über eine Kante von mehr als 1,5 m zählt wie eine Wand (der Motor sperrt). H rechnet über Kanten nicht als Schräge.
- Wege: Über eine Kante geht es höchstens 0,6 m hinauf.
- Selbsttest: jeder vierte Punkt in einer Zelle mit Kante.
- **Nahtrunde:** `node test/nahtrunde.cjs [datei] [arten] [je art]` im Arbeitsordner, dann `python3 tools/nahtrunde_blatt.py <ordner>`. Ergebnis: Bilder der schlimmsten Stellen je Prüfart (Lehre 5 aus F32/F33). Läuft am Ende jeder Lieferung mit der Bildrunde.


**Nachtrag 14.11., 03:32 (Bauzettel B, Lieferungen B0 und B1; Kletter-Studie):**
- **Neu `tools/pruef_ebenen.py`:** Anteil der Wegknoten auf einer Ebene, Höhensprünge im Raster, Ebenen der Höfe aus der Karte, Tiefe der Ebenen, Gerüst gegen Stufenlinien, Häuser über 3 m Hang, Kaikante über der Wasserfläche. Dazu der Plan `art/karte2/plan-ebenen.png`.
- **Neu `tools/karte_vergleich.py <alt> <neu>`:** Häuser, Läden, Orte, Sonderbauten, Netz: geblieben, verschoben, weg, neu. Jeder verlorene Laden einzeln.
- **Neu `tools/kantenhoehen.py`:** Höhe aller Kanten (Boden, Körper, Brücken) in den Stufen der Bewegungsregel.
- **Sturzkarte, neue Zeile J:** gebaute Kante abseits der Straße (Bruchkante: Hofkante, Stützmauer, Kai, Sportplatz). Sie zählt nicht mehr in A und F. Auf der Straße selbst bleibt jede Stufe ein Fehler (B). Grund: Seit B1 sind Stufen zwischen Hof-Ebenen gewollt und haben eine Art.
- **Sturzkarte I** zählt gebaute Kanten abseits der Straße nicht mehr (Zeile J).
- **Uhrzeit-Prüfung** (`tools/regelcheck.py uhrzeit`): jede Zeitangabe von heute in allen Plan-Docs gegen die Dateizeit.

- **`tools/karte3/plan_sonder.py`** (15.11.2026, 00:52): Sonderflächen der Lage gegen das bleibende Netz – im Viertel, nicht im Wasser/auf Platz/Ort (S-A), Fläche nach Art (S-B), Abstand neuer Seiten zu parallelen Straßen (S-C), Knotenabstand an den Einmündungen (S-D), Abstand untereinander (S-E). Schreibt `art/karte3/plan-sonder.png` und `plan-sonder-nah.png`.
- **K5c in `tools/karte3/pruef_netz.py`** (15.11.2026, 01:55): jede Sonderfläche der Lage in der Karte, Grundstück unzerteilt, Bauland (innen), keine Straße darin, Fläche nach `netz.SONDER_FLAECHE`, neue Seiten als Straßen mit Kennung `sonder`. K5/K5b zählen Sonderflächen nicht mehr als Blöcke.
- **`tools/karte3/pruef_bau.py`** (15.11.2026, 12:03, Flächenteil): F1 Nutzung und Grundstück je Baulandfeld, F2 Zugang, F3 zusammenhängend, F4 Breite im Bereich (≥ 90 % je Nutzung), F5 nur auf Bauland, F6 Sonderflächen je ein Grundstück, F7 keine Viertelgrenze durch Bauland, F8 Mindestfläche und Streifen, F9 gespeicherte gegen gemessene Breite, F10 Grenze zwischen bebauten Vierteln auf der Straße (F43); F4 misst die Breite selbst (± 1,5 m). Teil für Häuser folgt mit Lieferung B. Planbild `tools/karte3/plan_flaechen.py`.
- **Regelprüfungen nach F45/F46** (`tools/regelcheck.py`, 15.11.2026, 13:19 und 13:52): `vorbild` (SB-Nummern in jeder Generatordatei und Formregel-Funktion), `gelesen` (Zitat und Regel je Doc der Leseliste), `probe` (Probe, zweiter Prüfer, Okay vor dem Bau einer neuen Regel), `uebergabe` (nach jeder Lieferung neu gefasst, fünf Regeln), `vollstaendig` (jeder Pfad der Übergabe existiert, höchste F- und SB-Nummer, Aufträge von heute erwähnt, eingecheckt und hochgeladen). Alle mit Gegenprobe.
- **Geplant (vor dem Einbau der Teilung zu schreiben):** Prüfung F12 und F13 in `pruef_bau.py` (Seitengrenzen rechtwinklig ±10°, Rückgrenze gerade, jedes Grundstück mit Front; keine Dreiecke oder Ecken unter 30° außer in spitzen Blockecken, Kataster Dresden). Nicht verwechseln mit den Fehlern F12/F13 der Fehlerliste.
