# Abnahme-Bericht 2026-12-10-0350-schleife (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b, Vorrang 10c/10d): Mittagsfassung 10.12., 12:00 – grobe Spielschleife Waffe nehmen → auf Leute/Polizei schießen oder schlagen → Leute reagieren → Fahndung steigt → Polizei kommt zu Fuß und im Wagen, verfolgt, kämpft → fliehen und abschütteln. Auftrag des Projektinhabers 10.12., 03:33/03:35: „Mit GTA ähnlich spielbar, meinte ich, dass grobe Systeme schon funktionieren, sodass man etwas Spaß haben kann, wie mit Waffen oder Leuten interagieren, vor der Polizei fliehen bzw kämpfen.“"

**1 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Welttest der Schleife zuerst geschrieben, Ausgangswert auf der Hauptfassung (c1c4eda025b5 bzw. frischer Bau) gemessen | ✔ erfüllt | art/karte3/spielrunde/sr-vorher-lauf21.txt vorhanden und belegt |
| 2 | Fehlende Glieder geschlossen; Welttest grün; Gegenprobe (abgeschaltetes Glied) rot | ◐ teilweise | zweiter Prüfer, Ladetest der Hauptfassung mit MH_HS=1 (Übergabe an Lauf 22) |
| 3 | Sprungpunkt „Test: Spielrunde …“ in Neu zum Testen; bis 10:15 fertig auf dem Zweig | ◐ teilweise | erst mit dem Bau der Mittagsfassung (MH_HS=1) in der Spieldatei |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „kampfreaktion“ um 2026-12-10 03:51, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0350-schleife ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0350-schleife ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
