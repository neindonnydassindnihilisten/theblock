# THE BLOCK – Bauzettel: Karte 3, Schritte 4 und 5 zusammen – Flächen, Grundstücke, Häuser, Einrichtung (Entwurf 1, 14.11.2026, 22:05)

**Stand: Okay 22:11 für Lieferung 0 und A. Lieferung 0 gebaut (22:37). Lieferung A, erster Teil (acht Sonderflächen) gebaut (01:55); als Nächstes Flächenplan und Grundstücke.** Gehört zu `bauzettel-karte3.md`.
**Auftrag:** „Auf gehts“ (22:03) und „Kannst du … Schritt 4 und 5 gleichzeitig machen? Würde glaube ich Sinn ergeben“ (22:04).

## Warum zusammen
Zusammen **planen** ist richtig: Erst muss feststehen, welche Flächen frei bleiben (Plätze, Parks, Schulhof, Kirchhof, Parkplätze, Werk), dann kommen die Grundstücke, dann die Häuser. Baut man die Häuser zuerst, müsste man sie für jede Freifläche wieder abreißen. **Geliefert** wird trotzdem in vier kleinen Stücken, damit du früh einschreiten kannst (Lehre aus dem Reset).

## Was gebaut wird – vier Lieferungen
| Lieferung | Inhalt | Du siehst |
|---|---|---|
| **0 Kreuzungen des Hauptnetzes** | Die zehn Stellen aus der Messung unten: Kreisverkehr an der Fünf-Arm-Kreuzung (700, 1105), spitze Einmündungen schwenken rechtwinklig ein oder werden Kreisverkehr. Der Prüfer prüft danach **alle** Knoten, nicht nur die neuen. | Kreuzungen, die es so gibt |
| **A Flächenplan** | Jede Fläche bekommt eine Nutzung: Blockrand, Zeile im Grün, Platte, Gewerbe, Hafen, Sonderfläche (sechs Vorschläge, 22:03 bestätigt), Park, Parkplatz, Werk. Dann Grundstücke je Block. | Karte (M) und Boden in Nutzungsfarben, Grundstücksgrenzen als Linien |
| **B Häuser** | Häuser als schlichte Körper auf den Grundstücken, Art und Höhe je Viertel (Bible, `viertel.md`); Tür an der Straße, Fußboden höchstens 0,15 m über dem Boden davor, sonst Stufe (F39). | die Stadt als Rohbau mit Baukörpern |
| **C Einrichtung** | Sonderbauten (Kirche, Schulen, Krankenhaus, Kaserne, Rathaus am Markt), Kesselhaus mit Mauer und Tor, Parkplätze und Stiche in der Platte, Bäume, Poller an Fußgängerzone und Kai, Läden als Lage (Namen aus `ladenliste-v1.md`, vorher fragen). | Orte mit Namen |

## Was nicht dazugehört
- Verkehr, Ampeln, Schilder (Schritt 6)
- Bilder auf den Häusern: **0 fal-Bilder**, alles Rohbau-Körper; Einkleiden danach, eigener Bauzettel
- Innenräume, Spielmechanik

## Woran man sieht, dass es fertig ist – Messung vor dem Bau
- Lieferung 0: `pruef_netz.py` S3 und S4 über alle Knoten (Ausgangswert heute: S4 1, S3 9).
- Neuer Prüfer `tools/karte3/pruef_bau.py`, vor dem Bau geschrieben:
  - jede Baulandfläche hat eine Nutzung; jedes Grundstück grenzt an Straße oder Weg
  - kein Haus auf Straße, Gehweg, Wasser, Damm, Platz oder Sonderfläche; keine Überlappung
  - jede Tür erreichbar vom Gehweg; „Tür über 0,15 m ohne Stufe“: 0
  - Hausgrößen und Geschosse je Viertel im Zielbereich
- Dazu wie bisher: `pruef.py`, Sturzkarte, Ladetest, zweiter Prüfer je Lieferung, Soll-Texte an allen neuen Sprungpunkten.

## Risiken
- **Schräge Blöcke im 3-m-Raster:** Hauswände an schrägen Straßen werden als Körper nach der echten Linie gebaut, nicht nach Feldern – sonst Treppenwände. Kollision bleibt je Feld; wie gut das zusammenpasst, ist **nicht geprüft**.
- **Dateigröße und Bildrate** mit einigen tausend Häusern: **nicht geprüft**; Karte 2 hatte 1.296 Häuser und lief bei dir.
- **Kreisverkehr:** neu für Generator, Prüfer und Welt; kann eine zweite Runde brauchen.

## Was der Projektinhaber entscheidet
1. **Lieferung 0 so?** Kreisverkehr an (700, 1105); die spitzen Einmündungen der Chausseen rechtwinklig einschwenken lassen (Kreisverkehr nur, wo es nicht anders geht).
2. **Reihenfolge 0 → A → B → C** in Ordnung?
3. **Okay für Lieferung 0 und A?** (B und C je mit kurzem Zwischenstand.)

## Lieferung 0 – Ergebnis (22:37)
- **Kreisverkehr am Bahndamm** (700, 1108), Radius 18 m, vier Arme, Mittelinsel grün. Die Feldstraße mündet 50 m dahinter rechtwinklig in die Chaussee.
- **Rechtwinklig mit Bogen:** Feldstraße und Chaussee am Wallring (je 40 m neben dem Knick des Rings), Werkstraße an der Meile, Nordstraße an der Nordost-Chaussee, Plattenstraße an beiden Chausseen, Nordost-Chaussee am Ostring. Am Feld endet an der neuen Feldstraße.
- **Chaussee über die Nordstraße** gerade, Knick 40 m dahinter.
- **Ausnahme, gemeldet:** Nordost-Chaussee × Güterstraße 70°.
- **Prüfer:** S3/S4 an allen Knoten (vorher 9 und 1 Befunde, jetzt 0 bei einer Ausnahme); Kreisverkehr im Prüfer (Richtung am Ring, nächstes Segment). Alle Prüfer, Sturzkarte, Ladetest ohne Befund.
- **F42:** Fehler im Teilen behoben – 381 Nebenstraßen, Blöcke je Viertel 1–22 % außerhalb des Ziels (vorher bis 36 %).
- **Für Lieferung A:** Die bestätigten Sonderflächen werden als feste Flächen gesetzt (nicht mehr Reste des Teilens); zuerst ein Planbild mit ihrer Lage.

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `bauzettel-karte3.md` Schritte 4 und 5 | Inhalt der beiden Schritte | zusammengelegt 22:04 |
| `kartenregeln.md`, `viertel.md`, `architektur.md` | Hausarten und Höhen je Viertel | vor Lieferung B lesen und je Punkt abgleichen |
| `strassenbau.md` S3, S4, S8 | Kreuzungen, Platz als Kreisverkehr | Lieferung 0 |
| `ladenliste-v1.md`, `marken.md` | Läden und Namen | Lieferung C, vorher fragen |
| Fehlerliste F39, F41 | Stufe zu jeder Tür; Prüfer prüft, was der Bauzettel verspricht | Prüfer |
| `ursachen.md` 5 | erst Fläche, dann Haus | Reihenfolge |

## Annahmen
- **A1 – Blöcke:** 251 Blöcke in neun Vierteln (gemessen 21:43, `pruef_netz.py` K5), dazu sechs Sonderflächen.
- **A2 – Kreuzungen:** gemessen 22:05 über alle Knoten: eine mit fünf Armen (700, 1105: Bahnparallele, Feldstraße, Nordwest-Chaussee), neun mit Winkel außerhalb 75–105° – (775, 1545), (905, 1420), (2240, 420), (380, 1580), (700, 1045), (297, 560), (1600, 1200), (1666, 1030), (2087, 560). Alle stammen aus dem Lageplan (Schritt 1); der Prüfer sah bisher nur Knoten mit neuen Straßen.
- **A3 – Das Gelände ist flach genug für Türen ohne Stufe:** **nicht geprüft**; wird vor Lieferung B gemessen (Höhenunterschied je Grundstück).
- **A4 – Die Welt zeichnet einige tausend Körper:** **nicht geprüft** für Karte 3.

## Lieferung A, erster Teil – acht Sonderflächen als feste Flächen (gebaut 15.11.2026, 01:55)
Okay zum Planbild 01:07 („Go“) mit Änderungen: Schule mit Sportplatz → ehemalige Fabrik (passend zum Kesselhaus), Schule (2) → Museum, Rathaus dazu („wäre wichtig“); 01:09 Flohmarkt in der Altstadt als eigener Platz.
- **Daten:** `lage.py` → `lage.json`, `sonderflaechen` (Name, Viertel, Ring der Straßen, Seiten „nachbar“, Klasse, Vorbild). **Regel an einer Stelle:** `netz.sonder_seiten` (bestehend / platz / nachbar / neu, Grundstück) für Generator, Planbild und Prüfer; Flächenbereiche `netz.SONDER_FLAECHE`.
- **Generator** (`netz.py`, Schritt 1b vor dem Teilen): neue Seiten werden feste Straßen (Kennung `sonder`), das Grundstück spart das Teilen aus (keine freie Fläche, kein Linienende, kein Pfad, kein Wendekreis darin). In der Altstadt ist jede neue Seite eine eigene gerade Gasse, die bis zur nächsten festen Straße durchläuft (höchstens 160 m; nur rechtwinklig, nicht neben einer anderen Straße her, 32 m Abstand zu Knoten) – so wird das Raster der Altstadt an den Sonderflächen ausgerichtet, statt U-förmige Restblöcke zu lassen. Gassen an Sonderflächen ohne Einbahn (S11). Schmaler, unteilbarer Rest an der Schnellstraße wird Grün (wie vorher am Ostring).
- **Ergebnis:**

| Nr. | Fläche | Viertel | Fläche | Grundstück | Seiten |
|---|---|---|---|---|---|
| 1 | Rathaus | Altstadt | 0.19 ha | 39 × 48 m | Nord Nachbarn, Ost an Nordtorstraße, Süd am Markt, West Nachbarn |
| 2 | Kirche mit Kirchhof | Altstadt | 0.76 ha | 93 × 83 m | Nord neu, Ost neu, Süd neu, West neu |
| 3 | Museum | Altstadt | 0.45 ha | 73 × 63 m | Nord neu, Ost neu, Süd neu, West neu |
| 4 | Hospital (Stift) | Altstadt | 0.60 ha | 73 × 83 m | Nord neu, Ost neu, Süd neu, West neu |
| 5 | Flohmarkt | Altstadt | 0.26 ha | 58 × 46 m | Nord neu, Ost neu, Süd an Kaistraße, West neu |
| 6 | ehemalige Kaserne | Ostvorstadt | 7.05 ha | 164 × 433 m | Nord an Güterstraße, Ost an Ostring, Süd an Oststraße, West neu |
| 7 | Krankenhaus | Nordvorstadt | 4.11 ha | 184 × 224 m | Nord an Plattenstraße, Ost neu, Süd neu, West neu |
| 8 | ehemalige Fabrik | Nordvorstadt | 1.97 ha | 149 × 133 m | Nord neu, Ost neu, Süd an Nordstraße, West neu |

- **Prüfung:** `pruef_netz.py` neu K5c (alle aus der Lage da, unzerteilt, Bauland, Fläche nach Vorbild, Straßen da): 8 von 8; K5/K5b ohne Sonderflächen, keine Großblöcke; alle S-Regeln ohne Befund. `pruef.py`, Sturzkarte (alle Posten 0), Ladetest ok; Sprungpunkte „Test: Sonderfläche …“ landen auf Bauland. `plan_sonder.py` 0 Befunde. Netz: 309 Nebenstraßen, 15 Gassen verlängert.
- **Beim Bau gefunden und behoben (nicht geliefert):** (1) Die S10-Ausnahme „gerade Verlängerung“ im Generator (seitlich unter 8 m) ließ Gassen 3–5 m neben einer Seite herlaufen; neben Sonderflächen gilt jetzt `_neben` ohne diese Ausnahme. (2) Meine erste Sperre „nicht durch die Fläche“ prüfte Felder rundum und verwarf jede Gasse, die an der Ringstraße endet. (3) Kurze Gassen zwischen zwei parallelen Seiten scheiterten an der Streuung der Altstadt (4°): sie werden gerade gesetzt, wenn danach S5/S6 halten. (4) Hospital auf die Bauflucht der Kirche (y 1740–1830), damit dazwischen geteilt werden kann.
- **Zweiter Prüfer (eigener Agent, Bericht 15.11.2026, 02:12):** kein Fehler, sieben Hinweise. Sofort behoben: (a) die Grünregel an der Schnellstraße machte 2,1 ha Gewerbe am Ostring zu Grün – gilt jetzt nur im Wohnviertel (Gewerbestreifen wieder Bauland); (b) K5c übersah eine Straße innen längs am Rand – prüft jetzt auch alle Mittellinien, jede neue Seite einzeln und nur die äußerste Feldreihe ausgenommen (Gegenprobe mit drei manipulierten Karten des Prüfers: alle drei schlagen an); (c) `bauland` in karte.json rechnet wie K5c. **Offen, zur Entscheidung:** die Altstadt hat an den Sonderflächen ein strenges Raster bekommen (Gassen bis 377 m gerade, südöstlich der Kirche fast ein Schachbrett); Einbahn in der Altstadt 78 → 39 Gassen; Gasse an der Kirche 15 m neben dem Markt (Grünzwickel 12 × 30 m, Fußgängerzone der Osttorstraße 15 statt 60 m).
- **Bilder:** `art/karte3/plan-sonder.png`, `plan-sonder-nah.png`, `plan-netz*.png`.
- **Nicht geprüft:** wie die Flächen im Spiel wirken (in der Welt sind sie heute beige wie alles Bauland; Farben nach Nutzung kommen mit dem Flächenplan).
