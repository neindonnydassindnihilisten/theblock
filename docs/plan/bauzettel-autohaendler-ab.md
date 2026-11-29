# Bauzettel B8 „Autohändler, Garage, Tuning“ (Spur B, Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b)

Fassung 1, 29.11.2026, 06:5x. Alle Zahlen und Regeln: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W51–W54 in `wahlen-b.md`). Namen und Aussehen: Platzhalter (Modellnamen aus `daten/fahrzeuge.json`, Ladennamen aus `wirtschaft.json` – beide schon Platzhalter). Kein Code aus `alt/` (dort nur Logik und Zahlen gelesen: `alt/src/68-garage.js`).

Maßstab (ausbau-1127.md): „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Vorbild: das alte Spiel (erfahrungen.md 3, alt/src/68-garage.js: Händler mit Garage bis 12, Tuning Motor/Bremsen/Reifen/Panzer/Nitro); aus GTA nur die Form: Garagen als Arten mit Regeln (R20), Tuning-Werkstätten (re3-studie.md 36). In San Andreas kauft man keine Autos beim Händler, und die SA-Tuner bieten Nitro, Felgen, Lack, Teile – kein Motor-, Bremsen- oder Panzer-Tuning (Fassung 2, Befund 1).

## 1. Verbindungsplan
| Verbindung | Womit | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Händler ↔ Geld | `geld.js` `bezahle('kasse:<Laden>', Pfennig, {nurSauber})` | Kauf mit Schwarzgeld; Geld entsteht oder vergeht; Kauf ohne Deckung | H2 |
| Händler ↔ Karte | Laden `autohaendler` aus `wirtschaft.json` (Lage, Öffnungszeiten), Bordsteinplätze `netz.parken` | Wagen erscheint auf der Fahrbahn, auf einem belegten Platz oder im Haus | H3 |
| Besitz ↔ Autoklau (B6) | `AK.aufnehmen(w)`: der Wagen steht wie ein stehengelassener Wagen (steigt ein mit F, steht auf der Spur im Verkehr), aber gehört dem Spieler | gekaufter Wagen gesucht, angezeigt oder fortgenommen; zählt bei „höchstens 4“ mit | H4, H5 |
| Besitz ↔ Schaden (B7) | Zustand am Wagen (`zustand`, `kaputt`); Wrack außer Sicht → zum Händler geschleppt | Zustand geht beim Holen/Einsteigen verloren; Wrack verschwindet ohne Eintrag | H6, H7 |
| Tuning ↔ Schaden (B7) | `tuning.panzer` verringert den Schaden (× 1 − 0,22 je Stufe), Masse + 12 % je Stufe | Panzer ohne Wirkung; Wirkung auf fremde Wagen | H9 |
| Tuning ↔ Fahren | Werte am Wagen (`fahrwerte`: Spitze, Zug, Bremse, Haftung, Lenkung, Nitro) – `fahren.js` ist gesperrt und liest sie (noch) nicht | Kern ändert `fahren.js` oder den Motor | H12 |
| Polizei II ↔ Besitz | Lackierer färbt `T.auto.farbe` – die Farbe bleibt am eigenen Wagen | neue Farbe geht beim Holen verloren | H8 |

## 2. Was, was nicht, Grenzen, woran fertig
- **Kaufen** am Händler (Laden `autohaendler`, eins in der Stadt: L002): zu Fuß bis 40 m vom Laden, offen (werktags 7–18, samstags 7–13 Uhr, aus den Daten), höchstens 12 eigene Wagen, nur sauberes Bargeld. Angebot: die Pkw mit Preis in `preise.json` (über `im_spiel` in `fahrzeuge.json`): Rostlaube 900, Kiste 6 500, Boombox Van 14 000, Dicker Schlitten 48 000, Turbo GT 125 000 DM. Der Wagen steht danach auf dem nächsten freien Bordsteinplatz bis 60 m vom Händler.
- **Garage** (Liste der eigenen Wagen, wie `alt/src/68-garage.js`): „Holen“ am Händler stellt den Wagen auf den Stellplatz; steht er woanders, ist er dort fort (der Händler holt ihn); sitzt man drin: nein. Ein kaputter Wagen (0 %) wird „repariert und geholt“ für 15 % des Kaufpreises (auf 10 DM, `preise.json` `reparatur` 0,15), nur sauberes Geld, danach 100 %.
- **Eigene Wagen in der Stadt:** stehen, wo man sie lässt, gehen nie von allein fort, sind nie gesucht; ein Wrack (0 %) wird abgeschleppt, sobald keiner hinsieht (dann „kaputt“ in der Garage).
- **Tuning** am Tuner (Werkstatt mit „Tuning“ im Platzhalter-Namen: L237): im eigenen Wagen, stehend, bis 30 m, offen; Stufen der Reihe nach: Motor 3 (380, 2 900, 7 800 DM), Bremsen 2 (640, 1 500), Reifen 2 (900, 1 700), Panzer 2 (1 300, 3 600), Nitro 1 (2 400) – `preise.json` `tuning`; Bargeld (schwarz zuerst); sofort. Wirkung als Werte am Wagen (alt: Motor +7 % Spitze, +14 % Zug je Stufe; Bremsen +18 %; Reifen +12 % Haftung, +7 % Lenkung; Panzer −22 % Schaden und +12 % Masse je Stufe; Nitro an).
- **Nicht:** Verkaufen/Schrottpresse, Lacke/Muster/Felgen (Design: Frage), Radar und Karte (Motor gesperrt: Kästchen und Zettel als Platzhalter), Wagen im Wasser („versenkt“: es gibt kein Wasser für Autos), Händler-Personal, Probefahrt, Fahrwerte im Motor (fahren.js gesperrt).
- **Fertig, wenn:** Prüfung `test/k3-autohaendler.cjs` H1–H12 grün mit allen Gegenproben rot, Ladetest `test/k3-autohaendler-welt.cjs` ok mit Gegenprobe rot, Sprungpunkte in „Neu zum Testen“, zweiter Prüfer behoben, B6- und B7-Prüfungen grün, Hauptspieldatei byte-gleich.

## 3. Was unbemerkt falsch sein kann, und womit gemessen (Prüfung zuerst)
| Nr. | Prüfung | Soll |
|---|---|---|
| H1 | Angebot | genau die 5 Modelle mit Preis aus preise.json, Länge aus dem Katalog; kein Bus, Taxi, Einsatz, Crew, Zweirad |
| H2 | Kaufen | 39 m: ja, 41 m: zu_weit; im Wagen: nein; geschlossen (Sonntag, Samstag 14 Uhr): nein; Schwarzgeld reicht nicht: zu_wenig (Geld unverändert); sauber: Preis vom Bargeld in die Kasse des Händlers, Summe aller Töpfe gleich; 12 Wagen: voll |
| H3 | Stellplatz | auf einem Bordsteinplatz bis 60 m, nicht `fest`, nicht unter einem anderen Wagen; zwei Käufe: zwei Plätze; der Platz ist danach gesperrt |
| H4 | Einsteigen | zu Fuß bis 1,5 m: `AK.versuche()` → eigen, `T.auto` = der Wagen; keine Tat, keine Zeugen, kein Alarm |
| H5 | Bleibt | 400 m weg, außer Sicht, 10 Spielminuten: der Wagen ist noch da; fünf eigene + B6-Wagen: B6 hält höchstens 4 fremde, eigene zählen nicht; nie gesucht (Anzeige, Sachfahndung) |
| H6 | Holen | draußen: am Stellplatz, alter fort, kostet nichts; drin: nein; Zustand und Tuning bleiben |
| H7 | Wrack | eigener Wagen 0 %: im Blick bleibt er, außer Sicht ist er fort und „kaputt“; Holen kostet 15 % (auf 10 DM), nur sauber; danach 100 % |
| H8 | Farbe | nach dem Lackierer (Polizei II) bleibt die Farbe am eigenen Wagen, auch nach dem Holen |
| H9 | Tuning | Reihenfolge der Stufen, Preise, Kasse des Tuners, schwarz zuerst; nur eigener Wagen, stehend, bis 30 m, offen; Panzer: Schaden × 0,78 / × 0,56, Masse × 1,12 / × 1,24 |
| H10 | Gleichlauf | ohne eigenen Wagen: Prüfsumme mit Kern = ohne Kern; zwei Läufe mit Kauf gleich; der Kern ist in der Prüfsumme |
| H11 | Langlauf | 3 Saaten × 30 Spielminuten mit 3 Käufen, Fahren, Aussteigen: kein Abbruch, kein eigener Wagen verloren, keine Überlappung mit Bordstein-Wagen |
| H12 | Unberührt | `fahren.js`, Motor, `verkehr.js`, `polizei*.js`, `npc.js`, `geld.js` unverändert; `autoklau.js`, `schaden.js` wie `test/k3-stand-b.json` |

Ausgangswert vor dem Kern: 0 von 12 (`art/karte3/ausbau-b/b8-ausgangswert.txt`). Gegenproben: `test/k3-autohaendler-mutationen.cjs`, je Regel und Zahl eine.

## Quellen
- `erfahrungen.md` 3 (Stand 26.11.): „gekaufte Autos gehören einem (kein Klauen, keine Fahndung), stehen vor dem Laden, bis 12 Stück, auf Karte und Radar markiert; kaputt oder versenkt = gegen Anteil des Preises reparieren und holen; Farbe vom Lackierer bleibt“; „Tuning [P]: Motor in 3 Stufen, Bremsen, Reifen, Panzerung in je 2, Nitro“; „Nitro nur in manchen Autos … Idee: beim Tuner nachrüsten“.
- `gamedesign-1125.md` Geld (Stand 26.11.): „Konto, Wohnung, Auto vom Händler brauchen sauberes Geld“; `bauzettel-geld-gd.md`: `bezahle(..., {nurSauber: true})` für den Autohändler.
- `daten/preise.json` (Stand 12.11.): `auto`, `tuning`, `reparatur` 0,15; Zuordnung Modell → Preis über `im_spiel` in `daten/fahrzeuge.json`.
- `alt/src/68-garage.js` (nur gelesen): Garage = Liste bis 12, „Holen“ stellt den Wagen neben den Laden und nimmt den alten weg, kaputt = `Preis × reparatur` auf 10; Tuning-Faktoren (Motor 0,07/0,14, Bremsen 0,18, Reifen 0,12/0,07, Panzer 0,22 Schaden, 0,12 Masse).
- `re3-studie.md` 9 und 36 (Stand 18.11.): Garagen als Arten mit Regeln (R20), „Unterschlupf-Garage (behält Autos)“, „drei Tuning-Werkstätten nach Auto-Szene“.
- `immobilien.md` (Stand 18.11.): „Unterschlupf wie in San Andreas: speichern, Garage, Kleiderschrank“ – die Garage am Unterschlupf kommt mit den Immobilien (Spur A/später); B8 baut die Garage des Händlers.
- `art/karte3/wirtschaft.json`: Laden L002 `autohaendler` (1857,9 / 1123,1, auf werktags 420–1080, samstags 420–780), L237 `werkstatt` mit Tuning im Namen (952,6 / 849,5), ebenso Werkstatt der Polizei II (Lackierer, B7-Reparatur).
- Zahlen ohne Quelle: 40 m (Annahme A1), 60 m, 30 m (wie B7), Tuning sofort.

## Annahmen (vor dem Bau an den Daten geprüft, 29.11., 06:5x)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | Der Händler liegt nah an einer Straße | L002 → nächster Bordsteinplatz, nächste Spur | 31,1 m (B6769), 33,3 m – Platz mit Fahnen hinter dem Gehweg → Kaufen bis 40 m |
| A2 | Es gibt genau einen Autohändler und einen Tuner | `wirtschaft.json` laeden nach `art` und Namen | 1 × `autohaendler` (L002); Werkstätten mit „Tuning“: 1 (L237, auch in `polizei2-daten.json` `werkstaetten`) |
| A3 | Die Angebots-Modelle stehen im Katalog der Probe mit Länge | `fahrzeuge.json` `im_spiel` und `laenge_m` | rostlaube→klammer, kiste→kritz, boombox_van→van, schlitten→limo, turbo_gt→sport (Länge im Katalog `k3typ`) |
| A4 | B6 behandelt Wagen in `AK.wagen` ohne Geist als „eigen“ (F steigt ein), setzt `merkmal` beim Einsteigen, nimmt sie in `aufraeumen` fort | gelesen `autoklau.js` 87–95, 186–202, 231–235 | stimmt → eigene Wagen brauchen eine Ausnahme in `aufraeumen` (markiert B8) |
| A5 | `bezahle(..., {nurSauber: true})` lehnt ab, wenn das saubere Bargeld nicht reicht, und bucht sonst in einem Vorgang | gelesen `geld.js` 59–66, 101–109, 126 | stimmt |
| A6 | Der Lackierer schreibt die Farbe an `T.auto` (gesamt.js) bzw. an den Wagen des Motors (Probe) | gelesen `gesamt.js` 74, `polizei2_probe.js` 14 | stimmt – Farbe bleibt am Wagen-Objekt |

## Fassung 2 – nach dem zweiten Prüfer (29.11.2026, 07:2x; Bericht `art/karte3/ausbau-b/b8-zweiter-pruefer.md`, 14 Befunde, 15 Fehlervarianten)
Geändert (entschieden nach Vorschlag, 27.–29.11., kippbar; Wahlen W52 Fassung 2, W53 Fassung 2, W54):
- **Tuning an jedem Wagen**, in dem man sitzt (wie im alten Spiel: „Nur in diesem Auto – klaust du ein neues, ist es weg“); die Teile bleiben an diesem Wagen-Objekt, beim eigenen also in der Garage (Befund 2).
- **Nitro ab Werk** für die Wagen mit Nitro im alten Spiel (Turbo GT, Crew-Wagen; `D.k3ah.nitro_ab_werk`); der Tuner sagt dort „voll“ (Befund 3).
- **Panzer** wie im alten Spiel vollständig: Schaden × (1 − 0,22·p) / (1 + 0,35·(p − 1)), Masse × (1 + 0,12·p); die Masse wirkt im Stoß zusätzlich über den Faktor von B7 (Wand: × 0,78 / × 0,415; gegen 1 300 kg mit der Rostlaube: 12,57 / 6,37 % bei 10 m/s) (Befund 4).
- **Reparatur** beim Händler mit Bargeld, Schwarzgeld zuerst (wie B7; „nur sauber“ gilt nur für den Kauf); 15 % des Preises bleibt (Abschleppen + Totalschaden, alt: `Garage.fix`) – die B7-Werkstatt (höchstens 750 DM) repariert nur, was noch fährt (Befund 5, Frage).
- **frei()** (Gewahrsam, Fahrgast) und **offen(id) der Betriebe** (pleite = zu) gelten beim Kaufen, Holen, Tunen (Befunde 7, 10).
- **Holen:** ein Wrack, das noch steht, kostet wie ein abgeschlepptes (Befund 8); steht der Wagen schon beim Händler, bleibt er stehen; anderswo im Blick: „im_blick“ (Befund 9); ohne freien Platz: „kein_platz“ (geprüft, Befund 10).
- Breite aus dem Katalog; Anteil aus den Daten (`D.k3ah.reparatur`) (Befunde 11, 13). „Probe: neben mich“ nimmt kein Wrack.
- Prüfung geschärft: H1 Breite, H2 Gewahrsam/Betriebe/Wrack zählt bei voll, H5 eigene außer Sicht, H6 am Händler/im Blick/kein Platz/Tuning bleibt/Gewahrsam, H7 nah außer Sicht/beschädigt bleibt/Wrack im Blick/Tuning bleibt, H9 Wagen gegen Wagen/fremder Wagen/Nitro ab Werk, H10 Lage, Zustand, Tuning einzeln; Gegenproben 74 (M04 gleichwertig, gestrichen).
**Nicht gebaut, als Frage an den Projektinhaber (Befunde 6, 12):** eigene Wagen auf der Fahrbahn abschleppen lassen (Ordnungsamt, Kosten, Verwahrstelle); Halter und Kennzeichen (eine Tat im eigenen Wagen verrät den Spieler); TÜV, Lachgas, Panzerung beim Tuner; Holen nur zu Öffnungszeiten (sonntags kein eigener Wagen); Kaufen während einer Fahndung; ein Händler für alles; ohne Speichern ist die Garage nach dem Neuladen leer (ein Speichern gibt es im neuen Spiel noch nicht).
