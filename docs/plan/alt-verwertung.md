# THE BLOCK – Was aus dem alten Spiel noch verwertbar ist (Vorschlag zum gemeinsamen Durchgang, 18.11.2026)

Anlass: „es gibt einiges, was wir vom alten noch übernehmen können. die Ego perspektive z.b. Lass gleich zusammen noch durchschauen was noch man noch verwerten könnte bzw sollte“ (18.11., 14:16, Auftrag 2026-11-18-1416).

**Was gilt:** Aus `alt/` wird kein Code übernommen (Regel 13.11.). Die einzige Ausnahme ist bisher das Fahren (18.11., 14:04). Jede weitere Übernahme ist eine eigene Ausnahme und braucht dein Wort. `alt/` bleibt eingefroren, es wird nur gelesen.

**Drei Arten der Übernahme:**
- **Code:** Das Modul wird übertragen und an Karte 3 angeschlossen, so wie das Fahren. Es braucht dazu eine Ausnahme.
- **Logik und Zahlen:** Abläufe, Regeln und Werte werden übernommen, der Code wird für Karte 3 neu geschrieben. Das ist keine Ausnahme nötig, nur der Ideen-Durchgang (`erfahrungen.md` Abschnitt 23).
- **Nur Erfahrung:** Das Modul bleibt Erfahrung. Es wurde ersetzt, passt nicht oder wurde bewusst herausgenommen.

**Bilder:** Alle Zeichnungen des alten Spiels (Fassaden, Figuren, Hände, Innenraum) sind vor dem finalen Stil entstanden. Code lässt sich übernehmen, Bilder nur nach deiner Entscheidung.

Größe = Größe der Datei im alten Spiel. Die Spalte „Vorschlag“ ist meine Einschätzung; entschieden wird gemeinsam.

## A. Gut übertragbar, eigenständig (Vorschlag: Code übernehmen)
| Modul | Was es kann | Passt zu Karte 3? | Vorschlag | Aufwand |
|---|---|---|---|---|
| `30-audio.js` (11 KB) | Alle Töne synthetisch (Web-Audio): Effekte, **Motor**, Sirene, **vier Radiosender** | ja, braucht keine Welt; Motor-Ton kann an Gang und Tempo der neuen Fahrphysik | Code; zuerst Motor-Ton zum Fahren | klein |
| `13-bahn.js` (6 KB) | Hochbahn mit Halt, Türen, Fahrgästen, Bremsen und Anfahren (Vorbild GTA 2) | Karte 3 hat Straßenbahn statt Hochbahn (Entscheidung) | Logik für die Straßenbahn | mittel |
| `63-bus.js` (6 KB) | Bus auf fester Runde, Haltestellen, warten, einsteigen, mitfahren | ja, auf dem Spurnetz | Logik und Zahlen; Linie und Halte neu planen | mittel |
| `64-taxi.js` (14 KB) | Taxi winken, Ziel wählen, mitfahren, bezahlen; kürzester Weg auf den Spuren | ja, Weg über `verkehr.js` | Logik und Zahlen | mittel |

## B. Spielsysteme (Vorschlag: Logik und Zahlen nach dem Ideen-Durchgang)
| Modul | Was es kann | Durchgang `erfahrungen.md` | Hängt ab von |
|---|---|---|---|
| `60-game.js` (59 KB) | Steuerung, **Fahndung**, Respekt, Reviere, Fundstücke | 5, 7, 8 | Figuren, Polizei |
| `50-ai.js` (37 KB) | KI: Passanten, Crews, Bullen, Bevölkerung | 5, 7, 13 | Figuren in Karte 3 (es gibt nur Puppen) |
| `40-world.js` – Rest (45 KB) | Waffen, Explosionen, Figurenphysik | 6 | Kampf |
| `65-missions.js` (13 KB) | Aufträge, die sich jeder Karte anpassen, mit Sprüchen der Auftraggeber | 12 | Sprüche brauchen dein Okay |
| `66-jobs.js` (7 KB) | Nebenjobs: selbst Taxi und Kurier fahren | 12 | Fahren (da) |
| `67-heist.js` (14 KB) | Große Heists in mehreren Stufen | 12 | Aufträge, Fahndung |
| `68-garage.js` (10 KB) | Ruf und Aufstieg, Autohändler mit Garage | 3, 8 | Fahren (da), Geld |
| `69-kohle.js` (14 KB) | Bargeld; dazu Tauschbörse und Bündeln | 8 | Bündeln und Tauschbörse sind **herausgenommen** (Abschnitt 19) |
| `62-street.js` (45 KB) | Ware dabei haben, Verstecke, Immobilien, Überfälle; dazu Rausch und Absturz | 10, 11 | Rausch-Fundsachen sind **herausgenommen** (Abschnitt 19) |
| `76-rennen.js` (15 KB) | Illegale Straßenrennen bei Nacht: Fans, Absperrautos, wechselnde Strecke | 12 | Fahren (da), Nacht und Licht |
| `82-laden.js` (22 KB) | Läden von innen: Blick über die Theke, Waren, Verkäufer mit Sprüchen | 9 | 342 Läden stehen schon; Namen und Sprüche brauchen dein Okay |
| `85-spray.js` (13 KB) | Blackbook, Tags, Übersprühen | 7 | Crews und Revier |
| `52-scenes.js`, `61-leben.js` (10 KB) | Kleine Szenen am Straßenrand; Leute an Orten je nach Tageszeit | 13, 14 | Benannte (`leute.js`) und Figuren |

## C. Sichten und Anzeigen
| Modul | Was es kann | Stand auf Karte 3 | Vorschlag |
|---|---|---|---|
| `72-fp.js` (130 KB) | **Ego-Sicht** (Taste O) als Doom-artiger Zeichner mit gemalten Fassaden; dazu gezeichnete Hände je Waffe, **Innenraum im Auto** (Tacho, Drehzahl, Gang, Radio), nachts dunkler | Der 3D-Motor hat schon die Brustkamera mit Kinn und Kippe (Sicht 3). Den Zeichner selbst ersetzt der 3D-Motor | Übernehmen: Hände und Innenraum mit Tacho, Drehzahl und **Gang** (passt jetzt zu den Gängen). Offen ist, ob die alten Bilder bleiben oder im finalen Stil neu entstehen |
| `80-ui.js` (65 KB) | Anzeigen, Menüs, Speichern | Karte 3 hat nur Hilfezeile, Ort und Tempo | Logik der Anzeigen (Geld, Fahndung, Karte); Speichern **nur lokal** (nichts geht online) |
| `88-dev.js` (30 KB) | Dev-Menü: unverwundbar, endlos Munition, keine Polizei, Tempo, Sprüche live ändern | Karte 3 hat Sprungpunkte, Flug und „Auto hierher“ | einzelne Schalter, sobald es Kampf und Polizei gibt |

## D. Nur Erfahrung (Vorschlag: nicht übernehmen)
| Modul | Warum nicht |
|---|---|
| `10-level.js`, `11-karte.js`, `12-kiez.js`, `15-viertel.js` | Karte aus Kacheln, ersetzt durch den Generator von Karte 3 |
| `20-art.js`, `70-render.js`, `71-stadt3d.js` | Zeichnen in 2D bzw. 2,5D, ersetzt durch den 3D-Motor |
| `14-ampel.js`, `51-verkehr.js` | Karte 3 hat eigene Ampeln und eigenen Verkehr (`verkehr.js`) |
| `25-fig.js`, `26-kit.js` | Figuren und Baukasten vor dem finalen Stil; sie ruhen. Der Charaktereditor kommt später neu |
| `58-net.js` | Mehrspieler über einen Online-Dienst – „nichts geht online“; erst wenn du das änderst |
| `74-indoor.js` | Lagerhallen als Jump 'n' Run in der Seitenansicht – Bruch mit der 3D-Welt; nur als Idee |
| `90-editor.js`, `03-aus.js`, `04-werkbank.js`, `95-main.js`, `00-core.js` | Level-Editor (abgeschaltet), Attrappen, Hauptschleife – vom neuen Motor ersetzt |
| `05-preise.js` | Die Zahlen des alten Spiels stehen schon zum Nachschlagen in `daten/erfahrung-altes-spiel.json` (ohne eigene Tabelle `PREIS`); echte Preise 1996 in D-Mark in `daten/preise.json` |

## Fragen für den Durchgang
1. Ego-Sicht: Was genau willst du vom alten übernehmen – die Hände je Waffe, den Innenraum im Auto oder den Blick aus Augenhöhe selbst? Und die alten Bilder oder neu im finalen Stil?
2. Ton (`30-audio.js`) als nächste Ausnahme, mit dem Motor-Ton zum Fahren zuerst?
3. Taxi, Bus, Straßenbahn: Logik übernehmen, sobald Linien und Halte geplant sind?
4. Reihenfolge der Spielsysteme (Teil B) zusammen mit dem Ideen-Durchgang?
