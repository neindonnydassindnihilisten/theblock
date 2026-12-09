# Bauzettel M0 – grüner Ausgangsstand der Hauptfassung (Strang M, 09.12.2026)

Okay: Auftrag 2026-12-09-0000-straenge („Ja, beide Stränge, 3 Tage“, 09.12., 00:00), Plan `docs/plan/mechaniken-plan.md` Paket M0, Anleitung `docs/plan/strang-lauf.md`. Eigener Lauf: Auftrag 2026-12-09-0048-m0 (vorher angelegt als 0018, nie eingetragen), System `pruefstand`.

## Was
1. **Werkzeug `tools/pruefstand_mh.py`**: lässt jede Prüfung der neuen Seite laufen (Rechentests, Gegenproben-Läufe, Welttests auf der Hauptfassung `dist/der-block-spiel-raster-stadt.html`), schreibt je Prüfung Rückgabewert, Dauer und Ende der Ausgabe nach `art/karte3/pruefstand-m0/ergebnis.json` (ganze Ausgaben daneben). Ausnahmen (Werkzeuge mit Pflicht-Argument, Hilfsmodule) stehen mit Grund im Werkzeug.
2. **Liste aller Prüfungen mit Ergebnis**: `docs/plan/pruefstand-m0.md` – je rote Prüfung die Ursache (bis zur Stelle im Test oder Kern, nachgewiesen) und die Einordnung: (a) Fehler im Spiel, (b) Prüfung erwartet einen anderen Bau (Gruppe „Neu zum Testen“, Probe einer Spur), (c) schon vorher rot (Beleg), (d) Langlauf/Zeitgrenze.
3. **Gruppen-Erwartung (Vorschlag `uebergabe-ausbau.md` 6.4):** Die Welttests der Spuren verlangen, dass ihre Sprungpunkte in „Neu zum Testen“ stehen und dort sonst nichts. Auf der Hauptfassung steht dort, was die letzte Lieferung zeigen soll. Umsetzung: eine gemeinsame Hilfe `test/k3-gruppe.cjs` – sie liest aus der Seite, welche Gruppe die Datei als „Neu zum Testen“ führt, und auf einer Datei, die nicht die Probe der Spur ist, gilt für die Sprungpunkte der Spur: **vorhanden, mit Lage und Sollzettel, in einer „Test“-Gruppe**. Was der Test an diesem Sprungpunkt danach prüft (die Mechanik), bleibt unverändert. Das Verlangen „nur eigene Punkte in Neu“ prüft weiter die Probe der Spur (eigene Datei). Ob die Hauptfassung die richtigen „Neu“-Punkte hat, prüft der Ladetest.
4. **Totalschaden im Fahrtest (Vorschlag 6.5):** Die Fahrtests (`k3-ecke-welt`, `k3-fahren-welt`) setzen den Wagen zwischen den Teilen über den vorhandenen Weg „Wagen heil (Probe)“ (Kern `schaden`) zurück, damit Teil 3 und 4 die Fahrphysik messen und nicht den Totalschaden. Die Regel im Spiel bleibt. Eigener Prüfpunkt: nach dem Zurücksetzen ist der Schaden 0 (sonst rot).

## Was nicht
Kein Kern wird geändert, keine Prüfung gelockert (F56): keine Grenze, keine Zahl, kein Prüfpunkt fällt weg. Keine Karte, kein Generator, kein fal, `fahren.js` und `welt_motor.html` unberührt. Die Hauptspieldatei wird in M0 nicht neu gebaut.

## Woran fertig
- Jede Prüfung der Liste (Werkzeug `liste`) ist gelaufen und steht mit Ergebnis in `pruefstand-m0.md`; jede rote hat eine Ursache oder ist als „Ursache nicht gefunden“ vermerkt (Vorgabe 4b).
- Die Gruppen-Erwartung und der Totalschaden sind keine Ursache mehr für Rot auf der Hauptfassung; die Gegenproben der geänderten Tests schlagen weiter an.

## Was unbemerkt falsch sein kann, und womit gemessen
| Gefahr | Messung |
|---|---|
| Die Gruppen-Hilfe macht einen Test grün, der vorher eine echte Lücke fand | Ausgangswert: Liste der roten Punkte je Test vor der Änderung (Ausgaben in `art/karte3/pruefstand-m0/welt/`); nach der Änderung dürfen nur Punkte mit Text „Neu zum Testen“/„Sprungpunkte“ verschwinden, Vergleich mit `diff` der Fehlerzeilen |
| Die Hilfe findet Sprungpunkte nicht (dann wären die Mechanik-Teile übersprungen) | Gegenprobe: Hilfe mit falschem Namen → rot |
| Wagen heil verdeckt einen echten Schaden-Fehler | Schadenprüfung `k3-schaden-welt` bleibt unverändert; der Fahrtest prüft vor dem Zurücksetzen nichts am Schaden; nach dem Zurücksetzen Schaden = 0 als eigener Punkt |
| Tests liefen auf einer anderen Datei als gemeint (F87) | Werkzeug schreibt Datei und sha1 je Welttest ins Ergebnis |
| Hintergrundlauf als grün gelesen, obwohl abgebrochen (F23) | rc steht erst nach Ende; Zeitgrenze → „zeit“ |

## Quellen
- `docs/plan/mechaniken-plan.md` (09.12., Paket M0, Abschnitt 4b „Rote Prüfung ohne gefundene Ursache“) – Stand a796bf2.
- `docs/plan/uebergabe-ausbau.md` Abschnitt 4 (jede rote Prüfung mit Ursache, 02.12.) und 6.4/6.5 (Vorschläge) – Stand a796bf2.
- `docs/plan/strang-lauf.md` (Ablauf je Paket, Grenzen) – Stand a796bf2.
- `docs/plan/pruefer-vorlage.md` (zweiter Prüfer, Befunde sind Fehler).
- Fehlerliste: F23 (Hintergrundlauf), F56 (nicht lockern), F65/F68 (Gegenproben müssen laden und anschlagen), F87 (Tests auf alter Datei).

## Annahmen (vor dem Bau an den Daten geprüft)
1. Alle Welttests nehmen die Datei als erstes Argument ohne `--` – geprüft mit `grep` auf `argv` in allen 51 `k3-*-welt.cjs` (09.12., 00:3x): ja; `k3-vorfuehrung-welt` sucht ein Argument mit `.html`.
2. Die Hauptfassung lädt ohne Fehler – gemessen 09.12., 00:4x: `karte3-lade.cjs` „LADETEST: ok“ in 1 min 49 s; „Neu zum Testen“ dort = 10 Punkte „Test: Spiel – …“.
3. Die Tests liegen unter `/home/claude/theblock` fest verdrahtet (z. B. `k3-cockpit-welt.cjs` Z. 13) – im Container ist das Projekt `/home/user/theblock`; Verweis `/home/claude/theblock` → Projektordner angelegt (nur Laufumgebung, nichts im Repository).
4. Den Knopf „Wagen heil (Probe)“ gibt es (`uebergabe-ausbau.md` 6, Punkt 1 erledigt) – wird vor dem Einbau im Code des Fahrtests nachgesehen; fehlt er in der Hauptfassung, steht das als Befund in der Liste.
