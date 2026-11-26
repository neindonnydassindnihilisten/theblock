# Bauzettel Straßenbahn – Linie T1 auf dem Gleis der Karte, Endstellen mit Gleiswechsel, Mitfahren (Gamedesign-Lauf 12, 26.11.2026, 18:3x; Fassung 2 nach Messung und zweitem Prüfer, 19:0x) – Paket 9c

Auftrag 2026-11-26-1826-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„wenige Linien mit festem Takt (Vorbild nur grob) … Kontrolleur als gelegentliche Kontrolle“**; Entscheidung 25.11.: **„echt mitfahren, mit Vorspulen (Taxi, Bus, Bahn)“**.

## 1. Was gebaut wird
`src/k3/strassenbahn.js` – **erbt den Kern ÖPNV I** (`class Strassenbahn extends Oepnv`, `oepnv.js` unverändert; Übergabe `o.oepnv_kern`, F68). Fern/nah, Halten, Verspätung, Betrieb nach der Uhr, Fahrschein, `hierher` sind dieselben wie beim Bus (eine Wahrheit); neu sind nur der Fahrplan mit Gleiswechsel, der Wagen, die Gleisbindung und die geteilten Fahrscheine.
1. **Daten** (`tools/karte3/tram_daten.cjs` → `art/karte3/tram-daten.json`, Format wie `oepnv-daten.json`): eine Linie T1 (Platzhalter) auf den 22 Richtungen mit Feld `tram` zwischen Nordtor (Knoten 7, Wallring) und der Endstelle (Knoten 63, Ort „Endstelle und Kaufhalle“ der Karte); 144/145 (Magistrale nördlich der Endstelle, „weiter als Landstraße nach Norden“) gehören nicht dazu. **Innere Spur** (Gleis in Straßenmitte, straßenbündig – Autos fahren auf dem Gleis mit); an jeder Kreuzung der gerade Bogen innen → innen. Halte: Nordtor, Bahnhof (Bahnhofsvorplatz), Nordvorstadt, Plattenstraße, Endstelle – beide Richtungen; Schild auf dem Gehweg 1 m hinter dem Bordstein (Fahrgäste gehen über die äußere Spur, wie an Haltestellen ohne Insel).
2. **Endstellen ohne Schleife:** Die Karte hat keine Wendeschleife (geprüft: die kürzeste Runde über andere Straßen ist an jeder Gleis-Richtung 833–1 738 m). Deshalb **Zweirichtungswagen mit Gleiswechsel**: an jeder Endstelle ein Ankunfts-Halt (Gleis der Ankunft, nur aussteigen, eigenes Schild rechts – Fassung 1 teilte das Schild der Abfahrt, man stieg links über das Gegengleis aus, zweiter Prüfer 1.4) und ein Abfahrts-Halt auf dem Gegengleis an derselben Stelle (gespiegelt). Nach dem Halt an der Ankunft (8 echte s) setzt der Kern den Wagen auf das Gegengleis (4,76 m zur Seite), wenn dort kein Wagen der Spur bis 3 m vor und hinter ihm steht und kein Wagenkasten seinen Kasten berührt (nicht `platzFrei`: dessen 9-m-Feld sperrte auch die Autos, die hinter der Bahn warten – gemessen: zwei Bahnen dahinter nach 45 s herausgenommen); sonst wartet er. Angekommen an der Abfahrt gilt er 4 echte s später (Zeit des Gleiswechsels wie im Plan); dort Wende laut Plan 20 echte s – eine verspätete Bahn kürzt sie wie der Bus bis auf 8 s (Puffer). Sichtbar ist der Gleiswechsel als Sprung zur Seite (Platzhalter; Frage im Schlussbericht).
2a. **Betriebsschluss:** Eine Bahn, die nach 23 Uhr im Blick an der Endstelle steht, wechselt das Gleis und bleibt an der Abfahrt stehen, bis sie außer Sicht ist (dann rückt sie ungesehen ein); sie fährt nicht leer zurück (zweiter Prüfer 1.9). Wird eine Bahn, die vor dem Gleiswechsel wartet, aus dem Verkehr genommen, rechnet sie fern ab jetzt weiter (die Wartezeit geht nicht verloren, zweiter Prüfer 2.4).
3. **Fahrplan** wie ÖPNV I (Weg ÷ (0,7 × Straßentempo), Halt 8 s, Wende 20 s, Rest des Umlaufs dehnt die Fahrzeiten), Gleiswechsel 4 echte s (nicht gedehnt). **Takt 30 Spielminuten** (= 1 echte Minute), Betrieb 5–23 Uhr. Wagen 18,1 m.
4. **Nah** als Auto im Verkehr (Typ `tram`, Klasse `gross`), Weg nur über das Gleis; fern Lage im Fahrplan. Im Gleiswechsel-Abschnitt erscheint kein fahrender Wagen (nur stehend an der Abfahrt).
5. **Fahrscheine gemeinsam mit dem Bus** (ein Verkehrsbetrieb): `scheine` der Bahn ist derselbe Zähler wie beim Bus (Übergabe `o.scheine_von`); Automat an Nordtor, Bahnhof, Endstelle (Abfahrt); Kasse `kasse:oepnv`.
6. **Mitfahren** über eine zweite Instanz von `mitfahren.js` (unverändert) auf dem Kern Straßenbahn: einsteigen bis 4 m am Schild (nicht am Ankunfts-Halt), echt mitfahren, aussteigen am Halt, vorspulen bis zur Endstelle, Kauf „beim Fahrer“ = am Automaten im Wagen (gleicher Preis), Kontrolleure 4 %, 60 DM.
7. **Probe-Spieldatei:** Wagen als langer Kasten mit hellem Dachstreifen (Platzhalter), Schild als Säule, Zettel, Entwickler-Menü „Straßenbahn (Probe)“, Sprungpunkte „Test: Straßenbahn – …“.

## 2. Was nicht gebaut wird
Gleise und Oberleitung als Bild (der Motor zeichnet keine), Wendeschleife in der Karte (Generator), Haltestelleninseln, Vorrang der Bahn an Ampeln, Schrittgeschwindigkeit der Autos rechts neben der haltenden Bahn (StVO § 20 Abs. 2 – der Verkehr kennt es nicht), zweite Linie, Umsteigen mit einem Schein, Fahrgäste als Figuren, Nachtbetrieb. `oepnv.js`, `mitfahren.js`, `verkehr.js`, `fahren.js`, `fuss.js`, `geld.js`, Motor, Hauptspieldatei unverändert.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| ÖPNV I (`oepnv.js`) | Vererbung; `linien`, `halte`, `busse`, `lage_fern`, `setze`, `abfahrt`, `zurueck`, `kaufe_schein`, `hierher` | Bus-Logik verändert; Bahn als Bus gezählt | S10 (Bus-Prüfsumme gleich) |
| Verkehr (`verkehr.js`) | `neu`, `entferne`, `platzFrei`, `parkziel`/`parks`, `autos` | Bahn neben dem Gleis (andere Richtung, äußere Spur); im Blick erscheinen/verschwinden; Zusammenstoß; Wagen bleibt nach dem Gleiswechsel doppelt | S3, S4, S6, S7 |
| Mitfahren (`mitfahren.js`, zweite Instanz) | `busse`, `halt_bei`, `planzeit`, `zurueck`, `setze`, `lage_fern`, `R`, `scheine` | einsteigen am Ankunfts-Halt; Fahrt über die Endstelle hinaus; vorspulen landet neben dem Halt | S8 |
| Geld | `bezahle` (Topf `kasse:oepnv`) | Geld aus dem Nichts; Schein doppelt | S9 |
| Probe | `sichtbar`, Zeichen-Haken, Sprung | Bahn als Geist nach dem Sprung | Ladetest |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Linie | T1 Nordtor – Bahnhof – Nordvorstadt – Plattenstraße – Endstelle, 968 m je Richtung (gerechnet über die Stücke), 5 Halte je Richtung | Karte: Feld `tram` (Magistrale, Bahnhofstraße), Ort „Endstelle und Kaufhalle“, `lage.json`: „mit Straßenbahn bis zur Endstelle“ |
| Haltabstand | 190–351 m | eigene Wahl (Karte gestaucht); Bus ≈ 350 m |
| Gleis | innere Spur, straßenbündig | Karte: Spuren d 2,38 / 6,12 m auf 16 m Fahrbahn, keine eigene Gleistrasse |
| Wagen | 18,1 m, Zweirichtung | Tatra KT4D: 18,1 m, 2,2 m breit, 65 km/h (Wikipedia „Tatra KT4“); der KT4D wurde 1974–1990 u. a. an Frankfurt (Oder), Plauen, Görlitz, Cottbus, Brandenburg geliefert. **Zweirichtung gibt es bei diesem Vorbild nicht** (Einrichtungswagen, Türen rechts – zweiter Prüfer 1.1); nur nötig, weil die Karte keine Schleife hat – Frage |
| Takt | 30 Spielminuten (1 echte Minute), 5–23 Uhr | Plauen heute 15 min werktags, 30 min sonst (Wikipedia „Trams in Plauen“); Frankfurt (Oder) 20/30 min (2022) – Takt in echter Zeit gewählt wie beim Bus, doppelt so dicht wie der Bus |
| Halt / Wende / Gleiswechsel | 8 / 20 / 4 echte s | wie ÖPNV I, ohne eigene Quelle (in echt dauern Wende und Fahrerwechsel Minuten – zweiter Prüfer 1.2, 1.3); Gleiswechsel **A** |
| Fahrschein | 3,20 DM, gemeinsam mit dem Bus, Automat an Nordtor, Bahnhof, Endstelle; im Wagen gleicher Preis | `preise.json` → `bus`; Entscheidung 25.11. („Schein am Automaten oder beim Fahrer“) |
| Kontrolle | 4 % je Abfahrt, 60 DM | wie Mitfahren (Lauf 10) |

## 5. Prüfung zuerst (`test/k3-strassenbahn.cjs`, vor dem Kern; Ausgangswert `art/karte3/strassenbahn-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58). Sollwerte in der Tabelle SOLL des Tests (F66).
| Nr. | Regel | Messung |
|---|---|---|
| S1 | Daten | alle Halte auf `tram`-Richtungen, innere Spur, im Fenster (Heck ≥ 7 m, Front ≤ Länge − 20 m); Wege lückenlos nur über `tram`-Richtungen, nur gerade Bögen innen → innen; Ankunft = Spiegel der Abfahrt (±0,2 m); Schild auf dem Gehweg rechts der Fahrtrichtung; Automaten Nordtor/Bahnhof/Endstelle (Abfahrt); Linie 900–1 100 m, Haltabstand 180–400 m |
| S2 | Fahrplan | Takt genau 1 800 s an jedem Abfahrts-Halt; Gleiswechsel 4 echte s; Wende 20 s an beiden Abfahrten der Endstellen; Halt 8 s; Umlauf = n × Takt; Plan aus der Tabelle des Tests nachgerechnet |
| S3 | Gleis | jede Lage eines Bahnwagens im Verkehr (Langlauf, jede 3. Runde) auf einer Gleis-Richtung (innere Spur) oder einem Gleis-Bogen, Länge 18,1 m, Klasse `gross`; fern jede Lage = eigene Planlage des Tests (±1 m) |
| S4 | Erscheinen | nie im Blick, nie unter 110 m (außer stehend am Halt), nie im Blick verschwunden (außer Gleiswechsel); Spieler fern → keine Bahn im Verkehr; 3 Uhr keine |
| S5 | Halten | hält an jedem Halt der Reihenfolge, ≥ 8 echte s, nie vor dem eigenen Plan |
| S6 | Gleiswechsel | Szene an beiden Endstellen: Wagen steht an der Ankunft, nach 8 s auf dem Gegengleis am Abfahrts-Halt (ein Wagen), dort ≥ 4 + 8 s und nicht vor Plan; Sperren auf dem Gegengleis 90 s (Auto an der Abfahrt, Auto 1,6 m vor der Front, Spurwechsler an drei Stellen) → wartet; Autos hinter der Bahn sperren nicht; fern im Gleiswechsel mit Spieler 150 m daneben kein fahrender Wagen; aus dem Verkehr genommen beim Warten → fern nicht weiter; nach 23 Uhr Gleiswechsel, dann stehen bleiben, außer Sicht einrücken |
| S7 | Verkehr | Zusammenstöße mit Bahn beteiligt = 0 (Zähler), keine Bahn nach 45 s Warten herausgenommen |
| S8 | Mitfahren | zweite Instanz `mitfahren.js`: einsteigen an der Abfahrt Nordtor, echt bis Bahnhof, aussteigen; einsteigen am Ankunfts-Halt abgelehnt; vorspulen bis zur Endstelle (Uhr = eigener Plan ±2 s, Spieler am Schild); an der Endstelle muss man raus |
| S9 | Fahrschein | Schein am Bus-Automaten gekauft → in der Bahn entwertet (gemeinsamer Zähler); Kauf am Automaten der Bahn bis 3 m; Geld-Prüfung 0 |
| S10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; Bus allein mit und ohne Bahn-Kern: gleiche Lagen der Busse (die Bahn ändert den Bus-Kern nicht); `oepnv.js`, `mitfahren.js`, `verkehr.js`, `geld.js`, `fundament.js`, Motor unverändert |
Gegenproben: Mutationen des Kerns (F65) in `test/k3-strassenbahn-mutationen.cjs`, je Regel/Zahl mindestens eine (F71), im selben Modus wie der Vergleichslauf (F73).

## 6. Was unbemerkt falsch sein kann
- Der Verkehr plant den Weg der Bahn neu (festgefahren, Spurwechsel) und sie fährt von der Magistrale ab: S3 misst jede Lage gegen das Gleis.
- Die Bahn wechselt auf der zweispurigen Straße auf die äußere Spur (der Verkehr wechselt, wenn der nächste Bogen es verlangt – alle Bögen sind innen → innen): S3.
- Der Gleiswechsel lässt einen zweiten Wagen stehen oder setzt ihn auf ein Auto: S6.
- Der Bus-Kern ändert sich durch die Vererbung (geteilte Felder): S10.

## 7. Gemessen (26.11.2026, Fassung 2)
- Prüfung `test/k3-strassenbahn.cjs`: **9 von 10**; Gegenproben 30 von 30 rot (`art/karte3/strassenbahn-test.txt`). Langlauf 8 × 260 echte s (Bahnhof, Nordvorstadt, Endstelle, Nordtor; 8 und 22:30 Uhr): rund 47 Bahnen erschienen, keine im Blick oder unter 110 m, keine im Blick verschwunden; rund 36 000 Lagen, alle auf dem Gleis; rund 70 Halte, keiner übersprungen, keiner vor Plan; fern 4 320 Lagen = eigene Planlage ±1 m.
- Umlauf 180 Spielminuten mit 6 Wagen; Gleiswechsel an beiden Endstellen 8,0 echte s nach der Ankunft; Gegengleis 90 s gesperrt → wartet 90 s.
- **S7 rot:** ein Zusammenstoß in 8 Läufen (22:30 Uhr, Kreuzung Magistrale/Plattenstraße): ein Linksabbieger fährt in das Heck der Bahn, deren Front die Kreuzung schon verlassen hat. Ursache im Verkehr (`verkehr.js`, Freigabe G6 sieht nur Wagen im feindlichen Bogen, nicht das Heck eines langen Wagens dahinter) – derselbe Befund wie beim Bus und Lkw (Befund Verkehr, ÖPNV I); mit 12 m statt 18,1 m gab es in denselben Läufen 3 solche Vorfälle. `verkehr.js` ist in diesen Läufen nicht zu ändern – für den Verkehr-/Fahren-Chat.
- Ladetest `test/k3-strassenbahn-welt.cjs` ok: Probelauf Seite = Node auf den Daten der Seite; Nordtor → Bahnhof echt mitgefahren (193 m, Figur 0,00 m neben der Mitte, immer auf dem Gleis), 1,5 m neben dem Schild ausgestiegen; Bahnhof → vorgespult bis zur Endstelle (+63 Spielminuten); Endstelle: Gleiswechsel nach 8,0 s, ein Wagen. Ladetests `k3-mitfahren-welt`, `k3-taxi-welt`, `k3-oepnv-welt`, `k3-geld-welt` ok (Geld kennt die Punkte „Test: Straßenbahn – …“, Prüfkriterium unverändert).
- Selbst gefunden vor dem zweiten Prüfer: (1) `platzFrei` sperrte den Gleiswechsel dauerhaft, weil die Autos hinter der Bahn im 9-m-Feld standen – zwei Bahnen dahinter wurden nach 45 s herausgenommen (eigene Platzprüfung, Szene „Autos dahinter“); (2) die gespiegelte Ankunft lag zu nah an der Kreuzung (Abfahrt jetzt bei Wagenlänge + 20 m).

## Zweiter Prüfer (26.11.2026, 18:5x, Vorlage `pruefer-vorlage.md`; 9 + 7 + 12 Befunde, 8 von 10 eigenen Varianten grün)
**Behoben im Kern bzw. in den Daten:** eigenes Schild der Ankunft rechts der Fahrtrichtung (1.4); nach 23 Uhr bleibt die Bahn an der Endstelle stehen und rückt außer Sicht ein (1.9, 2.5); Gleiswechsel nah 4 s wie im Plan (2.3); Warten vor dem Gleiswechsel bleibt fern erhalten (2.4); keine Abfahrten an der Ankunft (2.6); Zahlen im Bauzettel (968 m, 190–351 m) (2.1).
**Behoben in der Prüfung:** Klasse `gross` (3.1); Spurwechsler an drei Stellen (3.2); Sperre 90 s (3.3); am Halt ±0,5 statt ±3 m (3.4); Szene Endstelle nach 23 Uhr über einen gesetzten Zustand (3.5, 3.6); fern Lage = eigene Planlage ±1 m (3.7); Schlüssel-Fall gestrichen, er konnte nie anschlagen (3.8, F56); Automaten, Linienlänge, Haltabstand, Schild rechts (3.11, 3.12); nach langer Sperre ≥ 4 + 8 s an der Abfahrt. Alle grünen Varianten als Mutationen übernommen.
**So gelassen, mit Grund:** verspätete Bahn kürzt die Wende bis auf 8 s (2.2) – wie der Bus (Puffer an Endhalten, ÖPNV I); `regeln_tram` trägt nur den Gleiswechsel, Takt und Länge kommen über `o.regeln` an den Bus-Kern (2.7); der Sollplan der Prüfung folgt derselben Formel wie der Kern, weil die Formel die Regel des Bauzettels ist (3.10) – Takt, Wende, Gleiswechsel und Abfahrten werden zusätzlich je für sich geprüft.
**Vorgelegt (Fragen im Schlussbericht):** Zweirichtungswagen mit Sprung statt Wendeschleife (1.1, 1.2); Wende 20 s und Betrieb 5–23 Uhr ohne Quelle (1.3, 1.8); 6 Wagen auf 968 m – eine Bahn je echte Minute ist dichter als jede echte Linie (1.5); Autos fahren rechts an der haltenden Bahn mit voller Fahrt vorbei (StVO § 20 Abs. 2, 1.6); Fahrpreis 3,20 DM und Automaten 1996 nicht belegt (1.7).

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand Lauf 11): Entscheidungen 25.11. (echt mitfahren mit Vorspulen, Fahrschein, Kontrolleure), Nachtrag 13:46, Wahlen Lauf 9–11.
- `docs/plan/erfahrungen.md` Abschnitt 4 (Stand 13.11.): Hochbahn „zwei Züge, je Richtung ein Gleis; bremst vor dem Bahnhof, 7 s Halt, fährt an“ – die Haltezeit passt zu 8 s.
- `docs/plan/geschichte.md`: „Hochbahn: gibt es nicht mehr; Karte 3 hat eine Straßenbahn“; `lage.json` → Magistrale „mit Straßenbahn bis zur Endstelle; weiter als Landstraße nach Norden“, Bahnhofstraße „Nordtor – Bahnhofsvorplatz, mit Straßenbahn“.
- `docs/plan/verbindungen.md` (Fassung 3): Wege „Gleise … Schiene mit Zug“; GTA 3–V „Szenarien … fahren feste Stücke und werden danach normaler Verkehr“.
- `docs/plan/bauzettel-oepnv-gd.md`, `bauzettel-mitfahren-gd.md` (Fassung 2): Fahrplan, fern/nah, Mitfahren.
- `daten/preise.json` → `bus` 3,2.
- Netz (gelesen 26.11.2026): Wikipedia „Tatra KT4“ (https://en.wikipedia.org/wiki/Tatra_KT4): 18 100 mm, 2 200 mm, 65 km/h, 4 Türen, KT4D für Berlin, Brandenburg, Cottbus, Erfurt, Frankfurt (Oder), Gera, Görlitz, Gotha, Potsdam, Plauen, Zwickau. StVO § 20 (https://www.gesetze-im-internet.de/stvo_2013/__20.html): an haltenden Straßenbahnen nur vorsichtig vorbei; beim Ein- und Aussteigen rechts nur mit Schrittgeschwindigkeit, notfalls warten (Fassung 2013, für 1996 nicht nachgelesen). Wikipedia „Trams in Plauen“ (https://en.wikipedia.org/wiki/Trams_in_Plauen): 4 Linien, 16,4 km, Takt 15/20/30 min (heute). Wikipedia „Trams in Frankfurt (Oder)“ (https://en.wikipedia.org/wiki/Trams_in_Frankfurt_(Oder)): 5 Linien, 20/30 min (2022), KT4D 1987–1990. Takt 1996 für beide nicht gefunden.

## Annahmen
1. **Das Gleis ist eine durchgehende Kette Nordtor → Endstelle in beiden Richtungen** – geprüft (`tram_daten.cjs`): je 11 Richtungen, an jeder Kreuzung ein gerader Bogen innen → innen (0 fehlend).
2. **Auf den Gleis-Richtungen gibt es keine Bordsteinplätze** – geprüft: 0 Plätze auf `tram`-Richtungen; ein Parkverbot wie beim Bus ist nicht nötig (alle Bögen gerade).
3. **Die Wegsuche für große Wagen kennt keine kurze Schleife an den Enden** – geprüft: kürzeste Runde zurück auf die Gegenrichtung 833 m (Magistrale an der Plattenstraße) bis 1 738 m.
4. **Der Kern ÖPNV I lässt sich erben, ohne ihn zu ändern** – geprüft am Code: Konstruktor baut aus `daten.linien` (mit leerer Liste: nichts), alle übrigen Wege laufen über `this.linien`, `this.halte`, `this.busse`, `K.plan`, `K.st`, `K.daten.wege`, `halte[i].rechts`.
5. **Der Verkehr wechselt die Spur nur, wenn der nächste Bogen es verlangt** (Annahme 4 ÖPNV I) – mit Bögen nur innen → innen bleibt die Bahn innen; S3 misst es.
6. **`platzFrei` prüft 9 m Abstand in der Welt zu jedem Auto** (`verkehr.js` Zeile 100) – der eigene Wagen auf dem Ankunftsgleis (4,76 m daneben) muss vor der Prüfung entfernt sein.
