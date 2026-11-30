# Bauzettel Szenen am Straßenrand – Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026) – Paket C6, Fassung 3

Fassung 2 (29.11.2026, nach dem zweiten Prüfer): Abschnitte 1, 3, 4 nachgezogen, Abschnitt 6 neu. **Fassung 3 (29.11.2026, Lauf 7, Abstimmung nach der Langlauf-Messung): Ort bis 100 m statt 80 m – Abschnitt 6a.** **Fassung 4 (29.11.2026, Lauf 8; Projektinhaber 29.11., 21:3x: „Krimineller sucht Opfer“): Raub mit Opfer bis 10 m, Raub statt „kein Paar“ – Abschnitt 6b.**

Auftrag 2026-11-29-1446-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Aktivitäten: … Szenen am Straßenrand“; Paket „C6 Szenen am Straßenrand“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein kleiner Rechenkern `src/k3/szenen.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach den Crews, eigener Zufallsstrang `szenen`). Szenen „passieren, ob man hinschaut oder nicht“ (`erfahrungen.md` 12): unter den Läufern in der Blase um den Spieler, ohne dass der Spieler etwas tut. Abhängigkeiten nur als Übergabe (F68): Fußgänger `F`, NPC I `N`, NPC II `N2` (wer gerade steht), Nahkampf `K` (wer liegt oder kämpft), Crews `C` (wer angreift).
1. **Takt:** alle 120 echten Sekunden (eine Spielstunde) würfelt der Kern eine Szene (je zur Hälfte Prügelei oder Handtaschenraub); höchstens eine Szene zugleich.
2. **Wer:** zwei Läufer bis 100 m vom Spieler (Fassung 3; vorher 80 m), höchstens 3 m voneinander, mit freier Sicht zueinander; keine Alten, niemand, der liegt oder sich gegen den Spieler wehrt (Nahkampf), gerade reagiert (NPC I), bei Leute II steht (plaudert, angesprochen) oder als Crew-Mitglied angreift; nicht auf einem Übergang (Fahrbahn). Das gilt in jeder Runde der Szene: fällt einer heraus, endet sie („unterbrochen“).
3. **Prügelei** (zwei Leute geraten aneinander): beide bleiben 30 s stehen; alle 5 s meldet der Kern `streit` am Ort (NPC I kennt die Art: Leute gaffen, mischen sich ein oder gehen weg, keiner meldet, keine Polizei). Reagieren die beiden selbst auf ihren Streit, endet diese Reaktion sofort; eine wichtigere Reaktion (ab Schwere 2: Schuss, Gefahr, Auto, Flucht) beendet die Szene. Danach flieht der Verlierer vor dem Sieger – wer mehr Angst als Jähzorn hat (Angst gegen Jähzorn wie in GTA 3, `re3-studie.md` 7.2; bei Gleichstand der Zufall) –, der Sieger geht in seine alte Richtung weiter (mit seinem Gehtempo; wer stand, mit 1,3 m/s wie in `fuss.js`). Ereignisse `szene_start`, `szene_ende` (Art, Läufer, Ort).
4. **Handtaschenraub** (ein Läufer reißt einem anderen die Tasche weg): Täter ist nur ein Läufer der Gruppe „Kriminelle“ (NPC I; „Kriminelle … rauben jemanden aus“); sind es beide, der Jähzornigere; ohne Kriminellen im Paar wird es eine Prügelei; das Opfer gerät in Panik (Art `panik` von NPC I mit dem Opfer als Auslöser: Leute in der Nähe fliehen oder gaffen) und flieht, der Täter rennt in die andere Richtung. Kein Geld (Platzhalter; Frage an den Projektinhaber und Spur A), keine Polizei.
5. **Der Spieler stört:** schlägt oder schießt der Spieler einen Beteiligten (Ereignisse `nahkampf_treffer`, `schuss_treffer`), endet die Szene sofort; beide reagieren dann wie alle Leute auf die Tat des Spielers (der Getroffene wehrt sich oder flieht im Nahkampf, der andere ist Zeuge – Kampfreaktion, Crews).
6. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Szenen (Probe)“ (laufende Szene, Beteiligte, Abstand, nächste Szene in …), Knöpfe „Prügelei hier“, „Handtaschenraub hier“ (sofort, ohne Takt), zwei Sprungpunkte „Test: Szenen – …“.

## 2. Was nicht gebaut wird
Unfall (Spur B, Paket B4 „Passanten reagieren auf Autos und Unfälle“), Deal (Spur A, A6 Ware und Ticken), Geld des Opfers, Polizei für Taten unter Leuten (Polizei I zählt nur Taten des Spielers), Schaden unter Leuten (der Nahkampf rechnet nur Schläge des Spielers), Bilder, Ton, Sprüche, eigene Bewegungen. Keine Änderung an bestehenden Kernen, `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Fußgänger (`fuss.js`) | `F.leute`, `F.lage(m)`, `m.v`, Kanten (`F.K`) | eine Szene mit einem Läufer, der aus der Blase ist; einer bleibt nach dem Ende stehen; eine Szene auf der Fahrbahn | Z1, Z4 |
| NPC I (`npc.js`) | `profil(m)`, `frei()`, `r` (laufende Reaktionen), `starte(m, 'fliehen', …)`, `ende(m, r)`, Arten `streit` und `panik` | Zeugen, Meldungen oder Fahndung durch eine Szene; ein Beteiligter bleibt in einer Reaktion auf seine eigene Szene; eine wichtigere Reaktion wird unterdrückt | Z2, Z3 |
| NPC II (`npc2.js`) | `plausch`, `steht` | eine Szene mit jemandem, der gerade plaudert oder angesprochen wird | Z1 |
| Nahkampf, Schuss, Crews | `K.liegt(m)`, Ereignisse `nahkampf_treffer`, `schuss_treffer`; `C.angreifer` | ein Liegender oder ein Angreifer in einer Szene; die Szene läuft weiter, wenn der Spieler dazwischenschlägt | Z1, Z4 |
| Polizei I, Kampfreaktion | – (keine Verbindung) | Punkte der Fahndung durch eine Szene | Z3 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Takt | eine Szene je 120 echte s (1 Spielstunde), höchstens eine zugleich; je zur Hälfte Prügelei und Raub | **A** (selten genug, dass es auffällt) |
| Ort | bis 100 m vom Spieler (Fassung 3, nach Messung; vorher 80 m), Paar höchstens 3 m, freie Sicht, nicht auf dem Übergang | **A**; 100 m = noch in der Blase der Läufer (Fassung 1: 80 m) (Erzeugen 35–110 m, `fuss.js`); 3 m: nah genug zum Zugreifen (**A**, Fassung 1: 8 m) |
| Prügelei | 30 s stehen, `streit` alle 5 s; eine Reaktion ab Schwere 2 unterbricht; danach flieht der Ängstlichere (Flucht Schwere 2), der Sieger geht mit seinem Tempo (wer stand: 1,3 m/s) weiter | Art `streit` aus `npc.js` (25 m hören, 30 m sehen); Angst gegen Jähzorn `re3-studie.md` 7.2; 1,3 m/s `fuss.js`; Dauer, Schwere **A** |
| Raub | Täter nur aus der Gruppe „Kriminelle“ (bei zweien der Jähzornigere, **A**); Opfer: `panik`, beide fliehen voreinander (Schwere 2) | Art `panik` aus `npc.js`; „Kriminelle … rauben jemanden aus“ (`re3-studie.md` 7.2) |
| Spieler stört | Treffer an einem Beteiligten beendet die Szene; beide reagieren wie alle Leute | **A** |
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

## 6. Zweiter Prüfer (Lauf 4, 29.11.2026) – Befunde und was daraus wurde
Eigener Agent nach `pruefer-vorlage.md` gegen Fassung 1; 12 Befunde, 18 eigene Fehlervarianten, **13 grün**. Jeder Befund ist behoben und in Z1–Z5 geprüft oder hier als offen benannt; die grünen Varianten stehen als Zeilen in `test/k3-szenen-mutationen.cjs`.
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1 | die Szene löscht jede Reaktion der Beteiligten, auch wichtigere (Schuss, Gefahr, Auto) | ab Schwere 2 (nicht aus dem eigenen Streit) endet die Szene („unterbrochen“) |
| 2 | ein Crew-Angreifer bleibt in der Prügelei eingefroren | die Bedingungen gelten in jeder Runde; sonst „unterbrochen“ |
| 3 | Beteiligte reagieren auf ihren eigenen Streit (Zufall von NPC I, Richtung umgedreht) | die Reaktion endet sofort, danach geht jeder in seine alte Richtung; **offen**: NPC I könnte Beteiligte ganz ausnehmen (Änderung an `npc.js`, Frage) |
| 4 | wer sich gegen den Spieler wehrt oder bei Leute II steht, wird gewählt | beide ausgenommen (Nahkampf `kaempft`, NPC II `plausch`, `steht`) |
| 5 | Raub und Prügelei auf 8 m Abstand | Paar höchstens 3 m |
| 6 | „gestört“: der andere flieht mit Schwere 3 und kann kein Zeuge sein | beide reagieren wie alle Leute auf die Tat; der andere ist Zeuge |
| 7 | Ersatztempo 1,3 m/s ohne Bauzettel | im Bauzettel mit Quelle `fuss.js` |
| 8 | Zustand ohne Ort | Ort, eigene Streite und alte Richtungen im Zustand |
| 9 | 13 grüne Varianten (Orte der Ereignisse, a/b, Zuschauer, Obergrenze, „höchstens eine zugleich“ ohne Wirkung) | Fälle je Seite, Orte genau, Zuschauer einzeln, Obergrenze im Langlauf |
| 10 | Täter „sonst der Jähzornigere“ ohne Quelle | nur Kriminelle rauben |
| 11 | Verlierer per Münzwurf gegen die Quelle | Angst gegen Jähzorn |
| 12 | Fluchtschweren ohne Bauzettel | in Abschnitt 4 |

## 6a. Fassung 3 – Abstimmung nach der Langlauf-Messung (Lauf 7, 29.11.2026)
Wunsch des Projektinhabers (29.11., 16:3x): „Bleibt Zeit: Kampf, Crews und Szenen im Langlauf messen und abstimmen“ – nur REGELN-Zahlen, jede Änderung als Wahl. Messung `tools/karte3/mess_c_langlauf.cjs` (Lauf 6, `art/karte3/c-langlauf-vorher.txt`): an der Meile mittags 0,50 Szenen je Spielstunde, in jedem zweiten Takt kein Paar, kein Raub.

**Suchlauf** (Lauf 7, außerhalb des Projekts, nur `regeln`-Übergabe an `verknuepfe`, Kern unverändert; 20 echte Minuten an der Meile um 12 Uhr, Mittel über Saat 7, 11, 13; Ziele aus der Messung von Lauf 6: 0,7–1,0 Szenen je Spielstunde, unter 0,3 Takte ohne Paar):

| REGELN | Szenen je Spielstunde | Takte ohne Paar | Urteil |
|---|---|---|---|
| heute (Takt 120 s, Ort 80 m, Paar 3 m) | 0,63 | 0,37 | außerhalb |
| Takt 80 s | 0,97 | 0,35 | ohne Paar außerhalb |
| Paar 4 m | 0,80 | 0,20 | im Ziel – aber gegen Befund 5 des zweiten Prüfers (Paar höchstens 3 m) |
| **Ort 100 m** | **0,73** | **0,27** | **im Ziel, gewählt** |
| Ort 120 m | 0,90 | 0,10 | im Ziel – aber außerhalb der Blase der Läufer (Erzeugen bis 110 m, `fuss.js`) |
| Takt 100 s und Ort 100 m | 1,13 | 0,06 | über 1,0 |

**Gewählt: Ort 100 m** (entschieden nach Vorschlag, 27.–29.11., kippbar). Grund: kleinste Änderung, die beide Ziele trifft, ohne Befund 5 (Paar 3 m) aufzuheben; bleibt in der Blase der Läufer (35–110 m). Die Szenen liegen damit öfter außerhalb des Bildes – ob man sie sehen soll, ist eine Frage an den Projektinhaber (Sichtweite der Kamera nicht gemessen).

**Raub:** Täter ist nur ein Läufer der Gruppe „Kriminelle“ (Abschnitt 1, `re3-studie.md` 7.2). Gemessen (Lauf 7): mittags an der Meile **kein** Krimineller unter 785 Stichproben (Geschäftsleute, Wohlhabende, Normale – Belegung nach San Andreas), um 23 Uhr 129 von 800. Mittags gibt es also kaum Raub (Langlauf mit Fassung 3: 1 Raub in 10 Szenen); das Ziel „Anteil Raub 0,3–0,7“ der Messung von Lauf 6 war mittags falsch gesetzt (aus der Regel „je zur Hälfte“ geschlossen statt aus den Daten, F35) und steht jetzt als Fall A2 um 23 Uhr. Nachts mit Ort 100 m (Saat 7 und 11): 0,60 Szenen je Spielstunde, Raub 0,17 (mit 80 m: 0,60 und 0). Mit REGELN-Zahlen allein kommt der Raub nachts nicht auf die Hälfte – dafür müsste die Auswahl anders werden (etwa ein Krimineller sucht sich ein Opfer in der Nähe), das ist Logik und eine **Frage an den Projektinhaber**.

**Messung nachher** (`art/karte3/c-langlauf.txt`, Saat 7): mittags 1,00 Szenen je Spielstunde, 0,00 ohne Paar (vorher 0,50 und 0,50) – im Ziel; nachts (A2) 0,60, ohne Paar 0,40, Raub 0,17 – außerhalb (Frage); Crews, Schläger, Vermummte unverändert.

**Prüfung zuerst:** Sollwert in `test/k3-szenen.cjs` auf 100 m, Ausgangswert mit dem alten Kern 4 von 5 (`art/karte3/szenen-ausgangswert-f3.txt`, rot: „Spieler 100 m: nicht gewählt“), danach 5 von 5; Gegenproben „Z1 Ort 101 m“ und „Z1 Ort 99 m“ statt 81/79 m, Gegenproben der Prüfung Z1 neu: 30 von 30 rot (`art/karte3/szenen-gegenproben-f3.txt`); Z2–Z5 (71 Zeilen) offen für den nächsten Lauf (LC14).

## 6b. Fassung 4 – „Krimineller sucht Opfer“ (Lauf 8, 29.11.2026)
**Wortlaut** (Projektinhaber 29.11., 21:3x, im Chat von Lauf 7, auf Frage 12): „Krimineller sucht Opfer“ – ein Krimineller in der Nähe sucht sich ein Opfer, statt auf ein zufälliges Paar mit Kriminellem zu warten; nachts deutlich mehr Raub, tagsüber weiter selten nach der Belegung. Szenen-Ort „100 m lassen“.
- **Raub:** Täter (Krimineller) und Opfer bis **10 m** voneinander (`opfer_m`, **A**: ein paar Schritte, die der Täter heranrennt; der Kern lässt niemanden laufen), freie Sicht, beide bis 100 m vom Spieler, dieselben Ausschlüsse wie bisher. Die Prügelei bleibt bei 3 m (Befund 5 des zweiten Prüfers).
- **Raub statt „kein Paar“:** würfelt der Takt eine Prügelei und es gibt kein Paar bis 3 m, aber einen Kriminellen mit Opfer bis 10 m, wird es ein Raub (der Kriminelle „sucht sich“ sein Opfer). Von Hand (`starte('pruegelei', a, b)`) bleibt es die Prügelei.
- **Suchlauf** (außerhalb des Projekts, Kern mit `opfer_m` über `regeln`; 20 echte Minuten an der Meile, Ziele wie Fall A2):

| Variante | Stunde | Saaten | Szenen je Spielstunde | ohne Paar | Anteil Raub |
|---|---|---|---|---|---|
| Fassung 3 (Raub nur im Paar bis 3 m) | 23 | 7, 11, 13 | 0,67 | 0,33 | 0,20 |
| Opfer bis 6 m | 23 | 7, 11, 13 | 0,73 | 0,27 | 0,27 |
| Opfer bis 10 m | 23 | 7, 11, 13 | 0,63 | 0,37 | 0,42 |
| Opfer bis 15 m | 23 | 7, 11, 13 | 0,63 | 0,37 | 0,53 |
| Opfer bis 10 m | 23 | 7, 11, 13, 17, 19 | 0,66 | 0,34 | 0,36 |
| **Opfer bis 10 m und Raub statt „kein Paar“** | 23 | 7, 11, 13, 17, 19 | **0,78** | **0,22** | **0,41** |
| dasselbe mittags | 12 | 7, 11, 13 | 0,77 | 0,23 | 0,13 |
| Fassung 3 mittags | 12 | 7, 11, 13 | 0,73 | 0,27 | 0,09 |

**Gewählt:** Opfer bis 10 m und Raub statt „kein Paar“ (entschieden nach Vorschlag, 27.–30.11., kippbar): trifft nachts alle drei Ziele (0,7–1,0; unter 0,3; Raub 0,3–0,7), mittags bleibt der Raub selten (Belegung). 6 m brächte zu wenig Raub, 15 m wäre ein Raub über eine Straßenbreite.
- **Prüfung zuerst:** Z1 neu – Raub-Paar 10,0 m ja, 10,1 m nein, Prügelei-Paar bei 10 m nein, bei 3 m beides; „Raub statt Prügelei“ (8 m, Krimineller), „ohne Kriminellen kein Paar“, „Paar da: Prügelei“. Ausgangswert am Kern Fassung 3: **4 von 5** (`art/karte3/szenen-ausgangswert-f4.txt`, rot Z1: „Raub 10,0 m: Raub-Paar null“, „Raub statt Prügelei: kein_paar“); danach 5 von 5.
- **Gegenproben:** 108 Zeilen (7 neu: Opfer 10,1 / 9,9 m, Raub nur bis 3 m, Prügelei bis 10 m, kein Raub statt Prügelei, Raub statt Prügelei auch mit Paar, auch von Hand; „Paar unter 3 m“ auf die neue Stelle übertragen). Vorab im Arbeitsbaum blieb „Raub statt Prügelei auch von Hand“ grün – neuer Fall in Z1 („von Hand mit gegebenem Paar 8 m: bleibt die Prügelei“), danach rot; „Raub statt Prügelei ohne die Bedingung ‚ein Raub-Paar da‘“ ist gleichwertig (F72a, in der Datei begründet). **Voller Lauf (29./30.11., 23:33–00:31): 108 von 108** (`art/karte3/szenen-gegenproben-f4.txt`).
- **Messung nachher** (`art/karte3/c-langlauf.txt`, Lauf 8; vorher `c-langlauf-lauf7.txt`): mittags (A, Saat 7) 1,00 Szenen je Spielstunde, 0,00 ohne Paar, Raub 0,10 – wie vorher; nachts (A2, Lauf 8 mit fünf Saaten 7/11/13/17/19 statt einer – eine Saat sind nur 10 Takte) **0,78 / 0,22 / Raub 0,41 – alle drei im Ziel** (Lauf 7: 0,60 / 0,40 / 0,17). Mit Saat 7 allein: 0,70 / 0,30 / 0,57.

## 6c. Fassung 5 – der Täter läuft sichtbar hin (Lauf 9, 30.11.2026; Frage 12 nach Vorschlag, kippbar)
**Frage 12 des Kurzstands:** „Opfer bis 10 m (der Täter ‚rennt heran‘, der Kern lässt niemanden laufen) – reicht das, oder soll man den Täter sichtbar hingehen sehen?“ **Nach Vorschlag (Regel 30.11., 00:31):** sichtbar hingehen – zwei Leute 10 m auseinander rennen sonst plötzlich los, ohne dass sich etwas sichtbar abgespielt hat. **Nach Vorschlag, 30.11., kippbar.**
- **Regel:** Beim Raub rennt der Täter auf das Opfer zu (NPC I „einmischen“ auf einen Punkt 4 m hinter dem Opfer – NPC I hält 5 m vor dem Ziel an –, alle 1 s neu ausgerichtet, Tempo 3,5 m/s wie die langsamste Flucht in NPC I); erst bis **2 m** mit freier Sicht reißt er die Tasche weg (Panik, beide fliehen wie bisher). Bis 2,0 m beim Start: sofort. Entwischt das Opfer **15 s** lang, endet die Szene ohne Raub („entwischt“); der Täter geht mit seinem Tempo von vorher weiter. Eine fremde Reaktion des Täters (z. B. Flucht vor einem Schuss), ein Sturz, ein Kampf, Leute II beenden den Anlauf („unterbrochen“), ein Schlag des Spielers an einen der beiden („gestört“), ein Beteiligter außerhalb der Blase („blase“). Das Opfer merkt den Anlauf nicht (es geht weiter). Zahlen **A** (greif_m 2 wie die Faust-Reichweite plus Schritt; 15 s, damit ein Takt von 120 s nie überlappt).
- **Zähler:** `anlaeufe` (jeder begonnene Raub, zählt als Szene), `raube` (vollendet), `entwischt`. Die Messung zählt Szenen als Prügeleien + Anläufe.
- **Prüfung zuerst:** Z3 um sechs Fälle erweitert (Zahlen, 2,0 / 2,1 m, 8 m eingeholt, nach genau 15 s entwischt mit altem Tempo, unterbrochen, gestört); Z1 und der Langlauf zählen Anläufe. Ausgangswert am Kern Fassung 4: `art/karte3/szenen-ausgangswert-f5.txt`. Gegenproben: 23 neue Zeilen „Fassung 5“ in `test/k3-szenen-mutationen.cjs`.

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
