# Abnahme-Bericht 2026-11-12-0423 (12.11.2026)

Auftrag im Wortlaut: „Sichtweite ist super, sofern es stabil läuft. a) Dein Vorschlag. Außerdem kommt die Sichtweite ja teilweise auch auf die Höhe der Häuser an oder? (a = Lage behalten, Regel ändern: 250 m nur für Wohnstraßen; Hauptachsen dürfen lang sein, enden aber an einem Blickfang; Sichtweite begrenzt der Motor mit Dunst und Detailstufen. Dann Karte sperren.) Nachträge 4:23 und 4:24: Wo sind eigentlich die ganzen Läden und so platziert? Und haben diese eigene Gebäude mit eigenem Wert für die Designs? Die Läden müssen ja auch bestimmt groß sein um immersive zu wirken."

**3 erfüllt · 2 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Weite Sicht ist gewollt, Bedingung: es läuft stabil – als Vorgabe für den Motor festhalten (Messung in Phase 2) | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 2 | Regel H6 neu fassen (Vorschlag a): 250 m nur für Wohnstraßen und Gassen; in Docs und Prüfer | ◐ teilweise | Regel steht als H6 in Prüfer und Kartenregeln; die Karte hält sie nicht (347 Messpunkte über 250 m) – Hinweis, Entscheidung offen |
| 3 | Hauptachsen: dürfen lang sein, enden an einem Blickfang – messen und im Prüfer zeigen | ◐ teilweise | gemessen (H6b): an 17 Achsen Stellen ohne Blickfang; Blickfänge noch nicht gesetzt – Entscheidung offen |
| 4 | Frage beantworten: hängt die Sichtweite auch von der Höhe der Häuser ab? (mit Messung) | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 5 | Karte 2 sperren | ○ offen | nicht gesperrt: Ladengebäude (Änderung an der Karte) und H6 sind zu entscheiden |
| 6 | Frage: Wo sind die Läden platziert, haben sie eigene Gebäude mit eigenen Werten für die Designs? (zeigen) | ✔ erfüllt | tools/karte2_abnahme.py vorhanden und belegt; docs/plan/entscheidungen.md vorhanden und belegt |
| 7 | Läden groß genug, um immersiv zu wirken | ○ offen | Lücke benannt (Rathaus, Tankstelle, Wache, Klinik, Club, Supermärkte, Autohändler zu klein, ohne eigenes Gebäude); Vorschlag eigene Bauten – Design-Entscheidung des Projektinhabers nötig |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 46 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Karte 1 unverändert | ✔ | Karte 1 gleich dem gesperrten Preset |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | - **Karte nicht gesperrt:** wegen der Ladengebäude (Änderung an der Karte) und H6. |
