# Bauzettel Wirtschaft I (Gamedesign-Lauf 2, 25.11.2026, 12:21) – Paket 2

Auftrag 2026-11-25-1221-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 mit Fragerunde. Baut auf dem Geld-Kern (Paket 1, `bauzettel-geld-gd.md`) auf: **jeder Pfennig der Wirtschaft liegt in einem Geld-Topf und bewegt sich nur über dessen Buchungen.** Alles hier, was nicht in `gamedesign-1125.md` Abschnitt 3 als Wahl des Projektinhabers steht: **entschieden nach Vorschlag, 25.–27.11., kippbar**.

## 1. Was gebaut wird
- `tools/karte3/wirtschaft_daten.py` → `art/karte3/wirtschaft.json` (Daten zur Probe, kein Gebäude neu, Karte und Generator unverändert):
  - **Häuser** mit Bewohnern (`bevoelkerung.json` → `orte`), Viertel, **Schicht** (arm / einfach / wohlhabend) und den nächsten Läden je Kategorie.
  - **Schicht „wohlhabend“** für rund 5 % der Bewohner: ganze Häuser in der Altstadt und der Nordvorstadt (sanierte Altbauten), fest gewürfelt je Haus; arm wie bisher die Viertel, in denen die Benannten arm sind.
  - **Läden** (`laeden.json`, nicht leer) mit Art, Kategorie, Arbeitsplätzen, Öffnungstagen, Kette ja/nein.
  - **Besuche der Benannten** in Läden aus ihren Tagesplänen (Tagtyp, Minute, Laden, Tätigkeit) – nur das, was die Wirtschaft braucht (statt 3,8 MB Pläne).
  - **Einkommen der Benannten** nach Lage (Arbeit in einem Laden der Karte, Arbeit auswärts, Rente, ohne Arbeit, Schule, zu Hause).
- `daten/wirtschaft.json` – Tabellen: Laden-Arten (Kategorie, Anteil, Waren mit Preis 1996, Einkaufsquote, Bon), Ausgaben je Kopf und Monat nach Kategorie und Schicht, Einkommen, Löhne, Mieten.
- `src/k3/wirtschaft.js` – Rechenkern (Hülle wie `fundament.js`, Stufe `stadt`, fester Schritt, ferne Stufe: „ausgewählt, nicht ausgeführt“):
  - **Läden:** Kasse (Geld-Topf `kasse:<Laden>`), Lager je Ware (Stück), Preis = Grundpreis × Mangel-Faktor, Nachbestellung mit Lieferung am nächsten Tag zwischen 6 und 10 Uhr (bezahlt bei Lieferung; reicht die Kasse nicht, kommt nur, was bezahlt ist).
  - **Hintergrund-Kaufkraft je Haus** (Topf `hh:<Haus>`): Einkommen im Monatstakt, Miete, tägliche Einkäufe je Kategorie bei den nächsten offenen Läden; was in der Stadt nicht zu kaufen ist, geht nach auswärts.
  - **Benannte** (Topf `p:<Id>` Bargeld, `pk:<Id>` Erspartes): Einkommen und Miete im Monatstakt; bei jedem Besuch eines Ladens aus dem Tagesplan ein Kauf (Bon der Laden-Art), solange das Bargeld reicht.
  - **Löhne und Miete der Läden** im Monatstakt; Inhaber-Entnahme (Einzelladen: an die Bewohner der Stadt; Kette: nach auswärts).
  - **Betriebe ohne Laufkundschaft** (Werkstatt, Spedition, Hafenbetriebe …): Umsatz von auswärts nach Arbeitsplätzen.
- `test/k3-wirtschaft.cjs` – Prüfung zuerst (Abschnitt 5), Gegenproben als Mutationen des Kerns (F65).
- Probe-Spieldatei: Laden-Zettel in der Nähe eines Ladens (Kasse, Lager, Preise, Lieferung), Stadt-Kennzahlen im Entwickler-Menü, Sprungpunkte „Test: Wirtschaft – …“.

## 2. Was nicht gebaut wird
**Sichtbare Lkw auf dem Spurnetz** (Paket 2b, nächster Lauf: Lieferung fährt dann als Auftrag im Verkehr; hier ist sie ein Ereignis mit Lieferzeit). Pleite und Neueröffnung, Überfall-Folgen, Schutzgeld, eigene Betriebe, Waschen (Paket 3). Kaufen des Spielers in Läden (braucht Bedienung – Design; Paket 3 oder später). Jobs, Aufstieg. Namen von Waren und Läden über das hinaus, was die Karte hat; Aussehen: Platzhalter.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Geld (Paket 1) | jeder Betrag ein Topf; nur `buche`, `schoepfe('auswaerts')`, `vernichte('auswaerts')` | Geld entsteht oder vergeht anders als über „auswärts“ | W1: Bilanz des Tests (Summe aller Töpfe = Zufluss − Abfluss), `Geld.pruefe()` = 0 |
| Fundament (Uhr) | Monat = 30 Spieltage; Tag reihum in Spielminuten verteilt (jedes Haus und jeder Laden einmal je Spieltag) | Haus zweimal oder gar nicht am Tag; Lohn zweimal im Monat | W7 |
| Fundament (Ereignisse) | `lieferung_bestellt`, `lieferung_da` (mit Laden, Ort) – Paket 2b hängt den Lkw daran | Lieferung ohne Bestellung oder ohne Bezahlung | W3 |
| Bevölkerung | Häuser, Bewohner, Benannte, Tagespläne (`bevoelkerung.json`) | Benannter kauft in einem geschlossenen oder fremden Laden; kauft ohne Besuch | W6 |
| Läden der Karte | `laeden.json` (Art, Lage, Öffnungszeiten aus `bevoelkerung.json` → `orte` → `auf`) | Laden verkauft, wenn er zu ist; Ware ohne Lager | W3, W6 |
| Paket 3 (Pleite) | Kasse unter einem Monat Fixkosten = „in Not“ (nur gezählt) | – | Kennzahl je Langlauf |
| Polizei/NPC (später) | Kasse als Beute eines Überfalls (`buche`) | – | später |

## 4. Regeln mit Zahlen
(Stand nach dem zweiten Prüfer, 25.11., 13:26; Werte in `daten/wirtschaft.json`. Herkunft je Zeile; **A** = Annahme ohne Quelle, im Langlauf gemessen und abstimmbar)
| Regel | Wert | Herkunft |
|---|---|---|
| Spielmonat | 30 Spieltage | gamedesign-1125.md, Nachtrag 11:21 |
| Einkommen je Kopf und Monat (Hintergrund), netto | arm 900 DM, einfach 1 350 DM, wohlhabend 3 600 DM | Haushaltseinkommen Berlin 1997 rund 2 350–3 000 DM je Haushalt (bevoelkerung.md 2, taz), 46 % Einpersonenhaushalte → rund 1,9 Personen je Haushalt → 1 250–1 600 DM je Kopf; arm und wohlhabend: **A** |
| Miete je Kopf und Monat | 8,63 DM/m² × 33 m² = 285 DM (einfach); arm × 0,85, wohlhabend × 1,6 | Bruttokaltmiete Ost 1996 8,63 DM/m², Hauptmieter 62 m² (DIW-Wochenbericht 21/97) ÷ 1,9 Personen; Faktoren **A** |
| Ausgaben je Kopf und Monat (einfach) | Lebensmittel 260, Tabak/Presse 45, Gaststätte 55, Körperpflege 40, Bekleidung 70, Freizeit 55, Haushalt/Auto 40 DM; arm × 0,65, wohlhabend × 2,0 | Größenordnung nach den Laufenden Wirtschaftsrechnungen 1996 (Tabellen im Abruf kaum lesbar) – **A** |
| Kaufkraft, die nie in die Stadt kommt | Lebensmittel 35 %, Bekleidung 50 %, Freizeit 30 %, Haushalt/Auto 40 %, sonst 10 % | **A** (Einkaufszentren am Stadtrand in den 90ern, nicht belegt) |
| Weitere feste Ausgaben (Energie, Versicherung, Verkehr, Sparbuch) | arm 30 %, einfach 37 %, wohlhabend 52 % des Einkommens nach auswärts | **A**, im Langlauf so gewählt, dass die Häuser nicht dauerhaft sparen (Geldmenge stabil) |
| Puffer je Haus | höchstens 1 Monat Ausgaben + Miete; darüber nach auswärts (Sparbuch, Versicherung) | **A** (Langlauf: ohne Puffer wuchs die Geldmenge um 5 Mio. DM im Monat) |
| Verteilung auf Läden | je Gruppe die 3 nächsten Läden bis 1 200 m, Gewicht 1/Entfernung; Supermarkt-Arten (Kaufhalle, Supermarkt, Discounter) als eine Gruppe 70 % der Lebensmittel, Getränke-Arten 7 %; geschlossene Tage werden mit 7 ÷ Öffnungstage ausgeglichen | **A** (verbindungen.md 1: Wege nach Zeit und Bequemlichkeit) |
| Kapazität je Laden | Umsatz je Arbeitsplatz und Monat höchstens: Lebensmittel und Tabak 25 000, Gaststätte 10 000, Körperpflege 12 000, Bekleidung und Haushalt 20 000, Freizeit 15 000 DM; darüber kauft man woanders | **A** (zweiter Prüfer: die eine Kaufhalle bekam vorher 2 Mio. DM im Monat) |
| Einkaufsquote (Wareneinsatz) | je Laden-Art in der Tabelle, Lebensmittel um 0,74, Einzelhandel um 0,55–0,70, Tabak 0,85, Gaststätte um 0,32, Dienstleistung 0,10–0,88 (Reisebüro); Händler zahlen ihn über die Lieferungen, Dienstleister bei jedem Umsatz | Rohertragsquote Einzelhandel rund 34 %, Lebensmittel rund 26 % (Statistisches Bundesamt, Einzelhandel 1979–85); übrige **A** |
| Preise | Brot 1 kg 3,98, Brötchen 0,35 DM (NRW 1996), Herrenhaarschnitt 24 DM (30,25 DM NRW 1996 × 0,8 Ost); Kippen 5,00, Zeitung 1,50, Flachmann 4,50 DM aus `preise.json`; übrige **A**. `preise.json` → `immo.*.monat` (Imbiss 2 500 DM …) ist dort der Monatsertrag für den Besitzer, keine Gewerbemiete – kommt mit eigenen Betrieben (Paket 3) | NRW-Verbraucherpreise Juni 1996 (Abruf, nicht wörtlich geprüft), `daten/preise.json` |
| Mangel-Preis | unter halbem Soll steigt der Preis linear bis +30 % bei leerem Lager (auf den Pfennig gerundet) | Entscheidung 25.11.; Höhe **A** |
| Lager | Soll = 7 Tage Absatz (gleitend, mit den Käufen der Benannten), nachbestellt unter halbem Soll bis Soll; Lieferung am nächsten Tag 6–10 Uhr, sonntags keine; bezahlt bei Lieferung | **A** |
| Verkauf | nur an Öffnungstagen; an geschlossenen Tagen wartet die Nachfrage bis zum nächsten Öffnungstag; Rundungsreste bleiben als Nachfrage | Verbindungsplan („Laden verkauft, wenn er zu ist“ darf nie passieren) |
| Lohnkosten je Arbeitsplatz | 3 000 DM im Monat, davon 1 650 DM netto an den Beschäftigten, Rest Abgaben (auswärts) | **A** (zweiter Prüfer: für 1 650 netto eher 2 900–3 100 DM) |
| Gewerbemiete | klein 900, mittel 2 500, groß 7 000 DM im Monat (bis 4, bis 15, über 15 Plätze) | **A** |
| Inhaber-Entnahme | Kasse über 2 Monate Fixkosten → 80 % davon; Einzelladen: an die Bewohner, Kette: auswärts | Entscheidung „Benannte wirtschaften“; Ketten nicht kaufbar (immobilien.md 1) |
| Betriebe ohne Laufkundschaft (Gewerbe) | Werkstätten, Spedition, Hafen, Hotel, Autohändler, Fahrschule, Pfandhaus, Bank, Post, Amt: Umsatz von auswärts 3 600 DM je Platz und Monat | **A** (Autohändler, Fahrschule und Pfandhaus haben in echt auch Kundschaft aus der Stadt – vereinfacht, offen) |
| Benannte | Lohn 1 650 netto (Arbeit; im Laden der Karte vom Laden bezahlt, Kosten erst nach dem Lohn), Rente 1 250, ohne Arbeit 850, Schule 80 (Taschengeld), zu Hause 450 DM (Haushaltsgeld); **Miete und feste Kosten nur mit eigener Wohnung** (Arbeit, Rente, ohne Arbeit) – Schüler und „zu Hause“ zahlt der Haushalt; Bargeld über 1 Monatseinkommen wandert ins Ersparte, Erspartes über 2 Monatseinkommen nach auswärts (Sparbuch) | **A**; Haushalt statt Kopf nach dem zweiten Prüfer |
| Bon je Besuch (Benannte) | Supermarkt-Arten 12, Bäckerei 4, Kiosk 7, Kneipe 12, Imbiss 7 DM … (Tabelle) | **A** (kleine tägliche Einkäufe) |
| Bank-Töpfe (Paket 1) | Gebühren der Automaten gehen im Monatstakt in die Kasse des Ladens, an dem der erste Automat der Bank steht (auch Post) | `geld-orte.json` → `laden` |
| Zeitsprung (Vorspulen) | jede Minute wird nachgerechnet (40 Tage ≈ 1,3 s) | zweiter Prüfer |
| Wohlhabende | 5 % der Bewohner ± 0,5, ganze Häuser in Altstadt (60 %) und Nordvorstadt (40 %) | Entscheidung 25.11., 11:21; Verteilung **A** |

## 5. Prüfung zuerst (`test/k3-wirtschaft.cjs`), Ausgangswert vor dem Bau
- **W1 Geldbilanz:** nach jedem Spieltag: Summe aller Töpfe = Anfang + Zufluss von auswärts − Abfluss nach auswärts (vom Test unabhängig aus den Zählern **der Geld-Bilanz** gerechnet), `Geld.pruefe()` = 0.
- **W2 Nichts negativ:** keine Kasse, kein Lager, kein Haushalt unter 0.
- **W3 Lager:** je Laden und Ware: Anfang + geliefert − verkauft = Bestand; nichts geliefert ohne Bezahlung (Abfluss je Lieferung = Stück × Einkaufspreis); Lieferung höchstens 2 Spieltage nach der Bestellung (außer Sonntag).
- **W4 Preise:** Faktor 1 bei Bestand ≥ halbes Soll, bis 1,3 bei 0; Gegenprobe über Mutation.
- **W5 Stabil:** 30 Spieltage und 3 Monate: Geldmenge in der Stadt ändert sich nach dem ersten Monat um höchstens 10 % je Monat; kein Laden mit leerem Lager länger als 3 Tage; Anteil „in Not“ gemessen (Kennzahl, kein Muss).
- **W6 Benannte:** Zahl der Käufe + „kein Geld“ + „zu“ + „leer“ = Zahl der Besuche laut Plan (aus `bevoelkerung.json` nachgezählt); die richtige Art prüft W10, offen/leer/ohne Geld W12.
- **W7 Monatstakt und Tagesrunde:** Lohn, Miete, Einkommen genau einmal je Monat und Empfänger; jedes Haus und jeder Laden genau einmal je Spieltag.
- **W8 Wohlhabende:** 4,5–5,5 % der Bewohner, nur Altstadt und Nordvorstadt, ganze Häuser.
- **W9 Gleichlauf:** gleiche Saat → gleiche Prüfsumme; Probelauf Node = Browser (Ladetest).
- **W10 Daten des Spiels:** `art/karte3/wirtschaft.json` gegen `laeden.json`, `bevoelkerung.json`, `daten/wirtschaft.json`: jeder Laden da, jede Laden-Art hat eine Tabelle, Bewohner-Summe gleich, Besuche gleich den Planeinträgen.
- **Nach dem zweiten Prüfer dazu:** W11 Monatsrechnung je Art, W12 Öffnungszeiten und Kauf, W13 Wochenausgaben je Schicht, W14 Verkauf nur an Öffnungstagen, W16 Tagesabrechnung eines Ladens (Anteile, Rundungsrest, Kapazität, geschlossener Tag, Wareneinsatz der Dienstleister), W17 Verteilung der Kaufkraft (unabhängig nachgerechnet), W18 Zeitsprung = Schritt für Schritt.
- **Mutationen:** je Regel mindestens eine verfälschte Kopie von `wirtschaft.js` (`test/k3-wirtschaft-mutationen.cjs`, 48 Stück) und 5 verfälschte Datensätze, die rot werden müssen.

## 6. Woran fertig
W1–W10 grün, alle Mutationen rot; Langlauf 3 Monate mit Kennzahlen (Umsatz je Laden-Art, Kassen, „in Not“, Geldmenge); Probe-Spieldatei mit Sprungpunkten, Ladetest; zweiter Prüfer; Übergabe.

## Quellen
- `docs/plan/gamedesign-1125.md` Abschnitt 3 „Wirtschaft“ und Nachtrag 11:21 (Stand 25.11.): Waren mit Lager, Lkw, Preise bei Mangel, echte Preise 1996; Benannte wirtschaften; Hintergrund als Zahlen je Haus; ~5 % Wohlhabende in bestehenden Häusern; Monatstakt.
- `docs/plan/bauzettel-geld-gd.md` (Stand 25.11., 12:00): Töpfe, Quellen/Senken, Bank-Töpfe fließen in Paket 2.
- `docs/plan/bevoelkerung.md` Abschnitte 2–5 (Stand 11.11.): Einkommen je Haushalt, 46 % allein, Arbeit, Tageslauf. „Wohlhabende wohnen nicht auf der Karte“ (4.5) ist durch die Entscheidung vom 25.11., 11:21 überholt.
- `docs/plan/immobilien.md` Abschnitte 1, 4, 7 (Stand 11.11.): Ketten nicht kaufbar; „Läden kaufen ein, verkaufen und beliefern; Preise an einer Stelle“.
- `docs/plan/verbindungen.md` Abschnitte 1–4 (Stand 18.11.): Sims (Dinge bieten an), Cities: Skylines (Wege nach Zeit, Geld), Verbindung „Wirtschaft ↔ Orte“.
- `docs/plan/re3-studie.md` Abschnitte 18, 36 (Stand 11.11.): Läden als Daten (Preise, Arten, Waren).
- `docs/plan/vorbilder.md` (Fable: „Einnahmen im festen Takt“, „Mieter und Angestellte sind Leute der Welt“).
- Netz (25.11., über den Abruf-Agenten): DIW-Wochenbericht 21/97 (https://www.diw.de/documents/publikationen/73/diw_01.c.964825.de/97-21.pdf) – Bruttokaltmiete Ost 1996 8,63 DM/m², Hauptmieter Ost 62 m²; Statistisches Bundesamt, Laufende Wirtschaftsrechnungen 1996 (FS 15 R 1) – Auswahl der Haushaltstypen, Verbrauch Rentnerhaushalt Ost (Tabellen im Abruf kaum lesbar); Verbraucherpreise NRW Juni 1996 (M I 2) – Brot, Zeitung, Friseur (aus Zusammenfassung, nicht wörtlich geprüft); Statistisches Bundesamt, Umsatz, Beschäftigte und Rohertrag im Einzelhandel 1980–89 – Rohertragsquote rund 34 %, Lebensmittel rund 26 %.

## Annahmen
1. **Bewohner und Häuser:** 3 476 Häuser mit 82 592 Bewohnern in `bevoelkerung.json` → `orte` (Art `haus`) – geprüft 12:2x mit Python (Summe 82 592).
2. **342 Läden, davon 15 leer**, 58 Arten (`laeden.json`) – geprüft; Öffnungszeiten je Laden in `bevoelkerung.json` → `orte` → `auf` (werktag, samstag, sonntag oder `null`) – geprüft an L:L001.
3. **Benannte:** 2 478, Lage arbeit 1 340, rente 455, ohne 341, schule 185, zuhause 157; `arbeit` = `L:` (97), `A:` (1 097), `H:` (146) oder leer – geprüft.
4. **Besuche:** Planeinträge mit Tätigkeit `einkauf`, `kiosk`, `kneipe` an einem Ort `L:…` (Werktag 1 548 + 480 + 296 Einträge) – geprüft mit Zählung.
5. **Schicht der Benannten:** nur arm (298) und einfach (2 180); arm hängt am Viertel (`bevoelkerung3.py` Z. 144) – geprüft.
6. **Geld-Kern trägt das:** Töpfe beliebiger Art, `buche`/`schoepfe('auswaerts')`/`vernichte('auswaerts')` – geprüft in `src/k3/geld.js`.
7. **Leistung:** rund 3 500 Häuser × 7 Kategorien × 3 Läden ≈ 70 000 Buchungen je Spieltag, verteilt auf 1 440 Spielminuten (≈ 50 je Minute) – wird im Test gemessen (Zeit je Spieltag).

## Quellen-Abgleich
Abgeglichen am 25.11.2026 (Lauf 2): Leseliste des Systems „wirtschaft“ gelesen (gamedesign-1125.md, erfahrungen.md 8–11 und 13–14, verbindungen.md 1–10, bevoelkerung.md ganz, immobilien.md ganz, bauzettel-geld-gd.md, re3-studie.md, gta2-studie.md, vorbilder.md, pruefer-vorlage.md). Register: **R36** („Läden als Datei: Preise, Arten, Waren“) ist drin (`daten/wirtschaft.json` → `arten`); R20 (Garagen, Pickups) und R35 (Ein- und Ausgänge, Innenräume) offen – nicht Teil dieses Pakets.

## Ergebnis (25.11.2026, 13:26)
- `test/k3-wirtschaft.cjs`: **17 von 17 Prüfungen, 53 von 53 Gegenproben** (48 Mutationen des Kerns, 5 verfälschte Datensätze). Ausgangswert vor dem Kern: `art/karte3/wirtschaft-ausgangswert.txt` (2 von 10, Kern fehlt). Laufzeit rund 6 Minuten mit allen Gegenproben; ein Spieltag der ganzen Stadt rund 33 ms.
- **Langlauf 91 Spieltage (3 Monate):** Geldmenge in der Stadt 47,3 → 45,9 → 45,7 Mio. DM (größte Änderung 3 %); Zufluss von auswärts 418 Mio. DM, Abfluss 332 Mio. DM (Differenz = Geldmenge); 8 948 Lieferungen, kein Laden länger als 3 Tage mit leerem Fach; 18 von 327 Läden „in Not“ (Kasse unter einem Monat Fixkosten – Kandidaten für Paket 3, Pleite); Benannte: 219 388 Besuche, 200 494 Käufe, 18 894 „kein Geld“ (8,6 %, vor allem ohne Arbeit), „zu“ 0, „leer“ 0; Miete und Kosten unbezahlt 3 024 DM; über die Kapazität der Läden hinaus 49,9 Mio. DM nach auswärts (die Karte hat wenige Läden für 82 592 Bewohner).
- **Umsatz je Laden und Monat** (Auswahl): Kaufhalle 375 000, Supermarkt 257 000, Discounter 208 000, Bäckerei 84 000, Fleischer 81 000, Kiosk 62 000, Späti 69 000, Kneipe 24 000, Imbiss 23 000, Friseur 24 000, Schuhe 59 000, Baumarkt 400 000 DM.
- **Probe-Spieldatei** `dist/der-block-karte3-probe-gamedesign.html` (13,0 MB): Ladetest `test/k3-wirtschaft-welt.cjs` ok – Prüfsumme des Probelaufs (7 Spieltage) in der Seite = Node, Daten gleich, drei Sprungpunkte „Test: Wirtschaft – Kiosk / Supermarkt / Kneipe“ mit Laden-Zettel, „Lager leeren“ hebt den Preis um 30 %, nach einem Tag ist geliefert. Geld-Ladetest weiter ok. Hauptspieldatei byte-gleich.

## Zweiter Prüfer (25.11., rund 13:00, eigener Agent)
**Befunde (hoch):** Schüler und „zu Hause“ zahlten volle Miete (100 % bzw. 96 % „kein Geld“); Läden verkauften an geschlossenen Tagen (505 Fälle); Umsatz je Laden unplausibel (eine Kaufhalle 2 Mio. DM im Monat, Hotel lebte von Einwohnern); Zeitsprünge über 2 Tage still abgeschnitten. **Mittel:** Dienstleister ohne Wareneinsatz; Supermarkt-Anteil auf drei Arten statt einer Gruppe; Tabelle und Bauzettel uneinheitlich; Gebühren der Post flossen nie ab; Kosten der Benannten vor dem Lohn, Fehlbeträge nicht gezählt; Lkw fehlen. **Gering:** Lohnkosten zu niedrig; Gewerbe ohne Stadtkundschaft; Käufe der Benannten nicht im Absatz; Rundungsverlust. **Prüfer-Lücken:** 9 von 12 eigenen Fehlervarianten blieben grün (Rundung, Reichweite, Zahl der Läden, Gewicht, Sparen, Mangel-Preis für Benannte, Warenanteile, starres Soll, Bankgebühren), dazu Lieferfenster, Verkauf trotz Schließung, Zeitsprung, Wareneinsatz ungeprüft; W5 schwächer als der Bauzettel.
**Behoben:** alle hohen und mittleren Befunde außer den Lkw (Paket 2b) – Haushalt statt Kopf, Verkauf nur an Öffnungstagen, Kapazität je Platz, Hotel als Gewerbe, Gruppen, Wareneinsatz, Bauzettel = Tabelle (Abschnitt 4 neu), Bank über `geld-orte.json`, Lohn vor Kosten mit Zähler, Lohnkosten 3 000 DM, Käufe der Benannten im Absatz, Rundungsrest bleibt, Zeitsprung vollständig; alle 9 Fehlervarianten und die übrigen Lücken haben jetzt eine Mutation und eine Prüfung (W11–W18), W5 so streng wie der Bauzettel. **Offen:** Lkw sichtbar (Paket 2b); Autohändler, Fahrschule, Pfandhaus ohne Stadtkundschaft (vereinfacht); Benannte kaufen nur die erste Ware eines Ladens.
