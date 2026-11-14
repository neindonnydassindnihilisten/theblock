# THE BLOCK – Studie Klettern und Parkour (14.11.2026, 02:04)

Auftrag 14.11.2026, 02:02: „Cool wäre es wenn man überall klettern könnte was da kollisionen hat, recherchiere im Internet über Games mit tollen Parkour und Kletter Mechanics.“
Grundlage für das System „bewegung“ (Bewegungsregel, Entscheidung 01:52). Das ist eine Studie, kein Bauzettel: Was gebaut wird, entscheidet der Projektinhaber.

## 1. GTA San Andreas im Wortlaut (Quelltext gelesen, Originaldaten nachgesehen)

Gelesen in der Lesekopie: `Tasks/TaskTypes/TaskSimpleClimb.cpp` und `TaskSimpleClimb_models.h`. In den Originaldaten auf dem Rechner des Projektinhabers: `surfinfo.dat`, nur gelesen. Übernommen werden nur Prinzipien und Größenordnungen, kein Code.

- **Wie die Kante gefunden wird:** Vor der Figur liegt ein Gitter aus Prüfkugeln (Radius 0,4 m). Es hat 4 Reihen im Abstand von −0,06 bis 1,5 m nach vorn und Höhen von 0,4 bis 2,9 m. Der ganze Prüfraum ist 0,8 m breit, reicht 1,9 m nach vorn und 3,3 m nach oben. Es gibt keine von Hand gesetzten Griffe. Jedes feste Ding mit Kollision kommt in Frage: Gebäude, feste Objekte, langsame Züge, Boote beim Schwimmen.
- **Wann es nicht geht:**
  - Die oberste Kugelreihe in 2,9 m Höhe trifft. Dann ist die Wand zu hoch.
  - Eine Kugel direkt über dem Kopf trifft. Dann ist kein Platz.
  - Die Fläche steht nicht zur Figur hin (Richtungsmaß unter 0,3).
  - Der Untergrund ist laut Tabelle nicht kletterbar.
- **Kletterhöhe:** etwa 2,4 m aus dem Stand und etwa 2,9 m mit Sprung, gemessen bis zur Mitte der obersten Kugel, die noch zählt. Mit hohem Fett- oder Muskelwert der Figur fallen die oberen Kugeln weg: Dicke Figuren kommen weniger hoch.
- **Drei Ergebnisse:**
  - **Hängen:** Die Figur greift die Kante und hängt 0,4 m vor der Wand und 1,1 m unter der Kante. Danach zieht sie sich hoch.
  - **Hochziehen und Aufstehen:** Vorher wird geprüft, ob oben Platz für den Körper ist.
  - **Drüber:** Ist hinter der Kante sofort Luft, etwa bei einem dünnen Zaun, flankt die Figur hinüber. Das geht bei Fahrzeugen nicht.
- **Untergründe:** Die Tabelle hat 179 Arten, und nur 13 davon sind nicht kletterbar:
  - Steilhang (Gras und Fels)
  - drei Arten Glas
  - Garagentor, Tür
  - Gerüststange, Laterne, Hydrant
  - Parkbank
  - Rad (Fahrzeug)
  - Mensch

  Ein Steilhang ist zusätzlich als „steil“ markiert: Dort lässt das Spiel nicht hochrennen und nicht hochspringen. „Nicht sprinten“ ist eine eigene Spalte.
- **Folgerung:** San Andreas macht schon fast genau das, was gewünscht ist. Klettern ist die Voreinstellung für alles mit Kollision, gesperrt wird nur durch eine kurze Liste. Ein Gitter vor der Figur entscheidet über Hängen, Hochziehen oder Drüber.

## 2. Spiele mit besonders guten Kletter- und Parkour-Mechaniken (Internet)

| Spiel | Was es besonders macht | Prinzip für uns |
|---|---|---|
| **Dying Light 1/2** (Techland) | Zuerst wurden über 50.000 Griffe von Hand gesetzt, auf einem Viertel der Karte. Das war zu viel Pflege und zu viel Speicher. Ersetzt wurde es durch **eine einzige errechnete Kante**, die die Geometrie vor der Figur in Echtzeit prüft. „Alles, was kletterbar aussieht, ist kletterbar.“ Maße der Stadt passen zu den Maßen der Figur (Türen, Tische, Bushaltestellen, Rinnen). Folgen: Dächer und Höfe brauchen Inhalt, Aufträge mussten umgeschrieben werden, Gegner mussten klettern lernen, Animationen kürzer und mit freier Kamera. | Kanten **errechnen, nicht setzen**. Stadtmaße an Figurmaße binden (Kletterhöhe, Sprungweite). |
| **Assassin's Creed Unity / Shadows** (Ubisoft) | Unity bringt „Parkour hoch“ und „Parkour runter“: kontrolliert hinab statt fallen lassen. Shadows hat **unkletterbare Flächen** ohne Griffe, um Wege zu lenken („Parkour-Autobahnen“). Halten der Taste lässt nur bis zur tiefsten sicheren Stelle fallen. Hoch ist laut, runter leise. | Runter genauso wichtig wie hoch. Sicher fallen lassen. Wenige Sperren lenken die Wege. |
| **Breath of the Wild** (Nintendo) | Fast jede Fläche ist kletterbar, Klettern verbraucht Ausdauer gleichmäßig, Leitern kosten nichts. Ziel: „den Stick immer nach vorn drücken können“. Klettern, springen und gleiten sind eine einzige Bewegung, ohne Halt. Ausnahme: Technik der Shiekah. | Ausdauer als Grenze statt fester Höhe. Fluss ohne Stopp. |
| **Mirror's Edge / Catalyst** (DICE) | Schwung ist das Spiel. „Runner's Vision“ färbt den nächsten Weg rot, in drei Stufen: aus, klassisch, voll. Wege wurden aus Spielerläufen gewonnen (Heatmap) und mit Wegesuche verbunden. Weicht man ab, wird ein neuer Weg geplant, der den Schwung hält. | Wegweiser als einstellbare Hilfe. Wege aus Testläufen lernen; unser Autolauf könnte das liefern. |
| **Jusant** (Don't Nod) | Jede Hand hat eine eigene Taste, Ausdauer, Seil und drei Haken. Ein Sturz kostet Weg, nicht das Leben. Ausdauer füllt sich beim Festhalten ein wenig, auf ebenem Boden ganz. | Strafe für Fehler klein und klar. Ausdauer erholt sich an Halten. |
| **Kotaku: „Fünf Wege, Klettern besser zu machen“** | Schwung belohnen. Bessere Animationen mit Fuß- und Handposition (MGS V). Schwierigkeit sichtbar machen: kleine Griffe sind langsamer. Routen als Rätsel. Können spürbar machen (wie in Trials). | Gute Animation trägt das Gefühl; Können muss sich lohnen. |
| **Spider-Man 2** (Insomniac, GDC 2024) | Bei mehr Tempo mussten die alten Bewegungen nachgezogen werden. | Wer das Tempo erhöht, muss die übrigen Bewegungen neu prüfen. |

## 3. Was das für THE BLOCK heißt (Vorschlag, zur Entscheidung)

**Heute im Motor:**
- Hinauf geht es höchstens 0,6 m je Schritt (`STUFE_HOCH`); alles darüber ist eine Wand. Hinab sind es höchstens 1,5 m.
- Es gibt einen Sprung mit 3,6 m/s nach oben.
- Klettern gibt es nicht. Deshalb ist jede Kante über 0,6 m heute ein Fehler.

**Vorschlag Bewegungsregel (Entwurf folgt mit Okay):**
1. **Klettern ist die Voreinstellung für alles mit Kollision.** Das gilt für Boden-Bruchkanten, Mauern, Zäune, Container, Autos, Dächer und Kaimauern. Gesperrt wird nur über eine kurze Liste nach dem Vorbild von San Andreas: Glas, Türen, Stangen und Laternen, Steilhang, Menschen. Die Liste steht als Untergrund-Tabelle neben `PREIS` (R15).
2. **Ein Prüfgitter vor der Figur**, nach dem Prinzip von San Andreas und Dying Light, ohne gesetzte Griffe. Es ergibt eins von vier Dingen:
   - **Stufe:** bis 0,6 m, man geht einfach weiter.
   - **Hochziehen:** etwa 0,6 bis 2,4 m aus dem Stand, bis 2,9 m mit Sprung.
   - **Drüber:** dünne Hindernisse bis etwa 1,2 m.
   - **Zu hoch:** dann bleibt es eine Wand.
3. **Runter genauso gut wie hoch:**
   - an die Kante hängen und sich fallen lassen
   - sicher fallen lassen bis zur tiefsten sicheren Stelle
   - Sturzschaden ab einer Höhe, die mit der Fallregel entschieden wird (weltaufbau 5)
4. **Ausdauer oder Figurwerte:** offen. San Andreas nimmt Fett und Muskel, Zelda nimmt Ausdauer.
5. **Wegweiser:** offen, als Hilfe zum Einschalten wie Runner's Vision.

**Was sich dadurch ändert:**
- Viele heutige Befunde sind dann keine Fehler mehr. Stufen von 0,6 bis 2,4 m werden kletterbar, das betrifft Teile von C, E, I und Kaikanten.
- Die Prüfer messen danach „zu hoch zum Klettern“ und „man kommt nicht mehr herunter“ statt „über 0,6 m“.
- Die Stadtmaße müssen zur Figur passen, wie bei Dying Light: Kaimauer, Zaunhöhe, Containerhöhe, Vordächer.

## Neu statt flicken

Die festen Entscheidungen von heute ändern die Grundlage:
- Höhen kommen als Stufen mit Rampen aus dem Generator.
- H3 regelt Hanggeschosse.
- Für den Kai gelten die Regeln aus der Zäune-Studie.
- Die Bewegung wird neu geregelt, mit Klettern.

Viele Korrekturen der letzten Tage sind Flicken, die nach dem Generator ansetzen:
- Hofebenen
- Platzebenen
- Hinterfüllung am Ufer
- Bruchregeln „steil“ und „wl“
- Grabenprüfung an Deckenden

**Neu gemacht wird:**
1. **Bewegungsregel zuerst.** Sie legt fest, was überhaupt ein Fehler ist (Kletterhöhe, Fallhöhe). Ohne sie misst jeder Prüfer gegen die alte Grenze von 0,6 m.
2. **Generator (Bauzettel B) danach, mit diesen Grenzen.** Er setzt die Höhen selbst: Stufen mit Rampen, Kreuzungen eben, Plätze und Höfe gleich richtig, Treppen, wo es zu steil wird, Hanggeschosse nach H3, den Kai nach Studie. Die Flicken in `welt_bau` und `welt_gelaende` fallen dann weg. Nicht prüfen, was der Generator schon richtig macht.
3. **Prüfer an die neue Bewegungsregel anpassen.**

**Bleibt:**
- Kartentypen
- die Bruchkanten im Boden (Kaimauern und Stufen brauchen sie weiter)
- die Prüfer selbst, mit neuen Grenzen
- die Tests, Ladenfronten, das Entwicklermenü

**Mehr auf einmal generieren:** Ja. Wenn der Generator die Regeln selbst hält, entsteht die ganze Karte in einem Lauf, und die Prüfer laufen danach. Eine Änderung im Editor heißt dann: neu erzeugen, nicht von Hand nacharbeiten. Das geht erst nach Bauzettel B; vorher würde jeder große Lauf die alten Flicken mitnehmen.

## Quellen

| Kennung | Quelle | Was übernommen | Abweichung |
|---|---|---|---|
| Q-KL1 | GTA SA Quelltext, Lesekopie: `TaskSimpleClimb.cpp`, `TaskSimpleClimb_models.h` | Prüfgitter vor der Figur; Kletterhöhe etwa 2,4 m aus dem Stand und 2,9 m mit Sprung; Hängen, Hochziehen, Drüber; Platz oben prüfen | Größenordnungen, keine Code-Übernahme; Figurwerte offen |
| Q-KL2 | GTA SA Originaldaten `surfinfo.dat` (nur gelesen) | 179 Untergründe, 13 nicht kletterbar; Steilhang ohne Hochrennen; Spalte „nicht sprinten“ | eigene kurze Tabelle statt 179 Arten |
| Q-KL3 | [Game Developer: Dying Light Natural Movement](https://www.gamedeveloper.com/design/game-design-deep-dive-i-dying-light-i-s-natural-movement-system), [TechRadar: 50.000 Griffe](https://techradar.com/features/dying-light-2s-head-programmer-replaced-50000-ledges-with-a-magical-one), [Game Developer: Dying Light 2 Parkour](https://www.gamedeveloper.com/programming/climbing-to-new-heights-with-dying-light-2-s-improved-parkour-system) | Kanten errechnen statt setzen; Stadtmaße an Figurmaße | – |
| Q-KL4 | [RPG Site: AC Shadows Parkour](https://www.rpgsite.net/news/16730-assassins-creed-shadows-parkour-detailed-by-ubisoft-in-new-system-overview), [GameSpot: AC Unity Parkour](https://www.gamespot.com/articles/assassins-creed-unity-completely-rebuilds-the-seri/1100-6421616/) | Parkour runter, sicher fallen lassen, Sperrflächen lenken Wege, laut und leise | – |
| Q-KL5 | [Zelda Wiki: Climbing](https://zelda.fandom.com/wiki/Climbing), [Zelda Dungeon: warum Klettern und Gleiter](https://www.zeldadungeon.net/?p=126509) | Ausdauer als Grenze, Fluss ohne Stopp | offen |
| Q-KL6 | [EA: Runner's Vision](https://www.ea.com/news/runners-vision-in-mirrors-edge-catalyst) | Wegweiser in drei Stufen; Wege aus Testläufen | offen |
| Q-KL7 | [Aftermath: Jusant](https://aftermath.site/indie-game-jusant-gets-rock-climbing-right/), [Kotaku: fünf Wege](https://kotaku.com/five-ways-we-can-improve-climbing-in-video-games-1689757283) | kleine klare Strafe; Animation und Können | – |
| Q-KL8 | [GDC 2024: Spider-Man 2 Traversal](https://schedule.gdconf.com/session/higher-faster-farther-evolving-traversal-in-marvels-spider-man-2/900249) | bei mehr Tempo alles nachziehen | – |
| – | zaeune-durchgaenge 7.5, re3-Studie 3/24/34, weltaufbau 5 | Klettern als Voreinstellung; Kollision in mehreren Durchgängen; Untergrund-Tabelle; Fallen als eigene Mechanik | – |

## Annahmen

- **A1:** Die Kletterhöhen von San Andreas (2,4 m und 2,9 m) passen zu unserer Figur von etwa 1,8 m. Zu prüfen an der Figurgröße im Motor.
- **A2:** Unsere Stadt hat genug Kanten unter 2,9 m: Mauern, Zäune, Container, Vordächer. Zu messen mit einem Prüfer „Kantenhöhen“ über die Karte, bevor die Regel gebaut wird.
- **A3:** Ein Prüfgitter je Schritt ist im Browser schnell genug. Zu messen; Dying Light brauchte dafür bessere Hardware, wir prüfen nur die Felder direkt vor der Figur.
- **A4:** Die Webquellen geben Prinzipien, keine Zahlen, außer San Andreas. Zahlen kommen nur aus dem SA-Quelltext und den Originaldaten.
- **A5:** Der Lesestand für Kollision allgemein in GTA 3 und SA bleibt „Überblick“. Gelesen im Wortlaut ist nur das Klettern in SA. Vor dem Bau wird noch die Fall- und Landelogik gelesen.

## 4. Entschieden (14.11.2026, 02:21)
- 02:14: Kletterbar ist, was man in echt klettern könnte. Grenze über Figurwerte wie San Andreas. Kein Wegweiser vorerst.
- 02:20: Stangen, Laternen, Regenrinnen als zweite Stufe. Figurwerte werden von Essen, Sport und Ware beeinflusst (eigenes System „Körper“); die Bewegungsregel liest sie nur.
- 02:24: **Alle Figuren nach derselben Regel.** Passanten, Polizei und Gegner klettern nach ihren Werten: Fitte hoch und schnell, Ungesunde und Übergewichtige begrenzt (niedrigere Kanten, langsamer), nicht gar nicht (Nachtrag 02:25). Daraus folgt dynamisches Entkommen: Wer über die Mauer kommt, hängt Verfolger ab, die außen herum müssen. Dafür braucht die Wegesuche der Figuren Kletterkanten als Verbindungen mit Höhe, die jede Figur nach ihren Werten nehmen kann oder nicht (wie Dying Light: Gegner mussten klettern lernen, Q-KL3). In San Andreas zählen die Werte nur beim Spieler – hier weichen wir bewusst ab.
