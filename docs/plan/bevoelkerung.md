# THE BLOCK – Bevölkerungsplan für Der Block (Fassung 3, 11.11.2026, 23:50)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Der Aufbau (900 Benannte, Schichten, „wenig sperren“, Aufmerksamkeit) ist eine Idee ohne Kartenbezug. **An Karte 2 hängen:** die Verteilung auf sieben Viertel (Platte, Mitte, Ostkreuz, Kanalviertel, Feld, Werk, Hafen), Wohnorte und Reviere der Mächte, Orte an der Hochbahn. Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

Ersetzt Fassung 2 vollständig. Neu: 900 statt 400 benannte Personen (Karte 2 ist 2,25-mal so groß), zwei Crews und die Bäckerei-Kette, Viertel nach `the-block-kartenregeln.md` Fassung 4. Die Recherche-Zahlen (Abschnitt 2) sind unverändert. Typen-Namen sind Arbeitstitel; alle Namen sind Platzhalter.

## 1. Entscheidungen des Projektinhabers

| Frage | Entscheidung |
|---|---|
| Kinder | **Nur als Kulisse.** Man hört und sieht sie hinter Zäunen und an Fenstern, nie auf der Straße. Auf der Straße sind Leute ab etwa 14. |
| Kriminalität | **Mischung aus nah an echt und GTA.** Verhältnis der Taten wie echt, aber häufiger und mit gelegentlich Hartem. |
| Platte | **Gemischt:** Familien, Jugendliche, Rentner. Die „alten Hasen" gehören dazu. Die Kiezgrößen von der Meile kommen von hier. |
| Herkunft | **Gemischt nach Viertel.** |
| Crews | **Zwei:** die Kiezgrößen von der Meile (Türsteher, Schutzgeld; wohnen in der Platte) und die Hafenleute (Schmuggel; von allen anderen „Fischgesichter" genannt, echter Name anfangs unbekannt). Dazu die **Bäckerei-Kette** als dritte Macht. |
| Erinnerung | **Es wird wenig gesperrt.** Leute reagieren anders, aber Türen bleiben offen. |
| Autos | **Man sieht die Leute im Auto sitzen und erkennt sie.** |
| Anzahl (23:22) | **900 benannte Personen.** Gleichzeitig genau simuliert wird nur ein Teil (drei Stufen nach Kontingent). |

**Was 900 kostet:** Rechenzeit kaum (gemessen: 1.000 Leute in der fernen Stufe 1,4 ms je Schritt). Es kostet Inhalt: Namen, Aussehen, Wohnung, Tageslauf und Beziehungen je Person, dazu Speicherstand. Deshalb werden Personen aus Schablonen erzeugt (Typ × Viertel × Alter) und nur die wichtigen von Hand gestaltet. Die Grenzen „nah" und „mittel" werden im neuen Motor gemessen.

## 2. Was die Recherche ergeben hat

| Thema | Zahl | Quelle |
|---|---|---|
| Alter, Berlin 1995 | unter 6: 5 %, 6–17: 13 %, 18–24: 8 %, 25–34: 19 %, 35–44: 15 %, 45–54: 14 %, 55–64: 12 %, ab 65: 14 % | Kleine Berlin-Statistik 2000 |
| Allein lebend | 46 % der Haushalte sind Einpersonenhaushalte (1995) | ebd. |
| Ohne deutschen Pass | Berlin 12 % (1995); 1999 Kreuzberg 32 %, Wedding 30 %, Tiergarten 28 %, Zehlendorf 8 %, Marzahn 4 % | ebd. |
| Arbeitslos | Berlin 15,6 % (1997), unter 25 etwa jeder Fünfte | ebd., taz |
| Arbeit, Berlin 1995 | öffentliche und private Dienste 36 %, Handel/Gastgewerbe/Verkehr 25 %, Büro/Finanz 16 %, Industrie 14 %, Bau 9 % | ebd. |
| Einkommen | Innenstadtbezirke etwa 2.350 Mark je Haushalt, übrige etwa 3.000 Mark (1997) | taz |
| Autos | etwa 350 Pkw je 1.000 Einwohner (Berlin 1995) | ebd. |
| Wege | 2,8 Wege je Person und Tag, im Schnitt 23 Minuten; zu Fuß 25 %, Rad 6 %, Bus und Bahn 29 %, Auto 40 % (Frankfurt 1998) | traffiQ |
| Wozu | Freizeit 34 %, Einkauf 26 %, Arbeit 23 %, Rest Ausbildung und Erledigungen (Frankfurt 2003) | ebd. |
| Stoßzeiten | 7–8 Uhr (11 % aller Wege des Tages) und 16:30–17:30 Uhr (Frankfurt 2008) | ebd. |
| Tageslauf | Rentner: fast 12 Std. Schlafen/Essen/Pflege, gut 2 Std. Kontakte und Ausgehen. Jugendliche: knapp 6 Std. Freizeit an Werktagen (2001/02) | bpb |
| Straftaten | Berlin 1995: 580.829, etwa eine je 6 Einwohner im Jahr | Kleine Berlin-Statistik |
| Art der Taten, Deutschland 1995 | Diebstahl 3,85 Mio. (davon Laden 614.000, Tasche 109.000, Wohnung 211.000), Rauschgift 158.000, Gewalt 170.000 = 2,6 % aller Taten, Raub 63.000 | Bulletin der Bundesregierung |
| Großsiedlung | Marzahn 1991 im Schnitt 30,5 Jahre alt | taz |

Nicht belegt: Passanten je Stunde über den Tag, Zahlen 1991/92 der Zeitbudgeterhebung im Einzelnen, Kriminalität nach Uhrzeit.

## 3. Was daraus folgt
1. **Wenige Berufsverbrecher.** Etwa 65 von 900. Die Stadt besteht vor allem aus normalen Leuten.
2. **Die meisten arbeiten außerhalb der Karte.** Sie gehen morgens zur Hochbahn oder fahren am Rand hinaus und kommen abends wieder.
3. **Viele leben allein.** Fast die Hälfte der Wohnungen hat einen Bewohner. Das füllt Kneipe, Imbiss, Kiosk, Bäckerei und Currywurst-Stand.
4. **Arbeitslose und Rentner sind tagsüber da.** Zusammen fast ein Drittel.
5. **Freizeit und Einkauf machen mehr Wege als Arbeit.**
6. **Nur vier von zehn Wegen im Auto.** **Fahrräder kommen richtig ins Spiel** (Entscheidung im Gesamtplan); 6 % der Wege, Radwege liegen im Wegenetz.
7. **Autos gehören Leuten.** Etwa 340 der 900 Personen haben ein eigenes Auto; es steht nachts vor ihrer Tür.

## 4. Die 900 benannten Personen

### 4.1 Nach Alter (Berlin 1995, ohne Kinder unter 14)
| Alter | Anzahl |
|---|---|
| 14–17 | 45 |
| 18–24 | 81 |
| 25–34 | 198 |
| 35–44 | 162 |
| 45–54 | 144 |
| 55–64 | 126 |
| ab 65 | 144 |

### 4.2 Nach Lage
| Lage | Anzahl | Wo tagsüber |
|---|---|---|
| Arbeit | 484 | davon etwa 280 außerhalb der Karte, 204 auf der Karte |
| Rentner | 169 | Viertel, Bank, Park, Bäckerei, Kiosk |
| Schule, Lehre, Studium | 101 | vormittags weg oder hinterm Schulzaun, nachmittags Bolzplatz, Basketballplatz, Bahnhof |
| ohne Arbeit | 90 | Viertel, Kiosk, Amt, Kneipe ab mittags |
| zu Hause | 56 | Einkauf, Markt, Kita-Wege |

### 4.3 Arbeit auf der Karte (etwa 204)
| Bereich | Anzahl | Beispiele |
|---|---|---|
| Handel, Gastgewerbe, Verkehr | 102 | Ladenbesitzer, Aushilfen, Wirt, Imbiss, Currywurst-Stand, Bäckerei-Verkäuferinnen (etwa 20), Baumarkt, Bus-, Taxi-, Lieferfahrer |
| Dienste | 45 | Streife, Sanitäter, Müll, Post, Abschlepper, Hausmeister, Rathaus |
| Industrie und Hafen | 34 | Hafenarbeiter, Werkstatt, Wachmann, Schlachthof |
| Bau und Handwerk | 23 | Handwerker, Baustelle |

### 4.4 Straße und Mächte (etwa 65, liegt quer zu 4.2)
| Gruppe | Anzahl | Bemerkung |
|---|---|---|
| Kiezgrößen von der Meile | 14 | wohnen in der Platte, arbeiten auf der Meile: Türsteher, Kassierer, zwei Chefs |
| Hafenleute | 12 | Hafenrand und Fischhafen; Schmuggel; Treffpunkt Hafenkneipe |
| Bäckerei-Kette, Eingeweihte | 5 | Gebietsleiter, Fahrer, zwei Filialleiter, ein Mann fürs Grobe; die übrigen Angestellten wissen von nichts |
| Leben vom Krummen | 24 | 7 Dealer, 4 Hehler, 6 Taschendiebe, 6 Autoknacker, 1 Schmuggler ohne Crew |
| Straße ohne Tat | 10 | Penner, Flaschensammler, Straßenmusiker |
| dazu: Gelegenheit | etwa 70 der normalen Leute | machen mit, wenn sich etwas ergibt |

Eigene Gruppen ohne kriminelle Rolle: die **Korbfreunde** (fester Stamm von etwa 10 am Platz unter der Hochbahn), Skater (etwa 8), Stammgäste je Kneipe.

### 4.5 Nach Viertel
| Viertel | Schicht | Benannte | Wer vor allem | Herkunft gemischt |
|---|---|---|---|---|
| Platte | arm | 292 | Familien, Jugendliche, Rentner („alte Hasen"), ohne Arbeit, Kiezgrößen | mittel |
| Mitte | einfach | 214 | Allein Lebende über Läden, Ladenbesitzer, Wirte | hoch |
| Kanalviertel | einfach | 180 | Studenten, Familien, Alteingesessene; am Wasser besser gestellt | hoch |
| Ostkreuz | einfach | 158 | Arbeiter, Pendler, Fahrer | hoch |
| Feld | arm | 56 | Besetzer, Künstler, Penner, Hehler | mittel |
| Hörma und Söhne | – | 0 | nur der Spieler im Kesselhaus | – |
| Hafenrand und Schlachthof | – | 0 | nur Arbeitsort; Hafenleute wohnen im Kanalviertel und am anderen Ufer | – |

„Hoch" heißt etwa jeder Dritte, „mittel" etwa jeder Sechste. Wohlhabende wohnen nicht auf der Karte; sie kommen als Besucher.

### 4.6 Autos
Etwa 340 eigene Autos. Mitte, Kanalviertel, Ostkreuz: etwa jeder dritte Erwachsene, am Wasser mehr. Platte und Feld: etwa jeder fünfte. Das Auto zeigt die Schicht.

## 5. Wege und Tageslauf
- Jede Person macht im Schnitt **knapp 3 Wege am Tag** von etwa 20 Minuten.
- **Womit:** arm vor allem zu Fuß und Bahn; einfach gemischt. Über alle: zu Fuß 25 %, Rad 6 %, Bus und Bahn 29 %, Auto 40 %.
- **Stoßzeiten:** 7–8 Uhr und 16:30–17:30 Uhr.
- Die Zeitfenster unten werden in der Karte zu Belegungstabellen je Zonenart × Werktag/Wochenende × 12 Fenster (Prüfregel Z3).

| Uhrzeit | Was man sieht |
|---|---|
| 5–7 | Müllabfuhr, Lieferwagen der Bäckerei, Frühschicht zu Hafen und Schlachthof, Filialen öffnen |
| 7–8 | **Stoßzeit:** Pendler zur Hochbahn und im Auto hinaus, Schüler verschwinden hinter dem Schulzaun |
| 8–12 | Rentner, Leute ohne Arbeit, Einkauf, Markt am Rathaus, Handwerker |
| 12–14 | Imbiss, Currywurst-Stände und Kiosk voll |
| 14–16:30 | Jugendliche an Bolzplatz, Basketballplätzen, Skaterplatz, Bahnhof; Einkäufer in Mitte; Taschendiebe |
| 16:30–18 | **Stoßzeit:** Pendler zurück, Hochbahn voll, Einkauf auf dem Heimweg |
| 18–22 | Kneipen füllen sich, Korbfreunde am Platz, Familien zu Hause, Fenster leuchten |
| 22–2 | Meile, Club, Feld; Dealer, Sprüher, Türsteher, Taxi |
| 2–5 | fast leer; Autoknacker, Schmuggler am Hafen, Streife, Penner |

**Kinder als Kulisse:** Schulhof und Kita hinter Zaun mit Geräuschen zu den Pausen, Spielplatz im Hof, Kinder an Fenstern.

## 6. Kriminalität
- **Verhältnis wie echt:** Von zehn Vorfällen etwa fünf Diebstahl, zwei Sprühen und Randale, einer Dealen oder Rausch, einer Streit oder Prügelei, einer hart.
- **Häufigkeit erhöht:** in Sichtweite des Spielers 3 bis 5 kleine Sachen je Spielstunde, etwas Hartes alle ein bis zwei Spielstunden. Nachts, auf der Meile, im Feld und am Hafen mehr.
- **Schießereien entstehen aus der Geschichte** (Mächte, Aufträge, der Spieler selbst), nicht aus dem Alltag.

## 7. Mächte und das „Long Game"
- **Stufe 1:** Der Spieler ist ein Niemand im Kesselhaus. Die Kiezgrößen, die Hafenleute und die Bäckerei-Kette gibt es schon; sie nehmen ihn nicht wahr.
- **Stufe 2:** Der Spieler fällt auf („Aufmerksamkeit" je Macht wächst mit dem, was er tut). Jede Macht kann Freund, Kunde oder Feind werden.
- **Stufe 3 (Karte wächst):** Mit jedem neuen Stadtteil kommen neue Mächte; Revierkämpfe im großen Stil erst dann.

## 8. Erinnerung: wenig sperren
**Nichts wird dauerhaft gesperrt.** Was sich ändert, sind Ton, Preis, Bereitschaft und wie schnell jemand die Polizei ruft. Höchstens kurz und mit Ausweg.

## 9. Offen
- Namenlose Passanten je Zone und Uhrzeit (aus den Belegungstabellen; Grenzen werden im neuen Motor gemessen).
- Namen, Farben und Auftreten der Crews und der Bäckerei-Kette (Platzhalter).
- Die Zahlen in 4.4 sind ein Vorschlag von Claude.

## 10. Abgleich mit Karte 2 (12.11., 4:50) – was vor dem Generieren der Figuren angepasst werden muss
Frage des Projektinhabers: „Müssen wir nicht unser NPC- und Bevölkerungsschicht-System nochmal anpassen, vor allem vor dem Generieren?“ Gemessen an der Karte (Entwurf 11): **ja, in sechs Punkten.** Die Grundzahlen (900 Benannte, Verteilung je Viertel) passen; die Karte bringt aber mehr mit, als dieser Plan kennt. Fassung 4 dieses Plans folgt, die Typenliste nimmt der Projektinhaber ab.

| Punkt | Plan (Fassung 3) | Karte 2 | Folge |
|---|---|---|---|
| Bewohner insgesamt | nur die 900 Benannten | 16.139 Wohnungen, also rund 30.000 Bewohner (bei 46 % Einpersonenhaushalten) | Die 900 sind 3 %; der Rest sind namenlose Passanten. Der Plan braucht Regeln, wer namenlos erscheint (heute nur über die Belegung aus San Andreas). |
| Arbeit auf der Karte | 204 Stellen (Handel 102, Dienste 45, Industrie und Hafen 34, Bau 23) | 89 Läden und Orte, davon 11 Sonderbauten; grob geschätzt 200 Stellen in Handel und Gastgewerbe und 60 in Diensten, dazu 24 Hallen und Hafenanlagen | Stellen neu zählen, je Gebäude in die Karte schreiben (Verbindungsplan Z4 verlangt das, die Karte hat das Feld noch nicht). |
| Crews | Kiezgrößen 14, Hafenleute 12 Benannte | im Verkehr 12–19 % Crew-Autos im Revier | Passt nicht zusammen: 12 Leute können nicht jedes fünfte Auto fahren. Entweder Fußvolk und Mitläufer (namenlos) dazu oder weniger Crew-Autos. |
| Schichten | arm, einfach; „am Wasser besser gestellt“ | Zonen: Platte arm, 27 einfach, 5 „Wohnen gut“; Häuser kennen nur arm (149) und einfach (1.145) | Schicht „gut“ je Haus nachziehen; Zustand der Häuser (789 abgewohnt, 438 gepflegt, 67 verfallen) mit der Schicht der Leute verbinden. |
| Leute-Gruppen | Alter × Lage × Viertel × Herkunft | Belegung nutzt die 11 Gruppen aus San Andreas (Arbeiter, Geschäftsleute, Nachtschwärmer, Landleute, Strandleute, Parkleute, Wohlhabende, Normale, Arme, Prostituierte, Kriminelle) | Es fehlt die Übersetzung in **unsere Typen** (deutsche Stadt der 90er). Ohne Typenliste weiß niemand, welche Figuren zu zeichnen sind. |
| Neue Orte | – | Klinik, Wache, Rathaus, großes Fitnessstudio, Club, 4 Supermärkte, Tankstelle, Autohändler, 6 Grundstücke | Personal, Stammgäste und Tagesläufe für diese Orte (zum Beispiel Türsteher der Kiezgrößen im Fitnessstudio, Nachtschicht an der Tankstelle). |

**Reihenfolge vor dem Generieren:** Für Gebäude-Bilder muss nichts warten (Bausatz, Zustand und Schicht stehen je Haus in der Karte). Für Figuren-Bilder zuerst: Typenliste (Vorschlag Claude, Abnahme Projektinhaber), Übersetzung der Gruppen, Zahl der Fassungen je Typ.

## Quellen
- Die kleine Berlin-Statistik 2000: https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/BBHeft_derivate_00006688/Kleine-Berlin-Statistik_dt_j00_BE.pdf
- Polizeiliche Kriminalstatistik 1995, Bulletin der Bundesregierung: https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/bulletin/die-kriminalitaet-in-der-bundesrepublik-deutschland-4-polizeiliche-kriminalstatistik-fuer-das-jahr-1995-805128
- Stadtverkehr Frankfurt 1998–2008 (traffiQ): https://www.traffiq.de/fileadmin/user_upload/pdfs/Publikationen/Stadtverkehr_Frankfurt_1998-2008.pdf
- „Wo bleibt die Zeit?" (bpb): https://www.bpb.de/shop/zeitschriften/apuz/28182/wo-bleibt-die-zeit/
- Erwerbstätige nach Wirtschaftssektoren (bpb): https://www.bpb.de/kurz-knapp/zahlen-und-fakten/soziale-situation-in-deutschland/61698/erwerbstaetige-nach-wirtschaftssektoren/
- „Die Platte kommt in die Jahre" (taz): https://taz.de/Die-Platte-kommt-in-die-Jahre/!5170031
- „Der soziale Frieden der Stadt ist in Gefahr" (taz): https://taz.de/Der-soziale-Frieden-der-Stadt-ist-in-Gefahr/!1312171
