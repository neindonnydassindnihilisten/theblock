# Abnahme-Bericht 2026-11-27-0918-gamedesign (27.11.2026)

Auftrag im Wortlaut: „Automatischer Gamedesign-Lauf 17 (Plan gamedesign-1125.md): Paket 10d Restlücke „Spurwechsel beim Einsetzen“ – Prüfung mit Szene und Gegenprobe, nur berichtigen, was die Prüfung zeigt, keine neue Spielregel; danach Bericht (uebergabe-gamedesign.md Abschnitt 4.3/8) nachführen."

**6 erfüllt · 0 teilweise · 1 offen · 0 nicht möglich · Fehler im Check: 1**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung G12/P10 Spurwechsel beim Einsetzen vor der Berichtigung, Ausgangswert rot | ✔ erfüllt | art/karte3/spurwechsel-ausgangswert.txt vorhanden und belegt |
| 2 | Berichtigung in oepnv.js: Platz und Sicht der Zielspur; Gesamtprüfung 11/12 mit G12 grün (G4 = Befund Verkehr) | ✔ erfüllt | src/k3/oepnv.js vorhanden und belegt; ERGEBNIS: 11 von 12 Prüfungen |
| 3 | Übrige Bus-Prüfungen grün (ÖPNV I mit Gegenproben 43/43, Mitfahren, Straßenbahn, Taxi) | ✔ erfüllt | ERGEBNIS: 10 von 10 Prüfungen; ERGEBNIS: 10 von 10 Prüfungen |
| 4 | Probe-Spieldatei neu mit Sprungpunkt, Ladetest ok; Hauptspieldatei unverändert | ✔ erfüllt | dist/der-block-karte3-probe-gamedesign.html vorhanden und belegt; unveraendert |
| 5 | Bauzettel mit Quellen und Annahmen, zweiter Prüfer, Wahlen Lauf 17, F79 | ✔ erfüllt | docs/plan/bauzettel-spurwechsel-gd.md vorhanden und belegt; docs/plan/gamedesign-1125.md vorhanden und belegt; docs/plan/arbeitsregeln.md vorhanden und belegt |
| 6 | Übergabe Fassung 17 und Projekt-Docs | ✔ erfüllt | docs/plan/uebergabe-gamedesign.md vorhanden und belegt |
| 7 | Quellen-Check oepnv bestätigt | ○ offen | Bestätigen mit --abgeglichen braucht den Projektinhaber (in Lauf 14–16 von der Arbeitsumgebung abgelehnt) – nicht umgangen |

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
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✗ | FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1) |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-27-0918-gamedesign ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-27-0918-gamedesign ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die “ (25.11.2026, 10:56) für 10 gesperrte Dateien |

## Fehler
- Daueranforderung „Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check)" nicht bestanden – FEHLER: Quellen-Check „oepnv“ nicht bestanden (Rückgabewert 1)
