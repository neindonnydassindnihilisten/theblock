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
