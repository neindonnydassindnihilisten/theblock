# Kurzstand Strang H (Stand 09.12.2026, 04:39)

## Was steht
- Lauf 1 (09.12., 00:48–02:22): **M0** (`kurzstand-m.md`, `pruefstand-m0.md`).
- Lauf 2 (09.12., 02:48–03:15): **F1 Auto-Bild der fahrbaren Wagen** fertig (`bauzettel-autobild-mh.md`).
- Lauf 3 (09.12., 03:48–): **P Kampf-Prototyp, Teil Pa** fertig (Auftrag 2026-12-09-0354-p, Bauzettel `bauzettel-kampfprobe-mh.md`, Wahlen WP1–WP8 in `wahlen-h.md`):
  - Kern `src/k3/kampfprobe.js`: Nahkampf nach Sleeping Dogs im Kleinen (Kette bis 5, schwerer Schlag, Konter im Zeitfenster, zu früh = einstecken, Konter entwaffnet, Ausweichen, Greifen/Kniestoß/Werfen/Umgebung, nur einer greift zugleich an), Pistole mit Streuung und Rückstoß, Deckung (geduckt, herausschauen, blind), Zonen Kopf/Körper, Hitstop als Daten. Schaden nur über `leben.js`, Taten an die Ereignisse der Welt (`kampfreaktion.js` zählt sie).
  - Schicht `tools/karte3/kampfprobe_schicht.js` (Haken `MH-H P` in `welt3.py`, Schalter `MH_H=1`; `?kampfprobe=0` schaltet ab): Testgelände im Hof bei (1041, 1172), Auto und drei Kisten, Figuren als gestellte Papierpuppe (Bildatlas beim Start gezeichnet, Stop-Motion 10 Bilder/s), Schulterkamera, Fadenkreuz, Mündungsfeuer, Einschüsse, Wackeln, Aufblitzen, Ton aus Klangerzeugung, Waffenanzeige.
  - `welt_motor.html`, `fahren.js`, Karte, Bilder unverändert. 0 von 5 fal-Bildern im Bereich P.

## Gemessen
- `test/k3-kampfprobe.cjs` KP1–KP11 grün; Ausgangswert rot (Kern fehlte); Gegenproben 3 von 3 rot (Konter ohne Fenster, Zonen gleich, Strahl ohne Wand). Belege `art/karte3/p-kampf/kern-*.txt`.
- `test/k3-kampfprobe-welt.cjs` W1–W8 grün auf der neuen Hauptfassung; Ausgangswert (be8263485fac) W1 rot; Gegenprobe `?kampfprobe=gegenprobe` W5 rot (nur in der Schultersicht 4,96; oben und Brust sieht der Vergleich die Schicht kaum – Grenze der Prüfung). Belege `art/karte3/p-kampf/welt-*.txt`, Bilder `kampf-1.jpg` bis `kampf-3-zielen.jpg`.
- Zweiter Prüfer: 21 Befunde; behoben bzw. als Wahl eingetragen (Liste im Bauzettel, Abschnitt „Zweiter Prüfer“). Dabei echter Fehler gefunden: zwei Gegner holten zugleich aus (KP11).
- Ladetest der Hauptfassung grün (`art/karte3/p-kampf/ladetest.txt`); Hauptfassung sha1 8f9b91cf0428, im Projekt als AKTUELL_2026-12-09 (F1-Stand umbenannt in `2026-12-09-0317_hauptspiel-raster-stadt-f1.html`).
- W5 Sicht „oben“ ist vom Verlauf abhängig: am alten Stand ohne Schicht wich sie nach Schritten 3,4 ab (Ausgangswert `welt-vorher.txt`), am neuen Stand 0,03 – als Messung schwach, offen.
- Abnahme (mit TZ=Europe/Berlin): eigene Punkte grün; zwei fremde Fehler wie in `kurzstand-m.md` (Quellen-Check „verkehr“, Pfad AKTUELL_2026-12-07 in der Übergabe) – nicht umgangen, nur der Projektinhaber bzw. Lauf M kann sie lösen.

## Was sich hölzern anfühlen kann (für den Projektinhaber, Abendliste)
1. Papierpuppe in Seitenansicht: von hinten (Schultersicht) sieht man ausgestreckte Arme kaum; Schlag und Zielen wirken dann steif. Abhilfe: Vorder-/Rückansicht je Phase (Pb, fal).
2. Figuren der Schicht werden von Kisten und Autos nicht verdeckt (nur Hauswände); Gegner hinter einer Kiste stehen „davor“.
3. Kein Ragdoll: Umfallen ist ein harter Wechsel auf „liegt“.
4. Ansaugen zum Gegner (bis 2,6 m) springt ohne Zwischenbild.
5. Konterfenster 0,45 s und Ausholen 0,7 s sind geschätzt – zu leicht oder zu schwer nur am Mac fühlbar (hier 1–2 Bilder/s).
6. Schütze steht und schießt, sucht keine Deckung; Gegner kreisen ohne Wegesuche.
7. Ton ist synthetisch (Rauschen und Sinus), kein aufgenommener Schlag.

## Offen
- **Pb:** gezeichnete Phasen mit fal (höchstens 5 Bilder, Pflicht-Stilprüfung, `mechaniken-plan.md` 4a) für Schlag, Treffer, Schuss; erst nach dem Eindruck des Projektinhabers vom Ablauf sinnvoll.
- Abendfassung 09.12. (17–20 Uhr): P ist fertig und geprüft und gehört hinein (Sprungpunkt „Test: Kampf“).

## Fragen an den Projektinhaber
1. Fühlt sich der Ablauf (Kette, Konter, Ausweichen, Griff, Zielen) richtig an, oder liegt das Hölzerne an der Animation (motor-bewertung.md 4.2)?
2. Sollen die fal-Phasen (Pb) zuerst Schlag/Treffer oder Zielen/Schuss zeigen?

## Sprungpunkte
- „Test: Kampf“ (Neu zum Testen): Hof 46 m vom Start, drei Gegner; Steuerung steht auf dem Zettel unten.
- „Test: Auto-Bild – einsteigen“ (F1).

## Nächstes Paket
- **H0** (Strang H, `mechaniken-plan.md`), Pb danach oder nach Rückmeldung.

## Für jeden Lauf
- Siehe `kurzstand-m.md` „Für jeden Lauf“. `dist/probe-h.html` ist verfolgt – nach dem Bau `git checkout -- dist/probe-h.html`.
- Bau der Hauptfassung (rund 45 s): `env MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.
- Welt-Prüfungen brauchen 4–6 Minuten; im Hintergrund mit `nohup` starten (die Umgebung kann neu starten).
