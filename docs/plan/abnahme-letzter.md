# Abnahme-Bericht 2026-12-10-1357-systeme-raus (10.12.2026)

Auftrag im Wortlaut: „Projektinhaber (Projekt-Chat, 10.12., 13:55): „Ich würde vielleicht sogar alle Systeme aus der map rausnehmen und schauen, dass wir heute den Tag nutzen um von vorne alles nochmal sorgfältig durchzugehen und frisch aufzubauen.“ Dazu (13:57): „Aber bitte sorgfältig alles raus!“ Dazu (14:02): „Und mit raus, meine ich wirklich die gesamtem Systeme und mechaniken raus, nicht einfach nur "autos abschalten" oder so“; Innenräume raus (14:02): „Ja“; (14:19): „Das wichtigste jetzt ist der richtige neuanfang mit dem aktuellsten Stand der map, sodass man alles "clean" und frisch von grundauf gestalten kann“; Autos (14:22): „Ganz raus, Stadt leer.“"

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Liste: was ist Karte und Stadt (bleibt), was ist Spielsystem (kommt raus), was ist unklar – in einfachen Worten, vor jeder Änderung, Okay abwarten. Fahrzeuge und Fahren entscheidet der Projektinhaber. | ✔ erfüllt | docs/plan/grundfassung.md vorhanden und belegt |
| 2 | Nach dem Okay: alle Systeme vollständig entfernen, ohne tote Reste, Schalter oder halbe Aufrufe; auf neuem Zweig, alter Stand bleibt erhalten. | ✔ erfüllt | Gesamt: 0 Treffer in dist/der-block-grundfassung.html;  |
| 3 | Prüfen: Datei lädt ohne Fehler, Stadt vollständig, kein System mehr aktiv oder im Code; Belege mit Bildern aus dem echten Start und Liste des Entfernten. | ✔ erfüllt | art/karte3/grund/ladetest.txt vorhanden und belegt; art/karte3/grund/reste.txt vorhanden und belegt; braucht den Blick des Projektinhabers: Grundfassung am Mac öffnen: Stadt vollständig, keine Autos, keine Leute, flüssig |
| 4 | Neue Grundfassung als neue Datei in 0-spielversionen/ ablegen, nichts überschreiben. | ✔ erfüllt |  |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „grundfassung“ um 2026-12-10 14:38, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 3 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-10-1357-systeme-raus ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-10-1357-systeme-raus ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Aber bitte sorgfältig alles raus!“ (2026-12-10 13:57) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html · Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html (Rückgabewert 1)
