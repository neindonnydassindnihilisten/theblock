# Abnahme-Bericht 2026-12-09-0354-p (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): P Prototyp Kampf und Schießen. Wunsch 09.12., 01:00: „bau den Prototyp nachdem dafür wichtige Mechaniken schon gebaut wurden, sodass man morgen testen kann“."

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst (test/k3-kampfprobe.cjs, test/k3-kampfprobe-welt.cjs) mit Ausgangswert und Gegenproben | ✔ erfüllt | art/karte3/p-kampf/kern-vorher.txt vorhanden und belegt; art/karte3/p-kampf/kern-gegenprobe.txt vorhanden und belegt; art/karte3/p-kampf/welt-vorher.txt vorhanden und belegt; art/karte3/p-kampf/welt-gegenprobe.txt vorhanden und belegt |
| 2 | Kern kampfprobe.js: Kette, schwer, Konter, Ausweichen, Griff, Umgebung, Schießen mit Streuung, Deckung, Zonen Kopf/Körper, Hitstop; Schaden über leben.js, Taten an kampfreaktion | ✔ erfüllt | art/karte3/p-kampf/kern-nachher.txt vorhanden und belegt; src/k3/kampfprobe.js vorhanden und belegt |
| 3 | Schicht im Spiel: Testgelände, Sprungpunkt „Test: Kampf“, Schulterkamera, Fadenkreuz, Mündungsfeuer, Einschüsse, Wackeln, Ton, Papierpuppen-Phasen als Bildatlas; alte Sichten unverändert | ✔ erfüllt | art/karte3/p-kampf/welt-nachher.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt; braucht den Blick des Projektinhabers: Sprungpunkt „Test: Kampf“: schlagen, kontern, ausweichen, greifen, zielen und schießen, Deckung |
| 4 | Hauptfassung neu, Ladetest grün, zweiter Prüfer, Liste „was sich hölzern anfühlen kann“ | ✔ erfüllt | art/karte3/p-kampf/ladetest.txt vorhanden und belegt; docs/plan/kurzstand-h.md vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „kampfprobe“ um 2026-12-09 03:55, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0354-p ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0354-p ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
