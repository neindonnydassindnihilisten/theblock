# THE BLOCK – Straßenbau-Regeln für den Kartengenerator (Fassung 4, 12.11.2026)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Die Klassen und die Regeln S1–S22 gelten weiter; der Netz-Prüfer von Karte 3 (`tools/karte3/pruef_netz.py`) misst S1, S3–S6 und S10 mit eigenen Maßen in Metern. **An Karte 2 hängen:** Abschnitte 3b und 4b (Stand und Entstehung des Nebennetzes im alten Generator), die Steigungsregeln für den Hang (Karte 3 ist fast flach), Werkzeugnamen `stadtgen.py`/`stadt_pruef.py`. Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

Fassung 4 fasst S8 genau (Ampeln nur an echten Hauptkreuzungen, Regelung und Grünzeit stehen in der Karte) und trägt N1 als umgesetzt ein. Fassung 3 ergänzte S5b, S6b und Abschnitt 4b (Nebennetz durch Teilen). Fassung 2 ersetzte Entwurf 1 vollständig. Neu darin: echte Höhe, Steigung nach Klasse, Wegknoten (N1), Messwerte aus den Original-Kartendaten, Werkzeugnamen. Gehört zu `the-block-kartenregeln.md` (K13), `the-block-verbindungen-karte2.md`, `the-block-verkehr.md`.

Regel: **Lagepläne kommen aus dem Generator (`tools/stadtgen.py`) und laufen durch Prüfer (`tools/stadt_pruef.py`) und Verkehrssimulation, bevor sie gezeigt werden.**

## 1. Grundsatz: Das Netz ist ein Graph
Der Generator baut das Straßennetz zuerst als **Knoten und Kanten** und leitet daraus Flächen, Blöcke und Häuser ab.

**Zwei Arten von Knoten (nicht verwechseln):**
- **Kreuzungsknoten:** wo sich Straßen treffen. Für sie gelten S3–S9.
- **Wegknoten:** Stützpunkte entlang jeder Kante für Verkehr und Wegsuche, mit eigener Höhe. Für sie gilt N1.

**Angaben je Kante:** Klasse, Spuren je Richtung, Einbahn, Parkstreifen links/rechts, Gehwegbreite, Radweg, Busspur, Gleis, Tempo, Mittelstreifen, Untergrund, feste Nummer.
**Angaben je Kreuzungsknoten:** Art (Kreuzung, Einmündung, Platz, Kreisverkehr, Wendestelle, Ausfahrt), Regelung (Ampel mit Phasen, Vorfahrt, rechts vor links), Abbiegespuren, Übergänge, feste Nummer.
**Angaben je Wegknoten:** Lage, **Höhe in Metern**, Breite, Tempoklasse, Spuren, Bauwerk (ebenerdig, Brücke, Unterführung, Damm).

## 2. Klassen und Querschnitt (1 Feld = 3 m)

| Klasse | Fahrbahn | Dazu | Tempo | Größte Steigung | Beispiel |
|---|---|---|---|---|---|
| Schnellstraße | 2 + 2, Mittelstreifen (5 Felder) | kein Parken, keine Häuser direkt | schnell | 6 % | Stadtring |
| Hauptstraße | 2 + 2 oder 1 + 1 mit Abbiegespur (4 Felder) | Parken, Gehweg 2, Platz für Radweg | haupt | 8 % | Meile, Achsen, Kaistraße |
| Sammelstraße | 1 + 1 (2 Felder) | Parken beidseitig, Gehweg 1–2 | strasse | 12 % | Raster zwischen den Achsen |
| Wohnstraße | 1 + 1 schmal (2 Felder) | Parken einseitig, Gehweg 1 | strasse | 15 % | innerhalb der Blöcke |
| Steilstück | wie Wohnstraße, kurz | kein Parken | langsam | 22 %, höchstens 60 m lang | Hang zur Platte |
| Gasse | 1 Spur, Einbahn | kein Parken | gasse | 15 % | alter Kern |
| Weg, Treppe | kein Autoverkehr | Fußgänger, Fahrräder | – | Treppe ab 22 % | Platte, Feld, Ufer, Hang |

**Zielverteilung der Spuren** (Messung an den Originaldaten von GTA 3: 44 % 1 + 1, 28 % 2 + 2, 27 % Einbahn): bei uns 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn. Prüfregel S19.

## 3. Regeln

| Nr. | Regel | Zahl | Test |
|---|---|---|---|
| S1 | **Jede Straße endet an einer Straße, einer Wendestelle oder einer Ausfahrt.** Keine Stummel. | – | Knoten mit einem Arm sind Wendestelle oder Ausfahrt |
| S2 | **Die Schnellstraße schließt nur an Hauptstraßen an.** (Seit V77 gilt die Klassenregel nur noch für die Schnellstraße; eine Wohnstraße darf in eine Hauptstraße münden.) | Schnellstraße nur an Hauptstraße | Klassen je Knoten |
| S3 | **Rechte Winkel am Knoten.** Schräge Straßen schwenken auf dem letzten Stück ein. | 75° bis 105° | Winkel je Arm |
| S4 | **Höchstens vier Arme.** Mehr wird Platz oder Kreisverkehr. | ≤ 4 | zählen |
| S5 | **Genau gegenüber oder deutlich versetzt.** | Versatz 0 oder ≥ 14 Felder | Abstand |
| S6 | **Abstand zwischen Kreuzungsknoten nach Klasse.** | Hauptstraße ≥ 24 Felder (72 m), Sammelstraße ≥ 18, Wohnstraße und Gasse ≥ 14; im alten Kern überall 14. (Seit V77 angepasst: Bei 30 Feldern passte in keine Masche des Gerüsts eine Seitenstraße.) | Kantenlängen |
| S6b | **Einmündungen von Wohnstraßen und Gassen** dürfen an Haupt- und Sammelstraßen dichter liegen als Kreuzungen des Gerüsts (Altbauviertel haben alle 50 bis 70 m eine Seitenstraße). | ≥ 16 Felder (48 m), im alten Kern ≥ 14 | Abstand der Einmündungen je Straße |
| S5b | **Genau gegenüber wird zur Kreuzung.** Trifft eine Nebenstraße auf eine Stelle, an der gegenüber schon eine einmündet, rastet sie dort ein. | Versatz unter 2,6 Feldern wird 0; höchstens vier Arme (S4) | Arme je Knoten |
| S7 | **Viertelgrenzen sind Hauptstraßen und nehmen die Raster als Einmündungen auf.** | – | an Grenzstraßen überwiegend drei Arme |
| S8 | **Regelung nach Klasse.** Haupt × Haupt (mindestens drei Hauptstraßen-Arme): Ampel. Sammelstraße kreuzt Hauptstraße (vier Arme): Ampel. Sammel- oder Wohnstraße mündet nur ein: Vorfahrt für die Hauptstraße, keine Ampel. Wohn × Wohn: rechts vor links. Platz: Kreisverkehr oder Ampel. **Die Regelung steht in der Karte und gilt im Spiel** (`netz.regeln_gelten`); das Spiel setzt keine eigenen Ampeln mehr. Ampelknoten tragen die Grünzeit je Achse (`gruen`, Sekunden: stärkere Achse 10, schwächere 6, gleich stark 8). Fassung vom 12.11.: vorher 47 Ampeln laut Karte und 88 im Spiel, jetzt 22. | – | Regelung gesetzt; Zahl der Ampeln |
| S9 | **Platz für Linksabbieger** an Haupt × Haupt. | Aufweitung 1 Feld auf 8 Felder Länge | Breite am Knoten |
| S10 | **Parallelstraßen halten Abstand.** | ≥ 12 Felder, außer Marktgassen an der Meile | Abstand |
| S11 | **Einbahn-Gassen kommen paarweise.** | – | jede Kante in beide Richtungen über das Netz erreichbar |
| S12 | **Jedes Haus liegt an einer befahrbaren Kante oder einem Weg,** jeder Hof hat eine Zufahrt. | – | Erreichbarkeit |
| S12b | **Kein Haus, kein Damm, keine Stütze auf der Fahrbahn.** | 0 | Überlagerung Haus-Vielecke × Fahrspuren |
| S13 | **Fußgänger queren sicher:** an jeder Ampel, an jeder Haltestelle, auf Hauptstraßen mit Mittelinsel. | Übergang höchstens 7 Felder von der Haltestelle | Abstand |
| S14 | **Haltestellen liegen hinter dem Knoten,** in einer Bucht. | – | Lage |
| S15 | **Über- und Unterführungen haben echte Höhe.** Rampenlänge ergibt sich aus der Steigung der Klasse. | lichte Höhe ≥ 4,5 m über Fahrbahn, ≥ 2,5 m über Gehweg | H5 |
| S16 | **Kurven haben einen Mindestradius nach Klasse.** | Schnell ≥ 30, Haupt ≥ 15, sonst ≥ 6 Felder | Radius |
| S17 | **Das Netz hängt zusammen und hat Ringe.** | jedes Viertel ≥ 2 Zufahrten | Graph |
| S18 | **Simulation vor Abnahme.** Jedes Netz läuft 10 Minuten ohne Bild an 5 Stellen, dazu durch jede Durchfahrt. | kein Dauerstau, kein Auto auf dem Gehweg, entfernte Autos unter Grenzwert | `test/verkehr-diag.cjs`, `test/unterfuehrung.cjs` |
| S19 | **Spurverteilung im Sollbereich.** | siehe Abschnitt 2 | Anteile nach Kantenlänge |
| S20 | **Steigung nach Klasse.** Wo das Gelände steiler ist, läuft die Straße schräg zum Hang, wird Steilstück oder Treppe. | Tabelle Abschnitt 2 | Höhe benachbarter Wegknoten (= H2) |
| S21 | **Kuppen und Senken sind ausgerundet,** kein Knick im Längsschnitt. | Steigungswechsel höchstens 6 Prozentpunkte je Wegknoten | Längsschnitt |
| S22 | **Kreuzungen liegen eben.** | Gefälle in der Kreuzungsfläche ≤ 4 % | Höhen der Arme am Knoten |
| N1 | **Wegknoten alle 4–5 Felder** (12–15 m) entlang jeder Kante, zusätzlich an jedem Höhen- oder Richtungswechsel. | Abstand 3–6 Felder | Abstände je Kante. Seit 12.11. im Generator: Profil je Kante alle 4 Felder (`netz.kanten[].z`), Prüfer N1 |

## 3b. Stand der Regeln S11, S19, S21, S22 (12.11., 3:52)
- **S11, S19 Einbahnstraßen:** gebaut und im Prüfer. 18 % der Netzlänge, alles erreichbar, Rückweg höchstens 215 Felder. Einzelheiten in `the-block-verkehr.md`, Abschnitt Einbahnstraßen.
- **S21 Ausrundung, S22 ebene Kreuzungen:** im Prüfer. Der Generator gleicht alle Längsschnitte gemeinsam aus (`_ausgleichen` in `tools/stadtgen.py`): alle Arme eines Knotens enden auf derselben Höhe, die ersten 12 m jedes Arms sind höchstens 4 % steil, der Steigungswechsel je Wegknoten ist höchstens 6 Punkte. Vorher waren 23 von 212 Kreuzungen zu steil (bis 18 %).
- **Folge:** Die Fahrbahn weicht an 10 Abschnitten mehr als 1 m vom Gelände ab, an zwei Wohnstraßen am Kanalhang bis 3,2 m. Dort braucht es im Motor Böschung oder Stützmauer.

## 4. Herkunft der Zahlen
- Eigene Messungen am Verkehrssystem (Kreuzungsabstände, Winkel, Arme, Stummel).
- Original-Kartendaten: Wegknoten-Abstand GTA 3 15 m, Vice City 10,7 m, San Andreas 11,6 m; Straßenstücke in festen Längen (5, 10, 20, 50 m); Spurverteilung; Straßenhöhe 0–80 m in Plateaus.
- Deutsche Richtlinien für Stadtstraßen (RASt 06): Grundsätze und Größenordnungen **aus dem Gedächtnis**, Steigungswerte ebenso; vor dem Festschreiben nachprüfen.
- Fachaufsatz zur Verkehrssicherheit (Uni Wuppertal): Kreisverkehre sicherer als Ampeln; Linksabbieger brauchen eigene Phase; Übergänge an Haltestellen; Gehwege mindestens 2,10 m; Fahrbahn 6,50 m für Busbegegnung.
- Die Steilstück-Grenze 22 % ist eine Setzung für das Spiel (echte Städte gehen selten über 15–18 %); wird im Fahrtest geprüft.

## 4b. Wie das Nebennetz entsteht (seit 12.11.2026, Karte 2)
Jede Fläche zwischen den Gerüststraßen wird so lange quer zu ihrer längeren Seite geteilt, bis die Blöcke ihre Zielgröße haben (`nebennetz2` in `tools/stadtgen.py`). Jede Teilung ist eine Straße von Rand zu Rand. Daraus folgt: jede Nebenstraße ist angeschlossen (S1), es entstehen überwiegend Einmündungen (S7), und die Blockgrößen streuen (Zielmaß je Fläche ± 20 %, Entscheidung „Mischung"). Lagen über 22 % Steigung bleiben frei (S20). Das frühere Linienraster ließ auf der größeren Karte ganze Flächen leer und gilt nur noch für Karte 1.

Zielmaße je Fläche (Abstand der Straßen = Block + Straße, in Feldern): Altbau 38–44 × 22; kleinteilig 28–30 × 22; alter Kern 24 × 20.

## 5. Reihenfolge
1. Generator: Gelände → Kanten (Strom, Kanal, Bahn, Wall, Achsen, Meile, Schräge, Hangkante) → Hauptnetz → Nebennetz → Wegknoten mit Höhe.
2. Prüfer: S1–S22, N1.
3. Simulation (S18).
4. Erst dann: Plan zeigen.

## Quelle
- „Verkehrssicherheit und Stadtstraßengestaltung", Uni Wuppertal: https://svpt.uni-wuppertal.de/fileadmin/bauing/svpt/Publikationen/Verkehrssicherheit_Stadtstrassengestaltung.pdf
