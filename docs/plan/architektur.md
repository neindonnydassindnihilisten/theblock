# THE BLOCK – Architektur-Baukasten (Entwurf 1, 11.11.2026, 21:30; aufgefrischt 23:20)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1814):** Abschnitte 1, 2 und 7 (Maße, Aufbau eines Hauses, Prüfregeln) gelten weiter. Die Zuordnung der Bausätze zu Vierteln (Abschnitt 3) und die Größen der Einzelstücke (Abschnitte 5, 5·1) beziehen sich auf Karte 2; Für Karte 3 gilt `viertel-karte3.md` (Vorschlag).

Anstoß des Projektinhabers (21:10): „Sollten wir nicht erst die Architektur vorbereiten und mit den Maßen direkt und Infos generieren?" – Ja. Dieses Dokument legt fest, **in welchen Maßen und aus welchen Teilen Gebäude bestehen**, bevor ein Bild entsteht. Karte, Motor und Bilder halten sich an dieselben Zahlen. So passen Bilder auf jede Karte, auch auf eine neu erzeugte und auf spätere Stadtteile.

Gehört zu: `the-block-stil.md` (wie es aussieht), `the-block-bauauftrag.md` (welche Angaben ein Bild bekommt; wird mit diesem Dokument zu Fassung 2), `the-block-kartenregeln.md`, `the-block-gesamtplan.md` (Phase 1 und 12).
Alles hier ist Vorschlag, bis der Projektinhaber es abnimmt.

## 1. Grundmaße

| Maß | Wert | Begründung |
|---|---|---|
| Feld | 3 m | Kartenmaß (steht fest) |
| Fassadenfeld (eine Fensterachse) | 1 Feld = 3 m breit | Altbau-Achsen liegen bei 2,8 bis 3,2 m |
| Hausfront | immer ganze Felder, mindestens 2 | heute erfüllen das 411 von 502 Häusern; wird Prüfregel |
| Geschosshöhe Erdgeschoss | Altbau 4,2 m · Nachkriegsbau 3,3 m · Platte 2,8 m · Laden 4,2 m | echte Maße |
| Geschosshöhe Obergeschoss | Altbau 3,6 m · Nachkriegsbau 2,9 m · Platte 2,8 m · Fachwerk 2,7 m | echte Maße |
| Sockel | 0,6 m (Altbau, Fachwerk), sonst 0,3 m | Kellerfenster, Stufen |
| Bildauflösung | 64 Bildpunkte je Meter, also 192 je Feld | wie die bisherigen Fassadenblätter; reicht für Ego-Sicht |
| Blatt | 4 Felder breit, Höhe nach Geschoss | 768 Bildpunkte breit |
| Türen | 1,2 m breit, 2,4 m hoch; Tor und Durchfahrt 3 m breit, 3,6 m hoch | Figuren sind 1,8 m, Autos 1,9 m breit |
| Figur | 1,8 m hoch | Maßstab für Türen, Fenster, Schilder |

Heute rechnet die Karte überall mit 3,2 m je Stockwerk. Das wird je Bautyp unterschieden; ein Altbau mit fünf Geschossen ist dann 19 m hoch, eine Platte mit elf 31 m.

## 2. Aufbau eines Hauses

Jedes Haus besteht aus drei Dingen:

1. **Baukörper** (die Form in der 3D-Welt): Grundriss aus der Karte, darauf Geschosse, darauf das Dach. Dazu **Formbausteine**.
2. **Haut** (die Bilder): Felder aus dem Bausatz des Viertels oder eigene Bilder bei Einzelstücken.
3. **Aufkleber-Ebene:** Ladenschild, Graffiti, Plakate, Leuchtreklame, Dreck und Risse. Getrennt von der Haut, damit dasselbe Haus sauber oder kaputt, mit oder ohne Laden vorkommen kann.

### Formbausteine (was der Generator bauen kann)

| Baustein | Angaben | Passt zu |
|---|---|---|
| Satteldach, Walmdach, Mansarddach, Flachdach, Pultdach, Sheddach | Neigung, Firstrichtung, Überstand | alle |
| Giebel zur Straße | Breite, Höhe, gerade oder Treppengiebel | Fachwerk, Speicher, alter Kern |
| Gaube | Zahl, Breite | Altbau, Fachwerk |
| Erker | Breite 1 Feld, über wie viele Geschosse, eckig oder rund | Gründerzeit |
| Eckturm | Durchmesser, Haube (Spitze, Zwiebel, flach) | Gründerzeit-Ecken |
| Vorspringendes Obergeschoss | Überstand 0,3 bis 0,6 m je Geschoss | Fachwerk |
| Arkade | Bogenbreite 1 Feld, Tiefe 1 Feld | Mitte, Kaufhaus |
| Durchfahrt | 1 Feld breit, 1 Geschoss hoch | Altbau mit Hinterhof |
| Balkon, Loggia | je Feld, auskragend oder eingezogen | Gründerzeit, Platte |
| Rücksprung, Staffelgeschoss | Tiefe | Nachkriegsbau, Hochhaus |
| Brandwand | fensterlose Seite, Fläche für Reklame und Graffiti | Baulücken |
| Ladezone, Rampe, Kranbalken | Lage | Speicher, Halle |
| Schornstein, Aufzugskopf, Antenne, Satellitenschüssel | Zahl | alle |

Grenze: Formen ja, feiner Schmuck nein. Stuck, Balken, Gesimse und Fensterrahmen kommen aus der Zeichnung.

## 3. Bausatz je Viertel

Jeder Bausatz besteht aus denselben Arten von Teilen, damit der Motor sie gleich behandelt:

- **Erdgeschoss-Felder:** Haustür, Fenster, Schaufenster (Rohling ohne Schild), Tor, Durchfahrt, blind, Kellerabgang.
- **Obergeschoss-Felder:** Fenster (drei bis vier Fassungen), Balkon oder Loggia, Erker-Feld, blind.
- **Abschlüsse:** Dachkante, Giebelfeld, Sockelstreifen, Hausecke, Brandwand.
- **Dach** (von oben und von der Seite) und **Hofseite** (einfacher als die Straßenseite).
- Jedes Teil **einmal** (Strich-Stufen gestrichen am 13.11., 0:03; Zustand zeigt das Motiv); Nachtfassung deckungsgleich.

| Bausatz | Wo in Der Block | Geschosse | Formen | Farben und Material |
|---|---|---|---|---|
| Fachwerk und Giebelhaus (ruht, Entscheidung 21:20: erst mit späteren Altstadt-Bezirken) | – | 2 bis 4, schmal (2 bis 3 Felder) | Giebel zur Straße, vorspringende Geschosse, Gauben | Balken dunkel, Putz gebrochen weiß, ocker, ochsenblut |
| Gründerzeit | Mitte, Meile, Kanalviertel | 4 bis 6 | Erker, Eckturm, Mansarde, Durchfahrt, Balkone | Putz in Sand, Grau, verblasstem Rot und Grün; Stuck |
| Nachkriegsbau | Ostkreuz, Lückenfüller überall | 3 bis 5 | Satteldach, Loggien, Staffelgeschoss | glatter Putz, Kacheln im Erdgeschoss |
| Platte | Platte | 5 bis 11 | Riegel, Hochhaus, Loggien, Durchgang | Waschbeton, bunte Brüstungen |
| Speicher und Hafen | Hafenrand, Kai | 3 bis 5 | Giebel, Ladeluken, Kranbalken | dunkler Backstein, Grünspan |
| Halle und Gewerbe | Schlachthof, Bahn | 1 bis 2 | Sheddach, Rolltor, Rampe | Wellblech, Backstein |
| Hinterhof | Höfe überall | 1 bis 3 | Schuppen, Remise, Garage, Laube | Backstein roh, Bretter, Dachpappe |
| Bude und Kiosk | Straße, Plätze, Kai | 1 | Kasten mit Klappe und Vordach | Blech, Sperrholz |

Verteilung als Ziel: gut zwei Drittel der Häuser rein aus dem Bausatz, ein Fünftel mit Sonderteilen (Erker, Turm, besonderes Erdgeschoss), ein Zehntel Einzelstücke.

## 4. Läden

- **Ketten:** eine Front je Marke in den Breiten 2, 3 und 4 Felder, überall gleich. Supermärkte als eigener flacher Bau mit Parkplatz (Kaufhalle) oder als Erdgeschoss-Laden.
- **Einzelläden** (Kiosk, Kneipe, Friseur): Schaufenster-Rohling aus dem Bausatz plus eigenes Schild und eigene Auslage auf der Aufkleber-Ebene.
- **Ein Innenraum je Marke oder Ladenart**, den sich alle Filialen teilen (Studie R35).
- Eingang im Bild liegt immer in einem festen Feld (das Feld, in dem die Karte den Eingang hat).

## 5. Einzelstücke

Eigene Form und eigene Bilder für jede sichtbare Seite. Der Generator hält die Grundfläche frei; das Stück lässt sich auf jede Karte setzen.

Aus der heutigen Karte: Hochbunker (54 × 48 m, 7 Geschosse), Bahnhof (132 × 30 m), Kaufhalle (60 × 39 m), Schule (78 × 30 m), Kita, Speicher am Kai (bis 86 m lang), Hallen am Schlachthof (140 × 50 m).
**Vom Projektinhaber gesetzt (21:35):**
- **Kesselhaus** (Stand 23:20; erste Basis des Spielers):
  - **Lage:** relativ zentral, in einem alten ehemaligen Industriegebiet, in dem alles zerfallen ist außer dem Kesselhaus. Rundherum schön grün. Grundstück etwa 70 × 60 m mit Mauer, alten Bäumen, Hof, Zufahrt durch einen Torbogen.
  - **Baukörper:** Hallenbau etwa 30 × 20 m, 12 bis 14 m hoch, weißer Rauputz, abgeschrägte Ecken, umlaufende Gesimse, flacher Giebel mit Rundfenster, grüne Dachkante. **Schauseite:** hohe Sprossenfenster zwischen ockerfarbenen Pfeilern, darüber ein Schriftband (eigener Spruch, nicht der echte), daneben Torbogen mit Jahreszahl und gelber Backstein-Nebenbau. **Rückseite:** runder roter Backstein-Schornstein mit Blechhaube direkt am Gebäude (etwa 25 m, Landmarke), verzinkte Außentreppe, niedriger Anbau mit kleinen Fensterreihen und Ziegeldach, zweiter runder Turm.
  - **Innen:** Halle mit Dampfmaschine als festem Herzstück, daneben der **freie Lagerplatz** (füllt sich über die Zeit: Lager, Pflanztische, „Labore"). **Umlaufende Empore mit Geländer**, an der Wand alte Schalttafeln. **Wohnung oben in einer Ecke der Empore** an der Fensterwand: Blick in den Garten und hinunter auf den Lagerplatz. Zugänge: Treppe aus der Halle, Außentreppe direkt zur Wohnung. Feste Stellflächen in Halle, Wohnung und Garten.
  - **Garten:** Anbau draußen, Grillplatz, Werkstatt, Hund.
  - **Umfeld („Hörma und Söhne", Platzhalter):** das Zerfallene als Stimmung: verfallene Mauern und Hallenreste, Birken im Gemäuer, Rohrleitungen, Graffiti am Sockel, Bauzaun, Stahlmast, viel Grün. Echte Ruinen sind kein Muss (23:17).
  - **Ähnlich, aber nicht eins zu eins** zum echten Gebäude: älter, abgewohnter, eigener Spruch, eigenes Umfeld.
  - **Vorlagen** in `art/stil/orte/`: `*-eigen.png` (eigene Fotos des Projektinhabers: Rückseite zweimal, Industrieruine) und `*-FREMD.jpg` sowie `kesselhaus-innen/aussen1/aussen2.jpg` (fremd). Für interne Entwürfe dürfen alle als Vorlage dienen; vor einer Veröffentlichung neu aus eigenen Fotos.
- **Rathaus mit kleinem Marktplatz:** alt, etwas heruntergekommen. Markt als Ort mit Markttagen.
- **Der Platz der „Korbfreunde":** besonderer Basketballplatz **unter der Hochbahn**; besonderer Ort (bei Ankunft Ego oder Third Person, eigene Ansicht beim Vorbeifahren).
- **Bäckerei-Kette mit Monopol** (Filialen als Ketten-Front in Standardbreiten) und **Currywurst-Stände** (Bausatz Bude und Kiosk, an Kreuzungen, Haltestellen, Markt, Kneipen, Hafen).
- **Weitere Basketballplätze, öffentliche Sportplätze** (Bolzplatz, Trainingsgeräte, Laufbahn) und **ein Skaterplatz.** Keine Gebäude, aber feste Orte mit eigener Grundfläche, eigenem Bild und eigenem Skript.

Vorschlag von Claude für weitere: je Viertel ein bis zwei Eckhäuser mit Charakter, Kirche oder Turm als Landmarke, Kino, Stammkneipe, Spielbank, Fitnessstudio, Boxkeller, Wache, Klinik, Bank.

## 5·1 Sonderbauten und Läden (Entscheidung 12.11., 4:33)
**Sonderbauten** stehen als eigenes Gebäude mit eigener Fläche auf Karte 2 (`sonderbauten` in `block.json`, Beschreibung in `tools/stadt_derblock2.py`, Prüfregel O8). Namen, Marken, Form und Innenraum sind Vorschläge von Claude (Platzhalter) und werden vom Projektinhaber abgenommen.

| Bau | Größe | Freifläche | Form (Vorschlag) | Innen (Vorschlag) |
|---|---|---|---|---|
| Rathaus | 48 × 27 m, 4 Geschoss(e) | Marktplatz | Mittelbau mit Uhrturm und Freitreppe | Halle, Schalter, Sitzungssaal |
| Tankstelle | 42 × 12 m, 1 Geschoss(e) | Tankstelle | Kassenhaus, Dach über vier Zapfsäulen, Waschbox | Kasse, Regale, Werkstattgrube |
| Polizeiwache | 39 × 24 m, 3 Geschoss(e) | Hof der Wache | Eckbau mit vergitterten Fenstern, Tor zum Hof | Wachraum, Zellen, Asservate |
| Klinik | 51 × 30 m, 4 Geschoss(e) | Vorfahrt der Klinik | Riegel mit Vordach für den Rettungswagen | Aufnahme, Flur, Behandlungsraum |
| Club | 39 × 30 m, 2 Geschoss(e) | Hinterhof des Clubs | alter Saalbau, fensterlose Front, Leuchtschrift | Tanzfläche, Bar, Empore, Hinterzimmer |
| Supermarkt „Penner“ | 39 × 27 m, 1 Geschoss(e) | Parkplatz | Flachbau mit Blechdach und Einkaufswagen-Box | Gänge, Kassen, Pfandecke, Lager |
| Supermarkt „Alda“ | 39 × 27 m, 1 Geschoss(e) | Parkplatz | Flachbau mit Satteldach | Gänge, Kassen, Lager |
| Supermarkt „E'DICKER“ | 39 × 27 m, 1 Geschoss(e) | Parkplatz | Flachbau mit großer Glasfront | Gänge, Frischetheke, Kassen, Lager |
| Supermarkt „SHNIDL“ | 39 × 27 m, 1 Geschoss(e) | Parkplatz | Flachbau, Backstein | Gänge, Kassen, Lager |
| Autohändler | 33 × 21 m, 1 Geschoss(e) | Hof des Autohändlers | Glaskasten mit Fahnenmasten, Hof voller Wagen | Verkaufsraum, Büro, Werkstatt |
| Fitnessstudio | 51 × 33 m, 2 Geschoss(e) | Parkplatz | umgebaute Fabrikhalle mit großen Fenstern | Gerätefläche, Freihanteln, Ring, Umkleide, Sauna |

**Alle Läden und Orte** (89 Gebäude) bekommen **eigene Form, eigenes Design und einen eigenen Innenraum mit Innenarchitektur** („Sofern alle anderen Gebäude, die es schon gibt, unique Formen, Designs und Innenaussehen bekommen mit Innenarchitektur, passt das“). In der Karte: Feld `laden.design` (Prüfregel O9). Das ersetzt für Läden die frühere Regel „ein Innenraum je Marke oder Ladenart“ aus Abschnitt 4. **Ketten (Entscheidung 12.11., 4:50: „Leichte Unterschiede wären toll“):** Die Filialen einer Kette haben ein gemeinsames Grundbild der Marke; jede Filiale unterscheidet sich leicht (Grundriss gespiegelt oder gekürzt, andere Auslage, anderer Zustand, andere Leute).

## 5a. Innenräume kaufbarer Immobilien (22:40)
- **Acht Grundriss-Vorlagen** nach Art: Altbauwohnung, Plattenwohnung, Laden mit Hinterzimmer, Kneipe, Garage oder Werkstatt, Lagerhalle, Keller, Laube. Nur das Kesselhaus ist ein Einzelstück.
- **Stil kommt vom Viertel:** je Viertel ein Satz Wände, Böden, Fenster, Türen (Stuck und Dielen im Altbau, Raufaser und PVC in der Platte, Backstein und Stahlträger am Hafen). Zustand nach Strich-Stufe des Hauses.
- **Gleiche Stellflächen, gleicher Katalog:** Ein Möbel wird einmal gezeichnet und passt überall. Zuerst feste Stellflächen, freies Raster später. **Wände und Böden sind ebenfalls änderbar** (streichen, tapezieren, Belag; 23:17).
- **Zweck je Art** bestimmt die Stellflächen (Wohnung: Unterschlupf; Laden: Geldwäsche; Halle: Lager; Keller: Labor).
- **Fensterblick** zeigt die echte Straße vor dem Haus (die Karte liefert Feld und Richtung).
- Die Karte liefert je kaufbarem Haus: Art, Vorlage, Viertel-Satz, Zustand, Preisstufe, Stellflächen, Fensterblick (Prüfregel A6).

## 5b. Höhe und Fernsicht (Entscheidung 21:16)
- Der Block: Masse 12 bis 25 m, Platte und einzelne Hochhäuser 30 bis 60 m, Landmarken darüber (Kirchturm, Kräne, Fernsehturm in der Ferne).
- Spätere Stadtteile dürfen Hochhausbezirke mit Wolkenkratzern haben (GTA 3: 170 bis 440 m).
- **Bausatz Hochhaus** kommt dazu: Sockelgeschosse, Regelgeschoss-Feld (beliebig oft gestapelt), Technikgeschoss, Krone.
- **Drei Detailstufen** je Gebäude: nah (alle Teile), mittel (einfacher Körper mit einem Bild je Seite), fern (Umriss).
- **Skyline:** Jeder Stadtteil liefert seinen Umriss aus jeder Himmelsrichtung. Von weit weg sieht man ihn als gezeichnete Silhouette am Horizont, mit Dunst; beim Näherkommen wird daraus die mittlere, dann die nahe Stufe.
- Sicht von oben: hohe Häuser dürfen die Nachbarstraßen verdecken; Kamerahöhe per Regler.

## 6. Was jedes Bild als Auftrag bekommt (Bauauftrag Fassung 2, Kurzform)
1. **Was:** Bausatz und Teil (zum Beispiel „Gründerzeit, Obergeschoss-Feld Fenster") oder Einzelstück mit Seite.
2. **Maße:** Breite und Höhe in Metern und Bildpunkten; Lage von Tür, Fenstern, Sockel, Gesims als gezeichnete Vorlage.
3. **Strich-Stufe** und Zustand (aus der Karte).
4. **Viertel und Zeit** (Bauzeit, Schicht).
5. **Blick:** gerade von vorn, ohne Perspektive, ohne Himmel, ohne Schatten vom Nachbarn; Licht von links oben.
6. **Stilvorlagen:** die gültigen Bilder aus `art/stil` plus der abgenommene Stil-Anker des Bausatzes.
7. **Nahtlos:** ob das Teil links und rechts an sich selbst anschließen muss.
8. **Fassungen:** Tag, Nacht, zweite Strich-Stufe.

## 7. Prüfregeln (kommen in den Prüfer)
- Jede Hausfront hat eine ganze Zahl Felder.
- Jede Tür steht in einem Tür-Feld; jede Durchfahrt hat 3,6 m Höhe frei.
- Jedes Haus hat einen Bausatz, der zu seinem Viertel und seiner Bauzeit passt.
- Formbausteine passen zum Grundriss (Eckturm nur an Ecken, Erker nicht über Durchfahrten, Giebel nur bei schmalen Häusern).
- Einzelstücke haben ihre feste Grundfläche.
- Nachbarn unterscheiden sich höchstens um eine Strich-Stufe.

## 8. Reihenfolge
1. Dieses Dokument abnehmen (Maße, Bausätze, Einzelstücke).
2. Generator: Fronten auf ganze Felder, Geschosshöhen je Bautyp, Bausatz und Formbausteine je Haus, Strich-Stufe je Haus; Prüfregeln.
3. **Vorlagen-Zeichner:** Werkzeug, das zu jedem Teil die maßgenaue Vorlage malt.
4. Stil-Anker je Bausatz generieren (erst fragen), abnehmen lassen.
5. Bausätze füllen, dann Einzelstücke.

## 9. Offen
- Erledigt (21:20): Fachwerk kommt erst mit späteren Altstadt-Bezirken. Frühere Frage: Sollen Fachwerk und alter Kern wirklich in den rauen ersten Stadtteil, oder eher als Insel („die letzten alten Häuser")? Hamburgs Altstadt ist größtenteils abgebrannt und zerbombt; St. Pauli hat kaum Fachwerk.
- Wie viele Fenster-Fassungen je Bausatz, damit es nicht nach Wiederholung aussieht (Vorschlag: vier, dazu Zufall bei Vorhängen, Blumenkästen, Licht).
- Liste der Einzelstücke vom Projektinhaber.
