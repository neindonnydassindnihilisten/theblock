# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 6, 30.11.2026, Lauf 10 – Schlussstand)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, 3 Regeln, Nachträge 5–9). Anweisung: `docs/plan/ausbau-lauf-c.md` mit der geplanten Aufgabe C (Ende: ab 30.11., 11:00 kein neues Stück, bis 11:30 Schlussstand, Sperre „fertig“). Sperre: `docs/plan/auto-lauf-c.json` (Feld „jetzt“). Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md` (LC1–LC22).

## Schlussstand
**Spur C fertig** – Zeile mit Uhrzeit unten (Abschnitt 9), gesetzt beim Schluss des Laufs 10.

**Fertig und geprüft** (Prüfung grün, Gegenproben alle rot oder begründet, zweiter Prüfer, Probe mit Ladetest):
| Paket | Prüfung | Gegenproben | Bauzettel |
|---|---|---|---|
| C1 Leben, Verletzung, Tod, Krankenhaus | 11/11 | 170/170 | `bauzettel-leben-ab.md` |
| C2 Nahkampf | 11/11 | 225/225 | `bauzettel-nahkampf-ab.md` F2 |
| C3 Schusswaffen und Waffenhandel | 11/11 | 253/253 | `bauzettel-schusswaffen-ab.md` F2 |
| C4 Reaktionen auf Kampf | 7/7 | 152/152 | `bauzettel-kampfreaktion-ab.md` F2 |
| C5 Crews und Reviere | 6/6 | F3: 185/185 | `bauzettel-crews-ab.md` F3 |
| C6 Szenen am Straßenrand | 5/5 | F4: 108/108; F5: 126/130 (Lauf 10 neu gemessen); **F6: 154/154** | `bauzettel-szenen-ab.md` F6 (6c, 6d) |
| C8 Inventar und Ausrüstung | 6/6 | F4: 246/246 | `bauzettel-inventar-ab.md` F4 |
| C9 Wurfwaffen (Lauf 9, nach Vorschlag) | 11/11 | F2: 151/151 | `bauzettel-wurfwaffen-ab.md` F2 |
| **C10 Ermittlung** (Lauf 10, Stufe vor Fahndung Stufe 1) | 5/5 | **F3: 152/156** (4 gleichwertig begründet, F72a) | `bauzettel-ermittlung-ab.md` F3 (6, 6a) |

- **C6 Fassung 5/6:** der Täter rennt sichtbar zum Opfer (3,5 m/s) und reißt bis 2 m die Tasche weg; nach 15 s entwischt. Fassung 6 nach dem zweiten Prüfer: jede Reaktion ab Schwere 2 beendet den Anlauf, eine Reaktion je Anlauf in NPC I, nie auf der Fahrbahn (Täter dort: unterbrochen, Opfer dort: „über die Straße entwischt“), danach alte Richtung. Messung nachts unverändert im Ziel (0,78 / 0,22 / Raub 0,41; 0,81 vollendet je Anlauf, `art/karte3/c-langlauf.txt`).
- **C10 Ermittlung:** verdächtiges Verhalten (vermummt 3 s vor einem offenen Laden stehen, Waffe – auch Molli, Granate – in der Hand) wird von Zeugen oder einer Streife gemeldet → Hinweis (0 Punkte), Akte 3 Spielstunden; eine Streife fährt hin, schaut 60 s; erkennt sie dich (Kleidung, vermummt), Kontrolle 10 s: Schusswaffe, Molli, Granate, Ware, große Beute → Festnahme; Werkzeug, Sturmhaube, Messer → Hinweis; weglaufen (> 15 m), wegfahren, hineingehen, Verdacht vor ihren Augen → Stufe 1; vorher gehen oder umziehen + Sturmhaube ab → nichts. Zwei zweite Prüfer (über F1: 14/14 Varianten grün; über F2: 12/12 grün und zwei Prüffälle im Kommentar – F59/LC20) → Fassung 3; Nachlauf der grünen Gegenproben: fünf neue Fälle und die Pfandflasche berichtigt (LC22).
- **Nebenbei gefunden und behoben (Lauf 10):** Probe Inventar ohne Polizei I und Schuss verknüpft (F58, LC18); Ladetest Leben seit C8 rot (LC21); Prüfung der REGELN von Polizei I in `test/k3-kampfreaktion.cjs` stand seit Lauf 8 im Kommentar (LC20) – jetzt aktiv, 7/7; **Ermittlung F3: die Pfandflasche hieß im Kern und in der Prüfung `pfandflasche` statt `flasche` (Kern Wurf)** – eine Bierflasche in der Tasche gab eine Festnahme; gefunden über grüne Gegenproben im Nachlauf, berichtigt, Probe neu, alle neun Ladetests ok (LC22).
- **Angefangen, ruht:** C7a Heist Juwelier – **VORLÄUFIG** (Heists ruhen bis Banken, Karte, Innenräume und Ausrüstung da sind; Abschnitt 1).
- **Abnahme** (`python3 tools/abnahme.py`): Ergebnis in Abschnitt 9.

## 1. Was ein späterer Heist-Bau aus C7a weiterverwenden kann, was neu muss
**Weiterverwenden:** Alarm als Tat `ueberfall_laden`; Beute als eigener Stand, weg bei `festnahme` und `spieler_tot`; Hehler (40 %, schwarz); „zu heiß“ je Ort; Abbruch über Abstand; Sperren aus Leben und `im_auto()`; Prüfung mit eigener Sollwert-Tabelle (97 Gegenproben-Zeilen als Vorlage). **Aus C8:** `packe_beute(art, kg, wert_pf)` (heute hält `heist.js` den Schmuck noch selbst – umstellen), `hat('bolzenschneider')`, `vermummt()`, `beschreibung()`, Tresorbohrer 35 kg und Sprengmittel als Platzhalter. **Aus C10:** vermummt vor der Bank ist verdächtig (Ermittlung), `verhalten('laden')` für das Hineingehen, sobald es Innenräume gibt.
**Neu muss:** Vorbereitung als kleine Missionen, Auskundschaften, Ausrüstung klauen, Spezialhändler über Kontakte, leise oder laut, Fluchtauto (Spur B), Tresor, Innenräume, Wachleute, Banken (Spur D).

## 2. Sprungpunkte in `dist/der-block-karte3-probe-c.html` (Gruppe „Neu zum Testen“)
- **Test: Ermittlung – Kiosk an der Meile (vermummt warten, Kontrolle)** · **Test: Ermittlung – Bank (vermummt davor, weglaufen)** (neu, Lauf 10)
- **Test: Szenen – Markt (Prügelei und Raub unter Leuten)** · **Test: Szenen – Meile (dazwischengehen)** (Fassung 6: der Täter rennt hin)
- Test: Wurfwaffen – Späti an der Meile · Test: Wurfwaffen – Hafenkneipe · Test: Inventar – Baumarkt · Test: Inventar – Versteck am Markt · Test: Crews – Meile · Test: Crews – Hafenkneipe · Test: Reaktionen – Markt · Test: Reaktionen – Kiosk · Test: Schusswaffen – Hafenkneipe · Test: Schusswaffen – Markt · Test: Nahkampf – Kiosk · Test: Nahkampf – Markt · Test: Leben – Apotheke · Test: Leben – Imbiss · Test: Leben – Krankenhaus
Entwickler-Menü (H): „Leben“, „Nahkampf“, „Schusswaffen“, „Reaktionen“, „Crews“, „Szenen“, „Inventar“, „Wurfwaffen“, „Ermittlung“ (je „(Probe)“). Alles Sichtbare ist Platzhalter (Ermittlung: Zeichen `[E]` vor den Sternen). Alle Ladetests der Spur nach dem letzten Neubau: ok (`art/karte3/*-welt-test-lauf10.txt`, `ermittlung-welt-test-f3.txt`, `wurf-welt-test-f3.txt`).

## 3. Schnittstellen der Kerne der Spur (nur über diese benutzen)
- **Leben** `K3.Leben3`: `schaden(n, art, daten)`, `gesperrt()`, `liegt()`, `tempo_faktor()`, `krankenhaus`; Ereignis `spieler_tot`.
- **Nahkampf** `K3.Nahkampf3`: `waehle`, `nimm`, `schlag()`, `hand()`, `verletze(m, n, {art, waffe, d})`, `liegt(m)`, `stand(m)`; Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`.
- **Schuss** `K3.Schuss3`: `gib`, `waehle`, `hand()`, `kennt(w)`, `schiesse()`, `lade()`, `kaufe(w)`, `kaufe_munition(w)`, `haendler()`.
- **Wurf** `K3.Wurf3`: `gib`, `waehle`, `hand()`, `kennt(w)`, `werfe()`, `kaufe(w)`; Ereignisse `wurf`, `explosion`, `feuer` (dazu `schuss` am Aufschlag).
- **Kampfreaktion** `K3.Kampfreaktion3`: `tat(art, x, y, daten)`; Taten `koerperverletzung`, `schuesse`, `toetung`.
- **Crews** `K3.Crews3`: `revier`, `mitglied`, `respekt`, `setze`, `haltung`, `angreifer`, `vergeltung`.
- **Szenen** `K3.Szenen3`: `starte(art, a, b)` → `{ ok, art, …, anlauf, grund }`, `szene`, `naechste`, `z` (mit `anlaeufe`, `raube`, `entwischt`), `waehle_paar(art)`; Ereignisse `szene_start`, `szene_ende`, `streit`, `panik`.
- **Inventar** `K3.Inventar3`: `kaufe`, `setze_auf()`, `setze_ab()`, `lege_ab`, `hole`, `packe_beute`, `beute_pf()`, `gross_beute(x)`, `einziehen()`, `vermummt()`, `hat(ding)`, `beschreibung()`; Ereignisse `verdaechtig`, `vermummt`.
- **Ermittlung** `K3.Ermittlung3`: `akte` (Ort, Beschreibung, Hinweise, Ende), `streife` (Phase), `kontrolle`, `verhalten(was)` (Schnittstelle für Hineingehen und Werkzeug an Türen), `hinweis(H)`, `ende_akte(grund)`, `abstand(u, x, y)`; Ereignisse `verdaechtiges_verhalten`, `ermittlung_start`, `ermittlung_ende`, `kontrolle_start`, `kontrolle_ende` (`ergebnis`: nichts, hinweis, festnahme, entzogen, verdacht, abgebrochen). Liest `W.spieler.tempo` (die Probe setzt es; ohne Tempo gilt „stehen“).
- Blöcke AUSBAU-C in fremden Kernen: `npc.js` (C4 Taten; C8 `verdaechtig`, `vermummt`; **C10 `verdaechtiges_verhalten`**), `polizei.js` (C4 Punkte; C8 Schwere 0; **C10 `verdaechtiges_verhalten` 0, `kontrolle_entzogen` 1**), `npc2.js` (C4), `polizei2.js` (C8 Haken `taschen`).
- Alle über `verknuepfe({ W, F, N, N2, K, L, P, Q, G, Wi, S, Wf, I, daten, im_auto })` – dieselbe Verknüpfung in Probe und Prüfung (F58, LC18).

## 4. Für den Zusammenführ-Lauf
- **Wohnungen** (Spur A): `Inventar3.verknuepfe({ …, wohnungen: () => [{ id, x, y }] })` – nur eigene Wohnungen.
- **Ware-Tasche** (`ware.js`, Spur A): Ware zählt 0,5 kg je Einheit; Festnahme: Blöcke AUSBAU-A (`ware_in_tasche`) und AUSBAU-C (`taschen`) in `polizei2.js festnahme()` nebeneinander. Die Ermittlung liest Ware aus `Q.inventar.ware` (Fund → Festnahme).
- **Überfälle (Spur A):** Ladenbesitzer wehrt sich, Kunde greift ein (C2 `verletze`, `liegt`, `stand`); Zeugen-Beschreibung `beschreibung()`. Mit C10: vermummt vor dem Laden warten ist schon verdächtig (Hinweis, Streife) – der Überfall selbst bleibt die Tat `ueberfall_laden` (Fahndung).
- **Polizeiwagen im Verkehr (Spur B):** die Ermittlung fährt eine Streife von Polizei I im Zustand `ermittelt` mit `plane`/`fahre` – wenn Spur B die Einheiten zu Autos macht, muss dieser Zustand dort mitlaufen.
- **Prüfungen mit Vergleichsständen:** `test/k3-wurf.cjs` vergleicht `npc.js`, `polizei.js` mit 94c0d04, `szenen.js` mit 791edda; Inventar und Heist `szenen.js` mit 791edda; Inventar zieht die Blöcke C8 und C10 ab. Vor Prüfungen: `git fetch --deepen=600 origin claude/ausbau-kampf` (LC12).

## 5. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <leerer-ordner> --aus dist/der-block-karte3-probe-c.html` (3–5 Minuten; danach `git checkout tools/__pycache__`). Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]` (leben, nahkampf, schuss, kampfreaktion, crews, szenen, heist, inventar, wurf, **ermittlung**); Ladetests aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-<system>-welt.cjs` – **nach jedem Neubau alle** (LC21).
- Langlauf-Messung: `node tools/karte3/mess_c_langlauf.cjs` → `art/karte3/c-langlauf.txt` (rund 80 s).
- Gegenproben mit Fortschritt: Läufer außerhalb des Projekts (Vorprüfung „genau einmal gefunden, Syntax“, je Zeile sofort in `<ausgabe>.zeilen` – LC19). Rechenzeit Lauf 10: Szenen 154 Zeilen 78 min (neben anderer Last), Ermittlung rund 150 Zeilen 40–50 min.
- Nach jedem Einfügen per Textersetzung: Suchlauf nach „`//` gefolgt von Code in derselben Zeile“ (LC20).
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Stand hochladen: `python3 tools/ausbau_c_stand.py "<Nachricht>" [--paket …] [--jetzt "…"] [--frei|--fertig …]`.

## 6. Regeln, die sich bewährt haben (Lauf 4–10)
1. Gegenproben 1–2 Stunden: beim ersten Rot abbrechen (LC7), Fortschritt je Zeile in eine Datei (LC19), Herzschlag alle 12 Minuten mit „jetzt“.
2. Ereignisse eine Runde später lesen (LC6); Werte mit Schwellen in ganzen Schritten (LC10).
3. Zweiter Prüfer findet jedes Mal Lücken – bei C10 zweimal hintereinander alle Varianten grün; ein zweiter Durchgang über die berichtigte Fassung lohnt (Lauf 10).
4. Fremde Kerne nur in Blöcken AUSBAU-C; Vergleichsstände anderer Prüfungen danach nachziehen (LC12) und alle Ladetests laufen lassen (LC21).
5. Prüfung gegen den unveränderten Kern einmal ganz laufen lassen, bevor Gegenproben starten; Sollwerte nur aus der eigenen Tabelle (F66).
6. Kennungen fremder Kerne aus deren Tabelle abschreiben; jedes Geben, Wählen, Kaufen im Prüffall prüft sein `ok`; eine grüne Gegenprobe heißt zuerst „Fall nachsehen“ (LC22).

## 7. Für den Projektinhaber zum Kippen (nach Vorschlag, 30.11., kippbar – Einzelheiten in `wahlen-c.md`)
1. **C6 Frage 12 Teil 3:** der Täter läuft sichtbar hin (3,5 m/s, Zugriff bis 2 m, nach 15 s entwischt; Opfer auf der Fahrbahn = über die Straße entwischt).
2. **C9 Frage 2:** Wurfwaffen Pfandflasche, Molli, Granate (Zahlen in `bauzettel-wurfwaffen-ab.md`).
3. **C10 Ermittlung – Lesarten:** „davor warten“ = stehen 3 s bis 8 m (vorbeigehen nicht); Ladenarten (ohne Lager, Spedition, Bootswerft – Werkstatt, Schrottplatz, Autohändler zählen); Messer und Schläger in der Tasche nur Hinweis; Molli und Granate wie Schusswaffen, Pfandflasche unverdächtig; Verdacht vor der Streife in der Kontrolle = Stufe 1 (vor dem Laden nach 3 s neuem Stehen, Waffe sofort); ins eigene Auto steigen ist erst mit Wegfahren entzogen; Zeuge, der nur „vermummt“ meldet, zählt bis 60 s und 8 m um das Verhalten; „Sturmhaube hilft teilweise“ = umgezogen und ohne Sturmhaube nicht erkannt; Zeichen `[E]` (Design offen).
4. **C10 offen:** Lesart „Sturmhaube allein … keine Meldung“ – das Inventar (C8) lässt Zeugen „vermummt“ noch melden (0 Punkte, keine Fahndung). Vorschlag: Klasse dieser Arten in NPC I auf „auffällig“ (schauen, nicht melden) – ändert C4/C8-Prüfungen, daher nicht mehr in Lauf 10.
5. **C10 nicht gebaut:** Bestechen in der Kontrolle (mit Risiko, wie NPC II), Werkzeug an Türen, Hineingehen in Läden (keine Innenräume), Polizisten zu Fuß, Autos durchsuchen.
6. Ältere Fragen (Kurzstand F5): Rettungswagen sichtbar? Tote in NPC II vergessen? Polizisten zu Fuß, Schüsse ins Auto? Kampfstile? Hehler und Waffenhändler mit Spur A abgleichen? Crews: Sprühen, Namen, Farben, Bosse, Schutzgeld? Abstand eines Angreifers ohne Waffe (heute bis zur Faust heran)? C8: Bohrmaschine und Seil verdächtig, Handschuhe, Baumarkt-Eingang, Preise ohne Beleg, 2 kg / 35 kg? C7: Heist-Bau später (Abschnitt 1).

## 8. Nächstes (nach dem Zusammenführen)
Punkt 7.4 (Sturmhaube allein ohne Meldung) als kleines Paket mit C4/C8-Prüfungen; Bestechen in der Kontrolle; Heists, sobald Banken, Innenräume und Ausrüstung da sind.

## 9. Schluss Lauf 10
- **C10 Ermittlung fertig:** Prüfung 5 von 5 (`art/karte3/ermittlung-test-f3b.txt`), Gegenproben **152 von 156** über den berichtigten Kern (`art/karte3/ermittlung-gegenproben-f3.txt`; grün und begründet: E1 drinnen, E1 Gewahrsam, E4 erkennt nach Kontrolle wieder, E5 Tod beendet nicht), Probe neu mit allen neun Ladetests der Spur ok (`art/karte3/ermittlung-welt-test-f3b.txt`).
- **Hauptspieldatei, Fahren, Verkehr, Motor, alt/:** unverändert gegen f9005ac (`git diff --quiet`, 10:00 und beim Schluss).
- **Abnahme:** `python3 tools/abnahme.py` um 10:58 ohne Fehler (Auftrag 2026-11-30-0637-ausbau-c: 2 erfüllt, 0 offen); der erste Lauf um 10:05 fand die Okay-Sperre (Wortlaut nicht wörtlich) – berichtigt, siehe nächste Zeile.
- Aufträge 2026-11-30-0528-ausbau-c und 2026-11-30-0637-ausbau-c erfüllt; Okay-Feld beider Aufträge (und Lauf 9) auf den wörtlichen Satz des Projektinhabers berichtigt („Wer fertig ist, nimmt …“ – vorher mit dem Namen der Auswahl davor, den die Okay-Sperre zu Recht nicht fand).
- Ab 11:00 kein neues Stück gebaut.

**Spur C fertig um 10:57 (30.11.2026).**

## Grenzen der Spur
Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“. Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.
