# Bauzettel Reaktionen auf Kampf – Leute, Zeugen, Polizei (Ausbau-Lauf C 4, 29.11.2026) – Paket C4, Fassung 2

Fassung 2 (29.11.2026, nach dem zweiten Prüfer): Abschnitte 1, 4 und 5 neu gefasst, Abschnitt 6 neu. Was sich gegenüber Fassung 1 geändert hat, steht in Abschnitt 6.

Auftrag 2026-11-29-1203-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Kampf: Regeln und Zahlen ganz – Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, **Reaktionen von Leuten und Polizei**“; Paket „C4 Reaktionen auf Kampf (Leute, Zeugen, Polizei schießt zurück, Stufen)“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein kleiner Brückenkern `src/k3/kampfreaktion.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach Nahkampf und Schuss, eigener Zufallsstrang `kampfreaktion`). Er erfindet keine neue Wahrnehmung, keine neuen Zeugen und keine neue Fahndung: Er hört die Ereignisse von C2/C3 und meldet daraus **Taten**, die NPC I (Wahrnehmen, Fliehen, Gaffen, Melden, Panik) und Polizei I (Zeugen, Punkte, Stufen, Einsatz) schon können. Dazu schießt die Polizei ab Stufe 2 zurück. Abhängigkeiten nur als Übergabe (F68): Polizei I `P` (Einheiten, Lage, Fahndung, Wände), Leben `L`, Rückrufe `im_auto()`.
1. **Drei neue Tat-Arten** in NPC I (`ARTEN`, Block AUSBAU-C) und Polizei I (`REGELN.schwere`, Block AUSBAU-C):
   - `koerperverletzung` – jemand wird geschlagen oder gestochen: hören 15 m, sehen 30 m, Schwere 2, Klasse Verbrechen (wie `raub_passant`); Polizei-Punkte 1.
   - `schuesse` – es wird geschossen: hören 150 m, sehen 60 m, Schwere 3, Klasse Verbrechen (Hörweite wie `gefahr` – „Platzhalter für Schuss und Explosion“); Polizei-Punkte 2.
   - `toetung` – jemand wird erschossen: hören 0 (der Schuss ist schon gehört), sehen 40 m, Schwere 3, Klasse Verbrechen; Polizei-Punkte 3.
   - `polizei_schuss` (nur NPC I): die Polizei schießt – hören 150 m, sehen 60 m, Schwere 3, Klasse **Gefahr** (Leute fliehen, keiner meldet).
   Das Opfer selbst ist nie Zeuge (`daten.opfer`, wie beim Raub), auch nicht das Ziel der Schüsse. Wer am Boden liegt (umgehauen, schwer verletzt, tot), meldet nichts (Hülle um `schweigt` von NPC I, vor NPC II).
   Dieselben drei Arten sind in NPC II Taten des Spielers (`taeter_spieler`, Schwere 2 / 3 / 3, Block AUSBAU-C in `npc2.js`): Zeugen merken sie sich, Gerücht und Bestechung wie bei jeder Tat.
2. **Zusammenfassen statt jeden Schlag melden:** Aus `nahkampf_treffer` wird eine `koerperverletzung` je Opfer, für dasselbe Opfer höchstens alle 20 echten Sekunden wieder (eine lange Prügelei wird so neu gemeldet, Nachzügler sehen sie); aus `schuss` ein `schuesse` je Salve – neu nach 10 echten Sekunden ohne Schuss, während einer Schießerei alle 20 s und wenn der Schütze mehr als 30 m vom zuletzt gemeldeten Ort ist; aus `person_tot` je Toten eine `toetung`. Ort: am Opfer (Körperverletzung, Tötung) bzw. am Spieler (Schüsse). Auslöser „spieler“, Reichweite 0 (die Hör- und Sichtweite kommt aus der Tabelle von NPC I). Eine Tat zählt nur, wenn die Welt die Meldung annimmt (Grenze je Spielminute). Ereignisse ohne Ursache gibt es nicht.
3. **Leute und Zeugen** reagieren mit NPC I wie auf jedes Verbrechen (Angst, Jähzorn, Gesetzestreue; fliehen, gaffen, melden, sich einmischen; Panik ab Schwere 2); zu Schüssen und Tötungen geht keiner hin – wer sich einmischen will, flieht stattdessen; Zeugen gehen zur Telefonzelle oder Wache (Polizei I). Wer eingeschüchtert oder bestochen ist, schweigt (NPC II, wie bisher).
4. **Stufen:** Polizei I zählt Punkte nur für gemeldete Taten (Zeuge oder Einheit sieht es, dann doppelt) und setzt die Stufen (1 / 6 / 12 Punkte) wie bisher.
5. **Polizei schießt zurück** (Platzhalter, ohne Aussteigen): ab Fahndungsstufe 2 und nur, wenn eine Einheit dich in den letzten 60 Spielsekunden gesehen und erkannt hat (Polizei I `fahndung.gesehen_t`), schießen die **zwei nächsten** Einheiten im Einsatz (Zustände `einsatz`, `sucht`, `steht`, `zugriff`), die den Spieler bis 30 m ohne Wand vor sich haben; jede zielt erst einen Takt lang – Streife (und Sperre) alle 1,5 echte Sekunden, Treffer mit Wahrscheinlichkeit 0,4, 15 Punkte; Sondereinheit (SEK) alle 1,0 s, 0,5, 20 Punkte. Die Trefferchance hängt nicht vom Abstand ab. Schaden nur über `leben.js` `schaden(n, 'schuss', { von: 'polizei' })`. Nicht auf einen gesperrten Spieler (Krankenhaus, Gewahrsam, drinnen, Fahrgast, in jeder Runde) und nicht ins Auto. Jeder Schuss meldet `polizei_schuss` am Ort der Einheit (Reichweite 150 m, für Leute eine Gefahr).
6. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Reaktionen (Probe)“ (letzte Taten, Zeugen unterwegs, Stufe, schießende Einheiten), Knöpfe (Fahndung auf Stufe 2 setzen, Einheit herholen), Sprungpunkte „Test: Reaktionen – …“.

## 2. Was nicht gebaut wird
Polizisten zu Fuß als eigene Figuren, Aussteigen, Mündungsfeuer, Ton, Deckung, Treffer an Autos und Scheiben, Schüsse ins Auto (Frage an den Projektinhaber); Leute mit Waffen, die zurückschießen (C5 Crews); eigene Rettungswagen; Zeitungsberichte; neue Reaktionen in NPC I (nur neue Arten in der Tabelle); Änderungen an Polizei II (Zugriff, Festnahme, Kaution bleiben). Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Nahkampf, Schuss | Ereignisse `nahkampf_treffer`, `schuss`, `person_tot` | eine Tat ohne Ursache; jeder Schlag eine eigene Tat (Stufe 3 nach einem Faustkampf); eine Tötung ohne Toten | R1 |
| NPC I (`npc.js`) | neue `ARTEN` (Block AUSBAU-C), Wahrnehmung und Reaktionen wie bisher | Opfer als Zeuge; Reaktion auf etwas hinter der Wand oder zu weit; NPC I ändert sich, solange nicht gekämpft wird | R2, R6 |
| Polizei I (`polizei.js`) | neue Schwere (Block AUSBAU-C); `einheiten`, `lage(u)`, `fahndung.stufe`, `fahndung.gesehen_t`, `frei()` | Fahndung ohne Meldung; Schuss unter Stufe 2; Schuss durch eine Wand oder auf über 30 m; Polizei I ändert sich ohne Kampf | R3, R4, R6 |
| Leben (`leben.js`) | `schaden(n, 'schuss')`, `gesperrt()` | Schaden im Krankenhaus, in Gewahrsam, drinnen, als Fahrgast, im Auto; Leben neben dem Kern | R4 |
| NPC II (`npc2.js`) | Schweigen (wie bisher); die drei Arten als Taten des Spielers (Block AUSBAU-C) | wer bestochen ist, meldet doch; Liegende melden | R2, R6, R7 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Körperverletzung: hören / sehen / Schwere / Punkte | 15 m / 30 m / 2 / 1 | wie `raub_passant` (`npc.js`); Punkte: GTA 3 „schlagen 5“ ist die kleinste Tat (`re3-studie.md` 8) – bei uns die kleinste Schwere 1 (**A**) |
| Schüsse: hören / sehen / Schwere / Punkte | 150 m / 60 m / 3 / 2 | Hörweite und Sicht wie `gefahr` (`npc.js`: „Platzhalter für Schuss und Explosion“); Punkte 2: zwei gemeldete Schießereien = Stufe 2 (**A**, Fassung 2; Fassung 1 hatte 3) |
| Tötung: hören / sehen / Schwere / Punkte | 0 / 40 m / 3 / 3 | sehen wie `ueberfall_laden`; Punkte 3 = die höchste Schwere in Polizei I, gesehen doppelt (6 = Stufe 2) (**A**, Fassung 2; Fassung 1 hatte 6 = Stufe 2 schon nach einer Meldung) |
| Polizeischuss in NPC I | 150 m / 60 m / 3 / Gefahr | wie `gefahr` (**A**) |
| NPC II: Schwere der drei Taten | 2 / 3 / 3 | dieselbe Schwere wie in NPC I |
| Zusammenfassen | Körperverletzung je Opfer höchstens alle 20 echten s; Schüsse je Salve (neu nach 10 s Pause), in der Schießerei alle 20 s und bei mehr als 30 m Ortswechsel | **A** (Fassung 2; Fassung 1: 60 s und nur nach Pausen) |
| Polizei schießt | ab Stufe 2 und erkannt in den letzten 60 Spielsekunden; die zwei nächsten Einheiten; bis 30 m, ohne Wand; erst einen Takt zielen; Streife und Sperre 1,5 s / 0,4 / 15; SEK 1,0 s / 0,5 / 20 | „Stufe 1: Schlagstock und Festnahme, ab Stufe 2 Pistole“ (`re3-studie.md` 8); 30 m = Reichweite der Pistole (GTA 3); Takt, Trefferchance, Schaden, zwei zugleich, 60 s **A** (Pistole 25 der Spielerwaffe, Polizei schwächer, damit man fliehen kann – „Flucht vom Tatort ist möglich“, `erfahrungen.md` 5; Fassung 2: SEK 0,5 / 20 statt 0,6 / 25 und höchstens zwei zugleich, sonst ist man an Stufe 3 in Sekunden tot) |
| Ereignis `polizei_schuss` | 150 m, 60 Spielsekunden | wie `schuss` (C3) |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 5 und 6; „Ja, Claude entscheidet“, kippbar): „Polizei nur mit Zeugen oder wenn ein Polizist es selbst sieht“ (entschieden 11.11.) – bleibt, so gebaut · „Polizei rückt verzögert aus, Flucht vom Tatort möglich“ [W] – bleibt (Polizei I unverändert; Polizei schießt schwächer als der Spieler) · „Gangmitglieder hauen ab, wenn Bullen kommen; höchstens 4 greifen gleichzeitig an“ [W] – C5 · „Szenen am Straßenrand: Prügelei …“ – C6.

## 5. Prüfung zuerst (`test/k3-kampfreaktion.cjs`, vor dem Kern; Ausgangswert `art/karte3/kampfreaktion-ausgangswert.txt`)
Sollwerte in `SOLL` (F66), Gegenproben als Mutationen in `test/k3-kampfreaktion-mutationen.cjs` (Kern und die Blöcke AUSBAU-C in `npc.js`, `polizei.js` und `npc2.js`; 151 Zeilen, jede Zahl beidseitig). Welt wie die Probe (`gesamt.js` `baue`, Objekt D der Gamedesign-Probe, F58) mit Leben, Nahkampf, Schuss und Kampfreaktion über ihre `verknuepfe()`; jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6).
| Prüfung | Was |
|---|---|
| R1 Taten aus dem Kampf | eine Körperverletzung je Opfer (13 Faustschläge = 1 Tat), wieder genau nach 20 s; Schüsse je Salve, wieder nach 10 s; Tötung je Toten; Ort, Auslöser, Opfer Feld für Feld; ohne Kampf keine Tat |
| R2 Leute und Zeugen | ein Zeuge in 10 m sieht die Körperverletzung und reagiert (fliehen, gaffen, melden); das Opfer ist kein Zeuge; hinter der Wand nur hören; Schüsse hört man bis 150 m; wer bestochen ist, meldet nicht |
| R3 Polizei und Stufen | ohne Meldung keine Fahndung; gemeldet: Punkte 1 / 2 / 3 je Art; Einheit sieht es: doppelt; Stufe nach Punkten |
| R4 Polizei schießt | nur ab Stufe 2; 30 m genau und beidseitig; Wand; Takt mit Ober- und Untergrenze; Trefferanteil 0,4 / 0,5 über viele; Schaden 15 / 20 über Leben; gesperrt (jede Runde) und im Auto nicht; Ereignis |
| R5 Langlauf | Kampf am Markt mit Faust und Pistole: Zeugen melden, Stufe steigt, Polizei kommt und schießt, Tod und Krankenhaus; Selbstprüfungen aller Kerne, Geld-Bilanz |
| R6 Gleichlauf und Zustand | alle Systeme mit und ohne Kampfreaktion gleich, solange nicht gekämpft wird; jedes Feld im Zustand; Tabellen von NPC I, Polizei I und NPC II gegen den Stand f9005ac plus die neuen Zeilen; Kerne unverändert, `npc.js`, `polizei.js`, `npc2.js` nur mit Block AUSBAU-C |
| R7 Befunde des zweiten Prüfers | je Befund ein Fall (Abschnitt 6) |

## 6. Zweiter Prüfer (Lauf 4, 29.11.2026) – Befunde und was daraus wurde
Eigener Agent nach `pruefer-vorlage.md` gegen Fassung 1; Befunde zum Spiel und 25 eigene Fehlervarianten des Kerns und der Blöcke: **20 von 21 ladbaren grün** (nur v16 „Takt je Art statt je Einheit“ erkannt; v21–v24 luden nicht). Jeder Befund ist behoben und in R7 geprüft oder hier als offen benannt. Die Nummern stehen, wo sie in der Prüfung (R7) vermerkt sind; „weiterer Befund“: Nummer nicht mehr nachweisbar (der Bericht lag nur im Lauf vor).
| Befund | Was daraus wurde |
|---|---|
| 1, 9 – das Ziel der Schüsse wird Zeuge gegen den Schützen; wer umgehauen am Boden liegt oder tot ist, meldet | `schuesse` trägt das Ziel als `opfer`; Hülle um `schweigt` von NPC I: wer liegt, meldet nicht (vor NPC II, das weiter schweigen lässt) |
| 2 – die Polizei schießt auf dich, sobald die Stufe steht, auch wenn sie dich nie gesehen hat | schießt nur, wenn eine Einheit dich in den letzten 60 Spielsekunden erkannt hat (`fahndung.gesehen_t`; genau 60 s ja, 61 nein); der letzte bekannte Ort zählt nicht, nur wo du bist (v11) |
| 3 – Jähzornige laufen zu einer Schießerei hin | zu Schüssen und Tötungen geht keiner hin: wer sich einmischen will, flieht (Vorbild `re3-studie.md` 7.2) |
| 4 – lange Schießerei oder Prügelei wird nur einmal gemeldet; wer später kommt, sieht nichts | alle 20 s neu, Schüsse auch nach mehr als 30 m Ortswechsel |
| 5 – Polizeischüsse sind für die Leute nichts | `polizei_schuss` als Gefahr in NPC I (fliehen, keine Zeugen) |
| weiterer Befund – Punkte zu hoch: eine gemeldete Tötung ist sofort Stufe 2, gesehen Stufe 3 | Punkte 1 / 2 / 3 (Abschnitt 4) |
| 7 – alle Einheiten schießen zugleich, an Stufe 3 ist man in Sekunden tot | höchstens die zwei nächsten zugleich |
| weiterer Befund – SEK zu stark | SEK 0,5 / 20 statt 0,6 / 25 |
| weiterer Befund – NPC II kennt die neuen Taten nicht (kein Gerücht, keine Bestechung danach) | Block AUSBAU-C in `npc2.js` (`taeter_spieler`, Schwere) |
| 13 – eine von der Welt abgelehnte Meldung (Grenze je Spielminute) wird trotzdem gezählt | `tat()` zählt nur angenommene Meldungen |
| Varianten v4, v5 – Sperren | schießen wie Streifen (**A**) |
| v6, v12, v13, v18, v19 – Trefferchance über Abstand, Wand nah, diagonal, SEK-Reichweite und Wand | je ein Fall in R7 |
| v9 – nach dem Aussteigen sofort ein Schuss | Ziele werden im Auto gelöscht, danach erst wieder einen Takt zielen |
| v10, v17 – nur die erste Tötung; Körperverletzung je Waffe | je Toten eine Tat; zwei Waffen an einem Opfer = eine Tat |
| v14 – würfelt im Strang von Polizei I | eigener Strang `kampfreaktion`, geprüft mit der echten Polizei I |
| v21–v24 (Blöcke) | Gegenproben-Zeilen in `test/k3-kampfreaktion-mutationen.cjs` (Tabellen-Vergleich in R6) |
| **offen** | Polizisten zu Fuß, Schüsse ins Auto, Stärke der Polizei – Fragen an den Projektinhaber im Kurzstand |

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C4, „Reaktionen von Leuten und Polizei“ | – |
| `re3-studie.md` 7.2, 8 | Fassung 2, 11.11. | Punkte je Tat (Reihenfolge), „eine Tat zählt erst, wenn sie gemeldet ist“, „ab Stufe 2 Pistole“ | keine Punkte-Zahlen, sondern unsere Schwere 1–6 |
| `erfahrungen.md` 5, 6 | Fassung 1, 13.11. | Polizei nur mit Zeugen, Flucht möglich | – |
| `verbindungen.md` 2, 3 | Fassung 3 | Ereignisse als ein Kanal, Reaktion nur auf Wahrgenommenes, nichts hängt für immer | – |
| `bauzettel-npc-gd.md`, `bauzettel-polizei-gd.md` (Kerne `npc.js`, `polizei.js`) | 25./26.11. | Arten, Gewichte, Zeugen, Melder, Stufen, Einheiten | nur neue Zeilen in den Tabellen |
| `bauzettel-nahkampf-ab.md`, `bauzettel-schusswaffen-ab.md` | Fassung 2, 29.11. | Ereignisse der Kämpfe, `liegt()` des Nahkampfs | – |
| `bauzettel-npc2-gd.md` (Kern `npc2.js`) | 26.11. | `taeter_spieler`, `schwere`, `schweigt` | nur neue Zeilen |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| NPC I hört alle Arten aus `ARTEN` (Liste beim Verbinden) und macht aus Verbrechen Zeugen und `zeuge_will_melden` | `src/k3/npc.js` `verbinde`, `verarbeite` | ja – deshalb stehen die neuen Arten in der Tabelle, nicht im Brückenkern |
| Polizei I hört `zeuge_will_melden` und alle Verbrechen aus den Arten, die Schwere kommt aus `REGELN.schwere` (sonst 1) | `src/k3/polizei.js` `verbinde`, `tat` | ja |
| Spur A hat `ARTEN` am Ende der Tabelle ergänzt (Block AUSBAU-A) | `git diff origin/claude/ausbau-geld -- src/k3/npc.js` | ja – der Block AUSBAU-C steht deshalb am Anfang der Tabelle, damit das Zusammenführen ohne Konflikt geht |
| Polizei I merkt sich, wann eine Einheit den Spieler zuletzt erkannt hat (`fahndung.gesehen_t`, Spielzeit) | `src/k3/polizei.js` (Sicht und Beschreibung) | ja |
| NPC I fragt vor dem Melden `o.schweigt(m)`, NPC II setzt es beim Verknüpfen | `src/k3/npc.js` Zeile „NPC II (Lauf 6)“, `src/k3/npc2.js` `verknuepfe` | ja – die Hülle der Kampfreaktion ruft das vorige `schweigt` weiter auf |
| Einheiten haben eine Lage auf dem Spurnetz und Zustände `streife`, `einsatz`, `sucht`, `steht`, `zugriff`, `aus` | `src/k3/polizei.js` (`lage`, `einsatz`), `src/k3/polizei2.js` (`zugriff`) | ja |
