# Bauzettel D3: Lebensmittelmärkte und weitere Läden nach Bewohnern und Kaufkraft (Fassung 2, 29.11.2026)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Supermärkte und Läden“. Verbindungsplan und Messwerkzeug: `bauzettel-versorgung-ab.md`; Regel und Lage wie D2 (`bauzettel-banken-ab.md`, Funktion `versorgung_d` in `laeden.py`).

## Ausgangswert (29.11., 16:1x)
- Lebensmittelmärkte (Supermarkt, Discounter, Kaufhalle): 6, keiner in Nordvorstadt, Bahnhofsviertel, Hafenvorstadt; halber Fußweg 519 m, Nordvorstadt 715 m (90 %: 1 040 m).
- Kaufkraft (`tools/karte3/mess_kaufkraft_d.cjs`, Wirtschaft I unverändert, 91 Spieltage): **49,9 Mio. DM** gehen über die Kapazität der Läden hinaus nach auswärts (gleich dem Langlauf im Bauzettel Wirtschaft); davon Supermärkte 24,1 Mio. (6 Läden, je Laden und Monat 1,33 Mio. verpasst bei 0,26 Mio. Umsatz), Kleidung 4,5 Mio., Apotheken 1,9 Mio., Drogerien 1,9 Mio., Getränke 1,6 Mio., Schuhe 0,9 Mio. (1 Laden). Datei `art/karte3/kaufkraft-ausgangswert.json`.
- Läden je 1 000 Bewohner: Nordvorstadt 3,1, Ostvorstadt 3,0, Bahnhofsviertel 2,0, Platte 2,0–2,3 gegen Altstadt 5,8 und Meile 6,5; Einzelhandel Brandenburg 1993 rund 5,0 Arbeitsstätten je 1 000 (ohne Gaststätten und Friseure).

## Was
Tabelle `VERSORGUNG_D` in `laeden.py` (Paket D3), Zahl und Lage wie D2 Fassung 2 (`bauzettel-banken-ab.md`): Zahl für die ganze Stadt, Kernanteil (Bekleidung und Schuhe 50 % in der Altstadt um den Markt – Innenstadt, eigene Wahl), Rest nach Bewohnern, Platte höchstens eine je Art; Lage an Haupt-/Sammelstraßen und Einmündungen, **Lebensmittelmärkte zusätzlich an jeder Ecke** (SB10 „Läden an Hauptstraßen und Ecken“, Nahversorgung im Wohngebiet); Mindestabstand gleicher Art Supermarkt 200 m, Drogerie/Getränke/Apotheke 150 m, Bekleidung/Schuhe 50 m; Supermarkt nur auf Grundstücken ab 400 m² (MIN_HAUS); nie im Bahnhofsviertel (LD8):
| Art | Einwohner je Stelle | Herleitung |
|---|---|---|
| Lebensmittelmarkt (Platzhalter `[Supermarkt n]`, Art supermarkt) | 3 400 | Rostock-Südstadt 5 Kaufhallen für 17 000 EW |
| Bekleidung `[Bekleidung n]` | 4 260 | 2 130 (Brandenburg 1993) ÷ 0,5 (in der Stadt gekauft: 1 − abfluss bekleidung 0,5) |
| Schuhe `[Schuhe n]` | 14 200 | 7 100 (Brandenburg 1993) ÷ 0,5 |
| Drogerie `[Drogerie n]` | 14 400 | 13 000 (Brandenburg 1993) ÷ 0,9 (abfluss koerperpflege 0,1) |
| Getränke `[Getränke n]` | 5 700 | 3 700 (Nürnberg 1993, Westen) ÷ 0,65 (abfluss lebensmittel 0,35) |
| Apotheke `[Apotheke n]` | 5 000 | Rostock 1997 0,2 je 1 000 |
Ketten (Alda, E'DICKER, SHNIDL, Saufland, Fetto, Penner) bleiben in ihren Vierteln (L16); neue Märkte sind Platzhalter ohne Kette. In der Platte ist die Quote mit Saufland, Fetto und Penner schon erreicht.

## Was nicht
Keine neuen Namen, keine Discounter auf neuen Flächen (keine neuen Grundstücke), keine Änderung an Wirtschaft I/II, keine Bäckereien (Monopol Goldene Kruste, O7), keine Bilder.

## Quellen
- Lebensmittel: Magisterarbeit „Planung und Bau der Südstadt“ Rostock (2002), S. 15/23; Berlin-Fennpfuhl (Wikipedia, 5 Kaufhallen für 50 000 EW); LWL Westfalen Regional „Nahversorgung“ (2010: Durchschnittsentfernung höchstens 500 m); Thünen-Institut 2013, S. 24 (500–1 000 m).
- Fachhandel: Statistisches Landesamt Brandenburg, Handels- und Gaststättenzählung 1993, Tab. 3.1 (Bekleidung 1 190, Schuhe und Lederwaren 357, Drogerieartikel 195 Arbeitsstätten; Einzelhandel 12 749); Stadt Nürnberg, Sonderbericht HGZ 1993, Tab. 4.1.1 (Getränke 136); Statistisches Bundesamt, Fachserie 6, HGZ 1993 (Einzelhandel 487 320 Arbeitsstätten = 6,0 je 1 000). Einwohnerzahlen von Brandenburg und Nürnberg vom Rechercheur angesetzt (nicht in der Quelle).
- Apotheken: Sozialatlas Rostock 1997, Karte II.3.3.
- Anteil in der Stadt: `daten/wirtschaft.json` → `abfluss` (Wirtschaft I, Bauzettel `bauzettel-wirtschaft-gd.md` Abschnitt 4).
- Regeln: SB10; Ketten-Zuordnung `ladenliste-v1.md` 0; `pruef_laeden.py` L1–L22.

## Annahmen (vor dem Bau an den Daten geprüft)
- **A1** Die Kapazität eines Ladens hängt an seinen Arbeitsplätzen (`wirtschaft.js` Z. 33: `kap_tag_pf` = Arbeitsplätze × Kapazität je Platz) – mehr Läden senken den Abfluss nur, wenn sie in Reichweite der Häuser liegen (`reichweite_m` 1 200). Gemessen mit `mess_kaufkraft_d.cjs` vor und nach dem Bau.
- **A2** Supermarkt-Grundstücke ab 400 m² an Ecke oder Haupt-/Sammelstraße gibt es in Nordvorstadt, Ostvorstadt, Altstadt, Hafenvorstadt – im Probelauf gezählt (Ziel = Ergebnis, sonst L2).
- **A3** Mehr Läden machen mehr Läden „in Not“ (Kasse unter einem Monat Fixkosten) – gemessen und als Folge für Betriebe/Pleiten (Spur A) im Kurzstand festgehalten, nicht verstellt.
- **A4** Wie D2: keine Form ändert sich (`pruef_d_gleich.py`), Platte-Läden bis 20 m an einem Riegel (sonst baut `haeuser.py` einen Pavillon – im ersten D2-Lauf zweimal passiert, LD3).

## Messen
`pruef_versorgung.py` (Lebensmittel: Anzahl ≥ 8, Ziel 24; halber Weg ≤ 500 m; 90 % ≤ 1 000 m), `mess_kaufkraft_d.cjs` (über Kapazität: deutlich unter 49,9 Mio. DM), `pruef_laeden.py`, `pruef_d_gleich.py`, Kerne wie D2.
