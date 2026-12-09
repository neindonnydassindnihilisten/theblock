# Abnahme-Bericht 2026-12-09-0048-m0 (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (macht M0 weiter, solange M0 nicht fertig ist; strang-lauf.md 6b)."

**3 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfstand-Werkzeug | ✔ erfüllt | tools/pruefstand_mh.py vorhanden und belegt |
| 2 | Liste aller Prüfungen mit Ergebnis und Ursache | ✔ erfüllt | docs/plan/pruefstand-m0.md vorhanden und belegt |
| 3 | Gruppen-Erwartung (6.4) und Wagen heil im Fahrtest (6.5), nichts gelockert, Gegenproben | ✔ erfüllt | test/k3-gruppe.cjs vorhanden und belegt; test/k3-fahren-welt.cjs vorhanden und belegt |
| 4 | Gegenproben-Läufe aller Kerne (M0b) | ○ offen | dauert viele Stunden; eigener Teil M0b in späteren Läufen (Wahl W-M0-2) |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „pruefstand“ um 2026-12-09 02:20, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: Zeile 1950: 09.12. 00:50 liegt nach der letzten Änderung der Datei (00:35) – Uhrzeit geschätzt? · Zeile 1957: 09.12. 01:00 liegt nach der letzten Änderung der Datei (00:35) – Uhrzeit geschätzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0048-m0 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0048-m0 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 16 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: Zeile 1950: 09.12. 00:50 liegt nach der letzten Änderung der Datei (00:35) – Uhrzeit geschätzt? · Zeile 1957: 09.12. 01:00 liegt nach der letzten Änderung der Datei (00:35) – Uhrzeit geschätzt
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
