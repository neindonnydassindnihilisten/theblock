# Bauzettel H1d – Dinge frei von Türen (Strang H, Lauf H 10, 09.12.2026, 13:48)

Auftrag 2026-12-09-1348-h1d. Okay: „Okay, H1d vor H2a Rest“ (09.12.2026, 13:43, Karte, Wahl des Projektinhabers) auf den Befund `befund-dinge-tueren.md`; Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00).

## Fehler
Meldung 09.12., 13:39 (Bildschirmfoto vom Mac): „manchmal sind solche dinge noch komisch platziert. das soll ein container sein, ist aber direkt im eingang drin. Die bankautomaten auch.“ Ursache (Befund, bis zur Zeile): Tonnen, Container und Geldautomaten übernehmen den Türpunkt des Gehwegnetzes (`gehwege3.py:124–129`) als ihre Lage (`fund_daten.py:27/30/36`, `geld_orte.py:28`), gezeichnet mittig darauf (`ausbau_a_probe.js:267`); Sperrmüll 0,9 m in x daneben. Seit H1b/H1c ist der Eingang ein offenes Loch – der Kasten steht darin.

## Was gebaut wird
1. **Prüfung zuerst** `test/k3-dinge-frei.cjs` über alle Dinge an der Straße mit Daten (Tonnen, Sperrmüll, Container, Geldautomaten): D1 Türzone (Türbreite + 0,5 m je Seite, 1,5 m tief; Achsen T, L, H, W des Solls, Türpunkte aller Körper, Ladentür-Punkte der Karte), D2 Fenster bis zum Boden (Brüstung < 0,3 m; Breite, 1,0 m tief), D3 Hauskörper (alle Körper mit Kollision aus `haeuser.json` ohne Obergeschoss-Körper und Stationsdächer), D4 Fahrbahn (Mittellinie ± w/2), D5 Gehweg 1,2 m frei, **D6** Dinge verschiedener Häuser > 1,5 m auseinander (Griffweite `wuehl_m`; neu nach dem roten `k3-fund` F3). Nach dem zweiten Prüfer dazu: **D0** jedes Ding hat einen Platz (`ohne_platz` leer), **D7** Zugehörigkeit (am eigenen Haus bzw. Laden; Tonne/Sperrmüll sonst nur an fremdem Haus ohne Laden, ≤ 45 m), **D8** Sperrmüll am eigenen Haus, ≤ 5 m von der Tonne oder ≤ 15 m von der Tür, **D9** Standpunkt `vor` frei (kein Körper, keine Fahrbahn). Gegenproben `--gegenprobe tuer|fenster|wand|fahrbahn|gehweg|nachbar|ohneplatz|vor|fremdladen` (9 von 9 rot).
2. **Lage aus einer Regel** `tools/karte3/dinge_lage.py` (eigene Rechnung in Python, unabhängig von der Prüfung in JS): an derselben Wand wie die Tür, Rücken 0,1 m vor der Fassade, längs zur Wand gedreht, seitlich der nächste Platz, der D1–D6 und D9 einhält (Rand 0,25 m zu Zonen und Dingen); sonst die übrigen Wände der eigenen Körper (Haus bzw. Laden, ≤ 45 m), dann fremde Körper **ohne Laden** bis 15 m; nur für Tonnen als letzter Rückfall bis 45 m (eingebaute Reihenhäuser an Gassen). Sperrmüll neben seiner Tonne (≤ 1,4 m), Geldautomat neben der Ladentür der Bank (Kartenpunkt aus `soll.json`, sonst Körpertür); x/y des Automaten = Kasten an der Wand (Platz der Handlung), `vor` = Standpunkt der Figur.
3. Daten neu: `fund_daten.py` (Felder neu: `tuer` alter Türpunkt, `r` Drehung wie `kasten()` im Motor, `sp` Sperrmüll, `vor` Standpunkt, `ohne_platz`), `geld_orte.py` (`vor`, `ohne_platz`). `mix` bleibt am Türpunkt gerechnet (byte-gleich).
4. Spiel: `fund.js` legt Sperrmüll an `sp`; `ausbau_a_probe.js` zeichnet mit `r` und ohne den 0,9-m-Versatz, wenn `sp` da ist; `welt3.py` (markiert `MH-H H1d`): Sprungpunkte „Test: Geld – Geldautomat …“ vor dem Automaten, „Test: A8 – Container am Lager“ vor dem Container, neu **„Test: Dinge an der Tür“** (4 m vor der Tür des Containers nächst dem Start, der vorher in der Tür stand).
5. Prüfungen anderer Pakete, die die alte Lage festschrieben, auf die neue Regel gesetzt (nicht gelockert, sondern ersetzt; je Stelle Kommentar mit Okay): `k3-fund.cjs` F2 („Tonne auf dem Türpunkt“ → `tuer` = Haustür, Tonne ≤ 35 m davon und nicht auf dem Türpunkt), `k3-geld.cjs` G11 („≤ 3 m von der Ladentür“ → nicht in der Tür und an einer Wand des eigenen Ladens). Nach dem zweiten Prüfer (Befunde 10, 11) prüfen beide die Zugehörigkeit statt einer aus dem Ergebnis abgelesenen Grenze.

## Was nicht
Karte, Generator, `welt_motor.html`, `fahren.js`, Bilder: unverändert; 0 fal-Bilder. Aussehen der Dinge (Klotz statt Bild) ist Strang M (Hinweis im Plan). Masten, Schilder, Haltestellen, Telefonzellen, Möbel der Proben: nicht geprüft (keine gemeinsame Datenquelle; offen). Der Geldautomat bleibt unsichtbar (nur Zettel bis 3 m).

## Was unbemerkt falsch sein kann, und womit gemessen
- Dinge noch in Türen/Fenstern/Wänden/Fahrbahn: `k3-dinge-frei.cjs` D1–D6 über alle 6 634 Dinge; Ausgangswert `art/karte3/h-innen/dd-vorher.txt` (5 von 6 rot), nachher `dd-nachher.txt`, Gegenproben `dd-gegenprobe.txt` (6 von 6 rot).
- Das Spiel liest andere Daten oder zeichnet an alter Stelle (Versatz 0,9 m, ohne Drehung): `test/k3-dinge-welt.cjs` DW1–DW6 (Lage in der Seite = Dateien, Sperrmüll an `sp`, kasten-Aufrufe an Lage und Drehung, Sprungpunkt, Durchwühlen vom Standpunkt, Geld-Sprungpunkte ≤ 3 m vor dem Automaten); Ausgangswert gegen die Hauptfassung vor H1d.
- Handlungen brechen (Durchwühlen greift das Ding des Nachbarn, Sperrmüll nicht mehr neben der Tonne, Abheben am Automaten): `k3-fund.cjs`, `k3-fund-gesamt.cjs`, `k3-geld.cjs`, `k3-geld-welt.cjs`.
- Tonne weit weg oder am falschen Haus: D7 (27 Tonnen und 37 Sperrmüll an einem Nachbarhaus ohne Laden, keine an einem fremden Laden).

## Woran fertig
D1–D6 grün über alle Dinge, Gegenproben rot, DW1–DW6 grün auf der Probe, Ausgangswert rot, Fund- und Geld-Prüfungen grün, zweiter Prüfer behandelt, Sprungpunkt „Test: Dinge an der Tür“.

## Quellen
- `docs/plan/befund-dinge-tueren.md` (Stand 09.12., 13:43): Ursache, Ausgangswert, Vorschlag D1–D5 und Lage-Regel, Okay.
- `docs/plan/mechaniken-plan.md` Strang H, H1d und Hinweis „Dinge erkennbar statt Klotz“ (Stand 09.12., 13:43).
- `docs/plan/strang-lauf.md` Punkt 7, 8 (Stand 09.12., 01:30): Prüfung zuerst, gemeinsame Dateien nur markiert.
- `docs/plan/bauzettel-fund-ab.md` (Stand 29.11.): Tonne als Stellvertreter für den Hof, Griffweite 1,5 m, Sperrmüll am Tonnenplatz.
- `docs/plan/bauzettel-geld-gd.md` (Stand 25.11.): Automat als Platz, unsichtbar, Zettel bis 3 m.
- `docs/plan/pruefer-vorlage.md` (Stand 15.11.): zweiter Prüfer, Befunde sind Fehler.

## Annahmen (an den Daten geprüft, 09.12., 13:5x–14:1x)
- Fassade liegt bei Mittellinie + w/2 + sw der Straße (`karte.json`): an 272 von 300 zufälligen Türen auf 0,1 m genau, 14 ohne Straße in 12 m (Hof), Rest Ecken – D4/D5 gelten so.
- Öffnungen im Spiel = Achsen in `soll.json` (aus der Hauptfassung gezogen, `h0_soll.cjs`): Rollen T 3 466, L 416, S 286, H 27, W 272; Fenster mit Brüstung < 0,3 m: 954 Zonen – gezählt.
- Alle Körper in `soll.json` stehen auf dem Boden (z − u = 0 bei allen 4 103) – D3 ohne Ausnahme für Durchfahrten.
- Motor `kasten(x,y,z,b,L,B,H)`: L entlang (sin b, −cos b), B quer, beide als ganze Maße (`box(-L/2,L/2,B/2,…)`, `welt_motor.html` Z. 478) – daher `r = atan2(u_x, −u_y)`.
- Zwei Hofhäuser (9001xx) haben einen Türpunkt in `haeuser.json`, aber keine Türachse im Soll – darum zählen alle Türpunkte als Türzone (sonst stand die Tonne „frei“ auf der Tür; `k3-fund` F2 fand es).
- Geldautomaten werden nirgends als Körper gezeichnet (`geld_probe.js`: „unsichtbar“); die Lage ist der Platz der Handlung (`aktionen.js:23`).

## Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar)
WH49–WH55 in `wahlen-h.md`.

## Zweiter Prüfer H1d (09.12., 14:1x–14:2x, 12 Befunde – Fehler, alle behandelt)
1. D3 kannte nur die 4 103 Raster-Körper (983 Körper mit Kollision fehlten; CL018 stand in einem Schuppen) → Lage und Prüfung lesen alle Körper mit Kollision aus `haeuser.json` (ohne `og`, `oberlicht`); CL018 hat jetzt einen Platz.
2. Keine Prüfung der Zugehörigkeit → D7 (eigenes Haus/Laden; nie fremder Laden), Gegenprobe `fremdladen`.
3. Sperrmüll mit der Drehung der Tonne gezeichnet → eigene Drehung `spr` in Daten, Kern und Prüfung.
4. Automat in der Prüfung ungedreht, Bauzettel sagte „x/y = Platz der Figur“, `vor` ungeprüft → `r` in `geld-orte.json`, Text berichtigt, D9 für `vor`, Gegenprobe `vor`.
5. Kästen schweben 0,45 m (Zeichnen der Proben `kasten(…, bodenY + h/2 …)` mit dem Auto-Kasten des Motors) – vorbestehend, gehört zur Darstellung (Strang M, Hinweis „Dinge erkennbar statt Klotz“); im Sprungpunkt-Text unter „fehlt“.
6. Container bis 57,6 m an fremden Häusern (eigene Körper fehlten im Soll; Radius wuchs mit `+ st[2]`) → eigene Körper zuerst, fester Radius 15 m für fremde, nie an Läden; Container jetzt 1,7–21,1 m von ihrer Tür, alle am eigenen Laden.
7. Sperrmüll bis 37 m von seiner Tonne → D8; Reihenfolge ≤ 1,4 m / ≤ 5 m an der Tonne, dann an der Tür; fünf Häuser ohne jeden Platz stellen keinen Sperrmüll raus (WH55).
8. 415 Tonnen an fremden Häusern, 53 an Läden → jetzt 27 an fremden Häusern ohne Laden, 0 an Läden (Gassen mit 1,0 m Gehweg-Rest, WH54).
9. 3 Automaten vor fremden Läden → D7, alle 47 an der Wand ihres Ladens.
10./11. G11 und F2 gelockert statt ersetzt → beide prüfen jetzt die Zugehörigkeit (G11: an der Wand des eigenen Ladens; F2: an der Wand des eigenen Hauses, höchstens 2 % am Nachbarhaus, keine am fremden Laden).
12. Text des Sprungpunkts falsch → neu gefasst (keine falschen Zahlen, Gassen-Regel, Schweben unter „fehlt“).
Außerdem fand der Welttest (DW3, DW4) einen echten Fehler, den die Datenprüfung nicht sehen konnte: `fund.js` kopierte die Tonnen ohne `r`/`sp` – der Sperrmüll stand im Spiel weiter auf der Tonne, alles ungedreht. Behoben (LH23).
