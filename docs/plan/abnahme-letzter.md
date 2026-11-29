# Abnahme-Bericht 2026-11-29-0918-ausbau-b (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 10 (nach dem Schlussstand von Lauf 9; Anweisung docs/plan/ausbau-lauf-b.md, Plan docs/plan/ausbau-1127.md mit Nachtrag 5). Kein neues Paket: Abnahme und Prüfungen ohne Gegenproben (B6–B9, Pflichtprüfungen, Ladetests) erneut laufen lassen, neue Fehler beheben (Prüfung zuerst), Kurzstand und Sperre nachführen. Nachtrag 10:2x: Im Prüflauf wurde die Ursache des flackernden Ladetests B1 gefunden (Befund, kein neues Paket); behoben als B1f nach dem Ablauf je Paket (Bauzettel, Prüfung zuerst mit Ausgangswert und Gegenproben, Kern, Ladetest, zweiter Prüfer, Behebung)."

**8 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfungen B6–B9 ohne Gegenproben, Pflichtprüfungen und Ladetests der Spur erneut gelaufen (vor B1f) | ✔ erfüllt | art/karte3/ausbau-b/b10-welt.txt vorhanden und belegt; art/karte3/ausbau-b/b10-spur-rueckgabewerte.txt vorhanden und belegt |
| 2 | Ursache des flackernden Ladetests B1 gemessen | ✔ erfüllt | art/karte3/ausbau-b/b10-b1-flackern.txt vorhanden und belegt |
| 3 | B1f Bauzettel mit Verbindungsplan, Quellen und Annahmen (Fassung 2 nach dem zweiten Prüfer) | ✔ erfüllt | docs/plan/bauzettel-nebenspur-ab.md vorhanden und belegt |
| 4 | B1f Prüfung zuerst (Ausgangswert), Kern, Gegenproben alle rot | ✔ erfüllt | art/karte3/ausbau-b/b1f-ausgangswert.txt vorhanden und belegt; art/karte3/ausbau-b/b1f-test.txt vorhanden und belegt |
| 5 | B1f zweiter Prüfer (zwei Runden), Befunde behoben oder begründet | ✔ erfüllt | art/karte3/ausbau-b/b1f-zweiter-pruefer.md vorhanden und belegt; docs/plan/bauzettel-nebenspur-ab.md vorhanden und belegt; art/karte3/ausbau-b/b1f-zweiter-pruefer-2.md vorhanden und belegt |
| 6 | Pflichtprüfungen nach der Änderung an verkehr.js wie vorher, Prüfungen B1–B9 grün | ✔ erfüllt | art/karte3/ausbau-b/b10f-nach-rueckgabewerte.txt vorhanden und belegt; art/karte3/ausbau-b/b10f-spur-rueckgabewerte.txt vorhanden und belegt |
| 7 | Sprungpunkt und Ladetest B1f in der Probe der Spur, alle Ladetests der Spur ok, Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/ausbau-b/b10f-welt.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt |
| 8 | Kurzstand und Sperre nachgeführt (Lauf 10) | ✔ erfüllt | docs/plan/kurzstand-b.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „verkehr“ um 2026-11-29 09:18, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (14:57) · ausbau-lauf-b.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-0918-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-0918-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 7 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (14:57) · ausbau-lauf-b.md: 21:30 liegt nach der letzt
