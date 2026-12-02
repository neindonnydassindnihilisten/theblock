# Bauzettel „Vergleich mit dem Land Brandenburg 1993“ (Spur D, Lauf 5, Paket N5, 30.11.2026, 02:2x) – nur Messung

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Anlass: beim Nachprüfen des Quellenbefunds (HGZ-1 gegen HGZ-3, Kurzstand) lagen die Zahlen der Arbeitsstätten aller Branchen des Landes vor. Offener Punkt aus Fassung 4: „Optiker und Buchläden (keine Quelle von 1996)“ – hier für alle Branchen. **Gebaut wird nichts** (WD47): die Landzahlen sind kein Soll für eine Stadt, und mehrere Lücken brauchen neue Arten oder Grundstücke.

## Was
- `tools/karte3/pruef_versorgung.py`: Tabelle `LAND_BB_1993` (23 Zeilen) und Abschnitt im Bericht „Vergleich mit dem Land Brandenburg 1993“: je Zeile Land 1 je … Einwohner, erwartete Zahl für die Stadt (81 842 Bewohner), Zahl im Spiel, Anteil. Kein Befund, kein Soll. `EINZELHANDEL_D` = Arten mit Waren (ohne Dienste, Gastgewerbe, Kfz).
- Ergebnis (Fassung 8): `art/karte3/probe-versorgung/versorgung-fassung8.txt`.

## Ergebnis (Stadt gegen Landdichte, nach dem zweiten Prüfer)
| weit darunter (unter 50 %) | Stadt / erwartet | darüber | Stadt / erwartet |
|---|---|---|---|
| Einzelhandel gesamt (ohne Handwerk und Dienste) | 197 / 432 (46 %) | Tabak, Zeitschriften, Trinkhallen (Kioske) | 33 / 7 |
| Getränke | 5 / 40 (12 %) | Trödel, Gebrauchtwaren | 11 / 2 |
| Elektro, Rundfunk, TV | 6 / 21 (29 %) | Apotheken | 18 / 10 |
| Uhren, Schmuck | 2 / 8 (26 %) | Schankwirtschaften (Kneipen) | 46 / 30 |
| Blumen, Pflanzen, Zoo | 9 / 21 (42 %) | Cafés | 12 / 7 |
| Fahrräder (mit Sport?) | 0 / 10 | | |
| Spielwaren | 0 / 6 | | |
| Restaurants mit Bedienung | 1 / 64 (nur die Gaststätte am Teich) | | |
| Hotels, Gasthöfe, Pensionen | 1 / 11 | | |
| Diskotheken, Tanzlokale | 1 / 3 | | |
| Tankstellen (Landzahl unplausibel niedrig) | 2 / 5 | | |
Nahe am Land (50–110 %): Lebensmittel 44/65, Drogerie 7/9, Bekleidung 40/43, Schuhe 12/15, Bücher 4/4, Imbiss 35/32. Fleischer 22 gegen 15 ist kein „darüber“: das Spiel zählt das Handwerk mit, die Landzeile nicht.
Bekleidung und Schuhe: das Soll (WD16/WD26) nimmt HGZ-1 (1 190 / 357, Arbeitsstätten nach dem Zweig des Unternehmens), der Landvergleich HGZ-3 (1 347 / 463, nach eigenem Schwerpunkt) – beide Zahlen stimmen, sie zählen verschieden (Kurzstand, Quellenbefund).
Kaufkraft im Kern Wirtschaft I (91 Tage, `kaufkraft-fassung8.txt`): nicht gedeckte Nachfrage je Laden und Monat gegen Umsatz je Laden – Elektro 61 442 / 40 764 DM (trägt grob 6 × 61 442 / 40 764 ≈ 9 weitere, zusammen ~15), Getränke 103 079 / 89 786 DM (≈ 6 weitere, ~11), Drogerie 66 942 / 41 639 DM (≈ 11 weitere); Blumen 2 von 9 schon in Not, Uhren ohne Überhang.

## Was nicht
Keine Läden, keine neuen Arten (Restaurant, Fahrrad/Sport, Spielwaren wären neue Arten mit Kaufkraft-Tabelle und Namen – Design und Kerne), keine Hotels/Tankstellen (Grundstücke – Karten-Chat).

## Verbindungsplan
Nur Messung: liest `wirtschaft.json` (offene Läden mit Art), schreibt nichts. Was nie passieren darf: die Landzahl wird als Soll gelesen (darum kein Befund) oder ein Kern hängt daran (keiner liest den Bericht).

## Quellen
- LDS Brandenburg, Statistische Berichte G/HGZ-3/93 „Arbeitsstätten im Handel und Gastgewerbe, Land Brandenburg 1993“ (Dez. 1995): Tab. 3.1 (S. 44–47) und 3.5 (S. 58–64, Ladengeschäfte) Einzelhandel, Tab. 1.1 (S. 16) Tankstellen, Tab. 4.1 (S. 94) Gastgewerbe. Gelesen vom Rechercheur am 30.11. über die Texterkennung; jede Teilzeile über die Summenzeile des Hefts geprüft (z. B. 1 985 + 124 + 224 + 158 + 992 = 3 483 für 55.3). Zuordnung nach dem eigenen Schwerpunkt der Arbeitsstätte (S. 6). Einwohner 2,54 Mio. angesetzt.
- Grenze der Quelle: das Land zählt die Dörfer mit (Gasthof, Dorfladen, Getränkestützpunkt), die Stadt versorgt das Umland mit (Fachhandel) – darum kein Soll (LD9, LD11).
- Regeln: LD11 (Quellzahl muss zum Modell passen – Kaufkraft je Art mitgemessen), F56.

## Annahmen
1. Die Arten des Spiels lassen sich den Zeilen zuordnen (Liste in `LAND_BB_1993`) – Kiosk zu Tabak + Zeitschriften + Trinkhallen ist grob (Kioske verkaufen auch Getränke und Lebensmittel); Kneipe zu Schankwirtschaft, die Gaststätte am Teich zu Restaurants (zweiter Prüfer Befunde 8, 9). „Einzelhandel gesamt“: ob die 13 400 auch Handel ohne Laden (52.6) und Reparatur (52.7) enthalten, ist nicht geprüft.
2. Die Landzahlen sind Arbeitsstätten, nicht Ladengeschäfte – für die Ladenzweige gleich (Tab. 3.1 und 3.5 stimmen bei 52.11, 52.25, 52.26, 52.45 überein, Rechercheur).

## Zweiter Prüfer (N4 und N5, 30.11., 02:2x)
13 Befunde, „Baureif: nein“ (Feld `pruefer_n4n5`). N5: 5 (Bekleidung/Schuhe zwei Hefte) erklärt, Quellentexte genannt; 6 Fleischer markiert; 7 Handwerk aus „Einzelhandel gesamt“ genommen (55 → 46 %); 8 Gaststätte zu Restaurants; 9 Kiosk zu Tabak + Zeitschriften + Trinkhallen; 10 Tankstellen-Vorbehalt; 11 Fahrräder-Zeile als ungeprüft markiert; 12 Vorschlag (n) nach Kaufkraft statt Landdichte; 13 Docs abgeglichen.

## N5b: Vergleich mit den vier kreisfreien Städten (30.11., 03:2x)
Der Landvergleich zählt die Dörfer mit. HGZ-3/93 hat dazu **Tabellen nach Kreisen** (nur Gruppen): Tab. 3.4 (S. 52–53, Arbeitsstätten 52.1–52.6 je Kreis), Tab. 3.8 (Ladengeschäfte nach Erscheinungsform), Tab. 4.5 (S. 104, Gastgewerbe 55.1–55.5); Summen je Stadt über die Gruppen geprüft (Rechercheur). Einwohner am 30.04.1993: LDS Brandenburg, Statistischer Bericht A I 1 – m 04/93 (Brandenburg an der Havel 90 002, Cottbus 129 140, Frankfurt (Oder) 84 654, Potsdam 139 566, Land 2 548 174 – Summen geprüft). Brandenburg an der Havel und Frankfurt (Oder) sind fast so groß wie die Spielstadt (81 830).
Umgerechnet auf 81 830 Bewohner (Spiel ohne Handwerksläden):
| Gruppe | Brandenburg a. d. H. | Cottbus | Frankfurt (O.) | Potsdam | Spiel |
|---|---|---|---|---|---|
| 52.1 Waren verschiedener Art (auch Kauf-/Warenhäuser – im Spiel keine) | 53 | 36 | 47 | 46 | 44 |
| 52.2 Fach-Eh. Nahrungsmittel, Getränke, Tabak – mit Kiosken | 55 | 37 | 32 | 44 | 39 |
| 52.2 ohne Kioske | 55 | 37 | 32 | 44 | **6 (unter allen vier)** |
| 52.3 Apotheken, med. Artikel, Drogerie | 25 | 23 | 20 | 24 | 27 (über allen vier) |
| **52.4 sonstiger Facheinzelhandel** | 161 | 209 | 172 | 148 | **78 (unter allen vier)** |
| 52.5 Gebrauchtwaren | 2 | 2 | 2 | 2 | 11 (über allen vier) |
| **Einzelhandel 52.1–52.5** | 295 | 308 | 274 | 264 | **199 (unter allen vier)** |
| **55.1 Hotels** | 4 | 5 | 7 | 6 | **1 (unter allen vier)** |
| 55.3 Restaurants, Cafés, Eis, Imbiss | 82 | 75 | 46 | 72 | 48 (davon 35 Imbiss, 12 Cafés, 1 Gaststätte) |
| 55.4 Schankwirtschaften, Bars, Disko | 28 | 27 | 17 | 18 | 47 (über allen vier) |
**Folgerung (nach dem zweiten Prüfer N5b):** Lebensmittel liegen bei den Städten. **Getränke/Fachnahrung sind offen:** die Gruppe 52.2 passt nur, wenn die 33 Kioske dazuzählen; ohne Kioske 6 gegen 32–55 – die Kreistabelle trennt Getränke (52.25) nicht ab, ob die Landlücke bei Getränken nur von den Dörfern kam, ist also nicht belegt. Apotheken/Drogerien leicht über allen vier (27 gegen 20–25), Gebrauchtwaren (11 gegen 2) und Kneipen (47 gegen 17–28) deutlich darüber (Spiel: Meile, Trödel). Gaststätten (55.3) liegen nur wegen Frankfurt (46) im Rahmen und sind fast nur Imbiss und Cafés – **Restaurants mit Bedienung: 1**. Die echte Lücke: **sonstiger Facheinzelhandel** (78 gegen 148–209) und **Hotels** (1 gegen 4–7). Nichts gebaut (WD47) → Frage (n).

Zweiter Prüfer N5b (03:3x): 9 Befunde, „Baureif: nein“ – Folgerungen zu Getränken, Gaststätten, Apotheken berichtigt (1, 3, 4), Kiosk in beiden Vergleichen benannt (2), „über allen vier“ markiert (5), Bezeichnung 52.1 (6), Umfang 52.1–52.6/52.5 (7), Landeseinwohner vermerkt (8), Wache „jede Art zugeordnet oder ausgenommen“ mit Gegenprobe (9).
