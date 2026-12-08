# THE BLOCK – Mechaniken-Plan: Bestandsaufnahme und Stränge (08.12.2026, 23:5x)

Auftrag 2026-12-08-2352-mechaniken. Zweig `claude/project-thread-u7fbq2` (Basis `claude/optik-raster`, 20a0e50a). Kopie im Projekt: `3-gamedesign/the-block-mechaniken-plan.md`.

**Wortlaut (08.12.2026, 23:52), Antworten auf die offenen Punkte der Nacht zum 07.12.:**
„1. Die Raster sollten schon drin sein, für die Dynamik des Häuserbaus, oder? 2. Erstmal egal 3. Wir müssen später ein sheet mit den ganzen Namen machen sodass wir uns für alles etwas ausdenken und eintragen können. 4. Wenns geht, wäre es cool wenn so viele Häuser wie möglich begehbar und designed wären. 5. Das kann man später ändern. Zur not kann immer eine neue Map generiert bzw gemacht werden sobald die Spielmechaniken alle stehen. Wir machen schon sehr lange an der Map rum. Sobald wie gesagt die Mechaniken ausgearbeitet sind und miteinander funktionieren kann man kleinigkeiten in der map ausbessern oder zur not nochmal generieren“

## 1. Was daraus folgt
| Punkt der Nacht | Antwort | Folge |
|---|---|---|
| 1 Raster abnehmen | ja | **Raster-Stadt ist die Hauptfassung** (`dist/der-block-spiel-raster-stadt.html`, sha1 bc77197243d4). Sicherung: alte Hauptspieldatei bleibt (`dist/der-block-karte3.html`, c2f47f8405d7; im Projekt `0-spielversionen/2026-12-03_hauptspiel-karte3_bis-08-12-hauptfassung.html`), Zweige `claude/optik-raster`, `claude/sicherung-2026-12-07` unverändert. |
| 2 Bilder (Grundteile, Läden, Autos, Himmel) | erstmal egal | nicht anfassen; Autos bleiben abschaltbar (`?autobild=0`). Kein fal in den Strängen. |
| 3 Ladennamen | später ein Sheet für alle Namen | **nicht jetzt.** Die Stränge sammeln nebenbei jede Platzhalter-Stelle (`[…]`) in einer Liste `docs/plan/namen-stellen.json` (wo, was für ein Name, wie viele) – daraus wird später das Sheet. Kein Name wird erfunden. |
| 4 Haustüren begehbar? | so viele Häuser wie möglich begehbar und designt | **Strang H** (Abschnitt 4). |
| 5 G343 und Kleinkram der Karte | später, notfalls neu generieren | **keine Kartenpolitur.** Die Stränge ändern Karte und Generator nicht; Befunde der Karte nur in eine Liste. Neue Mechaniken lesen die Karte über Daten, damit eine neu generierte Karte sie nicht bricht. |

## 1b. Maßstab (Klarstellung des Projektinhabers, 09.12., 00:01)
„Die Entwicklerknöpfe sind eigentlich nicht relevant erstmal“. **Die Mechaniken werden aus dem Gamedesign abgeleitet, nicht aus dem, was die Entwickler-Knöpfe heute bedienen.** Maßgeblich sind: Gamedesign-Entscheidungen 25.11. (Abschnitt 3 und Nachtrag 11:21), Ausbau-Fragerunde 27.11. (Abschnitt 1, Design von Jobs, Aufstieg, Kampf), Gamedesign-Bericht 27.11. Abschnitt 5 und `erfahrungen.md`/`leitfaden.md` („klarkommen und aufsteigen in einer lebendigen Stadt“). Jedes Paket beginnt mit der Liste der Design-Entscheidungen, die es umsetzt, und prüft gegen diese – nicht gegen Knöpfe. Die Knöpfe und das Entwickler-Fenster bleiben nur Werkzeug zum Testen; die Zahl der Knöpfe ist keine Messgröße.

## 2. Was es gibt (gemessen bzw. nachgelesen am 08.12.)
- **42 Rechenkerne** in `src/k3/` (Geld, Wirtschaft, Betriebe, Leute I/II, Polizei I/II, Polizeiwagen, ÖPNV, Taxi, Straßenbahn, Mitfahren, Arbeit, Kurier, Kleinkram, Aufstieg, Immobilien, Ware, Labor, Fund, Flohmarkt, Telefon, Sucht, Rausch, Leben, Nahkampf, Schuss, Wurf, Kampfreaktion, Crews, Szenen, Heist, Ermittlung, Inventar, Spielstand, Autoklau, Schaden, Autohändler, Rennen, Wagentypen, Verkehrsleute, Innen …), fast alle mit Node-Test und Gegenproben (Berichte: `uebergabe-gamedesign.md`, `uebergabe-ausbau.md`).
- **Spielschicht** `tools/karte3/spiel.js` (269 Zeilen): Leiste, Ziel, Menü L. Sie drückt heute die Knöpfe des Entwickler-Fensters – das ist ein Notbehelf, kein Maßstab (Abschnitt 1b).
- **Innenräume:** Kern `innen.js` mit 8 Räumen (Kesselhaus, Laden mit Hinterzimmer L119, Altbauwohnung G503, Plattenwohnung L1758_3, Garage L238, Keller G2721, Kneipe L103, Lagerhalle L333). Dazu seit 07.12. **3 239 Haustüren** an 3 189 Häusern und Ladentüren aus `tueren-spiel.json` – sie führen heute nirgends hin.

## 3. Was fehlt oder nicht zusammenspielt
Abgleich der Kerne mit der Spielschicht (`grep` auf den Kernnamen in `spiel.js`, 08.12.) und der Bestandsaufnahme vom 06.12.:

1. **Mechaniken im Spiel statt im Entwickler-Fenster.** Was die Entscheidungen vom 25.11. und 27.11. beschreiben (Zeuge geht melden, Taxi winken, Schwarzfahren, Bargeld verlieren, Schutzgeld, Leute merken sich dich …), muss als Handlung in der Welt passieren: dort, wo man steht (Tür, Person, Auto, Tresen), mit einer Taste und sichtbarer Folge. Das ist die **Aktionsschicht** – abgeleitet aus dem Gamedesign, je Entscheidung eine Handlung.
2. **Kerne ohne Weg ins Spiel** (kein Bezug in `spiel.js`): Aufstieg (Ruf), Crews, Immobilien, Ware und Labor, Rausch, Szenen, Ermittlung, Heist (ruht), Leute ansprechen/bedrohen/bestechen (npc2), **Speichern und Laden** (spielstand). Arbeit läuft nur über Laden-Knöpfe.
3. **Querverbindungen fehlen** (aus den Berichten):
   - Überfall schadet Läden kaum; das Gerücht im Viertel wirkt nicht auf Kundschaft und Preise (5.1 b).
   - Pleiten zu häufig (57 auf 305 Läden im Jahr; A1 hat „Not 30 statt 14 Tage“ gebaut – Wirkung im Gesamtstand nicht neu gemessen).
   - Ruf (Aufstieg) zählt nicht alle Taten der anderen Kerne; Crews und Reviere wirken nicht auf Läden (Schutzgeld) und Leute.
   - Polizei II-Taten ohne Ereignisnummer (keine Meldezeit); nicht jede Tat aus Kampf, Autoklau, Ware erreicht Zeugen und Polizei über denselben Weg.
   - Jobs am Steuer (Taxi, Bus, Bahn) warten seit 03.12. auf Taxizentrale und Verkehrsbetrieb in den Daten.
4. **Leben unsichtbar.** Reaktionen der Leute (fliehen, gaffen, melden, einmischen) stehen auf Zetteln; Leute sind die abgetönte Spielfigur.
5. **Keine Spielschleife.** Es gibt keinen Weg „Ankommen → erstes Geld → Ruf → Wohnung → Betrieb → Crew“, der ohne Entwickler-Fenster spielbar ist und gemessen wird (Geld-Leiter GL3/GL4 offen).
6. **Häuser nicht begehbar.** 8 Räume für rund 3 200 Häuser und 305 Läden.
7. **Prüfstand durcheinander.** Nach dem Zusammenführen sind viele Welttests rot aus bekannten Gründen (Gruppen-Erwartung, Totalschaden beim Fahrtest, Wächter); ein gemeinsamer grüner Ausgangsstand fehlt.

## 4. Die Stränge (höchstens zwei gleichzeitig, Regel 28.11.)
Jeder Strang arbeitet ein Paket je Lauf ab, fertig und geprüft vor dem nächsten. Ablauf wie in den Ausbau-Läufen (`ausbau-1127.md` Abschnitt 3): Sperre, Bauzettel mit „## Quellen“ und „## Annahmen“, Prüfung zuerst mit Ausgangswert und Gegenprobe, Kern, Spieldatei mit Sprungpunkten „Test: …“, zweiter Prüfer, Kurzstand. **Vor jedem Bau eine Sicherung** (Commit-Marke im Kurzstand; die Hauptspieldatei wird nur neu gebaut, wenn der Ladetest grün ist, die vorige bleibt als `dist/der-block-spiel-raster-stadt-vorher.html`).

### Strang M – Mechaniken, die zusammenspielen
| # | Paket | Woran fertig |
|---|---|---|
| M0 | Grüner Ausgangsstand: alle Node- und Welttests auf der Hauptfassung laufen, jede rote Prüfung mit Ursache; Gruppen-Erwartung und Totalschaden im Fahrtest wie in `uebergabe-ausbau.md` 6.4/6.5 vorgeschlagen | Liste aller Prüfungen mit Ergebnis; nichts gelockert |
| M1 | **Aktionsschicht aus dem Gamedesign**: zuerst eine Liste aller Handlungen, die die Entscheidungen 25.11./27.11. vorsehen (je Zeile: Entscheidung mit Quelle, wo, Bedingung, welcher Kern, Ereignis, sichtbare Folge); dann `src/k3/aktionen.js`, das genau diese Handlungen in der Welt anbietet und die Kerne direkt aufruft | jede Handlung der Liste ist in der Welt ausführbar und prüfbar; fehlt einem Kern etwas dafür, steht es als Lücke in der Liste (nicht als Knopf) |
| M2 | **Ein Ereignisweg**: jede Tat (Überfall, Kampf, Schuss, Autoklau, Einbruch, Ware) erzeugt ein Ereignis mit Nummer, das Leute, Zeugen, Polizei, Gerücht, Ruf und Crews lesen | Prüfung: jede Tat-Art erreicht alle Leser; Meldezeit für jede Tat |
| M3 | **Querverbindungen**: Gerücht wirkt auf Kundschaft und Preise; Überfall/Schutzgeld wirkt auf Pleite; Ruf aus allen Taten; Crews und Reviere wirken auf Läden und Leute; Pleiten neu messen | Langlauf 12 Spielmonate, Messgrößen wie 27.11.; Pleiten im Bereich, den der Projektinhaber festlegt (Frage, Vorschlag 3–6 % im Jahr) |
| M4 | **Fehlende Kerne ins Spiel**: Speichern/Laden, Ruf, Immobilien, Ware, Crews, Leute ansprechen/bedrohen/bestechen, Szenen | je Kern mindestens eine Aktion in der Welt, Sprungpunkt, Test |
| M5 | **Spielschleife und Spieler-Bot**: ein Node-Bot spielt die Schleife (Ankommen → Geld → Ruf → Wohnung → Betrieb) über die Aktionsschicht und misst Zeiten | Zeiten je Stufe als Messgröße; GL3/GL4 geklärt |
| M6 | **Leben sichtbar**: Reaktionen als Platzhalter in der Welt (Zeichen über dem Kopf, Fluchtlauf, Gaffer stehen, Melder läuft zur Zelle), Polizei als Wagen wo `polizeiwagen.js` es schon kann | Bildrunde an 5 Stellen; Test zählt sichtbare Reaktionen |

### Strang H – Häuser begehbar
| # | Paket | Woran fertig |
|---|---|---|
| H0 | Bauzettel und **Prüfung zuerst**: jede Tür aus `tueren-spiel.json` und jede Ladentür führt in einen Raum; kein Fall, Wege von der Tür zu jedem Raumteil, Fensterblick passt zur Wand | Prüfung mit Ausgangswert (heute 8 von rund 3 500) und Gegenproben |
| H1 | **Raum-Erzeuger aus den Hausdaten** (`src/k3/innen_gen.js`): Treppenhaus hinter der Haustür, Geschosse aus der Hausform, Wohnungen je Geschoss (Zahl und Größe aus Bauart und Grundfläche: Gründerzeit, Platte, Nachkrieg, Hinterhaus), fest aus der Haus-ID (gleiche Karte = gleiche Wohnung), erst beim Betreten gebaut | alle Wohnhäuser mit Tür begehbar; Treppenhaus, Flur, Zimmer; Prüfung H0 grün |
| H2 | **Ladenräume je Ladenart** (12 Fronten der Nacht + Ladenarten der Karte): Verkaufsraum, Tresen, Kasse, Lager, Hinterzimmer; Einkauf, Arbeit, Überfall finden drinnen statt | alle Läden mit Tür begehbar |
| H3 | **Einrichtung als Platzhalter-Körper** nach Zweck (Bett, Tisch, Herd, Regal, Tresen …) aus `architektur.md` 5a und den Vorlagen von Spur E; „designt“ heißt hier: glaubwürdiger Grundriss und Möbel als Kästen; Aussehen und Bilder später mit dem Projektinhaber | Bildrunde „Sieht das in echt so aus?“ an 10 Häusern |
| H4 | **Einbindung**: Benannte sind zu Hause in ihrer Wohnung; Einbruch; Wohnung mieten/kaufen (Immobilien) und Unterschlupf (Polizei II) nutzen dieselben Räume; Polizei sieht nicht durch Wände | je Verbindung eine Prüfung; Spielstand speichert die Lage drinnen |
| H5 | Leistung und Größe: Spieldatei wächst höchstens um wenige MB (Räume werden erzeugt, nicht gespeichert) | Messung der Dateigröße und Erzeugungszeit je Haus |

### Jeden Abend testbar (Wunsch 09.12., 00:02)
Jeden Abend (bis 20 Uhr) liegt in `0-spielversionen/` eine Abendfassung mit allem, was an dem Tag fertig und geprüft wurde, und `NEU_<datum>_zum-testen.md` mit je System: was es tut, Sprungpunkt, was ausprobieren, worauf achten. Ist nichts fertig, steht das dort. Anleitung: `strang-lauf.md` Punkt 10.

### Reihenfolge
M0 zuerst (ein Lauf), dann M und H nebeneinander. H braucht von M nur die Aktionsschicht (M1) für Einkauf und Überfall drinnen (H2/H4) – bis dahin baut H Räume und Wege.

### Reserve (wenn ein Strang fertig ist oder an einer Stelle hängt)
| # | Paket | Quelle |
|---|---|---|
| M7 | Jobs am Steuer, Taxi zuerst (45 % + Trinkgeld): Arbeitgeber Taxizentrale und Verkehrsbetrieb als **Daten-Ergänzung** an einem vorhandenen Betrieb bzw. Ort (eigene Datei, keine Karten-/Generatoränderung) | Entscheidung 03.12., `bauzettel-steuer-ab.md` |
| M8 | Kampf ins Spiel: Nahkampf C2 fertig, Schuss/Wurf als Handlung mit Reaktionen (Regeln und Zahlen nach Fragerunde 27.11.; Steuerung nur als einfache Taste, Gefühl später) | Ausbau-Fragerunde 27.11. „Kampf“ |
| M9 | Heist C7 (ruht) als Ablauf über Aktionsschicht und Innenräume | Ausbau-Plan C7 |
| H6 | weitere Grundriss-Vorlagen (Hinterhaus, Eckhaus, Kneipe klein, Werkstatt) | `architektur.md` 5a, Spur E |
| H7 | Bahnhofshalle in den Platzhalter-Kasten (W35) | `wahlen-e.md` W35 |
Reihenfolge der Reserve: M7, M8, H6, M9, H7. Ein Lauf nimmt Reserve nur, wenn sein Strang fertig ist oder das nächste Paket nachweislich auf etwas wartet (im Kurzstand vermerkt).

## 4b. Vorgaben statt Warten (gesetzt 09.12., 00:0x, alle kippbar)
Kein Lauf wartet auf eine Antwort. Wo eine Entscheidung fehlt, gilt bis zur Antwort:
- **Pleiten:** Arbeitswert 3–6 % der Läden im Jahr (Schalter in einer Datei, eine Zahl änderbar).
- **Innenräume:** mit Schnitt (Raum außerhalb, kurze Blende) für alle gewöhnlichen Häuser; nahtlos nur Sonderbauten wie bisher.
- **Offene Punkte 5.1 des Gamedesign-Berichts:** Vorschlag des Berichts gilt (Zeitmaß Polizei, Takte, Festnahme als Fahrgast nur im stehenden Wagen, Spurwechsel so lassen).
- **Namen, Sprüche, Aussehen:** Platzhalter `[…]`, Stelle in `namen-stellen.json`; Möbel und Leute als Kästen bzw. abgetönte Figur.
- **Fehlt einem Paket ein Ort in der Karte** (z. B. Taxizentrale): Daten-Ergänzung an einem vorhandenen Haus, als Wahl notiert.
- **Rote Prüfung ohne gefundene Ursache nach einem Lauf:** im Kurzstand vermerken, das nächste Paket nehmen, nicht flicken.
Fragen dazu sammeln die Läufe in `kurzstand-<m|h>.md` unter „Fragen“; die Abendliste nennt sie.

## 5. Was die Stränge nicht tun
Keine Karten- oder Generatoränderung, keine Bilder (fal), keine Namen, Sprüche, Slang (nur `[Platzhalter]`, gesammelt für das Namens-Sheet), nichts online, `fahren.js` nicht ändern, nichts aus `alt/`.

## 6. Fragen an den Projektinhaber (gesammelt, nicht blockierend)
- Pleiten im Jahr: Vorschlag 3–6 % (sichtbarer Wandel, aber nicht jede fünfte Laden-Tür). Bis zur Antwort misst M3 nur.
- Innenräume mit Schnitt (Raum außerhalb der Stadt, kurze Blende) für die vielen Häuser, nahtlos nur für Sonderbauten wie bisher – Vorschlag, weil nahtlose Räume in 3 200 Häusern die Welt schwer machen.

## Quellen
- `/mnt/project-files/2-stand-und-berichte/the-block-nacht-0712.md` (07.12.), `the-block-bestandsaufnahme-1206.md` (06.12.)
- `3-gamedesign/the-block-gamedesign-bericht.md` (27.11.), `the-block-gamedesign-entscheidungen.md` (25.11.), `2-stand-und-berichte/the-block-ausbau-plan.md` (27.–29.11.)
- `docs/plan/uebergabe-ausbau.md` (02.12.), `docs/plan/kurzstand-e.md` (30.11.), `tools/karte3/spiel.js` (03.12.)

## Annahmen (geprüft am 08.12.)
- Raster-Stadt enthält alle Ausbau-Zweige (`git merge-base --is-ancestor` für ausbau-geld, -verkehr, -kampf, -stadt, -innen, -gesamt: ja).
- Projektkopie der Raster-Stadt = Repository-Datei (sha1 bc77197243d4 beide).
- `innen-daten.json` hat 8 Räume (gezählt).
