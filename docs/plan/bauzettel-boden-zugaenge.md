# Bauzettel: Böden, Himmel und klare Zugänge in der Spielfassung (Auftrag 2026-12-03-2135-boden-zugaenge)

Stand 03.12.2026, 21:50 – wartet auf Okay. Gilt nur für `dist/der-block-spiel.html` (Einsätze beim Bauen in `welt3.py`, nur mit `SPIEL=1`). Motor-Datei, Hauptspieldatei und Kerne bleiben unverändert.

## Befund (nachgemessen, 21:40)
- **Boden:** Er liegt nicht zu tief. Über 373 von 530 ha liegt eine Schicht in flachen Planfarben (`welt_motor.html` Zeile 115 `farbe(...)` ohne Bild, Zeile 200 `+.005` m über dem Gelände). Betroffen sind 162 ha Grün und 211 ha Höfe, Gärten, Grundstücke und Plätze. Gezeichnet sind nur Straßen und Gehwege.
- **Läden:** L öffnet das Menü. An 60 von 60 Ladentüren nennt es den richtigen Laden. Es fehlt das Finden: Die Türen im Fassadenbild sitzen im Raster, der Name über der echten Tür erscheint erst ab 30 m, der Hinweis steht klein in der Leiste, und Läden haben keinen Innenraum.

## Auswahl des Kollegen (21:47)
Boden „Mit Himmel zusammen“ · Zugänge „Marke am Eingang (Vorschlag)“ und „Echte Tür auf die Fassade“ · dazu: „die taste l ist doch shcon belegt, damit öffnet mal das menp, nimm eine andere nicht belgete taste“ · Betreten „Drinnen-Ansicht als Bild (Vorschlag)“.

## Was gebaut wird

### A. Böden (Probe an 6 Stellen, zweiter Prüfer, euer Okay, dann die Stadt – Regel 18)
Die flache Schicht bekommt Bilder aus „Generierte Visuals/art/boden“. Zuordnung je Fläche:

| Fläche (Code) | Boden |
|---|---|
| Grün (3) | Rasen; in der Platte der dünnere Rasen „arm“ |
| Giebelhäuser Altstadt (30), Altbau Hafenvorstadt (32) | Hof (Kopfstein und Erde) |
| Gründerzeit-Blockrand (31) | Hof |
| Siedlung der 30er (33) | Rasen (Gärten) |
| Wohnhof der 50er (34), Platte (35) | Rasen mit Plattenwegen (Rasen mit Platten darüber im Raster) |
| Gewerbe (36) | Asphalt |
| Hafen (37), Speicher (38) | Hafenpflaster |
| Sonderfläche (39) | Platten |
| Parkplatz (20) | Asphalt „einfach“ |
| Plätze (21) | Klinker, am Markt Granit |

Größe im Spiel: je Bild 6–9 m (wie das Kit). Die Bodenart für die Spiellogik bleibt unverändert, es ändert sich nur das Bild.

### B. Himmel
Drei gemalte Himmel (Tag, Abend, Nacht) aus „art/boden“, je nach Uhrzeit überblendet. Sie stehen hinter der Stadt. Der Dunst am Horizont nimmt die Farbe vom unteren Himmelsrand, damit keine Kante entsteht.

### C. Marke am Eingang
Vor jeder echten Ladentür (444 von 476 Läden haben eine Tür in den Daten) liegt ein gezeichneter Kreis am Boden, mit dem Symbol der Ladenart wie auf der Karte. Er ist ab 60 m zu sehen und wird nicht durch Häuser hindurch gezeigt. Wer im Kreis steht, sieht unten in der Mitte: „O – reingehen: Kiosk Am Anleger“. Läden ohne Tür in den Daten (32) bekommen die Marke am nächsten Gehwegpunkt.

### D. Echte Tür auf der Fassade
An jeder echten Ladentür kommt ein Türbild auf die Wand: 1,4 × 2,6 m, mit einem gezeichneten Ladenfenster, ausgeschnitten aus den Fassadenbildern. **Grenze:** Die Türen im Raster der Fassadenbilder bleiben. Wegzunehmen wären sie nur mit neuen Fassaden ohne Türen; das hieße neue Bilder, später, nach eurer Frage. Die echte Tür erkennt man dann an Tür und Marke zusammen.

### E. Reingehen: Taste O (neu; L bleibt das Menü)
Frei sind I, J, O, Y und Z; Y und Z liegen auf deutschen Tastaturen vertauscht, J war für den Kampf vorgeschlagen. **Vorschlag: O** (wie „öffnen“).
- O im Kreis vor der Tür öffnet die **Drinnen-Ansicht**: Das Ladenbild füllt den Schirm. Darüber liegt eine Liste mit dem, was man dort tun kann (dieselben Einträge wie „Hier:“ im Menü L). Esc oder O führt wieder hinaus.
- Ladenbilder gibt es für 9 Arten (Kiosk, Späti, Autohändler, Werkstatt, Apotheke, Krankenhaus, Baumarkt, Waffenhändler, Mixtape-Laden). Die übrigen 33 Ladenarten (Kneipe, Bäcker, Friseur …) zeigen vorerst ein leeres gezeichnetes Blatt mit dem Namen. Bilder dafür wären neue fal-Bilder, nach eurer Frage.
- Außerhalb eines Kreises zeigt O kurz: „Hier ist kein Eingang“.

## Was nicht
Echte begehbare Ladeninnenräume, neue fal-Bilder, Figuren (Stufe 3), Fassaden ohne Raster-Türen, Änderungen an L, Kernen, Motor-Datei, Hauptspieldatei.

## Wie viele Bilder
Keine neuen. Aus dem Ordner kommen 11 Böden und 3 Himmel. Das Türbild wird aus vorhandenen Fassaden ausgeschnitten, das Mixtape-Ladenbild ist schon gesichtet.

## Grenzen und Risiken
- Dateigröße: geschätzt +3 bis 5 MB (gemessen wird je Schritt).
- Böden: Gekachelte Bilder können aus der Höhe als Muster auffallen. Das zeigt die Probe.
- Himmel: Ob er zum festen Dunst passt, ist nicht geprüft. Die Probe zeigt Tag und Nacht.
- Türbild: Es sitzt auf der Hauswand. An schrägen Wänden oder in Durchfahrten kann es danebenliegen. Gemessen wird mit C4.
- Ohne Grafikkarte nicht prüfbar: Flüssigkeit und Lesbarkeit im echten Spiel.

## Was unbemerkt falsch sein kann und womit gemessen wird (Tests vor dem Bau: `test/k3-zugang-welt.cjs`)
| Was | Messung |
|---|---|
| Fläche bleibt flach gefärbt | C1: jeder Flächen-Code hat ein Bild; an 6 Stellen streuen die Bildpunkte der Fläche im Bild (nicht eine Farbe); Gegenprobe ohne Böden muss rot werden |
| Himmel fehlt oder bleibt gleich | C2: Bildpunkte oben im Bild sind nicht die Löschfarbe; Tag und Nacht unterscheiden sich |
| Marke fehlt, sitzt falsch oder scheint durch Häuser | C3: je Laden mit Tür bis 60 m eine Marke an der Tür (≤ 1 m), keine über 60 m, keine hinter einem Haus |
| Tür sitzt neben der Wand | C4: jede echte Ladentür hat ein Türbild, höchstens 0,3 m von der Wand und 0,5 m vom Türpunkt |
| O öffnet den falschen Laden oder geht überall | C5: an 20 Türen öffnet O die Drinnen-Ansicht genau dieses Ladens (Bild und Einträge wie wi.hier), Esc schließt; 30 m weg öffnet O nichts |
| Altes bricht | B1–B5, SF0–SF8, UI0–UI7, A1–A4, Ladetest; Hauptspieldatei sha1 c2f47f8405d7 bleibt |

## Woran fertig
Tests grün, Gegenproben rot, Probebilder (Boden an 6 Stellen, Tag und Nacht, Marke, Tür, Drinnen-Ansicht) an euch, zweiter Prüfer, euer Okay zur Stadt, dann die Spieldatei.

## Quellen
- `stil.md` Fassung 2 (Stand 12.11.): Palette, Lesbarkeit fürs Spiel („Umgebungen zeigen Straße, Gehweg, Eingang, Höhe verständlich“).
- World Creation Bible Abschnitt 7 (Stand 12.11.): Eingänge und Gameplay-relevante Bereiche verständlich zeigen; Abschnitt 22: Orientierungspunkte.
- `architektur.md` Abschnitt 4 (Stand 11.11.): „Eingang im Bild liegt immer in einem festen Feld (das Feld, in dem die Karte den Eingang hat)“.
- `erfahrungen.md` Abschnitt 9 (Stand 13.11.): „Richtige Stores“, Verkäufer hinter der Theke; Abschnitt 15: Karte mit Symbolen je Art.
- Zweiter Prüfer zur Fassaden-Probe (03.12., `auftraege.json`): Befunde 5, 11, 12 (Türen im Raster, Eingang nicht im Tür-Feld, keine Ladenfront).
- Messung 03.12., 21:40: Flächen je Code (`D.formen`), 60 Ladentüren (`wi.hier`), freie Tasten in `dist/der-block-spiel.html`.

## Annahmen
- **Die flache Schicht kann je Code ein Bild zeichnen, ohne die Motor-Datei zu ändern.** Geprüft: Der Shader `P_FORM` hat genau eine Zeile `vec3 c=farbe(floor(vuv.x+.5));`. Ein Einsatz beim Bauen, der stattdessen Bilder liest, ist möglich. Die Bindung der Bilder ist noch nicht geprüft.
- **Die Böden im Ordner sind Draufsichten, die sich kacheln lassen.** Gesichtet am 03.12. in der Übersicht; ob sie wirklich nahtlos sind, ist nicht geprüft.
- **444 von 476 Läden haben einen Türpunkt.** Geprüft am 03.12. in `art/karte3/wirtschaft.json`.
- **O, I, J, Y und Z sind frei.** Geprüft am 03.12. in der Spieldatei (keine Bindung gefunden).
- **Der Himmel lässt sich hinter die Stadt legen.** Nicht geprüft. Der Motor löscht mit einer festen Farbe (`gl.clearColor(.937,.914,.863,1)`). Geplant ist, den Himmel als erstes Bild im Durchgang zu zeichnen; wird beim Bau als Erstes gemessen.
