# Bauzettel „Vergleich mit dem Land Brandenburg 1993“ (Spur D, Lauf 5, Paket N5, 30.11.2026, 02:2x) – nur Messung

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Anlass: beim Nachprüfen des Quellenbefunds (HGZ-1 gegen HGZ-3, Kurzstand) lagen die Zahlen der Arbeitsstätten aller Branchen des Landes vor. Offener Punkt aus Fassung 4: „Optiker und Buchläden (keine Quelle von 1996)“ – hier für alle Branchen. **Gebaut wird nichts** (WD47): die Landzahlen sind kein Soll für eine Stadt, und mehrere Lücken brauchen neue Arten oder Grundstücke.

## Was
- `tools/karte3/pruef_versorgung.py`: Tabelle `LAND_BB_1993` (23 Zeilen) und Abschnitt im Bericht „Vergleich mit dem Land Brandenburg 1993“: je Zeile Land 1 je … Einwohner, erwartete Zahl für die Stadt (81 842 Bewohner), Zahl im Spiel, Anteil. Kein Befund, kein Soll. `EINZELHANDEL_D` = Arten mit Waren (ohne Dienste, Gastgewerbe, Kfz).
- Ergebnis (Fassung 8): `art/karte3/probe-versorgung/versorgung-fassung8.txt`.

## Ergebnis (Stadt gegen Landdichte)
| weit darunter | Stadt / erwartet | weit darüber | Stadt / erwartet |
|---|---|---|---|
| Einzelhandel gesamt | 236 / 432 (55 %) | Zeitschriften (Kiosk) | 33 / 3 |
| Getränke | 5 / 40 (12 %) | Trödel | 11 / 2 |
| Elektro, Rundfunk, TV | 6 / 21 (29 %) | Apotheken | 18 / 10 |
| Uhren, Schmuck | 2 / 8 (26 %) | Schankwirtschaften (Kneipen) | 47 / 30 |
| Blumen, Pflanzen, Zoo | 9 / 21 (42 %) | Cafés | 12 / 7 |
| Fahrräder, Sport | 0 / 10 | Fleischer (ohne Handwerk) | 22 / 15 |
| Spielwaren | 0 / 6 | | |
| Restaurants mit Bedienung | 0 / 64 (Art fehlt) | | |
| Hotels, Gasthöfe, Pensionen | 1 / 11 | | |
| Tankstellen | 2 / 5 | | |
| Lebensmittel mit Schwerpunkt | 44 / 65 (68 %) | | |
Kaufkraft im Kern Wirtschaft I (91 Tage, `kaufkraft-fassung8.txt`): Elektro 6 Läden mit 1,1 Mio. DM nicht gedeckter Nachfrage (je Laden und Monat 61 000 DM bei 41 000 DM Umsatz), Getränke 5 mit 1,6 Mio. DM (103 000 bei 90 000), Drogerie 7 mit 1,4 Mio. DM – dort trüge das Modell mehr Läden; Blumen 2 von 9 schon in Not.

## Was nicht
Keine Läden, keine neuen Arten (Restaurant, Fahrrad/Sport, Spielwaren wären neue Arten mit Kaufkraft-Tabelle und Namen – Design und Kerne), keine Hotels/Tankstellen (Grundstücke – Karten-Chat).

## Verbindungsplan
Nur Messung: liest `wirtschaft.json` (offene Läden mit Art), schreibt nichts. Was nie passieren darf: die Landzahl wird als Soll gelesen (darum kein Befund) oder ein Kern hängt daran (keiner liest den Bericht).

## Quellen
- LDS Brandenburg, Statistische Berichte G/HGZ-3/93 „Arbeitsstätten im Handel und Gastgewerbe, Land Brandenburg 1993“ (Dez. 1995): Tab. 3.1 (S. 44–47) und 3.5 (S. 58–64, Ladengeschäfte) Einzelhandel, Tab. 1.1 (S. 16) Tankstellen, Tab. 4.1 (S. 94) Gastgewerbe. Gelesen vom Rechercheur am 30.11. über die Texterkennung; jede Teilzeile über die Summenzeile des Hefts geprüft (z. B. 1 985 + 124 + 224 + 158 + 992 = 3 483 für 55.3). Zuordnung nach dem eigenen Schwerpunkt der Arbeitsstätte (S. 6). Einwohner 2,54 Mio. angesetzt.
- Grenze der Quelle: das Land zählt die Dörfer mit (Gasthof, Dorfladen, Getränkestützpunkt), die Stadt versorgt das Umland mit (Fachhandel) – darum kein Soll (LD9, LD11).
- Regeln: LD11 (Quellzahl muss zum Modell passen – Kaufkraft je Art mitgemessen), F56.

## Annahmen
1. Die Arten des Spiels lassen sich den Zeilen zuordnen (Liste in `LAND_BB_1993`) – Kiosk zu Zeitschriften ist grob (Kioske verkaufen auch Tabak und Getränke); Kneipe zu Schankwirtschaft, obwohl manche Kneipe des Spiels eine Gaststätte mit Küche ist.
2. Die Landzahlen sind Arbeitsstätten, nicht Ladengeschäfte – für die Ladenzweige gleich (Tab. 3.1 und 3.5 stimmen bei 52.11, 52.25, 52.26, 52.45 überein, Rechercheur).
