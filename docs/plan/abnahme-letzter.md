# Abnahme-Bericht 2026-11-29-2319-ausbau-e (30.11.2026)

Auftrag im Wortlaut: „Lauf 1 der geplanten Aufgabe „THE BLOCK Ausbau E – Innenräume“ (Spur E der Ausbau-Läufe 29.–30.11.2026). Frage des Projektinhabers (29.11.2026, 22:55–23:0x): „Was ist mit Innenräumen?“ Fragerunde als Auswahl, Antworten: Wann „Jetzt als Spur E“; Erster Raum „Kesselhaus + ein Laden (Vorschlag)“ – „Kesselhaus wie entschieden als Unterkunft, dazu die Vorlage ‚Laden mit Hinterzimmer‘, weil Überfälle, Tresor, Kunden und stiller Alarm sie brauchen“; Übergang „Je nach Ort“ – „Bahnhof, Hallen und Kneipen nahtlos (Dach und obere Stockwerke blenden aus, Kamera bleibt), Wohnungen und kleine Läden mit kurzem Schnitt (Abblenden an der Tür, Raum darf größer sein als das Haus)“; Bilder „Erst Grauraum (Vorschlag)“ – „Wände, Böden, Möbel als Kästen mit Platzhalter-Namen; Bilder erst nach Abstimmung, vor jedem fal-Bild fragen“. Liste der Spur: E1 Betreten und Verlassen im Motor (nahtlos und Schnitt, alle drei Sichten, isometrisch soweit möglich, Kern src/k3/innen.js), E2 zwei Räume im Grauraum (Kesselhaus nahtlos, Vorlage Laden mit Hinterzimmer mit Schnitt an einem echten Laden, Vorlagen als Daten mit Stellflächen) – nichts darüber hinaus; längstens bis 30.11.2026, 11:30."

**8 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | E1a nahtlos: Kesselhaus durch die Tür hinein und hinaus, Dach und obere Teile von oben und isometrisch über Fußhöhe + 2,6 m ausgeblendet, Kamera bleibt, Kollision mit Innenwänden, Empore über die Treppe | ✔ erfüllt | ERGEBNIS: 8 von 8 Prüfungen grün |
| 2 | E1b Schnitt: Blende an der Tür, Raum an eigenem Ort, hinaus vor der richtigen Tür mit Blick nach draußen (auch im echten Motor) | ✔ erfüllt | art/karte3/innen/innen-welt-test.txt vorhanden und belegt |
| 3 | E1 Sichten innen: oben, Schulter, Brust und isometrisch (Sicht 5) ohne Blick durch Wände | ✔ erfüllt | art/karte3/innen/innen-welt-test.txt vorhanden und belegt |
| 4 | E1 Kern src/k3/innen.js mit Schnittstelle für Spielstand, Polizei/Leute, Überfall (Verbindung im Kurzstand) | ✔ erfüllt | docs/plan/kurzstand-e.md vorhanden und belegt |
| 5 | E2 Kesselhaus nahtlos im Grauraum nach der Beschreibung; Laden mit Hinterzimmer als Vorlage mit Stellflächen auf L119; Vorlagen als Daten | ✔ erfüllt | daten/innen/laden-hinterzimmer.json vorhanden und belegt; daten/innen/kesselhaus.json vorhanden und belegt |
| 6 | Gegenproben als Mutationen des Kerns, jede rot | ✔ erfüllt | art/karte3/innen/innen-gegenproben.txt ohne „RC=0" |
| 7 | Ohne Schalter byte-gleich (Hauptspieldatei und Gamedesign-Probe gegen f9005ac) | ✔ erfüllt | ERGEBNIS: byte-gleich |
| 8 | Zweiter Prüfer (zwei Runden), Befunde behoben oder als Frage im Kurzstand | ✔ erfüllt | docs/plan/bauzettel-innen-ab.md vorhanden und belegt |
| 9 | Gefallen, flüssiges Laufen mit Grafikkarte, Fragen im Schlussstand | ◐ teilweise | braucht den Blick des Projektinhabers (Tests ohne Grafikkarte) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „innen“ um 2026-11-29 23:27, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/bauzettel-sonderbauten-k3.md: Zitat steht nicht im Doc (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-2319-ausbau-e ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-2319-ausbau-e ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Erst Grauraum (Vorschlag)“ (29.11.2026, 23:0x) für 10 gesperrte Dateien |

## Fehler
- Anforderung 6 („Gegenproben als Mutationen des Kerns, jede rot"): Prüfung nicht bestanden – art/karte3/innen/innen-gegenproben.txt ohne „RC=0"
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/bauzettel-sonderbauten-k3.md: Zitat steht nicht im Doc (Rückgabewert 1)
