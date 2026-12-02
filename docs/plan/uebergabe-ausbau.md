# THE BLOCK – Schlussbericht: Zusammenführen der Ausbau-Spuren A–E (02.12.2026, 16:13)

Auftrag 2026-12-02-1335-gesamt, Okay 13:41 („Okay, so bauen (Vorschlag)“), Bauzettel `bauzettel-zusammenfuehren-gesamt.md`. Zweig `claude/ausbau-gesamt`.

## 1. Kurzfassung
- **Alle fünf Spuren stecken in `claude/ausbau-gesamt`:** A Geld, B Verkehr, C Kampf, D Stadt, E Innenräume. Gebaut wurde nach der Anleitung des Kollegen, je Merge ein Commit, nach jedem Schritt hochgeladen.
- **Gemeinsame Probe:** `dist/der-block-karte3-probe-ausbau.html`, 18,8 MB, 314 Sprungpunkte. Sie hat alle Kerne aller Spuren und die Fahrdynamik Fassung 8 (Zeitlupe, S rückwärts, Wagenwahl). Der Ladetest ist ok.
- **Die Hauptspieldatei ist byte-gleich:** `3af4500c…`, vor und nach dem Zusammenführen.
- **Kein Testbefund geht auf einen Fehler im Zusammenführen zurück.** Jede rote Prüfung ist eingeordnet (Abschnitt 4). Gelockert wurde nichts.
- **Neu von mir sind zwei Stellen im Code:**
  - die Ausnahme in `k3-polizei2.cjs`, die A und C zusammenführt
  - der Block `AUSBAU-GESAMT` in `welt3.py`: Mit mindestens zwei Spuren stehen in „Neu zum Testen“ alle neuen Punkte, je Spur ein Kopfpunkt zuerst. Ohne Spur und mit einer Spur bleibt die Ausgabe byte-gleich, gemessen.

## 2. Je Spur
| Spur | im Zweig | offen (nicht in diesem Auftrag) |
|---|---|---|
| A Geld, Arbeit, Aufstieg | alle Kerne, Speichern, Überfälle A12b, Immobilien A5c, Kurier A7a; Immobilien-, Fund- und Telefon-Daten neu auf den Läden von D | A7b–d Jobs am Steuer; Kurier-Lohn ~200 DM/h; Geld-Leiter GL3/GL4 |
| B Verkehr, Autos | B1–B9 mit B1f–B1h | D27 (W77), Gegenrichtung M39, W74 |
| C Leben, Kampf, Crews | C1–C6, C8–C10; Leben-Daten neu | C7 Heist ruht |
| D Stadtdesign | Daten Fassung 11b; die ganze Kette erzeugt sie hier byte-gleich neu | Aufträge an den Karten-Chat |
| E Innenräume | Kern, Vorlagen, Daten neu; alle 8 Testdateien von E grün; nur mit `INNEN=1` | Außentreppe am Kesselhaus (Karten-Chat) |

## 3. Wie zusammengeführt wurde
1. Reihenfolge der Merges: A, dann B, C, D, E (`git merge`, diff3).
   - Im Code waren fast alle Konflikte reine Anfügungen ohne Basisteil. Dort blieben beide Blöcke stehen, A vor B vor C vor D vor E.
   - Zwei Konflikte habe ich von Hand gelöst. In `k3-gesamt-mutationen.cjs` gelten A (Q12, A01–A03) und dazu B's Q13. In `k3-polizei2.cjs` vergleicht die Ausnahme von C die Kerne ohne ihre C-Blöcke jetzt mit dem Stand von A (STAND_A).
2. Die `AUSBAU-x`-Marken je Datei sind nach dem Merge genau so viele wie auf den Spuren: `gesamt.js` A8/B17, `welt3.py` A4/B4/C3/D2/E4, `k3-gesamt.cjs` A9/B4, Mutationen A1/B2, `k3-polizei2.cjs` A1/C5.
3. Die Listen sind vereint:
   - `auftraege.json` nach Kennung, 370 Einträge
   - `quellen.json` als Vereinigung, 38 Systeme
   - `entscheidungen.md` und `ausbau-1127.md` mit beiden Nachträgen
4. **Daten:** Die ganze Kette von D lief durch (`stadt.py` bis `aerzte_d.py`, alle Rückgabewerte 0). Die Daten von D entstehen dabei byte-gleich. Neu gebaut wurden `immobilien-daten` (Verteilung 6/6), `fund-daten`, `telefon-daten`, `leben-daten` und `innen-daten`. Die Messdateien sind neu gemessen: `gesamt-messung`, `betriebe-`, `leben-`, `nahkampf-`, `schuss-` und `wurf-probelauf`.
5. **shapely in der Cloud:** pip ist gesperrt. Ich habe alles aus dem Quellcode von GitHub gebaut: GEOS 3.14.1 (cmake, ninja), Cython 3.1.2 als reines Python, meson 1.9.1, flit_core 3.12.0, pyproject-metadata 0.9.1, meson-python 0.18.0, **shapely 2.2.0** sowie ladybug-geometry v1.35.11 und polyskel v1.7.59.
   - Gebaut wird mit `pip install --break-system-packages --no-build-isolation --no-deps .`.
   - Nur 2.2.0 auf GEOS 3.14.1 ist byte-gleich mit den bisherigen Läufen. Mit 2.1.1 auf GEOS 3.13.1 weichen rund 730 Bodendreiecke ab.
   - Ein Neubau in einem neuen Chat dauert rund 20 Minuten.

## 4. Messwerte und jede rote Prüfung mit Ursache
**Rechentests:** 86 gelaufen mit `--ohne-gegenproben`, 56 grün.
- **Nur Wächter rot** (16): autohaendler, autoklau, crews, ermittlung, heist, inventar, kampfreaktion, nahkampf, polizei2, polizeiwagen, rennen, schaden, schuss, szenen, verkehrsleute, wurf.
  - Gemeint sind „Kerne unverändert“ und „Dateien wie f9005ac“. Jede Spur hat damit gesichert, dass sie die gemeinsamen Kerne anderer nicht anfasst.
  - Im Gesamtstand tragen diese Kerne die erlaubten Änderungen der anderen Spuren: `npc`, `npc2`, `polizei`, `polizei2`, `wirtschaft`, `betriebe` von A und C; `verkehr`, `taxi`, `lieferwagen` von B.
- **Folge der neuen Läden von D:**
  - Lieferwagen L1, NPC N4, Leute II B8 und Polizei P5 hat D selbst gemessen (`art/karte3/probe-versorgung/kerne-ursachen-d.txt`).
  - Neu dazu, weil es diese Kerne auf der Basis von D noch nicht gab: Kleinkram K9 (66 statt 51 Pfand-Läden), Kurier K3/K5, Leben L8 (18 statt 11 Apotheken), Taxi T2.
  - **Gegenversuch:** Mit dem zusammengeführten Code und den alten Daten der Spur sind Kleinkram, Kurier und Taxi grün, bei Leben auch L8.
- **Gemischt:** gesamt hat G7 (vorbestehend, W27 in Spur B) und G10 (Wächter), leben L8 (D) und L10 (Wächter), polizei P5 (D) und P10 (Wächter).
- **Schon vorher rot:**
  - `k3-verkehr` (Belastungsprobe ohne Messlatte, Kurzstand B)
  - `k3-leistung` (stürzt schon auf `f9005ac` ab)
  - `k3-geldleiter` nach 30 Minuten abgebrochen (Langlauf; GL3/GL4 bekannt)
  - `k3-einzel-gegenprobe` und `k3-taxi-anfahrt-saaten` sind Werkzeuge, die ein Argument brauchen
- Gegenproben-Stellen (`k3-stellen-einmal`): 12 von 12.

**Browser-Tests auf der gemeinsamen Probe:** 46 gelaufen, 26 grün. Davon wurden 3 erst nach dem Neumessen grün: Schuss, Wurf, Nahkampf, deren Messdateien waren von vor D.
- **Gruppen-Erwartung** (13): betriebe, geld, gesamt, mitfahren, npc, npc2, oepnv, polizei, strassenbahn, taxi, wirtschaft, innen, leben.
  - Diese Tests verlangen, dass nur ihre eigenen Punkte in „Neu zum Testen“ stehen.
  - Auf ihrer eigenen Probe aus dem zusammengeführten Code sind alle grün: die Gamedesign-Tests auf der Gamedesign-Probe, Innen 8/8 auf der Probe von E, Leben auf der Probe von C.
- **Totalschaden aus Spur B (B7)** bei ecke und fahren:
  - Der Test fährt rund 50-mal gegen Wände. Danach meldet die Probe „Totalschaden – Motor aus“, und `schaden_probe.js` Zeile 25 hält den Wagen auf Tempo 0.
  - Auf der Probe ohne B sind beide grün. Die Fahrphysik selbst ist grün: drift, drift Turbo GT, automatik, fahren, zeitlupe, wagenwahl.
- **Inventar:** Die Hülle von E um `schritt` (`innen_motor.js`) hat keinen `.innen`-Verweis, deshalb findet der Test den Inventar-Mantel in der Kette nicht. Die Kette von C läuft aber mit, gemessen: Der Ermittlungs-Mantel setzt das Tempo bei jedem Schritt. Auf der Probe von C ist der Test grün.
- **Schon vorher rot:**
  - Polizei II Festnahme „an_wache 0“: auch auf der Original-Probe A
  - Verkehr-Motor „kaum Autos“: auch auf der Original-Probe B
  - Cockpit-Absturz ohne Grafikkarte: Die Original-Probe A stürzt ebenso ab, im großen Lauf war der Test einmal grün
- **Folge von D:** lieferwagen-welt und vorfuehrung-welt. Beiden fehlen Lieferwagen-Punkte, auch auf der Gamedesign-Probe.

## 5. Stadtdesign, Überfälle, Innenräume
- **Stadtdesign (D):** Die Daten entstehen hier byte-gleich neu, die Versorgung bleibt wie in Fassung 11b. Die Folgen für die anderen Kerne stehen in Abschnitt 4.
- **Überfälle (A12b):** unverändert aus Spur A übernommen. Die Prüfungen der Spur A sind grün, außer den Wächtern und D-Folgen oben.
- **Innenräume (E):** Alle 8 Testdateien von E sind grün. In der gemeinsamen Probe laufen die Hüllen von C unter der Hülle von E weiter (gemessen).

## 6. Zum Kippen (Fragen an den Projektinhaber, Vorschlag zuerst)
**Stand 02.12.2026, 20:45:** Erledigt sind Punkt 1 (Knopf), Punkt 2 (Zeile Innenräume), Punkt 3 (Wächter auf den Gesamtstand) und Punkt 6 für K9 und L8. Die Einzelheiten stehen in `bauzettel-aufraeumen-gesamt.md`, die Belege in `art/karte3/aufraeumen-pruefung.txt`. Dazu kam das UI-System (`bauzettel-ui-system.md`). Weiter offen sind Punkt 4, Punkt 5, Kurier K3/K5 und Taxi T2.
1. **Totalschaden in der Probe:** Wer viel driftet, steht schnell mit „Motor aus“ da, repariert wird nur in einer Werkstatt bis 30 m. Vorschlag: ein Knopf „Wagen heil (Probe)“ im Entwickler-Menü der Probe. Die Regel im Spiel bleibt.
2. **Eine Zeile in `innen_motor.js`:** `schritt.innen = _schritt`. Damit findet der Inventar-Test die Kette wieder. Am Verhalten ändert das nichts.
3. **Wächter-Prüfungen auf den Gesamtstand umstellen:** Jede vergleicht mit „Kern ohne die Blöcke der anderen Spuren“ statt „Kern wie am Stand der Spur“. Das ist keine Lockerung, weil die Bedingung genauso streng bleibt.
4. **Welttests der Spuren:** Jeder Test prüft auf seiner eigenen Probe, die gemeinsame Probe prüft nur Ladetest und Fahren.
5. **Fahrtests:** Den Wagen zwischen den Teilen reparieren, damit Teil 3 und 4 die Fahrphysik messen und nicht den Totalschaden.
6. **Testzahlen an die Daten von D anpassen:** Kleinkram 51 → 66, Leben 11 → 18 usw. Vorschlag: aus den Daten zählen statt fester Zahl.

## 7. Nicht geprüft
- Flüssiges Laufen auf echter Grafikkarte (Tests ohne GPU, rund 2 Bilder je Sekunde).
- Die Gegenproben (Mutationen) aller Kerne auf dem Gesamtstand. Gelaufen ist alles mit `--ohne-gegenproben`.
- Die Ursache des Cockpit-Absturzes mit Spur A ohne Grafikkarte.
