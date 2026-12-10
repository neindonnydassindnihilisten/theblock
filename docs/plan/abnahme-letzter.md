# Abnahme-Bericht 2026-12-10-0450-schleife2 (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H 22: Fortsetzung von 2026-12-10-0350-schleife (Lauf H 21 ohne Herzschlag seit 04:02, Sperre nach strang-lauf.md Punkt 3 übernommen) – grobe Spielschleife für die Mittagsfassung 10.12., 12:00 (strang-lauf.md 10c/10d). Auftrag des Projektinhabers 10.12., 03:35: „Mit GTA ähnlich spielbar, meinte ich, dass grobe Systeme schon funktionieren, sodass man etwas Spaß haben kann, wie mit Waffen oder Leuten interagieren, vor der Polizei fliehen bzw kämpfen.“"

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel docs/plan/bauzettel-spielrunde-mh.md mit Quellen und Annahmen (in Lauf 21 genannt, nicht geschrieben) – Lauf 21 hatte ihn doch geschrieben; Lauf 22 ergänzt Abschnitt „Lauf 22“ | ✔ erfüllt | docs/plan/bauzettel-spielrunde-mh.md vorhanden und belegt |
| 2 | Welttest SR1–SR8 auf dem Bau mit MH_HS=1 gemessen; fehlende Glieder geschlossen; Gegenprobe rot | ✔ erfüllt | art/karte3/spielrunde/sr-haupt5-lauf22.txt vorhanden und belegt; art/karte3/spielrunde/sr-gegenprobe-mausfrei-lauf22.txt vorhanden und belegt |
| 3 | Sprungpunkt „Test: Spielrunde …“ in Neu zum Testen; Kurzstand, Abnahme | ✔ erfüllt | art/karte3/spielrunde/ladetest-lauf22.txt vorhanden und belegt; docs/plan/kurzstand-h.md vorhanden und belegt |
| 4 | Zweiter Prüfer (Subagent) und Befunde behoben: Schicht-Sperren, WH99 mit Node-Test und Gegenproben, Welttest SR9/SR5/SR6 | ◐ teilweise | Befunde 12 (SR3 Blick ≠ Kamera, Ziel hinter der Figur) und 13 Rest (Beutel, Stadtplan, Drinnen, Auto, Flug einzeln im Welttest) offen – Kurzstand H |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 4 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „kampfreaktion“ um 2026-12-10 05:40, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0450-schleife2 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0450-schleife2 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
