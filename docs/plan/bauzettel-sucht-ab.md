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
