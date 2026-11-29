# Bauzettel A5c – Verteilung der Immobilien (Spur A, Lauf 16, 29.11.2026, 20:2x)

Auftrag: Paket 2 der geplanten Aufgabe („Immobilien jetzt in A verbessern (Vorschlag)“, Projektinhaber 29.11., 15:3x: „Wohnungen und Mietshäuser nach Bewohnerzahl verteilen, mehr wohlhabende Wohnungen, Lage nach Regeln statt Zufall, bei A12 gleich mitmessen.“). Stand: **angefangen** – Prüfung zuerst geschrieben, Ausgangswert gemessen; der neue Generator kommt im nächsten Lauf.

## 1. Befund (gemessen 29.11., 20:20, Daten von Lauf 5)
- Je Viertel starr 3 Wohnungen und 2 Mietshäuser – Nordvorstadt (30 521 Bewohner) wie Platte West (3 406).
- 1 von 21 Wohnungen wohlhabend (Altstadt hat 230 wohlhabende Häuser von 1 275, Nordvorstadt 55 von 1 051 – keine wohlhabende Wohnung dort).
- Wahl über sha1 der Hauskennung: W4 liegt 56 m, W5 54 m, W6 90 m, M3 123 m von der Wache; W4 und W5 19 m auseinander.

## 2. Regeln (alle A, kippbar; Wahlen in `wahlen-a.md`, Lauf 16)
| Regel | Zahl | Grund |
|---|---|---|
| Wohnungen je Viertel | max(3, round(Bewohner / 3 000)) | die alte Zahl bleibt die Mindestzahl („Mindestzahl je Viertel bleibt“); Nordvorstadt 10, Ostvorstadt 5, Altstadt 4 |
| Mietshäuser je Viertel | max(2, round(Bewohner / 6 000)) | wie oben; Nordvorstadt 5 |
| Schichten | Anteil nach Häusern der Schicht im Viertel, wohlhabend × 3, größte Reste, jede Schicht mindestens 1 | „mehr wohlhabende Wohnungen“; im Osten wurden nach 1990 vor allem sanierte Gründerzeit-Altbauten als Eigentumswohnungen verkauft (Annahme 2) |
| Abstand zur Wache | ≥ 150 m | ein Unterschlupf neben der Wache ergibt keinen Sinn |
| Abstand zu den Platzhalter-Unterschlüpfen | ≥ 60 m | eigene Orte nicht übereinander |
| Abstand untereinander im Viertel | ≥ 80 m | Streuung statt Haufen |
| Erreichbarkeit | Mittel der Wege zur nächsten Haltestelle ≤ Median der Kandidaten des Viertels; der Generator wählt nach Nähe zur Haltestelle, dann nach Kennung | „Lage nach Regeln“; Hof oder Durchfahrt gibt es in den Daten noch nicht (Frage) |

## 3. Prüfung zuerst
`python3 tools/karte3/immobilien_verteilung_pruef.py` – V1 Anzahl, V2 Schichten, V3 Lage, V4 Erreichbarkeit, V5 keine sha1-Wahl. **Ausgangswert 0 von 5** (`art/karte3/immobilien-verteilung-ausgangswert.txt`). Die Prüfung liest nur Daten und bindet keine Kennungen (Spur D ändert die Stadt).

## 4. Nächste Schritte (nächster Lauf)
1. `tools/karte3/immobilien_daten.py` Fassung 2 nach den Regeln (ohne sha1), Daten neu; Prüfung 5/5.
2. Gegenproben der Prüfung: Daten-Mutationen (eine Wohnung zu viel, Schicht vertauscht, Wohnung an die Wache, sha1 zurück) müssen rot werden.
3. `test/k3-immobilien.cjs`, `k3-mietshaus.cjs`, `k3-immobilien-gesamt.cjs`, `k3-labor*.cjs`, `k3-spielstand.cjs`, `k3-stadtstand.cjs` auf den neuen Daten (Kennungen W1…, M1… verschieben sich); Ladetest; zweiter Prüfer.
4. Geld-Leiter nachmessen (billigste Wohnung und billigstes Mietshaus ändern sich).

## Quellen
- Auftrag des Projektinhabers 29.11., 15:3x (Wortlaut oben).
- Daten (gelesen 29.11., 20:1x): `art/karte3/wirtschaft.json` (3 371 Häuser, Feld b Bewohner, s Schicht, v Viertel), `polizei-daten.json` (1 Wache), `polizei2-daten.json` (2 Unterschlüpfe), `oepnv-daten.json` (3 Linien mit Halten), `immobilien-daten.json` (Lauf 5).
- `docs/plan/erfahrungen.md` Abschnitt 11 (Kaufpreis 0,5- bis 2,6-fach nach Schicht).

## Annahmen
1. Bewohner je Viertel = Summe von b über die Häuser mit b > 0 (gelesen: 80 114 in 7 Vierteln).
2. Mehr Eigentumswohnungen in wohlhabenden Häusern: nicht belegt, Annahme (Gewicht 3); kippbar.
3. Es gibt genau eine Wache in den Daten; kommen mit Spur D weitere, gilt der Abstand zu jeder (die Prüfung liest die Liste).
4. Haltestellen aus den drei Linien (Feld halte, x/y) – Straßenbahn und Bus zusammen.
