# Bauzettel B1f – Lange Wagen neben der Nachbarspur an Knicken (Spur B, Lauf 10)

Fassung 2, 29.11.2026, 11:5x, nach dem zweiten Prüfer (Fassung 1: 10:3x; Auftrag 2026-11-29-0918-ausbau-b; Prüflauf nach dem Schlussstand, ausbau-lauf-b.md Punkt 8 „neue Fehler beheben, nur mit Prüfung zuerst“). Kein neues Paket: Behebung eines Befunds im Verkehrskern (B1/B2).

## 0. Befund
Der Ladetest B1 (`k3-verkehr-b1-welt`) war in Lauf 9 einmal rot und in Lauf 10 in 50 Läufen 2-mal rot („Bus an der Ampel neben dem Nachbarbogen: 7 Zusammenstöße“). Die Mitschrift des Kerns (`art/karte3/ausbau-b/b10-b1-flackern.txt`) zeigt: nicht der Bus, sondern zwei Wagen der Blase nebeneinander auf den zwei Spuren des Wallrings, einer davon 12 m lang (seit B2 fährt der Sattelzug auf Haupt-, Sammel- und Schnellstraßen). Am Knick der Spur liegt der Kasten des langen Wagens als Sehne innen über der Linie und reicht in die Nachbarspur. Abgetastet: nur Paare mit einem Wagen über 6 m berühren sich (12/4,4 m an 8 Stellen, 7,5/7,5 an 16, 12/12 an 24; zwei Wagen bis 5,2 m nirgends).

## 1. Verbindungsplan
| Teil | womit verbunden | darf nie passieren | gemessen |
|---|---|---|---|
| `verkehr.js` `voraus0` (markiert AUSBAU-B B1f) | Nachbarspuren derselben Richtung (`N.richtungen[r].spuren`), `kasten`, `kastenBei`, `ueberlappen` | zwei Wagen nebeneinander berühren sich am Knick; beide warten aufeinander; ein Wagen ohne langen Nachbarn fährt anders als vorher | `test/k3-nebenspur.cjs` N1–N6 |
| Zähler `z.zusammenstoss` | Ladetest B1, k3-blase, k3-gesamt | – | Ladetest B1 30-mal unter Last |
| Bus (oepnv.js, 12 m), Bahn (strassenbahn.js, 18,1 m), Sattelzug (wagentypen.js) | dieselbe Regel für jeden Wagen über 6 m | – | Pflichtprüfungen (k3-oepnv, k3-strassenbahn, k3-taxi, k3-lieferwagen, k3-gesamt) |

## 2. Regel (Fassung 2, nach dem zweiten Prüfer; Wahl W59)
Auf einer Spur mit Nachbarspuren derselben Richtung – und schon im Bogen, der in eine solche Spur führt – sieht jeder Wagen die Wagen der Nachbarspuren, wenn einer der beiden länger als 6 m ist (`NB.lang_m`). Nachgeben muss, wer mit der Nase weiter hinten liegt: die eigene Lage auf der eigenen Spur, die des anderen umgerechnet wie beim Herübergleiten, im Bogen davor negativ. Die Lage des anderen ist die vom Beginn des Schritts (`V.nbVor`); sonst läge, wer in der Reihe zuerst fuhr, schon einen Schritt weiter. Bei gleicher Lage (bis 1 µm) gibt die höhere Nummer nach. Steht der Hintere (unter `NB.steh_v` = 0,5 m/s), gibt auch der Vordere nach. Stehen beide und wartet einer schon länger als seine Geduld (`STIL.geduld_s`, 15–35 s nach Fahrstil), fährt der, der länger wartet. Gleich lange heißt dabei bis 0,15 s Unterschied; dann fährt die kleinere Nummer, und er beachtet den anderen nicht mehr, bis sie auseinander sind. Das ist verkehr.md Regel 8: „stehen alle, fährt einer“ (Runde 2 des zweiten Prüfers).

Der Nachgebende rechnet bis `NB.zeit_s` = 4 s voraus (Schritt 0,1 s; er selbst einen Schritt voraus), ob sich die Kästen (rundum `NB.rand_m` = 0,12 m größer) berühren, solange seine Nase auf den Spuren dieser Richtung ist. Danach regelt die Kreuzung die Freigabe (G13). Dabei rechnet er mit mehreren Verläufen: er selbst bleibt gleich schnell, der andere bleibt gleich schnell oder bremst weiter so wie jetzt (`a.nbAcc`, die Beschleunigung des letzten Schritts). Trifft einer der Verläufe, bremst er mit der kleinsten Verzögerung in Stufen von 0,25 m/s² bis 9 m/s², mit der sich die Kästen bis 4 s nicht berühren; gesucht wird durch Halbieren. Der Vordere fährt sonst unverändert. Eingehängt an markierten Stellen: in `voraus` (`f.nbBrems`) und in der Beschleunigung.

Gestrichen nach Messung, weil es in keiner Prüfung, auch nicht mit Tempo 9 und 13,89 m/s bei 20–55 m Vorlauf, etwas änderte (lieber kein Code ohne rote Gegenprobe):
- Schnellerwerden und Weiterbremsen des Nachgebenden in der Vorausschau (dazu Befund 2)
- die Bögen in die und aus der Nachbarspur (dazu Befund 4)
- der seitliche Versatz (dazu Befund 5)
- das Heck über die Linien davor
- die Untergrenze 3 m/s im Bogen (dazu Befund 3: gemessen steht nie einer im Bogen – N2, N7)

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
Ausgangswert am alten Kern: siehe `art/karte3/ausbau-b/b1f-ausgangswert.txt` (`art/karte3/ausbau-b/b1f-ausgangswert.txt`). Die Prüfung rechnet selbst: Kasten als Sehne Nase–Heck über die Linie und Trennachsen-Probe mit 15 cm Spiel (wie der Zähler des Kerns – das Wagenmodell selbst ist gesetzt, Befund 8). Die Engstellen kommen aus einer eigenen Abtastung aller Spurpaare: 74 bei 12/4,4, 12/7,5, 7,5/7,5, 12/12 und 12/2,1 m. Die Straßenbahn mit 18,1 m fährt nur auf Gleisrichtungen, und dort gibt es keine Engstelle.

Startwerte: Tempo der Richtung aus dem Spurnetz (Wallring 13,89 m/s). Beide Wagen haben einen Weg aus der eigenen Spur über die Kreuzung (LB29). Liegt der Start vor dem Anfang der Spur, stehen sie im Bogen davor; die beiden Bögen kommen dann aus derselben Richtung.
- N1 Fall aus dem Ladetest (Wallring 101 und 97): Start 30 m vor der Engstelle, Versatz −8 … +8 m. Soll: 0 Berührungen; ohne Regel mindestens 3 Fälle mit Berührung.
- N2 alle Engstellen, Start 30 m davor: 0 Berührungen, beide kommen weiter, keiner steht im Bogen davor.
- N3 der Vordere fährt wie allein, der Hintere ist langsamer.
- N4 unberührt bis 15 m vor dem Ende der Spur: Spuren ohne Engstelle, auch mit Weg, und zwei 4,4-m-Wagen.
- N5 Langlauf Wallring: 0 Berührungen derselben Richtung, Durchsatz mindestens 85 %, niemand steht länger als 45 s.
- N6 Marken.
- N7 Start 15 m davor: 0 Berührungen, keiner steht im Bogen davor.
- N8 sanft, Start 40 m davor: höchstens 3,5 m/s² oder so stark, wie der andere selbst bremst, plus 0,5 (W60).
- N9 Anfahren aus dem Stand.
- N10 gleiche Lage (die Nase des zweiten auf die des ersten umgerechnet): genau einer bremst.
- N11 der lange Wagen steht in der Engstelle (15 s, kürzer als die kleinste Geduld).
- N12 Spurwechsel neben einen langen Wagen (Regressionsprüfung; ohne Regel berühren sie sich hier auch nicht).
- N13 Bus (typ) statt Sattelzug.
- N14 beide stehen nebeneinander: nach Regel 8 fährt einer, alle kommen weiter, nicht mehr Berührung als ohne Regel.
- N10 dazu: Nr. 1 liegt 0,5 m hinten – dann bremst Nr. 1.
- Gegenproben `test/k3-nebenspur-mutationen.cjs` (28).

## 4. Was nicht
Keine Änderung an Spurnetz oder Generator (Karte 3, nicht Spur B; die Knicke wären dort zu glätten – Frage an den Projektinhaber), keine Breite je Modell, kein Fahrwerk, keine Kreuzung (dort gilt G13 aus B1c), **nicht die Gegenrichtung**.

## 5. Verlauf und Befund B1g
- Anlauf 1 (Halt vor der ersten Stelle, an der der eigene Kasten den jetzigen des anderen berührt): N1 noch 32 Berührungen – die Sehne schwenkt erst ein, wenn der lange Wagen am Knick ist, dann liegt die Stelle schon neben einem.
- Anlauf 2 (dem anderen folgen wie einem Vordermann, wenn sich die Kästen beim Weiterfahren berühren würden): Berührungen weg bis auf Einzelfälle, aber das IDM wollte sofort den vollen Abstand – Vollbremsungen mit 9 m/s² (N8).
- Anlauf 3 (so bremsen, wie es reicht; Vorausschau einen Schritt voraus, weil der andere im selben Schritt schon gefahren sein kann – gemessen an Richtung 116): grün mit 9 m/s Starttempo.
- Zweiter Prüfer (13 Befunde, 5 Fehlervarianten grün; `art/karte3/ausbau-b/b1f-zweiter-pruefer.md`). Mit dem Tempo der Richtung und mit Weg wurden die Lücken sichtbar. Fassung 2 nimmt dazu: mehrere Verläufe beider Wagen und deren Bremsen (LB30), den stehenden Hinteren (Fehlervariante V2) und den Gleichstand bis 1 µm. Was davon versucht wurde und nichts änderte, ist in Abschnitt 2 gestrichen. Die Prüfung hat jetzt Spurtempo, einen Weg über die Kreuzung, das Paar 12/2,1 m, einen Bus (typ), einen stehenden langen Wagen, Spurwechsel und die Stehzeit im Langlauf. Nicht behoben, weil gleichwertig oder nicht in diesem Kern:
  - V1 (Spurwechsel ausgenommen): Der Spurwechsel des Kerns wartet selbst (N12, 36 Fälle, auch ohne Regel 0 Berührungen).
  - V4 (über 13 m): Die Bahn fährt nicht an Engstellen.
  - V7 (echter Kasten bei t = 0): Der Kasten des anderen bei t = 0 ist der echte (kasten); ohne Heck über die Linien wäre er sonst anders – gleichwertig in allen Prüfungen.
  - Befund 6 (`oepnv.js` setzt den Bus ohne Länge): fremder Kern, nicht gemessen – Frage an den Projektinhaber.
  - Befund 8 (gleiches Wagenmodell): gesetzt, der Motor zeichnet denselben Kasten.
- Zweiter Prüfer, Runde 2 (`art/karte3/ausbau-b/b1f-zweiter-pruefer-2.md`): Neu war gegenseitiges Warten für immer, wenn beide stehen (58 von 337 Fällen); behoben mit Regel 8. Die Fehlervariante W3 (Gleichstand bis 1 m) blieb grün; jetzt fängt sie N10, und dabei kam die Lage vor dem Schritt hinzu. W5 ist gleichwertig.
- **Befund B1g (nicht behoben):** Dieselbe Sehne schneidet an Knicken auch über die Mitte in die Gegenrichtung. Abgetastet (Kästen des Kerns, je Kante beide Richtungen): 12/4,4 m an 119 Spurpaaren, 7,5/4,4 an 27, 12/12 an 316, sogar 5,2/5,2 an 26 (auch Wohnstraßen). Im Langlauf N5 zählt der Kern 25–39 solche Berührungen in 10 Spielminuten (Wallring, ein Drittel lange Wagen); in 50 Ladetests B1 kam keine vor. Ursache sind die scharfen Knicke der Spurlinien (drei Stützpunkte je Spur) – eigentlich Sache des Spurnetzes (Karte 3), nicht des Verkehrs.
