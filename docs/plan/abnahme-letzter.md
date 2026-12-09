# Abnahme-Bericht 2026-12-09-0548-h1 (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H1 Raum-Erzeuger nahtlos (src/k3/innen_gen.js): Treppenhaus hinter der Haustür, Geschosse aus der Hausform, Wohnungen je Geschoss nach Bauart und Grundfläche, Innenwände, Treppen; Wohnhäuser begehbar, H0 grün für sie; Zeit je Haus gemessen."

**4 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: HI7 (Treppenhaus, Wohnungen, Innenwände, Trennung) und HI8 (Stufen), Zeit je Haus; Ausgangswert rot | ✔ erfüllt | art/karte3/h-innen/h1-vorher.txt vorhanden und belegt; test/k3-haeuser-innen.cjs vorhanden und belegt |
| 2 | Kern src/k3/innen_gen.js (Treppenhaus hinter der Haustür, Geschosse, Wohnungen nach Bauart und Grundfläche, Innenwände, Treppen; boden/frei/strahl) | ✔ erfüllt | src/k3/innen_gen.js vorhanden und belegt |
| 3 | Gegenproben am echten Erzeuger: jede Mutation macht ihre Regel rot | ✔ erfüllt | art/karte3/h-innen/h1-gegenprobe.txt vorhanden und belegt |
| 4 | Wohnhäuser begehbar, H0 grün für sie (alle 3 213), Zeit je Haus gemessen | ◐ teilweise | 3 026 von 3 213 Wohnhäusern ganz grün gegen die Prüfung Fassung 2; rot: Wohnungen > 160 m² oder < 20 m² oder in einem Raum (582 Befunde in HI7), Trennwand vor Fenstern (HI2 51), Ladentüren am Eckpfeiler und Ecken (HI3 76), Wege (HI5 33), Tür neben Wand (HI1 21); Zeit Mittel 7,2 ms grün, höchstens 667 ms (55 von 4 103 Körpern über 50 ms) rot. Weiter in Lauf H 6 (H1a Rest), danach H1c Einbau. |
| 5 | Zweiter Prüfer als Subagent, Befunde behoben oder mit Grund offen (Bauzettel H1) | ✔ erfüllt | docs/plan/bauzettel-haeuser-innen-mh.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-09 07:05, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0548-h1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0548-h1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 3 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
