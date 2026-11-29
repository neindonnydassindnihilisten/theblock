# Bauzettel A8 – Fundsachen und Flohmarkt (Spur A „Geld und Aufstieg“, Lauf 9, 29.11.2026, 00:10)

Auftrag 2026-11-29-0010-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Aktivitäten: … Pfand, Fundsachen, Flohmarkt“; Abschnitt 4: A8 vor A7). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Geteilt** (ausbau-lauf-a.md Punkt 6): **A8a Fundsachen** (dieser Zettel, Abschnitte 1–6) und **A8b Flohmarkt** (Abschnitt 7, eigener Kern, eigener Lauf-Schritt).

## 1. Was gebaut wird (A8a)
Ein Rechenkern `src/k3/fund.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener fester Zufall aus Saat, Tag und Ort, Geld nur über `geld.js`) und die Ortsdaten `art/karte3/fund-daten.json` (Werkzeug `tools/karte3/fund_daten.py`):
1. **Sachen an festen Orten** (Fundregel: „Auf Gehweg und Straße liegt nur Pfand. Alles andere steckt meist in Sachen“): **Tonnenplätze** – im Altbau an der Haustür jedes bewohnten Hauses (Stellvertreter für den Hof), im Plattenbau ein Müllplatz je Block (zusammen 3 279, davon 8 Müllplätze); ein **Container** an jedem Betrieb mit Hof und jedem großen Markt (18). **Sperrmüll** steht am Termin des Viertels (Tag 3, 7, 11 … eines 30-Tage-Kreises) an 8 % der Tonnenplätze, vom Vorabend 16 Uhr bis zur Abfuhr um 9 Uhr. *(Fassung 2; Fassung 1: Tonne je Haus, Sperrmüll 1 % je Tag für zwei Tage.)*
2. **Durchwühlen** zu Fuß bis 1,5 m: was drinsteckt, steht fest (fester Zufall aus Saat, Tag und Ort) – nichts, ein Stück **Kram**, ein **Tonträger** (Kassette, Platte, CD) oder **Kleingeld**. Danach ist das Ding leer: Tonne und Container 24 Spielstunden, Sperrmüll bis zur Abfuhr. Am Ort gilt das nächste Ding; am selben Punkt der Sperrmüll vor der Tonne. Kein Durchwühlen und Verkaufen im Wagen, im Gewahrsam und drinnen (Unterschlupf, Lackierer).
3. **Der Ort entscheidet:** der Wert eines Stücks hängt an der Schicht des Hauses (arm weniger, wohlhabend mehr), die Menge an den Bewohnern des Platzes; Tonträger stecken öfter in Sachen nahe einem Mixtape-Laden; Kleingeld gibt es nur in Tonnen und Containern, Sperrmüll hat das meiste Kram.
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
| Fund ↔ Polizei I/II | Haken `gewahrsam()`, `drin()` | Durchwühlen oder Verkaufen im Gewahrsam oder drinnen | F3, F5, F9, Gesamtwelt GF2 |
| Fund ↔ Auto, Bus, Bahn, Taxi | Haken `unterwegs()` | Durchwühlen oder Verkaufen aus dem Wagen | F3, F5 |
| Fund ↔ Daten | `fund-daten.json` (Tonnenplätze, Container, Schicht, Bewohner, mix), Sperrmüll aus Termin und Platz | ein Ort, den es in der Karte nicht gibt; zwei Dinge am selben Punkt (außer Sperrmüll am Tonnenplatz) – in 1,5 m dürfen zwei liegen (Container und Tonne 0,6 m), es gilt das nächste (Fassung 2, Befund 7) | F2, F9 |
| Fund ↔ Uhr | Inhalt aus Tag und Ort; „leer“ als Tag des Durchwühlens; Sperrmüll aus seinem Starttag | Inhalt hängt an der Uhrzeit oder am Weg des Spielers; Zeitsprung macht etwas voll, das leer sein muss, oder umgekehrt | F2, F4 |
| Fund ↔ Ereignisse | `melde('fund_wuehlen', reichweite 0)` | mehr als ein Ereignis je Durchwühlen; Zeugen, Panik | F8 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Tonnenplätze | Altbau: je bewohntes Haus einer an der Haustür; Plattenbau: einer je Block an der Tür des mittleren Hauses (3 279, davon 8 Müllplätze) | `erfahrungen.md` 10 („Tonnen“); Ort aus `gehwege.json`; Platte nach Befund 1 des zweiten Prüfers (**A**) |
| Container | Betriebe mit Hof (Lager, Spedition, Schrottplatz, Bootswerft, Baumarkt, Fischhalle) und große Märkte (Supermarkt, Kaufhalle, Discounter): 18, Schicht immer „einfach“ | **A** |
| Sperrmüll | am Termin des Viertels (Viertel nach Namen sortiert, i-tes: Tag 3 + 4 i im 30-Tage-Kreis), 8 % der Plätze; steht vom Vorabend 16:00 bis 9:00 | **A** (Befund 2: feste Termine, abends hinaus, morgens Abfuhr) |
| durchwühlen | zu Fuß bis 1,5 m (einschließlich), das nächste Ding; am selben Punkt Sperrmüll vor Tonne; mit voller Tasche das nächste Ding, das nichts oder nur Kleingeld hat | **A** (altes Spiel `wuehlNear` 1,15 Felder – Feldgröße nicht nachgelesen) |
| leer danach | Tonne, Container: 24 Spielstunden ab dem ersten Griff, danach der Inhalt des laufenden Tags; Sperrmüll: bis zur Abfuhr | **A** (Befund 8; altes Spiel `q.sT = Game.t + 300`, Einheit nicht nachgelesen – nicht übernommen, LA17) |
| Inhalt Tonne (20 Bewohner) | Kram 6 %, Tonträger 1 % (nahe Mixtape 3 %), Kleingeld 2 %, sonst nichts; alle Anteile × Bewohner / 20, zwischen 0,5- und 3-fach | **A** (Bewohner: Befund 9) |
| Inhalt Container | Kram 12 %, Tonträger 1 % (nahe Mixtape 3 %), Kleingeld 4 % | **A** |
| Inhalt Sperrmüll | 1–3 Stück Kram (1: 50 %, 2: 35 %, 3: 15 %), dazu Tonträger 25 % (nahe Mixtape 50 %); kein Kleingeld | **A** |
| Wert Kram | 2–40 DM (Grundwert 2 + 38·x³ DM, auf ganze DM; im Mittel rund 11,50 DM) × Schicht: arm 0,6, einfach 0,9, wohlhabend 1,4; Platzhalter-Sorten [Kram 1]–[Kram 12] | Spanne: `daten/preise.json` `fund` [2, 40] (**umgedeutet (A)**); Faktor: `erfahrung-altes-spiel.json` `KLASSE[].beute` (**umgedeutet (A)**) |
| Tonträger | Kassette 45 % (2 DM), Platte 40 % (3 DM), CD 15 % (8 DM); Nummer 1–40 (Sammlung) | **A** (geschätzt; Befund 4: 1996 Platten massenhaft weggeworfen, CDs mehr wert) |
| Kleingeld | 0,50–5,00 DM in Groschen (gleich verteilt), sauber, aus dem Topf der Bewohner; was der Topf nicht zahlen kann, ist weg | **A** (Befund 3: 10 DM ist ein Schein) |
| Tasche | 8 Stücke | **A** |
| Ankauf beim Trödler | ein Drittel des Werts („Wert“ = Verkaufspreis beim Trödler), abgerundet auf 10 Pf; offener Laden der Art `troedel`, bis 8 m (einschließlich) an Tür oder Mitte; was der Topf nicht zahlen kann, bleibt in der Tasche, billigere Stücke danach gehen noch | taz 30.7.2012 („fürs Dreifache“; **nicht 1996**, Befund 5); Nähe wie A3 |
| Ereignis | `fund_wuehlen`, Reichweite 0, Dauer 60 s | **A** |

## 5. Prüfung zuerst (`test/k3-fund.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/fund-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| F1 Geld stimmt | `geld.pruefe()`, `wirtschaft.pruefe()`, `fund.pruefe()` 0 nach jedem Fall; zwei Welten mit und ohne Fund über einen Monatswechsel: jeder Topf außer Bargeld und Topf der Bewohner nach jedem Spieltag gleich (LA6); Bargeld = Kleingeld + Verkäufe |
| F2 Orte und Inhalt | Zahl der Tonnenplätze und Container aus den Daten (jedes bewohnte Haus an genau einem Platz, Bewohner gleich); kein Ding doppelt, keine zwei am selben Punkt; Inhalt fest (zweimal gleich, andere Saat, anderer Tag anders); Anteile je Art im Band (viele Tage × alle Orte, Band kleiner als der kleinste Fehler, LA16); Sperrmüll 1 % je Tag, steht genau 2 Tage; Mixtape-Nähe verdreifacht/verdoppelt Tonträger; Schicht wirkt auf den Wert (arm < einfach < wohlhabend) |
| F3 Durchwühlen | 1,4 / 1,6 m; das nächste Ding; im Wagen, im Gewahrsam nicht; leeres Ding gibt nichts; Kleingeld bar und sauber; Tasche voll → Stück bleibt drin, Ding nicht leer |
| F4 Leer und neu | Tonne nach dem Durchwühlen leer, am nächsten Tag neu (auch nach einem Zeitsprung über Tage); Sperrmüll leer bis weg; Spielstart (Tag 0) und anderer Starttag; über Mitternacht |
| F5 Verkaufen | jeder Ablehnungsgrund (nichts in der Tasche, andere Art, zu, 7,9 / 8,1 m, leerer Laden, Gewahrsam, unterwegs, Topf leer); Betrag ein Drittel abgerundet; Kasse gleich; Topf zahlt; Tasche danach leer; Tonträger bleiben in der Sammlung |
| F6 Sammlung | jede Nummer zählt einmal; verkauft bleibt sie gezählt; 40 verschiedene höchstens |
| F7 Gleichlauf | Prüfsumme zweimal gleich; Welt mit Kern ohne Handlung = Welt ohne Kern (alle Töpfe); Prüfsumme unterscheidet Tasche, Leer-Liste, Sammlung |
| F8 Ereignisse | genau eins je Durchwühlen (auch „nichts drin“), Reichweite 0; nach einem Sprung über Tage geht keine Buchung verloren (LA10: Geld aus Ständen, nicht aus Ereignissen) |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-fund-mutationen.cjs`) |
| Langlauf | 30 Spieltage: jeden Tag eine feste Runde an 40 Tonnen, 2 Containern und dem Sperrmüll des Viertels, abends verkaufen – Geld je Art und Tag, gegen Pfand und Tagelohn |

## 6. Gebaut und gemessen (Lauf 9, 29.11.2026)
- **Prüfung zuerst** (`test/k3-fund.cjs`, Ausgangswert „Kern fehlt“ `art/karte3/fund-ausgangswert.txt`), dann Kern Fassung 1: 8 von 8. Ein Sollwert war falsch hergeleitet („Topf der Bewohner −Bargeld je Tag“ – die Wirtschaft füllt den Topf laufend, LA8 c erneut), gestrichen; jede Buchung prüfen F3 und F5. Gegenproben voller Lauf Fassung 1: 75 von 87; die Lücken mit Fällen geschlossen (9 einzeln rot), 3 gleichwertig gestrichen (Kram ohne Mindestwert, Ankauf ohne Topf-Prüfung, leerer Laden – die Wirtschaft kennt die Pleite selbst).
- **Gesamtwelt** `test/k3-fund-gesamt.cjs` vor der Verknüpfung (Ausgangswert 0 von 5 `art/karte3/fund-gesamt-ausgangswert.txt`), danach 5 von 5 mit 7 von 7 Gegenproben der Verknüpfung (die Gegenprobe „ohne Betriebe“ war keine – gemessen, ersetzt durch „Türen der Läden fehlen“).
- **Probe der Spur** (Gruppe „Ausbau A8 (Probe): Fundsachen“, Zettel `fundzettel`, Kästchen grau/blau/braun), Sprungpunkte „Test: A8 – Tonnen durchwühlen und beim Trödler verkaufen“, „Test: A8 – Container am Lager“; Ladetest Fassung 1 ok (`art/karte3/ausbau-a-welt-lauf9.txt`: 12-mal durchwühlt bis zum ersten Stück, 1 Stück für 3,60 DM, Kasse gleich).
- **Langlauf Fassung 1** (34 Tage, feste Runde an 40 Tonnen, 2 Containern und dem Sperrmüll in 400 m um den Trödler, ohne Wege): je Tag rund 41 Dinge, 6,1 Stücke, Kleingeld 6,35 DM, Verkauf 22,44 DM; zu Fuß braucht die Runde rund 5 Spielstunden (Annahme 8) – rund 5,70 DM je Spielstunde, unter dem Tagelohn (8 DM). Werte Fassung 2 im Testprotokoll `art/karte3/fund-test.txt`.

### Befunde des zweiten Prüfers (A8a, Lauf 9; 20 Befunde, 15 von 16 eigenen Fehlervarianten grün)
Alle als Fehler behandelt (Vorlage); Fassung 2 von Kern, Daten und Prüfung:
1. Tonne an jeder Haustür gibt es so nicht (Altbau: Hof; Platte: Müllplatz) → Müllplatz je Plattenbau-Block; Altbau an der Haustür als Stellvertreter, weil die Karte keine Höfe zum Begehen hat (offen, Frage).
2. Sperrmüll zufällig je Tag → Termin je Viertel, vom Vorabend bis zur Abfuhr.
3. Kleingeld in ganzen Mark bis 10 DM → 0,50–5,00 DM in Groschen.
4. Tonträger-Werte (Platte teurer als CD) → Kassette 2, Platte 3, CD 8 DM; Anteile 45/40/15.
5. Ankauf-Drittel aus einer Quelle von 2012 → bleibt, als „nicht 1996“ gekennzeichnet; „Wert“ = Verkaufspreis beim Trödler festgelegt; Frage.
6. Kram-Wert ohne Quelle → bleibt (umgedeutet, Frage).
7. „Zwei Dinge nie in 1,5 m“ falsch (Container 0,6 m an einer Tonne) → Regel neu gefasst (das nächste gilt), F2 prüft gleiche Punkte; die Prüfung „F9“ im Verbindungsplan gab es nicht → ist jetzt F9 (Befunde).
8. „Eine Weile leer“ war eine Minute über Mitternacht → 24 Spielstunden.
9. Bewohner wirkten nicht → Anteile × Bewohner / 20.
10. Kein Haken `drin` → `drin()` in Kern, Gesamtwelt (Polizei II) und Probe.
11. Platzhalter-Sorten nicht im Bauzettel → in der Tabelle Abschnitt 4.
12. Container erbte die Schicht eines fremden Hauses → immer „einfach“.
13. Container-Kleingeld und Mixtape-200 m ohne Quelle → als **A** gekennzeichnet (waren es schon).
14. Sperrmüll vor dem Nächsten → das nächste zuerst, am selben Punkt der Sperrmüll.
15. Verkauf brach beim ersten nicht bezahlbaren Stück ab → überspringt es.
16. Prüfsumme ohne Sorte und Nummer → mit Sorte, Nummer, Zeit des Griffs.
17. Fall „Inhalt fest“ an einer leeren Tonne → an einer Tonne mit Kram und einem Container.
18. Absturz ohne `verbinde()` → nicht nachvollzogen (ohne Welt kein Spieler, „nichts hier“); trotzdem geschützt, Fall V18.
19. Volle Tasche versuchte das zweite Ding nicht → nimmt das nächste nehmbare Ding.
20. Festnahme lässt die Tasche → als Wahl aufgeschrieben (`wahlen-a.md`), Frage.
Seine 16 Varianten: 15 grüne wurden Fälle (F9 V1–V18, F2 Sorten) und Gegenproben (Name mit „Prüfer V…“); F9 am Kern Fassung 1 gemessen: 4 Fälle rot (Berichtigungen), 7 grün (dort war der Kern richtig, nur die Prüfung lückenhaft – sie sind als Gegenproben belegt), `art/karte3/fund-ausgangswert-f9.txt`.



## 7. A8b Flohmarkt (Lauf 10, 29.11.2026, 02:03, Auftrag 2026-11-29-0158-ausbau-a; Fassung 2 nach dem zweiten Prüfer, Abschnitt 7.6)
Eigener Kern `src/k3/flohmarkt.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener fester Zufall „fm-…“ aus Saat, Tag, Stand und Minute, Geld nur über `geld.js`), Ortsdaten `art/karte3/flohmarkt-daten.json` (Werkzeug `tools/karte3/flohmarkt_daten.py`). Benutzt die Tasche und die Sammlung von `fund.js` (eine Wahrheit: was man findet, kauft und anbietet, liegt in derselben Tasche) und dessen Wertmodell für Kram und Tonträger – Fassung 2 ruft dafür `kram` und `tontraeger` aus `fund.js` auf (Export an markierter Stelle, Befund 12), statt die Formel nachzubauen.

### 7.1 Was gebaut wird
1. **Ort:** Sonderfläche „Flohmarkt“ (Altstadt, Grund 1033,5–1091,5 × 1928,5–1974,0). In ihrer Mitte steht der Platzhalter-Körper des Speichers (12 m hoch, 6 m vom Rand) – der Hof ist der 6 m breite Streifen rundherum. **24 Stand-Plätze** je in der Mitte des Streifens (Süd an der Kaistraße 8, Nord 8, West 4, Ost 4; Abstand mindestens 6 m) und ein **eigener Platz** in der Mitte des Weststreifens.
2. **Zeiten:** Samstag und Sonntag 8–16 Uhr alle 24 Stände („am Wochenende voll“), werktags 10–18 Uhr 4 Stände (fester Zufall je Tag: welche). Wochentag wie die Wirtschaft (`Tag % 7`: 0–4 werktags, 5 Samstag, 6 Sonntag).
3. **Angebot:** je Stand und Tag 3–6 Stücke (fest aus Saat, Tag, Stand): 70 % [Kram] (Wert wie ein Fund der Schicht „einfach“: 2 + 38·x³ DM × 0,9), 30 % Tonträger (Kassette, Platte, CD; Nummer 1–40 – damit kann man der Sammlung fehlende Nummern zukaufen). Am nächsten Markttag ein neues Angebot.
4. **Preis und Feilschen (Fassung 2):** Anfangspreis = Wert (der Flohmarkt ist nicht teurer als der Trödel-Laden; Befund 1). Jedes Stück hat eine **verdeckte Untergrenze** = Wert × u (u fest je Stück zwischen 0,7 und 0,9), aufgerundet auf 50 Pf. Preise und Gebote in **50 Pfennig** (Befund 4, 5). „Kaufen“ zahlt den angesagten Preis. „Bieten“: ein Gebot ab der Untergrenze wird angenommen (bezahlt wird das Gebot, höchstens der angesagte Preis); darunter lehnt der Händler ab – ab der Hälfte des Preises mit neuem Preis max(Untergrenze, (Preis + Gebot) / 2 aufgerundet auf 50 Pf), **unter der Hälfte ohne Entgegenkommen** (so verrät ein Spottgebot die Untergrenze nicht, Befund 5). Die **dritte Ablehnung** heißt „verärgert“ (ohne neuen Preis, Befund 11): dieser Händler handelt an diesem Tag nicht mehr mit dem Spieler (auch kein Kauf zum Preis – Spielregel, Befund 6). Ungültig: kein positiver Betrag in 50 Pf.
5. **Eigener Stand:** am eigenen Platz (bis 2,5 m), aufmachen nur in den **ersten 2 Marktstunden** (Plätze werden morgens vergeben, Befund 7); **Standgebühr 20 DM** je Markttag (einmal; wieder aufmachen am selben Tag kostet nichts). Angeboten wird die ganze Tasche zu einem Preisfaktor (über 0 bis 5; Preis = Faktor × Wert, auf 50 Pf gerundet, mindestens 50 Pf – so werden auch Stücke für 1 DM verkauft, Befund 16). Je Stück und Spielminute kauft ein Besucher mit der Chance k × (1 − Preis / (0,7 × Wert)), k = 0,03 am Wochenende, 0,006 werktags (fünfmal weniger Besucher); ab 70 % des Werts kauft **niemand** (der Zettel zeigt, wie viele Stücke zu teuer sind). Der Stand schließt am Marktende seines Tages, wenn der Spieler mehr als 10 m weggeht, im Wagen, im Gewahrsam, drinnen oder wenn die Tasche leer ist. Bei jedem Schritt, beim Ändern des Faktors und beim Zumachen werden zuerst die vollen Minuten bis jetzt (höchstens bis Marktende) zum bisherigen Faktor nachgerechnet – nur am Minutenzähler, nicht an der Schrittweite (LA7, Befund 17, 18). Steht am Ende eines Zeitsprungs eine Sperre oder ist der Spieler über 10 m weg, schließt der Stand ohne Nachrechnen (die Zeit seit dem letzten Schritt zählt nicht, Befund 19 – kippbar); ein Sprung aus dem offenen Stand über Tage verkauft den Rest seines Markttags.
6. **Geld** (wie A3/A8a: Händler und Besucher sind Bewohner): Kauf und Standgebühr Spieler → Topf der Bewohner (`hh:lohn`, **nur sauberes Bargeld** – Fassung 2, Befund 15: Schwarzgeld im Topf käme am eigenen Stand sauber zurück, gewaschen wird nur im eigenen Betrieb, `geld.js`); Verkauf am eigenen Stand Topf der Bewohner → Spieler (nur sauber; was der Topf nicht zahlen kann, wird nicht verkauft). Die Standgebühr bekäme in echt ein Veranstalter (Befund 3) – es gibt keinen Topf dafür; der Topf der Bewohner steht für ihn (kippbar).
7. **Kein Kreislauf:** Untergrenze der Händler ≥ 0,7 × Wert, Besucher am eigenen Stand zahlen < 0,7 × Wert, der Trödler ein Drittel – wer kauft und wieder verkauft, verliert immer (dazu die Standgebühr). Dass dieselben Bewohner den Händlern mehr zahlen als dem Spieler, ist eine **Spielregel** gegen den Kreislauf, keine Quelle (Befund 2, Frage an den Projektinhaber).
8. **Ereignis** `flohmarkt_handel` (Reichweite 0, 60 s) je abgeschlossenem Handel (Kauf beim Händler, Verkauf am eigenen Stand) – nur zum Mitzählen; Leute reagieren nicht (offen, kippbar).
9. **Sichtbar** in der Probe-Spieldatei der Spur (Gruppe „Ausbau A8b (Probe): Flohmarkt“, Zettel `flohzettel`, Stände als Kästchen), Sprungpunkte „Test: A8b – Flohmarkt: am Stand feilschen“ und „Test: A8b – Flohmarkt: eigener Stand“, Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) angemeldet (nur mit dem Fund).

### 7.2 Was nicht gebaut wird
Kein Versteigern (offen, kippbar), keine „secrets“ mit geheimer Belohnung (Abschnitt 19), keine nützlichen Dinge mit Wirkung (Waffen, Kleidung, Werkzeug – andere Spuren), keine sichtbaren Besucher (gezählt, nicht gezeichnet – die Läufer kennen den Markt nicht), kein Ankauf durch Händler (das macht der Trödler), kein Diebstahl am Stand, keine Namen der Stücke oder Händler, keine Sprüche beim Feilschen. `fund.js`, `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert.

### 7.3 Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Flohmarkt ↔ Geld | `bezahle(hh:lohn, b, flohmarkt_kauf / flohmarkt_stand)`; `buche(hh:lohn → sp:bar, flohmarkt_verkauf, nur_sauber)` | Geld aus dem Nichts; mehr oder weniger als angesagt; Schwarzgeld an den Spieler; Gebühr zweimal am Tag | M1, M4, M6 |
| Flohmarkt ↔ Fund | `fund.tasche`, `fund.sammlung`, `fund.R` (Wertmodell, Tasche) | mehr als 8 Stücke; Tonträger nicht in der Sammlung; ein verkauftes Stück bleibt in der Tasche | M4, M6 |
| Flohmarkt ↔ Wirtschaft | `pool` | irgendein Topf außer Bargeld und Topf der Bewohner hat einen anderen Stand | M1 (jeder Topf nach jedem Tag, zwei Welten) |
| Flohmarkt ↔ Polizei, Auto, Bus, Bahn, Taxi | Haken `gewahrsam()`, `unterwegs()`, `drin()` | Handeln oder ein offener eigener Stand im Wagen, im Gewahrsam, drinnen | M4, M6 |
| Flohmarkt ↔ Uhr | Angebot aus Tag und Stand; Stände und Zeiten aus Wochentag und Stunde; Verkäufe je Minute | Angebot hängt am Weg des Spielers oder an der Uhrzeit; Zeitsprung verkauft nach Marktende; andere Schrittweite → andere Verkäufe | M2, M3, M6 |
| Flohmarkt ↔ Ereignisse | `melde('flohmarkt_handel', reichweite 0)` | ein Ereignis ohne Handel (abgelehntes Gebot); Geld aus Ereignissen | M8 |

### 7.4 Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Regel | Wert | Herkunft |
|---|---|---|
| Stände | 24 Plätze im Hof um den Speicher (Süd 8, Nord 8, West 4, Ost 4), eigener Platz Mitte West | Karte (Sonderfläche, Platzhalter-Körper), **A** |
| Zeiten | Sa, So 8–16 Uhr (24 Stände); Mo–Fr 10–18 Uhr (4 Stände) | Vorbild der Karte „unter der Woche wenige Stände, am Wochenende voll“; Stunden **A** |
| Handeln | zu Fuß bis 2,5 m (einschließlich) am Stand | **A** |
| Angebot | 3–6 Stücke je Stand und Tag (gleich verteilt), 30 % Tonträger | **A** |
| Wert | wie `fund.js` (Kram 2 + 38·x³ DM × 0,9; Tonträger 2 / 3 / 8 DM) | A8a |
| Anfangspreis | = Wert (aufgerundet auf 50 Pf) – nicht teurer als der Trödel-Laden | **A** (Fassung 2, Befund 1) |
| Untergrenze | Wert × u, u gleich verteilt in [0,7; 0,9], aufgerundet auf 50 Pf | **A** (taz 2012: „für 80 Euro … die kostet 100“ – Feilschen um ein Fünftel; Spanne 10–30 %) |
| Preise, Gebote | in 50 Pf | **A** (Fassung 2, Befund 4, 5) |
| Gegengebot | ab der Hälfte des Preises: max(Untergrenze, (Preis + Gebot) / 2 aufgerundet auf 50 Pf); darunter kein Entgegenkommen | **A** (Fassung 2, Befund 5) |
| Geduld | die 3. Ablehnung verärgert ihn (kein Handel mehr heute, auch kein Kauf) | **A** (Vorschlag vom 29.11., 00:10; Befund 6, 11) |
| Standgebühr | 20 DM je Markttag, nur sauberes Geld, an den Topf der Bewohner (statt eines Veranstalters) | taz 2012: 3–5 € je Meter (**nicht 1996**), für 3 m umgerechnet **A**; Befund 3, 15 |
| Aufbau | eigener Stand nur in den ersten 2 Marktstunden | **A** (Fassung 2, Befund 7) |
| Preisfaktor | über 0 bis 5; Preis auf 50 Pf gerundet, mindestens 50 Pf | **A** (Fassung 2, Befund 10, 16) |
| Kaufchance eigener Stand | k × (1 − Preis / (0,7 × Wert)) je Stück und Spielminute; k Wochenende 0,03, werktags 0,006 | **A** (Fassung 2: 0,7 statt 0,8) |
| Stand schließt | Marktende, weiter als 10 m, Wagen, Gewahrsam, drinnen, Tasche leer | **A** |
| Ereignis | `flohmarkt_handel`, Reichweite 0, Dauer 60 s | **A** |

### 7.5 Prüfung zuerst (`test/k3-flohmarkt.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/flohmarkt-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| M1 Geld stimmt | `pruefe()` aller Kerne 0 nach jedem Fall; zwei Welten mit und ohne Flohmarkt über 34 Tage (Monatswechsel, vier Wochenenden): jeder Topf außer Bargeld und Topf der Bewohner nach jedem Tag gleich; Bargeld = − Käufe − Gebühren + Verkäufe |
| M2 Stände und Zeiten | Plätze aus den Daten, im Grundstück, in keinem Körper, Abstand ≥ 6 m; Sa/So 24, Mo–Fr genau 4 (verschieden je Tag); Grenzen 7:59 / 8:00 / 15:59 / 16:00 und 9:59 / 10:00 / 17:59 / 18:00; Spielstart und anderer Starttag |
| M3 Angebot | 3–6 Stücke, fest (zweimal gleich, andere Saat / anderer Tag anders); Anteil Tonträger und Wertspanne im Band; Anfangspreis und Untergrenze nach Formel; Untergrenze nie über dem Anfangspreis |
| M4 Kaufen | jeder Ablehnungsgrund (Gewahrsam, Wagen, drinnen, kein Stand, zu, 2,5 / 2,6 m, weg, Tasche voll, kein Geld, verärgert); Betrag genau; Schwarzgeld zuerst; Tasche +1; Tonträger in der Sammlung; am nächsten Markttag neues Angebot |
| M5 Feilschen | Gebot genau auf der Untergrenze angenommen, 1 Pf darunter abgelehnt mit Gegengebot nach Formel; Gebot über dem Preis zahlt den Preis; nach 3 Ablehnungen verärgert (nur dieser Händler, nur heute); ungültige Gebote |
| M6 Eigener Stand | Gebühr einmal je Tag; jeder Ablehnungsgrund; schließt bei 10,1 m (nicht bei 9,9), am Marktende, Wagen, Gewahrsam, drinnen, leerer Tasche; ab 0,8 × Wert kein Verkauf; Kaufchance im Band (viele Minuten); werktags weniger; Topf leer → kein Verkauf; Zeitsprung = Schritt für Schritt (gleiche Verkäufe); nach Marktende kein Verkauf |
| M7 Kein Kreislauf | alle Stücke aller Stände über 60 Tage: Untergrenze ≥ 0,7 × Wert > höchster Preis eines Besuchers; Kauf zur Untergrenze und Verkauf am eigenen Stand knapp unter 0,7 verliert |
| M8 Gleichlauf und Ereignisse | Prüfsumme zweimal gleich; Welt mit Kern ohne Handlung = Welt ohne Kern; Prüfsumme sieht Preis nach Gegengebot, Ablehnungen, eigenen Stand; ein Ereignis je Handel, keins je abgelehntem Gebot |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-flohmarkt-mutationen.cjs`) |
| Langlauf | 34 Tage: werktags Tonnen-Runde wie F1 (A8a), am Wochenende der eigene Stand mit Faktor 0,5 – Geld je Markttag gegen den Verkauf beim Trödler |

### 7.6 Gebaut und gemessen (Lauf 10, 29.11.2026)
- **Prüfung zuerst** (`test/k3-flohmarkt.cjs`, Ausgangswert „Kern fehlt“ `art/karte3/flohmarkt-ausgangswert.txt`), dann Kern Fassung 1: am ersten Lauf 6 von 8 – ein Fehler im Kern (der Wurf eines verkauften Stücks ging aufs nächste über, LA20 a) und ein Band schmaler als die Streuung (LA20 b); danach 8 von 8. Gegenproben Fassung 1 voll: 84 von 87 (eine Prüfung stürzte ab, zwei Lücken: Wurf vererbt sich, Prüfsumme ohne Preise).
- **Gesamtwelt** `test/k3-flohmarkt-gesamt.cjs` vor der Verknüpfung (Ausgangswert 0 von 5 `art/karte3/flohmarkt-gesamt-ausgangswert.txt`), danach 5 von 5; die Gegenprobe „andere Saat“ war zuerst grün – Fall ergänzt (Angebot aus der Saat der Welt); Fassung 2: 9 von 9.
- **Fassung 2** nach dem zweiten Prüfer (unten). Der Kern Fassung 1 hat eine andere Schnittstelle für das Wertmodell (Regeln statt Modul) – die Prüfung Fassung 2 lässt sich an ihm nicht als Ausgangswert je Fall messen (sie bricht ab); die Berichtigungen sind stattdessen über die grünen Varianten des Prüfers belegt, die jetzt Gegenproben sind und rot werden müssen (F79 sinngemäß).
- Messwerte Fassung 2: Testprotokoll `art/karte3/flohmarkt-test.txt` (Langlauf M1, Kaufchance M6), Gesamtwelt `art/karte3/flohmarkt-gesamt-test.txt`, Ladetest `art/karte3/ausbau-a-welt-lauf10.txt`.

### Befunde des zweiten Prüfers (A8b, Lauf 10; 20 Befunde, 12 von 16 eigenen Fehlervarianten grün)
Alle als Fehler behandelt (Vorlage):
1. Händler teurer als der Trödel-Laden (1,2 × Wert) → Anfangspreis = Wert, Untergrenze 0,7–0,9.
2. Gespaltener Markt (Bewohner zahlen Händlern mehr als dem Spieler) → bleibt als Spielregel gegen den Kreislauf, so gekennzeichnet (7.1 Punkt 7), Frage.
3. Gebühr an den Topf der Bewohner statt an einen Veranstalter → bleibt (es gibt keinen Topf dafür), gekennzeichnet, kippbar.
4. Rundung auf ganze Mark verzerrt billige Stücke (54 % über 1,3 × Wert) → Preise in 50 Pf, Anfangspreis = Wert.
5. Ein 1-Pf-Gebot drückt den Preis auf die Untergrenze und verrät sie → unter der Hälfte kein Entgegenkommen; Gebote in 50 Pf.
6. Verärgert: auch kein Kauf zum Preis → bleibt als Spielregel (gekennzeichnet).
7. 3–6 Stücke wenig; eigener Stand noch um 15:59 für die volle Gebühr → Stücke bleiben (Maßstab, Frage); Aufbau nur in den ersten 2 Marktstunden.
8. Hilfetext „halber Preis wird meist abgelehnt“ falsch → Knöpfe „ein Drittel“ (kein Entgegenkommen) und „drei Viertel“, Texte nach dem Kern neu.
9. Text A8a „kein Flohmarkt (A8b)“ veraltet → berichtigt.
10. `faktor_max` nicht im Bauzettel → in 7.4.
11. Dritte Ablehnung nannte noch einen Preis → heißt jetzt „verärgert“.
12. Wertmodell nachgebaut → `kram`/`tontraeger` aus `fund.js` (Export, markiert).
13. Wahlen fehlten → `wahlen-a.md` Lauf 10.
14. Belege fehlten → dieser Abschnitt, Testprotokolle, Ladetest Lauf 10.
15. Schwarzgeld wird über den Topf der Bewohner sauber → Kauf und Gebühr nur mit sauberem Geld.
16. Stücke für 1 DM nie verkauft (Mindestpreis 1 DM = Wert) → Mindestpreis 50 Pf, Rundung auf 50 Pf; der Zettel zeigt zu teure Stücke.
17. Faktor ändern wirkte rückwirkend, Zumachen rechnete nicht nach → beides rechnet zuerst die Minuten bis jetzt nach.
18. Stand vom Vortag galt bei `stand_auf` noch als offen → `stand_auf` rechnet zuerst nach (schließt ihn).
19. Sperre am Ende eines Sprungs: nichts nachgerechnet, ohne Sperre alles → bleibt, im Bauzettel (7.1 Punkt 5) begründet, kippbar.
20. Annahme 8 (unter dem Tagelohn) für A8b nicht gemessen → Langlauf M1 misst DM je Markttag und je Spielstunde mit Stand.
Seine 16 Varianten: die 12 grünen sind als Gegenproben „Prüfer v…“ aufgenommen (v08 als „Stand bleibt bei Sperre offen“), dazu neue Fälle (M6 genaues Nachrechnen a–c, Rundung, genau 10 m, Sperre nach dem Sprung, Faktor ändern; M3 Untergrenze je Stand; M5 Ereignis mit Betrag).

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Umfang – Aktivitäten: … Pfand, Fundsachen, Flohmarkt“, „Ja, Claude entscheidet“ – kippbar; Abschnitt 4 und 5), Stand 28.11.2026 (Nachtrag 5).
- **Projektinhaber, 15.11.2026, 01:09** (`ideen.md`, `entscheidungen.md` 15.11., 01:55): „Wir brauchen unbedingt einen Flohmarkt in der Altstadt, mit coolen Spielmechaniken: Immer wieder random zeug, nützliches, witziges, secrets, komisches zu ersteigern und erhandeln. Man kann selbst einen Stand eröffnen usw.“ – „vor dem Bau gemeinsamer Durchgang“; ersetzt durch „Ja, Claude entscheidet“ der Fragerunde vom 27.11. (kippbar). „secrets“ nur ohne geheime Belohnung (Abschnitt 19, Grundsatz G7).
- **Erfahrungen** (`erfahrungen.md` 10, 19, 20; Stand 13.11.2026, in Lauf 9 gelesen): „Fundregeln: Auf Gehweg und Straße liegt nur Pfand. Alles andere steckt meist in Sachen (Sperrmüll, Tonnen, Container, Sofa, Paletten – durchwühlen oder treten) … Was es wo gibt, hängt am Ort … Durchwühlte Sachen sind eine Weile leer.“ · „Kassetten, Platten, CDs kommen wieder – als Collectibles, Feinheiten später.“ · „Der Ort entscheidet, nicht der Zufall je Feld“.
- **Altes Spiel, nur gelesen** (`alt/src/62-street.js`, Kopf und `ordnen`, `wuehl`; `alt/src/05-preise.js` Zeilen 64–66): `FUNDREGEL` (Tonträger `near:'kopier'` = Mixtape-Laden laut `SHOPS`; Geld in `container, tonne, bin, muell, saecke`), `fund:[2,40]` „Geld, das auf der Straße liegt“, `platte:40` gehört zum Heft (nicht zum Tonträger, nicht übernommen). Kein Code übernommen.
- **Tabellen** (`daten/erfahrung-altes-spiel.json` `KLASSE[].beute` 0,6 / 0,9 / 1,4 / 2,2; `daten/preise.json` `fund`).
- **Karte 3** (`art/karte3/karte.json` `sonderflaechen` „Flohmarkt“; `wirtschaft.json` `haeuser`, `laeden`; `gehwege.json` `tueren`; `npc-daten.json` `laeden`), Stand 28.11.2026.
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, in Lauf 9 gelesen): eine Wahrheit; fester Takt; eigener Zufall; nichts hängt für immer; erst messen.
- **Netzrecherche (29.11.2026):** (a) taz, 30.7.2012, „Trödelhändler in Spandau: Vom Wert des Gerümpels“ (https://taz.de/Troedelhaendler-in-Spandau/!5087862/): „Er kriegt die gebrauchten Matratzen von mir für 20 Euro das Stück und verkauft fürs Dreifache“; „Der Meter Standfläche kostet ihn so um die drei bis fünf Euro“; Feilschen „für 80 Euro … die kostet 100“. **Nicht von 1996** – für 1996 keine Zahl gefunden. (b) Berliner Zeitung, 17.8.1998, „Flohmarkt am Fehrbelliner Platz droht das Aus“ (https://www.berliner-zeitung.de/archiv/flohmarkt-am-fehrbelliner-platz-droht-das-aus-troedel-unerwuenscht-li.1224358): nur die Platzmiete des Veranstalters, keine Standgebühr je Stand. (c) Sperrmüll in ostdeutschen Städten 1996: nichts Brauchbares gefunden.
- **Netzrecherche A8b (29.11.2026, 02:0x):** „Flohmarkt Standgebühr DM pro Meter 1990er“ und „Trödelmarkt 1996 Standgebühr DM Meter Zeitung“ – nur heutige Marktordnungen (z. B. Dortmund Westfalenpark, Hannover) und Berichte nach 2000; **keine Zahl von 1996 gefunden**. Es bleibt die taz 2012 (oben), umgerechnet und als **A** gekennzeichnet.
- **Karte 3 für A8b** (`art/karte3/karte.json` Sonderfläche „Flohmarkt“: Seiten Nord/Ost/West Gasse, Süd Kaistraße; `stadt-haeuser/haeuser.json` Platzhalter-Körper P3284 „kesselhaus“ 1039,5–1085,5 × 1934,5–1968,0, 12 m), Stand 28.11.2026.
- **Wirtschaft** (`src/k3/wirtschaft.js` `TAGTYP`: Tag % 7 < 5 werktags, 5 Samstag, 6 Sonntag), in Lauf 10 gelesen.
- **Fehlerliste** F56, F59, F65–F80, LA1–LA19; Regeln im Kurzstand Abschnitt 6.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Jedes bewohnte Haus hat eine Tür im Gehwegnetz** – geprüft: 3 371 von 3 371 Häusern in `wirtschaft.json` stehen in `gehwege.json` `tueren` (Schicht: arm 100, einfach 2 986, wohlhabend 285). Fassung 2: 100 Häuser sind Plattenbau (`haeuser.json` Art `platte`, 8 Blöcke, 8 690 Bewohner) – alle 100 Häuser der Schicht „arm“; dort 8 Müllplätze. Bewohner je Platz: Median 19.
2. **Zwei Dinge liegen nie in 1,5 m** – Fassung 1 nur unter Tonnen geprüft (kleinster Abstand 4,1 m) und damit **falsch**: Container CL031 und Tonne TG304 liegen 0,60 m, CL032 und TG2287 0,63 m auseinander (zweiter Prüfer, Befund 7). Fassung 2: zwei Dinge dürfen nah liegen, es gilt das nächste; keine zwei am selben Punkt (F2).
3. **Es gibt Container-Orte** – geprüft: 18 (Lager 7, Supermarkt 3, Discounter 2, Baumarkt, Fischhalle, Kaufhalle, Schrottplatz, Spedition, Bootswerft je 1).
4. **Mixtape-Läden gibt es** – geprüft: 2 Läden der Art `mixtape`; 515 Tonnen liegen bis 200 m an einem.
5. **Trödler gibt es und sie sind offen** – geprüft in A3: 11 Läden der Art `troedel`, werktags 7:00–18:30 Uhr, samstags bis 14:00, sonntags zu.
6. **Der Topf der Bewohner hat genug sauberes Geld** – geprüft in A2/A3 (nie unter 4,66 Mio. DM).
7. **Die Flohmarkt-Fläche steht in der Karte** – geprüft: `karte.json` `sonderflaechen[4]` „Flohmarkt“, Grund 1033,5–1091,5 × 1928,5–1974,0, Mitte 1062,5 / 1951,2.
8. **Ein Spieltag dauert 48 echte Minuten** (Tempo 30, „ein Spielmonat ≈ 24 echte Stunden“, Kurzstand A5) – ein Weg von 20 m zur nächsten Tür kostet rund 7 Spielminuten; daran gemessen soll Wühlen unter dem Tagelohn (8 DM je Spielstunde) bleiben (Langlauf F1).
9. **A8b: Im Hof des Flohmarkts ist Platz für Stände** – geprüft (`flohmarkt_daten.py` prüft selbst): der Platzhalter-Körper des Speichers füllt die Mitte, rundherum 6 m Streifen; alle 25 Plätze im Grundstück, in keinem Körper, mindestens 1,5 m von jedem Körper, kleinster Abstand 6,38 m. Begehbarkeit im Motor prüft der Ladetest (Sprung an den Platz, Figur bleibt dort).
10. **A8b: Der Wochentag ist Tag % 7 mit 5 = Samstag, 6 = Sonntag** – geprüft in `wirtschaft.js` (`TAGTYP`); Spielstart Tag 0 ist ein Montag (wie die Läden).
11. **A8b: Der Topf der Bewohner kann die Verkäufe am eigenen Stand zahlen** – wie Annahme 6; der Fall „Topf leer“ wird trotzdem geprüft (M6).
12. **A8b: Die Monatsverteilung des Topfs der Bewohner ändert durch den Flohmarkt keinen anderen Topf** – wie in A8a gemessen (F1: Anteil ist bei vollem Topf 1); wird in M1 erneut gemessen, nicht angenommen.
