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
