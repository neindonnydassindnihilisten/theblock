# Abnahme-Bericht 2026-12-09-2349-h2b2 (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): Kurzstand H „Nächstes Paket“ – H2b2 Welt-Schicht der richtigen Stores auf der Probe mit MH_H2=1 (Verkäufer am Verkäuferplatz, Waren als Platzhalter an der Wand, Zeigen, Zettel, Kaufen mit der Aktionstaste; im_laden, betriebe und spieler.boden verdrahten; Prüfung zuerst als Welttest; Sprungpunkt „Test: Laden kaufen“)."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Welttest zuerst test/k3-laden-theke-welt.cjs mit Ausgangswert rot (Schicht fehlt) und Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/ltw-vorher-lauf17.txt vorhanden und belegt; art/karte3/h-innen/ltw-gegenprobe-lauf17.txt vorhanden und belegt |
| 2 | Schicht tools/karte3/laden_theke_schicht.js hinter MH_H2: Verkäufer, Waren, Zeigen, Zettel, Kaufen mit E, im_laden/betriebe/boden verdrahtet; Welttest grün; Sprungpunkt „Test: Laden kaufen“ | ✔ erfüllt | art/karte3/h-innen/ltw-lauf17.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt |
| 3 | H2b als Ganzes in der Hauptfassung | ◐ teilweise | H2b3 (weitere Besitzer-Kerne); Hauptfassung erst mit Antwort auf Frage 13 (MH_H2); Fragen 14 und 15 an den Projektinhaber |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 2 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „bauen“ nach 2026-12-10 00:19 (letzter Start: haeuser-innen 2026-12-10 00:26) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/bausystem.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/mehrspieler.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabewert |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0019-k3b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0019-k3b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „bauen“ nach 2026-12-10 00:19 (letzter Start: haeuser-innen 2026-12-10 00:26) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/bausystem.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/mehrspieler.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabewert
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
