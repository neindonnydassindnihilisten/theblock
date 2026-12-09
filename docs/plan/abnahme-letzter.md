# Abnahme-Bericht 2026-12-09-0249-f1 (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): F1 Auto-Bild der fahrbaren Wagen. Fehler 09.12., 01:18: „gezeichnete Autotexturen verschwinden, wenn man sich in ein Auto setzt“."

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 3**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst (test/k3-autos-bild-karren.cjs) mit Ausgangswert auf der Hauptfassung und Gegenprobe ?autobild=0 | ✔ erfüllt | art/karte3/f1-autobild/vorher.txt vorhanden und belegt; art/karte3/f1-autobild/gegenprobe.txt vorhanden und belegt |
| 2 | Fahrbare Wagen als Bild, auch der eigene beim Fahren; Neigung auch für Bild-Wagen | ✔ erfüllt | art/karte3/f1-autobild/nachher.txt vorhanden und belegt; tools/karte3/welt3.py vorhanden und belegt; braucht den Blick des Projektinhabers: Sprungpunkt „Test: Auto-Bild – einsteigen“: einsteigen, fahren, bremsen – Wagen bleibt gezeichnet |
| 3 | Hauptfassung neu gebaut, Ladetest grün, Sprungpunkt Test in Neu zum Testen, zweiter Prüfer | ✔ erfüllt | art/karte3/f1-autobild/ladetest.txt vorhanden und belegt; art/karte3/f1-autobild/autos-bild-ab.txt vorhanden und belegt; docs/plan/kurzstand-h.md vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „autobild“ um 2026-12-09 03:15, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✗ | FEHLER: kurzstand-m.md: 03:50 liegt nach der letzten Änderung der Datei (03:44) · wahlen-m.md: 03:05 liegt nach der letzten Änderung der Datei (03:01) · wahlen-m.md: 03:05 liegt nach der letzten Änder |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-0249-f1 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-0249-f1 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25)" nicht bestanden – FEHLER: kurzstand-m.md: 03:50 liegt nach der letzten Änderung der Datei (03:44) · wahlen-m.md: 03:05 liegt nach der letzten Änderung der Datei (03:01) · wahlen-m.md: 03:05 liegt nach der letzten Änder
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
