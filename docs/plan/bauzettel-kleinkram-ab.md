# Bauzettel A3 – Jobs: Kleinkram (Pfand, Straßenmusik, Tagelöhner) (Spur A „Geld und Aufstieg“, Lauf 3, 28.11.2026, 02:56)

Auftrag 2026-11-28-0256-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1: „Jobs: … Kleinkram von der Straße …“; Abschnitt 4: Reihenfolge A3). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–28.11., kippbar** (ab Lauf 5: 27.–29.11.) (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/kleinkram.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener Zufallsstrang, Geld nur über `geld.js`) mit drei kleinen Wegen, auf der Straße an Geld zu kommen – der untere Anfang der Leiter, ohne Stelle und ohne Papiere:
1. **Pfand.** An jeder Haltestelle und vor jedem Laden, in dem getrunken wird (Kiosk, Späti, Imbiss, Currywurst, Kneipe, Hafenkneipe), liegen leere Flaschen: an jedem Spieltag kommen je Stelle 0, 1 oder 2 dazu (fester Zufall aus Tag und Stelle), nie mehr als 3 liegen dort. Wer zu Fuß bis 2,5 m herankommt, hebt sie auf (Beutel: höchstens 20 Flaschen). Abgeben an einem offenen Laden, der Pfand nimmt (Kiosk, Späti, Supermarkt, Kaufhalle, Discounter, Getränkemarkt, Getränke, Tankstelle), bis 8 m: 25 Pfennig je Flasche, sauber.
2. **Straßenmusik.** Mit einer Gitarre (80 DM beim Trödel, einmal kaufen) zu Fuß an einer Stelle spielen. Ein Lied dauert 3 Spielminuten; zu Beginn jedes Lieds hören und sehen es die Passanten (einige bleiben stehen, einige schauen), am Ende gibt jeder Passant im Umkreis von 12 m mit 10 % Wahrscheinlichkeit eine Münze (50 Pfennig, 1 DM oder 2 DM). Geld gibt es nur von 8 bis 22 Uhr und an einer Stelle (Umkreis 60 m) für höchstens 20 Lieder am Spieltag – danach kennen die Leute dort das Lied. Wer mehr als 5 m weggeht, in einen Wagen steigt oder festgenommen wird, hört auf.
3. **Tagelohn.** Betriebe mit Hof (Lager, Spedition, Schrottplatz, Bootswerft, Baumarkt, Fischhalle) nehmen morgens in den ersten zwei Stunden nach dem Öffnen einen Tagelöhner: 4 Stunden am Stück am Betrieb bleiben (bis 25 m), dann 32 DM bar auf die Hand, ohne Papiere – **Schwarzgeld**. Wer vorher geht, bekommt nichts. Einmal am Spieltag; nicht, wer gesucht ist; nicht im eigenen Betrieb.
4. **Geldweg wie A2 Fassung 2:** alles kommt aus dem Topf der Bewohner (`hh:lohn`), ohne Zwischenstand – Pfand über die Kasse des Ladens (Topf → Kasse → Spieler im selben Augenblick, die Kasse bleibt gleich), Münzen und Tagelohn direkt (Topf → Spieler; der Tagelohn kommt als Schwarzgeld an). Keine Kasse der Stadt ändert sich – außer der des Trödlers beim Kauf der Gitarre (ein gewöhnlicher Kauf).
5. **Mit der Arbeit (A2) verbunden:** während einer Schicht der Anstellung gibt es keine Musik und keinen Tagelohn; beginnt eine Schicht, enden sie (der Tagelohn ohne Geld).
6. **Ereignisse an die Leute** (NPC I, markierte Stelle in `npc.js`, Klasse „job“): `job_pfand` (Flaschen aufheben: einzelne schauen), `job_musik` (Liedanfang: stehen bleiben, schauen), `job_tagelohn` (Beginn und Ende am Betrieb: einzelne schauen). Keine Zeugen, keine Meldung, keine Panik.
7. **Sichtbar** in der Probe-Spieldatei der Spur (`tools/karte3/ausbau_a_probe.js`, Gruppe „Ausbau A3 (Probe): Kleinkram“; Flaschen als Platzhalter-Marken, Zettel als Platzhalter) mit Sprungpunkten „Test: A3 – …“ und Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) angemeldet.

## 2. Was nicht gebaut wird
Keine Handgriffe (Flaschen fliegen nicht, kein Töne-Spiel auf der Gitarre, kein Verladen von Hand) – die Zeit vergeht, mehr nicht; Handgriffe und Gefühl sind Design und gehören dem Projektinhaber. Keine Flaschen in Tonnen, Höfen oder an Bänken (die Karte hat dafür noch keine Daten), kein Penner mit Tipp, keine anderen Tagelöhner, die morgens am Tor warten, keine Ruhestörung in der Nacht, kein Ordnungsamt, kein Verkauf der Gitarre, kein Gepäck außer Flaschenbeutel und Gitarre (Fundsachen sind Paket A8). Kein Ruf (Aufstieg ist Paket A4). Speichern: Paket A11. `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert; `arbeit.js` unverändert.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Kleinkram ↔ Geld | `buche(hh:lohn → kasse, 'pfand_ausgleich')` + `buche(kasse → sp:bar, 'pfand')`; `buche(hh:lohn → sp:bar, 'strassenmusik')`; `buche_schwarz(hh:lohn → sp:bar, 'tagelohn')`; `bezahle(kasse, 'gitarre')` | Geld aus dem Nichts; Tagelohn als sauberes Geld oder Pfand und Münzen als Schwarzgeld; mehr Pfand als Flaschen; Tagelohn ohne die vollen 4 Stunden | `k3-kleinkram` K1, K4, K6, K7 |
| Kleinkram ↔ Wirtschaft I | liest `laeden` (art, auf, kasse), `offen(L, tag, mi)`, `pool` | irgendeine Kasse oder ein Haushalt hat durch Pfand, Musik oder Tagelohn einen anderen Stand (außer dem Trödler nach dem Kauf) | K1 (jeder Topf nach jedem Tag, zwei Welten) |
| Kleinkram ↔ Betriebe | liest `S` (Stand, eigener Betrieb) | Pfand oder Tagelohn an einem leeren Laden; Tagelohn im eigenen Betrieb | K4, K7 |
| Kleinkram ↔ Polizei I/II | Haken `fahndung()`, `gewahrsam()` | gesucht als Tagelöhner genommen; Musik, Sammeln oder Tagelohn im Gewahrsam | K3, K6, K7; Gesamtwelt |
| Kleinkram ↔ Auto, Bus, Bahn, Taxi | Haken `unterwegs()` | aus dem Wagen Flaschen aufheben, im Wagen spielen oder als Tagelöhner zählen | K3, K6, K7 |
| Kleinkram ↔ Arbeit (A2) | liest `arbeit.schicht` | Lohn der Anstellung und Tagelohn oder Münzen für dieselbe Zeit | K6, K7 |
| Kleinkram ↔ Leute I | `ereignisse.melde('job_pfand' / 'job_musik' / 'job_tagelohn')`; `npc.js` ARTEN, Klasse „job“; Haken `leute(x, y, r)` → Zahl der Passanten im Umkreis (aus dem Fuß-Kern) | ein Ereignis macht Zeugen, Meldungen oder Panik; Münzen ohne Passanten; mehr als 200 Ereignisse je Spielminute | K6, K8 |
| Kleinkram ↔ ÖPNV-Daten | liest die Haltestellen-Schilder (`k3oe`, `k3sb`: `sx`, `sy`) als Pfandstellen | – (nur Orte) | K2 |
| Kleinkram ↔ Uhr | rechnet aus der Spieluhr; Tageswechsel je Schritt nachgeholt; merkt sich, bis wann der Spieler zuletzt am Platz war (LA7) | Tagelohn oder Münzen für Zeit, in der der Spieler weg war (auch nach einem Zeitsprung); Flaschen, die sich über Tage stapeln | K2, K6, K7 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Pfand je Flasche | 25 Pfennig | `daten/preise.json` `pfand` (altes Spiel, `erfahrungen.md` 8: „25 Pfennig je Flasche“); Recherche siehe Quellen |
| neue Flaschen je Stelle und Spieltag | 0 / 1 / 2 mit Gewicht 50 / 35 / 15 (im Mittel 0,65); höchstens 3 liegen | **A** |
| Pfandstellen | Haltestellen-Schilder und Sichtpunkte der Läden Kiosk, Späti, Imbiss, Currywurst, Kneipe, Hafenkneipe | `erfahrungen.md` 8 („an Bänken, Haltestellen, Kiosken, Tonnen, in Höfen“ – davon hat die Karte Haltestellen und Läden) |
| aufheben | zu Fuß bis 2,5 m; Beutel höchstens 20 Flaschen | **A** |
| abgeben | offener Laden der Arten Kiosk, Späti, Supermarkt, Kaufhalle, Discounter, Getränkemarkt, Getränke, Tankstelle, bis 8 m | **A**; Nähe wie Betriebe und Arbeit |
| Gitarre | 80 DM, beim Trödel, einmal | **A** (geschätzt; Recherche siehe Quellen) |
| Lied | 3 Spielminuten; Ereignis zu Beginn | **A** |
| Münze | jeder Passant bis 12 m am Liedende mit 10 %: 50 Pf / 1 DM / 2 DM mit Gewicht 60 / 30 / 10 | Spanne 0,50–2 DM aus `daten/preise.json` `gitarre`; Wahrscheinlichkeit **A** (Ziel: an gewöhnlichen Stellen unter dem Stundenlohn von 9,60 DM, an belebten darüber) |
| Musik bringt Geld | 8 bis 22 Uhr; je Stelle (Umkreis 60 m) höchstens 20 Lieder am Spieltag | **A** |
| Musik endet | über 5 m vom Platz, im Wagen, im Gewahrsam, bei einer Schicht der Anstellung | **A** |
| Tagelohn | 32 DM für 4 Stunden am Stück (8 DM je Stunde), schwarz; alles oder nichts | Spanne 1–10 DM je Stunde ohne Papiere (taz 1992, siehe Quellen); Wert und „alles oder nichts“ **A** |
| Tagelohn anheuern | in den ersten 2 Stunden nach dem Öffnen des Betriebs, bis 8 m, einmal am Spieltag, nicht gesucht (ab Stufe 1), nicht im eigenen Betrieb | **A** |
| Tagelohn: am Betrieb bleiben | bis 25 m, zu Fuß | wie Arbeit `weg_m` |
| Leute: Flaschen aufheben | Sicht 8 m: schauen 20, nichts 80 | **A** |
| Leute: Liedanfang | Sicht 15 m, hören 25 m: stehen bleiben 25, schauen 30, nichts 45 | **A** |
| Leute: Tagelohn Beginn/Ende | Sicht 12 m: schauen 25, nichts 75 | **A** |

## 5. Prüfung zuerst (`test/k3-kleinkram.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/kleinkram-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| K1 Geld stimmt | `geld.pruefe()`, `wirtschaft.pruefe()`, `kleinkram.pruefe()` 0 nach jedem Fall; zwei Welten mit und ohne Kleinkram über einen Monatswechsel: jeder Geldtopf außer Bargeld des Spielers und Topf der Bewohner nach jedem Spieltag gleich (LA6) |
| K2 Flaschen entstehen | Zahl der Stellen aus den Daten; je Tag 0–2 neue, im Mittel 0,65; nie über 3; ohne Spieler stapelt sich nichts; fester Zufall (zweimal gleich, andere Saat anders); Spielstart Tag 0 |
| K3 Aufheben | 2,4 / 2,6 m; Beutel 20 (die 21. bleibt liegen); im Wagen, im Gewahrsam nicht |
| K4 Abgeben | jeder Ablehnungsgrund (keine Flaschen, Art nimmt kein Pfand – auch das Pfandhaus, zu, 7,9 / 8,1 m, leerer Laden); Betrag, sauber, Kasse gleich, Topf zahlt; Topf ohne sauberes Geld |
| K5 Gitarre | 80 DM beim Trödel; zu wenig Geld; nur einmal; andere Art nicht; Kasse des Trödlers +80 DM |
| K6 Straßenmusik | Bedingungen (Gitarre, zu Fuß, nicht im Gewahrsam, keine Schicht); Lied alle 3 Minuten; Münzen nur 50 / 100 / 200 Pf, Anteil 10 % je Passant (viele Lieder, feste Passantenzahl), ohne Passanten nichts; 7:59 / 8:00 und 21:59 / 22:00; 20 / 21 Lieder an einer Stelle, 59 / 61 m daneben, neuer Tag; 4,9 / 5,1 m weg; im Wagen; Schicht beginnt; Zeitsprung |
| K7 Tagelohn | Fenster (eine Minute vor dem Öffnen, beim Öffnen, 1:59 / 2:00 danach); Arten; Sonntag; einmal am Tag; gesucht Stufe 0/1; eigener und leerer Betrieb; 3:59 gegangen → nichts, 4:00 → 32 DM schwarz; 24 / 26 m; weg und vorspulen → nichts; am Platz vorspulen → 32 DM; Schicht der Anstellung beendet ihn ohne Geld; Betrieb schließt nicht vor Ende (Öffnungszeiten der Daten) |
| K8 Ereignisse und Leute | Tabelle der Arten in `npc.js` gegen die Sollwerte; Ort, Reichweite, Absender; mit NPC I: beim Lied bleiben Passanten stehen, die Zahl der Zuhörer wächst; keine Zeugen, Meldungen, Panik |
| K9 Daten und Gleichlauf | Stellen und Läden der Daten (Zahlen); Probelauf zweimal dieselbe Prüfsumme; Welt mit Kern ohne Handlung = Welt ohne Kern; Prüfsumme unterscheidet Beutel, Gitarre, Stelle des Tagelohns |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-kleinkram-mutationen.cjs`) |
| Langlauf | 30 Spieltage: jeden Tag eine Runde Flaschen (feste Strecke), eine Stunde Musik am Markt, ein Tagelohn – Geld je Art und Tag |

## 6. Gebaut und gemessen (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1335-ausbau-a)
- **Kern** `src/k3/kleinkram.js` (Fassung 1), geschrieben nach der Prüfung (Ausgangswert „Kern fehlt“). `npc.js`: drei Arten der Klasse „job“ an der markierten Stelle. `gesamt.js`: Kleinkram nach der Arbeit angemeldet (markierte Stelle), Zuhörer aus den Läufern `T.F`.
- **Prüfung** `test/k3-kleinkram.cjs`: 9 von 9. Vor dem ersten grünen Lauf drei Aufbaufehler der Prüfung berichtigt (LA9 a–c) und zwei Fälle ergänzt (Zuhörer werden am Platz in 12 m gefragt; 61 m auf der anderen Seite ist eine neue Stelle). Gegenproben: `test/k3-kleinkram-mutationen.cjs` (110) – Ergebnis im Kurzstand.
- **Gesamtwelt** `test/k3-kleinkram-gesamt.cjs` (vor der Verknüpfung geschrieben, Ausgangswert 0 von 6): 6 von 6, Gegenproben der Verknüpfung 8 von 8.
- **Gemessen** (Prüfung, Daten der Probe): 154 Stellen (36 Schilder, 118 Läden), neue Flaschen je Tag 50,6 / 34,5 / 14,9 %; nach 10 Tagen alle Stellen voll. Langlauf 34 Tage mit fester Runde: Pfand 4,29 DM je Tag (17,2 Flaschen an 12 Stellen), Musik 5,09 DM je Tag (10 Lieder vor 6 Passanten), Tagelohn 32 DM an 30 Tagen; jeder der 8 663 Geldtöpfe außer Bargeld und Topf der Bewohner an jedem Tag gleich wie ohne Kleinkram. Mit 10 Passanten: 16,82 DM je Stunde Musik. **In der Gesamtwelt** am Markt um 11 Uhr nur 0–1 Läufer in 12 m (36 in der Blase): 10 Lieder, 3 Zuhörer, 0 DM – bei der jetzigen Läufer-Dichte bringt Musik fast nichts (offen, nicht verstellt).
- **Zweiter Prüfer** (eigener Agent, Vorlage `pruefer-vorlage.md`): 8 Befunde, 17 von 18 seiner Fehlervarianten waren grün. Alle eingearbeitet → **Fassung 2** des Kerns (Tagelohn prüft die Schicht selbst und endet mit ihr, kein Tagelohn im eigenen Betrieb, Platzzähler je Tag, Musik und Tagelohn schließen sich aus, Musik zählt ihre Lieder selbst); seine Varianten wurden Fälle und Mutationen. Danach Prüfung 10 von 10, Gegenproben 132 von 132 (`art/karte3/kleinkram-gegenproben-nachlauf.txt`), Gesamtwelt 6 von 6 (8 von 8).
- **Sichtbar** in `dist/der-block-karte3-probe-a.html`: Gruppe „Ausbau A3 (Probe): Kleinkram“, Zettel „Kleinkram“, Flaschen als grüne Kästchen; Sprungpunkte „Test: A3 – Pfand: Flaschen aufheben und am Kiosk abgeben“, „Test: A3 – Gitarre beim Trödel kaufen“, „Test: A3 – Straßenmusik am Markt“, „Test: A3 – Tagelohn am Betrieb (morgens)“. Hauptspieldatei byte-gleich.

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Design – Jobs“, Abschnitt 2 und 4; `ausbau-lauf-a.md` Punkt 6), Stand 27.11.2026: „Kleinkram von der Straße“ (Pfand, Straßenmusik, Tagelöhner); „Jedes Job-Paket meldet seine Vorgänge als Ereignisse an die Leute-Kerne“; „Ja, Claude entscheidet“ (kippbar).
- **Erfahrungen** (`erfahrungen.md` 8, 10, 12, Stand 13.11.2026, in Lauf 3 gelesen): „Pfand [K]: Flaschen liegen an Bänken, Haltestellen, Kiosken, Tonnen, in Höfen; fliegen beim Näherkommen zum Spieler; 25 Pfennig je Flasche“; „Straßenmusik: mit der Gitarre Töne in der richtigen Reihenfolge spielen; bezahlt wird nach Publikum in der Nähe“; Leiter „Pfand, Gitarre, Kurier, Taxi-Job → …“; „Fundregeln: Auf Gehweg und Straße liegt nur Pfand“. Übernommen: die Idee und die Zahlen 25 Pfennig und 0,50–2 DM; nicht übernommen (Handgriff, Design): das Heranfliegen der Flaschen, das Töne-Spiel. Tagelohn gab es im alten Spiel nicht.
- **Preise** (`daten/preise.json`, Stand des alten Spiels): `pfand` 0,25, `gitarre` [0,5, 2].
- **Arbeit, Fassung 2** (`bauzettel-arbeit-ab.md`, `src/k3/arbeit.js`, Stand 28.11.2026): Geldweg aus dem Topf der Bewohner ohne Zwischenstand, Anwesenheit „zuletzt gesehen“, Haken `unterwegs`, Ereignisse am Sichtpunkt, Lehren LA6–LA8.
- **Kerne** (Stand 27.–28.11.2026): `geld.js` (`buche`, `buche_schwarz`: was ankommt, ist Schwarzgeld; `bezahle`), `wirtschaft.js` (`offen`, `pool`), `betriebe.js` (`S`, `_nah` 8 m), `npc.js` (Klasse „job“), `fuss.js` (`leute`, `lage`), ÖPNV-Daten `k3oe`, `k3sb` (Haltestellen-Schilder `sx`, `sy`).
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, Stand 11.–18.11.2026, in Lauf 3 gelesen): eine Wahrheit; fester Takt; Ereignisse wirken in der nächsten Runde; eigener Zufall; nichts hängt für immer; erst messen.
- **Netzrecherche (28.11.2026):** (a) Tagelohn: taz, 8.10.1992, „Die Kleinen kriegt man, die Großen nicht“ (https://taz.de/Die-Kleinen-kriegt-man-die-Grossen-nicht/!1649477): Untersuchung der Gewerkschaft zu rund 1 500 Arbeitern ohne Papiere auf Hamburger Baustellen – „illegal zu Hungerlöhnen von einer Mark bis zehn Mark pro Stunde“. Daraus: 8 DM je Stunde (oberer Teil der Spanne, unter dem Nettolohn der Anstellung von 9,60 DM). **Für 1995–1997 und für Ostdeutschland kein Beleg gefunden.** (b) Pfand: Bundestags-Drucksache 13/2116 vom 7.8.1995 (https://dserver.bundestag.de/btd/13/021/1302116.pdf): „Eine gesetzliche Regelung zur Erhebung eines Pfands bei Getränkemehrwegverpackungen besteht nicht. In der überwiegenden Mehrzahl aller Fälle wird jedoch ein Pfand erhoben.“ – **kein Betrag belegt**; die 25 Pfennig stammen aus dem alten Spiel und sind nicht nachgelesen. (c) Preis einer gebrauchten Gitarre 1996: nicht gesucht, geschätzt.
- **Fehlerliste** F56, F59, F65–F80, LA1–LA8; Regeln im Kurzstand Abschnitt 5.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Es gibt genug Stellen für Flaschen** – geprüft am Objekt D der Probe-Spieldatei: 36 verschiedene Haltestellen-Schilder (26 Bus-Halte, 10 Bahn-Halte, zum Teil am selben Schild) und 118 Läden, in denen getrunken wird, alle mit Sichtpunkt in `npc-daten.json` – zusammen 154 Stellen, im Mittel rund 100 neue Flaschen (25 DM) am Spieltag in der ganzen Stadt.
2. **Es gibt Läden, die Pfand nehmen** – geprüft: 51 (Kiosk 33, Späti 5, Getränke 4, Supermarkt 3, Discounter 2, Tankstelle 2, Kaufhalle 1, Getränkemarkt 1). Das eine Pfandhaus der Daten ist ein Leihhaus und nimmt keine Flaschen.
3. **Es gibt Trödler** – geprüft: 11 Läden der Art `troedel`, werktags 7:00–18:30 Uhr.
4. **Betriebe mit Hof öffnen werktags um 7 Uhr und bleiben über 6 Stunden offen** – geprüft: 12 Betriebe (Lager 7, Spedition, Schrottplatz, Bootswerft, Baumarkt, Fischhalle), werktags 7:00–18:00 oder 18:30 Uhr, samstags 7:00–13:00 oder 14:00 Uhr, sonntags zu – ein Block von 4 Stunden, der bis 9 Uhr beginnt, endet immer vor Ladenschluss.
5. **Der Topf der Bewohner hat immer genug sauberes Geld** – geprüft in A2 (Langlauf: nie unter 4,66 Mio. DM vor Schichtbeginn).
6. **`buche_schwarz` macht aus sauberem Geld des Gebers Schwarzgeld beim Empfänger und hält die Bilanz** – geprüft am Kern: `geld.js` Zeile 109–114 (zählt `verschmutzt`), `pruefe()` Zeile 203.
7. **Die Zahl der Passanten im Umkreis lässt sich aus dem Fuß-Kern lesen** – geprüft: `fuss.js` `leute` (Liste) und `lage(m)` (Ort).
8. **NPC I hört nur auf Arten, die beim Verbinden in der Tabelle stehen** – geprüft in A2 (Annahme 7 dort): die neuen Arten müssen in `npc.js` stehen (markierte Stelle).
