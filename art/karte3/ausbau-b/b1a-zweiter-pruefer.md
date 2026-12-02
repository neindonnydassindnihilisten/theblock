# Zweiter Prüfer B1a „Blase prüft den ganzen Wagen“ – Befunde (27.11.2026, Lauf 2; eigener Agent, ändert nichts)

Geprüft: Kern Stand 40e9957, Prüfung Fassung 1 (V1–V5, Gegenproben A01–A20), Bauzettel Fassung 1, Sprungpunkt-Text. Ergebnis: 5 Befunde am Kern, 9 an der Prüfung, 6 an Texten; von 16 eigenen Fehlervarianten blieben 8 grün. Jeder Befund ist ein Fehler. Was daraus wurde: `docs/plan/bauzettel-verkehr-ab.md` Abschnitt 5.

## A. Kern
1. **Sichtfrage beim Erzeugen für 7,5 m statt für den gewürfelten Wagen (W3):** geprüft wurden die Punkte d, d − 3,75, d − 7,5; ein kürzerer Wagen hat Mitte und Heck woanders. An der fernen Ecke des Kegels lagen 2 016 von 17 846 freigegebenen Stellen mit einem kürzeren Wagen im Blick; bei zufälliger Lage 9,3 je Million.
2. **Ausparken:** das geparkte Auto verschwindet ohne Sichtfrage an seinem Ort (Kasten 4,3 m am Bordstein, im Median 2,2 m neben der Spur); rund 30 % der Erzeugungen.
3. **Dieselbe Ursache in den Kernen auf dem Verkehr:** `taxi.js` 153 (Ruf-Taxi entsteht nach Sicht nur an der Nase), 260 und 268 (Stand-Taxi abräumen, nachrücken: ein Punkt); `lieferwagen.js` 127 (Anfahrt: nur Nase), 98 und 104 (Platz-Punkte bzw. nur die Mitte). `oepnv.js` fragt schon drei Punkte.
4. **Drei Punkte auf der Mittellinie sind nicht der ganze Wagen:** längs zur Kegelkante liegt ein Streifen bis zur halben Breite im Blick (0,88 m Pkw, 1,2 m Lkw); an der fernen Ecke des Kegels ragt zwischen zwei Punkten bis 1,9 m hinein; Bus 12 m und Bahn 18,1 m haben Lücken von 6 und 9 m. Die Rechnung „höchstens 7 mm“ in W2 galt nur für einen Sonderfall.
5. **Tote Zähler:** `im_bild_entfernt` (Verkehr und Blase) und `Verkehr.z.im_bild_erzeugt` werden nie erhöht.

## B. Prüfung
6. Zähler `im_bild_erzeugt` kann unbemerkt wieder tot sein (Variante B06 grün).
7. Die Testwelt hat keine geparkten Autos – der Ausparken-Zweig läuft praktisch nie (B08 grün).
8. Kein Wagen über 7,5 m (B03 grün).
9. Spurwechsel (`a.quer`) ungeprüft (B05 grün).
10. Kein Fall, in dem nur die Mitte entscheidet (B07 grün).
11. Die 120-m-Grenze nur lose gefasst (B09 `d > 101` grün; B13 Abstand am Heck grün).
12. Nur Schulter- und Ego-Sicht; Draufsicht und der Zweig „weiter als 260 m“ fehlen (B14 grün).
13. V2/V3 nur 7,5 m, stehend, gerade Spur, `d ≥ l`; Heck-Lage mit 3,5 m Spiel.
14. V1 zählt `andere`, wertet es nicht aus; Füllungsgrenze 2,0 aus dem Messwert abgeleitet und mit Zählern des Kerns gerechnet; die Gegenprobe des Ladetests wird nur an fehlenden Namen rot.

## C. Texte
15. Sprungpunkt „am linken und rechten Rand des Blicks“: der Kegel (±60,2°) ist breiter als das Bild (±48,1° Schulter, ±52,1° Ego bei 16:9) – dort war der alte Fehler nie zu sehen; sichtbar war nur der Fall am 240-m-Kreis in Bildmitte. Häufigkeit: ein Fall je 12–13 Minuten.
16. „keines taucht dort auf“: der Motor zeichnet Autos bis 700 m, die Sicht der Regel endet bei 240 m – geradeaus entstehen Autos ab 240 m und verschwinden ab 260 m mitten im Bild. „110 bis 240 m“ gilt nur fürs Erzeugen.
17. Satz 1 gilt nicht für Ruf-Taxi, Lieferwagen, Stand-Taxis, Aus- und Einparken.
18. Draufsicht: laut `k3sicht` ein Kreis `max(70, Höhe × 1,1)`, nicht „alles im Blick“; steht lesbar im Motor.
19. Bauzettel A4 „62 schnurgerade Spuren ab 135 m“: nachgezählt 54 bzw. 34; der Test lässt 16 zu und benutzt zwei.
20. Keine weitere Zahl ohne Quelle außer der Füllungsgrenze und der Folge von W3.

## Eigene Fehlervarianten (Prüfung Fassung 1)
| Nr. | Verfälschung | Ergebnis |
|---|---|---|
| B01 | `teileBei`, Zweig `d < l`: Heck nach vorn | rot V4 |
| B02 | `imBlick` mit „und“ statt „oder“ | rot V2, V3, V4 |
| B03 | Wagen über 8 m nur an der Nase | **grün** |
| B04 | Wagen unter 7 m nur an der Nase | rot V4 |
| B05 | ohne Querversatz beim Spurwechsel | **grün** |
| B06 | Zähler wieder mit festen 90 m | **grün** |
| B07 | `teileBei` ohne die Mitte | **grün** |
| B08 | Ausparken nur an der Nase | **grün** |
| B09 | Stehende schon ab 101 m | **grün** |
| B10 | Heck bei 85 % der Länge | rot V4 |
| B11 | Regel 18 ohne das Heck | rot V3, V4 |
| B12 | größte Länge 7 m | rot V1 |
| B13 | Abstand am Heck gemessen | **grün** |
| B14 | fahrende Wagen nur an der Nase | **grün** (in Schulter/Ego wirkungsgleich) |
| B15 | Regel 18 am ganzen Wagen erst ab 7 m | rot V4 |
| B16 | Erzeugen am ganzen Wagen nur über 150 m | rot V4 |

Nicht geprüft vom Prüfer: freie Sichtlinien am Sprungpunkt (keine Grafik), Pflichtprüfungen mit seinen Varianten, Modus `--kurz`, Zoomfaktor der Draufsicht.
