# Bauzettel ÖPNV I – Linien, Halte, Busse im festen Takt, Fahrschein (Gamedesign-Lauf 9, 26.11.2026, 09:3x; Fassung 1) – Paket 8

Auftrag 2026-11-26-0929-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„wenige Linien mit festem Takt (Vorbild nur grob), Taxi wie in GTA …, Kontrolleur als gelegentliche Kontrolle“** – Taxi, Straßenbahn, Kontrolleure und Mitfahren sind Paket 9.

## 1. Was gebaut wird
`src/k3/oepnv.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `folgen` nach dem Verkehr, eigener Zufallsstrang `oepnv`). Abhängigkeiten nur als Übergabe (F68): Verkehr `V` (`verkehr.js`, unverändert), Geld `G` (`geld.js`, unverändert), `sichtbar(p)`, Daten `oepnv-daten.json`.
1. **Linien und Halte als Daten** (`tools/karte3/oepnv_daten.cjs` → `art/karte3/oepnv-daten.json`): drei Buslinien (Nummern 1–3 als Platzhalter), je Linie Anker (Orte der Karte), Halte rund alle 350–600 m Fahrweg auf Haupt- und Sammelstraßen (Bus hält in der rechten Spur am Fahrbahnrand), Rückweg über die Gegenrichtung, je ein Endhalt an beiden Enden mit Wende dazwischen. Der Weg je Abschnitt kommt aus der Wegsuche des Verkehrs für große Wagen (`V.weg(…, true)`), der Test vergleicht ihn (F58).
2. **Fahrplan im festen Takt**, vom Kern aus den Weglängen gerechnet: Fahrzeit = Weg ÷ (0,8 × Straßentempo) in echten Sekunden × 30 (Spielzeit), dazu 8 echte Sekunden je Halt, mindestens 20 echte Sekunden Wende an jedem Endhalt; Umlauf auf ein Vielfaches des Takts aufgerundet, der Rest geht in die Wende. Takt 60 Spielminuten (= 2 echte Minuten), Betrieb 5–23 Uhr (erste/letzte Abfahrt am ersten Endhalt), Linie 2 und 3 um 20 bzw. 40 Spielminuten versetzt.
3. **Fern = Fahrplan:** Jeder Bus (Umlauf) hat seine Lage aus dem Fahrplan plus seiner Verspätung (Spielsekunden). Am Endhalt schrumpft die Verspätung um den Puffer der Wende. Vor der ersten und nach der letzten Runde gibt es keinen Bus.
4. **Nah = Auto im Verkehr** (wie der Lieferwagen, `verkehr.js` unverändert): Kommt die Fahrplanlage eines Busses 110–230 m an den Spieler heran und ist sie nicht im Blick, setzt der Kern ihn als 12-m-Wagen (`typ 'bus'`, Klasse `gross`) auf seine Spur, mit dem Rest des Wegs bis zum nächsten Halt; der Verkehr fährt ihn. Am Halt hält ihn der Kern fest (Verkehr hinter ihm wartet), mindestens 8 echte Sekunden und nie vor der Abfahrt laut Plan; danach weiter zum nächsten Halt. Steht ein Halt mit Bus laut Plan außer Sicht nah, steht der Bus dort schon. Verschwindet der Wagen (Blase, festgefahren, Sprung), wird er wieder Fahrplan – mit der Verspätung, die er gerade hat.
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
| Fahrzeit-Plan | Weg ÷ (0,8 × Straßentempo), Bögen mit ihrem Tempo | Faktor 0,8 wird im Langlauf an der gemessenen Fahrzeit nachgestellt (Abschnitt 6) |
| Halt | mindestens 8 echte Sekunden, nie vor Plan | Fahrgastwechselzeit Stadtbus rund 15–30 s in echt (nicht belegt, Quelle nicht lesbar); 8 s reicht zum Einsteigen in Paket 9 |
| Wende | mindestens 20 echte Sekunden je Endhalt, dazu der Rest bis zum Vielfachen des Takts | **A** |
| Nah | erscheinen 110–230 m außer Sicht (wie Blase und Lieferwagen), weg ab 260 m außer Sicht (Blase) | `verkehr.js` (Blase `R_ERZ`, `R_WEG`) |
| Bus | 12 m, Klasse `gross` (Motor zeichnet über 6 m Länge 2,4 × 2,9 m) | Solobus 12 m (Standardlinienbus) |
| Fahrschein | 3,20 DM, Automat bis 3 m vom Schild an Endhalten, Markt, Bahnhof; gilt für eine Fahrt | `daten/preise.json` → `bus` 3,2 (BVG-Tarif Berlin 1993, altes Spiel) |

## 5. Prüfung zuerst (`test/k3-oepnv.cjs`, vor dem Kern; Ausgangswert `art/karte3/oepnv-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58): `art/karte3/spurnetz.json` (welt3.py gibt es unverändert weiter – im Ladetest verglichen), `oepnv-daten.json`, `geld-orte.json`, `daten/belegung-sa.json`, `lage.json`. Werte, gegen die gemessen wird, stehen in einer eigenen Tabelle des Tests (F66).
| Nr. | Regel | Messung |
|---|---|---|
| O1 | Daten | ≥ 3 Linien; jeder Halt auf Haupt/Sammel, nicht Kreisel/Gasse, rechte Spur, Lage im Spurfenster; Weg je Abschnitt = `V.weg(…, true)` und lückenlos (Bogen von = Richtung davor, Ende = Richtung des nächsten Halts); Abstand der Halte auf dem Weg ≥ 250 m außer an Ankern; Fahrweg ≤ 2,5 × Luftlinie außer Wende; Schild auf der Bordsteinseite |
| O2 | Fahrplan | Abfahrten je Halt genau im Takt; erste Abfahrt am Endhalt 1 ≥ 5:00 + Versatz, letzte ≤ 23:00; zwischen 0:30 und 4:30 kein Bus; je Halt an ≤ ab, Halt ≥ 8 s, Wende ≥ 20 s; Umlauf = n × Takt; Plan aus der Tabelle des Tests nachgerechnet |
| O3 | Fern | Lage immer auf dem Weg (≤ 0,5 m von der Spur- bzw. Bogenlinie), nie rückwärts, am Halt zwischen an und ab; Verspätung schrumpft nur am Endhalt, nie negativ |
| O4 | Erscheinen | nie im Blick und nie unter 110 m erschienen (Sicht des Tests); nie im Blick verschwunden (außer Sprung); Spieler fern → kein Bus im Verkehr; Tag 0 um 8 Uhr gibt es Busse, um 3 Uhr keinen |
| O5 | Halten | ein naher Bus hält an jedem Halt seines Wegs in der Reihenfolge (keiner übersprungen), steht ≥ 8 echte s, fährt nie vor Plan; `bus_haelt` nur mit Bus am Halt (≤ 3 m von der Haltlinie); fährt danach weiter |
| O6 | Verspätung | gemessen im Langlauf: Median, 90 %; Verspätung beim Zurück-in-den-Fahrplan = Plan gegen Lage des Wagens (selbst nachgerechnet); nach dem Endhalt kleiner |
| O7 | Aufräumen | kein Rest in `V.geparkt`/`V.belegt` mit Halt-Schlüssel; kein Bus doppelt (gleicher Umlauf zweimal im Verkehr); Bus nicht im Verkehr, wenn der Kern ihn fern führt |
| O8 | Fahrschein | nur bis 3 m am Schild mit Automat (2,9 ja / 3,1 nein; Halt ohne Automat nein), nur mit Bargeld (3,19 DM nein), genau 320 Pf an `kasse:oepnv`, schwarz zuerst; Geld-Prüfung 0 |
| O9 | Verkehr | Langlauf mit Blase an 4 Stellen × 2 Uhrzeiten: Zusammenstöße mit Bus beteiligt = 0, Bus nie auf Wohnstraße/Gasse, kein Bus „festgefahren“ entfernt; Zusammenstöße des Verkehrs ohne Bus gleich wie ohne Kern (Vergleich) |
| O10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; `verkehr.js`, `fahren.js`, `fuss.js`, `geld.js` unverändert (SHA-1 wie Commit fe30aff) |
Gegenproben: Mutationen des Kerns (F65) in `test/k3-oepnv-mutationen.cjs`, je Zahl der Regeln mindestens eine (F71).

## 6. Was unbemerkt falsch sein kann
- Bus erscheint, wo der Spieler hinsieht (Sicht im Test ≠ Motor): Ladetest mit `k3sicht`.
- Bus steht an der Haltlinie quer in der linken Spur (Verkehr wechselt nur, wenn der nächste Bogen es verlangt): Spur des haltenden Busses messen (O5).
- Fahrplan zu knapp → Busse immer zu spät; zu weit → stehen lange: Verspätung im Langlauf (O6), Faktor 0,8 danach einstellen.
- Bus steckt an einer Kreuzung fest (12 m, Bögen) → der Verkehr entfernt ihn außer Sicht: Zähler im Langlauf (O9).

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
4. **Der Verkehr wechselt die Spur nur, wenn der nächste Bogen es verlangt** – auf zweispurigen Straßen bekommt der Bus deshalb einen Bogen aus der rechten Spur als nächstes Stück (O5 misst die Spur am Halt).
5. **Die Wegsuche für große Wagen findet zwischen allen Halten einen Weg** (geprüft beim Erzeugen: 28 Abschnitte, 0 ohne Weg).
6. **Der Motor zeichnet Autos über 6 m als 2,4 × 2,9 m-Kasten** (`welt_motor.html` Zeile 451) – der Bus braucht keinen eigenen Körper.
