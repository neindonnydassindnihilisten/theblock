# THE BLOCK – Schlussbericht der Gamedesign-Läufe (Übergabe Fassung 17, 27.11.2026, Lauf 17)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Auftrag der Läufe 2026-11-25-1056, dieser Lauf 2026-11-27-0918-gamedesign (Paket 10d, Beginn 09:18; der Schlussbericht selbst entstand in Lauf 16 und ist hier nur nachgeführt). Plan, Regeln und alle eigenen Wahlen: `docs/plan/gamedesign-1125.md` (Abschnitt 3, „Wahlen Lauf 1 … 17“, alle **kippbar**). Sperre: `docs/plan/auto-lauf.json`. Im claude.ai-Projekt „DER BLOCK“: dieser Bericht als `claude/the-block-gamedesign-bericht.md` (Abschnitte 1–10), die ganze Übergabe mit Anhang als `claude/the-block-uebergabe-gamedesign.md`.

**Auftrag (25.11., 10:56):** „… die nächsten zwei Tage komplett automatisch laufen lassen damit du das Game und einige Mechaniken entwerfen, testen und fine-tunen kannst“. **Maßstab (25.11., 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“.

## 1. Kurzfassung
- **17 Läufe in zwei Tagen** (25.11., 11:30 – 27.11., 10:xx), alle Pakete 1–10 aus dem Plan bearbeitet, dazu in Lauf 17 die letzte kleine Prüflücke (Bus wechselt beim Einsetzen die Spur, Abschnitt 4.4): Geld, Wirtschaft (Läden, Lieferwagen, Pleiten, Überfall, Schutzgeld, eigene Betriebe, Waschen), Leute (reagieren, merken sich dich, Gerüchte, ansprechen/bedrohen/bestechen), Polizei (Zeuge muss melden gehen, Stufen, Streifen, loswerden, Festnahme, Kaution), Bus, Mitfahren, Taxi, Straßenbahn, dann alles zusammen gemessen und nachgestellt.
- **13 neue Rechenkerne** in `src/k3/` (3 064 Zeilen), jeder mit Node-Test auf denselben Daten wie das Spiel, Gegenproben (absichtlich falsche Kerne müssen rot werden), Ladetest der Probe-Spieldatei und zweitem Prüfer (Ausnahme: Ladetest `k3-npc-welt` zuletzt einzeln belegt als „Fall leer“, Lauf 8).
- **Alles steckt in der Probe-Spieldatei** `dist/der-block-karte3-probe-gamedesign.html` (16,7 MB) mit Sprungpunkten „Test: …“. Die **Hauptspieldatei ist unverändert** (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich; `fahren.js`, `verkehr.js`, `fuss.js`, Motor nicht angefasst).
- **Alles Sichtbare ist Platzhalter:** Kästen, Säulen, Marken auf der Fahrbahn, Zettel, Entwickler-Menü. Namen, Sätze, Aussehen und Bedienung legst du fest.
- **Wichtigste offene Entscheidungen** (Abschnitt 5.1): Läden gehen zu oft pleite (57 Pleiten auf 305 Läden im Jahr), Überfälle schaden Läden kaum, Polizei fährt nur als Marke (nicht als Auto im Verkehr), und ob die Zeiten (Takt, Meldung, Festnahme) sich richtig anfühlen – das kannst nur du im Spiel prüfen.

## 2. Was gebaut wurde und was nicht
| Gebaut (Probe) | Nicht in diesen Läufen |
|---|---|
| Geld, Wirtschaft, Betriebe, Lieferwagen, Leute I/II, Polizei I/II, Bus, Mitfahren, Taxi, Straßenbahn, Zusammenbau und Messen | Jobs, Aufstieg, Kampf und Waffen (eigene Durchgänge später); Fahren (Fahren-Chat); Änderungen an Verkehr, Karte, Generator, Hauptspieldatei; Bilder, Namen, Sprüche, Design |

Geld kommt in der Probe nur aus Überfällen, Schutzgeld, eigenen Betrieben und dem Entwickler-Knopf „Geld dazu“ (es gibt noch keine Jobs).

## 3. Was steht
| Paket | Kern (`src/k3/`) | Prüfung am Ende (Node) | Gegenproben | Kurz |
|---|---|---|---|---|
| 1 Geld | `geld.js` | `k3-geld` 17/17 | 37 | Bargeld (geht verloren), Konto mit Automat, Verstecke; schwarz/sauber getrennt; jeder Pfennig in genau einem Topf; Anzeige blendet bei Änderung ein, sonst Portemonnaie (P) |
| 2 Wirtschaft I | `wirtschaft.js` | `k3-wirtschaft` 17/17 | 53 | Läden mit Lager und Kasse, Preise aus `preise.json`, Benannte und Hintergrund-Haushalte kaufen, Lohn, Miete im Monatstakt, rund 5 % Wohlhabende |
| 2b Lieferwagen | `lieferwagen.js` | `k3-lieferwagen` 10/10 | 23 | Transporter/Lkw nur nah am Spieler, steht zur Lieferzeit am Bordstein vor dem Laden |
| 3 Betriebe | `betriebe.js` | `k3-betriebe` 10/10 | 52 | Pleite und Neueröffnung, Überfall (Tresen, höchstens 5 000 DM), Schutzgeld, Laden kaufen (nur sauber), Einnahmen, Waschen |
| 4 Leute I | `npc.js` | `k3-npc` 10/10 | 40 | sehen/hören mit Wänden, Typ nach Angst/Jähzorn/Gesetz, fliehen, gaffen, Polizei rufen, einmischen, ausweichen vor deinem Auto, Zeugen |
| 5 Leute II | `npc2.js` | `k3-npc2` 10/10 | 56 | Namenlose werden Benannte, `mag` als eine Zahl, Freunde, Gerücht je Viertel, ansprechen/bedrohen/Geld her/bestechen, plaudern |
| 6 Polizei I | `polizei.js` | `k3-polizei` 10/10 | 73 | Zeuge geht zur Telefonzelle (162) oder Wache, aufhalten/einschüchtern verhindert es; Stufen 1–3, Streifen, Sperren, SEK; Suche am letzten bekannten Ort |
| 7 Polizei II | `polizei2.js` | `k3-polizei2` 10/10 | 89 (Stand Lauf 8, nach Lauf 13 nicht neu gelaufen) | Kleidung, Auto, Lackierer, Unterschlupf, Uniform; Zugriff, Festnahme, Kaution oder bis morgen sitzen |
| 8 Bus | `oepnv.js` | `k3-oepnv` 10/10 | 43 (frisch in Lauf 17, alle rot) | drei Linien, 26 Halte, Takt, fern Fahrplan / nah Bus im Verkehr, Fahrschein 3,20 DM |
| 9a Mitfahren | `mitfahren.js` | `k3-mitfahren` 10/10 | 50 | einsteigen, echt mitfahren, aussteigen, vorspulen, Kontrolleure, 60 DM |
| 9b Taxi | `taxi.js` | `k3-taxi` 10/10 | 69 | winken, Stand, Anruf aus der Zelle, mitfahren, vorspulen, Taxameter |
| 9c Straßenbahn | `strassenbahn.js` | `k3-strassenbahn` 10/10 | 29 | Linie T1 auf dem Gleis der Karte, Gleiswechsel an den Endstellen, gemeinsame Fahrscheine |
| 10a–d Gesamtwelt | `gesamt.js` | `k3-gesamt` **11/12** (G4 = Befund Verkehr) | 68 + 6 (Lauf 17) | alle Kerne in einer Welt, Messen (liest nur), Befunde G-1 bis G-3 behoben, Prüflücken geschlossen |

Stand der Prüfungen frisch nachgemessen in Lauf 16 (Abschnitt 4.3); was Lauf 17 geändert und neu gemessen hat: Abschnitt 4.4. Einzelheiten je Paket: Anhang A und die Bauzettel `docs/plan/bauzettel-<system>-gd.md`.

## 4. Gemessen
### 4.1 Die Messgrößen des Plans (Langläufe, Node)
| Größe | Gemessen | Vergleich / Quelle |
|---|---|---|
| Geld aus dem Nichts | **0** in allen Läufen (Bilanz jede echte Sekunde) | Regel „eine Wahrheit“ |
| Geld der Stadt | 48,2 → 51,0 Mio. DM in 12 Spielmonaten; in 4 Monaten je Monat höchstens 3,7 % Änderung | – |
| Pleiten | **57 Pleiten auf 305 Läden im Jahr** (18–19 %; je Monat 0 0 6 9 9 5 10 7 4 2 2 3), 36 Läden betroffen, 18 davon mehrfach; mit und ohne Spieler fast gleich (55) | echte Insolvenzen nach dem zweiten Prüfer aus Lauf 13 rund 1–2 % der Unternehmen im Jahr (selbst nicht nachgelesen) → Frage 5.1 (a) |
| Überfall-Beute | Kiosk mittags 841 DM, Tankstelle 1 752 DM, Supermarkt 5 000 DM (Obergrenze) | Berliner Zeitung 1995: rund 2 300 DM je Tankstellenüberfall |
| Tat → Meldung | Laden 3,0 Spielminuten, Zeugen 23,6, erste Streife 27,4 | Eintreffzeit Median 22,8 Spielminuten ≈ 46 echte s (Bochum 2014: 15:20 **echte** Minuten ab Alarmierung – Spielzeit läuft 30-mal schneller, nicht direkt vergleichbar) |
| Festnahme | 160 m weggehen und stehen bleiben: nach 31,3 Spielminuten (≈ 1 echte Minute) | Frage 5.1 (d) |
| Fahndungsdauer | 500 m mit 5 m/s geflohen: vorbei nach 46,7 Spielminuten | – |
| Warten am Halt (hingehen) | Bus am Markt 3–18 echte s, Bahn am Nordtor 5–56 s; gerufenes Taxi 44 / 55 s | vor Lauf 14: Bus 105–150 s (Langlauf; am Markt bis 128 s), Bahn bis 106–108 s |
| Leute | beim Überfall fliehen 46 %, rufen die Polizei 22 %, mischen sich ein 3 %; Streit mit ≥ 3 Zuschauern: in 89 % mischt sich einer ein | Philpot u. a. 2019: 91 % |
| Zusammenstöße | 0 in der Gesamtprüfung (11 Szenen, rund 63 000 Runden); Straßenbahn-Langlauf in Lauf 12/13: 1 in 8 Läufen (Befund Verkehr); seit Lauf 14 und frisch in Lauf 16 0 – Ursache nicht geprüft (Zufall oder neue Platzprüfung) | – |
| Rechenzeit | 0,2–0,5 ms je Runde für alle Systeme (Grenze 4 ms), am meisten Verkehr, dann Leute II | flüssig auf deinem Rechner: nicht geprüft (keine Grafikkarte hier) |

### 4.2 Befunde, die die Läufe gefunden und behoben haben (Auswahl)
- **G-1** Bus/Bahn erschienen mit dem Heck im Blick → ganzer Wagen muss außer Sicht sein.
- **G-2** Festnahme im fahrenden Bus → als Fahrgast nur im stehenden Wagen (neue Spielregel der Läufe, **A**, nicht entschieden – Frage 5.1 (h)).
- **G-3** Bahn/Bus hinter Autos fuhren unsichtbar vorbei → sie warten fern an der Stelle (höchstens einen halben Takt).
- Lauf 14: 18-m-Bahn stand mit dem Heck in einem Auto; die Blase räumte Busse im Stau ab → Platzprüfung für den ganzen Wagen, Schutz vor dem Aufräumen.
- Lauf 15: Messen rechnete Meldungen gegen die falsche Tat; ein verspäteter Bus fuhr am Endhalt sofort wieder ab → beide behoben.
- Neue Lehren in der Fehlerliste: **F65–F77** (`docs/plan/arbeitsregeln.md`).

### 4.3 Nachgemessen in Lauf 16 (27.11., 06:2x, Code von Lauf 15, nichts geändert)
Alle Node-Prüfungen frisch auf dem Stand von Lauf 15 (kein Kern geändert), dazu die Abnahme von Lauf 15 noch einmal ganz:

| Prüfung | Ergebnis | Zeit |
|---|---|---|
| `k3-geld` | 17/17, Gegenproben 37/37 rot | 7 s |
| `k3-wirtschaft` | 17/17, Gegenproben 53/53 rot | 444 s |
| `k3-lieferwagen`, `k3-npc`, `k3-npc2`, `k3-polizei2`, `k3-oepnv`, `k3-mitfahren`, `k3-taxi`, `k3-strassenbahn` | je 10/10 (ohne Gegenproben) | 5–39 s |
| `k3-betriebe`, `k3-polizei` | erst **9/10 bzw. Abbruch** – Ursache nicht der Kern, sondern der flache Klon (Vergleichs-Commits 3e4d052, 7382d66 fehlten, F78); nach `git fetch --deepen=60` je 10/10 | 23 s / – |
| `k3-gesamt` | 11/12 (G4 = Befund Verkehr), G10–G12 grün | in der Abnahme |
| Ladetest `k3-gesamt-welt` | ok (frisch gelaufen in der Abnahme von Lauf 15) | – |
| Hauptspieldatei, `fahren.js`, `verkehr.js`, `fuss.js` | unverändert gegenüber `claude/karte3` (`git diff`, kein Neubau; byte-gleicher Neubau zuletzt Lauf 15) | – |
| Gegenproben der Gesamtprüfung | 68/68 laut `art/karte3/gesamt-test.txt` (Lauf 15; nicht neu gelaufen) | – |

**Abnahme am Ende von Lauf 16** (`python3 tools/abnahme.py`, 27.11., 06:4x): 6 Anforderungen erfüllt, 1 offen (Quellen-Check bestätigen); **ein Fehler:** „Startbefehl … Quellen-Check `oepnv` nicht bestanden“ – dieselbe Ursache wie in 5.5, nicht umgangen. Alle übrigen Daueranforderungen grün (Lesenachweis 6 Docs, Okay-Sperre: keine Änderung an Code, Spieldatei, Kartendaten).

Nicht neu gelaufen: die übrigen Ladetests (`k3-*-welt`, Stand Lauf 13–15; `k3-npc-welt` zuletzt einzeln „Fall leer“, ein späteres Grün ist nicht belegt) und die Gegenproben der einzelnen Kerne (Stand je Paket; Polizei II: die 89 nach der Änderung in Lauf 13 nicht neu gelaufen; ÖPNV I: die 43 nach den Änderungen in Lauf 15 nicht neu gelaufen, nur die 68 der Gesamtprüfung).

### 4.4 Lauf 17 (27.11., 09:18–10:xx): Spurwechsel beim Einsetzen
- **Lücke:** Ein Bus, der fahrend in den Verkehr kommt und dessen nächster Bogen aus der anderen Spur derselben Straße geht, kommt gleich in diese Zielspur – geprüft wurden Platz und Sicht aber an der eigenen Spur. Das betrifft 19 von 205 Spurstücken der drei Buslinien (1 305 m); die Straßenbahn nicht (0).
- **Prüfung zuerst** (`k3-gesamt` G12/P10, Szene an L1/1 `S62_1` → `S62_0`, Ausgangswert `art/karte3/spurwechsel-ausgangswert.txt`): **zwei Fehler** – stand ein Auto 3 m hinter dem Heck in der Zielspur, fuhr der Bus fern unsichtbar weiter (wartet 0,0 s, der Befund G-3 an diesen Stellen); stand eins in der eigenen Spur, wartete er, obwohl die Zielspur frei war.
- **Berichtigt** in `oepnv.js` (Hilfe `zielspur`, für Schritt und `setze` gemeinsam): Platz und Sicht gelten für die Zielspur. Keine neue Spielregel – die Regel aus Lauf 14 („Platz besetzt → fern an der Stelle warten“) gilt jetzt auch dort. Damit ist die Beschreibung aus Fassung 16 („ist sie besetzt, versucht er es weiter“) überholt (Frage 5.3 Gesamtwelt).
- **Gemessen danach:** P10 sechs Fälle grün; `k3-gesamt` 11/12 (G4 = Befund Verkehr, unverändert); `k3-oepnv` 10/10 mit 43/43 Gegenproben rot (O3, O6 waren seit Lauf 15 nicht mehr zu finden – Stellen nachgeführt); `k3-mitfahren`, `k3-strassenbahn`, `k3-taxi` je 10/10 (Vergleichsstand `oepnv.js` jetzt b0d6ad6); Gegenproben der Gesamtprüfung in Lauf 17: die neuen R01–R06 und die an der geänderten Stelle H04, H07, X02 – **9 von 9 rot** (`art/karte3/gesamt-test.txt`; die übrigen 65 der Gesamtprüfung zuletzt in Lauf 15 gelaufen, nicht neu); Ladetests `k3-gesamt-welt` und `k3-oepnv-welt` ok; Hauptspieldatei byte-gleich neu gebaut.
- **Abnahme am Ende von Lauf 17** (27.11., 10:0x): 6 Anforderungen erfüllt, 1 offen (Quellen-Check bestätigen); ein Fehler „Startbefehl … Quellen-Check `oepnv` nicht bestanden“ – dieselbe Ursache wie in 5.5, nicht umgangen; alle übrigen Daueranforderungen grün.
- **Zweiter Prüfer:** 11 Befunde (Sprungpunkt zeigte den Fall nicht, ein Fall und eine Gegenprobe fehlten, ein Fall prüfte nichts, Quellen ungenau, Spieldatei nicht nachgezogen) – alle behoben; Lehre **F79**. Einzelheiten: `docs/plan/bauzettel-spurwechsel-gd.md`.

## 5. Deine Entscheidungen
Alle Wahlen der Läufe stehen mit Grund und Quelle in `gamedesign-1125.md` Abschnitt 3 und sind **kippbar**. Hier nur, was eine Antwort von dir braucht – zuerst das Wichtigste.

### 5.1 Zuerst (betrifft das Spielgefühl oder den Weiterbau)
Als Auswahl für die nächste Fragerunde vorbereitet (Arbeitsregeln, Nachtrag 18.11.: Vorschlag zuerst und markiert).
- **(a) Pleiten zu häufig:** 57 Pleiten auf 305 Läden im Jahr (18–19 %; 36 Läden, die Hälfte mehrfach). Echte Insolvenzen laut zweitem Prüfer aus Lauf 13 rund 1–2 % im Jahr (Zahl nicht selbst nachgelesen); die Quelle der Läufe zählte Gewerbeabmeldungen. Nicht verstellt.
  Wahl: Not 30 statt 14 Tage, dann neu messen **(Vorschlag)** · Ursache in den Daten suchen (Läden, die sich nie tragen) · so lassen (sichtbarer Wandel im Viertel).
- **(b) Überfälle schaden den Läden kaum** (120 Überfälle in 4 Monaten machen keinen Laden zusätzlich pleite; ein Überfall nimmt nur das Geld am Tresen, höchstens 5 000 DM).
  Heute wirkt ein Überfall auf den Laden nur so: Geld am Tresen weg, danach 7 Tage nur ein Viertel am Tresen (trifft nur die Beute weiterer Überfälle); das Gerücht im Viertel wirkt nicht auf Läden oder Preise (nicht gebaut).
  Wahl: so lassen, bis die Pleiten (a) entschieden sind **(Vorschlag;** ein stärkerer Überfall erhöht die schon zu hohen Pleiten**)** · stärker (ein Teil des Geschäftsgelds, dann eher Pleite) · Wirkung über das Gerücht (Kundschaft bleibt weg) bauen · Bank-/Post-Überfall als eigener Heist später.
- **(c) Polizei als Autos im Verkehr** statt Marken auf der Fahrbahn (Blaulicht, Vorfahrt) – braucht `verkehr.js`, also den Verkehr-/Fahren-Chat.
  Wahl: ja, als nächster Schritt im Verkehr-Chat **(Vorschlag)** · später · Marken reichen.
- **(d) Zeitmaß der Polizei:** Melder und Streifen bewegen sich in echten Sekunden, Fristen laufen in Spielzeit (1 echte s = 30 Spielsekunden). Folge: ein Zeuge braucht bis zur Meldung rund 50 echte s, die Streife danach noch rund 45 s; beim Ladenüberfall ruft der Laden selbst nach 3 Spielminuten (rund 6 echte s) an, die erste Streife ist nach 27,4 Spielminuten (rund 55 echte s) da – wer 160 m weggeht und stehen bleibt, ist nach rund 1 echten Minute festgenommen. Zum Vergleich das alte Spiel: Polizei rückte je Stufe nach 16 / 12 / 9 / 7 s aus („Flucht vom Tatort ist möglich“, `erfahrungen.md` 5).
  Wahl: im Spiel ansehen, dann entscheiden **(Vorschlag)** · schneller (Melder und Streife „rechnen“ schneller) · langsamer.
- **(e) Takte:** Bus alle 60 Spielminuten (= 2 echte Minuten; 1996 eher 15–30 min), Bahn alle 30 (= 1 echte Minute, dichter als jede echte Linie), gerufenes Taxi rund 1 echte Minute.
  Wahl: so lassen fürs GTA-Gefühl **(Vorschlag)** · näher an 1996 (seltener) · dichter.
- **(f) Bestechung bei vollen Benannten** (3 000): heute nimmt ein Zeuge das Geld, schweigt aber nicht.
  Wahl: er schweigt trotzdem (Schweigen als Zahl, ohne Beförderung) **(Vorschlag)** · er lehnt ab. (Eine höhere Grenze als 3 000 wäre eine dritte Möglichkeit – eigener Gedanke, in keiner Quelle.)
- **(g) Wie kommen die Ergebnisse ins Hauptspiel?** Der Zweig liegt neben `claude/karte3` (dort keine neuen Commits seit dem Abzweig 60dae3b, nachgesehen 27.11., 06:2x).
  Wahl: erst Probespiel und Antworten auf 5.1, dann zusammenführen **(Vorschlag)** · jetzt zusammenführen · einzelne Systeme übernehmen.
- **(h) Festnahme als Fahrgast** nur im stehenden Bus, Taxi oder in der stehenden Bahn (Befund G-2, Übertragung der GTA-Regel „Festnahme im stehenden Wagen“ auf Fahrgäste, **A**).
  Wahl: so lassen **(Vorschlag)** · auch im fahrenden Wagen (Streife hält den Bus an) · als Fahrgast nie.

### 5.2 Karte und Generator (andere Chats, nicht in diesen Läufen geändert)
- **Villen für die Wohlhabenden?** Heute wohnen die rund 5 % Wohlhabenden in bestehenden Häusern (Altstadt 60 %, Nordvorstadt 40 %); Villen wären eine Änderung an Generator und Karte.
- **Mehr Banken und Automaten?** Die Karte hat 3 Banken und 1 Post (4 Automaten); nach Quellen wären es für 82 592 Bewohner rund 30–38 Automaten und 30–34 Bankstellen.
- **Mehr Läden?** Die Kaufkraft übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten fließen nach auswärts).
- **Wendeschleifen für die Straßenbahn** (heute Gleiswechsel als Sprung; in der DDR waren Schleifen üblich).
- **Haltebuchten, Ladezonen, zweite Reihe:** Bus hält in der Spur (Verkehr wartet), Lieferwagen und Taxi nur am freien Bordsteinplatz; 33 von 162 Telefonzellen haben keinen Platz bis 40 m – dort kommt kein gerufenes Taxi.
- **Mehr Wachen?** Eine Wache für 82 592 Einwohner (das Haus am Ort „Wache“ der Karte – ist es so gemeint?).

### 5.3 Je System (kleinere Fragen; Einzelheiten im Anhang B und in den Bauzetteln)
- **Geld:** Anzeige „Änderung“, „neuer Stand“ oder beides (heute Bargeld beides, Konto nur die Änderung)? Kinder im Haushalt zahlen keine Miete – so?
- **Betriebe:** Preise eigener Betriebe hoch (Kneipe 270 000 DM); Kauf nur mit sauberem Geld (ohne Jobs nur über den Entwickler-Knopf); Bank-/Post-Überfall als eigener Heist später; Verkauf, Personal, Preise im eigenen Laden; Schutzgeld „groß“ trifft heute keinen Laden.
- **Lieferwagen:** zweite Reihe oder Ladezonen; getrennte Lieferanten je Ware; Bäckerei früher (5–7 Uhr).
- **Leute I:** „Einmischen“ ist heute hingehen und stehen (beruhigen, schimpfen, angreifen – Sprüche und Kampf später); Zuschauer sind selten (Dichte der Läufer); Ausweichen 1 m oder Hechtsprung; Sprungpunkt Kiosk an einen belebteren Kiosk (L100) legen.
- **Leute II:** Raub aus dem Haushalt statt eigener Tasche; Benannte sieht man selten wieder; wohlhabende Benannte fehlen; Wirkung der Erinnerung auf Preise nicht gebaut; Sätze für Ansprechen/Bedrohen/Bestechen (Platzhalter `[freundlich]` …) von dir.
- **Polizei I:** Zelle besetzt → der Nächste wartet; Handys 1996 für wenige; Laden-Regel „ruft nicht an, solange der Täter davor steht“; Rolle des SEK.
- **Polizei II:** Lackieren in 30 Spielminuten mit gleichem Kennzeichen; Uniformen von Feuerwehr/Rettung; Kaution verfällt, nur bar; Sitzen springt von 2 auf 26 Stunden je nach Uhrzeit; Festnahme nach 3 s bis 8 m (GTA: bei Berührung); Taten von Polizei II haben keine Ereignisnummer (Messen zeigt dafür keine Meldezeit).
- **Bus:** Betrieb nach der Uhr (5–23 Uhr) statt „erster Bus fährt vom Endhalt“; Halt 8 echte s (echt 15–30 s); 159 Parkverbots-Plätze an den Linien; kein Bus in die Altstadt; Fahrpreis 3,20 DM ist Berlin 1993.
- **Mitfahren:** 4 % Kontrolle je Abfahrt ist eine Spielzahl; ohne Geld „Personalien“ und raus (Folgen einer offenen Forderung?); Umsteigen mit einem Schein; eigene Sicht im Bus; Einsteigen mit Fahndung erlaubt, Vorspulen nicht.
- **Taxi:** Tarif 3,00 DM + 1,93 DM/km (für 1996 nicht belegt); 8 % Taxis im Verkehr (echt weit unter 1 %); Anruf kostenlos; Ziele nur Viertel und Stände; offene Forderung, wenn das Geld nicht reicht.
- **Straßenbahn:** Schrittgeschwindigkeit der Autos neben der haltenden Bahn (StVO § 20), Vorrang an Ampeln, zweite Linie, Gleise als Bild.
- **Spurwechsel beim Einsetzen (Lauf 17):** an den 19 Stücken, an denen der Bus vor dem Abbiegen die Spur wechselt, wartet er jetzt fern, wenn ein Auto in der Zielspur steht (wie überall seit Lauf 14), statt unsichtbar weiterzufahren. Wahl: so lassen **(Vorschlag)** · lieber dahinter einsetzen (eigene Spur, der Verkehr wechselt dann selbst).
- **Gesamtwelt:** gebaut ist „fern an der Stelle warten“ (statt „dahinter einsetzen“) – dadurch siehst du bis zu einem halben Takt eine leere Haltestelle, obwohl der Fahrplan den Wagen dort hat; Schutz fahrender Busse und Bahnen vor der Blase: Festhängen im Blick hat dann kein Ende, und zwei lange Wagen können sich an einer Ampel sperren – das widerspricht `verbindungen.md` 2.12 („Nichts hängt für immer“; außer Sicht räumt der Verkehr nach 45 s ab). So lassen, oder ein Ende auch im Blick?

### 5.4 Von dir (verboten für die Läufe)
Namen der Linien, Halte und Platzhalter-Marken; Sätze und Sprüche; Aussehen von Bus, Bahn, Taxi, Polizei, Haltestelle, Zetteln; Bedienung statt Entwickler-Menü.

### 5.5 Verwaltung
- **Quellen-Check `oepnv`** meldet seit Lauf 14 „gamedesign-1125.md seit dem letzten Abgleich geändert“ (jeder Lauf hängt dort seine Wahlen an). Das Doc ist auch in Lauf 16 ganz gelesen; das Bestätigen (`python3 tools/quellencheck.py oepnv --abgeglichen`) wurde auch in diesem Lauf (27.11., 06:2x) von der Arbeitsumgebung abgelehnt („Undermining Oversight“) und ist nicht umgangen. Bitte selbst bestätigen. Der Startbefehl `tools/start.py` meldet deshalb „Quellen-Check nicht bestanden“; was die Abnahme am Ende dieses Laufs meldet, steht in Abschnitt 4.3.
- **Flacher Klon (F78):** Die Läufe holen den Zweig mit Tiefe 50; inzwischen fehlen darin alte Vergleichsstände, gegen die zwei Prüfungen messen (`k3-betriebe` B8, `k3-polizei`). Wer nachprüft, holt vorher `git fetch --deepen=60 origin claude/gamedesign` (oder klont ganz).

## 6. Befunde für andere Chats (Verkehr, Fahren – nicht in diesen Läufen zu ändern)
- **G-5 / G4:** Die Blase prüft „außer Sicht“ nur an der Nase – Autos erscheinen mit der Mitte im Blick (in der Gesamtprüfung 3 Autos im Bild erschienen; deshalb G4 rot).
- **Linksabbieger fahren in das Heck langer Wagen** (Bahn, Bus, Lkw), deren Front die Kreuzung schon verlassen hat (Freigabe G6 sieht nur Wagen im feindlichen Bogen) – 1 Zusammenstoß in 8 Läufen der Straßenbahn (Lauf 12/13); seit Lauf 14 grün, ohne dass die Ursache im Verkehr behoben wäre (nicht geprüft).
- **Lange Wagen:** Heck nach dem Bogen gerade nach hinten über die Kreuzung; lange Wagen sperren sich an Ampeln; kein Überholen haltender Busse; Lkw-Heck schwenkt beim Abbiegen zum Bordstein und streift Geparkte.
- Lieferwagen: Ausparken springt 2 m zur Spur.
- Draufsicht mit großer Kamerahöhe: alles gilt als „im Blick“, dann erscheinen keine Busse und Taxis mehr (nicht geprüft).

## 7. Ansehen (Probe-Spieldatei, H → „Neu zum Testen“)
**Neu (27.11., 13 Uhr, Auftrag 2026-11-27-1113-vorfuehrung): geführte Vorführung** – Entwickler-Menü (H) → ganz oben „Vorführung starten“: 31 Stationen über alle Systeme, je Sprung, Sicht, selbst gedrückte Knöpfe und ein Zettel „Was du siehst / Worauf achten / Selbst probieren“; Weiter, Zurück, Nochmal, Liste, Beenden. Rund 35–45 Minuten. Test `test/k3-vorfuehrung-welt.cjs`, Bauzettel `docs/plan/bauzettel-vorfuehrung-gd.md`. **Befund:** Der Sprungpunkt-Text „Test: Polizei II – Wache“ und der Punkt dazu in Anhang C („Fahndung hier“, dann erkennt sie dich nicht) stimmen nicht mit dem Kern überein – mit einer Fahndung nach dem Anziehen beschreibt sie dich in Uniform und erkennt dich (F80).

Die Liste unten bleibt als Weg ohne Vorführung:
Datei: `dist/der-block-karte3-probe-gamedesign.html`. Am besten in der Sicht „1 · Von oben“. Die Reihenfolge ist ein Vorschlag für eine erste halbe Stunde:
1. **„Test: Gesamt – Markt (alles zusammen, Messwerte)“** – „Messwerte (Probe)“ → „Messwerte zeigen“, warten bis der Bus kommt, dann „Betriebe (Probe)“ → Überfall und weggehen. Läuft es flüssig (Rechenzeit im Zettel)? Fühlt sich die Zeit bis zur Streife richtig an?
2. **„Test: Polizei – Überfall am Kiosk (Zeugen melden)“** – Zeugen (türkis) gehen zur Zelle (graue Säule); einem Melder folgen und neben ihm stehen bleiben, ihn bedrohen.
3. **„Test: Polizei II – Festnahme (Streife kommt)“** – „Fahndung hier“, „Streife hierher“; stehen bleiben, weglaufen, um eine Ecke.
4. **„Test: Mitfahren – Halt am Markt (Linie 1)“** – Bus herholen, einsteigen, echt mitfahren oder vorspulen.
5. **„Test: Straßenbahn – Nordtor (Endstelle Süd)“** und **„Test: Gesamt – Nordtor (Bahn hinter Autos, behoben)“** – hingehen und warten.
6. **„Test: Taxi – Stand am Bahnhof“** und **„Test: Taxi – Telefonzelle (Taxi rufen)“**.
7. **„Test: Leute – Markt (Streit, Gefahr)“** und **„Test: Leute II – Markt (ansprechen, bedrohen, bestechen)“**.
8. **„Test: Betriebe – Kneipe“** – sauberes Geld dazu, kaufen, Schwarzgeld einlegen, vorspulen, Einnahmen abholen.
9. **„Test: Gesamt – Bus wechselt beim Einsetzen die Spur (behoben)“** (neu, Lauf 17) – rund 150 m weggehen, dem Stück den Rücken zukehren, 1–2 echte Minuten warten, zurückgehen: der Bus steht nie in einem Auto, fährt in der Abbiegespur und ist nicht vor deinen Augen aufgetaucht (eingesetzt wird nur 110–255 m vom Spieler, außer Sicht).

Alle übrigen Sprungpunkte mit Anleitung und „Worauf achten“: Anhang C.

## 8. Nächste Läufe
- **Lauf 17 (09:18) ist der letzte Bau-Lauf:** Restlücke Spurwechsel beim Einsetzen geprüft und berichtigt (Abschnitt 4.4).
- **Ab 11 Uhr (27.11.):** kein Bau mehr; ein Lauf prüft nur noch, dass der Bericht steht (hier und im Projekt), und endet.
- **Danach (deine Wahl):** Antworten aus Abschnitt 5 einarbeiten; Jobs und Aufstieg als eigene Durchgänge; Fahren und Verkehr mit den Befunden aus Abschnitt 6. Offen für einen späteren Prüflauf: die Gegenproben von Polizei II (89, nach Lauf 13 nicht neu gelaufen) und die übrigen Ladetests (`k3-*-welt`, Stand Lauf 13–15).

## 9. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s).
- Prüfungen: `node test/k3-<system>.cjs --ohne-gegenproben` (System: geld, wirtschaft, lieferwagen, betriebe, npc, npc2, polizei, polizei2, oepnv, mitfahren, taxi, strassenbahn, gesamt); mit Gegenproben ohne den Schalter (Minuten bis eine halbe Stunde, höchstens zwei zugleich); Ladetests `node test/k3-<system>-welt.cjs` aus einem Arbeitsordner. Laufzeiten: Anhang D.
- Abnahme: `python3 tools/abnahme.py`.

## 10. Zweiter Prüfer des Berichts
Eigener Agent (27.11.2026, 06:3x–06:4x), nur gelesen, gegen Anhang, `gamedesign-1125.md`, Bauzettel, `erfahrungen.md` 4/5, `verbindungen.md` 2 und die frischen Testausgaben. **16 Befunde** (7 ohne oder gegen die Quelle, 2 fehlende Fragen, 7 „als geprüft dargestellt, aber nicht“), Sprungpunkte in Abschnitt 7: alle 11 wörtlich in der Probe-Spieldatei (0 Befunde). **Alle behoben:**
- Quelle: Pleiten als „57 Pleiten auf 305 Läden“ (36 Läden betroffen) statt „57 Läden“; 1–2 % als Zahl des zweiten Prüfers aus Lauf 13, nicht selbst gelesen; Zeitmaß Polizei getrennt für Zeugen (rund 50 + 45 echte s) und Laden (3 Spielminuten, Streife nach 27,4); Bochum als echte Minuten (nicht direkt vergleichbar); Warten vor Lauf 14 „Bus 105–150 s“; „Grenze 3 000 höher“ als eigener Gedanke gekennzeichnet; Quellen-Check-Satz an den Beleg dieses Laufs angepasst (Ablehnung 06:2x, Abnahme siehe 4.3).
- Fehlende Fragen: 5.1 (h) Festnahme als Fahrgast (**A**); Schutz vor der Blase gegen „Nichts hängt für immer“ (5.3 Gesamtwelt).
- Nicht geprüft, jetzt so benannt: Gegenproben Polizei II (89, nach Lauf 13 nicht neu) und ÖPNV I (43, nach Lauf 15 nicht neu); 68/68 der Gesamtprüfung nur aus der Datei; Hauptspieldatei nur `git diff`; Vorschlag 5.1 (b) beschreibt jetzt, was ein Überfall wirklich bewirkt (Gerücht wirkt nicht auf Läden); G-2 als Spielregel **A**; S7 seit Lauf 14 grün ohne geprüfte Ursache; Ladetest `k3-npc-welt` zuletzt „Fall leer“.

---

# Anhang (Übergabe im Einzelnen, aus Fassung 15 übernommen)

## Anhang A – Pakete in Kürze und Messwerte je Paket
### Paket 10d Restlücke Spurwechsel beim Einsetzen in Kürze (Lauf 17, Bauzettel `docs/plan/bauzettel-spurwechsel-gd.md`, Fassung 2)
- Prüfung G12/P10 mit sechs Fällen an L1/1 `S62_1` → `S62_0`: Zielspur frei (einsetzen), Auto 3 m hinter dem Heck bzw. 12 m vor der Nase in der Zielspur (warten), Auto in der eigenen Spur bei freier Zielspur (einsetzen), Zielspur im Blick ohne und mit Auto (weder einsetzen noch warten).
- Ausgangswert zwei Fehler (b, d), am alten Kern auch (c) mit 12 m; berichtigt in `oepnv.js` (`zielspur`), Gegenproben R01–R06; Sprungpunkt „Test: Gesamt – Bus wechselt beim Einsetzen die Spur (behoben)“.

### Paket 10b Teil 2 in Kürze (Bauzettel `docs/plan/bauzettel-feinabstimmung2-gd.md`, Fassung 2)
- **Prüflücken geschlossen** mit der neuen Prüfung G12 (neun Fälle, vor jeder Änderung): Messen ordnet Meldungen ihrer Tat zu (P1), Puffer am Endhalt in sechs Fällen (P2), Warten endet außerhalb des Bands (P3), Platz für den ganzen Wagen beidseitig in 15 Fällen (P4), Festhängen trotz Schutz (P5), eigenes Auto und Lackierer (P6), bestochener Melder (P7), pleiter Kleidungsladen (P8), Taxistand rückt nicht im Blick und nicht zu früh nach (P9).
- **Ausgangswert:** zwei echte Fehler – Messen rechnete eine Meldung ab dem letzten Ladenüberfall statt ab ihrer Tat (4,5 statt 8,5 Spielminuten); ein verspäteter Bus, der außer Sicht am Endhalt ankam und dort in den Verkehr kam, fuhr sofort ab (0,4 statt 8 s). Beide behoben; der zweite Prüfer fand dazu einen dritten (Puffer doppelt, wenn der Bus am Endhalt vom Verkehr genommen wird) – behoben.
- **Keine neue Spielregel.** Neu sind nur zwei Grenzen in Messen (Gedächtnis 20 000 Ereignisse, Liste der letzten 50 Überfälle, **A**).
- **Befund Leute II (vorgelegt):** ist die Zahl der Benannten voll (3 000), nimmt ein Zeuge Bestechungsgeld, schweigt aber nicht.
- Sichtbar in der Probe: Sprungpunkt „Test: Gesamt – Endhalt Linie 1 (verspäteter Bus steht 8 s)“.

### Paket 10b Teil 1 in Kürze (Bauzettel `docs/plan/bauzettel-feinabstimmung-gd.md`, Fassung 2)
- **Befund G-3 behoben:** Ein Bus oder eine Bahn, die fern laut Fahrplan gerade in den Verkehr kommen dürfte (110–255 m, außer Sicht), deren Platz aber besetzt ist, **wartet fern an dieser Stelle** – die Verspätung wächst um die Wartezeit, höchstens einen halben Takt (Bus 60 s, Bahn 30 s), einmal je Annäherung; ist der Platz frei, kommt der Wagen dort in den Verkehr. Ein schon wartender Wagen wartet im Blick weiter (sonst führe er unsichtbar weiter). Vorher fuhr er fern weiter und kam oft nie in den Verkehr – die Bahn fuhr unsichtbar am Wartenden vorbei.
- **Platz für den ganzen Wagen:** `platzFrei` des Verkehrs rechnet hinter der Nase mit einem 4,5-m-Auto – eine 18-m-Bahn stand mit dem Heck in einem stehenden Auto. Jetzt prüft der Kern zusätzlich Heck und Kasten (F76).
- **Fahrende Busse und Bahnen sind vor dem Aufräumen der Blase geschützt** (wie Lieferwagen und Taxi): die Blase räumte einen Bus im Stau nach 5 s ab, er fuhr dann unsichtbar an den Halt neben dem Spieler. Warten am Markt vorher bis 128 s, jetzt 3–18 s.
- **Monate fern:** 12 Spielmonate gemessen – rund 18–19 % der Läden gehen im Jahr pleite (mit und ohne Spieler fast gleich), echte Insolvenzen eher 1–2 %; **nicht verstellt**, Vorschlag im Bauzettel (Entscheidung nötig).
- **Paket 9 fertig** (geteilt nach Wahlen Lauf 10 und 11, kippbar): 9a Mitfahren im Bus, 9b Taxi, 9c Straßenbahn.

### Paket 10a Gesamtwelt in Kürze (Bauzettel `docs/plan/bauzettel-gesamt-gd.md`, Fassung 2)
- **Paket 10 geteilt** (Wahl nach Vorschlag, kippbar): 10a Gesamtwelt und Messen (Lauf 13), 10b Feinabstimmung an den gemessenen Größen, 10c Schlussbericht.
- **`src/k3/gesamt.js`:** `baue` setzt alle 16 Kerne in einer Welt zusammen – Reihenfolge und Verknüpfungen wie die Probe-Spieldatei (die Prüfung liest dafür `welt3.py` und die Probe-Dateien), Daten = das Objekt `D` aus der Probe-Spieldatei. `Messen` hängt als letztes System an und liest nur (mit und ohne gleiche Prüfsumme): Geld der Stadt je Spielstunde und Spielmonat, Ereignisse (verworfene, höchstens je Spielminute), Tat → Meldung, Fahndungsdauer, Warten am Halt, gerufenes Taxi, Zusammenstöße, Geister, Pleiten je Monat, Rechenzeit je System.
- **Prüfung in 11 Szenen** an den Sprungpunkten der Probe (Überfall am Kiosk und weggehen bzw. fliehen, zum Bus am Markt gehen und mitfahren, zur Bahn am Nordtor gehen, einsteigen, vorspulen, Taxi an der Zelle rufen und fahren, Fahndung im Bus mit Streife daneben, Sprung an den Halt) und 4 Spielmonaten fern (mit und ohne aktiven Spieler).
- **Befunde:** G-1 Bus/Bahn erschienen mit dem Heck im Blick (behoben in `oepnv.js`), G-2 Festnahme im fahrenden Bus (behoben, `polizei2.js` Übergabe `fahrgast`), G-3 Bahn hinter Autos auf dem Gleis bleibt unsichtbar (offen, 10b), G-4 Spieler wirkt nicht messbar auf die Läden (Frage), G-5 Blase des Verkehrs: Autos erscheinen mit der Mitte im Blick (Verkehr-Chat). Neue Lehre **F75**.
- Sichtbar in der Probe: Entwickler-Menü „Messwerte (Probe)“ → Zettel links oben; drei Sprungpunkte „Test: Gesamt – …“.

### Paket 9c Straßenbahn in Kürze (Bauzettel `docs/plan/bauzettel-strassenbahn-gd.md`, Fassung 2)
- **Linie T1** (Platzhalter) nur auf dem Gleis der Karte: Nordtor (Wallring) – Bahnhof – Nordvorstadt – Plattenstraße – Endstelle (Kaufhalle), 968 m je Richtung, 5 Halte je Richtung; Gleis in Straßenmitte (innere Spur), Autos fahren auf dem Gleis mit und warten hinter der haltenden Bahn.
- **Takt** alle 30 Spielminuten (= 1 echte Minute), 5–23 Uhr, 6 Wagen zu 18,1 m (Vorbild Tatra KT4D); fern Fahrplan, nah Wagen im Verkehr wie der Bus (gleicher Kern, geerbt).
- **Endstellen ohne Schleife:** die Bahn hält an der Ankunft (nur aussteigen, eigenes Schild), springt nach 8 s auf das Gegengleis (Gleiswechsel, Platzhalter, nur wenn dort Platz ist), Wende 20 s, fährt zurück. Nach 23 Uhr bleibt sie an der Endstelle stehen und rückt ungesehen ein.
- **Mitfahren** wie im Bus (zweite Instanz des Mitfahren-Kerns): einsteigen bis 4 m am Schild, echt mitfahren, aussteigen am Halt, vorspulen bis zur Endstelle (nur ohne Fahndung), Kauf im Wagen 3,20 DM, Kontrolleure 4 %, 60 DM. **Fahrscheine gelten für Bus und Bahn** (ein Zähler); Automaten an Nordtor, Bahnhof, Endstelle. In der Bahn kein Bus und kein Taxi (und umgekehrt).
- Sichtbar in der Probe: langer heller Kasten, helle Säule als Schild, Zettel rechts, Entwickler-Menü „Straßenbahn (Probe)“.

### Paket 9b Taxi in Kürze (Bauzettel `docs/plan/bauzettel-taxi-gd.md`, Fassung 2)
- **Taxis im Verkehr:** die 8 % Taxis der Blase (Spielzahl) sind zu 60 % frei (heller Kasten als Dachschild).
- **Winken:** ein freies Taxi in Sicht bis 120 m, das auf höchstens 400 m Fahrweg kommt, hält am nächsten freien Bordsteinplatz bis 40 m bei dir (nicht an Kreuzungen); es bremst ruhig, ist es schon vorbei, fährt es um den Block (wenn die Runde bis 400 m ist).
- **Anruf** an einer Telefonzelle (bis 3 m): die Zentrale schickt ein Taxi, das außer Sicht (110–230 m) in den Verkehr kommt (Weg bis 450 m, ganz in deiner Nähe) und am nächsten freien Platz an der Zelle hält; ohne Anfahrt nach 60 echten s „kein Taxi“; 33 von 162 Zellen haben keinen Platz bis 40 m (Hauptstraßen ohne Parkstreifen) – dort kommt keins.
- **Stände** am Bahnhof und am Markt (je zwei Taxis, für andere gesperrt), Nachrücken nach 5 Spielminuten, ungesehen. Gerufene Taxis warten 60 echte s, am Ziel 20 s.
- **Fahrt:** einsteigen bis 5 m, Ziel (19 Viertel oder Stand) wählen, losfahren (nur mit 3,00 DM bar und einer Lücke auf der Spur); echt mitfahren (Figur in der Mitte des Taxis); aussteigen unterwegs, wenn es in der Spur am Bordstein unter 1 m/s fährt; vorspulen (nur ohne Fahndung, Fahrzeit wie der Fahrplan des Busses).
- **Preis:** 3,00 DM + je volle Teilstrecke 10 Pf (1,93 DM/km, 22–6 Uhr ab Abfahrt 2,10 DM/km), bar, Schwarzgeld zuerst, an `kasse:taxi`; reicht es nicht, bleibt die Forderung offen.
- **Fahndung:** ab Stufe 2 hält kein Taxi; in der Probe sperrt das Taxi auch den Bus (und umgekehrt).
- Sichtbar in der Probe: Entwickler-Menü „Taxi (Probe)“ (winken, rufen, einsteigen, Ziel, losfahren, aussteigen, vorspulen), Zettel rechts, stehende Taxis als helle Kästen.

### Paket 9a Mitfahren in Kürze (Bauzettel `docs/plan/bauzettel-mitfahren-gd.md`, Fassung 2)
- **Einsteigen:** zu Fuß bis 4 m am Schild, wenn ein Bus der Linie dort steht und noch vor 23 Uhr abfährt. „Mit Fahrschein“: ein Schein aus dem Portemonnaie wird entwertet, sonst Kauf beim Fahrer (3,20 DM bar, schwarz zuerst); „ohne Fahrschein“: schwarz.
- **Mitfahren:** der Spieler ist jede Runde die Mitte des Busses (der Bus bleibt das Auto von ÖPNV I im Verkehr). Aussteigen nur am Halt (1,5 m neben dem Schild). An der Endstation und am ersten Halt nach 23 Uhr muss man raus.
- **Vorspulen** (nur ohne Fahndung): bis zu einem Halt vor der nächsten Endstation – Uhr springt auf die Ankunft laut Fahrplan plus Verspätung, Verkehr geräumt wie bei einem Sprung, man steigt dort aus; nach 23 Uhr nicht.
- **Kontrolleure:** bei jeder Abfahrt 4 % (auch beim Vorspulen je übersprungenem Abschnitt). Mit Schein nichts; schwarz 60 DM bar, dann gilt die Fahrt als bezahlt; ohne Geld Personalien (Forderung 60 DM als Zahl) und am nächsten Halt raus.
- Sichtbar in der Probe: Entwickler-Menü „Mitfahren (Probe)“ (einsteigen mit/ohne Schein, aussteigen, vorspulen bis nächster Halt / Endstation / gewählter Halt, Kontrolleure „immer“), Zettel rechts; die Figur steht im Bus-Kasten.

### Paket 8 ÖPNV I in Kürze (Bauzettel `docs/plan/bauzettel-oepnv-gd.md`, Fassung 2)
- **Linien:** drei Buslinien (Nummern Platzhalter), 26 Halte rund alle 350–600 m Fahrweg auf Haupt- und Sammelstraßen, beide Richtungen, Wende um einen Block: L1 Fischhafen West – Meile – Markt (am Wallring; in die Altstadt führen nur Gassen) – Ostvorstadt; L2 Platte West – Nordvorstadt – Bahnhof – Tor des Werks; L3 Platte Ost – Gewerbe am Güterbahnhof – Bahngelände – Bahnhof. Vorbild grob: Stralsund 1996 (11 Linien, 187 Halte).
- **Takt:** an jedem Halt alle 60 Spielminuten (= 2 echte Minuten), Betrieb 5:00–22:59; L2/L3 20/40 Spielminuten versetzt. Fahrplan aus den Weglängen (0,7 × Straßentempo, gemessen), Halt 8 echte s, Wende 20 s. Umläufe 7/5/7 Busse.
- **Fern / nah:** fern ist ein Bus seine Lage im Fahrplan plus Verspätung; 110–255 m vom Spieler und außer Sicht wird er ein 12-m-Auto im Verkehr, hält an jedem Halt in der rechten Spur (der Verkehr dahinter wartet), nie vor Plan, fährt weiter; verschwindet er (Blase, Sprung), ist er wieder Fahrplan mit seiner Verspätung. Um 23 Uhr rücken alle ein (im Blick erst nach dem nächsten Halt).
- **Parkverbot**, wo der Bus abbiegt, in Kurven, in denen sein Kasten Plätze schneidet, und je 15 m am Halt (159 Plätze).
- **Fahrschein:** 3,20 DM am Automaten (Endhalte, Markt, Bahnhof; bis 3 m am Schild), schwarz zuerst, an die Kasse des Verkehrsbetriebs; gilt für eine Fahrt (Entwerten in Paket 9).
- Sichtbar in der Probe: Bus = Kasten des Motors mit gelbem Dachstreifen, Haltestelle = gelb-grüne Säule, Zettel rechts unten am Halt, Entwickler-Menü „ÖPNV (Probe)“.

### Paket 7 Polizei II in Kürze (Bauzettel `docs/plan/bauzettel-polizei2-gd.md`, Fassung 2)
- **Merkmale:** zu Fuß sieht die Polizei deine Kleidung (`k0`, `k1`, …, `uniform`), im Auto nur das Auto (Nummer/Farbe). Die Beschreibung ist das zuletzt Gesehene; eine Einheit, die dich erkennt, ergänzt, was sie sieht (Blickkontakt hält 0,5 echte Sekunden – steigst du vor ihren Augen aus, kennt sie deine Kleidung).
- **Loswerden** (nur, wenn dich dabei keine Einheit erkennt): Kleidung kaufen (139 DM, 11 Kleidungsläden, offen, nicht nach einer Pleite) oder im Unterschlupf umziehen (kostenlos); Auto wechseln; Lackierer (9 Werkstätten, 1 800 DM, 30 Spielminuten drin, neue Farbe); Unterschlupf (zwei Platzhalter-Wohnungen: am Markt, am Geld-Versteck V1) – drin sieht dich keiner, die Fahndung läuft ab. Erkennt dich eine Einheit beim Hineingehen, ist der Ort **verbrannt**: die nächste Streife fährt zur Tür, Festnahme dort; kommst du heraus, erkennt dich, wer die Tür im Blick hat.
- **Uniform:** an der Wache (nur ohne Fahndung, zu Fuß); vor den Augen einer Einheit genommen = Tat (2 Punkte). In Uniform passt die Beschreibung nicht mehr; bleibt eine Einheit 20 echte Sekunden am Stück bis 10 m bei dir, fällt der falsche Kollege auf (§ 132a StGB, 2 Punkte, Beschreibung „Uniform“).
- **Zugriff:** eine Streife, die dich erkennt, fährt heran (schnellster Punkt bis 7 m neben dir; liegt er bis 40 m hinter ihr auf ihrer Spur, wendet sie); hält sie, steigen die Beamten aus und laufen 3 m/s (bis 30 m vom Wagen). 10 echte Sekunden ohne Sicht → sie sucht wieder (Polizei I). Polizei I schickt deshalb keine weitere Streife nach (Stufe 1 bleibt eine Streife).
- **Festnahme:** 3 echte Sekunden bis 8 m (SEK 15 m), zu Fuß oder im stehenden Auto. Waffen, Ware (Platzhalter-Inventar) und Uniform eingezogen, Bargeld bleibt; Fahndung zu Ende, alle bisherigen Taten erledigt. **Gewahrsam an der Wache:** Kaution 500 / 2 000 / 5 000 DM nach Stufe, nur bar (verfällt), oder bis 8 Uhr sitzen (frühestens 2 Spielstunden: vor 6 Uhr festgenommen → selber Morgen, sonst nächster Morgen).
- Sichtbar in der Probe nur als Zettel links und Knöpfe im Entwickler-Menü „Polizei II (Probe)“; in Gewahrsam hält die Probe die Figur an der Wache fest.

### Paket 6 Polizei I in Kürze (Bauzettel `docs/plan/bauzettel-polizei-gd.md`, Fassung 2)
- **Orte:** 162 Telefonzellen auf dem Gehwegnetz (eine je 510 Einwohner wie die Telekom Mitte der 90er; dort, wo viele wohnen, dazu Post und Markt), eine Wache (Haus am Ort „Wache“ der Karte, Bahnhofsviertel). Jede Zelle hat einen Platz.
- **Melden:** Wer laut NPC I / NPC II die Polizei rufen will, geht zu Fuß (mindestens 1,8 m/s) auf kürzestem Weg zur nächsten Zelle oder Wache und telefoniert 2 Spielminuten – erst dann gibt es eine Meldung. Außer Sicht rechnet der Kern den Rest als Zahl. Trifft er unterwegs eine Streife (bis 30 m), meldet er dort. Ein überfallener Laden ruft nach 3 Spielminuten selbst an; Schutzgeld meldet niemand.
- **Verhindern:** Einschüchtern oder Bestechen (Leute II) bricht jede Meldung ab, auch am Telefon und außer Sicht. Aufhalten: bis 3 m bei ihm stehen – er bleibt stehen, ein Anruf beginnt danach von vorn; 15 Spielminuten am Stück → er gibt für heute auf. Vor dem Laden (bis 8 m) ruft das Personal nicht an. Wer flieht (NPC I), lässt die Zelle los.
- **Fahndung wie GTA 3:** Punkte je Tat einmal (Schwere; von der Polizei gesehen doppelt), Stufe 1/2/3 ab 1/6/12 Punkten, Sichtung +1 nach einer Lücke. Stufe 1: die nächste von 4 Streifen; Stufe 2: drei Streifen und nach 15 Spielminuten zwei Sperren (250–450 m, Haupt-/Sammelstraße); Stufe 3: nach 30 Spielminuten das SEK, das am letzten Ort bereitsteht.
- **Streifen auf dem Spurnetz:** Streife mit 8 m/s, Einsatz mit 1,2 × Straßentempo, 1 Spielminute Ausrücken; angekommen suchen sie Punkte im wachsenden Umkreis (40 m + 1 m je echter Sekunde) um den **letzten bekannten Ort** – die Polizei weiß nie, wo du bist, außer jemand meldet es oder sie sieht dich.
- **Sicht und Beschreibung:** erkennt dich bis 40 m (nachts 24 m) ohne Wand, wenn die Beschreibung passt (Kleidung zur Tatzeit, oder das Auto, wenn du darin sitzt); ohne Beschreibung nur bei einer Tat vor ihren Augen. Ende ohne Neues nach 20/40/60 Spielminuten (ab der letzten Meldung bzw. der Ankunft).
- Sichtbar in der Probe nur als **Marken auf der Fahrbahn** (blau Streife, rot Sperre, schwarz SEK), graue Säulen für Zellen, türkis über Meldern; keine Polizeiautos im Verkehr (`verkehr.js` unverändert).

### Paket 5 NPC II in Kürze (Bauzettel `docs/plan/bauzettel-npc2-gd.md`, Fassung 2)
- **Beförderung:** Wer Zeuge wird, wen du ansprichst, bedrohst, beraubst oder bestichst, wird Benannter (einmal je Läufer, höchstens 3 000): Wohnung in einem Hintergrund-Haus bis 300 m, Arbeit, Kneipe und Tagesplan von einem Vorbild aus seinem Viertel; der Plan gilt ab dem nächsten Spieltag. Profil (Angst, Jähzorn, Gesetz) bleibt.
- **Erinnerung:** eine Zahl `mag` (−100 bis 100, halbiert sich in 7 Spieltagen) und der letzte Vorfall. Nur wer dich erkennen kann (sah, bis 25 m), mag dich nach einer Tat weniger (−10 × Schwere); bedroht −40, beraubt −60, freundliches Gespräch +5 (einmal am Tag), Bestechung +10 / abgelehnt −10.
- **Freunde** (gleiche Arbeit, Kneipe, Wohnung; je Vierer, höchstens 9) erfahren es am nächsten Tag zur Hälfte; ein Freund bis 30 m in Sicht mischt sich ein.
- **Gerücht je Viertel** (0–100): +2 × Schwere je Sehendem (höchstens 20 je Tat); am nächsten Tag tragen es Benannte mit frischem Vorfall in die Viertel ihrer Wohnung, Arbeit und Kneipe; halbiert sich in 7 Tagen. Namenlose kennen dich dann vom Hörensagen (mag −20, Angst +10).
- **Wahl am nächsten Läufer bis 3 m:** Ansprechen (`[freundlich]`/`[knapp]`/`[abweisend]`, bei Groll weicht er aus), Bedrohen und Geld her (gibt nach – steht 4 s, flieht dann, schweigt 7 Tage –, flieht, stellt sich, ruft die Polizei), Bestechen (Schwelle nach Gesetzestreue und Schwere dessen, was er sah; nimmt er, schweigt er 14 Tage). Ein Schweigender ruft bei einer neuen Tat nicht die Polizei (NPC I fragt nach). Raub bringt Schwarzgeld aus seinem Haushalt (5–40 / 20–120 / 50–300 DM nach Schicht), danach ist die Tasche bis morgen leer.
- **Plaudern:** Läufer, die sich auf dem Gehweg begegnen, bleiben manchmal 8–20 s stehen (nie auf dem Übergang); eine Reaktion von NPC I beendet es.
- **Benannte sichtbar:** Wer laut Plan zu Fuß unterwegs, draußen (Grün) oder beim Treffen ist, erscheint außer Sicht als Läufer und geht zu seinem Ziel bzw. bleibt am Ort; endet der Abschnitt, geht er ungesehen ab. Drinnen nennt sie der Zettel vor dem Laden.

### Paket 4 NPC I in Kürze (Bauzettel `docs/plan/bauzettel-npc-gd.md`, Fassung 2)
- **Wahrnehmen:** Die Läufer (`fuss.js`, unverändert) sehen ein Ereignis bis zur Sichtweite seiner Art, ±100° um die Gehrichtung und nur ohne Hauswand dazwischen (Grundrisse aus `haeuser.json`), nachts × 0,6; sie hören es bis zur Hörweite, durch Wände halb so weit. Ereignisse: Überfall am Laden (Punkt vor der Ladentür), Schutzgeld, Überfall auf den Spieler, Streit und Gefahr (Probe), Panik.
- **Typ:** Gruppe der Gegend zur Uhrzeit (Belegung San Andreas) → Angst, Jähzorn, Gesetzestreue nach GTA Vice City `pedstats.dat` (±15), Alter aus den Benannten; Alte ängstlicher, mischen sich nie ein.
- **Reaktion:** ignorieren, schauen (2–4 s), gaffen (15–40 s, Blick zum Ort), fliehen (8–15 s, 3,5–5 m/s, weg vom Ort, nah am Ort manchmal in einen offenen Laden), Polizei rufen (60 s zügig weg, wird Zeuge, Ereignis `zeuge_will_melden` für Paket 6), einmischen (hin bis 5 m, 20 s stehen). Stärkere Ereignisse unterbrechen schwächere; danach Alltag. Wer flieht, gibt einmal „Panik“ weiter.
- **Auto des Spielers:** wer es kommen sieht oder hört, macht einen Schritt zur Seite (bis 1 m neben seiner Linie), auch Gaffer; vorbei, langsam, wegfahrend, Sprung: nichts.
- **Zeugen:** je Verbrechen alle Wahrnehmenden (sah/hörte, Abstand, Beschreibung nur gesehen und bis 25 m), ein Spieltag lang.

### Paket 3 Betriebe in Kürze (Bauzettel `docs/plan/bauzettel-betriebe-gd.md`, Fassung 2)
- **Pleite:** 14 Spieltage in Folge in Not (Kasse unter einem Monat Fixkosten) → Laden zu, Schild „zu vermieten“, Restkasse an die Gläubiger, Angestellte ohne Stelle. Nach 14 Tagen (je weitere Pleite doppelt, bis 112) neuer Laden gleicher Art mit einem Platz weniger, alte Angestellte wieder.
- **Überfall** (Platzhalter ohne Waffe): 7 s echt bis 8 m vor dem offenen Laden bleiben; Beute = Geld am Tresen (Tagesumsatz × vergangener Teil der Öffnungszeit, höchstens 5 000 DM) als Schwarzgeld; danach 7 Tage nur ein Viertel am Tresen. Ereignis `ueberfall_laden` für NPC und Polizei.
- **Schutzgeld:** 250 DM (kleiner) / 500 DM (mittlerer Einzelladen) je Woche, montags fällig, sammelt bis 4 Wochen, abholen zu Öffnungszeiten als Schwarzgeld. Nicht bei Ketten und Filialen.
- **Eigener Betrieb:** Einzelladen kaufen für 2 Jahresgewinne (mindestens 3 Monate Fixkosten), **nur mit sauberem Geld** (Bargeld, dann Konto). Gewinn über 2 Monaten Fixkosten sammelt sich im Einnahmen-Fach (sauber, abholen vor Ort).
- **Waschen:** Schwarzgeld ins Wasch-Fach; je Tag wird höchstens die Hälfte des Vortagsumsatzes sauber, 15 % Umsatzsteuer gehen ab.
- Kern Wirtschaft unverändert (Hülle um jede Spielminute, schließt über die Felder des Ladens); `src/k3/lieferwagen.js`, `verkehr.js`, `fahren.js`, `tools/welt_motor.html` unverändert.

### Gemessen (Prüflücken, 27.11.2026, Lauf 15)
- Ausgangswert G12 (Kern vor Lauf 15): P1 rot (4,5 statt 8,5 Spielminuten), P2 rot (steht 0,4 statt 8 s), P3–P9 grün.
- Danach G12 grün: P1 6 Meldungen ab ihrer Tat (4 zur früheren Tat nach dem zweiten Überfall, dazu Raub und Bestechung); P2 (a) 8,0 s, (b) 3,5 s später eingesetzt 4,5 s, (c) Endhalt 1 7,9 s, (d) fern 8,0 s, (e) nah angekommen, abgeräumt, fern ab 8,0 s, (f) nächster Halt nach dem Puffer 4,5 s; P3 Lage 43 m in 5 s, +0,1 s; P4 15 Fälle wie die Tabelle; P5 abgeräumt nach 46,8 s, danach fern 0,3 m daneben; P6 Farbe 3 → 9; P7 Melder nahm 1 000 DM, meldete nicht; P8 nach der Pleite abgelehnt; P9 vor 5 Spielminuten und 30 s im Blick leer, außer Sicht nach 0,2 s nachgerückt.
- Gesamtprüfung **11 von 12** (G4 Befund Verkehr wie bisher: 3 Autos der Blase erschienen im Bild). Gegenproben: voller Lauf **67 von 68 rot** (Q21 grün → Fall P2 (f) gebaut), danach die sieben am Puffer noch einmal **7 von 7 rot** – zusammen 68 von 68 (`art/karte3/gesamt-test.txt`).
- `k3-oepnv`, `k3-strassenbahn`, `k3-mitfahren`, `k3-taxi` je 10/10 (Vergleichsstand `oepnv.js` auf `091c419`); Ladetests `k3-gesamt-welt` (Probelauf Seite = Node 1659861103; Sprungpunkt Endhalt), `k3-oepnv-welt`, `k3-geld-welt` ok; Hauptspieldatei ohne `GAMEDESIGN=1` byte-gleich (md5 da3b6c53…).
- Zweiter Prüfer: 8 Befunde ohne Quelle, 4 Logikfehler, 13 grüne Fehlervarianten – alle Befunde behoben oder vorgelegt, alle 13 Varianten als Gegenproben Q15–Q27 übernommen (Bauzettel „Zweiter Prüfer“). Neuer Fehler **F77** (Grenzfall nur im günstigsten Augenblick, Szene suchte unter allen Linien).

### Gemessen (Feinabstimmung Teil 1, 27.11.2026, Lauf 14)
- Ausgangswert G11 (Kern vor Lauf 14): Bahn/Bus fahren bei besetztem Platz fern weiter (32–42 s bis in den Verkehr oder nie), 18-m-Bahn 12–18 Runden mit dem Heck in einem Auto, Bus im Stau 181 m vor dem Spieler nach 7,1 s abgeräumt; Langlauf Bahn bis 108 s (3 Bahnen fern vorbei), Bus 105–150 s.
- Danach: G11 grün (H1 Verspätung +19,9 s in 20 s, an derselben Stelle 0,07 s nach dem Freiwerden im Verkehr, außer Sicht; H2/H2b Ende nach 30,2 / 60,2 s; H7 kein Heck im Auto; H9/H10 bleiben im Stau im Verkehr; H11 Sprung der Uhr nicht als Verspätung). Langlauf (8 × Nordtor, 4 × Markt, hingehen 250 m): **Bahn 5–56 s, Bus 3–18 s**, nichts fern vorbei, 0 Zusammenstöße. G7: Bahn am Nordtor 39 / 48 s (vorher 35 / **106** s).
- `k3-oepnv`, `k3-strassenbahn` (S7 diesmal grün, Ursache nicht geprüft), `k3-mitfahren`, `k3-taxi` je 10/10; Ladetests `k3-gesamt-welt`, `k3-strassenbahn-welt`, `k3-oepnv-welt`, `k3-mitfahren-welt`, `k3-taxi-welt`, `k3-geld-welt` ok; Hauptspieldatei byte-gleich.
- 12 Spielmonate fern: Pleiten je Monat 0 0 6 9 9 5 10 7 4 2 2 3 (mit Spieler; ohne fast gleich) = 57 von 305 Läden im Jahr, 18 Läden mehrfach; Geldmenge 48,2 → 51,0 Mio. DM; Bilanz 0.
- Zweiter Prüfer: 10 Befunde ohne Quelle, 8 Logikfehler, 10 grüne Varianten – 5 Logikfehler behoben (Warten je Spurstück neu, Beginn ohne besetzten Platz, ganzer Takt bei der Bahn, Sprung der Uhr, `hierher`), Zahlen als **A**, Rest vorgelegt (Bauzettel).
- Gegenproben `k3-oepnv` **43 von 43** rot (O4 auf die neue Sicht-Prüfung angepasst), `k3-strassenbahn` 29 von 29 (M09 ohne Wirkung gestrichen: `darf_setzen` sperrt den Gleiswechsel schon vor `setze`, geprüft in G11/H10).
- Gegenproben der Gesamtprüfung: **41 von 41 rot** (H01–H12, H03b und die 29 aus Lauf 13), `art/karte3/gesamt-test.txt`.
- Die Gesamtprüfung zählte Taxis der Blase als Kern-Wagen (behoben im Test). Neuer Fehler **F76** (Platzprüfung für kurze Autos an langen Wagen, Schutz vor der Blase nur am Halt, alle Szenen ohne Stau).

### Gemessen (Gesamtprüfung, 26.11.2026, Lauf 13)
- 11 Szenen, rund 63 000 Runden (35 echte Minuten) mit allen Systemen: Geld-Bilanz jede echte Sekunde 0; 0 Zusammenstöße; 0 verworfene Ereignisse (höchstens 7 je Spielminute); kein Bus, keine Bahn, kein Taxi, kein Lieferwagen im Bild erschienen oder verschwunden; alle Zähler der Kerne 0.
- Überfall am Kiosk: Beute 1 924 / 3 095 DM; Laden meldet nach 3,0 Spielminuten, Zeugen nach 23,6, Streife nach 27,4. 160 m weggehen und stehen bleiben → gesehen nach 27,8, festgenommen nach 31,3 Spielminuten (≈ 1 echte Minute). 500 m mit 5 m/s fliehen → Fahndung nach 46,7 Spielminuten vorbei.
- Warten (zu Fuß hingegangen): Bus am Markt 18 / 62 echte s; Bahn am Nordtor 35 s und **106 s** (Befund G-3); nach einem Sprung an den Halt 108 s, davon 20 s mit einer unsichtbaren Bahn am Halt. Gerufenes Taxi 44 / 55 s.
- Fahrten zusammen: Bus/Bahn/Taxi sperren sich gegenseitig; vorspulen ohne Fahndung ok (Bahn Nordtor → Endstelle +82 Spielminuten, Taxi 5,00 DM), mit Fahndung abgelehnt; Streife 1 128 Runden neben dem fahrenden Bus → keine Festnahme während der Fahrt, am nächsten Halt schon.
- 4 Spielmonate fern: Geld der Stadt 48,2 → 46,5 → 46,3 → 47,9 Mio. DM (Änderung je Monat höchstens 3,7 %); Pleiten je Monat 0, 0, 6, 9 von 305 Läden – **mit und ohne Spieler gleich** (120 Überfälle, Schutzgeld an 4 Läden, eigene Kneipe mit Waschen).
- Rechenzeit: 0,2–0,5 ms je Runde (alle Systeme; Grenze 4 ms), bei voller Last des Rechners rund 1 ms; am meisten der Verkehr, dann Leute II.
- Ladetests: `k3-gesamt-welt` ok (Probelauf Seite = Node 2622344141; Messen an allen 17 Teilen; Bus mit Fahndung ohne Festnahme während der Fahrt); nach den Änderungen in `oepnv.js`, `polizei2_probe.js` und den neuen Punkten auch `k3-geld-welt` (kennt „Test: Gesamt – …“, Prüfkriterium unverändert), `k3-polizei2-welt`, `k3-strassenbahn-welt`, `k3-mitfahren-welt`, `k3-oepnv-welt`, `k3-taxi-welt` ok.
- Prüfungen der geänderten Kerne: `k3-oepnv` 10/10 (O4 prüft jetzt den ganzen Wagen; vorher rot mit 3 Bussen), Gegenproben 43 von 44 – die eine grüne („Heck beim Entfernen“) kann nicht wirken (entfernt wird erst ab 260 m) und ist gestrichen; `k3-strassenbahn` 9/10 wie vorher (S7), Gegenproben 30/30; `k3-mitfahren`, `k3-taxi` 10/10; `k3-polizei2` 10/10 – ihre 89 Gegenproben sind nach der Änderung **nicht** neu gelaufen (abgebrochen wegen Speicher; die 89 Stellen sind alle vorhanden, eine angepasst; ohne Übergabe `fahrgast` rechnet der Kern wie vorher).
- Zweiter Prüfer: 6 Befunde ohne Quelle, 12 Prüflücken, 9 von 9 eigenen Varianten grün – eingearbeitet oder vorgelegt (Bauzettel „Zweiter Prüfer“).

### Gemessen (Prüfung Betriebe, 25.11.2026)
- Überfall: Kiosk 12 Uhr 841 DM, zweiter am selben Tag 42 DM, Spielstart 14 Uhr 1 149 DM, Tankstelle 13 Uhr 1 752 DM (Berliner Zeitung 1995: rund 2 300 DM je Tankstellenüberfall), Supermarkt 13 Uhr 5 000 DM (Obergrenze).
- Eigene Kneipe L101: Preis 270 000 DM; 40 Tage später 21 798 DM sauber abgeholt (davon 4 250 DM gewaschen nach Steuer); an die Bewohner nur noch die Löhne.
- Langlauf ohne Spieler 180 Spieltage: 29 Pleiten, im Schnitt 1,6 % der Läden je Monat (je Monat 0 0 6 9 9 5), 26 Neueröffnungen; über 12 Monate 0 0 6 9 9 5 10 7 4 1 2 2. Ohne „Nachmieter kleiner“ stieg es bis 11 je Monat (Läden, die sich nie tragen, alle 2 Monate pleite).
- Schutzgeld 26 Wochen lang jede Woche bei je 8 Läden abgeholt: Kioske 1 Pleite (L030, auch ohne Schutzgeld), Kneipen 0, Imbisse 2; rund 6 000 DM je Laden.
- Geld- und Wirtschaftsprüfung in allen Läufen 0 (kein Pfennig aus dem Nichts).
- Zweiter Prüfer: 31 Befunde, 9 grüne Fehlervarianten – behoben, als A markiert oder unten als Frage (Bauzettel, Abschnitt „Zweiter Prüfer“). Neuer Fehler **F67** (Prüfung nur im eingeschwungenen Zustand, Spielstart nicht geprüft).

### Gemessen (Prüfung Straßenbahn, 26.11.2026)
- Langlauf 8 × 260 echte s: rund 47 Bahnen erschienen, keine im Blick oder unter 110 m, keine im Blick verschwunden; rund 36 000 Lagen im Verkehr, alle auf dem Gleis (innere Spur); rund 70 Halte, keiner übersprungen, keiner vor dem eigenen Plan; fern alle Lagen = eigene Planlage ±1 m. Längstes Warten außerhalb der Halte 17 s, keine Bahn festgefahren.
- Gleiswechsel an beiden Endstellen 8,0 echte s nach der Ankunft; mit gesperrtem Gegengleis wartet sie (90 s); Autos hinter ihr sperren nicht (Fassung 1 mit `platzFrei`: Gleiswechsel 858-mal gesperrt, zwei Bahnen dahinter herausgenommen).
- **S7 rot (Befund Verkehr):** ein Zusammenstoß in 8 Läufen – ein Linksabbieger fährt an der Kreuzung Magistrale/Plattenstraße in das Heck der Bahn, deren Front die Kreuzung schon verlassen hat (Freigabe G6 sieht nur Wagen im feindlichen Bogen). Mit 12 m langen Wagen in denselben Läufen 3 Vorfälle – lange Wagen allgemein; `verkehr.js` ist in diesen Läufen nicht zu ändern.
- Ladetest: Probelauf Seite = Node; Nordtor → Bahnhof echt mitgefahren (193 m, Figur 0,00 m neben der Mitte), ausgestiegen 1,5 m neben dem Schild; Bahnhof → vorgespult bis zur Endstelle (+63 Spielminuten); Endstelle Gleiswechsel 8,0 s, ein Wagen. Ladetests `k3-mitfahren-welt`, `k3-taxi-welt`, `k3-oepnv-welt`, `k3-geld-welt` ok.
- Zweiter Prüfer: 9 Befunde „gibt es so nicht“, 7 Logikfehler, 12 Prüflücken, 8 von 10 eigenen Varianten grün – behoben oder vorgelegt (Bauzettel „Zweiter Prüfer“), alle als Mutationen übernommen.

### Gemessen (Prüfung Taxi, 26.11.2026)
- Winken: freies Taxi 80 m entfernt hält nach 12,4 echten s (82 m Weg) am nächsten freien Platz; mit 50 km/h 25 m vor dem Platz: es fährt nicht mit Vollbremsung hin (die Runde um den Block an der Prüfstraße wäre 1 493 m – kein Halt).
- Anruf: Taxi erschien 207 m entfernt außer Sicht, 394 m Weg, stand nach 80,8 echten s (Ladetest: 52,7 s, 16 m von der Zelle); an 30 Zellen sofort eine Anfahrt in 17 Fällen, längste 428 m, alle Straßen bis 250 m vom Spieler; ohne Anfahrtsweg gibt die Zentrale nach 60,5 s auf.
- Fahrt Stand Bahnhof → Altstadt (V0): 1 073 m in 175 echten s, 5,00 DM (Taxameter, eigener Weg); vorgespult Bahnhof → V7 902 m = 64 Spielminuten, 4,70 DM; → V14 1 451 m = 97 Spielminuten, 5,70 DM; → Stand Markt 824 m, 4,50 DM. Uhr = eigener Weg ÷ (0,7 × Straßentempo) ±2 Spielsekunden.
- Anteil frei: 600 gesetzte Taxis, 60,2 % frei. Warten: gerufen 60,1 s, am Ziel 20 s; Nachrücken am Stand nach 10 echten s (5 Spielminuten), im Blick nie.
- Ladetest: Probelauf Seite = Node auf den Daten der Seite; Stand Bahnhof: eingestiegen, 25 echte s mitgefahren (214 m, Figur 0,00 m neben der Mitte), vorgespult bis 15:05 (+53 Spielminuten, 4,70 DM bezahlt, 2 m neben dem Taxi); Zelle: gerufen, eingestiegen, ausgestiegen; Ladetests `k3-mitfahren-welt` und `k3-geld-welt` (kennt „Test: Taxi – …“) ok.
- Zweiter Prüfer: Gegenproben im Kurzmodus waren wertlos (alle „rot“ durch einen leeren Fall) – Fehler **F73**; 9 Befunde „gibt es so nicht“, 8 Logikfehler, 9 Testlücken, 16 grüne eigene Varianten – behoben oder vorgelegt (Bauzettel „Zweiter Prüfer“); danach 69 Gegenproben.

### Gemessen (Prüfung Mitfahren, 26.11.2026)
- Langlauf (Vorspulen Endhalt ↔ Endhalt, Linie 1, 459 Fahrten, 2 203 Abschnitte, drei Arten: entwertet, beim Fahrer gekauft, schwarz mit gemischtem Bargeld; 91 Mal an den Betriebsschluss gestoßen): Kontrolle je Abschnitt **4,1 %**; Schwarzfahren über 3 Abschnitte kostet im Mittel **7,13 DM** (Fahrschein 3,20 DM); mit Schein nie Geld; Strafe einmal je Fahrt, schwarz zuerst; Uhr beim Vorspulen = eigener Fahrplan ±2 Spielsekunden.
- Echte Fahrt L1-H03 → Endstation L1-H06 mit Verkehr: Spieler 0,00 m an der Mitte des Busses, rund 150 echte s, an L1-H04/H05 nicht hinausgesetzt, an L1-H06 schon; Tag 0, 8 Uhr: Bahnhof → Endstation L2-H04. Feierabend: Bus steht um 23 Uhr → raus an diesem Halt; Einsteigen um 22:58 mit Abfahrt danach und um 23:00 abgelehnt, nichts bezahlt.
- Ladetest: Probelauf Seite = Node; am Markt 363 m mitgefahren, an L1-H05 ausgestiegen; am Bahnhof vorgespult bis L3-H01 (+240 Spielminuten). **Nur der Ladetest fand:** die Bildschleife setzt vor jedem Vorlauf den Spieler auf die Figur – ohne Hülle um `W.vorlauf` blieb die Figur am Halt und der Bus wurde nach 255 m abgeräumt (Lehre wie F58: Node kennt die Bildschleife nicht).
- Zweiter Prüfer: 13 eigene Fehlervarianten, 9 grün, dazu 4 Logikfehler im Kern (Vorspulen nach Personalien, Einsteigen kurz vor 23 Uhr, Abfahrt außer Dienst in derselben Runde, Rundungssekunde am Betriebsschluss) – alle behoben, alle 9 als Gegenproben übernommen; Fragen unten. Ladetests `k3-oepnv-welt`, `k3-geld-welt` (kennt „Test: Mitfahren – …“, Prüfkriterium unverändert), `k3-polizei2-welt` ok.

### Gemessen (Prüfung ÖPNV I, 26.11.2026)
- Langlauf (8 × 300 echte s an Markt, Bahnhof, Endhalt L3, Zwischenhalt L1 mit gehendem Spieler; 8 und 22:30 Uhr): rund 50 Busse erschienen, keiner im Blick oder unter 110 m, keiner im Blick verschwunden; keiner übersprang einen Halt, keiner fuhr vor dem eigenen Plan des Tests; 0 Zusammenstöße mit Bus, nie auf Wohnstraße/Gasse, keiner festgefahren.
- Feinabstimmung Planfaktor (14 Läufe à 240 s an 14 Halten): 0,8 → Verspätung bei Abfahrt Median 6 s, 90 % 20 s, 69 % bis 10 echte s; **0,7 → 0 s, 16 s, 79 %** (gewählt); 0,6 → 0 s, 9 s, 92 % (aber Busse warten früh in der Spur).
- Streifen Geparkter: in Fassung 1 6 an Ecken (4 Läufe) und 82 Proben in Kurven (14 Läufe) – mit dem Parkverbot (Ecken, Kurven, Halte) 0.
- Ladetest: Fahrplan der Seite = Node auf denselben Daten (0,000 s), gegen das volle Spurnetz gleicher Umlauf (Rundung ≤ 1,05 Spielsekunden); Probelauf gleich; an allen drei Sprungpunkten Bus außer Sicht erschienen (231–255 m), 8 s gestanden, gezeichnet; Fahrschein gekauft.
- Zweiter Prüfer: 19 Befunde, 10 von 12 eigenen Fehlervarianten grün – behoben (Kern, Prüfung) oder vorgelegt (Bauzettel „Zweiter Prüfer“); danach 42 Gegenproben rot. Neuer Fehler **F72** (Gegenproben, die nichts ändern können; Test prüfte Abfahrt gegen Felder des Kerns).

### Gemessen (Prüfung Polizei II, 26.11.2026)
- Festnahme (echte Sekunden ab Start, Spieler steht): Streife 35 m hinter ihm 4,6 s; 20 m vor ihm (wendet) 6,1 s; 35 m vor ihm 9,9 s; Spieler 12 m neben der Spur (Beamte laufen) 4,3 s, 22 m 7,7 s, 39 m nie.
- Gehweg zur nächsten Spurlinie: Median 3,5 m, 95 % 5,9 m, 1,4 % über 20 m (3 000 Gehwegstücke); am Sprungpunkt am Markt 9 m – ohne Aussteigen der Beamten war dort keine Festnahme möglich (Ladetest).
- Grenzen beidseitig: Kleidungsladen 7,9/8,1 m, Mo 6:59/7:00/18:29/18:30, Sa 13/15 Uhr, So; Lackierer 14,9/15,1 m, 0,9/1/3 m/s, 30 Spielminuten ±10 Spielsekunden, 10 Lackierungen nie die alte Farbe; Unterschlupf 4,9/5,1 m; Enttarnen 9,9/10,1 m, 19/21 s, nicht am Stück; Festnahme 7,9/8,1 m, 2,9/3,25 s, SEK 14,9/15,1 m; Blickkontakt 0,3/0,7 s; Nacht 30 m (23 Uhr kein Zugriff, 14 Uhr schon); Sitzen 5:50 → selber Morgen, 6:10 → nächster.
- Kaution: genau 500 DM geht, 499,99 DM mit 10 000 DM auf dem Konto nicht; Schwarzgeld zuerst; Geld-Prüfung 0.
- Polizei I mit und ohne Polizei II gleich (Prüfsumme je halbe Sekunde), Sichtungen gleich oft; `polizei.js` unverändert.
- Ladetests: `k3-polizei2-welt.cjs` ok (Probelauf Seite = Node 3409407319; am Markt Waffe + Ware, Fahndung, „Streife hierher“ → Zugriff, Festnahme, Figur an der Wache, Zettel „In Gewahrsam“, bis morgen sitzen → frei 08:00; Unterschlupf rein/raus; Lackierer: Farbe 1 → 6). Siehe Abschnitt „Läufe“ für die übrigen.
- Zweiter Prüfer: 16 Befunde, **27 von 28** eigenen Fehlervarianten grün – alle behoben oder vorgelegt (Bauzettel „Zweiter Prüfer“), alle 27 als Mutation dazu; danach 89 Gegenproben. Neuer Fehler **F71** (gemeinsame Daten zwischen Fällen, nur ideale Stellen).

### Gemessen (Prüfung Polizei I, 26.11.2026)
- Melder: im Mittel 85 m bis zur nächsten Zelle (8 Startorte, 7 an einer Zelle, 1 an der Wache) – rund 47 echte Sekunden = 24 Spielminuten bis zum Anruf, dann 2 Spielminuten Gespräch; Gehzeit wie Weg ÷ 1,8 m/s (±8 %).
- Eintreffzeit (Meldung → erste Streife am Ort), 40 Einsätze zu 3/9/14/20 Uhr, Tag 0 dabei: Median 22,8 Spielminuten (10 % 12,0, 90 % 37,9); Fahrzeit genau wie die eigene Wegsuche des Tests (±5 %). Vergleich: Bochum 2014 15:20 min ab Alarmierung (echte Minuten; hier Spielminuten, siehe Fragen).
- Einheiten: 21 452 Lagen geprüft, alle auf einer Fahrbahn (höchstens 0,5 m neben der Spurlinie).
- Suche: 12 Fahndungen bis zum Ende verfolgt – letzter Ort fest, alle Suchziele im Umkreis, Ende 20 Spielminuten nach der Meldung bzw. Ankunft; auch mit dem Spieler 250 m daneben (andere Kleidung) sucht die Polizei am letzten Ort.
- Sicht: 30 Fälle (39/41 m am Tag, 23/25 m um 21 und 23 Uhr, Wand bei stehender und fahrender Einheit, Tat bei 25/33 m am Tag und 17/19 m nachts); erkannt spätestens nach 16 Runden (0,53 s).
- Ladetests der Probe-Spieldatei: `k3-polizei-welt.cjs` ok (Probelauf Seite = Node 1928996978; Überfall am Kiosk → Laden meldet, Stufe 1, Streife im Einsatz; Melder an der Zelle am Markt meldet), `k3-npc2-welt`, `k3-betriebe-welt`, `k3-wirtschaft-welt`, `k3-lieferwagen-welt` ok; `k3-geld-welt` kennt die neuen Punkte „Test: Polizei – …“ (Prüfkriterium unverändert, wie in Lauf 6). **`k3-npc-welt.cjs` ist rot** im Fall „Überfall am Kiosk“: bis 21:21 Uhr kommt niemand bis 20 m an den Spieler, der Überfall hat 0 Zeugen – **mit der Probe-Spieldatei aus Lauf 6 (Commit 7382d66) genau gleich** (gleiche Uhrzeit, gleiche Zahlen), also nicht durch Polizei I; in Lauf 6 als ok gemeldet. Ursache offen (Vorbedingung F69 wartet bis 900 Schritte, dann geht der Test trotzdem weiter) – nächster Lauf: Vorbedingung als Fehler „Fall leer“ werten und eine belebtere Stelle oder Uhrzeit wählen.
- Zweiter Prüfer: 33 eigene Fehlervarianten, **26 grün** – alle behoben (Prüfung erweitert, 31 neue Gegenproben), danach 73 von 73 rot. Neuer Fehler **F70** (Prüfung nur einseitig, nur Ruhezustände, Spieler immer fern).

### Gemessen (Prüfung NPC II, 26.11.2026)
- Überfall an der belebtesten Stelle am Markt (faktor 3): 3 Zeugen → 3 Beförderte, keiner ohne Kontakt (105 Läufer); Gerücht in der Altstadt 18, sonst 0; am nächsten Tag in 2 Viertel getragen; nach 7 Tagen die Hälfte.
- Ansprechen, mag +50, jähzornig: freundlich rund 72 %; mag −60, ängstlich: abweisend 56 %, ausweichen 25 %. Bedrohen, ängstlich: nachgeben 62 %, fliehen 23 %, melden 12 %; mutig und jähzornig (Geld her): stellt sich 61 %.
- Raub: 327 Raube mit Nachgeben über drei Gegenden (einfach 221, arm 91, wohlhabend 15), Beute immer im Rahmen und genau aus dem Haushalt; Bestechen 300 Fälle genau nach der Schwelle; Geld-Prüfung 0.
- Plaudern: im Mittel 3,7 % der Läufer am Markt (`p_fremd` 0,06 → 7,7 %, 0,04 → 7,0 %, 0,02 → 5,5 %, 0,01 → 3,7 %).
- Benannte sichtbar: am belebtesten Grün (G:38) 15–17 Uhr 10 Auftritte in 2 Spielstunden, höchstens 7 zugleich; in der ganzen Stadt sind zu jeder Stunde nur 0–21 Benannte zu Fuß unterwegs.
- Freunde: im Mittel 5,5 je Benanntem, höchstens 9.
- Probe-Spieldatei: Benannte zählen bei der Zahl der Läufer um den Spieler mit (sie sind Leute auf der Straße); am Markt um 15 Uhr sind bis 8 der rund 36 Läufer Benannte, die Namenlosen in der Nähe also etwas weniger. Die Ladetests NPC I und Geld warteten bzw. zählten deshalb falsch: NPC I wartet jetzt bis 900 s auf Zuschauer und vor dem Kiosk-Überfall auf jemanden bis 20 m (Vorbedingung, F69), Geld kennt die neuen Punkte „Test: Leute II – …“ – beide wieder ok, die Prüfkriterien sind unverändert.
- Zweiter Prüfer: 24 Befunde, 15 von 18 eigenen Fehlervarianten grün – behoben oder unten als Frage; danach 56 von 56 Gegenproben rot. Neuer Fehler **F69** (Vorher-Stand als Verweis, verworfene Ereignisse, leere Fälle).

### Gemessen (Prüfung NPC I, 25.11.2026)
- Wahrnehmung: in 334 Ereignissen an 5 Stellen × 3 Uhrzeiten für jeden Läufer selbst nachgerechnet – 0 reagierten, ohne wahrnehmen zu können, 0 fehlten.
- Langlauf (alle Typen gemischt, 5 Stellen × 3 Uhrzeiten): beim Überfall am Laden fliehen 46 % der Wahrnehmenden, 22 % rufen die Polizei, 18 % schauen, 8 % gaffen, 3 % mischen sich ein; beim Streit ignorieren 33 %, schauen 18 %, gaffen 16 %, mischen sich ein 19 %, fliehen 10 %; bei „Gefahr“ fliehen 38 %, schauen 42 %.
- Überfall, ängstlicher und gesetzestreuer Typ: fliehen 58 %, Polizei rufen 23 %, einmischen 0 %; jähzorniger und mutiger Typ: einmischen 8 %, fliehen 24 %, melden 25 %.
- Streit mit mindestens 3 Sehenden (436 Fälle, im Mittel 4,3 Sehende): in 89 % mischt sich mindestens einer ein (Philpot 2019: 91 % aller Konflikte).
- Auto mit 50 km/h auf einen Läufer zu: er weicht bei 14,5 m aus, von 0,6 auf 2,1 m neben der Bahn; von hinten erst ab 11 m (gehört).
- Flucht an einer offenen Ladentür hinein 34 % (Ziel 40 %), an Wohnhaustüren nie.
- Dichte der Läufer (Hauptspiel): an der belebtesten Stelle am Markt im Schnitt 1,4 Läufer je 15-m-Feld – große Zuschauermengen gibt es heute kaum.
- Zweiter Prüfer: 27 Befunde, 10 grüne Fehlervarianten – behoben oder unten als Frage; danach 40 von 40 Gegenproben rot. Neuer Fehler **F68** (Gegenproben zählten, obwohl der verfälschte Kern nicht lud).


## Anhang B – Offene Fragen im Wortlaut der Läufe (nach System)
- **Prüflücken (10b Teil 2, Lauf 15):** (a) Befund Leute II: ist die Zahl der Benannten voll (3 000), nimmt ein Zeuge Bestechungsgeld, schweigt aber nicht – soll er dann ablehnen oder als Namenloser schweigen? (b) Taten von Polizei II (Uniform, Enttarnen) haben keine Ereignisnummer – Messen zeigt für sie keine Minuten bis zur Meldung. (c) Spurwechsel beim Einsetzen – **in Lauf 17 geprüft und berichtigt** (bei besetzter Zielspur wartet er jetzt wie überall; vorher fuhr er unsichtbar weiter).
- **Feinabstimmung (10b, Lauf 14):** (a) Gebaut ist „fern an der Stelle warten“ statt „dahinter einsetzen“ – so? (b) Ein wartender Wagen wartet im Blick weiter: steht er laut Fahrplan an deinem Halt, siehst du bis zu einem halben Takt eine leere Haltestelle (vorher fuhr er unsichtbar weiter) – was ist dir lieber? (c) Fahrende Busse/Bahnen schützt der Kern jetzt vor dem Aufräumen der Blase (in ÖPNV I war das bewusst nur am Halt, wegen zweier langer Wagen, die sich an der Ampel sperren) – so lassen? (d) Pleiten 18–19 % der Läden im Jahr (echt eher 1–2 %): seltener (Not 30 statt 14 Tage), Ursache in den Daten beheben, oder so lassen? (e) Überfälle wirken kaum auf Pleiten (2 von 10 Opfer-Läden in 12 Monaten, ohne Spieler 0) – stärker?
- **Gesamtwelt (10a):** (1) Befund G-3: behoben in Lauf 14 (siehe oben). (2) Befund G-4: 120 Überfälle in 4 Monaten machen keinen Laden zusätzlich pleite – soll ein Überfall stärker schaden (Frage Betriebe (1))? (3) Pleiten 0–3 % je Monat sind laut zweitem Prüfer viel zu hoch für echte Insolvenzen (1–2 % im Jahr; unsere Quelle zählte Gewerbeabmeldungen) – Läden seltener pleite gehen lassen? (4) Festnahme als Fahrgast nur im stehenden Bus/Taxi – so? (5) Wer nach einem Überfall nur 160 m weggeht und stehen bleibt, ist nach rund 1 echten Minute festgenommen – zu schnell, richtig? (6) Draufsicht mit großer Kamerahöhe: alles gilt als „im Blick“, dann erscheinen keine Busse/Taxis mehr (nicht geprüft). (7) Befund G-5 für den Verkehr-Chat: Blase prüft „außer Sicht“ nur an der Nase.
- **Straßenbahn (9c):** (1) Die Karte hat keine Wendeschleife: heute Zweirichtungswagen mit Gleiswechsel als Sprung (das Vorbild KT4D war ein Einrichtungswagen, in der DDR waren Schleifen üblich) – Schleife an Nordtor und Endstelle in die Karte (Generator)? (2) Takt 30 Spielminuten (1 echte Minute, 6 Wagen auf 968 m) – dichter als jede echte Linie; so lassen fürs Spielgefühl? (3) Wende 20 s, Betrieb 5–23 Uhr, Fahrpreis 3,20 DM, Automaten an den Halten – 1996 nicht belegt. (4) Autos fahren mit voller Fahrt rechts an der haltenden Bahn vorbei (StVO § 20 Abs. 2: Schrittgeschwindigkeit, notfalls warten) – braucht der Verkehr diese Regel? Vorrang der Bahn an Ampeln? (5) Befund Verkehr: Linksabbieger fahren in das Heck langer Wagen (Bahn, Bus, Lkw), deren Front die Kreuzung schon verlassen hat (Freigabe G6). (6) Gleise und Oberleitung als Bild, Haltestelleninsel, zweite Linie, Umsteigen mit einem Schein – später?
- **Taxi (9b):** (1) Halten nur am freien Bordsteinplatz – oder auch am Fahrbahnrand / in zweiter Reihe (dann hielte auch an Hauptstraßen eins; 33 von 162 Zellen haben heute keinen Platz bis 40 m)? (2) Tarif 3,00 DM + 1,93 DM/km (Zahlen des alten Spiels, für 1996 im Netz nicht belegt), Nachttarif nach der Abfahrtszeit, kein Sonn-/Feiertagstarif, kein Wartezeit-Tarif – so? (3) 8 % Taxis im Verkehr (GTA 3) – in einer Stadt um 80 000 waren es 1996 weit unter 1 %; so lassen für das Spielgefühl? (4) Losfahren nur mit dem Grundpreis bar; reicht es am Ende nicht, bleibt die Forderung offen – Folgen (Fahrer ruft Polizei, Vorkasse)? (5) Anruf aus der Zelle kostenlos (1996 kostete ein Ortsgespräch Geld) – Gebühr? (6) Ziele nur Viertel und Stände; „eigene Markierung, nächster Laden je Art, eigene Immobilie, auf der Karte zeigen“ (altes Spiel) später? (7) Freie Taxis parken am Ziel wie jedes Auto der Blase, statt zum Stand zurückzufahren. (8) Fahrer als Figur, Sicht „hinten im Taxi“, Taxameter als Bild (erfahrungen.md 4) – später?
- **Mitfahren (9a):** (1) Fahrpreis 3,20 DM ist Berlin 1993 – Preis einer Stadt um 80 000 im Jahr 1996 nicht belegt; beim Fahrer gleich teuer? (2) Kontrolle 4 % je Abfahrt ist eine Spielzahl (Quellen nennen nur Schwarzfahrer-Anteile um 2–5 %). (3) Nach 60 DM gilt die Fahrt als bezahlt; ohne Geld „Personalien“ und am nächsten Halt raus – 1996 eher Zahlungsaufforderung mit Frist; Folgen einer offenen Forderung (Mahnung, Polizei)? (4) Schein gilt eine Fahrt ohne Umsteigen – mit Umsteigen (1 Stunde)? (5) Vorspulen nur bis zur nächsten Endstation, nur ohne Fahndung; einsteigen geht mit Fahndung – so? (6) Kamera im Bus: man sieht den Kasten von innen; eigene Sicht im Bus (wie „Hinten im Taxi“, erfahrungen.md 4)? (7) Wartende Fahrgäste und Kontrolleure als Figuren (R22) – später?
- **ÖPNV I:** (1) Takt 60 Spielminuten (2 echte Minuten) statt 15–30 Minuten wie 1996 – auf der Spieluhr wirkt der Fahrplan dünn, im Spiel ist die Wartezeit rund 1 echte Minute; so lassen? (2) Betrieb nach der Uhr (5–23 Uhr an jedem Halt; um 5 Uhr sind alle Busse auf ihrer Lage, um 23 Uhr rücken sie ein) statt „erster Bus fährt vom Endhalt los“ – eine Runde dauert in Spielzeit 5–7 Stunden. (3) Der haltende Bus und die Wende (20 s) stehen in der Spur, der Verkehr dahinter wartet – Haltebuchten in der Karte? (4) Wende-Abschnitte bis 1,5 km ohne Halt. (5) Fahrpreis 3,20 DM (Berlin 1993) – für eine Stadt um 80 000 eher weniger? Automaten an Endhalten, Markt, Bahnhof oder nur beim Fahrer? (6) Halt 8 echte s (= 4 Spielminuten) – in echt 15–30 s. (7) Parkverbot an 159 Plätzen entlang der Linien – so lassen? (8) Kein Bus in die Altstadt (nur Gassen). (9) Befund Verkehr: Heck langer Wagen nach dem Bogen gerade nach hinten über die Kreuzung; lange Wagen sperren sich an Ampeln (G12/G13); kein Überholen haltender Busse.
- **Ladetest NPC I (`k3-npc-welt.cjs`), Kiosk-Fall:** Ursache gefunden (Lauf 8): am Sprungpunkt-Kiosk L099 kommt auch um 14–15 Uhr niemand bis 20 m mit freier Sicht vorbei – er liegt 152 m von der belebtesten Stelle am Markt, alle Kioske mit Tür liegen mindestens 99 m davon entfernt (L100). Der Test stellt jetzt die Uhr auf 14 Uhr und meldet „Fall leer“, statt ohne Zuschauer weiterzulaufen. Vorschlag für den nächsten Lauf: den Sprungpunkt „Test: Leute – Überfall mit Zeugen (Kiosk)“ an L100 legen und messen, oder mehr Läufer vor Läden (Frage NPC I (4)).
- **Polizei II:** (1) Lackieren in 30 Spielminuten mit gleichem Kennzeichen – GTA-Gefühl so lassen? (2) Uniformen anderer Einsatzkräfte (Feuerwehr, Rettung) und der „abgestellte Einsatzwagen“ als eigener Ort? Eine Wäscherei hat die Karte nicht (Waschsalons verworfen). (3) Beschreibung als „zuletzt gesehen“ (ein Auto, eine Kleidung) oder als Liste? (4) Kaution verfällt (kein Gericht, keine Rückzahlung) – Strafe/Gericht später? Kaution nur bar – oder auch vom Konto (Anwalt, Angehörige)? (5) Sitzen: vor 6 Uhr festgenommen → selber Morgen 8 Uhr, ab 6 Uhr → nächster Morgen (Sprung von 2 auf 26 Stunden). (6) Unterschlüpfe sind zwei Platzhalter-Wohnungen – eigene Wohnung kommt mit Immobilien. (7) Polizisten zu Fuß als Figuren (heute nur ein Abstand, der schrumpft). (8) Festnahme nach 3 s bis 8 m – oder kürzer/näher?
- **Polizei I:** (1) Polizeiwagen als Autos im Verkehr (mit Blaulicht, Vorfahrt) statt Marken – dazu muss `verkehr.js` etwas lernen (Verkehr-/Fahren-Chat)? (2) Zeitmaß: Melder und Streifen bewegen sich in echten Sekunden, Fristen laufen in Spielzeit (1 s = 30 Spielsekunden) – eine Meldung dauert so rund 25 Spielminuten, die Streife rund 23 Spielminuten; so lassen (GTA-Gefühl: knapp eine Minute bis die Polizei da ist) oder Melder und Streife „schneller“ rechnen? (3) Nur eine Wache für 82 592 Einwohner (Karte); mehr Reviere? Ist das Haus am Ort „Wache“ wirklich als Wache gemeint? (4) Zelle besetzt: der Nächste wartet, statt zur nächsten freien zu gehen. (5) Handys 1996 (wenige Geschäftsleute) – sollen manche sofort anrufen können? (6) Ein Zeuge, der in einen Laden flieht, ruft von drinnen an (Annahme: Laden hat Telefon). (7) Laden-Regel „ruft nicht an, solange der Täter davor steht“ ist eine Spielregel. (8) Rolle des SEK (steht bereit, Zugriff kommt mit Paket 7?). (9) Polizei je Schicht des Viertels (alte Idee) verworfen – so lassen?
- **NPC II:** (1) Raub nimmt das Geld aus dem Haushalt (`hh:<Haus>`) statt aus einer eigenen Tasche je Person – eigene Tasche (ein Topf mehr je Beförderten)? (2) Benannte sind auf der Straße selten (3 % der Einwohner, meist drinnen); soll man Beförderte gezielt wiedertreffen (z. B. sie öfter vor ihrem Haus zeigen)? (3) „Aus den Zahlen seines Hauses“ heißt hier Wohnung und Schicht vom Haus, Arbeit und Plan von einem Vorbild im Viertel; für die 285 wohlhabenden Häuser gibt es kein Vorbild dieser Schicht – wohlhabende Benannte anlegen? (4) Tiefe: „kennt dein Gesicht“, Hörensagen und Deckel beim Gerücht gehen etwas über „mag / mag nicht, letzter Vorfall“ hinaus – so lassen? (5) Wirkung der Erinnerung auf Preise und Läden ist nicht gebaut. (6) Sätze für Ansprechen, Bedrohen, Bestechen (Platzhalter `[freundlich]` …) vom Projektinhaber.
- **NPC I:** (1) „Einmischen“ ist hingehen und stehen – soll es beruhigen, trennen, schimpfen sein (Sprüche vom Projektinhaber), beim Überfall auch angreifen (Kampf später)? (2) „Jung“ wirkt noch nicht; Alter hängt nicht an der Uhrzeit. (3) Ausweichen höchstens 1 m neben der Gehweglinie – Gehwege haben in den Daten keine Breite, ob dort Platz ist, ist nicht gemessen. (4) Zuschauer sind selten (Läufer-Dichte des Hauptspiels) – mehr Läufer an Plätzen und vor Läden? (5) Ladenpersonal (Benannte drinnen) als Zeuge eines Überfalls – Paket 6? (6) Wer durch eine Tür flieht, ist danach weg (Paket 5 könnte ihn als Benannten wiederkommen lassen).
- **Betriebe:** (1) „Überfall leert die Kasse“ – hier nur der Tresen (höchstens 5 000 DM), das Geschäftsgeld bleibt; soll ein Überfall den Laden stärker treffen (ganze Kasse, dann eher Pleite)? (2) Preise eigener Betriebe sind hoch (Kneipe 270 000 DM, eine Bäckerei hätte 875 800 DM gekostet), weil Wirtschaft I hohe Spannen hat – Preise deckeln oder Wirtschaft I nachjustieren? (3) Kauf nur mit sauberem Geld: ohne Jobs (später) kommt sauberes Geld heute nur über den Entwickler-Knopf – so gewollt („erst arbeiten, dann kaufen“)? (4) Bank-, Post- und Gewerbe-Überfall als eigener Heist später? Tankstellen-Pächter erpressbar? (5) Verkauf des eigenen Betriebs, Leerstand selbst pachten, Personal und Preise im eigenen Laden? (6) Schutzgeld „groß“ (1 000 DM) trifft heute keinen Einzelladen.
- **Lieferwagen:** Halten in zweiter Reihe; Ladezonen oder Rampen (L019, L031, L032 ohne Lkw); getrennte Lieferanten je Ware; Bäckerei früher (5–7 Uhr); Ausparken springt 2 m zur Spur.
- **Befund Verkehr (für den Verkehr-/Fahren-Chat):** Lkw-Rechteck schwenkt beim Abbiegen mit dem Heck zum Bordstein und streift Geparkte nahe der Kreuzung.
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** rund 30 Bankstellen nach Quellen, die Karte hat 3 Banken und 1 Post; Kaufkraft übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (in den Bauzetteln mit **A** markiert).

## Anhang C – Alle Sprungpunkte zum Ansehen (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Gesamt – Bus wechselt beim Einsetzen die Spur (behoben)“** (neu, Lauf 17) – rund 150 m weggehen, Rücken zum Stück, 1–2 echte Minuten warten, zurück: der Bus steht nie in einem Auto, fährt in der Abbiegespur, taucht nicht vor deinen Augen auf.
- **„Test: Gesamt – Endhalt Linie 1 (verspäteter Bus steht 8 s)“** (neu, Lauf 15) – „ÖPNV (Probe)“ → „Nächster Bus hierher“, sofort rund 100 m weggehen und dem Halt den Rücken zukehren, nach rund einer Minute zurück: der Bus steht noch rund 8 s am Halt (vorher fuhr ein verspäteter Bus, der außer Sicht ankam, sofort weiter). Und am Markt: „Messwerte zeigen“, zwei Läden nebeneinander überfallen – jede Meldung steht jetzt mit der Zeit seit ihrer Tat im Zettel.
- **„Test: Gesamt – Markt (alles zusammen, Messwerte)“** – Entwickler-Menü „Messwerte (Probe)“ → „Messwerte zeigen“: Zettel links oben (Rechenzeit, Ereignisse, Warten am Halt, Meldungen, Fahndungen, Geld der Stadt). Warten, bis der Bus kommt; dann bei „Betriebe (Probe)“ einen Überfall machen und weggehen – Meldung (3 Spielminuten) und Fahndung erscheinen. Läuft es auf deinem Rechner flüssig? Die Rechenzeit je Runde steht im Zettel.
- **„Test: Gesamt – Nordtor (Bahn hinter Autos, behoben)“** – hingehen und warten (nicht „Bahn hierher“): kommt die Bahn jetzt in rund 1 echten Minute? Fällt eine Bahn auf, die „aus dem Nichts“ nah auftaucht oder die man nie sieht? (Lauf 14: gemessen 5–56 s.) Beim Bus am Markt („Test: Gesamt – Markt …“) gemessen 3–18 s statt bis 128 s.
- **„Test: Gesamt – Bus mit Fahndung (keine Festnahme während der Fahrt)“** – „Fahndung hier“, in den Bus, „Streife hierher“: während der Fahrt keine Festnahme, am Halt schon. Ist das so gewollt?

- **„Test: Straßenbahn – Nordtor (Endstelle Süd)“** – Entwickler-Menü „Straßenbahn (Probe)“ → „Nächste Bahn hierher“, warten, bis sie steht (langer heller Kasten in der Straßenmitte), „Bahn: einsteigen mit Fahrschein“; echt mitfahren bis zum Bahnhof und „Bahn: aussteigen“, oder „vorspulen bis zur Endstelle“. Am besten in der Sicht „1 · Von oben“.
- **„Test: Straßenbahn – Bahnhof“** – achte darauf, dass die Autos auf dem Gleis hinter der haltenden Bahn warten und die äußere Spur weiterfährt.
- **„Test: Straßenbahn – Endstelle Nord (Gleiswechsel)“** – die Bahn hält an der Ankunft, springt nach 8 s auf das Gegengleis und wendet: reicht das als Platzhalter, oder soll die Karte eine Wendeschleife bekommen?
- Worauf achten: Ist eine Bahn je echte Minute zu dicht (auf 1 km fahren 6 Wagen)? Fühlt sich die Bahn als Rückgrat neben den Bussen richtig an? Soll der Schein für Bus und Bahn gemeinsam gelten?

- **„Test: Taxi – Stand am Bahnhof“** – an ein stehendes Taxi (heller Kasten, 25–30 m neben dem Halt) bis 5 m heran, „Taxi (Probe)“ → „Einsteigen“, Ziel wählen, „Losfahren“: du fährst echt mit (Zähler im Zettel rechts); „Aussteigen“ an einer Ampel oder „Vorspulen bis zum Ziel“. Am besten in der Sicht „1 · Von oben“.
- **„Test: Taxi – Telefonzelle (Taxi rufen)“** – „Taxi rufen“, warten (rund 1 echte Minute), dann einsteigen.
- **„Test: Taxi – Straßenrand (winken)“** – warten, bis ein Taxi mit hellem Dachschild zu sehen ist, dann „Taxi winken“.
- Worauf achten: Ist eine Minute Warten auf das gerufene Taxi richtig? Ist der Preis (rund 5 DM für 1 km) glaubhaft? Fehlt das Halten in zweiter Reihe (heute nur am freien Bordsteinplatz – an Hauptstraßen ohne Parkstreifen hält keins)? Will man immer vorspulen, oder fährt man gern mit?

- **„Test: Mitfahren – Halt am Markt (Linie 1)“** – „ÖPNV (Probe)“ → „Nächster Bus hierher“, warten, bis er steht; dann „Mitfahren (Probe)“ → „Einsteigen mit Fahrschein“ (ohne Schein kaufst du beim Fahrer). Mitfahren bis L1-H05 und „Aussteigen“, oder „Vorspulen bis zur Endstation“. Am besten in der Sicht „1 · Von oben“ (in der Schulter-Sicht sieht man den Kasten von innen).
- **„Test: Mitfahren – Bahnhof (Linie 3, Endstation)“** – einsteigen ohne Fahrschein, „Kontrolleure: immer“ – bei der Abfahrt kostet es 60 DM; mit „Geld (Probe)“ das Bargeld leeren: Personalien, am nächsten Halt raus.
- Worauf achten: Fühlt sich echtes Mitfahren (ein Halt rund 40–80 echte s) richtig an, oder will man fast immer vorspulen? Ist 4 % Kontrolle je Abfahrt (rund jede 9. Fahrt über 3 Halte) „gelegentlich“? Soll man mit Fahndung überhaupt einsteigen dürfen?

- **„Test: Bus – Haltestelle am Markt (Linie 1)“** – Zettel rechts unten: nächste Abfahrten (Spieluhr und echte Sekunden). Warten oder Entwickler-Menü „ÖPNV (Probe)“ → „Nächster Bus hierher“: der Bus erscheint außer Sicht, fährt im Verkehr her, hält 8 s in der rechten Spur, fährt weiter. „Fahrschein kaufen“ (3,20 DM).
- **„Test: Bus – Bahnhof (Linien 2 und 3)“** – Umsteigeort; achte darauf, dass der Verkehr hinter dem haltenden Bus wartet und nichts durch ihn hindurchfährt.
- **„Test: Bus – Endhalt Platte West (Linie 2)“** – Endhalt mit Wende (20 echte s, holt Verspätung auf).
- Worauf achten: Ist eine echte Minute Warten im Mittel richtig (Takt 2 echte Minuten = „stündlich“ auf der Spieluhr)? Wirkt der Bus, der den Verkehr hinter sich aufhält, richtig (es gibt keine Haltebuchten und kein Überholen)? Reicht der Kasten mit Dachstreifen als Platzhalter? Fährt ein Bus nach dem Abbiegen mit dem Heck über die Kreuzung (Befund Verkehr)?

- **„Test: Polizei II – Festnahme (Streife kommt)“** – Entwickler-Menü „Polizei II (Probe)“ → „Waffe + Ware dazu“, „Fahndung hier“, dann „Polizei (Probe)“ → „Streife hierher“: sie erkennt dich, fährt heran, die Beamten steigen aus; stehen bleiben = nach 3 s festgenommen, du stehst vor der Wache (Zettel links: Kaution oder bis morgen sitzen). Probier: weglaufen (sie folgt), um eine Ecke (nach 10 s sucht sie wieder).
- **„Test: Polizei II – Lackierer“** – einsteigen (F), „Fahndung hier“ im Auto, „Lackieren“, „30 Spielminuten warten“: neue Farbe, die Beschreibung passt nicht mehr.
- **„Test: Polizei II – Kleidungsladen“** – „Fahndung hier“, „Kleidung kaufen“: die Polizei sucht die alte Kleidung; mit „Streife hierher“ davor kennt sie die neue.
- **„Test: Polizei II – Unterschlupf (Markt)“** – „Fahndung hier“, „Unterschlupf: rein“, „30 Spielminuten warten“: Fahndung vorbei; mit einer Streife davor ist er verbrannt.
- **„Test: Polizei II – Wache (Uniform, Gewahrsam)“** – „Uniform nehmen“, dann „Fahndung hier“ und „Streife hierher“: sie erkennt dich nicht, bis sie 20 s bei dir ist.
- Worauf achten: Sind 3 Sekunden bis zur Festnahme richtig (GTA: sofort bei Berührung)? Reicht „Beamte laufen 30 m“? Ist der Lackierer mit 30 Spielminuten (1 echte Minute) zu schnell oder richtig? Sind 500 / 2 000 / 5 000 DM Kaution richtig, und „bis morgen sitzen“ als Alternative?

- **„Test: Polizei – Überfall am Kiosk (Zeugen melden)“** – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“, dann weggehen: Zeugen (türkis) gehen zur nächsten Zelle (graue Säule), der Laden ruft nach 3 Spielminuten an, eine Streife (blaue Marke) kommt mit Blaulicht und sucht um den Tatort. Zettel links unten: Stufe, Punkte, letzter Ort, Beschreibung, Melder, Einheiten. Probier: einem Melder folgen und neben ihm stehen bleiben (er bleibt stehen); ihn unter „Leute II“ bedrohen (er schweigt); im Menü „Polizei (Probe)“ die Kleidung wechseln und an einer Streife vorbeigehen („Streife hierher“).
- **„Test: Polizei – Telefonzelle am Markt“** – „Leute (Probe)“ → „Streit hier“ oder „Leute II“ → „Bedrohen“: wer die Polizei ruft, kommt meist zu dieser Zelle; ist sie besetzt, wartet der Nächste.
- **„Test: Polizei – Wache“** – wer hier näher ist als an einer Zelle, geht durch die Tür der Wache.
- Worauf achten: Ist die Zeit bis zur Meldung (rund 50 echte Sekunden) und bis zur Streife (noch einmal rund 45 echte Sekunden) zu lang oder richtig für „Flucht vom Tatort ist möglich“? Reicht 40 m zum Erkennen? Fühlt sich „Kleidung wechseln und vorbeigehen“ richtig an?

- **„Test: Leute II – Markt (ansprechen, bedrohen, bestechen)“** – warten, bis jemand bis 3 m herankommt, dann Entwickler-Menü „Leute II (Probe)“ → Ansprechen / Bedrohen / Geld her / Bestechen 20–100 DM. Der Zettel rechts unten zeigt, wer er jetzt ist (Benannter N…, Vorbild, ab wann sein Plan gilt), was er von dir hält und das Gerücht im Viertel. Danach „Betriebe (Probe)“ → Überfall am Kiosk: Zeugen werden Benannte, das Gerücht steigt; „1 Spieltag vorspulen“ trägt es in andere Viertel.
- **„Test: Leute II – Benannte im Grün (15 Uhr)“** – im Menü „Uhr auf 15:00“: Benannte kommen außer Sicht dazu (weißes Kästchen) und gehen, wenn ihr Plan es sagt. Hellblaue Kästchen: Leute, die plaudern.
- Worauf achten: Sind die Antworten glaubhaft verteilt (ein Gegrollter weicht aus, ein Ängstlicher gibt nach)? Reicht „mag“ als eine Zahl? Plaudern zu oft oder zu selten (jeder 27. Läufer am Markt)? Sieht man Benannte zu selten, um sie wiederzuerkennen?
- **„Test: Leute – Markt (Streit, Gefahr)“** – warten, bis Leute nah sind, dann Entwickler-Menü „Leute (Probe)“ → „Streit hier (laut)“: Kästchen über den Köpfen (gelb schaut/gafft, orange mischt sich ein, rot flieht, blau ruft Polizei); dann „Gefahr hier“: die meisten fliehen, Panik steckt an. Zettel rechts: was gerade los ist und die Werte des nächsten Läufers (Gruppe, Angst, Jähzorn, Gesetz).
- **„Test: Leute – Überfall mit Zeugen (Kiosk)“** – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“; danach zeigt der Zettel die Zeugen (sahen es, können dich beschreiben, wollen melden).
- **„Test: Leute – Auto auf Leute zu“** – einsteigen (F), mit 20–50 km/h auf Leute auf dem Gehweg zu: sie springen auf die andere Seite des Gehwegs.
- Worauf achten: Fühlen sich die Anteile richtig an (beim Überfall flieht knapp jeder Zweite, jeder Fünfte ruft die Polizei, kaum einer mischt sich ein)? Mischen sich bei einem Streit zu viele ein (jeder Fünfte, der es wahrnimmt)? Reicht der Schritt zur Seite (1 m) oder soll ein Hechtsprung her?
- **„Test: Betriebe – Kiosk“** – Entwickler-Menü „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“: Zettel links zählt herunter, Beute blendet als Bargeld ein (Portemonnaie P: schwarz). Dann „Schutzgeld fordern“, „1 Spielwoche vorspulen“, „Schutzgeld abholen“.
- **„Test: Betriebe – Kneipe“** – im Menü „Geld (Probe)“ sauberes Geld dazu, dann „Betrieb kaufen“, „1 000 DM Schwarzgeld einlegen“, ein paar Tage vorspulen, „Einnahmen abholen“.
- **„Test: Betriebe – Supermarkt (Kette)“** – Überfall bringt höchstens 5 000 DM; kaufen und Schutzgeld gehen nicht; „Pleite erzwingen“ zeigt „ZU VERMIETEN“.
- Worauf achten: Fühlt sich die Beute richtig an (Kiosk mittags rund 800–1 100 DM)? Sind 250 DM Schutzgeld je Woche richtig? Gemessen (26 Wochen, jede Woche abgeholt, je 8 Läden): von 8 Kiosken ging einer pleite (L030, der auch ohne Schutzgeld pleitegeht), von 8 Kneipen keine, von 8 Imbissen zwei; je Laden rund 6 000 DM im halben Jahr – Schutzgeld schadet also kaum. Passt der Weg „sauberes Geld → Betrieb kaufen → waschen“?
- Weiter offen zum Ansehen aus Lauf 1–3: „Test: Lieferung – Transporter (kiosk)“, „Test: Lieferung – Lkw (getraenke)“, „Test: Geld – …“ (drei), „Test: Wirtschaft – …“ (drei).
- Alles Sichtbare ist Platzhalter (Kästen, Zettel, Schild); Aussehen, Namen und Bedienung legt der Projektinhaber fest.


## Anhang D – Probe-Spieldatei bauen und Laufzeiten der Prüfungen
- Bauen: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s; `wirtschaft_daten.py` nur, wenn Bevölkerung oder Läden neu sind).
- Prüfen: `node test/k3-taxi.cjs --ohne-gegenproben` (rund 15 s; mit Gegenproben rund 10 min, im Hintergrund); aus einem Arbeitsordner `node test/k3-taxi-welt.cjs` (rund 2 min); `node test/k3-mitfahren.cjs --ohne-gegenproben` (rund 15 s; mit Gegenproben rund 8 min); `node test/k3-geld.cjs` (5 s); `node test/k3-wirtschaft.cjs` (rund 6 min); `node test/k3-lieferwagen.cjs --ohne-gegenproben` (rund 35 s); `node test/k3-betriebe.cjs --ohne-gegenproben` (rund 25 s; mit Gegenproben rund 25 min, im Hintergrund); `node test/k3-npc.cjs --ohne-gegenproben` (rund 35 s; mit Gegenproben rund 15 min, im Hintergrund); `node test/k3-npc2.cjs --ohne-gegenproben` (rund 10 s; mit Gegenproben rund 7 min); `node test/k3-polizei.cjs --ohne-gegenproben` (rund 45 s; mit Gegenproben rund 25 min, im Hintergrund); `node test/k3-oepnv.cjs --ohne-gegenproben` (rund 15 s; mit Gegenproben rund 15 min, im Hintergrund; Linien neu: `node tools/karte3/oepnv_daten.cjs`); aus einem Arbeitsordner `node test/k3-mitfahren-welt.cjs` (rund 2 min), `node test/k3-oepnv-welt.cjs` (rund 4 min), `node test/k3-geld-welt.cjs`, `k3-wirtschaft-welt.cjs`, `k3-lieferwagen-welt.cjs`, `k3-betriebe-welt.cjs`, `k3-npc-welt.cjs`, `k3-npc2-welt.cjs`, `k3-polizei-welt.cjs` (Stand siehe Abschnitt „Läufe“).


## Anhang E – Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; höchstens 2 gleichzeitig laufen lassen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 3: 5 von 8 grün, Lauf 4: 9 grün, danach 0).
3. **Werte, gegen die der Test misst, stehen in einer eigenen Tabelle des Tests** (F66); wird eine Prüfung rot, zuerst die Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben.
4. Neue Kommentare nur auf eigene Zeile (F59).
5. Szenen im Verkehr: erst messen, wie lange die Anfahrt wirklich dauert (Median/90 %), dann den Vorlauf setzen.
7. **Ein Kern holt Abhängigkeiten über Übergaben, nicht über Pfade; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt** (F68). Der Test zeigt je Mutation, welche Prüfung rot wurde.
8. **Vorher-Werte als Zahl kopieren, nicht als Verweis; wer in einer Schleife viele Ereignisse auslöst, nimmt eine eigene Welt (Grenze 200 je Spielminute); jeder Fall prüft zuerst, dass er etwas enthält** (F69). Wo die Welt keine Zeugen sicher liefert, die Liste bauen und über die Schnittstelle des Kerns geben (`verarbeite`).
10. **Jede Welt der Prüfung bekommt eine eigene Kopie der Daten; Regeln mit Abstand oder Sicht auch an einer echten Stelle der Probe prüfen (Sprungpunkt, Ladetest); jede Zahl aus REGELN bekommt eine Mutation** (F71).
9. **Zeitregeln mit Ober- und Untergrenze, Sichtregeln in allen Zuständen der Beobachter, Grenzen beidseitig, „nie passieren darf“ mit dem Spieler nah aber unsichtbar prüfen** (F70).
11. **Jede Gegenprobe vor dem Lauf auf Wirkung prüfen (ändert sie in einem Fall überhaupt eine Zahl?), Sollzeiten nur aus der eigenen Tabelle und Kennungen, nie aus Feldern des Kerns; zählen über Zähler, nicht über gekürzte Listen** (F72). Szenen bauen, in denen die Regel wirkt (Bus verspätet, Spieler geht weg, Bus am Halt eingesetzt).
12. **Ein Ladetest gehört zu jedem Kern, der den Spieler bewegt: die Bildschleife überschreibt Werte, die Node nie überschreibt** (Lauf 10: Figur blieb am Halt, Bus abgeräumt). Fälle an Grenzen der Uhr (23 Uhr) über einen gesetzten Zustand bauen, wenn der Plan sie nicht sicher liefert.
13. **Gegenproben im selben Modus wie der Vergleichslauf; vor dem ersten Lauf prüfen, dass der unveränderte Kern im Mutationsmodus „ROT:“ leer ausgibt; ein Kern, der beim Aufbau abbricht, zählt nicht** (F73). Den Kern erst nach dem Ausgangswert schreiben.
15. **Sichtregeln am ganzen Wagen (Nase, Mitte, Heck) mit eigener Sicht des Tests prüfen; jeder Zustand des Spielers (Fahrgast, drinnen, Gewahrsam) mit allen Kernen, die ihn lesen – in der Gesamtprüfung; Messen-Vergleiche nicht in eine Prüfung legen, die durch einen Befund rot ist (sonst verdeckt sie Gegenproben)** (F75, Lauf 13).
14. **Ein Kern, der einen geprüften Kern erbt, prüft dessen Gleichlauf mit und ohne sich selbst; eine Platzprüfung des Verkehrs (`platzFrei`) nur dort nehmen, wo ihr grobes 9-m-Feld passt – für Sprünge eine eigene, genaue Prüfung mit Szene „Autos daneben/dahinter“** (Lauf 12).
16. **Eine übernommene Prüfung (Platz, Sicht) gegen alle Maße des eigenen Wagens prüfen; jeder Kern-Wagen braucht Szenen „im Stau außer Sicht über 120 m“ und „Auto knapp hinter dem Heck“; Wartezeiten mit Langläufen „hingehen und warten“ an den echten Halten messen; eine Prüfung, die durch einen Befund rot ist, nimmt alle ihre Gegenproben mit – Befunde anderer Kerne in eine eigene Prüfung (G4)** (F76, Lauf 14).
17. **Zeitregeln auch mit einem Einstieg mitten im Zustand prüfen (später eingesetzt, früher abgeräumt), an jeder Stelle, an der sie gilt (beide Endhalte), nah und fern; Szenen suchen ihren Wagen über die Kennung (Linie); Zuordnungen mit mindestens zwei Kandidaten prüfen** (F77, Lauf 15).
6. **Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten prüfen; Grenzen auf beiden Seiten knapp; Langläufe über mindestens zwei volle Kreisläufe** (F67). Der Ladetest der Probe-Spieldatei startet am Tag 0 und findet so, was der Node-Test ab Tag 7 nicht sieht.

18. **Vor dem Nachmessen prüfen, dass jeder Vergleichs-Commit der Tests im Klon ist** (`git cat-file -t <commit>`, sonst `git fetch --deepen=60`); eine rote Prüfung erst dem Kern zuschreiben, wenn die Ursache dort gefunden ist (F78, Lauf 16).
19. **Jeder Fall einer Berichtigung wird am alten Kern einzeln rot gemessen** (sonst ist er nur Bestand); „Gegenprobe unmöglich“ erst behaupten, wenn auch ein Fall mit zwei Bedingungen zugleich sie nicht zeigt; ein Sprungpunkt für ein Verhalten außer Sicht sagt, wo man stehen muss (F79, Lauf 17).

## Anhang F – Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
| 3 | 25.11., 15:18–16:39 | 2b Lieferwagen | fertig, geprüft (10/10, 23 Gegenproben, Ladetest) |
| 4 | 25.11., 18:18–19:47 | 3 Wirtschaft II (Betriebe) | fertig, geprüft (10/10, 52 Gegenproben, Ladetest) |
| 5 | 25.11., 21:18–22:36 | 4 NPC I (Leute reagieren) | fertig, geprüft (10/10, 40 Gegenproben, Ladetest) |
| 6 | 26.11., 00:17–01:31 | 5 NPC II (merken, Gerüchte, ansprechen, Benannte) | fertig, geprüft (10/10, 56 Gegenproben, Ladetest) |
| 7 | 26.11., 03:18–04:36 | 6 Polizei I (melden, Stufen, Streifen, Suche, Beschreibung) | fertig, geprüft (10/10, 73 Gegenproben, Ladetest) |
| 8 | 26.11., 06:18–07:21 | 7 Polizei II (loswerden, Zugriff, Festnahme, Kaution, sitzen) | fertig, geprüft (10/10, 89 Gegenproben, Ladetest); Ladetests der übrigen Pakete: `k3-polizei-welt`, `k3-npc2-welt`, `k3-betriebe-welt`, `k3-geld-welt`, `k3-wirtschaft-welt`, `k3-lieferwagen-welt` ok (Polizei I und Geld kennen die neuen Punkte „Test: Polizei II – …“, Prüfkriterien unverändert); `k3-npc-welt` rot: Kiosk-Fall jetzt ehrlich „Fall leer“ |
| 9 | 26.11., 09:18–10:55 | 8 ÖPNV I (Linien, Halte, Takt, Bus im Verkehr, Fahrschein) | fertig, geprüft (10/10, 42 Gegenproben, Ladetest) |
| 10 | 26.11., 12:18–13:29 | 9a Mitfahren (einsteigen, mitfahren, vorspulen, Fahrschein, Kontrolleure) | fertig, geprüft (10/10, 50 Gegenproben, Ladetest); Ladetests `k3-oepnv-welt`, `k3-geld-welt`, `k3-polizei2-welt` ok |
| 11 | 26.11., 15:18–16:25 | 9b Taxi (winken, Stand, Anruf, mitfahren, vorspulen, Taxameter) | fertig, geprüft (10/10, 69 Gegenproben, Ladetest); Ladetests `k3-mitfahren-welt`, `k3-geld-welt` ok |
| 12 | 26.11., 18:17–19:3x | 9c Straßenbahn (Linie T1, Gleiswechsel, Mitfahren, gemeinsame Scheine) | fertig, geprüft 9/10 (S7 rot: Befund Verkehr), 30 Gegenproben, Ladetest; Ladetests `k3-mitfahren-welt`, `k3-taxi-welt`, `k3-oepnv-welt`, `k3-geld-welt` ok |
| 13 | 26.11., 21:17–22:5x | 10a Gesamtwelt und Messen | fertig, geprüft 8/10 (G4 Befund Verkehr, G7 Befund Bahn hinter Autos), Gegenproben 28 von 29 (X09 ohne Wirkung gestrichen), Ladetest; Befunde in `oepnv.js` und `polizei2.js` behoben; Ladetests der übrigen Pakete ok |
| 14 | 27.11., 00:18–02:35 | 10b Feinabstimmung Teil 1 (G-3 hinter Autos, Heck, Schutz vor der Blase, 12 Monate fern) | G-3 behoben, Gesamtprüfung 10/11 (G4 Befund Verkehr), G11 neu; Ladetests ok; Gegenproben 41/41; Prüflücken → Teil 2 |
| 15 | 27.11., 03:18–05:29 | 10b Feinabstimmung Teil 2 (Prüflücken: Messen, Puffer am Endhalt, Platz, Festhängen, Lackierer, Bestechung, pleiter Laden, Taxistand) | Gesamtprüfung 11/12 (G4 Befund Verkehr), G12 neu, drei Fehler behoben; Gegenproben 68/68 (67 im vollen Lauf, Q21 nach P2 (f)); Ladetests `k3-gesamt-welt`, `k3-oepnv-welt`, `k3-geld-welt` ok |
| 16 | 27.11., 06:17–06:5x | 10c Schlussbericht | Bericht (Abschnitte 1–10), alle Node-Prüfungen frisch nachgemessen (12 Kerne grün, Gesamt 11/12), F78 (flacher Klon); kein Bau |
| 17 | 27.11., 09:18–10:xx | 10d Restlücke Spurwechsel beim Einsetzen | zwei Fehler gefunden und berichtigt (`oepnv.js` `zielspur`), G12/P10 neu, Gesamtprüfung 11/12 (G4 Befund Verkehr), ÖPNV I 43/43 Gegenproben, Gegenproben R01–R06, H04, H07, X02 9/9 rot, Ladetests `k3-gesamt-welt`, `k3-oepnv-welt` ok; zweiter Prüfer 11 Befunde behoben; F79 |
