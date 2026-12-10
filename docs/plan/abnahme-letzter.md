# Abnahme-Bericht 2026-12-10-0319-m1b (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b), nächstes Paket laut mechaniken-plan.md (Wünsche 10.12., 01:52): M1b – Aktionsmenü aufräumen. Wunsch: „Das Aktionsmenü ist noch super unübersichtlich und man checkt garnicht was man machen kann. Es sollten nur die Dinge angezeigt werden die möglich bzw. machbar sind usw.“"

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst (Node, echte Welt): an mehreren Stellen (Laden, Person, Automat, Tür/Wohnung, leere Straße, im Auto) erscheinen nur Handlungen, die der Kern beim Ausführen annimmt; Ausgangswert vor dem Bau rot | ✔ erfüllt | art/karte3/m1b/machbar-ausgangswert.txt vorhanden und belegt; art/karte3/m1b/machbar-lauf.txt vorhanden und belegt; art/karte3/m1b/machbar-welt-ausgangswert.txt vorhanden und belegt |
| 2 | Gegenproben: eine nicht erfüllte Bedingung im Angebot (Kern absichtlich verfälscht) macht die Prüfung rot | ✔ erfüllt | art/karte3/m1b/machbar-gegenprobe-streng.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-waffe.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-aus.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-musik.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-kuendigen.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-bus.txt vorhanden und belegt; art/karte3/m1b/machbar-gegenprobe-geld.txt vorhanden und belegt; art/karte3/m1b/machbar-welt-gegenprobe.txt vorhanden und belegt; art/karte3/m1b/aktionen-welt-gegenproben-m1b.txt vorhanden und belegt |
| 3 | Hauptfassung neu, Ladetest ok, Welttest Menü L nur Machbares, Sprungpunkt in Neu zum Testen | ✔ erfüllt | art/karte3/m1b/ladetest.txt vorhanden und belegt; art/karte3/m1b/machbar-welt.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt |
| 4 | Alte Leser der Angebotsliste umgestellt (LM26/LM50): test/k3-aktionen-welt.cjs misst nur Machbares; was dort rot bleibt, ist auf der F2-Fassung schon rot (Basislauf) | ◐ teilweise | AW2/AW7 Geldautomat-Sprungpunkte 4,9 m neben dem Automaten (seit H1d) und AW4 Meldung leer – beide schon auf F2 rot, nicht von M1b; Behebung braucht Okay (Kurzstand M, Befunde 1 und 2). Gegenproben ort/variante dieses Tests nicht aussagekräftig, solange AW2/AW7 vorher rot sind – nicht gelaufen. |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 5 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Auftrag 2026-12-10-0350-schleife – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis · docs/pla |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-0350-schleife ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-0350-schleife ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 11 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Auftrag 2026-12-10-0350-schleife – Pflichtfragen nicht (ausreichend) beantwortet: f1, f2, f3, f4, f5, f6 (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/ausbau-1127.md ohne Nachweis · docs/plan/erfahrungen.md ohne Nachweis · docs/plan/verbindungen.md ohne Nachweis · docs/plan/pruefer-vorlage.md ohne Nachweis · docs/pla
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
