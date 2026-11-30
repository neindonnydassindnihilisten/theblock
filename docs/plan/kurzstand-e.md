# Kurzstand Spur E – Innenräume (Fassung 1, Lauf 1, 29./30.11.2026)

Zweig `claude/ausbau-innen` ab `f9005ac`. Auftrag `2026-11-29-2319-ausbau-e`. Sperre `docs/plan/auto-lauf-e.json`. Bauzettel `bauzettel-innen-ab.md` (mit Abschnitt 6: zweiter Prüfer), Wahlen `wahlen-e.md` (W1–W17), Lehren `lehren-e.md` (LE1–LE3).

## Stand
- **E1 Betreten und Verlassen** – gebaut und geprüft: nahtlos (Kesselhaus: durch die Tür hinein, Dach und alles über Fußhöhe + 2,6 m blenden von oben und isometrisch aus, Kamera bleibt) und mit Schnitt (Laden: 0,3 s Blende, Raum 400 m über der Tür, zurück 1,6 m vor derselben Tür mit Blick nach draußen). Sichten innen: 1 von oben, 2 Schulter, 3 Brust, **5 isometrisch (neu)**. Kern `src/k3/innen.js`.
- **E2 Zwei Räume im Grauraum** – gebaut und geprüft: Kesselhaus (Vorraum, Tor, Halle mit Dampfmaschine und Schwungrad, Lagerplatz mit 6 Stellflächen, umlaufende Empore 6 m mit Geländer und Säulen, Treppe 31°, Wohnbereich in der Ecke rechts hinten an der Fensterwand des Flügels mit zwei Fenstern, Schalttafeln, Stützen) und Vorlage „Laden mit Hinterzimmer“ auf L119 (Juwelier): Tresen, Kasse, Vitrinen, Regale, Kunden, Personal, Hinterzimmer mit Tresorplatz, stiller Alarm unter dem Tresen. Vorlagen als Daten in `daten/innen/*.json`.
- Prüfung `test/k3-innen.cjs` 8/8 (`art/karte3/innen/innen-test.txt`), Gegenproben `test/k3-innen-mutationen.cjs` (`art/karte3/innen/innen-gegenproben.txt`), Weltprüfung `test/k3-innen-welt.cjs` 7/7 (`art/karte3/innen/innen-welt-test.txt`, Bilder `art/karte3/innen/welt-*.png`). Ausgangswert vor dem Kern: 0/8 (`innen-ausgangswert.txt`).
- **Byte-gleich ohne Schalter:** Hauptspieldatei aus `haeuser_probe.py` neu gebaut = `dist/der-block-karte3.html` = Stand `f9005ac`; Gamedesign-Probe neu gebaut = Datei im Zweig. `tools/welt_motor.html` unverändert (W1).

## Dateien (alle neu, außer welt3.py)
`daten/innen/kesselhaus.json`, `daten/innen/laden-hinterzimmer.json` · `tools/karte3/innen_daten.py` → `art/karte3/innen/innen-daten.json` · `src/k3/innen.js` · `tools/karte3/innen_probe.py`, `tools/karte3/innen_motor.js` · `tools/karte3/welt3.py` (zwei Blöcke `AUSBAU-E Anfang/Ende`, nur `INNEN=1`) · `test/k3-innen*.cjs` · Probe `dist/der-block-karte3-probe-e.html` · `docs/plan/quellen.json` (System `innen`, R35 um `innen` ergänzt) · `docs/plan/auftraege.json` (Auftrag).

## Befehle
- Daten: `python3 tools/karte3/innen_daten.py` (1 s).
- Probe: `INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/arb-e --aus dist/der-block-karte3-probe-e.html` (30 s; braucht `shapely`).
- Prüfen: `node test/k3-innen.cjs` (3 s) · `node test/k3-innen-mutationen.cjs` (6–8 min) · aus einem Arbeitsordner `node /home/claude/theblock/test/k3-innen-welt.cjs` (3 min).

## Schnittstelle für den Zusammenführ-Lauf (fremde Kerne hier nicht geändert)
`const IN = K3.Innen.erstelle(daten)`; im Spiel liegt die Welt als `window.__innen`.
- **Spielstand (A11a):** `IN.speichern()` → `{v:1, raum, x, z, y, blick}` (draußen `raum: null`); `IN.laden(stand)` → `{x, z, y, blick}` zum Setzen der Figur, kaputter Stand → vor die Tür, unbekannter Raum → `null`. Danach `IN.abbrechen()` und Figur setzen (`steht = y`).
- **Polizei / Leute (polizei.js, npc.js):** `IN.spielerDrinnen()`, `IN.raum()`, `IN.zustand()` (`drinnen, raum, art, ebene, blende`), `IN.abonniere(fn)` mit `{art: 'betreten'|'verlassen', raum}` (wirkt in der nächsten Runde; Rückgabe = Abmelden), `IN.sichtFrei(ax, az, bx, bz, y)` (Wände sperren, Schnitt-Raum von draußen nie sichtbar). Vorschlag: Zeugen und Streifen prüfen `sichtFrei`, Fahndung „Spieler drinnen“ → Suche an der Tür.
- **Überfall (A12b) und Heist (C7):** `IN.stellflaechen(raum, zweck)` – Kopien; Zwecke im Laden: `kasse`, `stiller_alarm`, `personal`, `kunde`, `auslage`, `tresor`, `lager`; Kesselhaus: `lager`, `bett`, `sitzen`, `tisch`, `kueche`, `frei`. Laden-Raum-Id `laden-hinterzimmer:L119` (Feld `laden` = Laden-Id aus `laeden.json`).
- **Motor:** sechs Textstellen in `welt_motor.html` (Liste `HAKEN` in `innen_probe.py`); ändert eine andere Spur diese Zeilen, bricht der Bau der Probe mit „Haken … nicht genau einmal“ ab – dann den Haken nachziehen.
- **Bekannt für den Zusammenführ-Lauf:** `test/k3-gesamt.cjs` G10 vergleicht alle Kerne in `src/k3/` mit einem alten Stand – `innen.js` erscheint dort als „geändert“, bis er in `SOLL.stand` eingetragen ist (hier nicht geändert, fremder Test).

## Lehren (Kurzform)
LE1 Kommentar am Zeilenende schluckt Code (F59 wieder) · LE2 Riesenfläche im Dunst (Kacheln, Bild jeder Sicht ansehen) · LE3 Vergleich nur mit Entferntem, nie mit Hinzugefügtem · LE4 LE1 ein zweites Mal – nach jedem Textersatz sofort laden/prüfen. Bewährt: Prüfung zuerst mit Ausgangswert, Gegenproben je Zahl, zweiter Prüfer findet Prüflücken (Runde 1: 16 grüne Fehlervarianten, Runde 2: 2 – alle mit neuen Fällen gedeckt oder als gleichwertig belegt).

## Schlussstand
**Fertig und geprüft:** E1 (nahtlos, Schnitt, Sichten 1/2/3 und 5 isometrisch, Kern mit Schnittstelle) und E2 (Kesselhaus, Laden mit Hinterzimmer, Vorlagen als Daten). Prüfung 8/8, Gegenproben 48 von 48 rot (eine weitere gleichwertig gestrichen, Grund im Kopf der Datei), Weltprüfung 7/7 im echten Motor, ohne Schalter byte-gleich. Zweiter Prüfer zwei Runden, Befunde behoben (Bauzettel Abschnitte 6 und 7).
**Angefangen:** nichts.
**Offen:** Gefallen und flüssiges Laufen (nur mit Grafikkarte prüfbar); Fragen unten. Abnahme: ein Haken der Daueranforderung „Uhrzeiten der Entscheidungsliste“ schlägt auf die Frist „11:30“ aus dem Auftragstext an, die im Bericht `abnahme-letzter.md` steht (keine Entscheidungszeit) – nicht umgangen, nur gemeldet. Für den Zusammenführ-Lauf: `k3-gesamt` G10 kennt `innen.js` noch nicht (siehe oben).

**Fragen an den Projektinhaber (Auswahl, Vorschlag zuerst):**
1. Außentreppe zur Wohnung (steht draußen vor der Fensterwand, noch nicht begehbar): (a) begehbar machen und Tür vom Podest (6 m) in den Wohnbereich (Vorschlag) · (b) weglassen.
2. Fensterwand des Flügels: (a) zwei Fenster an der Empore wie gebaut, unten geschlossen (Vorschlag) · (b) hohe Fensterwand über beide Ebenen.
3. Empore: (a) um den ganzen Raum wie gebaut (Vorschlag) · (b) nur um die Halle 14,5 × 13 m · (c) nur über Eck wie auf dem Foto.
4. Kamera direkt an einer Wand springt an den Kopf (die Figur füllt dann das Bild, wie draußen): (a) Kamera hebt sich und schaut von oben auf die Figur (Vorschlag) · (b) so lassen.
5. Raum mit Schnitt: (a) 400 m über der Tür wie gebaut (Vorschlag) · (b) neben der Karte.
6. Isometrische Sicht: (a) auch draußen als Sicht 5 behalten (Vorschlag) · (b) nur drinnen.

## Sprungpunkte (Probe, H → „Neu zum Testen“)
Test: Innen – Kesselhaus vor der Tür (nahtlos hinein) · Kesselhaus Halle unten · Kesselhaus Fuß der Treppe · Kesselhaus Empore, Wohnbereich · Kesselhaus isometrisch (Sicht 5) · Kesselhaus von oben (Sicht 1) · Laden vor der Tür (Schnitt hinein) · Laden Verkaufsraum · Laden Hinterzimmer · Laden isometrisch (Sicht 5).

Spur E fertig – 30.11.2026, 01:13 (Lauf 1; Abnahme 8 erfüllt, 1 teilweise, ein gemeldeter Fehlalarm der Uhrzeit-Prüfung, siehe Schlussstand).
