# Abnahme-Bericht 2026-11-28-1536-ausbau-a (28.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 5 der Spur A „Geld und Aufstieg“, Paket A5 „Immobilien (Wohnung als Unterschlupf, kaufbare Häuser, Miete abholen)“ (Plan docs/plan/ausbau-1127.md Abschnitt 1 „Unterwelt: Immobilien“, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7). Geteilt: A5a Wohnung kaufen (Unterschlupf, Versteck, verkaufen), A5b Mietshaus (Miete der Bewohner, abholen). Verbindungsplan, Bauzettel docs/plan/bauzettel-immobilien-ab.md, Prüfung zuerst, Daten, Rechenkern src/k3/immobilien.js, Node-Test, Gesamtwelt, Probe-Spieldatei der Spur mit Sprungpunkten, zweiter Prüfer."

**8 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst mit Ausgangswert „Kern fehlt“ | ✔ erfüllt | art/karte3/immobilien-ausgangswert.txt vorhanden und belegt |
| 2 | Daten: Wohnungen und Mietshäuser | ✔ erfüllt | art/karte3/immobilien-daten.json vorhanden und belegt |
| 3 | Rechenkern Immobilien (Wohnung, Mietshaus, Miete abholen) | ✔ erfüllt | src/k3/immobilien.js vorhanden und belegt |
| 4 | Node-Test Wohnung mit Gegenproben | ✔ erfüllt | art/karte3/immobilien-test.txt vorhanden und belegt |
| 5 | Node-Test Mietshaus mit Gegenproben | ✔ erfüllt | art/karte3/mietshaus-test.txt vorhanden und belegt |
| 6 | Gesamtwelt | ✔ erfüllt | art/karte3/immobilien-gesamt-test.txt vorhanden und belegt |
| 7 | Sprungpunkte in der Probe-Spieldatei | ✔ erfüllt | dist/der-block-karte3-probe-a.html vorhanden und belegt |
| 8 | Zweiter Prüfer, Befunde behoben | ✔ erfüllt | docs/plan/bauzettel-immobilien-ab.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „immobilien“ um 2026-11-28 15:37, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-c.md: 21:30 liegt nach der letzten Änderung der Datei (13:34) · ausbau-lauf-b.md: 21:30 liegt nach der letzten Änderung der Datei (13:34) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-28-1536-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-28-1536-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-28-1335-ausbau-a (13:35) nicht erwähnt · Auftrag 2026-11-28-1440-ausbau-a (14:40) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 19 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-c.md: 21:30 liegt nach der letzten Änderung der Datei (13:34) · ausbau-lauf-b.md: 21:30 liegt nach der letzten Änderung der Datei (13:34) (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-28-1335-ausbau-a (13:35) nicht erwähnt · Auftrag 2026-11-28-1440-ausbau-a (14:40) nicht erwähnt (Rückgabewert 1)
