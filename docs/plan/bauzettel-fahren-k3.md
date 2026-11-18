# Bauzettel: Fahren auf Karte 3, erste Fassung (Entwurf 18.11.2026, 03:07; Auftrag 2026-11-18-0048, Nachtarbeit – **nicht gebaut, zum Okay**)

**Wunsch (17.11., 18:45):** „Ein Auto, gutes Gefühl“ – kein Schaden. Reihenfolge beschlossen 17.11., 17:59 („erstmal die Architektur generieren, dann Fahren“) und 20:44 (Häuser → Fahren → Sonderbauten). Seit der Nacht gibt es Verkehr; „kein Verkehr“ aus der ersten Fassung ist damit eine Frage (unten, Frage 1).

## 1. Was es heute gibt (nachgesehen, `tools/welt_motor.html`)
- `fahren(dt)` (Zeile 466) aus Karte 2: einfaches Zweirad-Modell. Gas 4,4 m/s² aus dem Stand, fällt bis 31 m/s (112 km/h) auf null; Bremse 8,5 m/s²; Rückwärts höchstens 6 m/s; Rollwiderstand 0,045/s plus 0,7 m/s²; Handbremse bremst nur stärker (kein Rutschen); Lenkeinschlag 0,6 rad (34°), mit dem Tempo kleiner (÷ (1 + v·0,1)); Radstand 2,4 m.
- Zusammenstoß: fünf Punkte des Wagens gegen `gang()` (Häuser, Kanten, Wasser) und gegen Autos (`autoImWeg`, auch die Autos von Karte 3); bei Stoß prallt der Wagen mit 28 % zurück. Keine Drehung beim Stoß, kein Schaden.
- Einsteigen mit F bis 3,4 m. Auf Karte 3 steht **ein** Kleinwagen (3,6 × 1,5 m) 6 m neben dem Startpunkt (`welt3.py` Zeile 331). **Nicht geprüft:** ob er dort auf der Fahrbahn oder auf dem Gehweg steht.
- **`fahren(dt)` läuft mit der Bildzeit**, nicht im festen Spielschritt (Zeile 314). Tempo und Lenkung werden je Bild einmal mit dem ganzen `dt` fortgeschrieben, die Lenkung glättet mit `min(1, dt·7)`; bei wechselnder Bildrate fährt das Auto also etwas anders, bei Rucklern stärker. **Wie viel, ist nicht gemessen** (das ist die erste Prüfung unten). Den festen Spielschritt (`src/k3/fundament.js`, 1/30 s) gibt es jetzt.

## 2. Was gebaut werden soll (Vorschlag)
1. **Fahren im festen Spielschritt** (1/30 s über `K3W`), Bild zeichnet zwischen zwei Schritten weich (Lage mischen). Dann fährt sich das Auto bei 20 und bei 144 Bildern gleich.
2. **Fahrmodell mit Vorder- und Hinterachse** (Vorbild GTA 3, `re3-studie.md` Abschnitt 6 und 28): je Achse Haftung; Handbremse nimmt hinten Haftung → das Heck kommt; Untersteuern bei zu viel Lenkung im Tempo. Werte als Tabelle je Wagen (Masse, Beschleunigung, Spitze, Lenkung, Haftung, Bremse) in `daten/fahrzeuge-k3.json`.
3. **Gänge wie im alten Spiel** (`erfahrungen.md` Abschnitt 3, [W]): R, 1 (42 % der Spitze), 2 (70 %), 3 (100 %); W Gas, S nur Bremse, Motorbremse nach dem Runterschalten. Ob das schon in die erste Fassung gehört: Frage 2.
4. **Stoß an Wand und Auto:** Wagen dreht sich nach der Stoßstelle, verliert Tempo nach dem Winkel (streifen kostet wenig, frontal alles); kein Schaden. Die Autos des Verkehrs weichen nicht aus, halten aber an (sie sehen den Spieler schon heute als Hindernis, `K3V.hindernisse`).
5. **Kamera hinter dem Auto** zieht weich nach, mit dem Tempo etwas weiter zurück; Sicht von oben bleibt wie heute.
6. **Parken am Straßenrand** (17.11., 18:45): Aussteigen auf der Gehwegseite; der Wagen bleibt stehen, wo er steht; der Verkehr fährt um ihn herum (er belegt dann eine Spur – Frage 3).

**Nicht in dieser Fassung:** Schaden, Klauen fremder Autos, Polizei, Radio, Innenraum, Tuning, Federn und Springen (R18, braucht Höhe), mehrere Wagen.

## 3. Woran fertig (Prüfung vorher schreiben, Ausgangswert mit dem heutigen `fahren(dt)` messen)
| Prüfung | Soll | Wie gemessen |
|---|---|---|
| Gleich bei jeder Bildrate | Lage nach 20 s Vollgas + Lenken bei 20, 60, 144 Bildern je Sekunde höchstens 0,1 m auseinander | Rechenschritte in node, ohne Bild |
| Beschleunigung Kleinwagen | 0–50 km/h in 5–7 s (eigene Wahl; Kleinwagen 1996 rund 6 s, **ohne Quelle**) | Rechenschritte |
| Bremsweg aus 50 km/h | 12–16 m (Vollbremsung trockene Straße, Faustformel Fahrschule (v/10)² ÷ 2 = 12,5 m) | Rechenschritte |
| Wendekreis | 9,5–11 m (Kleinwagen) | Rechenschritte, volle Lenkung bei 10 km/h |
| Fahrt ohne Hänger | Bahnhof → Kesselhaus → Hafen West → Markt-Rand, Autopilot auf dem Spurnetz, nie länger als 2 s an einer Kante hängen | Ablauf in node mit `gang()` aus der Spieldatei (`test/karte3-lade.cjs` als Vorlage) |
| Kein Durchfahren | 0 Stellen, an denen der Wagen in einem Haus oder im Wasser steht | Sturzkarte-Art für das Auto: an 2 000 zufälligen Fahrbahnstellen anfahren |
| Gefühl | prüft der Projektinhaber auf seinem Rechner (hier ohne Grafikkarte) | Sprungpunkte „Test: Fahren – Gerade / Kreuzung / Gasse / Kreisel“ |

## 4. Fragen an den Projektinhaber
1. Fährt der Verkehr in der ersten Fassung mit (er läuft jetzt), oder ist er beim Fahren aus?
2. Gänge R/1/2/3 schon jetzt, oder zuerst Automatik?
3. Abgestelltes Auto: steht es mitten auf der Spur (der Verkehr muss vorbei) oder rückt es beim Aussteigen in den nächsten freien Parkplatz?
4. Welcher Wagen zuerst – Kleinwagen (heute) oder „Kiste“ aus dem alten Spiel (Limousine)?

## Quellen
- Wunsch und Reihenfolge: `entscheidungen.md`, 17.11., 18:45 und 17:59 (Stand 18.11.).
- Fahrphysik GTA 3: `re3-studie.md` Abschnitte 6 und 28 (Stand 13.11., über Kommentare gelesen, nicht im Wortlaut).
- Gänge, Wagenliste, Fahrwerte des alten Spiels: `erfahrungen.md` Abschnitt 3; `daten/erfahrung-altes-spiel.json` → `tabellen.CARS` (Stand 13.11.; Einheiten des alten Spiels, nicht Meter).
- Heutiger Code: `tools/welt_motor.html` Zeilen 459–475 und 314, `tools/karte3/welt3.py` Zeile 331 (gelesen 18.11., 03:05).
- Fester Spielschritt: `src/k3/fundament.js`, Test `test/k3-fundament.cjs` (18.11. nachts).
- Bremsweg: Faustformel der Fahrschule, **aus dem Gedächtnis**.

## Annahmen
- Das heutige Modell hängt an der Bildrate – geprüft am Code (Zeile 314 ruft `fahren(dt)` mit der Bildzeit; die Schrittzahl `n` teilt nur die Bewegung, Tempo und Lenkung rechnen mit dem ganzen `dt`). Die Größe der Abweichung ist nicht gemessen.
- Der Startwagen steht frei – **nicht geprüft**, vor dem Bau ansehen.
- Die Verkehrsautos halten vor dem Spielerauto – geprüft im Code (`verkehrSchritt`, `K3V.hindernisse` mit Radius 2,4 m im Auto); im Fahren selbst nicht gemessen.
- Werte des alten Spiels (`acc`, `top`, `turn`) lassen sich nicht direkt übernehmen (andere Einheiten) – geprüft: `top` 7–16,5, `len` 0,88–1,46, also Maßstab des alten Spiels.
