# Kurzstand Spur D „Stadtdesign“ (Fassung 5, 30.11.2026, Lauf 5 – Nachtauftrag, Stand 02:4x)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`). Aufträge `2026-11-29-1537-stadtdesign` (Lauf 1–2), `-1957-antworten-d` (Lauf 3), `-2105-rundgang-d` (Lauf 4), **`2026-11-30-0105-nacht-d` (Lauf 5, Nachtauftrag 00:31: offene Punkte, Fragen nach Vorschlag)**, System `stadtdesign`. Sperre `auto-lauf-d.json`, Wahlen `wahlen-d.md` (WD1–WD47), Lehren `lehren-d.md` (LD1–LD20). Bauzettel: `-versorgung-ab.md` (Verbindungsplan), `-banken-`, `-lebensmittel-`, `-wachen-`, `-villen-`, `-aerzte-`, `-wohngebiet-`, `-antworten-`, `-rundgang-ab.md`, **`-fachhandel-ab.md`, `-fachaerzte-ab.md`, `-hausaerzte-ab.md`, `-obergrenze-meile-ab.md`, `-landvergleich-ab.md` (Lauf 5)**. Daten heute: **Fassung 8 (Läden) / 8e (Ärzte)**.

## Antwort auf die Frage des Projektinhabers („sinnvoll platziert?“)
Vorher nein; jetzt (gemessen mit `pruef_versorgung.py`, Fußweg auf dem Gehwegnetz, Fassung 8e, 81 842 Bewohner):
| Art | vorher (f9005ac) | jetzt | Soll (Quelle) |
|---|---|---|---|
| Banken | 3 | 34 (halber Weg 802 → 182 m) | ≥ 33 (Ost 2000: 1 je 2 455) |
| Automaten | 4 | 47 | ≥ 38 (1996: 1 je 2 181) |
| Post | 1 | 13 | ≥ 12, alle ≤ 2 000 m |
| Lebensmittelmärkte | 6 | 24 + 15 Eckläden | 8–24 |
| Bekleidung / Schuhe | 11 / 1 | 40 / 12 | 1 je 2 130 / 7 100 (mit Umland, Antwort d) |
| **Fleischer (Lauf 5)** | 11 | **22** (Altstadt 4, Nordvorstadt 10, Ostvorstadt 4, Hafenvorstadt 2, je Platte 1) | ≥ 15 (Handel Brandenburg 1993), Ziel 37 (Handel + Handwerk); gebaut 1 je 3 700 (WD38) |
| Bäcker | 13 | 13 (Goldene Kruste, entschieden) | – |
| **Buchläden / Optiker (Lauf 5)** | 4 / 4 | 4 / 4 (nichts gebaut) | ≥ 4 (Brandenburg 1993) / nur gezählt |
| Reisebüros | 4 | 14 | 1 je 6 100 |
| Apotheken, Drogerien | 11, 2 | 18, 7 | 1 je 5 000, 1 je 13 000 |
| Arztpraxen (Daten) | 0 | 46 Hausärzte + **52 Zahnärzte + 60 Fachärzte + 1 Gesundheitszentrum (Lauf 5)** | 1 je 1 795 / 1 560 / 1 357 / 84 000 |
| Wachen | 1 | 2 (zweite nur Daten) | 2 |
| Zellen ohne Halteplatz | 33 | 0 | 0 |
| Grundschulen | 0 | 0 | 22 → Karten-Chat |
Läden 327 → 478 offene (493 mit leeren und Betrieben). `pruef_versorgung`: **2 Befunde** (Grundschulen; Eckladen Ostvorstadt 3/4 – Frage i), Selbsttest 17/17. Fachärzte je 1 000 Bewohner in Ringen um den Markt 1,01 / 0,64 / 0,72 (SB10: innerster Ring am dichtesten; zweiter Ring steigt – offen); Praxen bis 30 m vom Viertelrand 4/41, 6/46, 12/55 (Bewohner 16,8 %); mit anderer Praxis unter 20 m 1/41, 0/46, 3/55.

## Schlussstand (Lauf 5, laufend fortgeschrieben)
**Fertig und geprüft in Lauf 5**
- **N1 Fachhandel nach Dichte** (Fassung 8): Fleischer 13 → 22 (Zeile D7 am Ende von `VERSORGUNG_D`, frühere Kennungen gleich: L001–L484 unverändert); erster Bau 5 Befunde L23 (Fleischer neben Eckläden) → Fleischer halten 150 m zu Eckläden; L1–L26 0, Gegenproben alle, `pruef_d_gleich` 0 (Hauptspieldatei sha1 3af4500c… unverändert). Kaufkraft 91 Tage: Fleischer 0 in Not, nach auswärts 31,3 → 30,3 Mio. DM, in Not 52 von 478 (`kaufkraft-fassung8.txt`). Optiker, Buchläden: Quelle und Messung, nichts gebaut.
- **N2 Zahn-, Fachärzte, Gesundheitszentrum** (Fassung 8d, nur Daten in `aerzte-d.json`, kein Kern liest sie): drei Runden zweiter Prüfer (17 + 18 + 12 Befunde) → Praxen im Obergeschoss jedes Wohnhauses mit ≥ 2 Geschossen per Zufall nach Bewohnern (gierige Regeln machten Gruppen, Gitter, Paare – LD19), Fachärzte 30 % Altstadt ohne Mindestabstand, Platte ≤ 4 je Haus, Gesundheitszentrum an der Krankenhauszufahrt (Plattenstraße).
- **N4 Obergrenze an den Nebenstraßen der Meile** (Fehler im Generator und in L8/L24: Teilwort „Meile“): Gegenprobe zuerst (vorher nicht erkannt), jetzt am Grenzfall 13/12, `frei_strasse` für Generator und Prüfung, `laeden.json` byte-gleich (`bauzettel-obergrenze-meile-ab.md`, WD46); zweiter Prüfer N4/N5: 4 Befunde zu N4 – 2 behoben, „Markt“ greift nie (vermerkt), Hof-Läden des Bestands zählen weiter gegen 12 (offen).
- **N5 Vergleich mit dem Land Brandenburg 1993** (nur Messung, `bauzettel-landvergleich-ab.md`, WD47; zweiter Prüfer N4/N5: 9 Befunde zu N5, alle behoben): Einzelhandel ohne Handwerk und Dienste 197 statt 432 bei Landdichte (46 %); weit darunter Getränke 5/40, Elektro 6/21, Uhren 2/8, Blumen 9/21, Fahrrad 0/10, Spielwaren 0/6, Restaurants 1/64, Hotels 1/11; darüber Kioske 33/7, Trödel, Apotheken, Kneipen, Cafés. Kein Soll (Land mit Dörfern, Stadt mit Umland).
- **N6 Drogerie nach Landdichte** (Fassung 9b, `bauzettel-fachhandel2-ab.md`, WD48): Drogerien 7 → 9; Elektro/Getränke gebaut und nach dem zweiten Prüfer zurückgenommen.
- **Offen aus N6 (zweiter Prüfer N6-1):** Eckgrundstücke an der Hauptlage haben die Tür teils an der Nebenstraße – `haupt_lage` misst das Grundstück, die Tür setzt `haeuser.py` (nicht Spur D); betrifft auch ältere Stellen (WD33, z. B. 4 der 9 neuen Fleischer).
- **N3 Hausärzte nach derselben Regel** (Fassung 8e, WD44, ersetzt die Lage aus WD22): Ketten an den Grenzstraßen 15/41 → 4/41; zweiter Prüfer 9 Befunde (u. a. Zufall je Viertel neu gesät) behoben.
- **Fragen g–m nach Vorschlag entschieden** (unten, WD38–WD43).
- Probe `dist/der-block-karte3-probe-d.html` (Fassung 8e): 205 Sprungpunkte, neu „Test: Stadt – Fleischer [Platzhalter] (neu, Lauf 5)“, „– Zahnarztpraxis (nur Daten)“, „– Facharztpraxis (nur Daten)“, „– Gesundheitszentrum (ehemalige Poliklinik, nur Daten)“.
**Offen mit Grund (zweiter Prüfer N1/N2)**
- Fleischer neben Bank/Supermarkt (L488–L491, 14–33 m): Bündel an der Hauptlage aus demselben Rechenweg (Gewinn an Weg); in echt liegen Nahversorger an Hauptstraßen beieinander (SB10, A26), eine Zahl dazu fehlt – kippbar.
- Fleischer nur an der Hauptlage (Haupt-/Sammelstraße oder Eckhaus an der Einmündung einer Nebenstraße – 4 der 9 neuen haben darum die Adresse der Nebenstraße: L487, L489, L492, L493; L25 0), nicht an Ecken zweier Wohnstraßen (die gehören den Eckläden, WD27), und 150 m zu Eckläden (sonst bräche L23) – eigene Wahl WD38; die Häufung knapp über 150 m (L488 152 m) folgt daraus.
- Bahnhofsviertel ohne Fleischer (8 560 Bewohner): neue Läden dort ändern die Häuser (LD8) – Karten-Chat, Auftrag 3.
- Fachärzte: im zweiten Ring um den Markt (1 000–1 500 m) je Bewohner leicht dichter als im ersten (0,72 gegen 0,64) – Rundung je Viertel; Zahnärzte je Bewohner in Platte Ost und Hafenvorstadt 0,7 gegen 0,6 (Rundung).
- Ärztehäuser mit mehreren Praxen in früheren Poliklinik-Gebäuden gibt es außerhalb der Platte nicht (keine Quelle gelesen) – kippbar.
- Zahlen ohne Quelle (eigene Wahl, kippbar): 80 m gleicher Art, 30 % Kern, 4 Praxen je Haus in der Platte, Mitte der Zufahrt, 150 m Fleischer.
- **Quellenbefund (nachgeprüft 02:0x, Rechercheur):** Die Zahlen von WD16/WD17/WD26 stehen in HGZ-1/93 Tab. 3.1, Spalte Arbeitsstätten, nach dem Zweig des **Unternehmens** sortiert (Bekleidung 52.42 1 190, Schuhe und Lederwaren 52.43 357, Drogerie 52.33.2 195) – das Zitat stimmt, „HGZ-1, Arbeitsstätten“ gehört dazu. HGZ-3/93 Tab. 3.1 sortiert jede Arbeitsstätte nach ihrem **eigenen** Schwerpunkt (S. 6): Bekleidung 52.42 1 347 (1 je 1 886), Schuhe/Leder 52.43 463 (1 je 5 486), Drogerie 281 (1 je 9 039); die neuen Zahlen von Lauf 5 (Fleisch 456, Bücher 115, Optik/Computer 173) stammen aus HGZ-3. Beide Hefte nur über die Texterkennung gelesen. **Zum Kippen:** HGZ-3 für alle Läden (Bekleidung 43, Schuhe 15, Drogerien 9 statt 40, 12, 7) – Bekleidung/Schuhe sind deine Antwort d, darum nicht geändert.
**Weiter offen (älter):** „arm“ auch in unsanierten Altbauten – **nicht gebaut**: Karte 3 kennt keinen Zustand der Häuser (`viertel-karte3.md`: „Zustands-Stufen je Gebiet (Vorschlag folgt)“ – Design; Immobilien sind Spur A), also gibt es keine Daten, welches Haus unsaniert ist (WD45); gleiche Läden des Bestands dicht (Getränke L228/L230 73 m; Apotheken L084/L085 84 m) – **bleibt** (WD45: der Bestand von 342 Läden bleibt gleich, sonst rücken Kennungen und Häuser aller Kerne; Apotheken nahe beieinander gibt es in Innenstädten); Leerstand 3 % ohne Quelle; nichts am Stadtrand; Banken am Markt 59–71 m; ~~`frei_kand` nimmt „Meile“-Nebenstraßen von der Obergrenze aus~~ **behoben in N4** (WD46, byte-gleich).

## Für den Projektinhaber zum Kippen (Fragen nach Vorschlag entschieden, 30.11., kippbar)
- **(g) Obergrenze für kurze Nebenstraßen:** nein, 12 bleibt (Antwort b). Gemessen: genau 1 Wohnstraße liegt über 4 je 100 m („Nordvorstadt, Nebenstraße 18“, 61 m, 3 Läden: Waschsalon und Schuhreparatur des Bestands, Eckladen L473) – Läden an beiden Enden einer kurzen Querstraße sind normal. Kippen: Grenze 4 je 100 m auch für Wohnstraßen (verschiebt L473).
- **(h) Reisebüros:** Dichte 1 je 6 100 bleibt (14), die Nachfrage prüft der Kern Wirtschaft I beim Zusammenführen (WD32). Kippen: nur 2 Reisebüros.
- **(i) Eckläden:** 1 je 4 000 bleibt Untergrenze, die Prüfung wird nicht gelockert (F56); Ostvorstadt 3 von 4 bleibt als bekannter Befund, weil jede freie Ecke dort unter 150 m von Lebensmitteln liegt. Kippen: „nur wo 150 m kein Lebensmittel ist“ – dann Prüfung ändern (mit Gegenprobe).
- **(j) Zahn-/Fachärzte, Polikliniken:** ja, als Daten (WD39–WD42). Kippen: wieder entfernen oder als Läden/Gebäude (Karten-Chat).
- **(k) Leerstand:** bleibt 3 % (15 von 493), bis eine Zahl von 1996 vorliegt (keine gefunden). Kippen: höher (Osten 1996 eher mehr leer).
- **(l) Bäcker und Fleischer:** Fleischer 22 (WD38); Bäcker bleiben 13 (Goldene Kruste ist deine Entscheidung). Kippen: mehr Goldene-Kruste-Filialen, oder Fleischer nur 15 (Untergrenze).
- **(m) Mischung der Fußgängerzone (WD37, zwei Drittel, 25 m) und keine Obergrenze dort (WD36):** bleibt so.
- **(n) Läden nach dem Landvergleich (WD47, WD48):** gebaut nur Drogerie 7 → 9 (Landdichte HGZ-3, Quelle bestimmt die Zahl). **Elektro und Getränke zurückgenommen** (Fassung 9 → 9b): ihre Zahl hätte die Kaufkraft im Kern bestimmt (Rückrechnung), Getränke landeten in Altstadt-Gassen (zweiter Prüfer N6). Zum Kippen: Elektro (heute 6, Land 21) und Getränke (heute 5, Land 40 mit Dorf-Stützpunkten) – brauchen eine Zahl einer Oststadt um 80 000 Einwohner und eine Lageregel (Getränke nur an Hauptstraße mit Anlieferung, nicht in Gassen); Uhren, Blumen nicht (Kern trägt sie nicht); neue Arten nur mit dir: Restaurant mit Bedienung (heute nur die Gaststätte am Teich, Land 1 je 1 280), Fahrrad/Sport, Spielwaren. Hotels, Tankstellen: Karten-Chat.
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
- **NPC II B5 neu rot mit Fassung 8** (10/10 → 9/10): Szene „Überfall am Laden L072“ findet mit fester Saat keinen Zeugen mehr, weil die neuen Fleischer andere Benannte auf die Wege schicken (Ursache aus der Fehlermeldung „Zeuge nicht mehr da“ erschlossen, nicht im Kern nachverfolgt) – beim Zusammenführen ansehen; nicht gelockert.
- **Bestand-Code geändert (Lauf 5, N4):** `laeden.py` `frei_kand` und `pruef_laeden.py` (L8, L24, Gegenprobe) nutzen `frei_strasse` statt des Teilworts „Meile“ – als AUSBAU-D-Blöcke markiert; Wirkung heute byte-gleich (`cmp` 02:15).

## Prüfungen anderer Kerne, die durch die neuen Daten andere Zahlen messen
Auf **Fassung 8** (Lauf 5, 01:22–01:36, alle 13 parallel auf 2 Kernen, `--ohne-gegenproben` wo vorhanden; NPC II und Gesamt einzeln wiederholt – G10 Rechenzeit fiel parallel, NPC II stürzte parallel beim Lesen ab; `art/karte3/probe-versorgung/kerne-d.txt`): Geld 17/17, Wirtschaft 17/17 (Gegenproben 53/53), Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi 10/10, Gesamt 11/12 (G4 wie immer). Die Ärzte-Daten (8e) liest kein Kern.
| Prüfung | Fassung 4 | Fassung 7b | Fassung 8 | Ursache |
|---|---|---|---|---|
| Betriebe | 9/10 (B4) | 8/10 (B4, B3) | 8/10 (B4, B3) | wie 7b: B4 Beute des ersten Supermarkts (251 221), B3 Pleiten 4,0 % je Monat (Reisebüros, Bekleidung ohne Umland) |
| Lieferwagen | 8/10 | 8/10 (L1, L10) | 8/10 (L1, L10) | wie 7b (Spur B) |
| NPC I | 9/10 (N4) | 9/10 (N4) | 9/10 (N4) | wie Fassung 4 |
| NPC II | 10/10 | 10/10 | **9/10 (B5)** | Szene „Überfall am Laden L072“ (nächster Laden am Markt, unverändert) mit fester Saat 31: mit den neuen Arbeitsplätzen der Fleischer gehen andere Benannte vorbei, es bleibt kein Zeuge („Zeuge nicht mehr da“, „kein zweiter Zeuge für Bestechen“) – Szene hängt vom Zufall der Vorbeigehenden ab (wie B3 in Fassung 6b); nicht gelockert |
| Polizei I | 8/10 (P5, P10) | 8/10 | 8/10 (P5, P10) | wie 7b |
Keine Prüfung wurde gelockert (F56). Zahlen, die sich verschieben: Läden 478 offene, Bewohner 81 842, Wohnungen −515 gegen f9005ac, Kennungen L485–L493 neu (Fleischer), Prüfsummen der Probeläufe.

## Kaufkraft (Wirtschaft I, 91 Tage, `mess_kaufkraft_d.cjs`)
Über die Kapazität nach auswärts 49,9 (f9005ac) → 31,3 (Fassung 7b) → **30,3 Mio. DM (Fassung 8)**. Läden in Not **52 von 478**: Bekleidung 19 von 40, Schuhe 5 von 12, Reisebüros 14 von 14, Kneipen 6, Kiosk 3, Imbiss 2, Blumen 2, Trödel 1 – Fleischer 0.

## Befehle
- Ganze Kette (Lauf 4: 10 min): `python3 tools/karte3/stadt.py --aus <arb>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs`, `aerzte_d.py` – Rückgabewert je Schritt (LD4). `laeden.py --aus <ordner>` allein: 5 min.
- Ärzte allein (Lauf 5): `python3 tools/karte3/aerzte_d.py` (liest wirtschaft.json, gehwege.json, laeden.json, lage.json, stadt-haeuser/haeuser.json; 1 s; fester Zufallsstrang, byte-gleich).
- Messen: `pruef_laeden.py art/karte3/stadt-haeuser/laeden.json [--gegenprobe]`, `pruef_versorgung.py [--selbsttest]`, `pruef_d_gleich.py`, `node tools/karte3/mess_kaufkraft_d.cjs 91`.
- Probe: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`; Ladetest aus einem Arbeitsordner `node /home/claude/theblock/test/karte3-lade.cjs <datei>`.
- Wer `laeden.py` neu laufen lässt, braucht `art/karte3/versorgung-nachfrage.json` (eingefroren, WD4).

## Abnahme (Lauf 5, Auftrag 2026-11-30-0105-nacht-d)
`python3 tools/abnahme.py` (02:3x): RC 0 – 10 erfüllt, 1 teilweise (Versorgung 2 alte Befunde: Grundschulen, Eckladen Ostvorstadt 3/4 – Frage i nach Vorschlag); Daueranforderungen grün. Eigener Fehler der ersten Abnahme: Zeit im Eintrag der Entscheidungsliste geschätzt (02:10 statt 02:06, F25) – berichtigt. Wird am Ende des Laufs noch einmal gelaufen.
