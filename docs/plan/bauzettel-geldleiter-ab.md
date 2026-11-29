# Bauzettel A12 – Geld-Leiter abstimmen (Spur A „Geld und Aufstieg“, Lauf 15, 29.11.2026, 13:50)

Auftrag 2026-11-29-1248-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. **Okay:** Projektinhaber 29.11.2026, 12:3x, Frage „Was soll A ab etwa 16 Uhr machen, wenn A7 fertig ist?“, Auswahl „Geld-Leiter abstimmen (Vorschlag)“ – „Alle Wege zu Geld und Ruf in einem Langlauf messen (Jobs, Kleinkram, Ware, Mieten, Überfälle) und nach den Messwerten feinabstimmen.“ Vorgezogen vor A7, weil Spur B noch läuft (B1f). Wahl in `wahlen-a.md` (Lauf 15). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Kein neuer Kern. Eine Messung `test/k3-geldleiter.cjs` in der Gesamtwelt (`gesamt.js baue`, alle Kerne der Spur, Daten der Probe) mit einem **Spieler-Ablauf je Weg** (er geht hin, wartet, handelt nur über die Schnittstellen der Kerne) und einer **Sollwert-Tabelle**. Danach Feinabstimmung **nur über REGELN-Zahlen der Kerne** (markiert AUSBAU-A), dann Prüfungen und Gegenproben jedes geänderten Kerns neu; Prüfer nicht lockern.

**Wege** (Klasse sauber/schwarz nach dem Geld, das ankommt): Anstellung (Kiosk), Tagelohn, Pfand, Straßenmusik, Tonnen und Trödel, Telefon-Kurier, Ware ticken (Einkauf beim Hehler), Ladenüberfall, Schutzgeld; still: Mietshaus, eigener Laden (mit Waschen), Labor (aus Ausstoß und gemessenem Ticken). Jobs am Steuer (A7) kommen nach dem Zusammenführen mit Spur B dazu.

**Gemessen je Weg:** D-Mark je echte Spielstunde (1 echte Stunde = 30 Spielstunden = 1,25 Spieltage), davon sauber und schwarz; Ruf je Stunde; Risiko (Fahndungen, Festnahmen je Stunde); Startkapital. **Leiter:** Zeit bis zum ersten eigenen Laden, zur ersten Wohnung, zum ersten Labor, zum Mietshaus – aus den gemessenen Raten (nur sauber, und mit Waschen über den eigenen Laden).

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
| S1 sauber sicherer | jeder saubere Weg 0 Fahndungen; mindestens ein schwarzer Weg mit Risiko > 0 | Auftrag A12 |
| S2 Leiter erreichbar | erster eigener Laden ≤ 4 h, erste Wohnung ≤ 8 h, Labor ≤ 10 h, Mietshaus ≤ 20 h (echte Stunden, beste Mischung mit Waschen) | GTA Vice City: Hauptgeschichte 19 h im Mittel (HowLongToBeat über TheGamer); alle Geschäfte zusammen 400 000 $, Safehouses 1 000–14 000 $, Geschäfte 10 000–120 000 $ (gtabase) – die Leiter liegt in der ersten Hälfte der Geschichte |
| S2 nicht geschenkt | Mietshaus ≥ 2 h | A (sonst ist die Leiter keine) |
| S3 kein Weg macht alle anderen überflüssig | kein Weg ist in Rate, Risiko und Startkapital zugleich mindestens so gut wie jeder andere; der schnellste Weg höchstens 4 × so schnell wie der zweitschnellste | Auftrag A12; 4 × (A): in Vice City bringt das teuerste Geschäft 10 000 $, das günstigste 1 500–2 000 $ am Tag |
| S3 still lohnt sich | Amortisation von Mietshaus und eigenem Laden 2–30 echte Stunden | Vice City: Preis ÷ Tagesertrag 5–33 Spieltage (gtabase); ein Spieltag dort 24 echte Minuten (Wissen, nicht nachgelesen) → 2–13 h |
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

## Annahmen (vor dem Bau an den Daten geprüft)
1. **Wohnung, Mietshaus und Betrieb kosten nur sauberes Geld** – gelesen: `immobilien.js _kauf` (nur sauber), `betriebe.js kaufen` (nur sauber); Labor `vernichte … schwarz_zuerst` (jedes Geld).
2. **Die günstigste Wohnung kostet 90 000 DM**, die teuerste 468 000 DM (21 Wohnungen, `immobilien-daten.json`, gezählt 29.11.).
3. **Der einzige Weg von schwarz zu sauber ist die Kasse eines eigenen Betriebs** (`geld.js wasche`, `betriebe.js tagesrunde`: höchstens die Hälfte des Vortagsumsatzes, 15 % Steuer).
4. **Bezugstempo 4 m/s × Umweg 1,32** wie `test/k3-telefon.cjs` (Langlauf) – zu Fuß rennend, wie in GTA.
