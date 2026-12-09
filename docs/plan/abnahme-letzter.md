# Abnahme-Bericht 2026-12-09-0519-m1b (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b): M1b – Handlungen der C-Kerne (Leben, Nahkampf, Schuss, Wurf, Inventar, Crews, Szenen) in der Aktionsschicht."

**4 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | C-Kerne in der Gesamtwelt der Prüfung wie in der Spieldatei | ✔ erfüllt | src/k3/gesamt_c.js vorhanden und belegt; art/karte3/aktionen-lauf.txt vorhanden und belegt |
| 2 | Prüfung zuerst: Soll-Liste und Fälle für M1b, Ausgangswert rot | ✔ erfüllt | art/karte3/aktionen-m1b-ausgangswert.txt vorhanden und belegt |
| 3 | Handlungen der C-Kerne in aktionen.js, A1–A8 grün, Gegenproben rot | ✔ erfüllt | art/karte3/aktionen-lauf.txt vorhanden und belegt; art/karte3/aktionen-gegenproben.txt vorhanden und belegt; Liste aktuell |
| 4 | Zusammenspiel: Schlag auf Crew-Mitglied ändert Respekt, Eingreifen beendet Szene | ✔ erfüllt | art/karte3/aktionen-lauf.txt vorhanden und belegt |
| 5 | Im Spiel sichtbar (Einbau, Sprungpunkte) | ○ offen | M1c: Einbau in die Hauptfassung mit Taste und Sprungpunkten „Test: Aktion – …“; M1b ändert die Spieldatei nicht |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „haeuser-innen“ nach 2026-12-09 05:48 (letzter Start: aktionen 2026-12-09 05:21) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/bauzettel-innen-ab.md ohne Nachweis · docs/plan/architektur.md ohne Nachweis · do |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0548-h1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0548-h1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „haeuser-innen“ nach 2026-12-09 05:48 (letzter Start: aktionen 2026-12-09 05:21) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/bauzettel-innen-ab.md ohne Nachweis · docs/plan/architektur.md ohne Nachweis · do
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
