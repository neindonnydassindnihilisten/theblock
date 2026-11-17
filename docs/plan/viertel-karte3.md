# THE BLOCK – Gebiete und Bausätze für Karte 3 (Fassung 3, 17.11.2026; Antworten 18:45 und 18:59)

**Status:** Zuordnung der Gebiete angenommen 17.11., 19:04 („viertel-karte3.md passt erstmal so“). **Entschieden 17.11., 18:45:** Altstadt gemischt (Backstein und Putz, dazu einzelne Fachwerkhäuser); Siedlungshaus als eigener Bausatz; Bahnhofsviertel ~~je Riegel ein Grundstück~~ (aufgehoben 19:33: Blockrand wie Gründerzeit); Platte Ost mit einem 18-Geschosser; Hafenleute wohnen in der Hafenvorstadt; Hafenkneipen am Stadthafen und in Hafen West; Bäckerei-Filialen je Wohngebiet. Ersetzt für Karte 3 die Zuordnung „Bausatz → Viertel“ in `architektur.md` Abschnitt 3 und die Steckbriefe in `viertel.md`, die beide Karte 2 beschreiben. **Weiter gültig aus `architektur.md`:** Grundmaße (Abschnitt 1: Geschosshöhen, Türen, Durchfahrt 3 × 3,6 m, Sockel), Aufbau eines Hauses (Abschnitt 2: Baukörper, Haut, Aufkleber), Prüfregeln (Abschnitt 7).

Grundlage: die 19 Gebiete in `art/karte3/lage.json` (Name, Beschreibung, Zeit) und die Nutzungen der Grundstücke in `art/karte3/geo/stand-l2.json` (gezählt 17.11.).

## Gebiete mit Häusern
| Gebiet (lage.json) | Nutzung, Grundstücke | Bausatz (Vorschlag) | Bauzeit | Geschosse | Besonderes |
|---|---|---|---|---|---|
| Altstadt | Giebelhäuser 1 331, Sonderflächen 5 | **Giebelhaus der Altstadt – neu**: Backstein und Putz, giebelständig, Treppen- oder Spitzgiebel (Lübeck, Stralsund, Wismar) | vor 1900 | 3–4 | Eckhaus traufständig (SB7); Rathaus, Kirche, Museum, Hospital, Flohmarkt als Einzelstücke |
| Hafenvorstadt mit der Meile | Altbau 268 | Gründerzeit, einfach | um 1900 | 3–5 | Meile: Läden und Kneipen im Erdgeschoss, mehr Reklame |
| Ostvorstadt | Gründerzeit 476, Sonderfläche 1 | Gründerzeit | um 1900 | 4–5 | am Teich die besseren Häuser: Erker, Eckturm; Kaserne als Einzelstück |
| Nordvorstadt | Gründerzeit 987, Siedlung 110, Sonderflächen 2 | Gründerzeit an den Chausseen; **Siedlungshaus – neu** (kleines Haus, steiles Dach, Vorgarten) | 1900–1930 | 4–5; Siedlung 1–2 | Krankenhaus, ehemalige Fabrik als Einzelstücke |
| Bahnhofsviertel | 26 Blöcke, **Blockrand wie Gründerzeit** (entschieden 17.11., 19:33; keine Riegel) | Nachkriegsbau | 50er | 4–5 | Wache, Hotel, Post als Einzelstücke (noch keine Fläche) |
| Platte West / Platte Ost | Platte, je 4 Blöcke | Platte | 70er | 5–6; Hochhausgruppe Platte Ost 10–11 | Hochhäuser an der Endstelle (lage.json) |
| Gewerbe am Güterbahnhof | Gewerbe 25 | Halle und Gewerbe (Neubau nach 1990: Blech, Glas) | nach 1990 | 1–2 | Baumarkt, Autohändler, Getränkemarkt |
| Hafen West | Hafen 19 | Halle und Gewerbe / Speicher und Hafen | um 1900, DDR | 1 (Hallen) | Werft, Fischhalle, Tanks (A28) |
| Stadthafen | Speicher 30 | Speicher und Hafen | um 1900 | 5–7 | Giebel zum Kai |

## Gebiete ohne Hausgrundstücke (Lieferung C oder später)
Werk (Kesselhaus, Einzelstück), Brache (Hochbunker, besetzte Zeile, Buden), Bahngelände (Bahnhof, Stellwerk), Kleingärten West/Ost (Lauben: Bausatz Hinterhof), Wallanlagen, Volkspark, Feldrand (Garagenhof), Ostrand.

## Entschieden 17.11., 18:59
- **Altstadt:** „fast die hälfte der altstadthäuser sind fachwerkhäuser“ – knapp die Hälfte Fachwerk, der Rest Backstein und Putz. Der Bausatz „Fachwerk und Giebelhaus“ aus `architektur.md` gilt wieder; dazu kommt ein Giebelhaus aus Backstein und Putz. Im Rohbau trägt jedes Altstadthaus das Merkmal (fest je Haus, rund 45 %); zu sehen ist es erst mit dem Einkleiden.
- **Zustand:** „Zustand von allem passt zum jeweiligen Viertel“ und „alles insgesamt ist ‚leicht abgefuckt-runtergekommen‘, siehe artstyle“ – Grundton überall leicht heruntergekommen (`stil.md`), je Gebiet nach seinem Charakter abgestuft. Stufen je Gebiet: Vorschlag von Claude vor dem Einkleiden (im Rohbau unsichtbar).

## Was neu wäre
- **Giebelhaus aus Backstein und Putz** (Altstadt, neben dem Fachwerk) und **Siedlungshaus** (Siedlung der 30er, SB9): fehlen in `architektur.md`.

## Noch offen
1. Wo in der Altstadt das Fachwerk liegt (gleichmäßig gemischt oder eher in den Gassen als am Markt).
2. Zustands-Stufen je Gebiet (Vorschlag folgt).
