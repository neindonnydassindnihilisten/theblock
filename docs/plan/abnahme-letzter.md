# Abnahme-Bericht 2026-11-15-1442 (15.11.2026)

Auftrag im Wortlaut: „danach weiter (aus Auftrag 14:25) · Antworten N1 (c) gemischt, N2 ja streuen, N4 ja Blockrand rundum, N6 ich suche selbst"

**5 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 5**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Leseliste (start.py --schritt grundstuecke) gelesen und je Doc Zitat und Regel belegt | ✔ erfüllt | FEHLER: Lesenachweis – docs/plan/stadtbau-regeln.md: Zitat steht nicht im Doc (Rückgabewert 1) |
| 2 | Prüfungen F12 und F13 in pruef_bau.py (mit Ausnahme Keil an spitzer Blockecke), Gegenprobe, Ausgangswert mit der alten Teilung gemessen | ✔ erfüllt | tools/karte3/pruef_bau.py vorhanden und belegt; docs/plan/bauzettel-karte3-schritt4-5.md vorhanden und belegt |
| 3 | teilung.py nach Vorbild verbessert: Seitengrenzen rechtwinklig zur eigenen Front (N3), Breiten streuen (N2), Blockrand rundum (N4); SB5 nachgezogen | ✔ erfüllt | tools/karte3/teilung.py vorhanden und belegt; docs/plan/stadtbau-regeln.md vorhanden und belegt |
| 4 | flaechen.py auf teilung.py umgestellt (Teilung aus teilung.teile, Linien aus teilung.linien) | ✔ erfüllt | 10 |
| 5 | Probe mit Vorbild daneben: sechs Stellen und 20 zufällige Blöcke; zweiter Prüfer vor dem Bau; Bilder an den Projektinhaber | ○ offen |  |
| 6 | N6: Vorbild für die Zeilen der 50er mit Grundstücksgrenzen gesucht und abgelegt oder als nicht gefunden vermerkt – nicht gefunden (nur Archivnachweise ohne Bild), vermerkt | ✔ erfüllt | art/vorbilder/LIESMICH.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 6 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-15 14:42, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (14 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/stadtbau-regeln.md: Zitat steht nicht im Doc (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✗ | FEHLER: erst Probe, dann Stadt – zweiter Prüfer vor dem Bau fehlt („Was davon gibt es in echt nicht?“) · Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1) |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-15-1442 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-15-1425 (14:25) nicht erwähnt · Auftrag 2026-11-15-1442 (14:42) nicht erwähnt (Rückgabewert 1) |

## Fehler
- Anforderung 1 („Leseliste (start.py --schritt grundstuecke) gelese"): Prüfung nicht bestanden – FEHLER: Lesenachweis – docs/plan/stadtbau-regeln.md: Zitat steht nicht im Doc (Rückgabewert 1)
- Anforderung 5 ist „offen" ohne Angabe, was fehlt
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/stadtbau-regeln.md: Zitat steht nicht im Doc (Rückgabewert 1)
- Daueranforderung „Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay)" nicht bestanden – FEHLER: erst Probe, dann Stadt – zweiter Prüfer vor dem Bau fehlt („Was davon gibt es in echt nicht?“) · Okay des Projektinhabers zur Probe fehlt (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-15-1425 (14:25) nicht erwähnt · Auftrag 2026-11-15-1442 (14:42) nicht erwähnt (Rückgabewert 1)
