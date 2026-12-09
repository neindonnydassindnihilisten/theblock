# Abnahme-Bericht 2026-12-09-1348-licht (09.12.2026)

Auftrag im Wortlaut: „Was mir auffällt, es gibt keine Beleuchtung generell. Deswegen wirkt alles etwas dull, obwohl es schon Texturen gibt."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Befund und Ausgangswert, Bauzettel docs/plan/bauzettel-licht.md mit Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-licht.md vorhanden und belegt |
| 2 | Bau nach Okay (Stufen 1–3), Prüfung LI1–LI8 mit Gegenproben, zweiter Prüfer, Sprungpunkte | ✔ erfüllt | art/karte3/licht/pruefung.txt vorhanden und belegt; docs/plan/bauzettel-licht.md vorhanden und belegt |
| 3 | Hauptfassung mit LICHT=1 als AKTUELL in 0-spielversionen, README, Stränge informiert (kurzstand-h/-m, entscheidungen.md) | ◐ teilweise | Zusammenführen in claude/project-thread-u7fbq2 wartet auf das Okay des Projektinhabers (hier nur Push auf claude/project-thread-fbtpil erlaubt); LI2/LI3 nach der Tabelle des Bauzettels noch nicht geschrieben (F88). |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✗ | FEHLER (1): (Rückgabewert 1) |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 6 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „licht“ um 2026-12-09 14:53, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: befund-dinge-tueren.md: 13:39 liegt nach der letzten Änderung der Datei (12:44) · befund-dinge-tueren.md: 13:43 liegt nach der letzten Änderung der Datei (12:44) · bauzettel-karte-mh.md: 13:20 |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1348-licht ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1348-licht ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1358-licht-okay |
| Okay-Sperre | ✔ | Okay belegt: „Okay, Schatten als Schraffur“ (2026-12-09 13:58) für 16 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: befund-dinge-tueren.md: 13:39 liegt nach der letzten Änderung der Datei (12:44) · befund-dinge-tueren.md: 13:43 liegt nach der letzten Änderung der Datei (12:44) · bauzettel-karte-mh.md: 13:20
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1358-licht-okay
