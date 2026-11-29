# Wahlen der Spur D „Stadtdesign“ (Ausbau-Läufe 29.11.2026)

Jede Wahl: **entschieden nach Vorschlag, 29.11., kippbar.** Grund und Quelle stehen dabei. Niemand hat zugeschaut; der Projektinhaber kann jede Zeile einzeln kippen.

## D1 Bestandsaufnahme
- **WD1 Fußweg statt Luftlinie.** Gemessen wird der Weg auf dem Gehwegnetz von der Haustür (gewichtet mit den Bewohnern je Haus). Grund: so läuft die Figur und so laufen die Leute; die Luftlinie unterschätzt (Bank: halber Weg 588 m Luftlinie gegen 802 m Fußweg). Quelle: `gehwege.json`.
- **WD2 Sollwerte = Untergrenze aus der schwächeren Quelle, Ziel aus dem Bundesgebiet 1996.** Grund: Ost-Städte hatten 1996 weniger Bankstellen und Läden als der Westen; für ein GTA-ähnliches Spiel reicht die Untergrenze. Quellen: `bauzettel-versorgung-ab.md`.
- **WD3 Wege für Bank, Automat, Apotheke: 90 % der Bewohner höchstens 1 000 m.** Eigene Wahl, übertragen von der Nahversorgung (500–1 000 m, Thünen 2013); für Banken nicht belegt.
- **WD4 Nachfrage eingefroren.** `laeden.py` liest Bewohner je Haus vom Stand vor Spur D (`versorgung-nachfrage.json`) statt aus `wirtschaft.json`. Grund: sonst hängt der Generator von seinem eigenen Ergebnis ab und bleibt nicht byte-gleich.

## D2 Banken, Automaten, Post (Fassung 2 nach dem zweiten Prüfer, 29.11., 16:4x)
- **WD5 34 Bankstellen für die ganze Stadt** (82 592 Bewohner der eingefrorenen Nachfrage ÷ 2 455, für die Stadt gerundet), davon **20 % im Kern** (7, nächst dem Markt), der Rest nach Bewohnern auf die Wohnviertel; Platte höchstens eine je Art (Dienstleistungszentrum). Grund: SB10 „Dichte fällt vom Zentrum“, Prüfer 2/5/8. Kernanteil eigene Wahl. Quelle der Zahl: Bankstellenbericht 2000 (Stand 2000 – 1996 gab es im Osten eher mehr Stellen; die Zahl ist also eine Untergrenze).
- **WD6 Schild der neuen Sparkassen-Stellen: „Schweinspart“** (beschlossene Kette, an kein Viertel gebunden). Genossenschafts- und Geschäftsbanken heißen `[Bank n]`, bis der Projektinhaber Namen gibt. „Deutsch & Blank“ bleibt im Bahnhofsviertel (Prüfung L16).
- **WD7 Gruppen:** Kern – Großbanken und die Hauptstelle der Genossenschaftsbank (5 : 1); Vorstädte – Sparkasse : Genossenschaft 2 : 1. Grund: Sparkassen hatten im Osten das dichteste Netz (Prüfer 6; **nicht an Ost-Zahlen geprüft**, bundesweit 1996 fast 1 : 1 nach BIS Tab. 5). Die Banken des Bestands bekommen die Gruppe nach ihrem Schild (Schweinspart = Sparkasse, Deutsch & Blank = Geschäftsbank).
- **WD8 Post: 1 je 6 833 Bewohner** (Planziel 12 000 Filialen, BT-Drs. 13/6556) statt 1 je 4 824 – die 17 000 Filialen von 1996 enthalten die Landposten (Prüfer 7). Platzhalter `[Postamt n]`; nie näher als 60 m an einer Bank (Prüfer 3, eigene Wahl); untereinander mindestens 400 m.
- **WD9 Geldautomaten wie bisher an jeder Bank und jedem Postamt** (Regel aus Gamedesign-Lauf 1, geprüft von `test/k3-geld.cjs` G11). Die erste Fassung (zwei Automaten an Hauptstellen, keine an neuen Postämtern) brach G11 und war aus der Zielzahl zurückgerechnet (Prüfer 14) – verworfen. Ergebnis: 47 Automaten (Soll ≥ 38).
- **WD10 Konto bei jeder Schweinspart-Stelle:** Automaten und Schalter der neuen Schweinspart-Stellen gelten als „eigene Bank“ (gebührenfrei), weil `geld_orte.py` nach dem Namen geht.
- **WD11 Lage nach Weg nur unter Plätzen an Haupt-, Sammel- und Schnellstraßen** (oder um Markt und Meile, Bahnhofsviertel): erst die Lage nach SB10, dann unter diesen die Stelle mit dem größten Gewinn an Weg für die Bewohner. Die erste Fassung ließ jede Ecke von Wohnstraßen zu und verteilte die Banken wie ein Raster (Prüfer 1, 2, 12). Gierig nach Weg ist eigene Wahl (kein Vorbild).
- **WD12 Mindestabstände:** gleiche Art 50 m (Prüfung L14 der Läden), Post 400 m, Supermarkt 250 m, Drogerie/Getränke/Apotheke 150 m – eigene Wahl; gemessen am gesetzten Punkt (Prüfer 4). Im Kern dürfen Banken dicht stehen (50 m).
- **WD13 Kern = Altstadt um den Markt.** Bahnhofsviertel ist kein eigener Kern (dort stehen schon zwei Banken des Bestands und die Hauptpost).
