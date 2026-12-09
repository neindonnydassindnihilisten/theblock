# Prüfstand M0 – alle Prüfungen auf der Hauptfassung (09.12.2026, 02:08)

Paket M0 (Plan `mechaniken-plan.md`), Auftrag 2026-12-09-0048-m0, Bauzettel `bauzettel-pruefstand-mh.md`. Datei: `dist/der-block-spiel-raster-stadt.html` (sha1 in `art/karte3/pruefstand-m0/vorher/ergebnis-welt.json`). Werkzeug `tools/pruefstand_mh.py`; ganze Ausgaben vorher in `art/karte3/pruefstand-m0/node/` und `…/vorher/welt/`, nachher in `…/nachher/`.

## Kurz
- **@@n@@ Prüfungen** (Rechentests und Welttests). Vorher grün: **@@gruen_vorher@@** (darin k3-flug und k3-wagenwahl, die vorher auf der alten Hauptspieldatei liefen, F87). Nachher grün: **@@gruen_nachher@@**, rot: **@@rot_nachher@@** – jede rote mit Ursache oder „nicht gefunden“ (Tabelle).
- **Gelockert wurde nichts** (F56): keine Grenze, keine Zahl, kein Prüfpunkt fiel weg. Neu ist eine Angabe (Zustand des Wagens am Hänger) und ein eigener Prüfpunkt („Wagen heil: danach nicht heil“).
- **Was M0 geändert hat:**
  1. **Gruppen-Hilfe** `test/k3-gruppe.cjs` in 37 Welttests (Vorschlag 6.4): auf der Hauptfassung müssen die Sprungpunkte der Spur da sein, mit Sollzettel, in einer Test-Gruppe („Neu zum Testen“, „Getestet …“, „Proben …“); „nur eigene Punkte in Neu“ gilt weiter auf der Probe der Spur. Welche Art Datei es ist, entscheidet der Dateiname (nicht die Lage der Punkte). Erkannt wird nur `…/der-block-spiel-raster-stadt.html` und `…-vorher.html`, kein Schalter von außen. Geprüft von `test/k3-gruppe-pruef.cjs` (G1–G3, Gegenprobe schlägt an; `nachher/gegenproben/gruppe-pruef*.txt`).
  2. **Wagen heil** zwischen den Versuchen in `k3-fahren-welt` und `k3-ecke-welt` (Vorschlag 6.5) über den Knopf „Wagen heil (Probe)“; eigener Punkt: danach ist der Wagen heil (321-mal, 0 Fehler).
  3. **Werkzeug berichtigt:** die vier Browser-Tests ohne „-welt“ im Namen (`k3-autos-bild`, `k3-flug`, `k3-verkehr-motor`, `k3-wagenwahl`) liefen ohne Datei auf der alten Hauptspieldatei oder gar nicht (F87) – jetzt auf der Hauptfassung. Die Gegenproben-Läufe starteten nur die Listen (Daten, rc 0 ohne Wirkung) – jetzt den Test ohne `--ohne-gegenproben`.
  4. **Flacher Klon vertieft** (`git fetch --filter=blob:none --unshallow`): 9 Wächter brachen ab oder meldeten Kerne als geändert, weil die alten Commits (f9005ac, 7382d66, 148d447 …) fehlten (F78). Danach grün: betriebe, polizei2.
- **Gegenproben (Rohausgaben mit Datei und sha1 in `art/karte3/pruefstand-m0/nachher/gegenproben/`):** Kopie der Hauptfassung (gleicher Dateiname, anderer Ordner) mit umbenannten Punkten „Test: Crews – …“ → `k3-crews-welt` rot („0 statt 2 in einer Test-Gruppe“); Punkte „Test: Szenen – …“ in „Pflichtorte (Lage)“ verschoben → `k3-szenen-welt` rot. `k3-fahren-welt --gegenprobe` und `k3-ecke-welt --gegenprobe` auf der Hauptfassung: schlagen an. Alle richtig.
- **Zweiter Prüfer** (Subagent, 09.12., 02:1x): 8 Befunde, alle behoben – Erkennung der Hauptfassung zu weit und über einen Schalter umgehbar (jetzt nur der genaue Dateiname), Meldetexte nannten weiter „Neu zum Testen“ (12 Tests, danach neu gelaufen, grün), Gegenproben ohne Rohausgabe, Vorher-Wert von flug/wagenwahl nicht von der Hauptfassung, Gegenversuch ohne Dateiangabe, Zahl der Wächter, k3-gruppe-pruef nicht im Prüfstand gelaufen.

## Einordnung
a = Fehler im Spiel oder in den Daten · b = Prüfung erwartet einen anderen Bau (Wächter auf alten Stand, Daten von D, Spielfassung) · c = schon vorher rot (Beleg) · d = Langlauf · n = Ursache nicht gefunden (Vorgabe 4b: vermerkt, nicht geflickt).

**Größte Gruppe: Wächter (b, 21 Rechentests: 19 nur Wächter, dazu taxi T10 und gesamt G10).** Sie verlangen `tools/welt_motor.html` (und teils `dist/der-block-karte3.html`) byte-gleich mit dem Stand ihrer Spur. Der Motor wurde am 03.12. mit Auftrag geändert (9873efd, Autos als Rechteck). Vorschlag zum Kippen: den Motor und die alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, nur neuer Bezug) – das ist eine gewollte Änderung am Bezug und braucht das Okay des Projektinhabers; bis dahin bleiben sie rot.

| Prüfung | Art | vorher | nachher | Einordnung | Ursache |
|---|---|---|---|---|---|
@@TABELLE@@

## Gegenproben-Läufe aller Kerne (M0b)
Je Kern laufen alle Gegenproben einzeln mit einem ganzen Testlauf – gemessen: der erste (Arbeit) lief über 25 Minuten. Das ganze Paket dauert viele Stunden; es wird als **M0b** in eigenen Läufen nachgeholt (Wahl W-M0-2). Bisher fertig: @@MUTN@@.

| Kern | Ergebnis | Dauer |
|---|---|---|
@@MUT@@

## Fragen an den Projektinhaber (nicht blockierend)
1. Wächter: Motor und alte Hauptspieldatei in den Bezugsstand aufnehmen (Vorschlag) – Okay?
2. Fahrtest Teil 4: Der Autopilot fährt sich auf 1 km in den Totalschaden. Vorschlag: für Teil 4 den Schaden der Probe abschalten (Regel im Spiel bleibt), statt die Grenze zu ändern – Okay?
3. Testzahlen an die Daten von D (Vorschlag 6.6, z. B. Telefonzellen 160): aus den Daten zählen – weiter offen.
