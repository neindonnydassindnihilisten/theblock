# Bauzettel: Zusammenführen der fünf Ausbau-Spuren zu einer spielbaren Fassung (Auftrag 2026-12-02-1335-gesamt)

Stand 02.12.2026, 13:35. **Wartet auf Okay.** Grundlage: Übergabe des Kollegen (`the-block-uebergabe-kollege.md`, 02.12.), `docs/plan/ausbau-zusammenfuehren.md`, die Kurzstände `kurzstand-a` bis `kurzstand-e`.

## 1. Was gebaut wird
1. **Zweig `claude/ausbau-gesamt`** von `origin/claude/ausbau-geld`. Danach der Reihe nach `git merge` mit `ausbau-verkehr`, `ausbau-kampf`, `ausbau-stadt` und `ausbau-innen`. Nach jedem Merge ein Commit.
2. **Konflikte von Hand lösen.** Die Liste wurde beim Probe-Merge vom 02.12. gemessen und ist dieselbe wie in der Übergabe.
   - In Listen bleiben beide Seiten stehen: `auftraege.json`, `quellen.json`, `start.json`, `entscheidungen.md`, `ausbau-1127.md`.
   - Im Code bleiben beide `AUSBAU-x`-Blöcke stehen, in der Reihenfolge A, B, C, D, E: `src/k3/gesamt.js`, `tools/karte3/welt3.py`, `test/k3-gesamt.cjs`, `test/k3-gesamt-mutationen.cjs`, `test/k3-polizei2.cjs`. Für A/B gilt `kurzstand-a.md`, Abschnitt 9, Punkt 1.
   - Messdateien werden nach dem Merge **neu gemessen**, nicht gemischt: `gesamt-messung.json`, `betriebe-probelauf.json`, `abnahme-letzter.md`.
3. **Daten von D neu bauen, die ganze Kette** (LD14), jeder Schritt mit Rückgabewert:
   - `stadt.py`, `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`
   - `oepnv_daten.cjs`, `tram_daten.cjs`, `aerzte_d.py`
   - dann `innen_daten.py` (E) und `immobilien_daten.py` mit `immobilien_verteilung_pruef.py` (A, weil D `wirtschaft.json` ändert)
4. **Gemeinsame Probe** `dist/der-block-karte3-probe-ausbau.html` mit allen Schaltern: `GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1`.
   - Sie enthält die **neue Fahrdynamik Fassung 8** (Zeitlupe, S rückwärts, Wagenwahl). Keine Spur hat `fahren.js` oder `welt_motor.html` geändert, gemessen 02.12.
   - Gruppe „Neu zum Testen“: die Sprungpunkte aller fünf Spuren, je Spur ein Kopfpunkt zuerst.
5. **Bericht** `docs/plan/uebergabe-ausbau.md` mit den Abschnitten aus der Übergabe des Kollegen (Abschnitt 4, Punkt 7). Danach `uebergabe.md` nachtragen. Dazu ein kurzer Abschnitt, wie shapely ohne pip in dieser Umgebung entsteht.

## 2. Was nicht gebaut wird
- Kurier-Lohn 200 DM/h, A7b–d (Taxi, Lieferfahrer, Bus/Bahn), C7 Heist, W74 (eine Zeile in `oepnv.js`). Das sind eigene Aufträge nach dem Zusammenführen, je mit Bauzettel.
- Alles für den Karten-Chat (Übergabe Abschnitt 6): Schulen, Kirchen, Tankstellen, Außentreppe am Kesselhaus usw.
- Die Hauptspieldatei `dist/der-block-karte3.html` bleibt **byte-gleich**.
- Keine Prüfung wird gelockert (F56). Was rot bleibt, wird mit Ursache aufgeschrieben.
- Die Zweige `main`, `claude/karte3`, `claude/gamedesign` und die fünf Spur-Zweige werden nicht geändert. Hochgeladen wird nur `claude/ausbau-gesamt`.

## 3. Prüfen (erst messen, dann bauen)
- **Ausgangswerte vor dem Merge:** je Spur Tests und Gegenproben laut ihrem Kurzstand (A: 104, B: 92, C: 85, D: 56, E: 76 `k3-*.cjs` auf dem Zweig).
- **Nach dem Merge:**
  - alle `test/k3-*.cjs` mit `--ohne-gegenproben`, höchstens zwei gleichzeitig
  - die Tests von E einmal mit und einmal ohne `INNEN=1`
  - `node test/k3-stellen-einmal.cjs`
  - `python3 tools/abnahme.py`, `python3 tools/regelcheck.py vollstaendig`
- **Was unbemerkt falsch sein kann und womit es gemessen wird:**
  - Ein Merge verliert still einen Block einer Spur. Messung: Zahl der `AUSBAU-x`-Marken je Datei vorher und nachher, und jeder Test jeder Spur läuft.
  - Neue Daten von D brechen Kerne anderer Spuren. Messung: die erwarteten Roten aus `kerne-ursachen-d.txt` gegen die tatsächlichen.
  - Die Probe lädt, aber ein System fehlt. Messung: Ladetest `karte3-lade.cjs` auf der Probe und die Welt-Tests der Spuren (`k3-ausbau-a-welt.cjs` usw.) auf derselben Datei.
  - Die Fahrdynamik ist in der Probe nicht Fassung 8. Messung: `k3-drift.cjs --datei <probe>`, `k3-zeitlupe-welt.cjs`, `k3-automatik.cjs`.
  - Die Hauptspieldatei ändert sich. Messung: `sha1sum` vorher und nachher (3af4500c…).
- **Bekannte Rote, die keine Merge-Fehler sind:** `k3-gesamt` G4 (B), G10 (flacher Klon, `innen.js` unbekannt), Geld-Leiter GL3/GL4, Kerne auf den Daten von D.

## 4. Grenzen und Risiken
- Die Tests laufen ohne Grafikkarte. Ob es flüssig läuft, prüfst du.
- **Dauer: nicht gemessen.** Grob geschätzt 2–4 Stunden. Die ganze Stadtkette allein braucht 9 Minuten (gemessen 02.12.), dazu rund 190 Testdateien. Ich lade nach jedem Merge-Schritt hoch, damit nichts verloren geht, wenn der Lauf abbricht.
- shapely wurde hier aus dem Quellcode gebaut und gilt nur in diesem Chat. In einem neuen Chat dauert der Neubau rund 20 Minuten.
- Die Probe wird mit allen Schaltern groß (geschätzt 20–25 MB). Nicht gemessen.
- Läuft beim Kollegen ein eigener Zusammenführ-Lauf, gibt es zwei Stände. Darum geht `claude/ausbau-gesamt` gleich mit diesem Bauzettel hoch: Wer ihn sieht, weiß, dass das Zusammenführen vergeben ist.

## 5. Woran fertig
- `claude/ausbau-gesamt` ist hochgeladen und mit `git ls-remote` gegen `HEAD` geprüft. Alle fünf Spuren sind enthalten.
- Alle Tests sind grün, außer den bekannten Roten. Jede Rote steht mit Ursache im Bericht.
- Die Probe lädt im Ladetest, und die Fahrtests auf der Probe sind grün.
- Die Probe ist an dich geschickt, als einzelne Datei ohne ZIP.
- Die Abnahme läuft ohne Fehler, und die Hauptspieldatei ist byte-gleich.

## Quellen
- Übergabe des Kollegen, Stand 02.12.2026, Abschnitte 1–8 (gelesen 02.12., 13:00).
- `docs/plan/ausbau-zusammenfuehren.md` (Stand 30.11.; gelesen 02.12., 13:30).
- `kurzstand-a.md` Abschnitte 1 und 9, `kurzstand-b.md` Schlussstand und W74, `kurzstand-c.md` Abschnitt 2 und „Befehle“, `kurzstand-d.md` „Befehle“ und Lauf 6, `kurzstand-e.md` „Neu“ und Probe (Ausschnitte gelesen 02.12., 13:05).
- CLAUDE.md Regeln 3, 8, 9, 14, 17; Fehlerliste F25, F46, F56 (Stand 19.11., Fassung 90 der Übergabe).
- `docs/plan/bauzettel-steuer-ab.md` als Vorlage für den Aufbau (gelesen 02.12., 13:33).

## Annahmen (an den Daten geprüft am 02.12.2026)
1. **Konflikte:** Der Probe-Merge (13:05, nicht hochgeladen, verworfen) ergab genau die Dateien aus der Übergabe, Abschnitt 4, Punkt 2.
2. **shapely kompatibel:** Mit shapely 2.2.0 auf GEOS 3.14.1 (aus dem Quellcode; dieselbe GEOS, die shapely 2.2.0 in seinen Paketen mitbringt, laut `release.yml`) waren drei Neubauten byte-gleich: Hauptspieldatei auf `f9005ac`, Probe B auf `ausbau-verkehr` und die ganze Stadtkette `stadt.py` auf `f9005ac`, ohne geänderten Datensatz. Mit shapely 2.1.1/GEOS 3.13.1 wichen rund 730 Bodendreiecke ab. Deshalb gilt nur 2.2.0/3.14.1.
3. **Fahrdynamik:** `git diff f9005ac` zeigt auf allen fünf Spuren keine Änderung an `src/k3/fahren.js` und `tools/welt_motor.html`. Alle fünf Spur-Proben enthalten `driftSchritt`, `#zeitlupe` und `wagenwahl`. Die Haken von E im Motor sind darum unberührt.
4. **Hauptspieldatei auf Spur B:** Sie ist byte-gleich mit der Basis, aber älter als der Code der Spur (Neubau auf `ausbau-verkehr` weicht ab, weil `verkehr.js` neuer ist). „Byte-gleich“ heißt also: Die Datei in `dist/` wird nicht angefasst. Nach dem Merge wird sie nicht neu gebaut.
5. **Nicht geprüft:** ob die fünf Schalter zusammen in einer Datei laden, wie groß die Probe wird und wie lange alle Tests laufen.
