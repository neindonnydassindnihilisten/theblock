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
