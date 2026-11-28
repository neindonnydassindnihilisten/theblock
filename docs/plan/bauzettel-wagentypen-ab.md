# Bauzettel Wagentypen im Verkehr, Spur B – Paket B2 (Fassung 1, 28.11.2026, 17:1x; Auftrag 2026-11-28-1619-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 und Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1: „Autos: Wagentypen im Verkehr“; Abschnitt 2: „Modelle aus `daten/fahrzeuge.json` mit Maßen, Tempo, Fahrstil; Mischung je Viertel und Uhrzeit“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.
Kern: `src/k3/wagentypen.js` (neu) und eine markierte Stelle in `src/k3/verkehr.js` (Blase, Bewegen, Parkverbot). Prüfung: `test/k3-wagentypen.cjs` (vor dem Kern), Gegenproben `test/k3-wagentypen-mutationen.cjs`. Probe: `dist/der-block-karte3-probe-b.html`.

## 1. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Blase ↔ Wagentypen | `Blase.o.typen.waehle(klasse, x, y, uhr, zufall, grenzen)` nach der Klasse (popcycle, unverändert) | ein Modell, das es dort oder dann nicht gibt (Zone, Tageszeit), eines aus dem Ausschluss (Linienbus, Gabelstapler, Einsatz, Crew); Anteile weit weg von der Häufigkeit | W1 Auswahl, W2 Langlauf |
| Blase ↔ Sicht | Länge des Modells statt `LAENGE[klasse]` | ein Wagen erscheint oder verschwindet mit einem Teil im Blick (12-m-Sattelzug!) | W3, `k3-verkehr-b1` V1–V4 |
| Blase ↔ Straßen | lange Modelle (über 6 m) nur auf Haupt-, Sammel- und Schnellstraßen, Ziel nicht in Wohnstraßen und Gassen | ein 12-m-Wagen entsteht in einer Gasse; ein ausparkender Wagen ist länger als der Platz | W3 |
| Verkehr ↔ geparkte Wagen | `parkverbot()` auch für das längste Modell der Blase (12 m) auf Haupt-, Sammel-, Schnellstraßen | ein Sattelzug streift einen geparkten Wagen | W5 (eigene Rechnung), `k3-verkehr-b1` V13 |
| Verkehr ↔ Tempo | `a.vmax` begrenzt das Wunschtempo; `stil` aus dem Reisetempo der Klasse | ein Mofa fährt 50 km/h; alle Klassen gleich schnell | W4 |
| Verkehr ↔ Erzeugen | `platzFrei(seg, d, v, l)` mit der Länge des neuen Wagens | ein langer Wagen entsteht mit dem Heck in einem anderen | W3, Zusammenstöße |
| Motor ↔ Wagen | der Motor zeichnet `c.l` (Länge), Breite und Höhe nach der Länge (nicht änderbar) | – | Ladetest; Breite und Höhe je Modell als Frage an den Projektinhaber |
| Gesamtwelt, Probe | `gesamt.js` gibt der Blase die Typen (markiert); in der Probe setzt `wagentypen_probe.js` sie der Blase des Motors | die Probe fährt ohne Typen; Tests ohne Typen ändern sich | Ladetest, Pflichtprüfungen |

## 2. Was, was nicht, Grenzen, woran fertig
- **Was:** Je neuem Wagen der Blase nach der Klasse ein Modell aus dem Katalog: gewichtet nach `haeufigkeit`, nur in seinen Zonen (`zonen`), zu seiner Tageszeit (`zeit`: tag 6–20 Uhr, auch früh; nacht 20–6; früh 6–8). Dazu der feste Anteil „besonders“ (4 %, `besonders_anteil`, GTA 3). Länge des Wagens = Länge des Modells; Höchsttempo = `vmax_kmh`; Fahrstil: Wunschtempo × Faktor aus dem Reisetempo der Klasse (`reise_kmh`, halb gedämpft). Lange Modelle (über 6 m) nur auf großen Straßen; ausparkende Wagen höchstens 5,0 m. Parkverbot zusätzlich für 12 m auf großen Straßen.
- **Was nicht:** keine neuen Klassen-Anteile (popcycle bleibt), keine Fraktionen und keine Polizei (B5, Crews in Spur C), keine Farben je Modell (der Motor färbt nach Nummer), keine Schäden, keine Bilder. Kerne Taxi, Bus, Bahn, Lieferwagen behalten ihre Wagen. Kein Eingriff in Motor, `fahren.js`, Hauptspieldatei.
- **Bilder:** keine.
- **Grenzen:** Der Motor zeichnet Breite und Höhe nach der Länge (über 6 m: 2,4 × 2,9 m; sonst 1,75 × 1,45 m) – ein Kastenwagen (5,2 × 2,0 × ~2,4 m) erscheint flach. Gezeichnet wird `c.l`. Hier keine Grafikkarte: Aussehen prüft nur der Projektinhaber.
- **Woran fertig:** `k3-wagentypen` alle grün mit allen Gegenproben rot; `k3-verkehr-b1` und die acht Pflichtprüfungen nicht schlechter als der Ausgangswert; Probe lädt mit Sprungpunkten „Test: Verkehr B – …“; zweiter Prüfer ohne offenen Befund.

## Quellen
| Quelle | Stand | Was daraus gilt |
|---|---|---|
| `daten/fahrzeuge.json` (Katalog, Entwurf 1, 12.11.: 74 Fahrzeuge, Klassen, Häufigkeit, Maße, Höchsttempo, Zonen, Tageszeit; `reise_kmh`, `besonders_anteil`) | Entwurf 1 | Modelle, Gewichte, Maße; Namen sind Platzhalter |
| `verkehr.md` „Fahrzeugkatalog und Klassen“ (12.11.): „Die Klasse wird … gewählt … Dann das Modell nach Häufigkeit, Zone und Tageszeit. Länge und Anfahren kommen aus dem Katalog; Reisetempo je Klasse aus der Studie (R6, R31).“; Messung Karte 2: 48–54 Modelle unterwegs | Fassung 4 | Ablauf Klasse → Modell; Messlatte Vielfalt |
| GTA 3 `default.ide`/`handling.cfg` (nach `verkehr.md`): 30 Modelle in 7 Klassen im Verkehr, 22 nie von selbst (Polizei, Rettung, Banden, Missionen); „besonders“ 4 % | 12.11. gelesen | Ausschluss von Einsatz und Crew; fester Anteil besonders |
| `re3-studie.md` R10 (Auftrag + Fahrstil je Auto), R6, R31 | 11.11. | Fahrstil hier nur als Tempo; Auftrag und Zwischenhandlung in B3 |
| `src/v2/verkehr2.js` Zeilen 270–284 (Karte 2, nur als Erfahrung gelesen, kein Code übernommen) | 12.11. | Filter „passt“: Zone, Zeit (tag auch früh), Gewicht nach Häufigkeit, Reisetempo begrenzt durch Höchsttempo |
| `tools/welt_motor.html` Zeile 451 (nur gelesen): Karte-3-Wagen werden als Kasten `c.l` × (2,4 bzw. 1,75 bzw. 0,8) × (2,9 bzw. 1,45 bzw. 1,2) gezeichnet | Stand des Zweigs | Länge kommt an, Breite und Höhe nicht |
| `verkehr.md` „Verhältnisse in Deutschland in den 90ern“ (Innenstadt Lkw 2,4 %, Krad 2,2 %, Hafenzufahrt Lkw 33,6 %) | 12.11. | Plausibilität der Messung (groß, Zweirad) |
| Lehren LB1–LB6, Fehlerliste F56, F66, F70, F73, F75 | `lehren-b.md`, `arbeitsregeln.md` | Aufbau von Prüfung und Gegenproben |

## Annahmen
| Nr. | Annahme | Geprüft (28.11.) | Ergebnis |
|---|---|---|---|
| A1 | Der Motor zeichnet die Länge eines Karte-3-Wagens aus `c.l`, Breite und Höhe nach der Länge | gelesen: `welt_motor.html` Zeile 451 | stimmt → Länge je Modell sichtbar, Breite und Höhe nicht (Frage) |
| A2 | Die Mischung der Klassen je Gegend und Uhrzeit gibt es schon (popcycle in `Blase.klasse`) | gelesen: `verkehr.js` `klasse()` | stimmt → B2 wählt das Modell in der Klasse |
| A3 | Im Katalog sind 55 Modelle für die Blase (Häufigkeit über 0, ohne Fraktion, ohne Einsatz und Crew, ohne Linienbus und Gabelstapler): arm 6, normal 9, gehoben 6, Chef 6, Arbeiter 7, groß 8, Taxi 2, Zweirad 4, besonders 7 | gezählt | stimmt |
| A4 | Lange Modelle stehen auch in Klassen außer „groß“: Stretch (Chef, 7,0 m), Kleinlaster (Arbeiter, 6,2 m) | gezählt | stimmt → die Straßenregel gilt nach Länge, nicht nach Klasse |
| A5 | Die Zonen der Modelle (industrie, hafen, bahnhof, meile, platte, werk) lassen sich den Vierteln der Karte zuordnen | Viertel der Daten gelesen (19) | Zuordnung als Wahl W15 |
| A6 | `platzFrei()` rechnet mit 4,5 m für den neuen Wagen | gelesen | stimmt → Länge als Parameter |
| A7 | Ein Parkverbot für 12 m auf großen Straßen kostet 51 weitere Plätze (zusammen 123 von 6 972, 1,8 %); für 8,5 m 7 weitere | gerechnet mit dem Kasten wie `parkverbot()` | stimmt |
| A8 | Die Blase würfelt aus ihrem eigenen Zufallsstrang; ein eigener Strang für das Modell lässt die übrigen Würfe der Blase unverändert | gelesen: `fundament.js` `strang()` liest nur | stimmt → Strang „typ“ |
