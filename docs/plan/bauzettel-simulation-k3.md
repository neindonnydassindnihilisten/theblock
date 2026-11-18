# Bauzettel: Fundament, Spurnetz, Bevölkerung und Verkehr für Karte 3 (18.11.2026, 01:47; Auftrag 2026-11-18-0048, Nachtarbeit)

**Status: gebaut als Rohbau mit Tests, ohne Okay im Einzelnen.** Grundlage ist der Auftrag 00:48 („mach du aber ruhig weiter … Du brauchst meine Entscheidungen nicht“), 00:52 („Mach bitte danach mit Verkehr, Bevölkerungssimulation und so weiter“) und 00:57 („Entscheide nach deinen Vorschlägen“). Jede eigene Wahl steht unten als **entschieden nach Vorschlag (18.11. nachts)** und kann einzeln gekippt werden.
**Ehrlich zur Reihenfolge:** Dieser Bauzettel ist in derselben Nacht geschrieben wie der Code, nicht vorher. Die Prüfer (`pruef_spurnetz3.py`, `pruef_bevoelkerung3.py`, `test/k3-*.cjs`) sind jeweils direkt nach dem Generator und vor dem Einbau ins Spiel entstanden, mit Gegenprobe. Die Regel „Bauzettel → Okay → Bau“ ist damit für diese Nacht nicht eingehalten; der Projektinhaber hat die Entscheidungen abgegeben.

## 1. Was gebaut ist
| Teil | Datei | Was es tut | Gemessen mit |
|---|---|---|---|
| **Fundament** | `src/k3/fundament.js` | fester Spielschritt 1/30 s, höchstens 6 Runden je Bild, Spieluhr (1 Spielminute = 2 s, Tag = 48 min), eigener Zufall je System, Ereignisse (wirken in der nächsten Runde, Obergrenze je Spielminute), Plätze (erst belegen, dann hingehen; Belegung verfällt), Datenschicht mit Prüfung beim Laden, feste Reihenfolge der Systeme, Prüfsumme | `node test/k3-fundament.cjs` (F1–F9, mit Gegenproben) |
| **Spurnetz** | `tools/karte3/spurnetz3.py` → `art/karte3/spurnetz.json` | 467 Knoten, 1 442 Richtungen, 1 696 Spuren (123 km), 3 578 Bögen, 19 Ampeln mit Phasen, 5 Kreisel-Knoten, Vorfahrt und rechts vor links, 10 750 Parkplätze am Bordstein | `python3 tools/karte3/pruef_spurnetz3.py` (V1–V13, `--gegenprobe`), Planbild `art/karte3/spurnetz-plan.png` |
| **Bevölkerung** | `tools/karte3/bevoelkerung3.py` → `art/karte3/bevoelkerung.json` | Zahlen je Haus (83 000 Bewohner, 3 758 Arbeitsplätze in Häusern) und 2 490 benannte Personen mit Alter, Lage, Wohnung, Arbeit, Auto und Nachtparkplatz, Gruppe, Stammorten und Tagesplan für Werktag, Samstag, Sonntag | `python3 tools/karte3/pruef_bevoelkerung3.py` (B1–B11, `--gegenprobe`) |
| **Verkehr** | `src/k3/verkehr.js` (Rechenkern und Blase) | Autos auf Spuren und Bögen, Abstand nach IDM, Freigabe am Knoten (Ampel, Vorfahrt, Lücke mit echter Anfahrzeit, Kreuzung freihalten, eine Freigabe je Konfliktpunkt und Schritt), Stau-Löser, Spurwechsel, Fahrten mit Anfang und Ende, Einparken; Blase um den Spieler nach San-Andreas-Belegung; Spieler als Hindernis im Kern | `node test/k3-blase.cjs` (Blase, 38 Läufe), `node test/k3-verkehr.cjs` (ganze Stadt, Belastung), `node test/k3-verkehr-motor.cjs` (in der Spieldatei) |
| **Einbau ins Spiel** | `tools/welt_motor.html` (nur mit `D.k3v`), `tools/karte3/welt3.py` (`VERKEHR3=`), `tools/karte3/stadt.py` | Verkehr als Kästen, geparkte Autos am Bordstein, Sprungpunkte „Test: Verkehr – Ampel / Kreisel / Vorfahrt / rechts vor links“; Uhrzeit mit `?uhr=8`, Dichte mit `?dichte=1.5` | Ladetest, Verkehr im Motor |

**Nicht gebaut:** Ampelmasten und Lichter, Blinker, Bremslichter, Fußgänger an Übergängen (die Passanten aus Karte 2 laufen weiter ohne Netz), Fahrphysik der nahen Stufe, Bus und Straßenbahn, Lieferwagen und Aufträge, Benannte im Spiel (die Bevölkerung ist bisher nur Daten), Polizei, Schaden.

## 2. Verbindungen (Regel 7; ergänzt `verbindungen.md` um Karte 3)
| Ding | verbunden mit | darf nie passieren | gemessen |
|---|---|---|---|
| Spielschritt | allen Systemen über `Welt.melde_an(name, stufe, system)` | Ergebnis hängt an der Bildrate; Systeme in wechselnder Reihenfolge | F1, F2, F8 |
| Ereignisse | Kanal in der Welt; Systeme hören nach Art | Kettenreaktion ohne Ende; Wirkung in derselben Runde | F5 |
| Plätze | Parkplätze (Verkehr: `belegt`), später Türen, Haltestellen, Tresen | zwei auf einem Platz; Belegung bleibt, obwohl keiner kommt | F6, B10 |
| Häuser → Bevölkerung | `haeuser.json` (Bewohner, Arbeitsplätze, Tür), `laeden.json` (Art, Öffnungszeit) | mehr Benannte als Bewohner; Arbeit ohne Stelle; Laden besucht, wenn zu | B1, B4, B6 |
| Bevölkerung → Verkehr | Auto und Nachtparkplatz je Person; Wege mit Verkehrsmittel | Auto ohne Platz; Platz doppelt | B10 (noch nicht im Spiel: die Fahrten der Benannten fahren noch nicht als Autos) |
| Häuser → Spurnetz | Einfahrten (`durchfahrten`) sperren Parkplätze; Häuser dürfen keine Spur berühren | Spur durch ein Haus; Parken vor der Einfahrt | V10, V12 |
| Spieler ↔ Verkehr | Spieler und sein Auto als Hindernis im Kern; Verkehrsautos versperren dem Spielerauto den Weg | Auto fährt durch den Spieler; Auto entsteht oder verschwindet im Bild | `k3-blase.cjs`, `k3-verkehr-motor.cjs` |

## 3. Entschieden nach Vorschlag (18.11. nachts) – einzeln kippbar
1. **Spieluhr:** 1 Spielminute = 2 echte Sekunden, ein Tag 48 Minuten (wie GTA IV, GTA V, Red Dead Redemption 2). Start Montag; die Uhrzeit beim Laden kommt aus `?uhr=`.
2. **Fester Spielschritt 1/30 s**, der Verkehr rechnet jede dritte Runde (0,1 s); höchstens 6 Runden je Bild (die Welt läuft bei sehr langsamen Bildern langsamer, statt zu stocken).
3. **Benannte Personen: 2 490** (900 je 30 000 Bewohner wie Karte 2, „Wächst mit der Karte“ 17.11., 20:32). Gruppen (Kiezgrößen, Hafenleute, Bäckerei-Eingeweihte, Krumme, Straße) im selben Verhältnis hochgerechnet: 39, 33, 14, 67, 27.
4. **Autos:** Erwachsene in der Platte 30 %, sonst 45 % mit Auto → 431 je 1 000 Benannte ab 18, rund 350 je 1 000 Einwohner (Berlin 1995). Jedes Auto hat einen Nachtparkplatz höchstens 300 m von der Wohnung (Bordstein, Hof mit Einfahrt, Parkplatz der Platte); ohne Platz kein Auto.
5. **Arbeit auf der Karte:** nur 13 % der Arbeitenden – mehr Stellen gibt es auf der Karte noch nicht (Sonderbauten wie Krankenhaus, Rathaus, Hafenverwaltung fehlen bis Lieferung C); der Rest pendelt „auswärts“ mit Bahn oder Auto. Stellen je Laden nach Art (Kneipe 3, Kaufhalle 15, Club 12 …, eigene Wahl).
6. **Öffnungszeiten 1996:** Läden Mo–Fr 7–18:30, Do bis 20:30, Sa bis 14 Uhr (Ladenschlussgesetz bis 31.10.1996); Kneipe 11–1 Uhr, Kiosk 6–22, Späti bis 24 Uhr, Club 22–5 Uhr (eigene Wahl).
7. **Parken am Bordstein halb auf dem Gehweg** (in ostdeutschen Altbaustraßen 1996 üblich, eigene Wahl; passt zu „Am Straßenrand parken – keine Änderung am Netz“, 17.11., 18:45), nur an Wohn- und Sammelstraßen, alle 5,5 m, nicht 5 m vor und hinter Knoten, nicht vor Einfahrten; rund die Hälfte belegt (20:32 „etwas voller“).
8. **Spuren:** Haupt- und Schnellstraßen 2 + 2, sonst 1 + 1; Gassen in beiden Richtungen mit je 2 m (eng, 20 km/h); Wohnstraßen 30 km/h (Tempo-30-Zone), Sammel- und Hauptstraßen 50, Schnellstraße 70, Kreisel 25.
9. **Regelung nach S8:** 19 Ampeln (Grün 10/6/8 s, Räumen 3 s, Umlauf 22 s), Vorfahrt für die größere Straße, sonst rechts vor links; im Kreisel Vorfahrt für den Kreisverkehr; Reißverschluss bei zwei Spuren auf eine.
10. **Belegung um den Spieler:** San Andreas popcycle je Gegendart × Straßendichte (Spurmeter im Umkreis 120 m ÷ 1 200, eigene Eichung). Gegendarten: Platte → Wohnen arm, Nord-/Ostvorstadt und Bahnhofsviertel → Wohnen normal, Altstadt → Einkauf, Meile → Vergnügen, Hafen, Gewerbe, Werk, Bahngelände → Industrie, Grün → Park.

## 4. Woran fertig (Stand 18.11., 02:00 – Messwerte in `art/karte3/*-pruefung.txt`, `art/karte3/verkehr-blase-messung.txt`)
| Prüfung | Soll | Ist |
|---|---|---|
| Fundament F1–F9 | alle | alle bestanden; ein Spieltag in 0,1 s |
| Spurnetz V1–V3, V5–V13 | 0 | 0 |
| Spurnetz V4 (Bogen enger als 4,5 m) | 0 | **16** (Kreisel am Bahndamm und spitze Einmündungen; Bögen 3,1–4,4 m – mit Tempo nach Radius befahrbar, aber enger als ein echter Wendekreis) |
| Bevölkerung B1–B11 | 0 | 0 |
| Blase: 6 Stellen × 3 Uhrzeiten × 2 Saaten + 2 Fahrten zu je 10 min | 0 Zusammenstöße, 0 im Bild erzeugt oder verschwunden, keiner über 2 min | **alles 0**; Soll und Ist innerhalb von 1 Auto |
| Verkehr im Motor (4 Sprungpunkte, je 60 s) | 0 Fehler, Autos sichtbar | 0; 5–11 Autos im Umkreis 150 m |
| Ganze Stadt als geschlossenes System (Belastung, nicht das Spiel) | 300 Autos: keiner über 2 min | **nicht erreicht:** 4–17 Autos in 10 min als „hängt“ entfernt (gezählt, Regel 27), 0 Zusammenstöße; bei 600 Autos 57–93 |

## Quellen
- `verbindungen.md` (Fassung 3, gelesen 18.11., 01:00): Grundsätze 1–13 (fester Takt, feste Reihenfolge, Ereignisse in der nächsten Runde, erst belegen, eigener Zufall, drei Stufen, nichts hängt für immer), Abschnitt 9.3 (gemeinsamer Spielschritt vor jedem System).
- `verkehr.md` (Fassung 4, gelesen 18.11., 01:05): Regeln 1–27, Spurnetz V1–V8, Belegung um den Spieler (GTA 3, San Andreas popcycle), Wagenklassen.
- `strassenbau.md` (Fassung 4, gelesen 18.11., 01:10): S8 Regelung und Grünzeiten, S13 Übergänge, Spurverteilung.
- `bevoelkerung.md` (Fassung 3, gelesen 18.11., 01:08): Alter Berlin 1995, Lage der 900, Gruppen 4.4, Wege und Stoßzeiten (Frankfurt 1998), Tageszeiten.
- `verbindungen-karte3-haeuser.md` (Fassung 2, gelesen 18.11., 01:12): Felder je Haus, Parken je Gebiet, „Wächst mit der Karte“.
- `gta2-studie.md` (gelesen 18.11., 01:09): Ampeln mindestens eine Bildschirmbreite auseinander, Simulation nur, wo der Spieler hinsieht.
- `daten/belegung-sa.json` (San Andreas popcycle, gelesen 12.11.): Autos je Gegendart und Zeitfenster.
- Spieluhr: GTA IV/V und Red Dead Redemption 2: 1 Spielminute = 2 s, Tag 48 min (grandtheftwiki.com/Clock; powerpyx.com „How long is 1 day in Red Dead Redemption 2“; abgerufen 18.11.).
- Leipzig, SrV 1994: MIV : Umweltverbund 36 : 64, MIV : ÖPNV 64 : 36 (Stadt Leipzig, „Verkehrserhebung SrV 2013 – ausgewählte Kennziffern“, l-iz.de; abgerufen 18.11.) – daraus Auto 28–45 % der Wege.
- StVO § 12 (3): Parkverbot 5 m vor und hinter Kreuzungen und Einmündungen, vor Grundstückseinfahrten – **aus dem Gedächtnis, nicht nachgeschlagen**.
- Ladenschlussgesetz (Fassung bis 31.10.1996): 7–18:30, Do bis 20:30, Sa bis 14 Uhr – **aus dem Gedächtnis, nicht nachgeschlagen**.
- Intelligent Driver Model (Treiber, Hennecke, Helbing 2000), über `verkehr.md`.

## Annahmen
- Die Straßenlinien der Karte haben `w` = Fahrbahnbreite; der Gehweg kommt aus `sw`. Geprüft an `karte.json`: Wohnstraße 6 m, Sammel 7,5 m, Haupt 12–16 m, Gasse 4 m, Schnellstraße 15 m. Ein Parkstreifen ist in keiner Breite enthalten → Parken halb auf dem Gehweg (V12: alle 10 750 Plätze liegen im Straßenraum, keiner auf einer Spur).
- `einbahn` gilt in Richtung der Punktfolge; geprüft am Kreisel am Bahndamm: die Punkte laufen gegen den Uhrzeigersinn (von oben, Norden oben) – richtig für Rechtsverkehr.
- Die Felder `bewohner`, `wohnungen`, `arbeitsplaetze` stehen in `haeuser.json` an jedem Körper eines Hauses gleich (Summe über Körper wäre doppelt: 172 942 statt 82 987). Geprüft: je Haus gilt der größte Wert.
- Die Knoten werden aus den Linien selbst gebaut (wie der Netz-Prüfer: Enden, Einmündungen bis 2,5 m, Schnittpunkte, zusammengefasst bis 4 m). Geprüft: V3 – alle Spuren in einer starken Zusammenhangskomponente, Kartenrand als Ein- und Ausgang.
- Sichtfeld für die Messung: bis 60 m rundum, nach vorn ±50° bis 200 m (im Spiel ±60° bis 240 m, von oben Kamerahöhe × 1,1). Erzeugt wird im Ring 110–230 m, entfernt ab 260 m. Nicht im Spiel mit Grafikkarte gemessen.
