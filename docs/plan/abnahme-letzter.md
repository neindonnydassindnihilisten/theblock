# Abnahme-Bericht 2026-12-10-0919-ue2 (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b/10d): vor der Mittagsfassung (10:17) die alten Node-Tests Spielstand/Stadtstand nach Ü1b messen; danach Ü2 Zeitsprung-Regel – in diesem Lauf nur Prüfung zuerst und Bauzettel, keine Änderung an Kernen oder Spieldatei vor der Mittagsfassung (Lieferschluss 10:15). Nachtrag 09:2x: Prüfung zuerst war schnell fertig, darum Ü2a (Fundament-Regel, Schlafen, Speichern) im selben Lauf gebaut; geht nur bei grün bis 10:15 in die Mittagsfassung."

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Alte Node-Tests k3-spielstand.cjs und k3-stadtstand.cjs nach Ü1b gemessen | ✔ erfüllt | art/karte3/ue2/alte-tests-nach-ue1b.txt vorhanden und belegt |
| 2 | Prüfung Ü2 vor dem Kern geschrieben, Ausgangswert gemessen (rot: erste Fassung 1 von 6, geschärfte Fassung auf altem Kern 2 von 6) | ✔ erfüllt | art/karte3/ue2/zeitsprung-ausgangswert.txt vorhanden und belegt |
| 3 | Bauzettel Ü2 mit Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-zeitsprung-mh.md vorhanden und belegt |
| 4 | Kern Ü2a (fundament.js springe, Ereignisse mit eigener Zeit, Schlafen und Speichern darüber), Prüfung grün, Gegenproben rot, alte Tests grün, Probe mit Ladetest ok, zweiter Prüfer eingearbeitet | ◐ teilweise | Ü2b (übrige Sprungstellen und Eigenwege); Hauptfassung baut die Mittagsfassung um 10:17 |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 5 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „zeitsprung“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/entscheidungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachwe |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0919-ue2 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0919-ue2 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 8 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „zeitsprung“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/entscheidungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachwe
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
