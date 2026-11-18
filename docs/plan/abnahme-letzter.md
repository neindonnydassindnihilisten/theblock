# Abnahme-Bericht 2026-11-18-2018 (18.11.2026)

Auftrag im Wortlaut: „1. Nur Handbremse 2. Mittel 3. Etwas 4. Bis etwa 45° 5. Mittel 6. Ja 7. Wie in der PDF 8. Gleich Grundgerüst für alle (Auswahlfenster; davor 20:18: „find ich gut, aber stell mir die fragen wie sonst auch als auswahlfenster“)"

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung D1–D6 vor dem Bau (test/k3-drift.cjs), Ausgangswert Fassung 5, Gegenprobe | ✔ erfüllt | DRIFT: 5 nicht bestanden – D1 Drift halten, D5 Tempo im Drift, D1b Bereich, D7 Lenkeinschlag, D8 Wagen |
| 2 | Fassung 6 in src/k3/fahren.js: Gegenlenken voll, Hilfe mittel, Heck gutmütig, Gierdämpfung gegen Dreher, Lenkung 35°→12°, D1–D6 bestanden | ✔ erfüllt | DRIFT: ok |
| 3 | Fahrwerte für alle 17 Wagen des alten Spiels in WAGEN (Grundgerüst, eigene Wahl, kippbar) | ✔ erfüllt | D8 Wagen: 17 von 17 in der Tabelle; Rangfolge der Spitze verletzt: 0; Befunde: keine |
| 4 | Alte Fahrtests (k3-fahren, Welt) weiter grün; Spieldatei mit Sprungpunkten „Test: Fahren – Drift …“; Ladetest | ✔ erfüllt | FAHREN: ok; 1 |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 20:23, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-18-2018 braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-2018 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-18-2018 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „1. Nur Handbremse 2. Mittel 3. Etwas 4. Bis etwa 45° 5. Mitt“ (18.11.2026, 20:18) für 11 gesperrte Dateien |
