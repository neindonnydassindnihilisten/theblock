# THE BLOCK – Bauzettel Lieferung B: Häuser auf den Grundstücken (Entwurf 2, 17.11.2026; Auftrag 2026-11-17-1759; Antworten der Fragerunde 18:45 eingearbeitet)

**Auftrag:** „Lass uns erstmal die Architektur generieren, dann Fahren“ (17:59). Gehört zu `bauzettel-karte3-schritt4-5.md` (Lieferung B, Tabelle vom 15.11., 12:41) und ersetzt deren Annahmen, weil sich die Grundstücke seitdem geändert haben (Geometrie L2/L3, Hand-Blöcke).

## Entschieden in der Fragerunde 17.11., 18:45 (Auftrag 2026-11-17-1845) – geht den Tabellen unten vor
- **Okay zur Probe:** „Ja, Probe bauen“. Die ganze Stadt erst nach neuem Okay.
- **Altstadt:** Haus höchstens Grundstückstiefe − 3 m („3 m Hof bleibt“); Baustil gemischt (Backstein/Putz, einzelne Fachwerkhäuser) – im Rohbau nur als Datum am Haus.
- **Bahnhofsviertel:** je Riegel ein Grundstück, Hof gemeinsam; Regel im Generator, **erst Probe an 2 Blöcken**, dann alle 26 (ändert stand-l2.json).
- **Gründerzeit:** Seitenflügel auf tiefen Grundstücken. **Lücken:** 2–6 %. **Nicht-Vierecke:** vorerst Flachdach.
- **Platte Ost:** Hochhausgruppe 10–11 Geschosse, dazu ein Hochhaus mit 18 Geschossen (rund 50 m).
- **Sonderflächen:** schlichter Platzhalter-Körper in ungefährer Größe (neu gegenüber Entwurf 1: nicht mehr leer).
- **Siedlung der 30er:** eigener Bausatz (im Rohbau: kleines Haus, steiles Dach, Vorgarten 5 m).
- Neu für die Prüfung: H10 Riegel-Grundstücke (jeder Riegel an der Straße, Hof erreichbar durch die Ecklücken), H11 Platzhalter ganz auf der Sonderfläche.

## Was gebaut wird
Auf jedes Grundstück ein Haus als **schlichter Körper** (Rohbau, Farben je Nutzung, **0 fal-Bilder**). Wände genau auf den Grundstückslinien (SB12), mit Kollision.

| Nutzung (Code) | Grundstücke | Haus | Tiefe | Geschosse | Dach |
|---|---|---|---|---|---|
| Giebelhäuser der Altstadt (30) | 1 331 | ganze Breite an der Front, geschlossen; **Eckhaus traufständig** (SB7) | 12–14 m, höchstens Grundstückstiefe − 3 m (Hof) – siehe Frage 2 | 3–4 (EG 4,2, OG 3,6) | Satteldach, Giebel zur Straße; Eckhaus First längs |
| Gründerzeit-Blockrand (31) | 1 463 | Vorderhaus ganze Breite; Seitenflügel an einer Seitengrenze auf tiefen Grundstücken (SB7, Lübeck/Dresden) | 12–14 m | 4–5 | flaches Satteldach |
| Altbau der Hafenvorstadt (32) | 268 | ganze Breite | 11–13 m | 3–5 | Satteldach |
| Siedlung der 30er (33) | 110 | kleines Haus mit Vorgarten 5 m (SB9) | 9–10 m | 1–2 | steiles Satteldach |
| Wohnhof der 50er (34) | 26 Blöcke | Riegel am Blockrand um den grünen Hof, Lücken an den Ecken (SB8b) | 10–12 m | 4–5 (EG 3,3, OG 2,9) | Satteldach |
| Platte (35) | 8 Blöcke | Riegel in U-/L-Form um offene Höfe (SB8, P1) | 12 m | 5–6 (2,8) | flach |
| Gewerbe (36), Hafen (37), Speicher (38) | 25 / 19 / 30 | Halle bzw. Speicher wie Tabelle 15.11. (ohne Flurstück-Vorbild, SB5) | – | 1–2 / 1 / 5–7 | flach / Satteldach |
| Höfe (Art „hof“, 62) | – | **kein Haus**, Boden bleibt Hof | – | – | – |
| Sonderflächen (39) | 8 | **leer** – kommen mit Lieferung C | – | – | – |

- **Durchfahrten (38 aus deinen Hand-Blöcken, `durchfahrten` in stand-l2.json):** Liegt der Punkt am Haus, bleibt im Erdgeschoss eine Lücke 3 m breit, 3,6 m hoch, darüber geht das Haus weiter (der Motor sperrt nur Körper, die unter Kopfhöhe beginnen – nachgesehen in `welt_motor.html`, Kollision mit Höhe). Liegt er am Hof (Hoftor), steht dort kein Haus.
- **Lücken:** 2–6 % in Altstadt, Gründerzeit, Hafenvorstadt (A23, SB7) – zufällig, aber fest (gleiche Karte = gleiche Lücken).
- **Für später gleich mit in den Daten (Frage 18:03):** Jedes Haus trägt Viertel, Bausatz (`architektur.md` Abschnitt 3: Giebelhaus, Gründerzeit, Nachkriegsbau, Platte, Speicher/Hafen, Halle), Bauzeit, Geschosse, Dach, Eck/Reihe und eine feste Nummer. Damit bekommt später jedes Viertel seine eigene Haut, und ein Haus kann zum Einzelstück werden, ohne die Karte neu zu bauen. Die Sonderflächen bleiben frei für eigene Architektur (Lieferung C). Im Rohbau sieht man davon nur die Farbe je Nutzung.
- **Tür:** an der Front, Fußboden höchstens 0,15 m über dem Gehweg, sonst Stufe (F39).

## Was nicht dazugehört
Bilder auf den Häusern, Läden, Innenräume, Sonderbauten, Seitenflügel-Feinheiten wie Querhaus, Gänge (SB13), Bäume, Autos. **Fahren** kommt danach mit eigenem Bauzettel.

## Ablauf (Regel 18)
1. **Prüfung zuerst** (`tools/karte3/pruef_haeuser.py`, mit Gegenprobe): H1 Haus ganz im eigenen Grundstück; H2 keine Überlappung; H3 Tür am Gehweg erreichbar; H4 Tür über 0,15 m ohne Stufe = 0; H5 Geschosse/Höhe je Nutzung im Bereich; H6 Front bebaut ≥ 75 % in 30/31/32, Lücken 2–6 %; H7 Wand an der Front liegt auf der Grundstückslinie (± 0,1 m); H8 Durchfahrt frei (3 m × 3,6 m); H9 Hof-Grundstücke ohne Haus. Ausgangswert: keine Häuser.
2. **Probe an 6 Stellen** in eigener Datei, je mit Vorbild daneben: Altstadt mit deinen Höfen (Block 224), Altstadt-Ecke (traufständig), Gründerzeit mit Seitenflügel, Hand-Block mit Durchfahrt (249), Wohnhof der 50er, Platte. Bilder von oben und aus Sicht der Figur.
3. **Zweiter Prüfer** („Was davon gibt es in echt nicht?“), dann **dein Okay**, dann die ganze Stadt, Sturzkarte, Ladetest, Sprungpunkte „Test: Häuser – …“.

## Grenzen und Risiken
- **Rund 3 200 Häuser** (Karte 2: 1 296). Dateigröße und Bildrate **nicht geprüft**; ich messe Dreiecke und MB, flüssig laufen prüfst du.
- **Dächer:** Der Motor kann Sattel- und Pultdach nur auf Vierecken (nachgesehen, `welt_motor.html` „if(h.f&&P.length===4)“). 85 % der Grundstücke sind Vierecke (gemessen, unten); die übrigen bekommen ein flaches Dach oder werden in Vierecke zerlegt – zeigt die Probe.
- **Keile und schiefe Grundstücke:** Haus folgt der Linie; wie es wirkt, zeigt erst die Probe.
- Platte und Wohnhof: Lage der Riegel im Block ist neu (Generator), nicht aus Linien – höchstes Risiko, deshalb in der Probe.

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `bauzettel-karte3-schritt4-5.md`, Lieferung B (15.11., 12:41) | Tabelle Haus/Tiefe/Geschosse/Dach je Nutzung, Prüfer H1–H7 | ganz gelesen 17.11., zwischen 18:00 und 18:02 |
| `stadtbau-regeln.md` SB5–SB9, SB12, SB16 (Fassung 14) | Eckhaus traufständig, Seitenflügel ≤ halbe Breite und ≥ 5 m vor der Rückgrenze, Höfe mit Zugang, Wände auf den Linien, Wohnhof, Siedlung | ganz gelesen 17.11., zwischen 18:00 und 18:02 |
| `architektur.md` Abschnitte 1, 2, 7 | Geschosshöhen (Altbau 4,2/3,6, Nachkrieg 3,3/2,9, Platte 2,8), Durchfahrt 3 × 3,6 m, Sockel | ganz gelesen 17.11., zwischen 18:00 und 18:02 |
| `kartenregeln.md` A23, H3, P1–P4 | Lücken 2–6 %, 75 % Front, Hang unter dem Haus ≤ 3 m, Platte-Riegel | ganz gelesen 17.11., zwischen 18:00 und 18:02 |
| `viertel.md` Abschnitte 1–4 | Geschosse je Viertel, Zustand; Ostkreuz als Wohnhof | ganz gelesen 17.11., zwischen 18:00 und 18:02 |
| `welt_motor.html` (Häuser, Kollision) | Vielecke mit Kollision; Satteldach nur auf Vierecken; Kollision mit Höhe | nachgesehen 17.11., vor 18:02 |

## Annahmen
Alle am Stand von `art/karte3/geo/stand-l2.json` (Auftrag 1750) gemessen, 17.11. vor 18:02:
- **A1 – Mengen:** 3 288 Grundstücke; ohne Höfe und Sonderflächen rund 3 200 Häuser (Altstadt 1 331, Gründerzeit 1 463, Hafenvorstadt 268, Siedlung 110, Gewerbe 25, Hafen 19, Speicher 30, Wohnhof 26 und Platte 8 Blöcke). Gemessen.
- **A2 – Jedes Hausgrundstück hat Front:** 0 ohne Front (Grenze am Straßenraum unter 2 m) in allen Nutzungen. Gemessen.
- **A3 – Gelände flach genug:** Höhenunterschied unter einem Grundstück über 0,6 m bei 44 Grundstücken (27 Altstadt-Südhang, 14 Gründerzeit, 3 Hafen), über 3 m bei 1 (Hafen). Sockel und Hanggeschoss nach H3 reichen. Gemessen (Feldhöhe an den Ecken).
- **A4 – Tiefe reicht:** Median der Tiefe (Fläche durch Front) Altstadt 15,3 m, Gründerzeit 22,8, Hafenvorstadt 19,9, Siedlung 25,4. **Altstadt knapp:** Bei 12–14 m Haus bleiben im Median 1–3 m Hof; 292 Altstadt-Grundstücke sind flacher als 12 m (grob gemessen, Eckgrundstücke nur geschätzt). → Frage 2.
- **A5 – Vierecke:** 85 % der Hausgrundstücke sind nach Vereinfachung auf 0,5 m Vierecke (Altstadt 1 265 von 1 317, Gründerzeit 1 154 von 1 422). Gemessen.
- **A6 – Durchfahrt im Motor möglich:** ein Körper, dessen Unterkante über Kopfhöhe liegt, sperrt nicht (Kollision mit Höhe). Nachgesehen im Code, **nicht im Spiel getestet** – die Probe prüft es (H8).

## Probe (Auftrag 2026-11-17-1858, 18:59–19:10)
- **Prüfung zuerst:** `tools/karte3/pruef_haeuser.py` (H1–H11, H6 nur gemeldet), Gegenprobe: alle zehn Prüfungen schlagen an.
- **Regel:** `tools/karte3/haeuser.py` → `art/karte3/probe-haeuser/haeuser.json`; Probedatei `dist/der-block-karte3-probe-haeuser.html` über `tools/karte3/haeuser_probe.py` (Kopie der Karte im Arbeitsordner). `welt3.py` reicht jetzt Dachfarbe und Satteldach eines Körpers durch; die Hauptspieldatei baut Byte-gleich wie vorher (verglichen).
- **Sechs Stellen** (16 Blöcke, 167 Häuser, 179 Körper): Altstadt mit Höfen (Block 224), Markt mit Platzhalter am Rathaus, Gründerzeit (Block 152), Block 249 mit Durchfahrt, Wohnhof (Blöcke 217 und 28), Platte Ost an der Endstelle. Bilder: `art/karte3/probe-haeuser/plan.png`, `probe-bilder.png`.
- **Gemessen:** H1–H5, H7–H11 je 0. H6: Front bebaut 87 %; leer 15 von 163 Grundstücken (9,2 %) – davon 10 „zu flach“ (Altstadt-Grundstück so flach, dass mit 3 m Hof weniger als 5 m Haus bliebe) und 5 Baulücken. Satteldach auf 94 Körpern, Flachdach auf den übrigen (Ecken, Nicht-Vierecke, Platte).
- **Sprungpunkte in der Probedatei:** „Test: Häuser – altstadt / markt / gruender / hand249 / wohnhof / platte“. Ladetest ok (`art/karte3/probe-haeuser/ladetest.txt`).
- **Bekannte Schwächen (selbst gesehen):** Wohnhof – Riegel nur an den langen Straßenseiten, kein Eckbau mit Läden; Platte – ein Ring von Riegeln um einen sehr großen Hof (Block rund 200 m) statt mehrerer Höfe, nur 3 der 5 Hochhäuser fanden Platz; Gründerzeit – Seitenflügel kurz und nicht immer am Vorderhaus; durchgehende Grundstücke tragen das Haus nur an der längeren Front; Gewerbe, Hafen, Speicher, Siedlung nicht in der Probe; Durchfahrt nicht im Spiel durchlaufen (nur Prüfung H8 und Bild).

## Zweiter Prüfer (Probe 1): nicht baureif (19:18)
Urteil: nicht baureif (Bericht 17.11., nach 19:10; 41 Befunde). Tragend: Altstadt-Ecken – 10 von 35 Eckgrundstücken ohne Haus (Tiefe − 3 m unter 5 m), 17 Häuser unter 8 m tief, alle Eckhäuser mit Flachdach statt traufständig (1.1–1.3, 2.1, 2.2); Riesengiebel auf breiten Fronten bis 29 m (1.4, 2.10); ein Eckhaus mit 57 m Front (1.6); Lücken 9,2 % statt 2–6 % (2.3); Wohnhof Block 28 nur zwei parallele Riegel = Zeilenbau (1.10), kein Eckbau mit Läden (2.6), Riegel 0 m von der Straße ohne Beleg (1.11); Platte: 9 Riegel um einen Hof von 200 × 190 m statt 3–6 je Hof (2.4), nur 3 von 5 Hochhäusern, 45° verdreht, 133–182 m von der Endstelle (1.8, 2.5); Seitenflügel bei 3 von 10 nur 4,2–4,4 m vor der Rückgrenze (2.8); Hofzugang nicht geprüft (2.9); viele Maße ohne Quelle (3.1–3.7, 3.9); die Prüfung misst keinen dieser Punkte (4.1–4.10: Haustiefe, Resthof, Firstrichtung, Flügelmaße, Riegel je Hof; H6 nur gemeldet; H5 zu weit; Gegenprobe dünn). Befund 3.8 (Fachwerk 45 %) ist kein Fehler: Antwort 18:59 „fast die hälfte“.

**Folge (Regel 18, F51, F55):** Die Probe geht nicht in die Stadt und wird nicht weiter geflickt. Vor Probe 2: (a) Entscheidungen des Projektinhabers zu Altstadt-Ecken, Wohnhof-Form und Platte; (b) Prüfung erweitern (Haustiefe, Resthof, Firstrichtung, Flügel gegen die echte Rückgrenze, Riegel je Hof, Ecklücken, H6 als Fehler, engere H5, Gegenproben an Riegel, Hochhaus und Flügel); (c) Maße ohne Quelle an den Vorbildbildern messen oder als Annahme zum Okay vorlegen.

## Rückmeldung des Projektinhabers zur Probe 1 und Plan für Probe 2 (17.11., 19:33–19:35, Auftrag 2026-11-17-1933)
Entschieden (Wortlaut in `entscheidungen.md`): Bahnhofsviertel **Blockrand wie Gründerzeit** statt Riegel (Generator teilt die 26 Blöcke); **automatische Durchfahrt** für jeden Block ohne Zugang; flache Altstadt-Eckgrundstücke **ganz bebaut**; Platte **nach den Vorbildbildern**.
**Probe 2 (noch nicht gebaut):**
1. Prüfung erweitern, vor der Regel: H12 jeder Block hat einen Zugang ins Innere (Hof an der Straße, Hoftor, Durchfahrt oder Lücke); H13 Haustiefe und Resthof (Altstadt 3 m, außer ganz bebauten Ecken); H14 Eckhaus mit Dach, First längs; kein Giebel über 11 m Front; H15 Seitenflügel 5 m vor der echten Rückgrenze; H6 als Fehler (Lücken 2–6 %); H5 enger; Gegenproben auch an Flügel, Hochhaus, Platte.
2. Bahnhofsviertel: Teilung der 26 Blöcke mit `geo_teilung2.py` wie Gründerzeit – zuerst in einem Arbeitsstand an 2 Blöcken, Messung mit `pruef_geo.py`.
3. Platte: zuerst die Vorbildbilder ansehen und messen (Riegel je Hof, Abstände, Stellung der Hochhäuser), dann die Regel.
4. Altstadt: Eckhaus ganz bebaut und mit Dach; breite Fronten traufständig; Lücken auf 2–6 % (die „zu flach“-Fälle entfallen).
5. Probe an denselben sechs Stellen, zweiter Prüfer, Bilder, Okay – erst dann die Stadt.
6. (Bild 3, 19:35) Kein Resthof unter 5 m Tiefe: Eck- und Kopfgrundstücke ganz bebaut, Reihenhäuser bis zur Rückgrenze, wenn sonst nur ein Streifen bliebe – **Vorschlag, Okay offen**; neue Prüfung H16 „kein freier Streifen unter 5 m hinter einem Haus“.

## Probe 2 (Auftrag 2026-11-17-1941, 19:41–19:55)
- **Prüfung zuerst erweitert:** H12 Zugang, H13 Haustiefe, H14 Dach, H15 Seitenflügel, H16 kein Resthof unter 5 m, H6 als Fehler ab 100 Grundstücken. Ausgangswert an Probe 1 (ohne Riegel): H12 3, H13 17, H14 6, H15 4, H16 54, leer 10,3 %. Gegenprobe: alle 15 schlagen an.
- **Regel:** kein Resthof unter 5 m (sonst ganz bebaut); Giebel nur bis 11,5 m Front, sonst und an Ecken First längs; Seitenflügel gegen die echte Rückgrenze; automatische Durchfahrt; Bahnhofsviertel in der Probe wie Gründerzeit geteilt (`ersatz_grund`, Stand unverändert); Platte in Höfen von rund 100 m, Hochhausgruppe gerade.
- **Gemessen** (`art/karte3/probe-haeuser-2/`): 192 Häuser, 214 Körper; H1–H5, H7–H16 je 0; Front bebaut 97,8 %, leer 2,7 %; 69 Häuser ganz bebaut; 5 automatische Durchfahrten; Satteldach auf 133 Körpern. Ladetest ok. Probedatei `dist/der-block-karte3-probe-haeuser.html` (ersetzt Probe 1).

## Zweiter Prüfer (Probe 2): baureif mit Befunden (19:55)
Urteil: baureif mit Befunden (Bericht 17.11., vor 19:55; nachgemessen). Behoben: Altstadt-Ecken leer (0 von 35), Lücken 2,7 %, Zugang in allen 13 Blockrand-Blöcken (5 automatische Durchfahrten), Seitenflügel 5,0 m vor der Rückgrenze, Hochhäuser gerade, Riesengiebel bis auf 4 Reste (bis 17,3 m). Offen: (1) Platte entspricht dem Vorbildbild nicht – 7 Riegel als lose L-Paare statt fast geschlossener Vierecke, Ecklücken 4,2 m, zwei Riegel 16 m Rücken an Rücken, freier Kreis Ø 91 m; (2) Hochhausgruppe 12–15 m dicht und 128–164 m von der Endstelle; (3) „ganz bebaut“: Blöcke 20 und 226 zu 100 % bebaut ohne Hof, 18 Reihenhäuser 16,6–19,7 m tief ohne Hof, 10 Eckhäuser nur 4,7–7,9 m tief; (4) Eckhäuser sehr groß (bis 672 m², 74,9 m Front), 25 von 50 mit Flachdach, im Bahnhofsviertel 7 von 8; Durchfahrt mittig in schmalen Häusern (Reststreifen 2,8 m); (5) Prüfung misst Platte, Hausgröße, nicht viereckige Ecken und Hand-Durchfahrten nicht; H10 und H6 ohne Gegenprobe; H13 nimmt ganz bebaute Grundstücke aus; H16 lässt Streifen an breiteren Höfen durch; H6 mischt die Viertel (Gründerzeit 3 von 28 leer). Hinweis: In Block 249 sind die Hand-Punkte Hoftore, keine Durchfahrt durch ein Haus.

**Vorschlag für die nächste Runde (zum Okay):** (a) Platte als eigene Runde – je Hof ein fast geschlossenes Viereck aus vier Riegeln wie im Vorbildbild, Hochhäuser versetzt mit mehr Abstand direkt an der Endstelle; (b) Obergrenzen für „ganz bebaut“ – Entscheidung des Projektinhabers; (c) große Eckhäuser in Vierecke zerlegen, damit sie Dächer bekommen; (d) Durchfahrt an die Seite des Hauses; (e) Prüfung: Platte, Hausgröße, Ecken, Hand-Durchfahrten, Gegenproben H6/H10.

## Antworten 20:06 und Plan für Runde 3 (Auftrag 2026-11-17-2006; noch nicht gebaut)
Entschieden: (a) Platte eigene Runde – fast geschlossene Vierecke aus vier Riegeln je Hof, Hochhäuser an der Endstelle; (b) jeder Block behält mindestens einen Hof, kein Haus tiefer als 16 m; (c) große Eckhäuser in zwei Flügel mit je eigenem Dach.
Runde 3: zuerst Prüfung (Platte: Riegel je Hof, Abstände, Hochhäuser zur Endstelle; Haustiefe höchstens 16 m; Hof je Block; Ecken auch als Nicht-Vierecke; Hand-Durchfahrten; Gegenproben H6/H10), dann Regel, Probe an denselben Stellen, zweiter Prüfer, Okay. Dazu als Vorschlag (Okay offen): Häuser im Rohbau einzeln erkennbar machen (Traufhöhe, Farbe, Brandwand-Linie); Durchfahrt an die Seite des Hauses.

## Probe 3 – Runde 3 (Auftrag 2026-11-17-2044, 20:44–21:10; Okay „Passt alles so, weiter gehts“)
**Gebaut (nur Probe, an denselben sechs Stellen):** `tools/karte3/haeuser.py` (Probe 3), Prüfung `tools/karte3/pruef_haeuser.py` H17–H24 (H17–H23 vor der Regel geschrieben; H24 kam während des Baus dazu, als auffiel, dass die Einfahrt je Block nicht gemessen wird), Planbild `tools/karte3/plan_haeuser.py`.
- **Haus höchstens 16 m tief:** ganz bebaut nur bis 16 m Grundstückstiefe, sonst Haus = min(13, Tiefe − 5,5 m). Die Tiefe wird jetzt auch im Inneren gemessen (an Ecken liegt der tiefste Punkt innen; vorher nur an den Eckpunkten – deshalb waren Eckhäuser bis 19,8 m tief).
- **Hof je Block:** Blöcke ohne Hof (20 und 226, je rund 30 m breit) bekommen kürzere Häuser (Tiefe − 5,5 m, mindestens 8 m).
- **Eckhäuser in zwei Flügeln:** ab 200 m² und zwei Fronten ab je 12 m; Teilung auf der Winkelhalbierenden, je Flügel ein Körper mit Dach längs der eigenen Front. Kleinere Eckhäuser bleiben ein Körper.
- **Einfahrt:** für Autos 3,5 × 3,6 m an der Hausseite; Altstadt Durchgang 1,5 m, von Hand 2,5 m. Außerhalb der Altstadt bekommt jeder Block eine Einfahrt, wenn kein 3,4 m breites Auto in den größten Hof kommt.
- **Felder je Haus:** wohnungen, bewohner, arbeitsplaetze, stellplaetze; je Block `block_info` (Auto in den Hof, Hoffläche, Hof-Stellplätze).
- **Platte:** Höfe aus vier Riegeln (12 m tief, Ecklücken 8 m, 24 m zwischen den Höfen); Hochhausgruppe im Streifen zur Endstelle (drei vorn, zwei dahinter, 22–25 m Abstand, das mit 18 Geschossen der Endstelle am nächsten); Flächen nur als Daten und im Planbild: 5 Parkplätze (152 Plätze), 2 Spielplätze, 1 Kiosk.

**Gemessen (Probe 2 → Probe 3, dieselbe Prüfung):** H16 Streifen 1 → 0 · H17 Platte 11 → 0 · H18 tiefer als 16 m 21 → 0 · H19 Block ohne Hof 2 → 0 · H20 Eckhaus-Flügel 19 → 0 · H21 Einfahrt 11 → 0 · H22 Felder 191 → 0 · H23 0 → 0 · H24 Einfahrt je Block 1 → 0; H1–H15 weiter 0. Gegenprobe: 25 von 25 schlagen an (neu: H6, H10, H17–H24). Sturzkarte der Probedatei: alle Arten 0. Ladetest der sechs Sprungpunkte: ok.
**Summen der Probe:** Altstadt 716 Wohnungen / 1 389 Bewohner / 177 Arbeitsplätze · Bahnhofsviertel 308 / 585 / 90 · Nordvorstadt 435 / 824 / 82 · Platte Ost 816 / 1 551 / 0. Hof-Stellplätze: Block 249 63, Block 152 94, Block 217 89, Block 28 37; Altstadt 0.
**Bilder:** `art/karte3/probe-haeuser-3/plan.png` (mit Vorbild der Platte daneben), `art/karte3/probe-haeuser-3/probe-bilder.png`; Probedatei `dist/der-block-karte3-probe-haeuser.html`, Sprungpunkte „Test: Häuser – altstadt / markt / gruender / hand249 / wohnhof / platte“.

### Quellen (Runde 3)
- Entscheidungen 17.11., 20:06, 20:17, 20:32 (`entscheidungen.md`); `verbindungen-karte3-haeuser.md` Fassung 2 (Einfahrt: Richtlinie über Flächen für die Feuerwehr; alte Hofdurchfahrt: Berliner Mieterverein; Stellplatz je Wohnung: DDR-Richtlinie 1982).
- `stadtbau-regeln.md` Fassung 15: SB7, SB8, SB12; `kartenregeln.md` P1, P3, P4, P6 (über SB8); `architektur.md` Abschnitt 1 (Geschosshöhen, Durchfahrt 3,6 m hoch).
- Vorbild Platte: `art/vorbilder/archiv-1111/23-platte-luftbild-grosssiedlung.jpg` (Schrägluftbild, ohne Maßstab); Wunschbild `art/stil/wunsch/schraege-draufsicht-1117.png`.

### Annahmen (Runde 3; eigene Wahl, wo keine Quelle)
- **Platte-Maße** (Hof 105 m, Riegel 12 m tief, Ecklücke 8 m, 24 m zwischen Höfen, Hochhäuser 18 und 24 m Kante, 22–25 m Abstand, 70-m-Streifen zur Endstelle): ohne Maßstab im Vorbild, eigene Wahl. Geprüft an den Daten: Block 247 ist 207 × 242 m, die Endstelle liegt 94 m vor seiner Westkante; es passen zwei Höfe und die Gruppe.
- **Wohnung 65 m², Wohnfläche 0,8 × Geschossfläche, 1,9 Bewohner je Wohnung** (aus `bevoelkerung.md`: 46 % Einpersonenhaushalte), **Laden im Eckhaus-Erdgeschoss, 1 Arbeitsplatz je 40 m²**, **Hof-Stellplätze = halbe Hoffläche ÷ 25 m²**: eigene Wahl, nicht aus einer Quelle.
- **Eckhaus „groß“ ab 200 m² und zwei Fronten ab 12 m; Flügel höchstens 450 m²:** eigene Wahl.
- **Geprüft:** Grundstück 2816 (von Hand, Block 249) ist ein Eckhaus mit 66,6 m Front in einem Körper (508 m²) – wird nur gemeldet, nicht geteilt („Häuser einzeln erkennbar: noch nicht“).

### Grenzen
- Parkplätze, Spielplatz und Kiosk sind nur Daten und Planbild, im Spiel noch nicht zu sehen; Garagenhof, Kaufhalle, Tankstelle, Spielhalle fehlen (kommen mit Läden und Betrieben).
- Gewerbe, Hafen, Speicher, Siedlung weiter nicht in der Probe. Die Einfahrt wurde im Spiel nicht durchfahren (kein Auto), nur geprüft (H8, H21, H24) und von oben angesehen.
- Platte West bekommt nach dieser Regel Höfe ohne Hochhäuser; nicht in der Probe.

## Zweiter Prüfer (Probe 3): nicht baureif, knapp (17.11., 21:17)
Urteil: nicht baureif, knapp (Bericht 17.11., 21:17; nachgemessen, nichts geändert). Eingehalten: Haustiefe höchstens 16,3 m, Hof in allen 13 Blockrand-Blöcken, Ecklücken 8,0 m, 24–26 m zwischen den Höfen, das Haus mit 18 Geschossen am nächsten zur Endstelle. Offen: (1) 13 von 38 Flügeln flach, weil schiefe Flügel kein Viereck sind; 12 von 50 Eckhäusern ohne Satteldach – H20 überspringt Nicht-Vierecke; (2) Hochhäuser 104–159 m von der Endstelle, der Block beginnt erst 94 m entfernt – die Hausregel kann das nicht lösen; (3) Parkplätze der Platte ohne Zufahrt und zu wenige (152 Plätze für 816 Wohnungen, Richtwert 1 je Wohnung), drei Riegel ohne Parkplatz; (4) Durchgang Altstadt 1,5 m breit, aber 3,6 m hoch (Quelle: 2 m); Reststück 11 m² neben dem Durchgang in G342; (5) sechs Altstadt-Eckhäuser nur 6,6–7,6 m tief, neun Reihenhäuser 8–10 m (SB7: 12–16 m); (6) G2816 66,6 m Front in einem Körper, G1730 437 m²; (7) Hand-Durchfahrt in Block 225 mit 2,5 m gebaut, im Stand steht b = 3,0, Kasten mittig; (8) nur eine Einfahrt für Autos in der Probe; Hafenvorstadt, Siedlung, Platte West, Art „durch“ nicht in der Probe; (9) jedes Eckhaus als Laden (349 Arbeitsplätze) und Hof-Stellplätze nach eigener Formel ohne Quelle; Platte-Maße ohne Quelle; ein Eingang je Riegel; (10) Lücken der Prüfung: H21 übernimmt seite/auto/nutzung aus der Datei, H17 misst die Flächen nicht und lässt 159 m durch, H19 zählt jede freie Fläche als Hof, autozugang sagt ja bei Hof unter 3,4 m, H13 nimmt ganz bebaute flache Grundstücke aus, H22 ohne Plausibilität; (11) Docs veraltet: SB7 nennt 3 × 3,6 m, Kopf von haeuser.py nennt riegel_grund. Fragen an den Projektinhaber: Endstelle, Eckdächer, Parkplatz der Platte, Läden in Eckhäusern, Breite der Hand-Durchfahrten.
**Nicht behoben, sondern vorgelegt** (die meisten Punkte brauchen eine Entscheidung). Fragen: (1) Hochhäuser: reichen rund 100 m als „an der Endstelle“, oder soll die Gruppe auf die Fläche direkt an der Endstelle (dann Lageplan ändern)? (2) schiefe Eckflügel: Flachdach lassen, oder Flügel zu Vierecken schneiden (Rest wird flacher Zwickel)? (3) Platte: Parkplatz an die Straße wie im Wunschbild, Ziel 1 Platz je Wohnung (Richtwert) oder weniger? (4) Läden: jedes Eckhaus mit Laden, oder erst mit dem Bauzettel Läden? (5) Durchfahrten von Hand: Breite aus dem Editor (3,0 m) oder die Regel (3,5 m, Altstadt 2,5 m)?

## Probe 4 (Auftrag 2026-11-17-2127, 21:27–21:42; Antworten „1. Reicht, sonst realistisch 2. Flügel zu Vierecken schneiden 3. Passt so 4. Mit Läden Bauzettel entscheiden 5. 3,5 m, Altstadt 2,5“)
**Prüfung zuerst geschärft** (Lücken des Prüfers): H19 Hof nur innen (4 m von der Straße zählen nicht), H20 jeder Dachkörper eines Eckhauses ein Viereck mit Satteldach, H21 misst Breite, Höhe, Lage und Erdgeschoss-Reste selbst, H17 Parkplätze an der Straße und Zahl, H24 Hof schmaler als ein Auto. Ausgangswert Probe 3 mit der neuen Prüfung: H17 11, H20 22, H21 8.
**Gebaut (nur Probe):** Eckhäuser und Flügel werden auf das größte Rechteck längs der Front geschnitten (Dach), der Rest ist ein flacher Zwickel; Flügel auch am Blockkopf mit drei Fronten; Durchgang 1,5 × 2,4 m, bündig am Hausende; Parkplätze der Platte am Blockrand an der Straße (358 Plätze in 30 Flächen, eine oder zwei Reihen); keine Laden-Arbeitsplätze, nur `laden_moeglich`.
**Gemessen:** H17 11 → 0 · H20 22 → 2 (G2564) · H21 8 → 1 (G342) · alle anderen 0; Gegenprobe 25 von 25; Sturzkarte 0; Ladetest ok. Eckhäuser mit Satteldach 50 von 50, 28 Zwickel. „Passt so“ (Frage 3) gelesen als: Parkplatz an die Straße; als Zahl habe ich 0,2 je Bewohner angesetzt – **eigene Lesart, nicht entschieden**.
**Bilder:** `art/karte3/probe-haeuser-4/plan.png`, `art/karte3/probe-haeuser-4/probe-bilder.png`; Probedatei `dist/der-block-karte3-probe-haeuser.html`.

## Zweiter Prüfer (Probe 4): nicht baureif, knapp (17.11., 21:42)
Urteil: nicht baureif, knapp (Bericht 17.11., 21:42; nachgemessen, nichts geändert). Behoben gegenüber Probe 3: alle 50 Eckhäuser haben ein Satteldach; Durchgang 2,4 m hoch; keine Laden-Arbeitsplätze mehr; 358 Parkplätze statt 152, jeder Riegel höchstens 18 m entfernt; H21, H19, H24, H17 messen mehr. Offen: (1) das Dach-Viereck liegt bei 13 von 18 Eckhäusern mit Zwickel nicht an der Front (G2564: 0 von 57 m), davor ein flacher Streifen von 0,2–2 m – viereck() sucht im 1-m-Raster statt an der Frontlinie; (2) Zwickel als Streifen unter 2 m mit 9–19 Ecken; G2816 20 m Dach und 56 m flach; zu kleine Vierecke (G318 6 × 6 m), First quer bei G343, G344; G2564, G2566, G2824 mit Front ab 12 m ohne First längs; (3) Parkplätze als Ring an 88 % des Blockumfangs statt Taschen, ohne Zufahrt in den Daten, Ecken nicht frei (Kopftext sagt 15 m), 2,27 m je Platz, eine Fläche 0,8 m² im Straßenraum; Zahl 231 je 1 000 Bewohner ohne klare Vorgabe (200 aus Karte 2, 350 Berlin 1995, 1 je Wohnung Richtwert); (4) Einfahrt 3,6 m hoch bei 3,3 m Erdgeschoss im Bahnhofsviertel; Erdgeschoss neben dem Durchgang nur 2,4 m hoch; Hand-Durchfahrt 2,5 × 3,6 m (Quelle 2,30 × 2,80 m); G342 2,0 m offen neben dem Durchgang; (5) unverändert: neun Altstadt-Eckhäuser 6,0–7,6 m tief, neun Reihenhäuser 8–10,3 m, elf Eckhäuser 437–671 m², nur eine Einfahrt für Autos in der Probe, Hof-Stellplätze ohne Quelle, ein Eingang je Riegel, Kiosk-Lage ohne Quelle; (6) Prüfung: H20 misst nicht, ob das Dach an der Front liegt, erlaubt 50 % Zwickel (Regel 40 %), Flügel Pflicht ab 16 m (gebaut ab 12 m); H17 ohne Zufahrt, Ecken, Tiefe, lässt Hochhäuser bis 164 m durch; Gegenproben decken die neuen Teile nicht; Flächen ohne H1/H2; H8/H21 ohne Vergleich mit der Erdgeschoss-Höhe; (7) Docs veraltet (SB7 3 × 3,6 m, Kopf von haeuser.py). Fragen: Eckdach an der Frontlinie und lange Fronten teilen; Parkplatz als Taschen und welche Zahl; Höhe der Einfahrt.
**Einschätzung:** Der Zuschnitt der Eckdächer (Rechteck im Raster suchen) ist der falsche Ansatz – das Viereck muss von der Frontlinie aus gebaut werden. Das ist die zweite Runde mit Befunden an Eckdächern; statt weiter zu flicken, wird der Eckhaus-Teil in Runde 5 neu gebaut (Regel 6, Drei-Flicken-Grenze).

## Probe 5 (Auftrag 2026-11-17-2146, 21:46–22:00; „Ich verlasse mich auf deine Recherche. Mach einfach weiter.“)
**Eigene Entscheidungen nach den Quellen** (zum Bestätigen oder Ändern): (1) Eckhaus: je gerades Frontstück ein Dach-Viereck direkt an der Frontlinie, Rest flacher Zwickel; (2) Parkplatz der Platte als Taschen, 16 m breit (Fahrgasse und zwei Reihen), Zufahrt am Blockrand, mindestens 0,25 Plätze je Wohnung, der Rest parkt am Bordstein (Richtwert 1 je Wohnung ist ein Planwert von 1982; 1990 rund 300 Pkw je 1 000 Einwohner im Osten); (3) lichte Höhe der Einfahrt = Erdgeschoss-Höhe, höchstens 3,6 m (Feuerwehr-Richtlinie 3,50 m; Bahnhofsviertel 3,3 m), alte Einfahrt der Altstadt 2,5 × 2,8 m (Berliner Mindestmaß 2,30 × 2,80 m), Durchgang 1,5 × 2,4 m.
**Prüfung zuerst:** H20 neu (Dach liegt mit 80 % seiner Länge an der Front, mindestens 5 × 4,5 m, 70 % der Front unter Dach, Zwickel höchstens 40 %), H17 Taschen mit Zufahrt, H21 Höhe und geschosshohes Erdgeschoss. Ausgangswert Probe 4: H17 53, H20 34, H21 10.
**Gebaut (nur Probe):** `eckdach` in `tools/karte3/haeuser.py` neu (Streifen hinter der Frontlinie, Seiten folgen dem Haus; sonst größtes Rechteck an der Frontlinie); `_parken` neu; Höhen. **Gemessen:** H17 53 → 0 · H20 34 → 3 (G2564, G2571, G2824) · H21 10 → 0; alle anderen 0; Gegenproben schlagen alle an; Sturzkarte 0; Ladetest ok. 266 Parkplätze für 816 Wohnungen.
**Bilder:** `art/karte3/probe-haeuser-5/plan.png`, `art/karte3/probe-haeuser-5/probe-bilder.png`.

## Zweiter Prüfer (Probe 5): nicht baureif, knapp (17.11., 22:03)
Urteil: nicht baureif, knapp – allein wegen Befund 1 (Bericht 17.11., 22:03; nachgemessen, nichts geändert). Behoben gegenüber Probe 4: alle 68 Dach-Vierecke der 50 Eckhäuser liegen an der Frontlinie (H20 32 → 3); Parkplätze: 2 Flächen statt 30, 16 m breit, mit Zufahrt, 266 Plätze = 0,33 je Wohnung; Einfahrt 3,5 × 3,3 m im Bahnhofsviertel, alte Einfahrt 2,5 × 2,8 m, Erdgeschoss geschosshoch; Docs nachgezogen. Fehler der Regel: (1) 22 von 29 Zwickeln berühren die Straße (meist 4–7 m, G2816 17,6 m), acht davon mitten in der Front zwischen zwei Dächern – eckdach gibt jeden Rest als Zwickel aus; (2) Splitter vor dem Dach an geknickten Fronten (G381, G2558, G2564); (3) Teilung über 26 m greift nicht immer (G2564 41,9 m Dach); (4) Flickendächer mit springender Tiefe (G2816 16,0 / 5,5 / 7,1 / 6,5 m); (5) schiefe Vierecke bis 65°, Dach im Motor nicht geprüft; (6) Parkplätze sind zwei lange Streifen (198 und 140 m) mit je einer Zufahrt, Sackgassen, 3 m auseinander und nicht verbunden; drei Hochhäuser 44–50 m von der nächsten Tasche; (7) lichte Höhe der Durchfahrt steht nur als Zahl, das Loch ist in der Altstadt 4,2 m hoch; (8) offener Schlitz neben dem Durchgang bei G342 und G378. Grenze der Grundstücke: flache Altstadt-Eckhäuser 6,0–7,6 m; G343, G344 mit 3,4 und 6,9 m Front; G2564, G2571, G2824 zu groß oder zu schief; Hochhäuser 104–159 m von der Endstelle. Eigene Wahl ohne Quelle: Teilung bei 26 m, Zwickel-Grenze 40 %, Dach mindestens 5 × 4,5 m, Tasche 16 m und 0,25 je Wohnung, Hof-Stellplätze, Kiosk, Spielplatz, Durchgang 1,5 m. Lücken der Prüfung: H20 misst nicht, ob ein Zwickel die Straße berührt, zählt die Giebelseite als Front unter Dach, keine Obergrenze der Dachlänge, kein Vergleich der Dachtiefen; H17 ohne Höchstlänge, Sackgasse, Weg von der Haustür; H21/H8 ohne Vergleich mit dem gebauten Loch.

## Bauzettel: Eckdächer neu als Gehrungs-Streifen (zum Okay; Drei-Flicken-Grenze nach Probe 3, 4, 5)
**Warum:** Dreimal ist das Eckdach am selben Grund gescheitert: Der Motor kann ein Satteldach nur auf einem Viereck, und ein Eckhaus ist kein Viereck. Rechtecke lassen immer Reste an der Straße.
**Was:** Das Haus an der Ecke wird ein **Band entlang der ganzen Frontlinie**, überall gleich tief. An jedem Knick und an der Ecke wird auf **Gehrung** geschnitten (auf der Winkelhalbierenden). Jedes Frontstück ist dann ein Viereck (Trapez), die Stücke schließen lückenlos aneinander, die Firste treffen sich an der Ecke wie bei einem echten Eckhaus. Reste gibt es nur noch hinter dem Band, also zum Hof (flacher Anbau).
**Maße:** Bandtiefe = Haustiefe des Viertels (12–13 m, SB7), höchstens so tief, dass das Band ins Grundstück passt; Stücke unter 3 m Front gehen im Nachbarstück auf; Fronten über 26 m werden gleich geteilt (eigene Wahl).
**Was nicht:** keine Änderung an Grundstücken (flache Eckgrundstücke bleiben flach), kein neues Dach im Motor, Reihenhäuser unverändert.
**Dazu in derselben Runde (eigene Entscheidung, Prüfer 6–9):** Parkplatz der Platte in kurzen Taschen von 30–50 m mit je eigener Zufahrt, eine bei den vorderen Hochhäusern; Reste neben dem Durchgang werden zugemauert statt offen gelassen; die lichte Höhe bleibt vorerst eine Zahl in den Daten (der Sturz kommt mit der Fassade).
**Wie gemessen (Prüfung vor dem Bau):** H20 – kein flacher Körper berührt die Straße (über 0,5 m); Dachstücke eines Hauses gleich tief (± 0,5 m); kein Dachstück über 27 m; Giebelseiten zählen nicht als Front. H17 – Tasche höchstens 50 m, jede Haustür höchstens 60 m von einer Tasche. Gegenprobe je Punkt.
**Was unbemerkt falsch sein kann:** Schiefe Trapeze (unter 60°) könnten im Motor ein schiefes Dach geben – wird mit einem Bild aus der Probedatei an drei Ecken angesehen. **Woran fertig:** H1–H24 = 0 an den sechs Stellen, zweiter Prüfer ohne Fehler der Regel.
### Quellen
`stadtbau-regeln.md` Fassung 16, SB7 (Haus an der Front, Eckhäuser traufständig, Lübeck und Bad Karlshafen); Entscheidungen 20:06, 21:27; Berichte des zweiten Prüfers zu Probe 3, 4, 5 (oben). Für die Gehrung selbst gibt es kein eigenes Vorbildbild – **nicht belegt**, übliche Bauweise von Eckhäusern im Blockrand.
### Annahmen
- Der Motor baut ein Satteldach auf jedem Viereck, auch auf einem Trapez (in `welt_motor.html` gilt nur `P.length===4`; das Aussehen bei schiefen Winkeln ist nicht geprüft).
- Jede Front lässt sich als Linienzug aus geraden Stücken lesen (gemessen: in der Probe 50 Eckhäuser, Fronten mit 1–5 Stücken).
