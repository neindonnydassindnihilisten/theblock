# Bauzettel Spur E – Innenräume (E1 Betreten und Verlassen, E2 zwei Räume im Grauraum)

Auftrag 2026-11-29-2319-ausbau-e (Okay: Fragerunde des Projektinhabers 29.11.2026, 22:55–23:0x, Wortlaut im Auftrag). Zweig `claude/ausbau-innen` ab `f9005ac`. Niemand schaut zu: jede Wahl steht in `wahlen-e.md` (kippbar).

## 0. Ausgangslage (gemessen 29.11.2026, 23:2x)
- Im Spiel gibt es keine Innenräume. Läden, Wohnungen, Betriebe sind Punkte mit Tür. Das Kesselhaus besteht aus 20 Körpern (`sonderbauten.py`), alle massiv: Kollision am ganzen Grundriss (`blockiert` im Motor, Raster `KG`), Wände und Dach in einem Puffer (`koerper`).
- Der Motor kennt zwei Ebenen nur über Brückenplatten (`deck`, `bodenY(x,z,ref)`: wer unten läuft, bleibt unten). Er kennt drei Sichten (oben, Schulter, Brust) und den Flug; keine isometrische Sicht.
- Hauptspieldatei `dist/der-block-karte3.html` aus `haeuser_probe.py` neu gebaut: **byte-gleich** mit dem Stand im Zweig (Ausgangswert für „ohne Schalter byte-gleich“).

## 1. Verbindungsplan (womit verbunden, was nie passieren darf, wie gemessen)
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Motor ↔ Kern `src/k3/innen.js` | der Motor fragt `boden`, `blockiert`, `schritt`, `schnitt`; der Kern ändert den Motor nie direkt, er gibt Handlungen zurück (Figur setzen, Blende) | Kern liest Motor-Variablen; Ergebnis hängt von der Bildrate ab | Node-Test ohne Motor; Ladetest mit Rechenschritten im echten Motor |
| Motor ↔ Spielwelt draußen | Haken nur in der Probe (`INNEN=1`): Körper der Hülle ohne Kollision (Wände kommen aus den Daten mit Tür), Dach in eigenen Bereichen des Körperpuffers | Hauptspieldatei ändert sich; draußen fällt man durch, läuft durch Wände oder sieht anders als vorher (außer Tür und Fenster) | Hauptspieldatei und Gamedesign-Probe ohne Schalter byte-gleich gegen `f9005ac`; Kollision draußen am Grundriss geprüft |
| Kern → Spielstand (Spur A, A11a) | `I.speichern()` / `I.laden(s)`: Raum, Lage, Blick | Laden setzt den Spieler in einen Raum, den es nicht gibt, oder ins Leere | Node-Test: speichern drinnen, laden, gleiche Lage; kaputter Stand → draußen vor der Tür |
| Kern → Polizei/NPC (Spur A/C) | `I.spielerDrinnen()`, `I.raum()`, `I.abonniere(fn)` mit `betreten`/`verlassen`, `I.sichtFrei(ax,az,bx,bz)` | Zeuge draußen sieht durch Wände; Spieler im Schnitt-Raum ist von draußen sichtbar | Node-Test der Sichtlinie durch Wand, Tür, Fenster |
| Kern → Überfall (Spur A, A12b) | `I.stellflaechen(raum, zweck)` (Kasse, Tresor, stiller Alarm, Kunden, Personal, Auslage) | Stellfläche liegt außerhalb des Raums oder in einem Möbel, das sie nicht tragen darf | Node-Test: jede Stellfläche im Raum, auf einem Boden, Tresor im Hinterzimmer, Alarm unter dem Tresen |
| fremde Kerne | **nicht geändert** (fahren.js, verkehr.js, Kerne der Spuren A–D); Verbindung steht im Kurzstand für den Zusammenführ-Lauf | – | `git diff f9005ac --stat` |

## 2. Was gebaut wird
1. **Daten** `daten/innen/kesselhaus.json` (Einzelstück, Rahmen des Kesselhauses aus `sonderbauten.py`: s vom Tor ins Werk, q nach rechts) und `daten/innen/laden-hinterzimmer.json` (Vorlage, Rahmen u entlang der Front, v in den Raum). Je Raum: Art (`nahtlos`/`schnitt`), Böden, Empore, Treppe, Geländer, Säulen, Möbel als Kästen mit Platzhalter-Namen in eckigen Klammern, Öffnungen (Tür, Fenster), **Stellflächen** (Zweck, Lage, Ebene). Weitere Vorlagen folgen mit derselben Form.
2. **Platzieren** `tools/karte3/innen_daten.py` → `art/karte3/innen/innen-daten.json` (Weltkoordinaten): Kesselhaus auf seine Hülle (Körper `anbau` vorn, `haupt`, `fluegel`, `anbau` links), Wände aus den Kanten der Hülle mit Tür (an `tuer` des Anbaus) und zwei Fenstern im Flügel; Laden-Vorlage auf einen echten Laden (Wahl W4), Raum an eigenem Ort 400 m über der Tür. Dieselbe Datei lesen Spiel und Test (F58).
3. **Kern** `src/k3/innen.js` (Hülle wie `fundament.js`, Node und Browser, kein Zufall nötig): Lage (drinnen/draußen, welcher Raum, Ebene), Boden je Ebene, Kollision mit Wänden, Geländer, Säulen, Möbeln, Treppe; Türen: nahtlos (Zustand folgt der Lage) und Schnitt (Blende 0,3 s ab, Figur setzen, 0,3 s auf; beim Hinausgehen 1,6 m vor der Tür mit Blick nach draußen); Schnitthöhe für die Sicht; Schnittstelle aus Abschnitt 1.
4. **Motor-Haken** `tools/karte3/innen_motor.js` und `tools/karte3/innen_probe.py` (eingesetzt von `welt3.py` nur mit `INNEN=1`, markiert AUSBAU-E): `bodenY`, `blockiert`, `einAus`, `sprung` umwickelt; im Körperpuffer werden die Wände der Hülle nie, ihr Dach nur draußen bzw. in Schulter- und Brustsicht gezeichnet; Innenteile mit eigenem Programm, das alles über **Spielerhöhe + 2,6 m** weglässt (nur von oben und isometrisch, nur drinnen). Kamera der Schultersicht prallt drinnen an den Raumwänden (Abstand 0,5 m). **Sicht 5 „Isometrisch“** (gerade Projektion, fester Neigungswinkel, Q/E drehen) überall, drinnen mit Schnitt.
5. **Probe** `dist/der-block-karte3-probe-e.html` (Hauptspieldatei + Innenräume), Gruppe „Neu zum Testen“ nur mit „Test: Innen – …“.

## 3. Was nicht dazugehört
Bilder, Farben, Stil je Viertel, Fensterblick auf die echte Straße (5a), Einrichten und Möbelkatalog, Außentreppe zur Wohnung (die Treppe draußen ist noch nicht begehbar), weitere Vorlagen, Leute und Polizei drinnen, Überfall-Ablauf (Spur A), Bahnhof und Kneipen nahtlos, Kopfbau des Kesselhauses (bleibt zu), Änderungen an Stadtdaten, Häuserformen oder fremden Kernen.

## 4. Prüfungen (zuerst geschrieben, Ausgangswert am heutigen Stand: Kern fehlt)
`test/k3-innen.cjs` (Node, auf `art/karte3/innen/innen-daten.json`), Gegenproben als Mutationen des Kerns in `test/k3-innen-mutationen.cjs`:
- **I1 Daten:** jede Wand, jeder Boden, jede Stellfläche liegt im Raum; Stellflächen auf einem Boden, nicht in einem Möbel (außer `unter`-Flächen wie der stille Alarm); Tresor im Hinterzimmer; Laden-Vorlage passt zum Haus des Ladens (Breite und Tiefe je höchstens 1,5 m Unterschied).
- **I2 Sturzkarte innen:** auf jedem Boden (Raster 0,25 m) liefert `boden` mit der Höhe dieses Bodens wieder diesen Boden (keine Lücke, kein Fall), unter der Empore liefert er unten.
- **I3 Wände:** Gänge über jede Wand (alle 0,5 m, beide Richtungen, Radius 0,38 m) kommen nicht durch, außer durch die Tür; Fenster nur über Brüstung.
- **I4 Empore nur über die Treppe:** Weg unten → Treppe → Empore klappt; von unten ohne Treppe (Rand der Empore, Säulen, Springen 1 m) nie; von der Empore nicht herunter außer über die Treppe.
- **I5 Hin und zurück:** nahtlos: durch die Tür hinein (drinnen, Raum Kesselhaus), hinaus (draußen); Schnitt: an der Tür → Blende → im Raum hinter der Tür, Blick in den Raum; an der Innentür → Blende → 1,6 m vor der richtigen Tür, Blick nach draußen, Platz frei; beide Wege je zehnmal hintereinander gleich.
- **I6 Kamera:** für alle Sichten drinnen: Schulter-Kamera bleibt im Raum und mindestens 0,45 m von jeder Wand; Brust ebenso (Kopf); von oben und isometrisch wird nur ausgeblendet, was über Spielerhöhe + 2,6 m liegt, und nur drinnen.
- **I7 Schnittstelle:** Ereignisse `betreten`/`verlassen` je einmal; `speichern`/`laden`; Sichtlinie durch Wand nein, durch offene Tür ja; Schnitt-Raum von draußen nie sichtbar.
- **I8 Gleichlauf:** zweimal gleiche Eingaben → gleiche Prüfsumme; Ergebnis unabhängig von der Schrittgröße (1/30 s gegen 1/60 s) bei Tür und Blende.
`test/k3-innen-welt.cjs` (Playwright, Probe-Spieldatei): Ladetest mit Fehlerausgabe (F20), dann I3–I6 mit den echten Motorfunktionen (`schritt`, `gang`, `bodenY`, `blockiert`, Kamera aus `zeichne`) in Rechenschritten, Bilder je Sicht.
Byte-Gleichheit: Hauptspieldatei und Gamedesign-Probe ohne Schalter gegen `welt3.py` von `f9005ac`.

## Quellen
- `docs/plan/ausbau-1127.md` Abschnitt 3, Regeln 1–10 (Stand 29.11.2026, gelesen): Arbeitsweise, Verbote, Zusammenführbarkeit.
- `docs/plan/architektur.md` Abschnitt 5 (Kesselhaus innen: Halle, Dampfmaschine, freier Lagerplatz, umlaufende Empore mit Geländer, Schalttafeln, Wohnung oben in einer Ecke an der Fensterwand, Treppe aus der Halle, Außentreppe) und 5a (acht Vorlagen, gleiche Stellflächen, Zweck je Art) – Stand 18.11.2026.
- `docs/plan/entscheidungen.md` 11.11., 22:40–23:17 (Empore „man kann oben laufen“, Wohnbereich mit Blick in den Garten und auf den Lagerplatz) und 18.11., 19:52–20:05 (Sichten innen alle drei und isometrisch, „wichtig“; Bahnhof und Hallen nahtlos, Kesselhaus eigene Unterkunft).
- `docs/plan/ideen.md` (isometrische Kamera, Vorbild Project Zomboid: Draufsicht ohne Fluchtpunkt) – Stand 17.11.2026.
- `docs/plan/re3-studie.md` Abschnitt 18 und R35 (San Andreas: Ein- und Ausgänge als Daten mit Ziel und Blickrichtung, Innenräume als eigene Welten; Möbelgruppen) – Stand 14.11.2026.
- `docs/plan/gta2-studie.md` Abschnitt 1 (Sicht von oben: das Dach ist näher an der Kamera als der Boden und verdeckt, die Kamera hängt tief – darum blendet die Sicht von oben drinnen Dach und obere Teile aus; Häuser als Stapel aus Würfeln mit Treppen und Rampen, Abschnitt 2) – Stand 14.11.2026. Über begehbare Innenräume in GTA 2 sagt die Studie nichts (nicht geprüft).
- `docs/plan/erfahrungen.md` 12 (Lagerhallen von innen: Wunsch „Innenräume sollen wie draußen von oben und in der Ego-Sicht gehen“; Juwelier: Vitrinen einschlagen) – Stand 13.11.2026.
- `docs/plan/verbindungen.md` Grundsätze (fester Takt, Ereignisse wirken in der nächsten Runde) – Fassung 3.
- `docs/plan/bauzettel-sonderbauten-k3.md` und `tools/karte3/sonderbauten.py` (Maße des Kesselhauses: Halle 14,5 × 13 m, Traufe 13 m, Flügel 7,75 m, Anbau links 7,75 m, Anbau vorn 6 m mit Tür, Außentreppe mit Podesten auf 3, 6, 9 m) – Stand 18.11.2026.
- `docs/plan/vorbilder.md` (Die Sims: Einrichten gekaufter Immobilien mit Möbelkatalog, Wände, Böden – darum Stellflächen als Daten; Fable II: fast jedes Gebäude kaufbar; Weed Firm: Start im Kesselhaus) – Fassung 2, 11.11.2026.
- `docs/plan/pruefer-vorlage.md` (zweiter Prüfer, Befunde sind Fehler).
- Treppe: Steigung 31° (6 m auf 10 m) – übliche Steigung von Treppen in Gewerbebauten 30–35° (eigene Wahl im Rahmen üblicher Maße, keine Norm zitiert, W6).

## Annahmen (vor dem Bau an den Daten geprüft)
1. Der Rahmen (s, q) des Kesselhauses lässt sich aus dem Körper `haupt` zurückrechnen (`rechteck(40, 53, −7,25, 7,25)`): geprüft 23:3x, Ecken in `haeuser.json` passen (P(40, 7,25) = (667,48 | 1238,95) ist auch die erste Ecke des Flügels).
2. Die Tür des Kesselhauses ist `tuer` des vorderen Anbaus P(34, 1,5) = (672,48 | 1245,59): geprüft in `haeuser.json`.
3. Die Hülle (Anbau vorn, Halle, Flügel, Anbau links) steht auf `unten` = 3,63 m; das Gelände im Grundriss liegt höher oder tiefer – gemessen wird in `innen_daten.py` (Boden = höchster Geländepunkt im Grundriss + 3 cm), sonst deckt das Gelände den Boden.
4. Außentreppe: Podest 2 liegt auf 3,63 + 6 m = 9,63 m (geprüft: Körper `treppe` 9,48–9,63) – Empore auf 6 m über dem Hallenboden, damit sie später an die Außentreppe anschließen kann.
5. Der Laden L119 (Juwelier, Haus G1918) hat ein Erdgeschoss von 8,2 × 13,3 m und eine Tür (`tuer` 1022,12 | 1689,62) mit Kante zum Gehweg in `gehwege.json`: geprüft 23:3x.
6. Die Bildschleife überschreibt `steht` aus `bodenY` je Bild: der Boden innen muss daher über `bodenY` kommen, nicht über gesetzte Werte (gelesen in `zeichne`).
7. `blockiert` ohne Höhe (Kamera) sperrt jeden Körper im Raster: drinnen muss der Kern für die Kamera eigene Wände liefern, sonst zieht der Laden darunter die Kamera an den Kopf (gelesen in `zeichne`).

## 5. Grenzen und Risiken
- Tests ohne Grafikkarte (rund 2 Bilder/s): Logik über Rechenschritte; ob es flüssig läuft und gut aussieht, prüft der Projektinhaber.
- Ein Haken im Motor ist ein Textersatz (`assert` genau einmal). Ändert eine andere Spur dieselbe Zeile im Motor, muss der Zusammenführ-Lauf den Haken nachziehen.
- `test/k3-gesamt.cjs` G10 vergleicht alle Kerne in `src/k3/` mit einem alten Stand; der neue Kern `innen.js` erscheint dort als „geändert“, bis der Zusammenführ-Lauf ihn in `SOLL.stand` einträgt (fremder Test, hier nicht geändert).
- Fehlerliste, die gilt: F20 (Ladetest nach jedem Umbau), F23 (Hintergrundlauf erst nach Ende lesen), F56/F66 (nie lockern, Sollwerte in eigener Tabelle), F58 (gleiche Daten), F65/F68/F72/F73 (Gegenproben als Mutation, lädt, wirkt), F79/F80 (Fall am alten Kern rot, Sprungpunkt-Text nach dem Kern).

## 6. Zweiter Prüfer (Lauf 1, 30.11.2026) und Behebung
Befunde im Wortlaut gekürzt: `art/karte3/innen/pruefer2-lauf1.txt`. Jeder Befund galt als Fehler.
- **Behoben in den Daten (Fassung 2 der Vorlagen):** Treppe jetzt 6 m auf 10 m (31°), 1,4 m breit, hinten rechts längs der hinteren Empore, Unterseite am Kopf zu (unter die Treppe kommt keiner); Wand 0,5 m; Tor zur Halle (4 × 4 m) in einer Wand zwischen Vorraum und Halle, je zwei Stützen und ein Unterzug, wo die Hallenwände zum Flügel und Anbau offen sind; Schwungrad 2,8 m; Dampfmaschine und Lagerplatz verschoben; Wohnbereich in der Ecke links hinten an der Gartenwand mit zwei Fenstern (der Garten liegt links hinten); Werkbank im Vorraum gestrichen (Werkstatt ist im Garten); Laden: Tür in der Mitte, Raum liegt auf dem Grundriss des Hauses, Schaufenster links und rechts.
- **Behoben im Kern:** Kamera prüft die ganze Strecke Kopf–Kamera (vorher sprang sie durch eine dünne Wand); Wände für die Kamera nur im Höhenband der Kamera (Füße + 0,3 bis + 3,95 m; vorher sperrten Wandstreifen über dem Vorraumdach die Kamera am Boden); Decke im Umkreis 0,5 m; hohe Körper (ab 1,6 m) mit Abstand wie Wände; Blende bricht beim Einsteigen und über `abbrechen()` ab; `huelle()` für Abfragen ohne Höhe draußen. Gestrichen, weil die Gegenprobe zeigte, dass sie nie wirken: Treppenregel der Kamera (Wangen sperren), Umriss-Regel der Kamera (Stürze und Brüstungen sperren).
- **Behoben im Motor-Teil:** ohne Höhe fragt drinnen nur die Kamera (in `zeichne`) den Raum – Passanten (`gehwegBei`) sehen die Welt wie draußen; Sprung bricht die Blende ab; kein Einsteigen während der Blende; Sicht 5 nur zu Fuß und ohne Drehung beim Türdurchgang; Dach, Aufsätze und Nachbarteile (Turm, Schornstein, Kopfbau, Außentreppe) werden von oben und isometrisch drinnen mit dem Schnitt gezeichnet; Kasse als oranger Kasten; Texte „Fußhöhe + 2,6 m“.
- **Prüfung ergänzt:** Möbel, Säulen, Wangen sperren (I3); Blende wird dunkel und blendet auf, Halteplatz, Tür nur in Bodenhöhe, Abbruch (I5); Kesselhaus ohne Bezug, Kamera draußen am Kesselhaus, Punkte neben dem Umriss nicht drinnen, Kamera hinter der Tür, Kamera ohne Grund am Kopf, Decke neben der Empore, Decken und Platten selbst gerechnet (I6, F66); Speichern mit Blick, Abmelden, Stellflächen als Kopie, Stände im Tresen oder in der Luft (I7); Prüfsumme zeigt den Durchgang (I8); Sprungpunkte nicht in Körpern (I1); Absturz meldet ROT. Weltprüfung: Treppe hinunter, Nachbarteile geschnitten, Passanten sehen die Straße, Sicht 5 dreht nicht; Bilder ohne Soll-Zettel.
- **Offen (Fragen an den Projektinhaber, Schlussstand):** Außentreppe zur Wohnung (draußen nicht begehbar); Fensterwand des Flügels (Fenster lägen hinter Podesten und Schornstein); ob die Empore um den ganzen Raum oder nur um die Halle laufen soll; Kamera an einer Wand springt an den Kopf (die Figur füllt dann das Bild) – wie draußen im Motor.

## 7. Zweiter Prüfer, Runde 2 (30.11.2026) und Behebung
- Befunde: Laden ragt am schrägen Haus noch bis 0,38 m über den Grundriss (W15 sagte „liegt darauf“); Stütze stand 3 cm in der Treppenwange; **Wohnbereich auf der falschen Seite** – die Quelle verlangt ihn an der Fensterwand mit der Außentreppe (rechts), der Garten links war nur geschlossen; Texte („darf größer sein“, „Umlauf 2,2 m“); Prüflücke „Treppenwangen nicht hart“ (gemessen: gleichwertig, jede Wange ist über 1,6 m hoch – die doppelte Bedingung ist gestrichen); Fenster im Seitenschiff ohne Quelle.
- Behoben: Wohnbereich rechts hinten an der Fensterwand des Flügels, Fenster dort (nicht hinter dem Schornstein), Fenster im Seitenschiff gestrichen; Treppe hinten links; Stützen bei s 44 und 48; Texte; I1 misst den Überstand des Laden-Raums (Grenze 0,5 m, gemessen 0,38 m), I3 prüft, dass 0,45 m vor jeder Seite eines harten Körpers gesperrt ist; Gegenprobe „Hohe Körper ab 2,5 m“ neu.

## 8. Nachtarbeit N1 – Vorlagen-Baukasten für Räume mit Schnitt (Auftrag 2026-11-30-0126-ausbau-e-nacht, 30.11.2026, 01:3x)
Okay: Projektinhaber 30.11.2026, 00:31, „Offene Punkte abarbeiten (Vorschlag)“; Fragen nach Vorschlag (Wahlen W18 ff., kippbar). Reihenfolge der Nacht (W18): N1 Baukasten mit Schnitt-Vorlagen → N2 nahtlose Räume in gewöhnlichen Häusern (Kneipe, Lagerhalle am Hafen) → N3 Bahnhofshalle → N4 Kippfragen von Lauf 1. Isometrische Sicht innen gibt es seit Lauf 1 (Sicht 5).

### 8.1 Ausgangslage (gemessen 30.11.2026, 01:2x am Stand 1a7cd10)
- `laden()` in `innen_daten.py` ist an die eine Vorlage gebunden: Außenwände fest als Rechteck mit Tür vorn, Trennwände nur quer (v fest), Raum immer mittig zur Haustür, Schaufenster nur vorn. Für Wohnungen (Eingang vom Treppenhaus, Raum seitlich der Haustür, Fenster vorn und hinten) reicht das nicht.
- Häuser (gemessen mit einem Spähskript): Platte `L1758_3` Riegel 28,1 × 12,0 m, 5 Geschosse zu 2,80 m; Altbau `G1511` 23,8 × 12,1 m, 5 Geschosse zu 3,72 m, Tür mittig; Altbau `G2721` 20,4 × 12,5 m, 4 Geschosse zu 3,75 m; Werkstätten sind Hofbauten mit unregelmäßigem Umriss (`W1373` 19,2 × 15 m, Rechteckanteil 0,54). Lauben gibt es in den Stadtdaten nicht (nur die Fläche „Kleingärten West/Ost“ in `lage.py`; Stadtdaten gehören Spur D).

### 8.2 Verbindungsplan
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Vorlage (Daten) → Baukasten (`innen_daten.py`) | eine Funktion `schnitt_raum(V, an)` für alle Vorlagen mit Schnitt; der Laden läuft über denselben Weg | Laden ändert sich unbemerkt | V0: Laden-Raum aus dem Baukasten = Laden-Raum von Lauf 1 (Schlüssel für Schlüssel) |
| Baukasten → Kern `innen.js` | dieselben Felder wie der Laden (Umriss, Körper, Böden, Tür mit `innen_tuer`, `aussen`, `innen`) | Kern braucht Änderung | Kern bleibt unverändert (`git diff`), I1–I8 bleiben grün |
| Baukasten → Motor-Teil | Wände `waende_frei`, Decke, blinde Fenster wie beim Laden | Motor-Teil braucht Sonderwege | Weltprüfung je Raum hinein/hinaus im echten Motor |
| Haus der Karte → Fensterblick | je Fenster: Punkt auf der echten Fassade, Höhe des Geschosses, Richtung nach außen, was davor liegt (Gehweg/Straße oder Hof) | Fenster liegt nicht auf der Fassade; Blick „Straße“ zeigt in einen Hof | V6 rechnet Fassade und Gehweg selbst nach |
| Stellflächen → spätere Systeme (Unterschlupf, Labor, Garage, Growhaus) | `IN.stellflaechen(raum, zweck)` wie beim Laden | Labor oder Growhaus von der Straße einsehbar (immobilien.md 6) | V7: Sichtlinie Fenster → Stellfläche geht durch eine Wand |

### 8.3 Was gebaut wird
1. Baukasten `schnitt_raum` (ersetzt `laden()`): Rahmen u längs der Fassade, v ins Haus; `lage` (Versatz des Raums zur Haustür, Vorgabe: mittig wie der Laden), `etage` (Geschoss für den Fensterblick), Höhe aus dem Haus (`hoehe: "geschoss"` = Geschosshöhe − Decke) oder fest; Eingang an jeder Wand (`eingang.wand` vorn/hinten/links/rechts); Innenwände längs u oder v mit Tür; Fenster an jeder Außenwand (blind, wie beim Laden); Zonen mit u und v.
2. Vorlagen als Daten (`daten/innen/*.json`): Altbauwohnung (auf `G1511`, 1. OG), Plattenwohnung (auf `L1758_3`, 2. Geschoss), Garage/Werkstatt (auf einer Werkstatt der Karte), Keller (unter `G2721`), Laube (nur Vorlage, keine Laube in den Stadtdaten – offen für Spur D). Stellflächen je Zweck (immobilien.md 5: Wohnung Unterschlupf mit Bett = speichern, Schrank, Garage; Keller Labor; Laube Growhaus; Werkstatt Auto, Werkbank, Lager).
3. Fensterblick als Daten je Fenster (Feld `blick` am Fenster): Fassadenpunkt, Augenhöhe, Richtung, Ziel (`strasse` mit Gehwegpunkt und Abstand, `hof` mit Abstand zum nächsten Haus, oder `frei`).
4. Sprungpunkte „Test: Innen – <Vorlage> vor der Tür“ und „… drinnen“ je angewendeter Vorlage.

### 8.4 Was nicht dazugehört
Aussehen, Viertel-Sätze, Möbelkatalog, Einrichten, Bilder im Fenster (nur Daten), Treppenhaus (der Schnitt geht von der Haustür direkt in die Wohnung), Lauben in die Stadt setzen (Spur D), nahtlose Räume (N2), Änderungen am Kern.

### 8.5 Prüfungen (zuerst, Ausgangswert am Stand 1a7cd10: Vorlagen und Baukasten fehlen)
`test/k3-innen-vorlagen.cjs` auf `art/karte3/innen/innen-daten.json`, Sollwerte in eigener Tabelle im Test (F66):
- **V0 Laden unverändert:** Raum `laden-hinterzimmer:L119` gleich dem Stand von Lauf 1 (Datei `art/karte3/innen/laden-lauf1.json`, vor dem Umbau gesichert).
- **V1 Daten:** alle sieben Vorlagen da (Kesselhaus ist Einzelstück); jede Anwendung auf einem echten Haus mit Tür und Gehwegkante; Pflicht-Zwecke je Vorlage (Tabelle im Test); jede Stellfläche im Raum, auf dem Boden, nicht in einem Möbel (außer auf/in/unter); Raumhöhe = Geschosshöhe des Hauses − Decke (vom Test selbst aus `haeuser.json` gerechnet); Überstand über den Hausgrundriss je Vorlage höchstens wie in der Tabelle.
- **V2 Boden:** Raster 0,25 m, überall Boden in Raumhöhe, kein Fall.
- **V3 Wände und Wege:** Raster 0,1 m mit Radius 0,38 m: von der Eingangsstelle ist jede Zone und jede Stellfläche zum Stehen (Bett-Zugang, Personal, Kunde, Auto-Zugang …) erreichbar, kein Punkt außerhalb des Umrisses.
- **V4 Hin und zurück:** je Raum zehnmal: an der Haustür → Blende → drinnen hinter dem Eingang, Blick in den Raum; am Eingang innen → 1,6 m vor der richtigen Haustür, Blick nach draußen, Platz frei.
- **V5 Kamera:** Schultersicht an 40 Punkten je Raum bleibt im Raum (Kern `kameraK`), Abstand zu Wänden ≥ 0,45 m.
- **V6 Fensterblick:** jedes Fenster hat `blick`; der Fassadenpunkt liegt auf dem Umriss des Hauses (≤ 0,3 m); Augenhöhe = Hausboden + Etage × Geschosshöhe + 1,5 m; Richtung = Normale der Fassade nach außen; bei `strasse` liegt der Zielpunkt höchstens 1 m neben einer Gehwegkante und vor der Fassade; mindestens ein Fenster je Wohnung zeigt auf die Straße.
- **V7 Nicht einsehbar:** Stellflächen `labor` und `growhaus`: jede Linie von einem Fenster zur Stellfläche schneidet eine Wand.
- **V8 Getrennt:** keine zwei Räume überdecken sich; keine zwei Schnitt-Türen näher als 2 × 1,3 m; jede Tür gehört zu genau einem Raum.
Gegenproben `test/k3-innen-vorlagen-mutationen.cjs`: Änderungen der erzeugten Daten im Speicher (Wand fehlt, Stellfläche verschoben, Fenster auf falscher Wand, Labor ans Fenster, Raum doppelt, Höhe falsch …) – jede muss rot werden und ändert nachweislich etwas (F72).
Weltprüfung `test/k3-innen-vorlagen-welt.cjs` (Playwright, Probe): je Raum hinein und hinaus im echten Motor, Wände sperren, Bilder je Sicht.

### Quellen (N1)
- `docs/plan/architektur.md` 5a und `docs/plan/immobilien.md` 4–6 (Stand 11.11. bzw. 18.11.2026, gelesen 30.11., 01:2x): acht Vorlagen, Stellflächen je Art (Wohnung Unterschlupf, Laden Tresen und Hinterzimmer, Halle Lager, Keller Labor), Growhaus in Laube, Kellerraum, leerer Plattenwohnung; Unterschlupf wie San Andreas (speichern, Garage, Kleiderschrank); Möbel haben Funktion (Bett speichert, Schrank lagert); Fensterblick auf die echte Straße; Prüfregel „Labor und Growhaus haben einen Nebenraum, der von der Straße nicht einsehbar ist“; Maße der Vorlagen „offen“.
- `docs/plan/erfahrungen.md` 11 (Labor im alten Spiel, nur in armen und einfachen Vierteln) – Stand 13.11.2026.
- Stadtdaten `art/karte3/stadt-haeuser/haeuser.json` (Geschosshöhe = (oben − unten) / Geschosse: Platte 2,80 m, Altbau 3,72–3,75 m; Plattentiefe 12,0 m) – gemessen 30.11., 01:2x.
- Bundeskleingartengesetz § 3 Abs. 2 (gesetze-im-internet.de/bkleingg/__3.html): Laube in einfacher Ausführung höchstens 24 m² Grundfläche einschließlich überdachtem Freisitz – darum Laube 4 × 6 m mit Freisitz.
- WBS 70 (Wikipedia „WBS 70“, nicht frisch gelesen, aus dem Gedächtnis): Achsmaß 6,0 m, Gebäudetiefe 12 m, innenliegendes Bad – stimmt mit der gemessenen Tiefe der Platte (12,0 m) überein; Wohnung 6 × 12 m.
- Gründerzeit-Vorderhaus (Wissen, nicht frisch belegt): zwei Wohnungen je Geschoss links und rechts vom Treppenhaus, Zimmer zur Straße, Küche zum Hof – Maße kommen aus dem Haus `G1511`.
- `docs/plan/re3-studie.md` 18, R35 (Ein- und Ausgänge als Daten, eigene Welten) – wie Lauf 1.

### Annahmen (N1, vor dem Bau an den Daten geprüft)
1. Jedes gewählte Haus hat `tuer` und einen Eintrag in `gehwege.json` (`tueren`, Kante „tuer“ zum Gehweg): geprüft 01:2x für `G1511`, `G2721`, `L1758_3` (Spähskript: `gt` wahr).
2. Die Haustür liegt auf der Frontkante (nächste Kante zur Tür) – wie beim Laden; der Baukasten bricht ab, wenn der Abstand > 0,3 m ist.
3. Die Fassade an der Tür ist die Straßenseite: Normale zeigt zum Gehweg (Assertion wie beim Laden).
4. Geschosshöhe = (oben − unten) / Geschosse ist für jedes Geschoss gleich (der Motor zeichnet die Geschosslinien genau so, `g = h.h / h.s` in `innen_motor.js`).
5. Ein Raum 400 m über der Tür überdeckt keinen anderen Raum, solange die Türen weiter als die Raumgröße auseinander liegen – wird in V8 gemessen, nicht angenommen.

## 9. Zweiter Prüfer N1 (30.11.2026, 02:0x) und Behebung
Befunde gekürzt: `art/karte3/innen/pruefer2-n1.txt`. Jeder Befund galt als Fehler.
- **Fensterblick (Befunde 1, 2, 15, 25):** Baukasten und Prüfung übersprangen beide das Nachbarhaus, in dem der Punkt vor dem Fenster liegt (LE6) – drei Fenster saßen auf Brandwänden. Jetzt: Brandwand = Ziel `wand` und Fehler in V6; Ziel `strasse` trägt `gegenueber` (erstes Haus in Augenhöhe hinter dem Gehweg, z. B. G512 in 11 m vor der Altbauwohnung); V6 rechnet den Strahl selbst aus haeuser.json und gehwege.json nach (Ziel, Abstand, Haus, gegenüber). Fassadenpunkt bricht ab, statt still zurückzufallen; Hauskörper muss eindeutig sein; Kante zum Gehweg höchstens 45° neben der Normalen.
- **Häuser und Grundrisse (1, 3, 4, 6, 9, 10, 17):** Altbauwohnung auf G503 (kein Eckhaus, Hof frei, 2,8 Wohnungen je Geschoss), Treppe 5,45 m; Plattenwohnung als 3-Raum (Wohnzimmer 21,6 m², Schlafzimmer 13,2, Kinderzimmer 9, Küche 8, Bad und Abstellraum je 4, innen); hinteres Kellerfenster gestrichen (Brandwand zu G2706); Keller als Ausschnitt mit drei Verschlägen zu 7,5 m²; Labor-Viertel geprüft (Nordvorstadt „einfach“ laut lage.json, V1).
- **Maße (5, 7, 8, 12, 13):** Laube 24 m² außen mit Freisitz (V1 misst über die Wände); Platte lichte Höhe 2,6 m (Decke je Vorlage); Altbaufenster 2,3 m hoch; Türen 1,3 m als Spielmaß benannt (W22).
- **Quellen (13, 18, 19, 20):** Pflicht-Zwecke im Test getrennt nach Quelle (`q`) und eigener Wahl; Abschnitt 8.4 gilt mit W21 (Treppenhaus nur als Podest im Schnitt-Raum, Frage F9); Hinweis des Kellers berichtigt; Decke, Augenhöhen als Wahlen W23, W24; § 20a als „nicht geprüft“ vermerkt.
- **Prüflücken (21–24):** V7 rechnet in 3D von Fensterecken und offener Tür (Augen 1,0 und 1,7 m) zu Ecken und Mitte in 0,1 und 1,0 m Höhe; V3 meldet jeden Übergang zwischen Zonen ohne Tür (Trennwände); V1 prüft Raumhöhe ≥ 2,2 m, Türen ≥ 2,05 m mit Sturz, Fenster zwischen Boden und Decke, Mindestmaße der Stellflächen, Boden vor der Tür gegen `unten` des Hauses (±0,1 m) und 400 m auf 6 mm. Gegenproben dazu: 36 von 36 rot.
- **Offen als Frage (4, 7, 14):** Garage zum Unterschlupf (F7), Tor der Garage (F8).

## 10. Nachtarbeit N2 – nahtlose Räume in gewöhnlichen Häusern: Kneipe und Lagerhalle am Hafen (30.11.2026, 02:1x)
Auftrag 29.11.: „Bahnhof, Hallen und Kneipen nahtlos (Dach und obere Stockwerke blenden aus, Kamera bleibt)“. Lauf 1 konnte nahtlos nur das Kesselhaus (Einzelstück mit Empore). N2 baut den allgemeinen Weg für einen Hauskörper der Karte.

### 10.1 Verbindungsplan
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Haus der Karte → Raum | `nahtlos_raum()` in `innen_daten.py`: Umriss = Grundriss des Hauskörpers, Hülle = der Körper (unten, oben), Wände aus seinen Kanten in voller Höhe mit Tür und Fenstern der Front | Haus sieht von außen anders aus (Wände fehlen in oberen Geschossen, Lücken) | N2: rund um den Umriss in jedem Geschoss eine Wand, außer Tür und Fenster |
| Raum → Motor-Teil (`innen_probe.py`, `innen_motor.js`) | Hülle per Haus-Id gefunden (Körper `n` = Haus-Id), Kollision des Motors aus (`k = 0`), Wände und Dach in eigenen Bereichen wie beim Kesselhaus; Decke über dem Erdgeschoss als Kasten; Nachbarteile (Oberlichter, flaches Dach) mit Schnitt | Kesselhaus oder andere Häuser ändern sich; Motor-Datei ändert sich | Y0: genau ein Hüllkörper mit k = 0; Weltprüfungen Lauf 1 und N1 weiter grün; Byte-Gleichheit ohne Schalter |
| Raum → Kern `innen.js` (unverändert) | Böden, Körper, Decke, Hülle wie beim Kesselhaus | Kern braucht neue Wege | Kern unverändert (`git diff`) |
| draußen | Kern sperrt ohne Höhe den ganzen Umriss (Kamera, Passanten) wie vorher die massive Hülle | Kamera schaut von draußen ins Haus; draußen gilt als drinnen | N3 |

### 10.2 Was gebaut wird
`daten/innen/kneipe.json` (Vorlage 4 von 8) auf der Kneipe der Karte L103 im Altstadthaus G2004 (8,8 × 13,3 m, 4 Geschosse): Gastraum mit Tresen, Kasse, drei Tischen, Automat, Plätze für Gäste und Personal; hinten Toiletten und Lager; Decke über dem Erdgeschoss (3,75 − 0,3 m). `daten/innen/lagerhalle.json` (Vorlage 6 von 8) auf der leeren Halle L333 in Hafen West (H1, 93,7 × 39 m Trapez, 9 m): eine Halle bis unters Dach, sechs Hochregale (5 m), Lagerflächen, Plätze für Wachen, Büro mit Tresorplatz; Oberfenster. Je vier Sprungpunkte (vor der Tür, drinnen, von oben, isometrisch).

### 10.3 Was nicht dazugehört
Tor für Autos in der Halle (mit Auto drinnen sperrt der Kern das Aussteigen – Frage F11), obere Stockwerke begehbar, Keller der Kneipe, Bahnhofshalle (N3), Aussehen und Namen.

### 10.4 Prüfungen
`test/k3-innen-nahtlos.cjs` N1–N8 (Daten gegen haeuser.json, Hülle in allen Geschossen, draußen wie vorher, hinein und hinaus 10×, Kamera unter der Decke, Schnitt, Fenster, Wege). **Ehrlich:** die Prüfung entstand nach den Daten, aber vor dem Einbau in den Motor; der Ausgangswert ist am Stand vor N2 gemessen (0 von 8, `nahtlos-ausgangswert.txt`) – LE7. Gegenproben `test/k3-innen-nahtlos-mutationen.cjs` (19 von 19 rot), Weltprüfung `test/k3-innen-nahtlos-welt.cjs` (Y0–Y4). Die Prüfung von Lauf 1 (I1–I8) läuft über die neuen Räume mit (einzige Anpassung: die Decke neben der Empore wird nur in Räumen mit Empore geprüft).

### Quellen (N2)
- Auftrag 29.11.2026 (Übergang „je nach Ort“: Bahnhof, Hallen und Kneipen nahtlos) und entscheidungen.md 18.11., 19:52–20:05 (Bahnhof und Hallen nahtlos) – Stand 29.11.
- `docs/plan/architektur.md` 5a (Vorlagen Kneipe, Lagerhalle; „Halle: Lager“) und `docs/plan/immobilien.md` 4 (Kneipe als Einzelladen, Lagerhalle als Gewerbe) – Stand 18.11. / 11.11.
- `docs/plan/erfahrungen.md` 12 („Lagerhallen von innen: springen, schießen, Wachen, Tresor knacken“; Wunsch: Innenräume wie draußen von oben und in der Ego-Sicht) – Stand 13.11.
- `docs/plan/gta2-studie.md` Abschnitt 1 (von oben verdeckt das Dach – drinnen ausblenden) – Stand 14.11.
- Stadtdaten `haeuser.json` (G2004: Laden L103 kneipe, 4 Geschosse zu 3,75 m, flaches Dach als eigener Körper; H1: Laden L333 leer, 1 Geschoss 9 m, 11 Oberlichter) – gemessen 30.11., 02:1x.

### Annahmen (N2, vor dem Bau an den Daten geprüft)
1. Die Hauskörper der Karte stehen in der Probe als Körper mit `n` = Haus-Id und derselben Punktliste (`haeuser_probe.py`, Zeile 21): geprüft, Y0 findet genau einen Hüllkörper.
2. Das Gelände im Grundriss ist eben genug für eine Tür ohne Stufe: G2004 Tür 5,90, höchster Punkt 5,91; H1 Tür 2,72, höchster Punkt 2,71 (Spähskript 02:1x); N1 misst Boden gegen Schwelle (≤ 0,6 m).
3. Die obere Decke liegt über dem Schnitt (3,45 m > 2,6 m), sonst bliebe sie von oben stehen: N6.
4. An spitzen und einspringenden Ecken ragt ein rechteckiges Wandstück aus dem Grundriss: die Körper werden auf den Grundriss geschnitten (I1 fand es).

### 10.5 N2b – Nachbarhäuser im Umkreis isometrisch geschnitten (30.11.2026, 02:3x; nachgetragen nach dem zweiten Prüfer N2)
Verbindung: Motor-Teil `innen_motor.js` (Haken 3 in `innen_probe.py` meldet jetzt jeden Körper, nicht nur die Hüllen) → beim Zeichnen drinnen in einem nahtlosen Raum, Sicht 1 und 5: jeder Körper, dessen Umrissrechteck im Umkreis liegt, wird mit dem Schnitt gezeichnet. Nie passieren darf: draußen oder in Schulter/Brust wird etwas geschnitten; unter Fußhöhe + 2,6 m fehlt etwas. Messung: Y4 (Zahl der geschnittenen Körper = Zahl der Körper im Umkreis aus den Daten der Seite; draußen 0), W5 von Lauf 1 (draußen fehlen genau die Wände der Hüllen). Auch das Kesselhaus bekommt das (gewollt, W29; die Bilder `welt-kesselhaus-*` ändern sich deshalb).

## 11. Zweiter Prüfer N2 (30.11.2026, 02:4x) und Behebung
Befunde gekürzt: `art/karte3/innen/pruefer2-n2.txt`. Jeder Befund galt als Fehler.
- **Trennwände unsichtbar (Befund 1):** der Motor-Teil zeichnete nur die Hüllwände; Trennwände (innen = 1) jetzt als Kasten – das betraf seit Lauf 1 auch die Wand Vorraum–Halle im Kesselhaus. Prüfung: jeder Wandkörper ist Hülle (mit gezeichneter Wand gleicher Enden und Höhe) oder Trennwand mit innen = 1.
- **Schlitz (2):** Trennwände, deren Ende nah an der Hülle liegt, werden bis in die Außenwand verlängert und auf den Grundriss geschnitten; Prüfung: jede Trennwand schließt an beiden Enden an eine Wand oder Tür an.
- **Zonen (3, 9):** Wachen in der richtigen Zone; Halle als eine Zone über den ganzen Grundriss, Büro davor; Prüfung: jede Stellfläche in ihrer Zone, freier Boden zu ≥ 98 % in einer Zone.
- **Kesselhaus ändert sich (4) und N2b ohne Bauzettel (19):** Abschnitt 10.5 und W29; W5 von Lauf 1 prüft draußen genau die Hüllwände.
- **Schnitt der Nachbarn (5):** ohne Höhenbedingung (unter dem Schnitt bleibt ohnehin alles), Umkreis mit dem Ausschnitt; Y4 zählt nach. Hohle geschnittene Häuser: so gelassen (W29).
- **Vorlage für ein Haus (6):** W32, offen.
- **Gezeichnete Wände, Decke (7, 8):** N2 prüft gezeichnete Wände (Enden, Höhen, Dicke, Anzahl), N1 die Decke (deckt den Raum, ≥ 0,1 m dick).
- **Gegen eigene Werte (10):** flaches Dach wie in der Probe (`not r3`); Y0 prüft in der Seite, dass jeder Körper über dem Grundriss Hülle oder Nachbarteil ist (aus den Daten der Seite).
- **In echt (12–15):** Hauseingang mit Hausflur und Treppe, Hintertür zum Hof (Kneipe), Waschbecken; Notausgang der Halle; „Oberlicht“ in der Wand heißt jetzt Fensterband (die echten Oberlichter sind Nachbarteile auf dem Dach). Tragwerk der Halle und Toiletten getrennt nach Damen/Herren: offen.
- **Nicht umgesetzt (16–18):** Tresor als Kasten in Halle und Kneipe; Wachen bleiben Plätze (Leute drinnen: offen); Flugsicht ohne Schnitt (W33).
- **Gegenproben:** 29 von 29 rot (10 neue).

## 12. Nachtarbeit N4a – Kamera an der Wand hebt sich (30.11.2026, 02:5x)
Frage 4 aus Lauf 1, entschieden nach Vorschlag (a), Wahl W34 (kippbar).
- **Verbindungsplan:** Kern `kameraNah(eye, kopf, r)` (rein rechnend, nur drinnen) ← Motor-Haken 7 in `innen_probe.py` (`ziel=…` in `zeichne`, nur Sicht 2 zu Fuß) über `window.__innenZiel`; gibt `{eye, ziel}` oder `null` (dann bleibt alles wie vorher). Nie passieren darf: draußen, im Auto oder in anderen Sichten eine Änderung; Kamera in einer Wand, über der Decke, Figur nicht im Bild. Messung: `test/k3-innen-kamera.cjs` K1–K3 (Ausgangswert 0 von 3 vor dem Kern), Gegenproben `test/k3-innen-kamera-mutationen.cjs` (7 von 7 rot), Weltprüfung X5 in `test/k3-innen-vorlagen-welt.cjs`.
- **Was:** unter 0,9 m waagrecht vom Kopf → zurück bis 1,2 m, wo frei ist; Höhe bis 1,3 m über den Kopf, unter der Decke (Kern `kameraY`) und ohne harten Körper in 0,46 m (Türsturz); weniger als 0,5 m Luft → wie vorher; Blick auf die Mitte der Figur (1,3 m über dem Fuß), fast senkrecht darüber 0,4 m davor.
- **Nicht:** Brustsicht, von oben, isometrisch, Auto, draußen.

### Quellen (N4a)
- Schlussstand Lauf 1 (`kurzstand-e.md`, Frage 4: „Kamera direkt an einer Wand springt an den Kopf (die Figur füllt dann das Bild, wie draußen): (a) Kamera hebt sich und schaut von oben auf die Figur (Vorschlag)“) – Stand 30.11., 01:13.
- Auftrag „Nachts weiterarbeiten“ (Fragen nach Vorschlag entscheiden, kippbar) – 30.11., 00:31.
- Motor `tools/welt_motor.html`, `zeichne` (Schultersicht: `kam.abst` 2,4, `kam.hoch` 1,6, `kam.seite` 0,55, fov 1,12, Nahebene 0,3) – gelesen 30.11., 02:5x.

### Annahmen (N4a)
1. `ziel=[eye[0]+r[0],…]}` steht genau einmal im Motor und kommt nach der Berechnung von `eye` (geprüft: einmal mit schließender Klammer, Zeile 428).
2. `eye` ist im Motor eine Variable auf Skriptebene, die der Probe-Teil überschreiben kann (wie schon `__innenVP` in Lauf 1).
3. Die Figur hält von harten Körpern 0,58 m (W7) – eine Kamera senkrecht über der Kopfmitte ist darum mindestens 0,46 m von Wänden entfernt (K1 misst es).
