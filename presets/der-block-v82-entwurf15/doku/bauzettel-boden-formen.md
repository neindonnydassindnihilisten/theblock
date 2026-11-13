# THE BLOCK – Bauzettel: Boden formen (13.11.2026, 15:08) – wartet auf Okay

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
| 4 | **Brückenenden ohne Stufe** | Profil der Brücken | Die Platte beginnt dort, wo sie den Boden verlässt (heute erst 30 cm darüber); die Rampe davor folgt dem Profil (Punkt 2) |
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
