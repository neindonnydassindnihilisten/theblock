# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 4, 29.11.2026, Lauf 7 – Schlussstand)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, Abschnitt 3 Regeln, Nachträge 5–7). Anweisung: `docs/plan/ausbau-lauf-c.md`. Sperre: `docs/plan/auto-lauf-c.json` (mit Feld „jetzt“). Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md` (LC1–LC14). Stopp: 29.11.2026 um 21:30 Uhr – danach wird nichts mehr gebaut.

## Schlussstand
**Fertig und geprüft** (Prüfung grün, Gegenproben alle rot oder begründet, zweiter Prüfer, Probe mit Ladetest):
| Paket | Prüfung | Gegenproben | Bauzettel |
|---|---|---|---|
| C1 Leben, Verletzung, Tod, Krankenhaus | 11/11 | 170/170 | `bauzettel-leben-ab.md` |
| C2 Nahkampf | 11/11 | 225/225 | `bauzettel-nahkampf-ab.md` F2 |
| C3 Schusswaffen und Waffenhandel | 11/11 | 253/253 | `bauzettel-schusswaffen-ab.md` F2 |
| C4 Reaktionen auf Kampf | 7/7 | 152/152 | `bauzettel-kampfreaktion-ab.md` F2 |
| C5 Crews und Reviere | 6/6 | 185/185 | `bauzettel-crews-ab.md` F2 |
| C6 Szenen am Straßenrand | 5/5 | Fassung 2: 101/101; Fassung 3 (Ort 100 m): Z1 30/30, Z2–Z5 offen | `bauzettel-szenen-ab.md` F3 (Abschnitt 6a) |
| C8 Inventar und Ausrüstung | 6/6 | Fassung 3: 213/213 (voller Lauf 212, die grüne Zeile mit neuem Fall in I6 rot) | `bauzettel-inventar-ab.md` F3 (Abschnitt 7) |

**Angefangen, ruht:** C7a Heist Juwelier – **VORLÄUFIG** (Projektinhaber 29.11., 16:3x: Heists ruhen bis Banken (Spur D), Karte, Innenräume und Ausrüstung da sind). Kern und Prüfung 5/5; Gegenproben nicht gelaufen, kein zweiter Prüfer, nicht in der Probe. C7b Transporter und C7c Bank entfallen bis dahin.

**Offen:** Gegenproben Szenen Fassung 3 außerhalb Z1 (71 Zeilen, Z2–Z5; die Änderung betrifft nur den Ort – LC14); Langlauf-Ziele nachts (Fall A2): Raub kommt mit REGELN-Zahlen allein nicht auf die Hälfte (Frage 12); Crew-Stärke und Polizei bei Vermummten nur gemessen, nicht abgestimmt (Fragen 5 und 10). Zusammenführen mit Spur A (Abschnitt 4).

**Abnahme (`python3 tools/abnahme.py`, Lauf 7):** eigene Anforderungen belegt; zwei Daueranforderungen bleiben rot, die dieser Lauf nach den Grenzen der Spur nicht beheben darf: „Uhrzeiten (F25)“ – `ausbau-1127.md` nennt die Stopp-Zeit 21:30, die nach der letzten Änderung der Datei liegt (Plan-Datei des Projektinhabers, im frischen Klon gilt das Datum des Auscheckens); „Übergabe vollständig“ – die Aufträge der Spur C von heute stehen nicht in `uebergabe*.md` (darf die Spur nicht ändern; macht der Zusammenführ-Lauf).

## 1. Was ein späterer Heist-Bau aus C7a weiterverwenden kann, was neu muss
**Weiterverwenden:** Alarm als Tat `ueberfall_laden` (NPC I, NPC II, Polizei I reagieren schon); Beute als eigener Stand, weg bei `festnahme` und `spieler_tot`; Verkauf beim Hehler (40 %, schwarz, Öffnungszeit); „zu heiß“ je Ort; Abbruch über Abstand; Sperren aus Leben und `im_auto()`; Prüfung mit eigener Sollwert-Tabelle und 97 Gegenproben-Zeilen als Vorlage (vor dem Weiterbau voll laufen lassen). **Aus C8:** Beute ins Inventar (`packe_beute(art, kg, wert_pf)`; ab 5 000 DM nur mit Tasche, macht langsamer), Ausrüstung abfragen (`hat('bolzenschneider')`), vermummt (`vermummt()`, `beschreibung()`), Tresorbohrer und Sprengmittel als Platzhalter (nicht kaufbar, „Spezialhändler über Kontakte – ruht mit den Heists“).
**Neu muss:** Vorbereitung als kleine Missionen (Schritte mit Ziel und Ende: Ausrüstung besorgen, Bohrer abholen, Transportauto, Fluchtauto); Auskundschaften (Wachen, Kameras, Öffnungszeit, Fluchtweg als Wissen); Ausrüstung **klauen** (es gibt nur Kaufen); Spezialhändler über Kontakte; leise oder laut (leise ohne sofortigen Alarm: Zeit, Werkzeug, gesehen werden); Fluchtauto (Spur B); Tresor (Bohrer, Zeit, Lärm), Innenräume, Wachleute, Banken (Spur D).

## 2. Sprungpunkte in der Probe-Spieldatei `dist/der-block-karte3-probe-c.html` (Gruppe „Neu zum Testen“)
- **Test: Inventar – Baumarkt (kaufen, Plätze, Gewicht)** · **Test: Inventar – Versteck am Markt (ablegen, Sturmhaube, verdächtig)**
- **Test: Szenen – Markt (Prügelei und Raub unter Leuten)** · **Test: Szenen – Meile (dazwischengehen)** (Fassung 3: Beteiligte bis 100 m)
- Test: Crews – Meile · Test: Crews – Hafenkneipe · Test: Reaktionen – Markt · Test: Reaktionen – Kiosk
- Test: Schusswaffen – Hafenkneipe · Test: Schusswaffen – Markt · Test: Nahkampf – Kiosk · Test: Nahkampf – Markt
- Test: Leben – Apotheke · Test: Leben – Imbiss · Test: Leben – Krankenhaus
Entwickler-Menü (H): „Leben“, „Nahkampf“, „Schusswaffen“, „Reaktionen“, „Crews“, „Szenen“, „Inventar“ (je „(Probe)“). Alles Sichtbare ist Platzhalter. Heist (C7a) ist nicht in der Probe. Probe neu gebaut in Lauf 7 (Szenen Fassung 3), Ladetest SZENEN-WELT: ok.

## 3. Schnittstellen der Kerne der Spur (nur über diese benutzen)
- **Leben** `K3.Leben3`: `schaden(n, art, daten)`, `gesperrt()`, `liegt()`, `tempo_faktor()`, `krankenhaus`; Ereignis `spieler_tot`.
- **Nahkampf** `K3.Nahkampf3`: `waehle`, `nimm`, `schlag()`, `verletze(m, n, {art, waffe, d})`, `liegt(m)`, `stand(m)`; Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`.
- **Schuss** `K3.Schuss3`: `gib`, `waehle`, `schiesse()`, `lade()`, `kaufe(w)` (mit Inventar nur bis 30 kg), `kaufe_munition(w)`, `haendler()`.
- **Kampfreaktion** `K3.Kampfreaktion3`: `tat(art, x, y, daten)`; Taten `koerperverletzung`, `schuesse`, `toetung`.
- **Crews** `K3.Crews3`: `revier`, `mitglied`, `respekt`, `setze`, `haltung`, `angreifer`, `vergeltung`.
- **Szenen** `K3.Szenen3`: `starte(art, a, b)`, `szene`, `naechste`, `z`; Ereignisse `szene_start`, `szene_ende`, `streit`, `panik`.
- **Inventar** `K3.Inventar3`: `kaufe(ding)`, `setze_auf()`, `setze_ab()`, `ablagen()`, `lege_ab(ding, nr)`, `hole(ding, nr)`, `lager(id)`, `packe_beute(art, kg, wert_pf)`, `einziehen()`, `plaetze()`, `belegt()`, `gewicht()`, `tempo_faktor()`, `sichtbar()`, `vermummt()`, `hat(ding)`, `beschreibung()` → `{ vermummt, handschuhe, tasche, sichtbar }`; Ereignisse `ausruestung_gekauft`, `verdaechtig`, `vermummt`.
- Blöcke AUSBAU-C in fremden Kernen: `npc.js` (C4 Taten; C8 Arten `verdaechtig`, `vermummt`), `polizei.js` (C4 Punkte; C8 Schwere 0 und 1), `npc2.js` (C4), `polizei2.js` (C8 Haken `taschen` in `festnahme()`).
- Alle über `verknuepfe({ W, F, N, N2, K, L, P, Q, G, Wi, S, daten, im_auto })` – dieselbe Verknüpfung in Probe und Prüfung (F58).

## 4. Für den Zusammenführ-Lauf (Spur A)
- **Wohnungen:** `Inventar3.verknuepfe({ …, wohnungen: () => [{ id, x, y }] })` – nur eigene Wohnungen (z. B. `[...I.wohnungen.values()].filter(w => w.eigen)` aus `immobilien.js`).
- **Ware-Tasche** (`ware.js`, nicht in diesem Zweig): Ware zählt im Inventar 0,5 kg je Einheit; beim Zusammenführen `ware.js` als Quelle der Ware an `Inventar3` übergeben; Festnahme: Block AUSBAU-A (`ware_in_tasche`) und Block AUSBAU-C (`taschen`) in `polizei2.js festnahme()` nebeneinander, beide Prüfungen danach neu.
- **Überfälle (Spur A baut):** „Ladenbesitzer wehrt sich“ und „ein Kunde greift ein“ über den Nahkampf C2 (`verletze`, `liegt`, `stand`); Kunden machen mit oder werden gezwungen (nach Persönlichkeit aus NPC I: Angst, Jähzorn, Gesetzestreue); Zeugen-Beschreibung: Kleidung aus `beschreibung()` (Sturmhaube ersetzt nur die Kleidung, nicht Statur, Fahrzeug, Kennzeichen), Täterprofil verknüpft gleiche Vorgehensweisen.

## 5. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <leerer-ordner> --aus dist/der-block-karte3-probe-c.html` (rund 3 Minuten). Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]` (leben, nahkampf, schuss, kampfreaktion, crews, szenen, heist, inventar); Ladetest aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-<system>-welt.cjs`.
- Langlauf-Messung: `node tools/karte3/mess_c_langlauf.cjs [echte_minuten_A]` → `art/karte3/c-langlauf.txt` (Fälle A mittags, A2 nachts, B/C Crew, D Schläger, E vermummt).
- Gegenproben mit Fortschritt: ein Skript außerhalb des Projekts (Zeile anwenden, Prüfung mit `--mutation --kern <datei>`, „ROT:“ lesen, „STAND x von y“ schreiben, Vorprüfung „genau einmal gefunden“). Rechenzeit vorher überschlagen (LC14): C8 rund 60 min, Szenen rund 40 min auf 2 Kernen.
- Vor Prüfungen mit alten Vergleichs-Commits: `git fetch --deepen=600 origin claude/ausbau-kampf` (LC12).
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Stand hochladen: `python3 tools/ausbau_c_stand.py "<Nachricht>" [--paket …] [--notiz …] [--jetzt "…"] [--frei] [--erledigt …] [--naechstes …]`.

## 6. Gemessen (Lauf 6 und 7)
- Langlauf an der Meile (`art/karte3/c-langlauf.txt`, vorher `c-langlauf-vorher.txt`): mittags (Fall A) nach Fassung 3 der Szenen 1,00 Szenen je Spielstunde und 0,00 ohne Paar (vorher 0,50 / 0,50) – im Ziel; nachts (A2, neu) 0,60 / 0,40, Raub 0,17 – außerhalb (Frage 12).
- Belegung an der Meile: mittags fast keine Kriminellen (0 von 785 Stichproben), um 23 Uhr 129 von 800 – Raub (nur Kriminelle) mittags selten (LC13).
- Crew feindlich (−30): tot nach 25 echten s im Stehen; im Krieg (−60): 20 s, mit Schüssen. Schläger: Fahndung nach 150 s, Festnahme nach 6 Schlägen. Vermummt 10 min: 10 Ereignisse, 1 Zeuge, keine Meldung.
- C8: Streife 8 m mit Sicht: Sturmhaube 2 Punkte (Stufe 1), Brecheisen 0; große Beute 12 kg ab 5 000 DM: Tempo 0,944; alle elf Waffen 23,7 kg.

## 7. Regeln, die sich bewährt haben (Lauf 4–7)
1. Gegenproben dauern 1–2 Stunden: im Prüfmodus beim ersten Rot abbrechen (LC7), Fortschritt in eine Datei, Herzschlag alle 15 Minuten mit „jetzt“; Rechenzeit vor dem Start gegen die Stopp-Zeit legen (LC14).
2. Ereignisse eine Runde später lesen (LC6); Werte mit Schwellen in ganzen Schritten (LC10).
3. Zweiter Prüfer findet jedes Mal Lücken – erst danach gilt ein Paket als fertig.
4. Fremde Kerne nur in Blöcken AUSBAU-C ändern; solange ein Gegenproben-Lauf eine Prüfung benutzt, die einen Kern als unverändert vergleicht, diesen Kern nicht im Zweig ändern – im Arbeitsbaum arbeiten und erst danach übernehmen (LC12, Lauf 7).
5. Zielbereiche aus den Daten, nicht aus der Regel (LC13).

## 8. Fragen an den Projektinhaber (alles kippbar, Wahlen in `wahlen-c.md`)
1. Rettungswagen sichtbar? 2. Wurf- und Sprengwaffen? 3. Tote in NPC II vergessen? 4. Polizisten zu Fuß, Schüsse ins Auto? 5. Stärke von Polizei und Crews (heute: feindliche Crew tötet in 20–25 s)? 6. Kampfstile? 7. Hehler und Waffenhändler mit Spur A abgleichen? 8. Crews: Sprühen, Namen, Farben, Bosse, Schutzgeld? 9. Abstand eines Angreifers ohne Waffe?
10. **C8:** Bohrmaschine und Seil verdächtig? Sturmhaube stärker (heute: Beschreibung „vermummt“, unter Leuten keine Meldung in 10 min)? Wirkung der Handschuhe (es gibt keine Spuren)? Baumarkt-Eingang (die Karte hat keine Tür)? Gewichtsgrenze auch beim Aufheben von Nahkampf-Waffen? Preise Bohrmaschine 129 DM und Handschuhe 8 DM ohne Beleg für 1996?
11. **C7:** Heist-Bau später mit Vorbereitung als Missionen, Auskundschaften, leise/laut, Fluchtauto, Tresor (Abschnitt 1).
12. **C6 Fassung 3:** Szenen jetzt bis 100 m – sollen sie im Bild liegen (dann eher kürzerer Takt als größerer Ort)? Raub: nur Kriminelle sind Täter, die gibt es nur nachts; soll sich ein Krimineller ein Opfer suchen (häufiger Raub nachts) oder sollen auch „Arme“ und „Nachtschwärmer“ rauben?

**Antworten des Projektinhabers (29.11., 21:3x, nach dem Stopp – nicht mehr gebaut; Wortlaut in `wahlen-c.md`):** Szenen 100 m lassen; Raub: Krimineller sucht sich ein Opfer; Crews etwas schwächer (feindlich 45–60 s, Krieg ~30 s); vor Fahndung Stufe 1 eine Stufe „Ermittlung“ – Sturmhaube ohne verdächtiges Verhalten bleibt folgenlos (eigener Bauzettel, Polizei I und C8).

## 9. Nächstes
Zusammenführen (Abschnitt 4). Danach: Gegenproben Szenen Z2–Z5 auf Fassung 3; Abstimmung von Crews und Polizei nach den Antworten auf die Fragen 5, 10 und 12.

## Grenzen der Spur
Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“. Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.
