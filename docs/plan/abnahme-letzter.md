# Abnahme-Bericht 2026-11-30-0126-ausbau-e-nacht (30.11.2026)

Auftrag im Wortlaut: „Lauf 2 der geplanten Aufgabe „THE BLOCK Ausbau E – Innenräume“, Nachtarbeit. Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“; Auswahl „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nimmt die nächsten offenen Punkte aus seinem Schlussstand, gründlich wie immer, nur nichts mit Design oder Namen. … Zusammengeführt wird dann Montag um 12:00.“ und zu Fragen „Nach Vorschlag entscheiden“ – „Die Spur entscheidet selbst, markiert es als kippbar und baut weiter. Namen und Design bleiben trotzdem Platzhalter.“ Offene Punkte laut Auftrag: isometrische Sicht innen, weitere Grundriss-Vorlagen aus architektur.md 5a (Altbauwohnung, Plattenwohnung, Kneipe, Garage/Werkstatt, Lagerhalle, Keller, Laube), die nahtlosen Orte Bahnhofshalle und Lagerhallen am Hafen, Stellflächen und Fensterblick als Daten – jedes gründlich wie ein Paket, im Grauraum und hinter dem Schalter INNEN=1; ab 30.11., 11:00 kein neues Stück."

**12 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 6**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | N1 Baukasten für Vorlagen mit Schnitt; Laden unverändert; Vorlagen Altbauwohnung, Plattenwohnung, Garage/Werkstatt, Keller (auf Häusern der Karte) und Laube (Probe) als Daten mit Stellflächen je Zweck | ✔ erfüllt | ERGEBNIS: 9 von 9 Prüfungen grün |
| 2 | N1 Fensterblick als Daten (Fassade, Augenhöhe, Straße mit Gegenfassade, Brandwand verboten), Labor/Growhaus/Versteck nicht einsehbar (3D) | ✔ erfüllt | art/karte3/innen/vorlagen-test.txt vorhanden und belegt |
| 3 | N1 Gegenproben: jede Prüfregel wird rot, wenn die Daten an der Stelle falsch sind | ✔ erfüllt | art/karte3/innen/vorlagen-gegenproben.txt vorhanden und belegt |
| 4 | N1 Innenräume aus Lauf 1 weiter grün (I1–I8 laufen jetzt auch über die neuen Räume) | ✔ erfüllt | ERGEBNIS: 8 von 8 Prüfungen grün |
| 5 | N1 im echten Motor: hinein und hinaus mit Schnitt, Wände halten, Kamera in allen Sichten (Probe-Spieldatei) | ✔ erfüllt | art/karte3/innen/vorlagen-welt-test.txt ohne „ERGEBNIS: 5 von 5" |
| 6 | Ohne Schalter byte-gleich (Hauptspieldatei und Gamedesign-Probe) | ✔ erfüllt | ERGEBNIS: byte-gleich |
| 7 | Zweiter Prüfer N1, Befunde behoben oder als Frage im Kurzstand | ✔ erfüllt | docs/plan/bauzettel-innen-ab.md vorhanden und belegt |
| 8 | N2 nahtlose Räume in gewöhnlichen Häusern: Kneipe (G2004, L103) und Lagerhalle am Hafen (H1, L333) – Hülle des Hauses, Decke, Ausblenden über Fußhöhe + 2,6 m, Fenster, Wege | ✔ erfüllt | ERGEBNIS: 8 von 8 Prüfungen grün |
| 9 | N2 Gegenproben | ✔ erfüllt | art/karte3/innen/nahtlos-gegenproben.txt vorhanden und belegt |
| 10 | N2/N2b im echten Motor: hinein und hinaus, Wände, Sichten, Nachbarhäuser im Umkreis isometrisch geschnitten | ○ offen |  |
| 11 | N4a Kamera an der Wand hebt sich (Frage 4 aus Lauf 1 nach Vorschlag) | ✔ erfüllt | ERGEBNIS: 6 von 6 Prüfungen grün (Rückgabewert 0) |
| 12 | N4a Gegenproben | ✔ erfüllt | art/karte3/innen/kamera-gegenproben.txt ohne „ERGEBNIS: 7 von 7" |
| 13 | Weltprüfung Lauf 1 weiter grün (Kesselhaus, Laden) | ○ offen |  |
| 14 | Zweiter Prüfer N2, Befunde behoben oder als Frage | ✔ erfüllt | docs/plan/bauzettel-innen-ab.md vorhanden und belegt |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „innen“ um 2026-11-30 05:49, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: abnahme-letzter.md: 11:30 liegt nach der letzten Änderung der Datei (05:48) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 12 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-0126-ausbau-e-nacht ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-0126-ausbau-e-nacht ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Offene Punkte abarbeiten (Vorschlag)“ (30.11.2026, 00:31) für 19 gesperrte Dateien |

## Fehler
- Anforderung 5 („N1 im echten Motor: hinein und hinaus mit Schnitt,"): Prüfung nicht bestanden – art/karte3/innen/vorlagen-welt-test.txt ohne „ERGEBNIS: 5 von 5"
- Anforderung 10 ist „offen" ohne Angabe, was fehlt
- Anforderung 11 („N4a Kamera an der Wand hebt sich (Frage 4 aus Lauf"): Prüfung nicht bestanden – ERGEBNIS: 6 von 6 Prüfungen grün (Rückgabewert 0)
- Anforderung 12 („N4a Gegenproben"): Prüfung nicht bestanden – art/karte3/innen/kamera-gegenproben.txt ohne „ERGEBNIS: 7 von 7"
- Anforderung 13 ist „offen" ohne Angabe, was fehlt
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: abnahme-letzter.md: 11:30 liegt nach der letzten Änderung der Datei (05:48) (Rückgabewert 1)
