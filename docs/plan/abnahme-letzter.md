# Abnahme-Bericht 2026-11-29-0918-ausbau-b (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 10 (nach dem Schlussstand von Lauf 9; Anweisung docs/plan/ausbau-lauf-b.md, Plan docs/plan/ausbau-1127.md mit Nachtrag 5). Kein neues Paket: Abnahme und Prüfungen ohne Gegenproben (B6–B9, Pflichtprüfungen, Ladetests) erneut laufen lassen, neue Fehler beheben (Prüfung zuerst), Kurzstand und Sperre nachführen."

**0 erfüllt · 0 teilweise · 2 offen · 0 nicht möglich · Fehler im Check: 6**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfungen B6–B9 ohne Gegenproben, Pflichtprüfungen und Ladetests der Spur erneut gelaufen, Ergebnis in art/karte3/ausbau-b/b10-pruef.txt | ○ offen |  |
| 2 | Kurzstand und Sperre nachgeführt (Lauf 10) | ○ offen |  |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Auftrag 2026-11-29-0918-ausbau-b – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · ausbau-lauf-b.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/verkehr.md ohne Nachweis · docs/plan/strassenbau.md ohne Nachweis · docs/plan/verbindu |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-29-0918-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-29-0918-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | keine Änderung an Code, Spieldatei, Kartendaten oder CLAUDE.md |

## Fehler
- Anforderung 1 ist „offen" ohne Angabe, was fehlt
- Anforderung 2 ist „offen" ohne Angabe, was fehlt
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Auftrag 2026-11-29-0918-ausbau-b – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (09:18) · ausbau-lauf-b.md: 21:30 liegt nach der letzt
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/re3-studie.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/verkehr.md ohne Nachweis · docs/plan/strassenbau.md ohne Nachweis · docs/plan/verbindu
