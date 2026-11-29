# Bauzettel B1g – Lange Wagen und die Gegenrichtung an Knicken (Spur B, Lauf 11)

Fassung 1, 29.11.2026, 15:5x (Auftrag 2026-11-29-1522-ausbau-b). Antwort des Projektinhabers (29.11., 13:5x) auf die Frage B1g im Kurzstand: Auswahl „B: Verkehr gibt nach“ – „B baut heute noch ein, dass ein Wagen wartet, wenn die Gegenrichtung am Knick geschnitten würde (langer Wagen wartet nach StVO § 6).“ Das Spurnetz der Karte (`tools/karte3/spurnetz3.py`, `art/karte3/spurnetz.json`) bleibt unverändert.

## 0. Befund (nachgemessen in Lauf 11)
- Am Knick einer Spurlinie liegt der Kasten eines langen Wagens als Sehne innen über der Linie. Ist der Knick für ihn eine Linkskurve, reicht die Sehne über die Mitte in die Gegenspur.
- Eigene Abtastung (`art/karte3/ausbau-b/b1g-abtastung.txt`, Kästen wie der Zähler des Kerns, 15 cm Spiel, je Kante beide Richtungen, ohne einspurige Gassen): 12/4,4 m an **93 Spurpaaren** (77 Straßen), 12/12 m an 290, 12/2,1 an 4, 8,5/4,4 an 3, 7,5/4,4 an 1, 6,2/4,4 und 5,2/5,2 und 4,8/4,8 an **keinem**.
- **Berichtigung des Befunds aus Lauf 10:** „5,2/5,2 m an 26 Spurpaaren“ und 26 der „119“ Paare 12/4,4 waren die **26 einspurigen Gassen** (beide Richtungen auf derselben Linie, Abstand 0 m). Dort regelt schon `gasseFrei` (G10/G11), dass keiner gegen den Gegenverkehr hineinfährt; das ist kein Knick. Ohne sie bleiben 93 Paare; betroffen sind nur Wagen über 6 m.
- Wer ragt: in allen 93 Paaren 12/4,4 nur der lange Wagen (Punkte der Längsseiten alle 0,5 m, bis zu 2,5 m über die Mitte); der kurze bleibt mindestens 0,78 m diesseits. Gemessen an den Ecken allein sah man es nicht (die Sehne steht in der Mitte der Längsseite am weitesten ab) – Lehre LB33.
- Abstand der nächsten Gegenspuren in der Mitte der Spur: 2,52–4,76 m, Median 2,53 m. Ein 2,4 m breiter Wagen liegt auf geraden Stücken 0,07 m diesseits der Mitte.
- Langlauf N5 (Wallring, ein Drittel lange Wagen, 10 Spielminuten) am Kern vor B1g: Zähler des Kerns Gegenrichtung 18 / 39 / 30 in den Saaten 301–303 (`art/karte3/ausbau-b/b1g-n5-alter-kern.txt`).

## 1. Verbindungsplan
| Teil | womit verbunden | darf nie passieren | gemessen |
|---|---|---|---|
| `verkehr.js` `gegenspur(a)` (markiert AUSBAU-B B1g), eingehängt in `voraus` (`f.ggBrems`) und in der Beschleunigung | Gegenrichtung derselben Kante (`this.gegen`), `kastenAuf`, `bahn`, `ueberlappen`, `groesser`, `STIL.geduld_s`, `kannHalten` (3,5 m/s²) | Kästen berühren sich am Knick über die Mitte; der Gegenverkehr bremst für einen langen Wagen, der noch halten konnte; zwei warten für immer; ein Wagen ohne Knick oder ohne Gegenverkehr fährt anders als vorher | `test/k3-gegenrichtung.cjs` G1–G14 |
| Zone je Spur und Länge (`ggZone`, Zwischenspeicher) | Spurnetz (nur lesen) | Zone auf einem geraden Stück | G4 |
| B1f `nebenspur` | dieselben Hilfen (`kastenAuf`, `groesser`) | B1f-Prüfungen ändern sich | `k3-nebenspur` ohne Gegenproben |
| Zähler `z.zusammenstoss` | Ladetests B1, B1f, k3-blase, k3-gesamt | – | Pflichtprüfungen, Ladetests |
| Bus (oepnv.js), Sattelzug (wagentypen.js), Lkw 7,5 m | dieselbe Regel für jeden Wagen | – | G13, Pflichtprüfungen |

## 2. Regel (Wahl W61)
1. **Zone.** Für jede Spur einer Richtung mit Gegenrichtung (nicht einspurig, keine Gleise) und jede Wagenlänge wird einmal ausgerechnet, bei welchen Lagen der Nase der Kasten (Punkte beider Längsseiten alle 0,5 m) näher an der nächsten Gegenspur liegt als an der eigenen Linie – dort „ragt“ er über die Mitte. Gerade Stücke haben keine Zone (Annahme A2).
2. **Wer ragen würde, wartet.** Ein Wagen vor oder in seiner Zone schaut voraus (bis er die Zone verlassen hat, höchstens `GG.zeit_s`), ob sich sein Kasten, solange er in der Zone ist, mit einem Wagen der Gegenrichtung berührt (beide rundum `NB.rand_m` größer). Verläufe (LB30): er selbst gleich schnell oder anfahrend bis zum Tempo der Straße; der andere gleich schnell, weiter bremsend wie jetzt, und wenn er fährt, schneller bis zum Tempo seiner Straße. Trifft einer, bremst er mit der kleinsten Stufe, die reicht (wie B1f) – er fährt nicht in den Knick, solange dort Gegenverkehr ist oder kommt (StVO § 6).
3. **Der Gegenverkehr hat Vorrang** und fährt wie allein – außer der lange Wagen ist schon drin (Nase in der Zone) oder kann nicht mehr komfortabel halten (`kannHalten`, 3,5 m/s² bis zum Anfang der Zone). Dann gibt der Gegenverkehr nach (StVO § 1 Abs. 2), mit derselben Vorausschau.
4. **Ragen beide** (zwei lange Wagen an derselben Stelle): der längere wartet, gleich lang: die höhere Nummer.
5. **Nichts hängt für immer (Regel 8).** Stehen beide und wartet einer wegen dieser Regel länger als seine Geduld (`STIL.geduld_s`, 15–35 s), fährt der, der länger wartet (gleich bis 0,15 s: die kleinere Nummer); er beachtet den anderen nicht mehr, bis sie auseinander sind. Ein Gegenverkehr, der steht (unter 0,5 m/s), wird nach der Geduld nur noch als stehend gerechnet (nicht mehr „anfahrend“).
6. Zahlen (`GG`): Vorausschau bis 10 s (Anfahren eines 12-m-Wagens aus dem Stand durch eine Zone von rund 20 m dauert gemessen etwa 6 s – wird in der Prüfung gemessen), Schritt 0,1 s, Bremsstufen wie B1f (0,25 bis 9 m/s²).

## Quellen
- **StVO § 6 Satz 1** (Vorbeifahren). Fassung vor dem 01.09.2009, also auch 1996 (buzer.de weist für § 6 zwischen 1970 und 2009 keine Änderung aus – Schluss, keine Angabe der Quelle): „Wer an einem haltenden Fahrzeug, einer Absperrung oder einem sonstigen Hindernis auf der Fahrbahn links vorbeifahren will, muß entgegenkommende Fahrzeuge durchfahren lassen.“ (https://www.buzer.de/gesetz/5849/al20337-0.htm, gelesen 29.11.2026). Heute: „Wer an einer Fahrbahnverengung, einem Hindernis auf der Fahrbahn oder einem haltenden Fahrzeug links vorbeifahren will, muss entgegenkommende Fahrzeuge durchfahren lassen.“ (https://www.buzer.de/6_StVO.htm, gelesen 29.11.2026). Übertragung: Wer über die Mitte in die Gegenspur muss, wartet, bis der Gegenverkehr durch ist (Wunsch des Projektinhabers: „langer Wagen wartet nach StVO § 6“).
- StVO § 1 Abs. 2 (niemand darf geschädigt werden) – aus dem Wissen; daraus Punkt 3: wer schon drin ist, wird nicht angefahren.
- `docs/plan/re3-studie.md` 5.1 (gelesen 29.11.): GTA 3 schaltet auf echte Physik bei „15 Sekunden Gegenüberstehen (einer darf ausweichen)“ – Vorbild für die Geduld (Punkt 5); 5.4: „Würden sich die bewegten Rechtecke treffen?“ – Vorausschau mit Rechtecken.
- `docs/plan/verkehr.md` Regel 8 „Keine Blockade für immer: … stehen alle, fährt einer“, Regel 12 „Messen statt glauben“, Regel 1 „keine Gegenspur“.
- Kern: B1f (`nebenspur`, `NB`, Bauzettel `bauzettel-nebenspur-ab.md`), `kannHalten` (3,5 m/s²), `gasseFrei` (einspurige Gassen).
- Messung: `art/karte3/ausbau-b/b1g-abtastung.txt`, `b1g-n5-alter-kern.txt`.

## Annahmen (vor dem Bau an den Daten geprüft)
- A1: Die Gegenrichtung einer Spur ist die andere Richtung derselben Kante (`this.gegen`, verkehr.js Zeile 95–96; geprüft: 596 Kanten mit zwei Richtungen ohne einspurige, 147 mit einer).
- A2: Auf geraden Stücken ragt kein Wagen über die Mitte (geprüft: kleinster Abstand der Gegenspuren 2,52 m, breitester Wagen 2,4 m → 0,06 m diesseits; die Prüfung G4 misst, dass die Regel dort nichts ändert).
- A3: In jedem der 93 Paare 12/4,4 ragt nur der lange Wagen (geprüft, Abtastung); bei 12/12 ragen an 279 von 290 Stellen beide bis 0,24 m an die Mitte heran, aber über die Mitte nur einer (wird in G12 gemessen).
- A4: Einspurige Gassen (26 Richtungen) regelt `gasseFrei`; die Regel schließt sie aus (geprüft am Code Zeile 170, 182, 318–320).
- A5: Gleise (24 Richtungen `tram`) haben keine Engstelle mit der Gegenrichtung in der Abtastung (0 Paare mit Gleisen); die Bahn fährt nur dort. Sie wird nicht ausgeschlossen, sondern gleich behandelt.

## 3. Prüfung zuerst (`test/k3-gegenrichtung.cjs`, eigene Geometrie, LB26)
Engstellen aus der eigenen Abtastung (Paare 12/4,4, 12/2,1, 8,5/4,4, 7,5/4,4, 12/12). Startwerte: Tempo der Richtung aus dem Spurnetz, Weg über die Kreuzung (LB29). Ausgangswert am alten Kern: `art/karte3/ausbau-b/b1g-ausgangswert.txt`.
- G1 Wallring 12 m gegen 4,4 m, Versatz des Gegenverkehrs −20 … +20 m: 0 Berührungen (eigene Rechnung und Kern); ohne Regel mindestens 3 Fälle mit Berührung.
- G2 alle Engstellen, Start 40 m vor der Berührung: 0 Berührungen, beide kommen weiter.
- G3 Vorrang: der Gegenverkehr fährt wie allein (je Schritt höchstens 0,05 m/s anders), der lange Wagen ist langsamer als ohne Regel.
- G4 unberührt: gerade Kanten mit zwei langen Wagen, zwei Pkw an den Engstellen, langer Wagen ohne Gegenverkehr: gleich wie ohne Regel (1 mm).
- G5 Langlauf Wallring (wie N5, 3 Saaten, 10 Spielminuten): Zähler des Kerns Gegenrichtung 0 (vorher 18–39), eigene Rechnung 0, derselben Richtung weiter 0, Durchsatz mindestens 85 %, niemand steht länger als 45 s.
- G6 Stand der Dateien (Marken, Spurnetz, fahren.js, Motor, Hauptspieldatei unverändert).
- G7 spät: der lange Wagen kann nicht mehr komfortabel halten – der Gegenverkehr gibt nach, 0 Berührungen.
- G8 sanft: Start 60 m davor – wer nachgibt, bremst höchstens 3,5 m/s² (W60).
- G9 Anfahren aus dem Stand: der lange Wagen steht vor seiner Zone, Gegenverkehr kommt: er fährt erst danach, 0 Berührungen, der Gegenverkehr fährt wie allein.
- G10 Kolonne: drei Wagen Gegenverkehr; der lange Wagen wartet und fährt danach durch (nicht später als 15 s nach dem letzten).
- G11 stehender Gegenverkehr am Knick (20 s), danach fährt er: keiner hängt, 0 Berührungen.
- G12 zwei lange Wagen: genau einer wartet, 0 Berührungen, beide kommen weiter.
- G13 Bus (typ) statt Sattelzug wie G1.
- G14 beide stehen in der Engstelle: nach Regel 8 fährt einer, beide kommen weiter, nicht mehr Berührung als ohne Regel.
- Gegenproben `test/k3-gegenrichtung-mutationen.cjs`: je Regel und Zahl eine.

## 4. Was nicht
Kein Glätten der Knicke im Spurnetz (Karte 3), keine Breite je Modell, kein Fahrwerk, nicht die Kreuzung (G13 aus B1c), nicht die einspurigen Gassen (`gasseFrei`), nicht der Spieler (fahren.js gesperrt).
