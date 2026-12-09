# Abnahme-Bericht 2026-12-09-1348-h1d (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b), Paket H1d „Dinge frei von Türen“ (Meldung 09.12., 13:39: „manchmal sind solche dinge noch komisch platziert. das soll ein container sein, ist aber direkt im eingang drin. Die bankautomaten auch. Ist komisch platziert und teilweise garnicht erkennbar durch das Design des Codes“). Woran fertig: Prüfung D1–D5 grün über alle Dinge, Gegenproben rot, Sprungpunkt „Test: Dinge an der Tür“. Okay des Projektinhabers dazu (09.12.2026, 13:43, Karte, befund-dinge-tueren.md): „Okay, H1d vor H2a Rest“."

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 5**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung D0–D9 vor dem Bau, Ausgangswert rot, Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/dd-vorher.txt vorhanden und belegt; art/karte3/h-innen/dd-gegenprobe.txt vorhanden und belegt |
| 2 | Neue Lage in den Daten, Prüfung D0–D9 grün über alle Dinge | ✔ erfüllt | art/karte3/h-innen/dd-nachher.txt vorhanden und belegt |
| 3 | Im Spiel: Dinge an der neuen Lage gezeichnet, Handlungen gehen weiter; Sprungpunkt „Test: Dinge an der Tür“; zweiter Prüfer; Kurzstand | ✔ erfüllt | art/karte3/h-innen/dw-nachher.txt vorhanden und belegt; art/karte3/h-innen/dw-vorher.txt vorhanden und belegt; docs/plan/bauzettel-dinge-frei-mh.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 6 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Auftrag 2026-12-09-1418-u3b – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/bauzettel-spielstand-ab.md ohn |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1418-u3b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1418-u3b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1318-u3a (13:18) nicht erwähnt · Auftrag 2026-12-09-1418-u3b (14:18) nicht erwähnt (Rückgabewe |
| Okay-Sperre | ✔ | Okay belegt: „Okay, H1d vor H2a Rest“ (2026-12-09 13:43) für 20 gesperrte Dateien |

## Fehler
- Der Auftrag ist zu grob zerlegt: 3 Anforderungen für diesen Wortlaut
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Auftrag 2026-12-09-1418-u3b – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/bauzettel-spielstand-ab.md ohn
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1318-u3a (13:18) nicht erwähnt · Auftrag 2026-12-09-1418-u3b (14:18) nicht erwähnt (Rückgabewe
