# Abnahme-Bericht 2026-12-08-2352-mechaniken (08.12.2026)

Auftrag im Wortlaut: „„1. Die Raster sollten schon drin sein, für die Dynamik des Häuserbaus, oder? 2. Erstmal egal 3. Wir müssen später ein sheet mit den ganzen Namen machen sodass wir uns für alles etwas ausdenken und eintragen können. 4. Wenns geht, wäre es cool wenn so viele Häuser wie möglich begehbar und designed wären. 5. Das kann man später ändern.  Zur not kann immer eine neue Map generiert bzw gemacht werden sobald die Spielmechaniken alle stehen. Wir machen schon sehr lange an der Map rum. Sobald wie gesagt die Mechaniken ausgearbeitet sind und miteinander funktionieren kann man kleinigkeiten in der map ausbessern oder zur not nochmal generieren“"

**4 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 5**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Raster-Stadt als Hauptfassung festhalten, mit Sicherung | ✔ erfüllt | docs/plan/uebergabe.md vorhanden und belegt |
| 2 | Namen: später ein Sheet, jetzt keine Namen; Platzhalter-Stellen sammeln | ✔ erfüllt | docs/plan/mechaniken-plan.md vorhanden und belegt |
| 3 | So viele Häuser wie möglich begehbar und designt: Plan | ✔ erfüllt | docs/plan/mechaniken-plan.md vorhanden und belegt |
| 4 | Keine Kartenpolitur; Mechaniken ausarbeiten und zusammenspielen lassen: Bestandsaufnahme und Stränge | ✔ erfüllt | docs/plan/mechaniken-plan.md vorhanden und belegt |
| 5 | Bau der Stränge | ○ offen | wartet auf Okay des Projektinhabers zum Plan |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✗ | ModuleNotFoundError: No module named 'scipy' (Rückgabewert 1) |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „spiel“ nach 2026-12-08 23:52 (letzter Start: weltkit 2026-12-07 02:57) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: Zeile 1911: 08.12. 23:52 liegt in der Zukunft · entscheidungen.md: 23:52 liegt nach der letzten Änderung der Datei (22:56) · uebergabe.md: 23:58 liegt nach der letzten Änderung der Datei (22:5 |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | KeyError: 'spiel' (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-08-2352-mechaniken ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-08-2352-mechaniken ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-08-2352-mechaniken (23:52) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | keine Änderung an Code, Spieldatei, Kartendaten oder CLAUDE.md |

## Fehler
- Daueranforderung „Kartenprüfer Karte 2 ohne Fehler" nicht bestanden – ModuleNotFoundError: No module named 'scipy' (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „spiel“ nach 2026-12-08 23:52 (letzter Start: weltkit 2026-12-07 02:57) (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: Zeile 1911: 08.12. 23:52 liegt in der Zukunft · entscheidungen.md: 23:52 liegt nach der letzten Änderung der Datei (22:56) · uebergabe.md: 23:58 liegt nach der letzten Änderung der Datei (22:5
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – KeyError: 'spiel' (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-08-2352-mechaniken (23:52) nicht erwähnt (Rückgabewert 1)
