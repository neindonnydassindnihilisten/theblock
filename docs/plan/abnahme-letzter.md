# Abnahme-Bericht 2026-11-27-2107-ausbau-c (28.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 2 der Spur C „Leben, Kampf, Crews“ (Plan ausbau-1127.md, Anweisung ausbau-lauf-c.md): Lauf 1 endete vorzeitig; Paket C1 Leben, Verletzung, Tod, Krankenhaus dort weiterführen, wo es steht (Kern, Prüfung und Gegenproben sind da) – offene Gegenprobe, Probe-Spieldatei der Spur mit Sprungpunkten und Ladetest, zweiter Prüfer, Befunde beheben, Schluss"

**1 erfüllt · 0 teilweise · 5 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Rechenkern src/k3/leben.js: Node-Prüfung 10 von 10 auf denselben Daten wie die Probe, Langlauf | ○ offen | wird am Ende des Laufs neu gemessen |
| 2 | Gegenproben (Mutationen des Kerns) alle rot, auch „Zustand ohne Zähler der Tode“ | ○ offen | 119 von 120 beim Start des Laufs |
| 3 | Probe-Spieldatei der Spur dist/der-block-karte3-probe-c.html mit Sprungpunkten „Test: Leben – …“ in „Neu zum Testen“, Ladetest | ○ offen | noch nicht gebaut |
| 4 | Hauptspieldatei, fahren.js, verkehr.js, Motor, alt/ unverändert | ✔ erfüllt | unveraendert |
| 5 | Zweiter Prüfer als eigener Agent, Befunde behoben | ○ offen | noch nicht gelaufen |
| 6 | Wahlen in wahlen-c.md, Lehren in lehren-c.md, Kurzstand neu gefasst, Sperre frei | ○ offen | am Ende des Laufs |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „leben“ um 2026-11-27 21:07, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · kurzstand-c.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · ausbau-lauf-c.md: 21:30 liegt nach der let |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 8 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-2107-ausbau-c ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-2107-ausbau-c ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 7 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · kurzstand-c.md: 21:30 liegt nach der letzten Änderung der Datei (01:57) · ausbau-lauf-c.md: 21:30 liegt nach der let
