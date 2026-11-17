# Probe: Boden aus den Flächen (SB15), 16.11.2026, 12:51–14:13

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Probe vom 16.11., aufgegangen in L3. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Aufträge 2026-11-16-1251 („Lets try, wir können ja immer zurück“) und 1300 („mach ruhig weiter mit dem neubau“). Bauzettel: `bauzettel-boden-flaechen.md`.

**Probe-Datei:** `dist/der-block-karte3-probe-boden.html` (2,7 MB).

**Hauptspieldatei** `dist/der-block-karte3.html`: **unverändert** (Byte-Vergleich). Zurück geht jederzeit, denn die Probe ist nur ein Schalter (`BODEN_NEU=1` beim Bau mit `welt3.py`).

## Was gebaut ist
1. **Flächen als Vielecke** (`flaechen.py`, in `karte.json` unter `flaechen`; die Felder sind unverändert).
   - Jedes Grundstück trägt die Vielecke der Teilung.
   - Blöcke mit nur einem Grundstück tragen ihren Umriss bis zur Gehwegkante.
   - Sonderflächen sind ein Rechteck: an Straßenseiten die gerade Grundfläche, an Nachbar- und Platzseiten die Feldkante.
2. **Feine Karte** (`boden_fein.baue`, 0,5 m). Plätze werden zuerst gefüllt, dann Sonderflächen und Grundstücke.
   - **Spalt bis 0,8 m** zwischen Grundstück und Gehwegband gehört zum Grundstück, weil sein Umriss bis 0,75 m vereinfacht ist. Grundstücke enden am Band; ihre Kante ist die glatte Bandkante wie heute.
   - **Breiterer Keil** an der Straße (bis 2 m) wird Gehweg; das ist der Rathaus-Fall.
   - **Lücken im Block** (18 m²) bekommen die nächste Fläche.
   - **Sonderflächen und Plätze** haben gerade Kanten. Ins Gehwegband dürfen sie nur, wo die Fahrbahn mehr als 5 m entfernt ist (Fußgängerzone, Markt). Sonst bestimmt die Straße die Gehwegbreite.
3. **Glatte Kante ohne neue Bildkarte** (`boden_fein.glaetten`).
   - Das Gehwegfeld G wird an Keilen und Sonderflächen neu gerechnet. Wo die Vieleckkante die Kante ist (bis 0,3 m wie das Raster), gilt ihr genauer Abstand.
   - Der Shader liest das Feld wie bisher weich, deshalb bleibt die Kante glatt.
   - Die Bodenart an Rändern ist die der nächsten Fläche, im Straßenraum nie eine geerbte Farbe.
   - **Kein Shader geändert,** Karte 2 ist unberührt.
4. **Prüfung** `tools/karte3/pruef_boden.py` (N0–N3b, vor dem Bau geschrieben).
   - Sie rechnet den Boden so nach, wie der Shader ihn zeichnet.
   - Die Straßenseiten der Sonderflächen tastet sie fein ab (0,02 m).
   - Gegenproben: Rathaus um 2 m verschoben → N3 schlägt an; um 0,3 m → N3b schlägt an.

## Messung (Spieldatei heute → Probe, Stand 14:13)

| Prüfung | heute | Probe |
|---|---|---|
| N1 Nähte: Flächenfarbe, wo keine Fläche ist (mehr als 0,5 m daneben) | 1 265 m² | 1 m² |
| N3b Rathaus: Abweichung der Ostkante von der Geraden (fein) | bis 2,0 m (Zipfel, Beule) | 0,10 m (Südostecke); zweiter Prüfer: y 1613–1657 auf 0,02 m genau |
| N3 alle acht Sonderflächen: Rot weiter als erlaubt über der Grundfläche | – | 0 |
| N2 Flächen auf dem Gehwegband | – | 5 m² |
| N2b Kerben (Gehweg in einer Fläche) | – | 37,5 m², Stücke bis 8 m² |
| N2 Keile, die Gehweg werden | – | 1 340 m², höchstens 1,5 m breit |
| N2 Flächen unter der Fahrbahn (Wendekreise; die Fahrbahn gewinnt, der Gehwegring bleibt) | – | 684 m² |
| N0 Vielecke: Lücke / doppelt | – | 18 m² / 113 m² |
| N0 Felder, deren Grundstück vom Vieleck abweicht | – | 2 531 von 233 704 (1,1 %) |
| Bauprüfung, Ladetest, Hauptspieldatei | – | unverändert, bestanden, Byte-gleich |

## Bilder (`art/karte3/probe-boden-1116/`, links heute, rechts Probe)
- **Rathaus** (`vgl_rathaus.png`, `nah_rathaus.png`): gerade Ostkante, der Keil ist Gehweg, kein Zipfel. An der Südostecke bleibt ein Rest unter 0,1 m.
- **Markt:** Die Ränder gehen ohne Linie in den Gehweg über. Der beige und der helle Streifen sind weg.
- **Schräge Straße, Kaserne, Fabrik, Wendekreis** (`uebersicht4.png`):
  - Die Gehwegkanten sind wie heute und glatt.
  - Die Kreuzungsecken der Kaserne sind Rechteckecken.
  - An der Fabrik folgt die rote Fläche der Kurve, der Gehweg bleibt gleich breit.

## Grenzen
- Die Felder für die Spiellogik kommen weiter aus dem Flächenplan, nicht aus den Vielecken (1,1 % Abweichung). Abgeleitet werden sie erst nach deiner Abnahme.
- Grünränder sind wie heute (weich aus den Feldern).
- Flüssiges Laufen ist hier nicht prüfbar (ohne Grafikkarte etwa 2 Bilder je Sekunde).

## Zweiter Prüfer (vor dem Zeigen, zwei Runden, 13:55 und 14:10)
**Runde 1 fand Fehler, alle behoben:**
- Nasen an den Gehwegkanten
- zu schmaler Gehweg vor Sonderflächen
- Rathauskante, die bis 0,3 m schwankte
- eine Prüfung, die zu grob maß und sich teils selbst prüfte, mit einer Gegenprobe nur für 2 m
- globaler Zustand im Code

**Runde 2 bestätigt:** Gründerstraße und Kaserne ohne Nasen, Gehwegbreite nach der Straße, Rathaus-Ostkante auf 0,02 m genau.

**Offen nach Runde 2:**
1. **Rathaus-Nordostecke:** Über 2 m (y 1611–1613) läuft die Kante bis 0,3 m schräg nach außen. Das Nachbargrundstück im Norden steht 0,64 m vor die Rathausflucht, weil sein Spalt zum Band gefüllt wird. Dort gibt es eine 0,16 m breite Ecke in Nachbarfarbe.
2. **Wendekreis am Hafen:** kleine Kerbe links am Ring, schon heute vorhanden. Die Ursache liegt nicht in `boden_fein`; nicht untersucht.
3. **Keile über 0,8 m:** Dort weicht die Kante mehr als 0,3 m von der Vieleckkante ab. Dann gilt das 0,5-m-Raster, und die Kante kann treppig werden. Die Logik ist nachgewiesen, an Bildern nicht geprüft.
4. **Sonderflächen an Straßen mit Fahrbahn:** Ihre Kante ist die Bandkante, bis 0,92 m vom Rechteck entfernt (Bordsteinbogen). In echt wäre die Grenze gerade; das Rechteck in den Daten ist dort zu groß (`netz.sonder_seiten`).
5. **Ecken:** Grundstücke haben gerundete Ecken, Sonderflächen eckige. Das ist eine Frage an den Projektinhaber.
6. **Kleinigkeiten im Code:**
   - Die harte Bodenart kommt aus 9 Teilpunkten; bis 1,5 m Farbe an Rändern ist möglich, aber nur, wo G ≤ 0.
   - Plätze sind in `_kanten_abstand` immer dabei. Das ist gewollt, weil auch Plätze eigene Kanten haben.

## Schritt 2 (Auftrag 2026-11-16-1439, Okay 14:39 „Einverstanden mit allem“; Stand 15:13)
Gemeldet am 14:21: drei Zipfel (Grünstreifen am Markt oben und unten, Rathaus-Südostecke, Grundstücksecke an der Einmündung der Fußgängerzone).

| Stelle | Ursache (nachgewiesen) | Stand |
|---|---|---|
| **Grünstreifen am Markt** (x ≈ 1179–1181, y 1700–1706) | Zwischen Sonderfläche und Gehweg blieb ein Faden bis 0,8 m ohne Fläche; er erbte die Grünfarbe der Straßenfelder (T = 2). | **behoben:** neue Regel „Faden“ in `boden_fein.baue` (Zeile 70): Fäden ≤ 0,8 m zwischen Gehweg und Sonderfläche werden Gehweg – **nur auf Straßenfeldern** (T 1 oder 2). Echtes Grün (T = 3, z. B. 1179/1736), Bahn und Wasser bleiben (Bild `schritt2_echtes_gruen_bleibt.png`). |
| **Rathaus-Südostecke** | Rot ragt 0,4 × 0,8 m über das Vieleck (x bis 1159,5, y 1658,2–1659). Das Gehwegfeld G liegt auf 1,5-m-Bildpunkten und wird im Shader linear gemischt; an einer Ecke rundet es dadurch ab. Die harte Bodenart nimmt die Farbe aus 9 Teilpunkten (`boden_fein.glaetten`, Zeilen 118–121). | **offen:** Grenze der 1,5-m-Auflösung. |
| **Grundstück an der Einmündung** (1179/1662) | Das Gehwegfeld wird an der Marktkante abgeschnitten (`glaetten`, Zeilen 115–116, `aussen`). Den Keil füllt die harte Bodenart mit der Grundstücksfarbe bis 0,9 m über die Kante (y 1663,0). In der feinen Karte ist er Gehweg. | **offen:** dieselbe Grenze. |

**Warum die zwei Reste nicht geflickt sind:**
- Beide kommen aus derselben Ursache: Das Gehwegfeld ist 1,5 m fein, die Flächen sind 0,5 m fein.
- Ein weiterer Flicken an `glaetten` wäre der dritte an dieser Stelle (Drei-Flicken-Grenze).
- Die saubere Lösung ist ein feineres Gehwegfeld (0,75 m oder 0,5 m). Dafür muss der Shader geändert werden, den Karte 2 mitbenutzt. Das geht nur mit einem eigenen Bauzettel und deinem Okay.

**Messung nach Schritt 2:**
- `pruef_boden.py`: ERGEBNIS ok. Nähte 1 m² (heute 1 265 m²).
- Ladetest ok.
- Hauptspieldatei unverändert.

**Bilder** (`art/karte3/probe-boden-1116/`):
- `schritt2_vorher_drei_stellen.png`: die drei Stellen vor der Einschränkung.
- `schritt2_markt_faden_weg.png`: der Markt danach.
- `schritt2_echtes_gruen_bleibt.png`: echtes Grün an der Ecke bleibt.

**Zweiter Prüfer, Runde 3 (15:05):**
- Er fand die Faden-Regel zu breit. Sie hätte auch echtes Grün, Bahn und Wasser bis 1,6 m in Gehweg verwandelt. Das ist behoben: Die Regel gilt jetzt nur auf Straßenfeldern.
- Die beiden Reste hat er bis zur Zeile nachgewiesen (siehe Tabelle).
