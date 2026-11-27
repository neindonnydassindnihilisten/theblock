# Abnahme-Bericht 2026-11-27-0025-gamedesign (27.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 14 (Plan gamedesign-1125.md): Paket 10 Feinabstimmung, Teil 10b – Befund G-3 (Bahn und Bus hinter Autos), kleine Prüflücken des zweiten Prüfers aus Lauf 13, Langlauf über Monate und Messung der Pleiten; Abstimmen nur an gemessenen Größen."

**10 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-feinabstimmung-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert (G11 rot auf dem Kern vor Lauf 14) | ✔ erfüllt | art/karte3/hinterautos-ausgangswert.txt vorhanden und belegt |
| 3 | Befund G-3 behoben: Bus und Bahn warten fern hinter Autos (halber Takt), Platz für den ganzen Wagen, fahrende Wagen vor der Blase geschützt; G7 und G11 grün | ✔ erfüllt | ERGEBNIS: 10 von 11 Prüfungen |
| 4 | Gegenproben der Gesamtprüfung (mit H01–H12) rot | ✔ erfüllt | art/karte3/gesamt-test.txt vorhanden und belegt |
| 5 | Geprüfte Kerne bleiben grün (ÖPNV I, Straßenbahn, Mitfahren, Taxi) | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen |
| 6 | Probe-Spieldatei neu gebaut, Ladetests, Hauptspieldatei byte-gleich | ✔ erfüllt | GESAMT-WELT: ok; 1; unverändert |
| 7 | Langlauf 12 Spielmonate fern gemessen, Pleiten als Vorschlag vorgelegt (nicht verstellt) | ✔ erfüllt | art/karte3/monate12-messung.txt vorhanden und belegt; docs/plan/bauzettel-feinabstimmung-gd.md vorhanden und belegt |
| 8 | Zweiter Prüfer, Befunde behoben oder vorgelegt | ✔ erfüllt | docs/plan/bauzettel-feinabstimmung-gd.md vorhanden und belegt |
| 9 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3, Fehlerliste F76 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt; docs/plan/arbeitsregeln.md vorhanden und belegt |
| 10 | Kleine Prüflücken aus Lauf 13 (Messen über daten.tat, eigenes Auto, Bestechung, pleiter Laden, Taxistand) und aus Lauf 14 (Prüfer 3.2–3.10) | ○ offen | nicht in diesem Lauf (Zeit ging an G-3 und seine Folgebefunde) – Paket 10b Teil 2 im nächsten Lauf |
| 11 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 12 | Wie sich Warten auf Bus und Bahn im Spiel anfühlt | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei (keine Grafikkarte hier) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-0025-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-0025-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: höchster Fehler F76 nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: höchster Fehler F76 nicht erwähnt (Rückgabewert 1)
