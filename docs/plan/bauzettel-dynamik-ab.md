# Bauzettel Verkehrsdynamik, Spur B – Paket B3 (Fassung 2, 28.11.2026, 18:5x; Fassung 1 17:2x; Auftrag 2026-11-28-1619-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 und Fragerunde (`ausbau-1127.md`: „Verkehrsdynamik (Dichte nach Uhrzeit, Stau und Auflösung, Überholen haltender Busse und Lieferwagen, Fahrstile, Einsatzfahrten mit Vorrang)“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.
Kern: markierte Stellen in `src/k3/verkehr.js` (kein neuer Kern – alles ist Verhalten der Wagen auf ihren Linien). Prüfung: `test/k3-dynamik.cjs` (vor dem Kern), Gegenproben `test/k3-dynamik-mutationen.cjs`; Prüfnetze aus `test/k3-pruefnetz.cjs`.

**Teilung (Wahl W21):** **B3a** Vorbeifahren an stehenden Wagen (Bus am Halt, Panne, stehender Kern-Wagen) – über die Nachbarspur derselben Richtung oder über die Gegenspur, wenn frei · **B3b** Einsatzfahrten mit Vorrang (Schnittstelle für B5 Polizei: `a.einsatz`) · **B3c** Fahrstile je Wagen (vorsichtig, normal, forsch: Zeitlücke, Anfahren, Geduld) · **B3d** Dichte nach Uhrzeit und Stau: messen (die Dichte kommt schon aus San Andreas popcycle je Zeitfenster), Stau an Ampeln bildet und löst sich.

## 1. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Wagen ↔ stehender Vordermann (B3a) | `voraus0`, neuer Zustand `a.vorbei` (seitlicher Versatz wie beim Spurwechsel) | Zusammenstoß mit Gegenverkehr, dem Stehenden oder einem Wagen aus einer Einmündung; Vorbeifahren an einem, der nur in der Schlange steht (Ampel, Stau); Vorbeifahren über eine Kreuzung | D1 Prüfnetz (gerade Straße, Bus hält), D2 Gegenverkehr, D3 Schlange an Rot (kein Vorbeifahren), Pflichtprüfungen `k3-oepnv` |
| Gegenverkehr ↔ Vorbeifahrender | Hindernis in der Vorausschau der Gegenrichtung | ein Wagen fährt in den Vorbeifahrenden | D2 |
| Einsatzwagen ↔ alle (B3b) | `a.einsatz`; Freigabe am Knoten (Vorrang auch bei Rot, wenn frei); Wagen vor ihm fahren rechts ran | Zusammenstoß; Einsatzwagen steht hinter einem, der nicht Platz macht; jemand fährt in die Kreuzung, während der Einsatzwagen kommt | D4, D5 |
| Fahrstil ↔ IDM (B3c) | `a.stil_T`, `a.stil_a`, `a.geduld` je Wagen | Zusammenstöße, harte Bremsungen; alle gleich | D6 |
| Dichte und Stau (B3d) | Blase (Soll je Fenster), Ampeln | Stadt nachts leer oder tags überfüllt; Stau, der sich nie löst | D7 Langlauf über den Tag |

## 2. Was, was nicht, Grenzen
- **B3a Was:** Ein Wagen, der hinter einem **stehenden** Vordermann wartet (der Vordermann steht seit mindestens 3 s, vor ihm ist 20 m frei und keine Haltelinie näher als 25 m – er steht also nicht in einer Schlange), fährt vorbei, wenn genug Spur bis zur nächsten Kreuzung bleibt: in Richtungen mit zwei Spuren durch Spurwechsel (wie bisher, mit Lücke), sonst über die Gegenspur, wenn sie auf der ganzen Strecke frei ist (Fassung 3: kein Wagen auf der Gegenspur oder kurz davor jenseits der Kreuzung, der früher ankommt als: Zeit des Vorbeifahrens bei 20 km/h + 2 × 1,5 s Gleiten + 3 s, dazu 10 m, mit mindestens 3 m/s gerechnet; keiner im Bogen hinein, mit Freigabe dorthin oder bis 25 m vor dessen Linie; Versatz zur Gegenspur höchstens 5 m und auf der ganzen Strecke um höchstens 0,5 m anders – sonst Kurve; taucht beim Ausscheren Gegenverkehr auf, schert er wieder ein, solange er noch hinter dem Stehenden ist; nur einer je Strecke). Beim Vorbeifahren langsam (StVO § 20 Abs. 1: an Haltestellen „nur vorsichtig vorbeifahren“, „auch im Gegenverkehr“; höchstens 20 km/h – Wahl, auch für den Gegenverkehr am haltenden Linienbus, W22).
- **B3b Was:** `a.einsatz = true` (setzt ein Kern, z. B. B5 Polizei): Wagen vor ihm auf derselben Spur bis 40 m fahren rechts ran und halten (§ 38 Abs. 1 StVO: „freie Bahn zu schaffen“), er fährt links an ihnen vorbei (wie B3a, ohne Wartezeit); am Knoten bekommt er die Freigabe auch bei Rot, wenn kein Wagen mit einem Konfliktpunkt in seinem Weg ist; neue Freigaben auf feindlichen Bögen gibt es nicht, solange er bis 50 m vor dem Knoten ist.
- **B3c Was:** je Wagen ein Fahrstil aus dem Zufall (vorsichtig 20 %, normal 60 %, forsch 20 %; Klasse schiebt: Chef forscher, arm und groß vorsichtiger – Fassung 2: eine Klasse „Tuning“ gibt es im Katalog nicht, „besonders“ sind Sonderwagen verschiedener Art und bleiben beim Standard; Wagen der Kerne fahren „normal“, W24): Zeitlücke 1,6 / 1,3 / 1,0 s, Anfahren 1,2 / 1,4 / 1,8 m/s², Ungeduld ab 35 / 25 / 15 s Warten.
- **B3d Was:** Messung der Dichte (D9) und des Staus an der Ampel (D8). Die Messung passte beim Abfluss nicht (Ausgangswert: 4 Wagen in 20 s Grün, die Folger warteten an der Linie, bis der Vordermann 11 m in der Ausfahrt war) – darum eine Regel: Folger im Pulk (W25). Hinter einem Stehenden gilt sie nicht (Kreuzung freihalten).
- **Was nicht:** keine Physik-Stufe (R2), kein Hupen als Ton (B4 meldet es als Ereignis), keine Polizeiwagen selbst (B5), kein Rammen.
- **Grenzen:** Der Versatz beim Vorbeifahren ist eine feste Verschiebung zur Gegenspur (gerechnet am Anfang); in engen Kurven liegt der Wagen dabei nicht genau auf der Gegenspur – vorbeigefahren wird darum nur auf Stücken ohne starke Krümmung.

## Quellen
| Quelle | Stand | Was daraus gilt |
|---|---|---|
| `verkehr.md` Regel 9 „Reaktiv: … stehenden Hindernissen ausweichen (auch über die Gegenspur, wenn frei), für Blaulicht rechts ranfahren …“, Regel 8, Regel 24 | Fassung 4 | B3a, B3b, Ungeduld (B3c) |
| `re3-studie.md` R10: „Auftrag + Fahrstil (hält, bremst, weicht aus, pflügt durch, ignoriert Ampeln) + Zwischenhandlung (… ausscheren)“ | 11.11. | Fahrstil je Wagen, Ausscheren |
| StVO § 20 Abs. 1 (heutige Fassung, gesetze-im-internet.de/stvo_2013/__20.html): an haltenden Linienbussen „nur vorsichtig vorbeifahren“; Abs. 4 Warnblinklicht: Schrittgeschwindigkeit | gelesen 28.11. | langsam vorbei |
| StVO § 38 Abs. 1 (gesetze-im-internet.de/stvo_2013/__38.html): blaues Blinklicht mit Einsatzhorn „ordnet an: Alle übrigen Verkehrsteilnehmer haben sofort freie Bahn zu schaffen“ | gelesen 28.11. | B3b |
| IDM (Treiber, Hennecke, Helbing 2000, arXiv cond-mat/0002177): ein Satz Werte für die Autobahn (T 1,6 s, a 0,73 m/s²), **keine Spannen** (Fassung 1 nannte „Spannen 1,0–2,0“ – nicht belegt, Befund 12). Die drei Stile sind eine Wahl rund um die Stadtwerte des Kerns (T 1,3 s, a 1,4 m/s², schon vor B3), etwa ±25 % | gelesen: nur Titel und Kopf des Papiers, Werte aus dem Gedächtnis – nicht nachgeprüft | B3c |
| `daten/belegung-sa.json` (popcycle): Autos je Gegend und Zeitfenster | 12.11. | B3d Soll |

## Annahmen (vor dem Bau an den Daten prüfen)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | Busse halten in der Spur (`oepnv.js`: `a.v = 0; a.d = b.hold_d`), Lieferwagen und Taxis am Bordstein (aus dem Verkehr genommen) | gelesen | stimmt → B3a vor allem am Bus |
| A2 | Viele Busstrecken sind einspurig je Richtung | gezählt am Spurnetz (`/tmp`-Skript halte.cjs, 28.11.): 11 Halte auf Richtungen mit 1 Spur, 15 auf Richtungen mit 2 und mehr | stimmt zum Teil → beide Wege nötig (D1 Gegenspur, D4 Nachbarspur) |
| A3 | Die Gegenspur liegt neben der eigenen Spur (`V.gegen`, gleiche Kante) | gelesen: `gegen` aus `kante` | stimmt; Abstand der Linien wird gemessen |

## Stand (Fassung 2)
| Teil | Kern (`verkehr.js`, AUSBAU-B) | Prüfung | Ergebnis |
|---|---|---|---|
| B3a | `vorbeiSchritt`, `VB`, Versatz in `lage`/`koerper`, Gegenverkehr sieht `vorbeiPunkte` | D1–D4 | `art/karte3/ausbau-b/b3-test.txt` |
| B3b | `EZ`, `platz`/`links`, `seitlich`, G14, `einsatz_rot` | D5, D6 | ebenda |
| B3c | `STIL` (T, a, geduld_s), `STIL_ANTEIL`, `stilWahl` | D7 (a)–(d) | ebenda |
| B3d | `PULK_V`, `pulk` in G4/G5/G12 | D8 (a)–(c), D9 | ebenda |
Ausgangswert am Kern vor B3: `art/karte3/ausbau-b/b3-ausgangswert.txt`. Gegenproben: `test/k3-dynamik-mutationen.cjs` (gleichwertig und darum gestrichen: V06 „Kreuzung egal“ – die Linie 25 m deckt sie, Z09).
**Grenzen, gemessen:** an der Karte nicht gemessen, wie oft vorbeigefahren wird (Ladetest, Sprungpunkt); Pulk: hält der Vordermann plötzlich in der Ausfahrt, kann ein Folger im Bogen stehen bleiben (wie im echten Verkehr) – D8 (c) prüft nur den Fall, dass er schon steht.

