# Wahlen der Spur D „Stadtdesign“ (Ausbau-Läufe 29.11.2026)

Jede Wahl: **entschieden nach Vorschlag, 29.11., kippbar.** Grund und Quelle stehen dabei. Niemand hat zugeschaut; der Projektinhaber kann jede Zeile einzeln kippen.

## D1 Bestandsaufnahme
- **WD1 Fußweg statt Luftlinie.** Gemessen wird der Weg auf dem Gehwegnetz von der Haustür (gewichtet mit den Bewohnern je Haus). Grund: so läuft die Figur und so laufen die Leute; die Luftlinie unterschätzt (Bank: halber Weg 588 m Luftlinie gegen 802 m Fußweg). Quelle: `gehwege.json`.
- **WD2 Sollwerte = Untergrenze aus der schwächeren Quelle, Ziel aus dem Bundesgebiet 1996.** Grund: Ost-Städte hatten 1996 weniger Bankstellen und Läden als der Westen; für ein GTA-ähnliches Spiel reicht die Untergrenze. Quellen: `bauzettel-versorgung-ab.md`.
- **WD3 Wege für Bank, Automat, Apotheke: 90 % der Bewohner höchstens 1 000 m.** Eigene Wahl, übertragen von der Nahversorgung (500–1 000 m, Thünen 2013); für Banken nicht belegt.
- **WD4 Nachfrage eingefroren.** `laeden.py` liest Bewohner je Haus vom Stand vor Spur D (`versorgung-nachfrage.json`) statt aus `wirtschaft.json`. Grund: sonst hängt der Generator von seinem eigenen Ergebnis ab und bleibt nicht byte-gleich.

## D2 Banken, Automaten, Post
- **WD5 34 Bankstellen** (1 je 2 455 Bewohner nach Viertel, +2 Hauptstellen am Markt). Grund: Untergrenze Ost (Bankstellenbericht 2000); das Bundesgebiet 1996 hätte 44.
- **WD6 Schild der neuen Sparkassen-Stellen: „Schweinspart“** (beschlossene Kette, an kein Viertel gebunden). Genossenschafts- und Geschäftsbanken heißen `[Bank n]`, bis der Projektinhaber Namen gibt. Grund: CLAUDE.md 10 (keine neuen Namen); „Deutsch & Blank“ ist dem Bahnhofsviertel zugeordnet (Prüfung L16) und bleibt dort.
- **WD7 Sparkasse und Genossenschaftsbank abwechselnd**, Geschäftsbanken nur im Zentrum. Quelle: BIS Figures 1996, Tab. 5 (fast gleich viele Zweigstellen).
- **WD8 Post: 1 je 4 824 Bewohner**, Platzhalter `[Postamt n]`, ohne Automat (Automaten standen 1996 an Bankstellen). Quelle: BT-Drs. 13/6556.
- **WD9 Zwei Automaten an den drei Banken des Bestands** (Vorraum der Hauptstelle), damit die Stadt 38 Automaten hat (1 je 2 181). Eigene Wahl der Verteilung; Zahl aus dem Monatsbericht März 1998.
- **WD10 Konto bei jeder Schweinspart-Stelle:** Automaten und Schalter der neuen Schweinspart-Stellen gelten als „eigene Bank“ des Spielers (gebührenfrei), weil `geld_orte.py` nach dem Namen geht. Folge: viel mehr gebührenfreie Automaten als vorher (2 → rund 17).
