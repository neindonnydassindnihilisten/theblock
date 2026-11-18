# Abnahme-Bericht 2026-11-18-0048 (18.11.2026)

Auftrag im Wortlaut: „Ich mache erstmal Feierabend, mach du aber ruhig weiter. Auch mit Fehlertests usw. bis morgens. Du brauchst meine Entscheidungen nicht"

**19 erfüllt · 2 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Restliche Häuser-Befunde der Stadt: Fast-Dreiecke bekommen kein Satteldach (Flachdach wie 17.11., 18:45), H21-Keil bis 0,6 m; Befunde jetzt 84 (nachgezählt im Sammellauf) | ◐ teilweise | H20 45 (37 Eckhäuser mit verschieden tiefen Dachstücken – Frage an den Projektinhaber), H16 14, H17 8, H21 7 und Einzelfälle; Prüfbericht art/karte3/stadt-haeuser/pruefung.txt |
| 2 | Zweiter Prüfer Häuser (01:40): nicht baureif → eck_flach zurückgenommen, H20 nicht gelockert | ✔ erfüllt | weg |
| 3 | Stadt ist Hauptspieldatei mit Verkehr; Kette stadt.py, hand_uebernehmen.py ruft sie auf; alter Rohbau gesichert | ✔ erfüllt | 1 |
| 4 | Fundament: fester Spielschritt, Uhr, Zufall, Ereignisse, Plätze, Datenschicht – Test F1–F9 | ✔ erfüllt | Fundament: alle Prüfungen bestanden |
| 5 | Spurnetz Karte 3 mit Prüfer V1–V15 und Gegenprobe | ◐ teilweise | V4: 10 enge Bögen an spitzen Einmündungen; V5b: 91 Vorfahrten nach Nummer an spitzen Winkeln |
| 6 | Gehwegnetz mit Übergängen und Türen, Prüfer G1–G7 | ✔ erfüllt | Gehwege: in Ordnung |
| 7 | Bevölkerung als Daten (2 490 Benannte, Tagespläne), Prüfer B1–B12; ferne Stufe über eine Spielwoche | ✔ erfüllt | Bevölkerung: in Ordnung |
| 8 | Verkehr um den Spieler: 38 Läufe zu 10 min ohne Zusammenstoß, ohne Auftauchen/Verschwinden im Bild, ohne Rot, ohne unmögliche Bremsung | ✔ erfüllt | sauber |
| 9 | Verkehr und Fußgänger in der Spieldatei an sieben Sprungpunkten „Test: Verkehr – …“ und „Test: Fußgänger – …“ | ✔ erfüllt | 1 |
| 10 | Zweiter Prüfer Simulation (02:00): Befunde behoben oder als Frage offen; Fehler F56 in die Fehlerliste | ✔ erfüllt | 1 |
| 11 | Ladetest der Hauptspieldatei | ✔ erfüllt | LADETEST: ok |
| 12 | Dev-Buch einmal am Tag nachgezogen (Logbuch 16.–18.11., Bild der Nacht), zum Schluss der Nacht | ✔ erfüllt | 1 |
| 13 | Rechenzeit des Verkehrs gemessen (ohne Grafik) | ✔ erfüllt | LEISTUNG: ok |
| 14 | Bauzettel Fahren als Entwurf (nicht gebaut, zum Okay) | ✔ erfüllt | 2 |
| 15 | Fußgänger-Rohbau auf dem Gehwegnetz (src/k3/fuss.js) mit Test: 36 Läufe zu 10 min ohne Anfahren, ohne Losgehen bei Rot, ohne Auftauchen oder Verschwinden im Bild; Gegenprobe schlägt an | ✔ erfüllt | FUSS: ok |
| 16 | Fußwege queren Fahrbahnen nur über Übergänge (79 Wege geteilt); Prüfer G3 misst auch Fußwege (F57) | ✔ erfüllt | 1 |
| 17 | Spieldatei bekommt das volle Spurnetz (F58); Motor-Test vergleicht Netz in der Datei mit dem vollen | ✔ erfüllt | 1 |
| 18 | Freigaberegel G13 für lange Fahrzeuge an nahen Bögen | ✔ erfüllt | 2 |
| 19 | Sammellauf Karte 3 (alle Prüfer und Tests in einem Befehl, Vergleich mit dem letzten Lauf) | ✔ erfüllt | SAMMELLAUF: ok (Befunde siehe oben, keine mehr als im letzten Lauf) |
| 20 | Ampeln als Platzhalter (Säule mit farbigem Kopf) an allen 19 Ampel-Kreuzungen | ✔ erfüllt | 1 |
| 21 | Spurwechsel beachtet das Heck eines eingebogenen Wagens; Fußgänger starten nur mit 3 s Rest-Grün | ✔ erfüllt | 1 |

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
| Entscheidungsliste nachgezogen (heute) | ✔ | 3 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 00:49, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (16 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 5 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-0048 ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Übergabe neu gefasst |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „mach du aber ruhig weiter. Auch mit Fehlertests usw. bis mor“ (00:48) für 30 gesperrte Dateien |
