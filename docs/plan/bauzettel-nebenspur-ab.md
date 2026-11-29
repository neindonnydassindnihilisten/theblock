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

## 2. Regel
Auf einer Spur mit Nachbarspuren derselben Richtung prüft jeder Wagen die Wagen der Nachbarspuren, wenn einer der beiden länger als 6 m ist (`NB.lang_m`). Wer mit der Nase weiter hinten liegt (Lage der Nase umgerechnet auf die eigene Spur, wie beim Herübergleiten; gleich: die höhere Nummer), gibt nach: Er tastet seinen Weg bis `NB.sicht_m` = 20 m voraus in Schritten von 0,5 m ab und hält vor der ersten Stelle, an der sein Kasten (rundum `NB.rand_m` = 0,12 m größer) den Kasten des anderen berührt – wie vor einem Vordermann mit dessen Tempo. Der Vordere fährt unverändert.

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
- N1 Fall aus dem Ladetest: 12 m auf S101_1 und S97_1, 4,4 m daneben, Versatz −8 … +8 m, beide 9 m/s – 0 Berührungen (eigene Rechnung der Kästen); Fall nicht leer: ohne Regel berühren sich mindestens 3 Versätze.
- N2 Alle Engstellen der Stadt (eigene Abtastung, Längen 12/4,4, 12/7,5, 7,5/7,5, 12/12): Paar am schlechtesten Versatz, 30 s – 0 Berührungen, beide kommen mindestens 30 m weiter (kein gegenseitiges Warten).
- N3 Der Hintere gibt nach: der Vordere fährt wie allein (Tempo gleich bis 0,05 m/s), der Hintere ist langsamer.
- N4 Unberührt: auf geraden Stücken und bei zwei kurzen Wagen fährt jeder Wagen genau wie ohne Regel (`NB.lang_m` = ∞).
- N5 Langlauf: Wallring mit Zufallsverkehr (ein Drittel lange Wagen), 10 Spielminuten, drei Saaten – 0 Berührungen zwischen Nachbarspuren, Durchsatz mindestens 85 % von ohne Regel.
- N6 Stand: `verkehr.js` trägt die Regel nur an markierten Stellen; `fahren.js`, Motor unverändert.
- Gegenproben `test/k3-nebenspur-mutationen.cjs`: Regel aus, Vordere gibt nach, Vorausschau 2 m, Rand 1 m, nur wenn ich selbst lang bin, Vordermann-Tempo 0, keine Rangfolge bei gleicher Lage.

## 4. Was nicht
Keine Änderung an Spurnetz oder Generator (Karte 3, nicht Spur B; die Knicke wären dort zu glätten – Frage an den Projektinhaber), keine Breite je Modell, kein Fahrwerk, keine Bögen (dort gilt G13 aus B1c).
