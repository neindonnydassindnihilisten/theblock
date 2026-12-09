# Prüfstand M0 – alle Prüfungen auf der Hauptfassung (09.12.2026, 02:08)

Paket M0 (Plan `mechaniken-plan.md`), Auftrag 2026-12-09-0048-m0, Bauzettel `bauzettel-pruefstand-mh.md`. Datei: `dist/der-block-spiel-raster-stadt.html` (sha1 in `art/karte3/pruefstand-m0/vorher/ergebnis-welt.json`). Werkzeug `tools/pruefstand_mh.py`; ganze Ausgaben vorher in `art/karte3/pruefstand-m0/node/` und `…/vorher/welt/`, nachher in `…/nachher/`.

## Kurz
- **140 Prüfungen** (Rechentests und Welttests). Vorher grün: **66** (darin k3-flug und k3-wagenwahl, die vorher auf der alten Hauptspieldatei liefen, F87). Nachher grün: **102**, rot: **38** – jede rote mit Ursache oder „nicht gefunden“ (Tabelle).
- **Gelockert wurde nichts** (F56): keine Grenze, keine Zahl, kein Prüfpunkt fiel weg. Neu ist eine Angabe (Zustand des Wagens am Hänger) und ein eigener Prüfpunkt („Wagen heil: danach nicht heil“).
- **Was M0 geändert hat:**
  1. **Gruppen-Hilfe** `test/k3-gruppe.cjs` in 37 Welttests (Vorschlag 6.4): auf der Hauptfassung müssen die Sprungpunkte der Spur da sein, mit Sollzettel, in einer Test-Gruppe („Neu zum Testen“, „Getestet …“, „Proben …“); „nur eigene Punkte in Neu“ gilt weiter auf der Probe der Spur. Welche Art Datei es ist, entscheidet der Dateiname (nicht die Lage der Punkte). Erkannt wird nur `…/der-block-spiel-raster-stadt.html` und `…-vorher.html`, kein Schalter von außen. Geprüft von `test/k3-gruppe-pruef.cjs` (G1–G3, Gegenprobe schlägt an; `nachher/gegenproben/gruppe-pruef*.txt`).
  2. **Wagen heil** zwischen den Versuchen in `k3-fahren-welt` und `k3-ecke-welt` (Vorschlag 6.5) über den Knopf „Wagen heil (Probe)“; eigener Punkt: danach ist der Wagen heil (321-mal, 0 Fehler).
  3. **Werkzeug berichtigt:** die vier Browser-Tests ohne „-welt“ im Namen (`k3-autos-bild`, `k3-flug`, `k3-verkehr-motor`, `k3-wagenwahl`) liefen ohne Datei auf der alten Hauptspieldatei oder gar nicht (F87) – jetzt auf der Hauptfassung. Die Gegenproben-Läufe starteten nur die Listen (Daten, rc 0 ohne Wirkung) – jetzt den Test ohne `--ohne-gegenproben`.
  4. **Flacher Klon vertieft** (`git fetch --filter=blob:none --unshallow`): 9 Wächter brachen ab oder meldeten Kerne als geändert, weil die alten Commits (f9005ac, 7382d66, 148d447 …) fehlten (F78). Danach grün: betriebe, polizei2.
- **Gegenproben (Rohausgaben mit Datei und sha1 in `art/karte3/pruefstand-m0/nachher/gegenproben/`):** Kopie der Hauptfassung (gleicher Dateiname, anderer Ordner) mit umbenannten Punkten „Test: Crews – …“ → `k3-crews-welt` rot („0 statt 2 in einer Test-Gruppe“); Punkte „Test: Szenen – …“ in „Pflichtorte (Lage)“ verschoben → `k3-szenen-welt` rot. `k3-fahren-welt --gegenprobe` und `k3-ecke-welt --gegenprobe` auf der Hauptfassung: schlagen an. Alle richtig.
- **Zweiter Prüfer** (Subagent, 09.12., 02:1x): 8 Befunde, alle behoben – Erkennung der Hauptfassung zu weit und über einen Schalter umgehbar (jetzt nur der genaue Dateiname), Meldetexte nannten weiter „Neu zum Testen“ (12 Tests, danach neu gelaufen, grün), Gegenproben ohne Rohausgabe, Vorher-Wert von flug/wagenwahl nicht von der Hauptfassung, Gegenversuch ohne Dateiangabe, Zahl der Wächter, k3-gruppe-pruef nicht im Prüfstand gelaufen.

## Einordnung
a = Fehler im Spiel oder in den Daten · b = Prüfung erwartet einen anderen Bau (Wächter auf alten Stand, Daten von D, Spielfassung) · c = schon vorher rot (Beleg) · d = Langlauf · n = Ursache nicht gefunden (Vorgabe 4b: vermerkt, nicht geflickt).

**Größte Gruppe: Wächter (b, 21 Rechentests: 19 nur Wächter, dazu taxi T10 und gesamt G10).** Sie verlangen `tools/welt_motor.html` (und teils `dist/der-block-karte3.html`) byte-gleich mit dem Stand ihrer Spur. Der Motor wurde am 03.12. mit Auftrag geändert (9873efd, Autos als Rechteck). Vorschlag zum Kippen: den Motor und die alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, nur neuer Bezug) – das ist eine gewollte Änderung am Bezug und braucht das Okay des Projektinhabers; bis dahin bleiben sie rot.

| Prüfung | Art | vorher | nachher | Einordnung | Ursache |
|---|---|---|---|---|---|
| k3-arbeit | Rechnen | grün |  |  |  |
| k3-arbeit-gesamt | Rechnen | grün |  |  |  |
| k3-aufstieg | Rechnen | grün |  |  |  |
| k3-aufstieg-gesamt | Rechnen | grün |  |  |  |
| k3-autohaendler | Rechnen | rot | rot | b Wächter | H12: `tools/welt_motor.html` weicht vom Stand der Spur ab – geändert mit Absicht in 9873efd (03.12., Auftrag 2026-12-03-1741-autos-haengen, Autos als Rechteck). Der Wächter vergleicht mit dem Stand vor dieser Änderung. |
| k3-autoklau | Rechnen | rot | rot | b Wächter | K16: wie autohaendler (welt_motor.html seit 9873efd). |
| k3-automatik | Rechnen | grün |  |  |  |
| k3-betriebe | Rechnen | rot | grün |  |  |
| k3-blase | Rechnen | grün |  |  |  |
| k3-cockpit | Rechnen | grün |  |  |  |
| k3-crews | Rechnen | rot | rot | b Wächter | C6: welt_motor.html und dist/der-block-karte3.html geändert seit dem Stand der Spur (9873efd; karte3.html neu gebaut 03.12.). |
| k3-drift | Rechnen | grün |  |  |  |
| k3-dynamik | Rechnen | grün |  |  |  |
| k3-ermittlung | Rechnen | rot | rot | b Wächter | E5: wie crews. |
| k3-fahren | Rechnen | grün |  |  |  |
| k3-flohmarkt | Rechnen | grün |  |  |  |
| k3-flohmarkt-gesamt | Rechnen | grün |  |  |  |
| k3-fund | Rechnen | grün |  |  |  |
| k3-fund-gesamt | Rechnen | grün |  |  |  |
| k3-fundament | Rechnen | grün |  |  |  |
| k3-fuss | Rechnen | grün |  |  |  |
| k3-gegenproben-stellen | Rechnen | grün |  |  |  |
| k3-gegenrichtung | Rechnen | grün |  |  |  |
| k3-geld | Rechnen | grün |  |  |  |
| k3-geldleiter | Rechnen | rot |  | c + d | GL3/GL4 (Leiter zu langsam, Mietshaus amortisiert sich in 3 456 h): bekannt offen seit Spur A (uebergabe-ausbau.md 2, Geld-Leiter GL3/GL4); Langlauf 45 min. |
| k3-gesamt | Rechnen | rot | rot | c + b | G7 Taxi-/Bahn-Wartezeit 99–108 s: schon vorher rot (uebergabe-ausbau.md 4, W27 in Spur B). G10: welt_motor.html geändert (Wächter). |
| k3-gruppe-pruef | Rechnen | – | grün |  | neu in M0 (Prüfung der Gruppen-Hilfe); vorher gab es ihn nicht. |
| k3-heist | Rechnen | rot | rot | b Wächter | H5: wie crews. |
| k3-immobilien | Rechnen | grün |  |  |  |
| k3-immobilien-gesamt | Rechnen | grün |  |  |  |
| k3-innen | Rechnen | grün |  |  |  |
| k3-innen-fenster | Rechnen | grün |  |  |  |
| k3-innen-kamera | Rechnen | grün |  |  |  |
| k3-innen-naehte | Rechnen | grün |  |  |  |
| k3-innen-nahtlos | Rechnen | grün |  |  |  |
| k3-innen-treppe | Rechnen | grün |  |  |  |
| k3-innen-vorlagen | Rechnen | grün |  |  |  |
| k3-innen-wege | Rechnen | grün |  |  |  |
| k3-inventar | Rechnen | rot | rot | b Wächter | I6: wie crews. |
| k3-kampfreaktion | Rechnen | rot | rot | b Wächter | R6: wie crews. Vor dem Vertiefen des Klons: Abbruch, weil f9005ac fehlte (F78). |
| k3-kleinkram | Rechnen | grün |  |  |  |
| k3-kleinkram-gesamt | Rechnen | grün |  |  |  |
| k3-kurier | Rechnen | grün |  |  |  |
| k3-kurier-gesamt | Rechnen | grün |  |  |  |
| k3-labor | Rechnen | grün |  |  |  |
| k3-labor-gesamt | Rechnen | grün |  |  |  |
| k3-leben | Rechnen | rot | rot | b Wächter | L10: welt_motor.html geändert (9873efd). |
| k3-leistung | Rechnen | grün |  |  |  |
| k3-leute | Rechnen | grün |  |  |  |
| k3-lieferwagen | Rechnen | rot | rot | b Daten D | L1 (L106: kein Platz, ein Wagen steht schon da): bekannte Folge von D (uebergabe-ausbau.md 4, `kerne-ursachen-d.txt`). |
| k3-mietshaus | Rechnen | grün |  |  |  |
| k3-mitfahren | Rechnen | rot | rot | b Wächter | M10: welt_motor.html geändert. Vor dem Vertiefen meldete er auch fahren.js, fuss.js, geld.js … als geändert – die Kerne sind byte-gleich mit dem Gesamtstand (gemessen), der Vergleich fand den alten Commit nicht (F78). |
| k3-nahkampf | Rechnen | rot | rot | b Wächter | K10: wie crews (seit f9005ac). |
| k3-nebenspur | Rechnen | grün |  |  |  |
| k3-npc | Rechnen | rot | rot | b Daten D | N4 (Flucht in ein Haus ohne offenen Laden 1 von 1): bekannte Folge von D (uebergabe-ausbau.md 4, N4). |
| k3-npc2 | Rechnen | rot | rot | b Daten D | B8 (P2327/P2191 erscheinen, Plan: zuhause): bekannte Folge von D (uebergabe-ausbau.md 4, „Leute II B8“). |
| k3-oepnv | Rechnen | rot | rot | b Wächter | O10: wie mitfahren. |
| k3-pleiten-messung | Rechnen | grün |  |  |  |
| k3-polizei | Rechnen | rot | rot | b Daten D | P5 (0 Punkte → Stufe 0 statt 2 …): bekannte Folge der neuen Läden von D (uebergabe-ausbau.md 4, von D selbst gemessen). P10: 160 Telefonzellen statt der festen Zahl im Test – die Zellen kommen aus den Daten von D; Vorschlag 6.6 der Übergabe (aus den Daten zählen) offen. |
| k3-polizei2 | Rechnen | rot | grün |  |  |
| k3-polizeiwagen | Rechnen | rot | rot | b Wächter | P13: welt_motor.html geändert. |
| k3-pruefnetz | Rechnen | grün |  |  |  |
| k3-rausch | Rechnen | grün |  |  |  |
| k3-rausch-gesamt | Rechnen | grün |  |  |  |
| k3-rennen | Rechnen | rot | rot | b Wächter | R12: welt_motor.html geändert. |
| k3-schaden | Rechnen | rot | rot | b Wächter | S12: welt_motor.html geändert. |
| k3-schuss | Rechnen | rot | rot | b Wächter | S10: wie crews. |
| k3-spielstand | Rechnen | grün |  |  |  |
| k3-stadtstand | Rechnen | grün |  |  |  |
| k3-strassenbahn | Rechnen | rot | rot | b Wächter | S10: wie mitfahren. |
| k3-sucht | Rechnen | grün |  |  |  |
| k3-sucht-gesamt | Rechnen | grün |  |  |  |
| k3-szenen | Rechnen | rot | rot | b Wächter | Z5: wie crews. |
| k3-taxi | Rechnen | rot | rot | b Daten D + Wächter | T2: der nächste freie Platz an der Zelle ist B5644 statt B5645 – bekannt als Folge der neuen Läden von D (uebergabe-ausbau.md 4 und 6, „Taxi T2“ offen). T10: Wächter wie mitfahren. |
| k3-telefon | Rechnen | grün |  |  |  |
| k3-telefon-gesamt | Rechnen | grün |  |  |  |
| k3-verkehr | Rechnen | rot | rot | c | „wartet über 2 min“, „angekommen“: Belastungsprobe ohne Messlatte, schon vorher rot (uebergabe-ausbau.md 4, Kurzstand B). |
| k3-verkehr-b1 | Rechnen | grün |  |  |  |
| k3-verkehrsleute | Rechnen | rot | rot | b Wächter | R7: welt_motor.html geändert. |
| k3-wagentypen | Rechnen | grün |  |  |  |
| k3-ware | Rechnen | grün |  |  |  |
| k3-ware-gesamt | Rechnen | grün |  |  |  |
| k3-wirtschaft | Rechnen | grün |  |  |  |
| k3-wurf | Rechnen | rot | rot | b Wächter | W10: wie crews. |
| k3-ausbau-a-welt | Welt | rot | grün |  |  |
| k3-aussteigen-welt | Welt | grün |  |  |  |
| k3-autohaendler-welt | Welt | rot | grün |  |  |
| k3-autoklau-welt | Welt | rot | grün |  |  |
| k3-autos-bild | Welt | rot | grün |  | lief bis M0 ohne Datei (Abbruch „file://undefined“); auf der Hauptfassung grün. |
| k3-betriebe-welt | Welt | rot | grün |  |  |
| k3-bilder-welt | Welt | rot | rot | a Daten (Karte) | B1 „hinterhaus: nur eine Fassade für 60 Häuser“ – Befund an den Bilddaten der Raster-Stadt; Karte und Bilder sind in den Strängen gesperrt (Plan 1, Punkt 2 „erstmal egal“). Liste für später. |
| k3-cockpit-welt | Welt | grün |  |  |  |
| k3-crews-welt | Welt | rot | grün |  |  |
| k3-dynamik-welt | Welt | rot | grün |  |  |
| k3-ecke-welt | Welt | rot | grün |  | jetzt grün (Wagen heil zwischen den Versuchen). |
| k3-ermittlung-welt | Welt | rot | grün |  |  |
| k3-fahren-welt | Welt | rot | rot | b Totalschaden | Teil 2 und 3 jetzt grün (vorher 0 Stoß-Versuche). Teil 4 „Fahrt ohne Hänger“: alle 5 Hänger stehen „kaputt“ (gemessen, Zustand am Hänger) – der Autopilot sammelt auf einem 1-km-Weg so viele Stöße, dass der Totalschaden mitten in der Fahrt kommt. Gegenversuch: derselbe Test auf `dist/der-block-karte3.html` (alte Hauptspieldatei ohne Schaden-Probe; Datei und sha1 in `nachher/gegenproben/fahren-alt.txt`) grün (10,5 km, 0 Hänger). Nicht gelockert; Frage an den Projektinhaber. |
| k3-flug | Welt | grün | grün |  | vorher lief er ohne Datei auf der alten Hauptspieldatei (F87, nicht die Hauptfassung); auf der Hauptfassung grün. |
| k3-gegenrichtung-welt | Welt | rot | grün |  |  |
| k3-geld-welt | Welt | rot | grün |  |  |
| k3-gesamt-welt | Welt | rot | rot | n | Sprungpunkte jetzt grün. Rot: „Messen nicht zuletzt (leben)“ (die Messung läuft in der Kette nicht als letztes System, Leben hängt sich dahinter) und „Endhalt Linie 1: hierher liefert keinen Bus“. Ursache nicht bis zur Zeile gefunden (4b). |
| k3-innen-nahtlos-welt | Welt | rot | rot | n | Y4: drinnen in der Kneipe L103 von oben/isometrisch 0 Nachbarkörper geschnitten, 34 im Umkreis. Der Haken `__innenBereich` steckt in der Datei (gezählt); warum er die Nachbarn der Raster-Stadt nicht sammelt, ist nicht gefunden (4b). |
| k3-innen-treppe-welt | Welt | grün |  |  |  |
| k3-innen-vorlagen-welt | Welt | rot | grün |  |  |
| k3-innen-welt | Welt | rot | grün |  |  |
| k3-inventar-welt | Welt | rot | grün |  |  |
| k3-kampfreaktion-welt | Welt | rot | grün |  |  |
| k3-leben-welt | Welt | rot | grün |  |  |
| k3-lieferwagen-welt | Welt | rot | rot | b Daten D | Lkw (supermarkt): kein Ablauf – bekannte Folge von D (uebergabe-ausbau.md 4: „lieferwagen-welt und vorfuehrung-welt, beiden fehlen Lieferwagen-Punkte“). |
| k3-mitfahren-welt | Welt | rot | grün |  |  |
| k3-nahkampf-welt | Welt | rot | grün |  |  |
| k3-nebenspur-welt | Welt | rot | grün |  |  |
| k3-npc-welt | Welt | rot | rot | n | „Kiosk: Fall leer (weniger als 3 Läufer bis 20 m mit Sicht)“ – der Fall tritt auf der Raster-Stadt nicht ein; Ursache nicht gefunden (4b). |
| k3-npc2-welt | Welt | rot | grün |  |  |
| k3-oepnv-welt | Welt | rot | rot | n | Fahrschein nicht gekauft an allen drei Halten (Bus kommt außer Sicht und fährt her, Kauf geschieht nicht). Ursache nicht gefunden (4b). |
| k3-polizei-welt | Welt | rot | grün |  |  |
| k3-polizei2-welt | Welt | rot | rot | c | Festnahme „an_wache 0“: schon vorher rot, auch auf der Original-Probe A (uebergabe-ausbau.md 4). |
| k3-polizeiwagen-welt | Welt | rot | grün |  |  |
| k3-raster-welt | Welt | grün |  |  |  |
| k3-rennen-welt | Welt | rot | grün |  |  |
| k3-schaden-welt | Welt | rot | grün |  |  |
| k3-schuss-welt | Welt | rot | grün |  |  |
| k3-spiel-ui-welt | Welt | grün |  |  |  |
| k3-spielfassung-welt | Welt | grün |  |  |  |
| k3-strassenbahn-welt | Welt | rot | grün |  |  |
| k3-szenen-welt | Welt | rot | grün |  |  |
| k3-taxi-welt | Welt | rot | grün |  |  |
| k3-ui-welt | Welt | rot | rot | b Spielfassung | U3/U6: das Entwickler-Fenster ist in der Hauptfassung beim Start zu (`tools/karte3/spiel.js` Z. 136–142, `devZeigen(false)`; Taste U öffnet). Der Test erwartet das offene Fenster der Proben (breit0 = 0, nach U 36). |
| k3-verkehr-b1-welt | Welt | rot | grün |  |  |
| k3-verkehr-motor | Welt | rot | rot | c | Auf der Hauptfassung: „Festnahme mit Streifenwagen: kaum Autos in der Nähe (2)“ – schon vorher rot auf der Original-Probe B (uebergabe-ausbau.md 4). Lief bis M0 ohne Datei auf der alten Hauptspieldatei (F87); dort rot wegen nahLang 1412 statt 2105 (Netz der alten Datei). |
| k3-verkehrsleute-welt | Welt | rot | grün |  |  |
| k3-vorfuehrung-welt | Welt | rot | rot | b Daten D | 24 von 29 Stationen; fehlend Lieferung (Folge von D, wie lieferwagen-welt), Betrieb gekauft/gewaschen 0, Benannte nicht erschienen, Melder ging nicht los. Dazu Befund im Test selbst: „Gegenprobe (falscher Knopf, falscher Sprungpunkt): GRÜN – Prüfung zu schwach“. |
| k3-wagen-heil-welt | Welt | grün |  |  |  |
| k3-wagentypen-welt | Welt | rot | grün |  |  |
| k3-wagenwahl | Welt | grün | grün |  | vorher lief er ohne Datei auf der alten Hauptspieldatei (F87, nicht die Hauptfassung); auf der Hauptfassung grün. |
| k3-wirtschaft-welt | Welt | rot | grün |  |  |
| k3-wurf-welt | Welt | rot | grün |  |  |
| k3-zeitlupe-welt | Welt | grün |  |  |  |
| k3-zugang-welt | Welt | grün |  |  |  |
| karte3-lade | Welt | grün |  |  |  |

## Gegenproben-Läufe aller Kerne (M0b)
Je Kern laufen alle Gegenproben einzeln mit einem ganzen Testlauf – gemessen: der erste (Arbeit) lief über 25 Minuten. Das ganze Paket dauert viele Stunden; es wird als **M0b** in eigenen Läufen nachgeholt (Wahl W-M0-2). Bisher fertig: 0.

| Kern | Ergebnis | Dauer |
|---|---|---|
| (noch keiner fertig) | | |

## Fragen an den Projektinhaber (nicht blockierend)
**Beantwortet 09.12., 09:41: alle drei „Ja“** (`entscheidungen.md`, 09.12., 09:41 – Prüfstand-Fragen): Bezugsstand neu, gleich streng; Schaden im Fahrtest Teil 4 aus, im Spiel an; Testzahlen aus den Daten zählen.
1. Wächter: Motor und alte Hauptspieldatei in den Bezugsstand aufnehmen (Vorschlag) – Okay?
2. Fahrtest Teil 4: Der Autopilot fährt sich auf 1 km in den Totalschaden. Vorschlag: für Teil 4 den Schaden der Probe abschalten (Regel im Spiel bleibt), statt die Grenze zu ändern – Okay?
3. Testzahlen an die Daten von D (Vorschlag 6.6, z. B. Telefonzellen 160): aus den Daten zählen – weiter offen.
