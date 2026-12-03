# THE BLOCK – Nachtschicht 13.11.2026 (Auto-Modus): Welt-Kit, Fahren, Verkehr, Passanten

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Nachtschicht 13.11.: Welt-Kit, Fahren, Verkehr, Passanten auf Karte 2. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

Auftrag (2:51): „Wir machen erstmal ohne [Karo] weiter. bitte refresh alles und check den plan durch. … Mach bitte bis morgen früh alles fertig was geht im auto modus. Speicher jetzt den Stand, damit morgen nichts verloren ist und man schrittweise zurück kann. Ist unser Plan detailliert genug?“
Rückfragen (2:55), Antworten: Bilder „so viel wie du brauchst …, aber mit reused assets sodass du erstmal so wenig wie möglich generieren musst“ · Mechanik „alles in voller und bester, wenn nicht sogar überarbeiteter Form“ · Ziel „alles“ · Entwurf 13 sperren: „Wir können später ja immer noch anpassen durch Editor, oder?“ (ja).
Die Regel „nichts bauen ohne Rückfrage“ war für diese Nacht ausdrücklich ausgesetzt; dieser Zettel hält fest, was gebaut wurde, was nicht, und wo die Grenzen liegen.

## 1. Stand sichern
- Das Projekt liegt in git (`.git` im Projektordner). Jeder Schritt der Nacht ist ein eigener Stand; zurück geht es mit `git log` und `git checkout <stand>`.
- Sicherungspaket ohne die großen Bildordner: `THE-BLOCK-Stand-1113.zip` (Werkzeuge, Docs, Karten, Tests, Spieldateien, Welt-Kit).

## 2. Karte
- Entwurf 13: volle Verkehrsmessung (84 Läufe zu 10 Minuten): 0 Zusammenstöße, niemand wartet über 2 Minuten, nichts im Bild erzeugt oder entfernt. **Gesperrt.** Entwurf 12 bleibt als Rückweg liegen.

## 3. Welt-Kit: die ganze Stadt eingekleidet mit 15 Bildern
**Idee:** nicht je Haus ein Bild, sondern je Bauart eine Fassade, die sich wiederholt – dazu Dach, Boden, Beton. Damit ist die ganze Karte eingekleidet, bevor ein einziges Einzelstück gezeichnet ist.
| Gruppe | Bilder (`art/welt/kit/`) | wo benutzt |
|---|---|---|
| Fassaden (unten Erdgeschoss mit Eingang, oben Obergeschoss, drei Achsen) | `f_altbau`, `f_kern`, `f_mitte`, `f_einfach`, `f_halle`, `f_platte` | Mietshäuser, besetzte Häuser, Hinterhäuser · Altstadtkern · Geschäftshäuser und Sonderbauten · Siedlungshäuser, Buden · Hallen, Schuppen, Supermärkte · Platte |
| Dach | `d_ziegel`, `d_flach` | Sattel- und Pultdächer (abgetönt nach Dachfarbe der Karte) · Flachdächer |
| Boden | `b_asphalt`, `b_gehweg`, `b_wiese`, `b_hof`, `b_wasser`, `b_sand` | nach Flächenart der Karte |
| Wand | `w_beton` | Brücken, Hochbahn, Stützen, Bunker, Kesselhaus (vorläufig) |
- 15 Bilder bei fal, **alle im ersten Versuch brauchbar**; Selbstprüfung: gerade Ansicht bzw. Draufsicht, keine Schrift, keine Menschen, keine Marken. Modell, Vorlagen und Links: `art/welt/kit/urls.json`, Bildbeschreibungen: `prompts.json` (Boden und Beton in Kurzfassung, siehe fal-Verlauf).
- **Motor:** Fassade wird je Wand in ganzen Bildbreiten (9,6 m) gelegt; Erdgeschoss unten, darüber wiederholt sich das Obergeschoss; Giebel bekommen das Obergeschoss weiter. Jedes Haus ist leicht anders getönt. Boden: Flächenart je Feld, Bild in Weltmaß.
- **Datei:** `dist/der-block-welt.html` (6,3 MB). `dist/der-block-rohbau.html` bleibt der Rohbau ohne Bilder.
- **Grenzen:** Es liegen nur die 768-px-Vorschauen vor (Originale: `Originale laden.command`). Türen sitzen nicht dort, wo die Karte den Eingang hat. Läden haben keine eigene Front. Bordsteine, Fahrbahnmarkierungen, Bäume, Zäune, Möbel fehlen. Feldkanten sind Stufen von 3 m. Das Kesselhaus trägt Beton statt Rauputz. Wiederholung ist aus der Nähe sichtbar (gleiche Blumentöpfe).

## 4. Fahren
- Zwei eigene Autos als Kästen: Kleinwagen am Bahnhofsvorplatz, Limousine auf dem Stellplatz am Kesselhaus.
- **F** ein- und aussteigen (aussteigen nur fast im Stand, auf der freien Seite). **W S** Gas und Bremse/Rückwärts, **A D** lenken, **Leertaste** Handbremse. Lenkung wird mit dem Tempo kleiner; Spitze rund 75 km/h; Anzeige km/h im Ortsfeld.
- Kollision: vier Ecken und Mitte gegen Häuser, Wasser, Brückenkanten, andere Autos; Anstoß bremst und wirft zurück.
- Kamera: Schulter weiter hinten und höher, Brust = Blick aus dem Auto (ohne Innenraum), von oben wie gehabt.
- **Nicht gebaut:** Gänge, Schaden, Federung/Neigung am Hang, Ton, Fahren fremder Autos, Innenraum, gezeichnete Autos (Kästen).

## 5. Verkehr
- Der vorhandene Rechenkern (`src/v2/verkehr2.js`, Spurnetz, Belegung, Fahrzeugtabelle) läuft jetzt in der Welt: Autos als Kästen in den Maßen der Fahrzeugtabelle, Blase von 180 m um den Spieler, feste Uhrzeit 14 Uhr (`?uhr=22` in der Adresse ändert sie).
- Neu: Wer den Spieler oder dessen Auto dicht vor sich in der Spur hat, hält an. Zu Fuß kommt man nicht durch Autos.
- **Grenzen:** Der Verkehr weicht nicht aus und überholt nicht; er sieht geparkte eigene Autos nur über diese Halteregel. Kein Schaden, keine Reaktion der Fahrer. Ampeln rechnen, sind aber nicht zu sehen. Autos auf Brücken stehen richtig, in Unterführungen nicht einzeln geprüft.

## 6. Passanten
- Bis zu 26 Geher auf den Gehwegen um den Spieler (dieselbe Figur, verschieden getönt), entstehen 30–80 m entfernt, verschwinden ab 120 m; bleiben stehen, biegen an Kanten ab, weichen dem Spieler aus.
- **Grenzen (bewusst klein gehalten):** keine Typen, keine Ziele, kein Tagesablauf, überqueren keine Straße, reagieren auf nichts. Das ist ein Platzhalter für Phase 5 des Gesamtplans, kein Ersatz.

## 7. Geprüft (hier, ohne Grafikkarte)
| Punkt | Ergebnis | Beleg |
|---|---|---|
| Welt lädt ohne Fehler, Bilder aus acht Orten | ja | `test/welt-bilder.cjs`, `art/welt/pruef/welt_kit_uebersicht.png` |
| Einsteigen, 10 s Vollgas, 60 s Runde mit Lenken, Handbremse, Aussteigen | 129 m nach 10 s, Runde 1.393 m, steht, draußen auf freiem Feld | `test/welt-fahren-verkehr.cjs` |
| Verkehr 3 Minuten gerechnet | Autos bleiben, 9 von 11 fahren | wie oben |
| Passanten | 26, davon 24 gehen, keiner im Haus | wie oben |
| Rohbau ohne Bilder lädt weiter | ja | `test/welt-bilder.cjs` mit `DATEI=der-block-rohbau.html` |
**Nicht geprüft:** alles auf echter Grafikkarte (Bildrate, Aussehen, Bedienung); der Test läuft hier mit rund 2 Bildern/s, deshalb ist das Fahrgefühl nur gerechnet, nicht erlebt. Die Tests von 1a/1b (alle 123.793 Felder frei, beide Autoläufe) sind im Rohbau nach dem Umbau noch einmal bestanden; in der eingekleideten Welt mit Verkehr ebenfalls (`test/welt-felder-autolauf.cjs`: 123.793 Felder frei, beide Autoläufe kommen an). Dabei gefunden und behoben: Der Autolauf blieb vor einem haltenden Auto stecken (Auto hält für den Läufer, Läufer kommt nicht durchs Auto); der Autolauf geht jetzt durch Autos. Zu Fuß von Hand muss man um ein haltendes Auto herumgehen.

**Nachtrag:** Bordstein als heller Steinstreifen mit Fuge, wo Gehweg an Fahrbahn stößt (nur Bild). Der Sockel unter den Häusern ist jetzt ruhig getönt statt verschmiert.

## 8. Fehlerliste – was dazukam
- F23: Einen Testlauf im Hintergrund als bestanden gelesen, obwohl er an der Zeitgrenze abgebrochen war (die sichtbaren Zeilen stammten vom Lauf davor). Lehre: Ergebnis erst lesen, wenn der Lauf sein Ende gemeldet hat; jede Ausgabezeile nennt, welche Datei sie geprüft hat.
- F21: Im Test sah das Fahren kaputt aus (1 m in 8 s). Ursache war nicht das Auto, sondern der Test: ohne Grafikkarte 2 Bilder/s, der Motor deckelt den Zeitschritt. Lehre: Bewegung im Test über feste Rechenschritte prüfen (`__schritt`), nicht über Wartezeit.
- F22: Das eigene Auto stand zuerst auf einer Fahrspur; ein Auto des Verkehrs hielt davor, beide blockierten sich. Lehre: Dinge, die der Verkehr nicht kennt, nie auf eine Spur stellen.

## 9. Quellen-Abgleich Weltkit (03.12.2026, Auftrag 2026-12-03-2003-bilder-einbauen)
Erster Abgleich des Systems „weltkit“ (Register `quellen.json`). Anlass: Bilder aus „Generierte Visuals“ kommen in die Spielfassung (`bauzettel-bilder-einbauen.md`). Alle sieben Quellen ganz gelesen.

| Quelle | Was daraus für die Bilder gilt | Stand |
|---|---|---|
| `stil.md` (Fassung 2) | Bleistift und Buntstift, gedämpfte Palette, kräftig nur an Schildern, Kleidung, Graffiti; Abschnitt 5: in Spielbildern eigene Marken, Referenz ist Ziel-Look, nicht Herstellungsweg | Selbstprüfung je übernommenem Bild: keine echten Logos, nichts Modernes (Abschnitt 4) |
| World Creation Bible, Teil I und IV | Abschnitt 7: klare Silhouette, lesbar; Abschnitt 28: ein Grundmodul, verschiedene Fassaden | Fassade je Haus statt je Bauart (Stufe 1); Lesbarkeit prüft der zweite Prüfer an der Probe |
| `architektur.md` | Feld 3 m, Bausatz je Viertel, „Nachbarn sehen nicht gleich aus“ (Prüfregel 7); Fachwerk ruhte seit 11.11. „erst mit späteren Altstadt-Bezirken“ | Fachwerk jetzt auf Wunsch vom 03.12. – nur für Körper mit `fachwerk` aus der Karte, nicht frei verteilt |
| `marken.md` | Namen sind Arbeitstitel; keine echten Marken in Spielbildern | Ladenbilder und Waren werden auf echte Marken geprüft; Treffer bleiben draußen |
| `viertel.md` | Karte 2, nur Erfahrung; Viertel unterscheidbar (Bible 13) | Zuordnung der Fassaden je Viertel aus `haeuser.json` (Feld `viertel`) |
| `weltaufbau.md` | Abnahme 8.2: jedes Haus mit Fassaden seiner Bauart, Nachbarn verschieden; 8.8: kein Bild aus einer Vorschau | Bilder kommen aus dem Ordner des Projektinhabers (Originale), Test B1 zählt die Verteilung |
| `erfahrungen.md` | 16: Ego-Sicht mit gezeichneten Händen, je Waffe ein Bild; 9: Laden mit Verkäufer hinter der Theke; 14: Fensterlicht nie nach Raster (E-W2); 20.1: was man sieht, ist da | Hände und Ladenbild nach dieser Idee (Abschnitte 9 und 16 noch nicht durchgegangen – der Wunsch vom 03.12. gilt); Fensterlicht wird nicht angefasst |

Offen im Register: E-W1 (der Ort entscheidet, wo Dinge stehen) und E-W2 (Fensterlicht) – beide berührt dieser Auftrag nicht.
