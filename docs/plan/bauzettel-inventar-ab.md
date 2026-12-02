# Bauzettel Inventar und Ausrüstung (Ausbau-Lauf C 6, 29.11.2026) – Paket C8, Fassung 4 (zweiter Prüfer über Fassung 2, Abschnitt 6; Entscheidungen des Projektinhabers zu Überfällen, Abschnitt 7; zweiter Prüfer über Fassung 3 und Antworten zur „Ermittlung“, Abschnitte 8 und 9)

Auftrag 2026-11-29-1655-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. **Okay:** Änderung des Projektinhabers vom 29.11.2026, 16:3x (Wortlaut in `ausbau-1127.md` Abschnitt 7): „Danach das neue Paket C8 Inventar und Ausrüstung, gründlich wie jedes Paket: Inventar mit Plätzen und Gewicht (große Beute macht langsamer), Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube, Handschuhe, Seil mit Preisen in D-Mark, kaufen nur in passenden Läden zu deren Öffnungszeiten (Baumarkt, Elektro, Hehler, Waffenhandel aus C3), ablegen im Versteck oder in der eigenen Wohnung (Schnittstelle für Spur A, deren Dateien nicht ändern), bei Festnahme über das Inventar von Polizei II eingezogen (markierte Stelle AUSBAU-C), verdächtig, wenn man mit Werkzeug oder Sturmhaube gesehen wird. Nur Platzhalter-Namen.“ Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/inventar.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, Stufe `leute`, ohne Zufall) und die Daten `art/karte3/inventar-daten.json` (`tools/karte3/inventar_daten.py`). Abhängigkeiten nur als Übergabe (F68): Geld `G`, Wirtschaft `Wi` (Öffnungszeiten), NPC I `N` (`frei()` = Wand), Polizei II `Q` (Waffen im Inventar, Unterschlüpfe, Haken beim Einziehen), Leben `L` (gesperrt), `im_auto()`, `wohnungen()` (Spur A).
1. **Dinge** (Platzhalter-Bezeichnungen, keine Marken): Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube, Handschuhe, Seil, Tasche – je mit Preis (DM), Gewicht (kg), „groß“ ja/nein. Dazu **Beute** als Schnittstelle für spätere Heists: `packe_beute(art, kg, wert_pf)` – kleine Beute ohne Platz und Gewicht, große Beute (Summe ab 5 000 DM oder ein Stück über 2 kg) ein Platz je Stück und nur mit Tasche (Fassungen 3 und 4, Abschnitte 7 und 9).
2. **Plätze und Gewicht:** ohne Tasche 4 Plätze, mit Tasche 8 (die Tasche selbst braucht keinen Platz, höchstens eine); höchstens 30 kg. Waffen aus Polizei II (`Q.inventar.waffen`, dort bleibt die eine Wahrheit) zählen beim Gewicht mit, nicht bei den Plätzen. **Tempo zu Fuß:** bis 10 kg 1, darüber gerade Linie bis 0,6 bei 30 kg (`tempo_faktor()`; die Probe bremst die Figur wie bei Leben).
3. **Kaufen** `kaufe(ding)`: nur zu Fuß, nicht gesperrt (Leben), bis 3 m vor der Tür eines Ladens mit diesem Ding im Sortiment, ohne Wand, während der Öffnungszeit (`Wi.offen`), mit genug Bargeld und freiem Platz und Gewicht. Normale Läden (Baumarkt, Elektro): Geld in die Kasse des Ladens (`G.bezahle('kasse:<id>')`, wie Verband und Essen in C1). Unter der Hand (Hehler im Pfandhaus, Waffenhändler aus C3): Geld geht nach auswärts (`G.vernichte(…, 'auswaerts')`, wie Waffen in C3); der Hehler verkauft für 60 % des Ladenpreises. Ereignis `ausruestung_gekauft`.
4. **Sturmhaube** auf- und absetzen (`setze_auf()`, `setze_ab()`); nur wer eine hat.
5. **Ablegen und holen** `lege_ab(ding)`, `hole(ding)`: bis 3 m vor einer Ablage – den Unterschlüpfen aus Polizei II (Verstecke) oder einer eigenen Wohnung über den Haken `wohnungen()` (Spur A liefert ihn beim Zusammenführen; bis dahin leer). Je Ablage höchstens 40 Stück (**A**). Abgelegtes bleibt bei Festnahme und Tod.
6. **Festnahme:** Polizei II fragt an der markierten Stelle `AUSBAU-C` in `festnahme()` den Haken `taschen` (gesetzt von `verknuepfe`): alles Getragene (auch Tasche und Beute) wird eingezogen und steht in `gewahrsam.eingezogen.ausruestung` und im Ereignis `festnahme`.
7. **Tod** (`spieler_tot`): alles Getragene ist weg (wie Waffen und Ware in C1); die Ablagen bleiben.
8. **Verdächtig:** sichtbar ist, wer die Sturmhaube aufhat oder ein großes Werkzeug ohne Tasche trägt. Solange das so ist (zu Fuß, nicht drinnen, nicht in Gewahrsam), meldet der Kern das Ereignis `verdaechtig` am Spieler – beim ersten Sichtbarwerden und dann alle 60 echte Sekunden (Fassung 2). Die Arten stehen in NPC I (markierte Stelle `AUSBAU-C`, Klasse „verbrechen“, Schwere 1, sehen 20 m, hören 0): Leute sehen hin, schauen, melden; Polizei I zählt beide mit Schwere 0 (Werkzeug seit Fassung 2, Sturmhaube seit Fassung 4): Ort und Beschreibung nur bei laufender Fahndung.
9. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Inventar (Probe)“ (Plätze, Gewicht, Tempo, sichtbar), Knöpfe (kaufen je Ding, Sturmhaube auf/ab, ablegen/holen, Platzhalter-Beute 10 kg), zwei Sprungpunkte „Test: Inventar – …“.

**Schnittstelle** (`K3.Inventar3`): `kaufe(ding)`, `setze_auf()`, `setze_ab()`, `ablagen()`, `lege_ab(ding)`, `hole(ding)`, `lager(id)` (Kopie), `packe_beute(art, kg, wert_pf)`, `einziehen()` → `{ getragen, tasche }`, `plaetze()`, `belegt()`, `gewicht()`, `tempo_faktor()`, `sichtbar()`, `vermummt()`, `hat(ding)`, `beschreibung()` → `{ vermummt, handschuhe, tasche, sichtbar, im_auto }` (Fassungen 3 und 4), Felder `getragen` (`[{ d }]`, Beute `{ d: 'beute', art, kg, wert_pf }`), `tasche`, `auf`, `z`; Gründe beim Ablehnen: `unbekannt`, `kein_laden`, `zu`, `kein_geld`, `kein_platz`, `zu_schwer`, `hat_schon`, `im_auto`, der Grund aus `L.gesperrt()`, `keine_ablage`, `hat_nicht`, `nicht_da`, `voll`, `keine_sturmhaube`, `nicht_auf`, `buchung`, `betrag` (Beute mit 0 kg oder krummem Wert), `haende_voll`, `liegt`, `braucht_tasche`, `nicht_kaufbar` (Fassung 3).

**Fassung 2 (zweiter Prüfer):** Sturmhaube auf = Art `vermummt` (Polizei I Schwere 1 wie eine Bedrohung; die Beschreibung einer Tat lautet „vermummt“ – wer die Sturmhaube abnimmt, passt nicht mehr darauf); großes Werkzeug ohne Tasche = Art `verdaechtig` (Polizei I Schwere 0: allein keine Fahndung, bei laufender Fahndung Ort und Beschreibung); beim Sichtbarwerden und dann alle **60** echte s. Ohne Tasche höchstens **zwei große Dinge** (zwei Hände, Grund `haende_voll`). Ware aus Polizei II wiegt 0,5 kg je Einheit. Schusswaffen kauft man nur bis 30 kg (Mantel um `Schuss.kaufe`, `schuss.js` unverändert). Im Liegen geht nichts (`liegt`). Im eigenen Unterschlupf drinnen ablegen und holen (Polizei II `drin`), kaufen dort nicht. `lege_ab(ding, nr)`, `hole(ding, nr)`: das nr-te Stück (Beute einzeln). Beute einpacken nur, wenn nicht gesperrt. Ein abgelehnter Aufruf legt nichts an (auch keine leere Ablage).

## 2. Was nicht gebaut wird
Klauen von Ausrüstung (aus Läden, Autos, Baustellen), Benutzen der Werkzeuge (Türen, Zäune, Tresore – kommen mit den Heists und Innenräumen), Kleidung, Rucksack-Größen, Bild der Dinge, eigene Polizeiantwort auf „verdächtig“ (die Polizei sieht es nur über Meldungen), Verkauf der Ausrüstung, Spur-A-Wohnungen selbst. Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `schuss.js` (Waffen kaufen bleibt dort, ohne Platzprüfung – Waffen brauchen keinen Platz).

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Geld (`geld.js`) | `bezahle('kasse:<id>')`, `vernichte('sp:bar', …, 'auswaerts')` | Ding ohne Bezahlung; Geld weg ohne Ding; Geld neben `geld.js` | I2 |
| Wirtschaft (`wirtschaft.js`) | `offen(laden, tag, mi)` | Kauf bei geschlossenem Laden oder im falschen Laden | I2 |
| NPC I (`npc.js`, AUSBAU-C) | `frei()` (Wand), Art `verdaechtig` | Kauf durch die Wand; „verdächtig“ ohne Sichtbares; Meldung im Auto oder drinnen | I2, I5 |
| Polizei I (`polizei.js`) | Tat aus der Art `verdaechtig` (Klasse verbrechen) | Fahndung ohne Zeugen | I5 |
| Polizei II (`polizei2.js`, AUSBAU-C) | `inventar.waffen` (Gewicht), `D.unterschlupfe` (Ablagen), Haken `taschen` in `festnahme()` | Ausrüstung nach Festnahme noch da; Abgelegtes eingezogen; ohne Haken eine Änderung an der Festnahme | I4 |
| Leben (`leben.js`) | `gesperrt()`, Ereignis `spieler_tot` | Kauf im Krankenhaus; Ausrüstung nach dem Tod | I2, I4 |
| Spur A (`immobilien.js`, nicht in diesem Zweig) | Haken `wohnungen()` → `[{ id, x, y }]` | Ablage in einer fremden Wohnung (Spur A gibt nur eigene) | I3 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Brecheisen | 28 DM, 1,8 kg, groß | Preis `daten/preise.json` → baumarkt; Gewicht **A** (Kuhfuß 60 cm) |
| Bolzenschneider | 65 DM, 2,5 kg, groß | Preis `preise.json`; Gewicht **A** (600 mm) |
| Bohrmaschine | 129 DM, 2,2 kg, groß | **A** (Netzsuche ohne Beleg für 1996, Abschnitt Quellen; Vergleich: Flex 390 DM in `preise.json`) |
| Sturmhaube | 12 DM, 0,1 kg | `preise.json` → baumarkt „maske“ |
| Handschuhe | 8 DM, 0,2 kg | **A** |
| Seil | 19 DM, 1,5 kg, groß | Preis `preise.json`; Gewicht **A** (20 m) |
| Tasche | 35 DM, 0,8 kg; +4 Plätze, verdeckt Großes | Preis `preise.json`; Rest **A** |
| Tresorbohrer (Fassung 3/4) | nicht kaufbar, 35 kg (über 30 kg: nicht zu tragen, „Transportauto“), groß | Projektinhaber 29.11.; Gewicht **A** |
| Sprengmittel (Fassung 3) | nicht kaufbar, 1 kg, nicht groß | Projektinhaber 29.11.; Gewicht **A** |
| große Beute (Fassung 3/4) | Summe der getragenen Beute ab 500 000 Pf (5 000 DM) oder ein Stück über 2 kg | „ab etwa 5 000 DM“ (Projektinhaber 29.11.); Summe und 2 kg **A** (zweiter Prüfer über Fassung 3) |
| Plätze | 4, mit Tasche 8 | **A** |
| Gewicht | höchstens 30 kg; Tempo 1 bis 10 kg, 0,6 bei 30 kg | **A** |
| Waffen (nur Gewicht) | Pistole 1,0, Revolver 1,2, MP 3,0, Flinte 3,5, abgesägte 2,5, Sturmgewehr 4,3, Gewehr mit Zielfernrohr 6,0, Schläger 1,0, Messer 0,2, Schlagring 0,2, Machete 0,8 kg | **A** (Größenordnung echter Waffen) |
| Abstand Laden und Ablage | 3 m | wie die Händler in C3 (`haendler_m`) |
| Ablage | höchstens 40 Stück | **A** |
| Hehler | 60 % des Ladenpreises, schwarz | **A** (Gegenstück zu 40 % Ankauf in C7a) |
| verdächtig / vermummt | beim Sichtbarwerden, dann alle 60 echte s; sehen 20 m, hören 0; NPC I Schwere 1; Polizei I Schwere 0 (Werkzeug; Sturmhaube seit Fassung 4 – vorher 1) | **A**; Sichtweite und Schwere wie `bedrohung` in NPC I; Sturmhaube 0: Projektinhaber 29.11., 21:4x |
| Hände | ohne Tasche höchstens 2 große Dinge | **A** |
| Ware | 0,5 kg je Einheit (Platzhalter-Inventar von Polizei II) | **A** |
| Sortiment | Baumarkt `L001`: alle sieben; Elektro (6 Läden): Bohrmaschine; Hehler `L145`: Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube, Tasche; Waffenhändler `L007`, `L008`, `L145`: Sturmhaube, Handschuhe | `wirtschaft.json` (Arten), `waffen-daten.json`; Zuteilung **A** |

## 5. Prüfung zuerst (`test/k3-inventar.cjs`, vor dem Kern; Ausgangswert `art/karte3/inventar-ausgangswert.txt`)
- **I1 Plätze, Gewicht, Tempo:** 4 Plätze ohne, 8 mit Tasche (5. ohne Tasche abgelehnt, nichts geändert); 30,0 kg geht, darüber abgelehnt; Waffen zählen beim Gewicht, nicht bei Plätzen; Tempo genau 1 bei 10,0 kg, 0,8 bei 20 kg, 0,6 bei 30 kg; große Beute ein Platz je Stück, kleine keiner (Fassung 3/4: Summe und 2 kg).
- **I2 Kaufen:** je Ding im richtigen Laden zum Preis; Kasse bekommt genau den Preis (normale Läden), unter der Hand geht das Geld nach auswärts, Hehler 60 %; abgelehnt: falscher Laden, 3,1 m, Wand, geschlossen (eine Minute vor der Öffnung und genau zum Schluss; genau zur Öffnung geht es), im Auto, gesperrt, zu wenig Geld, kein Platz, zu schwer – jedes Mal ganzer Zustand unverändert (LC2 d).
- **I3 Ablegen:** am Unterschlupf und an einer Wohnung aus dem Haken; 3,0 m ja, 3,1 m nein; ohne Haken keine Wohnung; 40 Stück, das 41. nicht; holen nur, was dort liegt, nur mit Platz.
- **I4 Festnahme und Tod:** echte Festnahme über Polizei II: Getragenes in `eingezogen.ausruestung`, danach leer, Abgelegtes bleibt; Tod: Getragenes weg, Abgelegtes bleibt; ohne Inventar ist die Festnahme wie vorher (Gleichlauf).
- **I5 Verdächtig:** Sturmhaube auf → Ereignis sofort, dann alle 60 s (1 800 Runden; Fassung 2), ab → keines; großes Werkzeug ohne Tasche ja, mit Tasche nein, kleine Dinge nein; im Auto, drinnen, in Gewahrsam nein; ein Läufer in 15 m mit Sicht wird Zeuge, Polizei I hat danach die Tat.
- **I6 Gleichlauf, Zustand, Langlauf:** alle Systeme mit Inventar (ohne Sichtbares) gleich wie ohne; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung; Langlauf; Kerne außerhalb der markierten Stellen unverändert.
- Gegenproben: Mutationen des Kerns `test/k3-inventar-mutationen.cjs` (jede Zahl beidseitig, jede Bedingung weg).

**Was unbemerkt falsch sein kann:** der Kauf bucht in den falschen Topf; ein abgelehnter Kauf ändert doch etwas; Tasche doppelt; Gewicht der Waffen fehlt; Ablagen werden eingezogen; „verdächtig“ im Auto; die Festnahme ändert sich ohne Inventar. Gemessen in I1–I6.

## Quellen
- `docs/plan/ausbau-1127.md` (Stand 29.11., Abschnitt 7: Wortlaut des Pakets C8; Abschnitt 3: Regeln der Läufe).
- `daten/preise.json` (Stand 13.11.2026, aus dem alten Spiel, „alles kostet so viel wie in echt, in D-Mark der 90er“): baumarkt brecheisen 28, bolzenschneider 65, flex 390, seil 19, maske 12, tasche 35; waffe-Preise für den Vergleich.
- `docs/plan/erfahrungen.md` 12 (Stand 29.11.): Heist „Werkzeug holen“; 23 (Ideen-Durchgang offen).
- `docs/plan/gamedesign-1125.md` (Stand 25.11.): „Festnahme zieht Waffen und Ware aus einem Platzhalter-Inventar ein“.
- `docs/plan/bauzettel-schusswaffen-ab.md` Fassung 2 (Stand 29.11.): Händler bis 3 m, ohne Wand, Öffnungszeiten aus der Wirtschaft, Geld nach auswärts.
- `docs/plan/bauzettel-leben-ab.md` (Stand 27.11.): Kauf in die Kasse des Ladens, Tod nimmt Waffen und Ware, `tempo_faktor()`.
- `docs/plan/bauzettel-heist-juwelier-ab.md` Abschnitt 7 (Stand 29.11.): was ein späterer Heist aus C8 braucht.
- Spur A (`claude/ausbau-geld`, nur gelesen, Stand 29.11.): `immobilien.js` (eigene Wohnungen `eigen`, `x`, `y`), Haken-Muster `o.unterschlupfe` in `polizei2.js`.
- Netzsuche 29.11.2026 nach Preisen für Bohrmaschine und Arbeitshandschuhe 1996 (Suchmaschine, deutsch): nur heutige Angebote (z. B. hornbach.de, bauhaus.info), kein Beleg für 1996 – deshalb **A**.
- `docs/plan/verbindungen.md` Abschnitt 1 (Stand 29.11.): GTA V kennt „schockierende Ereignisse“, darunter „sichtbare Waffe“ – Vorbild für `verdaechtig`. `docs/plan/pruefer-vorlage.md` (Stand 29.11.).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
- Es gibt genau einen Baumarkt (`L001`, „Halbe Sachen“) – geprüft in `wirtschaft.json` (Arten gezählt). Er hat **keinen Türpunkt** im Gehwegnetz (`npc-daten.json`: `[1873.5, 1163.0, 0]`); die Daten nehmen den nächsten Punkt des Gehwegnetzes als Eingang (Abstand in den Daten vermerkt).
- Sechs Elektro-Läden (`L081`, `L124`, `L232`–`L235`), alle mit Türpunkt – geprüft.
- Das Pfandhaus `L145` ist Hehler (C3, `waffen-daten.json`) und hat einen Türpunkt – geprüft; Waffenhändler `L007`, `L008`, `L145` – geprüft in `waffen_daten.py`.
- Polizei II hat zwei Unterschlüpfe (`S1`, `S2` in `polizei2-daten.json`) – geprüft.
- Polizei II zieht in `festnahme()` `inventar.waffen` und `ware` ein und legt `ez` in `gewahrsam.eingezogen` und ins Ereignis – geprüft (Zeilen 141–162).
- Polizei I hört alle Arten der Klasse „verbrechen“ aus `N3.ARTEN` – geprüft (`polizei.js` Zeile 66); Schwere ohne eigenen Eintrag = 1 (`?? 1`, Zeile 139).
- Die Probe bremst die Figur über einen Mantel um `window.schritt` (`leben_probe.js` Zeile 36–44) – dasselbe Muster für das Inventar.

## 6. Zweiter Prüfer (29.11.2026, Lauf 6; Agent nach `pruefer-vorlage.md`): 21 Befunde, 19 eigene Varianten grün – alle eingearbeitet
| Nr | Befund | behoben |
|---|---|---|
| 1, 2 | Legaler Kauf (Bohrmaschine, Seil) ergab vor einer Streife Fahndung; jede Meldung alle 30 s eine neue Tat | Werkzeug = `verdaechtig` mit Polizei-Schwere 0 (keine Fahndung allein); nur die Sturmhaube (`vermummt`) zählt wie eine Bedrohung; Takt 60 s; Prüfung I5 „Streife 8 m: Sturmhaube 2 Punkte, Brecheisen 0“ |
| 3 | Sturmhaube nur mit Nachteilen | Beschreibung „vermummt“ bei Polizei I (Mantel um `P.merkmale`); Handschuhe ohne Wirkung bleiben Frage (keine Spuren im Spiel) |
| 4 | vier große Werkzeuge ohne Tasche | höchstens zwei große Dinge ohne Tasche (`haende_voll`) |
| 5 | Ablegen nur draußen | drinnen im eigenen Unterschlupf ablegen und holen |
| 6 | Baumarkt-Eingang 36 m neben der Mitte | bleibt: der Baumarkt hat in den Kartendaten keine Tür; Eingang am nächsten Gehweg – Frage an den Projektinhaber |
| 7, 8 | 30 kg gelten nicht für Waffen; Ware wiegt nichts | Schusswaffen nur bis 30 kg (Mantel um `Schuss.kaufe`); Ware 0,5 kg je Einheit; Nahkampf-Waffen aufheben (`nimm`) bleibt ohne Grenze (Frage) |
| 9 | im Liegen alles erlaubt | `darf()` kennt `liegt` |
| 10, 11 | Bauzettel gegen Test bei der Öffnung; I5 prüfte die Meldung nicht | Bauzettel berichtigt; I5 misst die Polizei-Punkte mit einer Streife in Sicht und die Beschreibung der Tat |
| 12 | abgelehnte Tasche legte eine leere Ablage an | Ablage erst beim Gelingen; Fall an einer frischen Ablage |
| 13 | Beute ohne Sperre, Betrag ungeprüft | Sperre; Fälle 0 kg, negativ, krumm |
| 14 | Beute-Stück nicht wählbar | `lege_ab(ding, nr)`, `hole(ding, nr)` |
| 15 | Zähler eingezogen bei leerer Festnahme | nur mit Getragenem; Zähler in I4 und I5 gemessen |
| 16 | Zahlen ohne Quelle | als **A** in Abschnitt 4; Hehler mit unbegrenztem Vorrat bleibt Platzhalter |
| 17–21 | nächster Laden, Gleichstand, Mitternacht ohne Wirtschaft, Tasche holen, Schwarzgeld zuerst, Sturmhaube gesperrt/doppelt, Kopie des Lagers, Tod mit nur der Tasche, zweite Ablage, Beute sichtbar | je ein Fall in I2–I5; die 19 Varianten des Prüfers stehen als Zeilen in `test/k3-inventar-mutationen.cjs` |

## 7. Fassung 3: Entscheidungen des Projektinhabers zu Überfällen (29.11.2026, 17:1x–17:5x; gelesen 18:06 aus der geplanten Aufgabe C)
Wortlaut: Beute und Gewicht „Erst ab großer Beute“ – kleine Beute zählt nicht, ab etwa 5 000 DM braucht es eine Tasche (Plätze im Inventar, macht langsamer); Werkzeug und Waffen behalten ihr eigenes Gewicht. Tresor-Werkzeug „Bohren mit spezieller Ausrüstung, dafür bräuchte man einen zusätzlichen speziellen Händler“ (über Kontakte, Teil der Überfall-Planung). Für Spur A: Zeugen beschreiben Kleidung, Statur, Fahrzeug, Kennzeichen; Maske hilft nur teilweise.
- **Beute** (`packe_beute(art, kg, wert_pf)`): unter 5 000 DM Wert ein Stück ohne Platz und ohne Gewicht (wird getragen, abgelegt, eingezogen wie alles); ab genau 5 000,00 DM nur mit Tasche (`braucht_tasche`), dann ein Platz und sein Gewicht; die Tasche lässt sich nicht ablegen, solange große Beute getragen wird; große Beute holt man nur mit Tasche. Grenze `beute_gross_pf: 500000` („ab etwa 5 000 DM“; genau auf der Grenze groß – **A**).
- **Tresorbohrer** (9 kg, groß) und **Sprengmittel** (1 kg): nur Platzhalter, `kaufbar: false`, Bezug „Spezialhändler über Kontakte – ruht mit den Heists“; kein Laden führt sie, `kaufe()` antwortet `nicht_kaufbar`. Die gewöhnliche Bohrmaschine bleibt im Baumarkt und im Elektroladen. Gewichte **A**.
- **Schnittstelle für Spur A** `beschreibung()` → `{ vermummt, handschuhe, tasche, sichtbar }`: was Zeugen am Spieler sehen. Die Beschreibung bei Polizei I lautet mit Sturmhaube „vermummt“ (Fassung 2); Statur, Kleidung, Fahrzeug und Kennzeichen beschreibt Spur A selbst – die Maske ersetzt dort nur die Kleidung, nicht Statur und Fahrzeug („hilft nur teilweise“).
- Prüfung zuerst: neue Fälle in I1 (kleine und große Beute), I2 (Spezialwerkzeug), I3 (Tasche und große Beute), I5 (Beschreibung); Ausgangswert am Kern Fassung 2: 2 von 6 (`art/karte3/inventar-ausgangswert-f3.txt`); danach 6 von 6. Fälle, die Beute nur als Last brauchten, nehmen jetzt große Beute in einer Tasche oder Ware (0,5 kg je Einheit) und Waffen.
- **Gegenproben Fassung 3 (Lauf 7, 29.11.2026, 19:57–21:02, voller Lauf):** 212 von 213 rot; grün blieb „Selbstprüfung: große Beute ohne Tasche“ (I6 hatte keinen kaputten Stand mit großer Beute ohne Tasche). Neuer Fall in I6 („nur dieser Teil wirkt“: ein großes Beutestück, keine Tasche, nicht auf – LC2), danach rot (I6); Prüfung 6 von 6. Ergebnis **213 von 213** (`art/karte3/inventar-test.txt`).

## 8. Zweiter Prüfer über Fassung 3 (Lauf 8, 29.11.2026; Agent nach `pruefer-vorlage.md`, nur Fassung 3): 16 Befunde, 14 von 17 eigenen Varianten grün
| Nr | Befund | was daraus wurde (Fassung 4) |
|---|---|---|
| 1, 16 | die 5 000-DM-Grenze galt je Stück: 20 Stücke zu 4 999,99 DM (rund 100 000 DM) ohne Tasche, ohne Platz, ohne Gewicht; vier Vitrinen des Juweliers (je 2 500 DM) nie mit Tasche | Grenze für die **Summe** aller getragenen Beute; mit ihr zählt auch die kleine (I1: Summe genau 5 000 DM ja, 1 Pf darunter nein; 20 Ringe: nur einer ohne Tasche) |
| 2, 14 | kleine Beute ohne Gewichtsgrenze: 500 kg „klein“ ohne Last | ein Stück über **2 kg** ist nie kleine Beute (Tasche, Platz, Gewicht; 500 kg zu schwer); genau 2 kg noch klein (**A**: passt in eine Jackentasche) |
| 3 | die Maske schützte ganz: Beschreibung „vermummt“ statt Kleidung, nach dem Abnehmen nie mehr erkannt | Projektinhaber 29.11., 21:5x: „nach dem Abnehmen nur über Statur und Kleidung erkennbar“ – die Kleidung bleibt, `vermummt: true` kommt dazu (Mantel um `P.merkmale`) |
| 4, 13 | Tresorbohrer 9 kg passte in die Tasche, der Projektinhaber spricht vom Transportauto | 35 kg (über 30 kg: nicht zu tragen), Bezug „abholen mit dem Transportauto“ |
| 5, 15 | Handschuhe gelten als gesehen, sobald man sie hat | bleibt **A** (Platzhalter ohne An- und Ausziehen: wer sie trägt, hat sie an); im Kern vermerkt |
| 6 | `beschreibung()` im Auto mit Werkzeug | im Auto: Maske zu sehen, Werkzeug und Tasche nicht; neues Feld `im_auto` |
| 7 | „Kleidung aus C8“ – C8 hat keine Kleidung | bleibt so: Kleidung wechseln gehört zur Stufe „Ermittlung“ (Fragerunde 29.11., 21:5x; eigener Bauzettel) |
| 8 | zwei Wege für Beute (Ware 0,5 kg je Einheit und `packe_beute`; `heist.js` kennt `packe_beute` nicht) | Heists ruhen (C7a vorläufig); im Kurzstand: ein späterer Heist packt über `packe_beute`, Ware bleibt bei Spur A |
| 9–11 | Bauzettel nicht nachgezogen (ein Platz je Stück, Schnittstelle, Zahlentabelle, 30 s, Schwere), Kommentar an falscher Stelle | Abschnitte 1, 4, 5 nachgezogen; Kommentar im Kern verschoben |
| 12 | Lücken: Tod und Festnahme mit nur kleiner Beute, Tasche ablegen mit großer Beute an zweiter Stelle, große Beute holen an Platz- und Gewichtsgrenze, Beschreibung mit Haube in der Tasche, Handschuhe ohne Maske, Werkzeug ohne Maske, Daten der Spezialdinge | je ein Fall in I1–I5; die 14 grünen Varianten stehen (auf den neuen Kern übertragen) als Zeilen in `test/k3-inventar-mutationen.cjs` |

## 9. Fassung 4 (Lauf 8, 29.11.2026)
Quellen: Befunde oben; Antworten des Projektinhabers (29.11., 21:3x–21:5x, im Chat von Lauf 7; Wortlaut in `wahlen-c.md`): „Wer sturmhabe aufzieht, sich aber nicht verdächtig verhält sollte kein Problem bekommen“ und „Sturmhaube hilft teilweise: wer nur vermummt gesehen wurde, ist nach dem Abnehmen nur über Statur und Kleidung erkennbar“.
- **Beute:** `beute_pf()` = Summe aller getragenen Beute; ein Stück zählt (Platz, Gewicht, nur mit Tasche), wenn die Summe ≥ 500 000 Pf ist oder das Stück über `beute_klein_kg: 2` wiegt. Einpacken und Holen von Beute probeweise (`beute_dazu`): anhängen, prüfen (Tasche, Plätze, Gewicht), sonst zurück – ein abgelehnter Aufruf ändert nichts.
- **Polizei I:** Schwere `vermummt` 0 (Block AUSBAU-C in `polizei.js`): die Sturmhaube allein bringt keine Fahndung; Ort und Beschreibung zählen nur bei laufender Fahndung. Die Stufe „Ermittlung“ (Streife kommt, kontrolliert; Hinweise in der Akte; Verfall nach 3 Spielstunden) baut der Kern nicht – eigener Bauzettel mit Verbindungsplan (Polizei I, Polizei II, NPC I, C8, C3).
- **Beschreibung:** mit Sturmhaube Kleidung wie ohne und `vermummt: true`; `beschreibung()` im Auto ohne Werkzeug und Tasche, mit `im_auto`.
- **Tresorbohrer** 35 kg (nicht zu tragen).
- **Prüfung zuerst:** neue Fälle in I1 (Summe, 20 Ringe, 2 kg), I2 (Daten der Spezialdinge), I3 (Tasche und Holen an den Grenzen, Summe beim Holen), I4 (nur kleine Beute), I5 (Kleidung bleibt, Werkzeug nicht vermummt, im Auto, Handschuhe ohne Maske, Streife: 0 Punkte), I6 (Selbstprüfung: Summe und schweres Stück ohne Tasche). Ausgangswert am Kern Fassung 3: **1 von 6** (`art/karte3/inventar-ausgangswert-f4.txt`; I4 war am alten Kern schon grün – die Fälle dort sind Gegenproben-Abdeckung für die Varianten 0–2 des Prüfers, kein Beleg einer Berichtigung, F79); danach 6 von 6. Polizei I 10/10, Polizei II 10/10, Kampfreaktion 7/7 (Sollwert `vermummt: 0` nachgeführt).
- **Gegenproben Fassung 4:** 248 Zeilen (16 auf den neuen Kern übertragen, 35 neu, darunter die 14 grünen des Prüfers) – Ergebnis unten.
- **Ergebnis Gegenproben Fassung 4** (Lauf 8, 29.11.2026, voller Lauf 22:12–23:32): 244 von 248 rot. Grün blieben „Tasche weg: nur erstes Stück geprüft“ (der Fall hatte vorn ein Beutestück, das mit der Summe selbst groß ist) und „holen: Beute bleibt in der Ablage“ (der Fall prüfte nur die Plätze) – je ein neuer Fall in I3, danach rot (Nachlauf); „Summe zählt auch Werkzeug“ und „Beute dazu: Tasche-Prüfung nur am neuen Stück“ sind gleichwertig und gestrichen (Begründung in der Datei, F72a). Prüfung 6 von 6. **Ergebnis 246 von 246** (`art/karte3/inventar-gegenproben-f4.txt`). Vergleichsstände von Inventar und Heist für `szenen.js` und `crews.js` auf 273af8b nachgeführt (Szenen Fassung 4, Crews Fassung 3); Heist 5 von 5.
