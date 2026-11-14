# Abnahme-Bericht 2026-11-14-0018 (14.11.2026)

Auftrag im Wortlaut: „Ok, hau rein · Beschriftungen für die Namen bzw Schilder: Angelehnt an die echten Marken"

**9 erfüllt · 1 teilweise · 0 offen · 1 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel A „Ufer und Kanten“ schreiben | ✔ erfüllt | docs/plan/bauzettel-ufer-kanten.md vorhanden und belegt |
| 2 | Bruchkanten statt Mauerstücken, Kaikante, Höfe eben | ✔ erfüllt | tools/welt_kanten.py vorhanden und belegt; Bild: /tmp/sturz-a.png |
| 3 | Stufengrenze und Kollision mit Höhe im Motor | ✔ erfüllt | tools/welt_motor.html vorhanden und belegt |
| 4 | Brückenenden neu, keine unsichtbare Wand, kein Graben | ✔ erfüllt | K8  Unsichtbare Wand: Körper mit Kollision ganz unter einer Brückenplatte (2198 geprüft) 0 Körper |
| 5 | Passanten auf der Brückenplatte | ✔ erfüllt | tools/welt_motor.html vorhanden und belegt |
| 6 | Häuser am Hang | ✗ nicht möglich | Abgraben machte Gräben zwischen Wand und Feldgrenze; zurückgenommen, gehört in den Generator (Bauzettel B) |
| 7 | Buckel Ring Ost und Kanten an Kreuzungen | ◐ teilweise | Buckel Ring Ost behoben (Höhe in cm); Kanten an Kreuzungen (G) nicht untersucht |
| 8 | Höfe: größte Stufen ansehen und Ursache beheben | ✔ erfüllt | tools/welt_gelaende.py vorhanden und belegt |
| 9 | Prüfungen: Nahtrunde, Kanten in Sturzkarte und Wegen | ✔ erfüllt | test/nahtrunde.cjs vorhanden und belegt; tools/welt_lesen.py vorhanden und belegt |
| 10 | Ladenschilder angelehnt an die echten Marken | ✔ erfüllt | tools/welt_bau.py vorhanden und belegt |
| 11 | Sammellauf, Autoläufe, Selbsttest ohne neue Fehler | ✔ erfüllt | /tmp/claude-0/-home-claude/5e8eacdf-abe2-59b2-8d9b-1f73238fcf34/scratchpad/nachher/uebersicht.txt vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 1 |
