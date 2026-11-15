# THE BLOCK – Übergabe (Fassung 17, 15.11.2026, 16:33)

**Lies zuerst nur diese Seite, ganz.** Sie geht `CLAUDE.md` vor, wo beide sich widersprechen. Danach bei Bedarf: `docs/plan/stadtbau-regeln.md` (alle Formregeln mit Vorbild), Fehlerliste in `docs/plan/arbeitsregeln.md` (Abschnitt 8 und Nachträge, F1–F48), `docs/plan/entscheidungen.md`.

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

## Nächster Schritt (Stand Fassung 17: Probe der Teilung und Antwort zu den Lücken liegen beim Projektinhaber)
**Teilung nach Vorbild, Fassung 2** (`tools/karte3/teilung.py`, Aufträge 2026-11-15-1442 und -1600): N2 Breiten streuen, N3 Grenzen rechtwinklig zur eigenen Front, N4 Blockrand rundum (Kopfzone 20 m, auch in der Altstadt), Keile an den Nachbarn; seit 16:00 **Linien schließen an** (`_anschluss`, `_knick`, Schnitt genau an der Gehwegkante; Prüfungen F14/F14b), **Wohnhof der 50er** (ein Grundstück je Block, SB8b), **Siedlung 11–20 m** (SB9, Kleinsiedlung Reutershagen). Alles nur im Probebau (`/home/claude/werk/bau`, im nächsten Chat neu anlegen: `tools/` und `art/karte3` dorthin kopieren); `art/karte3` ist noch die alte Teilung.
1. **Okay zur Probe abwarten** (`art/karte3/probe-teilung.png` mit acht Stellen und Vorbildern Hamburg, Dresden, Reutershagen; `probe-teilung-zufall.png`; `probe-luecken-1600.png`). Wortlaut in `probe_okay` der Aufträge 1442 und 1600.
2. **Zwei Fragen an den Projektinhaber (Auftrag 1600, zweiter Prüfer 2.1, 2.2, 3.3):** Siedlung tiefere Blöcke (für 1 : 3 und 600 m²) oder so lassen? Heißt sie „Siedlung der 20er“ oder „der 30er“ (das Vorbild ist eine Kleinsiedlung der 30er)?
3. **Vor dem Bau beheben** (Messung am Probebau, Tabellen im Bauzettel 4+5, Abschnitte „Einbau“ und „Nachtrag 16:33“):
   - F14: 5 offene Enden (größte 2,1 m), vier an einer Blockgrenze bei (1119, 1620–1660); F14b 0,1 %.
   - F8/F4 an schrägen Straßen (Gründerzeit 32 „Streifen“, meist Messung); F4 Gewerbe 86 %, Hafen 87 %; F12a 10; F12b Gewerbe 86 %; F12c 13 Blöcke.
   - Offene Befunde des zweiten Prüfers: Auftrag 1442 – 1.4, 2.1, 2.3, 2.6, 3.4, 3.5; Auftrag 1600 – 1.4 (Keil bei (724, 915)), 2.3 (Platz der Siedlung), 2.4, 3.4.
4. **Bauen:** `gen.py` (Rückgabewert lesen, F47), alle Prüfer, `welt3.py`, Ladetest, Sturzkarte, Sprungpunkte „Test: Grundstücke …“, Spieldatei per Datei, hochladen, Übergabe neu fassen (`"lieferung": true`).
5. **Danach N1** (beschlossen 14:42, „(c) gemischt“): Altstadt am Hafen dicht wie das Lübecker Gründungsviertel, zum Wall hin Gassen 55–60 m. Eigener Bauzettel und Probe. Dazu ein Altstadt-Vorbild für Kopf- und Eckgrundstücke suchen (Altstadt-Ecke 14 m wurde verworfen, F48).
6. **Erledigt:** Grundstückslinien an Blöcken mit drei Fronten (15:43); Antwort „Wie sauber müssen die Linien sein?“ (16:00, `nachpruefung-1115.md`: bis 0,5 m genau, weil Häuser auf den Linien bauen).

**Dev-Buch** am 16.11. beim ersten Auftrag nachziehen (Logbuch 15.11. aus `entscheidungen.md`, dann `python3 tools/buch.py`).

**Danach wie bisher:** Lieferung B (Häuser, `bauzettel-karte3-schritt4-5.md`; Eckhäuser traufständig; Haupthaus 12–14 m; Seitenflügel SB7 – braucht N1); später SB13, SB14, V1–V4 je mit Bauzettel und Probe; V5 abgelehnt.

## Fehler, die im nächsten Chat drohen (alt und neu)
| Fehler | Was passiert ist | Wie vermeiden |
|---|---|---|
| F48 (neu) | Startbefehl erst nach dem Bau; Altstadt-Ecke 14 m ohne Quelle (bei „wie du es für richtig hältst“); F14 maß zur Feldmitte; Gegenprobe verglich nur eine Summe | Startbefehl gleich nach dem Eintrag; freie Entscheidungen brauchen ein Vorbild; Toleranzen an der Kante messen; Gegenproben an den Stellen |
| F47 | Probebau brach ab, Prüfung lief auf altem Stand (gefilterte Ausgabe); erste Zackenprüfung maß das Raster | Rückgabewert jedes Laufs lesen; neue Prüfung erst an einem richtigen Fall messen |
| F46 | Auftrag erst während der Arbeit eingetragen (viermal am 15.11.); Uhrzeit vorausgeschätzt | erster Befehl = Eintrag in `auftraege.json`; Uhrzeit nur aus `date` |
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
| 4 + 5 | `bauzettel-karte3-schritt4-5.md`. **Lieferung 0** (Kreuzungen, Kreisverkehr) fertig. **Lieferung A:** acht Sonderflächen und Flächenplan gebaut; Viertelgrenzen auf den Straßen (F43). **Teilung der Grundstücke nach Vorbild:** Fassung 2 (N2–N4) als Probe beim Projektinhaber (Auftrag 1442), Stadt nach dem Okay. **Lieferung B** (Häuser) wartet auf das Okay. |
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
- **14:25:** fünf Hamburger Karten als Vorbilder (Grundkarte 1:5000 mit Maßstab), vermessen; Nachprüfung N1–N7 (`nachpruefung-1115.md`).
- **14:42:** N1 (c) gemischt, N2 Breiten streuen, N4 Blockrand rundum, N6 Claude sucht; Einbau der Teilung bis zur Probe (Auftrag 1442).
- **15:43:** Grundstückslinien an Blöcken mit drei Fronten (Meldung mit Bild); Reutershagen als Vorbild (zehn Bilder).
- **16:00 (Auftrag 1600):** Linien müssen bis 0,5 m genau anschließen (F14/F14b neu, offene Enden 3 098 → 5 im Probebau); 50er als Wohnhof (SB8b); Kleinsiedlung Reutershagen als Vorbild für SB9 (Siedlung 11–20 m); Altstadt-Ecke bleibt 20 m.

## Vorbilder und Referenzen
Alles steht in **`docs/plan/stadtbau-regeln.md`** (Fassung 7): Regeln SB1–SB14 und SB8b mit Quelle, Ort im Code und Prüfung. Dazu die Abschnitte „Vorbildstädte“, „Auswertung der drei Altstadtkarten“ und „Auswertung der Katasterkarten“. Die Bilder liegen in `art/vorbilder/` (Liste in `art/vorbilder/LIESMICH.md`):
- `archiv-1111/`: 24 Bilder (GTA-Karten neben ihren echten Vorbildern, Luftbilder dichter Städte, Häfen, Plattenbausiedlung).
- `karten-1115/`: Altstadtpläne Lübeck (500-m-Balken, 2,0 m je Bildpunkt), Stralsund, Wismar, dazu das Messgitter Lübeck-West.
- `kataster-1115/`: Urkataster Iphofen, Katasterblatt Dresden Altstadt 21, Urkataster Marktbreit (ohne Maßstab).
- `reutershagen-1115/`: Rostock-Reutershagen – Kleinsiedlung mit Flurstücken (30er), Stadtplan 1938, Luftbild der Wohnhöfe der 50er, Fotos 1956.
- `hamburg-1115/`: Grundkarte 1:5000 St. Pauli (0,579 m je Bildpunkt), Stadtplan um 1915, Planrecht Innenstadt, Baustufenplan Rahlstedt, Bebauungsplan Jenfeld; Messbilder in `messung-hamburg-1115/`.

**Wichtigste Zahlen:**
- **Lübeck:** Haupthaus giebelständig, 12–14 m tief; Eckhäuser traufständig; Seitenflügel ab 6,50 m Breite; Gruben 55–70 m auseinander (Gründungsviertel), sonst 115–140 m; Längsachsen 140 m auseinander; 44 Grundstücke auf rund 9 000 m².
- **Märkte:** Wismar 100 × 100 m; Stralsund 60 × 80 m, so groß wie unser Markt.
- **Größe:** Unsere Altstadt hat 36 ha, gegenüber 80–100 ha bei den Vorbildern; sie ist gewollt verdichtet.
- **Weitere Quellen:** Greifswald (Parzellen längsrechteckig, in Hausbreite), Wolgast (6–15 m), Magdeburg (18 × 45 m), Wien (Block 120 × 60 m), kartenregeln A- und P-Regeln.
- **Hamburg (Grundkarte):** Karolinenviertel Blöcke 50–61 × 95–140 m netto, Grundstücke 8–17 m breit (ungleich), 22–35 m tief, Blockrand rundum; Gänge 6–8 m; Wallanlagen 200–300 m breit.
- **Es fehlen noch:** Baustufenplan St. Pauli 1950 oder Rostock KTV (SB3, Rahlstedt nur als Ersatz), Idealplan Bad Karlshafen (SB14), Flurstücksplan eines Wohnhofs der 50er (SB8b), Altstadt-Kopfgrundstücke (N1).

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
2. Startbefehl gleich danach (F48). Kurzer Bauzettel mit „## Quellen“ und „## Annahmen“, dann Okay.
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
