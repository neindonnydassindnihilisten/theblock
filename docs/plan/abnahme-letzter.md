# Abnahme-Bericht 2026-11-29-0010-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 9 der Spur A „Geld und Aufstieg“, Paket A8 „Fundsachen und Flohmarkt“ (Plan docs/plan/ausbau-1127.md Abschnitt 1 „Pfand, Fundsachen, Flohmarkt“, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7). Geteilt: A8a Fundsachen (Sachen durchwühlen, Ankauf beim Trödler), A8b Flohmarkt. Bauzettel docs/plan/bauzettel-fund-ab.md, Prüfung zuerst, Rechenkern src/k3/fund.js, Node-Test, Gesamtwelt, Probe-Spieldatei der Spur mit Sprungpunkten, zweiter Prüfer. A7 wartet (Spur B: B4 noch nicht fertig, 29.11., 00:05)."

**10 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Ortsdaten aus der Karte (Tonnenplätze, Container, Flohmarkt-Fläche) | ✔ erfüllt | art/karte3/fund-daten.json vorhanden und belegt |
| 2 | Bauzettel mit Quellen, Annahmen, Verbindungsplan und Befunden des zweiten Prüfers | ✔ erfüllt | docs/plan/bauzettel-fund-ab.md vorhanden und belegt |
| 3 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/fund-ausgangswert.txt vorhanden und belegt |
| 4 | Kern Fundsachen Fassung 2 | ✔ erfüllt | src/k3/fund.js vorhanden und belegt |
| 5 | Node-Test mit Gegenproben (voller Lauf) | ✔ erfüllt | art/karte3/fund-test.txt ohne „ERGEBNIS: 9 von 9 Prüfungen" |
| 6 | Gesamtwelt zuerst (Ausgangswert) und grün mit Gegenproben | ✔ erfüllt | art/karte3/fund-gesamt-test.txt vorhanden und belegt |
| 7 | Verknüpfung in gesamt.js (markierte Stelle) | ✔ erfüllt | src/k3/gesamt.js vorhanden und belegt |
| 8 | Sprungpunkte in der Probe-Spieldatei der Spur | ✔ erfüllt | dist/der-block-karte3-probe-a.html vorhanden und belegt |
| 9 | Ladetest der Probe der Spur | ✔ erfüllt | art/karte3/ausbau-a-welt-lauf9.txt vorhanden und belegt |
| 10 | Wahlen und Lehre | ✔ erfüllt | docs/plan/lehren-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „fund“ um 2026-11-29 00:13, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (00:04) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (00:04) · kurzstand-a.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-0010-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-0010-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 10 gesperrte Dateien |

## Fehler
- Anforderung 5 („Node-Test mit Gegenproben (voller Lauf)"): Prüfung nicht bestanden – art/karte3/fund-test.txt ohne „ERGEBNIS: 9 von 9 Prüfungen"
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (00:04) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (00:04) · kurzstand-a.md: 21:30 liegt nach der letzt
