# Kurzstand Spur D „Stadtdesign“ (Fassung 7, 30.11.2026, Lauf 6 – Nachtauftrag, Stand 06:3x)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`). Aufträge `2026-11-29-1537-stadtdesign` (Lauf 1–2), `-1957-antworten-d` (Lauf 3), `-2105-rundgang-d` (Lauf 4), **`2026-11-30-0105-nacht-d` (Lauf 5, Nachtauftrag 00:31: offene Punkte, Fragen nach Vorschlag)**, **`2026-11-30-0600-kerne-ursachen-d` (Lauf 6)**, System `stadtdesign`. Sperre `auto-lauf-d.json`, Wahlen `wahlen-d.md` (WD1–WD48), Lehren `lehren-d.md` (LD1–LD21). Bauzettel: `-versorgung-ab.md` (Verbindungsplan), `-banken-`, `-lebensmittel-`, `-wachen-`, `-villen-`, `-aerzte-`, `-wohngebiet-`, `-antworten-`, `-rundgang-ab.md`, **Lauf 5: `-fachhandel-`, `-fachaerzte-`, `-hausaerzte-`, `-obergrenze-meile-`, `-landvergleich-`, `-fachhandel2-ab.md`**. Daten heute: **Fassung 9b**.

## Antwort auf die Frage des Projektinhabers („sinnvoll platziert?“)
Vorher nein; jetzt (gemessen mit `pruef_versorgung.py`, Fußweg auf dem Gehwegnetz, Fassung 9b, `art/karte3/probe-versorgung/versorgung-fassung9.txt`):
| Art | vorher (f9005ac) | jetzt | Soll (Quelle) |
|---|---|---|---|
| Banken | 3 | 34 (halber Weg 802 → 182 m) | ≥ 33 (Ost 2000: 1 je 2 455) |
| Automaten | 4 | 47 | ≥ 38 (1996: 1 je 2 181) |
| Post | 1 | 13 | ≥ 12, alle ≤ 2 000 m |
| Lebensmittelmärkte | 6 | 24 + 15 Eckläden | 8–24 |
| Bekleidung / Schuhe | 11 / 1 | 40 / 12 | 1 je 2 130 / 7 100 (HGZ-1, mit Umland, Antwort d) |
| **Fleischer (Lauf 5)** | 11 | **22** | ≥ 15 (Handel Brandenburg 1993), Ziel 37 (Handel + Handwerk); gebaut 1 je 3 700 (WD38) |
| Bäcker | 13 | 13 (Goldene Kruste, entschieden) | – |
| **Drogerien (Lauf 5)** | 2 | **9** | 9 (HGZ-3, eigener Schwerpunkt, WD48) |
| Apotheken | 11 | 18 | 1 je 5 000 |
| Buchläden / Optiker | 4 / 4 | 4 / 4 (nichts gebaut) | ≥ 4 (Brandenburg 1993) / nur gezählt |
| Reisebüros | 4 | 14 | 1 je 6 100 |
| Arztpraxen (Daten) | 0 | 46 Hausärzte + **52 Zahnärzte + 60 Fachärzte + 1 Gesundheitszentrum (Lauf 5)** | 1 je 1 795 / 1 560 / 1 357 / 84 000 |
| Wachen | 1 | 2 (zweite nur Daten) | 2 |
| Zellen ohne Halteplatz | 33 | 0 | 0 |
| Grundschulen | 0 | 0 | 22 → Karten-Chat |
Läden 327 → 480 offene (495 mit leeren und Betrieben). `pruef_versorgung`: **2 Befunde** (Grundschulen; Eckladen Ostvorstadt 3/4 – Frage i), Selbsttest 17/17. Praxen: bis 30 m vom Viertelrand 4/41, 2/46, 10/55 (Bewohner dort 16,8 %), mit anderer Praxis unter 20 m 0/0/0; Fachärzte je 1 000 Bewohner in Ringen um den Markt 1,06 / 0,61 / 0,72. **Vergleich mit den kreisfreien Städten Brandenburgs 1993** (kein Soll): Lebensmittel wie dort, Apotheken/Drogerien leicht darüber, Getränke offen (nur mit Kiosken im Rahmen); **sonstiger Facheinzelhandel 78 gegen 148–209, Hotels 1 gegen 4–7 und Restaurants mit Bedienung (1) zu wenig** (Frage n).

## Schlussstand Lauf 5 (fertig und geprüft, je mit zweitem Prüfer)
- **N1 Fleischer** 13 → 22 (Zeile D7, frühere Kennungen gleich; Fleischer halten 150 m zu Eckläden, sonst bricht L23); Bäcker bleiben 13. Optiker, Buchläden gemessen.
- **N2 Zahn-, Fachärzte, Gesundheitszentrum** (nur Daten, kein Kern liest sie): Obergeschoss eines Wohnhauses mit ≥ 2 Geschossen, Zufall nach Bewohnern (gierige Regeln machten Gruppen, Gitter, Paare – LD19), 20 m zu jeder anderen Praxis, Fachärzte 30 % Altstadt, Platte ≤ 4 je Haus, Gesundheitszentrum an der Krankenhauszufahrt Plattenstraße. Vier Prüfrunden.
- **N3 Hausärzte** nach derselben Regel (WD44): Ketten an den Grenzstraßen 15/41 → 4/41.
- **N4** Fehler im Generator: Obergrenze je Straße galt nicht für die Nebenstraßen „Hafenvorstadt mit der Meile, …“ (Teilwort) – behoben, Daten byte-gleich, Gegenprobe am Grenzfall 13/12.
- **N5** Vergleich aller Branchen mit dem Land Brandenburg 1993 (HGZ-3, nur Messung, WD47); **N5b** mit den vier kreisfreien Städten (Tab. 3.4/4.5, Einwohner 30.04.1993) – zeigt die echte Lücke (sonstiger Facheinzelhandel, Hotels).
- **N6** Drogerien 7 → 9 nach Landdichte (WD48); Elektro und Getränke gebaut und zurückgenommen (Zahl wäre aus dem Kern zurückgerechnet, LD21).
- Fragen g–n nach Vorschlag entschieden (unten). Quellenbefund HGZ-1/HGZ-3 geklärt.
- Rundgang des zweiten Prüfers über ganz Lauf 5 (18 Befunde, Daten und Prüfer grün; Docs und AUSBAU-D-Marken nachgezogen).
- Kaufkraft (91 Tage): nach auswärts 49,9 (f9005ac) → 31,3 (7b) → 30,3 (8) → **30,1 Mio. DM (9b)**; in Not 52 von 480 (Bekleidung 19/40, Schuhe 5/12, Reisebüros 14/14, Kneipen 6, Kiosk 3, Imbiss 2, Blumen 2, Trödel 1) – Fleischer und Drogerien 0.
**Offen mit Grund**
- Fleischer neben Bank/Supermarkt (L488–L491, 14–33 m): Bündel an der Hauptlage aus dem Rechenweg; Nahversorger liegen in echt an Hauptstraßen beieinander (SB10) – kippbar.
- Fleischer nur an der Hauptlage (Haupt-/Sammelstraße oder Eckhaus an der Einmündung – 4 der 9 neuen tragen darum die Adresse der Nebenstraße: L487, L489, L492, L493), nicht an Ecken zweier Wohnstraßen (Eckläden, WD27), 150 m zu Eckläden (L23).
- Eckgrundstücke an der Hauptlage haben die Tür teils an der Nebenstraße – `haupt_lage` misst das Grundstück, die Tür setzt `haeuser.py` (nicht Spur D); betrifft alle D-Stellen nach WD33. **Gemessen (Lauf 6, `diag/mess-tuer-nebenstrasse.py`):** 50 der 127 neuen Läden im Haus (ohne Eckläden, ohne Fußgängerzone) haben die Tür an einer Wohnstraße oder Gasse (Banken 16, Märkte 10, Reisebüros 6, Post 5, Fleischer 4 …); Tür zur Mittellinie der Hauptstraße im Median 12 m (an der Ecke), 10 über 20 m, 2 über 30 m (L361 Bank 35 m, L391 Markt 38 m). Bleibt (Eckeingang ist üblich); kippbar: Ecke nur, wenn `haeuser.py` die Tür an die Hauptstraße setzt – braucht eine Rückmeldung von `haeuser.py` an `laeden.py` (Karten-Chat).
- Bahnhofsviertel (8 560 Bewohner) ohne Lebensmittel, Apotheke, Fleischer: neue Läden dort ändern die Häuser (LD8) – Karten-Chat.
- Fachärzte: zweiter Ring um den Markt je Bewohner leicht dichter als der erste (0,72 gegen 0,61) – Rundung je Viertel; Ärztehäuser mit mehreren Praxen außerhalb der Platte gibt es nicht (keine Quelle gelesen); eine Praxis je Arzt (Gemeinschaftspraxen fehlen).
- Zahlen ohne Quelle (eigene Wahl, kippbar): 80 m Zahnärzte, 20 m zu anderen Praxen, 30 % Fachärzte im Kern, 4 Praxen je Haus in der Platte, Mitte der Zufahrt, 150 m Fleischer.
- Hof-Läden des Bestands zählen fest gegen 12 je Straße, auch an Meile und Fußgängerzone (Bestand, nicht geändert).
- „Arm“ in unsanierten Altbauten: nicht gebaut – Karte 3 kennt keinen Zustand der Häuser (Design, Spur A; WD45). Gleiche Läden des Bestands dicht (Getränke 73 m, Apotheken 84–135 m): bleibt (WD45). Leerstand 3 % ohne Quelle; nichts am Stadtrand; Banken am Markt 59–71 m.
- **Quellenbefund:** WD16/WD17/WD26 nutzen HGZ-1/93 (Arbeitsstätten nach dem Zweig des Unternehmens: Bekleidung 1 190, Schuhe/Leder 357, Drogerie 195); HGZ-3/93 zählt nach eigenem Schwerpunkt (Bekleidung 1 347, Schuhe/Leder 463, Drogerie 281; daraus Fleisch, Bücher, Optik und die Drogerie-Zahl 9). Beide nur über die Texterkennung gelesen.

## Für den Projektinhaber zum Kippen (Fragen nach Vorschlag entschieden, 30.11., kippbar)
- **(g) Obergrenze für kurze Nebenstraßen:** nein, 12 bleibt (Antwort b). Gemessen: genau 1 Wohnstraße liegt über 4 je 100 m („Nordvorstadt, Nebenstraße 18“, 61 m, 3 Läden: Waschsalon und Schuhreparatur des Bestands, Eckladen L473) – Läden an beiden Enden einer kurzen Querstraße sind normal. Kippen: Grenze 4 je 100 m auch für Wohnstraßen (verschiebt L473).
- **(h) Reisebüros:** Dichte 1 je 6 100 bleibt (14), die Nachfrage prüft der Kern Wirtschaft I beim Zusammenführen (WD32). Kippen: nur 2 Reisebüros.
- **(i) Eckläden:** 1 je 4 000 bleibt Untergrenze, die Prüfung wird nicht gelockert (F56); Ostvorstadt 3 von 4 bleibt als bekannter Befund, weil jede freie Ecke dort unter 150 m von Lebensmitteln liegt. Kippen: „nur wo 150 m kein Lebensmittel ist“ – dann Prüfung ändern (mit Gegenprobe).
- **(j) Zahn-/Fachärzte, Polikliniken:** ja, als Daten (WD39–WD42). Kippen: wieder entfernen oder als Läden/Gebäude (Karten-Chat).
- **(k) Leerstand:** bleibt 3 % (15 von 495), bis eine Zahl von 1996 vorliegt (keine gefunden). Kippen: höher (Osten 1996 eher mehr leer).
- **(l) Bäcker und Fleischer:** Fleischer 22 (WD38); Bäcker bleiben 13 (Goldene Kruste ist deine Entscheidung). Kippen: mehr Goldene-Kruste-Filialen, oder Fleischer nur 15 (Untergrenze).
- **(m) Mischung der Fußgängerzone (WD37, zwei Drittel, 25 m) und keine Obergrenze dort (WD36):** bleibt so.
- **(n) Läden nach dem Landvergleich (WD47, WD48):** gebaut nur Drogerie 7 → 9. **Neu (N5b): Vergleich mit Brandenburg an der Havel, Frankfurt (Oder), Cottbus, Potsdam 1993** (HGZ-3 Tab. 3.4/4.5, auf die Spielstadt umgerechnet): Lebensmittel 44 (Städte 36–53) passt; Fachnahrung/Getränke/Tabak 39 (32–55) nur mit den 33 Kiosken, ohne sie 6 – offen; Apotheken/Drogerien 27 leicht über allen vier (20–25); **sonstiger Facheinzelhandel 78 gegen 148–209** und **Hotels 1 gegen 4–7** unter allen vier Städten; Einzelhandel gesamt 199 gegen 264–308; Gaststätten 48 (46–82) fast nur Imbiss und Cafés, Restaurants mit Bedienung 1; Kneipen 47 (17–28) und Trödel 11 (2) darüber. Vorschlag zum Kippen: rund 70–130 weitere Fachgeschäfte – meist neue Arten (Möbel, Haushalt, Eisenwaren, Farben, Heimtextil, Schreibwaren, Foto, Spielwaren, Sport/Fahrrad) mit Namen und Kaufkraft-Tabellen, also deine Entscheidung; mit bestehenden Arten ginge Elektro (6), Uhren (2), Blumen (9) höher. Getränke: offen (ohne Kioske unter allen vier Städten; ob Kioske im Osten 1996 die Getränkeläden ersetzten, ist nicht belegt). Hotels: Karten-Chat.
- **(o) Anlieferung der Märkte (Lauf 6, N7):** die Märkte bleiben an der Hauptlage (SB10, WD33), auch wenn ihr Lkw nur an einer Wohnstraße oder gar nicht parken kann (dann kommt kein Wagen – „kein_platz“). Grund: Hauptstraßen haben im Spurnetz keine Parkplätze; eine Regel „nur mit Lkw-Platz an der Sammelstraße“ schöbe die Märkte in die Nebenlagen. Richtig wäre eine Ladezone am Markt (Frage „Haltebuchten, Ladezonen“ aus `uebergabe-gamedesign.md` 5.2) – Karten-Chat und Spur B. Kippen: Märkte nur mit Lkw-Platz an Sammelstraße (verschiebt 13 der 18 neuen).
- **(a) Namen der Platzhalter:** offen (nichts benannt); `[Fleischer n]` jetzt n = 1–11 (L467, L468 aus D6b, L485–L493 aus Lauf 5).
- Aufträge für den Karten-Chat unverändert (Grundschulen, Kirchen …, Bahnhofsviertel teilen, Grundstücke ab 400 m² in der Altstadt, Tankstellen, Villen/Wache als Gebäude, Stadtrand), **neu: 8. Gesundheitszentrum (ehemalige Poliklinik) als eigenes Gebäude an der Krankenhauszufahrt Plattenstraße; 9. Hotels (1 statt rund 11 bei Landdichte) und Restaurants als Bauformen, falls der Projektinhaber sie will (Frage n).**

## Für den Zusammenführ-Lauf und Spur A
- **Alle Daten mit Ladenkennungen aus einem Lauf übernehmen** (LD14): die ganze Kette unten auf diesem Zweig bauen, nicht einzelne Dateien.
- **Schnittstelle Umland (Antwort d):** `daten/wirtschaft.json → umland_d` (`zufluss_anteil` je Kategorie, heute `bekleidung: 1.0`, `ziel: "Markt mit Rathaus"`). Vorschlag zum Einbau in `src/k3/wirtschaft.js`: je Monat und Kategorie k fließen `Bewohner × ausgaben_kopf[k] × (1 − abfluss[k]) × zufluss_anteil[k]` DM über `schoepfe('auswaerts')` in die Kassen der Läden mit Kategorie k, verteilt wie die Kaufkraft eines Hauses am Ziel (nächste `laeden_je_art` Läden). Danach „in Not“ der Bekleidung messen (heute 19 von 40, Schuhe 5 von 12); unter einem Viertel gilt WD26.
- **Reisebüros (WD32):** Nachfrage im Kern = freizeit 55 DM × 0,06 × 0,7 = 2,31 DM je Kopf und Monat; Spanne 12 %, Fixkosten 9 900 DM → höchstens 2 tragen sich. Schon am alten Stand 4 von 4 in Not. Den Anteil oder die Kosten im Kern prüfen (Umsatz je Reisebüro 1996 nicht gefunden).
- **Neue Art `eckladen`:** liest jeder Kern über `T.arten`; `bevoelkerung3.py` kennt sie nicht als Einkaufsziel der Benannten – Spur A/C entscheiden.
- **Ärzte (Lauf 5):** `aerzte-d.json` hat jetzt Arten `arzt`, `zahnarzt`, `facharzt`, `poliklinik` (Feld `art`; P01 ohne Haus, Feld `aerzte` = 5 angestellte). Ein Kern, der die Datei liest, muss nach `art` trennen.
- **Zweite Wache (Antwort e):** Polizei I/II lesen nur `wachen[0]` – beim Zusammenführen.
- `uebergabe.md` erwähnt die Aufträge 1529, 1957-antworten-d, 2105-rundgang-d und 2026-11-30-0105-nacht-d nicht (Ausbau-Läufe dürfen sie nicht ändern) – nachtragen.
- Vor den Prüfungen der Kerne `git fetch --deepen` (F78), nicht während (LD16); zeitmessende Prüfungen nicht parallel (LD20).
- **NPC II und Lieferwagen mit den Daten von Lauf 5:** NPC II 9/10 (Fassung 8: B5 kein Zeuge am Laden L072; Fassung 9b: B8 „P2176 erscheint, Plan: zuhause“), Lieferwagen neu L7 (3 von 122 Wagen fahren zu früh ab) – Szenen hängen an Benannten und Lieferungen, die neue Läden verschieben; Ursachen im Kern nicht nachverfolgt – beim Zusammenführen ansehen; nicht gelockert.
- **Bestand-Code geändert (Lauf 5, N4):** `laeden.py` `frei_kand` und `pruef_laeden.py` (L8, L24, Gegenprobe) nutzen `frei_strasse` statt des Teilworts „Meile“ – als AUSBAU-D-Blöcke markiert; Wirkung heute byte-gleich (`cmp` 02:15).

## Prüfungen anderer Kerne, die durch die neuen Daten andere Zahlen messen
Auf **Fassung 9b** (Lauf 5, 03:09–03:2x, zwei Gruppen nebeneinander, Gesamt allein – LD20; `--ohne-gegenproben` wo vorhanden; `art/karte3/probe-versorgung/kerne-d.txt`): Geld 17/17 (Gegenproben 37/37), Wirtschaft 17/17 (Gegenproben 53/53), Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi 10/10, Gesamt 11/12 (G4 wie immer). Die Ärzte-Daten liest kein Kern.
| Prüfung | Fassung 4 | Fassung 7b | Fassung 8 | Fassung 9b | Ursache |
|---|---|---|---|---|---|
| Betriebe | 9/10 (B4) | 8/10 (B4, B3) | 8/10 (B4, B3) | 8/10 (B4, B3) | B4 Beute des ersten Supermarkts (251 336 statt Obergrenze 500 000 – der Fall nimmt den ersten Supermarkt der Liste), B3 Pleiten 4,0 % je Monat (Reisebüros, Bekleidung ohne Umland) |
| Lieferwagen | 8/10 | 8/10 (L1, L10) | 8/10 (L1, L10) | **7/10 (L1, L7, L10)** | andere Läden → andere Lieferungen (Spur B); neu L7: 3 von 122 Wagen fahren 8,8–14,8 min vor dem Ende des Entladens ab (L092, L409, L422) – Ursache im Kern nicht nachverfolgt |
| NPC I | 9/10 (N4) | 9/10 (N4) | 9/10 (N4) | 9/10 (N4) | wie Fassung 4 |
| NPC II | 10/10 | 10/10 | 9/10 (B5) | **9/10 (B8)** | Szenen hängen an den Benannten, die die neuen Läden anders verteilen: Fassung 8 fand die Szene „Überfall am Laden L072“ keinen Zeugen (B5), in 9b besteht B5, dafür meldet B8 „P2176 erscheint, Plan: zuhause“ – Ursache im Kern nicht nachverfolgt; nicht gelockert |
| Polizei I | 8/10 (P5, P10) | 8/10 | 8/10 | 8/10 (P5, P10) | wie 7b |
**Ursachen (Lauf 6, N7, `art/karte3/probe-versorgung/kerne-ursachen-d.txt` Fassung 2b, zwei Prüfrunden, Diagnose-Kopien in `diag/`):** L7 (Abräumen nach dem Sprung des Spielers als „zu früh“ gezählt), B8 (Plan beim ersten Sehen statt beim Erscheinen, 9 s Versatz), N4 (Läufer war schon auf der Tür-Kante ins eigene Haus) – Fälle der Tests (Spur B/C). L10 – Lkw von L392 beim Einparken an einer Wohnstraße neben geparktem Auto, L400 beim Abbiegen (Kern, Spur B) **und Daten: 13 der 18 neuen Supermärkte haben kein Lkw-Platzpaar an einer Sammelstraße bis 60 m (8 nur Wohnstraße, 5 keins; Bestand 7 von 12), Hauptstraßen haben keine Parkplätze** – Frage (o). L1 – kein_start aus 60 Zufallsproben (4 von 5 Bestand, L393 nur Wohnstraße), je Fall nicht nachverfolgt. B4 – L019 (Bestand) setzt 4 777 statt 9 733 DM am Tag um, weil sich die Kundschaft auf 24 statt 6 Märkte verteilt (Modell, Spur A). B3 – Reisebüros, Bekleidung ohne Umland. P10 – feste Zahl 162 im Test, die Zellen folgen den Bewohnern (81 830, weniger durch Läden im Erdgeschoss). P5 – Zeuge braucht 165 statt 131 m zur Zelle (D4), Fall hatte am alten Stand nur 5 % Luft. Dazu wandert die Bevölkerung: Autos je 1 000 Erwachsene 462 → 434, Wege zu Fuß 37,8 → 40,7 % (Ursache bei den Autos nicht nachverfolgt). `quelle_d` der neuen Märkte war veraltet („nur an Haupt-/Sammelstraßen (Fassung 3)“) – **berichtigt (N8, 06:3x): ganze Kette neu, nur 18 Textzeilen in `laeden.json` anders, alle übrigen Daten byte-gleich** (darum keine neuen Läufe der Kerne). **Weg zur Telefonzelle** (N8, Fußweg je Haustür): f9005ac 76/144/363 m, jetzt 76/145/427 m (halb/90 %/größter) – keine Verschlechterung durch D4 außer Platte Ost (größter Weg +64 m). **Stadtbild (N9, Messung `diag/mess-strassenbild.py`):** offene Läden je 100 m Haupt-/Sammelstraße f9005ac → jetzt: Altstadt 3,4 → 5,1, Nordvorstadt 1,2 → 1,7, Ostvorstadt 1,2 → 1,6, Hafenvorstadt 1,9 → 2,0, **Bahnhofsviertel 0,3 → 0,3 (7 Läden auf 2,7 km; Bahnhofstraße 278 m nur mit 2 leeren Läden, Wallring 835 m ohne Laden)** – Karten-Chat (LD8) oder Projektinhaber (Stimmung des Viertels).
Keine Prüfung wurde gelockert (F56). Zahlen, die sich verschieben: Läden 480 offene, Bewohner 81 830, Wohnungen −521 gegen f9005ac, Kennungen L485–L495 neu (Fleischer, Drogerien), Prüfsummen der Probeläufe.

## Kaufkraft
Siehe Schlussstand; Dateien `art/karte3/probe-versorgung/kaufkraft-fassung8.txt`, `kaufkraft-fassung9.txt` (9b).

## Befehle
- Ganze Kette (Lauf 4: 10 min): `python3 tools/karte3/stadt.py --aus <arb>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs`, `aerzte_d.py` – Rückgabewert je Schritt (LD4). `laeden.py --aus <ordner>` allein: 5 min.
- Ärzte allein (Lauf 5): `python3 tools/karte3/aerzte_d.py` (liest wirtschaft.json, gehwege.json, laeden.json, lage.json, stadt-haeuser/haeuser.json; 1 s; fester Zufallsstrang, byte-gleich).
- Messen: `pruef_laeden.py art/karte3/stadt-haeuser/laeden.json [--gegenprobe]`, `pruef_versorgung.py [--selbsttest]`, `pruef_d_gleich.py`, `node tools/karte3/mess_kaufkraft_d.cjs 91`.
- Probe: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`; Ladetest aus einem Arbeitsordner `node /home/claude/theblock/test/karte3-lade.cjs <datei>`.
- Wer `laeden.py` neu laufen lässt, braucht `art/karte3/versorgung-nachfrage.json` (eingefroren, WD4).

## Abnahme (Lauf 5, Auftrag 2026-11-30-0105-nacht-d)
`python3 tools/abnahme.py` (02:3x): RC 0 – 10 erfüllt, 1 teilweise (Versorgung 2 alte Befunde: Grundschulen, Eckladen Ostvorstadt 3/4 – Frage i nach Vorschlag); Daueranforderungen grün. Eigener Fehler der ersten Abnahme: Zeit im Eintrag der Entscheidungsliste geschätzt (02:10 statt 02:06, F25) – berichtigt. Wird am Ende des Laufs noch einmal gelaufen.
