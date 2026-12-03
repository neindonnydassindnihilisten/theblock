# Bauzettel: Spiel-UI – Karte, Minikarte mit Route, Namen an Türen, HUD und Menü im Buntstift-Look (Auftrag 2026-12-03-1618-spiel-ui)

Stand 03.12.2026, 16:39: Okay („Okay, so bauen (Vorschlag)“).

## Anlass
Kollege, 16:18: „ich finde keinen kiosk. wir brauchen eine interaktive karte mit beschriftungen …“. Gefunden: ohne geführte Runde zeigt nichts den Weg, die Karte M ist eine Entwicklerkarte (Flächenfarben, Klick = Springen, keine Schrift), in der Welt gibt es keine Schilder.

## Entscheidungen des Kollegen (16:18–16:39, Auswahl)
Karte mit Symbolen je Ortsart, Viertelnamen, Straßennamen, Zoomen und Verschieben · Klick setzt das Ziel · Pfeil + Meter oben, Minikarte unten links, **auffällige Linie entlang der Straßen** bis zum Ziel (Minikarte und große Karte) · Namen über der Tür, nur nah · Look nach dem Entwurf „Buntstift wie die Welt“ · erster Bau: Karte + Minikarte + Route, Namen an Türen, HUD und Menü im Entwurfs-Look.

## Was gebaut wird (alles in `tools/karte3/spiel.js`, nur in `dist/der-block-spiel.html`)
1. **Große Karte (M)** ersetzt in der Spielfassung die Entwicklerkarte:
   - Grund: dasselbe Kartenbild wie heute (`D.karte`, 1 536 × 1 536), auf Papier gelegt und leicht getönt.
   - Viertelnamen groß (`D.namen`, Art 0), Straßennamen ab einer Zoomstufe (`D.namen`, Art 1, 357 Namen).
   - Symbole je Ortsart aus denselben Orten wie das Menü (Kiosk, Werkstatt, Autohändler, Waffen, Krankenhaus, Apotheke, Imbiss, Klamotten, Bank, Telefon, Bus, Bahn, Treffpunkt, Innenraum). Beim Darüberfahren erscheint der Name. Ein Filter je Art lässt sich ein- und ausschalten.
   - Zoomen mit dem Mausrad, Verschieben durch Ziehen. Ein Klick setzt das Ziel, ein Klick auf ein Symbol setzt dieses Symbol als Ziel. Springen geht nur noch mit U (Entwickler).
2. **Route entlang der Straßen:** kürzester Weg auf dem Gehwegnetz (`D.k3f`: 14 042 Punkte, 19 022 Kanten, mit Übergängen), neu berechnet, wenn sich das Ziel ändert oder man mehr als 25 m vom Weg abkommt. Die Linie ist auf der Minikarte kräftig (breit, mit Kontur) und auf der großen Karte zu sehen. Im Auto gilt derselbe Weg.
3. **Minikarte unten links** (Zone 280 × 280): Ausschnitt um die Figur, dreht sich mit der Blickrichtung. Sie zeigt die Route, das Ziel und, falls es außerhalb liegt, einen Punkt am Rand. Dazu Symbole in der Nähe.
4. **Namen über Türen:** Läden bis 30 m zeigen ihren Namen über dem Eingang (Platzhalter, bis Schilder gezeichnet sind). **Hinweis des Kollegen (vor dem Okay um 16:39): „achte beim platzieren des Names über den türen, dass man sieht auch sieht, wenn der name in der hausfassade verschindet sieht man ihn ja nicht.“** Deshalb sitzt der Name 1,5 m vor der Tür zur Straße hin und 3 m hoch. Er wird als Schild über das Bild gelegt, nicht in die Wand gezeichnet, und kann deshalb nie in der Fassade verschwinden. Steht ein anderes Haus zwischen Kamera und Tür, wird er ausgeblendet (Prüfung entlang der Sichtlinie mit der Kollision des Motors), damit keine Namen durch Häuser scheinen. Gezeichnet wird mit derselben Projektion, die der Motor für die Straßennamen nutzt (`namenZeigen(VP, eye)` wird umhüllt, nicht geändert). Höchstens 8 zugleich, die nächsten zuerst.
5. **HUD im Entwurfs-Look** (Vorbild `alt/art/ui/vorschau/3-buntstift.webp`): Uhr als 90er-Handy oben links, Geld oben rechts, Fahndung als Blaulichter, Leben als Balken, Waffe und Munition unten rechts. Papier mit Karo, Bleistiftrand, leichte Schräge. Alles in Code (CSS und Canvas), keine Bilder.
6. **Menü L im Entwurfs-Look:** wie ein Zettel, gleiche Bedienung.
7. **Schnellwahl:** Oben im Menü L stehen die nächsten Orte je Art mit Metern. Wählen setzt das Ziel.

## Was nicht
Kein Eingriff in `welt_motor.html` und in die Kerne. Die Hauptspieldatei bleibt byte-gleich. Keine fal-Bilder. Keine endgültigen Symbole, Namen oder Sprüche (Platzhalter). Keine Markierung in der Welt (Säule), das war nicht gewählt.

## Wie viele Bilder
Keine neuen. Ein späteres Symbolblatt im Buntstiftstil (1 fal-Bild) nur nach eigener Frage.

## Grenzen und Risiken
- Ohne Grafikkarte (etwa 2 Bilder je Sekunde) prüfe ich Abläufe und Lage, aber nicht, wie flüssig die Minikarte läuft. Die Minikarte zeichnet höchstens 10-mal je Sekunde.
- Das Gehwegnetz kann Lücken haben. Dann endet die Route am nächsten erreichbaren Punkt, und das wird gemeldet.
- Straßennamen sind teils Platzhalter („Altstadt, Nebenstraße 30“) und werden so angezeigt, wie sie in den Daten stehen.

## Was unbemerkt falsch sein kann und womit gemessen wird (Test zuerst: `test/k3-spiel-ui-welt.cjs`)
| Was | Messung |
|---|---|
| Route läuft quer durch Häuser statt entlang der Straßen | UI1: jeder Abschnitt der Route ist eine Kante des Gehwegnetzes; Länge der Route ≥ Luftlinie; Gegenprobe Luftlinie → rot |
| Route führt nicht zum Ziel | UI2: letzter Punkt ≤ 15 m vom Ziel für 10 zufällige Ziele (fester Zufall); Anteil unerreichbarer Ziele wird gezählt |
| Klick auf die Karte setzt ein falsches Ziel | UI3: Klick an Bildpunkt → Ziel in Weltkoordinaten zurückgerechnet, Abweichung ≤ 3 m |
| Symbole an falscher Stelle | UI4: je Ortsart ein Symbol: Bildlage → Weltlage ≤ 3 m vom Ort |
| Türnamen an falschem Haus, zu viele oder verdeckt | UI5: nach Sprung vor den Kiosk steht sein Name sichtbar im Bild (Bildschirmlage innerhalb des Fensters, nicht unter anderen Kästen), höchstens 8 Namen, keiner weiter als 30 m; UI5b: Name einer Tür hinter einem Haus ist ausgeblendet |
| Minikarte dreht falsch | UI6: Ziel genau vor der Figur → Zielpunkt auf der Minikarte oberhalb der Mitte |
| Überlappungen der neuen Kästen | SF8 (bestehender Test) mit Minikarte und Handy |
| Altes bricht | SF0–SF8 und Gegenprobe, Ladetest, sha1 der Hauptspieldatei |

## Woran fertig
Test UI1–UI6 und SF0–SF8 grün, Gegenproben rot. Ladetest ok, Hauptspieldatei byte-gleich. Bilder der Karte, der Minikarte mit Route, eines Türnamens und des HUD an euch. Sprungpunkt „Test: Spiel – Karte und Route“ in „Neu zum Testen“.

## Quellen
- Auswahl des Kollegen, 03.12.2026, 16:18–16:39 (Wortlaut in `auftraege.json`).
- UI-Entwürfe `alt/art/ui/vorschau/` (Kopie in „Generierte Visuals/art/ui“), gelesen 03.12.; Vorbild „3-buntstift“.
- `stil.md` Fassung 2, Abschnitt 7: „Anzeigen und Menüs: noch kein Referenzbild im finalen Stil“ – deshalb Entwurf als Orientierung, kein fertiger Look.
- `erfahrungen.md` Abschnitt 15 (Uhr als 90er-Handy [K]; Karte mit Hinweisfeld unter dem Zeiger; Filter je Symbolart; Markierung in Karte und Radar) – Abschnitt noch nicht durchgegangen, deshalb Platzhalter.
- Motor `tools/welt_motor.html`: `namenZeigen(VP, eye)` (Z. 412), `D.karte`, `D.namen`.

## Annahmen
- **Gehwegnetz verbindet die Stadt.** Geprüft 03.12.: 14 042 Punkte, 19 022 Kanten, Übergänge enthalten. Ob alles zusammenhängt: **nicht geprüft**, wird in UI2 gezählt.
- **Die Kartenbildpunkte entsprechen der Welt linear** (Faktor Bildbreite / 2 304 m wie in `karteZeichnen`). Geprüft am Motor-Code (Z. 316), im Test UI3/UI4 gemessen.
- **`namenZeigen` lässt sich von außen umhüllen**, weil es eine globale Funktion ist (wie `blockiert` in `innen_motor.js`). **Nicht geprüft**, das wird der erste Schritt im Bau.
- **Straßen- und Viertelnamen stehen in `D.namen`.** Geprüft: 376 Einträge, davon 19 Viertel (Art 0) und 357 Straßen (Art 1).
