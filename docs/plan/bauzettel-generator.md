# THE BLOCK – Bauzettel B: Generator setzt die Höhen (Entwurf 1, 14.11.2026, 02:57)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Generator setzt die Höhen (Karte 2, 14.11.). Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

> **Zurückgebaut am 14.11.2026, 10:17** (Beschwerde 10:01, Fehler F37). Ersetzt durch `bauzettel-gelaende-flach.md`. Dieser Zettel bleibt als Erfahrung.

**Stand: zum Okay. Gebaut ist nichts davon.**

Auftrag: „Erst Bauzettel B, die Stadt muss mal stehen“ (02:45), „Los, Änderungen sind recht“ (02:55).
Entscheidungen, auf denen er steht: 23:15 (erst Generator umbauen), 01:52 (H3 gilt, Kai nach Studie, Treppen und Ballfänge hierher), 02:14 bis 02:45 (Klettern, Grenzen, Fallen).

## 1. Worum es geht

Heute entsteht die Höhe als durchgehendes Gefälle vom Strom zur Platte. Danach korrigieren Werkzeuge der Welt an vielen Stellen nach: Hofebenen, Platzebenen, Hinterfüllung am Ufer, Kantenregeln. Das sind Flicken.

Neu: **Der Kartengenerator setzt die Höhen selbst richtig.** Die Stadt liegt auf wenigen Ebenen mit klaren Stufen dazwischen. Jede Stufe ist ein Bauwerk mit Art und Höhe: Rampe, Treppe, Stützmauer, Böschung oder Hanghaus. Die Welt liest nur noch, was die Karte sagt.

## 2. Ausgangswerte (gemessen 14.11., 02:57, Karte Entwurf 16)

| Was | Wert heute |
|---|---|
| Wegknoten der Straßen (3.470), Höhe | 1,7 bis 37,1 m, gleichmäßig verteilt von 0 bis 20 m, dann Platte bei 32 bis 37 m |
| Wegknoten, die schon auf einer der vorgeschlagenen Ebenen liegen (±0,5 m) | 30 % |
| Straßenstücke unter 1 % Steigung | 58 % |
| Häuser mit Höhenunterschied unter dem Haus 0,6 bis 3 m | 444 von 1.296 |
| Häuser über 3 m (H3 verletzt) | 13 |
| Sturzkarte A (Sturz über 1 m auf Straße) | 1 |
| Sturzkarte B (Stufe auf Straße, 0,35 bis 1 m) | 272 Schritte an 53 Stellen |
| Sturzkarte C (Brückenplatte endet auf der Straße) | 14 an 7 |
| Sturzkarte E (Hang steiler als 1 : 1,5) | 152 an 67 |
| Sturzkarte F (Stufe auf Hof oder Platz) | 4.445 an 298 |
| Sturzkarte G (Buckel auf Straße) | 1.091 an 171 |
| Sturzkarte H, D | 0 |
| Sturzkarte I (steile Uferkante) | 14 an 7 |
| Kanten in Kletterhöhe (`tools/kantenhoehen.py`) | fast nur Kai, Wartehäuschen, Telefon; Buden bei 3,3 m |
| Karte | 1.296 Häuser, 356 Straßenkanten, 227 Knoten, 69 Orte, 25 Änderungsschritte |

## 3. Was gebaut wird

### 3.1 Ebenen und Stufen (Lieferung B1)

**Vorschlag: Ebenen im Abstand von 3 m.**

| Ebene | Höhe | Was dort liegt (Kartenregeln 6) |
|---|---|---|
| Kai | 2 m | Kaistraße, Speicher, Hafenrand |
| Kern unten | 5 m | alter Kern |
| Kern oben | 8 m | alter Kern, Fuß der Meile |
| Meile | 11 m | die Meile |
| Wohnraster | 14 m, 17 m | Kanalviertel, Ostkreuz, Feld, Werk |
| Bahn | 20 m | Schlachthof, Bahnhof, Fuß des Hangs |
| Hang | 20 bis 34 m | bleibt Hang mit Steilstücken und Treppen |
| Platte | 34 bis 36 m | Platte, Stadtring |

- **Warum 3 m:**
  - Ein Hanggeschoss nach H3 überbrückt genau eine Stufe.
  - Eine fitte Figur klettert eine Stufe hoch (Grenze 2,8 bis 3,2 m).
  - Eine Treppe mit einem Podest schafft sie.
  - Die Ebenen werden 150 bis 250 m tief, so groß wie die Zonen in Vice City und San Andreas.
- **Ebenen sind nicht tischeben:** bis 1,5 % Gefälle, damit es nicht künstlich wirkt.
- **Stufenlinien** laufen parallel zum Ufer, mitten durch eine Blockreihe, nicht auf einer Straße. Dort stehen die Häuser am Hang, und im Hof sieht man die Stützmauer.
- **Täler** an Kanal und Wallgraben bleiben. Die Ebenen laufen dort als Terrassen zum Wasser aus.

**Was eine Stufe wird**, in dieser Reihenfolge entschieden:

| Wo die Stufenlinie liegt | Wird zu |
|---|---|
| Straße kreuzt sie | **Rampe** mit der Steigung ihrer Klasse (Hauptstraße 8 %, Sammelstraße 12 %, Wohnstraße 15 %), ausgerundet. Länge 25 bis 60 m |
| Gehweg oder Weg kreuzt sie, zu steil für eine Rampe | **Treppe** (ab 22 %), 3 m breit, mit Podest |
| Haus steht darauf | **Hanghaus nach H3:** Erdgeschoss auf der oberen Ebene, talseitig ein Geschoss mehr, Tür mit Stufen |
| Hof oder Platz | **Stützmauer** 3 m, die Fläche davor und dahinter ist eben. Je Hof mindestens eine Treppe |
| Wiese, Park, Brache | **Böschung** 1 : 2, begehbar |
| Wasser | **Kaimauer** (3.3) |

- **Kreuzungen** liegen ganz auf einer Ebene (S22: höchstens 4 %). Eine Stufenlinie hält 15 m Abstand zu jeder Kreuzung.
- **Brücken** sind gerade Platten von Widerlager zu Widerlager. Der Boden an beiden Enden liegt auf Plattenhöhe.

### 3.2 Plätze, Höfe, Häuser (Lieferung B1)
- **Jeder Platz und jeder Hof liegt auf genau einer Ebene.** Kreuzt ihn eine Stufenlinie, wird er an ihr geteilt, mit Mauer und Treppe.
- **Sport- und Spielplätze** sind eben (O7).
- **Jedes Haus** bekommt in der Karte: Fußbodenhöhe, Höhe der Talseite, Art des Sockels (keiner, Sockel bis 0,6 m, Hanggeschoss), Lage und Stufenzahl der Türtreppe.
- **Türrichtung:** Die Tür liegt an der Seite zum Gehweg. Das behebt den Befund an 7 Läden.

### 3.3 Ufer (Lieferung B2)
Entschieden 01:52 nach der Zäune-Studie:
- **Hafen:** Kaimauer, Kaikante 1,5 m über dem Wasser, Poller alle 15 m, Geländer nur an Treppen. Zwei Treppen und drei Leitern zum Wasser.
- **Kanal:** Geländer am Kai, 1,1 m hoch, zum Drüberflanken. Treppen zum Wasser alle 150 bis 200 m.
- **Uferwiese:** Böschung ohne Geländer.
- **Aus dem Wasser** kommt man überall an Treppe, Leiter oder Böschung wieder heraus. Prüfregel: kein Ufer länger als 200 m ohne Ausstieg.

### 3.4 Grenzen und Kletterhöhen (Lieferung B3)
Die Karte bekommt **Grenzlinien** als Daten: Linienzug, Klasse, Bauart, Höhe, Durchlässe. So schlägt es die Zäune-Studie vor. Die Höhen sind an die Bewegungsregel gebunden:

| Klasse | Höhe | Wer kommt drüber | Beispiele |
|---|---|---|---|
| Kante | bis 1,2 m | alle, im Rennen | Geländer, Jägerzaun, Hecke, Mäuerchen, Poller |
| Hürde niedrig | 1,5 m | alle, Schwere mit Mühe | Hofmauer niedrig, Bauzaun |
| Hürde hoch | 2,0 bis 2,6 m | fitte und normale Figuren | Maschendraht am Hafen, Hofmauer im Altbau, Betonplatten-Zaun |
| Sperre | ab 3,5 m | niemand | Werkmauer, Hof der Wache, Bahn |
| Ballfang | 4 m, durchsichtig | niemand; zwei offene Eingänge | Bolz- und Basketballplätze |

- **Kein Maß zwischen 2,9 und 3,4 m.** Buden, Imbisse und Supermärkte bekommen ihre Dachkante bewusst: Buden und Imbisse 2,6 m (Dach erreichbar), Supermärkte und Hallen ab 4 m.
- **Kletterhilfen als Daten:** Mülltonnen (1,1 m), Container (1,4 m und 2,6 m), Garagen (2,5 m), Vordächer (2,6 m). Sie stehen an Hofmauern und Hauswänden nach Regel je Viertel. So entstehen Wege über Garagendächer in Höfe.
- **Die 3 geschlossenen Höfe** bekommen eine Durchfahrt im Haus (3 m breit, 3,6 m hoch).
- **Wartehäuschen** stehen auf dem Gehweg hinter dem Bordstein, nicht auf der Fahrbahn.
- **Zunächst als schlichte Körper** in den Farben des Welt-Kits. Neue Bilder brauche ich dafür nicht.

**Nur wo der Besitzer klar ist:** Grenzlinien setze ich in dieser Lieferung nur dort, wo Karte und Studie den Besitzer schon nennen: Werk, Hafen zur Stadt, Wache, Autohändler, Sportplätze, Kanalufer. Hofmauern im Altbau, Mietergärten und der Rest warten auf deine Antworten zu den offenen Fragen der Zäune-Studie.

### 3.5 Editor (Lieferung B4)
- Neue Schritte in der Änderungsliste:
  - `ebene` (Höhe einer Ebene ändern)
  - `stufenlinie` (Verlauf verschieben)
  - `treppe_neu` / `treppe_weg`
  - `grenze_neu` / `grenze_weg`
  - `platz` mit Höhe
  - `bruecke` (Höhe der Widerlager)
- Ein Abschnitt lässt sich ändern, ohne dass der Rest der Karte neu gewürfelt wird: Der Generator hält alles fest, was der Schritt nicht berührt.
- Der Editor zeigt Ebenen, Stufenlinien und Grenzlinien als eigene Schichten.

### 3.6 Welt aufräumen (Lieferung B5, nur mit deinem Okay je Punkt)
Wenn die Karte die Höhen liefert, fallen in der Welt weg:
- Hofebenen und Platzebenen in `welt_gelaende.py`
- die Hinterfüllung an Brückenenden
- die Bruchregeln „steil“ und „wl“
- „Boden folgt Tür“

Es bleiben die Bruchkanten selbst: Sie zeichnen Kaimauern, Stützmauern und Treppenwangen. Entfernt wird erst, wenn die Prüfungen ohne die Flicken sauber sind (Regel 6).

## 4. Was nicht dazugehört
- Die Bewegungsregel selbst (klettern, fallen). Sie kommt danach.
- Neue Bilder. Wenn die Körper stehen und du Bilder dafür willst, frage ich mit Anzahl.
- Bäume, Hecken, Kleinkram, Hofmöbel (Bauzettel Karte V1, Stück 2).
- Das Kanaltal im Norden. Es bleibt vorerst.
- Stangen, Regenrinnen, Feuertreppen (Klettern Stufe 2).

## 5. Was sich an der Karte sichtbar ändert
- **Höhen:** überall. Die Stadt wird terrassiert.
- **Straßen:** Das Gerüst der Hauptstraßen bleibt. Im Nebennetz können sich einzelne Straßen verschieben, weil der Generator steile Lagen meidet und die steilen Lagen jetzt woanders liegen.
- **Häuser:** Die meisten bleiben. An den Stufenlinien ändern sich Häuser (Hanggeschoss), einzelne fallen weg oder kommen dazu.
- **Läden und Sonderbauten** hängen an Positionen, nicht an Hausnummern. Sie sollten bleiben; das messe ich (Abschnitt 6).
- **Gesperrte Stände** bleiben als Sicherung: Entwurf 12, 13, 15, dazu Entwurf 16 als Stand vor dem Umbau. Die neue Karte wird Entwurf 17.

## 6. Was unbemerkt falsch sein kann und womit es gemessen wird

Alle Werkzeuge entstehen vor dem Bau (Regel 14).

| Risiko | Messung | Ziel |
|---|---|---|
| Ebenen sind keine Ebenen | neu `tools/pruef_ebenen.py`: Anteil der Wegknoten auf einer Ebene (±0,5 m) oder auf einer Rampe | über 95 % (heute 30 % auf einer Ebene) |
| Stufen ohne Bauwerk | derselbe Prüfer: jeder Höhensprung über 0,6 m hat eine Art | 100 % |
| Kreuzung am Hang | Prüfer S22, Sturzkarte G | S22 ohne Fehler, G unter 50 Stellen |
| Hof oder Platz mit Stufe | Sturzkarte F und H | F unter 200 Schritte, H 0 |
| Häuser am Hang falsch | Prüfer H3, Maßvergleich M1 | 0 über 3 m; jedes Hanghaus hat Sockelart und Türtreppe |
| Brückenenden | Sturzkarte C, Bauprüfung K7 und K8 | 0 |
| Ufer | Sturzkarte I, neuer Prüfer „Ausstieg alle 200 m“ | 0 |
| Kletterhöhen daneben | `tools/kantenhoehen.py` mit Zielwert | keine Kante zwischen 2,9 und 3,4 m |
| Hof nicht erreichbar | `pruef_wege` W2 | 0 geschlossene Höfe |
| Karte verschiebt sich mehr als gedacht | neu `tools/karte_vergleich.py`: Entwurf 16 gegen 17 (Häuser, Läden, Orte, Kanten: geblieben, verschoben, weg, neu) | Bericht vor der Abnahme; jeder verlorene Laden einzeln genannt |
| Verkehr leidet | Verkehrsmessung (0 Zusammenstöße, keine Wartezeit über 2 Minuten), Spurnetz-Regeln | wie heute |
| Sicht und Durchfahrten | Kartenprüfer: 48 Regeln, darunter O1 Schornstein, H5 lichte Höhe | 0 Fehler |
| Autoläufe | Sammellauf mit Autoläufen (Bewegung ändert sich durch neue Höhen) | kommen an |

Dazu die feste Bildrunde und die Nahtrunde vor und nach der Lieferung.

## 7. Lieferungen und Reihenfolge

| Lieferung | Inhalt | Du siehst |
|---|---|---|
| **B0** | Prüfwerkzeuge (Abschnitt 6), Ausgangswerte | Zahlen und ein Plan der Ebenen und Stufenlinien als Bild. Dazu dein Okay vor B1 |
| **B1** | Ebenen, Stufen, Rampen, Treppen, Stützmauern, Hanghäuser, Plätze, Höfe, Brücken, Türrichtung. Karte Entwurf 17, ganze Welt neu erzeugt | Spieldatei mit Sprungpunkten |
| **B2** | Ufer: Kaimauer, Poller, Geländer, Treppen, Leitern | Spieldatei |
| **B3** | Grenzlinien, Ballfänge, Dachkanten, Kletterhilfen, Durchfahrten, Wartehäuschen | Spieldatei |
| **B4** | Editor | Editor-Datei |
| **B5** | Welt aufräumen, nach Okay je Punkt | Prüfbericht |

- **Jede Lieferung hat Sprungpunkte** „Test: …“ in der Gruppe „Neu zum Testen“ (Regel 16).
- **Bilder:** keine.
- **Grenzen der Prüfung hier:** Ohne Grafikkarte sehe ich nur Standbilder und Rechenschritte. Ob es sich gut anfühlt und flüssig läuft, prüfst du.

## 8. Woran fertig
- Die ganze Karte entsteht in einem Lauf aus Generator, Beschreibung und Änderungsliste. Zweimal erzeugt ist sie Byte-gleich.
- Alle Ziele aus Abschnitt 6 sind erreicht oder einzeln als offen genannt.
- Der Sammellauf ist ohne Fehler, die Autoläufe kommen an.
- Du bist die Sprungpunkte abgegangen.

## 9. Was der Projektinhaber entscheidet
1. **Ebenen im Abstand von 3 m (3.1)?** Die Alternative wären wenige große Stufen von 5 bis 6 m. Das wäre dramatischer, aber kein Haus überbrückt sie, und niemand klettert sie.
2. **Stützmauern in den Höfen** an den Stufenlinien: Passt das zu deinem Bild der Stadt?
3. **Dachkanten:** Buden und Imbisse 2,6 m (Dach erreichbar), Supermärkte ab 4 m. Einverstanden?
4. **Kai:** Kaikante 1,5 m über dem Wasser, Treppen und Leitern. Einverstanden?
5. **Okay für B0** (nur Werkzeuge und der Plan der Ebenen als Bild)?

## Quellen

| Kennung | Quelle | Was übernommen | Stand |
|---|---|---|---|
| Q-GB1 | re3-Studie 25, 31 | Höhe als Ebenen mit Rampen statt stetigem Gefälle; Stufen von wenigen Metern | 3.1; Abweichung: 3 m statt 5 bis 10 m, wegen H3 und Kletterhöhe |
| R1 | re3-Studie Teil D | Höhe als echte Zahl überall | bleibt; 5-m-Regel für Brücken kommt mit Verkehr |
| Q-GB2 | Kartenregeln A25, K16; Straßenbau S20, Klassen | Steigung je Klasse, Treppe ab 22 %, Treppen zwischen Mitte und Platte | 3.1 |
| Q-GB3 | Kartenregeln H3 | Erdgeschoss bergseitig, Hanggeschoss bis 3 m, darüber frei | 3.1, 3.2 (entschieden 01:52) |
| Q-GB4 | Zäune-Studie 3.1, 3.2, 3.5, 4.1 | Kai Hafen und Kanal, Ballfang, vier Klassen, Grenzlinien als Daten | 3.3, 3.4 (entschieden 01:52); Klassen an Kletterhöhen gebunden |
| Q-GB5 | re3-Studie 37 | Zonen 150 bis 250 m; Standardlängen der Straßenstücke | Tiefe der Ebenen; Standardlängen offen (nicht in diesem Zettel) |
| Q-GB6 | Straßenbau S21, S22 | Kreuzungen eben, Kuppen ausgerundet | 3.1 |
| Q-GB7 | GTA-2-Studie 2 | Rampen, Treppen, Vorsprünge als eigene Bausteine | Stufen als Bauwerke mit Art |
| Q-KL3 | Dying Light | Stadtmaße an Figurmaße | 3.4 |
| Q-KL4 | AC Unity, Shadows | Sperrflächen lenken Wege; hinab | 3.4 (Sperre ab 3,5 m), 3.3 (Ausstiege) |
| – | Kartenregeln 6 (Lage, Schichten mit Höhe), A1, A7, O7, K14 | Schichten parallel zum Ufer; ebene Sportplätze; Schornstein sichtbar | 3.1, 3.2, Abschnitt 6 |
| – | Straßenbau 3b | Fahrbahn weicht an 10 Abschnitten über 1 m vom Gelände ab | entfällt mit den Ebenen; wird gemessen |
| – | Verbindungen Karte 2, 9.1 (H1 bis H5), 9.3 (G1 bis G3) | Sprung nur an Mauern und Treppen; Tür am Gehnetz | 3.1, 3.2 |
| – | weltaufbau 5, 6 | eine Höhenfunktion; Form „Band“ für Zäune und Mauern | 3.4 |
| – | Architektur 1, 5·1 | Geschosshöhen, Sockel, Tür 1,2 × 2,4 m, Durchfahrt 3 × 3,6 m; Maße der Sonderbauten | 3.2, 3.4 |
| – | Viertel-Steckbriefe | Grenz-Sprache und Möbel je Viertel (Punkte 7, 8) | 3.4; Annahmen dort bleiben Annahmen |
| – | World Creation Bible 22, 23, 31 | Höhenunterschiede, Treppen, Abkürzungen, Hinterhöfe als Wege; Makro vor Meso vor Mikro; Annahmen kennzeichnen | Reihenfolge B1 → B3 |
| – | Erfahrungen 14, 20 | „Der Ort entscheidet, nicht der Zufall“; „Was man sieht, ist auch da“ | 3.4 |
| – | Vorbilder, Gameplay-Recherche | gelesen; für diesen Zettel ohne weitere Vorgaben | – |
| – | Kletter-Studie, Bewegungsregel Entwurf 1 | Grenzen 1,5 / 2,3 / 2,8 / 3,2 m; Fallhöhen | 3.1, 3.4 |

## Annahmen

- **A1:** Ebenen im Abstand von 3 m lassen sich mit Rampen von 25 bis 60 m verbinden, ohne dass Blöcke zerfallen. Blocktiefe 66 bis 130 m. **Zu prüfen in B0** am Plan der Stufenlinien, vor jedem Umbau.
- **A2:** Das Gerüst der Hauptstraßen bleibt bei neuen Höhen gültig (Steigung je Klasse). **Zu prüfen in B0:** Längsschnitt jeder Gerüstlinie mit den neuen Ebenen.
- **A3:** Läden, Sonderbauten und Orte bleiben, weil sie an Positionen hängen. **Zu messen** mit `karte_vergleich.py`. Ich habe die 25 Änderungsschritte gesehen, aber nicht jeden auf seine Abhängigkeit von der Höhe geprüft.
- **A4:** Die 13 Häuser mit mehr als 3 m Hang sind Dämme oder Sonderfälle. **Nicht geprüft**; wird in B0 einzeln aufgelistet.
- **A5:** Die Kaikante liegt heute im Mittel 1,77 m über dem Boden unter dem Wasser. Die Höhe über der Wasserfläche ist nicht gemessen. **Zu messen in B0.**
- **A6:** Ein Hanghaus mit Fußboden oben und einem Geschoss mehr unten braucht keine neuen Bilder: Die Wand wird nach unten verlängert, wie heute der Sockel. **Zu prüfen in B1** in der Bildrunde.
- **A7:** Die Zahl 444 (Häuser mit 0,6 bis 3 m Hang) sinkt deutlich, weil die meisten Häuser dann ganz auf einer Ebene stehen. Erwartung, kein Ziel.
- **A8:** Die Steigungswerte je Klasse stammen laut Straßenbau-Dokument aus dem Gedächtnis (deutsche Richtlinie). Sie gelten weiter als Setzung für das Spiel.

## 10. Ergebnis B0 (14.11.2026, 03:07)

Gebaut: `tools/pruef_ebenen.py` (Ebenen, Höhensprünge, Annahmen A1, A2, A4, A5, Plan als Bild `art/karte2/plan-ebenen.png`) und `tools/karte_vergleich.py` (alt gegen neu; Selbsttest: Entwurf 15 gegen 16 findet die 3 Läden der Kartenrunde 4, sonst alles gleich). An der Karte ist nichts geändert.

**Ausgangswerte mit dem neuen Prüfer:**
- **Wegknoten:** 24 % auf einer Ebene, 10 % im Hang, 12 % Platte, 54 % dazwischen.
- **Höhensprünge** zwischen Nachbarfeldern über 0,6 m: 22.364, alle ohne Bauwerk-Art.

**Annahmen geprüft:**

| Annahme | Ergebnis |
|---|---|
| A1 Ebenen tief genug | **Großteils ja:** 16 Ebenen-Flächen, 14 davon 78 bis 432 m tief; 2 Flächen unter 60 m (17 m und 20 m am Hangfuß). **Aber:** An den Talhängen von Kanal und Wallgraben drängen sich die Stufenlinien. Dort lägen sechs und mehr 3-m-Stufen auf 100 m. Das sind keine Terrassen, das ist Hang. |
| A2 Gerüst passt | **Nein, nicht so wie geplant.** Das Gerüst kreuzt die Stufenlinien 66-mal, 58-mal davon zu nah an einer Kreuzung. Nur 12 von 95 Hauptstraßen-Abschnitten und 8 von 78 Sammelstraßen-Abschnitten sind lang genug für eine 3-m-Rampe ihrer Klasse mit 15 m Abstand zu beiden Kreuzungen. Ebenen auch für die Straßen hießen also: entweder das Gerüst umbauen oder die Rampen an Kreuzungen heranführen. Beides widerspricht S6 bzw. S22. |
| A4 die 13 Häuser über 3 m Hang | **Bestätigt:** alle 13 sind Stücke des Bahndamms, keine Häuser. |
| A5 Kai über der Wasserfläche | Hafen und Strom: befestigtes Ufer im Median **1,31 m** (Hälfte zwischen 1,2 und 1,8 m) – passt schon zur Entscheidung 1,5 m. Kanal und Wallgraben: befestigt im Median 2,06 m, **44 % über 3 m** (126 Feldkanten). Dort laufen Straßen oder Gehwege hoch über dem Wasser; das wird Ufermauer mit Geländer und Treppen. Wiese am Wasser überall um 1,1 bis 1,5 m. (Die frühere Zahl 1,77 m in `bewegung.md` war zum Boden unter dem Wasser gemessen.) |

**Was daraus folgt – Vorschlag zur Änderung von 3.1:**
1. **Grundstücke auf Ebenen, Straßen gleiten.**
   - **Ebenen für:** Höfe, Plätze, Sportplätze, Grundstücke und die Erdgeschosse der Häuser. Abstand 3 m, wie entschieden.
   - **Straßen:** behalten ihr ausgeglichenes Gefälle nach Klasse (S20, S21). Sie werden nicht in Rampen zerlegt.
   - **Kreuzungen:** liegen eben (S22). Die Buckel an Kreuzungen (Sturzkarte G) werden dort behoben, im Ausgleich des Generators.
   - **Warum:**
     - Die Messung A2 zeigt, dass das Gerüst für Straßen-Ebenen umgebaut werden müsste.
     - So ist es in echten Hangstädten: Straßen steigen, Häuser und Höfe stufen sich (Antwort 3: „realistisch“).
     - Netz und Verkehr bleiben unverändert. Das ist weniger Risiko.
   - **Was bleibt vom GTA-Prinzip:** klare Kanten im Spiel. Stützmauern in den Höfen, Treppen, Hanghäuser, Kletterkanten 3 m.
2. **Talhänge an Kanal und Wallgraben bleiben Hang:** Böschung, Ufermauer, Treppen zum Wasser, keine Terrassen.
3. **Häuser an der Straße:** Liegt die Straße vor dem Haus höher oder tiefer als seine Ebene, gilt H3. Bis 0,6 m Sockel, bis 3 m Hanggeschoss oder Türtreppe. Darüber wählt der Generator die andere Ebene.

Mit dieser Änderung fallen in B1 weg: Stufenlinien-Abstand zu Kreuzungen, Rampen im Gerüst. Neu wird gemessen:
- Anteil der Hof- und Platzfläche auf einer Ebene (Ziel über 95 %)
- jeder Höhensprung auf Grundstücken mit Bauwerk-Art
- Straßen weiter nach S20 bis S22, G an Kreuzungen unter 50 Stellen

**Nicht geprüft:** wie sich Häuser verteilen, wenn eine Ebenengrenze mitten durch einen Block läuft (Hanghaus oder Stützmauer im Hof). Das zeigt erst B1 an der Bildrunde. Dafür hast du „Probieren wir aus“ gesagt.

## 11. Ergebnis B1, erster Teil (14.11.2026, 03:59)

**Gebaut:**
- **Karte:** neues Feld „ebenen“ (`tools/karte_ebenen.py`, vom Generator geschrieben). Je Hof-Feld steht die Ebene (2, 5, 8 … 35 m). Ebenen bekommen 152 von 651 Höfen (alle ab 500 m²), das sind 89 % der Hoffläche, in 224 Terrassen. Ohne Ebene bleiben: Restflächen unter 500 m², Höfe an den Talhängen (über 20 % Gefälle) und am Kai unter 1,5 m.
- **Welt:**
  - Höfe liegen waagerecht auf ihrer Ebene.
  - Zur Straße steht ab 0,3 m eine **Hofkante**, zwischen zwei Ebenen eine **Stützmauer** von 3 m.
  - **Hoframpe** (9 %), wo die Kante zur Straße über 0,55 m hoch ist: 63 Stück.
  - **Treppe** zwischen zwei Ebenen desselben Hofs, als Rohform mit 6 Stufen zu 0,5 m: 48 Stück.
  - Terrassen ohne Zugang bekommen keine Ebene (41 Stück). Dort bleibt der Boden wie bisher.
- **Kreuzungen:** An 210 Knoten ist die Straßenfläche zwischen den Armen ausgeglichen. Vorher stießen die Felder zweier Straßen mit bis zu 1,2 m Sprung aneinander.
- **Karte sonst unverändert:** Der Kartenvergleich zeigt 1.296 Häuser, 93 Läden, 69 Orte und 227 Knoten an gleicher Stelle.

**Messung vorher gegen nachher** (Sturzkarte, Schritte an Stellen):

| Zeile | vorher | nachher | |
|---|---|---|---|
| A Sturz über 1 m auf befestigter Fläche | 1 an 1 | 3 an 2 | zwei Stellen am Kanalhang (173,237 und 183,323), je 1,0 m |
| B Stufe auf der Straße | 272 an 53 | 88 an 22 | |
| C Brückenplatte endet auf der Straße | 14 an 7 | 14 an 7 | nicht angefasst |
| E Hang steiler als 1 : 1,5 | 152 an 67 | 131 an 47 | |
| F Stufe auf Hof oder Platz | 4.445 an 298 | 3.161 an 256 | Rest liegt in den Höfen an den Talhängen (bleiben Hang) |
| G Buckel auf der Straße | 1.091 an 171 | 229 an 57 | Ziel unter 50 Stellen: knapp verfehlt |
| H Kante am Platz | 0 | 0 | |
| I steile Uferkante | 14 an 7 | 11 an 6 | |
| J gebaute Kante abseits der Straße (neu, kein Fehler) | – | 5.884 an 467 | Hofkanten und Stützmauern |
| W2 nicht erreichbare Flächen | 3 Inseln, 515 m² | 4 Inseln, 678 m² | die drei geschlossenen Höfe, dazu 61 m² zwischen Häusern bei 333,480 |
| K2 schwebende Körper, K7, K8 | 0 | 0 | |
| Bodenkanten in Kletterhöhe (`kantenhoehen.py`) | 191 | 4.789 | davon 40 % zwischen 0,6 und 1,8 m, 21 % um 3 m |

**Sammellauf:** Maßvergleich 14 von 14, Selbsttest gleich, 8 Tests ok. Die zwei Autoläufe hingen zuerst an einer neuen Hofkante am Bahnhof (Feld 610,255): Der vorberechnete Fußweg führte über eine 0,7 m hohe Kante. Der Wegfinder der Tests beachtet jetzt gebaute Kanten wie der Motor. Danach kamen beide Läufe an. Die übrigen 8 Tests habe ich nach dieser Korrektur nicht noch einmal laufen lassen; sie betrifft nur den Testweg.

**Noch nicht gebaut aus B1** (zweiter Teil):
- Hanghäuser nach H3 als Daten je Haus (Sockelart, Türtreppe). Die Häuser stehen wie bisher: Fußboden an der Tür, Wand bis zum tiefsten Boden.
- Türrichtung an 7 Läden.
- Brückenenden (C).
- Plätze: bleiben wie bisher schief am Hang oder eben als Sportplatz.
- Treppen als richtige Treppen (heute Stufen von 0,5 m Höhe und 3 m Tiefe).

**Was sich im Spiel ändert und was du prüfen solltest:**
- An vielen Höfen steht jetzt eine Kante zum Gehweg. Bis 0,55 m geht man hinauf, darüber muss man zur Rampe. Klettern gibt es noch nicht (Bewegungsregel kommt danach).
- Ob Stützmauern, Stufen und Rampen so aussehen, wie du es willst, sieht man nur im Spiel („Probieren wir aus“).

**Abweichungen vom Zettel, ehrlich:**
- Die Art der Stufe (Hofkante, Stützmauer, Rampe, Treppe) entscheidet die Welt aus den Ebenen der Karte, nicht der Generator. In der Karte stehen nur die Ebenen.
- 11 % der Hoffläche haben keine Ebene.
