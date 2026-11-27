# Bauzettel Feinabstimmung, Teil 2 – Prüflücken (Gamedesign-Lauf 15, 27.11.2026, 03:20; Fassung 1) – Paket 10b, Teil 2

Auftrag 2026-11-27-0318-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 („… entwerfen, testen und fine-tunen“). Übergabe Fassung 14, „Nächstes Paket“: Prüflücken des zweiten Prüfers aus Lauf 14 (3.2–3.10, 2.8) und Lauf 13 (M2, M3, M4, M7, Messen über `daten.tat`), je mit Szene und Gegenprobe.

## 1. Was gebaut wird
1. **Prüfung G12 „Prüflücken (Lauf 13/14)“** in `test/k3-gesamt.cjs` (vor jeder Änderung am Kern; Ausgangswert `art/karte3/pruefluecken-ausgangswert.txt`), Fälle P1–P9 (Abschnitt 5), Gegenproben in `test/k3-gesamt-mutationen.cjs` (Q01 …).
2. **Nur wo G12 einen Fehler zeigt, wird der Kern berichtigt** – keine neue Spielregel. Erwartet nach dem Lesen des Codes (Abschnitt „Annahmen“): (a) Messen ordnet jede Meldung dem letzten Ladenüberfall zu statt der gemeldeten Tat (`gesamt.js`); (b) ein verspäteter Bus, der am Endhalt stehend eingesetzt wird, bekommt als Ankunft „Plan + Verspätung nach Abzug des Puffers“ – er fährt dann sofort ab, statt 8 s zu stehen (`oepnv.js`, Befund 2.8).

## 2. Was nicht gebaut wird
Keine neue Spielregel, keine geänderte Zahl; kein Eingriff in `verkehr.js`, `fahren.js`, Motor, Hauptspieldatei; Pleiten und Überfall-Schaden bleiben (Entscheidung fehlt). Jobs, Aufstieg, Kampf.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Polizei I → Messen | Ereignis `polizei_meldung` (`daten.tat` = Nummer des Tat-Ereignisses) | Messgröße „Tat → Meldung“ gegen die falsche Tat gerechnet | P1 |
| ÖPNV I (Fahrplan fern → Bus nah am Endhalt) | `lage_fern`, Puffer, `setze`, `halt_an` | Bus erscheint stehend und fährt ohne Halt ab; Verspätung wächst außerhalb des Bands | P2, P3 |
| ÖPNV I → Verkehr | `platz()` (Lücke, Aufholen, Bögen davor, Kasten mit Rand), Festhängen (`verkehr.js` Regel 18) | Wagen auf besetztem Platz; Wagen hängt für immer (Schutz vor der Blase verhindert das Abräumen beim Festhängen) | P4, P5 |
| Zusammenbau → Polizei II | `auto()`, `lackiere()`, `offen()` | Lackieren ändert das Auto nicht; Kleidung im pleiten Laden | P6, P8 |
| Zusammenbau → Polizei I ← Leute II | `schweigt()` | Bestochener Melder meldet trotzdem | P7 |
| Taxi (Stand) | `sichtbar` | Taxi rückt im Blick nach | P9 |

## 4. Regeln mit Zahlen (alle schon gebaut; **A** = Annahme ohne Quelle)
| Regel | Wert | Herkunft |
|---|---|---|
| Halt am Endhalt | 8 echte s ab der Ankunft (nie vor Plan) | ÖPNV I (`halt_s`) |
| Lücke hinter dem Heck | 8 m + 2,5 s × (Tempo des Nachfolgers − Tempo des Wagens) | `oepnv.js` `luecke_m` (wie `platzFrei`) |
| Bögen davor | Heck bis 40 m am Spuranfang → keiner in den Bögen hinein | `muendung_m` |
| Kasten | Wagen + 1 m Rand gegen jeden Kasten (Toleranz des Verkehrs 0,15 m) | `rand_m` (**A**), `verkehr.js` `ueberlappen` |
| Festhängen | wer im Verkehr länger als 45 s wartet und außer Sicht ist, wird abgeräumt – auch ein geschützter Bus | `verkehr.js` Regel 18 |
| Taxistand | Nachrücken nach 5 Spielminuten, nur ungesehen | Taxi (`nachruecken_s`) |
| Sollwerte der Prüfung | Toleranzen P2 ±0,2 s, P3 Lage ≥ 5 m in 5 s und Verspätung ≤ 0,2 s, P4 Abstände (7/9,5 m; 40/47 m; Heck 30/41 m; Spalt 0,5/1,3 m), P5 abgeräumt nach 45–50 s, Lage danach ≤ 15 m, P9 30 s im Blick, 3 s außer Sicht | **A** (Messvorschrift) |

## 5. Prüfung zuerst (G12)
- **P1 Messen ordnet die Meldung der Tat zu:** Überfall am Kiosk (Sprungpunkt), sofort danach ein zweiter Überfall an einem Laden über 150 m entfernt, weggehen; jede Meldung muss in Messen die Zeit seit *ihrer* Tat tragen (aus der Ereignisnummer, ±0,15 Spielminuten). Fall leer, wenn keine Meldung zur ersten Tat nach der zweiten kommt (F69).
- **P2 Puffer am Endhalt (2.8):** Bus 40 echte s verspätet, kommt fern am Endhalt an, wird dort stehend eingesetzt (Spieler 100–200 m entfernt, schaut weg) – steht 8 s (±0,2 s), bevor er abfährt.
- **P3 Warten endet außerhalb des Bands (3.2):** Bus wartet fern hinter einem Auto, der Spieler geht 400 m weg (Wagen außerhalb des Bands) – binnen 5 s läuft die Lage weiter (≥ 5 m), die Verspätung wächst in dieser Zeit höchstens 0,2 s.
- **P4 Platz für den ganzen Wagen (3.5–3.9), beidseitig:** am Bus-Kern direkt gefragt, auf einer geraden Spur einer Linie, ohne anderen Verkehr: Auto steht 7 m hinter dem Heck → nein, 9,5 m → ja; Auto 10 m/s schneller 28 m hinter dem Heck → nein, 35 m → ja; Heck 30 m am Spuranfang mit Auto im Bogen davor → nein, Heck 41 m → ja; Auto neben dem Kasten mit 0,5 m Spalt → nein, 1,3 m → ja, überlappend → nein.
- **P5 Festhängen trotz Schutz (3.10):** Bus im Verkehr 150–200 m vor dem Spieler, außer Sicht, steht hinter einem festgehaltenen Auto – nach 45–50 s vom Verkehr abgeräumt, danach fern (kein Geist), Lage im Fahrplan bis 15 m an der Stelle, wo er stand.
- **P6 Eigenes Auto, Lackierer (M2):** im Auto gesehen (Beschreibung = Auto), an einer offenen Werkstatt lackieren, 30 Spielminuten – das Auto hat eine andere Farbe, die Beschreibung passt nicht mehr.
- **P7 Bestochener Melder (M3):** nach dem Überfall am Kiosk einen Zeugen, der melden geht, bestechen – er meldet nicht (90 echte s), Fall leer ohne Melder oder ohne angenommene Bestechung.
- **P8 Pleiter Kleidungsladen (M4):** Kleidung kaufen geht; nach „Pleite erzwingen“ desselben Ladens nicht mehr.
- **P9 Taxistand (M7):** am Stand einsteigen, losfahren, sofort aussteigen – der Platz bleibt 30 echte s im Blick leer; außer Sicht rückt binnen 3 s ein Taxi nach.
Nicht als eigener Fall (am Code geprüft, Gegenprobe könnte nichts ändern – F72a): Rücksetzen des Wartens nach dem Einsetzen und um 23 Uhr – beides setzt die nächste Prüfung ohnehin zurück (`t − letzte > 1 echte s`). Spurwechsel beim Einsetzen: nur, wenn die Zeit reicht (P10).

## 6. Was unbemerkt falsch sein kann
- P2: der Bus kommt fahrend nah statt stehend (dann prüft der Fall nichts) → Fall leer, wenn er nicht stehend eingesetzt wurde.
- P7: Bestechung kann abgelehnt werden, der Zeuge meldet dann „Bestechung“ → Fall leer.
- P4: das Auto neben dem Kasten liegt auf einer fernen Spur und ist nur verschoben (`quer`) – gilt für Kasten und Sicht wie ein echtes Auto (`koerper` verschiebt Front und Heck).

## Quellen
- `docs/plan/uebergabe-gamedesign.md` (Fassung 14, 27.11., Lauf 14), „Nächstes Paket … Prüflücken des zweiten Prüfers Lauf 14 (3.2–3.10 …); Puffer am Endhalt beim Einsetzen (2.8). (3) Prüflücken aus Lauf 13: Messen ordnet Meldungen über `daten.tat` zu …, Szene im eigenen Auto (Merkmale, Lackierer), bestochener Zeuge schweigt, pleiter Laden bei Polizei II, Taxistand“.
- `docs/plan/bauzettel-feinabstimmung-gd.md` (Fassung 2, 27.11.), „Zweiter Prüfer“, „Vorgelegt“; `docs/plan/bauzettel-gesamt-gd.md` (Fassung 2, 26.11.), „Zweiter Prüfer“ (M2, M3, M4, M7).
- `docs/plan/verbindungen.md` (Fassung 3): 2.12 („Nichts hängt für immer: Jeder Wartezustand hat ein Ende (Zeitgrenze, Ausweichplan, zuletzt Entfernen außer Sicht)“), 3 (Uhr und Stufen: „Leute oder Autos entstehen, verschwinden oder springen im Bild“).
- `docs/plan/gamedesign-1125.md` (Stand Lauf 14): Abschnitt 1 („Feinabstimmung: nur über Messgrößen in Langläufen“), Wahlen Lauf 9, 11, 14.
- Fehlerliste F56, F65–F76 (`arbeitsregeln.md`, Stand 27.11., Lauf 14).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Die Meldung trägt die Nummer der Tat | `polizei.js` Zeile 135–159 gelesen: `tat(e)` → `key: e.nr`; Ereignis `polizei_meldung` mit `daten.tat = T.key` | **bestätigt** – Messen (`gesamt.js` Zeile 103) nimmt trotzdem den letzten Ladenüberfall |
| Der Puffer verschiebt die Ankunft beim Einsetzen am Endhalt | `oepnv.js` Zeile 142 (Puffer zieht `vsp` ab) und 199 (`t_an = runde + vsp + an`) durchgerechnet: Ankunft erscheint um den Puffer (Wende 20 s − Halt 8 s = 12 s) früher; ist der Bus mindestens 20 s verspätet, ist auch `ab_plan` vorbei → er fährt in der nächsten Prüfung ab | **zu messen** (P2, Ausgangswert) |
| Rücksetzen nach dem Einsetzen und um 23 Uhr kann nichts ändern | `halte_zurueck` beendet ein Warten, dessen letzte Prüfung über 1 echte s her ist; nah und im Depot läuft keine Prüfung | **bestätigt am Code** – keine eigene Gegenprobe (F72a) |
| Der Schutz vor der Blase (`steht = 0`) hindert das Abräumen beim Festhängen nicht | `verkehr.js` Zeile 336 liest `warten`, nicht `steht` | **bestätigt am Code**, gemessen in P5 |
| Die Werkstätten und Kleidungsläden von Polizei II sind Läden von Betriebe | Daten der Probe: `k3p2.klamotten[].id`, `werkstaetten[].id` = `L…` | **bestätigt** (Stichprobe L013, L236) |
