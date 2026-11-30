# Bauzettel Ermittlung – die Stufe vor Fahndung Stufe 1 (Ausbau-Lauf C 10, 30.11.2026) – Paket C10, Fassung 1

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
   - **vermummt vor oder in einem offenen Laden** (auch Bank, Post): Sturmhaube auf (`I.vermummt()`), zu Fuß, bis 8 m vor der Tür eines offenen Ladens (wie `laden_m` in Polizei II) und 3 echte s lang (davor warten) – oder bis 3 m an der Tür (hineingehen).
   - **Waffe sichtbar in der Hand:** eine Schusswaffe (`S.hand()`) oder eine Schlag- oder Stichwaffe (`K.hand() !== 'faust'`), zu Fuß.
   - **Werkzeug an einer fremden Tür:** nur als Schnittstelle `verhalten('werkzeug')` (die Welt hat noch keine Tür, kein Schloss, kein Auto zum Aufbrechen – kommt mit Innenräumen und Autos klauen).
   - Beim Beginn sofort, solange es anhält alle 60 echte s eine Meldung (wie `verdacht_s` im Inventar). Nicht im Auto, nicht gesperrt (Leben), nicht drinnen, nicht in Gewahrsam.
2. **Hinweis:** Erreicht eine Meldung dieser Art die Polizei (Zeuge an der Zelle, Laden, Streife sieht es selbst – Polizei I `meldungen`), ist das ein Hinweis mit Ort, Zeit und Beschreibung (Merkmale beim Verhalten: Kleidung, Auto, vermummt). Polizei I zählt dafür **0 Punkte** (keine Fahndung).
3. **Akte:** Mit dem ersten Hinweis läuft eine Ermittlung (Zustand `ermittlung` sichtbar für die Anzeige). Sie endet 3 Spielstunden nach dem letzten Hinweis (Spielzeit; bei Tempo 30 sind das 6 echte Minuten), mit einer Fahndung (Polizei I übernimmt), mit Festnahme oder Tod.
4. **Streife:** Zu jedem neuen Ort (mehr als 30 m vom letzten, wie `neu_ziel_m` in Polizei I) fährt die nächste freie Streife (Zustand `streife`) im Streifentempo hin (Zustand `ermittelt`), schaut sich 60 echte s um (**A**) und fährt dann wieder Streife. Höchstens eine Streife je Ermittlung (**A**: „eine Streife fährt hin“).
5. **Erkennen und Kontrolle:** Sieht die Streife den Spieler (Erkennweite von Polizei II: 40 m, nachts 24 m, keine Wand) und passt die Beschreibung (Auto gleich, oder Kleidung gleich, oder vermummt gesehen und jetzt vermummt), fährt sie zu ihm. Sie fährt zum Punkt der Fahrbahn neben ihm (wie der Zugriff in Polizei II), die Beamten steigen aus und laufen (3 m/s, bis 30 m vom Wagen); bis 8 m (wie `festnahme_m`) sprechen sie ihn an: **Kontrolle** 10 echte s (**A**). Läuft der Spieler in dieser Zeit mehr als 15 m von der Streife weg oder fährt er weg (Auto schneller als 1 m/s), ist das die Tat `kontrolle_entzogen` (Polizei I, Schwere 1, von der Streife gesehen – doppelt: **Stufe 1**).
6. **Fund** am Ende der Kontrolle (Taschen): Schusswaffe (Polizei II `inventar.waffen`), Ware (`inventar.ware`) oder große Beute (Inventar, ab 5 000 DM wie C8) → **Festnahme** (Polizei II `festnahme()`, Kaution der Stufe 1); Werkzeug oder Sturmhaube (Inventar) → **Hinweis in der Akte** (verlängert nicht, **A**); sonst nichts. Danach kontrolliert diese Ermittlung ihn nicht noch einmal, bis ein neuer Hinweis kommt (**A**).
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
| Laden | bis 8 m vor der Tür 3 s lang, oder bis 3 m (hineingehen); offen nach der Wirtschaft | 8 m = `laden_m` in Polizei II und Leben; 3 s und 3 m **A** (`kontakt_m` 3 in Polizei I) |
| Meldetakt | beim Beginn, dann alle 60 echte s | wie `verdacht_s` im Inventar (C8, Abschnitt 4: „beim Sichtbarwerden, dann alle 60 echte s“) |
| Akte | 3 Spielstunden nach dem letzten Hinweis | Projektinhaber 29.11., 21:5x („3 Spielstunden ohne neue Hinweise“) |
| Streife | eine je Ermittlung, neuer Ort ab 30 m, 60 s umschauen | 30 m = `neu_ziel_m` (Polizei I); eine und 60 s **A** |
| Erkennen | 40 m, nachts 0,6-mal, keine Wand; Beschreibung: Auto, Kleidung oder vermummt | Polizei I `erkennen_m`, `nacht`; vermummt: Projektinhaber („Sturmhaube hilft teilweise“) |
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
