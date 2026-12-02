# Abnahme-Bericht 2026-12-02-1335-gesamt (02.12.2026)

Auftrag im Wortlaut: „Projektinhaber, 02.12.2026, 13:00 (mit der Übergabe des Kollegen „the-block-uebergabe-kollege.md“): „hier das update. check das mal aus und hol dich auf den neusten stand. das steht jetzt alles drin. kannst du aus dem was da drin ist und der neuen fahrdynamik mal eine spielbare version rausholen?“ – Auswahl 13:0x: „sorge dafür, dass shapely funktioniert, es muss kompatibel sein.“, Probe „B Verkehr“ (geschickt); Auswahl 13:3x: „Bauzettel schreiben (Vorschlag)“."

**5 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Bauzettel fürs Zusammenführen der fünf Ausbau-Spuren (Auswahl 13:3x „Bauzettel schreiben“) | ✔ erfüllt | docs/plan/bauzettel-zusammenfuehren-gesamt.md vorhanden und belegt |
| 2 | shapely kompatibel („sorge dafür, dass shapely funktioniert, es muss kompatibel sein“): shapely 2.2.0/GEOS 3.14.1 aus dem Quellcode, drei Neubauten byte-gleich | ✔ erfüllt | docs/plan/bauzettel-zusammenfuehren-gesamt.md vorhanden und belegt |
| 3 | Spur-Probe B Verkehr mit neuer Fahrdynamik zum Anspielen geschickt (Auswahl „B Verkehr“) | ✔ erfüllt | 4 |
| 4 | Fünf Spuren zu claude/ausbau-gesamt zusammenführen, Daten von D neu, alle Tests | ✔ erfüllt | drin-innen; docs/plan/uebergabe-ausbau.md vorhanden und belegt |
| 5 | Gemeinsame spielbare Probe dist/der-block-karte3-probe-ausbau.html mit Fahrdynamik Fassung 8 | ✔ erfüllt | dist/der-block-karte3-probe-ausbau.html vorhanden und belegt; 3af4500c4261e9753c756bf5ac7b8eb63ca74f24  dist/der-block-karte3.html |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 2 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „spielstand“ um 2026-12-02 13:42, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 4 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-02-1335-gesamt ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-02-1335-gesamt ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Okay, so bauen (Vorschlag)“ (02.12.2026, 13:41) für 2 gesperrte Dateien |
