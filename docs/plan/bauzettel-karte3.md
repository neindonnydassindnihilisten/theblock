# THE BLOCK – Bauzettel: Karte 3, fast flach (Entwurf 1, 14.11.2026, 15:17)

**Stand: zum Okay. Gebaut ist nichts.**

## Auftrag
- 13:59: „Wir generieren jetzt eine komplett neue Map, sauber, fast ohne Höhenunterschiede. Steigende und absteigende Straßen sind gut … REALISTISCHE MINISIMULATION“
- 15:12: „1. Einverstanden 2. Einverstanden 3. Ganz neu mit den neuen Infos und Erfahrungen, es wurde viel geflickt, diesmal machen wir von vorne rein alles so richtig wie möglich“
- **Damit gilt:** Kai 2–3 m über dem Wasser, Stadt höchstens 8–10 m. Steigen dürfen nur Brückenrampen, Straßen über oder unter dem Bahndamm und ein bis zwei Straßen am sanften Hang (höchstens 6 %). Straßennetz und Viertel entstehen neu.

## Der Weg: sechs Schritte, jeder einzeln zum Okay
| Schritt | Was | Du bekommst |
|---|---|---|
| 1 | **Lageplan (Makro):** Wasser und Ufer, Höhe, Bahn mit Bahnhof, Hauptstraßen, Viertel und ihre Grenzen, Lage der Story-Orte | ein beschriftetes Planbild, deine Entscheidung |
| 2 | Neuer Generator, Grundstufe: Gelände, Wasser, Kai, Bahn, Hauptstraßen, Brücken; Ausgabe so, dass die Welt sie liest | erste Spieldatei mit „Test: …“ |
| 3 | Nebenstraßen und Blöcke | Spieldatei |
| 4 | Grundstücke, dann die Häuser auf den Grundstücken | Spieldatei |
| 5 | Freiflächen, Plätze, Sonderbauten, Läden, Orte; Kesselhaus mit Mauer und Tor | Spieldatei |
| 6 | Spurnetz und Verkehr, Prüfer, Übernahme als Arbeitskarte | Spieldatei |

Danach kommt das Markierwerkzeug.

## Was diesmal anders ist
1. **Erst Stadt, dann Straße, dann Haus** (Bible 23). Nichts wird auf Gelände gelegt, das nicht dafür geformt ist (`ursachen.md` 5).
2. **Die Höhe entsteht an einem Ort.** Der Generator rechnet die fertige Höhe je Feld und alle Bauwerke, die Welt liest nur (U2). Die Formschichten der Welt (`welt_gelaende.formen`) laufen für Karte 3 nicht.
3. **Eine Wahrheit für die Lage.** Linien und Vielecke im Generator, ein einziges Rasterwerkzeug für alle Felder (F38).
4. **Jede Höhenstufe hat einen Körper:** Bordstein, Türstufe, Treppe, Kaimauer, Rampe, Widerlager (F39). Gemessen wird „Kante ohne Bauwerk“ und „Tür mehr als 0,15 m über dem Boden davor ohne Stufe“, Ziel jeweils 0.
5. **Prüfen vor dem Bauen** (F27). Die Selbstprüfung jeder Generator-Stufe steht vor ihrem Bau. Sturzkarte und Maßvergleich laufen auf jeder Spieldatei.

## Schritt 1 jetzt
- **Was:** Lageplan der ganzen Karte als Bild, je Teil ein Satz mit echtem Vorbild. Die Vorbilder sind ostdeutsche Hafenstädte, recherchiert mit Quellen.
- **Bleibt als Pflicht** (`geschichte.md`, `leitfaden.md`):
  - Bahnhof (Ankunft mit nichts)
  - Kesselhaus relativ zentral in einer alten Industriebrache, mit Garten, Mauer und einem Tor
  - Baumarkt
  - Platte (Kiezgrößen)
  - Meile mit Kneipen (ihr Revier)
  - Hafen und Fischhafen (Hafenleute)
  - Bäckerei-Filialen
  - ein Ort ohne Macht
- **Entsteht neu:** Zahl, Zuschnitt und Anordnung der Viertel, Kanal, Wall. Die Steckbriefe in `viertel.md` sind Erfahrung.
- **Bleibt technisch:** 3 m je Feld, 768 × 768 Felder (2,3 × 2,3 km), denn Motor und Prüfungen rechnen damit. Karte 2 bleibt unangetastet in `art/karte2`, Karte 3 kommt nach `art/karte3`.
- **Nicht dabei:** Code, Generator, Welt. Es gibt 0 fal-Bilder.
- **Fertig, wenn:** Du hast den Plan abgenommen oder gesagt, was anders soll. Vorher gibt es einen kurzen zweiten Prüfer mit der Frage „Sieht das in echt so aus?“.

## Risiken
- Der neue Generator ist viel Arbeit. Die Schritte 2 bis 6 dauern mehrere Sitzungen, ehrlich geschätzt schaffen wir heute Schritt 1 und vielleicht Schritt 2.
- Die Welt hat außer den Formschichten noch eigene Korrekturen (Hinterfüllung, Bruchkanten, Brückenenden in `welt_bau.py`). Ob sie bei Karte 3 stillhalten, zeigt erst Schritt 2 mit Ladetest, Sturzkarte und dem Vergleich Welt gegen Karte je Feld.
- Flach kann langweilig aussehen. Das beurteilst du im Spiel.

## Was du entscheidest
1. Okay für den Weg in sechs Schritten?
2. Okay für Schritt 1?
3. Maßstab und Größe wie Karte 2 (2,3 × 2,3 km, 3-m-Felder)?

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `uebergabe.md` (14.11., 14:00) | Leitbild, Höhen nur wo nötig, schlanker Ablauf | Grundlage |
| Antworten 15:12 | Höhen, steigende Straßen, ganz neu | Grundlage |
| `ursachen.md` U1–U4, Abschnitt 5 | Höhe an einem Ort, Erdbau im Generator | Punkte 1, 2 |
| Fehlerliste F27, F37, F38, F39 | messen vor bauen, Stufen nur an Grenzen, ein Raster, Regel braucht Bauwerk | Punkte 3–5 |
| World Creation Bible 23, 30 (Phase 2) | Makro vor Meso vor Mikro; Inhalt eines Masterplans | Schritt 1 |
| `kartenregeln.md` A1–A28, K1–K17, P1–P10 | Aufbauregeln aus echten Städten | gelten als Erfahrung; die Höhenregeln (K16, A25, Abschnitt 6, P10) werden für flach neu gefasst |
| `strassenbau.md` S1–S22, N1 | Netzregeln | bleiben; Steigungen höchstens 6 % außer Rampen |
| `geschichte.md`, `leitfaden.md`, `viertel.md` | Story-Orte, Mächte | Pflichtorte bleiben, Zuschnitt neu |
| `bauzettel-generator-neu.md` 2 | Absicht je Fläche, Grenzwerte (Stufe, Mauer, lichte Höhe) | Erfahrung; Zahlen werden für flach neu gesetzt |
| `welt_bau.py`, Weg `ERDBAU` | Die Welt liest die fertige Höhe | Schnittstelle für Schritt 2 |

## Annahmen
- **A1 – Die Welt liest fertige Höhe:** Der Weg existiert. `welt_bau.py` liest mit `ERDBAU` die Dateien `hoehe_fertig.npy`, `bauwerke.json` und `erdbau_masken.npz` und ruft `formen()` nicht auf (nachgesehen 15:17). **Nicht geprüft:** ob er mit einer ganz neuen Karte durchläuft. Das zeigt Schritt 2 mit dem Ladetest (F20).
- **A2 – 3 m je Feld fest:** nachgesehen. `welt_bau.py` bricht bei anderem Maßstab ab.
- **A3 – Karte 2 bleibt Byte-gleich:** Karte 3 hat einen eigenen Ordner und einen eigenen Generator. Geprüft wird es am Ende jedes Schritts mit der Prüfsumme von `art/karte2`.
- **A4 – So sehen ostdeutsche Hafenstädte aus:** Altstadt am Hafen, Wallanlagen, Bahnhof außerhalb des alten Kerns, Gründerzeit ringsum, Industrie an Bahn und Wasser, Platte am Rand. Das ist aus dem Gedächtnis und **nicht geprüft**. Schritt 1 belegt es mit Quellen, bevor es in den Plan geht.
- **A5 – Fast flach braucht kaum Erdbau:** Stufen entstehen fast nur an Kai, Bahndamm, Rampen und Bordsteinen. Das ist ein Schluss, **nicht gemessen**. Schritt 2 misst es.
