# Abnahme-Bericht 2026-11-29-2107-ausbau-b (30.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 13 – Paket B1h (Projektinhaber 29.11.2026, 21:0x, zur Frage aus kurzstand-b.md Abschnitt 6 „B1g macht zwei ältere Prüfungen rot“ – k3-nebenspur N5: Berührungen derselben Richtung mit B1g 13 / 0 / 40, ohne 0, längstes Stehen 44,9 s statt 0 s; k3-verkehr-b1 V8: mit B1g 3 Zusammenstöße und 37 Szenen „nach 45 s nicht durch“, ohne 0 / 0 –, Auswahl „Jetzt als B1h beheben (Vorschlag)“: „Es gibt keinen festen Stopp mehr, also behebt B das vor dem Zusammenführen: Prüfung ist schon da, dann der Kern, alle Pflichtprüfungen und der zweite Prüfer.“). Dazu zur Frage (a) „Ausnahmen vom Vorrang des Gegenverkehrs“: „So lassen (Vorschlag)“ – ist der lange Wagen schon im Knick, fährt er durch; nach langem Warten drängt er, wenn der Gegenverkehr dafür nur sanft bremst. Ablauf gründlich: Ursache von N5 und V8 messen, Bauzettel-Abschnitt B1h mit Quellen und Annahmen, Prüfung zuerst (N5 und V8 als Ausgangswert rot am heutigen Stand; k3-gegenrichtung muss grün bleiben), Regel im Kern verkehr.js (markiert AUSBAU-B), dann die acht Pflichtprüfungen, alle Prüfungen der Spur, Gegenproben, Ladetests, zweiter Prüfer, beheben. Ziel: N5, V8 und k3-gegenrichtung zugleich grün, ohne eine Prüfung zu lockern. Gelingt das bis 30.11., 11:00 nicht: B1g abschalten (GG.min_l: Infinity, markiert AUSBAU-B), Stand wie nach B1f prüfen, im Schlussstand genau sagen, was offen ist. Ende: bis die Liste (nur B1h) fertig und geprüft ist, längstens 30.11.2026, 11:30; dann Kurzstand „Schlussstand“ mit „Spur B fertig“, Sperre „fertig“."

**6 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Ursache von N5 und V8 gemessen | ✔ erfüllt | art/karte3/ausbau-b/b13-ursache.txt vorhanden und belegt |
| 2 | Bauzettel-Abschnitt B1h mit Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-gegenrichtung-ab.md vorhanden und belegt |
| 3 | Prüfung zuerst: N5, V8 (und neu N15, G20) als Ausgangswert rot am heutigen Stand | ✔ erfüllt | art/karte3/ausbau-b/b13-ausgangswert.txt vorhanden und belegt |
| 4 | Regel im Kern verkehr.js (markiert AUSBAU-B B1h); N5, V8 und k3-gegenrichtung zugleich grün, ohne eine Prüfung zu lockern | ✔ erfüllt | src/k3/verkehr.js vorhanden und belegt; art/karte3/ausbau-b/b13-nebenspur.txt vorhanden und belegt; art/karte3/ausbau-b/b13-verkehr-b1.txt vorhanden und belegt; art/karte3/ausbau-b/b13-gegenrichtung.txt vorhanden und belegt |
| 5 | Die acht Pflichtprüfungen wie vorher, alle Prüfungen der Spur grün, Gegenproben rot | ◐ teilweise | Pflichtprüfungen wie vorher, alle Prüfungen der Spur grün; Gegenproben nicht alle rot: k3-nebenspur 32/38 (MH2, MH5, MH6, MH10 einzeln ohne Wirkung, zusammen nötig – MH11 rot; M22, M38 von B1h abgefangen), k3-gegenrichtung 40/41 (M39); k3-verkehr-b1 nur H01–H03 neu gelaufen |
| 6 | Ladetests der Spur ok (Probe neu gebaut) | ✔ erfüllt | art/karte3/ausbau-b/b13-welt.txt vorhanden und belegt |
| 7 | Zweiter Prüfer als Subagent, Befunde behoben | ◐ teilweise | behoben: 1.4, 1.6, 2.6, 3.2 (gemessen), 4.1 (Gegenproben über V8), M48 über G21; offen als Fragen: 1.1–1.3, 1.5, 2.1–2.5, 2.7, 3.1, 3.3 |
| 8 | Antworten des Projektinhabers als Wahl „vom Projektinhaber entschieden, 29.11.“; Kurzstand mit Schlussstand und „Spur B fertig“, Sperre fertig | ✔ erfüllt | docs/plan/wahlen-b.md vorhanden und belegt; docs/plan/kurzstand-b.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „verkehr“ um 2026-11-29 21:08, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: abnahme-letzter.md: 11:30 liegt nach der letzten Änderung der Datei (01:49) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-2107-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-2107-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Jetzt als B1h beheben (Vorschlag)“: „Es gibt keinen festen S“ (29.11.2026, 21:0x) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: abnahme-letzter.md: 11:30 liegt nach der letzten Änderung der Datei (01:49) (Rückgabewert 1)
