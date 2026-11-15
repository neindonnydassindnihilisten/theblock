# Abnahme-Bericht 2026-11-15-2105 (15.11.2026)

Auftrag im Wortlaut: „Wir machen jetzt weiter, es reicht. Lass die Stadt bauen."

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Generator teilt alle Blöcke mit der Geometrie der Probe (probe_geometrie.py); Linien kommen aus den Vielecken, nicht aus dem Feldraster | ✔ erfüllt | tools/karte3/flaechen.py vorhanden und belegt; tools/karte3/geometrie.py vorhanden und belegt |
| 2 | Messung über die ganze Stadt: lückenlos, ohne Überlappung, keine Streifen, jedes Grundstück an der Straße | ◐ teilweise | 9 von 254 Blöcken über der Grenze (17 Streifen, Überlappung in 2, 1 ohne Straße); Bauprüfung: 54 Dreiecke, mehr Streifen, 38 offene Linienenden – befunde-1115-2105.md |
| 3 | Karte und Spieldatei neu gebaut, Ladetest und Sturzkarte bestanden | ✔ erfüllt | dist/der-block-karte3.html vorhanden und belegt |
| 4 | Zweiter Prüfer läuft auf die Probe; Befunde gehen an den Projektinhaber, nichts wird ohne Okay danach geändert | ✔ erfüllt | docs/plan/befunde-1115-2105.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 8 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-15 21:22, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (14 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Probe, Prüfer und Okay vor dem Bau |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Übergabe neu gefasst |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir machen jetzt weiter, es reicht. Lass die Stadt bauen.“ (21:05) für 6 gesperrte Dateien |
