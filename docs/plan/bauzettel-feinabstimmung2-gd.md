# Bauzettel Feinabstimmung, Teil 2 – Prüflücken (Gamedesign-Lauf 15, 27.11.2026, 03:20; Fassung 2 nach Messung und zweitem Prüfer, 03:5x) – Paket 10b, Teil 2

Auftrag 2026-11-27-0318-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 („… entwerfen, testen und fine-tunen“). Übergabe Fassung 14, „Nächstes Paket“: Prüflücken des zweiten Prüfers aus Lauf 14 (3.2–3.10, 2.8) und Lauf 13 (M2, M3, M4, M7, Messen über `daten.tat`), je mit Szene und Gegenprobe.

## 1. Was gebaut wird
1. **Prüfung G12 „Prüflücken (Lauf 13/14)“** in `test/k3-gesamt.cjs` (vor jeder Änderung am Kern; Ausgangswert `art/karte3/pruefluecken-ausgangswert.txt`), Fälle P1–P9 (Abschnitt 5), Gegenproben Q01–Q27 in `test/k3-gesamt-mutationen.cjs`.
2. **Nur wo G12 einen Fehler zeigt, wird der Kern berichtigt** – keine neue Spielregel. Gefunden und berichtigt:
   - (a) **Messen** ordnete jede Meldung dem letzten Ladenüberfall zu statt der gemeldeten Tat (`gesamt.js`) – jetzt über `daten.tat` (Ereignisnummer; bei Bestechung `'n'` + Nummer).
   - (b) **Puffer am Endhalt beim Einsetzen** (Befund 2.8, `oepnv.js` `setze`): ein verspäteter Bus, der fern am Endhalt ankam und dort stehend eingesetzt wurde, bekam als Ankunft „Plan + Verspätung nach Abzug des Puffers“ und fuhr sofort ab (gemessen 0,4 statt 8 s).
   - (c) **Puffer doppelt nach dem Abräumen** (zweiter Prüfer, `oepnv.js` `zurueck`): ein Bus, der nah am Endhalt ankam und dort vom Verkehr genommen wurde, bekam den Puffer fern ein zweites Mal abgezogen und „fuhr“ fern vor seiner Ankunft ab.
3. Sprungpunkt „Test: Gesamt – Endhalt Linie 1 (verspäteter Bus steht 8 s)“ in der Probe-Spieldatei.

## 2. Was nicht gebaut wird
Keine neue Spielregel, keine geänderte Spielzahl; kein Eingriff in `verkehr.js`, `fahren.js`, `npc2.js`, Motor, Hauptspieldatei; Pleiten und Überfall-Schaden bleiben (Entscheidung fehlt). Jobs, Aufstieg, Kampf.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Polizei I → Messen | Ereignis `polizei_meldung` (`daten.tat` = Nummer des Tat-Ereignisses) | Messgröße „Tat → Meldung“ gegen die falsche Tat gerechnet | P1 |
| ÖPNV I (Fahrplan fern ↔ Bus nah am Endhalt) | `lage_fern`, Puffer, `setze`, `halt_an`, `zurueck` | Bus erscheint stehend und fährt ohne Halt ab; fern vor der Ankunft ab; Verspätung wächst außerhalb des Bands | P2 (a–e), P3 |
| ÖPNV I → Verkehr | `platz()` (Lücke, Aufholen, Bögen davor, Kasten mit Rand), Festhängen (`verkehr.js` Regel 18) | Wagen auf besetztem Platz; Wagen hängt für immer (Schutz vor der Blase verhindert das Abräumen beim Festhängen) | P4, P5 |
| Zusammenbau → Polizei II | `auto()`, `lackiere()`, `offen()` | Lackieren ändert das Auto nicht oder falsch; Kleidung im pleiten Laden | P6, P8 |
| Zusammenbau → Polizei I ← Leute II | `schweigt()` | Bestochener Melder meldet trotzdem | P7 |
| Taxi (Stand) | `sichtbar`, `nachruecken_s` | Taxi rückt im Blick oder zu früh nach | P9 |

## 4. Regeln mit Zahlen (alle schon gebaut bis auf die zwei Grenzen von Messen; **A** = Annahme ohne Quelle)
| Regel | Wert | Herkunft |
|---|---|---|
| Halt am Endhalt | 8 echte s ab der Ankunft (nie vor Plan), Wende 20 s, Puffer = Wende − Halt = 12 s | ÖPNV I (`halt_s`, `wende_s`) |
| Lücke hinter dem Heck | 8 m + 2,5 s × (Tempo des Nachfolgers − Tempo des Wagens) | `oepnv.js` `luecke_m` (wie `platzFrei`) |
| Bögen davor | Heck bis 40 m am Spuranfang → keiner in den Bögen hinein | `muendung_m` |
| Kasten | Wagen + 1 m Rand rundum gegen jeden Kasten (Toleranz des Verkehrs 0,15 m) | `rand_m` (**A**), `verkehr.js` `ueberlappen` |
| Festhängen | wer im Verkehr länger als 45 s wartet und außer Sicht ist, wird abgeräumt – auch ein geschützter Bus | `verkehr.js` Regel 18 |
| Taxistand | Nachrücken nach 5 Spielminuten, nur ungesehen | Taxi (`nachruecken_s`) |
| Messen: Gedächtnis für Taten | letzte 20 000 Ereignisse (bei höchstens 200 je Spielminute mindestens 100 Spielminuten; Meldungen kamen in den Messungen höchstens 27,4 Spielminuten nach der Tat) | **A**, neu (Lauf 15); Grenze 200 aus `fundament.js` |
| Messen: Liste der Ladenüberfälle | letzte 50 (nur zum Nachsehen) | **A**, neu (Lauf 15) |
| Sollwerte der Prüfung (Messvorschrift) | P1 ±0,15 Spielminuten, Läden bis 12 m auseinander, Spieler bis 7 m an beiden; P2 −0,25/+0,2 s (Einsetzen bis 2 Prüfungen nach der Ankunft), 40 s verspätet, später eingesetzt nach 3,5 s, abgeräumt nach 2 s, Spieler 140 m; P3 wartet ≥ 4 s, danach Lage ≥ 5 m in 5 s, Verspätung ≤ 0,3 s (eine Prüfung des Kerns 0,1 s + 0,2 s); P4 Abstände 7/9,5 m; 28/35 m (10 m/s, Wagen steht); 28/12 m (Wagen 8 m/s); Heck 30/41 m (erster und letzter Bogen); Spalt seitlich 0,5/1,3/−0,5 m und hinter dem Heck 0,5/1,3 m; P5 steht ≥ 30 s, über 120 m vom Spieler, abgeräumt nach 45–50 s, Lage danach ≤ 15 m; P9 5 s außer Sicht (vor 5 Spielminuten), 30 s im Blick, 3 s außer Sicht | **A** (Tabelle `SOLL_P` im Test, F66) |

## 5. Prüfung zuerst (G12)
- **P1 Messen ordnet die Meldung der Tat zu:** zwei Läden bis 12 m auseinander (Sprungpunkt-Kiosk ging nicht: dort meldet nach dem zweiten Überfall niemand mehr zur ersten Tat – gemessen „Fall leer“), vom selben Punkt aus nacheinander überfallen: der erste Laden ruft erst an, wenn der Spieler weg ist (Laden-Regel 8 m), also nach dem zweiten Überfall. Dazu ein Raub an einem Passanten (Ereignis) mit Meldung und eine Meldung mit dem Schlüssel der Bestechung. Jede Meldung muss in Messen die Zeit seit *ihrer* Tat tragen (±0,15 Spielminuten).
- **P2 Puffer am Endhalt, fünf Fälle:** (a) Bus 40 s verspätet kommt fern am Endhalt L1-H06 an und wird gleich stehend eingesetzt – steht 8 s; (b) 3,5 s nach der Ankunft eingesetzt – steht noch 4,5 s; (c) wie (a) am Endhalt 1 (L1-H01, Ende der Runde); (d) nur fern: die Lage im Fahrplan steht 8 s; (e) nah angekommen, nach 2 s vom Verkehr genommen (Spieler weg) – fern ab 8 s nach der Ankunft; (f) fern über den Endhalt (Puffer), am nächsten Halt 3,5 s nach der Ankunft eingesetzt – steht noch 4,5 s (der Puffer gilt nur an seinem Endhalt; dazu nach dem vollen Gegenprobenlauf, in dem Q21 grün blieb).
- **P3 Warten endet außerhalb des Bands (3.2):** Bus wartet fern hinter einem Auto, der Spieler geht über 400 m weg – binnen 5 s läuft die Lage weiter (≥ 5 m), die Verspätung wächst höchstens 0,3 s.
- **P4 Platz für den ganzen Wagen (3.5–3.9), beidseitig, am Bus-Kern direkt gefragt** (gerade Spur einer Linie mit zwei Bögen davor, kein anderer Verkehr): Lücke, Aufholen bei stehendem und fahrendem Wagen, erster und letzter Bogen davor, Kasten seitlich und hinter dem Heck; das Auto neben dem Kasten liegt auf einer fernen parallelen Spur und ist verschoben (`quer` verschiebt Front und Heck, `koerper`).
- **P5 Festhängen trotz Schutz (3.10):** Bus im Verkehr 150–200 m vor dem Spieler, außer Sicht, hinter einem festgehaltenen Auto – nach 45–50 s abgeräumt, danach fern (kein Geist), Lage bis 15 m an der Stelle, wo er stand.
- **P6 Eigenes Auto, Lackierer (M2):** im Auto gesehen (Beschreibung = Auto), an einer offenen Werkstatt lackieren, 31 Spielminuten – das Auto hat die gewählte neue Farbe, die Beschreibung passt nicht mehr.
- **P7 Bestochener Melder (M3):** nach dem Überfall am Kiosk einen Zeugen, der melden geht, bestechen, weggehen – er meldet nicht (90 echte s).
- **P8 Pleiter Kleidungsladen (M4):** Kleidung kaufen geht; nach „Pleite erzwingen“ desselben Ladens nicht mehr.
- **P9 Taxistand (M7):** am Stand einsteigen, losfahren, sofort aussteigen – 5 s außer Sicht kein neues Taxi (5 Spielminuten noch nicht um), 30 s im Blick keins, danach außer Sicht gleich eins.
Nicht als eigener Fall (am Code geprüft, eine Gegenprobe könnte nichts ändern – F72a): Rücksetzen des Wartens nach dem Einsetzen und um 23 Uhr – die nächste Prüfung des Kerns setzt ein Warten, dessen letzte Prüfung über 1 echte s her ist, ohnehin zurück. Nicht gebaut (offen): Spurwechsel beim Einsetzen (3.9 Rest), Verdrängen im Gedächtnis von Messen (über 20 000 Ereignisse erreicht keine Prüfwelt).

## 6. Was unbemerkt falsch sein kann
- P2: Einsetzen genau zur Ankunft verdeckt Fehler in der Ankunftszeit (`Math.min(t, …)`) – deshalb (b) mit späterem Einsetzen (zweiter Prüfer).
- P7: Ist die Zahl der Benannten voll (3 000), nimmt ein Zeuge das Geld, schweigt aber nicht (`npc2.js`, Befund unten) – P7 prüft nur den gewöhnlichen Weg.
- P1: Taten von Polizei II (`p2u…`, `p2e…`) haben keine Ereignisnummer – Messen trägt für sie keine Minuten ein (`null`).

## Quellen
- `docs/plan/uebergabe-gamedesign.md` (Fassung 14, 27.11., Lauf 14), „Nächstes Paket … Prüflücken des zweiten Prüfers Lauf 14 (3.2–3.10 …); Puffer am Endhalt beim Einsetzen (2.8). (3) Prüflücken aus Lauf 13: Messen ordnet Meldungen über `daten.tat` zu …, Szene im eigenen Auto (Merkmale, Lackierer), bestochener Zeuge schweigt, pleiter Laden bei Polizei II, Taxistand“.
- `docs/plan/bauzettel-feinabstimmung-gd.md` (Fassung 2, 27.11.), „Zweiter Prüfer“, „Vorgelegt“; `docs/plan/bauzettel-gesamt-gd.md` (Fassung 2, 26.11.), „Zweiter Prüfer“ (M2, M3, M4, M7).
- `docs/plan/verbindungen.md` (Fassung 3): 2.12 („Nichts hängt für immer: Jeder Wartezustand hat ein Ende (Zeitgrenze, Ausweichplan, zuletzt Entfernen außer Sicht)“), 3 (Uhr und Stufen: „Leute oder Autos entstehen, verschwinden oder springen im Bild“).
- `docs/plan/gamedesign-1125.md` (Stand Lauf 14): Abschnitt 1 („Feinabstimmung: nur über Messgrößen in Langläufen“), Wahlen Lauf 9, 11, 14.
- Fehlerliste F56, F65–F76 (`arbeitsregeln.md`, Stand 27.11., Lauf 14).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Die Meldung trägt die Nummer der Tat | `polizei.js` Zeile 135–159 gelesen: `tat(e)` → `key: e.nr`; Ereignis `polizei_meldung` mit `daten.tat = T.key` | **bestätigt** – Messen (`gesamt.js` Zeile 103) nahm trotzdem den letzten Ladenüberfall; Ausgangswert P1: 4,5 statt 8,5 Spielminuten |
| Der Puffer verschiebt die Ankunft beim Einsetzen am Endhalt | `oepnv.js` Zeile 142 und 199 durchgerechnet (Ankunft um 12 s zu früh; ab 20 s Verspätung ist auch die Plan-Abfahrt vorbei) | **bestätigt** – Ausgangswert P2: steht 0,4 s statt 8 s |
| Rücksetzen nach dem Einsetzen und um 23 Uhr kann nichts ändern | `halte_zurueck` beendet ein Warten, dessen letzte Prüfung über 1 echte s her ist; nah und im Depot läuft keine Prüfung | **bestätigt am Code** – keine eigene Gegenprobe (F72a) |
| Der Schutz vor der Blase (`steht = 0`) hindert das Abräumen beim Festhängen nicht | `verkehr.js` Zeile 336 liest `warten`, nicht `steht` | **bestätigt**, gemessen in P5 (46,8 s) |
| Die Werkstätten und Kleidungsläden von Polizei II sind Läden von Betriebe | Daten der Probe: `k3p2.klamotten[].id`, `werkstaetten[].id` = `L…` | **bestätigt** (L013, L236) |

## 7. Gemessen (27.11.2026, Lauf 15; `node test/k3-gesamt.cjs`)
- **Ausgangswert** (`art/karte3/pruefluecken-ausgangswert.txt`, Kern vor Lauf 15): G12 rot – P1 Messen 4,5 statt 8,5 Spielminuten (Meldung zur ersten von zwei Taten), P2 der verspätete Bus stand am Endhalt 0,4 statt 8 s; P3–P9 grün (die übrigen Lücken waren nur ungeprüft, nicht falsch).
- **Danach:** G12 grün – P1 6 Meldungen (4 zur früheren Tat nach dem zweiten Überfall, dazu Raub und Bestechung) ab ihrer Tat; P2 (a) 8,0 s, (b) 4,5 s, (c) 7,9 s, (d) fern 8,0 s, (e) fern ab 8,0 s nach der Ankunft, (f) am nächsten Halt 4,5 s; P3 Lage 43 m in 5 s, Verspätung +0,1 s; P4 alle 15 Fälle wie die Tabelle; P5 abgeräumt nach 46,8 s, danach fern 0,3 m daneben; P6 Farbe 3 → 9 (die gewählte), Beschreibung bleibt A1/3; P7 Melder nahm 1 000 DM und meldete nicht; P8 nach der Pleite „kein offener Laden“; P9 vor 5 Spielminuten und im Blick leer, außer Sicht nach 0,2 s nachgerückt.
- Gesamtprüfung **11 von 12** (nur G4, Befund Verkehr wie in Lauf 13/14).
- **Gegenproben** (`test/k3-gesamt-mutationen.cjs`, im selben Modus, F73; `art/karte3/gesamt-test.txt`): voller Lauf **67 von 68 rot** – grün blieb Q21 („Puffer gilt an jedem Halt“: ein alter Puffer wirkte nur an einem gewöhnlichen Halt, den keine Szene hatte) → Fall P2 (f) gebaut, danach die sieben Gegenproben am Puffer (Q02, Q15, Q18–Q22) noch einmal: **7 von 7 rot**. Zusammen 68 von 68; die übrigen 61 liefen gegen die Prüfung ohne P2 (f) (P2 (f) ändert nur G12).
- Übrige Prüfungen: `k3-oepnv`, `k3-strassenbahn`, `k3-mitfahren`, `k3-taxi` je 10/10 (Vergleichsstand oepnv.js auf `091c419` nachgezogen); Ladetests `k3-gesamt-welt` (kennt den Sprungpunkt Endhalt, „hierher“ liefert dort einen Bus; Probelauf Seite = Node 1659861103), `k3-oepnv-welt`, `k3-geld-welt` ok; Hauptspieldatei ohne `GAMEDESIGN=1` byte-gleich (md5 da3b6c53…).

## Zweiter Prüfer (27.11.2026, 03:4x; Vorlage `pruefer-vorlage.md`; nur gelesen, nichts laufen lassen)
Ergebnis: 8 Befunde „ohne Quelle / anders als Quelle“, 4 Logikfehler, 13 Fehlervarianten, die grün blieben.
**Behoben:**
- 1, 3 Kommentare in `gesamt.js` (47 → 27,4 Spielminuten; 4 → 4,5); 2 `taten_max` (und die neue Grenze `ueberfaelle_max`) als **A** in Abschnitt 4; 4 Abschnitt 4 (28/35 m); 5, 6 Toleranzen hier an den Test angeglichen und begründet; 7 Abschnitt 5 beschreibt die gebaute Szene P1 (die Kiosk-Szene war „Fall leer“), `ab_m` entfernt; 8 Zahlen von P1, P3, P5 in `SOLL_P`.
- Logik b2 (Puffer nach dem Abräumen doppelt) in `zurueck` berichtigt, P2 (e), Gegenprobe Q15; b4 Liste der Überfälle begrenzt.
- Selbst gefunden danach: Q21 grün im vollen Lauf → P2 (f).
- Varianten 1, 2 (Messen nur Ladenüberfälle, Bestechungs-Schlüssel) → P1 mit Raub und Bestechung, Q16, Q17; 4, 5, 7 (Ankunft beim Einsetzen) → P2 (b), Q18, Q19, Q21; 6 (Endhalt 1) → P2 (c), Q20; 8 (Puffer fern) → P2 (d), Q22; 9 (Aufholen ohne Tempo des Wagens) → P4 mit 8 m/s, Q23; 10 (letzter Bogen) → P4, Q24; 11 (Rand hinten) → P4, Q25; 12 (Nachrücken sofort) → P9 vorher, Q26; 13 (gewählte Farbe) → P6, Q27.
**Vorgelegt (nicht gebaut):**
- b1 Taten von Polizei II ohne Ereignisnummer → Messen ohne Minuten (`null`); Variante 3 (Verdrängen im Gedächtnis von Messen) ohne Szene.
- b3 **Befund Leute II (`npc2.js`)**: ist die Zahl der Benannten voll (3 000), nimmt ein Zeuge das Bestechungsgeld, schweigt aber nicht (`stumm` nur für Benannte) – er meldet trotzdem und der Spieler hat bezahlt. Nicht geändert (Paket 5 bleibt geprüft; Frage: soll er dann ablehnen oder als Namenloser schweigen?).
