# Abnahme-Bericht 2026-12-03-1741-autos-haengen (03.12.2026)

Auftrag im Wortlaut: „Kollege, 03.12.2026, 17:41: „hier nochmal der ordner, nutze ihn. außerdem wichtig: die autos bleiben immer hängen, wenn sie miteinander kollidieren, man kann zwar aussteigen, aber sich nicht mehr bewegen.“ — Auswahl: „Echtes Auto-Rechteck, im Motor (Vorschlag)“ und zu den Fällen „Weiß nicht genau“."

**5 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Ordner „Generierte Visuals“ nutzen: nachsehen, was für die UI brauchbar ist | ✔ erfüllt | docs/plan/uebergabe.md vorhanden und belegt |
| 2 | Gemeldeten Fehler erst beantworten: Stelle und Ursache bis zur Codezeile nachgewiesen, Vorschlag, Frage | ✔ erfüllt | docs/plan/bauzettel-aussteigen.md vorhanden und belegt |
| 3 | Nach dem Okay: Figur kommt nach dem Aussteigen weg (Rechteck statt Kreis) | ✔ erfüllt | art/karte3/aussteigen-pruefung.txt vorhanden und belegt |
| 4 | Autos verkeilen sich nicht mehr miteinander (Heranfahren ohne 2-m-Wand, danach rückwärts) | ✔ erfüllt | art/karte3/aussteigen-pruefung.txt vorhanden und belegt |
| 5 | Fahren und alles andere bleibt heil: Fahrtests, Spiel- und UI-Tests, Ladetest beider Dateien | ✔ erfüllt | art/karte3/aussteigen-pruefung.txt vorhanden und belegt |
| 6 | Weitere Fälle nachstellen (Kollege: „Weiß nicht genau“): eigenes Auto gegen Verkehr | ◐ teilweise | nur ein Fall nachgestellt (Rammen eines stehenden Verkehrsautos: Unfall gezählt, eigenes Auto kommt rückwärts weg, das Verkehrsauto steht weiter); Verkehr untereinander nicht nachgestellt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „fahren“ um 2026-12-03 17:50, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-03-1741-autos-haengen ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Übergabe neu gefasst |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Echtes Auto-Rechteck, im Motor (Vorschlag)“ (03.12.2026, 17:49 (Auswahlfenster nach dem Befund)) für 5 gesperrte Dateien |
