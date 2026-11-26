# Bauzettel Polizei I – Zeuge geht melden, Stufen, Streifen auf dem Spurnetz, Suche am letzten bekannten Ort, Beschreibung (Gamedesign-Lauf 7, 26.11.2026, 03:25; Fassung 1) – Paket 6

Auftrag 2026-11-26-0318-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„Stufen und Ablauf wie GTA, aber mit der Entscheidung ‚Zeuge muss melden‘; Suche am letzten Ort.“** Entscheidungen 25.11.: „Zeuge muss melden gehen (Telefonzelle oder Wache); wer ihn aufhält oder einschüchtert, verhindert die Meldung. Gilt weiter: Fahndung nur mit Zeugen oder wenn ein Polizist es sieht (11.11.)“; „Stufen: realistisch 1996 (Streife sucht → mehrere Streifen mit Sperren → Sondereinsatzkommando), kein Panzer“; Nachtrag 11:21: „Orte setzen die Läufe nach Vorbild, kippbar: Polizeiwache(n), Telefonzellen …“. Alles hier, was dort nicht steht: **entschieden nach Vorschlag, 25.–27.11., kippbar**.

## 1. Was gebaut wird
`src/k3/polizei.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach `fuss`, `npc`, `npc2`, eigener Zufallsstrang `polizei`). Abhängigkeiten nur als Übergabe (F68): Läufer `F`, NPC I `N` (Arten, `frei()` für die Sicht), `schweigt` (NPC II), `merkmale()` (Kleidung, Auto des Spielers – Platzhalter, Paket 7 ändert sie), Spurnetz. Daten `art/karte3/polizei-daten.json` aus `tools/karte3/polizei_daten.py`.
1. **Melden:** Wer laut NPC I / NPC II die Polizei rufen will (Ereignis `zeuge_will_melden`), wird **Melder**: Er geht auf dem Gehwegnetz zur nächsten Meldestelle (Telefonzelle oder Tür der Wache; Weg nach einem Abstandsfeld über das ganze Netz), telefoniert dort und erst dann gibt es eine **Meldung**. Verlässt er die Blase der Läufer, rechnet der Kern den Rest als Zahl (Weg ÷ Tempo). Geht er durch eine Tür ins Haus, ruft er von drinnen an.
2. **Verhindern:** schweigt er (NPC II: eingeschüchtert, bestochen), bricht er ab. **Aufhalten:** Steht der Spieler bis 3 m bei ihm, bleibt er stehen und ruft nicht (ein laufender Anruf beginnt danach von vorn); 15 Spielminuten am Stück aufgehalten → er gibt für heute auf.
3. **Laden meldet:** Nach einem Überfall auf einen Laden ruft das Personal vom Ladentelefon an (3 Spielminuten danach), nicht solange der Spieler bis 8 m vor dem Laden steht. Schutzgeld meldet niemand.
4. **Polizei sieht es:** Sieht eine Streife ein Verbrechen (Sichtweite der Art aus NPC I, nachts × 0,6, keine Wand dazwischen), gilt es sofort als gemeldet, doppelt so schwer, mit genauem Ort.
5. **Fahndung:** Punkte je Tat (einmal je Tat, gleich wie viele melden), Stufen 1–3; letzter bekannter Ort und Beschreibung (Kleidung, Auto zur Tatzeit) nur aus Meldungen und Sichtungen – **die Polizei weiß nie, wo der Spieler ist, außer sie sieht ihn**. Ende nach einer Zeit ohne Sichtung (je Stufe), danach Stufe 0.
6. **Streifen auf dem Spurnetz:** 4 Funkstreifen in der Stadt fahren Streife (zufällige Ziele bis 600 m), im Einsatz mit Blaulicht zum Ziel (kürzester Weg nach Fahrzeit über die Richtungen des Spurnetzes). Stufe 1: die nächste Streife; Stufe 2: drei Streifen und zwei Sperren (Verstärkung von außerhalb an Haupt- und Sammelstraßen 250–450 m um den letzten Ort); Stufe 3: dazu das SEK (ein Wagen, kommt nach 30 Spielminuten). Angekommen **suchen** sie: nacheinander Punkte auf dem Spurnetz im wachsenden Umkreis um den letzten Ort.
7. **Sichtung:** Eine Einheit erkennt den Spieler, wenn er bis 40 m (nachts 24 m) ohne Wand dazwischen ist und die Beschreibung passt (Kleidung oder Auto); ohne Beschreibung nur bei einer Tat vor ihren Augen. Sichtung: letzter Ort = Ort des Spielers jetzt, Uhr der Fahndung zurück, Punkte +1 (höchstens einmal je Spielminute nach einer Lücke).
8. **Probe-Spieldatei:** Entwickler-Menü „Polizei (Probe)“, Zettel (Fahndung: Stufe, Punkte, letzter Ort, Beschreibung; Melder unterwegs mit Ziel und Rest; Einheiten mit Abstand und Zustand), Kästchen über Meldern, Platzhalter-Kästen für die Einheiten **nur als Marke auf dem Spurnetz** (Höhe 0,4 m, blau, auf ihrer Fahrbahn) – keine Autos im Verkehr in diesem Paket (siehe 2.). Sprungpunkte „Test: Polizei – …“.

## 2. Was nicht gebaut wird
Loswerden außer „aus der Sicht und abwarten“ (Kleidung, Auto, Lackierer, Untertauchen, Uniform: Paket 7), Festnahme, Wache, Kaution (Paket 7), Kampf, Verfolgungsfahrt, Rammen, Polizisten zu Fuß, Sperren, die den Verkehr anhalten, Polizeiwagen als Autos im Verkehr (Szene wie beim Lieferwagen – braucht Blaulicht im Verkehr; `verkehr.js` bleibt unverändert, Frage im Schlussbericht), Funk und Sprüche, Handys (1996 selten; Frage), Gebiete mit schwächerer Fahndung, Polizei je Schicht des Viertels (`erfahrungen.md` 5, Idee aus dem alten Spiel: verworfen nach Vorschlag, kippbar – Grund: „nicht so deep“). Keine Änderung an `fuss.js`, `leute.js`, `verkehr.js`, `fahren.js`, `geld.js`, `wirtschaft.js`, `betriebe.js`, `npc.js`, `npc2.js`, `tools/welt_motor.html`, der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| NPC I (`npc.js`) | Ereignis `zeuge_will_melden` (`daten.nr`, `ereignis`, `beschreibung`), Arten `ARTEN`, `frei()` | Meldung ohne Zeugen, ohne Laden und ohne Polizei in Sicht; Fahndung durch eine Wand gesehen | P1, P8 |
| NPC II (`npc2.js`) | `zeuge_will_melden` von `npc2` (Opfer), `schweigt(m)` | Eingeschüchterter oder Bestochener meldet doch | P3 |
| Läufer (`fuss.js`) | Instanz-Haken `weiter`, Tempo `v`, `leute` | Melder läuft nicht zur Meldestelle oder geht über die Fahrbahn ohne Übergang; bleibt nach der Meldung stehen | P2 |
| Betriebe (`betriebe.js`) | Ereignis `ueberfall_laden` (`daten.laden`) | Laden meldet Schutzgeld; Laden meldet, während der Spieler davor steht | P1, P3 |
| Spieler (`welt.spieler`, `merkmale()`) | Ort, Kleidung, Auto | Polizei kennt den Ort des Spielers ohne Sicht oder Meldung; erkennt ihn ohne passende Beschreibung | P7, P8, P9 |
| Spurnetz (`spurnetz.json`) | Richtungen, Bögen, Tempo | Einheit abseits einer Fahrbahn; Weg ohne Verbindung | P6 |
| Polizei II (Paket 7, später) | `fahndung` (Stufe, letzter Ort, Beschreibung), `einheiten`, Ereignis `fahndung_neu`, `fahndung_ende`, `gesichtet` | – | – |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Telefonzellen | 162 auf dem Gehwegnetz (eine je 510 Einwohner), gierig nach Bewohnern im Umkreis 150 m, mindestens 60 m auseinander, je eine an Post und Markt | Mitte der 90er „mehr als 160.000 öffentliche Telefone“ der Telekom (Statista 4415, 2022) für rund 81,8 Mio. Einwohner; Lage **A** |
| Wache | eine: das Haus mit Tür am Ort „Wache“ der Karte (Bahnhofsviertel) | Karte (`bevoelkerung.json` → `O:Wache`); eine Wache für 82 592 Einwohner **A** (Stralsund, rund 65 000 Einwohner, hat ein Polizeirevier – nicht nachgeprüft; Frage im Schlussbericht) |
| Melder | geht mit mindestens 1,8 m/s (wie „Polizei rufen“ in NPC I) den kürzesten Weg auf Gehweg, Ecke, Weg und Übergang zur nächsten Meldestelle (Tür nur die der Wache); fliehen hat Vorrang (NPC I) | NPC I; Entscheidung „Zeuge muss melden gehen“ |
| Anruf | 2 Spielminuten an der Zelle bzw. am Schalter der Wache; drinnen (durch eine Tür ins Haus) ebenso | **A** |
| Außerhalb der Blase | Rest = Abstandsfeld am nächsten Knoten + Rest der Kante; Meldung nach Rest ÷ Tempo (echte Sekunden × 30) + Anruf | Läufer-Regeln; **A** |
| Aufhalten | Spieler bis 3 m (wie Kontakt in NPC II): Melder steht, Anruf beginnt danach neu; 15 Spielminuten am Stück → gibt auf | Entscheidung „wer ihn aufhält … verhindert die Meldung“; Zahlen **A** |
| Verhindern | `schweigt()` wahr → Abbruch, auch während des Anrufs | Entscheidung 25.11.; NPC II |
| Laden | nur `ueberfall_laden`; 3 Spielminuten nach dem Ereignis; Spieler bis 8 m vor dem Laden → nach 30 Spielsekunden neu prüfen; Beschreibung ja | **A** (das Personal sah den Täter; Telefon im Laden) |
| Polizei sieht es | Einheit bis zur Sichtweite der Art (`ARTEN.sehen`, nachts × 0,6), keine Wand dazwischen (`N.frei`), rundum | GTA 3: „bei Polizei im Umkreis von 14 m sofort“ (re3-studie.md 8); Sichtweite **A** |
| Punkte je Tat | Schwere der Art (Schutzgeld 1, Bedrohung 1, Bestechungsversuch 1, Raub 2, Überfall auf den Spieler 2 – zählt nicht, der Spieler ist Opfer –, Überfall Laden 3); von der Polizei gesehen × 2; einmal je Tat | Form GTA 3 („Punkte je Tat“, „Eine Tat zählt erst, wenn sie gemeldet ist“, re3-studie.md 8, R12, R13); Zahlen **A** |
| Stufen | ab 1 / 6 / 12 Punkten → Stufe 1 / 2 / 3; Sichtung +1 (nach mindestens 60 Spielsekunden ohne Sicht) | Form GTA 3 (Schwellen 40/200/400 …); Zahlen **A** |
| Einheiten je Stufe | 1: eine Streife · 2: drei Streifen + zwei Sperren · 3: dazu SEK (ein Wagen); nie mehr | Entscheidung „Streife sucht → mehrere Streifen mit Sperren → Sondereinsatzkommando, kein Panzer“; GTA 3 Wagen je Stufe 1, 2, 2, 2, 3, 3 und Sperren ab Stufe 3 (re3-studie.md 8) |
| Streifen in der Stadt | 4 Funkstreifenwagen, Tag und Nacht | Polizeidichte MV 332 Vollzugsbeamte je 100 000 Einwohner (BDK 2016, Wert für 2015): rund 275 für 82 592; Anteil im Streifendienst je Schicht **A** |
| Tempo | Streife 8 m/s, Einsatz mit Blaulicht 1,2 × Tempo der Straße (höchstens 17 m/s); Ausrücken 1 Spielminute nach der Meldung | **A** |
| Eintreffzeit (Messgröße) | Median von der Meldung bis zur Ankunft: Ziel 8–25 Spielminuten | Bochum 2014: 15:20 min von der Alarmierung bis zum Eintreffen bei 110-Notrufen (Landtag NRW, Drs. 16/10533) |
| Sperren | Verstärkung von außerhalb: an Haupt-/Sammelstraßen 250–450 m vom letzten Ort, 15 Spielminuten nach Stufe 2, stehen bis zum Ende | Form GTA 3 („an vorgemerkten breiten Straßenstücken im Umkreis“); Zahlen **A** |
| SEK | 30 Spielminuten nach Stufe 3 am letzten Ort, sucht wie eine Streife | **A** (echt eher länger) |
| Suche | Punkt auf dem Spurnetz im Umkreis r = 40 m + 1 m je echter Sekunde seit der letzten Sichtung/Meldung (höchstens 400 m) um den letzten Ort, nächster Punkt nach Ankunft | **A** |
| Ende | ohne Sichtung und ohne neue Meldung 20 / 40 / 60 Spielminuten (Stufe 1 / 2 / 3) nach der letzten → Stufe 0, Einheiten zurück auf Streife | GTA: „aus der Sicht und abwarten“ (Entscheidung „Loswerden“); Zahlen **A** |
| Sichtung | bis 40 m (nachts × 0,6), keine Wand, Beschreibung passt: gleiche Kleidung, oder gleiches Auto, wenn er im Auto sitzt; jede halbe echte Sekunde geprüft | **A** |
| Beschreibung | nur aus Meldungen mit `beschreibung` (sah, bis 25 m – NPC I), vom Laden und von der Polizei selbst: Merkmale des Spielers zur Tatzeit | NPC I; Entscheidung „Beschreibung ändern“ (Paket 7) |

## 5. Prüfung zuerst (`test/k3-polizei.cjs`, vor dem Kern; Ausgangswert `art/karte3/polizei-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58): Gehwegnetz gerundet wie `welt3.py`, `npc-daten.json`, `npc2-daten.json`, `polizei-daten.json`, Spurnetz, Belegung, `lage.json`. Sollwerte in `SOLL` des Tests (F66). Gegenproben: Mutationen des Kerns (`test/k3-polizei-mutationen.cjs`, F65, F68). Auch am Spielstart (Tag 0, F67); Fälle prüfen zuerst, dass sie etwas enthalten (F69).
| Nr. | Regel | Messung |
|---|---|---|
| P1 | Meldung nur mit Quelle | Verbrechen ohne Zeugen und ohne Polizei in Sicht → keine Fahndung (3 Spielstunden); jede Meldung hat einen Zeugen, den Laden oder eine Einheit als Quelle; Schutzgeld meldet der Laden nie |
| P2 | Melder geht zur Meldestelle | jeder Melder erreicht die nächste Meldestelle (Abstandsfeld des Tests) und ruft erst dort an; Meldung frühestens Ankunft + 2 Spielminuten; Weg nur über Gehweg, Ecke, Weg, Übergang; danach geht er weiter (Tempo > 0) |
| P3 | Verhindern und Aufhalten | schweigt → keine Meldung; Spieler bis 3 m → keine Bewegung zur Zelle, kein Anruf; 15 Spielminuten → gibt auf; Spieler weg → Meldung später; Laden: Spieler bis 8 m → keine Meldung |
| P4 | Außerhalb der Blase | Meldezeit = Rest ÷ Tempo + Anruf (±1 Spielminute), Rest aus dem Feld des Tests |
| P5 | Punkte und Stufen | Punkte je Tat genau einmal (3 Zeugen eines Überfalls → 3 Punkte); gesehen × 2; Schwellen 1/6/12; Einheiten je Stufe genau 1 / 3+2 / 3+2+1 |
| P6 | Streifen auf dem Spurnetz | jede Einheit zu jeder Zeit auf einer Spur (Abstand ≤ 0,5 m zur Linie ihrer Richtung); Ankunft = Fahrzeit nach Tempo-Tabelle des Tests (±5 %); Eintreffzeit-Median 8–25 Spielminuten über 40 Fälle |
| P7 | Suche am letzten Ort | Ziele der Suche im Umkreis r(t) um den letzten Ort (nicht um den Spieler); der letzte Ort ändert sich nur bei Meldung oder Sichtung; Ende nach 20/40/60 Spielminuten ohne beides |
| P8 | Sicht der Polizei | Sichtung nur bis 40 m (nachts 24 m), ohne Wand, mit passender Beschreibung; Tat vor Augen nur bis zur Sichtweite der Art; Gegenfälle 41 m, Wand, andere Kleidung |
| P9 | Beschreibung | nur aus Meldungen mit Beschreibung; Merkmale zur Tatzeit (Kleidung danach gewechselt → nicht erkannt); ohne Beschreibung keine Sichtung |
| P10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; ohne Melder und Fahndung Läufer wie ohne Kern; NPC I/II weiter grün; `fuss.js`, `leute.js`, `npc.js`, `npc2.js` unverändert (SHA-1); `polizei-daten.json` frisch aus den Quellen |

Schwellen der Prüfung (±5 %, ±1 Spielminute, 0,5 m) sind **A**.

## Quellen-Abgleich
Prinzipien aus dem Register (`quellen.json`): **R12** drin (Tat zählt erst, wenn gemeldet: Abschnitt 1.1, P1), **R13** drin (Punkte je Tat, Stufen mit festen Obergrenzen: Abschnitt 4, P5), **R10** offen (Auftrag und Fahrstil je Auto: Einheiten fahren hier ohne Fahrstil, kein Auto im Verkehr), **R29** drin (Weitersagen – über NPC II, unverändert), **R30** offen (Gruppen mit eigener Intelligenz: Einheiten bekommen Aufträge vom Kern, kein Gruppenverhalten).

## Quellen
- Projektinhaber: Entscheidungen 25.11.2026 (`gamedesign-1125.md` Abschnitt 3 „Polizei und Fahndung“, Nachtrag 11:21 „Orte“, Nachtrag 13:46 „6–7 Polizei“) – Stand 26.11.2026; Entscheidung 11.11. („Polizei nur mit Zeugen oder wenn ein Polizist es selbst sieht“, `verbindungen.md` Grundsatz 2) – Stand 26.11.2026.
- `re3-studie.md` 8, 19 (Stand 12.11.2026): Punkte je Tat, Stufen, „Eine Tat zählt erst, wenn sie gemeldet ist … bei Polizei im Umkreis von 14 m sofort“, Wagen je Stufe 1, 2, 2, 2, 3, 3, Straßensperren ab Stufe 3; Prinzipien R12, R13.
- `npc-system.md` 4 (Stand 12.11.2026): „Wer meldet, geht zur Telefonzelle oder ruft einen Polizisten. Erst wenn die Meldung ankommt, beginnt die Fahndung. Man kann den Zeugen aufhalten.“
- `verbindungen.md` (Stand 26.11.2026): „Zeuge ruft an, Streife fährt hin“.
- `erfahrungen.md` 5 (Stand 26.11.2026): verzögertes Ausrücken, Flucht vom Tatort möglich; Polizei je Schicht des Viertels (verworfen nach Vorschlag).
- Netz (gelesen 26.11.2026): Statista, Infografik 4415 („Mitte der 90er-Jahre betrieb die Telekom noch mehr als 160.000 öffentliche Telefone“); Landtag NRW, Drs. 16/10533 (Bochum, 110-Notrufe, Einsatzreaktionszeit 2014 15:20 min, ab Alarmierung); BDK, „Was will uns der Wert einer Polizeidichte sagen?“ (2016: MV 332 Vollzugsbeamte je 100 000 Einwohner).
- Daten: `art/karte3/gehwege.json`, `art/karte3/spurnetz.json`, `art/karte3/wirtschaft.json` (Bewohner je Haus), `art/karte3/bevoelkerung.json` (`O:Wache`, `O:Markt mit Rathaus`), `art/karte3/npc-daten.json` (Wände).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Die Karte hat genau einen Ort „Wache“** – geprüft: `bevoelkerung.json` → `O:Wache` (980, 1180, Bahnhofsviertel), `lage.json` Bahnhofsviertel „Wache, Hotel, Post“; nächste Haustür `G900135` bei (990,0 | 1170,4), 14 m entfernt.
2. **162 Telefonzellen passen auf das Gehwegnetz mit 60 m Abstand** – geprüft: `polizei_daten.py` findet 162 Knoten mit mindestens zwei Gehweg-/Ecken-Kanten.
3. **Das Spurnetz ist ein Graph über Richtungen** (1 365 Richtungen, 3 288 Bögen, `von`/`nach` je Bogen), jede Richtung hat eine Linie (`spuren[0].p`) und ein Tempo – geprüft in `spurnetz.json` und `verkehr.js` (`rgraph`, `rlen`).
4. **NPC I und NPC II melden mit `daten.nr` des Läufers**; NPC I mit `daten.ereignis` (Nummer der Tat), NPC II ohne – geprüft im Code (`npc.js` Zeile „zeuge_will_melden“, `npc2.js` `_meldet`).
5. **Läufer lassen sich über den Haken `weiter` lenken, ohne `fuss.js` zu ändern** – wie NPC I und NPC II (Haken an der Instanz, der äußerste Haken entscheidet zuerst).
6. **Tempo**: 1 Spielminute = 2 echte Sekunden (`fundament.js`); Laufen und Fahren rechnen in echten Sekunden, Fristen in Spielzeit.
