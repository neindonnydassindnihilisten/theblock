# Bauzettel P – Kampf-Prototyp (Strang H, 09.12.2026, 03:54)

Auftrag 2026-12-09-0354-p. Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00); Wunsch 09.12., 01:00: „bau den Prototyp nachdem dafür wichtige Mechaniken schon gebaut wurden, sodass man morgen testen kann“; Paket P in `mechaniken-plan.md` Abschnitt 4 (muss in die Abendfassung 09.12.).

## Was gebaut wird (Teil Pa, dieser Lauf)
1. **Kern `src/k3/kampfprobe.js`** (Node und Browser, fester Schritt 1/60 s, eigener Zufall, Prüfsumme): Spieler und 3 Gegner (Schläger, Blocker mit Baseballschläger, Schütze mit Pistole).
   - **Nahkampf nach Sleeping Dogs im Kleinen** (Entscheidung 11.11., 19:12 und Recherche Kampf in `entscheidungen.md`): leichter Schlag als Kette bis 5 (Faktor steigt je Glied), schwerer Schlag (Maustaste halten) stößt um und bricht den Block; Gegner holen sichtbar aus (rot), **Kontern im Zeitfenster** kurz vor dem Treffer (zu früh = man steckt ein), Konter entwaffnet den Blocker; **Ausweichen** (kurz unverwundbar); **Greifen**: festhalten, mitziehen, Kniestoß, werfen (in andere Gegner: die fallen mit), an markierten Dingen (Kisten, Auto) **Umgebungs-Angriff**. Nur ein Gegner greift zugleich an, die anderen kreisen.
   - **Schießen** (Pistole, Zahlen aus `schuss.js`): Strahl gegen Welt und Gegner, Streuung (zielend klein, aus der Hüfte größer, blind ×3, wächst je Schuss = Rückstoß, sinkt mit der Zeit), Magazin 12, Nachladen 1,5 s.
   - **Zwei Trefferzonen** Kopf und Körper (Idee 09.12., 01:09): Kopf im Nahkampf ×1,5 und benommen, Körper krümmt kurz; Schuss in den Kopf ×4.
   - **Deckung** an Wand, Kiste und Auto: andocken (geduckt), herausschauen (beim Zielen), blind feuern. Ob ein Schuss trifft, entscheidet derselbe Strahl gegen die Welt (keine Sonderregel).
   - **Treffer-Gefühl als Daten:** Hitstop (0,06 s, Kopf und schwer 0,09 s), Wackeln, Aufblitzen, Ton – der Kern meldet sie, die Schicht spielt sie ab.
   - Schaden am Spieler nur über `leben.js` (Rückruf), Taten als Ereignisse `nahkampf_treffer` und `schuss` für `kampfreaktion.js` (Leute fliehen, melden, Polizei).
2. **Schicht `tools/karte3/kampfprobe_schicht.js`** (nur in der Spielfassung, Schalter `MH_H=1`): Testgelände im Hof 46 m vom Start (Hauswand mit Türen und Fenstern, Auto, drei Kisten als Kästen mit Kollision), Sprungpunkt **„Test: Kampf“**; Tasten nur im Gelände (Maus links Schlag/Schuss, rechts Kontern bzw. Zielen, Leertaste Ausweichen, E Greifen, Q Deckung, R Waffe, 0 Runde neu – Z liegt auf deutschen Tastaturen anders; Q und E drehen im Gelände nicht die Kamera, die Maus dreht); Schulterkamera beim Zielen, Fadenkreuz mit Streuung, Mündungsfeuer, Einschüsse an Wänden, Kamera-Wackeln, Ton aus Klangerzeugung.
   - **Stop-Motion als Papierpuppe** (Idee 09.12., 01:08; Plan: „gelingen die Bilder nicht, dieselben Phasen als gestellte Papierpuppe“): Figuren aus Strichen im Buntstift-Strich, je Handlung 2–5 Phasen, **Bildatlas** beim Start gezeichnet, abgespielt mit fester Bildrate 10/s; die Steuerung bleibt sofort. Im Gelände zeichnet die Schicht auch die Spielfigur so (sonst gäbe es keinen sichtbaren Schlag).
3. Haken in `welt3.py` (markiert `MH-H P`): Kisten über `kasten()` im Bild-Durchgang der Wagen, sonst nichts am Motor.

## Was nicht (Teil Pb, späterer Lauf)
- **fal-Phasen** (höchstens 5 Bilder, Pflicht-Stilprüfung): erst, wenn der Ablauf steht; dieser Lauf nutzt 0 von 5.
- Keine vier Stile, keine Wurf- und Sprengwaffen, kein Ragdoll, keine Polizei zu Fuß. `welt_motor.html`, `fahren.js`, Karte, Bilder: unverändert. Keine Namen, Sprüche (nur `[Platzhalter]`).

## Was unbemerkt falsch sein kann, und womit gemessen
Vor dem Bau geschrieben: `test/k3-kampfprobe.cjs` (Kern, Node) und `test/k3-kampfprobe-welt.cjs` (Spiel).
- KP1 Kette: 5 leichte Schläge mit steigendem Schaden (Faust 8 aus `nahkampf.js`), der 6. beginnt neu. KP2 Konter im Fenster: Gegner getroffen, Spieler ohne Schaden; zu früh: Spieler steckt ein; Konter entwaffnet den Blocker. KP3 Ausweichen: der Schlag verfehlt. KP4 Griff, Kniestoß, Wurf in einen zweiten Gegner (beide am Boden), Umgebung. KP5 Blocker hält leichte, nicht schwere. KP6 Schuss zielend in den Kopf auf 10 m: ×4; Streuung wächst je Schuss und sinkt; eine Wand hält den Schuss (Einschlag, kein Treffer dahinter). KP7 Deckung hinter der Kiste: der Schütze trifft nie; beim Herausschauen kann er treffen; blind feuern streut ×3. KP8 Hitstop friert den Kern ein; Kopf macht benommen. KP9 Ereignisse an die Welt. KP10 gleiche Saat, gleiche Eingaben → gleiche Prüfsumme.
- Gegenproben (`--gegenprobe`): absichtlich falsche Kerne (Konter ohne Fenster, Zonen gleich, Strahl ohne Wand) → je die Prüfung rot.
- Spiel: W1 Sprungpunkt da, Gelände aktiv, 3 Gegner; W2 Klick schlägt (Leben eines Gegners sinkt), W3 Zielen ändert die Kamera und stellt sie zurück, Schuss erzeugt Einschlag oder Treffer; W4 Kisten blockieren den Weg; W5 außerhalb des Geländes ist alles wie vorher (Bildvergleich am Start mit `?kampfprobe=0`, Kamera-Werte gleich); W6 keine Seitenfehler. Ausgangswert: Hauptfassung vor dem Bau → W1 rot.

## Woran fertig
Kern- und Welt-Prüfung grün, Gegenproben rot, Ausgangswert rot, Ladetest grün, zweiter Prüfer ohne offene Befunde, Liste „was sich hölzern anfühlen kann“ im Kurzstand und in der Abendliste.

## Quellen
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Paket P, 4a, 4b, 5 (Stand 09.12., 01:30): Umfang, Bilder, Vorgaben.
- `docs/plan/motor-bewertung.md` (Stand 09.12., 01:0x): Stop-Motion 2b, Trefferzonen 2c, Treffer-Gefühl, Grenzen des Motors.
- `docs/plan/entscheidungen.md` 11.11., 19:12 und „Recherche: Kampf“ (Sleeping Dogs: Kette bis fünf, schwere Schläge, Konter kurz vor dem Treffer, Konter entwaffnet, Griff gegen Blocker, werfen, Umgebung).
- `src/k3/nahkampf.js`, `schuss.js`, `kampfreaktion.js` (Stand 29.11.): Zahlen (Faust 8 / 0,3 s, Baseballschläger 21, Gegner 8 je 1 s bis 1,5 m, Pistole 25 / 0,3 s / 12 Schuss / 1,5 s, Streife 1,5 s / 40 % / 15).
- `docs/plan/strang-lauf.md` (Stand 09.12., 01:30): Ablauf, Motor nur über Haken.
- `docs/plan/pruefer-vorlage.md` (Stand 15.11.): zweiter Prüfer.

## Annahmen (an den Daten geprüft, 09.12., 03:50)
- Hof bei (1041, 1172) ist Feldtyp 8 (Hof), ein Rechteck 22 × 16 m ist frei, an der Südseite steht eine Hauswand mit Türen und Fenstern: ja (Suche über `__typ`/`__blockiert` in der Hauptfassung be8263485fac, Bild `art/karte3/p-kampf/hof-vorher.jpg`).
- Globale Funktionen des Motors (`blockiert`, `figur`) lassen sich aus einem späteren Skript ersetzen, und `VP`, `eye`, `sp`, `kam`, `imAuto`, `karren` sind von dort lesbar (oberste Ebene eines klassischen Skripts): im Ladetest der Schicht geprüft (W4, W1).
- Tasten R (zu Fuß) und 0 sind im Motor frei; Q und E drehen zu Fuß die Kamera (welt_motor.html Z. 339, Befund 4 des zweiten Prüfers) – im Gelände übernimmt die Schicht Q, E, Leertaste (Springen) und die rechte Maustaste samt Tastenwiederholung (W6).

## Zweiter Prüfer (09.12.2026, rund 04:30) – 21 Befunde, wie behandelt
1 Konter-Spam (zu früh, dann nochmal): behoben – ein Fehlversuch sperrt das laufende Ausholen (KP2 neu). 2 Eingaben verloren: behoben – Puffer bis Ende der laufenden Handlung + 0,25 s (KP1 neu). 3 Taste Z/0: Bauzettel auf 0 berichtigt. 4/6 Q/E drehen im Motor die Kamera, Tastenwiederholung ging durch: behoben – die Schicht nimmt im Gelände ihre Tasten samt Wiederholung (W6 neu). 5 Bildrate: Ausholen jetzt 10/s; Ruhe und Benommen als gehaltene Bilder auf dem 10/s-Raster. 7 Zielen von oben: von oben kein Schulter-Zielen, Schuss in Blickrichtung (W3 neu); in der Brustsicht folgt der Blick der Kamera. 8 liegender oder gesperrter Spieler: Gelände ruht (leben.js liegt/gesperrt). 9 sofortiger Gegenangriff: Abklingzeit nach Konter und Treffer. 10 Nummern je Runde neu, numerischer Vergleich. 11 Schuss auf Bewusstlose: Einschlag statt Treffer (KP6 neu). 12 Griff nur mit Fäusten (KP4 neu). 13 Waffenanzeige unten rechts folgt der Schicht (W3 neu). 14/15 W5 neu: nach einem Besuch im Gelände in drei Sichten gegen ?kampfprobe=0, mit Gegenprobe ?kampfprobe=gegenprobe. 16 KP2 Spam-Fall. 17 W6 genau −8. 18 W7: Körperverletzung kommt bei kampfreaktion.js an. 19 W8: Hitstop, Wackeln, Aufblitzen, Klang gemessen; W3 misst den Einschlag gegen den Punkt der Bildmitte statt der Selbstbestätigung. 20 KP11: nie zwei zugleich im Ausholen – dabei echter Fehler gefunden und behoben (das Zeichen wurde beim Ausholen schon freigegeben). 21 Zahlen ohne Quelle: als Wahl WP4 in `wahlen-h.md` (kippbar); Baseballschläger reicht jetzt 1,7 m wie in nahkampf.js, das Ausholen bleibt 0,7 s (WP8).
