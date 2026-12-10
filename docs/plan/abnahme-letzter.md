# Abnahme-Bericht 2026-12-10-0618-n1 (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b, 10c/10d), Pakete N1 und N2 laut mechaniken-plan.md. Auftrag des Projektinhabers 10.12., 03:33: „Bitte mach auch wieder unterschiedliche NPCs rein und auch Polizei usw. Bis jetzt ist es immer noch überall der gleiche dude“; Fehler gemeldet 10.12., 03:33: Leute spiegeln die Eingaben des Spielers."

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | N2: Ursache bis zur Codezeile nachgewiesen; Welttest: Spieler rennt, springt – keine andere Figur übernimmt Zustand oder Haltung; Ausgangswert vor dem Bau rot; Gegenprobe (Kopplung wieder an) rot | ✔ erfüllt | art/karte3/n1/leute-welt-ausgangswert.txt vorhanden und belegt; art/karte3/n1/leute-welt.txt vorhanden und belegt; art/karte3/n1/leute-welt-gegenprobe-spiegel.txt vorhanden und belegt |
| 2 | N1: in einem Bildausschnitt mit ≥ 10 Leuten ≥ 5 verschiedene Erscheinungen; Polizei erkennbar anders; Ausgangswert rot; Gegenprobe alle gleich rot | ✔ erfüllt | art/karte3/n1/leute-welt-ausgangswert.txt vorhanden und belegt; art/karte3/n1/leute-welt.txt vorhanden und belegt; art/karte3/n1/leute-welt-gegenprobe-gleich.txt vorhanden und belegt |
| 3 | Hauptfassung mit N1/N2 gebaut, Ladetest grün, Sprungpunkt „Test: …“ in Neu zum Testen | ✔ erfüllt | art/karte3/n1/ladetest.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✗ | FEHLER (1): (Rückgabewert 1) |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 5 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „npc“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/npc-system.md ohne Nachweis · docs/plan |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0618-n1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0618-n1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 5 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „npc“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/npc-system.md ohne Nachweis · docs/plan
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
