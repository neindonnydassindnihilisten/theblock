# Abnahme-Bericht 2026-11-30-0105-nacht-d (30.11.2026)

Auftrag im Wortlaut: „Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“; Auswahl „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nimmt die nächsten offenen Punkte aus seinem Schlussstand, gründlich wie immer, nur nichts mit Design oder Namen. … Zusammengeführt wird dann Montag um 12:00.“ und zu Fragen „Nach Vorschlag entscheiden“ – „Die Spur entscheidet selbst, markiert es als kippbar und baut weiter. Namen und Design bleiben trotzdem Platzhalter.“"

**11 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | N1 Fleischer nach Dichte (22, Bäcker bleiben 13), Optiker und Buchläden mit Quelle gemessen; Bauzettel mit Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-fachhandel-ab.md vorhanden und belegt;   - eckladen Ostvorstadt: 3 Stellen, Soll mindestens 4 (1 je 4000 Bewohner) |
| 2 | N2 Zahn-, Fachärzte, Gesundheitszentrum als Daten zur Probe (Soll erreicht, SB10, keine Paare/Ketten), Prüfung mit Gegenproben | ✔ erfüllt | docs/plan/bauzettel-fachaerzte-ab.md vorhanden und belegt;   - eckladen Ostvorstadt: 3 Stellen, Soll mindestens 4 (1 je 4000 Bewohner); SELBSTTEST: 18 von 18 Gegenproben erkannt (Rückgabewert 0) |
| 3 | N3 Hausärzte nach derselben Regel (Kette an Grenzstraßen behoben) | ✔ erfüllt | docs/plan/bauzettel-hausaerzte-ab.md vorhanden und belegt |
| 4 | Läden L1–L26 ohne Befund, Gegenproben alle; Formen, Netze, Hauptspieldatei unverändert | ✔ erfüllt | Summe {'gesamt': 495, 'je_lage': {'eigener_bau': 7, 'haus': 444, 'flaeche': 4, 'ladenzeile': 25, 'flaeche_frei': 4, 'frei': 11}, 'leer': 15, 'im_haus': 444, 'gut_gelegen': 440, 'ketten': 45, 'ohne_nam; PRÜFUNG GLEICH (gegen f9005ac): 0 Befunde · Wohnungen in Vorderhäusern 44647 → 44126 (-521) |
| 5 | Versorgung nur noch die alten Befunde (Grundschulen, Eckladen Ostvorstadt) | ◐ teilweise | 2 Befunde: Grundschulen (Karten-Chat) und Eckladen Ostvorstadt 3 von 4 – Frage (i) nach Vorschlag: Untergrenze bleibt, Prüfung nicht gelockert (F56). |
| 6 | Probe-Spieldatei mit Sprungpunkten Lauf 5, Ladetest | ✔ erfüllt | dist/der-block-karte3-probe-d.html vorhanden und belegt; art/karte3/probe-versorgung/ladetest-d.txt vorhanden und belegt |
| 7 | Prüfungen der Kerne auf Fassung 9b, Abweichungen mit Ursache im Kurzstand; Kaufkraft gemessen | ✔ erfüllt | art/karte3/probe-versorgung/kerne-d.txt vorhanden und belegt; art/karte3/probe-versorgung/kaufkraft-fassung9.txt vorhanden und belegt; docs/plan/kurzstand-d.md vorhanden und belegt |
| 8 | Fragen g–m nach Vorschlag entschieden, kippbar, im Kurzstand | ✔ erfüllt | docs/plan/kurzstand-d.md vorhanden und belegt; docs/plan/wahlen-d.md vorhanden und belegt |
| 9 | Zweiter Prüfer je Paket, Befunde behoben oder mit Grund offen | ✔ erfüllt | docs/plan/auftraege.json vorhanden und belegt |
| 10 | N4 Obergrenze auch an den Nebenstraßen der Meile (Generator und L8), Daten byte-gleich | ✔ erfüllt | docs/plan/bauzettel-obergrenze-meile-ab.md vorhanden und belegt; Gegenprobe (jede Prüfung muss anschlagen): {'L1': True, 'L2': True, 'L3': True, 'L4': True, 'L5': True, 'L6': True, 'L7': True, 'L8': True, 'L9': True, 'L10': True, 'L11': True, 'L13': True, 'L14': Tr; Gegenprobe (jede Prüfung muss anschlagen): {'L1': True, 'L2': True, 'L3': True, 'L4': True, 'L5': True, 'L6': True, 'L7': True, 'L8': True, 'L9': True, 'L10': True, 'L11': True, 'L13': True, 'L14': Tr |
| 11 | N5 Vergleich mit dem Land Brandenburg 1993 als Messung (kein Soll), Vorschlag zum Kippen | ✔ erfüllt | docs/plan/bauzettel-landvergleich-ab.md vorhanden und belegt;   - eckladen Ostvorstadt: 3 Stellen, Soll mindestens 4 (1 je 4000 Bewohner) |
| 12 | N6 Drogerie nach Landdichte (9); Elektro/Getränke zurückgenommen nach zweitem Prüfer | ✔ erfüllt | docs/plan/bauzettel-fachhandel2-ab.md vorhanden und belegt;   - eckladen Ostvorstadt: 3 Stellen, Soll mindestens 4 (1 je 4000 Bewohner) |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „stadtdesign“ um 2026-11-30 01:00, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-0105-nacht-d ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-0105-nacht-d ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun od“ (2026-11-30 00:31) für 7 gesperrte Dateien |

## Fehler
- Anforderung 2 („N2 Zahn-, Fachärzte, Gesundheitszentrum als Daten "): Prüfung nicht bestanden – SELBSTTEST: 18 von 18 Gegenproben erkannt (Rückgabewert 0)
