# Bauzettel Mitfahren (ÖPNV II, Teil 9a) – Einsteigen, Mitfahren, Vorspulen, Fahrschein, Kontrolleure (Gamedesign-Lauf 10, 26.11.2026, 12:2x; Fassung 1)

Auftrag 2026-11-26-1223-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46: „Taxi wie in GTA (winken, mitfahren, vorspulen, zahlen), Kontrolleur als gelegentliche Kontrolle“.

**Teilung von Paket 9 (entschieden nach Vorschlag, kippbar):** 9a (dieser Lauf) = Mitfahren im Bus mit allem, was dazugehört; 9b (nächster Lauf) = Taxi und Straßenbahn **auf demselben Mitfahren-Kern**. Grund: „lieber ein Paket fertig und geprüft als viel und halb“; Paket 9 ist das größte.

## 1. Was gebaut wird
`src/k3/mitfahren.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `folgen` **nach** ÖPNV I, eigener Zufallsstrang `mitfahren`). Abhängigkeiten nur als Übergabe (F68): ÖPNV I `O` (`oepnv.js`, unverändert), Verkehr `V`, Geld `G`, `fahndung()` (Stufe, Polizei I – in der Probe; sonst 0), `sprung()` (Verkehr räumen wie der Motor bei einem Sprung).
1. **Einsteigen** – nur zu Fuß, bis 4 m am Haltestellenschild, wenn ein Bus dieser Linie im Dienst **an diesem Halt steht**. Zwei Arten: „mit Fahrschein“ (ein Schein aus dem Portemonnaie wird entwertet; ohne Schein kauft man ihn beim Fahrer, 3,20 DM bar, schwarz zuerst, an `kasse:oepnv`; ohne Geld kein Einsteigen) oder „ohne Fahrschein“ (schwarz).
2. **Mitfahren echt** – solange die Fahrt dauert, ist der Spieler (Ort) jede Runde die Körpermitte des Busses; der Bus fährt wie in ÖPNV I (der Kern ändert ihn nicht). Am Halt kann man aussteigen.
3. **Aussteigen** – nur, wenn der Bus an einem Halt steht; der Spieler steht danach 1,5 m neben dem Schild auf der Gehwegseite (vom Bus weg). Der Schein ist verbraucht (gilt eine Fahrt).
4. **Endstation** – am Endhalt (Wende bzw. Halt 1) und am ersten Halt nach Betriebsschluss (23 Uhr, Bus fährt zum Depot) muss man aussteigen (der Kern setzt den Spieler hinaus, Ereignis `fahrt_ende` mit Grund).
5. **Vorspulen** – während der Fahrt einen späteren Halt bis zum nächsten Endhalt wählen: die Uhr springt auf die Ankunft des Busses dort laut Fahrplan plus seiner Verspätung jetzt (wie ÖPNV I sie beim Verlassen des Verkehrs rechnet), der Verkehr wird geräumt wie bei einem Sprung, der Bus steht am Ziel, der Spieler steigt dort aus. Nur ohne Fahndung (`erfahrungen.md` 4: „mit Fahndung keine Fahrt“) und nur, wenn der Bus das Ziel vor Betriebsschluss erreicht.
6. **Kontrolleure** – beim Abfahren von jedem Halt (auch für jeden übersprungenen Abschnitt beim Vorspulen) steigen mit Chance 4 % Kontrolleure zu. Mit Schein: nichts. Schwarz: 60 DM bar (schwarz zuerst) an `kasse:oepnv`, danach gilt die Fahrt als bezahlt; reicht das Bargeld nicht: „Personalien aufgenommen“ (offene Forderung 60 DM als Zahl, Platzhalter, kein Geld bewegt) und am nächsten Halt hinaus (beim Vorspulen endet die Fahrt dort). Ereignis `kontrolle`.
7. **Probe:** Entwickler-Menü „Mitfahren (Probe)“: Einsteigen mit Schein / ohne Schein, Aussteigen, Vorspulen bis … (Liste der nächsten Halte), Zettel mit Fahrt, Schein, Kontrolle, offener Forderung; die Figur sitzt im Bus (wird jedes Bild an die Lage des Busses gesetzt). Sprungpunkte „Test: Mitfahren – …“.

## 2. Was nicht gebaut wird
Taxi, Straßenbahn (9b); Wartende Läufer und Fahrgäste als Figuren (R22 bleibt offen); Umsteigen mit einem Schein (gilt eine Fahrt); Halt auf Wunsch (der Bus hält ohnehin an jedem Halt); Kontrolleure als Figuren; Folgen einer offenen Forderung (Mahnung, Polizei); Polizei im Bus (Polizei II kann dich an einem Halt festnehmen wie zu Fuß – nicht eigens geprüft). `oepnv.js`, `verkehr.js`, `geld.js`, `fahren.js`, `fuss.js`, `fundament.js`, Motor, Hauptspieldatei bleiben unverändert.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| ÖPNV I (`oepnv.js`) | `O.busse` (modus, a, halt, runde, vsp, K), `O.halte`, `O.lage_fern`, `O.setze`, `O.zurueck`, `O.scheine` | Einsteigen in einen fahrenden Bus oder an einem anderen Halt; Spieler fährt nach Betriebsschluss mit ins Depot; Vorspulen landet woanders als der Bus | M1, M5, M6 |
| Verkehr (`verkehr.js`) | `V.autos`, `V.koerper`, `V.entferne` | Spieler außerhalb des Busses, während er mitfährt; Bus mit Spieler verschwindet; Reste in `belegt` nach dem Vorspulen | M3, M9 |
| Geld (`geld.js`) | `bezahle`, Topf `kasse:oepnv` | Geld aus dem Nichts; Kauf ohne Geld; Strafe trotz Schein; doppelte Strafe | M2, M7 |
| Polizei I | `fahndung()` (Stufe) | Vorspulen mit Fahndung | M6 |
| Fundament | Uhr (Sprung beim Vorspulen), Ereignisse `fahrt_beginn`, `fahrt_ende`, `kontrolle` | Uhr läuft rückwärts | M6 |
| Probe (Motor) | Figur `sp` an die Lage des Busses, `k3sprung` beim Vorspulen | Figur läuft aus dem fahrenden Bus | Ladetest |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Einsteigen | bis 4 m am Schild, Bus dieser Linie steht an diesem Halt im Dienst, zu Fuß | **A** (Schild steht 4,5 m von der Spurmitte, `oepnv-daten.json`: L1-H01 sx 406,8 / x 411,3) |
| Fahrschein beim Fahrer | 3,20 DM wie am Automaten | `preise.json` → `bus` 3,2; gleicher Preis **A** |
| Schein gilt | eine Fahrt (ein Bus, bis zum Aussteigen) | **A**; 1996 galt ein Einzelschein meist mit Umsteigen (keine Quelle gelesen) |
| Kontrolle | 4 % je Abschnitt (Abfahrt an einem Halt), auch beim Vorspulen | **A**, abgestimmt: bei 3 Abschnitten wird eine Fahrt zu 11,5 % kontrolliert, Schwarzfahren kostet dann im Mittel 6,90 DM statt 3,20 DM (lohnt sich nicht; bei 1 Abschnitt 2,40 DM – lohnt knapp). Vorbild: rund 5 % Schwarzfahrer in Berlin 1993 (taz 30.04.1993), 1,8–5 % Fahrgeldhinterziehung in Großstädten 1987 (BT-Drs. 13/490) |
| Erhöhtes Beförderungsentgelt | 60 DM, bar; danach gilt die Fahrt als bezahlt | Entscheidung 25.11. („60 DM Strafe“); 60 DM seit 30.07.1989 (BT-Drs. 13/490; taz 03.10.1989); „Fahrt gilt dann als bezahlt“ **A** |
| Kein Geld | Forderung 60 DM offen (Zahl), am nächsten Halt hinaus | **A** (Personalien aufnehmen; Folgen später) |
| Endstation | am Endhalt hinaus; nach 23 Uhr am nächsten Halt hinaus | **A** (übliche Ansage „Endstation, bitte alle aussteigen“) |
| Vorspulen | Ziel bis zum nächsten Endhalt; Uhr = Ankunft laut Plan + Verspätung jetzt; nur ohne Fahndung; Ankunft vor 23 Uhr; dort aussteigen | `erfahrungen.md` 4 („mit Fahndung keine Fahrt“); Rest **A** |
| Aussteigen | 1,5 m neben dem Schild, vom Bus weg | wie der Sprungpunkt am Halt in ÖPNV I (`welt3.py`, `_halt_punkt`) |

## 5. Prüfung zuerst (`test/k3-mitfahren.cjs`, vor dem Kern; Ausgangswert `art/karte3/mitfahren-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58): `spurnetz.json`, `oepnv-daten.json`, `geld-orte.json`, `belegung-sa.json`, `lage.json`. Sollwerte in der Tabelle SOLL des Tests (F66). Szenen: Bus mit „hierher“ an einen Halt geholt, Spieler am Schild.
| Nr. | Regel | Messung |
|---|---|---|
| M1 | Einsteigen | 3,9 m ja / 4,1 m nein; fahrender Bus nein; Bus an einem anderen Halt nein; im Auto nein; Feierabend-Bus nein; schon in einer Fahrt nein |
| M2 | Fahrschein | mit Schein: Schein −1, kein Pfennig bewegt; ohne Schein: genau 320 Pf an `kasse:oepnv`, schwarz zuerst; 3,19 DM → nicht eingestiegen, nichts bewegt; „ohne Schein“: nichts bewegt; Geld-Prüfung 0 |
| M3 | Mitfahren | jede Runde Spieler ≤ 0,5 m an der Körpermitte des Busses (fahrend und stehend), über mindestens 3 Halte; der Bus bleibt im Verkehr |
| M4 | Aussteigen | nur stehend (fahrend nein); danach 1,5 m neben dem Schild (±0,3), auf der Seite vom Bus weg; Fahrt zu Ende; danach Einsteigen ohne Schein kostet wieder |
| M5 | Endstation, Feierabend | am Endhalt hinaus (Grund `endhalt`), nicht vorher; um 23 Uhr am nächsten Halt hinaus (Grund `feierabend`), Spieler nie in einem Bus außer Dienst |
| M6 | Vorspulen | Uhr springt genau auf die eigene Rechnung (Plan aus der Tabelle des Tests + Verspätung); Spieler am Ziel neben dem Schild; Bus steht dort; nur vorwärts bis zum Endhalt (rückwärts, hinter dem Endhalt, andere Linie nein); mit Fahndung nein; nach 23 Uhr nein; kein Rest in `belegt`/`geparkt`; Uhr nie rückwärts |
| M7 | Kontrolle | Häufigkeit je Abschnitt im Langlauf zwischen 2,5 und 5,5 % (n ≥ 2 000, Binomial); beim Vorspulen je übersprungenem Abschnitt gewürfelt; mit Schein nie Geld; schwarz genau 6 000 Pf, einmal je Fahrt; zu wenig Geld: Forderung +6 000, nichts bewegt, am nächsten Halt hinaus (auch beim Vorspulen dort) |
| M8 | Erwartung | Schwarzfahren über 3 Abschnitte kostet im Mittel mehr als der Fahrpreis (gemessen im Langlauf) |
| M9 | Robustheit | Bus fällt aus dem Verkehr (Sprung) → Fahrt endet (`verloren`), keine Fahrt ohne Bus; Langlauf: 0 Fahrten verloren ohne Sprung |
| M10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; ÖPNV I ohne Fahrt mit und ohne Mitfahren gleich; `oepnv.js`, `verkehr.js`, `geld.js`, `fahren.js`, `fuss.js`, `fundament.js` unverändert (Commit a993412) |
Gegenproben: Mutationen des Kerns (F65) in `test/k3-mitfahren-mutationen.cjs`, je Zahl der Regeln mindestens eine (F71), jede vorher auf Wirkung geprüft (F72).

## 6. Was unbemerkt falsch sein kann
- Die Figur im Motor läuft aus dem Bus (Tasten): die Probe setzt sie jedes Bild zurück; Ladetest misst den Abstand.
- Der Verkehr bremst den Bus wegen des Spielers als Hindernis (`K3V.hindernisse` am Spieler): gesucht wird erst ab der Front – Ladetest misst, dass der Bus mit Spieler fährt.
- Vorspulen landet an einem Halt, an dem der Bus laut Plan gar nicht steht (Runde falsch): M6 rechnet selbst.
- Die Uhr springt, Systeme mit Fristen (Wirtschaft) rechnen nach – wie „30 Spielminuten warten“ der Probe Polizei II.

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand 26.11., Lauf 9): Entscheidungen 25.11. („echt mitfahren, mit Vorspulen“; „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM Strafe“), Nachtrag 13:46 („Kontrolleur als gelegentliche Kontrolle“).
- `docs/plan/erfahrungen.md` Abschnitt 4 (Stand 13.11.): Bus „Schnellreise … mit Fahndung keine Fahrt; später eine echte Linie …, man wartet, steigt ein und wieder aus“; Taxi „Vorspulen möglich“.
- `docs/plan/verbindungen.md` (Fassung 3), 5.3: „Fahrer mit Ziel … dort halten, Leute aus- und einsteigen lassen“.
- `docs/plan/re3-studie.md` R10 (Auftrag je Auto), R22 (Haltestelle mit Warteschlange – offen).
- `docs/plan/bauzettel-oepnv-gd.md` (Fassung 2): Schnittstellen, Halt 8 s, Takt, Betrieb 5–23 Uhr.
- `daten/preise.json` → `bus` 3,2.
- Netz (gelesen 26.11.2026): Bundestag Drucksache 13/490 vom 13.02.1995 (https://dserver.bundestag.de/btd/13/004/1300490.pdf) – erhöhtes Beförderungsentgelt nach der Verordnung von 1970, „zuletzt geändert … vom 30. Juli 1989“, 60 DM; Fahrgeldhinterziehung Hamburg 1,8 % (1987), München bis 2,3 %, U-Bahn Berlin 4,4 %, Köln 4,3 %, VRR 5–8 %. taz 03.10.1989 (https://taz.de/Schwarzfahren-bleibt-in/!1796344/): „Schwarz 60“. taz 30.04.1993 (https://taz.de/Schwere-Zeiten-fuer-Schwarzfahrer/!1618556): „rund fünf Prozent aller Fahrgäste sind ohne Fahrschein unterwegs“ (Berlin). Ob man nach Zahlung weiterfahren darf: in keiner gelesenen Quelle (→ **A**).

## Quellen-Abgleich
| Quelle | Stand | im Bau |
|---|---|---|
| E-V2 (erfahrungen.md 4: Bus als echte Linie, ein- und aussteigen) | drin | Einsteigen, Mitfahren, Aussteigen |
| R10 (Auftrag je Auto) | drin | Bus behält seinen Auftrag; Mitfahren ändert ihn nicht |
| R22 (Haltestelle mit Warteschlange) | offen | keine Wartenden (9b oder später) |

## Annahmen
1. **Der Verkehr nimmt einen Bus mit dem Spieler darin nie heraus** – geprüft im Code `verkehr.js`: Blase entfernt nur bei Abstand > 260 m oder > 120 m und `steht` > 5; „hängt“ (> 45 s) nur außer Sicht; der Spieler ist 0 m entfernt und sieht den Bus. ÖPNV I entfernt nahe Busse nur über 260 m außer Sicht.
2. **Der Spieler als Hindernis bremst den Bus nicht** – geprüft: `hindernis()` sucht ab `a.d + 0,5` (Front) nach vorn; die Körpermitte liegt 6 m dahinter.
3. **`lage_fern` liefert zur Planankunft „steht am Halt j“** – geprüft im Code: für `i > 0` gilt `tau ≥ an[i] && tau < ab[i]`, für Halt 0 `tau ≥ an[0]`; die Runde bleibt dieselbe wie bei der Abfahrt.
4. **Endhalte sind Halt 0 und der Halt mit Index `hin − 1`** (Feld `ende`) – geprüft in `oepnv-daten.json`: je Linie genau zwei Halte mit `ende: true` (L1-H01/H06, L2-H01/H04, L3-H01/H06).
5. **Einsteigen am Endhalt 1 gilt für die nächste Runde** – ÖPNV I zählt die Runde dort weiter (`halt_an`, `setze` am Halt 0).
