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
