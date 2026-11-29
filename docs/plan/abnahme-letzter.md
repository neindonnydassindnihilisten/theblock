# Abnahme-Bericht 2026-11-29-1248-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 15 der Spur A „Geld und Aufstieg“: Paket A11b „Speichern: Stadt-Zahlen“ (A11 fertig machen), danach A7 Jobs am Steuer (wenn Spur B frei ist) oder A12 Geld-Leiter abstimmen (Änderung des Projektinhabers vom 29.11.2026, 12:3x, Auswahl „Geld-Leiter abstimmen (Vorschlag)“ – „Alle Wege zu Geld und Ruf in einem Langlauf messen (Jobs, Kleinkram, Ware, Mieten, Überfälle) und nach den Messwerten feinabstimmen.“). Plan docs/plan/ausbau-1127.md Abschnitt 1 „Technik: Speichern und Laden“, 2, 4, 5; Anweisung docs/plan/ausbau-lauf-a.md Punkt 6 und 7. Verbindungsplan, Bauzettel docs/plan/bauzettel-stadtstand-ab.md, Prüfung zuerst, Kern src/k3/spielstand.js (Fassung 3, Teil Stadt), Node-Test, Probe, zweiter Prüfer."

**0 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 6**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|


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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Auftrag 2026-11-29-1248-ausbau-a – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · kurzstand-a.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabew |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-1248-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1248-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 14 gesperrte Dateien |

## Fehler
- Der Auftrag ist zu grob zerlegt: 0 Anforderungen für diesen Wortlaut
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1248-ausbau-a – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (12:46) · kurzstand-a.md: 21:30 liegt nach der letzt
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis (Rückgabew
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt (Rückgabewert 1)
