# THE BLOCK – Bildauftrag Ladenfronten (Karte V1, Stück 3) – 13.11.2026, 21:02 – zum Abstimmen, noch kein Bild erzeugt

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Bildauftrag Ladenfronten für Karte 2, kein Bild erzeugt. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Anzahl:** 13 Bilder (aus dem Rahmen von rund 45 für Karte V1). Höchstens drei Versuche je Bild, Selbstprüfung vor dem Zeigen, danach `python3 tools/originale.py`.
**Modell und Vorlagen wie beim Welt-Kit** (alle 15 im ersten Versuch brauchbar): `openai/gpt-image-2.6/flare/edit`, die zwei Stilvorlagen des Kits (`p7_topdown`, `p2_kleinstadt`, nur als Stilvorlage). Keine fremden Spielbilder, keine echten Marken.

## Rahmen für alle 13 (gleich wie die Fassaden des Kits, damit es zusammenpasst)
- **Gerade Ansicht** von vorn, keine Perspektive, Bild füllt die ganze Fläche.
- **Nur das Erdgeschoss**, 2 : 1 (Breite 9,6 m = eine Bildbreite der Kit-Fassaden, Höhe 4,8 m): unten der Sockel, oben ein **leeres Schildfeld ohne Schrift** (den Namen schreibt der Motor darauf – entschieden 20:21).
- Links und rechts so geschnitten, dass das Bild an die Kit-Fassade des Hauses anschließt.
- **Stil** wie Kit und `stil.md`: Bleistift, Schraffur, Buntstift matt, gedeckte Palette, kräftige Akzente nur an Markise, Reklame, Auslage. Creme-Papier.
- **Verboten:** Menschen, Schrift, Zahlen, Marken, Logos, Himmel, Boden, Gehweg, Bäume, Autos, Rahmen.
- Zeit und Ort: ostdeutsche Hafenstadt 1996 – Ostbestand neben neuem Westzeug (Bible 9, 20).

## Die 13 Fronten
| Nr. | Datei | Für | Beschreibung (Kern der Bildbeschreibung) |
|---|---|---|---|
| 1 | `l_baecker` | Goldene Kruste (13 Filialen) | Neue Bäckerei-Front einer Kette aus dem Westen, sauberer als alles ringsum: große Glasscheibe mit Blick auf Theke und Brotregal, Glastür mit Aluminiumrahmen, schmale Markise in warmem Gelb-Ocker; Schildfeld oben leer. |
| 2 | `l_kiosk` | 12 Kioske | Kiosk im Erdgeschoss: Durchreiche mit Holzrahmen und Klappe, darunter Zeitungsständer, gestapelte Getränkekästen, ein Zigarettenautomat an der Wand, Gitter vor dem Fenster, abgeklebte Werbeplakate ohne Schrift. |
| 3 | `l_wurstbude` | 12 Currywurst-Stände | Frei stehende Bude, Front von vorn: Blech- und Holzbude mit aufgeklappter Verkaufsklappe, Theke mit Senfspender und Pappschalen, Stehtisch davor, Gasflasche an der Seite, kleines Vordach. |
| 4 | `l_kneipe` | 7 Kneipen, 2 Hafenkneipen | Eckkneipe: Butzenscheiben und halbhohe Gardine, schwere Holztür mit kleinem Fenster, Leuchtkasten einer Brauerei ohne Schrift und ohne Logo, Kreidetafel neben der Tür (leer), abgewetzter Sockel. |
| 5 | `l_supermarkt` | Fetto, Penner, SHNIDL, Alda, E'DICKER, Saufland | Breite Glasfront eines Supermarkts, innen Regale und Kassen, Schiebetür in der Mitte, Angebotsplakate ohne Schrift an den Scheiben, Einkaufswagen-Reihe davor; Schildfeld breit und leer. |
| 6 | `l_laden_alt` | Klamotten, Drogerie, Trödel, Mixtape, Friseur, Café, Waschsalon, Videothek (Altbau, Mitte, Kanalviertel) | Schaufensterladen im Gründerzeithaus: Holzrahmen, Auslage im Fenster (Waren nur als Formen), eine Stufe vor der Tür, Kellerluke im Sockel, abblätternde Farbe. |
| 7 | `l_laden_50er` | Läden am Ostkreuz, Imbisse, Taxistand | Laden im Nachkriegsbau der 50er: gekachelte Brüstung, Aluminiumrahmen, Neonröhre über dem Fenster, schlichte Glastür. |
| 8 | `l_spielhalle` | Glückssträhne, Glückspilz | Spielhalle: Scheiben von innen zugeklebt, buntes Leuchtband ohne Schrift, Münzspiel-Aufkleber als Farbflächen, verspiegelte Tür. |
| 9 | `l_amt_bank` | Unsicher (Amt), Deutsch & Blank, Schweinspart | Nüchterne Front: Glastür mit Schaukasten daneben, bei den Banken eine Nische mit Geldautomat (Bildschirm dunkel, keine Schrift), sauberer Putz, Gitter am Fenster. |
| 10 | `l_tuer` | Boxkeller, Ringerverein, Kampfsport, Jugendtreff Pisser, Hehler, Hinterzimmer | Unscheinbare Stahltür mit Klingelbrett, kleines leeres Vereinsschild, Tags in gedeckten Farben ohne lesbare Buchstaben, vergittertes Kellerfenster. |
| 11 | `l_werkstatt` | Lackierer, Tuner, Schrottpresse, Abschlepper | Werkstatt-Einfahrt: Rolltor halb offen, dahinter dunkle Halle, Reifenstapel, Ölfleck am Sockel, Blechschild leer. |
| 12 | `l_baumarkt` | Halbe Sachen | Hallen-Eingang eines Baumarkts: breite Schiebetür, Paletten mit Säcken und Platten, Gitterzaun eines Gartencenters an der Seite. |
| 13 | `l_bretterbude` | Löt & Hoffnung, Hehler am Feld | Bretterbude aus Holz und Wellblech, Pappschild leer, Kabel quer, Auslage auf einem Tapeziertisch. |

**Was ich bei jedem Bild selbst prüfe, bevor ich es zeige:** gerade Ansicht · 2 : 1 · Schildfeld leer · keine Schrift, keine Menschen, keine Marken · passt in Strich und Farbe zu `f_altbau` und `f_mitte`.
**Was danach im Motor passiert:** Jeder Laden der Karte bekommt im Erdgeschoss an seiner Tür die Front seiner Art, darüber den Namen als Schrift. Sonderbauten (Rathaus, Klinik, Wache, Club, Tankstelle, Autohändler, Fitness) behalten ihre Kit-Fassade und bekommen nur das Schild.
