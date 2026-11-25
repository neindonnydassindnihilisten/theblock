# Abnahme-Bericht 2026-11-25-1221-gamedesign (25.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 2 (Plan gamedesign-1125.md): Paket 2 Wirtschaft I – Waren, Lager, Kasse, Preise aus preise.json, Benannte kaufen (Lohn, Miete), Hintergrund-Kaufkraft je Haus, Schicht wohlhabend (~5 %), Lkw-Lieferungen; Prüfung: Geld nur an benannten Quellen, keine negative Kasse, 30 Spieltage stabil."

**9 erfüllt · 1 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-wirtschaft-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/wirtschaft-ausgangswert.txt vorhanden und belegt |
| 3 | Rechenkern Wirtschaft (Waren, Lager, Kasse, Preise, Lohn, Miete, Hintergrund je Haus, Benannte kaufen, Wohlhabende) mit Node-Test auf denselben Daten; Gegenproben rot | ✔ erfüllt | ERGEBNIS: 17 von 17 Prüfungen, Gegenproben 53 von 53 |
| 4 | Geld entsteht und vergeht nur an benannten Quellen, keine negative Kasse, 30 Spieltage stabil | ✔ erfüllt | docs/plan/bauzettel-wirtschaft-gd.md vorhanden und belegt |
| 5 | Lkw-Lieferungen auf dem Spurnetz | ◐ teilweise | Lieferung als Ereignis mit Lieferzeit und Bezahlung gebaut und geprüft (W3); sichtbare Lkw im Verkehr folgen als Paket 2b im nächsten Lauf |
| 6 | Probe-Spieldatei mit Sprungpunkten „Test: Wirtschaft – …“, Ladetest (Prüfsumme Seite = Node) | ✔ erfüllt | WIRTSCHAFT-WELT: ok; GELD-WELT: ok |
| 7 | Hauptspieldatei und claude/karte3 unverändert | ✔ erfüllt | unverändert |
| 8 | Zweiter Prüfer, Befunde behoben oder genannt | ✔ erfüllt | docs/plan/bauzettel-wirtschaft-gd.md vorhanden und belegt |
| 9 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt |
| 10 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 11 | Wie sich die Wirtschaft im Spiel anfühlt | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 2 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „wirtschaft“ um 2026-11-25 13:26, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 10 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-25-1221-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-25-1221-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 9 gesperrte Dateien |
