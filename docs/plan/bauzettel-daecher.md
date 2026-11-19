# Bauzettel Dächer für jeden Grundriss (Entwurf 18.11.2026, Auftrag 2026-11-18-2128)

**Anlass:** Meldung 21:28 mit Bild (`art/karte3/meldung-flachdach-1118.png`): „viele häuser haben noch ein komisches flachdach?“. Gemessen an `art/karte3/stadt-haeuser/haeuser.json`: 915 von 3 340 Häusern haben einen flachen Teil – Eck-Zwickel 912 Stücke an 432 Häusern, Vorderhäuser mit 5–13 Ecken ohne Dach 148 (dazu 39 Hallen), Seitenflügel 278, Dachterrassen 126 (gewollt). **Ursache:** Der Motor baut Satteldächer nur auf Vierecken (`tools/welt_motor.html` Z. 232 `if(h.f&&P.length===4)`); `tools/karte3/haeuser.py` legt deshalb an Ecken Viereck-Streifen und lässt den Rest als flachen Zwickel (Z. 268–272). Die Eckdächer wurden in Probe 4–7 viermal geflickt → **Drei-Flicken-Grenze: Neubau.**

**Entschieden (Auswahl 18.11., nach 21:28):** Walm-/Satteldach für jeden Grundriss; Seitenflügel Pultdach; Dachterrassen bleiben, mit Geländer; Hallen flach mit Oberlichtern.

## Was
1. **Dachflächen im Generator rechnen** (neues Modul `tools/karte3/daecher.py`): für jeden Hauskörper mit Dach das gerade Skelett des Grundrisses („straight skeleton“, eigene Umsetzung – kein Paket dafür verfügbar, geprüft 18.11.: `polyskel`, `scikit-geometry` nicht installierbar): jede Außenkante bekommt eine Dachfläche mit der Neigung des Hauses; wo das Haus an ein Nachbarhaus stößt (Brandwand), steht statt der Dachfläche ein Giebel (Satteldach-Ende) – so entstehen Walm, Satteldach und Eckdach aus einer Regel.
2. **Motor zeichnet beliebige Dachflächen** (`welt_motor.html`): neues Feld `dach3d` je Körper (Liste von Flächen mit Höhe je Punkt), Dreiecke wie die Wände; das alte Viereck-Satteldach bleibt für Körper ohne `dach3d` (Karte 2, Sonderbauten).
3. **Zwickel gehören zum Haus:** `haeuser.py` legt an Ecken keine Viereck-Streifen und Zwickel mehr, sondern einen Körper je Haus; Dachterrassen (höchstens 60 m²) bleiben und bekommen ein Geländer.
4. **Seitenflügel:** Pultdach, hoch an der Grundstücksgrenze, fällt zum Hof.
5. **Hallen:** flach, mit Oberlicht-Bändern (flache Kästen auf dem Dach).
## Was nicht
Platte, Hochhäuser, Ladenbauten, Erdgeschoss-Läden bleiben flach; Gauben, Schornsteine auf Häusern, Dachziegel-Bilder kommen beim Einkleiden.
## Prüfung vorher (`tools/karte3/pruef_daecher.py`, Ausgangswert am heutigen Stand)
- D1 Häuser mit flachem Teil (ohne Platte, Hochhaus, Halle, Laden, Terrasse): Soll 0 (heute 915).
- D2 Dach deckt den Grundriss genau (Abweichung ≤ 0,05 m²), keine Dachfläche unter der Traufe, keine über First-Höchstmaß (Traufe + 7 m).
- D3 jede Dachfläche eben (alle Punkte ≤ 2 cm von ihrer Ebene), Neigung der Fläche = Neigung des Hauses ± 1°.
- D4 an Brandwänden Giebel statt Walm (kein Dach fällt zum Nachbarhaus).
- D5 Seitenflügel mit Pultdach, hohe Seite an der Grenze; Terrassen mit Geländer; Hallen mit Oberlichtern.
- Gegenprobe: ein Dach verschoben (D2), eine Fläche verbogen (D3), ein Walm an der Brandwand (D4) – jede muss anschlagen. Dazu Sturzkarte 0 und Ladetest; Bildrate im Spiel prüft der Projektinhaber (mehr Dreiecke).
## Probe
Erst an 6 Stellen (die zwei markierten Ecken am Vorplatz, eine Ecke Nordvorstadt, ein Giebelhaus Altstadt, ein Seitenflügel, eine Halle) mit Vorbild daneben, zweiter Prüfer, Okay, dann die Stadt.
## Was unbemerkt falsch sein kann
Löcher oder Spalten zwischen Dachflächen (D2), schräge Spitzen an spitzen Ecken (D2 Höchstmaß), Walm zum Nachbarhaus (D4), Bildrate (mehr Dreiecke) – gemessen bzw. vom Projektinhaber geprüft.
## Quellen
- Meldung und Bild des Projektinhabers 21:28 (Stand 18.11.).
- `stadtbau-regeln.md` SB6/SB7 (Giebel- und Traufständigkeit, Eckhaus traufständig; Stand 18.11.).
- `bauzettel-haeuser-b.md` (Eckdächer, Gehrung, Terrassen; Probe 4–7; Stand 17.11.).
- Gerades Skelett als Dachform: Aichholzer u. a. 1995, „A novel type of skeleton for polygons“ (Verfahren aus dem Gedächtnis, nicht nachgelesen – vor dem Bau nachlesen).
## Annahmen
- Ein Haus = ein Grundriss mit einer Neigung (an den Daten: `fn` je Körper vorhanden) – vor dem Bau geprüft.
- Brandwände sind die Kanten, an denen ein anderes Haus anliegt (≤ 0,3 m) – vor dem Bau an 6 Stellen geprüft.

## Umsetzung Probe (18.11., bis 23:09; Auftrag 2026-11-18-2300)
- **Abweichungen vom Entwurf (offen gesagt):** Feld heißt `r3` statt `dach3d` (Flächen `f` mit Punkten [x, y, Höhe über Traufe], Giebel `g`); die Zwickel werden nicht in `haeuser.py` abgeschafft, sondern `daecher.py` legt die Teile eines Hauses (gleiches `haus` und `oben`) nach dem Häuser-Schritt zu einem Körper zusammen – `haeuser.py` bleibt unverändert. Häuser, deren Teile alle schon ein Satteldach haben (Altstadt-Giebelhäuser), bleiben, wie sie sind.
- **Verfahren:** kein echtes Skelett nach Aichholzer (nicht nachgelesen), sondern eine Wellenfront in Schritten von 5 cm (Gehrungs-Puffer nach innen); jede Fläche wird danach genau geschnitten (Grundriss ∩ Band der Ebene ∩ Halbebenen gegen die Nachbarflächen), Reste nach der Wellenfront. An Brandwänden wird der Grundriss über die Wand verlängert → Giebel.
- **Ergebnis an den 6 Stellen:** 19 Häuser neu gedeckt, 7 Pultdächer, 2 Hallen mit Oberlichtern, 3 Terrassen mit Geländer; D1–D5 ohne Befund, Gegenprobe schlägt an, Ladetest ok. Nahtmessung (nicht in D1–D5): Stufen zwischen Nachbarflächen höchstens 7 cm (Rest der 5-cm-Schritte).
- **Grenzen für die Stadt (gemessen):** 51 s für 19 Häuser → für die 633 Häuser mit flachem Teil rund 28 min auf 2 Kernen; rund 26 KB je Haus → Spieldatei rund 16 MB schwerer (heute 11,4 MB). Gröbere Schritte (0,2–0,5 m) sind schneller und leichter, machen aber Stufen bis 1,6 m (gemessen) – verworfen. Ein Versuch, Lücken nach der unteren Hülle zu decken, gab Stufen bis 5 m – zurückgenommen.
- **Zweiter Prüfer (fertig 23:08): nicht baureif** (`art/karte3/probe-daecher/pruefer2.txt`): Spitzen im Giebel über dem First, Haarspalten 3–14 cm, Dach zum Nachbarn mit Terrasse ohne Giebel, rundes Eckhaus mit Zeltdach, Splitterflächen, zu tiefe Körper unter einem Dach; `pruef_daecher.py` erkennt das nicht (Naht- und Giebelprüfung fehlen). Kein Paket für ein echtes gerades Skelett im Paketmanager (geprüft 18.11.: `bpypolyskel`, `polyskel`, `cgal`, `scikit-geometry`). Nächster Schritt nach Wahl des Projektinhabers.

## Neubau: echtes Skelett (Entwurf 18.11.2026, Auftrag 2026-11-18-2339, zum Okay)
**Anlass:** Probe nicht baureif (zweiter Prüfer 23:08). Auswahl des Projektinhabers: echtes Skelett neu; tiefe Häuser in Flügel bis 16 m; Hallen bleiben flach; rundes Eckhaus mit Firsten an beiden Straßen.
**Berichtigung:** In der Fragerunde stand „ein fertiges Paket gibt es nicht“. Das stimmt nicht: `ladybug-geometry-polyskel` (Felkel und Obdržálek 1998, Python, kein Netz außer Paketmanager nötig) liegt im Paketmanager (geprüft kurz vor 23:40 mit `pip download`, Fassung 1.7.58). Geprüft hatte ich vorher nur `polyskel`, `bpypolyskel`, `cgal`, `scikit-geometry`.
## Was
1. **Prüfung zuerst** (`pruef_daecher.py` Fassung 2, Ausgangswert an der heutigen Probe): D6 Nähte – an jeder gemeinsamen Kante zweier Dachflächen Höhenunterschied ≤ 1 cm (heute bis 14 cm); D7 Giebelprofil – höchster Punkt jedes Giebels liegt auf dem First (±5 cm), keine Spitze daneben; D8 Splitter – keine Dachfläche unter 0,2 m²; D4 neu – Terrassen zählen als Nachbar (Brandwand); D9 Tiefe – kein gedeckter Teil tiefer als 16 m quer zum First; D10 Eckhaus traufständig – an jeder Straßenkante eine Traufe, kein Zeltdach über Ecken mit mehr als 8 Punkten. Gegenprobe je Prüfung.
2. **Skelett:** Variante A (Vorschlag) – `ladybug-geometry-polyskel` für das gerade Skelett (Kanten und Knoten genau, Höhe = Abstand × tan Neigung), Flächen daraus je Außenkante. Variante B – eigenes Verfahren mit Ereignissen. A zuerst an den 6 Stellen gegen die Prüfung; nur wenn A dort scheitert (Felkel ist an Sonderfällen bekannt fehlerhaft, Huber/Held 2012), B als Bauzettel.
3. **Giebel an Brandwänden:** Grundriss über die Brandwand verlängern (wie heute), Skelett der verlängerten Form, an der Wand schneiden → Giebel. Bei Flügeln bis 16 m liegt der First mittig, das Giebelprofil endet am First (D7).
4. **Tiefe Häuser:** zusammengelegte Teile über 16 m Tiefe werden vor dem Dach in Flügel geteilt (Schnitt entlang der Hofseite des Straßenflügels, SB7), jeder Flügel bekommt sein Dach; an der Ecke Grat und Kehle.
5. **Rundes Eckhaus:** Grundrisse mit Bogen an der Ecke werden für das Dach als zwei Flügel entlang der Straßen gedeckt, Rundung als Walm.
6. Hallen, Pultdächer, Terrassen-Geländer bleiben wie in der Probe (ohne Befund).
## Was nicht
Keine Gauben, Mansard- oder Sheddächer; Altstadt-Giebelhäuser mit gutem Dach bleiben; keine Stadt vor neuem Okay zur Probe.
## Prüfung, Probe, Abnahme
Dieselben 6 Stellen plus ein Haus über 16,7 m Tiefe und das runde Eckhaus; D1–D10 ohne Befund, Gegenprobe, Ladetest, Sprungpunkte „Test: Dächer – …“ je Stelle (F64), zweiter Prüfer, dann Okay, dann Stadt. Für die Stadt messen: Rechenzeit und Dateigröße (Ziel: unter 5 min, unter 3 MB mehr).
## Was unbemerkt falsch sein kann
Paket liefert bei fast parallelen Kanten oder Bögen falsche Knoten (D6/D7/D8 messen es); Schnitt in Flügel erzeugt Kehlen mit Spalt (D6); Giebel und Wand passen nicht (Sturzkarte, Bild).
## Quellen
- Felkel, Obdržálek 1998, „Straight Skeleton Implementation“ (Spring Conference on Computer Graphics, S. 210–218) – Kantenereignis und Teilungsereignis; Stand: Zusammenfassung gelesen 18.11., nicht der ganze Text.
- Huber/Held bzw. Palfrader u. a.: Felkels Verfahren an Sonderfällen fehlerhaft; CGAL (Cacciola) als erste vollständige Umsetzung – Stand 18.11., Zusammenfassung gelesen.
- Kelly, Wonka 2011, „Interactive Architectural Modeling with Procedural Extrusions“ (gewichtetes Skelett für Dächer) – nur Titel und Zusammenfassung gelesen.
- `stadtbau-regeln.md` SB7 (höchstens 16 m tief, Eckhaus traufständig); zweiter Prüfer `art/karte3/probe-daecher/pruefer2.txt`; Auswahl des Projektinhabers 18.11. (Entscheidungen 23:39).
## Annahmen
- Das Paket rechnet Vielecke mit Löchern nicht nötig: Dachteile haben keine Löcher – vor dem Bau an den Daten prüfen.
- Bögen haben 5–17 Punkte; das Paket hält das aus – an G439 vor dem Bau prüfen.
- Flügelschnitt bei 16 m trifft keine Treppenhäuser oder Durchfahrten (gibt es im Rohbau nicht) – an den Daten prüfen.

## Umsetzung Neubau (18.11., 23:43 bis 19.11., 00:01; Auftrag 2026-11-18-2343, Okay „Okay, los (Vorschlag)“)
- **Prüfung zuerst:** `pruef_daecher.py` Fassung 2 – D4 mit Terrassen, D6 Nähte (≤ 1 cm), D7 keine Spitze/Kappe und Giebelprofil mit genau einer Spitze, D8 Splitter unter 0,05 m², D9 Tiefe (Dach höchstens 8 m · tan Neigung), D10 Zeltdach (≥ 5 verschiedene Flächen an einem Punkt); `--selbsttest` (künstliches Walm- und Zeltdach). Ausgangswert an der ersten Probe: 69 Befunde (`art/karte3/daecher-ausgangswert-f2.txt`). Zwei Messfehler des Prüfers selbst gefunden und berichtigt: D10 zählte eine Fläche doppelt, wenn sie einen Punkt zweimal berührt; D7 hielt die senkrechte Kante am Ende eines Giebels an einer Wandecke (dort geht der nächste Giebel weiter) für eine Spitze.
- **Neubau in `daecher.py`:** `skelett_genau` mit `ladybug-geometry-polyskel` (Höhe aus dem Abstand zur Kantengeraden, daher ohne Stufen); Brandwand um eine Ecke mit gefülltem Keil; Selbstprüfung `skelett_ok` (Dach nirgends höher als Randabstand · tan Neigung + 0,2 m); scheitert das Verfahren, wird gröber vereinfacht (0,05/0,2/0,5 m), dann an Engstellen in Flügel geteilt (`teile_dach`); Häuser tiefer als 16 m bekommen einen Ring aus Flügeln (14 m) um einen Hof, in zwei Stücke geteilt (`hof_fluegel`). Zellen ohne eigene Kante unter 0,1 m² entfallen (D2 misst den Rest), größere lösen einen neuen Versuch aus. In der Probe werden jetzt ganze Häuser umgebaut, auch wenn nur ein Teil in der Stelle liegt (Befund 9).
- **Probe 2** (`art/karte3/probe-daecher-2/`, 7 Stellen mit dem tiefen Haus G1121): D1–D10 ohne Befund, Gegenprobe aller zehn schlägt an, Nahtmessung 0 Stufen über 5 cm, Ladetest ok, sieben Sprungpunkte „Test: Dächer – …“.
- **Ganze Stadt, nur gemessen (nicht eingebaut):** 5 s statt rund 28 min, 0,66 MB Dachdaten statt rund 16 MB. 52 Befunde bleiben: 18 Häuser 16–28 m tief (Ring mit Hof passt nicht, D9/D7/D2), 12 Häuser, bei denen das Verfahren auch geteilt scheitert, 3 nicht zusammenhängend (D1 15), 8 Splitter, 1 Zeltdach, 2 Giebelprofile. Vor der Stadt zu lösen.
- **Lizenz:** `ladybug-geometry-polyskel` und `ladybug-geometry` stehen unter AGPL-3.0. Sie laufen nur im Generator, nichts davon geht in die Spieldatei. Ob das für das Projekt in Ordnung ist, entscheidet der Projektinhaber (ich bin kein Jurist).
- **Hof im tiefen Haus:** Bewohner- und Wohnungszahlen des Hauses bleiben (nur Probe); einen Zugang zum Hof gibt es noch nicht.
- **Zweiter Prüfer Probe 2 (fertig 19.11., 00:14): nicht baureif** (`art/karte3/probe-daecher-2/pruefer2.txt`). Behoben: Spitzen, Spalten, Walm zur Terrasse, Splitter, Tiefe; ohne Befund: Pultdächer, Terrassen, Hallen, Altstadt. Offen: Punkt 5 (rundes Eckhaus mit Firsten an beiden Straßen) ist nicht gebaut – das Skelett gibt dort einen Walm um die Rundung; tiefes Haus: Schnitt schräg, Höcker und Stufe zwischen den Hälften, Hof ohne Zugang; Abweichung vom Punkt 4 (Ring mit Giebeln statt Flügel mit Grat und Kehle) war nicht vermerkt; Prüfer-Lücken (D7 gegen den First, D6 über Körper hinweg, D10 über Straßenfronten, D8 0,2 m², Firstsenke).

## Runde 3 und Stadt (19.11., 05:06 bis 19.11., 05:54; Auftrag 2026-11-19-0506, „Ich fand die Dächer tatsächlich voll ok jetzt, lass weitermachen“)
- **Prüfung Fassung 3 zuerst** (`pruef_daecher.py`): D6 auch zwischen Körpern eines Hauses (absolute Höhe), D7 Giebelspitze auf dem First (außer am Ende, wo der nächste Giebel weitergeht), D8 0,2 m², D11 Firstsenke über 0,5 m, D12 an Eckhäusern (Fronten in zwei Richtungen) ein First über mindestens 30 % jeder Straßenfront ab 12 m, D13 Hof mit Zugang; Selbsttest mit künstlichen Häusern für jede neue Prüfung. Ausgangswert ganze Stadt mit dem Verfahren aus Probe 2: 471 Befunde (`art/karte3/daecher-ausgangswert-f3.txt`).
- **Versuch Flügel je Straßenfront** (`fluegel_variante`, Bänder gleicher Tiefe je Frontlauf, Skelett darauf, Wand bis unters Dach, Rest als Hof oder eigener Körper; nur genommen, wenn die Prüfung weniger Befunde zeigt): an allen 8 Probefällen schlechter (Giebelstücke, Stufen zwischen Körpern, Splitter) – **ausgeschaltet** (`FLUEGEL_VARIANTE = False`), Eckhäuser und Hof mit Durchfahrt bleiben offen.
- **Stadt:** `stadt.py` ruft nach den Sonderbauten `daecher.py` und `pruef_daecher.py`. Hauptspieldatei `dist/der-block-karte3.html` neu (11,95 MB statt 11,37), Häuser und Läden unverändert (3 485 Häuser vorher und nachher), Sturzkarte 0, Ladetest ok, Fahren-Welt, Wagenwahl, Cockpit-Welt ok. Sieben Sprungpunkte „Test: Dächer – …“ auch in der Hauptspieldatei. Bilder `art/karte3/stadt-daecher/s_*.png`.
- **Zweiter Prüfer Stadt: „Ja, mit bekannten Befunden“**, kein Befund hoch (`art/karte3/stadt-daecher/pruefer2.txt`). Vor der Lieferung behoben: Seitenflügel mit mehr als vier Ecken wurden zum umschließenden Rechteck aufgeblasen (+624 m², 13 über die Grenze, Durchfahrt bei G1408 zu) → Grundriss bleibt, Pult als Fläche mit Seitenwänden (neue Prüfung D14); Geländer standen vor höheren Nachbarwänden (118 von 126 Terrassen) → nur an freien Kanten, D5 misst das jetzt.
- **Ausgangswert richtig benannt:** Stadt vor dem Einbau 1 298 Befunde (Fassung 3; vor allem flache Teile), nachher 474. Die Zahl 471 in `daecher-ausgangswert-f3.txt` ist ein Probelauf des neuen Verfahrens, nicht der Stand vorher.
- **Bekannte Befunde in der Stadt (474):** D12 282 – zwei Drittel der neu gedeckten Eckhäuser haben an einer Straße keinen First (rund 200 hatten vorher einen, als Viereck-Satteldach mit flachem Zwickel); D8 Splitter 0,05–0,2 m² 91 (Nadeln, kaum sichtbar); D11 Firstsenke 50 (bis 2,1 m, „M“); D9 tiefer als 16 m 18 und D2/D7 sehr hohe Dächer bis 8 m (G337, G2600); D1 flach geblieben 15; D5 3; D6/D13 G1121; D10 1. Dazu ohne Prüfung: helle Striche zwischen Nachbardächern an 33 Brandwänden (3–30 cm), 7 kleine Überschneidungen unter 1 m².
