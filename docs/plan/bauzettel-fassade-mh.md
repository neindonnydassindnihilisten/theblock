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
