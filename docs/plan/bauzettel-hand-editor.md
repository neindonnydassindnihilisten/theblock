# Bauzettel: Grundstücks-Editor – Linien von Hand (Auftrag 2026-11-17-1505)

Wortlaut 15:05: „ne, wir haben immernoch grundstücke die komplett krumm, schief und unlogisch sind. Mach mir bitte jetzt sofort das tool mit allen
nötigen änderungen, sodass ich einfach grundstückslinien löschen und selbst einzeichnen kann.“ (Okay auf den Vorschlag 14:58/15:01: Datei „von Hand“,
die der Generator stehen lässt.)

## Was gebaut wird
1. **Editor** `dist/grundstuecke-editor.html` (aus `tools/karte3/hand_editor.py`; eine Datei, offline): Karte von oben mit Straßen, Wasser, Grün,
   Blöcken und Grundstückslinien.
   - Auswählen (Taste 1): Linie anklicken, **Entf** löscht sie bis zur nächsten Abzweigung (zwei Grundstücke werden eins).
   - Zeichnen (Taste 2): Punkte klicken; die Linie endet von selbst auf einer anderen Linie oder dem Blockrand; Enter beendet frei, Esc bricht ab.
     Fangen an Ecken, Linien und Blockrand; **Shift** rechtwinklig zur Kante, an der die Linie beginnt (sonst 15°-Schritte); **Alt** ohne Fangen;
     Länge in Metern am Mauszeiger. Kreuzungen mit bestehenden Linien werden geteilt; Linien, die den Block verlassen, werden abgelehnt.
   - Rückgängig/Wieder (Strg+Z/Strg+Y), Block zurücksetzen, rote Punkte an Linienenden, die nirgends anschließen; bläulich = von Hand.
   - Speichern (Strg+S) lädt `grundstuecke-hand.json` herunter; Laden einer solchen Datei; Sicherung im Browser; Suche nach Block-Nr. oder
     „Feld x,z“ wie im Spiel.
2. **Generator** `geo_teilung2.py`: Blöcke in `art/karte3/geo/hand.json` werden nicht selbst geteilt; ihre Grundstücke entstehen aus Blockrand und
   Linien (`von_hand`, polygonize). Hat sich ein Block seitdem verändert (Fläche über 0,5 %, Schwerpunkt über 1 m), teilt der Generator ihn wieder
   selbst und meldet das.
3. **Übernahme** `tools/karte3/hand_uebernehmen.py <datei>`: prüft die Datei, schreibt `hand.json`, Teilung, Prüfung, `stand-l2.json`, L3, Spieldatei,
   Editor neu.

## Was nicht
Kein Ändern von Blöcken, Straßen oder Nutzung; keine Häuser. Grundstücke werden nur über Linien geändert (löschen = zusammenlegen, zeichnen = teilen).

## Prüfung (vor der Übernahme, je Block von Hand)
`passt_nicht` (Block verändert), `ohne_front` (Grundstück ohne Straßenfront = kein Zugang), `klein` (unter 30 m²), `offen_m` (Linien, die keine
Fläche schließen). Gegenprobe: `--gegenprobe` zählt ein Grundstück künstlich als ohne Front und muss anschlagen.

## Quellen
- Wunsch des Projektinhabers 17.11., 13:51 (Malwerkzeug „solange wir keinen vollkommen funktionierenden Generator haben“) und 15:05 (Wortlaut oben).
- `docs/plan/stadtbau-regeln.md` SB5 (Stand 17.11., 03:04): Front = Grenze an der Straße – danach `hand_art` (eck, durch, reihe, hof).
- `docs/plan/stadtbau-regeln.md` SB7 (Stand 17.11., 14:03): jeder Hof braucht einen Zugang – daher Prüfung `ohne_front`.
- CLAUDE.md Regel 11 (nichts geht online): Editor als lokale Datei; Speichern als Download.

## Annahmen (an den Daten geprüft, 17.11.)
- Ohne `hand.json` ändert sich nichts: geprüft, `geo_teilung2.py` Byte-gleich zum bisherigen `stand-l2.json`.
- Die Linien im Editor ergeben wieder dieselben Grundstücke: geprüft mit allen 296 Blöcken „von Hand“ und unveränderten Linien – 295 gleich
  (höchstens 1 m² Abweichung), Block 200 nicht: dort überlappen zwei Grundstücke des Generators um 0,03 m² und haben keine gemeinsame Grenzlinie;
  wird Block 200 von Hand gespeichert, sind sie eins und müssen im Editor neu getrennt werden.
- Die gespeicherten Linien des Generators (`stand-l2.json`, Feld `linien`) taugen nicht als Ausgang: geprüft – auf 5 cm gerundet und 5 cm vor dem Rand
  abgeschnitten, in 2 Blöcken schlossen sie Grundstücke nicht ab. Der Editor nimmt deshalb die Grundstücksgrenzen selbst.
- Die Art eines Grundstücks (eck/reihe/…) wird weiter unten nicht für Bild oder Spiel benutzt: geprüft, `geo_karte.py`, `welt3.py`, `geo_boden.py`
  lesen sie nicht.
- Block-Nummern bleiben, solange sich Straßen nicht ändern: angenommen; abgesichert durch `hand_passt` (Fläche und Schwerpunkt).

## Ablauf für den Projektinhaber
1. `grundstuecke-editor.html` im Browser öffnen, Blöcke ändern, **Speichern**.
2. `grundstuecke-hand.json` an Claude schicken.
3. Claude: `python3 tools/karte3/hand_uebernehmen.py <datei>`, Ladetest, Sturzkarte, neue Spieldatei und neuer Editor zurück.
4. Weiterarbeiten: im neuen Editor (die Blöcke von Hand sind eingebaut) oder mit „Laden …“ die eigene Datei.

## Test
`test/grund-editor.cjs` (Playwright, echte Maus und Tasten): laden ohne Fehler, Linie löschen, Linie zeichnen (Fangen am Rand, Ende auf Linie),
rückgängig/wieder, Speichern; danach `hand_uebernehmen.py … --ordner … --nur-pruefen`: Blöcke 212 und 213 je 0 m offene Linien, 0 ohne Front.

## Zweiter Prüfer
Urteil **baureif mit Befunden**. Behoben:
1. Arbeit ging in der zweiten Runde verloren (der Editor nahm die Hand-Grundstücke als „Generator“) → `geo_teilung2` schreibt die Teilung des
   Generators je Block von Hand in `hand_generator`, der Editor nimmt sie dafür; geprüft mit einer Übernahme und neuem Editor (Block 213 bleibt
   von Hand, „zurücksetzen“ gibt die Generator-Linien).
2. Prüfung sehr langsam (Puffer je Linie) → Puffer einmal, `prepare`.
3. Shift-Strahl nur in eine Richtung → Strahl zur Maus hin; ohne Startkante 15°-Schritte zur nächsten Blockkante. Prüferlauf: 4 von 5 Blöcken rasten
   ein (Block 177: Mauspunkt 1,5 m vor der Linie, außerhalb des Fangbereichs).
4. Rundung: alle Teilungspunkte auf 1 cm. 6. Doppelklick beginnt keine neue Linie. 7. Startfrage nur, wenn die Browser-Sicherung vom eingebauten
   Stand abweicht, Ortszeit, bei „Nein“ Sicherung aufgehoben; „Laden …“ ersetzt den ganzen Stand. 8. Alte `hand.json` wird gesichert
   (`art/karte3/geo/hand-sicherung/`); passt ein Block nicht mehr, wird nichts gebaut. 9. Test meldet Blöcke ohne Linien.
Offen (Hinweise): Grundstück als Ganzes löschen (verschmelzen) gibt es nicht – nur Linien; Fläche der neuen Grundstücke und Warnungen (unter 30 m²,
ohne Front) zeigt erst die Übernahme, nicht der Editor; Hilfe- und Info-Kasten liegen über der Karte (H blendet die Hilfe aus).
