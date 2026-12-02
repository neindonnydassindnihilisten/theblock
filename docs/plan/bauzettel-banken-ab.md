# Bauzettel D2: Banken, Automaten, Post nach Bewohnern und Zentren (Fassung 2, 29.11.2026, nach dem zweiten Prüfer)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Banken, Automaten, Post“. Verbindungsplan und Messwerkzeug: `bauzettel-versorgung-ab.md`. Wahlen WD5–WD13 in `wahlen-d.md`.

## Was
1. **Regel im Generator** `tools/karte3/laeden.py` (Block `AUSBAU-D`, Funktionen `versorgung_d`, `verteile_d`, Tabelle `VERSORGUNG_D`), nach den bestehenden 342 Läden (deren Lage, Kennung und Leerstand bleiben gleich):
   - **Zahl** für die ganze Stadt = Bewohner ÷ Einwohner je Stelle, für die Stadt gerundet; davon ein Anteil im **Kern** (Altstadt um den Markt), der Rest nach Bewohnern auf die Wohnviertel (größte Reste); in jeder Platte höchstens eine Stelle je Art (Dienstleistungszentrum).
   - **Lage im Kern:** die freien Grundstücke mit Wohnhaus nächst dem Markt (SB10 „Dichte fällt vom Zentrum“).
   - **Lage in den Vierteln:** nur Grundstücke an Haupt-, Sammel- oder Schnellstraße, Eckgrundstücke an der Einmündung in eine solche, oder bis 150 m um Markt und Meile (SB10 „Läden an Hauptstraßen und Ecken“); darunter gierig die Stelle, die den mit Bewohnern gewichteten Weg am stärksten verkürzt. Platte: Erdgeschoss eines Riegels neben der Ladenzeile (bis 20 m an einem Riegel).
   - Nur Grundstücke mit einem Wohnhaus des Stands vor Spur D (`wohnhaus_grund`), **nie im Bahnhofsviertel** (dort teilt `haeuser.py` die Blöcke nach den Läden neu – LD8).
   - Abstände am gesetzten Punkt: Bank 50 m (Prüfung L14), Post 300 m, Post nicht näher als 60 m an einer Bank (außer in der Platte).
   - Stellen ohne Platz werden nicht erzwungen: das Ziel des Viertels sinkt, die Stelle steht in `laeden.json` → `nicht_gesetzt_d`.
2. **Banken:** 1 je 2 455 Bewohner → 34; Kern 20 % (7: fünf Großbanken, eine Hauptstelle der Genossenschaftsbank, dazu die Schweinspart-Hauptstelle des Bestands); Vorstädte Sparkasse : Genossenschaftsbank 2 : 1. Sparkassen-Stellen tragen das beschlossene Schild „Schweinspart“, die übrigen Platzhalter `[Bank n]`. „Deutsch & Blank“ bleibt nur im Bahnhofsviertel (L16). Neues Feld `gruppe` auch für die Banken des Bestands.
3. **Post:** 1 je 6 833 Bewohner (Planziel 12 000 Filialen) → 12; Platzhalter `[Postamt n]`; das Postamt am Bahnhof bleibt Hauptpost.
4. **Automaten** (`tools/karte3/geld_orte.py` unverändert): einer an jeder Bank und jedem Postamt (Regel des Bestands, `test/k3-geld.cjs` G11).

## Was nicht
Keine neuen Namen (nur Platzhalter in eckigen Klammern), keine neuen Gebäude oder Grundstücke, keine Änderung an Kernen, keine Schalterzeiten, keine Bilder.

## Fassung 1 → 2 (zweiter Prüfer, 29.11., 16:4x, 19 Befunde)
Fassung 1 ließ jede Ecke gelten und setzte nur nach dem Weg: 22 von 28 neuen Banken an Wohnstraßen, Banken wie ein Raster (halber Weg 148 m), Post neben fast jeder Bank, zwei Banken Wand an Wand in der Platte, Kern nur als Gruppe, 18 Postämter (Rundung je Viertel), zwei Automaten an Hauptstellen aus der Zielzahl zurückgerechnet. Alles in Fassung 2 geändert (siehe „Was“); die zwei Automaten fielen mit G11 weg.

## Quellen
- Bankstellen neue Länder 2 455 EW je Bankstelle (Bundesbank, Bankstellenbericht 2000, S. 6 – Stand 2000; 1996 im Osten eher mehr Stellen, also Untergrenze); Bundesgebiet Ende 1996: 44 011 Zweigstellen ohne Postbank = 1 je 1 863 (Monatsbericht März 1998, S. 37) – Ziel, nicht Untergrenze.
- Gruppen: BIS CPSS „Payment Systems in the G10 Countries – Figures for 1996“, Tab. 5 (Sparkassen 19 951, Genossenschaftsbanken 19 529 Zweigstellen, bundesweit). Ost-Anteile nicht gefunden (WD7 eigene Wahl).
- Geldautomaten 37 600 Ende 1996 = 1 je 2 181 EW (Monatsbericht März 1998, S. 37; BIS Tab. 6).
- Post: BT-Drs. 13/6556 (rund 17 000 Filialen Ende 1996, Planziel 12 000); BT-Drs. 13/6687 (2 000-m-Regel).
- Regeln: SB10 (`stadtbau-regeln.md`), Ketten-Zuordnung (`ladenliste-v1.md` 0, `pruef_laeden.py` L16), Namen nur mit Rückfrage (CLAUDE.md 10); Vorbild für Banken am Markt: Hansestädte (eigene Wahl nach SB10, kein Kartenvorbild für Banken in `art/vorbilder/`).

## Annahmen (an den Daten geprüft)
- **A1** Genug Plätze an Hauptstraßen: Nordvorstadt 64 freie Grundstücke an Haupt-/Sammelstraße und 45 Ecken an Einmündungen, Ostvorstadt 78 und 25 (gezählt 29.11., 16:5x). Die Obergrenze 12 Läden je Straße (L8) sperrt viele Hauptstraßen schon – Frage an den Projektinhaber, ob sie für Hauptstraßen gelten soll.
- **A2** Ein Laden im Erdgeschoss eines Wohnhauses ändert nur Laden-Felder, Wohnungen, Bewohner, Arbeitsplätze (`haeuser.py` Z. 138–149, 325–333) – gemessen mit `pruef_d_gleich.py` (außer im Bahnhofsviertel, LD8).
- **A3** Baulücken und Hof-Grundstücke werden nie Ladengrundstück (`wohnhaus_grund`, 2 835 Grundstücke).
- **A4** `geld.js` verträgt mehr Automaten (Liste nach Kennung, Topf je Bankname) – `test/k3-geld.cjs`.
- **A5** Die Lage nach Luftlinie ersetzt beim Setzen den Fußweg; gemessen wird danach der Fußweg (`pruef_versorgung.py`).

## Messen
`pruef_versorgung.py` (Bank ≥ 34, 90 % ≤ 1 000 m; Automat ≥ 38; Post ≥ 12, alle ≤ 2 000 m), `pruef_laeden.py` L1–L22 ohne Befund, `pruef_d_gleich.py` ohne Befund, Prüfungen der Kerne (Geld, Wirtschaft, Betriebe, NPC I/II, Polizei I/II, Taxi, ÖPNV, Gesamt).
