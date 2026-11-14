# Abnahme-Bericht 2026-11-14-0140 (14.11.2026)

Auftrag im Wortlaut: „(auf den Vorschlag: Startbefehl, strengere Abnahme, Quellen-System für Ufer und Kanten, Bauzettel A gegen die Quellen nachprüfen) Okay."

**6 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Startbefehl vor jedem Bauschritt (Uhrzeit, Quellen-Check, Leseliste, Fehlerliste, Kurzregeln, Stempel) | ✔ erfüllt | tools/start.py vorhanden und belegt |
| 2 | Abnahme prüft Startstempel und Quellen-Check für das System des Auftrags | ✔ erfüllt | ok – Start für „ufer“ um 2026-11-14 01:43, Quellen-Check bestanden |
| 3 | Abnahme prüft Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend) | ✔ erfüllt | tools/regelcheck.py vorhanden und belegt; ok – Uhrzeiten stimmen |
| 4 | Abnahme prüft, dass neue Bauzettel „Quellen“ und „Annahmen“ haben | ✔ erfüllt | tools/regelcheck.py vorhanden und belegt; ok – neue Bauzettel haben Quellen und Annahmen |
| 5 | Quellen-Check weltaufbau reparieren, Quellen-System für Ufer und Kanten anlegen | ✔ erfüllt | Quellen-Check bestanden. |
| 6 | Bauzettel A gegen die Quellen nachprüfen und Abweichungen zeigen | ✔ erfüllt | docs/plan/bauzettel-ufer-kanten.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „ufer“ um 2026-11-14 01:43, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
