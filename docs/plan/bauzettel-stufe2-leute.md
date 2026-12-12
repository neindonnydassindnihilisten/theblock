# Bauzettel Stufe 2 „Die Stadt lebt“, Teil Leute (Entwurf 1, 12.12.2026, 02:15)

Gehört zu: Gesamtplan, Bauliste Stufe 2 (B2-B1 bis B2-B6, B2-B8, B2-L1 bis B2-L3, B2-P1), Bauzettel Fundament (`docs/plan/bauzettel-fundament.md`), Verbindungsplan (`docs/plan/verbindungen.md`).

**Stand: Okay liegt vor.** Dudel hat am 12.12., 01:27 auf der Karte gewählt: „Stufe 2: lebende Stadt“ („Echte Leute mit Tagesabläufen auf den drei Stufen, Zeugen, Chronik und Gerüchte. Groß, und es fordert das Fundament richtig.“). Gebaut wird in sechs Runden bis Samstagabend. Alle Zahlen und Tabellen, die Dudel noch nicht entschieden hat, sind **Platzhalter von Claude** und stehen in Daten-Dateien, nicht im Code (Regel „erst Mechanik bauen, später gestalten“).

## 1. Worum es geht, in einfachen Worten
Die Stadt bekommt Bewohner. Rund 3 500 Leute haben ein Zuhause, eine Lage (Arbeit, Rente, Schule, ohne Arbeit, zu Hause) und einen Tagesablauf. Sie gehen morgens aus dem Haus, arbeiten, kaufen ein, sitzen abends in der Kneipe und schlafen nachts. Alle anderen Bewohner sind eine Zahl je Haus; um den Spieler herum laufen sie als Namenlose über die Gehwege. Passiert etwas, gibt es Zeugen, die Tat steht in der Chronik, und im Gebiet spricht es sich herum. Kleine und harte Taten passieren auch ohne den Spieler. Ein Zeuge muss erst zur Telefonzelle oder zur Wache laufen, dann fährt ein Wagen los.

Zu sehen sind die Leute als **Platzhalter-Kästen in flachen Farben**. Figuren und Bilder kommen später (B2-Z, mit Rückfrage vor jedem fal-Bild).

## 2. Abgleich vor dem Bau (B2-P1)
Geprüft am 12.12. gegen Gesamtplan, Bauliste und Kartendaten (`art/karte3/kartenrunde-s1/haeuser.json`, `wirtschaft.json`, `art/karte3/gehwege.json`, `kartenrunde-s1.json`). Stichwortsuche in `entscheidungen.md` nach „B2-“ und „Stufe 2“: Die Entscheidungen zu Stufe 2 vom 10.12. stehen nur im Gesamtplan, nicht in der Entscheidungsliste.

| Bauliste | Plan sagt | Karte heute (nachgezählt) | Befund |
| --- | --- | --- | --- |
| B2-B2 Bewohner | rund 117 000 | 116 205 (nach der Kartenrunde, 28 Häuser weg) | stimmt |
| B2-B2 Benannte | rund 3 % = rund 3 500 | 3 % von 116 205 = 3 486 | stimmt |
| alte Daten | – | `bevoelkerung.json` und `wirtschaft.json` zählen noch 81 854 Bewohner und 2 456 Benannte (Stand 18.11. und 25.11.) | **veraltet; die Bevölkerung wird neu aus den Hausdaten erzeugt** |
| B2-B1 Schicht | Gebiet trägt sie, Ausnahme-Häuser | `wirtschaft.json` hat für alle 3 345 bewohnten Häuser eine Schicht (einfach 101 724, arm 8 988, wohlhabend 5 493 Bewohner) | das Feld gibt es schon; es wird übernommen |
| B2-B3 Arbeit | 24 000 Arbeitsplätze, halb Stadt, halb Pendler | 24 000 auf 932 Häusern; 45 davon ohne Tür am Gehwegnetz (3 090 Plätze, vor allem Krankenhaus und Rathaus) | diese 45 bekommen den nächsten Gehweg-Punkt als Eingang |
| B2-B5 Crews | 55, 47, 20 | Platte 8 988 Bewohner, Hafenvorstadt 7 606, 13 Bäckereien | passt |
| B2-O1 Orte | Wache, Feuerwache, Rettungswache, 230 Telefonzellen | alle da, weitester Ort 78 m vom Gehwegnetz | passt |
| Gehwegnetz | – | 14 042 Punkte, 19 022 Kanten; alle 3 445 Türen hängen im großen Netz (13 932 Punkte) | passt |
| B2-B4 Uhrzeit-Tabelle je Gebiet | „kommt in den Bauzettel“, eigene Fragerunde je Schicht | noch nicht entschieden | **Platzhalter in `daten/tagesablauf.json`; Fragerunde bleibt offen** |
| B2-B7 Leute-Typen | neu ableiten, in kleinen Gruppen vorlegen | noch nicht entschieden | **nicht in diesem Bau**; bis dahin nur Schicht, Lage, Gruppe, Temperament |

## 3. Was gebaut wird (sechs Runden)
### Runde 1: Bevölkerung als Daten (B2-B1 bis B2-B6, B2-B8)
- `tools/leben/bevoelkerung.py` liest die Hausdaten und schreibt `art/karte3/leben/bevoelkerung.json`. Gleicher Startwert, gleiche Datei.
- **Benannte:** 3 % der Bewohner je Gebiet, verteilt auf die Häuser nach Bewohnerzahl. **Namenlose:** der Rest als Zahl je Haus.
- Je Benannter: Haus (mit Tür am Gehwegnetz), Schicht des Hauses, Alter ab 14 (Verteilung Berlin 1995 ohne Kinder), Lage, Arbeit, Auto, Rad, Stammkneipe, Laden für den Einkauf, Temperament (mutig, ängstlich, neugierig, aggressiv). Namen sind Platzhalter („Person 0001“).
- **Arbeit:** die Hälfte der Arbeitenden in der Stadt (nach Arbeitsplätzen je Haus, nahe bevorzugt), die Hälfte Pendler (Wohlhabende im Auto über die Ausfallstraßen, die anderen über Bahnhof und Haltestellen). Jeder offene Laden hat mindestens einen Benannten als Personal.
- **Gruppen (alle benannt):** 55 Kiezgrößen (wohnen in der Platte, Dienst auf der Meile), 47 Hafenleute (Hafenvorstadt, Dienst am Hafen), 20 Eingeweihte der Bäckerei-Kette, 93 „vom Krummen“ (Platzhalter-Teilung: 27 Dealer, 16 Hehler, 23 Taschendiebe, 23 Autoknacker, 4 Schmuggler), 39 Straßenleute (16 Penner, 12 Flaschensammler, 11 Straßenmusiker), dazu 10 Korbfreunde und Stammgäste je Kneipe.

### Runde 2: Tagesablauf auf den drei Stufen (B2-B4, B2-L1)
- `tools/leben/leben.js` meldet sich als System „leute“ am Fundament an. Kein eigener Takt, keine eigene Uhr, eigener Zufall.
- **Tagesplan** je Person und Tag aus `daten/tagesablauf.json` (je Lage und Gruppe, Werktag, Samstag, Sonntag): Aufstehen, Weg zur Arbeit, Einkauf, Kneipe, draußen, Heimweg, Schlafen. Der Plan wird aus Person, Tag und Tabelle errechnet, nicht gespeichert.
- **Wege** nur auf dem Gehwegnetz (kürzester Weg), 1,4 m/s zu Fuß. Wer drinnen ist, ist keine Figur; wer draußen ist, ist eine Figur der Stufen.
- **Stufen:** nah rechnet jede Runde, mittel jede sechste, fern einmal je Spielminute. Der Ablauf ist auf allen Stufen derselbe Code; nur die Schrittweite ist anders („Die Abläufe merken nichts von den Stufen“).
- **Uhr und Gehen (Nachtrag 02:38):** Die Uhr läuft 30-mal schneller als echt. Fern reist eine Person in Spielzeit (1,4 m je Spielsekunde; 1 km dauert 12 Spielminuten). Nah und mittel geht sie in echtem Schritt (1,4 m je echter Sekunde), sonst sähe man sie rasen. Wer in der Nähe des Spielers geht, kommt deshalb später an; der Plan fängt das ab (wer zu spät kommt, bleibt kürzer oder geht gleich weiter).
- **Zeitsprung:** Jeder steht danach dort, wo sein Plan ihn zu dieser Zeit hat (ausgewählt, nicht nachgespielt).
- **Speichern:** je Benanntem Ort, Planstelle und Wegstück; je Haus die Zahl der Namenlosen. Prüfsumme über alles.
- **Plätze:** Arbeit und Kneipe haben eine Platzzahl; wer keinen Platz bekommt, wählt den nächsten Ort.
- **Auto, Rad, Bahn sind Platzhalter:** Wer fährt, verschwindet an der Tür und taucht nach der Fahrzeit am Ziel auf. Pendler gehen zum Bahnhof oder zur Haltestelle und sind dann „auswärts“. Echter Verkehr kommt mit dem Bauzettel Verkehr (B2-V).

### Runde 3: Leute in der Spieldatei (B2-B2, B2-L1)
- Neue Spieldatei `dist/der-block-leben.html` (Schalter `LEBEN=1` beim Bau). Ohne den Schalter bleibt die Fundament-Datei Byte-gleich.
- Benannte als Kästen (1,75 m hoch, Farbe nach Schicht), gehen durch Türen rein und raus.
- **Namenlose um den Spieler:** Zahl nach Uhrzeit und Bewohnern der Häuser ringsum (`daten/belegung.json`, Platzhalter), kommen aus einer Tür, gehen zu einem Ziel und verschwinden dort. Höchstens so viele, wie das Kontingent „nah“ (150) und „mittel“ (300) erlaubt. Sie erscheinen und verschwinden nie im Bild.
- Entwickler-Hilfen, Gruppe „Leute“: Zähler je Stufe und Tätigkeit, eine Person verfolgen, Tagesplan einer Person zeigen. Sprungpunkte „Test: Leute – …“.

#### Runde 3, Nachträge beim Bau (12.12., 02:40 bis 05:40) – zum Abnehmen durch Dudel
Beim Bau und in der zweiten Prüfung (19 Befunde, alle unten eingeordnet) zeigte sich, dass einige Sätze oben so nicht gehen. Was davon abweicht, steht hier; alle Zahlen sind Platzhalter in `daten/belegung.json` und `daten/tagesablauf.json`.

1. **„Erscheinen nie im Bild“ gilt nicht ganz.** Mit dieser Regel blieb die Straße vor dem Spieler leer, weil dort jede Tür im Bild ist. Jetzt: Namenlose treten aus einer Tür, nie näher als 50 m; liegt die Tür im Bild (und nicht hinter einem Haus), erst ab 70 m. So weit weg sieht es aus, als käme jemand aus dem Haus.
2. **Schnitt.** Nach Spielbeginn, einem Sprung über 50 m oder einem Zeitsprung wechselt das ganze Bild. Dann wird die Straße sofort belegt, die Leute stehen schon mitten auf ihrem Weg, auch im Bild (nie näher als 12 m). Ohne Schnitt entsteht mitten auf dem Weg nur, wer nicht zu sehen ist.
3. **Namenlose sind eine Dichte um den Spieler.** Sie entstehen bis 130 m um ihn; wer weiter als 230 m weg und nicht zu sehen ist, macht Platz. Höchstens 110 zugleich.
4. **Stehplätze im Freien.** Wer zu einem Platz, einer Grünfläche, Haltestelle, Telefonzelle oder zum Taxistand geht, geht vom Gehweg gerade zu seinem eigenen Stehplatz. Vorher sprang er bis zu 30 m zur Mitte des Platzes.
5. **Echter Schritt in der Nähe.** Die Uhr läuft 30-mal schneller als echt. Wer näher als 450 m am Spieler geht, geht trotzdem 1,4 m in der echten Sekunde, auch wenn er wegen des vollen Kontingents in der Stufe „fern“ bleibt, und wird dann auch gezeichnet. Er kommt deshalb später an, als sein Plan will.
6. **Weg zu Ende, dann Mindestaufenthalt.** Wer in der Nähe des Spielers geht, kehrt nicht mitten auf der Straße um, wenn sein Plan inzwischen weiter ist (in der zweiten Prüfung kehrten 120 von 188 um). Er geht zu Ende, bleibt mindestens 15 Spielminuten (`mindest_aufenthalt_min`) und folgt dann wieder dem Plan. Weit weg vom Spieler bleibt alles beim Plan.
7. **Der Dienst geht vor.** Korb, Revier und alle anderen Zeilen verdrängen keinen Arbeitstag mehr (eine Person verlor so ihren ganzen Dienst).
8. **Fundament, zwei kleine Zusätze:** Eine neue Figur wird einmal auch im Bild eingestuft (sonst lief, wer vor dem Spieler aus der Tür trat, im Takt „fern“). Die Stufen geben den Abstand einer Figur zum nächsten Spieler heraus. FU7 prüft beides, mit Gegenproben.
9. **Farben der Kästen (Platzhalter):** einfach blau, arm braun, wohlhabend rot, Namenlose dunkelgrau.
10. **Spielstand:** Ein veränderter Stand wird abgelehnt, wenn eine Person nicht zu sich selbst oder zu den Listen passt (13 Fälle geprüft). Passen Uhr und Weckerstand nicht, werden alle nach Plan gesetzt. Ein Fehler bei einer Person hält die anderen nicht auf; er wird gemeldet.

**Gemessen am Bahnhofsvorplatz, 6:45 bis 8:00 Uhr (Kern):** Das Kontingent „mittel“ (300) ist in 44 % der Runden voll. Das stört nach Punkt 5 das Bild nicht mehr. Die Startwerte 150 und 300 bleiben vorerst.

### Runde 4: Zeugen, Chronik, Gerüchte (B2-L1)
- Leute hören den Ereignisweg. **Zeuge** ist nur, wer freie Sicht hat oder in Hörweite ist (das rechnet das Fundament).
- **Reaktion** nach Temperament: fliehen, gaffen, melden gehen, weitergehen. Platzhalter-Tabelle `daten/reaktionen.json`.
- **Chronik:** Tat mit Zeugen steht eine Spielwoche einzeln in der Chronik des Fundaments, danach als Zahl je Gebiet.
- **Gerüchte als Zahl je Gebiet** (Gesamtplan B3-L1): Jede Tat mit Zeugen hebt die Zahl im Gebiet. Zeugen tragen sie dorthin weiter, wo sie danach sind (Kneipe, Arbeit, Zuhause). Die Zahl sinkt über eine Spielwoche.
- Ein Namenloser, der Zeuge oder Opfer wird, wird benannt (mit Haus, Schicht und Tagesplan).
- Entwickler-Hilfen: „Test-Tat hier (klein / hart)“, Anzeige der Zeugen, Chronik, Gerüchte je Gebiet.

#### Runde 4, Festlegungen vor dem Bau (12.12., 05:57) – zum Abnehmen durch Dudel
Die Punkte oben lassen einiges offen. So wird es gebaut; alle Zahlen und Anteile sind Platzhalter in `daten/reaktionen.json`.

1. **Wer reagiert.** Nur wer draußen ist und vom Fundament einzeln als Zeuge gezählt wird (Stufe nah oder mittel). Wer im Haus ist, ist nie Zeuge. Wer weit weg vom Spieler ist (Stufe fern), zählt nur als Zahl: Die Tat steht in der Chronik und hebt das Gerücht im Gebiet, aber niemand reagiert einzeln.
2. **Klein und hart.** Eine Tat ab Stärke 3 gilt als hart. Die Tabelle hat je Temperament vier Anteile (weitergehen, gaffen, melden, fliehen), getrennt für klein und hart und getrennt für „gesehen“ und „nur gehört“.
3. **Was die vier Reaktionen tun.** Weitergehen: nichts ändert sich. Gaffen: stehen bleiben und hinsehen, 10 bis 30 Spielminuten, dann weiter nach Plan. Fliehen: wer draußen steht, läuft nach Hause; führt die Richtung nach Hause auf die Tat zu, läuft er zu dem eigenen Ort mit Tür (Einkauf, Kiosk, Kneipe, Arbeit), dessen Richtung am ehesten von der Tat wegführt. Wer geht, sieht die nächsten 60 m seines Wegs an: führt er auf die Tat zu und der Rückweg weniger, dreht er auf der Stelle um und läuft dorthin zurück, wo er herkam; sonst läuft er seinen Weg weiter. Immer im Laufschritt (2,2-mal so schnell), am Ziel bleibt er 30 Spielminuten. (Beim Bau geändert, 12.12., 06:11: „nach Hause“ führte oft wieder an der Tat vorbei.) Melden gehen: zur nächsten Telefonzelle oder zur Wache (Luftlinie), dort 3 Spielminuten; das Ereignis „Meldung“ selbst kommt erst in Runde 5. Wer schon reagiert, reagiert auf eine zweite Tat nicht noch einmal.
4. **Gerücht als Zahl.** Eine Tat mit Zeugen hebt die Zahl im Gebiet der Tat um ihre Stärke. Jeder einzelne Zeuge hebt sie um die halbe Stärke an den nächsten zwei Orten, an denen er ankommt (innerhalb von 24 Spielstunden; „auswärts“ zählt nicht). Jeder Beitrag sinkt gleichmäßig und ist nach einer Spielwoche bei 0. Bei einem Zeitsprung zählt der Ort, an dem der Zeuge danach nach Plan ist, als eine Ankunft.
5. **Namenlose werden benannt.** Jeder Namenlose, der einzeln Zeuge wird (gesehen oder gehört) oder Opfer ist, wird ein Benannter: gleiche Kennung, gleiches Haus, Schicht wie die Benannten seines Hauses (sonst wie das Gebiet), Alter, Lage, Temperament, Auto und Rad nach den Regeln der Bevölkerung (Runde 1), Arbeit immer auswärts, Einkauf, Kiosk, Kneipe und Grün nach denselben Regeln wie in Runde 1. Sein Haus hat danach einen Namenlosen weniger; die Summe je Haus bleibt. Er geht seinen Weg zu Ende und lebt dann nach Tagesplan. Er bleibt benannt (kein Vergessen in diesem Bau). Die Zahl der Benannten wächst also mit jeder Tat; das wird gemessen.
6. **Spielstand.** Der Teil „leute“ bekommt die Fassung 3 (neu: benannte Namenlose, laufende Reaktionen, Gerüchte). Ältere Stände mit Leuten werden abgelehnt.
7. **Fundament-Kern:** bleibt unverändert. Die Chronik und die Zeugenrechnung des Fundaments reichen, weil der benannte Namenlose seine Kennung behält.
8. **Entwickler-Hilfen.** „Test-Tat hier (klein)“: Stärke 1, Sicht 30 m, Hörweite 50 m. „Test-Tat hier (hart)“: Stärke 4, Sicht 40 m, Hörweite 120 m. Die Tat hat keinen Täter und kein Opfer; der Spieler zählt nicht als Zeuge. Zeugen bekommen eine Marke über dem Kopf (Farbe nach Reaktion, klein bei „nur gehört“); dazu Listen: letzte Tat, Chronik, Gerüchte je Gebiet.
9. **Nachtrag beim Bau (12.12., 06:35): Sichtrechnung des Motors feiner.** Die Prüfung im Spiel fand Zeugen, die durch eine Hausecke „sahen“: Bei 120 m Sichtweite ging bei 3 von 51 die Sichtlinie 0,6 bis 1,3 m durch ein Haus. Ursache nachgewiesen: Die Sichtrechnung in `tools/grund/grund_motor.html` (Zeile mit `W.setzeSicht`) prüft die Linie nur alle 3 m. Sie prüft jetzt alle 0,5 m. Das ist eine Zeile im Motor, nicht im Fundament-Kern; sie gilt auch für die Fundament-Datei (FU10 läuft danach neu). Wer weniger als 0,5 m um eine Ecke schaut, sieht weiterhin.

#### Runde 4, Nachträge nach der zweiten Prüfung (12.12., 07:30) – zum Abnehmen durch Dudel
Der zweite Prüfer hat 16 Befunde gemeldet (Liste und Verbleib: „Stand nach Runde 4“ in Abschnitt 6). Das wird vor der Lieferung noch geändert; der Fundament-Kern bleibt unverändert.

10. **Dichte auf der Straße.** Früher Namenlose, die im Umkreis des Spielers zu Fuß unterwegs sind, zählen bei der Dichte der Namenlosen mit (es sind dieselben Leute, nur mit Namen). Sonst käme zu jedem Benannten ein neuer Namenloser dazu, und die Straße würde mit jeder Tat voller. Das Wachstum der Benannten selbst bleibt (Festlegung 5); ob Zeugen wieder vergessen werden, entscheidet Dudel (Vorschlag in Abschnitt 8).
11. **Gerücht beim Zeitsprung.** Festlegung 4 gilt auch, wenn die 24 Stunden während des Sprungs ablaufen: Wer beim Beginn des Sprungs noch etwas weiterzutragen hatte, trägt es einmal an den Ort, an dem er danach ist. Gebucht wird es zur Zeit des Ablaufs, spätestens zur Zeit nach dem Sprung.
12. **Spielstand.** Wer zu Fuß geht, steht mit seinem ganzen Weg im Stand (bisher nur mit dem Rest). Sonst entscheidet ein Fliehender nach dem Laden anders als ohne Laden, weil er nicht mehr weiß, woher er kam. Der Stand wird dadurch größer (wird gemessen). Die Prüfung beim Laden wird strenger: Ende einer Reaktion höchstens die Höchstdauer nach der Uhr des Stands, Meldeort nur Telefonzelle oder Wache, Gewichte und Stunden der Gerüchte in festen Grenzen.
13. **Eigene Stände laden immer.** Ein Gerücht mit Gewicht 0 oder für 0 Orte wird gar nicht erst vermerkt; eine Tat mit einer Zeit in der Zukunft oder älter als eine Spielwoche hebt kein Gerücht mit falscher Stunde (Zukunft zählt als jetzt, zu alt zählt nicht).
14. **Gaffer im Stehen** werden zum Ende ihrer Gaffzeit geweckt; die Reaktion endet dann wirklich (bisher erst beim nächsten Wecker des Tagesplans).
15. **Melden dauert 3 Spielminuten**, auch in der Nähe des Spielers (bisher galt dort der Mindestaufenthalt von 15 Minuten).
16. **Wer weit weg vom Spieler ist, reist in Spielzeit**, auch wenn eine Tat ihn auf Stufe mittel gehoben hat. Bisher ging er dann im echten Schritt, obwohl ihn niemand sieht; eine Flucht war dort langsamer als normales Gehen. Festlegung 1 genauer: „weit weg“ heißt Stufe fern im Augenblick der Tat. Eine Tat hebt ihre Umgebung (Fundament); eine zweite Tat an derselben Stelle findet deshalb einzelne Zeugen, die reagieren.
17. **Zahlen in die Tabelle.** Aus dem Code nach `daten/reaktionen.json`: Blick nach vorn beim Fliehen (60 m), Schwelle zum Umdrehen (1 m), Grenze „nach Hause führt weg“ (0,3), Höchstdauer einer Reaktion (6 Stunden), höchstens 8 offene Gerüchte je Zeuge, Werte der beiden Test-Taten.
18. **Entwickler-Hilfe „Person verfolgen“.** Nach dem Laden eines Stands wird das Verfolgen beendet, wenn es die verfolgte Person dort nicht gibt (bisher blieb das Spiel stehen).
19. **Gebaut, stand aber nicht in den Festlegungen:** Ein Zeitsprung beendet alle Reaktionen. An der Stelle der Tat steht ein dünner Pfahl, solange sie läuft. Knopf „Zeugen-Marken an/aus“. Zähler „davon früher namenlos“. Tätigkeiten „flieht“ und „meldet“. Die Marke wird weiß, sobald die Reaktion endet. Als Ankunft fürs Weitertragen zählt jeder Ort in der Stadt, auch Haltestelle, Bahnhof, Telefonzelle und die Rückkehr zum Ausgangsort. Der Laufschritt gilt nur in der Nähe des Spielers (weit weg wird in Spielzeit gereist). Eine Tat außerhalb aller Gebiete zählt im Gebiet „–“.

### Runde 5: Kriminalität ohne den Spieler (B2-L2)
- `tools/leben/taten.js`, Tabelle `daten/kriminalitaet.json` (Platzhalter): von zehn Taten fünf Diebstahl, zwei Sprühen und Randale, eine Dealen, eine Prügelei, eine harte Tat. In Sichtweite des Spielers rund 4 kleine Taten je Spielstunde und rund eine harte je Spielstunde; nachts, an der Meile, am Hafen und an der Brache mehr. Im Rest der Stadt passieren Taten nach derselben Tabelle, nur ausgewählt.
- Täter sind Benannte „vom Krummen“, die gerade draußen sind. Keine Schießereien aus dem Alltag.
- **Melden:** Ein Zeuge, der melden will, läuft zur nächsten Telefonzelle oder zur Wache. Erst wenn er ankommt, gibt es das Ereignis „Meldung“.

### Runde 6: Notdienste (B2-L3)
- `tools/leben/dienste.js`: Auf eine Meldung fährt eine Streife von der Wache los, bei Verletzten ein Krankenwagen von der Rettungswache. Platzhalter-Kästen auf den Straßen-Mittellinien des Spurnetzes, 50 km/h. Sie bleiben einige Spielminuten am Ort und fahren zurück.
- Ist der Täter noch in der Nähe und haben Zeugen ihn gesehen, nimmt die Streife ihn mit (er fehlt einen Spieltag). Feuerwehr fährt erst, wenn es Brände gibt (nicht in diesem Bau).

## 4. Was nicht gebaut wird
- Keine Figuren, keine Bilder, keine fal-Bilder (B2-Z). Keine Namen, Sprüche, Leute-Typen (B2-B7; Dudel).
- Kein Verkehr, keine fahrenden Busse und Bahnen, keine Fahrräder im Bild (B2-V, B2-Ö). Kein Wetter, kein neues Licht (B2-W).
- Nichts aus Stufe 3: keine Reaktion auf den Spieler, kein Ansprechen, Bedrohen, Bestechen; der Spieler kann keine Tat begehen. Keine Fahndung gegen den Spieler (Stufe 5).
- Kinder nur als Kulisse: in diesem Bau gar nicht.
- Karte, Häuser, Fundament-Kern und Tastentabelle bleiben, wie sie sind. Braucht eine Runde eine Änderung am Fundament-Kern, steht sie vorher hier als Nachtrag.

## 5. Dateien
| Datei | Was |
| --- | --- |
| `tools/leben/bevoelkerung.py`, `pruef_bevoelkerung.py` | Bevölkerung erzeugen und prüfen |
| `art/karte3/leben/bevoelkerung.json` | Benannte, Namenlose je Haus, Orte |
| `daten/tagesablauf.json`, `belegung.json`, `reaktionen.json` (seit Runde 4, auch die Werte der Test-Taten), `kriminalitaet.json` (Runde 5) | Platzhalter-Tabellen zum Ändern ohne Code |
| `tools/leben/leben.js`, `taten.js`, `dienste.js` | Rechenkerne (laufen ohne Bild, in Node geprüft) |
| `tools/leben/leben_schicht.js` | Zeichnen und Entwickler-Hilfen in der Spieldatei |
| `tools/grund/grund_welt.py` | bettet bei `LEBEN=1` Daten und Kerne ein |
| `test/leben.cjs`, `test/leben-gegenproben.cjs`, `test/leben-welt.cjs` | Prüfungen des Kerns, Gegenproben, Prüfung in der Spieldatei |
| `dist/der-block-leben.html` | neue Spieldatei |

## 6. Prüfung (vor dem Bau geschrieben, Ausgangswert vor dem Bau)
| Nr. | Was | Soll |
| --- | --- | --- |
| LB1–LB9 | Bevölkerung: 3 % je Gebiet; Benannte + Namenlose = Bewohner je Haus; jede Wohnung und jeder Arbeitsort hängt am Gehwegnetz; Alter ab 14 nach Verteilung; Hälfte der Arbeitenden in der Stadt; nie mehr Leute als Arbeitsplätze; jeder offene Laden hat Personal; Gruppen in genauer Zahl am richtigen Wohnort; gleicher Startwert, gleiche Datei | 0 Befunde |
| LE1 | Tagesplan: gleiche Person, gleicher Tag, gleicher Plan; der Plan hängt nicht am Tor, über das jemand gerade ausweicht; wer Korb spielt, behält seinen Dienst | gleich |
| LE2 | Drei Spieltage: jede Person ist jede Minute an genau einem Ort oder auf einem Weg | 0 Verlorene |
| LE3 | Jeder Schritt einer Figur liegt auf einer Kante des Gehwegnetzes oder auf dem geraden Stück zum eigenen Stehplatz; Ankunft und Losgehen im Freien ohne Sprung | 0 daneben |
| LE4 | Stufen: fern dauert ein Weg Weglänge durch 1,4 m/s in Spielzeit (± 2 Spielminuten); nah und mittel geht niemand schneller als 1,4 m/s echt; gleicher Weg auf allen Stufen; bei vollem Kontingent geht auch „fern“ näher als 400 m in echtem Schritt und ohne Rucke | 0 Abweichungen |
| LE5 | Zeitsprung: nach 6 Stunden Sprung steht jeder in derselben Planstelle wie nach 6 Stunden Laufen | 0 Abweichungen |
| LE6 | Speichern, Laden, weiterlaufen: gleiche Prüfsumme wie ohne Speichern, jede Spielminute, 300 Minuten lang; 13 veränderte Stände abgelehnt, 3 geheilt | gleich |
| LE7 | Rechenzeit je Runde mit allen Benannten | p99 unter 4 ms (Grenze Verbindungsplan) |
| LE8 | Plätze: kein Ort über seiner Platzzahl | 0 |
| LE9 | Tagesgang der Wege am Werktag: am meisten 7–8 und 16–18 Uhr, am wenigsten 2–5 Uhr; um 3 Uhr mindestens 90 % zu Hause | erfüllt |
| LE10 | Nichts hängt ewig: niemand länger als 90 Spielminuten „unterwegs“; nah am Spieler kehrt keiner um, jeder bleibt nach der Ankunft die Mindestzeit; ein Fehler bei einer Person hält die anderen nicht auf | 0 |
| LE11 | Namenlose: Summe je Haus bleibt erhalten (wer draußen läuft, fehlt im Haus und kommt wieder an); Türen ab 50 m, im Bild ab 70 m; Schnitt belegt sofort; Wochentag und halbe Stunde nach Tabelle; niemand bleibt zurück; auch wenn alles im Bild ist, kommen Leute aus Türen; Abstand zu jedem Spieler | 0 Abweichungen |
| LE12 | Zeugen: gesehen nur mit freier Sicht, gehört nur in Hörweite, im Haus nie; nur Zeugen reagieren; wer schon reagiert, würfelt bei einer zweiten Tat nicht neu, die übrigen schon; weit weg vom Spieler nur als Zahl | erfüllt |
| LE13 | Chronik: Tat mit Zeugen steht einzeln darin, ohne Zeugen nicht; nach einer Spielwoche nur noch als Zahl je Gebiet | erfüllt |
| LE14 | Gerücht: steigt im Gebiet der Tat und dort, wo Zeugen ankommen (eigene Buchführung), sonst nirgends; sinkt gleichmäßig; eine Spielwoche nach dem letzten Beitrag 0; ein Zeitsprung zählt als eine Ankunft | 0 Abweichungen |
| LE15 | Reaktion je Temperament nach Tabelle (16 Felder); weitergehen, gaffen (jeder bis zum Ende seiner Gaffzeit), fliehen und melden tun, was sie sollen; Melden dauert die Zeit aus der Tabelle; alle bleiben auf dem Netz | 0 falsch |
| LE16 | Namenloser Zeuge oder Opfer wird benannt (Kennung, Haus, Schicht, Tagesplan); Summe je Haus bleibt; Speichern und Laden nach der Tat; 7 veränderte Stände abgelehnt; die Runde mit der Tat rechnet unter 12 ms | erfüllt |
| LE16b | Nachträge 10 bis 16, zwölf Teile: Dichte bleibt nach dem Benennen; Benannte sind verschiedene Leute; zwei Taten werden beide getragen; nur ferne Zeugen heben das Gerücht im Gebiet; Zeitsprung über die Frist; nach einer Woche ist der Stand leer; Speichern vor der Tat; eigene Stände laden immer; veränderte Stände abgelehnt oder gekürzt; Reaktionen enden pünktlich; Zeitsprung beendet Reaktionen; weit weg in Spielzeit | alle erfüllt |
| LE17–LE19 | Taten: Verhältnis 5 : 2 : 1 : 1 : 1 über 30 Spieltage (± 1 Punkt); Raten in Sichtweite nach Tabelle; Meldung erst bei Ankunft an Telefonzelle oder Wache | erfüllt |
| LE20–LE21 | Notdienst: Wagen fährt nur nach Meldung, nur auf Straßen, kommt an und kehrt zurück | erfüllt |
| LW1–… | In der Spieldatei (`test/leben-welt.cjs`): Leute da und bewegen sich, kommen aus Türen, niemand erscheint im Bild, Entwickler-Hilfen, Speichern und Laden mit Leuten, Zeitsprung, Runde bleibt unter 4 ms; Figuren wirklich im Bild (LW11); echter Schritt in der Nähe (LW14); volles Kontingent am Bahnhof (LW15); Test-Tat hart am Markt mit Zeugen, Marken, Reaktionen, Chronik und Gerücht, niemand sieht durch ein Haus (LW16); Test-Tat klein, Marken an und aus (LW17); Speichern und Laden mit Zeugen, „Person verfolgen“ endet nach dem Laden (LW18); FU10 weiter 24 von 24 | alle grün |
| Gegenproben | zu jeder Prüfung mindestens eine absichtlich falsche Fassung | alle rot am richtigen Teil |
| FU11 | Stadt unverändert: Sturzkarte alle Arten 0, Reste-Prüfung 0 | wie vorher |

Dazu je Runde: Bildrunde an festen Stellen (Markt, Bahnhof, Meile, Platte, Nordvorstadt; 8, 13, 18 und 23 Uhr) und ein zweiter Prüfer vor der Lieferung.

### Stand nach Runde 3 (12.12.2026, 05:37)
| Was | Ergebnis | Vorher |
| --- | --- | --- |
| LB1–LB9 Bevölkerung | 9 von 9, Gegenproben 9 von 9 rot | 0 von 9 |
| LE1–LE11 Rechenkern | 11 von 11 (`art/karte3/leben/pruefung-kern.txt`) | 0 von 10; nach der zweiten Prüfung mit den erweiterten Teilen 6 von 11 (`ausgangswert-le-zweite-pruefung.txt`) |
| Gegenproben Kern | 56 von 56 richtig, mit Vorprobe je Teil (`gegenproben-kern.txt`) | – |
| LW1–LW15 in der Spieldatei | 15 von 15 (`pruefung-welt.txt`) | 1 von 13 an der Fundament-Datei |
| Gegenproben in der Spieldatei | 13 von 13 rot am richtigen Teil (`gegenproben-welt.txt`) | – |
| Fundament | Kern 9 von 9, Gegenproben 34 von 34 rot; FU10 an der Leute-Datei 24 von 24, an der Fundament-Datei 24 von 24 | 9 von 9, 30 von 30, 24 von 24 |
| Sturzkarte an der Leute-Datei | alle Arten 0 | 0 |
| Zweiter Prüfer | 19 Befunde, davon 6 Fehler: 14 behoben und mit Prüfung belegt, 5 als Grenze in Abschnitt 8 | – |

Gemessen: Rechenzeit des Kerns im Mittel 0,08 ms, p99 0,5 ms je Runde (Grenze 4 ms); Spielstand 121 KB; mittags am Markt rund 100 Namenlose, nachts 4.

Nicht so gelaufen, wie die Regeln es wollen: Der Startbefehl lief erst nach dem ersten Code der Runden 1 und 2. Die Prüfungen LE11 und LW wurden nach dem ersten Bau noch geschärft (jeweils mit neuem Ausgangswert). Der zweite Prüfer kam nach dem Bau der Runde 3, aber vor der Lieferung.

Nachtrag zu Runde 3: Die Bildrunde lief an den sechs Sprungpunkten „Test: Leute – …“ (je Schulter und von oben), nicht an fünf Stellen zu vier Uhrzeiten.

### Stand nach Runde 4 (12.12.2026, 08:47)
| Was | Ergebnis | Vorher |
| --- | --- | --- |
| LE1–LE16b Rechenkern | 17 von 17 (`art/karte3/leben/pruefung-kern.txt`) | LE12–LE16 vor dem Bau: 0 von 5 (`ausgangswert-le-runde4.txt`); LE16b vor den Nachträgen: 8 von 12 Teilen rot, dazu LE14 (`ausgangswert-le-nachtraege-runde4.txt`) |
| Gegenproben Kern | 124 von 124 richtig, mit Vorprobe je Teil (`gegenproben-kern.txt`); 102 falsche Fassungen | 56 |
| LW1–LW18 in der Spieldatei | 18 von 18 (`pruefung-welt.txt`) | 15 von 18 (`ausgangswert-lw-runde4.txt`) |
| Gegenproben in der Spieldatei | 26 von 26 rot am richtigen Teil (`gegenproben-welt.txt`) | 13 |
| Fundament | Kern unverändert (9 von 9 und 34 von 34 aus Runde 3 gelten weiter); FU10 an der Leute-Datei 24 von 24, an der Fundament-Datei 24 von 24 (neu gebaut wegen der feineren Sichtrechnung) | 24 von 24 |
| Sturzkarte an der Leute-Datei | alle Arten 0 | 0 |
| Bildrunde | Test-Tat am Markt (17 Uhr) und an der Meile (23 Uhr), je vorher, gleich danach und 12 Sekunden später, Schulter und von oben; ein Bild mit offenem Menü (`art/karte3/leben/bilder-runde4/`) | – |
| Zweiter Prüfer | 16 Befunde (siehe unten) | – |

Gemessen: Rechenzeit des Kerns im Mittel 0,09 ms, p99 0,8 ms je Runde; die Runde mit einer Tat 3 ms (53 Namenlose werden benannt). Spielstand 124 KB ohne Taten, 194 KB kurz nach einer harten Tat am Markt. Eine harte Test-Tat am Markt um 17 Uhr: 27 sehen sie, 64 hören sie, 14 weit weg; 66 Namenlose werden benannt.

**Verbleib der 16 Befunde des zweiten Prüfers:**
1. Die Straße wird mit jeder Tat voller: **gemildert** (Nachtrag 10, LE16b „Dichte“). Nach 26 Spielstunden mit den Raten aus Runde 5 sind es 346 Benannte mehr statt 1 157; am zweiten Morgen 149 statt 508 früher Namenlose im Umkreis. Der Rest ist eine Entscheidung für Dudel (Vergessen, Abschnitt 8).
2. Gerücht nach langem Zeitsprung: **behoben** (Nachtrag 11, LE14 und LE16b).
3. „Person verfolgen“ friert nach dem Laden ein: **behoben** (Nachtrag 18, LW18).
4. Speichern vor der Tat läuft auseinander: **behoben** (Nachtrag 12, LE16b; zwei Ursachen, Fehlerliste F92).
5. Eigene Stände laden nicht: **behoben** (Nachtrag 13, LE16b).
6. Weit weg: echter Schritt nach dem Heben **behoben** (Nachtrag 16, LE16b); dass die zweite Tat einzelne Zeugen findet, bleibt (Grenze).
7. Veränderte Stände angenommen: **behoben** bis auf einen Fall (andere Nummer eines benannten Namenlosen; Grenze).
8. Rechenzeit der Tat-Runde: jetzt **geprüft** (LE16, unter 12 ms); liegt weiter über 4 ms (Grenze).
9. Melder: Dauer **behoben** (Nachtrag 15, LE15); das Gedränge an einer Zelle bleibt bis Runde 5.
10. Gaffer im Stehen enden nicht: **behoben** (Nachtrag 14, LE16b).
11. Abweichungen vom Bauzettel: Zahlen stehen jetzt in der Tabelle (Nachtrag 17), das Gebaute steht im Bauzettel (Nachtrag 19).
12. „Was gibt es in echt nicht?“: als **Grenzen** in Abschnitt 8 (Rollen, Gaffen ohne Sicht, Fluchtziele, Opfer).
13. Löcher in den Prüfungen: von 15 genannten falschen Fassungen werden jetzt **11 erkannt**; vier stehen in Abschnitt 8.
14. Prüfteile, die immer grün sind: Rechenzeit ist jetzt eine Grenze; LE13 prüft weiter vor allem das Fundament (das ist dort schon mit Gegenproben belegt).
15. Wachstum von Chronik und Stand: **Grenze**, mit Zahl in Abschnitt 8; Runde 5 braucht eine Regel.
16. Alte Ergebnisdateien: **erledigt**, alle vier neu geschrieben.

Nicht so gelaufen, wie die Regeln es wollen: Der zweite Prüfer kam wieder erst nach dem Bau (vor der Lieferung). Zwei Uhrzeiten im Bauzettel waren zuerst geschätzt und sind berichtigt. Eine Gegenprobe wurde durch die neue Aufräum-Regel wertlos und erst beim Gesamtlauf bemerkt (F94).

## 7. Woran fertig
Jede Runde ist fertig, wenn ihre Prüfungen grün und die Gegenproben rot sind, die Spieldatei lädt und die Fassung mit Notiz in `0-spielversionen` liegt. Der Teil Leute ist fertig, wenn Dudel im Spiel an Markt, Bahnhof und Meile zu vier Uhrzeiten Leute nach Plan sieht und die Entwickler-Hilfen Zeugen, Chronik und Gerüchte zeigen.

## 8. Grenzen und Risiken
- **Platzhalter überall, wo Dudel noch nicht entschieden hat:** Tagesablauf je Schicht, Belegung, Reaktionen, Raten und Teilung der Kriminalität, Teilung „vom Krummen“. Das kann sich nach der Fragerunde stark ändern; deshalb stehen die Zahlen in Tabellen.
- **Flüssiges Laufen** ist hier nicht prüfbar (Server ohne Grafikkarte). Gemessen wird die Rechenzeit je Runde.
- **Wege:** kürzester Weg auf dem Gehwegnetz heißt, dass viele dieselben Hauptwege nehmen. Leute weichen sich und dem Spieler noch nicht aus (kommt mit den Figuren).
- **Unbemerkt falsch sein kann:** Leute stehen im Haus statt davor (LE3 misst es), Tagesgang kippt durch eine Tabellenzeile (LE9), Zeitsprung und Laufen laufen auseinander (LE5), Speicherstand wächst (Größe wird gemessen).
- Fahrende Leute sieht man nicht; das wirkt bis zum Verkehr leer auf den Fahrbahnen.
- **Laden ohne benannten Verkäufer:** Jeder Laden hat einen Benannten als Personal, aber der hat nur eine Schicht. In der übrigen Öffnungszeit steht dort Personal ohne Namen (nur als Zahl). Der Verbindungsplan will „kein Laden offen ohne Verkäufer“; das ist damit nur als Zahl erfüllt.
- **Schulen stehen nicht in der Karte:** Schüler unter 18 gehen zur nächsten Haltestelle, Ältere und Pendler zum Bahnhof, und sind dann „auswärts“. An der Haltestelle verschwindet niemand, solange der Spieler hinsieht; nach 30 Spielminuten Warten geht er weiter zum Bahnhof. Das gilt, bis Bahnen fahren.
- **Penner haben ein Haus als Anker in den Daten,** leben aber nach Plan draußen.
- **Nachtrag 12.12., aus der zweiten Prüfung (Grenzen, nicht behoben):**
  - **Die Straße hängt an der Kamera.** Wo Namenlose entstehen und wann jemand an der Haltestelle „wegfährt“, hängt davon ab, was im Bild ist. Die Kamera steht nicht im Spielstand. Lädt man einen Stand und schaut woanders hin, läuft die Straße anders weiter (die Benannten und ihr Plan nicht). Für mehrere Spieler braucht jeder seine eigene Sicht; das kommt mit dem Mehrspieler-Teil.
  - **Echter Schritt gegen schnelle Uhr.** Ein Weg von 500 m dauert in echt sechs Minuten, das sind drei Spielstunden. In der Nähe des Spielers kommen Leute deshalb spät an (Nachtrag Runde 3, Punkte 5 und 6). Der Berufsverkehr dauert vor den Augen des Spielers länger als auf der Uhr.
  - **Auf dem Markt selbst steht fast niemand:** das Gehwegnetz läuft um den Platz herum; nur wer den Platz als Ziel hat, geht zu seinem Stehplatz. Wege quer über Plätze fehlen im Netz.
  - **Beim schnellen Fahren wird es dünn:** aus Türen kommen höchstens 6 Namenlose je Spielminute (3 je echter Sekunde); mitten auf dem Weg entsteht ohne Schnitt niemand im Bild.
  - **Mittelstufe ruckt leicht:** wer weiter als 120 m weg ist, rückt zehnmal je Sekunde um 14 cm vor. Zwischenschritte beim Zeichnen fehlen noch.
  - **Zwei Spitzen in der Rechenzeit:** um Mitternacht werden alle Tagespläne neu gerechnet (gemessen 11,6 ms, einmal je Spieltag), die erste Belegung nach einem Schnitt kostet bis 16 ms (einmal je Sprung). Beides liegt unter einem Bild, steht aber über der Grenze von 4 ms.
  - Beim Zeichnen der Kästen entstehen je Bild kleine Listen (Speicher); das wird mit den echten Figuren neu gebaut.
- **Nachtrag 12.12., Runde 4 (Grenzen und offene Entscheidungen nach der zweiten Prüfung):**
  - **Die Zahl der Benannten wächst mit jeder Tat** (Festlegung 5). Gemessen mit den Raten aus Runde 5 am Markt: nach 26 Spielstunden 346 mehr (vor Nachtrag 10: 1 157), am zweiten Morgen 149 früher Namenlose im Umkreis von 190 m bei einem Soll von 73 (vorher 508). Sie wohnen alle nahe der Tat und gehen nach vollem Tagesplan. **Entscheidung für Dudel: sollen reine Zeugen wieder vergessen werden?** Vorschlag: Wer nur Zeuge war, wird wieder namenlos, wenn die Tat aus der Chronik gefaltet ist (eine Spielwoche) und er zu Hause ist. Wird mit Runde 5 gebaut, wenn Dudel nichts anderes sagt.
  - **Das Gerücht hängt fast nur an der Zahl der Zeugen.** Eine harte Tat am Markt hebt die Altstadt sofort um 4 und in sechs Stunden auf rund 160, weil 91 Zeugen je zweimal die halbe Stärke weitertragen. Das ist die Tabelle (`geruecht.je_zeuge`, `orte`); Dudel entscheidet, ob das so sein soll.
  - **Rollen zählen noch nicht.** Die Reaktion hängt nur am Temperament. Auch Dealer und Kiezgrößen gehen melden. Vorschlag für Runde 5: Leute „vom Krummen“ melden nie.
  - **Gaffen ohne Sicht:** Wer die Tat nur gehört hat, bleibt nach Tabelle auch stehen und sieht dann zur Wand.
  - **Fliehen:** Ziele achten nicht auf Öffnungszeiten. Wer umdreht und von einer Haltestelle kam, steht dort 30 Minuten im Freien. 2 von 83 Fliehenden kamen der Tat über 25 m näher, weil beide Wege an ihr vorbeiführen.
  - **Das Opfer** geht weiter, als wäre nichts (Verhalten des Opfers kommt mit den Notdiensten, Runde 6).
  - **Melder drängen sich** an der nächsten Telefonzelle (gemessen: 15 an einer Zelle mit zwei Stehplätzen). Wird mit dem Ereignis „Meldung“ in Runde 5 geregelt.
  - **Zweite Tat an derselben Stelle weit weg:** Die erste Tat hebt ihre Umgebung (Fundament), die zweite findet dort einzelne Zeugen, die reagieren. Sie reisen dabei in Spielzeit (Nachtrag 16). Wichtig für Runde 5, wo die meisten Taten weit weg vom Spieler passieren.
  - **Die Chronik wächst:** je Tat stehen alle Zeugen mit Kennung darin. Mit den Raten aus Runde 5 rund 65 KB je Spieltag, rund 400 KB je Spielwoche. Runde 5 braucht dafür eine Grenze (das wäre ein Nachtrag am Fundament).
  - **Spielstand:** 124 KB ohne Taten; nach einem Spieltag mit Taten 230 bis 450 KB (ganze Wege, Chronik, benannte Namenlose).
  - **Rechenzeit der Runde mit einer Tat:** allein gemessen 3 ms bei 53 Benannten, mit vielen Zeugen und unter Last bis 10 ms. Das liegt über der Grenze von 4 ms, aber unter einem Bild; geprüft wird jetzt „unter 12 ms“.
  - **Veränderter Stand:** Eine andere Nummer bei einem benannten Namenlosen wird angenommen; dann bleibt eine Figur der Stufen ohne Person übrig.
  - **Tabelle geändert, alter Stand geladen:** Eine Reaktion, die länger dauern würde als die Höchstdauer der Tabelle, wird beim Laden gekürzt, nicht abgelehnt.
  - **Ohne Gegenprobe geblieben** (vom zweiten Prüfer genannt): Flucht, bevor der Weg gesucht ist; Gaffer auf Stufe fern; Melden auf dem Weg zum Tor; Umdrehen auf dem Weg zum Tor. Zwei Schutzzeilen im Kern (Gerücht mit Stunde unter 0 oder älter als eine Woche; Frist schon abgelaufen) kann das Fundament heute gar nicht auslösen.
  - **Marken** über den Köpfen sind in der Schulter-Sicht klein; von oben sind sie gut zu sehen.

## Quellen
- Gesamtplan, Bauliste Stufe 2 (freigegeben 10.12., 17:27) und Entscheidungen Frage 1 bis 11 vom 10.12. – Stand 12.12., gelesen.
- `docs/plan/verbindungen.md` Abschnitte 1 und 2 (eine Wahrheit, feste Reihenfolge, drei Stufen, Grenzen) – Stand 12.12., gelesen.
- `docs/plan/bevoelkerung.md` (Recherche-Zahlen Abschnitt 2, Lagen 4.2, Tageslauf 5, Kriminalität 6; Verteilung auf Viertel gilt nur für Karte 2) – gelesen.
- `docs/plan/npc-system.md` (Aufbau: wer, was gerade, wahrnehmen, Zeugen, erinnern, Stufen) – gelesen.
- `docs/plan/typen.md` (vier Temperamente; die 36 Typen sind nicht abgenommen) – gelesen bis zur Tabelle der Temperamente.
- `docs/plan/bauzettel-fundament.md` (Schnittstellen des Kerns) – gelesen.
- Zahlen der Recherche: Kleine Berlin-Statistik 2000, Polizeiliche Kriminalstatistik 1995, Stadtverkehr Frankfurt (Links in `bevoelkerung.md`).

## Annahmen (vor dem Bau an den Daten geprüft)
- Die Hausdaten der Kartenrunde tragen je Körper `bewohner` und `arbeitsplaetze`: geprüft, Summen 116 205 und 24 000.
- Jedes bewohnte Haus hat eine Tür am großen Gehwegnetz: geprüft, 3 345 von 3 345.
- Die Schicht je Haus steht in `wirtschaft.json` (Feld `s`): geprüft, für alle bewohnten Häuser.
- Läden haben Öffnungszeiten und Arbeitsplätze: geprüft, 504 Läden, 1 862 Plätze; 62 ohne eigene Tür (bekommen den nächsten Gehweg-Punkt, 12 davon weiter als 30 m).
- Das Gehwegnetz liegt schon in der Spieldatei (`D.gehwege`): geprüft in `grund_welt.py`.
- Der Fundament-Kern reicht für alle sechs Runden ohne Änderung: **Annahme, nicht geprüft**; wird je Runde geprüft.
- 3 500 Benannte kosten unter 4 ms je Runde: am Fundament mit 3 500 Probe-Punkten gemessen (p99 2,0 ms); mit Wegsuche **noch nicht gemessen** (LE7).
