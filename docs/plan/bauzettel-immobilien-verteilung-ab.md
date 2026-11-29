# Bauzettel A5c – Verteilung der Immobilien (Spur A, Lauf 16, 29.11.2026, 20:2x)

Auftrag: Paket 2 der geplanten Aufgabe („Immobilien jetzt in A verbessern (Vorschlag)“, Projektinhaber 29.11., 15:3x: „Wohnungen und Mietshäuser nach Bewohnerzahl verteilen, mehr wohlhabende Wohnungen, Lage nach Regeln statt Zufall, bei A12 gleich mitmessen.“). Stand: **gebaut und geprüft** (Lauf 17, 29.11.): Spieldaten = Fassung 3 von `tools/karte3/immobilien_daten.py` (31 Wohnungen, 23 Mietshäuser), Prüfung Fassung 2 6/6, Gegenproben 27/27; zweiter Prüfer (18 Befunde) eingearbeitet, Abschnitt 5.

## 1. Befund (gemessen 29.11., 20:20, Daten von Lauf 5)
- Je Viertel starr 3 Wohnungen und 2 Mietshäuser – Nordvorstadt (30 521 Bewohner) wie Platte West (3 406).
- 1 von 21 Wohnungen wohlhabend (Altstadt hat 230 wohlhabende Häuser von 1 275, Nordvorstadt 55 von 1 051 – keine wohlhabende Wohnung dort).
- Wahl über sha1 der Hauskennung: W4 liegt 56 m, W5 54 m, W6 90 m, M3 123 m von der Wache; W4 und W5 19 m auseinander.

## 2. Regeln (alle A, kippbar; Wahlen in `wahlen-a.md`, Lauf 16)
| Regel | Zahl | Grund |
|---|---|---|
| Wohnungen je Viertel | max(3, round(Bewohner / 3 000)) | die alte Zahl bleibt die Mindestzahl („Mindestzahl je Viertel bleibt“); Nordvorstadt 10, Ostvorstadt 5, Altstadt 4 |
| Mietshäuser je Viertel | max(2, round(Bewohner / 4 000)) (Fassung 3; vorher 6 000), nur Häuser mit 10–60 Bewohnern | wie oben; Nordvorstadt 8, Ostvorstadt 4, Altstadt 3 |
| Schichten | Anteil nach Häusern der Schicht im Viertel, wohlhabend × 3, größte Reste, jede Schicht mindestens 1 | „mehr wohlhabende Wohnungen“; im Osten wurden nach 1990 vor allem sanierte Gründerzeit-Altbauten als Eigentumswohnungen verkauft (Annahme 2) |
| Abstand zur Wache | ≥ 150 m | ein Unterschlupf neben der Wache ergibt keinen Sinn |
| Abstand zu den Platzhalter-Unterschlüpfen | ≥ 60 m | eigene Orte nicht übereinander |
| Abstand untereinander | ≥ 80 m in der ganzen Stadt (Fassung 3) | Streuung statt Haufen |
| Erreichbarkeit | Mittel der Wege zur nächsten Haltestelle ≤ Median der Kandidaten des Viertels; der Generator wählt nach Nähe zur Haltestelle, dann nach Kennung | „Lage nach Regeln“; Hof oder Durchfahrt gibt es in den Daten noch nicht (Frage) |

## 3. Prüfung zuerst
`python3 tools/karte3/immobilien_verteilung_pruef.py` – V1 Anzahl, V2 Schichten, V3 Lage, V4 Erreichbarkeit, V5 keine sha1-Wahl. **Ausgangswert 0 von 5** (`art/karte3/immobilien-verteilung-ausgangswert.txt`). Die Prüfung liest nur Daten und bindet keine Kennungen (Spur D ändert die Stadt).

## 4. Gebaut (Lauf 17)
1. `immobilien_daten.py` ist jetzt der Generator nach Regeln (Fassung 2 aus Lauf 16, dann Fassung 3 nach dem zweiten Prüfer); `immobilien_daten_f2.py` und `immobilien-daten-f2.json` sind Reste von Lauf 16 (löschen nach Rückfrage, Regel 6).
2. Prüfung `immobilien_verteilung_pruef.py` Fassung 2: V1–V6 (Ausgangswert der Fassung 2 an den Daten der Fassung 2: 2/6, `art/karte3/immobilien-verteilung-ausgangswert-f2pruef.txt`; nachher 6/6, `immobilien-verteilung-nachher.txt`); Gegenproben `immobilien_verteilung_gegenproben.py` 27/27 (Daten- und Generator-Fehler, `--gen`).
3. Tests auf den neuen Daten: I1 und M1 zählen nach Bewohnern; M3 misst den Zahltag nach dem Platz des Haushalts (`wirtschaft.js` slot) statt eines festen Tages; Spielstand Fassung 2 (alte Kennungen zeigen auf andere Häuser).

## 5. Zweiter Prüfer (Lauf 17, 22:0x) – Befunde und was daraus wurde
| Nr. | Befund | Behoben / Wahl |
|---|---|---|
| 1 | Faktor wohlhabend 2,6 ist „reich“ der alten Tabelle | **behoben:** KLASSE preis 0,5 / 0,85 / 1,5 / 2,6 (`daten/erfahrung-altes-spiel.json`); Karte 3 hat drei Schichten → arm 0,5, einfach 0,85, wohlhabend Mittel 3–4 = 2,05 (wie die Ware, A6a): 90 000 / 153 000 / 369 000 DM |
| 2 | Mietshäuser praktisch starr | **behoben:** je 4 000 Bewohner (Altstadt 3, Nordvorstadt 8, Ostvorstadt 4) |
| 3 | Mindestzahl „erfunden“ | **kein Fehler:** Wortlaut der Aufgabe des Projektinhabers „Verteilung nach Bewohnern je Viertel (Mindestzahl je Viertel bleibt)“ – Quelle nachgetragen |
| 4 | wohlhabend nur 3 von 31, Mietshäuser ohne Schicht | **teilweise:** Mietshäuser jetzt mit Schichtregel (2 von 23 wohlhabend); Zielanteil → Frage |
| 5 | ganze Plattenblöcke als Mietshaus | **behoben:** Mietshaus nur 10–60 Bewohner; Platte behält die Mindestzahl (Aufgabe) → Frage |
| 6 | Zahlen ohne Quelle | Wahlen (A, kippbar), Frage |
| 7 | 80 m nur im Viertel | **behoben:** stadtweit (Generator und V3) |
| 8 | versteckte Reihenfolge | **behoben:** fest wohlhabend → einfach → arm, erst Wohnungen, dann Mietshäuser, Gleichstand Kennung |
| 9 | Erreichbarkeit ist Luftlinie, schwach | Wahl: Luftlinie zur nächsten Haltestelle (Text berichtigt); schärfere Grenze offen |
| 10, 12 | V3 nimmt x/y, Prüfung prüft Haus nicht | **behoben:** V6 (Tür, Viertel, Schicht, Unterschlupf, Ladentür, Größe, Preis, Kennungen); M1 prüft x/y und Viertel |
| 11 | V5 nur ein Muster | **behoben:** md5/sha/random/hash/Uhrzeit, zweiter Lauf byte-gleich mit den Daten |
| 13 | Rundung Python/JS | **behoben:** floor(x + 0,5) |
| 14 | Wache zählt als Wohnhaus | Wahl: die 150-m-Regel schließt es aus; Daten von Spur D |
| 15 | `b` statt `bw` | Wahl: `b` (Bewohner ohne Benannte), hier festgelegt |
| 16 | Geld-Leiter nicht nachgemessen | nach A5c (A12) |
| 17 | Kennungen verschoben, Spielstand merkt es nicht | **behoben:** `spielstand.js` FASSUNG 2 |
| 18 | Bauzettel nicht nachgezogen, f2-Doppel | dieser Abschnitt; Doppel löschen nach Rückfrage |

## Quellen
- Auftrag des Projektinhabers 29.11., 15:3x (Wortlaut oben) und Aufgabe der Läufe 29.11.: „Verteilung nach Bewohnern je Viertel (Mindestzahl je Viertel bleibt)“.
- `daten/erfahrung-altes-spiel.json` KLASSE (preis 0,5 / 0,85 / 1,5 / 2,6) und SCHICHT (arm, einfach, wohlhabend, reich), gelesen 29.11., 22:1x.
- Daten (gelesen 29.11., 20:1x): `art/karte3/wirtschaft.json` (3 371 Häuser, Feld b Bewohner, s Schicht, v Viertel), `polizei-daten.json` (1 Wache), `polizei2-daten.json` (2 Unterschlüpfe), `oepnv-daten.json` (3 Linien mit Halten), `immobilien-daten.json` (Lauf 5).
- `docs/plan/erfahrungen.md` Abschnitt 11 (Kaufpreis 0,5- bis 2,6-fach nach Schicht).

## Annahmen
1. Bewohner je Viertel = Summe von b über die Häuser mit b > 0 (gelesen: 80 114 in 7 Vierteln).
2. Mehr Eigentumswohnungen in wohlhabenden Häusern: nicht belegt, Annahme (Gewicht 3); kippbar.
3. Es gibt genau eine Wache in den Daten; kommen mit Spur D weitere, gilt der Abstand zu jeder (die Prüfung liest die Liste).
4. Haltestellen aus den drei Linien (Feld halte, x/y) – Straßenbahn und Bus zusammen; gemessen wird Luftlinie, nicht der Weg.
5. Bewohner = Feld `b` (ohne Benannte; Befund 15).
6. Ein Mietshaus 1996 im Osten: Gründerzeit-Haus mit bis zu rund 60 Bewohnern; Plattenblöcke gehörten Wohnungsgesellschaften (nicht belegt, Wissen des zweiten Prüfers; kippbar).
