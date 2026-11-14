# THE BLOCK – Bauzettel: Karte V1 in zwei Schichten (Entwurf 1, 14.11.2026, 10:52)

**Stand: zum Okay. Gebaut ist nichts davon.** Skizze: `art/plan/zwei-schichten.png`.

Auftrag: „Mach. Ich will heute einfach endlich mal mit der Map als erste Version fertig werden, da sitzen wir schon viel zu lange dran..“ (10:49).
Vorgeschichte: Rückbau B1 (10:17), Variante B (10:17), Ursachenanalyse (`ursachen.md`), Frage „zweiter Generator“ (10:36), Arbeitsweise ab 10:49.
Ersetzt `bauzettel-gelaende-flach.md` (ist hier Schritt 1) und `bauzettel-generator.md` (zurückgebaut).

## 1. Was „Karte V1 fertig“ heute heißt
**Die Stadt steht:**
- **Gelände:** flach, mit einer echten Kante.
- **Höhe:** kommt an einem einzigen Ort zustande, im Generator.
- **Grundstücke und Grenzen:** Mauern, Zäune, Hecken, Kai, Ballfänge, als schlichte Körper ohne neue Bilder.

**Nicht heute** (Stücke 4 bis 7 aus `bauzettel-karte-v1.md`, zusammen rund 35 Bilder):
- Bäume und Grün
- Straßenleben
- Licht und Nacht
- Kesselhaus
- gezeichnete Autos

Das ehrlich vorab: Alles zusammen an einem Tag schaffe ich nicht sorgfältig. Das hieße wieder Flicken.

## 2. Schritte (je Schritt ein Bild für den Projektinhaber, dann erst weiter)

| Schritt | Was | Du siehst | Ende |
|---|---|---|---|
| **1 Gelände flach (Probe)** | In einer Kopie des Projekts: `CFG['gelaende']` neu (Abschnitt 3), Karte und Welt erzeugen. Arbeitskarte unberührt | 6 Bilder vorher/nachher aus Sicht der Figur: Hafen, Meile, Kanal, Bahnhof, Hang, Platte. Dazu Kartenvergleich und Sturzkarte | dein Okay → Probe wird Arbeitskarte (Stand davor gesichert) |
| **2 Welt-Schichten abbauen** | Je Schicht in `welt_gelaende.py` und `welt_bau.py` messen, wie viele Felder sie noch um mehr als 5 cm ändert. Schichten mit (fast) nichts zu tun: raus. Schichten, die noch arbeiten: ihre Regel in den Generator (Schicht 1), dann raus | Liste je Schicht: vorher/nachher; Bild nur, wo man es sieht | Sturzkarte nicht schlechter als nach Schritt 1 |
| **3 Schicht 2 im Hafen** | Neues Werkzeug `tools/karte_details.py`: Grundstücke je Haus (Block nach nächstem Haus geteilt); Grenzlinien nach Zäune-Studie (Klasse, Bauart, Höhe, Durchlässe) nur an Grundstücks-, Block- und Straßenkanten; Kaimauer mit Pollern, Treppen, Leitern; Ballfänge. Datei `art/karte2/details.json`; die Welt zeichnet sie als schlichte Körper | 6 Bilder im Hafen | dein Okay |
| **4 Schicht 2 ganze Stadt** | dieselben Regeln, alle Viertel; offene Fragen der Zäune-Studie vorher kurz zur Entscheidung | Bildrunde (55 Stellen) und Nahtrunde, zweiter Prüfer schaut sie an | Lieferung Karte V1 |

## 3. Gelände (Schritt 1, aus `bauzettel-gelaende-flach.md`)

| | heute | neu |
|---|---|---|
| Stadt von Süd nach Nord | 1 → 23 m | 2 → etwa 8 m |
| Kanal, Wallgraben | Täler von 174 m Breite | keine Täler: Ufermauer, wenig Böschung |
| Buckel | Hub 1,6 m | 0,4 m |
| Hang zur Platte | 23 → 34 m | 8 → 20 m, Form wie heute |
| Platte | 34–36 m | 20–21 m |

Offen aus dem Zettel „Flaches Gelände“: Höhe der Kante (12 m) und Ufermauer statt Tal. Beides als Vorschlag übernommen; Einwand bitte beim Okay.

## 4. Was nicht angefasst wird
- Lage, Viertel, Straßen-Gerüst, Häuser, Läden: Der Kartenvergleich zeigt, ob sich doch etwas verschiebt.
- Ladenfronten, Entwickler-Menü, Bewegungsregel und Klettern: Sie kommen erst, wenn die Stadt steht.

## 5. Was unbemerkt falsch sein kann und womit gemessen wird

| Risiko | Messung |
|---|---|
| Straßen-Gerüst verschiebt sich mit dem neuen Gelände | `karte_vergleich.py`: jede verschobene Gerüststraße und jeder verlorene Laden einzeln |
| Brücken zu niedrig über Wasser und Straße | K1 lichte Höhe, K5 bis K8 |
| Ufermauer am Hangfuß zu hoch | `pruef_ebenen.py` Abschnitt 6, `kantenhoehen.py` |
| Welt-Schicht entfernt, die doch etwas tat | Zähler je Schicht (neu, vor Schritt 2); Sturzkarte vorher/nachher |
| Grundstücke unsinnig (Haus ohne Grundstück, Grundstück quer über die Straße) | neue Prüfung in `karte_details.py`: jedes Haus genau ein Grundstück, jedes Grundstück in einem Block, jede Tür erreichbar |
| Zaun sperrt Tür, Durchgang oder Straße | `pruef_wege` W1, W2; Zäune-Studie Prüfregeln Z1 bis Z5 |
| Kante im Nirgendwo (F37) | Grenzen nur auf Grundstücks-, Block- oder Straßenkanten: Prüfung, dass jede Grenzlinie auf einer solchen Kante liegt |
| sieht falsch aus | Bilder je Schritt, Bildrunde, zweiter Prüfer |

## 6. Was der Projektinhaber entscheidet
1. Passt „Karte V1 heute = die Stadt steht“ (Abschnitt 1)? Oder gehört für dich etwas aus den Stücken 4 bis 7 zwingend dazu?
2. Okay für Schritt 1 (Probe Gelände flach)?

## Quellen

| Quelle | Was übernommen | Stand |
|---|---|---|
| `ursachen.md` (U1 bis U4) | Gefälle als Hauptursache; Höhe an einem Ort; keine siebte Schicht | Grundlage |
| Entscheidungen 10:17 (Variante B), 10:10 (wenige Höhenunterschiede), 10:36 (zweiter Generator) | Aufbau in zwei Schichten | Grundlage |
| `bauzettel-gelaende-flach.md` | Werte für das Gelände | Schritt 1 |
| Zäune-Studie 3, 4, 7.5; Prüfregeln Z1 bis Z5 | Klassen, Bauarten, Höhen, Durchlässe; „kein Zaun ohne Grund“ | Schritte 3 und 4 |
| `bauzettel-karte-v1.md` (Stücke, Designgrundlagen 1a) | Umfang V1; Stücke 4 bis 7 später | Abschnitt 1 |
| re3-Studie 25, 31, 37; Teil D (R1) | wenige klare Höhen; Kleinkram nach Fläche; eine Quelle für Höhe | Schritte 1 bis 3 |
| World Creation Bible 23 (Makro vor Meso vor Mikro) | Reihenfolge Gelände → Grundstücke/Grenzen → Kleinkram | Schritte |
| Arbeitsweise ab 10:49, F37 | kleine Schritte, Bilder, zweiter Prüfer | Ablauf |

## Annahmen
- **A1 – Grundstücke aus Blöcken:** Grundstücke lassen sich je Block ableiten, indem jedes Feld dem nächsten Haus zugeordnet wird.
  - Geprüft (10:52): 155 Blöcke zwischen Straße, Gehweg und Wasser. 144 davon haben Häuser, im Median 7 Häuser und 4.522 m². Kein Haus liegt außerhalb eines Blocks.
  - **Nicht geprüft:** ob die Teilung im Bild wie Grundstücke aussieht. Das zeigt Schritt 3.
  - **Bekannt:** Ein Block hat 32 ha und enthält die 8,3-ha-Hof-Fläche (Ostkreuz und Hafen). Dort braucht es eine eigene Regel (Werks- und Lagergelände statt Hausgrundstücke). Das wird in Schritt 3 entschieden.
- **A2 – Straßen-Gerüst bleibt:** Das Straßen-Gerüst bleibt bei flacherem Gelände gleich. **Nicht geprüft**; der Kartenvergleich zeigt es in Schritt 1.
- **A3 – Welt-Schichten werden überflüssig:** Die meisten Welt-Schichten tun bei flachem Gelände fast nichts mehr. **Nicht geprüft**; der Zähler in Schritt 2 zeigt es.
- **A4 – Gelände-Raster:** Das Gelände-Raster des Generators hat nur alle 12 m einen Punkt. Bei flachem Gelände reicht das. Am Hang zur Platte vielleicht nicht; dort zeigt es die Sturzkarte in Schritt 1.
- **A5 – Bilder:** Für Grenzen und Kai reichen schlichte Körper in den Farben des Welt-Kits. Neue Bilder kommen erst, wenn du sie willst.

## Zweiter Prüfer
(folgt)
