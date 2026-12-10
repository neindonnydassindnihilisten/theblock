# Bauzettel HF1: Fassadensystem – Erdgeschoss des Gründerzeit-Altbaus (Strang H, 10.12.2026, 03:2x) – zum Okay, nichts gebaut

**Auftrag (Wortlaut, 10.12., 03:14):** „Generell muss die Architektur nach einem sinnvollen logischen System gebaut werden. Nicht einfach nach den gezeichneten Fassaden irgendwo Fenster platzieren. Wir brauchen ja "echte" häuser“. **Antworten 10.12., 03:19** (Karten der Koordination): Fachwerk für die Altstadt kommt als Typ dazu, kein Neubau der 90er; Läden in allen Typen, vor der Platte als Flachbau; ein Laden ist 1–4 Achsen breit; **Anfang mit dem Erdgeschoss des Gründerzeit-Altbaus**. Vorschlag und Einschätzung: `vorschlag-haussystem.md`. Ersetzt das ausgesetzte Paket „Löcher aufs gemalte Fenster“ für das EG.

## Was
1. **Maßtabelle Typ A (Gründerzeit-Altbau)** `daten/haustypen.json` als einzige Quelle für Bild und Loch: Achsbreite (aus dem Raster je Wand, heute 2,5–3,6 m, Mitte 2,97), EG-Höhe 4,2 m, Sockel, Schaufenster (Unterkante, Oberkante, Rahmenbreite), Ladentür (Breite, Höhe), Haustür, Kämpfer- und Schildband, Markise, Gesims über dem EG. Die Zahlen werden **vor dem Bau** an Vorbildern festgelegt (Abschnitt Quellen) und vorgelegt.
2. **Ladenzone 1–4 Achsen:** das Raster legt je Laden fest, wie viele Achsen zusammenhängend zur Ladenfront gehören (Ladentür + 0–3 Schaufenster). Heute ist jede Front fest S+L (328) oder nur L (39). Platz um die Ladentür (zusammenhängende F/S-Achsen ohne Haustür, gemessen): 1 Achse 39, 2: 49, 3: 78, 4: 118, mehr 83. Regel zur Breite je Ladenart: **Design, Frage** (Vorschlag: Kiosk/Imbiss 1–2, Bäcker/Fleischer/Friseur 2, Bekleidung/Kaufhalle/Bank 3–4).
3. **EG-Bausatz in Maß gezeichnet (Bilder, nur nach Rückfrage):** je Teil ein Bild in genau den Maßen der Tabelle, mit **offenem Glasfeld** (durchsichtig), damit Loch und Rahmen deckungsgleich sind: Schaufensterfeld, Ladentür, Pfeiler/Wandstück EG (Putz, Klinker), Haustür, Sockel mit Kellerfenster; **Markise und Schildband als eigenes Band** über die ganze Ladenzone (gezogen auf 1–4 Achsen, Schild bleibt Platzhalter ohne Namen). Erste Runde: **höchstens 5 fal-Bilder** (Plan 4a), z. B. als ein Bogen mit allen Teilen, Pflicht-Stilprüfung.
4. **Löcher aus der Tabelle:** `haus_innen_schicht.js` (H1b) und `innen_gen.js` nehmen Schaufenster-, Tür- und Haustürmaß aus der Tabelle statt aus der Achse; Kollision, Glas, Laibung wie H1b.
5. **Probe an 4–6 Häusern** (u. a. Pfandhaus L145 / 102455, ein Eckladen aus Frage 6, ein Laden mit 1 und einer mit 4 Achsen) mit Vorbildfoto daneben → zweiter Prüfer („Was davon gibt es in echt nicht?“) → Okay → ganze Stadt.

## Was nicht
- Obergeschosse, andere Typen (B Nachkrieg, C Platte mit Flachbau-Läden, D Halle, F Fachwerk) – eigene Bauzettel danach, gleiche Tabelle.
- Keine Ladennamen, keine Schrift auf Schildern (Design). Keine Karten- oder Generatoränderung an Häusern und Läden (Lage bleibt). `welt_motor.html`, `fahren.js` unberührt.
- Die alten Ladenbilder (24 Teile) werden nicht gelöscht (Entfernen nur nach Rückfrage); sie bleiben für Typen ohne neuen Bausatz.

## Grenzen und Risiken
- Raster und Stadt ändern sich (`welt3.py`, Raster-Code): braucht dein Okay vor dem Bau. Die Innenräume hängen an den Achsen – breitere Läden ändern Läden-EG in vielen Häusern; Abnahme dann über alle Körper alt gegen neu (LH13, LH37).
- Bilder in genauen Maßen sind für fal schwer (heute „Achsmitten bis 23 px neben den Achteln“): darum Teile einzeln auf ein festes Gitter, Selbstprüfung misst Glasfeld und Rahmen in Pixeln; gelingen sie nicht, Rahmen als einfache gezeichnete Kanten im Code (Platzhalter).
- Licht (MH-L) liest die Fassaden (`__lichtKey`, `P_GLAS`): Ersetzung mitziehen.

## Prüfung zuerst (vor dem Bau, mit Ausgangswert)
- **HF1** Loch = gemaltes Glasfeld: je Ladenfront und Haustür Abstand zwischen Lochrand und gemaltem Glasrand ≤ 2 cm (aus Tabelle und Bildmaß; Ausgangswert heute L145: Oberkante 1,3 m daneben).
- **HF2** Markise und Schildband durchgehend über der ganzen Ladenzone, nicht vom Loch beschnitten (Pixelvergleich auf der Probe).
- **HF3** Ladenbreite 1–4 Achsen, nie über eine Haustür oder fremde Ladentür; jede Ladentür in ihrer Front.
- **HF4** Innen passt zu außen: Verkaufsraum hinter allen Achsen der Front; HL1–HL16, HI0–HI8, HZ1 grün über alle Körper, alt gegen neu.
- **HF5** Bildrunde aus Sicht der Figur an den Probehäusern, vorher/nachher.
- Gegenproben: Loch aus der Achse (alter Weg) → HF1 rot; Markise im Feld statt als Band → HF2 rot; Laden über Haustür → HF3 rot.

## Quellen
- `vorschlag-haussystem.md` (Stand 10.12., 03:2x): Typen, gemessene Maße, Einschätzung.
- `bauzettel-raster.md` (Stand H1b): Achsen, Ladentür und Schaufenster heute (Ladentür in ihre Achse, eine Nachbarachse Schaufenster).
- `art/spiel/grundteile/HERKUNFT.md` (07.12.): Herkunft und Grenzen der heutigen Teile.
- `architektur.md` Abschnitt Gründerzeit (Erker, Putzfarben, Stuck) und Abschnitt 5a; `stadtbau-regeln.md` SB6/SB7 (Grundstücke, Geschosse).
- `befund-ladenfront.md` (10.12.): L145 als Ausgangswert.
- Vorbilder für Maße (offen, vor dem Bau zu sammeln und in `art/vorbilder/` abzulegen): Gründerzeit-Erdgeschosse mit Läden in ostdeutschen Städten; Fotos des Projektinhabers, wenn er welche hat. **Keine Zahl der Tabelle ohne Vorbild.**

## Annahmen (an den Daten geprüft, 10.12., 03:2x)
1. Typ A umfasst die Bauarten altbau, mitte, kern: 3 496 Körper, 367 Ladentüren an Rasterwänden (soll.json) – geprüft.
2. EG-Höhe A ist 4,2 m (3 384 von 3 496; 3,6 m bei 111, ein Sonderfall 11,4 m) – geprüft; die Tabelle braucht also zwei EG-Höhen oder eine Regel für 3,6 m.
3. Sockel der Schaufenster heute 0 / 0,83 / 0,95 / 1,01 m (10/88/53/177) – geprüft; neu kommt er aus der Tabelle.
4. Heutige Ladenfront: 2 Achsen 328, 1 Achse 39 – geprüft. Platz für 4 Achsen ohne Haustür haben 251 von 367 – geprüft (zusammenhängende F/S-Achsen).
5. Heutige Bilder sitzen nicht in Maß (HERKUNFT.md, L145 gemessen) – geprüft; neue Teile darum in Maß.
6. Die Innen-Erzeuger lesen Achsen aus `soll.json`, das aus der gebauten Spieldatei gezogen wird (`h0_soll.cjs`) – nach Rasteränderung neu ziehen – geprüft (Kurzstand H, „Für jeden Lauf“).

## Fragen an den Projektinhaber (vor dem Bau)
1. Okay für diesen Bauzettel (Raster- und Stadtänderung im EG von Typ A)?
2. Bilder: bis zu 5 fal-Bilder für den EG-Bausatz (Schaufenster, Ladentür, Pfeiler, Haustür, Markise/Schildband)? Welche Stimmung (Putz, Klinker, Holzrahmen der 90er, Rollgitter)?
3. Ladenbreite je Ladenart (Vorschlag oben) – passt das?
4. Vorbildfotos, wenn du welche hast.

## Woran fertig
HF1–HF5 grün an der Probe, zweiter Prüfer behandelt, dein Okay, dann ganze Stadt mit HF1–HF4 über alle Körper, Ladetest, Sprungpunkte „Test: Ladenfront 1 Achse … 4 Achsen“, „Test: Pfandhaus (Befund)“ in „Neu zum Testen“.

## Antworten des Projektinhabers (10.12., 03:22, Karten der Koordination)
1. **Okay für den Bauzettel** – zuerst die Probe an 4–6 Häusern, die geht zum Projektinhaber, erst danach die Stadt.
2. **Bis zu 5 fal-Bilder.** Stimmung: **Putz und Klinker gemischt, dazu Rollgitter vor den Läden.**
3. Ladenbreiten je Art wie vorgeschlagen (Kiosk/Imbiss 1–2, Bäcker/Fleischer/Friseur 2, Bekleidung/Kaufhalle/Bank 3–4).
Keine Vorbildfotos → Vorbilder sucht der Lauf (Abschnitt Quellen).

## Bildbeschreibung zum Abstimmen (Regel 4: vor dem ersten fal-Bild)
Gemeinsam für alle fünf: Stil wie `art/stil/final/` und die Grundteile vom 07.12. (Referenz 4 und 6), gerade Ansicht frontal ohne Fluchtpunkt, ein Teil je Bild auf neutralem Grund, **Glasflächen als reine Füllfarbe Magenta** (wird zu Loch/Glas ausgeschnitten), keine Schrift, keine Marken, Maße im Bild als Verhältnis zur Tabelle (Höhe EG 4,2 m = volle Bildhöhe).
1. **Schaufensterfeld Putz** – eine Achse: Pfeilerstreifen links und rechts, Sockel, Holz-/Metallrahmen der 90er, Glas magenta; Rollgitterkasten oben.
2. **Schaufensterfeld Klinker** – wie 1 in Klinker.
3. **Türen** – Ladentür (Rahmen mit Glas magenta, Griff) und Gründerzeit-Haustür (Holz, Oberlicht magenta) nebeneinander.
4. **Band über der Ladenzone** – Schildband leer, Markise gestreift eingerollt und ausgefahren, Rollgitter halb heruntergelassen; seitlich kachelbar.
5. **Wandstücke EG** – Pfeiler/Wandfeld Putz und Klinker mit Sockel und Kellerfenster, seitlich kachelbar.
**Freigegeben 10.12., 03:25** („Halte dich an die festen Stilvorlagen.“): jedes Bild streng nach den festen Stilvorlagen `art/stil/final/` (Pflicht-Stilprüfung gegen sie, Plan 4a). Je Bild höchstens drei Versuche (zählen zu den 5), Selbstprüfung misst Glasfeld und Rahmen in Pixeln gegen die Tabelle.

## Lauf H 24 (10.12.2026, 06:49–07:2x): HF1a – Vorbilder, Maßtabelle, Prüfung zuerst, Planer (nur eigene Dateien, Spieldatei unverändert)
- **Vorbilder** `art/vorbilder/fassade-1210/QUELLEN.md`: Metzger, *Moderne Schaufenster-Anlagen* (1911, 21 Tafeln mit Maßen), Gestaltungssatzungen Erfurt und Fürstenberg/Havel, Kodydek 2019 (Berliner EG). Haustür und EG-Wohnfenster: kein Vorbild gefunden.
- **Maßtabelle** `daten/haustypen.json` (WH101–WH104): Sockel 0,5 · Glas bis Kämpfer 3,1 (2,6 m hoch) · Kämpfer 0,25 · Schildband 0,6 · Gesims · Pfeiler 0,5 (am Wandende ganz) · Ladentür 1,0 × 2,2 + Oberlicht · Haustür 1,3 × 2,3 (ohne Vorbild) · Markise ≥ 2,5 frei · Ladenbreite je Art.
- **Prüfung** `test/k3-fassade.cjs` (Fassung 2 nach dem zweiten Prüfer): HF1a Loch = gezeichnetes Glasfeld (Teile-Maße `art/spiel/fassade/teile.json`, gibt es erst nach den Bildern), HF1b Loch = Öffnung/Durchgang des Erzeugers, HF1c Loch = Tabelle, **HF1q Tabelle und Löcher gegen die Grenzen der Quellen (fest im Test, nicht aus der Tabelle)**, HF2a Band über der ganzen Zone, HF3 Ladenzone (nur F/S, eigene L, keine fremden/doppelten Fronten, Summe je Laden, Höchstmaß, „zu schmal“). Mindestmaß nur als Befund (Tabelle: „so breit wie da ist“).
- **Ausgangswert** heute (`art/karte3/fassade/hf-vorher-lauf24.txt`): HF1a 3 629, HF1c 3 629, HF1q 406, HF2a 367, HF3 197 rot; HF1b grün nur, weil heute Loch und Öffnung beide aus dem Erzeuger kommen.
- **Planer** `src/k3/fassade_plan.js` (WH105), 16 ms für die Stadt, gleiche Daten → gleicher Plan: Zonen 1 Achse 39, 2: 131, 3: 161, 4: 36; 48 Läden unter dem Mindestmaß ihrer Art (kein Platz). `hf-planer-lauf24.txt`: **HF1c, HF2a, HF3 grün**; HF1q nur die Haustür-Frage; **HF1a rot** (Teile noch nicht gezeichnet), **HF1b rot** (Erzeuger und Schicht H1b lesen die Tabelle noch nicht – nächster Schritt, Bauzettel Was 4).
- **Gegenproben**: Muster (Prüfmittel `test/lib/hf-muster.cjs`) 6 von 6 rot (`hf-gegenprobe-lauf24.txt`); am echten Planer 8 von 8 rot (`hf-gegenprobe-planer-lauf24.txt`: bandimfeld, ueberhaustuer, zuschmal, achse, extra, dup, tabelle, schild).
- **Zweiter Prüfer** (21 Befunde): behoben 2 (Spannen aus den Einzeltafeln), 9 (Raum- ≠ Geschosshöhe vermerkt), 10 (ganzer Pfeiler am Wandende), 12 (Mindestmaß als Befund ausgegeben), 14 (HF1q unabhängig von der Tabelle), 16 (Zuordnung über `soll.tueren`; L103 fehlt dort – Tür des Hauses als Ersatz), 17 (fremde/doppelte Fronten, Summe je Laden), 19 (Schaufenster gegen Erzeuger), 20 (nur F/S erlaubt). Widerlegt 5: liegende Schaufenster gibt es bei MZ1911 selbst (T4 4,30 × 3,40; T16 3,00 × 3,15), ½–⅔ gilt für Fenster. **Offen als Fragen** 1/8 (EG 3,6 m: Glas 2,0 m, Markise ohne Fall – heute keine Ladenfront mit 3,6 m), 3 (Haustür), 4 (Wahlen ohne Vorbild, Kneipen mit Schaufenster?), 6 (Tür mittig oder seitlich/vertieft mit Seitenfeld), 7/13 (Laden über EG-Wohnfenster: Innen muss folgen – HF4, mit dem Erzeuger), 11 (Band-Höhen, Seitenfeld, Rückversatz noch nicht im Plan), 15/18/21 (Band ohne Höhen geprüft, Zeile 3,6 ohne Fall, HF1a nur am Muster – erst mit echten Teilen).
- **Nächster Schritt:** (a) Erzeuger und Schicht H1b lesen den Plan – nur hinter eigenem Schalter `MH_HF=1`, alle Körper alt gegen neu (LH37), HF1b und HF4 grün; (b) Bildbeschreibung ist freigegeben (03:25): EG-Bausatz mit fal (≤ 5), Teile-Maße messen → `teile.json` → HF1a; (c) Probe an 4–6 Häusern (L145 Pfandhaus, L360 Bank 1 Achse, L149 3 Achsen, L062 Klamotten 4 Achsen, eine Ecke) → Projektinhaber.

## Lauf H 25 (10.12.2026, 07:49–): HF1b – Erzeuger und Schicht lesen den Planer (nur `MH_HF=1`, Hauptfassung unverändert)
- **Prüfung zuerst:** `test/k3-fassade.cjs` neue Regel **HF4** (hinter jeder Öffnung der Ladenzone ein Verkaufsraum des Ladens), Fassung 3 nach dem zweiten Prüfer: Raum in `verkauf` **und** von der eigenen Ladentür ohne Innentür erreichbar (Flutung über `frei`, 0,55 m Abstand zu Innentüren), eigene Messpunkte (u0+0,25 / Mitte / u1−0,25, 0,8 m tief). `--ohne-plan` misst den Erzeuger wie ohne Schalter. Ausgangswert `art/karte3/fassade/hf-vorher-lauf25.txt`: HF1b 3 862 rot, HF4 11 rot.
- **Einbau (WH106–WH108):** `innen_gen.js` Abschnitt `MH-H HF`: nur wenn `S.fassadeTab` da ist, rechnet der Erzeuger den Plan der ganzen Stadt einmal und baut Schaufenster, Ladentür und Haustür aus seinen Löchern (ehemalige F-Achsen in der Zone werden Schaufenster); Öffnungen tragen `ac` (Achsmitte) und `hf` (Rolle im Raster). Treppenhaus-Lage und K-Türen rechnen mit der alten Türbreite (`bAlt`). `innen_laden.js`: Lagerwand nicht hinter einem Schaufenster der Zone. Schicht H1b findet das Feld über `ac`; `welt3.py` bettet mit `MH_HF=1` Planer und Tabelle ein (die Fenster-Tabelle von Lauf 20 heißt jetzt `MH_HF8=1`). Node: `test/lib/innen-gen-hf.cjs` = Erzeuger wie mit Schalter.
- **Gemessen:** ohne Schalter alle 4 103 Körper Byte-gleich (`gleich-ohne-schalter-lauf25.txt`). Mit Plan: **HF1b grün**, HF1c/HF2a/HF3 grün, HF4 12 rot (Ausgangswert 11; L039/L278 Lager hinter dem Schaufenster, L227 Hausflur hinter der Zone, L479/L349/L255 u. a. kein Verkauf, einzelne Punkte „nicht ohne Innentür“, L116 neu – nicht untersucht), Gegenproben 4 von 4 rot (`hf4-gegenprobe-lauf25.txt`: aussen, nurerster, hfumbenannt, HF1b tuerzu). Raum-Prüfungen mit Plan siehe Kurzstand H Lauf 25.
- **Regelkonflikt (nicht gelockert, Frage 23):** HI2 (Brüstung ≥ 0,6 m, Band des alten Rasters) und HL8 (Schaufenster ≥ Achse − 0,45 m) messen gegen das alte Raster; die Tabelle (Sockel 0,5, Glas = Achse − Pfeiler − 2 Rahmen) widerspricht ihnen mit Absicht. Mit Okay zur Probe lesen HI2/HL8 unter `MH_HF` die Tabelle; bis dahin rot.
- **Zweiter Prüfer** (10 Befunde): behoben 1/10 teilweise (WH107 aufgeschrieben, K-Tür offen), 2 (tuerzu im HF-Zweig, Gegenprobe HF1b), 3 (Treppenhaus-Lage mit alter Breite: HI7 27 neu rot → 0), 4 (HI/HL/HZ mit Plan über alle Körper gemessen), 6/7/8 (HF4 Fassung 3, Umbenennen zurückgenommen, Gegenprobe `hfumbenannt` am Prüfling), 9 (MH_HF8 in Doku); offen 5 (Schaufenster-Loch in ein gemaltes Wohnfenster – erst mit dem EG-Bausatz, HF1a), Rest-Abhängigkeit von HF4 (`frei`, `innentueren` aus dem Prüfling).

## Lauf H 26 (10.12.2026, 08:48–09:1x): HF1a – EG-Bausatz gezeichnet, geschnitten, gemessen (nur eigene Dateien)
- **Bilder** (5 von 5, `art/spiel/fassade/HERKUNFT.md`): Schaufenster Putz, Schaufenster Klinker, Türen, Wandstücke – brauchbar als Messgrundlage; Band über der Ladenzone **verworfen** (ganze Ladenfront gezeichnet). Pflicht-Stilprüfung (zweiter Prüfer): 4 × „passt mit Befund“ (Konturen blasser als `eg_gruender`, Klinker wie Fototextur, Haustür-Flügel perspektivisch, Ladentür ohne Türblatt) → **nicht einbaufertig** (WH110, Frage 24).
- **Schnitte** `tools/karte3/fassade_teile.py` → `art/spiel/fassade/hf_*.webp` + `teile.json` (WH109); Glasfeld im fertigen Bild gemessen (Magenta bzw. durchsichtig), Türen mit gemessenem Mittenversatz (0–5 mm; `k3-fassade.cjs` rechnet ihn jetzt mit, `--teile <datei>` für Gegenproben).
- **Gemessen:** Ausgangswert ohne Teile HF1a 3 862 rot (`hf1a-vorher-lauf26.txt`); mit Teilen **HF1a grün** (`hf-lauf26.txt`; HF1b/HF1c/HF2a/HF3 grün, HF1q 1 Haustür-Frage, HF4 12 rot wie Lauf 25); Gegenproben 3 von 3 rot (`hf1a-gegenprobe-lauf26.txt`: Glas 10 cm höher 561, Rand 5 cm schmaler 484, Tür 10 cm breiter 3 301).
- **Grenzen:** Vorschauen statt Originale (70–120 px/m); Sockel beim Schneiden gestaucht; Wandstücke noch nicht geschnitten; HF1a prüft Maße, nicht den Stil.
- **Nächster Schritt:** Probe an 4–6 Häusern in eigener Datei (Teile zeichnen statt alter Ladenbilder, hinter `MH_HF=1`, Bildrunde aus Sicht der Figur vorher/nachher) – mit Vermerk „Stil nicht abgenommen“; neue Bilder erst nach Antwort auf Frage 24.

## Lauf H 27 (10.12.2026, 09:49–): Probe EG-Bausatz an sechs Läden (eigene Datei, `MH_HFP=1`, Stil nicht abgenommen)
- **Was:** Schicht H1b (`haus_innen_schicht.js`, Abschnitt `MH-H HFP`) zeichnet an den Ladenzonen von L145, L360, L149, L062, L106, L031 die geschnittenen Teile statt des alten Rahmens (WH111–WH113); `welt3.py` bettet die Teile (`teile.json`, `hf_*.webp`, 1,8 MB) und die Liste ein und setzt die Sprungpunkte „Test: Ladenfront Lxxx“ (9 m vor der Ladentür). Nur mit `MH_HFP=1` **und** `MH_HF=1`.
- **Was nicht:** Hauptfassung, Mittagsfassung (bauen ohne `MH_HFP`), Erzeuger, Planer, Karte, Motor, `fahren.js`. Obergeschosse und übrige Achsen bleiben im alten Bild; Band mit Markise und Schild fehlt (Bild verworfen); keine neuen Bilder (Frage 24).
- **Prüfung zuerst** `test/k3-fassade-probe.cjs`: HP1 (jede Achse der Zone hat ein Teil, altes Feld aus), **HP2 = HF1 in der Welt** (gemessen an den gezeichneten Dreiecken und den Bildpunkten der Bilder gegen das Loch des Erzeugers: innen 2 cm vom Rand durchsichtig, Ring 2–35 cm innerhalb der eigenen Achse deckend), HP3 (kein alter Rahmen vor der Zone), HP4 Bildrunde (`--nur-bild` auf der Hauptfassung = vorher).
- **Ausgangswert** Hauptfassung (`hp-vorher-lauf27.txt`): HP1 6 rot (keine Probe). Erste Probe: HP2 3 rot – **Testfehler**: der Ring reichte 4 cm über die Zone hinaus in die Nachbarachse (altes Bild); Ring jetzt auf die Achse aus dem Soll begrenzt (`hp-probe1-lauf27.txt`).
- **Gegenproben am Prüfling:** `?hfmut=glas10` (Glasstreifen 10 cm verschoben), `?hfmut=tuerbreit` (Tür 15 % breiter), `?hfprobe=0` (aus).

## Quellen
- `bauzettel-fassade-mh.md` (diese Datei, Stand Lauf H 26), `art/spiel/fassade/HERKUNFT.md` und `teile.json` (Lauf H 26), `haus_innen_schicht.js` Abschnitt H1b (Stand Lauf H 25), `tools/welt_motor.html` Zeile 102–104 (P_TEX verwirft Alpha < 0,42).

## Annahmen
1. Glas der Teile ist Alpha 0 – geprüft (Mittelpunkt aller vier Bildarten Alpha 0).
2. In der Rasterstadt gibt es keine alten Ladenfront-Bilder (`D.laeden.fronten`) über den Feldern – geprüft (Hauptfassung enthält kein `"fronten"`).
3. Jedes Zonenfeld ist das EG-Feld einer Achse – im Welttest (HP1) je Laden gemessen.
