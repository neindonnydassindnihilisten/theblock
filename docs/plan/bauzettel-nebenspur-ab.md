# Bauzettel B1f – Lange Wagen neben der Nachbarspur an Knicken (Spur B, Lauf 10)

Fassung 1, 29.11.2026, 10:3x (Auftrag 2026-11-29-0918-ausbau-b; Prüflauf nach dem Schlussstand, ausbau-lauf-b.md Punkt 8 „neue Fehler beheben, nur mit Prüfung zuerst“). Kein neues Paket: Behebung eines Befunds im Verkehrskern (B1/B2).

## 0. Befund
Der Ladetest B1 (`k3-verkehr-b1-welt`) war in Lauf 9 einmal rot und in Lauf 10 in 50 Läufen 2-mal rot („Bus an der Ampel neben dem Nachbarbogen: 7 Zusammenstöße“). Die Mitschrift des Kerns (`art/karte3/ausbau-b/b10-b1-flackern.txt`) zeigt: nicht der Bus, sondern zwei Wagen der Blase nebeneinander auf den zwei Spuren des Wallrings, einer davon 12 m lang (seit B2 fährt der Sattelzug auf Haupt-, Sammel- und Schnellstraßen). Am Knick der Spur liegt der Kasten des langen Wagens als Sehne innen über der Linie und reicht in die Nachbarspur. Abgetastet: nur Paare mit einem Wagen über 6 m berühren sich (12/4,4 m an 8 Stellen, 7,5/7,5 an 16, 12/12 an 24; zwei Wagen bis 5,2 m nirgends).

## 1. Verbindungsplan
| Teil | womit verbunden | darf nie passieren | gemessen |
|---|---|---|---|
| `verkehr.js` `voraus0` (markiert AUSBAU-B B1f) | Nachbarspuren derselben Richtung (`N.richtungen[r].spuren`), `kasten`, `kastenBei`, `ueberlappen` | zwei Wagen nebeneinander berühren sich am Knick; beide warten aufeinander; ein Wagen ohne langen Nachbarn fährt anders als vorher | `test/k3-nebenspur.cjs` N1–N6 |
| Zähler `z.zusammenstoss` | Ladetest B1, k3-blase, k3-gesamt | – | Ladetest B1 30-mal unter Last |
| Bus (oepnv.js, 12 m), Bahn (strassenbahn.js, 18,1 m), Sattelzug (wagentypen.js) | dieselbe Regel für jeden Wagen über 6 m | – | Pflichtprüfungen (k3-oepnv, k3-strassenbahn, k3-taxi, k3-lieferwagen, k3-gesamt) |

## 2. Regel (so gebaut, nach drei Anläufen – siehe Abschnitt 5)
Auf einer Spur mit Nachbarspuren derselben Richtung – und schon im Bogen, der in eine solche Spur führt – sieht jeder Wagen die Wagen der Nachbarspuren und der Bögen in sie, wenn einer der beiden länger als 6 m ist (`NB.lang_m`). Wer mit der Nase weiter hinten liegt (Lage auf der eigenen Spur, die des anderen umgerechnet wie beim Herübergleiten; im Bogen davor negativ und nicht umgerechnet; gleich: die höhere Nummer), gibt nach: Er rechnet bis `NB.zeit_s` = 4 s voraus (Schritt 0,1 s; der andere mit seinem Tempo, er selbst einen Schritt voraus und mit `NB.anfahr` = 1,8 m/s² schneller werdend – so schnell fährt der forscheste Stil an), ob sich die Kästen (rundum `NB.rand_m` = 0,12 m größer) berühren, solange beide Nasen noch auf den Spuren dieser Richtung sind (danach regelt die Kreuzung, G13). Wenn ja, bremst er mit der kleinsten Verzögerung in Stufen von 0,25 m/s² bis 9 m/s², mit der sie sich bis 4 s nicht berühren. Der Vordere fährt unverändert. Eingehängt in `voraus` (Feld `nbBrems`) und in die Beschleunigung (markiert).

## Quellen
- `docs/plan/re3-studie.md` 5.4 (gelesen 29.11.): „Prüffeld 11 m um das Auto. Für jedes Auto davor: Würden sich die bewegten Rechtecke treffen? Daraus ein Faktor 0–1 für das Tempo“ – GTA 3 prüft Rechtecke, nicht Spuren; daher auch die Nachbarspur.
- `docs/plan/verkehr.md` Regel 3 (gelesen 29.11.): Abstand nach Formel „gilt für Vordermann, Haltelinie, Fußgänger, Wracks, den Spieler“; Regel 12 „Messen statt glauben“.
- StVO § 7 Abs. 3 (Nebeneinanderfahren auf Fahrstreifen) und § 1 Abs. 2 (niemand darf geschädigt werden) – aus dem Wissen, nicht frisch nachgeschlagen; Schleppkurve langer Fahrzeuge (das Heck fährt innen) – aus dem Wissen.
- Kern: `verkehr.js` `kasten`, `kastenBei`, `ueberlappen` (15 cm Spiel), G13_RAND 0,12 m (B1c) als Vorbild für den Rand.
- Messung: `art/karte3/ausbau-b/b10-b1-flackern.txt` (Mitschrift, Abtastung aller Spurpaare).

## Annahmen (vor dem Bau an den Daten geprüft)
- A1: Spuren derselben Richtung haben dieselbe Zahl von Stützpunkten und liegen 3 m auseinander, außer an Knicken (geprüft: S101_0/_1 je 3 Punkte, Abstand 3,00 m bis d 28, danach 3,47 m; S97 3,01 → 3,56 m).
- A2: Zwei Wagen bis 6 m berühren sich auf keinem Spurpaar (geprüft: Abtastung 5,2/5,2 und 4,9/4,4 – 0 Paare; 7,5/5,2 – 2 Paare, darum die Grenze am langen Wagen, nicht an beiden).
- A3: Der Vordere wird durch die Regel nie gebremst – nur der Hintere fragt (geprüft am Code: `voraus0` gilt nur für den fragenden Wagen).
- A4: Die Lage der Nase auf der Nachbarspur ist mit `x.d · L_eigen / L_nachbar` vergleichbar (so rechnet `voraus0` schon beim Herübergleiten; Längen der Spuren je Paar höchstens 3 % verschieden – S101: 65,0 / 66,7 m).
- A5: Auf geraden Stücken greift die Regel nie (2,4/2 + 1,75/2 + 2 × 0,12 = 2,32 m < 3 m Spurabstand; 7,5/7,5: 2,64 m < 3 m).

## 3. Prüfung zuerst (`test/k3-nebenspur.cjs`, eigene Geometrie aus `spurnetz.json`, LB26)
Ausgangswert am alten Kern: 0 von 10 (`art/karte3/ausbau-b/b1f-ausgangswert.txt`). Eigene Rechnung: Kasten als Sehne Nase–Heck über die Linie, Trennachsen-Probe mit 15 cm Spiel (wie der Zähler des Kerns); Engstellen aus eigener Abtastung aller Spurpaare (68 bei 12/4,4, 12/7,5, 7,5/7,5, 12/12 m).
- N1 Fall aus dem Ladetest (Wallring 101 und 97): 12 m auf Spur 1, 4,4 m auf Spur 0, Start 30 m vor der Engstelle (im Bogen davor, wenn nötig), Versatz −8 … +8 m – 0 Berührungen; ohne Regel mindestens 3 Fälle mit Berührung.
- N2 alle 68 Engstellen, Start 30 m davor – 0 Berührungen, beide kommen weiter.
- N3 der Vordere fährt wie allein (bis 0,05 m/s), der Hintere ist langsamer (Fälle mit klarer Rangfolge ≥ 2 m).
- N4 unberührt: Spuren ohne Engstelle (gerade, auch mit Weg über die Kreuzung, auch zwei 12-m-Wagen an der Kaistraße, deren Kästen sich erst in den Bögen berühren) und zwei 4,4-m-Wagen an den Engstellen fahren genau wie ohne Regel.
- N5 Langlauf Wallring (ein Drittel lange Wagen, 10 Spielminuten, drei Saaten): 0 Berührungen derselben Richtung, Durchsatz ≥ 85 % (gemessen 99–102 %).
- N6 Marken; fahren.js, Motor, Hauptspieldatei unverändert.
- N7 spät gesehen (Start 15 m davor): 0 Berührungen (stark bremsen erlaubt).
- N8 sanft: bei Start 30 m davor bremst keiner stärker als 3,5 m/s² (verkehr.js `kannHalten`: „komfortabel bremsen mit 3,5 m/s²“) bis 10 m hinter seiner Engstelle.
- N9 Anfahren aus dem Stand knapp hinter der Nase eines langsamen langen Wagens: 0 Berührungen.
- N10 gleiche Lage in den Bögen davor: in den ersten 0,3 s bremst genau der mit der höheren Nummer.
- Gegenproben `test/k3-nebenspur-mutationen.cjs` (21).

## 4. Was nicht
Keine Änderung an Spurnetz oder Generator (Karte 3, nicht Spur B; die Knicke wären dort zu glätten – Frage an den Projektinhaber), keine Breite je Modell, kein Fahrwerk, keine Kreuzung (dort gilt G13 aus B1c), **nicht die Gegenrichtung**.

## 5. Verlauf und Befund B1g
- Anlauf 1 (Halt vor der ersten Stelle, an der der eigene Kasten den jetzigen des anderen berührt): N1 noch 32 Berührungen – die Sehne schwenkt erst ein, wenn der lange Wagen am Knick ist, dann liegt die Stelle schon neben einem.
- Anlauf 2 (dem anderen folgen wie einem Vordermann, wenn sich die Kästen beim Weiterfahren berühren würden): Berührungen weg bis auf Einzelfälle, aber das IDM wollte sofort den vollen Abstand – Vollbremsungen mit 9 m/s² (N8).
- Anlauf 3 (so bremsen, wie es reicht; Vorausschau einen Schritt voraus, weil der andere im selben Schritt schon gefahren sein kann – gemessen an Richtung 116): grün.
- **Befund B1g (nicht behoben):** Dieselbe Sehne schneidet an Knicken auch über die Mitte in die Gegenrichtung. Abgetastet (Kästen des Kerns, je Kante beide Richtungen): 12/4,4 m an 119 Spurpaaren, 7,5/4,4 an 27, 12/12 an 316, sogar 5,2/5,2 an 26 (auch Wohnstraßen). Im Langlauf N5 zählt der Kern 25–39 solche Berührungen in 10 Spielminuten (Wallring, ein Drittel lange Wagen); in 50 Ladetests B1 kam keine vor. Ursache sind die scharfen Knicke der Spurlinien (drei Stützpunkte je Spur) – eigentlich Sache des Spurnetzes (Karte 3), nicht des Verkehrs.
