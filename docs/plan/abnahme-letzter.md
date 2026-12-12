# Abnahme-Bericht 2026-12-12-0127-stufe2-leute (12.12.2026)

Auftrag im Wortlaut: „Projektinhaber (Projekt-Chat, 12.12., 01:26 MEZ): „Das wird doch relativ schnell fertig oder? Könnte man mit fable nicht komplexeres ausarbeiten was mehr Zeit und Energie benötigt?“ Auswahl auf der Karte (01:27): „Stufe 2: lebende Stadt“ („Echte Leute mit Tagesabläufen auf den drei Stufen, Zeugen, Chronik und Gerüchte. Groß, und es fordert das Fundament richtig.“). (01:28) „Falls es früher fertig wird, einfach mit Stufe 3 weitermachen, oder?“ Hinweis der Projekt-Leitung: erst Bauzettel im Stil des Fundament-Bauzettels, dann in Runden bis Samstagabend bauen, je Runde prüfen und eine datierte Fassung mit Notiz in 0-spielversionen legen; streng am Bauzettel bleiben."

**5 erfüllt · 1 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel Stufe 2, Teil Leute, im Stil des Fundament-Bauzettels: was, was nicht, Dateien, Prüfungen vor dem Bau, Grenzen, Quellen, Annahmen; Abgleich B2-P1. | ✔ erfüllt | docs/plan/bauzettel-stufe2-leute.md vorhanden und belegt |
| 2 | Runde 1: Bevölkerung als Daten (rund 3 500 Benannte, Namenlose als Zahl je Haus, Gruppen, Arbeit). | ✔ erfüllt | Bevölkerung: 9 von 9 grün |
| 3 | Runde 2: Tagesablauf auf den drei Stufen (Rechenkern, Zeitsprung, Speichern). | ✔ erfüllt | art/karte3/leben/pruefung-kern.txt vorhanden und belegt; art/karte3/leben/gegenproben-kern.txt vorhanden und belegt |
| 4 | Runde 3: Leute in der Spieldatei, Namenlose um den Spieler, Entwickler-Hilfen, Sprungpunkte. | ✔ erfüllt | art/karte3/leben/pruefung-welt.txt vorhanden und belegt; art/karte3/leben/gegenproben-welt.txt vorhanden und belegt |
| 5 | Runde 4: Zeugen, Chronik, Gerüchte als Zahl je Gebiet. | ✔ erfüllt | art/karte3/leben/pruefung-kern.txt vorhanden und belegt; art/karte3/leben/pruefung-welt.txt vorhanden und belegt; daten/reaktionen.json vorhanden und belegt; docs/plan/bauzettel-stufe2-leute.md vorhanden und belegt |
| 6 | Runde 5: Kriminalität ohne den Spieler; Zeuge geht melden. | ○ offen | Runde steht aus; sie folgt nach Runde 4 (erst Festlegungen im Bauzettel, dann Prüfungen). |
| 7 | Runde 6: Notdienste fahren zum Vorfall. | ○ offen | Runde steht aus; sie folgt nach Runde 4 (erst Festlegungen im Bauzettel, dann Prüfungen). |
| 8 | Je Runde: Prüfung vor dem Bau mit Ausgangswert, Gegenproben, Fassung mit Notiz in 0-spielversionen. | ◐ teilweise | Runden 1 bis 4 geliefert (Prüfungen vor dem Bau mit Ausgangswert, Gegenproben, Fassungen 2026-12-12-0537_stufe2-leute.html und 2026-12-12-0847_stufe2-zeugen.html mit Notiz). Runden 5 und 6 stehen aus. Nicht regelgerecht: Startbefehl erst nach dem ersten Code der Runden 1 und 2; LE11 und LW nach dem ersten Bau geschärft; zweiter Prüfer in Runde 3 und 4 nach dem Bau, vor der Lieferung. |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✗ | FEHLER (1): (Rückgabewert 1) |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 3 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „leben“ um 2026-12-12 05:56, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: entscheidungen.md: 23:00 liegt nach der letzten Änderung der Datei (08:48) · strang-lauf.md: 23:00 liegt nach der letzten Änderung der Datei (01:26) · strang-lauf.md: 23:00 liegt nach der letz |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-12-0127-stufe2-leute ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-12-0127-stufe2-leute ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Stufe 2: lebende Stadt“ (2026-12-12 01:27) für 18 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: entscheidungen.md: 23:00 liegt nach der letzten Änderung der Datei (08:48) · strang-lauf.md: 23:00 liegt nach der letzten Änderung der Datei (01:26) · strang-lauf.md: 23:00 liegt nach der letz
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
