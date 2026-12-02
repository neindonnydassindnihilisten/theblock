# Bauzettel: UI-System – Entwickler-Fenster mit Reitern, Zonen fürs spätere HUD (Auftrag 2026-12-02-1746-ui, Stand 02.12.2026)

**Wartet auf Okay.** Anlass: Meldung des Projektinhabers (02.12., 17:43): „ui ist komplett unbrauchbar, wir brauchen ein system für das ui. im moment überlagert sich alles.“ Auswahl danach: „Ein Fenster mit Reitern“, HUD „Mitplanen, später bauen (Vorschlag)“, „UI zuerst (Vorschlag)“.

## Ursache (nachgewiesen)
Jede Probe-Datei der Spuren baut ihren eigenen Zettel und setzt ihn mit fester Pixel-Lage auf den Bildschirm. Das sind 32 Dateien unter `tools/karte3/*_probe.js` und `innen_motor.js`, Spur A allein hat 13 Zettel. Drei Zettel stehen zum Beispiel auf `left:12px; top:300px` (Leben, Verkehrsleute, Autohändler). Im Motor ist `.zettel` nur `position:fixed` (`tools/welt_motor.html`, Zeile 6), eine gemeinsame Verwaltung gibt es nicht. In der Gesamtprobe sind rund 45 Zettel gleichzeitig offen.

## 1. Was gebaut wird
1. **Neue Datei `tools/ui_system.js`**: eine Verwaltung für die Oberfläche. Sie wird nur in Probe-Dateien eingebaut, also nur wenn `welt3.py` Probe-Code anhängt.
2. **Entwickler-Fenster mit Reitern**, rechts angedockt, rund 380 px breit:
   - Jeder Zettel einer Probe wird ein Reiter, benannt nach seiner fett gedruckten Überschrift, zum Beispiel „Wurfwaffen (Probe)“.
   - Es ist immer nur **ein** Zettel zu sehen. Die Reiter stehen als Liste oben im Fenster, nach Spur geordnet: A, B, C, D, E, dann Gamedesign.
   - Mit **Taste U** klappt das Fenster zu, dann bleibt nur ein schmaler Streifen am Rand. Ein zweites U öffnet es wieder.
   - Der zuletzt gewählte Reiter bleibt für die Sitzung gemerkt. Am Anfang ist der Reiter des Sprungpunkts offen, wenn es einen gibt.
3. **Einsammeln ohne Eingriff in die 32 Probe-Dateien**: Die Verwaltung beobachtet, welche Zettel an die Seite gehängt werden. Jeden Zettel ohne Motor-Kennung hängt sie ins Fenster. Seine feste Lage wird per Stilregel aufgehoben. Inhalt, Knöpfe und laufende Aktualisierung bleiben, wie sie sind.
4. **Zonen fürs spätere HUD**, nur reserviert, nicht gebaut. Das Fenster hält sich aus ihnen heraus:
   - **oben links:** Titel und Ort (Motor, wie jetzt)
   - **oben Mitte:** Sichten-Leiste (Motor)
   - **oben rechts:** HUD Geld, Uhr, Fahndung, später
   - **unten links:** Minikarte, später
   - **unten Mitte:** Meldungen und Zeitlupe
   - **rechts darunter:** das Entwickler-Fenster
   Die Zonen stehen als Tabelle in `ui_system.js` und hier. Später setzt sich jedes HUD-Element in seine Zone, statt eigene Pixel zu wählen.

### Nachtrag beim Bau (02.12.2026, nach dem ersten Lauf der Prüfung)
- Annahme 2 war unvollständig: Auch das H-Menü (`dev`) ist ein Motor-Zettel. Die Prüfung ist korrigiert.
- **Zweiter Teil der Ursache, gemessen:** Die Proben hängen 44 Knopf-Blöcke (rund 400 Knöpfe, je mit Überschrift „… (Probe)“) ins H-Menü (`#devknoepfe`). Die bleiben auch zugeklappt sichtbar, dadurch ist das Menü rund 11 000 px hoch (die rechte Knopfspalte auf dem Bildschirmfoto).
- **Lösung im selben System:** Jeder Reiter zeigt den Zettel **und** den Knopf-Block seines Systems, über die Überschrift zugeordnet. Ein Block ohne passenden Zettel bekommt einen eigenen Reiter. Im H-Menü bleiben Wagenwahl, „Auto hierher“, Vorführung und Sprungpunkte.
- Dafür kam vor dem Umbau die Prüfung U7 dazu: Das H-Menü passt auf den Bildschirm, und alle Blöcke stecken im Fenster.

- **Nach dem Umbau gemessen:** 30 Welttests suchten die Knöpfe ihrer Probe fest unter `#devknoepfe` (44 Stellen mit `button`, eine mit `select` bei Taxi). Kein einziger Probe-Code tut das. Der Suchort der Tests ist jetzt erweitert: `'#devknoepfe button, #uiFenster .ui-inhalt button'`. Gesucht werden dieselben Knöpfe mit derselben Bedingung, nur am neuen Ort. Das ist keine Lockerung (F56).
- **Selbst gefunden, offen:** Die Reiter-Zuordnung über die Überschrift greift einmal daneben, „Straßenrennen (Probe)“ steht zweimal. 17 Zettel sind beim Laden leer und stehen in der Gruppe „Noch ohne Inhalt“.

## 2. Was nicht gebaut wird
- Kein Spiel-HUD (Geld, Uhr, Leben, Fahndung, Minikarte). Das kommt später mit eigenen Design-Fragen.
- Kein neues Aussehen: Die Zettel behalten ihre Schrift und Farbe. Namen und Texte bleiben Platzhalter.
- Keine Änderung an den Kernen `src/k3/*.js`, an den 32 Probe-Dateien und am Motor. Die 8 eigenen Zettel des Motors bleiben an ihrem Platz.
- Die Hauptspieldatei bleibt **byte-gleich**, weil das UI-System nur in Proben eingebaut wird.

## 3. Prüfen (vor dem Bau geschrieben): `test/k3-ui-welt.cjs <datei>`
Geprüft wird bei 1280 × 720 und bei 1920 × 1080:
- **U1:** Keine zwei sichtbaren Zettel überlappen sich, auch nicht mit dem Fenster.
- **U2:** Jeder Probe-Zettel steckt als Reiter im Fenster. Die Zahl der Reiter ist gleich der Zahl der eingesammelten Zettel.
- **U3:** Es ist genau ein Zettel im Fenster sichtbar, und ein Reiterwechsel zeigt den anderen.
- **U4:** Knöpfe im Fenster wirken noch. Beispiel: „Schaden −30 % (Probe)“ ändert den Zustand.
- **U5:** Das Fenster liegt nicht in den Zonen oben rechts und unten links, und die Motor-Zettel sind nicht verdeckt.
- **U6:** Taste U klappt das Fenster zu und wieder auf.

**Ausgangswert:** Vor dem Bau wird die Zahl der Überlappungen der gemeinsamen Probe gemessen. Erwartet ist, dass sie weit über 0 liegt und U1 rot ist.

**Gegenprobe:** dieselbe Probe ohne UI-System, dann müssen U1 und U2 rot sein.

**Dazu:** Ladetest, die Welttests der Spuren, die Zettel-Knöpfe drücken (Liste beim Bau), und `sha1sum` der Hauptspieldatei (3af4500c…).

## 4. Grenzen und Risiken
- Manche Probe könnte ihren Zettel später selbst wieder verschieben oder ein- und ausblenden, zum Beispiel über „Zettel an/aus“. Die Stilregel mit Vorrang hält den Zettel trotzdem im Fenster. Die Knöpfe „an/aus“ blenden ihn nur innerhalb seines Reiters aus.
- Welttests, die Zettel über ihre Lage oder Sichtbarkeit finden, könnten sich anders verhalten. Sie werden geprüft (siehe 3).
- Flüssiges Laufen und die Lesbarkeit auf deinem Bildschirm kann ich ohne Grafikkarte nicht prüfen, das prüfst du.
- Dauer: geschätzt 1–2 Stunden, nicht gemessen.

## 5. Woran fertig
- U1 bis U6 sind grün in beiden Größen. Die Gegenprobe ist rot.
- Ladetest ok, die Hauptspieldatei ist byte-gleich, die Abnahme läuft ohne Fehler.
- Die gemeinsame Probe ist neu gebaut, an dich geschickt und hochgeladen (`claude/ausbau-gesamt`).

## Quellen
- Meldung und Auswahl des Projektinhabers vom 02.12.2026, 17:43 und danach (Stand 02.12.).
- `tools/welt_motor.html`: Zeile 6 (`.zettel`), die 8 Motor-Zettel mit Kennung, belegte Tasten, gelesen 02.12., 17:5x.
- Alle `tools/karte3/*_probe.js` und `innen_motor.js`: Zahl und Lage der Zettel, gezählt 02.12., 17:4x.
- CLAUDE.md, Regeln 3, 10, 14, 16 (Stand 18.11.); Fehlerliste F56 (nicht lockern).

## Annahmen (an Code und Daten geprüft, 02.12.2026)
1. **Taste U ist frei.** Kein `KeyU` in der gemeinsamen Probe (gezählt: 0).
2. **Zettel des Motors sind an ihrer Kennung erkennbar:** `radio`, `kopf`, `ort`, `sicht`, `mess`, `hilfe`, `zeitlupe`, `soll`. Alle Probe-Zettel hängen ohne diese Kennungen an der Seite.
3. **Jeder Probe-Zettel hat die Klasse `zettel`.** Das ist geprüft für alle 32 Dateien. Spur A baut 13 Zettel in `ausbau_a_probe.js`.
4. **Nicht geprüft:** ob eine Probe ihre Zettel nach dem Laden neu anlegt. Die Beobachtung der Seite fängt auch das ab, U2 misst es.
