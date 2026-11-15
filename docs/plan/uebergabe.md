# THE BLOCK – Übergabe (Fassung 15, 15.11.2026, 13:55)

**Lies zuerst nur diese Seite, ganz.** Sie geht `CLAUDE.md` vor, wo beide sich widersprechen. Danach bei Bedarf: `docs/plan/stadtbau-regeln.md` (alle Formregeln mit Vorbild), Fehlerliste in `docs/plan/arbeitsregeln.md` (Abschnitt 8 und Nachträge, F1–F46), `docs/plan/entscheidungen.md`.

## Für den nächsten Chat
- **Erster Satz an Claude:** „Lies die Übergabe und hol dir das Repository `neindonnydassindnihilisten/theblock`, Zweig `claude/karte3`.“
- **Orte:**
  - Der ganze Stand liegt auf GitHub im Zweig `claude/karte3`, Stand ist der letzte Commit dort (`git log -1`).
  - Im claude.ai-Projekt „DER BLOCK“ liegen diese Übergabe (`claude/the-block-uebergabe.md`) und die Stadtbau-Regeln (`claude/the-block-stadtbau-regeln.md`).
  - Die älteren Projekt-Docs liegen im Projekt „KARO“.
  - Der Projektinhaber hat ein Übergabe-Paket als ZIP (15.11., 14:12): Docs, Vorbilder, Spieldatei und Links, beschrieben in `docs/plan/uebergabe-zip.md`. Die ZIP selbst liegt nicht im Repository.
- **Erste Befehle im Projektordner:**
  1. `git checkout claude/karte3`
  2. `python3 tools/abnahme.py` (muss ohne Fehler laufen)
  3. `python3 tools/regelcheck.py vollstaendig`

## Die fünf wichtigsten Regeln für den nächsten Schritt
1. **Auftrag zuerst eintragen (F46).** Der erste Befehl jedes Auftrags ist sein Eintrag in `docs/plan/auftraege.json`, mit Wortlaut und Anforderungen. Erst danach wird gearbeitet. Uhrzeiten kommen nur aus `date`, im selben Befehl, der den Text schreibt (F25).
2. **Vorbild zuerst (F45).** Jede Form (Straße, Block, Grundstück, Haus) folgt einer Regel aus `stadtbau-regeln.md` (SB1–SB14) und nennt sie im Code (`# Vorbild: SB…`). Steht sie dort nicht, wird nicht gebaut, sondern gefragt. Verglichen wird mit den Bildern in `art/vorbilder/`, nicht mit dem Eindruck „plausibel“.
3. **Leseliste lesen und belegen.** `python3 tools/start.py generator <id> --schritt grundstuecke` (oder `haeuser`, `netz`); je Doc ein wörtliches Zitat und die geltende Regel im Auftrag (Feld `gelesen`).
4. **Erst messen, dann Probe, dann Stadt (F27).**
   - Die Prüfung wird vor dem Bau geschrieben, der Ausgangswert gemessen.
   - Eine neue Regel geht zuerst an 4–6 Stellen als Probebild, vorher und nachher, mit dem Vorbild daneben.
   - Vor dem Bau läuft der zweite Prüfer („Was davon gibt es in echt nicht?“, `pruefer-vorlage.md`). Jeder Befund ist ein Fehler.
   - Erst nach dem Okay geht die Regel in die ganze Stadt.
5. **Prüfer prüfen, was sie versprechen (F41, F44).** Prüfungen messen das Gemeinte, also Daten, Aufrufe und sichtbare Linien, nicht Wörter oder Hilfsraster. Sichtbare Linien entstehen aus der Regel. Ein Fehler wird an allen Stellen mit demselben Grund behoben (F42, F43).

## Nächster Schritt (Regel bestätigt 13:12, Ablauf 13:14; los geht es mit dem „weiter“ des Projektinhabers)
**Neue Teilung der Grundstücke in die Stadt bauen.** Die Regel steht in `tools/karte3/teilung.py`, das Probebild in `art/karte3/probe-teilung.png`. Noch nicht in `karte.json`, noch nicht in der Spieldatei. Reihenfolge:
1. Auftrag eintragen (`"system": "generator"`, `"schritt": "grundstuecke"`, `"neue_regel": true`), dann `python3 tools/start.py generator <id> --schritt grundstuecke`. Die fünf Docs der Leseliste lesen und belegen.
2. In `tools/karte3/pruef_bau.py` die Prüfungen **F12** (Seitengrenzen rechtwinklig zur Front ±10°, Rückgrenze gerade, jedes Grundstück mit Front) und **F13** (keine Dreiecke, keine Ecken unter 30°) schreiben.
   - **Ausnahme in F13 (Kataster Dresden):** Keile und spitze Ecken sind erlaubt, wo der Block selbst dort eine spitze Ecke hat.
   - **Ausgangswert:** mit der alten Teilung messen.
   - **Achtung Namen:** „F12/F13“ heißen hier die Prüfungen in `pruef_bau.py`, nicht die Fehler F12/F13 der Fehlerliste.
3. `flaechen.py` auf `teilung.py` umstellen: Teilung aus `teilung.teile`, Linien aus `teilung.linien` statt `grenzen`. Die Kopfzeilen mit `Vorbild: SB…` bleiben (`regelcheck.py vorbild`).
4. Probe mit dem Vorbild daneben:
   - `probe_teilung.py` um ein Feld mit dem Vorbild erweitern (Kataster Dresden/Iphofen, Lübeck-Messgitter).
   - Dieselben sechs Stellen plus 20 zufällige Blöcke.
   - Danach der zweite Prüfer mit der Frage „Was gibt es in echt nicht?“ (Feld `pruefer_vorab`).
   - Bilder an den Projektinhaber; sein Okay kommt ins Feld `probe_okay`.
5. Bauen: `gen.py`, alle Prüfer, `welt3.py`, Ladetest, Sturzkarte, Sprungpunkte „Test: Grundstücke …“, Spieldatei per Datei an den Projektinhaber, hochladen, Übergabe neu fassen (`"lieferung": true`).

**Dazu am 16.11. beim ersten Auftrag:** Dev-Buch einmal nachziehen (Logbuch 15.11. aus `entscheidungen.md`, dann `python3 tools/buch.py`; Regel 13.11., 13:21). Das PDF ist vom 15.11., 00:40.

**Danach:**
- **Lieferung B (Häuser):** Der Zwischenstand steht in `bauzettel-karte3-schritt4-5.md` und wartet auf das Okay. Neu dazu: Eckhäuser traufständig; Haupthaus 12–14 m tief; Seitenflügel an einer Seitengrenze, höchstens halbe Breite, 5 m vor der Rückgrenze (SB7).
- **Später, je mit eigenem Bauzettel und Probe (beschlossen 13:41 und 13:52):**
  - SB13 Gänge und Höfe;
  - SB14 Binnenbecken mit Packhaus, Schleuse und Drehbrücke;
  - V1 Gassen rechtwinklig zum Wasser (Ausgangswert 56 % der Altstadtgassen-Länge);
  - V2 zweite Pfarrkirche;
  - V3 Hafenbahn zum Hafen West;
  - V4 Tore und Dämme mit Vorstadtnamen (Namen fragen).
  - V5 (zweiter Markt) ist abgelehnt.

## Fehler, die im nächsten Chat drohen (alt und neu)
| Fehler | Was passiert ist | Wie vermeiden |
|---|---|---|
| F46 (neu) | Auftrag erst während der Arbeit eingetragen (viermal am 15.11.); Uhrzeit vorausgeschätzt | erster Befehl = Eintrag in `auftraege.json`; Uhrzeit nur aus `date` |
| F45 (neu) | Grundstücksregel erfunden (Voronoi „zur nächsten Straße“), Leseliste nicht gelesen, Prüferbefund „311 Keile“ ignoriert | SB-Regeln, Lesenachweis, Prüferbefunde sind Fehler |
| F44 | sichtbare Linien aus dem Feldraster zurückgerechnet | Linien aus der Regel (`teilung.linien`) |
| F43, F42 | Straße verlegt, Grenze nicht; Fehler nur an einer Stelle behoben | alle Stellen mit demselben Grund suchen; F10 und F11 laufen lassen |
| F41, F30, F32 | Prüfer prüfte weniger als versprochen; „behoben“ ohne Messung | jede Prüfung mit Gegenprobe (absichtlich falscher Fall muss fehlschlagen) |
| F35–F38 | Annahmen nicht an den Daten geprüft; anderes Raster als der Generator | Annahmen je Punkt im Bauzettel prüfen; dasselbe Raster wie der Generator |
| F39 | Regel in den Daten, Bauwerk fehlt in der Welt | zu jeder Regel das Bauwerk und ein Bild aus Sicht der Figur |
| F27 | Messwerkzeug kam nach dem Fehler | Prüfung und Ausgangswert vor dem Bau |
| F25 | Uhrzeiten geschätzt (zuletzt 15.11., 13:40 statt 13:33) | nur `date`; die Abnahme prüft es |
| F23, F20 | Hintergrundtest als bestanden gelesen; Seite lud nicht | Rückgabewert lesen; nach Umbau am Motor zuerst Ladetest |
| neu, kein F | gleiche Namen F12/F13 für Prüfung und Fehler | immer „Prüfung F12 (pruef_bau)“ oder „Fehler F12“ schreiben |

## Stand der sechs Schritte (`bauzettel-karte3.md`)
| Schritt | Stand |
|---|---|
| 1 Lageplan | abgenommen 14.11., 16:14 (`tools/karte3/lage.py` → `art/karte3/lage.json`) |
| 2 Generator, Grundstufe | abgenommen 14.11., 17:53/18:00 (`gen.py`, `pruef.py`, `welt3.py` → `dist/der-block-karte3.html`) |
| 3 Nebenstraßen und Blöcke | abgenommen 14.11., 22:03, danach Nachbesserungen (`netz.py`, `pruef_netz.py`, `bauzettel-karte3-schritt3.md`) |
| 4 + 5 | `bauzettel-karte3-schritt4-5.md`. **Lieferung 0** (Kreuzungen, Kreisverkehr) fertig. **Lieferung A:** acht Sonderflächen und Flächenplan gebaut; Viertelgrenzen auf den Straßen (F43). **Teilung der Grundstücke nach Vorbild:** Probe bestätigt 13:12, Einbau ist der nächste Schritt. **Lieferung B** (Häuser) wartet auf das Okay. |
| 6 | offen (Autos, Ampeln, Schilder, Markierungen) |

## Entscheidungen vom 15.11. (Einzelheiten in `entscheidungen.md`)
- **01:07–01:55:** Rathaus, Kirche, Museum (statt Schule), ehemalige Fabrik (statt Schule mit Sportplatz), Hospital, Flohmarkt (eigener Platz in der Altstadt), Kaserne und Krankenhaus als Sonderflächen. Flohmarkt-Mechanik nur als Idee (`ideen.md`), vor dem Bau gemeinsamer Durchgang.
- **11:40:** strenges Raster der Altstadt an den Sonderflächen; Einbahn 78 → 39; Gasse 15 m neben dem Markt.
- **12:25 / 12:51:** Grundstückslinien unlogisch (F44, F45).
- **13:12:** neue Teilung nach Vorbild bestätigt, Zeilen der 50er als eine Reihe tiefer Grundstücke.
- **13:14:** sechs Regeln gegen das Überspringen umsetzen, bevor die Stadt gebaut wird. Die Abnahme prüft fünf davon (`regelcheck.py vorbild | gelesen | probe | uebergabe`).
- **13:29:** Bad Karlshafen, Lübeck und ähnliche Städte recherchiert.
- **13:41:** SB13, SB14 und traufständige Eckhäuser beschlossen.
- **13:52:** V1–V4 beschlossen, V5 abgelehnt; Katasterkarten als Vorbilder.

## Vorbilder und Referenzen
Alles steht in **`docs/plan/stadtbau-regeln.md`** (Fassung 4): Regeln SB1–SB14 mit Quelle, Ort im Code und Prüfung. Dazu die Abschnitte „Vorbildstädte“, „Auswertung der drei Altstadtkarten“ und „Auswertung der Katasterkarten“. Die Bilder liegen in `art/vorbilder/` (Liste in `art/vorbilder/LIESMICH.md`):
- `archiv-1111/`: 24 Bilder (GTA-Karten neben ihren echten Vorbildern, Luftbilder dichter Städte, Häfen, Plattenbausiedlung).
- `karten-1115/`: Altstadtpläne Lübeck (500-m-Balken, 2,0 m je Bildpunkt), Stralsund, Wismar, dazu das Messgitter Lübeck-West.
- `kataster-1115/`: Urkataster Iphofen, Katasterblatt Dresden Altstadt 21, Urkataster Marktbreit (ohne Maßstab).

**Wichtigste Zahlen:**
- **Lübeck:** Haupthaus giebelständig, 12–14 m tief; Eckhäuser traufständig; Seitenflügel ab 6,50 m Breite; Gruben 55–70 m auseinander (Gründungsviertel), sonst 115–140 m; Längsachsen 140 m auseinander; 44 Grundstücke auf rund 9 000 m².
- **Märkte:** Wismar 100 × 100 m; Stralsund 60 × 80 m, so groß wie unser Markt.
- **Größe:** Unsere Altstadt hat 36 ha, gegenüber 80–100 ha bei den Vorbildern; sie ist gewollt verdichtet.
- **Weitere Quellen:** Greifswald (Parzellen längsrechteckig, in Hausbreite), Wolgast (6–15 m), Magdeburg (18 × 45 m), Wien (Block 120 × 60 m), kartenregeln A- und P-Regeln.
- **Es fehlen noch:** der Baustufenplan St. Pauli 1950 oder Rostock KTV (SB3), die Hufeisensiedlung (SB9), der Idealplan Bad Karlshafen (SB14) und ein Kataster mit Maßstab.

## Was der Projektinhaber im Spiel sieht (Rohbau, flache Farben; **M** öffnet die Karte, jeder Sprungpunkt zeigt Soll-Text und Legende)
| Was du siehst | Stand | Wenn es falsch aussieht |
|---|---|---|
| Wasser, Bahn, Hauptstraßen, Viertel, Höhe, Kai, Damm, Brücken | fertig (Schritt 1–2) | Fehler – bitte melden |
| Nebenstraßen, Kreuzungen, Blockgrößen, Wendekreise, Fußgängerzone am Markt | fertig (Schritt 3) | Fehler – bitte melden |
| Farbige Flächen mit dunklen Linien (Nutzung, Grundstücke) | Nutzung fertig; **die Grundstückslinien sind noch die alte, falsche Teilung** (wird ersetzt) | Linien noch nicht beurteilen |
| Acht Sonderflächen, rötlich | feste Flächen; Gebäude in Lieferung C | Lage oder Größe ändern geht jederzeit |
| Keine Häuser | Lieferung B | – |
| Leere Plätze und Parks, keine Bäume, Laternen, Läden | Schritt 5 | – |
| Keine Autos, Ampeln, Schilder, Zebrastreifen | Schritt 6 | – |
| Flache Farben statt Bildern | Einkleiden nach den sechs Schritten | – |

## Was jetzt gilt
- **Leitbild:** realistische Minisimulation einer ostdeutschen Hafenstadt 1996.
- **Karte 3** ist fast flach: Kai 2–3 m über dem Wasser, Stadt höchstens 10 m, nur der Altstadt-Südhang (höchstens 3,3 %), Bahndamm 5,5 m. Felder zu 3 m, 768 × 768.
- **Die Höhe entsteht nur im Generator, die Welt liest nur.** Jede gewollte Kante ist ein eigener Körper (F39).
- **Verkehr und Plätze:** Straßenbahn statt Hochbahn. Der Platz der Korbfreunde liegt in den Wallanlagen. Der Markt ist nur für Fußgänger. Die Altstadt ist ein Raster parallel zum Hafen.
- **Später:** Markierwerkzeug im Spiel (markieren, beschreiben, Korrekturdatei für den Generator), dann die erste Spielmechanik.

## Befehle
- **Ganze Kette:** `python3 tools/karte3/lage.py && python3 tools/karte3/gen.py && python3 tools/karte3/pruef_netz.py && python3 tools/karte3/pruef_bau.py && python3 tools/karte3/pruef.py && python3 tools/karte3/welt3.py` → `dist/der-block-karte3.html`
- **Ladetest** aus einem Arbeitsordner (nicht aus dem Projektordner): `node /home/claude/theblock/test/karte3-lade.cjs` (`ALLE=1` für alle Sprungpunkte)
- **Bilder von oben:** `node test/karte3-blick.cjs <datei> name:x:z:höhe …`
- **Sturzkarte:** `python3 tools/pruef_sturz.py dist/der-block-karte3.html <bild>`
- **Probe der Teilung:** `python3 tools/karte3/probe_teilung.py` → `art/karte3/probe-teilung.png`
- **Planbilder:** `python3 tools/karte3/plan_flaechen.py`, `python3 tools/karte3/plan_sonder.py`, `python3 tools/karte3/plan.py`
- **Fehlersuche im Netz:** `NETZ_DEBUG=1` bzw. `NETZ_AT=x,y`
- **Pflicht:** `python3 tools/start.py generator <id> --schritt <schritt>` vor dem Bau, `python3 tools/abnahme.py` am Ende, `python3 tools/regelcheck.py vollstaendig` vor der Übergabe.

## Ablauf
1. Auftrag eintragen. Danach Startbefehl, Leseliste lesen und belegen.
2. Kurzer Bauzettel mit „## Quellen“ und „## Annahmen“, dann Okay.
3. Prüfung schreiben, Ausgangswert messen. Probe an 4–6 Stellen mit Vorbild, zweiter Prüfer, Okay.
4. Bauen in kleinen Schritten. Spieldatei mit Sprungpunkten „Test: …“ (Gruppe „Neu zum Testen“); jede Teststelle vorher selbst anspringen.
5. Abnahme. Spieldatei per Datei an den Projektinhaber, nie online. Hochladen, Übergabe neu fassen.
6. Unverändert: Privatsphäre, nichts geht online, Design, Sprüche und Namen immer fragen, vor jedem fal-Bild fragen, fremde Daten nur lesen, `alt/` eingefroren (CLAUDE.md 2, 10–13).

## Hochladen und Sicherung
- **Ziel:** nur Zweige `claude/…`; auf `main` gibt es HTTP 403.
- **Befehl:** `git -c push.negotiate=true push origin HEAD:claude/karte3`
- **Danach prüfen:** `git ls-remote origin claude/karte3` muss denselben Commit zeigen wie `git rev-parse HEAD`.
- **Ältere Stände:** Zweig `claude/stand-vor-reset` (Commit `f09f41d`), Code vor dem Reset in Commit `678e6cd`.

## Was es sonst gibt
- **Karte 2,** eingefroren als Erfahrung: `tools/stadtgen.py`, Welt `tools/welt_bau.py` → `dist/der-block-welt.html`.
- **Prüfungen:** Katalog in `docs/plan/pruefungen.md`.
- **Ideen und Pläne:** `bewegung.md`, `zaeune-durchgaenge.md`, `ladenliste-v1.md`, `erfahrungen.md`, `ideen.md` (Flohmarkt), `viertel.md`, `geschichte.md`.
