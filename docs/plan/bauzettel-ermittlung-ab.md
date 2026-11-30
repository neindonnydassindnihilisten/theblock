# Bauzettel Ermittlung – die Stufe vor Fahndung Stufe 1 (Ausbau-Lauf C 10, 30.11.2026) – Paket C10, Fassung 3

**Fassung 2 (Lauf 10, nach dem zweiten Prüfer): Abschnitte 1 und 4 nachgezogen, Abschnitt 6 neu. Fassung 3 (Lauf 10, nach dem zweiten Prüfer über Fassung 2): Abschnitt 6a.**

Auftrag 2026-11-30-0528-ausbau-c (bezug 2026-11-27-1607; Regel „Nachts weiterarbeiten“, 30.11., 00:31). Zweig `claude/ausbau-kampf`. Grundlage: die Antworten des Projektinhabers vom 29.11., 21:3x–21:5x (Fragerunden „Sturmhaube / vor der Fahndung“ und „Ermittlung“, Wortlaut in `wahlen-c.md`). Was dort offen blieb, ist **nach Vorschlag, 30.11., kippbar** entschieden. **A** = Annahme ohne Quelle. Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 0. Wortlaut und Lesart
- „Wir brauchen ein Leben vor Fahndung Stufe 1, sowas wie „Ermittlung“. Wer sturmhabe aufzieht, sich aber nicht verdächtig verhält sollte kein Problem bekommen, weißt?“ – bestätigt („Stimmt“).
- Verdächtiges Verhalten: vermummt in einen offenen Laden, eine Bank oder Post gehen oder davor warten; Werkzeug an einer fremden Tür, einem Schloss oder Auto benutzen; Waffe sichtbar in der Hand. Sturmhaube oder Werkzeug allein: kein Problem.
- Polizei: eine Streife fährt zum gemeldeten Ort und schaut sich um; trifft sie den Spieler nach der Beschreibung, spricht sie ihn an und kontrolliert ihn (Taschen); bei verdächtigem Verhalten oder Gefundenem Stufe 1 oder Festnahme, sonst nichts.
- Fund nach Art: Werkzeug und Sturmhaube nur Hinweis in der Akte; Schusswaffe, Ware, große Beute: Festnahme (bzw. Stufe 1, wenn man flieht).
- Entziehen: Weglaufen oder Wegfahren aus einer laufenden Kontrolle gibt Stufe 1; vorher (Streife unterwegs oder sucht) kann man einfach gehen. Bestechen mit Risiko.
- Dauer: 3 Spielstunden ohne neue Hinweise; neue Hinweise verlängern. Anzeige: dezentes eigenes Zeichen vor den Sternen (Design vom Projektinhaber – hier Platzhalter).
- Sturmhaube hilft teilweise: wer nur vermummt gesehen wurde, ist danach über Statur und Kleidung erkennbar; Kleidung wechseln und Sturmhaube ab macht schwer erkennbar.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/ermittlung.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach Polizei II und Inventar, eigener Zufallsstrang `ermittlung` – er würfelt nicht). Abhängigkeiten nur als Übergabe (F68): Polizei I `P`, Polizei II `Q`, Inventar `I`, Nahkampf `K`, Schuss `S`, Wirtschaft `Wi` (Öffnungszeiten), Orte der Läden (`npc-daten.json` → `laeden`), Leben `L` (gesperrt), `im_auto`.
1. **Verdächtiges Verhalten** (der Kern sieht es am Spieler, jede Runde; gemeldet als neue Art `verdaechtiges_verhalten` bei NPC I, damit Zeugen es sehen und melden wie jede Tat):
   - **vermummt vor einem offenen Laden warten** (auch Bank, Post): Sturmhaube auf (`I.vermummt()`), zu Fuß, **stehend** (bis 0,5 m/s), bis 8 m vor der Tür eines offenen Ladens mit Kundschaft (wie `laden_m` in Polizei II; nicht Lager, Spedition, Bootswerft) 3 echte s lang vor demselben Laden (Fassung 2). Vorbeigehen ist nicht verdächtig. **Hineingehen** ist eine Schnittstelle `verhalten('laden')` – die Läden haben noch keine Innenräume (Spur E).
   - **Waffe sichtbar in der Hand:** eine Schusswaffe (`S.hand()`) oder eine Schlag- oder Stichwaffe (`K.hand() !== 'faust'`), zu Fuß.
   - **Werkzeug an einer fremden Tür:** nur als Schnittstelle `verhalten('werkzeug')` (die Welt hat noch keine Tür, kein Schloss, kein Auto zum Aufbrechen – kommt mit Innenräumen und Autos klauen).
   - Beim Beginn sofort, solange es anhält alle 60 echte s eine Meldung (wie `verdacht_s` im Inventar). Nicht im Auto, nicht gesperrt (Leben), nicht drinnen, nicht in Gewahrsam.
2. **Hinweis:** Erreicht eine Meldung dieser Art die Polizei (Zeuge an der Zelle, Laden, Streife sieht es selbst – Polizei I `meldungen`), ist das ein Hinweis mit Ort, Zeit und Beschreibung (Merkmale beim Verhalten: Kleidung, Auto, vermummt). Polizei I zählt dafür **0 Punkte** (keine Fahndung).
3. **Akte:** Mit dem ersten Hinweis läuft eine Ermittlung (Zustand `ermittlung` sichtbar für die Anzeige). Sie endet 3 Spielstunden nach dem letzten Hinweis (Spielzeit; bei Tempo 30 sind das 6 echte Minuten), mit einer Fahndung (Polizei I übernimmt), mit Festnahme oder Tod.
4. **Streife:** Zu jedem neuen Ort (mehr als 30 m vom letzten, wie `neu_ziel_m` in Polizei I) fährt die nächste freie Streife (Zustand `streife`) im Streifentempo hin (Zustand `ermittelt`), schaut sich 60 echte s um (**A**) und fährt dann wieder Streife. Höchstens eine Streife je Ermittlung (**A**: „eine Streife fährt hin“).
5. **Erkennen und Kontrolle:** Sieht die Streife den Spieler (Erkennweite von Polizei II: 40 m, nachts 24 m, keine Wand) und passt die Beschreibung (Kleidung gleich, oder vermummt gesehen und jetzt vermummt – verdächtiges Verhalten gibt es nur zu Fuß, daher kein Auto), fährt sie zu ihm; kommt sie in 60 s nicht heran (kein Weg, zu weit zum Laufen) oder sieht sie ihn 10 s nicht (wie `verlieren_s` in Polizei II), schaut sie sich noch 60 s um und gibt auf. Drinnen (Unterschlupf), als Fahrgast oder gesperrt (Leben) kann sie ihn nicht kontrollieren. Sie fährt zum Punkt der Fahrbahn neben ihm (wie der Zugriff in Polizei II), die Beamten steigen aus und laufen (3 m/s, bis 30 m vom Wagen); bis 8 m (wie `festnahme_m`) sprechen sie ihn an: **Kontrolle** 10 echte s (**A**). Läuft der Spieler in dieser Zeit mehr als 15 m von der Streife weg oder fährt er weg (Auto schneller als 1 m/s), ist das die Tat `kontrolle_entzogen` (Polizei I, Schwere 1, von der Streife gesehen – doppelt: **Stufe 1**); ebenso hineingehen oder als Fahrgast wegfahren. **Verdächtiges Verhalten vor den Augen der Streife in der Kontrolle** (Waffe in der Hand, vermummt vor dem Laden stehen) ist die Tat `kontrolle_verdacht` (Schwere 1, doppelt: Stufe 1) – „bei verdächtigem Verhalten … wird es Stufe 1“ (Fassung 2).
6. **Fund** am Ende der Kontrolle (Taschen): Schusswaffe (in Polizei II `inventar.waffen`, nur was der Kern Schuss als Schusswaffe kennt), Ware (`inventar.ware`) oder große Beute (Inventar, wie C8: Summe ab 5 000 DM oder ein Stück über 2 kg) → **Festnahme** (Polizei II `festnahme()`, Kaution der Stufe 1); Werkzeug (Brecheisen, Bolzenschneider, Bohrmaschine), Sturmhaube oder eine Nahkampfwaffe (Messer, Schläger – Fassung 2, **A**) → **Hinweis in der Akte** (verlängert nicht, **A**); sonst nichts. Danach kontrolliert diese Ermittlung ihn nicht noch einmal, bis ein neuer Hinweis kommt (**A**).
7. **Vorher gehen:** Solange die Streife ihn nicht erkannt hat, passiert nichts – wer den Ort verlässt oder sich umzieht und die Sturmhaube abnimmt, ist sicher.
8. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Ermittlung (Probe)“ mit Platzhalter-Zeichen `[E]` vor den Sternen, Akte (Hinweise, Ort, Ende in …), Streife (Zustand, Abstand), Kontrolle (Rest); Knöpfe im Entwickler-Menü; zwei Sprungpunkte „Test: Ermittlung – …“.

## 2. Was nicht gebaut wird
Bestechen in der Kontrolle (Fassung 2 – braucht die Bestechung aus NPC II mit Risiko), Werkzeug an Türen (keine Türen und Schlösser), Polizisten zu Fuß als Figuren, Durchsuchen von Autos, Ausweis, Täterprofil über mehrere Taten (Spur A), Anzeige-Design, Sprüche, Ton, Bilder. Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| NPC I (`npc.js`) | neue Art `verdaechtiges_verhalten` (Block AUSBAU-C: sehen 20 m wie `vermummt`, Schwere 1, Klasse verbrechen) | Zeugen für eine Sturmhaube allein; eine Meldung ohne Zeugen oder Streife | E1, E2 |
| Polizei I (`polizei.js`) | `meldungen` (lesen), `einheiten`, `plane`, `fahre`, `punkt_bei`, `lage`, `tat`, `meldung`; Schwere `verdaechtiges_verhalten` 0 und `kontrolle_entzogen` 1 (Block AUSBAU-C) | Punkte oder Fahndung durch einen Hinweis; eine Streife, die Polizei I in der Fahndung fehlt (sie wird frei, sobald eine Fahndung läuft); eine Streife bleibt ohne Ende im Zustand `ermittelt` | E2, E3, E5 |
| Polizei II (`polizei2.js`) | `sieht(u, x, y)`, `merkmale()`, `inventar`, `festnahme()`, `gewahrsam`, `drin` | Kontrolle im Gewahrsam oder drinnen; Festnahme ohne Fund | E4 |
| Inventar C8 (`inventar.js`) | `vermummt()`, `hat()`, `beute_pf()` | Sturmhaube allein bringt eine Streife | E1, E4 |
| Nahkampf, Schuss | `K.hand()`, `S.hand()` | Faust gilt als Waffe | E1 |
| Leben | `L.gesperrt()`, Ereignisse `spieler_tot`, `festnahme` | Ermittlung nach Tod oder Festnahme | E5 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Laden | bis 8 m vor der Tür, ohne Wand (wie der Kauf in C8), stehend (bis 0,5 m/s; ohne Tempo gilt stehen) 3 s lang vor demselben Laden; offen nach der Wirtschaft; nicht Lager, Spedition, Bootswerft (Fassung 2) | 8 m = `laden_m` in Polizei II und Leben; 3 s, 0,5 m/s, Ladenarten **A** |
| Zeugen-Zuordnung | ein Zeuge meldet in derselben Szene nur „vermummt“ oder „verdächtig“ (Inventar): zählt, wenn das Verhalten bis 60 echte s (ein Meldetakt) und bis 8 m (vor demselben Laden) davon gemeldet wurde; je Melder und Szene ein Hinweis | **A** (Fassung 2; gemessen: der Zeuge sieht zuerst die Sturmhaube und meldet sie, das Verhalten 3 s später übergeht NPC I als „beschäftigt“) |
| Kleinzahlen | neuer Versuch nach 5 s, wenn keine Streife frei ist; höchstens 50 eigene Meldungen und 50 Hinweise gemerkt | **A** |
| Meldetakt | beim Beginn, dann alle 60 echte s | wie `verdacht_s` im Inventar (C8, Abschnitt 4: „beim Sichtbarwerden, dann alle 60 echte s“) |
| Akte | 3 Spielstunden nach dem letzten Hinweis | Projektinhaber 29.11., 21:5x („3 Spielstunden ohne neue Hinweise“) |
| Streife | eine je Ermittlung, neuer Ort ab 30 m, 60 s umschauen | 30 m = `neu_ziel_m` (Polizei I); eine und 60 s **A** |
| Erkennen | 40 m, nachts 0,6-mal, keine Wand; Beschreibung: Kleidung oder vermummt; kommt sie in 60 s nicht heran oder sieht sie ihn 10 s nicht: aufgeben | Polizei I `erkennen_m`, `nacht`; vermummt: Projektinhaber („Sturmhaube hilft teilweise“ – hier: umgezogen und ohne Sturmhaube nicht erkannt, **A**); 10 s = `verlieren_s` Polizei II; 60 s **A** |
| Kontrolle | bis 8 m, 10 s; weg ab 15 m oder Auto ab 1 m/s | 8 m `festnahme_m`, 1 m/s `steht_v` (Polizei II); 10 s und 15 m **A** |
| Entzogen | Tat Schwere 1, von der Streife gesehen (doppelt) → 2 Punkte, Stufe 1 | Polizei I `gesehen_mal` 2, `stufen` [1, 6, 12]; Projektinhaber („Weglaufen … gibt Stufe 1“) |
| Fund | Schusswaffe, Ware, Beute ab 5 000 DM: Festnahme; Werkzeug, Sturmhaube: Hinweis | Projektinhaber 29.11., 21:5x; 5 000 DM aus C8 |

## 5. Prüfung zuerst (`test/k3-ermittlung.cjs`, vor dem Kern; Ausgangswert `art/karte3/ermittlung-ausgangswert.txt`)
- **E1 Verhalten:** vermummt 8,0 m vor einem offenen Laden 3 s: gemeldet, 8,1 m nicht, 2,9 s nicht; vor einem geschlossenen nicht; bis 3 m sofort; ohne Sturmhaube nicht; im Auto nicht; Pistole in der Hand: ja, Faust: nein, Messer: ja; Takt 60 s (59,9 noch nicht); Sturmhaube allein auf der Straße: keine Art `verdaechtiges_verhalten`.
- **E2 Hinweis und Akte:** Meldung eines Zeugen → Akte mit Ort und Beschreibung, 0 Punkte, keine Stufe; Ende genau 3 Spielstunden nach dem letzten Hinweis, ein neuer verlängert; eine Meldung anderer Art macht keinen Hinweis.
- **E3 Streife:** die nächste freie Streife fährt hin (Zustand `ermittelt`), schaut 60 s, fährt wieder Streife; neuer Ort ab 30,1 m; höchstens eine; eine Fahndung gibt sie frei.
- **E4 Kontrolle:** erkannt (Kleidung, vermummt, Auto) → Kontrolle bis 8 m; nach 10 s ohne Fund: nichts; Pistole: Festnahme; große Beute: Festnahme; Werkzeug: Hinweis; weglaufen 15,1 m: Stufe 1, 14,9 m nicht; umgezogen und ohne Sturmhaube: nicht erkannt; vorher gegangen: nichts.
- **E5 Gleichlauf, Zustand, Langlauf:** ohne Ermittlung (Kern nicht verknüpft) laufen alle anderen Systeme gleich, solange nichts gemeldet wird; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung; Ende nach Tod und Festnahme; Kerne unverändert außerhalb der Blöcke.
Gegenproben: `test/k3-ermittlung-mutationen.cjs` (jede Zahl beidseitig, jede Bedingung weg).

## 6. Zweiter Prüfer über Fassung 1 (Lauf 10, 30.11.2026) – Befunde und was daraus wurde (Fassung 2; nach Vorschlag, 30.11., kippbar)
Eigener Agent nach `pruefer-vorlage.md`: 20 Befunde, **14 eigene Fehlervarianten – alle 14 grün** (`art/karte3/ermittlung-pruefer/`). Der Gegenproben-Lauf über Fassung 1 wurde nach 77 von 103 Zeilen abgebrochen (61 rot, 16 grün; welche, ist nicht gespeichert – LC19); Fassung 2 hat einen vollen Lauf.
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1.1–1.4, 1.6 | `suche_s`, Zeugen-Zuordnung, `verlieren_s`, Obergrenzen, „besucht“ ohne Herkunft | Abschnitt 4 (Zeilen „Zeugen-Zuordnung“, „Kleinzahlen“, „Erkennen“), Abschnitt 1.4 |
| 1.5 | „Laden“ waren alle 327 Läden mit Tür (auch Lager, Bootswerft) | Läden mit Kundschaft: ohne Lager, Spedition, Bootswerft (**A**); Kneipen, Amt, Hotel zählen (man geht vermummt hinein); Fall „Lager: nein“, „Bank, Post: ja“ |
| 2.1 | verdächtiges Verhalten vor der Streife wurde nie Stufe 1 | in der Kontrolle → Tat `kontrolle_verdacht` (Stufe 1); Fälle „Pistole in der Hand“, „vermummt bleibt“ |
| 2.2 | ein Messer in der Tasche gab Festnahme | nur Schusswaffen (Kern Schuss `kennt`); Messer, Schläger: Hinweis; Fall „Messer in der Tasche“ |
| 2.3, 2.4 | „davor warten“ auch im Vorbeigehen; 3 m an der Tür reichten | stehen bis 0,5 m/s, 3 s vor demselben Laden; die Tür-Regel entfällt (keine Innenräume – Schnittstelle `verhalten('laden')`); Fälle 0,5 / 0,6 / 1,3 m/s; die Probe gibt dem Kern das Tempo der Figur |
| 2.5 | „schwer erkennbar“ als Ja/Nein, Statur fehlt | bleibt Ja/Nein (**A**: umgezogen und ohne Sturmhaube nicht erkannt; Statur gibt es im Spiel noch nicht) – zum Kippen im Kurzstand |
| 2.6 | Anzeige fehlte | Probe mit Zettel und Platzhalter-Zeichen `[E]` vor den Sternen, Ladetest |
| 2.7 | Inventar meldet „vermummt“ weiter (C8) | bleibt (Zeugen dürfen es sehen; Polizei I zählt 0 Punkte, die Ermittlung macht daraus keinen Hinweis ohne Verhalten – Fall „Sturmhaube allein vor der Streife“) |
| 3.1 | Kontrolle drinnen oder im fahrenden Bus | drinnen, Fahrgast, gesperrt: vor der Kontrolle verloren, in der Kontrolle entzogen; Fälle „drinnen“, „hineingehen“ |
| 3.2 | Streife konnte in „zu“ hängen | höchstens 60 s im Anfahren (`zu_s`), dann umschauen und aufgeben; Selbstprüfung `zu_zu_lang`; Fall „nicht heran“ |
| 3.3 | Kontroll-Schleife ohne Stufe 1 | mit 2.1 behoben (wer vermummt stehen bleibt, bekommt in der nächsten Kontrolle Stufe 1) |
| 3.4 | Festnahme ohne Fahndung ruft `P.ende()` (Ereignis `fahndung_ende` mit Stufe 0) | bleibt (Polizei II räumt so auf; kein Schaden) – vermerkt |
| 3.5 | eine Fahndung während der Ermittlung nimmt eine fernere Streife | bleibt (die nahe wird frei und fährt Streife; Polizei II übernimmt sie im Zugriff) |
| 3.6 | Erkennen über das Auto war toter Code | entfernt (verdächtiges Verhalten nur zu Fuß) |
| 3.7, 3.8 | Liste der Meldungen nicht gemessen; `ermittlung_start` am Ort des Spielers; Zustand | Fall „volle Liste (500)“; Ereignis am Ort des Hinweises; Zustand mit Laden, Anfahren, Zähler `nr` |
| v1–v14 | Zuordnung ohne Ort, ohne Zeit; ein Melder je Szene; drinnen erkennen; drinnen melden; Meldungen nach Länge; Sturmhaube und Bohrmaschine als Werkzeug; „kontrolliert“ nicht zurück; nach der Kontrolle wieder Streife; Auto; fremde Streife in der Selbstprüfung; Beschreibung beim Entziehen; neuer Hinweis ohne neuen Ort | je ein Fall in E2–E5 und je eine Zeile „Fassung 2“ in `test/k3-ermittlung-mutationen.cjs` (131 Zeilen) |
- **Prüfung zuerst:** Fassung-2-Prüfung gegen den Kern Fassung 1: **2 von 5** (`art/karte3/ermittlung-ausgangswert-f2.txt`), gegen Fassung 2: 5 von 5 (`art/karte3/ermittlung-test-f2-ohne.txt`).
- **Probe:** Ladetest `test/k3-ermittlung-welt.cjs` vor der Probe (Ausgangswert „ERMITTLUNG fehlt“), danach ERMITTLUNG-WELT ok (`art/karte3/ermittlung-welt-test.txt`). Dabei gefunden: die Probe Inventar war ohne Polizei I und Schuss verknüpft (anders als die Prüfung, F58) – „vermummt“ kam in der Probe nie in die Beschreibung; behoben (LC18), INVENTAR-WELT ok.

## 6a. Zweiter Prüfer über Fassung 2 (Lauf 10, 30.11.2026) – Fassung 3 (nach Vorschlag, 30.11., kippbar)
Eigener Agent: 17 Befunde, **12 eigene Varianten – alle grün** (`art/karte3/ermittlung-pruefer-f2/`). Dazu fand er, dass **zwei Prüffälle hinter einem Kommentar mitten in der Zeile standen** (F59; „nicht heran“ und „Zeuge, Quelle“) – der Gegenproben-Lauf über Fassung 2 war damit ab 07:53 ungültig (abgebrochen bei 83 von 131); dieselbe Art Fehler stand seit Lauf 8 in `test/k3-kampfreaktion.cjs` (Prüfung der REGELN von Polizei I) – berichtigt, 7 von 7 (LC20).
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1–3 | Prüfung kaputt (F59), Langlauf misst nichts von der Ermittlung | berichtigt; Langlauf bleibt Messgröße (gemessen: 10 Meldungen, 0 Hinweise – Zeugen am Kiosk werden vom Spieler „aufgehalten“, Polizei I); die Wege stehen in E2–E4 |
| 5 | „ohne Wand“ beim Laden ohne Herkunft | wie der Kauf im Inventar (C8: „ohne Wand“) – in Abschnitt 4 |
| 6 | Liste der Betriebe ohne Kundschaft unvollständig (Schrottplatz, Schlosserei, Werkstatt, Reifen, Autohändler) | bleibt **A** – zum Kippen im Kurzstand |
| 7 | Beschreibung der Akte wird vom neuen Hinweis ersetzt | **A**: die letzte Beschreibung gilt (wie Polizei I bei der Fahndung) |
| 8 | Verdacht in der Kontrolle ohne Sicht | nur, wenn die Streife ihn sieht (`Q.sieht`); Fall „ohne Sicht“ |
| 9 | Lesart „Sturmhaube allein … keine Meldung“ – das Inventar (C8) lässt Zeugen „vermummt“ weiter melden (0 Punkte) | **offen, zum Kippen**: ein Umbau von C8 (Klasse der Arten „vermummt“, „verdaechtig“ in NPC I nicht mehr „verbrechen“) ändert Zeugen, Polizei I und die Prüfungen C4 und C8 – nicht mehr in diesem Lauf; die Ermittlung macht aus einer solchen Meldung nur mit einem Verhalten derselben Szene einen Hinweis |
| 10 | „einsteigen“ gilt nur für Bus und Taxi | Wahl berichtigt: als Fahrgast einsteigen; ins eigene Auto steigen ist erst mit Wegfahren (ab 1 m/s) entzogen |
| 12 | Tempo der Figur | ohne Tempo gilt „stehen“ (**A**, Fall „Tempo unbekannt“); die Probe setzt es in jedem Schritt |
| 13 | Verdacht schon in der ersten Runde der Kontrolle (Zähler vom Warten davor) | vor dem Laden zählt in der Kontrolle erst neues Stehen (3 s Zeit, die Sturmhaube abzusetzen); eine Waffe in der Hand sofort (**A**); Fall „Sturmhaube in 2 s ab“ |
| 14 | Zeugen-Zuordnung kann eine Sturmhaube allein zum Hinweis machen (bis 60 s um das Verhalten, 8 m) | bleibt **A**: derselbe Mensch stand in dieser Minute vermummt vor demselben Laden – zum Kippen im Kurzstand |
| 16 | Hinfahren ohne Zeitgrenze | höchstens 180 s (**A**), dann schaut sie, wo sie ist, und gibt auf; Fall „kommt nicht an“ |
| 17 | Zustand ohne Szenen und Ziel | im Zustand |
| C9 | Wurfwaffen fehlten (Bauzettel C9: „Verdacht durch eine sichtbare Granate kommt mit der Stufe Ermittlung“; eine Granate in der Tasche war nur ein Hinweis) | Molli und Granate in der Hand: verdächtig; in der Tasche: Fund wie eine Schusswaffe (Festnahme); die Pfandflasche (eine Bierflasche) weder noch (**A**); Fälle in E1 und E4 |
| v1–v12 | Zuordnung nur nach vorn; Art „verdaechtig“; nur letzte Szene; Fahrgast; neuer Versuch; besucht; neuer Ort beim Schauen; Tempo fehlt; Selbstprüfung Kontrolle; vermummt ohne Beschreibung; Weg der freien Streife; Tod in der Kontrolle | je ein Fall (E1–E5) und je eine Zeile „F3 …“ in `test/k3-ermittlung-mutationen.cjs` (151 Zeilen) |
- **Prüfung zuerst:** Fassung-3-Prüfung gegen den Kern Fassung 2: **3 von 5** (`art/karte3/ermittlung-ausgangswert-f3.txt`; rot: kommt nicht an, Sturmhaube in 2 s ab, Verdacht ohne Sicht), gegen Fassung 3: 5 von 5 (`art/karte3/ermittlung-test-f3-ohne.txt`). Probe neu: ERMITTLUNG-WELT, INVENTAR-WELT, SZENEN-WELT ok (`art/karte3/ermittlung-welt-test-f3.txt`).
- **Gegenproben über Fassung 3** (`art/karte3/ermittlung-gegenproben-f3.txt`): erster Lauf 122 von 156; die 34 grünen Zeilen mit neuen Fällen nachgelaufen (verloren nach 10 s ohne Sicht, Beamte laufen höchstens 30 m, in der Kontrolle stehen sie, Akte nach Tod oder Festnahme vor der Meldung, frei im Hinfahren ohne Weg; die Zustandsprüfung stellt jeden Wert genau zurück). **Dabei gefunden:** die Pfandflasche hieß im Kern und in der Prüfung `pfandflasche` – der Kern Wurf nennt sie `flasche`; eine Bierflasche in der Hand war verdächtig, in der Tasche eine Festnahme, und der Prüffall war leer (das Geben ging nicht). Berichtigt (Prüfung zuerst: gegen den alten Kern 3 von 5, `art/karte3/ermittlung-ausgangswert-f3b.txt`; danach 5 von 5, `ermittlung-test-f3b.txt`), Probe neu, alle neun Ladetests der Spur ok (`ermittlung-welt-test-f3b.txt`; LC22). Ganzer Lauf über den berichtigten Kern: **152 von 156 erkannt (59 min)**; grün und begründet gleichwertig (F72a, am Ende der Mutationsdatei): „E1 drinnen“, „E1 Gewahrsam“, „E4 erkennt nach Kontrolle wieder“, „E5 Tod beendet nicht“.

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `wahlen-c.md` (Fragerunden 29.11., 21:3x–21:5x) | 29.11. | Ermittlung vor Stufe 1, verdächtiges Verhalten, Streife und Kontrolle, Fund, Entziehen, 3 Spielstunden, Sturmhaube teilweise | Bestechen und Werkzeug an Türen später (Abschnitt 2) |
| `ausbau-1127.md` 8, 9 | 30.11. | Ermittlung als neues Paket; nach Vorschlag, kippbar | – |
| `src/k3/polizei.js`, `bauzettel-polizei-gd.md` | Gamedesign-Lauf 7, AUSBAU-C C4/C8 | Meldung nur über Zeugen, Laden, Sicht; Punkte, Stufen, Einheiten, Erkennweite | – |
| `src/k3/polizei2.js`, `bauzettel-polizei2-gd.md` | Gamedesign-Lauf 8, Fassung 2 | Sicht der Einheit, Beschreibung passt, Festnahme, Kaution, 8 m; Beamte steigen aus und laufen 3 m/s bis 30 m vom Wagen (Abschnitt 1.8) | Polizei II: Festnahme „nie ohne Fahndung“ – hier ausdrücklich aus der Kontrolle bei einem Fund (Projektinhaber 29.11., 21:5x), Kaution der Stufe 1 |
| `src/k3/inventar.js`, `bauzettel-inventar-ab.md` | Fassung 4 | vermummt, Werkzeug, Beute ab 5 000 DM, Takt 10 s | – |
| `verbindungen.md` 12 | Fassung 3 | „Nichts hängt für immer“ – jede Ermittlung, jede Streife, jede Kontrolle hat ein Ende | – |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Polizei I legt jede Meldung in `meldungen` ab, auch wenn sie keine Fahndung auslöst (Schwere 0) | `polizei.js` `meldung` (push vor dem frühen Ende) | ja |
| Polizei I bewegt Einheiten mit unbekanntem Zustand nicht und gibt sie in `einsatz` nicht weg (nur `streife`) | `polizei.js` Schritt, `einsatz` | ja – Zustand `ermittelt` gehört dem Kern; `ende()` setzt alle außer `halt` auf `streife` (der Kern merkt das) |
| `plane(u, r, d, 'streife')` und `fahre(u, dt)` sind ohne Fahndung nutzbar | `polizei.js` | ja |
| Polizei II `festnahme()` geht ohne Fahndung (Stufe 0: Kaution der Stufe 1) und zieht über den Haken `taschen` das Inventar ein | `polizei2.js` `festnahme` | ja |
| Polizei II `sieht()` braucht keine Fahndung | `polizei2.js` `sieht` | ja |
| Die Läden haben Türen in `npc-daten.json` (`laeden`: x, y) und Öffnungszeiten in der Wirtschaft (`Wi.offen`); Bank 3, Post 1 sind Läden | `art/karte3/npc-daten.json`, `wirtschaft.json` (327 Läden) | ja |
| Merkmale von Polizei I tragen `vermummt` (Inventar umhüllt `P.merkmale`) | `inventar.js` `verknuepfe` | ja |
