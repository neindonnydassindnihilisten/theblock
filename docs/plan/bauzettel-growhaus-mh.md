# Bauzettel K2 – Growhaus nach Weed Firm (Strang M, Fassung 1, 09.12.2026, 20:2x)

Auftrag 2026-12-09-2018-k2 (Lauf M 20:18), Okay „Ja, beide Stränge, 3 Tage“ (Auftrag 2026-12-09-0000-straenge, `strang-lauf.md`). Plan: `mechaniken-plan.md` Abschnitt 4, Zeile K2 – woran fertig: „eine Ernte von Samen bis Verkauf spielbar; Test“.

**K2 geteilt wie K1:** K2a Kern und Handlungen (Node, dieser Lauf), K2b in der Welt (Seite, Sprungpunkte, Welttest, Hauptfassung; nächster Lauf).

## 1. Was gebaut wird (K2a)
- Kern `src/k3/growhaus.js` (`K3.Growhaus3`, Klasse `Growhaus`, Kurzname `Gh`, Stufe `folgen`, ohne Zufall, ohne Seite, Geld nur über `geld.js`):
  - **Töpfe** an den 6 Lagerplätzen der Halle des Kesselhauses; der Ort kommt aus `basis.js` (`Ba.stelle('lager')` mit Ebene) – eine Wahrheit. 2 Töpfe stehen von Anfang an da („Die Anfänge stehen schon im Kesselhaus“).
  - **Einkauf:** Topf mit Erde und Presse im Baumarkt, Wasser (Flaschen) im Getränkehandel und in Lebensmittelläden, Samen beim Hehler (wie Ware: Geld verlässt die Stadt), Plattenspieler im Elektroladen. Nur offene Läden, Abstand wie `ware.js` (Tür oder Mitte, 8 m). Gekaufte Töpfe, Presse und Plattenspieler stehen danach im Kesselhaus.
  - **Säen, gießen, warten, ernten:** säen braucht Samen und einen leeren Topf am Platz; gießen hält jeden bepflanzten Topf am Platz 12 Spielstunden feucht (1 Flasche je Topf); gewachsen wird nur feucht; 24 Spielstunden trocken → verwelkt. Reif nach den feuchten Stunden der Sorte; ernten legt die Ware in die Tasche (`ware.js einlege`), was nicht passt, bleibt reif im Topf.
  - **Plattenspieler:** an/aus an jedem Lagerplatz; läuft er und liegt mindestens ein Tonträger in der Sammlung (`fund.js`), wächst alles 1,25-mal so schnell.
  - **Schoki pressen:** mit Presse am Lagerplatz 2 Stück [Ware 2] → 3 Stück [Ware 3].
  - **Verkaufen und rauchen** über die vorhandenen Kerne: `ware.js ticke` (Kunden auf der Straße), `rausch.js nimm` – kein zweiter Weg.
  - **Aufmerksamkeit** für M3: `auffaellig()` (wachsende Pflanzen, geerntete Stück) und Ereignis `growhaus_ernte`; M3 liest es, K2 tut nichts damit.
  - Zeit aus der Spieluhr (zeitsprungfest: Schlafen 8 h rechnet wie Schritt für Schritt). Zustand als JSON (`zustand_lies`/`zustand_schreibe`, kaputt = nichts geändert), feste Kennungen (`topf_<platz>_<n>`).
- Aktionsschicht `aktionen.js` (MH-M K2): Handlungen am Lagerplatz (säen, gießen, ernten, Musik, pressen) und an Läden (Topf, Presse, Wasser, Plattenspieler, Samen); Zeile „growhaus“ der Lückenliste wird gebaut.
- `gesamt_c.js` (MH-M K2): Growhaus nach der Basis anhängen (Node und Seite gleich).

## 2. Was nicht gebaut wird
Keine Welt (K2b), keine Bilder, kein Garten draußen (K3 Bausystem: Beete, Gewächshaus), keine Growhäuser in Laube/Dachboden/Wohnung (später; labor.js bleibt für Labore in Wohnungen), keine Wirkung der Aufmerksamkeit (M3), keine Kunden-Szene „zusammen rauchen“ (Frage), keine Namen (nur `[Sorte n]`, `[Ware n]`).

## 3. Verbindungsplan
| Womit | Wie | Was nie passieren darf |
|---|---|---|
| basis.js | Ort und Ebene der Lagerplätze (`stelle('lager')`, `drin()`) | Töpfe von der Empore aus bedienbar |
| geld.js | Kauf: `bezahle` in die Kasse des Ladens; Samen: `vernichte` nach auswärts | Geld entsteht oder verschwindet ohne Buchung |
| wirtschaft.js | Läden, Art, Öffnungszeit (`offen`) | Kauf bei geschlossenem Laden |
| ware.js | Hehler-Orte, Tasche (`einlege`, `nimm_heraus`-gleich für Pressen über die Tasche), Sorten | Tasche über die Grenze; Ware aus dem Nichts |
| fund.js | Tonträger-Sammlung (`sammlung.size`) | Musik wirkt ohne Tonträger |
| rausch.js, ware.js ticke | Rauchen und Verkauf der Ernte | eigener Verkaufsweg |
| Ereignisse | `growhaus_ernte` | – |

## 4. Prüfung zuerst (`test/k3-growhaus.cjs`, Ausgangswert ohne Kern)
GH1 Ort (Lagerplätze, Ebene, Anfangstöpfe) · GH2 Einkauf (Kasse, auswärts, offen, Abstand, Geld) · GH3 Säen und gießen · GH4 Wachsen nur feucht, Musik ×1,25 nur mit Tonträger · GH5 Welken · GH6 Ernte → Tasche → Verkauf an einen Läufer und Rauchen (über die Aktionsschicht) · GH7 Zeitsprung = Schritt für Schritt · GH8 Schoki pressen · GH9 Zustand (JSON hin und zurück, kaputt). Soll aus Daten und anderen Kernen bzw. aus Abschnitt 5, nie aus dem Kern (LM14, LM28). Gegenproben `test/k3-growhaus-mutationen.cjs`: jede verfälschte Regel muss rot werden, Vergleichslauf leer (LM25).

## 5. Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar; `wahlen-m.md` W-K2-1…10)
1. Töpfe an den 6 Lagerplätzen der Halle, je Platz 4 (24); 2 Töpfe am ersten Platz von Anfang an.
2. Topf mit Erde 15 DM, Presse 45 DM (Baumarkt); Wasser 1 DM die Flasche, höchstens 12 Flaschen dabei (Getränkemarkt, Getränkehandel, Supermarkt, Kaufhalle, Discounter, Spätkauf); Samen 5 DM beim Hehler; Plattenspieler 120 DM (Elektroladen), einer. Preise A (nur der Baumarkt-Bestand in `preise.json` hat Werkzeug, keine Töpfe).
3. Sorten `[Sorte 1]`–`[Sorte 3]`: 48/72/96 feuchte Spielstunden bis reif, 4/6/9 Stück [Ware 2] (`preise.json` ware.mj 8–15 DM).
4. Gießen: 12 Spielstunden feucht ab jetzt (nicht aufaddiert); 24 Spielstunden trocken → verwelkt; reife Pflanzen welken nicht.
5. Musik ×1,25 nur mit laufendem Plattenspieler und mindestens einem Tonträger (09.12., 00:44 „gefundene Musik läuft … im Kesselhaus (Plattenspieler im Growhaus)“).
6. Ernte in die Tasche, Rest bleibt reif im Topf.
7. Schoki: 2 [Ware 2] → 3 [Ware 3] mit Presse (Wert etwa gleich, 23 → 24 DM Mitte; Design-Frage).
8. Verkauf und Rauchen über ware.js und rausch.js.
9. Aufmerksamkeit nur gezählt (M3).
10. Nicht in Gewahrsam, nicht im Auto; Fahndung hindert das Gärtnern nicht.

## 6. Bilder
Keine (0 von 5 im Bereich K).

## 7. K2b – in der Welt (Lauf M 09.12., 22:17, Auftrag 2026-12-09-2217-k2b)
- **Gebaut:** `tools/karte3/growhaus_schicht.js` (nach der Basis-Schicht, vor der Menü-Schicht; Kern als letztes System), Tafel am Lagerplatz, Auswahl im Menü L (`aktionen_schicht.js` MH-M K2b), Zustand in der Seite (`menue.js`/`menue_schicht.js` MH-M K2b), Sprungpunkte (`welt3.py` MH-M K2b). Wahlen W-K2b-1…6.
- **Prüfung zuerst:** `test/k3-growhaus-welt.cjs` GW0–GW7; Ausgangswert auf 883985d24dec **0 von 8** (`art/karte3/growhaus-welt-ausgangswert.txt`), jetzt **8 von 8** (`growhaus-welt.txt`). Gegenproben `?growhausGegenprobe=` letztes, varianten, tafel, wasser, schritt, seite, laden (`growhaus-welt-gegenproben.txt`).
- **Was unbemerkt falsch sein kann und womit gemessen:** Kern nicht im Schritt der Seite (GW4 Schlafen 8 h = 8/48), Auswahl anders als der Kern erlaubt (GW1, GW3 inkl. volle Flaschen), Tafel zeigt fremde Plätze (GW2 an zwei Plätzen), Zustand geht beim Laden verloren oder Uhr falsch (GW6 inkl. Seite ohne Growhaus).
- **Zweiter Prüfer:** 16 Befunde. Behoben: 1 (Wasser voll), 2 (Sprung bei vollem Platz), 3 (Tafel unter dem Ladeblatt), 4 (Tafel an zwei Plätzen geprüft), 5 (Gegenproben-Beleg), 6 (Uhr und feucht_bis nach dem Laden), 7 (Gegenprobe „laden“), 8 teilweise (Seite ohne Growhaus), 9 (Soll der Wasserauswahl aus der Grenze des Kerns), 10 (Abnahme sucht „8 von 8“), 13 (toter Code), 14 (Texte Wasser), 16 (rohe Kennungen auf der Tafel). Offen: 11 (Laden über die Probe A11 `#laden` beim Start: Basis und Growhaus bleiben frisch – Muster aus K1b, braucht eine Hülle vor dem Start der Probe), 12 (Seite wird über Zeit und Ort gesucht statt über die Nummer – Muster aus K1b), 15 (Baumarkt-Sprung stellt die Uhr nicht).

## Quellen
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Zeile K2, Abschnitte 4a, 4b, 5 (Stand 09.12., Datei-Stand im Quellen-Check)
- `docs/plan/geplant-nicht-im-plan.md` Abschnitt 1 (Growhaus, Schoki, Einrichten: „Pflanztisch ist die Farm“), Abschnitt 9 (09.12. 00:44 Tonträger, Plattenspieler im Growhaus) (Stand 09.12.)
- `docs/plan/immobilien.md` Abschnitte 1 („Die Anfänge stehen schon im Kesselhaus; was fehlt, kommt aus dem Baumarkt“), 3 („Pflanztische und Lampen sind die Farm“), 4 (Growhaus-Orte) (Stand 11.11./17.11.)
- `docs/plan/entscheidungen.md` Abschnitt „Immobilien und Geld“ (Growhaus zuerst, Vorbild Weed Firm 1 und 2: gekauftes Wasser, Sorten, Plattenspieler, Kunden) – nur dieser Abschnitt gelesen, darum nicht in der Leseliste (LM36)
- `docs/plan/mehrspieler.md` (10 Regeln) (Stand 11.11.)
- `docs/plan/strang-lauf.md`, `docs/plan/pruefer-vorlage.md` (Stand 09.12.)
- Weed Firm (Quelle in `entscheidungen.md`): levelwinner.com, Tipps zu Weed Firm Replanted

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 20:2x)
- Kesselhaus hat 6 Stellflächen `lager_1`–`lager_6` auf Ebene 0 (Halle) – gezählt aus `D.innen` der Hauptfassung 883985d24dec: ja (11 Stellflächen, 6 lager, Ebenen y 3,699 / 9,699).
- Es gibt einen Baumarkt (`L001`, Öffnung werktags 7–18 Uhr), 6 Elektroläden, Getränke- und Lebensmittelläden (getraenkemarkt 1, getraenke 4, supermarkt 18, kaufhalle 1, discounter 2, spaeti 5) – gezählt aus `D.k3w.laeden`.
- Hehler-Läden aus `ware.js` (pfandhaus 1, spielhalle 1, wettbuero 1, hafenkneipe 2) – gezählt.
- `ware.js` Sorte w2 = preise.json ware.mj (8–15), w3 = schoki (6–10) – Reihenfolge der Datei geprüft.
- `fund.js` hat `sammlung` (Set der Tonträger) – in `statistik.js` gelesen; in der Node-Welt anfangs 0.
- In der Node-Welt entstehen Läufer erst an Gehwegen (an der Startstelle 26 nach 300 Schritten; am Nullpunkt 0) – gemessen; der Verkauf in GH6 läuft darum dort.
