# Abnahme-Bericht 2026-12-10-1150-lager-offen (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b, 10d): Antwort des Projektinhabers zu Frage 10 (10.12., 01:4x, über die Koordination): „Läden ohne Lager bekommen hinten einen offenen Bereich, keine neuen Wände“ – WH66 kippen, Prüfung zuerst. Keine Liste nach der Mittagsfassung da (vor 12:00)."

**5 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: HL17/HL18 mit Ausgangswert am alten Erzeuger (HL17 rot an 24 Körpern) | ✔ erfüllt | art/karte3/h-innen/lager-offen/hl-vorher-lauf29.txt vorhanden und belegt |
| 2 | Neuer Erzeuger: alle Läden HL1–HL18 grün (Zeit-Rot 101342 war vorher schon rot) | ✔ erfüllt | art/karte3/h-innen/lager-offen/hl-neu-lauf29.txt vorhanden und belegt |
| 3 | Gegenproben rot, darunter lagerwand → HL17, lagervorn → HL18, regaltuer → HL4 | ✔ erfüllt | art/karte3/h-innen/lager-offen/hl-gegenprobe-lauf29.txt vorhanden und belegt |
| 4 | Alle Körper alt gegen neu: nur die 24 Lagerwand-Körper anders; Raum-Prüfung dieser 24 gleich wie vorher; Zugang HZ1 grün | ✔ erfüllt | art/karte3/h-innen/lager-offen/gleich-lauf29.txt vorhanden und belegt; art/karte3/h-innen/lager-offen/hz-lauf29.txt vorhanden und belegt |
| 5 | Probe mit dem neuen Erzeuger (Schalter der Hauptfassung) lädt | ✔ erfüllt | art/karte3/h-innen/lager-offen/ladetest-probe-lauf29.txt vorhanden und belegt |
| 6 | In der Spielfassung spielbar (10d(3)) | ◐ teilweise | Hauptfassung nicht neu gebaut; kommt ohne Schalter mit dem nächsten Bau (Mittagsfassung 11.12.). Welttest im Laden auf der Probe nicht gelaufen. |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-10 11:51, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-1150-lager-offen ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-1150-lager-offen ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
