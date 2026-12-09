# Abnahme-Bericht 2026-12-09-1849-h2a (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H2a Rest Teil 3 – Kurzstand H „Nächstes Paket“: Zeit (Mittel ≤ 25 ms, höchstens 150 ms), HL3 104889 (Bank-Schalter), HL12 (Ersatzlage), HL7 102292/107397; dann H2a fertig → Hauptfassung mit MH_H2=1, Welttest, zweiter Prüfer."

**3 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Zeit der Läden: Ausgangswert vor dem Umbau, danach Mittel ≤ 25 ms und höchstens 150 ms (Prüfgrenze unverändert) | ✔ erfüllt | art/karte3/h-innen/hl-vorher-lauf13.txt vorhanden und belegt; art/karte3/h-innen/hl-lauf13.txt vorhanden und belegt |
| 2 | Kein Haus anders als vorher: alle 4103 Körper alt gegen neu Byte-gleich, mit Gegenprobe eines falschen Kurzwegs; Gegenproben HL weiter rot | ✔ erfüllt | art/karte3/h-innen/h2a-gleich-lauf13.txt vorhanden und belegt; art/karte3/h-innen/h2a-gleich-gegenprobe-lauf13.txt vorhanden und belegt; art/karte3/h-innen/hl-gegenprobe-lauf13.txt vorhanden und belegt |
| 3 | HL3, HL7, HL12 grün | ○ offen | nicht angefasst in Lauf 13 (Zeit ging vor); HL3 1, HL7 2, HL12 2 weiter rot – nächster Lauf (Kurzstand H, Teil 4) |
| 4 | Kurzstand H, Wahlen, Lehren, Bauzettel nachgezogen; Sperre frei | ✔ erfüllt | docs/plan/kurzstand-h.md vorhanden und belegt; docs/plan/wahlen-h.md vorhanden und belegt; docs/plan/lehren-h.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-09 19:20, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1849-h2a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1849-h2a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1819-k1b (18:19 |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 13 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1819-k1b (18:19
