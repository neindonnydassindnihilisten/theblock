# THE BLOCK – Bauzettel: Karte 3, Schritt 3 – Nebenstraßen und Blöcke (Entwurf 1, 14.11.2026, 18:02)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Nebenstraßen und Blöcke, gebaut und abgenommen 14.11. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

**Stand: gebaut, zwei Runden (Okay 18:06, Antworten 19:23); wartet auf den Blick im Spiel und eine Entscheidung zu fünf Großblöcken.** Gehört zu `bauzettel-karte3.md` (Weg in sechs Schritten).
**Auftrag:** „Passt“ (18:00) auf den Platz der Korbfreunde; damit ist Schritt 2 abgeschlossen, und der Bauzettel für Schritt 3 ist dran.

## Was gebaut wird
Zwischen den 17 Hauptstraßen entsteht das übrige Netz. Es teilt die Viertel in Blöcke, und jedes Viertel bekommt sein eigenes Muster (K5).

| Viertel | Muster | Abstand der Straßen | Vorbild |
|---|---|---|---|
| Altstadt | krumme Gassen sternförmig vom Markt zu den Toren, dazwischen Querstraßen; Markt als Platz (etwa 60 × 80 m) | 40–70 m | Rostock, Stralsund, Wismar (A6) |
| Wallanlagen | vier Torstraßen quer durch den Grünring (Nord, West, Ost, Hafen), sonst Fußwege | – | Stadttore, geschleifter Wall |
| Hafenvorstadt | Seitengassen quer zur Meile, eine schmale Parallelgasse (A9) | 50–70 × 100 m | Reeperbahn mit Seitenstraßen |
| Ostvorstadt, Nordvorstadt | Raster längs der Chausseen, Blockrand | etwa 60 × 125 m (A4) | Gründerzeit |
| Bahnhofsviertel | wenige Straßen, dazwischen Zeilen in Grün | 80 × 120 m | Wiederaufbau der 50er |
| Platte West, Platte Ost | je eine Ringstraße mit Stichen zu Parkplätzen, sonst Wege (P5, P6) | 150–250 m | Großsiedlungen der 70er |
| Hafen West, Gewerbe | Ladestraßen längs der Becken und Gleise | groß | Hafen, Güterbahnhof |
| Brache, Kleingärten, Volkspark, Feldrand | nur Wege, keine Autos | – | |
| Werk | nichts, das Werk kommt in Schritt 5 | – | |

- **Klassen** (`strassenbau.md`): Sammelstraße, Wohnstraße, Gasse (einspurig, Einbahn, paarweise nach S11), Weg.
- **Verfahren:** Teilen statt Raster, wie in Karte 2 bewährt (`strassenbau.md` 4b). Jede Fläche zwischen Hauptstraßen wird quer zu ihrer längeren Seite geteilt, bis die Zielgröße erreicht ist. Jede Teilung ist eine Straße von Rand zu Rand, deshalb gibt es keine Stummel (S1).
- **Kreuzungen:** Schräge Straßen schwenken auf dem letzten Stück rechtwinklig ein (S3). Spitze Restflächen an den Chausseen werden Platz oder Grün (A5).
- **Höhe:** Die Straßen folgen dem fertigen Gelände (höchstens 3 %), Kreuzungen liegen eben (S22). Die Welt liest nur.

## Was nicht dazugehört
- Grundstücke und Häuser (Schritt 4)
- Läden, Werk mit Mauer (Schritt 5)
- Verkehr, Ampeln, Spuren (Schritt 6)
- Bordstein mit echter Höhe; er bleibt wie bisher gemalt
- 0 fal-Bilder

## Woran man sieht, dass es fertig ist – Messung vor dem Bau
- **Neuer Netz-Prüfer `tools/karte3/pruef_netz.py`, geschrieben vor dem Generator:**
  - S1 kein Stummel
  - S3 Winkel am Knoten 75–105°
  - S4 höchstens vier Arme
  - S5 Versatz 0 oder mindestens 42 m
  - S6 Knotenabstand nach Klasse
  - S10 Parallelstraßen mindestens 36 m auseinander
  - S11 Einbahn paarweise: jede Kante in beide Richtungen erreichbar
  - S17 Netz zusammenhängend, jedes Viertel mit mindestens zwei Zufahrten
  - S22 Kreuzungen höchstens 4 % Gefälle
  - K5 Blockgrößen je Viertel im Zielbereich
  - keine Restfläche unter 0,1 ha
- **Dazu wie bisher:** `pruef.py` A–K, Sturzkarte, Ladetest mit Gehtest, zweiter Prüfer vor der Lieferung.
- **Spieldatei mit Sprungpunkten in „Neu zum Testen“:**
  - Markt
  - Gasse in der Altstadt
  - Nordtor durch den Wall
  - Seitengasse der Meile
  - Raster Ostvorstadt
  - Ringstraße Platte
  - Ladestraße Hafen

## Risiken
- **Altstadt:** Gassen, die durch Teilen entstehen, wirken leicht beliebig. Ich prüfe sie zuerst am Plan, bevor die Spieldatei kommt; es kann eine zweite Runde brauchen.
- **Verkehr:** Ob das Netz staut, zeigt erst Schritt 6.
- **Größe:** Mehr Straßen machen die Spieldatei größer (Bodenkarte, Markierung); um wie viel, ist nicht geprüft.

## Was der Projektinhaber entscheidet
1. **Blockgröße Gründerzeit** etwa 60 × 125 m wie in Karte 2?
2. **Altstadt:** Gassen einspurig mit Einbahn, Markt etwa 60 × 80 m?
3. **Wallanlagen:** vier Tore (Nord, West, Ost, Hafen)?
4. **Okay für Schritt 3?**

## Runde 3 – nach der Kritik 20:45 (14.11.2026, 21:43)
- **Markt als Fußgängerzone (Variante A):** Sieben Straßen, die am Markt endeten, sind an ihrer letzten Kreuzung davor geteilt: die vier Torstraßen und drei Gassen. Das Stück bis zum Markt ist Pflaster über die ganze Breite, der Markt ein sauberes Rechteck. Am Markt gibt es keine Sackgasse und keinen Wendekreis mehr; der Prüfer misst „Markt für Fußgänger“.
- **Glatte Ränder (3b):**
  - Felder unter Straßen zeigen die Fläche daneben. Damit ist der doppelte, stufige Wallweg weg.
  - Grün und Wasser werden weich gezeichnet (Gauß 0,7 Feld, Kante bei 0,5). Gemessen am Anteil der Grünränder, die genau auf Feldgrenzen liegen: vorher 100 %, jetzt 54 % (gerade, achsparallele Ränder bleiben zu Recht auf der Grenze).
  - Die Spiellogik zählt weiter in 3-m-Feldern.
- **Soll-Texte und Legende** an jedem Sprungpunkt; **Karte** mit Taste M (Klick springt dorthin); **Umschalt + X** 120 m/s.
- **Sonderflächen (Vorschlag):** sechs Großblöcke.
  - Altstadt: Kirche mit Kirchhof (2,0 ha), Schule (1,4 ha), Hospital/Stift (1,0 ha)
  - Ostvorstadt: ehemalige Kaserne (7,8 ha)
  - Nordvorstadt: Krankenhaus (4,8 ha), Schule mit Sportplatz (2,6 ha)
  - Belegung in Schritt 5. Prüfer K5b: alle ausgewiesen.
- **Zweiter Prüfer (Runde 3), behoben:**
  - Zwei Wendefallen vor der Fußgängerzone (Hafentor-, Osttorstraße: einzige Abzweigung war eine Einbahn in Gegenrichtung). Einbahn an diesen Kreuzungen aufgehoben; neue Prüfung S11b „Knoten, an denen man nur wenden kann“.
  - Kein Wasser unter der Teichgrabenbrücke: Die Wassermaske kommt jetzt aus dem Spiegel der Karte statt aus der Feldart.
  - Bordsteinstrich auf der Mittelachse der Fußgängerzonen.
  - Lücke zwischen Fußgängerzone und Markt: Der Markt ist jetzt das ganze Rechteck, die Zonen überlappen 2 m.
  - Wendestelle wird nur am geteilten Ende gelöscht.
- **Bekannt, bleibt (kann):**
  - Etwa 26 kleine Grüninseln (2–3 Felder) verschwinden im Bild, im Spiel bleiben sie Wiese.
  - Am Böschungsufer folgt die Wasserkante der geglätteten Feldkante, nicht der Schnittlinie des Geländes; das sieht ruhiger aus als die Schnittlinie.
- **Prüfer:** `pruef_netz.py` (mit S11b), `pruef.py` und Sturzkarte ohne Befund. Karte 2 lädt mit dem geänderten Motor ohne Fehler; dist-Dateien von Karte 2 bleiben auf dem eingefrorenen Stand.

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `strassenbau.md` S1–S22, 4b | Netzregeln, Teilen statt Raster, Zielmaße | Messlatten des Netz-Prüfers |
| `kartenregeln.md` A2, A4, A5, A6, A9, A12, A24, K5, P5, P6 | Muster je Viertel, Blockform, Platz an der Schräge | Tabelle oben |
| `art/karte3/lage.json` (abgenommen 16:14) | Viertel, Hauptstraßen, Tore der Wallanlagen | Grundlage |
| Recherche Schritt 1 (`bauzettel-karte3.md`) | Markt in der Mitte, Tore, Vorstädte an Landstraßen | Altstadt, Wallanlagen |
| `ursachen.md` 5 | Straßen von Karte 2 „passen“, das Teilen hat sich bewährt | Verfahren |
| Fehlerliste F27, F38, F39, F40 | messen vor bauen, ein Raster, Bauwerk zu jeder Kante, Werkzeuge lesen die richtige Karte | Ablauf |

## Annahmen
- **A1 – Flächen zwischen den Hauptstraßen** (gemessen 18:02 an `karte.json`, je Viertel): Altstadt eine Fläche (34,9 ha), Nordvorstadt drei große (28,4 / 28,4 / 22,4 ha) und kleine Reste, Ostvorstadt sechs (1,1–14,4 ha), Platte je eine (22,2 und 28,7 ha), Bahngelände fünf Splitter unter 1 ha. Die Splitter am Damm werden Grün, keine Blöcke.
- **A2 – Kreuzungen können eben liegen:** Das Gelände auf den Straßen ist höchstens 3,0 % steil (pruef.py D, gemessen). Kreuzungen mit höchstens 4 % sind ohne Erdbau möglich.
- **A3 – Die Welt liest beliebig viele Straßen:** nachgesehen in `welt3.py` (Bodenkarte und Markierung kommen aus der Liste `strassen`). **Nicht geprüft:** Dateigröße und Bildrate bei etwa 300 Straßen.
- **A4 – Teilen ergibt glaubhafte Altstadt-Gassen:** **nicht geprüft**; der Plan zeigt es vor der Spieldatei.

## Schritt 3 – Ergebnis (14.11.2026, Runde 2, 19:58)
Spieldatei `dist/der-block-karte3.html` (2,1 MB), elf neue Sprungpunkte in „Neu zum Testen“.

| Viertel | neue Straßen | Blöcke (Median, außerhalb Ziel) |
|---|---|---|
| Altstadt | 59 (Gassen, 55 Einbahn paarweise; Wallgasse) | 63 Blöcke, 0,35 ha, 22 % |
| Hafenvorstadt mit der Meile | 16, dazu Am Feld als Stadtrand (x 8) | 18 Blöcke, 0,60 ha, 22 % |
| Nordvorstadt | 79, dazu Gartenstraße am Stadtrand | 84 Blöcke, 0,64 ha, 23 % |
| Ostvorstadt | 35 | 38 Blöcke, 0,73 ha, 5 % |
| Bahnhofsviertel | 20 (Reste unter 0,3 ha werden Grünanlage) | 21 Blöcke, 0,81 ha, 19 % |
| Platte West / Ost | Ringstraße mit Anschlüssen, Wege | je 4 Blöcke, 3,2 / 4,5 ha |
| Hafen West | Ladestraßen an der Kaikante (West als U am Stadtrand), Kaiweg, Querstraßen | 10 Blöcke, 1,57 ha, 10 % |
| Gewerbe am Güterbahnhof | 7, mit Wendekreisen vor dem Gleis | 9 Blöcke, 0,92 ha, 11 % |
| Kleingärten, Brache, Wallanlagen | nur Wege; vier Torstraßen durch den Wall | – |

- **Entscheidungen 19:23:** Das Altstadt-Raster bleibt. Der Markt ist nur für Fußgänger, Torstraßen und Gassen enden davor mit Wendekreis. In der Altstadt dürfen Knoten 30 m auseinander liegen (S5, S6, S10).
- **Nach dem zweiten Prüfer (F41) neu im Prüfer und gebaut:**
  - S2: keine Seitenstraße am Ostring; die Blöcke liegen längs der Schnellstraße.
  - S6/S6b nach Klasse: Einmündung an Haupt- und Sammelstraße ≥ 48 m, Kreuzungen ≥ 72 bzw. 54 m.
  - S16: Kurven mit mindestens 18 m Radius (Bögen statt Knicke, Einschwenken auf 22 m).
  - Keine Fahrstraße durch Kleingärten, Wall, Park, Brache oder Feld.
  - S1: Eine Wendestelle braucht einen gebauten Wendekreis (17 Stück: 22 m Durchmesser für Müllwagen, 25 m an Lade- und Sammelstraßen). Der Kartenrand zählt nur für Hauptstraßen als Ausfahrt.
  - K5b meldet Großblöcke über das Doppelte der Obergrenze.
  - Generator: Teilungen rasten auf eine Einmündung gegenüber ein (bis 15 m) und verbinden Paare offener Einmündungen. Eine abgelehnte Linie gibt die Fläche nicht mehr auf.
- **Welt:** Mittellinien nur auf Haupt-, Sammel- und Schnellstraßen ohne Einbahn; sie enden vor Kreuzungen und Wendekreisen. Auf dem Markt liegt keine Bordsteinkappe.
- **Prüfer:**
  - `pruef_netz.py`: alles ohne Befund außer **K5b**.
  - `pruef.py` A–L, Sturzkarte A–J und Ladetest mit Gehtest: ohne Befund.
- **Offen – Entscheidung des Projektinhabers (K5b), fünf Großblöcke, die der Generator nicht teilt:**

  | Block | Größe | Lage |
  |---|---|---|
  | Altstadt | 1,4 ha | (1000, 1751) |
  | Altstadt | 1,2 ha | (1212, 1799) |
  | Ostvorstadt am Ostring | 7,8 ha | (2138, 1422) |
  | Nordvorstadt | 4,8 ha | (1481, 700) |
  | Nordvorstadt | 2,6 ha | (702, 909) |

  Vorschlag: als Sonderflächen ausweisen (Kirche mit Kirchhof, Schule, Krankenhaus, Kaserne, Betrieb) und in Schritt 5 belegen. Für den Ostvorstadt-Block alternativ eine Anliegerstraße „Am Ostring“ parallel zur Schnellstraße.
- **Noch offen, ohne Entscheidung nötig:**
  - Stiche zu Parkplätzen in der Platte (kommt mit den Freiflächen in Schritt 5).
  - Mittellinien an durchgehenden Kreuzungen.
  - Einbahn-Umwege nicht neu gemessen.
  - Bildrate mit rund 255 Straßen prüft der Projektinhaber.

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `strassenbau.md` S1–S22, 4b | Netzregeln, Teilen statt Raster, Zielmaße | Messlatten des Netz-Prüfers |
| `kartenregeln.md` A2, A4, A5, A6, A9, A12, A24, K5, P5, P6 | Muster je Viertel, Blockform, Platz an der Schräge | Tabelle oben |
| `art/karte3/lage.json` (abgenommen 16:14) | Viertel, Hauptstraßen, Tore der Wallanlagen | Grundlage |
| Recherche Schritt 1 (`bauzettel-karte3.md`) | Markt in der Mitte, Tore, Vorstädte an Landstraßen | Altstadt, Wallanlagen |
| `ursachen.md` 5 | Straßen von Karte 2 „passen“, das Teilen hat sich bewährt | Verfahren |
| Fehlerliste F27, F38, F39, F40, F41 | messen vor bauen, ein Raster, Bauwerk zu jeder Kante, Werkzeuge lesen die richtige Karte, Prüfer prüft, was der Bauzettel verspricht | Ablauf |
| Stadt Halle, Flyer Standplätze für Abfallbehälter; Landkreis Potsdam-Mittelmark (APM), Informationsblatt Müllfahrzeuge 01/2024 | Wendeplatz mindestens 22 m Durchmesser; unter 25 m für große Fahrzeuge ungeeignet | Wendekreise 22 m / 25 m |

## Annahmen
- **A1 – Flächen zwischen den Hauptstraßen** (gemessen 18:02 an `karte.json`, je Viertel): Altstadt eine Fläche (34,9 ha), Nordvorstadt drei große (28,4 / 28,4 / 22,4 ha) und kleine Reste, Ostvorstadt sechs (1,1–14,4 ha), Platte je eine (22,2 und 28,7 ha), Bahngelände fünf Splitter unter 1 ha. Die Splitter am Damm werden Grün, keine Blöcke.
- **A2 – Kreuzungen können eben liegen:** gemessen, steilste Kreuzung 3,3 % (S22).
- **A3 – Die Welt liest beliebig viele Straßen:** geprüft mit 255 Straßen und 17 Wendekreisen (Ladetest ok, 2,1 MB). **Nicht geprüft:** Bildrate.
- **A4 – Teilen ergibt glaubhafte Altstadt-Gassen:** Plan und Bilder angesehen; das Raster parallel zum Hafen ist abgenommen (19:23).
- **A5 – Viertelgrenzen sind Straßen:** An zwei Stellen nicht. Die Brache reichte über Am Feld in die Hafenvorstadt, und die Kleingärten Ost reichen über die Nordost-Chaussee. Behoben: Grenze Am Feld; Fahrstraßen meiden Grün ohne Autos.
