# Abnahme-Bericht 2026-12-10-0818-ue1b (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b, 10d(5)): Paket Ü1b – Rest von Ü1 „Ein Speicherweg“ (mechaniken-plan.md Ü1; zweiter Prüfer Ü1, Befund 3): eigene Autos (autohaendler.js) und Getragenes/Abgelegtes (inventar.js) stehen noch in keinem Spielstand – anmelden mit lesen, prüfen, schreiben."

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Autos und Inventar stehen im Spielstand (SWB1; Gegenprobe autos_fehlt rot) | ✔ erfüllt | art/karte3/ue1/speicherweg-b-lauf.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-autos_fehlt.txt vorhanden und belegt |
| 2 | Speichern → Laden gibt dieselben eigenen Wagen (Lage, Zustand, Tuning, Wrack, einsteigbar) und dasselbe Inventar (SWB2, SWB3; Gegenproben tuning, wagen, zaehler, lager rot) | ✔ erfüllt | art/karte3/ue1/speicherweg-b-lauf.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-tuning.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-wagen.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-zaehler.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-lager.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-sperre.txt vorhanden und belegt |
| 3 | Kaputte Teile abgelehnt, nichts geändert (SWB4; Gegenprobe pruef rot); Stand von Ü1 ohne die Teile lädt (SWB5; Gegenprobe streng rot) | ✔ erfüllt | art/karte3/ue1/speicherweg-b-lauf.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-pruef.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-streng.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-doppelt.txt vorhanden und belegt; art/karte3/ue1/speicherweg-b-gegenprobe-zu_streng.txt vorhanden und belegt |
| 4 | In der Seite: Welttest auf der Probe grün, Gegenprobe seite rot; Ladetest – Hauptfassung baut die Mittagsfassung (10:17) | ◐ teilweise | in der Hauptfassung erst mit der Mittagsfassung 10:17 (strang-lauf.md 10c/10d) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „spielstand“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabew |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0818-ue1b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0818-ue1b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „spielstand“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabew
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
