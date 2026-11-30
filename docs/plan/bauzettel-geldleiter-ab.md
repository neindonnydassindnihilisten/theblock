# Bauzettel A12 – Geld-Leiter abstimmen (Spur A „Geld und Aufstieg“, Lauf 15, 29.11.2026, 13:50)

Auftrag 2026-11-29-1248-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. **Okay:** Projektinhaber 29.11.2026, 12:3x, Frage „Was soll A ab etwa 16 Uhr machen, wenn A7 fertig ist?“, Auswahl „Geld-Leiter abstimmen (Vorschlag)“ – „Alle Wege zu Geld und Ruf in einem Langlauf messen (Jobs, Kleinkram, Ware, Mieten, Überfälle) und nach den Messwerten feinabstimmen.“ Vorgezogen vor A7, weil Spur B noch läuft (B1f). Wahl in `wahlen-a.md` (Lauf 15). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Kein neuer Kern. Eine Messung `test/k3-geldleiter.cjs` in der Gesamtwelt (`gesamt.js baue`, alle Kerne der Spur, Daten der Probe) mit einem **Spieler-Ablauf je Weg** (er geht hin, wartet, handelt nur über die Schnittstellen der Kerne) und einer **Sollwert-Tabelle**. Danach Feinabstimmung **nur über REGELN-Zahlen der Kerne** (markiert AUSBAU-A), dann Prüfungen und Gegenproben jedes geänderten Kerns neu; Prüfer nicht lockern.

**Wege** (Klasse sauber/schwarz nach dem Geld, das ankommt): Anstellung (Kiosk), Tagelohn, Pfand, Straßenmusik, Tonnen und Trödel, Telefon-Kurier, Ware ticken (Einkauf beim Hehler), Ladenüberfall, Schutzgeld; still: Mietshaus, eigener Laden (mit Waschen); das Labor geht nur als Kosten (`labor.js` kosten_pf) in die Leiter ein (Fassung 2: nicht gemessen, zweiter Prüfer Befund 4). Jobs am Steuer (A7) kommen nach dem Zusammenführen mit Spur B dazu.

**Gemessen je Weg:** D-Mark je echte Spielstunde (1 echte Stunde = 30 Spielstunden = 1,25 Spieltage), davon sauber und schwarz; Ruf je Stunde; Risiko (Fahndungen, Festnahmen je Stunde); Startkapital. **Leiter (Fassung 2):** Ablauf je Viertelstunde mit den gemessenen Raten, eine Tätigkeit zur Zeit: ohne Laden saubere Arbeit (Arbeit höchstens Monatsdeckel ÷ 24 h), mit Laden der beste schwarze Weg, die Läden waschen (gemessene Waschrate nach Steuer, nicht doppelt) und bringen ihre eigenen Einnahmen; ohne und mit Zukauf weiterer Läden, je Stufe der schnellere Weg. Zeit bis zum ersten eigenen Laden, zur Wohnung (arm/einfach, für das Labor), zum Labor (jedes Geld), zum Mietshaus.

## 2. Was nicht gebaut wird
Keine neuen Wege, keine Preise der Daten (Wohnungen, Mietshäuser: `immobilien-daten.json` aus `preise.json`) – nur REGELN-Zahlen; kein Fahren (A7, Spur B), keine Heists (Spur C). Wege werden „mit Bezugstempo“ gegangen (Luftlinie × 1,32 bei 4 m/s, wie der Langlauf der Telefon-Aufträge), nicht über das Fußnetz.

## 3. Verbindungsplan
| Womit | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Messung ↔ alle Geld-Kerne | Schnittstellen (annehmen, beginnen, anheuern, abgeben, wuehle, verkaufe, abnehmen, annehmen, kaufe, ticke, ueberfall, schutzgeld_*, kaufe_haus, miete_abholen, kaufen, abholen) | Geld aus dem Nichts (`geld.pruefe` ≠ 0); Geld ohne Weg | GL1, GL4 |
| Messung ↔ Polizei I/II | `P.z.fahndungen`, `Q.z.festnahmen`, Gewahrsam | Risiko nicht gezählt | GL1 |
| Messung ↔ Aufstieg | `Au.ruf` | Ruf ohne Tat | GL1 |

## 4. Sollwerte (eigene Tabelle im Test; alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Soll | Wert | Begründung / Quelle |
|---|---|---|
| S1 sauber langsamer als schwarz | beste saubere Rate < beste schwarze Rate | Auftrag A12 |
| S1 sauber sicherer | jeder saubere Weg ohne Risiko (Fahndungen + Festnahmen); jeder schwarze Weg, der schneller ist als der beste saubere, mit Risiko; mindestens ein Weg mit Festnahmen (Fassung 2) | Auftrag A12 |
| S2 Leiter erreichbar | erster eigener Laden ≤ 4 h, Wohnung ≤ 8 h, Labor ≤ 9,5 h, Mietshaus ≤ 19 h (echte Stunden; Fassung 2: Labor bis zur Hälfte, Mietshaus bis zum Ende der Hauptgeschichte; Laden und Wohnung A) | GTA Vice City: Hauptgeschichte 19 h im Mittel (HowLongToBeat über TheGamer); alle Geschäfte zusammen 400 000 $, Safehouses 1 000–14 000 $, Geschäfte 10 000–120 000 $ (gtabase) – die Leiter liegt in der ersten Hälfte der Geschichte |
| S2 nicht geschenkt | Mietshaus ≥ 2 h | A (sonst ist die Leiter keine) |
| S3 kein Weg macht alle anderen überflüssig | kein Weg ist in Rate, Risiko und Startkapital zugleich mindestens so gut wie jeder andere; der schnellste Weg höchstens 4 × so schnell wie der zweitschnellste | Auftrag A12; 4 × (A): in Vice City bringt das teuerste Geschäft 10 000 $, das günstigste 1 500–2 000 $ am Tag |
| S3 still lohnt sich | Amortisation von Mietshaus und eigenem Laden (ohne Waschen) 2–13 echte Stunden (Fassung 2; vorher 2–30 ohne Quelle) | Vice City: Preis ÷ Tagesertrag 5–33 Spieltage (gtabase); ein Spieltag dort 24 echte Minuten (Wissen, nicht nachgelesen) → 2–13 h |
| S4 Geld aus dem Nichts | `geld.pruefe()` überall 0 | Auftrag A12 |

## 5. Prüfung zuerst
`test/k3-geldleiter.cjs` mit Ausgangswert (Messung vor jeder Änderung, `art/karte3/geldleiter-ausgangswert.txt`), danach Tabelle vorher/nachher (Abschnitt 7). Gegenproben: verfälschte REGELN-Zahlen (z. B. Stundenlohn × 20, Lohn der Telefon-Aufträge × 10), die die Sollwerte rot machen müssen (`test/k3-geldleiter-mutationen.cjs`).

## Quellen
- Auftrag A12 (Wortlaut oben, Stand 29.11.2026, 12:3x).
- `docs/plan/ausbau-1127.md` (ganz gelesen, 29.11.2026), Maßstab Abschnitt 3.7.
- `docs/plan/kurzstand-a.md` Fassung 13 (Messwerte der Pakete A2–A11a: Pfand 4,29 DM/Tag, Musik 5,09 DM/Tag, Tagelohn 32 DM, Telefon 2 330 DM je echte Stunde, Flohmarkt 3,40 DM je Spielstunde).
- Kerne (REGELN gelesen 29.11., 13:30–13:45): `arbeit.js`, `kleinkram.js`, `aufstieg.js`, `immobilien.js`, `ware.js`, `labor.js`, `fund.js`, `flohmarkt.js`, `telefon.js`, `betriebe.js`, `geld.js` (einziger Weg schwarz → sauber: Kasse eines eigenen Betriebs; Wohnung, Haus, Betrieb nur mit sauberem Geld).
- Netz (29.11.2026): gtabase.com „GTA Vice City Properties“ (Preise und Tageserträge der Geschäfte, Safehouses 1 000–14 000 $); TheGamer „How long to beat GTA Vice City“ (Hauptgeschichte 19 h, alles 43 h, nach HowLongToBeat).
- `src/k3/fundament.js`: 30 Spielsekunden je echte Sekunde (1 Spieltag = 48 echte Minuten).
- `docs/plan/erfahrungen.md` Abschnitt 8 (Stand 13.11.2026, gelesen 29.11., 15:5x): „Gedachte Leiter: Pfand, Gitarre, Kurier, Taxi-Job → Aufträge und Überfälle → erste Wohnung, besseres Auto, schwere Waffe → Juwelier → Transporter → Bank, Villa, Sportwagen.“ – die erste Wohnung kommt dort **nach** Aufträgen und Überfällen (stützt Variante a); „Immobilien rechnen sich damit sehr langsam – gewollt, zum Nachjustieren vorgemerkt.“ (im alten Spiel; keine Idee gilt als beschlossen, Ideen-Durchgang).

## Annahmen (vor dem Bau an den Daten geprüft)
1. **Wohnung, Mietshaus und Betrieb kosten nur sauberes Geld** – gelesen: `immobilien.js _kauf` (nur sauber), `betriebe.js kaufen` (nur sauber); Labor `vernichte … schwarz_zuerst` (jedes Geld).
2. **Die günstigste Wohnung kostet 90 000 DM**, die teuerste 468 000 DM (21 Wohnungen, `immobilien-daten.json`, gezählt 29.11.).
3. **Der einzige Weg von schwarz zu sauber ist die Kasse eines eigenen Betriebs** (`geld.js wasche`, `betriebe.js tagesrunde`: höchstens die Hälfte des Vortagsumsatzes, 15 % Steuer).
4. **Bezugstempo 4 m/s × Umweg 1,32** wie `test/k3-telefon.cjs` (Langlauf) – zu Fuß rennend, wie in GTA.

## 6. Befunde des zweiten Prüfers (Lauf 15; 27 Befunde, 9 Varianten) und Fassung 2 der Messung
Alle als Fehler behandelt. Die schweren: (8) das Gewaschene steckte schon in den Einnahmen des Ladens und wurde in der Leiter ein zweites Mal gezählt, die Amortisation des Ladens rechnete es als Ertrag (jetzt: Laden ohne Waschen, Waschen nach Steuer einmal); (9) der Monatsdeckel der Arbeit begrenzt die Dauer-Rate auf 68,75 DM je Stunde (jetzt in der Leiter); (10) die Leiter zählte zwei Tätigkeiten zugleich und keinen Zukauf von Läden (jetzt Ablauf, eine Tätigkeit, mit und ohne Zukauf); (11) während der Reise stand der Spieler am alten Ort (am Tatort), nach dem Gewahrsam nicht an der Wache (jetzt Gehen in Schritten, Wache); (12) Ticken ohne echten Abstand (jetzt nur, wenn der Läufer bis 3 m erreicht ist); (13) Raten aus verschiedenen Dauern ohne Wochenende (jetzt je Weg eine Spielwoche, Schutzgeld zwei); (16) Risiko zu schwach (jetzt je schwarzem Weg, Festnahmen zählen); (21) Gegenproben sahen nur ganze Prüfungen (jetzt Teile); (22) Geld „von auswärts“ für den Spieler fiel nicht auf (jetzt gezählt, nur Telefon-Lohn erlaubt). Sollwerte S2/S3 an die Quelle angeglichen (strenger), Musik-Startkapital 30 statt 80 DM. Nicht prüfbar, solange Teile von GL3/GL4 am unveränderten Kern rot sind: Varianten V1, V3, V6–V9 (Labor-Kosten, Monatsdeckel, Steuer, Vorsicht, Mietshaus-Preis, Waschgrenze).
**Schluss des Prüfers zu Frage 5 (übernommen):** Die Amortisation des Mietshauses ist `haus_jahre` × 288 h (Miete monatlich, ein Spielmonat = 24 echte Stunden) – mit REGELN-Zahlen allein nur über einen unsinnigen Preis (≤ 0,1 Jahresmieten) erreichbar. Die Leiter scheitert am sauberen Einstieg (Preis des ersten Ladens, Wohnung 90 000 DM aus `preise.json`) – Entscheidung nötig.

## 7. Gemessen – vorher und nachher (Lauf 15, 29.11.2026; Messung Fassung 2, je Weg eine Spielwoche ab Dienstag 7 Uhr, Gesamtwelt Saat 7)
Ausgangswert der Fassung 1 (`art/karte3/geldleiter-ausgangswert.txt`) – Methode vom zweiten Prüfer verworfen (Befunde 8–13). **Vorher** = Fassung 2 mit `kleinkram.js` vor A12 (nur die Musik ändert sich: `art/karte3/geldleiter-musik-vorher.txt`), **nachher** = `art/karte3/geldleiter-test.txt`.

| Weg | Klasse | vorher DM/h | nachher DM/h | Ruf/h | Fahndungen/h | Festnahmen/h | Startkapital |
|---|---|---|---|---|---|---|---|
| Überfall | schwarz | 16 297 | 16 297 | 31,2 | 15,61 | 0,18 | – |
| Ware ticken | schwarz | 5 724 | 5 724 | 3,7 | 3,21 | 0,54 | 2 000 DM |
| Telefon-Kurier | schwarz | 1 262 | 1 262 | 5,7 | 0 | 0 | – |
| Schutzgeld (2 Wochen) | schwarz | 255 | 255 | 2,0 | 0,17 | 0 | – |
| Anstellung (Kiosk) | sauber | 98 (Dauer 69 mit Monatsdeckel) | 98 | 0 | 0 | 0 | – |
| Tonnen und Trödel | sauber | 89 | 89 | 0 | 0 | 0 | – |
| Straßenmusik | sauber | **2** | **31** | 0 | 0 | 0 | 30 DM |
| Tagelohn | schwarz | 29 | 29 | 0 | 0 | 0 | – |
| Pfand | sauber | 27 | 27 | 0 | 0 | 0 | – |
| eigener Laden (Café, still) | sauber | 174 ohne Waschen, Waschen 224 | gleich | | | | 29 700 DM, Amortisation 171 h |
| Mietshaus (still) | sauber | 131 | 131 | | | | 451 440 DM, Amortisation 3 456 h |

**Leiter (nachher):** erster Laden 334 h, Wohnung 582 h, Labor 582 h, Mietshaus 752 h (nur sauber bis zur Wohnung 1 012 h). **Prüfungen:** vorher 2/5 (GL1, GL5; Musik knapp positiv), nachher 2/5 – GL1 ✔, GL5 ✔; GL2 ✗ (Telefon schneller als jeder saubere Weg und ohne Risiko), GL3 ✗ (Leiter), GL4 ✗ (Amortisation Laden und Mietshaus).

**Abgestimmt (Wahl, kippbar):** `kleinkram.js` REGELN `zuhoerer_m` 12 → 25 – so weit hört man die Musik (`job_musik` 25 m im selben Kern, `npc.js` hören 25 m); Musik 2 → 31 DM je echte Stunde (mit Platzwechsel nach 20 Liedern), Prüfung `k3-kleinkram` 10/10.

**Nicht abgestimmt, weil REGELN-Zahlen allein nur Unsinn ergäben** (Prüfer Befunde 24–26): Mietshaus (Amortisation = `haus_jahre` × 288 h → ≤ 0,05 Jahresmieten für 13 h); erster Laden (sauber höchstens 69–98 DM/h → Preis ≤ 400 DM für 4 h); Telefon (Risiko ist keine Zahl im Kern). **Gerechnete Varianten zur Entscheidung:** (a) Laden, Wohnung, Mietshaus auch mit Schwarzgeld: Laden 2 h, Wohnung 7,5 h, Labor 10,3 h, Mietshaus 37,8 h; (b) Waschen 2 ×: Wohnung 563 h; (c) Miete wöchentlich: Mietshaus-Amortisation 806 h.

## 8. Lauf 18 (30.11.2026, Auftrag 2026-11-30-0108-ausbau-a): Entscheidung nach Vorschlag und Messung Fassung 4
**Entscheidung E1 (nach Vorschlag, 30.11., kippbar; `wahlen-a.md` Lauf 18):** Variante (d) – so lassen, Immobilien als Langzeitziel, bis Heists (C7) und Jobs am Steuer (A7) in der Messung sind. Kein Sollwert, keine REGELN-Zahl geändert; GL3/GL4 bleiben rot. Begründung nach dem zweiten Prüfer (Lauf 18) berichtigt; weitere Wege (Kredit, Zeitmaß der Miete) für den Projektinhaber.

**Fassung 4 der Messung:** Weg „ware_labor“ (Wohnung der Leiter – billigste arm/einfach, bei gleichem Preis die nächste zum Markt – und Labor vor dem Messen gekauft, Kosten als Startkapital; Tasche aus dem Labor ab 6 Stück, sonst beim Hehler); Leiter ab dem Labor mit dem besseren Weg; Teile GL1:ware_labor:labor (das Labor liefert) und GL1:ware_labor:wohnung (gleiche Wohnung wie die Leiter); gerechnete Varianten (b) „Preise × k nötig“ und (c) „Ertrag × 30“. Gegenproben 10 (neu: Labor stellt nichts her, Kauf mit Schwarzgeld verboten).

| Größe | Lauf 17 | Lauf 18 (Fassung 4) |
|---|---|---|
| Ware (Hehler) | 5 724 DM/h | 5 724 DM/h |
| Ware mit eigenem Labor | – | 6 153 DM/h (Startkapital 137 000 DM) |
| Leiter Laden / Wohnung / Labor | 5,3 / 20,8 / 28,3 h | 5,3 / 20,8 / 28,3 h |
| Leiter Mietshaus | 126,3 h | 119,8 h |
| Amortisation Laden / Mietshaus | 170,9 / 3 456 h | 170,9 / 3 456 h |
| (b) Preise nötig | – | × 0,159 (Laden 4 721, Wohnung 14 305, Labor 7 152, Mietshaus 91 321 DM) |
| (c) Ertrag × 30 | – | Amortisation Laden 5,7 h, Mietshaus 115 h; Mietshaus nach 26,8 h |
| Prüfungen | 3 von 5 | 3 von 5 (GL1, GL2, GL5) |

Belege: `art/karte3/geldleiter-lauf18-voll.txt` (Fassung 4 a mit der Wohnung am Markt: `geldleiter-lauf18-fassung4a.txt`).

## Nachtrag Lauf 19 (30.11.2026, Auftrag 2026-11-30-0558-ausbau-a): Weg „kurier“ (A7a)
- Neuer Weg in der Messung: Kurier vom Kiosk (`kurier.js` Fassung 3) – am nächsten offenen Kiosk annehmen, die 6 Päckchen mit Bezugstempo austragen, höchstens 3 Runden je Spieltag, sonst warten. Klasse sauber. Gegenproben: „GL1 Kurier bringt nichts“, „GL5 Kurier-Lohn aus dem Nichts“.
- Gemessen (`art/karte3/geldleiter-lauf19-voll.txt`): **480 DM je echte Stunde sauber** (21 Runden in 7 Spieltagen, alle 6 Päckchen), bester sauberer Weg; alle übrigen Wege genau wie in Lauf 18. Ergebnis weiter 3 von 5 (GL3/GL4 rot wie entschieden, E1). Die Leiter nur mit sauberem Geld wird kürzer (Laden 62 h statt 334 h, Wohnung 187 h statt 1 012 h); die Leiter mit Schwarzgeld bleibt gleich.
- Bewertung (zum Kippen, Kurzstand Abschnitt 8 E6): Der Kurier bringt in 12 Minuten Arbeit je Spieltag mehr als die Anstellung (Monatsdeckel) – wie im alten Spiel ein guter Einstieg; die Tagesgrenze verhindert, dass er alles andere überflüssig macht.
