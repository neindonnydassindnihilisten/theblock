# Bauzettel B9 „Straßenrennen bei Nacht“ (Spur B, Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b)

Fassung 1, 29.11.2026, 07:5x. Alle Zahlen und Regeln: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W55–W58 in `wahlen-b.md`). Namen, Treffpunkte, Fans und Aussehen: Platzhalter. Kein Code aus dem alten Spiel (dort nur Logik und Zahlen gelesen: Rennen-Modul).

Maßstab (ausbau-1127.md): „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Vorbild: das alte Spiel (erfahrungen.md 12; Rennen-Modul: Treffpunkte, Strecke am Straßennetz als Runde oder hin und zurück, Tore alle 18 Felder, drei Gegner mit 0,9 / 0,955 / 1,01 der Spitze, „verfahren“ ab 90 Feldern, Sieg = doppelter Einsatz). GTA: Straßenrennen als Nebenbeschäftigung mit Kontrollpunkten (San Andreas, Vice City).

## 1. Verbindungsplan
| Verbindung | Womit | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Rennen ↔ Spurnetz | Strecke = Folge von Spuren und Bögen des Verkehrs (`V.seg`, `raus`, `nach`) | Strecke durch Häuser, über Gehwege, gegen die Fahrtrichtung, mit Sprüngen | R3 |
| Rennen ↔ Geld | `bezahle('npc:rennszene', …)` (Einsatz, Bargeld, schwarz zuerst), Gewinn als Schwarzgeld aus dem Topf der Szene | Geld entsteht oder vergeht; Gewinn ohne Sieg; Einsatz ohne Rennen | R2, R6 |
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
| R2 | Start | nachts, im Wagen, stehend, bis 15 m: ja; tags, zu Fuß, fährt, 16 m, Fahndung, Gewahrsam, unter 500 DM, läuft schon: nein (Geld unverändert); 500 DM schwarz zuerst an die Szene, Summe aller Töpfe gleich |
| R3 | Strecke | jedes Stück folgt dem Spurnetz (Spur → Bogen → Spur, Punkte auf den Linien), Länge 600–1 620 m, Runde schließt bis 40 m oder Sprint; Tore alle 54 m (± 5 m), letztes im Ziel; zweites Rennen am selben Platz: andere Strecke; gleiche Saat: gleiche Strecke |
| R4 | Gegner | 3; fahren die Strecke ab; nie über ihre Spitze; in jeder Kurve höchstens √(7 · r) + 0,5; brauchen für die Strecke Länge/Spitze ≤ Zeit ≤ 3 × Länge/Spitze; der schnellste kommt zuerst an |
| R5 | Tore | nur in der Reihe; ein ausgelassenes zählt nicht; bis 12 m ja, 13 m nein |
| R6 | Sieg und Niederlage | vor den Gegnern im Ziel: Platz 1, +1 000 DM Schwarzgeld; hinter ihnen: Platz 4, nichts; Summe aller Töpfe gleich |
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
- `verkehr.md` Regel 4 (Stand 18.11.): „Kurventempo aus dem Radius, rechtzeitig vorher gebremst.“ `re3-studie.md` 18 (Fahrwerte): Haftung 0,58–1,1 → Querbeschleunigung 7 m/s² (Sportwagen auf trockener Straße, Annahme).
- Rechtslage 1996: verbotenes Kraftfahrzeugrennen war eine Ordnungswidrigkeit (§ 29 Abs. 1 StVO); Straftat erst seit 13.10.2017 (§ 315d StGB, Gesetzentwurf BT-Drucksache 18/12936).
- `polizei.js` (Polizei I): Nacht 21–6 Uhr (`nacht_von`, `nacht_bis`).
- Zahlen ohne Quelle: Spitze 30 m/s, Anfahren 3,5 m/s², Bremsen 7 m/s², 15 m, 12 m (Tor; alt 5,5 Felder = 16,5 m, Straße schmaler), 40 m, 400 m, 7 m neben der Strecke, 6 Wagen am Treffpunkt.

## Annahmen (vor dem Bau an den Daten geprüft, 29.11., 08:0x)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | Es gibt genug Hauptstraßen für drei Treffpunkte 400 m auseinander | `spurnetz.json` richtungen nach `kl` | 246 Richtungen `haupt`, 8 `schnell` – über die ganze Karte |
| A2 | Das Spurnetz ist ein Graph Spur → Bogen → Spur | gelesen `verkehr.js` 83–85 | stimmt: Spur `raus` = Bögen, Bogen `nach` = Spur |
| A3 | Die Blase setzt neue Wagen an zufälligen Spurpunkten (`this.spuren`) außer Sicht; eine Sperre je Richtung genügt | gelesen `verkehr.js` 775–800 | stimmt → eine Zeile (markiert) |
| A4 | `buche_schwarz` bucht Schwarzgeld von einem Topf auf einen anderen | gelesen `geld.js` 110 | zu prüfen beim Bau (sonst `buche` mit `nur_schwarz`) |
