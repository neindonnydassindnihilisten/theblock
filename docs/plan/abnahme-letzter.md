# Abnahme-Bericht 2026-12-03-1618-spiel-ui (03.12.2026)

Auftrag im Wortlaut: „Kollege, 03.12.2026, 16:18: „ich finde keinen kiosk. wir brauchen eine interaktive karte mit beschriftungen. als spieler ist im moment nicht ganz klar, wo cih hinmuss und wie ich meinen zielort finde. geh mit mir durch, wie man das ohne viel aufwand klarer gestalten könnte. also im prinzip: lass an dem UI arbeiten, sodass man das spiel auch spielen kann. gehj das mit mir durch.“ — Auswahl 16:2x: Karte „Symbole je Ortsart (Vorschlag), Viertelnamen, Straßennamen, Zoomen und Verschieben“ und dazu: „für das ui haben wir schon ziemlich viel schon gezeichnete art, hast du darauf zugriff? orientiere dich an dem schon erstellten artwork. benutzte was da ist, solange es sinnvoll ist.“; Klick „Ziel setzen (Vorschlag)“; Führung „Pfeil + Meter oben (Vorschlag), Minikarte unten links“ und dazu: „Bei der navigation wärs gut, wenn es eine linie auf der minimap bzw. auf der großen map zu sehen ist, damit man weiß wo man hinmuss. also eine geführte linie bis zur gesetzten markierung, die immer entlang der straßen verläuft. mach die linie auf der minimap auffällig.“; Schilder „Name über der Tür, nur nah (Vorschlag)“. — Zum Bauzettel: „achte beim platzieren des Names über den türen, dass man sieht auch sieht, wenn der name in der hausfassade verschindet sieht man ihn ja nicht.“; danach: „Okay, so bauen (Vorschlag)“."

**7 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Mit dem Kollegen durchgehen, wie Karte, Beschriftungen und Zielführung klarer werden; Bauzettel mit Okay | ✔ erfüllt | docs/plan/bauzettel-spiel-ui.md vorhanden und belegt |
| 2 | Interaktive Karte M mit Symbolen je Ortsart, Viertel- und Straßennamen, Zoom; Klick setzt das Ziel | ✔ erfüllt | art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |
| 3 | Geführte Linie bis zum Ziel entlang der Straßen (Gehwegnetz), auf großer Karte und Minikarte | ✔ erfüllt | art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |
| 4 | Minikarte unten links, Linie auffällig, Ziel vor der Figur oben | ✔ erfüllt | art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |
| 5 | Namen über Türen, nur nah, nie in der Fassade verschwunden, verdeckte ausgeblendet | ✔ erfüllt | art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |
| 6 | HUD und Menü L im Look des Entwurfs „Buntstift wie die Welt“, an vorhandener Art orientiert | ✔ erfüllt | art/karte3/spiel-ui-bilder.jpg vorhanden und belegt; art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |
| 7 | Nichts Altes kaputt: Spieltest, Ladetest, Hauptspieldatei byte-gleich | ✔ erfüllt | art/karte3/spiel-ui-pruefung.txt vorhanden und belegt |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „spielstand“ um 2026-12-03 16:39, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-03-1618-spiel-ui ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Übergabe neu gefasst |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Okay, so bauen (Vorschlag)“ (03.12.2026, 16:39 (Auswahlfenster zum Bauzettel docs/plan/bauzettel-spiel-ui.md)) für 7 gesperrte Dateien |
