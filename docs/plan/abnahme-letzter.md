# Abnahme-Bericht 2026-11-27-0318-gamedesign (27.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 15 (Plan gamedesign-1125.md): Paket 10b Teil 2 – Prüflücken des zweiten Prüfers aus Lauf 14 (Rücksetzen des Wartens, Platzprüfung des ganzen Wagens, Festhängen trotz Schutz, Puffer am Endhalt) und aus Lauf 13 (Meldung über die Tat zuordnen, eigenes Auto, bestochener Zeuge, pleiter Laden, Taxistand), je mit Szene und Gegenprobe."

**9 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-feinabstimmung2-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert (G12 rot auf dem Kern vor Lauf 15) | ✔ erfüllt | art/karte3/pruefluecken-ausgangswert.txt vorhanden und belegt |
| 3 | Prüflücken geschlossen, gefundene Fehler behoben (Messen über daten.tat, Puffer am Endhalt beim Einsetzen und nach dem Abräumen); G10, G11, G12 grün | ✔ erfüllt | ERGEBNIS: 11 von 12 Prüfungen |
| 4 | Gegenproben der Gesamtprüfung (mit Q01–Q27) rot | ✔ erfüllt | art/karte3/gesamt-test.txt vorhanden und belegt |
| 5 | Geprüfte Kerne bleiben grün (ÖPNV I, Straßenbahn, Mitfahren, Taxi) | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen |
| 6 | Probe-Spieldatei neu gebaut (Sprungpunkt Endhalt), Ladetest, Hauptspieldatei byte-gleich | ✔ erfüllt | GESAMT-WELT: ok; 1; unveraendert |
| 7 | Zweiter Prüfer, Befunde behoben oder vorgelegt | ✔ erfüllt | docs/plan/bauzettel-feinabstimmung2-gd.md vorhanden und belegt |
| 8 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3, Fehlerliste F77 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt; docs/plan/arbeitsregeln.md vorhanden und belegt |
| 9 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 10 | Befund Leute II (Bestechung bei vollen Benannten) und Spurwechsel beim Einsetzen | ○ offen | vorgelegt, nicht gebaut: npc2.js gehört zu Paket 5 und braucht eine Spielregel (Frage im Schlussbericht); Spurwechsel ohne eigene Szene |
| 11 | Quellen-Check oepnv bestätigt | ○ offen | Bestätigen mit --abgeglichen von der Arbeitsumgebung abgelehnt (Berechtigung) – nicht umgangen; braucht den Projektinhaber |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/gamedesign-1125.md: Zitat steht nicht im Doc · docs/plan/verbindungen.md: Zitat steht nicht im Doc (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-0318-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-0318-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: höchster Fehler F77 nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/gamedesign-1125.md: Zitat steht nicht im Doc · docs/plan/verbindungen.md: Zitat steht nicht im Doc (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: höchster Fehler F77 nicht erwähnt (Rückgabewert 1)
