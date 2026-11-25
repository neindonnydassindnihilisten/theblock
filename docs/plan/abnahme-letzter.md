# Abnahme-Bericht 2026-11-25-1135-gamedesign (25.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 1 (Plan gamedesign-1125.md): Paket 1 Geld – Bargeld, Konto, Verstecke, schwarz/sauber, Verlust; Anzeige kurz bei Änderung + Portemonnaie."

**8 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und kurzer Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-geld-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert (vor dem Kern) | ✔ erfüllt | art/karte3/geld-ausgangswert.txt vorhanden und belegt |
| 3 | Rechenkern src/k3/geld.js (Hülle wie fundament.js, fester Schritt) mit Node-Test auf denselben Daten wie das Spiel; Gegenproben schlagen an | ✔ erfüllt | ERGEBNIS: 17 von 17 Prüfungen, Gegenproben 37 von 37 |
| 4 | Probe-Spieldatei mit Sprungpunkten „Test: Geld – …“ in „Neu zum Testen“, Ladetest (Prüfsumme Seite = Node) | ✔ erfüllt | GELD-WELT: ok; 3 |
| 5 | Hauptspieldatei und Zweig claude/karte3 unverändert | ✔ erfüllt | unverändert |
| 6 | Zweiter Prüfer („Was davon gibt es in echt nicht?“), Befunde behoben oder genannt | ✔ erfüllt | docs/plan/bauzettel-geld-gd.md vorhanden und belegt |
| 7 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3 mit „entschieden nach Vorschlag, 25.–27.11., kippbar“ | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt |
| 8 | Übergabe der Gamedesign-Läufe neu gefasst (Stand, Messung, offen, nächstes Paket, Sprungpunkte) | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 9 | Wie sich Geld im Spiel anfühlt (Anzeige, Bedienung) | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei; Aussehen ist Platzhalter |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „geld“ um 2026-11-25 12:01, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-25-1135-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-25-1135-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 7 gesperrte Dateien |
