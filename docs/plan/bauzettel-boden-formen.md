# Bauzettel: Boden als Formen (Karte 3)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Probe „Boden als Formen“ (16.11.), aufgegangen in L3. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 16.11.2026, 16:05, Auftrag 2026-11-16-1605. Okay: „Los“ auf das Angebot von 15:58 (Bauzettel, Messung, zuerst Probe an fünf Stellen). Die Probe liegt in einer eigenen Datei: `dist/der-block-karte3-probe-formen.html`. Die Hauptspieldatei und Karte 2 sind unverändert.

## Warum
- Die Zipfel kamen aus einem Umweg (Antwort 15:56, Auftrag 2026-11-16-1556): Vieleck → Raster mit 0,5 m → Bild mit 1,5-m-Bildpunkten → Shader rät die Kante zurück. An Ecken rät er falsch.
- Jetzt wird die Form selbst gezeichnet. Jede Fläche ist ein eigener flacher Körper aus ihrem Vieleck. Die Kante im Spiel ist die Kante im Vieleck.

## Was gebaut ist (nur Probe)
| Teil | Datei | Was |
|---|---|---|
| Formen | `tools/karte3/boden_formen.py` | Vielecke (shapely) zuschneiden, Lücken füllen, in Dreiecke zerlegen, auf das Gelände legen |
| Einbau | `tools/karte3/welt3.py` | nur mit `BODEN_FORMEN=1` (dazu `BODEN_NEU=1`); fünf Sprungpunkte „Test: Formen – …“ |
| Motor | `tools/welt_motor.html` | Programm `P_FORM` und Puffer `formB`, nur wenn die Datei Formen enthält; `P_BODEN` unverändert (Farbtabelle nur als gemeinsamer Text herausgezogen) |
| Prüfung | `tools/karte3/pruef_formen.py` | vor dem Bau geschrieben; Ausgangswert, Gegenprobe |

## Regeln (Vorbild SB15, SB12)
1. Plätze zuerst, dann Grundstücke und Sonderflächen. Wo sich zwei überlappen, gilt die frühere (40 m² in der Stadt).
2. Grundstücke enden am Straßenband, so wie der Shader es zeichnet (Höhenlinie G = 0, auf 2 cm vereinfacht).
   - Überlappungen, die nirgends dicker als 0,3 m sind, bleiben. Dort gilt die gerade Grundstückskante, sonst gäbe es kleine Kerben.
   - Das betrifft 1 610 m²; der Gehweg ist dort bis 0,3 m schmaler.
3. Sonderflächen und Plätze dürfen ins Band nur weiter als 5 m von einer Fahrbahn (Fußgängerzone, Markt), wie bisher.
4. Lücken:
   - Ein schmaler Spalt unter 0,8 m zwischen zwei Flächen geht an die Nachbarfläche mit der längsten gemeinsamen Kante.
   - Ebenso eine breite Lücke auf Bauland, die weiter als 2 m vom Band liegt.
   - Was an den Markt (Pflaster) grenzt, ist Straßenraum und bleibt Gehweg (17,5 m²). Der Basketballplatz zählt wie eine Fläche.
5. Der Shader zeichnet den Boden unter den Formen als Gehweg (`boden.formcodes`, `FMAP` in `P_BODEN`). Die Spiellogik liest die Bodenart unverändert.
6. Höhe:
   - Jedes Stück liegt auf einer Ausgleichsebene des Geländes, höchstens 2,5 cm darüber.
   - Wo das Gelände unter einer Fläche mehr streut, wird sie halbiert, bis jedes Stück eben genug ist.
   - Stücke unter zwei Feldern und an Bruchkanten werden an den Dreiecken des Geländenetzes geschnitten. Dort liest das Spiel die Höhe je Ecke.
   - Grundstücksgrenzen und Markierungen liegen 3,5 cm über dem Gelände, also über den Formen.

## Messung (`pruef_formen.py`, Ausgangswert = Probe Schritt 2)
| Stelle / Prüfung | vorher | nachher |
|---|---|---|
| S1 Rathaus-Südostecke: Flächenfarbe mehr als 5 cm außerhalb des Vielecks | 0,16 m², bis 0,27 m | 0 |
| S1 Einmündung Fußgängerzone | 1,79 m², bis 0,23 m | 0 |
| S1 Markt (Grünfaden) | 2,94 m², bis 0,47 m | 0 |
| S1 steilste Fläche (7,1 %) | 0 | 0 |
| S1 Wendekreis (Nordvorstadt) | 12,21 m², bis 2,58 m | 0 |
| S2 im Vieleck eine andere Farbe (an den fünf Stellen) | bis 1,08 m² | 0 |
| G1 Dreiecke gegen Flächen: Abweichung breiter als 1 cm | – | 0 |
| G2 Flächen auf der Fahrbahn / G3 Grundstücke im Gehwegband dicker als 0,3 m | – | 0 / 0 |
| G4 Bauland ohne Fläche weiter als 2 m vom Band | – | 17,5 m², alles am Markt (Straßenraum) |
| L1 Spiellogik (Bodenart, die `typ()` liest) wie ohne Formen | – | 0 Bildpunkte anders |
| H1 Höhe der Formen über dem Gelände | – | 0,004 … 0,024 m |
| Gegenprobe: Formen des Rathauses 0,3 m verschoben, ein Bildpunkt der Bodenart geändert | – | schlägt an (S1 2,49 m², G1 81 m², L1 1) |
| Ladetest | – | bestanden |

Die Zahl „vorher“ am Wendekreis kommt vor allem aus Spalt und Lücken, die im alten Raster bis 2,6 m über das Vieleck hinaus gefüllt wurden.

## Grenzen und Risiken
- **Größe:**
  - 35 182 Dreiecke mehr (der Boden hat 1,27 Millionen).
  - Die Datei wächst von 2,7 auf 4,5 MB. Später lässt sie sich verkleinern, wenn die Dreiecke als Binärdaten gespeichert werden.
- **Flüssiges Laufen** ist hier nicht prüfbar (ohne Grafikkarte etwa 2 Bilder je Sekunde).
- **Haarrisse:** An Kanten zwischen zwei halbierten Stücken liegen die Ecken nicht immer aufeinander. Dort sind Haarrisse möglich (Gehweg scheint durch). Gesehen habe ich keine, geprüft nur an den fünf Stellen.
- **Farbe des Gehwegs:** Wo eine Fläche dünn ins Band ragt (bis 0,3 m), ist der Gehweg schmaler. Bordstein und Fahrbahn bleiben unberührt (G2 = 0).
- **Spiellogik:** Die Felder (Spiellogik, Karte mit M) sind unverändert und kommen weiter aus dem Flächenplan.
- **Kit-Modus:** Der eingekleidete Modus kennt die Formen noch nicht. Karte 3 läuft im Rohbau.

## Quellen
- `stadtbau-regeln.md` Fassung 9: SB15 (Straßenraum und Flächen, 16.11., 12:42), SB12 (Linien und Kanten aus der Regel), gelesen 16.11.
- `bauzettel-boden-flaechen.md` (Okay 12:42) und `probe-boden-1116.md` (Schritt 1 und 2, Messungen, Prüferrunden 1–3), Stand 16.11., 15:13.
- `welt_motor.html` Zeilen 61–71 (Höhe: zwei Dreiecke je Feld, Viertel an Bruchkanten), 94–99 (bodenart), 194–205 (Markierungen 0,035 m über dem Gelände), gelesen 16.11., 16:10.
- shapely 2.2 (`constrained_delaunay_triangles`, Puffern mit Gehrung), installiert nach der Paketregel vom 16.11., 14:39.

## Annahmen (vor dem Bau an den Daten geprüft)
1. **Das Gelände unter fast allen Flächen ist eben genug für ebene Stücke.**
   - Geprüft: Bei 3 579 von 3 668 Teilflächen liegt es höchstens 5 cm über der Ausgleichsebene.
   - Die übrigen werden halbiert oder am Netz geschnitten (531 Stücke).
2. **R > 0 liegt immer in G > 0** (die Fahrbahn liegt im Band). Geprüft: 0 Bildpunkte mit R > 0 und G ≤ 0.
3. **Jede Fläche hat ein Vieleck.** Geprüft: 3 582 Flächen, 3 582 Grundstücke; dazu 2 Plätze.
4. **Pflaster (21) sieht aus wie Gehweg.** Die Lücke zwischen Markt und Grundstück darf darum Gehweg bleiben. Geprüft in der Farbtabelle des Shaders (t == 21 gleich t == 2). Für den Basketballplatz (Code 20, asphaltgrau) gilt das nicht – vom Prüfer gefunden, behoben.
5. **Die Höhe in Python ist dieselbe wie im Spiel.** `welt3.hoehe` rechnet wie `hoehe()` im Motor (`welt_kanten.py`). Geprüft mit H1: die Formen liegen 0,4–2,4 cm über dem Gelände.

## Zweiter Prüfer (16.11., 17:05–17:25, vor dem Zeigen)
Ergebnis: **so nicht baureif.**

**Behoben:**
1. **Spiellogik verändert** (schwerster Befund): Die Bodenart, die `typ()` liest, war an 962 391 Bildpunkten auf Gehweg gesetzt. Damit hätten Höfe als Gehweg gegolten, und Passanten wären in die Höfe gelaufen. Jetzt bleibt die Bodenart unverändert, nur der Shader zeichnet diese Codes als Gehweg. Neue Prüfung L1 mit Gegenprobe; die Anzeige zeigt wieder „Hof“.
2. **Basketballplatz:** Die Ausnahme „am Platz bleibt Gehweg“ gilt jetzt nur für den Markt.
3. **Prüfung:** L1 ist neu, H1 hat jetzt die versprochene Grenze 0,025 m, und die Datenbefunde D1 und D2 werden mitgemessen.

**Offen. Sie liegen in den Daten, nicht im Zeichnen, und waren vorher von den Feldern verdeckt:**
1. **Vielecke über Straßenfeldern:** Grundstück 2623 am Wendekreis reicht als Höcker 3 m um die Grünecke (Bild `wendekreis_hoecker_2623.png`). Gleiche Art bei (1860–1872, 744), (1845–1854, 615), (1490–1494, 1098), (742–744, 2037).
2. **Basketballplatz:** Das Rechteck liegt nicht auf seinen Feldern. Es ragt oben und unten 0,5 m ins Grün, und links und rechts bleibt ein heller Streifen von 0,5 m (`vgl_basket.png`).
3. **Feldtreppen an Grünrändern:** An Grünrändern folgen die Vielecke den 3-m-Feldern. Der weiche Grünrand ist dort jetzt eine harte Treppe, zum Beispiel bei x 1567–1743, y 1053–1071 (693 m Kante am Grün, 537 m davon achsparallel).
4. **Spalt bis 0,8 m:** Der Spalt zwischen Grundstück und Band ist jetzt Gehweg (etwa 12 000 m², meist 0,2–0,5 m breit). Das folgt SB15, aber die Breite des Gehwegs schwankt so mit der Vereinfachung der Vielecke (bis 0,75 m).
5. **Grundstück gegen Band:** Wo sich beide mehr als 0,3 m überlappen, wird am Band geschnitten (7 268 m²). Dort folgt die Kante dem Bordsteinbogen statt der geraden Grundstücksgrenze. 11 Enden von Grundstücksgrenzen liegen bis 1,31 m im Gehweg.
6. **Grenzwerte ohne Quelle:** 0,3 m (DUENN), 0,8 m (SPALT) und 2 m (STRASSE_NAH) sind übernommen oder technisch, ein Vorbild haben sie nicht.

**Ursache von 1–5:** Die Vielecke in `flaechen.py` sind aus den 3-m-Feldern zurückgerechnet und bis 0,75 m vereinfacht. Das ist derselbe Rückwärtsweg wie beim Zeichnen, nur eine Stufe früher.
**Vorschlag:** ein eigener Bauzettel „Vielecke aus der Geometrie“. Der Block ist genau die Fläche zwischen den Straßenbändern (shapely), Grün- und Wasserränder sind Linien, Plätze liegen auf ihren Feldern, und die Teilung schneidet diese Vielecke. Danach passen Formen und Band ohne Regeln wie DUENN und SPALT zusammen.

## Nach der Abnahme (nicht Teil der Probe)
- Schalter dauerhaft und Hauptspieldatei neu bauen.
- Felder der Spiellogik aus den Vielecken ableiten.
- Den alten Weg über das feine Raster (`boden_fein.glaetten`) entfernen, nur nach Rückfrage.
