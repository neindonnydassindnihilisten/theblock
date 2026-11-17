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

## Nachtrag: Höfe und Durchfahrten (Auftrag 2026-11-17-1539)
Wunsch 15:39: „Es wäre super wenn ich direkt innenhöfe/höfe markieren könnte.“ Antworten auf die Rückfrage: Hof = **eigenes Grundstück**
(kein Haus); Zugang: „Beides erlaubt, Durchfahrt oder Gang, eins von beidem muss da sein. Wenn ein hof zugänge zu straßen hat, zählt das direkt
als beides“.
- Editor: **Taste 3 Hof** – Klick in ein Grundstück setzt eine Hof-Marke (grüner Punkt), erneuter Klick entfernt sie. **Taste 4 Durchfahrt** – Klick
  auf den Blockrand setzt eine 3 m breite Tordurchfahrt (braun) im Haus an der Straße. Höfe des Generators erscheinen als Marken. Gespeichert je Block
  als `hoefe` und `durchfahrten`; Rückgängig, Zurücksetzen, Laden und Speichern schließen sie ein.
- Generator: das Grundstück mit der Marke wird `hof`; Grundstücke ohne Front und ohne Marke heißen `innen` (die Prüfung meldet sie als ohne Zugang).
  Durchfahrten stehen in `stand-l2.json` unter `durchfahrten` für Lieferung B (dort bleibt das Erdgeschoss offen).
- Prüfung: `hof_ohne_zugang` – Hof ohne Front ab 6 m (Gang, SB13) und ohne Durchfahrt am Hof oder im Nachbargrundstück mit mindestens 3 m
  gemeinsamer Grenze zum Hof; `durchfahrt_lose` – Durchfahrt nicht an der Straße oder zu keinem Hof. Gemessen: innerer Hof in Block 224 ohne
  Durchfahrt → 1 Meldung, mit Durchfahrt am nächsten Rand → 0; ohne `hand.json` Byte-gleich.
- Im Spiel ist ein Hof erst mit den Häusern sichtbar (Lieferung B): bis dahin sehen Hof und Grundstück gleich aus.

### Quellen
- Antworten des Projektinhabers vor 15:41 (oben); `stadtbau-regeln.md` SB7 (17.11., 14:03: Höfe mit Zugang), SB13 (Gänge 6–8 m), SB16 (Hof-Grundstück).

### Annahmen
- Hof-Art wird unten noch nicht gezeichnet: geprüft (`geo_karte.py`, `welt3.py` lesen `art` nicht) – deshalb der Hinweis oben.
- Eine Marke auf einer Grenzlinie gehört zum nächsten Grundstück (bis 1 m): so gebaut, im Test mit einer Marke auf der Linie geprüft (Block 224).

### Zweiter Prüfer (Höfe)
Urteil **baureif mit Befunden**. Behoben: lose Durchfahrten zählen nicht mehr als Zugang; Gang-Grenze wie der Generator (6 m − 0,5 m, sonst wären
3 Generator-Höfe mit 5,5–5,8 m Front als ohne Zugang gemeldet worden); Durchfahrten fangen nur am Blockrand an einer Straße; Doppelklick setzt nicht
doppelt; Fangweite für Marken höchstens 4 m; Marke auf einer Linie geht an das Grundstück mit dem größeren Anteil um die Marke. **Neu: Hof ohne Zugang
oder lose Durchfahrt stoppt die Übernahme** („eins von beidem muss da sein“). Offen (Hinweis): ob die Durchfahrt gerade durchs Haus in den Hof führt,
wird nicht geprüft (tiefe Eckhäuser); alte Dateien ohne `hoefe` machen Grundstücke ohne Front zu `innen`.

## Nachtrag: erste Datei des Projektinhabers (Auftrag 2026-11-17-1633)
- Datei 15:32 (72 Blöcke) in `art/karte3/hand-eingang/grundstuecke-hand-1633.json`. Prüfung: alle 37 Höfe liegen selbst an der Straße (Front ab
  5,5 m, Zugang da); 32 Punkte am Hof selbst (= **Hoftor**), 5 im Nachbarhaus (= **Durchfahrt**); Block 249: 2 Punkte ohne Hof; Block 255:
  3 Grundstücke ohne Straße. Bild `art/karte3/hand-1633/pruefung.png`.
- Antwort „70 Blöcke bauen“: übernommen ohne 249 und 255 (`grundstuecke-hand-1633-70.json` → `art/karte3/geo/hand.json`); im Editor bleiben alle 72.
- Antwort „Ja, mit Warnung“: Editor rechnet die Grundstücke selbst (ebener Graph, Knoten 0,12 m), färbt Höfe grün und Grundstücke ohne Straße rot,
  Punkte blau (Hoftor) / braun (Durchfahrt) / rot (ohne Hof), Warnungen im Infokasten; Info- und Hilfekasten lassen Klicks durch.
- Dabei gefunden: Block 200 – eine Linie endete 1 cm neben einer Blockecke und lief gleich gerichtet wie die Blockkante; der Editor schloss die Fläche,
  die Karte nicht (20 gegen 19 Grundstücke). Behoben im Generator: Linienenden bis 12 cm an Ecken, sonst an Linie/Rand ziehen (wie der Editor).
  Gemessen danach: Editor = Karte in allen Blöcken; Generator-Blöcke mit unveränderten Linien: Anzahl gleich, höchstens 1,5 m² anders.
- Zweiter Prüfer (1633, „baureif mit Befunden“): Editor rechnet Flächen erst ab 1 m² als Grundstück (wie `haare_weg`); Punkte weg von der Straße gelten als
  lose (wie die Prüfung); neue Warnung **Hof ohne Zugang** (gelb umrandet). Hinweise ohne Wirkung auf die jetzigen Daten: Löcher in Blöcken, Schleifen
  außerhalb, Linien unter 12 cm nebeneinander, vertauschte Ecken.
- Warnungen im Editor jetzt: Block 116 (Hof des Generators, Front unter 5,5 m, nicht von Hand), 249 (2 Punkte ohne Hof), 255 (3 Grundstücke ohne Straße).
  Die Übernahme meldet 9,1 m Linien ohne Wirkung (nicht untersucht).

## Nachtrag: zweite Datei (Auftrag 2026-11-17-1750, 17:50–17:55)
- Datei 17:47 (72 Blöcke, geändert 14, 191, 249, 255) in `art/karte3/hand-eingang/grundstuecke-hand-1747.json`; Prüfung ohne Befund, **alle 72 Blöcke gebaut**.
- Kurzer Weg (Okay 17:50): Übernahme 1 min 25 s, Sturzkarte 0 und Ladetest der Punkte „Neu zum Testen“ zusammen gut 3 min. Voller Ladetest nur bei Änderungen am Spiel-Code.
- Sprungpunkte „Test: Teilung – Von Hand: Block 14 / 191 / 249 / 255“ (ersetzt „Je Block das Bessere (Block 14)“). Editor = Karte in allen Blöcken; Warnung nur noch Block 116.
- Gefunden: `hand_uebernehmen.py --nur-pruefen` schreibt hand.json und stand-l2-neu.json mit (Karte und Spieldatei nicht) – beim Prüfen um 17:48 zurückgesetzt; Hinweis, nicht behoben.
