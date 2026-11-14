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
- **Kletterhöhe:** ~~etwa 2,4 m aus dem Stand und etwa 2,9 m mit Sprung~~ – **korrigiert 02:34 nach genauem Lesen (Abschnitt 5):** aus dem Stand bis etwa 2,8 m Kantenhöhe, aus dem Sprung (der normale Weg beim Spieler) bis etwa 3,2 m; mit Fett- oder Muskelwert ab Stufe 1 etwa 0,5 m weniger, ab Stufe 2 aus dem Stand noch einmal 0,5 m weniger.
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
   - **Hochziehen:** etwa 0,6 bis 2,8 m aus dem Stand, bis 3,2 m mit Sprung (Werte nach Abschnitt 5, für fitte Figuren).
   - **Drüber:** dünne Hindernisse bis etwa 1,2 m.
   - **Zu hoch:** dann bleibt es eine Wand.
3. **Runter genauso gut wie hoch:**
   - an die Kante hängen und sich fallen lassen
   - sicher fallen lassen bis zur tiefsten sicheren Stelle
   - Sturzschaden ab einer Höhe, die mit der Fallregel entschieden wird (weltaufbau 5)
4. **Ausdauer oder Figurwerte:** offen. San Andreas nimmt Fett und Muskel, Zelda nimmt Ausdauer.
5. **Wegweiser:** offen, als Hilfe zum Einschalten wie Runner's Vision.

**Was sich dadurch ändert:**
- Viele heutige Befunde sind dann keine Fehler mehr. Stufen von 0,6 bis etwa 2,8 m werden kletterbar, das betrifft Teile von C, E, I und Kaikanten.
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
| Q-KL1 | GTA SA Quelltext, Lesekopie: `TaskSimpleClimb.cpp`, `TaskSimpleClimb_models.h` | Prüfgitter vor der Figur; Kletterhöhe etwa 2,8 m aus dem Stand und 3,2 m aus dem Sprung (korrigiert 02:34); Hängen, Hochziehen, Drüber; Platz oben prüfen | Größenordnungen, keine Code-Übernahme; Figurwerte offen |
| Q-KL2 | GTA SA Originaldaten `surfinfo.dat` (nur gelesen) | 179 Untergründe, 13 nicht kletterbar; Steilhang ohne Hochrennen; Spalte „nicht sprinten“ | eigene kurze Tabelle statt 179 Arten |
| Q-KL3 | [Game Developer: Dying Light Natural Movement](https://www.gamedeveloper.com/design/game-design-deep-dive-i-dying-light-i-s-natural-movement-system), [TechRadar: 50.000 Griffe](https://techradar.com/features/dying-light-2s-head-programmer-replaced-50000-ledges-with-a-magical-one), [Game Developer: Dying Light 2 Parkour](https://www.gamedeveloper.com/programming/climbing-to-new-heights-with-dying-light-2-s-improved-parkour-system) | Kanten errechnen statt setzen; Stadtmaße an Figurmaße | – |
| Q-KL4 | [RPG Site: AC Shadows Parkour](https://www.rpgsite.net/news/16730-assassins-creed-shadows-parkour-detailed-by-ubisoft-in-new-system-overview), [GameSpot: AC Unity Parkour](https://www.gamespot.com/articles/assassins-creed-unity-completely-rebuilds-the-seri/1100-6421616/) | Parkour runter, sicher fallen lassen, Sperrflächen lenken Wege, laut und leise | – |
| Q-KL5 | [Zelda Wiki: Climbing](https://zelda.fandom.com/wiki/Climbing), [Zelda Dungeon: warum Klettern und Gleiter](https://www.zeldadungeon.net/?p=126509) | Ausdauer als Grenze, Fluss ohne Stopp | offen |
| Q-KL6 | [EA: Runner's Vision](https://www.ea.com/news/runners-vision-in-mirrors-edge-catalyst) | Wegweiser in drei Stufen; Wege aus Testläufen | offen |
| Q-KL7 | [Aftermath: Jusant](https://aftermath.site/indie-game-jusant-gets-rock-climbing-right/), [Kotaku: fünf Wege](https://kotaku.com/five-ways-we-can-improve-climbing-in-video-games-1689757283) | kleine klare Strafe; Animation und Können | – |
| Q-KL8 | [GDC 2024: Spider-Man 2 Traversal](https://schedule.gdconf.com/session/higher-faster-farther-evolving-traversal-in-marvels-spider-man-2/900249) | bei mehr Tempo alles nachziehen | – |
| – | zaeune-durchgaenge 7.5, re3-Studie 3/24/34, weltaufbau 5 | Klettern als Voreinstellung; Kollision in mehreren Durchgängen; Untergrund-Tabelle; Fallen als eigene Mechanik | – |

## Annahmen

- **A1:** Die Kletterhöhen von San Andreas (2,8 m und 3,2 m) passen zu unserer Figur von etwa 1,8 m. Zu prüfen an der Figurgröße im Motor.
- **A2:** Unsere Stadt hat genug Kanten unter 3,2 m: Mauern, Zäune, Container, Vordächer. Zu messen mit einem Prüfer „Kantenhöhen“ über die Karte, bevor die Regel gebaut wird.
- **A3:** Ein Prüfgitter je Schritt ist im Browser schnell genug. Zu messen; Dying Light brauchte dafür bessere Hardware, wir prüfen nur die Felder direkt vor der Figur.
- **A4:** Die Webquellen geben Prinzipien, keine Zahlen, außer San Andreas. Zahlen kommen nur aus dem SA-Quelltext und den Originaldaten.
- **A5:** Der Lesestand für Kollision allgemein in GTA 3 und SA bleibt „Überblick“. Gelesen im Wortlaut ist nur das Klettern in SA. Vor dem Bau wird noch die Fall- und Landelogik gelesen.

## 4. Entschieden (14.11.2026, 02:21)
- 02:14: Kletterbar ist, was man in echt klettern könnte. Grenze über Figurwerte wie San Andreas. Kein Wegweiser vorerst.
- 02:20: Stangen, Laternen, Regenrinnen als zweite Stufe. Figurwerte werden von Essen, Sport und Ware beeinflusst (eigenes System „Körper“); die Bewegungsregel liest sie nur.
- 02:24: **Alle Figuren nach derselben Regel.** Passanten, Polizei und Gegner klettern nach ihren Werten: Fitte hoch und schnell, Ungesunde und Übergewichtige begrenzt (niedrigere Kanten, langsamer), nicht gar nicht (Nachtrag 02:25). Daraus folgt dynamisches Entkommen: Wer über die Mauer kommt, hängt Verfolger ab, die außen herum müssen. Dafür braucht die Wegesuche der Figuren Kletterkanten als Verbindungen mit Höhe, die jede Figur nach ihren Werten nehmen kann oder nicht (wie Dying Light: Gegner mussten klettern lernen, Q-KL3). In San Andreas zählen die Werte nur beim Spieler – hier weichen wir bewusst ab.

## 5. Fallen, Landen, Figurwerte (14.11.2026, 02:34 – im Wortlaut gelesen)

Gelesen: SA `TaskSimpleJump.cpp`, `TaskSimpleInAir.cpp`, `TaskComplexInAirAndLand.cpp`, `TaskSimpleClimb.cpp` (nochmals genau), `Stats.cpp`, `Ped.cpp` (Masse), `Timer.h`; GTA 3/VC `Ped.cpp` (Sturzschaden); Originaldaten SA `ar_stats.dat`, `statdisp.dat`, `shopping.dat` (nur gelesen). Umrechnung: SA rechnet in Schritten zu 1/50 s; Schwerkraft 0,008 je Schritt² = **20 m/s²** (doppelt so stark wie echt), Figur 70 kg.

**Korrektur der Kletterhöhe (vorher zu schnell gelesen):**
- Die Prüfkugeln zählen ab der Stelle, an der die Figur gerade ist. Beim Spieler startet Klettern **aus dem Sprung**: Er springt (Absprung 6,1 m/s, Scheitel 0,92 m), und während er steigt, prüft das Gitter. Zählen dürfen dann nur Kugeln bis 1,9 m → Kante bis etwa **3,2 m** über dem Boden.
- **Aus dem Stand** (Begleiter der eigenen Gang, aus dem Wasser): Kugeln bis 2,4 m → Kante bis etwa **2,8 m**.
- **Zu hoch:** Trifft die Reihe in 2,9 m Höhe direkt vor der Figur, geht die Wand weiter – dann kein Klettern.
- **Fett/Muskel:** Ab Stufe 1 fällt eine Reihe weg (etwa −0,5 m), ab Stufe 2 aus dem Stand noch eine. Dazu wird der Sprung des Spielers mit einem Faktor aus Fett und Muskel kürzer (die Zahl steht in einer Funktion, die noch nicht offengelegt ist – nicht gelesen).
- **Hängen oder gleich hoch:** Liegt die Kante weniger als 1,1 m über der Figur (aus dem Sprung) bzw. 1,4 m (aus dem Stand), zieht sie sich gleich hoch; sonst hängt sie erst.
- **Passanten:** Absprung nur 3,2 m/s (Scheitel 0,26 m). Klettern können in SA nur Begleiter der eigenen Gang, wenn das Skript es erlaubt; Fett und Muskel zählen nur beim Spieler.

**Fallen und Landen (SA):**
- Ab 5 m/s Fallgeschwindigkeit (etwa 0,6 m Fall) spielt die Fall-Bewegung.
- War man schneller als 20 m/s (etwa 10 m Fall), fällt man um und liegt 0,7 s; sonst landet man auf den Füßen (beim Rennen mit Abrollen).
- **Landen macht Lärm:** Andere Figuren hören es im Umkreis von 55 m (umfallen: 60 m; mit Sturmhaube 70/75 m). Das ist für Verfolgung und Verstecken wichtig.

**Sturzschaden (Vice City, im Quelltext von GTA 3 als Variante enthalten; in SA noch nicht offengelegt):**
- Schaden ab 12,5 m/s Aufprall (bei 20 m/s² etwa 3,9 m Fall). Darüber wächst er gleichmäßig mit der Aufprallgeschwindigkeit: etwa 10 m Fall → 22 von 100, 20 m → 47, 40 m → 82. Dazu Schaden bei seitlichem Aufprall über 16,5 m/s.
- In GTA 3 selbst wächst der Schaden mit der vierten Potenz der Geschwindigkeit: bis 4 m fast nichts, 15 m etwa 22, 30 m etwa 84.

**Figurwerte (SA-Originaldaten):**
- Fett, Muskel und Ausdauer laufen von 0 bis 1000. Anzeige-Stufen beim Fett ab 250, 400, 600, 800, 950.
- **Essen** (`shopping.dat`): klein, mittel, groß = 20, 40, 70 „Kalorien“; das gesunde Gericht gibt stattdessen 40 Gesundheit. Kalorien gehen in die Energie; fällt die Energie unter 0, schmilzt Fett (−23).
- **Sport** (`ar_stats.dat`): Fett −15 und Muskel −15 je Abbau-Schritt, Abstände 150 s; Muskel +10 je Trainingseinheit; Sprint-, Rad- und Schwimm-Ausdauer wachsen mit der Zeit, in der man es tut (Takt 5–15 je Sekunde, Stufen alle 180–300 s).
- Wie die Werte genau in die Kletter- und Sprungfaktoren umgerechnet werden, steht in nicht offengelegten Funktionen – **nicht gelesen**; wir setzen eigene Werte (Entwurf).

**Für uns heute:** Unser Sprung hat 3,6 m/s bei Schwerkraft 11 m/s² → Scheitel 0,59 m (SA: 0,92 m bei doppelter Schwerkraft – schneller und knackiger). Das wird im Entwurf entschieden, nicht nebenbei geändert (F8).
