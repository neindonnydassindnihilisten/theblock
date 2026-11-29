# Bauzettel A10 – Sucht und Nüchternheit (Spur A „Geld und Aufstieg“, Lauf 12, 29.11.2026, 06:02; Fassung 2 nach dem zweiten Prüfer, Abschnitt 6)

Auftrag 2026-11-29-0602-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Technik: … Sucht und Nüchternheit“; Ideen-Durchgang `erfahrungen.md` 10: „Ja, Claude entscheidet“). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`, Lauf 12). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Geteilt** (ausbau-lauf-a.md Punkt 6): **A10a Rauchen, Entzug und Nüchternheit** (dieser Zettel) – nach dem Wort des Projektinhabers vom 12.11., 16:42: „Wir machen jetzt erstmal mit den Raucher "fertig", dann haben wir ein Fundament und können die restlichen noch optionalen anderen Optionen daran anpassen“. **A10b Ware nehmen** (Rausch und Absturz der [Ware 1]–[Ware 9]) folgt als eigener Schritt.

## 1. Was gebaut wird (A10a)
Ein Rechenkern `src/k3/sucht.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, kein Zufall, Geld nur über `geld.js`):
1. **Der Spieler ist Raucher** (`ideen.md`: „Man ist Raucher, und muss auch Rauchen um entspannt zu bleiben“). Zum Spielstart hat er vor einer Spielstunde geraucht und 5 Kippen dabei.
2. **Kippen kaufen (Fassung 2):** die Ware „Schachtel Zigaretten“ der Wirtschaft (19 Stück) dort, wo sie geführt wird – laut `daten/wirtschaft.json` Kiosk, Späti, Tankstelle –, über `wirtschaft.spieler_kauft` (markierte Stelle): Preis des Ladens (5 DM wie `preise.json`, bei leerem Lager bis 30 % mehr), Lager weniger, Umsatz; ausverkauft geht nichts. Zu Fuß draußen bis 8 m an Tür oder Mitte, Laden offen, nicht im eigenen Laden. Höchstens 40 Kippen dabei. Bargeld, Schwarzgeld zuerst, in die Kasse.
3. **Rauchen:** eine Kippe dauert 5 Spielminuten (10 echte Sekunden); zu Fuß, drinnen und im eigenen Auto erlaubt, nicht als Fahrgast (Bus und Bahn: Rauchverbot; Taxi nur mit Zustimmung des Fahrers – vereinfacht gesperrt, A), nicht im Gewahrsam.
4. **Verlangen und Entzug** hängen nur an der Zeit seit der letzten Kippe (Spielzeit – hält über jeden Zeitsprung, LA7): bis 2 Stunden ruhig; ab 2 Stunden **Verlangen**; ab 4 Stunden **Entzug 1**; ab 8 Stunden **Entzug 2**.
5. **Nüchternheit als eigener Weg** („Man kann aber wenn man will komplett sober werden und dann krasse Vorteile davon bekommen, aber das braucht aufwand und commitment, wie in Echt“): nach 24 Spielstunden ohne Kippe beginnt die **Entwöhnung**; gezählt ab der letzten Kippe: Entzug 2 bis 3 Tage, Entzug 1 bis 10 Tage, dann Verlangen (Höhepunkt des Nikotinentzugs in den ersten Tagen, Beschwerden 2–4 Wochen). Nach 21 Spieltagen ohne Kippe (rund 17 echte Stunden) ist der Spieler **Nichtraucher**. In der Entwöhnung ist jede Kippe ein Rückfall; ein Nichtraucher wird erst mit der 3. Kippe in 7 Tagen wieder Raucher (Fassung 2).
6. **Wirkung als Zahlen** (`wirkung()`): Ruhe (1,0 ruhig, 0,9 Verlangen, 0,8 Entzug 1, 0,6 Entzug 2) und Puste (Raucher 0,9, Entwöhnung 0,95, Nichtraucher 1,15). **Noch nirgends eingebaut:** der Motor (Rennen, Zielen) ist gesperrt, Kampf ist Spur C – Frage an den Projektinhaber, wo sie wirken sollen.
7. **Ereignis** `rauchen` (Reichweite 5 m, 5 Spielminuten) – nur zum Mitzählen; Leute reagieren nicht.
8. **Sichtbar** in der Probe-Spieldatei der Spur (Zettel „Rauchen“ mit Stufe, Zeit seit der letzten Kippe, Kippen, Wirkung; Sprungpunkt „Test: A10 – …“), Ladetest; in der Gesamtwelt angemeldet.

## 2. Was nicht gebaut wird
Kein Drehen (Minispiel, Drehtabak 6,50 DM – später), kein Rauch-Angriff und keine Sichtsperre durch Rauch (Kampf, Motor), keine Kippe im Bild der Ego-Sicht (gesperrter Motor, Bild), keine Verwahrlosung der Hände (Charaktereditor ruht), keine Ware nehmen (A10b), kein Skillbaum, keine Namen der Wege (Platzhalter „Raucher“, „Entwöhnung“, „Nichtraucher“), keine Wirkung auf andere Kerne.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Sucht ↔ Geld | `bezahle(kasse, 500, {grund: 'kippen'})` | anderer Betrag; Topf außer Bargeld und Kasse des Ladens ändert sich; Geld ohne Schachtel | S1 (zwei Welten, jeder Topf nach jedem Tag) |
| Sucht ↔ Wirtschaft I, Betriebe | liest `laeden` (art, kasse, Tür), `offen`, Stand der Betriebe | Kauf im geschlossenen oder pleiten Laden, in einer falschen Art | S2 |
| Sucht ↔ Uhr | Stufe aus `uhr.t − letzte` | Stufe hängt an Schritten statt an der Zeit; Zeitsprung ohne Wirkung | S4, S5 |
| Sucht ↔ Polizei II, Mitfahren, Taxi | Übergaben `gewahrsam`, `unterwegs` | rauchen im Gewahrsam oder als Fahrgast | S3 |
| Sucht ↔ Ereignisse | `rauchen` je Kippe | Ereignis ohne Kippe | S7 |

## 4. Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Regel | Zahl | Herkunft |
|---|---|---|
| Schachtel | Preis der Wirtschaft (Grundpreis 5 DM, Mangel bis +30 %), 19 Stück | `daten/wirtschaft.json` (Ware „Schachtel Zigaretten“), `daten/preise.json` kippen 5 DM; 19er-Schachtel der 90er (A, ohne Beleg) |
| Verkauf | wer die Ware führt: kiosk, spaeti, tankstelle | `daten/wirtschaft.json` (eine Wahrheit) |
| Nähe | 8 m an Tür oder Mitte | wie A3, A8 |
| höchstens | 40 Kippen | A (zwei Schachteln) |
| Kippe | 5 Spielminuten | echte Zigarette rund 5 Minuten; Spielzeit = echte Zeit der Figur |
| Start | vor 1 Spielstunde geraucht, 5 Kippen | A |
| Verlangen / Entzug 1 / Entzug 2 | ab 2 / 4 / 8 Spielstunden | A; höchstens 12 Kippen je 24 Stunden (es gibt keinen Schlaf); gemessen 11,4 je Tag |
| Entwöhnung | ab 24 Spielstunden; ab der letzten Kippe Entzug 2 bis 3 Tage, Entzug 1 bis 10 Tage, dann Verlangen | Nikotinentzug: Höhepunkt in den ersten Tagen, Beschwerden 2–4 Wochen (allgemein bekannt, ohne Tabelle) |
| Nichtraucher | 21 Spieltage ohne Kippe; Rückfall erst mit der 3. Kippe in 7 Tagen | wie oben; Rückfall: A (eine Kippe macht nicht wieder abhängig) |
| Ruhe | 1,0 / 0,9 / 0,8 / 0,6 | A, Platzhalter für Motor/Kampf |
| Puste | Raucher 0,9, Entwöhnung 0,95, Nichtraucher 1,15 | A („krasse Vorteile“) |
| Ereignis | 5 m, 300 Spielsekunden | A |

## 5. Prüfung zuerst (`test/k3-sucht.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/sucht-ausgangswert.txt` = „Kern fehlt“)
- **S1 Geld stimmt:** zwei Welten mit Wirtschaft (8 Spieltage, je Tag eine Schachtel): jeder Topf außer Bargeld und den Kassen der Läden, in denen gekauft wurde, nach jedem Tag gleich; Bargeld − Kassen = 0 je Kauf, genau 500 Pf; `geld.pruefe()` 0.
- **S2 Läden:** jede Art aus der Liste verkauft, eine andere nicht; offen/zu nach `offen()`; Pleite; 8,0 m ja, 8,1 m nein (Tür und Mitte); 40 voll; kein Geld.
- **S3 Rauchen:** ohne Kippe nicht; dauert 5 Spielminuten (genau auf der Grenze); zweite Kippe während der ersten nicht; Gewahrsam, Fahrgast gesperrt; drinnen und im eigenen Auto erlaubt.
- **S4 Stufen nach Zeit:** jede Grenze (2 h, 4 h, 8 h, 24 h, Tag 3, Tag 10, Tag 21, Tag 22) eine Spielsekunde davor und genau darauf.
- **S5 Rückfall und Zeitsprung:** Sprung um 30 Tage (über Schritte und über die Uhr direkt) gleich; eine Kippe nach 22 Tagen → Raucher, ruhig.
- **S6 Wirkung:** Ruhe und Puste je Stufe aus der Tabelle.
- **S7 Ereignisse und Gleichlauf:** je Kippe ein Ereignis; Prüfsumme gleich in gleichen Welten, sieht Kippen, letzte Kippe, Rauchen.
- Langlauf (Messgröße): 30 Spieltage Raucher (rauchen, sobald Verlangen kommt, kaufen, wenn leer) gegen Aufhören am Tag 2: Kippen je Tag, DM je Spieltag, Tag des Nichtrauchers.

## 6. Gebaut und gemessen (Lauf 12, 29.11.2026; Fassung 2)
- **Prüfung** `test/k3-sucht.cjs`: Ausgangswert „Kern fehlt“; Fassung 1 7/7 mit 61/61 Gegenproben; Fassung 2 7/7 mit **82/82** (Gegenproben an `wirtschaft.js` mit `--wirtschaft`); die Fassung-2-Fälle am Kern Fassung 1 rot.
- **Langlauf** (30 Spieltage, 2 000 DM Bargeld, rauchen bei Verlangen, kaufen an der nächsten offenen Stelle mit Lager): 11,4 Kippen je Spieltag, 18 Schachteln, rund 3 DM je Spieltag; 70-mal (von rund 340 Verlangen) war nachts nichts zu bekommen. Wer ab Tag 2 nicht mehr raucht, ist 21 Tage nach der letzten Kippe Nichtraucher.
- **Geld:** jeder Topf außer Bargeld, den Kassen der Kioske und dem Markt nach jedem Tag gleich; der Markt weicht ab, weil ein Bewohner am leeren Lager nicht kaufen kann (seine Kaufkraft geht nach auswärts, wie bei jedem Mangel – eine Wahrheit).
- **Gesamtwelt** `test/k3-sucht-gesamt.cjs`: Ausgangswert 0/4, dann 4/4 mit 8/8 Gegenproben (auch Kauf im Auto und drinnen gesperrt, Tür über 8,2 m).
- **Geänderter fremder Kern:** `wirtschaft.js` – neue Funktion `spieler_kauft` (markiert AUSBAU-A, Paket A10a); dessen Prüfungen neu gelaufen.
- Fehler: ein Grenzfall der brennenden Kippe in der Prüfung (Fassung 1); zweimal ein Kommentar mitten in eine Zeile (F59 erneut, `node --check` fand einen, beim Ansehen der Zeile der zweite).

### Befunde des zweiten Prüfers (A10a, Lauf 12; 17 Befunde, 8 von 18 eigenen Fehlervarianten grün)
1. Keine Straßenautomaten, nachts kein Kauf → offen gelassen, Frage an den Projektinhaber (Automaten an der Hauswand brauchen Orte in der Karte).
2. Kippen je Tag ↔ Zettel → Zettel berichtigt (höchstens 12 je 24 Stunden), gemessen 11,4.
3. Rückfall nach einer Kippe unplausibel → Nichtraucher erst mit der 3. Kippe in 7 Tagen wieder Raucher.
4. Entzug 2 bis Tag 4 → Tage ab der letzten Kippe; Nichtraucher ab 21 Tagen.
5. Fahrgast-Verbot mit „1996“ begründet → Begründung berichtigt (Bus/Bahn Verbot, Taxi vereinfacht).
6. Zahlen ohne Beleg → in der Tabelle als A gekennzeichnet; der Preis kommt jetzt aus der Wirtschaft.
7., 14., 16. Kauf im Auto und drinnen → gesperrt (Übergaben `auto`, `drin`).
8. Kauf an der Wirtschaft vorbei → über `spieler_kauft` (Lager, Mangelpreis, Umsatz), nur wer die Ware führt.
9. Langlauf maß das Startgeld → mit 2 000 DM, Raucher bleibt Raucher, Band 9–12 Kippen je Tag.
10., 11. ungeprüfte Regeln (Schwarzgeld zuerst, kein Ereignis ohne Kippe, Ort des Ereignisses, keine Kippen ohne Geld, Abstand schräg) → Fälle und Gegenproben „Prüfer V…“.
12. `ideen.md` ohne Stand → Hinweis auf A10a ergänzt.
13. Uhr zurückgestellt → die letzte Kippe liegt nie in der Zukunft (Fall und Gegenproben).
15. Kauf im eigenen Laden (Wäsche) → gesperrt; dasselbe Muster beim Gitarrenkauf (A3) ist offen – Frage.
17. Gewahrsam: Kippen bleiben, Entzug läuft → Fall „Gewahrsam 9 h“ (Variante V6 jetzt rot).

## Quellen
- `docs/plan/ideen.md` (Stand 29.11.2026, Abschnitt Ideen gelesen): „Sucht und Nüchternheit als zwei Wege (12.11., 15:43, Idee des Projektinhabers)“ mit Wortlaut; Brustkamera (12.11., 16:42) mit „Wir machen jetzt erstmal mit den Raucher "fertig"“; Einschätzung Claude dort: zwei gleich starke Spielweisen, Entzug als Durststrecke mit Rückfall.
- `docs/plan/erfahrungen.md` (Stand 13.11.2026; Abschnitte 10, 19 gelesen): Ware mit Wirkung und Absturz [P], Drehen [W], Rauch-Angriff, Verwahrlosung [W]; „Rauschzustände aus Fundsachen“ bleiben weg (19).
- `docs/plan/ausbau-1127.md` (Stand 29.11.2026, ganz gelesen): Umfang „Technik: Speichern und Laden; alles zusammenführen; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“.
- `docs/plan/verbindungen.md` (Fassung 3, ganz gelesen): Grundsatz 12, Grundsatz 2.
- `docs/plan/pruefer-vorlage.md` (ganz gelesen).
- `daten/preise.json` (kippen 5, dreh 6,5 DM); `daten/erfahrung-altes-spiel.json` WARE, KONSUM (für A10b).
- Netz (29.11.2026, gesucht „Zigarettenpreis 1996 Schachtel“): keine Tabelle gefunden – der Preis bleibt der des alten Spiels.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Die Verkaufs-Arten gibt es in den Daten** – `wirtschaft.json`: kneipe 43, kiosk 33, spaeti 5, supermarkt 3, tankstelle 2, hafenkneipe 2, discounter 2, kaufhalle 1 (zusammen 91 Läden).
2. **Läden haben Tür und Öffnungszeiten** – wie in A3/A8 (`offen()`, Tür aus `wirtschaft.json`; Kioske mit Tür mehr als 1 m von der Mitte gibt es, gemessen in A3).
3. **Die Stufe braucht keinen Zustand außer der Zeit der letzten Kippe** – darum gleich nach jedem Zeitsprung (Uhr direkt oder Schritte).
4. **Rauchen kostet nur über den Kauf Geld** – keine Folgekosten (Krankheit, Leben: Spur C).

---

# Teil A10b – Ware nehmen: Rausch, Absturz, Gewöhnung (Lauf 13, 29.11.2026, 08:04; Fassung 2 nach dem zweiten Prüfer, Abschnitt 12)

Auftrag 2026-11-29-0759-ausbau-a (bezug 2026-11-27-1607). Alle Regeln und Zahlen: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`, Lauf 13). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Grundlage: das Wort des Projektinhabers vom 12.11., 15:43 (`ideen.md`): „wenn man lange nicht raucht bzw. die Drogen die man konsumiert nicht nimmt, gibts Probleme. Man kann aber wenn man will komplett sober werden und dann krasse Vorteile davon bekommen“.

## 7. Was gebaut wird (A10b)
Ein eigener Rechenkern `src/k3/rausch.js` (neue Datei statt Erweiterung von `sucht.js`; Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, kein Zufall, kein Geld):
1. **Nehmen** (`nimm(sorte)`): ein Stück der Sorte aus der Tasche des Kerns Ware (`ware.js`, neue markierte Funktion `nimm_heraus(sorte)` – nur Abzug eines Stücks, nie Geld). Nicht im Gewahrsam, nicht am Steuer (das alte Spiel: „Nicht beim Fahren“, gesperrt nur `Game.seat==='drive'`). Zu Fuß, drinnen (Unterschlupf) und **als Fahrgast** erlaubt (Fassung 2: das alte Spiel ließ hinten im Taxi sogar drehen). Kein Drehzeug nötig (Drehen ist nicht gebaut, A10a Abschnitt 2), kein Nehmen-Ablauf mit Dauer.
2. **Rausch, dann Absturz** je Sorte, als reine Funktion der Spielzeit seit dem letzten Stück dieser Sorte (zeitsprungfest, LA7): Rausch `rausch_s`, danach Absturz `absturz_s` ([Ware 6] ohne Absturz). **Nachlegen** derselben Sorte beginnt den Rausch neu, ihr Absturz entfällt (wie im alten Spiel `take`: Rausch und Absturz der Sorte werden ersetzt). Verschiedene Sorten wirken gleichzeitig.
3. **Wirkung als Zahlen** (`wirkung()` → tempo, puste, schlag, schaden_ein, heilung, ruhe): je laufendem Rausch, Absturz und Entzug die Werte der Tabelle; tempo, puste, schlag, schaden_ein werden multipliziert, heilung addiert (wie das alte Spiel `mul`/`add`); ruhe ist die kleinste. Mit Übergabe `sucht` (Kern A10a) kommt dessen Ruhe und Puste dazu (Ruhe: die kleinere; Puste: mal). **Noch nirgends eingebaut** (Motor gesperrt, Kampf und Leben Spur C) – wie A10a.
4. **Gewöhnung** (nur Sorten, die laut Quelle mindestens so abhängig machen wie Tabak – die Sucht, die A10a schon abbildet): wer eine solche Sorte **3-mal mit je mindestens 20 Spielstunden Abstand innerhalb von 7 × 24 Stunden** nimmt, ist von ihr **abhängig** (Fassung 2: ähnlich der Rückfall-Regel des Rauchers – 3 in 7 Tagen –, aber mit Abstand, damit drei Stücke um Mitternacht nicht zählen). Abhängig gilt je Sorte nach Zeit seit dem letzten Stück: **[Ware 7]** ab 6 Spielstunden **Verlangen**, ab 12 h **Entzug** bis zum 7. Tag, dann Verlangen (Opiat-Entzug: Beginn nach 6–12 h, Höhepunkt nach 1–3 Tagen, rund eine Woche); **[Ware 1]** ab 12 h nur **Verlangen** (kein körperlicher Entzug). Nach 21 Spieltagen ohne die Sorte ist man **frei** (Spielregel wie der Nichtraucher; das Verlangen hält in echt oft länger), die Abhängigkeit wird dann gelöscht. Im Entzug gilt die Wirkung des Absturzes der Sorte, dazu Ruhe 0,6 (Entzug) bzw. 0,9 (Verlangen).
5. **Nüchternheit als ganzer Weg:** „ganz nüchtern“ (`ganz_nuechtern()`) heißt [Nichtraucher] (A10a) **und** 21 Spieltage ohne jede Ware (`ohne_ware()`; wer nie Ware nahm, ist es von Anfang an). Der Vorteil der Puste (1,15) gilt nur ganz nüchtern; ein Nichtraucher, der in den letzten 21 Tagen Ware nahm, hat Puste 1,0.
6. **Ereignis** `ware_nehmen` (Reichweite 5 m wie das Rauchen, 60 Spielsekunden ≈ das Nehmen im alten Spiel: 1,8–2,6 echte Sekunden × 30) je Stück, nur wenn es einen Spieler gibt – zum Mitzählen; Leute und Polizei reagieren nicht (Frage).
7. **Sichtbar** in der Probe der Spur (Zettel „Ware nehmen“: Tasche, laufende Räusche, Abstürze, Abhängigkeiten, Wirkung; Knöpfe je Sorte in der Tasche, Vorspulen; Entwickler-Knopf „je Sorte 1 Stück in die Tasche“ über `ware.einlege`), Sprungpunkt „Test: A10b – …“, Ladetest; Gesamtwelt angemeldet (`M.RA`, nur mit Ware).

## 8. Was nicht gebaut wird (A10b)
Keine Bildwirkungen (Farbe, Zittern, Verbiegen – Design, Motor gesperrt), keine Hände in der Ego-Sicht, kein Drehen und kein Joint-Minispiel, keine Überdosis und kein Tod (Leben ist Spur C), keine Verwahrlosung, keine Wirkung auf andere Kerne, keine Reaktion der Leute oder Polizei aufs Nehmen, keine Namen der Sorten (Platzhalter [Ware 1]–[Ware 9]), kein Skillbaum.

## 9. Verbindungsplan (A10b)
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Rausch ↔ Ware | `ware.nimm_heraus(sorte)` (markiert), `ware.tasche` lesen | Stück ohne Rausch; Rausch ohne Stück; andere Sorte abgezogen; Geld bewegt | R1, R7 |
| Rausch ↔ Uhr | Lage aus `uhr.t − letzte[sorte]` | Lage hängt an Schritten; Zeitsprung ohne Wirkung; Uhr zurück lässt einen Rausch in der Zukunft | R3, R5 |
| Rausch ↔ Polizei II, eigenes Auto | Übergaben `gewahrsam`, `auto` (am Steuer); Fahrgast erlaubt | Nehmen im Gewahrsam, am Steuer; Fahrgast gesperrt | R2, GR3 |
| Rausch ↔ Sucht (A10a) | `sucht.lage()`, `sucht.wirkung()` | Nüchternheits-Vorteil trotz Ware; Sucht verändert | R6 |
| Rausch ↔ Ereignisse | `ware_nehmen` je Stück | Ereignis ohne Stück | R7 |
| Rausch ↔ Geld | keine | irgendein Topf ändert sich durchs Nehmen | R1 |

## 10. Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
Dauer: die alten Werte (`erfahrung-altes-spiel.json` WARE `buff.dur`, `crash.dur`) waren **echte Sekunden** (`alt/src/62-street.js` `stepBuffs`: `b.t -= dt`, dt echte Zeit; Stärke 1 beim direkten Nehmen: `dur*(.6+.4*str)`), hier als Spielsekunden × 30 (Uhr: 1 Spielminute = 2 echte Sekunden) – im Spiel also gleich lang wie früher. Wirkungen: alte Felder spd → tempo, stam → puste, punch → schlag, dmgIn → schaden_ein, regen → heilung (Lebenspunkte je echte Sekunde wie im alten Spiel; im alten Spiel `Street.mul('spd')` aufs Lauftempo, `mul('stam')` aufs Auffüllen der Puste, `mul('dmgIn')` auf erlittenen Schaden).

| Sorte | Rausch (Spielmin.) | Wirkung im Rausch | Absturz (Spielmin.) | Wirkung im Absturz | abhängig |
|---|---|---|---|---|---|
| [Ware 1] (alt „schnee“) | 30 | tempo 1,22, puste 2,2, schlag 1,25 | 20 | tempo 0,85, puste 0,6, schaden_ein 1,1 | ja (2,39): Verlangen ab 12 h, kein Entzug |
| [Ware 2] („mj“) | 45 | heilung 0,35, schaden_ein 0,88, tempo 0,92 | 15 | puste 0,8 | nein (1,51) |
| [Ware 3] („schoki“) | 55 | heilung 0,3, schaden_ein 0,84, tempo 0,86 | 20 | puste 0,75, tempo 0,9 | nein (1,51) |
| [Ware 4] („teile“) | 60 | puste 3, tempo 1,1, schlag 1,1 | 30 | schaden_ein 1,15, tempo 0,9 | nein (1,13) |
| [Ware 5] („pep“) | 45 | tempo 1,32, puste 3 | 25 | tempo 0,75, puste 0,5 | nein (1,67) |
| [Ware 6] („pappe“) | 75 | heilung 0,15 | – | – | nein (1,23) |
| [Ware 7] („h“) | 40 | schaden_ein 0,5, heilung 0,5, tempo 0,72 | 45 | schaden_ein 1,3, tempo 0,8, puste 0,6 | ja (3,00): Verlangen ab 6 h, Entzug 12 h bis Tag 7 |
| [Ware 8] („snief“) | 22,5 | tempo 1,28, puste 2 | 12,5 | tempo 0,85, puste 0,6 | nein (ohne Beleg) |
| [Ware 9] („kruste“) | 17,5 | schlag 2,2, tempo 1,15, heilung −0,4 | 15 | tempo 0,8, schaden_ein 1,2 | nein (ohne Beleg) |

In Klammern: Abhängigkeitswert der nächsten Stoffgruppe (Skala 0–3) nach Nutt u. a. 2007; Schwelle = Tabak 2,21; [Ware 8] und [Ware 9] ohne Beleg: nicht abhängig ist eine **Wahl**, keine Quelle (Frage). Gewöhnung (Fassung 2): 3 Stück mit je 20 h Abstand in 7 × 24 h; Zeiten je Sorte wie oben; frei ab 21 Tagen (Spielregel). Heilung in Lebenspunkten je **echte** Sekunde wie im alten Spiel (dort auf 1–100 begrenzt, [Ware 9] tötet so nicht) – ein späterer Kern rechnet sie je echte Sekunde, nicht je Spielsekunde. Ruhe Verlangen 0,9, Entzug 0,6 (wie Raucher Verlangen und Entzug 2). Ganz nüchtern: 21 Spieltage ohne Ware und [Nichtraucher]; sonst als Nichtraucher Puste 1,0. Ereignis 5 m, 60 s.

## 11. Prüfung zuerst (`test/k3-rausch.cjs`; Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/rausch-ausgangswert.txt` = „Kern fehlt“)
- **R1 Tasche und Geld:** je Sorte ein Stück: Tasche genau −1 dieser Sorte, die anderen gleich; ohne Stück „keine_ware“, unbekannte Sorte; jeder Topf und `geld.pruefe()` gleich; die Ware-Prüfung (`pruefe`) 0.
- **R2 Sperren:** Gewahrsam, am Steuer, Fahrgast gesperrt (Tasche bleibt); drinnen erlaubt; nach Ende der Sperre geht es.
- **R3 Rausch und Absturz nach Zeit:** je Sorte jede Grenze (Rausch-Ende, Absturz-Ende) eine Spielsekunde davor und genau darauf; [Ware 6] ohne Absturz; Nachlegen beginnt neu und streicht den Absturz; zwei Sorten zugleich.
- **R4 Wirkung:** je Sorte Rausch- und Absturz-Werte; zwei Sorten multipliziert, heilung addiert; nichts genommen = alles 1, heilung 0.
- **R5 Gewöhnung:** abhängige Sorte an 2 Tagen nein, am 3. Tag in 7 ja; 3 Stück am selben Tag nein; Tage 1, 4, 8 nein (nicht in 7); nicht abhängige Sorte an 5 Tagen nein; Grenzen 12 h, 24 h, Tag 7, Tag 21 davor/darauf; frei nach 21 Tagen, danach wieder 3 Tage nötig; Zeitsprung (Schritte und Uhr direkt) gleich; Uhr zurück.
- **R6 Nüchternheit mit Sucht:** Nichtraucher ohne Ware Puste 1,15; Nichtraucher mit Ware vor 20 Tagen 1,0, vor 21 Tagen 1,15; Raucher 0,9 × Rausch; Ruhe die kleinere aus Sucht und Ware; die Sucht bleibt unverändert (Prüfsumme der Sucht gleich).
- **R7 Ereignisse und Gleichlauf:** je Stück ein Ereignis am Ort des Spielers, keines bei Ablehnung; Prüfsumme gleich in gleichen Welten und anders nach einem Stück, nach Abhängigkeit, nach der Zeit.
- Langlauf (Messgröße): 30 Spieltage, jeden Tag ein Stück [Ware 7] bis Tag 10, dann keins: Tag der Abhängigkeit, Stunden im Entzug, Tag frei; dazu ein Gelegenheitsnehmer (jede Woche einmal [Ware 1]) – nie abhängig.

## Quellen (A10b)
- `docs/plan/ideen.md` (Stand 29.11.2026, Zeile „Sucht und Nüchternheit als zwei Wege“ gelesen): Wortlaut oben.
- `docs/plan/erfahrungen.md` (Stand 13.11.2026, Abschnitte 10, 13, 19 gelesen): Ware mit Wirkung und Absturz [P], Werte in `WARE`; Rausch-Fundsachen bleiben weg (19).
- `daten/erfahrung-altes-spiel.json` `WARE`, `KONSUM` (gelesen 29.11.); Verwendung in `alt/src/62-street.js` `take`, `stepBuffs`, `use` und `alt/src/60-game.js` Zeilen 226, 228, 445 nachgelesen (LA17): Dauer echte Sekunden, Nachlegen ersetzt Rausch und Absturz der Sorte, Wirkungen multipliziert, „Nicht beim Fahren“, Joint braucht Drehzeug.
- `daten/preise.json` `ware` (Reihenfolge der Sorten = Reihenfolge `WARE`; w1–w9 in `ware.js`).
- Netz (29.11.2026): Nutt, King, Saulsbury, Blakemore: „Development of a rational scale to assess the harm of drugs of potential misuse“, Lancet 369 (2007), S. 1047–1053, Spalte „Dependence“, gelesen in der Zusammenstellung https://www.drugpolicyfacts.org/cms/files/Drug-Rankings-by-Harm.pdf (Stand Januar 2011; nicht am Original geprüft): Heroin 3,00, Kokain 2,39, Tabak 2,21, Alkohol 1,93, Amphetamin 1,67, Ketamin 1,54, Cannabis 1,51, LSD 1,23, Ecstasy 1,13, Lösungsmittel 1,01. Zuordnung der alten Sorten zu Stoffgruppen nur nach `WARE` (Art des Nehmens, Wirkung) – Namen bleiben Platzhalter.
- Netz (29.11.2026, Fassung 2): Opiat-Entzug nach SAMHSA TIP 45 „Detoxification and Substance Abuse Treatment“ (https://www.ncbi.nlm.nih.gov/books/NBK64114/) – kurz wirkende Opiate: Beginn nach Stunden, Höhepunkt nach 1–3 Tagen, abklingend in rund einer Woche; Kokain-Entzug nach MedlinePlus „Cocaine withdrawal“ (https://medlineplus.gov/ency/article/000947.htm) – ohne die sichtbaren körperlichen Zeichen des Heroin-Entzugs, Verlangen lange. Gelesen nur die Suchergebnisse (Titel), die Zahlen aus allgemeinem Wissen – nicht am Text geprüft.
- `docs/plan/ausbau-1127.md`, `verbindungen.md`, `pruefer-vorlage.md` (Stand 29.11.2026, gelesen).

## Annahmen (A10b; je Punkt vor dem Bau an den Daten geprüft)
1. **Die Sorten der Tasche sind die alten Sorten in derselben Reihenfolge** – `preise.json` `ware`: schnee, mj, schoki, teile, pep, pappe, h, snief, kruste; `WARE` dieselbe Reihenfolge; `ware.js` w1–w9 „in der Reihenfolge der Datei“ (gelesen).
2. **`T.auto` heißt: der Spieler sitzt am Steuer** – gesamt.js und die Tests setzen `T.auto` nur für das Auto des Spielers (`test/k3-arbeit-gesamt.cjs` Z. 110–112, `k3-flohmarkt-gesamt.cjs` Z. 99), Fahrgast ist `MB/MT/TX.fahrt`.
3. **Die alte Dauer war echte Zeit** – `stepBuffs(dt)` mit `b.t-=dt`, `dt` aus der Bildschleife (gelesen); Uhr hier: `SPIELSEK_JE_SEK = 30` (`fundament.js` Z. 9).
4. **Es gibt kein Drehzeug als Ware** – `grep` nach Tabak/Blättchen/Dreh in `daten/wirtschaft.json`: nichts.
5. **Nehmen kostet kein Geld** – nur der Kauf beim Hehler (A6a) und das Labor (A6b).

## 12. Gebaut und gemessen (A10b, Lauf 13, 29.11.2026; Fassung 2)
- **Prüfung** `test/k3-rausch.cjs`: Ausgangswert „Kern fehlt“ (`art/karte3/rausch-ausgangswert.txt`); Fassung 1 7/7 mit 81/83 Gegenproben, nach zwei neuen Fällen 83/83 (`art/karte3/rausch-gegenproben-nachlauf.txt`); Fassung 2 7/7, Gegenproben siehe `art/karte3/rausch-test.txt` (108, darunter 17 „Prüfer V…“ aus den grünen Varianten des zweiten Prüfers).
- **Langlauf** (Fassung 2): [Ware 7] täglich um 12 Uhr bis Tag 10 – abhängig ab Tag 2; danach an jedem Tag 12 Stunden Entzug vor dem nächsten Stück, nach dem letzten 156 Stunden, zusammen 252 Spielstunden Entzug in 30 Tagen; frei 21 Tage nach dem letzten Stück. Jede Woche einmal [Ware 1] in 60 Tagen: nie abhängig.
- **Gesamtwelt** `test/k3-rausch-gesamt.cjs`: Ausgangswert 0/4 (`art/karte3/rausch-gesamt-ausgangswert.txt`), dann 4/4 mit 8/8 Gegenproben; die Festnahme leert die Tasche (Ware), der Rausch läuft weiter.
- **Geänderte Kerne:** `ware.js` (`nimm_heraus`, markiert), `gesamt.js` (Anmeldung, markiert); `k3-ware` 11/11 und `k3-sucht-gesamt` 4/4 mit 8/8 neu gelaufen; Suche nach Mehrfach-Stellen: nur die 16 bekannten (eine Wiederholung einer Sucht-Zeile in `gesamt.js` sofort berichtigt, LA18).
- **Probe und Ladetest:** Gruppe „Ausbau A10b (Probe): Ware nehmen“, Sprungpunkt „Test: A10b – Ware nehmen: Rausch, Absturz, Gewöhnung“ am Hehler; Ladetest A10b ok (je Sorte ein Stück, [Ware 7] dreimal → abhängig, Entzug, 21 Tage → frei und ganz nüchtern, Puste 1,15); Hauptspieldatei byte-gleich.

### Befunde des zweiten Prüfers (A10b, Lauf 13; 16 Befunde, 14 von 21 eigenen Fehlervarianten grün)
1. Fahrgast-Sperre ohne Quelle (altes Spiel sperrt nur den Fahrersitz) → als Fahrgast erlaubt.
2. „wie die Rückfall-Regel“ stimmte nicht → Wortlaut berichtigt; Regel jetzt mit Abstand statt Kalendertagen.
3. Entzugszeiten ohne Quelle, Opiat-Verlauf auch für [Ware 1] → je Sorte: [Ware 7] Verlangen 6 h, Entzug 12 h bis Tag 7; [Ware 1] nur Verlangen; Quellen ergänzt; 21 Tage als Spielregel gekennzeichnet.
4. Ereignis 5 m/60 s, [Ware 8]/[Ware 9] ohne Beleg → begründet (Rauchen, altes Nehmen × 30) bzw. als Wahl und Frage gekennzeichnet.
5. `nuechtern()` hieß anders als im Bauzettel → `ohne_ware()` und `ganz_nuechtern()`.
6. Probe-Text missverständlich → neu gefasst.
7. Ergebnisdatei veraltet → Nachlauf-Datei, voller Lauf nach Fassung 2.
8. Tagesgrenze ausnutzbar → 20 h Abstand je gezähltem Stück (Fall um Mitternacht, Abstand genau 20 h).
9. `pruefe()` konnte nie anschlagen → misst falsche Abhängigkeit, Abstände, Menge (Fälle).
10.–12. Uhr zurück: `zustand`, `pruefe`, `nimm` gleichen ab; gezählte Zeiten statt Tage (auch am selben Tag) – Fälle mit und ohne Schritt, am selben Tag.
13. Ereignis ohne Spieler bei (0, 0) → kein Ereignis ohne Spieler (Fall).
14. Abhängigkeit blieb nach dem Freiwerden im Zustand → wird gelöscht, Zähler `frei`.
15. Einheit der Heilung → im Kern und im Bauzettel genannt.
16. Lücken (V1, V4–V14, V23) → Fälle und Gegenproben „Prüfer V…“.
