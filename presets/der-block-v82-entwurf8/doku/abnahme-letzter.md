# Abnahme-Bericht 2026-11-12-0253 (12.11.2026)

Auftrag im Wortlaut: „Das Verhältnis und die Verteilung von Autoklassen sollten wir ja auch aus GTA rausfinden können. Originaldaten aus San Andreas aber auf jeden Fall rauslesen. (2:53:) Drei Ordner sind jetzt da."

**7 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Originaldaten San Andreas direkt auslesen (popcycle.dat, cargrp.dat, vehicles.ide), nur lesen | ✔ erfüllt | daten/belegung-sa.json vorhanden und belegt; tools/belegung.py vorhanden und belegt |
| 2 | Vice City ebenfalls auslesen (Klassen und Häufigkeiten) | ✔ erfüllt | tools/fahrzeuge.py vorhanden und belegt |
| 3 | Belegung je Zone mit den echten Werten aus San Andreas statt Schätzung (Autos, Leute, Werktag/Wochenende, 12 Zeitfenster) | ✔ erfüllt |   Industrie      Autos werktags [12, 12, 12, 15, 15, 12, 14, 12, 12, 15, 12, 12] · Klassen 12 Uhr {'arbeiter': 0.487, 'normal': 0.17, 'taxi': 0.113, 'gehoben': 0.096, 'arm': 0.057, 'zweirad': 0.037, ' |
| 4 | Verhältnis und Verteilung der Autoklassen aus GTA ableiten (wie in San Andreas: Leute-Gruppen der Zone → Wagengruppen) | ✔ erfüllt | src/v2/verkehr2.js vorhanden und belegt |
| 5 | Fahrzeugkatalog an die Klassen aus San Andreas anpassen, mehr verschiedene Autos | ✔ erfüllt | Fahrzeugkatalog: 70 Fahrzeuge (bisher im Spiel: 17) · arm 6 normal 9 zweirad 4 gehoben 6 chef 6 arbeiter 7 gross 10 taxi 2 besonders 8 einsatz 6 crew 6 |
| 6 | Verkehr mit den neuen Daten neu messen (Messlatte hält) | ✔ erfüllt | Klassen im Verkehr: arm 29 % · normal 23 % · gehoben 16 % · chef 11 % · taxi 7 % · arbeiter 5 % · zweirad 4 % · besonders 4 % · gross 2 % · verschiedene Modelle: 54 |
| 7 | Quellen-Register und Verkehrs-Doc nachgezogen, Schätzungen klar von Daten getrennt | ✔ erfüllt | docs/plan/verkehr.md vorhanden und belegt; Quellen-Check bestanden. |
| 8 | Gestaltete Staus, Bild zum Zuschauen, Bandengebiet, Einbahn (aus früheren Aufträgen, hier nicht verlangt) | ○ offen | nicht Teil dieses Auftrags; stehen in verkehr.md unter „Als Nächstes" |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 38 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 76 % · 2+2 24 % · einbahn 0 % |
| Karte 1 unverändert | ✔ | Karte 1 gleich dem gesperrten Preset |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Klassen im Verkehr: normal 27 % · gehoben 22 % · arm 18 % · taxi 9 % · chef 7 % · arbeiter 5 % · zweirad 4 % · besonders 4 % · gross 4 % · verschiedene Modelle: 54 |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | - Messlatte hält (Werktag und Wochenende). Abnahme-Check zum Auftrag ohne Fehler. |
