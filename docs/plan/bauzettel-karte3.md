# THE BLOCK – Bauzettel: Karte 3, fast flach (Entwurf 1, 14.11.2026, 15:17)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Der Plan in sechs Schritten vom 14.11.; Schritte 1–3 sind gebaut, die Grundstücke entstehen seit 17.11. aus der Geometrie. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

**Stand: zum Okay. Gebaut ist nichts.**

## Auftrag
- 13:59: „Wir generieren jetzt eine komplett neue Map, sauber, fast ohne Höhenunterschiede. Steigende und absteigende Straßen sind gut … REALISTISCHE MINISIMULATION“
- 15:12: „1. Einverstanden 2. Einverstanden 3. Ganz neu mit den neuen Infos und Erfahrungen, es wurde viel geflickt, diesmal machen wir von vorne rein alles so richtig wie möglich“
- **Damit gilt:** Kai 2–3 m über dem Wasser, Stadt höchstens 8–10 m. Steigen dürfen nur Brückenrampen, Straßen über oder unter dem Bahndamm und ein bis zwei Straßen am sanften Hang (höchstens 6 %). Straßennetz und Viertel entstehen neu.

## Der Weg: sechs Schritte, jeder einzeln zum Okay
| Schritt | Was | Du bekommst |
|---|---|---|
| 1 | **Lageplan (Makro):** Wasser und Ufer, Höhe, Bahn mit Bahnhof, Hauptstraßen, Viertel und ihre Grenzen, Lage der Story-Orte | ein beschriftetes Planbild, deine Entscheidung |
| 2 | Neuer Generator, Grundstufe: Gelände, Wasser, Kai, Bahn, Hauptstraßen, Brücken; Ausgabe so, dass die Welt sie liest | erste Spieldatei mit „Test: …“ |
| 3 | Nebenstraßen und Blöcke | Spieldatei |
| 4 | Grundstücke, dann die Häuser auf den Grundstücken | Spieldatei |
| 5 | Freiflächen, Plätze, Sonderbauten, Läden, Orte; Kesselhaus mit Mauer und Tor | Spieldatei |
| 6 | Spurnetz und Verkehr, Prüfer, Übernahme als Arbeitskarte | Spieldatei |

Danach kommt das Markierwerkzeug.


**Ergänzt 14.11., 20:59 („Glatte Ränder jetzt“):** Schritt 3b – glatte Ränder von Grün, Wegen und Wasser in der Darstellung (das Spiel zählt weiter in 3-m-Feldern). Vorher gehörte das zu keinem Schritt.

### Was du jetzt beurteilen kannst (Stand nach Schritt 3, neu 14.11., Wunsch 20:52/20:59)
Der Rohbau zeigt mit Absicht nur flache Farben. Diese Tabelle sagt, was fertig ist, was später kommt und in welchem Schritt – damit „kommt noch“ und „Fehler“ nicht verwechselt werden. Jeder Sprungpunkt zeigt dazu im Spiel einen Soll-Text („Soll“ / „Noch nicht da“) und die Farblegende; **M** öffnet die Karte.

| Was du siehst | Stand | Wenn es falsch aussieht |
|---|---|---|
| Lage von Wasser, Bahn, Hauptstraßen, Vierteln | fertig (Schritt 1–2) | Fehler – bitte melden |
| Höhe, Kai, Damm, Brücken, Unterführungen | fertig (Schritt 2) | Fehler – bitte melden |
| Verlauf der Nebenstraßen, Kreuzungen, Blockgrößen, Wendekreise, Fußgängerzone am Markt | fertig (Schritt 3) – **hier lohnt dein Blick** | Fehler oder unsinnig – bitte melden |
| Ränder von Straßen, Grün, Wegen und Wasser | glatt (seit 21:21); im Spiel zählt weiter das 3-m-Feld | Stufen = Fehler |
| Beige Flächen ohne Häuser | kommt in Schritt 4 (Grundstücke, Häuser) | noch nichts zu beurteilen |
| Sonderflächen (Kirche, Schule, Krankenhaus, Kaserne – Vorschlag) | nur ausgewiesen; Belegung in Schritt 5 | Vorschlag ändern geht jederzeit |
| Leere Plätze, Parks, keine Bäume, Bänke, Laternen, Läden, Poller | kommt in Schritt 5 | noch nichts zu beurteilen |
| Keine fahrenden Autos, keine Ampeln, keine Schilder | kommt in Schritt 6 | noch nichts zu beurteilen |
| Flache Farben statt Bildern (Asphalt, Pflaster, Gras) | Einkleiden nach den sechs Schritten | noch nichts zu beurteilen |
| Geländer am Kartenrand | gewollt (Grenze der Spielwelt) | – |

## Was diesmal anders ist
1. **Erst Stadt, dann Straße, dann Haus** (Bible 23). Nichts wird auf Gelände gelegt, das nicht dafür geformt ist (`ursachen.md` 5).
2. **Die Höhe entsteht an einem Ort.** Der Generator rechnet die fertige Höhe je Feld und alle Bauwerke, die Welt liest nur (U2). Die Formschichten der Welt (`welt_gelaende.formen`) laufen für Karte 3 nicht.
3. **Eine Wahrheit für die Lage.** Linien und Vielecke im Generator, ein einziges Rasterwerkzeug für alle Felder (F38).
4. **Jede Höhenstufe hat einen Körper:** Bordstein, Türstufe, Treppe, Kaimauer, Rampe, Widerlager (F39). Gemessen wird „Kante ohne Bauwerk“ und „Tür mehr als 0,15 m über dem Boden davor ohne Stufe“, Ziel jeweils 0.
5. **Prüfen vor dem Bauen** (F27). Die Selbstprüfung jeder Generator-Stufe steht vor ihrem Bau. Sturzkarte und Maßvergleich laufen auf jeder Spieldatei.

## Schritt 1 jetzt
- **Was:** Lageplan der ganzen Karte als Bild, je Teil ein Satz mit echtem Vorbild. Die Vorbilder sind ostdeutsche Hafenstädte, recherchiert mit Quellen.
- **Bleibt als Pflicht** (`geschichte.md`, `leitfaden.md`):
  - Bahnhof (Ankunft mit nichts)
  - Kesselhaus relativ zentral in einer alten Industriebrache, mit Garten, Mauer und einem Tor
  - Baumarkt
  - Platte (Kiezgrößen)
  - Meile mit Kneipen (ihr Revier)
  - Hafen und Fischhafen (Hafenleute)
  - Bäckerei-Filialen
  - ein Ort ohne Macht
- **Entsteht neu:** Zahl, Zuschnitt und Anordnung der Viertel, Kanal, Wall. Die Steckbriefe in `viertel.md` sind Erfahrung.
- **Bleibt technisch:** 3 m je Feld, 768 × 768 Felder (2,3 × 2,3 km), denn Motor und Prüfungen rechnen damit. Karte 2 bleibt unangetastet in `art/karte2`, Karte 3 kommt nach `art/karte3`.
- **Nicht dabei:** Code, Generator, Welt. Es gibt 0 fal-Bilder.
- **Fertig, wenn:** Du hast den Plan abgenommen oder gesagt, was anders soll. Vorher gibt es einen kurzen zweiten Prüfer mit der Frage „Sieht das in echt so aus?“.

## Schritt 2 – Ergebnis: Grundstufe (17:41, zum Testen im Spiel)
**Dateien:**
- `tools/karte3/gen.py`: Generator → `art/karte3/karte.json`, `hoehe.npy`, `bruch.npy`, `spiegel.npy`
- `tools/karte3/pruef.py`: Prüfung, vor dem Generator geschrieben
- `tools/karte3/welt3.py`: Welt, liest nur → `dist/der-block-karte3.html`
- `test/karte3-lade.cjs`: Ladetest, Gehtest über jede Brücke, Bilder der Sprungpunkte

**Abweichung vom Bauzettel (angesagt 17:1x):** eigenes schlankes Welt-Werkzeug statt `welt_bau.py`. Die alte Datei ist fest auf Karte 2 zugeschnitten und formt den Boden nach. Motor, Figur und Sturzkarte sind dieselben.

**Gebaut:**
- 17 Hauptstraßen (Gehweg bündig, noch ohne Bordstein)
- Wasser mit Spiegel; Kai und Ufermauer als senkrechte Mauerfläche; Böschungen laufen auf 18 m ins Wasser
- Bahndamm mit Stützmauern (234 Stücke), 5 Unterführungen, Bahnviadukt West mit 18 Stützen
- Bahnhof als Körper, Wehr am Teich, Teichgrabenbrücke mit Geländer
- Geländer an der Ufermauer des Teichgrabens

**Gemessen:**
- `pruef.py` A–K ohne Fehler:
  - 0 Kanten ohne Bauwerk
  - größter Sprung auf befestigter Fläche 0,10 m
  - Straßen höchstens 3,0 %
  - lichte Höhe mindestens 4,53 m
  - Kai 2,5–2,6 m, Ufermauer am Graben bis 4,3 m, dort mit Geländer
- Sturzkarte auf der Spieldatei: alle Zeilen 0.
- Ladetest ohne Fehler; Gehtest über die Brücke auf drei Linien: durch.
- Gegenproben mit absichtlichen Fehlern schlagen an: Stufe, Körper auf Fahrbahn und Gehweg, niedrige Brücke, Kante an der Böschung, fehlendes Geländer, Wasser unter der Brücke.

**Zweiter Prüfer** (Agent, 17:2x–17:3x), Urteil „erst beheben“, alles behoben:
- **Teichgrabenbrücke nicht passierbar** (Wasserfeld unter der Platte sperrte). Jetzt Bauwerksfeld 9, dazu der Gehtest.
- **Böschung endete in versteckter 0,5-m-Kante.** Sie läuft jetzt ins Wasser; Prüfung B richtet sich nach der Art des Ufers aus der Lage.
- **Ufermauer am Graben ohne Geländer.** Geländer gebaut, Prüfung H2 neu; H misst die Mauerhöhe jetzt selbst.
- **Damm ragte an zwei schrägen Unterführungen auf den Gehweg.** Die Lücke rechnet die Dammbreite mit; Prüfung F misst mit der echten Form, auch auf dem Gehweg.
- **Kante am Kartenrand.** Dort steht ein Geländer.
- **Bilder älter als die Spieldatei.** Neu aufgenommen.

Bestätigt hat er: Welt gleich Karte (Höhe auf 5 mm), `welt3.py` formt nichts nach.

**Dabei gefunden, F40:** Die Sturzkarte las Plätze aus Karte 2 und schrieb ihren Bericht dorthin. Behoben.

**Test des Projektinhabers (17:53):** „sieht alles sauber aus“. Einzige Änderung: Der Platz der Korbfreunde liegt jetzt mitten in den Wallanlagen (17:57). Unter dem Viadukt passte kein Basketballfeld. Er ist als Platz in der Lage eingetragen, eben, aus Asphalt, mit zwei Körben.

**Offen, nicht in Schritt 2:**
- Bordstein
- Nebenstraßen, Häuser, Werk
- Das Auto über die Brücke ist nicht eigens getestet (es nutzt dieselbe Regel wie das Gehen).
- Ufer im Grünen folgen dem 3-m-Raster, mit Wasserrand gemildert.

## 3-m-Felder und Höhe (Frage 15:42: „SOFERN die 3-m-Felder keine Probleme mit den Höhen verursachen“)
- **Nachgesehen in `welt_motor.html` (`hoehe()`, `kViertel()`):** Der Boden ist ein Dreiecksnetz zwischen den Feldmitten im Abstand von 3 m, die Höhe ist in Zentimetern gespeichert. Ein Höhenunterschied zwischen zwei Feldern wird deshalb zu einer 3 m langen Schräge. Senkrecht geht es nur über eine Bruchkante, und die liegt immer auf einer Feldgrenze.
- **Bei fast flachem Gelände ist das kein Problem:** 3 % Gefälle sind 9 cm je Feld, also glatt. Probleme gab es in Karte 2 nur, weil Stufen und Kanten im Boden entstehen mussten: Bordstein, Platzrand, Kai, Hof-Ebenen.
- **Regel für Karte 3:**
  - Der Boden trägt nur glattes Gelände.
  - Jede gewollte Kante ist ein eigener Körper entlang ihrer echten Linie, nicht auf dem Raster: Bordstein, Kaimauer, Rampe, Stufe, Damm.
  - Bruchkanten im Boden gibt es nur, wo eine Kante genau auf einer Feldgrenze liegt.
- **Gemessen in Schritt 2:**
  - größter Höhenunterschied zwischen Nachbarfeldern abseits von Bauwerken, Ziel unter 0,2 m
  - Sturzkarte
  - „Kante ohne Bauwerk“
- **Wenn das scheitert:** Ein feineres Höhenraster (1 m) ginge, wäre aber ein Umbau am Motor und würde vorher gefragt.

## Schritt 1 – Ergebnis: Lageplan Entwurf 2, abgenommen (16:01, zur Abnahme)
**Dateien:**
- `art/karte3/lage.json`: die Lage in Metern; der Generator liest sie in Schritt 2
- `art/karte3/lageplan.png`: das Planbild
- `tools/karte3/lage.py`: Erzeuger mit Selbstprüfung

**Aufbau, je mit echtem Vorbild:**
- **Altstadt auf einer Anhöhe direkt am Hafen**, ringsum die Wallanlagen auf dem geschleiften Wall, im Osten ein Stadtteich (Rostock, Stralsund).
- **Der einzige Hang** ist der Altstadt-Südhang: die Gassen vom Kai zum Markt, 2,6 → 5,8 m, höchstens 3,3 %.
- **Bahnhof vor dem Nordtor**, außerhalb des alten Kerns (Wismar: Bahnhof nördlich der Altstadt; Stralsund: zwischen Altstadt und Vorstadt).
- **Fernbahn auf einem Damm** (+5,5 m). Alle Straßen gehen eben darunter durch, ohne Rampen.
- **Alte Landstraßen sternförmig von den Toren.** Vor dem Westtor liegt die Meile, wie die Reeperbahn vor dem Hamburger Tor. Daneben die Brache (alte Rangiergleise, frei seit der Wende) mit Hochbunker und Festplatz, und das Werk mit dem Kesselhaus.
- **Industrie und Hafen** an Bahn und Wasser im Westen, mit zwei Hafenbecken als Finger.
- **Gründerzeit-Vorstädte** an den Chausseen im Norden und Osten.
- **Gewerbe auf dem alten Güterbahnhof** mit dem Baumarkt, neu nach 1990.
- **Kleingärten in zwei Taschen.**
- **Zwei Plattengebiete der 70er am Stadtrand** an der Straßenbahnachse (Rostock Südstadt, Stralsund Grünhufe und Knieper West). Am Ostrand eine Schnellstraße.

**Selbstprüfung** (`python3 tools/karte3/lage.py`, ohne Fehler):
- Höhe Land 2,5–9,0 m; steilste Stelle außerhalb des Hangs 2,1 %.
- Landkante über dem Wasser: Kai 2,5 m, Teich 1,3–2,2 m (Böschung).
- Keine Straße endet im Nichts, keine läuft durchs Wasser ohne Brücke oder durch Bahnanlagen.
- Bahnhof → Tor des Werks 603 m über die Hauptstraßen; Tor → Baumarkt 1.470 m (Umweg × 1,22).
- 0,2 ha Land ohne Viertel.

**Zweiter Prüfer** (Agent, Lauf 15:53–15:57): 12 Befunde, alle behoben:
- Wallring durch den Teich
- Teich ohne eigenen Spiegel, ohne Wehr
- Unterführungen auf den Rampen der Parallelstraßen (jetzt Damm 5,5 m, eben darunter)
- Umweg zum Baumarkt
- fünf Straßen enden im Nichts
- Straßen durch Bahnhof und Güterbahnhof
- Kai neben der Wasserkante
- Nordhälfte in Streifen (jetzt zwei Plattengebiete mit Volkspark, Kleingärten in Taschen)
- Brache ohne Grund (jetzt alte Rangiergleise, Werksgleis)
- Höhenangaben von Hand (jetzt aus dem Raster)
- kleine Widersprüche, Beschriftungen

Neu in der Selbstprüfung als Regeln: Straßenende, Straße im Wasser, Straße durch Bahnanlagen, Weglängen.

**Abgenommen 14.11., 16:14** („Passt so, hauptsache wir haben mal eine Version“):
- **Straßenbahn statt Hochbahn.** Der Platz der Korbfreunde liegt unter der Eisenbahnbrücke: Der Damm wird an der Werkstraße auf 160 m zur Stahlbrücke auf Stützen (Bahnviadukt West).
- **Kesselhaus:** Die Lage ist in Ordnung.
- **Namen:** Alle Namen bleiben Platzhalter.

**Quellen der Recherche (14.11.2026):**
- [Lernhelfer: Hansestadt Rostock](https://www.lernhelfer.de/schuelerlexikon/geografie/artikel/hansestadt-rostock): Stadthafen an der Altstadt, Industrie westlich der Warnow, neuer Hafen außerhalb
- [unser-stadtplan.de: Rostock](https://m.unser-stadtplan.de/stadtplan/rostock/kartenstartpunkt/stadtplan-rostock.map): Vorstädte des 19. Jh., Wohngebiete ab 1960 am Rand
- [Wikivoyage: Wismar](https://de.wikivoyage.org/wiki/Wismar): Bahnhof nördlich der Altstadt
- [Wikiwand: Stralsund Hbf](https://wikiwand.com/de/Bahnhof_Stralsund): Bahnhof zwischen Altstadt und Tribseer Vorstadt
- [Stralsund, Statistik: Stadtgebiete](https://www.stralsund.de/export/sites/hst/buerger/rathaus/statistik/statistische_jahrbuecher_gesamt/Statistisches_Jahrbuch_2018/01.-Allgemeines.pdf): Stadtteiche, Bastionengürtel, Grünhufe, Knieper
- [Lernhelfer: Stadtentwicklung in Mitteleuropa](https://www.lernhelfer.de/schuelerlexikon/geografie/artikel/stadtentwicklung-mitteleuropa): Wall in Straßen und Grün erkennbar, Industrie an Bahn und Flüssen, Kleingärten am Rand
- [ISTG Münster: Stadtmauer](https://www.uni-muenster.de/Staedtegeschichte/istg_digital/EinfuehrungStaedtegeschichte/Stadtmauer.html): Schleifung der Mauern wegen Bahnhof und Erweiterung

## Risiken
- Der neue Generator ist viel Arbeit. Die Schritte 2 bis 6 dauern mehrere Sitzungen, ehrlich geschätzt schaffen wir heute Schritt 1 und vielleicht Schritt 2.
- Die Welt hat außer den Formschichten noch eigene Korrekturen (Hinterfüllung, Bruchkanten, Brückenenden in `welt_bau.py`). Ob sie bei Karte 3 stillhalten, zeigt erst Schritt 2 mit Ladetest, Sturzkarte und dem Vergleich Welt gegen Karte je Feld.
- Flach kann langweilig aussehen. Das beurteilst du im Spiel.

## Was du entscheidest
1. Okay für den Weg in sechs Schritten?
2. Okay für Schritt 1?
3. Maßstab und Größe wie Karte 2 (2,3 × 2,3 km, 3-m-Felder)?

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `uebergabe.md` (14.11., 14:00) | Leitbild, Höhen nur wo nötig, schlanker Ablauf | Grundlage |
| Antworten 15:12 | Höhen, steigende Straßen, ganz neu | Grundlage |
| `ursachen.md` U1–U4, Abschnitt 5 | Höhe an einem Ort, Erdbau im Generator | Punkte 1, 2 |
| Fehlerliste F27, F37, F38, F39 | messen vor bauen, Stufen nur an Grenzen, ein Raster, Regel braucht Bauwerk | Punkte 3–5 |
| World Creation Bible 23, 30 (Phase 2) | Makro vor Meso vor Mikro; Inhalt eines Masterplans | Schritt 1 |
| `kartenregeln.md` A1–A28, K1–K17, P1–P10 | Aufbauregeln aus echten Städten | gelten als Erfahrung; die Höhenregeln (K16, A25, Abschnitt 6, P10) werden für flach neu gefasst |
| `strassenbau.md` S1–S22, N1 | Netzregeln | bleiben; Steigungen höchstens 6 % außer Rampen |
| `geschichte.md`, `leitfaden.md`, `viertel.md` | Story-Orte, Mächte | Pflichtorte bleiben, Zuschnitt neu |
| `bauzettel-generator-neu.md` 2 | Absicht je Fläche, Grenzwerte (Stufe, Mauer, lichte Höhe) | Erfahrung; Zahlen werden für flach neu gesetzt |
| `welt_bau.py`, Weg `ERDBAU` | Die Welt liest die fertige Höhe | Schnittstelle für Schritt 2 |

## Annahmen
- **A1 – Die Welt liest fertige Höhe:** Der Weg existiert. `welt_bau.py` liest mit `ERDBAU` die Dateien `hoehe_fertig.npy`, `bauwerke.json` und `erdbau_masken.npz` und ruft `formen()` nicht auf (nachgesehen 15:17). **Nicht geprüft:** ob er mit einer ganz neuen Karte durchläuft. Das zeigt Schritt 2 mit dem Ladetest (F20).
- **A2 – 3 m je Feld fest:** nachgesehen. `welt_bau.py` bricht bei anderem Maßstab ab.
- **A3 – Karte 2 bleibt Byte-gleich:** Karte 3 hat einen eigenen Ordner und einen eigenen Generator. Geprüft wird es am Ende jedes Schritts mit der Prüfsumme von `art/karte2`.
- **A4 – So sehen ostdeutsche Hafenstädte aus:** Altstadt am Hafen, Wallanlagen, Bahnhof außerhalb des alten Kerns, Gründerzeit ringsum, Industrie an Bahn und Wasser, Platte am Rand. **Belegt** mit den Quellen in „Schritt 1 – Ergebnis“. Nicht belegt: dass die Altstadt auf einer Anhöhe über dem Hafen liegt (gestaltet, nicht recherchiert).
- **A5 – Fast flach braucht kaum Erdbau:** Stufen entstehen fast nur an Kai, Bahndamm, Rampen und Bordsteinen. Das ist ein Schluss, **nicht gemessen**. Schritt 2 misst es.
