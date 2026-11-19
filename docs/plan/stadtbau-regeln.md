# THE BLOCK – Stadtbau-Regeln für Karte 3 (Fassung 16, 17.11.2026, 22:02)

**Fassung 17 (19.11., 05:54):** SB7 Dächer – jedes Haus bekommt sein Dach aus dem Grundriss (gerades Skelett: Walm/Sattel, Giebel an Brandwänden), Seitenflügel Pultdach hoch an der Grundstücksgrenze, Dachterrassen mit Geländer, Hallen flach mit Oberlichtern (Auswahl 18.11., 21:31; Probe 2 abgenommen 19.11., 05:05). Der „flache Zwickel zum Hof“ aus Fassung 16 entfällt. Entschieden, noch nicht gebaut: Eckhäuser als zwei Flügel mit First an jeder Straße, Häuser tiefer als 16 m mit Hof und Durchfahrt (19.11., Auswahl nach Probe 2). Quelle: `bauzettel-daecher.md`; Prüfung `tools/karte3/pruef_daecher.py`. **Fassung 16 (17.11., 20:32–21:46):** SB7 – Einfahrt für Autos **3,5 m breit** (Richtlinie über Flächen für die Feuerwehr: über 12 m Länge zwischen Wänden 3,50 m), so hoch wie das Erdgeschoss, höchstens 3,6 m; Altstadt: Durchgang 1,5 × 2,4 m, alte Einfahrt 2,5 × 2,8 m (Berliner Mindestmaß 2,30 × 2,80 m); an der Hausseite; außerhalb der Altstadt kommt in jeden Block ein Auto in den Hof. Kein Haus tiefer als 16 m, jeder Block behält einen Hof, Eckhäuser mit Dach-Vierecken an der Frontlinie und flachem Zwickel zum Hof (Entscheidungen 20:06, 20:32, 21:27, 21:46). SB8 – Platte: fast geschlossene Höfe aus vier Riegeln, Parkplätze als Taschen mit Zufahrt. Die Zahl „3 × 3,6 m“ in Fassung 15 gilt nicht mehr. Quellen: `verbindungen-karte3-haeuser.md`.

**Fassung 15 (17.11., 19:33):** SB8b aufgehoben – Bahnhofsviertel als Blockrand wie Gründerzeit; SB7 ergänzt: jeder Block braucht einen Zugang ins Innere, sonst automatische Durchfahrt 3 × 3,6 m; flache Altstadt-Eckgrundstücke ganz bebaut. **Fassung 14 (17.11., 03:04, „okay zu allem“ auf die Frage nach der geraden Rückgrenze):** SB5 und SB16 – Rückgrenze **gerade in der Blockmitte, ohne Sprung**; der Sprung von rund 10 m (16.11., 21:14) entfällt, weil er in der Probe L2d die meisten Kerben und Stufen machte; höchstens 35 m Tiefe bleibt. **Fassung 13 (17.11., 02:25, „3.Ja“):** SB16 b – ein Eckgrundstück ist je Straßenfront höchstens zwei normale Breiten breit (2 × max der Nutzung, Altstadt 22 m); vorher bis zur Tiefe beider Reihen (bis 61 m). **Fassung 12 (22:54):** SB16 präzisiert (zwei Reihen in normalen Blöcken, Hof bei Blöcken über 70 m). **Fassung 11:** SB16 „Ordnung vor Dichte“ beschlossen 16.11., 21:58 („Lets go“ auf die Frage nach dem Okay zu SB16 mit (c)); SB5 mit den Entscheidungen von 21:14 (35 m im Blockrand immer, Sprung der Rückgrenze rund 10 m).

**Eine Seite für alles, was Formen bestimmt:** Viertel, Straßen, Blöcke, Grundstücke, Häuser. Jede Regel hat eine Nummer (SB…), ein Vorbild und ihren Ort im Code.
Jede Bauregel im Generator nennt im Kopf ihre SB-Nummern (`# Vorbild: SB…`); die Abnahme prüft das (`tools/regelcheck.py vorbild`). Eine Regel ohne Vorbild wird nicht gebaut (F45).
Vorbildbilder gehören nach `art/vorbilder/` und neben jedes Probebild („Sieht das in echt so aus?“ als Vergleich, nicht als Eindruck). Stand der Bilder: `art/vorbilder/LIESMICH.md`.
Fassung 2: Vorbildstädte Lübeck, Bad Karlshafen, Wismar, Stralsund, Friedrichstadt und Glückstadt (Abschnitt unten). Fassung 3: SB13, SB14 und die traufständigen Eckhäuser **beschlossen 15.11., 13:41** („Zu deinen Vorschlägen: Ja“); Auswertung der Altstadtkarten Lübeck, Stralsund und Wismar (letzter Abschnitt) mit Vorschlägen V1–V5: **V1–V4 beschlossen 15.11., 13:52, V5 abgelehnt** („1. Ja 2. ja 3. ja 4. Ja 5. ne“). Fassung 4: Katasterkarten Iphofen, Dresden, Marktbreit. Fassung 6: SB5 mit N2–N4 (Auftrag 14:42). Fassung 7 (Auftrag 16:00): Altstadt-Ecke bleibt 20 m (SB5), Siedlung 11–20 m (SB6, SB9), **SB8b Wohnhof der 50er**, Linien schließen an (SB12). Fassung 8 (Auftrag 17:06): Siedlung heißt „der 30er“ (SB9); Suche im Netz nach Wohnhof- und Altstadt-Flurstücken (letzter Abschnitt). Fassung 5: fünf Hamburger Karten, darunter die Grundkarte 1:5000 mit Maßstab (letzter Abschnitt); was daraus an unseren Schritten zu prüfen ist, steht in `nachpruefung-1115.md`.

| Nr. | Regel | Vorbild (Quelle) | Im Code | Prüfung |
|---|---|---|---|---|
| SB1 | **Viertelgrenzen** laufen auf Hauptstraße, Wasser, Bahn oder Grün, nie durch einen Block. | kartenregeln A1 (Spreebogen, Manhattan) | `lage.py` (Viertel) | `pruef_bau.py` F7, F10 |
| SB2 | **Altstadt:** Raster parallel zum Hafen, Gassen 40–70 m auseinander, Markt etwa 60 × 80 m mit Rathaus; krumm und eng am Wasser. | Rostock, Stralsund, Wismar (`bauzettel-karte3.md` Quellen); kartenregeln A6; Bild `archiv-1111/21` (Altstadt am Hafen) | `netz.py` (MUSTER Altstadt) | `pruef_netz.py` |
| SB3 | **Vorstädte:** Blöcke länglich, 1 : 2 bis 1 : 3,5; Altbau-Block etwa 60 × 125 m. | kartenregeln A4 (Manhattan, Hamburg); Wiener Gründerzeitblock 120 × 60 m ([Tabelle](https://nachhaltigwirtschaften.at/resources/sdz_pdf/Tabellenblatt_AP2.pdf)); Bilder `archiv-1111/12–20` | `netz.py` (MUSTER) | `pruef_netz.py` K5 |
| SB4 | **Schiefe Blöcke:** Vierecke mit ungleichen Winkeln; wo eine Schräge auf das Raster trifft, entsteht ein Platz oder Grün. | kartenregeln A24, A5 (Hamburg) | `netz.py` | `pruef_netz.py` |
| SB5 | **Grundstücke:** zwei Hausreihen je Block, **Rückgrenze gerade in der Blockmitte, ohne Sprung (geändert 17.11., 03:04, „okay zu allem“; Grund: Probe L2d, Bilder `art/karte3/probe-geo-l2d/`)**; vorher ~~springend wie in Hamburg: jede Reihe parallel zu ihrer eigenen Front, höchstens 35 m tief (geändert 16.11., 19:04, „3. Passt“ auf den Vorschlag; vorher „gerade in der Blockmitte“)~~; höchstens 35 m tief bleibt; Seitengrenzen gerade und rechtwinklig zur **eigenen** Front (N3); Eckgrundstücke liegen an zwei Straßen; schiefe Blöcke ergeben Trapeze. Keine Diagonalen, keine Sterne. **Beschlossen 15.11., 14:42 (Antworten N2, N4):** Breiten ungleich, etwa ± 30 % um das Ziel in min–max (N2); **Blockrand rundum:** eine kurze Seite ab 55 m bekommt eine Kopfzone von 20 m Tiefe mit Eckgrundstücken von etwa 20 × 20 m und eigenen Grundstücken zur Querstraße (N4). Dreiecke und spitze Keile nur an einer spitzen Blockecke. **Altstadt (16:00, „Wie du es für richtig hälst“):** bleibt bei 20 m (N4); 14 m geprüft und verworfen (keine Quelle für Eckgrundstücke, kein Hof hinter dem Haupthaus, zweiter Prüfer 16:27). Eigenes Maß erst mit einem Altstadt-Vorbild für Kopfgrundstücke (N1). **Beschlossen 15.11., 22:17 („Einverstanden mit beidem“):** Grundstückstiefe höchstens 35 m (Hamburg Karolinenviertel 22–35 m; ob auch für Gewerbe, Hafen, Speicher: Frage F1 im Bauzettel Fassung 4); Rest hinter den Reihen: groß → eigenes Hof- oder Werkstattgrundstück (Hamburg Neustadt, Kohlhöfen), klein und spitz → an den Nachbarn. Umsetzung: `bauzettel-teilung-fassung4.md` (zum Okay). **Gewerbe, Hafen, Speicher** behalten die Regel vorläufig, **ohne Flurstück-Vorbild** (offen). | kartenregeln A23; **Hamburg, Grundkarte 1:5000, Karolinenviertel (gemessen 15.11.):** Breiten 8–17 m ungleich im selben Block, Grenzen rechtwinklig zur schrägen Turnerstraße, kurze Seite 61 m mit eigenem Grundstück (Nr. 16), Eckgrundstück etwa 19 × 16 m, Kopfgrundstück 19 m tief; Greifswald, Denkmalbereich: Parzellen „längsrechteckig“, „in Hausbreite“, „von der Straße in das Blockinnere“ ([Burgstraße](https://www.greifswald.de/de/.galleries/Amt-60-Stadtbauamt/Baurecht/Denkmalbereichsverordnungen/Verordnung-ueber-den-Denkmalbereich-Greifswald-Burgstrasse-10-23-Baustrasse-21.pdf)); **Lübeck, Gründungsviertel:** Grenzmauer (Glindmauer) zwischen gegenüberliegenden Grundstücken auf der gemeinsamen Rückgrenze, in Ost-West-Richtung zwischen zwei Parallelstraßen ([Grundstücksangebot](https://bekanntmachungen.luebeck.de/bekanntmachungen/6453/download/1)) | `teilung.py` (Fassung 2: N2, N3, N4, Keile) | `pruef_bau.py` F12, F13 (geschrieben vor dem Einbau, mit Gegenprobe) |
| SB6 | **Grundstücksbreiten:** Altstadt 6–11 m; Gründerzeit 12–26 m (Beispiel 18 × 45 m); Siedlung der 20er 11–20 m (seit 16:00, vorher 24–48 m ohne Vorbild); Gewerbe 35–90 m; Hafen 50–130 m; Speicher 18–40 m. Die 50er haben keine Breite mehr (Wohnhof, SB8b). | Wolgast, Altstadtsatzung: Abschnitte 6–15 m ([Satzung](https://www.wolgast.de/fileadmin/Dateien/Buergerservice/Ortsrecht/Stadt%20Wolgast/FD%20Bauen/Gestaltungssatzung%20f%C3%BCr%20die%20historische%20Altstadt%20von%20Wolgast.pdf)); Magdeburg, Gründerzeit 18 × 45 m ([Heft](https://magdeburg.de/media/custom/698_5221_1.PDF)); **Lübeck, Gründungsviertel:** 44 mittelalterliche Grundstücke auf rund 9 000 m² (im Mittel rund 200 m², eigene Rechnung) ([Gläser, ICOMOS-Heft](https://journals.ub.uni-heidelberg.de/index.php/icomoshefte/article/view/19767/13564)); Seitenflügel erst ab 6,50 m Grundstücksbreite, also gibt es schmalere ([Bericht 2013](https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1019640.pdf)) | `flaechen.py` (NUTZUNGEN) | `pruef_bau.py` F4, F8, F9 |
| SB7 | **Häuser im Blockrand:** an der Front, 12–16 m tief, Lücken 2–6 % der Grundstücke; Geschosse je Viertel (Altbau 3–6, Gründerzeit 4–5, 50er 3–5, Platte 5–6 und 10–11). **Altstadt:** Haupthaus giebelständig, geschlossen; **Eckhäuser traufständig** und größer (beschlossen 15.11., 13:41); Seitenflügel höchstens halb so breit wie das Grundstück und mindestens 5 m vor der Rückgrenze; dahinter Hof. **17.11., 14:03 („höfe in der skizze sind gut, achte auf einen zugang“):** Höfe wie `art/karte3/skizze-hoefe-block224.png` – je Grundstück ein Hof hinter dem Haus, zusammen der Innenhof; jeder Hof braucht einen Zugang (Hausflur oder Durchgang im Vorderhaus; Tordurchfahrten je Block: Vorschlag in `bauzettel-teilung-1403.md`, offen). | kartenregeln A23; `viertel.md`; `architektur.md`; **Lübeck:** Haupthäuser giebelständig, 12–14 m tief, geschlossene Bauweise, Seitenflügel-Regeln ([Bericht 2013](https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1019640.pdf)); Eckhäuser meist traufständig, übrige giebelständig (B-Plan 01.12.04 Beckergrube, [Begründung](https://bekanntmachungen.luebeck.de/b-plaene/d/01-12-04/download/3)); Dielenhaus mit Vorderhaus, Seitenflügel, Querhaus am Grundstücksende ([Denkmalpflege Lübeck 2009](https://www.wandmalerei-luebeck.uni-kiel.de/content/pdf/Energetische_Altstadthaussanierung.pdf)); **Bad Karlshafen:** Blockecken durch größere Eckhäuser betont ([EGHN](https://www.eghn.org/en/gardens/germany/nordhessen/the-baroque-town-of-bad-karlshafen/)) | Lieferung B | `pruef_bau.py` H1–H7 (Lieferung B) |
| SB8 | **Platte:** Riegel bilden offene Höfe (drei bis sechs Riegel um einen grünen Hof); Hochhäuser in Gruppen von drei bis fünf an der Station. | kartenregeln P1, P3, P4; Rostock Südstadt, Stralsund Grünhufe (`bauzettel-karte3.md`); Bild `archiv-1111/23` | `flaechen.py` (Platte), Lieferung B | – |
| SB8b | **Aufgehoben 17.11.2026, 19:33** („Riegelhäuser doch schlechte Idee, lass wie geplant normale Häuser blockweise aufbauen“; Rückfrage: „Blockrand wie Gründerzeit“): Das Bahnhofsviertel bekommt normale Grundstücke im Blockrand mit geschlossenen Häusern der 50er (4–5 Geschosse); Teilung und Häuser nach SB5–SB7. Vorher: ~~**Wohnhof der 50er** (beschlossen 15.11., 16:00, Antwort „2. Ja“):~~ ein Grundstück je Block wie die Platte. Häuser (Lieferung B): vier- bis fünfgeschossige Riegel am Blockrand um einen großen grünen Hof, Lücken an den Ecken für Durchfahrten, an der Hauptstraße ein Eckbau mit Läden im Erdgeschoss. Ersetzt die „Zeilen der 50er“ (Zeile im Abstandsgrün, ohne Vorbild). | **Rostock-Reutershagen I** (1953–1957): Luftbild in `art/vorbilder/reutershagen-1115/`; Eckbau mit Läden im Erdgeschoss laut Deutscher Fotothek ([Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/item/ABYBA76V56DDCSURRYRXESSJ4IPJOC7G)) | `flaechen.py` (NUTZUNGEN Code 34, Teilung „ganz“), Häuser Lieferung B | `pruef_bau.py` (je Block eines) |
| SB9 | **Siedlung der 30er** als eigene Ecke (bis 15.11., 17:06 „der 20er“; umbenannt nach dem Vorbild, Entscheidung „so wie du denkst“). **Grundstücke (beschlossen 15.11., 16:00, Antwort „3. Ja“):** wie die Kleinsiedlung Reutershagen: schmal und tief (1 : 3 bis 1 : 5), rechtwinklig zur Straße, ein kleines Haus je Grundstück mit Vorgarten, dahinter Nutzgarten; 11–20 m breit (eigene Wahl aus dem Verhältnis); als Mitte ein Platz mit Winkelbauten (noch nicht gebaut). **Offen (zweiter Prüfer 2.1, 2.2, 3.3):** Unsere Siedlungsblöcke sind nur etwa 64 m tief. Die Grundstücke werden rund 30 m tief, Median 450 m², Tiefe zu Breite im Median 1,9 statt 1 : 3 bis 1 : 5; eine Siedlerstelle hatte mindestens 600 m². Die Blöcke bleiben so (Entscheidung 17:05, „bleibt so“). | kartenregeln P9 (Hufeisensiedlung); **Kleinsiedlung Rostock-Reutershagen**, Bebauungsplan mit Flurstücken (`art/vorbilder/reutershagen-1115/`); Siedlerstelle „gegebenenfalls auf nur 600 qm“ verkleinert (M. Wolf, Vorstädtische Kleinsiedlung in Gesetz und Praxis, 1932, [PDF](https://delibra.bg.polsl.pl//Content/14488/P-388_1932_39.pdf)); Freital: Kurzarbeiterstellen auf 1 000–1 800 m² ([Mitteilungsblatt des Reichsverbands der Wohnungsfürsorgegesellschaften](https://dlibra.bibliotekaelblaska.pl//Content/62474/PDF/07.pdf), Jahrgang nicht geprüft) | `lage.py` (nutzungsbereiche), `flaechen.py` | – |
| SB10 | **Dichte fällt vom Zentrum;** Läden an Hauptstraßen und Ecken, Industrie an Gleis und Wasser, Speicher am Kai. | kartenregeln A26, A19, A7 | `lage.py`, `flaechen.py` (VIERTEL) | – |
| SB11 | **Sonderflächen** sind feste Flächen in Vorbildgröße, ein Block für sich: Rathaus am Markt, Hauptkirche einen Block vom Markt, Kaserne, Krankenhaus. | Hansestädte (Stralsund Alter Markt mit Rathaus; Rostock Marienkirche); Entscheidungen 15.11., 01:07; Bad Karlshafen: Packhaus (heute Rathaus) leicht vorgezogen in der Mitte der Hafenfront | `lage.py` (sonderflaechen), `netz.py` (Schritt 1b) | `pruef_netz.py` K5c |
| SB12 | **Linien, die man sieht, entstehen aus der Regel,** nicht aus dem Raster der Felder zurückgerechnet (F44). **Sie schließen genau an (16:00):** jedes Ende liegt auf einer anderen Linie, an der Gehwegkante oder am Rand des Baulands (je bis 0,5 m), und jede Grenze zwischen zwei Grundstücken hat eine Linie – Häuser bauen ihre Wände in Lieferung B auf diesen Linien. | Lehre F44 | `teilung.py` (linien, `_anschluss`, `_kette`), `flaechen.py` (grenzen) | `pruef_bau.py` F11, F14, F14b |
| SB13 | *beschlossen 15.11., 13:41 (Bau später):* **Gänge und Höfe in der Altstadt:** schmale Durchgänge durch ein Vorderhaus führen ins Blockinnere zu kleinen Wohnbuden; halböffentlich, später teils mit Tor. | **Lübeck:** im 17. Jh. rund 180 Gänge und Höfe, Zugang durch tunnelartige Gänge in den Vorderhäusern ([Reportage](https://www.touristik-aktuell.de/reportagen/europa/luebeck-marzipan-und-hinterhofidylle/)); Gänge galten als quasi öffentlich, heute oft zugesperrt (Archiv Lübeck, [Stichwortsammlung](https://bekanntmachungen.luebeck.de/dokumente/d/735/inline)); Forschung: Scheftel, Gänge, Buden und Wohnkeller in Lübeck, 1988 | – (noch nicht gebaut) | – |
| SB14 | *beschlossen 15.11., 13:41 (Bau später; für uns: ein kleines Binnenbecken mit Packhaus, Schleuse und Drehbrücke in der Hafenvorstadt):* **Planstadt am Hafenbecken:** rechtwinkliges Raster, symmetrisch um ein Hafenbecken in der Mitte; Häuser zweigeschossig, fünfachsig, aneinandergebaut; Ecken betont; ein Packhaus vorn an der Hafenfront. | **Bad Karlshafen** (1699, Hugenotten): Plan als Einheit mit Rechteckraster und symmetrischer Anlage, Hafenbecken als Mitte ([EGHN](https://www.eghn.org/en/gardens/germany/nordhessen/the-baroque-town-of-bad-karlshafen/)); ähnlich Friedrichstadt (1621, Grachten, gerade Straßen) und Glückstadt (1617, Radialstadt um den Markt, Fleth als Binnenhafen) | – (noch nicht gebaut) | – |
| SB15 | *beschlossen 16.11., 12:42 („1. Ja“; Bau mit `bauzettel-boden-flaechen.md`):* **Straßenraum und Flächen:** Der Straßenraum ist alles zwischen den Grundstücksgrenzen; der Gehweg reicht immer bis an die Grundstücksgrenze. Flächen (Grundstücke, Sonderflächen, Markt, Plätze) sind lückenlose Polygone mit geraden Kanten; der Boden wird aus ihnen gezeichnet, die Felder werden aus ihnen abgeleitet. Ein Keil zwischen gerader Grundstückskante und schräger Bordkante ist Gehweg. | Hamburg, Grundkarte 1 : 5000 und Planrecht Innenstadt (`art/vorbilder/hamburg-1115/`): Flurstücke reichen bis zur Straßenbegrenzungslinie, dazwischen ist Straße – **am Bild noch zu belegen (Probe)** | geplant: `flaechen.py` (Polygone), `welt3.py` (Bodenkarte Fläche) | geplant: N1 Nähte, N2 Kanten, N3 gerade Sonderflächen (Bauzettel) |
| SB16 | *beschlossen 16.11., 21:58 („Lets go“):* **Ordnung vor Dichte.** Jedes Grundstück hat eine einfache Form (Viereck an seiner Straße, an der Ecke Vier- oder Fünfeck, mit Gang Viereck mit Stiel); Seitengrenzen rechtwinklig zur eigenen Straße, Rückgrenze gerade; keine Kerben, keine Stufen unter 2 m, keine Zipfel um die Ecke. Wo die Teilung das nicht schafft, werden Stücke zu **weniger, größeren Grundstücken** zusammengelegt: **ein** Eckgrundstück bis zur Tiefe beider Reihen, **ein** Hof-Grundstück mit Gang hinter den Reihen, bei zu kleinen oder schiefen Blöcken wenige breite Grundstücke um einen Innenhof oder **ein** Grundstück. Breiten nach SB6 an geraden Straßenstücken; zusammengelegte Grundstücke bis 2 × max der Nutzung (eigene Wahl, mit dem Okay angenommen; kein Altstadt-Vorbild). Dazu (21:14): 35 m im Blockrand immer; ~~Sprung der Rückgrenze rund 10 m~~ (entfällt 17.11., 03:04: gerade Rückgrenze in der Blockmitte). **Präzisiert 22:53 („1. Ja 2. Hof-Grundstück“):** normal große Blöcke im Blockrand immer zwei Reihen, gerade Rückgrenze je Reihe, ~~Gegenseite rund 10 m flacher~~ (entfällt 17.11., 03:04), keine Reihe unter 18 m; Ring oder ein Grundstück nur bei messbar zu kleinen oder schiefen Blöcken; Blöcke tiefer als 70 m bekommen hinter den Reihen ein Hof-Grundstück. **Ergänzt 17.11., 02:25 („3.Ja“ auf „Eckgrundstücke kleiner, höchstens zwei normale Breiten?“):** Eckgrundstück je Straßenfront höchstens 2 × max der Nutzung (Altstadt 22 m); eigene Wahl des Projektinhabers, kein Vorbild. | Wunsch des Projektinhabers 21:14 („lieber weniger Häuser mit Innenhof oder anderen logischen Designs als unlogischer Stadtbau“); Hamburg Karolinenviertel (Eckgrundstück etwa 19 × 16 m, Tiefen 33–35 gegen 22–25 m); Hamburg Neustadt, Kohlhöfen (großes Grundstück hinter den Straßengrundstücken); Reutershagen (Wohnhof als ein Grundstück, SB8b) | `geo_teilung.py` (Fassung 2) | `pruef_geo.py` P10, P12 (Ecken je Grundstück), Zahl je Block gezählt |
| SB17 | *Vorschlag 18.11., Probe Kesselhaus (Auftrag 2026-11-18-1705), noch nicht beschlossen:* **Sonderbauten nach Vorbild.** Jeder Sonderbau (Bahnhof, Kesselhaus, Rathaus, Kirche, Museum, Hospital, Flohmarkt, Kaserne, Krankenhaus, Fabrik) bekommt Grundform, Maße, Dach, Schornstein oder Turm, Hof, Mauer und Tor aus seinem Vorbild (± 20 %). **Vorbild ist zuerst, was der Projektinhaber festgelegt hat** (Fotos, Entscheidungen), erst danach eine Netzquelle (F62); was keine Quelle trägt, steht als eigene Wahl im Bauzettel. | Kesselhaus: Fotos und Festlegungen des Projektinhabers (`art/stil/orte/kesselhaus-*`, `entscheidungen.md` 11.–13.11., `architektur.md` Abschnitt 5); Rathaus: Rathaus Trossingen 1904 (Foto des Projektinhabers, `art/vorbilder/sonderbauten-1118/`) | `tools/karte3/sonderbauten.py` | `tools/karte3/pruef_sonder.py` S1–S4 |

## Vorbildstädte (Recherche 15.11.2026, 13:29–13:36)
Was jede Stadt für uns zeigt. Nichts davon ist beschlossen; was in eine Regel geht, steht oben mit SB-Nummer.

**Lübeck (Altstadtinsel, Hanse)**
- Kaufmannshäuser stehen auf schmalen Parzellen giebelständig zur Straße; steile Satteldächer prägen den Straßenraum (B-Plan 01.19.00 Gründungsviertel, [Begründung](https://bekanntmachungen.luebeck.de/b-plaene/d/01-19-00/download/3)).
- Leitlinien für den Neubau des Gründungsviertels:
  - die historische Parzelle als Maßstab;
  - geschlossene Bauweise;
  - Haupthäuser giebelständig, 12–14 m tief;
  - Seitenflügel erst ab 6,50 m Breite, höchstens halbe Grundstücksbreite, höchstens zweigeschossig, mindestens 5 m Abstand zur hinteren Grenze;
  - GRZ 0,65 (Quelle: [Bericht 2013](https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1019640.pdf)).
- Typisches Dielenhaus: Vorderhaus, Seitenflügel und Querhaus am Grundstücksende. Nachbarhäuser oft spiegelbildlich, die Seitenflügel Rücken an Rücken. Brandmauern bis 1,20 m stark. Höfe mit Glintmauern getrennt, Abort im Hof ([Denkmalpflege 2009](https://www.wandmalerei-luebeck.uni-kiel.de/content/pdf/Energetische_Altstadthaussanierung.pdf)).
- Grabung Gründungsviertel: Kloaken an den Grundstücksenden in der Blockmitte ([Schneider 2023](https://journals.ub.uni-heidelberg.de/index.php/apa/article/view/114370/110015)). Das bestätigt die Rückgrenze in der Blockmitte (SB5).
- Gänge und Höfe: Wohnbuden der Ärmeren im Blockinneren, erreichbar durch Gänge in den Vorderhäusern (SB13). Spielidee, nicht beschlossen: Abkürzungen und Verstecke durch die Blöcke.

**Bad Karlshafen (Weser, barocke Planstadt 1699)**
- Gegründet für französische Glaubensflüchtlinge; vom Reißbrett rund um ein Hafenbecken an der Mündung der Diemel in die Weser ([Bautechnik 2017](https://grbv.de/wp-content/uploads/2025/02/2017_12_Bad_Karlshafen_BT.pdf)).
- Das Hafenbecken liegt in der Mitte, die Häuserzeilen streng geometrisch darum ([Hugenottenmuseum](https://museum.de/en/audioguide/446/19/DE/0)).
- Häuser: fünfachsig, zweigeschossig, aus Stein, aneinandergebaut, nur an Tür und Gaube zu unterscheiden. Die Blockecken haben größere Häuser mit Eckquadern und großen Zwerchhäusern. Das Packhaus (1718) steht leicht vorgezogen in der Mitte der Hafenfront. Das Invalidenhaus ist drei Geschosse hoch und hat vier Flügel ([EGHN](https://www.eghn.org/en/gardens/germany/nordhessen/the-baroque-town-of-bad-karlshafen/)).
- Hafen: eine Schleuse zur Weser, seit 1930 ohne schiffbare Verbindung ([Projektsteckbrief Hessen](https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2021-09/projektsteckbrief_-_bad_karlshafen_-_schleuse.pdf)). Inzwischen ist er wieder zur Weser geöffnet; laut Pressemeldungen wurde 2018 gebaut, das Jahr der Fertigstellung ist nicht geprüft. Bis etwa 1930 lag eine Drehbrücke über der Einfahrt ([Bautechnik 2017](https://grbv.de/wp-content/uploads/2025/02/2017_12_Bad_Karlshafen_BT.pdf)). Das Maß des Beckens wurde nicht gefunden; es wird am Luftbild gemessen, sobald eines vorliegt.
- Für uns denkbar, nicht beschlossen: ein kleines Binnenbecken mit Packhaus, Schleuse und Drehbrücke in der Hafenvorstadt.

**Wismar (Hanse, Welterbe)**
- Hafenbecken in Lage und Form erhalten ([Stadtinfo](https://www.wismar.de/media/custom/1800_1170_1.PDF)).
- Die Grube ist ein künstlicher mittelalterlicher Wasserlauf quer durch die Altstadt ([Welterbe-Faltblatt](https://www.wismar-stralsund.de/export/sites/welterbe/publikationen/falter-zwei_staedte-ein_erbe/Welterbe-Faltblatt_DEU.pdf)). Am „Gewölbe“ fließt sie unter einem Fachwerkhaus hindurch in den Alten Hafen.

**Stralsund (Hanse, Welterbe)**
- Dielenhaus und Kemladen (Hinterhaus) als typische Bauform der Hansestädte ([Managementplan 2015](https://www.wismar-stralsund.de/export/sites/welterbe/management/schutz/Managementplan-Altstadt-Stralsund_1.Fortschreibung_2015.pdf)).

**Friedrichstadt (Eider, Planstadt 1621)**
- Von niederländischen Glaubensflüchtlingen gegründet. Grachten mit Bäumen, gerade gepflasterte Straßen, Brücken; Giebelhäuser am Markt ([Pressemitteilung der Stadt](https://www.friedrichstadt.de/fileadmin/Mediendatenbank/PM_Friedrichstadt_Zwischen_Gibeln_und_Grachten.pdf)).

**Glückstadt (Elbe, Planstadt 1617)**
- Polygonale Radialstadt. Vom Markt in der Mitte gehen sieben Radialstraßen, drei unechte Radialstraßen und zwei Ringstraßen ab ([Stadtrundgang](https://glueckstadt-tourismus.de/en/?p=3091)).
- Das Fleth war als Binnenhafen angelegt. Hafen von 1619/20 an der Mündung des Rhin in die Elbe ([KuLaDig](https://www.kuladig.de/Objektansicht/Drucken/KLD-289997)).

## Auswertung der drei Altstadtkarten (15.11.2026, 13:45; Karten in `art/vorbilder/karten-1115/`)
**Maßstab und Genauigkeit:**
- Lübeck: über den 500-m-Balken der Karte (248 Bildpunkte), also 2,0 m je Bildpunkt.
- Wismar: über den Markt, 100 × 100 m ([mvp.de](https://www.mvp.de/wismar/entdecken/historische-plaetze/)), etwa 1,75 m je Bildpunkt.
- Stralsund: über den Alten Markt, 60 × 80 m ([molon.de](https://molon.de/galleries/Germany/Stralsund/Alter/)), etwa 1,35 m je Bildpunkt. Gegenprobe: Der Altstadtumfang ergibt rund 3 km, die ursprüngliche Stadtmauer war 3 100 m lang ([Stadtführer](https://www.wismar-stralsund.de/export/sites/welterbe/publikationen/stadtrundfuehrer-stralsund/Stadtfuehrer-Stralsund.pdf)).
- Die Karten sind vereinfacht, Straßen sind überbreit gezeichnet. Alle Maße gelten deshalb nur auf ±10 m (Lübeck) bzw. ±15 % (Stralsund, Wismar). Gemessen wurde von Mitte zu Mitte der Straßen, nicht am Kataster.

**Größe im Vergleich mit Karte 3 (`lage.json`):**

| | Altstadt etwa | Fläche | Markt |
|---|---|---|---|
| Lübeck | 1,4 × 0,95 km | rund 100 ha | – |
| Wismar | 0,9 × 0,9 km | rund 80 ha | 100 × 100 m, Rathaus an der Nordseite |
| Stralsund | 0,8 × 1,1 km | – | Alter Markt 60 × 80 m mit Rathaus und Nikolaikirche; dazu der Neue Markt mit Marienkirche |
| **Karte 3** | **750 × 540 m** | **35,6 ha** | **60 × 80 m** (wie Stralsund) |

Unsere Altstadt ist ein Drittel bis die Hälfte so groß wie die Vorbilder. Das ist gewollt verdichtet, so wie GTA seine Vorbilder verdichtet (Bildpaare in `archiv-1111`).

**Lübeck: Rippenmuster (Messgitter `luebeck-west-messgitter.png`)**
- **Längsachsen:** Zwei parallele Straßen laufen auf dem Rücken der Insel, Breite Straße und Königstraße, etwa 140 m auseinander.
- **Gruben:** Rechtwinklig dazu laufen die Straßen hinab zum Wasser, auf der Westseite zur Trave rund 200–400 m lang, auf der Ostseite zur Wakenitz rund 400–500 m.
- **Abstand der Gruben,** Mitte zu Mitte:
  - im Gründungsviertel zwischen Mengstraße, Alfstraße, Fischstraße, Braunstraße und Holstenstraße 55–70 m;
  - weiter nördlich (Fischergrube, Beckergrube, Mengstraße) 115–130 m;
  - auf der Ostseite 70–140 m, an einer Stelle rund 230 m.
- **Querstraßen:** Kurze Straßen parallel zum Rücken unterteilen die Blöcke; im Westen alle rund 100 m (Siebente Querstraße, Blocksquerstraße, Fünfhausen), im Osten alle 110–250 m.
- **Blöcke** sind also etwa 100 × 55–130 m groß. Die tiefen Blöcke im Norden haben im Inneren Platz für Gänge und Höfe (SB13).
- **Rand:** Rundum laufen Uferstraßen (An der Untertrave, An der Obertrave, An der Mauer, Wakenitzmauer).
- **Tore:** vier Tore an den Enden der Achsen (Burgtor im Norden, Holstentor im Westen, Mühlentor im Süden, Hüxtertor im Osten); dahinter Brücken und Dämme.
- **Hafen und Grün:**
  - der Hafen am nördlichen Trave-Ufer, Wallhafen und Museumshafen, mit einer Drehbrücke;
  - am Holstentor die Salzspeicher;
  - außerhalb der Wallring als Grünzug.

**Stralsund**
- **Insel:** Die Altstadt ist eine Insel zwischen Strelasund (Hafen im Osten) und den Teichen (Knieperteich, Frankenteich).
- **Dämme und Vorstädte:** Drei Dämme führen zu drei Vorstädten, die nach dem Tor heißen: Kniepervorstadt, Tribseer Vorstadt, Frankenvorstadt.
- **Wall:** Eine Ringstraße (Knieperwall, Frankenwall) läuft innen am grünen Wall mit Bastionen. An den Toren liegen Kreisel.
- **Zwei Märkte**, jeder mit Hauptkirche: Alter Markt im Norden (Rathaus, Nikolaikirche) und Neuer Markt im Süden (Marienkirche). Dazwischen verbindet die Ossenreyerstraße als Fußgängerzone die beiden. Die dritte Hauptkirche (Jakobi) steht in der Mitte.
- **Straßenmuster:** Wie in Lübeck laufen die Straßen rechtwinklig zum Wasser (Fährstraße, Badenstraße, Heilgeiststraße, Langenstraße, Frankenstraße), etwa 70–140 m auseinander. Parallel zum Ufer laufen Mönchstraße, Ossenreyerstraße, Mauerstraße und Wasserstraße.
- **Blockrand:** Die Häuser stehen am Rand, das Innere der Blöcke ist hell, also Hof. Klöster (Johannis-, Katharinenkloster) füllen je einen ganzen Block (SB11).
- **Hafeninsel** vor der Altstadt, mit kleinen Kanälen (Fährkanal, Querkanal, Langenkanal), Speichern, Hansakai, Nordmole mit Marina und Lotsenturm. Die **Hafenbahn** liegt direkt am Kai.

**Wismar**
- **Form und Wall:** Die Altstadt ist fast rund. Im Westen und Süden liegt der Wall als breiter Grüngürtel (Wallgarten). Außen läuft eine Ringstraße auf der alten Wall-Linie (Ulmenstraße, Dahlmannstraße, Dr.-Leber-Straße).
- **Markt in der Mitte:**
  - Rathaus an der Nordseite, Wasserkunst auf dem Platz;
  - die Marienkirche einen Block südwestlich, St. Georgen weiter südwestlich, St. Nikolai im Norden an der Grube;
  - vom Markt gehen Straßen sternförmig zu den Toren ab (Lübsche Straße nach Westen, Altwismarstraße nach Osten, Dankwartstraße und Mecklenburger Straße nach Süden);
  - die Fußgängerzone (Krämerstraße) führt vom Markt weg.
- **Die Grube** quert den Nordteil von Ost nach West und mündet am Ziegenmarkt in den Alten Hafen. Straßen begleiten sie auf beiden Seiten.
- **Hafen außerhalb der Altstadt im Nordwesten,** gemessen und daher nur grob:
  - Alter Hafen etwa 100 m breit und 400 m lang;
  - dazu lange Hafenzungen mit Speichern (Holzhafen, Westhafen, Überseehafen) und das Baumhaus an der Einfahrt.
- **Bahnhof und Vorstädte:**
  - Der Bahnhof liegt direkt vor der Altstadt zwischen Hafen und Mühlenteich; die Gleise laufen am Ostrand entlang.
  - Die Gründerzeit-Vorstädte haben Blockrand mit grünem Innenhof (rosa Ring, grüne Mitte).

**Was die Karten an unseren Regeln bestätigen:**
- SB5, SB7: Blockrand, Hof innen.
- SB11: Rathaus am Markt, Kirche am Markt oder einen Block weiter; Klöster und Kirchen als ganzer Block.
- SB2: Altstadt am Wasser, enges Netz; im Hafenviertel liegen die Gassen dichter (Lübeck 55–70 m).
- SB13: Gänge in tiefen Blöcken.
- Bahnhof vor der Altstadt (wie unser Bahnhofsviertel); Wallanlagen als Grünring (wie unsere Wallanlagen).

**Vorschläge aus den Karten – V1–V4 beschlossen 15.11., 13:52 (Bau später, je mit Bauzettel und Probe), V5 abgelehnt:**
- **V1 Gassen rechtwinklig zum Wasser:** In Lübeck und Stralsund laufen die meisten Altstadtgassen hinab zum Ufer, die Längsstraßen auf dem Rücken. Ausgangswert 15.11., 13:52 (`karte.json`, 86 Straßen der Klassen Gasse, Wohn, Fuß und Sammel in der Altstadt): 56 % der Länge Nord-Süd, also rechtwinklig zum Kai im Süden; 44 % Ost-West; nichts schräg. Ziel und Messung kommen in den Bauzettel.
- **V2 Pfarrkirchen verteilt:**
  - In allen drei Städten hat jedes Viertel der Altstadt seine eigene große Kirche mit Kirchhof: Lübeck 5, Stralsund 3, Wismar 3 und mehr.
  - Wir haben eine Hauptkirche. Vorschlag: eine zweite Kirche am anderen Ende der Altstadt, als Sonderfläche.
- **V3 Hafenbahn:** In Stralsund und Wismar liegen die Gleise direkt am Kai. Vorschlag: ein Gleis vom Güterbahnhof zum Hafen West.
- **V4 Tore und Dämme:** An den Enden der Hauptachsen stehen Tore, über das Wasser führen Dämme oder Brücken, und die Vorstädte heißen nach ihrem Tor. Namen sind Design und werden gefragt.
- ~~**V5 Zweiter Markt**~~ – abgelehnt 15.11., 13:52.

## Auswertung der Katasterkarten (15.11.2026, 13:54; Karten in `art/vorbilder/kataster-1115/`)
Die drei Karten haben keinen Maßstab. Was hier steht, ist am Bild beobachtet und nicht gemessen.

- **Iphofen (Urkataster):**
  - **Form:** Eine ummauerte Kleinstadt, innen eine Ringgasse an der Mauer, außen Wall und Graben als Grüngürtel.
  - **Blöcke** sind unregelmäßige Vierecke. Die Grundstücke sind klein und fast ganz bebaut, mit kleinen Höfen.
  - **Grenzen:** Die Seitengrenzen stehen meist rechtwinklig zur Straße; in schiefen Blöcken werden die Grundstücke zu Trapezen.
  - **Kirche** und große Höfe nehmen je einen eigenen Block ein. Zwei Tore liegen an den Enden der Hauptstraße.
- **Dresden, Altstadt Blatt 21 (Vorstadtrand):**
  - **Grundstücke:** lange, schmale Streifen rechtwinklig zur Straße. Das Haus steht vorn, oft mit einem Seitenflügel an einer Seitengrenze; dahinter liegen Hof und Garten.
  - **Ungleiche Tiefen:** Die Rückgrenze liegt nicht immer genau in der Mitte. Wo ein Block tief ist, reichen die Grundstücke einer Seite weiter hinein.
  - **Spitze Ecken:** Wo zwei Straßen schräg zusammenkommen, gibt es **Keilgrundstücke** in der spitzen Ecke. Auch dort stehen die Seitengrenzen rechtwinklig zur eigenen Straße.
  - **Großflächen:** Große Gärten oder Lagerflächen bleiben als ein Grundstück im Blockinneren.
- **Marktbreit (Urkataster):**
  - **Stadt:** ein Platz mit Kirche in der Mitte, enge Grundstücke an der Straße.
  - **Am Wasser:** Am Bach stehen die Häuser mit dem Rücken zum Wasser in einer Reihe. Außerhalb der Mauer liegen ein Zimmerplatz (Holzlagerplatz) und eine Schiffstation mit Halle.
  - **Vor der Mauer:** Gärten und Felder in langen Streifen.

**Folgen für die nächsten Schritte:**
- **F12** (Seitengrenzen rechtwinklig zur Front ±10°) passt zu allen drei Karten.
- **F13** (keine Dreiecke, keine Ecken unter 30°) muss eine Ausnahme bekommen: Keile und spitze Ecken sind erlaubt, wenn der Block selbst an dieser Stelle eine spitze Ecke hat (Dresden). Ein Keil mitten im Block bleibt ein Fehler.
- **SB5:** Rückgrenze in der Mitte mit Spielraum. Ungleiche Tiefen bis etwa 1 : 2 kommen in echt vor (Dresden), Sterne und Diagonalen nicht.
- **SB7 (Lieferung B):** Seitenflügel entlang einer Seitengrenze, wie in Dresden und Lübeck.
- **SB13:** Die tiefen Blöcke mit Gärten innen passen zu Gängen und Höfen.
- **Wallanlagen:** Eine Ringgasse innen an der Mauer gibt es in Iphofen und Lübeck (An der Mauer). Sie gehört in den Bauzettel zu V4.

## Auswertung der Hamburger Karten (15.11.2026, 14:35; Karten in `art/vorbilder/hamburg-1115/`, Messbilder in `art/vorbilder/messung-hamburg-1115/`)
**Maßstab und Genauigkeit:**
- **Grundkarte 1:5000 (St. Pauli, 2007):** 0,579 m je Bildpunkt. Zwei unabhängige Wege geben dasselbe: der Maßstabsbalken (500 m = 864 Bildpunkte, Teilstriche alle 50 m) und das Gauß-Krüger-Gitter am Rand (200 m = 346 Bildpunkte). Die Karte zeigt Flurstücksgrenzen; gemessen wurde mit Gitter (5 und 10 m), Genauigkeit etwa ±2 m.
- **Stadtplan um 1915:** etwa 1,3 m je Bildpunkt (±10 %), über zwei Punkte, die auf beiden Karten liegen: Hochbahnhof Feldstraße und Musikhalle (Laeiszhalle), 857 m auseinander. Gegenprobe Feldstraße – Millerntor rund 620 m. Straßen sind überbreit gezeichnet.
- **Planrecht Innenstadt (XPlanung):** etwa 4,1 m je Bildpunkt (±5 %), über die Fläche der Binnenalster (18 ha, [hamburg-magazin.de](https://www.hamburg-magazin.de/artikel/alster-hamburg)). Anteile wurden über die Planfarben gezählt (±5 Prozentpunkte).
- **Bebauungsplan Jenfeld 23:** etwa 0,9 m je Bildpunkt (±25 %), über die Fläche des Gebiets (35 ha ehemalige Lettow-Vorbeck-Kaserne, [hamburg.de](https://www.hamburg.de/politik-und-verwaltung/bezirke/wandsbek/themen/planen-bauen-wohnen/stadt-und-landschaftsplanung/entwicklung-jenfelder-au-76352)); der Plan ist unten abgeschnitten, deshalb nur grob.
- **Baustufenplan Rahlstedt:** kein Maßstab, nur Verhältnisse.

**Grundkarte – Karolinenviertel (Gründerzeit-Arbeiterviertel um 1870–1890), gemessen:**
- **Block Turnerstraße/Glashüttenstraße zwischen Marktstraße und Mathildenstraße:** 98 × 61 m (Grundstücksgrenze zu Grundstücksgrenze); die Nachbarblöcke 140 × 50–55 m und 95 × 50 m. Kurze Seite also **50–61 m netto**, lange 95–140 m.
- **Grundstücksbreiten an der Straße:** 8–17 m, meist 10–14 m (Marktstraße 7 Grundstücke auf 95 m, Mathildenstraße 8 auf 100 m). **Die Breiten sind ungleich**, auch im selben Block; kein Block hat lauter gleich breite Grundstücke.
- **Tiefe:** Die Rückgrenze liegt etwa in der Mitte, aber nicht gerade: Die Grundstücke an der Marktstraße reichen 33–35 m tief, die an der Mathildenstraße 22–25 m (etwa 1 : 0,7, wie Dresden). Die Rückgrenze springt von Grundstück zu Grundstück um einige Meter.
- **Blockrand rundum:** Auch die kurze Seite (61 m an der Turnerstraße) trägt außer den beiden Eckgrundstücken ein eigenes Grundstück, das zur Querstraße zeigt (Nr. 16, rund 25 m Front). Größere, fast quadratische Blöcke (Laeiszstraße/Grabenstraße, etwa 130 × 140 m) haben auf allen vier Seiten Grundstücke.
- **Schiefe Straße:** Die Turnerstraße läuft etwa 15° schräg zum Raster. Die Grundstücke an ihr stehen rechtwinklig zur Turnerstraße, nicht zum Block; dadurch werden die Grundstücke an den Ecken zu Trapezen.
- **Bebauung:** Vorderhaus an der Straße, dazu Seiten- und Hinterflügel; die Höfe sind klein, viele Grundstücke fast ganz überbaut.
- **Straßenbreiten (Grenze zu Grenze):** Marktstraße, Ölmühle, Mathildenstraße, Turnerstraße 10–12 m; Feldstraße rund 25 m.

**Grundkarte – Neustadt (barocke Stadterweiterung, nach dem Krieg teils neu bebaut), gemessen:**
- **Gänge:** Breiter Gang, Kornträgergang, Bäckerbreitergang sind öffentliche Gassen von 6–8 m Breite, etwa 70 m auseinander. Das sind die Reste des Gängeviertels.
- **Blöcke:** Zwischen Neustädter Straße und Rademachergang etwa 100–110 × 140 m. Das Innere ist heute oft Schulhof, Spielplatz oder Parkplatz (Wiederaufbau mit großen Schulbauten).
- **Grundstücke an den alten Straßen:** 6–12 m breit (Poolstraße, Neustädter Straße).
- **Durchbruchstraße:** Die Kaiser-Wilhelm-Straße (um 1890) schneidet schräg (etwa 35°) durch das alte Raster. An ihr entstehen **Keile und Restflächen**: dreieckige Eckgrundstücke, kleine Plätze, Parkplätze, Grün. Die Seitengrenzen der Keile stehen rechtwinklig zur jeweils eigenen Straße.
- **Straßenbreiten:** Gänge 6–8 m, Neustädter Straße etwa 12 m, Kaiser-Wilhelm-Straße etwa 20 m, Holstenwall 30 m und mehr.

**Grundkarte und Plan 1915 – Wallanlagen und Heiligengeistfeld:**
- Die Wallanlagen liegen als Grünzug von 200–300 m Breite zwischen Glacischaussee (außen) und Holstenwall (innen), mit dem Wallgraben als Wasser. Auf dem alten Wall stehen große Einzelbauten, je auf einem eigenen Block: Ziviljustizgebäude und Strafjustizgebäude am Sievekingplatz, Untersuchungshaftanstalt, Musikhalle (Laeiszhalle), dazu Museen. Die Ringstraße läuft innen am Wall.
- Das Heiligengeistfeld ist ein offenes Feld von rund 350 × 550 m vor dem Wall (1915: Zentralviehmarkt, Panorama; 2007: Sportplätze, Stadion, Parkplatz).
- Verhältnis zur Stadtgröße: Hamburgs Wall ist etwa ein Achtel so breit wie die Altstadt samt Neustadt (rund 2 km). Unsere Wallanlagen sind 55–115 m breit, Median 66 m (gemessen über das Gerippe der Fläche, bei dieser Auswertung), bei 650–750 m Altstadt also etwa ein Zehntel. Das passt im Verhältnis.

**Plan 1915 – Hafenrand und St. Pauli Süd, gemessen (±10 %):**
- **Landungsbrücken:** Schwimmanleger von 250–300 m Länge, davor die Hafenstraße 30–60 m hinter der Kaikante.
- **St. Pauli Süd:** Parallelstraßen zwischen Reeperbahn und Hafenstraße (Kastanienallee, Hopfenstraße, Erichstraße, Bernhardstraße) etwa 90–110 m auseinander; Querstraßen hinab zum Hafen (Davidstraße u. a.) 150–250 m auseinander.
- **Hafen-Neustadt** (zwischen Michaeliskirche und Baumwall): das dichteste Netz auf dem Plan, Straßen 50–80 m auseinander, enge Höfe und Gänge.
- **Kirchen und Tore:** Michaeliskirche mit Kirchhof auf einem eigenen Block von etwa 100 × 80 m (0,8 ha). Die Torstraßen tragen den Namen ihres Tors (Millerntor, Holstentor, Dammtor), die Wege hinaus heißen Damm (Millerntordamm, Dammtordamm); davor die Vorstadt St. Pauli.
- **Zollgrenze:** Eine rote Linie trennt den Freihafen (Schwimmdocks, Werften, Steinwerder) vom Stadthafen.

**Planrecht Innenstadt (XPlanung), gezählt:**
- Im Kern zwischen Binnenalster und Hafenrand: Kerngebiet und Mischgebiet rund 50 %, Straßen 17,5 %, dazu Plätze und Fußwege rund 6 %, Grenzlinien rund 7 %. Verkehr und Plätze zusammen also **etwa 25–30 %**. Gemeinbedarf (Schulen, Behörden, Kirchen) **rund 6 %**, verteilt als einzelne ganze Blöcke. Grün im Kern unter 1 %; das Grün liegt im Wallring.
- Am Ostrand trennt das Bahngelände (lila) die Innenstadt von den Vorstädten.

**Baustufenplan Rahlstedt (Verhältnisse):**
- Geschlossene Bauweise und zwei Geschosse (G2g, M2o) nur am Bahnhof. Nach außen folgen W2o und dann W1o, also Wohnen mit zwei bzw. einem Geschoss in offener Bauweise. Die Dichte fällt also vom Bahnhof nach außen (SB10).
- **Grundstücke:** lange Streifen rechtwinklig zur Straße, zwei Reihen je Block, etwa 4- bis 5-mal so tief wie breit.
- **Sonderflächen:** Kaserne, Schulen und Sportplätze liegen je als ein großer Block am Rand der Bebauung.

**Bebauungsplan Jenfeld 23:** heutiger Städtebau (Planstraßen, Reihenhäuser WR g, Baufelder mit GRZ 0,7). Für uns zählt nur eines: Eine Kaserne der 1930er am Stadtrand hatte **35 ha** Fläche; unsere ehemalige Kaserne (Kaiserzeit, in der Stadt) hat 7 ha. Ob innerstädtische Kasernen der Kaiserzeit kleiner waren, ist **nicht geprüft**.

**Was die Karten an unseren Regeln bestätigen:**
- SB5: zwei Hausreihen, Rückgrenze etwa in der Mitte; Seitengrenzen rechtwinklig zur **eigenen** Straße, an schiefen Straßen Trapeze.
- SB4 und die Ausnahme in Prüfung F13: Keile und Restflächen entstehen dort, wo eine schräge Straße das Raster schneidet (Kaiser-Wilhelm-Straße).
- SB6: Altstadt- und Gangbreiten 6–12 m; Hafenvorstadt 10–22 m passt zu den Breiten im Karolinenviertel (10–14 m).
- SB11: Gemeinbedarf als ganze Blöcke, etwa 6 % des Kerns (Karte 3: Sonderflächen der Altstadt 2,3 ha von 35,7 ha = 6,3 %); Großbauten auf dem Wallring.
- SB13: In Hamburg waren die Gänge öffentliche Gassen von 6–8 m Breite, nicht nur Durchgänge durch Vorderhäuser.
- Straßenbreiten von Karte 3 (Gasse 7 m, Wohnstraße 11 m, Hauptstraße 20–24 m im Band) passen zu Gängen, Wohnstraßen und Feldstraße.
- Verkehrsanteil der Altstadt von Karte 3: 27,4 % (`mess_anteile.py`), wie im Hamburger Kern (25–30 %).
- V4: Tore, Torstraßen und Dämme tragen denselben Namen.

**Was die Karten an unseren Schritten in Frage stellen:** steht mit Messwerten und Vorschlägen in `docs/plan/nachpruefung-1115.md` (N1–N6).

## Auswertung Reutershagen (15.11.2026, 15:53; Bilder in `art/vorbilder/reutershagen-1115/`)
Keines der Bilder hat einen lesbaren Maßstab. Was hier steht, sind Verhältnisse und Beobachtungen, **nicht gemessen in Metern**.
- **Drei Schichten in einem Stadtteil** (Straßenkarte und Stadtplan 1938):
  - die **Kleinsiedlung der 30er** im Westen mit langen, schmalen Grundstücken;
  - das **Komponistenviertel** (Stadtplan 1938) mit langen Blöcken zwischen parallelen Wohnstraßen und Zeilen;
  - in der Mitte die **Wohnblöcke der 50er** (Reutershagen I, 1953–1957) in einem Raster fast rechteckiger Blöcke.
  - Dazu Kleingärten in schmalen Streifen an Bahn und Rand, der Güterbahnhof nebenan.
- **Kleinsiedlung, Bebauungsplan mit Flurstücken** (das erste Vorbild mit Grenzen für SB9):
  - Grundstücke rechtwinklig zur Straße, schmal und tief, etwa 1 : 3 bis 1 : 5 (Breite zu Tiefe).
  - Ein kleines Haus je Grundstück, vorn mit Vorgarten; hinten der große Nutzgarten.
  - An der gebogenen Straße stehen die Grenzen fächerförmig, aber immer rechtwinklig zur Straße (wie SB5, N3).
  - In der Mitte ein Platz mit Winkelbauten (Druwappelplatz): die „große Form als Mitte“ aus kartenregeln P9.
- **Wohnblöcke der 50er (Luftbild):**
  - Vier- bis fünfgeschossige Riegel stehen am Rand des Blocks und umschließen einen großen grünen Hof mit Bäumen und Parkplätzen. An den Ecken bleiben Lücken für Durchfahrten.
  - An der Hauptstraße steht ein Eckbau mit Turm; dort sind Läden im Erdgeschoss (laut Deutscher Fotothek ein fünfgeschossiger Wohnungsbau von 1953–1957 mit Läden im Erdgeschoss, Ernst-Thälmann-Straße 25–27, [Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/item/ABYBA76V56DDCSURRYRXESSJ4IPJOC7G)).
  - Das ist **ein aufgelockerter Blockrand um einen Wohnhof**, keine Zeile im Abstandsgrün.
- **Zeilenbau (Foto):** Gleiche drei- bis viergeschossige Zeilen stehen mit dem Giebel zur Straße in einer Reihe, dazwischen Grün. Das passt zum Komponistenviertel (30er), nicht zu den 50er-Blöcken.
- **Folgen, zur Entscheidung (N6):**
  - Unsere „Zeilen der 50er“ (Bahnhofsviertel, Wiederaufbau) passen nach diesem Vorbild besser als **Wohnhof**: ein Grundstück je Block, wie die Platte (Teilung „ganz“). Die Häuser kommen in Lieferung B als Riegel am Blockrand mit Ecklücken, mit Eckbau und Läden an der Hauptstraße.
  - Die heutige Regel „Zeile parallel zur Straße, 8 m Abstandsgrün“ (Bauzettel 4+5) hat dafür kein Vorbild.
  - Für die **Siedlung der 20er** (SB9) gibt es jetzt mit der Kleinsiedlung ein Vorbild mit Grenzen: schmale, tiefe Gartengrundstücke und ein Platz mit Winkelbauten als Mitte.

## Suche im Netz: Wohnhof der 50er und Altstadt-Ecken (15.11.2026, 17:16; Auftrag 17:06)
Kein Plan mit Maßstab gefunden; Texte mit Zahlen (Liste mit Links in `art/vorbilder/LIESMICH.md`, Abschnitt „Suche 17:06“).
- **Wohnhof der 50er (SB8b):** Die Wohnanlage Windmühlenstraße in Leipzig (1952–1954) steht laut Denkmalliste auf sechs Flurstücken für die Hausnummern 2–20, gebaut als Blöcke mit je zwei Eingängen. **Folge, zur Entscheidung:** ein Grundstück je Wohnblock (Riegel) statt je Block. Das passt auch zu den kaufbaren Häusern (kartenregeln K15): Ein einzelner Riegel ließe sich kaufen. Heute: ein Grundstück je Block (Entscheidung 16:00).
- **Altstadt an der Querstraße (SB5, SB7, N1):** In Lübeck (Große Petersgrube, Depenau) stehen an der Querstraße traufständige Häuser von 8 m Tiefe; das Eckhaus ist zu beiden Straßen traufständig; an der Hauptgasse stehen giebelständige Vorderhäuser 6–11 m breit und 15–19 m tief mit Seitenflügeln und Höfen. Grundstückstiefen nennt die Quelle nicht. **Folge:** Ein flaches Haus an der Querstraße ist belegt; wie tief das Grundstück dahinter ist, nicht. Die Kopfzone bleibt bei 20 m, bis N1 gebaut wird.
- **Gründungsviertel Lübeck:** 38 Parzellen in zwei Blöcken auf rund 10 000 m², Breiten 5–12 m. Bestätigt SB6 (Altstadt 6–11 m) und die Größe unserer Altstadtgrundstücke (Median 153 m², etwas kleiner).

## L-förmige Blöcke und Blöcke ohne zwei lange Fronten (15.11.2026, 20:28; Auftrag 20:27 – **beschlossen 16.11.2026, 19:04, „2. Ja“**)
**Anlass:** Befund Bild 5 (Meldung 20:21, rotes Oval): In drei Altstadtblöcken schneidet die Teilung neun Streifen von 61–102 m Länge und 9–13 m Breite, weil `teilung.teile` nur Blöcke mit zwei langen Fronten kennt (`befunde-1115-2007.md`, „Ursachen, nachgewiesen“). Die L-Form entsteht dort, wo das Netz eine Sonderfläche (Museum, Flohmarkt) mit Straßen aus einem Block herausgeschnitten hat.
**Gesucht:** ein echter L-Block mit Flurstücken. In den eigenen Vorbildkarten (Hamburg Grundkarte 1:5000, Iphofen, Dresden, Marktbreit) gibt es keinen reinen L-Block mit Straßen auf allen Seiten; die drei Katasterbilder sind zu klein zum Messen. Im Netz nichts mit Maßstab gefunden.
**Nächstes Vorbild – gemessen** (Hamburg, Grundkarte 1:5000, Neustadt, Blöcke Kurze Straße / Kohlhöfen / Jan-Valkenburg-Straße / Markusstraße; Messbild `art/vorbilder/messung-hamburg-1115/grundkarte-neustadt-kohlhoefen-10m.png`, Gitter 10 m, ± 3 m): Blöcke, die nicht aus zwei Reihen bestehen (eine Schule und ein Spielplatz nehmen einen Teil ein):
- Jede Straßenseite hat **eigene Grundstücke, rechtwinklig zu ihrer Straße**: an der Jan-Valkenburg-Straße 19–25 m tief, an den Kohlhöfen 12–23 m tief.
- An der Ecke zweier Straßen ein Eckgrundstück (Kurze Straße / Kohlhöfen, Nr. 28).
- **Was hinter den Straßengrundstücken übrig bleibt, ist ein großes Grundstück** (Spielplatz etwa 58 × 62 m, Parkplatz etwa 40 × 73 m) – **keine langen Streifen**.
- Einschränkung: Die Karte zeigt den Stand 2007 nach dem Wiederaufbau; die großen Grundstücke innen sind dort öffentliche Nutzungen. Für die Altstadt 1996 hieße das: Hof, Garten, Werkstatt oder Lager als ein Grundstück.
**Vorschlag einer Regel (SB5-Zusatz):** (a) Jede Straßenseite eines Blocks bekommt Grundstücke rechtwinklig zu ihr, bis zur üblichen Tiefe der Nutzung (Altstadt 18–30 m, Vorbild Lübeck/Hamburg); (b) ein L-Block wird dafür an der Innenecke in zwei Rechtecke zerlegt, jedes mit eigener Richtung und, wo es zwei Straßen hat, zwei Reihen; (c) bleibt innen etwas übrig, das keine Straße hat, wird es **ein** Grundstück (Hof/Werkstatt) oder den Nachbarn zugeschlagen, bis es so tief wie die Nachbarn ist; (d) kein Grundstück länger als die doppelte übliche Tiefe der Nutzung (Prüfung: Streifen ≥ 60 m und ≥ 5 × so lang wie breit = 0; heute 9).

## SB16 – Ordnung vor Dichte (Vorschlag 16.11.2026, 21:15, Auftrag 2026-11-16-2114; **beschlossen 21:58, „Lets go“**, mit (c); Kurzfassung in der Tabelle oben)
**Anlass:** Wunsch des Projektinhabers 21:14 („lieber weniger Häuser mit Innenhof oder anderen logischen Designs als unlogischer Stadtbau“) zur Probe L2, Befund 1 (Blöcke um 1330/1515 und 1415/1530).
**Regel (Vorschlag):**
- (a) Jedes Grundstück hat eine einfache Form: ein Viereck an seiner Straße, an der Ecke ein Fünfeck, mit Gang zum Hof ein Viereck mit Stiel. Seitengrenzen rechtwinklig zur eigenen Straße, Rückgrenze gerade. Keine Kerben, keine Stufen unter 2 m, keine Zipfel um die Ecke.
- (b) Wo die Teilung das nicht schafft, werden Stücke zu **weniger, größeren Grundstücken** zusammengelegt statt geflickt:
  - an der Ecke zweier Reihen **ein** Eckgrundstück bis zur Tiefe beider Reihen (Hamburg, Karolinenviertel: Eckgrundstück etwa 19 × 16 m);
  - hinter den Reihen **ein** Hof-Grundstück mit Gang (Hamburg Neustadt, Kohlhöfen; SB13);
  - ist ein Block zu klein oder zu schief für Reihen an allen Seiten, bekommt er wenige breite Grundstücke rund um **einen Innenhof** (Blockrand rundum, N4) oder bleibt **ein** Grundstück (wie der Wohnhof der 50er, SB8b).
- (c) Die Breiten nach SB6 gelten weiter an geraden Straßenstücken; zusammengelegte Grundstücke dürfen bis zu doppelt so breit sein wie max der Nutzung (eigene Wahl, zum Okay).
**Messung:** P10 Stufen und spitze Winkel = 0; Ecken je Grundstück (Knick ab 20°) höchstens 5, mit Gang 7; Zahl der Grundstücke je Block nur gezählt (darf sinken).
**Grenze:** Ein Vorbild für „Grundstück doppelt so breit“ in der Altstadt habe ich nicht; Hamburg zeigt große Eck- und Hofgrundstücke nur in Gründerzeit und Neustadt.
