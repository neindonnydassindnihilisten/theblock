# Abnahme-Bericht 2026-12-09-0949-h1c (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): zuerst die Vorprüfung zu WH27 (Ladentüren an der Hausecke, Antwort 09:46), dann H1c Einbau des Raum-Erzeugers in die Welt im Umkreis 60 m."

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Vorprüfung WH27 aufgeschrieben (Nutzer, Lage, Ergebnis) – bei Problemen Frage statt Bau | ✔ erfüllt | docs/plan/wahlen-h.md vorhanden und belegt; art/karte3/h-innen/h1-ladenecke.txt vorhanden und belegt |
| 2 | Weltprüfung test/k3-haus-innen-welt.cjs HW1–HW8 vor der Schicht geschrieben, Ausgangswert rot | ✔ erfüllt | art/karte3/h-innen/hw-vorher.txt vorhanden und belegt |
| 3 | Schicht in der Hauptfassung, Weltprüfung grün, Gegenproben (tuerzu, bodenweg, ohne) rot | ✔ erfüllt | art/karte3/h-innen/hw-nachher.txt vorhanden und belegt; art/karte3/h-innen/hw-gegenprobe-tuerzu.txt vorhanden und belegt; art/karte3/h-innen/hw-gegenprobe-bodenweg.txt vorhanden und belegt; art/karte3/h-innen/hw-gegenprobe-kamera.txt vorhanden und belegt; art/karte3/h-innen/hw-gegenprobe-aussen.txt vorhanden und belegt; art/karte3/h-innen/ladetest-h1c.txt vorhanden und belegt |
| 4 | Zweiter Prüfer als Subagent, Befunde behoben oder mit Grund offen | ✔ erfüllt | docs/plan/bauzettel-haeuser-innen-mh.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „aktionen“ nach 2026-12-09 10:19 (letzter Start: haeuser-innen 2026-12-09 08:55) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/ausbau-1127.md ohne Nachwe |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1019-u1b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1019-u1b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 7 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „aktionen“ nach 2026-12-09 10:19 (letzter Start: haeuser-innen 2026-12-09 08:55) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/ausbau-1127.md ohne Nachwe
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
