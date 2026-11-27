# Bauzettel Feinabstimmung – Bahn und Bus hinter Autos (Befund G-3), kleine Prüflücken, Monate fern (Gamedesign-Lauf 14, 27.11.2026, 00:30; Fassung 2 nach Messung und zweitem Prüfer, 01:2x) – Paket 10b, Teil 1

Auftrag 2026-11-27-0025-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 („… das Game und einige Mechaniken entwerfen, testen und fine-tunen“). Plan `gamedesign-1125.md` Abschnitt 1: „Feinabstimmung: nur über Messgrößen in Langläufen“; Übergabe Fassung 13, „Nächstes Paket“: (1) G-3 beheben, Messgröße Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick; (2) Prüflücken, soweit klein; (3) Langlauf und Pleiten nur als Vorschlag mit Messung.

## 1. Was gebaut wird
1. **Hinter Autos warten (Befund G-3), `src/k3/oepnv.js`** – *Abweichung von der Übergabe* („an der nächsten freien Stelle dahinter einsetzen“): gebaut ist „an der Stelle fern warten“, weil die Lage im Fahrplan so nie springt; wirkt gleich (Verspätung = Wartezeit), ist aber eine eigene Wahl (zweiter Prüfer 1.1). (gilt für Bus und Bahn, die Bahn erbt): Ein Wagen, der fern ist und laut Fahrplan gerade in den Verkehr kommen dürfte (110–255 m vom Spieler, außer Sicht; am Halt bis 255 m), dessen Platz aber besetzt ist (`platzFrei` des Verkehrs sagt nein), **bleibt fern an dieser Stelle stehen**: seine Verspätung wächst um die vergangene Zeit, die Lage im Fahrplan bleibt gleich. Sobald der Platz frei ist, kommt er dort in den Verkehr (wie bisher). Höchstens **60 echte s** am Stück (danach fährt er fern weiter wie bisher – „nichts hängt für immer“, verbindungen.md 2.12). Zähler `gehalten` (Fälle) und `gehalten_s` (Spielsekunden).
   Bisher fuhr er fern weiter, kam näher als 110 m oder in den Blick und blieb dann bis zum Halt unsichtbar (gemessen: der Wagen war 1,7 echte s lang „außer Sicht im Band“, in dieser Zeit war der Platz besetzt; danach im Blick).
2. **`src/k3/strassenbahn.js`:** im Gleiswechsel-Abschnitt (fahrend fern an der Ankunft) wird nicht gehalten – dort erscheint ohnehin kein fahrender Wagen (Regel aus Lauf 12); dafür `darf_setzen(b, q)` im Bus-Kern (immer ja), die Bahn sagt dort nein.
3. **Prüfung G11 „Hinter Autos (Befund G-3)“** in `test/k3-gesamt.cjs` (vor dem Kern; Ausgangswert `art/karte3/hinterautos-ausgangswert.txt`) und Gegenproben in `test/k3-gesamt-mutationen.cjs`.
4. **Kleine Prüflücken aus Lauf 13** (zweiter Prüfer, „Vorgelegt“), soweit in diesem Lauf: Messen ordnet Meldungen über `daten.tat` zu (statt „letzter Ladenüberfall“) – nur, wenn die Daten das hergeben (Annahme unten). Die übrigen (eigenes Auto, Bestechung, pleiter Laden bei Polizei II, Taxistand, Draufsicht) bleiben vorgelegt, wenn die Zeit nicht reicht.
5. **Monate fern:** Langlauf 12 Spielmonate ohne und mit Spieler (Geld, Wirtschaft, Betriebe), Pleiten je Monat gemessen und mit der Quelle verglichen – **kein Abstimmen ohne Entscheidung** (Pleiten sind eine Frage an den Projektinhaber, G-4).

## 2. Was nicht gebaut wird
Kein Eingriff in `verkehr.js` (Blase, `platzFrei`), `mitfahren.js`, `taxi.js`, Motor, Hauptspieldatei; keine neue Spielregel außer 1.1; Pleiten und Überfall-Schaden werden nicht verstellt (Entscheidung fehlt); Jobs, Aufstieg, Kampf.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Verkehr | `platzFrei`, `neu` (unverändert) | Wagen erscheint auf einem besetzten Platz oder im Blick; Zusammenstoß beim Einsetzen | G11 (H1, H4), G3, G4 |
| Fahrplan (fern) | `vsp`, `lage_fern` | Lage springt; Verspätung wächst ohne Grund (Platz frei oder im Blick); Halten ohne Ende | G11 (H1–H3, H5) |
| Mitfahren, Messen | `busse`, `vsp`, Halte | Warten am Halt länger als Takt + 30 s; Bahn fährt fern am wartenden Spieler vorbei | G11 (L), G7 |
| Straßenbahn | Vererbung, `darf_setzen` | Halten im Gleiswechsel; Bus-Logik anders als vorher, wenn der Platz frei ist | G11 (H6), Prüfungen ÖPNV I / Straßenbahn |

## 4. Regeln mit Zahlen (**A** = Annahme ohne Quelle)
| Regel | Wert | Herkunft |
|---|---|---|
| Halten nur im Band des Erscheinens | fahrend 110–255 m, außer Sicht; stehend am Halt bis 255 m, außer Sicht | ÖPNV I (`erz_m`), unverändert |
| Halten höchstens | **halber Takt**: Bus 60 echte s, Bahn 30 echte s, einmal je Annäherung; endet beim Sprung der Uhr | **A** (Fassung 1: 60 s für beide – zweiter Prüfer 2.5: bei der Bahn ein ganzer Takt, sie läge danach genau auf der nächsten); verbindungen.md 2.12 („Jeder Wartezustand hat ein Ende“) |
| Warten beginnt | nur außer Sicht und nur bei besetztem Platz (nicht, wenn das Einsetzen aus einem anderen Grund scheitert) | zweiter Prüfer 2.3 |
| Warten im Blick | ein schon wartender Wagen wartet weiter, bis er aus dem Abstand des Bands ist | **A** – gemessen: sonst fuhr ein Bus unsichtbar an den Halt neben dem Spieler (Frage an den Projektinhaber, Prüfer 1.6/2.1) |
| Platz für den ganzen Wagen | `platzFrei` (Nase) und: kein Auto derselben Spur bis `luecke_m` = 8 m hinter dem Heck plus 2,5 s Aufholen; kein Auto in den Bögen davor, wenn das Heck bis `muendung_m` = 40 m am Spuranfang liegt; kein Kasten in der Welt an einem um `rand_m` = 1 m größeren Wagen | 8 m, 2,5 s, 40 m wie `platzFrei` in `verkehr.js` (dort für 4,5-m-Autos); 1 m **A** |
| Schutz vor der Blase | fahrende Wagen (nicht nur haltende): `steht` bleibt 0 | **A**, neue Spielregel (Fassung 1 nannte sie nicht – zweiter Prüfer 1.5); widerspricht der Wahl in `bauzettel-oepnv-gd.md` („Blasenschutz nur noch für haltende Busse“, damals wegen zweier langer Wagen, die sich an der Ampel sperrten) – Frage |
| Lage beim Halten | bleibt bis auf einen Prüfschritt (3 Runden ≈ 1 m) gleich | Folge der Regel (Verspätung = vergangene Zeit) |
| Sollwerte der Prüfung | Warten am Nordtor ≤ 90 echte s, am Markt ≤ 150 s (Takt + 30 s, Reserve **A** wie im Bauzettel Gesamtwelt); kein Bus und keine Bahn fern bis 30 m am Wartenden (**A**) – außer nach Abräumen durch den Verkehr (verkehr.js, „hängt“ → Befund in G4); Toleranzen der Szenen (Lage ±1,5 m, Einsetzen ≤ 1 s und ±3 m, Halten ±0,5 s, Band 113–125 m, Auto 14 m hinter der Nase, 75 s) **A** (Messvorschrift) | Übergabe Fassung 13 („Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick“) |

## 5. Prüfung zuerst (G11 in `test/k3-gesamt.cjs`)
- **H1 gebaut, Bahn:** fern 112–125 m vor dem Spieler am Nordtor, außer Sicht, ein stehendes Auto 5 m vor ihr auf dem Gleis (festgehalten). Soll: sie bleibt fern stehen (Lage ±1,5 m über 20 echte s), Verspätung +20 s (±0,2 s), nie nah auf besetztem Platz; nach dem Wegnehmen des Autos binnen 1 echter s nah, an der gehaltenen Stelle (±3 m), außer Sicht; danach steht sie am Halt. Ohne Halten (Ausgangswert): sie kommt nie in den Verkehr und fährt fern am Spieler vorbei.
- **H2 Ende:** Auto bleibt 75 s – gehalten 60 s (±0,5 s), danach fährt sie fern weiter (Lage ändert sich).
- **H3 im Blick:** wie H1, aber der Spieler schaut hin (Wagen im Blickkegel) – kein Halten (Lage läuft weiter, Verspätung bleibt).
- **H4 Bus:** wie H1 mit einem Bus am Markt (Linie 1).
- **H5 am Halt:** fern stehend am Halt, außer Sicht, Auto auf dem Haltepunkt – bleibt am Halt, solange es dort steht (Verspätung wächst), danach nah am Halt.
- **H6 Gleiswechsel:** fahrend fern im Gleiswechsel-Abschnitt mit besetztem Platz – kein Halten.
- **H2b** wie H2 mit dem Bus am Markt (60 s). **H7 Heck:** stehendes Auto 14 m hinter der Nase der Bahn (für ein 4,5-m-Auto wäre Platz) – kein Heck im Auto, Warten wie H1. **H8 im Blick weiter:** Warten beginnt außer Sicht, Spieler schaut 5 s hin – Lage bleibt. **H9/H10 Stau:** Bus/Bahn im Verkehr 130–250 m vor dem Spieler, außer Sicht, 15 s hinter einem Auto (nicht an der Ampel) – bleibt im Verkehr. **H11 Sprung der Uhr** während des Wartens (20 Spielminuten): keine übersprungene Zeit als Verspätung.
- **L Langlauf:** 8 Läufe am Nordtor (hingehen über 250 m, 8–21 Uhr, Tag 0–2) und 4 am Markt (Bus) – weniger als die zuerst geplanten 12 + 6, damit die Gegenproben in den Lauf passen: Warten ≤ 90 bzw. 150 echte s, kein Wagen fern bis 30 m am Wartenden (außer nach Abräumen durch den Verkehr → Befund in G4).
Gegenproben als Mutationen (F65) von `oepnv.js` und `strassenbahn.js`, je Zahl und Bedingung eine, im selben Modus (F73), jede vorher auf Wirkung geprüft (F72).

## 6. Was unbemerkt falsch sein kann
- Halten verschiebt nur die Verspätung, aber `lage_fern` rechnet am Endhalt mit dem Puffer – Lage könnte springen (H5, L).
- Ein gehaltener Wagen wird vom nächsten Wagen derselben Linie eingeholt (beide fern an derselben Stelle) – beim Einsetzen sperrt der erste den zweiten (`platzFrei`), der zweite hält dahinter. Gemessen in L (Zusammenstöße, Geister).
- Mitfahren, Vorspulen und `hierher` lesen `vsp` – Halten wirkt nur fern, Fahrgäste sitzen in nahen Wagen (G8 unverändert).

## Quellen
- `docs/plan/uebergabe-gamedesign.md` (Fassung 13, 26.11., Lauf 13): „Nächstes Paket … (1) Befund G-3 beheben (Bahn – und Bus – an der nächsten freien Stelle hinter Autos einsetzen, mit Verspätung; Messgröße: Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick)“.
- `docs/plan/bauzettel-gesamt-gd.md` (Fassung 2, 26.11.): Befund G-3, Sollwerte Abschnitt 4.
- `docs/plan/verbindungen.md` (Fassung 3): 2.12 („Nichts hängt für immer: Jeder Wartezustand hat ein Ende“), 3 („Leute oder Autos entstehen, verschwinden oder springen im Bild“), 1 (GTA 2: „Den Bus gibt es nur, wenn eine Haltestelle im Bild ist“).
- `docs/plan/verkehr.md`: Regel 11 („Neue Autos erscheinen nur außerhalb des Bildes“).
- `docs/plan/erfahrungen.md` 4 („eine echte Linie, die ihre Runde fährt, an Haltestellen hält, man wartet, steigt ein“).
- `docs/plan/bauzettel-oepnv-gd.md`, `bauzettel-strassenbahn-gd.md` (Stand 26.11.): Band des Erscheinens 110–255 m, Gleiswechsel.
- Fehlerliste F56, F65–F75 (`arbeitsregeln.md`, Stand 26.11., Lauf 13).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| G-3 kommt vom besetzten Platz (`platzFrei`), nicht vom Blick | Diagnose `saat 105` am Nordtor (12 Läufe, Zeitleiste je Bahn): Bahn 1,7 echte s im Band außer Sicht, `platzFrei` nein, danach im Blick bis zum Halt | **teils**: in diesem Fall Platz, dann Blick – Halten im Band löst es, wenn der Wagen außer Sicht bleibt (bei 255 m reicht der Blick nicht so weit, 240 m) |
| Ein Bus/eine Bahn fern, der gehalten wird, ist für niemanden sichtbar | `strassenbahn_probe.js` Zeile 30, `oepnv_probe.js`: gezeichnet wird nur über `V.autos` | **bestätigt** |
| `vsp` wird nur fern gelesen | `mitfahren.js`, `taxi.js`, `gesamt.js`, Probe-Dateien nach `vsp` durchsucht | **bestätigt**: `mitfahren.js` Zeile 99 rechnet eine eigene Verspätung für nahe Wagen; `hierher()` schreibt `vsp` – setzt jetzt das Warten zurück |
| `platzFrei` passt für lange Wagen | `verkehr.js` Zeile 96 gelesen: hinter der Nase rechnet es mit 4,5 m | **falsch** – eigene Prüfung `platz()` (F76) |
| Nur die Blase liest `steht` | `verkehr.js` nach `.steht` durchsucht (Zeilen 289, 409) | **bestätigt** – Schutz durch `steht = 0` wirkt nur auf das Aufräumen der Blase |

## 7. Gemessen (27.11.2026, Lauf 14; `test/k3-gesamt.cjs`, Messwerte `art/karte3/gesamt-messung.json`)
- **Ausgangswert** (`art/karte3/hinterautos-ausgangswert.txt`, Kern vor Lauf 14): G11 rot – H1/H4 die Bahn bzw. der Bus fahren fern weiter und kommen erst nach 32–42 s (oder nie) in den Verkehr, H5/H7 eine 18-m-Bahn steht 12–18 Runden mit dem Heck in einem Auto, H9 ein Bus im Stau 181 m vor dem Spieler wird nach 7,1 s von der Blase abgeräumt; Langlauf Bahn am Nordtor 108 s mit 3 Bahnen fern vorbei, Bus am Markt 150/105/107 s.
- **Danach** (Kern `2ec33e4`): G11 grün – H1 Verspätung +19,9 s in 20 s, Lage ±1 m, im Verkehr 0,07 s nach dem Freiwerden an derselben Stelle, außer Sicht, am Halt nach 17 s; H2 Bahn hält 30,2 s, H2b Bus 60,2 s; H3 im Blick kein Warten; H5 am Halt; H6 im Gleiswechsel kein Warten; H7 kein Heck im Auto; H8 Warten geht im Blick weiter; H9/H10 im Stau 13–14 s, bleiben im Verkehr; H11 Sprung der Uhr wird nicht Verspätung.
- **Langlauf hingehen und warten** (8 × Nordtor, 4 × Markt, 8–21 Uhr, Tag 0–2): Bahn 5–56 s (vorher bis 108 s), Bus 3–18 s (vorher bis 150 s), keine Bahn und kein Bus fern am Wartenden vorbei, 0 Zusammenstöße, nichts im Bild erschienen/verschwunden.
- **G7** (Szenen Lauf 13): Bahn am Nordtor 39/48 s (vorher 35/106 s), Bus 18/62 s – G7 grün. Nach einem Sprung an den Halt weiter 108 s, davon 20 s mit einer Bahn fern am Halt (der Sprung lässt alles „im Blick“ – nur gemessen).
- **Übrige Prüfungen:** `k3-oepnv` 10/10, `k3-strassenbahn` **10/10** (S7, der Linksabbieger im Heck der Bahn, war in Lauf 12/13 rot und ist in diesem Lauf grün – Ursache nicht geprüft: Zufall des Laufs oder die neue Platzprüfung), `k3-mitfahren` 10/10, `k3-taxi` 10/10; Ladetests `k3-gesamt-welt`, `k3-strassenbahn-welt`, `k3-oepnv-welt`, `k3-mitfahren-welt`, `k3-taxi-welt`, `k3-geld-welt` ok; Hauptspieldatei ohne `GAMEDESIGN=1` byte-gleich (md5 da3b6c53…).
- **Gegenproben** (`test/k3-gesamt-mutationen.cjs`, im selben Modus, F73): Fassung 1 des Kerns H01–H10 alle rot (Lauf abgebrochen nach dem zweiten Prüfer); **Fassung 2: 41 von 41 rot** (H01–H12 mit H03b, dazu die 29 aus Lauf 13; X02 und O4 auf die neue Sicht-Prüfung angepasst) – `art/karte3/gesamt-test.txt`.
- **Monate fern, 12 Spielmonate** (`art/karte3/monate12-messung.txt`): Pleiten je Monat 0 0 6 9 9 5 10 7 4 2 2 3 (mit Spieler) bzw. 0 0 6 9 9 5 10 7 4 1 2 2 (ohne) – **57 bzw. 55 Pleiten von 305 Läden im Jahr (18–19 %)**, 36 Läden mit Pleite, 18 davon mehrfach; Geldmenge 48,2 → 51,0 Mio. DM; von den 10 überfallenen bzw. erpressten Läden gingen mit Spieler 2 pleite, ohne 0. Vergleich: echte Insolvenzen liegen bei rund 1–2 % der Unternehmen im Jahr (Zahl des zweiten Prüfers aus Lauf 13; zum Nachlesen: Statistisches Bundesamt, Fachserie 2 Reihe 4.1 „Insolvenzverfahren“, 1996 – die Zahl hier selbst nicht gelesen). **Nicht verstellt** (Entscheidung fehlt): Vorschlag unten.

## Vorschlag Pleiten (zur Entscheidung, nicht gebaut)
Die Pleiten kommen fast ganz aus Wirtschaft I/Betriebe selbst (mit und ohne Spieler fast gleich, Befund G-4). Möglich: (a) Not erst nach 30 statt 14 Spieltagen (schätzungsweise rund die Hälfte der Pleiten – nicht gemessen), (b) Läden, die sich nie tragen, beim Bau der Daten kleiner anlegen (Ursache statt Folge), (c) so lassen – im Spiel sieht man alle paar Tage irgendwo „zu vermieten“. Und für G-4: ein Überfall nimmt einen Teil des Geschäftsgelds (dann eher Pleite nach mehreren Überfällen).

## Zweiter Prüfer (27.11.2026, 01:1x; Vorlage `pruefer-vorlage.md`; nur gelesen)
Ergebnis: 10 Befunde „ohne Quelle / anders als Quelle“, 8 Logikfehler, 10 Fehlervarianten, die grün blieben (am Code durchgedacht, nicht laufen gelassen).
**Behoben (Kern `2ec33e4`, Prüfung):**
- 2.2 Warten begann in jedem neuen Spurstück neu → endet erst, wenn der Wagen aus dem Abstand des Bands ist (einmal je Annäherung).
- 2.3 Warten begann auch, wenn das Einsetzen an der Sicht auf die Zielspur scheiterte → nur noch bei besetztem Platz.
- 2.5 Bahn hielt einen ganzen Takt und lag danach auf der nächsten → höchstens halber Takt (Bahn 30 s, Bus 60 s); H2/H2b prüfen Dauer und Verspätung beim Weiterfahren.
- 2.6 Sprung der Uhr zählte als Verspätung, `hierher()` behielt das alte Warten → Warten endet beim Sprung und bei `hierher()`; H11.
- 3.1 Verspätung nach dem Ende des Wartens nicht geprüft → H2/H2b, Gegenprobe H12; 1.2/1.3/1.4/1.5/1.8/1.10 als **A** bzw. mit Herkunft in Abschnitt 4 und „Annahmen“; 1.9 Abschnitt 5 nachgezogen (Läufe 8 + 4 statt 12 + 6, Toleranz 0,5 s – Laufzeit der Gegenproben).
**Vorgelegt (Frage oder nächster Lauf):**
- 1.1 „an der Stelle warten“ statt „dahinter einsetzen“ (Abschnitt 1, eigene Wahl).
- 1.6/2.1 Warten im Blick: ein Wagen am Halt des Spielers kann bis zu einem halben Takt unsichtbar „stehen“ (vorher fuhr er unsichtbar weiter) – beides zeigt eine leere Haltestelle; Entscheidung nötig.
- 1.5/2.4 Schutz vor der Blase für fahrende Wagen: Festhängen im Blick hat kein Ende (wie jedes Auto im Blick), zwei lange Wagen können sich an der Ampel wieder sperren (Befund Verkehr G12/G13) – gemessen 0 Zusammenstöße, Bus-Warten 3–18 s statt bis 128 s; Frage.
- 2.7 `platz()` ist strenger als `platzFrei` auch ohne Warten (Bus-Logik bei freiem Platz damit anders als vorher) – gewollt (Heck), `k3-oepnv` 10/10.
- 2.8 Puffer am Endhalt verschiebt `t_an` beim Einsetzen am Endhalt (schon vor Lauf 14) – nicht geprüft, nächster Lauf.
- Prüflücken 3.2–3.10 (Rücksetzen außerhalb des Bands, nach dem Einsetzen, um 23 Uhr; Kasten in `platz()`, `luecke_m`, `rand_m`, Aufholen, Bögen davor, Spurwechsel beim Einsetzen, Festhängen nach 45 s): ohne eigene Szene – nächster Lauf (10b Teil 2).
