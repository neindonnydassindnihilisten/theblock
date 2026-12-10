# Vorschlag: Häuser nach einem logischen System (10.12.2026, 02:2x, Strang H – nur Vorschlag, nichts gebaut)

**Anlass, Wortlaut des Projektinhabers (10.12., 03:14):** „Ich meine eher, das wir jetzt eine Kombination von einem alten und einem neuen System haben. Man muss jetzt teilweise ja neue Häuserfronten designen bzw. Lädenfronten die angepasst sind. Generell muss die Architektur nach einem sinnvollen logischen System gebaut werden. Nicht einfach nach den gezeichneten Fassaden irgendwo Fenster platzieren. Wir brauchen ja "echte" häuser“

## Heute (nachgesehen)
- Das Raster legt je Wand Achsen fest (F Fenster, S Schaufenster, L Ladentür, T Haustür), und **auf jede Achse kommt ein ganzes gemaltes Feldbild** mit fest eingemaltem Fenster, Markise, Schild (`art/spiel/grundteile/`, z. B. `l_schau2.webp`).
- Seit H1/H1b baut der Innen-Erzeuger echte Räume und schneidet Löcher **aus den Achsmaßen** in diese Bilder. Bild und Loch kommen aus zwei Systemen → Loch und gemaltes Fenster passen nicht (Befund Ladenfront, L145: Loch 1,03–3,76 m, Fenster gemalt 0,8–2,45 m, Markise weggeschnitten).

## Vorschlag
1. **Haustypen mit Regeln** statt freier Bildfelder: je Typ (z. B. Gründerzeit-Altbau, Plattenbau, Nachkriegszeile, Halle, Neubau der 90er) Achsmaß, Geschosshöhen (EG/OG), Sockel, Gesims, Traufe, Fenstermaß und Brüstung als Zahlen.
2. **Reihenfolge Haus zuerst:** Umriss → Treppenhaus und Wohnungen → Achsen folgen den Räumen (Fenster je Zimmer, Haustür am Treppenhaus, Ladenzone im EG über 1–4 Achsen) → Öffnungen als echte Geometrie (Loch, Laibung, Glas, Brüstung) – außen und innen aus denselben Zahlen.
3. **Fassade aus Bauteilen statt ganzer Bilder:** Wandfläche je Material (Putz, Klinker, Platte; kachelbar), Fensterrahmen als Bild **mit offenem Glasfeld** in den festen Maßen des Typs, Haustür, Gesims- und Sockelband, Ladenfront-Bausatz (Schaufensterrahmen, Ladentür, Markise, Schildband, Rollladen) in festen Breiten zum Achsmaß. Das Bild schmückt nur Rahmen und Wand, das Loch macht die Geometrie.
4. **Neue Bilder** im finalen Stil für diese Bauteile (Design, Anzahl und Beschreibung nur nach Rückfrage; fal-Regel höchstens 5 je Bereich – für alle Typen also mehrere Bereiche).

## Was das für den Plan heißt
- Das Paket „Löcher aufs gemalte Fenster“ (Antwort Frage 8) ist **ausgesetzt** (Koordination 10.12., 03:14); Frage 6 (Ladentür an der Ecke) und die Ladenschilder gehen im neuen System auf.
- Neues Paket **HF Fassadensystem** in Strang H: Bauzettel mit Quellen und Annahmen → Probe an 4–6 Häusern mit Vorbild daneben → zweiter Prüfer → Okay → Stadt. Ändert Raster und Stadt (`welt3.py`), braucht darum Okay vor dem Bau.
- Innenräume (H1, H2) bleiben; der Erzeuger liest dann die Achsen des neuen Systems statt der alten.
- Bis zum Okay arbeitet Strang H an Punkten ohne Fassade (Lager offen Frage 10, Ware sichtbar Frage 15, mehr Waren, H3).

## Einschätzung nach Nachsehen (10.12., 03:2x; Frage des Projektinhabers „Stimmt das was ich sage überhaupt? … kritisiere“)
- **Richtig:** Bild und Loch kommen aus zwei Rechnungen und passen nicht zusammen (L145).
- **Genauer:** Es ist schon ein Baukasten je Achse – 62 Grundteile (`art/spiel/grundteile/`, `grundteile.json`: Felder, Sätze, Läden), geschnitten aus 11 fal-Bildern vom 07.12. (`HERKUNFT.md`, `tools/karte3/grundteile.py`). Weil die Teile aus ganzen gemalten Fassaden geschnitten wurden, sitzt das gemalte Fenster in jedem Teil dort, wo das Bild es hatte („Achsmitten bis 23 px neben den Achteln“), und jede Ladenfront ist ein Bild, in zwei Teile geschnitten (Schaufenster + Tür, immer genau zwei Achsen, Markise durchgehend gemalt).
- **Widerspruch zu „Fenster nach den Räumen“:** Bei Gründerzeit-Altbau und Plattenbau kommt in echt zuerst der gleichmäßige Achsrhythmus der Fassade, die Zimmer folgen den Achsen (Wände an den Pfeilern) – so baut der Innen-Erzeuger schon. Die Reihenfolge Raster → Räume ist richtig; falsch ist, dass die Bilder ihre eigenen Maße haben.
- **Darum geänderter Vorschlag (mit der Koordination einig):** eine Maßtabelle je Haustyp als einzige Quelle (Achse, Geschoss, Fenster, Brüstung, Sockel); Bilder und Löcher lesen beide daraus. **Zuerst das EG:** Ladenfront-Bausatz in Maß gezeichnet (Schaufensterfeld, Ladentür, Pfeiler, Markise und Schildband als eigenes Band über die ganze Ladenzone, 1–4 Achsen), Haustür. **OG vorerst:** vorhandene Fensterteile behalten, je Teil das gemalte Fenster messen und das Loch daran ausrichten (das ist Frage 8 – für die OG weiter sinnvoll und billig) oder später neu in Maß zeichnen.

## Haustypen zum Durchsprechen (Antwort auf die Karte: „Erst über die Typen reden“, 10.12., 03:16)
Ist = gemessen in `art/karte3/h-innen/soll.json` (alle 4 103 Körper). „Echt“ = allgemeines Wissen, vor dem Bauzettel an Vorbildern zu prüfen (nicht nachgeprüft).

| Typ (Bauarten der Karte) | Häuser | Ist: Geschosse, EG/OG, Fensterachse (Mitte, 10–90 %) | Echt (zu prüfen) | Bildteile heute |
|---|---|---|---|---|
| A Gründerzeit-Altbau (altbau, mitte, kern) | 3 496 | 3–5; EG 4,2 / OG 3,6 m; 2,95 m (2,5–3,4) | Hochparterre mit Sockel, EG 4–4,5, OG 3,5–3,8 m; Fenster rund 1,2 × 2,3 m; Achse rund 2,5–3 m; Läden im EG mit Schaufenster bis zum Sockel | EG 4 Teile, OG Putz und Klinker je 8, 24 Ladenteile (12 Läden) |
| B Nachkriegszeile (einfach, hinterhaus) | 462 | 1–5; EG 3,3 / OG 2,9 m; 3,0 m (2,7–3,3) | schlicht verputzt, kleinere Fenster, Geschoss rund 2,9 m, wenige Läden | OG 8 Teile, kein eigenes EG |
| C Plattenbau (platte) | 100 | 5–6, 10–11, einmal 18; 2,8 / 2,8 m; 3,0 m (2,9–3,1) | Plattenraster (z. B. 6,0 und 3,6 m breit), Geschoss 2,8 m, Läden eher als Flachbau davor | OG 8 Teile |
| D Halle (halle) | 41 | 1–2; EG 4–9 m; 3,0 m | Tore statt Läden, hohe Fensterbänder | keine eigenen |
| E Schuppen (schuppen) | 4 | 1; 4 m | – | keine |

**Fragen an den Projektinhaber je Typ:** (1) Passt die Liste, fehlt ein Typ (z. B. Neubau der 90er, Altstadt-Fachwerk)? (2) Läden nur in A, oder auch in B und als Flachbau vor C? (3) Wie breit darf ein Laden sein (1–4 Achsen)? (4) Mit welchem Typ anfangen (Vorschlag: A, EG zuerst – 85 % der Häuser und fast alle Läden)? (5) Vorbilder: Fotos echter Häuser, die dir gefallen?
