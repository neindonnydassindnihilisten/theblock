# Abnahme-Bericht 2026-11-29-0112-ausbau-b (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 7 (Anweisung docs/plan/ausbau-lauf-b.md, Plan docs/plan/ausbau-1127.md mit Nachtrag 5 vom 28.11., 13:3x). Lauf 6 endete regulär nach B4 (Sperre frei, 01:07). Dieser Lauf baut B5 Polizei als Autos im Verkehr (statt Marken; Blaulicht, Vorfahrt; nutzt polizei.js über dessen Schnittstelle), geteilt in B5a (Streifen als Wagen im Verkehr) und B5b (Unfall-Meldung: Streife fährt hin)."

**6 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | B5 Bauzettel mit Verbindungsplan, Quellen und Annahmen (Fassung 2 nach dem zweiten Prüfer) | ✔ erfüllt | docs/plan/bauzettel-polizeiwagen-ab.md vorhanden und belegt |
| 2 | B5 Prüfung zuerst (Ausgangswert), Kern, Gegenproben | ✔ erfüllt | art/karte3/ausbau-b/b5-ausgangswert.txt vorhanden und belegt; art/karte3/ausbau-b/b5-test.txt vorhanden und belegt |
| 3 | B5 sichtbar in der Probe der Spur mit Sprungpunkten und Ladetest | ✔ erfüllt | art/karte3/ausbau-b/b5-welt.txt vorhanden und belegt |
| 4 | B5 zweiter Prüfer, Befunde behoben | ✔ erfüllt | art/karte3/ausbau-b/b5-zweiter-pruefer.md vorhanden und belegt |
| 5 | Änderungen an verkehr.js mit Pflichtprüfungen und neuen Prüfungen D14, D15 | ✔ erfüllt | art/karte3/ausbau-b/b5b-nach-rueckgabewerte.txt vorhanden und belegt; art/karte3/ausbau-b/b5-dynamik.txt vorhanden und belegt |
| 6 | Kurzstand neu gefasst | ✔ erfüllt | docs/plan/kurzstand-b.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „polizei“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (01:08) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (03:28) · ausbau-lauf-b.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 8 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-0112-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-0112-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 16 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „polizei“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (01:08) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (03:28) · ausbau-lauf-b.md: 21:30 liegt nach der letzt
