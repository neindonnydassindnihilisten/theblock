# Abnahme-Bericht 2026-11-30-0558-ausbau-a (30.11.2026)

Auftrag im Wortlaut: „Lauf 19 der geplanten Aufgabe „THE BLOCK Ausbau A – Geld und Aufstieg“ (übernommen nach Limit: Herzschlag von Lauf 18 war 03:17). NACHTS WEITERARBEITEN (Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“; Auswahl „Offene Punkte abarbeiten (Vorschlag)“; Fragen „Nach Vorschlag entscheiden“). Solange A7 auf Spur B wartet (B-Sperre „läuft“): offene Punkte der Geld-Leiter und des Kurzstands nach Wichtigkeit; sobald B frei oder fertig ist, A7. Ab 11:00 kein neues Stück, bis 11:30 Schlussstand, dann Sperre „fertig“ mit „Spur A fertig“."

**9 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Stand von Lauf 18 neu gemessen (übernommen nach Limit): Kurier Prüfung und Gegenproben, Stellen-Check, Probe | ✔ erfüllt | docs/plan/bauzettel-kurier-ab.md vorhanden und belegt |
| 2 | A7a Kurier vom Kiosk Fassung 3 nach dem zweiten Prüfer: Prüfung 7/7, Gegenproben 76/76 | ✔ erfüllt | art/karte3/kurier-gegenproben-nachlauf.txt vorhanden und belegt; art/karte3/kurier-test.txt vorhanden und belegt |
| 3 | Kurier in der Gesamtwelt (neue Prüfung k3-kurier-gesamt): 5/5, Gegenproben 21/21; Ausgangswert an der Verknüpfung von Lauf 18 3/5 | ✔ erfüllt | art/karte3/kurier-gesamt-test.txt vorhanden und belegt; art/karte3/kurier-gesamt-ausgangswert.txt vorhanden und belegt |
| 4 | Zweiter Prüfer eingearbeitet (13 Befunde), Wahlen E4–E6, Lehre LA32 | ✔ erfüllt | docs/plan/bauzettel-kurier-ab.md vorhanden und belegt; docs/plan/wahlen-a.md vorhanden und belegt; docs/plan/lehren-a.md vorhanden und belegt |
| 5 | Probe mit Sprungpunkt A7a, Ladetest ok, Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/ausbau-a-welt-lauf19.txt vorhanden und belegt |
| 6 | Spielstand Fassung 4 (Tagesstand des Kuriers): Prüfung 6/6, Gegenproben 127/127 | ✔ erfüllt | art/karte3/spielstand-gegenproben-lauf19-nachlauf.txt vorhanden und belegt |
| 7 | Geld-Leiter nach A7a mit dem Weg „kurier“ nachgemessen (3/5 wie vorher, nicht gelockert), Gegenproben 12/12 | ✔ erfüllt | art/karte3/geldleiter-lauf19-voll.txt vorhanden und belegt; art/karte3/geldleiter-gegenproben.txt vorhanden und belegt |
| 8 | Gesamtprüfungen nach der Änderung an gesamt.js: alle grün, k3-gesamt 11/12 (G4 Spur B), Telefon-Gesamt 13/13 | ✔ erfüllt | art/karte3/telefon-gesamt-lauf19-nachlauf.txt vorhanden und belegt |
| 9 | Schlussstand im Kurzstand, Sperre „fertig“ mit „Spur A fertig“ | ✔ erfüllt | docs/plan/kurzstand-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „arbeit“ um 2026-11-30 05:59, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (05:57) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-0558-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-0558-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Offene Punkte abarbeiten (Vorschlag)“ (30.11.2026, 00:31) für 16 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (05:57) (Rückgabewert 1)
