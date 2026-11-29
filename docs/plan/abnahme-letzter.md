# Abnahme-Bericht 2026-11-29-1655-ausbau-c (29.11.2026)

Auftrag im Wortlaut: „Ausbau-Lauf 6 der Spur C: C7a vorläufig markieren, C5 und C6 abschließen, Paket C8 Inventar und Ausrüstung mit Verbindungsplan, Bauzettel, Prüfung zuerst, Rechenkern, Probe-Spieldatei der Spur und zweitem Prüfer"

**2 erfüllt · 0 teilweise · 5 offen · 0 nicht möglich · Fehler im Check: 5**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel Inventar mit Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-inventar-ab.md vorhanden und belegt |
| 2 | Prüfung zuerst, Ausgangswert „Kern fehlt“ | ○ offen | läuft |
| 3 | Rechenkern, Prüfung grün, Gegenproben alle rot | ○ offen | läuft |
| 4 | Probe mit Sprungpunkten „Test: Inventar – …“, Ladetest | ○ offen | läuft |
| 5 | zweiter Prüfer, Befunde behoben | ○ offen | läuft |
| 6 | Hauptspieldatei, fahren.js, verkehr.js, Motor, alt/ unverändert | ✔ erfüllt |  |
| 7 | C7a als vorläufig markiert; C5 und C6 Gegenproben geschlossen | ○ offen | läuft |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✗ | 0 (Rückgabewert 1) |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „inventar“ um 2026-11-29 16:56, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (16:55) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/verbindungen.md: Zitat steht nicht im Doc (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-1655-ausbau-c ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1655-ausbau-c ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1203-ausbau-c (12:03) nicht erwähnt · Auftrag 2026-11-29-1315-ausbau-c (13:15) nicht erwähnt · Auftrag 2026-11-29-1446-ausbau-c (14:46) nicht erwähnt · Auftrag 2026-11-29-16 |
| Okay-Sperre | ✗ | Okay-Sperre: der Okay-Wortlaut „Heists ruhen, bis Banken (Spur D), Karte, Innenräume und Aus“ steht in keinem eingetragenen Auftrag (nur Worte des Projektinhabers zählen) |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (16:55) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/verbindungen.md: Zitat steht nicht im Doc (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1203-ausbau-c (12:03) nicht erwähnt · Auftrag 2026-11-29-1315-ausbau-c (13:15) nicht erwähnt · Auftrag 2026-11-29-1446-ausbau-c (14:46) nicht erwähnt · Auftrag 2026-11-29-16
- Okay-Sperre: der Okay-Wortlaut „Heists ruhen, bis Banken (Spur D), Karte, Innenräume und Aus“ steht in keinem eingetragenen Auftrag (nur Worte des Projektinhabers zählen)
