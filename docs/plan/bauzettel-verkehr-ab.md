# Bauzettel Verkehr, Spur B – Paket B1 „Befunde Verkehr“ (Fassung 1, 27.11.2026, 17:08; Auftrag 2026-11-27-1655-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 und Antworten der Fragerunde (`ausbau-1127.md`; „verkehr.js ja, fahren.js nein“). Kern: `src/k3/verkehr.js`. Prüfung: `test/k3-verkehr-b1.cjs`, Gegenproben `test/k3-verkehr-b1-mutationen.cjs`. Probe: `dist/der-block-karte3-probe-b.html`.

B1 ist geteilt (Wahl W1 in `wahlen-b.md`): **B1a** Blase prüft den ganzen Wagen · B1b Linksabbieger und Heck langer Wagen · B1c lange Wagen an Ampeln · B1d Lkw-Heck beim Abbiegen. Dieser Bauzettel wächst je Teil um einen Abschnitt; **Stand: B1a**.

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
