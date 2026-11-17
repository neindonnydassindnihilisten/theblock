# THE BLOCK – Bauzettel: Kartengenerator mit Erdbau (Entwurf 2, 14.11.2026, 11:20; nach dem zweiten Prüfer überarbeitet)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Kartengenerator mit Erdbau (14.11.), vor dem harten Reset. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Stand: zum Okay. Gebaut ist nichts davon.**

**Auftrag:**
- „Ja, lass den Generator neubauen mit neuen Erfahrungen“ (11:16)
- „Weiter“ (11:19)

**Grundlage:**
- `ursachen.md` Abschnitt 5: Das Gelände wird nie nach der Nutzung geformt. Die Welt holt das in sechs Schichten nach.
- Entscheidung 11:16: Die Topografie bleibt.
- Entscheidung 01:52 (H3): Das Erdgeschoss liegt bergseitig, die Tür bekommt Stufen.

**Ersetzt** `bauzettel-gelaende-flach.md` und `bauzettel-zwei-schichten.md`. Der zweite Generator für die Details bleibt das Ziel danach.

## 1. Der Aufbau

**Geändert nach dem zweiten Prüfer:** Kein neuer Generator in einer eigenen Datei. `stadtgen.py` bleibt der Generator, mit den 25 Schritten des Karteneditors. Er bekommt **neue Stufen am Ende** als eigene Module. Begründung: Ein Nachbau müsste erst dieselbe Karte erzeugen, samt Editor-Schritten. Das wäre ein eigenes großes Risiko.

| Stufe | Was | Neu oder behalten |
|---|---|---|
| G1–G4 | Grobes Gelände, Gerüst, Nebennetz, Nutzung (Häuser, Platte, Hallen, Werk, Hafenrand, Sonderbauten, Plätze, Läden, Orte), Ausgleich der Längsschnitte (S22; im Code nach den Häusern, Z. 1574–1636) | behalten, unverändert. `block.json` bleibt dafür Byte-gleich |
| G5 Arten | **neu** (`tools/karte_arten.py`): Gebäude, Bauwerk (Damm, Brücke, Mauer), Kleinbau (Bude, Imbiss, Kiosk), Anlage (Kran, Tank, Tankdach). Freiflächen aufgeteilt nach Lage und Besitzer: Hinterhof, Vorgarten, Platz, Werksgelände, Lagerplatz, Brache, Parkplatz. **Das ist die größte Aufgabe:** 58 % der heutigen Hoffläche liegen in 26 Flächen über 5.000 m², das sind keine Hinterhöfe | neu |
| G6 Grundstücke | **neu** (`tools/karte_grundstuecke.py`): Hausgrundstücke je Block von der Straßenfront. Werk, Hafen, Bahn, Wache und Sonderbauten aus vorhandenen Daten (Werksmauer, `werk`, `hafen`, G1–G6, Höfe der Sonderbauten). Öffentliche Flächen. Wiese bleibt Wiese. **Grenzen auf Feldkanten gerastert**, denn nur dort kann eine senkrechte Stufe stehen (Bruchkante) | neu |
| G7 Erdbau | **neu** (`tools/karte_erdbau.py`): endgültige Höhe je Feld nach Absicht (Abschnitt 2); Bauwerke mit Höhe auf beiden Seiten: Stützmauer, Treppe, Rampe, Kaimauer, Widerlager. **Dazu Brücken und Bahn ausdrücklich:** Brückenstücke, Gleishöhen von Fernbahn und Hochbahn, Stützen. Heute errechnet die Welt sie selbst aus dem Rohgelände (`welt_gelaende.py` Z. 53, `welt_bau.py` Z. 180–229) | neu |
| G8 Ausgabe und Selbstprüfung | **neu:** eigene Dateien `art/karte2/hoehe_fertig.npy` und `art/karte2/bauwerke.json`. **`hoehe.npy` bleibt Eingabe** und wird nie überschrieben, sonst plant der nächste Lauf auf schon geformtem Gelände. Aktualisiert werden `z_m`, `hang_m` und `eben_m`, denn die heutigen Werte beziehen sich auf das Rohgelände (Z. 649–653, 715, 767, 957, 1413). Danach prüft sich der Generator selbst (Abschnitt 4) | neu |
| G9 Welt liest | Umbau `welt_bau.py`/`welt_gelaende.py`: Die Welt liest `hoehe_fertig.npy` und `bauwerke.json`. Die sechs Schichten fallen weg, Schicht für Schicht, jede gemessen. **Bekannte Bruchstellen:** `max(TUER_ANGEPASST)` (Z. 473) bricht ab, wenn keine Tür mehr angepasst wird. Die Ladenfronten (Z. 550) hängen an `h['z']`. Dazu Sprungpunkte und Bruchkanten im Motor | Umbau |

## 2. Erdbau: Absicht je Fläche

| Fläche | Höhe | höchstens | Rand |
|---|---|---|---|
| Fahrbahn | Längsprofil (G2, G3), quer eben | Steigung je Klasse | – |
| Gehweg | Fahrbahn + Bord 0,12 m (als Bruchkante, sonst verschwindet er im 3-m-Raster) | wie die Straße | – |
| Haus | **Fußboden bergseitig (H3, = heutiges `z_m`, höchster Punkt unter dem Grundriss).** Talseitig Sockel bis 0,6 m, bis 3 m Hanggeschoss | H3 | **Tür:** Liegt der Gehweg tiefer, führen Stufen hinauf, bis 1,2 m außen. Darüber geht die Tür ins Hanggeschoss auf Höhe des Gehwegs (Souterrain). Liegt der Gehweg höher als der Fußboden (Straße bergseitig): Hof und Rückseite tiefer, der Rand nach Abschnitt „Hof“ |
| Hinterhof (zusammenhängende Freifläche im Block) | **eine Ebene je Hof**, durch die Fußböden der angrenzenden Häuser abzüglich ihres Hanggeschosses | 4 % | Geht das nicht: Teilung **auf Grundstücksgrenzen** mit Stützmauer und einer Treppe je Teil. Eine Mauer in der Blockmitte ist erlaubt und realistisch |
| Vorgarten | folgt Gehweg und Haus | 6 % | Mäuerchen bis 0,6 m |
| Platz, Sportplatz | Ebene (Sport waagerecht) | 4 % | Stufe bis 0,6 m, sonst Mauer an der Platzkante |
| Werks-, Lager-, Hafengelände | Ebene durch die Ränder | 3 % | Mauer oder Böschung auf der Grundstücksgrenze |
| Wiese, Park, Brache | natürlich | 1 : 2 | wo steiler: Böschung, sonst Mauer an der nächsten Grenze |
| Wasser | Spiegel je Gewässer | waagerecht | Kaimauer (Hafen 1,5 m über dem Wasser), Böschung oder Strand |
| Brückenende | Widerlager auf Plattenhöhe | – | Flügelmauer als Bauwerk |

**Grenzwerte:**
- **Stufe ohne Bauwerk:** höchstens 0,6 m. Sie wird als Rampe über ein Feld gezeichnet, denn der Motor verbindet Feldmitten. Senkrecht wird sie nur als Bruchkante.
- **Türstufen ab 0,15 m.** Heute gilt in der Welt 0,35 m; das ändere ich bewusst, so ist es realistischer.
- **Mauern** nie zwischen **2,8 m** (wie `bewegung.md`) und 3,4 m Höhe. Wächst eine Mauer am Hang durch diesen Bereich, bekommt sie **Absätze**: Stücke unter 2,8 m oder über 3,4 m.
- **Lichte Höhe über Straßen:** 4,7 m.

## 3. Was nicht dazugehört
- Zäune, Hecken, Kleinkram nach Viertel (zweiter Generator danach); hier nur die Mauern des Erdbaus.
- Bäume, Straßenleben, Licht, Kesselhaus, Autos (Stücke 4 bis 7).
- Neue Bilder. Die Bauwerke sind schlichte Körper in den Farben des Welt-Kits.
- Neue Häuser auf bisher zu steilem Grund. G4 bleibt gleich.

## 4. Was unbemerkt falsch sein kann und womit gemessen wird

| Risiko | Messung | Ziel |
|---|---|---|
| Fläche zu schief | Selbstprüfung: Gefälle je Fläche gegen Abschnitt 2 | 0 |
| Stufe ohne Bauwerk | Selbstprüfung | 0 |
| Kante im Nirgendwo (F37) | Selbstprüfung: jedes Bauwerk auf einer Grundstücks-, Block-, Straßen- oder Hauskante (gerastert) | 0 |
| Haus, Hof, Grundstück nicht erreichbar | Selbstprüfung: Weg von der Straße zu jeder Tür und in jedes Grundstück | 0 |
| Grundriss und Raster passen nicht (9.757 Felder halb unter einem Haus, F35) | Selbstprüfung: Boden unter jedem Grundriss gegen den Fußboden | Sockel höchstens 0,6 m, sonst Hanggeschoss |
| `hoehe.npy` überschrieben | Prüfsumme der Eingabe vor und nach dem Lauf | gleich |
| G1–G4 ändern sich | `block.json` Byte-gleich ohne die neuen Felder | gleich |
| Brücken verschwinden oder wandern | Liste der Brücken vorher/nachher; Maßvergleich M2 | gleich |
| Bahn falsch | Maßvergleich M1b, M4; K1 lichte Höhe, auch über Wasser | wie heute oder besser |
| Welt bricht ab | Ladetest mit Fehlerausgabe nach jedem Umbau (F20); `TUER_ANGEPASST`, Ladenfronten | läuft |
| alte Höhenwerte | `z_m`, `hang_m`, `eben_m` nach G7 gegen den Boden | unter 5 cm |
| Welt weicht von der Karte ab | neu: Welt gegen `hoehe_fertig.npy` je Feld (heutige Prüfung nutzt das 12-m-Raster) | unter 5 cm, außer an Bauwerken |
| abgenommene Dinge verschieben sich | `karte_vergleich.py` mit Lage | jede Abweichung einzeln |
| sieht falsch aus | Bilder aus Sicht der Figur, vorher und nachher; Bildrunde; Nahtrunde; zweiter Prüfer | dein Urteil |

**Ausgangswerte heute:**
- Sturzkarte: A 1, B 19, C 7, E 31, F 278, G 49 und I 7 Stellen.
- Höfe steiler als 10 %: 4.704 Nachbarstellen.
- Welt weicht von `hoehe.npy` ab: an 2 bis 4 % der Felder um mehr als 0,5 m.

## 5. Schritte, je mit Bildern für dich

| Schritt | Was | Du siehst |
|---|---|---|
| 1 | Werkzeuge: Selbstprüfung (Gerüst), Vergleich mit Lage, Welt gegen Karte je Feld, K1 über Wasser | Zahlen |
| 2 | G5 Arten | Plan: Freiflächen nach Art eingefärbt, an drei Stellen vergrößert (Ostkreuz, Hafen, Altbau). Du sagst, ob die Einteilung stimmt |
| 3 | G6 Grundstücke | Plan der Grundstücke, dieselben Stellen |
| 4 | G7, G8 Erdbau und Ausgabe | 6 Bilder aus Sicht der Figur, vorher und nachher: Hafen am Wasser, Höfe im Ostkreuz, Kanalhang, Meile, Bahnhof, Platte |
| 5 | G9 Welt liest, Schicht für Schicht | dieselben 6 Stellen, Bildrunde, Nahtrunde |
| 6 | Übernahme nach deinem Okay | Spieldatei |

**Ehrlich zur Zeit:** Schritt 1 und 2 sind heute realistisch, 3 vielleicht. 4 und 5 sind der große Teil, das sind mehrere Sitzungen.

## 6. Was der Projektinhaber entscheidet
1. **Arten der Freiflächen:** Hinterhof, Vorgarten, Platz, Werksgelände, Lagerplatz, Brache, Parkplatz. Fehlt etwas, ist etwas zu viel?
2. **Gefälle:** Hof 4 %, Vorgarten 6 %, Werksgelände 3 %. Darüber kommt eine Mauer oder Böschung an der Grenze.
3. **Böschung oder Mauer:** bis 0,6 m Böschung, darüber Mauer. Lieber mehr Mauern (Stadt) oder mehr Böschungen (grüner)?
4. **Tür:** Liegt der Gehweg tiefer als der Fußboden, führen außen Stufen hinauf, bis 1,2 m. Darüber kommt die Tür ins Hanggeschoss (Souterrain). Einverstanden?
5. **Okay für Schritt 1 und 2?**

## Quellen

| Quelle | Was übernommen | Stand |
|---|---|---|
| `ursachen.md` 5, U2, U3 | Erdbau im Generator; Höhe an einem Ort; Bauwerke an Nähten | Grundlage; 12-m-Satz berichtigt |
| Entscheidungen 11:16, 01:52 (H3, Türstufen) | Topografie bleibt; Fußboden bergseitig, Tür mit Stufen | Abschnitt 2 |
| Kartenregeln H3, K16, A25, O7; Straßenbau S20 bis S22 | Hanggeschoss, Treppen, ebene Sportplätze, Steigung, Kreuzungen | Abschnitt 2 |
| Zäune-Studie 3, 4, Z1 bis Z7 | Grenzen als Daten; jede Grenze hat einen Grund; Kaimauer aus dem Generator | G6, G7 |
| Bewegungsregel | Stufe 0,6 m; Kletter-Niemandsland 2,8 bis 3,4 m | Abschnitt 2 |
| Architektur 1, 5·1 | Geschosshöhe, Sockel, Tür, Durchfahrt | Haus |
| re3-Studie Teil D (R1), 25, 31; GTA-2-Studie 2 | eine Quelle für die Höhe; Rampen und Treppen als Bausteine | G7, G8 |
| World Creation Bible 23 | Makro vor Meso vor Mikro | Reihenfolge |
| Fehlerliste F17, F20, F35, F37; Arbeitsweise ab 10:49 | Datenbedeutung prüfen; Ladetest; Raster und Grundriss; Stufen nur an Grenzen; Bilder; zweiter Prüfer | Ablauf, Abschnitt 4 |
| Berichte des zweiten Prüfers (zwei Läufe) | siehe unten | eingearbeitet |

## Annahmen
- **A1 – Fußböden je Block, nachgerechnet mit der richtigen Bedeutung:**
  - `z_m` ist der **höchste** Punkt des Rohgeländes unter dem Grundriss, also bergseitig. Es ist nicht die Höhe an der Tür, wie ich vorher angenommen hatte.
  - Mit `z_m` liegen die Fußböden je Block im Median 0,97 m auseinander. Bei 90 % der Blöcke sind es unter 3,7 m, 19 von 136 Blöcken liegen über 3 m.
  - **117 von 136 Blöcken haben über 0,6 m Spanne**, brauchen also mindestens ein Bauwerk (Mauer oder Treppe) im Hof oder am Haus.
  - Mauern in Höfen werden damit eher die Regel als die Ausnahme. Das passt zu „Probieren wir aus“ (03:03), ist aber im Bild zu prüfen.
- **A2 – Eingänge:**
  - 88 % der echten Häuser (1.093 von 1.242) haben den Eingang bis 6 m an Gehweg oder Straße.
  - Direkt auf dem Gehweg liegt er aber nur bei 492. Bei 676 liegt er auf Hof, bei 107 auf Wiese.
  - Die Tür-Regel in Abschnitt 2 muss also den Weg vom Gehweg über Hof oder Vorgarten zur Tür mitdenken. Das zeigt die Erreichbarkeitsprüfung.
- **A3 – G1 bis G4 bleiben gleich:** Gilt, weil die neuen Stufen erst nach G4 laufen und `hoehe.npy` nicht ändern. Gemessen wird es mit Byte-Gleichheit von `block.json` ohne die neuen Felder.
- **A4 – Größe:** keine Frage mehr. Die Spieldatei enthält die Höhe schon heute je Feld (768 × 768, Zentimeter, rund 245 KB).
- **A5 – Häuser:** Häuser, die heute wegen Steilheit fehlen, bleiben weg, weil G4 gleich bleibt.
- **A6 – Hof sind meist keine Hausgrundstücke:** 58 % der Hoffläche liegen in 26 Flächen über 5.000 m². G5 muss sie nach Lage und Besitzer einteilen (Werk, Hafen, Lager, Brache, Platz). Das ist der Kern von Schritt 2.
- **A7 – Raster:** Senkrechte Stufen gibt es nur auf Feldkanten (Bruchkanten). Grundstücksgrenzen und Mauern werden auf Feldkanten gerastert, also auf 3 m genau. Hauswände liegen nicht auf dem Raster (9.757 halb bedeckte Felder). Dort gilt: Boden unter dem Haus höchstens 0,6 m unter dem Fußboden, sonst Hanggeschoss.

## Zweiter Prüfer
**Unabhängiger Agent, Bericht 14.11., zweiter Lauf** (zu Entwurf 1). Drei seiner Kernaussagen habe ich selbst nachgeprüft:
- `z_m` ist das Maximum unter dem Grundriss (`stadtgen.py` Z. 649–653).
- Die Welt lädt `hoehe.npy` direkt (`welt_bau.py` Z. 56).
- Brücken erkennt die Welt aus „Profil mehr als 4 m über dem Rohgelände“ (`welt_gelaende.py` Z. 53).
- Dazu `max(TUER_ANGEPASST)` in Z. 473.

Alle stimmen.

| Punkt | Befund | Folge |
|---|---|---|
| 1.234 echte Häuser | 1.242 | A2 berichtigt |
| 88 % Eingang an der Straße | stimmt; davon nur 492 direkt am Gehweg | A2 |
| 18 Blöcke über 3 m | 19 | A1 |
| Bedeutung von `z_m` | höchster Punkt (bergseitig), nicht Tür | A1, Abschnitt 2 (Fußboden bergseitig, Tür mit Stufen) |
| A1 „höchstens eine Stufe“ | falsch: 117 von 136 Blöcken über 0,6 m | A1 |
| A4 Ausgabe je Feld | Spieldatei hat das schon; die Welt liest `hoehe.npy` direkt | A4; `ursachen.md` 5 berichtigt |
| A6 Hof = Hausgrundstücke | unwahrscheinlich (58 % in 26 großen Flächen) | A6, G5 |
| `hoehe.npy` als Eingabe und Ausgabe | Gefahr: der nächste Lauf plant auf geformtem Gelände | eigene Ausgabedatei, Prüfsumme |
| Brückenerkennung, Bahnhöhen | hängen in der Welt am Rohgelände | in G7 ausdrücklich |
| Absturz der Welt, Ladenfronten | `max(TUER_ANGEPASST)`, `h['z']` | G9, Risiko |
| veraltete `eben_m`, `hang_m`, H3 | nach dem Erdbau falsch | G8 aktualisiert |
| G3 nach G4 im Code | ja | G1–G4 |
| Editor-Schritte | ein Nachbau müsste sie mitnehmen | kein Nachbau; neue Stufen am Ende von `stadtgen` |
| Fußboden an der Tür gegen H3 | Widerspruch | Fußboden bergseitig |
| Hof folgt jedem Haus | Mauer in der Blockmitte fast immer | eine Ebene je Hof, Teilung auf Grundstücksgrenzen |
| 3-m-Raster, Bord | Stufen werden zu Rampen; Bord verschwindet | Bruchkanten; A7 |
| Mauer 2,9–3,4 m am Hang | geht ohne Absätze nicht; `bewegung.md` sagt 2,8 m | Absätze; 2,8 m |
| Türstufe 0,15 gegen 0,35 m | Widerspruch zur Welt | bewusst geändert |
| Zeitplan | Schritt 2 heute zu optimistisch | eingeschränkt: Schritt 1 und 2 heute realistisch, 3 vielleicht |

### Zweiter Prüfer zu Schritt 3, G6 Grundstücke (Lauf 11:50–11:58, eingetragen 14.11.2026, 12:05)
Unabhängiger Agent, Bericht (gekürzt; jede Zahl hat er mit eigenem Code gemessen):

| Befund | Schwere | Beleg | Behoben |
|---|---|---|---|
| Häuser falsch gerastert (fillPoly einfach statt stadtgen 4-fach/Feldmitte): 10.169 Felder zu viel, 1.938 fehlen | hoch | 392 Gebäude mit Feldern ohne Grundstück, 180 auf mehreren; Selbstprüfung meldete 0 und 2 | ja, `karte_arten.raster`, Deckung mit T==5 geprüft (F38) |
| Hausgrundstücke auf dem Gehweg | hoch | 1.205 Gehwegfelder in 304 Grundstücken | ja, nur Blockfelder; Prüfung d) |
| Sonderbau-Höfe als ein Feld schmale Betriebsstreifen vor der Tür | hoch | Wache, Rathaus, Tankstelle, Supermarkt; 22 Grundstücke nirgends dicker als ein Feld | ja, Regel 2; Prüfung h) |
| Hallen als eigene Grundstücke im Betriebsgelände (Dilation nur 2 Felder) | mittel | 22 Hallen-Grundstücke, 7 umschlossen | ja, ganze Gebäude |
| Grundstück mit falschem Haus beschriftet | niedrig | 1277 | ja, Beschriftung nach dem Aufräumen |
| Mehrteilige Grundstücke (Wachsen nach Luftlinie) | mittel | 59 Grundstücke, Marktplatz 8 Inseln | ja, `wachsen()`; Prüfung e) |
| Kaufbare wachsen über ihr Polygon | mittel | G2 130→233, G3 130→186, G5 117→240 | ja, gesperrt; Prüfung g) |
| Schuppen als Vorderhaus | mittel | 20 eigene Grundstücke ohne Zugang | ja |
| Türen auf fremdem Grundstück | mittel | 34 Fälle | ja, Türfeld zum Haus; Prüfung f) |
| 21 ha Wiese in Grundstücken; Bauzettel sagt „Wiese bleibt Wiese“ | mittel (klären) | 31.458 Wiesenfelder in Grundstücken | offen: Frage an den Projektinhaber |
| Steile Hausgrundstücke | mittel | 39 brauchen über 1 m, 7 über 3 m | für Schritt 4 vermerkt (Abschnitt 8) |
| Ausgabe „Hausfelder ohne Grundstück“ mischte Felder und Gebäude | niedrig | 8.240 (48, 22) | ja, neu gefasst |
| Planbild: Legende verdeckt 19 %, Werk und Betrieb fast gleich, weiße Streifen unerklärt | mittel | – | ja, Legende rechts, eigene Farbtöne, Bahndamm eigene Farbe |

Urteil des Prüfers: „Okay für Schritt 4: nur nach Behebung von Hausraster, Gehweg, Sonderbau-Höfen, Hallen, mehrteiligen Grundstücken, Zuwachs G2/G3/G5.“ Nachprüfungen (eingetragen 14.11.2026, 12:11):

**Erste Nachprüfung.** Unabhängiger Agent, Bericht:
- Behoben: Raster, Gehweg, mehrteilige Grundstücke, kaufbare, Sonderbauten, Hallen, Beschriftung 1277. Löcher von 84 auf 7.
- Neu gefunden:
  - Ein-Feld-Ringe aus Betriebshof neben Rathaus, Tankstelle und Supermarkt.
  - 65 Türfelder als Ausbuchtung von einem Feld.
  - 11 Plattenbauten nur mit Grundriss.
  - Dickeprüfung zu schwach.
  - Schuppen als Hauptgebäude.
- Urteil: „Okay nur nach Behebung von Ringen, Ausbuchtungen samt Platte, Dickeprüfung.“ Alle drei sind behoben (Abschnitt 8).

**Zweite Nachprüfung.** Unabhängiger Agent, Bericht:
- Ringe weg. Platte mit Ring: frei zu Gebäude mindestens 0,39.
- Ausbuchtungen von 65 auf 24. Davon sind 21 Ecknischen am Gehweg, 3 echte auf Hof (Haus 124, 426, 1082), Schwere niedrig.
- Traufstreifen: 0 am Ufer, 0 auf Gehweg, 8 Felder in den Wallanlagen, keine in Sport- oder Spielplätzen.
- Vorplatz zerschneidet keine Nachbarn.
- Betriebshof des Autohändlers teils bei den Hallen daneben (138 Felder), Schwere niedrig.
- „Ergebnis: in Ordnung“ stimmt mit seinen Messungen.
- **Urteil: „Okay für Schritt 4: ja.“** Offen für G7: steile Hausgrundstücke. Offen für den Projektinhaber: Zufahrt der kaufbaren Grundstücke.

## 7. Stand Schritt 1 und 2 (14.11.2026, 11:37)
**Schritt 1, Werkzeuge:**
- **`karte_vergleich.py` mit Lage:** Straßen, Sonderbauten und Orte, je mit Verschiebung in Metern.
  - Selbsttest: eine absichtlich verschobene Kreuzung der Magistrale und ein um 15 m verschobener Marktplatz werden gefunden, die Karte gegen sich selbst ergibt 0.
- **`pruef_welt_je_feld.py`:** Welt gegen Karte je Feld, dazu die Prüfsumme der Eingabe `hoehe.npy`.
  - Ausgangswert: Über 5 cm Abweichung haben 21,4 % der trockenen Felder (Hof 54 %, Gehweg 42 %, Fahrbahn 34 %), über 0,5 m 2,3 %.
- **`pruef_welt_bau.py` K1b, lichte Höhe über Wasser.** Ausgangswert und **neuer Befund:** Kaistraße West 1,4 m, Kaistraße Ost 1,6 m, Kanalbrücke 2,1 m über dem Spiegel. Darunter passt kein Boot. Das gehört in G7 (Brücken).
- **Die Selbstprüfung des Generators** (Gefälle, Stufen an Grenzen, Erreichbarkeit) kommt mit G6 und G7. Vorher hat sie nichts zu prüfen.

**Schritt 2, G5 Arten:** `tools/karte_arten.py` → `art/karte2/arten.json`, Plan `art/karte2/plan-arten-blatt.png`.
- **Bauten:** 1.206 Gebäude, 48 Bauwerke (Damm), 37 Kleinbauten, 5 Anlagen.
- **Freiflächen** (61,3 ha):
  - Hinterhof 22,7 ha
  - Werksgelände 11,1 ha
  - Brache 10,7 ha
  - Vorgarten 7,5 ha
  - Platz 3,7 ha
  - Parkplatz 3,7 ha
  - Lagerplatz 1,3 ha
  - Betriebshof 0,7 ha
- **Woher die Art kommt:** 12 % aus Orten der Karte, 12 % Vorgarten-Regel, 57 % nächstes Gebäude, 17 % Rest (Brache).
- **Erste Fassung im Hafen korrigiert,** bevor sie an den Projektinhaber ging: Hafenanlagen galten als Sonderbau, rund um sie stand „Betriebshof“. Jetzt ist alles im Hafen Werks- bzw. Hafengelände.

## 8. Stand Schritt 3: G6 Grundstücke (14.11.2026, 12:04, neu gefasst nach dem zweiten Prüfer)
**Werkzeug:** `tools/karte_grundstuecke.py` → `art/karte2/grundstuecke.json` (Grundstück je Feld, Liste mit Art und Gebäuden), Plan `art/karte2/plan-grundstuecke-blatt.png`. block.json, hoehe.npy und die Welt sind unverändert.

**Raster wie der Generator (F38):** Beide Werkzeuge (auch `karte_arten.py`, Schritt 2) rastern Polygone jetzt wie `stadtgen` (4-fach, Feldmitte, `karte_arten.raster`). Das deckt sich genau mit den Hausfeldern der Karte (0 zu viel, 0 fehlend). Die Arten aus Schritt 2 ändern sich dadurch an 1.723 von 68.164 Hoffeldern (2,5 %), fast nur an Rändern: Hinterhof→Parkplatz 461, Vorgarten→Hinterhof 295, Platz→Brache 243, Lagerplatz→Werksgelände 150. Die Summen bleiben fast gleich (Hinterhof 22,6 ha, Vorgarten 7,3, Werksgelände 11,2, Brache 10,8, Parkplatz 4,1, Platz 3,4).

**Ergebnis:** 1.221 Grundstücke.
- 1.126 Hausgrundstücke (Median 450 m²; die größten sind Plattenbau-Anlagen mit Abstandsgrün, bis 2,3 ha)
- 11 Sonderbauten mit Hof (Rathaus, Wache, Tankstelle, Klinik, Club, Supermärkte, Autohändler, Fitnessstudio)
- 30 Betrieb und Hafen (Median 7.268 m², größtes 1,3 ha): große Betriebsflächen sind je Halle geteilt
- 1 Werk, 6 kaufbare (G1–G6, genau nach ihrem Polygon)
- 22 öffentlich (Platz, Parkplatz), 25 Brache
- Kein Grundstück: Fahrbahn, Gehweg, gepflasterte Plätze (Bahnhofsvorplatz, Fischmarkt, Anleger), Parks, Sportplätze, benannte Orte, Ufer (3 Felder), Wiesen ab 1,35 ha, Bahndamm.

**Regeln, wie gebaut** (Reihenfolge = Vorrang):
1. Kaufbare Grundstücke genau nach Polygon; das Kesselhaus gehört zu G1. Danach gesperrt.
2. Sonderbau und sein Hof: ein Grundstück. Reste von Betriebshof daneben gehören dazu.
3. Innerhalb der Werksmauer: Werk.
4. Hausgrundstücke als **Streifen von der Straße nach hinten:** Jedes Hof- oder Vorgartenfeld gehört dem Vorderhaus, dessen Straßenfront ihm am nächsten liegt. Hinterhäuser und Schuppen gehören zum Grundstück, in dem sie stehen.
5. Werksgelände, Lagerplatz, Betriebshof: je Fläche ein Betrieb mit allen Gebäuden, die sie berühren. Über 1,5 ha mit mehreren Gebäuden: je Gebäude ein Grundstück (Pachtfläche). Platz, Parkplatz: öffentlich. Brache: je Fläche.
6. Wachsen, nur zusammenhängend: kleine Wiesenreste (19,9 ha) und Buden/Kräne ans Nachbargrundstück.
7. Jedes Gebäude ganz in ein Grundstück. Dazu ein **Traufstreifen** von einem Feld um jedes Gebäude, wo frei (1.609 Felder), und ein **Vorplatz** 3 Felder breit und 2 tief vor jeder Tür, die nicht am Gehweg oder auf einen öffentlichen Platz geht (151 Felder). So setzt der Erdbau keine Mauer direkt an die Wand oder vor eine Tür.
8. Aufräumen: Splitter, dünne Grundstücke (ohne 3×3-Kern) und abgetrennte Nebenteile gehen an den Nachbarn. Der Teil mit dem Gebäude bleibt.

**Selbstprüfung** (alle gegen die Karte selbst gemessen, nicht gegen das eigene Raster): Ergebnis „in Ordnung“.
- a) Gebäude mit Feldern ohne Grundstück: 0. Auf mehrere verteilt: 0.
- b) über eine Blockgrenze: 0.
- c) ohne eigenen Rand an Gehweg oder Straße: 33, keines eingeschlossen (13 über ein Nachbargrundstück, 20 über Wiese oder Sand). Das wird in Schicht 2 ein Durchgang oder Weg. Darunter alle 6 kaufbaren: Ihr Polygon reicht nicht bis zum Gehweg (Frage an den Projektinhaber).
- d) Felder auf Fahrbahn, Gehweg, Brücke oder Wasser: 0.
- e) Grundstücke aus mehreren Teilen: 0.
- f) Türen: 492 auf dem Gehweg, 600 am Gehweg mit eigenem oder freiem Türfeld, 113 im eigenen Grundstück mit eigenem Vorplatz, 1 auf einen öffentlichen Platz (Bahnhof); 0 Ausbuchtungen, 0 auf fremdem Grundstück.
- g) kaufbare anders als ihr Polygon: 0.
- h) Hoffelder ohne Grundstück: 0 (dazu 18 Taschen am Bahndamm: Bahngelände). Dünne Grundstücke ohne 3×3-Kern: 0.

**Offen, für den Projektinhaber:**
- Wiesenreste im Block (19,9 ha) gehen an das Nachbargrundstück, große Wiesen (ab 1,35 ha) bleiben öffentlich. Bei den Plattenbauten gehört die Wiese deshalb manchmal zum Grundstück (erste Zeile), manchmal nicht (zweite Zeile: nur Haus mit Traufstreifen).
- Die 6 kaufbaren Grundstücke reichen nicht bis zum Gehweg. Eine Zufahrt wäre eine Kartenänderung.

**Für Schritt 4 (Erdbau), vom Prüfer gemessen:** Mit Hofebene ≤4 % brauchen 39 Hausgrundstücke mehr als 1 m Abtrag oder Auftrag, 7 mehr als 3 m (z. B. Feld 138,253: 15 % Gefälle; 158,306: 28 %). Dort muss der Erdbau innerhalb des Grundstücks eine Stufe mit Mauer und Treppe setzen dürfen, oder das Grundstück wird geteilt. Wiese folgt dem Gelände mit Böschung (1:2), nicht dem Grundstück.

**Vor dem Zeigen behoben:**
- **Eigene Bildrunde:** Klumpen statt Streifen. Ausgefranste Betriebe im Hafen. Zufallsfarben, die Arten verwechseln ließen. 613 „geteilte“ Häuser, die ich als Messfehler erklärt hatte. Das war der Hinweis auf F38, den ich übersehen habe.
- **Zweiter Prüfer, alle Befunde:**
  - Raster (F38)
  - Felder auf dem Gehweg
  - Sonderbau-Höfe als ein Feld schmale Streifen vor der Tür
  - Hallen als eigene Grundstücke mitten im Betrieb
  - mehrteilige Grundstücke
  - kaufbare Grundstücke wuchsen
  - Schuppen als Vorderhaus
  - Türen auf fremdem Grundstück
  - falsche Beschriftung
  - Legende verdeckte die Vergrößerungen
- **In der Neufassung gefunden:**
  - Zwei Plattenbauten verloren ihr Grundstück beim Aufräumen, weil ihr Hofteil größer war als das Haus.
  - Die großen Betriebe verschmolzen auf 7,7 ha.
  - Bahndamm und Buden erschienen weiß, also wie „Fehler“.
- **Nachprüfung des Prüfers, behoben:**
  - Ein-Feld-Ringe aus Betriebshof um Rathaus, Tankstelle und Supermarkt
  - 65 Türfelder als Ausbuchtung von einem Feld
  - Plattenbauten nur mit Grundriss
  - Dickeprüfung zu schwach (2×2 statt 3×3)
  - Schuppen als Hauptgebäude beschriftet
- **Dabei selbst gefunden:** Meine Türprüfung zählte 600 Türen „am Gehweg“ als richtig, ohne zu prüfen, wem das Türfeld gehört. Jetzt wird das geprüft.

### Nachtrag (14.11.2026, 12:34): Entscheidungen von 12:30 umgesetzt
Wortlaut: „1. besser, sieht nach was aus jetzt 2. öffentlich 3. jetzt“
- **Wiese um Plattenbauten öffentlich:** Wiesenflächen, die an ein Plattenbau-Grundstück grenzen, wachsen nicht mehr an. Jedes Plattenbau-Grundstück ist jetzt das Haus mit Traufstreifen und Vorplatz. In den 37 Plattenbau-Grundstücken liegen noch 3,6 ha Wiese. Gemessen: Bis auf 111 Felder liegen sie höchstens ein Feld vom Haus entfernt, und die 111 sind genau die Vorplätze der 37 Türen. Die Höfe zwischen den Zeilen hingen vorher über die Wiese am Haus und wären frei geblieben (2.078 Hoffelder). Sie sind jetzt öffentliche Grundstücke „Wohnhof“, damit der Erdbau sie als Fläche formt. Außerhalb der Platte hat sich nichts geändert (gemessen: 2 Felder, die Zufahrt von G2).
- **Zufahrt der kaufbaren Grundstücke:** neue Regel 1b. Ein Streifen von 2 Feldern (6 m) auf dem kürzesten Weg über freie Felder bis zum Gehweg, nie durch Gebäude, Sonderbau oder Wasser. Die Zufahrt gehört zum Grundstück. block.json bleibt unverändert; die Zufahrt steht nur in `grundstuecke.json` (gefragt hatte ich nach einer Kartenänderung; so bleibt der Generator bis G4 Byte-gleich).
  - G1 51 m durchs Werkstor (Lücke der Werksmauer bei x 317–318), entlang der Zufahrt der Karte (x 318)
  - G2, G3, G5 je 3 m, G4 6 m (sie lagen ein Feld vom Gehweg entfernt)
  - G6 21 m als Durchfahrt zwischen zwei Häusern
  - **Berichtigt nach der dritten Prüfung (14.11.2026, 12:39):** Die erste Fassung verbreiterte den Weg immer zur selben Seite, darum war G6 auf 4 Feldern nur 3 m breit. G1 ging durch die Werksmauer statt durchs Tor, und Mauer und Tor fehlten im Bild. Jetzt läuft die Suche über 2×2-Blöcke mit ganzer Seite am Grundstück und am Gehweg, Mauerlinien sind gesperrt, und beide Bilder zeigen die Mauer. Neue Prüfung g3: Zufahrt schmaler als 6 m 0, auf einer Mauer 0.
- **Selbstprüfung:** neue Zeilen g2 (Zufahrt, 0 kaufbare ohne Straßenrand) und i (Wiese in Plattenbau-Grundstücken). Ergebnis „in Ordnung“.
- **Bild:** `art/karte2/plan-grundstuecke-entscheidung.png` (vorher/nachher).

**Dritte Prüfung und Bestätigung (14.11.2026, 12:40).** Unabhängiger Agent, Bericht:
- Die dritte Prüfung fand: G6-Zufahrt auf 4 Feldern 3 m breit; G1 durch die Werksmauer statt durchs Tor; g2 misst weder Breite noch Mauer; Hofstreifen ohne Namen. Platte wie gewollt, außerhalb nur die Wiese an der Platte frei geworden.
- Bestätigung nach der Behebung:
  - G6 überall 2 Felder breit (x 306–307, y 446–453), alle Felder in einem 2×2-Block.
  - G1 bei x 317–318 durch die Torlücke, praktisch auf `werk.zufahrt`; Werk ein Teil.
  - G2 und G4 mit ganzer Seite angeschlossen.
  - Sonst nichts kaputt.
  - 7 öffentliche Grundstücke heißen „Wohnhof“.
- **Urteil: „Okay für Schritt 4: ja.“**

## 9. Stand Schritt 4: G7/G8 Erdbau und Probe-Spieldatei (14.11.2026, 13:24)
**Okay:** 12:49 „Los.“ **Neue Testregel** (12:49): Der Projektinhaber testet im Spiel über Sprungpunkte; meine Bilder sind nur Selbstkontrolle.

**Werkzeug:** `tools/karte_erdbau.py`. Ausgabe:
- `art/karte2/hoehe_fertig.npy`: Höhe je Feld, fertig.
- `art/karte2/bauwerke.json`: Brücken, Stützmauern, Kanten je Feldkante, Treppen, Häuser (Fußboden, Hang), Teststellen.
- `art/karte2/erdbau_masken.npz`.
- **Unverändert:** `hoehe.npy` und `block.json` (Prüfsummen vor und nach dem Lauf).

**Aufbau:** Der Generator ruft dieselbe Bodenformung wie die Welt auf (`welt_gelaende.formen`) für Straßen, Brücken, Kreuzungen, Plätze und Wasser. Neu sind die Parameter `flaechen` und `kein_bankett`. Ohne sie bleibt `formen` Byte-gleich, nachgerechnet gegen den letzten Stand.
- **Erdbau je Grundstück:** Die Höfe-Schicht ist ersetzt.
  - Ebenen je Grundstücksfläche mit höchstem Gefälle je Art: Hof und öffentlich 4 %, Betrieb und Werk 3 %, Vorgarten 6 %.
  - Benachbarte Flächen im Block teilen sich eine Ebene, solange sie das Rohgelände um höchstens 1,0 m verfehlt und an der Straße nicht schlechter anschließt.
  - Ein Grundstück, das allein über 1,5 m abweicht, wird in Terrassen quer zum Hang geteilt.
- **Kanten nur auf Grenzen:** Grundstück, Straße, Terrasse, Wasser, Absatz, Hauskante (Hanggeschoss), Platzkante, Bordstufe 0,15–0,6 m am Gehweg. Neben natürlichem Gelände steht eine Mauer erst dort, wo eine Böschung es nicht schafft.
- **Absätze** für Mauern von 2,8–3,4 m: Das Feld auf der tiefen Seite liegt auf halber Höhe.
- **Treppen:** für jedes Stück, das man von der Straße sonst nicht erreicht.
- **Fußboden bergseitig** (H3). Er wird angehoben, wo der Boden vor der Tür höher liegt: 318 Häuser, meist an Straßen auf einem Damm. Das ergibt Hochparterre und Souterrain.
- **Boden unter den Häusern** bleibt fest auf dem Rohgelände.
- **Straßen, Plätze und Brücken** sind genau wie in der heutigen Welt: 0 Felder über 5 cm.

**Ergebnis (Selbstprüfung „in Ordnung“):**
- **Flächen:** 832 Flächen aus 1.999 Grundstücksflächen. 34 Grundstücke in Terrassen. Abweichung zum Rohgelände: Median 0,25 m, höchstens 2,7 m.
- **Kanten:**
  - Mauern über 0,6 m: rund 4.100, davon 2.003 am Wasser. Median 1,8 m, höchste 6,65 m.
  - Bordstufen am Gehweg: 2.246.
- **Treppen:** 58.
- **Absätze:** 18.
- **Prüfungen a bis g:**
  - Gefälle in Flächen höchstens 6 %.
  - Kanten im Nirgendwo 0.
  - Mauern 2,8–3,4 m: 0. Dazu 30 am Wasser, wo der Ausstieg über eine Leiter kommt (später).
  - Unerreichbar 0. Dazu 30 Felder in Spalten zwischen Hauswänden.
  - Tür unter dem Boden davor 0.
  - Brücken gleich.

**Probe-Spieldatei** `dist/der-block-welt-erdbau.html` (Stand 14.11.2026, 13:44), gebaut mit `ERDBAU=1 KIT=1 AUS=…`. Die Welt liest das Gelände nur noch.
- **Welt gegen Karte je Feld:** über 5 cm 0,0 % (heute gegen das Rohgelände: 21,4 %, Höfe 54 %). Ausnahme sind die Brücken mit 4,3 %: Die Hinterfüllung der Brückenenden macht noch die Welt (Schritt 5).
- **Sturzkarte heute → Probe:**

| Befund | heute | Probe |
|---|---|---|
| A Sturz über 1 m | 1 | 0 |
| B Stufe auf der Straße | 19 | 18 |
| C Brückenende | 7 | 5 |
| E steiler Hang | 31 | 34 |
| F Stufe auf Hof oder Platz | 278 | 130 |
| G Buckel | 49 | 45 |
| H Kante an einem Platz | 0 | 0 |
| I Uferkante | 7 | 8 |
| J gebaute Kanten (kein Fehler) | 1 | 308 |

- **Wege:** W1 0, W2 3 Inseln wie heute.
- **Bauprüfung:** K-Prüfungen unverändert.
- **Teststellen:** 10 Sprungpunkte, über die Stadt verteilt, jede vorher selbst angesprungen und angesehen. Eine davon ist eine Frage an den Projektinhaber: Terrassen am Hang.

**Nachgebessert nach dem zweiten Prüfer** (Bericht vor diesem Abschnitt, Lauf bis 13:28):
- Teststellen im Wasser und zu eng beieinander.
- Toreinfahrt 2,6 m über dem Gehweg. Jetzt wird sie Torweg auf Gehweghöhe, mit Rampe zum Hof bis 1 : 4 (22 Torwege).
- Treppen am Gehweg: jetzt 2 von 54.
- Platzkanten ab 0,5 m.
- Kleinstflächen.
- Prüfung e) war toter Code.
- Bruchkanten zwischen zwei Straßenfeldern.

**Selbst gefunden:**
- **Unerreichbarer Hof (W2, 1.205 m²):** Er hing nur an einer Lücke von 1 Feld zwischen Häusern. Lücken zählen jetzt nicht als Weg, also setzt die Prüfung eine Treppe.
- **Absatz im Torweg:** Er hob die Toreinfahrt wieder an.
- **Hausfelder am Gehweg:** Sie lagen auf Straßenhöhe, daneben eine freie Rampe von 3,7 m.
- **Zweiter Versuch: Hausfelder auf dem Rohgelände.** Der zweite Prüfer stoppte die Lieferung: An 855 Straßenfronten entstand ein Graben zwischen Hauswand und Gehweg, bis 3,25 m tief (dieselbe Art wie F35). Die Sturzkarte sieht so etwas nicht.
- **Jetzt:** Jedes Hausfeld am Rand liegt auf der Höhe seines Nachbarn draußen, zuerst Gehweg, sonst Fläche. Innere Hausfelder bleiben auf dem Rohgelände; der Sprung liegt innen im Haus. Eckfelder auf Gehweghöhe bekommen zum Hof eine Stützmauer.
- **Neue Prüfung h):** Hausfeld gegen Gehweg oder Fläche über 0,15 m ohne Kante. Heute sind es 4.180 solche Stufen (höchstens 1,84 m), in der Probe 489 (höchstens 1,33 m).

**Auf dem Weg gefunden und behoben** (alle vor der Lieferung):
- **Band zu breit:** Das Straßenband reichte 0,75 Feld ins Grundstück, es wirkte wie ein Bankett. Die Mauer stand dadurch 3 m hinter der Grenze.
- **Platz-Raster:** `formen` rastert Plätze mit PIL samt Umriss, ein Feld breiter als die Grundstücke (dieselbe Art wie F38).
- **Platzrest:** Ein Rest von 1 Feld wurde zur Ebene, beim Kappen des Gefälles ohne neue Mittelung; Ergebnis 15 m daneben.
- **Kreuzungsausgleich:** Ohne die Bandfelder änderte er 781 Straßenfelder. Jetzt geben Band, Plätze und Nachzug die Grundstücksfelder erst nach dem Ausgleich frei, die Straßen sind identisch.
- **Kante auf dem Gehweg:** Zwischen zwei Straßenfeldern setzte die Kantenregel eine senkrechte Kante mitten auf den Gehweg.
- **Absinken unter Häusern:** Der Boden unter Häusern sank zum eingeebneten Hof, bis 3 m unter das Rohgelände.
- **Testskript `test/welt-bilder.cjs`:** Es springt mit der Knopfnummer statt der Ortsnummer. Seit der Gruppierung des Menüs (13.11., 23:57) treffen die Sprünge falsche Orte (siehe Fehlerliste).

**Offen (nicht in dieser Probe):**
- Treppen, Absätze und Mauern als sichtbare Körper. Heute sind es nur Kanten im Boden; Geländer gibt es dort, wo der Gehweg über 1 m höher liegt.
- Bahnhöhen ausdrücklich im Generator.
- Hinterfüllung der Brückenenden im Generator.
- Die Schichten der Welt entfernen (Schritt 5).
- K1b, niedrige Brücken über Wasser.

### Zweiter Prüfer zu Schritt 4 (eingetragen 14.11.2026, 13:50)
**Erste Prüfung (Lauf bis 13:28).** Unabhängiger Agent, Bericht:
- Zahlen bestätigt; ohne ERDBAU sind Welt und `formen` Byte-gleich.
- Befunde:
  - Treppen am Gehweg.
  - Toreinfahrt 2,6 m über dem Gehweg.
  - Plätze erst ab 0,6 m mit Kante.
  - Terrassenfelder am Kanalhang: 26–34 Ebenen je Hof, 243 Kleinstflächen.
  - Prüfung e) war toter Code.
  - Bruchkanten zwischen zwei Straßen fehlten.
  - Teststellen im Wasser, zu eng beieinander.
- Urteil: „nur nach Behebung“. Alles behoben; die Terrassen am Hang sind als Frage an den Projektinhaber gestellt.

**Bestätigung (Stand 13:43).** Unabhängiger Agent, Bericht:
- Zahlen stimmen, Toreinfahrt in Ordnung.
- Neuer schwerer Befund: An 855 Straßenfronten Gräben zwischen Hauswand und Gehweg, bis 3,25 m, weil die Hausfelder auf dem Rohgelände lagen.
- Urteil: „nein“. Behoben: Hausfelder am Rand auf Nachbarhöhe.

**Nachprüfung Hausfronten (Stand 13:48).** Unabhängiger Agent, Bericht:
- Von 1.857 Stufen zwischen Hausfeld und Gehweg bleiben 18 Bordstufen von 15–22 cm, alle mit Kante (heute 38).
- Urteil: **„Lieferung der Probe: ja.“**
