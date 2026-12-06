# Abnahme-Bericht 2026-12-06-1638-raster (06.12.2026)

Auftrag im Wortlaut: „Projektinhaber, 06.12.2026: Auswahl „Bauzettel Raster (Vorschlag)“ (16:3x) zur Frage „Was ist der nächste Schritt?“; zum Bauzettel 16:38: „Das hochladen sollte nicht gesperrt sein eigentlich, ansonsten lets go“"

**3 erfüllt · 3 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Fassaden in Achsen (Front ÷ 3 m) und Geschosse teilen; Erdgeschoss-Rollen aus den Daten: Haustür am Türpunkt, Ladenfront am Laden, Durchfahrt, sonst Fenster. | ◐ teilweise | Raster in Probe 2 neu gefasst (Zonen, Wandart); echte Haustüren fehlen (Hausdaten, eigener Bauzettel); Stadt nicht gebaut. |
| 2 | Erst Platzhalterfarben je Rolle; an 5 Probestellen die zwei abgenommenen Bilder der Stilprobe (Versuch 2) auf Altbau-Körpern. | ◐ teilweise | Platzhalter und Bilder an den Probestellen da; Stadt nicht gebaut. |
| 3 | Prüfung R1–R8 mit Gegenprobe vor dem Bau; Hauptspieldatei byte-gleich; nur Spielfassung (SPIEL=1). | ✔ erfüllt | art/spiel/raster/probe/pruefung-probe2.txt vorhanden und belegt |
| 4 | Probe mit Vorbild daneben, zweiter Prüfer, Okay des Projektinhabers – erst dann Stadt (Regel 18). | ◐ teilweise | Probe 2 mit Vergleichsblatt und zweitem Prüfer da; Probe-Okay des Projektinhabers fehlt. |
| 5 | Probe 2: Wandart je Wand, Achsen 2,5–3,6 m mit mittiger Tür, Erdgeschoss-Zonen (Sockel, Öffnung, Gesims), vorgemerkte Haustür, Laden bis an die Ecke, Durchfahrt mit Decke und glatten Wänden; Prüfungen R4 neu, R9–R12 mit Gegenprobe. | ✔ erfüllt | art/spiel/raster/probe/pruefung-probe2.txt vorhanden und belegt |
| 6 | Probe 3: Variante A; Ecken normal mit Eckpfeiler 0,5 m; Tür und Durchfahrt als Feld mit Mauer und Sturz. | ✔ erfüllt | art/spiel/raster/probe/pruefung-probe3.txt vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 3 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „weltkit“ um 2026-12-06 17:56, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✗ | FEHLER: erst Probe, dann Stadt – Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1) |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-06-1638-raster ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Das hochladen sollte nicht gesperrt sein eigentlich, ansonst“ (06.12.2026, 16:38 (zum Bauzettel claude/the-block-bauzettel-raster.md)) für 3 gesperrte Dateien |

## Fehler
- Daueranforderung „Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay)" nicht bestanden – FEHLER: erst Probe, dann Stadt – Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1)
