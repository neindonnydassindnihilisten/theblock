# THE BLOCK – Bewegungsregel: gehen, klettern, fallen (Entwurf 1, 14.11.2026, 02:35)

**Stand: Entwurf zum Okay. Gebaut ist nichts davon (F8: keine Mechanik ohne Auftrag).**

Entscheidungen, auf denen der Entwurf steht (Wortlaut in `entscheidungen.md`):
- 01:52: eigene Bewegungsregel neu entwerfen
- 02:14: klettern überall, wo man in echt klettern könnte; Grenze über Figurwerte wie San Andreas; kein Wegweiser
- 02:20: Stangen, Laternen, Regenrinnen als zweite Stufe; Figurwerte aus Essen, Sport und Ware (eigenes System „Körper“)
- 02:24 und 02:25: alle Figuren nach derselben Regel; Ungesunde und Übergewichtige klettern begrenzt, nicht gar nicht; daraus dynamisches Entkommen
- 02:28: Verfolger behindern

Grundlage: `kletter-studie.md` (San Andreas im Wortlaut, Originaldaten, Webrecherche), Messung `tools/kantenhoehen.py`.

## 1. Was heute im Motor ist und was daran falsch ist

- **Hinauf:** höchstens 0,6 m je Schritt (`STUFE_HOCH`); jede höhere Kante ist eine Wand.
- **Hinab:** man geht bis 1,5 m einfach hinunter, ohne zu fallen.
- **Körper:** Ein Körper sperrt, wenn er zwischen 0,35 m und 2 m über den Füßen liegt.
- **Sprung:** 3,6 m/s bei Schwerkraft 11 m/s², Scheitel 0,59 m. Kein Klettern, kein Fallschaden.
- **Passanten** haben eine eigene Kopie derselben Grenzen.

**Folge:** Jede Kante über 0,6 m ist heute ein Fehler für die Prüfer (Sturzkarte C, E, I, Kai). Mit Klettern ist sie Spiel.

## 2. Was die Messung zeigt (14.11., 02:33, `tools/kantenhoehen.py`)

| Kante | Median | Anteil, den eine fitte Figur schafft (bis 3,2 m) | Bemerkung |
|---|---|---|---|
| Kai (Wasser–Land, 567 Feldkanten) | 1,77 m | 93 % | gemessen zum Boden unter dem Wasser, nicht zur Wasserfläche (A4) |
| Bodenstufen sonst (191) | 0,01 m | 100 % | fast alle flach |
| Wartehäuschen, Telefon | 2,30 m | 100 % | Dach erreichbar |
| Bude, Imbiss, Supermarkt, Schuppen am Ufer | 3,26–3,40 m | 11–45 % | **knapp darüber** |
| Mauer (379 Stücke) | 3,50 m | 22 % | die hohe Werkmauer; Lücken niedriger |
| Hochbahn-Stütze | 5,35 m | 0 % | erst in Stufe 2 (Stange) |
| Häuser (Altbau, Platte, Kern …) | 13–19 m | 0 % | erst in Stufe 2 (Regenrinne, Feuertreppe) |
| Brückenplatten, Rand über Boden | 3–24 m | wenig | Fallhöhen; Ring über dem Strom etwa 23 m |

**Was daraus folgt:**
- Die Stadt hat heute **kaum Kanten in Kletterhöhe**: fast nur Kai, Wartehäuschen und Telefone.
- Die Buden liegen mit etwa 3,3 m knapp über der Grenze. Das sieht gewollt aus, ist aber Zufall.
- Zäune, Tonnen, Container, Vordächer und Hofmauern fehlen in der Welt noch ganz (`systeme.md`).

Wie bei Dying Light gilt: **Die Stadtmaße müssen zur Figur passen.** Das gehört in Bauzettel B (Abschnitt 7).

## 3. Die Regel

### 3.1 Eine Regel für alle Figuren
Spieler, Passanten, Polizei und Gegner gehen, klettern und fallen nach derselben Funktion. Was sich unterscheidet, sind nur die **Werte der Figur**.
- **Fitness**, aus dem System „Körper“: Sport hebt sie, Ware und Rauchen senken sie.
- **Gewicht** aus dem Essen.
- **Last:** Beute oder Tasche auf dem Rücken.

Der Kletterteil liest diese Werte nur. Wie Essen, Sport und Ware sie ändern, kommt im Entwurf „Körper“.

### 3.2 Prüfraum vor der Figur statt gesetzter Griffe
Das Prinzip kommt von San Andreas und Dying Light: **Kanten werden errechnet, nicht von Hand gesetzt.**

Wenn die Figur gegen eine Kante läuft oder springt, prüft der Motor einen Raum vor ihr. Er ist 0,8 m breit, reicht 1,5 m nach vorn und geht bis 3,5 m nach oben. Gelesen wird aus dem, was es schon gibt:
- Boden mit Bruchkanten
- Oberkanten der Körper mit Kollision
- Brückenplatten
- später Dinge wie Tonnen, Container und Zäune

Daraus ergeben sich drei Werte:
1. **Kantenhöhe:** Höhe der ersten Fläche, auf der man stehen kann, über den Füßen.
2. **Platz oben:** Ist über der Kante 1,8 m frei?
3. **Dicke:** Fällt es hinter der Kante innerhalb von 1,3 m wieder ab?

| Ergebnis | Wann | Was die Figur tut |
|---|---|---|
| **Stufe** | Kante bis 0,6 m | geht weiter |
| **Drüber** | Kante bis 1,3 m und dahinter Luft (Geländer, Zaun, Mäuerchen) | flankt hinüber, im Rennen ohne Halt |
| **Hochziehen** | Kante bis zur eigenen Grenze (3.3), oben Platz | greift, zieht sich hoch, steht oben |
| **Hängen** | Kante höher als 1,4 m über der Hand im Sprung | hängt erst, dann hoch, seitlich oder loslassen (seitlich hangeln: Stufe 2) |
| **Zu hoch** | über der Grenze oder oben kein Platz | Wand wie heute |

**Gesperrt** sind nur Dinge, an denen man auch in echt nicht hochkommt:
- glatte Flächen ohne Halt: Glas, Schaufenster, glatte Stütze
- Menschen und fahrende Fahrzeuge
- vorerst alles, was nur über Stange oder Rinne ginge (Stufe 2)

Die Liste ist eine Tabelle neben `PREIS` (R15), keine Sonderfälle im Code.

### 3.3 Grenzen nach Figurwerten (Vorschlag)

| Figur | aus dem Stand | aus dem Sprung | Tempo beim Hochziehen | Drüber im Rennen |
|---|---|---|---|---|
| fit | 2,8 m | 3,2 m | schnell | ja |
| normal | 2,3 m | 2,7 m | normal | ja |
| ungesund oder schwer (begrenzt) | 1,5 m | 1,7 m | langsam, laut | nur bis 1,0 m |
| mit Last (Beute) | eine Stufe schlechter | | | |

- Die Werte kommen aus San Andreas: Dort fällt mit jeder Fett- oder Muskelstufe eine Kugelreihe weg, je etwa 0,5 m.
- Zwischen den drei Zeilen wird stufenlos gerechnet. Wer ein bisschen trainiert, kommt ein bisschen höher.

**Folge für das Entkommen:**
- Fitte Figuren kommen über Hofmauern, Zäune und Wartehäuschen.
- Normale Figuren kommen über Zäune und niedrige Mauern.
- Schwere Figuren kommen über Geländer und Mäuerchen.

### 3.4 Runter und Fallen

**Hinunter:**
- **Bis 0,6 m** geht man einfach hinunter, wie eine Stufe. Heute sind es 1,5 m.
- **An der Kante:** Gehen ohne Rennen über die Kante heißt hinsetzen und hinablassen, wie „Parkour runter“ bei AC Unity. Gegenüber dem Fallen spart das gut 1,5 m.
- **Rennen über die Kante** heißt springen.
- **Taste halten** lässt bis zur tiefsten sicheren Stelle hinab, wie bei AC Shadows.

**Fallhöhen**, umgerechnet aus San Andreas und Vice City in Meter. In Metern bleiben sie gleich, egal welche Schwerkraft wir wählen:

| Fallhöhe | Was passiert |
|---|---|
| bis 0,6 m | Stufe |
| 0,6 bis 4 m | landen; im Rennen abrollen, sonst kurz in die Knie |
| 4 bis 10 m | Schaden, wachsend: bei 10 m etwa ein Fünftel des Lebens |
| über 10 m | umfallen und liegen bleiben (SA 0,7 s), Schaden etwa die Hälfte bei 20 m |
| sehr hoch, etwa 40 m | fast tödlich |
| ins Wasser | kein Schaden (A5) |

**Landen macht Lärm.** Andere Figuren hören es im Umkreis von etwa 50 m (SA: 55 bis 75 m). Ein hartes Landen ist lauter. Das gehört zur Verfolgung: Wer leise runter will, lässt sich hinab.

### 3.5 Verfolgung und Entkommen
- **Kletterkanten als Verbindungen:** Die Wegesuche der Figuren kennt Kletterkanten als Verbindungen mit Höhe und Art (Stufe, drüber, hochziehen, runter). Jede Figur nimmt nur die, die sie nach 3.3 schafft.
- **Wer nicht mitkommt,** sucht den Weg außen herum. Ist der viel länger, gibt er ab. Das passt zur Fahndung: In GTA 3 laufen je Stufe nur so viele Polizisten mit, wie die Stufe erlaubt, und der am weitesten entfernte wird abgelöst (re3-Studie 8).
- **Verfolger behindern (02:28):** Verbindungen können sich während des Spiels ändern.
  - Container geschoben: Durchgang zu.
  - Leiter umgetreten: Kante zu hoch.
  - Tor zugezogen: Weg zu.

  Der Entwurf sieht nur diese Grundlage vor. Die einzelnen Einfälle kommen je zum Okay (`ideen.md`).
- **Gegner müssen klettern können** (Lehre aus Dying Light). Sonst ist Weglaufen zu leicht. Fitte Gegner kommen mit, schwere bleiben zurück. So wird es dynamisch.

### 3.6 Schwerkraft und Sprung (Entscheidung offen)

| | Heute | San Andreas | echt |
|---|---|---|---|
| Schwerkraft | 11 m/s² | 20 m/s² | 9,8 m/s² |
| Sprung (Scheitel) | 0,59 m | 0,92 m | etwa 0,5 m |
| Gefühl | weich, schwebend | schnell und knackig | |

Vorschlag: so wie San Andreas, schneller und knackiger. Der Spieler fällt dann so schnell, wie es sich in GTA anfühlt. Die Fallhöhen in 3.4 bleiben in Metern gleich.

## 4. Was das im Motor ersetzt
- **Eine Funktion für alle Figuren:** gehen, Stufe, klettern, fallen. `STUFE_HOCH`, das Höhenfenster in `blockiert` (0,35 bis 2 m) und die Kopie bei den Passanten fallen weg.
- **Kollision in mehreren Durchgängen** je Schritt, wie in GTA 3 (re3-Studie 3). Wer feststeckt, wird erkannt und herausgeschoben. Heute bleibt er einfach hängen.
- **Kletterkanten** kommen aus denselben Daten wie Bild und Kollision (Lehre 20.1: „Was man sieht, ist auch da.“).

## 5. Prüfer und Tests danach

**Sturzkarte neu.** Fehler ist nicht mehr „Kante über 0,6 m“, sondern:
- **Falle:** ein Ort, aus dem man nur mit Sturzschaden wieder herauskommt
- **Wand ohne Durchgang:** eine Kante über der Grenze einer fitten Figur, ohne Weg in Reichweite (passt zu Prüfregel Z4 der Zäune-Studie)
- **Knapp daneben:** Kanten zwischen 3,1 und 3,4 m. Sie fühlen sich an wie „müsste gehen“. Hinweis, kein Fehler.

**Wege für Passanten** gehen weiter ohne Klettern. Wer einkauft, klettert nicht über den Zaun.

**Tests mit Sprungpunkten** (Regel 16):
- Kai hoch
- Wartehäuschen-Dach
- Mauerlücke
- Bude knapp daneben
- Fall vom Ring ins Wasser
- Fall auf Pflaster aus 6 m

**Autoläufe:** Der Läufer darf kletternd abkürzen, das wird eigens gezählt.

## 6. Bau in Stufen
1. **Grundregel Spieler:** Stufe, drüber, hochziehen, hängen, runter, fallen, Lärm. Dazu Prüfer und Tests. Bewegungen der Figur aus Teilen mit Gelenken (Weg A: einmal gebaut, gilt für alle). Neue Bilder höchstens für Sonderposen, vorher fragen.
2. **Andere Figuren:** Werte je Figur und Wegesuche mit Kletterkanten. Erst wenn es Polizei und Gegner gibt, vorher nur die Grundlage.
3. **Stangen, Regenrinnen, Feuertreppen, Laternen, seitlich hangeln** (zweite Stufe, 02:20).
4. **Verfolger behindern:** Verbindungen, die sich ändern.

## 7. Was das für Bauzettel B (Generator) heißt
- **Grenzklassen der Zäune-Studie an die Kletterhöhen binden.** C Kante bis 1,3 m (alle drüber). B Hürde 1,8 bis 2,8 m (fitte und normale Figuren). A Sperre über 3,4 m (niemand).
  - Die Werkmauer ist heute 3,5 m hoch, also Sperre. Das passt zur Entscheidung vom 13.11., dass die Mauer geschlossen wird. Nur ihre Lücken sind Wege.
- **Buden, Imbisse und Schuppen:** Ihre Dachkanten bewusst setzen. Entweder unter 2,8 m, dann ist das Dach erreichbar, oder deutlich über 3,4 m. Nicht 3,3 m.
- **Kletterhilfen gehören in die Stadt:** Mülltonnen, Container und Paletten an Hauswänden und im Hof, Vordächer, Garagen. Das ergibt Wege aufs Dach, als Daten mit Höhe.
- **Kai:** Treppen und Leitern zum Wasser (01:52). Die Kaihöhe über der Wasserfläche messen (A4).

## 8. Abschnitt 2 der Erfahrungen durchgehen (Regel 13.11., 11:55: vor dem Fundament des Motors)
Das alte Spiel hatte diese Regeln für Körper und Fortbewegung. Mein Vorschlag je Punkt, du entscheidest:

| Alt | Vorschlag |
|---|---|
| Leben in 6 Stufen; Jacke als Schutz | offen bis Kampf und Körper |
| Sprint 1,6-fach, Puste reicht gut 3 s und füllt sich in etwa 5 s | bleibt als Startwert; später aus der Ausdauer (wie SA) |
| Auf eine freie Bank setzen: Puste doppelt so schnell, Leben kriecht hoch | bleibt |
| Schwimmen 45 s gefahrlos | bleibt; später aus der Ausdauer |
| Kippe gibt 120 s schnellere Puste (schon gestrichen als heimliche Wirkung) | bleibt gestrichen; Wirkung der Ware offen und sichtbar im Entwurf „Körper“ |
| Mit Beute langsamer | bleibt; dazu klettert man eine Stufe schlechter (3.3) |

## 9. Was der Projektinhaber entscheidet
1. **Grenzen in 3.3:** Passen die drei Zeilen? Vor allem, wie begrenzt „begrenzt“ ist: 1,8 m aus dem Stand.
2. **Hinab:** Gehen über eine Kante heißt hinablassen, Rennen heißt springen. So einverstanden?
3. **Fallen:** Schaden ab 4 m, Umfallen ab 10 m, Wasser ohne Schaden (3.4). Härter oder weicher?
4. **Schwerkraft und Sprung (3.6):** knackig wie San Andreas, weich wie heute oder echt?
5. **Abschnitt 2 der Erfahrungen (8):** bleibt, geändert oder fällt weg, je Punkt.
6. **Okay für Stufe 1 (6)**, oder erst Bauzettel B?

## Quellen

| Kennung | Quelle | Was übernommen | Abweichung |
|---|---|---|---|
| Q-KL1, Q-KL2 | SA Quelltext Klettern, `surfinfo.dat` | Prüfraum, Kantenhöhen 2,8 und 3,2 m, Hängen, Hochziehen, Drüber, Platz oben; kurze Sperrliste | Sperrliste nach „in echt“ statt SA (02:14); Werte stufenlos statt Kugelreihen |
| Q-KL9 | SA Sprung und Landen | Fallhöhen für Bewegung und Umfallen, Lärm beim Landen, Sprungscheitel 0,92 m | in Metern statt Geschwindigkeit |
| Q-KL10 | GTA 3 und VC Sturzschaden | Schaden ab etwa 4 m, wachsend | Zahlen gerundet; SA-Funktion nicht offengelegt |
| Q-KL11 | SA Figurwerte (`ar_stats.dat`, `shopping.dat`, `statdisp.dat`) | Fett, Muskel, Ausdauer 0–1000; Essen und Sport ändern sie | Umrechnung kommt im Entwurf „Körper“ |
| Q-KL3 | Dying Light | Kanten errechnen; Stadtmaße an Figurmaße; Gegner klettern | – |
| Q-KL4 | AC Unity, Shadows | Hinablassen, sicher fallen lassen, laut und leise | – |
| Q-KL5 | Breath of the Wild | verworfen: Ausdauer-Leiste als Grenze (02:14) | Figurwerte statt Ausdauer |
| Q-KL6 | Mirror's Edge Catalyst | verworfen: Wegweiser (02:14, „erstmal nicht“) | – |
| Q-KL7, Q-KL8 | Jusant, Kotaku, Spider-Man 2 | kleine klare Strafe (hinablassen statt fallen); Können lohnt sich (Training hebt die Grenze); bei mehr Tempo alles nachziehen (Schwerkraft 3.6) | – |
| Q-BW1, Q-BW2, Q-BW5 | Lesestand, Untergründe SA, Originaldaten | Klettern, Fallen, Landen, Figurwerte im Wortlaut gelesen; Werte aus den Daten | Kollision allgemein noch Überblick |
| Q-BW3 | re3-Studie 3, 23 | Kollision in mehreren Durchgängen, Feststecken erkennen | – |
| Q-BW4, R15 | re3-Studie 34 | Tabelle der Untergründe | kurze eigene Tabelle |
| Q-BW6 | weltaufbau 5 | Fallen, Schaden, Rutschen als Mechanik mit eigenem Entwurf | dieses Dokument |
| R1 | re3-Studie Teil D | Höhe als echte Zahl überall | – |
| – | re3-Studie 8 | Verfolger je Fahndungsstufe, Ablösung des fernsten | Klettern entscheidet mit |
| – | zaeune-durchgaenge 3, 7.5 | Klassen Sperre, Hürde, Kante; Klettern als Voreinstellung | Klassen an Kletterhöhen gebunden (7) |
| – | erfahrungen 2, 5, 20 | Sprint, Puste, Bank, Schwimmen, Beute; verzögertes Ausrücken; „Was man sieht, ist auch da“ | zur Durchsicht (8) |
| – | sichten-animationen 3, 4 | Figur 1,8 m; Bewegungen aus Teilen mit Gelenken | – |
| – | gta2-Studie, vorbilder, gameplay-recherche | gelesen, für die Bewegung ohne weitere Vorgaben | – |
| – | Messung `tools/kantenhoehen.py` | Kantenhöhen der heutigen Welt | – |

## Annahmen
- **A1:** Die SA-Höhen passen zu unserer Figur. In SA ist die Figur etwa 1,8 m groß (nicht gemessen, nur Augenmaß aus der Kugelgeometrie), bei uns 1,8 m (`sichten-animationen.md` 3). Zu prüfen beim Bau an der Gelenkfigur.
- **A2:** Ein Prüfraum je Schritt ist im Browser schnell genug. Er braucht nur die Felder und Körper direkt vor der Figur. Zu messen beim Bau; Grenze 0,2 ms je Figur und Schritt.
- **A3:** Die Wegesuche für Verfolger lässt sich mit Kletterkanten erweitern, ohne dass der Verkehr leidet. Zu prüfen, wenn es Polizei gibt.
- **A4:** Die Kaihöhe 1,77 m ist zum Boden unter dem Wasser gemessen. **Gemessen 14.11., B0 (`tools/pruef_ebenen.py`):** zur Wasserfläche am Hafen im Median 1,31 m, am Kanal und Wallgraben 2,06 m, dort 44 % über 3 m.
- **A5:** Ins Wasser fallen macht keinen Schaden. So aus GTA in Erinnerung; im Quelltext **nicht gelesen**. Vor dem Bau nachlesen.
- **A6:** Die Grenzen in 3.3 für normale und schwere Figuren sind aus den SA-Kugelreihen abgeleitet, nicht aus einer SA-Zahl. Die Umrechnung von Fett und Muskel steht in einer nicht offengelegten Funktion.

## 10. Entschieden (14.11.2026, 02:45)
- **Grenzen:** fit und normal wie in 3.3; „begrenzt“ für Ungesunde und Schwere jetzt **1,5 m aus dem Stand, 1,7 m aus dem Sprung** (vorher 1,8 / 2,0; Frage des Projektinhabers „ist 1.8m nicht ziemlich hoch“). Startwerte, nachjustierbar.
- **Hinab:** eigener Knopf zum Hinablassen; gehen über die Kante = entspannt hinunterfallen lassen (ohne Absprung); rennen = springen.
- **Fallen:** wie 3.4.
- **Sprung:** knackig wie San Andreas.
- **Abschnitt 8:** alles wie vorgeschlagen; Leben bleibt offen bis Kampf und Körper.
- **Reihenfolge:** erst Bauzettel B (Generator), dann Stufe 1.
