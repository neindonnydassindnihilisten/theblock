# Zweiter Prüfer B3 Verkehrsdynamik (28.11.2026, 18:3x–18:49, Lauf 5; eigener Agent, ändert nichts; Stand 11aad1d)

Jeder Befund ist ein Fehler. Skripte des Prüfers unter /tmp/claude-0/pruefer3/ (nicht im Repository). Behebung: Abschnitt unten.

Ich habe im Repository nichts geändert. Meine Skripte und Kopien liegen in /tmp/claude-0/pruefer3/: szenen.cjs (Szenen S1–S7), s8.cjs, mut.cjs (32 Varianten), m/<n>/ (Kernkopien). Der unveränderte Kern ist in D1–D8 grün; D9 habe ich nicht laufen lassen.

**Die drei schwersten Befunde:**
- **Rechts ranfahren stößt zusammen:** auf zwei Spuren mit anderen Wagen, sonst mit geparkten Wagen (Befunde 1 und 2).
- **Pulk hinter einem Bus:** Ist die Ausfahrt zurückgestaut, bleibt der Folger in der Kreuzung stehen (Befund 3).
- **Behauptete Gleichwertigkeit ist falsch:** Die Gegenprobe „Kreuzung egal“ wurde als gleichwertig gestrichen; für Lkw stimmt das nicht (Befund 5).

### Kern (Fragen 2 und 3)
1. **verkehr.js:378 – rechts ranfahren ohne Blick auf die Nachbarspur.** Fährt der Einsatzwagen auf der linken von zwei Spuren, fahren die Wagen vor ihm 1,4 m nach rechts, also in die rechte Spur. Gemessen (S2, Prüfnetz mit zwei Spuren, 3 Wagen links, 6 rechts): **33 Schritte mit Zusammenstoß** (`z.zusammenstoss`). D5 hat nur eine Spur.
2. **verkehr.js:378/477 – rechts ranfahren in geparkte Wagen.** Die Plätze liegen 2,17–2,22 m neben der Spurmitte (Kommentar Z. 24). Nach 1,4 m Versatz liegt die rechte Wagenkante bei 2,275 m. Gemessen (S3, Plätze 2,2 m rechts, belegt mit 'fest'): **`streift_geparkt` 84**. Weder D5 noch der Ladetest zählen das.
3. **verkehr.js:298–301 – Pulk (W25) hält die Kreuzung nicht frei.** Szene S5: Bus 12 m vorn, Pkw dahinter, in der Ausfahrt steht ein Wagen bei 22 m. Der Pkw folgt dem Bus im Pulk, G4 und G5 sind für ihn aufgehoben. Er bleibt bei Nase 1,3 m in der Ausfahrt stehen, **das Heck liegt 3,1 m im Bogen**. Ohne Pulk (Variante F05) wartet er an der Linie (399,2 m). Die Bedingung „Platz > a.l + 8“ rechnet mit dem Abstand vor der Nase des Vordermanns und nicht mit seiner Länge. Das widerspricht auch dem Sprungpunkt-Text in welt3.py:917 („keiner fährt in die Kreuzung, wenn dahinter kein Platz ist“).
4. **verkehr.js:239–242 und 404 – falsches „Auffahren“.** Ist der Vorbeifahrende mit der Nase vor dem Stehenden, sortiert der Kern ihn vor. Der Stehende sieht ihn dann als Vordermann mit negativem Abstand und zählt `z.auffahren`; dazu läuft `melde('auffahren')`. Gemessen: in der D1-Szene 9 Mal, alle beim Bus (S8a); in der D5-Szene 13 Mal; bei zwei Pkw hinter dem Bus 18 Mal. Kein Test für Karte 3 prüft `auffahren`.
5. **verkehr.js:495 – die Kreuzungsregel ist nicht gleichwertig.** Die Linien-Regel (25 m) deckt sie nur für Wagen bis gut 6 m ab. Lkw ohne `typ` dürfen vorbeifahren; aus B2 kommen Modelle bis 12 m. Gemessen (s8.cjs mit `kreuzung_m` aus): ein 12-m-Lkw gleitet erst **11,3 m vor dem Spurende** zurück, ein 7,5-m-Lkw bei 15,5 m. Mit dem echten Kern fährt keiner vorbei, die Regel greift also. Falsch sind darum:
   - die Behauptung in test/k3-dynamik-mutationen.cjs:2,
   - die Behauptung in bauzettel-dynamik-ab.md:49 („V06 … gleichwertig“),
   - die fehlende Szene in D3.
6. **verkehr.js:287–288 – G14 schaut nur auf die eigene Zufahrtsspur.** Der Einsatzwagen muss in `fs.autos` stehen und als `weg[0]` den feindlichen Bogen haben. Bei einer Zufahrt unter 50 m (eine vorige Spur, ein Bogen davor) greift der Vorrang also erst auf der letzten Spur. Der Bauzettel B3b sagt „bis 50 m vor dem Knoten“. Das ist aus dem Code gelesen; D6 hat eine Zufahrt von 200 m.
7. **verkehr.js:505–506 – keine Prüfung der Krümmung.** Der Bauzettel sagt (Z. 23, Grenzen): „vorbeigefahren wird darum nur auf Stücken ohne starke Krümmung“. Der Kern prüft nur den Abstand der Linien am Start (≤ 5 m). Gemessen (S7, Kurve mit r = 25 m, Bus in der Kurve): er fährt vorbei, die **Nase liegt bis 0,69 m neben der Gegenspur**.
8. **verkehr.js:509 – Wagen aus einer Einmündung werden nur zum Teil geprüft.** Geprüft werden nur Bögen in die Gegenspur, und nur wenn `w0 < 60` und dort ein Wagen ist oder Freigabe hat. Wartende in der Zufahrt dieser Bögen werden nicht geprüft. Für den Gegenverkehr sind `vorbeiPunkte` nur auf `gs` sichtbar (Z. 199), aus dem Bogen davor nicht.
   - In meiner Szene S1 (Gegenwagen 40–90 m vor der Kreuzung, 13,9 m/s) gab es keinen Stoß. Ein Fehler ist also nicht nachgewiesen, aber auch nicht geprüft (siehe Befund 14).
9. **§ 20 Abs. 1 StVO „auch im Gegenverkehr nur vorsichtig“** setzt der Kern nicht um: Der Gegenverkehr fährt am haltenden Bus mit vollem Tempo vorbei. Der Bauzettel zitiert den Satz ohne diesen Teil.

### Zahlen und Behauptungen ohne Quelle oder Abgleich (Frage 1)
10. **bauzettel-dynamik-ab.md:18 widerspricht W22 und dem Kern.** Der Bauzettel sagt „Zeit des Vorbeifahrens plus 3 s“. W22 und der Kern (Z. 507) rechnen + 2 × 1,5 s Gleiten + 3 s. Dazu kommen im Kern `Math.max(y.v, 3)` und + 10 m (Z. 508), die in keinem Doc stehen.
11. **Werte ohne Doc und ohne Prüfung:**
    - in EZ: `brems 2.5`, `gleiten_s 1.5`, `vorbei_m 2`;
    - im Kern: Seitenfenster „neben“ −2/+25 m (Z. 383), Schwelle `platz.k > 0.6` (Z. 241), `vorbeiPunkte` ab k > 0.3 (Z. 386);
    - beim Pulk: `PULK_V 2.0` und „+ 8 m“ (Z. 299). W25 nennt 2 m/s ohne Messung; die Variante mit 0,31 bleibt grün.
12. **IDM-Spannen „T 1,0–2,0 s, a 1,0–2,0 m/s²“ (Treiber, Hennecke, Helbing 2000)** stehen im Bauzettel (Z. 32), in W24 und im Kern (Z. 34). Soweit ich das Papier kenne, nennt es einen einzigen Satz (T 1,6 s, a 0,73 m/s², b 1,67 m/s², s0 2 m) und keine Spannen. Online nachgeprüft habe ich das nicht. Die Stelle der Spannen fehlt.
    - W25 nennt „Sättigung um 1 800 Wagen je Stunde Grün“ ohne Quelle.
13. **Sprungpunkt-Text welt3.py:912 „wartet rund 3 s“ ist falsch.** Der Kern verlangt, dass der Vordermann 3 s steht; der Wartende braucht nur 1 s (VB.warten_s). Dazu Befund 3 zu welt3.py:917.

### Prüfung (Frage 4): Varianten, die grün bleiben
Lauf über D1–D8 mit mut.cjs, Ersetzung jeweils `alt → neu` in verkehr.js.
14. **B3a (Vorbeifahren), grün bleiben:**
    - `luecke_m: 12` → `1000`
    - `kreuzung_m: 15` → `-100`
    - `rest_s: 3` → `0`
    - `if (s.autos.some(y => y.vorbei)) return;` → leer („einer nach dem anderen“ ungeprüft)
    - `R.einspurig || R.kreisel || R.tram` gestrichen (Gasse, Kreisel und Bahn ungeprüft)
    - Prüfung der Einmündung (Z. 509) gestrichen
    - `quer_max_m: 5` → `1e9`
    - `if (y.vorbei) return; }` → `}`
    - `k > 0.3` → `k > 0.95`
    - `linie_m: 25` → `23.1`
    - `vor_frei_m: 20` → `3` (D3 prüft nur eine Lücke von 2,6 m)
    - `* T + 10` → `* T + 0`
    - `y.d - y.l < w1` → `y.d < w1`
    - `gleiten_s: 1.5, rest_s` → `0.5`
15. **B3b (Einsatzwagen), grün bleiben:**
    - `links_m: 0.8` → `0.4` (D5 prüft nur höchstens 1,0 m)
    - `vorbei_m: 2` → `30`
    - G14 ohne den Fall `e.frei === j`
    - `if (tx < ich && !a.einsatz)` → `if (tx < ich)` (Vorrang ohne Ampel ungeprüft)
    - `!frei_ && echt` → `!a.einsatz && !frei_ && echt` (dass G4 für ihn weiter gilt, ist ungeprüft)
16. **B3c (Fahrstile) und B3d (Pulk), grün bleiben:**
    - `vorsichtig a 1.2` → `1.35` und `forsch a 1.8` → `1.45`: Das Anfahren wird nur in der Reihenfolge geprüft.
    - `geduld_s: 15` → `15.9`: geprüft wird nur ±1 s.
    - `PULK_V 2.0` → `0.31`
    - `frei_` ohne Platzprüfung
    - Pulk aus jeder Spur (`x.her[0]…` → `true`)
17. **test/k3-dynamik.cjs:108 – D1 bricht ab.** Fährt der Pkw vorbei, ohne zu halten (`halt === null`), endet D1 mit `TypeError … halt.toFixed` statt mit ROT. Gefunden mit der Variante `warten_s: 0`. Der Sammler meldet das als „lädt nicht“ und nicht als rot.
18. **Zu lockere Fälle:**
    - D2: Gegenverkehr entsteht nur bei `S1_0` d = 1; keiner kommt über die Kreuzung.
    - D5: nur eine Spur, ohne geparkte Wagen (deshalb fallen Befunde 1 und 2 nicht auf).
    - D8 (c): nur ein stehender Pkw, kein Bus, kein Rückstau.
    - D9 (Z. 322): nur die Untergrenze. „Tags überfüllt“ aus dem Verbindungsplan wird nicht gemessen.
    - Kein Test zählt `auffahren` oder `streift_geparkt`.
19. **test/k3-dynamik.cjs:228 – toter Ausdruck.** `quer_rot = … (V.z.einsatz_rot === undefined ? 0 : 0)` wird nie benutzt.

### Ladetest test/k3-dynamik-welt.cjs
20. **„Bus-Halt“ (Z. 22–28):** Kein Bus wird geprüft. `panne()` nimmt irgendein Auto bis 120 m vor dem Spieler, nicht am Halt. Geprüft wird nur, dass ein Wagen „hinter“ an ihm vorbei ist, ohne Querlage und ohne Tempo. Bestanden mit 1 eigener Sicht bei 6 Pannen.
21. **„Ampel“ (Z. 33–38):**
    - verlangt nur, dass mindestens 1 Wagen rechts ranfährt;
    - zählt nur `zusammenstoss`, nicht `streift_geparkt` (Befund 2) und nicht `auffahren`;
    - prüft weder G14 noch Stau oder Pulk, obwohl der Sprungpunkt „Stau an der Ampel löst sich“ heißt.

**Was der Projektinhaber beitragen kann:**
- Entscheiden, ob rechts ranfahren auf Straßen mit mehreren Spuren und neben geparkten Wagen anders laufen soll (Befunde 1 und 2). Beispiele: auf der linken Spur nach links, oder nur verlangsamen statt versetzen.
- Entscheiden, ob der Pulk hinter langen Wagen gelten soll (Befund 3).

## Behebung (Lauf 5, 28.11., 18:5x–19:3x)
| Befund | Behebung im Kern (`verkehr.js`) | Prüfung |
|---|---|---|
| 1 | rechts ran nur so weit, wie Platz ist (`raumRechts`: Wagen der rechten Nachbarspur 8 m vor bis 15 m hinter ihm); reicht der Platz nicht, hält er nicht (`platzReicht`), der Einsatzwagen folgt; wer in die Nachbarspur ragt, ist dort Hindernis | D11 (a), (a2); Z13, Z15, Z16, Z18 |
| 2 | geparkte Wagen rechts begrenzen den Platz (`raumRechts`, belegte Plätze) | D11 (b) zählt `streift_geparkt`, Einsatzwagen steckt nicht fest; Z14 |
| 3 | Pulk nur mit Platz in der Ausfahrt für alle im Pulk und sich selbst (`pulkPlatz`); nur aus derselben Spur (Ausfahrt: `her[0]` = Bogen) | D12 (a)–(e); F13–F16 |
| 4 | wer an mir vorbeifährt (Vorbeifahren an mir, Einsatzwagen, für den ich rechts stehe), ist nicht mein Vordermann | D1, D5, D10 (a) zählen `auffahren`; V34 |
| 5 | V06 wieder als Gegenprobe; D3 „lkw“ (12 m hinter einer Panne 27 m vor der Linie); Text in Gegenproben-Datei und Bauzettel berichtigt | D3; V06 |
| 6 | G14 über `einsatzKommt(j)`: auf dem Weg des Einsatzwagens bis 50 m, auch über eine Linie und einen Bogen davor | D11 (e); Z17 |
| 7 | Versatz zur Gegenspur über die ganze Strecke höchstens 0,5 m anders (`krumm_m`), sonst nicht vorbei | D10 (d); V29 |
| 8 | Einmündung: auch wer bis 25 m vor deren Linie wartet; Gegenverkehr im Bogen und auf der Spur davor wird mit seiner Ankunft gerechnet; Abbruch beim Ausscheren, wenn Gegenverkehr auftaucht (beim Bau gefunden) | D10 (f1), (f2), (i), (l); V21, V22, V32, V33 |
| 9 | § 20 Abs. 1 „auch im Gegenverkehr“: am haltenden Linienbus höchstens 20 km/h (`busGegen`); das Vorbeifahren rechnet die langsame Strecke mit | D10 (e); V30, V31; D2 Fassung 3 |
| 10–12 | Bauzettel B3a mit der ganzen Rechnung; W22–W25 Fassung 2 mit allen Zahlen; IDM-Quelle berichtigt (keine Spannen), „1 800 Wagen“ gestrichen | `bauzettel-dynamik-ab.md`, `wahlen-b.md` |
| 13 | Sprungpunkt-Text: „Steht der Bus 3 s, schert … aus“; „rechts ran, wenn Platz ist“ | `welt3.py` |
| 14–16 | je grün gebliebene Variante eine Gegenprobe und eine Szene oder Anfrage an den Kern (V15–V34, Z09–Z18, F11–F16); D7 Anfahren gegen eigene Rechnung, Ungeduld ±0,1 s; D10 (h) Zeitbedarf gegen eigene Rechnung ±0,5 m | 68 von 68 rot (`b3-test.txt`) |
| 17 | D1 meldet „Fall leer“ statt abzubrechen | D1 |
| 18 | D2 Gegenverkehr kommt über die Kreuzung (dabei gefunden: die Prüfung nahm ihn vor der Kreuzung heraus); D5/D11 mit zwei Spuren und Geparkten; D9 auch Obergrenze; D12 (b), (e) mit Bus und Rückstau | D2, D9, D11, D12 |
| 19 | toter Ausdruck entfernt | D6 |
| 20, 21 | Ladetest Fassung 2: Panne auf der Spur des Halts, seitlich ≥ 2 m und ≤ 20 km/h; Ampel: eigene Rechnung des Vorrangs, Pulk gezählt, gestreift und Auffahren gezählt | `b3-welt.txt` |
**Offen, Frage an den Projektinhaber:** Rettungsgasse (§ 11 Abs. 2 StVO) statt „rechts ran, wenn Platz“ auf mehrspurigen Straßen (W23 Fassung 2).
