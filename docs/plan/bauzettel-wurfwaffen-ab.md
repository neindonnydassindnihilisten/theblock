# Bauzettel Wurfwaffen (Ausbau-Lauf C 9, 30.11.2026; Fassung 2 nach dem zweiten Prüfer) – Paket C9

Auftrag 2026-11-30-0124-ausbau-c (Lauf 9, Nachtlauf; bezug 2026-11-27-1607). Okay: Regel „Nachts weiterarbeiten“ (Projektinhaber 30.11., 00:31, Auswahl „Offene Punkte abarbeiten (Vorschlag)“, Fragen „Nach Vorschlag entscheiden“) – offener Punkt **Frage 2 des Kurzstands „Wurf- und Sprengwaffen?“**, Kategorie Kampf (zuerst). Rahmen: „Kampf: Regeln und Zahlen ganz“ (Fragerunde 27.11.). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (**nach Vorschlag, 30.11., kippbar**). **A** = Annahme ohne Quelle. Zweig `claude/ausbau-kampf`.

## 0. Die Wahl (Frage 2, nach Vorschlag, 30.11., kippbar)
- **Gebaut:** drei Wurfwaffen – **Pfandflasche** (Wunsch [W] in `erfahrungen.md` 6: „Pfandflasche wird geworfen“), **Molli** (Brandflasche) und **Granate** (beide in der Waffenliste des alten Spiels, `erfahrungen.md` 6). Grund: Wurfwaffen gehören zum GTA-Kampf (GTA 3 bis V: Molotow, Granate); die Flasche ist ein ausdrücklicher Wunsch.
- **Nicht gebaut:** Raketenwerfer, Flammenwerfer (Kriegsgerät, im Ostdeutschland 1996 kaum zu bekommen – **A**; dazu bräuchten sie Treffer an Autos, die Spur B hat), Elektroschocker (Nahkampf, eigener Zustand „betäubt“ – später mit den Kampfstilen). Sprengmittel für Tresore bleiben bei den Heists (ruhen, Projektinhaber 29.11.).

## 1. Was gebaut wird
`src/k3/wurf.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach dem Schuss, eigener Zufallsstrang `wurf`). Abhängigkeiten nur als Übergabe (F68): Nahkampf `K` (Pflicht – Leben der Leute), Läufer `F`, NPC I `N` (Wände), Schuss `S` (Pflicht – eine Hand), Geld `G`, Leben `L` (darf fehlen), Inventar C8 `I` (darf fehlen – Gewicht), Rückrufe `inventar()` (Polizei II) und `im_auto()`, Läden `art/karte3/wurf-daten.json` (`tools/karte3/wurf_daten.py`).
1. **Drei Wurfwaffen als Daten** (Tabelle in 4). Besitz im Inventar von Polizei II (`waffen` enthält die Art), die **Stückzahl** führt dieser Kern; das letzte Stück geworfen → die Art ist aus dem Inventar weg. Festnahme und Tod leeren das Inventar → die Stückzahl ist weg.
2. **Eine Hand mit Nahkampf und Schuss:** `waehle(w)` nimmt eine Wurfwaffe (im Besitz): die Schusswaffe kommt weg, die Nahkampf-Hand wird die Faust. Mit der Wurfwaffe in der Hand lehnt der Nahkampf Schläge ab (Rückruf `hand_fern` erweitert); wählt man im Nahkampf oder eine Schusswaffe, ist die Wurfwaffe weg.
3. **Werfen** `werfe()`: nur zu Fuß, nicht gesperrt (Leben), nicht im Liegen, frühestens einen Takt nach dem letzten Wurf, mit einem Stück. **Ziel** wie beim Schuss: der nächste Läufer bis zur Reichweite der Wurfwaffe, im Kegel bis 10° neben der Blickrichtung, ohne Wand, nicht tot; der Wurf geht auf **seinen Ort beim Wurf**. Ohne Ziel: 10 m in Blickrichtung, bei einer Wand davor bis kurz vor die Wand. **Streuung:** der Aufschlag liegt zufällig bis 5 % der Wurfweite neben dem Zielpunkt (eigener Zufallsstrang). **Flug:** 15 m/s, also Aufschlag nach Weite ÷ 15 s (mindestens eine Runde). Wer sich während des Flugs mehr als den Trefferradius bewegt, wird nicht getroffen.
4. **Pfandflasche** (eine volle Bierflasche vom Späti, Platzhalter-Gattung): beim Aufschlag trifft sie den nächsten stehenden Läufer (Lage `steht`; nicht umgestoßen, nicht liegend) bis 1 m um den Aufschlag (ohne Wand) mit 20 Punkten als Schlag (`K.verletze(m, 20, { art: 'schlag', waffe: 'flasche', d: 0 })` – er wehrt sich oder flieht wie bei einem Schlag, wehrt sich aber nur aus der Nähe). Keine Wirkung auf den Spieler.
5. **Molli:** beim Aufschlag bis 1 m ein direkter Treffer mit 25 Punkten am Nächsten (nicht am Spieler); dann brennt es **8 s** im Umkreis von **2,5 m**, ohne Wand zur Mitte. **Feuer fangen (Fassung 2):** wer direkt getroffen wird oder im Feuer steht, brennt am Körper **3 s weiter** – jede Sekunde 10 Punkte, solange er im Feuer steht und 3 s danach, nie zweimal in derselben Sekunde (Läufer, auch Liegende – sie sterben darin –, und der Spieler; im Auto, im Krankenhaus oder in Gewahrsam brennt der Spieler nicht weiter). Wer direkt getroffen sofort flieht, verliert 25 + 30 Punkte; wer stehen bleibt, ist nach 10 Sekunden tot. Treffer an Leuten als Art `schuss` (sie fliehen, Leben 0 = tot), am Spieler über `L.schaden(10, 'schuss', { von: 'molli' })`.
6. **Granate:** zündet **3 s nach dem Wurf** am Aufschlag (liegt dort, wenn sie früher landet): bis **3 m** 100 Punkte, dann linear weniger bis 0 bei **8 m**, an jedem Läufer (auch Liegenden) und am Spieler ohne Wand zur Mitte; Art `schuss`. **Im Auto nimmt der Spieler keinen Schaden** (weder Granate noch Feuer) – **A**, bis Spur B (Schaden am Auto) Treffer an Autos und Insassen rechnet.
7. **Kauf** `kaufe(w)`: ein Stück, bis 3 m vor der Tür eines Ladens, der die Wurfwaffe führt, ohne Wand, zur Öffnungszeit (Wirtschaft rechnet, sonst dieselbe Regel). **Pfandflasche** am Späti und im Getränkeladen (1,50 DM in die Kasse des Ladens; „Flasche Bier 0,5 l“), **Molli und Granate** nur unter der Hand bei den drei Waffenhändlern aus C3 (bar, schwarz zuerst, nach auswärts). Höchstens 6 Flaschen, 8 Mollis, 8 Granaten; mit dem Inventar C8 nur bis 30 kg (Gewicht je Stück zählt mit). **Plätze im Inventar** belegen Wurfwaffen nicht – wie die Schusswaffen („Waffen zählen nur beim Gewicht“, Wahl C8) – **A**. Abgelehnt ändert nichts.
8. **Ereignisse:** `wurf` (beim Werfen am Spieler: Waffe, Zielpunkt), `schuss` (Explosion und Brand am Ort des Aufschlags, Daten `{ waffe, ziel: 0, getroffen }` – damit melden Kampfreaktion C4 und Crews C5 die Tat „Schüsse“ und Leute fliehen; hören 150 m), `explosion` und `feuer` (Ort, Waffe; 150 m, für spätere Systeme), `waffe_gekauft` (Laden, Waffe, Betrag, Grund `wurf`; Reichweite 0). Treffer melden Nahkampf (`nahkampf_treffer`, `schuss_treffer`, `person_tot`) und Leben (`spieler_verletzt`, `spieler_tot`) wie bisher.
9. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Entwickler-Menü „Wurfwaffen (Probe)“, Zettel (Hand, Stückzahl, Ziel, Flug, Feuer, Granate), zwei Sprungpunkte „Test: Wurfwaffen – …“ in „Neu zum Testen“.

## 2. Was nicht gebaut wird
Tasten, Zielen und Wurfbogen mit der Maus, Kraft des Wurfs, Aussehen von Flug, Scherben, Feuer und Explosion, Ton; Scherben am Boden; Feuer, das sich ausbreitet; Treffer und Brand an Autos, Häusern, Dingen (Spur B, Motor); Polizei-Einheiten als Ziel (Marken ohne Leben); Raketenwerfer, Flammenwerfer, Elektroschocker (Abschnitt 0); Molli selbst bauen (Flasche + Benzin); leere Flaschen aufheben; Verdacht durch eine sichtbare Granate (kommt mit der Stufe „Ermittlung“); Wurfwaffen im Versteck ablegen. Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei; an fremden und eigenen Kernen **keine Zeile** – alles über Schnittstellen und Hüllen in `verknuepfe`.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Nahkampf (`nahkampf.js`) | `verletze`, `stand`, `hand`, `waehle`, Rückrufe `hand_fern`, `lege_fern_weg` (Hülle) | Leben der Leute an zwei Stellen; Schlag mit der Granate in der Hand; zwei Waffen in der Hand; ein Toter steht auf; Gegenschlag aus 15 m | W2, W4–W6 |
| Schuss (`schuss.js`) | `hand()`, `waehle('faust')` | Schusswaffe und Wurfwaffe zugleich in der Hand; Schuss ändert sich, solange nicht geworfen wird | W2, W10 |
| Polizei II (`polizei2.js`) | `inventar` (Rückruf) | Wurfwaffe in der Hand oder Stückzahl nach Festnahme oder Tod | W1, W2 |
| Inventar C8 (`inventar.js`) | Hülle um `gramm()`, `R.max_kg` | Kauf über 30 kg; Gewicht ohne die Wurfwaffen; Tempo falsch | W8 |
| Leben (`leben.js`) | `gesperrt()`, `liegt()`, `schaden(n, 'schuss', …)` | Wurf aus Krankenhaus, Gewahrsam, drinnen, Fahrgast, Auto, im Liegen; Schaden am Spieler an Leben vorbei | W3, W5, W6 |
| Geld (`geld.js`) | `stand('sp:bar')`, `bezahle` (Kasse), `vernichte(…, 'auswaerts')` | Kauf ohne Geld; Geld aus dem Nichts; halb gebucht | W8, W10 |
| NPC I (`npc.js`) | `frei()` (Wände) | Treffer, Brand, Explosion durch eine Wand | W3–W6 |
| Kampfreaktion C4, Crews C5 | Ereignis `schuss` am Aufschlag | Explosion ohne Tat; Tat ohne Wurf | W7 |
| Wirtschaft | Öffnungszeiten der Läden | Kauf bei geschlossenem Laden | W8 |
| Ereignisse (Fundament) | fünf Arten, Auslöser „spieler“ | Ereignis ohne Ursache; abgelehnt meldet etwas | W7, W8 |

**Unbemerkt falsch sein kann:** Feuer, das nie ausgeht (Liste wächst); eine Granate, die nie zündet (Liste wächst) oder zweimal; ein Läufer, der in einer Runde zweimal Brandschaden nimmt; Explosion trifft den Werfer durch eine Wand; Gewicht doppelt gezählt (Inventar und Hülle); Flasche trifft den Liegenden; Wurfweite über die Reichweite. Gemessen mit W1–W11 (W11 seit Fassung 2) und dem Langlauf (Listen leer nach Ende, Bilanz Geld 0, Stückzahl nie negativ).

## 4. Regeln mit Zahlen
| Wurfwaffe | Reichweite m | Takt s | Wirkung | Gewicht kg | Preis DM | höchstens | Laden |
|---|---|---|---|---|---|---|---|
| Pfandflasche | 15 | 0,8 | 20 als Schlag, bis 1 m, nur Stehende | 0,9 | 1,50 | 6 | Späti, Getränke |
| Molli | 15 | 1,0 | direkt 25 bis 1 m; Feuer 2,5 m, 8 s, 10 je s; Feuer fangen: 3 s weiter | 0,9 | 5 | 8 | Waffenhändler (unter der Hand) |
| Granate | 25 | 1,0 | nach 3 s: 100 bis 3 m, linear auf 0 bei 8 m | 0,6 | 150 | 8 | Waffenhändler (unter der Hand) |
| Zahl | Wert | Herkunft |
|---|---|---|
| Preis Pfandflasche | 1,50 DM | `daten/wirtschaft.json` → `spaeti` „Flasche Bier 0,5 l“ 1,5; im Getränkeladen derselbe Preis **A** |
| Preis Granate | 150 DM | `daten/preise.json` → `muni.granate` 1200 je Packung, im alten Spiel 8 Stück je Packung (`erfahrung-altes-spiel.json` WEAPONS `granate.ammo` 8) → 150 je Stück; eine Quelle für 1996 nicht gefunden (gesucht 30.11.) – **A** |
| Preis Molli | 5 DM | `daten/preise.json` → `muni.tinte` 25 (Molli im alten Spiel „tinte“) je Packung zu 8 wären 3,13 DM; aufgerundet für den Händler (Flasche, Benzin 1,60 DM/l laut `wirtschaft.json` → `tankstelle`, Lappen) – **A** |
| Schaden Granate 100 bis 3 m, 0 bei 8 m; Zünder 3 s | | **A** (tödlich im Nahbereich wie in GTA 3; Splitterwirkung nach außen schwächer) |
| Molli: direkt 25, Feuer 2,5 m, 8 s, 10 je s, Weiterbrennen 3 s | | **A** (Weiterbrennen nach GTA 3 bis V: Getroffene brennen; wer stehen bleibt, ist nach 10 s tot; wer direkt getroffen flieht, verliert 55) |
| Pfandflasche 20 Punkte | | **A** (eine volle Flasche wirkt wie ein Schläger, 21; fünf Treffer hauen um – mit 6 Stück möglich; Fassung 1 hatte 15, dann reichten 6 Stück nicht) |
| Reichweiten 15 / 15 / 25 m (Fassung 2: Molli wie die Flasche, gleiches Gewicht), Flug 15 m/s, Streuung 5 % der Weite, ohne Ziel 10 m, Takt 0,8 / 1,0 s | | **A** (Takt der Flasche aus dem alten Spiel `rate` 0,55 → zu schnell für einen Wurf; Granate und Molli `rate` 0,7 → 1,0) |
| Gewichte | Flasche 0,9 kg (volle 0,5-l-Bierflasche: rund 0,38 kg Glas + 0,5 kg Bier), Molli 0,9 kg, Granate 0,6 kg | **A** |
| Ereignis `wurf` 30 m, 60 s | | **A** wie `nahkampf_treffer` (30 m) |
| bis vor die Wand in Schritten von 0,5 m | | **A** (höchstens 0,5 m vor der Wand) |
| Kegel 10°, Händler 3 m, Ereignis 150 m / 60 s | | wie `schuss.js` (C3) |
| Explosion und Brand als `schuss`-Ereignis | Tat „Schüsse“ (hören 150 m, Schwere 3) | `npc.js` Art `gefahr` „Platzhalter für Schuss und Explosion“; GTA V „Explosion, Feuer“ unter den schockierenden Ereignissen (`verbindungen.md` 1) |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 6, nach Vorschlag, 30.11., kippbar): „[W] Pfandflasche wird geworfen: fliegt im Bogen, zerschellt mit Scherben und Klirren, Glasreste bleiben am Boden; im Wasser nur ein Platscher“ – Wurf und Treffer jetzt; Bogen, Scherben, Klirren, Glasreste, Platscher sind Aussehen und Ton (offen) · „Idee offen [W]: Flasche abbrechen und als Nahkampfwaffe“ – offen · Molli, Granate – jetzt · Flammenwerfer, Raketenwerfer, Elektroschocker – nicht (Abschnitt 0).

## 5. Prüfung zuerst (`test/k3-wurf.cjs`, vor dem Kern; Ausgangswert `art/karte3/wurf-ausgangswert.txt`)
Sollwerte in `SOLL` des Tests (F66), Gegenproben als Mutationen in `test/k3-wurf-mutationen.cjs`. Welt wie die Probe (`gesamt.js` `baue`, Objekt D der Gamedesign-Probe, F58) mit Leben, Nahkampf, Schuss, Inventar und Wurf über ihre `verknuepfe()`.
| Prüfung | Was |
|---|---|
| W1 Waffen, Besitz, Stückzahl | drei Wurfwaffen mit allen Zahlen; Stückzahl; letztes Stück → aus dem Inventar; Festnahme und Tod: weg |
| W2 Eine Hand | Wurf ↔ Schuss ↔ Nahkampf; Schlag mit Wurfwaffe abgelehnt; falsche Aufrufe ändern nichts |
| W3 Werfen, Ziel, Sperren, Takt | Reichweite genau und beidseitig; Kegel; Wand; ohne Ziel 10 m und vor der Wand; Takt auf die Runde; Sperren (Krankenhaus, Gewahrsam, drinnen, Fahrgast, Auto, liegt) |
| W4 Flug und Pfandflasche | Aufschlag nach Weite ÷ 15 s auf die Runde; 15 Punkte als Schlag bis 1 m (genau), nicht durch die Wand, nicht am Liegenden; ausgewichen = kein Treffer; Streuung bis 5 % |
| W5 Molli | direkt 25 bis 1 m; Feuer 2,5 m genau, 8 Takte zu 10, dann aus; Spieler im Feuer; Liegende sterben; keine zwei Takte in einer Sekunde |
| W6 Granate | Zünder 3 s ab Wurf auf die Runde; Schaden nach Abstand (3 m, 8 m, dazwischen linear); Spieler; Wand; Liegende; genau einmal |
| W7 Ereignisse | fünf Arten Feld für Feld; Tat „Schüsse“ in der Kampfreaktion; abgelehnt meldet nichts |
| W8 Kauf | Läden aus den Daten, 3 m genau, Öffnungszeiten, Preis genau, Kasse bzw. schwarz zuerst nach auswärts, höchstens n, Gewicht bis 30 kg mit Inventar; abgelehnt ändert nichts |
| W9 Gewicht | Inventar zählt je Stück mit, nach dem Wurf weniger, Tempo |
| W10 Zustände, Gleichlauf, Langlauf | Prüfsumme zweimal gleich; Zustand; alle anderen Systeme mit und ohne Wurf gleich, solange nicht geworfen wird; Langlauf: Listen leer, Bilanz Geld, Stückzahl ganz; Kerne unberührt; Probelauf |
Messgrößen: Flaschen bis umgehauen (5), Opfer je Granate am Markt und Kosten je Opfer (Langlauf). Fassung 2: **W11** – je Befund und je grün gebliebener Variante ein Fall (Abschnitt 6).

## 6. Zweiter Prüfer (Lauf 9, 30.11.2026) – Befunde und was daraus wurde
Eigener Agent nach `pruefer-vorlage.md`; 13 Befunde, 18 eigene Fehlervarianten des Kerns – **keine durch eine echte Prüfung erkannt** (14 grün, 4 nur zufällig rot über die Fall-leer-Grenze in W10). Dazu blieben im vollen Gegenproben-Lauf über Fassung 1 **9 von 125** Zeilen grün (`art/karte3/wurf-gegenproben-f1.txt`). Ergebnis und Varianten: `art/karte3/wurf-pruefer/`.
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1 | Pfandflasche 0,9 kg ist eine volle Flasche, gekauft; das alte Spiel hatte Preis 0, Schaden 26 | bleibt voll und gekauft (Pfand zum Finden kommt mit Spur A); Abweichung vom alten Spiel in den Quellen |
| 2 | Molli 20 m, Flasche 15 m bei gleichem Gewicht | Molli 15 m |
| 3 | 7 Flaschen bis umgehauen, man trägt 6 | Flasche 20 Punkte (5 bis umgehauen) |
| 4 | Getroffene brennen nicht weiter | Feuer fangen: 3 s weiterbrennen (Läufer und Spieler, nicht doppelt) |
| 5 | Spieler im Auto sicher, ohne Annahme | als **A** in 1.6 (bis Spur B Autos und Insassen rechnet) |
| 6 | Wurfwaffen ohne Platz im Inventar | als **A** in 1.7 (wie Schusswaffen, Wahl C8) |
| 7 | Flasche trifft Umgestoßene (Lage „boden“) | nur Lage `steht` |
| 8, 9 | „W1–W11“ ohne W11; Messgrößen fehlen | W11 neu; Opfer je Granate und Kosten je Opfer im Langlauf |
| 10 | W10 „mindestens 30 Würfe“ hängt vom Zufall ab | Fall-leer-Grenze 15, Leben und Gewahrsam im Ablauf zurückgesetzt |
| 11–13 | `wurf_m` 30, Wandschritt 0,5, alte Spielpreise ohne Kennzeichnung | in Abschnitt 4 als **A** bzw. als Abweichung in den Quellen |
| v1–v18 | Streuung nur eine Richtung / fest; Höchstwert, Ereignis, Schwarzgeld beim Händler; Molli-Treffer als Schlag, der Erste statt der Nächste; Daten von `feuer` und Molli-`schuss`; Grenze je Art; Samstag ohne Wirtschaft; Takt nach Wechsel; Spieler am Aufschlag; Molli und Granate folgen dem Ziel; `ziel` im Ereignis; nur sauberes Geld; Kegel ganz nah | je ein Fall in **W11** (bzw. W5, W8) und eine Zeile „W11 v…“ in `test/k3-wurf-mutationen.cjs`; v6 (Senke `entwickler` statt `auswaerts`) gleichwertig – `geld.js` führt nur eine Summe (wie C1 Befund 15, C3 v8) |
| 9 grüne Gegenproben | Wandschritt 0,8 m; Stück ohne Inventar; Tote als Ziel; der Fernere als Ziel; Flasche der Erste statt der Nächste; Molli direkt weiter; Granate voll „<“; Ende eingeschlossen ohne Wirtschaft; Gewicht nach Festnahme | neue Fälle in W11, W4, W5, W8 (genau gesuchte Wände, Festnahme in derselben Runde, zwei im Kegel, zwei im Meter mit kleinerer Nummer hinten, einzeln bei 1,05 m, Samstag 14:00); „Granate voll <“ gleichwertig (stetige Kurve) |
**Prüfung zuerst:** Fassung-2-Prüfung gegen den Kern Fassung 1: **6 von 11** (`art/karte3/wurf-ausgangswert-f2.txt`), gegen Fassung 2: 11 von 11. Gegenproben: 151 Zeilen.

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 8, 9 | 30.11. | Regel „Nachts weiterarbeiten“, offene Punkte nach Wichtigkeit (Kampf zuerst), Fragen nach Vorschlag, Grenzen | – |
| `erfahrungen.md` 6; `daten/erfahrung-altes-spiel.json` → WEAPONS | Fassung 1, 13.11. | Waffenliste (Molli, Granate, Pfandflasche als Wurf [W]), Takt, Stück je Packung | Raketenwerfer, Flammenwerfer, Elektroschocker nicht |
| `daten/preise.json` → `muni.granate`, `muni.tinte`; `daten/wirtschaft.json` → `spaeti`, `tankstelle` | 13.11. / 25.11. | Preise je Stück (abgeleitet), Flasche Bier 1,50 DM | 1996 nicht belegt (**A**); das alte Spiel hatte in WEAPONS eigene Spielpreise (Molli 900, Granate 1500, Flasche 0 – gefunden, Schaden 26, Takt 0,55) – nicht übernommen, weil `preise.json` die Tabelle „in D-Mark wie in echt“ ist; die Flasche wird gekauft (voll), weil es Pfand zum Finden erst mit Spur A (Fundsachen) gibt |
| `verbindungen.md` 1, 2 | Fassung 3 | GTA V: Explosion, Feuer als Ereignisse für Leute; eine Wahrheit; nichts hängt für immer | – |
| `bauzettel-schusswaffen-ab.md` | Fassung 2, 29.11. | Ziel (Kegel, Wand, nicht tot), Händler, eine Hand, Ereignis `schuss` 150 m | Wurf statt Schuss, Wirkung am Ort |
| `pruefer-vorlage.md` | 15.11. | zweiter Prüfer „Was davon gibt es in echt nicht?“ | – |
| Websuche „Handgranate Schwarzmarkt Preis D-Mark 1990er“ und „hand grenade black market price Balkans 1990s“, 30.11.2026 | – | keine verwertbare Zahl für 1996 gefunden (nur Sammlerangebote, Übersichten ohne Preis gelesen) | Preis bleibt **A** |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Späti und Getränkeläden haben eine Tür im Gehwegnetz | `art/karte3/npc-daten.json` → `laeden`, `wirtschaft.json` (30.11., 01:5x) | Späti L127, L128, L129, L155 (Meile), L307 (Bahnhofsviertel), Getränke L228–L231 (Nordvorstadt) mit Tür; Getränkemarkt L003 ohne Tür – nicht dabei |
| Öffnungszeiten | `wirtschaft.json` | Späti täglich 10:00–24:00 (600–1440), Getränke werktags 7:00–18:30, samstags 7:00–14:00, sonntags zu; Händler wie C3 |
| `K.verletze` nimmt `art: 'schlag'` (Stehende) und `'schuss'` (auch Liegende, tödlich); der Gegner rückt bis `o.d` nach | `src/k3/nahkampf.js` 190–199, 107 | ja – deshalb gibt der Wurf `d: 0` (Gegenschlag nur aus der Nähe) |
| Leben nimmt `schaden(n, 'schuss', daten)` und lehnt im Krankenhaus, Gewahrsam, drinnen, als Fahrgast ab | `src/k3/leben.js` 27, 62–70 | ja |
| Die Kampfreaktion macht aus jedem Ereignis `schuss` eine Tat „Schüsse“ am Ort des Ereignisses; Crews hören `schuss_treffer` und die Tat `schuesse` | `src/k3/kampfreaktion.js` 47–48, `crews.js` 21 | ja |
| Das Inventar C8 rechnet Gewicht, Kauf und Tempo nur über `this.gramm()`; Waffen ohne Eintrag in `waffen_kg` wiegen dort 0 | `src/k3/inventar.js` 84, 89, 93 | ja – eine Hülle um `gramm()` zählt die Wurfwaffen je Stück, ohne Doppelzählung |
| Schuss legt seine Waffe ab, wenn der Nahkampf wählt (`lege_fern_weg`); `S.waehle('faust')` macht beide Hände frei | `src/k3/schuss.js` 51–55, 171 | ja |
| Festnahme ersetzt das Inventar-Objekt, der Tod leert `waffen` | `polizei2.js` 144, `leben.js` 96–97 | ja – der Kern fragt das Inventar jede Runde neu |
