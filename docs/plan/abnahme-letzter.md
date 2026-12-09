# Abnahme-Bericht 2026-12-09-1048-h1b (09.12.2026)

Auftrag im Wortlaut: „Geplanter Lauf Strang H (strang-lauf.md 6b): H1b Fenster als Öffnungen – die Fassade aus dem Raster bekommt im Umkreis echte Öffnungen (Glas durchsichtig, zerbrechlich als Zustand), innen Laibung und Brüstung; Fenster außen = innen; Blick hinaus und hinein."

**2 erfüllt · 1 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 2**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Weltprüfung test/k3-haus-fenster-welt.cjs HF1–HF7 vor dem Bau geschrieben, Ausgangswert rot | ✔ erfüllt | art/karte3/h-innen/hf-vorher.txt vorhanden und belegt |
| 2 | Fenster als Öffnungen in der Hauptfassung, Weltprüfung grün, Gegenproben rot | ✔ erfüllt | art/karte3/h-innen/hf-nachher.txt vorhanden und belegt; art/karte3/h-innen/hf-gegenprobe-ohne.txt vorhanden und belegt; art/karte3/h-innen/hf-gegenprobe-ohnerahmen.txt vorhanden und belegt; art/karte3/h-innen/hf-gegenprobe-nichtzurueck.txt vorhanden und belegt; art/karte3/h-innen/hf-gegenprobe-wand.txt vorhanden und belegt |
| 3 | Ladetest der Hauptfassung grün, Sprungpunkt in Neu zum Testen, zweiter Prüfer, Kurzstand | ◐ teilweise | Hauptfassung nicht neu gebaut: Strang M baut U1b ohne eigenen Schalter (MH_M=1 schaltet es mit an); nach strang-lauf.md 3b(b) kommt H1b mit dem nächsten Bau der Hauptfassung. Ladetest, Haus- und Kampf-Prüfung auf der Probe mit allen Paketen grün. |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✗ | FEHLER (1): (Rückgabewert 1) |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 7 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „haeuser-innen“ um 2026-12-09 11:42, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – 6 Docs gelesen und belegt |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-12-09-1048-h1b ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-12-09-1048-h1b ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✗ | FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1) |
| Okay-Sperre | ✔ | Okay belegt: „Ja, beide Stränge, 3 Tage“ (2026-12-09 00:00) für 9 gesperrte Dateien |

## Fehler
- Daueranforderung „Quellen-Check bestanden" nicht bestanden – FEHLER (1): (Rückgabewert 1)
- Daueranforderung „Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute)" nicht bestanden – FEHLER: Pfad fehlt: 0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html (Rückgabewert 1)
