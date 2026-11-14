# THE BLOCK – Bauzettel: Neuer Kartengenerator mit Erdbau (Entwurf 1, 14.11.2026, 11:20)

**Stand: zum Okay. Gebaut ist nichts davon.**

Auftrag: „Ja, lass den Generator neubauen mit neuen Erfahrungen“ (11:16), „Weiter“ (11:19).

Grundlage:
- `ursachen.md` Abschnitt 5: Das Gelände wird nie nach der Nutzung geformt; die Welt holt das in sechs Schichten nach.
- Entscheidung 11:16: Die Topografie bleibt.
- Liste „was der Generator noch kennen muss“ (Antwort 11:18).

Ersetzt `bauzettel-gelaende-flach.md` und `bauzettel-zwei-schichten.md`. Deren Schritt 1 (flach) entfällt. Ihr zweiter Generator für Details (Schicht 2) bleibt das Ziel danach.

## 1. Der neue Ablauf

So wird eine echte Stadt gebaut: erst das Land, dann die Straßen, dann die Grundstücke, dann der Erdbau, dann die Häuser auf geformtem Grund.

| Schritt | Was | Neu oder behalten |
|---|---|---|
| G1 Grobes Gelände | Rücken, Täler, Hang zur Platte (`gelaende.py`, `grundform`) | behalten, Topografie bleibt |
| G2 Straßen-Gerüst mit Höhenprofil | `linienhoehe` je Gerüstlinie, Steigung je Klasse (S20, S21) | behalten |
| G3 Nebennetz | Blöcke teilen (`nebennetz2`), Längsschnitte ausgleichen (S22) | behalten |
| G4 Nutzung legen | Häuser, Platte, Hallen, Werk, Hafenrand, Sonderbauten, Plätze, Läden, Orte | behalten. Häuser zunächst auf dem groben Gelände; der Fußboden wird in G7 endgültig |
| G5 Arten sauber trennen | **neu.** Gebäude, Bauwerk (Damm, Brücke, Mauer), Kleinbau (Bude, Kiosk), Anlage (Kran, Tank). Freiflächen: Hinterhof, Vorgarten, Platz, Werksgelände, Lagerplatz, Brache, Parkplatz (statt nur „Hof“) | neu |
| G6 Grundstücke | **neu.** Je Block: Hausgrundstücke von der Straßenfront bis zur Blockmitte oder zum Hinterhaus. Werk, Hafen, Bahn, Wache und Sonderbauten aus den vorhandenen Daten (Werksmauer, `werk`, `hafen`, `grundstuecke` G1–G6, Höfe der Sonderbauten). Öffentliche Flächen: Plätze, Parks. Wiese bleibt Wiese | neu |
| G7 Erdbau | **neu, das Herzstück.** Eine Funktion gibt jedem Feld seine endgültige Höhe nach seiner Absicht (Abschnitt 2). Wo eine Stufe nötig ist, entsteht ein **Bauwerk mit Höhe auf beiden Seiten**, an einer Grenze: Stützmauer, Treppe, Rampe, Kaimauer, Widerlager | neu |
| G8 Ausgabe und Selbstprüfung | **neu.** Höhe je Feld in voller Auflösung (heute nur alle 12 m). Liste der Bauwerke. Der Generator prüft selbst (Abschnitt 4) und gibt nichts aus, was eine Regel verletzt | neu |
| G9 Welt liest nur | Umbau von `welt_bau.py` und `welt_gelaende.py`: Die sechs Korrektur-Schichten fallen weg, die Bauwerke werden gezeichnet | Umbau, Schritt für Schritt (Abschnitt 5) |

## 2. Erdbau: die Absicht je Fläche (Vorschlag)

| Fläche | Höhe | höchstens | Rand |
|---|---|---|---|
| Fahrbahn | Längsprofil der Straße (G2, G3), quer eben | Steigung je Klasse | – |
| Gehweg | Fahrbahn + 0,12 m Bord, quer bis 2 % | wie die Straße | – |
| Haus | Fußboden auf der Straßenseite (Tür). Talseitig Sockel bis 0,6 m, darüber Hanggeschoss (H3) bis 3 m | H3 | Türtreppe, wenn der Gehweg mehr als 0,15 m tiefer liegt |
| Hausgrundstück (Hinterhof, Vorgarten) | folgt dem Fußboden des Hauses | 4 % | zur Nachbarparzelle: bis 0,6 m Böschung, darüber **Mauer auf der Grundstücksgrenze**, eine Treppe je Hof |
| Platz, Sportplatz | Ebene (Sport waagerecht) | 4 % | wie heute: Stufe oder Mauer an der Platzkante |
| Werks-, Lager-, Hafengelände | Ebene durch die Ränder | 3 % | Mauer oder Böschung an der Grundstücksgrenze |
| Wiese, Park, Brache | natürlich (grobes Gelände) | 1 : 2 | wo steiler: Böschung, oder Mauer an der nächsten Grenze |
| Wasser | Spiegel je Gewässer (heute rechnet ihn die Welt) | waagerecht | Ufer nach Art: Kaimauer (Hafen 1,5 m über dem Wasser), Böschung oder Strand |
| Brückenende | Widerlager: Boden auf Plattenhöhe bis hinter das Plattenende | – | Flügelmauer als Bauwerk |

**Grenzwerte aus der Bewegungsregel:**
- Eine Stufe ohne Bauwerk höchstens 0,6 m.
- Mauern nie zwischen 2,9 und 3,4 m Höhe (Kletter-Niemandsland).
- Lichte Höhe über Straßen 4,7 m.

## 3. Was nicht dazugehört
- **Zäune, Hecken, Kleinkram nach Viertel:** Das macht der zweite Generator danach (Schicht 2, Zäune-Studie). Hier entstehen nur die Mauern, die der Erdbau braucht.
- **Bäume, Straßenleben, Licht, Kesselhaus, Autos:** Stücke 4 bis 7 der Karte V1.
- **Neue Bilder:** Mauern, Treppen und Kaimauern entstehen als schlichte Körper in den Farben des Welt-Kits.

## 4. Was unbemerkt falsch sein kann und womit gemessen wird

Die Werkzeuge entstehen vor dem Bau.

| Risiko | Messung | Ziel |
|---|---|---|
| Fläche zu schief | Selbstprüfung G8: Gefälle je Fläche gegen Abschnitt 2 | 0 Verstöße |
| Stufe ohne Bauwerk | Selbstprüfung: jede Stufe über 0,6 m hat ein Bauwerk | 0 |
| Kante im Nirgendwo (F37) | Selbstprüfung: jedes Bauwerk liegt auf einer Grundstücks-, Block-, Straßen- oder Hauskante | 0 |
| Haus, Hof oder Grundstück nicht erreichbar | Selbstprüfung: Weg von der Straße zu jeder Tür und in jedes Grundstück (höchstens 0,6 m Stufe oder Treppe) | 0 |
| Abgenommenes verschiebt sich | `karte_vergleich.py`, erweitert um die Lage: Gerüst, Läden mit Namen, Sonderbauten, Orte, Kesselhaus, Mauer am Werk | jede Abweichung einzeln genannt |
| Häuser fallen weg oder kommen dazu | derselbe Vergleich | Zahl genannt, Läden einzeln |
| Brücken und Bahn | K1 lichte Höhe (auch über Wasser), K5 bis K8, Maßvergleich M1b und M4 | wie heute oder besser |
| Spieldatei zu groß durch volle Auflösung | Größe messen (768 × 768 Höhen) | unter 1 MB zusätzlich |
| Welt weicht von der Karte ab | neu: Welt gegen Karte je Feld | unter 5 cm, außer an Bauwerken |
| sieht falsch aus | Bilder aus Sicht der Figur, vorher und nachher; Bildrunde; Nahtrunde; zweiter Prüfer | dein Urteil |

**Ausgangswerte heute:**
- Sturzkarte: A 1, B 19, C 7, E 31, F 278, G 49 und I 7 Stellen.
- Höfe steiler als 10 %: 4.704 Nachbarstellen.
- Welt weicht von der Karte ab: an 2 bis 4 % der Felder um mehr als 0,5 m.

## 5. Schritte, je mit Bildern für dich

| Schritt | Was | Du siehst |
|---|---|---|
| 1 | Selbstprüfung und Vergleich erweitern (Werkzeuge zuerst) | nur Zahlen |
| 2 | G5 und G6: Arten und Grundstücke. Neuer Generator in eigener Datei, Ausgabe in einen Probe-Ordner | Plan der Grundstücke über der Karte, an drei Stellen vergrößert |
| 3 | G7 und G8: Erdbau, Bauwerke, Ausgabe | 6 Bilder aus Sicht der Figur, vorher und nachher: Hafen am Wasser, Höfe im Ostkreuz, Kanalhang, Meile, Bahnhof, Platte |
| 4 | G9: Die Welt liest die neue Karte, eine Schicht nach der anderen fällt weg, jede gemessen | dieselben 6 Stellen, dazu Bildrunde und Nahtrunde |
| 5 | Übernahme als Arbeitskarte nach deinem Okay, Stand davor gesichert | Spieldatei |

Die Arbeitskarte bleibt bis Schritt 5 unberührt. Nach jedem Schritt kannst du einschreiten.

**Ehrlich zur Zeit:** Schritt 1 und 2 sind heute realistisch, Schritt 3 vielleicht. Schritt 4 ist der größte Umbau.

## 6. Was der Projektinhaber entscheidet
1. **Arten der Freiflächen** (G5): Hinterhof, Vorgarten, Platz, Werksgelände, Lagerplatz, Brache, Parkplatz. Fehlt etwas, oder ist etwas zu viel?
2. **Höchstes Gefälle** für Hof und Grundstück 4 %, für Werksgelände 3 %. Darüber gibt es Mauer oder Böschung an der Grenze. Passt das?
3. **Grenze zwischen Böschung und Mauer:** bis 0,6 m Böschung, darüber Mauer. Lieber mehr Mauern (Stadt) oder mehr Böschungen (grüner)?
4. **Okay für Schritt 1 und 2?**

## Quellen

| Quelle | Was übernommen | Stand |
|---|---|---|
| `ursachen.md` 5 (Designfehler), U2, U3 | Erdbau nach Nutzung im Generator; Höhe an einem Ort; Bauwerke an Nähten | Grundlage |
| Entscheidung 11:16 | Topografie bleibt; Generator neu mit den Erfahrungen | Grundlage |
| Kartenregeln H3, K16, A25, O7; Straßenbau S20 bis S22, Bord, Querneigung | Hanggeschoss, Treppen, ebene Sportplätze, Steigung, Kreuzungen eben | Abschnitt 2 |
| Zäune-Studie 3, 4 (Grenzlinien als Daten), Z1 bis Z7 | Mauern an Grenzen; jede Grenze hat einen Grund; Kaimauer leitet der Generator ab | G6, G7 |
| Bewegungsregel (`bewegung.md`) | Stufe 0,6 m; Kletterhöhen; kein Maß 2,9 bis 3,4 m | Abschnitt 2 |
| Architektur 1, 5·1 | Geschosshöhe, Sockel, Tür, Durchfahrt | G7 Haus |
| re3-Studie Teil D (R1), 25, 31, 37; GTA-2-Studie 2 | Höhe überall eine echte Zahl, aus einer Quelle; Rampen und Treppen als Bausteine; Zonen nach Charakter | G7, G8 |
| World Creation Bible 23 | Makro vor Meso vor Mikro | Reihenfolge G1 bis G9 |
| Fehlerliste F17, F35, F37; Arbeitsweise ab 10:49 | Bedeutung der Daten prüfen; Stufen nur an Grenzen; Bilder vor der Übernahme; zweiter Prüfer | Ablauf |
| Bericht des zweiten Prüfers zum Zettel „zwei Schichten“ | Damm, Kräne und Tanks in `haus`; vorhandene Grenzdaten; Ausgabe nur alle 12 m; Nebennetz und Häuser hängen am Gelände | G5, G6, G8, Abschnitt 4 |

## Annahmen
- **A1 – Erdbau, ohne Häuser zu verschieben:** Geprüft (11:20): Die Fußböden der Häuser eines Blocks liegen im Median nur 1,0 m auseinander, bei 90 % der Blöcke unter 3,7 m. 118 von 136 Blöcken brauchen also höchstens eine Stufe. **Die 18 Blöcke mit über 3 m** (bis 15,4 m) brauchen Mauern an Grundstücksgrenzen oder mehrere Terrassen. Dort zuerst hinsehen.
- **A2 – Grundstücke von der Straßenfront:** Geprüft: 88 % der 1.234 echten Häuser haben den Eingang bis 6 m an Gehweg oder Straße. Für den Rest (Hinterhäuser 17, Platte, Hallen) braucht es eine eigene Regel, die in Schritt 2 im Bild geprüft wird.
- **A3 – Bewährte Teile bleiben gleich:** Gerüst, Nebennetz, Läden und Sonderbauten bleiben unverändert, wenn G1 bis G4 gleich bleiben. **Nicht geprüft.** Der neue Generator muss mit den alten Schritten G1 bis G4 zuerst dieselbe Karte erzeugen; das zeigt der Vergleich vor allem Neuen.
- **A4 – Größe der Spieldatei:** Die volle Auflösung (589.824 Höhen) passt in die Spieldatei. **Nicht gemessen.** Wird in Schritt 1 gemessen.
- **A5 – Kein Verlust an Häusern:** Häuser, die heute wegen Steilheit fehlen, bleiben auch weiterhin weg, weil G4 unverändert bleibt. Erst ein späterer Schritt könnte sie zulassen.
- **A6 – Höfe sind Hausgrundstücke:** Die heutigen „Hof“-Felder (68.164) gehören überwiegend zu Hausgrundstücken. Ein Teil ist Werks- und Lagergelände, zum Beispiel die 8,3-ha-Fläche im Ostkreuz. **Nicht gemessen**, wie viel; das zeigt G5.

## Zweiter Prüfer
(Bericht folgt; erst danach geht der Zettel an den Projektinhaber)
