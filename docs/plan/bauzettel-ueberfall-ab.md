# Bauzettel A12b – Entscheidungen zu Leiter, Telefon, Ruf und Überfällen (Spur A, Lauf 15, 29.11.2026, 18:15)

Auftrag 2026-11-29-1805-ausbau-a (bezug 2026-11-29-1248-ausbau-a). **Okay:** Entscheidungen des Projektinhabers vom 29.11.2026, 17:1x–17:5x (Auswahl im Chat nach den Messwerten der Geld-Leiter, Wortlaut im Auftrag und in `ausbau-1127.md` Nachtrag 29.11., 17:5x). Wahlen: **vom Projektinhaber entschieden, 29.11.** für die Punkte unten; Zahlen dazu **entschieden nach Vorschlag, 27.–29.11., kippbar**. Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Jeder Punkt: welcher Kern, welche Spur, heute oder später
| Punkt (Entscheidung) | Kern | Spur | heute (Lauf 15) | später |
|---|---|---|---|---|
| a) Laden, Wohnung, Mietshaus auch mit Schwarzgeld | `immobilien.js` `_kauf`, `betriebe.js` `kaufen` (markiert AUSBAU-A) | A | **ja** | – |
| b) Telefon: Risiko statt weniger Lohn – Kontrollen unterwegs, Polizei/Wachen am Ziel, Übergaben sichtbar | `telefon.js` | A (Polizei: Gamedesign) | **ja, als Kontrolle am Ziel** (Wurf je Auftrag, Fahndung über die Schnittstelle der Polizei) | Kontrollen unterwegs (Streifen auf dem Weg), Wachen mit Kampf (C) |
| c) Festnahme kostet Ruf | `aufstieg.js` (Zähler der Festnahmen, Polizei II) | A | **ja** | – |
| d1) Gleiches bringt weniger Ruf | `aufstieg.js` | A | **ja** | – |
| d2) Stufen brauchen Vielfalt | `aufstieg.js` `dinge` | A | **ja** | Heists selbst (ruhen) |
| d3) Viertel wird vorsichtig, Läden rüsten auf | `betriebe.js` (Zustand je Viertel und Laden mit Abklingen) | A | **ja, wenn die Zeit reicht** | – |
| d4) Mehr Streifen im Viertel | `polizei.js` (Gamedesign) | – | Schnittstelle: `betriebe.vorsicht_viertel(v)` | Polizei liest sie (Zusammenführen) |
| d5) Ladenbesitzer wehrt sich, ein Kunde greift ein | Nahkampf C2 | C | nein | nach dem Zusammenführen |
| d6) Beute aus der echten Kasse | `betriebe.js` `tresen` | A | **schon so** (Beute = min(Kassenstand, Tresen nach Uhrzeit und Tagesumsatz)); dazu Tresor hinten: Läden mit Tresor haben nur einen Teil am Tresen | Tageseinnahme auf dem Weg zur Bank (D) |
| d7) Tresor: nicht in Kiosk, Imbiss, Späti; Wege zwingen, Gehör, sprengen, Kombination, bohren | `betriebe.js` (Daten, Regeln mit Dauer, Lärm, Verlust) | A | Daten (wer hat einen Tresor, Anteil), Wege nur in der Tabelle unten | Wege im Spiel; bohren mit Spezialhändler und Planung ruhen mit den Heists |
| d8) Farbpatrone in großen Läden und Banken, notierte Scheine | `betriebe.js`, `geld.js` | A | nein (geld.js trägt keine dritte Sorte; Frage) | mit den Heists |
| d9) Gewicht ab etwa 5 000 DM | Inventar C8 | C | Schnittstelle: Beute über 5 000 DM ist „groß“ (`betriebe.R.beute_max` bleibt bis dahin die Grenze am Tresen) | Tasche aus C8 |
| d10) stiller Alarm in aufgerüsteten Läden | `betriebe.js` + Polizei | A | **ja, wenn die Zeit reicht** (Meldung ohne Zeugen) | – |
| d11) Kunden fliehen, verstecken sich, rufen an, werden Zeugen; mitmachen oder gezwungen | `npc.js`, `npc2.js` | Gamedesign/C | Zeugen gibt es schon (npc.js); mitmachen/zwingen nein | nach C2 |
| d12) Täterbeschreibung, Täterprofil | `polizei.js`, `polizei2.js` | Gamedesign | nein; Schnittstelle: Art der Tat je Überfall (`aufstieg.arten`) | Zusammenführen |

## 2. Regeln mit Zahlen (alle A, kippbar, wo nicht der Projektinhaber entschied)
- c) Festnahme: Ruf × (1 − 0,25), abgerundet (A; GTA: „Busted“ kostet Waffen und Geld – hier ein Teil des Rufs).
- d1) Je Quelle des Rufs mit Gewalt (Überfall, Schutzgeld, Raub, Heist; Ticken, Auftrag, Kurier und Taxi haben eigene Tagesdeckel – berichtigt in Lauf 16 nach dem zweiten Prüfer, Befund 1): bringt die k-te Tat derselben Art in 7 Spieltagen gerundet n × 0,5^k (k = frühere Taten dieser Art im Fenster; 2, 1, 1, 0 …) (A).
- d2) Juwelier ab Ruf 12 und Ruf aus mindestens 2 Arten, Transporter 35 und 3 Arten, Bank 70 und 4 Arten (A).
- b) Telefon: je Auftrag Kontrolle am Ziel mit 15 % (A); dann meldet die Polizei die Übergabe wie eine gesehene Tat (Fahndung).
- d6/d7) Tresor in jedem Laden außer Kiosk, Imbiss, Currywurst, Späti (A); dort liegt nur 30 % des Tresen-Werts am Tresen (A).
- d3/d10) Vorsicht je Viertel: jeder überfallene Laden des Viertels zählt mit seinem **letzten** Überfall 1, Halbwert 7 Spieltage; Tresen × 1 / (1 + Vorsicht) (A). Beim Bau (18:3x) so gefasst statt „jeder Überfall +1“: kein neuer Zustand nötig (folgt aus `ueberfall_mm`, das Spielstand und Prüfsumme schon tragen); wer denselben Laden wiederholt überfällt, trifft schon dessen eigene Vorsicht (¼ für 7 Tage) und den stillen Alarm. Aufgerüstet: ein überfallener Laden bis 30 Spieltage nach dem Überfall; ein Überfall dort löst den stillen Alarm aus (Ereignis `stiller_alarm` ohne Reichweite; Haken `alarm` → in `gesamt.js` meldet der Laden sofort an Polizei I, Quelle „laden“, die verzögerte Meldung entfällt) (A).
- b) Kontrolle am Ziel: Wurf je Angebot (`tf-ko`, Zelle, Fenster), am Telefon nicht zu sehen; nach dem Abholen sichtbar (Ereignis `auftrag_kontrolle` am Ziel, 30 m; in der Probe zwei blaue Kästen); Abgabe dort → Haken `gesehen` → Polizei I meldet wie eine von einer Einheit gesehene Tat (Fahndung Stufe 1 am Ziel); Lohn und Ruf bleiben; Aufgeben entkommt (A).
- a) Kauf: erst Schwarzgeld bar, dann sauberes bar, dann Konto; zu wenig → Grund `kein_geld` (Laden, Wohnung, Mietshaus gleich).

## 3. Prüfungen zuerst (Ausgangswerte am alten Kern)
| Punkt | Prüfung | Ausgangswert |
|---|---|---|
| c, d1, d2 | `test/k3-aufstieg.cjs` R10; Gesamtwelt GR6 (`test/k3-aufstieg-gesamt.cjs`) | R10 rot am alten Kern |
| a | `test/k3-immobilien.cjs` I2, `test/k3-mietshaus.cjs` M2, `test/k3-betriebe.cjs` B6 | rot (`kein_sauberes`) |
| b | `test/k3-telefon.cjs` T9; Gesamtwelt GT6 (`test/k3-telefon-gesamt.cjs`) | `art/karte3/telefon-kontrolle-ausgangswert.txt`, `telefon-kontrolle-gesamt-ausgangswert.txt` (rot) |
| d3, d6, d7, d10 | `test/k3-betriebe.cjs` B4 (Soll mit Tresor und Viertel), B10 (Tresor je Laden), B11; Gesamtwelt GR5 | `art/karte3/betriebe-a12b-ausgangswert.txt` (6 von 11) |

Gegenfälle in jeder Prüfung (ohne Kontrolle keine Meldung, anderes Viertel × 1, erster Überfall ohne Alarm, nach 30 Tagen kein Alarm, Aufgeben entkommt); Läden werden aus den Daten gewählt, nicht nach Kennung (Spur D ändert die Läden).

## 4. Zweiter Prüfer (Lauf 16, 29.11., 19:5x–20:05)
28 Fehlervarianten, 18 rot, 10 nicht erkannt; 13 Befunde. Behoben: Läden ohne Viertel (5; Fall in B11, Mutation X19), Grund `kein_geld` und `aus_schwarz_pf` (10), Absturz in `k3-immobilien` I4 bei gescheitertem Kauf (X27 jetzt Mutation), Fälle in R10 (d2) für X5 und X12. Als Wahl festgehalten (`wahlen-a.md`, Lauf 15/16): Befunde 1, 2, 4, 6, 7, 8. Offen: X1 (Kante genau 7 Tage), X7/X8 (Abnahme bei Schutzgeld und Heist ohne eigenen Fall), X10 (`geschafft` meldet den Ruf), X17 (stiller Alarm ohne Beute), X24 (Kontrolle in der Prüfsumme des Angebots), Befund 9 (Spielstand prüft die Arten nicht gegen die Quellen), Befund 12 (Waschen über Kauf und Verkauf von Immobilien – Frage an den Projektinhaber).

## 5. Gemessen nach dem Bau (Lauf 16, Geld-Leiter Fassung 3, 20:21–21:00)
| Weg | DM je echte Stunde vorher → nachher | Ruf/h | Fahndungen/h | Festnahmen/h |
|---|---|---|---|---|
| Überfall | 16 297 → 2 277 | 31 → 0,5 | 15,6 | 0,18 |
| Telefon | 1 262 → 1 393 | 5,7 | 0 → 0,52 | 0 → 0,17 |
| Ware | 5 724 → 5 724 | 3,7 → 2,5 | 3,2 | 0,54 |
Leiter mit Kauf auch mit Schwarzgeld: Laden 5,3 h, Wohnung 20,8 h, Labor 28,3 h, Mietshaus 105,3 h (vorher nur sauber: 334 / 582 / – / 752 h). Überfälle bleiben schnell (23 × Arbeit), sind riskant (15,6 Fahndungen je h) und machen keinen Weg überflüssig (Ware vorn, Faktor 2,5). GL3 und GL4 rot: hängen an den echten Preisen (Frage in `kurzstand-a.md` Abschnitt 8). Keine REGELN-Zahl nachgestellt.

## Quellen
- Entscheidungen des Projektinhabers 29.11.2026, 17:1x–17:5x (Wortlaut im Auftrag).
- Messung A12 (`art/karte3/geldleiter-test.txt`, `bauzettel-geldleiter-ab.md` Abschnitt 7): Überfall 16 297 DM/h, Ruf 31/h; Telefon 1 262 DM/h ohne Risiko.
- `docs/plan/erfahrungen.md` Abschnitt 8 (Ruf als Leiter: Juwelier 12, Transporter 35, Bank 70) und Abschnitt 10 (Überfall 7 echte Sekunden).
- Kerne (gelesen 29.11., 18:0x–18:15): `aufstieg.js`, `betriebe.js` (tresen, ueberfall, vorsicht_tage 7, vorsicht_anteil 0,25 – Berliner Zeitung 7.4.1995: Bargeld gering halten), `immobilien.js` `_kauf`, `telefon.js`, `polizei.js` (meldung, tat), `geld.js` (zwei Sorten).

## Annahmen
1. Die Festnahmen zählt Polizei II in `z.festnahmen` (gelesen) – Aufstieg liest den Zähler wie die Ware (`fest0`).
2. Schwarzgeld beim Kauf geht in denselben Topf wie sauberes (Topf der Bewohner) – `geld.js buche` mit `schwarz_zuerst` (gelesen).
3. Ein Spielstand trägt die neuen Felder des Aufstiegs (Fenster je Art, Arten) – `spielstand.js` Teil aufstieg wird erweitert (LA24).
4. Der stille Alarm wartet höchstens 600 Spielsekunden darauf, dass Polizei I die Tat kennt (Ereignisse kommen eine Runde später an); ein Spielstand in diesen Sekunden verliert ihn (nicht gespeichert – Überfälle sind ohnehin Augenblicke). Geprüft: GR5.
5. Polizei I legt die Tat eines Überfalls unter der Nummer des Ereignisses an (`polizei.js tat`, Schlüssel `e.nr`) – gelesen 29.11., 18:2x.

