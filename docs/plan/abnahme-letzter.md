# Abnahme-Bericht 2026-12-10-1140-ue3 (10.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang M (strang-lauf.md 6b, 10d(5)): Ü3 – eine Preis- und Wirkungstabelle (mechaniken-plan.md Zeile Ü3; Überholung 10.12. Punkt 3; Projektinhaber 10.12., 03:26: „es sollte doch drauf ankommen was für eine Jacke das ist und um welches Essen es sich handelt“)."

**3 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 4**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst (test/k3-waren.cjs): jede Ware gleicher Preis und gleiche Wirkung an Theke und als Aktion, Wirkung aus der Tabelle; Ausgangswert rot | ✔ erfüllt | art/karte3/ue3/waren-ausgangswert.txt vorhanden und belegt |
| 2 | Kern waren.js, Theke/Aktionen/Machbar/Leben/Polizei II über die Tabelle; Prüfung grün, Gegenproben rot, alte Tests nicht schlechter | ✔ erfüllt | art/karte3/ue3/waren-lauf.txt vorhanden und belegt; art/karte3/ue3/waren-gegenproben.txt vorhanden und belegt; art/karte3/ue3/laden-wirkung-nach-ue3.txt vorhanden und belegt; art/karte3/ue3/laden-theke-gegenproben-nach-ue3.txt vorhanden und belegt; art/karte3/ue3/waren-spielstand.txt vorhanden und belegt; art/karte3/ue3/alt-k3-aktionen-nach-ue3.txt vorhanden und belegt |
| 3 | Probe dist/probe-m.html, Ladetest grün, Welttest Theke = Aktion | ✔ erfüllt | art/karte3/ue3/ladetest.txt vorhanden und belegt; art/karte3/ue3/waren-welt.txt vorhanden und belegt; art/karte3/ue3/laden-wirkung-welt-nach-ue3.txt vorhanden und belegt |
| 4 | In der Hauptfassung spielbar (10d(3): erst mit der nächsten Mittagsfassung) | ◐ teilweise | Hauptfassung baut die Mittagsfassung 11.12.; Ü3 ist im Zweig ohne eigenen Schalter |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: kein Start für System „haeuser-innen“ nach 2026-12-10 11:50 (letzter Start: wirtschaft 2026-12-10 10:21) (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✗ | FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/bauzettel-innen-ab.md ohne Nachweis · docs/plan/architektur.md ohne Nachweis · do |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-1150-lager-offen ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-1150-lager-offen ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 16 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: kein Start für System „haeuser-innen“ nach 2026-12-10 11:50 (letzter Start: wirtschaft 2026-12-10 10:21) (Rückgabewert 1)
- Daueranforderung „Lesenachweis: Zitat und Regel je Doc der Leseliste" nicht bestanden – FEHLER: Lesenachweis – docs/plan/mechaniken-plan.md ohne Nachweis · docs/plan/strang-lauf.md ohne Nachweis · docs/plan/bauzettel-innen-ab.md ohne Nachweis · docs/plan/architektur.md ohne Nachweis · do
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
