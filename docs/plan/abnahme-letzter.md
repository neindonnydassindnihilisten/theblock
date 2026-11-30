# Abnahme-Bericht 2026-11-30-1110-ausbau-a (30.11.2026)

Auftrag im Wortlaut: „Antworten des Projektinhabers zum Kippen (30.11.2026, 07:0x, Auswahl im Chat zu kurzstand-a.md Abschnitt 8): (1) Kurier vom Kiosk (E6, ~500 DM je echte Stunde, bester sauberer Weg, 5 × Anstellung): „Weniger Lohn“ – „Etwa auf das Doppelte einer Anstellung (rund 200 DM je Stunde)“ → als nächstes Stück mit Prüfung zuerst: Lohn des Kuriers so senken, dass er gemessen bei etwa 200 DM je echte Stunde liegt (Runden 3 je Spieltag bleiben), Gegenproben, Geld-Leiter nachmessen, Wahl „vom Projektinhaber entschieden, 30.11.“. (2) Waschen über Immobilien (E2): „So lassen (Vorschlag)“ – als „vom Projektinhaber bestätigt, 30.11.“ in die Wahlen. Trag beides als Auftrag in auftraege.json ein. Laufende Gegenproben fertig laufen lassen, dann (1)."

**4 erfüllt · 0 teilweise · 3 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Beides als Auftrag in auftraege.json eingetragen | ✔ erfüllt | docs/plan/auftraege.json vorhanden und belegt |
| 2 | (2) E2 Waschen über Immobilien als „vom Projektinhaber bestätigt, 30.11.“ in die Wahlen | ✔ erfüllt | docs/plan/wahlen-a.md vorhanden und belegt; docs/plan/kurzstand-a.md vorhanden und belegt |
| 3 | Laufende Gegenproben fertig laufen lassen (Lauf 19: Geld-Leiter mit dem Kurier, Gegenproben 12/12) | ✔ erfüllt | docs/plan/kurzstand-a.md vorhanden und belegt |
| 4 | (1) Prüfung zuerst: Messung Kurier etwa 200 DM je echte Stunde (Ausgangswert ~480) | ○ offen | nicht gebaut – Antwort kam nach Bauende (Lauf 19 endete 11:05, ab 11:00 kein neues Stück); als erster Punkt in kurzstand-a.md Abschnitt 9 Punkt 0 |
| 5 | (1) Lohn des Kuriers senken, Runden 3 je Spieltag bleiben | ○ offen | nicht gebaut (wie Nr. 4) |
| 6 | (1) Gegenproben Kurier und Kurier-Gesamt, Geld-Leiter nachmessen | ○ offen | nicht gebaut (wie Nr. 4) |
| 7 | (1) Wahl „vom Projektinhaber entschieden, 30.11.“ in die Wahlen | ✔ erfüllt | docs/plan/wahlen-a.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – letzter Auftrag 2026-11-30-1110-ausbau-a ohne System (Frage oder Doku) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (11:08) (Rückgabewert 1) |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-30-1110-ausbau-a braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-30-1110-ausbau-a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-30-1110-ausbau-a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | keine Änderung an Code, Spieldatei, Kartendaten oder CLAUDE.md |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 11:30 liegt nach der letzten Änderung der Datei (11:08) (Rückgabewert 1)
