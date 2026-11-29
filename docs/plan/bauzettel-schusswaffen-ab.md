# Bauzettel Schusswaffen und Waffenhandel (Ausbau-Lauf C 4, 29.11.2026) – Paket C3

Auftrag 2026-11-29-0959-ausbau-c (Lauf 4; bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Kampf: Regeln und Zahlen ganz – Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei; Steuerung und Gefühl später mit dem Projektinhaber“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
`src/k3/schuss.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach dem Nahkampf, eigener Zufallsstrang `schuss`). Abhängigkeiten nur als Übergabe (F68): Nahkampf `K` (Pflicht – dort steht das Leben der Leute), Läufer `F`, NPC I `N` (Wände), Geld `G`, Leben `L` (darf fehlen), Rückrufe `inventar()` (Polizei II) und `im_auto()`, Händler-Daten `art/karte3/waffen-daten.json` (`tools/karte3/waffen_daten.py`).
1. **Sieben Schusswaffen als Daten** (Tabelle in 4): Pistole, Revolver, Maschinenpistole, Schrotflinte, Abgesägte, Sturmgewehr (Kalaschnikow), Scharfschützengewehr. Je Waffe: Schaden, Takt, Reichweite, Magazin, Nachladen, Schuss je Packung, Preis der Waffe, Preis der Packung; Schrot: voller Schaden bis zu einer Nah-Grenze, danach linear weniger bis zur Reichweite.
2. **Eine Hand:** Der Spieler hält genau eine Waffe. `waehle(w)` nimmt eine Schusswaffe (sie muss im Inventar sein) oder gibt eine Nahkampfwaffe an den Nahkampf weiter (die Schusswaffe kommt weg). Solange eine Schusswaffe in der Hand ist, lehnt der Nahkampf Schläge ab (Grund `schusswaffe`); wählt man im Nahkampf eine Waffe, ist die Schusswaffe weg. Besitz steht im Inventar von Polizei II (Festnahme und Tod leeren es); ist die Schusswaffe nicht mehr im Inventar, ist die Hand leer (Faust) und ihre Munition weg.
3. **Munition** führt der Kern je Waffe: im Magazin und im Vorrat. Ein Schuss kostet einen Schuss aus dem Magazin; ist es leer, lädt `lade()` (oder der nächste Schuss) aus dem Vorrat nach – das dauert die Nachladezeit, in der nicht geschossen wird. Ohne Munition: abgelehnt (`keine_munition`).
4. **Schuss** `schiesse()`: nur zu Fuß und nicht, solange der Kern Leben den Spieler sperrt oder er liegt; frühestens einen Takt nach dem letzten Schuss. **Ziel** ist der nächste Läufer bis zur Reichweite, im Zielkegel (bis 10° neben der Blickrichtung) und ohne Wand dazwischen, der nicht schon liegt (umgehauen, schwer verletzt, tot); gibt es keinen, geht der Schuss ins Leere (kostet Munition). **Treffer** mit Wahrscheinlichkeit 1 bis zu einem Drittel der Reichweite, danach linear fallend auf 0,5 an der Reichweite; ein Fehlschuss kostet Munition und meldet den Schuss.
5. **Leben der Leute** bleibt im Nahkampf (eine Wahrheit): der Treffer geht über `K.verletze(m, schaden, { waffe, art: 'schuss', d })`. Neu im Nahkampf: Wer angeschossen wird, flieht (wer sich wehrte, flieht auch – „wer selbst nur Fäuste hat und einer Schusswaffe gegenübersteht, flieht“). Leben 0 durch einen Schuss: **tot** – liegt, wird nach 60 echten Sekunden abgeholt (wie schwer verletzt); ein toter Benannter ist nie mehr unterwegs. Die Geldbörse fällt wie beim Umhauen (dieselbe Regel); ein Treffer selbst bringt nie Geld.
6. **Waffenhandel:** drei Händler „unter der Hand“ an Orten aus den Daten (Hinterzimmer der beiden Hafenkneipen, Pfandhaus an der Meile), offen zu den Zeiten des Ladens. `kaufe(waffe)` bis 3 m vor der Tür: Preis bar (schwarz zuerst) über `geld.js` `vernichte(..., 'auswaerts')` (die Ware kommt von außerhalb), die Waffe kommt ins Inventar, eine Packung Munition ist dabei. `kaufe_munition(waffe)`: eine Packung, nur für eine Waffe im Inventar. Nahkampfwaffen gibt es dort auch (Preise aus `daten/preise.json`). Abgelehnt ändert nichts (Geld, Inventar, Munition).
7. **Ereignisse** (für C4; bis dahin nimmt sie niemand wahr): `schuss` (jeder Schuss am Ort des Spielers: Waffe, getroffen ja/nein; Reichweite 150 m wie `gefahr` in NPC I, Dauer 60 Spielsekunden), `schuss_treffer` (Opfer, Waffe, Schaden, Leben), `person_tot` (Opfer, Waffe), `waffe_gekauft` (Händler, Waffe, Betrag; Reichweite 0). Abgelehnte Aufrufe melden nichts.
8. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Entwickler-Menü „Schusswaffen (Probe)“ (zum Händler gehen, kaufen, Munition kaufen, wählen, schießen, nachladen, Läufer hinstellen), Zettel mit Waffe, Magazin, Vorrat, Ziel und dessen Leben; Sprungpunkte „Test: Schusswaffen – …“ in „Neu zum Testen“. Alles Sichtbare ist Platzhalter.

## 2. Was nicht gebaut wird
Tasten, Zielen mit der Maus, Fadenkreuz, Rückstoß, Mündungsfeuer, Ton (Steuerung und Gefühl später); Wurf- und Sprengwaffen (Molli, Granate, Raketenwerfer, Flammenwerfer, Elektroschocker – bleiben als Liste in `erfahrungen.md` 6, Frage an den Projektinhaber); Schießen aus dem Auto; Treffer an Autos, Scheiben, Dingen; Körperteile und Kopftreffer; Waffenkönnen (San Andreas); Schutzweste; Reaktionen Dritter, Panik, Zeugen, Polizei, Fahndung für Schüsse und Tote (C4); Gegner und Polizei mit Schusswaffen (C4, C5); legaler Waffenladen mit Waffenschein; Verkaufen von Waffen. Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei; am Nahkampf nur die neue Schnittstelle (`verletze`, Lage „tot“, Hand-Rückrufe), dessen Prüfungen danach neu.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Nahkampf (`nahkampf.js`) | `verletze`, `stand`, `liegt`, Rückrufe `hand_fern`, `lege_fern_weg` | Leben der Leute an zwei Stellen; Schlag mit der Pistole in der Hand; zwei Waffen in der Hand; ein Toter steht auf; Nahkampf ändert sich, solange nicht geschossen wird | S5, S6, S10 (Gleichlauf) |
| Polizei II (`polizei2.js`) | `inventar` (Rückruf) | Waffe in der Hand oder Munition, die nach Festnahme oder Tod nicht mehr im Inventar ist | S1, S3 |
| Leben (`leben.js`) | `gesperrt()`, `liegt()` | Schuss aus Krankenhaus, Gewahrsam, drinnen, als Fahrgast, im Liegen | S4 |
| Geld (`geld.js`) | `stand('sp:bar')`, `vernichte(…, 'auswaerts')` | Kauf ohne Geld; Geld aus dem Nichts; halb gebucht (Geld weg, keine Waffe) | S8, S10 (Bilanz) |
| NPC I (`npc.js`) | `frei()` (Wände) | Treffer durch eine Wand | S4 |
| Wirtschaft (`wirtschaft.js`) | Öffnungszeiten der Händler-Läden (Rückruf `offen`, sonst dieselbe Regel) | Kauf bei geschlossenem Laden | S8 |
| Ereignisse (Fundament) | vier Arten, Auslöser „spieler“ | Ereignis ohne Ursache | S4, S7, S8 |

## 4. Regeln mit Zahlen
| Waffe | Schaden | Takt s | Reichweite m | Magazin | Nachladen s | Packung | Waffe DM | Packung DM |
|---|---|---|---|---|---|---|---|---|
| Pistole | 25 | 0,3 | 30 | 12 | 1,5 | 50 | 500 | 45 |
| Revolver | 45 | 0,6 | 30 | 6 | 2,0 | 50 | 400 | 30 |
| Maschinenpistole | 15 | 0,1 | 25 | 30 | 2,0 | 100 | 1000 | 90 |
| Schrotflinte | 100 (bis 5 m) | 0,9 | 15 | 6 | 3,0 | 25 | 600 | 35 |
| Abgesägte | 100 (bis 3 m) | 0,6 | 8 | 2 | 2,0 | 25 | 350 | 35 |
| Sturmgewehr | 30 | 0,1 | 75 | 30 | 2,5 | 100 | 700 | 65 |
| Scharfschützengewehr | 125 | 1,4 | 100 | 5 | 3,0 | 20 | 2500 | 50 |
| Zahl | Wert | Herkunft |
|---|---|---|
| Schaden Pistole 25, Schrot 100, Scharfschütze 125; Reichweiten Pistole 30, Schrot 15, Sturmgewehr 75, Scharfschütze 100 m; Magazin Pistole 12 | | `re3-studie.md` 28 (GTA 3) |
| Takt | aus `erfahrung-altes-spiel.json` WEAPONS `rate` (0,3 / 0,6 / 0,085 / 0,85 / 0,55 / 0,11 / 1,4), auf Zehntel gerundet (ganze Runden) | altes Spiel [P] |
| Schaden Revolver 45, MP 15, Sturmgewehr 30; Magazine außer Pistole; Nachladen; Reichweite Revolver, MP, Abgesägte; Nah-Grenze Schrot 5 m / 3 m, danach linear bis 30 % an der Reichweite | | **A** (Verhältnisse des alten Spiels: Revolver doppelt so stark wie die Pistole, MP halb so stark) |
| Preise der Waffen | Pistole 500 (Makarow „vor einigen Jahren 250 Euro, ohne Munition“, Berliner Zeitung 2012, rund 490 DM); Revolver 400 („Revolver sind 50 Euro billiger“, Berliner Zeitung 2010); Sturmgewehr 700 („modernes Sturmgewehr 450–700 DM“ in den 1990ern, Balkan); MP 1000 („Maschinenpistole für 500 Euro“, 2014, nur als Überschrift gelesen – **A**); Schrotflinte 600, Abgesägte 350, Scharfschützengewehr 2500 **A** | Recherche (Quellen unten); 1996 eher billiger als 2010 (Abzug der Westgruppe, Balkan) |
| Packung | Preise aus `daten/preise.json` → `muni` (Entscheidung 09.11.: „alles kostet so viel wie in echt“); Schuss je Packung **A** | |
| Nahkampfwaffen beim Händler | Baseballschläger 35, Messer 25, Schlagring 20, Machete 40 DM | `daten/preise.json` → `waffe` |
| Zielkegel | 10° neben der Blickrichtung | **A**; `erfahrungen.md` 6: Ego-Sicht „enge Zielhilfe (nur Ziele innerhalb von etwa 7°)“ – für alle Sichten etwas weiter |
| Treffer | 1 bis Reichweite ÷ 3, linear auf 0,5 an der Reichweite | **A** |
| Händler | Hinterzimmer der Hafenkneipen L007 (Stadthafen), L008 (Hafen West), Pfandhaus L145 (Meile); Öffnungszeiten des Ladens; bis 3 m vor der Tür | **A** (Orte, an denen die Unterwelt verkehrt; `erfahrungen.md` 9 „Hehler: Waffen kaufen“); 3 m wie `kontakt_m` in NPC II |
| Geld für Waffen | verlässt die Stadt (Senke `auswaerts`), bar, schwarz zuerst | **A** |
| Tot | liegt, abgeholt nach 60 echten s; Benannte nie mehr unterwegs | wie schwer verletzt in C2 (**A**) |
| Ereignis `schuss` | 150 m, 60 Spielsekunden | wie `gefahr` in `npc.js` („Platzhalter für Schuss und Explosion“) |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 6; „Ja, Claude entscheidet“, kippbar): „19 Waffen [W: echte Waffen als Vorbild, ohne Herstellernamen]“ – sieben Schusswaffen jetzt (Kalaschnikow „ausdrücklich gewünscht“ als Sturmgewehr; Name im Spiel Platzhalter), Wurf- und Sprengwaffen offen · „Waffenrad, Ziellinie, Fadenkreuz“ [K] – offen (Steuerung) · „Gangs tragen Waffen; reichere Crew = bessere Waffen“ – C5 · „Ego-Sicht: enge Zielhilfe 7°, Rückstoß, Mündungsfeuer“ – Zielkegel 10° für alle Sichten, Rest Aussehen (offen) · „Kein Geld fürs Töten“ [W] – bleibt (nur die Börse wie beim Umhauen) · „Hehler: Waffen kaufen“ (`erfahrungen.md` 9) – Händler unter der Hand.

## 5. Prüfung zuerst (`test/k3-schuss.cjs`, vor dem Kern; Ausgangswert `art/karte3/schuss-ausgangswert.txt`)
Sollwerte in `SOLL` des Tests (F66), Gegenproben als Mutationen in `test/k3-schuss-mutationen.cjs`. Welt wie die Probe (`gesamt.js` `baue`, Objekt D der Gamedesign-Probe, F58) mit Leben, Nahkampf und Schuss über ihre `verknuepfe()`.
| Prüfung | Was |
|---|---|
| S1 Waffen, Hand, Besitz | sieben Waffen mit allen Zahlen; wählen nur aus dem Inventar; eine Hand (Schusswaffe ↔ Nahkampf); nach Festnahme und Tod leer, Munition weg; falsche Aufrufe ändern nichts |
| S2 Munition und Nachladen | Magazin genau, Nachladen auf die Runde (eine Runde zu früh abgelehnt), Vorrat, leer abgelehnt, Packung genau |
| S3 Takt | je Waffe auf die Runde genau, auch nach Fehlschuss und ins Leere |
| S4 Ziel und Sperren | Reichweite genau und beidseitig; Kegel 10° beidseitig; Wand; der Nähere; Liegende zählen nicht; ins Leere; Krankenhaus, Gewahrsam, drinnen, Fahrgast, Auto, liegt |
| S5 Treffer und Schaden | Schaden je Waffe, Schrot nach Abstand (genau an den Grenzen), Trefferanteil nah 1 und an der Reichweite 0,5 (über viele), Leben im Nahkampf; Opfer flieht, auch wer sich wehrte |
| S6 Tot | Leben 0 durch Schuss: tot, liegt am Ort, genau 60 s, dann weg; Benannter nie mehr unterwegs; Börse wie beim Umhauen; kein Treffer auf Tote |
| S7 Ereignisse | vier Arten Feld für Feld; abgelehnt meldet nichts |
| S8 Händler | Orte aus den Daten, 3 m genau, Öffnungszeiten (Minute, Mitternacht), Preis genau, schwarz zuerst, nur bar, Waffe und Packung; Munition nur für Waffen im Inventar; abgelehnt ändert nichts |
| S9 Nahkampf unverändert | Prüfung Nahkampf läuft mit Schuss-Kern genauso; Schlag mit Schusswaffe abgelehnt |
| S10 Zustände, Gleichlauf, Langlauf | Prüfsumme zweimal gleich; jedes Feld im Zustand; alle anderen Systeme mit und ohne Schuss gleich, solange nicht geschossen wird; Langlauf: Geld-Bilanz 0, kein Toter bewegt sich, niemand steht für immer; Kerne unberührt; Probelauf |
Messgrößen: Schüsse bis tot je Waffe und Abstand, Trefferanteil je Abstand, Kosten je Toten (Munition), Ausgaben je Waffe.

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C3 „Schusswaffen und Waffenhandel (Werte, Preise in D-Mark)“, „Regeln und Zahlen ganz“, Grenzen | – |
| `erfahrungen.md` 6, 9; `daten/erfahrung-altes-spiel.json` → WEAPONS, SHOPS | Fassung 1, 13.11. | Waffenliste, Takt, „Hehler: Waffen kaufen“, „Kein Geld fürs Töten“ | Schaden nach GTA 3 (Skala 100); Wurf- und Sprengwaffen nicht gebaut |
| `daten/preise.json` → `waffe`, `muni` | 13.11. | Packungen; Nahkampfwaffen | Preise der Schusswaffen nach der Recherche (die Tabelle war aus dem alten Spiel, nie belegt) |
| `re3-studie.md` 7.2, 28, 36 | Fassung 2, 11.11. | Schaden und Reichweiten GTA 3; Fäuste gegen Schusswaffe → Flucht; San Andreas: Waffe mit Munition gekauft | keine Waffenstufen, keine Fähigkeiten |
| `verbindungen.md` 2, 3 | Fassung 3 | eine Wahrheit (Leben der Leute im Nahkampf, Besitz im Inventar), nichts hängt für immer | – |
| `bauzettel-nahkampf-ab.md` | Fassung 2, 29.11. | Ziel, Sperren, Börse, Abholen, Ereignis-Maße | – |
| Berliner Zeitung, „Der illegale Handel von Pistolen und Gewehren floriert“, 20.10.2010 (https://www.berliner-zeitung.de/article/der-illegale-handel-von-pistolen-und-gewehren-floriert-sie-gelangen-in-einzelteilen-zum-kunden-77-scharfe-waffen-und-15000-patronen-entdeckt-7473), gelesen 29.11.2026 | – | Pistolen „ab 250 Euro“, „Revolver sind 50 Euro billiger“, Kalaschnikow „mehr als 1000 Euro“, „Die Munition kostet extra“ | Euro 2010, nicht 1996 |
| Berliner Zeitung, „Von Ceska bis Kalaschnikow“, 07.05.2012 (https://www.berliner-zeitung.de/mensch-metropole/von-ceska-bis-kalaschnikow-illegaler-waffenhandel-in-berlin-floriert-li.9786), gelesen 29.11.2026 | – | Makarow „vor einigen Jahren 250 Euro, ohne Munition“ | Euro |
| Blog „Deutschlands illegale Waffen“, 29.04.2014 (https://lawgunsandfreedom.wordpress.com/2014/04/29/deutschlands-illegale-waffen/), gelesen 29.11.2026 | – | 1990er (Balkan): „Ein modernes Sturmgewehr war für 450 – 700 DM zu haben“ | Blog, ungeprüft |
| Neues Deutschland, 23.01.2010 (über ag-friedensforschung.de), gelesen 29.11.2026 | – | 1990 Angebotsliste aus NVA-Beständen (Makarow 10 DM, Kalaschnikow 45–48 DM) | Großhandel ins Ausland, kein Straßenpreis – nicht übernommen |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Die drei Händler-Läden haben eine Tür im Gehwegnetz | `art/karte3/npc-daten.json` → `laeden` | L007 (1310,0 / 1995,4), L008 (629,2 / 1808,6), L145 (402,8 / 1572,1), alle mit Tür (drittes Feld 1) |
| Öffnungszeiten | `art/karte3/wirtschaft.json` | Hafenkneipen täglich 10:00–01:00 (600–1500 min), Pfandhaus werktags 7:00–18:30, samstags 7:00–14:00, sonntags zu |
| Festnahme ersetzt das Inventar-Objekt, der Tod leert die Liste | `src/k3/polizei2.js` Zeile 144, `src/k3/leben.js` `tod` | ja – deshalb fragt der Kern das Inventar jedes Mal neu und löscht Munition für Waffen, die nicht mehr darin sind |
| Das Leben der Leute steht nur im Nahkampf | `src/k3/nahkampf.js` (`k`, `treffer`) | ja; `verletze` ist eine dünne Schnittstelle auf denselben Ablauf |
| Bargeld kann über `vernichte` die Stadt verlassen | `src/k3/geld.js` Zeile 95 (Senke `auswaerts`), `leben.js` (Behandlung) | ja |
