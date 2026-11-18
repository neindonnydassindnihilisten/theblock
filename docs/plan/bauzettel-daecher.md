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
