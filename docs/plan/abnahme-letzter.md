# Abnahme-Bericht 2026-11-16-2114 (16.11.2026)

Auftrag im Wortlaut: „1. 35m grenze sollte immer gelten, oder was meinst du? 
2. Ja
3. Im Bild ist ein markierter Bereich, da ist die Haus Grundstücksverteilung noch etwas seltsam. 

Generell würde ich dir gerne eine neue Regel geben, lieber weniger Häuser mit Innenhof oder anderen logischen Designs als unlogischer Stadtbau, weißt du was ich meine? [Bild: Befund 1, roter Kreis um 1300–1415/1470–1560] — Nachtrag 21:14: „Wenn es insgesamt pro Block weniger Häuser werden, lassen die sich leichter realistisch an eine Straße platzieren, oder?“"

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Entscheidungen 1 und 2 festhalten (entscheidungen.md) | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 2 | Markierte Stelle: Ursache bis zur Codezeile, nachgewiesen | ✔ erfüllt | 320:        rng.bit_generator.state = zustand; p_, r_ = runde(None)        # kleiner Rest: die Reihen reichen bis zur Mitte (Entscheidung 22:17) |
| 3 | Neue Regel als Vorschlag (stadtbau-regeln.md), Frage Okay | ✔ erfüllt | docs/plan/stadtbau-regeln.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-16 21:15, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (15 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-16-2114 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-16-2114 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | keine Änderung an Code, Spieldatei, Kartendaten oder CLAUDE.md |
