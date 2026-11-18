# THE BLOCK – Verbindungsplan: was mit was reden muss (Fassung 3, 11.11.2026; nachgeführt 23:40; **13.11., 11:05: Abschnitt 9 – Stand im neuen Motor**)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Die Grundsätze und Grundbausteine (Wege, Plätze, Ereignisse, Rollen, Stufen) gelten. **An Karte 2 hängen:** Abschnitt 9 (Stand im neuen Motor) und alle Verweise auf Spurnetz und Kartenfelder. Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

> **Wichtig seit 13.11.:** „Haben wir“ in den Abschnitten 3 bis 5 meint das alte Spiel (Verkehr V76). Was davon in der neuen Welt da ist, steht in Abschnitt 9. Der Plan selbst – die sechs gemeinsamen Dinge, die Verbindungskarte, die Reihenfolge – gilt unverändert.

**Nachgeführt:** Grenzen auf 900 benannte Personen, Abschnitt 7 mit den inzwischen gefallenen Entscheidungen, Verweis auf den Teil für Karte 2 (`the-block-verbindungen-karte2.md`, Abschnitt 9). Noch offen und vor Phase 3 fällig: Fassung 4 für die Systeme (Aufgaben in fünf Rängen, Entscheidungstabellen je Auslöser, Gruppen, Fähigkeiten als Daten; Studie R1–R40).

Auftrag des Projektinhabers: recherchieren, wie NPC-Systeme, Verkehr und Welt zusammenspielen (GTA 2 im Code, neuere GTA, moderne Simulationen), und daraus einen Plan machen, der „bombenfest" ist: Es muss vorher klar sein, was mit was verbunden wird, damit alles immersiv und realistisch wirkt. Ziel ist eine **Simulation**, keine Kulisse.

Stand: Plan nach zwei Recherche-Runden und dem Vortrag zu Kingdom Come Deliverance II (Folien vom Projektinhaber geliefert). Gebaut ist nur, was unter „haben wir" steht. **Vor dem Bauen braucht es die Entscheidungen in Abschnitt 7.**

## 1. Was die Recherche zeigt

### GTA 2 (aus dem Nachbau des Spielcodes gelesen)
- **Fahrer sind erst mal keine Personen.** Alle Autos im normalen Verkehr teilen sich einen Platzhalter-Fahrer. Erst wenn etwas passiert, wird daraus eine Figur mit Rolle: herausgezogen → „beraubter Fahrer" (flieht, kommt wütend zurück oder schießt), beschossen → „verängstigter Fahrer".
- **Über die Straße gehen** ist ein Ablauf in drei Schritten: am Rand warten, queren, danach kurz stehen. Beim Queren liegt eine unsichtbare Markierung „Fußgänger quert" auf der Straße; Autos bremsen dafür wie für jedes Hindernis. Fußgänger und Autos kennen sich nicht direkt.
- **Kunden entstehen an Orten:** Wer in der Zone einer Haltestelle steht, wird mit 10 % Chance zum Buskunden, höchstens 5 warten gleichzeitig, und nur, wenn der Bus nicht voll ist. Den Bus gibt es nur, wenn eine Haltestelle im Bild ist. Taxis tragen sich in eine Liste ein, der Kunde holt sich das nächste.
- **Lehre:** GTA 2 simuliert nur dort, wo der Spieler hinsieht, aber nach festen Regeln, die sich überall gleich anfühlen.

### GTA 3 bis GTA V
- **Erscheinen nach Blick** (Obbe Vermeij, früher Rockstar): in Blickrichtung entstehen Autos weit weg (rund 70 m), außerhalb des Blicks nah (15 m); volle Fahrphysik nur nahe beim Spieler.
- **Szenarien an Orten:** Fahrzeug, Leute und Ort gehören zusammen (Auto parkt, Leute steigen aus und gehen zu einem Ziel; leere Wagen an Feuerwache, Krankenhaus, Werkstatt; Lieferwagen und Geldtransporter fahren feste Stücke und werden danach normaler Verkehr).
- **Ereignisse als Liste:** GTA V kennt rund 50 „schockierende Ereignisse", auf die Leute reagieren können, darunter Autounfall, Massenkarambolage, Verfolgungsjagd, Fahren auf dem Gehweg, verrückter Fahrer, Motor aufheulen, Hupe, Autoalarm, Sirene, Schuss, Schießerei, jemand angefahren, Raub, sichtbare Waffe, Explosion, Feuer, rennende Menge, gesehener Autodiebstahl, gesehener Streit, Leiche, schickes Auto. Dazu eigene Ereignisse für „Verbrechen gemeldet", „Hilferuf", „jemand steigt in mein Auto", „aus dem Auto gezerrt". Wie stark und wie weit jedes wirkt, steht in den Quellen nicht.

### Kingdom Come Deliverance I und II (Vortrag GDC 2026, Petr Smrček, ganze Folien gelesen)
Das ist das nächste Vorbild für „ganze Welt wird simuliert": 2.400 Figuren auf zwei Karten von 4 × 4 km, 1.400 davon in einer Stadt, alle immer vorhanden.
- **Warum die ganze Welt:** Figuren stehen dann richtig, Folgen wirken auf die Welt, und es geht auch ohne den Spieler weiter.
- **Fehler im ersten Teil:** erst alles bauen, später schneller machen. Ergebnis: rund 600 Figuren bei 30 Bildern pro Sekunde, die Abläufe mussten überall zwischen „nah" und „fern" unterscheiden und wurden unübersichtlich.
- **Zweiter Teil: von Anfang an mit drei Stufen geplant.**
  - **Nah:** höchstens 70 Figuren, bis 150 m. Alles genau.
  - **Mittel:** bis 400 Figuren oder 600 m. Lage und Zustand genau, volle Entscheidungen, aber ohne teure Darstellung; kann sofort auf „nah" wechseln.
  - **Fern:** alle übrigen. Lage nur auf etwa 10 m genau, keine Gegenstände, keine Wahrnehmung. Was die Figur tut, wird nicht ausgeführt, nur **ausgewählt**: aus Tageszeit, Eigenschaften der Figur, Bedingungen und einem festen Zufall. Bewegung nur entlang der Wege. Speicher je Figur sinkt auf ein Viertel.
- **Stufe nach Kontingent, nicht nur nach Entfernung:** Figuren werden nach Entfernung sortiert; die ersten 70 sind nah, die nächsten 400 mittel, der Rest fern. Mit Trägheit beim Wechsel, damit niemand an der Grenze hin- und herspringt. Entfernungen werden reihum nur etwa alle 10 Bilder neu gemessen.
- **Wechsel ist kein Schalter:** Er läuft in Schritten, mit eigenem Kontingent, und räumt den alten Ablauf sauber auf.
- **Ferne Ereignisse:** Ferne Figuren nehmen nichts wahr. Ein Verbrechen hat aber eine eigene Darstellung in der Welt und holt die Figuren in seiner Nähe auf die mittlere Stufe.
- **Die Karte wird für die Grenzen gebaut:** keine langen geraden Straßen, keine durchsichtigen Zäune, weiche Sichtbrecher. Die Stadt ist in Sichtbereiche von rund 100 m² geteilt; wer von hier aus nicht zu sehen ist, wird nicht genau gerechnet. Ergebnis: 1.400 Figuren bei 60 Bildern pro Sekunde, Sichtweite für Figuren etwa 50 m.
- **Nicht jeder braucht eine Identität:** Tiere werden einfach erzeugt, ohne Namen und ohne dass jemand auf sie verweist. Das halbiert die Zahl der vollen Figuren.
- **Zeit überspringen und Schnellreise** werden wirklich gerechnet (Verbrechen, Gefahr), mit kleinen Kontingenten.
- **Rechenzeit der Figuren im zweiten Teil:** rund 6 Tausendstelsekunden je Bild, auf einem eigenen Rechenstrang.
- **Lehren des Vortrags:** Die ganze Welt zu simulieren geht und lohnt sich, ist aber viel Arbeit. Die Lage jeder Figur zu kennen ist das Wichtigste. Wiederkehrende Entscheidungen gehören in festen Code, nicht in Einzelabläufe. **Grenzen für Systeme und Umgebung früh festlegen.**

### Simulationen und Aufbauspiele
- **SUMO:** Gehwege, Wartebereiche und Übergänge liegen im selben Netz wie die Fahrspuren. Zebrastreifen: Fußgänger geht einfach. Ohne Vorrang: nur, wenn der Übergang für die ganze Querungszeit frei bleibt. Autos dürfen nicht über einen besetzten Übergang.
- **Die Sims:** Die Klugheit steckt in den Dingen, nicht in den Figuren. Jedes Ding **bietet an**, welches Bedürfnis es stillt. Die Figur bewertet alle Angebote nach eigenen Bedürfnissen, Charakter und Entfernung und nimmt **zufällig eins der besten**. In Sims 3 hat zusätzlich **die Nachbarschaft eigene Ziele** (z. B. 80 % haben Arbeit) und richtet Hintergrundfiguren danach aus.
- **Cities: Skylines II:** Jeder wählt seinen Weg nach Zeit, Bequemlichkeit, Geld und Risikobereitschaft. Wer keinen Parkplatz findet, nimmt Bus oder Füße oder geht woanders hin. Unfälle haben Ursachen; danach kommt Polizei, Abschleppdienst, bei Verletzten der Rettungswagen, der Verkehr staut sich und sucht nach einer Weile Umwege.
- **Watch Dogs Legion:** Beruf, Ort und Fahrzeug hängen zusammen, jede Figur hat einen Kalender. Eine Figur wird erst dauerhaft, wenn der Spieler sich für sie interessiert.
- **Unreal-Stadtdemo:** Leute und Verkehr laufen auf demselben Spurennetz und werden von einer gemeinsamen Stelle verwaltet; eigene Erzeuger für Leute, Kreuzungen, Verkehr und geparkte Autos.
- **Gleichlauf bei mehreren Spielern** (Regeln aus der Praxis): fester Zeitschritt, feste Reihenfolge, eigener Zufallsgenerator nur für die Simulation, bei Gleichstand immer nach Nummer entscheiden, Prüfsumme über den Zustand.

### Die gemeinsame Lehre
1. Systeme reden **über gemeinsame Dinge in der Welt**, nicht direkt miteinander.
2. **Die Welt bietet an, die Figur wählt.** Neues (Kneipe, Tankstelle, Boot) bringt sein Angebot selbst mit.
3. **Drei Stufen nach Kontingent:** genau, wo man hinsieht; mit denselben Regeln billiger daneben; fern nur noch „wer ist wo und tut was".
4. **Eine Figur wird erst zur Person, wenn sie wichtig wird;** viele brauchen nie eine Identität.
5. **Die Stadt hat eigene Ziele** und füllt nach.
6. **Grenzen zuerst:** Zahlen für Leute, Autos, Sichtweite und Rechenzeit stehen fest, bevor gebaut wird – und die Karte wird passend dazu gebaut.

## 2. Grundsätze der Simulation (gelten für alles, was gebaut wird)
1. **Eine Wahrheit:** Jede Tatsache steht an genau einer Stelle (Karte, Plätze, Ereignisse). Gezeichnet und gerechnet wird aus derselben Quelle.
2. **Fester Takt, feste Reihenfolge** je Runde: Uhr → Ereignisse verteilen → Stufen zuteilen → Stadt-Ziele (nachfüllen, entfernen) → Entscheidungen der Leute → Verkehr → Bewegung und Zusammenstöße → Folgen (Schaden, neue Ereignisse) → Zeichnen. Ereignisse wirken erst in der nächsten Runde.
3. **Erst belegen, dann hingehen:** Wer einen Platz will, belegt ihn vorher. Bei Gleichstand gewinnt die kleinere Nummer. Eine Belegung verfällt, wenn der Besitzer nicht ankommt.
4. **Gerechnet wird beim Gastgeber.** Mitspieler sehen das Ergebnis. (So ist der Mehrspieler-Modus schon gebaut.)
5. **Eigener Zufall** für die Simulation, getrennt vom Zeichnen.
6. **Drei Stufen, zugeteilt nach Kontingent** (Entfernung sortiert, mit Trägheit):
   - **Nah** (im Bild und knapp daneben): jede Figur, jedes Auto einzeln mit allem.
   - **Mittel** (ein Ring darum): Lage und Entscheidungen genau, ohne Fahrphysik und ohne Zeichnen; wechselt sofort auf nah.
   - **Fern** (Rest der Stadt): je Person nur Ort, Tätigkeit und Ziel, gewählt aus Uhrzeit, Rolle und festem Zufall; Bewegung entlang der Wege in großen Schritten. Namenlose Passanten und der normale Verkehr sind fern nur **Zahlen je Ort**.
   Ein Ereignis (Schuss, Unfall, Verbrechen) hebt seine Umgebung auf mittel, auch wenn der Spieler nicht dort ist.
7. **Die Abläufe merken nichts von den Stufen.** Ein Ablauf heißt „geh zur Kneipe"; wie genau das gerechnet wird, entscheidet die Stufe. (Der Fehler aus KCD 1.)
8. **Wechsel der Stufe in Schritten** mit eigenem Kontingent je Runde, nie im Bild sichtbar.
9. **Gespeichert wird wenig:** Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz. Nicht jede Figur.
10. **Grenzen, die vor dem Bauen feststehen** (Vorschlag, wird gemessen und dann festgeschrieben):
    - nah höchstens 60 Autos und 150 Leute, mittel höchstens 60 Autos und 300 Leute (Vorschlag, wird im neuen Motor gemessen); **benannte Personen in der ganzen Stadt: 900** (Entscheidung 23:22; gemessen: 1.000 Leute in der fernen Stufe 1,4 ms je Schritt);
    - eine Runde höchstens 4 Tausendstelsekunden auf dem Rechner (heute rund 1), auf dem Handy die Hälfte der Zahlen;
    - Sichtweite für Leute in der Ego-Sicht höchstens 40 Felder (ist heute so), für Häuser 96.
11. **Die Karte hält sich an die Grenzen:** In der Ego-Sicht gibt es keine Stelle, von der aus mehr Leute zu sehen wären als das Kontingent. Der Prüfer (`tools/stadt_pruef.py`) misst dafür die längste freie Sicht (Regel H6 im Teil Karte 2).
12. **Nichts hängt für immer:** Jeder Wartezustand hat ein Ende (Zeitgrenze, Ausweichplan, zuletzt Entfernen außer Sicht).
13. **Erst messen, dann glauben:** Zu jeder Verbindung gibt es einen Test, der ohne Bild viele Minuten vorrechnet und zählt.

## 3. Die sechs gemeinsamen Dinge – mit Regel und Test

| Ding | Was es ist | Darf nie passieren | Wie gemessen |
|---|---|---|---|
| **Wege** | Fahrspuren (haben wir), Gehwege mit Ecken und Übergängen (fehlt), Schienen (haben wir), später Wasser. Jeder Übergang gehört zu Fahrspur und Gehweg. | Fußgänger auf der Fahrbahn außerhalb eines Übergangs (außer Flucht). Auto auf besetztem Übergang. Jemand wartet länger als 60 s. | Stichproben: Anteil Leute auf Fahrbahn; Autos über besetzten Übergang; längste Wartezeit. |
| **Plätze** | Belegbare Stellen mit Angebot: Bank, Wartefläche, Haltestelle, Bahnsteig, Parkplatz, Tür, Tresen, Telefon, Zapfsäule. | Zwei auf demselben Platz. Platz bleibt belegt, obwohl keiner kommt. Jemand steht ohne Platz im Weg. | Zähler doppelt belegt; verwaiste Belegungen; Leute ohne Ziel. |
| **Ereignisse** | Ein Kanal: Art, Ort, Stärke, Reichweite, Auslöser, Dauer. Liste angelehnt an GTA V. Jedes Ereignis hat eine Darstellung in der Welt, auch fern. | Reaktion auf etwas, das die Figur nicht wahrnehmen konnte (Wand dazwischen, zu weit). Kettenreaktion ohne Ende. Ereignis fern vom Spieler bleibt ohne Folgen. | Je Ereignisart: wie viele hörten es, wie viele reagierten; Ereignisse pro Minute mit Obergrenze; Folgen ferner Ereignisse. |
| **Rollen** | Zugehörigkeit: Fahrer↔Auto, Verkäufer↔Laden, Bewohner↔Haus und Viertel, Crew↔Revier. Platzhalter wird Person, wenn etwas passiert. | Auto fährt ohne Fahrer. Laden offen ohne Verkäufer. Person ohne Zuhause-Viertel. | Zähler je Fall, soll 0 sein. |
| **Uhr und Stufen** | Tageszeit, drei Stufen, Stadt-Ziele je Ort. | Leute oder Autos entstehen, verschwinden oder springen im Bild. Ein Ort ist beim Zurückkommen grundlos anders. Eine benannte Person ist an zwei Orten oder nirgends. | Zähler „im Bild aufgetaucht"; Vergleich fern gegen nah beim Annähern; Lage jeder benannten Person jederzeit abfragbar. |
| **Erinnerung** | Orte und Viertel merken sich Vorfälle und den Ruf des Spielers. | Erinnerung ohne Wirkung. Wirkung ohne erkennbaren Grund für den Spieler. | Je Erinnerungsart: wo wird sie gelesen. |

## 4. Verbindungskarte der ganzen Welt

| Was | hängt an | über | Beispiel im Spiel |
|---|---|---|---|
| Fußgänger ↔ Verkehr | Übergänge, Ampel | Wege, Plätze | wartet an der Ampel, geht bei Grün; Autos halten am Zebrastreifen |
| Fußgänger ↔ Verkehr | Gefahr | Ereignisse | springt zur Seite bei Hupen, gafft beim Unfall, flieht bei Vollgas auf dem Gehweg |
| Fahrer ↔ Auto | Zugehörigkeit | Rollen | steigt aus, kommt später zurück; nach Diebstahl flieht er oder wehrt sich |
| Auto ↔ Orte | Parkplatz, Einfahrt, Zapfsäule, Lieferzone | Plätze | parkt vor dem Laden; kein Parkplatz → fährt weiter oder kommt zu Fuß |
| Leute ↔ Bus, Bahn, Taxi | Haltestelle, Bahnsteig, Taxistand | Plätze, Rollen | warten, steigen ein und aus; Taxi wird herangewinkt |
| Leute ↔ Läden und Häuser | Tür, Tresen, Bank | Plätze, Uhr | Kneipe füllt sich abends, Leute gehen nach Hause |
| Leute ↔ Leute | Gespräch, Streit, Gruppe | Ereignisse, Rollen | Zeuge erzählt weiter, Freunde greifen ein |
| Polizei und Rettung ↔ alles | Meldung, Einsatzort | Ereignisse, Wege | Zeuge ruft an, Streife fährt hin, Verkehr macht Platz, Abschleppen nach Unfall |
| Crews ↔ Viertel | Revier, Treffpunkte | Rollen, Erinnerung | Crew steht an ihrer Ecke, reagiert auf Fremde und Tags |
| Verkehr ↔ Verkehr | Vorfahrt, Stau, Unfall | Wege, Ereignisse | haben wir (V76) |
| Uhr und Wetter ↔ alles | Dichte, Licht, Tempo | Uhr | nachts weniger Leute; Regen: langsamer, Leute unter Vordächern |
| Wirtschaft ↔ Orte | Kundschaft, Lieferung, Miete | Plätze, Uhr | Laden verdient, wenn Leute kommen; Lieferwagen bringt Ware |
| Zeit überspringen ↔ alles | Bahnfahrt, Schlafen, Warten | Uhr und Stufen | die Welt läuft in der Zeit wirklich weiter |
| Spieler ↔ alles | Auslöser und Ziel | Ereignisse, Erinnerung | alles oben reagiert auch auf den Spieler |

## 5. Was im Verkehr jetzt vorbereitet wird
1. **Übergänge ins Netz:** Jede Spur und jeder Abbiegebogen kennt die Übergänge, die er kreuzt. Besetzter Übergang wirkt wie ein Auto mit Vorfahrt.
2. **Gehweg-Ecken als Warteflächen** mit Plätzen; die Ampel beantwortet „darf ich jetzt?" für Fußgänger.
3. **Fahrer mit Ziel:** Auto kann ein Ziel haben (Parkplatz, Haltestelle, Ort), dort halten, Leute aus- und einsteigen lassen.
4. **Parkplätze, Haltestellen, Taxistand als Plätze.**
5. **Verkehr meldet und hört Ereignisse** (Unfall, Vollbremsung, Hupen, Stau, Blaulicht; Schuss → Fahrer flieht).
6. **Fahrten von A nach B** auf dem neuen Netz (Taxi, Bus, Verfolger, Lieferwagen, Pendler).
7. **Auskunft für andere:** Warum steht dieses Auto? Ist der Übergang frei? Wann kommt das nächste Auto?
8. **Mittlere Stufe für Autos:** auf der Spur weiterrechnen ohne Fahrphysik (der neue Verkehr kann das schon, weil Autos auf Linien liegen); fern nur Zahlen je Straße.

## 6. Reihenfolge
1. Grenzen messen und festschreiben (Grundsatz 10 und 11).
2. Grundbausteine als eigene Module: **Ereignisse**, **Plätze**, **Übergänge**, **Stufen** – jeder mit seinem Test.
3. Verkehr anschließen (Abschnitt 5), Taxi/Bus/Verfolger aufs neue Netz.
4. Mit den heutigen Passanten: an der Ampel warten, Zebrastreifen, auf Hupen und Unfälle reagieren.
5. NPC-System neu auf diesen Bausteinen.
6. Die übrigen Zeilen der Verbindungskarte.

## 7. Entscheidungen des Projektinhabers (Stand 23:40)
1. **Tiefe der Simulation: B – Mischform.** Die Stadt führt Zahlen je Ort und füllt danach; dazu **900 benannte Personen** mit echtem Leben über alle drei Stufen. Namenlose Passanten ohne Identität.
2. **Polizei kommt nur mit Zeugen** oder wenn ein Polizist es selbst sieht.
3. **Kriminelle Passanten: ja** (Taschendiebe, Autoknacker, Dealer, Hehler; Bevölkerungsplan 4.4). Kriminalität im Verhältnis wie echt, aber häufiger.
4. **Tagesablauf:** benannte Personen mit echten Wegen (Zuhause, Arbeit, Läden, Treffpunkte), Passanten nach Belegungstabellen je Zonenart und Zeitfenster.
5. **Erinnerung sperrt vorerst nichts;** sie ändert Ton, Preis, Bereitschaft.
6. **Zwei Crews und die Bäckerei-Kette** als Mächte; „Aufmerksamkeit" je Macht.

**Noch offen:**
- Dürfen Taschendiebe und Autoknacker auch den Spieler beklauen?
- Welche Bedürfnisse haben die Leute (Vorschlag: Hunger, Durst, Geld, Gesellschaft, Ruhe, Rausch, Sicherheit)?
- Woran erkennst du „fertig"? Ein bis drei Sätze der Art „Ich stehe 10 Minuten an einer Kreuzung und sehe nichts Dummes".

## 8. Was noch nicht belegt ist
- Wie weit und wie lange die einzelnen Ereignisse in GTA V wirken.
- Wie die Unreal-Stadtdemo Übergänge mit der Ampel öffnet und schließt.
- Der Reddit-Beitrag „What exactly is it about GTA V's world…" (vom Projektinhaber genannt) ist von hier aus gesperrt; sein Inhalt fehlt.
- Der zweite KCD-Vortrag, auf den die Folien verweisen (GDC 2025, Matěj Marko: wie die Figuren ihre Abläufe wählen).

## 9. Stand im neuen Motor (13.11., 11:05)

Geprüft am Code (`tools/welt_motor.html`, `src/v2/verkehr2.js`) und an Karte 2, Entwurf 13.

### 9.1 Die sechs gemeinsamen Dinge
| Ding | In der Karte 2 | Im neuen Motor | Fehlt |
|---|---|---|---|
| **Wege** | Fahrspuren, Bögen, Vorfahrt, Ampelphasen (Spurnetz); 701 Übergänge; Gleise; Gehwege als Felder | Der Verkehr fährt auf den Spuren. Passanten gehen auf Gehweg-Feldern, ohne Netz | Gehweg-Netz mit Ecken; Übergänge für Fußgänger; Schiene mit Zug |
| **Plätze** | 20 Parkplätze, 25 Haltestellen, 7 Stationen, Eingänge, 67 Orte | nichts | das ganze Modul |
| **Ereignisse** | – | nichts | das ganze Modul |
| **Rollen** | je Haus: Bewohner, Wohnungen, Crew, Laden | nichts (Autos des Verkehrs haben keinen Fahrer als Figur) | das ganze Modul |
| **Uhr und Stufen** | Belegung nach Uhrzeit | feste Uhr 14; der Verkehr hat eine Stufe (fern, auf Spuren) | laufende Uhr; nahe Stufe; Zähler „im Bild aufgetaucht“ |
| **Erinnerung** | – | nichts | das ganze Modul |

### 9.2 Verbindungen, die in der Nacht zum 13.11. ohne Plan entstanden sind
| Verbindung | Wie gelöst | Bewertung |
|---|---|---|
| Spieler und eigenes Auto ↔ Verkehr | Halte-Regel im Motor: Autos des Verkehrs halten vor Spieler und Auto. Sitzt **außerhalb** des Rechenkerns | Notlösung. Gehört als „Hindernis auf der Spur“ in den Kern (Abschnitt 5, Punkte 1 und 7) |
| Verkehr ↔ Kamera | Neue Autos entstehen 190–220 m entfernt – ausgelegt für die Draufsicht der Messung | verletzt in der Welt die Regel „nichts entsteht im Bild“; nicht gemessen |
| Passanten ↔ Verkehr | keine: Passanten bleiben auf dem Gehweg und überqueren nie | Platzhalter |
| Passanten ↔ Autos, Spieler | Autos im Weg sperren; mehr nicht | Platzhalter |
| Fahren ↔ Welt | eigene Kollision des Autos gegen Häuser und Gelände; eigene Fahrwerte im Motor | zweite Stelle neben `daten/fahrzeuge.json` |
| Zeit | Motor rechnet mit der Bildzeit, Verkehr im 0,1-s-Takt, Passanten mit der Bildzeit | kein gemeinsamer Spielschritt |

### 9.3 Was daraus folgt
1. Vor jedem weiteren System kommt der **gemeinsame Spielschritt** (feste Zeit, feste Reihenfolge) – sonst misst jeder Test etwas anderes als das Spiel.
2. Die Reihenfolge aus Abschnitt 6 gilt weiter: Grenzen messen → Grundbausteine (Ereignisse, Plätze, Übergänge, Stufen) → Verkehr anschließen → Passanten → NPC-System.
3. Die drei Notlösungen aus 9.2 werden dabei ersetzt, nicht erweitert.
4. Jedes System bekommt vor seinem Bauzettel einen eigenen Unterabschnitt hier: womit verbunden, was nie passieren darf, wie gemessen.

## 10. Karte 3 (18.11.2026, Auftrag 2026-11-18-0048)
Für Karte 3 sind gebaut: der **gemeinsame Spielschritt** (9.3, Punkt 1) mit fester Reihenfolge nach Grundsatz 2, **Ereignisse** und **Plätze** als Module (`src/k3/fundament.js`), ein **Spurnetz** mit Parkplätzen (`tools/karte3/spurnetz3.py`), die **Bevölkerung** als Daten (Mischform B: Zahlen je Haus und 2 490 Benannte) und der **Verkehr** mit Blase um den Spieler; der Spieler ist jetzt Hindernis im Kern (ersetzt die Notlösung aus 9.2). Verbindungen, Verbote und Messungen je Ding: `bauzettel-simulation-k3.md`, Abschnitt 2. Weiter fehlen: Übergänge für Fußgänger, Stufen (nah, mittel, fern), Rollen (Fahrer als Person), Erinnerung.

## Quellen
- Nachbau des GTA-2-Codes (`CarAI.cpp`, `Ped.cpp`, `PublicTransport.cpp`, `TaxiList.cpp`, `enums.hpp`), vom Projektinhaber geliefert
- Petr Smrček: „Supporting thousands of NPCs in Kingdom Come: Deliverance & Kingdom Come: Deliverance 2", GDC 2026, Folien vom Projektinhaber geliefert
- SUMO, Pedestrians: https://sumo.dlr.de/docs/Simulation/Pedestrians.html
- GTA V, Vehicle Scenarios (Wiki): https://gta.fandom.com/wiki/Vehicles_in_GTA_V/Scenarios
- GTA V, Liste der Spiel-Ereignisse (FiveM-Doku): https://docs.fivem.net/docs/game-references/game-events/
- Obbe Vermeij über Verkehr in GTA 3 bis 4 (MeinMMO): https://mein-mmo.de/en/there-are-so-many-cars-in-gta-that-rockstar-needs-a-trick-to-manage-the-traffic,1191346
- Die Sims, „The Genius AI Behind The Sims" (Zusammenfassung): https://gameindustrylibrary.com/documents/gmtk-the-genius-ai-behind-the-sims
- Cities: Skylines II, Traffic AI: https://www.paradoxinteractive.com/games/cities-skylines-ii/features/traffic-ai
- Watch Dogs Legion Simulation (GamesRadar): https://www.gamesradar.com/watch-dogs-legion-simulation
- Unreal City Sample: https://dev.epicgames.com/documentation/unreal-engine/city-sample-project-unreal-engine-demonstration
- Gleichlauf bei mehreren Spielern (Game Developer): https://gamedeveloper.com/programming/minimizing-the-pain-of-lockstep-multiplayer
- CARLA Traffic Manager: https://carla.readthedocs.io/en/0.9.13/adv_traffic_manager/
