# THE BLOCK – Projektwissen für Claude

Diese Datei gibt dir alles, um sofort an THE BLOCK mitzuarbeiten. Lies sie ganz, bevor du etwas änderst.
Stand: 08.11.2026 (**V18** = V17 + Stadtbild überarbeitet, Gang-Farbtheme, neues Inventar, Karte mit Hinweisfeldern, Dev-Menü und betretbare Lagerhallen in Seitenansicht, Abschnitt 7k). Geschrieben von Claude für das Team (zwei Leute, noch ohne gemeinsames Claude-Abo).

---

## 1. Worum es geht

THE BLOCK (auch „DER BLOCK“) ist ein Top-down-Gangspiel im Geist von GTA 1 und 2. Es ist **kein Remake**, sondern davon inspiriert. Inhalt: Hood- und Gangkriege, Autofahren, Schießen, Blöcke per Graffiti erobern, Level selbst bauen.

- Läuft als **eine einzige HTML-Datei** im Browser, Canvas 2D, ohne Bibliotheken.
- Veröffentlicht als claude.ai-Artifact: https://claude.ai/artifact/8EfwpetP4dYyoz7PRSt9as
  Das Artifact ist privat und gehört dem ursprünglichen Nutzer. Wer mitspielen oder testen will, braucht Zugriff über dessen Teilen-Menü.
- Eigenes Projekt, getrennt vom älteren Projekt „Karoland“ (ein RPG). Ideen dürfen von dort übernommen werden. Die Designphilosophie „alles basiert auf den Kästchen“ kommt von dort.

## 2. Wie wir zusammenarbeiten (wichtig)

**Arbeitsregeln des Projektinhabers**
- **Bei Design, Sprüchen, Slang, Namen und Stimmung immer fragen**, nichts davon frei erfinden. Das Spiel soll so persönlich wie möglich werden. Funktionale UI-Texte („Runde eröffnen“, „Beitreten“) sind okay.
- Für Sprüche und Designs gibt es eine Excel-Tabelle „The-Block-Sprueche-und-Designs“ (482 Einträge, Blätter: Sprüche, Bosse & Aufträge, Namen, Meldungen, Designs, Erste Blöcke). Der Nutzer füllt sie aus. Leere Felder heißen: aktueller Stand bleibt.
- Technik, Bugs und klar benannte Mechaniken dürfen direkt umgesetzt werden.
- Lieber wenige Blöcke mit Liebe zum Detail als überall generischen Inhalt.
- Antworten auf Deutsch, knapp, ohne Fachjargon. Fertige Arbeit zeigen (Screenshots), nicht nur beschreiben.
- **Am Ende jedes Schritts eine einzige ZIP liefern** (`THE-BLOCK-Vxx.zip`), keine einzelnen Dateien. Darin: `CLAUDE.md`, die fertige Spieldatei `THE_BLOCK_Vxx.html` und der Projektordner `theblock/`.
- Keine echten Personen (keine echten Rapper), keine echten Marken- oder Teamlogos. Caps tragen eigene Schriftzüge: KINGS, DOGS, BOMB, CREW.

**Ohne Team-Abo: so bleibt der Code synchron**
- **Zwei Arbeitsweisen laufen parallel:** Hier wird in `src/` (Module) gearbeitet und mit `node build.mjs` gebaut. Der Kollege hat bisher direkt die fertige HTML-Datei bearbeitet (seine Doku: `docs/aenderungen-kollege-v5.md`). Beides geht, so wird zusammengeführt:
  1. `python3 tools/split.py seine.html ordner/` zerlegt seine HTML wieder in Module (schneidet an den ersten Zeilen der Module, Musik landet als `musik.mp3`).
  2. Pro Datei: `git merge-file -p src/X.js docs/basis/X.js ordner/X.js > neu/X.js` (Basis = `docs/basis/`, der zuletzt gemeinsam veröffentlichte Stand).
  3. Nach dem Zusammenführen `docs/basis/` mit dem neuen `src/` überschreiben.
  - Wichtig für den Kollegen: die **erste Zeile jedes Moduls nicht ändern** (Kommentar wie `/* Start und Hauptschleife */`), sonst findet `split.py` die Grenze nicht. Neue Daten (Bilder, Musik) nicht in den Code kleben, sondern als Datei schicken; `build.mjs` bettet sie ein.
- **Gemeinsame Versionszählung:** V1–V5 vom Kollegen, **V6** (07.11.) = V5 + Figuren-Designer + hängende Hose + Gangschaltung mit Lenkrad und Schaltknüppel (Abschnitt 7b). **V7** kam vom Kollegen, noch auf V5 aufgebaut (Tonträger-Währung, Tonnen treten, Bäche mit Schanzen, Schatten, Beutel-Symbole; siehe `docs/aenderungen-kollege-v7.md`). **V8** (07.11.) = V6 + V7, Zusammenführung ohne Konflikte, alle Tests grün. **V9** (07.11.) = V8 + Speichern reißt die Seite ab (Reste am Leimrand) + Pfandflaschen werden geworfen. **V10** (07.11.) = V9 + neues Modul `62-street.js` (Abschnitt 7d). **V11** (07.11.) = V10 + echte Waffen mit Bildern (Abschnitt 7e). **V12** (07.11.) = V11 + Viertel und Schichten, organischere Stadt (Abschnitt 7f, neues Modul `15-viertel.js`). **V13** (07.11.) = V12 + Taxi (Abschnitt 7g, Modul `64-taxi.js`). **V14** (07.11.) = V13 + Nebenjobs (Abschnitt 7h, Modul `66-jobs.js`). **V15** (07.11.) = V14 + große Heists (Abschnitt 7i, Modul `67-heist.js`). **V16** (07.11.) = V15 + Stadt organischer (Abschnitt 7f, Stadtversion 3). **V17** (07.11.) = V16 + Aufstieg/Ruf, Preise, Autohändler und Garage (Abschnitt 7j, Modul `68-garage.js`). **V18** (08.11.) = V17 + die fünf Punkte aus Abschnitt 7k (Stadtbild, Oberfläche, Dev-Menü, Lagerhallen), neue Module `74-indoor.js` und `88-dev.js`. Die nächste gemeinsame Fassung heißt V19, egal wer sie macht. (Das claude.ai-Artifact zählt intern eigene Versionen; V6 = Version 11, V8 = 12, V9 = 13, V10 = 14, V11 = 15, V12 = 16, V13 = 17, V14 = 18, V15 = 19, V16 = 20, V17 = 21.) Zusammenführung V5 + Designer war konfliktfrei bis auf eine Zeile in 95-main.js. **Tastenänderung gegenüber der Doku des Kollegen:** Radio jetzt B statt R; im Auto schalten R, 1, 2, 3 (Ziffern 1–3 sind dort keine Waffenwahl mehr). **Neue Arbeit bitte auf V17 aufsetzen (dieses ZIP bzw. THE_BLOCK_V17.html)**, nicht mehr auf älteren Fassungen. Achtung: Seit V12 sieht die Stadt anders aus (Viertel), seit V16 noch einmal (Stadtversion 3). Wer Blöcke oder Koordinaten fest im Code hat, bitte prüfen. Falls doch noch etwas auf V7 entsteht: Basis für die Zusammenführung ist dann `docs/basis-kollege-v7/` statt `docs/basis/`.
- Der Quellcode liegt im ZIP, das zu dieser Datei gehört (Ordner `theblock/`). **Diese Datei gehört in den Projektordner** (`theblock/CLAUDE.md`).
- Empfehlung: ein privates GitHub-Repo anlegen, beide pushen dorthin. Ohne Repo: immer das neueste ZIP weitergeben und vor dem Arbeiten sagen, welche Datei man anfasst.
- Wer veröffentlicht, veröffentlicht `dist/the-block.html`. Ein zweiter Account kann das Original-Artifact nur aktualisieren, wenn er Bearbeitungsrechte hat; sonst entsteht ein eigenes Artifact (das ist okay für Tests).
- Beim Veröffentlichen als Artifact die Fähigkeiten mitgeben: `capabilities: {db:{}, user:{}, room:{}}` (Speichern, Nutzer-ID, Mehrspieler).

## 2b. Stand der Arbeit: was fertig ist, was geplant ist (07.11.2026, 13 Uhr) – bitte vor dem Loslegen lesen

Damit nicht zwei Leute gleichzeitig dasselbe bauen. Alles Fertige darf jeder weiterentwickeln, verbessern oder umbauen. Nur kurz Bescheid sagen und hier eintragen, wer gerade woran sitzt.

**Fertig und im Spiel (Stand V17), darf gern weiterentwickelt werden:**
- Figuren-Designer „Dein Style“ mit Selbermalen und hängender Hose (Abschnitt 7)
- Gangschaltung mit Lenkrad und Schaltknüppel, Nitro nur in manchen Autos (7b)
- Speichern als abgerissene Seite, Pfandflaschen werfen (7c)
- Straße: Ware, Ticken, Rausch/Absturz, Drehen-Minispiel, Rauch-Angriff, Verstecke mit Penner-Tipps, Immobilien und Labore, Überfälle auf kleine Läden (7d)
- Echte Waffen mit Bildern, darunter die Kalaschnikow (7e)
- Stadtteile/Viertel mit Schichten (arm, einfach, wohlhabend, reich), organischere Straßen (versetzte Kreuzungen in beide Richtungen, Flussufer), Wirkung auf Immobilien, Polizei, Verkehr, Passanten, Ware und Gangs (7f)
- Taxi anhalten und mitfahren: winken, einsteigen, Ziel wählen, Fahrt mit Vorspulen, bezahlen (7g)
- Nebenjobs: selbst Taxi fahren (J im Taxi), Kurier vom Kiosk (7h)
- Große Heists beim Hehler: Juwelier, Geldtransporter, Bank (7i)
- Aufstieg: Ruf aus kleinen Jobs schaltet die Heists frei, Preise neu gestaffelt, Autohändler mit Garage (7j)

**Fertig, aber noch mit Platzhaltern:** Wirkungen und Preise der Ware, Waffenwerte, Teilenamen im Designer, Sprüche der Penner, Namen der Immobilien, Beute und Preise der Heists, Ruf-Werte und -Schwellen, Autopreise, **Namen und Zuschnitt der Viertel** (Arbeitstitel wie Chinatown, Villenviertel, Kiez; Zahlen der Schichten in `KLASSE`). Wird über die Tabelle oder nach Wunsch des Projektinhabers angepasst.

**Noch nicht gemacht, geplant hier (Projektinhaber + Claude), in dieser Reihenfolge:**
1. Nichts Großes angefangen. Ideen in der Warteschlange: weitere Heists (z. B. Kasino in Chinatown, Hafen-Lager), weitere kleine Jobs nach Wunsch (z. B. Bus fahren, Abschleppen), Ware und Wirkungen feiner abstimmen, Coolness-Faktor (offen: wodurch wird man cool), Frau im Figuren-Baukasten (wartet auf Freigabe der fal-Kosten).

**Noch nicht gemacht, frei für den Kollegen:** seine drei Inseln mit Zug und Flughafen, Wirkung für den Schlüssel der Stadt, Touch-Knöpfe für Sprint und Markierung, gleichmäßigere Kiosk-Verteilung, eigene Ideen.

Wer etwas aus einer der Listen übernimmt, trägt es hier um, auch aus der geplanten Liste oben.

## 3. Projektaufbau

```
theblock/
  build.mjs          baut dist/the-block.html (Artifact) und dist/test.html (für lokale Tests)
  src/               Spielcode, wird in dieser Reihenfolge zusammengefügt:
    00-core.js       Helfer, GANGS (Crews), Input
    10-level.js      Level-Klasse, Stadtgenerator genCity, Blöcke, Fahrspuren, Level-Code (BLOCK1.)
    15-viertel.js    Viertel: Arten (VK), Kerne der Beton City (CITY_DIST), Schichten (KLASSE, SCHICHT), Abfrage Viertel.at(x,y)
    20-art.js        Bodenkacheln (Karopapier, Schraffur), Chunks-Cache, Ladenfelder, Doodles, Autos
    25-fig.js        Figuren: gezeichnete Papierfiguren UND generierte Bildfiguren (FIGIMG)
    26-kit.js        Figuren-Baukasten (KIT): Teile zusammensetzen, einfärben, Selbermalen; Designer-Oberfläche (KitUI)
    30-audio.js      synthetischer Sound, Radiosender
    40-world.js      Autos, Fahrphysik, Figuren, Waffen, Schüsse, Explosionen, Sprüche (LINES), Effekte
    50-ai.js         Verkehr, Fußgänger-KI, Feindschaft (hostile), Polizei, Bevölkerung (populate)
    52-scenes.js     Szenen: Prügelei, Handtaschenraub, Unfall, Deal
    58-net.js        Mehrspieler (Net)
    60-game.js       Game: Steuerung, Läden, Reviere, Revierkämpfe, Fahndung, Speichern
    66-jobs.js       Nebenjobs (Jobs): Taxi-Job, Kurier
    68-garage.js     Aufstieg (Ruf, RUF_FOR) und Autohändler mit Garage (Garage, AUTOS)
    67-heist.js      Große Heists (Heist, HEIST): Juwelier, Geldtransporter, Bank; laufen über die Auftrags-Maschine M aus 65-missions.js
    64-taxi.js       Taxi: winken, Abholen, Ziel wählen, Fahrt auf kürzestem Weg (Fahrspur-Graph rückwärts vom Ziel), Vorspulen, bezahlen
    62-street.js     Straße (Street, Roll): Ware, Rausch/Absturz, Ticken, Drehen-Minispiel, Rauch-Angriff, Verstecke, Immobilien, Überfälle
    65-missions.js   Telefon-Aufträge (TPL, VOICE)
    70-render.js     Kamera, Zeichnen der Welt, Häuser, Figuren, Namen
    74-indoor.js     Lagerhallen von innen: Seitenansicht, Springen, Wachen, Beute (V18)
    80-ui.js         Store (Speicher), HUD, Karte, Menüs, Lobby, Titel-Wand, Porträts
    85-spray.js      Tags, Blackbook, Sprüh-Duell, Style-Editor
    88-dev.js        Dev-Menü (Deathmode): Cheats, Sprüche, Farben, Welt (V18)
    90-editor.js     Level-Editor
    95-main.js       Hauptschleife, Start, Musik (Mus, liest MUS_B64 per atob – nie per fetch, das blockiert die Artifact-Seite)
    template.html    HTML-Gerüst und CSS
  art/
    weap/*.webp      Waffenbilder (fal, Buntstift), werden als WEAP_SRC eingebettet; weap/src/a-d.webp die 2×2-Originalblätter
    roll/roll1-3.webp    Bilder fürs Drehen-Minispiel (eklige Hände, fal), werden als ROLL_SRC eingebettet
    music/quintulpe.mp3  Titelmusik (90 BPM, Loop 10,688–34,688 s), wird als MUS_B64 eingebettet
    figs/*.webp      fertige Figuren-Atlanten (3 Zellen: vorn, hinten, Seite; je 150×240 px), werden eingebettet
    gen/             generierte Originalblätter
    kit/src, kit/out Baukasten-Teile (Grundkörper, angezogene Teile, ausgeschnittene Ebenen)
    kit/atlas        fertige Baukasten-Atlanten (base_m1..m4, je Teil eine Datei, Gesichter je Hautton) + kit.json, werden eingebettet
    kit/parts.json   Teileliste mit Prompt-Beschreibung, kit/urls.json die fal-Links der Ergebnisse
  tools/
    sheet.py         Blatt mit 3 Ansichten auf Weiß -> freigestellter Atlas
    dress.py         Kleidungsebene = Differenz „angezogen“ minus Grundkörper
    split.py         fertige HTML zurück in die Module zerlegen (für Änderungen, die direkt in der HTML gemacht wurden)
    kitpack.py       alle Ebenen + Hauttöne in Spiel-Atlanten packen (eine gemeinsame Abbildung für alles)
    montage.py       mehrere Screenshots zu einem Übersichtsbild
    weapcut.py       2×2-Waffenblätter (art/weap/src) in einzelne freigestellte Waffenbilder schneiden
    kit.py           älterer Versuch (Teile einzeln gemalt), überholt, siehe Abschnitt 7
  test/              Playwright-Tests (*.cjs), mockroom.js (nachgebauter Room-Dienst)
  docs/              aenderungen-kollege-v5.md (seine Doku: Tag/Nacht, Objekte, Pfand, Kiosk, Bus, Tasten …), aenderungen-kollege-v7.md (aus dem Code gelesen), basis/ (V17, Basis für die nächste Zusammenführung), basis-kollege-v7/ (falls er auf V7 weiterarbeitet)
```

**Bauen und testen**
- `node build.mjs` baut alles. Figuren aus `art/figs/*.webp` werden als Daten-URL eingebettet (`FIGIMG_SRC`).
- Stadt und Viertel: `node test/city.cjs` (Übersichtskarte mit Namen, Blöcke je Viertel und Crew, Karte, Schild), `node test/viertel.cjs [art]` (Screenshot je Viertel), `node test/traffic.cjs [art]` (Verkehr in einem Viertel, z. B. `altstadt`).
- Tests: `node test/kit.cjs` (Designer, Selbermalen, im Spiel; `phone` als Argument für Handy), `node test/kitnet.cjs` (Look im Mehrspieler), `node test/systems.cjs`, `e2e.cjs`, `traffic.cjs`, `new.cjs`, `loop.cjs`, `flicker.cjs`, `editor.cjs`, `police.cjs`. Sie öffnen `dist/test.html` per `file://`.
- Mehrspieler-Tests brauchen einen lokalen Server: `cd dist && python3 -m http.server 8765`, dann `node test/mp.cjs` (zwei Fenster, Host und Gast) und `node test/mpsmooth.cjs` (Ruckeln bei 120 ms Laufzeit und Schwankung).
- In Tests vor `#bPlay` setzen: `__TB.Style.hasProfile=true` (sonst öffnet erst der Style-Editor).
- Debug-Handles im Browser: `window.__TB` (Game, World, Render, UI, Style, Tag …), `__Net`, `__figs`, `fireWeaponExport`.
- Schriften (Permanent Marker, Sedgwick Ave Display, Caveat, Patrick Hand) kommen von Google Fonts; in abgeschotteten Testumgebungen fehlen sie, dann sehen Screenshots nach Serifenschrift aus. Im echten Browser stimmt es.

## 4. Spielwelt (vorläufige Namen, warten auf die Tabelle)

- Crews: Uptown Kings (blau, Boss MC Beton, Tag KINGS), Yard Dogs (grün, DJ Moos, DOGS), Hafen Bombers (orange, Lady Fatcap, BOMB), eigene Crew (violett, CREW).
- Polizei: „Die Bullen“, Höchststufe Räumpanzer. Tod = GECROSST, Festnahme = EINGEBUCHTET.
- Stadt: Beton City, 400 × 400 Kacheln, deterministisch (`genCity(7,'Beton City')`), seit V12 in 11 Vierteln; seit V16 (Stadtversion 3) 217 Blöcke (Kings 15 in Uptown, Dogs 22 im Yard, Bombers 24 im Hafen, 156 Niemandsland; Anteil je Viertel über `gp` in `VK`). Start im Kiez.
- Läden: Hehler (Waffen, Heists), Autohändler (seit V17, Innenstadt und Hafen), Lackierer, Schrottpresse, Mixtape-Laden (Speichern), Klinik, Wache, Bastler (Autobombe). Sie sind als gezeichnete Felder auf den Boden gemalt.
- Radio: Boom Bap FM, Rave 94, Yard Riddim, Electro 83.
- Mechaniken: Autos klauen, Drift und Turbo, Telefon-Aufträge, Respekt, Fahndung, Revierkämpfe in Wellen, Tag-Duell zum Erobern, freies Sprühen, Schwimmen (45 s gefahrlos), Waffen- und Munitionsdrops, Szenen, Breakdance-Kreise, Level-Editor mit Galerie.

## 5. Stand der Entscheidungen (Chronik in Kurzform)

- Look: Gekritzel auf Karopapier („der Block“), 90er HipHop und B-Boy, keine Schul-Ästhetik.
- Stil-Wünsche (06.11.): Menüs als skizzenhafte Buttons, Notizzettel mit Klebeband und Textmarker, Titel als gezeichnete Graffiti-Wand, Läden als gesketchte Felder, Karos stärker sichtbar, knallbunte 90er-Farben. Umgesetzt.
- Gameplay (06.11.): Polizei rückt verzögert aus (16/12/9/7 s je Stufe, Sirene wird lauter, Flucht vom Tatort möglich); Gangmitglieder hauen ab, wenn Bullen kommen; höchstens 4 greifen gleichzeitig an; weniger Polizei. Umgesetzt.
- **Figuren (06.11., wichtigste offene Baustelle):** Die gezeichneten Code-Figuren wirken „wie in Paint“. Gewünscht ist ein Look wie *Def Jam Fight for NY*, karikaturartiger 90er HipHop, leicht übertrieben, **handgemalt wie mit Holz-/Buntstiften**. Freigegeben als Richtung: „Variante A“ (reiner Buntstift-Skizzenbuch-Stil). Danach: „mehr 90er HipHop“ (Windbreaker in Color-Block, Latzhose mit einem Träger, Satin-Teamjacke, Bucket Hat, Work Boots, Goldketten, Goldzahn, Walkman, Flat-Top).
- Mehrspieler: Online per Link, bis 4 Spieler. Siehe Abschnitt 6.

## 6. Mehrspieler (src/58-net.js)

- Läuft über den Room-Dienst des Artifacts (`window.claude.use('room')`), **nur Presence, keine Events**.
- Lobby im Hauptraum (`presence.lob`), Spiel im benannten Raum `tb-<code>`.
- Gastgeber rechnet die ganze Welt. Gäste steuern ihre Figur und ihr Auto selbst und schicken Eingaben als Presence (15/s). Der Gastgeber schickt 15-mal pro Sekunde einen Schnappschuss der Umgebung aller Gäste.
- Presence ist auf 4 KiB pro Objekt begrenzt, Strings auf 1 KiB. Deshalb kompakte Kodierung (Base64-Zeichen, Figuren 15 Zeichen, Autos 17, Schüsse 15) und Budget-Kürzung nach Entfernung.
- Gäste interpolieren mit gemessener Laufzeit plus Puffer; Schüsse zeigen Gäste sofort lokal, Schaden zählt nur beim Gastgeber; der Gastgeber zielt Schüsse von Gästen auf das anvisierte Ziel (Lag-Ausgleich).
- Gleiche Crew = zusammen (einsteigen, einer fährt, einer schießt), verschiedene Crews = gegeneinander (crossen +500, Autos abnehmen, Blöcke erobern).
- Grenzen: Telefon-Aufträge und Überfälle nur beim Gastgeber, kein Speichern, Gastgeber muss offen bleiben (Hintergrund-Takt über einen Worker).
- Erster echter Test zeigte Rubberbanding; danach überarbeitet (Version 7 des Artifacts). Noch einmal auf echten Geräten prüfen.

## 7. Figuren mit dem Bildgenerator (fal)

**Werkzeug:** fal-MCP, Modell `google/nano-banana-2.1` (Text zu Bild) und `google/nano-banana-2.1/edit` (Bild bearbeiten, mit Referenzbildern). Bezahlt vom fal-Konto des Projektinhabers. Kosten vorher ansagen, keine bezahlten Jobs ohne Auftrag.

**Wichtig für Claude:** Die Arbeitsumgebung kann fal-Bilder per curl meist nicht laden (Proxy). Mit dem fal-Werkzeug `inspect_images` kannst du die Bilder **selbst ansehen**, und es legt 768-px-Vorschauen als `.webp` lokal ab (unter dem Tool-Results-Ordner der Sitzung). Diese Vorschauen reichen für die Spielfiguren. Prüfe jedes Bild selbst, bevor du es zeigst (Kopfrichtung in der Seitenansicht, Kleidungsschichten vorn und hinten gleich, drei sauber getrennte Ansichten).

**Stilreferenz** (Links können ablaufen, dann neu erzeugen):
- Variante A (freigegebener Stil): https://v3b.fal.media/files/b/0ab16c26/oTaXi6SsK998uFzhjyXqH_5d4f89Xj.png
- Grundkörper Mann: https://v3b.fal.media/files/b/0ab16c6e/oMTbj9o3AdzpdUeTbWm7f_yEeGHrou.png

**Bewährte Prompt-Bausteine**
- Stil: „hand-drawn colored-pencil sketchbook style, visible colored pencil strokes and hatching, paper texture showing through, slightly wobbly dark pencil outlines, loose sketch lines, loud saturated 90s colors, strongly exaggerated caricature proportions (huge head, big jaw, broad shoulders, huge baggy pants, giant shoes)“
- Blatt: „character turnaround sheet: three full-body views side by side in one row: left front view, middle side view facing right in clean profile, right back view; same height, feet on the same baseline, generous white space between; plain white paper background, no labels, no text except cap lettering, no brand logos, not resembling any real person“
- Seitenansicht verdreht sich gern; Kleidungsschichten sind gern vorn und hinten verschieden. Gezielt nachbessern mit `/edit` („Fix this sheet, keep everything else exactly the same …“).

**Musterfiguren im Spiel (Atlanten in art/figs):** `crew_a` (eigene Figur), `kings_a` (Kings-Mitglied), `boss_kings` (MC Beton). Zuordnung in `applyFigImgs()` in 25-fig.js; die eigene Figur bekommt `Style.look.img='crew_a'`. Bildfiguren haben die Arme eingezeichnet; die Waffe wird mit einer kleinen Faust dazugemalt.

**Baukasten für den Figuren- und Klamotten-Designer (in Arbeit)**
- Ziel (vom Nutzer gewünscht): im Spiel ein Figuren-Designer (Körper, Hautton, Kopf/Frisur, Gesichtsausdruck, Bart) und ein Klamotten-Designer (Jacken, Oberteile, Hosen, Schuhe, Kopfbedeckung, Ketten, Accessoires) mit frei wählbaren Farben.
- Erster Versuch (Teile einzeln malen, auf Ankerlinien legen, `tools/kit.py`) **verworfen**: Die Kleidung lag nur über der Figur, der Kragen war leer.
- **Funktionierende Methode** (`tools/dress.py`): Jedes Teil wird mit `/edit` direkt auf dem Grundkörper-Blatt „angezogen“ („Dress this exact figure in …, change NOTHING else, same layout pixel for pixel“). Das Modell hält Pose und Lage sehr gut. Dann ist die Kleidungsebene die Differenz zum Grundkörper; Hals, Hände usw. bleiben Körper. Kleidung in hellgrau erzeugen, im Spiel per Multiplizieren einfärben. Weiße Unterwäsche des Grundkörpers wird gesondert aufgefüllt, damit helle Teile keine Löcher bekommen. Ergebnis: `test/kit-angezogen.png`.
- Ebenen-Reihenfolge: Grundkörper → Schuhe → Hose → Oberteil → Jacke → Kette → Kopf/Gesicht → Bart → Kopfbedeckung → Accessoire.
- Hauttöne: Grundkörper per `/edit` nur im Hautton ändern lassen (Geometrie bleibt gleich).
- **Stand 07.11.:** Mann fertig: 41 Teile (12 Frisuren, 3 Gesichter, 4 Bärte, 4 Jacken, 3 Oberteile, 3 Hosen, 3 Schuhe, 4 Kopfbedeckungen, 2 Ketten, Kippe/Joint/Pfeife) und 4 Hauttöne (`skin_m2..m4` = hell, oliv, sehr dunkel; `m1` = Original). Im Spiel als Designer „Dein Style“ (Notizzettel): Reiter je Kategorie mit Vorschaubildern, freie Farben, „Würfeln“, **„Selber malen“** mit Buntstift je Ansicht (vorn, hinten, Seite; Radierer, Rückgängig, „Vorn nach hinten“). Die Zeichnung liegt als eigene Ebene über allem (`look.kit.draw`, WebP-Daten-URL, wird im Profil gespeichert).
- Ablauf für neue Teile: Prompt in `parts.json` → `/edit` auf den Grundkörper (Vorlage siehe Prompts in den Jobs: „Change NOTHING else … pixel for pixel“, Kleidung/Haare in neutralem Hellgrau) → `inspect_images` → Vorschau nach `art/kit/src/dress_<id>.webp` → `python3 -c "from dress import layer…"` bzw. Schleife wie in kitpack-Vorlauf (`garment=True` nur für top/jacket/pants) → `python3 tools/kitpack.py` → `node build.mjs`.
- Gesichter enthalten Haut; `kitpack.py` färbt sie je Hautton um (Verhältnis neuer/alter Grundkörper).
- Mehrspieler: Teile und Farben werden übertragen (`myLook`/`cleanLook`, geprüft in `KIT.clean`), **die selbst gemalte Ebene noch nicht** (Presence zu klein). Idee: Zeichnung in der gemeinsamen Datenbank ablegen und per Spieler-ID nachladen.
- Teilenamen im Designer (KITNAME in 26-kit.js) sind vorläufig und können über die Tabelle ersetzt werden.
- **Hängende Hose (07.11., Wunsch des Nutzers):** Regler „Wie tief hängt die Hose“ im Reiter Hose (`look.kit.sag` 0–1, höchstens `KITSAG`=34 px von 240). Der Bund rutscht runter, die Beine stauchen sich über den Schuhen, die weißen Shorts des Grundkörpers wirken als Boxershorts. `kitpack.py` legt dafür je Hose `<id>_fill` (Löcher gefüllt) und `<id>_hole` (Arme/Hände davor) an. **Nächste Idee des Nutzers:** „Coolness-Faktor“ – je cooler, desto tiefer hängt die Hose; der Regler gibt die Höchsttiefe vor. Wie man cool wird, ist noch offen (fragen).
- **Offen:** Frau (Grundkörper + Frisuren-Liste unten), Passanten/Bullen/Crews auf den Baukasten umstellen, Selbermalen auch für Autos (Tuning).

Vorgeschlagene Teileliste (etwa 80–100 Bilder): Grundkörper Mann und Frau je 4 Hauttöne; Frisuren aus vielen Kulturen, **nicht nur afroamerikanische** (ausdrücklicher Wunsch des Nutzers), Vorschlag zur Abstimmung: Mann: Flat-Top, Fade, Cornrows, Dreadlocks, Afro, Glatze, Undercut mit Seitenscheitel, Vokuhila/Mullet, gegelte Tolle, lange Haare mit Stirnband, Mittelscheitel-Curtains, Iro, Dutt/Topknot; Frau: Box Braids, Afro Puffs, Finger Waves, hoher Zopf, Space Buns, glatte 90er-Haare mit Mittelscheitel, Locken-Dauerwelle, Bob, Pixie, Undercut, Kopftuch/Hijab als Option. Gesichtsausdrücke: Grinsen, harter Blick, Goldzahn-Grinsen; Jacken: Windbreaker, Puffer, Satin-Teamjacke, Lederjacke; Oberteile: Hoodie, Basketball-Trikot, Oversize-Shirt; Hosen: Baggy Jeans, Latzhose, Trainingshose; Schuhe: Work Boots, High-Tops, Shell-Toe-Sneaker; Kopfbedeckung: Cap vorwärts/rückwärts, Bucket Hat, Mütze; Ketten: Kordel, Medaillon; Accessoires (eigene Kategorie, Wunsch des Nutzers): Kippe, Joint, Pfeife; Bärte (eigene Kategorie): Goatee, Vollbart, Schnauzer, Kinnbart.

## 7b. Autofahren mit Gängen (07.11., Wunsch des Nutzers, V6)

- Eigenes Auto hat 4 Stufen: **R** rückwärts, **1** langsam (42 % Spitze), **2** mittel (70 %), **3** schnell (100 %, zieht aus dem Stand schwächer). Tabelle `GEARS` in 40-world.js. W gibt Gas (im R-Gang rückwärts), S bremst nur (kein Rückwärts mehr über S). Nach dem Runterschalten bremst der Motor auf die Ganggrenze herunter.
- Tasten im Auto: R, 1, 2, 3 schalten (Ziffern 1–3 wählen im Auto keine Waffe). **Radio ist deshalb von R auf B umgezogen.**
- Rechts am Rand gezeichnete Armaturen (`Dash` in 80-ui.js, Canvas `#hDrive`): Lenkrad dreht mit der Lenkung, Schaltknüppel fährt durch die H-Kulisse (1 oben links, 2 unten links, 3 oben rechts, R unten rechts, über die Leerlaufgasse). Antippen der Kulisse schaltet (Handy). Am Handy schaltet der Stick außerdem selbst auf R, wenn man im Stand nach hinten zieht.
- **Nitro nur in manchen Autos** (`nitro:true`): Turbo GT, Kings Coupé, Bomber Buggy, Crew-Schlitten. Andere Autos zeigen keinen Nitro-Balken. Idee: Nitro später beim Tuner nachrüsten.
- Test: `node test/gears.cjs` (Spitze je Gang, Rückwärts, Bremse, Nitro, Antippen).

## 7c. Speichern und Flaschen (07.11., Wünsche des Nutzers, V9)

- **Speichern = Seite abreißen:** Im Mixtape-Laden „Aufnehmen“ reißt die aktuelle Seite (Bild der Stadt) mit Zackenkante ab und fällt weg, mit Reißgeräusch (`Tear.rip` in 80-ui.js, Canvas `#tearPage`, Ton `rip`). Oben am Bildschirm sitzt immer der Leimrand des Blocks (`#hStubs`); mit jedem Speichern bleibt ein Seitenrest mehr stehen (`Game.tears`, wird im Spielstand gespeichert, sichtbar bis 24). Automatisches Speichern (Aufträge, Blöcke) reißt nichts ab.
- **Pfandflaschen werfen** statt zuschlagen: `WEAPONS.flasche` ist jetzt `thrown:'flasche'` (26 Schaden, Reichweite `reach` 6,5). Die Flasche fliegt im Bogen mit Schatten und dreht sich, zerschellt beim ersten Aufprall (Boden, Wand, Figur, Auto) mit Scherben, Klirren (`glass`) und Glasresten auf dem Boden (Markierung `glass` in 20-art.js); im Wasser nur ein Platscher. Während des Wurfs ist die Hand kurz leer (`p.throwT`). Im Mehrspieler als Typ 2 übertragen.
- Tests: `node test/tear.cjs`, `node test/bottle.cjs`.

## 7d. Straße (07.11., Wünsche des Nutzers, V10, Modul 62-street.js)

- **Ware** (`WARE`): Namen vom Nutzer: Snief Snaf („bissle Snief Snaf“), Porkos („auf Porkos sein“), Sirup („Sirup ziehen“), Engelskruste, Ziegel, Riegel, Frischer Fisch, Staub, Bröcken, Funky Funghi. **Wirkungen, Preise und Farben sind Platzhalter** (spd Tempo, stam Puste, dmgIn erlittener Schaden, punch Nahkampf, regen Leben/s, fx Bildfilter, trip Farbrausch). Nach dem Rausch kommt meist ein **Absturz** (Debuff).
- Einkauf: beim Hehler unter „(Ware)“. Labore produzieren selbst. Anzeige links unter dem Pfand (`#hWare`): Ware mit Anzahl (anklicken = konsumieren), Drehzeug/Kippen/Joints, laufende Wirkungen mit Sekunden.
- **Ticken:** E bei einem Passanten, wenn man Ware dabei hat. Kunde nimmt 1–3 Stück zu schwankenden Straßenpreisen, 25 % wollen nicht. Sehen Bullen zu, gibt es Fahndung.
- **Drehen** (`Roll`): Tabak und Blättchen am Kiosk (5× Drehzeug), dann K drücken. Kippe oder Joint mit einer Ware. Minispiel in drei Schritten auf gezeichneten eklig-Händen (art/roll): Krümel verteilen (Maus/Finger), Rollen im Takt (A/D), Ablecken im grünen Feld (Leertaste/E/Klick). Ergibt Qualität, die Züge und Stärke bestimmt. Kiosk-Kippen geben zusätzlich 5 fertige Kippen.
- **Rauch-Angriff:** K halten = ziehen (Glut, man wird langsamer), loslassen = Rauchkegel ausatmen. Schaden und Reichweite je nach Aufladung, Joints stärker, Leute husten. Voll aufgeladen gibt es eine Rauchwolke rundum (Smokebomb). Wolken brechen Blickkontakt (`los`), im Rauch sehen die Bullen dich nicht (`copSees`). Touch-Knopf „Rauch“.
- **Pfand seltener und versteckter** (`Street.thinPfand`, etwa ein Viertel, vor allem in Hinterhöfen und im Grünen). **Penner:** 3 Flaschen gegen einen **Tipp** zum nächsten Versteck (Karte, Radar, Ping). Erst wenn alle bekannt sind, gibt er wieder Geld/Waffen.
- **Verstecke:** 18 Stück in Hinterhof-Ecken und unter Bäumen. Kleines Kreuz sichtbar, wenn man nah dran ist, mit Tipp rot markiert. Inhalt: Geld, Ware, Waffe oder Drehzeug.
- **Immobilien** (`IMMO`): 24 Schilder „ZU VERKAUFEN“ an Hauswänden: Wohnung, Imbiss, Waschsalon (Miete pro Spielstunde, Auszahlung alle 4 Stunden), Labor (kocht eine bestimmte Ware, bis 12 auf Lager). Kaufen, verkaufen (60 %), auf Karte und Radar als Häuschen.
- **Überfälle:** mit Waffe in der Hand am Kiosk oder an fremdem Imbiss/Waschsalon „Überfallen“: 7 Sekunden in der Nähe bleiben, Kasse leer, Fahndung. Danach 5 Minuten Ruhe dort. Nur beim Gastgeber.
- Alles wird im Spielstand gespeichert (`street`). Tests: `node test/street.cjs`.
- **Noch offen aus der Liste des Nutzers:** Taxi anhalten, Nebenjobs, große Heists, Buffs feiner abstimmen.

## 7e. Echte Waffen mit Bildern (07.11., Wunsch des Nutzers, V11)

- 16 Waffenbilder im Buntstift-Stil (fal, 4 Blätter à 2×2, an echte Waffen angelehnt, ohne Herstellernamen), zerschnitten mit `tools/weapcut.py` nach `art/weap/<waffe>.webp`, eingebettet als `WEAP_SRC`.
- Neu in `WEAPONS` (40-world.js): **Revolver**, **Kalaschnikow** (Wunsch des Nutzers), **Scharfschützengewehr**, **Abgesägte**, dazu Nahkampf **Baseballschläger** (stößt weg), **Messer**, **Schlagring**, **Machete**. Umbenannt (keine Markennamen): Maschinenpistole, Raketenwerfer, Flammenwerfer, Elektroschocker. Werte sind Platzhalter.
- `WEAPON_ORDER`: neue Waffen nur **hinten angehängt**, damit die Nummern im Mehrspieler gleich bleiben. Bitte nichts umsortieren.
- Bilder überall: in der Hand der Figuren (`drawWeapon` in 25-fig.js, Länge je Waffe in `WEAPLEN`; ohne Bild der alte Strich), im Waffenrad (jetzt 10 Plätze), in der Waffenanzeige unten rechts, beim Hehler (Liste mit Bild, Nahkampfwaffen zum Kaufen).
- Gangs tragen die neuen Waffen (`spawnGang` in 50-ai.js), man sieht also, wer was hat.
- Test: `node test/weap.cjs`.

## 7f. Viertel und Schichten (07.11., Wunsch des Nutzers, V12, Modul 15-viertel.js)

- **Wunsch:** organische Stadt mit Stadtteilen wie Chinatown, dazu Schichten (arm bis reich), passend zu den Gangvierteln, damit auch Immobilien spannender werden.
- **Viertel (Arbeitstitel, warten auf Namen vom Nutzer):** Villenviertel (reich), Uptown (wohlhabend, Kings), Innenstadt (wohlhabend), Yard (einfach, Dogs), Chinatown, Altstadt, Kiez (einfach), Plattenbau, Plattenbau Süd, Hafen (Bombers), Industriegebiet (arm). Lage über Kerne in `CITY_DIST`, Grenzen per Rauschen krumm, der Fluss trennt Nord und Süd.
- **Organischer:** In Altstadt, Chinatown und Kiez knicken Straßen ab (versetzte Kreuzungen, `jog`): Längsstraßen seitlich (`off`), seit V16 auch Querstraßen nach oben/unten (`offY`, nur wo die Längsstraßen dort gerade sind, Blöcke bleiben mindestens 12 Felder). Der Fluss hat seit V16 geschwungene Ufer mit Wiese, Sandstreifen und Bäumen (Brücken bleiben frei). große Blöcke bekommen schmale Nebenstraßen (`gasse`, 3 Felder breit). Villen, Innenstadt, Hafen, Industrie legen Blöcke zusammen (`merge`), die Straße endet dann an einer Einmündung. Verkehr läuft weiter (`traffic.cjs altstadt`/`china`: nichts hängt fest).
- **Neue Bebauung** (in `genCity`): `villa` (Grundstück mit Zaun, Hecke, Pool, Einfahrt, Sportwagen), `tower` (Glas-Hochhaus mit Vorplatz), `platte` (lange Riegel mit Durchgang, Wiese, Parkplatz), `works` (Halle, Schornstein, Zaun, Container), `dense` (viele kleine Häuser). Neue Hausstile 8 Chinatown (rote Ziegel, Lampions), 9 Villa, 10 Plattenbau, 11 Glas (Dächer in `roofStyle` 20-art.js, Wände in `Render.WALLC`/`wall`).
- **Look je Viertel:** Gehweg (`pave` in 20-art.js: rote Platten, Kopfsteinpflaster, Granit, Risse, Ölflecken, gemähter Rasen), Stadtmöbel (`makeProps`: Lampions und Garküchen in Chinatown, Neon im Kiez, Sperrmüll an der Platte, kaum Müll bei den Villen), Doodles und Tags (viel an der Platte, kaum bei den Reichen).
- **Anzeige:** Straßenschild oben beim Betreten (`Hud.dist`, `#hDist`, Punkte für die Schicht), Viertel in der Blockanzeige unten links, Karte leicht eingefärbt mit großen Viertelnamen (Knopf „Viertel“).
- **Wirkung der Schicht** (`KLASSE`): Immobilien kosten 0,5× bis 2,6×, Miete 0,68× bis 2,2× (arm bringt im Verhältnis mehr), Wiederverkauf 50 % bis 80 %. Labore gibt es nur in armen und einfachen Vierteln, die **Villa** nur bei den Reichen. Block-Einnahmen je Block 40/60/85/120 alle 30 s. Bullen rücken bei den Reichen schneller aus (0,6× Zeit), in armen Vierteln später (1,5×), mehr Streifenwagen bei den Reichen. Ware bringt bei den Reichen mehr (bis 1,7×), dort lehnen aber mehr ab. Überfall-Beute 0,6× bis 2,2×. Passanten-Mix und Autos je Viertel (Anzüge und Sportwagen bei den Reichen, Lkw am Hafen, Mopeds in Chinatown). Pfand liegt vor allem in armen Vierteln.
- **Gang-Balance:** Kings (reich): wenige, wertvolle Blöcke, bessere Waffen, mehr Polizei. Bombers (arm): viele billige Blöcke, mehr Leute an den Ecken, Labore in der Nähe. Dogs dazwischen.
- **Speicherstand:** `city:CITY_V` (=3 seit V16). Alte Stände behalten Geld und Sachen, Blöcke, Telefone, Verstecke und Immobilien fangen neu an (Meldung im Spiel).
- **Level-Code:** Viertel reisen als `z` im Level-Code mit (`L.dz`, mit den Versätzen `o` und `oy`). Selbst gebaute Level haben keine Viertel (alles normal).
- Tests: `node test/stadt.cjs` (herausgezoomt: Altstadt, Kiez, Fluss).
- **Offen:** Namen der Viertel und Schichten vom Nutzer, Chinatown-Tor über der Straße, Viertel im Level-Editor malen.

## 7g. Taxi anhalten und mitfahren (07.11., Wunsch des Nutzers, V13, Modul 64-taxi.js)

- **Winken:** Taste **J** (überall zu Fuß) oder **E/Aktion am Straßenrand**, wenn sonst nichts zu tun ist (so geht es auch am Handy). Das nächste freie Taxi aus dem Verkehr (bis 40 Felder) kommt, sonst fährt eines außerhalb des Bildes los. Ab 2 Sternen Fahndung hält keiner.
- **Abholen:** Das Taxi fährt den kürzesten Weg zur nächsten Fahrspur beim Spieler und hält. Schild oben (`#hTaxi`, gelb mit Karomuster) zeigt den Stand. Es wartet 30 s und fährt weiter, wenn man weggeht.
- **Einsteigen:** E am wartenden Taxi (nicht klauen). Man sitzt hinten (`Game.seat='pass'`), kann schießen.
- **Ziel:** Zettel „Wohin?“ mit Preisen: eigene Markierung, nächster Mixtape-Laden/Hehler/Klinik/Kiosk, eigene Immobilie, jedes Viertel (mit Schicht). Oder „Auf der Karte zeigen“: Karte öffnet, Ziel anklicken, Karte schließen.
- **Fahrt:** Kürzester Weg über die Fahrspuren (`Taxi.route`: Dijkstra rückwärts vom Ziel, `Taxi.ext` nimmt immer die Abzweigung mit der kleinsten Reststrecke). Bremst rechtzeitig vor Kurven. **Umschalt halten** (Handy: aufs Schild tippen) spult dreifach vor. Hängt das Taxi 18 s ohne Fortschritt, nimmt es eine Abkürzung (setzt näher ans Ziel).
- **Bezahlen:** Preis 25 + 3,2 je Feld Luftlinie (mindestens 30), am Ziel ganz. Wer unterwegs aussteigt (E), zahlt den gefahrenen Anteil. Ankunft mit Banner.
- Nur beim Gastgeber/allein (nicht für Gäste im Mehrspieler).
- Tests: `node test/taxi.cjs` (winken bis bezahlen, Screenshots), `node test/taxiroute.cjs` (Strecke zu jedem Viertel, alle kommen an).
- Auch neu: In der Hilfe stehen jetzt die Gänge (R/1/2/3), Radio auf B, Taxi (J) und Drehen/Rauch (K).

## 7h. Nebenjobs (07.11., Wunsch des Nutzers, V14, Modul 66-jobs.js)

- **Taxi-Job:** In einem Taxi am Steuer **J** drücken (Handy: aufs gelbe Schild oben tippen). Ein Fahrgast wartet 20–55 Felder entfernt am Straßenrand und ruft „Taxi!“, Pfeil und Radar zeigen hin. Daneben halten (langsam), er steigt ein. Ziel liegt meist in einem anderen Viertel, mit Zeitlimit und Fahrpreis. Am Ziel anhalten: Fahrpreis plus Trinkgeld (je schneller, desto mehr; in reichen Vierteln mehr; kein Trinkgeld, wenn das Taxi unterwegs viel Schaden nimmt). Zu langsam (Limit + 20 s): Fahrgast steigt aus. Wartet keiner länger als 60 s. Danach kommt sofort der nächste Fahrgast. **J** noch mal = Feierabend, aussteigen beendet den Job auch.
- **Kurier:** Am Kiosk Knopf „Kurier-Job“. 6 Päckchen nacheinander an Haustüren (35–110 Felder), zu Fuß oder mit jedem Fahrzeug, jedes mit Zeitlimit. Lohn steigt mit jedem Päckchen, schneller gibt mehr. Zu spät = Job vorbei.
- Anzeige: Schild oben (`#hJob`, wird rot, wenn die Zeit knapp wird), Ziel über `Game.hint` (Pfeil, Ring, Radar). Werte (Preise, Zeiten) sind Platzhalter. Nur beim Gastgeber/allein.
- Test: `node test/jobs.cjs`.

## 7i. Große Heists (07.11., Wunsch des Nutzers, V15, Modul 67-heist.js)

- **Start:** beim Hehler Knopf „Großes Ding“. Zettel mit drei Heists, jeweils mit Kosten für die Ausrüstung (vorher bezahlt). Nach einem Heist ist der Ort eine Weile „zu heiß“ (Juwelier 7, Transporter 8, Bank 10 Minuten; nach einem geplatzten Heist die Hälfte).
- **Juwelier** (Villenviertel): Werkzeug im Industriegebiet holen, zum Juwelier (Schild an der Tür), 4 Vitrinen einschlagen (hinlaufen, 40 s Zeit, Alarm gibt sofort 2 Sterne, ab der zweiten Vitrine 3), Schmuck beim Hehler loswerden. Beute je Vitrine.
- **Geldtransporter** (Uptown): grauer Transporter fährt im Verkehr. Rammen oder beschießen, bis er steht (Fahrer und 2 Wachleute steigen aus und schießen), Hecktür aufsprengen (8 s daneben bleiben, Fortschrittsbalken), 3 Geldsäcke einsammeln (4 Sterne), zum Unterschlupf in einem armen Viertel. Fliegt der Transporter in die Luft, ist das Geld weg.
- **Bank** (Innenstadt): Fluchtauto mit Nitro (Turbo GT) klauen und am Hintereingang abstellen, in der Bank den Tresor knacken (22 s daneben bleiben, Alarm = 3 Sterne, 4 und dann 2 weitere Wachleute), Beute zum Fluchtauto (4 Sterne), zum Unterschlupf. Ist das Fluchtauto kaputt, geht es auch ohne.
- Mit Beute läuft man langsamer (Sack auf dem Rücken, `Heist.bag`). Die Fahndung bleibt nach dem Heist, man muss die Bullen noch abschütteln.
- Beute hängt von der Schicht ab (`KLASSE.beute`): Juwelier etwa 4 × 7000, Transporter 3 × 7000, Bank etwa 35 000 (Platzhalter). Wer stirbt oder eingebuchtet wird, verliert den Heist.
- Technik: Heists sind Aufträge der Maschine `M` mit `m.heist`; `M.win`/`M.fail` geben dann an `Heist.win`/`Heist.fail` ab. Wachleute sind Passanten im Anzug mit `mFoe` (dafür prüft `hostileTo` jetzt `mFoe` vor „Passant“). Anzahl geschaffter Heists wird gespeichert (`heist`). Nur beim Gastgeber/allein.
- Auch behoben: Der Auftragszettel oben links lag unter dem Handy, jetzt sitzt er daneben.
- Test: `node test/heist.cjs` (alle drei von Anfang bis Ende, Screenshots).

## 7j. Aufstieg, Preise, Autohändler (07.11., Wunsch des Nutzers, V17, Modul 68-garage.js)

- **Wunsch:** Man soll sich mit kleinen Jobs hocharbeiten, bevor man große Dinger drehen kann; auch Autos und Immobilien sollen ins Gefüge passen. Entscheidung des Nutzers: **Heists nach Ruf, alles andere nur über den Preis**; Autos über **Autohändler mit Garage**.
- **Ruf** (`Game.ruf`, gespeichert): Taxi-Fahrt +1, Kurier-Päckchen +1, Ticken +1 je Kunde, Überfall +2, Block erobern +2, Telefon-Auftrag +3, Heist +10 (`RUF_FOR`). Schwebende Anzeige „Ruf +n“, Leiste „Ruf“ unter den Gang-Balken (bis zur nächsten Schwelle).
- **Heists:** Juwelier ab Ruf 12, Geldtransporter ab 35 und erst nach einem geschafften Juwelier, Bank ab 70 und erst nach dem Transporter (`HEIST[k].ruf`, `Ruf.lock`). Gesperrte Zeilen im Zettel sagen, was fehlt. Banner „NEUES GROSSES DING“, wenn einer frei wird.
- **Neue Preise (Platzhalter):** Heist-Ausrüstung 1 500 / 4 000 / 8 000, Beute etwa 12 000 / 19 000 / 39 000. Taxi-Job etwas weniger Fahrpreis und Trinkgeld. Schwere Waffen teurer (MP 1 800, Schrotflinte 2 400, Abgesägte 1 600, Granate 1 500, Kalaschnikow 4 500, Flammenwerfer 4 500, Scharfschützengewehr 6 000, Raketenwerfer und Elektroschocker 9 000). Immobilien unverändert (Wohnung etwa 1 250–6 500 je nach Viertel, Villa bis 52 000).
- **Grobe Leiter:** Anfang Pfand, Gitarre, Kurier und Taxi-Job (etwa 300–450 pro Minute) → Telefon-Aufträge und Überfälle → erste Wohnung, besseres Auto, erste schwere Waffe → Juwelier (nach etwa 15–20 Minuten kleiner Dinger) → Transporter → Bank, Villa, Turbo GT, Crew-Schlitten.
- **Autohändler** (`autos`, eigenes Ladenfeld mit Autosymbol, auf Karte und Radar): je einer in der Innenstadt und im Hafen (eigener Zufall in `genCity`, der Rest der Stadt bleibt gleich; Immobilien/Verstecke ignorieren ihn, damit alte Stände passen). Zu Fuß E. Angebot (`AUTOS`): Mofa 900, Rostlaube 1 200, Kiste 2 500, Boombox Van 3 500, Nachttaxi 4 500 (damit geht der Taxi-Job ohne Klauen), Eiswagen 5 000, Dicker Schlitten 12 000, Turbo GT 25 000, Crew-Schlitten 35 000.
- **Garage** (`Game.garage`, bis 12 Autos, gespeichert): Gekaufte Autos stehen vor dem Laden, gehören dir (kein Klauen, keine Fahndung), verschwinden nicht und sind auf Radar/Karte als Kästchen in Wagenfarbe markiert. Beim Händler „Holen“ stellt das Auto wieder vor den Laden. Kaputt oder versenkt = beim Händler für 20 % des Preises reparieren und holen. Farbe vom Lackierer bleibt. In der Schrottpresse wird ein eigenes Auto verkauft (verschwindet aus der Garage). Nur beim Gastgeber/allein.
- Tests: `node test/ruf.cjs` (Sperren, Ruf aus Kurier, Händler, Kauf, kaputt, reparieren, Speichern), `node test/heist.cjs` setzt Ruf und Vorgänger für den Durchlauf.

## 7k. Stadtbild, Oberfläche, Dev-Menü und Lagerhallen (08.11., Wünsche des Nutzers, V18)

**Welt und Grafik (`20-art.js`, `70-render.js`, `10-level.js`)**
- Neonschilder werden auf den rechten Winkel gerundet (`round(q.a/(PI/2))*(PI/2)`) und hängen damit exakt gerade an der Wand.
- Tags gibt es nur noch an Hauswänden. Der Aufruf von `groundTag` auf Gehweg und Hof ist entfernt, und `doodle` zeichnet keine Schriftzüge mehr, sondern nur noch Krone, Boombox, Stern und Pfeil, dazu seltener als vorher. Die Wand-Tags in `Render.wall` bleiben unverändert.
- Dächer: der Hubschrauber-Landeplatz (`H`) ist durch eine Dachterrasse mit Kübelpflanzen ersetzt. Neu ist `roofDetail()` mit farbigem Belag je Bauart (Dachpappe, Kies, Begrünung) und Aufbauten: Solarfeld, Wassertank, Wäscheleine, Taubenschlag, Lüftung, Liegestuhl, dazu Kaminzug in Crew-Farbe oder Antenne.
  *Achtung:* Aufbauten stehen nur auf etwa jeder vierten Kachel (`det=hv%17<4`), sonst entsteht ein Tapetenmuster. `roofTex` bekommt dafür den Kachel-Hash als vierten Wert, und der Hash im Aufrufer ist gestreut (`(x*73856093)^(y*19349663)`), nicht mehr `x*7+y*13`.
- Fassaden: `Render.wall` zeichnet je Haus fest eine Markise, einen Balkon, eine Hausnummer oder einen Rollladenkasten (Hash aus x0, y0 und Stil).
- Gehweg in Grau-Braun (`rgba(128,114,98,.3)`) mit kräftigeren Plattenfugen.
- Straßenbäume: der Stadtgenerator setzt zwischen die Laternen (`along%16===side*8+4`) Bäume auf den Gehweg, aber nur wo er mindestens zwei Felder breit ist. Gezeichnet werden sie als Baumscheibe mit Erde, Gras und Steineinfassung.
- Kreuzungen bekommen einen eigenen, helleren Belag mit Schraffur und gelben Eckmarkierungen, sobald ein Straßenfeld in alle vier Richtungen Straße hat.

**Oberfläche (`00-core.js`, `80-ui.js`, `template.html`)**
- `Theme`: Farbschema je Crew. `THEME_GANG` hält für jede der vier Crews Akzent, Textmarker, Karo, Tisch und Papier; `Theme.apply(team)` schreibt sie als CSS-Variablen. Wird beim Spielstart (`Game.start`) und beim Titel gesetzt, das Dev-Menü kann einzelne Farben überschreiben (`Theme.set`, `Theme.clear`).
- Beutel neu: Reiter (Waffen, Währung, Sammlung, Stand) und eine Tabelle mit Bild, Name, Anzahl und Nutzen. Klick auf eine Waffenzeile rüstet sie aus. **`Q` schließt den Beutel wieder** (`UI.bagToggle`, zusätzlich fängt der globale Tastenhörer `Q` ab, solange `UI.bagOpen` steht).
- Karte: keine dauerhaften Beschriftungen mehr (Blocknamen, Ladennamen, Haltestellennamen, Viertelnamen sind abgeschaltet bzw. als Chip ausschaltbar). Stattdessen `MapView.pick(mx,my)` und ein Hinweisfeld unter dem Symbol, das Name und Erklärung zeigt. Die eigene Position blinkt: pulsierender Ring plus Pfeil in Crew-Farbe, dafür läuft, solange die Karte offen ist, ein `setInterval` mit 70 ms.

**Dev-Menü (`88-dev.js`)**
- Öffnet mit **F8** (oder Strg+Umschalt+D), schließt mit F8 oder Esc. Vier Reiter:
  - *Cheats*: Unverwundbar (`Dev.god`, abgefragt in `Game.hurt`), Munition endlos (`Dev.infAmmo`, in `Game.fire`), Bullen ignorieren dich (`Dev.noCops`, in `Game.copsOut`), alle Waffen, alle Sachen, heilen, Geld, Fahndung, Respekt, alle Blöcke, Zeitungen, Platten, Leben, Tempo (`Dev.speed`, wirkt in der Hauptschleife), Teleport zum Ziel oder zum nächsten Laden, Auto herzaubern.
  - *Sprüche*: alle Gruppen aus `LINES` live auflisten, ändern, löschen, ergänzen. Gilt sofort für alle Figuren, verändert aber nur die laufende Sitzung.
  - *Farben*: Farbwähler für Akzent, Textmarker, Karo, Tisch, Papier, Tusche und Warnrot, dazu die vier Crew-Vorlagen und Zurücksetzen.
  - *Welt*: Uhrzeit-Schieber und Sprungziele, Straßen und Gehwege leeren, Verkehr auffüllen, zur nächsten Lagerhalle springen.

**Lagerhallen in Seitenansicht (`74-indoor.js`)**
- Der Stadtgenerator setzt in `FILL.works` vor die Südwand der großen Halle ein Objekt `{k:'halle'}`. `Indoor.collect(L)` sammelt sie beim Laden ein (in der erzeugten Stadt sind es rund zwölf).
- Am Tor steht „E: Lagerhalle betreten". `Indoor.enter` baut aus dem Hallen-Seed einen Innenraum: Boden, zwei bis drei Regalebenen, Kisten, Fässer, Paletten, Beute (Kassetten, Platten, CDs, Pfandflaschen), zwei bis vier Wachen und einen Tresor (mit **F** knacken).
- Physik: Laufen mit A und D, Springen mit Leertaste oder W, kurzer Tipp springt niedriger, kleine Nachsicht nach der Kante, Ebenen sind von unten durchlässig. Schießen mit der Maus, Nahkampf wie draußen; Wachen schießen zurück, wenn sie in die richtige Richtung schauen.
- **Der Zustand bleibt:** gespielt wird mit `Game.player` (Leben, Jacke), `Game.inv`, `Game.wp` und `Game.money`. Die Stadtposition liegt in `Indoor.back` und wird beim Verlassen (links am Tor mit **E**) wiederhergestellt. Stirbt man drinnen, greift die normale Todeslogik der Stadt.
- Die Hauptschleife in `95-main.js` schaltet vor dem Stadtschritt um: `if(Indoor.on){Indoor.step();Indoor.draw();Hud.update();return}`. Anzeigen, die drinnen keinen Sinn ergeben (Radar, Viertelschild, Hinweise, Autoanzeigen, Handy), blendet die Regel `body.indoor` aus.

**Dev-Menü, zweiter Ausbau (08.11., V18):** das Menü hat jetzt sieben Reiter.
- *Übersicht* (Startreiter): läuft alle 400 ms mit und zeigt Bildrate (aus `Render.frameN`), Position, Feldart, Block mit Besitzer, Viertel mit Schicht, Uhrzeit, ob man drinnen ist; Leben, Jacke, Puste, Waffe mit Munition, Fahndung und Hitze, Wagen mit Tempo und Gang; Kasse in CD/LP/K, Kombi, Pfand, Zeitungen, Platten, Schlüssel, Ruf; Respekt und Blockzahl je Crew; Anzahl Autos, Figuren, Objekte, Fundstücke, Läden, Telefone, Haltestellen, Hallen und Kartengröße; Netz, Ton, Musik, Tempo und die gesetzten Schalter.
- *Fahrzeuge*: Raster über alle Einträge aus `CARS` (derzeit 17), jedes mit echtem Sprite aus `carSprite(makeCar(k,0,0,0),0)`, Name, Tempo, Blech und Nitro-Hinweis. Ein Klick ruft `Dev.spawn(type)`, das den Wagen fahrbereit und geparkt zwei Felder vor den Spieler setzt (drinnen gesperrt).
- *Orte*: `Dev.orte()` sammelt Läden, Telefone, Haltestellen, Lagerhallen, Viertel, eigene Crew-Blöcke, Garagenplätze und Sonstiges (Ziel, Startpunkt) ein. Die Kategorien sind Schaltflächen mit Anzahl, die Liste ist nach Entfernung sortiert und zeigt Name, Zweck und Felder; „hin" (oder Doppelklick) springt über `Dev.goto(x,y)` samt Wagen dorthin und verlässt vorher eine Lagerhalle.

**Tastenänderungen:** neu ist **F8** für das Dev-Menü. **Q** öffnet und schließt jetzt den Beutel. In der Lagerhalle gilt: A/D laufen, Leertaste springen, Maus schießen, F Tresor, E raus.

## 8. Weitere offene Punkte

- Aus der Doku des Kollegen (docs/aenderungen-kollege-v5.md): drei Inseln (geplant, nicht umgesetzt), Schlüssel der Stadt ohne Wirkung, Touch-Knöpfe für Sprint und Markierung fehlen, Kioske ungleich verteilt.
- Behoben beim Zusammenführen: Taste E nahm an einem Laden den Tag-Punkt des Blocks statt des Ladens, wenn beide nah lagen; jetzt gewinnt das Nähere.

- Karte und Radar noch mit alten Symbolen; Style-Editor und Level-Editor noch im alten Look.
- Tuner-Laden fehlt (kommt mit der Auto-Werkstatt).
- Langfristiger Plan (bestätigt): Auto-Werkstatt (Autos aufs Karoraster zeichnen), Waffenbank, Zeichnen in der Stadt (Rampen, Mauern), eigener Block (eroberte Blöcke bebauen).
- Ideen: Zug, Autowaffen, Taxi-/Bus-Nebenjobs, Story-Kampagne, Telefon-Aufträge für Gäste im Mehrspieler.
- Flackern auf echter Hardware noch bestätigen lassen.
