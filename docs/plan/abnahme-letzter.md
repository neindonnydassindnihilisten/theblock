# Abnahme-Bericht 2026-12-10-0248-hfenster (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b), Reihenfolge aus Kurzstand H (Antworten 10.12., 01:4x), Punkt 2: Löcher aufs gemalte Fenster (Frage 8: Fensterlöcher genau auf das gemalte Fenster, Tabelle je Bild; Befund Ladenfront, Prüfstelle 102455/L145)."

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Tabelle je Bild (alle Fassadenbilder mit Fenster oder Tür), Selbstprüfung als Überlagerungsblatt | ✔ erfüllt | art/karte3/h-innen/fensterbild.json vorhanden und belegt |
| 2 | Welttest HF8: jedes geschnittene Loch liegt auf dem gemalten Rechteck seines Bildes; Prüfstelle L145; Ausgangswert rot, Gegenprobe Achse rot | ✔ erfüllt | art/karte3/h-innen/hf8-lauf20.txt vorhanden und belegt; art/karte3/h-innen/hf8-vorher-lauf20.txt vorhanden und belegt; art/karte3/h-innen/hf8-gegenprobe-achse-lauf20.txt vorhanden und belegt |
| 3 | H1b-Prüfungen HF1–HF7 und Haus-Prüfung HW1–HW8 bleiben grün | ✔ erfüllt | art/karte3/h-innen/hf-lauf20.txt vorhanden und belegt; art/karte3/h-innen/hw-lauf20.txt vorhanden und belegt |
| 4 | Zweiter Prüfer, Befunde behandelt; Einbau in die Hauptfassung | ◐ teilweise | Paket ausgesetzt: Befunde nur gesichert (pruefer-fensterbild-lauf20.md), keine Hauptfassung |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 4 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „aktionen“ nach 2026-12-10 03:19 (letzter Start: haeuser-innen 2026-12-10 03:36) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/ausbau-1127.md ohne Nachwe |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0319-m1b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0319-m1b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 3 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „aktionen“ nach 2026-12-10 03:19 (letzter Start: haeuser-innen 2026-12-10 03:36) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/gamedesign-1125.md ohne Nachweis · docs/plan/ausbau-1127.md ohne Nachwe
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
