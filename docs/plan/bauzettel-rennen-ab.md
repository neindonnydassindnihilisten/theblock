# Bauzettel B9 „Straßenrennen bei Nacht“ (Spur B, Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b)

Fassung 1, 29.11.2026, 07:5x. Alle Zahlen und Regeln: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W55–W58 in `wahlen-b.md`). Namen, Treffpunkte, Fans und Aussehen: Platzhalter. Kein Code aus dem alten Spiel (dort nur Logik und Zahlen gelesen: Rennen-Modul).

Maßstab (ausbau-1127.md): „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Vorbild: das alte Spiel (erfahrungen.md 12; Rennen-Modul: Treffpunkte, Strecke am Straßennetz als Runde oder hin und zurück, Tore alle 18 Felder, drei Gegner mit 0,9 / 0,955 / 1,01 der Spitze, „verfahren“ ab 90 Feldern, Sieg = doppelter Einsatz). GTA: Straßenrennen als Nebenbeschäftigung mit Kontrollpunkten (San Andreas, Vice City).

## 1. Verbindungsplan
| Verbindung | Womit | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Rennen ↔ Spurnetz | Strecke = Folge von Spuren und Bögen des Verkehrs (`V.seg`, `raus`, `nach`) | Strecke durch Häuser, über Gehwege, gegen die Fahrtrichtung, mit Sprüngen | R3 |
| Rennen ↔ Geld | `bezahle('npc:rennszene', …)` (Einsatz, Bargeld, schwarz zuerst); die Einsätze der Gegner kommen über die Quelle `auswaerts`, der Rest der Kasse geht über die Senke `auswaerts` (Fassung 2) | Geld entsteht oder vergeht außer über `auswaerts`; Gewinn ohne Sieg; Einsatz ohne Rennen | R2, R6 |
| Rennen ↔ Verkehr | `V.gesperrt` (Richtungen der Strecke): die Blase setzt dort keine neuen Wagen; beim Start nimmt der Kern ungesehene Wagen des Zufallsverkehrs von der Strecke (verkehr.js, eine markierte Stelle) | Wagen verschwinden im Blick; Bus, Bahn, Taxi, Polizei werden entfernt; die Sperre bleibt nach dem Rennen | R8 |
| Rennen ↔ Uhr | nachts 21–6 Uhr (wie Polizei I `nacht_von`/`nacht_bis`) | Rennen bei Tag | R1, R2 |
| Rennen ↔ Polizei I | in der Fahndung kein Start; das Rennen selbst ist keine Tat (1996 Ordnungswidrigkeit, § 29 Abs. 1 StVO; Straftat erst seit 2017, § 315d StGB) – zu schnell fahren meldet B4 wie sonst | Rennen als Tat mit Fahndung | R2 |
| Rennen ↔ Schaden (B7), Autoklau/Autohändler (B6/B8) | Abbruch, wenn der eigene Wagen kaputt ist; jeder Wagen, in dem man sitzt (geklaut, gekauft) | Rennen läuft ohne Wagen weiter | R7 |

## 2. Was, was nicht, Grenzen, woran fertig
- **Treffpunkte:** drei an Hauptstraßen, mindestens 400 m auseinander, fest aus den Daten (welt3.py), nur nachts aktiv. **Tuningtreffen:** nachts, ohne Rennen, stehen an jedem Treffpunkt bis 6 aufgemotzte Wagen (Platzhalter) auf freien Bordsteinplätzen bis 40 m.
- **Start:** im Wagen, stehend (unter 1 m/s), bis 15 m vom Treffpunkt, nachts, ohne Fahndung, frei (kein Gewahrsam, kein Fahrgast), Einsatz 500 DM (preise.json `rennen`) vom Bargeld, Schwarzgeld zuerst. Countdown 3 s.
- **Strecke:** jedes Mal neu (eigener Zufallsstrang, je Rennen weiter gewürfelt) entlang des Spurnetzes ab dem Treffpunkt: geradeaus bevorzugt (62 %), ab drei Vierteln der Mindestlänge zurück zum Start (80 % der nächste Bogen zum Start); Runde, wenn nach mindestens 600 m der Start bis 40 m erreicht ist, höchstens 1 620 m; sonst Sprint (Ziel am Ende). Tore alle 54 m (18 Felder × 3 m), das letzte im Ziel. Tor erreicht bis 12 m.
- **Gegner:** drei, auf der Strecke (nicht als Wagen im Verkehr): Spitze 30 m/s × 0,9 / 0,955 / 1,01 (alt), anfahren 3,5 m/s², bremsen 7 m/s², in Kurven höchstens √(7 m/s² · r), rechtzeitig gebremst; Start 2,4 m + 1,6 m je Platz hinter der Linie.
- **Platz:** wie im alten Spiel – mehr Tore vorn, bei Gleichstand näher am nächsten Tor. **Ende:** Spieler im Ziel: Platz 1 = gewonnen, 1 000 DM Schwarzgeld (doppelter Einsatz); sonst verloren. **Abbruch** (verloren): mehr als 270 m vom nächsten Tor (verfahren), ausgestiegen, Wagen kaputt.
- **Fans und Absperrautos:** alle 21 m beidseits 7 m neben der Strecke (Hälfte mit Absperrauto) als Lage für die Probe (Platzhalter-Kästchen); keine Figuren.
- **Nicht:** Gegner als Körper (kein Rammen, Platzhalter), Fans als Läufer, Stimmen und Sprüche, Rennen gegen benannte Leute, Wetten der Zuschauer, Polizei-Razzia, Fahrwerte im Motor (fahren.js gesperrt), Kreuzungsverkehr anhalten (nur keine neuen Wagen auf der Strecke).
- **Fertig, wenn:** Prüfung `test/k3-rennen.cjs` R1–R12 grün mit allen Gegenproben rot, Ladetest `test/k3-rennen-welt.cjs` ok mit Gegenprobe rot, Sprungpunkt in „Neu zum Testen“, zweiter Prüfer behoben, Pflichtprüfungen nach der Änderung an verkehr.js wie vorher, Hauptspieldatei byte-gleich.

## 3. Was unbemerkt falsch sein kann, und womit gemessen (Prüfung zuerst)
| Nr. | Prüfung | Soll |
|---|---|---|
| R1 | Treffpunkte | 3, auf einer Hauptstraße (Spurmitte bis 1 m), ≥ 400 m auseinander; aktiv 21–6 Uhr, sonst nicht |
| R2 | Start | nachts, im Wagen, stehend, bis 15 m: ja; tags, ab 5 Uhr, zu Fuß, fährt, 16 m, Fahndung, Gewahrsam, beim Lackierer, Wagen kaputt, unter 500 DM, läuft schon: nein (Geld unverändert, nichts gewürfelt); 500 DM schwarz zuerst an die Szene, dazu 3 × 500 der Gegner über `auswaerts`; Wagen an der Startlinie |
| R3 | Strecke | jedes Stück folgt dem Spurnetz (Spur → Bogen → Spur, Punkte auf den Linien), Länge 600–1 620 m, Runde schließt bis 40 m oder Sprint; Tore alle 54 m (± 5 m), letztes im Ziel; zweites Rennen am selben Platz: andere Strecke; gleiche Saat: gleiche Strecke |
| R4 | Gegner | 3; fahren die Strecke ab; nie über ihre Spitze; in jeder Kurve höchstens √(7 · r) + 0,5; brauchen für die Strecke Länge/Spitze ≤ Zeit ≤ 3 × Länge/Spitze; der schnellste kommt zuerst an |
| R5 | Tore | nur in der Reihe; ein ausgelassenes zählt nicht; bis 12 m ja, 13 m nein |
| R6 | Sieg und Niederlage | vor den Gegnern im Ziel: Platz 1, +1 000 DM Schwarzgeld, der Rest der Kasse (1 000) geht über `auswaerts`; knapp hinter einem Gegner: Platz 2, nichts; alle Gegner im Ziel: aus, Platz 4; keine Fahndung |
| R7 | Abbruch | 280 m vom nächsten Tor: verloren (verfahren); ausgestiegen; Wagen 0 %: verloren; danach keine Sperre, keine Gegner |
| R8 | Verkehr | beim Start: ungesehene Wagen des Zufallsverkehrs auf der Strecke fort, gesehene bleiben, Bus/Taxi/Polizei bleiben; während des Rennens 0 neue Wagen auf der Strecke (60 s gezählt), daneben wie sonst; nach dem Rennen wieder |
| R9 | Szene | nachts ohne Rennen: bis 6 Wagen am Treffpunkt auf freien Bordsteinplätzen bis 40 m (dort gesperrt); tags keine; Fans: alle 21 m, 7 m neben der Strecke |
| R10 | Gleichlauf | ohne Rennen: Prüfsumme mit Kern = ohne Kern; zwei Läufe mit Rennen gleich; Rennen in der Prüfsumme |
| R11 | Langlauf | 3 Saaten: Spieler fährt die Strecke mit 20 m/s ab: Ende im Ziel, Gegner im Ziel, keine Zahl NaN, Sperre danach leer |
| R12 | Unberührt | fahren.js, Motor, npc.js, polizei*.js, geld.js unverändert; verkehr.js, autoklau.js, schaden.js, autohaendler.js wie `test/k3-stand-b.json` |

Ausgangswert vor dem Kern: 0 von 12 (`art/karte3/ausbau-b/b9-ausgangswert.txt`). Gegenproben: `test/k3-rennen-mutationen.cjs`, je Regel und Zahl eine.

## Quellen
- `erfahrungen.md` 12 (Stand 26.11.): „Straßenrennen bei Nacht [W]: drei Treffpunkte, nur nachts sichtbar; Einsatz, Sieg zahlt doppelt; Strecke jedes Mal neu entlang des Straßennetzes; statt Stadtverkehr stehen Fans und Absperrautos am Rand; drei Gegner. Tuningtreffen: dieselben Plätze sind nachts auch ohne Rennen belebt (aufgemotzte Wagen im Kreis, Leute).“
- `daten/preise.json` (Stand 12.11.): `rennen` 500 („Einsatz beim Straßenrennen, Sieg zahlt das Doppelte“).
- Rennen-Modul des alten Spiels (nur gelesen): Tore alle 18 Felder, Mindestlänge 170 Felder, höchstens 540, geradeaus 62 %, ab ¾ zurück zum Start (80 %), Runde bis 14 Felder, sonst hin und zurück; Tor bis 5,5 Felder (Gegner 6), verfahren ab 90 Feldern; Gegner 3 × (0,9 + 0,055·i); Fans alle 7 Wegpunkte beidseits, Hälfte mit Absperrauto; Start nicht in der Fahndung.
- `verkehr.md` Regel 4 (Stand 18.11.): „Kurventempo aus dem Radius, rechtzeitig vorher gebremst.“ `re3-studie.md` 18 (Fahrwerte): Haftung 0,58–1,1, als Reibwert gelesen 5,7–10,8 m/s²; gewählt 7 m/s² (≈ 0,7 g, ein Pkw auf trockenem Asphalt nahe der Haftgrenze) × Kraft des Fahrers – eine Annahme, keine Ableitung.
- Rechtslage 1996: § 29 Abs. 1 StVO „Rennen mit Kraftfahrzeugen sind verboten“ – Ordnungswidrigkeit (§ 49 StVO mit § 24 StVG: Bußgeld, Fahrverbot nach § 25 StVG); Straftat nur bei konkreter Gefahr (§ 315c StGB) oder bei Unfällen mit Verletzten oder Toten; ein eigener Straftatbestand erst seit 13.10.2017 (§ 315d StGB; Gesetzgebung 2017, BT-Drucksachen 18/12936 und 18/12964 – Nummern aus der Suche, Wortlaut nicht gelesen).
- `polizei.js` (Polizei I): Nacht 21–6 Uhr (`nacht_von`, `nacht_bis`).
- Zahlen ohne Quelle: Spitze 30 m/s, Anfahren 3,5 m/s², Bremsen 7 m/s², 15 m, 12 m (Tor; alt 5,5 Felder = 16,5 m, Straße schmaler), 40 m, 400 m, 7 m neben der Strecke, 6 Wagen am Treffpunkt.

## Annahmen (vor dem Bau an den Daten geprüft, 29.11., 08:0x)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | Es gibt genug Hauptstraßen für drei Treffpunkte 400 m auseinander | `spurnetz.json` richtungen nach `kl` | 246 Richtungen `haupt`, 8 `schnell` – über die ganze Karte |
| A2 | Das Spurnetz ist ein Graph Spur → Bogen → Spur | gelesen `verkehr.js` 83–85 | stimmt: Spur `raus` = Bögen, Bogen `nach` = Spur |
| A3 | Die Blase setzt neue Wagen an zufälligen Spurpunkten (`this.spuren`) außer Sicht; eine Sperre je Richtung genügt | gelesen `verkehr.js` 775–800 | stimmt → eine Zeile (markiert) |
| A4 | `buche_schwarz` bucht Schwarzgeld von einem Topf auf einen anderen | gelesen `geld.js` 110 (vor dem Kern, 07:5x) | stimmt: Teile schwarz zuerst, am Ziel immer Schwarzgeld, nie aufs Konto |

## Fassung 2 – nach dem zweiten Prüfer (29.11.2026, 08:3x–08:4x; Bericht `art/karte3/ausbau-b/b9-zweiter-pruefer.md`, 18 Befunde, 21 Fehlervarianten)
Geändert (entschieden nach Vorschlag, 27.–29.11., kippbar; Wahlen W55–W58 Fassung 2):
- **Kurvenradius** als Umkreis durch drei Punkte (±10 m); vorher doppelt so groß (14 statt 7 m/s²). Die Prüfung rechnet ihn unabhängig (Mittelsenkrechten) und prüft den Kern an Kreisen mit 10/20/50 m (Befund 1).
- **Gegner wie im alten Spiel:** Spitze ihres Wagens aus dem Katalog (Turbo GT 240, Kings Coupé 210, Bomber Buggy 170 km/h) × Kraft 0,9 / 0,955 / 1,01; die Kraft gilt auch in den Kurven (7 m/s² × Kraft); Aufstellung 7,2 / 12,0 / 16,8 m hinter der Linie, seitlich ±3,9 m (in den ersten 60 m zur Mitte); im Ziel wie der Spieler bis 12 m vor der Linie (Befunde 2, 3, 13).
- **Mindestlänge 510 m** (170 Felder × 3 m) (Befund 4). **Ende,** wenn alle Gegner im Ziel sind („zu_langsam“, Platz 4) (Befund 5). **Fehlstart:** wer im Countdown mehr als 3 m rollt, hat verloren; die Probe hält den Wagen im Countdown fest (Befund 6). **Letzter Start vor 5 Uhr** (ein Rennen dauert 25–45 Spielminuten) (Befund 12).
- **Sprint** sperrt nur bis zum Ziel; eine Runde endet auf dem Stück, auf dem sie schließt (Befund 7). **Nicht dieselbe Strecke** wie beim letzten Rennen am Treffpunkt; ohne Runde der erste lange genug Versuch statt immer des längsten (Befund 16).
- **Tuningtreffen** kommt und geht nur außer Sicht; es bleibt beim Rennen stehen (Zuschauer) (Befund 8). **Fans** nicht näher als 3,5 m an einer anderen Fahrspur (Befund 10; Häuser und Wasser kennt der Kern nicht – Frage).
- **Treffpunkte** an der Stelle 20–80 % der Spur (nicht direkt an der Kreuzung) (Befund 15).
- **Probe:** Tore als zwei Pfosten quer zur Strecke, Start- und Ziellinie quer, Fans aufrecht (Befund 14).
- **Bauzettel:** Geld, Rechtslage, A4, 7 m/s² berichtigt (Befunde 11, 17, 18).
**Nicht gebaut, als Frage (Befund 9 und offene Fragen):** Treffen im Kreis mit Leuten (kein Platz in den Daten; jetzt Bordsteinplätze), Stadtverkehr auf der Strecke ganz leeren (jetzt: keine neuen Wagen, ungesehene herunter), Sprint oder hin und zurück, Polizei hält ein Rennen an (Bußgeld, Fahrverbot), Fahndung im Rennen, Ruf beim Sieg, Countdown 3 s (alt 3,9), Treffpunkt auf einem Parkplatz oder an der Tankstelle, Gegner-Wagen und -Tempo.
