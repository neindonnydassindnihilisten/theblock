# Abnahme-Bericht 2026-11-27-1113-vorfuehrung (27.11.2026)

Auftrag im Wortlaut: „Kannst du mir einen Test bauen der alle neuen Funktionen nacheinander im Detail showcased? Habe noch garnichts gesehen · Fragerunde (Auswahl, 11:1x): „Geführt mit „Weiter“ (Vorschlag)“, „Alles im Detail (Vorschlag)“, „Je Station passend (Vorschlag)“, „In die Probe-Spieldatei (Vorschlag)“ · Okay zum Bauzettel (11:16): „Okay, so bauen (Vorschlag)“"

**5 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Test vor dem Bau, Ausgangswert „Vorführung fehlt“ | ✔ erfüllt | art/karte3/vorfuehrung-ausgangswert.txt vorhanden und belegt |
| 2 | Vorführung mit rund 30 Stationen in der Probe-Spieldatei, Gruppe ganz oben im Entwickler-Menü | ✔ erfüllt | dist/der-block-karte3-probe-gamedesign.html vorhanden und belegt |
| 3 | Browser-Test: jede gemessene Station grün, Gegenproben rot | ✔ erfüllt | art/karte3/vorfuehrung-test.txt vorhanden und belegt |
| 4 | Kerne und Hauptspieldatei unverändert | ✔ erfüllt | unveraendert |
| 5 | Bauzettel mit Quellen, Annahmen, zweitem Prüfer; F80 | ✔ erfüllt | docs/plan/bauzettel-vorfuehrung-gd.md vorhanden und belegt; docs/plan/arbeitsregeln.md vorhanden und belegt |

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
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-1113-vorfuehrung ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-1113-vorfuehrung ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Okay, so bauen (Vorschlag)“ (27.11.2026, 11:16) für 4 gesperrte Dateien |

## Fehler
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „geld“ nicht bestanden (Rückgabewert 1)
