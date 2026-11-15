# Abnahme-Bericht 2026-11-15-2041 (15.11.2026)

Auftrag im Wortlaut: „Ja mach.."

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Probe-Werkzeug: Teilung nach SB5 als reine Geometrie (Vielecke, gerade Schnitte), ohne Feldraster; Breiten und Kopfzone aus den bestehenden Werten (flaechen.NUTZUNGEN, teilung.breiten, KOPF_AB, KOPF_TIEFE) | ✔ erfüllt | tools/karte3/probe_geometrie.py vorhanden und belegt |
| 2 | Probebild der neun gemeldeten Blöcke: links die Karte heute, rechts die Probe; Vorbild Hamburg daneben | ✔ erfüllt | art/karte3/probe-geometrie.png vorhanden und belegt |
| 3 | Messung an der Probe: Flächen lückenlos und ohne Überlappung, keine Streifen (≥ 60 m und ≥ 5 × so lang wie breit), Seitengrenzen rechtwinklig zur eigenen Straße; dazu jedes Grundstück an der Straße (mindestens 3 m Rand an der Gehwegkante) | ✔ erfüllt | Messung der Probe: lückenlos, ohne Überlappung, keine Streifen, alle an der Straße (Lücke und Überlappung je höchstens 0,5 % der Blockfläche, keine Streifen, jedes Grundstück an der Straße) |
| 4 | Nichts an Stadt, teilung.py, flaechen.py, karte.json und Spieldatei geändert | ✔ erfüllt | unverändert |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-15 20:55, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (14 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-15-2041 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-15-2041 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Ja mach..“ (20:40) für 1 gesperrte Dateien |
