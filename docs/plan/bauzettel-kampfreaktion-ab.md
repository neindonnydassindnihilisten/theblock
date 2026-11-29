# Bauzettel Reaktionen auf Kampf – Leute, Zeugen, Polizei (Ausbau-Lauf C 4, 29.11.2026) – Paket C4

Auftrag (wird beim Start eingetragen; bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Kampf: Regeln und Zahlen ganz – Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, **Reaktionen von Leuten und Polizei**“; Paket „C4 Reaktionen auf Kampf (Leute, Zeugen, Polizei schießt zurück, Stufen)“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein kleiner Brückenkern `src/k3/kampfreaktion.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach Nahkampf und Schuss, eigener Zufallsstrang `kampfreaktion`). Er erfindet keine neue Wahrnehmung, keine neuen Zeugen und keine neue Fahndung: Er hört die Ereignisse von C2/C3 und meldet daraus **Taten**, die NPC I (Wahrnehmen, Fliehen, Gaffen, Melden, Panik) und Polizei I (Zeugen, Punkte, Stufen, Einsatz) schon können. Dazu schießt die Polizei ab Stufe 2 zurück. Abhängigkeiten nur als Übergabe (F68): Polizei I `P` (Einheiten, Lage, Fahndung, Wände), Leben `L`, Rückrufe `im_auto()`.
1. **Drei neue Tat-Arten** in NPC I (`ARTEN`, Block AUSBAU-C) und Polizei I (`REGELN.schwere`, Block AUSBAU-C):
   - `koerperverletzung` – jemand wird geschlagen oder gestochen: hören 15 m, sehen 30 m, Schwere 2, Klasse Verbrechen (wie `raub_passant`); Polizei-Punkte 1.
   - `schuesse` – es wird geschossen: hören 150 m, sehen 60 m, Schwere 3, Klasse Verbrechen (Hörweite wie `gefahr` – „Platzhalter für Schuss und Explosion“); Polizei-Punkte 3.
   - `toetung` – jemand wird erschossen: hören 0 (der Schuss ist schon gehört), sehen 40 m, Schwere 3, Klasse Verbrechen; Polizei-Punkte 6.
   Das Opfer selbst ist nie Zeuge (`daten.opfer`, wie beim Raub).
2. **Zusammenfassen statt jeden Schlag melden:** Aus `nahkampf_treffer` wird eine `koerperverletzung` je Opfer, danach für dasselbe Opfer erst wieder nach 60 echten Sekunden ohne Treffer; aus `schuss` ein `schuesse` je Salve (erst wieder nach 10 echten Sekunden ohne Schuss); aus `person_tot` je Toten eine `toetung`. Ort: am Opfer (Körperverletzung, Tötung) bzw. am Spieler (Schüsse). Auslöser „spieler“. Ereignisse ohne Ursache gibt es nicht.
3. **Leute und Zeugen** reagieren mit NPC I wie auf jedes Verbrechen (Angst, Jähzorn, Gesetzestreue; fliehen, gaffen, melden, sich einmischen; Panik ab Schwere 2); Zeugen gehen zur Telefonzelle oder Wache (Polizei I). Wer eingeschüchtert oder bestochen ist, schweigt (NPC II, wie bisher).
4. **Stufen:** Polizei I zählt Punkte nur für gemeldete Taten (Zeuge oder Einheit sieht es, dann doppelt) und setzt die Stufen (1 / 6 / 12 Punkte) wie bisher.
5. **Polizei schießt zurück** (Platzhalter, ohne Aussteigen): ab Fahndungsstufe 2 schießt jede Einheit im Einsatz (Zustände `einsatz`, `sucht`, `steht`, `zugriff`), die den Spieler bis 30 m ohne Wand vor sich hat – Streife alle 1,5 echte Sekunden, Treffer mit Wahrscheinlichkeit 0,4, 15 Punkte; Sondereinheit (SEK) alle 1,0 s, 0,6, 25 Punkte. Schaden nur über `leben.js` `schaden(n, 'schuss', { von: 'polizei' })`. Nicht auf einen gesperrten Spieler (Krankenhaus, Gewahrsam, drinnen, Fahrgast, in jeder Runde) und nicht ins Auto. Jeder Schuss meldet `polizei_schuss` (für Leute und spätere Pakete; Reichweite 150 m).
6. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Reaktionen (Probe)“ (letzte Taten, Zeugen unterwegs, Stufe, schießende Einheiten), Knöpfe (Fahndung auf Stufe 2 setzen, Einheit herholen), Sprungpunkte „Test: Reaktionen – …“.

## 2. Was nicht gebaut wird
Polizisten zu Fuß als eigene Figuren, Aussteigen, Deckung, Treffer an Autos und Scheiben, Schüsse ins Auto (Frage an den Projektinhaber); Leute mit Waffen, die zurückschießen (C5 Crews); eigene Rettungswagen; Zeitungsberichte; neue Reaktionen in NPC I (nur neue Arten in der Tabelle); Änderungen an Polizei II (Zugriff, Festnahme, Kaution bleiben). Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Nahkampf, Schuss | Ereignisse `nahkampf_treffer`, `schuss`, `person_tot` | eine Tat ohne Ursache; jeder Schlag eine eigene Tat (Stufe 3 nach einem Faustkampf); eine Tötung ohne Toten | R1 |
| NPC I (`npc.js`) | neue `ARTEN` (Block AUSBAU-C), Wahrnehmung und Reaktionen wie bisher | Opfer als Zeuge; Reaktion auf etwas hinter der Wand oder zu weit; NPC I ändert sich, solange nicht gekämpft wird | R2, R6 |
| Polizei I (`polizei.js`) | neue Schwere (Block AUSBAU-C); `einheiten`, `lage(u)`, `fahndung.stufe`, `frei()` | Fahndung ohne Meldung; Schuss unter Stufe 2; Schuss durch eine Wand oder auf über 30 m; Polizei I ändert sich ohne Kampf | R3, R4, R6 |
| Leben (`leben.js`) | `schaden(n, 'schuss')`, `gesperrt()` | Schaden im Krankenhaus, in Gewahrsam, drinnen, als Fahrgast, im Auto; Leben neben dem Kern | R4 |
| NPC II | Schweigen (wie bisher) | wer bestochen ist, meldet doch | R2 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Körperverletzung: hören / sehen / Schwere / Punkte | 15 m / 30 m / 2 / 1 | wie `raub_passant` (`npc.js`); Punkte: GTA 3 „schlagen 5“ ist die kleinste Tat (`re3-studie.md` 8) – bei uns die kleinste Schwere 1 (**A**) |
| Schüsse: hören / sehen / Schwere / Punkte | 150 m / 60 m / 3 / 3 | Hörweite und Sicht wie `gefahr` (`npc.js`: „Platzhalter für Schuss und Explosion“); Punkte: GTA 3 „auf jemanden schießen 30“ = sechsmal „schlagen“ – bei uns die Schwere des Ladenüberfalls (**A**) |
| Tötung: hören / sehen / Schwere / Punkte | 0 / 40 m / 3 / 6 | sehen wie `ueberfall_laden`; 6 Punkte = gleich Stufe 2 (**A**: töten wiegt schwerer als jede andere Tat) |
| Zusammenfassen | Körperverletzung je Opfer, wieder nach 60 echten s; Schüsse je Salve, wieder nach 10 echten s | **A** |
| Polizei schießt | ab Stufe 2; bis 30 m, ohne Wand; Streife 1,5 s / 0,4 / 15; SEK 1,0 s / 0,6 / 25 | „Stufe 1: Schlagstock und Festnahme, ab Stufe 2 Pistole“ (`re3-studie.md` 8); 30 m = Reichweite der Pistole (GTA 3); Takt, Trefferchance, Schaden **A** (Pistole 25 der Spielerwaffe, Polizei schwächer, damit man fliehen kann – „Flucht vom Tatort ist möglich“, `erfahrungen.md` 5) |
| Ereignis `polizei_schuss` | 150 m, 60 Spielsekunden | wie `schuss` (C3) |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 5 und 6; „Ja, Claude entscheidet“, kippbar): „Polizei nur mit Zeugen oder wenn ein Polizist es selbst sieht“ (entschieden 11.11.) – bleibt, so gebaut · „Polizei rückt verzögert aus, Flucht vom Tatort möglich“ [W] – bleibt (Polizei I unverändert; Polizei schießt schwächer als der Spieler) · „Gangmitglieder hauen ab, wenn Bullen kommen; höchstens 4 greifen gleichzeitig an“ [W] – C5 · „Szenen am Straßenrand: Prügelei …“ – C6.

## 5. Prüfung zuerst (`test/k3-kampfreaktion.cjs`, vor dem Kern; Ausgangswert `art/karte3/kampfreaktion-ausgangswert.txt`)
Sollwerte in `SOLL` (F66), Gegenproben als Mutationen in `test/k3-kampfreaktion-mutationen.cjs` (Kern und die Blöcke AUSBAU-C in `npc.js` und `polizei.js`). Welt wie die Probe (`gesamt.js` `baue`, Objekt D der Gamedesign-Probe, F58) mit Leben, Nahkampf, Schuss und Kampfreaktion über ihre `verknuepfe()`; jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6).
| Prüfung | Was |
|---|---|
| R1 Taten aus dem Kampf | eine Körperverletzung je Opfer (13 Faustschläge = 1 Tat), wieder genau nach 60 s Pause; Schüsse je Salve, wieder nach 10 s; Tötung je Toten; Ort, Auslöser, Opfer Feld für Feld; ohne Kampf keine Tat |
| R2 Leute und Zeugen | ein Zeuge in 10 m sieht die Körperverletzung und reagiert (fliehen, gaffen, melden); das Opfer ist kein Zeuge; hinter der Wand nur hören; Schüsse hört man bis 150 m; wer bestochen ist, meldet nicht |
| R3 Polizei und Stufen | ohne Meldung keine Fahndung; gemeldet: Punkte 1 / 3 / 6 je Art; Einheit sieht es: doppelt; Stufe nach Punkten |
| R4 Polizei schießt | nur ab Stufe 2; 30 m genau und beidseitig; Wand; Takt mit Ober- und Untergrenze; Trefferanteil 0,4 / 0,6 über viele; Schaden 15 / 25 über Leben; gesperrt (jede Runde) und im Auto nicht; Ereignis |
| R5 Langlauf | Kampf am Markt mit Faust und Pistole: Zeugen melden, Stufe steigt, Polizei kommt und schießt, Tod und Krankenhaus; Selbstprüfungen aller Kerne, Geld-Bilanz |
| R6 Gleichlauf und Zustand | alle Systeme mit und ohne Kampfreaktion gleich, solange nicht gekämpft wird; jedes Feld im Zustand; Prüfungen von NPC I und Polizei I grün mit den neuen Arten |

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C4, „Reaktionen von Leuten und Polizei“ | – |
| `re3-studie.md` 7.2, 8 | Fassung 2, 11.11. | Punkte je Tat (Reihenfolge), „eine Tat zählt erst, wenn sie gemeldet ist“, „ab Stufe 2 Pistole“ | keine Punkte-Zahlen, sondern unsere Schwere 1–6 |
| `erfahrungen.md` 5, 6 | Fassung 1, 13.11. | Polizei nur mit Zeugen, Flucht möglich | – |
| `verbindungen.md` 2, 3 | Fassung 3 | Ereignisse als ein Kanal, Reaktion nur auf Wahrgenommenes, nichts hängt für immer | – |
| `bauzettel-npc-gd.md`, `bauzettel-polizei-gd.md` (Kerne `npc.js`, `polizei.js`) | 25./26.11. | Arten, Gewichte, Zeugen, Melder, Stufen, Einheiten | nur neue Zeilen in den Tabellen |
| `bauzettel-nahkampf-ab.md`, `bauzettel-schusswaffen-ab.md` | Fassung 2, 29.11. | Ereignisse der Kämpfe | – |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| NPC I hört alle Arten aus `ARTEN` (Liste beim Verbinden) und macht aus Verbrechen Zeugen und `zeuge_will_melden` | `src/k3/npc.js` `verbinde`, `verarbeite` | ja – deshalb stehen die neuen Arten in der Tabelle, nicht im Brückenkern |
| Polizei I hört `zeuge_will_melden` und alle Verbrechen aus den Arten, die Schwere kommt aus `REGELN.schwere` (sonst 1) | `src/k3/polizei.js` `verbinde`, `tat` | ja |
| Spur A hat `ARTEN` am Ende der Tabelle ergänzt (Block AUSBAU-A) | `git diff origin/claude/ausbau-geld -- src/k3/npc.js` | ja – der Block AUSBAU-C steht deshalb am Anfang der Tabelle, damit das Zusammenführen ohne Konflikt geht |
| Einheiten haben eine Lage auf dem Spurnetz und Zustände `streife`, `einsatz`, `sucht`, `steht`, `zugriff`, `aus` | `src/k3/polizei.js` (`lage`, `einsatz`), `src/k3/polizei2.js` (`zugriff`) | ja |
