# Zweiter Prüfer B5 Polizeiwagen (29.11.2026, 02:11, Lauf 7; eigener Agent, ändert nichts)

Jeder Befund ist ein Fehler.

**Ergebnis:** 33 Befunde (1: 6, 2: 9, 3: 13, 4: 5). Von 23 eigenen Fehlervarianten bleiben **13 grün** (10 rot). Gelesen: Bauzettel, `polizeiwagen.js`, `polizei.js`, `polizei2.js` (kurz, fahre_zu, bewege), `verkehr.js` (Einsatz, Rot, Regel 18), `gesamt.js` B5, `welt3.py` B5, Prüfung und Mutationsliste. Eigene Skripte und Kopien: `/tmp/claude-0/pruefer5/` (`mut.js`, `p3.js`, `waise.js`, `base/`). Der unveränderte Kern läuft im Modus `--mutation --nur P1–P12,P14,P15` ohne Rot (Vergleichslauf).

## 1. Was es in echt (1996) oder bei GTA nicht gibt bzw. was keine Quelle trägt
1. **Streife höchstens 8 m/s (29 km/h).** Kern Z. 217 (`a.vmax = … P.R.v_streife`), Bauzettel Abschnitt 2 W35. Die Quelle, die der Bauzettel selbst nennt (`re3-studie.md` Z. 60, „Streife 36–48 km/h“), sagt 10–13 m/s. Die Zahl widerspricht also der eigenen Quelle.
2. **Einsatzwagen fährt ungebremst bei Rot in den Knoten.** `verkehr.js` Z. 295 (`!a.einsatz` überspringt die Ampel) und Z. 385 (Freigabe bleibt bei Rot). Er wird dabei nicht langsamer und tastet sich nicht vor. Nach StVO § 35 Abs. 8 gelten Sonderrechte nur „unter gebührender Berücksichtigung der öffentlichen Sicherheit“. Der Bauzettel nennt nur § 38 Abs. 1, für die Fahrt bei Rot hat er keine Quelle.
3. **Unfall-Einsatz endet, wenn eine fremde Fahndung endet.** `polizei.js` `ende()` Z. 194 setzt alle Einheiten auf `streife`. Der Kern zählt das als `unfall_abgebrochen` (Z. 169), Bauzettel W37 „dann ist der Unfall-Einsatz vorbei“. Weder Polizei noch GTA kennen das, und eine Quelle gibt es nicht.
4. **Anfahrt zum Unfall dauert 31–34 Spielminuten.** Gemessen mit P11 am unveränderten Kern: S1 kommt nach 30,7 Spielminuten an, S2 nach 34,2. Das ist länger als die 30 Spielminuten, die eine Meldung auf eine freie Streife wartet. Für die Anfahrzeit gibt es weder Quelle noch Sollwert; P11 duldet 1,5 × Fahrzeit + 60 s.
5. **Sperre steht in Fahrtrichtung mitten auf der Spur und ist vor Blase und Regel 18 geschützt.** Z. 217 `a.steht = 0`, Z. 115 `a.warten = 0`. Der Verkehr dahinter staut sich, bis Regel 18 die Wartenden außer Sicht wegnimmt (nach dem Code, nicht gemessen). Eine echte Kontrollstelle steht am Rand oder winkt heraus, in GTA steht die Sperre quer. Eine Quelle hat der Bauzettel dafür nicht, er nennt nur „Querstellen“ unter „Was nicht“.
6. **Zahlen ohne Polizei-Quelle:** 245/255 m, 60 s fern warten, 2,5 m/s² Bremsen, 0,5 s „ohne Ziel“, 30 m „aussteigen statt um den Block“, 20 und 30 Spielminuten am Unfall. Die meisten sind Analogien zu ÖPNV oder Bus. Für die 20 Spielminuten sagt der Bauzettel selbst „ohne Quelle“.

## 2. Regeln, die der Kern nicht oder falsch umsetzt
1. **Waise steht nicht.** Z. 183: `bremse(a, v²/(2·brems))` ergibt das Grenztempo vt = v. Der Wagen bremst also nie, und `vmax = v + 0,5` erlaubt ihm sogar zu beschleunigen. Gemessen (`waise.js`, Festnahme-Szene, Saat 23): Einheit S1 entfernt, Wagen im Blick, Tempo je Sekunde 9,7 · 9,2 · 8,4 · 7,5 · 6,5 · 5,8 · 6,1 · 6,3 m/s. Er fährt 57 m in 8 s, hat noch 4 Bögen im `a.weg` und fährt ohne Einheit weiter. Das widerspricht dem Kommentar Z. 180 („stehen bleiben“) und Bauzettel P8 („dann steht er“).
2. **Waise zeigt weiter Blaulicht.** Z. 183 setzt nur `a.einsatz = false`, `a.blaulicht` bleibt stehen. Gemessen: alle 8 s mit blauem Balken (`B`). Die Probe zeichnet nach `a.blaulicht` (`polizeiwagen_probe.js` Z. 21).
3. **Abstände nicht wie im Bauzettel.** Bauzettel Abschnitt 2 W34: Wagen bis 255 m, fort ab 260 m. Kern Z. 13: `erz_m: 245, weg_m: 255`. Die Prüfung hat SOLL 255/260 und ist trotzdem grün (siehe 3.1).
4. **„Zugriff zählt als Ankunft“ wirkt auch ohne Wagen.** Z. 229 hat keine Bedingung auf einen Wagen. Damit ändert der Kern die Fahndung von Polizei I (`Fa.ankunft`) auch für Einheiten, die nur Marke sind. Der Verbindungsplan verbietet „Polizei I verhält sich anders, solange kein Wagen da ist“. Im Bauzettel Abschnitt 2 steht die Regel nicht; der Kommentar beruft sich auf W36, das im Bauzettel das Stehen ist.
5. **„Wendet bis 40 m“ (Quelle `gamedesign-1125`, Bauzettel Quellen Z. 48) fehlt.** Z. 191 f.: Liegt das Ziel bis 30 m hinter ihm, hält der Wagen und die Beamten laufen. Bei 30–40 m fährt er um den Block. Gewendet wird nie.
6. **Unfall-Fahrt rückt ohne Verzögerung aus.** Z. 166 `u.ab = t`. Die Quellen im Bauzettel sagen „Ausrücken 1 Spielminute“ (Z. 48) und „Polizei rückt verzögert aus“ (Z. 51); Polizei I nimmt dafür `ausruecken_s` 60.
7. **„Nie an der roten Ampel verschwinden“ (`re3-studie` 5.2, im Bauzettel zitiert) fehlt.** Z. 213 prüft beim Entfernen nur `sg.art === 'spur'`, nicht die Ampel.
8. **Bauzettel Kopf sagt „`verkehr.js` bleibt unverändert“.** `verkehr.js` hat aber vier B5-Stellen (Z. 392, 397, 499, 614; Commit bac002c).
9. **Kern Z. 9 behauptet „entschieden nach Vorschlag … Wahlen W34–W37 in docs/plan/wahlen-b.md“.** In `wahlen-b.md` stehen W34–W37 nicht (grep leer).

## 3. Wo die Prüfung nicht misst, was sie behauptet
1. **`SOLL.weg_m` wird nirgends benutzt, `SOLL.erz_m` nur als `erz_m − 10` (P15).** Damit misst die Prüfung keinen der beiden Abstände. Folge: Abweichung 2.3 unbemerkt, und K44 (Kern nimmt den Wagen nie selbst weg, nur die Blase) bleibt grün.
2. **Sollwerte kopiert statt aus SOLL.** `aufSpur0` (Prüfung Z. 69) und `einsatzFahrt` (Z. 71) sind Abschriften von `auf0` und `einsatzFahrt` aus dem Kern. P2 (Lage im Bogen = Ende der Herkunftsrichtung) und P4 messen damit die Formel des Kerns gegen sich selbst.
3. **P13 misst sich selbst.** `verkehr.js` wird gegen `test/k3-stand-b.json` geprüft, und dieser Stand wurde im selben Bau nachgezogen (Commit bac002c „P13 (Stand nachgezogen)“). Eine Änderung an `verkehr.js` kann P13 nicht mehr zeigen.
4. **P3 hat 5 s Gnade, länger als jede Fahrt über der Grenze.** Gemessen (`p3.js`): Schon der unveränderte Kern fährt auf Streife bis 9,71 m/s (1,71 m/s über der Grenze, 20 Runden am Stück). K18 (Streife 8,5 m/s, längste Folge 51 Runden) und K19 (Einsatz 1,3 × Straße, 69 Runden) bleiben grün.
5. **Waise wird nur auf die Zeit außer Sicht geprüft.** P8 prüft nicht, dass sie steht. K03 (Waise fährt mit Blaulicht und 17 m/s weiter) bleibt grün.
6. **Fall „Waise im Blick“ kommt in keinem Lauf vor, ohne dass die Prüfung das meldet.** K04 (Waise auch im Blick entfernt) bleibt grün, P7 hat für Waisen keinen Fall.
7. **Stehende Einheiten ohne Wagen werden nie gezählt.** Der Geist-Zähler nimmt nur fahrende (`faehrt` braucht `zr`). K25 bleibt grün: Halt, Sperre, SEK und Einsatz vor dem Ausrücken bekommen dort nie einen Wagen.
8. **P15 wartet 5 s von 60.** K05 (`halten_s` 6 statt 60) bleibt grün.
9. **P11 prüft das Verfallen der Meldung nur zwischen 360 s und 1 875 s.** K11 (`unfall_warte_s` 600 statt 1 800) bleibt grün.
10. **P11 läuft ohne Fahndung.** Die Regel „nimmt keine Streife aus der Fahndung“ wird dort nie geprüft. K13 (Unfall nimmt auch `sucht`/`einsatz`) bleibt grün.
11. **P11 nur mit Streifen, die schon einen Wagen haben.** K43 (Unfall-Streife bekommt nah keinen neuen Wagen) bleibt grün, P4 ebenso.
12. **`a.blaulicht` wird nirgends geprüft, `ohne_ziel_s` auch nicht.** K40 (`a.blaulicht` nie beim Stehen am Unfall, Zugriff oder Sperre) bleibt grün, obwohl die Probe danach zeichnet. K07 (Wagen ohne Ziel steht nie) bleibt grün.
13. **P4 „Streife hält bei Rot“ kann leer sein.** `rot_geprueft` zählt jede Einfahrt in einen Knoten, nicht die Fälle, in denen eine Streife an Rot ankam. Ein leerer Fall würde nicht gemeldet. Dazu K21 (immer der letzte Bogen, auch von einer anderen Spur): grün. Ob der Verkehr den erzwungenen Spurwechsel sauber auflöst, misst keine Prüfung.

## 4. Sprungpunkt-Texte (`welt3.py` Z. 952–976)
1. **„Gemessen: art/karte3/ausbau-b/b5-test.txt (P1–P15)“:** Die Datei gibt es um 02:10 nicht.
2. **„bis 245 m … ab 255 m“:** stimmt mit dem Kern, nicht mit dem Bauzettel (255/260). Eine der beiden Seiten ist falsch.
3. **„auf Streife höchstens 29 km/h“:** gemessen bis 9,71 m/s (35 km/h, unveränderter Kern, Markt; siehe 3.4).
4. **„ist keiner frei, wartet sie dort bis 60 s“:** gemessen sind nur 5 s (siehe 3.8).
5. **„Hält die Einheit (Zugriff, Sperre), bremst der Wagen weich und steht“:** Eine Sperre als Wagen ist nie gemessen (K25 grün). Sie erscheint schon stehend (`setze`, v = 0) und bremst daher nie. P10-Zahlen (100 s, 78 s; ohne Kern 38 s) stimmen mit dem Lauf.

## Eigene Fehlervarianten (Kopie von `src/k3`, eine Stelle in `polizeiwagen.js`; `--kerne … --mutation --nur …`)
| Name | Stelle | Ergebnis |
|---|---|---|
| K01 | `weg_m` 255 → 100 | rot P1, P6 |
| K02 | `erz_m` 245 → 200 | rot P1, P5, P6, P7 |
| K03 | Waise: Blaulicht an, `vmax` 17, ohne Bremsen (Z. 183) | **grün** |
| K04 | Waise auch im Blick entfernt (Z. 182) | **grün** |
| K05 | `halten_s` 60 → 6 | **grün** |
| K07 | `ohne_ziel_s` 0,5 → 1e9 | **grün** |
| K09 | Unfall-Fahrt im Modus `streife` (Z. 166) | rot P11 |
| K11 | `unfall_warte_s` 1 800 → 600 | **grün** |
| K13 | Unfall nimmt auch `sucht`/`einsatz` (Z. 164) | **grün** |
| K16 | Halteziel 10 m zu spät (Z. 222) | rot P11 |
| K18 | Streife `vmax` + 0,5 m/s (Z. 217) | **grün** |
| K19 | Einsatz `wunsch` 1,2 → 1,3 (Z. 217) | **grün** |
| K21 | immer letzter Bogen statt der eigenen Spur (Z. 85) | **grün** |
| K25 | stehende Einheit bekommt nie einen Wagen (`setze`) | **grün** |
| K26 | Wagen 10 m vor der Einheit gesetzt (Z. 134) | rot P1, P5, P9 |
| K32 | stehend `a.warten` nicht zurückgesetzt (Z. 115) | rot P9 |
| K39 | Ankunft auch bei `einsatz` (Z. 229) | rot P10 |
| K40 | `a.blaulicht` nur bei Einsatzfahrt (Z. 216) | **grün** |
| K41 | beim Aussteigen `zustand` → `sucht` (Z. 192) | rot P10 |
| K42 | Unfall „angekommen“ nach 60 s ohne Wagen (Z. 170) | rot P11 |
| K43 | Unfall-Streife bekommt keinen neuen Wagen (`setze`) | **grün** |
| K44 | `weg_m` → 1e9 (nur die Blase nimmt weg) | **grün** |
| K45 | `kurz`-Ziel 15 m verschoben (Z. 191) | rot P10 |

## Behebung (Lauf 7, 29.11., 02:1x–02:4x; Fassung 2 von Kern, Prüfung, Bauzettel)
**1. Was es in echt so nicht gibt**
1. Streife 8 m/s: bleibt – die Zahl gehört Polizei I (`v_streife`, gamedesign-1125.md Lauf 7); der Wagen fährt wie seine Einheit, sonst springt die Lage beim Übergang. GTA 3 36–48 km/h steht als Frage an den Projektinhaber im Kurzstand (W35).
2. Einsatzwagen bei Rot: behoben in `verkehr.js` (markiert) – höchstens 30 km/h in den Knoten, vorher bremsen (StVO § 35 Abs. 8); neue Prüfung `k3-dynamik` D15, Gegenproben G05–G07 (W38).
3. Unfall-Einsatz endet mit fremder Fahndung: behoben – nach `ende()` setzt der Kern den Unfall-Einsatz fort (P11 „in der Fahndung“, M51).
4. Anfahrt 31–34 Spielminuten: so lange wie jeder Einsatz von Polizei I (Bewegung in echten Sekunden, Fristen in Spielzeit; gamedesign-1125.md Lauf 7: Median 22,8 Spielminuten); Sollwert in P11: abstrakte Fahrzeit × 1,5 + 60 s; das Warten von 30 Spielminuten gilt bis zur Zuteilung, nicht bis zur Ankunft (Bauzettel W37).
5. Sperre auf der Spur: als Platzhalter benannt („Wagen quer“ von GTA 3 nicht gebaut; Bauzettel, Sprungpunkt-Text).
6. Spielzahlen: im Bauzettel und in W34–W38 als Spielzahlen ohne Polizei-Quelle benannt, mit Herkunft (Blase, ÖPNV, Polizei II).
**2. Regel nicht oder falsch umgesetzt**
1., 2. Waise: bremst gleichmäßig, steht fest, ohne Blaulicht (P8 Szene „Waise im Blick“, M44–M46).
3. Abstände: Bauzettel auf 245/255 m nachgezogen (mit Grund); Prüfung misst beide (P1 Erscheinen ≤ 245 m, P7 weit außer Sicht fort ab 255 m; M56, M57).
4. Zugriff als Ankunft nur mit Wagen; P12 „alles im Blick“ vergleicht die ganze Welt mit Fahndung und Zugriff mit der Welt ohne Kern (M53).
5. „Wendet bis 40 m“: mit Wagen nicht möglich (der Verkehr fährt nicht rückwärts) – bis 30 m steigen die Beamten aus, weiter um den Block; im Bauzettel und W36 begründet.
6. Unfall-Fahrt mit Ausrücken (1 Spielminute; P11, M52).
7. Nie wartend an Rot fort (P7, Kern).
8. Bauzettel-Kopf berichtigt (vier markierte Stellen in `verkehr.js`, Abschnitt 5).
9. W34–W38 in `wahlen-b.md` eingetragen.
**3. Prüfung**
1. Abstände gemessen (siehe 2.3). 2. `aufSpur0`/`einsatzFahrt` sind die Regeln des Bauzettels (W34, W35) – dazu Szenen, die Verhalten messen (freie 50er-Straße, Ausrücken). 3. P13 gegen den bewusst eingetragenen Stand (W4); die Wirkung messen die Pflichtprüfungen (`b5b-nach-*.txt`). 4. Gnade 2 s, Kern begrenzt das Tempo selbst; Szene mit Ober- und Untergrenze (M54, M59, M25). 5., 6. Szene „Waise im Blick“. 7. P9: die stehende Einheit bekommt ihren Wagen stehend (M49). 8. P15 wartet 59 s und prüft das Weiterfahren nach 60 s (M47). 9. P11 bedient nach 55 echten s (1 650 Spielsekunden) noch (M39 bleibt). 10. P11 „in der Fahndung“. 11. P11 verlangt, dass die Streife ohne Wagen losfährt und nah ihren Wagen bekommt (M58). 12. Balken im Beobachter nach Regel (M50); „ohne Ziel steht“ in P9 (M48). 13. P4 verlangt Runden, in denen eine Streife an Rot wartet; P5 meldet einen Spurwechsel, wenn der Bogen aus der alten Spur ging (M55). Dazu: ein Abbruch im Kern ist jetzt rot (M12 „lädt nicht“ zählte als grün).
**4. Sprungpunkt-Texte** – nach dem Lauf der Prüfung Fassung 2 gegen `b5-test.txt` neu gelesen (Abstände, Tempo, Warten, Stehen, Festnahme-Zahlen).
