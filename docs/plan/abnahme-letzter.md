# Abnahme-Bericht 2026-12-09-0818-u1 (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b): Paket U, Teil U1 – Hauptmenü (Neues Spiel, Weiterspielen, Laden, Einstellungen, Beenden) und Pause mit Einstellungen (Grafik, Ton, Tasten, Sicht); Speichern als abgerissene Seite mit Resten aller Speicherungen am Rand."

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: Node-Test des Kerns und Welttest des Menüs, Ausgangswert rot, Gegenproben | ✔ erfüllt | art/karte3/menue-ausgangswert.txt vorhanden und belegt; art/karte3/menue-welt-ausgangswert.txt vorhanden und belegt; art/karte3/menue-gegenproben.txt vorhanden und belegt; art/karte3/menue-welt-gegenproben.txt vorhanden und belegt |
| 2 | Kern menue.js: Hauptmenü, Pause, Einstellungen (Grafik, Ton, Tasten, Sicht), Laden, Beenden; Seitenbuch mit Resten; Node-Test grün | ✔ erfüllt | art/karte3/menue-lauf.txt vorhanden und belegt; src/k3/menue.js vorhanden und belegt |
| 3 | Schicht in der Hauptfassung (MH_M=1): Start im Hauptmenü, Welt steht in Menü und Pause, Einstellungen wirken, Speichern/Laden über spielstand.js; Sprungpunkte „Test: Menü – …“; Ladetest grün | ✔ erfüllt | art/karte3/menue-welt.txt vorhanden und belegt; art/karte3/menue-ladetest.txt vorhanden und belegt; dist/der-block-spiel-raster-stadt.html vorhanden und belegt |
| 4 | Zweiter Prüfer, Befunde behoben | ✔ erfüllt | docs/plan/bauzettel-menue-mh.md vorhanden und belegt; docs/plan/lehren-m.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „menue“ nach 2026-12-09 08:18 (letzter Start: haeuser-innen 2026-12-09 08:39) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 7 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0818-u1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0818-u1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „menue“ nach 2026-12-09 08:18 (letzter Start: haeuser-innen 2026-12-09 08:39) (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
