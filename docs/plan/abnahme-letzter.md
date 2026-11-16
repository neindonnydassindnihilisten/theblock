# Abnahme-Bericht 2026-11-16-2253 (16.11.2026)

Auftrag im Wortlaut: „1. Ja
2. Hof-Grundstück
3. Siehe Bilder

Ansonsten besser glaube ich [Bild: Probe 2-befund1, rote Ellipse um 1340–1430/1500–1555, roter Kreis um 1290–1335/1555–1625]"

**3 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Entscheidungen festhalten (entscheidungen.md, stadtbau-regeln.md) | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt; docs/plan/stadtbau-regeln.md vorhanden und belegt |
| 2 | Prüfer: P5-Tiefe ab der Front, Gegenprobe nur über Grenzwerte, Fälle eck/zus/hof; Ausgangswerte neu | ◐ teilweise | umgesetzt und Gegenprobe ok, aber zweiter Prüfer L2c Befunde 12–17: Eckgrenze 61 m an jedem Winkel, P4 wählt die Front mit weniger Fehlern statt der eigenen, Ausnahme für drei Fronten prüft das Durchgehen nicht, Tiefe bis zur nächsten Front, Hof-Gegenprobe nur über den Merker, Ausgabe bei --gegenprobe. |
| 3 | Markierte Stellen: Ursache bis zur Codezeile | ✔ erfüllt | docs/plan/auftraege.json vorhanden und belegt |
| 4 | Teilung nach den Entscheidungen als neue Probe mit Bildern | ◐ teilweise | Probe gebaut (keine Stufen, 18 m, Wahl nach festem Maß, flache Blöcke durchgehend), aber nicht baureif: Befunde L2c 1–11 (große Eckgrundstücke, falsch markierte Eckgrundstücke, 70-m-Hof nicht geprüft, Sprung nur in flachen Blöcken, „zu schief“ nicht gemessen); misst schlechter als die zweite Probe. |
| 5 | Zweiter Prüfer vor dem Zeigen | ✔ erfüllt | docs/plan/bauzettel-karte3-geometrie.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-16 22:53, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (16 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Probe, Prüfer und Okay vor dem Bau |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-16-2253 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „1. Ja“ (22:53) für 2 gesperrte Dateien |
