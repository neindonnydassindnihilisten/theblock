# Befund: Ladenfronten abgeschnitten, Läden falsch platziert (gemeldet 10.12.2026, 01:43, Bildschirmfoto vom 09.12., 13:46, AKTUELL_2026-12-09)

**Wortlaut des Projektinhabers:** „übrigens sind die Läden falsch platziert und die Ladenfronten waren abgeschnitten durch Türen usw. Ich konnte bis jetzt noch nicht viel anschauen, aber das mache ich morgen. Ist das dann noch aktuell?“

**Stand:** beantwortet, nicht behoben (Regel 3, F50). Ort im Bild: Pfandhaus L145, Körper 102455 (Haus G1192, Hafenvorstadt), Straßenwand 18,7 m.

## Was die Daten sagen (nachgesehen in `art/karte3/h-innen/soll.json`)
Raster der Straßenwand von links: F F **S L** T F F – Schaufenster (`l_schau2`) und Ladentür (`l_tuer2`) je eine Achse (2,7 m), direkt rechts daneben die Haustür (T). Die Ladenfront ist also nur zwei Achsen breit; das kommt aus der Raster-Regel (`tools/karte3/welt3.py` Z. 1919–1933: Ladentür in ihre Achse, eine Nachbarachse wird Schaufenster).

## Ursachen (Stellen)
1. **Löcher statt Bild:** Seit H1b (Lauf H 8) schneidet `tools/karte3/haus_innen_schicht.js` (Abschnitt H1b) über jeder Öffnung das Feld aus und zeichnet nur einen Rahmen um das Loch; die Lochgröße kommt aus der Achse (Achsmitte, Wahl WH34), nicht aus dem gemalten Fenster. Darum fehlen von der gemalten Ladenfront Tür, Teile der Markise und des Rahmens, und das Schaufenster ist ein Loch. → Antwort auf Frage 8 (10.12., Karte 7): **Löcher genau auf das gemalte Fenster** – baut der nächste H-Lauf.
2. **Grau dahinter:** Hinter dem Loch steht der Grauraum (H1c); der Ladenraum mit Tresen und Regal ist erst mit `MH_H2` drin – nach der Antwort auf Frage 13 (10.12.) kommt H2 ins Hauptspiel. Auch dann bleibt es Grauraum (Platzhalter), bis die Einrichtung Bilder bekommt (H3, Bilder nur nach Rückfrage).
3. **Kasten vor der Tür** (auf dem Foto): behoben mit H1d (09.12., Lauf H 10), im AKTUELL-Stand seit 15:17.
4. **Helle senkrechte Linien** an den Feldrändern (auch durch die Obergeschosse): Ursache **nicht geprüft**.
5. **„Läden falsch platziert“:** nicht eindeutig – gemeint sein kann (a) die Ladenfront nur zwei Achsen neben der Haustür, (b) das Schild als Schrift-Etikett über der Markise statt am Laden, (c) Läden an Stellen, wo in echt keiner wäre (Lage aus `laeden.py`, Kartendaten). Frage an den Projektinhaber.

## Bild (Probe mit allen H-Paketen, 10.12., 01:5x)
`art/karte3/h-innen/befund-ladenfront-L145-jetzt.png`: Kasten weg; Tür und Schaufenster als graue Löcher, Markise halb.

## Nachtrag 10.12., 02:1x: dasselbe Foto noch einmal (Antwort auf Frage 17)
Der Projektinhaber hat auf Frage 17 ohne Text dasselbe Foto geschickt. Gelesen (Projekt-Koordination): Das gemalte Ladenbild sitzt neben den Öffnungen – links ein leeres Schaufensterloch, Tür und Markise rechts daneben. **Nachgesehen (Daten, Bild, Foto):**
- Die Bilder sitzen **nicht** verschoben: Schaufenster-Feld `l_schau2` (Achse S) und Tür-Feld `l_tuer2` (Achse L) liegen je genau auf ihrer Achse; beide Bilder haben eine durchgehende Markise (`art/spiel/grundteile/l_schau2.webp`, `l_tuer2.webp`).
- Was fehlt, schneidet das Loch weg: Schaufenster-Öffnung in 102455 **1,03–3,76 m** über dem Boden, 2,27 m breit (Erzeuger, Achse S, Sockel 0,83 m, EG 4,2 m). Im Bild `l_schau2` liegt das gemalte Fenster bei rund 0,8–2,45 m, die Markise bei 2,45–3,25 m, die Schildfläche darüber bis rund 4,0 m (Zeilen des Bildes gemessen, Feld = Höhe des EG angenommen; auf dem Foto passen Lochoberkante 3,7 m und Markise rechts 2,4–3,1 m dazu). Das Loch nimmt also Markise und halbe Schildfläche des Schaufenster-Felds mit; übrig bleibt die Markise nur über der Tür → die Ladenfront wirkt nach rechts verrutscht.
- Ursache ist dieselbe wie Punkt 1 oben: Lochmaß aus der Achse statt aus dem gemalten Fenster (WH34, `haus_innen_schicht.js` H1b). Die Antwort auf Frage 8 (Löcher genau aufs gemalte Fenster, Tabelle je Bild) behebt genau das; der nächste H-Lauf baut sie (Kurzstand H, Reihenfolge Punkt 2) und nimmt 102455 / L145 als Prüfstelle (Markise im Schaufenster-Feld sichtbar, Loch innerhalb des gemalten Rahmens).
- Zusätzlich auf dem Foto: helle senkrechte Linien an den Feldrändern (Punkt 4, Ursache weiter nicht geprüft).
