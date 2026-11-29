# Wahlen der Spur D „Stadtdesign“ (Ausbau-Läufe 29.11.2026)

Jede Wahl: **entschieden nach Vorschlag, 29.11., kippbar.** Grund und Quelle stehen dabei. Niemand hat zugeschaut; der Projektinhaber kann jede Zeile einzeln kippen.

## D1 Bestandsaufnahme
- **WD1 Fußweg statt Luftlinie.** Gemessen wird der Weg auf dem Gehwegnetz von der Haustür (gewichtet mit den Bewohnern je Haus). Grund: so läuft die Figur und so laufen die Leute; die Luftlinie unterschätzt (Bank: halber Weg 588 m Luftlinie gegen 802 m Fußweg). Quelle: `gehwege.json`.
- **WD2 Sollwerte = Untergrenze aus der schwächeren Quelle, Ziel aus dem Bundesgebiet 1996.** Grund: Ost-Städte hatten 1996 weniger Bankstellen und Läden als der Westen; für ein GTA-ähnliches Spiel reicht die Untergrenze. Quellen: `bauzettel-versorgung-ab.md`.
- **WD3 Wege für Bank, Automat, Apotheke: 90 % der Bewohner höchstens 1 000 m.** Eigene Wahl, übertragen von der Nahversorgung (500–1 000 m, Thünen 2013); für Banken nicht belegt.
- **WD4 Nachfrage eingefroren.** `laeden.py` liest Bewohner je Haus vom Stand vor Spur D (`versorgung-nachfrage.json`) statt aus `wirtschaft.json`. Grund: sonst hängt der Generator von seinem eigenen Ergebnis ab und bleibt nicht byte-gleich.

## D2 Banken, Automaten, Post (Fassung 2 nach dem zweiten Prüfer, 29.11., 16:4x)
- **WD5 33–34 Bankstellen für die ganze Stadt** (gebaut 33: eine Stelle im Bahnhofsviertel nicht gesetzt, LD8) (82 592 Bewohner der eingefrorenen Nachfrage ÷ 2 455, für die Stadt gerundet), davon **20 % im Kern** (7, nächst dem Markt), der Rest nach Bewohnern auf die Wohnviertel; Platte höchstens eine je Art (Dienstleistungszentrum). Grund: SB10 „Dichte fällt vom Zentrum“, Prüfer 2/5/8. Kernanteil eigene Wahl. Quelle der Zahl: Bankstellenbericht 2000 (Stand 2000 – 1996 gab es im Osten eher mehr Stellen; die Zahl ist also eine Untergrenze).
- **WD6 Schild der neuen Sparkassen-Stellen: „Schweinspart“** (beschlossene Kette, an kein Viertel gebunden). Genossenschafts- und Geschäftsbanken heißen `[Bank n]`, bis der Projektinhaber Namen gibt. „Deutsch & Blank“ bleibt im Bahnhofsviertel (Prüfung L16).
- **WD7 Gruppen:** Kern – Großbanken und die Hauptstelle der Genossenschaftsbank (5 : 1); Vorstädte – Sparkasse : Genossenschaft 2 : 1. Grund: Sparkassen hatten im Osten das dichteste Netz (Prüfer 6; **nicht an Ost-Zahlen geprüft**, bundesweit 1996 fast 1 : 1 nach BIS Tab. 5). Die Banken des Bestands bekommen die Gruppe nach ihrem Schild (Schweinspart = Sparkasse, Deutsch & Blank = Geschäftsbank).
- **WD8 Post: 1 je 6 833 Bewohner** (Planziel 12 000 Filialen, BT-Drs. 13/6556) statt 1 je 4 824 – die 17 000 Filialen von 1996 enthalten die Landposten (Prüfer 7). Platzhalter `[Postamt n]`; nie näher als 60 m an einer Bank (Prüfer 3, eigene Wahl); untereinander mindestens 400 m.
- **WD9 Geldautomaten wie bisher an jeder Bank und jedem Postamt** (Regel aus Gamedesign-Lauf 1, geprüft von `test/k3-geld.cjs` G11). Die erste Fassung (zwei Automaten an Hauptstellen, keine an neuen Postämtern) brach G11 und war aus der Zielzahl zurückgerechnet (Prüfer 14) – verworfen. Ergebnis: 47 Automaten (Soll ≥ 38).
- **WD10 Konto bei jeder Schweinspart-Stelle:** Automaten und Schalter der neuen Schweinspart-Stellen gelten als „eigene Bank“ (gebührenfrei), weil `geld_orte.py` nach dem Namen geht.
- **WD11 Lage nach Weg nur unter Plätzen an Haupt-, Sammel- und Schnellstraßen** (oder um Markt und Meile, Bahnhofsviertel): erst die Lage nach SB10, dann unter diesen die Stelle mit dem größten Gewinn an Weg für die Bewohner. Die erste Fassung ließ jede Ecke von Wohnstraßen zu und verteilte die Banken wie ein Raster (Prüfer 1, 2, 12). Gierig nach Weg ist eigene Wahl (kein Vorbild).
- **WD12 Mindestabstände:** gleiche Art 50 m (Prüfung L14 der Läden – gilt auch für Bekleidung und Schuhe, obwohl sie in echten Fußgängerzonen Tür an Tür stehen: Frage an den Projektinhaber), Post 300 m, Supermarkt 200 m, Drogerie und Apotheke 150 m – eigene Wahl; gemessen am gesetzten Punkt (Prüfer 4). Im Kern dürfen Banken dicht stehen (50 m).
- **WD13 Kern = Altstadt um den Markt.** Bahnhofsviertel ist kein eigener Kern (dort stehen schon zwei Banken des Bestands und die Hauptpost).

## D3 Lebensmittel und Läden nach Kaufkraft (Fassung 3 nach dem zweiten Prüfer D3–D5, 29.11., 17:3x)
- **WD15 Lebensmittelmärkte 1 je 3 400 Bewohner, nur an Haupt-/Sammelstraßen und Einmündungen** (nicht an Ecken von Wohnstraßen: dort passt kein Markt ab 400 m² ins Erdgeschoss eines Gründerzeithauses – Prüfer D3 A1). Quelle Rostock-Südstadt (Plattenbaugebiet), für die Gründerzeit übertragen – eigene Wahl. Platzhalter `[Supermarkt n]`, keine Kette.
- **WD16 Bekleidung 1 je 4 260 und Schuhe 1 je 14 200 Bewohner (die Hälfte der Brandenburger Dichte 1993), alle neuen im Kern um den Markt** (zentrenrelevant). Der zweite Prüfer (D3 A14) hielt die Teilung durch den Abfluss für doppelt gezählt; mit der vollen Dichte (1 je 2 130 bzw. 7 100) waren aber im Langlauf von Wirtschaft I **22 von 37 Bekleidungs- und 4 von 11 Schuhläden in Not** (Kasse unter den Monatskosten) – das Modell kennt keine Kundschaft aus dem Umland. Darum die halbe Dichte; Frage an den Projektinhaber: Umland-Kaufkraft in Wirtschaft I (dann volle Dichte).
- **WD17 Drogerie 1 je 13 000, Apotheke 1 je 5 000** (Brandenburg 1993, Rostock 1997) nach Bewohnern auf die Viertel.
- **WD18 Getränkeläden gestrichen** (nur Westquelle Nürnberg, Prüfer D3 A15).
- **WD19 Bahnhofsviertel ohne neue Stellen** (LD8); seine Bewohner gehen zu den Nachbarn. Auftrag an den Karten-Chat (Teilung).

## D4 Wachen und Telefonzellen
- **WD20 Telefonzellen mit Bordsteinplatz bis 40 m** (Spielregel Taxi, keine Quelle), in der Platte auch in den Höfen (Prüfer D4 A5: wenige private Anschlüsse; Zellen an Kaufhalle und in den Höfen).
- **WD21 Zweite Wache nach Fußweg** (Gehwegnetz; der Bahndamm hat wenige Durchgänge), an Haupt- oder Sammelstraße, Haus bleibt Wohnhaus (Daten zur Probe). Zahl 1 je 52 000 aus Hessen (Reviere und Stationen zusammen – schwache Quelle).

## D5 Wohlhabende (Fassung 2 nach dem zweiten Prüfer)
- **WD14 Lagen der Wohlhabenden:** Siedlung der 30er (Einfamilienhäuser mit Garten) 25 %, Altstadt bis 250 m um Markt und Kirche 25 % **verstreut** (1996 Haus für Haus saniert), am Stadtteich (bis 400 m) 50 % mit zuerst den Häusern mit höchstens 30 Bewohnern (große Wohnungen); nicht gefüllte Anteile gehen an die nächste Lage. Anteile eigene Wahl; ganze Häuser bleiben (die Daten kennen die Schicht nur je Haus).

## D6 Weitere Punkte
- **WD22 Arztpraxen als Daten zur Probe:** 46 Praxen (1 je 1 795 Bewohner, Allgemeinärzte 1996) im 1. Obergeschoss bestehender Wohnhäuser an Haupt- und Sammelstraßen, nach Bewohnern auf die Viertel, mindestens 80 m auseinander; in der Platte ein Ärztehaus an der Ladenzeile. Kein Laden, keine Änderung an Häusern; kein Kern liest die Datei (`art/karte3/aerzte-d.json`). Eine Praxis je Arzt, Abstand und Lage: eigene Wahl.
- **WD23 Weg zum Arzt: 90 % höchstens 1 000 m** (wie Apotheke, eigene Wahl).

## Lauf 3 – Antworten des Projektinhabers (29.11., 18:4x; Bauzettel `bauzettel-antworten-ab.md`)
Die Grundsatzfragen (b, c, d, f) sind **vom Projektinhaber entschieden, 29.11.**; nur die Zahlen darunter sind eigene Wahl („entschieden nach Vorschlag, 29.11., kippbar“).
- **WD24 (Lauf 2) Arten im Dienstleistungswürfel der Platte:** Lebensmittel, Sparkasse, Post, Apotheke, Bäcker (Kette „Goldene Kruste“, L13), Fleischer, Gaststätte, Friseur. Grund: Vorbild Wohnkomplex (MieterEcho 2018), Komplexrichtlinie nicht gelesen.
- **WD25 (b) 4 Läden je 100 m Straße an Haupt-, Sammel- und Schnellstraßen, mindestens 12.** Grund: Parzellen 20–31 m (Kodydek 2019, S. 119) → je Seite rund 4 Häuser je 100 m, also etwa jedes zweite Haus mit Laden; bleibt unter der Richtgröße 15–20 Türen je 100 m. Gilt für neue Stellen der Spur D; der Bestand bleibt mit 12 gesetzt (Kennungen gleich).
- **WD26 (d) Umland-Zufluss Bekleidung 1,0 (Zentralität 200 in dieser Kategorie)** in `daten/wirtschaft.json → umland_d`, Bekleidung 1 je 2 130 und Schuhe 1 je 7 100 (volle HGZ-Dichte). Grund: damit trägt sich die volle Dichte; keine Zentralitätswerte von 1996 gefunden. Der Kern liest die Zahl noch nicht (Schnittstelle im Kurzstand).
- **WD27 (f) Eckläden 1 je 4 000 Bewohner der Altbau-Wohnviertel, 150 m zu jedem Lebensmittelladen, nur Eckhaus an Wohnstraße.** Grund: 1989 rund 1 je 425 Einwohner Verkaufsstellen aller Branchen (Heft 21), nach den Schließungen 1991 (IWH 4/1998) viel weniger; die Zahl 1996 ist nicht belegt. Größe 80–200 m² nach Antwort f, DDR-Durchschnitt 70 m² (IWH).
- **WD28 (c) Kern = Altstadt bis 300 m um den Markt** für „Bekleidung und Schuhe ohne Mindestabstand“. Grund: die Kernstellen von D3 liegen nach Messung alle in diesem Kreis (nächst dem Markt gesetzt).
