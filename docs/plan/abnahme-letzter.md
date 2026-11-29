# Abnahme-Bericht 2026-11-29-1954-ausbau-c (29.11.2026)

Auftrag im Wortlaut: „Ausbau-Lauf 7 der Spur C (übernommen nach Limit, Wunsch des Projektinhabers 29.11., 19:29): voller Gegenproben-Lauf C8 Fassung 3 neu messen, Befunde beheben; danach Abstimmung der Szenen nach der Langlauf-Messung (nur REGELN-Zahlen, als Wahl); Schlussstand"

**4 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Gegenproben C8 Fassung 3 voll gelaufen, alle rot oder begründet | ✔ erfüllt | art/karte3/inventar-test.txt vorhanden und belegt |
| 2 | Abstimmung der Szenen nach Messung, als Wahl | ✔ erfüllt | docs/plan/bauzettel-szenen-ab.md vorhanden und belegt; docs/plan/wahlen-c.md vorhanden und belegt; art/karte3/szenen-ausgangswert-f3.txt vorhanden und belegt; art/karte3/szenen-welt-test-f3.txt vorhanden und belegt |
| 3 | Hauptspieldatei, fahren.js, verkehr.js, Motor, alt/ unverändert | ✔ erfüllt |  |
| 4 | Gegenproben Szenen Fassung 3 ganz (Z1 30/30 gelaufen) | ◐ teilweise | Z2–Z5 (71 Zeilen) – Rechenzeit reichte nicht bis zur Stopp-Zeit (LC14); nächster Lauf |
| 5 | Kurzstand mit Schlussstand | ✔ erfüllt | docs/plan/kurzstand-c.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „inventar“ um 2026-11-29 19:57, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (19:54) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-1954-ausbau-c ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1954-ausbau-c ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1203-ausbau-c (12:03) nicht erwähnt · Auftrag 2026-11-29-1315-ausbau-c (13:15) nicht erwähnt · Auftrag 2026-11-29-1446-ausbau-c (14:46) nicht erwähnt · Auftrag 2026-11-29-16 |
| Okay-Sperre | ✔ | Okay belegt: „Bleibt Zeit: Kampf, Crews und Szenen im Langlauf messen und “ (29.11.2026, 16:3x) für 8 gesperrte Dateien |

## Fehler
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (19:54) (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1203-ausbau-c (12:03) nicht erwähnt · Auftrag 2026-11-29-1315-ausbau-c (13:15) nicht erwähnt · Auftrag 2026-11-29-1446-ausbau-c (14:46) nicht erwähnt · Auftrag 2026-11-29-16
