# Bauzettel D2: Banken, Automaten, Post nach Bewohnern und Zentren (Fassung 1, 29.11.2026)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Banken, Automaten, Post“. Verbindungsplan und Messwerkzeug: `bauzettel-versorgung-ab.md`.

## Was
1. **Regel im Generator** `tools/karte3/laeden.py` (Block `AUSBAU-D`, Funktion `versorgung_d`, Tabelle `VERSORGUNG_D`), nach den bestehenden 342 Läden (deren Lage, Kennung, Leerstand bleiben gleich):
   - je Wohnviertel Quote = Bewohner ÷ Einwohner je Stelle (+ Zuschlag Zentrum), neu = Quote − vorhandene Stellen;
   - Lage: gierig unter den Kandidaten des Viertels (Ecke, Haupt-/Sammelstraße, um Markt und Meile – dieselben wie für alle Läden, SB10) die Stelle, die den mit Bewohnern gewichteten Weg zur nächsten Stelle am stärksten verkürzt; Mindestabstand gleicher Art (Bank 150 m, Post 250 m); nur auf Grundstücken mit Wohnhaus; Platte: Erdgeschoss neben der Ladenzeile.
2. **Banken:** Quote 1 je 2 455 Bewohner, dazu +2 im Zentrum (Altstadt, Hauptstellen am Markt) → 34 Bankstellen. Gruppe je Stelle: abwechselnd Sparkasse (Schild „Schweinspart“, beschlossene Kette, an kein Viertel gebunden) und Genossenschaftsbank (Platzhalter `[Bank n]`); die zwei Zentrumsstellen sind Geschäftsbanken (Platzhalter). „Deutsch & Blank“ bleibt nur im Bahnhofsviertel (Prüfung L16).
3. **Post:** 1 je 4 824 Bewohner → Platzhalter `[Postamt n]`; das Postamt am Bahnhof bleibt Hauptpost.
4. **Automaten** (`tools/karte3/geld_orte.py`): einer an jeder Bankstelle, zwei an den drei Banken des Bestands (Hauptstellen), einer am Hauptpostamt wie bisher; neue Postämter ohne Automat.
5. Neue Felder je Laden: `gruppe` (sparkasse, genossenschaft, geschaeftsbank), `ausbau: "D"`, `quelle_d`.

## Was nicht
Keine neuen Namen (nur Platzhalter in eckigen Klammern), keine neuen Gebäude oder Grundstücke, keine Änderung an Kernen (`geld.js` liest die Automaten-Liste wie bisher), keine Schalterzeiten, keine Bilder.

## Quellen
- Bankstellen neue Länder 2 455 EW je Bankstelle (Bundesbank, Bankstellenbericht 2000, S. 6 – Stand 2000; 1996 im Osten eher mehr Stellen); Bundesgebiet Ende 1996: 44 011 Zweigstellen ohne Postbank = 1 je 1 863 (Monatsbericht März 1998, S. 37) – Ziel, nicht Untergrenze.
- Gruppen: BIS CPSS „Payment Systems in the G10 Countries – Figures for 1996“, Tab. 5: Sparkassen 19 951, Genossenschaftsbanken 19 529 Zweigstellen (fast gleich viele; Geschäftsbanken ohne Postbank rund 4 500, also rund 10 %).
- Geldautomaten 37 600 Ende 1996 = 1 je 2 181 EW (Monatsbericht März 1998, S. 37; BIS Tab. 6).
- Post: rund 17 000 Filialen Ende 1996 (BT-Drs. 13/6556); 2 000-m-Regel (BT-Drs. 13/6687).
- Regeln: SB10 (`stadtbau-regeln.md`), Ketten-Zuordnung (`ladenliste-v1.md` 0, `pruef_laeden.py` L16), Namen nur mit Rückfrage (CLAUDE.md 10).
- Vorbild für die Lage im Zentrum: Hansestädte – Sparkasse und Banken am Markt bzw. an der Hauptstraße zum Bahnhof (eigene Wahl nach SB10; kein Kartenvorbild für Banken in `art/vorbilder/`).

## Annahmen (vor dem Bau an den Daten geprüft)
- **A1** Es gibt genug Kandidaten: Grundstücke an Ecke/Haupt-/Sammelstraße mit Wohnhaus und ≥ 150 m² (MIN_HAUS bank) je Viertel – geprüft im Probelauf (Zahl der gesetzten Stellen = Quote, sonst Befund L2).
- **A2** Ein Laden im Erdgeschoss eines Wohnhauses ändert nur Laden-Felder, Wohnungen, Bewohner, Arbeitsplätze (`haeuser.py` Z. 138–149, 325–333) – gemessen mit `pruef_d_gleich.py` (Selbsttest 5/5).
- **A3** Baulücken und Hof-Grundstücke werden nie Ladengrundstück: nur `wohnhaus_grund` (2 835 Grundstücke mit Vorderhaus mit Wohnungen und ohne Laden) und Bahnhofsviertel (Blockecke, höchstens zwei Läden je Block, L10).
- **A4** `geld.js` verträgt mehr Automaten und zwei an einer Tür (Liste nach Kennung, Topf je Bankname) – geprüft mit `test/k3-geld.cjs` nach dem Bau.
- **A5** Die Quote nach Luftlinie ersetzt den Fußweg beim Setzen; gemessen wird danach der Fußweg (`pruef_versorgung.py`).

## Messen
`pruef_versorgung.py` (Soll: Bank ≥ 34, 90 % ≤ 1 000 m; Automat ≥ 38; Post ≥ 12, alle ≤ 2 000 m), `pruef_laeden.py` L1–L22 ohne Befund, `pruef_d_gleich.py` ohne Befund, Prüfungen der Kerne (Geld, Wirtschaft, Betriebe, NPC I/II, Polizei I/II, Taxi, ÖPNV, Gesamt).
