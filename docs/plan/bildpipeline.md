# Bild-Pipeline – wie wir generieren, damit später wenig neu gemacht werden muss

Fassung 3 · 12.11.2026, 17:15 · Anlass: Fragen des Projektinhabers 16:04 („Greenscreen … zukunftsorientierter Arbeitsprozess … so wenig wie möglich neu generieren“), 16:07 (Originale sichern), 16:20 („3. Ja“ zu Hintergrund-Test und Gliederpuppen-Probe).

## 1. Originale sichern (Pflicht)
- Jedes fal-Bild: Link sofort in `urls.json` des Ordners. Danach `python3 tools/originale.py` → `docs/plan/originale.json`, `tools/originale-laden.sh`, `tools/Originale laden.command`.
- Die `.command`-Datei liegt im verbundenen Ordner „Generierte Visuals“ des Projektinhabers; Doppelklick lädt alle Originale in voller Auflösung dorthin (läuft auf seinem Rechner; aus der Arbeitsumgebung ist der Download gesperrt).
- **Grenze:** Im Projekt selbst liegen bis dahin nur 768-Pixel-Vorschauen. Sobald die Originale im Ordner sind, werden Spielbilder daraus neu geschnitten.
- Abgenommene Stilvorlagen zusätzlich in der fal-Bibliothek ablegen (ob das Links dauerhaft hält, ist ungeprüft).

## 2. Hintergrund: transparent direkt vom Modell
Test am 12.11. mit dem Blatt `gehen_seite` (vier Figuren), fünf Verfahren, Werkzeug `python3 tools/hintergrund_test.py`, Bilder und Messwerte in `art/probe/hintergrund/` (`vergleich.png`, `messwerte.json`).

| Verfahren | Ergebnis |
|---|---|
| Papier + Freistellen (bisher) | Krümel und Papierreste an Haaren und Händen, eingeschlossene Flächen bleiben zu (im Test mit einer einfachen Fassung des Freistellers; der Editor-Freisteller ist besser, braucht aber Sonderregeln) |
| **Transparent vom Modell** (`background: transparent`) | **sauber, weiche Kanten, einzelne Haare, kein Farbsaum, Papierkörnung in der Figur bleibt – Sieger** |
| Magenta | Lage gut, aber deutlicher Farbsaum (Messwert 85 von 255 am Rand) |
| Greenscreen | wie Magenta, Saum 67 |
| Papier + Schwarz (Differenz) | scheitert: das Modell zeichnet beim zweiten Durchlauf nicht pixelgleich (Abweichung 14–18 von 255), viele Löcher |

**Regel ab jetzt:** Figuren, Gegenstände, Fahrzeuge und alles, was freigestellt wird, mit `background: 'transparent'`, `output_format: 'png'` erzeugen. Papier nur noch für Vollbilder (Stilvorlagen, Fassaden, Böden).
**Grenzen des Tests:** ein Blatt, beurteilt an 768-Pixel-Vorschauen (die Vorschau behält die Transparenz); an den Originalen gegenprüfen, sobald sie da sind.

## 3. Animation: Gliederpuppe statt Einzelbilder
- **Verfahren:** EIN Bild je Figur und Ansicht – die Figur ruhig stehend ohne Arm, der Arm daneben, transparent (`python3 tools/prompt.py glieder2`). `python3 tools/glieder.py` zerlegt sie an Hals, Hüfte, Knie, Knöchel, Schulter, Ellbogen in sieben Teile mit runden Laschen und schreibt `art/probe/glieder/atlas.png` + `rig.json` (Maße in Metern). Der Motor bewegt die Teile über Winkel (`puppe()` und `GANG` in `tools/probe_motor.html`): Stehen, Gehen, Rennen aus demselben Bild; die abgewandten Glieder sind dieselben Teile, dunkler.
- **Fehlversuch v1:** Einzelteile vom Modell zeichnen lassen („Bastelbogen“) – Rumpf kam von vorn, Maßstäbe uneinheitlich, Schnittflächen wie Stümpfe (`art/probe/glieder/glieder_v1.webp`). Deshalb: ganze Figur erzeugen, im Werkzeug zerlegen.
- **Probe im Spiel:** Raucher in der Seitenansicht (Third Person), Taste **G** schaltet zwischen Gliederpuppe und den vier gezeichneten Gehphasen. Vergleich `art/probe/glieder/vergleich_gehen.png`.
- **Grenzen:** nur Seitenansicht und nur der Raucher; von vorn und hinten weiter gezeichnete Phasen; Bewegungswerte grob (Rennen sieht steif aus); die neue Seitenfigur ist etwas anders gezeichnet als die Editor-Figur – beim Wechsel der Ansicht springt das Aussehen; Kleidung aus dem Charaktereditor ist noch nicht mit der Gliederpuppe verbunden (offene Entwurfsfrage: Teile je Glied statt je Ansicht).

## 4. Weitere Grundsätze
- Feste Schablone: gleiche Bildgröße, Maßstab, Fußlinie je Bildart.
- Ableiten statt neu erzeugen: Draufsichten aus einer abgenommenen Draufsicht (Lehre 16:05), Farb-, Dreck- und Nachtvarianten per Code.
- Baukasten statt Einzelfiguren (Charaktereditor).
- Jeder Baustein steht in `tools/prompt.py`; kein Bildauftrag ohne Baustein.

## 5. Stand 16:50 und Plan „System steht"
Rückmeldung 16:39: „Wow, viel besser, Das sieht schon nach Animation aus … Die Armtexturen glitchen teilweise in den Oberkörper von der Seite … 3. Ne, wenn erstmal System verbessern, bevor wir unnötig viel Zeit und Energie verlieren."
- **Gliederpuppe ist die Richtung.** Arm-Fehler behoben: Die Teile lagen in einer Ebene und flimmerten auf der echten Grafikkarte ineinander; jetzt liegt jede Lage 4 mm näher an der Kamera. (Im Software-Renderer der Tests nicht sichtbar – braucht den Blick des Projektinhabers.)
- **Originale gesichert:** 492 Dateien, 1,3 GB, keiner fehlte (auch die Links vom 08.11. lebten noch). Das Skript prüft jetzt vorab, was da ist.
- **Erkenntnis Auflösung:** Die Originale sind 1024 × 1536 bzw. 1536 × 1024 – nur doppelt so groß wie die Vorschauen. Das Modell kann deutlich größer; für Bilder, die nah gesehen werden (Figuren, Hände, Fassaden), künftig größere Vorlagen erzeugen (Kosten vorher klären).

Vorschlag, wann das System „steht" (Reihenfolge, noch nicht entschieden):
1. **Originale im Bau:** Werkzeuge lesen die Originale aus dem verbundenen Ordner statt der Vorschauen (doppelte Schärfe). Pixel-Schwellen in den Werkzeugen müssen dafür auf Maße relativ zur Bildgröße umgestellt werden.
2. **Gliederpuppe allgemein:** Datenformat für beliebige Figuren und drei Ansichten (Seite, vorn, hinten), Bewegungen als Tabelle (stehen, gehen, rennen, rauchen, schlagen), Passanten nutzen dasselbe.
3. **Charaktereditor ↔ Gliederpuppe:** Kleidung und Köpfe als Teile je Glied, damit jede Editor-Figur automatisch animiert ist. Größter Umbau, braucht Entwurfsentscheidungen.
4. **Automatische Prüfung nach dem Generieren:** Blickrichtung, Zahl der Teile, Gelenke plausibel, Transparenz vorhanden.
5. **Größe der Vorlagen** festlegen (siehe oben).

## 6. Nachtrag 17:15
- Gliederpuppe jetzt in drei Ansichten mit Bewegungs-Set (siehe `probe-strasse.md`). Punkt 2 des Plans ist damit für den Raucher in erster Stufe da; Passanten nutzen es noch nicht.
- **Transparenz ist nicht immer sauber:** bei Bearbeitungen eines transparenten Bildes und bei Blättern mit mehreren Kleinteilen kam schwarzer Grund oder ein Schleier. Regel ergänzt: nach jedem Bild die Alpha-Verteilung prüfen (`Anteil halbtransparent`, Ecken), Werkzeuge säubern Randstücke.
- **Gezeichnet vor Code** (Wunsch 17:04): Dinge im Bild (Kippe, Asche) als gezeichnete Stufen und Einzelbilder; der Code wählt nur aus und bewegt. Effekte (Glut, Rauch) kommen als eigene Schicht später.
- **Eigene Zeichnungen je Ansicht** (Wunsch 17:07): Arme mit Schultern links und rechts je Ansicht, nicht spiegeln. Geplantes Verfahren: der armlosen Figur die Arme anzeichnen lassen und die Differenz als Teil nehmen (wie „Anziehen“ im Editor). Zwei Aufträge dazu wurden vom Modell abgelehnt; neuer Wortlaut nötig.
- **Dreidimensionale Deko** (Frage 16:54): ja – Bäume als gekreuzte Tafeln oder Stamm + Kronenschichten, Möbel als gefaltete Kisten wie die Autos (Profil-Faltung). Kommt nach dem Raucher.
