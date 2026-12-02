# Bauzettel Schaden, Spur B – Paket B7 „Schaden, Unfälle im Verkehr mit Folgen, Werkstatt“ (Fassung 1, 29.11.2026, 05:4x; Auftrag 2026-11-29-0533-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 (`ausbau-1127.md`), Umfang „Autos: … Schaden und Werkstatt“; Paketliste Spur B (Nachtrag 4): „B7 Schaden, Unfälle, Werkstatt“; Plan Abschnitt 2: „Schaden, Unfälle im Verkehr mit Folgen, Werkstatt“.

Kern: `src/k3/schaden.js` (neu, Stufe `folgen`, eigener Zufallsstrang `schaden` – braucht keinen Zufall). **Unverändert:** `verkehr.js`, `verkehrsleute.js` (B4 meldet die Stöße), `polizeiwagen.js` (B5b), `autoklau.js` (B6), `polizei.js`, `polizei2.js`, `npc.js` (zwei neue Arten über `eintragen()` wie B6), `fuss.js`, `fahren.js`, Motor. **Geändert, markiert:** `gesamt.js` (Arten, Bau), `welt3.py` (Probe, Sprungpunkte), `test/k3-gesamt.cjs` (Modul übergeben).

## 1. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| B4 → Kern | Ereignisse `unfall`, `rempler` {wer 'spieler', auto (Nummer) oder geparkt, v = Δv}, `angefahren` {wer 'spieler', opfer, v} | Schaden ohne Stoß; Stoß ohne Schaden (ab 2 m/s); Stöße des Verkehrs untereinander als Schaden des Spielers | S1 |
| Motor/Probe → Kern | `stoss(v)` beim Anprall an eine Wand (Motor setzt `k.stoss = |v|` am Wagen; die Probe liest und setzt zurück) | Wand ohne Schaden; doppelt gezählt | S1, Ladetest |
| Kern → Auto des Spielers | Zustand am Auto-Objekt (`zustand` 0–100, `kaputt`); B6-Wagen und Wagen des Motors behalten ihn | Zustand springt beim Aus- und Einsteigen; kaputter Wagen fährt (Probe: hält ihn) | S2, S3 |
| Kern → Verkehr | der getroffene Wagen (B4 `auto`): bleibt stehen (`wunsch` 0, geschützt vor Blase und Regel 18) bis die Unfallaufnahme vorbei ist, dann fährt er weiter; Wrack (Zustand 0): steht, fort erst außer Sicht | Unfallwagen fährt sofort weiter; steht für immer; verschwindet im Blick; die anderen fahren in ihn (B3a: vorbei) | S4, S5 |
| B5b → Kern | `P`-Wagen-Kern `unfaelle` (offen/unterwegs/da), Ereignis `unfall_meldung` {ereignis} | Unfallwagen fährt weg, während die Streife unterwegs ist | S4 |
| Kern → Polizei I, NPC I | Taten als Ereignisse: `unfall_person` (Spieler fährt jemanden an; Schwere 2), `fahrerflucht` (Spieler fährt nach einem Unfall weg; Schwere 1) | Fahndung bei einem Rempler; Fahrerflucht, obwohl er gewartet hat; Tat ohne Zeugen und Sicht gemeldet | S6, S7 |
| Kern → Geld | `G.bezahle('kasse:<Werkstatt>', Pfennig, {grund 'werkstatt'})` (Schwarzgeld zuerst, wie der Lackierer) | Reparatur ohne Geld; Geld ohne Reparatur | S8 |
| Gesamtwelt, Probe | `gesamt.js` (markiert, `M.SC`); Probe `schaden_probe.js`: Zettel, Knöpfe „Reparieren“, „Schaden (Probe)“, Motor aus | Probe ohne Kern; Hauptspieldatei ändert sich | Ladetest |

## 2. Was, was nicht, Grenzen, woran fertig
**Schaden (Wahl W46):** Jeder Wagen hat einen Zustand 100 % (neu) bis 0 % (kaputt). Ein Stoß mit Δv ≥ 2 m/s (B4 `stoss_v`) kostet 0,15 % × Δv² (m/s): 7 m/s (25 km/h) → 7 %, 14 m/s (50 km/h) → 29 %, 20 m/s (72 km/h) → 60 %. Beim Spieler-Auto zählen B4-Stöße mit Verkehr und geparkten Wagen und Wände (Motor); der getroffene Wagen des Verkehrs bekommt denselben Schaden. Stufen (Platzhalter): unter 60 % „beschädigt“, unter 25 % „raucht“, 0 % „kaputt“ – der Motor ist aus, der Wagen fährt nicht mehr (Probe hält ihn). Keine Explosion (Spur C, Frage).
**Unfallwagen (Wahl W47):** Ein Wagen des Zufallsverkehrs, den der Spieler mit Δv ≥ 4 m/s trifft (B4 `unfall`), bremst und bleibt stehen (wie ein stehender Wagen: die anderen fahren vorbei, B3a) – mindestens 10 Spielminuten, solange eine Unfall-Meldung offen ist oder die Streife unterwegs oder da ist (B5b), höchstens 60 Spielminuten; danach fährt er weiter. Ist er kaputt (Zustand 0), bleibt er als Wrack, bis er außer Sicht ist („abgeschleppt“, fort). Rempler (< 4 m/s): kein Halt.
**Folgen (Wahl W48):** Fährt der Spieler jemanden an (B4 `angefahren`, Spieler), ist das eine Tat `unfall_person` (fahrlässige Körperverletzung; sehen 40 m, hören 20 m, Schwere 2). Nach einem Unfall (Δv ≥ 4 m/s mit einem Wagen oder angefahren) muss er warten: entfernt er sich in den ersten 5 Spielminuten mehr als 40 m vom Unfallort, ist das eine Tat `fahrerflucht` am Unfallort (StGB § 142 – „Unerlaubtes Entfernen vom Unfallort“; sehen 40 m, hören 0, Schwere 1). Zeugen (die Gaffer am Unfallort) und Streifen nehmen sie wie jede Tat wahr; die Beschreibung kennt das Auto (er sitzt darin).
**Werkstatt (Wahl W49):** An einer der 9 Werkstätten der Karte (`polizei2-daten.json`, Öffnungszeiten) bis 30 m, stehend (< 1 m/s) im eigenen Wagen: „Reparieren“ kostet 750 DM × Schaden-Anteil (`preise.json` `werkstatt`: „volle Reparatur eines Totalschadens, anteilig nach Zustand“), auf 10 DM gerundet, mindestens 10 DM; dauert 10 Spielminuten (der Wagen steht), danach 100 %. Auch ein kaputter Wagen, der dort steht. Ohne Geld oder geschlossen: abgelehnt.
**Was nicht:** Explosion und Brand (Spur C), Abschleppwagen als Fahrzeug (Platzhalter: das Wrack ist fort, wenn keiner hinsieht), Fahrer steigen aus und streiten, Versicherung, Schaden an Fußgängern (Leben: Spur C), Tempo-Verlust bei Schaden, Aussehen (Beulen, Rauch) – nur Zettel und Kästchen.
**Grenzen:** Der Motor kennt den Verkehr nicht als Körper; Stöße mit dem Verkehr meldet B4 aus der Überlappung der Kästen (Δv aus den Tempi). Wände meldet der Motor nur als Betrag des Tempos beim Anprall.
**Woran fertig:** `test/k3-schaden.cjs` S1–S12 grün, Gegenproben alle rot, unveränderter Kern ohne Rot; Ladetest der Probe mit Gegenprobe; alle Ladetests der Spur; zweiter Prüfer behandelt.

## 3. Was unbemerkt falsch sein kann, und womit gemessen (Prüfung zuerst)
| Nr. | Prüfung | Messung |
|---|---|---|
| S1 | Schaden je Stoß | Spieler-Auto fährt mit Δv 3/7/14 m/s in einen stehenden Wagen: Zustand sinkt um 0,15·Δv² (± 0,5), der getroffene ebenso; 1,5 m/s kein Schaden; Wand `stoss(14)` → 29 %; nie unter 0 |
| S2 | Stufen | 59/24/0 %: Ereignisse `auto_beschaedigt`, `auto_raucht`, `auto_kaputt` je einmal; kaputt → `kaputt` wahr |
| S3 | Zustand bleibt am Wagen | aussteigen, einsteigen, anderer Wagen: der erste behält seinen Zustand; ein neuer B6-Wagen beginnt bei 100 % |
| S4 | Unfallwagen | nach `unfall` (Δv ≥ 4) steht der getroffene Wagen nach dem Bremsweg; bleibt 10 Spielminuten, mit offener Meldung länger, höchstens 60; dann fährt er weiter (Tempo > 2 m/s in 10 s); Blase und Regel 18 nehmen ihn nicht; der Folgewagen fährt vorbei oder wartet, überlappt nie; Rempler: kein Halt |
| S5 | Wrack | getroffener Wagen bei 0 %: steht, im Blick nie fort, außer Sicht in ≤ 1 s fort |
| S6 | Angefahren | Tat `unfall_person` (Schwere 2): Streife bis 40 m mit Sicht → Stufe 1, 4 Punkte; Zeugen bis 40 m |
| S7 | Fahrerflucht | nach dem Unfall 45 m weg in 2 Spielminuten → Tat am Unfallort (Gaffer sehen sie, Streife bis 40 m → Fahndung mit Auto); 35 m weg → keine; nach 6 Spielminuten weg → keine; Rempler → keine |
| S8 | Werkstatt | offen, bis 30 m, steht: Kosten 750 × Anteil (auf 10 DM), vom Bargeld des Spielers in die Kasse der Werkstatt; 10 Spielminuten; danach 100 %; geschlossen, 35 m weg, fährt, zu wenig Geld, zu Fuß → abgelehnt, nichts gebucht |
| S9 | Gleichlauf | ohne Stoß: Prüfsumme mit Kern = ohne Kern; zwei Läufe mit Stoß gleich; der Kern ist in der Prüfsumme |
| S10 | Langlauf | 5 Saaten × 2 Minuten: Spieler-Auto fährt Spuren entlang und rammt Wagen: kein Abbruch, kein Unfallwagen für immer, keine Überlappung mit stehenden Unfallwagen |
| S11 | Spielstart | Stoß in der ersten Runde zählt |
| S12 | Unberührt | `verkehr.js`, `verkehrsleute.js`, `polizeiwagen.js`, `autoklau.js` im Stand der Spur; `npc.js`, `polizei.js`, `polizei2.js`, `fuss.js`, `fahren.js`, Motor als Prüfsumme |

## Quellen
- `ausbau-1127.md` Abschnitt 2 (Stand 28.11.): „B6 Schaden, Unfälle im Verkehr mit Folgen, Werkstatt“ (seit Nachtrag 4 als B7).
- `daten/preise.json` (Stand 12.11.): `werkstatt` 750 – alt/src/05-preise.js: „volle Reparatur eines Totalschadens, anteilig nach Zustand“; `reparatur` 0,15 (Garage, alt/src/68-garage.js: Anteil des Kaufpreises – für B8).
- `erfahrungen.md` 3 (Stand 26.11.): „kaputt oder versenkt = gegen Anteil des Preises reparieren und holen“; Fahrwerte mit „Schaden“ je Wagen (`erfahrung-altes-spiel.json` CARS).
- `re3-studie.md` 8 (Stand 18.11.): Punkte je Tat „rücksichtslos fahren 5 … jemanden überfahren 18“ – Überfahren ist eine Tat, rücksichtsloses Fahren eine kleinere.
- `verbindungen.md` 4 (Stand 18.11.): „Zeuge ruft an, Streife fährt hin, Verkehr macht Platz, Abschleppen nach Unfall“.
- `gamedesign-1125.md` Lauf 8 (Stand 26.11.): Werkstätten der Karte als Lackierer (Polizei II), Öffnungszeiten.
- StGB § 142 (Unerlaubtes Entfernen vom Unfallort): Pflicht, „eine nach den Umständen angemessene Zeit“ zu warten – 5 Spielminuten sind eine Spielzahl.
- Zahlen ohne Quelle (Spielzahlen nach GTA-Gefühl, Wahlen W46–W49): 0,15 %/(m/s)², Stufen 60/25 %, 10/60 Spielminuten, 40 m, 30 m, 10 Spielminuten Reparatur.

## Annahmen (vor dem Bau an den Daten geprüft, 29.11., 05:4x)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | B4 meldet Stöße des Spieler-Autos mit Δv, Wagen-Nummer bzw. Platz, ab 2 m/s, Unfall ab 4 m/s, je Wagen höchstens einmal je 10 s | gelesen `verkehrsleute.js` `spieler()` | stimmt |
| A2 | Der Motor setzt `k.stoss` am Wagen beim Anprall (ohne Fahrphysik `|v|`, mit Fahrphysik `fz.stoss`) und liest es nirgends | `grep stoss tools/welt_motor.html` | stimmt → die Probe liest und setzt zurück |
| A3 | Werkstätten liegen nah an der Fahrbahn | 9 Werkstätten → nächste Spur | 9,1–28,0 m (vier über 15 m) → Reparatur bis 30 m (Polizei II nimmt 15 m – Frage) |
| A4 | B5b führt offene Meldungen mit der Nummer des `unfall`-Ereignisses (`unfaelle[].ev`) | gelesen `polizeiwagen.js` 158–177 | stimmt |
| A5 | `G.bezahle(nach, Pfennig, {grund})` bucht vom Bargeld des Spielers, Schwarzgeld zuerst, und gibt false ohne Deckung | gelesen `geld.js` 126, `polizei2.js` 96 | stimmt |
| A6 | `fahren` ist im Motor eine Funktion der Seite (global) – die Probe kann sie für „Motor aus“ umhüllen | gelesen `welt_motor.html` Zeile 338 (`fahren(dt)`) | stimmt |

## Fassung 2 – nach dem zweiten Prüfer (29.11.2026, 05:55–06:3x; Bericht `art/karte3/ausbau-b/b7-zweiter-pruefer.md`, 19 Befunde)
Geändert (entschieden nach Vorschlag, 27.–29.11., kippbar; Wahlen W46 Fassung 2, W47 Fassung 2, W50):
- **Masse:** Schaden × 2·m_anderer/(m_eigen + m_anderer); Masse je Modell aus dem Katalog (`k3typ.fahrzeuge[].masse_kg`, welt3.py gibt das Feld jetzt mit), ohne Modell 1 300 kg; Wand wie gleich schwer (Befund 12).
- **Getypte Wagen** (Bus, Taxi, Lieferwagen, Straßenbahn, Polizeiwagen, Einsatz): kein Schaden, kein Anhalten (Befund 4; Platzhalter, Frage).
- **B6:** Schaden am Geist-Wagen eines stehengelassenen Wagens landet beim Besitzer (`besitzer`), geht beim Einsteigen nicht verloren; geklaute Unfallwagen behalten ihren Zustand; ein Wrack ist nicht klaubar (`autoklau.js` `klaubar`, `fertig`) (Befunde 3, 7). Kein Fahrerflucht-Fall bei eigenem Wagen und ohne fremden Schaden (Befund 6).
- **Unfallaufnahme:** mindestens 35 Spielminuten (der B4-Melder braucht bis 30 bis zur Zelle), solange B5b eine der Meldungen zum Unfall führt länger, höchstens 120 (Befund 5).
- **Wartepflicht:** Unfälle bis 40 m auseinander sind ein Unfallort, eine Tat (Befund 8); Sprung > 30 m und Festnahme leeren sie (Befund 9); der andere Fahrer meldet die Flucht (Ereignis `zeuge_will_melden` aus dem Wagen, B4-Weg), auch auf leerer Straße (Befund 15). Anfahren eines Läufers löst ebenfalls die Wartepflicht aus.
- `REGELN.unfall_v` gelesen (Befund 10); Stufen-Ereignisse nur fürs eigene Auto.
- Prüfung verschärft (Befunde 1, 2): S1 Masse und Filter `wer`, S2 je Schwelle, S3 B6-Fälle, S4 35/120 und Bus, S5 fahrendes Wrack außer Sicht, S7 (f)–(k), S8 Rundung und Samstag; Gegenproben 60 (alle Ziele eindeutig).
- Texte in welt3.py berichtigt (Befunde 16–18), Kopf der Prüfung (Befund 19).
Nicht geändert, als Frage an den Projektinhaber: Werkstatt und Lackierer ein Vorgang (Befund 11)? Preis nach Wagenwert statt 750 DM fest (Befund 14)? Brand und Explosion unter 25 % (Befund 13, Spur C)?
