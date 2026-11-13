# THE BLOCK — Arbeitsstand und Änderungen

Diese Datei beschreibt, was an **THE BLOCK** gegenüber der Ursprungsfassung geändert wurde,
wo die Änderungen im Code sitzen und worauf man beim Weiterarbeiten achten muss.
Sie richtet sich an Menschen **und** an KI-Assistenten, die an dem Spiel weiterarbeiten.

---

## 1. Projektüberblick

| | |
|---|---|
| Was | Browser-Spiel, Top-down-Open-World im Stil von GTA 1/2, Graffiti-Thema, Optik „auf Karopapier gezeichnet" |
| Form | **eine einzige HTML-Datei**, alles inline: CSS, JavaScript, Bilddaten, Audio |
| Größe | ca. 1,59 MB, ~4.500 Zeilen |
| Sprache | Oberfläche und Code-Kommentare auf Deutsch |
| Veröffentlicht als | Artifact unter `https://claude.ai/artifact/HXgYjb2WVGj3WAJzUBe1Yv` |
| Herkunft | Kopie eines Artifacts eines anderen Kontos (`3a98a3f5-…`), das Original kann nicht überschrieben werden |

### Externe Abhängigkeiten

Nur Google Fonts (Caveat, Patrick Hand, Permanent Marker, Sedgwick Ave Display).
Sonst nichts — keine Bibliotheken, kein CDN, keine Netzwerkaufrufe zur Laufzeit.
Das ist Absicht: Veröffentlichte Artifacts blockieren fremde Hosts.

### Laufzeit-Fähigkeiten (Artifact-Runtime)

Deklariert sind `db`, `room`, `user`:

* `db` — Galerie für selbstgebaute Level, Profil, Spielstände
* `room` — Mehrspieler (bis 4 Leute, Presence-basiert, kein eigener Server)
* `user` — Identität für Spielstände

---

## 2. Arbeitsweise

Es gibt keinen Build-Schritt. Der Ablauf, der sich bewährt hat:

1. `index.html` lokal bearbeiten — bei größeren Eingriffen mit einem Python-Skript,
   das exakte Textstellen ersetzt und bei 0 oder >1 Treffern abbricht. Das verhindert
   stilles Danebengreifen in einer 1,6-MB-Datei.
2. Syntaxprüfung: Skriptblock herausziehen und `node --check` darauf laufen lassen.
3. Wo möglich, reine Logik headless testen (siehe unten).
4. Datei nach `/mnt/user-data/outputs/` kopieren und als Artifact veröffentlichen.

### Headless-Tests, die es schon gab

Nützlich, weil man im Container keinen Browser hat:

* **Stadtgenerator** — `genCity()` + `makeProps()` in Node laufen lassen (braucht Stubs für
  `GANGS`, `NONE`, `KULI` …). Liefert Objektzahlen, Flächenanteile, Verteilung über die
  Kartenviertel, Abstände zwischen Kiosken und Haltestellen.
* **Pfandverteilung** — mittlerer Abstand zur nächsten Flasche von zufälligen Gehwegpunkten.
* **Straßenmusik** — `Busk` mit Stubs für `$`, `Snd`, `Fx` instanziieren, Tastenkonflikte prüfen.
* **Audioanalyse** — mit `ffmpeg` + `numpy`: Onset-Erkennung, Tempo über Autokorrelation,
  Loop-Punkte auf Sample-Ebene.

---

## 3. Musik

Eingebettet ist ein Track (`Quintulpe.mp3`, 37,4 s, 160 kbit/s) als Base64-Konstante
`MUS_B64`, rund 1 MB Text.

**Wichtig:** Die Daten werden mit `atob()` direkt in einen `ArrayBuffer` geschrieben,
**nicht** per `fetch('data:…')`. Der fetch-Weg wurde von der Sicherheitsrichtlinie
veröffentlichter Seiten still blockiert — das war der Grund, warum anfangs gar keine
Musik zu hören war, obwohl die Effekte liefen.

### Analyse des Tracks

| Größe | Wert | Wie ermittelt |
|---|---|---|
| Tempo | exakt 90 BPM | Autokorrelation: Phrase = 8,000 s bei Korrelation 0,9995 |
| Intro | 0 bis 10,6905 s | Hüllkurve springt von 0,13 auf 0,44 (Kick) |
| Loop | 10,688 → 34,688 s | 24 s = 3 Phrasen, damit phasenbündig |

### Modul `Mus`

* Spielt über `AudioBufferSourceNode` mit `loopStart`/`loopEnd` → lückenloser Loop.
* Hängt an `Snd.master`, deshalb wirkt der vorhandene Ton-Schalter mit.
* `Snd.setStation` ist umwickelt: Autoradio blendet die Musik weg und wieder ein.
* Eigener Schalter „Musik: an/aus" im Titel- und Pausenmenü, gespeichert unter
  `localStorage['theblock.mus']`.
* Lautstärke 0,72. Start erst nach der ersten Eingabe (Autoplay-Regel der Browser).
* `Mus.menu()` setzt beim Rückkehr ins Menü auf 0 zurück, das Intro läuft also wieder.

---

## 4. Tag- und Nachtzyklus

* `DAYSECS = 600` → ein voller Tag dauert 10 echte Minuten, eine Stunde 25 Sekunden.
* `Game.clock` (0–24) läuft in `Game.step()` mit, Startzeit 8:30, wird im Spielstand gesichert.
* `dayPhase(h)` liefert `{n, w, col}`: Dunkelheit, warmer Anteil, Farbe des Warmtons.

| Zeit | Zustand |
|---|---|
| 21:30 – 04:30 | volle Nacht (n = 0,74) |
| 04:30 – 06:48 | Aufhellung, Morgenrot um 6:36 (w = 0,50) |
| 06:48 – 18:30 | Tag (n = 0) |
| 18:30 – 21:30 | Abblendung, Abendrot um 19:24 (w = 0,62, rötlicher) |

### `Render.nightPass()`

Reihenfolge pro Bild: Szene → Warmton (`multiply`) → Dunkelheit (`multiply`, `#2b3a72`)
→ Lichter (`lighter`). Durch `multiply` bleiben Bleistiftlinien sichtbar, das Papier wird
gedämpft statt zugedeckt.

Lichtquellen nachts:

* **Straßenlaternen** — Lichtkegel vom Lampenkopf in Straßenrichtung (Verlauf über
  `createLinearGradient`), dazu eine Lichtpfütze darunter und ein schwächerer Fleck am Ende.
* **Feuertonnen** — oranger Schein, flackert im Takt der Flamme.
* **Leuchtreklame, Imbissstände, Lampions**.
* **Fenster** — etwa jedes vierte Hausfeld, deterministisch über einen Hash aus `x`/`y`,
  einzelne gehen zeitweise aus.
* **Autoscheinwerfer** bei fahrenden Wagen.

Die Glühsprites kommen aus `Render.glowTex(col)` und werden pro Farbe einmal gebaut.

### Uhr im HUD

`#phone` — ein 90er-Jahre-Handy oben rechts mit Antenne, Tastenfeld und grünem LCD.
Zeigt Uhrzeit und Tagesabschnitt, nachts leuchtet das Display (`#phone.nacht`).
Die Geldanzeige `#stats` ist darunter gerutscht.

---

## 5. Welt und Objekte

### Stadtgenerator (`genCity`)

Karte 400 × 400 Felder. Neu hinzugekommen sind zwei Blockarten:

* **`FILL.hof`** — Blockrandbebauung: Häuser außen, `T.HOF` innen, Toreinfahrt zur Straße,
  manchmal ein zweiter Durchgang. Erzeugt rund 32 Hinterhöfe pro Stadt.
* **`FILL.asia`** — Imbissmeile: enge Gasse zwischen zwei Häuserzeilen.

Neu ist außerdem **`L.zones`**: eine Liste `{k, x0, y0, x1, y1}` mit `hof`, `asia`, `park`.
`makeProps` liest sie, um Stände nur in der Imbissgasse zu setzen.
Achtung: `L.zones` entsteht nur in `genCity`, Level aus Level-Codes haben sie nicht —
überall mit `L.zones || []` absichern.

### Objektplatzierung (`makeProps`) — komplett neu geschrieben

Vorher wurde pro Feld gewürfelt, Ergebnis war Sperrmüll quer über alle offenen Flächen.
Jetzt entscheidet der Ort. Ein `taken`-Set sorgt dafür, dass jedes Feld höchstens ein Objekt trägt.

| Regel | Was dort steht |
|---|---|
| Gehweg an der Fahrbahn, alle 9 Felder | Laterne |
| dazwischen, nur jedes 3. Feld | Bank, Mülleimer, Briefkasten, Parkuhr, Poller, Schild, Fahrradständer, Pflanzkübel, Wartehäuschen, Litfaßsäule, Zeitungsbox, Stromkasten, Bake, Scherben |
| an Hauswänden (Gehweg oder Hof) | Mülltonnen, Container, Müllsäcke, Leuchtreklame |
| Hinterhof an der Wand | Container, Feuertonne, Sofa, Matratze, Reifenstapel, Palette, Einkaufswagen |
| Hofmitte | Pfützen, Paletten, Reifen, Müll |
| Fahrbahn, Raster `(x*7+y*13)%11` | Gullydeckel am Rinnstein |
| Fahrbahnrand, Läufe von 4 Feldern | Parkbuchten plus Parkschild |
| Kreuzungsecken | Ampeln |
| Imbissmeile | Imbissstände, Lampionschnüre, Tischgruppen |
| Gehweg am Haus, selten | Café-Tischgruppen |
| Grünfläche | Blumenbeete, Basketballkörbe, Denkmäler |
| freie Grünmitte, Abstand ≥ 26 | Springbrunnen mit Fontäne |

Messwert in der Teststadt: rund 15.000 Objekte, knapp 10 % der Fläche.

`PSC` ist eine Skalentabelle pro Sorte. Kleinkram wird mit Faktor 1,45 gezeichnet,
sperrige Sachen mit 1, Ampeln mit 2,1. Die Strichstärke skaliert gegen, damit Tuschelinien gleich dünn bleiben.

### Trampelpfade

`pnoise(x,y)` (bilineares Hash-Rauschen) und `isPath(x,y)`: wo der Betrag unter 0,06 liegt,
zeichnet `baseTile` einen sandigen Pfad. Weil das Rauschen stetig ist, laufen die Pfade über
Kachelgrenzen hinweg durch. Deckt etwa 10 % der Grünflächen ab.

### Gehwege, Einfahrten, Parkflächen

In `baseTile`: Plattenfugen auf `T.WALK`, dunkle Bordkante plus helle Rinne zur Fahrbahn,
abgesenkte und gepflasterte Einfahrt dort, wo `T.HOF` an die Straße stößt, aufgemalte
Stellplätze im Hof.

---

## 6. Spielmechanik

### Leben, Sprint, Sitzen

* Leben von 3 auf **6** (auch der Standard beim Laden alter Stände).
* **Sprint** auf Umschalt: Tempo × 1,6, Puste `Game.stam` reicht gut 3 s und füllt sich in
  rund 5 s. Anzeige `#hSprint`. Im Wasser kein Sprint.
* **Bank**: `Game.benchNear()` findet freie Bänke, `sitDown`/`standUp`. Im Sitzen füllt sich
  die Puste doppelt so schnell und die Gesundheit kriecht hoch. Belegte Bänke (mit Schläfer)
  sind ausgeschlossen. Aufstehen beim Einsteigen und beim Tod wird erzwungen.

### Pfandflaschen

* `Game.scatterPfand()` verteilt Flaschen über die **ganze** Karte.
  *Stolperfalle, die wir hatten:* Eine Obergrenze in beiden Schleifen hatte das Kontingent
  schon in den obersten 15 Zeilen aufgebraucht — alle Flaschen lagen am oberen Kartenrand.
  Jetzt ohne Deckel, Wahrscheinlichkeit je Untergrund (Hof 5,5 %, Gehweg 1,6 %, Grün 0,8 %,
  Straße 0,4 %), dazu 1–3 Flaschen an fast jedem zweiten Container, Mülleimer, Bank,
  Sofa, Wartehäuschen, Müllsack und Imbissstand.
  Messwert: **4.742 Stück**, nächste im Schnitt 3,3 Felder entfernt, gleichmäßig über alle
  vier Kartenviertel.
* Eigene Zeichnung statt des weißen Fundstück-Kärtchens: grünes Glas mit Etikett und Hals,
  grüner Ring, der nur in 6 Feldern Umkreis aufleuchtet.
* **Einsammeln ohne Drübergehen**: ab ~1,9 Feldern (im Auto 2,2) fliegt die Flasche zum
  Spieler. Rückmeldung: grüne „+1", Glassplitter, Klirren, Zähler zuckt.
* Zähler `#hPfand` links oben, dauerhaft sichtbar, solange man zu Fuß ist.
* Als Waffe: `WEAPONS.flasche`, Nahkampf, 26 Schaden, `breaks: true` → jeder Treffer
  verbraucht eine Flasche.

### Penner und Gitarre

* `Game.pennerNear()` findet Schläfer auf Bänken (`q.sleep`, etwa jede dritte Bank).
* `Game.givePfand(q)`: drei Flaschen abgeben → zufällig Geld (120–600), eine Waffe mit
  Munition, oder eine **Gitarre** (wenn noch keine vorhanden).
* **Straßenmusik** (`Busk`): Mit der Gitarre in der Hand erscheint `#busk` mit fünf
  Buchstaben, der vordere ist hervorgehoben. Richtige Taste → nächster Ton einer
  32-Noten-Melodie (`BUSK_TUNE`, G-Dur, Grundton 196 Hz). Falsche Taste → schiefer Ton,
  Kombo zurück. Bezahlt wird nach Publikum im Umkreis von 6,5 Feldern, Kombo erhöht den Satz,
  alle 16 Töne Applaus.
  Tastensatz `BUSK_KEYS = 'HJKLUIOBNV'` — bewusst ohne W A S D E F Q C X M R P T G Y,
  damit nichts doppelt belegt ist.

### Kiosk, Zeitungen, Schlüssel der Stadt

* Neuer Ladentyp `SHOPS.bude`, **10 Stück** über die Karte, mindestens 78 Felder auseinander,
  jeder an einer Hauswand, zu Fuß bedienbar.
* Sortiment: Kippen (80 — `Game.kippe = 120` s, Puste füllt sich doppelt so schnell und hält
  länger), Flachmann (150 — 30 Gesundheit), Sprühdosen (200), Zeitung (350).
* `ZEITUNGEN` — zehn Titel, jeder Kiosk führt genau einen (`shop.n`).
  `Game.papers` sammelt die Indizes, `Game.buyPaper(i)` prüft auf Vollständigkeit.
* Alle zehn → `Game.cityKey = true`, Konfetti und ein eigenes Fenster.
  **Noch ohne Funktion** — bewusst offen gelassen.

### Bus-Schnellreise

* **12 Haltestellen**, benannt nach dem Viertel, in dem sie stehen (`World.blocks.list[i].name`).
* E an der Haltestelle öffnet `UI.bus(stop)`: alle anderen Stationen nach Entfernung sortiert,
  Preis `40 + 7 × Entfernung` (in der Teststadt 640 bis 1.832).
* Mit Fahndung keine Fahrt. `Game.rideBus()` blendet den Vorhang ein, versetzt den Spieler,
  leert Autos und Fußgänger und baut die Umgebung neu auf.
* Symbole auf Radar und großer Karte, dort mit Namen und eigenem Filter-Chip.

### Markierung (Ping)

* Taste **T** setzt an der Cursorposition eine Markierung, `PING_LIFE = 9` Sekunden.
* Dreifach sichtbar: pulsierender Ring mit Pfeil in der Welt, Ring auf Radar und Karte,
  und ein Pfeil am Bildschirmrand, wenn sie außerhalb des Sichtfelds liegt.
* Mehrspieler: Gast → Gastgeber über `Net.act('g', v)` mit `v = round(x*4)*4096 + round(y*4)`,
  Gastgeber verteilt über `Net.ev('g', x, y, team)`. Farbe = Crew-Farbe des Setzenden.

### Inventar und Waffenrad

* **Q** öffnet den Beutel (`UI.bag()`): drei Spalten — In der Hand (Waffen mit Munition,
  ausgerüstete hervorgehoben), Gesammelt (Pfand, Gitarre, Farbe, Kautionsscheine, Platten,
  Zeitungen, Schlüssel, Jacke), Stand (Blöcke, Kombo, Fahndung, Respekt, Uhrzeit).
* **Rechte Maustaste halten** öffnet `Wheel`: bis zu 8 Plätze, nur vorhandene Waffen,
  jede mit ihrer Handzeichnung. Ziehen rastet ein, Loslassen rüstet aus, Mitte bricht ab.
  Das Rad sitzt **fest in der Bildmitte**; der Radius wächst mit der Anzahl der Plätze
  (118 bis 210 px), sonst überlappen die Kärtchen.
* Dadurch verschoben: Waffenwechsel rückwärts von Q auf **Y**, freies Sprühen nur noch **X**.

### Ziellinie

Dreifach gezogener Strich vom Avatar zum Cursor: breite papierfarbene Unterlage, Farbe,
feine Tuschekante. Länge endet an der Waffenreichweite (`speed × life`, Nahkampf `range`,
Dose 4). Jenseits davon rot und nur noch als Punktstrich. Fadenkreuz öffnet sich mit
Streuung und Entfernung.

---

## 7. Verkehr und NPCs

### Autos

* Kräftigere Lackierung: Grundton flächig unterlegt, dichtere und deckendere Buntstift-Schraffur
  (`scrib` mit `gap 4.5`, `alpha .78`), breitere Palette `CARPAL`.
* **Streifenwagen**: weiß mit kräftig blauen Partien vorn, hinten und an den Flanken,
  Schriftzug POLIZEI, Leuchtenbrücke auf dem Dach mit zwei roten Lampen, die bei der
  Verfolgung abwechselnd blitzen und nachts rot strahlen.
* **Tempo differenziert** (`top` / `acc`):

| Fahrzeug | vorher | jetzt |
|---|---|---|
| Rostlaube | 9 | 7 |
| Kiste | 10,6 | 9,4 |
| Bus / Betonlaster | 8 | 6,2 / 6 |
| Streifenwagen | 12,8 | **9,2** (acc 10,5 → 6,6) |
| Turbo GT | 15 | 16,5 |
| Crew-Wagen | 11,6–13,4 | 10,8–14,2 |

### Festhängende Fußgänger

Zwei Ursachen, beide behoben:

1. Beim Herausschieben aus einem Auto wurde immer nur die kürzeste Achse genommen —
   zwischen zwei Wagen sprangen Leute hin und her. Jetzt kommt ein kleiner Schubs
   längs des Autos dazu.
2. Neu: `unstickPeds(dt)` misst jede Sekunde die zurückgelegte Strecke. Wer sich kaum
   bewegt oder in einem Auto steht, bekommt erst ein neues Ziel, beim zweiten Mal setzt
   ihn `freePed(p)` auf das nächste freie Feld außerhalb aller Autos.

### Nachtbevölkerung

In `populate()`: Passanten −55 %, Verkehr −30 % bei voller Nacht. Dafür wird aus einem
Passanten mit wachsender Wahrscheinlichkeit ein Crew-Mitglied (`spawnGang`), meist von der
Crew, der der Block gehört. Auch der Anteil an Gang-Autos im Verkehr steigt.

---

## 8. Tastenbelegung (Stand jetzt)

| Taste | Wirkung |
|---|---|
| W A S D | Laufen |
| Umschalt | Sprinten |
| Maus / Strg / Leertaste | Zielen und schießen |
| Rechte Maustaste (halten) | Waffenrad |
| C / Y / 1–9 | Waffe wechseln vor / zurück / direkt |
| Q | Beutel |
| E, F | Aktion: Einsteigen, Telefon, Laden, Tag, Bank, Pfand abgeben, Bus |
| X | Freies Sprühen |
| T | Markierung setzen |
| G | Crew rufen oder entlassen |
| M / Esc, P | Karte / Pause |
| R, H | Radio, Hupe |
| H J K L U I O B N V | Straßenmusik mit der Gitarre |

---

## 9. Offene Punkte

### Als Nächstes geplant: drei Inseln

Ausdrücklich noch **nicht** umgesetzt, weil es ein Umbau des Stadtgenerators ist und
Fahrspuren, Blockbesitz, Crew-Gebiete, Telefone, Missionsziele und das Nachladen der
Umgebung daran hängen. Der Plan:

* Insel 1: Kleinstadt und kleiner Wald (Startgebiet)
* Insel 2: Flughafen und Industriegebiet, über eine **Eisenbahn** mit Insel 1 verbunden;
  der Bereich am Bahnhof ist anfangs gesperrt und wird freigeschaltet
* Insel 3: große verwinkelte Stadt mit Park, Wiesen und Wegen, **nur per Flugzeug** erreichbar
* Das bestehende Bussystem ist als Grundgerüst für die Reise zwischen den Inseln gedacht

### Kleinere offene Enden

* Der **Schlüssel der Stadt** hat noch keine Wirkung.
* Für **Sprint** und **Markierung** fehlen Schaltflächen in der Touch-Steuerung.
* Die Verteilung der Kioske über die Kartenviertel ist ungleich (zuletzt 1 / 2 / 2 / 5),
  weil die Abstandsregel in mehreren Durchläufen gelockert wird.
* Spielstände liegen pro Artifact im Browser — eine neu veröffentlichte Kopie startet leer.

---

## 10. Fallstricke für die nächste Person

* **Kein `fetch` auf `data:`-URLs.** Wird in veröffentlichten Artifacts blockiert, und zwar
  still. `atob()` nehmen.
* **Keine Obergrenze innerhalb verschachtelter Schleifen**, die über die Karte laufen —
  sonst landet alles in der oberen linken Ecke (siehe Pfandflaschen).
* **Tastenkonflikte prüfen**, bevor neue Buchstaben belegt werden. Die Liste oben ist der Stand.
* **Schriftgrößen unter 1 px** in Weltkoordinaten sind heikel: Scheitert der Parser,
  zeichnet die Leinwand mit 10 px Standardgröße, und das sind dann 10 Weltfelder.
  Lieber Striche zeichnen.
* **`g.restore()` nicht vergessen** in den Objektzeichnungen — der Zustand wirkt sonst
  auf alle folgenden Objekte.
* **`PSC`-Eintrag ergänzen**, wenn eine neue Objektsorte in Originalgröße gezeichnet ist,
  sonst wird sie um 45 % vergrößert.
* **Neue Objektsorten** brauchen außerdem einen Eintrag in der Bremswirkungstabelle in
  `stepProps` (sonst `NaN` in der Fahrzeuggeschwindigkeit) oder müssen in der
  Unzerstörbar-Liste stehen.
