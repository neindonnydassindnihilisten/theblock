# THE BLOCK – Fahrplan für Karte 3 (Fassung 2, 17.11.2026; Auftrag 2026-11-17-1823)

Ersetzt Fassung 1 vom 13.11. (zwölf Schritte für Karte 2; steht in git). Der genaue Stand und der nächste Schritt stehen immer in `uebergabe.md`, Abschnitt „Jetzt“. Jeder Schritt bekommt vor dem Bau seinen Bauzettel und ein Okay.

## 1. Wo wir stehen
| Baustein | Stand | Beleg |
|---|---|---|
| Karte 3: Lage, Netz, Blöcke, Grundstücke, Wasser | gebaut, Rohbau spielbar | `dist/der-block-karte3.html` |
| Grundstücke von Hand (72 Blöcke), Editor | gebaut | `dist/grundstuecke-editor.html`, `bauzettel-hand-editor.md` |
| Häuser | Bauzettel zum Okay | `bauzettel-haeuser-b.md`, `viertel-karte3.md` |
| Alles Weitere | Plan | unten |

## 2. Die nächsten Schritte
Beschlossen ist nur die Reihenfolge der ersten beiden (17.11., 17:59: „erstmal die Architektur generieren, dann Fahren“). Der Rest ist Vorschlag.
| Nr. | Schritt | Inhalt | fal-Bilder | Fertig, wenn |
|---|---|---|---|---|
| 1 | **Häuser (Lieferung B)** | Körper auf jedem Grundstück, Höfe frei, Durchfahrten, Riegel in Wohnhof und Platte; Probe an 6 Stellen, dann Stadt | 0 | Prüfung H1–H9 ohne Befund; Probe abgenommen |
| 2 | **Fahren** | eigener Bauzettel: Auto als Körper, Fahrwerte, Kollision an Häusern und Kanten, Parken am Straßenrand (Frage 17.11., 15:01: Wohnstraße 11 m, Parkplätze fehlen) | 0 | Fahrt Bahnhof → Kesselhaus → Hafen ohne Hänger |
| 3 | **Gamedesign: Ideen-Durchgang** | `erfahrungen.md` Abschnitt 23, Punkt für Punkt; dabei Orte für Karte 3 neu setzen (Mächte, kaufbare Grundstücke, Läden) | 0 | je Abschnitt: bleibt, geändert, fällt weg |
| 4 | **Sonderbauten und Orte (Lieferung C)** | Rathaus, Kirche, Museum, Hospital, Kaserne, Krankenhaus, Fabrik, Kesselhaus mit Mauer und Tor, Bahnhof; Läden als Lage | 0 im Rohbau | jeder Ort hat Körper, Name, Art |
| 5 | **Straßenraum (Schritt 6)** | Spurnetz, Ampeln, Schilder, Markierungen, Parkstreifen, Haltestellen der Straßenbahn | 0 | Spurnetz geprüft; Verkehr-Rechenkern rechnet darauf |
| 6 | **Fundament des Motors** | fester Spielschritt, Datenschicht, Ereignisse, Plätze, Stufen | 0 | je Baustein ein Test ohne Bild |
| 7 | **Verkehr und Passanten** | auf dem Fundament neu, nicht aus Karte 2 übernommen | 0 | Messlatte 1 des Gesamtplans |
| 8 | **Schwimmen, Klettern** | `bauzettel-wasser-laufen-schwimmen.md`, `bewegung.md`; Treppen und Leitern an den Kaimauern | 0 | |
| 9 | **Einkleiden** | Bausätze je Gebiet nach `viertel-karte3.md`, Einzelstücke, Autos, Objekte – vor jedem Bild fragen | je Bausatz abzustimmen | Abnahmeliste `weltaufbau.md` Abschnitt 8 |
| 10 | **Spielanfang** | Ankunft am Bahnhof, Weg zum Kesselhaus (`geschichte.md`) | | der Anfang ist spielbar |

## 3. Offene Kleinigkeiten an der Karte
Kante an den Brückenenden bis 13 cm; Grünzwickel an den Wendeplatten; Reihen bis 38 m tief; Hafen und Gewerbe „realistisch“ (ohne Flurstück-Vorbild); Kaistreifen (`bauzettel-kai-ecken.md`, Fragen offen); N1 Altstadt am Hafen; Block 116 (Hof ohne Zugang, Warnung im Editor).

## 4. Risiken
- **Menge:** rund 3 200 Häuser – Bildrate und Dateigröße sind für Karte 3 nicht gemessen.
- **Fahren vor dem Fundament:** Ohne festen Spielschritt hängt das Fahrgefühl an der Bildrate; der Bauzettel Fahren muss das klären.
- **Design-Lücken:** Wo die Mächte sitzen, was kaufbar ist, welche Läden wo liegen, ist für Karte 3 nicht entschieden.
