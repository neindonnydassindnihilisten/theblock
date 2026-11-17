# THE BLOCK – Nachprüfung der Schritte vom 14./15.11. gegen die Vorbilder (15.11.2026, 14:35)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Nachprüfung N1–N7 vom 15.11.; offen daraus nur N1 (Altstadt am Hafen). Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

**Auftrag 14:25:** „… daraufhin schauen ob etwas verbessert werden kann, was in den letzten Schritten im letzten Chat vielleicht fehlerhaft war bzw. gebaut wurde ohne die Referenzen zu checken“.
**Geprüft:** Netz der Altstadt (Schritt 3), Flächenplan und Breiten (Lieferung A), die neue Teilung (`tools/karte3/teilung.py`, Probe 13:12) und ihre Annahmen, Sonderflächen. **Maßstab:** die Hamburger Grundkarte 1:5000 (0,579 m je Bildpunkt) und die übrigen Vorbilder in `art/vorbilder/`. Die Messwerte der Vorbilder stehen in `stadtbau-regeln.md`, Abschnitt „Auswertung der Hamburger Karten“.
**Messwerkzeuge Karte 3:** `python3 tools/karte3/mess_bloecke.py art/karte3/karte.json` (Blockmaße, Grundstückstiefen) und `python3 tools/karte3/mess_anteile.py art/karte3/karte.json art/karte3/lage.json` (Flächenanteile je Viertel). Gemessen am Stand `bac2c87` (alte Teilung).

## Befunde
| Nr. | Was | Karte 3 (gemessen) | Vorbild (gemessen) | Woher es kam | Vorschlag | Wer entscheidet |
|---|---|---|---|---|---|---|
| **N1** | **Altstadt-Blöcke zu flach für Giebelhaus und Hof** | 80 Blöcke, kurze Seite netto Median 39 m (25–75 %: 33–47), Gassen Mitte zu Mitte also etwa 46 m; Fläche Median 0,25 ha. Mit zwei Hausreihen wird jedes Grundstück rund 19 m tief. | Lübeck Gründungsviertel (die dichteste Stelle): Gruben 55–70 m auseinander, Grundstücke 22–30 m tief. Hamburg Hafen-Neustadt 1915: 50–80 m. Stralsund 70–140 m; dazu Stralsund: 48 ha Altstadtinsel mit 64 Quartieren und rund 1 100 mittelalterlichen Grundstücken, also im Mittel 0,75 ha je Quartier ([Kellerkataster, Mitt. DGAMN](https://journals.ub.uni-heidelberg.de/index.php/mitt-dgamn/article/view/18575/12393)). Karolinenviertel: Grundstücke 22–35 m tief. | Bauzettel Schritt 3: „40–70 m“ aus kartenregeln A6, ohne Messung an einer Karte; Entscheidung 14.11., 19:23 „wir erlauben kleinere Abstände“ (Knoten 30 m). | Die Folge betrifft Lieferung B: Ein Haupthaus von 12–14 m Tiefe lässt auf 19 m nur 5–7 m Hof. Ein Seitenflügel mit 5 m Abstand zur Rückgrenze (SB7) passt nicht, Gänge und Höfe (SB13) brauchen tiefe Blöcke. Drei Wege: **(a)** Altstadt-Raster weiter (Gassen 55–60 × 80–100 m, wie Lübeck), Netz der Altstadt neu, Sonderflächen neu gelegt; **(b)** Raster bleibt, SB7 wird für die Altstadt angepasst: Haupthaus 10–12 m, kein Seitenflügel, Hof 5–8 m, Gänge nur in den wenigen tiefen Blöcken; **(c)** gemischt: am Hafen dicht wie das Gründungsviertel, zum Wall hin weiter. | Projektinhaber (die Abstände hat er am 14.11. freigegeben) |
| **N2** | **Alle Grundstücke einer Reihe gleich breit** | `teilung.py` teilt jede Reihe in n gleiche Streifen (Probe: alle sechs Stellen). | Karolinenviertel: 8–17 m im selben Block, kein Block mit gleichen Breiten; Dresden und Lübeck ebenso. Gleiche Breiten gibt es nur in Planstädten (Bad Karlshafen, SB14). | Regel 3 der Teilung, Probe 13:12; „gleich breit“ steht in keinem Vorbild. | Breiten streuen im Bereich min–max der Nutzung (etwa ±30 % um das Ziel, fester Zufall je Block, Summe = Frontlänge). Ausnahme: SB14 später gleich breit. | Projektinhaber (Änderung an SB5) |
| **N3** | **Seitengrenzen rechtwinklig zum Block statt zur eigenen Straße** | `teilung.py` nimmt eine Richtung u für den ganzen Block. Laufen die beiden langen Seiten nicht parallel, stehen die Grenzen einer Reihe schräg zu ihrer Straße (Probe, Hafenvorstadt Bild 2: linke Reihe etwa 20° schräg). | Karolinenviertel, Turnerstraße (15° schräg): Grenzen rechtwinklig zur Turnerstraße. Dresden: dasselbe an spitzen Ecken. SB5 sagt schon „rechtwinklig zur Front“. | Fehler im Code gegen eine bestehende Regel (SB5). | Jede Reihe bekommt ihre eigene Richtung aus ihrer eigenen Front. Gemessen wird mit Prüfung F12 (pruef_bau), behoben beim Einbau. | – (Fehler gegen SB5, wird behoben) |
| **N4** | **Kurze Blockseiten ohne eigene Grundstücke** | Die Teilung gibt der Querstraße nur die beiden Eckgrundstücke. Diese reichen dann eine halbe Blocktiefe an der Querstraße entlang. Betroffen: 80 von 117 Gründerzeitblöcken (68 %) haben eine kurze Seite ab 55 m, 50 davon ab 70 m; Altstadt 11 von 80, Hafenvorstadt 7 von 26. | Karolinenviertel: Schon an einer kurzen Seite von 61 m liegt zwischen den Ecken ein eigenes Grundstück zur Querstraße (Turnerstraße Nr. 16). Fast quadratische Blöcke haben auf allen vier Seiten Grundstücke (Blockrand rundum). | Annahme im Bauzettel 4+5 („an der Probe geprüft“): Sie wurde an der eigenen Probe geprüft, nicht an einem Vorbild. | Ab einer kurzen Seite von etwa 55 m bekommt sie eine eigene Reihe: Die Eckgrundstücke sind etwa so tief wie breit, dazwischen liegen Grundstücke zur Querstraße, die bis zur Rückgrenze der langen Reihen reichen. | Projektinhaber (Änderung an SB5) |
| **N5** | Rückgrenze genau in der Mitte und gerade | Teilung: Mittellinie, gerade | Karolinenviertel: Grundstücke einer Seite 33–35 m, der anderen 22–25 m tief; die Rückgrenze springt von Grundstück zu Grundstück um einige Meter. Dresden: bis etwa 1 : 2. | Regel 2 der Teilung; das Vorbild „Mitte“ stimmt, „genau“ nicht. | Hinweis, keine Änderung vorgeschlagen: Für die Häuser zählt die Tiefe (N1), die gerade Rückgrenze ist eine erlaubte Vereinfachung. Wenn gewünscht, später verschieben (bis 1 : 0,7) und mit Sprüngen zeichnen. | Projektinhaber, später |
| **N6** | Zeilen der 50er „eine Reihe tiefer Grundstücke“ | Bahnhofsviertel, Probe Bild 3 und 4 | Keine der fünf Hamburger Karten zeigt Zeilen der 50er; auch die übrigen Vorbilder nicht. | Annahme im Bauzettel 4+5, dort schon „nicht gegen ein echtes Vorbild geprüft“. | Bleibt offen. Es braucht ein Vorbild mit Flurstücken (zum Beispiel Rostock Reutershagen oder Hamburg Barmbek-Süd, Wiederaufbau). | Projektinhaber (Bild liefern oder Suche freigeben) |
| **N7** | Größe der ehemaligen Kaserne | 7,05 ha (Bereich 5–10 ha) | Einziges Vorbild: Lettow-Vorbeck-Kaserne Hamburg-Jenfeld 35 ha (1930er, Stadtrand). Für innerstädtische Kasernen der Kaiserzeit gibt es keine Messung. | Bereich aus Lieferung A, ohne Vorbild für die Größe. | Hinweis: 7 ha ist **nicht geprüft**, aber auch nicht widerlegt (andere Zeit, andere Lage). Vor Lieferung C ein Vorbild messen. | – |

## Was bestätigt ist (keine Änderung)
- **Straßenbreiten:** Gasse 7 m, Wohnstraße 11 m und Hauptstraße 20–24 m im Band passen zu den Hamburger Gängen (6–8 m), den Wohnstraßen im Karolinenviertel (10–12 m) und der Feldstraße (rund 25 m).
- **Verkehrsanteil:** Altstadt von Karte 3 27,4 % (Fahrbahn 15,6 %, Gehweg 11,8 %), Hamburger Kern 25–30 %. Die Hafenvorstadt liegt mit 34,1 % höher; dort laufen die Meile und mehrere Hauptstraßen, kein Befund.
- **Sonderflächen der Altstadt:** 2,3 ha von 35,7 ha (6,3 %), Hamburger Kern rund 6 % Gemeinbedarf. Kirche mit Kirchhof 0,76 ha, Michaeliskirche mit Kirchhof rund 0,8 ha.
- **Gründerzeitblöcke:** Karte 3 netto 67 × 115 m (Median); Karolinenviertel 50–61 × 95–140 m. Das passt.
- **Grundstücksbreiten:** Altstadt 6–11 m und Hafenvorstadt 10–22 m passen; Gründerzeit Ziel 18 m passt zu bürgerlichen Vierteln (Magdeburg, Wien). Das Arbeiterviertel Karolinenviertel ist schmaler (10–14 m); das ist ein Hinweis für die Ostvorstadt, keine Änderung.
- **Wallanlagen:** 55–115 m breit (Median 66 m), im Verhältnis zur Altstadt etwa wie in Hamburg.
- **Keile an Schrägen:** Die Ausnahme in Prüfung F13 (Keile nur, wo der Block selbst spitz ist) passt auch zu Hamburg (Kaiser-Wilhelm-Straße).

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `art/vorbilder/hamburg-1115/grundkarte-5000-st-pauli-2007.jpg` | Blockmaße, Breiten, Tiefen, Blockrand rundum, schiefe Straße, Gänge, Keile | gemessen 15.11., 14:25–14:35 (Messbilder in `messung-hamburg-1115/`) |
| `art/vorbilder/hamburg-1115/stadtplan-st-pauli-1915.jpg` | Abstände St. Pauli Süd und Hafen-Neustadt, Kirchhof, Tore | gemessen 15.11., ±10 % |
| `art/vorbilder/hamburg-1115/hamburg-xplan-planrecht-innenstadt.jpg` | Anteile von Verkehr, Gemeinbedarf und Grün im Kern | gezählt 15.11., ±5 Prozentpunkte |
| `stadtbau-regeln.md` (Fassung 5): Auswertung Lübeck, Stralsund, Wismar und Kataster | Gruben 55–70 m, Tiefen, ungleiche Tiefen (Dresden) | gelesen 15.11., zwischen 14:25 und 14:35 |
| `bauzettel-karte3-schritt3.md`, `bauzettel-karte3-schritt4-5.md`, `entscheidungen.md` (14.11., 19:23) | Herkunft der Abstände, Annahmen der Teilung | gelesen 15.11., zwischen 14:25 und 14:35 |
| `tools/karte3/teilung.py` | Regeln 1–4 der Teilung | gelesen 15.11., zwischen 14:25 und 14:35 |

## Annahmen
- Gemessen wurde von Grundstücksgrenze zu Grundstücksgrenze (netto) bzw. von Straßenmitte zu Straßenmitte, wie jeweils angegeben. Für Karte 3 heißt netto: das kleinste gedrehte Rechteck um das Bauland des Blocks (`mess_bloecke.py`), auf das 3-m-Feld genau. **Geprüft** an den Daten (`karte.json`, Stand `bac2c87`).
- Die Grundstückstiefe mit der neuen Teilung ist die halbe kurze Seite (zwei Reihen). **Geprüft** am Probebild (Altstadt Bild 1: etwa 20 m).
- Die Hamburger Altstadt und Neustadt wurden nach 1842 und nach 1945 stark umgebaut. Für Tiefen und Abstände der Altstadt gelten deshalb Lübeck und Stralsund vor Hamburg; Hamburg zählt vor allem für die Gründerzeit (Karolinenviertel) und für Gänge, Wall und Keile.

## Bild 1 (15:43) – Grundstückslinien im Altstadtblock (1476, 1639) (15.11.2026, 15:49)
**Meldung:** „kleine Unfeinheiten … in den Straßenverbindungen“, klargestellt: gemeint sind die **Grundstückslinien**. Derselbe Fall ist Befund 1.1 des zweiten Prüfers.
**Was falsch war:** Der Block hat drei Fronten (schräge Straße oben links, Straße unten, Querstraße rechts mit Kopfzone). `teilung.linien` zeichnete die Kopflinie und die Mittellinie je als **eine** Ausgleichsgerade über alle Grenzpunkte des Teils. Grenzt die Kopfzone an zwei Reihen mit verschiedener Richtung, ist die echte Grenze geknickt; die eine Gerade lief dann schräg durch Grundstücke der unteren Reihe, Seitengrenzen liefen über die Mittellinie hinaus, und es entstand ein Sternpunkt.
**Ursache und Behebung (an allen Stellen mit demselben Grund, F42):** Rückgrenzen werden jetzt **je Paar** gezeichnet (Reihe/Reihe, Kopfzone/Reihe), jede als eigene Gerade genau über die gemeinsame Grenze. Seitengrenzen laufen von der eigenen Front bis zur **ersten** eigenen Rückgrenze, die sie treffen. Die Felder sind unverändert.
**Messung (Probebau, ganze Stadt):** Prüfung F11 „Linie mitten durch ein Grundstück“ 0,6 % → **0,3 %** der Proben (gleiche Felder, nur die Linien neu; Linien 3 150 → 3 270, weil geknickte Rückgrenzen jetzt aus zwei Stücken bestehen). Die übrigen Prüfungen sind unverändert. Bild: `art/karte3/probe-teilung-meldung-1543.png` (vorher/jetzt).
**Noch so:** Das große Eckgrundstück oben rechts und der Keil unten links bleiben. An einer spitzen Blockecke ist ein Keil echt (Dresden); das große Eck oben gehört zur offenen Frage „Ecken in der Altstadt“.

## Lücken zwischen den Linien (16:00) – Antwort und Messung (15.11.2026, 16:24)
**Frage (16:00):** „Wie sauber müssen die Linien aneinander liegen? … weiß nicht ob das beim Häuser bauen später zu Problemen führen könnte.“
**Antwort: genau, ohne Lücke (Toleranz 0,5 m).** In Lieferung B baut jedes Haus seine Wände auf den Grenzen seines Grundstücks; im Blockrand stehen die Häuser Wand an Wand. Wo zwei Linien sich nicht treffen, weiß der Bau an dieser Stelle nicht, wo das eine Haus aufhört und das nächste anfängt: Es entsteht ein Schlitz zwischen zwei Häusern, eine doppelte Wand oder eine Wand, die in den Nachbarn ragt. Die Felder (3 m) sind dafür zu grob; maßgeblich für die Wände werden die Linien. Ein halber Meter fällt im Spiel nicht auf (eine Mauer ist etwa so dick); mehr fällt auf. Darum gilt jetzt SB12 mit Zusatz „Linien schließen an“.
**Zwei neue Prüfungen (vor dem Umbau geschrieben, mit Gegenprobe):**
- **F14:** Jedes Linienende liegt bis 0,5 m an einer anderen Linie, an der Gehwegkante (Straßenband wie F11 nachgerechnet) oder an der Kante des Baulands. Gegenprobe: eine Linie 3 m kürzen → erkannt.
- **F14b:** Jede Grenze zwischen zwei Grundstücken hat eine Linie (Feldkante höchstens 2 m von einer Linie, bis 0,5 %). Gegenprobe: eine Linie weglassen → erkannt.

| Messung (ganze Stadt) | Karte jetzt | Probebau neu |
|---|---|---|
| F14 offene Enden | 3 098 von 12 104 (26 %) | **5 von 6 578 (0,1 %)**, größte Lücke 2,1 m |
| F14b Grenzen ohne Linie | 1,6 % der Feldkanten | **0,1 %** |
| F11 Linie mitten durch ein Grundstück | 1,4 % | 0,1 % |
| F11 Linie auf dem Gehweg | 0,0 % | 0,0 % |
| Bild der gemeldeten Stelle (1476, 1639) | 49 offene Enden | 0 (`art/karte3/probe-luecken-1600.png`) |

**Was die Lücken machte (vier Ursachen, alle in `teilung.py` bzw. `flaechen.py` behoben):**
1. Seitengrenzen endeten an der letzten Feldmitte, also bis 1,5 m vor der Rückgrenze oder dem Rand → `_anschluss` legt jedes Ende auf den Schnittpunkt mit der nächsten Linie oder verlängert es bis zur Kante.
2. Die alte Prüfung hätte das als angeschlossen gezählt (Abstand zur Feldmitte statt zur Feldkante, gefunden bei (1828, 1791)) → F14 misst bis zur Kante.
3. Linien wurden im 0,75-m-Raster an der Gehwegkante abgeschnitten → jetzt genau an der Kante (Halbierung).
4. Grenzen mit Knick (Kopfzone neben zwei Reihen, L-Form) wurden als eine Gerade gezeichnet, lagen bis 9 m daneben und fielen dann als „zusammengelegt“ weg → als zwei Geraden mit einem Knick gezeichnet (`_knick`; ein erster Versuch als vereinfachter Linienzug gab Treppen und Zickzack, zweiter Prüfer 1.1–1.2, verworfen).
**Noch offen:** 5 Enden (0,1 %), größte 2,1 m bei (702, 1595); vier davon an einer Grenze zwischen zwei Blöcken bei (1119, 1620–1660), an der die Linie fehlt (F14b: 27 Feldkanten ohne Linie, 0,1 %). Wird vor Lieferung B behoben.
**Nicht geprüft:** ob der Boden der Welt die Gehwegkante genau dort zeichnet, wo das Straßenband liegt (die Welt liest Karte 3 noch nicht).

## Meldung 17:58 – offene Grundflächen und helle Treppen an der roten Fläche (15.11.2026, 18:22)
**Bild 1** („Grundflächen, die ohne Abgrenzung in eine andere Grundfläche münden“), Stelle im Bahnhofsviertel bei (1135, 1000):
- **Warum die Prüfungen es nicht fanden:** F14 prüft nur, ob jedes Linien*ende* an etwas anschließt, F14b nur, ob jede Feldgrenze eine Linie in 2 m Nähe hat. Eine Lücke zwischen zwei Linien, deren Enden beide irgendwo anschließen, fällt durch beide (z. B. zwei Rückgrenzen, die 2–4 m versetzt enden).
- **Neue Prüfung F15** (vor dem Umbau geschrieben, mit Gegenprobe „Grenze weggelassen“): feines Raster 0,5 m; Linien und das sichtbare Straßenband sind Wände; jede umschlossene Fläche darf nur ein Grundstück enthalten. Erste Fassung ohne Straßenband maß 236 offene Flächen – die Füllung lief zwischen Linienende und Feldkante am Blockrand entlang; mit Band: **Ausgangswert 14 offene Flächen**.
- **Behebung** (`flaechen.py`, `_schliessen`, Schritt 2b vor dem Abschneiden an der Gehwegkante): Für jede offene Fläche wird zwischen den Grundstücken darin die ganze gemeinsame Feldgrenze als Ausgleichsgerade gelegt (wie die Rückgrenzen in `teilung.linien`, bei Knick zwei Geraden), nur wenn sie die beiden wirklich trennt (Proben links und rechts); liegt eine bestehende Linie fast genau darauf, wird die neue genau auf deren Gerade gelegt (keine Doppellinie); die Enden werden auf die nächste Linie gezogen. Zwei erste Fassungen gaben Kreuzlinien und Doppellinien (am Bild verworfen).
- **Ergebnis:** F15 14 → **3** offene Flächen (Befunde, als Sprungpunkte), F14 5 → 3 offene Enden, F14b 0,1 % → 0,0 %, F11 „mitten durch ein Grundstück“ 0,1 % (unverändert).

**Bild 2** („Ecken des roten Bereichs nicht sauber, komische Aussparungen“), Feld 478, 261, Nordvorstadt:
- **Ursache:** in `welt3.py`. Felder unter Straßen (Feldraster) bekommen außerhalb des gezeichneten, runden Straßenbands die Bodenart der Fläche daneben, aber nicht deren Nutzung – sie wurden als „Bauland ohne Nutzung“ (helles Beige) gemalt. An runden Ecken und schrägen Straßen entstanden so helle Treppen zwischen Fläche und Gehweg, überall in der Stadt.
- **Messung** (in `welt3.py`, Bildpunkte zu 1,5 m außerhalb der Bänder, die als Bauland ohne Nutzung gemalt werden): **vorher 15 854, jetzt 2**.
- **Behebung:** Diese Felder übernehmen die Nutzung der nächsten Fläche (wie schon die Bodenart).

Bild vorher/nachher von oben: `art/karte3/meldung-1758-vorher-nachher.png`. Ladetest und Sturzkarte bestanden.

## Meldung 19:37 und 19:44 – „ganze Karte geprüft?“, Platte West, neue Überschneidungen (15.11.2026, 19:56)
**Frage „Hast du die Probleme auf der ganzen Karte geprüft und gefixt?“** Geprüft ja (F15 und die Messung „helle Treppen“ laufen über die ganze Stadt). Gefixt: die hellen Treppen ja, an der Ursache (Welt malte Felder unter Straßen ohne Nutzung; 15 854 → 2 Bildpunkte). Die offenen Flächen **nicht richtig**: das Schließen von 18:22 setzte neue Linien auf die Feldgrenzen, ohne zu verstehen, warum Linien und Felder auseinanderlaufen. Es erzeugte Kreuz- und Doppellinien und Keile (Meldung 19:44); gemessen hatte ich nur F15, nicht ob neue Linien sich kreuzen oder doppelt liegen. **Zurückgenommen 19:45**, die Linien sind wieder wie um 17:16 (F15: 14 offene Flächen).
**Platte West (Feld 329, 118):** Das Bild war von 17:59, vor der Lieferung 18:22. Die beigen Treppen an den Wegen sind seitdem weg (Ursache in der Welt, siehe Meldung 17:58). Übrig sind **Treppenlinien längs der Wege**: `flaechen.grenzen` Schritt 2 zieht Grenzen zwischen Blöcken als vereinfachte Treppe aus dem Feldraster (F44 wieder) und auch dort, wo ein Weg dazwischen liegt. Neue Prüfung **F16** (mit Gegenprobe): 34 solche Linien, zusammen 881 m. Ein Entfernen nach der Messung (19:40) ist ebenfalls zurückgenommen – es behandelte nur die Folge.
**Ursache für beides:** Felder und Linien sind zwei Modelle, die Linien werden aus den Feldern zurückgerechnet. Behebung an der Ursache: `bauzettel-teilung-fassung3.md` (Grundstücke zuerst als Flächen aus der Regel, Linien und Felder daraus) – zum Okay.
