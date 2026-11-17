# THE BLOCK – Verbindungsplan, Teil Karte 2

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Was Karte 2 liefern musste. Als Wunschliste für Karte 3 brauchbar (Boden, Zonen, Wege, Häuser, Plätze, besondere Orte); Zahlen (Höhe bis 45 m, 900 Benannte je Viertel, Hochbahn, Kacheln) sind Karte 2. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.
## 9. Fassung 4 (11.11.2026, 23:10): Was Karte 2 liefern muss

Grundsatz 1 gilt: Jede Tatsache steht einmal, und zwar in der Karte. Kein System errät etwas, das die Karte wissen kann. Karte 2 ist 768 × 768 Felder (2,3 km), ein Feld 3 m, Kacheln zu 64 Feldern. Jede Zeile hat eine Prüfregel im Prüfer (`tools/stadt_pruef.py`); was dort Fehler meldet, wird nicht abgenommen.

## 9.0 Rangfolge der Karten-Dokumente (Stand 23:50)

Entscheidungsliste → dieses Dokument → `the-block-architektur.md` → `the-block-kartenregeln.md` (Fassung 4: K1–K17, A1–A27, P1–P10) → `the-block-strassenbau.md` (Fassung 2: S1–S22, N1) → `the-block-bevoelkerung.md` (Fassung 3: 900 Benannte) → `the-block-immobilien.md`.

Kartenregeln, Straßenbau und Bevölkerung sind am 11.11. um 23:45 **komplett neu geschrieben** und stimmen mit diesem Dokument überein; die frühere Überschreibungstabelle entfällt. Noch auf altem Stand und vor Phase 8 neu zu schreiben: `the-block-immobilien.md` (dort fehlen Grundriss-Vorlagen, Stellflächen, änderbare Wände und Böden; maßgeblich sind bis dahin Regel A6 hier und Architektur 5a).

### 9.1 Boden und Höhe
| Die Karte liefert | Wer braucht es | Darf nie passieren | Prüfung |
|---|---|---|---|
| Höhe je Feldecke als echte Zahl in Metern (0 bis etwa 45 m), mit Steilstücken | Motor, Fahrphysik, Sicht, Skyline | Loch oder Sprung im Boden außer an Mauern und Treppen | H1: Sprung zwischen Nachbarecken höchstens 0,5 m ohne Stützmauer |
| Steigung je Straßenstück | Verkehr, Bus, Rad | Straße steiler als ihr Rang erlaubt (Hauptstraße 8 %, Wohnstraße 15 %, Steilstück 22 %, darüber Treppe) | H2 |
| Ebene Flächen für Häuser, Plätze, Sportplätze, Gleise | Architektur, Bilder | Haus auf schiefem Boden ohne Sockel | H3: Höhenunterschied unter jedem Haus höchstens 3 m (Sockel bis 0,6 m, darüber Hanggeschoss); Fassung 12.11., siehe Kartenregeln 4b |
| Wasserspiegel, Ufer, Kaimauer | Hafen, Boote | Wasser bergauf | H4 |
| Brücken, Unterführungen, Hochbahn mit lichter Höhe | Verkehr, Motor | Durchfahrt unter 4,5 m; Haus oder Damm quer über Fahrbahn | H5, S12b |
| Aussichtspunkte und längste freie Sicht | Grenzen (Grundsatz 11) | Stelle, von der mehr als das Kontingent zu sehen ist | H6: Sichtlinien-Messung je Kachel |

### 9.2 Zonen und Bevölkerung
| Die Karte liefert | Wer braucht es | Darf nie passieren | Prüfung |
|---|---|---|---|
| Zonen nach Charakter (Größe um 240 × 140 m wie Vice City), je Zone: Art (Wohnen einfach/gut, Platte, Meile, Geschäft, Hafen, Industrie, Brache, Grün, Amt), Schicht, Zustand 1–4 | Erscheinen von Leuten und Autos, Strich-Stufe, Preise, Polizei | Feld ohne Zone; Nachbarzonen mit Zustandssprung über 2 | Z1, Z2 |
| Wohnraum für **900 benannte Personen** nach Viertel (Bevölkerungsplan 4.5) | Bevölkerung | Viertel mit weniger Wohnraum als Benannte | Z4 |
| Belegungstabelle je Zonenart × Werktag/Wochenende × 12 Zeitfenster (Leute, Autos, Typen) | Stufen, Stadt-Ziele | Zone ohne Tabelle | Z3 |
| Bewohner je Haus (Zahl, Schicht), Arbeitsplätze je Haus, Summe je Zone | benannte Personen, Pendler, Kundschaft | Bewohner ohne Wohnung; mehr Arbeitsplätze als 1,3 × Erwerbstätige | Z4 |
| Reviere der zwei Crews und Einfluss der Bäckerei je Zone | Crews, Geschichte | Revier ohne Treffpunkt | Z5 |
| Regeln aus echten Städten: Dichte fällt vom Zentrum, Läden an Hauptstraßen und Ecken, Industrie an Gleis und Wasser, Platte am Rand, Grün als Keil | alles | – | Z6: Kennzahlen gegen Sollbereich (Bebauungsgrad, Ladendichte je 1.000 Bewohner, Grünanteil) |

### 9.3 Wege
| Die Karte liefert | Wer braucht es | Darf nie passieren | Prüfung |
|---|---|---|---|
| Fahrnetz: Knoten alle 4–5 Felder (12–15 m), Spuren, Rang, Tempo, Einbahn, Abbiegebögen, Vorfahrt, Ampelphasen | Verkehr beider Stufen | Sackgasse ohne Wendemöglichkeit; Knoten nicht erreichbar | S1–S22 (Straßenbau), N1 Wegknoten-Abstand |
| Gehnetz: Gehwege, Ecken als Warteflächen, Übergänge (gehören zu Spur und Gehweg), Treppen, Durchgänge, Trampelpfade | Leute, Flucht, Zeugen | Tür ohne Gehweg-Anschluss; Übergang ohne Wartefläche | G1–G3 |
| Schiene: Hochbahn mit Stützen und Haltestellen, Hafengleis | Bahn, Korbfreunde-Platz | Stütze auf Fahrspur | B1 |
| Wasserwege und Anleger | Hafenleute, später Boote | – | W-Wasser |
| Anschlüsse am Kartenrand (Straße, Bahn, Fähre) je Nachbar-Stadtteil | spätere Stadtteile, Skyline | Hauptstraße endet blind | W3 (bestehend) |
| Sichtbrecher: keine Gerade über 250 m ohne Knick, Kuppe oder Querbau | Grenzen | – | H6 |

### 9.4 Häuser
| Die Karte liefert | Wer braucht es | Darf nie passieren | Prüfung |
|---|---|---|---|
| Je Haus: Vieleck (Wahrheit für Bild und Kollision), Bausatz, Formbausteine, Geschosse, Höhe in Metern, Dachform, Fassadenfelder zu 3 m je Wand, Zustand 1–4, Baujahr-Gruppe | Motor, Bilder, Bauauftrag | Wandlänge kein Vielfaches von 3 m (außer Einzelstück); Nachbarn mit Zustandssprung über 1 | A1–A3 |
| Eingänge mit Feld, Richtung, Art (Haustür, Laden, Hof, Keller, Lieferung) und Öffnungszeiten | Leute, Läden, Einbruch, Innenräume | Haus ohne Eingang; Eingang nicht am Gehnetz | A4 |
| Nutzung je Geschoss (Laden, Wohnen, Büro, Lager) und Ladenart | Wirtschaft, Kundschaft | Laden ohne Tresen-Platz | A5 |
| **Kaufbar:** Art der Immobilie (Altbauwohnung, Plattenwohnung, Laden mit Hinterzimmer, Kneipe, Garage/Werkstatt, Lagerhalle, Keller, Laube), Grundriss-Vorlage, Viertel-Satz für innen, Zustand, Preisstufe, Stellflächen-Liste, Fensterblick (Feld und Richtung) | Immobilien, Einrichten | kaufbares Haus ohne Grundriss-Vorlage | A6 |
| Höhere Häuser und Landmarken (Kirchturm, Schornstein, Silo, Kran, Hochhaus der Platte), Umriss des Stadtteils für die Fernsicht | Skyline, Orientierung | Kachel-Last über 400 Häuser in 3 × 3 | A7, W2 |

### 9.5 Plätze (belegbare Stellen)
| Die Karte liefert | Wer braucht es | Prüfung |
|---|---|---|
| Parkplätze (Rand, Hof, Platz) mit Zufahrtsknoten | Verkehr, Diebstahl | P1: je Wohnzone mindestens 1 Platz je 4 Bewohner |
| Haltestellen, Bahnsteige, Taxistände | Bus, Bahn, Taxi | P2: jedes Haus höchstens 400 m zur Haltestelle |
| Bänke, Telefonzellen, Kioske, Currywurst-Stände, Tresen, Zapfsäulen, Lieferzonen | Bedürfnisse, Zeugen, Wirtschaft | P3: je Zone Mindestzahl nach Art |
| Treffpunkte der Crews, Dealer-Ecken, Sprühwände, Verstecke | Crews, Straße | P4 |
| Sportplätze als Trainingsorte (Bolzplatz, Basketball, Reck, Laufbahn), Skaterplatz | Training, Fähigkeiten | P5: mindestens 3 Basketballplätze, 1 Skaterplatz |

### 9.6 Besondere Orte (jeder genau einmal, außer vermerkt)
| Ort | Vorgabe | Prüfung |
|---|---|---|
| **Kesselhaus** | relativ zentral in altem, zerfallenem Industriegebiet; Grundstück etwa 70 × 60 m mit Mauer, Torbogen, altem Garten; rundherum Grün und Brache; verfallene Mauern und Hallenreste als Stimmung (kein Muss); Gebäude etwa 30 × 20 m, Schornstein etwa 25 m als Landmarke; innen Halle mit Dampfmaschine, Lagerplatz, Empore, Wohnung; Stellflächen innen und im Garten | O1: Lage höchstens 500 m vom Kartenmittelpunkt; Schornstein von mindestens drei Hauptstraßen sichtbar |
| **Platz der Korbfreunde** | Basketballplatz unter der Hochbahn | O2: liegt unter Bahntrasse, lichte Höhe ≥ 6 m |
| **Rathaus mit kleinem Marktplatz** | alt, abgewohnt (Zustand 3) | O3 |
| **Bäckerei-Filialen** | einzige Bäckerei-Kette; Filialen an Hauptstraßen und Haltestellen | O4: jede Wohnzone höchstens 350 m zur Filiale; keine andere Bäckerei |
| **Baumarkt** | im Block, mit Parkplatz und Lieferhof | O5 |
| **Meile, Hafen, Platte** | Reviere und Treffpunkte der Crews | Z5 |
| **Vier Kampfschulen** | Boxkeller, Kampfsportschule, Ringerverein, Tür des alten Türstehers | O6 |
| Knast, Kanzlei, Zentrale der Bäckerei | nicht auf dieser Karte | – |

### 9.7 Reihenfolge für Karte 2
1. Generator: Höhe → Wasser und Bahn → Zonen → Hauptnetz → Nebennetz → Grundstücke → Häuser mit Architektur-Maßen → Plätze → besondere Orte → Bewohner und Arbeit → Kacheln.
2. Prüfer mit allen Regeln oben; Verkehrssimulation auf dem neuen Netz.
3. Dem Projektinhaber nur Pläne zeigen: Höhe, Zonen, Netz, besondere Orte. Abnahme.
4. Erst danach Bilder (mit Rückfrage) und der neue Motor.
