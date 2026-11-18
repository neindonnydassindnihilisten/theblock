# THE BLOCK – Bauzettel Welt ausbauen, Runde 1: Sonderbauten (Lieferung C) – Entwurf zum Okay (18.11.2026)

Auftrag 2026-11-18-1654: „… lass mal weiter generieren und welt ausbauen“. **Nicht gebaut.** Fahrplan Schritt 4 (`fahrplan.md`): „Sonderbauten und Orte (Lieferung C) … jeder Ort hat Körper, Name, Art“.

## 1. Was es heute gibt (nachgesehen 18.11., 16:56–17:00)
| Sonderfläche (`art/karte3/lage.json`) | Viertel | Größe | Gedachtes Vorbild (dort notiert) |
|---|---|---|---|
| Rathaus | Altstadt | 46 × 48 m | Backstein-Rathaus der Hansestadt, Laubengang zum Markt, Innenhof |
| Kirche mit Kirchhof | Altstadt | 100 × 90 m | Hauptkirche einer Hansestadt, Backstein, Kirchhof ringsum |
| Museum | Altstadt | 80 × 70 m | Stadtmuseum in einem alten Kloster, Hof mit Mauer |
| Hospital (Stift) | Altstadt | 80 × 90 m | Heiligen-Geist-Hospital: Kirche, Wohnflügel um einen Hof |
| Flohmarkt | Altstadt | 65 × 60 m | Hof an einem alten Speicher an der Kaistraße |
| ehemalige Kaserne | Ostvorstadt | 180 × 450 m | Kaiserzeit, Mauer, Tor an der Oststraße, Exerzierplatz |
| Krankenhaus | Nordvorstadt | 195 × 240 m | Bezirkskrankenhaus in Pavillons, Park dazwischen |
| ehemalige Fabrik | Nordvorstadt | 160 × 145 m | Backsteinfabrik um 1900, Sheddach-Hallen, Schornstein, Hof mit Gleisrest |

- **Berichtigt 17:10 (F61):** Auf jeder der acht Sonderflächen steht ein **Platzhalter-Körper** (ein grauer Kasten, 12 m hoch, Bausatz „Einzelstück“, Art `kesselhaus` – der Name steht in `haeuser.py` Z. 55 nur für die Nutzung 39, nicht für das Kesselhaus); 16:59 stand hier falsch „kein Körper“, nachgesehen war nur die Liste der Bausätze. **Kesselhaus und Bahnhof haben keinen Körper:** im Gebiet Werk und im Bahngelände steht keiner (gezählt in `haeuser.json`). Der Bahnhof ist in `lage.json` ein Rechteck auf dem Damm (205 × 46 m) mit Vorplatz (170 × 70 m), das Kesselhaus ein Punkt im Werk (6,4 ha, Tor zur Feldstraße).
- Eine Formregel für Sonderbauten fehlt: SB11 (`stadtbau-regeln.md`) legt nur Lage und Größe der Flächen fest, nicht die Bauten.

## 2. Vorschlag
1. **Vorbilder zuerst** (Regel „Vorbild zuerst“, F45): je Bau ein echtes Vorbild mit Grundriss, Höhe und Dachform suchen, mit Maßstab vermessen und in `art/vorbilder/` ablegen. Kandidaten (**nicht geprüft**, nur Suchrichtung): Rathaus Stralsund; Marienkirche Rostock oder Nikolaikirche Stralsund; Katharinenkloster Stralsund oder St.-Annen-Kloster Lübeck; Heiligen-Geist-Hospital Lübeck; Speicher am Hafen mit Hof; eine Kaserne der Kaiserzeit mit Mannschaftsblöcken um den Exerzierplatz; ein Krankenhaus im Pavillonsystem (z. B. Hamburg-Eppendorf); eine Backsteinfabrik mit Sheddach; ein mittelgroßes Bahnhofsgebäude.
2. **Neue Regel SB17 „Sonderbauten nach Vorbild“** in `stadtbau-regeln.md`, zum Okay: Grundform, Höhe, Dach, Hof, Mauer und Tor je Bau aus seinem Vorbild, auf die Fläche gesetzt.
3. **Bauen als Rohbau-Körper** wie die Häuser (Kästen, Satteldach, Sheddach, Turm, Mauer mit Tor, Hof frei), flache Farben, **keine Bilder** (0 fal). Jeder Ort bekommt Name und Art in den Daten (für spätere Spielsysteme).
4. **Prüfung vorher** (`pruef_sonder.py`, Ausgangswert: heute 0 von 8 Flächen bebaut): S1 Körper nur auf der Fläche, nicht auf Gehweg oder Straße; S2 jeder Bau mit Tor oder Eingang zur Straße, begehbar; S3 Grundmaße und Höhe höchstens ±20 % neben dem Vorbild (im Maßstab der Fläche); S4 Höfe frei und erreichbar; S5 Sturzkarte 0, Ladetest. Gegenprobe je Prüfung.
5. **Probe** = alle 8 Flächen plus Bahnhof (es sind ohnehin nur neun), je mit Vorbild daneben; zweiter Prüfer; Okay; dann in die Spieldatei. Sprungpunkte „Test: Sonderbau – …“.

**Nicht in Runde 1:** Innenräume, Läden (gibt es als Lage), Bäume, Straßenmöbel, Ampelmasten, Bilder.

## 3. Danach (Vorschlag zur Reihenfolge)
- **Runde 2 – Straßenraum** (Fahrplan Schritt 5): echte Ampelmasten statt Platzhalter, Haltelinien, Zebrastreifen, Parkstreifen sichtbar, Schilder; Vorbild StVO/Richtlinien, vorher Recherche.
- **Runde 3 – Grün und Straßenmöbel:** Bäume an Straßen und in Parks, Laternen, Bänke, Plätze füllen.

## 4. Fragen an den Projektinhaber
1. Okay zu Runde 1 (Sonderbauten zuerst) – oder lieber zuerst Straßenraum oder Grün?
2. Bahnhof mit in Runde 1?

## Quellen
- Fahrplan Schritt 4: `fahrplan.md` (Fassung 2, Stand 17.11.).
- Sonderflächen, Größen und gedachte Vorbilder: `art/karte3/lage.json` (Stand 18.11., gelesen 16:58).
- SB11 Sonderflächen: `stadtbau-regeln.md` (Fassung 14, Stand 17.11.).
- Entscheidung „Sonderflächen bis Lieferung C: Platzhalter-Körper“: `entscheidungen.md` (17.11.).
- Vorbild-Kandidaten in Abschnitt 2: **aus dem Gedächtnis**, nicht recherchiert.

## Annahmen
- ~~Auf den Sonderflächen steht kein Körper~~ – falsch, berichtigt in Abschnitt 1 (F61): je ein Platzhalter-Körper, gezählt an `haeuser.json` (Feld `teil` = `platzhalter`).
- Es gibt keinen Bahnhofs- und keinen Kesselhaus-Körper – geprüft 17:10 an allen Körpern in `haeuser.json` (keiner im Gebiet Werk oder Bahngelände).
- Neun Bauten als Probe sind schnell genug zu prüfen – Annahme, die Dauer ist nicht gemessen.

## Okay 17:05 (Auftrag 2026-11-18-1705)
„Auf gehts, Bahnhof würde ich mit Kesselhaus sogar als erstes machen“ – Runde 1 beginnt mit **Bahnhof und Kesselhaus**, danach die acht Sonderflächen.

## Vorbild Rathaus (18.11., 17:07)
„Trossinger Rathaus, vorbild“ mit Foto (`art/vorbilder/sonderbauten-1118/rathaus-trossingen.jpg`): historischer Altbau 1904, sieben Achsen, drei Geschosse, steiles rotes Walmdach mit Gauben, Mittelgiebel mit Uhr, Dachreiter, zwei Eckerker. **Ersetzt** das gedachte Vorbild in `lage.json` (Backstein-Rathaus der Hansestadt mit Laubengang). Kommt nach Bahnhof und Kesselhaus. Offen: Die Fläche am Markt ist 46 × 48 m, das Vorbild ist kleiner (geschätzt 25–30 m breit) – Rest als Hof oder Platz, Frage beim Bau.

## Probe Kesselhaus (18.11., 17:10–17:33, Auftrag 2026-11-18-1705) – nicht baureif, Fragen offen
- **Prüfung vorher:** `tools/karte3/pruef_sonder.py` (S1 Gelände, S2 Tor und Zugang, S3 Maße und Schornstein, S4 Garten; Gegenprobe), Ausgangswert `art/karte3/sonder-ausgangswert.txt` (Kesselhaus fehlt).
- **Runde 1** (Vorbild aus dem Netz: Konsummühle Magdeburg): zweiter Prüfer **nicht baureif** – das Kesselhaus hatte der Projektinhaber schon am 11.–13.11. mit eigenen Fotos und Maßen festgelegt (F62).
- **Runde 2** (nach den Fotos `art/stil/orte/kesselhaus-*` und `architektur.md` Abschnitt 5: Halle 30 × 21 m mit abgeschrägten Ecken, flacher Giebel, Anbau mit rotem Dach vorn, runder Betonturm, Backstein-Schornstein 25 m am Gebäude, Mauer mit Torbogen an der Feldstraße; Parkverbot vor dem Torbogen in `spurnetz3.py`): eigene Prüfung ohne Befund, Gegenprobe schlägt an; zweiter Prüfer **nicht baureif** (19 Befunde): Halle laut Foto höher (Traufe etwa 13 m, First 17–18 m, Neigung etwa 30°), Turm auf der anderen Seite, Schornstein in die Ecke an der Traufseite (Entscheidung 13.11., 1:24), Flügel mit hoher Fensterwand fehlt, vorderer Anbau über die ganze Giebelbreite mit Walmdach, Außentreppe, gelber Nebenbau, Werkstatt, Zufahrt und zwei Stellplätze, überwachsene Mauerreste fehlen; Festlegungen vom 13.11. für Karte 2: **großes Tor in der Mitte (12 m)**, **Mauer direkt an der Gehwegkante**, **höher als 2,6 m (gebaut 3,5 m)**; außerdem 13.11.: „das Grundstück des Kesselhauses ist aber zu groß, das kann ruhig halb so groß sein, rest kann zum Park werden“.
- Probedatei `dist/der-block-karte3-probe-sonderbauten.html` (Hauptspieldatei unverändert), Bilder `art/karte3/probe-sonder/`.
- **Fragen an den Projektinhaber, bevor Runde 3 gebaut wird:** (1) Gelten die Festlegungen vom 13.11. auch für Karte 3 – großes Tor (12 m?), Mauer 3,5 m direkt am Gehweg? (2) Mauer um das ganze Werk (6,4 ha, `lage.json`) oder um ein halb so großes Grundstück, der Rest Park? (3) Höhe nach dem Foto (Traufe etwa 13 m, First 17–18 m) statt 12–14 m aus `architektur.md`? (4) Bahnhof: ein Vorbild (Foto) wie beim Rathaus? Für den Bahnhof gibt es keine Festlegung; heute steht vor dem Damm ein Platzhalter-Kasten 195 × 15 m.

## Antworten 17:41 und Foto 17:42 (Auftrag 2026-11-18-1741)
- Form: Giebel mit Rundfenster vorn, davor der Anbau mit rotem Walmdach über die ganze Breite; **grauer Rundturm links, Backstein-Schornstein rechts** (von vorn gesehen); Halle **länglich**; Rückseite flach abgeschlossen mit abgeschrägten Ecken, hoher Fensterwand zwischen ockerfarbenen Pfeilern und **Spruchband** (Wortlaut 17:47: „Taubtrüber Ginst am Musenhain“); daneben Torbogen und gelber Backstein-Nebenbau.
- Tor 12 m in der Mitte, Mauer 3,5 m an der Gehwegkante; Grundstück halb so groß, Rest Park; Traufe etwa 13 m, First 17–18 m.
- **Innenraum** (Foto 17:42): Maschinenhalle mit Fliesenboden, große Maschine mit Schwungrad und Generator, Empore über Eck auf Säulen mit Geländer, Schalttafelwand an der Empore, Wände unten ocker, oben weiß. Der Motor kann noch keine begehbaren Häuser – festgehalten als Vorgabe für die Innenräume; im Rohbau stimmt die Halle innen so groß, dass Empore und Maschine später hineinpassen.
- Bahnhof: Vorbild recherchieren und vorschlagen.

## Probe Kesselhaus Runde 3 (18.11., 17:44–18:05, Auftrag 2026-11-18-1741)
- **Prüfung vorher:** `pruef_sonder.py` Fassung 2 (Grundstück halb so groß, Rest Park; Mauer 3,5 m, ein Tor 12 m in der Mitte der Front an der Feldstraße, Torpfeiler; Mauer an der Gehwegkante; Halle Traufe 13 ± 1,5, First 17,5 ± 1, 30° ± 5, Breite 14,5 m ± 20 %, Giebel zum Tor; Turm links, Schornstein rechts vom Tor aus; Kopfbau mit Spruchband hinten; länglich; Flügel, Treppe, Nebenbau, Werkstatt, Mauerreste; Garten ≥ 90 % frei), Gegenprobe mit sechs verdorbenen Fassungen. Ausgangswert an Runde 2: `art/karte3/sonder-ausgangswert-r3.txt` (4 Befunde).
- **Bau** (`sonderbauten.py`, `kesselhaus` neu, `halbes_werk`): alles im Rahmen am Tor (a ins Werk, r rechts wie im Motor). Vorplatz 34 m; Anbau 6 × 14,5 m mit rotem Dach (Walmdach als Satteldach quer); Halle 14,5 × 30 m, Traufe 13 m, First 17,2 m; rechts Flügel 7,75 m, 13,5 m flach mit abgeschrägter Ecke, Schornstein 25 m mit Haube, Außentreppe als Gerüst (vier Stützen, drei Podeste); links niedrigerer Teil 10,5 m und grauer Rundturm 4,6 m × 14,5 m; hinten Kopfbau 16 × 26 m, 15 m, abgeschrägte Ecken, Spruchband „Taubtrüber Ginst am Musenhain“ (als Feld, Schrift fehlt im Rohbau); daneben Torbogen 1925 (3 m, 3,6 m licht) und gelber Nebenbau (Farbe `gelbklinker` neu im Motor); Werkstatt; drei Mauerreste 1,2 m. Grundstück 34 739 m² (50 %), Mauer 3,5 m, Tor 12 m mit Torpfeilern „Hörma und Söhne“. Parkverbot über die ganze Torbreite (`spurnetz3.py`).
- Ergebnis: `pruef_sonder.py` ohne Befund, Gegenprobe schlägt an. Bilder `art/karte3/probe-sonder/k3_*.png`, Probedatei `dist/der-block-karte3-probe-sonderbauten.html` (Hauptspieldatei unverändert). Sprungpunkte „Test: Sonderbau – Kesselhaus vor dem Tor“, „… hinten“, „… im Garten“.
- Fehlt im Rohbau: Fenster (Rundfenster, Fensterwände), Schrift, Walmdach, Bäume und Beete, Zufahrt und Stellplätze als Fläche, Innenraum.
- **Zweiter Prüfer Runde 3:** nicht baureif (16 Befunde), alle umgesetzt: Flügel bündig bis an den Kopfbau; Schornstein außen an der Flügelwand in der Ecke zum Kopfbau (13.11., 1:24; Prüfung S3 darauf umgestellt: ≤ 0,5 m zu Flügel und Kopfbau statt „vordere Hälfte“); Treppe längs der Flügelwand (6,5 × 2,5 m, 9 m); Turm Mitte q −11, 4 m; linker Teil mit rotem Pultdach 10,6 → 13 m und Kamin; Oberlicht; Torbogen 1925 an der Ecke des Kopfbaus; Kopfbau 13 m hinter der Giebelwand, rechts 9 m über den Flügel hinaus, 32 m lang; Zufahrt, Hof, zwei Stellplätze als Pflaster. Der Motor bekommt jetzt auch Pultdächer aus den Häuserdaten (`fh` in `welt3.py`, `haeuser_probe.py`).
- **Runde 3b:** nicht baureif nur noch wegen zweier Fragen: **(D)** Größe – mit dem 32 m langen Kopfbau ist das Kesselhaus 51 × 39 m; `architektur.md` nennt „Hallenbau etwa 30 × 20 m“. **(9)** Am 12-m-Tor ein Torbogen mit „Hörma und Söhne“ (`architektur.md` §5 „Zufahrt durch einen Torbogen“) oder nur Pfeiler?
- **Bahnhof, Vorschlag 18.11. (Recherche):** Vorbild Bahnhof Dresden-Neustadt (1898–1901): Empfangsgebäude am Fuß der hoch liegenden Gleise, Bahnsteighalle oben, großer Vorplatz. Passt zu unserem Bahndamm (Krone 10,1 m). Antwort offen; Vorplatz hieße den Block vor dem Damm wegzulassen (Frage).

## Kesselhaus Runde 4 (18.11., 18:33–18:50, Auftrag 2026-11-18-1832)
- Antworten 18:32: Hauptgebäude gut; „die Halle dahinter ist viel zu groß, vor allem zu hoch“; Werkstor „auf jeden Fall mit Torbogen und Name“.
- Prüfung zuerst (`pruef_sonder.py` Fassung 3): Kopfbau 8 m bis 1 m unter der Traufe, Rauminhalt höchstens 1,2 × Hauptgebäude (Zahl eigene Wahl), länglich ≥ 1,2 (vorher 1,3, eigene Wahl, mit dem kleineren Kopfbau angepasst); Torbogen mit Namen über dem Tor, ≥ 4 m licht; Gegenprobe jetzt acht Fassungen. Ausgangswert an Runde 3: `art/karte3/sonder-ausgangswert-r4.txt` (3 Befunde).
- Bau: Kopfbau 22 × 30 m, 9 m (vorher 32 × 39 m, 15 m); Torbogen 1925, Nebenbau, Werkstatt nachgerückt; Nebenbau niedriger (Traufe 5 m, First 8,2 m – zweiter Prüfer Runde 4, Befund E: er überragte den Kopfbau; Prüfung S3 misst es jetzt); Werkstor 12 m mit Torbogen „Hörma und Söhne“, 4,5 m licht, Pfeiler 5,7 m. Eigene Prüfung ohne Befund, Gegenprobe schlägt an. Zweiter Prüfer Runde 4: nicht baureif nur wegen B (Fassade und Torbogen 1925 zwischen Schornstein und gelbem Bau sind von vorn nicht zu sehen; Frage, ob wichtig).

## Bahnhof – Entwurf zum Okay (18.11., Auftrag 2026-11-18-1832, „3. Ja und ja“: Vorbild Dresden-Neustadt, Vorplatz statt Block)
**Was:** Empfangsgebäude am Fuß des Bahndamms nach Dresden-Neustadt, Bahnsteige mit Halle oben auf dem Damm, Bahnhofsvorplatz als Platz. **Was nicht:** Innenräume, Tunnel zu den Bahnsteigen (Rohbau), Züge, Straßenbahn.
**Heute (nachgesehen):** Platzhalter-Kasten „Bahnhof“ 955–1150 × 1081–1096, 4,1–15,5 m (`art/karte3/l3/karte.json`); Damm nur 10 m breit (1070–1080, Krone 10,1 m, Boden 4,2 m); `lage.json` hat den Vorplatz (990–1160 × 1110–1180), er ist nie gebaut: dort liegen Block 181 ganz und der Nordteil von Block 165 mit Häusern; der Startpunkt „Bahnhofsvorplatz (Start)“ (1075, 1140) liegt heute in Block 165.
**Vorschlag (Maße eigene Wahl, kleiner als das Vorbild, weil die Stadt kleiner ist):**
1. Empfangsgebäude 100 m lang (Vorbild 177 m), symmetrisch, zwei Eingänge, Mittelhalle 32 × 20 m, 14 m hoch (Vorbild 52 × 30 × 17 m), Flügel zweigeschossig etwa 11 m; heller Putz wie Sandstein.
2. Damm am Bahnhof auf etwa 30 m verbreitert (Bahngelände reicht bis 1052): zwei Mittelbahnsteige, vier Gleise; Bahnsteighalle 120 × 30 m, Bogen etwa 9 m über dem Bahnsteig (Vorbild 146 × 70,5 × 19,3 m, Mittelhalle 35,24 m).
3. Vorplatz aus `lage.json` als Platz im Generator (`lage.py` plaetze → L1 bis Stadt); Block 181 entfällt, Block 165 endet bei 1180. Danach ganze Kette neu (Häuser, Läden, Spurnetz, Bevölkerung).
**Prüfung vorher (pruef_sonder.py, Bahnhof B1–B5):** B1 Empfangsgebäude ≤ 1 m vor dem Damm, nicht auf Straße, Grundstück, Wasser; B2 Maße ± 20 % zur Wahl, Mittelhalle höher als die Flügel; B3 Bahnsteige auf Dammkrone ± 0,3 m, Halle über den Bahnsteigen; B4 Vorplatz ohne Haus und Grundstück, Startpunkt auf dem Platz, Zugang von Bahnparallele und Bahnhofstraße; B5 Sturzkarte 0, Ladetest. Ausgangswert am heutigen Stand.
**Was unbemerkt falsch sein kann:** Häuser oder Läden des Blocks 165 bleiben auf dem Platz (B4); Damm-Verbreiterung schneidet die Bahnparallele (B1, Sturzkarte); Bevölkerung verliert Wohnungen (Bevölkerungsprüfung B1–B12 vorher/nachher).
## Quellen
- Stralsund Hbf: Empfangsgebäude 1903–1905 aus Backstein-Sichtmauerwerk (de/en.wikipedia.org, Bahnhof Stralsund, gelesen 18.11., 18:48) – Vorschlag Farbe.
- Dresden-Neustadt: Empfangsgebäude etwa 177 m, Sandstein, Mittelhalle 52 × 30 × 17 m; Bahnsteighalle 146 × 70,5 × 19,3 m, auf 6,35 m, Mittelhalle 35,24 m; zwei Tunnel; Vorplatz Schlesischer Platz (en.wikipedia.org, Dresden-Neustadt station, gelesen 18.11.).
- `lage.json` (Bahnhof, Vorplatz, Bahnparallele, Bahnhofstraße), `art/karte3/l3/karte.json` (Damm, Platzhalter), `stand-l2.json` (Blöcke 165, 181) – gelesen 18.11., 18:40.
## Annahmen
- Die Stadt ist kleiner als Dresden → Bahnhof etwa halb so groß (eigene Wahl, Frage 1).
- Vier Gleise reichen für den Hauptbahnhof einer Hafenstadt (eigene Wahl, Frage 2).
- Der Vorplatz aus `lage.json` war gewollt und ist nur nicht umgesetzt (an den Daten geprüft: Platz fehlt in `lage.plaetze`).
**Fragen:** (1) Bahnhof halb so groß wie Dresden (100 m Front)? (2) Damm am Bahnhof auf 30 m verbreitern (zwei Bahnsteige)? (3) Heller Putz/Sandstein oder Backstein?

## Kesselhaus in der Stadt; Vorplatz zurückgestellt; Probe Bahnhof Runde 1 (18.11., 18:49–19:25, Auftrag 2026-11-18-1847)
- **Kesselhaus in der Hauptspieldatei:** `stadt.py` ruft nach den Häusern `sonderbauten.py` und `pruef_sonder.py` (Bericht `art/karte3/stadt-haeuser/pruefung-sonder.txt`, ohne Befund). Häuser und Läden Byte-gleich wie vorher, Spurnetz 3 Parkplätze weniger (Werkstor), Sturzkarte 0, Ladetest ok.
- **Vorplatz:** gebaut im Generator (`lage.py` Platz „Bahnhofsvorplatz“ = `bahn.bahnhof.vorplatz`; `geo_raum.py`: Vorplatz endet am Straßenraum; `geo_bloecke.py`: Block-Nummern bleiben stabil – vorher verschob der neue Platz alle Nummern, und die 72 Hand-Blöcke hätten nicht mehr gepasst). Gemessen: Vorplatz 9 464 m², deckt 100 % der Fläche aus `lage.json`, Blöcke 181 weg, 162/165/182 kleiner, alle 72 Hand-Blöcke übernommen, sonst Grundstücke gleich (Splitter zusammen 6,8 m²). **Dabei gefunden:** `laeden.py` verteilt die Läden der ganzen Stadt neu, sobald sich ein Block ändert – rund 120 Läden zogen um, 124 Namen wechselten, 3 Läden ohne Namen. **Deshalb zurückgestellt** (Zeile in `lage.py` auskommentiert, Daten wie vorher). Frage an den Projektinhaber.
- **Probe Bahnhof Runde 1** (`sonderbauten.py --bahnhof`, `dist/der-block-karte3-probe-bahnhof.html` mit Vorplatz, Bilder `art/karte3/probe-bahnhof/`): Prüfung B1–B5 vorher (Ausgangswert `sonder-ausgangswert-bahnhof.txt`), danach ohne Befund, Gegenprobe B1/B2/B3/B5 schlägt an. **Zweiter Prüfer: nicht baureif** – Mittelhalle soll nach SB17 aus dem Vorbild skaliert werden (etwa 29 × 17 × 9,6 m, vortretend), zwei Eingänge, zwei Mittelbahnsteige wie im Entwurf (gebaut: Mittel- und Hausbahnsteig), Bahnsteigkanten 1,7 m statt 2,5 m von der Gleisachse, Bahnsteighöhe über der Schiene, Übergang des breiten Damms in den Fernbahndamm, neue Gleise ohne Anschluss, Dach der Mittelhalle vom Motor bei 7 m gekappt (Prüfung B2 misst es falsch), eigene Wahl vollständig nennen, Quelle Stralsund in „## Quellen“.

## Vorplatz in der Stadt; Bahnhof Runde 2 (18.11., 19:52–20:40, Auftrag 2026-11-18-1952)
- Fragerunde als Auswahl (Antworten in `entscheidungen.md`). **Vorplatz eingeschaltet** (`lage.py`), ganze Kette neu: Läden einmal neu verteilt (gewählt), Häuser 3 480 statt 3 493, Sturzkarte 0, Ladetest ok, S5 ohne Befund. Neu offen: **H10** 4 Ersatz-Grundstücke in den Blöcken 162 und 182 liegen nur am Vorplatz, nicht an einer Straße – dort steht **kein Haus**; **L22** 3 Läden ohne Namen (Apotheke, Friseur, Spedition: die Namenslisten sind aufgebraucht).
- **Bahnhof Runde 2** (Prüfung Fassung 2 vorher, Ausgangswert `sonder-ausgangswert-bahnhof-r2.txt`, 7 Befunde an Probe 1): Mittelhalle 29 × 15 m, First 14,9 m, 5 m vor den Flügeln, zwei Eingänge; zwei Mittelbahnsteige (6,5 × 120 m), vier Gleise, Damm 38 m, zu den Enden verjüngt (so lang, wie das Bahngelände reicht), Geländer an der Nordkante; eine Halle 82 × 28 m. Eigene Prüfung ohne Befund, Gegenprobe schlägt an. **Zweiter Prüfer Runde 2: nicht baureif** – Gleis zu nah an der Gebäudewand und an der Dammkante (behoben: Gebäude ab 1083, Gleise 1055–1079,3, 3,7 m zur Wand, Geländer); offen als Fragen: Verjüngung kürzer als echte Weichenstraßen (~150 m; das Bahngelände ist nur 205 m lang), vier leere Grundstücke am Vorplatz, zwei Straßen quer durch den Vorplatz. Plätze heißen im Spiel unten links „Hof“ (Feldart 8 wie der Markt).
- **20:36 (Auftrag 2026-11-18-2036):** Häuser mit Front zum Vorplatz (`haeuser.py`; Prüfung H3, H10, H18 zählen die Platzkante als Front), Straßen durch den Vorplatz bleiben, kurze Weichenstraßen bleiben (Spiel-Verkürzung), Ladennamen Kaputtheke, Salon Dauerwelle Doris, Nordfracht. Stadt neu: Häuser 3 484, H3/H10/H18 0, L22 0, Sturzkarte 0, Ladetest ok. Bahnhof-Probe auf diesem Stand neu gebaut.
