# Bauzettel Nahkampf – Fäuste, Schlag- und Stichwaffen, Umhauen, Geldbörse fällt (Ausbau-Lauf C 3, 28.11.2026, 02:16) – Paket C2

Auftrag 2026-11-28-0212-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Kampf: Regeln und Zahlen ganz – Leben, Nahkampf, Schusswaffen …; Steuerung und Gefühl später mit dem Projektinhaber“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–28.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
`src/k3/nahkampf.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach Läufern, NPC I und NPC II, eigener Zufallsstrang `nahkampf`). Abhängigkeiten nur als Übergabe (F68): Läufer `F` (`fuss.js`), NPC I `N` (Profil, Reaktionen, Wände), NPC II `N2` (Haushalt, Schicht, Erinnerung; darf fehlen), Geld `G` (darf fehlen), Leben `L` (darf fehlen), Rückrufe `inventar()` (Platzhalter-Inventar von Polizei II) und `im_auto()`.
1. **Fünf Nahkampfwaffen als Daten** (Tabelle in 4): Faust (immer da), Schlagring, Baseballschläger, Messer, Machete. Je Waffe: Schaden, Takt (echte Sekunden zwischen zwei Schlägen), Reichweite (m, Mitte zu Mitte), Art (`schlag` oder `stich`), „stößt um“ (nur Baseballschläger).
2. **Besitz steht im Inventar** (eine Wahrheit: `inventar().waffen`, die Liste, die Festnahme und Tod leeren). `nimm(waffe)` legt eine Waffe hinein (Probe: Entwickler-Knopf; der Kauf kommt mit dem Waffenhandel in C3), `waehle(waffe)` nimmt sie in die Hand. Ist die Waffe in der Hand nicht mehr im Inventar, gilt die Faust.
3. **Schlag** `schlag()`: nur zu Fuß und nicht, solange der Kern Leben den Spieler sperrt (Krankenhaus, Gewahrsam, drinnen, Fahrgast) oder er liegt; frühestens einen Takt nach dem letzten Schlag (auch nach einem Luftschlag). **Ziel** ist der nächste Läufer, der nicht umgehauen ist, bis zur Reichweite der Waffe, im Blick (bis 60° neben der Blickrichtung) und ohne Wand dazwischen; gibt es keinen, ist es ein Luftschlag (nichts passiert außer dem Takt).
4. **Leute haben Leben:** 100, Alte 40 (ganze Zahl; es kommt nie von selbst zurück, solange der Läufer in der Blase ist). Ein Treffer zieht den Schaden der Waffe ab, nie unter 0.
5. **Erster Treffer:** Der Läufer wird zur Person (NPC II `befoerdere`, Grund „geschlagen“) und merkt es sich (Erinnerung −60, Freunde erfahren es am Abend). Er entscheidet einmal, ob er **sich wehrt oder flieht**: Alte fliehen immer; sonst wehrt er sich mit der Wahrscheinlichkeit Jähzorn ÷ (Jähzorn + Angst) seines Profils.
   - **Flieht:** Reaktion „fliehen“ von NPC I, weg vom Spieler.
   - **Wehrt sich:** bleibt stehen und schlägt zurück, sobald der Spieler bis 1,5 m heran ist und keine Wand dazwischen liegt – 8 Punkte je Schlag über `leben.js` `schaden(8, 'schlag')`, höchstens ein Schlag je Sekunde, der erste frühestens 1 s nach dem Treffer. Er lässt ab, wenn er 20 s nicht getroffen wurde, wenn der Spieler gesperrt ist (in jeder Runde geprüft, LC3) oder wenn sein Leben auf 30 oder darunter fällt – dann flieht er.
6. **Umstoßen:** Ein Treffer mit dem Baseballschläger wirft den Läufer 2 s zu Boden (liegt, Tempo 0, schlägt nicht), danach macht er weiter (flieht oder wehrt sich).
7. **Umgehauen** (Leben 0):
   - mit Schlagwaffe (Faust, Schlagring, Baseballschläger): liegt 20 echte Sekunden, steht dann mit Leben 30 auf und flieht;
   - mit Stichwaffe (Messer, Machete): **schwer verletzt** – bleibt liegen, bis er außer Sicht aus der Blase fällt (Platzhalter für Tod und Rettungswagen; in C2 stirbt niemand).
   Wer umgehauen ist, kann nicht weiter geschlagen werden.
8. **Geldbörse:** Wer umgehauen wird, lässt mit Wahrscheinlichkeit 0,5 seine Geldbörse fallen – nur, wenn er einen Haushalt hat (NPC II) und heute noch nichts abgegeben hat (dieselbe Regel „was er bei sich hat“ wie beim Raub in NPC II: Betrag nach Schicht aus dessen Tabelle, höchstens was der Topf des Haushalts hat, danach „leer bis zum nächsten Spieltag“). Das Geld geht über `geld.js` aus dem Topf des Haushalts in einen Topf `boerse:<n>`, der am Ort des Opfers liegt. **Aufheben** `hebe_auf()`: bis 2 m, das Geld wird Schwarzgeld im Bargeld des Spielers (wie Beute beim Raub). Steht das Opfer wieder auf oder verschwindet es aus der Blase, bevor die Börse aufgehoben ist, geht das Geld zurück in den Topf des Haushalts. Ein Treffer selbst bringt nie Geld („kein Geld fürs Töten“).
9. **Ereignisse** (für C4; bis dahin nimmt sie niemand wahr): `nahkampf_treffer` (Opfer, Waffe, Schaden), `nahkampf_umgehauen` (Opfer, schwer ja/nein), `geldboerse_faellt`, `geldboerse_genommen` (Betrag); Reichweite 30 m, Dauer 60 Spielsekunden, Auslöser „spieler“. Ein Luftschlag und ein abgelehnter Aufruf melden nichts.
10. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Entwickler-Menü „Nahkampf (Probe)“ (Waffe nehmen und wählen, zuschlagen, Geldbörse aufheben, einen Läufer vor sich stellen), Zettel mit Waffe, Ziel, dessen Leben und Zustand; Sprungpunkte „Test: Nahkampf – …“. Alles Sichtbare ist Platzhalter.

## 2. Was nicht gebaut wird
Tasten, Bewegungen, Trefferbilder, Ton (Steuerung und Gefühl später mit dem Projektinhaber); Kombinationen, Blocken, Konter, Griff, Umgebung, die vier Stile zum Lernen (Sleeping Dogs, San Andreas – Entscheidung 11.11., bleibt offen); Tritt gegen Liegende; Schlagen aus dem Auto oder im Laden; Pfandflasche werfen, Gitarre, Elektroschocker (Wurf- und Fernwaffen: C3); Kauf und Preise der Waffen (C3 Waffenhandel); Tod von Leuten (C3, mit den Schusswaffen); Reaktionen Dritter, Zeugen, Polizei, Fahndung für Körperverletzung (C4); Nachsetzen eines Gegners abseits der Gehweglinie und Gegner mit Waffen (die Läufer sind an ihre Wege gebunden; Crews mit Waffen: C5); Schlagkraft und „steckt ein“ je Typ außer für Alte; Schutzjacke. Keine Änderung an bestehenden Kernen, am Motor, an der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Läufer (`fuss.js`) | `leute`, `lage(m)`, Tempo `m.v` | ein Liegender bewegt sich; ein Läufer bleibt nach dem Aufstehen oder nach dem Kampf für immer stehen; Eintrag für einen Läufer, den es nicht mehr gibt | K5, K6, K10 (Langlauf) |
| NPC I (`npc.js`) | `profil(m)`, `starte(m, 'fliehen', …)`, `frei()` (Wände), `r` (laufende Reaktion, Feld `v0`) | Treffer durch eine Wand; Reaktion merkt sich Tempo 0 eines Liegenden; NPC I ändert sich, ohne dass geschlagen wird | K2, K4, K10 (Gleichlauf mit und ohne Nahkampf) |
| NPC II (`npc2.js`) | `befoerdere`, `vorfall`, `viertel_von`, Tabelle `beute_dm`, Felder `haus`, `schicht`, `leer_bis`, `lass_halt` | Geldbörse von jemandem ohne Haushalt oder zweimal am selben Tag (auch nach einem Raub); Opfer ohne Erinnerung | K4, K8 |
| Geld (`geld.js`) | `topf`, `buche` (Haushalt → Börse und zurück), `buche_schwarz` (Börse → `sp:bar`) | Geld aus dem Nichts oder verloren; Geld für einen Treffer; Börse bleibt für immer liegen; aufgehobenes Geld sauber | K8, K9, K10 (Bilanz im Langlauf) |
| Leben (`leben.js`) | `schaden(8, 'schlag')`, `gesperrt()`, `liegt()` | der Spieler schlägt oder wird getroffen, während er im Krankenhaus liegt, in Gewahrsam sitzt, drinnen oder Fahrgast ist; Leben des Spielers neben dem Kern geführt | K3, K7, K10 |
| Polizei II (`polizei2.js`) | `inventar` (Rückruf) | Waffe in der Hand, die nach Festnahme oder Tod nicht mehr im Inventar ist | K1 |
| Ereignisse (Fundament) | vier Arten, Auslöser „spieler“ | Ereignis ohne Ursache (Luftschlag, abgelehnter Aufruf) | K2, K6, K8 |
| Probe (Motor) | `W.spieler` (Ort, Blick), Läufer der Seite | Schlag trifft jemanden hinter dem Spieler | K2, Ladetest |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Schaden Faust / Baseballschläger | 8 / 21 | `re3-studie.md` 28 (GTA 3: „Faust 8, Schläger 21“) |
| Schaden Messer | 10 | `re3-studie.md` 27 (San Andreas: Messer 10 / 10 / 25) |
| Schaden Schlagring | 11 | **A**: Verhältnis des alten Spiels Schlagring 18 zu Faust 13 (`erfahrung-altes-spiel.json` → WEAPONS [P]) auf Faust 8 |
| Schaden Machete | 26 | **A**: Verhältnis des alten Spiels Machete 30 zu Baseballschläger 24 auf Schläger 21 |
| Takt Faust / Schlagring / Baseballschläger / Messer / Machete | 0,3 / 0,3 / 0,6 / 0,2 / 0,5 s | altes Spiel WEAPONS `rate` 0,34 / 0,28 / 0,55 / 0,24 / 0,5 [P], auf Zehntel gerundet (3 Runden) |
| Reichweite Faust / Schlagring / Messer / Machete / Baseballschläger | 1,2 / 1,2 / 1,3 / 1,6 / 1,7 m | **A**: altes Spiel `range` 0,75 / 0,78 / 0,8 / 1,0 / 1,05 mal 1,6 (so, dass die Faust 1,2 m von Mitte zu Mitte reicht), auf 0,1 m gerundet |
| Blick | bis 60° neben der Blickrichtung | **A** |
| Leben der Leute | 100; Alte 40 | Skala wie der Spieler (`bauzettel-leben-ab.md`); Alte: `re3-studie.md` 26 („steckt ein“ Alter Mann 2,5 → 100 ÷ 2,5) |
| wehrt sich | Jähzorn ÷ (Jähzorn + Angst); Alte nie | `re3-studie.md` 7.2 („Angst gegen Jähzorn … entscheidet über Zurückschlagen oder Flucht“); Formel **A** |
| Gegner: Schaden, Takt, Reichweite | 8 Punkte, 1 s, 1,5 m | Faust 8 wie oben; 1 s und 1,5 m **A** |
| Gegner lässt ab | nach 20 s ohne Treffer; flieht ab Leben ≤ 30 | **A** |
| Umstoßen (Baseballschläger) | 2 s am Boden | altes Spiel: „Baseballschläger (stößt weg)“ (`erfahrungen.md` 6); 2 s **A** |
| Umgehauen | 20 echte s liegen, dann Leben 30 und Flucht | **A** |
| Geldbörse fällt | Wahrscheinlichkeit 0,5 | `erfahrungen.md` 6 [W] („manchmal“); 0,5 **A** |
| Betrag | arm 5–40, einfach 20–120, wohlhabend 50–300 DM, höchstens der Topf des Haushalts; danach leer bis zum nächsten Spieltag | Tabelle `beute_dm` und Regel `leer_bis` aus `npc2.js` (Wahlen Lauf 6, 26.11.) – eine Wahrheit mit dem Raub |
| Aufheben | bis 2 m; wird Schwarzgeld | **A** (2 m); Schwarzgeld wie Raub (`geld.js` `buche_schwarz`) |
| Erinnerung „geschlagen“ | −60 | wie „beraubt“ in `npc2.js`; **A**, dass Schläge gleich schwer wiegen |
| Ereignisse | Reichweite 30 m, Dauer 60 Spielsekunden | wie `raub_passant` (sehen 30 m) in `npc.js`; **A**, bis C4 die Reaktionen baut |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 6; „Ja, Claude entscheidet“, kippbar): „19 Waffen“ – in C2 die fünf für die Hand (Faust, Schlagring, Baseballschläger, Messer, Machete), Gitarre und Wurfwaffen später · „Baseballschläger (stößt weg)“ – bleibt als Umstoßen · „Kein Geld fürs Töten, Portemonnaie fällt manchmal, Betrag nach Schicht“ [W] – bleibt, so gebaut · „Pfandflasche abbrechen“ [W, offen] – offen (C3) · „Tonnen treten“ [K] – offen (braucht Dinge in der Welt) · „Waffenrad“, „Ziellinie“ [K] – offen (Steuerung) · „Gangs tragen Waffen“ – C5 · „Blutflecken bunt“ [W, offen] – offen (Aussehen) · „Nahkampf nach Sleeping Dogs, vier Stile“ (11.11.) – bleibt entschieden, in C2 nicht gebaut (Frage im Kurzstand).

## 5. Prüfung zuerst (`test/k3-nahkampf.cjs`, vor dem Kern; Ausgangswert `art/karte3/nahkampf-ausgangswert.txt`)
Sollwerte in `SOLL` des Tests (F66), Gegenproben als Mutationen in `test/k3-nahkampf-mutationen.cjs` (F65, F68, F73). Kleine Welt mit gebauten Läufern (eigene Gehweg-Kanten, F69) und die große Welt der Probe (`gesamt.js` `baue`, Daten = Objekt D der Gamedesign-Probe, F58).
| Prüfung | Was |
|---|---|
| K1 Waffen und Besitz | fünf Waffen mit Schaden, Takt, Reichweite, Art; `nimm`, `waehle`; Faust immer; Waffe nach Festnahme oder Tod (Inventar leer) → Faust; falsche Aufrufe ändern nichts |
| K2 Ziel | Reichweite je Waffe genau, knapp darunter und darüber; Blick 60° beidseitig und genau; Wand; der nähere von zweien; Umgehauene zählen nicht; Luftschlag ohne Ereignis |
| K3 Takt und Sperren | Takt je Waffe auf die Runde genau (eine Runde zu früh abgelehnt), auch nach Luftschlag; gesperrt in Krankenhaus, Gewahrsam, drinnen, als Fahrgast, im Auto, im Liegen – abgelehnt ändert nichts |
| K4 Treffer und Haltung | Schaden je Waffe, Leben 100 / Alte 40, nie unter 0; Beförderung und Erinnerung −60 einmal; wehrt sich / flieht nach Profil (Anteile über viele Läufer), Alte nie; Flucht weg vom Spieler |
| K5 Umstoßen | nur Baseballschläger; genau 2 s Tempo 0, kein Gegenschlag; danach weiter |
| K6 Umgehauen | Schlagwaffe: genau 20 s, dann Leben 30 und Flucht, geht wieder; Stichwaffe: bleibt liegen, bis aus der Blase; kein Treffer auf Umgehauene; Ereignis mit Daten |
| K7 Gegner | Schlag nur bis 1,5 m (genau, beidseitig) und ohne Wand; 8 Punkte über Leben; Takt 1 s mit Ober- und Untergrenze; lässt ab nach 20 s; flieht ab Leben 30; kein Schlag auf gesperrten Spieler (jede Runde); Tod des Spielers durch Gegner |
| K8 Geldbörse | Anteil 0,5 über viele; Betrag in den Grenzen der Schicht und höchstens der Topf; Haushalt −, Börse +; leer bis Tagesende (auch nach Raub); ohne NPC II oder Geld keine Börse |
| K9 Aufheben und Zurück | 2 m beidseitig und genau; wird Schwarzgeld; nach Aufstehen zurück in den Haushalt; nach Verschwinden zurück; nichts aufzuheben ändert nichts |
| K10 Zustände, Gleichlauf, Langlauf | Prüfsumme zweimal gleich; NPC I/II und Polizei mit und ohne Nahkampf gleich, solange nicht geschlagen wird; Langlauf in der großen Welt: Geld-Bilanz 0, keine Börse ohne Opfer, kein Liegender bewegt sich, niemand steht für immer; Kerne unberührt; Probelauf |
Messgrößen (Feinabstimmung): Treffer und Sekunden bis „umgehauen“ je Waffe (normal, alt), Anteil „wehrt sich“, Schaden am Spieler je Faustkampf, Börsen je Umgehauenem, mittlerer Betrag je Schicht.

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3 | 27.11., 16:31 | Paket C2 (Fäuste, Schlagwaffen, Umhauen, Portemonnaie fällt), „Regeln und Zahlen ganz“, Grenzen der Spur | Stichwaffen (Messer, Machete) mit aufgenommen, weil sie in die Hand gehören |
| `erfahrungen.md` 6, `daten/erfahrung-altes-spiel.json` → WEAPONS | Fassung 1, 13.11. | Liste der Nahkampfwaffen, Takt und Verhältnis der Reichweiten [P], „Portemonnaie fällt manchmal, Betrag nach Schicht“ [W], „Baseballschläger stößt weg“ | Schaden nach den Vorbildern (Skala 100), nicht nach dem alten Spiel; Gitarre, Flasche, Elektroschocker später |
| `re3-studie.md` 7.2, 7.3, 17, 26, 27, 28, 35 | Fassung 2, 11.11. | Faust 8, Schläger 21, Messer 10; Angst gegen Jähzorn; Alte stecken 2,5-mal so viel ein; „Schaden bekommen: kämpfen oder fliehen“ | keine Schlagtabellen mit Zeitfenstern, keine Kombinationen, kein Blocken |
| `vorbilder.md` (Sleeping Dogs) | Fassung 2, 11.11. | – | Konter, Griff, Umgebung, vier Stile nicht gebaut (Abschnitt 2) |
| `verbindungen.md` 2, 3 | Fassung 3 | eine Wahrheit (Leben, Inventar, „bei sich“), Ereignisse in der nächsten Runde, nichts hängt für immer | – |
| `bauzettel-leben-ab.md` | Fassung 2, 27.11. | Skala 100, `schaden()`, Sperren, Ereignis-Maße | – |
| `src/k3/npc2.js` (Raub: `beute_dm`, `leer_bis`), `src/k3/npc.js` (`starte`, `frei`, Profil) | 26.11. / 25.11. | Betrag nach Schicht, Fluchtreaktion, Wände | – |
| `pruefer-vorlage.md` | 15.11. | zweiter Prüfer, Befunde sind Fehler | – |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Ein Läufer bleibt stehen, wenn sein Tempo `v` 0 ist | `src/k3/fuss.js` `schritt` (`m.s += m.v * dt`) | ja; NPC I (`setze`) und NPC II (`halte`) halten Läufer genauso |
| NPC I setzt `v` laufender Reaktionen jede Runde neu und merkt sich das Tempo davor als `v0` | `src/k3/npc.js` `starte`, `setze`, `ende` | ja – deshalb meldet sich der Kern nach NPC I und II an (setzt `v` zuletzt) und hält `v0` laufender Reaktionen eines Liegenden auf dessen Gehtempo |
| Der Blick des Spielers ist der Winkel atan2(dy, dx) | `src/k3/gesamt.js` `kegel0` | ja |
| Haushalte haben die Schichten der Betragstabelle | Objekt D der Gamedesign-Probe (`k3n2.haeuser`) | 3 371 Häuser: einfach 2 986, wohlhabend 285, arm 100 – alle in `beute_dm` |
| `befoerdere` nimmt jeden Grund und gibt den Datensatz mit `haus`, `schicht`, `leer_bis` zurück (oder nichts, wenn die Liste voll ist) | `src/k3/npc2.js` Zeile 94–108 | ja; bei voller Liste (3 000) gibt es keine Börse und keine Erinnerung |
| `buche_schwarz` macht aus jedem Geld Schwarzgeld beim Empfänger | `src/k3/geld.js` Zeile 110–115 | ja (Bilanz „verschmutzt“) |
| Das Inventar von Polizei II ist `{ waffen: [], ware }`, Festnahme und Tod leeren `waffen` | `src/k3/polizei2.js`, `src/k3/leben.js` `tod` | ja |
