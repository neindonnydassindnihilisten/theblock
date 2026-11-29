# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 3, 29.11.2026, Lauf 6)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, Abschnitt 3 Regeln, Nachträge 5–7; **Abschnitt 7: Änderung des Projektinhabers vom 29.11., 16:3x**). Anweisung: `docs/plan/ausbau-lauf-c.md`. Sperre: `docs/plan/auto-lauf-c.json` (mit Feld „jetzt“). Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md` (LC1–LC12). Stopp: 29.11.2026 um 21:30 Uhr.

## 1. Stand der Pakete
| Paket | Stand | Belege |
|---|---|---|
| C1 Leben, Verletzung, Tod, Krankenhaus | fertig | `bauzettel-leben-ab.md`, `art/karte3/leben-test.txt` (11/11, 170/170) |
| C2 Nahkampf | fertig (11/11, 225/225) | `bauzettel-nahkampf-ab.md` Fassung 2 |
| C3 Schusswaffen und Waffenhandel | fertig (11/11, 253/253) | `bauzettel-schusswaffen-ab.md` Fassung 2 |
| C4 Reaktionen auf Kampf | fertig (7/7, 152/152) | `bauzettel-kampfreaktion-ab.md` Fassung 2 |
| C5 Crews und Reviere | **fertig**: 6/6, Gegenproben 185/185 (Lauf 6: 24 grüne nach neuen Fällen rot, 5 gleichwertig begründet, 69 Zeilen mit erstem Rot in C4/C5 nachgeprüft) | `bauzettel-crews-ab.md` Fassung 2, `art/karte3/crews-gegenproben-nachlauf.txt` |
| C6 Szenen am Straßenrand | **fertig**: 5/5, Gegenproben 101/101 (Lauf 6: 14 neue Fälle für die 15 grünen, alle rot) | `bauzettel-szenen-ab.md` Fassung 2, `art/karte3/szenen-gegenproben-nachlauf.txt` |
| C7a Heist Juwelier | **VORLÄUFIG – ruht** (Projektinhaber 29.11., 16:3x). Kern und Prüfung 5/5; Gegenproben nicht gelaufen, kein zweiter Prüfer, **nicht in der Probe** | `bauzettel-heist-juwelier-ab.md` (Kopf und Abschnitt 7) |
| C7b Geldtransporter, C7c Bank | entfallen bis Banken (Spur D), Karte, Innenräume und Ausrüstung da sind | – |
| C8 Inventar und Ausrüstung | Fassung 2 nach dem zweiten Prüfer; Stand der Prüfung und Gegenproben: Abschnitt 6 | `bauzettel-inventar-ab.md` Fassung 2 |

## 2. C7a vorläufig: was ein späterer Heist-Bau weiterverwenden kann, was neu muss
**Weiterverwenden:** Alarm als bekannte Tat `ueberfall_laden` (NPC I, NPC II, Polizei I reagieren schon); Beute als eigener Stand, weg bei `festnahme` und `spieler_tot`; Verkauf beim Hehler (40 %, schwarz, Öffnungszeit); „zu heiß“ je Ort; Abbruch über Abstand; Sperren aus Leben und `im_auto()`; Prüfung mit eigener Sollwert-Tabelle und 97 Gegenproben-Zeilen als Vorlage (vor dem Weiterbau einmal voll laufen lassen). **Aus C8:** Beute ins Inventar (`packe_beute(art, kg, wert_pf)`, Gewicht macht langsamer, Plätze), Ausrüstung abfragen statt „Schlagwaffe in der Hand“ (`hat('bolzenschneider')`), vermummt (`vermummt()`, Beschreibung „vermummt“).
**Neu muss:** Vorbereitung als kleine Missionen (Schritte mit Ziel und Ende); Auskundschaften (Wachen, Kameras, Öffnungszeit, Fluchtweg als Wissen); Ausrüstung **klauen** (nur Kaufen gibt es); leise oder laut (leise ohne sofortigen Alarm: Zeit, Werkzeug, gesehen werden); Fluchtauto (bereitstellen, Fahrer, Fahndung beim Wegfahren – Spur B); Tresor (Bohrmaschine, Zeit, Lärm), Innenräume, Wachleute (Karte, Innenräume, Banken Spur D).

## 3. Sprungpunkte in der Probe-Spieldatei `dist/der-block-karte3-probe-c.html` (Gruppe „Neu zum Testen“)
- **Test: Inventar – Baumarkt (kaufen, Plätze, Gewicht)** · **Test: Inventar – Versteck am Markt (ablegen, Sturmhaube, verdächtig)**
- Test: Szenen – Markt (Prügelei und Raub unter Leuten) · Test: Szenen – Meile (dazwischengehen)
- Test: Crews – Meile · Test: Crews – Hafenkneipe · Test: Reaktionen – Markt · Test: Reaktionen – Kiosk
- Test: Schusswaffen – Hafenkneipe · Test: Schusswaffen – Markt · Test: Nahkampf – Kiosk · Test: Nahkampf – Markt
- Test: Leben – Apotheke · Test: Leben – Imbiss · Test: Leben – Krankenhaus
Entwickler-Menü (H): „Leben“, „Nahkampf“, „Schusswaffen“, „Reaktionen“, „Crews“, „Szenen“, „Inventar“ (je „(Probe)“). Alles Sichtbare ist Platzhalter. Heist (C7a) ist nicht in der Probe.

## 4. Schnittstellen der Kerne der Spur (nur über diese benutzen)
- **Leben** `K3.Leben3`: `schaden(n, art, daten)`, `gesperrt()`, `liegt()`, `tempo_faktor()`, `krankenhaus`; Ereignis `spieler_tot`.
- **Nahkampf** `K3.Nahkampf3`: `waehle`, `nimm`, `schlag()`, `verletze(m, n, {art, waffe, d})`, `liegt(m)`, `stand(m)`; Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`.
- **Schuss** `K3.Schuss3`: `gib`, `waehle`, `schiesse()`, `lade()`, `kaufe(w)` (mit Inventar: nur bis 30 kg), `kaufe_munition(w)`, `haendler()`.
- **Kampfreaktion** `K3.Kampfreaktion3`: `tat(art, x, y, daten)`; Taten `koerperverletzung`, `schuesse`, `toetung`.
- **Crews** `K3.Crews3`: `revier`, `mitglied`, `respekt`, `setze`, `haltung`, `angreifer`, `vergeltung`.
- **Szenen** `K3.Szenen3`: `starte(art, a, b)`, `szene`, `naechste`, `z`; Ereignisse `szene_start`, `szene_ende`, `streit`, `panik`.
- **Inventar** `K3.Inventar3`: `kaufe(ding)`, `setze_auf()`, `setze_ab()`, `ablagen()`, `lege_ab(ding, nr)`, `hole(ding, nr)`, `lager(id)`, `packe_beute(art, kg, wert_pf)`, `einziehen()`, `plaetze()`, `belegt()`, `gewicht()`, `tempo_faktor()`, `sichtbar()`, `vermummt()`, `hat(ding)`; Ereignisse `ausruestung_gekauft`, `verdaechtig`, `vermummt`. **Haken für Spur A:** `verknuepfe({ …, wohnungen: () => [{ id, x, y }] })` – nur eigene Wohnungen übergeben (z. B. aus `immobilien.js`: `[...I.wohnungen.values()].filter(w => w.eigen)`).
- Blöcke AUSBAU-C in fremden Kernen: `npc.js` (C4 Taten; C8 Arten `verdaechtig`, `vermummt`), `polizei.js` (C4 Punkte; C8 Schwere 0 und 1), `npc2.js` (C4), `polizei2.js` (C8 Haken `taschen` in `festnahme()` – beim Zusammenführen neben dem Block AUSBAU-A (`ware_in_tasche`) derselben Funktion).
- Alle über `verknuepfe({ W, F, N, N2, K, L, P, Q, G, Wi, S, daten, im_auto })` – dieselbe Verknüpfung in Probe und Prüfung (F58).

## 5. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <leerer-ordner> --aus dist/der-block-karte3-probe-c.html` (rund 3 Minuten). Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]` (leben, nahkampf, schuss, kampfreaktion, crews, szenen, heist, inventar); Ladetest aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-<system>-welt.cjs`.
- Teil- oder Voll-Lauf der Gegenproben mit Fortschritt: Skript `mutsub.cjs` (nicht im Projekt, in Lauf 6 unter `/tmp/claude-0/c/`; bei Bedarf neu: Zeile anwenden, Prüfung mit `--mutation --kern <datei>`, „ROT:“ lesen, „STAND x von y“ schreiben).
- Vor Prüfungen mit alten Vergleichs-Commits: `git fetch --deepen=600 origin claude/ausbau-kampf` (LC12).
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Stand hochladen: `python3 tools/ausbau_c_stand.py "<Nachricht>" [--paket …] [--notiz …] [--jetzt "…"] [--frei] [--erledigt …] [--naechstes …]`.

## 6. Gemessen in Lauf 6
- C8 Prüfung Fassung 2: 6 von 6 (I1–I6). Gegenproben: siehe `art/karte3/inventar-test.txt` (Schlussstand unten).
- Streife 8 m mit Sicht: Sturmhaube 2 Punkte (Stufe 1), Brecheisen ohne Tasche 0 Punkte. Langlauf 6 echte Minuten an der Meile mit Sturmhaube und Brecheisen: 6 Ereignisse, keine Fahndung (keine Streife in Sicht, niemand hat gemeldet).
- Alle elf Waffen zusammen 23,7 kg. Baumarkt-Eingang am Gehweg 36,3 m neben der Mitte (keine Tür in den Kartendaten).
- Prüfungen mit den Blöcken C8: NPC I/II, Polizei I/II, Leben, Nahkampf, Schuss, Kampfreaktion, Szenen, Heist grün.

## 7. Regeln, die sich bewährt haben (Lauf 4–6)
1. Gegenproben dauern 1–2 Stunden: im Prüfmodus beim ersten Rot abbrechen (LC7), Fortschritt in eine Datei schreiben und als „jetzt“ in der Sperre hochladen (Herzschlag alle 15 Minuten).
2. Ereignisse eine Runde später lesen (LC6); Werte mit Schwellen in ganzen Schritten (LC10).
3. Zweiter Prüfer findet jedes Mal Lücken (C8: 21 Befunde, 19 grüne Varianten) – erst danach gilt ein Paket als fertig.
4. Fremde Kerne nur in Blöcken AUSBAU-C ändern und im selben Schritt alle Prüfungen nachführen, die sie vergleichen (LC12).
5. Ein abgelehnter Aufruf ändert nichts, auch keinen Zähler und keine leere Liste (C8 Befund 12).

## 8. Fragen an den Projektinhaber (alles kippbar, Wahlen in `wahlen-c.md`)
1. Rettungswagen sichtbar? 2. Wurf- und Sprengwaffen? 3. Tote in NPC II vergessen? 4. Polizisten zu Fuß, Schüsse ins Auto? 5. Stärke von Polizei und Crews? 6. Kampfstile? 7. Hehler und Waffenhändler mit Spur A abgleichen? 8. Crews: Sprühen, Namen, Farben, Bosse, Schutzgeld? 9. Abstand eines Angreifers ohne Waffe?
10. **C8:** Sollen Bohrmaschine und Seil überhaupt verdächtig sein (heute: Leute schauen, Polizei nur bei laufender Fahndung)? Soll die Sturmhaube mehr tun (heute: Beschreibung „vermummt“)? Wirkung der Handschuhe (heute keine – es gibt keine Spuren)? Baumarkt-Eingang (die Karte hat keine Tür)? Gewichtsgrenze auch beim Aufheben von Nahkampf-Waffen? Preise Bohrmaschine 129 DM und Handschuhe 8 DM (ohne Beleg für 1996)?
11. **C7:** Heist-Bau später mit Vorbereitung als Missionen, Auskundschaften, leise/laut, Fluchtauto, Tresor (Abschnitt 2).

## 9. Nächstes
Bleibt Zeit: Kampf, Crews und Szenen im Langlauf messen und über gemessene Größen abstimmen (Wunsch 29.11., 16:3x). Sonst: Zusammenführen (Spur A: Haken `wohnungen`, Block AUSBAU-A in `polizei2.js` neben C8).

## Grenzen der Spur
Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“. Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.
