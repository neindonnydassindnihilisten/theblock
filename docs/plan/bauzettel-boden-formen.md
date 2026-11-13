# THE BLOCK – Bauzettel: Boden formen (13.11.2026, 15:08) – Lieferung 1 gebaut 13.11., 17:41 (Abschnitt 10); Okay 15:16 (Sprache: „Beim Rest hast du mein Okay. Aber du darfst erst anfangen loszulegen, wenn du dir sicher bist, dass alle Werkzeuge und Tools am Start sind“); Lieferung 0 fertig, Bau wartet auf deinen Blick auf die Probe

Anlass: Höhenprüfung und Suchlauf (`systemcheck.md`, Abschnitte 8 und 9), Auftrag 15:06 („1. Ja“). **Nichts davon ist gebaut.**
Der erste Bauzettel nach der Regel „Erst messen, dann bauen“ (13.11., 14:42): Abschnitt 3 nennt die Werkzeuge, die **vor** dem Bau stehen müssen.

## 1. Ziel
Die Welt legt heute alles auf das rohe Gelände (ein Höhenpunkt alle 12 m). Die Karte weiß es besser: Jede Straße hat ein ausgeglichenes Höhenprofil, Wasser ist waagerecht, Häuser haben eine Fußbodenhöhe. Nach diesem Schritt formt die Welt den Boden danach. Behebt H1–H3 und P1, P4, P5b, P7, P8.

## 2. Was gebaut wird
| Nr. | Was | Aus der Karte | Wie |
|---|---|---|---|
| 1 | **Feineres Gelände** | Höhe je Feld (3 m) liegt beim Generator schon vor (`hoehe.npy`), die Welt bekommt bisher nur jeden vierten Punkt | Die Welt rechnet mit einem Höhenpunkt je Feld. Eine Höhenfunktion für alles (Bild, Laufen, Fahren, Verkehr, Häuser) – wie heute, nur feiner |
| 2 | **Straßen nach Profil** | Höhenprofil je Straße, Höhe je Kreuzung, Breite von Fahrbahn und Gehweg | Unter Fahrbahn und Gehweg gilt das Profil: längs wie in der Karte, quer waagerecht. Daneben läuft der Boden über eine Böschung ins Gelände aus; wo sie steiler als 1 : 1,5 würde, steht eine schlichte Stützmauer |
| 3 | **Ring im Osten als Brücke** | Kante 3 ist als Bauwerk markiert, Profil 27–35 m über einem Tal von 3 m | wird wie die fünf anderen Brücken gebaut (Platte, darunter durchgehen). Regel statt Einzelfall: jede Straße, deren Profil mehr als 2 m über dem Gelände liegt, wird Brücke |
| 4 | **Brückenenden ohne Stufe, Brücken in voller Breite** (neu 16:30: Platte heute nur 12 m breit, siehe Systemcheck H4) | Profil der Brücken | Die Platte beginnt dort, wo sie den Boden verlässt (heute erst 30 cm darüber); die Rampe davor folgt dem Profil (Punkt 2) |
| 5 | **Wasser waagerecht** | 6 Gewässer | je Gewässer ein Wasserspiegel (tiefster Uferpunkt minus 0,3 m); das Ufer fällt als Böschung oder Kaimauer zum Spiegel |
| 6 | **Plätze eben** | 11 Sportplätze und Spielplätze, Stellplatz am Kesselhaus | auf die mittlere Höhe gelegt, Rand als Böschung. Parkplätze und Festplatz: höchstens 3 % Gefälle |
| 7 | **Boden an der Tür** | 1.248 Eingänge mit Fußbodenhöhe | Der Fußboden jedes Hauses richtet sich nach dem Boden vor seiner Tür (15 cm Schwelle); der Sockel gleicht zum Hang aus. Die Fußbodenhöhe der Karte (`z_m`) wird dafür nicht mehr gebraucht – sie stammt aus dem ungeformten Gelände |

## 3. Was kann unbemerkt falsch sein – und womit messen wir es? (Werkzeuge vor dem Bau)
| Frage | Werkzeug | Stand |
|---|---|---|
| Folgt der Boden dem Profil, längs und quer? Knicke? Stufen an Brücken? | `tools/pruef_strassenhoehe.py` | steht, Ausgangswert gemessen (Abschnitt 7) |
| Wasser, Plätze, Türen, Kreuzungen, Häuser auf Straßen, Spuren, Übergänge | `tools/pruef_welt_karte.py` | steht, Ausgangswert gemessen |
| Schweben oder versinken Häuser? | Sockel-Messung im Welt-Werkzeug | steht |
| Kann man unter Brücken und durch die drei Unterführungen? Lichte Höhe? | **neu vor dem Bau:** Prüfung „lichte Höhe“ für Brücken, Unterführungen, Hochbahn, Fernbahn über jeder Straße | fehlt |
| Wie steil ist der Boden neben der Straße (Böschung, Stützmauer)? Löcher oder Zacken im Gelände? | **neu vor dem Bau:** Prüfung „Böschungen“ (größtes Gefälle je Stelle außerhalb der Straßen, Sprünge zwischen Nachbarpunkten) | fehlt |
| Stehen Mauer, Stationen, Stützen, Wartehäuschen, Telefone nach dem Formen noch auf dem Boden? | **neu vor dem Bau:** Prüfung „Körper auf dem Boden“ (Unterkante gegen Boden, für alle Körper) | fehlt |
| Fahren die Autos auf der neuen Höhe (nicht darunter, nicht darüber)? | **neu vor dem Bau:** Messung Autohöhe gegen Boden im Verkehrstest | fehlt |
| Alles, was nur das Auge sieht | **neu vor dem Bau:** feste Bildrunde – rund 40 feste Standorte über die ganze Karte (alle Viertel, alle Brücken, Hang, Ufer, Werk), je ein Bild auf Augenhöhe und von oben, vorher und nachher nebeneinander | fehlt |
| Wird es zu langsam? | **vor dem Bau:** eine Probe-Datei nur mit dem feineren Gelände (16-mal so viele Dreiecke im Boden) – du prüfst, ob es flüssig bleibt, bevor irgendetwas geformt wird | fehlt |

## 4. Was nicht gebaut wird
- Keine Änderung an der Karte. (Kleinigkeiten aus dem Suchlauf, die in die Karte gehören – 3 versperrte Eingänge, 1 Haus auf dem Gehweg, 1 Übergang – kommen in die nächste Kartenrunde.)
- Keine neuen Bilder; Stützmauern und Kaimauern im vorhandenen Betonbild.
- Keine Treppen, Geländer, Leitplanken, keine gerundeten Kreuzungsecken.
- Kein Nachladen in Kacheln (Fundament des Motors, eigener Schritt).

## 5. Bilder
0 fal-Bilder.

## 6. Grenzen und Risiken
- **Geschwindigkeit:** Das feinere Gelände hat rund 1,2 Millionen Dreiecke statt 74.000. Ob dein Rechner das flüssig schafft, weiß ich nicht – deshalb die Probe-Datei zuerst. Wenn nicht: feines Gelände nur nahe am Spieler (eigener Umbau, dann neuer Bauzettel).
- **Dateigröße:** Die Höhenkarte wird 16-mal so groß. Erwartet: plus 0,3 bis 1 MB; nicht gemessen.
- **Ladezeit** steigt (hier ohne Grafikkarte heute 1,2 s); nicht gemessen.
- **Häuser am Hang:** Wenn der Fußboden der Tür folgt, werden Sockel auf der Talseite höher. Die Sockel-Messung zeigt, wie hoch.
- **Stützmauern** entstehen automatisch und sehen schlicht aus. Wo sie stören, braucht es deine Entscheidung (Mauer, Böschung oder Kartenänderung).
- **Verkehr und Passanten** nutzen dieselbe Höhenfunktion und sollten mitgehen; genau das messen die Werkzeuge.
- Hier ohne Grafikkarte: Ich prüfe Maße und Standbilder, flüssiges Laufen und Fahren prüfst du.

## 7. Fertig, wenn
| Nr. | Messlatte | Heute | Ziel |
|---|---|---|---|
| B1 | Boden gegen Profil der Straße | Median 3 cm, 1,3 % über 1 m, größte Abweichung 27,9 m | 99 % unter 15 cm, keine über 50 cm |
| B2 | Querneigung der Fahrbahn | 0,7 % der Proben über 10 %, größte 20,5 % | 99 % unter 3 %, keine über 6 % |
| B3 | Knick längs je 3 m | größter 48 Prozentpunkte | keiner über 8 |
| B4 | Stufe an Brückenenden | 12 Enden mit 30 cm | alle unter 5 cm |
| B5 | Ring im Osten | Gefälle 54 % | Brücke; Gefälle wie in der Karte (höchstens 3 %); darunter durchgehen möglich |
| B6 | Wasser | 6 von 6 Gewässern schief, bis 2,1 m | 0 cm Unterschied je Gewässer |
| B7 | Plätze | 8 von 42 uneben | Sport unter 15 cm; Parken unter 3 % |
| B8 | Stufe an der Tür | 111 von 1.248 über 1 m | 99 % unter 30 cm, keine über 1 m |
| B9 | Neue Prüfungen aus Abschnitt 3 (lichte Höhe, Böschungen, Körper auf dem Boden, Autohöhe) | noch kein Wert | Ausgangswert vor dem Bau; Ziele trage ich nach dem Messen hier ein und lege sie dir vor |
| B10 | Nichts geht kaputt | Sammellauf 10 von 10 | Sammellauf besteht; Autos auf Fahrbahn mindestens 99 %; alle Felder frei |
| B11 | Bildrunde vorher und nachher | – | du nimmst ab |
| B12 | Flüssig | – | du prüfst an der Probe-Datei (vor dem Bau) und an der Lieferung |

## 8. Ablauf
Okay → **Lieferung 0:** die fehlenden Werkzeuge, Ausgangswerte, Bildrunde „vorher“, Probe-Datei mit feinem Gelände → dein Blick auf die Probe und die Ziele für B9 → **Lieferung 1:** Straßen, Brücken, Ring (Punkte 1–4) → **Lieferung 2:** Wasser, Plätze, Türen (Punkte 5–7) → je eine Spieldatei.

## 9. Ergebnis Lieferung 0 (13.11., 16:00) – Werkzeuge stehen, Ausgangswerte gemessen, **noch nichts geformt**

**Werkzeuge (alle im Sammellauf `tools/welt_tests.sh`):**
| Werkzeug | prüft |
|---|---|
| `tools/pruef_strassenhoehe.py` | B1–B5 (Boden gegen Profil, quer, Knicke, Brückenenden) |
| `tools/pruef_welt_karte.py` | B6–B8 und mehr: Wasser, Plätze, Türen, Kreuzungen, Häuser auf Straßen, Spuren, Übergänge |
| `tools/pruef_welt_bau.py` (neu) | liest die **gebaute Spieldatei**: K1 lichte Höhe über jeder Straße, K2 Körper auf dem Boden, K3 Böschungen, K4 würde der Motor ein Auto unter einer Brücke auf die Platte heben |
| `test/welt-bildrunde.cjs` + `tools/bildrunde_blatt.py` (neu) | feste Bildrunde: 51 Standorte (alle Viertel, Brücken, Durchfahrten, Stationen, Sonderbauten, Hang, Ufer, Werk, Parks), je Augenhöhe und von oben; Blätter und Vergleich vorher/nachher unter `art/welt/pruef/bildrunde/<stand>/` |
| beide Prüfskripte mit `WELT=<spieldatei>` | messen die Höhe einer gebauten Datei statt der Karte (für die Probe und später für den Umbau) |

**Ausgangswerte (Entwurf 15, heutige Welt):**
| Nr. | Wert |
|---|---|
| B1 | Median 3 cm, 1,3 % über 1 m, größte 27,9 m |
| B2 | 0,7 % über 10 %, größte 20,5 % |
| B3 | größter Knick 48 Prozentpunkte |
| B4 | 12 Brückenenden mit 30 cm bis 1,8 m |
| B6 | 6 von 6 Gewässern schief, bis 2,1 m |
| B7 | 8 von 42 Plätzen uneben |
| B8 | 111 von 1.248 Eingängen über 1 m |
| K1 | 15 Kreuzungen Straße/Bauwerk, kleinste lichte Höhe **4,0 m** (Bahnbrücke über der Westachse), 2 unter 4,5 m – **neuer Befund**: Regel H5 der Karte verlangt 4,7 m unter der Fernbahn |
| K2 | 0 Körper schweben, 0 versinken |
| K3 | Böschungen bis 66 %, keine über 1 : 1,5 |
| K4 | 0 von 5.427 Spurpunkten würden auf eine Brücke gehoben |

**Vorgeschlagene Ziele für B9:** K1 überall mindestens 4,5 m (Fernbahn 4,7 m); K2 bleibt 0/0; K3 keine Stelle über 1 : 1 ohne Stützmauer; K4 bleibt 0.

**Probe-Datei** `dist/der-block-probe-fein.html` (Höhe je Feld statt alle 4 Felder, sonst nichts geändert):
| | heute | Probe |
|---|---|---|
| Dateigröße | 6,8 MB | 8,7 MB (+1,9 MB; im Bau würde die Höhe als Bild gespeichert, erwartet deutlich weniger – nicht gemessen) |
| Dreiecke | 242.000 | 1.350.000 |
| Zeit je Bild hier ohne Grafikkarte | 0,69 s | 1,60 s (2,3-mal so lang) |
| Speicher (JavaScript) | 123 MB | 239 MB |
| B1 / B2 / B3 | wie oben | praktisch gleich; **Knicke über 12 % steigen von 0,04 % auf 0,13 %** |

**Was die Probe zeigt:** Feineres Gelände allein behebt nichts – es macht die Straße sogar unruhiger, weil man die rohen Hügel jetzt genauer sieht. Das Formen (Punkte 2–7) ist der eigentliche Schritt. Ob 1,35 Millionen Dreiecke auf deinem Rechner flüssig laufen, kann ich hier nicht messen.
**Dabei aufgefallen, nicht geprüft:** Das Höhenraster der Welt liegt möglicherweise um ein halbes Feld (1,5 m) versetzt gegen die Höhe der Karte (der Generator nimmt Feld 4i+2, die Welt setzt den Punkt auf die Feldgrenze). Wird vor Lieferung 1 geklärt.
**Kartenrunde 3** (Grundstück halb, Westpark, Ostpark, Mauer 3,5 m) ist mit diesen Werkzeugen gebaut und gemessen – Bildrunde vorher (`entwurf14-vorher`) und nachher (`entwurf15`) mit Vergleichsblättern.

**Blick auf die Probe (13.11., 16:24):** „Kein Unterschied“ – auf dem Rechner des Projektinhabers zeigen heutige Welt und Probe beide 60 Bilder/s, 16,7 ms (Bildschirmfoto, Gehweg vor dem Werk-Tor). Einschränkung: 60 ist die Grenze des Bildschirms (Bildwiederholrate); wie viel Luft darunter bleibt, zeigt die Anzeige nicht. Für den Bau heißt das: Das feine Gelände ist auf diesem Rechner tragbar. **Ziele für B9 noch nicht bestätigt.**

## 10. Ergebnis Lieferung 1 (13.11., 17:41; Okay 17:05 „Los“) – Straßen, Brücken, Ring
**Gebaut:** `tools/welt_gelaende.py` (neu: Boden formen), `tools/welt_bau.py` (Höhe je Feld als Bild, Brücken aus dem geformten Boden in voller Breite mit Geländer, Stützmauern, lichte Höhe der Fernbahn über der ganzen Fläche), `tools/welt_motor.html` (Höhe aus dem Bild; Brückenplatte überall, wo sie liegt), `tools/welt_boden.py` (unter neuen Brücken Gelände statt Straße).

**Wie:** Höhe je Feld (Punkt in der Feldmitte – damit ist auch der Versatz um ein halbes Feld weg). Fahrbahn, Gehweg und ein Feld Bankett folgen dem Profil der Karte, quer waagerecht. Wo das Profil mehr als 4 m über dem Gelände liegt oder über Wasser, wird die Straße Brücke – so wurde der Ring im Osten (225 m) zur sechsten Brücke. Die Platte beginnt genau dort, wo der Boden aufhört, dem Profil zu folgen. Daneben Böschungen höchstens 1 : 1,67; wo das nicht reicht, 82 Stücke Stützmauer (Krone 1 m über der höheren Seite). 422 Geländerstücke.

| Messung | vorher | nachher | Ziel |
|---|---|---|---|
| B1 Boden gegen Profil | größte 27,9 m, 1,3 % über 1 m | größte 0,09 m, Median 2 cm | 99 % unter 15 cm ✔ |
| B2 Querneigung | größte 20,5 %, 0,7 % über 10 % | größte 4,0 %, 95 % unter 1,3 % | keine über 6 % ✔ |
| B3 Knick längs | 48 Prozentpunkte | 9,1 (eine Wohnstraße, Profil der Karte) | keiner über 8 – **knapp verfehlt** |
| B4/B5 Brückenenden, Ring | 12 Stufen, Ring stürzt 28 m | Sturzkarte C: 1 Schritt (0,3 m) | ✔ |
| Sturzkarte A Sturz | 270 Schritte | 5 (3 Stellen, je 1 m, am Kanal bei 135,290) | |
| Sturzkarte B Stufe auf Straße (über 23 %) | 11.094* | 287 an 53 Stellen (meist Damm-Durchlässe und Hangstraßen nahe 22 %) | |
| Sturzkarte D Brückenrand ohne Geländer | 0 (Brücken zu schmal) | 0 | ✔ |
| K1 lichte Höhe | 4,0 m (Fernbahn über Westachse) | 4,9 m | 4,7 m ✔ |
| K5 / M2 Brückenbreite | 12 m statt 29–37 m | volle Breite, 0 Proben neben der Platte | ✔ |
| K2 Körper | 0 schweben | 0 schweben | ✔ |
| K4 Autos unter Brücken | 0 | 0 | ✔ |
| Maßvergleich | 12 von 13 | 13 von 13 | ✔ |
| Spieldatei | 6,83 MB | 6,89 MB (Höhe als Bild, 99 KB) | ✔ |
*vorher zählte B auch Höfe und Plätze; jetzt eigene Art F.

**Tests:** 10 von 10 – 8 im Sammellauf, die beiden Autolauf-Tests nach einer Änderung an den Tests einzeln wiederholt: alle vier Läufe kommen an (57 s und 67 s), alle 123.793 Fahrbahn-, Gehweg- und Brückenfelder frei. Autos auf der Fahrbahn 99,9 %, Passanten 0 auf der Fahrbahn, 0 im Haus. Dabei Fehler F29 gefunden: Der Sammellauf hatte nicht angekommene Autoläufe als „ok“ gezählt – behoben.

**Was das feinere Gelände sichtbar gemacht hat (Lieferung 2, nicht behoben):** Wasser liegt in 5 von 6 Gewässern schief, im Kanaltal bis 7,7 m (im groben Raster sah es nach 1,7 m aus); 157 statt 111 Eingänge mit über 1 m Stufe; 11 Häuser, an denen der Boden über 1 m über dem Fußboden liegt (Damm neben der Straße); 10 statt 8 unebene Plätze; Sturzkarte F: Höfe und Plätze am Hang (232 Stellen, z. B. ein 228 m langer Hof bei 672,152 – das ist die Karte).
**Kleinigkeiten der Karte:** Die „3 versperrten Eingänge“ waren ein Messfehler meiner Prüfung (sie prüfte ein Feld zu weit; die Türen gehen in 3 m breite Durchgänge) – berichtigt, 0. Das Haus auf dem Gehweg: die Bodenkarte malt 14 m² Gehweg unter ein Haus, unsichtbar, kein Fehler im Spiel. Offen: 1 Übergang endet auf der Fahrbahn (240,352) – nächste Kartenrunde.

## 11. Nachbesserung 13.11., 18:22 – Buckel am Anfang der Brücke Ring Ost (gemeldeter Fehler, Video)
**Was war:** Auf den Übergangsstücken (ein Ende hoch, eins am Boden) lag eine Brückenplatte. Die Figur ging dort auf dem Boden, solange die Platte weniger als 0,3 m darüber lag (Schwelle im Motor) – sie sank bis 0,3 m in die Platte, die Randlinie verschwand unter der Platte und tauchte wieder auf. Die Sturzkarte sah es nicht: Sie misst nur die Laufhöhe, und die war stetig (Fehler F30).
**Behoben:**
- Brückenplatte nur, wo beide Enden eines Stücks hoch liegen (`h` je Punkt in `D.bruecken`); im Motor, in `welt_lesen.py` und `pruef_welt_bau.py` gleich.
- Laufhöhe und Markierung nehmen die Platte, sobald sie nicht unter dem Boden liegt (Schwelle −2 cm statt +30 cm); die Markierung liegt immer knapp über dem, worauf man geht.
- Keine Platte hinter einem freien Plattenende (beim ersten Versuch reichte sie dort als unsichtbare Kappe bis 6 m weiter – Sturzkarte C stieg von 1 auf 26, so gefunden).
- Am Plattenende trägt ein Feld Boden auf der Höhe der Platte (Widerlager), sonst lag zwischen Plattenende und Straße eine Mulde von 0,9 m.
- Geländer an allen Plattenstücken; gemaltes Wasser ist nur von der Platte aus begehbar (vorher stand man unter der neuen Brücke im Bach).
**Neu gemessen:** K6 Oberseite jedes Brückenstücks gegen die Laufhöhe (13 × 13 Proben je Stück), G Buckel oder Kante beim Gehen (Sturzkarte), Selbsttest: Markierung gegen Laufhöhe im Motor. K6 auf dem Stand vor der Behebung: 298 Proben daneben, am Ring Ost das Ostende (0,29 m) – den Anfang aus dem Video traf sie knapp nicht (Stelle schmaler als 25 cm).

| Messung | vorher (Lieferung 1) | nachher |
|---|---|---|
| Sturzkarte C Plattenende auf der Straße | 1 | 0 |
| K6 Platte ≠ Laufhöhe (über 5 cm) | 298 Proben (bis 0,30 m) | 1 Probe (0,05 m, Schräge) |
| Sturzkarte A / B / D / E | 5 / 287 / 0 / 7 | 5 / 290 / 0 / 6 |
| G Buckel oder Kante (neu, Ausgangswert) | – | 185 Stellen, 172 davon an Kreuzungen (Kreuzungshöhe gegen Straßengefälle, Lieferung 2), 13 auf Strecken, größte 0,5 m |
| K1 / K2 / K4 / K5 | 4,9 m / 0 / 0 / 0 | 4,9 m / 0 / 0 / 0 |
| Stützmauerstücke | 82 | 97 (Widerlager) |

