# Abnahme-Bericht 2026-11-18-2128-fahren (18.11.2026)

Auftrag im Wortlaut: „Passt, los – Okay zu Fassung 7 (Drift bei 40–50 km/h auf 6–8 m, bei 75 km/h höchstens 15 m, kaum Tempoverlust, Fahrtrichtung zieht zur Nase plus mehr Haftung, Grip-Kurven bei 50 km/h ≤ 15 m, Lenkung 0,1 s und 30° bei 80 km/h, Tastatur, Turbo GT und Rostlaube, Sprungpunkte enge Ecke mit Prüfung in der Welt)"

**1 erfüllt · 3 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: E1–E4 in test/k3-drift.cjs (Rostlaube und Turbo GT), Ausgangswert Fassung 6 | ✔ erfüllt | DRIFT: 5 nicht bestanden – D7 Lenkeinschlag, E1 enger Drift, E2 Tempo im Drift, E3 Grip-Kurve, E4 Lenkung |
| 2 | Fassung 7 in src/k3/fahren.js besteht k3-drift (beide Wagen) und k3-fahren | ◐ teilweise | E6 (Überschießen nach der 90°-Ecke) nicht bestanden, beide Wagen |
| 3 | Sprungpunkte „Test: Fahren – enge Ecke“ und Welttest test/k3-ecke-welt.cjs: Drift mit 45 km/h durch eine Wohnstraßen-Ecke bleibt auf der Fahrbahn | ◐ teilweise | Turbo GT schafft keine der beiden Ecken; Gegenprobe des Welttests schlägt nicht an |
| 4 | Spieldatei, Welt-, Cockpit-, Wagenwahl- und Ladetest grün; hochgeladen | ◐ teilweise | nur als Probedatei (Hauptspieldatei unverändert), weil E6 und Ecken-Welttest für den Turbo GT offen sind |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 21:37, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-18-2128-fahren braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-2128-fahren ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-18-2128-fahren ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Passt, los – Okay zu Fassung 7 (Drift bei 40–50 km/h auf 6–8“ (18.11.2026, 21:28) für 9 gesperrte Dateien |
