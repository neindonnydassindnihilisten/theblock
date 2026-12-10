# Abnahme-Bericht 2026-12-10-0649-hf1a (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b, 10d(4)): HF1 Fassadensystem, EG Gründerzeit-Altbau – Teil HF1a: Vorbilder sammeln, Maßtabelle Typ A (daten/haustypen.json), Prüfung HF1/HF3 zuerst mit Ausgangswert. Auftrag des Projektinhabers 10.12., 03:14 („Generell muss die Architektur nach einem sinnvollen logischen System gebaut werden … Wir brauchen ja "echte" häuser“); Okay Bauzettel 03:22 (Probe zuerst), Bildbeschreibung 03:25."

**1 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Vorbilder mit Quelle (Maße Gründerzeit-EG mit Laden: Achse, EG-Höhe, Sockel, Schaufenster, Ladentür, Haustür) in art/vorbilder/fassade-1210/ abgelegt; keine Zahl der Tabelle ohne Vorbild | ◐ teilweise | Haustür und EG-Wohnfenster ohne Vorbild mit Maßen (Frage 18); Quellen über Lese-Auszug, nicht Seite für Seite geprüft |
| 2 | Maßtabelle Typ A daten/haustypen.json mit Quelle je Zahl | ◐ teilweise | Kämpfer, Gesims, Rahmen, Markisen-Ausladung, Haustür als Wahl ohne Vorbild (WH102/WH103); Zeile EG 3,6 m offen (Frage 21) |
| 3 | Prüfung HF1/HF3 (test/k3-fassade.cjs) vor dem Bau mit Ausgangswert und Gegenproben | ✔ erfüllt | art/karte3/fassade/hf-gegenprobe-lauf24.txt vorhanden und belegt; art/karte3/fassade/hf-gegenprobe-planer-lauf24.txt vorhanden und belegt; art/karte3/fassade/hf-vorher-lauf24.txt vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-10 07:20, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✗ | FEHLER: erst Probe, dann Stadt – Probebild fehlt · weniger als 4 Probestellen · Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1) |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0649-hf1a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 7 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay)" nicht bestanden – FEHLER: erst Probe, dann Stadt – Probebild fehlt · weniger als 4 Probestellen · Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
