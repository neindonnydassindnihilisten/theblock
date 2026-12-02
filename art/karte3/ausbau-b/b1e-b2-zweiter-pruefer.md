# Zweiter Prüfer B1e und B2 (28.11.2026, 17:2x–17:34, Lauf 5; eigener Agent, ändert nichts; Stand daeee2c)

Jeder Befund ist ein Fehler. Eigene Varianten und Rechnungen des Prüfers unter /tmp/claude-0/pruefer2/ (nicht im Repository). Behebung: Abschnitt unten.

## Frage 1 – Zahlen und Behauptungen ohne Quelle oder Messung
1. Sattelzug 12,0 m (Katalog, `LAENGSTE`, W19): echte Sattelzüge 1996 bis 16,5 m; 12 m ist die Höchstlänge des Solo-Lkw; `verkehr.md` (GTA 3) nennt für Laster und Busse 6,5–8,0 m – für 12 / 11,5 / 8,5 m keine Quelle.
2. `PARK_MAX = 5.0`: Begründung „Platz 4,3 m“ ergäbe 4,3 m; Plätze liegen 5,40 m auseinander – 5,0 m folgt aus keinem von beiden; ein 4,3-m-Wagen verschwindet und ein 5,0-m-Wagen fährt los.
3. W18: Reisetempo gehoben, Arbeiter, Zweirad ist laut `verkehr.md` geschätzt; Dämpfung 0,5 frei gewählt; „sonst Stau ohne Grund“ nicht gemessen.
4. Zonen-Raster 20 m: ohne Quelle und ohne Messung (siehe 8).
5. „mit allen Gegenproben rot“ / „25 Gegenproben gefasst“: nie gelaufen; mindestens eine bleibt grün (15).
6. Sprungpunkt B1d: „72 Plätze, 1 %“, „gerechnet für 7,5 m“ veraltet (seit B2 123 Plätze, 1,8 %, auch 12 m); „nur auf Haupt- und Sammelstraßen“ – `LANG_KL` hat auch Schnellstraßen.

## Fragen 2 und 3 – nicht umgesetzt, Wege vorbei, erfunden
7. „Über 6 m nur auf großen Straßen“ gilt nur beim Erzeugen und fürs Ziel: ohne Ziel (`neuesZiel`, Umplanen) biegt ein Wagen nach `(a.nr*7+s.r) % raus.length` ab, gleich wie lang – gemessen 22 von 60 Sattelzügen in Wohnstraße oder Gasse (z. B. S6_0→B604); `weg(…, a.l>6)` macht kleine Straßen nur 20-mal teurer.
8. Zonen an Viertelgrenzen falsch: das Raster merkt die Zone des ersten gefragten Punkts der 20-m-Zelle – 3 208 von 61 864 Spurpunkten (5,2 %) falsch.
9. Lange Modelle bekommen in `fahrt()` ein Parkziel und würden per `kommtAn` zu geparkten 4,3-m-Wagen (Kleinlaster bis Sattelzug gesehen); im Lauf kam es nicht dazu, der Weg besteht.
10. Heck beim Erzeugen in der Kreuzung: `pos ≥ 4`, ein 12-m-Wagen bei d = 4 ragt 8 m gerade nach hinten in den Knoten; `platzFrei` klemmt auf den Spuranfang; 4–19 je Lauf mit d < l.
11. W12 teilweise: `amRot` nimmt jeden der eigenen Spur aus (gleich wie weit zurück); Rückstau in der Spur davor oder im Bogen zählt weiter; Text von W12 passt zu keinem Fall.
12. Sprungpunkt-Text „Jedes Auto der Stadt ist jetzt ein Modell“ – Taxi, Bus, Bahn, Lieferwagen nicht.
13. Anteil „besonders“ ersetzt auch Taxi, Zweirad, groß (deren Anteile sinken um 4 %) – nicht genannt.

## Frage 4 – die Prüfung
14. W4 zu locker: Dämpfung 0,4 statt 0,5 bleibt grün (Toleranz 0,035).
15. T05 (Nacht ab 22 Uhr) bleibt in W1 grün: W1 prüft nur 3, 7, 13, 22 Uhr; „Nacht nur bis 5 Uhr“ ebenso grün.
16. W1 prüft Zonen nur in Viertelmitten; Raster 200 m bleibt grün.
17. W3 prüft lange Wagen nur beim Erzeugen; Platzprüfung nur auf derselben Linie (10 bleibt unbemerkt).
18. W5 prüft die eigene Regel, nicht die Wege im Spiel (7); Zugabe nur nach oben geprüft.
19. V15: Festfahren nur ohne Ampel geprüft – „jede Ampel-Zufahrt ausgenommen“, „ohne 40-m-Grenze“, „Wartezeit beim Rollen auf 0“ bleiben grün.
20. V14 a4 knapp (Strom 2 Wagen in 20 s, Toleranz 1); `imNachbarbogen` nur Nase bleibt in V14/V15 grün (V12 nicht geprüft).
21. Ladetest Wagentypen verlangt am Hafen nur irgendein Modell über 6 m, nicht eines der Zone.

## Frage 5 – Sprungpunkt-Texte
22. Hafen: Sattelzug, Tanklaster auch Werk, Bahngelände, Hafen West; Kipper auch Werk; Betonlaster auch Bahnhofsviertel; keiner nur tags; im Ring um den Punkt liegen nur 8 von 48 Spuren im Stadthafen – dort selten zu sehen.
23. „arme und Laster rund 13 % langsamer“: groß 12,3 %; Zweirad, besonders fehlen; Zweiräder zeichnet der Motor 0,8 × 1,2 m.
24. Kommentar „nächster Punkt … im Viertel“: Code prüft das Viertel nicht (heute zufällig richtig).
25. B1a–B1c-Texte nicht erneut geprüft.

## Fehlervarianten des Prüfers
| Nr. | Verfälschung | gelaufen | Ergebnis |
|---|---|---|---|
| m01 | Dämpfung 0,4 | W1,W4,W5 | **grün** |
| m02 | Nacht nur bis 5 Uhr | W1,W4,W5 | **grün** |
| m03 | Nacht ab 22 Uhr (= T05) | W1,W4,W5 | **grün** |
| m04 | Zonen-Raster 200 m | W1,W4,W5 | **grün** |
| m10 | Parkverbot 12 m schmaler | W1,W4,W5 | rot W5 |
| m11 | Höchsttempo nur auf Spuren | W1,W4,W5 | **grün** (wenig Folge) |
| m05 | amRot: Licht egal | V14,V15 | **grün** |
| m06 | amRot ohne 40 m | V14,V15 | **grün** |
| m07 | imNachbarbogen nur Nase | V14,V15 | **grün** |
| m08 | merke bis 0,6 × Länge | V14,V15 | rot V14 |
| m09 | haengt beim Rollen auf 0 | V14,V15 | **grün** |
| m12 | Vortritt bei jedem G12 | V14,V15 | rot V14 |
| m13 | merke bis Länge − 2 m | V14,V15 | **grün** (klein) |

Nicht geprüft: V1–V13, W2, W3, W6; die 25 Gegenproben (außer T05); Ladetest, Pflichtprüfungen; Taxi/Lieferwagen im Lauf; A7; Bild im Motor.

## Behebung (Lauf 5, Commit 649a9b1 und folgende; nachgetragen 28.11., 19:2x)
| Befund | Behebung | Beleg |
|---|---|---|
| 1, 2 | W19 Fassung 2: Sattelzug 12 m nach Katalog, Frage an den Projektinhaber (16,5 m?); `PARK_MAX` 5,0 m aus dem gemessenen Platzabstand 5,40 m | `wahlen-b.md` |
| 3 | W18 Fassung 2: Dämpfung als Wahl ohne Messung, „Stau ohne Grund“ gestrichen | `wahlen-b.md` |
| 4, 8 | Zone genau am Punkt (W21), Raster entfernt | `wagentypen.js` `zonen()`, W1 Punkte auf allen Spuren |
| 5 | Gegenproben B2 gelaufen: 29 von 31 rot – **offen:** T08 „lädt nicht“ (Stelle prüfen), T20 „Platz beim Erzeugen für 4,5 m“ grün | `b2-gegenproben.txt` (Arbeitskopie vor B3) |
| 6, 22–24 | Sprungpunkt-Texte aus den Daten (Plätze, Längen, Straßenklassen, Modelle der Zone, Ring der Blase) | `welt3.py` Block B2 |
| 7, 18 | lange Wagen ohne Ziel nur in große Straßen (`rausFuer`, auch beim Umplanen); W3 prüft Fahrten ohne Ziel | `verkehr.js`, `k3-wagentypen.cjs` W3 |
| 9 | kein Parkziel über `PARK_MAX` | `verkehr.js` `fahrt()`, W3 |
| 10, 17 | neue Wagen nur mit dem Heck auf der Spur (`pos ≥ Länge`), W3 prüft d ≥ l | `verkehr.js` Blase, W3 |
| 11 | W12 Fassung 2 (Text nach dem Kern) | `wahlen-b.md` |
| 12, 13 | Text „nicht Bus, Bahn, Ruf-Taxi, Lieferwagen“; W17 Fassung 2 | `welt3.py`, `wahlen-b.md` |
| 14–16 | W4 Band je Wagen; W1 jede Stunde, Punkte auf allen Spuren | `k3-wagentypen.cjs` |
| 19 | V15: Festfahren bei Grün, 60 m vor Rot, Abbau beim Rollen | `k3-verkehr-b1.cjs` V15 |
| 20 | V14 a4 40 s | `k3-verkehr-b1.cjs` V14 |
| 21 | Ladetest B2 mit Würfen am Ort (Modelle der Zone) | `k3-wagentypen-welt.cjs` |
| 25 | **offen:** B1a–B1c-Texte nicht erneut gelesen | – |
| m01–m06, m09 | als Gegenproben E12–E14, T29–T34 gefasst, rot | Commit 649a9b1 |
| m07, m11, m13 | **nicht nachgeprüft** in Lauf 5 | – |
Dazu: Gegenproben B1 im vollen Modus (Teilmenge 33): 29 rot, **grün geblieben C10, C11, C12 (Heck beim Spurwechsel), D27 (Parkverbot nur Wohnstraßen)** – offen (`b1e-gegenproben-voll.txt`).
