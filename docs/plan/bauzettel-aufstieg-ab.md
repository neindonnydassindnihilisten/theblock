# Bauzettel A4 – Aufstieg: Ruf als Leiter (Spur A „Geld und Aufstieg“, Lauf 5, 28.11.2026, 14:44)

Auftrag 2026-11-28-1440-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, „Aufstieg: Ruf als Leiter – eine Zahl Ruf schaltet größere Dinger frei, alles andere kostet nur Geld; Zahlen für Karte 3 neu“; Abschnitt 4: Reihenfolge A4; Abschnitt 5: Ende 29.11.). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/aufstieg.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, ohne Zufall, ohne Geld):
1. **Eine Zahl Ruf** (ganze Zahl, beginnt bei 0, sinkt nie).
2. **Ruf aus den Taten, die es in Karte 3 gibt** (der Kern liest Zähler und Stände der anderen Kerne, keine Ereignisse – Fassung 2, LA10; geändert ist nur eine markierte Stelle in `betriebe.js`: `kassiert_pf` je Laden):
   - **Ladenüberfall mit Beute:** +2. Derselbe Laden bringt höchstens einmal in 7 Spieltagen Ruf (ab genau 7 Spieltagen wieder; so lange ist er nach einem Überfall vorsichtig, `betriebe.js` `vorsicht_tage`). Erkannt an den Zählern der Betriebe (`z.ueberfaelle`, `z.beute_pf`) und am geänderten `ueberfall_mm` des Ladens. Ein Überfall ohne Beute bringt nichts und sperrt nicht.
   - **Schutzgeld zum ersten Mal kassiert** (Betrag > 0): +2, einmal je Laden. Erkannt an `kassiert_pf` des Ladens (neu in `betriebe.js`, nur nach gelungener Buchung). Das bloße Fordern bringt nichts. Was vor dem Anmelden des Kerns kassiert war, zählt als Grundstand (kein Ruf). Nach Pleite und neuem Pächter bringt derselbe Laden keinen Ruf mehr (einmal je Laden) – Frage an den Projektinhaber.
   - **Raub an Passanten mit Beute:** +1, höchstens 3 Ruf am Spieltag aus Raub. Erkannt am Zähler `npc2.z.beute_pf` (das Ereignis `raub_passant` trägt keine Beute; Zähler statt Zustand, LA7). Zwei Raube ohne Schritt dazwischen zählen als einer (der Spieler kann zwischen zwei Schritten nur einmal rauben).
3. **Ruf für spätere Pakete** über `gib(quelle, daten)` mit fester Tabelle: Taxi-Fahrt 1, Kurier 1, Ticken 1 (je Verkauf), Telefon-Auftrag 3 (aus `erfahrungen.md` 8). Die 10 eines Heists gibt nur `geschafft(ding)` (sonst gäbe es sie zweimal). Unbekannte Quelle → abgelehnt, kein Ruf.
4. **Größere Dinger brauchen Ruf** (`darf(ding)`): Juwelier ab 12, Geldtransporter ab 35 und erst nach einem geschafften Juwelier, Bank ab 70 und erst nach einem geschafften Transporter. `geschafft(ding)` vermerkt es (und gibt die 10 Ruf eines Heists). Die Dinger selbst gibt es noch nicht (Spur C, C7) – der Kern liefert die Schranke und die Auskunft (was fehlt).
5. **Alles andere kostet nur Geld** – der Kern sperrt nichts sonst.
6. **Anzeige** in der Probe-Spieldatei der Spur: Zettel „Ruf“ (Zahl, letzte Quelle, nächstes Ding und was fehlt), Gruppe „Ausbau A4 (Probe): Ruf“ mit Knöpfen zum Nachsehen (`darf` je Ding). Sprungpunkt „Test: A4 – Ruf durch einen Ladenüberfall“. Angemeldet in der Gesamtwelt (`gesamt.js`, markierte Stelle).

## 2. Was nicht gebaut wird
Kein Verlust von Ruf (Festnahme, Tod, Zeit) – nach Vorschlag, kippbar, Frage an den Projektinhaber. Kein Ruf je Crew (Respekt je Crew ist Spur C, C5), kein Ruf bei den Leuten (Gerücht ist Leute II), keine Freischaltung von Läden, Waffen, Autos oder Wohnungen (die kosten nur Geld). Kein Ruf aus Arbeit, Pfand, Musik, Tagelohn (legal, „unten auf der Leiter“). Keine Namen oder Sätze. Speichern: Paket A11. `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert; andere Kerne unverändert bis auf `betriebe.js` (markierte Stelle: `kassiert_pf` je Laden, in der Prüfsumme nur, wenn vorhanden).

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Aufstieg ↔ Betriebe | liest `z.ueberfaelle`, `z.beute_pf`, `S` (`ueberfall_mm`, `schutz.kassiert_pf`) | Ruf ohne Beute; Ruf für denselben Laden zweimal in 7 Tagen; Ruf fürs Fordern; Ruf zweimal für das Schutzgeld eines Ladens; Ruf aus fremden Ereignissen (andere `von`, ohne Beute) | R2, R3 |
| Aufstieg ↔ Leute II | liest `npc2.z.beute_pf` je Schritt | Ruf ohne Beute; mehr als 3 Ruf am Spieltag aus Raub; ein Zeitsprung gibt mehr | R4 |
| Aufstieg ↔ spätere Pakete | `gib(quelle)`, `darf(ding)`, `geschafft(ding)` | unbekannte Quelle gibt Ruf; ein Ding ohne genug Ruf oder ohne das vorige erlaubt; geschafft ohne darf | R5, R6 |
| Aufstieg ↔ Geld, Wirtschaft, alle übrigen | nichts | Ruf ändert Geld, Kassen, Läden, Leute oder Polizei | R7 (Welt mit und ohne Kern gleich) |
| Aufstieg ↔ Uhr | Spieltag aus der Spieluhr | Tagesgrenze der Raub-Deckelung falsch; Sperre der 7 Tage falsch an der Grenze | R3, R4 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Ruf Ladenüberfall mit Beute | 2 | `erfahrungen.md` 8 („Überfall 2“) |
| derselbe Laden | höchstens einmal in 7 Spieltagen | **A**; 7 Tage wie `betriebe.js` `vorsicht_tage` |
| Ruf Schutzgeld, erstes Kassieren je Laden | 2 | `erfahrungen.md` 8 („Block 2“) – **A**: ein Laden unter Schutz statt eines Blocks (Karte 3 hat keine Blöcke als Revier) |
| Ruf Raub an Passanten mit Beute | 1, höchstens 3 je Spieltag | **A** (kleiner als ein Ladenüberfall; Deckel gegen Abgrasen) |
| Taxi-Fahrt, Kurier, Ticken | je 1 | `erfahrungen.md` 8 |
| Telefon-Auftrag | 3 | `erfahrungen.md` 8 („Auftrag 3“) |
| Heist geschafft | 10 | `erfahrungen.md` 8 |
| Juwelier / Transporter / Bank | ab 12 / 35 / 70, jeweils nach dem vorigen | `erfahrungen.md` 8 (Zahlen des alten Spiels übernommen; „Zahlen für Karte 3 neu“: gemessen in R8, Abschnitt 6) |
| Verlust | keiner | **A** |

## 5. Prüfung zuerst (`test/k3-aufstieg.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/aufstieg-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| R1 Grundlagen | Ruf 0 am Start; `pruefe()` 0; Prüfsumme sieht Ruf, Sperren, Deckel, geschaffte Dinger |
| R2 Ladenüberfall | echter Überfall (Betriebe) mit Beute +2; ohne Beute (leere Kasse) 0; derselbe Laden nach 6,9 / 7,1 Spieltagen 0 / +2; zwei Läden am selben Tag +4; ein Ereignis `ueberfall_laden` von anderen (`von` ≠ betriebe, ohne `beute`) 0 |
| R3 Schutzgeld | fordern 0; erstes Kassieren mit Betrag +2; zweites 0; Kassieren mit Betrag 0 gibt nichts und sperrt nicht; ein anderer Laden +2 |
| R4 Raub an Passanten | echter Raub (Leute II, nachgeben) mit Beute +1; ohne Beute 0; der 4. Raub am Tag 0; am nächsten Tag wieder; Zeitsprung über Tage: Deckel je Tag |
| R5 gib | jede Quelle der Tabelle mit ihrem Wert; unbekannte Quelle abgelehnt |
| R6 darf / geschafft | 11 / 12 Ruf: Juwelier nein / ja; Transporter mit 35 ohne Juwelier nein, nach Juwelier ja; Bank mit 70 ohne Transporter nein; geschafft ohne darf abgelehnt; geschafft gibt 10 |
| R7 unberührt | Welt mit Kern ohne Taten = Welt ohne Kern (alle Geldtöpfe nach 10 Tagen, Prüfsumme der übrigen); der Kern ändert keine anderen Kerne |
| R8 Langlauf | 40 Spieltage: jeden Tag ein Überfall an einem anderen Laden (Kreis über 10 Läden) und ein Raub – Spieltag, an dem 12 / 35 / 70 erreicht sind |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-aufstieg-mutationen.cjs`) |
| Gesamtwelt | `test/k3-aufstieg-gesamt.cjs`: angemeldet; echter Überfall in der Gesamtwelt gibt +2; Gleichlauf |

## 6. Gebaut und gemessen (Lauf 5, 28.11.2026)
- **Kern** `src/k3/aufstieg.js` Fassung 2. Fassung 1 hörte auf Ereignisse und war in R3 rot (Kassieren direkt nach einem Sprung: der Kanal war voll) – neu gefasst über Zähler und Stände (LA10). Nach dem zweiten Prüfer (8 Befunde, 16 von 16 Fehlervarianten grün) Fassung 2: Überfall am geänderten Stand je Laden, Schutzgeld vor dem Anmelden als Grundstand, nur eigene Namen (`toString`, `constructor`), `zuletzt` aus dem Kern.
- **Prüfung** `test/k3-aufstieg.cjs` 9 von 9 (R9: B1, B2, B4, B5 am alten Kern einzeln rot, `art/karte3/aufstieg-ausgangswert-lauf5.txt`); Gegenproben `test/k3-aufstieg-mutationen.cjs` (60) – Ergebnis im Kurzstand. Gesamtwelt `test/k3-aufstieg-gesamt.cjs` 4 von 4, Gegenproben 3 von 3 (echter Überfall +2, echter Raub an einem Läufer +1).
- **Gemessen** (R8, 40 Spieltage, jeden Werktag ein Überfall reihum an 10 Läden und ein Raub): Juwelier (12) an Tag 4, Transporter (35) an Tag 14, Bank (70) an Tag 28 – wer täglich einen Laden überfällt, hat die Bank nach rund vier Spielwochen frei.
- **Sichtbar:** Gruppe „Ausbau A4 (Probe): Ruf“, Zettel „Ruf“, Sprungpunkt „Test: A4 – Ruf durch einen Ladenüberfall“.

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Design – Aufstieg“; Abschnitt 2, 4, 5), Stand 28.11.2026: „Ruf als Leiter – eine Zahl Ruf schaltet größere Dinger frei, alles andere kostet nur Geld; Zahlen für Karte 3 neu“; „Ja, Claude entscheidet“ (kippbar).
- **Erfahrungen** (`erfahrungen.md` 8 und 12, Stand 13.11.2026, in Lauf 3 und Lauf 5 gelesen): „Ruf als Leiter: kleine Dinger bringen Ruf (Taxi-Fahrt 1, Kurier 1, Ticken 1, Überfall 2, Block 2, Auftrag 3, Heist 10); große Dinger brauchen Ruf (Juwelier 12, Transporter 35, Bank 70, jeweils erst nach dem vorigen). Alles andere nur über den Preis.“; „Gedachte Leiter: Pfand, Gitarre, Kurier, Taxi-Job → Aufträge und Überfälle → erste Wohnung …“; „Kein Geld für: Töten, Stunts …“. Übernommen: die Tabelle; für Karte 3 neu: „Block“ als erstes Schutzgeld je Laden, Raub an Passanten (gab es im alten Spiel so nicht), die Sperre je Laden und der Tagesdeckel.
- **Kerne** (Stand 28.11.2026): `betriebe.js` (`ueberfall` → Ereignis `ueberfall_laden` mit `beute`; `schutzgeld_abholen` → `schutzgeld_abgeholt` mit `betrag`; `vorsicht_tage` 7), `npc2.js` (`berauben` → `z.beute_pf`, Ereignis `raub_passant` ohne Beute), `fundament.js` (Ereignisse wirken in der nächsten Runde, Grenze 200 je Spielminute).
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, Stand 11.–18.11.2026, in Lauf 5 gelesen): eine Wahrheit; fester Takt; Ereignisse wirken in der nächsten Runde; „Gespeichert wird wenig: … Besitz“; nichts hängt für immer.
- **Lehren** LA3, LA6, LA7, LA9; Fehlerliste F56, F65–F80.
- **Netzrecherche:** keine – das Paket braucht keine Zahlen von 1996 (Spielregel, keine Preise).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Es gibt genug Läden für Überfälle und Schutzgeld** – geprüft (28.11., Daten der Probe): 327 Läden, 305 handeln (überfallbar), 281 einzeln (Schutzgeld).
2. **Ein Überfall meldet seine Beute im Ereignis** – geprüft am Kern: `betriebe.js` Zeile 146 `this._ev('ueberfall_laden', s, { beute }, …)`, Ort am Laden, `von: 'betriebe'`; Proben anderer Kerne melden `ueberfall_laden` ohne `beute` (`npc2.js` 365, `polizei.js` 298) – die zählen nicht.
3. **Schutzgeld meldet den Betrag** – geprüft: `betriebe.js` Zeile 163 (`betrag`, auch 0).
4. **Raub mit Beute ist am Zähler zu sehen** – geprüft: `npc2.js` Zeile 209 `this.z.beute_pf += beute` nur bei Beute.
5. ~~Ereignisse des Spielers gehen nicht verloren~~ – **widerlegt** (Lauf 5, gemessen): nach einem Sprung über 8 Tage verwirft der Kanal in der ersten Spielminute 651 Ereignisse, eine Tat direkt danach ginge verloren (LA10). Deshalb Fassung 2: Zähler und Stände statt Ereignisse.
6. **Der Kern braucht nichts von Geld oder Zufall** – nur Uhr, Ereignisse und den Zähler von Leute II.
