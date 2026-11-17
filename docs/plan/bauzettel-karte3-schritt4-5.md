# THE BLOCK – Bauzettel: Karte 3, Schritte 4 und 5 zusammen – Flächen, Grundstücke, Häuser, Einrichtung (Entwurf 1, 14.11.2026, 22:05)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Lieferungen 0 und A sind gebaut; die Teilung dort (Felder, `teilung.py`) ist durch die Geometrie ersetzt, der Häuser-Plan durch `bauzettel-haeuser-b.md`. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

**Stand: Lieferung 0 gebaut. Lieferung A: Sonderflächen und Nutzung gebaut; Teilung der Grundstücke nach Vorbild (F45): Probe bestätigt 15.11., 13:12, Einbau ist der nächste Schritt (Übergabe, „Nächster Schritt“). Lieferung B wartet; neu dafür: traufständige Eckhäuser (beschlossen 13:41), Seitenflügel-Regeln (`stadtbau-regeln.md` SB7).** Gehört zu `bauzettel-karte3.md`.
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
- **Zweiter Prüfer (eigener Agent, Bericht 15.11.2026, 02:12):** kein Fehler, sieben Hinweise. Sofort behoben: (a) die Grünregel an der Schnellstraße machte 2,1 ha Gewerbe am Ostring zu Grün – gilt jetzt nur im Wohnviertel (Gewerbestreifen wieder Bauland); (b) K5c übersah eine Straße innen längs am Rand – prüft jetzt auch alle Mittellinien, jede neue Seite einzeln und nur die äußerste Feldreihe ausgenommen (Gegenprobe mit drei manipulierten Karten des Prüfers: alle drei schlagen an); (c) `bauland` in karte.json rechnet wie K5c. **Entschieden 15.11., 11:40 („Behalten“, „Passt“, „Passt so“):** die Altstadt hat an den Sonderflächen ein strenges Raster bekommen (Gassen bis 377 m gerade, südöstlich der Kirche fast ein Schachbrett); Einbahn in der Altstadt 78 → 39 Gassen; Gasse an der Kirche 15 m neben dem Markt (Grünzwickel 12 × 30 m, Fußgängerzone der Osttorstraße 15 statt 60 m).
- **Bilder:** `art/karte3/plan-sonder.png`, `plan-sonder-nah.png`, `plan-netz*.png`.
- **Nicht geprüft:** wie die Flächen im Spiel wirken (in der Welt sind sie heute beige wie alles Bauland; Farben nach Nutzung kommen mit dem Flächenplan).

## Lieferung A, zweiter Teil – Flächenplan und Grundstücke (gebaut 15.11.2026, 12:03)
„Passt“ (11:40) zu: weiter mit Flächenplan und Grundstücken.
- **Grenze Hafenvorstadt (F43):** liegt jetzt auf Am Feld und der Feldstraße bis zum Wallring (`lage.py`); vorher 3 m neben Am Feld und dahinter schräg durch die Blöcke. Allgemeine Prüfung F7 „keine Viertelgrenze durch Bauland“ für alle Viertel (Gegenprobe mit einer falschen Grenze: 7 Stellen gemeldet).
- **Regeln** (`tools/karte3/flaechen.py`, aus `gen.py`): Nutzung je Viertel; Nordvorstadt: Blöcke an Haupt- und Sammelstraßen Gründerzeit, Blöcke im Nutzungsbereich „Siedlung der 20er“ (`lage.py`, `nutzungsbereiche`, kartenregeln P9) Siedlung. Jedes Baulandfeld gehört zur nächsten Straße oder Platzkante seines Blocks; je Straßenseite gleich breite Grundstücke (Ziel, innerhalb min–max); das Grundstück reicht bis zur Blockmitte (A23). Platte und Sonderflächen: je Block ein Grundstück. Aufräumen: abgetrennte Stücke, zu kleine Grundstücke und solche ohne Zugang gehen an den Nachbarn. Plätze (Markt, Korbfreunde) sind kein Bauland.
- **Ergebnis:** 4868 Grundstücke in 288 Blöcken, 120.7 km Grenzen.

| Nutzung | Breite an der Straße | Grundstücke | Fläche | Vorbild |
|---|---|---|---|---|
| Giebelhäuser der Altstadt | 6–11 m (Ziel 8) | 1980 | 22.7 ha | Hansestadt: Giebelhäuser 6–9 m breit, tief, Hof hinten (Stralsund, Wismar) |
| Gründerzeit-Blockrand | 12–26 m (Ziel 18) | 2076 | 78.4 ha | Mietshäuser um 1900, 15–22 m Front, Seitenflügel und Hinterhof |
| Altbau der Hafenvorstadt | 10–22 m (Ziel 15) | 404 | 10.7 ha | dichter, älterer Altbau an der Landstraße, schmaler als Gründerzeit |
| Siedlung der 20er | 24–48 m (Ziel 36) | 77 | 4.8 ha | niedrige Zeilen mit Mietergärten; ein Grundstück je Zeilenabschnitt (3–4 Aufgänge) |
| Zeilen der 50er | 30–70 m (Ziel 48) | 170 | 18.4 ha | Zeilen im Abstandsgrün nach dem Krieg; ein Grundstück je Zeile |
| Platte (Wohnhof) | je Block eines | 8 | 30.4 ha | Riegel um einen Hof; ein Grundstück je Hof |
| Gewerbe | 35–90 m (Ziel 55) | 55 | 10.5 ha | Baumarkt, Autohändler, Lager nach 1990: große Grundstücke mit Hof und Parkplatz |
| Hafen | 50–130 m (Ziel 80) | 58 | 14.7 ha | Hallen, Werft, Lagerplätze |
| Speicher | 18–40 m (Ziel 28) | 32 | 4.3 ha | Speicher am Kai, um 1900, 20–35 m breit |
| Sonderfläche | je Block eines | 8 | 15.4 ha | Rathaus, Kirche, Museum, Hospital, Flohmarkt, Kaserne, Krankenhaus, Fabrik |

- **Welt:** Boden in Nutzungsfarben (Bodenart 30–39, im Spiel wie Hof), Grundstücksgrenzen als dünne dunkle Linien, Karte M mit Nutzungsfarben und Grenzen, Legende aus den Daten (`welt_motor.html`: nur neue, abschaltbare Teile – Karte 2 liefert diese Daten nicht). Sprungpunkte „Test: Grundstücke – <Nutzung>“ je Nutzung, dazu weiter die acht Sonderflächen.
- **Prüfung:** `tools/karte3/pruef_bau.py` (vor dem Bau geschrieben; F1–F10) in Ordnung; Ausgangswert F1–F6, F8 „keine Daten“, F7 0 (der Generator ließ an Viertelgrenzen Grün), F10 auf dem alten Stand 2 Abschnitte (Feldstraße, Hafenstraße). `pruef_netz.py`, `pruef.py`, Sturzkarte (alle 0), Ladetest ok (alle neuen Sprungpunkte auf Bauland, Typ Hof). Bilder: `art/karte3/plan-flaechen.png`, `plan-flaechen-nah.png`.
- **Beim Bau gefunden und behoben:** zwei Felder ohne Nutzung (Zusammenlegen mit veraltetem Ausschnitt; jetzt Ketten aufgelöst), fünf Grundstücke ohne Zugang (Feld an Grün statt an der Straße; jetzt an den Nachbarn).
- **Zweiter Prüfer (eigener Agent, 15.11.2026, 12:19):** zwei Fehler, beide behoben: (1) F8 prüfte die versprochenen Großgrundstücke nicht (wie F41) – jetzt prüft F8 Mindestfläche und Streifen (gemessene Breite unter 0,6 × min oder Tiefe über 6 × Breite), wie der Kopf sagt; (2) die gespeicherte Breite stimmte nach dem Zusammenlegen bei rund 7 % nicht (Breiten addiert) – jetzt wird sie nach dem Aufräumen an den Frontfeldern gemessen; 70 Streifen gingen an den Nachbarn; neue Prüfung F9 vergleicht gespeichert und gemessen, F4 misst selbst (Bereich ± 1,5 m, weil Grundstücke aus 3-m-Feldern bestehen). Hinweis behoben: F7 fing F43 nicht (der Generator trennt Viertel immer durch Straße oder Grün) – neue Prüfung F10 „Grenze zwischen bebauten Vierteln auf der Straße“ fand auf dem alten Stand beide Stellen und dazu eine zweite: Hafen West/Hafenvorstadt schnitt schräg über eine Blockecke statt der Hafenstraße zu folgen (behoben in `lage.py`). Hinweise ohne Änderung: 311 keilförmige Grundstücke an Ecken; 6 Giebelhäuser nur vom Markt aus erschlossen; der Keil zwischen Feldstraße und Wallring (0,1 ha) ist jetzt Grün (Restfläche); die neue Grenze hat das Netz des Bahnhofsviertels neu gelegt.
- **Vorschlag, änderbar:** Lage der Siedlung der 20er (Nordvorstadt, 720–1120 × 620–860, nur Blöcke ohne Haupt- oder Sammelstraße: 4,8 ha). Ostvorstadt „am Teich die besseren Häuser“ ist noch nicht eigens ausgewiesen.
- **Nicht geprüft:** wie die Ecken wirken, wenn Häuser darauf stehen (die Grundstücke an Ecken sind schräg geteilt); das zeigt Lieferung B.
- **Nachbesserung 15.11.2026, 12:41 (Meldung 12:25, F44):** Grenzlinien neu: Seitengrenzen gerade und rechtwinklig zur Straße an den Teilungsstellen (von der Gehwegkante bis zum Ende der Straßenseite), Grenzen zwischen den Straßenseiten aus deren Umriss je Stück entschieden, alles endet an der Gehwegkante und nicht auf dem Markt. F11 (neu): Linien gegen das sichtbare Straßenband und den Platz, mit Enden, und „mitten durch ein Grundstück“ höchstens 3 %: in Ordnung (alter Stand: Befund). 6057 Linien, Grundstücke unverändert.

## Lieferung B – Zwischenstand: Häuser als schlichte Körper (zum Okay, 15.11.2026, 12:41)
> **Ersetzt (17.11.2026):** Der Plan für die Häuser steht jetzt in `bauzettel-haeuser-b.md` (Grundstücke aus der Geometrie, Hand-Blöcke, Wohnhof statt Zeilen, Siedlung der 30er). Diese Tabelle bleibt als Verlauf.
**Was:** Auf jedes Grundstück ein Haus (oder bewusst eine Lücke), als Kiste mit einfachem Dach, Tür zur Straße. Keine Bilder, keine Läden, keine Innenräume, keine Sonderbauten (die kommen mit C).

| Nutzung | Haus | Stellung | Tiefe | Geschosse (Höhe) | Dach |
|---|---|---|---|---|---|
| Giebelhäuser der Altstadt | ganze Breite des Grundstücks | an der Gehwegkante | 12–16 m | 3–4 (EG 4,2 m, OG 3,6 m: 11–15 m) | Satteldach, Giebel zur Straße |
| Gründerzeit-Blockrand | Vorderhaus ganze Breite; auf tiefen Grundstücken (über 32 m) bei etwa jedem fünften ein Seitenflügel | an der Gehwegkante | 12–14 m | 4–5 (19–22 m) | flaches Satteldach |
| Altbau der Hafenvorstadt | ganze Breite | an der Gehwegkante | 11–13 m | 3–5 | Satteldach |
| Siedlung der 20er | Zeile über die Breite des Grundstücks | 5 m Vorgarten | 10–11 m | 2–3 | steiles Satteldach |
| Zeilen der 50er | Zeile parallel zur Straße | 8 m Abstandsgrün | 10–12 m | 3–5 (EG 3,3, OG 2,9) | Satteldach |
| Platte (Wohnhof) | Riegel an den Rändern des Hofs, Durchgänge alle 60–80 m; Hochhausgruppe (10–11 Geschosse) an der Endstelle Platte Ost | 6–10 m vom Wohnweg | 12 m | 5–6 (je 2,8 m) | flach |
| Gewerbe | Halle, dahinter Hof; vorn Parkplatz | 10–15 m zurück | halbe Grundstückstiefe | 1–2 (6–9 m) | flach |
| Hafen | Halle | am Kai bzw. an der Straße | bis 40 m | 1 (8–12 m) | flach oder Satteldach |
| Speicher | ganze Breite | an der Kaistraße | 20–30 m | 5–7 | Satteldach, Giebel zum Kai |

- **Lücken (A23):** 2–6 % der Grundstücke in Altstadt, Gründerzeit und Hafenvorstadt bleiben leer (Baulücke, später Brache, Parkplatz, Spielplatz).
- **Tür und Höhe (F39, H3):** Tür an der Straßenseite; Fußboden höchstens 0,15 m über dem Gehweg davor, sonst Stufe. Unterschied unter einem Haus höchstens 3 m (Hang der Altstadt: Sockel).
- **Prüfer vor dem Bau** (`pruef_bau.py`, Teil Häuser): H1 Haus ganz auf seinem Grundstück und auf Bauland; H2 keine Überlappung; H3 Tür am Gehweg erreichbar; H4 „Tür über 0,15 m ohne Stufe“ 0; H5 Geschosse und Höhe je Nutzung im Bereich; H6 an mindestens 75 % der Straßenfront in Altstadt, Gründerzeit und Hafenvorstadt steht ein Haus, Lücken 2–6 %; H7 Abstand Haus–Gehwegkante je Nutzung. Ausgangswert vor dem Bau: keine Häuser.
- **Welt:** Häuser als Körper mit Kollision, schlicht eingefärbt nach Nutzung; Sprungpunkte „Test: Häuser – …“ je Nutzung und am Altstadt-Hang.
- **Grenzen, Risiken:** rund 4.900 Häuser plus Seitenflügel; Bildrate **nicht geprüft** (Karte 2 lief mit 1.296 Häusern). An Ecken mit schrägen Grundstücken (311 Keile) werden die Häuser an die Front gesetzt, der Keil bleibt Hof – wie das wirkt, zeigt erst der Bau.

### Quellen (Lieferung B)
| Quelle | Was übernommen | Stand |
|---|---|---|
| `viertel.md` (Abschnitte Architektur) | Geschosse je Viertel: Altbau 3–6, Gründerzeit 4–5, 50er 3–5, Platte 5–6 und 10–11 | gelesen 15.11., 12:40 |
| `architektur.md` | Geschosshöhen je Bautyp (Altbau 4,2/3,6 m, Nachkrieg 3,3/2,9 m, Platte 2,8 m) | gelesen 15.11., 12:40 |
| `kartenregeln.md` A23, H3 | Blockrand mit Lücken 2–6 %, Häuser 12–16 m tief; Hang unter dem Haus höchstens 3 m | gelesen 15.11., 12:40 |

### Annahmen (Lieferung B)
- Ein Haus je Grundstück passt zu den Breiten aus Lieferung A (geprüft: Median Giebelhaus 9 m, Gründerzeit 18 m).
- Die Hochhausgruppe gehört an die Endstelle in Platte Ost (`lage.json`, Viertelbeschreibung Platte Ost) – Lage vor dem Bau an den Daten prüfen.
- Siedlung und Zeilen stehen hinter Vorgarten bzw. Abstandsgrün, nicht an der Gehwegkante (Vorbild; kartenregeln P9).

## Lieferung A, Nachbau – Teilung der Grundstücke nach Vorbild (Probe zum Okay, 15.11.2026, 13:05)
Meldung 12:51: „Die Häuserlinien sind nicht besser … Machst du das nach System und im Bezug auf unsere Studien oder zeichnest du irgendwas?“ – Nein: die Teilung „jedes Feld zur nächsten Straße“ war erfunden (F45). Sie wird ersetzt.
- **Regel** (`tools/karte3/teilung.py`):
  1. Richtung des Blocks = Richtung, in der am meisten Front auf zwei gegenüberliegenden Seiten liegt (Straßen bis 20° davon zählen mit; schiefe Vierecke, A24).
  2. Beide Seiten an einer Straße und Block tief genug → zwei Hausreihen, Rückgrenze gerade auf der Mitte zwischen den beiden Fronten (A23). Sonst eine Reihe bis zur hinteren Grenze.
  3. Jede Reihe in gleich breite Grundstücke quer zur Front (Breiten aus Lieferung A). Seitengrenzen gerade und rechtwinklig zur Front; die äußeren sind Eckgrundstücke an zwei Straßen.
  4. Linien werden aus dieser Regel gezeichnet (F44), nicht aus den Feldern.
- **Probe:** `art/karte3/probe-teilung.png` (`tools/karte3/probe_teilung.py`), sechs Blöcke, darunter die vier Stellen deiner Bildschirmfotos, links bisher, rechts neu. Karte und Spieldatei sind unverändert.
- **Nach dem Okay:** `flaechen.py` nutzt `teilung.py` statt der alten Regel; Prüfer `pruef_bau.py` bekommt dazu F12 „Seitengrenzen rechtwinklig zur Front (± 10°), Rückgrenze gerade, keine Grundstücke ohne Front“ und F13 „keine Dreiecke“ (Ecken < 30°); Ausgangswert mit der alten Regel vor dem Bau messen; dann Bilder an denselben Stellen und an 20 zufälligen Blöcken.

### Quellen (Teilung)
| Quelle | Was übernommen | Stand |
|---|---|---|
| `kartenregeln.md` A23, A4, A24 | zwei Hausreihen mit Hof, längliche Blöcke 60 × 125 m, schiefe Vierecke | ganz gelesen 15.11., 13:05 |
| `bauzettel-generator-neu.md` Abschnitt 8 (G6, Karte 2) | dieselbe Regel „nächste Straßenfront“ gab schon dort „Klumpen statt Streifen“ | gelesen 15.11., 13:06 |
| [Greifswald, Denkmalbereich Burgstraße](https://www.greifswald.de/de/.galleries/Amt-60-Stadtbauamt/Baurecht/Denkmalbereichsverordnungen/Verordnung-ueber-den-Denkmalbereich-Greifswald-Burgstrasse-10-23-Baustrasse-21.pdf), [An den Wurthen](https://www.greifswald.de/de/.galleries/Amt-60-Stadtbauamt/Baurecht/Denkmalbereichsverordnungen/Verordnung-ueber-den-Denkmalbereich-Greifswald-An-den-Wurthen-4-20.pdf) | Parzellen längsrechteckig, in Hausbreite, von der Straße ins Blockinnere | gelesen 15.11., 13:10 |
| [Wolgast, Gestaltungssatzung Altstadt](https://www.wolgast.de/fileadmin/Dateien/Buergerservice/Ortsrecht/Stadt%20Wolgast/FD%20Bauen/Gestaltungssatzung%20f%C3%BCr%20die%20historische%20Altstadt%20von%20Wolgast.pdf) | Abschnitte 6–15 m (Altstadt) | gelesen 15.11., 13:10 |
| [Magdeburg, Gründerzeit](https://magdeburg.de/media/custom/698_5221_1.PDF) | Grundstück 18 m breit, 45 m tief, Vorderhaus, Seitenflügel, Hinterhaus | gelesen 15.11., 13:10 |
| [Wien, Gründerzeitblock (Tabelle)](https://nachhaltigwirtschaften.at/resources/sdz_pdf/Tabellenblatt_AP2.pdf) | Block 120 × 60 m, 16 Parzellen, etwa 600 m², Gebäudetiefe 14 m | gelesen 15.11., 13:10 |

### Annahmen (Teilung)
- Eckgrundstücke liegen an zwei Straßen; die Querstraße bekommt keine eigenen Grundstücke, solange der Block länglich ist (A4). Bei fast quadratischen Blöcken gilt dasselbe – an der Probe geprüft (Bahnhofsviertel, Bild 3).
- Zeilen der 50er in großen schiefen Blöcken bleiben eine Reihe tiefer Grundstücke (ein Grundstück je Zeile, Bahnhofsviertel Bild 4) – nicht gegen ein echtes Vorbild geprüft.

## Lieferung A, Einbau der Teilung nach Vorbild – Stand 15.11.2026, 15:25 (Auftrag 14:42, bis Probe; Stadt erst nach Okay)
**Was:** `teilung.py` Fassung 2 (N2 Breiten streuen, N3 Grenzen rechtwinklig zur eigenen Front, N4 Blockrand rundum ab 55 m, Keile an den Nachbarn), `flaechen.py` nutzt sie (Teilung aus `teilung.teile`/`keile_weg`, Linien aus `teilung.linien`). **Noch nicht in `art/karte3/karte.json` und nicht in der Spieldatei**; gemessen wurde an einem Probebau in einem Arbeitsordner.
**Prüfung vorher geschrieben:** `pruef_bau.py` F12a–c, F13 mit Gegenprobe (`--gegenprobe`: schräge Seitengrenze, Dreieck, Keil, Hinterlieger, Zacken – alle erkannt).
- Beim Schreiben selbst verworfen (vor dem Bau): „Fläche/Hülle ≥ 0,85“ als Zackenmaß – ein gedrehtes Rechteck im 3-m-Raster ergibt schon 0,74–0,87 (gemessen), die Prüfung hätte das Raster gemessen (F30, F41). Ersetzt durch „jede Grenze gerade (≤ 1,5 m)“. Ebenso berücksichtigt F12b den Rasterfehler kurzer Grenzen (atan(3 m / Länge)).
- Beim Messen gefunden: Ein Probebau mit einem Fehler in `flaechen.py` brach ab, und die Prüfung lief auf dem alten Stand weiter – erst der Rückgabewert zeigte es (F23). Seitdem wird der Rückgabewert von `gen.py` je Lauf gelesen.

**Ausgangswert F12/F13 (alte Teilung, `karte.json` Stand `bac2c87`) und Probebau (neu):**

| Prüfung | alt | neu |
|---|---|---|
| F12a ohne Front | 77 | 13 |
| F12b Seitengrenzen ± 10° (je Nutzung) | Altstadt 98 %, Gründerzeit 78 %, Hafenvorstadt 74 %, 20er 58 %, 50er 50 %, Gewerbe 53 %, Hafen 34 %, Speicher 97 % | Altstadt 98 %, Gründerzeit 98 %, Hafenvorstadt 97 %, 20er 100 %, 50er 98 %, **Gewerbe 92 %**, Hafen 100 %, Speicher 100 % |
| F12c Rückgrenze krumm (Blöcke) / krumme Grenzen | 29 / 21 | 17 / 3 |
| F13 Dreiecke / spitze Ecken | 749 / 11 | 1 / 1 |
| F4 Breite im Bereich | alle ≥ 90 % | Gewerbe 80 %, Hafen 84 % |
| F8 Streifen | 0 (wurden an Nachbarn gehängt) | 65, fast alle nur gemessen: Breite an der falschen bzw. schrägen Straße gemessen (z. B. Nordwest-Chaussee) |
| Grundstücke | 4 852 | 3 603 |
| Tiefe Altstadt / Gründerzeit (Median) | 14 / 21 m | 18 / 24 m |

**Vor dem Bau der Stadt noch zu beheben (nach dem Okay):** F8/F4 an schrägen Straßen richtig messen oder die Zuordnung „Straße des Grundstücks“ verbessern; F12a (13 Grundstücke, meist Hafen und Gewerbe mit kurzer Front); F12b Gewerbe; F12c 17 Blöcke mit krummer Rückgrenze (unregelmäßige Blöcke mit mehr als zwei Fronten); F13 ein Dreieck bei (1491, 1889).
**Probe:** `art/karte3/probe-teilung.png` (Vorbild Hamburg im selben Maßstab und Kataster Dresden oben; je Stelle bisher | Probe 13:12 | neu), `art/karte3/probe-teilung-zufall.png` (20 zufällige Blöcke).

### Quellen (Einbau)
| Quelle | Was übernommen | Stand |
|---|---|---|
| `stadtbau-regeln.md` SB5, SB6, SB12 (Fassung 6) | Regel und Vorbilder; Hamburger Karten | gelesen 15.11. (Auftrag 14:42, Feld „gelesen“) |
| `nachpruefung-1115.md` N2–N4, Antworten 14:42 | Breiten streuen, eigene Front, Blockrand rundum | 15.11. |
| `kartenregeln.md` A23, A24 | zwei Hausreihen mit Hof, schiefe Vierecke | gelesen 15.11. |
| `pruefer-vorlage.md` | zweiter Prüfer vor dem Bau | gelesen 15.11. |

### Annahmen (Einbau)
- **Kopfzone 20 m tief, ab 55 m kurzer Seite:** aus der Grundkarte (Kopfgrundstück 19 m, kurze Seite 61 m mit eigenem Grundstück). Geprüft am Probebau: Kopfzonen nur an Altstadt-, Gründerzeit- und Hafenvorstadt-Blöcken.
- **Streuung ± 30 %:** aus den Breiten im Karolinenviertel (8–17 m um rund 12 m). Geprüft: F4 bleibt in Altstadt, Gründerzeit, Hafenvorstadt bei 94–95 %.
- **Rückgrenze als Ausgleichsgerade:** Lübeck (Glindmauer auf der gemeinsamen Rückgrenze), Hamburg (Mitte, leicht versetzt). Geprüft: F12c 17 statt 29 Blöcke.
- **Zeilen der 50er:** weiter ohne Vorbild (N6, Suche ohne Bild, `art/vorbilder/LIESMICH.md`).

**Nachtrag 15.11.2026, 15:33 – zweiter Prüfer und Nachbesserung:** 20 Befunde (Wortlaut gekürzt im Auftrag 1442, Feld `pruefer_vorab`). Behoben: Breiten über die Front der Reihe (2.2), Mindestbreite min statt 0,6 × min (1.3, 1.5, 2.7). Probebau danach: 3 393 Grundstücke; F13 0; F12b nur Gewerbe 86 %; F12c 15 Blöcke; F12a 13; F4 50er 89 %, Gewerbe 86 %, Hafen 87 %; F8 46 „Streifen“ (Messung an der falschen Straße). Offen und dem Projektinhaber vorgelegt: Ecken in der Altstadt (1.7, 3.3), Teilung für Zeilen/Siedlung/Gewerbe/Hafen/Speicher ohne Vorbild (3.1, 1.2, 1.8), Mindesttiefe für zwei Reihen (3.2, zu N1). Offen zum Beheben vor dem Bau: 1.1, 1.4, 2.1, 2.3, 2.6, 3.4; Schwellen ohne Vorbild (3.5) stehen als Annahmen: 50 % Frontlänge für zwei Reihen, Keilwinkel 30°/60°, 9 m und +15° an spitzen Blockecken, Richtungsfenster 15–45°, 15 % Rand bei der Mittellinie.

## Nachtrag 15.11.2026, 16:33 – Linien schließen an; Antworten 2–4 (Auftrag 16:00, nur Probebau)
**Was:** `teilung.py`: `_anschluss` (jedes Linienende auf die nächste Linie, an die Blockkante oder auf den nächsten Punkt einer anderen Linie), `_knick` (Grenze mit Knick als zwei Geraden). `flaechen.py`: Linien genau an der Gehwegkante abgeschnitten; Code 34 „Wohnhof der 50er“ (Teilung „ganz“, SB8b); Code 33 Siedlung 11–20 m (SB9). `pruef_bau.py`: F14, F14b mit Gegenprobe; Gegenprobe F12b zählt jetzt schiefe Paare (vorher Anteil, der gleich blieb, wenn der Umbau nebenbei eine schon schiefe Grenze wegnahm).
**Was nicht:** keine Änderung an `art/karte3` (nur Probebau im Arbeitsordner), kein Netz, keine Häuser.
**Verworfen:** Altstadt-Ecke 14 m (zweiter Prüfer 1.5, 2.5, 3.1, 3.2); Linienzug mit 1-m-Toleranz an Knicken (Treppen, Prüfer 1.1, 1.2).

| Messung (ganze Stadt) | Karte jetzt | Probebau 15:33 | Probebau jetzt |
|---|---|---|---|
| F14 offene Enden | 3 098 von 12 104 | 500 von 6 536 (alte Messung zur Feldmitte) | 5 von 6 578 |
| F14b Grenzen ohne Linie | 1,6 % | – | 0,1 % |
| F11 Linie mitten durch ein Grundstück | 1,4 % | 0,3 % | 0,1 % |
| F12c Blöcke mit krummer Rückgrenze | 29 | 15 | 13 |
| Grundstücke | 4 852 | 3 393 | 3 383 |

### Quellen (Nachtrag 16:00)
| Quelle | Was übernommen | Stand |
|---|---|---|
| `stadtbau-regeln.md` SB5, SB7, SB8b, SB9, SB12 (Fassung 7) | Kopfzone, Eckhaus, Wohnhof, Kleinsiedlung, Linien | gelesen 15.11. zwischen 16:24 und 16:33 |
| `art/vorbilder/reutershagen-1115/` (Bebauungsplan Kleinsiedlung, Luftbild 50er) | Teilung der Siedlung, Wohnhof | angesehen 15.11., 15:47–15:53 |
| M. Wolf 1932, Vorstädtische Kleinsiedlung in Gesetz und Praxis | Siedlerstelle bis 600 m² | gelesen 15.11. zwischen 16:24 und 16:27 (Suchergebnis) |
| `kartenregeln.md` A23, P9 | Blockrand, Siedlung als eigene Ecke | gelesen 15.11. zwischen 16:27 und 16:33 |
| `viertel.md` Abschnitt 3 | Ostkreuz „Zeilen“ → Wohnhof (dort vermerkt) | gelesen 15.11. zwischen 16:27 und 16:33 |

### Annahmen (Nachtrag 16:00)
- **Toleranz 0,5 m für Anschlüsse** (F14): etwa eine Mauerstärke; darunter fällt eine Lücke zwischen zwei Häusern nicht auf. Eigene Wahl, nicht gemessen im Spiel (die Welt liest Karte 3 noch nicht).
- **Fanggrenzen in `_anschluss`** (6 m Schnitt, 8 m bis zur Kante, 3,5 m zum nächsten Punkt): so gewählt, dass nur Lücken aus Rasterrundung geschlossen werden (gemessen vorher: Median 0,9 m, 95 % unter 3 m). Geprüft: Sterne (fünf und mehr Enden in einem Punkt) 0.
- **Knick als zwei Geraden ab 2 m Abweichung und 5°:** 2 m ist die Treppe des 3-m-Rasters an einer Schrägen. Geprüft am Probebild (Altstadt mit Kopfzone, Ostvorstadt): keine Treppen mehr.
- **Siedlung 11–20 m:** eigene Wahl aus 1 : 3 bis 1 : 5; mit den heutigen Blöcken (rund 30 m Grundstückstiefe) erreicht sie das Verhältnis nicht (Prüfer 2.1, 2.2) – zur Entscheidung.

**Zweiter Prüfer (Antwort bis 16:27, 15 Befunde, Feld `pruefer_vorab` im Auftrag 1600):** behoben 1.1–1.3, 1.5, 2.5, 2.6, 3.1, 3.2; zur Entscheidung 2.1/2.2 und 3.3 (Siedlung); offen 1.4 (Keil bei (724, 915)), 1.6 (eigene Zahlen, oben als Annahmen), 2.3 (Platz der Siedlung), 2.4 (5 offene Enden), 3.4 (Wohnhof: ein Grundstück je Block ist Entscheidung, kein Flurstücksplan).

## Lieferung A, Teilung in der Stadt gebaut (15.11.2026, 17:16; Auftrag 17:06 nach dem Okay zur Probe)
- `lage.py`, `gen.py`, `pruef_netz.py`, `pruef.py` ohne Fehler (Rückgabewert 0); `pruef_bau.py` mit den bekannten offenen Befunden (F4 Gewerbe/Hafen, F8 Streifen-Messung, F12a 10, F12b Gewerbe, F12c 13 Blöcke, F14 5 Enden) – dieselben Zahlen wie der Probebau, sie stehen in der Übergabe als „vor Lieferung B beheben“.
- `welt3.py` → `dist/der-block-karte3.html` (2,6 MB, 71 Sprungpunkte). Ladetest bestanden, die neuen Sprungpunkte fotografiert (Linien sichtbar, auch aus Sicht der Figur). Sturzkarte ohne Fehler.
- Neu zum Testen: je Nutzung ein Grundstück, „Test: Grundstückslinien – gemeldeter Altstadtblock“, „… – offenes Ende (Befund)“, „… – Blockgrenze ohne Linie (Befund)“, „Test: Grundstücke – Siedlung der 30er“. Die Sonderflächen sind aus „Neu zum Testen“ heraus.
