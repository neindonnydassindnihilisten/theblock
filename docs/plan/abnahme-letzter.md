# Abnahme-Bericht 2026-11-15-1600 (15.11.2026)

Auftrag im Wortlaut: „Wie sauber müssen die Linien aneinander liegen? Es gibt teilweise noch Lücken zwischen den Linien. Das weiß ich eben nicht, vom Hausgrundstüclk her sollte das passen, weiß nicht ob das beim Häuser bauen später zu Problemen führen könnte. · 2. Ja · 3. Ja · 4. Wie du es für richtig hälst [Anhang: Bildschirmfoto der Stelle (1476, 1639), jetzt]"

**1 erfüllt · 3 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Frage beantwortet: wie genau die Linien sein müssen und warum (Lieferung B), mit Messung der Lücken | ✔ erfüllt | docs/plan/nachpruefung-1115.md vorhanden und belegt |
| 2 | Prüfung F14 (Linienenden treffen eine andere Linie oder den Blockrand) mit Gegenprobe und Ausgangswert; Lücken geschlossen | ◐ teilweise | 5 offene Enden (0,1 %) bleiben, größte 2,1 m; Karte in art/karte3 erst nach dem Okay zur Probe |
| 3 | Antworten 2–4 eingetragen und umgesetzt: 50er als Wohnhof, Kleinsiedlung als Vorbild SB9, Ecken Altstadt, Gewerbe/Hafen/Speicher | ◐ teilweise | Siedlung erreicht 1 : 3 und 600 m² nicht (Blöcke zu flach) und heißt „20er“ bei einem Vorbild der 30er – Entscheidung des Projektinhabers; Altstadt-Ecke bleibt 20 m (14 m verworfen) |
| 4 | Probe neu, zweiter Prüfer zu den Änderungen, Bilder an den Projektinhaber | ◐ teilweise | Okay des Projektinhabers zur Probe |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-15 16:32, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (14 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✗ | FEHLER: erst Probe, dann Stadt – Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1) |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-15-1600 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |

## Fehler
- Daueranforderung „Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay)" nicht bestanden – FEHLER: erst Probe, dann Stadt – Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1)
