# THE BLOCK – Gameplay-Ideen und Erfahrungen aus dem alten Spiel (Fassung 1, 13.11.2026)

Anlass (11:22): „wichtig: ganzen Gameplay Idee nicht vergessen, der code und die systeme … sind eh alt und werden neu gebaut, deshalb ist das egal, aber die Ideen für das Gameplay und System sind wichtig, damit wir später drauf aufbauen können.“

**Was das ist:** alles, was das alte Spiel (Fassungen 1 bis 82, 6. bis 11.11.2026) an Spielideen, Regeln, Zahlen und Lehren hatte – herausgezogen, bevor das alte Spiel in den Ordner `alt/` gewandert ist. Der alte Code wird nicht übernommen; diese Liste ist das, worauf die neuen Systeme aufbauen.

**Wie es benutzt wird (Regel vom 13.11., 11:55):** **Keine Idee hier ist geprüft.** Bevor ein System entworfen oder eingebaut wird, gehen der Projektinhaber und ich seinen Abschnitt Punkt für Punkt durch: Ist die Idee noch tragfähig und aktuell? Ergebnis je Punkt: bleibt, wird geändert, fällt weg, offen. Der Stand steht in Abschnitt 23. Nichts hier ist für das neue Spiel beschlossen, nur weil es im alten lief – auch die Wünsche von damals nicht.

**Quellen (alle gelesen oder ausgelesen):** die alte Projektübersicht (`alt/CLAUDE-alt.md`, Abschnitte 1 bis 8 ganz; ab 7s die Teile zu Spielmechanik, die Teile nur zu Bildtechnik überflogen), die Doku des Kollegen (`alt/docs/aenderungen-kollege-v5.md`, `-v7.md`), die Tabellen im alten Code (ausgelesen nach `daten/erfahrung-altes-spiel.json` und `daten/preise.json`). Nicht Zeile für Zeile gelesen: der alte Code selbst und `alt/docs/UEBERGABE-V24-V26.md`.

**Zeichen:** **[W]** Wunsch oder Entscheidung des Projektinhabers · **[K]** vom Kollegen · **[P]** Platzhalter oder Vorschlag, nie abgenommen · **[R]** am 10.11. beim Entrümpeln bewusst herausgenommen (Abschnitt 19) · ohne Zeichen: so gebaut, ohne ausdrückliche Abnahme.

---

## 1. Leitideen, die durch alles liefen
> **Durchgegangen am 13.11., 12:14 – Ergebnis in `leitfaden.md`.** Kern geändert (klarkommen und aufsteigen statt Gangspiel); wenige Orte mit Liebe, persönlich, keine echten Personen und Logos, echte Preise, Zustand färbt die Welt: bleiben; „Schicht“ wird „Milieu“; die alten Crews fallen weg.
- **[W]** Gangspiel in einer deutschen Stadt der 90er: Crews, Reviere, Autofahren, Schießen, Blöcke per Graffiti erobern. Kein Remake von GTA 1 und 2, aber in deren Geist; dazu die lebendige Welt von Red Dead Redemption.
- **[W]** „Lieber wenige Blöcke mit Liebe zum Detail als überall generischen Inhalt.“
- **[W]** So persönlich wie möglich: Sprüche, Slang, Namen und Stimmung kommen vom Projektinhaber (Tabelle „The-Block-Sprueche-und-Designs“, 482 Einträge), nicht frei erfunden.
- **[W]** Keine echten Personen, keine echten Marken- oder Teamlogos; eigene Schriftzüge (KINGS, DOGS, BOMB, CREW).
- **[W]** Alles kostet so viel wie in echt, in D-Mark der 90er; auch die Einnahmen sind echt. Das Spiel wird dadurch langsamer – so gewollt.
- **[W]** Der Zustand der Figur färbt die Welt: Wer viel nimmt und raucht, bekommt eklige Hände und sieht eine ekligere Straße (Abschnitt 10).
- **[W]** Das Viertel und seine Schicht (arm bis reich) wirken auf alles: Preise, Polizei, Leute, Autos, Müll, Beute (Abschnitt 14).

## 2. Körper und Fortbewegung zu Fuß
- **[K]** Leben in 6 Stufen; Jacke (Bomberjacke) als Schutz.
- **[K]** Sprint auf Umschalt: 1,6-faches Tempo, Puste reicht gut 3 s und füllt sich in rund 5 s; im Wasser kein Sprint.
- **[K]** Auf eine freie Bank setzen: Puste füllt sich doppelt so schnell, Leben kriecht hoch. Belegte Bänke gehen nicht.
- Schwimmen: 45 s gefahrlos.
- **[K]** Kippe vom Kiosk: 120 s lang füllt sich die Puste schneller **[R: heimliche Wirkung gestrichen]**.
- Mit Beute auf dem Rücken (Heist) läuft man langsamer.

## 3. Autos und Fahren
- **[W] Gänge:** R, 1 (42 % der Spitze), 2 (70 %), 3 (100 %, zieht aus dem Stand schwächer). W gibt Gas, S bremst nur. Nach dem Runterschalten bremst der Motor. Tasten R, 1, 2, 3; Radio deshalb auf B.
- **[W]** Armaturen im Bild: Lenkrad dreht mit, Schaltknüppel fährt durch die H-Kulisse, antippen schaltet.
- **[W] Nitro nur in manchen Autos** (Turbo GT und die Crew-Wagen); Idee: beim Tuner nachrüsten.
- Drift und Turbo-Balken; „Knapp!“ beim Beinahe-Unfall. Drift-Schub **[R]**.
- **17 Fahrzeuge [P: Namen]:** Rostlaube, Kiste, Dicker Schlitten, Turbo GT, Boombox Van, Nachttaxi, Linie 9 (Bus), Betonlaster, Mofa, Eiswagen, Krankenwagen, Streifenwagen, Räumpanzer, dazu je Crew ein Wagen (Kings Coupé, Yard Pickup, Bomber Buggy, Crew-Schlitten). Fahrwerte je Wagen (Masse, Beschleunigung, Spitze, Lenkung, Haftung, Bremse, Schaden): `daten/erfahrung-altes-spiel.json` → `CARS`.
- **[K]** Tempo deutlich gestaffelt: Rostlaube langsam, Streifenwagen nur mittel (man kann entkommen), Turbo GT weit vorn.
- **[W]** Alle Fahrzeuge 1,6-mal so groß gezeichnet wie zuerst – wirkte besser im Verhältnis zur Straße.
- **[W] Sitzen statt nur fahren:** hinten im Taxi mitfahren; im Mehrspieler fährt einer, einer schießt.
- **[W] Innenraum:** In der Ego-Sicht am Steuer ein gezeichneter Innenraum mit Tacho, Drehzahl, Ganganzeige, Radio mit Sendername; beim Schalten nur die linke Hand am Lenkrad; Senderwechsel drückt ein Finger aufs Radio. **Wunsch offen:** ein Innenraum, in dem man sich wirklich umschauen kann (Fahrertür, Beifahrerseite, Rückbank, Heckscheibe).
- **[K]** Bäche mit Schanzen: Sprünge mit Landung, Wackeln, kurzer Zeitlupe.
- **Autohändler und Garage [W]:** gekaufte Autos gehören einem (kein Klauen, keine Fahndung), stehen vor dem Laden, bis 12 Stück, auf Karte und Radar markiert; kaputt oder versenkt = gegen Anteil des Preises reparieren und holen; Farbe vom Lackierer bleibt.
- **Tuning [P, Preise lagen schon vor]:** Motor in 3 Stufen, Bremsen, Reifen, Panzerung in je 2, Nitro. Lacke (Gold, Chrom, Perlmutt, Mattschwarz), Muster (Rallyestreifen, Karo, Flammen), Felgen.
- **Idee [W, bestätigt als Langfrist-Plan]:** Auto-Werkstatt, in der man Autos selbst bemalt.

## 4. Verkehr, Taxi, Bus, Bahn
- **Taxi mitfahren [W]:** winken (Taste oder Aktion am Straßenrand) → das nächste freie Taxi kommt (freie Taxis haben ein leuchtendes Dachschild) → einsteigen → Ziel wählen (Liste: eigene Markierung, nächster Laden je Art, eigene Immobilie, jedes Viertel; oder auf der Karte zeigen) → Fahrt auf dem kürzesten Weg, Vorspulen möglich → am Ziel zahlen; wer früher aussteigt, zahlt den Anteil. Ab 2 Sternen hält keiner. Preis nach echtem Tarif (Grundpreis + je km, nachts teurer).
  **Lehren:** Etwa 38 % der Taxis im Verkehr müssen frei sein, sonst kommt nie eins. Ausgewählt wird nach Fahrstrecke, nicht Luftlinie. Nicht dauernd neu planen, wenn der Fahrgast sich bewegt. Fortschritt an der Bewegung messen, nicht an der Luftlinie – sonst „Abkürzung“ an jeder roten Ampel.
- **Hinten im Taxi [W]:** Fahrer von hinten, seine Augen im Rückspiegel (schaut her, wenn er redet), Taxameter mit laufendem Preis, eigene Hände auf den Knien, Waffe nur kurz nach dem Schuss. Dazu das **Rauch-Minispiel ohne Zeitdruck** (Abschnitt 10). Der Fahrer sagt beim ersten Zug etwas („Lass mal ziehn.“ **[W]**).
- **Bus [K, dann erweitert]:** erst Schnellreise zwischen Haltestellen (Preis nach Entfernung, mit Fahndung keine Fahrt); später eine echte Linie, die ihre Runde fährt, an Haltestellen hält, man wartet, steigt ein und wieder aus.
- **Hochbahn [W]:** zwei Züge, je Richtung ein Gleis; bremst vor dem Bahnhof, 7 s Halt, fährt an. Mitfahren: unter dem Bahnhof hoch zum Bahnsteig, der nächste Zug nimmt einen mit, an der nächsten Station raus. Hält ein Zug in der Nähe, kommen 2 bis 5 Fahrgäste die Treppe herunter.
- **Ampeln:** Takt nach GTA 2 (Richtung 1 grün, gelb, alles rot, Richtung 2, Fußgängerphase), je Kreuzung versetzt. Welche Kreuzung eine Ampel hat, entscheidet die Karte. Nur normaler Verkehr hält; Polizei im Einsatz, Panik und der Spieler nicht.
- **Verkehr je Viertel:** Anzüge und Sportwagen bei den Reichen, Lkw am Hafen, Mofas in Chinatown.
- **Lehre [W]:** Eine Karte gilt erst als geprüft, wenn an jeder Engstelle wirklich Autos durchfahren.

## 5. Polizei und Fahndung
- **[W]** Die Polizei rückt **verzögert** aus (je Stufe 16, 12, 9, 7 s), die Sirene wird lauter – Flucht vom Tatort ist möglich. Weniger Polizei insgesamt.
- **[W]** Gangmitglieder hauen ab, wenn Bullen kommen; höchstens 4 greifen gleichzeitig an.
- Schicht des Viertels: bei den Reichen rücken sie schneller aus (0,6-fache Zeit) und es fahren mehr Streifen, in armen Vierteln später (1,5-fach).
- Fahndung loswerden: Lackierer (neue Farbe), abschütteln; im Rauch sehen einen die Bullen nicht (Abschnitt 10).
- Ticken oder Überfall vor den Augen der Polizei gibt Fahndung.
- Höchststufe Räumpanzer. Tod heißt „GECROSST“, Festnahme „EINGEBUCHTET“ **[P]**. Kaution und Strafe als Geldbeträge; Wache als Ort.
- **Seit 11.11. entschieden (gilt für das neue Spiel):** Polizei nur mit Zeugen oder wenn ein Polizist es selbst sieht (`entscheidungen.md`).

## 6. Kampf und Waffen
- **19 Waffen [W: echte Waffen als Vorbild, ohne Herstellernamen]:** Fäuste, Pfandflasche, Gitarre, Knarre, Revolver, Maschinenpistole, Schrotflinte, Abgesägte, Kalaschnikow (ausdrücklich gewünscht), Scharfschützengewehr, Flammenwerfer, Raketenwerfer, Molli, Granate, Elektroschocker, Baseballschläger (stößt weg), Messer, Schlagring, Machete. Werte je Waffe (Schaden, Takt, Streuung, Reichweite, Munition): `erfahrung-altes-spiel.json` → `WEAPONS` **[P]**.
- **[W] Pfandflasche wird geworfen:** fliegt im Bogen, zerschellt mit Scherben und Klirren, Glasreste bleiben am Boden; im Wasser nur ein Platscher. **Idee offen [W]:** Flasche abbrechen und als Nahkampfwaffe nutzen.
- **[K]** Tonnen und Container treten: es scheppert, etwas fällt heraus.
- **[K]** Waffenrad auf gehaltener rechter Maustaste, fest in der Bildmitte; Ziellinie bis zur Reichweite, dahinter rot gepunktet; Fadenkreuz öffnet sich mit Streuung.
- Gangs tragen sichtbar verschiedene Waffen; reichere Crew = bessere Waffen.
- Ego-Sicht: enge Zielhilfe (nur Ziele innerhalb von etwa 7°), Rückstoß, Mündungsfeuer an der echten Mündung, kurze Leuchtspur.
- **[W] Kein Geld fürs Töten.** Stattdessen lässt ein Umgehauener manchmal sein Portemonnaie fallen, Betrag nach Schicht.
- **Offen [W, Notiz 10.11.]:** Blutflecken sind bunt (Tinte in der Farbe der Figur) – wie es aussehen soll, sagt der Projektinhaber.
- **Seit 11.11. entschieden:** Nahkampf nach Sleeping Dogs, vier Stile zum Lernen (Boxen, Kickboxen, Ringen, Straßenkampf).

## 7. Crews, Reviere, Sprühen
- **Vier Crews [P: Namen und Bosse]:** Uptown Kings (blau, MC Beton), Yard Dogs (grün, DJ Moos), Hafen Bombers (orange, Lady Fatcap), eigene Crew (violett). Jede mit Farbe, Tag, Wagen, Radiosender.
- **Blöcke erobern per Graffiti:** Tag-Punkt je Block; **Tag-Duell** zum Erobern; fremde Tags crossen. Eigener Tag steht dann an den Wänden des Blocks.
- **Revierkämpfe in Wellen;** Respekt je Crew.
- **Block-Einnahmen** nach Schicht (40, 60, 85, 120 je Block alle 30 s) – später Schutzgeld als echte Beträge.
- **Gang-Balance [so gebaut]:** reiche Crew = wenige wertvolle Blöcke, bessere Waffen, mehr Polizei; arme Crew = viele billige Blöcke, mehr Leute an den Ecken, Labore in der Nähe.
- **Blackbook und Style-Editor:** eigenen Tag entwerfen; freies Sprühen an Wänden; Dosenfarben (seltene über Tausch).
- **[K]** Crew-Farbe färbt die ganze Oberfläche (Akzent, Textmarker, Karo).
- **[W]** Tags nur an Wänden, nicht auf dem Boden.
- Breakdance-Kreise auf der Straße; Passanten gaffen, wenn der Spieler sprüht.
- **Seit 11.11. entschieden:** zwei Crews von Anfang an (Kiezgrößen von der Meile, Hafenleute), ignorieren den Spieler zuerst.

## 8. Geld und Aufstieg
- **[W] Echte Preise in D-Mark** an einer Stelle: `daten/preise.json` (Waffen, Munition, Autos, Schrottwert, Taxi-Tarif, Bus, Immobilien mit Monatsertrag, Ware, Kiosk, Werkstatt, Praxis, Strafen, Löhne, Beuten). Quellen im alten Spiel: Taxi- und BVG-Tarif Berlin 1993, Kalaschnikow aus Armeebeständen 1991; sonst geschätzt nach 1995.
- **Zeit:** 1 Spielstunde = 25 s, 1 Spielmonat = 720 Spielstunden = 5 echte Stunden. Immobilien rechnen sich damit sehr langsam – gewollt, zum Nachjustieren vorgemerkt.
- **[W] Ruf als Leiter:** kleine Dinger bringen Ruf (Taxi-Fahrt 1, Kurier 1, Ticken 1, Überfall 2, Block 2, Auftrag 3, Heist 10); große Dinger brauchen Ruf (Juwelier 12, Transporter 35, Bank 70, jeweils erst nach dem vorigen). Alles andere nur über den Preis.
- **Gedachte Leiter:** Pfand, Gitarre, Kurier, Taxi-Job → Aufträge und Überfälle → erste Wohnung, besseres Auto, schwere Waffe → Juwelier → Transporter → Bank, Villa, Sportwagen.
- **[W] Kein Geld für:** Töten, Stunts, Drifts, Sprünge, Serien. Kombi-Multiplikator ganz weg.
- **Pfand [K]:** Flaschen liegen an Bänken, Haltestellen, Kiosken, Tonnen, in Höfen; fliegen beim Näherkommen zum Spieler; 25 Pfennig je Flasche.
- **Lose Scheine und Bündeln [W, dann R]:** Beute kam als lose Scheine; Minispiel „Bündeln“ (90 bis 115 %) oder schnell einstecken (−10 %).
- **Tonträger als Sammelzeug [W, dann R]:** Kassette, Platte, CD mit Tauschwert; Tauschbörse im Mixtape-Laden gegen Radiosender, Dosenfarben, Lacke, Felgen, Klamotten.
- **Kohle-Zeichen [W]:** gezeichnetes Bündel statt Währungszeichen.

## 9. Läden
- **Arten:** Kiosk (Kippen, Drehzeug, Flachmann, Sprühdosen, Zeitung), Hehler (Waffen, Ware, Heists), Autohändler, Lackierer (Fahndung weg), Schrottpresse (Auto verkaufen), Mixtape-Laden (speichern, Tauschbörse), Klinik oder Praxis (heilen), Wache, Bastler (Autobombe); mit Preisen angelegt: Baumarkt (Brecheisen, Bolzenschneider, Flex, Maske, Tasche …), Tuner.
- **[W] „Richtige Stores“:** jeder Laden ein Gebäude mit eigener Front, tags und nachts. Innen: Verkäufer hinter der Theke, die Waren hängen an der Wand hinter ihm (Nagel, Preisschild am Faden), **man zeigt mit der eigenen Hand darauf**; Zettel mit Bild, Text, Werten und Kaufen. Waren einzeln ansehen.
- **[P]** Verkäufer und Sprüche: Erna (Kiosk), Tacho (Hehler), Rudi, Paule, Tina, Doc Gips, Wachtmeister Krause, Funken-Fritz, Kalle Karosse.
- **[K]** Zehn Zeitungstitel, je Kiosk einer, zum Sammeln; alle zehn = „Schlüssel der Stadt“ – ohne Funktion geblieben **[R]**.
- **Lehre:** Jeder Laden braucht eine Hauswand oder ein eigenes Häuschen; Deko nie vor den Eingang.
- **Seit 12.11./13.11. entschieden:** Läden wie in echt im Erdgeschoss eines Hauses, eigene Marken (`marken.md`).

## 10. Straße: Ware, Rauchen, Finden
- **Ware [W, Liste „passt so“]:** Schnee, MJ, Schoki, Teile, Pep, Pappe, H, Snief Snaf, Engelskruste. Jede mit Art des Nehmens (Line ziehen, Joint, einwerfen, auf die Zunge, vom Blech rauchen, essen), Einheit, Wirkung und **Absturz danach**. Wirkungen auf Tempo, Puste, erlittenen Schaden, Nahkampf, Heilung; dazu Bild-Effekte (Farbe, Herzschlag-Zoom, Zittern, Biegen, dunkler Rand, Farbrausch). Werte: `erfahrung-altes-spiel.json` → `WARE` **[P]**.
- **Stoff-Menü** mit Bildern der Ware; in der Ego-Sicht eigene Hände beim Nehmen.
- **Einkauf** beim Hehler; **Labore** (eigene Immobilie) stellen eine Sorte selbst her.
- **Ticken:** einen Passanten ansprechen; Kunde nimmt 1 bis 3 Stück zu schwankendem Straßenpreis, ein Viertel will nicht; bei den Reichen bringt es mehr, dort lehnen aber mehr ab.
- **Drehen [W]:** Drehzeug vom Kiosk; Kippe (nur Tabak) oder Joint (mit Ware). Minispiel in drei Schritten: Krümel verteilen, rollen im Takt, ablecken – ergibt Qualität (Züge, Stärke). Im Taxi und in der Ego-Sicht ohne Zeitdruck mit den eigenen Händen: Schachtel klopfen, Kippe ziehen, Feuerzeug (drei Funken, dann Flamme), ziehen (halten), ausatmen (loslassen), aschen (tippen), ausdrücken.
- **Rauch-Angriff:** ziehen lädt auf, loslassen bläst einen Rauchkegel (Schaden, Husten); voll aufgeladen eine Wolke rundum. **Rauch bricht die Sicht** – auch die der Polizei.
- **[W] Verwahrlosung:** Jede Ware und viel Rauchen machen die eigenen Hände langsam eklig (dreckig, Nikotinfinger, Schorf); erholt sich sehr langsam. Der eigene Rausch macht auch die Leute auf der Straße ekliger.
- **Seit 12.11. als Idee [W]:** Sucht und Nüchternheit als zwei Wege mit eigenen Vorteilen (`ideen.md`).
- **Verstecke:** in Hofecken und unter Bäumen; nur nah sichtbar. **Penner gibt für 3 Flaschen einen Tipp** zum nächsten Versteck.
- **[W] Fundregeln:** Auf Gehweg und Straße liegt nur Pfand. Alles andere steckt meist **in Sachen** (Sperrmüll, Tonnen, Container, Sofa, Paletten – durchwühlen oder treten) oder liegt offen an **abgelegenen** Orten (Hofecke, am Zaun, Ufer, Park, vor einer Halle). Was es wo gibt, hängt am Ort (Verband nahe der Klinik, Dosen nahe dem Kiosk, Waffen in Crew-Höfen). Durchwühlte Sachen sind eine Weile leer.
- **Überfälle:** mit Waffe am Kiosk oder an fremdem Imbiss oder Waschsalon; 7 s in der Nähe bleiben, Kasse leer, Fahndung, danach 5 Minuten Ruhe dort.
- **[K] Penner und Gitarre:** Schläfer auf jeder dritten Bank. **Straßenmusik:** mit der Gitarre Töne in der richtigen Reihenfolge spielen; bezahlt wird nach Publikum in der Nähe.

## 11. Immobilien
- **Arten [P]:** Wohnung, Imbiss, Waschsalon, Labor (kocht eine Sorte Ware, bis 12 auf Lager, nur in armen und einfachen Vierteln), Villa (nur bei den Reichen).
- Schild „ZU VERKAUFEN“ an der Hauswand; kaufen, verkaufen (60 %); Miete je Spielstunde, Auszahlung alle 4 Stunden; auf Karte und Radar.
- Schicht wirkt: Kaufpreis 0,5- bis 2,6-fach, Miete 0,68- bis 2,2-fach (arm bringt im Verhältnis mehr), Wiederverkauf 50 bis 80 %.
- **Seit 11./12.11. entschieden:** Immobilien und Einzelläden kaufbar, Ketten nicht; Geld wird abgeholt; Banken; Unterschlupf; Growhaus zuerst; Bauen auf dem eigenen Grundstück (`immobilien.md`, `bausystem.md`).

## 12. Aufträge und Aktivitäten
- **Telefon-Aufträge:** klingelndes Münztelefon, Boss der Crew am Apparat; zehn Arten: Kurier, Auto klauen, Zielperson, Aufräumen, Autobombe, Konvoi/Laster, Fahrgast, Rennen, Tags crossen, Beschützen/Halten. Passen sich jeder Karte an, weil sie nur Blöcke und Straßen brauchen.
- **Nebenjobs [W]:** **Taxi-Job** im Taxi (Fahrgast wartet am Straßenrand, Ziel meist in einem anderen Viertel, Zeitlimit, Trinkgeld nach Tempo und Schicht, keins bei viel Schaden) und **Kurier** vom Kiosk (6 Päckchen an Haustüren, jedes mit Zeitlimit, Lohn steigt).
- **Große Heists [W]** beim Hehler, Ausrüstung vorher bezahlt, danach ist der Ort eine Weile „zu heiß“:
  - *Juwelier:* Werkzeug holen, 4 Vitrinen einschlagen, bevor die Bullen kommen, Schmuck zum Hehler.
  - *Geldtransporter:* fährt im Verkehr; stoppen, Wachleute, Hecktür aufsprengen, 3 Geldsäcke, zum Unterschlupf. Fliegt er in die Luft, ist das Geld weg.
  - *Bank:* Fluchtauto mit Nitro besorgen und am Hintereingang abstellen, Tresor knacken, Beute zum Auto, zum Unterschlupf.
  - Recherche dazu (Payday, GTA V): `gameplay-recherche.md`. Weitere Ideen: Kasino, Hafen-Lager.
- **Straßenrennen bei Nacht [W]:** drei Treffpunkte, nur nachts sichtbar; Einsatz, Sieg zahlt doppelt; Strecke jedes Mal neu entlang des Straßennetzes; statt Stadtverkehr stehen Fans und Absperrautos am Rand; drei Gegner. **Tuningtreffen:** dieselben Plätze sind nachts auch ohne Rennen belebt (aufgemotzte Wagen im Kreis, Leute).
- **Lagerhallen von innen [K]:** die Ansicht kippt in die Seitenansicht (springen, schießen, Wachen, Tresor knacken). **Wunsch [W]:** Innenräume sollen wie draußen von oben und in der Ego-Sicht gehen.
- **Szenen am Straßenrand:** Prügelei, Handtaschenraub, Unfall, Deal – passieren, ob man hinschaut oder nicht.
- **Seit 11.11. geplant:** Glücksspiel groß, Fitnessstudio, Einbrüche, Freizeit-Minispiele, Growhaus (`gesamtplan.md`).

## 13. Leute
- **[W nach Meldung] Passanten mit Eigenheiten:** drei Arten (eilig, normal, gemütlich) bestimmen Tempo und Pausen; sie schauen sich um, gucken ins Schaufenster, quatschen zu zweit, setzen sich auf eine freie Bank, rauchen, gaffen. Etwa ein Drittel tut gerade etwas. Rund ein Viertel langsamer als zuerst; weich drehen, geradeaus mit festem Abstand zur Hauswand. **Meldung davor:** zu schnell, zu stressig, wenig Persönlichkeit.
- **Arten [P]:** B-Boy, Flygirl, Anzug, Oma, Jogger, Gassigeherin, Skater; Crews je zwei Bilder, Bosse, Polizei.
- **[W] Eklige Fassungen** laufen vor allem in armen Vierteln – und mehr, je stärker der eigene Rausch ist.
- **Lebendiger Ort [W]:** An Orten stehen je nach Uhrzeit Leute: Markt vormittags, Bolzplatz nachmittags, Park tagsüber, Ufer abends, Kiosk nachts am meisten, Haltestelle zu Stoßzeiten. Aufgebaut außerhalb des Bildes, wenn der Spieler nah kommt. **Lehre:** Große Flächen brauchen feste Sammelpunkte, sonst verlieren sich die Leute.
- **Lehre:** Festhängende Fußgänger zwischen Autos brauchen einen Schubs längs des Autos und eine Kontrolle, ob sie sich noch bewegen.
- **Seit 11./12.11. geplant:** 900 benannte Personen mit echtem Leben, namenlose Passanten nach Ort und Uhrzeit, Typenliste (`bevoelkerung.md`, `npc-system.md`, `typen.md`).

## 14. Welt
- **Viertel und Schichten [W]:** vier Schichten (arm, einfach, wohlhabend, reich); Wirkung auf Immobilien, Block-Einnahmen, Polizei, Ware, Beute, Passanten-Mix, Autos, Pfand, Müll. Zahlen: `erfahrung-altes-spiel.json` → `KLASSE`, `VK`.
- **Anzeige:** Straßenschild beim Betreten eines Viertels, Punkte für die Schicht.
- **Tag und Nacht [K]:** ein Tag = 10 echte Minuten; Nacht 21:30 bis 4:30, Morgenrot, Abendrot. Nachts: Laternen mit Lichtkegel, Feuertonnen flackern, Leuchtreklame, Fenster (einzelne gehen aus), Scheinwerfer. **Lehre [W]:** Fensterlicht nie nach Raster raten – nur aus gemalten Nachtfassungen oder markierten Fenstern.
- **Wo Dinge stehen [K, bewährt]:** Der Ort entscheidet, nicht der Würfel je Feld:

| Ort | Was dort steht |
|---|---|
| Gehweg an der Fahrbahn, in festem Abstand | Laterne (beide Seiten versetzt) |
| dazwischen | Bank, Mülleimer, Briefkasten, Parkuhr, Poller, Schild, Fahrradständer, Pflanzkübel, Wartehäuschen, Litfaßsäule, Zeitungsbox, Stromkasten |
| an Hauswänden | Mülltonnen, Container, Müllsäcke, Leuchtreklame |
| Hinterhof an der Wand | Container, Feuertonne, Sofa, Matratze, Reifenstapel, Palette, Einkaufswagen |
| Hofmitte | Pfützen, Paletten, Reifen, Müll |
| Fahrbahnrand | Gullys am Rinnstein, Parkbuchten mit Schild |
| Kreuzungsecken | Ampeln |
| Gehweg am Haus, selten | Café-Tische |
| Grünfläche | Beete, Basketballkörbe, Denkmäler, in großer freier Mitte ein Brunnen |

- **[K]** Trampelpfade quer durch Grünflächen; Blockrand mit Hinterhof und Toreinfahrt; Imbissgasse.
- **[W] Boden je Viertel und Schicht:** Asphalt arm = Schlaglöcher und Flicken, reich = glatt; Gehweg je Viertel anders; **Müll nach Schicht** (arm viel, reich nichts) und nach Viertel (Kiez Flyer und Kippen, Hafen Öl und Dosen).
- **Lehre [W]:** Zu viel Deko stört – am 10.11. kam fast alles wieder heraus, „die Ästhetik von Grund auf aufbauen“.

## 15. Anzeigen und Bedienung
- **[K]** Uhr als 90er-Handy mit grünem Display; **[W]** Speichern als abgerissene Seite, am Rand bleiben die Reste aller Speicherungen stehen.
- **Beutel** in Reitern (Waffen, Währung, Sammlung, Stand), Klick rüstet aus.
- **Karte:** keine festen Beschriftungen; Hinweisfeld unter dem Zeiger (Name, Erklärung); eigene Position blinkt; Filter je Symbolart; Läden als Emailleschilder.
- **[K] Markierung (Ping):** kurz sichtbar in Welt, Radar, Karte und als Pfeil am Bildrand; im Mehrspieler in Crew-Farbe.
- **Radio [P: Namen]:** Boom Bap FM, Rave 94, Yard Riddim, Electro 83, dazu Dub Keller und Jungle 95; alles synthetisch. Titelmusik „Quintulpe“ (90 BPM, lückenloser Loop).
- **Werkzeug zum Entwickeln, das sich bewährt hat [W]:** ein Menü, das jede Aktivität sofort startet und alles Nötige mitbringt (Geld, Waffe, Ort), „Zum Ziel springen“, „Alles abbrechen“, Uhrzeit setzen. Dazu ein Zufallstest, der Tasten drückt und Fehler meldet.

## 16. Sichten
- **[W]** Ego-Sicht mit gezeichneten Händen: je Waffe ein Bild in Ruhe und eins in Aktion; Hautton und Ärmelfarbe der eigenen Figur; nachts abgedunkelt.
- **[W]** Dasselbe Stadtbild in allen Sichten: dieselben Fassaden, Schilder, Möbel, dieselben erleuchteten Fenster.
- **Seit 11./12.11. entschieden:** drei Sichten frei umschaltbar (oben, hinter der Figur, Ego); Ego als Brustkamera mit Kinn und Kippe am oberen Bildrand.

## 17. Mehrspieler
- Bis 4 Spieler per Link; der Gastgeber rechnet die Welt.
- **Regeln:** gleiche Crew = zusammen (einsteigen, einer fährt, einer schießt); verschiedene Crews = gegeneinander (crossen bringt Punkte, Autos abnehmen, Blöcke erobern).
- **Grenzen damals:** Aufträge und Überfälle nur beim Gastgeber, kein Speichern, Ruckeln beim ersten echten Test.
- **Seit 11.11. geplant:** eigener Server, zehn Regeln (`mehrspieler.md`).

## 18. Eigene Figur
- **[W] Figuren- und Klamotten-Designer:** Körper, Hautton, Frisur, Gesicht, Bart; Jacke, Oberteil, Hose, Schuhe, Kopfbedeckung, Kette, Accessoire (Kippe, Joint, Pfeife); freie Farben; würfeln; **selber malen** je Ansicht.
- **[W]** Frisuren aus vielen Kulturen, nicht nur eine.
- **[W] Hängende Hose** per Regler; **Idee:** „Coolness“ – je cooler, desto tiefer; wodurch man cool wird, ist offen.
- **Seit 12.11.:** neuer Charaktereditor mit Geschlechtern, Körperbau, Zustand (`charaktereditor.md`, ruht).

## 19. Bewusst herausgenommen (10.11., „genau solche komischen Mechaniken wollte ich aus dem Code raushaben“)
> **Durchgegangen am 13.11., 12:14:** Geheime Belohnungen, Rausch-Fundsachen, Zufallsbonus bleiben weg (Grundsatz G7). Bündeln bleibt weg, bis es neu gewollt ist. **Kassetten, Platten, CDs kommen wieder – als Collectibles, Feinheiten später.**
- Geheime Belohnungen: Panzer für alle Platten, Schlüssel der Stadt, Geld oder Waffe vom Penner.
- Rauschzustände aus Fundsachen: Koffeinschock, Bomber-Rausch, Goldkette als Schild, Extraleben.
- Zufallsereignisse: Polonaise (Bonus fürs Umfahren), Drift-Schub.
- Lose Scheine mit Bündeln, Tauschbörse, gesperrte Farben und Teile – danach war nichts mehr gesperrt.
- 529 Deko-Teile, alle gestreuten Fundsachen, alle Bäume – übrig blieben Laternen, Ampeln, Kioske.
**Lesart für das neue Spiel:** keine versteckten Belohnungen und Glücks-Mechaniken ohne Grund in der Welt; lieber wenige Dinge, die Sinn ergeben.

## 20. Lehren, die für jedes neue System gelten
1. **Was man sieht, ist auch da.** Bild, Kollision und Verdeckung müssen aus derselben Quelle kommen (das Haus-Vieleck), nie aus zwei.
2. **Der Ort entscheidet, nicht der Zufall je Feld** – für Dinge, Leute, Fundsachen, Müll.
3. **Erst der Grundriss, dann das Bild.** Gemalte Flächen hängen am Grundriss; ändert er sich, ist das Bild verloren.
4. **Messen statt glauben:** jede Engstelle durchfahren lassen, jedes Ziel anlaufen lassen, jede Nachtansicht an mehreren Stellen ansehen.
5. **Fortschritt an der Sache messen** (bewegt sich das Taxi?), nicht an einer Ersatzgröße (Luftlinie).
6. **Nicht durchmogeln** („lass eins nach dem anderen gründlich bauen“): Wenn ein Fehler nur mit Sonderfällen hält, ist der Entwurf falsch.
7. **Platzhalter kennzeichnen** – Namen, Zahlen, Sprüche warten auf den Projektinhaber.

## 21. Offene Wünsche aus der alten Zeit
> **Durchgegangen am 13.11., 12:14:** Auto-Werkstatt → Tuner und Lackierer wie in echt; **„Elemente selbst malen“ bleibt als Idee** („passt zum Block“). In der Stadt zeichnen, Block bebauen, Story-Kampagne, Chinatown-Tor, Inseln, Handy-App: weg. Dev-Buch: wird angefangen. Zug, Jobs, Autowaffen, Flasche abbrechen, Coolness: offen bis zum Durchgang ihrer Systeme.
- Auto-Werkstatt (Autos selbst bemalen), Waffenbank, in der Stadt zeichnen (Rampen, Mauern), eigenen Block bebauen **[W, als Langfrist-Plan bestätigt]**.
- Zug, Autowaffen, Bus- und Abschlepp-Jobs, Story-Kampagne mit Aufträgen in mehreren Phasen.
- Chinatown-Tor, drei Inseln mit Zug und Flughafen **[K]**.
- Frau im Figuren-Baukasten.
- Veröffentlichung auf Steam und als App: weg von claude.ai-Diensten, Bilder und Schriften lokal, Rechte an Bildern klären, Altersfreigabe (Gewalt, Drogen).
- Dev-Log als „Büchlein“.
Weitere Ideen stehen in `ideen.md` (Knast als Ort, Viertel wird gezeichnet, Dampfmaschine, Sucht und Nüchternheit, Brustkamera).

## 22. Wo die Einzelheiten liegen
| Was | Wo |
|---|---|
| Preise in D-Mark | `daten/preise.json` |
| Alle Tabellen des alten Spiels (Fahrwerte, Waffen, Ware, Heists, Schichten, Viertel, Läden, Crews, Sender, Fundregeln, Zeitungen) | `daten/erfahrung-altes-spiel.json` |
| Die alte Projektübersicht mit jeder Fassung im Wortlaut | `alt/CLAUDE-alt.md` |
| Das alte Spiel selbst, baubar | `alt/` (`cd alt && node build.mjs`) |
| Doku des Kollegen | `alt/docs/` |
| Sprüche-Tabelle | `dist/The-Block-Sprueche-und-Designs.xlsx` |
| Recherche Heists und Lebendigkeit | `gameplay-recherche.md` |
| Welches System neu, alt oder nur Plan ist | `systeme.md` |

## 23. Durchgang der Ideen (Regel vom 13.11., 11:55)
„Bevor wir Gamedesign machen und Systeme irgendwo einbauen, gehen wir nochmal alles einzeln durch, um zu schauen ob alle damaligen ideen noch viable und aktuell sind.“

Stand je Abschnitt. „offen“ heißt: noch nicht miteinander durchgegangen. Nach dem Durchgang steht hier das Datum, und bei jedem Punkt im Abschnitt: bleibt, geändert, fällt weg.

| Abschnitt | Durchgegangen | Fällig vor |
|---|---|---|
| 1 Leitideen | **13.11., 12:14 – erledigt**, Ergebnis `leitfaden.md` | allem Weiteren – am besten zuerst |
| 2 Körper und Fortbewegung | **14.11., 02:45 – erledigt**, Ergebnis `bewegung.md` 8 und 10 (Leben offen bis Kampf und Körper) | Fundament des Motors |
| 3 Autos und Fahren | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Fahren fertig bauen |
| 4 Verkehr, Taxi, Bus, Bahn | **25.11. Fragerunde – erledigt** (`the-block-gamedesign-entscheidungen.md` 3) | Verkehr nahe Stufe, Aufträge je Auto |
| 5 Polizei und Fahndung | **25.11. Fragerunde – erledigt** (`the-block-gamedesign-entscheidungen.md` 3) | Wahrnehmung, Zeugen, Polizei |
| 6 Kampf und Waffen | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Kampf |
| 7 Crews, Reviere, Sprühen | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Crews und Revier |
| 8 Geld und Aufstieg | **25.11. Fragerunde – erledigt** (`the-block-gamedesign-entscheidungen.md` 3) | Datenschicht, Geld und Besitz |
| 9 Läden | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | Eingänge und Läden (schon beim Einkleiden) |
| 10 Straße: Ware, Rauchen, Finden | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Aktivitäten; Objekte in der Welt |
| 11 Immobilien | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Geld und Besitz |
| 12 Aufträge und Aktivitäten | **27.11. an Claude gegeben** („Ja, Claude entscheidet“), Wahlen kippbar in `wahlen-a.md`–`wahlen-c.md` | Aktivitäten |
| 13 Leute | **25.11. Fragerunde – erledigt** (`the-block-gamedesign-entscheidungen.md` 3) | Bevölkerung |
| 14 Welt | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | Regeln für Objekte und Grün, Uhrzeit und Licht |
| 15 Anzeigen und Bedienung | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | erste Anzeigen im neuen Spiel |
| 16 Sichten | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | Figur und Ego-Sicht weiterbauen |
| 17 Mehrspieler | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | Mehrspieler |
| 18 Eigene Figur | **09.12., 00:35–00:44 – erledigt**, Ergebnis `entscheidungen.md` | Charaktereditor weiterbauen |
| 19 Bewusst herausgenommen | **13.11., 12:14 – erledigt**, Ergebnis `leitfaden.md` | zusammen mit 1 |
| 21 Offene Wünsche | **13.11., 12:14 – erledigt**, Ergebnis `leitfaden.md` | zusammen mit 1 |
