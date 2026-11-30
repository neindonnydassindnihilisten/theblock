# Abnahme-Bericht 2026-11-30-0557-ausbau-b (30.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 15 – nachts weiterarbeiten (Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“; Auswahl „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nimmt die nächsten offenen Punkte aus seinem Schlussstand, gründlich wie immer, nur nichts mit Design oder Namen. … Zusammengeführt wird dann Montag um 12:00.“ und zu Fragen „Nach Vorschlag entscheiden“ – „Die Spur entscheidet selbst, markiert es als kippbar und baut weiter. Namen und Design bleiben trotzdem Platzhalter.“). Ist B1h fertig und geprüft: Sperre frei mit Commit für Spur A, dann wieder übernehmen und die offenen Punkte aus Kurzstand Abschnitt 6 nach Wichtigkeit (Fragen zu B1g (b)–(f), Bus mit Länge in platzFrei nur, soweit verkehr.js es ohne fremde Kerne kann, die offenen Zahlen ohne Quelle W46–W62 mit Quelle belegen oder begründen, die ersten Fragen zu B5–B9) – jedes gründlich wie ein Paket (Prüfung zuerst, acht Pflichtprüfungen, Gegenproben, Ladetests, zweiter Prüfer). Der Zweig muss nach jedem Stück grün sein. Fragen nach Vorschlag: „nach Vorschlag, 30.11., kippbar“, im Kurzstand „Für den Projektinhaber zum Kippen“. Namen, Sprüche, Design, fal-Bilder verboten; src/k3/fahren.js unverändert. Ab 30.11., 11:00 kein neues Stück, bis 11:30 Schlussstand, dann Sperre „fertig“ mit „Spur B fertig“. Lauf 15 übernimmt die Sperre nach Limit (Herzschlag von Lauf 14 03:21, älter als 30 Minuten; Regel 29.11., 19:29) und misst neu, was Lauf 14 nicht hochgeladen hat."

**8 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Sperre übernommen nach Limit, Notiz in der Sperre | ✔ erfüllt | docs/plan/auto-lauf-b.json vorhanden und belegt |
| 2 | k3-nebenspur ganz mit allen Gegenproben (39, mit MH12) am Kern B1h gelaufen | ✔ erfüllt | art/karte3/ausbau-b/b15-nebenspur.txt vorhanden und belegt |
| 3 | Gegenproben von k3-verkehr-b1 (101) am Kern B1h gelaufen, in Gruppen | ✔ erfüllt | art/karte3/ausbau-b/b15-verkehr-b1.txt vorhanden und belegt; art/karte3/ausbau-b/b15-verkehr-b1-ganz.txt vorhanden und belegt |
| 4 | Gegenproben, die ihre Stelle nicht finden, nachgeführt; Wächter mit Ausgangswert und Selbsttest | ✔ erfüllt | art/karte3/ausbau-b/b15-gegenproben-stellen.txt vorhanden und belegt; test/k3-pflicht-b.sh vorhanden und belegt |
| 5 | Zweiter Prüfer zu den Prüfungsänderungen, Befunde behoben | ✔ erfüllt | art/karte3/ausbau-b/b15-zweiter-pruefer.md vorhanden und belegt |
| 6 | Wahlen nach Vorschlag, kippbar, im Kurzstand „Für den Projektinhaber zum Kippen“ (W77), Lehren LB45–LB47 | ✔ erfüllt | docs/plan/wahlen-b.md vorhanden und belegt; docs/plan/lehren-b.md vorhanden und belegt |
| 7 | Kern src/k3/verkehr.js, fahren.js, Motor, Hauptspieldatei unverändert; keine Prüfung gelockert, keine Gegenprobe gestrichen | ✔ erfüllt | art/karte3/ausbau-b/b15-unveraendert.txt vorhanden und belegt |
| 8 | Gegenproben der Spur-B-Prüfungen B2–B9 am Kern B1h (seit B1f nicht mehr ganz gelaufen); was nicht rot wird, verstanden | ✔ erfüllt | art/karte3/ausbau-b/b15-gegenproben-spur.txt vorhanden und belegt |
| 9 | Schlussstand im Kurzstand, Sperre fertig ab 11:00 mit „Spur B fertig“ | ○ offen | erst am Ende des Laufs |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „verkehr“ um 2026-11-30 05:58, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (05:57) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-0557-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-0557-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nim“ (30.11.2026, 00:31) für 7 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (05:57) (Rückgabewert 1)
