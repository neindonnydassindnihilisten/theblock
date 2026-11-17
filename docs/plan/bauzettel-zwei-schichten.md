# THE BLOCK – Bauzettel: Karte V1 in zwei Schichten (Entwurf 2, 14.11.2026, 10:52; nach dem zweiten Prüfer überarbeitet)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Karte V1 in zwei Schichten (14.11.), vor dem harten Reset. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Stand: zum Okay. Gebaut ist nichts davon.** Skizze: `art/plan/zwei-schichten.png`.

- **Auftrag:** „Mach. Ich will heute einfach endlich mal mit der Map als erste Version fertig werden, da sitzen wir schon viel zu lange dran..“ (10:49).
- **Vorgeschichte:** Rückbau B1 (10:17), Variante B (10:17), Ursachenanalyse (`ursachen.md`), Frage „zweiter Generator“ (10:36), Arbeitsweise ab 10:49.
- **Ersetzt** `bauzettel-gelaende-flach.md` (ist hier Schritt 1) und `bauzettel-generator.md` (zurückgebaut).

## 1. Was heute geht

**Ziel von Karte V1: Die Stadt steht.**
- **Gelände:** flach, mit einer echten Kante.
- **Höhe:** kommt an einem einzigen Ort zustande, im Generator.
- **Grundstücke und Grenzen:** Mauern, Zäune, Hecken, Kai, Ballfänge, als schlichte Körper ohne neue Bilder.

**Heute realistisch: nur Schritt 1 (Gelände), sauber und mit Bildern.** Bleibt Zeit, dann Schritt 2. Der zweite Prüfer hält den ganzen Plan für einen Tag für unrealistisch, und er hat recht. Schicht 2 braucht zuerst eine neue Regel für Grundstücke (A1).

**Ebenfalls nicht heute** (Stücke 4 bis 7 aus `bauzettel-karte-v1.md`, zusammen rund 35 Bilder):
- Bäume und Grün
- Straßenleben
- Licht und Nacht
- Kesselhaus
- gezeichnete Autos

## 2. Schritte (je Schritt Bilder für den Projektinhaber, dann erst weiter)

| Schritt | Was | Du siehst | Ende |
|---|---|---|---|
| **1 Gelände flach (Probe)** | In einer Kopie des Projekts. `CFG['gelaende']` neu **und Code in `tools/gelaende.py`**: Tal ohne Mindestbreite, Ufermauer statt Talhang, keine Wellen mehr über 16 m, schwächere Glättung an der Kante, Hangkante an einer Grenze statt am Rauschen. Dann `karte2_stufe1.py` (schreibt `hoehe.npy`, bisher vom 12.11.), dann Generator und Welt. Die Arbeitskarte bleibt unberührt | 6 Bilder vorher/nachher aus Sicht der Figur: Hafen, Meile, Kanal, Bahnhof, Hang, Platte. Dazu Kartenvergleich (erweitert) und Sturzkarte | dein Okay → die Probe wird Arbeitskarte, der Stand davor wird gesichert |
| **2 Welt-Schichten abbauen** | Je Schicht in `welt_gelaende.py` und `welt_bau.py` messen, wie viele Felder sie noch um mehr als 5 cm ändert. Schichten ohne Arbeit: raus. Schichten, die noch arbeiten: ihre Regel in den Generator (Schicht 1), dann raus | Liste je Schicht vorher/nachher; Bild nur, wo man es sieht | Sturzkarte nicht schlechter als nach Schritt 1 |
| **3 Schicht 2 im Hafen** | Neues Werkzeug `tools/karte_details.py`:<br>· Grundstücke nach neuer Regel (A1)<br>· Grenzlinien nach der Zäune-Studie (Klasse, Bauart, Höhe, Durchlässe), nur an Grundstücks-, Block- und Straßenkanten<br>· Poller, Treppen, Leitern, Ballfänge<br>Die **Kaimauer selbst (ihre Höhe) gehört in Schicht 1**, nicht hierher. `details.json` entsteht bei jedem Kartenlauf neu, nie von Hand | 6 Bilder im Hafen | dein Okay |
| **4 Schicht 2 ganze Stadt** | dieselben Regeln für alle Viertel; die offenen Fragen der Zäune-Studie vorher kurz zur Entscheidung | Bildrunde (55 Stellen) und Nahtrunde, zweiter Prüfer schaut sie an | Lieferung Karte V1 |

## 3. Gelände (Schritt 1)

| | heute | neu |
|---|---|---|
| Stadt von Süd nach Nord | 1 → 23 m | 2 → etwa 8 m |
| Kanal, Wallgraben | Täler von 174 m Breite | keine Täler: Ufermauer, wenig Böschung |
| Buckel | Hub 1,6 m, dazu Wellen ±2,2 m über 16 m | 0,4 m, keine Wellen mehr über 16 m |
| Hang zur Platte | 23 → 34 m, Kante aus Rauschen | 8 → 20 m, Kante an einer Grenze (Frage 2) |
| Platte | 34–36 m | 20–21 m |

## 4. Was bleibt und was sich ändern kann
- **Bleibt:** Lage, Viertel und das Straßen-Gerüst. Dessen Koordinaten stehen fest in der Beschreibung.
- **Kann sich ändern:** Nebenstraßen und Häuser. Der Generator verwirft Nebenstraßen über 22 % Steigung und Häuser auf mehr als 3 m Höhenunterschied (`stadtgen.py` Z. 419, Z. 649). Mit flachem Gelände werden etwa 15 ha bisher steiler Wiese bebaubar, und das Nebennetz kann sich verschieben. „Häuser und Läden bleiben“ kann ich nicht zusagen. Entscheidung dazu: Abschnitt 6, Frage 3.
- **Nicht angefasst:** Ladenfronten, Entwickler-Menü, Bewegungsregel und Klettern.

## 5. Was unbemerkt falsch sein kann und womit gemessen wird

| Risiko | Messung |
|---|---|
| Gerüst oder Nebennetz verschiebt sich | `karte_vergleich.py` **erweitern:** Lage der Straßen statt nur Länge je Name; neue und verlorene Häuser, Läden und Sonderbauten einzeln |
| Bahn zu hoch oder zu niedrig (Damm 6,0 m, Hochbahn 6,5 m über Gelände) | Maßvergleich M1b und M4, lichte Höhe über Straßen |
| Brücken zu niedrig über Wasser und Straße | K1 lichte Höhe (**erweitern um Wasser**), K5 bis K8 |
| Ufermauer am Hangfuß zu hoch | `pruef_ebenen.py` Abschnitt 6, `kantenhoehen.py` |
| Hangkante doch im Nirgendwo | Bild am Hang; die Kante liegt auf der gewählten Grenze (Messung im Generator) |
| Welt-Schicht entfernt, die doch etwas tat | Zähler je Schicht (neu, vor Schritt 2); Sturzkarte vorher/nachher |
| Grundstücke unsinnig | neue Prüfung in `karte_details.py`: jedes echte Haus genau ein Grundstück; keins auf Wiese, Bahndamm oder Kran; vorhandene Grenzen (Werksmauer, G1–G6) nicht doppelt |
| Zaun sperrt Tür, Durchgang oder Straße; Zaun ohne Grund | `pruef_wege` W1, W2; Zäune-Studie **Z1 bis Z7** (Z7: jede Grenze hat einen Grund) |
| Kante im Nirgendwo (F37) | Prüfung, dass jede Grenzlinie auf einer Grundstücks-, Block- oder Straßenkante liegt |
| sieht falsch aus | Bilder je Schritt, Bildrunde, zweiter Prüfer |

## 6. Was der Projektinhaber entscheidet
1. **Heute nur Schritt 1** (Gelände), Schicht 2 danach. Einverstanden?
2. **Hangkante an einer Grenze.** Vorschlag: Die Kante folgt der Fernbahn. Der Bahndamm ist dann die Grenze zwischen der Stadt unten und der Platte oben, statt einer Linie aus Rauschen.
3. **Neue Häuser auf bisher steilen Wiesen (etwa 15 ha):**
   - zulassen: Der Generator bebaut sie, die Stadt wird dichter;
   - oder als Grün behalten: Die Karte bleibt näher am heutigen Stand.
4. **Okay für Schritt 1** (Probe)?

## Quellen

| Quelle | Was übernommen | Stand |
|---|---|---|
| `ursachen.md` (U1 bis U4) | Gefälle als Hauptursache; Höhe an einem Ort; keine siebte Schicht | Grundlage |
| Entscheidungen 10:17 (Variante B), 10:10 (wenige Höhenunterschiede), 10:36 (zweiter Generator) | Aufbau in zwei Schichten | Grundlage |
| `bauzettel-gelaende-flach.md` | Werte für das Gelände | Schritt 1 |
| Zäune-Studie 3, 4, 7.5; Prüfregeln Z1 bis Z7 | Klassen, Bauarten, Höhen, Durchlässe; „kein Zaun ohne Grund“; Kaimauer leitet der Generator ab | Schritte 1, 3, 4 |
| `bauzettel-karte-v1.md` (Stücke, Designgrundlagen 1a) | Umfang V1; Stücke 4 bis 7 später | Abschnitt 1 |
| re3-Studie 25, 31, 37; Teil D (R1) | wenige klare Höhen; Kleinkram nach Fläche; eine Quelle für Höhe | Schritte 1 bis 3 |
| World Creation Bible 23 (Makro vor Meso vor Mikro) | Reihenfolge Gelände → Grundstücke/Grenzen → Kleinkram | Schritte |
| Arbeitsweise ab 10:49, F37 | kleine Schritte, Bilder, zweiter Prüfer | Ablauf |

## Annahmen
- **A1 – Grundstücke: Meine erste Regel war falsch.**
  - Ich hatte geplant, jedes Feld eines Blocks dem nächsten Haus zuzuordnen. Der zweite Prüfer hat nachgerechnet:
    - 63 % der Blockfläche sind Wiese.
    - In `haus` stehen auch 48 Stücke Bahndamm, dazu Kräne, Tanks und Buden. Sie bekämen 98 von 260 ha.
    - Das größte Grundstück wäre 15,8 ha groß und 1,1 km lang, ein Imbiss bekäme 5 ha.
    - Das Kesselhaus besteht aus 3 Einträgen.
  - Auch meine Angabe „32-ha-Block mit der 8,3-ha-Hof-Fläche“ war falsch. Die Hoffläche liegt im Ostkreuz, in einem Block von 19,2 ha. Der 32-ha-Block ist Wiese am Westrand.
  - **Neue Regel vor Schritt 3:**
    - nur echte Häuser
    - nur bebaute Fläche
    - vorhandene Grenzdaten zuerst: Werksmauer (939 m), `werk.mauern`, Grundstücke G1–G6, Höfe der Sonderbauten
- **A2 – Nur das Gerüst bleibt sicher.** Nebennetz und Häuser hängen am Gelände (Abschnitt 4). Der erweiterte Kartenvergleich zeigt in Schritt 1, was sich ändert.
- **A3 – Welt-Schichten:** Die meisten tun bei flachem Gelände fast nichts mehr. **Nicht geprüft**; der Zähler in Schritt 2 zeigt es.
- **A4 – Gelände-Raster: halb richtig.** Der Generator rechnet je Feld (3 m). Nur die Ausgabe in die Karte nimmt jeden 4. Wert, ohne Mittelung (`stadtgen.py` Z. 1636). Am Hang zur Platte prüfen, ob das reicht.
- **A5 – Bilder:** Für Grenzen und Kai reichen schlichte Körper in den Farben des Welt-Kits. Neue Bilder kommen erst, wenn du sie willst.

## Zweiter Prüfer
**Unabhängiger Agent, Bericht vom 14.11.,** gegen die Daten gerechnet. Drei seiner Kernaussagen habe ich selbst nachgeprüft, alle drei stimmen:
- Der Generator verwirft steile Nebenstraßen (Z. 419) und Häuser über 3 m (Z. 649).
- `hoehe.npy` ist vom 12.11. und wird von `karte2_stufe1.py` geschrieben.
- Die Wellen über 16 m stehen in `gelaende.py` Z. 99.

| Punkt | Befund | Folge im Zettel |
|---|---|---|
| Zahlen der Blöcke | stimmen (Median 7,5 statt 7 Häuser) | – |
| 32-ha-Block mit 8,3-ha-Hof | falsch | A1 berichtigt |
| A1 nächstes Haus | Unsinn: Wiese, Bahndamm und Kräne stehen in `haus` | neue Regel vor Schritt 3 |
| A2 Netz und Häuser bleiben | nur das Gerüst bleibt; Nebennetz und Häuser hängen am Gelände | Abschnitt 4, Frage 3 |
| A4 Raster | Generator rechnet je Feld, Ausgabe nur jeden 4. Wert | A4 berichtigt |
| Gelände nur über `CFG` | nein: Talbreite, Glättung, Wellen und Hangkante stehen im Code | Schritt 1 erweitert |
| `hoehe.npy` | wird nur von `karte2_stufe1.py` neu geschrieben | Schritt 1 erweitert |
| Hangkante folgt Rauschen | Kante im Nirgendwo (F37-Muster) | Frage 2 |
| vorhandene Grenzdaten | Werksmauer, `werk.mauern`, G1–G6, Höfe der Sonderbauten fehlen im Plan | A1, Schritt 3 |
| Kaimauer in Schicht 2 | Höhe entstünde wieder an zwei Orten | in Schicht 1 |
| Bahn | Damm und Hochbahn hängen am Gelände, kein Abgleich vorgesehen | Risiko ergänzt |
| Prüfungen | Kartenvergleich misst nur Länge; K1 nicht über Wasser; Z1–Z7 statt Z1–Z5 | Risiken ergänzt |
| ein Tag | unrealistisch | heute nur Schritt 1 |
