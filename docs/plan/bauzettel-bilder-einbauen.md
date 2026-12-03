# Bauzettel: Bilder aus „Generierte Visuals“ in die Spielfassung (Auftrag 2026-12-03-2003-bilder-einbauen)

Stand 03.12.2026, 20:09: Okay („Okay, so bauen (Vorschlag)“, Autobilder „Vorschlag so“).

## Auswahl des Kollegen (Auswahlfenster nach 20:03)
Welt: Fassaden-Vielfalt + Fachwerk, ruhigere Dächer, Böden + Himmel. Spiel: Hände in der Ich-Sicht, Autobilder beim Händler, Ladenbild + Waren im Menü L, Figuren als Leute.

## Grundsatz
- Bilder kommen aus dem Ordner „Generierte Visuals“ des Projektinhabers. Sie werden nur gelesen, verkleinert (WebP) und unter `art/spiel/` abgelegt. Aus `alt/` wird weder Code noch Pfad übernommen.
- Alles nur in `dist/der-block-spiel.html`: Zusätze zum Motor werden wie bei den Innenräumen beim Bauen eingesetzt (`welt3.py`, nur mit `SPIEL=1`). `welt_motor.html` und die Hauptspieldatei bleiben unverändert.
- Keine neuen fal-Bilder.

## Drei Stufen, jede einzeln geliefert

### Stufe 1 – sofort mehr Gefühl (klein)
1. **Fassaden je Haus:** rund 20 Fassaden (sauber und verdreckt) aus `art/fassade`. Zuordnung nach Bauart und Viertel, Auswahl je Haus über seine Nummer (fest, nicht zufällig je Laden):
   - Altbau: ocker, rot, mint, Bogen
   - Altstadt: Fachwerk für die Körper mit `fachwerk`, sonst Backstein/ocker aus dem Kiez
   - Halle und Schuppen: Halle, Container blau/rost
   - Glas: Geschäftshaus
   Erst als Probe an 5 Stellen mit Referenzbild, zweiter Prüfer, euer Okay – dann die Stadt (Regel 18).
2. **Dächer ruhiger:** Schiefer, alter Ziegel, Blech, Flachdach aus `art/dach`, je Haus nach Bauart gewählt statt überall des knalligen Ziegels.
3. **Menü L am Laden:** oben das Bild des Ladens (Verkäufer hinter der Theke, 11 Bilder aus `art/laden`, zugeordnet nach Ladenart), Waren als kleine Bilder an den Einträgen, wo es ein passendes gibt (34 Waren).
4. **Autobilder beim Händler:** Bild je Wagen (Seite und Front aus `art/fpcar`). Vorschlag zur Zuordnung: Rostlaube → klammer, Kiste → kiste, Boombox Van → van, Dicker Schlitten → limo, Turbo GT → sport.
5. **Hände in der Ich-Sicht** (Taste 3): unten im Bild die Hände mit dem, was man hält:
   - Waffen aus `art/fp`: Faust, Baseball, Messer, Machete, Schlagring, Pistole, Revolver, MP, Flinte, Abgesägte, Kalasch, Sniper, Granate
   - Im Auto das Lenkrad
   - Beim Rauchen Kippe oder Joint
   - Ärmel-Fassung „sleeve“ als Grundform

### Stufe 2 – Böden und Himmel (mittel)
6. **Böden:** Kopfstein, Klinker, Granit, Platten, Hof, Sand, Hafen aus `art/boden` statt der heutigen fotografisch wirkenden Böden. Plätze und Höfe bekommen eine Textur (heute grau).
7. **Himmel:** gemalter Himmel für Tag, Abend und Nacht (3 Bilder), je nach Uhrzeit überblendet.

### Stufe 3 – Figuren als Leute (größer, erst Probe)
8. Die 29 Figurenblätter (vorne, seitlich, hinten) als aufgestellte Bilder für Fußgänger, Crews und Polizei, je nach Blickwinkel die passende Ansicht. **Hinweis:** In `CLAUDE.md` steht „Figur … ruhen (vor dem finalen Stil gezeichnet)“. Ihr habt sie trotzdem gewählt. Ich baue sie erst als Probe an einer Straße und zeige Bilder. Danach entscheidet ihr.

## Was nicht
Ladenfronten an den Türen (nicht gewählt), alte Kartenkacheln, Stilproben, Charaktereditor, neue fal-Bilder, Änderungen an Kernen, Motor-Datei oder Hauptspieldatei.

## Wie viele Bilder
Keine neuen. Übernommen werden (Zahlen vor der Auswahl):
- Stufe 1: rund 20 Fassaden, 6 Dächer, 11 Ladenbilder, 34 Waren, 10 Autobilder, rund 20 Hände
- Stufe 2: 7 Böden und 3 Himmel
- Stufe 3: 29 Figurenblätter

## Grenzen und Risiken
- **Dateigröße:** heute 22 MB; geschätzt +5 bis 10 MB (nicht gemessen, wird je Stufe gemessen).
- **Stil:** Die Bilder stammen aus dem alten Spiel (gezeichnet, Bleistift und Aquarell). Sie wirken nah am finalen Stil, sind aber nicht gegen ihn abgenommen. Deshalb gibt es die Probe und den zweiten Prüfer.
- **Figuren:** Sie haben nur drei Ansichten; schräg von oben wirken flache Bilder schnell wie Pappaufsteller.
- **Leistung:** Ohne Grafikkarte nicht prüfbar.

## Was unbemerkt falsch sein kann und womit gemessen wird (Tests zuerst)
| Was | Messung |
|---|---|
| Haus bekommt keine oder eine fremde Fassade | B1: jede Bauart hat mindestens eine Fassade, jeder Körper ein vorhandenes Bild; je Viertel die Verteilung (Zählung) |
| Fachwerk-Häuser ohne Fachwerk | B2: alle Körper mit `fachwerk` tragen eine Fachwerk-Fassade |
| Bild fehlt im Spiel (Ladefehler) | B3: alle eingebetteten Bilder laden (`naturalWidth > 0`) |
| Menü zeigt das falsche Ladenbild oder Autobild | B4: Ladenbild passt zur Art des Ladens von `wi.hier`, Autobild zum Modell des Eintrags |
| Hände falsch oder in der falschen Sicht | B5: in der Ich-Sicht sichtbar, in den anderen Sichten nicht; Bild passt zur Waffe in der Hand, im Auto das Lenkrad |
| Altes bricht | SF0–SF8, UI0–UI7, A1–A4, Ladetest, Hauptspieldatei unverändert (sha1) |
| Größe und Ladezeit | Ausgangswert vor dem Bau, Wert danach |

## Woran fertig (je Stufe)
Tests grün, Gegenprobe rot, Bilder der Probe an euch, Spieldatei an euch. Stufe 1 zuerst.

## Quellen
- Auswahl des Kollegen, 03.12.2026 (Wortlaut in `auftraege.json`).
- Sichtung des Ordners „Generierte Visuals“, 03.12.2026: 21 Gruppen, rund 540 Bilder (Übersichtsblätter an den Kollegen).
- `stil.md` Fassung 2 und Teil I der Bible (Palette gedämpft, Bleistift, lesbar).
- Befunde des zweiten Prüfers zur Textur-Probe (`auftraege.json`, Auftrag 2026-12-03-1353, Feld `pruefer_vorab`: Wiederholung, Fachwerk, Dach zu knallig, Plätze grau).
- Motor: Fassade je Haus über `D.fas[h.a]` in `welt_motor.html`; Dachbild fest `d_ziegel` oder `d_flach`.

## Annahmen
- **Eine Fassade je Haus ist ohne Änderung der Motor-Datei möglich.** Der Motor liest `const F=KIT?D.fas[h.a]:null` (einmal vorhanden, geprüft). Ein Einsatz beim Bauen, der stattdessen ein Feld des Hauses liest, reicht dafür. Ob alles andere dabei gleich bleibt, prüfen Test und sha1 der Hauptspieldatei.
- **Die Körper tragen `fachwerk`, `laden`, `viertel`.** Geprüft am 03.12. in `haeuser.json`.
- **Die Modelle des Händlers sind rostlaube, kiste, boombox_van, schlitten, turbo_gt.** Geprüft am 03.12. (`D.k3ah.angebot`).
- **Himmel und Figuren-Bilder brauchen neue Zeichenwege im Motor.** Geprüft: Der Motor hat keinen Himmel als Bild, und die Leute sind 3D-Körper aus Gliedern. Deshalb kommen sie in Stufe 2 und 3.
