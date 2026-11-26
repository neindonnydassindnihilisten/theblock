# Abnahme-Bericht 2026-11-26-2121-gamedesign (26.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 13 (Plan gamedesign-1125.md): Paket 10 Feinabstimmung, Teil 10a – alle Systeme zusammen in einer Welt (Geld, Wirtschaft, Lieferwagen, Betriebe, Leute I/II, Polizei I/II, Bus, Mitfahren, Taxi, Straßenbahn), Langläufe nah und fern, Messgrößen (Geldmenge, Pleiten je Spielmonat, Zeit bis zur Meldung, Fahndungsdauer, Wartezeit an Haltestellen, Zusammenstöße, verworfene Ereignisse), Probe-Spieldatei, zweiter Prüfer."

**9 erfüllt · 2 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Verbindungsplan und Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ erfüllt | docs/plan/bauzettel-gesamt-gd.md vorhanden und belegt |
| 2 | Prüfung zuerst mit Ausgangswert | ✔ erfüllt | art/karte3/gesamt-ausgangswert.txt vorhanden und belegt |
| 3 | Kern Gesamtwelt (alle Kerne in einer Welt wie die Probe, Messen liest nur) mit Node-Test auf den Daten der Probe-Spieldatei; Gegenproben rot | ✔ erfüllt | ERGEBNIS: 8 von 10 Prüfungen; art/karte3/gesamt-test.txt fehlt |
| 4 | Befunde der Gesamtprüfung in den Kernen behoben (Bus/Bahn ganz außer Sicht; keine Festnahme im fahrenden Bus) | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen |
| 5 | Warten auf die Bahn höchstens Takt + 30 s (G7) | ◐ teilweise | Befund G-3: Die Bahn kommt nicht in den Verkehr, solange ein Auto auf dem Gleis in ihrem Feld steht, und fährt dann fern (unsichtbar) am wartenden Spieler vorbei – 106 s Warten am Nordtor gegen 20:30; Paket 10b |
| 6 | Verkehr des Hauptspiels ohne Zusammenstöße und ohne Autos, die im Bild erscheinen (G4) | ◐ teilweise | Befund G-5 für den Verkehr-/Fahren-Chat: die Blase (verkehr.js, in diesen Läufen nicht zu ändern) prüft „außer Sicht“ nur an der Nase – 2 Autos erschienen mit der Mitte im Blick in 63 000 Runden |
| 7 | Probe-Spieldatei mit „Messwerte (Probe)“ und Sprungpunkten „Test: Gesamt – …“, Ladetest | ✔ erfüllt | GESAMT-WELT: ok |
| 8 | Hauptspieldatei, claude/karte3, Verkehr, Fahren, Läufer, Geld, Fundament, Motor unverändert | ✔ erfüllt | unverändert |
| 9 | Zweiter Prüfer, Befunde behoben oder genannt | ✔ erfüllt | docs/plan/bauzettel-gesamt-gd.md vorhanden und belegt |
| 10 | Eigene Wahlen in gamedesign-1125.md Abschnitt 3, Fehlerliste F75 | ✔ erfüllt | docs/plan/gamedesign-1125.md vorhanden und belegt; docs/plan/arbeitsregeln.md vorhanden und belegt |
| 11 | Übergabe neu gefasst | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 12 | Wie sich das Zusammenspiel im Spiel anfühlt | ○ offen | braucht den Blick des Projektinhabers in der Probe-Spieldatei (keine Grafikkarte hier) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „geld“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-26-2121-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-26-2121-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: höchster Fehler F75 nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 17 gesperrte Dateien |

## Fehler
- Anforderung 3 („Kern Gesamtwelt (alle Kerne in einer Welt wie die "): Prüfung nicht bestanden – art/karte3/gesamt-test.txt fehlt
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „geld“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: höchster Fehler F75 nicht erwähnt (Rückgabewert 1)
