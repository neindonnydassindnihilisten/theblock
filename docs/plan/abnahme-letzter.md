# Abnahme-Bericht 2026-11-18-1847 (18.11.2026)

Auftrag im Wortlaut: „Sieht gut aus. Weiter geht's. 1. Passt 2. Wie du meinst 3. Passt 4. Was passt eher in das setting?"

**2 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung Vorplatz vor dem Bau (pruef_sonder.py S5, mit --vorplatz), Ausgangswert | ✔ erfüllt | S5 Befunde 1: Bahnhofsvorplatz fehlt im Stand |
| 2 | Kesselhaus in der Stadt (stadt.py ruft sonderbauten.py), Häuser und Läden sonst unverändert, Sturzkarte 0, Ladetest | ✔ erfüllt | SONDERBAUTEN: ok; 1 |
| 3 | Bahnhof als Probe (Prüfung B vor dem Bau, zweiter Prüfer) | ◐ teilweise | Probe gebaut (B ohne Befund, Gegenprobe), zweiter Prüfer: nicht baureif (Mittelhalle nicht nach Vorbild-Maßen, zwei Mittelbahnsteige statt Haus- und Mittelbahnsteig, zwei Eingänge, Übergang Damm, Bahnsteigkanten); Vorplatz zurückgestellt: er verschiebt die Läden der ganzen Stadt (Frage) |
| 4 | Vorplatz im Generator (lage.py, geo_raum.py; Block-Nummern stabil in geo_bloecke.py) | ◐ teilweise | gebaut und gemessen (Vorplatz 9 464 m², S5 ok, 72 Hand-Blöcke übernommen), dann zurückgestellt: laeden.py verteilt bei jeder Blockänderung alle Läden neu (124 Namen getauscht, rund 120 umgezogen) – Frage an den Projektinhaber |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 18:49, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-18-1847 braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-1847 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-18-1847 ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „Sieht gut aus. Weiter geht's. 1. Passt 2. Wie du meinst 3. P“ (18.11.2026, 18:47) für 9 gesperrte Dateien |
