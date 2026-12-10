# Abnahme-Bericht 2026-12-10-0749-hf1b (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b, 10d(4)): HF1 Fassadensystem, EG Gründerzeit-Altbau – Teil HF1b: Erzeuger und Schicht H1b nehmen Schaufenster, Ladentür und Haustür aus dem Planer (eine Quelle für Bild, Loch und Durchgang, LH44), nur hinter eigenem Schalter MH_HF=1. Auftrag des Projektinhabers 10.12., 03:14; Okay Bauzettel 03:22 (Probe zuerst)."

**2 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: HF4 (Verkaufsraum hinter jeder Achse der Ladenzone) in test/k3-fassade.cjs mit Ausgangswert und Gegenprobe | ✔ erfüllt | art/karte3/fassade/hf4-gegenprobe-lauf25.txt vorhanden und belegt; art/karte3/fassade/hf-vorher-lauf25.txt vorhanden und belegt |
| 2 | Erzeuger mit Plan: HF1b (Loch = Durchgang/Öffnung) grün, HF1c/HF2a/HF3 bleiben grün | ◐ teilweise | HF4 12 rot (Lager hinter Schaufenster, Frage 22; Hausflur L227; L116 nicht untersucht) |
| 3 | Ohne Schalter alle Körper Byte-gleich zum Stand vor dem Lauf (k3-innen-gleich) | ✔ erfüllt | art/karte3/fassade/gleich-ohne-schalter-lauf25.txt vorhanden und belegt |
| 4 | Mit Schalter: alle Körper alt gegen neu, HL/HI/HZ nicht schlechter; Probe mit MH_HF=1 lädt (Ladetest) | ◐ teilweise | HI2 551 und HL8 328 rot gegen die Tabelle (Frage 23), HI1 L479 (WH107) |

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
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 20 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „spielstand“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabew
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
