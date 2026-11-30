# Abnahme-Bericht 2026-11-30-0955-ausbau-e-n6 (30.11.2026)

Auftrag im Wortlaut: „Antworten des Projektinhabers auf die Fragen im Schlussstand von Spur E (30.11.2026, 07:0x, Auswahl im Chat; übermittelt in der geänderten geplanten Aufgabe „THE BLOCK Ausbau E – Innenräume“): (1) Außentreppe zur Wohnung: „Begehbar mit Tür (Vorschlag)“ – man kann sie hochgehen, oben auf 6 m geht vom Podest eine Tür in den Wohnbereich (zweiter Eingang) → als nächstes Stück bauen, gründlich mit Prüfung zuerst. (3) Empore: „Um den ganzen Raum (Vorschlag)“ – bleibt. (6) Isometrische Sicht: „Auch draußen (Vorschlag)“ – Sicht 5 bleibt überall wählbar. Fragen 2, 4, 5 bleiben nach Vorschlag (kippbar). Trag die Antworten als Auftrag in auftraege.json und als Wahlen „vom Projektinhaber entschieden, 30.11.“ ein. – Lauf 4 der geplanten Aufgabe (30.11.2026, 09:47): „Nach der Außentreppe nimm die offenen Punkte … Die Sperre erst ab 30.11., 11:00 auf fertig.“"

**8 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung test/k3-innen-treppe.cjs vor dem Bau mit Ausgangswert | ✔ erfüllt | art/karte3/innen/treppe-ausgangswert.txt vorhanden und belegt |
| 2 | Tür vom Podest auf 6 m in den Wohnbereich (1,3 × 2,2 m, kein Fenster in der Öffnung, ganz über dem Wohnbereich) | ✔ erfüllt | ERGEBNIS: 7 von 7 Prüfungen grün |
| 3 | Podest begehbar als Außenstück: trägt, zählt nicht als drinnen, nicht von unten/oben | ✔ erfüllt | ERGEBNIS: 7 von 7 Prüfungen grün |
| 4 | Durch die Tür hinein und hinaus ohne Fall (Kern und echter Motor) | ✔ erfüllt | ERGEBNIS: 7 von 7 Prüfungen grün; art/karte3/innen/treppe-welt.txt vorhanden und belegt |
| 5 | Geländer 1 m an den freien Kanten, vom Podest fällt keiner | ✔ erfüllt | ERGEBNIS: 7 von 7 Prüfungen grün |
| 6 | Läufe der Außentreppe (hochgehen vom Hof) | ○ offen | gehört zum Sonderbau sonderbauten.py, nicht zu Spur E (Bauzettel 15, 17.1) – Auftrag an Karten-Chat/Zusammenführ-Lauf im Kurzstand |
| 7 | Gegenproben und zweiter Prüfer mit Behebung | ✔ erfüllt | ERGEBNIS: 25 von 25 Gegenproben rot wie erwartet; art/karte3/innen/pruefer2-n6a.txt vorhanden und belegt |
| 8 | Bestehende Prüfungen grün, Probe mit Sprungpunkt, ohne Schalter byte-gleich | ✔ erfüllt | ERGEBNIS: 8 von 8 Prüfungen grün; art/karte3/innen/welt-lauf4.txt vorhanden und belegt |
| 9 | Ansehen mit Grafikkarte | ○ offen | braucht den Blick des Projektinhabers |
| 10 | Schlussstand und Sperre „fertig“ ab 11:00 | ✔ erfüllt | docs/plan/kurzstand-e.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „innen“ um 2026-11-30 10:39, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 12 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-0955-ausbau-e-n6 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-0955-ausbau-e-n6 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Begehbar mit Tür (Vorschlag)“ (30.11.2026, 07:0x) für 9 gesperrte Dateien |
