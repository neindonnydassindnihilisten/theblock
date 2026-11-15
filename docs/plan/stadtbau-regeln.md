# THE BLOCK – Stadtbau-Regeln für Karte 3 (Fassung 4, 15.11.2026, 13:54)

**Eine Seite für alles, was Formen bestimmt:** Viertel, Straßen, Blöcke, Grundstücke, Häuser. Jede Regel hat eine Nummer (SB…), ein Vorbild und ihren Ort im Code.
Jede Bauregel im Generator nennt im Kopf ihre SB-Nummern (`# Vorbild: SB…`); die Abnahme prüft das (`tools/regelcheck.py vorbild`). Eine Regel ohne Vorbild wird nicht gebaut (F45).
Vorbildbilder gehören nach `art/vorbilder/` und neben jedes Probebild („Sieht das in echt so aus?“ als Vergleich, nicht als Eindruck). Stand der Bilder: `art/vorbilder/LIESMICH.md`.
Fassung 2: Vorbildstädte Lübeck, Bad Karlshafen, Wismar, Stralsund, Friedrichstadt und Glückstadt (Abschnitt unten). Fassung 3: SB13, SB14 und die traufständigen Eckhäuser **beschlossen 15.11., 13:41** („Zu deinen Vorschlägen: Ja“); Auswertung der Altstadtkarten Lübeck, Stralsund und Wismar (letzter Abschnitt) mit Vorschlägen V1–V5: **V1–V4 beschlossen 15.11., 13:52, V5 abgelehnt** („1. Ja 2. ja 3. ja 4. Ja 5. ne“). Fassung 4: Katasterkarten Iphofen, Dresden, Marktbreit (letzter Abschnitt).

| Nr. | Regel | Vorbild (Quelle) | Im Code | Prüfung |
|---|---|---|---|---|
| SB1 | **Viertelgrenzen** laufen auf Hauptstraße, Wasser, Bahn oder Grün, nie durch einen Block. | kartenregeln A1 (Spreebogen, Manhattan) | `lage.py` (Viertel) | `pruef_bau.py` F7, F10 |
| SB2 | **Altstadt:** Raster parallel zum Hafen, Gassen 40–70 m auseinander, Markt etwa 60 × 80 m mit Rathaus; krumm und eng am Wasser. | Rostock, Stralsund, Wismar (`bauzettel-karte3.md` Quellen); kartenregeln A6; Bild `archiv-1111/21` (Altstadt am Hafen) | `netz.py` (MUSTER Altstadt) | `pruef_netz.py` |
| SB3 | **Vorstädte:** Blöcke länglich, 1 : 2 bis 1 : 3,5; Altbau-Block etwa 60 × 125 m. | kartenregeln A4 (Manhattan, Hamburg); Wiener Gründerzeitblock 120 × 60 m ([Tabelle](https://nachhaltigwirtschaften.at/resources/sdz_pdf/Tabellenblatt_AP2.pdf)); Bilder `archiv-1111/12–20` | `netz.py` (MUSTER) | `pruef_netz.py` K5 |
| SB4 | **Schiefe Blöcke:** Vierecke mit ungleichen Winkeln; wo eine Schräge auf das Raster trifft, entsteht ein Platz oder Grün. | kartenregeln A24, A5 (Hamburg) | `netz.py` | `pruef_netz.py` |
| SB5 | **Grundstücke:** zwei Hausreihen je Block, Rückgrenze gerade in der Blockmitte; Seitengrenzen gerade und rechtwinklig zur Front; Eckgrundstücke liegen an zwei Straßen; schiefe Blöcke ergeben Trapeze. Keine Diagonalen, keine Sterne. | kartenregeln A23; Greifswald, Denkmalbereich: Parzellen „längsrechteckig“, „in Hausbreite“, „von der Straße in das Blockinnere“ ([Burgstraße](https://www.greifswald.de/de/.galleries/Amt-60-Stadtbauamt/Baurecht/Denkmalbereichsverordnungen/Verordnung-ueber-den-Denkmalbereich-Greifswald-Burgstrasse-10-23-Baustrasse-21.pdf)); **Lübeck, Gründungsviertel:** Grenzmauer (Glindmauer) zwischen gegenüberliegenden Grundstücken auf der gemeinsamen Rückgrenze, in Ost-West-Richtung zwischen zwei Parallelstraßen ([Grundstücksangebot](https://bekanntmachungen.luebeck.de/bekanntmachungen/6453/download/1)) | `teilung.py` | `pruef_bau.py` F12, F13 (mit Lieferung A, Nachbau) |
| SB6 | **Grundstücksbreiten:** Altstadt 6–11 m; Gründerzeit 12–26 m (Beispiel 18 × 45 m); Zeilen 30–70 m; Gewerbe 35–90 m; Hafen 50–130 m; Speicher 18–40 m. | Wolgast, Altstadtsatzung: Abschnitte 6–15 m ([Satzung](https://www.wolgast.de/fileadmin/Dateien/Buergerservice/Ortsrecht/Stadt%20Wolgast/FD%20Bauen/Gestaltungssatzung%20f%C3%BCr%20die%20historische%20Altstadt%20von%20Wolgast.pdf)); Magdeburg, Gründerzeit 18 × 45 m ([Heft](https://magdeburg.de/media/custom/698_5221_1.PDF)); **Lübeck, Gründungsviertel:** 44 mittelalterliche Grundstücke auf rund 9 000 m² (im Mittel rund 200 m², eigene Rechnung) ([Gläser, ICOMOS-Heft](https://journals.ub.uni-heidelberg.de/index.php/icomoshefte/article/view/19767/13564)); Seitenflügel erst ab 6,50 m Grundstücksbreite, also gibt es schmalere ([Bericht 2013](https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1019640.pdf)) | `flaechen.py` (NUTZUNGEN) | `pruef_bau.py` F4, F8, F9 |
| SB7 | **Häuser im Blockrand:** an der Front, 12–16 m tief, Lücken 2–6 % der Grundstücke; Geschosse je Viertel (Altbau 3–6, Gründerzeit 4–5, 50er 3–5, Platte 5–6 und 10–11). **Altstadt:** Haupthaus giebelständig, geschlossen; **Eckhäuser traufständig** und größer (beschlossen 15.11., 13:41); Seitenflügel höchstens halb so breit wie das Grundstück und mindestens 5 m vor der Rückgrenze; dahinter Hof. | kartenregeln A23; `viertel.md`; `architektur.md`; **Lübeck:** Haupthäuser giebelständig, 12–14 m tief, geschlossene Bauweise, Seitenflügel-Regeln ([Bericht 2013](https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1019640.pdf)); Eckhäuser meist traufständig, übrige giebelständig (B-Plan 01.12.04 Beckergrube, [Begründung](https://bekanntmachungen.luebeck.de/b-plaene/d/01-12-04/download/3)); Dielenhaus mit Vorderhaus, Seitenflügel, Querhaus am Grundstücksende ([Denkmalpflege Lübeck 2009](https://www.wandmalerei-luebeck.uni-kiel.de/content/pdf/Energetische_Altstadthaussanierung.pdf)); **Bad Karlshafen:** Blockecken durch größere Eckhäuser betont ([EGHN](https://www.eghn.org/en/gardens/germany/nordhessen/the-baroque-town-of-bad-karlshafen/)) | Lieferung B | `pruef_bau.py` H1–H7 (Lieferung B) |
| SB8 | **Platte:** Riegel bilden offene Höfe (drei bis sechs Riegel um einen grünen Hof); Hochhäuser in Gruppen von drei bis fünf an der Station. | kartenregeln P1, P3, P4; Rostock Südstadt, Stralsund Grünhufe (`bauzettel-karte3.md`); Bild `archiv-1111/23` | `flaechen.py` (Platte), Lieferung B | – |
| SB9 | **Siedlung der 20er** als eigene Ecke: niedrige Zeilen, Mietergärten. | kartenregeln P9 (Hufeisensiedlung) | `lage.py` (nutzungsbereiche), `flaechen.py` | – |
| SB10 | **Dichte fällt vom Zentrum;** Läden an Hauptstraßen und Ecken, Industrie an Gleis und Wasser, Speicher am Kai. | kartenregeln A26, A19, A7 | `lage.py`, `flaechen.py` (VIERTEL) | – |
| SB11 | **Sonderflächen** sind feste Flächen in Vorbildgröße, ein Block für sich: Rathaus am Markt, Hauptkirche einen Block vom Markt, Kaserne, Krankenhaus. | Hansestädte (Stralsund Alter Markt mit Rathaus; Rostock Marienkirche); Entscheidungen 15.11., 01:07; Bad Karlshafen: Packhaus (heute Rathaus) leicht vorgezogen in der Mitte der Hafenfront | `lage.py` (sonderflaechen), `netz.py` (Schritt 1b) | `pruef_netz.py` K5c |
| SB12 | **Linien, die man sieht, entstehen aus der Regel,** nicht aus dem Raster der Felder zurückgerechnet (F44). | Lehre F44 | `teilung.py` (linien), `flaechen.py` (grenzen) | `pruef_bau.py` F11 |
| SB13 | *beschlossen 15.11., 13:41 (Bau später):* **Gänge und Höfe in der Altstadt:** schmale Durchgänge durch ein Vorderhaus führen ins Blockinnere zu kleinen Wohnbuden; halböffentlich, später teils mit Tor. | **Lübeck:** im 17. Jh. rund 180 Gänge und Höfe, Zugang durch tunnelartige Gänge in den Vorderhäusern ([Reportage](https://www.touristik-aktuell.de/reportagen/europa/luebeck-marzipan-und-hinterhofidylle/)); Gänge galten als quasi öffentlich, heute oft zugesperrt (Archiv Lübeck, [Stichwortsammlung](https://bekanntmachungen.luebeck.de/dokumente/d/735/inline)); Forschung: Scheftel, Gänge, Buden und Wohnkeller in Lübeck, 1988 | – (noch nicht gebaut) | – |
| SB14 | *beschlossen 15.11., 13:41 (Bau später; für uns: ein kleines Binnenbecken mit Packhaus, Schleuse und Drehbrücke in der Hafenvorstadt):* **Planstadt am Hafenbecken:** rechtwinkliges Raster, symmetrisch um ein Hafenbecken in der Mitte; Häuser zweigeschossig, fünfachsig, aneinandergebaut; Ecken betont; ein Packhaus vorn an der Hafenfront. | **Bad Karlshafen** (1699, Hugenotten): Plan als Einheit mit Rechteckraster und symmetrischer Anlage, Hafenbecken als Mitte ([EGHN](https://www.eghn.org/en/gardens/germany/nordhessen/the-baroque-town-of-bad-karlshafen/)); ähnlich Friedrichstadt (1621, Grachten, gerade Straßen) und Glückstadt (1617, Radialstadt um den Markt, Fleth als Binnenhafen) | – (noch nicht gebaut) | – |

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
