# Bauzettel: Fahren auf Karte 3 (Fassung 3, 18.11.2026, 14:07: Fahrphysik des alten Spiels, Auftrag 2026-11-18-1404; Fassung 2: Entwurf 03:07, Okay 11:55 Auftrag 2026-11-18-1155 „lass weitermachen. Fast alles von deinen Fragen kann man später noch klären“)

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
| Gleich bei jeder Bildrate | Lage nach 20 s Vollgas + Lenken bei 20, 60, 144 Bildern je Sekunde höchstens 0,1 m auseinander | Rechenschritte in node, ohne Bild (`test/k3-fahren.cjs`) |
| Beschleunigung Kleinwagen | 0–50 km/h in 5–7 s (eigene Wahl; Kleinwagen 1996 rund 6 s, **ohne Quelle**) | Rechenschritte |
| Bremsweg aus 50 km/h | 12–16 m (Vollbremsung trockene Straße, Faustformel Fahrschule (v/10)² ÷ 2 = 12,5 m) | Rechenschritte |
| Wendekreis | 9,5–11 m (Kleinwagen) | Rechenschritte, volle Lenkung bei 10 km/h |
| Fahrt ohne Hänger | Autopilot auf Wegen des Spurnetzes zwischen sechs Orten, ohne Verkehr; nie länger als 2 s stehen, obwohl Gas | im Browser mit `gang()` der Spieldatei (`test/k3-fahren-welt.cjs`) |
| Stoß | frontal in eine Hauswand aus 50 km/h: kein Eindringen, danach höchstens 30 % Tempo; schräg (20°) an der Wand: mindestens 50 % Tempo und der Wagen dreht von der Wand weg | `test/k3-fahren-welt.cjs` |
| Handbremse | aus 50 km/h mit Lenkung und Handbremse dreht der Wagen in 1,5 s mindestens 60° mehr als ohne | Rechenschritte |
| Startwagen frei | der Wagen am Start und an jedem Sprungpunkt „Test: Fahren“ steht frei | `test/k3-fahren-welt.cjs` |
| Kein Durchfahren | 0 Stellen, an denen die Wagenmitte in einem Haus oder im Wasser steht | 300 zufällige Spurstellen, je 4 s Vollgas mit zufälligem Lenken (`test/k3-fahren-welt.cjs`) |
| Gefühl | prüft der Projektinhaber auf seinem Rechner (hier ohne Grafikkarte) | Sprungpunkte „Test: Fahren – Gerade / Kreuzung / Gasse / Kreisel“ |

## 4. Fragen an den Projektinhaber
1. Fährt der Verkehr in der ersten Fassung mit (er läuft jetzt), oder ist er beim Fahren aus?
2. Gänge R/1/2/3 schon jetzt, oder zuerst Automatik?
3. Abgestelltes Auto: steht es mitten auf der Spur (der Verkehr muss vorbei) oder rückt es beim Aussteigen in den nächsten freien Parkplatz?
4. Welcher Wagen zuerst – Kleinwagen (heute) oder „Kiste“ aus dem alten Spiel (Limousine)?

## 5. Entscheidungen (nach Vorschlag, 18.11., 11:55 – einzeln kippbar)
1. Der Verkehr fährt beim Fahren mit (er läuft schon; das Spielerauto ist für ihn ein Hindernis).
2. Zuerst **Automatik**; die Gänge R/1/2/3 aus dem alten Spiel kommen als eigener Schritt nach dem Gefühl-Test.
3. Ein abgestelltes Auto bleibt stehen, wo es steht (wie in GTA); der Verkehr wartet dahinter und wird nach Regel 18 entfernt, wenn er lange steht und keiner hinsieht.
4. Zuerst der **Kleinwagen** (3,6 × 1,5 m, Radstand 2,4 m).

## 6. Modell (Fassung 2)
- **Fester Schritt:** 1/30 s wie das Fundament, darin 4 Teilschritte (1/120 s) für Kraft und Stoß; gezeichnet wird zwischen den letzten zwei Schritten gemischt. Eingabe je Schritt: Gas (−1…1), Lenkung (−1…1), Handbremse.
- **Längs:** Gas `a = beschl · (1 − v/spitze)`; S bremst mit `bremse`, im Stand rückwärts (bis 6 m/s); Rollen 0,045/s + 0,7 m/s² ohne Gas; Handbremse bremst zusätzlich 5 m/s².
- **Lenkung:** Einschlag `lenkMax / (1 + v · 0,06)`, weich nachgeführt; Soll-Drehung `v / radstand · tan(lenk)`, begrenzt durch die Haftung vorn (`haftV`, sonst schiebt der Wagen geradeaus: Untersteuern).
- **Quer:** Die Geschwindigkeit hängt der Fahrzeugrichtung nach; die Querreibung `haftH` zieht sie in Fahrtrichtung. Mit Handbremse hat hinten nur noch ein Viertel Haftung und der Wagen dreht stärker ein – das Heck kommt.
- **Stoß:** Ecken und Mitte des Wagens gegen `gang()` und andere Autos. Bei Berührung wird die Wand-Richtung aus freien Probepunkten geschätzt; der Anteil in die Wand prallt mit 20 % zurück, längs der Wand bleiben 85 % – streifen kostet wenig, frontal alles. Der Wagen dreht nach der Stoßstelle; kein Schaden.
- **Werte Kleinwagen** (eigene Wahl, Kleinwagen 1996 ohne Quelle): beschl 3,0 m/s², spitze 41 m/s (148 km/h), bremse 7,0 m/s², lenkMax 0,52 rad, haftV 8 m/s², haftH 9 m/s².
- **Kamera:** hinter dem Wagen, zieht weich nach, mit dem Tempo bis 1,4 × weiter zurück.
- **Sprungpunkte** „Test: Fahren – Gerade / Kreuzung / Gasse / Kreisel“ stellen den Wagen neben dich auf die Spur.

## 7. Gebaut (18.11., 11:55–12:14, Auftrag 2026-11-18-1155)
- `src/k3/fahren.js` (Modell, fester Schritt, Lenker); Einbau in `tools/welt_motor.html` (`fahren3`, `autoSetzen`; ohne Modul bleibt das alte `fahren()` für Karte 2); `tools/karte3/welt3.py` (Modul einbetten, Startwagen auf die nächste Spur, vier Sprungpunkte „Test: Fahren – Gerade / Kreuzung / Gasse / Kreisel“).
- **Gemessen** (`test/k3-fahren.cjs`; Ausgangswert altes Modell in `art/karte3/fahren-ausgangswert.txt`): Bildrate 0,85 → 0,00 m; 0–50 km/h 4,8 → 6,0 s; Bremsweg 10,8 → 13,0 m; Wendekreis 9,5 → 10,1 m; Handbremse dreht in 1,5 s 31° (ohne 112°) → 185° (ohne 49°).
- **In der Welt** (`test/k3-fahren-welt.cjs`, Gegenprobe ohne Wände schlägt an): Startwagen und Sprungpunkte frei; 299 Starts ohne Durchfahren; frontal in die Wand 20–22 % Tempo danach, schräg 81–87 % und der Wagen schwenkt weg; 8,5 km Autopilot ohne Hänger.
- **Unterwegs gefunden:** Der Startwagen stand nicht frei (die Annahme im Entwurf war „nicht geprüft“ – sie war falsch). `gang()` misst Stufen gegen die Standhöhe der Figur, die nur beim Zeichnen nachgeführt wurde – an Hängen gab es ohne Bild unsichtbare Wände; jetzt kommt sie vor jedem Fahrschritt vom Wagen. `haeuser_probe.py` zeigte bei einem Absturz die letzte normale Zeile statt der Fehlermeldung (berichtigt). F59 (Kommentar mitten in einer Code-Zeile).

## 8. Fassung 3: Fahrphysik des alten Spiels (Auftrag 2026-11-18-1404, „machen wir c)“ / „nitro muss aber nicht sein erstmal“)
**Entscheidung 14:04:** Ausnahme von der Regel 13.11. nur für das Fahren – die Physik aus `alt/src/40-world.js` (`stepCar`, `CARS`, `GEARS`, `collideTiles`) und die Eingabe aus `alt/src/60-game.js` (Gas, Bremse, Gänge, Lenkung, Handbremse) werden auf Karte 3 übertragen. `alt/` bleibt eingefroren (nur gelesen). Das Modell aus Fassung 2 (Abschnitt 6) wird ersetzt.
- **Maßstab:** 1 Kachel = 2,5 m (Rostlaube im alten Spiel 1,408 Kacheln lang ↔ Kleinwagen 3,6 m). Gerechnet wird intern in Kacheln mit den alten Zahlen unverändert, nach außen in Metern – so bleiben alle Konstanten der alten Formel gleich.
- **Wagen:** der Kleinwagen ist die **Rostlaube** (Werte aus `CARS.klammer` mit den Zuschlägen des alten Spiels: Spitze 8,26 Kacheln/s = 74 km/h, Gang 1 bis 31 km/h, Gang 2 bis 52 km/h). Alle 17 Wagen des alten Spiels stehen in der Tabelle des Moduls bereit.
- **Gänge wie im alten Spiel:** Tasten **1, 2, 3, R** im Auto; W gibt Gas (im R-Gang rückwärts), S bremst nur; nach dem Runterschalten bremst der Motor. Die Sicht wechselt im Auto mit **V** (1–3 sind dort Gänge, 4 bleibt Flug). Beim Einsteigen Gang 1.
- **Drift wie im alten Spiel:** Haftung fällt mit dem Querschlupf, Handbremse nimmt sie fast ganz, die Nase zieht zur Fahrtrichtung, Schwung bleibt im Drift.
- **Stoß wie im alten Spiel** (`collideTiles`): je Ecke herausschieben und Stoß mit Rückprall 0,35 über Masse und Drehträgheit. Die Wand-Richtung kommt aus Proben um die Ecke (das alte Spiel kannte die Hauskante, Karte 3 nur `gang()`).
- **Nicht übernommen:** Nitro und Turbo-Balken (Wunsch 14:04), Schaden, Sprünge und Rampen, Neigen der Karosserie, Reifenspuren und Rauch, Untergang im Wasser (Wasser ist Wand), Zäune zerbrechen, Gamepad.
- **Abweichungen:** Wagen-Kasten 3,6 × 1,5 m wie bisher (im alten Spiel 3,5 × 1,84 m breit); Untergrund: Grün 0,8 wie „Gras“ im alten Spiel, sonst 1; fester Schritt 1/120 s (das alte Spiel rechnete je Bild).
- **Prüfung vorher** (`test/k3-fahren.cjs`, neu gefasst): (1) gleich bei jeder Bildrate; (2) **Treue:** dieselbe Eingabefolge (Gänge, Lenken, Handbremse, Bremse, R) auf der echten alten Formel (aus `alt/src/40-world.js` gelesen) und auf Karte 3 – Bahn höchstens 5 cm auseinander; (3) Spitze je Gang 42/70/100 %, S bremst nur, R fährt rückwärts; (4) Handbremse erzeugt Querschlupf über 2 m/s. Gegenprobe: leicht verstellte Haftung muss die Treue verletzen. Die Werte aus Abschnitt 3 (0–50 km/h 5–7 s, Bremsweg 12–16 m) waren eigene Wahl und entfallen; das alte Spiel ist schneller und bremst härter (Zahlen im Testbericht).

**Gebaut (14:04–14:15):** `src/k3/fahren.js` neu (Fassung 3; Fassung 2 steht in git, Commit vor Auftrag 2026-11-18-1404). Motor: Tasten 1/2/3/R im Auto, Gang in der Anzeige, Untergrund Wiese/Sand 0,8. Gemessen (`test/k3-fahren.cjs`, Ausgangswert Fassung 2 in `art/karte3/fahren-ausgangswert-f3.txt`): Treue zur alten Formel 33,8 m → **0,000 m** über 20 s; Spitze je Gang 31/51/71 km/h wie die alte Formel; S bremst nur, R fährt rückwärts; Handbremse Querschlupf 12,9 m/s; Gegenprobe (Haftung +10 %) schlägt an. Zur Auskunft: 0–50 km/h in 2,7 s, Bremsweg aus 50 km/h 1,9 m – so hart war das alte Spiel. Welt (`test/k3-fahren-welt.cjs`): kein Durchfahren in 299 Starts; frontal 9–13 % Tempo danach (Grenze 40 %, das alte Spiel prallt mit 0,35 zurück), schräg 89–97 % und der Wagen dreht in 0,5 s parallel zur Wand; Autopilot ohne Hänger (streift in Kurven Hausecken – Auskunft, kein Soll). Unterwegs: F59 ein viertes Mal (Kommentar in einer ersetzten Zeile).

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
