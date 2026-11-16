# THE BLOCK – Projektwissen für Claude (neu gefasst am 13.11.2026 nach der Trennung von Alt und Neu)

**Seit 14.11.2026, 13:59 (harter Reset): zuerst `docs/plan/uebergabe.md` lesen.** Sie geht dieser Datei vor, wo beide sich widersprechen (neue, fast flache Karte; schlanker Ablauf).

Diese Datei beschreibt **nur das neue Spiel**. Alles vor dem neuen Motor liegt eingefroren im Ordner `alt/` (dort auch die alte, lange Fassung dieser Datei: `alt/CLAUDE-alt.md`). Lies diese Datei ganz, dann `docs/plan/arbeitsregeln.md`.

## 1. Was THE BLOCK ist
Ein großes, lebendiges Gangster-Spiel in einer erfundenen ostdeutschen Hafenstadt nach der Wende, 1996, in eigenem gezeichnetem Stil („German 90s Underground – Hand-drawn Gross-Up Realism“). Messlatte: GTA 2, GTA 3, San Andreas und die neueren GTA, dazu die lebendige Welt von Red Dead Redemption. Zielgerät PC. Web-Technik, 3D, eine HTML-Datei je Bau. Drei Sichten frei umschaltbar (oben, hinter der Figur, Ego als Brustkamera).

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
- **„Alles alte ist Erfahrung, auf die man sich beziehen kann.“** Die Systeme werden für den neuen Motor neu gebaut. Aus `alt/` wird **kein Code** übernommen.
- **Die Gameplay-Ideen sind wichtig und dürfen nicht verloren gehen:** `docs/plan/erfahrungen.md` (je System: was es gab, was der Projektinhaber wollte, Zahlen, Lehren). **Ideen-Durchgang (Regel 13.11., 11:55):** Keine Idee dort gilt als beschlossen. Vor Gamedesign und vor dem Einbau eines Systems wird sein Abschnitt Punkt für Punkt mit dem Projektinhaber durchgegangen (noch tragfähig und aktuell? bleibt, geändert, fällt weg); Stand in Abschnitt 23 dort. Dazu `daten/preise.json` (echte Preise in D-Mark) und `daten/erfahrung-altes-spiel.json` (alle Tabellen des alten Spiels zum Nachschlagen).
- `alt/` ist eingefroren: nichts darin ändern, nichts von der neuen Seite dorthin verweisen. Der Abnahme-Check prüft beides. Das alte Spiel baut dort weiter: `cd alt && node build.mjs` (siehe `alt/LIESMICH.md`).
- Welches System neu, alt oder nur Plan ist: `docs/plan/systeme.md`.
- **Dev-Buch** (Auftrag 13.11., 12:15): `docs/buch/dev-buch.md` → `python3 tools/buch.py` → `dist/THE-BLOCK-Dev-Buch.pdf`. **Nur einmal am Tag nachziehen** (Regel 13.11., 13:21: „nicht jedes mal Dev-Buch update, sondern nur einmal am Tag“ – spart Ressourcen und Antwortzeit): am Ende des Arbeitstags oder beim ersten Auftrag des nächsten Tags das Logbuch aus der Entscheidungsliste nachtragen und das PDF einmal bauen.
- **Die Leitideen des neuen Spiels: `docs/plan/leitfaden.md`** (erster Ideen-Durchgang, 13.11.). Kern: klarkommen und aufsteigen in einer lebendigen Stadt.

## 4. Wo wir stehen (13.11.2026)
| Baustein | Stand |
|---|---|
| Karte 2 (768 × 768 Felder zu 3 m, 1.296 Häuser, echte Höhe) | Entwurf 15 gesperrt (19:45); **Arbeitskarte = Entwurf 16** (Kartenrunde 4, 20:36: Läden mit Namen und Klassen, `ladenliste-v1.md`; nicht gesperrt); Generator, Prüfer (48 Regeln), Editor |
| Welt in 3D aus der Karte: Höhe, Kollision, drei Kameras, Figur, Brücken, zwei Ebenen | abgenommen (Rohbau 1a, 1b); seit Lieferung 1 (13.11., abgenommen 13:21): Boden aus den Straßenlinien, Markierungen, Zebrastreifen, Parkplätze, Sportplätze; liest 16 von 35 Feldern, Wächter für den Rest; Sammellauf `sh tools/welt_tests.sh <arbeitsordner>` |
| Welt-Kit (15 Bilder, ganze Stadt eingekleidet), Dächer | „zum Testen passt es“ |
| Verkehr, ferne Stufe (Rechenkern) | gemessen |
| Fahren, Verkehr in der Welt, Passanten | Grundform und Platzhalter – werden beim richtigen Bau ersetzt, nicht erweitert |
| Figur, Charaktereditor, Probe-Straße | ruhen (vor dem finalen Stil gezeichnet) |
| Fester Spielschritt, Datenschicht, Ereignisse, Plätze, Übergänge, Stufen | fehlen – das Fundament vor allen weiteren Systemen |
| Alle übrigen Spielsysteme | nur als Erfahrung (`erfahrungen.md`) und als Plan |

- **Nächster Bauzettel, zum Okay:** `docs/plan/bauzettel-karte-v1.md` – erste komplette Fassung der Welt zum Probieren (Boden fertig, Grün und Grenzen, Läden, Straßenleben, Licht und Nacht, Kesselhaus, Autos; rund 45 Bilder; nur Blocker sofort, Rest auf die Befundliste dort).
- **Davor:** `docs/plan/bauzettel-boden-formen.md` – Lieferung 0 (Werkzeuge) und Lieferung 1 (Straßen nach Profil, Brücken in voller Breite mit Geländer, Ring Ost als Brücke, Böschungen, Stützmauern; `tools/welt_gelaende.py`) fertig, dazu die Nachbesserung „Buckel am Ring Ost“ (18:22, Abschnitt 11, Fehler F30); als Nächstes Lieferung 2 (Wasser, Plätze, Türen). Vorher abgeschlossen: `bauzettel-welt-liest-karte.md` (Lieferungen 1 und 2).
- Kanaltal im Norden bleibt vorerst. Karo vorerst ohne.
- **Vorgeschlagene Reihenfolge (nicht beschlossen):** Karte fertig lesen → Fundament des Motors → Grundbausteine → Systeme einzeln; Einkleiden nebenher (`systeme.md` Abschnitt 6, `fahrplan.md`).

## 5. Aufbau des Projekts
```
theblock/
  CLAUDE.md            diese Datei
  VERSION              Zähler für die Namen der Karten-Stände
  src/v2/verkehr2.js   Rechenkern des Verkehrs (läuft im Browser und in Node)
  tools/               Werkzeuge der neuen Seite
    stadtgen.py, stadt_derblock2.py, stadt_derblock2_basis.py   Kartengenerator und Einstellung von Karte 2
    stadt_pruef.py, karte2_abnahme.py                            Prüfer
    kartenedit.py, kartenops.py, preset.py                       Editor, Karten-Stände (sichern, sperren)
    spurnetz.py, belegung.py, fahrzeuge.py, verkehr_zuschauen.py Verkehr: Spuren, Belegung, Fahrzeugdaten, Zuschau-Bild
    welt_bau.py, welt_gelaende.py, welt_boden.py, welt_motor.html, welt_tests.sh, welt_schnell.sh   die Welt: Werkzeug, Boden formen, Bodenkarte und Markierungen, Motor, Sammellauf, Schnellprüfung
    welt_lesen.py, pruef_*.py, bildrunde_blatt.py                Prüfwerkzeuge (Katalog: docs/plan/pruefungen.md)
    abnahme.py, quellencheck.py, originale.py                    Pflicht-Checks, Liste der fal-Originale
    probe_strasse.py, probe_motor.html, editor_*.py, glieder.py, prompt.py, bildplan.py   ruhend (Probe-Straße, Figur, Editor, Bildaufträge)
  daten/               Tabellen: fahrzeuge.json, belegung-sa.json, typen.json, bildplan.json, preise.json, erfahrung-altes-spiel.json
  art/
    karte2/            Arbeitskarte (block.json), Spurnetz, Belegung, Pläne
    welt/kit/          die 15 Bilder des Welt-Kits; welt/pruef/ Prüfbilder
    stil/final/        die neun Referenzbilder des finalen Stils
    probe/, editor/    Figur, Hände, Probe-Straße, Editor-Teile (ruhend)
  presets/             alle Stände von Karte 2; gesperrt: Entwurf 12, 13 und 15
  test/                Tests der neuen Seite (Welt, Rohbau, Verkehr 2)
  dist/                gebaute Dateien: der-block-welt.html, der-block-rohbau.html, der-block-karoprobe.html, verkehr-zuschauen.html, probe-strasse.html, editor-probe.html; dazu die Sprüche-Tabelle
  docs/plan/           alle Pläne, Regeln, Bauzettel, Entscheidungen
  alt/                 das alte Spiel, eingefroren (Code, Bilder, Tests, Werkzeuge, Docs, Karte 1)
```

## 6. Bauen und prüfen
| Was | Befehl |
|---|---|
| Welt (eingekleidet, mit Verkehr) | `KIT=1 python3 tools/welt_bau.py` → `dist/der-block-welt.html` |
| Rohbau (ohne Bilder) | `python3 tools/welt_bau.py` → `dist/der-block-rohbau.html` |
| Karte ändern | `python3 tools/kartenedit.py tu "<befehl>" -m "Notiz"`, dann `bauen --voll`, dann `python3 tools/preset.py lock <name>` nach Abnahme |
| Karte neu erzeugen (muss Byte-gleich bleiben, wenn nichts geändert wurde) | `python3 tools/stadtgen.py derblock2` |
| Karte prüfen | `python3 tools/stadt_pruef.py art/karte2/block.json` |
| Verkehr messen | `node test/verkehr2-blase.cjs art/karte2 10 8,12,18,22 1,2,3` |
| Tests der Welt | `node test/rohbau-1b.cjs`, `rohbau-bruecke.cjs`, `rohbau-kesselhaus.cjs`, `welt-felder-autolauf.cjs`, `welt-fahren-verkehr.cjs`, `welt-bilder.cjs` (die beiden mit Autolauf brauchen ohne Grafikkarte viele Minuten) |
| Abnahme | `python3 tools/abnahme.py` |
| Quellen | `python3 tools/quellencheck.py <system>` |

Die Tests der Welt legen ihre Prüfbilder ins aktuelle Verzeichnis – aus einem Arbeitsordner starten (`cd <arbeitsordner> && node /home/claude/theblock/test/<name>.cjs`), nicht aus dem Projektordner. Nach jedem Umbau am Motor zuerst ein Ladetest mit Fehlerausgabe (Fehler F20). Hintergrund-Tests nur als bestanden lesen, wenn der Rückgabewert stimmt (F23).

## 7. Die wichtigsten Docs (`docs/plan/`)
| Frage | Doc |
|---|---|
| Was gilt? Was wurde entschieden? | `arbeitsregeln.md`, `entscheidungen.md`, `leitfaden.md` |
| Wo stehen wir, was kommt? | `systeme.md`, `fahrplan.md`, `gesamtplan.md`, `systemcheck.md` |
| Was war im alten Spiel, worauf bauen wir auf? | `erfahrungen.md` |
| Wie sieht es aus? | `stil.md`, `art-direction/WORLD_CREATION_BIBLE.md`, `viertel.md`, `marken.md`, `architektur.md` |
| Die Stadt und ihre Geschichte | `geschichte.md`, `kartenregeln.md`, `strassenbau.md`, `zaeune-durchgaenge.md`, `karten-logbuch.md` |
| Die Welt bauen | `weltaufbau.md`, `bauzettel-*.md` |
| Systeme | `verbindungen.md`, `verbindungen-karte2.md`, `verkehr.md`, `bevoelkerung.md`, `npc-system.md`, `typen.md`, `immobilien.md`, `bausystem.md`, `mehrspieler.md` |
| Vorbilder und Studien | `vorbilder.md`, `re3-studie.md`, `gta2-studie.md`, `gameplay-recherche.md`, `ideen.md` |
| Bilder | `bildpipeline.md`, `bildplan.md`, `prompts.md`, `bauauftrag.md`, `sichten-animationen.md`, `figuren.md`, `charaktereditor.md`, `probe-strasse.md` (alle ruhend) |
