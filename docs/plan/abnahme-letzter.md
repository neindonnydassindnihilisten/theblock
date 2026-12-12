# Abnahme-Bericht 2026-12-12-0123-fundament-rest (12.12.2026)

Auftrag im Wortlaut: „Projektinhaber (Projekt-Chat, 12.12., 01:23 MEZ): „Können wir über die Nacht bzw bis Samstag Abend etwas aufwändiges mit fable laufen lassen um das Limit auszuschöpfen?“ (01:24) „Sodass sich fable auch lohnt“. Auswahl auf der Karte (01:24): „Fundament fertig ausbauen“ („Fable baut die Fundament-Fassung nach dem Bauzettel Schritt für Schritt bis zu einer stabil spielbaren Basis aus.“). Danach (01:26): „Das wird doch relativ schnell fertig oder? Könnte man mit fable nicht komplexeres ausarbeiten was mehr Zeit und Energie benötigt?“, Auswahl (01:27): „Stufe 2: lebende Stadt“; (01:28) „Falls es früher fertig wird, einfach mit Stufe 3 weitermachen, oder?“. Dieser Auftrag ist nur der erste Teil: das Fundament prüfen und fertig machen. Stufe 2 und Stufe 3 bekommen je einen eigenen Auftrag mit Bauzettel."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Alle Fundament-Prüfungen am heutigen Stand neu laufen lassen (FU1–FU11, Gegenproben). | ✔ erfüllt | Fundament: 9 von 9 grün; docs/plan/bauzettel-fundament.md vorhanden und belegt |
| 2 | Die vier in Bauzettel 5c offen gelassenen Kleinigkeiten beheben, Prüfung je Punkt vor dem Bau. | ◐ teilweise | Drei von vier behoben. Die Schutzfrage direkt nach dem Speichern bleibt mit Absicht, weil der Bauzettel (2.8) „immer eine Schutzfrage“ verlangt; das zu ändern wäre eine Entscheidung von Dudel. |
| 3 | Neue datierte Fassung in 0-spielversionen mit kurzer Notiz zum Testen. | ✔ erfüllt | dist/der-block-fundament.html vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „fundament“ um 2026-12-12 01:30, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: entscheidungen.md: 23:00 liegt nach der letzten Änderung der Datei (02:31) · strang-lauf.md: 23:00 liegt nach der letzten Änderung der Datei (01:26) · strang-lauf.md: 23:00 liegt nach der letz |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-12-0123-fundament-rest ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-12-0123-fundament-rest ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Fundament fertig ausbauen“ (2026-12-12 01:24) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: entscheidungen.md: 23:00 liegt nach der letzten Änderung der Datei (02:31) · strang-lauf.md: 23:00 liegt nach der letzten Änderung der Datei (01:26) · strang-lauf.md: 23:00 liegt nach der letz
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
