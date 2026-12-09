# Abnahme-Bericht 2026-12-09-1318-u3a (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b): Paket U3, Teil a – Stadtplan und Minikarte (mechaniken-plan.md, Paket U: „Stadtplan und Minikarte (ohne feste Beschriftung, Läden als Emailleschilder, Filter, Ping – Vorschlag aus `erfahrungen.md`)“, „Stadtplan **mit festen Straßen- und Viertelnamen** (Platzhalter), Ping **nur auf Karte und Radar** (09.12.)“). U3 geteilt (strang-lauf.md 6b „zu groß → teilen“): U3a Karte, U3b Inventar/Beutel und Telefon, U3c Statistikseite."

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: Node-Prüfung des Karten-Kerns (Ausgangswert ohne Kern) mit Gegenproben; Welttest Karte mit Ausgangswert auf der Hauptfassung vor U3a | ✔ erfüllt | art/karte3/karte-ausgangswert.txt vorhanden und belegt; art/karte3/karte-gegenproben.txt vorhanden und belegt; art/karte3/karte-welt-ausgangswert.txt vorhanden und belegt; art/karte3/karte-welt-gegenproben.txt vorhanden und belegt |
| 2 | Kern src/k3/karte.js und Haken in der Hauptfassung (MH_M=1): Emailleschilder, Hinweis mit Erklärung, Position blinkt, feste Beschriftung, Filter, Ping nur Karte und Minikarte; Node- und Welttest grün, Ladetest grün, Sprungpunkt „Test: Karte – …“ | ✔ erfüllt | art/karte3/karte-lauf.txt vorhanden und belegt; art/karte3/karte-welt.txt vorhanden und belegt; art/karte3/karte-ladetest.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt |
| 3 | Zweiter Prüfer, Befunde behoben | ✔ erfüllt | docs/plan/bauzettel-karte-mh.md vorhanden und belegt; docs/plan/lehren-m.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „menue“ um 2026-12-09 13:58, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1318-u3a ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1318-u3a ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1318-u3a (13:18) nicht erwähnt (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 8 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Auftrag 2026-12-09-1318-u3a (13:18) nicht erwähnt (Rückgabewert 1)
