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
