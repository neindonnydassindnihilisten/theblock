# Kurzstand Strang H (Stand 09.12.2026, Lauf H 10)

## Was steht
- Lauf 1 (09.12., 00:48–02:22): **M0** (`kurzstand-m.md`, `pruefstand-m0.md`).
- Lauf 2 (09.12., 02:48–03:15): **F1 Auto-Bild der fahrbaren Wagen** fertig (`bauzettel-autobild-mh.md`).
- Lauf 3 (09.12., 03:48–): **P Kampf-Prototyp, Teil Pa** fertig (Auftrag 2026-12-09-0354-p, Bauzettel `bauzettel-kampfprobe-mh.md`, Wahlen WP1–WP8 in `wahlen-h.md`):
  - Kern `src/k3/kampfprobe.js`: Nahkampf nach Sleeping Dogs im Kleinen (Kette bis 5, schwerer Schlag, Konter im Zeitfenster, zu früh = einstecken, Konter entwaffnet, Ausweichen, Greifen/Kniestoß/Werfen/Umgebung, nur einer greift zugleich an), Pistole mit Streuung und Rückstoß, Deckung (geduckt, herausschauen, blind), Zonen Kopf/Körper, Hitstop als Daten. Schaden nur über `leben.js`, Taten an die Ereignisse der Welt (`kampfreaktion.js` zählt sie).
  - Schicht `tools/karte3/kampfprobe_schicht.js` (Haken `MH-H P` in `welt3.py`, Schalter `MH_H=1`; `?kampfprobe=0` schaltet ab): Testgelände im Hof bei (1041, 1172), Auto und drei Kisten, Figuren als gestellte Papierpuppe (Bildatlas beim Start gezeichnet, Stop-Motion 10 Bilder/s), Schulterkamera, Fadenkreuz, Mündungsfeuer, Einschüsse, Wackeln, Aufblitzen, Ton aus Klangerzeugung, Waffenanzeige.
  - `welt_motor.html`, `fahren.js`, Karte, Bilder unverändert. 0 von 5 fal-Bildern im Bereich P.
- Lauf 4 (09.12., 04:48–): **H0 Häuser begehbar – Prüfung zuerst** fertig (Auftrag 2026-12-09-0448-h0, Bauzettel `bauzettel-haeuser-innen-mh.md`, Wahlen WH5–WH10):
  - Soll aus dem echten Spiel: `tools/karte3/h0_soll.cjs` → `art/karte3/h-innen/soll.json` (4 103 Körper mit Raster, 105 416 Fenster-Achsen, 3 909 Türen, 443 Ladentüren aus der Karte; 653 Körper ohne eigene Tür).
  - Prüfung `test/k3-haeuser-innen.cjs` HI0–HI6 gegen die Schnittstelle des künftigen Erzeugers `src/k3/innen_gen.js` (`erstelle(soll)`, `haus(nr)`, `boden`, `frei`, `strahl`); Muster-Erzeuger nur als Prüfmittel (`test/lib/h0-muster.cjs`).
  - Nichts im Spiel geändert; 0 von 5 fal-Bildern im Bereich H0.
- Lauf 5 (09.12., 05:48–): **H1a Raum-Erzeuger (Kern)** (Auftrag 2026-12-09-0548-h1, Bauzettel `bauzettel-haeuser-innen-mh.md` Abschnitt H1, Wahlen WH11–WH21):
  - `src/k3/innen_gen.js`: je Körper fest aus der Nummer Öffnungen an den Achsen, Treppenhaus zweiläufig hinter der Haustür (sonst gerade Stiege), Wohnungen links und rechts, ab 150 m² je Seite Hausflur und Wohnungen um die Zielgröße der Bauart, Zimmer an den Pfeilern, Nischen statt Schlauchzimmer, Türen, Geländer; eigene Wegeprobe; Abfragen `boden`, `frei`, `strahl`, `vergiss`.
  - Prüfung zuerst erweitert: HI7 (Treppenhaus, Wohnungen 20–160 m², Räume ≥ 1,6 m, Wände, Trennung je Geschoss), HI8 (Stufen ≤ 0,21 m), Zeit Mittel und Höchstwert; `--nur wohn`, `--nr`, `--alle`, `--gegenprobe-h1`.
  - Nichts im Spiel geändert (Einbau ist H1c); 0 von 5 fal-Bildern.
- Lauf 6 (09.12., 07:49–09:4x): **H1a Rest** (Auftrag 2026-12-09-0749-h1a, Bauzettel H1 Abschnitt „H1a Rest“, Wahlen WH22–WH26): Erzeuger Fassung 3 – Hinterraum zählt zur Seite, Wohnungen bis 140 m², Schnitt ohne Pfeiler nach Zimmerbreite neben die Öffnung, große Zellen quer geteilt (im Laden-EG ohne Wand), Kammer statt Zwergwohnung, Weg hinter Außentüren ganz frei, Ladentür in eine nahe Öffnungsachse, Flutung in Fächern. Prüfung unverändert.

- Lauf 7 (09.12., 09:49–): **Vorprüfung WH27** (WH28: die 19 Ladentüren an der Hausecke bleiben, Frage 6) und **H1c Einbau** fertig (Auftrag 2026-12-09-0949-h1c, Bauzettel H1c, Wahlen WH29–WH33):
  - Schicht `tools/karte3/haus_innen_schicht.js` (Haken `MH-H H1` in `welt3.py`, nur `MH_H=1`; `?hausinnen=0` aus): erzeugt im Umkreis 60 m je Bild höchstens ein Haus, vergisst ab 80 m; Kollision und Boden der Figur zu Fuß aus dem Erzeuger (Türen offen, Fenster zu), für alle anderen massiv wie vorher; Treppen begehbar; Schulterkamera im Haus unter der Decke; Grauraum-Bild (Wände, Böden, Decken, Läufe, Geländer). Neu im Erzeuger: `durch()`.
  - Sprungpunkt **„Test: Haus begehbar“** vor der Haustür des Altbaus 103220. Motor, `fahren.js`, Karte, Bilder unverändert; 0 fal-Bilder.
- Lauf 8 (09.12., 10:48–): **H1b Fenster als Öffnungen** fertig (Auftrag 2026-12-09-1048-h1b, Bauzettel H1b, Wahlen WH34–WH39):
  - Haken `MH-H H1b` in `welt3.py`: der Raster-Code merkt je Fassadenfeld die Lage im Bildpuffer (`v`, `W.ogv`), das Bild bleibt gleich.
  - Schicht `haus_innen_schicht.js` Abschnitt H1b: für erzeugte Häuser (60 m) wird über jeder Fenster- und Haustür-Öffnung das Feld im Puffer ausgeblendet und als Rahmen um das Loch neu gezeichnet (gleiches Bild), dazu Glas (30 %, zerbrechlich als Zustand, bleibt kaputt), Laibung 0,2 m mit Fensterbrett, innere Wandfläche mit Löchern; beim Vergessen kommt jedes Feld Byte für Byte zurück. Isometrisch sieht man hinein, von oben bleiben die Fassaden zu (WH39). Kollision unverändert (Fenster zu).
  - Sprungpunkt **„Test: Fenster offen“** (8 m vor der Haustür von 103220). Motor, `fahren.js`, Karte, Bilder unverändert; 0 fal-Bilder.
  - **Nicht in der Hauptfassung:** Strang M baut gerade U1b, das keinen eigenen Schalter hat (`MH_M=1` schaltet es mit an); nach 3b(b) baut die Hauptfassung, wer gerade fertig ist, mit allen fertigen Paketen – H1b steht in `erledigt_h` und kommt mit dem nächsten Bau (Lauf M nach U1b oder nächster Lauf H). Probe: `dist/probe-h.html` nicht committet (> 40 MB).

- Lauf 9 (09.12., 11:48–): **H2a Ladenräume je Ladenart – teilweise** (Auftrag 2026-12-09-1149-h2, Bauzettel H2, Wahlen WH40–WH48). H2 geteilt: H2a Räume, Tresen, Lager; H2b „richtige Stores“ (Verkäufer, Waren, Zettel, Kaufen mit M1).
  - Modul `src/k3/innen_laden.js` (vom Erzeuger je Körper gerufen): Laden-EG ein Verkaufsraum ohne Zimmerwände, Lager hinten mit einer Tür, fünf Vorlagen nach Ladenart (theke, gast, schalter, bedienen, halle), Tresen quer so weit hinten wie möglich (sonst längs, sonst ohne Durchgang), Regal an der Wand (theke), Tische (gast), Bedienplätze (bedienen); Plätze Kunde/Verkäufer/Kasse. Möbel sperren `frei` und `strahl`. Stadtweit: 403 Tresen, 137 Regale, 286 Tische, 113 Bedienplätze (vor den Befunden 4/25 gezählt).
  - **Eigener Schalter `MH_H2=1`** (Modul und Sprungpunkte nur damit; ohne Modul baut der Erzeuger im Browser wie vor H2a) – damit ein Bau der Hauptfassung durch Lauf M das halbfertige H2a nicht mitnimmt. In Node lädt der Erzeuger das Modul immer (Befund 26, offen).
  - Sprungpunkte **„Test: Laden begehbar“** (Fleischer L207, Körper 107237) und **„Test: Kneipe innen“** (L169, 106965).
  - **Nicht in der Hauptfassung** (H2a nicht fertig). Probe `/tmp/ph/probe-h.html` (nicht committet, > 40 MB).
- Lauf 10 (09.12., 13:48–): **H1d Dinge frei von Türen** fertig (Auftrag 2026-12-09-1348-h1d, Okay „Okay, H1d vor H2a Rest“, Bauzettel `bauzettel-dinge-frei-mh.md`, Wahlen WH49–WH55):
  - Prüfung zuerst `test/k3-dinge-frei.cjs` D0–D9 über alle Tonnen, Sperrmüll, Container, Geldautomaten (Tür, Fenster bis zum Boden, Körper, Fahrbahn, Gehweg frei, Griffweite, Zugehörigkeit, Sperrmüll nah, Standpunkt frei).
  - Lage-Regel `tools/karte3/dinge_lage.py` (von `fund_daten.py` und `geld_orte.py` gerufen): neben der Tür an der Wand des eigenen Hauses bzw. Ladens, längs gedreht; nie an fremden Läden. Neue Felder `tuer`, `r`, `sp`, `spr`, `vor`, `kein_sp`, `ohne_platz`.
  - Spiel: `fund.js` reicht `r`/`sp` durch und legt Sperrmüll an `sp`; `ausbau_a_probe.js` zeichnet gedreht ohne 0,9-m-Versatz; `welt3.py` (MH-H H1d) Sprungpunkte vor Automat und Container, neu **„Test: Dinge an der Tür“**. Kein eigener Schalter (Datenfehler, fertig und geprüft).
  - Prüfungen anderer Pakete auf die neue Lage gesetzt: `k3-fund` F2/F3/F4/V13 (Sperrmüll an `sp`, Zugehörigkeit), `k3-geld` G11 (an der Wand des eigenen Ladens).
  - **Nicht in der Hauptfassung:** Strang M baut gerade U3b ohne eigenen Schalter (`MH_M=1` nimmt es mit); H1d steht in `erledigt_h` und kommt mit dem nächsten Bau (Lauf M nach U3b, Abendfassung oder nächster Lauf H). Probe `/tmp/ph/probe-h.html` (nicht committet).

## Gemessen
- H1d: Ausgangswert `art/karte3/h-innen/dd-vorher.txt` 5 von 10 rot (D1 5 536 Dinge in Türzonen, D3 5 515 in Körpern, D2 209, D5 232, D6 34); nachher `dd-nachher.txt` **ALLES GRÜN** (3 277 Tonnen, 3 272 Sperrmüll, 33 Container, 47 Automaten; 27 Tonnen und 37 Sperrmüll an einem Nachbarhaus ohne Laden, 5 Häuser ohne Sperrmüll-Platz); Gegenproben 9 von 9 rot (`dd-gegenprobe.txt`). Welt auf der Probe `dw-nachher.txt` DW1–DW6 grün, Ausgangswert gegen die Hauptfassung vor H1d `dw-vorher.txt` 4 von 6 rot. Der Welttest fand einen echten Fehler (fund.js kopierte ohne `r`/`sp`, LH23). `k3-fund` 9 von 9 (die Mutationen `k3-fund-mutationen.cjs` liefen beim Schluss des Laufs noch – nicht abgewartet, offen), `k3-fund-gesamt` 5 von 5 (Gegenproben 8/8), `k3-geld` 17 von 17 (Gegenproben 37/37). Zweiter Prüfer 12 Befunde, alle behandelt (Bauzettel).
- `test/k3-kampfprobe.cjs` KP1–KP11 grün; Ausgangswert rot (Kern fehlte); Gegenproben 3 von 3 rot (Konter ohne Fenster, Zonen gleich, Strahl ohne Wand). Belege `art/karte3/p-kampf/kern-*.txt`.
- `test/k3-kampfprobe-welt.cjs` W1–W8 grün auf der neuen Hauptfassung; Ausgangswert (be8263485fac) W1 rot; Gegenprobe `?kampfprobe=gegenprobe` W5 rot (nur in der Schultersicht 4,96; oben und Brust sieht der Vergleich die Schicht kaum – Grenze der Prüfung). Belege `art/karte3/p-kampf/welt-*.txt`, Bilder `kampf-1.jpg` bis `kampf-3-zielen.jpg`.
- Zweiter Prüfer: 21 Befunde; behoben bzw. als Wahl eingetragen (Liste im Bauzettel, Abschnitt „Zweiter Prüfer“). Dabei echter Fehler gefunden: zwei Gegner holten zugleich aus (KP11).
- Ladetest der Hauptfassung grün (`art/karte3/p-kampf/ladetest.txt`); Hauptfassung sha1 8f9b91cf0428, im Projekt als AKTUELL_2026-12-09 (F1-Stand umbenannt in `2026-12-09-0317_hauptspiel-raster-stadt-f1.html`).
- W5 Sicht „oben“ ist vom Verlauf abhängig: am alten Stand ohne Schicht wich sie nach Schritten 3,4 ab (Ausgangswert `welt-vorher.txt`), am neuen Stand 0,03 – als Messung schwach, offen.
- Abnahme (mit TZ=Europe/Berlin): eigene Punkte grün; zwei fremde Fehler wie in `kurzstand-m.md` (Quellen-Check „verkehr“, Pfad AKTUELL_2026-12-07 in der Übergabe) – nicht umgangen, nur der Projektinhaber bzw. Lauf M kann sie lösen.

- H0: Ausgangswert rot (`art/karte3/h-innen/h0-vorher.txt`: 8 Räume, 0 von 105 416 Fenstern als Öffnung, HI0 grün = Soll ohne Datenfehler). Gegenproben 17 von 17 am Muster (`h0-gegenprobe.txt`, 400er-Stichprobe, 50 grüne Körper, davon 10 ohne eigene Tür). Zweiter Prüfer: 18 Befunde, sein falscher Erzeuger (keine Obergeschosse, 1-cm-Öffnungen) war in Fassung 1 grün, jetzt rot (`h0-falscher-erzeuger-pruefer.txt`); Befunde in Bauzettel 3b.
- H1a Rest: voller Lauf über **alle 4 103 Körper**, alt und neu im selben Lauf (LH13): ganz grün **3 785 → 3 914** (`h1-voll-3-alt.txt`, `h1-voll-3.txt`); davon Wohnhäuser **3 026 → 3 152 von 3 213**. Neu rot gegenüber alt: 4 Körper (106998 Splitter im Laden-EG HI4; 107189, 107498, 107508 Trennwand vor Hoffenster HI2). Zeit Mittel 9,0 ms, höchstens 392 ms (WH16, rot bis H1c). Gegenproben H1 12 von 12 (`h1-gegenprobe-3.txt`, Stichprobe 293 von 300 grün). Zweiter Prüfer 6 Befunde, behandelt (Bauzettel).
- Rest rot unter den Wohnhäusern (61): 19 Ladentüren an der Hausecke neben einem Mauerstück (WH18, Kartendatum – Frage 5), Trennwände vor Hoffenstern an schrägen Körpern (HI2), Kleinsthäuser ohne Treppenhaus mit Wohnung < 20 m² und große Häuser ohne Treppenhaus mit einer Wohnung > 160 m² (W0), wenige lange flache Säle schräg zum Rahmen.
- Abnahme (TZ=Europe/Berlin): eigene Punkte grün; fremd rot: Quellen-Check, Startbefehl für „menue“ (Lauf M), Pfad AKTUELL_2026-12-07 in der Übergabe – nicht umgangen.
- Antworten des Projektinhabers 09.12., 09:41 zu den Prüfstand-Fragen aus M0 (3–5 „Ja“) eingetragen: `entscheidungen.md`, `pruefstand-m0.md`, `kurzstand-m.md`.

- H1c: Ausgangswert `hw-vorher.txt` rot (HW1); Hauptfassung (neu, MH_M=1 MH_H=1) `hw-nachher.txt` **HW1–HW8 grün** (11 Häuser im Umkreis, je Bild 1; Treppen: alle 8 Läufe hinauf, jedes Geschoss erreicht, hinunter; 400 Punkte für andere gleich dem Original; Auto bleibt draußen). Gegenproben `tuerzu` HW2, `bodenweg` HW4, `ohne` HW1, `aussen` HW7 rot (`hw-gegenprobe-*.txt`); `kamera` siehe unten. Kampf-Prüfung W1–W8 auf der neuen Hauptfassung grün; Ladetest ok (`ladetest-h1c.txt`). Hauptfassung sha1 ad6b5a3ad14b (F1, P, M1, U1, H1c; ohne das halbfertige U1b), im Projekt als AKTUELL_2026-12-09 (U1-Stand umbenannt in `2026-12-09-0920_hauptspiel-raster-stadt-u1.html`). Zweiter Prüfer 30 Befunde (Bauzettel „Zweiter Prüfer H1c“). Zeit je Haus im Browser (swiftshader, mit Bild-Puffer): Mittel 15–20 ms, höchstens rund 60–110 ms.
- Vorprüfung WH27: `art/karte3/h-innen/h1-ladenecke.txt` (21 Ladentüren nicht in offener Achse, 19 davon an der Ecke ohne Raster-Laden, einzige offene Achse dort = Haustür).
- H1b: Ausgangswert `hf-vorher.txt` 6 von 7 rot (HF6 grün, weil nichts ausgeblendet). Probe nach den Befunden `hf-probe.txt` **HF1–HF7 grün**: 35 Öffnungen des Testhauses ohne ganzes Feld, über alle 11 erzeugten Häuser 607 Öffnungen ohne ganzes Feld in irgendeinem Raster-Bild (unabhängig gesucht), 607 Nullfelder = 607 laut Schicht, 18 Mauerstücke ganz; Blick hinein 110, hinaus 158 (Farbabstand), Mauerstück 0, Feldrand 0; Glas 34/34, nach Bruch 33, nach Vergessen und Rückkehr weiter kaputt; Brüstung OG 0,90 m; nach dem Abbau 35 Felder Byte-gleich. Gegenproben 4 von 4 rot (`hf-gegenprobe-ohne|ohnerahmen|nichtzurueck|wand.txt`). Zweiter Prüfer 13 Befunde (Bauzettel „Zweiter Prüfer H1b“). Auf der Probe (alle Pakete beider Stränge, auch U1b): Haus-Prüfung HW1–HW8 grün (`hw-h1b.txt`), Kampf-Prüfung W1–W8 grün (`kampf-h1b.txt`; ein Lauf davor W3 einmal rot – Waffenanzeige zeigte noch „Fäuste“, beim nächsten Lauf grün, `kampf-h1b-w3-einmal-rot.txt`, wackelig, offen), W5 von oben wurde rot, solange von oben Löcher je nach Erzeugungsstand zu sehen waren – seitdem bleiben die Fassaden von oben zu (WH39). Ladetest ok (`ladetest-h1b.txt`). Bilder `hf-fenster-offen.jpg`, `hf-blick-hinaus.jpg`. Abnahme (TZ=Europe/Berlin): eigene Punkte grün; fremd rot wie bisher: Quellen-Check (Gesamtlauf), Pfad AKTUELL_2026-12-07 in der Übergabe – nicht umgangen.

- H2a: Ausgangswert `hl-vorher.txt` rot (HL1 448 Läden ohne Eintrag). Stand `hl-lauf9.txt` über alle 448 Läden: HL2, HL5, HL6, HL8, HL9 grün; rot HL1 23 (Ladentür führt ins Treppenhaus, rund 20 Läden – nach Rücknahme von WH45), HL3 4 / HL4 4 (schmale Läden am Treppenhaus ohne Tresen), HL7 23 (große Läden ohne Lager, meist Häuser ohne Treppenhaus mit Stiege im Laden), Zeit Mittel 21,3 ms, höchstens 203 ms (Grenze 150; Plattenbau mit vier Läden). Gegenproben 6 von 6 (`hl-gegenprobe.txt`). Obergeschosse mit/ohne Läden: 0 von 462 Körpern anders (`hl-og.txt`, neu nach Befund 7). Welt auf der Probe `hlw-nachher.txt` HLW1–HLW5 grün, Ausgangswert `hlw-vorher.txt` rot, Gegenproben 3 von 3 (`hlw-gegenprobe-*.txt`); Haus-Welttest H1c auf der Probe grün (`hw-h2a.txt`). Zweiter Prüfer 27 Befunde (Bauzettel „Zweiter Prüfer H2a“), schwerster: WH45 nahm 19 Häusern die Treppenhäuser – zurückgenommen. **Voller Lauf aller 4 103 Körper, alt (Stand vor Lauf 9) gegen neu im selben Lauf (LH13):** ganz grün 3 914 → 3 903 (`h2a-voll-alt.txt`, `h2a-voll-neu.txt`), 11 Körper neu rot (EG-Räume ohne Weg durch „eine Tür je Lager“); danach die Regel auf eine Tür je Wandstück geändert: noch **4 Körper neu rot** (100492 Raum ohne Fläche, 101884 kein Treppenhaus hinter der Haustür, 102071 und 107018 Lagerteile ohne Weg) – der volle Lauf nach dieser letzten Änderung ist nicht wiederholt (nur diese 11 und der OG-Vergleich, beide nachgesehen). In Node lädt der Erzeuger das Ladenmodul immer; im Spiel ohne `MH_H2` gilt der alte Grundriss.

## Was an H1b hölzern oder unfertig ist (für den Projektinhaber, Abendliste)
1. Das Loch sitzt an der Achsmitte in der Größe des Erzeugers, nicht genau auf dem gemalten Fenster (WH34): manchmal fehlt ein Stück des gemalten Rahmens oder gemaltes Glas bleibt neben dem Loch stehen. Abhilfe: Maß der Glasfläche je Bild (Tabelle), dann wird das Bild um das Loch gestreckt.
2. Glas ist eine graublaue Scheibe (30 %), noch ohne Spiegelung; zerbrechen nur über die Schnittstelle (Schuss erst mit H5). Figuren und Autos hinter der Scheibe werden nach dem Glas gezeichnet und wirken ohne Glas (Befund 8).
3. Innenwand an schrägen oder einspringenden Ecken kann einen schmalen Schlitz haben (Befund 5).
4. Beim Erzeugen liest die Schicht jedes Feld aus der Grafikkarte zurück – kann am Mac kurz ruckeln (Befund 9, nicht gemessen).

## Was sich hölzern anfühlen kann (für den Projektinhaber, Abendliste)
1. Papierpuppe in Seitenansicht: von hinten (Schultersicht) sieht man ausgestreckte Arme kaum; Schlag und Zielen wirken dann steif. Abhilfe: Vorder-/Rückansicht je Phase (Pb, fal).
2. Figuren der Schicht werden von Kisten und Autos nicht verdeckt (nur Hauswände); Gegner hinter einer Kiste stehen „davor“.
3. Kein Ragdoll: Umfallen ist ein harter Wechsel auf „liegt“.
4. Ansaugen zum Gegner (bis 2,6 m) springt ohne Zwischenbild.
5. Konterfenster 0,45 s und Ausholen 0,7 s sind geschätzt – zu leicht oder zu schwer nur am Mac fühlbar (hier 1–2 Bilder/s).
6. Schütze steht und schießt, sucht keine Deckung; Gegner kreisen ohne Wegesuche.
7. Ton ist synthetisch (Rauschen und Sinus), kein aufgenommener Schlag.

## Was an H1c hölzern oder unfertig ist (für den Projektinhaber, Abendliste)
1. Grauraum: graue Kästen, keine Möbel; drinnen sieht man die Fassade von innen (Fenster außen zu bis H1b).
2. Von oben (Sicht 1) und isometrisch deckt das Dach das Haus – dort sieht man sich drinnen nicht (Schnitt fehlt).
3. Beim Erzeugen eines großen Hauses kann es kurz ruckeln (ein Haus je Bild, große bis rund 0,1–0,4 s).
4. Ladentüren mit eigenem Türbild (Läden ohne Raster, 27 von 443) sind vom Türbild versperrt; die 19 an der Hausecke bleiben dort (Frage 6).
5. Bei sehr wenigen Bildern je Sekunde (unter rund 3) kann die Figur auf einer Treppe unter den Lauf geraten (Fußhöhe folgt nur im Bild, höchstens 0,45 m je Bild) – am Mac zu prüfen.

## Offen
- **Pb:** gezeichnete Phasen mit fal (höchstens 5 Bilder, Pflicht-Stilprüfung, `mechaniken-plan.md` 4a) für Schlag, Treffer, Schuss; erst nach dem Eindruck des Projektinhabers vom Ablauf sinnvoll.
- Abendfassung 09.12. (17–20 Uhr): P ist fertig und geprüft und gehört hinein (Sprungpunkt „Test: Kampf“).

- **H0 offen mit Grund:** Prüfung fragt den Erzeuger selbst (Gegenrechnung im Motor mit H1/H1b); Lage des Fensters im Bild unbelegt (WH6, H1b schneidet an der Achse); Sturz in ein Treppenloch prüft die Weltprüfung von H1. Körper über Durchfahrten (z = Höhe der Durchfahrt) brauchen Zugang über den Nachbarkörper (`durchgang`, WH7).

- H1a: Ausgangswert rot (`h1-vorher.txt`); Fassung 1 voller Lauf 3 168 von 3 213 Wohnhäusern grün (`h1-voll-1.txt`); zweiter Prüfer 17 Befunde (Bauzettel H1), Prüfung geschärft, Fassung 2 des Erzeugers gegen die geschärfte Prüfung: **3 026 von 3 213 Wohnhäusern ganz grün** (`h1-voll-2.txt`, 19 min): HI0, HI4, HI6, HI8 grün; rot HI7 582 (Wohnung > 160 m² 345, < 20 m² 108, in einem Raum 114), HI3 76 (Ladentür am Eckpfeiler, WH18, und Ecken), HI2 51 (Trennwand vor Fenster, WH21), HI5 33, HI1 21; Zeit Mittel 7,2 ms, höchstens 667 ms (55 von 4 103 Körpern über 50 ms). Gegenproben H1 12 von 12 (`h1-gegenprobe.txt`).

## Fragen an den Projektinhaber
- (H1d) Passt „neben der Tür an der Wand, längs gedreht“? In Gassen mit schmalem Gehweg stehen 27 Tonnen am Nachbarhaus (ohne Laden) und 5 Häuser stellen keinen Sperrmüll raus (WH54, WH55) – lieber in den Hof (braucht Hofzugänge)?
0. (H2a, Design) Vorlagen je Ladenart: Supermarkt, Getränke, Klamotten, Schuhe, Drogerie, Elektro, Videothek als Selbstbedienung (Kasse an der Tür, Regalreihen) statt Theke? Hotel (Empfang), Spielhalle (Automaten, Aufsicht), Fahrschule (Unterrichtsraum), Reisebüro (Beratungstische), Waschsalon (Maschinen), Sonnenstudio (Kabinen) eigene Vorlagen? Fleischer/Bäcker mit hoher Kühltheke? (WH40, zweiter Prüfer 1–5)
1. Fühlt sich der Ablauf (Kette, Konter, Ausweichen, Griff, Zielen) richtig an, oder liegt das Hölzerne an der Animation (motor-bewertung.md 4.2)?
2. Sollen die fal-Phasen (Pb) zuerst Schlag/Treffer oder Zielen/Schuss zeigen?
3. (H0) Hoffenster: sollen Hofwände auch Fenster bekommen (heute ohne Raster, darum ohne Soll – WH5)?
4. (H1) Grundrisse: Altbau mit zwei Wohnungen je Treppenhaus, große Häuser mit Hausflur – passt das, oder lieber mehr Treppenhäuser (dann bräuchte die Fassade mehr Haustüren)? Zielgrößen WH19.
5. (H1) Ladentüren am Eckpfeiler: **beantwortet 09.12., 09:46 – Ja, vorher auf andere Probleme prüfen** (WH27); Vorprüfung ergab Probleme → Frage 6.
6. (WH28) Die 19 Ladentüren an der Hausecke: die einzige Öffnung auf der Wand ist die Haustür. Vorschlag: Türbild und Innentür gemeinsam 0,7 m von der Ecke auf die Wand setzen und dort im Fassaden-Raster eine Ladentür (Rolle L) statt Mauerstück – das ändert `welt3.py`/Raster (Stadt). Okay?
7. (H1c) Fühlt sich „Haus begehbar“ richtig an (Türen, Treppe, Kamera)? Soll von oben ein Schnitt kommen (wie im Kesselhaus)?
8. (H1b) Sollen die Löcher auf das gemalte Fenster jedes Bildes angepasst werden (Tabelle je Bild, ändert die Lage um bis rund 0,2 m gegen die Achsmitte), oder bleibt die Achsmitte maßgebend (WH34)?

## Sprungpunkte
- **„Test: Dinge an der Tür“** (H1d): 4 m vor dem Eingang eines Betriebs; der Container steht daneben an der Wand. Geldautomaten: „Test: Geld – Geldautomat …“ stehen jetzt vor dem Automaten neben der Ladentür.
- „Test: Kampf“ (Neu zum Testen): Hof 46 m vom Start, drei Gegner; Steuerung steht auf dem Zettel unten.
- „Test: Auto-Bild – einsteigen“ (F1).
- **„Test: Haus begehbar“** (H1c): vor der Haustür eines Altbaus; W hinein, Treppe hinauf.
- **„Test: Fenster offen“** (H1b): 8 m vor derselben Fassade; durch die Fenster hinein, drinnen ans Fenster und hinaus.

## Nächstes Paket
- **H2a Rest** (vor H2b): zuerst die 4 neu roten Körper aus dem vollen Lauf und den vollen Lauf alt gegen neu wiederholen; dann Ladentür ins Treppenhaus (rund 20 Läden: Ladentür auf die Ladenseite legen statt Treppenhaus wegnehmen), Wand zwischen zwei Läden in einem Raum, Lager in Läden mit Stiege, schmale Läden am Treppenhaus, Zeit des Plattenbaus mit vier Läden, Prüflücken 16–19, 22, 23, 26 (Bauzettel); dann H2a fertig → Hauptfassung mit `MH_H2=1`.
- Danach **H2b** „richtige Stores“ mit der Aktionsschicht M1 (Verkäufer hinter der Theke, Waren im Regal, zeigen, Zettel, Kaufen).
- Offen aus H1d: Masten, Schilder, Haltestellen, Telefonzellen nicht geprüft; Kästen schweben 0,45 m (Darstellung, Strang M).

## Für jeden Lauf
- H1d: `node test/k3-dinge-frei.cjs` (1 s; `--gegenprobe tuer|fenster|wand|fahrbahn|gehweg|nachbar|ohneplatz|vor|fremdladen`, `--fund/--geld <datei>`), Daten neu `python3 tools/karte3/fund_daten.py && python3 tools/karte3/geld_orte.py` (rund 1 min, in dieser Reihenfolge), Welt `node test/k3-dinge-welt.cjs <datei>` aus einem Arbeitsordner (rund 3 min).
- H2a: `node test/k3-laeden-innen.cjs --alle` (rund 3 min; `--gegenprobe` rund 4 min, `--nr a,b`), `node test/k3-laeden-og.cjs` (Obergeschosse mit/ohne Läden), Welt `node test/k3-laden-welt.cjs <probe>` aus einem Arbeitsordner (Gegenproben `--gegenprobe ohnemoebel|ladentuer|ohne`). Probe mit `MH_H2=1` zusätzlich zum Baubefehl unten.
- H1b-Welt: `node test/k3-haus-fenster-welt.cjs <datei>` (rund 4 min; Gegenproben `--gegenprobe ohne|ohnerahmen|nichtzurueck|wand`).
- H1c-Welt: `node test/k3-haus-innen-welt.cjs <datei>` (rund 2 min, aus Arbeitsordner; Gegenproben `--gegenprobe tuerzu|bodenweg|ohne|kamera|aussen`, nicht mehr als drei Browser gleichzeitig – sonst stürzt die Seite ab).
- H-Prüfung: **Abnahme über alle 4 103 Körper** `node test/k3-haeuser-innen.cjs --alle` (rund 30 min, nohup), alt dagegen mit `--erzeuger <alte Datei>` im selben Lauf (LH13); `--nur wohn` (alle 3 213 Wohnhäuser, rund 13 min, im Hintergrund mit nohup; Abnahme nur über alle, LH8), `--nr a,b`, `--alle` (alle Befunde), `--gegenprobe-h1 --nur wohn --stichprobe 300`; H0-Gegenproben Gegenproben `--gegenprobe` (400 Körper rund 4 min); Soll nach Neubau der Hauptfassung neu ziehen (`node tools/karte3/h0_soll.cjs dist/der-block-spiel-raster-stadt.html`, 2 min).
- Siehe `kurzstand-m.md` „Für jeden Lauf“. `dist/probe-h.html` ist verfolgt – nach dem Bau `git checkout -- dist/probe-h.html`.
- Bau der Hauptfassung (rund 45 s): `env MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.
- Welt-Prüfungen brauchen 4–6 Minuten; im Hintergrund mit `nohup` starten (die Umgebung kann neu starten).
