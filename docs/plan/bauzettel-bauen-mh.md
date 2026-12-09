# Bauzettel K3 – Bausystem am Kesselhaus (Strang M, Fassung 1, 09.12.2026, 23:22)

Auftrag 2026-12-09-2319-k3 (Lauf M 23:19), Okay „Ja, beide Stränge, 3 Tage“ (Auftrag 2026-12-09-0000-straenge, `strang-lauf.md`). Plan: `mechaniken-plan.md` Abschnitt 4, Zeile K3 – woran fertig: „jedes Bauteil in jeder Stufe baubar; Amt-Besuch und Schmieren als Ablauf; Test je Stufe“.

**K3 geteilt wie K1 und K2:** K3a Kern, Bauplätze und Handlungen (Node, dieser Lauf), K3b in der Welt (Seite, sichtbare Zwischenstände als Platzhalter-Körper, Sprungpunkte, Welttest, Hauptfassung; nächster Lauf).

## 1. Was gebaut wird (K3a)
- **Bauplätze als Daten-Ergänzung** (keine Karten- oder Generatoränderung): `tools/karte3/bauplaetze_daten.py` liest die Körper des Kesselhauses aus `haeuser.json`, bestimmt den Rahmen am Tor wie `sonderbauten.py` und schreibt `art/karte3/bauplaetze.json` (Grundstück G1 mit Umriss, 2 Stellplätze, Hof, Tor; 7 Bauplätze). Prüfung im Werkzeug: P1 im Grundstück, P2 frei von Körpern, P3 eben (≤ 1 m, Regel G1), P4 Zufahrt und Tür frei, P5 ≥ 2 freie Plätze.
- **Kern `src/k3/bauen.js`** (`K3.Bauen3`, Klasse `Bauen`, Kurzname `Bau`, Stufe `folgen`, ohne Seite, Geld nur über `geld.js`, fester Zufall über `K3.wuerfel`):
  - **Katalog** je Bauplatz: erlaubte Bauteile, nächste Stufe, Material, Arbeitsstunden (Ablauf 1 in `bausystem.md` 4).
  - **Material** (eine Einheit „Baustoff“ für alles): im Baumarkt kaufen und **liefern lassen** (Aufpreis, kommt nach einem Spieltag auf den Hof), kaufen und **selbst holen** im eigenen Transporter (Ladung, dann auf dem Grundstück abladen) oder **klauen** am Baumarkt, wenn er zu ist (verdächtiges Verhalten als Ereignis für Zeugen und Polizei, je Nacht einmal).
  - **Bauen selbst**: anfangen (Material wird verbraucht, Baugrube), arbeiten (je Handlung 2 Spielstunden, Uhr springt wie beim Schlafen), Zwischenstände Baugrube → Rohbau → fertig. Die Crew baut später (nur vorbereitet, keine Handlung).
  - **Schwarzbau und Amt**: jede fertige Stufe ist Schwarzbau; mit festem Zufall kommt ein Brief vom Amt, der Besuch 2 Spieltage später. Beim Besuch: geschmiert → nichts; sonst Strafe aus dem Bargeld; reicht das Bargeld nicht → Abriss der jüngsten Stufe (Material weg). **Schmieren** am Amt (offen, Abstand), Geld an eine Person, wirkt 30 Spieltage: angesetzte Besuche fallen weg, neue Stufen ziehen keinen Brief.
  - **Nutzen** als Werte für andere Kerne (`nutzen()`: Stellplätze, versteckt, sicher, Werkstatt-Stufe, Lagerplatz, Ertrag, Schutz, Sichtschutz, Hund, Treff, Training) – K3 liest sie nirgends selbst aus; M3/M4/M12 und K3b lesen sie.
  - Zustand als JSON (`zustand_lies`/`zustand_schreibe`, kaputt = nichts geändert), feste Kennungen (Bauplätze B1–B7 aus den Daten).
- **Aktionsschicht** `aktionen.js` (MH-M K3): Handlungen am Bauplatz (Katalog, anfangen, arbeiten), am Hof (abladen), am Baumarkt (liefern lassen, abholen, klauen), am Amt (schmieren); Lücke „bauen“ entfernt. `gesamt_c.js` (MH-M K3): Bauen nach dem Growhaus als letztes System, nur mit `D.bau`.

## 2. Was nicht gebaut wird
Keine Welt (K3b), keine Bilder (fal-Bereich K: 0 von 5), kein Klauen auf Baustellen (Karte 3 hat keine Baustelle als Ort), keine weiteren Grundstücke G2–G6 (Reserve R3), kein freies Raster, kein Kaputtgehen/Wegnehmen (bausystem.md 3: erst wenn Crews und Polizei stehen – nur der Zustand trägt die Stufe), keine Crew als Bauende (vorbereitet: `R.crew = false`), keine Wirkung der Nutzen in anderen Kernen (Stellplätze für Autos, Werkstatt umlackieren, Lager größer – M3/M4), keine Namen (nur `[Bauteil n]`, `[Stufe]`), keine Genehmigung (Schwarzbau immer, Entscheidung 2:23).

## 3. Verbindungsplan
| Womit | Wie | Was nie passieren darf |
|---|---|---|
| `art/karte3/bauplaetze.json` (D.bau) | Bauplätze, Grundstück, Hof | Bauplatz außerhalb, in der Zufahrt, nicht eben (Werkzeug P1–P5) |
| geld.js | Kauf `bezahle` in die Kasse des Baumarkts; Strafe in die Kasse des Amts; Schmieren `buche` an eine Person (`person:amt`) | Geld entsteht oder verschwindet ohne Buchung |
| wirtschaft.js | Baumarkt und Amt: Art, Öffnung (`offen`) | Kauf/Schmieren bei geschlossenem Laden; Klau bei offenem |
| Spieler, T.auto | Abstand, im Auto, Modell des Wagens (Transporter) | Abholen ohne Transporter; Abladen außerhalb des Grundstücks; Ladung in einem anderen Wagen |
| Uhr, T.sprung | arbeiten = +2 h wie Schlafen; Lieferung und Amt aus der Spieluhr (zeitsprungfest) | Lieferung vor der Zeit; Arbeit ohne Zeit |
| Ereignisse | `verdaechtiges_verhalten` (Klau; npc.js-Art, Polizei: Hinweis ohne Punkte), `bau_lieferung`, `bau_fertig`, `amt_brief`, `amt_besuch` | – |
| K3.wuerfel (fundament.js) | Amt-Brief je fertiger Stufe (fest aus Saat, Platz, Stufe, Nummer) | Math.random |

## 4. Prüfung zuerst (`test/k3-bauen.cjs`, Ausgangswert ohne Kern)
BU1 Bauplätze (aus den Daten, belegt B4/B5, Katalog je Platz) · BU2 Material liefern lassen (Kasse, Aufpreis, offen, Abstand, kommt nach 24 h, nicht früher) · BU3 selbst holen (nur Transporter, Ladung höchstens 40, Abladen nur auf dem Grundstück und nur aus diesem Wagen) · BU4 klauen (nur zu, je Nacht einmal, Ereignis, kein Geld) · BU5 **jedes Bauteil in jeder Stufe** (alle 8 Bauteile, alle Stufen, über die Aktionsschicht: anfangen, arbeiten bis fertig; Material und Uhr) · BU6 Zwischenstände (Baugrube, Rohbau, fertig) · BU7 Amt: Brief aus festem Zufall, Besuch nach 48 h, Strafe; ohne Geld Abriss · BU8 Schmieren (Amt offen, Abstand, Geld an Person, Besuch fällt weg, keine neuen Briefe, nach 30 Tagen wieder) · BU9 Nutzen je Stufe · BU10 Zustand (JSON hin und zurück mit Wirkung, kaputt = nichts geändert) · BU11 Ränder (falsches Bauteil, Platz belegt durch Baustelle, höchste Stufe, im Auto, Gewahrsam, ohne Material). Soll aus Daten, anderen Kernen und Abschnitt 5 – nie aus dem Kern (LM14, LM28). Gegenproben `test/k3-bauen-mutationen.cjs`: jede verfälschte Regel muss rot werden, Vergleichslauf leer (LM25).

## 5. Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar; `wahlen-m.md` W-K3-1…9)
1. **Bauplätze:** B1 Hof rechts neben dem Stellplatz (Stellplatz), B2 Hof links hinter den Stellplätzen (Stellplatz, Lager, Werkstatt), B3 Garten (Anbau, Sitzplatz, Zwinger, Sportecke), B4 Beete (Anbau, Stufe 1 steht), B5 Werkstatt-Haus (Werkstatt, Stufe 1 Werkbank steht), B6 zweiter Gartenplatz (Sitzplatz, Zwinger, Sportecke), B7 Gartenrand (Einfriedung). Die Werksmauer steht schon; die Einfriedung gilt dem Garten.
2. **Bauteile und Stufen** (bausystem.md 3; Material in Einheiten / Arbeit in Spielstunden): Stellplatz 6/4 → Carport 15/10 → Garage 40/30; Werkstatt Werkbank 4/3 → Werkstatt 20/16 → mit Grube 35/30; Lager Schuppen 10/8 → Lager 25/20 → gesichert 35/24; Anbau Beete 3/2 → Gewächshaus 20/16 → mit Licht 15/8; Einfriedung Zaun 8/6 → Mauer 40/40 → mit Tor 15/10; Zwinger Hütte 4/3 → Zwinger 12/10; Sitzplatz Sitzecke 3/2 → Grillplatz 8/6; Sportecke Korb 3/2 → Korb und Hantelbank 6/3.
3. **Material:** 10 DM je Einheit im Baumarkt; liefern +25 DM je Lieferung, kommt nach 24 Spielstunden auf den Hof; selbst holen ohne Aufpreis, höchstens 40 Einheiten je Fahrt; Hof fasst 200 Einheiten. Transporter = Modelle der Klasse „arbeiter“ in `fahrzeuge.json` und `bulli_alt`, `kipper`.
4. **Klauen** am Baumarkt nur, wenn er zu ist: 10 Einheiten, je Laden einmal in 24 Spielstunden, Ereignis `verdaechtiges_verhalten` (Zeugen und Ermittlung, keine Punkte); man trägt sie zu Fuß (in die Ladung des Hofs, wie Material auf dem Rücken: landet beim Betreten des Grundstücks auf dem Hof).
5. **Selbst bauen:** anfangen braucht das ganze Material der Stufe auf dem Hof; arbeiten = 2 Spielstunden je Handlung (wie Schlafen ein Sprung); Zwischenstand Baugrube bis 1/3, Rohbau bis fertig. Je Platz ein Bauteil; eine höhere Stufe nur auf demselben Bauteil.
6. **Amt:** je fertiger Stufe kommt mit 30 % ein Brief (fester Zufall); Besuch 48 Spielstunden danach; Strafe 500 DM (`preise.json` „strafe“) aus dem Bargeld an die Kasse des Amts; reicht das Bargeld nicht, wird die jüngste Stufe abgerissen. Ein Besuch prüft nur die Stufe, die den Brief zog.
7. **Schmieren:** 300 DM am Amt (offen, 8 m), schwarz zuerst, an eine Person (`person:amt`); wirkt 30 Spieltage.
8. **Nutzen** (nur Werte, gelesen von späteren Paketen): Stellplatz +1 Auto je Bauplatz mit Stellplatz-Bauteil, Carport versteckt, Garage sicher; Werkstatt 1 reparieren, 2 umlackieren und Kennzeichen, 3 Umbauten; Lager 50/150/300 Stück, Stufe 3 schützt bei Razzia; Anbau Ertrag 1/2/3; Einfriedung Schutz 1/2/3, Sichtschutz ab Mauer; Zwinger Stufe 2 Hund; Sitzplatz Treff 1/2; Sportecke Training 1/2.
9. **Crew** baut später: `R.crew = false`, keine Handlung (bausystem.md 3 „am Anfang man selbst“).

## Quellen
- `docs/plan/bausystem.md` Entwurf 2 (12.11., 2:23; Stand 17.11.) – ganz gelesen 09.12., 23:2x: Bauplätze G1 (B1–B5), Bauteile und Stufen, Ablauf, Entscheidungen der acht Fragen.
- `docs/plan/entscheidungen.md` Abschnitte „12.11., 1:07“ (Grundstück als Parkplatz), „12.11., 1:17“ (Stellplatz 2, erweiterbar; Bausystem eingeplant), „12.11., 2:23“ (Bausystem beantwortet) – Stand 09.12.
- `docs/plan/mechaniken-plan.md` Zeile K3, Abschnitte 4b (Vorgaben statt Warten) und 5 (Mehrspieler-Regeln) – Stand 09.12.
- `docs/plan/geplant-nicht-im-plan.md` Zeilen 18–20 (Stellplatz, Bausystem, Bauplätze G1 → K3) – Stand 09.12.
- `docs/plan/mehrspieler.md` Fassung 2 (zehn Regeln) – ganz gelesen; `docs/plan/strang-lauf.md` (09.12.) – ganz gelesen; `docs/plan/pruefer-vorlage.md` – ganz gelesen.
- `tools/karte3/sonderbauten.py` `kesselhaus()` (Rahmen am Tor, Hof, Stellplätze, Werkstatt, Mauerreste) – Stand 09.12.; `daten/preise.json` (strafe 500).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 23:2x)
- Karte 3 hat keine Bauplätze (`art/karte3/karte.json` `grundstuecke` sind 3 582 Flurstücke ohne Bauplätze) → Daten-Ergänzung nötig. Geprüft.
- Das Grundstück des Kesselhauses ist `haeuser.json` `sonder_gelaende.Kesselhaus` (Umriss 24 Punkte, rund 150 × 225 m); Rahmen am Tor aus den Torpfeilern und `fr` der Körper: der Stellplatz bei (s 27–32, q −11,5…−9) ergibt (677,3 | 1259,6), Daten (677,3 | 1259,55). Geprüft.
- Alle 7 Plätze eben (≤ 0,03 m), frei, im Grundstück: Werkzeug ohne Fehler; drei Gegenproben (Platz in der Zufahrt, im Hallenkörper, vor dem Tor) rot (`art/karte3/bauplaetze-pruefung.txt`). Geprüft.
- Baumarkt: genau einer (`L001`, Art `baumarkt`, ohne Tür in den Daten), Amt: genau einer (Art `amt`) in `D.k3w.laeden`. Geprüft (Node, 09.12., 23:3x).
- `npc.js` kennt `verdaechtiges_verhalten` als Art (Klasse verbrechen, sehen 20 m), `polizei.js` zählt sie mit 0 Punkten (Hinweis). Geprüft.
- `T.auto` trägt im Spiel `modell` (autohaendler.js, autoklau.js); Wagen ohne Modell sind kein Transporter. Geprüft im Code, in der Welt K3b.
- `K3.wuerfel` (fundament.js) ist fester Zufall aus Teilen (FNV) – Node und Seite gleich. Geprüft.

## 6. Was unbemerkt falsch sein kann, und womit gemessen
- Ein Bauteil hat eine Stufe, die nie erreichbar ist (Material über Hofgrenze, Reihenfolge) → BU5 baut jede Stufe jedes Bauteils über die Aktionsschicht.
- Amt würfelt mit `Math.random` oder je Lauf anders → BU7 rechnet den Würfel aus fundament.js nach und spielt zwei Welten gleich.
- Lieferung kommt bei Zeitsprung doppelt oder nie → BU2 mit Sprung über die Frist.
- Geld entsteht → Summe aller Töpfe vor und nach jedem Ablauf.

## 7. Zweiter Prüfer K3a (Unteragent, 09.12., 23:3x): 20 Befunde
| # | Befund | Behandlung |
|---|---|---|
| 1, 18 | Abriss nahm alle Stufen ab der gebrieften und löschte eine Baustelle samt Material | nur die jüngste Stufe; Baustelle darauf endet, Material zurück auf den Hof (W-K3-6); BU7 Fall „oben mit Baustelle“, 2 Gegenproben |
| 2 | Klauen auf Baustellen fehlt | nicht gebaut: Karte 3 hat keine Baustelle als Ort (Abschnitt 2, W-K3-4) |
| 3 | ohne Würfel schweigt das Amt still | Kern wirft beim Bau ohne `K3.wuerfel` |
| 4 | Ladung hängt am verschwundenen Wagen | neue Abholung im anderen Transporter: alte Ladung verloren (W-K3-10, Zähler `verloren`); BU3, Gegenprobe |
| 5 | Zustand: Hof über 200 nach Laden, doppelte Amt-Nummern, Lieferung ohne Grenze | geprüft; BU10 mit 21 kaputten Fällen, 2 Gegenproben |
| 6 | Prüfsumme sieht Schmieren, Sperren, Lieferzeiten, Amt-Fälle, Wagen nicht | `zustand()` erweitert (nicht eigens geprüft – kein Zwei-Welten-Test mit Prüfsumme in K3a) |
| 7 | Ausgang der Ereignisse geht beim Speichern verloren | `aus` im Zustand |
| 8, 9 | BU10 kaputte Fälle zahnlos/zu wenige | Fälle aus dem ganzen Zustand, je ein Feld falsch; eigener Zustand muss angenommen werden |
| 10 | „nach 30 Tagen wieder“ ungeprüft | BU8: Besuch kurz vor dem Ende abgewendet, danach Strafe; Gegenprobe „ohne Ende“ |
| 11 | Abstand vom Wagen ungeprüft | BU3: Wagen am Laden/Figur weg und umgekehrt über die Aktionsschicht |
| 12 | Regeln ohne Prüfung | Hofgrenze beim Abladen, Geklautes im Auto, `bau_fertig`, Abriss oben, unterwegs, Material beim Abriss: geprüft (BU3, BU4, BU6, BU7, BU11) |
| 13 | schwache Prüfungen (nur `!ok`) | auf den Grund geschärft; tote Variablen entfernt |
| 14 | BU7 rechnet den Würfel wie der Kern | bewusst: der Würfel ist die Quelle (fundament.js), die Prüfung zählt selbst; Wahrscheinlichkeit selbst nicht statistisch gemessen (12 Würfe) – offen |
| 15 | Abstände ohne Wahl | W-K3-11 |
| 16 | Schmieren „senkt“ laut bausystem.md 4.4 | Entscheidung 2:23 „außer man schmiert“ geht vor; W-K3-7 nennt beide |
| 17 | Angebote, die der Kern ablehnt | `angebot()`/`platz_fuer()` als `frage`; BU2/BU6 messen Angebot und Nicht-Angebot; 3 Gegenproben (LM44) |
| 19 | Klauen bei vollem Hof | `hof_voll`; BU4, Gegenprobe |
| 20 | Bargeld beim nachgeholten Besuch | W-K3-6 nennt es; nicht eigens geprüft |

## 8. K3b – in der Welt (Lauf M 10.12., 00:19, Auftrag 2026-12-10-0019-k3b)
**Was gebaut wird:** `tools/karte3/bau_schicht.js` (nach der Growhaus-Schicht, vor der Menü-Schicht; Kern als letztes System `bauen`), Haken `__bauZeichne` im Motor (eigener Puffer, Grauraum-Farbe wie `laden_theke_schicht.js`), `welt3.py` MH-M K3b (D.bau, Sprungpunkte, Kern und Schicht nur mit `MH_M=1`), `aktionen_schicht.js` MH-M K3b (Auswahl), `menue.js`/`menue_schicht.js` MH-M K3b (Zustand in der Seite). Wahlen W-K3b-1…6 (`wahlen-m.md`).
**Was nicht:** keine Bilder, keine Kollision der Kästen, kein Stellplatz-Nutzen für Autos (M3/M4), keine Crew, kein Klauen auf Baustellen, keine weiteren Grundstücke, `fahren.js` und `welt_motor.html` nur über den Haken in `welt3.py`.

### Verbindungsplan
| Womit | Wie | Was nie passieren darf |
|---|---|---|
| Welt der Aktionsschicht (`__aktionen().T`) | `T.Bau`, `melde_an('bauen','folgen')` nach `growhaus` | zweiter Kern, andere Reihenfolge als in Node |
| Motor (`gl`, `puffer`, `P_FARBE`, `rufe`) | `__bauZeichne(setz, kr)` vor dem Wagen-Durchgang | Puffer jedes Bild neu (nur bei Änderung von Stand/Stufe/Höhe) |
| Menü L (`VAR`) | Katalog/Mengen aus dem Kern | Auswahl, die der Kern ablehnt |
| Seitenbuch (`menue.js`) | `bau` in der Seite, beim Laden zurück | Seite ohne Bau übernimmt alten Zustand |
| Sprung (`window.sprung`) | Zugaben über `zustand_schreibe` bzw. `G.schoepfe` (entwickler) | Zugaben an der Prüfung des Kerns vorbei |

### Was unbemerkt falsch sein kann, und womit gemessen (Welttest `test/k3-bauen-welt.cjs`, vor dem Bau; Ausgangswert 0 von 8)
- Kästen fehlen, stehen auf falschen Plätzen oder auf dem, was die Karte schon trägt → BW2 vergleicht die gezeichneten Kästen mit dem Kern und `bauplaetze.json` (Mitte, Boden, B4/B5).
- Auswahl weicht vom Kern ab → BW1 (Katalog), BW3 (Mengen bis Platz auf dem Hof).
- Zeit: Lieferung früher/nie, Amt-Besuch trotz Schmieren → BW5 schläft über die Fristen.
- Seite verliert den Bau → BW6 mit Neuladen; Seite ohne Bau → frisch.
Gegenproben `?bauGegenprobe=`: letztes, varianten, tafel, zeichnen, stufe, menge, seite, laden.

### Quellen (K3b)
- `docs/plan/bausystem.md` Entwurf 2 – ganz gelesen 10.12., 00:2x („Sichtbarer Baufortschritt: Ja, in Stufen; wenige Zwischenbilder reichen erstmal“; Speichern: Zustand je Bauplatz).
- `docs/plan/mehrspieler.md` Fassung 2 – ganz gelesen 10.12. (Regel 8: Speichern und Übertragen dieselbe Sache → Zustand des Kerns in der Seite).
- `docs/plan/strang-lauf.md`, `docs/plan/pruefer-vorlage.md` – ganz gelesen 10.12.
- Vorlagen: `growhaus_schicht.js`, `basis_schicht.js`, `laden_theke_schicht.js` (Zeichnen mit eigenem Puffer), `test/k3-growhaus-welt.cjs` – Stand 10.12.

### Annahmen (K3b, vor dem Bau geprüft 10.12., 00:2x)
- Alle 7 Bauplätze haben 4 Eckpunkte und eine Bodenhöhe `h` (3,54–3,68 m) – geprüft in `bauplaetze.json`.
- `K3.wuerfel` liegt in der Seite (fundament.js exportiert ihn; `npc_probe.js` nutzt ihn) – geprüft.
- Die Zeichenstelle `if(autoV.length){if(!autoB)autoB=puffer(` kommt genau einmal vor (H1 und Licht stellen nur davor) – im Bau geprüft (`assert`).
- Baumarkt L001 auf werktags 7–18, Amt L038 7–18:30 (`wirtschaft.json`) → der Welttest beginnt um 9 Uhr und erledigt beide vor dem Schlafen – geprüft.
