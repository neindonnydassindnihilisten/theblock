# THE BLOCK – Projektwissen für Claude (neu gefasst am 13.11.2026 nach der Trennung von Alt und Neu)

**Seit 14.11.2026, 13:59 (harter Reset): zuerst `docs/plan/uebergabe.md` lesen.** Sie geht dieser Datei vor, wo beide sich widersprechen (neue, fast flache Karte; schlanker Ablauf).

Diese Datei beschreibt **nur das neue Spiel**. Alles vor dem neuen Motor liegt eingefroren im Ordner `alt/` (dort auch die alte, lange Fassung dieser Datei: `alt/CLAUDE-alt.md`). Lies diese Datei ganz, dann `docs/plan/arbeitsregeln.md`.

## 1. Was THE BLOCK ist
Ein großes, lebendiges Gangster-Spiel in einer erfundenen ostdeutschen Hafenstadt nach der Wende, 1996, in eigenem gezeichnetem Stil („German 90s Underground – Hand-drawn Gross-Up Realism“). Messlatte: GTA 2, GTA 3, San Andreas und die neueren GTA, dazu die lebendige Welt von Red Dead Redemption. Zielgerät PC. Web-Technik, 3D, eine HTML-Datei je Bau. Drei Sichten frei umschaltbar (oben, hinter der Figur, Ego als Brustkamera), dazu seit 18.11. die freie Kamera „Flug“ zum Ansehen.

## 2. Die Regeln (Kurzform – maßgeblich ist `docs/plan/arbeitsregeln.md`, Fassung 3)
1. **Wichtigste Regel: aus Fehlern lernen.** Fehlerliste (Arbeitsregeln Abschnitt 8) vor jedem Bauschritt lesen und fortschreiben.
2. **Nicht voreilig – „check yourself before you wreck yourself“.** Erst nachsehen, dann behaupten, vorschlagen oder bestätigen. „Nicht geprüft“ sagen, wenn es so ist. Eine Frage beantworten, statt ein Arbeitspaket daraus zu machen. Jede Zahl aus der Karte gegen die Kartendaten prüfen.
3. **Nichts bauen ohne Rückfrage – auch keine gemeldeten Fehler** (Regel 15.11., 20:14, „1. Ja“; F50): Bauzettel (was, was nicht, wie viele Bilder, Grenzen, woran fertig) → Okay → bauen → eine Lieferung. Ein gemeldeter Fehler wird **beantwortet, nicht behoben**: Stelle, Ursache bis zur Codezeile (nachgewiesen, nicht vermutet), Vorschlag, Frage „Okay?“. Ohne Rückfrage erlaubt sind nur: Doku, Fragen beantworten, Prüfungen und Messungen, die nichts ändern. **Okay-Sperre:** Die Abnahme schlägt fehl, wenn Code (`tools/`, `src/`, `test/`), die Spieldatei (`dist/`), Kartendaten oder diese Datei geändert wurden und im Auftrag kein Feld `okay` mit dem Wortlaut des Projektinhabers steht. **Drei-Flicken-Grenze:** Kommt dieselbe Art Fehler zum dritten Mal, wird nicht mehr geflickt – nur noch Bauzettel für einen Neubau.
4. **Vor jedem fal-Bild fragen** (mit Anzahl), Bildbeschreibung abstimmen, höchstens drei Versuche, Selbstprüfung vor dem Zeigen. Danach ans Sichern der Originale erinnern (`python3 tools/originale.py`, Datei `tools/Originale laden.command` für den Ordner „Generierte Visuals“ des Projektinhabers).
5. **Grenzen und Risiken vorab sagen.** Tests laufen hier ohne Grafikkarte (rund 2 Bilder je Sekunde in der Welt) – Logik über Rechenschritte prüfen, flüssiges Laufen prüft der Projektinhaber.
6. **Neu bauen statt flicken. Entfernen nur nach Rückfrage.** Keine große Arbeit, die später nur Probleme macht.
7. **Erst der Verbindungsplan, dann das System** (`docs/plan/verbindungen.md`): womit verbunden, was nie passieren darf, wie gemessen.
8. **Bei jedem Auftrag:** Wortlaut und Anforderungen in `docs/plan/auftraege.json` (vor der Arbeit), am Ende `python3 tools/abnahme.py`; nichts als fertig melden, was der Check nicht bestätigt. „teilweise“ braucht das Feld `fehlt`.
9. **Vor jedem Bauschritt:** `python3 tools/start.py <system> <auftrag-id>` (seit 14.11., 01:40). Er zeigt die echte Uhrzeit, lässt den Quellen-Check laufen und zeigt Leseliste, Fehlerliste und Kurzregeln; ohne diesen Lauf schlägt die Abnahme fehl. Jeder Auftrag mit Bau trägt in `auftraege.json` das Feld `system`. Leseliste ganz lesen; `--abgeglichen` nur nach echtem Lesen. Jeder neue Bauzettel hat die Abschnitte „## Quellen“ (Bible, Studien, Regeln, mit Stand je Punkt) und „## Annahmen“ (je Punkt, vor dem Bau an den Daten geprüft); auch das prüft die Abnahme (`tools/regelcheck.py`).
10. **Design, Sprüche, Slang, Namen, Stimmung: immer fragen.** Keine echten Personen, keine verbotenen Symbole; in Spielbildern eigene Marken (`docs/plan/marken.md`), echte Logos weg. Fremde Zeichnungen oder Spielbilder nie als Bild an fal.
11. **Nichts geht online.** Das Artifact bleibt auf der alten Fassung 55. Dateien an den Projektinhaber nur als Datei, vorerst **keine ZIP, nur die Spieldatei**.
12. **Privat:** die E-Mail-Adresse des Projektinhabers nie an fremde Dienste; keine Zugangsdaten oder Kontonamen in Docs.
13. **Fremde Daten nur lesen** (GTA-Daten auf dem Rechner des Projektinhabers); dort nichts installieren, verbundene Ordner nur lesen (Ausnahme: das Lade-Skript für die Originale).
14. **Erst messen, dann bauen** (Regel 13.11., 14:42, Fehler F27): Prüfwerkzeuge werden vor dem Bau erdacht und geschrieben, nicht danach. Jeder Bauzettel sagt, was unbemerkt falsch sein kann und womit es gemessen wird; Ausgangswert vor dem Bau. **Alle Prüfungen: `docs/plan/pruefungen.md`** – vor allem die zwei, die alles abdecken: Sturzkarte `tools/pruef_sturz.py` (jeder Schritt in der ganzen Welt) und Maßvergleich `tools/pruef_masse.py` (jedes Bauwerk gegen die Karte); sie laufen mit allen Einzelprüfungen und einem Selbsttest im Sammellauf (Zusammenfassung `pruefungen.txt`). Feste Bildrunde vor und nach jeder Lieferung.
15. **Prüfen nach Größe des Schritts** (Regel 13.11., 19:21): Kleiner Fehler → Schnellprüfung `sh tools/welt_schnell.sh <arbeitsordner>` (Welt bauen, Sturzkarte, Bauprüfung; gemessen 13.11.: 19 Sekunden) und gezielter Blick auf die Stelle; Sammellauf und Bildrunde einmal am Ende einer Lieferung; Autoläufe nur, wenn sich Bewegung oder Kollision ändert. Doku bei kleinen Fixes knapp (Entscheidungen, ggf. Fehlerliste), der Rest am Ende der Lieferung. Erst die ganze Stelle durchdenken, dann ändern – ein Fehler, eine Runde.
16. **Abkürzungen gleich mitbauen** (Regel 13.11., 22:10): zu jedem neuen Stück, jedem Fix und jeder offenen Befundstelle im selben Bau ein Sprungpunkt „Test: …“ in der Welt (bei Abläufen dazu ein Test); die Namen stehen in der Antwort. Was der Projektinhaber jetzt ansehen soll, steht in `NEU_TESTS` (welt_bau.py) und erscheint im Entwickler-Menü als eigene Gruppe „Neu zum Testen“ ganz oben; bei jeder Lieferung neu setzen (Wunsch 13.11., 23:57).
17. **Pakete** (Regel 16.11., 14:39): Nötige Python-Pakete installieren, wenn sie sinnvoll sind (Netz: nur Paketmanager). Jedes neue Paket in `requirements.txt`; `tools/start.py` installiert fehlende. Fremde Pakete nie auf den Rechner des Projektinhabers.
17b. Antworten auf Deutsch, knapp. Am Ende jeder Antwort steht, was der Projektinhaber beitragen kann. Docs neu fassen statt anstückeln; Projekt-Docs unter `claude/the-block-<name>.md`.
18. **Vorbild, Lesen, Erst Probe, dann Stadt** (Regel 15.11., 13:14, nach F45; maßgeblich Arbeitsregeln, Nachtrag 15.11.): jede Bauregel nennt ihr Vorbild aus `docs/plan/stadtbau-regeln.md` (SB-Nummern im Code); `start.py … --schritt <schritt>` und je Doc der kurzen Leseliste Zitat und Regel im Auftrag (Feld `gelesen`); neue Regel erst als Probe an 4–6 Stellen mit Vorbild daneben, zweiter Prüfer vor dem Bau („Was davon gibt es in echt nicht?“ – Befunde sind Fehler), Okay, dann Stadt; nach jeder Lieferung Übergabe neu fassen mit den fünf wichtigsten Regeln. Die Abnahme prüft all das (`tools/regelcheck.py`).

## 3. Alt und Neu (Entscheidung 13.11., 11:11 und 11:22)
- **„Alles alte ist Erfahrung, auf die man sich beziehen kann.“** Die Systeme werden für den neuen Motor neu gebaut. Aus `alt/` wird **kein Code** übernommen – Ausnahme seit 18.11., 14:04: die Fahrphysik (`src/k3/fahren.js`).
- **Die Gameplay-Ideen sind wichtig und dürfen nicht verloren gehen:** `docs/plan/erfahrungen.md` (je System: was es gab, was der Projektinhaber wollte, Zahlen, Lehren). **Ideen-Durchgang (Regel 13.11., 11:55):** Keine Idee dort gilt als beschlossen. Vor Gamedesign und vor dem Einbau eines Systems wird sein Abschnitt Punkt für Punkt mit dem Projektinhaber durchgegangen (noch tragfähig und aktuell? bleibt, geändert, fällt weg); Stand in Abschnitt 23 dort. Dazu `daten/preise.json` (echte Preise in D-Mark) und `daten/erfahrung-altes-spiel.json` (alle Tabellen des alten Spiels zum Nachschlagen).
- `alt/` ist eingefroren: nichts darin ändern, nichts von der neuen Seite dorthin verweisen. Der Abnahme-Check prüft beides. Das alte Spiel baut dort weiter: `cd alt && node build.mjs` (siehe `alt/LIESMICH.md`).
- Welches System neu, alt oder nur Plan ist: `docs/plan/systeme.md`.
- **Dev-Buch** (Auftrag 13.11., 12:15): `docs/buch/dev-buch.md` → `python3 tools/buch.py` → `dist/THE-BLOCK-Dev-Buch.pdf`. **Nur einmal am Tag nachziehen** (Regel 13.11., 13:21: „nicht jedes mal Dev-Buch update, sondern nur einmal am Tag“ – spart Ressourcen und Antwortzeit): am Ende des Arbeitstags oder beim ersten Auftrag des nächsten Tags das Logbuch aus der Entscheidungsliste nachtragen und das PDF einmal bauen.
- **Die Leitideen des neuen Spiels: `docs/plan/leitfaden.md`** (erster Ideen-Durchgang, 13.11.). Kern: klarkommen und aufsteigen in einer lebendigen Stadt.

## 4. Wo wir stehen (18.11.2026, Karte 3; nachgeführt in der Nacht, Auftrag 2026-11-18-0048)
**Genauer Stand und nächster Schritt: immer `docs/plan/uebergabe.md`.** Diese Tabelle ist nur der Überblick.

| Baustein | Stand |
|---|---|
| **Karte 3** (768 × 768 Felder zu 3 m, fast flach, 19 Gebiete in `art/karte3/lage.json`) | Lageplan, Hauptstraßen, Nebenstraßen und Blöcke gebaut; Geometrie L1–L3 (`tools/karte3/geo_*.py` → `art/karte3/geo/stand-l2.json` → `art/karte3/l3/`); Spieldatei `dist/der-block-karte3.html` (Rohbau, flache Farben, Sprungpunkte „Test: …“) |
| Grundstücke | rund 3 300; Teilung `geo_teilung2.py` (gerade Rückgrenze, je Block das Bessere); **72 Blöcke von Hand** (Editor `dist/grundstuecke-editor.html`, Übernahme `tools/karte3/hand_uebernehmen.py`, Höfe und Durchfahrten) |
| Wasser | Ufer an Teich und Ufer Ost glatt; Laufen im flachen Wasser, Schwimmen geplant (`bauzettel-wasser-laufen-schwimmen.md`, Treppen/Leitern fehlen) |
| **Häuser (Lieferung B)** | ganze Stadt gebaut (3 493 Häuser), Hauptspieldatei `dist/der-block-karte3.html` seit 18.11. nachts; offene Befunde in `art/karte3/stadt-haeuser/pruefung.txt`; Bauzettel `docs/plan/bauzettel-haeuser-b.md` |
| Läden und Betriebe | 342 als Lage mit Platzhalter-Namen (`tools/karte3/laeden.py`, Prüfung L1–L22 ohne Befund) |
| **Fundament, Spurnetz, Bevölkerung, Verkehr** | Rohbau mit Tests (18.11. nachts, ohne Okay im Einzelnen): `src/k3/`, `tools/karte3/spurnetz3.py`, `bevoelkerung3.py`; Verkehr als Kästen in der Spieldatei; Wahlen zum Abnehmen in `docs/plan/bauzettel-simulation-k3.md` |
| Fußgänger | Rohbau 18.11. nachts: auf dem Gehwegnetz, queren an Übergängen, Autos halten (`src/k3/fuss.js`) |
| Sonderbauten, Bäume (Lieferung C); Ampelmasten, Schilder, Zebrastreifen, Bus und Straßenbahn | Plan |
| Fahren | 18.11.: Fahrphysik des alten Spiels übertragen (Ausnahme 14:04): Rostlaube, Gänge 1/2/3/R, Drift, Stoß (`src/k3/fahren.js`, `bauzettel-fahren-k3.md`); Nitro, Schaden, weitere Wagen fehlen |
| Gamedesign | Ideen-Durchgang `erfahrungen.md` Abschnitt 23 steht aus |
| Karte 2 mit Welt, Kit, Verkehr, Fahren-Grundform | eingefroren als Erfahrung (`tools/stadtgen.py`, `tools/welt_bau.py`); Docs zu Karte 2 (`viertel.md`, `architektur.md`, `kartenregeln.md`) sind oben so gekennzeichnet |
| Figur, Charaktereditor, Probe-Straße | ruhen (vor dem finalen Stil gezeichnet) |
| Stufen (nah, mittel, fern), Rollen, Erinnerung, Polizei, alle übrigen Spielsysteme | fehlen bzw. nur als Erfahrung und Plan |

## 5. Aufbau des Projekts (Stand 18.11.2026, Karte 3; nachgeführt in der Nacht, Auftrag 2026-11-18-0048)
```
theblock/
  CLAUDE.md            diese Datei
  docs/plan/           alle Pläne, Regeln, Bauzettel, Entscheidungen – Verzeichnis mit Einordnung: docs/plan/LIESMICH.md
  tools/karte3/        Karte 3: Generator, Geometrie, Welt, Prüfer
    lage.py, gen.py, netz.py                        Lageplan, Generator (Höhe, Hauptnetz), Nebenstraßen und Blöcke
    geo_raum.py, geo_bloecke.py                     L1: Straßenraum und Blöcke als Vielecke
    geo_teilung2.py (geo_teilung.py für schwierige Blöcke)   L2: Grundstücke; liest art/karte3/geo/hand.json (Blöcke von Hand)
    geo_karte.py, geo_boden.py                      L3: Karte und Boden aus der Geometrie → art/karte3/l3/
    welt3.py                                        Spieldatei (mit KARTE3=art/karte3/l3 GEO=1) → dist/der-block-karte3.html
    hand_editor.py, hand_uebernehmen.py             Grundstücks-Editor → dist/grundstuecke-editor.html; Hand-Datei prüfen und einbauen
    laeden.py, haeuser.py, haeuser_probe.py, stadt.py  Läden, Häuser, Stadt-Spieldatei (stadt.py: ganze Kette → dist/der-block-karte3.html)
    spurnetz3.py, gehwege3.py, bevoelkerung3.py     Spurnetz (art/karte3/spurnetz.json), Gehwege (gehwege.json), Bevölkerung als Daten (bevoelkerung.json), je mit pruef_*3.py
    pruef*.py, mess_*.py, plan*.py, sammellauf.py   Prüfer, Messungen, Planbilder, Sammellauf (Katalog: docs/plan/pruefungen.md)
    flaechen.py, teilung.py, geometrie.py, boden_*.py, probe_*.py   Verlauf (Teilung auf Feldern, Boden-Proben)
  tools/               gemeinsam: welt_motor.html (Motor, auch für Karte 3), welt_lesen.py, pruef_sturz.py,
                       abnahme.py, regelcheck.py, quellencheck.py, start.py, buch.py, originale.py
                       Karte 2 (eingefroren, nur Erfahrung): stadtgen.py, stadt_*.py, kartenedit.py, preset.py, spurnetz.py, belegung.py,
                       fahrzeuge.py, verkehr_zuschauen.py, welt_bau.py, welt_gelaende.py, welt_boden.py, welt_tests.sh, welt_schnell.sh, übrige pruef_*.py
                       ruhend: probe_strasse.py, probe_motor.html, editor_*.py, glieder.py, prompt.py, bildplan.py
  src/k3/              Karte 3: fundament.js (Spielschritt, Uhr, Zufall, Ereignisse, Plätze, Daten), verkehr.js (Rechenkern, Blase), leute.js (Benannte nach Tagesplan), fuss.js (Fußgänger auf dem Gehwegnetz), fahren.js (Fahrphysik) – in welt3.py eingebettet mit VERKEHR3=
  src/v2/verkehr2.js   Rechenkern des Verkehrs von Karte 2 (Erfahrung)
  daten/               Tabellen: fahrzeuge.json, preise.json, typen.json, erfahrung-altes-spiel.json, belegung-sa.json, bildplan.json
  art/
    karte3/            lage.json, karte.json, hoehe.npy; geo/ (stand-l1.json, stand-l2.json, hand.json, hand-sicherung/); l3/ (Karte für die Welt);
                       hand-eingang/ (Dateien des Projektinhabers); staende/ (gesicherte Stände); Probe- und Planbilder
    vorbilder/         echte Karten und Luftbilder zu den Stadtbau-Regeln (Liste: art/vorbilder/LIESMICH.md)
    stil/final/        die neun Referenzbilder des finalen Stils
    karte2/, welt/kit/ Karte 2 und Welt-Kit (Erfahrung); probe/, editor/ ruhend
  presets/             Stände von Karte 2 (eingefroren)
  test/                karte3-lade.cjs, karte3-blick.cjs, grund-editor.cjs, k3-fundament.cjs, k3-blase.cjs, k3-verkehr.cjs, k3-verkehr-motor.cjs, k3-leute.cjs, k3-fuss.cjs, k3-leistung.cjs, k3-flug.cjs, k3-fahren.cjs, k3-fahren-welt.cjs (Karte 3); übrige Tests gehören zu Karte 2
  dist/                der-block-karte3.html (Spieldatei), grundstuecke-editor.html; ältere Stände und Proben; Dev-Buch; Sprüche-Tabelle
  alt/                 das alte Spiel, eingefroren
```

## 6. Bauen und prüfen (Karte 3)
| Was | Befehl |
|---|---|
| Hand-Datei des Projektinhabers einbauen (Teilung → L3 → Stadt → Editor) | `python3 tools/karte3/hand_uebernehmen.py <datei>` |
| Stadt mit Läden, Häusern, Spurnetz, Bevölkerung und Verkehr → Hauptspieldatei (rund 8 Minuten) | `python3 tools/karte3/stadt.py` |
| Nur der Rohbau ohne Häuser (Vergleich) | `KARTE3=art/karte3/l3 GEO=1 AUS=dist/der-block-karte3-rohbau.html python3 tools/karte3/welt3.py` |
| Karte und Boden aus der Geometrie (L3) | `python3 tools/karte3/geo_karte.py` → `art/karte3/l3/` |
| Ganze Kette (Netz neu) | `lage.py`, `gen.py`, `geo_raum.py`, `geo_bloecke.py`, `geo_teilung2.py`, `geo_karte.py`, `welt3.py` – Reihenfolge und Einzelheiten in `docs/plan/uebergabe.md`, Abschnitt „Befehle“ |
| Sturzkarte (Soll: alle Arten 0) | `python3 tools/pruef_sturz.py dist/der-block-karte3.html <bild.png>` |
| Ladetest (aus einem Arbeitsordner, nicht aus dem Projektordner) | `node /home/claude/theblock/test/karte3-lade.cjs` (`ALLE=1` für alle Sprungpunkte, rund 25 Minuten) |
| Netz, Geometrie, Boden, Wasser prüfen | `tools/karte3/pruef_netz.py`, `pruef_geo.py`, `pruef_l3.py`, `pruef_wasser.py` (Katalog: `docs/plan/pruefungen.md`) |
| Tests der Simulation | `node test/k3-fundament.cjs`, `node test/k3-blase.cjs`, `node test/k3-verkehr.cjs`, `node test/k3-leute.cjs`, `node test/k3-fuss.cjs`, `node test/k3-fahren.cjs`, aus einem Arbeitsordner `node /home/claude/theblock/test/k3-verkehr-motor.cjs` und `k3-fahren-welt.cjs` |
| **Sammellauf Karte 3** (alle Prüfer und Tests, Zusammenfassung `art/karte3/pruefungen.txt`) | `python3 tools/karte3/sammellauf.py` (`--schnell` rund 6 min; `--motor` mit Browser-Tests) |
| Startbefehl vor jedem Bauschritt | `python3 tools/start.py generator <auftrag-id> --schritt grundstuecke` (oder `haeuser`, `netz`) |
| Abnahme, Regeln, Quellen | `python3 tools/abnahme.py`, `python3 tools/regelcheck.py vollstaendig`, `python3 tools/quellencheck.py generator` |
| Hochladen | `git -c push.negotiate=true push origin HEAD:claude/karte3`, danach `git ls-remote origin claude/karte3` gegen `git rev-parse HEAD` |

Nach jedem Umbau am Motor zuerst ein Ladetest mit Fehlerausgabe (F20). Hintergrund-Tests nur als bestanden lesen, wenn der Rückgabewert stimmt (F23). Die Befehle für Karte 2 (`welt_bau.py`, `stadtgen.py`, `kartenedit.py`, Sammellauf) stehen in der git-Fassung dieser Datei vor dem Auftrag 2026-11-17-1823.

## 7. Die wichtigsten Docs (`docs/plan/`) – vollständiges Verzeichnis: `docs/plan/LIESMICH.md`
| Frage | Doc |
|---|---|
| Wo stehen wir, was kommt? | `uebergabe.md` (zuerst), `systeme.md`, `fahrplan.md`, `gesamtplan.md` |
| Was gilt? Was wurde entschieden? | `arbeitsregeln.md`, `entscheidungen.md`, `leitfaden.md` |
| Wie wird die Stadt gebaut? | `stadtbau-regeln.md` (SB1–SB16 mit Vorbild), `viertel-karte3.md` (Gebiete und Bausätze, Vorschlag), `architektur.md` (nur Maße: Abschnitte 1, 2, 7), `strassenbau.md` (S-Regeln) |
| Laufende Bauzettel | `bauzettel-haeuser-b.md`, `bauzettel-hand-editor.md`, `bauzettel-wasser-laufen-schwimmen.md`; offen: `bauzettel-kai-ecken.md`, `bauzettel-laeden-karte3.md` |
| Prüfen | `pruefungen.md`, `pruefer-vorlage.md` |
| Geschichte und Spielideen | `geschichte.md`, `erfahrungen.md`, `ideen.md`, `marken.md` |
| Wie sieht es aus? | `stil.md`, `art-direction/WORLD_CREATION_BIBLE.md` |
| Systeme (Entwürfe; Orte und Zahlen darin stammen aus Karte 2, Kopf jeder Datei) | `verbindungen.md`, `verkehr.md`, `bevoelkerung.md`, `npc-system.md`, `typen.md`, `immobilien.md`, `bausystem.md`, `zaeune-durchgaenge.md`, `weltaufbau.md`, `bewegung.md`, `mehrspieler.md` |
| Vorbilder und Studien | `vorbilder.md`, `re3-studie.md`, `gta2-studie.md`, `gameplay-recherche.md`, `kletter-studie.md` |
| Karte 2 – nur Erfahrung | `kartenregeln.md`, `viertel.md`, `verbindungen-karte2.md`, `karten-logbuch.md`, `systemcheck.md`, ältere `bauzettel-*.md` |
| Bilder (alle ruhend) | `bildpipeline.md`, `bildplan.md`, `prompts.md`, `bauauftrag.md`, `sichten-animationen.md`, `figuren.md`, `charaktereditor.md`, `probe-strasse.md` |
