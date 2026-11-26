# Abnahme-Bericht 2026-11-26-1223-gamedesign (26.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 10 (Plan gamedesign-1125.md): Paket 9 ÖPNV II, erster Teil 9a – Einsteigen, Mitfahren mit Vorspulen, Fahrschein entwerten bzw. beim Fahrer kaufen, Kontrolleure, Schwarzfahren 60 DM (Bus). Straßenbahn und Taxi als 9b im nächsten Lauf."

**9 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-mitfahren-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/mitfahren-ausgangswert.txt vorhanden und belegt |
| 3 | Rechenkern Mitfahren (einsteigen, mitfahren, aussteigen, vorspulen, Fahrschein beim Fahrer, Kontrolleure, 60 DM) mit Node-Test auf denselben Daten; Gegenproben rot | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; art/karte3/mitfahren-test.txt vorhanden und belegt |
| 4 | ÖPNV I, Verkehr, Geld, Fahren, Läufer, Fundament, Motor unberührt | ✔ erfüllt | unverändert |
| 5 | Probe-Spieldatei mit Sprungpunkten „Test: Mitfahren – …“, Ladetest | ✔ erfüllt | MITFAHREN-WELT: ok |
| 6 | Hauptspieldatei und claude/karte3 unverändert | ✔ erfüllt | unverändert |
| 7 | Zweiter Prüfer, Befunde behoben oder genannt | ✔ erfüllt | docs/plan/bauzettel-mitfahren-gd.md vorhanden und belegt |
| 8 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt |
| 9 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 10 | Taxi und Straßenbahn (Rest von Paket 9) | ○ offen | Paket 9b im nächsten Lauf (Teilung nach Vorschlag, gamedesign-1125.md Wahlen Lauf 10) |
| 11 | Wie sich Mitfahren, Vorspulen und Kontrolle im Spiel anfühlen | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei und seine Antworten auf die Fragen in der Übergabe (keine Grafikkarte hier) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „oepnv“ um 2026-11-26 12:24, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-26-1223-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-26-1223-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 8 gesperrte Dateien |
