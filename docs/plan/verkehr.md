# THE BLOCK – Verkehr: Regeln und Aufbau (Fassung 4, 12.11.2026, nach 2:29)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Regeln und Aufbau des Verkehrs (zwei Stufen, Vorfahrt, Ampel-Uhr) gelten als Entwurf. **An Karte 2 hängen:** Spurnetz und Belegung (`art/karte2/`), alle Messwerte, Einbahnstraßen, Straßennamen (Meile, Feldstraße), Hochbahn. Karte 3 hat noch kein Spurnetz und Straßenbahn statt Hochbahn. Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

Fassung 4 ersetzt Fassung 3: Die Belegung um den Spieler nach den Regeln aus der Studie ist eingebaut und gemessen (Abschnitt „Belegung um den Spieler"). Der Abgleich mit den GTA-Daten ist auf Stand. Fassung 3 ersetzte Fassung 2 vollständig. Neu: **Verkehr 2** hat begonnen (Entscheidung des Projektinhabers vom 12.11., 1:51: „Fang schon mal direkt mit dem neuen Verkehr an"). Die Regeln 1–20 gelten weiter; 21–27 kommen aus den Messungen vom 12.11. dazu. Zum Netz selbst siehe `the-block-strassenbau.md` (S1–S22, N1).

Auftrag des Projektinhabers: „ein komplett neues, realistisches, reaktives Verkehrssystem", Vorbild GTA 2 (Code des Nachbaus) und moderne Verkehrssimulationen; vorher Regeln festlegen, damit Fehler gar nicht erst entstehen.

## Woher die Regeln kommen
- **GTA 2** (Nachbau `CriminalRETeam/gta2_re`, `CarAI.cpp`): Autos folgen Fahrpfeilen, planen die Abbiegung vor der nächsten Kreuzung (`PlanTurnAtNextJunction`), tasten jede Runde den Weg vor sich ab (`ScanAheadForObstacles`, `CheckRoadAhead`) und reagieren je nach Hindernis: Auto, Fußgänger, Gegenstand (`ReactToNearbyCar/Ped/Object`) – bremsen, auskuppeln, hupen. Einsatzfahrzeuge haben Vorrang. Wer von der Straße abkommt, sucht sie wieder (`seeking_road`), wer zu lange feststeckt, gilt als liegengeblieben. Zähler für „steht schon lange" und „weiche diesem Auto aus".
- **Intelligent Driver Model** (Treiber, Hennecke, Helbing 2000): eine Formel für Gas und Bremse aus eigenem Tempo, Abstand und Annäherung an den Vordermann. Kein Auffahren, keine Ruckelei.
- **SUMO** (DLR): Kreuzungen haben eigene Spuren je Abbiegung; für jede Spur steht fest, welche anderen ihr in die Quere kommen („Feinde") und wer Vorfahrt hat. Niemand fährt in eine Kreuzung, aus der er nicht wieder herauskommt („keep clear"). Kurventempo aus dem Radius. Ungeduld wächst mit der Wartezeit.
- **CARLA Traffic Manager**: Autos außerhalb des Geschehens laufen vereinfacht auf Schienen, in der Nähe mit echter Physik; neue Autos entstehen nur außerhalb der Sicht.

Wir übernehmen Prinzipien, keinen Code.

## Die Regeln (so gebaut, dass die alten Fehler nicht mehr möglich sind)
1. **Jede Spur ist eine Linie, jede Abbiegung auch.** Über die Kreuzung führt für jede erlaubte Richtung ein eigener Bogen. Es gibt keine geraden Sprünge mehr – damit kein Eckenschneiden, kein Gehweg, keine Gegenspur.
2. **Autos fahren auf der Linie, nicht ungefähr in ihre Richtung.** Ungestört liegt ein Auto exakt auf seiner Spur. Erst wenn es gestört wird (gerammt, weggeschoben, Fahrer in Panik), übernimmt die Fahrphysik; danach sucht es seine Spur wieder.
3. **Abstand nach Formel** (IDM): Wunschabstand = Mindestabstand + Tempo × Zeitlücke + Zuschlag beim Auffahren. Gilt für Vordermann, Haltelinie, Fußgänger, Wracks, den Spieler.
4. **Kurventempo aus dem Radius**, rechtzeitig vorher gebremst.
5. **Vorfahrt steht vorher fest:** Ampel vor allem anderen; sonst größere Straße vor kleinerer; bei gleichem Rang rechts vor links; Linksabbieger warten auf Gegenverkehr.
6. **Lücke prüfen:** Einfahren nur, wenn kein Auto mit Vorfahrt den eigenen Weg erreicht, bevor man ihn geräumt hat – und niemand, der schon in der Kreuzung ist, im Weg steht.
7. **Kreuzung freihalten:** Einfahren nur, wenn dahinter Platz ist.
8. **Keine Blockade für immer:** Wer lange wartet, nimmt kleinere Lücken; stehen alle, fährt einer.
9. **Reaktiv:** bremsen für Fußgänger, hupen, stehenden Hindernissen ausweichen (auch über die Gegenspur, wenn frei), für Blaulicht rechts ranfahren, blinken, Bremslicht.
10. **Geparkte Autos stehen am Bordstein**, nicht in der Spur, und nicht nahe an Kreuzungen.
11. **Neue Autos erscheinen nur außerhalb des Bildes.**
12. **Messen statt glauben:** `node test/verkehr-diag.cjs` zählt Gehweg, Gegenspur, Zusammenstöße, Stillstand, Auftauchen – vor und nach jeder Änderung.

Beim Testen dazugekommen:

13. **Haltelinien dürfen sich nicht berühren:** Treffen zwei Straßen spitz aufeinander, werden beide Spuren weiter vor der Kreuzung gekappt.
14. **Stummelspuren** (kürzer als ein Auto) zwischen zwei dicht liegenden Kreuzungen gehören zur Kreuzung: dort bleibt keiner stehen, ihre Ampel zählt nicht.
15. **Freie Fahrt verfällt**, wenn das Auto trotzdem 2,5 s steht. In der Kreuzung hält der, der später freie Fahrt bekam.
16. **Am Kartenrand** verlassen Autos die Stadt, statt zu wenden.
17. **Unfälle räumen sich:** Nach dem Streit steigen die Fahrer wieder ein. Ein Wrack ohne Fahrer, an dem keiner vorbeikommt, verschwindet (außer Sicht sofort, im Bild nach 26 s). Autos, die der Spieler gefahren hat, bleiben.
18. **Letzter Ausweg:** Wer länger als 45 s steht und nicht gesehen wird, verschwindet.

19. **Durchfahrten sind wirklich frei:** Kein Damm, kein Haus, keine Stütze auf einer Spur (Kartenregel S12b); jede Durchfahrt wird im Test durchfahren.
20. **Taxi kürzt nicht vorschnell ab** (V78): Abweichen vom Netz nur als letzter Ausweg.

Aus den Messungen vom 12.11. (alter Verkehr auf Karte 2, erster Lauf von Verkehr 2):

21. **Die Karte regelt, das Spiel rät nicht.** Spuren, Abbiegespuren, Bögen, Vorfahrt, Ampeln und Phasen stehen im Spurnetz der Karte. (Das alte Spiel setzte sich selbst 88 Ampeln, auch an Wohnstraßen.)
22. **Linksabbieger blockieren keine Geradeausspur:** An Ampeln haben Hauptstraßen entweder 2 + 2 Spuren oder eine Abbiegespur links (36 m). Linksabbieger haben eine eigene Phase und dürfen im Hauptgrün fahren, wenn die Lücke reicht.
23. **Lücken werden mit echter Anfahrzeit gerechnet.** Wer aus dem Stand losfährt, braucht länger über die Kreuzung als einer, der rollt. (Mit geschätztem Dauertempo gab es Zusammenstöße.)
24. **Stehen mehrere voreinander, fährt, wer am längsten wartet.** Der Stau-Löser greift nur, wenn wirklich alle stehen, nie gegen ein fahrendes Auto mit Vorfahrt.
25. **Je Rechenschritt bekommt an einem Schnittpunkt nur einer die Einfahrt.**
26. **Fahrten haben Anfang und Ende.** Autos parken aus, fahren 450 m bis 2 km und parken ein; nur ein Teil kommt am Kartenrand herein. Endloses Herumfahren staut die großen Straßen zu.
27. **Alles Entfernte wird gezählt.** Der „letzte Ausweg" (Regel 18) versteckt Staus; jede Messung wertet aus, wo und warum Autos entfernt wurden oder lange stehen.

## Aufbau

### Alter Verkehr (im Spiel V82)
`src/51-verkehr.js` (`Verkehr`). Bleibt, bis Verkehr 2 ihn ablöst. Liest auf Karte 2 die Regelung der Knoten und die Grünzeiten aus der Karte (`netz.regeln_gelten`). Versuch gegen das „Schwimmen" der NPC-Autos nur mit `?neuweich`.

### Verkehr 2 (im Bau, noch nicht im Spiel)
| Teil | Datei | Stand |
|---|---|---|
| **Spurnetz der Karte** | `tools/spurnetz.py` → `art/karte2/spurnetz.json`, Bild `spurnetz.png` | steht: 712 Richtungen, 832 Spuren, 1.743 Bögen, 14 Abbiegespuren, 25 Ampeln mit Phasen; Prüfregeln V1–V8 ohne Fehler |
| **Rechenkern ferne Stufe** (Schiene) | `src/v2/verkehr2.js` | läuft ohne Bild und ohne Spiel, im Browser und in Node; fester Zufall (wiederholbar) |
| **Messung** | `test/verkehr2-mess.cjs`, `test/verkehr2-knoten.cjs` | 10 Minuten ganze Stadt in 5 bis 12 Sekunden |
| Nahe Stufe (Fahrphysik), Übergabe fern ↔ nah | – | offen (braucht den neuen Motor) |
| Belegung je Zone, Aufträge und Fahrstil, Parken, Fußgänger, Fahrräder, Bus, Taxi | – | offen |

**Das Spurnetz** (Einheiten: Felder und Sekunden):
- `richtungen`: je Kante zwei (Einbahn: eine), mit Linie, Höhenprofil, Tempo und ihren Spuren. Spurbreite 1 Feld (3 m). Hauptstraßen 2 + 2 (Achse, Magistrale, Kaistraße, Wallstraße, Ring) oder 1 + 1 mit Abbiegespur an Ampeln.
- Je Spur steht, wohin sie darf (links, geradeaus, rechts): innen links, außen rechts, geradeaus bei ein oder zwei Spuren immer (Studie R8).
- `boegen`: je erlaubter Bewegung eine eigene Linie über die Kreuzung, mit Radius und Höchsttempo (Querbeschleunigung 2,4 m/s²), ihren **Feinden** (welche Bögen sie kreuzt, an welcher Stelle) und wem sie **weicht**.
- `knoten`: Regelung; an Ampeln die **Phasen** (Grün je Achse, eigene Phase für Linksabbieger, Räumen, Fußgänger) mit Umlauf und Versatz an einer gemeinsamen Stadtuhr.
- Prüfregeln: V1 jede Spur hat einen Bogen; V2 in jede Spur führt einer; V3 von jeder Einfahrt überallhin und von überall hinaus; V4 kein Bogen enger als 4,5 m; V5 jeder Konflikt ohne Ampel hat eine Vorfahrt; V6 an Ampeln hat jeder Bogen Grün, kreuzende nur zusammen, wenn einer weicht; V7 Abbiegespur mindestens 18 m; V8 keine Richtung kürzer als 4 Felder.

**Der Rechenkern:** Abbiegung beim Einfahren in eine Strecke planen und die passende Spur suchen (GTA 2); Abstand nach Formel (IDM); vor dem Bogen prüfen: Ampel, Platz dahinter, niemand in der Kreuzung im Weg, Lücke zu allen mit Vorfahrt; Ungeduld und Stau-Löser; Spurwechsel nur mit Lücke, die kürzere Schlange nehmen; Fahrten mit Ausparken und Einparken.

## Stand, gemessen

### Alter Verkehr
- V76 bis V80 auf Karte 1: siehe Fassung 2 (Gehweg 0,1 %, keine Dauerblockade, Durchfahrten frei).
- 12.11. auf Karte 2: keine Zusammenstöße, aber **nicht bestanden**: in 10 Minuten je Messstelle bis zu 297 Autos entfernt, weil sie über 45 s warteten (Karte 1: 0 bis 121; schwankt stark). Ursachen: zu viele Ampeln (behoben: 22 statt 88), Linksabbieger auf der einzigen Spur, kurze Knotenabstände an Hauptstraßen.
- „Schwimmen" der NPC-Autos: Ausweichen vor Fußgängern, 4 bis 5 Bögen je Auto und Minute, bis 4 m weit.

### Verkehr 2, erster Lauf als geschlossenes System der ganzen Stadt (12.11.; überholt, nur noch als Belastungsprobe)
| Autos je Spur-Kilometer | Autos | steht | wartet über 2 Minuten | Zusammenstöße |
|---|---|---|---|---|
| 8 (leicht) | 628 | 22 % | 20 bis 50 | 0 |
| 14 | 1.099 | 37 bis 39 % | 207 bis 269 | 0 |
| 20 (dicht) | 1.571 | 47 bis 51 % | 452 bis 665 | 0 bis 2 |

- Die Messlatte („Zähler für alles Dumme ist null") ist **noch nicht erreicht**: Zusammenstöße sind bei leichter und mittlerer Dichte null, aber Autos warten zu lange.
- Wo gestanden wird (leichte Dichte): 62 % vor Ampeln (Rot und Schlange dahinter), 28 % an Einmündungen mit Vorfahrt, der Rest an Kreuzungen rechts vor links.
- Ausprobiert ohne klaren Gewinn: Grünzeiten kürzer oder länger, ohne Fußgängerphase, alle Hauptstraßen 2 + 2. Geholfen haben: Vorfahrt für Durchgangsstraßen statt rechts vor links, Abbiegespuren, Spurwahl nach Schlangenlänge, Fahrten mit Anfang und Ende.
- Kleine Zahl „Auffahren" (17 bis 46 Rechenschritte mit zu kleinem Abstand je Lauf): noch nicht untersucht.

## Belegung um den Spieler (seit 12.11., nach 2:29)
**Fehler im ersten Anlauf:** Claude hat die ganze Stadt mit 628 bis 1.571 Autos als geschlossenes System gerechnet und daran Ampeln und Spuren verstellt. Die Studie sagt etwas anderes, und zwar seit dem 11.11.: GTA rechnet nie die ganze Stadt. Um den Spieler sind 12 bis 15 Autos (Wohngegend), sie entstehen knapp außerhalb des Blicks und verschwinden wieder; die Menge kommt aus Zone, Uhrzeit und Straßendichte. Das ist jetzt gebaut.

| Baustein | Quelle | Datei |
|---|---|---|
| Tabelle je Zonenart × Werktag/Wochenende × 12 Zeitfenster (Autos, Leute) | San Andreas, Studie Abschnitt 29: Wohngegend 12–15 Autos, 6–18 Leute; Vergnügungsviertel nachts voll; Industrie zu Schichtbeginn und Feierabend; Park 4–8; Bandengebiet 9 Autos | `tools/belegung.py` → `belegung.json` (Regel Z3: keine Zone ohne Tabelle). Eckwerte belegt, Zwischenwerte geschätzt und so markiert |
| Menge = Zonenwert × Straßendichte; Straßendichte = Spuren × Länge im Umkreis von 80 m ÷ 2.500 | GTA 3, Studie Abschnitt 4 und 7.1 (R5) | `Blase.ziel`, `Blase.strassendichte` in `src/v2/verkehr2.js` |
| Erzeugen nur außerhalb des Blicks, nichts im Umkreis von 10 m, Weiterfahrt vorhanden; schnell im Auto fast nur weit vorn | GTA 3, Studie 5.2 (R3) | `Blase.erzeugen` |
| „Hier nicht erzeugen": nicht in der Schlange vor einer Kreuzung | Vice City, Studie Abschnitt 33 | `Blase.erzeugen` |
| Entfernen: weit außer Sicht; stehend und ungesehen nach 5 s; **nie an der roten Ampel** | GTA 3, Studie 5.2 (R4) | `Blase.schritt` |
| Beim Start 50 Versuche auf einen Schlag | GTA 3 (R16) | `Blase.fuellen` |
| Wagenklassen arm, normal, Chef, groß mit Reisetempo 21–30, 27–42, 36–54 km/h, große drei Viertel | GTA 3, Studie 5.3 (R6) | `belegung.json`, `Blase.klasse`; Anteile je Schicht geschätzt |
| Abbiegen nach Spur, Regeln lockern; Stau-Löser; eine Ampel-Uhr | GTA 3 (R7–R9) | Rechenkern |
| Ampeln nicht dicht beieinander | GTA 2 (mindestens eine Bildschirmbreite) | Karte: 25 Ampeln, nur an Hauptkreuzungen |

**Messung** (`node test/verkehr2-blase.cjs art/karte2 10 8,12,18,22 1,2,3`): sechs feste Stellen und eine Fahrt quer durch die Stadt mit 50 km/h, vier Uhrzeiten, je drei Läufe = 84 Läufe zu 10 Minuten (Rechenzeit 86 s).

| Zähler | Ergebnis |
|---|---|
| Zusammenstöße | 0 |
| im Bild erzeugt / im Bild entfernt | 0 / 0 (nächste Erzeugung 27 Felder, Sichtweite 24) |
| wartet länger als 2 Minuten | 0 |
| wartet länger als 45 s | 83 Fälle, davon 66 in der Platte (Ampel Magistrale); längste Wartezeit 75 s |
| ungesehen liegengeblieben und entfernt | im Mittel 13 je Lauf, höchstens 53 (Mitte) |
| Auffahren (zu kleiner Abstand) | 7 Rechenschritte in allen Läufen zusammen |
| Autos Soll und Ist | Ist liegt bei allen Läufen innerhalb von 1 Auto am Soll |

Damit ist die Messlatte „Stau als Gestaltung" bei dieser Belegung erreicht. Offen bleibt: Die Sichtweite 24 Felder ist für die Kamera von oben gesetzt; für Third Person und Ego gelten die Abstände der Studie (40 m seitlich, 120 m voraus) und müssen mit dem neuen Motor gemessen werden. Die Studie sagt auch: Für ein größeres Blickfeld müssen die Zahlen höher liegen (Regler `faktor`).

## Fahrzeugkatalog und Klassen (seit 12.11., 2:39)
Entscheidung des Projektinhabers: so viele verschiedene Autos wie möglich, und zwar jetzt als Daten, bevor es Bilder gibt, damit der Verkehr von Anfang an damit rechnet.
- **Aus GTA 3 direkt gelesen (12.11., `default.ide` und `handling.cfg`, nur gelesen):** Im Verkehr fahren 30 Modelle in 7 Klassen (arme Familie 7, reiche Familie 3, Chef 6, Arbeiter 4, groß 6, Taxi 2, besonders 2); 22 weitere (Polizei, Rettung, Banden, Missionen) erscheinen nie von selbst. Anteile nach Häufigkeit: 23 / 10 / 20 / 13 / 19 / 10 / 4 %. Maße: Pkw 4,4–5,5 m, Transporter 5,0–6,5 m, Laster und Busse 6,5–8,0 m.
- **Unser Katalog** (`tools/fahrzeuge.py` → `daten/fahrzeuge.json`, Entwurf 1): 64 Fahrzeuge (17 gibt es schon im Spiel), dieselben Klassen plus Einsatz und Crew. Je Fahrzeug: Klasse, Häufigkeit, Maße, Masse, Höchsttempo, Zonen, Tageszeit. Namen sind Platzhalter.
- **Im Verkehr:** Die Klasse wird nach den GTA-Anteilen gewählt, verschoben nach Schicht und Art der Zone (Verschiebung geschätzt; in GTA stehen die Anteile je Stadtteil im Missions-Skript, das nicht lesbar ist). Dann das Modell nach Häufigkeit, Zone und Tageszeit. Länge und Anfahren kommen aus dem Katalog; Reisetempo je Klasse aus der Studie (R6, R31).
- **Gemessen** (84 Läufe zu 10 Minuten): 48 verschiedene Modelle unterwegs; arm 30 %, normal 25 %, Arbeiter 15 %, Taxi 10 %, groß 9 %, Chef 8 %, besonders 4 %. Weiter 0 Zusammenstöße, kein Auto wartet über 2 Minuten (längste Wartezeit 82 s).
- **San Andreas und Vice City:** Die Originalordner waren am 12.11. nicht erreichbar (Ordner auf dem Schreibtisch leer, Laufwerk „PortableSSD" nicht angeschlossen). Die Bevölkerungs- und Wagengruppen-Tabellen von San Andreas sind deshalb noch nicht direkt ausgelesen.

**Quellen-Register:** Jeder Punkt dieses Docs steht mit Beleg in `docs/plan/quellen.json` (R3–R10, R16, R18, R19, R31, Z-SA29, Z-G3-52, Z-G3-53, Z-G3-IDE, Z-G3-HAND, Z-VC33, Z-G3-AMPEL, Z-GTA2, Z-IDM, Z-SUMO). `python3 tools/quellencheck.py verkehr` prüft das.

## Originaldaten San Andreas und Vice City (12.11., 2:53)
Die Data-Ordner von San Andreas und Vice City sind seit 2:53 erreichbar und gelesen (nur gelesen, nichts kopiert; in `daten/belegung-sa.json` stehen nur die Zahlen in unserer Form).

**Was jetzt aus den Originaldaten kommt statt aus Schätzungen:**
- **Wie viele Autos um den Spieler** (San Andreas, popcycle): je Gegendart, Werktag und Wochenende, 12 Zeitfenster. Ergebnis: 12 bis 15 Autos in Wohngegenden fast rund um die Uhr, 9 im Bandengebiet, 9 bis 18 im Geschäftsviertel. Unsere geschätzte Tabelle hatte nachts weniger (4 bis 6); die Daten sagen: nachts kaum weniger Autos, aber deutlich weniger Leute.
- **Welche Klassen fahren** (San Andreas, cargrp + vehicles.ide): Die Klasse hängt nicht an einer festen Verteilung, sondern an den Leuten, die in der Gegend gerade unterwegs sind. Beispiel Wohnen arm mittags: 80 % Arme, 20 % Normale → Wagen 55 % normal, 20 % arm, 13 % gehoben, 5 % Arbeiter, 4 % Chef. Industrie mittags: 75 % Arbeiter → knapp die Hälfte Arbeiter-Wagen und Laster. Vergnügungsviertel nachts: Nachtschwärmer, Prostituierte, Kriminelle → mehr Chef- und Taxi-Wagen.
- **Leute je Gegend und Zeitfenster** mit Anteilen Dealer, Bande, Polizei und Leute-Gruppen: steht in der Belegung bereit für die Bevölkerung (Phase 5).

**Geschätzt bleibt:** welche unserer Zonenarten welcher Gegendart entspricht (Platte → Wohnen arm, Meile → Vergnügen, Hafen → Industrie, Brache und Werk → Park usw.; Tabelle in `tools/belegung.py`), Reisetempo der Klassen gehoben, Arbeiter, Zweirad, und der feste Anteil „besonders" (4 % wie GTA 3).

**Klassen im Vergleich** (Modelle im Zufallsverkehr, direkt gezählt):

| Klasse | GTA 3 | Vice City | San Andreas | unser Katalog |
|---|---|---|---|---|
| arm | 7 | 6 | 16 | 6 |
| normal | – | 11 | 39 | 9 |
| gehoben (reiche Familie) | 3 | 6 | 18 | 6 |
| Chef | 6 | 7 | 16 | 6 |
| Arbeiter | 4 | 7 | 24 | 7 |
| groß | 6 | 6 | 3 | 10 |
| Taxi | 2 | 3 | 2 | 2 |
| Zweirad | – | 4 | 8 | 4 |

Der Katalog hat jetzt 70 Fahrzeuge (`daten/fahrzeuge.json`), mit den Klassen von San Andreas. Für so viele Modelle wie San Andreas fehlen vor allem normale und gehobene Wagen.

**Gemessen** (Werktag: 84 Läufe zu 10 Minuten; Wochenende: 21 Läufe): 0 Zusammenstöße, 0 Autos im Bild erzeugt oder entfernt, kein Auto wartet länger als 2 Minuten. Im Verkehr fahren 53 bis 54 verschiedene Modelle; Klassen werktags: normal 25 %, arm 25 %, gehoben 19 %, Taxi 8 %, Chef 8 %, Arbeiter 5 %, Zweirad 4 %, besonders 4 %, groß 3 %.

## Fraktionen im Verkehr und Verhältnisse der 90er (12.11., 3:14)
Entscheidung des Projektinhabers: „Platte = arm. Meile = Vergnügen, aber auch Crew-Autos. Hafen = Industrie, aber auch Crew-Autos. Crew-Autos und Autos generell sind wichtig für die Präsenz der Fraktionen." Und: realistische Verhältnisse der 90er, aus dem Internet und aus GTA.

**Gegendarten** (bestätigt): Platte → Wohnen arm, Meile → Vergnügen, Hafen und Hafenrand → Industrie. Dazu je Zone das Revier: Meile und Platte gehören den Kiezgrößen, Kai und Hafenrand den Hafenleuten (aus der Karte, Feld `macht`).

**Mechanik wie in GTA:** In San Andreas hängt der Anteil der Bandenwagen am Anteil der Bande unter den Leuten der Gegend im jeweiligen Zeitfenster (popcycle, Spalte Bande); die Wagen selbst stehen je Bande in cargrp. Bei uns genauso: Bei jedem neuen Auto wird zuerst gewürfelt, ob es einer Fraktion gehört, dann erst die Klasse.
- Crew-Auto: Grundanteil × Bandenanteil der Gegend im Zeitfenster. Grundanteil im eigenen Revier 0,25, im Zuhause der Fraktion 0,10 (geschätzt).
- Polizei: 0,03 × Polizeianteil der Gegend (geschätzt; in GTA kommt die Streife zusätzlich über Fahndung und Skripte).
- Eigene Modelle je Fraktion (Katalog, Namen Platzhalter): Kiezgrößen – Limousine, Sportcoupé mit Goldfelgen, weißes Cabrio (nachts); Hafenleute – Transporter, Pickup mit Netzen und Kisten, tiefergelegter alter Kombi; Polizei – Streifenwagen, Zivilstreife, Mannschaftswagen (Meile, nachts).

**Gemessen** (14 Läufe, Blase um den Spieler): Kai 19 % Hafenleute, Meile 12 % Kiezgrößen, Platte 13 % Kiezgrößen, Polizei überall 2–4 %. Weiter 0 Zusammenstöße, kein Auto wartet über 2 Minuten, 62 verschiedene Modelle. Ob 12–19 % sichtbar genug sind, entscheidet der Blick im Zuschau-Bild (`dist/verkehr-zuschauen.html`).

**Verhältnisse in Deutschland in den 90ern** (Recherche 12.11.; Quellen unten):

| Was | Wert | Wofür |
|---|---|---|
| Pkw-Bestand 1995 | 40,4 Mio., Durchschnittsalter 6,8 Jahre | Autos im Bild sind im Mittel 5–10 Jahre alt (Baujahre ab etwa 1980) |
| Fahrzeuge Westdeutschland 1990 | Pkw 86 %, Lkw 3,9 % | Lkw-Anteil im Bestand |
| Innenstadt (Nürnberg, Zählung) | Lkw und Lastzüge 2,4 %, Bus 0,7 %, Krad 2,2 % | Anteile auf Stadtstraßen |
| Hafenzufahrt (Zählung 1999) | Lkw 33,6 % | Hafen: viel Schwerverkehr am Tag |
| Lackfarben der Neuzulassungen 1990–95 | Mittel der Jahre (Tabelle FARBEN im Katalog) | Farbe jedes Autos |

**Abgleich mit GTA:** Die GTA-Anteile (San Andreas: groß 3 von 129 Modellen, Zweirad 8; gemessen bei uns: groß 3 %, Zweirad 3 %) liegen nah an den Zählungen (Lkw 2,4 %, Krad 2,2 %). Industrie-Gegend liefert in GTA mittags knapp die Hälfte Arbeiter-Wagen und Laster – passt zur Hafenzufahrt mit 33,6 % Lkw. Deshalb bleibt die Verteilung aus San Andreas; aus der Recherche kommen Alter und Lackfarben dazu.

**Geschätzt bleibt:** die beiden Grundanteile der Fraktionen und der Polizei (Register Z-FRAKTION, offen bis zum Blick des Projektinhabers).

**Quellen der Recherche:** Wikipedia „Wirtschaftszahlen zum Automobil/Deutschland" (nach KBA); GHDI „Motorisierung 1960–1990" (nach Statistischem Bundesamt); Stadt Nürnberg, Verkehrszählung (qz_2008.pdf); Wikipedia „Liste des Bestandes an Kraftfahrzeugen in Deutschland"; Wikipedia, Lackfarben der Neuzulassungen nach KBA. Register: Z-90ER.

## Noch nicht aus den Quellen umgesetzt
| Aus der Studie | Stand |
|---|---|
| Zwei Stufen mit Auslösern (angefahren, 15 s Gegenüberstehen, Polizei, zufällig) | nur die ferne Stufe |
| Auftrag + Fahrstil + Zwischenhandlung (R10) | fehlt |
| Bremsen zehnmal schneller als Beschleunigen; Prüffeld 11 m; Fußgänger 3 m | eigene Formel (IDM); Fußgänger fehlen |
| Mehr als 5 m höher oder tiefer wird ignoriert (R1) | fehlt |
| Spurwechsel nur auf Abschnitten über 14 m, mit 25 % | nur mit Lücke |
| Einbahn mit zwei Spuren an 27 % der Anschlüsse (Z-G3-EINBAHN) | drin seit 12.11., 3:52: 18 % der Netzlänge, je eine Spur |
| Geparkte Autos als feste Erzeuger (R19) | fehlt |
| Tempoklasse je Wegknoten (Vice City: 40 % langsam, 58 % normal, 2 % schnell) | Tempo je Straßenklasse |
| Tag/Nacht-Anteile der Wagenklassen je Stadtteil; Polizei, Banden, Taxi als Anteile | drin (San Andreas popcycle + cargrp, Fraktionen seit 3:14) |
| Ampeltakt 16,4 s ohne Linksphase | gemessen und verworfen (mehr Wartende) |

Die Original-Kartendateien auf dem Rechner des Projektinhabers hat Claude dafür nicht neu gelesen; benutzt wurden die Messwerte der Studie.

## Einbahnstraßen (12.11., 3:52)
Quelle: GTA 3 hat 27 % Einbahn (Z-G3-EINBAHN), unser Soll ist 15–25 % (Straßenbau S19). Der Generator legt sie selbst (`einbahnen` in `tools/stadtgen.py`): ganze Straßenzüge im alten Kern und im Altbau-Raster, nur Wohnstraßen und Gassen, Nachbarzüge in Gegenrichtung, nie Bus, Brücke oder Sackgasse; zwei Abschnitte in einer Flucht zeigen nie gegeneinander. Nach jedem Zug wird geprüft, dass jeder Knoten von jedem aus erreichbar bleibt.
- **Ergebnis:** 100 Abschnitte in 37 Zügen, 18 % der Netzlänge; Spurverteilung 58 % 1 + 1, 24 % 2 + 2, 18 % Einbahn (alles im Soll). Längster Rückweg zum Anfang einer Einbahnstraße 215 Felder.
- **Gemessen** (84 Läufe zu 10 Minuten): 0 Zusammenstöße, 0 Autos im Bild erzeugt oder entfernt, kein Auto wartet über 2 Minuten. Der Verkehr ist damit gleich flüssig wie vorher, nicht flüssiger: Platte und Ostkreuz schwanken je nach Zufallssaat stark (mit sechs weiteren Saaten: Platte 170 → 156 Wartende über 45 s, Ostkreuz 86 → 97); in der Platte liegt keine Einbahnstraße, die Engstelle dort ist weiter die Ampel an der Magistrale.

## Stau als Gestaltung (Entscheidung 12.11., 2:23)
„Ein Stau kann ja auch realistisch sein. Halt nicht überall und unkontrolliert." Daraus:
- **Stau gibt es nur dort und dann, wo die Karte ihn vorsieht** (Vorschlag: Meile am Abend, Kaistraße und Ringauffahrten im Berufsverkehr). Diese Stellen und Zeitfenster stehen in der Belegung der Zonen.
- **Neue Messlatte:** Bei normaler Dichte wartet außerhalb der vorgesehenen Staustellen kein Auto länger als 2 Minuten; an den Staustellen ist die Schlange begrenzt und löst sich wieder auf. Zusammenstöße bleiben null.
- **Normale Dichte** ist die leichte (8 Autos je Spur-Kilometer), nachts weniger, auf der Meile am Abend mehr.
- **Einbahnstraßen** werden so gelegt, dass der Verkehr flüssig ist; die Messung entscheidet.

## Als Nächstes (Reihenfolge)
1. Platte: Wartezeiten an der Ampel Magistrale (bis 75 s) senken. Die Liste „Noch nicht aus den Quellen umgesetzt" abarbeiten.
2. ~~Einbahnstraßen~~ erledigt 3:52 (18 %, Prüfregeln S11 und S19).
3. Auffahren und die seltenen Zusammenstöße bei dichter Belegung klären.
4. ~~Bild zum Zuschauen~~ erledigt 3:14 (`dist/verkehr-zuschauen.html`, offline).
5. Höhe: Steigung wirkt auf Tempo und Bremsweg; 5-m-Regel für Brücken (Studie R1).
6. Fußgänger an Übergängen, Fußgängerphase nach Bedarf.
7. Nahe Stufe mit Fahrphysik und Übergabe (mit dem neuen Motor); Aufträge und Fahrstil (Taxi, Bus, Lieferwagen, Polizei); Parken am Bordstein und auf Stellplätzen.

## Offen (Fragen)
- Welche Dichte soll sich „normal" anfühlen? Vorschlag: 8 Autos je Spur-Kilometer am Tag, weniger in der Nacht, mehr auf der Meile am Abend.
- Erledigt: Einbahnstraßen liegen im alten Kern und im Altbau-Raster.

## Quellen-Abgleich Fahren (03.12.2026, 17:50, Auftrag 2026-12-03-1741-autos-haengen)
Erster Abgleich für das System „fahren“. Gelesen wurden die Quellen der Leseliste, jeweils ganz:
- `docs/plan/re3-studie.md`, Abschnitt 3: Kollision mit bis zu sechs Durchgängen je Schritt; wer danach noch feststeckt, wird als „steckt fest“ markiert und gebremst. Abschnitt 5.4: Hindernisse werden als **bewegte Rechtecke** geprüft. → Der Motor prüfte Autos als Kreis um die Mitte (0,42 × Länge). Das ist die Ursache dafür, dass die Figur nach dem Aussteigen feststeckt. Neu: Rechteck des Wagens plus Rand.
- `docs/plan/gta2-studie.md`: zur Kollision von Autos nichts. Gilt weiter: echte Höhe, Kamera von oben.
- `docs/plan/verbindungen.md`, Abschnitt 9.2: „Fahren ↔ Welt: eigene Kollision des Autos gegen Häuser und Gelände“. Die Kollision mit anderen Autos des Motors hatte bisher keine Prüfung.
- `docs/plan/vorbilder.md`: GTA 3 und San Andreas sind das Maß fürs Fahren. Auto gegen Auto blockiert dort nicht auf Abstand.
- `docs/plan/erfahrungen.md` Abschnitt 3 (Autos und Fahren): noch nicht durchgegangen (Abschnitt 23). Der Eintrag E-V3 im Register bleibt „offen“.

### Abgleich 10.12.2026, 02:2x (Lauf M, Auftrag 2026-12-10-0218-f2, Fehler F2 Lenkrad doppelt)
- Seit dem Abgleich 03.12. hat sich von der Leseliste nur `docs/plan/erfahrungen.md` geändert, und dort nur die Tabelle in Abschnitt 23 (Stand des Ideen-Durchgangs: Abschnitt 3 „Autos und Fahren“ am 27.11. an Claude gegeben, Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md`). Die übrigen Quellen sind Byte-gleich (Register).
- Für F2 gelesen: `erfahrungen.md` Abschnitt 3, „Innenraum: In der Ego-Sicht am Steuer ein gezeichneter Innenraum mit Tacho, Drehzahl, Ganganzeige, Radio mit Sendername; beim Schalten nur die linke Hand am Lenkrad“ und Abschnitt 16 „Ego-Sicht mit gezeichneten Händen: je Waffe ein Bild“. → Am Steuer zeichnet das Cockpit (`src/k3/cockpit.js`) Lenkrad und Hände selbst; das Handbild der Spielfassung (`spiel_bilder.js`, Hände je Waffe) gehört nur zu Fuß. E-V3 bleibt „offen“.
