# Abnahme-Bericht 2026-12-09-2049-h2a (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H2a Rest Teil 5 – Kurzstand H „Nächstes Paket“: Frage 12 (102292, Wohnkörper nicht durch Läden) und Frage 11 (Hallen) nach Vorgabe 4b mit Prüfung zuerst, dann Einbau MH_H2, Welttest, zweiter Prüfer; dann H2b."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Neue Regeln HL15, HL16, HZ1 vor dem Bau, Ausgangswerte rot, Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/hl-vorher-lauf15.txt vorhanden und belegt; art/karte3/h-innen/hl16-vorher-lauf15.txt vorhanden und belegt; art/karte3/h-innen/hz-vorher-lauf15.txt vorhanden und belegt; art/karte3/h-innen/hl-gegenprobe-lauf15.txt vorhanden und belegt; art/karte3/h-innen/hz-gegenprobe-ohneausweg-lauf15.txt vorhanden und belegt |
| 2 | HL1–HL16 und HZ1 grün, Welt HLW1–HLW6 grün auf der Probe; alle Körper alt gegen neu, kein Körper neu rot | ◐ teilweise | HL7 102292 rot: die Nachbarkörper kommen nur durch den Laden hinaus (alle Außenwände mit Raster), darum kein Lager – Frage 13 (Prüfregel oder Fassade, nur mit Okay); MH_H2 bleibt aus der Hauptfassung |
| 3 | Zweiter Prüfer, Kurzstand H, Wahlen, Lehren, Bauzettel nachgezogen; Sperre frei | ✔ erfüllt | docs/plan/kurzstand-h.md vorhanden und belegt; docs/plan/wahlen-h.md vorhanden und belegt; docs/plan/bauzettel-haeuser-innen-mh.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-09 20:50, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-2049-h2a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-2049-h2a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
