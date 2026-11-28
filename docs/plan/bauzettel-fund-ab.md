# Bauzettel A8 – Fundsachen und Flohmarkt (Spur A „Geld und Aufstieg“, Lauf 9, 29.11.2026, 00:10)

Auftrag 2026-11-29-0010-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Aktivitäten: … Pfand, Fundsachen, Flohmarkt“; Abschnitt 4: A8 vor A7). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Geteilt** (ausbau-lauf-a.md Punkt 6): **A8a Fundsachen** (dieser Zettel, Abschnitte 1–6) und **A8b Flohmarkt** (Abschnitt 7, eigener Kern, eigener Lauf-Schritt).

## 1. Was gebaut wird (A8a)
Ein Rechenkern `src/k3/fund.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener fester Zufall aus Saat, Tag und Ort, Geld nur über `geld.js`) und die Ortsdaten `art/karte3/fund-daten.json` (Werkzeug `tools/karte3/fund_daten.py`):
1. **Sachen an festen Orten** (Fundregel: „Auf Gehweg und Straße liegt nur Pfand. Alles andere steckt meist in Sachen“): eine **Tonne** an der Haustür jedes bewohnten Hauses (3 371), ein **Container** an jedem Betrieb mit Hof und jedem großen Markt (18). **Sperrmüll** steht an jedem Spieltag vor 1 % der Wohnhäuser (fester Zufall aus Tag und Haus) und bleibt zwei Spieltage (den Tag und den nächsten).
2. **Durchwühlen** zu Fuß bis 1,5 m: was drinsteckt, steht fest (fester Zufall aus Saat, Tag und Ort) – nichts, ein Stück **Kram**, ein **Tonträger** (Kassette, Platte, CD) oder **Kleingeld**. Danach ist das Ding leer: Tonne und Container bis zum nächsten Spieltag, Sperrmüll für immer (bis er weg ist). Kein Durchwühlen im Wagen, im Gewahrsam.
3. **Der Ort entscheidet:** der Wert eines Stücks hängt an der Schicht des Hauses (arm weniger, wohlhabend mehr); Tonträger stecken öfter in Sachen nahe einem Mixtape-Laden; Kleingeld gibt es nur in Tonnen und Containern, Sperrmüll hat das meiste Kram.
4. **Tasche:** höchstens 8 Stücke (Kram und Tonträger zusammen). Was nicht passt, bleibt im Ding (es ist danach nicht leer). Tonträger zählen außerdem in eine **Sammlung** (verschiedene Nummern [Tonträger 1] … [Tonträger 40], Platzhalter) – als Sammelstück, ohne Belohnung (Abschnitt 19: keine geheimen Belohnungen; „Feinheiten später“).
5. **Verkaufen beim Trödler** (Art `troedel`, offen, bis 8 m): ein Drittel des Werts, abgerundet auf 10 Pfennig. Geldweg wie Pfand (A3): Topf der Bewohner → Kasse des Trödlers → Spieler im selben Augenblick; die Kasse bleibt gleich. Kleingeld kommt aus dem Topf der Bewohner direkt (verloren, weggeworfen), sauber.
6. **Ereignis** `fund_wuehlen` (Reichweite 0, nur zum Mitzählen und für die Anzeige) – Leute reagieren in A8a **nicht** (keine neue Art in `npc.js`; offen, kippbar).
7. **Sichtbar** in der Probe-Spieldatei der Spur (Gruppe „Ausbau A8 (Probe): Fundsachen“, Zettel, Sprungpunkte „Test: A8 – …“), Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) angemeldet.

## 2. Was nicht gebaut wird
Keine Handgriffe (kein Treten, kein Herausfallen, kein Bild der Sachen außer Platzhalter-Marken), keine offen liegenden Funde an abgelegenen Orten (Hofecke, Ufer, Park: die Karte hat dafür noch keine begehbaren Punkte), keine Verstecke und kein Penner mit Tipp, keine Waffen, Jacken, Pflaster, Sprühdosen, Rauschmittel in Sachen (Kampf und Crews sind Spur C, Rausch ist Abschnitt 19 „weg“), keine Flaschen in Tonnen (`kleinkram.js` bleibt unverändert), kein Ankauf im Mixtape-Laden oder Pfandhaus, keine Tauschbörse (Abschnitt 19), keine Möbel aus dem Sperrmüll (Einrichten ist nicht beschlossen), keine Namen der Stücke. `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Fund ↔ Geld | `buche(hh:lohn → sp:bar, 'fund_geld', nur_sauber)`; Verkauf: `buche(hh:lohn → kasse, 'troedel_ausgleich')` + `buche(kasse → sp:bar, 'troedel_ankauf')` | Geld aus dem Nichts; Schwarzgeld; mehr als ein Drittel des Werts; Kasse des Trödlers ändert sich | F1, F5 |
| Fund ↔ Wirtschaft I | liest `laeden` (art, auf, kasse), `offen`, `pool` | irgendein Topf außer Bargeld und Topf der Bewohner hat durch Fund einen anderen Stand | F1 (jeder Topf nach jedem Tag, zwei Welten) |
| Fund ↔ Betriebe | liest `S` (Stand) | Verkauf an einen leeren Laden | F5 |
| Fund ↔ Polizei I/II | Haken `gewahrsam()` | Durchwühlen oder Verkaufen im Gewahrsam | F3, F5, Gesamtwelt |
| Fund ↔ Auto, Bus, Bahn, Taxi | Haken `unterwegs()` | Durchwühlen oder Verkaufen aus dem Wagen | F3, F5 |
| Fund ↔ Daten | `fund-daten.json` (Tonnen, Container, Schicht, mix), Sperrmüll aus Tag und Haus | ein Ort, den es in der Karte nicht gibt; zwei Dinge in 1,5 m | F2, F9 |
| Fund ↔ Uhr | Inhalt aus Tag und Ort; „leer“ als Tag des Durchwühlens; Sperrmüll aus seinem Starttag | Inhalt hängt an der Uhrzeit oder am Weg des Spielers; Zeitsprung macht etwas voll, das leer sein muss, oder umgekehrt | F2, F4 |
| Fund ↔ Ereignisse | `melde('fund_wuehlen', reichweite 0)` | mehr als ein Ereignis je Durchwühlen; Zeugen, Panik | F8 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Tonnen | je bewohntes Haus eine, an der Haustür (3 371) | `erfahrungen.md` 10 („Tonnen“); Ort aus `gehwege.json` |
| Container | Betriebe mit Hof (Lager, Spedition, Schrottplatz, Bootswerft, Baumarkt, Fischhalle) und große Märkte (Supermarkt, Kaufhalle, Discounter): 18 | **A** (Höfe wie Tagelohn A3) |
| Sperrmüll | je Spieltag 1 % der Wohnhäuser, steht 2 Spieltage | **A** |
| durchwühlen | zu Fuß bis 1,5 m, das nächste Ding | **A** (altes Spiel `wuehlNear` 1,15 Felder – Feldgröße nicht nachgelesen) |
| leer danach | Tonne, Container: bis zum nächsten Spieltag; Sperrmüll: bis er weg ist | **A** (altes Spiel: `q.sT = Game.t + 300`, Einheit nicht nachgelesen – nicht übernommen, LA17) |
| Inhalt Tonne | Kram 6 %, Tonträger 1 % (nahe Mixtape 3 %), Kleingeld 2 %, sonst nichts | **A** |
| Inhalt Container | Kram 12 %, Tonträger 1 % (nahe Mixtape 3 %), Kleingeld 4 % | **A** |
| Inhalt Sperrmüll | 1–3 Stück Kram (1: 50 %, 2: 35 %, 3: 15 %), dazu Tonträger 25 % (nahe Mixtape 50 %); kein Kleingeld | **A** |
| Wert Kram | 2–40 DM (Grundwert 2 + 38·x³ DM, auf ganze DM; im Mittel rund 11,50 DM) × Schicht: arm 0,6, einfach 0,9, wohlhabend 1,4 | Spanne: `daten/preise.json` `fund` [2, 40] („Geld, das auf der Straße liegt“ – **umgedeutet (A)** auf den Wert eines Fundstücks); Faktor: `erfahrung-altes-spiel.json` `KLASSE[].beute` (**umgedeutet (A)**) |
| Tonträger | Kassette 50 % (3 DM), Platte 30 % (10 DM), CD 20 % (8 DM); Nummer 1–40 (Sammlung) | **A** (Werte geschätzt; Anteile nach der Zeit, 1996 noch viele Kassetten) |
| Kleingeld | 2–10 DM in ganzen Mark (gleich verteilt), sauber, aus dem Topf der Bewohner | Spanne aus `fund` [2, 40] gekürzt (**A**: in einer Tonne liegt kein Vierziger) |
| Tasche | 8 Stücke | **A** |
| Ankauf beim Trödler | ein Drittel des Werts, abgerundet auf 10 Pf; offener Laden der Art `troedel`, bis 8 m | taz 30.7.2012 (Händler kauft für 20, verkauft „fürs Dreifache“, siehe Quellen); Nähe wie A3 |
| Ereignis | `fund_wuehlen`, Reichweite 0, Dauer 60 s | **A** |

## 5. Prüfung zuerst (`test/k3-fund.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/fund-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| F1 Geld stimmt | `geld.pruefe()`, `wirtschaft.pruefe()`, `fund.pruefe()` 0 nach jedem Fall; zwei Welten mit und ohne Fund über einen Monatswechsel: jeder Topf außer Bargeld und Topf der Bewohner nach jedem Spieltag gleich (LA6); Bargeld = Kleingeld + Verkäufe |
| F2 Orte und Inhalt | Zahl der Tonnen und Container aus den Daten (Häuser mit Bewohnern, Arten); kein Ding doppelt; Inhalt fest (zweimal gleich, andere Saat, anderer Tag anders); Anteile je Art im Band (viele Tage × alle Orte, Band kleiner als der kleinste Fehler, LA16); Sperrmüll 1 % je Tag, steht genau 2 Tage; Mixtape-Nähe verdreifacht/verdoppelt Tonträger; Schicht wirkt auf den Wert (arm < einfach < wohlhabend) |
| F3 Durchwühlen | 1,4 / 1,6 m; das nächste Ding; im Wagen, im Gewahrsam nicht; leeres Ding gibt nichts; Kleingeld bar und sauber; Tasche voll → Stück bleibt drin, Ding nicht leer |
| F4 Leer und neu | Tonne nach dem Durchwühlen leer, am nächsten Tag neu (auch nach einem Zeitsprung über Tage); Sperrmüll leer bis weg; Spielstart (Tag 0) und anderer Starttag; über Mitternacht |
| F5 Verkaufen | jeder Ablehnungsgrund (nichts in der Tasche, andere Art, zu, 7,9 / 8,1 m, leerer Laden, Gewahrsam, unterwegs, Topf leer); Betrag ein Drittel abgerundet; Kasse gleich; Topf zahlt; Tasche danach leer; Tonträger bleiben in der Sammlung |
| F6 Sammlung | jede Nummer zählt einmal; verkauft bleibt sie gezählt; 40 verschiedene höchstens |
| F7 Gleichlauf | Prüfsumme zweimal gleich; Welt mit Kern ohne Handlung = Welt ohne Kern (alle Töpfe); Prüfsumme unterscheidet Tasche, Leer-Liste, Sammlung |
| F8 Ereignisse | genau eins je Durchwühlen (auch „nichts drin“), Reichweite 0; nach einem Sprung über Tage geht keine Buchung verloren (LA10: Geld aus Ständen, nicht aus Ereignissen) |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-fund-mutationen.cjs`) |
| Langlauf | 30 Spieltage: jeden Tag eine feste Runde an 40 Tonnen, 2 Containern und dem Sperrmüll des Viertels, abends verkaufen – Geld je Art und Tag, gegen Pfand und Tagelohn |

## 6. Gebaut und gemessen
(folgt nach dem Bau)

## 7. A8b Flohmarkt (Vorschlag, eigener Schritt nach A8a)
Ort: Sonderfläche „Flohmarkt“ der Karte (Altstadt, Hof an einem Speicher an der Kaistraße, Grund 58 × 46 m; Vorbild der Karte: „unter der Woche wenige Stände, am Wochenende voll“). Samstag und Sonntag 8–16 Uhr voll, werktags 10–18 Uhr wenige Stände (**A**). Je Stand und Tag ein festes Angebot (fester Zufall), Preis über dem Wert; **Feilschen**: ein Gebot ab der verdeckten Untergrenze des Händlers wird angenommen, sonst Gegengebot; nach drei abgelehnten Geboten handelt der Händler an dem Tag nicht mehr. **Eigener Stand**: Standgebühr je Tag (taz 2012: 3–5 € je Meter → **A** 20 DM für 3 m), Verkauf an vorbeigehende Läufer, Kaufwahrscheinlichkeit sinkt mit dem Preis. Untergrenze der Händler über dem eigenen Verkaufspreis, damit kein Kreislauf „kaufen und gleich wieder verkaufen“ Geld macht. Kein Versteigern (offen, kippbar). Einzelheiten im Nachtrag dieses Zettels, wenn A8b gebaut wird.

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Umfang – Aktivitäten: … Pfand, Fundsachen, Flohmarkt“, „Ja, Claude entscheidet“ – kippbar; Abschnitt 4 und 5), Stand 28.11.2026 (Nachtrag 5).
- **Projektinhaber, 15.11.2026, 01:09** (`ideen.md`, `entscheidungen.md` 15.11., 01:55): „Wir brauchen unbedingt einen Flohmarkt in der Altstadt, mit coolen Spielmechaniken: Immer wieder random zeug, nützliches, witziges, secrets, komisches zu ersteigern und erhandeln. Man kann selbst einen Stand eröffnen usw.“ – „vor dem Bau gemeinsamer Durchgang“; ersetzt durch „Ja, Claude entscheidet“ der Fragerunde vom 27.11. (kippbar). „secrets“ nur ohne geheime Belohnung (Abschnitt 19, Grundsatz G7).
- **Erfahrungen** (`erfahrungen.md` 10, 19, 20; Stand 13.11.2026, in Lauf 9 gelesen): „Fundregeln: Auf Gehweg und Straße liegt nur Pfand. Alles andere steckt meist in Sachen (Sperrmüll, Tonnen, Container, Sofa, Paletten – durchwühlen oder treten) … Was es wo gibt, hängt am Ort … Durchwühlte Sachen sind eine Weile leer.“ · „Kassetten, Platten, CDs kommen wieder – als Collectibles, Feinheiten später.“ · „Der Ort entscheidet, nicht der Zufall je Feld“.
- **Altes Spiel, nur gelesen** (`alt/src/62-street.js`, Kopf und `ordnen`, `wuehl`; `alt/src/05-preise.js` Zeilen 64–66): `FUNDREGEL` (Tonträger `near:'kopier'` = Mixtape-Laden laut `SHOPS`; Geld in `container, tonne, bin, muell, saecke`), `fund:[2,40]` „Geld, das auf der Straße liegt“, `platte:40` gehört zum Heft (nicht zum Tonträger, nicht übernommen). Kein Code übernommen.
- **Tabellen** (`daten/erfahrung-altes-spiel.json` `KLASSE[].beute` 0,6 / 0,9 / 1,4 / 2,2; `daten/preise.json` `fund`).
- **Karte 3** (`art/karte3/karte.json` `sonderflaechen` „Flohmarkt“; `wirtschaft.json` `haeuser`, `laeden`; `gehwege.json` `tueren`; `npc-daten.json` `laeden`), Stand 28.11.2026.
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, in Lauf 9 gelesen): eine Wahrheit; fester Takt; eigener Zufall; nichts hängt für immer; erst messen.
- **Netzrecherche (29.11.2026):** (a) taz, 30.7.2012, „Trödelhändler in Spandau: Vom Wert des Gerümpels“ (https://taz.de/Troedelhaendler-in-Spandau/!5087862/): „Er kriegt die gebrauchten Matratzen von mir für 20 Euro das Stück und verkauft fürs Dreifache“; „Der Meter Standfläche kostet ihn so um die drei bis fünf Euro“; Feilschen „für 80 Euro … die kostet 100“. **Nicht von 1996** – für 1996 keine Zahl gefunden. (b) Berliner Zeitung, 17.8.1998, „Flohmarkt am Fehrbelliner Platz droht das Aus“ (https://www.berliner-zeitung.de/archiv/flohmarkt-am-fehrbelliner-platz-droht-das-aus-troedel-unerwuenscht-li.1224358): nur die Platzmiete des Veranstalters, keine Standgebühr je Stand. (c) Sperrmüll in ostdeutschen Städten 1996: nichts Brauchbares gefunden.
- **Fehlerliste** F56, F59, F65–F80, LA1–LA18; Regeln im Kurzstand Abschnitt 6.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Jedes bewohnte Haus hat eine Tür im Gehwegnetz** – geprüft: 3 371 von 3 371 Häusern in `wirtschaft.json` stehen in `gehwege.json` `tueren` (Schicht: arm 100, einfach 2 986, wohlhabend 285).
2. **Zwei Dinge liegen nie in 1,5 m** – geprüft: kleinster Abstand zweier Tonnen 4,1 m, Median zum nächsten 11,5 m (Stichprobe 300); keine zwei gleichen Punkte.
3. **Es gibt Container-Orte** – geprüft: 18 (Lager 7, Supermarkt 3, Discounter 2, Baumarkt, Fischhalle, Kaufhalle, Schrottplatz, Spedition, Bootswerft je 1).
4. **Mixtape-Läden gibt es** – geprüft: 2 Läden der Art `mixtape`; 515 Tonnen liegen bis 200 m an einem.
5. **Trödler gibt es und sie sind offen** – geprüft in A3: 11 Läden der Art `troedel`, werktags 7:00–18:30 Uhr, samstags bis 14:00, sonntags zu.
6. **Der Topf der Bewohner hat genug sauberes Geld** – geprüft in A2/A3 (nie unter 4,66 Mio. DM).
7. **Die Flohmarkt-Fläche steht in der Karte** – geprüft: `karte.json` `sonderflaechen[4]` „Flohmarkt“, Grund 1033,5–1091,5 × 1928,5–1974,0, Mitte 1062,5 / 1951,2.
8. **Ein Spieltag dauert 48 echte Minuten** (Tempo 30, „ein Spielmonat ≈ 24 echte Stunden“, Kurzstand A5) – ein Weg von 20 m zur nächsten Tür kostet rund 7 Spielminuten; daran gemessen soll Wühlen unter dem Tagelohn (8 DM je Spielstunde) bleiben (Langlauf F1).
