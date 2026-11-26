# Abnahme-Bericht 2026-11-26-0929-gamedesign (26.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 9 (Plan gamedesign-1125.md): Paket 8 ÖPNV I – schlank nach der Richtung „nicht so deep“ (25.11., 13:46): Recherche Vorbild (grob), Linienplan, Halte als Orte, Busse mit festem Takt auf dem Spurnetz, Fahrschein über Geld."

**10 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-oepnv-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/oepnv-ausgangswert.txt vorhanden und belegt |
| 3 | Rechenkern ÖPNV I (Linien, Halte, Fahrplan im Takt, fern/nah, Verspätung, Parkverbot, Fahrschein) mit Node-Test auf denselben Daten; Gegenproben rot | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; art/karte3/oepnv-test.txt vorhanden und belegt |
| 4 | Linien und Halte als Daten (oepnv-daten.json) nach grobem Vorbild | ✔ erfüllt | art/karte3/oepnv-daten.json vorhanden und belegt |
| 5 | Verkehr, Fahren, Läufer, Geld, Fundament, Motor unberührt | ✔ erfüllt | unverändert |
| 6 | Probe-Spieldatei mit Sprungpunkten „Test: Bus – …“, Ladetest | ✔ erfüllt | OEPNV-WELT: ok |
| 7 | Hauptspieldatei und claude/karte3 unverändert | ✔ erfüllt | unverändert |
| 8 | Zweiter Prüfer, Befunde behoben oder genannt | ✔ erfüllt | docs/plan/bauzettel-oepnv-gd.md vorhanden und belegt |
| 9 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt |
| 10 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 11 | Wie sich Warten, Takt und Bus im Verkehr im Spiel anfühlen | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei und seine Antworten auf die Fragen in der Übergabe (keine Grafikkarte hier) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „oepnv“ um 2026-11-26 09:35, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-26-0929-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-26-0929-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 9 gesperrte Dateien |
