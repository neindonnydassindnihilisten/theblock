# Abnahme-Bericht 2026-11-18-2050 (18.11.2026)

Auftrag im Wortlaut: „ok, das auto ist viel zu langsam, ich will den turbo gt als referenz. – Auswahl: 1. Wagen wählbar im Dev-Menü 2. Passt so (Turbo GT 220 km/h, 0–100 in 4,6 s) 3. Ja, eigene Prüfung (Drift beim Turbo GT) 4. Rostlaube bleibt langsam"

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: test/k3-drift.cjs --wagen sport (D1–D7 mit Tempo des Turbo GT, dazu Grundwerte Spitze/Anzug/Bremsweg), Ausgangswert | ✔ erfüllt | DRIFT: 3 nicht bestanden – D1 Drift halten, D5 Tempo im Drift, D4 nur Handbremse |
| 2 | Turbo GT besteht die Drift-Prüfung; Rostlaube weiter grün (k3-drift, k3-fahren) | ✔ erfüllt | DRIFT: ok; DRIFT: ok; FAHREN: ok |
| 3 | Entwickler-Menü: Wagen wählen (17), „Auto hierher“ bringt den gewählten, Start mit Turbo GT; Welttest und Ladetest | ✔ erfüllt | 1; 1 |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 20:52, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-18-2050 braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-2050 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-18-2050 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „ok, das auto ist viel zu langsam, ich will den turbo gt als “ (18.11.2026, 20:52) für 13 gesperrte Dateien |
