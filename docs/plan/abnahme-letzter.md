# Abnahme-Bericht 2026-11-13-1442 (13.11.2026)

Auftrag im Wortlaut: „Wenn das mit den Straßenhöhen die ganze Zeit da war und es uns beiden nicht aufgefallen ist weil ich die map nicht richtig testen konnte, was könnte sich noch verstecken und was könnte in zukunft an ähnlichen fehlern entstehen? Sowas müssen wir testen, fixen und absehen. Du hast ein Tool gebaut um Straßengleichheit zu messen, aber erst nachdem der Fehler sehr lange unbemerkt da war. Das ist gravierend... sowas darf in Zukunft nicht mehr passieren, wir geben uns mühe und sind sorgfältig, da sollte man auch alle tools sich ausdenken und schreiben, BEVOR, nicht DANACH"

**1 erfüllt · 1 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Beantworten und testen: was könnte sich noch verstecken? | ◐ teilweise | Acht Fragen Karte gegen Welt gemessen (Befund im Systemcheck 9). Nicht gemessen: Unterführungen, Gleishöhen, alles nur fürs Auge (Bildrunde fehlt), Bildrate |
| 2 | Fixen | ○ offen | Nichts behoben: Die Befunde (Straßenhöhe, Wasser, Plätze, Türen) brauchen einen eigenen Bauschritt „Boden formen“ – Bauzettel wartet auf Okay |
| 3 | Absehen: was kann in Zukunft Ähnliches entstehen – Regel, damit es nicht mehr passiert (Werkzeuge BEVOR, nicht DANACH) | ✔ erfüllt | docs/plan/arbeitsregeln.md vorhanden und belegt; CLAUDE.md vorhanden und belegt; tools/welt_tests.sh vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 5 |
