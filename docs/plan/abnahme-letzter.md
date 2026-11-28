# Abnahme-Bericht 2026-11-28-2309-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 8 der Spur A „Geld und Aufstieg“, Paket A6b „Labor in der eigenen Wohnung“ (Teil von A6 „Ware und Ticken (Hehler, Straßenpreis, Kunden, Labor)“; Plan docs/plan/ausbau-1127.md Abschnitt 1, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7). Nachtrag im Bauzettel docs/plan/bauzettel-ware-ab.md, Prüfung zuerst, Rechenkern src/k3/labor.js, Node-Test, Gesamtwelt, Probe-Spieldatei der Spur mit Sprungpunkt, zweiter Prüfer. Fortsetzung von Lauf 7 (2026-11-28-1910-ausbau-a, endete ohne Sperre frei nach Kern Fassung 1, Prüfung 7/7, Gegenproben-Lauf unvollständig)."

**10 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Gesamtwelt zuerst mit Ausgangswert am Zusammenbau ohne Labor | ✔ erfüllt | art/karte3/labor-gesamt-ausgangswert.txt vorhanden und belegt |
| 2 | Bauzettel mit Quellen, Annahmen, Verbindungsplan und Befunden des zweiten Prüfers (A6b) | ✔ erfüllt | docs/plan/bauzettel-ware-ab.md vorhanden und belegt |
| 3 | Kern Labor Fassung 2 (ein Labor je Wohnung, Verkaufs-Zähler) | ✔ erfüllt | src/k3/labor.js vorhanden und belegt |
| 4 | Verkaufs-Zähler in den Immobilien (markierte Stelle) | ✔ erfüllt | src/k3/immobilien.js vorhanden und belegt |
| 5 | Node-Test mit Gegenproben (voller Lauf) | ✔ erfüllt | art/karte3/labor-test.txt vorhanden und belegt |
| 6 | Gegenproben nach den Lücken-Fällen einzeln | ✔ erfüllt | art/karte3/labor-gegenproben-nachlauf.txt vorhanden und belegt |
| 7 | Gesamtwelt mit Gegenproben | ✔ erfüllt | art/karte3/labor-gesamt-test.txt vorhanden und belegt |
| 8 | Sprungpunkt in der Probe-Spieldatei der Spur | ✔ erfüllt | dist/der-block-karte3-probe-a.html vorhanden und belegt |
| 9 | Ladetest der Probe der Spur | ✔ erfüllt | art/karte3/ausbau-a-welt-lauf8.txt vorhanden und belegt |
| 10 | Lehren LA17, LA18 | ✔ erfüllt | docs/plan/lehren-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „ware“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (23:08) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (23:08) · kurzstand-a.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-28-2309-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-28-2309-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 13 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „ware“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (23:08) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (23:08) · kurzstand-a.md: 21:30 liegt nach der letzt
