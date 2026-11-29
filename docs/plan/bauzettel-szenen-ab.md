# Bauzettel Szenen am Straßenrand – Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026) – Paket C6, Fassung 1

Auftrag 2026-11-29-1446-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Aktivitäten: … Szenen am Straßenrand“; Paket „C6 Szenen am Straßenrand“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein kleiner Rechenkern `src/k3/szenen.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach den Crews, eigener Zufallsstrang `szenen`). Szenen „passieren, ob man hinschaut oder nicht“ (`erfahrungen.md` 12): unter den Läufern in der Blase um den Spieler, ohne dass der Spieler etwas tut. Abhängigkeiten nur als Übergabe (F68): Fußgänger `F`, NPC I `N`, Nahkampf `K` (wer liegt), Crews `C` (wer angreift), Rückruf `im_auto()` wird nicht gebraucht.
1. **Takt:** alle 120 echten Sekunden (eine Spielstunde) würfelt der Kern eine Szene (je zur Hälfte Prügelei oder Handtaschenraub); höchstens eine Szene zugleich.
2. **Wer:** zwei Läufer bis 80 m vom Spieler, höchstens 8 m voneinander, mit freier Sicht zueinander; keine Alten, niemand, der liegt (Nahkampf), gerade reagiert (NPC I) oder als Crew-Mitglied angreift; nicht auf einem Übergang (Fahrbahn).
3. **Prügelei** (zwei Leute geraten aneinander): beide bleiben 30 s stehen; alle 5 s meldet der Kern `streit` am Ort (NPC I kennt die Art: Leute gaffen, mischen sich ein oder gehen weg, keiner meldet, keine Polizei); danach flieht der Verlierer (zufällig einer der beiden), der andere geht weiter. Ereignisse `szene_start`, `szene_ende` (Art, Läufer, Ort).
4. **Handtaschenraub** (ein Läufer reißt einem anderen die Tasche weg): Täter ist bevorzugt ein Läufer der Gruppe „Kriminelle“ (NPC I), sonst der mit dem größeren Jähzorn; das Opfer gerät in Panik (Art `panik` von NPC I mit dem Opfer als Auslöser: Leute in der Nähe fliehen oder gaffen) und flieht, der Täter rennt in die andere Richtung. Kein Geld (Platzhalter; Frage an den Projektinhaber und Spur A), keine Polizei.
5. **Der Spieler stört:** schlägt oder schießt der Spieler einen Beteiligten (Ereignisse `nahkampf_treffer`, `schuss_treffer`), endet die Szene sofort und beide fliehen (die Tat zählt wie jede Tat: Kampfreaktion, Crews).
6. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Szenen (Probe)“ (laufende Szene, Beteiligte, Abstand, nächste Szene in …), Knöpfe „Prügelei hier“, „Handtaschenraub hier“ (sofort, ohne Takt), zwei Sprungpunkte „Test: Szenen – …“.

## 2. Was nicht gebaut wird
Unfall (Spur B, Paket B4 „Passanten reagieren auf Autos und Unfälle“), Deal (Spur A, A6 Ware und Ticken), Geld des Opfers, Polizei für Taten unter Leuten (Polizei I zählt nur Taten des Spielers), Schaden unter Leuten (der Nahkampf rechnet nur Schläge des Spielers), Bilder, Ton, Sprüche, eigene Bewegungen. Keine Änderung an bestehenden Kernen, `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Fußgänger (`fuss.js`) | `F.leute`, `F.lage(m)`, `m.v`, Kanten (`F.K`) | eine Szene mit einem Läufer, der aus der Blase ist; einer bleibt nach dem Ende stehen; eine Szene auf der Fahrbahn | Z1, Z4 |
| NPC I (`npc.js`) | `profil(m)`, `frei()`, `r` (laufende Reaktionen), `starte(m, 'fliehen', …)`, Arten `streit` und `panik` | Zeugen, Meldungen oder Fahndung durch eine Szene; ein Beteiligter reagiert auf seine eigene Szene | Z2, Z3 |
| Nahkampf, Schuss, Crews | `K.liegt(m)`, Ereignisse `nahkampf_treffer`, `schuss_treffer`; `C.angreifer` | ein Liegender oder ein Angreifer in einer Szene; die Szene läuft weiter, wenn der Spieler dazwischenschlägt | Z1, Z4 |
| Polizei I, Kampfreaktion | – (keine Verbindung) | Punkte der Fahndung durch eine Szene | Z3 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Takt | eine Szene je 120 echte s (1 Spielstunde), höchstens eine zugleich; je zur Hälfte Prügelei und Raub | **A** (selten genug, dass es auffällt) |
| Ort | bis 80 m vom Spieler, Paar höchstens 8 m, freie Sicht, nicht auf dem Übergang | **A**; 80 m = in der Blase der Läufer (Erzeugen 35–110 m, `fuss.js`) |
| Prügelei | 30 s stehen, `streit` alle 5 s, danach flieht einer | Art `streit` aus `npc.js` (25 m hören, 30 m sehen); Dauer **A** |
| Raub | Täter: Gruppe „Kriminelle“ zuerst, sonst der Jähzornigere; Opfer: `panik`, beide fliehen | Art `panik` aus `npc.js`; „Kriminelle … rauben jemanden aus“ (`re3-studie.md` 7.2) |
| Spieler stört | Treffer an einem Beteiligten beendet die Szene, beide fliehen | **A** |
| Ereignisse | `szene_start`, `szene_ende` (0 m, 60 s) | wie die übrigen Kerne |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 12; „Ja, Claude entscheidet“, kippbar): „Szenen am Straßenrand: Prügelei, Handtaschenraub, Unfall, Deal – passieren, ob man hinschaut oder nicht“ – Prügelei und Raub gebaut, Unfall bei Spur B, Deal bei Spur A.

## 5. Prüfung zuerst (`test/k3-szenen.cjs`, vor dem Kern; Ausgangswert `art/karte3/szenen-ausgangswert.txt`)
Sollwerte in `SOLL` (F66), Gegenproben als Mutationen in `test/k3-szenen-mutationen.cjs`. Welt wie die Probe (F58) mit Leben, Nahkampf, Schuss, Kampfreaktion, Crews und Szenen über ihre `verknuepfe()`; jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6); Grenzen genau und beidseitig (F70); Grenzfälle mit stehendem Spieler.
| Prüfung | Was |
|---|---|
| Z1 Takt und Auswahl | erste Szene genau nach 120 s (eine Runde vorher nicht), höchstens eine zugleich; Paar bis 8 m (8,0 ja, 8,1 nein), bis 80 m vom Spieler, freie Sicht; keine Alten, Liegenden, Reagierenden, Angreifer, nicht auf dem Übergang; beide Arten über viele Szenen je rund zur Hälfte |
| Z2 Prügelei | beide stehen 30 s (eine Runde vorher noch), `streit` alle 5 s am Ort; Leute in der Nähe gaffen oder mischen sich ein; danach flieht genau einer, der andere geht weiter |
| Z3 Handtaschenraub | Täter nach Gruppe und Jähzorn; `panik` mit dem Opfer als Auslöser; beide fliehen in verschiedene Richtungen; keine Zeugen, keine Meldung, Fahndung unverändert (auch bei der Prügelei) |
| Z4 Der Spieler stört, Blase | Schlag oder Schuss an einem Beteiligten: Szene endet, beide fliehen; ein Beteiligter verlässt die Blase: Szene endet ohne Fehler |
| Z5 Gleichlauf, Zustand, Langlauf | alle Systeme ohne Szenen gleich wie mit dem Kern bei abgeschaltetem Takt; Prüfsumme zweimal gleich; jedes Feld im Zustand; Langlauf 12 echte Minuten (6 Szenen) mit Selbstprüfungen; Kerne unverändert |

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C6 „Szenen am Straßenrand“ | Unfall und Deal bei den anderen Spuren |
| `erfahrungen.md` 12, 13 | Fassung 1, 13.11. | „passieren, ob man hinschaut oder nicht“, Leute gaffen | – |
| `re3-studie.md` 7.2, 12 | Fassung 2, 11.11. | „Kriminelle … rauben jemanden aus“, „panische Person gesehen“ | ohne Polizei |
| `verbindungen.md` 2, 3 | Fassung 3 | Ereignisse als ein Kanal | – |
| `bauzettel-crews-ab.md`, `bauzettel-kampfreaktion-ab.md` | Fassung 2, 29.11. | wer angreift, Taten des Spielers | – |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| NPC I kennt `streit` (Klasse streit: gaffen, einmischen, fliehen, keine Zeugen) und `panik` (Klasse panik: der Auslöser `daten.nr` reagiert nicht selbst) | `src/k3/npc.js` ARTEN, `gewichte`, `verarbeite` (29.11., 14:5x) | ja |
| Polizei I hört nur Arten der Klasse „verbrechen“ und `zeuge_will_melden` | `src/k3/polizei.js` `verbinde` | ja – `streit` und `panik` bringen keine Fahndung |
| Kampfreaktion und Crews hören `streit` und `panik` nicht | `kampfreaktion.js` QUELLEN, `crews.js` QUELLEN | ja |
| NPC I gibt Gruppe und Jähzorn je Läufer (`profil(m)`) | `src/k3/npc.js` `profil` | ja |
