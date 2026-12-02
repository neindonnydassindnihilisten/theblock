# Bauzettel Verkehr, Spur B – Paket B1 „Befunde Verkehr“ (Fassung 3, 28.11.2026, 17:2x; Aufträge 2026-11-27-1655-, 2026-11-27-2049-, 2026-11-28-0158-, 2026-11-28-1335- und 2026-11-28-1619-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 und Antworten der Fragerunde (`ausbau-1127.md`; „verkehr.js ja, fahren.js nein“). Kern: `src/k3/verkehr.js`. Prüfung: `test/k3-verkehr-b1.cjs` (V1–V15, Fassung 4), Prüfnetze `test/k3-pruefnetz.cjs`, Gegenproben `test/k3-verkehr-b1-mutationen.cjs` (93). Probe: `dist/der-block-karte3-probe-b.html`.

B1 ist geteilt (Wahl W1 in `wahlen-b.md`): **B1a** Blase prüft den ganzen Wagen (Abschnitte 1–3) · **B1b** Linksabbieger und Heck langer Wagen (Abschnitt 4) · **B1c** lange Wagen an Ampeln (Abschnitt 5) · **B1d** Lkw und geparkte Wagen (Abschnitt 6) · **B1e** Behebung der Befunde des zweiten Prüfers B1b–B1d (Abschnitt 7). Quellen und Annahmen aller Teile stehen in den beiden Tabellen unten.

## 1. Verbindungsplan (B1a)
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Blase ↔ Sicht des Spielers (`k3sicht` des Motors, als `sichtbar` übergeben) | Uhr und Stufen (`verbindungen.md` 3: „Leute oder Autos entstehen, verschwinden oder springen im Bild“) | Ein Auto erscheint oder verschwindet, während Nase, Mitte **oder** Heck im Blick liegen | `k3-verkehr-b1` V1, V2, V4 mit eigener Sicht und eigener Lage; G4 der Gesamtprüfung |
| Verkehr Regel 18 („letzter Ausweg“) ↔ Sicht | dieselbe Frage | Ein hängendes Auto verschwindet mit einem Teil im Blick | V3 |
| Blase ↔ Kerne auf dem Verkehr (Bus, Bahn, Taxi, Lieferwagen) | `V.autos`, Feld `steht` (Schutz vor dem Aufräumen) | Die Blase räumt wegen der neuen Frage mehr oder weniger Kern-Wagen ab als bisher gewollt | Pflichtprüfungen `k3-oepnv`, `k3-strassenbahn`, `k3-taxi`, `k3-lieferwagen`, `k3-gesamt` vorher und nachher |
| Blase ↔ Belegung (Soll je Gegend) | `Blase.ziel` | Die Stadt wird leerer, weil weniger Stellen als „außer Sicht“ gelten | V4 Füllung (Ist unter Soll), `k3-blase` |

## 2. Was, was nicht, Grenzen, woran fertig
- **Was:** eine Hilfe im Verkehr „ganzer Wagen im Blick“ (Nase, Mitte, Heck) und ihre drei Aufrufe: Erzeugen (Blase), Entfernen (Blase), letzter Ausweg (Regel 18). Der Zähler `im_bild_erzeugt` der Blase misst mit derselben Frage statt mit festen 90 m.
- **Was nicht:** keine neue Spielregel; Abstände der Blase (110–230 m, 260 m, 120 m, 5 s), Regel 18 (45 s) und die Sicht des Motors bleiben. Kein Eingriff in `fahren.js`, Motor, Hauptspieldatei, übrige Kerne. Die Draufsicht mit großer Kamerahöhe (alles „im Blick“) ist Sache des Motors und bleibt offen.
- **Bilder:** keine.
- **Grenzen:** Hier keine Grafikkarte – gemessen wird in Rechenschritten mit der Sicht des Motors als Formel; ob am Rand des Bilds noch etwas aufblitzt (Bildschirmrand ≠ Kegel ±60°), sieht nur der Projektinhaber. Die Sicht kennt keine Häuser (wie bisher): „im Blick“ heißt im Kegel, auch hinter einer Wand.
- **Woran fertig:** `k3-verkehr-b1` 5 von 5 mit allen Gegenproben rot; G4 der Gesamtprüfung grün; die acht Pflichtprüfungen nicht schlechter als der Ausgangswert; Probe der Spur lädt, Sprungpunkt „Test: Verkehr B – …“; zweiter Prüfer ohne offenen Befund.

## Quellen
| Quelle | Stand | Was daraus gilt |
|---|---|---|
| `verkehr.md` Regel 11 „Neue Autos erscheinen nur außerhalb des Bildes“, Regel 18 „Wer länger als 45 s steht und nicht gesehen wird, verschwindet“, Regel 27 | Fassung 4 (12.11.), für Karte 3 als Entwurf gekennzeichnet | die Regeln gelten für das Auto, also für den ganzen Wagen |
| `re3-studie.md` 5.2 (R3, R4): Entstehen „nah seitlich außerhalb des Blicks“, Verschwinden „stehend und unsichtbar … nach 5 Sekunden, nie an der roten Ampel“ | Studie vom 11.11. | Abstände und Zeiten bleiben; „unsichtbar“ meint das Auto |
| `verbindungen.md` 3 (Uhr und Stufen), 2.12 | Fassung 3, Abschnitt 10 für Karte 3 | Zähler „im Bild aufgetaucht“ soll 0 sein |
| `uebergabe-gamedesign.md` 6 (G-5/G4), Anhang E 15 (F75) | Fassung 17 (27.11.) | Befund: die Blase prüft nur die Nase; Sichtregeln am ganzen Wagen mit eigener Sicht des Tests prüfen |
| `tools/welt_motor.html` Zeile 488 `k3sicht` (nur gelesen) | Stand des Zweigs | Sicht der Prüfung: 60 m rundum, ±1,05 rad bis 240 m |
| Fehlerliste F56, F66, F70, F72, F73, F75, F76, F79 | `arbeitsregeln.md` | Aufbau der Prüfung und der Gegenproben |
| `verkehr.md` Regel 6 („niemand, der schon in der Kreuzung ist, im Weg steht“), Regel 24 („Stehen mehrere voreinander, fährt, wer am längsten wartet“), Regel 25 | Fassung 4 (12.11.) | B1b: das Heck eines Langen ist „in der Kreuzung“, solange es dort liegt. B1c: Vortritt für den länger Wartenden am Nachbarbogen |
| `verkehr.md` Regel 10 „Geparkte Autos stehen am Bordstein, nicht in der Spur“ (Rest der Regel: „und nicht nahe an Kreuzungen“ – trägt das Verbot nicht, die gesperrten Plätze liegen 7,8–430,9 m von der Ecke; Befund 6) | Fassung 4 (12.11.) | B1d: ein Platz, den der Kasten eines Lkw auf seiner Spur berührt, liegt für ihn in der Spur → Parkverbot |
| `uebergabe-gamedesign.md` 6 („Lange Wagen: Heck nach dem Bogen gerade nach hinten über die Kreuzung; lange Wagen sperren sich an Ampeln; … Lkw-Heck schwenkt beim Abbiegen zum Bordstein und streift Geparkte“), `bauzettel-oepnv-gd.md` Zeile 70, `bauzettel-lieferwagen-gd.md` Zeilen 45 und 88 | Fassung 17 (27.11.) | die Befunde B1b–B1d im Wortlaut und wo sie gemessen wurden |
| `src/k3/oepnv.js`, `src/k3/strassenbahn.js`, `src/k3/lieferwagen.js` (nur gelesen), Daten `D.k3oe`, `D.k3sb` der Probe | Stand des Zweigs | Längen 12 m, 18,1 m, 7,5 m; über welche Bögen Busse und Bahnen fahren (Wege der Linien) |

## Annahmen
| Nr. | Annahme | Geprüft (27.11.) | Ergebnis |
|---|---|---|---|
| A1 | Blase und Regel 18 fragen die Sicht nur an der Nase | Code gelesen: `verkehr.js` Zeile 336 (`sichtbar(this.lage(a))`), 407 (`sicht(q)`), 422 (`sicht(p)`); `lage(a)` ist der Punkt bei `a.d` | stimmt |
| A2 | Der Wagen liegt hinter der Nase auf der Linie, vor dem Spuranfang gerade nach hinten | `koerper()` gelesen (Zeilen 350–355) | stimmt; die Prüfung rechnet die Teile selbst aus dem Netz |
| A3 | Der Fehler tritt im Spiel wirklich auf, nicht nur in gebauten Szenen | Ausgangswert V4: 30 von 6 847 erzeugten Wagen mit Mitte oder Heck im Blick erschienen, 19 von 6 292 entfernten im Blick verschwunden (38 Läufe zu 10 min); G4 der Gesamtprüfung: 3 erschienen | stimmt (rund 0,4 % und 0,3 %; je Stunde am selben Ort rund 5 und 3 Fälle) |
| A4 | Es gibt gerade Spuren für gebaute Szenen | gezählt: 62 schnurgerade Spuren ab 135 m auf Haupt- und Sammelstraßen | stimmt |
| A5 | Die Länge steht beim Erzeugen noch nicht fest (Klasse wird nach der Sichtfrage gewürfelt) | `Blase.schritt` gelesen (Zeilen 422–427) | stimmt → geprüft wird mit der größten Länge (W3) |
| A6 | Die Berichtigung macht die Stadt nicht leerer | wird gemessen (V4 Füllung; Ausgangswert schlechtester Lauf 1,6 Autos unter dem Soll) | nach dem Bau |
| A7 | Die übrigen Prüfungen vergleichen `verkehr.js` mit einem festen Stand und werden nach jeder erlaubten Änderung rot | gelesen: `k3-oepnv` O10, `k3-strassenbahn` S10, `k3-taxi` T10, `k3-mitfahren` M10, `k3-gesamt` G10 | stimmt → Vergleichsstand der Spur in einer Datei (W4) |
| A8 (B1b) | Das Heck liegt nach jedem Segmentwechsel gerade nach hinten statt auf dem gefahrenen Weg | gemessen 27.11. (V9 am alten Kern): bis 15,6 m neben dem Weg bei 18,1 m Länge | stimmt |
| A9 (B1c) | Der Bus in `k3-oepnv` O9 hängt an G13 | gemessen 28.11. mit Ausgabe des Freigabe-Grunds: Bus L2#2 an S100_0 (Linksbogen 221, Ampel-Einmündung 35) hat 40 s Wartezeit beisammen (Zähler `warten`: Schlange und Rot; Rot an Knoten 35 höchstens 14 s je Umlauf von 22 s – Fassung 2 schrieb „40 s bei Rot“, Befund 3), dann sperrt ein 4,4-m-Pkw im Rechtsbogen 224 (G13), nach 45 s nimmt Regel 18 den Bus heraus | stimmt |
| A10 (B1c) | Ein langer Wagen kann einen Wagen im Nachbarbogen berühren – darum sperrt G13 pauschal unter 3,6 m | eigene Rechnung über alle 7 476 geordneten Paare von Nachbarbögen (Kästen alle 0,5 m längs beider Wege): Lkw 7,5 m **0 Paare**; Bus 12 m auf den 173 Bögen der Buslinien 4 Paare; Bahn 18,1 m auf den 20 Bögen der Bahnlinien 0 Paare; einen an der Nachbarlinie Wartenden überstreicht im Spiel keiner | **falsch für fast alle Paare** → G13 genau rechnen (W7) |
| A11 (B1d) | Das Lkw-Heck schwenkt beim Abbiegen zum Bordstein | eigene Rechnung nach B1b: 7,5-m-Kasten über jede Spur und jeden Bogen – 46 von 6 972 Plätzen berührt, **alle an Knicken der Spuren, keiner im Bogen** (36 Wohnstraße, 8 Sammelstraße im Netz `spurnetz.json`); die Plätze liegen 2,17–2,22 m neben der Spurmitte, der gerade fahrende Lkw fährt 9–15 cm vorbei | seit B1b **nicht mehr an der Ecke**; übrig sind die Knicke → Parkverbot dort (W8) |
| A12 (B1d) | Wer Plätze belegt, tut es über `V.belegt.set(id, 'fest')` | gelesen: `gesamt.js` Zeile 43, alle Tests, Kerne Taxi/ÖPNV/Lieferwagen mit eigenen Werten ('stand', 'oepnv', 'liefer') | stimmt → das Verbot sitzt in `belegt` selbst |

## 3. Prüfung zuerst – Ausgangswert (27.11., 17:07, unveränderter Kern; `art/karte3/ausbau-b/b1a-ausgangswert.txt`)
| Prüfung | Was sie misst | Ausgangswert |
|---|---|---|
| V1 Erzeugen an der Sichtkante | gebaute Szene: nur ein Spurstück jenseits einer Kante ist außer Sicht; (a) Kante am Kegelrand, (b) am 240-m-Kreis; je 300 erzeugte Wagen; keiner mit einem Teil im Blick; nächste Nase höchstens 10,5 m hinter der Kante | **rot**: 15 von 300 und 13 von 300 im Blick erschienen |
| V2 Entfernen (Blase) | stehender 7,5-m-Wagen in 150 m: Heck im Kegel, Nase im Kegel, Mitte im 240-m-Kreis → bleibt; ganz draußen (Heck 1 m neben der Kante) → weg nach 5,0–6,5 s | **rot**: „Heck“ und „Mitte“ nach 5,5 s entfernt |
| V3 Letzter Ausweg (Regel 18) | derselbe Wagen in 100 m bzw. 60 m: Teil im Blick → bleibt 60 s; ganz draußen → weg nach 45,0–46,5 s | **rot**: „Heck“ und „Mitte“ nach 45,0 s entfernt |
| V4 Langlauf | 6 Stellen × 3 Uhrzeiten × 2 Saaten × 10 min und 2 Fahrten, Spieler dreht sich einmal je Minute; Sicht des Motors; ganzer Wagen | **rot**: 30 erschienen, 19 verschwunden |
| V5 Gleichlauf | zwei Läufe, gleiche Prüfsummen | grün |

Sollwerte stehen in der Tabelle `SOLL` des Tests mit Quelle je Zeile. Die Grenze der Füllung (2,0 Autos unter dem Soll) ist vor dem Bau am Ausgangswert festgelegt (1,6 gemessen; W5).

**Was unbemerkt falsch sein kann und womit es gemessen wird:** zu streng (kaum noch Stellen zum Erzeugen) → V1 „nächste Nase“, V4 Füllung · nie mehr entfernen → V2/V3 „ganz draußen“ mit Ober- und Untergrenze, V4 „entfernt mindestens 1 000“ · nur eine der drei Stellen berichtigt → je Stelle eigene Prüfung und eigene Gegenprobe · Kern-Wagen betroffen → Pflichtprüfungen.

## 4. B1b – Linksabbieger und Heck langer Wagen (Lauf 2, 27.11.)
- **Was:** Das Heck liegt auf dem gefahrenen Weg (`a.her`: die letzten vier Linien; `hinten()`, `koerper()`), nicht mehr hinter jedem Segmentanfang gerade nach hinten. Bögen führen einen Nachlauf (`nachlauf`, `heckIm()`): Freigabe G6 und der Hintermann sehen das Heck eines Langen, der den Bogen mit der Nase schon verlassen hat.
- **Was nicht:** keine neue Vorfahrtsregel; Wagen bleiben starre Kästen (Sehne vom Heck zur Nase).
- **Verbindungen:** Kasten → Zusammenstöße (`zaehleStoesse`), Sicht (B1a, Umriss), Kerne Bus/Bahn/Taxi/Lieferwagen (`koerper`). Nie passieren darf: ein Linksabbieger fährt in ein Heck; ein Zusammenstoß wird gezählt, den es nicht gab. Gemessen: V8, V9, V10, Pflichtprüfungen.
- **Ausgangswerte** (`b1b-ausgangswert.txt`): V8 12 Szenen mit Zusammenstoß (dazu 347 nicht gezählte, 166 erfundene), V9 Heck bis 15,6 m neben dem Weg, V10 155 von 338. **Danach:** V8 0 in 3 802 Szenen, V9 0,000 m, V10 0 von 338.

## 5. B1c – lange Wagen an Ampeln (Lauf 3, 28.11.)
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Freigabe am Knoten ↔ lange Wagen der Kerne (Bus, Bahn, Lieferwagen) und der Blase (Lkw) | `darf()` Grund G13, G12 | ein langer Wagen wartet auf Wagen, die er nie berühren kann; er verhungert hinter einem Strom, bis Regel 18 ihn herausnimmt; zwei Wagen berühren sich | V12 (Szenen an Nachbarbögen), `k3-oepnv` O9, `k3-gesamt` G3 |
| Vortritt ↔ kurze Wagen im Nachbarbogen | Vergabe der Freigaben in `schritt()` | der Strom steht für immer hinter einem Langen | V12 „alle durch“, Belastungsprobe `k3-verkehr` |

- **Was:** (1) G13 genau: `konflikt13()` rechnet je Paar von Nachbarbögen und je Längenpaar einmal, ob und bis wohin sich die Kästen berühren können (Schritt 0,5 m, Zugabe 0,12 m); gesperrt wird nur dann und nur, bis der andere an der letzten Berührstelle vorbei ist – bei jedem Abstand der Linien, nicht nur unter 3,6 m. (2) Vortritt: wem nur G13 oder G12 die Einfahrt sperrt, der kommt vor jedem kürzer Wartenden, der ihn dort berühren könnte. (3) G12 (Freiraum der ersten 12 m) legt das Heck auf den Weg des Wagens statt gerade nach hinten. (4) Die Lage der Wagen wird während der Vergabe einmal je Schritt gerechnet statt für jede Anfrage neu (Belastungsprobe 600 Autos laut den Messdateien: 62,4 s am Ausgang, 94,1 s nach B1b, 37,0 s nach B1c/d, gleiche Zähler; Fassung 2 nannte „76 s → 29 s“ ohne Beleg – Befund 1).
- **Was nicht:** Regel 18 (45 s) bleibt – sie zählt auch die Wartezeit bei Rot (O9: längstes Warten jetzt 41 s; siehe „offen“ im Kurzstand). Kein dynamisch zurückgesetzter Halt für Wagen, die ein Langer überstreichen würde: im Spiel gibt es kein solches Paar (V12 prüft das an allen Paaren und wird rot, wenn Karte oder Linien es ändern).
- **Ausgangswert** (`b1cd-ausgangswert.txt`, Kern vor B1c): V12 rot – 264 von 459 Szenen „frei“ aufgehalten (bis 49,5 s), 2 von 53 „eng“ verhungert (7 Wagen des Stroms vor dem Langen). **Danach:** 0 und 0, Zusammenstöße 0.
- **Was unbemerkt falsch sein kann:** zu selten gesperrt (Zusammenstoß) → V12 „eng“ mit eigenen Kästen, V8, G4 · zu oft gesperrt → V12 „frei“ · Vortritt sperrt den Strom für immer → V12 „alle durch“ · veraltete Lage in der Vergabe → Gegenprobe D11.

## 6. B1d – Lkw und geparkte Wagen (Lauf 3, 28.11.)
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Verkehr ↔ geparkte Wagen (Motor, `gesamt.js`, Blase, Einparken) | `V.belegt` (jetzt Klasse `Plaetze`), `fahrt()` | ein Lkw berührt einen geparkten Wagen; das Verbot sperrt ganze Straßen; ein Auto wählt ein Parkziel im Verbot | V13 (eigene Rechnung, Szenen, Einparken, geändertes Netz), `k3-blase`, `k3-lieferwagen`, `k3-taxi`, `k3-oepnv` |

- **Was:** `parkverbot()` rechnet einmal je Netz (nach Inhalt gemerkt), welche Plätze der 7,5-m-Kasten auf einer Spur oder einem Bogen berührt (Schritt 0,25 m, Zugabe 4 cm): 72 von 6 972 Plätzen (1,0 %). `belegt.set(id, 'fest')` nimmt dort keinen geparkten Wagen an; `fahrt()` wählt dort kein Parkziel. Werte anderer Kerne ('stand', 'oepnv', 'liefer') und die Ankunft am selbst gewählten Parkziel (`kommtAn`) bleiben frei.
- **Was nicht:** die Lage der Plätze im Spurnetz (Generator `spurnetz3.py`, andere Spur); die Umgehungen in `lieferwagen.js` (Lkw nur an Straßen ohne Platz in den letzten 12 m) und `oepnv.js` (eigene Sperre an den Ecken der Linien) bleiben, bis der Projektinhaber sie kippt.
- **Ausgangswert:** V13 rot – 46 Plätze überstrichen und keiner gesperrt, Streifer in 76 von 582 Szenen, 44 Parkziele im Verbot. **Danach:** 0 Streifer, gesperrt 72 (fehlt 0, zu streng 0).
- **Grenze:** Gerechnet wird für 7,5 m. Ein 12-m-Bus außerhalb seiner Linie (Umleitung) kann weitere Plätze berühren; `oepnv.js` sperrt die Ecken seiner Linien selbst.

## 7. B1e – Behebung der Befunde des zweiten Prüfers B1b–B1d (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b)
Bericht: `art/karte3/ausbau-b/b1bcd-zweiter-pruefer.md` (19 Befunde, 11 von 16 Fehlervarianten grün). Jeder Befund ist ein Fehler; was daraus wurde, steht dort im Abschnitt „Behebung“.

| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Verkehr ↔ Taxi, Lieferwagen (eigene Bordsteinplätze) | `V.parkverbot()`, `V.belegt` ('taxi', 'taxistand', 'liefer') | ein Kern stellt einen Wagen auf einen Platz, den ein Lkw überstreicht; ein Streifer an einem stehenden Taxi bleibt ungezählt | V13 (e), (f); `k3-taxi`, `k3-lieferwagen`, `k3-gesamt` |
| Regel 18 ↔ Ampel | `a.haengt`, `amRot()` | ein Wagen, der an Rot wartet, wird als festgefahren herausgenommen | V15, `k3-oepnv` O9 |
| Freigabe ↔ Vortritt | `vor13` nur bei G13 | ein Langer hält einen Strom an, der ihn gar nicht sperrt | V14 a4 |
| Heck ↔ Linien hinter dem Wagen | `merke()` | das Heck liegt neben dem Weg, weil zu wenige Linien gemerkt sind | V9, V14 N2 |

- **Was (Kern):** (1) `merke()`: ein Wagen merkt sich Linien, bis ihre Länge seine Länge um 1 m übersteigt (vorher fest vier – auf einer Kette kurzer Linien lag das Heck einer Bahn 2,5 m neben dem Weg). (2) Vortritt am Nachbarbogen nur, wenn G13 sperrt (nicht G12). (3) Regel 18 zählt mit `a.haengt` – wie `a.warten`, aber nicht, solange der Erste der Spur vor Rot oder Gelb wartet (bis 40 m vor der Linie, wie `amRot` der Blase); herausgenommen wird, wer über 45 s `warten` **und** `haengt` hat (setzt ein Kern `warten` zurück, bleibt sein Wagen geschützt). (4) Ein stehendes Taxi ('taxi') zählt beim Streifen wie ein geparkter Wagen. (5) `taxi.js` und `lieferwagen.js`: keine Plätze im Parkverbot (je eine markierte Stelle).
- **Was (Prüfung, Fassung 4, vor dem Kern):** V10 im Kurzmodus (Bus an jedem Bogen); V13 „zu streng“ gegen 5 cm statt 0,1 m Zugabe, Streifer gegen die eigene Liste, (e) Taxi- und Lieferwagen-Plätze aus den Listen der Kerne und im Lauf der Gesamtwelt an 4 Orten, (f) Streifer am stehenden Taxi; **V14 Prüfnetze** (`test/k3-pruefnetz.cjs`): N1 Doppel-Linksabbieger (2,6 m, innen 5 m, Haltelinie innen 8 m zurück; Strom, Langer hält mit dem Heck im Bogen „nah“ und „fern“ von den ersten 12 m des Kurzen, Kurzer hält im Bogen, Störer nur über G12 bei 6,9 m und 8,5 m), N2 Kette aus 47 Linien zu 2,5 m, N3 Konfliktpunkt 1 m vor dem Bogenende; **V15** Schlange an 70 s Rot, Gegenstück festgefahren 14,5 m vor der Linie.
- **Was nicht:** keine neue Spielregel; Zeiten (45 s, 5 s), Abstände und die Sicht bleiben. Die Lage der Plätze bleibt (Generator `spurnetz3.py`). 'liefer' zählt beim Streifen nicht (der ausparkende Lieferwagen stünde über seinen eigenen Plätzen); seine Plätze liegen jetzt außerhalb des Verbots.
- **Ausgangswert** (`b1e-ausgangswert.txt`, Kern be71c59): 12 von 15 – V13 rot (Taxi 30, Lieferwagen 19 überstrichene Plätze zur Wahl, 8 von 8 Streifern am Taxi ungezählt), V14 rot (Strom 0 statt 2–3 Wagen, während der Lange nur auf den Störer wartet; Kette 2,51 m neben dem Weg), V15 rot (3 von 4 Wagen an Rot herausgenommen). Nach dem Schärfen von V14/V15 noch einmal am alten Kern gemessen: rot (Nachtrag in derselben Datei).
- **Quellen** zusätzlich: `re3-studie.md` 5.2 (R4 „nie an der roten Ampel“), `verkehr.md` Regel 18, Fassung 4; RASt 06 nennt für Abbiegestreifen 2,75–3,25 m, eingeengt 2,5 m – N1 mit 2,6 m ist bewusst eng gebaut (Stelle, die die Karte nicht hat).
- **Annahmen:** A13 Auf Karte 3 sind die grün gebliebenen Fehlervarianten gleichwertig zum Kern (die Stelle fehlt) – geprüft: 7 476 Paare von Nachbarbögen, Lkw 0 Paare mit Berührung; kein Bahnbogen mit Zu- oder Ausfahrt unter 18,1 m (Prüfer) → **stimmt**, darum Prüfnetze. A14 Ein Wagen, der an Rot wartet, hat den Ersten seiner Spur vor Rot – geprüft in V15 (Schlange von 4 Wagen über 21 m) → stimmt; Schlangen über 40 m hinter dem Ersten zählen weiter (Grenze, wie die Blase). A15 Taxi und Lieferwagen wählen alle ihre Plätze aus `plaetze` bzw. `kandidaten()` – Code gelesen (`taxi.js` Stände, Ziele, Rand: alle aus `this.plaetze`; `lieferwagen.js` nur `kandidaten()`) → stimmt.
