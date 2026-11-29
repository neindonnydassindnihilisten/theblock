# Abnahme-Bericht 2026-11-29-2123-ausbau-a (29.11.2026)

Auftrag im Wortlaut: „Lauf 17 der geplanten Aufgabe „THE BLOCK Ausbau A – Geld und Aufstieg“. ENDE UND ZUSAMMENFÜHREN NEU (Projektinhaber 29.11.2026, 20:09: „Der Stopp und das zusammenführen an den festgelegten Uhrzeiten ist kein Muss, vor allem wenn die Sachen noch nicht fertig sind“; Auswahl „Bis fertig, Merge danach (Vorschlag)“ – „Jede Spur arbeitet ihre Liste ab und meldet dann ‚Spur fertig‘. Zusammengeführt wird, sobald alle vier fertig sind, spätestens Montag 30.11. um 12:00. Die stündlichen Neustarts laufen weiter, auch über Nacht.“ und „Nur fertig machen (Vorschlag)“ – „Die offenen Pakete abschließen und prüfen, nichts Neues anfangen.“). Liste der Spur: A12 mit den Entscheidungen (A12b), dann A5c, dann A7 – nichts darüber hinaus; längstens bis 30.11.2026, 11:30."

**7 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | A12b X1, X7, X8, X10: Fälle in k3-aufstieg R10 (f), je Mutation einzeln rot | ✔ erfüllt | test/k3-aufstieg-mutationen.cjs vorhanden und belegt |
| 2 | A12b X17: stiller Alarm auch ohne Beute (k3-betriebe B11), Gegenproben Betriebe ganz | ✔ erfüllt | art/karte3/betriebe-gegenproben-lauf17-rest.txt vorhanden und belegt |
| 3 | A12b Befund 9: Spielstand prüft Arten und Fenster gegen die Quellen; Gegenproben Spielstand ganz | ✔ erfüllt | art/karte3/spielstand-gegenproben-lauf17.txt vorhanden und belegt |
| 4 | Durchlauf aller Prüfungen der Spur nach A12b; seit A12b rote Prüfungen (Spielstand SP4, Labor) berichtigt | ✔ erfüllt | docs/plan/lehren-a.md vorhanden und belegt; art/karte3/labor-gegenproben-lauf17.txt vorhanden und belegt |
| 5 | A5c Spieldaten nach Regeln (Fassung 3), Prüfung 6/6, Gegenproben der Prüfung | ✔ erfüllt | art/karte3/immobilien-verteilung-nachher.txt vorhanden und belegt; art/karte3/immobilien-verteilung-gegenproben.txt vorhanden und belegt |
| 6 | A5c zweiter Prüfer eingearbeitet (Bauzettel Abschnitt 5) | ✔ erfüllt | docs/plan/bauzettel-immobilien-verteilung-ab.md vorhanden und belegt |
| 7 | A5c Datenleser neu geprüft (Mietshaus, Immobilien Gegenproben), Probe mit Sprungpunkt, Ladetest, Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/mietshaus-gegenproben-lauf17.txt vorhanden und belegt; dist/der-block-karte3-probe-a.html vorhanden und belegt; art/karte3/ausbau-a-welt-lauf17.txt vorhanden und belegt |
| 8 | A12 Geld-Leiter nach A5c neu gemessen | ◐ teilweise | GL3 Leiter und GL4 Amortisation rot – Entscheidung des Projektinhabers (kurzstand-a.md Abschnitt 8) |
| 9 | A7 Jobs am Steuer nach dem Hereinholen von claude/ausbau-verkehr | ◐ teilweise | Spur B lief während Lauf 17 (Sperre „läuft“); Probe-Zusammenführen mit Konflikten |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „aufstieg“ um 2026-11-29 23:52, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (21:08) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (21:24) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-2123-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-2123-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt · Auftrag 2026-11-29-1805-ausbau-a (18:05) nicht erwähnt · Auftrag 2026-11-29-1949-ausbau-a (19:49) nicht erwähnt · Auftrag 2026-11-29-21 |
| Okay-Sperre | ✔ | Okay belegt: „Bis fertig, Merge danach (Vorschlag)“ (29.11.2026, 20:09) für 17 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-lauf-a.md: 21:30 liegt nach der letzten Änderung der Datei (21:08) · ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (21:24) (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1248-ausbau-a (12:48) nicht erwähnt · Auftrag 2026-11-29-1805-ausbau-a (18:05) nicht erwähnt · Auftrag 2026-11-29-1949-ausbau-a (19:49) nicht erwähnt · Auftrag 2026-11-29-21
