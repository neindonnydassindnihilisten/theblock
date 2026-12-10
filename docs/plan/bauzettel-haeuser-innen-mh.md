# Bauzettel Strang H – Häuser begehbar, nahtlos (H0: Prüfung zuerst)

Auftrag 2026-12-09-0448-h0 (Lauf H 4, 09.12.2026, 04:48), Okay „Ja, beide Stränge, 3 Tage“ (09.12., 00:00), Bezug 2026-12-09-0000-straenge. Plan: `mechaniken-plan.md`, Strang H (Entscheidung 09.12., 00:10 „nahtlos statt Blende“; Klarstellung 00:13: Häuser allgemein begehbar, Schießerei nur ein Beispiel). Niemand schaut zu: jede Wahl steht in `wahlen-h.md` (WH1 …, „entschieden nach Vorschlag, 09.–11.12., kippbar“).

## 0. Ausgangslage (gemessen 09.12.2026, 04:5x, Hauptfassung sha1 8f9b91cf0428)
- **Räume heute:** 8 (`art/karte3/innen/innen-daten.json`: Kesselhaus, Kneipe G2004, Lagerhalle H1 nahtlos; Laden L119, Altbau G503, Platte L1758_3, Garage, Keller mit Schnitt). Alle übrigen Häuser sind massive Körper.
- **Fenster als Öffnung:** 0. Fenster sind Bildfelder der Fassade (`RW` in `welt3.py`, Fassaden-Raster).
- **Soll aus dem Spiel gezogen** (`tools/karte3/h0_soll.cjs` → `art/karte3/h-innen/soll.json`, liest `window.__raster.koerper` und `D.haus` der echten Hauptfassung, F58): **4 103 Hauskörper mit Raster** (altbau 1 793, kern 1 375, einfach 432, mitte 328, platte 100, halle 41, hinterhaus 30, schuppen 4), 6 833 Wände mit Raster (Straße 6 301, Durchfahrt 272, Hof 257, Brand 3). Achsen im Erdgeschoss: F 22 358, T 3 466, B 2 869, E 1 982, L 416, S 376, W 272, H 27. Obergeschoss-Felder mit Fenster (`*_og0…7`, `rp_og`) gegenüber blinden (`*_wand`).
- Geschosse je Körper: 1 bis 11 (meist 4 und 5).

## 1. Verbindungsplan (womit verbunden, was nie passieren darf, wie gemessen)
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Fassaden-Raster (`RW`, welt3.py) → Erzeuger | der Erzeuger liest dieselben Achsen (`__raster.koerper`, im Test aus `soll.json`, im Spiel aus dem Objekt selbst) | Fenster innen an anderer Stelle als außen; Erzeuger rechnet das Raster nach und weicht ab | HI2: jede Fenster-Achse hat innen eine Öffnung, Mitte ±5 cm, Höhe im Band der Achse |
| Haus- und Ladentüren (Rollen T, H, L) → Raum | Tür-Achse = Öffnung; hinter ihr ein Raum im Erdgeschoss | Tür führt in die Wand, in den Boden oder in einen Raum auf anderer Höhe | HI1 |
| Erzeuger → Motor (H1, nicht H0) | `boden`, `frei`, `strahl` wie `innen.js`; Motor fragt, Erzeuger ändert den Motor nie | Ergebnis hängt von Bildrate oder Reihenfolge ab; Haus sieht beim zweiten Besuch anders aus | HI6 fest aus Haus-Nummer |
| Erzeuger → Kerne (H5) | eine Schnittstelle Sicht/Schuss: `strahl(a, b)` | Strahl geht durch Wand oder bleibt am Glas hängen | HI2, HI3 |
| Erzeuger → Wege drinnen | Böden, Treppen | Loch im Boden; Geschoss ohne Weg | HI4, HI5 |

## 2. Was gebaut wird (H0)
1. **Soll-Werkzeug** `tools/karte3/h0_soll.cjs` (Playwright, liest das gebaute Spiel) → `art/karte3/h-innen/soll.json`.
2. **Prüfung** `test/k3-haeuser-innen.cjs <soll.json> [--erzeuger <modul>] [--stichprobe N] [--gegenprobe]` gegen die Schnittstelle des künftigen Erzeugers `src/k3/innen_gen.js` (H1):
   - `const G = K3.InnenGen.erstelle(soll)`; `G.haus(nr)` → `{nr, raeume:[{id, geschoss, y, poly}], oeffnungen:[{art:'tuer'|'fenster', c:[x,z], b, y0, y1}]}`
   - `G.boden(nr, x, z, y)` → höchster Boden höchstens 0,45 m über `y` (Stufe), sonst `null`
   - `G.frei(nr, x, z, y, r)` → Figur mit Radius `r` kann hier stehen (Wände, Möbel)
   - `G.strahl(nr, [x,y,z], [x,y,z])` → kein Körper des Hauses hält den Strahl auf (Glas zählt als offen; „zerbrechlich“ ist ein Zustand, H1b)
3. **Muster-Erzeuger** `test/lib/h0-muster.cjs` (nur Prüfmittel, nicht das Spiel): ein Raum je Geschoss auf dem Grundriss, Öffnungen aus dem Soll, gerade Treppe hinter der Haustür. Er zeigt, dass die Prüfung grün werden **kann**; seine Mutationen sind die Gegenproben.

## 3. Prüfungen (Fassung 2 nach dem zweiten Prüfer; Zahlen WH9)
| Nr | Was unbemerkt falsch sein kann | Messung | Ausgangswert (05:09) |
|---|---|---|---|
| HI0 | Soll selbst falsch (Achse neben der Wand, OG-Felder passen nicht, Maße widersprüchlich) | je Körper und Wand | grün (0 Datenfehler) |
| HI1 | Tür führt nirgendwohin oder ist zu klein | jede Tür-Achse (T, H, L): Öffnung `tuer` ±5 cm, ≥ 0,9 × 2,0 m; Figur frei 0,35 m hinter der Wandlinie; 0,9 m dahinter Boden auf Türhöhe in einem Raum des EG auf Soll-Höhe; Strahl frei (Mitte, ±0,35 m, auf 1,0/1,9 m). Jede Ladentür aus `D.tueren` (443): Tür-Öffnung am Punkt | rot (kein Erzeuger); 3 909 Türen |
| HI2 | Fenster innen woanders oder anders als außen | jede Fenster-Achse (EG F, S; OG-Feld mit Fenster): Öffnung `fenster` Mitte ±5 cm, 0,6 m ≤ Breite ≤ Achse − 0,2 m, im Band ±5 cm, Brüstung ≥ 0,6 m (außer S), Höhe ≥ 0,6 m; Strahl durch die Mitte frei | 0 von 105 416 |
| HI3 | Wand lässt durch | Rasterwände alle 0,5 m auf Brüstungs-, Mitten-, Sturzhöhe jedes Geschosses gesperrt, außer wo Soll **und** Erzeuger eine Öffnung haben; Wände ohne Raster alle 1 m gesperrt (außer Hoftür, WH5; Kanten zu Körpern desselben Hauses frei, WH7); Figur auf der Wandlinie nicht frei | rot |
| HI4 | Loch im Boden, Fall | je Raum Raster 0,25 m: `boden` = Raumboden ±2 cm; gemeldete Löcher nur über einer Treppe | rot |
| HI5 | Geschoss fehlt oder ohne Weg | je Soll-Geschoss ein Raum auf Soll-Höhe ±5 cm; Flutung ab jeder Tür (Stufe ≤ 0,45 m auf und ab): zusammen jeder Raum, ab der Haustür jedes Geschoss (WH10); Körper ohne Tür: eigener Zugang auf einer Wand ohne Raster, Durchgang mit Gegenstück (WH7) | rot |
| HI6 | nicht fest | `haus(nr)` zweimal und in anderer Reihenfolge gleich; Antworten von `boden`/`frei`/`strahl` an festen Punkten gleich | rot |

**Gegenproben** am Muster-Erzeuger (`--gegenprobe`, 50 Körper, an denen das Muster grün ist, davon 10 ohne eigene Tür), je Mutation muss ihre Regel rot werden – 17 von 17 (`art/karte3/h-innen/h0-gegenprobe.txt`): fenster6cm, glas, fensterschmal, bruestung (HI2); tuer, tuerschmal, ladentuer (HI1); wand, wandstueck, hofwand (HI3); loch, lochfrei (HI4); treppe, flach, zugang (HI5); zufall, zufallstrahl (HI6). Dazu der falsche Erzeuger des zweiten Prüfers (keine Obergeschosse, 1-cm-Öffnungen; `art/karte3/h-innen/falscher-erzeuger-pruefer.cjs`): in Fassung 1 grün, jetzt HI1, HI2, HI3, HI5 rot (`h0-falscher-erzeuger-pruefer.txt`).

**Aufruf:** `node test/k3-haeuser-innen.cjs` (Erzeuger `src/k3/innen_gen.js`, alle 4 103 Körper), `--stichprobe N`, `--erzeuger <modul>`, `--gegenprobe` (400 Körper rund 4 min). Soll neu ziehen nach jedem Neubau der Hauptfassung: `node tools/karte3/h0_soll.cjs dist/der-block-spiel-raster-stadt.html` (rund 2 min).

## 3b. Zweiter Prüfer (09.12., 05:0x; 18 Befunde, Wortlaut gekürzt im Auftrag, Feld `pruefer`)
Behoben: 1 Geschosshöhen gegen das Soll (HI5); 2 Türmaß und Durchgang der Figur (HI1); 3 dichte Wandproben auf drei Höhen, Wände ohne Raster (HI3); 4 Brüstung und Breite (HI2); 5 Ladentüren aus `D.tueren` (HI1); 6 Löcher nur über Treppen (HI4); 7 Antworten der Abfragen fest (HI6); 8 Datenfehler als HI0 rot; 11 Stufe auch nach oben; 12 eigener Zugang nur auf Wand ohne Raster, Durchgang mit Gegenstück; 13 Flutung ab jeder Tür, Haustür für Geschosse (WH10); 14 17 Gegenproben statt 7, auch ohne eigene Tür; 15 „erlaubt offen“ nur, wo Soll und Erzeuger öffnen; 16 Wahlen WH5–WH10 geschrieben; 18 Zahlen mit Herkunft (WH9).
Offen mit Grund: 9 `eg`/`og` aus der ersten Wand – HI0 prüft jetzt eg + (s−1)·og = Höhe (heute 0 Abweichungen). 10 Die Prüfung fragt den Erzeuger selbst (`boden`, `frei`, `strahl`) – in Node geht es nicht anders; die Gegenrechnung mit der Geometrie im Motor macht die Weltprüfung von H1/H1b (Sturz, Kollision, Strahl im echten Motor). 17 Lage der Öffnung im Bild unbelegt → WH6, H1b schneidet das Bild an der Achse. Sturz in ein offenes Treppenloch (Geländer) prüft H1 (Weltprüfung), nicht H0.

## 4. Was nicht dazugehört
Der Erzeuger selbst (H1), Fenster im Motor (H1b), Läden (H2), Möbel (H3), Einbindung (H4/H5), Leistung (H6). Keine Karten- oder Generatoränderung, `welt_motor.html`, `fahren.js`, `alt/` unverändert, keine Bilder (0 von 5 im Bereich H0), keine Namen.

## 5. Grenzen und Risiken
- Das Soll gilt nur für Wände **mit Raster** (Straße, Durchfahrt, Hof, Brand, wo `RW` sie zeichnet). Hofwände ohne Raster haben heute kein Soll-Fenster (WH5).
- Die Breite der Öffnung steht nicht in den Daten (das Fenster ist ein Bildfeld); geprüft wird Mitte, Höhenband, Brüstung und Breite 0,6 m bis Achse − 0,2 m (WH6, WH9).
- Der Muster-Erzeuger besteht nicht an jedem Haus (gerade Treppe braucht Tiefe); die Gegenproben laufen an Häusern, an denen das Muster grün ist. Sie zeigen, dass die Prüfung anschlägt – nicht, dass alle Häuser baubar sind.
- Tests ohne Grafikkarte: nur Rechnung; Aussehen und flüssiges Laufen prüft der Projektinhaber.

## H1. Raum-Erzeuger nahtlos (Lauf H 5, 09.12.2026, 05:48–; Auftrag 2026-12-09-0548-h1)
Geteilt (strang-lauf.md 6b, „zu groß → teilen“): **H1a Kern** (dieser Lauf) – `src/k3/innen_gen.js`, Prüfung HI0–HI8 grün für die Wohnhäuser, Zeit je Haus gemessen; **H1c Einbau** im Umkreis 60 m in der Welt (Haken `MH-H H1` in welt3.py, Schalter `MH_H=1`, Weltprüfung Sturz/Kollision/Strahl im Motor) im nächsten Lauf.

### Verbindungsplan H1
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Hausdaten (`__raster.koerper`, im Test `soll.json`) → Erzeuger | `erstelle(S)`, `haus(nr)` fest aus der Nummer, Cache, `vergiss(nr)` zum Abbau | anderes Haus beim zweiten Besuch | HI6 |
| Erzeuger → Wege | `boden`, `frei` (Figur 0,3 m), Treppenlöcher mit Geländer | Fall in ein Treppenloch; Stufe > 0,21 m; Raum ohne Weg | HI4, HI5, HI8; Weltprüfung in H1c |
| Erzeuger → Sicht und Schuss | `strahl(a, b)`: Außenwände mit Öffnungen, Innenwände je Geschoss, Stürze über Innentüren, Decken und Dach (Treppenloch offen) | Strahl durch eine Wand, eine Decke oder an einer Hausecke durch die Nachbarwand (Befund 17) | HI2, HI3, HI7 (Wand zwischen Räumen) |
| Erzeuger → Wohnungen (H4: mieten, einbrechen, Unterschlupf) | Räume mit `wohnung`, `art` (treppenhaus, flur, wohnen, laden, raum) | Wohnungen über Innentüren verbunden; Wohnung riesig oder winzig | HI7 |

### Prüfungen H1 (Fassung 2 nach dem zweiten Prüfer)
HI7 (Wohnhäuser: nicht Halle/Schuppen, Haustür, ≥ 2 Geschosse, Stehfläche – 3 213 Körper): Treppenhaus hinter einer Haustür, Treppe beginnt darin; je Obergeschoss eine Wohnung; Wohnung 20–160 m²; ab 45 m² mindestens zwei Räume, zwei davon durch eine Wand getrennt (5 Punkte je Raum); jeder Wohnraum ≥ 3 m² und ≥ 1,6 m breit; Wohnungen eines Geschosses nur über Treppenhaus oder Hausflur verbunden (jedes Geschoss). HI8: Stufen entlang jedes Laufs ≤ 0,21 m, nur aus `boden` gemessen. Zeit: Mittel ≤ 15 ms, jedes Haus ≤ 50 ms.
Ausgangswert (05:56, Muster des H0 als Erzeuger): HI7 rot an allen Wohnhäusern (`art/karte3/h-innen/h1-vorher.txt`). Fassung 2 der Prüfung gegen Fassung 1 des Erzeugers: rot (`h1-fassung2-vorher.txt`: Wohnungen > 160 m², schmale Räume, Höchstzeit).
Gegenproben (`--gegenprobe-h1`, 40 grüne Körper): eineWohnung, steil (Stufe 0,40 m), keinewand, wohnungoffen, ohnetreppenhaus, jederaum (HI7/HI8); keinegeschosse, treppeloch (HI5); bodenloch (HI4); wandloch (HI3); fensterzu (HI2); tuerzu (HI1).

### Zweiter Prüfer (09.12., 06:2x–06:3x; 17 Befunde)
Behoben: 1/6 Wohnungen nach Grundfläche mit Hausflur (WH19); 2 Treppenhaus nur mit Platz daneben, sonst Stiege (WH20); 3 Nischen statt Schlauchzimmer, tiefe Bänder geteilt (WH20); 4 Ladentür nicht über der Ecke; 7 kleine Seite immer zusammengelegt; 8 Zeit Mittel und Höchstwert; 9 Flutung des Erzeugers mit derselben Figur wie `frei`; 12–15 Prüfung geschärft (Obergrenzen, Raumbreite, Trennung in jedem Geschoss, HI8 Stufen, Gegenproben eineWohnung und steil); 16 Abnahme über alle Körper (LH8); 17 Strahl an Hausecken nur durch Öffnungen der eigenen Wand.
Offen mit Grund: 5 Trennwand vor einem Fenster einer anderen Fassade (WH21, wird gezählt); 10 die Flutung des Erzeugers für das 1. OG gilt für alle Obergeschosse (Unterschiede: Fensterlücken je Geschoss, Geländer oben) – die Prüfung flutet jedes Geschoss selbst und zählt Abweichungen; 11 Stiege-Häuser mit Treppenraum am Antritt statt hinter der Haustür (HI7 zählt sie); 18 Häuser mit mehreren Treppenhäusern in gespiegelter Richtung nicht einzeln geprüft (die Prüfung läuft über sie mit).

### H1a Rest (Lauf H 6, 09.12.2026, 07:49–; Auftrag 2026-12-09-0749-h1a)
Ausgangswert: `h1-voll-2.txt` (3 026 von 3 213 Wohnhäusern ganz grün). Ursachen je Gruppe (gemessen an den 170 roten, `/tmp`-Auswertung, Belege im Kurzstand): 213 Wohnungen 160–175 m² = Seite knapp unter 150 m² plus Hinterraum hinter dem Treppenhaus; 81 Wohnungen < 20 m² = Hinterraum allein im Hofband bzw. Seite ohne Nischen kleiner als gerechnet; 67 Ein-Raum-Wohnungen ≥ 45 m² = Zelle ohne Teilung (kein Pfeiler passte → breiter Streifen); 20 Ladentüren „Figur passt nicht durch“ = Reststück einer Querwand 0,2 m hinter der Tür; 19 Ladentüren genau an der Hausecke neben einem Mauerstück (WH18, Datenbefund). Prüfung unverändert (F56).
Geändert im Erzeuger (Wahlen WH22–WH26): Hinterraum zählt zur Seite; Gruppen bis 140 m²; Schnitt ohne Pfeiler nach Zimmerbreite, neben die Öffnung der Hauptwand gerückt; große Zellen wiederholt quer geteilt (im Laden-EG ohne Wand); Kammer statt Zwergwohnung (an Zellen und zuletzt an Räumen); Weg hinter Außentüren auf ganzer Länge frei; Ladentür in eine nahe Öffnungsachse; Flutung mit Zellen in Fächern (Zeit).
Gegenproben H1: 12 von 12 (`h1-gegenprobe-3.txt`, Stichprobe 293 von 300 grün).

### Zweiter Prüfer H1a Rest (09.12., 08:1x–08:2x; 6 Befunde)
1 Querteilung auch in Hallen, Schuppen, Läden → nur Häuser mit ≥ 2 Geschossen, nicht Halle/Schuppen; im EG eines Ladens bzw. Hauses ohne Treppenhaus bleibt die geteilte Zelle ein Raum (keine Wand). 2 Teilung nur einmal → wiederholt bis unter 45 m² bzw. 4,8 m Tiefe; lange flache Zellen (schräg zum Rahmen, z. B. 106967 76 m²) offen. 3 Schnitt ohne Rücksicht auf Fenster → neben die Öffnung der Hauptwand gerückt, sonst spart die Plausibilität (Lücke 1,5 m vor Außenöffnungen, WH21) die Wand aus; Hoffenster nicht berücksichtigt (offen, gezählt in HI2). 4 Ladentür: Doppelprüfung nutzte den alten Punkt → gerückte Lage; Regex verankert; Zahl 0,45 im Kommentar. 5 Treppenhaus im EG wechselte bei 6 Stiege-Häusern (kein Wohnhaus, darum von `--nur wohn` nicht gesehen; HI5 rot an 4) → Schnitt ohne Pfeiler bricht wie vorher ab, wenn das Haus gar keine Pfeiler hat; seitdem Abnahme über alle 4 103 Körper (LH13). 6 Grenze 140 ohne Nischen gemessen → mit Nischen.

### H1c Einbau in die Welt (Lauf H 7, 09.12.2026, 09:49–; Auftrag 2026-12-09-0949-h1c)
Vorab (Antwort 09:46, WH27): Vorprüfung der 19 Ladentüren an der Hausecke – Ergebnis WH28: nicht verschoben (einzige offene Achse ist die Haustür, sichtbares Türbild am Kartenpunkt), Frage 6.

**Was gebaut wird:** Schicht `tools/karte3/haus_innen_schicht.js` hinter dem Motor (Haken `MH-H H1` in `welt3.py`, nur `SPIEL=1 MH_H=1`, `?hausinnen=0` schaltet ab), Erzeuger `src/k3/innen_gen.js` mit neuer Frage `durch(nr, x, z, y, r)` (Rand des Körpers: frei nur in Tür/Durchgang vom Boden bis ≥ 1,8 m). Erzeugt im Umkreis 60 m, je Bild höchstens ein Körper (nächster zuerst), vergisst ab 80 m. Kollision und Boden für erzeugte Körper aus dem Erzeuger, der Kollisionseintrag des Motors wird nur für den einen Aufruf ausgeblendet (Motor-Datei unverändert). Grauraum-Bild: Innenwände, Böden/Decken, Läufe, Geländer als Kästen. Sprungpunkt „Test: Haus begehbar“ vor der Haustür von 103220.
**Was nicht:** Fenster als Öffnung (H1b), Schnitt von oben/isometrisch, Möbel, Läden je Art (H2), Leute und Polizei drinnen, Türbilder der Läden ohne Raster.

| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Raster (`__raster.koerper`) → Erzeuger | Soll in der Seite wie `h0_soll.cjs` (gleiche Felder, Rundung) | anderes Haus als in der Prüfung | Schicht und Test lesen dieselbe Soll-Funktion; HI0–HI8 auf `soll.json` |
| Erzeuger → Kollision (`blockiert`, `gang`) | innen `frei`, am Rand `durch`, sonst Motor | durch Fenster oder Wand gehen; Auto fährt ins Haus; außen ändert sich etwas | HW2, HW3, HW7 (300 Punkte gegen `__blockiert`, Auto) |
| Erzeuger → Boden (`bodenY`) | `boden` im Umriss | Sturz durch Decke oder Treppenloch, Stufe > 0,21 m | HW4 |
| Erzeuger → Bild | Kästen je Körper, eigener Puffer, freigegeben beim Vergessen | Ruckeln über alle Häuser; Speicher wächst | HW1 (je Bild ≤ 1), HW6, HW8 |
| Schicht → Schuss/Sicht (H5) | `__hausInnen().strahl(a, b)` | Strahl durch Wand | HW5 |

**Prüfung zuerst:** `test/k3-haus-innen-welt.cjs` HW1–HW8 (Kopf der Datei). Ausgangswert auf der Hauptfassung 0593f6da03b0: HW1 rot (Sprungpunkt und Schicht fehlen) – `art/karte3/h-innen/hw-vorher.txt`. Gegenproben: `--gegenprobe tuerzu` (HW2 rot), `bodenweg` (HW4 rot), `ohne` (HW1 rot).
**Was unbemerkt falsch sein kann:** (1) der Motor-Eintrag bleibt ausgeblendet (Ausnahme im Aufruf) → `finally`, HW6/HW7; (2) Fußhöhe fehlt (Kamera, Passanten fragen ohne Höhe) → dann gilt die Höhe der Figur, außerhalb des Hauses massiv; (3) Erzeugen eines großen Körpers dauert bis 392 ms → ein Ruckler je großem Haus (gemessen in `zeit.max`), bekannt; (4) Treppenhaus-Fläche in Obergeschossen nicht gezeichnet (Loch), Läufe und Podeste tragen trotzdem (nur Bild).

### Zweiter Prüfer H1c (09.12., 10:1x; 30 Befunde, nur gelesen)
Behoben: **1** über dem Dach / unter dem Haus entscheidet wieder der Motor (Antwort `null`, Eintrag bleibt); **2–4, 6** der Erzeuger gilt nur für die Figur zu Fuß – Schritte über `gang()` (Flag) und ohne Höhe nur im Bild bis 4 m um die Figur in ihrem Haus; Passanten (mit Höhe), Autos, andere Schichten sehen den massiven Körper; **5** „Auto herholen“ sieht massive Häuser (`autoHer` mit Flag); **7** `bodenY` ohne Bezug = Gelände wie vorher; **11** Kameradecke = nächste Geschossebene mehr als 2 m über den Füßen; **12** ein Höhenfenster für Kollision, Boden, Haus der Figur; **13** Boden nur vom Körper, in dessen Höhenfenster der Bezug liegt; **16, 24** Zeit je Haus mit Bild-Puffer; **23** Liste alle 15 Bilder oder nach 15 m, nicht jedes Bild; **27** von oben/isometrisch nichts zeichnen, Uniform einmal holen; **28** Start mit `try`, ein Fehler nur einmal; **29** Zähler `ohneKG`; **30** Sprungpunkt mit derselben Bedingung wie die Schicht, Test prüft Abstand zur Haustür des Rasters.
Prüfung geschärft: **9** HW7 mit 400 Punkten auch in Häusern und vor Fassaden, drei Höhen, `bodenY` ohne Bezug, Passant in der Haustür gesperrt; **10** Auto wirklich besetzt (`imAuto`), muss sich bewegen; **17** HW3 über `gang()` in jedem Geschoss, Laibungen, Ecken; **19** alle steigenden Läufe begehen, jedes Geschoss ist Ende eines Laufs, hinunter; **21** Dreiecke des Testhauses, Kamera unter der Decke; **22** Gegenproben `kamera` (HW8) und `aussen` (HW7) neu, Ergebnisse abgelegt.
Offen mit Grund: **8** Kopf berichtigt (die Schicht hängt vor Aktions- und Menüschicht; beide wickeln `blockiert`/`bodenY` nicht); ein Haus mit Innenraum aus `innen.js` (Kneipe, Lagerhalle) und Erzeuger zugleich – ist das Haus ein Raum aus `innen-daten.json`, hat sein Körper `k = 0` und keinen Eintrag; der Erzeuger würde trotzdem `boden` liefern (H2 ordnet die Häuser zu). **14** Körper eines Hauses innen nur über die Durchgänge des Erzeugers (WH7) verbunden – kein eigener Test in H1c. **15** kein Befund. **18** „oben stehen“ misst nur Halten ohne Bewegung. **20** HW5 misst die Schnittstelle für H5, nicht die Kamera (die prüft HW8). **25** Haus doppelt im Speicher (Kopie für das Bild) – rund 60 Häuser, hingenommen. **26** Kamera-Suche bis rund 20 000 Abstandsrechnungen je Bild im Haus – am Mac zu messen.

### H1b Fenster als Öffnungen (Lauf H 8, 09.12.2026, 10:48–; Auftrag 2026-12-09-1048-h1b)
**Was gebaut wird:** in der Schicht `haus_innen_schicht.js` (Abschnitt „H1b“) und ein Haken im Raster-Code (`MH-H H1b` in `welt3.py`, nur `MH_H=1`): der Raster-Code merkt beim Bau je Feld die Lage im Bildpuffer des Motors (`HV(key)` = Ecken bisher / 8; Achse `v`, Obergeschosse `W.ogv`) – das Bild selbst bleibt byte-gleich. Für jeden erzeugten Körper (Umkreis 60 m): je Öffnung des Erzeugers (Fenster F/S/OG und Haustür T/H) das Feld darüber im Puffer ausblenden (48 Zahlen 0, `bufferSubData`), das Feld als **Rahmen** um das Loch neu zeichnen (acht Stücke, gleiche Bildkoordinaten, Kit-Shader), **Glas** (durchsichtig 30 %, Zustand ganz/kaputt je Fenster, Schnittstelle `zerbrich`), **Laibung** (4 Seiten, 0,2 m tief, unten Fensterbrett) und eine **innere Wandfläche** je Wand und Geschoss mit denselben Löchern (verdeckt die gespiegelte Fassade von innen). Beim Vergessen (80 m) kommt jedes Feld Byte für Byte zurück. Isometrisch wird der Grauraum jetzt mitgezeichnet (man sieht durch Fenster hinein), von oben weiter nicht. Sprungpunkt **„Test: Fenster offen“** 8 m vor der Haustür von 103220.
**Was nicht:** Fenster im Bild an das Loch anpassen (Lage/Größe des gemalten Fensters je Bild; heute Loch = Achsmitte und Maß des Erzeugers, WH34), Glas beim Schuss zerbrechen (H5 mit dem Kampf), Klettern/Springen durch Fenster (M9), Ladenschaufenster als Läden (H2), Schnitt von oben (Frage 7), Läden ohne Raster.

| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Raster-Code → Lage im Puffer | `HV(key)` vor jedem `quad` eines Fensters/einer Tür | falsches Feld ausgeblendet (Nachbar, Mauerstück) | HF1 (Feld über der Öffnungsmitte unabhängig im Puffer gesucht), HF7 (alle Nullen = Schicht; Mauerstücke ganz) |
| Schicht → Puffer des Motors | `getBufferSubData`/`bufferSubData` je Feld | Feld bleibt nach dem Vergessen weg; fremde Felder | HF6 (Bytes gleich), HF7 |
| Feld → Rahmen | bilinear aus den vier Ecken des Originals | Loch ohne Rahmen (ganzes Feld weg) | HF2 (Bildpunkt am Feldrand mit/ohne Schnitt gleich) |
| Loch → Blick | Grauraum innen, Welt außen | Blick bleibt zu | HF3 (Bildpunkt in der Öffnungsmitte ändert sich deutlich, von außen EG und von innen OG; Mauerstück nicht) |
| Glas, Strahl, Kollision | Zustand je Fenster; `strahl` wie H1c; `frei/durch` unverändert | Figur geht durchs Fenster | HF4 |
| Laibung, Brüstung | Grauraum-Puffer | Brüstung fehlt oder < 0,85 m | HF5 |

**Prüfung zuerst:** `test/k3-haus-fenster-welt.cjs` HF1–HF7. Ausgangswert auf der Hauptfassung ad6b5a3ad14b: 6 von 7 rot (`art/karte3/h-innen/hf-vorher.txt`; HF6 dort grün, weil nichts ausgeblendet wird). Gegenproben `--gegenprobe ohne` (HF1), `ohnerahmen` (HF2), `nichtzurueck` (HF6), `wand` (HF7).
**Was unbemerkt falsch sein kann:** (1) ein Feld wird zweimal gebaut (Raster-Code ruft RW für eine Wand mehrmals) – dann bliebe ein zweites Feld stehen: HF1 zählt die Felder über jeder Öffnung im ganzen Puffer (vorher genau 1); (2) `getBufferSubData` hält die Grafikkarte an (Ruckeln beim Erzeugen) – am Mac zu messen, hier steckt es in `zeit` je Haus; (3) gemaltes Fenster und Loch passen nicht (WH34) – nur im Bild sichtbar, Bildrunde; (4) der Rahmen nutzt die Farbe der Ecke 0 – Häuser mit Verlauf über das Feld (Schräge) wären minimal anders.

### Zweiter Prüfer H1b (09.12., 11:0x; 13 Befunde, nur gelesen)
Behoben: **1** Glasbruch bleibt über Vergessen und Erzeugen (`KAPUTT_GLAS`, HF4 nach Rückkehr); **2** zwei Öffnungen auf einem Feld – die zweite entfällt ganz (Zähler `doppelt`); **3** erst Rahmen bauen, dann ausblenden; Zurückholen je Feld mit `try`, Zähler nur bei Erfolg (LH19); **4** Zähler in der Gegenprobe `nichtzurueck`; **5** Innenwand über die ganze Wandlänge, kurze Wände nicht ausgelassen (an einspringenden Ecken bleibt ein Schlitz, offen); **6** von oben bleiben die Fassaden zu (Felder beim Wechsel zurück, WH39 – erst „alles zeichnen“, das machte die Kampf-Prüfung W5 rot); **7** Loch nie höher als das Feld (Feld beim Listen gelesen, Öffnung darauf geklammert); **10** HF1 über alle erzeugten Häuser mit räumlicher Suche über alle Raster-Bilder (unabhängig vom Schlüssel der Schicht); **12** HF2-Grenze 15 statt 60 (LH18).
Offen mit Grund: **8** Glas vor Autos/Passanten gezeichnet (Haken sitzt vor den Wagen; Scheiben unsortiert) – sichtbar nur als fehlende Tönung bei 30 %; **9** `getBufferSubData` je Feld beim Erzeugen – am Mac messen (H6); **11** HF4/HF5 lesen Zähler und Daten des Erzeugers (Laibung, Brüstung), nicht das Gezeichnete – Bildrunde am Mac; **13** „außen = innen“ nur an der Achse (WH34, Frage 8), zerbrechen ohne Auslöser im Spiel (H5), Schaufenster ohne Brüstung (gewollt: Ladenfront bis zum Sockel).

## Quellen
- H1b: `docs/plan/mechaniken-plan.md` Strang H, Zeile H1b (Stand 09.12.2026, gelesen 10:5x): „die Fassade aus dem Raster bekommt im Umkreis echte Öffnungen (Glas durchsichtig, zerbrechlich als Zustand), innen Laibung und Brüstung (rund 0,9 m)“; `wahlen-h.md` WH6 (Lage = Achsmitte).
- `docs/plan/mechaniken-plan.md` Strang H (Stand 09.12.2026, gelesen 04:5x): Wortlaut, nahtlos, Umkreis 60 m, H0 „jedes Fenster des Rasters ist innen eine Öffnung an derselben Stelle (±5 cm)“.
- `docs/plan/strang-lauf.md` Punkt 7 (Prüfung zuerst, Ausgangswert, Gegenproben) und 8 (Grenzen) – Stand 09.12.2026.
- `docs/plan/bauzettel-innen-ab.md` (Spur E: Kern-Schnittstelle `boden`/`blockiert`/`sichtFrei`, Wege mit eigenem Gänger, Fensterblick) – Stand 30.11.2026.
- `docs/plan/architektur.md` 5a (Grundriss-Vorlagen, Stellflächen, Fensterblick) – Stand 18.11.2026.
- `docs/plan/bauzettel-raster.md` (Achsen, Rollen F/T/L/S/D/B/E, Erdgeschoss-Zonen, Obergeschosse je Geschoss wiederholt) – Stand 07.12.2026.
- `docs/plan/pruefer-vorlage.md` (zweiter Prüfer, Befunde sind Fehler).

## Annahmen H1b (vor dem Bau geprüft, 09.12., 10:5x)
1. Die Fassadenfelder liegen in `kitG[key]` (ein Puffer je Bild für die ganze Stadt), 8 Zahlen je Ecke, 6 Ecken je Feld in der Reihenfolge von `quad` (0 unten links, 1 unten rechts, 2 oben rechts, 5 oben links): gelesen in `welt_motor.html` Zeile 221/260 und im Raster-Code; im Ausgangslauf fand die Prüfung über jeder der 35 Öffnungen des Testhauses genau ein Feld.
2. `grp` ist im Raster-Code sichtbar (gleicher Block wie `gv`) und wird nur angehängt, nie umsortiert: `grp[key]=puffer(new Float32Array(grp[key]))` behält die Reihenfolge (Zeile 260).
3. Raster-Bilder haben keinen Eintrag in `KSKALA` (Bildkoordinaten 0–6, Teiler 6) und beginnen nicht mit „f“ (Modus 0): geprüft an `KSKALA` und `rasterKeys`.
4. `kitG`, `tex`, `prog`, `VS`, `NEBEL`, `KSKALA` sind oberste Namen des Motors (Zeilen 86–169) und aus der Schicht erreichbar.
5. WebGL2 hat `getBufferSubData`; `alpha:false` stört durchsichtiges Glas nicht (Mischen im Bild, nicht mit der Seite).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 04:5x)
1. `window.__raster.koerper` enthält nach dem Laden alle Körper mit Raster (nicht nur sichtbare): geprüft, 4 103 Körper, `D.haus` 8 142 Einträge – `RW` läuft beim Aufbau für jedes Haus einmal.
2. Achsmitte `c` liegt auf der Wandlinie `p[i] → p[i+1]` von `D.haus`: wird in HI2 mitgeprüft (Abstand ≤ 5 cm, sonst Datenfehler gemeldet, nicht Erzeugerfehler).
3. Obergeschoss-Feld ist ein Fenster, wenn sein Schlüssel nicht auf `_wand` endet: geprüft an `grundteile.json` (`og_wand` = `ri_wand`, `k_wand`, `e_wand`, `p_wand`), alle übrigen `*_og0…7` und `rp_og` zeigen Fenster.
4. Erdgeschoss-Band einer Fensterachse: `z + so` bis `z + eg − ge` (so, ge aus `RW`); Obergeschoss j: `z + eg + (j−1)·og` bis `+ og` – gelesen in `RW`.
5. Rollen: T Haustür, H Haustür in Ladenzeile, L Ladenfront (Tür), S Schaufenster, F Fenster, B Mauerstück, E Eckpfeiler, W glatte Wand an der Durchfahrt, D Durchfahrt (kein Raum, sondern Weg in den Hof) – `bauzettel-raster.md` 1 und 128.

## H2 Ladenräume je Ladenart (Lauf H 9, Auftrag 2026-12-09-1149-h2; entschieden nach Vorschlag, 09.–11.12., kippbar)
**Teilung (strang-lauf.md 6b „zu groß → teilen“):** H2a (dieser Lauf) Räume, Tresen, Lager, Vorlagen je Ladenart im Erzeuger und in der Schicht; H2b (nächster Lauf) „richtige Stores“ mit der Aktionsschicht M1: Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild und Werten, Kaufen.

### Verbindungsplan
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Erzeuger → Ladenmodul `src/k3/innen_laden.js` | `einrichten()` je Körper nach Räumen und Wänden; ändert nur EG-Räume des Ladens (art, laden, rolle) und legt `moebel`, `laeden` an | Wohnungen, Treppenhaus, Obergeschosse ändern sich | voller Lauf `k3-haeuser-innen.cjs --alle` alt gegen neu im selben Lauf (LH13) |
| Ladenart → Vorlage | `S.ladenArt` aus `art/karte3/wirtschaft.json` (Spiel: `D.k3w.laeden`, dieselbe Datei, F58) | Vorlage aus dem Namen geraten | HL2 gegen eigene Tabelle im Test |
| Möbel → Kollision, Sicht, Schuss | `frei()` sperrt Möbel (Figur r), `strahl()` hält zwischen y0 und y1; Boden unverändert | Tresen begehbar; Tresen sperrt Sicht über Kopfhöhe; Möbel vor Türen | HL5, HL6 |
| Plätze → H2b (Verkäufer, Kunde, Kasse), H4/H5 (Überfall, Deckung) | `haus(nr).laeden[]`: `kunde`, `verkaeufer`, `kasse`, `verkauf`, `lager`, `innentueren` | Platz unerreichbar oder auf derselben Seite des Tresens | HL4 |
| Schicht → Bild | Möbel als Grauraum-Kästen (wie H1c); Ladentüren L im Umkreis ausgeschnitten wie Haustüren (H1b) | Möbel im Bild anders als in der Kollision | Weltprüfung HL-W (gleiche Liste aus `haus(nr)`) |

### Was gebaut wird
1. `innen_laden.js`: je Ladentür (Achse L oder Ladentür der Karte) der Raum dahinter; Verkaufsraum = alle EG-Räume desselben Eigentümers, die ab der Tür ohne Wand und ohne Tür erreichbar sind; Lager = übrige Räume desselben Eigentümers (Tür dazwischen). Vorlage je Ladenart (WH40): theke, gast, schalter, bedienen, halle.
2. Tresen quer zur Tür (Rahmen der Ladentür), so tief im Raum wie möglich, 1,0 m hoch, 0,6 m tief, dahinter 0,9 m Verkäufergang, an einem Ende 0,9 m Durchgang; theke: Regal 0,4 m an der Wand hinter dem Gang (Waren an der Wand, H2b füllt es); gast: bis 4 Tische; bedienen: bis 3 Bedienplätze; schalter: Tresen über die ganze Breite bis auf den Durchgang; halle: ohne Tresen.
3. Kollision und Strahl im Erzeuger; Einbau in `haus_innen_schicht.js` (Grauraum-Kästen, Ladentür offen).

### Was nicht dazugehört
Verkäufer, Waren, Zettel, Kaufen (H2b); Einrichtung der Wohnungen (H3); neue Wände für ein Lager, wo der Grundriss keines hat (Befund für H3, wird gezählt); Bilder (0 von 5 fal); Namen; Karte und Generator.

### Prüfung (zuerst, `test/k3-laeden-innen.cjs`, HL0–HL9; Kopf der Datei)
Ausgangswert `art/karte3/h-innen/hl-vorher.txt`: HL1 rot (448 Läden ohne Eintrag), HL8 rot (Fassung 1 verlangte Schaufenster ab 0,75 m – widerspricht dem gemalten Sockel, auf das Soll umgestellt, LH7), Zeit rot. Gegenproben `--gegenprobe`: moebelweg → HL5, tresenzu → HL4, keinlager → HL7, tresentuer → HL6, vorlagegleich → HL2, ohneladen → HL1.

## Quellen
- `docs/plan/mechaniken-plan.md` Strang H, Paket H2 (Stand 09.12.2026): „Ladenräume je Ladenart, nahtlos (Schaufenster als große Öffnung, Tresen, Lager, Hinterzimmer); richtige Stores … Verkäufer hinter der Theke, Waren an der Wand“; woran fertig: „alle Läden mit Tür begehbar“.
- `docs/plan/geplant-nicht-im-plan.md` 09.12., 00:42 („richtige Stores wie früher“) und 00:43 (Sonderläden als Daten an vorhandenen Läden) – Stand 09.12.2026.
- `docs/plan/architektur.md` 4 („Ein Innenraum je Marke oder Ladenart, den sich alle Filialen teilen (Studie R35)“) und 5a (Vorlagen „Laden mit Hinterzimmer, Kneipe“; Laden: Tresen und Hinterzimmer) – Stand 18.11.2026.
- `docs/plan/bauzettel-innen-ab.md` Abschnitt 1 und 10 (Stellflächen Kasse, Kunden, Personal; Kneipe mit Tresen, Tischen, Lager) – Stand 30.11.2026.
- `docs/plan/bauzettel-raster.md` 2 (Ladenfront: Achse am Türpunkt, Nachbarachse Schaufenster) – Stand 06.12.2026.
- Maße Tresen 0,9–1,1 m hoch, 0,6 m tief, Gang dahinter 0,9 m: übliche Ladenbau-Maße (Wissen, nicht frisch belegt; eigene Wahl WH41).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 11:5x)
1. Die Ladenart steht in `art/karte3/wirtschaft.json` (`laeden[].art`, 476 Läden) und das Spiel liest dieselbe Datei als `D.k3w` (welt3.py Zeile 498): geprüft.
2. Alle 443 Ladentüren der Karte liegen an einem Körper mit Raster (HL0: 0 ohne Körper); 416 Raster-Achsen L tragen einen Laden aus `laeden` des Körpers; zusammen 448 Läden in 439 Körpern: gemessen.
3. Läden ohne Treppenhaus haben EG-Räume der Art „raum“ (Eigentümer R0), mit Treppenhaus „laden“ (L:Seite): gelesen in `innen_gen.js` (ownG).
4. Schaufenster S sind schon Öffnungen (H1); ihre Unterkante folgt dem gemalten Sockel (so 0,9–2,4 m): gemessen im Ausgangswert.

### Zweiter Prüfer H2a (Lauf H 9, 09.12.2026, 12:2x) – 27 Befunde, alle als Fehler behandelt
- **Behoben:** 7 (Treppenhäuser verschwanden: WH45 zurückgenommen; Messung `test/k3-laeden-og.cjs` mit gegen ohne Ladenmodul, 462 Körper, 0 anders – `art/karte3/h-innen/hl-og.txt`; vorher 8 Körper mit zusätzlichen Türen in den Obergeschossen durch die Lagerteilung, behoben); 8, 13, 14 (WH43 Fassung 2, WH45–WH48 eingetragen); 4 und 25 (Tischabstand 1,5 m, Raster in Metern); 15 (Ladentüren im Bild nur mit Ladenmodul offen); 24 (zweiter Laden in Räumen eines schon eingerichteten Ladens gilt als geteilt, überschreibt nichts); Gegenproben neu am heutigen Code (`hl-gegenprobe.txt`, 6 von 6).
- **Offen (Rest H2a, nächster Lauf):** 1–3 Vorlagen für Selbstbedienung (Supermarkt, Getränke, Klamotten …: Kasse an der Tür, Regalreihen), Hotel/Spielhalle/Fahrschule/Reisebüro, Waschsalon/Sonnenstudio – Zuordnung ist Design, als Frage an den Projektinhaber; 5 Kühltheke (Fleischer, Bäcker höher/tiefer); 6/21 Wand zwischen zwei Läden; 9 ein Innenraum je Marke (Ketten); 10 Hinterzimmer zusätzlich zum Lager; 11 längs gestellte Tresen als Ausweg (Wahl, nicht in WH42); 12 Abstand zu Treppenlöchern ungeprüft; 16 Möbel je Vorlage ungeprüft (Regal, Tische, Plätze); 17 Innentüren aus dem Prüfling; 18 Gang- und Durchgangsbreite ungeprüft; 19 Lage des Tresens ungeprüft; 20 Lager nur ab 40 m², keine Obergrenze, Bank-Schalter offen; 22 Welttest nur zwei Läden, keine K-Türen, keine Formgleichheit Bild/Kollision; 23 Zeitmessung gegen einen anderen Grundriss; 26 Node-Tests laden das Modul immer; 27 Raum mit Stiege wird Laden.

### H2a Rest (Lauf H 11, 09.12.2026, 15:48–; Auftrag 2026-12-09-1548-h2a; Wahlen WH56–WH62)
**Prüfung zuerst (Fassung 3 von `test/k3-laeden-innen.cjs`):** HL10 Möbel je Vorlage (Befund 16), HL11 Verkäufergang ≥ 0,8 m (Befund 18), HL12 Kunde näher an der Tür als der Verkäufer, Tresen ≥ 1,3 m von der Tür (Befund 19), HL13 nichts auf der Treppe, Antritt erreichbar und 0,6 m frei (Befund 12; Fassung 1 „0,6 m von jeder Treppe“ vor dem Ausgangswert verworfen, LH25). Ausgangswert am Stand Lauf 9 `art/karte3/h-innen/hl-vorher-lauf11.txt`: HL10 rot 8, HL12 rot 4 (HL11, HL13 grün). Gegenproben neu `ohnetische`, `regalgang`, `platztausch`, `treppennah` (letztere über alle grünen Körper mit Lauf im EG, die Stichprobe trifft Läden mit Treppe kaum): **10 von 10 rot** (`hl-gegenprobe-lauf11.txt`). Offen: Befund 17 (Innentüren aus dem Prüfling), 22 (Welttest), 23 (Zeit gegen anderen Grundriss), 26 (Node lädt das Modul immer).

**Gebaut:** WH56 (Ladentür nie ins Treppenhaus, Hoftür), WH58 (Tische neben dem Tresen), WH59 (Kunde näher an der Tür), WH60 (schmaler Gang hinter der Ladentür), WH61 (Kunde/Verkäufer frei, keine Wand dazwischen), WH62 (Lagerstreifen bei Teilung in der Tiefe). Prüfung HI5 in `k3-haeuser-innen.cjs`: Hoftür des Erzeugers zählt als Hauseingang, wenn das Soll nur Ladentüren hat (Bedingungen wie WH7; ohne eigene Gegenprobe – offen).

**Annahmen (vor dem Bau an den Daten geprüft):**
1. Die 23 Befunde „hinter der Tür treppenhaus“ sind keine falsch erkannten Türen: in 21 Fällen liegt die Ladentür genau auf einer Raster-Achse L (0,0 m) bzw. 1,2 m daneben (Plattenbauten), in 2 auf einer Achse F (Imbiss ohne Raster-Laden); gemessen mit `/tmp`-Auszug, Liste im Lauf.
2. In 12 der 23 Fälle sitzen vier Läden der Karte am selben Punkt (103443, 105342, 105343) – Kartendatum, nicht Erzeuger (keine Kartenänderung erlaubt).
3. Die Läden ohne Lager haben fast alle (27 von 29) Treppenhaus und Teilung in der Tiefe; ihr hinteres Band gehört der Hinterwohnung oder die Wand dorthin fehlt wegen der Treppe: gemessen mit einer Ausgabe der Eigentümer je Zelle.

**Stand** (alle 448 Läden, `hl-lauf11.txt`): HL1 4 (nur 103443, vier Läden an einer Tür), HL3 3 und HL4 18 (105342/105343/104889: vier Läden an einer Tür bzw. Bank-Schalter an einer Wand), HL7 27 (Lager braucht neue Wände – „Was nicht dazugehört“), HL12 3 (Ersatzlage, WH59); grün HL2, HL5, HL6, HL8–HL11, HL13. Zeit Mittel 19 ms, höchstens rund 200 ms (Grenze 150, rot wie vorher; gemessen, während zwei volle Läufe liefen). Voller Lauf aller 4 103 Körper alt gegen neu: siehe Kurzstand.

### H2a Rest, Teil 2 (Lauf H 12, 09.12.2026, 17:48–; Auftrag 2026-12-09-1748-h2a; Wahlen WH63–WH66)
**Prüfung zuerst (Fassung 4 von `test/k3-laeden-innen.cjs`):** HL14 Möbel vor Fenstern (kein Möbel über der Brüstung 0,6 m hinter der Mitte ±0,3 m einer Fensterachse F/S des EG; Fassung 1 mit Achsbreite − 0,2 m maß Regale neben dem Loch, vor dem Ausgangswert verworfen, LH21); HL14 läuft über alle Körper mit Läden oder Achse L (416), nicht nur über die mit Ladentür der Karte; HL1-Zusatz für mehrere Läden an einer Tür (WH64). Ausgangswert am Stand Lauf 11 `art/karte3/h-innen/hl-vorher-lauf12.txt`: HL14 rot 9. Gegenproben neu `fenstervoll` (HL14), `tuerteilen` (HL1, über die Körper mit mehreren Läden an einem Punkt), `lagertuerzu` (HL7, über die Körper mit neuer Lagerwand). `k3-haeuser-innen.cjs` lädt die Ladenarten wie das Spiel (LH28).

**Gebaut:** WH63 (Fensterzonen frei), WH64 (ein Laden je Tür, die anderen ohne Raum), WH65 (Ladentür gegenüber dem Treppenhaus), WH66 (Lager mit neuer Wand und Tür; damit fällt „neue Wände für ein Lager … nicht in H2a“ aus „Was nicht dazugehört“ – Frage 10 nach Vorschlag), offene Durchgänge 0,6 m frei von Möbeln.

## Quellen
- `docs/plan/mechaniken-plan.md` Strang H, Paket H2 (Stand 09.12.2026): „Tresen, Lager, Hinterzimmer“; woran fertig: „alle Läden mit Tür begehbar“.
- `docs/plan/mechaniken-plan.md` Abschnitt 4b (Stand 09.12.2026): Vorgaben statt Warten – offene Fragen 9 und 10 nach dem Vorschlag im Kurzstand H gebaut, kippbar.
- `docs/plan/strang-lauf.md` Punkt 7 und 11 (Stand 09.12.2026, 01:30): Prüfung zuerst, Gegenproben, kein Warten auf Antworten.
- `docs/plan/kurzstand-h.md` Fragen 9 und 10 (Stand Lauf H 11, 09.12.2026, 16:5x): Vorschläge „der erste bekommt den Laden“ und „neue Wand“.
- `docs/plan/lehren-h.md` LH13, LH21, LH27 (Stand 09.12.2026): voller Lauf alt gegen neu, Grenzen vor dem Ausgangswert gegen die Daten halten.

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 17:5x)
1. Der rote Körper 106624 (HI2) liegt an einem Regal vor einem Fenster: geprüft (Regal 914,4–914,8 × 1111,9–1116,5 hinter dem Fenster bei 914,6); im Spiel ist der Laden L302 eine Kneipe (`wirtschaft.json`) – die Abnahme baute ohne Ladenart (LH28).
2. Die drei Plattenbauten tragen je vier Läden am selben Kartenpunkt (≤ 0,1 m): geprüft mit `ladenTueren` im Test (103443, 105342, 105343).
3. Die 27 Läden ohne Lager haben entweder kein Lager-Stück (Hinterwohnung) oder eine Lücke in der Wand wegen der Stiege, oder ihre Nebenräume sind ohne Weg (107008): an 101014, 101608, 107008 nachgesehen.
4. Fensteröffnungen des EG tragen im Erzeuger `d` und `n` (innen): gelesen in `innen_gen.js` Zeile 85.

### H2a Rest, Teil 3 – Zeit (Lauf H 13, 09.12.2026, 18:49–; Auftrag 2026-12-09-1849-h2a; Wahl WH67)
**Was:** nur die Rechenzeit des Ladenmoduls (und `abst` im Erzeuger), **kein anderes Ergebnis**. **Was nicht:** keine Regel, kein Grundriss, keine Prüfgrenze geändert; HL3/HL7/HL12 bleiben offen (nächster Lauf).
**Was unbemerkt falsch sein kann:** eine schnellere Rechnung gibt in Randfällen ein anderes Haus. **Gemessen mit:** `test/k3-innen-gleich.cjs` (neu): alter Erzeuger (Stand Lauf 12) gegen neuen, Körper für Körper das ganze Haus als JSON, mit den Ladenarten wie im Spiel – Ausgangswert: Zeit `hl-vorher-lauf13.txt` (Mittel 33,1 ms, höchstens 416 ms, rot); Gegenprobe: ein falscher Kurzweg (Zusammenhang nicht geprüft) macht 68 von 416 Ladenkörpern anders (`h2a-gleich-gegenprobe-lauf13.txt`).
**Wo die Zeit lag (Profil, größter Körper 103168: Hafenkneipe L008 in einer Halle 43 × 139 m, 3 200 m² Verkauf):** Weg-Probe der Lagerwand, Raster der Tresen-Lagen (82 000 Punkte), Flutungen je Tresen- und Tischversuch über die ganze Halle, `Math.hypot` (in V8 langsam).
**Gebaut:** Räume, Fenster und Wandstücke in Fächern (Antwort wie die Suche der Reihe nach bzw. Minimum); Möbel einmal je Flutung ins Raster; Nachbarn ohne neue Felder; Weg-Probe hält bei „irgendein Lager erreicht?“ beim ersten Treffer; `flutOk` flutet nicht mehr die ganze Halle: R = von der Tür ohne die neuen Möbel erreichbar, B = von ihnen gesperrt – jede Teilfläche von R ohne B grenzt an B, liegen alle Nachbarn von B in einer Teilfläche, ist R ohne B zusammenhängend (sonst volle Flutung wie vorher); Innentür-Abstand als Quadrat; `abst` mit `Math.sqrt` statt `Math.hypot`.
**Ergebnis:** `hl-lauf13.txt` Zeit **Mittel 11,4 ms, höchstens 147 ms – grün** (Grenze 150: knapp, ein langsamerer Rechner kann es wieder rot machen); alle **4 103 Körper Byte-gleich** zum Stand Lauf 12 (`h2a-gleich-lauf13.txt`, zweimal: nach den Fächern und nach dem letzten Schritt); Gegenproben HL 13 von 13 rot (`hl-gegenprobe-lauf13.txt`); HL3 1, HL7 2, HL12 2 unverändert rot. Weil jedes Haus gleich bleibt, gilt der volle Lauf aus Lauf 12 (3 909 von 4 103 ganz grün) weiter – er wurde nicht wiederholt.
**Hinweis für den Projektinhaber (Frage 11):** die langsamsten Körper sind riesige Hallen am Hafen, in denen ein einziger kleiner Laden (Hafenkneipe, Imbiss) die ganze Halle bekommt – 3 200 m² Kneipe mit 2 600 m² Lager, Tresen 22 m hinter der Tür.

## Quellen
- `docs/plan/kurzstand-h.md` „Nächstes Paket“ (Stand Lauf H 12, 09.12.2026, 18:4x): Zeit Mittel ≤ 25 ms, höchstens 150 ms.
- `test/k3-laeden-innen.cjs` Kopf (Fassung 4, Stand 09.12.2026): Zeit = Zusatz der Läden je Körper beim ersten Aufruf.
- `docs/plan/lehren-h.md` LH9, LH13 (Stand 09.12.2026): Mittel und Höchstwert; alt gegen neu im selben Lauf.
- `docs/plan/strang-lauf.md` Punkt 8 (Stand 09.12.2026): Prüfer nicht lockern – die Grenze 150 ms bleibt.

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 18:5x)
1. Der Höchstwert kommt von wenigen großen Körpern, nicht von allen: geprüft mit einem Zeitprofil je Körper (103168 365 ms, 100485 270 ms, Rest ≤ 130 ms).
2. Die Möbel einer Flutung sperren nur Punkte, die vorher frei waren (`flut([])` ist die Obermenge): gelesen in `innen_laden.js` (frei3 = basis und keine Möbel; basis enthält schon die Möbel anderer Läden).
3. `flutOk` braucht nur ja/nein (Aufrufer lesen keinen Rückgabewert außer dem Wahrheitswert): an allen drei Aufrufstellen nachgesehen.
4. Die Ergebnisse des Erzeugers hängen an Abständen nur über Vergleiche und `r3`: durch den Vergleich aller 4 103 Körper gemessen, nicht nur angenommen.

### H2a Rest, Teil 4 (Lauf H 14, 09.12.2026, 19:49–; Auftrag 2026-12-09-1949-h2a; Wahlen WH68, WH69)
**Was:** die letzten roten Läden HL3 104889, HL12 101342/105998, HL7 102292/107397. **Was nicht:** keine Prüfregel geändert oder gelockert, keine Karte, kein Generator, keine Hauptfassung (H2a erst fertig, wenn alles grün ist).
**Nachgesehen vor dem Bau (Grundrisse gezeichnet, nur zum Ansehen in /tmp):** HL3 und HL12 – der Erzeuger irrte, nicht die Regel: bei allen drei Schaltern führt die Ladentür in einen Seitengang neben dem Treppenhaus; der Kunde kommt von hinten in den Raum. Der Erzeuger stellte den Kunden immer auf die Seite zur Fassade der Tür (101342, 105998: Verkäufer näher an der Tür) bzw. stellte den Schalter in den Flur hinter dem Treppenhaus, wo er nicht über die Breite reichen kann, ohne den einzigen Weg zum Kundenraum zu sperren (104889). HL7 107397: der einzige Raum hinten grenzt an die Wand des Treppenhauses und fiel unter die 0,5-m-Regel, die für die offene Stiege im Laden gedacht ist. HL7 102292: jeder Raum ist ein Durchgang – Ladentür, Haustür mit Stiege im Laden, zwei Durchgänge zu den Nachbarkörpern 102293 und 106844 (Wohnkörper ohne eigene Tür, WH7); dort passt kein Lager ohne Wand mitten im Raum → Frage 12.
**Was unbemerkt falsch sein kann:** die neue Suche ändert auch Läden, die heute grün sind; eine getauschte Seite stellt den Verkäufer ans Fenster oder vor eine Tür. **Gemessen mit:** `test/k3-innen-gleich.cjs` (alle 4 103 Körper alt gegen neu), `test/k3-haeuser-innen.cjs --nr` auf den geänderten Körpern alt gegen neu, `test/k3-laeden-innen.cjs` (alle Läden, Gegenproben Fassung 5: `ohneflip`, `ohnezone2`). Ausgangswert `hl-vorher-lauf14.txt` (HL3 1, HL7 2, HL12 2, Zeit höchstens 159 ms rot).
**Gebaut:** WH68 (Schalter mit getauschten Seiten, nur wenn kein voller Schalter ohne Tausch passt), WH69 (Lager an ummauertem Treppenhaus im zweiten Durchgang, erst gerechnet, wenn der erste nichts fand).
**Ergebnis:** siehe Kurzstand H, Lauf 14.

## Quellen
- `docs/plan/kurzstand-h.md` „Nächstes Paket“ (Stand Lauf H 13, 09.12.2026, 19:2x): HL3 104889, HL12, HL7 102292/107397; „erst nachsehen, ob die Regel oder der Erzeuger irrt; Prüfer nicht lockern“.
- `test/k3-laeden-innen.cjs` Kopf HL3 (Fassung 2, LH20: „Schalter ≥ 60 % der Breite“), HL7, HL12 (Fassung 3, Befund 19).
- `docs/plan/wahlen-h.md` WH7 (Körper ohne eigene Tür, Stand 09.12.2026), WH59 (Ersatzlage), WH66 (Lager mit neuer Wand).
- `docs/plan/strang-lauf.md` Punkt 8 (Stand 09.12.2026): Prüfer nicht lockern; `lehren-h.md` LH24 (Ersatz einer Grenze nur aus der Sache).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 19:5x)
1. Der Kunde der drei Schalter kommt von hinten: geprüft mit einer Flutung von der Ladentür (wegDiff −36 bis −59 Rasterpunkte für die Lagen der alten Suche) und an den gezeichneten Grundrissen.
2. Ein Schalter über 60 % der Breite in 104889 an der alten Stelle sperrt den Weg: geprüft – an der Stelle ist der Flur über dem Treppenhaus der einzige Weg von der Tür zu den großen Räumen (Zeilen der Tresen-Suche: freie Breite 9,8 m nur in 6,7–7,9 m Tiefe, darunter die Wand des Treppenhauses).
3. Die Zone, die 107397-G0-20 ausschloss, ist ein ummauertes Treppenhaus (in `zonen`, nicht `stiegeZ`): nachgesehen (Debug-Ausgabe `zone true, stiege false`).
4. 102292 hat keinen Raum ohne Durchgang: nachgesehen – Raum 1 Stiege, 2 und 3 Durchgang Z zu 102293/106844 (Wohnkörper ohne eigene Tür), 0 Ladentür.

### H2a Rest, Teil 5 (Lauf H 15, 09.12.2026, 20:49–; Auftrag 2026-12-09-2049-h2a; Wahlen WH70, WH71)
**Was:** Frage 12 nach Vorgabe 4b (Vorschlag: Wohnkörper bekommen nie einen Zugang durch einen Laden, sondern eine Hoftür), danach Frage 11 (Hallen). **Was nicht:** keine Prüfregel gelockert, keine Karte, kein Generator; Hauptfassung erst, wenn H2a ganz grün ist.
**Prüfung zuerst:** `test/k3-laeden-innen.cjs` Fassung 6, neue Regel **HL15** (kein Durchgang „durchgang“ auf Höhe des EG mündet 0,4 m dahinter in einen Raum art „laden“). Ausgangswert `hl-vorher-lauf15.txt`: **HL15 rot, 89 Durchgänge in 75 Läden** (von 104 Durchgängen im EG von Ladenkörpern; die übrigen 15 münden in Wohnungen oder Flure). Gegenproben neu: `zugladen` (Prüfung WH70 aus) → HL15, `ohnelagerflut` → HL7.
**Was unbemerkt falsch sein kann:** ein Körper ohne Tür verliert jeden Zugang (Hoftür nicht möglich) oder hängt an einem Nachbarn ohne Tür; Räume im Laden verschieben sich (Lager weg); Häuser werden je nach Reihenfolge des Aufrufs verschieden (Probebau im Zwischenspeicher). **Gemessen mit:** `k3-innen-gleich.cjs` alle 4 103 Körper alt gegen neu, `k3-haeuser-innen.cjs --nr` auf allen geänderten Körpern alt gegen neu, `k3-laeden-innen.cjs` über alle Läden, Gleichheit mit und ohne Wiederverwendung des Probebaus.
**Gebaut:** WH70 (`zugaenge` in `innen_gen.js`: Probebau des Ladennachbarn, verbotene Paare, Hoftür vor Nachbarn ohne Tür), WH71 (`innen_laden.js`: Lagerwand prüft mit derselben Flutung), Wiederverwendung des Probebaus (`vorbau`, nur mit dem endgültigen Zugang).
**Ergebnis:** `hl-lauf15.txt` **ALLES GRÜN** (HL1–HL15 über alle 448 Läden, Zeit Mittel 16,7 ms, höchstens 150 ms – an der Grenze; alt im selben Container `hl-alt-lauf15.txt` 12,5 / 224 ms rot, ein zweiter Lauf neu 15,7 / 157 ms rot: die Zeit streut um die Grenze, Ausreißer sind die Hafenhallen, Frage 11). Alle Körper alt gegen neu: **176 anders** (`h2a-gleich-lauf15.txt`); Raum-Prüfung dieser 176 alt gegen neu: ganz grün **124 → 144**, HI2 46 → 15, HI5 80 → 55, **kein Körper neu rot** (`h2a-betroffen-alt|neu-lauf15.txt`). Mit und ohne Wiederverwendung des Probebaus 4 103 von 4 103 gleich (`h2a-gleich-vorbau-lauf15.txt`). Gegenproben **17 von 17** rot (`hl-gegenprobe-lauf15.txt`). 102292: 106844 bekommt eine Hoftür, 102293 den Durchgang zu einem Nachbarn mit eigener Tür; der hintere Raum (5,5 m²) ist Lager.

## Quellen
- `docs/plan/kurzstand-h.md` Frage 12 (Stand Lauf H 14, 09.12.2026, 20:1x): Vorschlag „Wohnkörper bekommen nie einen Zugang durch einen Laden, sondern eine Hoftür … mit Prüfung zuerst – zählen, wie viele Läden Durchgang zu Wohnkörpern sind“.
- `docs/plan/mechaniken-plan.md` Abschnitt 4b (Stand 09.12.2026): ohne Antwort gilt der Vorschlag.
- `docs/plan/wahlen-h.md` WH7 (Zugang ohne eigene Tür), WH66 (Lagerwand), Stand 09.12.2026.
- `docs/plan/lehren-h.md` LH13, LH29, LH31, LH35 (Stand 09.12.2026): voller Vergleich, Mengenvergleich, Grundriss ansehen.

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 20:5x)
1. Die Durchgänge in Läden kommen alle von Körpern ohne eigene Tür (WH7): geprüft – `durchgang` entsteht nur in `zugaenge` (einzige Stelle mit `art: 'durchgang'`).
2. Ein Durchgang auf Höhe des EG des Ladenkörpers mündet in dessen EG: geprüft – y0 auf der Seite des Nachbarn ist die Ebene, die h.z am nächsten liegt; die Regel nimmt nur |y0 − z| ≤ 0,3 m.
3. Die Hoftür-Regel von `bau` greift, wenn `zugaenge` keinen Durchgang liefert: geprüft (Zeile „if (!tueren.length)“), dieselbe Bedingung steht in `hofMoeglich`.
4. Der Probebau hängt nur vom Haus ab (bau ist rein): geprüft durch den Vergleich mit und ohne Wiederverwendung (4 103 gleich) und HL9 (zweiter Aufruf gleich).

### Zweiter Prüfer H2a Teil 5 (Lauf H 15, 09.12.2026, 21:3x–21:4x; 7 Befunde, alle als Fehler behandelt)
1. WH70 ließ 27 Körper ohne Weg nach draußen (Ketten von Körpern ohne Tür) – **echt**; neu Prüfung `test/k3-zugang.cjs` HZ1 (vor der Änderung, Ausgangswert `hz-vorher-lauf15.txt` 27 neu), behoben mit **WH73** (Hoftür zuerst, sonst doch durch den Laden): 0 eingesperrt (alt 10), Gegenprobe `ohneausweg` rot.
2. Text des Sprungpunkts zu 102292 stimmte nicht – Sprungpunkt auf 100938 (L111) gelegt; 102292 ist nach WH73 eine Ausnahme (Frage 13).
3. Keine Prüfung maß „jeder Körper kommt hinaus“ – HZ1 (siehe 1); HL15 nimmt nur noch Durchgänge aus, hinter denen kein Körper eine Tür oder eine mögliche Hoftür hat (Funktion `ausweg`, aus dem Soll).
4. Bei 100485 und 106014 liegt die Haustür im Raum des Ladens; die übrige Halle erreicht man nur durch das Tor im Laden – **bleibt so** (Hallenlager, keine Bewohner; Kartendatum), steht in WH72; eine eigene Hallentür bräuchte eine Öffnung in der Fassade.
5. HL16 maß die Trennung Laden/Halle nicht – Fassung 8: Strahl über die gemeinsamen Kanten, höchstens 2,25 m offen; Gegenprobe `hallenoffen` (Erzeuger) rot an 103168 (41 m offen).
6. HLW6 konnte nicht rot werden (Tresen stoppte nach 0,5 m) – Start 1 m hinter der Tür, Richtung auf den nächsten Raum der Halle, Weg > 0,5 m verlangt; Gegenprobe `?hausinnen=hallenoffen` rot (Figur läuft 14 m in die Halle).
7. Randfälle: Tor/Tür ohne Stück ≥ Breite + 0,6 m schloss alles – jetzt bleibt es offen; Lager hinter vorhandener Tür ohne Größengrenze – jetzt ≤ 250 m² gesamt; mehrere Tore – `eintrag.tore` als Liste. `tuerZw` mit offenen Durchgängen: `sz0` enthält nur Stürze ohne `voll` (nachgesehen), kein Fehler.
Nicht geprüft (Prüfer): WH71 `flutPruef` an gemeinsamen Rändern (Raumzuordnung `drin` gegen `raumIdx`) – offen.

## Fenster aufs gemalte Bild (Lauf H 20, 10.12.2026, 02:48–03:3x; Auftrag 2026-12-10-0248-hfenster; Frage 8) – **ausgesetzt 10.12., 03:14**
**Was:** Tabelle gemaltes Fenster je Bild (`art/karte3/h-innen/fensterbild.json`, Blätter `fensterbild-0..7.png`), Schicht H1b legt das Loch darauf (WH95, WH96), nur mit `MH_HF=1` (seit Lauf H 25: `MH_HF8=1`; `MH_HF=1` ist jetzt der Fassaden-Planer). **Nicht:** Erzeuger, Kollision, Raster, Bilder, Hauptfassung. 0 fal-Bilder.
**Prüfung zuerst:** `test/k3-fensterbild-welt.cjs` HF8a–d (Loch aus den uv der gezeichneten Rahmenstücke gegen die Tabelle; Markise L145; Abdeckung; Innenwand vor dem Loch als Mengenvergleich). Ausgangswert `hf8-vorher-lauf20.txt` (783 von 783 Feldern daneben, Markise L145 weg, HF8d 48 Wände schon vor der Achsöffnung); mit Tabelle `hf8-lauf20.txt` ALLES GRÜN (26 Häuser, 783 Felder, größte Abweichung 0,085 nur an 6 geklemmten Feldern); Gegenproben `achse` (HF8a/b) und `ohneklemme` (HF8d) rot; HF1–HF7, HW1–HW8, HLW grün auf der Probe. Ohne Schalter Löcher wie vorher (`hf8-ohne-schalter-lauf20.txt`). Bild `hf8-l145-vorher-nachher.png`.
**Zweiter Prüfer:** 22 Befunde, nicht behoben (ausgesetzt) – `art/karte3/h-innen/pruefer-fensterbild-lauf20.md`; wichtig fürs Fassadensystem: Loch, Türdurchgang und Bild aus einer Quelle; Bögen, zugenagelte und verklebte Fenster als eigene Teile.

## Quellen
- `docs/plan/kurzstand-h.md`, Antworten 10.12., 01:4x, Frage 8 (Stand 10.12.2026, 02:2x): „Fensterlöcher genau auf das gemalte Fenster (Tabelle je Bild)“.
- `docs/plan/befund-ladenfront.md` (Stand 10.12.2026, 02:1x): Schaufensterloch 1,03–3,76 m nimmt die Markise weg; Prüfstelle 102455/L145.
- `docs/plan/wahlen-h.md` WH34 (Stand 09.12.2026): Vorschlag „Tabelle Glasfläche im Bild“ für später.
- `docs/plan/lehren-h.md` LH17, LH19, LH29 (Stand 09.12.2026): Prüfpunkte aus dem gemessenen Feld, Mengenvergleich.

## Annahmen (vor dem Bau an den Daten geprüft, 10.12., 02:5x)
1. Ein Fassadenfeld zeigt das ganze Bild (uv 0–6, Skala 6): geprüft im Motor (`texture(T,vuv/skala)`, KSKALA ohne Fassadenbilder) und in der Probe (alle 783 Felder uv 0/6).
2. v = 0 ist der obere Bildrand: geprüft – Feldecke unten trägt v = 6, Türen liegen im Bild unten.
3. Gespiegelte Felder vertauschen u: geprüft – 236 von 783 Feldern mit u (6, 0), HF8a dort grün.
4. Platzhalter `rp_*` haben kein gemaltes Fenster: geprüft am Bild (einfarbige Fläche mit Rand) – ohne Tabelleneintrag.

## Lager offen (Lauf H 29, 10.12.2026, 11:50–; Auftrag 2026-12-10-1150-lager-offen; Frage 10 beantwortet)
**Was:** Der Lager-Schritt des Ladenmoduls (`src/k3/innen_laden.js`, `lagerWand`) zieht keine neue Wand und keine Tür mehr; der entfernteste passende Raum wird offenes Lager (WH114). Regal in diesen Läden ≥ 0,9 m von Innentüren (WH115). **Nicht:** Halle-Lager (WH72), Obergeschosse, Schicht, Bilder, Kisten/Darstellung des Lagers, Motor, Karte. 0 fal-Bilder, keine Namen.
**Prüfung zuerst** (`test/k3-laeden-innen.cjs` Fassung 10): HL17 keine Wand im Laden-EG, die der Erzeuger ohne Lager-Schritt (`keinewand2`) nicht auch zieht; HL18 das vom Lager-Schritt gemachte offene Lager liegt hinten (Mitte weiter von der Ladentür als der Schwerpunkt der Verkaufsfläche), zählt seine Fälle (LH52). Gegenproben `lagerwand` → HL17, `lagervorn` → HL18.
**Ausgangswert** (`art/karte3/h-innen/lager-offen/hl-vorher-lauf29.txt`, Erzeuger vor dem Lauf): HL17 rot an 24 Körpern; HL1–HL16 grün.
**Abnahme:** alle Läden HL1–HL18 grün (Zeit wie vorher: höchstens bei 101342 schon rot, Lauf 19), alle Körper alt gegen neu (`k3-innen-gleich.cjs`), Gegenproben rot.

## Quellen
- `docs/plan/kurzstand-h.md`, Antworten 10.12., 01:4x, Frage 10 (Stand 10.12.2026, 11:2x): „Läden ohne Lager bekommen hinten einen **offenen Bereich, keine neuen Wände** (WH66 kippen – Prüfung zuerst)“.
- `docs/plan/wahlen-h.md` WH66, WH69, WH71, WH72, WH108 (Stand 10.12.2026): bisherige Lagerwand und ihre Kandidaten.
- `docs/plan/lehren-h.md` LH36, LH37, LH51, LH52 (Stand 10.12.2026): dieselbe Weg-Probe, alle Körper alt gegen neu, Herkunft jeder Eingabe, Teilprüfung zählt ihre Läufe.
- `docs/plan/mechaniken-plan.md` Strang H (Stand 10.12.2026): Häuser begehbar, Läden „richtige Stores“.

## Annahmen (vor dem Bau an den Daten geprüft, 10.12., 11:5x)
1. HL7 verlangt kein abgetrenntes Lager, nur einen Raum mit rolle „lager“ – geprüft im Kopf und Code von `k3-laeden-innen.cjs` (HL7: ≥ 4 m², ohne Ladentür, erreichbar).
2. Die neuen Wände stammen nur aus `lagerWand` – geprüft: HL17 mit Bezug `keinewand2` ist am alten Erzeuger an 24 Körpern rot und am neuen grün; andere Wände des EG gleich.
3. Ein Lager hinter einer Tür ist unten offen, oben Sturz – geprüft am Ausgangswert: ohne Stürze galten 374 Lager als „offen“; HL18 zählt Wand und Sturz.
4. „Hinten“ als Abstand zum Kundenplatz passt nicht (Kunde steht oft tief im Laden) – geprüft: 132 alte Lager „vorn“; jetzt Schwerpunkt der Verkaufsfläche, nur Lager des Schritts gewertet (11 alte offene Lager der Plattenbauten liegen vorn, gezählt).
