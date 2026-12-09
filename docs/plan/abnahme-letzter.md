# Abnahme-Bericht 2026-12-09-1149-h2 (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H2 Ladenräume je Ladenart, nahtlos (Schaufenster als große Öffnung, Tresen, Lager, Hinterzimmer); „richtige Stores“ (Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild, Werten, Kaufen). Woran fertig: alle Läden mit Tür begehbar."

**1 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung H2 (HL-Regeln in test/k3-haeuser-innen.cjs bzw. eigener Datei) vor dem Bau geschrieben, Ausgangswert rot, Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/hl-vorher.txt vorhanden und belegt; art/karte3/h-innen/hl-gegenprobe.txt vorhanden und belegt |
| 2 | Erzeuger baut Ladenräume je Ladenart, Prüfung über alle Läden grün (alle Körper gegen den alten Erzeuger im selben Lauf, LH13) | ◐ teilweise | HL1 (rund 20 Ladentüren führen ins Treppenhaus), HL3/HL4 (schmale Läden), HL7 (28 Läden ohne Lager), Zeit-Höchstwert rot; voller Lauf aller Körper alt gegen neu im Kurzstand |
| 3 | Einbau in der Schicht (Tresen als Körper sichtbar und fest), Weltprüfung, Sprungpunkt, zweiter Prüfer, Kurzstand | ◐ teilweise | nur auf der Probe (Schalter MH_H2), nicht in der Hauptfassung, weil H2a noch nicht fertig ist; Befunde des zweiten Prüfers teils offen (Bauzettel) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-09 12:35, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1149-h2 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1149-h2 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
