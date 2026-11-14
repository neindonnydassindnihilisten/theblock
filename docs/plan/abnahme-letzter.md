# Abnahme-Bericht 2026-11-14-0312 (14.11.2026)

Auftrag im Wortlaut: „Einverstanden, los gehts"

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Entscheidung festhalten: Grundstücke auf Ebenen, Straßen gleiten; Okay für B1 | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 2 | B1 bauen: Ebenen für Höfe, Plätze, Häuser; Kreuzungen eben; Hanghäuser H3; Stufen mit Bauwerk-Art; Karte und Welt neu erzeugt | ◐ teilweise | Hanghäuser nach H3 als Daten je Haus, Türrichtung an 7 Läden, Brückenenden (C), Plätze auf Ebenen, Treppen als richtige Treppen – zweiter Teil von B1 |
| 3 | B1 messen: Ebenen-Prüfung, Sturzkarte, Kartenvergleich, Sammellauf – vorher und nachher | ✔ erfüllt | docs/plan/bauzettel-generator.md vorhanden und belegt |
| 4 | Sprungpunkte „Test: …“ für B1 und Lieferung der Spieldatei | ✔ erfüllt | tools/welt_bau.py vorhanden und belegt; tools/welt_bau.py vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 6 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-14 03:13, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
