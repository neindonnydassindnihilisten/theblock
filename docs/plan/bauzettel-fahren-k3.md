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

## 9. Fassung 4: alles ums Fahren (Auftrag 2026-11-18-1432, „Kannst du das gesamte Fahrverhalten, mit Egoperspektive, schalt und lenkrad ui und armaturenbrett und allem was dazugehört porten? Fühlt sich noch nicht an wie damals“)
**Entscheidung 14:32:** Die Ausnahme von 14:04 gilt für alles, was im alten Spiel zum Fahren gehört. `alt/` bleibt eingefroren (nur gelesen). Nitro bleibt draußen (Wunsch 14:04).

**Bestandsaufnahme (gelesen in `alt/src`, 18.11., 14:35–14:45):**
- Ego im Auto (`72-fp.js` Z. 618–619, 634): Auge am Fahrersitz links (0,2 Wagenbreiten neben der Mitte, 4 % der Länge vor der Mitte), Augenhöhe 0,34 Kacheln (61 % der Lauf-Augenhöhe 0,56), Blick fest an der Fahrtrichtung, Umschauen mit der Maus bis 1,7 rad, kehrt nach 2,5 s zurück, Neigen nur 40 %; Bildwinkel senkrecht 2·atan(tan 50°/Seitenverhältnis), 60–95°.
- Am Steuer (`72-fp.js` Z. 1011–1059): gezeichneter Innenraum, Tacho- und Drehzahlzeiger, Ganganzeige, Radio mit Sendername (Lauftext), Lenkrad dreht mit (beim Schalten nur eine Hand), Schalthand 0,7 s, Finger am Radio 0,8 s, Rütteln mit dem Tempo; Haut und Ärmel eingefärbt.
- Armaturen am rechten Rand (`80-ui.js` Z. 18–56): Lenkrad und H-Kulisse, Knüppel fährt durch die Leerlaufgasse, Antippen schaltet; nur außerhalb der Ego-Sicht.
- Ton (`30-audio.js`, `60-game.js` Z. 633–637): Motor (Säge und Rechteck durch Tiefpass, Tonhöhe nach Drehzahl und Gang), Reifenquietschen, Schalten, Knall, Tür, Hupe, vier Radiosender synthetisch (Taste B).
- Kamera von oben (`70-render.js` Z. 17–24): zoomt mit dem Tempo heraus, schaut 0,5 s voraus, folgt weich.
- Wagen (`40-world.js` Z. 108–131, 171): Karosserie neigt sich, Reifenspuren bei Rutschen, Handbremse und durchdrehenden Rädern, Fahrtwind-Striche über 72 % der Spitze, Rütteln beim Aufprall.

**Übernommen:** alles oben, Code nahe am Wortlaut in `src/k3/cockpit.js` (Bilder, Ego am Steuer, Armaturen, Ton) und `src/k3/fahren.js` Fassung 4 (Neigen, Rutschen); Einbau in `tools/welt_motor.html` (Kamera, Spuren, Striche, Rütteln, Tasten). Die sechs Bilder am Steuer mit Masken (18 Dateien, 660 kB) sind unverändert nach `art/fahren/cockpit/` kopiert – **vor dem finalen Stil gezeichnet**, Platzhalter bis zu neuen Bildern.
**Nicht übernommen:** Nitro; Schaden, Rauch und Funken; Reifenstaub; Zeitlupe; „KRACH!“-Wörter; Rückbank im Taxi; Verwahrlosung der Hand; Abdunkeln bei Nacht (Karte 3 hat keine Nacht – der Code ist da, `nacht` steht auf 0); Bonus-Sender der Tauschbörse; Sirene; Gamepad und Touch.
**Abweichungen (eigene Wahl, einzeln kippbar):** Hupe auf **G** (H ist das Entwickler-Menü); Haut und Ärmel in den Standardfarben des alten Spiels (die Figur von Karte 3 ruht); Neigung in 3D 0,05 rad Nicken und 0,08 rad Rollen je Einheit (im alten Spiel ein Versatz im 2D-Bild); Rütteln nur in Sicht 1 und 2 (Ego rüttelte im alten Spiel nicht), 0,67 m je Einheit; Augenhöhe 1,45 m × 0,34/0,56 = 0,88 m; Spuren am Kasten 3,6 × 1,5 m; Ton erst nach dem ersten Tastendruck (Regel der Browser); Schriften „Permanent Marker“ und „Patrick Hand“ nicht eingebettet (Ersatzschrift).

**Prüfung** (`test/k3-cockpit.cjs`, ohne Welt): (1) Zeichenprotokoll am Steuer gleich dem alten `cockpit()` (aus der Datei gelesen) – 6 s mit Schalten, Lenken, Senderwechsel, Umschauen, drei Bildgrößen bzw. mit und ohne Innenraum; (2) Armaturen am Rand gleich `Dash.frame()`, Antippen an 1 296 Stellen derselbe Gang; (3) Ton gleich `Game.audio` + `Snd.setEngine` in 288 Lagen, Noten der vier Sender gleich; (4) Neigen und Rutschen gleich `stepCar` über 20 s. Gegenprobe: Lenkung 1 % verstellt → (1) schlägt an. Welt (`test/k3-cockpit-welt.cjs`): Ego zeichnet das Armaturenbrett, Auge am Fahrersitz; Lenkrad dreht; Umschauen kehrt zurück; Armaturen sichtbar in Sicht 1/2, nicht in Ego, Antippen schaltet; Kamera oben steigt und schaut voraus; Nicken beim Bremsen, Rollen und Spuren bei Handbremse, Fahrtwind-Striche; Ton angelegt, Motor steigt, Radio, B; Rütteln beim Aufprall. Ausgangswert: `art/karte3/cockpit-ausgangswert.txt` (nichts da).

**Gebaut (14:32–15:01):** gemessen `art/karte3/cockpit-test.txt`, `art/karte3/cockpit-welt-test.txt`: Zeichenprotokolle (24 512 / 10 167 / 72 087 Befehle am Steuer, 38 100 am Rand) gleich dem alten Spiel; Ton, Sender, Neigen und Rutschen gleich (Abweichung 0 bzw. 2·10⁻¹⁵); in der Spieldatei Armaturenbrett zu 96 % im unteren Drittel, Auge 0,30 m links und 0,88 m hoch, Kamera oben bis Höhe × 1,4 bei 71 km/h und 5 m voraus, Nicken −0,85 beim Bremsen, Rollen 0,51 und 60 Spurstücke bei Handbremse, Motor 48 → 136 Hz, Rütteln 0,21 beim Aufprall. Unterwegs: F60 (Modul vor dem Prüfer geschrieben).

## 10. Fassung 5 – Entwurf zum Okay: realistisch und spaßig wie GTA (Auftrag 2026-11-18-1536, „Fühlt sich nicht ganz wie damals an, auch das driften nicht“ / „es muss sich nicht direkt wie damals anfühlen. es sollte einfach bisschen realistisch sein und spaß machen wie in gta, wir haben auch studien durchgeführt“)
**Nicht gebaut.** Ziel ab 15:37 nicht mehr „wie das alte Spiel“, sondern etwas realistisch und spaßig nach den GTA-Studien.

**Was heute anders ist als gewollt (nachgewiesen, 18.11., 15:40):**
1. **Die Physik ist die des alten Spiels – und die ist nicht realistisch.** Rostlaube: Spitze 71 km/h, 0–50 km/h in 2,7 s, **Bremsweg aus 50 km/h 1,9 m** (`art/karte3/fahren-test.txt`). Gefahrenbremsung nach Fahrschul-Faustformel: rund 12 m. Drift entsteht aus einer Formel (`src/k3/fahren.js` `bodenSchritt`: Querschlupf wird mit `exp(−grip·dt)` gedämpft, die Nase wird zur Fahrtrichtung gezogen), nicht aus Reifen und Achsen.
2. **Verzögerung:** Lenken wird erst 133 ms später sichtbar statt 100 ms im alten Spiel (gemessen bei 60 und 144 Bildern/s, `/tmp`-Messung mit der alten Formel). Ursache: fester Schritt 1/30 s – die Eingabe wirkt erst beim nächsten Schritt (`fahren.js` Z. 115–117), gezeichnet wird zwischen dem vorletzten und letzten Schritt (Z. 123).
3. **Kamera hinter dem Auto** folgt der Wagennase mit 2,6/s (`welt_motor.html` Z. 517) und steht 7–9,7 m hinter dem Wagen, 2,8 m hoch (Z. 409). Beschlossen waren die GTA-3-Werte (`sichten-animationen.md` 2a: Diagonale + 0,1 + Zoom, also rund 5,9 m bei mittlerem Zoom; Ziel Dachhöhe − 0,1 m) – nie eingebaut. Von oben nutzt der Motor seit 14:32 den Zoom des alten Spiels statt GTA 3 (24 m im Stand bis 56 m bei voller Fahrt, Blick voraus).
4. Geprüft und **kein** Unterschied: Bildausschnitt von oben (altes Spiel 45 m hoch sichtbar bei 1080 Zeilen, Karte 3 46 m), Untergrund (Gras 0,8 wie alt).

**Vorschlag (Neubau der Fahrphysik, nicht Flicken):**
- **Wagen mit zwei Achsen und Reifen** (Vorbild GTA 3, `re3-studie.md` Abschnitt 6): Haftung je Achse aus dem Schräglaufwinkel, Gewicht wandert beim Bremsen nach vorn und beim Gasgeben nach hinten, Handbremse sperrt die Hinterräder. Drift entsteht dann von selbst (Heck bricht aus, Gegenlenken fängt ihn), statt aus einer Formel.
- **Federung** für Nicken und Rollen (GTA 3: vier Federbeine) statt der Neige-Formel von 14:32.
- **Fahrwerte als Tabelle in echten Einheiten** je Wagen (Masse, Spitze, Anzug, Bremse, Lenkeinschlag 30–35°, Haftung, Antrieb vorn/hinten; Spannweiten aus `re3-studie.md` Abschnitt 28). Die 17 Wagen des alten Spiels bleiben als Namen und Rangfolge (schwach bis stark).
- **Zielwerte Kleinwagen (Vorschlag, GTA-schnell statt echt-langsam):** Spitze 120 km/h, 0–50 km/h in 3,5–4,5 s, Bremsweg aus 50 km/h 10–13 m, Kurve bis rund 0,9 g Querbeschleunigung, Handbremse bei 50 km/h dreht den Wagen kontrollierbar, Gegenlenken fängt ihn.
- **Eingabe je Bild, fester Teilschritt 1/120 s:** Verzögerung höchstens so groß wie im alten Spiel.
- **Kamera nach GTA 3** (`sichten-animationen.md` 2a, beschlossen „übernehmen“): hinter dem Auto Abstand aus der Wagendiagonale, drei Zoomstufen; von oben 24–56 m mit Blick voraus.
- **Bleibt:** Ego am Steuer, Armaturen, Ton, Radio, Spuren, Rütteln (Auftrag 1432), Stoß an Wänden (neu gerechnet mit den echten Massen).

**Prüfung vorher** (`test/k3-fahren.cjs` neu gefasst): Messfahrten mit den Zielwerten oben (je Wert eine Grenze), Bildrate egal (20/60/144), Verzögerung ≤ 100 ms, Drift-Probe (Handbremse bei 50 km/h: Drehung über 60° in 1,5 s, mit Gegenlenken wieder geradeaus ohne Dreher), Gegenprobe je Prüfung. Ausgangswert: Physik von heute. Welttest wie bisher (kein Durchfahren, Stoß).

**Fragen an den Projektinhaber:**
1. Schaltung: Gänge von Hand wie im alten Spiel (1/2/3/R) behalten, oder Automatik wie in GTA mit Schalten als Wahl?
2. Zielwerte oben – passen sie, oder lieber näher an echt (Trabant/Wartburg 1996: deutlich langsamer)?
3. Kamera hinter dem Auto: der Fahrtrichtung folgen oder der Wagennase (heute)?

## 11. Fassung 5 gebaut (Auftrag 2026-11-18-1544, „1. Okay 2. Gänge von hand wie bis her bis 4 Gänge, mit eigenem Rückewärtsgang wie jetzt. Automatik einschaltbar als Option. 3. Es muss nicht sehr realistisch sein, angelehnt ist gut. 4. Studienorientiert“)
**Entscheidungen 15:44:** Neubau nach Abschnitt 10; Gänge 1–4 von Hand und R, Automatik als Wahl; Zielwerte „angelehnt“ wie vorgeschlagen; Kamera nach den Studien.

**Gebaut:**
- `src/k3/fahren.js` Fassung 5 (Fassung 3/4 in git): Wagen mit zwei Achsen, Reifen-Seitenkraft aus dem Schräglauf (gesättigt bei Haftung × Last), Last je Achse mit Gewichtsverlagerung, Antrieb hinten im Reibkreis, Bremse 65/35, Lenkeinschlag 33° und mit dem Tempo kleiner, unter 1,5–4 m/s wie auf Schienen, Federung (Feder mit Dämpfung, schwingt einmal nach) für Nicken und Rollen, Stoß an Wänden in kg und m. Teilschritt 1/120 s, Eingabe wirkt im selben Bild. `k.c` liefert Ego, Armaturen, Ton und Spuren die Werte wie bisher (Kacheln).
- **Fahrwerte Rostlaube** (Tabelle `WAGEN`, eigene Wahl, kippbar): 850 kg, 3,6 × 1,5 m, Radstand 2,4 m, 56 % vorn, Schwerpunkt 0,55 m, Spitze 120 km/h, Bremse 8,6 m/s², Haftung 1,0 vorn / 1,1 hinten, Antrieb hinten. Gänge gehen bei 36/60/84/106 % der Spitze aus, R bei 32 %. Die anderen 16 Wagen des alten Spiels sind (noch) nicht übertragen.
- **Automatik** (Taste **T**): schaltet hoch bei 92 % der Gangspitze, runter unter 50 % des Gangs darunter; R bleibt von Hand.
- **Armaturen:** Kulisse mit vier Gängen (1/2 links, 3/4 Mitte, R rechts unten – eigene Wahl), „AUTOMATIK“ im Kasten, wenn an. Taste **4** im Auto = 4. Gang (Flug nur zu Fuß).
- **Kamera nach GTA 3** (`sichten-animationen.md` 2a): hinter dem Auto an der Schnur, Abstand Wagendiagonale + 0,1 m + Zoom (0,05 · 1,9 · 3,9 m, Mausrad; Start mittel = 5,9 m), Ziel Dachhöhe − 0,1 m; der Wagen zieht die Kamera hinter sich her, darum folgt sie der Fahrtrichtung. Von oben: Höhe × (1 + 40/30 × Tempo-Anteil), wie 24 → 56 m in GTA 3, mit unserem Regler; Blick bis 18 m × Tempo-Anteil voraus. **Eigene Wahl:** Blick hinter dem Auto 0,2 rad steiler als zu Fuß (die Studie nennt keine Höhe für das Auto); Bildwinkel unverändert (ob die 70° von GTA 3 waagrecht oder senkrecht gemeint sind, ist nicht geklärt).
- **Abweichung vom Entwurf:** Die Handbremse sperrt die Hinterräder **nicht ganz**: sie bremst hinten mit 60 % der Haftung und lässt 60 % Seitenhaftung. Ganz gesperrt drehte sich der Wagen aus 50 km/h in 1,5 s um über 180° und war nicht zu fangen.

**Unterwegs gefunden und behoben:**
- Gewichtsverlagerung rechnete mit der Änderung der Längsgeschwindigkeit im drehenden Wagen (enthält die Drehung) – im Drift wanderte fast alles Gewicht nach vorn, das Heck verlor den Halt, der Wagen drehte sich mehrfach. Jetzt aus der Beschleunigung in der Welt.
- Die Prüfung der Kurve maß die Querbeschleunigung aus der Drehung der Wagennase (beim Rutschen viel schneller als die Bahn, „4,5 g“); jetzt aus der Drehung der Bewegungsrichtung (F41: messen, was gemeint ist).
- Autopilot im Welttest blieb dreimal mit Gas stehen: `welt.frei` sperrte einen Prüfpunkt des Motors, den der Stoß nicht prüfte – kein Herausschieben, jeder Schritt wurde zurückgesetzt. Jetzt prüft der Stoß auch die Punkte der Welt (`welt.proben`). Stöße unterwegs 631 → 72.
- Die Treue-Prüfungen gegen die Formel des alten Spiels (Bahn, Neigen, Rutschen) entfallen mit der Entscheidung 15:37 – das Ziel ist ein anderes, keine Lockerung. Ego am Steuer, Armaturen (alte Kulisse) und Ton werden weiter gegen den alten Code geprüft.

**Gemessen** (`art/karte3/fahren-test.txt`, Ausgangswert `fahren-ausgangswert-f5.txt`): Spitze je Gang 43/70/96/116 km/h (vorher 31/51/71/–); 0–50 km/h in 4,1 s von Hand und mit Automatik (vorher 1,8 s); Bremsweg aus 50 km/h 11,3 m (vorher 1,9 m); Kurve bei 60 km/h bis 0,99 g, Schwimmwinkel 2°; Drift 96° in 1,5 s, nach 3,1 s mit Gegenlenken wieder geradeaus, insgesamt 113°; Lenken sichtbar im nächsten Bild (vorher 2 Bilder); Federung nickt −1,2 und schwingt auf +0,18 nach; Rechenzeit 6,5 µs je Teilschritt. Gegenprobe (Bremse halbiert, Haftung hinten × 3) schlägt an. Welt (`fahren-welt-test.txt`, `cockpit-welt-test.txt`): kein Durchfahren, Stoß frontal 13–16 %, schräg 88–96 %, Autopilot 10,2 km ohne Hänger, Kamera 5,90 m an der Schnur und 1° neben der Fahrtrichtung, Automatik schaltet selbst.

## 12. Rückmeldung zu Fassung 5 (18.11., 16:54, Auftrag 2026-11-18-1654)
„Fahren ist noch zu realistisch, man sollte schon noch spaß haben und harte kurven driften können. so geht das nicht, das können wir aber später machen.“ **Offen für später:** Fahrgefühl arcadiger – harte Kurven driftbar (z. B. mehr Lenkeinschlag bei Tempo, Heck lässt mit Gas und Lenken kommen, Drift hält länger, weniger Tempoverlust im Drift). Vor dem Bau: neue Zielwerte für den Drift mit dem Projektinhaber, dann Prüfung zuerst.

## 13. Fassung 6 – Entwurf zum Okay: Drift ausbrechen lassen und halten (Auftrag 2026-11-18-2010)
Wortlaut: „an sich ist die fahrphysik cool, aber das auto bricht schnell aus und fängt sich dann nicht mehr richtig. wenn man schneller um eine kurve driften will wäre es cool, wenn er zwar ausbrechen würde, man den drift aber gut halten kann.“ Dazu die PDF „Stadtverkehr – Fahrphysik, KI-Spezifikation“ des Projektinhabers als Hilfe. **Nicht gebaut.**

**Gemessen (18.11., 20:15, Rostlaube Fassung 5, freie Fläche, Skript `/tmp/mess/drift.cjs`, nichts geändert):**
| Was | Heute | Ursache im Code (`src/k3/fahren.js`) |
|---|---|---|
| Drift halten: 60 Einstellungen (Gang 2/3, Gas 0,3–1, Gegenlenken 0–1) nach Einleiten mit Handbremse bei 45 km/h | **0 von 60** halten 15–60° über 3 s: entweder Dreher (80–180°) oder sofort gerade (≤ 6°) | kein Zustand dazwischen – siehe die nächsten drei Zeilen |
| Gegenlenken möglich | voll links bei 40 km/h 20°, 60 km/h 14°, 80 km/h 9° | Z. 61: Lenkeinschlag ÷ (1 + (u/14)²) gilt auch fürs Gegenlenken; ein Drift von 30° lässt sich mit 14° nicht ausrichten |
| Heck im Rutschen | Seitenhaftung hinten fällt nach der Spitze (6°) auf 0,81 bei 20°, 0,71 bei 40°, 0,65 bei 80° | Z. 42: Reifenkurve `sin(1,6·atan(…))` fällt stark ab – einmal drüber, kommt das Heck nicht zurück |
| Gas und Lenken lassen das Heck kommen | **nein**: Vollgas Gang 2/3 und voll eingelenkt bei 50 km/h – Schwimmwinkel 2° | Z. 19: Haftung hinten 1,1 > vorn 1,0 und Reifen hinten steifer (14 gegen 9) – der Wagen schiebt über die Vorderräder; ausbrechen nur mit Handbremse |
| Tempo im Drift | 45 km/h → 3–24 km/h nach 4 s | quer stehende Vorderräder bremsen voll (Seitenkraft zeigt nach hinten), keine Hilfe |
| Grip-Kurve (zum Vergleich) | 50 km/h voll eingelenkt, Gas 0,6: Schwimmwinkel 1,4°, Tempo gehalten | soll so bleiben |

Kurz: Normal untersteuert der Wagen stark, mit der Handbremse kippt er in einen Zustand, aus dem ihn zu wenig Lenkeinschlag und ein zu stark abfallendes Heck nicht mehr zurückholen.

**Vorschlag Fassung 6 (Umbau der Abstimmung, kein Neubau des Modells; Vorbild die PDF Abschnitte 1, 3.4, 4, 5 und Driver: San Francisco / Forza als Spielgefühl):**
1. **Gegenlenken immer voll:** die Kürzung des Lenkeinschlags mit dem Tempo gilt nur zur Kurveninnenseite; gegen die Drehrichtung bis 35° (PDF: 35° → 12° nur beim Einlenken).
2. **Gegenlenk-Hilfe** (PDF: „Countersteer-Assist“): im Drift richten sich die Vorderräder von selbst ein Stück zur Fahrtrichtung aus; Stärke einstellbar.
3. **Heck rutscht gutmütig:** Reifenkurve hinten mit flacherem Abfall (Pacejka mit E-Wert, PDF 3.4) – im Rutschen bleiben rund 85–90 % Seitenhaftung, damit Gas den Winkel steuert.
4. **Balance:** Haftung hinten knapp unter vorn (PDF Tabelle: 1,05 vorn / 1,00 hinten) – Gas und Lenken in Gang 1–2 lassen das Heck kommen.
5. **Gierdämpfung** (PDF 5: Stabilitäts-Assistent) erst über einem Driftwinkel von rund 50°: fängt den Dreher ab, lässt den Drift darunter frei.
6. **Weniger Tempoverlust im Drift** (je nach Antwort auf Frage 3).
7. Bleibt: Modell mit zwei Achsen, Federung, Gänge, Automatik, Bremsweg, Grip-Kurve, Kamera, Ego, Ton.

**Prüfung vorher** (`test/k3-fahren.cjs` erweitert, Ausgangswert = Tabelle oben):
- D1 Drift halten: aus 50 km/h mindestens eine feste Einstellung von Gas und Gegenlenken hält 20–45° über 3 s (heute 0 von 60), und es gibt einen breiten Bereich dafür (mindestens 6 der 60).
- D2 Abfangen: Gas weg und Lenkung gerade → nach höchstens 1,5 s Driftwinkel unter 5°, ohne Dreher.
- D3 Dreher bleibt möglich: Handbremse und voll eingelenkt ohne Gegenlenken dreht über 90°.
- D4 Gas und Lenken in Gang 1–2 bei 30–50 km/h bringen das Heck über 15° (heute 2°).
- D5 Tempo nach 3 s Drift: Grenze nach Antwort auf Frage 3 (heute 15–24 km/h aus 45).
- D6 Grip unverändert: Kurve bei 60 km/h 0,9–1,0 g, Bremsweg aus 50 km/h 10–13 m, 0–50 km/h 3,5–4,5 s.
- Gegenprobe je Prüfung (Fassung 5 muss D1, D4 nicht bestehen).

**Fragen an den Projektinhaber:** in der Antwort zum Auftrag 2026-11-18-2010 (Fragerunde nach Regel 19:51).

**Antworten 20:18 (Auftrag 2026-11-18-2018, Auswahlfenster):** 1. Nur Handbremse 2. Einleiten mittel 3. Tempo im Drift etwas 4. bis etwa 45° 5. Gegenlenk-Hilfe mittel 6. Dreher bleibt 7. Lenkung wie in der PDF 8. Grundgerüst für alle 17 Wagen. Vorschlag 4 (Balance, Heck mit Gas) entfällt mit Antwort 1.

### Fassung 6 gebaut (18.11., 20:23–20:39, Auftrag 2026-11-18-2018)
- **Prüfung zuerst:** `test/k3-drift.cjs` (D1–D8), Ausgangswert Fassung 5 in `art/karte3/drift-ausgangswert-f5.txt` (D1, D1b 0 von 60, D5, D7, D8 nicht bestanden). Beim ersten Lauf war das Vorzeichen des Driftwinkels im Testfahrer falsch (Drift nach links ergibt einen positiven Winkel) – vor dem Bau berichtigt, Ausgangswert neu gemessen.
- **`src/k3/fahren.js` Fassung 6:**
  - `einschlag()`: einlenken 35° bis 30 km/h, linear auf 12° bei 150 km/h (PDF); gegenlenken im Drift bis zum vollen Einschlag; Gegenlenk-Hilfe 0,45 × (Driftwinkel − 2°), nur wenn die Lenkung los ist oder gegen lenkt, nie mit Handbremse.
  - **Drift-Zustand** (`k.drift`): beginnt nur mit der Handbremse ab 10° und 15 km/h, endet unter 5° oder 10 km/h. Nur darin: Gas nimmt dem rutschenden Heck Seitenhalt (`drift_gas` 1, volles Gegenlenken gibt 15 % zurück, `gegen_halt`), weichere Reifenkurve hinten (`form_drift` 1,2), Dämpfung der Drehung ab 8° (`drift_gier` 3/s), Tempoverlust 0,4 m/s² bei 45° (`drift_verlust`). Gierdämpfung über 45° (`gier` 3/s) außer mit Handbremse.
  - Handbremse: hinten 70 % Bremse, keine Seitenhaftung (Fassung 5: 60 % / 60 %).
  - **17 Wagen** als Grundgerüst (`GRUND` und je Wagen die Abweichungen; Namen und Rangfolge der Spitze aus dem alten Spiel, Zahlen eigene Wahl: z. B. Turbo GT 230 km/h, Linie 9 10,5 t, Räumpanzer 20 t; Mofa fährt vorerst wie ein Wagen, 210 kg mit Fahrer). Im Spiel fährt weiter nur die Rostlaube.
- **Abgestimmt** mit Suchläufen gegen `k3-drift.cjs` und `k3-fahren.cjs` (Skripte in `/tmp`, nicht im Stand). Unterwegs verworfen: Gas lässt jedes rutschende Heck frei (brach auch ohne Handbremse aus, D4 81°) → Drift-Zustand; weichere Vorderreifen (Wagen drehte in normaler Kurve, 80°) → zurück auf 1,6; schnelleres Gegenlenken (keine Wirkung) → entfernt.
- **Gemessen** (`art/karte3/drift-test.txt`, `fahren-test.txt`): D1 hält 28–47° über 3 s, D1b 8 von 60, D2 Abfangen nach 0,67 s, D3 Dreher 96°, D4 4°, D5 39 km/h (aus 45), D6 20° / 30°, D7 35 / 25,4 / 12°, gegen 35°, D8 17 Wagen ohne Befund. Alte Prüfung: alles grün, Kurve 0,80 g, Bremsweg 11,3 m, 0–50 in 4,1 s, Handbremse dreht 61° in 1,5 s. Gegenproben schlagen an. Knapp: D5 (39 von höchstens 40), Probe 6 (61 von mindestens 60).
- **Nicht geprüft, Auskunft:** bei 70–90 km/h wird der Winkel mit dem einfachen Testfahrer größer (bis 66°) und das Tempo fällt stärker (90 → 30 km/h); abfangen geht jedes Mal.
- **Spieldatei:** `shapely` fehlt in dieser Arbeitsumgebung (kein Netz für Pakete), `stadt.py`/`welt3.py` laufen nicht. Darum `tools/karte3/fahren_tausch.py`: tauscht in `dist/der-block-karte3.html` genau den eingebetteten Text von `fahren.js` (Fassung 5, einmal vorhanden) und die Soll-Texte, fügt „Test: Fahren – Drift Ecke“ nach derselben Regel wie `welt3.py` ein. `welt3.py` ist mitgeändert – der nächste volle Bau ergibt dasselbe. Welttest Fahren ok (Gegenprobe schlägt an), Ladetest „Neu zum Testen“ ok. Sturzkarte nicht neu (Welt unverändert).

## 14. Turbo GT als Referenz, Wagen wählbar (Auftrag 2026-11-18-2050, „ok, das auto ist viel zu langsam, ich will den turbo gt als referenz.“)
**Auswahl 20:52:** 1. Wagen wählbar im Entwickler-Menü 2. Werte Turbo GT passen (220 km/h, 0–100 in 4,6 s) 3. Drift beim Turbo GT eigens prüfen 4. Rostlaube bleibt langsam.
- **Prüfung zuerst:** `test/k3-drift.cjs --wagen sport` (Proben mit 70–80 km/h, D5 41–62 km/h aus 70 nach 3 s, D4 bei 40/80 km/h, dazu D9 Spitze 200–240, 0–100 4–5,5 s, Bremsweg 8–14 m). Ausgangswert `art/karte3/drift-ausgangswert-gt.txt`: D1 (Schwankung 21°), D5 (wurde im Drift schneller: 75 → 82 km/h), D4 (brach ohne Handbremse aus, 75°) nicht bestanden.
- **Gebaut:** sanfte Antriebsschlupfregelung `asr` 0,85 für alle Wagen (außerhalb des Drifts höchstens 85 % der Haftung hinten als Zug; PDF 4 „sanftes ESP“) – D4 Turbo GT 2°, Rostlaube unverändert (0–50 in 4,1 s). Turbo GT eigene Drift-Werte `drift_verlust` 3,5, `drift_gier` 3,5 (Suchlauf). Höhe je Wagen (`hoehe`) für den Kasten im Spiel.
- **Gemessen** (`art/karte3/drift-test-gt.txt`): Turbo GT hält 27–43°, D1b 8 von 60, 75 → 55 km/h nach 3 s Drift, abfangen nach 0,7 s, D9 221 km/h / 4,9 s / 9,9 m. Rostlaube: `k3-drift` und `k3-fahren` weiter grün. Ohne Handbremse bis 180 km/h unter 5° Schwimmwinkel.
- **Motor** (`tools/welt_motor.html`): Auswahlliste oben im Entwickler-Menü (17 Wagen mit Spitze), Wahl stellt den Wagen neben dich und setzt dich hinein; Start mit dem Turbo GT. Spieldatei per `fahren_tausch.py` (jetzt auch geänderte Motorzeilen). `test/k3-cockpit-welt.cjs` wählt ausdrücklich die Rostlaube (seine Grenzen – Kamera-Abstand 5,5–6,3 m, Fahrt von 10 s Vollgas an der Geraden – gelten für sie; mit dem Turbo GT fuhr der Lauf mit 160 km/h gegen eine Wand). Neuer Test `test/k3-wagenwahl.cjs`: alle 17 fahren.
- **Nicht geprüft:** Drift der übrigen 15 Wagen (nur Grundwerte und Losfahren); Bus, Laster, Panzer fahren als Kasten mit Pkw-Physik.

## 15. Fassung 7 – Entwurf zum Okay: enge Drifts, schnellere Lenkung (Auftrag 2026-11-18-2120, „die kurve in der man driftet ist viel zu groß für die engenwikel und straßen, es lenkt sich auch ein bisschen zu schwerfällig. es darf unrealistischer sein, aber muss gut zu kontrollieren sein“)
**Gemessen 21:20 (Fassung 6, freie Fläche):** Driftkreis Turbo GT bei 50 km/h rund 16 m, bei 75 km/h rund 36 m; Grip-Kurve voll eingelenkt Turbo GT 50 km/h 36 m, 75 km/h 70 m, Rostlaube 50 km/h 21 m. Lenkung 0,23 s bis 90 % Einschlag, Einschlag 35° / 31° / 25° bei 30 / 50 / 80 km/h. Wohnstraße: Fahrbahn 6 m (Hamburg Karolinenviertel) – eine 90°-Ecke braucht 8–12 m Radius.

**Antworten 21:20–21:25 (Auswahlfenster):** 1. Driftkreis sehr eng, 6–8 m 2. Weg: beides etwas (mehr Haftung im Drift und Fahrtrichtung folgt der Nase) 3. Grip-Kurven deutlich enger 4. Lenkung schneller und mehr Einschlag bei Tempo 5. enger Drift bei 40–50 km/h 6. Drift kostet kaum Tempo 7. Tastatur 8. Sprungpunkte an engen Ecken mit Prüfung in der Welt.

**Zielwerte (Prüfung vorher, `test/k3-drift.cjs` neu gefasst, für Rostlaube und Turbo GT):**
- E1 Enger Drift: Einleiten bei 40–50 km/h, gehalten mit der Tastatur – Radius der Bahn 6–8 m; bei 75 km/h höchstens 15 m.
- E2 Tempo im Drift „kaum“: nach 2 s gehaltenem Drift noch mindestens 85 % des Tempos (heute rund 75 %).
- E3 Grip-Kurve ohne Handbremse: voll eingelenkt bei 50 km/h höchstens 15 m Radius (Turbo GT heute 36 m), kein Ausbrechen (D4 bleibt).
- E4 Lenkung: 90 % Einschlag nach höchstens 0,1 s; Einschlag 35° bis 30 km/h, rund 30° bei 80 km/h (D7 neu nach Antwort 4).
- Bleiben: D1 halten (Winkel 25–50°), D2 abfangen, D3 Dreher ohne Gegenlenken, D4 nur Handbremse, D6 Einleiten mittel, Grundwerte (Spitze, Anzug, Bremsweg).
- E5 Welt: neue Sprungpunkte „Test: Fahren – enge Ecke“ an echten 90°-Ecken von Wohnstraßen; Testfahrer driftet mit 45 km/h durch die Ecke und bleibt auf der Fahrbahn (kein Stoß, Wagen danach in der neuen Straße).

**Vorschlag Weg (Simcade-Schicht, kippbar):** im Drift-Zustand zieht die Fahrtrichtung mit einstellbarer Rate zur Wagennase (Arcade-Anteil) und die Seitenhaftung im Drift steigt (Physik-Anteil); Grip-Kurven über mehr Seitenhaftung und weniger Untersteuern (Haftung vorn); Lenkrate 25/s statt 10/s. Abstimmung mit Suchläufen gegen die Prüfung, Gegenprobe Fassung 6.

**Grenzen:** 6–8 m bei 45 km/h entspricht rund 2,5 g – gewollt unrealistisch. Wie es sich anfühlt, prüft nur der Projektinhaber.

### Zwischenstand Fassung 7 als Probe (18.11., 21:28–21:59, Auftrag 2026-11-18-2128-fahren, Okay „Passt, los“)
- **Prüfung zuerst:** E1–E4 in `test/k3-drift.cjs`, D7 neu (35° / 30° / 23°), D5 ersetzt durch E2 („kaum“). Ausgangswert Fassung 6: `art/karte3/drift-ausgangswert-f6-klammer.txt`, `…-sport.txt` (E1–E4, D7 nicht bestanden).
- **Gebaut** (`src/k3/fahren.js`): Lenkrate 25/s (`lenk_rate`), Einschlag 35° → 23° bei 150 km/h; Seitenhaftung ×1,3 (`quer`, Turbo GT 1,7); im Drift-Zustand Zug der Fahrtrichtung zur Nase (`nase` 0,9, wächst mit dem Tempo, nicht bei gezogener Handbremse), weniger Seitenhalt hinten (`drift_quer`), bremsende Reifenkraft zu 80 % weg (`drift_erhalt`); kein Tempoverlust-Zuschlag mehr; Handbremse bremst hinten 75 %. Neu, aber **aus** (Wert 0): Gegenlenk-Dämpfung `gegen_gier` und Drift-Lenkung `drift_lenk` („der Wagen dreht nur, solange gelenkt wird“).
- **Gemessen** (`art/karte3/drift-test.txt`, `drift-test-gt.txt`): Rostlaube Drift-Kreis 7,7 m bei 45 km/h, 12,2 m bei 75; nach 2 s noch 88 %; Grip-Kurve 12,4 m bei 50 km/h; Lenkung 83 ms; Drift halten 28–48°. Turbo GT 6,3 / 11,2 m, 97 %, Grip-Kurve 11,7 m, halten 32–49°. `k3-fahren` grün (Gegenprobe jetzt mit ausgeschalteten Drift-Mitteln, sonst schlug die Drift-Probe nicht mehr an).
- **Nicht bestanden:** E6 (nachgetragen nach dem ersten Welttest, strenger): nach einer 90°-Drift-Ecke überschießt die Nase – Rostlaube 45°, Turbo GT 105° (dreht sich ein, wenn nach der Ecke wieder Gas kommt). Welttest `test/k3-ecke-welt.cjs` (neu, zwei Ecken zwischen Wohnstraßen in der Nordvorstadt, `tools/karte3/fahren_orte.py`): Rostlaube schafft beide (4 bzw. 2 von 19 Einlenkpunkten, 36–39 km/h am Ausgang), Turbo GT keine. Gegenprobe des Welttests schlägt nicht an (mit der engeren Grip-Kurve kommt die Rostlaube auch ohne Drift-Mittel durch) – Test unterscheidet Drift und Abbiegen noch nicht.
- **Versucht und zurückgestellt:** reine Abstimmung (Suchläufe über `drift_gas`, `gegen_halt`, `drift_gier`, `gegen_gier`): Halten mit Vollgas und Abfangen nach der Ecke widersprechen sich. Drift-Lenkung `drift_lenk`: E6 gelöst (Überschießen 8–19°), aber Tempo nach 2 s nur 75–78 % und Halten schlechter.
- **Probedatei** `dist/der-block-karte3-probe-fahren7.html` (per `fahren_tausch.py` aus der Hauptspieldatei; Sprungpunkte „Test: Fahren – enge Ecke rechts/links“). Hauptspieldatei unverändert (Fassung 6 mit Turbo GT). Welt-, Wagenwahl-, Cockpit- und Ladetest der Probe grün.
- Testfahrer im Welttest (vor dem Abstimmen geändert, Bedingungen gleich): hält beim Anlauf 45 km/h und die Spur, Handbremse bis 15° quer (höchstens 0,8 s), Einlenkpunkt gemessen zur Ausfahrtsspur, nach dem Drift zur Straßenmitte, 8 s Laufzeit.

## 16. Fassung 8 – Neubau der Drift-Schicht zum Okay (Auftrag 2026-11-18-2210-fahren, Rückmeldung 22:10 zur Probe 7)
Wortlaut: „lenkung … arcadiger, nicht zu viel aber spürbar. der drift könnte noch ein bisschen enger gehen. man fängt den wagen nicht so gut ab, wenn man einmal fast quer steht“. Auswahl: Wagen dreht direkter ein; Drift 4–5 m; Gegenlenken fängt schnell.

**Prüfung zuerst (gebaut, `test/k3-drift.cjs`):** E1 4–5 m bei 45 km/h (≤ 12 m bei 75), E3 Grip-Kurve 8–10,5 m bei 50 km/h, E7 Ansprechen ≤ 0,25 s, D7 30–34° bei 80 km/h, R1 Abfangen aus mindestens 65° mit Gegenlenken in ≤ 1 s unter 10° ohne Pendeln (mit und ohne Gas); `k3-fahren` Kurve bis 2,5 g (vorher 1,1 g – Wunsch). Ausgangswert Fassung 7: `art/karte3/drift-ausgangswert-f7-klammer.txt` / `-sport.txt` – R1 mit Gas 1,4 s (bestätigt die Rückmeldung), E1 7,7 / 6,3 m, E3 12,4 / 11,7 m, E6 offen.

**Drei-Flicken-Grenze erreicht (CLAUDE.md 3).** Seit Fassung 6 sitzt die Drift-Schicht auf der Reifenphysik und wurde mit immer neuen Stellschrauben geflickt (drift_gas, drift_gier, gegen_halt, drift_quer, nase, drift_erhalt, gegen_gier, drift_lenk, grip_lenk). Suchläufe 22:15–22:20 (Gitter und Zufallssuche über 16 Werte): jeder Hebel verschiebt die anderen Ziele – Gegenlenk-Dämpfung fängt schneller (R1 1,1 s), macht das Halten unruhig (D1 22–43°); mehr Zug zur Nase macht den Kreis enger (5,3 m), schwächt das Einleiten (D6); mehr Haftung macht die Grip-Kurve enger (9 m), lässt den Wagen ohne Handbremse ausbrechen (D4). Kein Satz erfüllt alles.

**Vorschlag Neubau (Arcade-Drift als eigener Zustand, Grip-Fahren bleibt Physik):**
1. **Drift-Zustand** wie bisher nur über die Handbremse (ab rund 10° quer und 15 km/h), endet unter 5° oder 10 km/h.
2. **Im Drift rechnet der Wagen nicht mehr über Reifen, sondern direkt** (kinematisch): Drehrate aus der Taste mit kurzer Verzögerung (rund 0,1 s): **einlenken** → enger Kreis (4–5 m bei 45 km/h, wächst mit dem Tempo); **los** → der Winkel bleibt, wie er ist (Drift halten ohne Antippen); **gegenlenken** → die Nase dreht schnell zurück zur Fahrtrichtung (aus 70° in unter 1 s), ohne Pendeln.
3. **Fahrtrichtung** zieht mit fester Rate zur Nase; **Tempo** sinkt im Drift nur leicht (kaum), Gas hält es.
4. **Grip-Fahren** bleibt die Reifenphysik von Fassung 7, dazu „direkter eindrehen“ (Drehrate folgt dem Einschlag, begrenzt auf rund 2 g) – getrennt abgestimmt, ohne dass es den Drift berührt.
5. Übergänge weich (Wagen springt nicht beim Wechsel Drift ↔ Grip).
- **Prüfung:** alle D- und E-Prüfungen, R1, E6, Welttest enge Ecken (beide Wagen), Gegenprobe; D1b neu gefasst (mit „los hält den Winkel“ hält fast jede Einstellung – Prüfung dann: Winkel wählbar 20–60°).
- **Grenzen:** Im Drift fühlt es sich wie ein Arcade-Spiel an (berechenbar, aber nicht mehr physikalisch); Stöße und Federung bleiben. Wie es sich anfühlt, prüft nur der Projektinhaber.

### Fassung 8 gebaut (18.11., 22:23–22:34, Auftrag 2026-11-18-2223-fahren, Okay „Ja, so bauen“)
- **`src/k3/fahren.js`:** neue Funktion `driftSchritt()` – im Drift-Zustand (nur nach der Handbremse) keine Reifenkräfte, sondern direkt: Fahrtrichtung zieht mit `drift_zug` 5/s zur Nase; Drehrate folgt mit `drift_tau` 0,08 s dem Ziel aus der Taste – einlenken: Kreis `drift_r` 4,5 m bei 45 km/h (wächst mit dem Tempo), los: Winkel bleibt (mit Gas), ohne Gas richtet `drift_aufricht` auf, gegenlenken: `drift_zurueck` 2,4 rad/s zurück, kurz vor null weich; Tempo: `drift_verlust` 0,6 m/s² × sin(Winkel), Gas schiebt mit `drift_schub` 0,65 des Anzugs. **Entfernt:** drift_gas, gegen_halt, drift_quer, nase, nase_max, drift_erhalt, drift_gier, gegen_gier, drift_lenk, drift_r_min, alter drift_verlust (Flicken aus Fassung 6/7).
- **Grip-Fahren:** `grip_lenk` 0,6 (Turbo GT 1,6): Drehrate zieht zur geometrischen Drehrate, höchstens `grip_g` 2,1 g; Seitenhaftung `quer` 1,4 (Turbo GT 1,9), Haftung hinten 1,25 (Turbo GT 1,3, damit er ohne Handbremse nicht ausbricht), Turbo GT `asr` 0,8 und `drift_r` 3,8.
- **Prüfungen berichtigt (vor dem Abstimmen erkannt):** E6 rechnete die seitliche Abweichung falsch herum (der Testfahrer lenkte von der Linie weg) – berichtigt; seitdem misst E6 sinnvoll (Fassung 7: Rostlaube 47°). Gegenprobe des Welttests: mit der engen Grip-Kurve kommt man auch ohne Drift durch die Ecken – Gegenprobe jetzt ein Wagen, der kaum lenkt (4°) und nicht driftet; schlägt an.
- **Gemessen** (`art/karte3/drift-test.txt`, `drift-test-gt.txt`, `fahren-test.txt`, `ecke-welt-probe8.txt`): Rostlaube Kreis 4,3 m bei 45 km/h / 6,1 m bei 75, Tempo nach 2 s 92 %, Grip-Kurve 9,8 m bei 50 km/h, Ansprechen 0,18 s, Abfangen aus 66–67° in 0,58 s (Gas voll), kein Pendeln, 90°-Ecke überschießt 24°, Halten 31–32°, 30 von 70 festen Einstellungen halten, ohne Handbremse 8,6°. Turbo GT Kreis 4,3 m, Grip-Kurve 8,3 m, Abfangen 0,60 s, Ecke 21°, ohne Handbremse 4,5°. Welt: beide Wagen schaffen beide engen Ecken (5–7 von 19 Einlenkpunkten, rund 45 km/h am Ausgang); Welt-, Wagenwahl-, Cockpit-, Ladetest grün. Knapp: E6 Rostlaube 24° (Grenze 25).
- **Probedatei** `dist/der-block-karte3-probe-fahren8.html`; Hauptspieldatei unverändert (Fassung 6 mit Turbo GT).

## 17. Zeitlupe und Rückwärts mit S (Auftrag 2026-11-18-2243-fahren, „zeitlupenmodus … leertaste … deaktiviert sich nach 3 sekunden“, „rückwärtsfahren (R) im automatikmodus auf die taste S“)
**Auswahl 22:45:** halbe Geschwindigkeit; ab 30 km/h, danach 3 s Pause; weich mit Anzeige; Rückwärts wie GTA.
- **Prüfung zuerst:** `test/k3-automatik.cjs` (A1–A4), `test/k3-zeitlupe-welt.cjs` (Z1–Z5); Ausgangswerte `art/karte3/automatik-ausgangswert.txt`, `zeitlupe-ausgangswert.txt` (beide nicht bestanden).
- **Gebaut:** `src/k3/fahren.js` – mit Automatik: S bremst; steht der Wagen und S bleibt 0,25 s gedrückt, Gang R, dann S Gas rückwärts und W Bremse; steht er wieder mit W, Gang 1. Ohne Automatik unverändert. `tools/welt_motor.html` – `zeitlupe()` am Anfang von `schritt()`: Leertaste im Auto ab 30 km/h, Zeitfaktor in 0,2 s weich auf 0,5, nach 3 s echter Zeit zurück, danach 3 s Pause; die ganze Welt läuft mit dem Faktor; Anzeige „ZEITLUPE x,x s“ oben; Hilfezeile ergänzt. `fahren_tausch.py` kann jetzt auch eingefügte Motorzeilen übertragen.
- **Gemessen:** A1 Stand nach 0,93 s, rückwärts danach 38 km/h; A2–A4 ok; Z1 50 %, Z2 weich (höchstens 0,08 je Bild), Z3 Anzeige, Z4 Pause, Z5 unter 30 km/h und zu Fuß nicht. Gegenproben: alte Fassung verfehlt A1 bzw. Z1/Z3/Z4.
- **Prüfungen angepasst:** Z2 misst den Zeitfaktor statt der Wagenuhr (die läuft in 1/120-s-Schritten und sprang je Bild zwischen 0 und 2); Ecken-Welttest 10 s Bildzeit statt 8 (die Handbremse löst jetzt die Zeitlupe aus) – beide Wagen schaffen beide Ecken (5–7 von 19).
- **Nicht gemacht:** Ton in der Zeitlupe (Motorgeräusch, Radio laufen normal weiter) – Frage für später.

## Quellen
- Wunsch und Reihenfolge: `entscheidungen.md`, 17.11., 18:45 und 17:59 (Stand 18.11.).
- Fahrphysik GTA 3: `re3-studie.md` Abschnitte 6 und 28 (Stand 13.11., über Kommentare gelesen, nicht im Wortlaut).
- Gänge, Wagenliste, Fahrwerte des alten Spiels: `erfahrungen.md` Abschnitt 3; `daten/erfahrung-altes-spiel.json` → `tabellen.CARS` (Stand 13.11.; Einheiten des alten Spiels, nicht Meter).
- Heutiger Code: `tools/welt_motor.html` Zeilen 459–475 und 314, `tools/karte3/welt3.py` Zeile 331 (gelesen 18.11., 03:05).
- Fester Spielschritt: `src/k3/fundament.js`, Test `test/k3-fundament.cjs` (18.11. nachts).
- Bremsweg: Faustformel der Fahrschule, **aus dem Gedächtnis**.
- Fassung 4: `alt/src/72-fp.js` (FPH, FP.frame, cockpit), `alt/src/80-ui.js` (Dash), `alt/src/30-audio.js` (Snd, STATIONS), `alt/src/60-game.js` (audio, shift, enterCar), `alt/src/70-render.js` (camera, streak), `alt/src/40-world.js` (stepCar Z. 108–131, collideTiles Z. 171), `alt/src/template.html` (#hDrive); `alt/art/fp/out/meta.json` (Stand 16.11., gelesen 18.11., 14:35–14:45).
- Wünsche zu Armaturen und Innenraum: `erfahrungen.md` Abschnitt 3 (Stand 13.11.).
- Fassung 5: `re3-studie.md` Abschnitte 6 und 28 (Stand 11.11., Fahrphysik über Kommentare gelesen, nicht im Wortlaut); `sichten-animationen.md` Abschnitt 2a (Kamerawerte GTA 3, gelesen im nachgebauten Quelltext 12.11.); `gta2-studie.md` (Kamera steigt beim Fahren). Bremsweg-Faustformel aus dem Gedächtnis.

- Fassung 6: PDF „Stadtverkehr_Fahrphysik_KI_Spezifikation“ des Projektinhabers (18.11., 20:10; 5 Seiten, gelesen ganz): Pacejka mit E-Wert (3.4), Kammscher Kreis (3.5), Haftung 1,05/1,00, Lenkwinkel 35° → 12°, Countersteer-Assist und Gierdämpfung (Abschnitte 1, 4, 5). Spieltitel darin nur als Gefühlsvorbild, nicht gemessen.

## Annahmen
- Das heutige Modell hängt an der Bildrate – geprüft am Code (Zeile 314 ruft `fahren(dt)` mit der Bildzeit; die Schrittzahl `n` teilt nur die Bewegung, Tempo und Lenkung rechnen mit dem ganzen `dt`). Die Größe der Abweichung ist nicht gemessen.
- Der Startwagen steht frei – **nicht geprüft**, vor dem Bau ansehen.
- Die Verkehrsautos halten vor dem Spielerauto – geprüft im Code (`verkehrSchritt`, `K3V.hindernisse` mit Radius 2,4 m im Auto); im Fahren selbst nicht gemessen.
- Werte des alten Spiels (`acc`, `top`, `turn`) lassen sich nicht direkt übernehmen (andere Einheiten) – geprüft: `top` 7–16,5, `len` 0,88–1,46, also Maßstab des alten Spiels.
- Fassung 4: Die Spieldatei hat ein Ego-Bild über der Welt (`#ego`, 2D) – geprüft im Code (`egoBild`), dort zeichnet jetzt auch das Steuer. Karte 3 hat keine Nacht – geprüft (kein Tageslicht im Motor), darum `nacht = 0`. Die Hupe des alten Spiels lag auf H; H ist im Motor das Entwickler-Menü – geprüft (`devSchalten`), darum G (frei, geprüft mit grep).
- Fassung 5: Die Zielwerte sind eigene Wahl („GTA-schnell“), nicht aus GTA-Daten gemessen – die Studie nennt nur Spannweiten (Spitze 110–240 km/h, Lenkeinschlag 30–35°). Ob ein Modell mit zwei Achsen hier flüssig genug rechnet, ist **nicht geprüft** (Messung im Bau, Ziel unter 0,1 ms je Schritt).
- Fassung 5 (gebaut): Wie sich das Fahren anfühlt, kann hier niemand prüfen – nur der Projektinhaber. Gemessen ist nur, ob die Zielwerte stimmen.
- Fassung 6: Gemessen auf freier Fläche ohne Welt, ohne Spieler am Steuer; die Tastatur gibt nur −1/0/1 – feste Einstellungen zwischen 0 und 1 entsprechen Antippen. Ob sich der Drift gut anfühlt, prüft nur der Projektinhaber.
