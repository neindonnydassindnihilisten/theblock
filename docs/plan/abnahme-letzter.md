# Abnahme-Bericht 2026-12-02-1743-aufraeumen (02.12.2026)

Auftrag im Wortlaut: „Projektinhaber, Auswahl nach dem Schlussbericht (02.12.2026, nach 16:14): Totalschaden – „Knopf „Wagen heil“ (Vorschlag)“; Aufräumen – „Wächter umstellen (Vorschlag)“, „Eine Zeile Innenräume“, „Testzahlen an Daten von D“."

**4 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Knopf „Wagen heil (Probe)“ im Entwickler-Fenster der Probe (Regel im Spiel bleibt) | ✔ erfüllt | art/karte3/aufraeumen-pruefung.txt vorhanden und belegt; dist/der-block-karte3-probe-ausbau.html vorhanden und belegt |
| 2 | Wächter „Kerne unverändert“ auf den Gesamtstand (gleich streng) | ✔ erfüllt | art/karte3/aufraeumen-pruefung.txt vorhanden und belegt; test/k3-stand-gesamt.json vorhanden und belegt |
| 3 | Eine Zeile Innenräume: schritt.innen = _schritt | ✔ erfüllt | art/karte3/aufraeumen-pruefung.txt vorhanden und belegt; tools/karte3/innen_motor.js vorhanden und belegt |
| 4 | Testzahlen an die Daten von D (K9 Pfand-Läden, L8 Apotheken aus den Daten) | ✔ erfüllt | art/karte3/aufraeumen-pruefung.txt vorhanden und belegt |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 4 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „spielstand“ um 2026-12-02 20:14, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-02-1743-aufraeumen ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-02-1743-aufraeumen ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✗ | Okay-Sperre: der Okay-Wortlaut „Knopf „Wagen heil“ (Vorschlag); Wächter umstellen (Vorschlag“ steht in keinem eingetragenen Auftrag (nur Worte des Projektinhabers zählen) |

## Fehler
- Okay-Sperre: der Okay-Wortlaut „Knopf „Wagen heil“ (Vorschlag); Wächter umstellen (Vorschlag“ steht in keinem eingetragenen Auftrag (nur Worte des Projektinhabers zählen)
