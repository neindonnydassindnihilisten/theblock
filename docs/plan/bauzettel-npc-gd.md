# Bauzettel NPC I – Ereignisse, Wahrnehmung, Reaktionen, Zeugen (Gamedesign-Lauf 5, 25.11.2026, 21:21; Fassung 1) – Paket 4

Auftrag 2026-11-25-2121-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„Reaktionen je Typ wie GTA (fliehen, gaffen, Polizei rufen, einmischen), Zeugen im Umkreis mit Sicht“**; Entscheidung 25.11.: „Reaktionen je Typ verschieden (fliehen, gaffen, Polizei rufen, einmischen – nach Art, Alter, Mut)“. Alles hier, was dort nicht steht: **entschieden nach Vorschlag, 25.–27.11., kippbar**.

## 1. Was gebaut wird
`src/k3/npc.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` direkt nach den Läufern, eigener Zufallsstrang `npc`). Er arbeitet auf den **Läufern von `src/k3/fuss.js`** (die Namenlosen, die man heute sieht); `fuss.js` bleibt unverändert – der Kern setzt nur Felder des Läufers (Tempo `v`, Richtung `vor`/`s` ortsgleich) und hängt sich an der Instanz in `weiter` (Wahl am Knoten) und `lage` (Blickrichtung) ein.
1. **Ereignisse** aus dem Kanal des Fundaments, die Leute wahrnehmen (Tabelle `ARTEN`): Überfall am Laden, Schutzgeld fordern/abholen (Paket 3), Spieler wird überfallen (Paket 1), dazu für die Probe „Streit“ und „Gefahr“ (Platzhalter für Schuss, Explosion – Kampf ist nicht in diesen Läufen) und „Panik“ (eine fliehende Person, wie „panische Person gesehen“ in San Andreas). Dazu ein eigener Fall: **das Auto des Spielers hält auf einen Läufer zu**.
2. **Wahrnehmung:** sehen = Sichtweite (nachts weniger), Blickfeld, **keine Wand dazwischen** (Grundrisse der Häuser); hören = Hörweite, durch Wände halb so weit. Wer weder sieht noch hört, reagiert nicht.
3. **Eigenschaften je Läufer** (beim ersten Wahrnehmen, fest je Läufer): Gruppe aus der Belegung der Gegend zur Uhrzeit (San Andreas, wie die Zahl der Läufer), daraus **Angst, Jähzorn, Gesetzestreue** nach GTA Vice City (`pedstats.dat`) mit Streuung, dazu Alter (jung/mittel/alt aus den Benannten).
4. **Reaktion je Typ** (eine Wahl nach Gewichten, Zufall des Kerns): ignorieren, schauen (kurz stehen), gaffen (stehen und hinsehen), fliehen (rennen weg, gern ins nächste Haus), Polizei rufen (geht zügig weg und **wird Zeuge, der melden will** – das Melden selbst macht Paket 6), einmischen (geht hin bis 5 m und bleibt stehen; Platzhalter, ohne Kampf). Ein stärkeres Ereignis unterbricht ein schwächeres; danach geht jeder von selbst in den Alltag zurück (San Andreas, R25).
5. **Zeugen:** Jede Person, die ein Verbrechen wahrnimmt, kommt in die Zeugenliste des Ereignisses (sah oder hörte, Abstand, Beschreibung nur wer sah und nah war). Wer „Polizei rufen“ wählt, meldet das Ereignis `zeuge_will_melden` (für Paket 6). Der Eintrag bleibt, auch wenn der Läufer später aus der Blase fällt.
6. **Probe-Spieldatei:** Farbkästchen über den Köpfen (Platzhalter: rot flieht, gelb gafft/schaut, blau ruft Polizei, orange mischt sich ein), Zettel „Leute (Probe)“ mit den Zählern und der letzten Zeugenliste, Entwickler-Menü „Leute (Probe)“ (Streit hier, Gefahr hier, Überfall auf mich), Sprungpunkte „Test: Leute – …“.

## 2. Was nicht gebaut wird
Melden selbst (Telefonzelle, Wache, Zeugen aufhalten: Paket 6), Erinnerung, Gerüchte, Beförderung zu Benannten, Ansprechen/Bedrohen/Bestechen, Leute untereinander (Paket 5), Kampf und Gegenwehr, Ausweichen zur Seite (die Läufer bleiben auf dem Gehwegnetz), Sprüche und Gesichter (Projektinhaber), Benannte sichtbar (Paket 5). Keine Änderung an `src/k3/fuss.js`, `verkehr.js`, `fahren.js`, `betriebe.js`, `tools/welt_motor.html`, der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Fundament | Ereignis-Kanal (`hoere`), Stufe `leute` nach `fuss`, Zufallsstrang `npc`, Uhr (Nacht) | Reaktion auf etwas, das die Figur nicht wahrnehmen konnte (Wand, zu weit, hinter ihr und zu leise); Kettenreaktion ohne Ende; anderer Ablauf bei gleicher Eingabe | N1, N2, N7, N10 |
| Läufer (`fuss.js`) | Felder `v`, `vor`, `s` (Umkehr ortsgleich), Instanz-Haken `weiter`, `lage`; `fuss.js` unverändert | Läufer springt beim Umdrehen; steht auf der Fahrbahn (Übergang); bleibt für immer stehen; ohne Ereignis anders als ohne Kern | N4, N5, N9 |
| Häuser (`npc-daten.json` aus `haeuser.json`) | Grundrisse der Körper am Boden | Sicht durch ein Haus | N1, N2 |
| Belegung (`daten/belegung-sa.json`), Viertel (`lage.json`) | Gruppenanteile je Gegend und 2-Stunden-Fenster | Gruppen anders verteilt als die Tabelle | N10 |
| Betriebe, Geld (Pakete 1, 3) | ihre Ereignisse (Ort: Punkt vor der Ladentür) | Überfall ohne Zeugen, obwohl jemand davorsteht | N6 |
| Spieler, Auto | `welt.spieler` (Ort, Blick; im Auto: `auto`) | Ausweichen vor einem Auto, das vorbeifährt oder kriecht | N8 |
| Polizei (Paket 6, später) | Ereignis `zeuge_will_melden`, Zeugenliste | Zeuge ohne Wahrnehmung | N6 |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Ereignisse (hören / sehen in m, Schwere 1–3) | Überfall am Laden 25 / 40, 3 · Schutzgeld 4 / 12, 1 · Spieler überfallen 15 / 30, 2 · Streit 25 / 30, 1 · Gefahr 60 / 60, 3 · Panik 8 / 20, 2 | **A**; GTA 3 prüft bedrohliche Typen bis 60 m (re3-studie.md 7.2) |
| Blickfeld | ±100° um die Gehrichtung, rundum bis 3 m | Blickfeld des Menschen rund 200° waagrecht (aus dem Gedächtnis, nicht nachgelesen) |
| Nacht | 21–6 Uhr: sehen × 0,6 | **A** |
| durch Wände | hören × 0,5; sehen nie | **A**; verbindungen.md 4 („Wand dazwischen“) |
| Gruppe → Werte | Arbeiter TOUGH 30/70/50 · Geschäftsleute SUIT 35/60/60 (Frauen 30/60/60) · Nachtschwärmer und Arme STREET 45/30/30 · Landleute, Normale SENSIBLE 65/30/70 · Strandleute BEACH 52/60/60 (59/30/30) · Parkleute OLD 40/10/40 (80/10/40) · Wohlhabende SUIT · Prostituierte PROSTITUTE 40/20/40 · Kriminelle CRIMINAL 30/55/10 (Angst/Jähzorn/Gesetzestreue, 0–100) | GTA Vice City `pedstats.dat` (grandtheftwiki, gelesen 25.11.2026); Zuordnung der Gruppen **A** (nach `typen.md`, Vorschlag 3) |
| Streuung | ±15 je Wert, Mann/Frau je Hälfte | **A** |
| Alter | jung 14,5 %, alt 21,9 %; Parkleute immer alt; alt: Angst +15, nie einmischen, fliehen 2,2 m/s | Anteile aus den 2 478 Benannten (`bevoelkerung.json`, unter 25 / ab 60); Rest **A** |
| Wahl bei Verbrechen und Gefahr | Gewichte: fliehen Angst × Schwere/3 × (0,5 + Nähe) · melden Gesetz × 0,5 (gehört: × 0,6), nur bei Verbrechen · einmischen Jähzorn × (1 − Angst) × (1 / 0,6 / 0,25 nach Schwere) × 0,5 · gaffen (100 − Angst) × 0,4 (Schwere 3: × 0,5) · schauen 20 · ignorieren 30 (Schwere 1) bzw. 5 | Form nach GTA 3: „ängstlich und gesetzestreu → fliehen oder melden; jähzornig → angreifen; sonst weggehen“ (re3-studie.md 7.2); Zahlen **A** |
| Wahl bei Streit | einmischen Jähzorn × (1 − Angst) × k · gaffen (100 − Angst) × 0,5 · fliehen Angst × 0,2 · schauen 20 · ignorieren 25; kein Melden | Messgröße: bei mindestens 3 Sehenden mischt sich in 80–95 % der Streits mindestens einer ein – Philpot u. a. 2019 (Lancaster University, 26.6.2019): „In 91% of situations, bystanders … intervened“ (219 Fälle, Amsterdam, Lancaster, Kapstadt); k daraus gemessen |
| Wahl bei Panik | fliehen Angst × 0,8 · gaffen (100 − Angst) × 0,2 · schauen 30 · ignorieren 20 | San Andreas „panische Person gesehen“ (re3-studie.md 12) |
| Dauer | schauen 2–4 s · gaffen 15–40 s · fliehen 8–15 s mit 3,5–5 m/s · Polizei rufen 60 s mit 1,8 m/s weg · einmischen bis 5 m heran, dann 20 s (höchstens 40 s) · echte Sekunden | **A** |
| Fliehen | am Knoten die Kante weg vom Ort; bis 25 m vom Ort eine Haustür mit 40 % (ins Haus); Übergang nur, wenn nichts anderes geht | **A** |
| Auto des Spielers | im Auto, schneller als 4 m/s, Läufer bis 15 m, kommt in höchstens 1,5 s auf 2,5 m heran, gesehen oder bis 12 m gehört → fliehen 3 s | GTA 3: „Schritt zur Seite oder Hechtsprung vor Autos“ (re3-studie.md 7.2); Zahlen **A** |
| Panik weitergeben | wer vor einem Ereignis (nicht Panik) flieht, meldet einmal „Panik“ an seinem Ort; wer vor Panik flieht, gibt sie nicht weiter | gegen „Kettenreaktion ohne Ende“ (verbindungen.md 4) |
| Rang | neues Ereignis ersetzt eine laufende Reaktion nur mit höherer Schwere | San Andreas „Ereignisse haben Rang“ (re3-studie.md 12) |
| Beschreibung | Zeuge sah und war höchstens 25 m entfernt | **A** |

## 5. Prüfung zuerst (`test/k3-npc.cjs`, vor dem Kern; Ausgangswert `art/karte3/npc-ausgangswert.txt`)
Läuft auf denselben Daten wie die Probe-Spieldatei (Gehwegnetz wie `welt3.py` es einbaut, `art/karte3/npc-daten.json`, `daten/belegung-sa.json`, Viertel aus `lage.json` – F58). Sollwerte in der Tabelle `SOLL` des Tests (F66); Sicht, Blickfeld und Reichweiten rechnet der Test selbst nach. Gegenproben: Mutationen des Kerns in `test/k3-npc-mutationen.cjs` (F65). Geprüft auch am Spielstart (erste Füllung, F67).
| Nr. | Regel | Messung |
|---|---|---|
| N1 | nur wer wahrnehmen kann | bei jedem Ereignis rechnet der Test für **jeden** Läufer selbst nach (Abstand, Blickfeld, Wand, Nacht): wer reagiert, konnte es; wer es konnte, ist in der Liste des Kerns |
| N2 | Wände | gebaute Fälle: hinter einem Haus kein Sehen, Hören nur bis zur halben Weite; freie Sicht über die Straße sieht |
| N3 | Reaktion je Typ | 4 000 Wahlen je Fall: ängstlich + gesetzestreu → fliehen + melden ≥ 70 %, einmischen ≤ 3 %; jähzornig + mutig → einmischen ≥ 10 %; alt → nie einmischen; Streit → nie melden; Messgröße Streit 80–95 % (Philpot) im Langlauf |
| N4 | Bewegung | fliehen: schneller als 3,5 m/s (alt 2,0), Abstand wächst; gaffen/schauen: steht, Blick zum Ort (±20°); einmischen: kommt bis 6 m heran oder bleibt am nächsten Punkt; melden: Abstand wächst; Umdrehen ohne Sprung (< 0,2 m) |
| N5 | Rückkehr | nach der längsten Dauer alle wieder im Alltag mit altem Tempo; keiner steht länger als 45 s |
| N6 | Zeugen | Zeugenliste = alle Wahrnehmenden des Verbrechens; Beschreibung nur gesehen und ≤ 25 m; `zeuge_will_melden` je „Polizei rufen“; Streit, Gefahr, Panik ohne Zeugen |
| N7 | Panik endet | je Fliehendem höchstens eine Panik, keine Panik aus Panik; nach 60 s keine neuen Reaktionen ohne neues Ereignis |
| N8 | Auto | 50 km/h auf den Läufer zu → er reagiert vor der Begegnung; vorbei in 4 m, langsam (2 m/s) oder zu Fuß → keiner |
| N9 | Läufer unberührt | ohne Ereignisse: Läufer mit Kern = ohne (Lage aller nach 120 s); `fuss.js` unverändert; nie steht jemand auf einem Übergang still |
| N10 | Gleichlauf und Daten | Probelauf zweimal gleiche Prüfsumme (Seite = Node, `test/k3-npc-welt.cjs`); Gruppen aus 5 000 Ziehungen je Gegend wie die Belegung (±3 Prozentpunkte); `npc-daten.json` frisch aus den Quellen |

## Quellen-Abgleich
Gelesen für diesen Lauf (Stand 25.11.2026): `gamedesign-1125.md` (Entscheidungen „Dynamische, reaktive NPC-Welt“, Nachtrag 13:46), `erfahrungen.md` Abschnitt 13 (Passanten mit Eigenheiten, „schauen sich um … gaffen“) und 20 (Lehren), `verbindungen.md` Abschnitt 4 (Ereignisse: „Reaktion auf etwas, das die Figur nicht wahrnehmen konnte (Wand dazwischen, zu weit). Kettenreaktion ohne Ende.“), `npc-system.md` Abschnitt 1–3 (fünf Ränge, Entscheidungstabellen, Temperament), `typen.md` (Gruppen → Typen, Temperament), `bevoelkerung.md` Abschnitte 6 und 8, `re3-studie.md` Abschnitte 7.2, 8, 11, 12 (Angst, Jähzorn, Gesetzestreue; Waffe in Sicht; Ausweichen vor Autos; Rang; panische Person), `gta2-studie.md` (Blick und Häuser – für dieses Paket nichts; Berufe, Ziele und Bedrohungs-Reaktion von GTA 2 stehen in `npc-system.md` 1), `vorbilder.md` (RDR 2: „Unvollkommene Wahrnehmung“, „Zeugen und Gesetz“, „Temperament“), `pruefer-vorlage.md`.

## Quellen
- Projektinhaber: Entscheidungen 25.11.2026 (`gamedesign-1125.md` Abschnitt 3, „Dynamische, reaktive NPC-Welt“, „Polizei und Fahndung: Zeuge muss melden gehen“), Nachtrag 13:46 (schlank) – Stand 25.11.2026.
- `re3-studie.md` (Stand 12.11.2026): GTA 3 Passanten 7.2, San Andreas 11–12.
- GTA Vice City `pedstats.dat`, Spalten Fear, Temper, Lawfulness: https://www.grandtheftwiki.com/Pedstats.dat/GTAVC (gelesen 25.11.2026 über den Abruf-Agenten; Werte der Originaldatei auf der Seite).
- Philpot, Liebst, Levine, Bernasco, Lindegaard: „Would I be helped?“, American Psychologist 2019 (DOI 10.1037/amp0000469); gelesen nur die Pressemitteilung der Lancaster University vom 26.6.2019 (https://www.lancaster.ac.uk/news/bystanders-will-intervene-to-help-victims-of-aggressive-public-disputes): „In 91% of situations, bystanders watching the incident intervened“, 219 Fälle, mehr Umstehende → eher hilft jemand. Den Artikel selbst nicht gelesen (Sperrseite).
- `art/karte3/bevoelkerung.json` (Alter der Benannten), `art/karte3/stadt-haeuser/haeuser.json` (Grundrisse), `art/karte3/gehwege.json`, `daten/belegung-sa.json` (San Andreas `popcycle.dat`).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Die Läufer lassen sich von außen lenken, ohne `fuss.js` zu ändern** – geprüft im Code: `schritt()` liest je Runde `m.v`, `m.vor`, `m.s` und ruft `this.weiter(m, k)` und `this.lage(m)` über `this` (Instanz-Haken greifen); `neu()` setzt `v` nur einmal. Umdrehen mit `s = Länge − s` hält den Ort (gleiche Formel wie die 40-s-Umkehr am Bordstein).
2. **Wer auf einem Übergang steht, ist für die Autos ein Hindernis** – geprüft: `schritt()` meldet jeden Läufer auf einer Kante `uebergang` als Hindernis. → Stehenbleiben nie auf einem Übergang (N9).
3. **Der Motor zeichnet Läufer aus `K3F.lage(m)`** – geprüft in `welt_motor.html` `leuteSchritt` (Blick `q.a`, Schritt-Takt aus `m.v`): der Haken an `lage` dreht den Blick, `v = 0` hält den Schritt an.
4. **Grundrisse:** 4 246 von 5 101 Körpern stehen am Boden (Teile vorder, fluegel, eg, riegel, zwickel, sonderbau, ladenbau, hochhaus, platzhalter, hofbau); Dachteile (oberlicht, gelaender, terrasse) und Obergeschosse über Durchfahrten (og) nehmen keine Sicht – gezählt in `haeuser.json`.
5. **Tür der Läden:** 295 von 327 Läden haben einen Türpunkt im Gehwegnetz (`npc-daten.json`), die übrigen (z. B. Tankstellen) nehmen die Mitte – ein Überfall dort wird nur gehört oder durch keine Wand gesehen.
6. **Gruppenanteile:** die letzten 11 Zahlen je Zeile der Belegung summieren sich zu 100 (geprüft: „Wohnen arm“, 0–2 Uhr: 0 0 0 0 0 0 0 10 50 20 20).
7. **Ereignisse der Betriebe liegen in der Ladenmitte** (`_ev` mit `L.x, L.y`) – also im Haus; der Kern nimmt für sie den Punkt vor der Tür (Abschnitt 1, N6).
