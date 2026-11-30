# Kurzstand Spur E – Innenräume (Fassung 4, Schluss von Lauf 4, 30.11.2026)

Zweig `claude/ausbau-innen` ab `f9005ac`. Aufträge `2026-11-29-2319-ausbau-e` (Lauf 1: E1, E2), `2026-11-30-0126-ausbau-e-nacht` (Lauf 2 und 3: Nachtarbeit) `2026-11-30-0814-ausbau-e-antworten` (Antworten des Projektinhabers 07:0x) und `2026-11-30-0955-ausbau-e-n6` (Lauf 4: N6a). Sperre `docs/plan/auto-lauf-e.json`. Bauzettel `bauzettel-innen-ab.md` (Abschnitte 1–17), Wahlen `wahlen-e.md` (W1–W50), Lehren `lehren-e.md` (LE1–LE14), Befunde der zweiten Prüfer `art/karte3/innen/pruefer2-*.txt`. Alles nur hinter `INNEN=1`, Namen und Aussehen nur Platzhalter-Kästen, keine Bilder.

## Stand (fertig und geprüft)
- **E1 Betreten und Verlassen** (Lauf 1): nahtlos (Kesselhaus, Kneipe, Lagerhalle: durch die Tür, von oben und isometrisch alles über Fußhöhe + 2,6 m weg, Kamera bleibt) und mit Schnitt (Laden, Wohnungen, Garage, Keller: 0,3 s Blende, Raum 400 m über der Tür, zurück 1,6 m vor derselben Tür, Blick nach draußen). Sichten innen 1 von oben, 2 Schulter, 3 Brust, **5 isometrisch**. Kern `src/k3/innen.js`.
- **E2 Zwei Räume** (Lauf 1): Kesselhaus (Halle, Dampfmaschine, Lagerplatz, umlaufende Empore 6 m mit Geländer, Treppe 31°, Wohnbereich, Schalttafeln) und „Laden mit Hinterzimmer“ auf L119 (Tresen, Kasse, Vitrinen, Kunden, Tresorplatz, stiller Alarm unter dem Tresen).
- **N1 Vorlagen mit Schnitt** (Lauf 2): Baukasten `schnitt_raum`; Altbauwohnung G503, Plattenwohnung L1758_3, Garage/Werkstatt L238, Keller unter G2721, Laube (nur Vorlage – keine Laube in den Stadtdaten). Stellflächen je Zweck, **Fensterblick als Daten** (Straße mit Gegenfassade, Hof, Brandwand = Fehler).
- **N2/N2b nahtlose Räume in gewöhnlichen Häusern** (Lauf 2): Kneipe G2004/L103 (mit Hausflur und eigener Haustür), Lagerhalle am Hafen H1/L333; drinnen werden isometrisch auch die Nachbarhäuser im Umkreis geschnitten.
- **N4a Kamera an der Wand hebt sich** (Lauf 2, Frage 4 nach Vorschlag) und **N5 Wege drinnen** (Lauf 2) – in **Lauf 3 nach dem zweiten Prüfer neu gefasst**:
  - B1 Nähte der Emporenplatten: die Figur fiel an einem Keil unter 1 mm 6 m tief → Platten tragen 1 cm über den Rand (W38).
  - B2 Kamera: hebt sich nur 0,3 m über den Scheitel und mit 0,35 m unter der Decke (Räume ab 2,65 m, W36), Übergang 0,6 s, Gleiten 4 m/s, neu nach Sprung/Raumwechsel/`abbrechen` (W37), Emporen als Körper mit 3D-Abstand, Sicht nicht durch Wand oder Empore.
  - B3 Wege: Netz je Raum (Raster 0,1 m, Spielraum, 5 mm Rand, Kanten in 1-cm-Schritten), stark zusammenhängende Teile mit Erreichbarkeit, Ende in der Fläche, Belegung, Start im Körper, Ziel ohne Höhe (W39, W40).
  - B4 (selbst gefunden): der rechte Umlauf der Empore war seit Lauf 1 unerreichbar (Geländer über den Nähten) → Vereinigung geschlossen, ein Geländerstück und drei Säulen weniger (W41).
- **N7 Fensterblick auch in nahtlosen Räumen** (Lauf 3): je Fenster von Kesselhaus, Kneipe, Lagerhalle Punkt, Auge, Ziel (Straße mit Gegenfassade, Haus, frei) und `verdeckt` (was in der Öffnung bis 2 m davor steht – Kesselhaus 6 % durch das Podest der Außentreppe); im Zettel der Probe am Fenster (W46, W47). Dabei behoben: Zettel war ohne `steht` leer (seit Lauf 1).
- **N6a Außentreppe oben – Tür vom Podest in den Wohnbereich** (Lauf 4, Antwort 07:0x „Begehbar mit Tür“, Bauzettel 17): Tür 1,3 × 2,2 m in der Fensterwand des Flügels auf Emporenhöhe, ganz im Wohnbereich (W48; Fenster dafür verschoben, Küchenzeile an die Rückwand); das Podest auf 6 m (Lage aus dem Sonderbau) ist ein Boden „aussen“ im Kern – begehbar, zählt nicht als drinnen, trägt nur von Podesthöhe ±1,5 m (W49); Geländer 1 m an den drei freien Kanten (W50); zweite nahtlose Tür in den Daten; Sprungpunkt. **Die Läufe hinunter fehlen** (Sonderbau, nicht E) – das Podest erreicht man nur aus der Wohnung. Zweiter Prüfer: 6 Befunde, 1/4/6a/6b/6d behoben, 2/3/5 offen mit Grund, 6c bewusst (Bauzettel 17.1).
- **Kern schneller (Lauf 4, LE14):** Körper der Kollision mit fester Form – die Wege wurden nach N6a doppelt so langsam (mehrförmige Schleife), jetzt 40 % schneller als vorher; W4/W6 der Wege grün.
- **Byte-gleich ohne Schalter:** `python3 tools/karte3/innen_bytegleich.py` (Hauptspieldatei und Gamedesign-Probe neu gebaut = Dateien im Zweig = `f9005ac`); `tools/welt_motor.html` unverändert (W1, sieben Haken per Textersatz in `innen_probe.py`).

## Prüfungen (alle grün am Stand dieses Laufs; Ergebnisse in `art/karte3/innen/*.txt`)
| Prüfung | Inhalt | Ergebnis |
|---|---|---|
| `test/k3-innen.cjs` | I1–I8 Lauf 1 über alle Räume | 8/8 |
| `test/k3-innen-vorlagen.cjs` | V0–V8 Schnitt-Vorlagen, Fensterblick | 9/9 |
| `test/k3-innen-nahtlos.cjs` | N1–N8 Kneipe, Lagerhalle | 8/8 |
| `test/k3-innen-naehte.cjs` | B1–B4 Nähte, Ränder, Empore ganz begehbar | 4/4 |
| `test/k3-innen-kamera.cjs` | K1–K6 Kamera an der Wand, Folge, Prüfraum ohne Wangen, Sprung | 6/6 |
| `test/k3-innen-wege.cjs` | W1–W10 mit eigenem Gänger (1 cm), eigenem kürzesten Weg, Prüfräumen (ohne Wangen, Kasten, Podest, Kette nur hinunter, vier Böden), 1482 Zufallswegen | 10/10 |
| `test/k3-innen-fenster.cjs` | F1–F5 Fensterblick nahtloser Räume, eigener Strahl, Öffnung verdeckt | 5/5 |
| `test/k3-innen-treppe.cjs` (Lauf 4) | T1–T7 Tür im Wohnbereich, Podest trägt (nicht drinnen, nicht von unten/oben), Durchgang ±5 cm, kein Fall (504 Strahlen), Geländer 1 m, Blick, Sprungpunkt, unter dem Podest frei | 7/7 |
| Weltprüfungen (Playwright, echte Probe) | `k3-innen-welt` W0–W7 (29 Sprungpunkte), `k3-innen-vorlagen-welt` X0–X5, `k3-innen-nahtlos-welt` Y0–Y5, `k3-innen-treppe-welt` Z0–Z4 (Lauf 4) | 8/8, 6/6, 6/6, 5/5 |
| Gegenproben `*-mutationen.cjs` | je Zahl und Regel eine Änderung des Kerns oder der Daten | siehe Schlussstand |
Ausgangswerte vor jeder Behebung: `*-ausgangswert*.txt` (Nähte 2/4 → 4/4, Kamera 2/4 → 6/6, Wege 3/8 bzw. 6/10 → 10/10; Treppe 1/7 → 7/7, nach dem zweiten Prüfer 4/7 → 7/7).

## Dateien
Neu: `src/k3/innen.js` · `daten/innen/*.json` (9 Vorlagen) · `tools/karte3/innen_daten.py` → `art/karte3/innen/innen-daten.json` · `tools/karte3/innen_probe.py`, `innen_motor.js`, `innen_bytegleich.py` · `test/k3-innen*.cjs` · Probe `dist/der-block-karte3-probe-e.html`. Geändert: `tools/karte3/welt3.py` (zwei Blöcke `AUSBAU-E Anfang/Ende`, nur `INNEN=1`), `docs/plan/quellen.json` (System `innen`), `docs/plan/auftraege.json`.

## Befehle
- Daten: `python3 tools/karte3/innen_daten.py` (1 s; braucht `shapely`).
- Probe: `INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/arb-e --aus dist/der-block-karte3-probe-e.html` (35 s).
- Schnell: `node test/k3-innen.cjs`, `-vorlagen`, `-nahtlos`, `-naehte`, `-fenster`, `-treppe` (je unter 10 s; Gegenproben Treppe 25/25 in 20 s), `-kamera` (1 min), `-wege` (90 s; Zeitgrenzen gelten unbelastet – allein laufen lassen).
- Gegenproben: `node test/k3-innen-*-mutationen.cjs` (Wege 25 min, Kamera 10 min, Lauf 1 8 min). Welt: aus einem Arbeitsordner `node /home/claude/theblock/test/k3-innen-welt.cjs` (und `-vorlagen-welt`, `-nahtlos-welt`, je 3–5 min).
- Nach jedem Textersatz in JS: `node --check` (LE8) und den Ersatz selbst sperren, wenn er mit einem Kommentar mitten in einer Zeile endet (LE12).

## Schnittstelle für den Zusammenführ-Lauf (fremde Kerne hier nicht geändert)
`const IN = K3.Innen.erstelle(daten)`; im Spiel `window.__innen`.
- **Spielstand (A11a):** `IN.speichern()` → `{v:1, raum, x, z, y, blick}`; `IN.laden(stand)` → Lage zum Setzen (kaputt → vor die Tür, unbekannter Raum → null), danach `IN.abbrechen()` (setzt auch die Kamera-Folge zurück).
- **Polizei / Leute:** `spielerDrinnen()`, `raum()`, `zustand()`, `abonniere(fn)` (`betreten`/`verlassen`, nächste Runde), `sichtFrei(ax, az, bx, bz, y)`.
- **Überfall (A12b), Heist (C7), Leute drinnen:** `stellflaechen(raum, zweck)`; **Wege** `weg(raum, [x, z, y], [x, z, y?], {flaeche, zugang})` → Punkte `[x, z, y]` oder null; `wegZu(raum, zweck, [x, z, y], {belegt: [Ids]})` → `{id, weg}`. Achtung: Wege nehmen `[x, z, y]`, die Kamera `[x, y, z]` (Motor). Das Netz eines Raums entsteht beim ersten Weg (Lagerhalle allein 0,7–0,9 s, unter Last bis 2 s; bleibt rund 5–14 MB) – für Spur A/C: beim Betreten oder in einer ruhigen Runde vorbauen.
- **Kamera:** Motor-Teil ruft `kameraFolge(eye, ziel, kopf, r, dt)` (Sicht 2 zu Fuß).
- **Fensterblick (Immobilien, Spur A):** `raum.fensterblick[]` (Schnitt: je blindes Fenster; nahtlos: je Öffnung mit Feld `fenster`, dazu `verdeckt`).
- **Für den Karten-Chat / Zusammenführ-Lauf:** Außentreppe des Kesselhauses mit Läufen und kürzeren Podesten (Maß aus `rueckseite2-eigen.png` – das Foto liegt nicht in diesem Zweig). E hat Tür, Podest auf 6 m und Geländer schon (Lauf 4): danach `python3 tools/karte3/innen_daten.py` neu laufen lassen (das Podest folgt dem Sonderbau von selbst), im Block „AUSBAU-E Lauf 4“ des Generators das Geländer dort öffnen, wo ein Lauf ansetzt (zweiter Prüfer N6a, Befund 5), und T4 um den Lauf als Weg ergänzen. Die Läufe selbst trägt dann der Boden der Welt bzw. der Sonderbau, nicht E.
- **Motor:** sieben Textstellen in `welt_motor.html` (Liste `HAKEN` in `innen_probe.py`); ändert eine andere Spur sie, bricht der Bau mit „Haken … nicht genau einmal“ ab.
- **Bekannt:** `test/k3-gesamt.cjs` G10 kennt `innen.js` noch nicht (fremder Test, hier nicht geändert). LE10 (Rundung macht Nähte) gehört als Ursache nach `ursachen.md` (fremde Datei).

## Lehren (Kurzform)
LE1/4/5/8/9/12 Zeilenende-Kommentar im Textersatz schluckt Code – sechsmal; mechanisch: `node --check` und Sperre im Ersatz-Helfer · LE2 Riesenfläche im Dunst · LE3 Vergleich nur mit Entferntem · LE6 Prüfung übernimmt keinen Sonderfall des Baukastens · LE7 Prüfung vor den Daten · LE10 Rundung macht Nähte: Kanten abtasten, Zusammenhang fluten · LE11 Regeln ohne Prüffall: Prüfräume.

## Für den Projektinhaber zum Kippen (nach Vorschlag entschieden, 30.11., kippbar)
Vom Projektinhaber entschieden (07:0x): Außentreppe begehbar mit Tür (W43, nicht gebaut – siehe oben), Empore um den ganzen Raum (W44), isometrische Sicht auch draußen (W45). Kippbar bleiben – Wahl → Gegenvorschlag; Einzelheiten in `wahlen-e.md`:
1. W5 Raum mit Schnitt 400 m über der Tür → neben der Karte. (Frage 5)
2. W12/W17 zwei Fenster an der Empore, unten geschlossen → hohe Fensterwand über beide Ebenen. (Frage 2)
3. W34/W36/W37 Kamera hebt sich an der Wand (ab 2,65 m Raumhöhe, Übergang 0,6 s) → so lassen wie vorher (am Kopf). (Frage 4)
4. W20 Häuser der Vorlagen (Altbau G503, Platte L1758_3, Garage L238, Keller G2721, Kneipe G2004, Halle H1) → andere Häuser.
5. W21 Wohnungen mit Treppenhaus-Podest im Schnitt-Raum → Schnitt direkt in die Wohnung.
6. W22 Spielmaße: Türen 1,3 m, Gänge 1,9 m → echte Maße (0,8–0,9 m) mit kleinerem Abstand der Figur.
7. W28 Unterschlupf ohne Garage in der Wohnung, Garage mit Schnitt ohne Tor → Tor für Autos (nahtlos).
8. W31 Lagerhalle ohne Tor für Autos → mit Tor.
9. W35 Bahnhofshalle zurückgestellt (Bahnhof ist in Karte 3 ein Platzhalter-Kasten) → jetzt in den Kasten bauen.
10. W39 Wege: Netz beim ersten Weg → beim Laden des Spiels für alle Räume.
11. W46/W47 Fensterblick: Auge im Fenster, `verdeckt` bis 2 m → andere Regel.
12. W48 Tür zur Außentreppe zwischen den Fenstern im Wohnbereich (Fenster verschoben, Küchenzeile an der Rückwand) → Tür statt eines Fensters.
13. W49 Podest als Boden „aussen“ im Kern → als Boden der Welt im Motor (fremder Kern).
14. W50 Geländer rundum am Podest, bis die Läufe kommen → offen lassen.

## Sprungpunkte (Probe, H → „Neu zum Testen“, 29)
Kesselhaus: vor der Tür · Halle unten · Fuß der Treppe · Empore, Wohnbereich · isometrisch · von oben · **Empore an der Naht zweier Platten (Lauf 3: kein Fall)** · **oben an der Treppe (Lauf 3: Kamera hebt sich, Sicht 2)** · **Außentreppe oben (Lauf 4: Podest 6 m, Tür in den Wohnbereich)**. Laden: vor der Tür · Verkaufsraum · Hinterzimmer · isometrisch. Je Vorlage mit Schnitt (Altbauwohnung, Plattenwohnung, Garage/Werkstatt, Keller): vor der Tür · drinnen. Je nahtlose Vorlage (Kneipe, Lagerhalle): vor der Tür · drinnen · von oben · isometrisch.

## Schlussstand (Lauf 4, 30.11.2026, 09:47–11:0x)
**Fertig und geprüft (alle Läufe):** E1, E2 (Lauf 1); N1 Vorlagen mit Schnitt und Fensterblick, N2/N2b nahtlose Räume (Lauf 2); N4a Kamera an der Wand und N5 Wege (Lauf 2, in Lauf 3 neu gefasst); N7 Fensterblick in nahtlosen Räumen (Lauf 3); **N6a Tür vom Podest der Außentreppe in den Wohnbereich (Lauf 4)** mit zweitem Prüfer und Behebung; **Kern-Körper mit fester Form** (Lauf 4, LE14). Alle Prüfungen grün (Tabelle oben; Wege 10/10 jetzt auch mit den Zeitgrenzen), Weltprüfungen 8/8, 6/6, 6/6, 5/5 im echten Motor, ohne Schalter byte-gleich (Hauptspieldatei und Gamedesign-Probe = f9005ac). Gegenproben: Treppe 25/25 (Lauf 4), Lauf 1 am Kern von Lauf 4 neu 48/48 (`innen-gegenproben-lauf4.txt`), sonst wie Lauf 3: Vorlagen 36/36, nahtlos 29/29, Nähte 5/5, Fenster 12/12, Kamera 17/18, Wege 18/22 (die Wege- und Kamera-Gegenproben liefen in Lauf 4 nicht neu – 25 bzw. 10 min; der Kern änderte sich nur in der Form der Körper und im Zweig „aussen“ von boden()).
**Offen (mit Grund, nicht gestrichen):** Läufe der Außentreppe (Sonderbau, nicht E – Auftrag oben „Für den Karten-Chat“); Podest als volles Deck (Form des Sonderbaus, Befund 3); Geländer am Lauf-Ende öffnen, wenn Läufe kommen (Befund 5); Art `tuer_empore` nicht in den allgemeinen Türprüfungen (Befund 6c, eigene Prüfung T1/T3/T5); grüne Gegenproben Kamera „Zwischenstand hinter einer Wand“ und drei Wege-Gegenproben (Lauf 3, LE13). Bahnhofshalle (W35). Weitere Grundriss-Vorlagen aus architektur.md 5a: keine neuen in Lauf 4 (Zeit nach N6a reichte nicht für ein ganzes geprüftes Stück vor 11:00). Gefallen und flüssiges Laufen prüft nur der Projektinhaber mit Grafikkarte.
**Angefangen:** nichts.
**Abnahme:** Ausgabe von `python3 tools/abnahme.py`; N6a-Auftrag „teilweise“ (Feld `fehlt`: Läufe), Antworten-Auftrag „teilweise“ (Läufe), Nachtarbeit „teilweise“ (grüne Gegenproben).
**Selbststart:** am Ende von Lauf 4 nicht mehr nötig (ab 11:00 Sperre „fertig“, Spur E fertig).

Spur E fertig
