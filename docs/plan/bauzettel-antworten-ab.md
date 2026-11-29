# Bauzettel „Antworten b, c, f, d“ (Spur D, Lauf 3, 29.11.2026, 20:0x)

Auftrag `2026-11-29-1957-antworten-d` (Antworten des Projektinhabers auf die Fragen aus `kurzstand-d.md`, 18:4x; Wahlen „vom Projektinhaber entschieden, 29.11.“). System `stadtdesign`. Okay = die Antworten selbst (b, c, d, f); (a) Namen bleiben offen, (e) zweite Wache in den Polizei-Kernen beim Zusammenführen.

## Was
- **(b) Hauptstraßen höher:** an Haupt-, Sammel- und Schnellstraßen höchstens **4 Läden je 100 m Straßenlänge** (beide Seiten zusammen), mindestens 12; Wohnstraßen bleiben bei 12. Gilt für die neuen Stellen der Spur D (der Bestand von 342 Läden ist mit 12 gesetzt und bleibt gleich). Prüfung L8 misst dieselbe Obergrenze (`pruef_laeden.obergrenze_d`).
- **(c) Im Kern nicht:** Bekleidung und Schuhe in der Altstadt bis 300 m um den Markt ohne Mindestabstand (wie eine Einkaufsstraße); überall sonst bleiben 50 m (L14).
- **(f) Eckläden als eigene Art `eckladen`:** kleiner Lebensmittelladen im Erdgeschoss eines Eckhauses an einer Wohnstraße, nur in den Altbau-Wohnvierteln (Altstadt, Nordvorstadt, Ostvorstadt, Hafenvorstadt), 1 je 4 000 Bewohner dieser Viertel, mindestens 150 m zu jedem anderen Lebensmittelladen, gierig nach dem Weg. In `daten/wirtschaft.json` als Art in der Gruppe `supermarkt` (teilt die Lebensmittel-Kaufkraft). Platzhalter `[Eckladen n]`. Neue Prüfung L23 (Lage).
- **(d) Kaufkraft aus dem Umland:** Bekleidung und Schuhe in voller Brandenburger Dichte (1 je 2 130 bzw. 7 100, statt der halben aus WD16). Die Kaufkraft aus dem Umland steht als **Schnittstelle** in `daten/wirtschaft.json` → `umland_d` (Zuflussanteil Bekleidung 1,0 = Zentralität 200 in dieser Kategorie). Der Kern `src/k3/wirtschaft.js` liest sie heute nicht; Spur D ändert ihn nicht. Folge bis zum Einbau: Wirtschaft I misst mehr Bekleidungsläden „in Not“ (Lauf 1: 22 von 37) – das ist erwartet, kein Fehler der Daten.
- **D6b mitgebaut** (Bauzettel `bauzettel-wohngebiet-ab.md`, Regel aus Lauf 2): Reisebüros 1 je 6 100; Wohngebietszentrum der Platte (Post, Bäcker, Fleischer, Gaststätte). Neu in Lauf 3: die Bäckerei ist die Kette „Goldene Kruste“ mit 300 m Abstand (L13, L4 – beschlossener Name, kein neuer).

## Was nicht
Keine Namen (Platzhalter), keine Änderung an Häusern, Grundstücken, Netzen, Kernen. Bahnhofsviertel ohne neue Stellen (LD8). Keine Eckläden in der Platte (dort die Ladenzeile).

## Verbindungsplan (kurz; ganz in `bauzettel-versorgung-ab.md` Abschnitt 1)
- Womit verbunden: `laeden.py` → `haeuser.py` (Laden im Erdgeschoss) → `bevoelkerung3.py` (Arbeitsplätze, Öffnungszeiten; kennt `eckladen` nicht als Einkaufsziel der Benannten – nur Wirtschaft I bedient ihn über die Gruppe) → `wirtschaft_daten.py` → Kerne Wirtschaft, Geld, NPC, Polizei.
- Was nie passieren darf: Bestand (342 Läden) ändert Lage oder Kennung; neue Hausform (pruef_d_gleich 0); unbekannte Art lässt einen Kern abstürzen (deshalb `eckladen` in `daten/wirtschaft.json → arten`).
- Wie gemessen: `pruef_laeden.py` (L8 je 100 m, L14 Kern, L23; Gegenproben 25/25), `pruef_versorgung.py` (Soll Bekleidung, Schuhe, Eckläden; Selbsttest 9/9), `pruef_d_gleich.py`, `mess_kaufkraft_d.cjs 91`, Prüfungen der Kerne.
- **Ausgangswert** (20:01, Stand Fassung 4): `art/karte3/versorgung-antworten-ausgangswert.txt` – 10 Befunde (Grundschulen; Bekleidung 20/39, Schuhe 6/12, Reisebüros 4/13; Eckläden 0 in vier Vierteln; Wohngebietszentrum Platte West ohne Post, Fleischer, Platte Ost ohne Bäcker, Fleischer, Gaststätte). `pruef_laeden` 0.

## Quellen
- (b) Parzellenbreite 20–31 m in einer Berliner Gründerzeitstraße (Nollendorfstraße): Kodydek 2019, „StadtParterre Berlin – eine Bestandsaufnahme“, TU Wien, S. 119 (Stand gelesen 29.11.2026; Stelle nur aus der Zusammenfassung des Lesers, nicht wörtlich geprüft). 4 je 100 m beide Seiten ≈ jedes zweite Haus – eigene Wahl WD25. Richtgröße „15–20 Türen auf 100 Meter“ (Gehl, ebd. S. 143, nicht geprüft) als Obergrenze, die 4 Läden nicht erreichen.
- (c) keine Quelle nötig (Entscheidung des Projektinhabers); Kern 300 m eigene Wahl.
- (f) DDR-Durchschnitt 70 m² Verkaufsfläche je Verkaufsstelle: IWH, Wirtschaft im Wandel 4/1998, S. 8, Fn. 5; 1989 rund 22 000 HO- (mit 7 500 Gaststätten) und 30 000 Konsum-Verkaufseinrichtungen (mit 6 000 Gaststätten): Statistisches Bundesamt, Sonderreihe DDR, Heft 21 (1995), S. 7–8; 1991 5 500 HO-Läden geschlossen (IWH ebd., Fn. 6). Zahl 1996 nicht belegt → 1 je 4 000 eigene Wahl WD27.
- (d) Bekleidung 1 je 2 130, Schuhe 1 je 7 100: Handels- und Gaststättenzählung 1993 Brandenburg, Tab. 3.1 (wie D3). Zentralitätskennziffer (Definition): MB-Research, IHK Arnsberg „Begriffsdefinitionen“. Werte für ostdeutsche Städte 1996 nicht gefunden → Zufluss Bekleidung 1,0 eigene Wahl WD26.
- Vorbildstädte (`stadtbau-regeln.md` SB10): Läden an Hauptstraßen, Dichte fällt vom Zentrum; Rostock und Stralsund mit Eckläden in der Gründerzeit-Vorstadt (Kröpeliner-Tor-Vorstadt, Frankenvorstadt).
- Regeln: `ausbau-1127.md` Abschnitt 3; Anhang E der Gamedesign-Übergabe; F56 (Prüfer nicht lockern – L8/L14 ändern sich nur nach der Entscheidung des Projektinhabers, mit Gegenproben auch für die neue Grenze); LD3, LD5, LD8, LD11.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Die Obergrenze 12 sperrt heute 13 Hauptstraßen (gemessen 20:0x: Meile 18 frei, Kaistraße 17, Wallring 13, Nordost-Chaussee 13, 11 Straßen genau 12) und drei Lebensmittelmärkte blieben „ohne Platz“ (Altstadt 2, Nordvorstadt 1; `nicht_gesetzt_d`). Mit 4 je 100 m: Kaistraße 1 559 m → 62, Osttorstraße 467 m → 18, Nordtorstraße 233 m → 12.
2. Der Bestand nutzt `frei_kand` ohne Obergrenze-Funktion und bleibt gleich – geprüft nach dem Lauf (Vergleich der 342 Läden).
3. Eckgrundstücke an Wohnstraßen mit Wohnhaus gibt es in allen vier Altbau-Vierteln – geprüft beim Bau (`nicht_gesetzt_d`).
4. Wirtschaft I kennt eine Art nur aus `arten`; mit dem Eintrag `eckladen` (Gruppe `supermarkt`) stürzt kein Kern ab – geprüft mit den Prüfungen der Kerne.

## Woran fertig
`pruef_versorgung.py` ohne die Befunde Bekleidung, Schuhe, Reisebüros, Eckläden, Wohngebietszentrum (Grundschulen bleiben: Karten-Chat); `pruef_laeden` 0, Gegenproben alle; `pruef_d_gleich` 0; Prüfungen der Kerne neu gelaufen (Liste im Kurzstand); Probe mit Sprungpunkten „Test: Stadt – Eckladen …“, „Test: Stadt – Einkaufsstraße im Kern …“; zweiter Prüfer.

## Zweiter Prüfer (Lauf 3, 20:2x, über Fassung 5) und Fassung 6
19 Befunde (Wortlaut im Auftrag, Feld `pruefer_vorab`). Behoben in Fassung 6: 1–4 (Bekleidung/Schuhe nur an Einkaufsstraßen im Kern, höchstens 4 je 100 m, 20 % in die Vorstädte – WD29, neue Prüfung L24), 5 und 10–12 (Eckläden: Abstand auch zu Kiosk/Getränke, L23 prüft Abstand, Hauptlage und Fläche `flaeche_m2` – WD31), 6 (Reisebüros 30 % im Kern, eines für beide Plattenviertel – WD30), 13 (eine Liste der Altbau-Viertel), 15–19 (Wahlen ehrlich benannt: WD24, WD25, WD26, WD28). Nicht umgesetzt: 8 (Nebenstraßen je 100 m begrenzen – der Projektinhaber hat 12 für Wohnstraßen entschieden; Frage), 7 (Generator rechnet mit den eingefrorenen 82 592 Bewohnern aus `versorgung-nachfrage.json`, die Prüfung mit den heutigen; der Generator setzt damit eher eine Stelle mehr – hingenommen, WD4), 9 (Kennungen der Spur-D-Läden ändern sich – LD14; alle Daten stammen aus einem Lauf), 14 (Umland wirkt erst mit dem Kern – Messung „in Not“ im Kurzstand).
