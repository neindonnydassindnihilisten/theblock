# Abnahme-Bericht 2026-11-29-2105-rundgang-d (29.11.2026)

Auftrag im Wortlaut: „Projektinhaber 29.11.2026, 20:09: „Der Stopp und das zusammenführen an den festgelegten Uhrzeiten ist kein Muss, vor allem wenn die Sachen noch nicht fertig sind“; Auswahl „Bis fertig, Merge danach (Vorschlag)“ und „Nur fertig machen (Vorschlag)“ – „Die offenen Pakete abschließen und prüfen, nichts Neues anfangen.“ Liste der Spur D laut geplanter Aufgabe: Antworten b, c, f, d, D6b, danach die Prüfungen der Kerne auf den neuen Daten und der zweite Prüfer über die ganze Stadt (Rundgang über Fassung 4 und neuer) mit Behebung seiner Befunde – keine weiteren Punkte aus der D6-Liste."

**7 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Zweiter Prüfer über die ganze Stadt gelaufen, Befunde nummeriert im Auftrag (Feld pruefer_rundgang) | ✔ erfüllt | docs/plan/auftraege.json vorhanden und belegt |
| 2 | Befunde behoben oder mit Grund offen (Kurzstand, Schlussstand) | ✔ erfüllt | docs/plan/bauzettel-rundgang-ab.md vorhanden und belegt; docs/plan/kurzstand-d.md vorhanden und belegt |
| 3 | Formen, Netze, Grundstücke und Hauptspieldatei unverändert | ✔ erfüllt | PRÜFUNG GLEICH (gegen f9005ac): 0 Befunde · Wohnungen in Vorderhäusern 44647 → 44167 (-480) |
| 4 | Versorgung nur noch der Befund Grundschulen | ◐ teilweise | 2 Befunde: Grundschulen (Karten-Chat) und Eckladen Ostvorstadt 3 von 4 – jede freie Ecke an einer Wohnstraße liegt dort unter 150 m von Lebensmitteln (nächste 148 m), Frage (i) an den Projektinhaber; kein Lockern der Prüfung (F56). |
| 5 | Läden L1–L26 ohne Befund, Gegenproben alle (neu L24 Stufe, L25 Hauptlage, L26 Mischung) | ✔ erfüllt | Summe {'gesamt': 484, 'je_lage': {'eigener_bau': 7, 'haus': 433, 'flaeche': 4, 'ladenzeile': 25, 'flaeche_frei': 4, 'frei': 11}, 'leer': 15, 'im_haus': 433, 'gut_gelegen': 429, 'ketten': 45, 'ohne_nam; Gegenprobe (jede Prüfung muss anschlagen): {'L1': True, 'L2': True, 'L3': True, 'L4': True, 'L5': True, 'L6': True, 'L7': True, 'L8': True, 'L9': True, 'L10': True, 'L11': True, 'L13': True, 'L14': Tr |
| 6 | Probe-Spieldatei mit Sprungpunkt „Test: Stadt – Fußgängerzone (Bekleidung, Fassung 7)“, Ladetest | ✔ erfüllt | dist/der-block-karte3-probe-d.html vorhanden und belegt; art/karte3/probe-versorgung/ladetest-d.txt vorhanden und belegt |
| 7 | Prüfungen der Kerne auf Fassung 7b gelaufen, Abweichungen mit Ursache im Kurzstand | ✔ erfüllt | art/karte3/probe-versorgung/kerne-d.txt vorhanden und belegt; docs/plan/kurzstand-d.md vorhanden und belegt |
| 8 | Zweiter Prüfer über die Behebung (Fassung 7) gelaufen, Befunde behoben oder mit Grund offen | ✔ erfüllt | docs/plan/auftraege.json vorhanden und belegt; docs/plan/bauzettel-rundgang-ab.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „stadtdesign“ um 2026-11-29 22:31, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Probe, Prüfer und Okay vor dem Bau |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-2105-rundgang-d ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Auftrag 2026-11-29-1529 (15:29) nicht erwähnt · Auftrag 2026-11-29-1957-antworten-d (18:4x) nicht erwähnt · Auftrag 2026-11-29-2105-rundgang-d (20:09) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Projektinhaber 29.11.2026, 20:09: „Der Stopp und das zusamme“ (2026-11-29 20:09) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Auftrag 2026-11-29-1529 (15:29) nicht erwähnt · Auftrag 2026-11-29-1957-antworten-d (18:4x) nicht erwähnt · Auftrag 2026-11-29-2105-rundgang-d (20:09) nicht erwähnt (Rückgabewert 1)
