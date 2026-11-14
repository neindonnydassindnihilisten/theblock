# Abnahme-Bericht 2026-11-14-2203 (14.11.2026)

Auftrag im Wortlaut: „Bild 1: graue Linien am Markt … Bild 2: Diese Kreuzung ist nicht richtig … 1. Ja 2. Vorschläge passen. 3. Auf gehts. · Schritt 4 und 5 gleichzeitig machen?"

**3 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Antworten festhalten | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 2 | Graue Linien am Markt beheben | ✔ erfüllt | tools/karte3/welt3.py vorhanden und belegt |
| 3 | Bauzettel Schritte 4 und 5 zum Okay, mit Kreuzungen als Lieferung 0 | ✔ erfüllt | docs/plan/bauzettel-karte3-schritt4-5.md vorhanden und belegt |
| 4 | Unlogische Kreuzungen beheben | ○ offen | Zehn Stellen gemessen; gebaut wird nach dem Okay zum Bauzettel (Lieferung 0). |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 5 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-14 22:07, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
