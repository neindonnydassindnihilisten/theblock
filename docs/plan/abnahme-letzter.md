# Abnahme-Bericht 2026-12-10-0949-hf1-probe (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): HF1 Fassadensystem, nächster Schritt nach Kurzstand H Lauf 26 – Probe an 4–6 Häusern in eigener Datei (MH_HF=1), Teile statt alter Ladenbilder, Bildrunde vorher/nachher, zweiter Prüfer; Vermerk „Stil nicht abgenommen“ (Frage 24). Ab 10:00 nichts in die Spieldatei."

**5 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: Welttest HP1–HP3 (Loch des Erzeugers = gezeichnetes Glas, ganzes Feld der Achse); Ausgangswert Hauptfassung rot | ✔ erfüllt | art/karte3/fassade/hp-vorher-lauf27.txt vorhanden und belegt |
| 2 | Probe mit MH_HF=1 MH_HFP=1: HP1–HP3 grün (Fassung 2 nach dem zweiten Prüfer) | ✔ erfüllt | art/karte3/fassade/hp-probe-lauf27.txt vorhanden und belegt |
| 3 | Gegenproben am Prüfling rot: glas10, tuerbreit, aus | ✔ erfüllt | art/karte3/fassade/hp-gegenprobe-glas10-lauf27.txt vorhanden und belegt; art/karte3/fassade/hp-gegenprobe-tuerbreit-lauf27.txt vorhanden und belegt; art/karte3/fassade/hp-gegenprobe-aus-lauf27.txt vorhanden und belegt |
| 4 | Bildrunde aus Sicht der Figur vorher/nachher an den sechs Läden | ✔ erfüllt | art/karte3/fassade/probe27/bildrunde-lauf27.jpg vorhanden und belegt |
| 5 | Zweiter Prüfer, Befunde behoben oder als Frage | ◐ teilweise | Fragen 25–27 (Seitenfeld neben der Tür, Rückversatz, Material je Gebiet) und Stil (Frage 24) beim Projektinhaber; Gegenprobe spiegelverkehrt/Eckvariante, Fälle neu erzeugt/Sicht von oben/EG 3,6 nicht im Welttest |
| 6 | Hauptfassung unverändert (baut ohne MH_HFP) | ✔ erfüllt | tools/karte3/welt3.py vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-10 09:51, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0949-hf1-probe ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0949-hf1-probe ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
