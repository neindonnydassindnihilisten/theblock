# Bauzettel Feinabstimmung – Bahn und Bus hinter Autos (Befund G-3), kleine Prüflücken, Monate fern (Gamedesign-Lauf 14, 27.11.2026, 00:3x; Fassung 1) – Paket 10b

Auftrag 2026-11-27-0025-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 („… das Game und einige Mechaniken entwerfen, testen und fine-tunen“). Plan `gamedesign-1125.md` Abschnitt 1: „Feinabstimmung: nur über Messgrößen in Langläufen“; Übergabe Fassung 13, „Nächstes Paket“: (1) G-3 beheben, Messgröße Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick; (2) Prüflücken, soweit klein; (3) Langlauf und Pleiten nur als Vorschlag mit Messung.

## 1. Was gebaut wird
1. **Hinter Autos warten (Befund G-3), `src/k3/oepnv.js`** (gilt für Bus und Bahn, die Bahn erbt): Ein Wagen, der fern ist und laut Fahrplan gerade in den Verkehr kommen dürfte (110–255 m vom Spieler, außer Sicht; am Halt bis 255 m), dessen Platz aber besetzt ist (`platzFrei` des Verkehrs sagt nein), **bleibt fern an dieser Stelle stehen**: seine Verspätung wächst um die vergangene Zeit, die Lage im Fahrplan bleibt gleich. Sobald der Platz frei ist, kommt er dort in den Verkehr (wie bisher). Höchstens **60 echte s** am Stück (danach fährt er fern weiter wie bisher – „nichts hängt für immer“, verbindungen.md 2.12). Zähler `gehalten` (Fälle) und `gehalten_s` (Spielsekunden).
   Bisher fuhr er fern weiter, kam näher als 110 m oder in den Blick und blieb dann bis zum Halt unsichtbar (gemessen: der Wagen war 1,7 echte s lang „außer Sicht im Band“, in dieser Zeit war der Platz besetzt; danach im Blick).
2. **`src/k3/strassenbahn.js`:** im Gleiswechsel-Abschnitt (fahrend fern an der Ankunft) wird nicht gehalten – dort erscheint ohnehin kein fahrender Wagen (Regel aus Lauf 12); dafür `darf_setzen(b, q)` im Bus-Kern (immer ja), die Bahn sagt dort nein.
3. **Prüfung G11 „Hinter Autos (Befund G-3)“** in `test/k3-gesamt.cjs` (vor dem Kern; Ausgangswert `art/karte3/hinterautos-ausgangswert.txt`) und Gegenproben in `test/k3-gesamt-mutationen.cjs`.
4. **Kleine Prüflücken aus Lauf 13** (zweiter Prüfer, „Vorgelegt“), soweit in diesem Lauf: Messen ordnet Meldungen über `daten.tat` zu (statt „letzter Ladenüberfall“) – nur, wenn die Daten das hergeben (Annahme unten). Die übrigen (eigenes Auto, Bestechung, pleiter Laden bei Polizei II, Taxistand, Draufsicht) bleiben vorgelegt, wenn die Zeit nicht reicht.
5. **Monate fern:** Langlauf 12 Spielmonate ohne und mit Spieler (Geld, Wirtschaft, Betriebe), Pleiten je Monat gemessen und mit der Quelle verglichen – **kein Abstimmen ohne Entscheidung** (Pleiten sind eine Frage an den Projektinhaber, G-4).

## 2. Was nicht gebaut wird
Kein Eingriff in `verkehr.js` (Blase, `platzFrei`), `mitfahren.js`, `taxi.js`, Motor, Hauptspieldatei; keine neue Spielregel außer 1.1; Pleiten und Überfall-Schaden werden nicht verstellt (Entscheidung fehlt); Jobs, Aufstieg, Kampf.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Verkehr | `platzFrei`, `neu` (unverändert) | Wagen erscheint auf einem besetzten Platz oder im Blick; Zusammenstoß beim Einsetzen | G11 (H1, H4), G3, G4 |
| Fahrplan (fern) | `vsp`, `lage_fern` | Lage springt; Verspätung wächst ohne Grund (Platz frei oder im Blick); Halten ohne Ende | G11 (H1–H3, H5) |
| Mitfahren, Messen | `busse`, `vsp`, Halte | Warten am Halt länger als Takt + 30 s; Bahn fährt fern am wartenden Spieler vorbei | G11 (L), G7 |
| Straßenbahn | Vererbung, `darf_setzen` | Halten im Gleiswechsel; Bus-Logik anders als vorher, wenn der Platz frei ist | G11 (H6), Prüfungen ÖPNV I / Straßenbahn |

## 4. Regeln mit Zahlen (**A** = Annahme ohne Quelle)
| Regel | Wert | Herkunft |
|---|---|---|
| Halten nur im Band des Erscheinens | fahrend 110–255 m, außer Sicht; stehend am Halt bis 255 m, außer Sicht | ÖPNV I (`erz_m`), unverändert |
| Halten höchstens | 60 echte s am Stück (1 800 Spielsekunden) | **A** – ein Takt der Bahn; verbindungen.md 2.12 („Jeder Wartezustand hat ein Ende“) |
| Lage beim Halten | bleibt bis auf einen Prüfschritt (3 Runden ≈ 1 m) gleich | Folge der Regel (Verspätung = vergangene Zeit) |
| Sollwerte der Prüfung | Warten am Nordtor ≤ 90 echte s (Takt + 30 s) in allen Läufen; am Markt ≤ 150 s; keine Bahn fern bis 30 m am wartenden Spieler | Übergabe Fassung 13 („Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick“), Bauzettel Gesamtwelt Abschnitt 4 |

## 5. Prüfung zuerst (G11 in `test/k3-gesamt.cjs`)
- **H1 gebaut, Bahn:** fern 112–125 m vor dem Spieler am Nordtor, außer Sicht, ein stehendes Auto 5 m vor ihr auf dem Gleis (festgehalten). Soll: sie bleibt fern stehen (Lage ±1,5 m über 20 echte s), Verspätung +20 s (±0,2 s), nie nah auf besetztem Platz; nach dem Wegnehmen des Autos binnen 1 echter s nah, an der gehaltenen Stelle (±3 m), außer Sicht; danach steht sie am Halt. Ohne Halten (Ausgangswert): sie kommt nie in den Verkehr und fährt fern am Spieler vorbei.
- **H2 Ende:** Auto bleibt 75 s – gehalten 60 s (±0,5 s), danach fährt sie fern weiter (Lage ändert sich).
- **H3 im Blick:** wie H1, aber der Spieler schaut hin (Wagen im Blickkegel) – kein Halten (Lage läuft weiter, Verspätung bleibt).
- **H4 Bus:** wie H1 mit einem Bus am Markt (Linie 1).
- **H5 am Halt:** fern stehend am Halt, außer Sicht, Auto auf dem Haltepunkt – bleibt am Halt, solange es dort steht (Verspätung wächst), danach nah am Halt.
- **H6 Gleiswechsel:** fahrend fern im Gleiswechsel-Abschnitt mit besetztem Platz – kein Halten.
- **L Langlauf:** 12 Läufe am Nordtor (hingehen über 250 m, 8–21 Uhr, Tag 0–2) und 6 am Markt (Bus): Warten ≤ 90 bzw. 150 echte s, keine Bahn fern bis 30 m am Wartenden.
Gegenproben als Mutationen (F65) von `oepnv.js` und `strassenbahn.js`, je Zahl und Bedingung eine, im selben Modus (F73), jede vorher auf Wirkung geprüft (F72).

## 6. Was unbemerkt falsch sein kann
- Halten verschiebt nur die Verspätung, aber `lage_fern` rechnet am Endhalt mit dem Puffer – Lage könnte springen (H5, L).
- Ein gehaltener Wagen wird vom nächsten Wagen derselben Linie eingeholt (beide fern an derselben Stelle) – beim Einsetzen sperrt der erste den zweiten (`platzFrei`), der zweite hält dahinter. Gemessen in L (Zusammenstöße, Geister).
- Mitfahren, Vorspulen und `hierher` lesen `vsp` – Halten wirkt nur fern, Fahrgäste sitzen in nahen Wagen (G8 unverändert).

## Quellen
- `docs/plan/uebergabe-gamedesign.md` (Fassung 13, 26.11., Lauf 13): „Nächstes Paket … (1) Befund G-3 beheben (Bahn – und Bus – an der nächsten freien Stelle hinter Autos einsetzen, mit Verspätung; Messgröße: Warten am Nordtor ≤ 90 s, keine unsichtbare Bahn am Halt im Blick)“.
- `docs/plan/bauzettel-gesamt-gd.md` (Fassung 2, 26.11.): Befund G-3, Sollwerte Abschnitt 4.
- `docs/plan/verbindungen.md` (Fassung 3): 2.12 („Nichts hängt für immer: Jeder Wartezustand hat ein Ende“), 3 („Leute oder Autos entstehen, verschwinden oder springen im Bild“), 1 (GTA 2: „Den Bus gibt es nur, wenn eine Haltestelle im Bild ist“).
- `docs/plan/verkehr.md`: Regel 11 („Neue Autos erscheinen nur außerhalb des Bildes“).
- `docs/plan/erfahrungen.md` 4 („eine echte Linie, die ihre Runde fährt, an Haltestellen hält, man wartet, steigt ein“).
- `docs/plan/bauzettel-oepnv-gd.md`, `bauzettel-strassenbahn-gd.md` (Stand 26.11.): Band des Erscheinens 110–255 m, Gleiswechsel.
- Fehlerliste F56, F65–F75 (`arbeitsregeln.md`, Stand 26.11., Lauf 13).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| G-3 kommt vom besetzten Platz (`platzFrei`), nicht vom Blick | Diagnose `saat 105` am Nordtor (12 Läufe, Zeitleiste je Bahn): Bahn 1,7 echte s im Band außer Sicht, `platzFrei` nein, danach im Blick bis zum Halt | **teils**: in diesem Fall Platz, dann Blick – Halten im Band löst es, wenn der Wagen außer Sicht bleibt (bei 255 m reicht der Blick nicht so weit, 240 m) |
| Ein Bus/eine Bahn fern, der gehalten wird, ist für niemanden sichtbar | Fern zeichnet der Motor nichts (nur Wagen im Verkehr) | gelesen in `oepnv_probe.js` / `strassenbahn_probe.js` (Zeichnen nur über `V.autos`) – vor dem Bau nachsehen |
| `vsp` wird nur fern gelesen | `mitfahren.js`, `taxi.js`, `gesamt.js` nach `vsp` durchsucht | vor dem Bau nachsehen |
