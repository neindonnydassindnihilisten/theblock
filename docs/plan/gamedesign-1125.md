# Gamedesign-Läufe 25.–27.11.2026: Fragerunde, Entscheidungen, Plan

Auftrag 2026-11-25-1056. Zweig `claude/gamedesign` (abgezweigt von `claude/karte3`, Commit 60dae3b).

**Wortlaut (25.11., 10:56):** „Wir hatten jetzt eine Weile Pause, ich würde dich gerne die nächsten zwei Tage komplett automatisch laufen lassen damit du das Game und einige Mechaniken entwerfen, testen und fine-tunen kannst“

**Dazu (11:0x, Fragerunde):** Systeme „Taxi, Bus, Straßenbahn, Polizei und Fahndung, Geld, Wirtschaftssystem, dynamische und reaktive NPC Welt. … Geld, Jobs, Aufstieg sind drei unterschiedliche Kategorien, nicht einfach dinge zusammenwerfen, wir müssen jedes System jetzt einzeln designen“. Ideen-Durchgang: „Du entscheidest, einzeln kippbar“. Ergebnisse: „Eigener Zweig, Proben“. Takt: „Alle 3 Stunden“.

## 1. Was für die Läufe gilt
- **Tiefe wie GTA (Projektinhaber, 25.11.2026, 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ – geht allem Folgenden vor. Jedes System bekommt nur so viel Simulation, wie man im Spiel merkt; Einzelheiten im Nachtrag am Ende von Abschnitt 3.
- **Okay:** Der Wortlaut oben ist das Okay für Bau, Proben und Tests der fünf Systeme in diesem Zweig. Jeder Lauf trägt seinen eigenen Auftrag in `auftraege.json` ein (Feld `okay` = Wortlaut oben, Feld `bezug` = 2026-11-25-1056).
- **Ideen-Durchgang:** Für die Abschnitte 4, 5, 8, 13 von `erfahrungen.md` entscheidet Claude nach Vorschlag. Jede Wahl steht in Abschnitt 3 dieser Datei mit dem Vermerk **„entschieden nach Vorschlag, 25.–27.11., kippbar“**.
- **Nicht in diesen Läufen:** Jobs und Aufstieg (eigene Systeme, eigener Durchgang später); Kampf und Waffen; Hauptspieldatei `dist/der-block-karte3.html` und Zweig `claude/karte3` bleiben unverändert.
- **Unverändert verboten:** Namen, Sprüche, Slang, Design und Stimmung festlegen (nur Platzhalter, CLAUDE.md 10); fal-Bilder; Code aus `alt/` (nur Logik und Zahlen, `the-block-alt-verwertung.md`); online stellen; Pakete auf den Rechner des Projektinhabers.
- **Arbeitsweise wie immer:** Verbindungsplan → Bauzettel mit „## Quellen“ und „## Annahmen“ → Prüfung zuerst mit Ausgangswert und Gegenprobe → Rechenkern in `src/k3/` mit Node-Test auf denselben Daten wie das Spiel → Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` mit Sprungpunkten „Test: …“ in „Neu zum Testen“ → zweiter Prüfer → Übergabe.
- **Feinabstimmung:** nur über Messgrößen in Langläufen (z. B. Geldmenge, Pleiten je Spielmonat, Zeit bis zur Meldung, Fahndungsdauer, Wartezeit an der Haltestelle). Wie es sich anfühlt, prüft der Projektinhaber im Spiel (keine Grafikkarte hier).

## 2. Ablauf eines Laufs
1. `git fetch`, Zweig `claude/gamedesign` holen. Sperre `docs/plan/auto-lauf.json` lesen: Steht `"status": "läuft"` mit Start vor weniger als 170 Minuten, sofort enden.
2. Sperre auf „läuft“ setzen (Zeit aus `date`), committen, hochladen.
3. Neue Commits in `claude/karte3` nur übernehmen, wenn das Zusammenführen ohne Konflikt geht; sonst weiter und in der Übergabe vermerken.
4. Das nächste offene Paket aus Abschnitt 4 bearbeiten (lieber fertig und geprüft als viel und halb).
5. Abnahme, Übergabe (`docs/plan/uebergabe-gamedesign.md`) neu fassen, Sperre auf „frei“, hochladen, `git ls-remote` prüfen.
6. Stopp: nach dem 27.11.2026 um 11 Uhr nichts mehr bauen, nur noch den Schlussbericht schreiben.

## 3. Entscheidungen der Fragerunde (Projektinhaber, 25.11.)
### Taxi, Bus, Straßenbahn
- Taxi: **winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle** (alle drei).
- Mitfahren: **echt mitfahren, mit Vorspulen** (Taxi, Bus, Bahn).
- Linien: **nach Vorbild recherchieren** (Rostock, Stralsund o. ä. um 1996), dann festlegen.
- Fahrschein: **Schwarzfahren möglich**; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM Strafe.
### Polizei und Fahndung
- Meldung: **Zeuge muss melden gehen** (Telefonzelle oder Wache); wer ihn aufhält oder einschüchtert, verhindert die Meldung. Gilt weiter: Fahndung nur mit Zeugen oder wenn ein Polizist es sieht (11.11.).
- Stufen: **realistisch 1996** (Streife sucht → mehrere Streifen mit Sperren → Sondereinsatzkommando), kein Panzer.
- Loswerden: **aus der Sicht und abwarten; Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen (Wohnung, Versteck); Uniformen von Einsatzkräften stehlen, anziehen und dadurch untertauchen** (eigener Wunsch).
- Festnahme: **Wache, Kaution oder bis morgen sitzen, Waffen und Ware eingezogen.**
### Geld
- Form: **Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke.**
- **Schwarzgeld und sauberes Geld getrennt, mit Waschen** über eigene Betriebe; Konto, Wohnung, Auto vom Händler brauchen sauberes Geld.
- Verlust: **Bargeld weg, Konto und Verstecke bleiben** (Tod, Überfall auf den Spieler).
- Anzeige: **Mischung aus „nur bei Änderung“ und „nur im Portemonnaie“** – der Betrag blendet kurz ein, wenn sich etwas ändert; den Stand sieht man sonst nur beim Nachsehen im Portemonnaie (keine Daueranzeige).
### Wirtschaft
- Tiefe: **Waren mit Lager**: Läden mit Lager und Kasse, Lkw liefern auf dem Spurnetz, Preise steigen bei Mangel; Grundwert echte Preise 1996 (`daten/preise.json`).
- **Benannte wirtschaften** (Lohn, Miete, Einkäufe füllen die Kassen).
- **Pleite und Neueröffnung** (Leerstand wird neu verpachtet).
- Einfluss des Spielers: **Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen** (alle vier).
### Dynamische, reaktive NPC-Welt
- **Benannte merken sich den Spieler, Gerüchte** gehen im Viertel weiter.
- Reaktionen **je Typ verschieden** (fliehen, gaffen, Polizei rufen, einmischen – nach Art, Alter, Mut).
- **Benannte sichtbar** im Alltag (Arbeit, Kneipe, zu Hause), dazu Namenlose nach Ort und Uhrzeit.
- Umgang: **Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen, Beziehungen, Leute reagieren aufeinander.**

### Nachtrag 25.11.2026, 11:21 (zweite Fragerunde, Projektinhaber)
- **Benannte: Beförderung + Hintergrund.** Rund 2 500 Benannte mit vollem Tagesplan bleiben (heute 2 478 für 82 592 Bewohner). Jeder Namenlose, der mit dem Spieler zu tun hat (Zeuge, angesprochen, beraubt, bedroht, bestochen), wird **dauerhaft Benannter** mit Wohnung, Arbeit und Tagesplan aus den Zahlen seines Hauses. Alle übrigen Bewohner wohnen, arbeiten und kaufen als **Zahlen je Haus und Viertel** (Hintergrund); ihr Geld fließt in die Kassen der Läden. Größe der Spieldatei im Blick behalten (Benannte heute 3,8 MB).
- **Wenige Wohlhabende**, etwa 5 % (Neureiche, Ärzte, Anwälte, Westzuzügler um 1996), Vorbild recherchieren. Sie wohnen in bestehenden Häusern (z. B. sanierte Altstadthäuser, Siedlungshäuser); **Villen werden nicht gebaut** (wäre eine Änderung am Generator und an der Karte) – Frage an den Projektinhaber im Schlussbericht.
- **Orte setzen die Läufe nach Vorbild**, kippbar: Polizeiwache(n), Telefonzellen, Haltestellen, Taxistände, Geldautomaten (Zahl und Lage nach Quellen, z. B. Reviere je Einwohner 1996). Als Daten zur Probe, nicht als neue Gebäude im Generator.
- **Wirtschaft im echten Monatstakt** (Lohn, Miete, Abrechnung, Pleite je Spielmonat; ein Spielmonat ≈ 24 Stunden echte Spielzeit bei 1 Spielminute = 2 s). Abgestimmt wird deshalb in Node-Langläufen über 3–12 Spielmonate im Schnelllauf.

### Bekannte Lücken, die die Läufe selbst lösen (Vorschlag, kippbar)
- Kampf ist nicht dabei: Festnahme zieht „Waffen und Ware“ aus einem **Platzhalter-Inventar** ein; Uniformen bekommt man ohne Kampf (z. B. aus einem abgestellten Einsatzwagen, einer Wäscherei oder der Wache), solange es keinen Kampf gibt.
- Jobs und Aufstieg sind nicht dabei: Geld kommt in der Probe aus Überfällen, Schutzgeld, eigenen Betrieben und einem Entwickler-Schalter „Geld dazu“.
- Fahren bleibt Sache des Fahren-Chats: `src/k3/fahren.js` wird in diesen Läufen **nicht geändert** (Antwort 25.11., 11:27: „Das Fahren kann man doch später noch bauen“). Die neuen Systeme nutzen vom Auto nur Lage, Tempo, Insassen, Farbe und Ein-/Aussteigen; Fahrgefühl, Drift und Fassung 8 sind kein Thema.
- Figuren sind Puppen: Kleidung und Beschreibung sind Daten (Farbe der Jacke, Art); sichtbar höchstens als Farbe der Puppe.

Weitere Wahlen der Läufe („entschieden nach Vorschlag, 25.–27.11., kippbar“) werden hier angehängt, je mit Grund und Quelle.

### Wahlen Lauf 1 – Paket Geld (25.11.2026, 11:35–12:0x; Bauzettel `bauzettel-geld-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.**
- **Beträge in Pfennig als ganze Zahl**, jeder Pfennig in genau einem Topf (Bargeld, Konto, Versteck, Kasse, Bank, Person). Grund: keine Rundungsfehler, Summenprüfung möglich. Quelle: verbindungen.md 2 („eine Wahrheit“).
- **Geld entsteht nur an benannten Quellen** (Start, Entwickler, „von auswärts“) und vergeht nur an benannten Senken (Tod, Entwickler, „nach auswärts“). Grund: messbar, ob Geld aus dem Nichts kommt. Quelle: erfahrungen.md 8 („kein Geld für Töten, Stunts …“).
- **Bezahlen: Schwarzgeld zuerst**, sauberes nur, wo verlangt. Grund: sauberes Geld bleibt für Konto, Wohnung, Auto. Quelle: Entscheidung 25.11. (getrennt), Reihenfolge eigener Vorschlag.
- **Startgeld 50 DM bar, sauber; Konto bei „Schweinspart“ mit 0 DM.** Quelle: `preise.json` → start; „Schweinspart“ ist die Platzhalter-Marke der Karte (L034, L035).
- **Automat: 10-DM-Schritte, höchstens 1 000 DM am Spieltag; fremde Bank 4 DM bis 400 DM, darüber 1 %.** Quelle: Höchstentgelt 1993 (Immenga/Körber 1999); Tagesgrenze ohne Quelle (Annahme).
- **Einzahlen nur am Schalter der eigenen Bank**, Mo–Fr 8:30–12:30 und 14–16 Uhr, Do bis 18 Uhr, nur sauberes Bargeld. Quelle: Annahme (übliche Zeiten); nur sauber: Entscheidung 25.11.
- **Ausweis ab 20 000 DM am Tag bei derselben Bank (auch gestückelt)** → Ereignis für Polizei/Verdacht später. Quelle: Geldwäschegesetz seit 29.11.1993 (taz 15.11.1994; Wortlaut der Entwürfe BT-Drs. 12/4795).
- **Kontoführung 6 DM je Spielmonat (30 Spieltage), kein Dispo, Rückstand wird mit jeder Gutschrift getilgt.** Quelle: Monatstakt aus Abschnitt 3 (Nachtrag 11:21); Betrag ohne Quelle (Annahme).
- **Gebühren bleiben als Kasse der Bank in der Stadt** (Topf `bank:<Name>`); wohin sie weiterfließen, regelt Paket 2.
- **Waschen nur in der Kasse eines angemeldeten eigenen Betriebs** (Schwarzgeld in der Kasse wird saubere Einnahme), nur gedeckt; Grenzen nach Umsatz in Paket 3. Quelle: Entscheidung 25.11. („über eigene Betriebe“).
- **Verstecke:** Probe mit zwei Platzhalter-Verstecken an Fußwegen; beliebig viel, sicher vor Tod und Überfall; Entdecken kommt mit Polizei/NPC.
- **Anzeige:** eine Meldung je Handlung und Topf; Bargeld „+100,00 DM → 150,00 DM“, Konto nur die Änderung; 3 s; Kontostand nur auf Knopf am Automaten; Taste P öffnet das Portemonnaie. Quelle: Entscheidung 25.11. (Mischung), Lesart eigener Vorschlag.
- **Geldautomaten als Plätze** im Fundament (Art `geldautomat`, ein Platz), damit Leute später anstehen. Quelle: re3-studie.md R22.
- **Orte:** je ein Automat an der Tür der drei Banken und der Post der Karte (4). Nach Quellen wären es für 82 592 Bewohner rund 30–38 Automaten und 30–34 Bankstellen – Frage an den Projektinhaber im Schlussbericht (mehr Banken in der Karte?).

### Wahlen Lauf 2 – Paket Wirtschaft I (25.11.2026, 12:21–13:26; Bauzettel `bauzettel-wirtschaft-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Lkw sichtbar erst im nächsten Lauf (Paket 2b);** in diesem Lauf ist die Lieferung ein Ereignis mit Lieferzeit (nächster Tag 6–10 Uhr, sonntags keine, bezahlt bei Lieferung). Grund: ein Paket fertig statt zwei halb.
- **Hintergrund je Haus:** Einkommen, Miete und feste Ausgaben im Monatstakt, Einkäufe täglich bei den 3 nächsten Läden jeder Gruppe (bis 1 200 m, Gewicht 1/Entfernung); was die Läden der Stadt nicht schaffen oder nicht haben, geht nach auswärts. Quelle: Einkommen und Miete nach bevoelkerung.md (taz 1997) und DIW 21/97.
- **Kapazität je Laden** nach Arbeitsplätzen (z. B. Lebensmittel 25 000 DM je Platz und Monat). Grund: die Karte hat für 82 592 Bewohner wenige Läden; ohne Grenze bekam die eine Kaufhalle 2 Mio. DM im Monat (zweiter Prüfer).
- **Ketten** (Supermarkt-Arten, Drogerie, Baumarkt, Tankstelle, Getränkemarkt) schicken den Gewinn nach auswärts, **Einzelläden** an die Bewohner der Stadt. Quelle: immobilien.md („Ketten nicht kaufbar“).
- **Benannte wirtschaften als Teil eines Haushalts:** Lohn, Rente, Geld vom Amt kommen monatlich; Miete und feste Kosten zahlen nur die mit eigener Wohnung (Arbeit, Rente, ohne Arbeit), Schüler bekommen Taschengeld, „zu Hause“ Haushaltsgeld; wer im Laden der Karte arbeitet, wird vom Laden bezahlt. Bei jedem Besuch aus dem Tagesplan ein Kauf (Bon der Laden-Art).
- **Wohlhabende:** ganze Häuser in Altstadt (60 %) und Nordvorstadt (40 %), 4,96 % der Bewohner; Einkommen 3 600 DM je Kopf. „Wohlhabende wohnen nicht auf der Karte“ (bevoelkerung.md 4.5) ist damit überholt.
- **Lohnkosten 3 000 DM** je Platz (1 650 DM netto), Gewerbemiete 900/2 500/7 000 DM; Gewerbe ohne Laufkundschaft (Werkstatt, Spedition, Hafen, Hotel, Bank, Post …) lebt von Umsatz von auswärts.
- **Sparen:** Häuser halten höchstens einen Monat Ausgaben und Miete, Benannte Bargeld bis 1 und Erspartes bis 2 Monatseinkommen; darüber geht es nach auswärts (Sparbuch). Grund: gemessen im Langlauf, sonst wächst die Geldmenge ohne Ende.
- **Gebühren der Geldautomaten** (Paket 1) gehen monatlich an den Laden der Bank bzw. der Post.
- **Vorspulen** rechnet jede Minute nach (40 Tage ≈ 1,3 s).

### Nachtrag 25.11.2026, 13:46 – Tiefe wie GTA (Projektinhaber)
Wortlaut: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ (nach Lauf 2, Wirtschaft I).
**Was daraus für die weiteren Läufe folgt (Vorschlag, kippbar):**
- **Maßstab:** Was der Spieler sieht oder spürt (Preis, leere Kasse, Leute fliehen, Streife kommt, Bus fährt), nicht vollständige Buchhaltung. Hintergrund nur als einfache Zahlen; keine neuen Tabellen mit Dutzenden Annahmen.
- **Prüfen bleibt, aber kleiner:** Prüfung zuerst und zweiter Prüfer bleiben (Arbeitsregeln); je Paket die Kernregeln und rund 10 Mutationen statt 50, kurze Langläufe. Lieber mehr Pakete spielbar in der Probe als eines bis ins Letzte.
- **2b Lieferungen:** nur ein Lieferwagen, der in der Nähe des Spielers zur Lieferzeit vor dem Laden steht und wieder wegfährt (wie die Szenarien in GTA V) – keine Fahrten durch die ganze Stadt.
- **3 Wirtschaft II:** Pleite = Laden schließt nach längerer Not, Schild „zu vermieten“, später neuer Laden; Überfall leert die Kasse, Laden danach eine Weile vorsichtig; Schutzgeld als fester Betrag je Woche zum Abholen; eigener Betrieb kaufen, Einnahmen abholen, Waschen mit Obergrenze.
- **4–5 NPC:** Reaktionen je Typ wie GTA (fliehen, gaffen, Polizei rufen, einmischen), Zeugen im Umkreis mit Sicht; Benannte merken sich den Spieler einfach (mag / mag nicht, letzter Vorfall); Gerüchte als Zahl je Viertel; Ansprechen, Bedrohen, Bestechen als einfache Wahl.
- **6–7 Polizei:** Stufen und Ablauf wie GTA, aber mit der Entscheidung „Zeuge muss melden“; Suche am letzten Ort; loswerden über Sicht und Warten, Lackierer, Kleidung, Versteck, Uniform; Festnahme mit Kaution.
- **8–9 ÖPNV:** wenige Linien mit festem Takt (Vorbild nur grob), Taxi wie in GTA (winken, mitfahren, vorspulen, zahlen), Kontrolleur als gelegentliche Kontrolle.
- **Was schon steht (Geld, Wirtschaft I) bleibt so** – Antwort des Projektinhabers (25.11.2026, 13:48): „So lassen“. Es läuft als unsichtbarer Hintergrund weiter; nachgerüstet wird daran nichts, alles Weitere wird schlanker gebaut.

### Wahlen Lauf 3 – Paket 2b Lieferwagen (25.11.2026, 15:21–; Bauzettel `bauzettel-lieferwagen-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Der Wagen ist nur das Bild zur Lieferung:** Der Kern Wirtschaft liefert weiter um die Lieferzeit, mit oder ohne Wagen; der Wagen liest nur. Grund: „So lassen“ (13:48) und eine Wahrheit. Quelle: verbindungen.md 1 („Lieferwagen … fahren feste Stücke und werden danach normaler Verkehr“).
- **Szene nur bis 200 m vom Spieler;** fern bleibt die Lieferung eine Zahl. Grund: Nachtrag 13:46 („nur ein Lieferwagen in der Nähe des Spielers“). Quelle: Blase räumt ab 260 m ab.
- **Erscheinen 30 Spielminuten vor der Lieferzeit, außer Sicht 110–230 m, kürzester Weg bis 300 m;** Entladen bis 15 Spielminuten nach der Lieferzeit (bzw. Ankunft); dann ausparken und normaler Verkehr. Quelle: Messung (Median 24 Spielminuten Anfahrt), Seattle-Studie 2019 (60 % der Lieferwagen stehen höchstens 15 min).
- **Lkw 7,5 m für Kaufhalle, Supermarkt, Discounter, Getränke, Getränkemarkt, Baumarkt (zwei Bordsteinplätze), sonst Transporter 5,2 m (ein Platz).** Quelle: Seattle-Studie (Koffer-Lkw 30 %, Transporter rund 29 %), Platzabstand der Karte 5,4–5,6 m.
- **Nur am Bordstein, nie in zweiter Reihe;** kein Platz bis 60 m → kein Wagen. Grund: F22 (nichts auf eine Spur, die der Verkehr nicht kennt). In echt hält rund 41 % des Lieferverkehrs an nicht erlaubten Stellen (Seattle) – Frage an den Projektinhaber im Schlussbericht (Ladezonen oder zweite Reihe?).
- **Lkw nur an Straßen ohne Bordsteinplatz in den letzten 12 m vor der Kreuzung,** alle Wagen nicht in den ersten/letzten 10 m. Grund: gemessen – beim Abbiegen streift das Heck Geparkte (Befund Verkehr); StVO § 12 (Halteverbot bis 5 m vor Kreuzungen). Folge: drei Supermärkte ohne Lkw.
- **Fahrender Szenen-Wagen ist vor dem Aufräumen der Blase geschützt** (sein „steht“ bleibt 0); Festhängen erkennt der Verkehr weiter. Grund: gemessen, 6 von 27 Wagen verschwanden an roten Ampeln. Kein Eingriff in `verkehr.js` (Hauptspieldatei bleibt byte-gleich baubar).

### Wahlen Lauf 4 – Paket 3 Wirtschaft II / Betriebe (25.11.2026, 18:21–; Bauzettel `bauzettel-betriebe-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern auf Wirtschaft I** (`src/k3/betriebe.js`), `wirtschaft.js` unverändert: Hülle um jede Spielminute, Schließen über die Felder des Ladens. Grund: „So lassen“ (13:48). Quelle: Verbindungsplan im Bauzettel.
- **Pleite nach 14 Spieltagen in Folge in Not**, Leerstand 14 Tage (je weitere Pleite desselben Ladens doppelt, bis 112), Nachmieter gleicher Art mit einem Platz weniger, alte Angestellte wieder. Grund: gemessen ohne Spieler 1,6 % Pleiten je Monat im Schnitt (6 Monate); ohne „kleiner“ ging ein Laden, der sich nie trägt, alle 2 Monate pleite. Quelle: Thüringen 1995 (≈ 3 % Gewerbeabmeldungen je Monat als obere Grenze).
- **Überfall = Geld am Tresen**, nicht das ganze Geschäftsgeld: Tagesumsatz × vergangener Anteil der Öffnungszeit, höchstens 5 000 DM; 7 s echt dabeibleiben; danach 7 Tage ein Viertel. Grund: „leert die Kasse“ als Ladenkasse gelesen; Tankstelle mittags rund 1 750 DM ≈ Berliner Zeitung 1995 (≈ 2 300 DM je Überfall). Nicht Bank, Post, Gewerbe (Heist später).
- **Schutzgeld 250 / 500 / 1 000 DM je Woche** nach Größe, montags fällig, sammelt bis 4 Wochen, abholen zu Öffnungszeiten; nur Einzelläden (keine Ketten, keine Filialen). Quelle: taz 1999 (1 000 Mark im Monat für einen Imbisswagen).
- **Filiale = gleicher Name bei mindestens 3 Läden** (Bäckerei-Kette): nicht kaufbar, kein Schutzgeld. Quelle: `immobilien.md` 1 („also auch nicht die Bäckerei-Kette“); die Daten selbst bleiben (Wirtschaft I).
- **Kaufpreis 2 Jahresgewinne (mindestens 3 Monate Fixkosten), nur sauberes Geld** aus Bargeld und Konto; der Vorbesitzer nimmt Kaufpreis und Kasse über der Rücklage mit (bleibt in der Stadt). Grund: zweiter Prüfer – mit Schwarzgeld umginge der Kauf die Waschgrenze; passt zu „Erst arbeiten, dann kaufen“ (`immobilien.md` 3) und zur Entscheidung „sauberes Geld für Konto, Wohnung, Auto“.
- **Einnahmen:** alles über 2 Monaten Fixkosten wandert in das Einnahmen-Fach (sauber), abholen vor Ort. Quelle: `immobilien.md` 1 („Geld wird abgeholt“).
- **Waschen:** Schwarzgeld ins Wasch-Fach; je Tag höchstens die Hälfte des Vortagsumsatzes wird sauber, 15 % Umsatzsteuer gehen ab. Geht der Betrieb pleite, kommt Ungewaschenes schwarz zurück.
- **Raub und Erpressung machen Geld schwarz:** neue Buchung `buche_schwarz` im Geld-Kern (Bilanz `verschmutzt`); Prüfung Geld weiter 17/17.

### Wahlen Lauf 5 – Paket 4 NPC I (25.11.2026, 21:21–; Bauzettel `bauzettel-npc-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Auf den Läufern von `fuss.js`, ohne die Datei zu ändern** (`src/k3/npc.js` setzt nur Tempo und Richtung und hängt sich an der Instanz ein). Grund: Hauptspieldatei bleibt byte-gleich baubar; Benannte sichtbar erst mit Paket 5. Quelle: Plan Abschnitt 4 („Fundament, `fuss.js`“).
- **Wahrnehmung:** sehen bis zur Sichtweite der Ereignisart, ±100° um die Gehrichtung, keine Hauswand dazwischen (Grundrisse aus `haeuser.json`), nachts × 0,6; hören durch Wände halb so weit. Quelle: verbindungen.md 4 („Reaktion auf etwas, das die Figur nicht wahrnehmen konnte (Wand dazwischen, zu weit)“); Zahlen **A**.
- **Typ = Angst, Jähzorn, Gesetzestreue** nach GTA Vice City `pedstats.dat`, je Gruppe der Belegung (San Andreas) zugeordnet, ±15 Streuung; Alter aus den Benannten, alte Leute ängstlicher und mischen sich nie ein. Quelle: re3-studie.md 7.2 (GTA 3: „Angst, Jähzorn, Gesetzestreue je Figur“), grandtheftwiki (pedstats.dat VC, gelesen 25.11.).
- **Reaktionen:** ignorieren, schauen, gaffen, fliehen, Polizei rufen (wird Zeuge, der melden will – das Melden selbst ist Paket 6), einmischen (hingehen bis 5 m und stehen – Platzhalter ohne Kampf); Gewichte nach GTA 3 („ängstlich und gesetzestreu → fliehen oder melden; jähzornig → angreifen“).
- **Streit:** in rund 9 von 10 Streits mit mindestens 3 Zuschauern mischt sich einer ein (gemessen 88–89 %). Quelle: Philpot u. a. 2019 (91 % der Konflikte, CCTV aus Amsterdam, Lancaster, Kapstadt); die Bedingung „mindestens 3 Sehende“ ist **A**.
- **Ausweichen vor dem Auto des Spielers:** Schritt zur Seite (bis 1 m neben der Gehweglinie) mit höchstem Rang, nur wenn der Wagen in höchstens 1,5 s auf 2,5 m herankommt und der Läufer ihn sieht oder hört. Quelle: re3-studie.md 7.2 („Schritt zur Seite oder Hechtsprung vor Autos“).
- **Fliehen in offene Läden** (Haus mit Laden, nicht das Haus des Überfalls), nie in Wohnhaustüren. Grund: zweiter Prüfer (Wohnhaustüren 1996 meist abgeschlossen); Anteil 40 % **A**.
- **Panik** gibt jeder Fliehende einmal weiter (nur bei Ereignissen ab Schwere 2); wer vor Panik flieht, gibt sie nicht weiter. Quelle: San Andreas „panische Person gesehen“ (re3-studie.md 12); verbindungen.md 4 (keine Kettenreaktion ohne Ende).
- **Zeugenliste je Verbrechen** (sah/hörte, Abstand, Beschreibung nur wer sah und höchstens 25 m entfernt war), hält einen Spieltag. Grund: Paket 6 (Melden) und 5 (Beförderung) brauchen sie.
- **Probe:** Ereignisse „Streit“ und „Gefahr“ (Platzhalter für Schuss/Explosion) über das Entwickler-Menü; Kästchen über den Köpfen als Platzhalter-Anzeige.

### Wahlen Lauf 6 – Paket 5 NPC II (26.11.2026, 00:19–; Bauzettel `bauzettel-npc2-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern auf NPC I** (`src/k3/npc2.js`); `fuss.js` und `leute.js` unverändert, `npc.js` bekommt zwei Ereignisarten (`bedrohung`, `raub_passant`), „das Opfer ist kein Zeuge“ und die Frage „schweigt er?“. Grund: eine Wahrheit (Profil, Zeugen, Reaktionen bleiben in NPC I). Quelle: Plan Abschnitt 4 („Hängt ab von 4“).
- **Beförderung:** Wohnung in einem Hintergrund-Haus bis 300 m von der Begegnung (nach Bewohnern gewichtet), Arbeit, Kneipe und Tagesplan von einem Vorbild aus demselben Viertel (Schicht, Altersklasse), Plan ab dem nächsten Spieltag; höchstens 3 000. Grund: „Wohnung, Arbeit und Tagesplan aus den Zahlen seines Hauses“ (Nachtrag 11:21) ohne neue Tabellen (Nachtrag 13:46).
- **Erinnerung als eine Zahl** (`mag` −100 bis 100, halbiert sich in 7 Spieltagen) und letzter Vorfall; nur wer dich erkennen kann (sah, bis 25 m), mag dich nach einer Tat weniger. Quelle: Nachtrag 13:46 („mag / mag nicht, letzter Vorfall“), RDR 2 (vorbilder.md), „wenig sperren“ (bevoelkerung.md 8).
- **Freunde** = gleiche Arbeit, Kneipe, Wohnung (je Vierer, höchstens 9, beidseitig); sie erfahren es am nächsten Tag (halb), ein Freund in Sicht mischt sich ein. Quelle: San Andreas R28/R29.
- **Gerücht je Viertel** (die 19 Viertel aus `lage.json`): +2 × Schwere je Sehendem (höchstens 20 je Tat), am nächsten Tag von Benannten mit frischem Vorfall in die Viertel von Wohnung, Arbeit, Kneipe getragen (bis zur Hälfte des Ursprungs), halbiert sich in 7 Tagen; Namenlose kennen dich dann vom Hörensagen.
- **Ansprechen / Bedrohen / Geld her / Bestechen** am nächsten Läufer bis 3 m; Antworten als Platzhalter `[freundlich]`, `[knapp]`, `[abweisend]`; Eingeschüchterte schweigen 7, Bestochene 14 Spieltage (Paket 6 fragt `schweigt()`); Raub bringt 5–40 / 20–120 / 50–300 DM Schwarzgeld aus dem Haushalt (Benannte der Karte: aus ihrem Bargeld), danach ist die Tasche bis morgen leer.
- **Plaudern:** zwei Läufer bis 2 m bleiben 8–20 s stehen (Freunde mit 0,5, Fremde mit 0,01 je Prüfung, gemessen: 3,7 % der Läufer plaudern am Markt).
- **Benannte sichtbar** nur, wenn ihr Plan sie zu Fuß, draußen (Grün) oder beim Treffen hat – drinnen nennt sie der Zettel. Gemessen: 10 Auftritte in 2 Spielstunden am belebtesten Grün; in der übrigen Stadt sind sie selten (3 % der Einwohner).

### Wahlen Lauf 7 – Paket 6 Polizei I (26.11.2026, 03:18–; Bauzettel `bauzettel-polizei-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern auf NPC I und den Läufern** (`src/k3/polizei.js`); `fuss.js`, `npc.js`, `npc2.js` unverändert (Haken an der Instanz, Ereignis `zeuge_will_melden`, `schweigt`). Grund: eine Wahrheit; Pakete 4/5 bleiben geprüft. Quelle: Plan Abschnitt 4.
- **Orte:** 162 Telefonzellen auf dem Gehwegnetz (eine je 510 Einwohner, gierig nach Bewohnern im Umkreis 150 m, dazu Post und Markt), eine Wache (Haus am Ort „Wache“ der Karte). Quelle: Statista 4415 („Mitte der 90er … mehr als 160.000 öffentliche Telefone“); eine Wache **A** (Frage im Schlussbericht).
- **Melden:** Der Melder geht zu Fuß (mindestens 1,8 m/s) zur nächsten Zelle oder Wache, telefoniert 2 Spielminuten; außer Sicht rechnet der Kern den Rest als Zahl; trifft er unterwegs eine Streife (bis 30 m), meldet er dort. Ein überfallener Laden ruft nach 3 Spielminuten selbst an (nicht, solange der Spieler bis 8 m davor steht); Schutzgeld meldet niemand. Quelle: Entscheidung 25.11. („Zeuge muss melden gehen“), `npc-system.md` 3.4.
- **Verhindern:** Einschüchtern/Bestechen (NPC II) bricht jede Meldung ab; Aufhalten = Spieler bis 3 m (15 Spielminuten am Stück → gibt für heute auf). Quelle: Entscheidung 25.11.
- **Fahndung wie GTA 3:** Punkte je Tat einmal (Schwere, von der Polizei gesehen × 2), Stufen ab 1/6/12, Sichtung +1 nach einer Lücke; Stufe 1 eine Streife, 2 drei Streifen + zwei Sperren, 3 dazu SEK (steht am letzten Ort bereit). Quelle: re3-studie.md 8 (R12, R13), Entscheidung „Streife → mehrere Streifen mit Sperren → SEK, kein Panzer“.
- **Polizei kennt nur Gemeldetes und Gesehenes:** letzter Ort aus Meldung oder Sichtung; Suche im wachsenden Umkreis (40 m + 1 m je echter Sekunde, bis 400 m); erkennt den Spieler bis 40 m (nachts 24 m) ohne Wand nur nach der Beschreibung (Kleidung zur Tatzeit oder Auto). Ende 20/40/60 Spielminuten ohne Neues (ab Meldung bzw. Ankunft). Quelle: Entscheidung 11.11. und 25.11.; Zahlen **A**.
- **4 Funkstreifen**, Einsatz mit 1,2 × Straßentempo (höchstens 17 m/s), Ausrücken 1 Spielminute; gemessen: Eintreffzeit Median 22,8 Spielminuten (Bochum 2014: 15:20 min ab Alarmierung). Polizei als **Marken auf dem Spurnetz**, nicht als Autos im Verkehr (`verkehr.js` unverändert; Frage im Schlussbericht).
- **Verworfen nach Vorschlag:** Polizei je Schicht des Viertels (`erfahrungen.md` 5, alte Idee) – Grund: „nicht so deep“ (13:46).

### Wahlen Lauf 8 – Paket 7 Polizei II (26.11.2026, 06:18–; Bauzettel `bauzettel-polizei2-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern auf Polizei I** (`src/k3/polizei2.js`); `polizei.js` unverändert (Polizei II ersetzt an der Instanz `merkmale()`, umhüllt `sicht()` und `einsatz()`). Grund: eine Wahrheit, Paket 6 bleibt geprüft. Quelle: Plan Abschnitt 4 („Hängt ab von 1, 6“).
- **Die Merkmale gehören Polizei II:** Kleidung zu Fuß, Auto (`Nummer/Farbe`) im Auto – im Auto sieht man nur das Auto. Die Beschreibung ist das zuletzt Gesehene; wer dich erkennt, ergänzt, was er sieht (Blickkontakt hält 0,5 echte Sekunden, z. B. beim Aussteigen). Grund: sonst hilft der Lackierer nie (die Kleidung passt weiter).
- **Loswerden nur unerkannt:** Kleidung kaufen (139 DM, Kleidungsläden der Karte, offen) oder im Unterschlupf umziehen, Auto wechseln, Lackierer (Werkstätten der Karte, 1 800 DM, 30 Spielminuten), Unterschlupf (zwei Platzhalter-Wohnungen am Markt und am Geld-Versteck V1). Erkennt dich dabei eine Einheit, kennt sie die neue Kleidung bzw. die Tür („verbrannt“: Festnahme an der Tür). Quelle: Entscheidung 25.11. („Beschreibung ändern; Lackierer; Untertauchen“), `preise.json` (`jacke`, `lack`), re3-studie.md 9 (Lackierer).
- **Uniform nur an der Wache**, nur ohne Fahndung; gesehen genommen = Tat vor den Augen der Polizei; enttarnt nach 20 echten Sekunden bis 10 m (§ 132a StGB). Waschsalons verworfen (zweiter Prüfer: keine Dienstuniformen dort), eine Wäscherei hat die Karte nicht. Quelle: Lücke „Wäscherei oder Wache“.
- **Zugriff und Festnahme wie GTA:** eine Streife, die dich erkennt, fährt heran (schnellster Punkt bis 7 m neben dir, wendet bis 40 m), die Beamten steigen aus und laufen 3 m/s bis 30 m; 3 echte Sekunden bis 8 m (SEK 15 m), zu Fuß oder im stehenden Auto → Festnahme. Grund: gemessen am Markt (Gehweg 9 m von der Spur) – ohne Aussteigen nie festzunehmen. Quelle: re3-studie.md 8.
- **Festnahme:** Waffen, Ware (Platzhalter-Inventar) und Uniform eingezogen, Bargeld bleibt; Fahndung zu Ende, alle bisherigen Taten erledigt, Melder abgebrochen; Gewahrsam an der Wache. **Kaution 500 / 2 000 / 5 000 DM nach Stufe, nur bar** (verfällt – Platzhalter), oder **bis morgen sitzen**: frei um 8 Uhr, frühestens 2 Spielstunden danach. Quelle: Entscheidung 25.11. („Wache, Kaution oder bis morgen sitzen, Waffen und Ware eingezogen“), `preise.json` (`kaution`, `strafe`), § 128 StPO (Titel).
- **Probe:** Entwickler-Menü „Polizei II (Probe)“, Zettel links, fünf Sprungpunkte „Test: Polizei II – …“; in Gewahrsam hält die Probe die Figur an der Wache fest.

### Wahlen Lauf 9 – Paket 8 ÖPNV I (26.11.2026, 09:29–; Bauzettel `bauzettel-oepnv-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern auf Verkehr und Geld** (`src/k3/oepnv.js`); `verkehr.js`, `geld.js`, Motor unverändert. Fern ist ein Bus seine Lage im Fahrplan plus Verspätung; nah (110–255 m, außer Sicht) ist er ein 12-m-Auto im Verkehr mit Auftrag „nächster Halt“ (wie der Lieferwagen). Grund: GTA 2 („den Bus gibt es nur, wenn eine Haltestelle im Bild ist“), F22 (nichts auf der Spur, das der Verkehr nicht kennt). Quelle: verbindungen.md 1.
- **Drei Buslinien** (Nummern Platzhalter): L1 Fischhafen West – Meile – Markt (am Wall) – Ostvorstadt; L2 Platte West – Nordvorstadt – Bahnhof – Tor des Werks; L3 Platte Ost – Gewerbe am Güterbahnhof – Bahngelände – Bahnhof; 26 Halte rund alle 350–600 m Fahrweg, beide Richtungen, Wende um einen Block. Vorbild grob: Stralsund 1996 11 Linien, 187 Halte (Stat. Jahrbuch 2018, Tab. 5.3) – bewusst weniger („wenige Linien“, 13:46); Haltabstand ≈ 350 m (Sonnleitner 2014 nach van Nes 2000). Straßenbahn auf der Magistrale (Karte: Feld `tram`) kommt mit Paket 9.
- **Kein Bus durch die Altstadt:** dort gibt es nur Gassen; der Halt „Markt“ liegt am Wallring (rund 320 m vom Markt). Busse fahren nur Haupt- und Sammelstraßen und halten in der rechten Spur (Hauptstraßen haben keine Bordsteinplätze; der Verkehr dahinter wartet – es gibt kein Überholen).
- **Takt 60 Spielminuten = 2 echte Minuten**, Betrieb 5:00–22:59 nach der Uhr an jedem Halt (eine Runde dauert 5–7 Spielstunden, weil die Zeit 30-mal schneller läuft als die Wege); L2/L3 um 20/40 Spielminuten versetzt. Grund: Wartezeit im Mittel 1 echte Minute (GTA-Gefühl). In echt fuhren Stadtbusse 1996 eher alle 15–30 Minuten – Frage im Schlussbericht.
- **Fahrplan aus den Weglängen:** Weg ÷ (0,7 × Straßentempo), Halt 8 echte s, Wende 20 echte s, Rest bis zum Vielfachen des Takts als Reserve in der Fahrzeit. Faktor 0,7 **gemessen** (Median der Verspätung bei Abfahrt 0 s, 79 % bis 10 echte s; mit 0,8: 6 s, 69 %).
- **Parkverbot, wo der Bus fährt und hält:** Ecken, um die er abbiegt (15 m), Kurven, in denen sein Kasten Plätze schneidet, Halt ± 15 m (StVO § 12 Abs. 3 Nr. 4) – 159 von 6 972 Bordsteinplätzen. Grund: gemessen, sonst streift der 12-m-Kasten Geparkte.
- **Fahrschein 3,20 DM** (`preise.json`, BVG 1993) am Automaten an Endhalten, Markt und Bahnhof (bis 3 m am Schild), schwarz zuerst, an die Kasse `kasse:oepnv` (bleibt in der Stadt), gilt für eine Fahrt; Kauf beim Fahrer, Entwerten, Kontrolleure, Schwarzfahren mit 60 DM: Paket 9.
- **Probe:** Bus = Kasten des Motors mit gelbem Dachstreifen, Haltestelle = gelb-grüne Säule, Zettel am Halt, Entwickler-Menü „ÖPNV (Probe)“ (Fahrschein, nächster Bus hierher), Sprungpunkte „Test: Bus – …“.

### Wahlen Lauf 10 – Paket 9a Mitfahren (26.11.2026, 12:23–; Bauzettel `bauzettel-mitfahren-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Paket 9 geteilt:** 9a Mitfahren im Bus (dieser Lauf), 9b Taxi und Straßenbahn auf demselben Mitfahren-Kern (nächster Lauf). Grund: „lieber ein Paket fertig und geprüft als viel und halb“; Paket 9 ist das größte. Quelle: Auftrag der Läufe, Punkt 7.
- **Eigener Kern auf ÖPNV I** (`src/k3/mitfahren.js`), `oepnv.js` unverändert: der Bus bleibt dessen Auto im Verkehr, der Kern setzt nur den Spieler auf ihn; beim Vorspulen nimmt er den Bus wie ÖPNV I aus dem Verkehr und lässt ihn am Ziel stehend wieder einsetzen. Grund: eine Wahrheit; F22.
- **Einsteigen** bis 4 m am Schild, nur zu Fuß, nur wenn der Bus dort steht und noch vor 23 Uhr abfährt; **Aussteigen** nur am Halt, 1,5 m neben dem Schild. Quelle: erfahrungen.md 4 („man wartet, steigt ein und wieder aus“), verbindungen.md 5.3.
- **Fahrschein:** ein Schein aus dem Portemonnaie wird beim Einsteigen entwertet; ohne Schein Kauf beim Fahrer zum selben Preis (3,20 DM); gilt eine Fahrt (kein Umsteigen). Quelle: Entscheidung 25.11. („Schein am Automaten oder beim Fahrer“), preise.json.
- **Echt mitfahren:** Spieler = Körpermitte des Busses, jede Runde; an Endstation und nach Betriebsschluss muss man raus. **Vorspulen** bis zu einem Halt bis zur nächsten Endstation: Uhr springt auf die Ankunft laut Fahrplan plus Verspätung, Verkehr wird geräumt wie bei einem Sprung, man steigt dort aus; **nur ohne Fahndung** (erfahrungen.md 4: „mit Fahndung keine Fahrt“ – hier nur fürs Vorspulen gelesen; Einsteigen geht auch mit Fahndung).
- **Kontrolleure** bei jeder Abfahrt mit 4 % (auch für jeden übersprungenen Abschnitt beim Vorspulen): schwarz 60 DM bar (schwarz zuerst), danach gilt die Fahrt als bezahlt; ohne Geld Personalien (Forderung 60 DM als Zahl, Folgen später) und am nächsten Halt raus. Grund: Schwarzfahren über eine mittlere Fahrt (3 Abschnitte) kostet so im Mittel rund das Doppelte des Fahrscheins – lohnt sich nicht, kurze Strecken knapp schon. Quelle: 60 DM seit 30.07.1989 (BT-Drs. 13/490), Schwarzfahrer-Anteil Berlin 1993 rund 5 % (taz 30.04.1993); die 4 % selbst sind eine Spielzahl.
- **Probe:** Entwickler-Menü „Mitfahren (Probe)“, Zettel rechts, die Figur steht im Bus-Kasten; zwei Sprungpunkte „Test: Mitfahren – …“.

### Wahlen Lauf 11 – Paket 9b Taxi (26.11.2026, 15:23–; Bauzettel `bauzettel-taxi-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Paket 9b noch einmal geteilt:** 9b Taxi (dieser Lauf), 9c Straßenbahn (nächster Lauf). Grund: „lieber ein Paket fertig und geprüft als viel und halb“. Quelle: Auftrag der Läufe, Punkt 7.
- **Eigener Kern auf dem Verkehr** (`src/k3/taxi.js`), nicht auf `mitfahren.js`: das Taxi ist ein Auto der Klasse `taxi` im Verkehr mit Auftrag „halte an diesem Bordsteinplatz“ (wie Lieferwagen und Bus); `verkehr.js`, `mitfahren.js`, `oepnv.js`, `geld.js` unverändert. Grund: der Bus-Kern hängt am Fahrplan, das Taxi hat keinen; eine Wahrheit (F22). Quelle: re3-studie.md R10 (Auftrag je Auto), verbindungen.md 1.
- **Frei oder besetzt:** 60 % der Taxis im Verkehr sind frei (Dachschild als Platzhalter). Quelle: erfahrungen.md 4 („Etwa 38 % … müssen frei sein, sonst kommt nie eins“) als Untergrenze; 60 % **A**.
- **Winken:** freies Taxi in Sicht bis 120 m Luftlinie, Fahrweg bis 400 m, hält am nächsten freien Bordsteinplatz bis 40 m (nicht an Kreuzungen); Wahl nach Fahrstrecke. **Anruf** an der Telefonzelle (Zellen aus Polizei I): Taxi kommt außer Sicht in 110–230 m in den Verkehr; Zellen ohne Bordsteinplatz bis 40 m (33 von 162) rufen vergeblich. **Stände** am Bahnhof und am Markt (je zwei Plätze neben dem Halt, für andere gesperrt); Nachrücken nach 5 Spielminuten, ungesehen. Quelle: Entscheidung 25.11. („winken, Taxistand, Anruf aus der Telefonzelle“).
- **Halten nur am Bordsteinplatz, nie in zweiter Reihe** – Spielregel wie beim Lieferwagen (F22); Frage im Schlussbericht.
- **Ziele:** die 19 Viertel (Platz nächst der Mitte, im Viertel) und die beiden Stände. Quelle: erfahrungen.md 4 („jedes Viertel“); die übrigen Ziele des alten Spiels später.
- **Tarif** aus `preise.json` (3,00 DM + 1,93 DM/km, nachts 2,10 DM/km), Taxameter je volle Teilstrecke abgerundet, Nachttarif 22–6 Uhr nach der Abfahrtszeit; Belege für 1996 im Netz nicht gefunden. Bar, Schwarzgeld zuerst, an `kasse:taxi`. Losfahren nur mit dem Grundpreis in der Tasche; reicht es am Ende nicht, bleibt die Forderung offen (Zahl).
- **Echt mitfahren und Vorspulen** wie beim Bus (Spieler = Mitte des Taxis; Vorspulen nur ohne Fahndung, Fahrzeit = Weg ÷ (0,7 × Straßentempo)). **Aussteigen unterwegs** nur langsamer als 1 m/s in der Spur am Bordstein, man zahlt den Zähler. Quelle: erfahrungen.md 4 („wer früher aussteigt, zahlt den Anteil“).
- **Ab Fahndungsstufe 2 hält kein Taxi** (winken, Anruf, Stand). Quelle: erfahrungen.md 4 („Ab 2 Sternen hält keiner“).
- **Probe:** Entwickler-Menü „Taxi (Probe)“, Zettel rechts, stehende Taxis als helle Kästen mit Dachschild; drei Sprungpunkte „Test: Taxi – …“.

### Wahlen Lauf 12 – Paket 9c Straßenbahn (26.11.2026, 18:26–; Bauzettel `bauzettel-strassenbahn-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Eigener Kern, der den Bus-Kern erbt** (`src/k3/strassenbahn.js`: `class Strassenbahn extends Oepnv`), `oepnv.js` und `mitfahren.js` unverändert; Mitfahren über eine zweite Instanz von `mitfahren.js`. Grund: eine Wahrheit für fern/nah, Halten, Verspätung, Fahrschein. Quelle: Plan Abschnitt 4 („Hängt ab von 8“), Lauf 10 (Mitfahren-Kern).
- **Linie T1 nur auf dem Gleis der Karte:** Nordtor (Wallring) – Bahnhof – Nordvorstadt – Plattenstraße – Endstelle („Endstelle und Kaufhalle“), 968 m je Richtung, innere Spur (straßenbündig, Autos fahren auf dem Gleis), nur gerade Bögen innen → innen; die Magistrale nördlich der Endstelle (zum Kartenrand) gehört nicht dazu. Quelle: `lage.json` („mit Straßenbahn bis zur Endstelle; weiter als Landstraße nach Norden“), Feld `tram`.
- **Endstellen ohne Schleife: Zweirichtungswagen mit Gleiswechsel** (Sprung 4,76 m zur Seite, Platzhalter), weil die Karte keine Wendeschleife hat und eine Runde über andere Straßen 833–1 738 m wäre. Der KT4D (Vorbild 18,1 m) war ein Einrichtungswagen; in der DDR waren Wendeschleifen üblich – Frage im Schlussbericht (Schleife in der Karte?).
- **Takt 30 Spielminuten** (= 1 echte Minute, doppelt so dicht wie der Bus), 5–23 Uhr, Halt 8 s, Wende 20 s, Gleiswechsel 4 s (wie der Bus, Wende und Betriebszeit ohne Quelle). Echte Takte 1996 nicht gefunden (heute Plauen 15/30, Frankfurt (Oder) 20/30 Minuten).
- **Fahrscheine gemeinsam mit dem Bus** (ein Verkehrsbetrieb, ein Zähler), Automaten an Nordtor, Bahnhof, Endstelle; „beim Fahrer“ = Kauf im Wagen zum selben Preis; Kontrolleure 4 %, 60 DM wie im Bus.
- **Nach 23 Uhr** bleibt eine Bahn an der Endstelle stehen und rückt ungesehen ein, statt leer zurückzufahren.
- **Nicht gebaut** (Frage): Schrittgeschwindigkeit der Autos rechts neben der haltenden Bahn (StVO § 20 Abs. 2), Vorrang der Bahn an Ampeln, Gleise als Bild.

### Wahlen Lauf 13 – Paket 10a Gesamtwelt (26.11.2026, 21:21–; Bauzettel `bauzettel-gesamt-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Paket 10 geteilt:** 10a Gesamtwelt und Messen (dieser Lauf), 10b Feinabstimmung an den gemessenen Größen, 10c Schlussbericht. Grund: „lieber ein Paket fertig und geprüft als viel und halb“. Quelle: Auftrag der Läufe, Punkt 7.
- **Ein Zusammenbau für Node und Seite:** `src/k3/gesamt.js` baut alle Kerne in der Reihenfolge und mit den Verknüpfungen der Probe-Spieldatei; die Prüfung liest das Objekt `D` aus der Probe-Spieldatei und vergleicht die Reihenfolge mit `welt3.py` und den Probe-Dateien. Grund: F58 (dieselben Daten), eine Wahrheit. Quelle: verbindungen.md 2.
- **Messen liest nur** und hängt als letztes System an; mit und ohne Messen gleiche Prüfsumme. In der Probe: Zettel „Messwerte (Probe)“. Quelle: gamedesign-1125.md 1 („Feinabstimmung nur über Messgrößen“).
- **Warten am Halt gemessen ab 4 m am Schild, für Spieler, die hingehen;** nach einem Sprung an den Halt nur berichtet (der Sprung kann eine Bahn unsichtbar lassen, Befund G-3). Grund: so erlebt man es im Spiel. Quelle: Mitfahren R.ein_m (4 m).
- **Als Fahrgast keine Festnahme, solange Bus, Bahn oder Taxi fahren** (Befund G-2, `polizei2.js` Übergabe `fahrgast`); im stehenden Wagen schon. Quelle: re3-studie.md 8 (GTA: Festnahme im stehenden Wagen), Übertragung auf Fahrgäste **A**.
- **Bus und Bahn außer Sicht = Nase, Mitte und Heck außer Sicht** (Befund G-1, `oepnv.js`). Quelle: verbindungen.md 3 („entstehen, verschwinden … im Bild“).

### Wahlen Lauf 14 – Paket 10b Feinabstimmung, Teil 1 (27.11.2026, 00:25–; Bauzettel `bauzettel-feinabstimmung-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Hinter Autos warten statt unsichtbar vorbeifahren (Befund G-3):** Ein Bus oder eine Bahn, die fern laut Fahrplan in den Verkehr kommen dürfte (Band 110–255 m, außer Sicht), deren Platz aber besetzt ist, bleibt fern an der Stelle stehen – die Verspätung wächst um die vergangene Zeit; höchstens **60 echte s** am Stück (**A**, ein Takt der Bahn), danach fährt sie fern weiter. Grund: gemessen am Nordtor – die Bahn war nur 1,7 echte s „im Band außer Sicht“, in dieser Zeit war der Platz besetzt, danach im Blick bis zum Halt (108 s Warten). Quelle: verbindungen.md 2.12 („Jeder Wartezustand hat ein Ende“), 3 (nicht im Bild entstehen); Übergabe Fassung 13 („an der nächsten freien Stelle … einsetzen, mit Verspätung“) – gewählt ist dieselbe Stelle statt einer Stelle dahinter, weil die Lage im Fahrplan dann nie springt.
- **Im Blick wartet ein schon wartender Wagen weiter;** neu beginnt das Warten nur außer Sicht. Grund: gemessen – ein Bus, dessen Stelle in den Blick kam, fuhr sonst unsichtbar an den Halt neben dem Spieler.
- **Platz für den ganzen Wagen:** zusätzlich zu `platzFrei` des Verkehrs (Nase, gedacht für 4,5-m-Autos) kein Auto derselben Spur bis 8 m hinter dem Heck, keins aus den Bögen davor, wenn das Heck nah am Spuranfang liegt, kein Kasten in der Welt am Wagen. Grund: gemessen – eine 18-m-Bahn wurde 12,5 m vor einem stehenden Auto eingesetzt und stand mit dem Heck darin (F76). Quelle: Fehlerliste F74 („Eine Prüfung eines anderen Kerns nur übernehmen, wo ihr Zweck passt“).
- **Fahrende Busse und Bahnen sind vor dem Aufräumen der Blase geschützt** (ihr „steht“ bleibt 0, wie Lieferwagen und Taxi); Festhängen erkennt der Verkehr weiter (warten > 45 s). Grund: gemessen – die Blase räumte einen Bus im Stau 170 m vor dem Spieler nach 5 s ab, er fuhr danach unsichtbar am Wartenden vorbei; Warten am Markt 105–128 s → 3–18 s. Quelle: Wahl Lauf 3 (Lieferwagen), verkehr.md Regel 18.
- **Pleiten und Überfall-Schaden werden nicht verstellt** (Entscheidung fehlt, Frage G-4 und Betriebe (1)); gemessen und vorgelegt.

### Wahlen Lauf 15 – Paket 10b Feinabstimmung, Teil 2: Prüflücken (27.11.2026, 03:18–; Bauzettel `bauzettel-feinabstimmung2-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Keine neue Spielregel; Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Prüflücken erst prüfen, dann nur berichtigen, was die Prüfung zeigt** (Prüfung G12 mit neun Fällen vor jeder Änderung; Ausgangswert: zwei Fehler, sieben Lücken ohne Fehler). Grund: Plan Abschnitt 1 („Prüfung zuerst“), Übergabe Fassung 14. Quelle: Fehlerliste F27, F60, F73.
- **Messen ordnet jede Meldung ihrer Tat zu** (Nummer des Tat-Ereignisses aus `daten.tat`, bei Bestechung `'n'` + Nummer), Gedächtnis der letzten 20 000 Ereignisse (**A**). Grund: gemessen – mit zwei Überfällen nacheinander rechnete Messen die Meldung zur ersten Tat ab der zweiten (4,5 statt 8,5 Spielminuten). Quelle: `polizei.js` (`tat()`, `meldung()`), zweiter Prüfer Lauf 13.
- **Ein Bus steht am Endhalt 8 s ab seiner wirklichen Ankunft**, auch wenn er fern ankam und erst dort in den Verkehr kommt oder dort vom Verkehr genommen wird; der Puffer verkürzt nur die Wende. Grund: gemessen – ein 40 s verspäteter Bus fuhr sofort ab (0,4 s). Quelle: Wahl Lauf 9 („Halt 8 echte s“), zweiter Prüfer Lauf 14 (2.8) und Lauf 15.
- **Befund Leute II nicht berichtigt, vorgelegt:** ist die Zahl der Benannten voll (3 000), nimmt ein Zeuge Bestechungsgeld, schweigt aber nicht. Grund: `npc2.js` gehört zu Paket 5 (geprüft), die Lösung ist eine Spielregel (ablehnen oder als Namenloser schweigen) – Frage im Schlussbericht.

### Wahlen Lauf 16 – Paket 10c Schlussbericht (27.11.2026, 06:17–; Bericht `uebergabe-gamedesign.md` Fassung 16)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Kein Bau, keine neue Spielregel.
- **Bericht vorn, Einzelheiten als Anhang:** Abschnitte 1–10 sind der Schlussbericht (auch im Projekt als `claude/the-block-gamedesign-bericht.md`); alles aus Fassung 15 (Pakete in Kürze, Messwerte, Fragen im Wortlaut, Sprungpunkte, Regeln, Läufe) steht unverändert im Anhang A–F. Grund: CLAUDE.md 17 („Docs neu fassen statt anstückeln“), ohne dass gemessene Einzelheiten verloren gehen. Quelle: Plan Abschnitt 2, Punkt 6.
- **Fragen nach Gewicht geordnet und als Auswahl mit markiertem Vorschlag:** zuerst, was Spielgefühl oder Weiterbau betrifft (Pleiten, Überfall-Schaden, Polizei als Autos, Zeitmaß, Takte, Bestechung, Übernahme ins Hauptspiel), dann Karte und Generator, dann je System. Grund: Arbeitsregeln, Nachtrag 18.11. („Multiple Choice … Vorschlag zuerst und mit „(Vorschlag)“ markiert“). Die Vorschläge sind Vorschläge, nichts davon ist gebaut.
- **Stand am Ende frisch nachgemessen** statt aus der Übergabe abgeschrieben (alle `test/k3-*.cjs` ohne Gegenproben, Geld und Wirtschaft mit). Grund: CLAUDE.md 2 („Erst nachsehen, dann behaupten“). Dabei gefunden: F78 (flacher Klon) – keine Änderung am Kern.
- **Lauf 17 (09:18) nur die kleine Prüflücke „Spurwechsel beim Einsetzen“** (Prüfung mit Szene und Gegenprobe, nur berichtigen, was sie zeigt); ab 11 Uhr nur noch prüfen, dass der Bericht steht. Grund: Stopp-Regel (Abschnitt 2, Punkt 6), Übergabe Fassung 15 („Lauf 17 nur, was der Bericht als kleine Lücke nennt“).

### Wahlen Lauf 17 – Paket 10d Restlücke Spurwechsel beim Einsetzen (27.11.2026, 09:18–; Bauzettel `bauzettel-spurwechsel-gd.md`)
Alle: **entschieden nach Vorschlag, 25.–27.11., kippbar.** Keine neue Spielregel; Zahlen und Herkunft: Bauzettel Abschnitt 4.
- **Platz und Sicht gelten für die Spur, in die der Bus wirklich kommt** (Zielspur beim Spurwechsel vor dem nächsten Bogen, `oepnv.js` Hilfe `zielspur`). Grund: gemessen (Prüfung G12/P10, Ausgangswert) – bei einem Auto hinter dem Heck in der Zielspur fuhr der Bus fern unsichtbar weiter (Befund G-3 an 19 von 205 Spurstücken), bei einem Auto in der eigenen Spur wartete er, obwohl die Zielspur frei war. Quelle: Wahlen Lauf 14 („deren Platz aber besetzt ist, bleibt fern an der Stelle stehen“), `bauzettel-feinabstimmung-gd.md` 2.3.
- **Damit ersetzt:** die Beschreibung der Übergabe Fassung 16 („ist sie besetzt, wartet er nicht, sondern versucht es weiter“) – das war die Lücke, kein beschlossenes Verhalten. Frage im Bericht (5.3 Gesamtwelt).
- **Vergleichsstand `oepnv.js`** der Prüfungen Gesamt, Mitfahren, Straßenbahn, Taxi auf den Commit der Berichtigung (b0d6ad6) gesetzt – wie in Lauf 14 und 15. Grund: die Prüfung „unberührt“ soll ab hier gegen den berichtigten Stand messen.
- **Gegenproben-Stellen nachgeführt** (O3, O6 seit Lauf 15 nicht mehr gefunden; H04, H07, X02, O4 durch diese Berichtigung verschoben), Inhalt der Verfälschung gleich. Grund: Gegenproben ohne Stelle zählen nicht (F68).

## 4. Pakete in dieser Reihenfolge
| # | Paket | Kern | Hängt ab von |
|---|---|---|---|
| 1 | Geld | `src/k3/geld.js`: Bargeld, Konto, Verstecke, schwarz/sauber, Verlust; Anzeige kurz bei Änderung + Portemonnaie | – |
| 2 | Wirtschaft I | Waren, Lager, Kasse, Preise aus `preise.json`, Benannte kaufen (Lohn, Miete), Hintergrund-Kaufkraft je Haus, Schicht „wohlhabend“ (~5 %), Lkw-Lieferungen auf dem Spurnetz; Prüfung: Geld entsteht und vergeht nur an benannten Quellen, keine negative Kasse, 30 Spieltage stabil | 1 |
| 3 | Wirtschaft II | Pleite und Neueröffnung, Überfall-Folgen, Schutzgeld, eigene Betriebe, Waschen | 2 |
| 4 | NPC I | Ereignisse, Wahrnehmung (sehen, hören), Reaktionen je Typ, Zeugen | Fundament, `fuss.js` |
| 5 | NPC II | Beförderung Namenloser zu Benannten, Erinnerung der Benannten, Gerüchte, Beziehungen, Ansprechen / Bedrohen / Bestechen, Leute untereinander; Benannte sichtbar | 4 |
| 6 | Polizei I | Zeuge geht melden (Telefonzellen und Wache als Orte), Stufen, Streifen auf dem Spurnetz, Suche am letzten bekannten Ort, Beschreibung | 4 |
| 7 | Polizei II | Loswerden (Kleidung, Auto, Lackierer, Untertauchen, Uniform), Festnahme, Wache, Kaution | 1, 6 |
| 8 | ÖPNV I | Recherche Vorbild, Linienplan, Halte, Busse auf dem Spurnetz | 1 |
| 9 | ÖPNV II | Straßenbahn (Gleise, Halte), Taxi (winken, Stand, Telefonzelle), Fahrschein und Kontrolleure, Mitfahren mit Vorspulen | 8 |
| 10 | Feinabstimmung | Langläufe aller Systeme zusammen, Messgrößen abstimmen, Probe-Spieldatei, zweiter Prüfer, Schlussbericht | alle |
