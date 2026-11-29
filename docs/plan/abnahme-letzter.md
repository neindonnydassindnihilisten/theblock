# Abnahme-Bericht 2026-11-29-0158-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 10 der Spur A „Geld und Aufstieg“, Paket A8b „Flohmarkt“ (Teil von A8 „Fundsachen und Flohmarkt“; Plan docs/plan/ausbau-1127.md Abschnitt 1 „Pfand, Fundsachen, Flohmarkt“, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7). Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7 ausbauen, Prüfung zuerst, Rechenkern src/k3/flohmarkt.js, Node-Test, Gesamtwelt, Probe-Spieldatei der Spur mit Sprungpunkten, zweiter Prüfer. A7 wartet (Spur B: B1–B4 fertig, aber Lauf 7 der Spur B läuft, 29.11., 01:56)."

**10 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Ortsdaten aus der Karte (24 Stände im Hof um den Speicher, eigener Platz) | ✔ erfüllt | art/karte3/flohmarkt-daten.json vorhanden und belegt |
| 2 | Bauzettel Abschnitt 7 mit Verbindungsplan, Regeln, Prüfung, Gebaut und gemessen, Befunden des zweiten Prüfers | ✔ erfüllt | docs/plan/bauzettel-fund-ab.md vorhanden und belegt |
| 3 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/flohmarkt-ausgangswert.txt vorhanden und belegt |
| 4 | Kern Flohmarkt Fassung 2 | ✔ erfüllt | src/k3/flohmarkt.js vorhanden und belegt |
| 5 | Node-Test mit Gegenproben (voller Lauf) | ✔ erfüllt | art/karte3/flohmarkt-test.txt vorhanden und belegt |
| 6 | Gesamtwelt zuerst (Ausgangswert) und grün mit Gegenproben | ✔ erfüllt | art/karte3/flohmarkt-gesamt-test.txt vorhanden und belegt |
| 7 | Verknüpfung in gesamt.js (markierte Stelle) | ✔ erfüllt | src/k3/gesamt.js vorhanden und belegt |
| 8 | Sprungpunkte in der Probe-Spieldatei der Spur | ✔ erfüllt | dist/der-block-karte3-probe-a.html vorhanden und belegt |
| 9 | Ladetest der Probe der Spur | ✔ erfüllt | art/karte3/ausbau-a-welt-lauf10.txt vorhanden und belegt |
| 10 | Wahlen und Lehre | ✔ erfüllt | docs/plan/lehren-a.md vorhanden und belegt; docs/plan/wahlen-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „fund“ um 2026-11-29 01:58, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · kurzstand-a.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-0158-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-0158-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 12 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · kurzstand-a.md: 21:30 liegt nach der letzt
