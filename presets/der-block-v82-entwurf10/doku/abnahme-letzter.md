# Abnahme-Bericht 2026-11-12-0340 (12.11.2026)

Auftrag im Wortlaut: „OK (zu: Karte 2 abschließen. 1. Übersicht von Karte 2 zur Abnahme zeigen, mit Höhe, Zonen, Reviere, Kesselhaus-Grundstück und Hafenrand. 2. Grundstücke für das Bausystem festlegen, 4–6 Stück, Plätze auf der Karte vorschlagen. 3. Karte nach OK sperren. 4. Danach Phase 1b und Phase 2.)"

**8 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Übersicht von Karte 2 als Bild: Grundriss mit Vierteln und besonderen Orten | ✔ erfüllt |   G6 Baulücke im Kanalviertel · Schrägenviertel (Zone 82 wohnen-einfach) · 27 × 21 m · eben 0.34 m · 9 m zur Straße · bei Feld 301,446; tools/karte2_abnahme.py vorhanden und belegt |
| 2 | Übersicht zeigt die Höhe | ✔ erfüllt | tools/karte2_abnahme.py vorhanden und belegt |
| 3 | Übersicht zeigt Zonen und Reviere der Crews | ✔ erfüllt | tools/karte2_abnahme.py vorhanden und belegt |
| 4 | Übersicht zeigt das Kesselhaus-Grundstück im Ausschnitt | ✔ erfüllt | tools/karte2_abnahme.py vorhanden und belegt |
| 5 | Übersicht zeigt den Hafenrand im Ausschnitt | ✔ erfüllt | tools/karte2_abnahme.py vorhanden und belegt |
| 6 | Grundstücke für das Bausystem: 4–6 Plätze auf der Karte vorschlagen (Vorschlag, noch nicht festgeschrieben) | ✔ erfüllt | art/karte2/grundstuecke-vorschlag.json vorhanden und belegt |
| 7 | Karte erst nach OK des Projektinhabers sperren (jetzt nicht sperren) | ✔ erfüllt | } |
| 8 | Offen sagen, was an der Karte noch nicht geprüft oder gebaut ist | ✔ erfüllt | docs/plan/entscheidungen.md vorhanden und belegt |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 38 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 76 % · 2+2 24 % · einbahn 0 % |
| Karte 1 unverändert | ✔ | Karte 1 gleich dem gesperrten Preset |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Polizei 4 %, Kiezgrößen 10 % · Platte: Kiezgrößen 10 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 16 %, Polizei 3 % · Kanalviert |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | - **Vor der Abnahme offen gesagt – noch nicht geprüft oder gebaut:** Sichtlinien (H6, damit auch „Schornstein von drei Hauptstraßen sichtbar"), Belegungstabelle als Prüfregel (Z3), Ausrundung und eben |
