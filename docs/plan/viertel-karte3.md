# THE BLOCK – Gebiete und Bausätze für Karte 3 (Fassung 2, 17.11.2026; Antworten der Fragerunde 18:45)

**Status:** Zuordnung der Gebiete weiter Vorschlag (nicht gefragt). **Entschieden 17.11., 18:45:** Altstadt gemischt (Backstein und Putz, dazu einzelne Fachwerkhäuser); Siedlungshaus als eigener Bausatz; Bahnhofsviertel je Riegel ein Grundstück; Platte Ost mit einem 18-Geschosser; Hafenleute wohnen in der Hafenvorstadt; Hafenkneipen am Stadthafen und in Hafen West; Bäckerei-Filialen je Wohngebiet. Ersetzt für Karte 3 die Zuordnung „Bausatz → Viertel“ in `architektur.md` Abschnitt 3 und die Steckbriefe in `viertel.md`, die beide Karte 2 beschreiben. **Weiter gültig aus `architektur.md`:** Grundmaße (Abschnitt 1: Geschosshöhen, Türen, Durchfahrt 3 × 3,6 m, Sockel), Aufbau eines Hauses (Abschnitt 2: Baukörper, Haut, Aufkleber), Prüfregeln (Abschnitt 7).

Grundlage: die 19 Gebiete in `art/karte3/lage.json` (Name, Beschreibung, Zeit) und die Nutzungen der Grundstücke in `art/karte3/geo/stand-l2.json` (gezählt 17.11.).

## Gebiete mit Häusern
| Gebiet (lage.json) | Nutzung, Grundstücke | Bausatz (Vorschlag) | Bauzeit | Geschosse | Besonderes |
|---|---|---|---|---|---|
| Altstadt | Giebelhäuser 1 331, Sonderflächen 5 | **Giebelhaus der Altstadt – neu**: Backstein und Putz, giebelständig, Treppen- oder Spitzgiebel (Lübeck, Stralsund, Wismar) | vor 1900 | 3–4 | Eckhaus traufständig (SB7); Rathaus, Kirche, Museum, Hospital, Flohmarkt als Einzelstücke |
| Hafenvorstadt mit der Meile | Altbau 268 | Gründerzeit, einfach | um 1900 | 3–5 | Meile: Läden und Kneipen im Erdgeschoss, mehr Reklame |
| Ostvorstadt | Gründerzeit 476, Sonderfläche 1 | Gründerzeit | um 1900 | 4–5 | am Teich die besseren Häuser: Erker, Eckturm; Kaserne als Einzelstück |
| Nordvorstadt | Gründerzeit 987, Siedlung 110, Sonderflächen 2 | Gründerzeit an den Chausseen; **Siedlungshaus – neu** (kleines Haus, steiles Dach, Vorgarten) | 1900–1930 | 4–5; Siedlung 1–2 | Krankenhaus, ehemalige Fabrik als Einzelstücke |
| Bahnhofsviertel | Wohnhof der 50er, 26 Blöcke | Nachkriegsbau | 50er | 4–5 | Eckbau mit Läden an der Hauptstraße (SB8b); Wache, Hotel, Post als Einzelstücke (noch keine Fläche) |
| Platte West / Platte Ost | Platte, je 4 Blöcke | Platte | 70er | 5–6; Hochhausgruppe Platte Ost 10–11 | Hochhäuser an der Endstelle (lage.json) |
| Gewerbe am Güterbahnhof | Gewerbe 25 | Halle und Gewerbe (Neubau nach 1990: Blech, Glas) | nach 1990 | 1–2 | Baumarkt, Autohändler, Getränkemarkt |
| Hafen West | Hafen 19 | Halle und Gewerbe / Speicher und Hafen | um 1900, DDR | 1 (Hallen) | Werft, Fischhalle, Tanks (A28) |
| Stadthafen | Speicher 30 | Speicher und Hafen | um 1900 | 5–7 | Giebel zum Kai |

## Gebiete ohne Hausgrundstücke (Lieferung C oder später)
Werk (Kesselhaus, Einzelstück), Brache (Hochbunker, besetzte Zeile, Buden), Bahngelände (Bahnhof, Stellwerk), Kleingärten West/Ost (Lauben: Bausatz Hinterhof), Wallanlagen, Volkspark, Feldrand (Garagenhof), Ostrand.

## Was neu wäre
- **Giebelhaus der Altstadt:** `architektur.md` hat nur „Fachwerk und Giebelhaus“, und das ruht seit 11.11., 21:20 („erst mit späteren Altstadt-Bezirken“). Karte 3 hat aber eine Altstadt mit 1 331 Giebelhausgrundstücken. Vorschlag: eigener Bausatz Backstein/Putz nach den Hansestädten, kein Fachwerk.
- **Siedlungshaus** (Siedlung der 30er, SB9): fehlt in `architektur.md`.
- Die Zustände (gepflegt, abgewohnt, verfallen) je Gebiet stehen in Karte 2 als Zahlen (`viertel.md`); für Karte 3 noch offen – im Rohbau unsichtbar.

## Noch offen
1. Passt die Zuordnung je Gebiet (Tabelle oben)?
2. Altstadt: Anteil und Lage der Fachwerkhäuser.
3. Zustand der Häuser je Gebiet (gepflegt, abgewohnt, verfallen).
