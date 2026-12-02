# Bauzettel „Märkte nach Fläche, zweite Wache nach Fußweg“ (Spur D, Lauf 6, Paket N10, 30.11.2026, 07:0x)

Auftrag `2026-11-30-0710-maerkte-d` (Nachtauftrag des Projektinhabers 30.11., 00:31: offene Punkte, Fragen nach Vorschlag, kippbar). System `stadtdesign`. Anlass: Rundgang des zweiten Prüfers über die ganze Stadt (Lauf 6, 06:5x–07:0x, 9 Befunde, „Stadt haltbar: nein“) – Befunde 2 (Märkte in zu kleinen Häusern) und 3 (zweite Wache erfüllt ihre eigene Regel nicht) werden gebaut; die übrigen stehen unten mit Grund.

## Was
1. **Lebensmittelmärkte nur in Häusern mit Erdgeschoss ab 500 m² brutto** (`laeden.py` `MIN_EG_D`, eingefrorene Grundflächen `art/karte3/versorgung-flaeche-d.json` aus `flaeche_d.py`, Stand f9005ac). Vorher maß `MIN_HAUS` (400 m²) das **Grundstück** mit Hof, nicht das Haus: 12 der 18 neuen Märkte standen in Vorderhäusern mit 223–393 m² Grundfläche. Gilt für neue `supermarkt`/`discounter` außerhalb der Platte (dort Erdgeschoss eines Riegels). Märkte ohne passendes Haus bleiben ungesetzt (`nicht_gesetzt_d`); die Lebensmittel-Versorgung prüft `pruef_versorgung.py` weiter am Weg (90 % ≤ 1 000 m, halber Weg ≤ 500 m) und an der Untergrenze 1 je 10 000.
2. **Zweite Wache genau nach Fußweg** (`polizei_daten.py`): alle Kandidaten mit dem Gewinn auf dem Gehwegnetz, nicht 40 nach einem gemischten Maß (Fußweg zur alten Wache minus Luftlinie zur neuen). Kopfkommentar berichtigt; Lage nach dem Weg der Bewohner als eigene Wahl gekennzeichnet (WD21).
3. **Prüfung zuerst** (`pruef_versorgung.py`): Befund „markt: … Erdgeschoss unter 500 m²“ an den heutigen Körpern (`haeuser.json`, nicht am Generator) mit Gegenprobe „Markt in einem kleinen Haus“; Messung „neue Läden bis 40 m vom Viertelrand“ gegen den Anteil der Bewohner dort (Befund 1 des Prüfers).

## Was nicht (mit Grund)
- **Nordvorstadt am Rand (Befund 1):** gemessen (Ausgangswert 27 von 50 neuen Läden bis 40 m vom Rand, Bewohner dort 18 %; Kandidaten `diag/nordvorstadt-kandidaten-9b.txt`: rund 40 % der Hauptlage-Grundstücke der Nordvorstadt liegen an der Nordstraße am Bahndamm; die späteren Stellen fallen dorthin, weil die inneren Hauptlagen durch die Mindestabstände belegt sind). Nach N10 neu gemessen; eine Regel gegen den Rand (Grenzstraßen nicht als Hauptlage, oder Wohnstraßen-Ecken für Banken) widerspräche WD11/LD5 – Frage (p) zum Kippen.
- Befund 4 (Hafenvorstadt so dicht wie der Kern): Rundung nach größten Resten (3 statt 2,43) – WD34 berichtigt, nicht gebaut. Zwei Sparkassen 156 m auseinander: keine Regel für den Abstand derselben Kette außer „nie im selben Block“ (L6) – offen, kippbar.
- Befund 5 (Warenhaus fehlt): Auftrag an den Karten-Chat (eigenes Gebäude am Markt), Frage an den Projektinhaber (Name, Kette).
- Befund 7 (Zellen im Raster am Mindestabstand): die gierige Auswahl mit 60 m stammt aus dem Bestand (f9005ac: 80 von 162 mit Nachbarzelle 60–70 m, jetzt 77 von 160); D4 hat nur die Kandidaten eingeschränkt – offen für den Kern Polizei/Karten-Chat.
- Befunde 8, 9 (WD45, WD8 falsch begründet): Doc berichtigt.

## Verbindungsplan
Liest: `versorgung-flaeche-d.json` (neu, eingefroren), sonst wie D2/D3. Schreibt: `laeden.json` (weniger Märkte, Kennungen danach rücken – LD14, ganze Kette neu), `polizei-daten.json` (W2 an anderer Stelle). **Tatsächliche Wirkung (gemessen vom zweiten Prüfer N10):** außer den Märkten 17 weitere Läden an anderer Stelle oder weggefallen (6 Eckläden verschoben, 1 entfallen, 4 Fleischer, 2 Apotheken, 2 Drogerien, 2 Bekleidung, 1 Reisebüro – die späteren Zeilen halten ihre Abstände zu den Märkten, LD18) und 12 von 160 Telefonzellen (Bewohner 81 830 → 81 854, weil andere Erdgeschosse Läden sind); die Zellen liest Polizei I (P5, P10 rot wie vorher). Wer es liest: alle Kerne über `wirtschaft.json` (Läden), Polizei I/II nur `wachen[0]` (W2 ohne Wirkung). Was nie passieren darf: ein Markt in einem Haus unter 500 m² (Befund mit Gegenprobe); die Hauptspieldatei ändert sich (Prüfsumme); Häuserformen ändern sich (`pruef_d_gleich.py`).

## Quellen
- Supermarkt ab 400 m² Verkaufsfläche: **ohne nachgewiesene Quelle** – die Zahl stammt aus WD15 (zweiter Prüfer D3 A1, „kein Markt ab 400 m²“); eine Fassung dieses Zettels schrieb ihr eine EHI/HDE-Definition zu, die im Projekt nirgends steht (zweiter Prüfer N10, Befund 6) – gestrichen. Die Grenze ist eigene Wahl (WD51), kippbar.
- Verkaufsfläche rund 80 % des Grundrisses: eigene Wahl (Treppenhaus, Hauseingang, Lager); kippbar.
- Vorbilder: SB10 (Läden an Hauptstraßen und Ecken), WD11, WD15, WD21; Regeln F27 (erst messen), F56, LD5, LD19.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Die Häuserformen sind seit f9005ac gleich – geprüft: `flaeche_d.py` aus f9005ac gegen die heutigen Körper, 0 von 3 163 Grundstücken abweichend; `pruef_d_gleich.py` 0 Befunde.
2. Das Vorderhaus ist der Ort des Markts – geprüft: `haeuser.json` setzt den Laden in einen Körper `teil = vorder` (Feld `laeden`); bei L386 und L387 hängt er zuerst an einem kleinen Körper „terrasse“ und dazu am Vorderhaus (zweiter Prüfer N10, Befund 9) – die Prüfung verlangt seit N10b, dass der Markt an einem Vorderhaus-Körper hängt (Gegenprobe „Markt nicht im Vorderhaus“).
3. Die Wache W2 liest kein Kern – geprüft im Kurzstand (Polizei I/II nur `wachen[0]`).

## Woran fertig
`pruef_versorgung.py`: kein Befund „markt“, Selbsttest mit neuer Gegenprobe grün, alte Befunde unverändert oder mit Grund; `pruef_laeden.py` L1–L26 0; `pruef_d_gleich.py` 0; Prüfungen der Kerne neu mit Ursachen; Probe mit Sprungpunkt; zweiter Prüfer.

## Ergebnis N10 und zweiter Prüfer (07:3x, 9 Befunde, „N10 haltbar: nein“) → N10b
- Ergebnis Fassung 10: 13 neue Märkte, alle 512–973 m² Erdgeschoss, Abstände untereinander 229–456 m (kein Raster am Mindestabstand); Weg zu Lebensmitteln Stadt 221/414 → 243/470 m (halb/90 %), Altstadt 276/411 → 339/543 m – Wegregel hält. 7 Märkte ohne Platz (5 durch N10).
- Befund 1 (W2 im Haus des Markts L032): behoben in N10b – keine Wache im Haus eines Ladens; W2 jetzt G2288 (Nachbarhaus, Wohnhaus).
- Befund 2 (Tür an der Nebenstraße): die 500-m²-Häuser sind fast nur mehrflügelige Eckhäuser an der Einmündung; 12 von 13 neuen Märkten haben die Tür an einer Wohnstraße/Gasse (bis 23 m von der Sammelstraße), 9 von 13 kein Lkw-Platzpaar an der Sammelstraße. Nach WD15/WD33 erlaubt; offen, steht in WD51 und Frage (o).
- Befund 3 (Altstadt nur ein Markt, L031): die Altstadt hat kein Haus ab 500 m² an der Hauptlage mit Abstand; Weg zu Lebensmitteln dort 339/543 m (Soll 90 % ≤ 1 000 m). Bleibt, Auftrag an den Karten-Chat (größere Häuser oder eine Kaufhalle am Rand der Altstadt) – Frage (r).
- Befund 4 (Eckläden Ostvorstadt 3 → 2 von 4): Ursache N10 – die Märkte L393 und L394 stehen jetzt an Einmündungen von Wohnstraßen, ihre 150 m (L23) sperren die Ecken (LD18). Bleibt mit Grund (Frage i: Untergrenze bleibt, Prüfung nicht gelockert).
- Befunde 5–9: Verbindungsplan, Quelle, Text der Probe, Grund der ungesetzten Märkte („kein Haus ab 500 m² Erdgeschoss …“, im Bericht „Karten-Chat: größere Häuser an der Hauptlage“), Prüfung „Markt im Vorderhaus“ – berichtigt bzw. gebaut (N10b).

## Zweiter Prüfer N10b (07:5x, „N10b haltbar: ja“, 2 Befunde) → N10c
- Befund 1: der Ausschluss „Wache nicht im Haus eines Ladens“ ging nach dem Grundstück (`'G' + grund`) und ließ 10 Plattenhäuser mit Laden durch (ohne Folge heute) – jetzt nach der Kennung des Hauses; neue Prüfung „wache: im Haus eines Ladens“ in `pruef_versorgung.py` mit Gegenprobe.
- Befund 2: Grund der ungesetzten Eckläden hieß „kein Platz an Haupt-/Sammelstraße“ – jetzt „keine freie Ecke an einer Wohnstraße mit Abstand“; Zahl der kleinen Häuser grammatisch berichtigt.
