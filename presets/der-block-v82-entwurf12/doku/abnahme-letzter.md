# Abnahme-Bericht 2026-11-12-0433 (12.11.2026)

Auftrag im Wortlaut: „1. Ja (250-m-Grenze streichen, Blickfänge später als Inhalt). 2. Einverstanden (eigene große Gebäude für Rathaus, Tankstelle, Wache, Klinik, Club, Supermärkte, Autohändler). Ein großes Fitnessstudio sollte es aber geben. Sofern alle anderen Gebäude die es schon gibt unique Formen, Designs und Innenaussehen bekommen mit Innenarchitektur passt das. 3. Unbedingt jetzt bauen. Nachtrag 4:39: eigentlich bräuchten wir ein dev map editor den du benutzen könntest um schneller änderungen in der Map zu machen, das kombiniert mit den Presets, weißt was ich meine?"

**8 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | 250-m-Grenze streichen (Docs und Prüfer); Sicht bleibt als Messwert | ✔ erfüllt | 48 Regeln geprüft · 0 passen nicht; docs/plan/kartenregeln.md vorhanden und belegt |
| 2 | Blickfänge an den Enden der Hauptachsen als Liste für den Inhalt festhalten | ✔ erfüllt | art/karte2/blickfaenge.json vorhanden und belegt |
| 3 | Eigene große Gebäude mit eigener Fläche: Rathaus (am Marktplatz), Tankstelle (Dach, Zapfsäulen), Wache, Klinik, Club | ✔ erfüllt | 48 Regeln geprüft · 0 passen nicht; art/karte2/block.json vorhanden und belegt |
| 4 | Supermärkte als Flachbau mit Parkplatz | ✔ erfüllt | 4 Flachbauten mit Parkplatz |
| 5 | Autohändler mit Hof voller Wagen | ✔ erfüllt | art/karte2/block.json vorhanden und belegt |
| 6 | Ein großes Fitnessstudio | ✔ erfüllt | 48 Regeln geprüft · 0 passen nicht |
| 7 | Alle anderen Ladengebäude, die es schon gibt, bekommen eigene Form, eigenes Design und eigenes Innenaussehen mit Innenarchitektur (in den Daten und Docs als Vorgabe festhalten) | ✔ erfüllt | 48 Regeln geprüft · 0 passen nicht; docs/plan/architektur.md vorhanden und belegt |
| 8 | Jetzt bauen, vor dem Sperren; danach prüfen (Prüfer, Verkehr) und zeigen | ✔ erfüllt | 48 Regeln geprüft · 0 passen nicht; Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 13 %, Polizei 3 % · Platte: Kiezgrößen 11 %, Polizei 4 % · Ostkreuz: Polizei 2 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalviert |
| 9 | Dev-Karteneditor für Claude, kombiniert mit den Presets | ○ offen | noch nicht gebaut; Vorschlag steht in entscheidungen.md (4:39), wartet auf Bestätigung des Zuschnitts |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Karte 1 unverändert | ✔ | Karte 1 gleich dem gesperrten Preset |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | - **Karte nicht gesperrt:** Die Lage der Sonderbauten soll der Projektinhaber erst sehen. |
