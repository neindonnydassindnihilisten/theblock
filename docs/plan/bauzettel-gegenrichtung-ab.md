# Bauzettel B1g – Lange Wagen und die Gegenrichtung an Knicken (Spur B, Lauf 11)

Fassung 2, 29.11.2026, 17:2x, nach dem zweiten Prüfer und den Gegenproben (Fassung 1: 15:5x; Auftrag 2026-11-29-1522-ausbau-b). Antwort des Projektinhabers (29.11., 13:5x) auf die Frage B1g im Kurzstand: Auswahl „B: Verkehr gibt nach“ – „B baut heute noch ein, dass ein Wagen wartet, wenn die Gegenrichtung am Knick geschnitten würde (langer Wagen wartet nach StVO § 6).“ Das Spurnetz der Karte (`tools/karte3/spurnetz3.py`, `art/karte3/spurnetz.json`) bleibt unverändert.

## 0. Befund (nachgemessen in Lauf 11)
- Am Knick einer Spurlinie liegt der Kasten eines langen Wagens als Sehne innen über der Linie. Ist der Knick für ihn eine Linkskurve, reicht die Sehne über die Mitte in die Gegenspur.
- Eigene Abtastung (`art/karte3/ausbau-b/b1g-abtastung.txt`, Kästen wie der Zähler des Kerns, 15 cm Spiel, je Kante beide Richtungen, ohne einspurige Gassen): 12/4,4 m an **93 Spurpaaren** (77 Straßen), 12/12 m an 290, 12/2,1 an 4, 8,5/4,4 an 3, 7,5/4,4 an 1, 6,2/4,4 und 5,2/5,2 und 4,8/4,8 an **keinem**. Auf Straßen, auf denen Wagen über 6 m fahren (Haupt-, Sammel-, Schnellstraßen; W62): **25 Engstellen**.
- **Berichtigung des Befunds aus Lauf 10:** „5,2/5,2 m an 26 Spurpaaren“ und 26 der „119“ Paare 12/4,4 waren die **26 einspurigen Gassen** (beide Richtungen auf derselben Linie). Dort regelt schon `gasseFrei` (G10/G11); das ist kein Knick (LB34).
- Wer ragt: in allen 93 Paaren 12/4,4 nur der lange Wagen (Punkte der Längsseiten alle 0,5 m, bis 2,5 m über die Mitte; an den Ecken allein sieht man es nicht – LB33).
- Ausgangswert am alten Kern: Langlauf G5 (Wallring, beide Richtungen, ein Drittel lange Wagen, 10 Spielminuten) Zähler des Kerns Gegenrichtung **31 / 31 / 45** (Saaten 301–303), mit nur einer Richtung (k3-nebenspur N5) 18 / 39 / 30 (`b1g-n5-alter-kern.txt`); Prüfung am alten Kern `b1g-ausgangswert.txt`.

## 1. Verbindungsplan
| Teil | womit verbunden | darf nie passieren | gemessen |
|---|---|---|---|
| `verkehr.js` `gegenspur(a)`, `ggLage`, `ggZone`, `abstLinie`, `GG` (markiert AUSBAU-B B1g); in `voraus` (`f.ggBrems`), in der Beschleunigung (`acc`, `a.ggWarte`) | Gegenrichtung derselben Kante (`this.gegen`), `kastenAuf`, `kasten`, `bahn`, `ueberlappen`, `groesser` (NB.rand_m), `kannHalten`, `STIL` (Geduld, Anfahren), `nbVor` | Kästen berühren sich am Knick über die Mitte; der Gegenverkehr bremst für einen langen Wagen, der noch halten konnte; einer hängt für immer; ein Wagen ohne Knick oder ohne Gegenverkehr fährt anders | `test/k3-gegenrichtung.cjs` G1–G19 |
| B3a `vorbeiSchritt` (markiert B1g) | Wartende vor dem Knick (`x.ggWarte`) | ein Pkw wechselt neben den wartenden Sattelzug in dessen Sehne | G18 |
| B1f `nebenspur` | unverändert seit Lauf 10 (Mitnahmen aus Fassung 1 gestrichen – ohne messbaren Nutzen) | B1f-Prüfungen ändern sich | `k3-nebenspur` ohne Gegenproben |
| Zähler `z.zusammenstoss` | Ladetests B1, B1f, B1g, k3-blase, k3-gesamt | – | Pflichtprüfungen, Ladetests |

## 2. Regel (Fassung 2, Wahl W61 Fassung 2)
1. **Zone.** Je Spur einer Richtung mit Gegenrichtung (nicht einspurig) und Wagenlänge: die Lagen der Nase, in denen ein Punkt der Längsseiten des Kastens näher an einer Gegenspur liegt als an der eigenen Linie. Reicht die Zone bis ans Spurende, gilt sie, bis das Heck aus der Spur ist (der Wagen im Bogen hinaus wird noch zu dieser Spur gerechnet und vom Gegenverkehr gesehen).
2. **Wer ragen würde, hält vor dem Knick.** Vorausschau bis 10 s in 0,1 s, ob sich die Kästen (rundum 0,12 m größer) berühren, solange einer in seiner Zone ist. Verläufe: der eigene Wagen gleich schnell, anfahrend, weiter bremsend wie jetzt; der andere gleich schnell, weiter bremsend, schneller. Trifft einer: Halt 1 m vor der Zone – er fährt weiter, solange er dort mit 2,5 m/s² stehen kann, dann bremst er genau dafür und lässt erst los, wenn 0,5 s lang keine Berührung mehr droht. StVO § 6.
3. **Der Gegenverkehr hat Vorrang** – außer der lange Wagen ist schon drin oder kann nicht mehr mit 3,5 m/s² halten (`kannHalten`): dann gibt der Gegenverkehr nach (StVO § 1 Abs. 2), mit der kleinsten Bremsstufe, die reicht, und erst, wenn sie 2,5 m/s² erreicht; er rechnet dabei mit einem anderen, der auf 2 m/s abbremst und durchkriecht, und einen Schritt voraus.
4. **Zwei lange Wagen** (beide haben eine Zone vor sich, beide noch haltefähig oder beide drin): der längere wartet, gleich lang die höhere Nummer.
5. **In einen stehenden Wagen fährt keiner**, auch wer drin ist oder drängt.
6. **Regel 8.** Wartet einer wegen dieser Regel länger als die Geduld seines Fahrstils (15/25/35 s) und muss der fahrende Gegenverkehr dafür höchstens mit 2,5 m/s² bremsen, „drängt“ er und gilt bis aus seiner Zone als drin. Stehen beide, fährt nach der Geduld der länger Wartende (nie beide), aber nicht in einen, der aus eigenem Grund in seinem Weg steht. Das Warten klingt ab, wenn der Grund wegfällt.
7. **B3a:** an einem Wagen, der auf die Gegenrichtung wartet, fährt keiner vorbei (wie an einer Ampel).

## Quellen
- **StVO § 6 Satz 1** (Vorbeifahren), Fassung vor dem 01.09.2009, also auch 1996 (buzer.de weist für § 6 zwischen 1970 und 2009 keine Änderung aus – Schluss, keine Angabe der Quelle): „Wer an einem haltenden Fahrzeug, einer Absperrung oder einem sonstigen Hindernis auf der Fahrbahn links vorbeifahren will, muß entgegenkommende Fahrzeuge durchfahren lassen.“ (https://www.buzer.de/gesetz/5849/al20337-0.htm, gelesen 29.11.2026). Heute: „Wer an einer Fahrbahnverengung, einem Hindernis auf der Fahrbahn oder einem haltenden Fahrzeug links vorbeifahren will, muss entgegenkommende Fahrzeuge durchfahren lassen.“ (https://www.buzer.de/6_StVO.htm, gelesen 29.11.2026). Übertragung auf das Ausschwenken am Knick ist eine Annahme (zweiter Prüfer, Befund 3.1) nach dem Wunsch des Projektinhabers.
- StVO § 1 Abs. 2 – aus dem Wissen; daraus Punkte 3 und 5.
- `docs/plan/re3-studie.md` 5.1 (gelesen 29.11.): GTA 3 „15 Sekunden Gegenüberstehen (einer darf ausweichen)“ – Vorbild für Punkt 6 (für zwei Stehende; das Drängen gegen fahrenden Gegenverkehr trägt sie nicht, Befund 2.2); 5.4: bewegte Rechtecke.
- `docs/plan/verkehr.md` Regel 8, 12, 18; `kannHalten` (3,5 m/s², Kern); B1f (`nebenspur`, `NB`).
- Messungen: `b1g-abtastung.txt`, `b1g-n5-alter-kern.txt`, `b1g-ausgangswert.txt`, `b1g-test.txt`, `b1g-welt.txt`, `b1g-zweiter-pruefer.md`.

## Annahmen (vor dem Bau an den Daten geprüft)
- A1: Die Gegenrichtung ist die andere Richtung derselben Kante (`this.gegen`; 596 Kanten mit zwei Richtungen ohne einspurige).
- A2: Auf geraden Stücken ragt kein Wagen über die Mitte (kleinster Abstand der Gegenspuren 2,52 m, breitester Wagen 2,4 m; G4 misst, dass die Regel dort nichts ändert).
- A3: In jedem der 93 Paare 12/4,4 ragt nur der lange Wagen (Abtastung).
- A4: Einspurige Gassen regelt `gasseFrei`; auf einer gemeinsamen Linie gibt es ohnehin keine Zone.
- A5: Wagen über 6 m fahren nur auf Haupt-, Sammel- und Schnellstraßen (`LANG_KL`, Verbot aus B2; Buslinien gezählt: nur haupt und sammel) – W62.

## 3. Prüfung (`test/k3-gegenrichtung.cjs`, eigene Geometrie, LB26)
G1 Wallring 12/4,4 m · G2 alle 25 Engstellen (unter 12 m mit fünf Versätzen) · G3 Vorrang · G4 unberührt (gerade Kanten, Pkw gegen Pkw, ohne Gegenverkehr) · G5 Langlauf Wallring Gegenrichtung, Durchsatz, Stehen · G6 Stand der Dateien · G7 spät (der Gegenverkehr gibt nach) · G8 sanft · G9 Anfahren aus dem Stand · G10 Kolonne · G11 stehender Gegenverkehr, alle drei Fahrstile · G12 zwei lange Wagen (auch Bremsen mit 60 m Vorlauf) · G13 Bus · G14 beide stehen (Regel 8, nicht vor der Geduld) · G15 Langlauf derselben Richtung (B1f) · G16 anfahrender Gegenverkehr · G17 wer drin ist, fährt nicht in einen Stehenden · G18 kein Vorbeifahren am Wartenden (B3a) · G19 Drängen nach der Geduld. Gegenproben `test/k3-gegenrichtung-mutationen.cjs` (41; was schon am unveränderten Kern rot ist, zählt nicht). Ladetest `test/k3-gegenrichtung-welt.cjs` (Wallring-Knicke 97/96, 101/100, 117/116).

## 4. Was nicht
Kein Glätten der Knicke im Spurnetz, keine Breite je Modell, kein Sattelzug mit Knick (Befund 1.4: echter Sattelzug bis 16,5 m), kein Fahrwerk, nicht die Kreuzung (G13 aus B1c), nicht die einspurigen Gassen, nicht der Spieler (fahren.js gesperrt).

## 5. Verlauf, zweiter Prüfer und offene Befunde
- Fassung 1 (15:5x–16:3x): Zone, Halten, Vorrang, „fest“, Regel 8, Drängen; dazu Mitnahmen in B1f (Anfahren eines stehenden langen Wagens, nie beide frei, nicht gegen einen B1g-Wartenden) und B3a. Prüfung 13/14 (G5 rot), Gegenproben 17 von 36 rot.
- Zweiter Prüfer (`b1g-zweiter-pruefer.md`, 26 Befunde, 5 Fehlervarianten grün). Behandelt in Fassung 2:
  - 2.5 Spurende: Zone bis das Heck heraus ist, Wagen im Bogen hinaus zählt zur Spur davor und wird gesehen (Gegenproben M40, M43, M44).
  - 2.6 Warten bleibt stehen: klingt jetzt ab (M41).
  - 2.3 / Variante C: Regel 8 nicht gegen einen, der aus eigenem Grund im Weg steht, nicht gegen fahrenden Gegenverkehr (M39, M42; G11 mit allen Fahrstilen).
  - 4.2: G1/G2 zählen alle Zusammenstöße der beiden, auch in Bögen; 4.4: Fahrstile in G11, mehr Versätze in G2; 4.6: G8 nennt nur Bremsen über dem ohne Regel; 4.7: G5 geteilt in G5 (Gegenrichtung) und G15 (derselben Richtung), dazu eigene Szenen für Drängen (G19), B3a (G18), Stehende (G17), anfahrenden Gegenverkehr (G16); Varianten A, B, E als Gegenproben M37, M38, M41.
  - 1.3: verlängerte Linien gestrichen (änderten nichts, M12); Mitnahmen in B1f gestrichen (Langlauf mit und ohne: je 3 Berührungen in 6 × 10 Spielminuten).
  - Nicht geändert, als Frage an den Projektinhaber: 2.1/3.2 „fest“ (der Gegenverkehr gibt nach, wenn der lange Wagen schon drin ist oder nicht mehr halten kann – sonst führe er in ihn hinein), 2.2 Drängen nach der Geduld (sonst warten lange Wagen im dichten Gegenverkehr ohne Ende), 3.3 der längere wartet, 1.5 Zahlen ohne Quelle, 4.1 Berührungen beim Lösen nach Regel 8.
- Weitere Messbefunde beim Bau (Fassung 2): sanftes Nachgeben machte „fest“ (LB36) – jetzt Halten mit 2,5 m/s² und Nachlauf; wer nachgab, blieb in der Sehne stehen – Kriechen und ein Schritt voraus; der Gegenverkehr wartete an der Kreuzung schon ohne Regel – Vergleich mit „ohne Regel“ (LB35).
- Behoben nach Messung (Fassung 2, 17:xx–18:3x): Regel 8 nicht gegen einen, der aus eigenem Grund steht (Patt bei 802, `blockiert`); wer hält, hält weiter (ggHalt) und lässt erst nach 0,5 s los (los_n); sanftes Ende des Haltens unter 1 m/s (kein Ruck mit 9 m/s² beim letzten Zehntel); der Wartende rechnet mit seinem eigenen Bremsen und dem Halt an der Linie vor ihm; Gegenverkehr auf der Spur vor dem Bogen wird gesehen. Zurückgenommen, weil gemessen ohne Wirkung: Kurvenprofil, halbes Anfahren, „weiter bremsen“ des Gegenverkehrs (M8), Vorausschau 6 s in B1f, Auslauf 0,7 m (schlechter).
- **Stand am Ende (`b1g-test.txt`, 18:42): 19 von 19 grün.** G5 Langlauf Wallring (6 Richtungen, drei Saaten, 10 Spielminuten): Gegenrichtung 0/0/0 (ohne Regel 31/31/45), derselben Richtung 0 (G15), Durchsatz 89–93 % von ohne Regel, längstes Stehen unter 45 s. Gegenproben: siehe `b1g-test.txt` (Liste in `test/k3-gegenrichtung-mutationen.cjs`, gestrichene mit Grund im Kopf).
- **Offen (Fragen an den Projektinhaber, Kurzstand Abschnitt 6):** „fest“ und Drängen (2.1/2.2), der längere wartet (3.3), Zahlen ohne Quelle (1.5), Berührungen beim Lösen nach Regel 8 (4.1, im Langlauf jetzt 0), Schutz am Spurende auf Karte 3 nicht messbar (2.5), Wohnstraßen nicht geprüft (dort fährt kein Wagen über 6 m).
