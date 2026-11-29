# Abnahme-Bericht 2026-11-28-2325-ausbau-b (29.11.2026)

Auftrag im Wortlaut: „Automatischer Ausbau-Lauf, Spur B „Verkehr und Autos“, Lauf 6 (Anweisung docs/plan/ausbau-lauf-b.md, Plan docs/plan/ausbau-1127.md mit Nachtrag 5 vom 28.11., 13:3x). Lauf 5 endete vorzeitig nach der Behebung des zweiten Prüfers B3 (Sperre „läuft“, Herzschlag 19:05). Dieser Lauf schließt B3 ab (G7 Taxi in k3-gesamt untersuchen) und baut B4 Passanten reagieren auf Autos und Unfälle (Antwort des Projektinhabers 27.11., 16:30), danach B5 Polizei als Autos im Verkehr."

**6 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | B3 abschließen: G7 Taxi in k3-gesamt untersuchen, ohne Prüfer zu lockern | ✔ erfüllt | art/karte3/ausbau-b/g7-taxi-saaten.txt vorhanden und belegt; docs/plan/wahlen-b.md vorhanden und belegt |
| 2 | B4 Bauzettel mit Verbindungsplan, Quellen und Annahmen | ✔ erfüllt | docs/plan/bauzettel-verkehrsleute-ab.md vorhanden und belegt |
| 3 | B4 Prüfung zuerst (Ausgangswert), Kern, Gegenproben | ✔ erfüllt | art/karte3/ausbau-b/b4-ausgangswert.txt vorhanden und belegt; art/karte3/ausbau-b/b4-test.txt vorhanden und belegt |
| 4 | B4 sichtbar in der Probe der Spur mit Sprungpunkten und Ladetest | ✔ erfüllt | art/karte3/ausbau-b/b4-welt.txt vorhanden und belegt |
| 5 | B4 zweiter Prüfer, Befunde behoben | ✔ erfüllt | art/karte3/ausbau-b/b4-zweiter-pruefer.md vorhanden und belegt |
| 6 | Kurzstand neu gefasst | ✔ erfüllt | docs/plan/kurzstand-b.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „npc“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (23:17) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (00:44) · ausbau-lauf-b.md: 21:30 liegt nach der letzt |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/typen.md ohne Nachweis · docs/plan/bevoelkerung.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/vorbilder.md ohne Nachweis (Rückgabewert 1) |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-28-2325-ausbau-b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-28-2325-ausbau-b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limi“ (27.11.2026, 16:07) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Entscheidungsliste nachgezogen (heute)" nicht bestanden – 0 (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „npc“ nicht bestanden (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: ausbau-1127.md: 21:30 liegt nach der letzten Änderung der Datei (23:17) · kurzstand-b.md: 21:30 liegt nach der letzten Änderung der Datei (00:44) · ausbau-lauf-b.md: 21:30 liegt nach der letzt
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/typen.md ohne Nachweis · docs/plan/bevoelkerung.md ohne Nachweis · docs/plan/gta2-studie.md ohne Nachweis · docs/plan/vorbilder.md ohne Nachweis (Rückgabewert 1)
