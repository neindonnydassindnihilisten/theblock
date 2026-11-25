# Bauzettel Lieferwagen (Gamedesign-Lauf 3, 25.11.2026, 15:21; Fassung 2 nach dem zweiten Prüfer, 16:20) – Paket 2b

Auftrag 2026-11-25-1521-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach der Richtung des Projektinhabers vom 25.11., 13:46 („Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“), Nachtrag in `gamedesign-1125.md` Abschnitt 3: **nur ein Lieferwagen in der Nähe des Spielers zur Lieferzeit, der vor dem Laden steht und wieder wegfährt (wie die Szenarien in GTA V) – keine Fahrten durch die ganze Stadt.** Alles hier, was nicht dort steht: **entschieden nach Vorschlag, 25.–27.11., kippbar**.

## 1. Was gebaut wird
- `src/k3/lieferwagen.js` – Rechenkern (Hülle wie `fundament.js`, Stufe `folgen`, nach dem Verkehr; eigener Zufallsstrang): liest die Lieferungen des Kerns Wirtschaft (`w.lieferungen`, Zeit `mm` in Spielminuten) und macht **in der Nähe des Spielers** daraus eine Szene:
  1. **Anfahrt:** 30 Spielminuten vor der Lieferzeit erscheint der Wagen außer Sicht 110–230 m vom Spieler auf einer Spur (wie die Blase), mit vorher belegtem Bordstein-Parkplatz am Laden (Grundsatz 3 „erst belegen, dann hingehen“), und fährt im Verkehr (`src/k3/verkehr.js`) dorthin – auf dem kürzesten von bis zu 60 geprüften Wegen, höchstens 300 m lang und ganz in der Nähe des Spielers (Anfang und Ende jeder Straße des Wegs bis 250 m, die Zielstraße bis zum Platz – sonst räumt die Blase ihn ab).
  2. **Entladen:** er steht am Bordstein bis 15 Spielminuten nach der Lieferzeit (bzw. nach der Ankunft, wenn er spät kommt).
  3. **Abfahrt:** er parkt aus und wird normaler Verkehr (Ziel 450 m bis 2 km, wie die Blase; ohne Ziel nach 8 Versuchen fährt er ziellos weiter, wie Autos des Motors ohne Parkplatz); die Blase räumt ihn später ab. Er springt dabei vom Bordstein auf die Spur wie jedes ausparkende Auto (ein Gleiten über 1,5 s streifte im Versuch 6-mal Geparkte); beim Einparken gleitet nur das Bild 1,5 s an den Bordstein.
  - **Ein Wagen je Laden und Spieltag;** weitere Lieferungen desselben Ladens am selben Tag (andere Waren, andere Zeit) gelten als „mitgenommen“ (vermerkt). Getrennte Wagen je Ware verdoppelten im Versuch die Wagen und ihre Konflikte (Zusammenstöße, verspätete); in echt kommen getrennte Lieferanten (zweiter Prüfer 1.4) – Frage an den Projektinhaber.
  - Kommt der Spieler erst während des Entladens (war vor der Lieferzeit nicht in der Nähe), steht der Wagen schon da – aber nur, wenn der Platz gerade nicht im Blick ist (sonst Grund „im_blick“). War der Spieler die ganze Zeit da und fand die Anfahrt keinen Weg: Grund „kein_start“.
  - Stehender Wagen weiter als 260 m vom Spieler und außer Sicht: abgeräumt (wie die Blase).
  - Kein freier Parkplatz bis 60 m vor der Tür → **kein Wagen** (gezählt, Grund „kein_platz“).
  - Zu spät (20 Spielminuten nach der Lieferzeit noch unterwegs) → Platz frei, der Wagen fährt als normaler Verkehr weiter (gezählt).
  - Fern vom Spieler (Laden über 200 m weg) bleibt die Lieferung eine Zahl im Kern Wirtschaft – kein Wagen.
  - Läuft die Uhr schneller als normal (Vorspulen um einen Tag), fällt die Szene aus; die Lieferung kommt im Kern trotzdem.
- **Zwei Wagen-Arten (Platzhalter):** Lkw 7,5 × 2,4 × 2,9 m (Arten `kaufhalle`, `supermarkt`, `discounter`, `getraenke`, `getraenkemarkt`, `baumarkt` aus `daten/wirtschaft.json` – große Mengen oder Getränkekisten) braucht **zwei** benachbarte Bordsteinplätze; alle übrigen Läden ein Transporter 5,2 × 1,85 × 1,95 m auf einem Platz. Fahrend zeichnet der Motor Autos unter 6 m nur 1,75 × 1,45 m – die Probe zeichnet den Transporter darüber in voller Höhe. Der Lkw kann nur auf Straßen ohne `wohn`/`gasse` erscheinen, parken darf er auch dort (zur Zielstraße erlaubt `V.weg` sie).
- **Der Kern Wirtschaft bleibt unverändert** (Antwort „So lassen“, 25.11., 13:48): die Ware kommt dort weiter um `mm` ins Lager, mit oder ohne Wagen. Der Wagen ist das Bild dazu, keine zweite Wahrheit.
- Probe-Spieldatei: der stehende Wagen wird gezeichnet (Haken nur im Bauweg mit `GAMEDESIGN=1`), auf dem Laden-Zettel steht der Zustand des Wagens; Entwickler-Knopf „Lieferung hierher (in 30 Spielminuten)“; Sprungpunkte „Test: Lieferung – Lkw (getraenke)“ und „Test: Lieferung – Transporter (kiosk)“ (Art des nächsten passenden Ladens am Start).

## 2. Was nicht gebaut wird
Fahrten vom Lager durch die ganze Stadt; Fahrer und Ausladen als Figuren (Puppen kommen mit NPC I); Halten in zweiter Reihe (würde eine Spur sperren, die der Verkehr nicht kennt – F22); eigenes Aussehen und Aufschrift (Design, Platzhalter-Kasten); Lieferungen, die der Spieler fährt (Jobs, später); Überfall auf den Lieferwagen (Kampf, Paket 3/Polizei). Keine Änderung an `src/k3/wirtschaft.js`, `src/k3/verkehr.js`, `src/k3/fahren.js`, `tools/welt_motor.html`, der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Wirtschaft (Paket 2) | liest `w.lieferungen` (Laden, `mm`), schreibt nichts | der Wagen ändert Lager, Kasse oder Lieferzeit | L8: Zustand der Wirtschaft mit und ohne Wagen gleich |
| Verkehr | `V.neu`, `V.weg`, Parkziel und Bordstein-Belegung (`V.belegt`, Wert `liefer`), Ausparken mit `V.platzFrei`; nach der Abfahrt normales Auto | Wagen auf einer Spur, die der Verkehr nicht kennt (F22); Parkplatz doppelt; stehender Wagen ragt in die Fahrbahn | L5, L10 |
| Blase | Wagen zählt als Auto um den Spieler; Blase parkt `liefer`-Plätze nicht aus; der Kern hält `steht` seines fahrenden Wagens auf 0 (nur die Blase liest es: sie räumt Stehende ab 120 m ab – so verschwanden 6 von 27 Wagen an der roten Ampel, Messung 25.11.); Festhängen erkennt der Verkehr weiter über `warten` (45 s) | Wagen erscheint oder verschwindet im Bild | L2, L4, L7 |
| Fundament | Uhr (Spielminute), Stufe `folgen`, eigener Zufallsstrang | anderer Ablauf bei gleicher Saat | L9 |
| Spieler | Ort und Blick (`welt.spieler`), Sichtprüfung des Motors (`k3sicht`) | Szene fern vom Spieler (ganze Stadt) | L6 |
| Motor (nur Probe) | Zeichen-Haken `window.__k3zeichne(kasten, bodenY, eye)` | Hauptspieldatei ändert sich | Bauweg ohne `GAMEDESIGN=1` byte-gleich |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Szene nur bei Läden bis … vom Spieler | 200 m | Blase räumt ab 260 m ab (`verkehr.js`, `R_WEG`); **A** |
| Prüftakt | alle 15 Runden (0,5 s echt); Ankunft jede Runde | wie die Blase (alle halbe Sekunde) |
| Wagen erscheint … vor der Lieferzeit | 30 Spielminuten (60 s echt) | gemessen (Langlauf 10 Szenen): Fahrzeit vom Erscheinen bis zum Parken Median 24, 90 % 32, größte 38 Spielminuten; mit 20 kamen 7 von 41 zu spät |
| Weg der Anfahrt | höchstens 300 m, kürzester aus 60 Proben, Anfang und Ende jeder Straße des Wegs bis 250 m vom Spieler (Zielstraße bis zum Platz) | gemessen: mit zufälligem Weg (bis 11 Abschnitte) kamen 13 von 27 nicht an; mit 230 m und ganzer Zielstraße fanden Läden 180–200 m vom Spieler keinen Weg (7 × „kein_start“) |
| Erscheinen | 110–230 m vom Spieler (am echten Ort gemessen), außer Sicht | wie die Blase (`R_ERZ`), Erscheinen nach Blick (verbindungen.md 1, Vermeij) |
| Entladen | bis 15 Spielminuten nach Lieferzeit bzw. Ankunft, für Lkw und Transporter gleich | Seattle-Studie: 60 % der Lieferfahrzeuge (alle Arten zusammen) stehen höchstens 15 min, 81 % höchstens 30 min; für Lkw mit Paletten keine Quelle (**A**) |
| aufgeben | 20 Spielminuten nach der Lieferzeit noch unterwegs | **A** |
| Parkplatz bis … von der Tür | 60 m, nicht in den ersten und letzten 10 m der Straße | **A**; gemessen: 299 von 327 Läden (91 %) haben einen Bordsteinplatz bis 60 m; StVO § 12 Abs. 3 Nr. 1 ist ein Parkverbot bis je 5 m vor und hinter Kreuzungen, Halten zum Be- und Entladen wäre dort erlaubt – die 10 m sind darum eine Spielregel (**A**, Abbiegen beim Ausparken) |
| Lkw nur an Straßen … | ohne Bordsteinplatz in den letzten 12 m vor der Kreuzung | gemessen: beim Abbiegen schwenkt das Rechteck des 7,5-m-Wagens zum Bordstein und streifte dort Geparkte (7 Streifer in einer Szene); drei Supermärkte (L019, L031, L032) haben so keinen Lkw-Platz → kein Wagen (Befund Verkehr, Abschnitt 6) |
| Lkw / Transporter | 7,5 × 2,4 × 2,9 m auf 2 Plätzen / 5,2 × 1,85 × 1,95 m auf 1 Platz | Seattle: Koffer-Lkw 30 %, Transporter und Vans rund 29 % der Lieferfahrzeuge; Platzabstand der Karte 5,4–5,6 m (`spurnetz.json`); Lkw-Maße wie der Motor für Wagen über 6 m; Transporter nach dem Vorbild VW T4 Kastenwagen (Werte nicht nachgemessen, **A**) |
| Front des Lkw beim Halten | 1 m vor dem vorderen Platz (Mitte des Wagens zwischen beiden Plätzen) | Geometrie: Mitte = vorderer Platz − 2,75 m |
| Lieferzeit | 6–10 Uhr, sonntags keine | Kern Wirtschaft (unverändert); Braunschweig: Lieferfenster bis 11 Uhr |

## 5. Prüfung zuerst (`test/k3-lieferwagen.cjs`, vor dem Kern; Ausgangswert `art/karte3/lieferwagen-ausgangswert.txt`)
Läuft auf denselben Daten wie die Probe-Spieldatei (`spurnetz.json`, `wirtschaft.json`, `daten/wirtschaft.json`, `geld-orte.json`, `belegung-sa.json`, `lage.json` – F58). Je Szene eine eigene Welt: Wirtschaft im Schnelllauf bis 30 min vor der Lieferung (Lieferungen des 5. und 6. Spieltags; vorher wird kaum bestellt), dann normales Tempo mit Verkehr und Blase; der Spieler steht vor einem Laden mit Lieferung, Blick dreht sich einmal je Minute. 10 Szenen aus echten Bestellungen, dazu 12 mit je einer eingesetzten Lieferung an jedem Lkw-Laden (echte Lkw-Bestellungen sind selten) und 3, in denen der Spieler erst 3 min nach der Lieferzeit kommt (150 m neben dem Laden, Blick weg). Sicht des Tests: alles bis 60 m, nach vorn ±60° bis 240 m (wie `k3sicht` im Motor).
| Nr. | Regel | Messung |
|---|---|---|
| L1 | jede Lieferung bei einem Laden bis 200 m bekommt einen Wagen oder einen gezählten Grund | je Lieferung (Laden und Zeit) ein Vermerk: `wagen`, `kein_platz`, `mitgenommen`, `im_blick`, `kein_start` (höchstens 10 %); nichts still verpasst; kommt der Spieler erst beim Entladen, steht mindestens einmal ein Wagen schon da |
| L2 | der Wagen ist zur Lieferzeit da | Anteil angekommen bis 20 min nach `mm` ≥ 90 % der fahrenden; keiner verschwindet unterwegs in der Nähe (bis 260 m); keiner fährt nach der Grenze noch als Szenen-Wagen |
| L3 | nichts hängt | am Ende jeder Szene kein Wagen mehr unterwegs oder stehend; keine `liefer`-Belegung übrig; `liefer`-Plätze = Plätze stehender Wagen in jeder Runde; ein aufgegebener Wagen hält keinen Platz mehr |
| L4 | nie im Bild erscheinen | Ort beim Erscheinen (vom Test selbst gemessen) außer Sicht und 110–230 m vom Spieler; nie im Bild abgeräumt |
| L5 | parkt vor dem Laden | Platz bis 60 m von der Tür; Lkw auf zwei benachbarten Plätzen derselben Richtung (Abstand unter 6,5 m); Maße nach der Tabelle des Tests (nicht aus dem Kern, F56); mindestens ein Lkw in den Szenen |
| L6 | fern keine Szene | kein Wagen für einen Laden über 200 m vom Spieler beim Erscheinen |
| L7 | fährt wieder weg | Abfahrt nicht vor `bis` − 1 und nicht nach `bis` + 11 Spielminuten (Ausparken braucht eine Lücke, `V.platzFrei`; nach 10 min Warten wird er außer Sicht abgeräumt); höchstens 20 % warten länger als 1 min; danach normales Auto mit derselben Nummer, mindestens 90 % mit Ziel |
| L8 | Wirtschaft unberührt | Zustand der Wirtschaft (Lager, Kassen, Zähler) mit und ohne Wagen gleich |
| L9 | Gleichlauf | gleiche Saat → gleiche Prüfsumme der Welt |
| L10 | kein Zusammenstoß | kein fahrendes Auto überlappt einen stehenden Wagen (Rechteck mit den Maßen des Tests); kein Zusammenstoß (auch kein Streifen Geparkter) mit einem fahrenden Wagen |
Gegenproben: Mutationen des Kerns (F65) in `test/k3-lieferwagen-mutationen.cjs`, je Regel mindestens eine, dazu die vom zweiten Prüfer gefundenen; höchstens 2 laufen gleichzeitig. Aufruf ohne Gegenproben: `--ohne-gegenproben`.

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand 25.11.2026, 13:48): Nachtrag 13:46 „2b Lieferungen: nur ein Lieferwagen …“; „Was schon steht (Geld, Wirtschaft I) bleibt so“.
- `docs/plan/verbindungen.md` (Stand Plan, Abschnitt 1 GTA 3 bis GTA V): „Lieferwagen und Geldtransporter fahren feste Stücke und werden danach normaler Verkehr“; Abschnitt 4: „Auto ↔ Orte … parkt vor dem Laden; kein Parkplatz → fährt weiter“.
- `docs/plan/bevoelkerung.md` (Tagesablauf): „5–7 | Müllabfuhr, Lieferwagen der Bäckerei, Frühschicht …“.
- `docs/plan/verkehr.md` (Zählungen): Lkw und Lastzüge 2,4 % in der Innenstadt.
- `docs/plan/arbeitsregeln.md` (Fehlerliste, Stand 25.11.): F22 (nichts auf eine Spur stellen, das der Verkehr nicht kennt), F56, F58, F59, F65.
- `src/k3/verkehr.js`, `src/k3/wirtschaft.js` (Stand Zweig `claude/gamedesign`, 25.11.2026, 13:48): Blase, Parken, Lieferzeit 6–10 Uhr.
- Seattle Urban Freight Lab, „The Final 50 Feet … Tracking Curb Use in Seattle“ (2019), S. 13: „60% (421 out of 693 total) parked for 15 minutes or less“, „81% … 30 minutes or less“; S. 17: 41 % der Lieferfahrzeuge an nicht erlaubten Stellen; S. 19 Tabelle 8: Box Truck 30,0 %, Cargo Van 22,7 %, Van 6,5 % – https://depts.washington.edu/toolkit/sites/default/files/toolkit_downloads/Final-50-Feet-Tracking-Curb-Use-in-Seattle_0.pdf
- KE-CONSULT, Logistikstudie Braunschweig (2021), S. 42: Belieferung bis 11 Uhr „vielfach nicht einhaltbar“; Lieferung „aus der 2. Reihe“ – https://www.braunschweig.de/wirtschaft_wissenschaft/innenstadtentwicklung/20211214_KE-CONSULT_Braunschweig_Logistikstudie_final.pdf
- Gesucht, nicht gefunden: deutsche Zahlen zur Haltedauer von Lieferungen um 1996 (IHK Nürnberg 2012 und Braunschweig 2021 haben keine). Die Seattle-Zahlen sind US-Verhältnisse von 2017 – als Größenordnung genommen.

## Annahmen
(je Punkt vor dem Bau an den Daten geprüft)
1. **Läden haben Bordsteinplätze in der Nähe.** Geprüft an `spurnetz.json` (6 972 Plätze) und `wirtschaft.json` (327 Läden, Tür `tuer`): 120 Läden bis 10 m, 299 (91 %) bis 60 m, der weiteste rund 185 m. Folge: rund 9 % der Läden (und Lkw-Läden ohne zwei freie Plätze nebeneinander) bekommen nie einen Wagen (gezählt, Frage an den Projektinhaber: Ladezonen in der Karte?).
2. **Plätze liegen in Reihen zu 5,4–5,6 m.** Geprüft: Abstand benachbarter Plätze derselben Richtung 5,4 m (3 265×) und 5,6 m (3 026×) – ein Lkw 7,5 m braucht zwei.
3. **Die Lieferung steht lange genug vorher in der Liste.** Geprüft am Kern: bestellt wird beim Tagesabschluss des Ladens am Vortag, geliefert am nächsten Tag ab 6 Uhr (`laden_tag` → `lieferungen`, `mm` ≥ nächster Tag 6:00) – 30 min Vorlauf sind immer da.
4. **Der Motor zeichnet nur Plätze mit `fest` als geparkte Autos, die Blase parkt nur `fest` aus, `V.fahrt` nimmt nur unbelegte Plätze.** Geprüft in `welt_motor.html` (Zeile 453) und `verkehr.js` (`Blase.schritt`, `fahrt`): ein Platz mit `liefer` wird weder gezeichnet noch ausgeparkt noch ein zweites Mal vergeben.
5. **Ein angekommener Parker verschwindet aus `V.autos` und steht in `V.geparkt`.** Geprüft in `verkehr.js` (Schritt 3 „angekommen“): Platz wird `fest`, die Nummer kommt in `geparkt` – der Kern erkennt die Ankunft daran und setzt den Platz auf `liefer`.
6. **Stehende Wagen prüft der Verkehr nicht auf Zusammenstoß** (`zaehleStoesse` prüft nur `fest`-Plätze mit 4,3 × 1,75 m). Darum misst der Test L10 selbst, ob ein fahrendes Auto in einen stehenden Wagen fährt (Lkw 2,4 m breit, ragt womöglich in die Spur).
7. **Ein Spielminute = 2 s echt, Verkehr rechnet in echter Zeit.** Geprüft in `fundament.js` (`SPIELSEK_JE_SEK = 30`) und `verkehr.js` (`schritt(dt)` mit echtem dt): 30 Spielminuten Vorlauf = 60 s Fahrt.

## 6. Befunde für andere Teile (nicht in diesem Paket behoben)
- **Verkehr (Lkw beim Abbiegen):** Das Rechteck eines Wagens über 6 m dreht sich mit der Front in den Bogen; das Heck schwenkt dabei zum Bordstein und streift Geparkte in den letzten Metern vor der Kreuzung (`zaehleStoesse` → `streift_geparkt`). Gemessen an einem ausparkenden Lieferwagen (7 Streifer in einer Szene) und einmal an einem Lkw der Blase. Gehört zum Verkehr (`src/k3/verkehr.js`, G13); hier nur umgangen (Lkw-Plätze nur an Straßen ohne Platz in den letzten 12 m).
- **Karte (Ladezonen):** Supermärkte werden in echt über Rampe oder Hof beliefert, nicht vom Straßen-Bordstein; die Karte hat keine Ladezonen oder Rampen. Drei Supermärkte (L019, L031, L032) bekommen so nie einen Lkw.

## Zweiter Prüfer
Eigener Agent, 25.11.2026, rund 15:50–16:05 (Vorlage `pruefer-vorlage.md`, „Was davon gibt es in echt nicht?“). Befunde und was daraus wurde:
- **1.1 kein Platz → kein Wagen gibt es in echt nicht** (Lieferanten halten in zweiter Reihe, Seattle 41 % an nicht erlaubten Stellen): **nicht behoben, vorgelegt** – zweite Reihe sperrt eine Spur, die der Verkehr nicht kennt (F22); braucht ein Hindernis im Verkehr. Frage an den Projektinhaber.
- **1.2 Supermärkte am Bordstein statt Rampe/Hof:** vorgelegt (Abschnitt 6, Karte).
- **1.3 Transporter so hoch wie ein Pkw, Lkw ragt 0,65 m über den Pkw-Streifen:** behoben (Transporter 1,85 × 1,95 m, fahrend in voller Höhe gezeichnet); Lkw-Überstand gemessen (L10: kein Auto überlappt ihn).
- **1.4 ein Wagen bringt alle Waren:** Lieferungen werden jetzt einzeln vermerkt; ein Wagen je Laden und Tag, die übrigen „mitgenommen“ (Grund siehe Abschnitt 1) – vorgelegt.
- **1.5 15 min für Lkw ohne Quelle:** als Annahme markiert.
- **1.6 StVO falsch zitiert:** berichtigt (Parkverbot, nicht Halteverbot; 10 m sind Spielregel).
- **2.1 spätere Lieferungen desselben Tags still verloren:** behoben (Vermerk je Lieferung, L1 zählt je Laden und Zeit; Mutation).
- **2.2 Erscheinen über 230 m:** behoben (echter Ort geprüft; L4 misst 110–230 m; Mutationen).
- **2.3 Weg nur an den Mittelpunkten geprüft:** behoben (Anfang und Ende jeder Straße).
- **2.4 Bauzettel 20 min, Knopf 31/30:** berichtigt (überall 30).
- **2.5, 3.1–3.7 Maße, Gründe, Abräumen, ziellos, Lkw in Wohnstraßen, Front, Takt nicht im Bauzettel:** nachgetragen (Abschnitte 1 und 4).
- **3.2 direkt hingestellt, obwohl der Spieler da war:** behoben (nur wer erst nach der Lieferzeit kommt).
- **4. Fehler, die die Prüfung nicht fand** (m1 Lkw-Maße, m2 Erscheinen ab 30 m, m4 kein Ziel nach dem Ausparken, m6 gibt nie auf, m8 aufgegebener Wagen hält Platz; dazu L10 mit Maßen aus dem Kern): alle als Mutationen aufgenommen, Prüfung erweitert (Maße aus eigener Tabelle, Abstand beim Erscheinen, Ziel nach dem Ausparken, Grenze zum Aufgeben, Plätze nach dem Aufgeben); „Spieler kommt beim Entladen“ hat eigene Szenen.
- **5.1 sichtbarer Sprung beim Ein- und Ausparken:** Einparken gleitet im Bild; Ausparken springt wie bei jedem Auto des Verkehrs (Gleiten streifte Geparkte) – vorgelegt.
- **5.2 Entwickler-Knopf während einer Szene:** behoben (eigener Vermerk je Lieferung, kein Löschen mehr).
- **5.3 schnellere Uhr:** im Bauzettel genannt (Szene fällt aus, Lieferung kommt).
- **5.6 Vermerke wachsen ohne Ende:** behoben (nach einem Spieltag vergessen).
- **Gegenproben liefen alle auf einmal:** behoben (höchstens 2 gleichzeitig).
