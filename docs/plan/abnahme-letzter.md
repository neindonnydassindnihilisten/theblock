# Abnahme-Bericht 2026-12-10-1832-fundament (10.12.2026)

Auftrag im Wortlaut: „Projektinhaber (Projekt-Chat, 10.12., 18:31): „sollen wir schon anfangen zu bauen während ich die fragen im thread beantworte oder wäre das problematisch?“ Auf den Vorschlag, das Fundament (Uhr, Speichern, Tasten, Spielschritt) in einem eigenen Thread mit Bauzettel und Okay zu starten, Karte und Häuser zu warten: (18:32) „Gut“. Grundlage Gesamtplan, Bauliste Stufe 1, B1-F1 bis B1-F4; Teil F, F3: Claude schlägt Spielschritt, Stufen, Ereignisweg im Bauzettel Fundament vor, gebaut wird erst nach Okay. Nach dem Bauzettel (18:46): „fang schonmal an zu bauen, was sicher gebaut werden kann“. Nach den Antworten auf den Karten (U und K bestätigt, 19:47) zum Bauzettel (19:50): „passt so“."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel Fundament: Uhr, Spielschritt, Stufen, Ereignisweg, Zeitsprung, Speicherweg, Tastentabelle, Rahmen der Preis- und Wirkungstabelle; mit Quellen, Annahmen, Prüfungen vor dem Bau, was nicht gebaut wird. | ✔ erfüllt | docs/plan/bauzettel-fundament.md vorhanden und belegt |
| 2 | Messung: fängt Vollbild mit Tastensperre Strg+W ab (S3-2)? | ◐ teilweise | Messung auf Windows (Strg+W). Mac gemessen 10.12., 18:45 (Dudel): Tastensperre aktiv, ⌘+W 46-mal abgefangen, Seite blieb offen; Strg+W 0-mal angekommen. |
| 3 | Nach Okay: Fundament bauen auf der leeren Stadt, neue Spieldatei, Karte und Häuser unberührt; Prüfungen FU1–FU11 grün. | ✔ erfüllt | Fundament: 9 von 9 grün; Gesamt: 0 Treffer in dist/der-block-fundament.html; docs/plan/bauzettel-fundament.md vorhanden und belegt; tools/grund/grund_motor.html vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „fundament“ um 2026-12-10 19:52, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-1832-fundament ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-1832-fundament ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „passt so“ (2026-12-10 19:50) für 12 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
