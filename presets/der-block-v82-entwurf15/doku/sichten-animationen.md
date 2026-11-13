# THE BLOCK – Sichten, Figuren und Bewegungen (Entwurf 1, 12.11.2026, 5:16)

> **Stand 12.11., 17:45:** Die Probe hat für **Weg A (Figur aus Teilen mit Gelenken)** entschieden (Rückmeldung 16:39: „viel besser, das sieht schon nach Animation aus“). Verfahren und Grenzen: `bildpipeline.md` Abschnitt 3; Weg B (Einzelbilder) bleibt nur für Dinge, die gezeichnet sein sollen (z. B. Kippe und Asche in der Ego-Sicht). Die Figuren ruhen seit 17:27.

Auftrag des Projektinhabers (5:01, 5:16): die Figuren-Design-Frage klären, Ego, Third Person und die Sicht von oben besprechen und entwerfen, dazu die Bewegungen. Richtung: **„eine Mischung aus GTA 2 und GTA 3 mit unserer Ego-Perspektive wäre perfekt.“** Dazu 4:51: **„basic animations für fast alles, zumindest ein paar Frames“** und 5:14: Gelenk-Figur und Einzelbilder **„müssen wir beides ausprobieren“**.

Alles hier ist Vorschlag von Claude, bis der Projektinhaber es abnimmt. Gebaut und generiert ist nichts davon. Gehört zu `the-block-bildplan.md` (Liste aller Bilder), `the-block-figuren.md`, `the-block-stil.md`, `the-block-gesamtplan.md` (Phase 2).

## 1. Quellen-Abgleich

| Quelle | Was sie hergibt | Stand |
|---|---|---|
| GTA-2-Studie (Nachbau des Codes) | Kamera senkrecht von oben mit echter Perspektive; zu Fuß etwa 7 Blöcke über der Straße, beim Fahren höher (bis 14) und mit Blick voraus; etwa 8 Blöcke Boden in der Breite | benutzt (Abschnitt 2) |
| GTA 3, Kamera-Code (nachgebauter Quelltext, gelesen 12.11., 5:40: `Cam.cpp`, `Camera.cpp`, `Camera.h`) | Verfolgerkamera zu Fuß und im Auto, Draufsicht zu Fuß und im Auto, Blickwinkel | **benutzt, Werte in Abschnitt 2a** |
| GTA Chinatown Wars (PSP-ISO, gelesen 12.11., 5:40, nur gelesen) | Sicht von oben in 3D mit Kontur-Look | **Kamera und Animationen nicht lesbar:** Die Daten liegen in zwei Archiven (GAME.PAK, ROM.WAD); 7.391 gepackte Stücke lassen sich entpacken (418 MB), sind aber Binärdaten ohne lesbare Tabellen. Lesbar sind nur Namen (106 Fahrzeuge, 1 Figur). Die Kamera steckt im Programm, das verschlüsselt ist. Ersatz: Bildschirmfotos aus dem laufenden Spiel ausmessen (Register Z-CTW, offen) |
| Methode „Figur aus Teilen mit Gelenken“ (Hinweis 5:09) | eine Zeichnung je Ansicht, Bewegungen einmal für alle; messbare Fehler (rutschende Füße) | als Weg A in der Probe |
| Eigener Bestand | Ego-Hände (gültige Stilvorlage), Papierfiguren mit drei Ansichten (V37), Stil-Leitbild | benutzt |

## 2. Die drei Sichten: eine Stadt, drei Kameras

Alle drei zeigen dieselbe 3D-Stadt (entschieden). Umschalten jederzeit.

| | Von oben (wie GTA 2) | Third Person (wie GTA 3) | Ego (unsere) |
|---|---|---|---|
| Kamera | senkrecht nach unten, echte Perspektive: Häuser kippen von der Bildmitte weg, man sieht die Wand zur Mitte hin | hinter und über der Figur, Blick leicht nach unten; frei drehbar | Augenhöhe 1,7 m |
| Höhe und Abstand | zu Fuß tief, im Auto steigt sie mit dem Tempo und schaut voraus; Regler für die Höhe (entschieden); Werte siehe 2a | drei Stufen wie GTA 3 (nah, mittel, weit), Werte siehe 2a | – |
| Stärke | Überblick, Fahren, Schießereien, Verfolgung | Figur und Kleidung sehen, Stadt als Kulisse, Nahkampf | Läden, Innenräume, Details, Hände |
| Figuren | Papierfigur, zur Kamera gekippt (wie eine aufgestellte Pappfigur aus der Vogelschau), mit Schatten | Papierfigur aufrecht, dreht sich nach Blickwinkel | Papierfiguren der anderen; eigene Hände als Bilder |
| Eigene Figur | sichtbar | sichtbar von hinten | nur Hände |
| Sichtweite | klein (eigene Straße, gewollt) | groß: lange Achsen, Skyline | groß |
| Leistung | leicht | schwerer (viele Fassaden) | am schwersten bei Blick von oben am Hang |

## 2a. Kamerawerte aus GTA 3 (abgelesen aus dem nachgebauten Quelltext)

| Kamera | Wert in GTA 3 | Für uns |
|---|---|---|
| Blickwinkel | 70° (in einer Vorabfassung 80°) | 70° für Third Person |
| Hinter der Figur, Abstand | drei Stufen, Bodenabstand 2,1 m · 3,3 m · 4,7 m (Grundabstand 1,85 m plus Zoom 0,25 · 1,5 · 2,9 m) | gleiche drei Stufen, umschaltbar |
| Hinter der Figur, Höhe | je weiter weg, desto höher: etwa −0,2 m · +0,2 m · +0,6 m gegenüber dem Zielpunkt an der Figur | übernehmen |
| Hinter der Figur, Verhalten | Kamera hängt „an der Schnur“ (fester Abstand, läuft nach); weicht Häusern seitlich aus (etwa 25°, in engen Lagen 50°); steigt weich, wenn ein Auto oder eine Figur dazwischen ist | übernehmen |
| Hinter dem Auto, Abstand | Diagonale des Wagens + 0,1 m + Zoom (0,05 · 1,9 · 3,9 m); nie näher als 0,6 × Diagonale (höchstens 3,5 m) | übernehmen; größere Wagen haben damit von selbst mehr Abstand |
| Hinter dem Auto, Ziel | Dachhöhe des Wagens minus 0,1 m | übernehmen |
| Von oben zu Fuß | 9 m über der Figur; je nach Tempo +2,5 · +4,5 · +7 m; beim Zielen auf etwas Fernes höher (Entfernung ÷ 22 × 37 m); Sichtweite 200 m | als Startwert für unsere Sicht von oben |
| Von oben im Auto | 24 m im Stand bis 56 m bei voller Fahrt ((40 × Tempo + 30) × 0,8); schaut bis 18 m × Tempo voraus; hält 3 m Abstand zu Dächern und Brücken darüber | übernehmen, mit unserem Regler |
| Ego im Auto | eigene Zoom-Stufe (Abstand 0) | haben wir |

GTA 2 (Studie): Kamera senkrecht mit echter Perspektive, zu Fuß etwa 7 Blöcke hoch, beim Fahren bis 14. GTA 3 hängt in seiner Draufsicht also niedriger zu Fuß (9 bis 16 m) und höher im Auto. **Mischung für uns:** Perspektive und Kippen der Häuser wie GTA 2, Höhen und Vorausschau wie GTA 3.

**Entschieden 12.11., 5:33:** „Spiel darf von selbst wechseln, sonst free choice.“ Das Spiel wechselt die Sicht, wo es passt (Vorschlag: beim Einsteigen nach oben, beim Betreten eines Ladens oder Innenraums in die Ego-Sicht, danach zurück zur vorigen); der Spieler kann jederzeit selbst umschalten und seine Wahl gilt, bis der nächste Anlass kommt.

**Offene Punkte zu den Sichten (Entscheidung des Projektinhabers):**
1. Erledigt (5:33): Das Spiel darf von selbst wechseln, sonst freie Wahl. Offen bleibt nur, bei welchen Anlässen genau.
2. Von oben: Papierfigur gekippt (wie im alten Spiel) oder eine echte vierte Ansicht „von oben“ (Kopf und Schultern wie GTA 2)? Beides kommt in die Probe.

## 3. Die Figur in drei Sichten

- **Ansichten:** Heute drei (vorn, Seite, hinten; die Seite gespiegelt ergibt vier Richtungen). Für Third Person, wo man lange um Figuren herumläuft, sind fünf besser (dazu schräg vorn und schräg hinten, gespiegelt acht Richtungen). Die Probe zeigt, ob drei reichen.
- **Größe:** 1,8 m; Bild 64 Bildpunkte je Meter wie die Fassaden (Architektur 1), also etwa 115 × 230 Bildpunkte je Ansicht in der nahen Stufe.
- **Drei Stufen wie überall:** nah mit allen Bewegungen; mittel nur gehen, stehen, rennen; fern ein Standbild mit zwei Schritten.
- **Erkennbar im Auto** (entschieden): Kopf und Schultern der Figur sitzen als kleines Bild hinter der Scheibe.

**Die Figuren-Design-Frage** (offen, drei Teile):
1. **Typen:** Welche Leute gibt es? Die Typenliste fehlt (Bevölkerungsplan Abschnitt 10). Vorschlag: Claude schreibt etwa 36 Typen aus Bevölkerungsplan und Belegung, der Projektinhaber streicht und ergänzt.
2. **Eigene Figur:** Der Figuren-Designer ist im alten Karikatur-Look. Wechselt er in den neuen Stil? Mit Gelenk-Figuren (Weg A) geht Kleidung tauschen fast von selbst.
3. **Wie weit überzeichnet:** Stil-Leitbild sagt „leicht überzeichnet, ausdrucksstarke Gesichter“. Der Stil-Anker Figur zeigt es in zwei Stärken zur Auswahl.

## 4. Bewegungen: zwei Wege, beide in die Probe

| | Weg A: Figur aus Teilen mit Gelenken | Weg B: Einzelbilder |
|---|---|---|
| Wie | je Ansicht ein Blatt mit Kopf, Rumpf, Ober- und Unterarmen, Händen, Ober- und Unterschenkeln, Füßen; der Motor bewegt die Teile | jedes Bewegungsbild wird gezeichnet |
| Bilder je Typ | 3 Blätter + 8 Sonderposen | 243 (81 Stellungen × 3 Ansichten) |
| Für 36 Typen | rund 400 Bilder | rund 8.700 Bilder |
| Bewegungen | einmal gebaut, gelten für alle | je Typ neu |
| Kleidung tauschen | ja | nein |
| Aussehen | sauberer, gleichmäßig; Gefahr: wirkt wie Hampelmann | handgemacht, unregelmäßig; Gefahr: Figur sieht von Bild zu Bild anders aus |
| Daumenkino-Look | durch Abspielen in 8 Schritten je Sekunde | von selbst |

**Abspieltempo für beide:** 8 Bilder je Sekunde (jede Stellung steht drei Bildschirmbilder lang), damit es nach Daumenkino aussieht. Schläge und Schüsse dürfen schneller sein.

**Bewegungen einer Figur** (24, mit 81 Stellungen je Ansicht; Liste mit Zahlen im Bildplan): stehen, gehen, rennen, umdrehen, reden, sitzen, rauchen/trinken/essen, telefonieren, tragen, schlagen/treten, getroffen werden, fallen/liegen/aufstehen, ziehen/zielen/schießen, werfen, ducken/fliehen, ein-/aussteigen, Rad fahren, sprühen, tanzen, Basketball, trainieren, durchwühlen/aufheben, betteln/sammeln, jubeln/gaffen.

**Erste Stufe** (was zuerst stehen muss): stehen, gehen, rennen, reden, schlagen, getroffen werden und fallen, einsteigen. Der Rest folgt mit den Systemen, die ihn brauchen.

## 5. Bewegung bei allem anderen

Drei Arten, damit „ein paar Frames für fast alles“ bezahlbar bleibt:

| Art | Was | Beispiele | Bilder |
|---|---|---|---|
| Motor bewegt | drehen, schieben, schwenken – ein Bild, vom Motor bewegt | Räder, Lenkrad, Kran, Uhrzeiger, Zug, Wolken, Fähre | 0 zusätzliche |
| Überlagerung | Licht und Zustand als eigene Ebene | Fenster nachts, Blinker, Bremslicht, Neon an/aus, Schaden, Flecken | 1–2 je Ding |
| Bildfolge | 2–4 gezeichnete Bilder | Tür auf/zu, Rauch, Fahne, Wasser, Flamme, Dampf am Stand, Baum im Wind, Ampel | 2–4 je Ding |

Je Art von Ding steht im Bildplan, was sich bewegt und wie viele Bilder es braucht (Spalte „Was sich bewegt“).

## 6. Plan für die Probe (noch nicht gestartet – erst nach OK)

**Ziel:** dieselbe Figur, dieselben Bewegungen, in allen drei Sichten, einmal als Gelenk-Figur und einmal aus Einzelbildern, nebeneinander zum Ansehen im Browser.

| | Vorschlag |
|---|---|
| Typ | ein Typ aus der Platte: junger Mann, Bomberjacke, Trainingshose, Turnschuhe (Platzhalter; der Projektinhaber darf einen anderen nennen) |
| Bewegungen | stehen (2 Bilder), gehen (6), schlagen (4) |
| Ansichten | vorn, Seite, hinten; dazu ein Versuch „von oben“ |
| Schritt 1 | **Stil-Anker Figur:** 1 Bild (die Figur in drei Ansichten auf einem Blatt). **Erzeugt 12.11., 5:35:** `art/probe/figur/anker_platte_01.webp` (Vorschau; Original-Link in `art/probe/figur/urls.json`). Stilvorlagen: drei eigene Bilder (Taxi-Rückbank, Knie, Faust). **Abgelehnt 5:47 („super generisch“).** Neuer Auftrag aus den Bausteinen in `the-block-prompts.md`, in zwei Stärken (deutlich, stark); wird erst nach Rückfrage erzeugt. |
| Schritt 2, Weg A | 3 Teileblätter (je Ansicht eins) + 1 Ansicht von oben = 4 Bilder |
| Schritt 2, Weg B | 12 Stellungen × 3 Ansichten = 36 Bilder (als Blätter mit je 6 Stellungen: 6 Blätter) |
| Dazu von Claude | Zuschnitt, Gelenke setzen, kleiner Betrachter mit drei Kameras, Messung (rutschende Füße, Sprünge zwischen Bildern) |
| Bilder insgesamt | 2 + 4 + 6 Blätter = **12 Aufträge an fal** (als Einzelbilder gezählt 42) |

**Kosten (Stand nach dem ersten Bild):** Weder Preisabfrage noch Kostenschätzung noch Kontostatus von fal nennen einen Betrag oder das Guthaben; auch nach dem ersten Bild kennt Claude den Preis nicht. Den Preis sieht der Projektinhaber im fal-Konto unter den letzten Anfragen. Frühere Angabe: Die Preisabfrage bei fal liefert für die in Frage kommenden Modelle nur „1 Dollar je Einheit“, ohne zu sagen, wie viele Einheiten ein Bild sind. Einen ehrlichen Betrag kann Claude deshalb nicht nennen. Vorschlag: Schritt 1 mit einem einzigen Bild beginnen, den Kontostand vorher und nachher ablesen, daraus den Preis je Bild nennen und für den Rest erneut fragen.

**Modell:** Für Figuren und Hände lief bisher `google/nano-banana-2.1/edit` mit Stilbildern gut; für Hauswände traf `openai/gpt-image-2.6/flare/edit` den Strich besser (Bauauftrag 5). Die Probe beginnt mit dem ersten.

## 7. Was der Projektinhaber entscheidet
1. Normalfall der Sicht und ob das Spiel von selbst wechselt (Abschnitt 2).
2. Typ für die Probe (oder Vorschlag übernehmen).
3. Start der Probe, Schritt 1 (ein Bild, dann Preis).
4. Typenliste: soll Claude den Vorschlag mit etwa 36 Typen schreiben?


## Nachtrag 12.11., 12:40 – Third Person wie im Western-Vorbild
Projektinhaber: „Third Person einfach wie bei Red Dead Redemption, auch im Stil der Hände.“ Kamera über der Schulter wie dort; die Figur gehört zur Nah-Welt (Stil der Hände, realistisch, Gesicht leicht übertrieben). Nur die Sicht von oben ist gemalt. Kamerawerte bleiben bis zur Probe die aus Abschnitt 2a.
