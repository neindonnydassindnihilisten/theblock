# Bauzettel: Fundament, Spurnetz, Gehwege, Bevölkerung und Verkehr für Karte 3 (Fassung 2, 18.11.2026, 02:49; Auftrag 2026-11-18-0048, Nachtarbeit)

**Status: gebaut als Rohbau mit Tests, ohne Okay im Einzelnen.** Grundlage: Auftrag 00:48 („mach du aber ruhig weiter … Du brauchst meine Entscheidungen nicht“), 00:52 („Mach bitte danach mit Verkehr, Bevölkerungssimulation und so weiter“), 00:57 („Entscheide nach deinen Vorschlägen“). Jede eigene Wahl steht in Abschnitt 3 als **entschieden nach Vorschlag (18.11. nachts)** und kann einzeln gekippt werden.
**Ehrlich zur Reihenfolge:** Dieser Bauzettel ist in derselben Nacht wie der Code geschrieben, nicht vorher. Die Prüfer entstanden direkt nach den Generatoren, vor dem Einbau ins Spiel. **Fassung 1 (01:47) war zu optimistisch:** Der zweite Prüfer (02:00) fand Zähler, die nie anschlagen konnten, und echte Zusammenstöße, die darum nicht auffielen (Fehler F56). Fassung 2 misst in der Welt und nennt, was offen bleibt (Abschnitt 5).

## 1. Was gebaut ist
| Teil | Datei | Was es tut | Gemessen mit |
|---|---|---|---|
| **Fundament** | `src/k3/fundament.js` | fester Spielschritt 1/30 s, höchstens 6 Runden je Bild, Spieluhr (1 Spielminute = 2 s, Tag 48 min, Start Montag 8 Uhr), eigener Zufall je System, Ereignisse (wirken in der nächsten Runde, Obergrenze je Spielminute), Plätze (erst belegen, dann hingehen; Belegung verfällt), Datenschicht mit Prüfung beim Laden, feste Reihenfolge, Prüfsumme | `node test/k3-fundament.cjs` (F1–F9, Gegenproben) |
| **Spurnetz** | `tools/karte3/spurnetz3.py` → `art/karte3/spurnetz.json` | 467 Knoten, 1 365 Richtungen, 1 619 Spuren (120 km), 3 288 Bögen, 19 Ampeln (Grün, Gelb, Räumen, kurze Grüne Welle bei Ampeln unter 150 m), 5 Kreisel-Knoten, Vorfahrt, rechts vor links; 77 Gassen als Einbahn, 13 einspurig mit Warten; 6 974 Parkplätze am Bordstein | `python3 tools/karte3/pruef_spurnetz3.py` (V1–V15, `--gegenprobe`), Bild `art/karte3/spurnetz-plan.png` |
| **Gehwege** | `tools/karte3/gehwege3.py` → `art/karte3/gehwege.json` | Gehwege beidseitig auf der äußeren Hälfte, Ecken, 1 474 Übergänge (66 mit Ampel-Phase), Fußwege, Wohnwege der Platte, alle 3 455 Haustüren angeschlossen | `python3 tools/karte3/pruef_gehwege3.py` (G1–G7, `--gegenprobe`) |
| **Bevölkerung** | `tools/karte3/bevoelkerung3.py` → `art/karte3/bevoelkerung.json` | Zahlen je Haus (82 987 Bewohner, Arbeitsplätze) und 2 490 Benannte mit Alter, Lage, Wohnung, Arbeit, Dienst (auch über Mitternacht), Auto mit Nachtparkplatz, Gruppe, Stammorten, drei nahen Orten im Freien und Tagesplan für Werktag, Samstag, Sonntag | `python3 tools/karte3/pruef_bevoelkerung3.py` (B1–B12, `--gegenprobe`) |
| **Benannte, ferne Stufe** | `src/k3/leute.js` | Lage und Tätigkeit jeder Person zu jeder Spielzeit aus dem Plan; Zähler je Ort | `node test/k3-leute.cjs` (eine Spielwoche) |
| **Verkehr** | `src/k3/verkehr.js` | Autos auf Spuren und Bögen, Abstand nach IDM, Freigabe am Knoten (Ampel mit Gelb, Vorfahrt, Lücke mit Anfahrzeit, Kreuzung freihalten, Freiraum in der Welt, Gasse einspurig), Freigabe verfällt, Stau-Löser, Spurwechsel gleitet 1,5 s, Fahrten mit Ein- und Ausparken, Laster meiden Wohnstraßen; Blase um den Spieler (San Andreas, Wagenklasse nach Gegend); Spieler als Hindernis im Kern | `node test/k3-blase.cjs`, `node test/k3-verkehr.cjs`, `node test/k3-verkehr-motor.cjs` |
| **Fußgänger** (neu 03:25) | `src/k3/fuss.js` | Läufer auf dem Gehwegnetz um den Spieler (Spalte „leute“ aus San Andreas × Gehweg-Meter), rechts halten, gehen auch in Häuser; Ampel-Übergang nur bei Fußgänger-Grün, ohne Ampel nur, wenn jedes nahende Auto mit 2,5 m/s² halten kann; auf dem Übergang sind sie für Autos ein Hindernis (Autos halten vor dem Rest ihres Wegs) | `node test/k3-fuss.cjs` (6 Stellen × 3 Uhrzeiten × 2 Saaten zu 10 min, `--gegenprobe`) |
| **Einbau ins Spiel** | `tools/welt_motor.html` (nur mit `D.k3v`), `tools/karte3/welt3.py` (`VERKEHR3=`), `tools/karte3/stadt.py` | Verkehr als Kästen, geparkte Autos am Bordstein, Sprungpunkte „Test: Verkehr – Ampel / Kreisel / Vorfahrt / rechts vor links“; `?uhr=8`, `?dichte=1.5` | Ladetest, Verkehr im Motor |

**Nicht gebaut:** Ampelmasten und Lichter, Blinker, Bremslichter; Zebrastreifen; Ausweichen der Fußgänger untereinander und vor dem Spieler; Benannte im Spiel sichtbar; nahe Stufe mit Fahrphysik; Bus, Straßenbahn, Lieferwagen, Polizei; Schulen (Schüler gehen „auswärts“).

## 2. Verbindungen (Regel 7; ergänzt `verbindungen.md`, Abschnitt 10)
| Ding | verbunden mit | darf nie passieren | gemessen |
|---|---|---|---|
| Spielschritt | allen Systemen über `Welt.melde_an(name, stufe, system)` | Ergebnis hängt an der Bildrate; wechselnde Reihenfolge | F1, F2, F8 |
| Ereignisse | Kanal in der Welt | Kettenreaktion ohne Ende; Wirkung in derselben Runde | F5 |
| Plätze | Modul im Fundament; **der Verkehr nutzt es noch nicht** (eigene Belegung `belegt`) | zwei auf einem Platz | F6; im Verkehr: Zusammenstoß mit Geparkten 0 |
| Häuser → Bevölkerung | Bewohner, Arbeitsplätze, Tür; Läden mit Öffnungszeit und Stellen | mehr Benannte als Bewohner; Arbeit ohne Stelle; Laden besucht, wenn zu; Menschenauflauf | B1, B4, B6, B12 |
| Bevölkerung → Verkehr | Auto und Nachtparkplatz je Person | Auto ohne Platz; Platz doppelt | B10 (die Fahrten der Benannten fahren noch nicht als Autos) |
| Häuser → Spurnetz, Gehwege | Einfahrten sperren Parkplätze; Türen am Gehweg | Spur oder Gehweg durch ein Haus; Parken vor der Einfahrt | V10, V12, G4, G1 |
| Spurnetz ↔ Gehwege | Übergänge an jedem Arm, an Ampeln mit der Phase, in der der Arm Rot hat | Gehweg über die Fahrbahn außerhalb eines Übergangs | G3, G5 |
| Fußgänger ↔ Verkehr | Läufer auf einem Übergang als Strecken-Hindernis (Blick 50 m voraus über Spur → Bogen → Ausfahrt); `querFrei` vor dem Losgehen | angefahren; Losgehen bei Rot; Läufer neben dem Übergang auf der Fahrbahn | `k3-fuss.cjs` |
| Spieler ↔ Verkehr | Spieler als Hindernis im Kern (auch im Bogen voraus); Verkehrsautos versperren dem Spielerauto den Weg | Auto fährt durch den Spieler; Auto entsteht oder verschwindet im Bild | `k3-blase.cjs`, `k3-verkehr-motor.cjs` |

## 3. Entschieden nach Vorschlag (18.11. nachts) – einzeln kippbar
1. **Spieluhr:** 1 Spielminute = 2 Sekunden, ein Tag 48 Minuten (GTA IV/V, Red Dead Redemption 2); Start Montag 8 Uhr; `?uhr=` stellt die Stunde.
2. **Fester Spielschritt 1/30 s**, Verkehr jede dritte Runde (0,1 s); höchstens 6 Runden je Bild.
3. **Benannte: 2 490** (900 je 30 000 Bewohner wie Karte 2, „Wächst mit der Karte“ 17.11., 20:32). Gruppen im selben Verhältnis: Kiezgrößen 39, Hafenleute 33, Bäckerei-Eingeweihte 14, Krumme 67, Straße 27.
4. **Autos:** Erwachsene in der Platte 30 %, sonst 45 % → rund 350 je 1 000 Einwohner (Berlin 1995). Nachtparkplatz höchstens 300 m von der Wohnung; ohne Platz kein Auto.
5. **Arbeit auf der Karte:** 13 % der Arbeitenden (mehr Stellen gibt es erst mit den Sonderbauten); der Rest pendelt „auswärts“. Stellen je Laden nach Art (eigene Wahl). Gastgewerbe und Kiezgrößen arbeiten jeden Tag in Schichten, auch über Mitternacht; Läden auch samstags.
6. **Öffnungszeiten 1996:** Läden Mo–Fr 7–18:30, Sa 7–14 (Ladenschlussgesetz vor November 1996, **aus dem Gedächtnis**; der lange Donnerstag ist nicht abgebildet); Kneipe 11–1, Kiosk 6–22, Späti bis 24, Club 22–5 (eigene Wahl).
7. **Parken:** Pkw halb auf dem Gehweg; **Wohnstraße nur auf einer Seite** (die Spur daneben rückt 0,5 m zur Mitte), Sammelstraße auf beiden; alle 5,5 m, nicht 5 m an Knoten, nicht 10 m an Ampeln, nicht vor Einfahrten, nicht in Kurven und nicht, wo ein Abbieger vorbeistreift; rund die Hälfte belegt (20:32 „etwas voller“).
8. **Gassen:** werden Einbahnstraßen, wo das Netz in beide Richtungen zusammenhängend bleibt (77 von 90); sonst eine gemeinsame Spur, Gegenverkehr wartet (13). **Laster** fahren nicht in Wohnstraßen und Gassen.
9. **Tempo:** Haupt- und Sammelstraße 50, Schnellstraße 70, Wohnstraße 30 (**eigene Wahl, keine Quelle** für Tempo-30-Zonen in Ostdeutschland 1996), Gasse 20, Kreisel 25.
10. **Ampeln:** Grünzeiten aus S8 (10/6/8 s), Gelb 3 s am Ende des Grüns, Räumen 3 s, Umlauf 22 s; Ampeln unter 150 m laufen versetzt um die Fahrzeit (einfache Grüne Welle). Der Umlauf ist **spielgerecht kurz**; echte Umläufe liegen bei 60–90 s (zweiter Prüfer) – Frage an dich.
11. **Belegung um den Spieler:** San Andreas popcycle je Gegendart × Straßendichte (Spurmeter im Umkreis 120 m ÷ 1 200, eigene Eichung); Wagenklasse nach den Leuten der Gegend (cargrp), dazu Taxi 8 %, Zweirad 4 %, groß 3 %. Erzeugt im Ring 110–230 m außer Sicht (ein Drittel parkt aus), nicht vor einer Kreuzung; entfernt ab 260 m oder stehend über 5 s ab 120 m, nie an der roten Ampel, beides nur ungesehen.
12. **Draußen:** jede Person hat drei nahe Orte im Freien (Grünflächen ab 0,3 ha, Platz der Korbfreunde, Markt, Festplatz).

13. **Fußgänger** (03:25): Zahl nach San Andreas („leute“) × Gehweg-Meter im Umkreis 140 m ÷ 1 500 (eigene Eichung); erzeugt ungesehen im Ring 70–140 m, entfernt ungesehen ab 160 m; gehen 1,1–1,6 m/s und 0,3–0,8 m rechts der Linie; Tür 8 %, Übergang 60 % Gewicht gegen Gehweg; nach 40 s ohne Lücke umdrehen. Fußwege aus dem Lageplan bekommen an jeder Fahrbahn einen Übergang (`gehwege3.py`; 79 Wege – vorher liefen sie ohne Übergang über die Straße, der Prüfer G3 nahm Fußwege aus).

15. **Sicht für Fußgänger:** rundum 30 m, darüber der Blickkegel (Autos: rundum 60 m). Erzeugt im Ring 35–110 m, entfernt ab 130 m (Vorbild GTA 3: Fußgänger entstehen 40–50 m entfernt, `re3-studie.md` 7.1). Nach Start oder Sprung füllt sich die Umgebung auf einen Schlag ab 15 m, auch im Bild (der Bildwechsel verdeckt es). Der Test misst „im Bild“ mit derselben Sicht – das ist eine Wahl, keine Messung der echten Kamera.
16. **Ampeln als Platzhalter:** graue Säule am nächsten Gehweg-Punkt der Haltelinie je Zufahrt, Kopf in der Farbe des Lichts (Geradeaus-Bogen der rechten Spur). Form und Aussehen sind Platzhalter – das echte Aussehen fragt der Bauzettel Einkleiden.

14. **Lange Fahrzeuge an Knoten (G13):** Bögen am selben Knoten unter 3,6 m Abstand, die keine Feinde sind, sperren einander, wenn einer der beiden Wagen über 6 m lang ist (Lkw-Sehne schneidet die Kurve; gefunden im Fußgänger-Test). Grenze 3,6 m eigene Wahl: Lkw 2,4 m + Pkw 1,75 m halbe Breiten plus Ausschwenken.

## 4. Woran fertig (Stand 18.11., 02:49; Messwerte in `art/karte3/*-pruefung.txt`, `art/karte3/verkehr-blase-messung.txt`)
| Prüfung | Soll | Ist |
|---|---|---|
| Fundament F1–F9 | alle | alle bestanden |
| Spurnetz V1–V3, V5–V15 | 0 | 0 |
| Spurnetz V4 (Bogen enger als 4,5 m, selbst gerechnet) | 0 | **10** an spitzen Einmündungen (3,4–3,7 m) |
| Spurnetz V5b (Vorfahrt nach Nummer, keine StVO-Regel greift) | gemeldet | **91** Paare an spitzen Winkeln |
| Gehwege G1–G7 | 0 | 0; Umweg Tür zu Tür im Median 1,29-fach |
| Bevölkerung B1–B12 | 0 | 0 |
| Benannte, eine Spielwoche | an genau einer Stelle, Läden nur offen, Stoßzeit, Kneipen abends, Kiezgrößen nachts | alles bestanden |
| Blase: 6 Stellen × 3 Uhrzeiten × 2 Saaten + 2 Fahrten zu je 10 min | 0 Zusammenstöße (Rechtecke in der Welt), 0 Streifen an Geparkten, 0 im Bild erzeugt oder verschwunden (selbst gemessen), 0 über 2 min, 0 bei Rot, 0 unmögliche Bremsung | **alles 0**; 7 Autos ungesehen nach 45 s Stehen entfernt (Regel 18) |
| Ganze Stadt als geschlossenes System, 300 Autos (Belastung, nicht das Spiel) | keiner über 2 min | 0 Zusammenstöße, 0 Bremsungen; **45–54 Autos in 10 min als „hängt“ entfernt** (Regel 18) – das Netz verklemmt sich bei dieser Dichte noch |

## 5. Zweiter Prüfer (18.11., 02:00) – was daraus wurde
Urteil vorher: Fundament und Bevölkerung „baureif mit Befunden“, Spurnetz und Verkehr „nicht baureif“.
- **Behoben:** Zähler messen jetzt in der Welt (Zusammenstoß als Rechteck-Überlappung, Sichtbarkeit selbst gemessen, Rot und Bremsung gezählt; Befunde 22–26); V4/V8 rechnen den Radius selbst (28); V12 ist strenger und prüft Abbieger (29); Wohnstraße mit einseitigem Parken, Gassen als Einbahn oder einspurig (3, 4, 34); Gelb, Freigabe verfällt bei Rot und nach 2,5 s Stehen (16, 32); Regel 18 auf 45 s (17); Entfernen stehend nach 5 s, nie an Rot; nicht vor Kreuzungen erzeugen; Ausparken (18, 19 teilweise); Wagenklasse nach Gegend (13); Spieler im Bogen voraus (21); Spurwechsel gleitet (35); Uhr startet Montag (20); Menschenaufläufe, Wochenendarbeit, Nachtschicht (9–11); Donnerstag aus dem Bauzettel genommen (14); Parken 10 m vor Ampeln (8).
- **Offen (Fragen an dich):** Ampel-Umlauf 22 s statt 60–90 s (1); keine eigene Linksabbieger-Phase (15); Tempo 30 ohne Quelle (6); 10 enge Bögen (5); 91 Vorfahrten nach Nummer an spitzen Winkeln (7); keine Schulen (12); der Verkehr nutzt das Plätze-Modul noch nicht (19).

## Quellen
- `verbindungen.md` (Fassung 3, gelesen 18.11., 01:00): Grundsätze 1–13, Abschnitt 9.3.
- `verkehr.md` (Fassung 4, gelesen 18.11., 01:05): Regeln 1–27, Spurnetz V1–V8, Belegung um den Spieler, Wagenklassen.
- `strassenbau.md` (Fassung 4, gelesen 18.11., 01:10): S8, S9, S13, Spurverteilung.
- `bevoelkerung.md` (Fassung 3, gelesen 18.11., 01:08): Alter Berlin 1995, Lage der 900, Gruppen 4.4, Wege und Stoßzeiten (Frankfurt 1998), Tageszeiten.
- `verbindungen-karte3-haeuser.md` (Fassung 2, gelesen 18.11., 01:12): Felder je Haus, Parken je Gebiet, „Wächst mit der Karte“.
- `gta2-studie.md` (gelesen 18.11., 01:09): Ampeln auseinander, Simulation, wo der Spieler hinsieht.
- `daten/belegung-sa.json` (San Andreas popcycle, gelesen 12.11.): Autos und Leute-Gruppen je Gegendart und Zeitfenster.
- Spieluhr: grandtheftwiki.com („Clock“), powerpyx.com („How long is 1 day in Red Dead Redemption 2“), abgerufen 18.11.
- Leipzig, SrV 1994: MIV : Umweltverbund 36 : 64, MIV : ÖPNV 64 : 36 (Stadt Leipzig, Kennziffern SrV 2013, l-iz.de; abgerufen 18.11.).
- Zweiter Prüfer, Bericht 18.11., 02:00 (35 Befunde; Messskripte damals unter /tmp/pr2/).
- StVO § 12 (5 m an Kreuzungen, 10 m vor Lichtzeichen, nicht vor Einfahrten) und Ladenschlussgesetz 1996 – **aus dem Gedächtnis, nicht nachgeschlagen**.
- Intelligent Driver Model (Treiber, Hennecke, Helbing 2000), über `verkehr.md`.

## Annahmen
- Die Straßenlinien haben `w` = Fahrbahnbreite, `sw` = Gehwegbreite (geprüft an `karte.json`: Wohnstraße 6 / 2,5 m, Sammel 7,5 / 3 m, Haupt 12–16 / 4–5 m, Gasse 4 / 1,5 m). Kein Parkstreifen in der Breite → Parken halb auf dem Gehweg; Gehweg-Linie auf der äußeren Hälfte.
- `einbahn` gilt in Richtung der Punktfolge (geprüft am Kreisel am Bahndamm: gegen den Uhrzeigersinn von oben).
- `bewohner`, `wohnungen`, `arbeitsplaetze` stehen in `haeuser.json` an jedem Körper eines Hauses gleich; je Haus gilt der größte Wert (geprüft: Summe über Körper wäre 172 942 statt 82 987).
- Knoten aus den Linien (wie der Netz-Prüfer). Geprüft: V3 – alle Spuren in einer starken Zusammenhangskomponente, auch nach dem Umstellen der Gassen auf Einbahn (Prüfung über den Abbiegegraphen, nicht über Knoten).
- Sichtfeld für Messungen: bis 60 m rundum, nach vorn ±50° bis 200 m; im Spiel ±60° bis 240 m, von oben Kamerahöhe × 1,1. Mit Grafikkarte nicht gemessen.
