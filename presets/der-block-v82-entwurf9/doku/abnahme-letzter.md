# Abnahme-Bericht 2026-11-12-0314 (12.11.2026)

Auftrag im Wortlaut: „1. Platte = Arm. Meile = Vergnügen, aber auch Gang bzw Crewautos. Hafen = Industrie aber auch Gang bzw Crewautos. Crewautos und Autos generell sind wichtig für die immersive Darstellung der Präsenz verschiedener Fraktionen. 2. Wie meinst du Typen? Einfach realistische Verhältnisse, recherchiere ruhig im Internet und in Gta. Wir befinden uns ja in den 90ern ungefähr. 3. Gerne (Bild zum Zuschauen)."

**10 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Platte als Gegendart „Wohnen arm“ (bestätigen, nicht ändern) | ✔ erfüllt | tools/belegung.py vorhanden und belegt |
| 2 | Meile: Vergnügen, dazu Crew-Autos der Kiezgrößen | ✔ erfüllt | tools/belegung.py vorhanden und belegt; Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Polizei 4 %, Kiezgrößen 12 % · Platte: Kiezgrößen 13 %, Polizei 4 % · Ostkreuz: Polizei 2 % · Kai: Hafenleute 19 %, Polizei 2 % · Kanalviert |
| 3 | Hafen: Industrie, dazu Crew-Autos der Hafenleute | ✔ erfüllt | tools/belegung.py vorhanden und belegt; Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Polizei 4 %, Kiezgrößen 12 % · Platte: Kiezgrößen 13 %, Polizei 4 % · Ostkreuz: Polizei 2 % · Kai: Hafenleute 19 %, Polizei 2 % · Kanalviert |
| 4 | Crew-Autos so, dass die Präsenz der Fraktionen sichtbar wird (Anteil, eigene Modelle, nach Revier und Uhrzeit), Mechanik wie in GTA | ✔ erfüllt | src/v2/verkehr2.js vorhanden und belegt; daten/fahrzeuge.json vorhanden und belegt; docs/plan/verkehr.md vorhanden und belegt |
| 5 | Frage „Wie meinst du Typen?“ kurz beantworten | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |
| 6 | Realistische Verhältnisse der Fahrzeuge für Deutschland in den 90ern recherchieren (Internet, Quellen nennen) | ✔ erfüllt | docs/plan/verkehr.md vorhanden und belegt; Quellen-Check bestanden. |
| 7 | … und in GTA (Originaldaten) abgleichen | ✔ erfüllt | docs/plan/verkehr.md vorhanden und belegt |
| 8 | Fahrzeugkatalog und Häufigkeiten danach anpassen | ✔ erfüllt | tools/fahrzeuge.py vorhanden und belegt; 74 |
| 9 | Bild zum Zuschauen: der neue Verkehr läuft sichtbar auf Karte 2 | ✔ erfüllt | keine Fehler; dist/verkehr-zuschauen.html vorhanden und belegt |
| 10 | Messlatte des Verkehrs hält weiter | ✔ erfüllt | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Polizei 4 %, Kiezgrößen 10 % · Platte: Kiezgrößen 10 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 16 %, Polizei 3 % · Kanalviert |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 38 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 76 % · 2+2 24 % · einbahn 0 % |
| Karte 1 unverändert | ✔ | Karte 1 gleich dem gesperrten Preset |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Polizei 4 %, Kiezgrößen 10 % · Platte: Kiezgrößen 10 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 16 %, Polizei 3 % · Kanalviert |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | - **Bild zum Zuschauen:** `dist/verkehr-zuschauen.html`, offline, nicht online gestellt (Regel „Nichts geht online"). |
