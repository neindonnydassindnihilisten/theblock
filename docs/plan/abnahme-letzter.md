# Abnahme-Bericht 2026-11-29-1248-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 15 der Spur A „Geld und Aufstieg“: Paket A11b „Speichern: Stadt-Zahlen“ (A11 fertig machen), danach A7 Jobs am Steuer (wenn Spur B frei ist) oder A12 Geld-Leiter abstimmen (Änderung des Projektinhabers vom 29.11.2026, 12:3x, Auswahl „Geld-Leiter abstimmen (Vorschlag)“ – „Alle Wege zu Geld und Ruf in einem Langlauf messen (Jobs, Kleinkram, Ware, Mieten, Überfälle) und nach den Messwerten feinabstimmen.“). Plan docs/plan/ausbau-1127.md Abschnitt 1 „Technik: Speichern und Laden“, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7. Verbindungsplan, Bauzettel docs/plan/bauzettel-stadtstand-ab.md, Prüfung zuerst, Kern src/k3/spielstand.js (Fassung 3, Teil Stadt), Node-Test, Probe, zweiter Prüfer."

**9 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | A11b Bauzettel mit Verbindungsplan, Prüfung, Befunden des zweiten Prüfers, Quellen, Annahmen | ✔ erfüllt | docs/plan/bauzettel-stadtstand-ab.md vorhanden und belegt |
| 2 | A11b Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/stadtstand-ausgangswert.txt vorhanden und belegt |
| 3 | A11b Kern spielstand.js Fassung 4 (Block stadt) | ✔ erfüllt | src/k3/spielstand.js vorhanden und belegt |
| 4 | A11b Prüfung 5/5 und Gegenproben (139/164 voll, 12 gleichwertig gestrichen, 13/13 Nachlauf) | ✔ erfüllt | art/karte3/stadtstand-test.txt vorhanden und belegt; art/karte3/stadtstand-test-voll1.txt vorhanden und belegt; art/karte3/stadtstand-gegenproben-nachlauf1.txt vorhanden und belegt; art/karte3/stadtstand-gegenproben-nachlauf2.txt vorhanden und belegt; art/karte3/stadtstand-mutationsmodus-unveraendert.txt vorhanden und belegt |
| 5 | A11b Probe mit Sprungpunkt und Ladetest (Laden bleibt nach dem Laden leer), Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/ausbau-a-welt-lauf15.txt vorhanden und belegt |
| 6 | A12 Bauzettel Geld-Leiter mit Sollwerten, Quellen, Annahmen, Befunden, vorher/nachher | ✔ erfüllt | docs/plan/bauzettel-geldleiter-ab.md vorhanden und belegt |
| 7 | A12 Messung vor jeder Änderung und nach der Abstimmung, Gegenproben 8/8 | ✔ erfüllt | art/karte3/geldleiter-ausgangswert.txt vorhanden und belegt; art/karte3/geldleiter-musik-vorher.txt vorhanden und belegt; art/karte3/geldleiter-test.txt vorhanden und belegt; art/karte3/geldleiter-gegenproben-nachlauf.txt vorhanden und belegt |
| 8 | A12 alle Sollwerte erreicht (GL1–GL5) | ◐ teilweise | GL2 (Telefon schneller als sauber und ohne Risiko), GL3 (Leiter: erster Laden 334 h, Wohnung 582 h, Mietshaus 752 h) und GL4 (Amortisation Laden 171 h, Mietshaus 3 456 h) sind mit REGELN-Zahlen allein nicht ohne unsinnige Werte erreichbar – Entscheidung des Projektinhabers nötig (Kurzstand Abschnitt 8, Variante „Kauf auch mit Schwarzgeld“: Laden 2 h, Wohnung 7,5 h, Labor 10,3 h, Mietshaus 37,8 h). |
| 9 | A12 Abstimmung nur über REGELN (kleinkram.js zuhoerer_m, markiert AUSBAU-A), Prüfung des Kerns neu | ✔ erfüllt | src/k3/kleinkram.js vorhanden und belegt |
| 10 | Wahlen und Lehren (LA25, LA26) aufgeschrieben, Kurzstand neu gefasst | ✔ erfüllt | docs/plan/wahlen-a.md vorhanden und belegt; docs/plan/lehren-a.md vorhanden und belegt; docs/plan/kurzstand-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „spielstand“ um 2026-11-29 12:48, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · bauzettel-steuer-ab.md: 16:05 liegt nach d |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-1248-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1248-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 14 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · bauzettel-steuer-ab.md: 16:05 liegt nach d
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt (Rückgabewert 1)
