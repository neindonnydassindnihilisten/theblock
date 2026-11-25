# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 3, 25.11.2026, nach Lauf 3)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md` (eigene Wahlen in Abschnitt 3, „Wahlen Lauf 1/2/3“). Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich – nachgemessen 25.11., Lauf 3); alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (13,0 MB).

**Tiefe wie GTA (Projektinhaber, 25.11.2026, 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ – alle weiteren Pakete schlank (Regeln: `gamedesign-1125.md`, Nachtrag am Ende von Abschnitt 3). Geld und Wirtschaft I bleiben, wie sie sind („So lassen“, 13:48).

## Stand
| Paket | Lauf | Stand | Kern | Prüfung |
|---|---|---|---|---|
| 1 Geld | 1 (25.11., 11:30–12:12) | fertig, geprüft | `src/k3/geld.js` | `test/k3-geld.cjs` 17/17, 37 Gegenproben; `test/k3-geld-welt.cjs` |
| 2 Wirtschaft I | 2 (25.11., 12:13–13:26) | fertig, geprüft | `src/k3/wirtschaft.js` | `test/k3-wirtschaft.cjs` 17/17, 53 Gegenproben; `test/k3-wirtschaft-welt.cjs` |
| 2b Lieferwagen | 3 (25.11., 15:18–) | fertig, geprüft | `src/k3/lieferwagen.js` | `test/k3-lieferwagen.cjs` 10/10, 23 Gegenproben (Mutationen in `test/k3-lieferwagen-mutationen.cjs`); `test/k3-lieferwagen-welt.cjs` |

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 15:18), nichts zusammenzuführen.

### Paket 2b Lieferwagen in Kürze (Bauzettel `docs/plan/bauzettel-lieferwagen-gd.md`, Fassung 2)
- Nur in der Nähe des Spielers (Laden bis 200 m) wird aus einer Lieferung des Kerns Wirtschaft eine Szene wie in GTA V: 30 Spielminuten vor der Lieferzeit erscheint der Wagen außer Sicht (110–230 m) im Verkehr, fährt auf kurzem Weg (bis 300 m) zum vorher belegten Bordsteinplatz (bis 60 m von der Tür), steht bis 15 Spielminuten nach der Lieferzeit, parkt aus und wird normaler Verkehr. Fern bleibt die Lieferung eine Zahl.
- Lkw 7,5 × 2,4 × 2,9 m auf zwei Plätzen (Kaufhalle, Supermarkt, Discounter, Getränke, Getränkemarkt, Baumarkt), sonst Transporter 5,2 × 1,85 × 1,95 m auf einem Platz.
- Ein Wagen je Laden und Spieltag; weitere Lieferungen desselben Tags „mitgenommen“. Kein Platz → kein Wagen (vermerkt). Kommt der Spieler erst beim Entladen, steht der Wagen schon da (nur außer Sicht).
- Der Kern Wirtschaft ist unverändert; der Wagen liest nur (L8: Wirtschaft mit und ohne Wagen gleich). `src/k3/verkehr.js` und `tools/welt_motor.html` unverändert; der Zeichen-Haken für stehende Wagen kommt nur im Bauweg mit `GAMEDESIGN=1` in die Datei.

## Gemessen (Prüfung Lieferwagen, 25 Szenen: 10 aus echten Bestellungen, 12 Lkw-Läden, 3 „Spieler kommt spät“)
- 80 Wagen (76 fahrend, 4 schon stehend), davon Lkw 8; 70 von 76 fahrenden pünktlich (bis 20 min nach der Lieferzeit), 5 aufgegeben (als normales Auto weiter), keiner unterwegs in der Nähe verschwunden.
- Fahrzeit vom Erscheinen bis zum Parken: Median 23, 90 % 32, größte 36 Spielminuten (46–72 s echt).
- 89 nahe Lieferungen: 10 ohne Platz, 28 mitgenommen, 0 ohne Start; keine im Bild erschienen; keine Überlappung mit Autos, kein Zusammenstoß; 74 Abfahrten, alle mit Ziel, 4 warteten 1–3 min auf eine Lücke.
- Gemessen und behoben während des Baus: zufällige lange Wege (13 von 27 kamen nicht an) → kürzester Weg; die Blase räumte wartende Wagen ab (6 von 27) → Szenen-Wagen geschützt; Lkw streifte beim Abbiegen Geparkte → Lkw nur an Straßen ohne Platz an der Kreuzung (Befund Verkehr).

## Probe-Spieldatei bauen und prüfen
- Bauen: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s; `wirtschaft_daten.py` nur, wenn Bevölkerung oder Läden neu sind).
- Prüfen: `node test/k3-geld.cjs` (5 s); `node test/k3-wirtschaft.cjs` (rund 6 min); `node test/k3-lieferwagen.cjs --ohne-gegenproben` (rund 35 s; mit Gegenproben rund 13 min, im Hintergrund); aus einem Arbeitsordner `node test/k3-geld-welt.cjs`, `node test/k3-wirtschaft-welt.cjs`, `node test/k3-lieferwagen-welt.cjs`.

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Lieferung – Transporter (kiosk)“** und **„Test: Lieferung – Lkw (getraenke)“** – im Entwickler-Menü „Lieferwagen (Probe)“ → „Lieferung hierher (in 30 Spielminuten)“, dann zur Straße schauen: Wagen kommt (meist 40–60 s), parkt am Bordstein, steht, fährt weg. Links unter der Ortsanzeige zeigt ein Zettel den Zustand. Worauf achten: nichts erscheint oder verschwindet vor den Augen; der Wagen steht nicht in der Fahrbahn; Größe und Ablauf passend? (Natürliche Lieferungen kommen morgens 6–10 Uhr: `?uhr=6` in der Adresse.)
- Weiter offen zum Ansehen aus Lauf 1–2: **„Test: Geld – Geldautomat Schweinspart (eigene Bank)“**, **„Test: Geld – Geldautomat Deutsch & Blank (fremde Bank)“**, **„Test: Geld – Versteck“**, **„Test: Wirtschaft – Kiosk“**, **„Test: Wirtschaft – Supermarkt“**, **„Test: Wirtschaft – Kneipe“**.
- Alles Sichtbare ist Platzhalter (Kästen, Zettel); Aussehen, Namen und Bedienung legt der Projektinhaber fest.

## Offen / Fragen für den Schlussbericht
- **Lieferwagen:** Halten in zweiter Reihe (in echt üblich, Seattle: 41 % an nicht erlaubten Stellen) – braucht ein Hindernis im Verkehr; heute: kein Platz → kein Wagen (rund 9 % der Läden nie). Ladezonen oder Rampen in der Karte (Supermärkte in echt über Hof/Rampe; drei Supermärkte L019, L031, L032 bekommen heute keinen Lkw)? Getrennte Lieferanten je Ware statt einem Wagen je Laden und Tag? Bäckerei früher (5–7 Uhr) als die übrigen? Ausparken springt 2 m zur Spur (wie bei allen Autos).
- **Befund Verkehr (für den Verkehr-/Fahren-Chat):** Lkw-Rechteck schwenkt beim Abbiegen mit dem Heck zum Bordstein und streift Geparkte nahe der Kreuzung (auch Lkw der Blase).
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** Nach Quellen hätte die Stadt rund 30 Bankstellen; die Karte hat 3 Banken und 1 Post. Die Kaufkraft der 82 592 Bewohner übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (in den Bauzetteln mit **A** markiert).

## Nächstes Paket
**Paket 3 – Wirtschaft II** (schlank nach dem Nachtrag 13:46): Pleite = Laden schließt nach längerer Not (Messgröße „in Not“ steht schon: Kasse unter einem Monat Fixkosten), Schild „zu vermieten“, später neuer Laden; Überfall leert die Kasse, Laden danach eine Weile vorsichtig; Schutzgeld als fester Betrag je Woche zum Abholen; eigener Betrieb kaufen, Einnahmen abholen, Waschen mit Obergrenze über `geld.wasche`. Danach Paket 4 (NPC I).

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; höchstens 2 gleichzeitig laufen lassen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 3: 5 von 8 grün, danach 0).
3. **Werte, gegen die der Test misst, stehen in einer eigenen Tabelle des Tests** (F66); wird eine Prüfung rot, zuerst die Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben.
4. Neue Kommentare nur auf eigene Zeile (F59 kam in Lauf 3 wieder: `lieferwagen_probe.js`, `node --check` fand es nicht, erst der Ladetest).
5. Szenen im Verkehr: erst messen, wie lange die Anfahrt wirklich dauert (Median/90 %), dann den Vorlauf setzen; die Blase räumt alles ab, was steht oder weit weg ist.

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
| 3 | 25.11., 15:18–16:39 | 2b Lieferwagen | fertig, geprüft (10/10, 23 Gegenproben, Ladetest) |
