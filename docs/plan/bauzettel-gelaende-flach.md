# THE BLOCK – Bauzettel: Flaches Gelände mit einer echten Kante (Entwurf 1, 14.11.2026, 10:22)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Flaches Gelände mit einer Kante (14.11.) – Vorstufe von Karte 3. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Stand: zum Okay. Gebaut ist nichts davon.**

## Auftrag
- „Wir sollten vielleicht nur wenige Höhenunterschiede haben, aber diese realistisch gestalten. Das würde vielleicht diesen ganzen bullshit beheben.“ (10:10)
- Entschieden 10:17: Variante **B**, flach mit einer echten Kante.
- Gilt anstelle von Bauzettel B (Generator). Dessen Ebenen sind zurückgebaut, siehe F37.

## 1. Was sich ändert

Nur die Beschreibung des Geländes im Generator (`tools/stadt_derblock2.py`, `CFG['gelaende']`). Lage, Viertel, Straßen-Gerüst, Häuser und Läden bleiben, wie sie sind.

| | heute | neu (Vorschlag) |
|---|---|---|
| Strom und Hafen | Wasser 0 m, Land ab 1 m | gleich; Kai 1,5 bis 2 m |
| Stadt von Süd nach Nord | steigt von 1 auf 23 m | steigt von 2 auf etwa 8 m (unter 1 % im Mittel) |
| Kanal und Wallgraben | in Tälern von 58 Feldern Breite (174 m), Sohle 2 m | **keine Täler mehr**: Ufermauer, wenig Böschung |
| Buckel im Gelände | Hub 1,6 m | 0,4 m |
| Hang zur Platte | 23 m → 34 m, dazu das Gefälle darunter | **die eine echte Kante:** 8 m → 20 m, etwa 12 m Höhe, mit Treppen, Steilstücken und Serpentine; Form wie heute |
| Platte | 34 bis 36 m | 20 bis 21 m, flach |
| Brücken, Bahndamm, Hochbahn | aus dem Gelände gerechnet | gleich, neu gerechnet |

**Folge:** Fast alle Straßen werden flacher als 3 %. Höfe, Plätze und Sportplätze liegen fast von selbst eben. An den Häusern bleiben Sockel von wenigen Zentimetern, außer am Hang.

## 2. Ablauf: erst Probe, dann Karte

1. **Probe** in einer Kopie des Projekts. Die Arbeitskarte bleibt unberührt. Neues Gelände, Karte und Welt erzeugen.
2. **Bilder für dich:** sechs Stellen aus Sicht der Figur (Schulter), vorher und nachher nebeneinander, beschriftet (Regel von 10:10):
   - Hafen
   - Meile
   - Kanal
   - Bahnhof
   - Hang zur Platte
   - Platte mit Blick über die Stadt
3. **Zahlen:**
   - Sturzkarte
   - Kartenvergleich: wie viele Häuser, Läden und Straßen sich verschieben
   - steilste Straßen
   - Verkehrsmessung
4. **Erst nach deinem Okay** wird die Probe die neue Arbeitskarte, mit gesichertem Stand davor.

## 3. Was danach wegfallen kann (nur mit Okay je Punkt)
Flicken in der Welt, die es nur wegen des Gefälles gibt:
- Hofebenen und Platzebenen in `welt_gelaende.py`
- „Boden folgt Tür“
- die Bruchregeln „steil“ und „wl“

Erst messen, ob sie noch etwas tun. Entfernt wird erst, wenn die Prüfungen ohne sie sauber sind.

## 4. Was bleibt
- **Gleiche Fehler wie bisher möglich:** Brückenenden, Kaikanten und Bahndamm hängen nicht am Gefälle.
- **Zuerst danach prüfen:** die Prüfungen C, I, K7 und K8 sowie die Nahtrunde.
- **Bewegungsregel und Klettern:** unverändert entschieden. Höhe kommt künftig von Häusern, Dächern, Mauern, Brücken und dem Hang.

## 5. Was unbemerkt falsch sein kann

| Risiko | Messung |
|---|---|
| Straßen verschieben sich, weil der Generator steile Lagen meidet | Kartenvergleich: jede verschobene Gerüststraße und jeder verlorene Laden einzeln |
| Brücken zu niedrig über dem Wasser, wenn das Land flacher wird | lichte Höhe über Wasser und Straße (K1), Bauprüfung K5 bis K8 |
| Kanal ohne Tal: Ufermauer zu hoch am Hangfuß | Kantenhöhen am Kanal (`kantenhoehen.py`, `pruef_ebenen.py` Abschnitt 6) |
| Hang wird zu steil für die Straßen hinauf | Steigung je Klasse (S20), Prüfer des Generators |
| Verkehr staut sich an neuen Stellen | Verkehrsmessung S18 |
| Sieht flach und langweilig aus | die sechs Bilder, Urteil des Projektinhabers |

## 6. Was der Projektinhaber entscheidet
1. **Höhe der Kante:** etwa 12 m (Hangfuß 8 m, Platte 20 m)? Weniger wäre unauffällig, mehr bringt die alten Probleme an den Hang zurück.
2. **Kanal und Wallgraben:** Ufermauer statt Tal. Einverstanden? Am Hangfuß wird die Mauer bis etwa 6 bis 8 m hoch, im Süden 2 bis 3 m.
3. **Okay für die Probe** (Abschnitt 2, Schritte 1 bis 3)?

## Quellen

| Quelle | Was übernommen | Stand |
|---|---|---|
| Entscheidung 10:17 (Variante B), Wortlaut 10:10 | wenige Höhenunterschiede, realistisch; eine Kante | Grundlage |
| re3-Studie 25, 31 (Q-GB1) | Höhe als wenige, klare Stufen statt Gefälle überall | eine Kante statt vieler; Vice City als flaches Vorbild (vorbilder) |
| Kartenregeln 6 (Schichten), K16, A25, P10 | Hang, Treppen, Blick von der Platte | Hang bleibt als einziger Höhenort |
| Straßenbau S20 bis S22 | Steigung je Klasse, Kreuzungen eben | wird nachgemessen |
| Zäune-Studie 3.1, 3.2 | Kai Hafen und Kanal | Ufermauer statt Tal |
| Bewegungsregel (`bewegung.md`) | Kletter- und Fallhöhen | Ufermauer und Hang an diese Höhen binden (später) |
| F37 (Arbeitsregeln) | Stufen nur an Grenzen, nie an Höhenlinien; Bildrunde vor Lieferung | Ablauf Abschnitt 2 |
| Kartenrunde („Lage, Viertel, Hang und Hafenrand bleiben“) | Lage, Viertel, Hang, Hafenrand | bleiben; nur das Gefälle ändert sich |

## Annahmen
- **A1:** Ostdeutsche Hafenstädte an der Ostsee sind im Kern fast flach, mit wenigen Metern Anstieg vom Hafen zur Altstadt. **Teilweise nachgesehen (10:23):** Für Rostock nennt eine Quelle 14 m über dem Meer und an anderer Stelle 23 m im Mittel des Stadtgebiets, das Gelände „flach“ ([Grokipedia: Rostock](https://grokipedia.com/page/Rostock)). Die Quelle widerspricht sich selbst. Die Größenordnung (Stadt etwa 10 bis 20 m über dem Hafen, sanft) passt zum Vorschlag. Genaue Höhen von Altstadt und Hafen: nicht gefunden.
- **A2:** Der Generator baut mit flacherem Gelände dasselbe Straßen-Gerüst. **Nicht geprüft**; die Probe zeigt es mit dem Kartenvergleich.
- **A3:** Die Flicken der Welt richten bei flachem Gelände keinen Schaden an, auch wenn sie bleiben. **Zu prüfen** mit der Sturzkarte der Probe.
- **A4:** Die Brücken über Strom und Kanal haben bei flacherem Land weiter genug lichte Höhe, weil das Gelände an der Brücke angeglichen wird. **Zu prüfen** mit K1.
