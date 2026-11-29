# Abnahme-Bericht 2026-11-29-1537-stadtdesign (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf 1 der Spur D „Stadtdesign“ (Zweig claude/ausbau-stadt, geplante Aufgabe „THE BLOCK Ausbau D – Stadtdesign“): D1 Bestandsaufnahme der Versorgung (Messwerkzeug tools/karte3/pruef_versorgung.py mit Sollwerten aus Quellen), dann D2 Banken/Automaten/Post, D3 Supermärkte und Läden, D4 Wachen und Telefonzellen, D5 Villen und Stadtbild, D6 weitere Punkte – je Verbindungsplan, Bauzettel, Prüfung zuerst, Generator, Daten, Prüfungen der Kerne, Probe, zweiter Prüfer."

**6 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | D1: Messwerkzeug Versorgung mit Sollwerten aus Quellen, Selbsttest, Ausgangswert | ✔ erfüllt | SELBSTTEST: 5 von 5 Gegenproben erkannt; art/karte3/versorgung-ausgangswert.txt vorhanden und belegt |
| 2 | D2–D6: Versorgung nach Bewohnern und Wegen – nur noch der Befund Grundschulen (Karten-Chat) | ✔ erfüllt |   - grundschule: 0 Stellen, Soll mindestens 22 (Ziel 22) |
| 3 | Formen, Netze, Grundstücke und Hauptspieldatei unverändert | ✔ erfüllt | PRÜFUNG GLEICH (gegen f9005ac): 0 Befunde · Wohnungen in Vorderhäusern 44647 → 44392 (-255); SELBSTTEST: 5 von 5 |
| 4 | Läden L1–L22 ohne Befund, Bevölkerung in Ordnung | ✔ erfüllt | art/karte3/stadt-haeuser/pruefung-laeden.txt vorhanden und belegt; art/karte3/bevoelkerung-pruefung.txt vorhanden und belegt |
| 5 | Probe-Spieldatei mit Sprungpunkten „Test: Stadt – …“, Ladetest | ✔ erfüllt | dist/der-block-karte3-probe-d.html vorhanden und belegt; art/karte3/probe-versorgung/ladetest-d.txt vorhanden und belegt |
| 6 | Bauzettel mit Quellen und Annahmen, Wahlen, Lehren, Kurzstand | ✔ erfüllt | docs/plan/bauzettel-banken-ab.md vorhanden und belegt; docs/plan/bauzettel-lebensmittel-ab.md vorhanden und belegt; docs/plan/bauzettel-wachen-ab.md vorhanden und belegt; docs/plan/bauzettel-villen-ab.md vorhanden und belegt; docs/plan/bauzettel-aerzte-ab.md vorhanden und belegt; docs/plan/wahlen-d.md vorhanden und belegt; docs/plan/kurzstand-d.md vorhanden und belegt |
| 7 | Prüfungen der Kerne auf den neuen Daten gelaufen, Abweichungen mit Ursache im Kurzstand | ◐ teilweise | Betriebe B4, Lieferwagen L1/L10, NPC I N4, Polizei I P5/P10 sind auf den Daten der Spur D rot (Ursachen im Kurzstand); die Kerne gehören anderen Spuren und werden hier nicht geändert, die Prüfungen nicht gelockert (F56) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „stadtdesign“ um 2026-11-29 16:02, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Probe, Prüfer und Okay vor dem Bau |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1537-stadtdesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1529 (15:29) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Sind die ganzen Läden und Immobilien sowie Banken usw. auch “ (29.11.2026, 15:29–15:4x) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1529 (15:29) nicht erwähnt (Rückgabewert 1)
