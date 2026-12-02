# Bauzettel: Aufräumen nach dem Zusammenführen (Auftrag 2026-12-02-1743-aufraeumen)

Stand 02.12.2026, 20:1x. **Okay:** Auswahl des Projektinhabers nach dem Schlussbericht. Bei Totalschaden: „Knopf „Wagen heil“ (Vorschlag)“. Beim Aufräumen: „Wächter umstellen (Vorschlag)“, „Eine Zeile Innenräume“, „Testzahlen an Daten von D“. Nach dem UI-System kam am 02.12. um 20:13 dazu: „passt soweit, mach weiter.“

## 1. Was gebaut wird
1. **Knopf „Wagen heil (Probe)“** im Reiter „Schaden (Probe)“ (`tools/karte3/schaden_probe.js`, markiert `AUSBAU-GESAMT`). Er setzt den Wagen des Spielers auf 100 % und beendet „Motor aus“ und eine laufende Reparatur. Die Regel im Spiel bleibt.
2. **Eine Zeile Innenräume:** `schritt.innen = _schritt` in `tools/karte3/innen_motor.js` nach der Hülle (Zeile 51). Damit findet der Inventar-Test die Kette der Hüllen wieder, am Verhalten ändert sich nichts.
3. **Wächter auf den Gesamtstand:**
   - `test/k3-stand-gesamt.json` hält die SHA-1-Summe jedes `src/k3/*.js` am Gesamtstand (Commit c51ff1c3).
   - Die kleine Hilfe `test/k3-stand-gesamt.cjs` nimmt aus einer Fehlerliste nur Einträge der Form „src/k3/….js … geändert / nicht im Stand / mehr geändert / Block AUSBAU“ heraus, und nur wenn die Datei **byte-gleich** mit dem Gesamtstand ist.
   - In jedem der 19 Wächter-Tests kommt dazu eine Zeile direkt nach dem Wächter-Block.
   - Jede spätere Änderung an einem fremden Kern macht die Prüfung weiter rot. Das ist so streng wie vorher, nur mit neuem Bezugsstand. Ändert eine Spur einen Kern mit Absicht, zieht sie `k3-stand-gesamt.json` nach (`node test/k3-stand-gesamt.cjs --schreiben`), so wie früher `k3-stand-b.json`.
4. **Testzahlen an die Daten von D:**
   - **K9 Kleinkram:** Statt der festen 51 Pfand-Läden gilt „mindestens ein Pfand-Laden, jeder Laden antwortet richtig“. Die Zahl wird aus den Daten gezählt und im Beleg genannt.
   - **L8 Leben:** Statt fester 11 Apotheken müssen alle Apotheken der Daten verkaufen, und es muss mindestens eine geben.

## 2. Was nicht gebaut wird
- Keine Änderung an den Kernen `src/k3/*.js`, am Motor oder an der Hauptspieldatei. Diese bleibt byte-gleich.
- **Nicht in diesem Auftrag, weil es keine festen Zahlen sind:** Kurier K3/K5 (5 DM fremdes Geld in der Kasse des Kiosks) und Taxi T2 (ein anderer Platz ist der nächste freie). Beide sind Folgen der Daten von D und bleiben als Befund offen.
- Die Fahrtests (Totalschaden während des Tests) werden nicht umgebaut.

## 3. Prüfen (vor dem Bau)
- **Neu: `test/k3-wagen-heil-welt.cjs <datei>`**
  - im Wagen bis „Totalschaden“, der Wagen steht
  - Knopf „Wagen heil (Probe)“ drücken, danach Zustand 100, nicht kaputt, fährt in 1 s mehr als 1 m
  - Ausgangswert vor dem Bau: rot, weil der Knopf fehlt
- **Wächter:** Ausgangswert sind die 19 roten Tests (Schlussbericht Abschnitt 4), danach müssen sie grün sein. **Gegenprobe:** eine Kommentarzeile an `src/k3/npc.js` und `src/k3/verkehr.js` anhängen, dann müssen die Wächter wieder rot sein. Danach zurücksetzen.
- **K9 und L8:** vorher rot, danach grün. Die Gegenprobe steckt schon in den Prüfungen: „falsche Antworten“ bei K9 und „Apotheke … ok“ bei L8.
- **Inventar-Welttest auf der Gesamtprobe:** vorher rot (kein Mantel in der Kette), danach grün.
- UI-Prüfung, Ladetest, `sha1sum` der Hauptspieldatei (3af4500c…).

## 4. Grenzen und Risiken
- Die Hilfe aus Punkt 3 erkennt Wächter-Einträge an ihrem Text. Ein Eintrag anderer Art, der zufällig mit „src/k3/…“ beginnt und „geändert“ enthält, würde bei byte-gleicher Datei ebenfalls herausfallen. Das ist geprüft: Keiner der 19 Tests hat so einen Eintrag (Liste im Schlussbericht).
- Dauer: rund 1 Stunde, davon die meiste Zeit Testläufe.

## 5. Woran fertig
- Der neue Test und die Inventar-Welt sind grün, die 19 Wächter-Tests haben keine Wächter-Rote mehr, die Gegenprobe ist rot.
- K9 und L8 sind grün.
- UI-Prüfung ok, Hauptspieldatei byte-gleich, Abnahme ohne Fehler.
- Die Probe ist an den Projektinhaber geschickt und hochgeladen.

## Quellen
- Schlussbericht `uebergabe-ausbau.md` Abschnitt 4 und 6 (02.12., 16:13).
- Auswahl des Projektinhabers (02.12., nach 16:14) und „passt soweit, mach weiter.“ (20:13).
- Code: `schaden_probe.js` (Zeilen 23–25 Motor aus, 56–59 Knöpfe), `innen_motor.js` (Zeilen 18 und 41–51), die 19 Wächter-Stellen (gelesen 02.12., 18:0x und 20:1x).

## Annahmen (geprüft 02.12.2026)
1. Kein Test bewacht `schaden_probe.js` oder `innen_motor.js`. Gesucht in `test/*.cjs`: Nur ein Kommentar in `k3-gesamt.cjs` nennt sie.
2. Die Hülle von E endet in Zeile 51 mit `};`, `_schritt` ist dort bekannt (Zeile 18).
3. Die Wächter-Einträge beginnen alle mit dem Dateipfad `src/k3/…`, geprüft an allen 19 Stellen.
4. Die Pfand-Läden zählt K9 selbst aus den Daten (`SOLL.pfand_arten`). Die feste 51 ist nur eine eingefrorene Vergleichszahl (Zeile 354).
