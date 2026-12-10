# Abnahme-Bericht 2026-12-10-2136-kartenrunde-s1 (10.12.2026)

Auftrag im Wortlaut: „Projektinhaber (Projekt-Chat, 10.12., 21:36 MEZ): „Ja“ auf die Frage, ob die eine Kartenrunde von Stufe 1 „Die Stadt steht“ starten soll (Bauliste B1-K1 bis K3 mit K1b, K1c, K1d). Bauzettel Karte als Doc (https://claude.ai/artifact/6FS5sAzh5hTSH8UPvoQT15), zwölf Fragekarten beantwortet 22:14–22:24 MEZ; Platte größer verworfen 22:14 („lassen wir das“). Antworten des Projektinhabers auf den Karten im Wortlaut (angetippt): Frage 1 „Datenschicht mit Platzhaltern“; Frage 2 „Ja, wie im Plan“; Frage 3 „Ja, wie in der Tabelle“; Frage 4 „24 000“; Frage 5 „50“; Frage 6 „Etwa 230“; Frage 7 „Linien jetzt mitplanen“; Frage 8 „10“; Frage 9 „Eigenes Grundstück“; Frage 10 „1 000 m am Feldrand“; Frage 12 „Ja, wie im Plan“ (22:24), danach im Thread: „trifft sich alles am bahnhof überhaupt?“, „normalerweise läuft doch alles am bahnhof zusammen oder nicht? xD“, „B2 kommt imernoch nicht am Bahnhof vorbei?“ und auf Fassung 2 „ok“ (22:31 MEZ)."

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel Karte mit Abgleich B1-P1, Quellen, Annahmen, Prüfungen, was nicht gebaut wird; Fragen als Karten | ✔ erfüllt | docs/plan/bauzettel-kartenrunde-s1.md vorhanden und belegt |
| 2 | Datenschicht kartenrunde-s1.json: 15 Bauten, 6 Linien mit 37 Halten, alle am Bahnhof, Taxistände, Telefonzellen, Baustellen, Läden Bahnhofsviertel 50, Arbeitsplätze 24 000, Zustand, Fachwerk | ✔ erfüllt | Ohne Befund. |
| 3 | Neue Spieldatei aus dem Fundament, nichts überschrieben; Prüfung pruef_kartenrunde.py ohne Befund, Welttest des Fundaments (FU10), Sturzkarte 0, Bildrunde | ✔ erfüllt | art/karte3/kartenrunde-s1/fundament-test.txt vorhanden und belegt; art/karte3/kartenrunde-s1/sturzkarte.txt vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 6 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „generator“ nach 2026-12-10 21:36 (letzter Start: generator 2026-12-10 21:24) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/viertel-karte3.md ohne Nachweis · docs/plan/stadtbau-regeln.md ohne Nachweis · docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/pl |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-2136-kartenrunde-s1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-2136-kartenrunde-s1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Frage 1 „Datenschicht mit Platzhaltern““ (2026-12-10 22:14–22:31 MEZ) für 6 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „generator“ nach 2026-12-10 21:36 (letzter Start: generator 2026-12-10 21:24) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/viertel-karte3.md ohne Nachweis · docs/plan/stadtbau-regeln.md ohne Nachweis · docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/pl
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
