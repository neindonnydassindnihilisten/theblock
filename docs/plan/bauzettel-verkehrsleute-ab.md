# Bauzettel Verkehr ↔ Leute, Spur B – Paket B4 „Passanten reagieren auf Autos und Unfälle“ (Fassung 2, 29.11.2026, 00:3x nach dem zweiten Prüfer; Fassung 1 28.11., 23:3x; Auftrag 2026-11-28-2325-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 und Nachtrag 4 (`ausbau-1127.md`): „Mit NPC Dynamik meine ich, dass die Passanten beispielsweise auf Autos und Unfälle reagieren, oder auf Dinge die jobspezifisch passieren.“ (27.11., 16:30). Anweisung `ausbau-lauf-b.md` Schritt 6: „Hupen, zu schnelle und zu nahe Autos, Beinahe-Unfälle, Zusammenstöße im Verkehr: ausweichen, schimpfen, gaffen, helfen, Polizei rufen; als Ereignisse an npc.js über dessen Schnittstelle, Änderungen dort nur markiert“. Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

Kern: `src/k3/verkehrsleute.js` (neu, Stufe `folgen`, Zufallsstrang `verkehrsleute`). **`npc.js` bleibt unverändert** (Wahl W28): der Kern nutzt nur die Schnittstelle von NPC I an der Instanz – `profil(m)`, `frei()`, `nacht()`, `R`, `r` (laufende Reaktionen), `starte(m, art, schwere, ort, ev, dauer)` – so wie NPC II und Polizei I. Dadurch bleiben `k3-npc`, `k3-npc2`, `k3-polizei`, `k3-polizei2` (die `npc.js` als unberührt prüfen) ohne Änderung gültig. Prüfung: `test/k3-verkehrsleute.cjs` (vor dem Kern), Gegenproben `test/k3-verkehrsleute-mutationen.cjs`. Probe: `tools/karte3/verkehrsleute_probe.js` in `dist/der-block-karte3-probe-b.html`; markierte Stelle in `gesamt.js`.

## 1. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Verkehr → Kern (Erkennen) | liest `V.autos`, `koerper`/`kasten`, `ueberlappen`, `fussHindernisse`, `hindernisse`, `hindernis()`, `amRot`, `a.warten`, `a.fahrstil`, `a.einsatz`, `V.z.zusammenstoss`/`V.stoesse`, Bordsteinplätze (`parkGitter`, `belegt`) | Ereignis ohne Anlass; ein Anlass ohne Ereignis; derselbe Anlass jede Runde neu (Flut, Grenze 200 je Spielminute); Hupen in der Schlange an Rot | L1–L6 je Anlass eine Szene mit Gegenstück |
| Spieler-Auto → Kern | Übergabe `spieler_auto()` → `{x, y, a, l, b, v}` oder `null` (Probe: Wagen des Motors `imAuto`; Node: Testwagen) | zu Fuß „Raser“; ein Sprung zählt als Fahrt | L2, L3 (zu Fuß, Sprung) |
| Kern → Ereignisse | `welt.ereignisse.melde(art, …)` mit `hupen`, `raser`, `beinahe`, `unfall`, `angefahren`, `sirene`; `daten` {wer, auto, ziel, opfer, v} | Ereignis, das NPC I oder Polizei als Verbrechen lesen (keine Fahndung aus diesen Arten in B4) | L7 (Polizei: keine Tat, keine Meldung) |
| Kern → Leute (Reagieren) | Wahrnehmung wie NPC I (Sichtweite, Blickfeld ±100°, Wand, nachts × 0,6, hören durch Wände halb), Reaktion über `starte()` mit Anzeige `r.zeige` (schimpft, hilft, ruft Polizei, liegt) | Reaktion ohne Wahrnehmung (Wand, zu weit); eine laufende wichtigere Reaktion wird überschrieben (Rang: Schwere wie NPC I); ein Melder der Polizei wird unterbrochen; Kettenreaktion (Panik) | R1–R6 |
| Kern → Polizei (später B5) | `unfall_meldung` {ereignis, nr} – Polizei I hört es nicht | Fahndung nach einem Unfall in B4 | L7 |
| Gesamtwelt, Probe | `gesamt.js` baut den Kern nach NPC I und Polizei (markiert); Probe mit Knöpfen und Sprungpunkten | Probe ohne Kern; andere Kerne ändern ihren Lauf, solange nichts passiert | Ladetest; Gleichlauf G1 (ohne Anlass gleiche Prüfsumme wie ohne Kern) |

## 2. Was, was nicht, Grenzen, woran fertig
**Anlässe (Erkennen, alle Zahlen Wahl W29, entschieden nach Vorschlag, 27.–29.11., kippbar):**
- **Hupen (Verkehr):** ein Wagen steht (unter 0,5 m/s) (a) seit 6 s vor einem Läufer auf der Fahrbahn bis 8 m vor ihm → Ziel dieser Läufer; (b) seit 4 s vor dem Spieler bis 12 m → Ziel Spieler; (c) wird ungeduldig (`warten` über `geduld_s` seines Fahrstils, B3c) hinter einem stehenden Vordermann, ohne dass er oder sein Vordermann vor Rot an der Linie wartet → ohne Ziel. Je Wagen höchstens einmal je 10 s. In echt nur bei Gefahr erlaubt (StVO § 16 Abs. 1, Wortlaut aus dem Gedächtnis, nicht nachgelesen); gehupt wird trotzdem, im Spiel wie in GTA (verkehr.md Regel 9 „hupen“).
- **Hupen (Spieler):** `hupe()` (Probe: Taste G im Auto, wie das Horn des Motors) → Ziel der nächste Läufer bis 15 m vor dem Wagen (±30°); höchstens einmal je 1 s.
- **Sirene:** Wagen mit `a.einsatz` (B3b) alle 4 s.
- **Raser:** Spieler-Auto ab 15 m/s (54 km/h, über 50 innerorts) mit einem Läufer bis 8 m neben der Bahn; höchstens einmal je 2 s.
- **Beinahe-Unfall:** (a) Spieler-Auto ab 5 m/s, der Kasten kommt einem Läufer bis 1,0 m nahe, ohne ihn zu treffen → Ziel der Läufer (je Läufer einmal je 5 s); (b) Spieler-Kasten bis 0,6 m an einem Wagen des Verkehrs bei mindestens 4 m/s Unterschied, ohne Berührung → dazu hupt der andere (Ziel Spieler); (c) ein Wagen des Verkehrs bremst stärker als 6 m/s² mit einem Läufer auf der Fahrbahn bis 10 m vor sich → Ziel der Läufer.
- **Zusammenstoß (`unfall`):** Spieler-Kasten berührt einen Wagen des Verkehrs (je Paar einmal je 10 s) oder einen geparkten Wagen ab 2 m/s; ein Zusammenstoß im Verkehr selbst (`V.z.zusammenstoss` steigt – soll nie sein) am Ort des Stoßes.
- **Angefahren:** Spieler-Kasten trifft einen Läufer (Punkt mit 0,3 m) ab 2 m/s → `opfer` = Läufer (je Läufer einmal je 10 s).

**Reaktionen (Gewichte Wahl W30; Wahrnehmung Wahl W31):**
| Art | Schwere (Rang) | hören / sehen (m) | Ziel (dem es gilt) | übrige, die es sehen | übrige, die es nur hören |
|---|---|---|---|---|---|
| hupen | 1 | 40 / 30 | schimpfen (Jähzorn), schauen, auf der Fahrbahn: wegeilen (fliehen 3 s) | schauen 25, sonst nichts | schauen 15 |
| sirene | 1 | 150 / 60 | – | schauen 60 | schauen 40 |
| raser | 1 | 20 / 30 | – | schauen, schimpfen (Jähzorn × 0,3) | schauen |
| beinahe | 2 | 25 / 30 | schimpfen, schauen, fliehen (Angst × 0,4); weicht er gerade aus (NPC I), schimpft er danach | schauen, gaffen, schimpfen (Jähzorn × 0,2) | schauen |
| unfall | 2 | 60 / 50 | – | gaffen, helfen, Polizei rufen, fliehen (Angst × 0,15), schauen | schauen, gaffen |
| angefahren | 3 | 25 / 40 | Opfer: liegt (Platzhalter, 20 s; Leben und Verletzung sind Spur C) | wie unfall, helfen doppelt | schauen, gaffen |
- **schimpfen** = stehen und zum Anlass schauen, 3–6 s (Anzeige „[schimpft]“, Sätze Platzhalter); **helfen** = hingehen bis 5 m und dort stehen (wie „einmischen“ in NPC I, 20 s), Alte nicht; **Polizei rufen** = wie „melden“ in NPC I weggehen (60 s), das erste je Unfall meldet `unfall_meldung` (Polizei kommt erst mit B5).
- Wer bei der Polizei gerade meldet (Polizei I, Melder), reagiert nicht. Keine Panik aus diesen Arten (Wahl W31).
- **Was nicht:** kein Schaden an Autos, kein Fahrer steigt aus (B7), keine Polizei kommt (B5), keine Verletzung (Spur C), kein Ton, keine Sätze (Platzhalter), keine Änderung an `npc.js`, `fuss.js`, `verkehr.js` in B4.
- **Bilder:** keine. Anzeige in der Probe: Kästchen über den Köpfen in den Farben der NPC-Probe, neu: lila schimpft, grün hilft, weiß liegt.
- **Grenzen:** Der Spieler-Wagen ist ein Kasten aus Mitte, Richtung, Länge und Breite des Motors (`imAuto`); die Fahrphysik (`fahren.js`) kennt diese Ereignisse nicht. Ohne Grafikkarte kann ich nicht sehen, ob die Kästchen lesbar sind.
- **Woran fertig:** `k3-verkehrsleute` alle grün, alle Gegenproben rot; `k3-npc`, `k3-npc2`, `k3-polizei`, `k3-polizei2`, `k3-fuss`, `k3-gesamt` nicht schlechter als der Ausgangswert; Probe lädt mit Sprungpunkten „Test: Verkehr B – …“; zweiter Prüfer ohne offenen Befund.

## Quellen
| Quelle | Stand | Was daraus gilt |
|---|---|---|
| Projektinhaber 27.11., 16:30 (Nachtrag 4) und `ausbau-lauf-b.md` Schritt 6 | 28.11. | Anlässe und Reaktionen (Liste oben) |
| `verbindungen.md` Abschnitt 1 (GTA V: „schockierende Ereignisse … Autounfall, … Fahren auf dem Gehweg, verrückter Fahrer, … Hupe, … Sirene, … jemand angefahren“; „Wie stark und wie weit jedes wirkt, steht in den Quellen nicht“), Abschnitt 4 („springt zur Seite bei Hupen, gafft beim Unfall, flieht bei Vollgas auf dem Gehweg“), Abschnitt 5 Punkt 5 („Verkehr meldet und hört Ereignisse (Unfall, Vollbremsung, Hupen, Stau, Blaulicht …)“) | Fassung im Zweig | Arten; Reichweiten sind Wahl (W31) |
| `re3-studie.md` 7.2 (Angst, Jähzorn, Gesetzestreue; „Ausweichen: Schritt zur Seite oder Hechtsprung vor Autos“; Sprech-Anlass „verärgert als Fahrer“), 11 (Rang, Rückkehr zum Alltag), 12 („fast überfahren“ als Ereignis; Entscheidungstabellen je Auslöser) | 11.11. | Rang über Schwere, Gewichte nach Profil, „fast überfahren“ = beinahe |
| `npc-system.md` 1 (GTA V/RDR 2: Reaktionen auf „zu nah“, „Auto angefahren“) | Fassung 2 | Arten |
| `gamedesign-1125.md` Wahlen Lauf 5 (Wahrnehmung, Gewichte, Ausweichen, Panik nur ab Schwere 2), Lauf 7 (Melder) | im Zweig gelesen 28.11. | Wahrnehmung wie NPC I; Melder nicht stören |
| `verkehr.md` Regel 9 („Reaktiv: bremsen für Fußgänger, hupen …“) | Fassung 4 | Hupen der Wagen |
| StVO § 16 (Schallzeichen nur bei Gefährdung bzw. beim Überholen außerorts) | Suche 28.11.: nur Trefferliste gelesen (gesetze-im-internet.de/stvo_2013/__16.html), Wortlaut aus dem Gedächtnis – **nicht nachgelesen** | Hupen ist im Spiel häufiger als erlaubt (W29) |
| Helfen bei Unfällen: Suche 28.11. ohne belastbare Zahl (Umfragen zu Erste-Hilfe-Kenntnissen, keine Beobachtung, wie viele helfen) | – | Gewichte helfen/gaffen sind Wahl ohne Quelle (**A**) |

## Annahmen (vor dem Bau an den Daten prüfen)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | NPC I hört nur seine eigenen Arten (`Object.keys(ARTEN)` in `verbinde`); neue Arten erreichen ihn nicht | gelesen `npc.js` Zeile `verbinde` | stimmt → eigene Wahrnehmung im Kern nötig |
| A2 | Polizei I hört nur `zeuge_will_melden` und die Verbrechen aus ARTEN von NPC I | gelesen `polizei.js` Zeile 63 | stimmt → neue Arten erzeugen keine Tat |
| A3 | `starte()` geht mit fremder Art nur, wenn `dauer` übergeben wird (sonst `R.dauer[art]`); Bewegung, Blick und Rückweg hängen an den Arten `fliehen`, `melden`, `einmischen` (BEWEGT) und `gaffen`, `schauen` (STEHT) | gelesen `npc.js` `starte`, `setze`, `lage` | stimmt → schimpfen = „schauen“, helfen = „einmischen“, Polizei rufen = „melden“, liegt = „gaffen“, jeweils mit `r.zeige` |
| A4 | Läufer auf der Fahrbahn stehen in `V.fussHindernisse` (`fuss` = Nummer) | gelesen `fuss.js` | stimmt |
| A5 | Der Spieler ist für den Verkehr `V.hindernisse` [{x, y, r: 2,4 im Auto}] (Motor) | gelesen `welt_motor.html` (`verkehrSchritt`) | stimmt |
| A6 | Wagen des Motors: `x`, `z` (= y der Karte), `b` (Richtung: vorwärts = (sin b, −cos b)), `v`, `L`, `B` | gelesen `welt_motor.html` (`karren`, `autoSetzen`, `autoFrei`) | stimmt |
| A7 | Polizei I lässt einen Melder bei jeder Reaktion außer „melden“ stehen (`weiter`, Zeile 101/243) | gelesen | stimmt → Melder auslassen |

## Fassung 2 (29.11., 00:3x): Behebung der 22 Befunde des zweiten Prüfers (`art/karte3/ausbau-b/b4-zweiter-pruefer.md`)
- **Hupen:** vor Läufer und Spieler nie, solange der Wagen selbst an Rot wartet (`amRot` seiner Spur); Ungeduld mit eigener Uhr, die nur zählt, wenn er steht und nicht an Rot (vorher das Warten des Verkehrs mit der Rotzeit: Hupen im ersten Grün); nicht vor einem Läufer, der angefahren liegt.
- **Raser:** über 1,2 × Tempo der nächsten Spur bis 10 m, ohne Spur dort (Gehweg, Platz) über 8 m/s; nur Läufer neben oder vor dem Wagen. **Rempler:** Zusammenstoß unter 4 m/s Unterschied ist eine eigene Art (Schwere 0,5, Hörweite 20 m; die meisten schauen nur).
- **Tempo als Vektor:** rutscht das Spieler-Auto quer, zählt die ganze Bewegung (Probe: vx, vy der Fahrphysik).
- **Wagen des Verkehrs:** fährt er einen Läufer auf der Fahrbahn an → `angefahren` (vom Verkehr); streift er einen Geparkten → `rempler` (beides soll nie sein; jetzt mit Ereignis). Sirene: Läufer auf der Fahrbahn bis 30 m sind Ziel und eilen weg.
- **Polizei rufen:** mit den Zellen von Polizei I (`telefon`: Entfernungsfeld, Zellen und Wache) geht der Rufende zur nächsten Zelle (Haken an der Instanz der Läufer wie Polizei I), telefoniert 4 s und meldet dort `unfall_meldung` (das erste je Unfall). Gibt er nach 60 s auf, meldet er nicht.
- **Opfer:** liegt auch auf dem Übergang 20 s (Tempo 0), danach geht es weiter.
- **Schweren:** 0,5 (hupen, sirene, raser, rempler), 1,5 (beinahe, unfall), 2,5 (angefahren) – zwischen denen von NPC I, damit Verbrechen gleicher Stufe eine Reaktion auf den Verkehr unterbrechen (Zeugen bleiben Zeugen).
- **Prüfung Fassung 2:** Szenen an Rot (Läufer, Spieler, erster Grün-Schritt), Panne allein, Spieler 25 m vorn, nur ein Läufer 18 m vor dem Hupenden, Raser ohne Spur und dahinter, Rempler, fahrende Wagen (gleich schnell, entgegen), quer rutschend, Taxi, zweimal am selben Läufer, drei Wagen (zwei Paare), Wagen fährt Läufer an, Wagen streift Geparkten, Ziele der Sirene, Opfer auf dem Übergang, Verhalten passt zur Anzeige (stehen/gehen nach 1 s, statt nur `r.zeige` zu lesen), Weg zur Zelle (Polizei I, `rest`), Meldung an der Zelle, Wahrnehmung im Schritt des Kerns und Grenzfälle ausgenommen (R2 kippte vorher ohne Fehler im Kern), Anteile auch je Band von Jähzorn und Angst, 700 Ereignisse tags und nachts, Dauer auch für flieht und gafft, R4 mit 40 Läufern, Verbrechen unterbricht Reaktion auf Hupen, L8 mit dir auf der Fahrbahn und Abstand je Wagen.
- **Was weiter nicht (Fragen im Kurzstand):** Polizei kommt nicht (B5); Einsatzwagen nur über den Probe-Knopf (B5 setzt `a.einsatz`); Ausweichen vor Wagen des Verkehrs gibt es nicht (sie fahren nicht auf Gehwege); Fahren auf dem Gehweg ist nur über die Grenze „ohne Spur 8 m/s“ erfasst; Zufall: Fliehen würfelt Tempo und Tür im Strang von NPC I. Nicht durch eine Gegenprobe gedeckt: „nicht vor einem Liegenden hupen“, „Raser im Sprung“, Dauer des Wegeilens auf der Fahrbahn (3 s).
- **Grenze:** In der Probe meldet sich der Kern nach „Messen“ an (W32).
