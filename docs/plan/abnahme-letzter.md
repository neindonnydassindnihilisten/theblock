# Abnahme-Bericht 2026-12-07-0040-nacht (07.12.2026)

Auftrag im Wortlaut: „„Ich hatte keine Zeit mir alles richtig anzuschauen, mache das morgen. Würde solange aber weiter die stränge laufen lassen bis morgen um 11. Woran könnte weiter gearbeitet werden?“ – Auswahl: Bauzettel Türen, Trockenlauf Stadt, Bauzettel Mac-Tests, Bauzettel Leben; dazu (00:41) „Nicht nur das, was ist in der Planung als nächstes festgelegt?“ – Auswahl: Grundteile, Läden erkennbar, Licht und Himmel, „Noch anderes, die ganzen Böden usw. passend zu den Kartendaten“; fal: „Bis 12 Bilder (Vorschlag)“. – Freigabe 00:40 (Auswahl „Darf ich gleich bauen?“, eigene Antwort): „Alles. Nicht nur geplant sondern gebaut und getestet. Du darfst frei das Spiel ändern, sofern ein Backup bzw. Backups vom Spiel und den letzten Fassungen existieren. So kannst du so effektiv und effizient die Nacht durcharbeiten und am meisten Ergebnisse erzielen.“"

**5 erfüllt · 3 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Raster in der ganzen Stadt (Trockenlauf): bauen, R0–R13 stadtweit | ✔ erfüllt | art/spiel/nacht/pruefung.txt vorhanden und belegt |
| 2 | Türen als System: echte Haustüren aus Regeln statt Merker | ◐ teilweise | tueren.py baut 3 237 Haustüren (U2–U5 grün); U1: 3 schmale Ladenhäuser ohne Haustür, U6: 1 Tür der Karte nicht übernommen – nicht geflickt, Entscheidung offen |
| 3 | Grundteile: neue Bilder (≤12) im Stil von Versuch 2, eingebaut | ✔ erfüllt | art/spiel/nacht/pruefung.txt vorhanden und belegt |
| 4 | Böden passend zu den Kartendaten; Licht und Himmel | ✔ erfüllt | art/spiel/nacht/pruefung.txt vorhanden und belegt |
| 5 | Leben: Autos und Leute in der Spielfassung sichtbar | ◐ teilweise | Autos als Bild (AB1–AB4 grün); Fußgänger bleiben die abgetönte Spielfigur; Verkehr-Motor-Test: eine Stelle mit 2 statt 3 Autos (Befund von vorher) |
| 6 | Mac-Tests: Dateigröße und Test-Brücke | ✔ erfüllt | docs/plan/bauzettel-nacht-0712.md vorhanden und belegt |
| 7 | Läden erkennbar | ◐ teilweise | 12 Ladenfronten nach Ladenart; Schildbänder ohne Namen (Design-Frage); Stil nicht abgenommen |
| 8 | Übersicht für 11 Uhr mit Rückweg | ✔ erfüllt | docs/plan/bauzettel-nacht-0712.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „weltkit“ um 2026-12-07 02:57, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-07-0040-nacht ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Übergabe neu gefasst |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Alles. Nicht nur geplant sondern gebaut und getestet. Du dar“ (2026-12-07 00:40) für 10 gesperrte Dateien |
