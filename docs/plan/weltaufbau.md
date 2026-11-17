# Weltaufbau aus der Karte – Entwurf zum Abstimmen (Fassung 2, 13.11.2026, 0:50)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Es gelten weiter: Objekt-Format (Abschnitt 6), Asset-Katalog (7), Abnahmeliste „Viertel fertig“ (8), Lastprobe (10; gemessen an der Probe-Straße). **An Karte 2 hängen:** Abschnitt 3 (Zahlen der Karte), 4 (Kacheln), 5 (Höhe bis 37 m), 9 (Reihenfolge mit Platte und Werk), der Quellen-Abgleich. Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

> **Stand 13.11., 11:05:** Die Karte ist jetzt **Entwurf 13** (zweite Hafenkneipe, Kesselhaus als Einzelstück; 1.296 Häuser, Werk 5 Gebäude). Gebaut sind Rohbau 1a und 1b, Dächer, Welt-Kit. **Noch nicht gebaut aus diesem Entwurf:** Aufbau in Kacheln (Abschnitt 4; die Welt entsteht in einem Stück), Straßenflächen aus dem Netz (der Boden kommt aus Feldern), Objekt-Format (Abschnitt 6), Asset-Katalog (Abschnitt 7). Die Welt liest 12 von 35 Feldern der Karte – Befund in `systemcheck.md`, Überblick in `systeme.md`, nächster Schritt in `bauzettel-welt-liest-karte.md`.

**Status: E1–E7 vom Projektinhaber am 13.11., 0:43 angenommen („Bin mit allem einverstanden“; Rohbau zuerst: „Ja“; E5 Bildgröße bleibt zu prüfen). **Gebaut: Rohbau Lieferung 1a (13.11., 1:40), `dist/der-block-rohbau.html` – Ergebnis in `bauzettel-rohbau.md` Abschnitt 9.**** Fassung 2 ersetzt Fassung 1 (12.11., 18:05) und ist an alles angepasst, was seitdem entschieden wurde. Offene Entscheidungen: Abschnitt 9.

## 1. Rahmen (alles entschieden)
- **Stil final:** German 90s Underground – Hand-drawn Gross-Up Realism; neun Referenzbilder in `art/stil/final/`, Regeln in `stil.md` (Fassung 2). Bild 1 ist der Ziel-Look für die Sicht von oben, Bild 4 und 5 für die Straße. Ein Bild je Teil, keine Strich-Stufen.
- **Ort und Zeit:** erfundene ostdeutsche Hafenstadt nach der Wende, 1996. Steckbriefe der sieben Viertel und die Rolle jedes Viertels in der Geschichte: `viertel.md`.
- **Leitfaden:** World Creation Bible – Makro (Stadt, Viertel, Achsen), Meso (Gebäude, Läden, Plätze, Höfe), Mikro (Telefonzelle, Automat, Müll, Schild). Tatsache, Annahme und Erfindung getrennt kennzeichnen; Unsicheres ist Recherchebedarf.
- **Karte:** Karte 2 bleibt (damals Entwurf 12, seit 13.11. Entwurf 13; „wir müssen jetzt einfach die Map mal aufbauen und mal spielen, dann kommt mehr“, 13.11.). Geprüft am 13.11.: kein struktureller Änderungsbedarf.
- **Vorrang:** „Mir ist wichtiger, ein gutes Spiel zu designen. Optimisation ist relativ egal am Anfang“ (13.11.). Ziel ist der PC (iPads mit M-Prozessor wären denkbar); Leistung wird mitgemessen, aber nichts wird ihretwegen vereinfacht.
- **Karoblock als Papier:** gewünscht, noch nicht erprobt (`stil.md` 6).
- **Autos:** nach echten Modellen der Zeit, ohne Logos in Spielbildern.
- **Arbeitsweise:** Bauzettel vor jedem Bauschritt, vor jedem Bild fragen, nichts voreilig (Arbeitsregeln 0a).

## 2. Warum nicht einfach die Probe-Straße ausbauen
Die Probe-Straße hat ihren Zweck erfüllt (drei Kameras, Bildrate, Gliederpuppe, Lastprobe). Ihr Bau-Werkzeug ist Handarbeit für genau diesen Ausschnitt: eingepasste Gerade, von Hand gesetzte Dinge, flacher Boden, nur Seitenansichten, Bilder im alten Stil. Ein Viertel darauf aufzubauen hieße, jede Stelle später noch einmal anzufassen.
**Vorschlag (E1):** Die Probe bleibt als Vorführ- und Messstand stehen. Die Welt entsteht mit einem neuen, allgemeinen Aufbau, der **nur aus den Kartendaten** rechnet.

## 3. Was die Karte schon liefert (Zahlen von Entwurf 12; Entwurf 13 hat 2 Häuser mehr und im Werk 5 statt 3 Gebäude)
| Was | Zahl |
|---|---|
| Größe | 768 × 768 Felder zu 3 m = 2,3 × 2,3 km; 12 × 12 Kacheln zu 192 m, 107 davon belegt |
| Höhe | Raster alle 12 m, 0 bis 37,4 m; Steigung meist um 1 %, an Hängen bis 70 % |
| Häuser | 1.294, jedes mit Grundriss, Art, Geschossen, Höhe, Fußbodenhöhe (`z_m`), Dachfarbe, Zustand, Eingang, Viertel |
| Straßennetz | 227 Knoten, 356 Kanten in fünf Klassen mit Fahrbahn- und Gehwegbreite, Parkstreifen, Höhenverlauf; 701 Übergänge, 25 Haltestellen |
| Viertel | Kanalviertel 437 Gebäude, Mitte 406, Ostkreuz 302, Platte 71, Feld 40, Hafen 35, Werk 3 |
| Besondere Orte | 67 Orte, 11 Sonderbauten, 6 Grundstücke, Bahn, Wasser, Hafen, Kesselhaus |
| Flächen | Wiese 39 %, Wasser 18 %, Fahrbahn 12 %, Hof 12 %, Bebauung 10 %, Gehweg 9 % |
| Last | je Kachel im Mittel 7, höchstens 45 Häuser; in 3 × 3 Kacheln höchstens 336 (Regel A7: unter 400) |

**Was die Karte nicht hat:** Standorte für Kleinteile (Laternen, Schilder, Bänke, Mülleimer, Zäune, Hecken, Fahrradständer …) und Bäume. Die müssen aus Regeln entstehen (Abschnitt 7), nicht von Hand.

**Was die Karte außerdem noch nicht hat** (Ergänzungen ohne Umbau, 13.11.): Art und Besitzer der Orte, Art des Grüns, Grenzlinien mit Durchfahrten und Toren (`zaeune-durchgaenge.md`), Läden für 1996, die zweite Hafenkneipe. Kommen, wenn der Ausbau sie braucht.

## 4. Aufbau in Kacheln
- Ein Werkzeug baut **je Kachel** ein Datenpaket: Boden mit Höhe, Bodenarten, Straßenflächen aus dem Netz, Häuser, Objekte nach Regeln, Kollision. Der Motor lädt die Kacheln um die Kamera.
- Ein Viertel ist die Menge seiner Kacheln; die ganze Karte kommt ohne Umbau dazu.
- **Die Lastprobe (Abschnitt 10) zeigt auf dem Rechner des Projektinhabers keine Grenze durch das Zeichnen** – die schwerste Stufe hat etwa so viele Häuser wie die ganze Karte. Detailstufen und Abwerfen ferner Kacheln sind deshalb vorerst nicht nötig; die Kacheln bleiben trotzdem die Einheit, damit das später ohne Umbau geht. Nicht gemessen: Bildmenge, Laden, schwächere Geräte.

## 5. Höhe
- **Eine Funktion „Höhe an der Stelle (x, z)“** aus dem Raster der Karte, im Werkzeug und im Motor dieselbe. Boden, Straßen, Häuser, Bäume, Dinge, Figuren und Kameras fragen nur sie.
- Häuser stehen auf ihrer Fußbodenhöhe aus der Karte; wo der Boden tiefer liegt, bekommt die Wand einen Sockel (Regel H3: bis 0,6 m Sockel, darüber Hanggeschoss).
- Straßen und flache Aufkleber werden in Stücke bis 3 m geteilt und folgen dem Boden.
- **Nicht Teil dieses Schritts:** Fallen, Schaden, Rutschen. Das sind Mechaniken und werden einzeln entworfen.

## 6. Objekt-Format (Vorschlag, E3)
Damit jedes Ding in allen drei Kameras stimmt und nichts doppelt gezeichnet werden muss, bekommt jede Art eine feste Form:
| Form | Wofür | Bilder je Ding | Im Spiel |
|---|---|---|---|
| **Kiste** | Bank, Mülleimer, Container, Telefonzelle, Kiosk, Stromkasten, Wartehäuschen | vorn, Seite, oben (hinten nur, wenn anders) | gefaltet wie die Autos |
| **Stab** | Laterne, Schild, Ampel, Poller, Mast | eine Ansicht, dazu ein kleiner Draufsicht-Fleck | zwei gekreuzte Tafeln |
| **Baum / Busch** | alle Pflanzen | Stamm und Krone von der Seite, Krone von oben | gekreuzte Tafeln plus Krone |
| **Band** | Zaun, Mauer, Hecke, Geländer, Leitplanke | ein kachelbares Stück von der Seite (und eins von oben bei Hecke/Mauer) | läuft entlang einer Linie, folgt dem Boden |
| **Aufkleber** | Gully, Markierung, Fleck, Laub | von oben | flach auf dem Boden |
| **Fahrzeug** | Autos, Lkw, Bus | Seite, oben, vorn, hinten | Profil-Faltung, Räder als eigene Teile |
| **Figur** | Menschen, Tiere | je Ansicht eine Zeichnung in Teilen | Gliederpuppe |
Für jedes Ding stehen in einer Tabelle: Maße in Metern, Form, Kollisionsform, ob begehbar oder versperrend, in welchen Vierteln, wie häufig. **Jedes Bild transparent, mit Alpha-Prüfung, als Original gesichert. Jedes Bild gibt es einmal** (Strich-Stufen gestrichen, 13.11.); Zustand ist eine eigene Fassung des Motivs nur dort, wo er gebraucht wird (Bible 27: „Zustand, Varianten“).
Folge: Die jetzigen Blätter „Stadtmöbel“ und „Kleinkram“ (nur Seitenansicht) werden in diesem Format neu erzeugt – einmal, dann nicht mehr.


## 7. Asset-Katalog (neu, nach Bible 26 und 27)
Statt einer losen Inventarliste ein Katalog, aus dem Bildaufträge und Aufstell-Regeln kommen.
**Kategorien:** A Gebäude · B Fassaden · C Türen und Fenster · D Dächer und Aufbauten · E Straßen und Bodenbeläge · F Bordsteine und Gehwege · G Stadtmöblierung · H Verkehrszeichen · I Automaten · J Beleuchtung · K Werbung und Schilder · L Graffiti und Plakate · M Vegetation · N Müll und Kleinkram · O Industrie und Infrastruktur · P Innenräume.
**Je Eintrag:** Kennung und Name · Kategorie · Viertel · historische Referenz und Jahr, gekennzeichnet als Tatsache, Annahme oder Erfindung · Aussehen und Material · Zustand · Varianten · Funktion im Spiel (versperrt, kletterbar, durchwühlbar, Deckung …) · Form aus Abschnitt 6 und Maße in Metern · wie oft und wo (Regel) · Priorität · offene Recherchefragen.
**Erste Sammlung** (was eine ostdeutsche Stadt von 1996 im Straßenraum hat; **fett** = steht schon in der Karte; das meiste ist **Annahme und noch nicht recherchiert**):
- **E/F Straße und Gehweg:** Fahrbahn (Asphalt, Kopfstein im alten Kern, Betonplatten in der Platte), Bordstein, Rinnstein, Parkstreifen, **Übergänge**, Markierungen, Gullys, Kanaldeckel, Flicken, Schlaglöcher, Gehwegplatten je Viertel, Baumscheiben, Einfahrten.
- **J/H Licht und Zeichen:** Laternen (Peitschenlaterne der Platte, ältere Form im Kern, hohe Masten am Hafen), Ampeln, Verkehrszeichen, Straßenschilder, Wegweiser.
- **G Möbel:** Bänke, Papierkörbe, Altglas- und Kleidercontainer, Mülltonnen, **Telefonzellen**, Briefkästen, Verteilerkästen, Hydranten, Fahrradständer, Poller, **Haltestellen** mit und ohne Wartehäuschen, Uhren, Litfaßsäulen.
- **I Automaten:** Zigaretten-, Kaugummi-, Fahrkarten-, Parkscheinautomat, Münzfernsprecher.
- **K/L Schrift und Wand:** Ladenschilder, Leuchtreklame, handgemalte Schilder, Plakatwände, Plakate in Schichten, Flyer, Tags, Wandbilder, verblasste alte Schriftzüge und Losungen, Hausnummern am Giebel.
- **Grenzen (als Band):** Maschendraht, Bauzaun, Jägerzaun, Stabgitter, Betonplatten-Zaun, Ziegelmauer, Hecke, Geländer, Leitplanke, Schranke, Tor – Logik in `zaeune-durchgaenge.md`.
- **M Grün:** Straßenbäume (Linde, Kastanie, Birke), Parkbäume, Büsche, Unkraut, Brache, Beete, Rasenkanten.
- **Höfe:** Wäschepfähle, Teppichstange, Sandkasten, Spielgeräte, Garagenzeile, Schuppen, Müllplatz, Fahrräder, Mopeds.
- **Handel:** **Buden**, **Imbisse**, Kiosk, Auslagen, Markisen, Aufsteller, Bierkästen, Einkaufswagen.
- **Verkehr:** geparkte Autos (**Parkplätze**), Lkw, Bus, Fahrräder, Mopeds, Wracks.
- **O Bahn, Wasser, Industrie:** **Damm**, Brücken, Unterführungen, Gleise, Signale, Kaimauer, Festmacher, **Kräne**, Hafenbahn-Gleise, Fernwärmerohre, Schornsteine, Trafohaus.
- **N Dreck und Leben:** Müll, Pfützen, Laub, Kippen, Sperrmüll, Tauben.
Was je Viertel dazugehört, steht in `viertel.md` (Punkte 7 bis 9).

## 8. Wann ist ein Viertel „fertig“ (Vorschlag, E6)
1. Man kann es in allen drei Sichten ganz durchlaufen und durchfahren, mit Höhe, ohne Loch und ohne schwebende oder versunkene Dinge.
2. Jedes Haus steht mit Fassaden seiner Bauart; Nachbarn sehen nicht gleich aus.
3. Jede Straße hat Fahrbahn, Bordstein, Gehweg, Markierung und Übergänge aus dem Netz.
4. Der Straßenraum ist nach dem Katalog belegt, per Regel und reproduzierbar (gleiche Karte = gleiche Stadt).
5. Jedes Ding stimmt von oben, von der Seite und aus der Ego-Sicht.
6. Kollision = was man sieht.
7. **Die Prüffragen der Bible (Abschnitt 25) sind mit Ja beantwortet:** deutsche 90er erkennbar · Detail für 1996 plausibel · passt zum Viertel · räumlich logisch · unterscheidet sich klar von den anderen Vierteln · Details sinnvoll statt beliebig · spielbar und lesbar · passt zum Stil.
8. Kein Bild stammt aus einer Vorschau; alle Originale sind gesichert.
9. Nichts ist von Hand gesetzt.
10. Bildrate, Bildspeicher und Ladezeit sind gemessen und notiert (keine Mindestzahl, solange es auf dem Rechner des Projektinhabers flüssig läuft).
Nicht dazu gehören: Verkehr, Passanten, Innenräume, Nacht, Ton, Mechaniken.

## 9. Offene Entscheidungen (für den Projektinhaber)
| Nr. | Frage | Vorschlag Claude |
|---|---|---|
| **E1** | Probe einfrieren und die Welt mit dem neuen Kachel-Aufbau bauen – oder die Probe erweitern? | einfrieren, neu aufbauen (Abschnitt 2) |
| **E2** | Womit anfangen? | **neu: zuerst die ganze Karte im Rohbau** (siehe E7), dann als erstes Viertel die **Platte** einkleiden, beginnend mit einem Hof; danach Werk und der Weg Bahnhof → Kesselhaus |
| **E3** | Objekt-Format aus Abschnitt 6 | so übernehmen |
| **E4** | Asset-Katalog statt Inventarliste (Abschnitt 7): Aufbau in Ordnung? Was fehlt, was ist zu viel? | so anlegen; Inhalte je Viertel einzeln abstimmen und recherchieren |
| **E5** | Bildgröße der Vorlagen: bisher 1024 × 1536; die Referenzbilder haben 1536 × 1024 | nicht geprüft, was das Modell höchstens liefert und was es kostet – erst nachsehen, dann vorschlagen |
| **E6** | Abnahmeliste aus Abschnitt 8 | so übernehmen; Punkt 7 ist neu aus der Bible |
| **E7** | Reihenfolge | siehe unten |

**E7 – Reihenfolge (Vorschlag, jeder Schritt mit eigenem Bauzettel):**
1. **Rohbau der ganzen Karte, ohne neue Bilder:** Boden mit Höhe, Wasser, Straßen und Gehwege aus dem Netz, alle 1.294 Häuser als schlichte Körper in ihrer Höhe und Dachfarbe, Kollision, drei Kameras, die Figur. Ergebnis: Man kann vom Bahnhof zum Kesselhaus laufen und durch die ganze Stadt gehen – „aufbauen und mal spielen“. **Berichtigt 13.11., 1:05:** Fahren gibt es im neuen Motor noch nicht; es bekommt einen eigenen Bauzettel. Bauzettel für diesen Schritt: `bauzettel-rohbau.md`. Sieht kahl aus, zeigt aber sofort, ob Wege, Größen, Höhen und Blickachsen stimmen.
2. **Karo-Probe und Stil-Anker** für die Platte (wenige Bilder, vorher abgestimmt).
3. **Ein Hof der Platte** fertig eingekleidet: Fassaden-Bausatz, Boden, Katalog-Teile, Aufstell-Regeln. Abnahme nach Abschnitt 8.
4. **Die ganze Platte**, dann **Werk mit Kesselhaus**, dann der **Weg Bahnhof → Kesselhaus**, dann die übrigen Viertel; Mitte zuletzt.
5. Ergänzungen der Karte (Grenzlinien, Art der Orte, Läden für 1996, zweite Hafenkneipe) als eine Kartenrunde, sobald der Rohbau zeigt, was noch fehlt.

**Warum der Rohbau zuerst (neu gegenüber Fassung 1):** Die Lastprobe zeigt, dass die ganze Stadt auf einmal tragbar ist; der Projektinhaber will aufbauen und spielen; die Bible verlangt Makro vor Meso vor Mikro. Der Rohbau ist kein Wegwerf-Schritt: Das Einkleiden setzt auf denselben Kacheln auf.
**Was ich dazu nicht weiß (nicht geprüft):** wie aufwendig der Rohbau wirklich ist (Straßenflächen aus dem Netz an Kreuzungen, Brücken und Unterführungen, Bahndamm, Häuser am Hang); ob schlichte Körper in der Sicht von oben lesbar genug sind; wie sich die Kollision an 1.294 Häusern verhält. Das klärt der Bauzettel für Schritt 1, bevor gebaut wird.

## 10. Lastprobe
Eingebaut in `dist/probe-strasse.html` (Taste L oder `?last=1`): vervielfacht die Szene bis zum 25-Fachen und setzt bis zu 400 gehende Gliederpuppen dazu, misst je Stufe die Zeit je Bild und gibt eine Tabelle zum Kopieren aus.
**Ergebnis vom Rechner des Projektinhabers (13.11.2026, 0:29; Apple M5, Fenster 3024 × 1808):**

| Häuser | Bäume | Autos | Figuren | Dreiecke | Zeichenrufe | ms je Bild | (95 %) | Bilder/s |
|---|---|---|---|---|---|---|---|---|
| 43 | 190 | 10 | 7 | 1.822 | 73 | 0,5 | 0,7 | 120 |
| 172 | 760 | 40 | 7 | 7.282 | 247 | 0,7 | 1,0 | 120 |
| 387 | 1.710 | 90 | 7 | 16.382 | 537 | 0,7 | 0,9 | 120 |
| 688 | 3.040 | 160 | 7 | 29.122 | 943 | 0,8 | 1,0 | 120 |
| 1.075 | 4.750 | 250 | 7 | 45.502 | 1.465 | 0,9 | 1,2 | 120 |
| 43 | 190 | 10 | 57 | 3.022 | 74 | 1,1 | 1,4 | 120 |
| 43 | 190 | 10 | 157 | 5.422 | 74 | 1,6 | 2,3 | 120 |
| 43 | 190 | 10 | 407 | 11.422 | 74 | 2,2 | 2,6 | 120 |
| 387 | 1.710 | 90 | 157 | 48.782 | 546 | 1,5 | 1,9 | 120 |
| 1.075 | 4.750 | 250 | 407 | 285.502 | 1.490 | 2,3 | 2,6 | 120 |

**Was das sagt:** Auf diesem Rechner hält die Probe in jeder Stufe 120 Bilder/s (Grenze des Bildschirms); die schwerste Stufe braucht 2,3 ms von 8,3 ms. Die schwerste Stufe hat etwa so viele Häuser wie die ganze Karte (1.294). Figuren kosten mehr als Häuser: 400 Figuren rund 1,7 ms, 1.000 Häuser rund 0,4 ms.
**Was das nicht sagt:**
- **Nur dieser Rechner.** Ein schwächerer Rechner oder ein Handy ist nicht gemessen.
- **Die Probe vervielfacht dieselbe Szene:** immer dieselben wenigen Bilder und dieselben einfachen Hausformen. Nicht gemessen sind viele verschiedene Bilder (Bildspeicher, Ladezeit, Dateigröße) und detailreichere Häuser.
- Figuren stehen nicht alle im Bild; verdeckte kosten weniger.
**Folge für den Aufbau:** Die Zeichenleistung begrenzt die Kachelzahl auf diesem Rechner nicht. Die Grenze liegt voraussichtlich bei Bildmenge und Laden – das muss der erste Hof zeigen (Bildspeicher und Ladezeit mitmessen).

## Quellen
Karte 2 Entwurf 12 (beim Schreiben; heute Entwurf 13); `viertel.md`, `stil.md`, `zaeune-durchgaenge.md`, `architektur.md`, `kartenregeln.md`, `probe-strasse.md`, `gesamtplan.md`, `verbindungen-karte2.md`, `bauzettel-rohbau.md`; World Creation Bible (Abschnitte 23, 25–28, 30); Entscheidungen vom 12.11., 23:25 bis 13.11., 0:34.

### Quellen-Abgleich (Register `quellen.json`, System „weltaufbau“)
| Nr. | Quelle | Was | Stand im Rohbau 1a |
|---|---|---|---|
| Q-WA1 | Kartenregeln H7 | Höhe aus der Kartendatei | drin |
| Q-WA2 | Kartenregeln H3 | Sockel bis zum Gelände, Erdgeschoss auf Fußbodenhöhe | drin |
| Q-WA3 | Verbindungen Karte 2 | Haus-Vieleck ist die eine Wahrheit für Bild und Kollision | drin |
| Q-WA4 | Architektur 5b | Kamerahöhe per Regler, hohe Häuser dürfen verdecken | drin |
| Q-WA5 | Verbindungen Karte 2 (H5, S12b) | Brücken, Unterführungen, Hochbahn mit lichter Höhe | offen – Lieferung 1b |
| Q-WA6 | Architektur 1 | Geschosshöhe je Bautyp | offen – der Rohbau nimmt die Höhe aus der Karte (3,2 m je Geschoss) |
| Q-WA7 | Architektur 5b | Detailstufen, Skyline | offen – vorerst nicht nötig (Lastprobe) |
| Q-WA8 | World Creation Bible 23 | Makro vor Meso vor Mikro | drin |
| Q-WA9 | Verbindungen Karte 2 (H1) | eine Höhenfunktion für Boden, Figur, Häuser, Kameras | drin |

## Nachtrag 13.11. – Mauer am Werk (Q-WA10)
Gebaut: Karte Entwurf 15 (`werk.mauer`: geschlossen, 3,5 m, ein Tor 12 m in der Mitte der Feldstraße; Grundstück 264 × 210 m, daneben Westpark und Ostpark). Die Welt zeichnet die Mauer als Körper mit Kollision (`welt_bau.py`, Lieferung 2), Prüfer A27 und Test `welt-lieferung2` (F6, Parks offen) messen es. Q-WA10 ist damit „drin“.
