# Abnahme-Bericht 2026-11-27-1709-ausbau-c (27.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 1 der Spur C „Leben, Kampf, Crews“ (Plan ausbau-1127.md, Anweisung ausbau-lauf-c.md): erster Lauf der Spur – gründlich lesen und Kurzstand schreiben, dann Paket C1 Leben, Verletzung, Tod, Krankenhaus mit Verbindungsplan, Bauzettel, Prüfung zuerst, Rechenkern, Probe-Spieldatei der Spur und zweitem Prüfer"

**2 erfüllt · 0 teilweise · 7 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Erster Lauf: Leseliste gelesen, Kurzstand der Spur geschrieben (höchstens 150 Zeilen) | ✔ erfüllt | docs/plan/kurzstand-c.md vorhanden und belegt; kurz |
| 2 | Verbindungsplan und Bauzettel Leben mit Quellen und Annahmen | ○ offen | noch nicht geschrieben |
| 3 | Prüfung zuerst, Ausgangswert „Kern fehlt“ | ○ offen | noch nicht geschrieben |
| 4 | Rechenkern src/k3/leben.js, Node-Prüfung grün auf denselben Daten wie die Probe, Langlauf | ○ offen | noch nicht gebaut |
| 5 | Gegenproben (Mutationen des Kerns) alle rot | ○ offen | noch nicht gebaut |
| 6 | Probe-Spieldatei der Spur mit Sprungpunkten „Test: Leben – …“, Ladetest | ○ offen | noch nicht gebaut |
| 7 | Hauptspieldatei, fahren.js, verkehr.js, Motor, alt/ unverändert | ✔ erfüllt | unveraendert |
| 8 | Zweiter Prüfer als eigener Agent, Befunde behoben | ○ offen | noch nicht gelaufen |
| 9 | Wahlen in wahlen-c.md, Lehren in lehren-c.md, Kurzstand neu gefasst | ○ offen | am Ende des Laufs |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „leben“ um 2026-11-27 17:13, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 8 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-1709-ausbau-c ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-1709-ausbau-c ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-27-1607 (16:07) nicht erwähnt · Auftrag 2026-11-27-1709-ausbau-c (17:09) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 4 gesperrte Dateien |

## Fehler
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-27-1607 (16:07) nicht erwähnt · Auftrag 2026-11-27-1709-ausbau-c (17:09) nicht erwähnt (Rückgabewert 1)
