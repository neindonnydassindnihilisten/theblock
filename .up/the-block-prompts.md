# THE BLOCK – Bildaufträge an fal: Bausteine und Prüfliste (Fassung 1, 12.11.2026, 5:47)

Auftrag des Projektinhabers: **„Dann musst du für fal bessere Prompts formulieren, basierend auf unserem Stilplan und den Hauptinspirationen. Bilder hochladen bei einzelnen Dingen, die man spezifisch generieren muss.“** Anlass: Der erste Stil-Anker der Figur war **„super generisch“** und traf keine der Inspirationen.

Gehört zu `the-block-stil.md` (maßgeblich für den Stil), `the-block-bauauftrag.md` (Maße, Regeln, Modell-Vergleich), `the-block-typen.md`, `the-block-bildplan.md`. Werkzeug: `python3 tools/prompt.py`.

## 1. Warum das erste Bild generisch war

| Fehler im ersten Auftrag | Folge | Jetzt |
|---|---|---|
| „leicht überzeichnet … weiterhin eine glaubwürdige echte Person, keine Karikatur“ | Das Modell malte einen normalen Menschen | Form als eigene Schicht mit Maßen: Hände anderthalbfach, Schuhe riesig, sechs Köpfe hoch |
| Haltung „neutral, entspannt, Arme hängen“ (für das Zerschneiden) | keine Haltung, kein Auftritt | Anker mit Auftritt; das Teileblatt entsteht danach als Bearbeitung des Ankers |
| Farben „gedeckt, schmutzig, wenige kräftige Akzente“ | grau-oliv-blau, nichts knallt | Kleidung laut (Farbflächen, Neon, Glanz), Haut und Schatten dreckig |
| Als Stilvorlage nur Hände und Innenraum | Das Modell übernahm deren nüchternen Realismus auch für den Körper | Vorlagen gelten ausdrücklich nur für die Zeichenweise, nicht für Motiv und Proportion |
| Gesicht „müde, selbstbewusst“ | Allerweltsgesicht | Gesicht mit Merkmal (Zahnlücke, Narbe, schiefer Blick) und Ansage |
| Die Hauptinspirationen kamen im Auftrag gar nicht vor | keine ihrer Eigenschaften im Bild | ihre Merkmale stehen als feste Schicht in jedem Auftrag |

Dazu ein Fehler im Plan selbst: Stil-Leitbild und Figuren-Doc sagten „Körper **leicht** überzeichnet“. Das war zu zahm für „laut, selbstbewusst, überzeichnet“. Geändert in „**deutlich** überzeichnet“ (Nachtrag im Stil-Leitbild).

## 2. Jeder Auftrag hat dieselben Schichten

| Schicht | Woher | Inhalt |
|---|---|---|
| 1 Zeichenweise | unsere Hände, Bild A | Buntstift und schwarzer Marker auf Papier, Schraffur in eine Richtung, Papier scheint durch, leicht schiefe Linien |
| 2 Form | Hauptinspirationen (als Merkmale, nie als Name oder Bild) | „verzerrter Großstadt-Realismus“: großer Kopf mit schwerem Kiefer, sehr breite Schultern, lange Arme, riesige Hände und Schuhe, weite Kleidung mit großen Falten; Gesichter mit Charakter |
| 3 Auftritt | Hauptinspirationen | laut und selbstbewusst; eine fette schwarze Außenkontur wie bei einem ausgestanzten Aufkleber; Kleidung in lauten Farben der 90er gegen dreckige Haut und Schatten; Spritzer und Marker-Spuren |
| 4 Zeit und Ort | Entscheidungen, Typenliste | deutsche Großstadt Mitte der 90er, Hafenstadt, Platte, Kiosk; Mode von hier, nicht aus New York |
| 5 Motiv | Typenliste, Karte, Bauauftrag | wer oder was genau, mit Erkennungszeichen und Haltung |
| 6 Blatt | Bildart | Ansichten, Maße, was nahtlos sein muss |
| 7 Verbote | Arbeitsregeln | kein Text, keine Logos, keine echte Person, keine vorhandene Spielfigur |

Zwei Stärken der Überzeichnung stehen bereit: **deutlich** (sechs Köpfe hoch, Hände anderthalbfach) und **stark** (fünf Köpfe, Hände doppelt). Der Projektinhaber wählt am Bild.

Die Bausteine stehen wörtlich in `tools/prompt.py`; ein Auftrag wird immer daraus gebaut, nie frei formuliert. Für Gebäude, Fahrzeuge, Läden und Anzeigen kommen eigene Bausteine für Schicht 2 und 6 dazu, sobald diese Bilder anstehen (Gebäude: schiefe Linien, zu große Fenster und Türen, fette Bordsteinlinie, Graffiti und Plakate als Ebene; Fahrzeuge: gedrungen, zu große Räder, breite Kotflügel).

## 3. Welche Bilder mitgehen

- **Immer:** zwei bis drei eigene Bilder im gültigen Stil, nur für die Zeichenweise. Für Figuren am besten Bilder mit Kleidung und Körper (Taxi-Rückbank, Knie), nicht nur Hände.
- **Sobald es einen abgenommenen Anker der Art gibt:** dieser Anker, dann als Vorlage für alles („derselbe Zeichner, dieselbe Welt“).
- **Nur bei Dingen, die genau so aussehen müssen** (Entscheidung 5:47): eigene Fotos des Projektinhabers (Kesselhaus, Ruine), maßgenaue Vorzeichnungen für Bausatz-Teile, Grundrisse.
- **Nie:** Bilder aus Spielen, fremde Zeichnungen, fremde Fotos (Ausnahme Kesselhaus intern), echte Personen, Marken.
- **Technik:** Lokale Dateien lassen sich aus Claudes Umgebung nicht zu fal hochladen. Bis `fal.media` freigegeben ist, gehen nur Bilder, die schon bei fal liegen, und Dateien bis 64 KB. Für die wenigen Dinge mit Foto-Vorlage reicht das als verkleinertes Bild oder als Strichvorlage (siehe 4).

## 4. Hinweis des Projektinhabers: Strich-Vorverarbeitung („scribble“ bei fal)

Angesehen (Seite des Modells): Es erzeugt kein Bild, sondern macht aus einem Bild eine **Strichkarte** (zwei Verfahren, HED und PiDi). Nutzen für uns:
- **Eigene Fotos als Formvorlage ohne Foto-Look:** Aus dem Kesselhaus-Foto wird eine Strichkarte; die geht als Vorlage mit, der Stil kommt aus unseren Bildern. Das trifft die Form, ohne dass das Foto durchscheint. Eine Strichkarte ist klein und ließe sich auch ohne Freigabe hochladen.
- **Maßgenaue Bausatz-Teile:** Unsere Vorzeichnungen sind schon Strichkarten; dafür braucht es das Verfahren nicht.
- **Prüfen:** Strichkarte vom Ergebnis gegen Strichkarte der Vorlage legen, um Lage von Tür und Fenstern zu messen.
- **Grenze:** Das Verfahren braucht selbst ein Bild bei fal (also dieselbe Hochlade-Frage), und ob unser Zeichen-Modell eine Strichkarte genau genug befolgt, zeigt erst ein Versuch im Modell-Vergleich. Preis steht nicht auf der Seite.

## 5. Prüfliste: Jedes Bild gegen die Inspirationen (vor dem Zeigen)

| Frage | Bestanden, wenn |
|---|---|
| Form | Hände und Schuhe fallen sofort auf; Schultern deutlich breiter als echt; Kopf nicht naturgetreu klein |
| Auftritt | Die Figur steht nicht neutral; man liest eine Haltung in einer Sekunde |
| Kontur | fette schwarze Außenlinie rundum; Figur löst sich wie ein Aufkleber vom Papier |
| Farbe | mindestens zwei laute Farbflächen der 90er; Stadt und Haut gedeckt |
| Gesicht | ein Merkmal, das man wiedererkennt; kein Katalog-Gesicht |
| Zeit und Ort | mindestens zwei Dinge, die nach Deutschland um 1995 aussehen |
| Zeichenweise | Buntstift und Marker sichtbar, kein glatter Digital-Look, kein Aquarell |
| Verbote | kein Text, kein Logo, niemand Echtes, keine bekannte Figur |

Fällt ein Bild bei zwei Fragen durch, wird es nicht gezeigt, sondern der Auftrag geändert (höchstens drei Versuche, dann anderer Weg; Bauauftrag 5a).

## 6. Klein anfangen (Entscheidung 5:47)
„Wir fangen klein an und arbeiten uns hoch. Selbst wenn am Anfang einige normale Häuser noch gleich aussehen, wir machen Kompromisse am Anfang, Hauptsache die Unique-Dinge stehen.“ Reihenfolge: erst die einzigartigen Dinge (Kesselhaus, Sonderbauten, Typen, die Viertel tragen), normale Häuser aus einem kleinen Baukasten, der kreativ benutzt wird (spiegeln, mischen, Überlagerungen, Farbe). **Kosten eines Baukastens:** in kleinster Fassung 6 bis 9 Bilder je Bausatz (Bildplan, Schnitt 1); die Bilder werden hundertfach benutzt.

## 7. Gesicht, Hände, das Abgefuckte (Entscheidung 12.11., 6:06)
Der Projektinhaber hat drei Bilder grotesker Karikatur-Gesichter gezeigt und dazu gesagt: „Sowas, bisschen Beavis and Butt-Head auch, das Abgefuckte nicht vergessen. Die Hände!!“ Die Bilder gehen **nicht** an den Generator; ihre Merkmale stehen als Text in drei neuen Schichten (wörtlich in `tools/prompt.py`):

| Schicht | Baustein | Merkmale (abgelesen, ohne Namen) |
|---|---|---|
| 2a Fratze | `FRATZE` | absichtlich hässlich: verformter Schädel (zu lang, beulig, schief), Gesicht ungleich, wie leicht geschmolzen; tiefe Augen mit dunkelvioletten Ringen, hervorquellende rot geäderte Augäpfel mit kleinen Pupillen, ein Auge größer; große hässliche Nase; schiefer Mund mit Zahnfleisch, gelbe krumme Zähne mit Lücken, Über- oder Unterbiss; wächserne gelbliche Haut mit Fettglanz, Schweiß, Pickeln, Schorf; Haare wie eine Bürste, jede Strähne einzeln gekratzt; Blick: dumpf, Kiefer hängt, 90er-Abhänger, dazu eine Drohung |
| 2b Hände | `HAENDE` | **beide Hände in jeder Ansicht ganz sichtbar, nie in Taschen**; riesig, adrig, nikotingelbe Fingerkuppen, dreckige abgebrochene Nägel, Schorf auf den Knöcheln; so genau gezeichnet wie das Gesicht, wie auf unseren eigenen Hand-Bildern |
| 3a Zustand | `ABGEFUCKT` | verbraucht und dreckig: Flecken, Brandlöcher, lose Fäden, abgestoßene Schuhe, blaue Flecken, Pflaster, Stoppeln; nichts sauber, nichts hübsch, nichts niedlich |

Die Haltung eines Typs darf die Hände nie verdecken (Typ 1 geändert: Arme hängen vom Körper weg, Hände halb zur Faust).

Prüfliste (Abschnitt 5) dazu: **Hände** – in allen Ansichten sichtbar, größer als echt, dreckig und genau gezeichnet. **Fratze** – das Gesicht ist hässlich und ungleich, kein müder Normalmensch. **Zustand** – Dreck und Schäden an Kleidung und Haut. **Blatt** – Kleidung und Zubehör sitzen in allen Ansichten gleich; gerade Ansicht ohne Blick von unten.

## 8. Modell-Vergleich Figur (12.11., 6:06; Bauauftrag 5a)
Ein und derselbe Auftrag (`python3 tools/prompt.py figur 1 stark`), dieselben drei eigenen Stilbilder, je ein Bild. Vergleich: `art/probe/figur/vergleich_modelle_03.png`.

| | A Nano Banana 2.1 | B GPT Image 2.6 | C Seedream 5 Pro |
|---|---|---|---|
| Fratze | zu zahm: müder Normalmensch | **trifft**: schiefer Schädel, Glotzaugen, gelbe Zähne | trifft, aber eher Zombie als Abhänger |
| Hände | sichtbar, kaum vergrößert | **riesig, adrig, dreckig, genau** | groß, als Fäuste (Finger kaum zu sehen) |
| Abgefuckt | Flecken, sonst ordentlich | **stark**: Dreck, Risse, Schuhe | mittel, Hose glänzt wie neu |
| Form (stark) | fast echte Maße | stark; Blick von unten, Füße dadurch zu groß | stark und gedrungen |
| Zeichenweise | Buntstift und Marker, sauber | **Schraffur und Marker am dichtesten an unseren Händen** | eher gemalt, glatter |
| Blatt (gleich in 3 Ansichten) | **am saubersten** | Tasche und Gurt stimmen; Kopf einmal nach oben gedreht | **Fehler**: Bauchtasche vorne und auf dem Rücken |
| Verbote | bestanden | bestanden | **durchgefallen**: Zeichen auf den Schuhen sieht aus wie ein Marken-Logo |
| Fehler am Rand | gezogene Bodenlinie | Bauchtasche lila statt wie beschrieben | – |

**Empfehlung (Claude):** B für Figuren. A als Ausweich-Modell, wenn ein Blatt über viele Ansichten genau gleich bleiben muss (dann mit einem B-Bild als Vorlage). C nicht für Figuren (Logo, Tasche doppelt). Offen für den nächsten Versuch mit B: gerade Ansicht verlangen („auf Augenhöhe, kein Blick von unten, Schuhe höchstens anderthalbfach“), Kopf im Profil waagerecht. Das Urteil gilt nur für Figuren; Gebäude bekommen einen eigenen Vergleich.

## 9. Mischung (Entscheidung 12.11., 12:12)
Der Projektinhaber zum Modell-Vergleich: **„Eine Mischung aus 1 und 2 und unserem Hip-Hop-Zeichenstil wäre cool.“** Dazu ein weiteres Vorbild (Zeichnung eines Trinkers mit kratzigem Federstrich). Gelesen als: zwischen Bild A (Nano Banana: echter Mensch, sauberes Blatt) und Bild B (GPT Image: Fratze, Hände, Dreck), mit der Form aus Schicht 2 (Straßen-Basketball- und Hip-Hop-Prügelspiel der späten 90er). Das Vorbild geht nicht an den Generator.

Neue Stärke **mix** (`python3 tools/prompt.py figur <nr> mix`):

| Baustein | Inhalt |
|---|---|
| `FRATZE_MIX` | hässlich mit Absicht, aber ein Mensch vom Kiosk, kein Zombie: leicht schiefer langer Schädel, schwerer Kiefer, große Nase mit großen Nasenlöchern, müde Augen mit Ringen und hängenden Lidern (Augäpfel normal groß), krumme gelbliche Zähne mit Lücken, fettige Haut, Pickel, Stoppeln; Blick: dumpfer Abhänger, halb gelangweilt, halb auf Ärger aus |
| `FORM['mix']` | Hip-Hop-Form: Kopf zu groß, sehr breite Schultern, lange Arme, Hände etwa 1,75-fach, dicke Schuhe, sehr weite Kleidung, fünfeinhalb Köpfe hoch |
| `KRATZ` (aus dem neuen Vorbild) | nervöser, kratziger Federstrich; jedes Haar ein eigener Strich (Bürstenhaar, Stoppeln an Kinn und Hals, Haare auf Unterarmen und Knöcheln); Schweißtropfen; knubbelige Knöchel, Falten an jedem Gelenk; ein gekritzeltes selbstgemachtes Tattoo auf einem Handrücken |
| `GERADE` | gerade Ansicht auf Augenhöhe, kein Blick von unten, Kopf im Profil waagerecht, Schuhe höchstens anderthalbfach |

Erzeugt (12:19, ein Bild, GPT Image): `art/probe/figur/anker_platte_04_mix.webp`. Ergebnis: Mensch statt Zombie, Hände groß und sichtbar; „gerade Ansicht“ hat das Modell nicht befolgt (weiter Blick von unten).

## 10. Richtung offen (12.11., 12:17)
Der Projektinhaber: „Glaube ich habe uns vielleicht in die falsche Richtung geführt, wir haben mit den ekligen und nicht ekligen Händen angefangen im leicht übertriebenen hyperrealistischen Stil.“ Die Richtung der Figuren wird neu besprochen. Bis dahin gilt keine der Stärken als abgenommen. Gegenüberstellung: `art/probe/figur/vergleich_04_richtung.png`.

Was die Hände ausmacht (abgelesen an den eigenen Bildern): echte Maße, nur leicht übertrieben; dünne, tastende Linien statt fetter Kontur; feine Schraffur, die der Form folgt; gedeckte Hautfarben, Farbe nur als Akzent (gelbe Fingerkuppen, rote Stellen); viel weißes Papier; das Eklige steckt im Detail (Adern, Schorf, Nägel), nicht in der Verformung.

## 11. Richtung „wie die Hände“ (Entscheidung 12.11., 12:26 und 12:28)
**Leitidee (12:28):** zwei Bildwelten mit drastischem Kontrast – fern (von oben) gemalt auf dem Block, nah (Ego-Sicht, Hände, Dinge, Gesichter) überrealistisch.

Für Figuren in der Nähe gilt: Zeichenweise und Maße der Hände, **keine Außenkontur**, nur das **Gesicht etwas übertrieben („verzogen“, wie eine Hip-Hop-Karikatur)**. Abschnitte 2 (Schichten 2 und 3), 7 (Fratze) und 9 (Mischung) sind für Figuren überholt; die Prüfliste in 5 gilt ohne „Kontur“ und „Form“, dafür neu: **Hände-Vergleich** (liegt das Bild neben einer unserer Hände, sieht es aus wie vom selben Blatt?).

Bausteine (`tools/prompt.py`): `ZEICHNUNG_H` (dünne, tastende Linien, feine Schraffur entlang der Form, gedeckte Haut, Farbe nur als Akzent, viel weißes Papier, ausdrücklich keine Kontur), `KOPF_DETAIL` (Poren, Stoppeln, Schorf, Zähne, einzelne Haare), `KOPF_BLATT` (ein Kopf mit Schultern, läuft ins Papier aus), `KOPF_FORM` in drei Formulierungen:

| | Formulierung | Nano Banana | GPT Image |
|---|---|---|---|
| A leicht | erst richtig nach der Natur, dann jedes Merkmal etwa 15 % verschoben | echter Mensch, kaum übertrieben | echter Mensch, kaum übertrieben, sehr dicht gezeichnet |
| B Kiefer + Ohren | Karikatur eines Realisten: zwei Merkmale klar übertrieben, Rest naturgetreu | Ohren etwas größer, sonst wie A | **Ohren und Kiefer deutlich, bleibt glaubhaft** |
| C verzogen | ganzes Gesicht leicht schief gezogen (ein Auge tiefer, Nase krumm, Mund zur Seite) | fast kein Unterschied zu A | **sichtbar verzogen**, Mund und Brauen schief |

Beobachtung (Claude): **Nano Banana** trifft die Zeichenweise der Hände am besten (lockerer Strich, Farbe als Lasur, viel Papier – die Hände stammen von diesem Modell), reagiert aber kaum auf die Formulierung; alle drei Köpfe sind fast derselbe. **GPT Image** setzt die Formulierungen um und ist „überrealistischer“ (jede Pore), zeichnet aber dichter und härter als die Hände. Keine Kontur bei allen sechs. Verbote bei allen bestanden.
