# THE BLOCK – Bauzettel: Karte 3, Schritt 3 – Nebenstraßen und Blöcke (Entwurf 1, 14.11.2026, 18:02)

**Stand: zum Okay. Gebaut ist nichts.** Gehört zu `bauzettel-karte3.md` (Weg in sechs Schritten).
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
