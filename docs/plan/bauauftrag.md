# THE BLOCK – Bauauftrag: was die Karte für jedes Bild liefert (Fassung 2, 11.11.2026, 23:40)

Ersetzt Entwurf 1 vollständig. Geändert: **Bausatz-Teile statt ein Bild je Haus**, feste Maße aus dem Architektur-Baukasten, Strich-Stufe, neue Stilvorlagen, drei Detailstufen. Maßgeblich für Maße und Bausätze ist `the-block-architektur.md`, für den Stil `the-block-stil.md`.

**Es gilt: erst die Karte, dann Bilder. Vor jedem Generieren fragen.** Das fal-Konto ist seit 11.11. wieder aufgeladen; der Preis je Bild ließ sich über die Preisabfrage nicht ermitteln.

## 1. Grundsatz
Die Karte weiß von jedem Haus Form, Maße, Bausatz und Zustand. Bilder entstehen nicht je Haus, sondern je **Teil eines Bausatzes** in festen Maßen (Fassadenfeld 3 m breit, Geschosshöhe je Bautyp, 64 Bildpunkte je Meter). Der Motor setzt jedes Haus aus Teilen zusammen. So überleben die Bilder jede neue Karte. Eigene Bilder bekommen nur **Einzelstücke** (Kesselhaus, Rathaus, Hochbunker, Bahnhof und weitere) und **Ladenfronten**.

## 2. Zwei Dateien aus dem Generator

**a) Je Haus (in `gebaeude` der Karte):** feste Nummer, Vieleck, Bausatz, Formbausteine, Geschosse, Höhe in Metern, Dachform, je Wand die Folge der Fassadenfelder (Tür, Fenster, Laden, Durchfahrt, Wand), Strich-Stufe 1–4, Baujahr-Gruppe, Nachbarn, Eingänge, Nutzung je Geschoss, Schild (Platzhalter), kaufbar mit Vorlage. Daraus baut der Motor das Haus; ein Bild wird dafür nicht erzeugt.

**b) Je Bild (`art/block/bauauftrag.json`), ein Eintrag je Teil oder Einzelstück-Seite:**

| Feld | Inhalt |
|---|---|
| Was | Bausatz und Teil (zum Beispiel „Gründerzeit, Obergeschoss-Feld Fenster") oder Einzelstück mit Seite, oder Ladenfront mit Ladenart |
| Maße | Breite und Höhe in Metern und Bildpunkten; Lage von Tür, Fenstern, Sockel, Gesims als gezeichnete Vorlage |
| Strich-Stufe | 1–4; jedes Teil höchstens in zwei Stufen, der Rest als Überlagerung |
| Viertel und Zeit | Bauzeit, Schicht |
| Blick | gerade von vorn, ohne Perspektive, ohne Himmel, ohne Schatten vom Nachbarn; Licht von links oben |
| Stilvorlagen | Bild A und Bilder im Stil der Hände (`art/stil/vorlagenblatt.png`), dazu der abgenommene Stil-Anker des Bausatzes; bei Einzelstücken Fotos nach den Arbeitsregeln |
| Nahtlos | ob das Teil links und rechts an sich selbst anschließt |
| Fassungen | Tag, Nacht (deckungsgleich), zweite Strich-Stufe |
| Wie oft gebraucht | Zahl der Häuser und Felder auf der Karte, die das Teil verwenden (für die Reihenfolge) |

## 3. Vom Auftrag zum Bild
1. Der Generator schreibt beide Dateien.
2. Der **Vorlagen-Zeichner** malt zu jedem Bild-Auftrag die maßgenaue Vorlage.
3. Der Text entsteht aus festen Stilbausteinen des Leitbilds plus den Feldern.
4. Erst **Stil-Anker** je Bausatz (Gründerzeit-Eckhaus, Speicher, Platte, eins in Stufe 4, Kesselhaus), Abnahme durch den Projektinhaber. Dann die Teile.
5. Prüfung je Bild: Maße, Lage von Tür und Fenstern gegen die Vorlage, Naht.
6. Im Spiel: nah alle Teile, mittel ein Bild je Seite (aus den Teilen zusammengerechnet), fern Umriss.

## 4. Regeln
- Jede Hausfront hat eine ganze Zahl Felder; ein Teil passt immer genau in sein Feld.
- Tür und Schaufenster liegen im Feld, in dem die Karte den Eingang hat.
- Tag- und Nachtbild sind deckungsgleich.
- Keine echten Marken, Logos oder Personen; kein Metall- oder Chrom-Look; Fachwerk erst mit späteren Altstadt-Bezirken.
- Ein Innenraum je Marke oder Ladenart, den sich alle Filialen teilen.

## 5. Erfahrungen aus dem alten Kiez (gelten weiter)
- Ein Teil groß aufs Blatt, kein Raster mit vielen Kacheln, keine ganze Szene.
- Stil nicht beschreiben, sondern Stilbilder mitgeben („alle vom selben Zeichner"); ein fertiges Teil als Anker für Putz, Maßstab, Abnutzung.
- Erst ein Probebild, dann die Serie.
- Welches Modell den Strich trifft, wird mit den neuen Stilvorlagen neu geprüft (früher: `openai/gpt-image-2.6/flare/edit` ja, `google/nano-banana-2.1/edit` rutschte bei Hauswänden in Aquarell).

## 5a. Nicht am Modell feststecken (Regel des Projektinhabers, 12.11., 5:36: „Wir dürfen nicht wie letztes Mal mit der blöden Wand feststecken wegen Modellen“)
- **Vor jeder Serie ein Modell-Vergleich:** dasselbe Motiv, dieselben Stilvorlagen, je ein Bild mit zwei bis drei Modellen. Erst das Modell, das den Strich trifft, bekommt die Serie.
- **Höchstens drei Versuche je Motiv und Modell.** Trifft es dann nicht, wird gewechselt: anderes Modell, andere Vorlage oder anderer Weg (zum Beispiel Teil kleiner schneiden, Vorlage maßgenau vorzeichnen). Und es wird sofort gesagt, statt weiterzuprobieren.
- **Stilvorlagen gehen immer mit:** eigene Bilder im gültigen Stil (Hände, Innenraum, Bild A) und der abgenommene Anker der jeweiligen Art. Die Hauptinspirationen (Spiele, fremde Zeichnungen, fremde Fotos) gehen nie als Bild an den Generator, nur ihre Merkmale als Text (Stil-Leitbild).
- **Grenze beim Hochladen (Stand 12.11.):** Aus Claudes Arbeitsumgebung lassen sich lokale Dateien nicht zu fal hochladen (der Zugang zu `v3b.fal.media` ist gesperrt). Als Vorlage gehen deshalb nur Bilder, die schon bei fal liegen (alle früher erzeugten), oder sehr kleine Dateien (bis 64 KB). Eigene Fotos (Kesselhaus) und das Vorlagenblatt brauchen entweder die Freigabe der Adresse `fal.media` in den Einstellungen von Claude oder einen öffentlichen Link.

## 6. Offen
- Zahl der Teile je Bausatz und Kosten: erst, wenn die Karte steht (Feld „wie oft gebraucht").
- Wie viele Fenster-Fassungen je Bausatz gegen Wiederholung (Vorschlag: vier).
- Ladennamen und Schilder (vom Projektinhaber).
