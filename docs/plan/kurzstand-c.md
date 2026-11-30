# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 5, 29./30.11.2026, Lauf 8 – Schlussstand)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, Abschnitt 3 Regeln, Nachträge 5–8). Anweisung: `docs/plan/ausbau-lauf-c.md` mit der geplanten Aufgabe C (Ende-Regel 29.11., 20:09: kein Stopp 21:30, die Liste abarbeiten, längstens Montag 30.11. um 11:30). Sperre: `docs/plan/auto-lauf-c.json` (Feld „jetzt“). Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md` (LC1–LC16).

## Schlussstand
**Spur C fertig** (30.11.2026, 01:01, Lauf 8): die Liste der Spur ist abgearbeitet und geprüft; kein neues Paket.

**Fertig und geprüft** (Prüfung grün, Gegenproben alle rot oder begründet, zweiter Prüfer, Probe mit Ladetest):
| Paket | Prüfung | Gegenproben | Bauzettel |
|---|---|---|---|
| C1 Leben, Verletzung, Tod, Krankenhaus | 11/11 | 170/170 | `bauzettel-leben-ab.md` |
| C2 Nahkampf | 11/11 | 225/225 | `bauzettel-nahkampf-ab.md` F2 |
| C3 Schusswaffen und Waffenhandel | 11/11 | 253/253 | `bauzettel-schusswaffen-ab.md` F2 |
| C4 Reaktionen auf Kampf | 7/7 | 152/152 | `bauzettel-kampfreaktion-ab.md` F2 |
| C5 Crews und Reviere | 6/6 | Fassung 2: 185/185; **Fassung 3** (Faust 3 Punkte): **185/185** (`art/karte3/crews-gegenproben-f3.txt`) | `bauzettel-crews-ab.md` F3 (Abschnitt 7) |
| C6 Szenen am Straßenrand | 5/5 | Fassung 3 (Ort 100 m) voll: 101/101; **Fassung 4** (Krimineller sucht Opfer): **108/108** (`art/karte3/szenen-gegenproben-f4.txt`) | `bauzettel-szenen-ab.md` F4 (Abschnitte 6a, 6b) |
| C8 Inventar und Ausrüstung | 6/6 | Fassung 3: 213/213; **Fassung 4: 246/246** (`art/karte3/inventar-gegenproben-f4.txt`) | `bauzettel-inventar-ab.md` F4 (Abschnitte 7–9) |

- **C8:** zweiter Prüfer über Fassung 3 (Lauf 8): 16 Befunde, 14 von 17 Varianten grün – alle eingearbeitet (Fassung 4): Beute-Grenze 5 000 DM für die **Summe** des Getragenen, Stück über 2 kg braucht immer die Tasche, Tresorbohrer 35 kg (nicht zu tragen), Beschreibung mit Sturmhaube behält die Kleidung (`vermummt: true` dazu), `beschreibung()` im Auto ohne Werkzeug und Tasche (`im_auto`), Polizei I: Sturmhaube allein Schwere 0 (Projektinhaber 21:4x).
- **Abstimmung nach der Langlauf-Messung** (`art/karte3/c-langlauf.txt`; vorher `c-langlauf-vorher.txt`, Lauf 7 `c-langlauf-lauf7.txt`): Crews feindlich tot nach 50 s (Ziel 45–60), Krieg 32 s (rund 30) – Faustschaden 3 statt 8; nachts (A2, fünf Saaten) 0,78 Szenen je Spielstunde, 0,22 ohne Paar, Raub 0,41 – alle im Ziel (Lauf 7: 0,60 / 0,40 / 0,17); mittags 1,00 / 0,00 / Raub 0,10; vermummt 10 min: 0 Punkte. Alle Zahlen als Wahl in `wahlen-c.md`.
- **Angefangen, ruht:** C7a Heist Juwelier – **VORLÄUFIG** (Heists ruhen bis Banken (Spur D), Karte, Innenräume und Ausrüstung da sind). Kern und Prüfung 5/5 (Vergleichsstände in Lauf 8 nachgeführt); Gegenproben nicht gelaufen, kein zweiter Prüfer, nicht in der Probe. C7b und C7c entfallen bis dahin.
- **Offen (nicht in der Liste, neues Paket):** Stufe „Ermittlung“ vor Fahndung Stufe 1 (Fragerunde 29.11., 21:4x–21:5x, Wortlaut in `wahlen-c.md`): Streife kommt zum gemeldeten Ort und kontrolliert, Hinweise in der Akte, Verfall nach 3 Spielstunden, Weglaufen aus der Kontrolle = Stufe 1, Kleidung wechseln. Braucht einen eigenen Bauzettel mit Verbindungsplan (Polizei I, Polizei II, NPC I, C8, C3).
- **Abnahme** (`python3 tools/abnahme.py`, Lauf 8, 30.11. nach Mitternacht): 6 von 6 erfüllt, ohne Fehler (`docs/plan/abnahme-letzter.md`). Die Aufträge der Spur C vom 29.11. stehen noch nicht in `uebergabe*.md` (darf die Spur nicht ändern; macht der Zusammenführ-Lauf).

## 1. Was ein späterer Heist-Bau aus C7a weiterverwenden kann, was neu muss
**Weiterverwenden:** Alarm als Tat `ueberfall_laden` (NPC I, NPC II, Polizei I reagieren schon); Beute als eigener Stand, weg bei `festnahme` und `spieler_tot`; Verkauf beim Hehler (40 %, schwarz, Öffnungszeit); „zu heiß“ je Ort; Abbruch über Abstand; Sperren aus Leben und `im_auto()`; Prüfung mit eigener Sollwert-Tabelle und 97 Gegenproben-Zeilen als Vorlage (vor dem Weiterbau voll laufen lassen). **Aus C8:** Beute ins Inventar über `packe_beute(art, kg, wert_pf)` (heute hält `heist.js` den Schmuck noch als eigenen Stand – beim Weiterbau umstellen; ab 5 000 DM Summe nur mit Tasche, macht langsamer), Ausrüstung abfragen (`hat('bolzenschneider')`), vermummt (`vermummt()`, `beschreibung()`), Tresorbohrer (35 kg, nur mit Transportauto) und Sprengmittel als Platzhalter („Spezialhändler über Kontakte – ruht mit den Heists“).
**Neu muss:** Vorbereitung als kleine Missionen (Ausrüstung besorgen, Bohrer abholen, Transportauto, Fluchtauto); Auskundschaften (Wachen, Kameras, Öffnungszeit, Fluchtweg); Ausrüstung **klauen**; Spezialhändler über Kontakte; leise oder laut; Fluchtauto (Spur B); Tresor (Bohrer, Zeit, Lärm), Innenräume, Wachleute, Banken (Spur D).

## 2. Sprungpunkte in der Probe-Spieldatei `dist/der-block-karte3-probe-c.html` (Gruppe „Neu zum Testen“)
- **Test: Inventar – Baumarkt (kaufen, Plätze, Gewicht)** · **Test: Inventar – Versteck am Markt (ablegen, Sturmhaube, verdächtig)** (Fassung 4: Beute-Summe, Sturmhaube ohne Fahndung)
- **Test: Szenen – Markt (Prügelei und Raub unter Leuten)** · **Test: Szenen – Meile (dazwischengehen)** (Fassung 4: Raub mit Opfer bis 10 m; nachts häufiger)
- **Test: Crews – Meile** · **Test: Crews – Hafenkneipe** (Fassung 3: Faust 3 Punkte)
- Test: Reaktionen – Markt · Test: Reaktionen – Kiosk · Test: Schusswaffen – Hafenkneipe · Test: Schusswaffen – Markt · Test: Nahkampf – Kiosk · Test: Nahkampf – Markt · Test: Leben – Apotheke · Test: Leben – Imbiss · Test: Leben – Krankenhaus
Entwickler-Menü (H): „Leben“, „Nahkampf“, „Schusswaffen“, „Reaktionen“, „Crews“, „Szenen“, „Inventar“ (je „(Probe)“). Alles Sichtbare ist Platzhalter. Probe neu gebaut in Lauf 8; Ladetests INVENTAR-WELT, SZENEN-WELT, CREWS-WELT: ok (`art/karte3/*-welt-test-f4.txt`, `crews-welt-test-f3.txt`).

## 3. Schnittstellen der Kerne der Spur (nur über diese benutzen)
- **Leben** `K3.Leben3`: `schaden(n, art, daten)`, `gesperrt()`, `liegt()`, `tempo_faktor()`, `krankenhaus`; Ereignis `spieler_tot`.
- **Nahkampf** `K3.Nahkampf3`: `waehle`, `nimm`, `schlag()`, `verletze(m, n, {art, waffe, d})`, `liegt(m)`, `stand(m)`; Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`.
- **Schuss** `K3.Schuss3`: `gib`, `waehle`, `schiesse()`, `lade()`, `kaufe(w)` (mit Inventar nur bis 30 kg), `kaufe_munition(w)`, `haendler()`.
- **Kampfreaktion** `K3.Kampfreaktion3`: `tat(art, x, y, daten)`; Taten `koerperverletzung`, `schuesse`, `toetung`.
- **Crews** `K3.Crews3`: `revier`, `mitglied`, `respekt`, `setze`, `haltung`, `angreifer`, `vergeltung`.
- **Szenen** `K3.Szenen3`: `starte(art, a, b)`, `szene`, `naechste`, `z`, `waehle_paar(art)`; Ereignisse `szene_start`, `szene_ende`, `streit`, `panik`.
- **Inventar** `K3.Inventar3`: `kaufe(ding)`, `setze_auf()`, `setze_ab()`, `ablagen()`, `lege_ab(ding, nr)`, `hole(ding, nr)`, `lager(id)`, `packe_beute(art, kg, wert_pf)`, `beute_pf()`, `einziehen()`, `plaetze()`, `belegt()`, `gewicht()`, `tempo_faktor()`, `sichtbar()`, `vermummt()`, `hat(ding)`, `beschreibung()` → `{ vermummt, handschuhe, tasche, sichtbar, im_auto }`; Ereignisse `ausruestung_gekauft`, `verdaechtig`, `vermummt`; Mantel um `P.merkmale` (mit Sturmhaube `vermummt: true`, Kleidung bleibt).
- Blöcke AUSBAU-C in fremden Kernen: `npc.js` (C4 Taten; C8 Arten `verdaechtig`, `vermummt`), `polizei.js` (C4 Punkte; C8 Schwere 0 und 0), `npc2.js` (C4), `polizei2.js` (C8 Haken `taschen` in `festnahme()`).
- Alle über `verknuepfe({ W, F, N, N2, K, L, P, Q, G, Wi, S, daten, im_auto })` – dieselbe Verknüpfung in Probe und Prüfung (F58).

## 4. Für den Zusammenführ-Lauf (Spur A)
- **Wohnungen:** `Inventar3.verknuepfe({ …, wohnungen: () => [{ id, x, y }] })` – nur eigene Wohnungen (z. B. `[...I.wohnungen.values()].filter(w => w.eigen)` aus `immobilien.js`).
- **Ware-Tasche** (`ware.js`, nicht in diesem Zweig): Ware zählt im Inventar 0,5 kg je Einheit; beim Zusammenführen `ware.js` als Quelle der Ware an `Inventar3` übergeben; Festnahme: Block AUSBAU-A (`ware_in_tasche`) und Block AUSBAU-C (`taschen`) in `polizei2.js festnahme()` nebeneinander, beide Prüfungen danach neu.
- **Überfälle (Spur A baut):** „Ladenbesitzer wehrt sich“ und „ein Kunde greift ein“ über den Nahkampf C2 (`verletze`, `liegt`, `stand`); Kunden machen mit oder werden gezwungen (nach Persönlichkeit aus NPC I: Angst, Jähzorn, Gesetzestreue); Zeugen-Beschreibung: `beschreibung()` (Sturmhaube verdeckt das Gesicht, nicht Kleidung, Statur, Fahrzeug, Kennzeichen – „hilft nur teilweise“), Täterprofil verknüpft gleiche Vorgehensweisen.
- **Polizei I:** Block AUSBAU-C (C8) setzt `vermummt` auf Schwere 0 – beim Zusammenführen mit der künftigen Stufe „Ermittlung“ abstimmen.

## 5. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <leerer-ordner> --aus dist/der-block-karte3-probe-c.html` (rund 3–5 Minuten; danach `git checkout tools/__pycache__`). Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]` (leben, nahkampf, schuss, kampfreaktion, crews, szenen, heist, inventar); Ladetest aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-<system>-welt.cjs`.
- Langlauf-Messung: `node tools/karte3/mess_c_langlauf.cjs [echte_minuten_A]` → `art/karte3/c-langlauf.txt` (A mittags, A2 nachts mit fünf Saaten, B/C Crew mit Zielen des Projektinhabers, D Schläger, E vermummt).
- Gegenproben mit Fortschritt: Läufer außerhalb des Projekts (Zeile anwenden, Prüfung mit `--mutation --kern <datei>`, „ROT:“ lesen, „STAND x von y“ schreiben, Vorprüfung „genau einmal gefunden“). Rechenzeit (Lauf 8, zwei Kerne, mit Nebenlast): C8 248 Zeilen 80 min, Szenen 108 Zeilen rund 45 min, Crews 185 Zeilen rund 70 min.
- Vergleichsstände: Inventar und Heist vergleichen `szenen.js` und `crews.js` mit 273af8b (Lauf 8). Vor Prüfungen mit alten Vergleichs-Commits: `git fetch --deepen=600 origin claude/ausbau-kampf` (LC12).
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Stand hochladen: `python3 tools/ausbau_c_stand.py "<Nachricht>" [--paket …] [--notiz …] [--jetzt "…"] [--frei] [--erledigt …] [--naechstes …]`; Herzschlag-Schleife bei Ablehnung mit `git pull --rebase --autostash` (LC16).

## 6. Regeln, die sich bewährt haben (Lauf 4–8)
1. Gegenproben dauern 1–2 Stunden: im Prüfmodus beim ersten Rot abbrechen (LC7), Fortschritt in eine Datei, Herzschlag alle 15 Minuten mit „jetzt“; Rechenzeit vor dem Start überschlagen (LC14).
2. Ereignisse eine Runde später lesen (LC6); Werte mit Schwellen in ganzen Schritten (LC10).
3. Zweiter Prüfer findet jedes Mal Lücken – erst danach gilt ein Paket als fertig; bei Grenzen aus dem Wortlaut die Bezugsgröße festhalten (LC15).
4. Fremde Kerne nur in Blöcken AUSBAU-C ändern; solange ein Gegenproben-Lauf eine Prüfung benutzt, die einen Kern als unverändert vergleicht, diesen Kern nicht im Zweig ändern – im Arbeitsbaum vorbereiten und danach übernehmen (LC12, Lauf 7 und 8).
5. Zielbereiche aus den Daten, nicht aus der Regel (LC13); Messungen mit mehreren Saaten, wenn eine Saat nur wenige Ereignisse hat (Lauf 8, A2).

## 7. Fragen an den Projektinhaber (alles kippbar, Wahlen in `wahlen-c.md`)
1. Rettungswagen sichtbar? 2. Wurf- und Sprengwaffen? 3. Tote in NPC II vergessen? 4. Polizisten zu Fuß, Schüsse ins Auto? 6. Kampfstile? 7. Hehler und Waffenhändler mit Spur A abgleichen? 8. Crews: Sprühen, Namen, Farben, Bosse, Schutzgeld? 9. Abstand eines Angreifers ohne Waffe?
10. **C8:** Bohrmaschine und Seil verdächtig? Wirkung der Handschuhe (es gibt keine Spuren; heute „angezogen, solange getragen“)? Baumarkt-Eingang (die Karte hat keine Tür)? Gewichtsgrenze auch beim Aufheben von Nahkampf-Waffen? Preise Bohrmaschine 129 DM und Handschuhe 8 DM ohne Beleg für 1996? Grenze 2 kg für „kleine Beute“ und Tresorbohrer 35 kg recht?
11. **C7:** Heist-Bau später mit Vorbereitung als Missionen, Auskundschaften, leise/laut, Fluchtauto, Tresor (Abschnitt 1).
12. **C6 Fassung 4:** Opfer bis 10 m (der Täter „rennt heran“, der Kern lässt niemanden laufen) – reicht das, oder soll man den Täter sichtbar hingehen sehen?
13. **Ermittlung:** eigenes Paket – wann und in welcher Spur?
(Frage 5 – Stärke der Crews – und Frage 12 Teil 1 und 2 aus Fassung 4 des Kurzstands sind beantwortet und umgesetzt.)

## 8. Nächstes
Nichts mehr in Spur C (Liste fertig). Zusammenführen, sobald alle vier Sperren auf „fertig“ stehen (Abschnitt 4). Danach als neues Paket: Stufe „Ermittlung“.

## Grenzen der Spur
Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“. Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.
