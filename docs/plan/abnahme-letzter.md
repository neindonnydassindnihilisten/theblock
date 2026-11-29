# Abnahme-Bericht 2026-11-29-1953-ausbau-b (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 12 – Fortsetzung von 2026-11-29-1522-ausbau-b (Paket B1g) nach dem Limit: Sperre übernommen (Projektinhaber 29.11.2026, 19:29: „Limit wieder da“, Auswahl „Jetzt alle vier übernehmen (Vorschlag)“; verwaist, wenn der Herzschlag älter als 30 Minuten ist). Offen aus Lauf 11: 40 Gegenproben, Prüfungen der Spur, Ladetests, Kurzstand, Abnahme, Sperre frei – danach ist B fertig. Was der alte Lauf nicht hochgeladen hat, neu messen statt annehmen."

**2 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Amtlicher Lauf B1g: 19 Prüfungen grün, 40 Gegenproben rot, unveränderter Kern im selben Modus ohne Rot | ✔ erfüllt | art/karte3/ausbau-b/b12-gegenrichtung.txt vorhanden und belegt |
| 2 | Prüfungen der Spur ohne Gegenproben (B1–B9, B1f) grün nach B1g | ◐ teilweise | N5 (k3-nebenspur) und V8 (k3-verkehr-b1) rot durch B1g – Befund, nicht behoben (W64) |
| 3 | Probe mit dem aktuellen Kern, Ladetests der Spur ok (mit Gegenproben B1f, B1g), Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/ausbau-b/b12-welt.txt vorhanden und belegt |
| 4 | Abnahme gelesen, eigene Fehler behoben; Kurzstand neu gefasst; Sperre frei; hochgeladen und mit ls-remote geprüft | ◐ teilweise | Abnahme gelesen; offen und nicht von der Spur lösbar: Entscheidungsliste heute und Übergabe (Zusammenführen), Uhrzeiten F25 (Stopp 21:30 in den Docs); Lesenachweis der Leseliste in Lauf 12 nicht erbracht (kein Bau, die sieben Docs nicht ganz gelesen) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „verkehr“ um 2026-11-29 19:57, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (19:54) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (20:31) · ausbau-lauf-b.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/verkehr.md ohne Nachweis · docs/plan/strassenbau.md ohne Nachweis · docs/plan/verbindu |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-1953-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-1953-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1522-ausbau-b (15:22) nicht erwähnt · Auftrag 2026-11-29-1953-ausbau-b (19:53) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Limit wieder da“ (29.11.2026, 19:29) für 1 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (19:54) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (20:31) · ausbau-lauf-b.md: 21:30 liegt nach der letzt
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/verkehr.md ohne Nachweis · docs/plan/strassenbau.md ohne Nachweis · docs/plan/verbindu
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1522-ausbau-b (15:22) nicht erwähnt · Auftrag 2026-11-29-1953-ausbau-b (19:53) nicht erwähnt (Rückgabewert 1)
