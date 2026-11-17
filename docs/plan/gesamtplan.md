# THE BLOCK – Gesamtplan (Fassung 3, 11.11.2026, 22 Uhr; aufgefrischt 23:20; nachgeführt 13.11., 11:05; **nachgeführt 17.11.2026 für Karte 3:** Stand, Abschnitte 2, 5 und 6)

> **Stand 17.11.2026 (Auftrag 2026-11-17-1823, Fresh Start mit Karte 3):** Ziel, Messlatte, die sechs Schichten und die Phasen gelten weiter. **Die Welt ist jetzt Karte 3** (fast flach, 19 Gebiete, Straßenbahn statt Hochbahn); Karte 2 und alles, was auf ihr lief (Welt-Kit, Verkehr, Fahren, Passanten), ist Erfahrung. Wo unten „Stand 13.11.“ steht, ist das der Stand auf Karte 2. Überblick: `systeme.md` (Fassung 2), nächste Schritte: `fahrplan.md` (Fassung 2), genauer Stand: `uebergabe.md`. Orte in Abschnitt 11 (Meile, Platte, Hochbahn, „Hörma und Söhne“) sind Wünsche des Projektinhabers; ihre Lage auf Karte 3 wird im Ideen-Durchgang neu gesetzt.
>
> **Stand 13.11. (Karte 2):** Die Phasen und ihre Reihenfolge gelten weiter. Nachgeführt ist, was seit dem 11.11. gebaut und entschieden wurde. Den Überblick über alle Systeme (neu, alt, nur Plan) gibt `systeme.md`; die nächsten Schritte im Kleinen `fahrplan.md`. Eine Fassung 4 mit neuer Reihenfolge entsteht erst, wenn der Projektinhaber die Reihenfolge aus `systeme.md` Abschnitt 6 bestätigt hat.

Auftrag des Projektinhabers (11.11., Fragerunde): „Erst den Gesamtplan neu schreiben", bevor weitergebaut wird.
Diese Fassung ersetzt Fassung 2 (Auftrag 21:23: „erstmal Plan auffrischen, dann Rest"). Neu eingearbeitet: Stil-Leitbild, Architektur-Baukasten, Höhe und Skyline, Bausatz statt Karten-Gemälde, frische Karte vor allen Bildern, Auswertung der Original-Daten. Abschnitt 10 listet, was sich gegenüber Fassung 2 geändert hat. Sie fasst alle Entscheidungen bis heute, die Studie der drei GTA-Teile (`the-block-re3-studie.md`, Prinzipien R1 bis R40) und die Auswertung der Original-Datendateien zu **einem Bauplan mit Reihenfolge** zusammen.

Einzelheiten stehen weiter in den Fach-Dokumenten: Entscheidungen, Studie, **Stil, Architektur**, Verbindungen, Kartenregeln, Straßenbau, Bevölkerung, Immobilien, Marken, Bauauftrag, Mehrspieler, Vorbilder. **Bei Widerspruch gilt: Entscheidungsliste vor diesem Plan, dieser Plan vor älteren Dokumenten.**

Gebaut wird erst, wenn der Projektinhaber diesen Plan abgenommen hat.

---

## 1. Ziel und Messlatte

**Hauptziel:** ein großes, lebendiges Gangster-Spiel in einer deutschen Stadt der 90er, in eigenem gezeichnetem Stil, das als Ganzes so gut funktioniert wie GTA 2, GTA 3, San Andreas und die modernen GTA, verbunden mit dem, was wir an Red Dead, Fable, Weed Firm und Sleeping Dogs mögen. Zielgerät ist der PC.

**Woran „fertig" erkannt wird** (unverändert, vom Projektinhaber):
1. Ich stehe 10 Minuten an einer Kreuzung und sehe nichts Dummes.
2. Was ich anstelle, hat sichtbare Folgen, auch später und woanders.
3. Es passieren Dinge zwischen den Leuten, ohne dass ich etwas tue.
4. Bei den meisten Figuren erkennt man, wohin sie wollen und warum.

Jede Phase unten hat eine Abnahme, die sich an diesen Sätzen misst.

## 2. Grundentscheidungen (Stand heute)

| Thema | Entscheidung |
|---|---|
| Technik | Web-Technik bleibt. Die Darstellung wird ganz auf 3D-Grafik umgestellt. Grenzen werden gemessen. Karte und Regeln liegen technikunabhängig vor, damit ein Umzug möglich bleibt. |
| Stil | German 90s Underground – Hand-drawn Gross-Up Realism; final seit 12.11., 23:25 (`stil.md` Fassung 2, neun Referenzbilder in `art/stil/final/`) |
| Gebäude | **Bausatz je Viertel plus Formbausteine plus Einzelstücke**, in festen Maßen (Fassadenfeld 3 m, Geschosshöhe je Bautyp). Bilder überleben jede neue Karte. Keine am Stück gemalten Kartenstücke. Fachwerk erst mit späteren Altstadt-Bezirken. (`the-block-architektur.md`) |
| Sichten | **Frei umschaltbar:** von oben, Third Person, Ego. Alle drei gleichwertig. |
| Figuren | **Papierfiguren:** flache, gezeichnete Figuren in der 3D-Welt (Ausschneidebogen, Daumenkino). |
| Welt | Der Block ist der erste, raue Stadtteil: eine **erfundene ostdeutsche Hafenstadt nach der Wende, 1996** (Entscheidung 12.11., 23:38). 1 Feld = 3 m, 768 × 768 Felder (2,3 km). **Seit 14.11. Karte 3:** Altstadt mit Markt, Wallanlagen, Stadthafen, Hafen West, Hafenvorstadt mit der Meile, Bahnhofsviertel, Ost- und Nordvorstadt, Platte West und Ost, Werk, Brache (`art/karte3/lage.json`, 19 Gebiete). Weitere Stadtteile später. |
| Höhe | **Seit dem harten Reset (14.11., 13:59) fast flach:** Kai 2–3 m über dem Wasser, Stadt höchstens 10 m, nur der Altstadt-Südhang (höchstens 3,3 %), Bahndamm 5,5 m; die Höhe entsteht nur im Generator. Davor (überholt): Stärker, mit Steilstücken. Echte Höhe an jeder Stelle (R1), nicht feste Ebenen. **Hohe Häuser und Skyline, später auch Wolkenkratzer.** Von oben darf man nur die eigene Straße sehen; Regler für die Kamerahöhe. Ferne Stadtteile stehen als Skyline am Horizont (gemischt: Bankentürme, Büro-Hochhäuser, überzeichnete Wolkenkratzer). |
| Karte | Kommt aus dem Generator und läuft durch Prüfer. **Stand: Karte 3** – Netz und Blöcke aus `tools/karte3/`, Grundstücke als Geometrie (rund 3 300), davon 72 Blöcke vom Projektinhaber von Hand gezeichnet (Editor, seit 17.11.: Handarbeit an Grundstücken ist ausdrücklich gewollt). Häuser: Lieferung B. Karte 2 (Entwurf 13–16) ist eingefroren. |
| Karo | Vorerst ohne (Entscheidung 13.11., 2:51). Die Probe liegt vor; später als Einstellung des Motors möglich, ohne neue Bilder. |
| Bevölkerung | Mischform: 900 benannte Personen (Bevölkerungsplan Fassung 3) mit echtem Leben, dazu namenlose Passanten nach Ort und Uhrzeit. Kinder nur Kulisse. Fahrräder richtig. |
| Polizei | Nur mit Zeugen oder wenn ein Polizist es selbst sieht. |
| Crews | Zwei von Anfang an: Kiezgrößen von der Meile, Hafenleute. Ignorieren den Spieler zuerst. |
| Geld und Besitz | San Andreas gemischt mit Fable: Immobilien und Einzelläden kaufbar, Ketten nicht. Geld wird abgeholt. Banken. Unterschlupf mit Speichern, Garage, Schrank. Growhaus zuerst. |
| Läden | Echte Gebäude mit Design, Marken je Schicht (Namen in `the-block-marken.md`). |
| Kampf | Nach Sleeping Dogs (Konter, Griff, Umgebung), vier Stile zum Lernen: Boxen, Kickboxen, Ringen, Straßenkampf. |
| Weitere Systeme | Fähigkeiten wachsen durch Tun, Körper verändert sich, Einbrüche, Freizeit-Minispiele, Glücksspiel groß (Spielhalle, Spielbank, Trabrennbahn, Hinterzimmer, Hütchenspieler, Lotto, Rubbellose), Fitnessstudio. |
| Mehrspieler | Erst 4, später mehr; zusammen und gegeneinander; Welt hängt zuerst am Gastgeber. |
| Arbeitsweise | Erst Verbindungsplan, dann bauen. Neu bauen statt flicken, vorher ansagen. Entfernen und Look ändern nur nach Rückfrage. Vor Bildgenerierung fragen. Nichts geht online. |

### Was die beiden neuen Entscheidungen kosten (ehrlich)
- **Frei umschaltbar** heißt: Alles muss aus drei Sichten gut aussehen. Fassaden an jeder Wand, Dächer, Böden, Innenräume, und jede Figur braucht mehr Blickwinkel und Bewegungsbilder als heute. Das ist die teuerste Wahl beim Bildmaterial. Die Technik baue ich dafür einmal; der Engpass ist die Bildherstellung (fal-Guthaben).
- **Steilstücke** machen Verkehr, Kollision und Malpläne schwerer als ein flacher Entwurf. Dafür passt es zur Vorlage: Hamburg hat zwischen Hafen und Kiez einen echten Hang von 20 bis 30 m mit Treppen und steilen Straßen.

## 3. Wie das Spiel aufgebaut wird (sechs Schichten)

Übertragen aus dem Bauplan der Vorbilder (Studie, Teil E). Jede Schicht kennt nur die unter ihr.

1. **Daten:** Tabellen statt Code. Preise (gibt es), Fahrwerte, Waffen, Schläge und Stile, Charaktere, Beziehungen, Entscheidungstabellen, Untergründe, Licht nach Uhrzeit, Bevölkerung je Zonenart und Uhrzeit, Läden und Waren, Fähigkeiten-Regeln, Sprüche. Der Projektinhaber kann Tabellen ändern, ohne dass Code angefasst wird.
2. **Karte:** vom Generator. Definition plus Platzierung: Gelände mit Höhe, Wegenetz (Auto, Fuß, Rad, Schiene) als eigene Wahrheit, Zonen mit Charakter-Art, Gebäude mit Eingängen und Öffnungszeiten, Anziehungspunkte, Parkplätze, Untergründe, Sichtbereiche, Kacheln zum Nachladen.
3. **Motor:** Welt in Sektoren, feste Vorräte (so viele Figuren und Autos wie die Grenzen erlauben), fester Spielschritt in fester Reihenfolge, Kollision mit Höhe, Nachladen, Spielstand in Blöcken. Die laufende Stadt wird nicht gespeichert.
4. **Systeme:** Verkehr, Bevölkerung, Wahrnehmung und Reaktionen, Polizei und Fahndung, Kampf, Wirtschaft und Besitz, Crews. Sie reden nur über gemeinsame Dinge: Wege, Plätze, Ereignisse, Rollen, Uhr und Stufen, Erinnerung (Verbindungsplan).
5. **Aktivitäten als kleine Skripte:** Aufträge, Growhaus, Glücksspiele, Fitnessstudio, Einbruch, Minispiele. Jedes hängt an einem Ort oder Ding und startet, wenn man hinkommt (R21). Neues kommt dazu, ohne den Motor zu ändern.
6. **Darstellung:** 3D-Welt im gezeichneten Stil, drei Kameras, Papierfiguren, Licht nach Uhrzeit, Kleinkram, Anzeigen, Ton.

## 4. Was aus dem jetzigen Spiel wird

Das alte Spiel (hier Fassung 82, online Fassung 55) ist über viele Schritte gewachsen und geht von einer flachen Welt aus. Mit Höhe, 3D und drei Sichten wird der Kern neu gebaut. **Stand 13.11.:** Der neue Motor steht daneben und teilt keinen Code mit dem alten Spiel; welches System wo steht, zeigt `systeme.md`. Die Tabelle bleibt der Vorschlag vom 11.11.; **Entfernen nur mit Zustimmung:**

| Teil | Vorschlag |
|---|---|
| Generator, Prüfer, Karte | bleibt und wächst (Phase 1) |
| Verkehr V76 (Netz, Schiene) | Kern bleibt, wird um Höhe, zwei Stufen und Aufträge erweitert |
| Preise, Ware, Wirtschaftsdaten | bleiben, wandern in die Datenschicht |
| Bilder: Hände, Drogen-Bilder, Innenraum, Rückbank, Bild A | bleiben und sind die Stilvorlagen |
| Bilder: alte Fassaden, alte Figuren, Laden-Fronten, Auto-Blätter, Kiez-Stücke, Böden | bleiben im Spiel, bis sie im neuen Stil ersetzt sind; sind keine Vorlage mehr |
| Ego-Sicht (Hände, Cockpit, Taxi-Rückbank) | Inhalt bleibt, Technik geht im neuen Motor auf |
| Läden von innen, Stoff-Menü, Drehen, Bündeln, Sprühen | Ideen und Bilder bleiben, werden als Aktivitäten neu angeschlossen |
| Figuren-Designer | bleibt, bis er auf Papierfiguren umgestellt ist |
| Alte Stadt (Beton City), Kiez-Probe, alter Stadt-Generator | **dürfen raus** (Entscheidung 20:40), zusammen mit dem Wechsel auf den neuen Motor; alte Fassungen bleiben als ZIP |
| Alte Passanten-, Polizei-, Kampf- und Bandenlogik | wird durch die neuen Systeme ersetzt, sobald diese stehen |
| Mehrspieler über claude.ai | wird später durch einen eigenen Server ersetzt |
| Level-Editor | **darf raus** (Entscheidung 20:40); der Generator übernimmt seine Aufgabe |

Solange der neue Motor nicht mindestens so viel kann wie das alte Spiel, bleibt das alte Spiel spielbar daneben liegen.

## 5. Reihenfolge in Phasen

Jede Phase endet mit etwas, das der Projektinhaber ansehen oder spielen kann, und mit einer Messung.

### Phase 0 – Pläne (jetzt)
- Dieser Gesamtplan wird abgenommen (Phase 1 ist seit 21:23 freigegeben: „Hört sich gut an").
- Architektur-Baukasten und Stil-Leitbild gelten als Arbeitsstand, bis der Projektinhaber sie korrigiert.
- Verbindungsplan Fassung 4, Teil Karte 2: **fertig** (`the-block-verbindungen-karte2.md`, 23:10): was die Karte liefert, wer es braucht, Prüfregel je Zeile. Offen bleibt der Teil für die Systeme (Aufgaben-Ränge, Entscheidungstabellen), fällig vor Phase 3.
- Dev-Log anfangen (Büchlein), danach mit jeder Fassung fortführen.
- **Abnahme:** Projektinhaber sagt „passt" oder korrigiert.

### Phase 1 – Karte: frisch erzeugt, mit Höhe, Zonen, Architektur und allem Nötigen für die Systeme
- **Stand 17.11. (Karte 3):** Lage, Netz, Blöcke, Grundstücke, Wasser gebaut (`bauzettel-karte3.md`, Schritte 1–3 und Geometrie L1–L3). **Offen:** Häuser (Lieferung B, Bauzettel zum Okay), Sonderbauten und Läden (C), Spurnetz, Ampeln, Haltestellen, Parkplätze (Schritt 6), Zonen, Bewohner, kaufbare Grundstücke, Orte der Mächte. Die Liste unten beschreibt, was Karte 2 lieferte, und bleibt die Wunschliste.
- **Stand 13.11.: erledigt.** Entwurf 13 gesperrt, Prüfer 48 Regeln ohne Fehler, Verkehr voll gemessen. Offen als Ergänzung: geschlossene Mauer am Werk (Kartenrunde 2), Grün und Zäune, Art der Orte, Läden für 1996.
- **Maßgeblich ist `the-block-verbindungen-karte2.md`** (Prüfregeln H, Z, S, G, A, P, O). Karte: 768 × 768 Felder (2,3 km), Kacheln zu 64 Feldern.
- **Reihenfolge innerhalb der Phase:** Verbindungsplan ergänzen (erledigt) → Generator und Prüfer umbauen → dem Projektinhaber nur Pläne zeigen (Höhe, Zonen, Netz, Gebäude als Höhenmodell, in einfachen Farben) → Abnahme der Karte → erst dann Bilder (Phase 1b).
- Gebäude nach Architektur-Baukasten: Fronten in ganzen Feldern, Geschosshöhe je Bautyp, Bausatz und Formbausteine je Haus, Strich-Stufe je Haus, freigehaltene Grundflächen für Einzelstücke, Läden in Standardbreiten, höhere Häuser und Landmarken, Umriss des Stadtteils für die Skyline.
- Straßen als Bausteine in festen Längen; Spurverteilung und Knotenabstand nach den Messungen aus GTA 3 und Vice City.
- Gelände mit Höhe und Steilstücken; Brücken, Unterführungen, Rampen, Treppen, Stützmauern; Bahn wirklich oben (R1).
- Wegenetz: Knoten etwa alle 4 bis 5 Felder mit Höhe, Tempoklasse, Spuren, Mittelstreifen; Rad- und Fußwege; Übergänge.
- Kleine Zonen mit Charakter-Art (rund 150 bis 250 m), die Bevölkerung und Autos bestimmen (R6, R31).
- Anziehungspunkte (R22), Parkplätze als Erzeuger (R19), Eingänge mit Öffnungszeiten (R35), Stellen für Polizei-Szenen (R23), Untergründe, Straßendichte (R5), Sichtbereiche.
- Karte in Kacheln mit sauberen Übergängen, damit später weitere Stadtteile andocken.
- Prüfer: neue Regeln für Höhe (Steigung, Durchfahrtshöhe, jeder Höhensprung hat Rampe oder Treppe, nichts abgeschnitten), Spurverteilung, Zonen, Eingänge.
- **Abnahme:** Höhenplan und Zonenplan der Stadt als Bild; Prüfbericht ohne Fehler; Verkehr rechnet auf dem Netz ohne Hänger.

### Phase 1b – Stil-Anker und erste Bausätze (nach Abnahme der Karte, jeweils erst fragen)
- **Stand 13.11.: überholt in der Form.** Der Stil ist final (neun Referenzbilder). Statt Ankern je Bausatz gibt es das Welt-Kit (15 Bilder, ganze Stadt eingekleidet, „zum Testen passt es“); Einzelstücke und Varianten folgen nach `fahrplan.md`.
- Vorlagen-Zeichner: Werkzeug, das zu jedem Bausatz-Teil die maßgenaue Vorlage malt.
- Stil-Anker je Bausatz (Gründerzeit-Eckhaus, Speicher, Platte, dazu eins in der kaputten Strich-Stufe), dann Papierfigur, dann Anzeige. Der Projektinhaber nimmt jeden Anker ab.
- Danach Bausätze füllen, dann Einzelstücke. Parallel zu Phase 2 möglich.
- **Abnahme:** Die Anker treffen den Stil; ein Probe-Straßenzug aus Bausatz-Teilen sieht nicht nach Wiederholung aus.

### Phase 2 – Neuer Motor und Darstellung
- **Stand 17.11. (Karte 3):** Der Motor (`tools/welt_motor.html`) zeichnet Karte 3 als Rohbau: Gelände, Boden aus Vielecken, Körper mit Kollision, Brücken, drei Kameras, Figur. Fehlt wie am 13.11.: fester Spielschritt, Vorräte, Detailstufen, Grenzen gemessen (für Karte 3 gar nicht).
- **Stand 13.11.: zum Teil erledigt.** Steht und ist abgenommen: ganze Karte in 3D aus den Kartendaten, Höhe, Kollision, drei Kameras, Figur, Brücken und zwei Ebenen. **Fehlt:** fester Spielschritt, feste Vorräte, Sektoren, Fallen mit Schaden, Detailstufen und Skyline, Grenzen an der ganzen Welt gemessen; die Welt liest erst 12 von 35 Feldern der Karte (`systemcheck.md`).
- Welt in 3D aus den Kartendaten, im gezeichneten Stil mit Karos; Gebäude als Körper aus Formbausteinen mit den Bausatz-Bildern (bis die da sind: einfache Farben).
- Drei Detailstufen je Gebäude (nah, mittel, fern) und Skyline am Horizont; Regler für die Kamerahöhe.
- Drei Kameras, frei umschaltbar. Papierfigur für den Spieler.
- Sektoren, feste Vorräte, fester Spielschritt, Kollision mit Höhe (laufen, fallen, springen mit Schaden).
- **Zuerst eine Probe-Straße**, dann die ganze Karte.
- **Grenzen messen und festschreiben:** wie viele Figuren, Autos, Gebäude bei 60 Bildern pro Sekunde; Sichtweiten je Kamera.
- **Abnahme:** Man kann durch den ganzen Block laufen, in allen drei Sichten, mit Höhe. Die Grenzen stehen als Zahlen fest.

### Phase 3 – Grundbausteine
- **Stand 13.11.: nicht begonnen.**
- Ereignisse (ein Kanal, mit Ort, Stärke, Auslöser, Ablauf; R11).
- Plätze und Anziehungspunkte mit Belegen und Warteschlange.
- Stufen nah, mittel, fern nach Kontingent.
- Aufgaben in fünf Rängen mit Nebenplätzen (R25, R26); Entscheidungstabellen und Beziehungen als Daten (R27, R28).
- Datenschicht: alle Tabellen an einer Stelle, mit Prüfung beim Laden.
- **Abnahme:** je Baustein ein Test, der ohne Bild viele Minuten rechnet und zählt.

### Phase 4 – Verkehr
- **Stand 17.11. (Karte 3): nichts.** Karte 3 hat kein Spurnetz; Rechenkern und Fahr-Grundform von Karte 2 sind Erfahrung. Fahren ist als Nächstes nach den Häusern gewünscht (17.11., 17:59).
- **Stand 13.11.: ferne Stufe erledigt** (Rechenkern `src/v2/verkehr2.js`, gemessen). In der Welt läuft sie als Grundform (Autos als Kästen), dazu Fahren als Grundform – beides vorgezogen in der Nacht zum 13.11., ohne Phase 3. Fehlt: nahe Stufe, Aufträge je Auto, Parken, Räder, Bus, Taxi, Bahn.
- Zwei Stufen (Schiene, echte Physik) mit klaren Auslösern (R2); Fahrphysik auf Federn mit Höhe (R18); Fahrwerte als Tabelle.
- Erzeugen und Entfernen nach Blick und Tempo, je Kamera (R3, R4); Menge aus Zone × Straßendichte.
- Auftrag + Fahrstil + Zwischenhandlung (R10): Taxi, Bus, Lieferwagen, Polizei, Verfolger auf einem System.
- Stau-Löser, Abbiegen nach Spur, eine Ampel-Uhr (R7 bis R9). Parken. Fahrräder.
- **Abnahme:** Messlatte 1 für den Verkehr: 10 Minuten an fünf Stellen, Zähler für alles Dumme ist null. Taxifahrt quer durch die Stadt ohne Sprung.

### Phase 5 – Bevölkerung
- **Stand 17.11. (Karte 3): nichts.**
- **Stand 13.11.: nicht begonnen.** In der Welt laufen 26 Passanten als Platzhalter ohne Ziel; sie ersetzen diese Phase nicht.
- Namenlose Passanten nach Zonenart, Wochentag und Uhrzeit (R31), acht Typen je Zone, nachts andere.
- Benannte Personen mit Wohnung, Arbeit, Tagesablauf; als Daten, die in der Nähe zu Figuren werden.
- Gehen auf dem Fußnetz, Ampel je nach Typ, Anziehungspunkte nutzen, plaudern, Bus und Bahn.
- **Abnahme:** Messlatte 3 und 4: Begegnungen von selbst; 80 % der Figuren haben ein benennbares Ziel.

### Phase 6 – Wahrnehmung, Zeugen, Polizei
- Sehen und Hören mit Wänden und Entfernung; Reaktionen aus den Tabellen, abhängig vom Auslöser.
- Weitersagen an Freunde und Gruppe (R29).
- Zeugen müssen melden (Telefon, Wache, Streife); Punkte je Tat, Stufen mit Obergrenzen (R12, R13).
- Polizei zu Fuß und im Wagen, Straßensperren, vorbereitete Szenen, Festnahme und Klinik (R37).
- **Abnahme:** Messlatte 2: Eine Tat hat Folgen, die man eine Stunde später noch findet. Ohne Zeugen keine Polizei.

### Phase 7 – Kampf, Waffen, Fähigkeiten, Körper
- Nahkampf: Kombination, Konter, Griff, Umgebung, Block; vier Stile als Datensätze (R34); Lernen bei Trainern.
- Waffen als Tabelle mit Könnensstufen. Fähigkeiten wachsen durch Tun (R33). Körper verändert sich; Leute reagieren darauf.
- **Abnahme:** Jeder Stil spielt sich erkennbar anders; Fähigkeiten steigen sichtbar.

### Phase 8 – Geld, Läden, Besitz
- Läden und Marken als Daten (R36), Verkäufer und Kundschaft, Öffnungszeiten.
- Immobilien, Miete abholen, Banken, Unterschlupf, Garagen (R20).
- Growhaus als erste große Aktivität (Vorbild Weed Firm).
- **Abnahme:** Der Weg vom ersten Geld bis zum ersten Growhaus ist spielbar.

- **Bausystem auf Grundstücken** (Entscheidung 12.11., 1:17): bauen auf festen Bauplätzen des eigenen Grundstücks, zuerst am Kesselhaus; freies Raster und kaufbares Bauland auf größeren Karten später. Plan: `the-block-bausystem.md`. Die Karte liefert Grundstücke und Bauplätze schon in Phase 1.

### Phase 9 – Crews und Revier
- Zwei Crews als Daten (R24), Gruppen mit eigener Intelligenz (R30), Reviere mit Stärke je Zone, später Revierkampf in Wellen mit Gegenangriff (R32).
- **Abnahme:** Die Crews leben sichtbar in ihren Zonen und reagieren glaubwürdig, sobald der Spieler auffällt.

### Phase 10 – Aktivitäten und Aufträge
- Glücksspiel, Fitnessstudio, Einbrüche, Freizeit-Minispiele, Nebenjobs, Aufträge, Heists; jeweils als kleines Skript an einem Ort.
- **Abnahme:** je Aktivität einzeln, mit dem Projektinhaber.

### Phase 11 – Mehrspieler und Speichern
- Eigener Server statt claude.ai; die zehn Regeln aus dem Mehrspieler-Dokument; Spielstand in Blöcken, lokal.
- **Abnahme:** vier Spieler in einer Stadt, ohne Ruckeln.

### Phase 12 – Inhalt und Look
- Alle übrigen Bilder im Stil für drei Sichten (Figuren, Autos, Innenräume, Anzeigen, Titel), Innenräume, Ton und Sprüche, Licht nach Uhrzeit und Wetter, Kleinkram.
- Zweiter Stadtteil aus dem Generator.

### Phase 13 – Veröffentlichung
- Als PC-Programm verpacken, Rechte klären (Bilder, Marken, Autos), Altersfreigabe.

**Was sich früh lohnt und nicht warten muss:** Sprüche, Namen, Marken, Crew-Namen und Bild-Proben können jederzeit nebenher entstehen. Die Phasen 7 bis 10 lassen sich in der Reihenfolge tauschen, wenn der Projektinhaber etwas früher spielen will.

## 6. Übersicht aller Systeme (Stand 13.11., 11:05 – **Karte 2**; für Karte 3 gilt `systeme.md`, Fassung 2)

✔ für die neue Welt gebaut · ◐ Grundform oder Platzhalter in der neuen Welt · alt = nur im alten Spiel · ○ fehlt
Die ausführliche Tabelle mit Dateien und Bemerkungen steht in `systeme.md`.

| System | Stand | Phase |
|---|---|---|
| Generator, Prüfer, Editor, Karte 2 mit Höhe, Zonen, Eingängen, Kacheln, Anziehungspunkten | ✔ | 1 |
| Welt in 3D aus der Karte, Höhe, Kollision, drei Kameras, Figur | ✔ (liest 12 von 35 Feldern) | 2 |
| Welt-Kit, Dächer | ◐ | 1b, 12 |
| Fester Spielschritt, Vorräte, Sektoren | ○ | 2 |
| Grenzen gemessen | ◐ (nur an der Probe-Straße) | 2 |
| Ereignisse, Plätze, Stufen, Aufgaben-Ränge, Entscheidungstabellen | ○ | 3 |
| Datenschicht | ◐ (Fahrzeuge, Belegung, Typen als Dateien; Preise alt; keine gemeinsame Stelle) | 3 |
| Verkehr, ferne Stufe auf Netz und Spuren | ✔ | 4 |
| Verkehr in der Welt, Fahren | ◐ | 4 |
| Nahe Stufe, Aufträge, Parken, Fahrräder | ○ | 4 |
| Taxi, Bus, Hochbahn | alt | 4 |
| Passanten | ◐ Platzhalter; alt | 5 |
| Benannte Personen mit Tagesablauf | ○ | 5 |
| Wahrnehmung, Reaktionen, Zeugen, Fahndung, Polizei | alt | 6 |
| Nahkampf, Waffen | alt | 7 |
| Fähigkeiten, Körper | ○ | 7 |
| Läden, Geld, Ruf, Garage | alt | 8 |
| Immobilien, Banken, Unterschlupf, Growhaus, Bauen | alt / ○ | 8 |
| Crews, Revier, Sprühen | alt | 9 |
| Aufträge, Heists, Nebenjobs, Rennen | alt | 10 |
| Glücksspiel, Fitness, Einbruch, Minispiele | ○ | 10 |
| Mehrspieler, Speichern | alt | 11 |
| Uhr, Tag und Nacht | alt; neu: feste Uhr | 2, 12 |
| Wetter, Licht-Tabelle | ○ | 12 |
| Ton, Sprüche | alt | 12 |

## 7. Risiken und wie wir sie klein halten
1. **Bildmenge für drei Sichten.** Gegenmittel: Papierfiguren, wenige Blickwinkel, Proben vor jeder großen Bildrunde, wiederverwendbare Bausätze (Fassaden, Innenräume je Kette).
2. **Leistung im Browser.** Gegenmittel: Grenzen in Phase 2 messen und festschreiben, bevor Systeme darauf bauen; Karte so bauen, dass Sichtweiten begrenzt sind.
3. **Der große Umbau zieht sich.** Gegenmittel: V79 bleibt spielbar; jede Phase liefert etwas Sichtbares; Systeme kommen einzeln in den neuen Motor.
4. **Fehler wie der Damm quer über der Straße.** Gegenmittel: Prüfer misst die Formen, die man sieht und gegen die man fährt; jede Engstelle wird wirklich durchfahren.
5. **Umfang.** Das Zielbild ist sehr groß. Gegenmittel: erst ein Stadtteil mit allen Kernsystemen, dann Breite.
6. **Rechte.** Nur Prinzipien und Maße aus den Vorbildern; Marken, Autos und Bilder vor einer Veröffentlichung prüfen lassen.

## 8. Was vom Projektinhaber gebraucht wird
- **Abnahme dieses Plans**, vor allem Abschnitt 4 (was aus dem alten Spiel wird) und die Reihenfolge der Phasen.
- **Höhe:** Wünsche für besondere Orte (Aussichtspunkt, große Treppe, Brücke).
- **Namen:** die zwei Crews, weitere Marken, Namen der Viertel und Zonen.
- **Sprüche** für Reaktionen und Ansprechen je Typ.
- **Charakter der Stadt:** Korrekturen an Bevölkerungsplan und Zonenarten, sobald der Zonenplan aus dem Generator vorliegt.
- **fal-Guthaben**, sobald die Proben für Papierfiguren und neue Ansichten anstehen.
- **Selbst spielen und melden**, was komisch aussieht.

## 9. Offene Fragen
- Wie viele Blickwinkel und Bewegungsbilder braucht eine Papierfigur, damit sie in Third Person gut aussieht? (Probe in Phase 2)
- Wie fühlt sich Fahren aus Third Person mit Papier-Autos an? (Probe in Phase 2)
- Wie viel der alten Stadt und der Kiez-Probe darf weg?
- Erinnerung: was sie auslösen darf (eigene Designfrage, vor Phase 6).
- Zweiter Stadtteil: Charakter und Lage.
- Grobe Lage im Block: wo Wasser, wo hoch (Vorschlag: Platte oben am Hang, Altbau und Meile in der Mitte, Hafen unten).

## 10. Was sich gegenüber Fassung 2 geändert hat
- Stil neu gefasst (farbig, NBA Street und Def Jam als Richtung, deutsches Flair, Strich in vier Stufen); alte Stilvorlagen raus außer Bild A und den Bildern im Stil der Hände.
- Gebäude als Bausatz je Viertel mit Formbausteinen und Einzelstücken; Maße festgelegt; Fachwerk verschoben.
- Hohe Häuser, Wolkenkratzer in späteren Stadtteilen, Skyline in der Ferne, Regler für die Kamerahöhe.
- **Erst frische Karte, dann Bilder.** Neue Phase 1b für Stil-Anker und Bausätze.
- Alte Stadt, Kiez-Probe und Level-Editor dürfen raus.
- Kacheln und Anschlüsse sind in der Karte (V80); erste Messung der Rechenzeit liegt vor.
- Original-Daten von GTA 3, Vice City und San Andreas sind ausgewertet (Studie, Teil F) und liefern Maße für Netz, Zonen, Bevölkerung, Charaktere, Kampf, Fähigkeiten.
- Offen: Größe von Der Block; Liste der Einzelstücke; Landmarken der Skyline.

## 11. Liste der Orte und Mechaniken, die der Projektinhaber gesetzt hat (Stand 23:20)

Damit nichts verloren geht: Jeder Punkt hat einen Platz auf der Karte (Phase 1) und eine Phase, in der seine Mechanik gebaut wird.

| Was | Auf der Karte (Phase 1) | Mechanik | Phase |
|---|---|---|---|
| Öffentliche Sportplätze | je Wohnzone erreichbar: Bolzplatz, Trainingsgeräte, Laufstrecke | dort trainieren: Ausdauer, Kraft, Kampf; Fähigkeiten wachsen durch Tun | 7 |
| Basketballplätze (mehrere) | in Platte, Höfen, Parks | Basketball-Minispiel | 10 |
| Platz der „Korbfreunde" | unter der Hochbahn, besonderer Ort | fester Stamm benannter Leute, Treffpunkt, Turniere; nur in Ego oder Third Person spielbar | 5, 10 |
| Skaterplatz (einer) | eigener Ort mit Rampen | Skateboard als Fortbewegung und Tricks | 10 |
| Kesselhaus | Einzelstück, **relativ zentral in einem alten, zerfallenen Industriegebiet** („Hörma und Söhne"); ringsum Verfall und Grün; Grundstück etwa 70 × 60 m mit Mauer, Torbogen und **großem altem Garten**; Schornstein als Landmarke | erste Basis durch die Geschichte: speichern, Garage, Schrank. Innen Halle mit Dampfmaschine, freiem Lagerplatz, umlaufender Empore und Wohnung oben mit Blick in Garten und Halle. Garten: Anbau draußen, Grillen mit Leuten, Werkstatt, Hund. Dampfmaschine wieder in Gang setzen: nur vorbereitet | 8, Geschichte |
| Einrichten von Immobilien | je kaufbarem Haus: Art, Grundriss-Vorlage, Viertel-Satz für innen, Zustand, Stellflächen, Fensterblick. Acht Arten: Altbauwohnung, Plattenwohnung, Laden mit Hinterzimmer, Kneipe, Garage oder Werkstatt, Lagerhalle, Keller, Laube. Kesselhaus als einziges Einzelstück | gezeichneter Möbelkatalog (wie ein Versandhauskatalog der 90er) zum Bestellen mit Lieferung; **Wände, Böden und Möbel änderbar**; weitere Quellen Baumarkt, Sperrmüll und Flohmarkt, Einbrüche. **Zuerst feste Stellflächen, freies Raster später.** Möbel haben Funktion (Bett speichert, Schrank lagert, Pflanztische und Lampen sind die Farm) und Wirkung. Stil je Viertel, Zustand nach Strich-Stufe. Inspiration Die Sims | 8 |
| „Hörma und Söhne" (Platzhalter) | zerfallenes Industriegebiet rund ums Kesselhaus, zentral; Verfall als Stimmung (Mauern, Hallenreste, Grün), echte Ruinen kein Muss | Verstecke, Treffpunkt | 5, 10 |
| Baumarkt | im Block, mit Parkplatz und Lieferhof | Technik für Farm und Ausbau kaufen | 8 |
| Rathaus mit kleinem Marktplatz | Einzelstück im Alten Kern | Amt; Markt mit Markttagen und Ständen | 5, 8 |
| Bäckerei-Kette mit Monopol | Filialen in jeder Zone mit Laufkundschaft | Essen kaufen (Leberkäsweckle und anderes deutsches Fast Food); Essen wirkt auf Körper und Leben; die Kette als Macht im Viertel | 8, 7 |
| Currywurst-Stände | immer wieder, an Kreuzungen, Haltestellen, Markt, Kneipen, Hafen | schnelles Essen, Treffpunkt, Anziehungspunkt für Leute | 5, 8 |
| Besondere Orte mit eigener Darstellung | je Ort markiert | bei Ankunft Wechsel in Ego oder Third Person; animierte Ansicht beim Vorbeifahren | 2, 12 |
| Fitnessstudio, Boxkeller, Kampfsportschule, Ringerverein, alter Türsteher | Läden und Orte | vier Kampfstile lernen, Körper trainieren | 7 |
| Glücksspiel: Spielhalle, Spielbank, Trabrennbahn oder Wettbüro, Hinterzimmer, Hütchenspieler, Lotto und Rubbellose am Kiosk | Läden und Orte | je ein Minispiel, Lotto mit echten Chancen | 10 |
| Growhaus | kaufbare Räume (Dachboden, Laube, leere Wohnung) | anpflanzen, gießen, warten, ernten, verkaufen, rauchen, Kunden | 8 |
| Banken, Unterschlupf, Immobilien, Einzelläden | kaufbare Gebäude | Geld lagern, Miete abholen, speichern, Garage, Schrank | 8 |
| Einbrüche | Wohnungen mit „klaubaren" Dingen | Einbruch-Ablauf | 10 |
| Zwei Crews (Kiezgrößen von der Meile, wohnen in der Platte; Hafenleute) | Meile, Platte, Hafen | Türsteher und Schutzgeld; Schmuggel | 9 |
| Fähre, später Tunnel | Anleger, Anschlüsse am Rand | Weg zum anderen Ufer und zu weiteren Stadtteilen | später |
| Geschichte (`the-block-geschichte.md`) | im Block: Kesselhaus, Baumarkt, Bäckerei-Filialen, Hafen, Platte, Meile. Knast vorerst nur als Ladebild; Kanzlei und Zentrale der Bäckerei in späteren Stadtteilen | Anfang: Knast → Anwalt → Kesselhaus → freie Wahl beim Geldverdienen; Aufträge und Zwischenbilder | 10, eigene Planung |
| Mächte: Bäckerei-Kette; Hafenleute (von allen „Fischgesichter" genannt); Kiezgrößen von der Meile (aus dem Plattenbau) | je ein Kerngebiet und Treffpunkte | „Aufmerksamkeit" je Macht wächst aus dem, was man tut; dann reagieren sie | 9 |

Offen zu dieser Liste: Namen (vorerst Platzhalter); eigener Spruch an der Kesselhaus-Fassade. Später: Knast als spielbarer Ort mit mehreren Wegen hinaus.
