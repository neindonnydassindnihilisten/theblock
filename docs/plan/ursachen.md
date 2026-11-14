# THE BLOCK – Woher die Fehler kommen (Ursachenanalyse, 14.11.2026, 10:36)

Auftrag 10:35: „Wir sollten erst mögliche Fehler beseitigen und rausfinden was das Problem ist“.
Grundlage: Fehlerliste F1 bis F37, alle Meldungen des Projektinhabers seit dem 13.11. (Entscheidungsliste), Sturzkarte der heutigen Welt, Messung des Gefälles an jeder Fundstelle.

## 1. Die Messung

Für jede Fundstelle der Sturzkarte (heutige Welt, nach dem Rückbau) habe ich gemessen:
- **Gefälle:** wie steil das Gelände des Generators dort ist (geglättet)
- **Nähe zu Wasser:** ob die Stelle bis 18 m an Wasser oder an einer Brücke liegt

| Befund | Stellen | Gefälle dort (Median) | am Hang (über 4 %) | an Wasser oder Brücke |
|---|---|---|---|---|
| A Sturz über 1 m | 1 | 11 % | 100 % | 0 % |
| B Stufe auf der Straße | 19 | 8 % | 89 % | 31 % |
| C Brückenplatte endet auf der Straße | 7 | 7,5 % | 71 % | 100 % |
| E Hang zu steil | 31 | 8 % | 100 % | 80 % |
| F Stufe auf Hof oder Platz | 278 | 7,4 % | 75 % | 18 % |
| G Buckel auf der Straße | 49 | 5,6 % | 69 % | 34 % |
| I steile Uferkante | 7 | 7,7 % | 100 % | 100 % |

**Zum Vergleich: die ganze Stadt.** Gefälle im Median 1,7 %. Nur **30 %** der Fläche sind steiler als 4 %. Auf diesen 30 % liegen **69 bis 100 %** der Fundstellen.

## 2. Die Ursachen

### U1 – Gefälle quer durch die ganze Stadt (Gelände)
Die Stadt steigt von 1 m am Strom auf 37 m auf der Platte. Kanal und Wallgraben liegen in Tälern von 174 m Breite. Dazu kommen Buckel mit 1,6 m Hub. Jede Fläche, die eben sein muss (Straße quer, Kreuzung, Platz, Sportplatz, Hof, Hausgrund, Brückenende), stößt dort an schiefes Gelände.

**Dazu gehören:**
- die stürzende Ringstraße
- treppenförmige Steigungen
- der Buckel am Ring Ost
- die Stufe am Marktplatz (F33)
- die Hof-Stufen (F)
- die Hanghäuser (F35)
- die Ebenen (F37)
- die Buckel an Kreuzungen (G)
- die steilen Böschungen (E)

Die Messung in Abschnitt 1 bestätigt das.

### U2 – Die Höhe wird an zwei Orten gemacht
- **Der Generator** (`gelaende.py`) rechnet ein grobes Gelände. Jede Straße bekommt ihr eigenes Höhenprofil, unabhängig von den Straßen, die sie kreuzt.
- **Die Welt korrigiert danach in sechs Schichten** (`welt_gelaende.py`): Straßenband, Kreuzungen, Plätze, Wasserspiegel, Wasser unter Brücken, Höfe. Dazu kommen Hinterfüllung, Bruchkanten und Brückenenden (`welt_bau.py`).
- **Jede Schicht ist eine Antwort auf eine Meldung.** Jede erzeugt an ihrem Rand eine neue Naht, die die nächste Meldung wird.
  - Beispiel Plätze: eben gemacht, dann Stufe am Rand (F33), dann schiefe Ebene.
  - Beispiel Höfe: dann die Ebenen, dann F37.

Der Generator weiß von all dem nichts. Eine neue Karte hebt die Korrekturen nicht auf, sie stapeln sich weiter.

### U3 – Nähte zwischen Bauwerk und Boden
Brückenplatte, Kaimauer und Bahndamm haben eigene Höhen. Der Boden daneben hat ein Raster von 3 m und kennt keine senkrechte Kante.

**Dazu gehören:**
- der Streifen Uferboden auf der Kanalbrücke
- das Loch am Brückenanfang (F32)
- die unsichtbare Wand
- die Ufer-Schräge statt Kaimauer
- C und I

Flaches Gelände macht diese Fälle seltener, beseitigt sie aber nicht. Brücken und Kai bleiben.

### U4 – Wie ich gearbeitet habe
- **Messwerkzeug nach dem Fehler (F27, F30):** Ich habe erst gebaut und danach gemessen.
- **Behoben gemeldet, ohne zu messen (F32).**
- **Gesehen und weggelegt (F33).**
- **Grundannahme nicht gemessen (F35, F36, F37).**
- **Bildrunde ausgelassen (F37).**
- **Zahlen ohne Bild als Abnahme genommen (F37).**

Dazu ein Muster, das in keinem einzelnen Fehler steht: **Jede Meldung habe ich an der Stelle behoben, statt zu fragen, warum es dort passiert.** So entstanden die sechs Schichten aus U2.

## 3. Was hilft wogegen

| Ursache | Was hilft | Was nicht hilft |
|---|---|---|
| U1 Gefälle | flaches Gelände mit einer Kante (Bauzettel „Flaches Gelände“) | weitere Korrekturen in der Welt |
| U2 zwei Orte | **Die endgültige Höhe jeder Fläche rechnet der Generator:** Kreuzungen, Plätze, Höfe, Wasserspiegel, Ufer, Brückenenden. Die Welt liest nur noch. Danach die Schichten in der Welt entfernen, eine nach der anderen, jede gemessen | eine siebte Schicht |
| U3 Nähte | Im Generator ein Bauwerk je Naht mit fester Höhe auf beiden Seiten: Widerlager am Brückenende, Kaimauer am Ufer. Im Boden die Bruchkante, die es schon gibt | breitere Flügelmauern, Hinterfüllung |
| U4 Arbeitsweise | Regeln seit F37 und 10:10: Annahmen prüfen, Stufen nur an Grenzen, Bildrunde vor jeder Lieferung, Bilder aus Sicht der Figur mit vorher/nachher, Probe vor dem Umbau. Neu: **bei jeder Meldung zuerst die Ursache und ob es dieselbe ist wie bei einer früheren** | – |

## 4. Was jetzt zu beheben ist und was nicht

- **Jetzt nicht beheben:** B, E, F und G. Sie liegen zu 69 bis 100 % am Hang. Mit flachem Gelände fallen die meisten weg. Sie jetzt zu beheben hieße, eine siebte Schicht zu bauen.
- **Unabhängig vom Gelände, im Generator zu beheben:**
  - Türrichtung an 7 Läden
  - Wartehäuschen auf der Fahrbahn (1 Körper, W3)
  - die 3 geschlossenen Höfe ohne Zugang (W2)

  Sie bleiben auch mit flachem Gelände, und eine neue Karte nimmt die Korrektur mit.
- **Brückenenden (C) und Uferkanten (I):** erst nach dem flachen Gelände neu messen. Sie liegen heute auch am Hang (71 % und 100 %).

## Quellen
| Quelle | Was übernommen |
|---|---|
| Fehlerliste F1 bis F37 (`arbeitsregeln.md` 8) | U4 |
| Entscheidungsliste 13.11. und 14.11. (Meldungen und Ursachen) | U1, U3, Beispiele |
| Sturzkarte (`pruef_sturz.py`), heutige Welt | Abschnitt 1 |
| Gelände des Generators (`block.json` Feld „gelaende“, geglättet) | Gefälle je Fundstelle |
| `welt_gelaende.py`, `welt_bau.py` (Abschnitte mit Datum) | U2: die Schichten |
| re3-Studie Teil D, R1 | „Höhe ist überall eine echte Zahl“: eine Quelle für die Höhe |

## Annahmen
- **A1:** „Am Hang“ heißt hier mehr als 4 % Gefälle des geglätteten Generator-Geländes in einem Umkreis von etwa 12 m. Ein anderer Schwellwert verschiebt die Anteile, nicht das Bild. 3 % und 6 % habe ich **nicht nachgerechnet**.
- **A2:** Die Sturzkarte listet die Stellen mit den meisten Schritten. A, C und I sind vollständig, die übrigen Zeilen nicht unbedingt. Die Anteile gelten für die gelisteten Stellen.
- **A3:** Dass flaches Gelände B, E, F und G großteils beseitigt, ist ein Schluss aus der Messung, kein Ergebnis. Erst die Probe zeigt es.

## 5. Der Designfehler (14.11.2026, 11:13, Frage 11:11: „Wir müssen einfach irgendwo was falsch designed haben von vorne rein“)

**Gemessen:**
- **Der Generator formt das Gelände nur einmal, für das Straßen-Gerüst** (`karte2_stufe1.py`, `hoehe.npy` vom 12.11.). Danach legt `stadtgen.py` Nebenstraßen, Häuser, Höfe und Plätze auf dieses Gelände. Das Gelände formt er dafür nie an. Er prüft nur, ob es steil ist (Z. 419, 649), und verwirft dann.
- **Die Straßen selbst passen:** Die Fahrbahn weicht in der Mitte im Median 1 bis 2 cm vom Gelände ab, 95 % liegen unter 0,3 m. Das deckt sich mit deinem Eindruck, dass die Straßen gut sind.
- **Was keiner formt: alles neben und zwischen den Straßen.** Im Gelände des Generators selbst sind zwischen Nachbarfeldern steiler als 10 %:
  - 4.704 Stellen Hof gegen Hof
  - 3.002 Stellen unter Häusern
  - 1.682 Stellen auf Gehwegen
  - 61.042 Stellen auf Wiese

  Ein Hof mit 10 bis 30 % Gefälle wäre in einer echten Stadt abgetragen oder mit Mauer und Treppe angelegt. Bei uns ist es schiefes Rohgelände.
- **Die Welt holt das Formen nach,** in sechs Schichten mit sechs verschiedenen Regeln (U2). An den Rändern dieser Regeln entstehen die Stufen, Löcher und Kanten. Die Welt weicht dabei nur an 2 bis 4 % der Felder um mehr als 0,5 m vom Generator ab. Genau dort liegen die Fehler.
- ~~Die Karte gibt das Gelände nur alle 12 m weiter~~ – **berichtigt (zweiter Prüfer, 14.11.):** Nur das Feld `gelaende` in `block.json` hat das 12-m-Raster. Die Welt liest es nicht, sondern lädt `hoehe.npy` (je Feld) direkt (`welt_bau.py` Z. 56), und die Spieldatei enthält die Höhe schon je Feld. Das 12-m-Raster ist keine Ursache der Fehler.

**Der Fehler im Aufbau:** Die **Nutzung** (Straße, Hof, Haus, Platz) wird auf das Gelände gelegt, ohne dass das **Gelände für die Nutzung geformt** wird. In echt passiert das immer, beim Bau jeder Straße, jedes Hofs und jedes Hauses: Erdbau. Bei uns gibt es diesen Schritt im Generator nicht. Die Welt versucht ihn hinterher, Stück für Stück.

**Folgerung:** Nicht die Topografie ist falsch, sondern die Reihenfolge. Flaches Gelände würde den Fehler verstecken, weil es weniger zu formen gäbe, aber nicht beheben. Mein Vorschlag „flach“ von heute früh hat das Symptom behandelt. Ich habe deinem Satz zu schnell zugestimmt, statt nach dem Aufbau zu fragen.

**Was richtig wäre:** Im Generator, nachdem alles liegt, ein einziger Schritt **„Gelände nach Nutzung formen“** mit festen Regeln:
- Straße quer eben, der Gehweg folgt ihr.
- Grundstück und Hof folgen dem Fußboden ihrer Häuser, höchstens wenige Prozent Gefälle.
- Platz als Ebene.
- Wo der Höhenunterschied zu groß wird: eine Böschung, oder eine Mauer an einer **Grenze**, also Grundstück, Straße oder Haus.

Das Ergebnis geht je Feld, fertig, in eine eigene Datei (nicht `hoehe.npy`, das ist die Eingabe des Generators). Die Welt liest es nur noch. Dafür braucht der Generator vorher Grundstücke (siehe Bauzettel „zwei Schichten“, A1).
