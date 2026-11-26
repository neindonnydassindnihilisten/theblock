# Bauzettel ÖPNV I – Linien, Halte, Busse im festen Takt, Fahrschein (Gamedesign-Lauf 9, 26.11.2026, 09:3x; Fassung 2 nach Messung und zweitem Prüfer, 10:3x) – Paket 8

Auftrag 2026-11-26-0929-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„wenige Linien mit festem Takt (Vorbild nur grob), Taxi wie in GTA …, Kontrolleur als gelegentliche Kontrolle“** – Taxi, Straßenbahn, Kontrolleure und Mitfahren sind Paket 9.

## 1. Was gebaut wird
`src/k3/oepnv.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `folgen` nach dem Verkehr, eigener Zufallsstrang `oepnv`). Abhängigkeiten nur als Übergabe (F68): Verkehr `V` (`verkehr.js`, unverändert), Geld `G` (`geld.js`, unverändert), `sichtbar(p)`, Daten `oepnv-daten.json`.
1. **Linien und Halte als Daten** (`tools/karte3/oepnv_daten.cjs` → `art/karte3/oepnv-daten.json`): drei Buslinien (Nummern 1–3 als Platzhalter), je Linie Anker (Orte der Karte), Halte rund alle 350–600 m Fahrweg auf Haupt- und Sammelstraßen (Bus hält in der rechten Spur am Fahrbahnrand), Rückweg über die Gegenrichtung, je ein Endhalt an beiden Enden mit Wende dazwischen. Der Weg je Abschnitt kommt aus der Wegsuche des Verkehrs für große Wagen (`V.weg(…, true)`), der Test vergleicht ihn (F58).
2. **Fahrplan im festen Takt**, vom Kern aus den Weglängen gerechnet: Fahrzeit = Weg ÷ (0,7 × Straßentempo) in echten Sekunden × 30 (Spielzeit), dazu 8 echte Sekunden je Halt und 20 echte Sekunden Wende an jedem Endhalt; Umlauf auf ein Vielfaches des Takts aufgerundet, **der Rest verlängert die Fahrzeiten** (Reserve gegen Verspätung; Fassung 1 legte ihn in die Wende – der Bus stand dann bis 70 echte s in der einzigen Spur, zweiter Prüfer 2). Takt 60 Spielminuten (= 2 echte Minuten), Linie 2 und 3 um 20 bzw. 40 Spielminuten versetzt.
3. **Fern = Fahrplan, Betrieb nach der Uhr:** Jeder Bus hat seine Lage aus dem Fahrplan plus seiner Verspätung (Spielsekunden). Am Endhalt schrumpft die Verspätung um den Puffer der Wende (Wende − 8 s). **Betrieb 5:00–22:59 an jedem Halt** (Abfahrten in diesem Fenster); um 23 Uhr rücken alle ein (fern sofort, nah erst nach dem nächsten Halt, außer Sicht), die Verspätung verfällt; um 5 Uhr stehen alle auf ihrer Fahrplanlage. Grund: eine Runde dauert in Spielzeit 5–7 Stunden (Zeit läuft 30-mal schneller als die Wege) – „Runden zu Ende fahren“ hieße Busse die ganze Nacht (zweiter Prüfer 1: in echt fährt der erste Bus vom Endhalt los; hier nicht, Frage im Schlussbericht).
4. **Nah = Auto im Verkehr** (wie der Lieferwagen, `verkehr.js` unverändert): Kommt die Fahrplanlage eines Busses 110–255 m an den Spieler heran und ist sie nicht im Blick (Fassung 1: 230 m – gemessen: ein Bus, der aus der Blickrichtung kommt, ist bis 240 m im Blick und erschien so nie; die Blase nimmt erst ab 260 m weg), setzt der Kern ihn als 12-m-Wagen (`typ 'bus'`, Klasse `gross`) auf seine Spur, mit dem Rest des Wegs bis zum nächsten Halt; der Verkehr fährt ihn. Am Halt hält ihn der Kern fest (Verkehr hinter ihm wartet), mindestens 8 echte Sekunden und nie vor der Abfahrt laut Plan; danach weiter zum nächsten Halt. Steht ein Halt mit Bus laut Plan außer Sicht nah, steht der Bus dort schon. Verschwindet der Wagen (Blase, festgefahren, Sprung), wird er wieder Fahrplan – mit der Verspätung, die er gerade hat (am Halt: mit der Reststandzeit). Fahrend ist er für die Blase ein Auto wie jedes (Fassung 1 schützte ihn wie den Lieferwagen – zweiter Prüfer 11), nur der haltende Bus ist geschützt. Nach Betriebsschluss fährt ein Bus im Blick leer seine Linie weiter bis zum nächsten Halt und verschwindet außer Sicht.
4a. **Parkverbot, wo der Bus fährt und hält** (Bordsteinplätze im Verkehr mit dem Wert `oepnv`, der Motor zeichnet nur `fest`): an den Ecken, um die er abbiegt (15 m), überall, wo sein 12-m-Kasten einen Platz schneidet (Kurven), und je 15 m vor und hinter dem Bus am Halt (StVO § 12 Abs. 3 Nr. 4). Grund: gemessen 26.11. – ohne das streifte der Bus Geparkte (6 in 4 Läufen an Ecken, 82 Proben in 14 Läufen in Kurven); 159 von 6 972 Plätzen.
5. **Fahrschein:** am Automaten (Endhalte, Halte an Markt und Bahnhof), bis 3 m am Haltestellenschild: 3,20 DM aus dem Bargeld (schwarz zuerst wie jedes Bezahlen) an die Kasse des Verkehrsbetriebs (Topf `kasse:oepnv`, bleibt in der Stadt); der Schein liegt im Portemonnaie, bis er beim Einsteigen (Paket 9) entwertet wird. Beim Fahrer kaufen: Paket 9 (dort steigt man ein).
6. **Halte als Plätze** im Fundament (Art `haltestelle`, 8 Plätze) für Wartende in Paket 9; Ereignisse `bus_haelt`, `bus_faehrt` (Ort, Linie, Halt).
7. **Probe-Spieldatei:** Haltestellenschild als Säule (Platzhalter), gelbes Dach auf dem Bus, Zettel am Halt (bis 12 m): Linie, Richtung, nächste Abfahrten (Spieluhr und „in … echten Sekunden“), Bus in der Nähe; Entwickler-Menü „ÖPNV (Probe)“ (Fahrschein kaufen, nächster Bus hierher – setzt die Verspätung so, dass er gleich kommt –, Fahrplan des Halts). Sprungpunkte „Test: Bus – …“.

## 2. Was nicht gebaut wird
Einsteigen, Mitfahren, Vorspulen, Kontrolleure, Strafe 60 DM, Kauf beim Fahrer, Straßenbahn (Gleise der Karte: Magistrale/Bahnhofstraße, Feld `tram`), Taxi, Wartende Läufer an den Halten (`fuss.js` unverändert), Fahrgäste als Zahl, Nachtbus, Sonntagsfahrplan, Haltebuchten (die Karte hat keine), Busse überholen (der Verkehr kennt kein Überholen). `verkehr.js`, `fahren.js`, `fuss.js`, `geld.js`, `tools/welt_motor.html`, Hauptspieldatei bleiben unverändert.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Verkehr (`verkehr.js`) | `V.neu`, `weg`, `ziel`, `parkziel`/`parks` (Ziel „Halt“, eigener Schlüssel), `platzFrei`, `entferne`, `autos`, `geparkt`, `belegt` | Bus erscheint oder verschwindet im Blick; Bus fährt am Halt vorbei; Bus steht ewig; Bus stößt zusammen; Bus auf einer Wohnstraße; Reste in `belegt`/`geparkt` | O4, O5, O7, O9 |
| Fahrplan (fern) | Abfahrt je Halt, Verspätung je Bus | Abfahrt vor Plan; Bus nachts; Takt nicht eingehalten; Lage neben dem Weg | O2, O3, O6 |
| Geld (`geld.js`) | `bezahle`, Topf `kasse:oepnv` | Geld aus dem Nichts; Schein ohne Bezahlen; Kauf fern vom Automaten oder ohne Geld | O8 |
| Fundament | Plätze `haltestelle`, Ereignisse `bus_haelt`/`bus_faehrt`, Uhr | Ereignis ohne Bus am Halt | O5 |
| Probe (Motor) | `sichtbar` = `k3sicht`, Zeichen-Haken, Sprung (`k3sprung` räumt den Verkehr) | Bus bleibt nach einem Sprung als Geist stehen | Ladetest |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Zahl der Linien | 3 Bus (+ Straßenbahn in Paket 9) | „wenige Linien“ (Nachtrag 13:46). Vorbild Stralsund 1996 (≈ 66 000 Einwohner): 11 Linien, 65 km, 187 Halte, 52 Fahrzeuge (Stat. Jahrbuch Stralsund 2018, Tab. 5.3) – bewusst weniger |
| Halte | rund alle 350 m Fahrweg (mindestens 250 m bis zum nächsten Anker), Haupt- und Sammelstraßen, rechte Spur, vorn 25 m nach Spuranfang bis 20 m vor Spurende | klassisches Stadtbusnetz ≈ 350 m (van Nes 2000, zitiert bei Sonnleitner 2014); höchstens 800 m Fußweg zur Haltestelle (Saka 2001, ebd.) |
| Linienführung | Anker: L1 Fischhafen West – Meile – Markt – Ostvorstadt; L2 Platte West – Nordvorstadt – Bahnhof – Tor des Werks; L3 Platte Ost – Gewerbe am Güterbahnhof – Bahngelände – Bahnhof; Endhalt je der nahe Halt mit dem kürzesten Umlauf | Orte der Karte (`lage.json`); Straßenbahn auf der Magistrale Nord–Süd später |
| Takt, Betrieb | 60 Spielminuten (2 echte Minuten), 5–23 Uhr, täglich gleich; L2 +20, L3 +40 Spielminuten | Takt in echter Zeit gewählt (Wartezeit im Mittel 1 echte Minute, GTA-Gefühl); 1996 fuhren Stadtbusse eher alle 15–30 Minuten – Frage im Schlussbericht |
| Fahrzeit-Plan | Weg ÷ (0,7 × Straßentempo), Bögen mit ihrem Tempo, Rest des Umlaufs verlängert die Fahrzeit | **gemessen** (14 Läufe à 240 echte s, 14 Halte): Faktor 0,8 → Verspätung bei Abfahrt Median 6 s, 90 % 20 s, 69 % bis 10 s; 0,7 → Median 0 s, 90 % 16 s, 79 %; 0,6 → 0 / 9 s, 92 %, aber Busse warten früh an den Halten (stehen länger in der Spur). Gewählt 0,7 |
| Halt | mindestens 8 echte Sekunden, nie vor Plan | **A**: Fahrgastwechselzeit in echt eher 15–30 s (keine Quelle gelesen); 8 echte s = 4 Spielminuten, reicht zum Einsteigen in Paket 9 |
| Wende | 20 echte Sekunden je Endhalt (in der Spur) | **A**; Fassung 1 mit dem Takt-Rest bis 70 s (zweiter Prüfer 2) |
| Nah | erscheinen 110–255 m außer Sicht, weg ab 260 m außer Sicht (Blase) | `verkehr.js` (Blase `R_WEG` 260); Sicht des Motors bis 240 m (`k3sicht`) – gemessen: mit 230 m kam ein Bus aus der Blickrichtung nie |
| Parkverbot | Ecken 15 m, Kurven (Kasten schneidet Platz), Halt ± 15 m | StVO § 12 Abs. 3 Nr. 4 (15 m am Haltestellenschild; Fassung 1996 nicht nachgelesen); Ecken/Kurven gemessen |
| Bus | 12 m, Klasse `gross` (Motor zeichnet über 6 m Länge 2,4 × 2,9 m) | Solobus 12 m (Standardlinienbus) |
| Fahrschein | 3,20 DM, Automat bis 3 m vom Schild an Endhalten, Markt, Bahnhof; gilt für eine Fahrt | `daten/preise.json` → `bus` 3,2 (BVG-Tarif Berlin 1993, Großstadt – für eine Stadt um 80 000 eher weniger, **A**); Automaten an den Endhalten **A** (1996 im Osten oft nur beim Fahrer oder Vorverkauf); Schein als Zähler im Kern, ins Portemonnaie mit Paket 9 |

## 5. Prüfung zuerst (`test/k3-oepnv.cjs`, vor dem Kern; Ausgangswert `art/karte3/oepnv-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58): `art/karte3/spurnetz.json` (welt3.py gibt es unverändert weiter – im Ladetest verglichen), `oepnv-daten.json`, `geld-orte.json`, `daten/belegung-sa.json`, `lage.json`. Werte, gegen die gemessen wird, stehen in einer eigenen Tabelle des Tests (F66).
| Nr. | Regel | Messung |
|---|---|---|
| O1 | Daten | ≥ 3 Linien; jeder Halt auf Haupt/Sammel, nicht Kreisel/Gasse, rechte Spur, Lage im Spurfenster; Weg je Abschnitt = `V.weg(…, true)` und lückenlos (Bogen von = Richtung davor, Ende = Richtung des nächsten Halts); Abstand der Halte auf dem Weg ≥ 250 m außer an Ankern; Fahrweg ≤ 2,5 × Luftlinie außer Wende; Schild auf der Bordsteinseite |
| O2 | Fahrplan | Abfahrten je Halt genau im Takt; erste Abfahrt am Endhalt 1 ≥ 5:00 + Versatz, letzte ≤ 23:00; zwischen 0:30 und 4:30 kein Bus; je Halt an ≤ ab, Halt ≥ 8 s, Wende ≥ 20 s; Umlauf = n × Takt; Plan aus der Tabelle des Tests nachgerechnet |
| O3 | Fern | Lage immer auf dem Weg (≤ 0,5 m von der Spur- bzw. Bogenlinie), nie rückwärts, am Halt zwischen an und ab; Verspätung schrumpft nur am Endhalt, nie negativ |
| O4 | Erscheinen | nie im Blick und nie unter 110 m erschienen (Sicht des Tests); nie im Blick verschwunden (außer Sprung); Spieler fern → kein Bus im Verkehr; Tag 0 um 8 Uhr gibt es Busse, um 3 Uhr keinen |
| O5 | Halten | ein naher Bus hält an jedem Halt seines Wegs in der Reihenfolge (keiner übersprungen), steht ≥ 8 echte s, rollt nicht (≤ 0,3 m), in der rechten Spur (Szene L1-H03), fährt nie vor dem **eigenen** Plan des Tests (Fahrzeug aus der Kennung, Runde aus der Ankunft – nicht aus Feldern des Kerns, zweiter Prüfer 14); `bus_haelt`/`bus_faehrt` nur mit Bus am Halt; im Dienst nie abseits der Richtungen seiner Linie |
| O6 | Verspätung | gemessen im Langlauf: Median, 90 %; Verspätung beim Zurück-in-den-Fahrplan = Plan gegen Lage des Wagens (selbst nachgerechnet); nach dem Endhalt kleiner |
| O7 | Aufräumen | kein Rest in `V.geparkt`/`V.belegt` mit Halt-Schlüssel; kein Bus doppelt (gleicher Umlauf zweimal im Verkehr); Bus nicht im Verkehr, wenn der Kern ihn fern führt |
| O8 | Fahrschein | nur bis 3 m am Schild mit Automat (2,9 ja / 3,1 nein; Halt ohne Automat nein), nur mit Bargeld (3,19 DM nein), genau 320 Pf an `kasse:oepnv`, schwarz zuerst; Geld-Prüfung 0 |
| O9 | Verkehr | Langlauf mit Blase an 4 Stellen × 2 Uhrzeiten: Zusammenstöße mit Bus beteiligt = 0 (gezählt über die Zähler des Verkehrs, die Liste hält nur 200), Bus nie auf Wohnstraße/Gasse, kein Bus nach 45 s Warten herausgenommen; Zusammenstöße der Lkw des Verkehrs nur gezählt (Fassung 1 versprach einen Vergleich ohne Kern – nicht gebaut, zweiter Prüfer 14) |
| O10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; `verkehr.js`, `fahren.js`, `fuss.js`, `geld.js` unverändert (SHA-1 wie Commit fe30aff) |
Gegenproben: Mutationen des Kerns (F65) in `test/k3-oepnv-mutationen.cjs`, je Zahl der Regeln mindestens eine (F71).

## 6. Was unbemerkt falsch sein kann
- Bus erscheint, wo der Spieler hinsieht (Sicht im Test ≠ Motor): Ladetest mit `k3sicht`.
- Bus steht an der Haltlinie quer in der linken Spur (Verkehr wechselt nur, wenn der nächste Bogen es verlangt): Spur des haltenden Busses messen (O5).
- Fahrplan zu knapp → Busse immer zu spät; zu weit → stehen lange: Verspätung im Langlauf (O6), Faktor 0,8 danach einstellen.
- Bus steckt an einer Kreuzung fest (12 m, Bögen) → der Verkehr entfernt ihn außer Sicht: Zähler im Langlauf (O9).

## 7. Gemessen (26.11.2026, Fassung 2)
- Prüfung `test/k3-oepnv.cjs`: 10 von 10, Gegenproben siehe `art/karte3/oepnv-test.txt`. Langlauf 8 × 300 echte s: rund 50 Busse erschienen, keiner im Blick oder unter 110 m, keiner im Blick verschwunden; rund 27 Halte, keiner übersprungen, keiner vor Plan; Verspätung beim Zurück in den Fahrplan Median rund 0–11, 90 % rund 20–32 echte s.
- Feinabstimmung Planfaktor (14 Läufe à 240 s): siehe Tabelle Abschnitt 4.
- Ladetest `test/k3-oepnv-welt.cjs`: Fahrplan der Seite = Node auf denselben Daten (0,000 s); gegen das volle Spurnetz gleicher Umlauf, Abweichung ≤ 1,05 Spielsekunden (Rundung der Spurpunkte auf 0,1 m); Probelauf gleich; an allen drei Sprungpunkten Bus außer Sicht erschienen (231–255 m), 8 s gestanden, gezeichnet, Zettel.
- Umläufe: L1 7 Busse / 420 Spielmin, L2 5 / 300, L3 7 / 420 (Faktor 0,7).
- Befund Verkehr (für den Verkehr-/Fahren-Chat): (1) der Kasten langer Wagen (`koerper`) ragt direkt nach einem Bogen mit dem Heck gerade nach hinten über die Kreuzung (Front in der Ausfahrt, `d < l`) – ein 12-m-Bus streifte so einen Geradeausfahrer im Nachbarbogen (gemessen in Fassung 1; mit Spurwahl und Parkverbot in den Läufen danach nicht mehr); (2) zwei lange Wagen sperren sich an einer Ampelkreuzung über G12/G13, ein Bus wartete zwei Umläufe und wurde nach 45 s herausgenommen (Fassung 1, mit Blasenschutz); (3) kein Überholen eines haltenden Busses.

## Zweiter Prüfer (26.11.2026, 10:1x, Vorlage `pruefer-vorlage.md`; 19 Befunde, 12 eigene Fehlervarianten, 10 grün)
**Behoben im Kern:** Rest des Umlaufs aus der Wende in die Fahrzeiten (2); Parkverbot an Halten ± 15 m (4); Blasenschutz nur noch für haltende Busse (11); kein `bus_haelt` nach Betriebsschluss, `dienst` um 5 Uhr wieder an (12); am Halt eingesetzter Bus mit Ankunft laut Fahrplan (16); Reststandzeit beim Verlust am Halt (17); `planzeit` auf das nächstliegende Stück (18); `hierher` behält den Puffer-Schlüssel, `zustand()` mit Halt, Runde, Ankunft (19).
**Behoben in der Prüfung:** O5 rechnet den Plan selbst (14); `bus_faehrt`, Plätze der Haltestellen, erste Abfahrt nicht in der Vergangenheit, Richtung am Endhalt 2, Verspätung verfällt um 23 Uhr, Halt-Parkverbot, Spur am Halt (Szene), Rollen beim Halten, Feierabend im Blick (Szene), Puffer am Endhalt genau nachgerechnet; alle 10 grünen Varianten (P01–P11 ohne P04/P07/P12) als Gegenproben übernommen (außer P05, ersetzt durch „Reststandzeit vergessen“ nach Befund 17, und P11, siehe unten).
**Im Bauzettel nachgezogen:** 255 m (9), Parkverbot Ecken/Kurven (10), Blasenschutz (11), Betrieb nach Uhr mit Grund (1, 15), Preis/Automat/Haltezeit als **A** (6–8).
**Vorgelegt (Fragen im Schlussbericht):** (1) Betrieb nach Uhr statt „erster Bus vom Endhalt“; (3) Wende-Abschnitte bis 1,5 km ohne Halt (Wendeschleife um einen Block) – O1 nimmt die Wende ausdrücklich aus; (5) 60-Minuten-Takt auf der Spieluhr (2 echte Minuten) statt 15–30 Minuten; (2) die Wende steht weiter 20 s in der Spur; (13) Schein ins Portemonnaie mit Paket 9. P11 (keine Spurwahl beim Erscheinen) blieb grün: der Verkehr wechselt meist rechtzeitig selbst – die Spurwahl bleibt als Vorsicht, keine Gegenprobe.

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand 26.11., Lauf 8): Entscheidungen 25.11. (Fahrschein, Schwarzfahren, Linien nach Vorbild, echt mitfahren), Nachtrag 13:46 („wenige Linien mit festem Takt (Vorbild nur grob)“).
- `docs/plan/erfahrungen.md` Abschnitt 4 (Stand 13.11.): „Bus … eine echte Linie, die ihre Runde fährt, an Haltestellen hält, man wartet, steigt ein und wieder aus“.
- `docs/plan/verbindungen.md` (Fassung 3): GTA 2 „Den Bus gibt es nur, wenn eine Haltestelle im Bild ist“; GTA 3–V „Szenarien … fahren feste Stücke und werden danach normaler Verkehr“; Abschnitt 5.3 „Fahrer mit Ziel … Haltestelle“.
- `docs/plan/verkehr.md` (Stand 17.11.): Spurnetz, „Laster und Busse meiden Wohnstraßen und Gassen“ (Wegsuche in `verkehr.js`); Bus 0,7 % des Innenstadtverkehrs (Nürnberg).
- `docs/plan/re3-studie.md` R10 („Auftrag + Fahrstil + Zwischenhandlung je Auto … Taxi, Bus“), R22 (Haltestelle mit Warteschlange).
- `daten/preise.json` → `bus` 3,2.
- Netz (gelesen 26.11.2026): Hansestadt Stralsund, Statistisches Jahrbuch 2018, Kap. 5, Tab. 5.3 „Städtischer Nahverkehr“ (https://www.stralsund.de/export/sites/hst/buerger/rathaus/statistik/statistische_jahrbuecher_gesamt/Statistisches_Jahrbuch_2018/05.-Verkehr-und-Tourismus.pdf): 1996 11 Linien, 65,0 km, 187 Haltestellen, 52 Fahrzeuge, 7,57 Mio. Fahrgäste (Spaltenzuordnung aus dem zerlegten Text gelesen). Sonnleitner 2014, Optimale Haltestellen- und Linienabstände im ÖV (Uni Stuttgart; https://www.isv.uni-stuttgart.de/vuv/publikationen/downloads/2014_-_Sonnleitner_-_Optimale_Haltestellen-_und_Linienabstaende_im_Oeffentlichen_Verkehr.pdf): klassisch ≈ 350 m (van Nes 2000), höchstens 800 m Fußweg (Saka 2001) – nur zum Teil wörtlich gelesen. Haltezeit (Kammerer 2016, TU Wien): nicht lesbar.

## Quellen-Abgleich
| Quelle | Stand | im Bau |
|---|---|---|
| E-V2 (erfahrungen.md 4: Bus als echte Linie) | drin | Linien mit Runde und Halten; Mitfahren Paket 9 |
| R10 (Auftrag je Auto) | drin | Bus = Auto mit Auftrag „nächster Halt“ (`parkziel` auf den Halt) |
| R22 (Haltestelle mit Warteschlange) | offen | Halte als Plätze angelegt; Wartende Paket 9 |

## Annahmen
1. **Hauptstraßen haben keine Bordsteinplätze** (geprüft: 0 von 246 Haupt-Richtungen; Sammelstraßen 2 988 Dreiergruppen) – deshalb hält der Bus in der Spur, nicht auf Parkplätzen.
2. **Alle Hauptstraßen haben 2 Spuren je Richtung, Sammelstraßen 1** (geprüft: haupt:2 246, sammel:1 232, sammel einbahn 5); rechte Spur = größtes `d` (1,5/4,5 m).
3. **Der Verkehr hält ein Auto mit `parkziel` auf der Zielrichtung bei `parks` an und nimmt es dann heraus** (`verkehr.js` Zeilen „haltlinie“ und „angekommen: einparken“) – der Kern setzt den Bus in derselben Runde wieder an dieselbe Stelle (gezeichnet wird erst nach den Runden).
4. **Der Verkehr wechselt die Spur nur, wenn der nächste Bogen es verlangt** – auf zweispurigen Straßen bekommt der Bus deshalb einen Bogen aus der rechten Spur als nächstes Stück (O5 misst die Spur am Halt). Geprüft: bei 2 von 15 zweispurigen Halten (L1-H03, L3-H10) kommt der Bus sonst auf der linken Spur an; die Wege der Daten nehmen dazu Bögen aus der rechten in die rechte Spur, wo es sie gibt.
5. **Die Wegsuche für große Wagen findet zwischen allen Halten einen Weg** (geprüft beim Erzeugen: 28 Abschnitte, 0 ohne Weg).
6. **Der Motor zeichnet Autos über 6 m als 2,4 × 2,9 m-Kasten** (`welt_motor.html` Zeile 451) – der Bus braucht keinen eigenen Körper.
