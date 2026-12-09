# Abnahme-Bericht 2026-12-09-1548-h2a (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H2a Rest – Ladenräume je Ladenart fertig machen (Kurzstand H „Nächstes Paket“: die 4 neu roten Körper, Ladentür ins Treppenhaus, Lager in Läden mit Stiege, schmale Läden am Treppenhaus, Zeit des Plattenbaus, Prüflücken 16–19, 22, 23, 26); Woran fertig: alle Läden mit Tür begehbar."

**1 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüflücken 16–19, 22, 23, 26 aus dem zweiten Prüfer H2a als Prüfregeln vor dem Bau, Ausgangswert am Stand Lauf 9, Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/hl-vorher-lauf11.txt vorhanden und belegt; art/karte3/h-innen/hl-gegenprobe-lauf11.txt vorhanden und belegt |
| 2 | Erzeuger/Ladenmodul: HL1, HL3/HL4, HL7, Zeit grün über alle Läden; voller Lauf aller Körper alt gegen neu ohne neu rote Körper | ◐ teilweise | HL7 27 Läden ohne Lager (neue Wände, Frage 10), HL1/HL3/HL4 an drei Plattenbauten mit vier Läden an einer Tür (Frage 9), HL12 3, Zeit-Höchstwert rund 200 ms; voller Lauf: 2 Körper neu rot (105342 HI5, 106624 HI2) |
| 3 | Kurzstand H und Bauzettel nachgezogen; ist H2a fertig: Hauptfassung mit MH_H2, Ladetest, Welttest | ◐ teilweise | H2a nicht fertig: keine Hauptfassung mit MH_H2, kein Welttest, kein zweiter Prüfer in diesem Lauf |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Auftrag 2026-12-09-1619-k1 – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/geschichte.md ohne Nachweis · docs/plan/entscheidungen.md ohne Nachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1619-k1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1619-k1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1619-k1 (16:19) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Auftrag 2026-12-09-1619-k1 – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/geplant-nicht-im-plan.md ohne Nachweis · docs/plan/geschichte.md ohne Nachweis · docs/plan/entscheidungen.md ohne Nachweis
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1619-k1 (16:19) nicht erwähnt (Rückgabewert 1)
