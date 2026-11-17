# THE BLOCK – Übergabe (Fassung 30, 17.11.2026, 05:30)

**Lies zuerst nur diese Seite, ganz.** Sie geht `CLAUDE.md` vor, wo beide sich widersprechen. Danach bei Bedarf: `docs/plan/stadtbau-regeln.md` (alle Formregeln mit Vorbild), Fehlerliste in `docs/plan/arbeitsregeln.md` (Abschnitt 8 und Nachträge, F1–F55), `docs/plan/entscheidungen.md`.

## Für den nächsten Chat
- **Erster Satz an Claude:** „Lies die Übergabe und hol dir das Repository `neindonnydassindnihilisten/theblock`, Zweig `claude/karte3`.“
- **Orte:**
  - Der ganze Stand liegt auf GitHub im Zweig `claude/karte3`, Stand ist der letzte Commit dort (`git log -1`).
  - Im claude.ai-Projekt „DER BLOCK“ liegen diese Übergabe (`claude/the-block-uebergabe.md`) und die Stadtbau-Regeln (`claude/the-block-stadtbau-regeln.md`).
  - Die älteren Projekt-Docs liegen im Projekt „KARO“.
  - Der Projektinhaber hat ein Übergabe-Paket als ZIP (15.11., 14:12): Docs, Vorbilder, Spieldatei und Links, beschrieben in `docs/plan/uebergabe-zip.md`. Die ZIP selbst liegt nicht im Repository.
- **Erste Befehle im Projektordner:**
  1. `git checkout claude/karte3`
  1b. Nach dem Klonen `git fetch --depth=50 origin claude/karte3` – im flachen Klon (nur ein Commit) zählt die Okay-Sperre der Abnahme alle Dateien als geändert (`tools/abnahme.py` Z. 49; Entscheidung 21:58).
  2. `python3 tools/abnahme.py` (muss ohne Fehler laufen)
  3. `python3 tools/regelcheck.py vollstaendig`

## Die fünf wichtigsten Regeln für den nächsten Schritt
1. **Auftrag zuerst eintragen (F46).** Der erste Befehl jedes Auftrags ist sein Eintrag in `docs/plan/auftraege.json`, mit Wortlaut und Anforderungen. Erst danach wird gearbeitet. Uhrzeiten kommen nur aus `date`, im selben Befehl, der den Text schreibt (F25).
2. **Vorbild zuerst (F45).** Jede Form (Straße, Block, Grundstück, Haus) folgt einer Regel aus `stadtbau-regeln.md` (SB1–SB16; SB16 „Ordnung vor Dichte“ beschlossen 21:58) und nennt sie im Code (`# Vorbild: SB…`). Steht sie dort nicht, wird nicht gebaut, sondern gefragt. Verglichen wird mit den Bildern in `art/vorbilder/`, nicht mit dem Eindruck „plausibel“.
3. **Startbefehl und Leseliste vor dem Bau (F48, F54).** `python3 tools/start.py generator <id> --schritt grundstuecke` (oder `haeuser`, `netz`) gleich nach dem Eintrag – auch nach jeder Unterbrechung des Chats prüfen, ob er für den laufenden Auftrag schon lief (`tools/abnahme.py` zeigt es). Je Doc ein wörtliches Zitat und die geltende Regel im Auftrag (Feld `gelesen`).
4. **Erst messen, dann Probe, dann Stadt (F27).**
   - Die Prüfung wird vor dem Bau geschrieben, der Ausgangswert gemessen.
   - Eine neue Regel geht zuerst an 4–6 Stellen als Probebild, vorher und nachher, mit dem Vorbild daneben.
   - Vor dem Bau läuft der zweite Prüfer („Was davon gibt es in echt nicht?“, `pruefer-vorlage.md`). Jeder Befund ist ein Fehler.
   - Erst nach dem Okay geht die Regel in die ganze Stadt.
5. **Prüfer prüfen, was sie versprechen (F41, F44).** Prüfungen messen das Gemeinte, also Daten, Aufrufe und sichtbare Linien, nicht Wörter oder Hilfsraster. Sichtbare Linien entstehen aus der Regel. Ein Fehler wird an allen Stellen mit demselben Grund behoben (F42, F43).

## Nächster Schritt (Fassung 26, 17.11. früh): Entscheidungen zu L3, dann Teilungsrunde
**Wo wir stehen:** Bauzettel `docs/plan/bauzettel-karte3-geometrie.md`. L0, L1 abgenommen, L2 in der Stadt (23:23). **L3 gebaut** (Auftrag 2026-11-16-2354, „1. Weiter gehts mit L3“): **`dist/der-block-karte3.html` ist jetzt die Stadt aus der Geometrie** – Grundstücke, Plätze und Grün als Formen genau aus `art/karte3/geo/stand-l2.json`, Gehweg-Außenkante aus dem Straßenraum-Vieleck, Feldarten je Feldmitte aus den Vielecken (`tools/karte3/geo_karte.py` → `art/karte3/l3/`, `geo_boden.py`, `welt3.py` mit `KARTE3=art/karte3/l3 GEO=1`). Stand A bleibt in git (`art/karte3/karte.json` unverändert, Zweig `claude/karte3-stand-a`).
- **Gemessen** (`tools/karte3/pruef_l3.py`; Messung braucht 3,5 GB, nur einzeln): P8 Grundstücke/Grün/Plätze 0 m² (Stand A 4 008 / 1 064 / 0,1), Straßenraum 1,4 (288), **Wasser 1 367,5 (wie Stand A – nicht eingehalten)**; P8g 0; P9a 0 (Stand A 1 048); **P9b 12 Felder am Markt außerhalb der Grenze (nicht eingehalten; Ursache im Prüfer)**; P9c wie Stand A; Ladetest bestanden, Sturzkarte 0; Gegenprobe schlägt an.
- **Zweiter Prüfer: „baureif mit Befunden“** (16 Befunde, Bauzettel „Zweiter Prüfer L3“), darunter: Streifen am Rathaus (Grundstück 326, aus L2), 2,5-m-Gehwegfelder nicht gemessen (8 weg, 10 dazu), Fahrbahnkante noch aus Stand A, Gleichstand an der Fahrbahnkante uneinheitlich (5 Felder Hafen West), Körper und Plätze aus Stand A, P9a nicht unabhängig.
- **Neu zum Testen:** neun Sprungpunkte „Test: Geometrie – …“ (Ostvorstadt Blockecken; Altstadt markierter Block; Altstadt gebogene Gassen; Bahnhofsviertel schräge Straße; Wendekreis Nordvorstadt; Rathaus und Markt; Hafen West; Gewerbe am Güterbahnhof; Grünrand am Wall).

**Rückmeldung 17.11., 01:41 (Auftrag 2026-11-17-0141):** L3 „an sich ja“, aber 22 komische Stellen (Fotos „Archiv 2“), alle in der Teilung (L2). Ursachen U1–U4 nachgewiesen, Bauzettel `bauzettel-teilung-l3b.md`.

**Okay 17.11., 02:25 (Auftrag 2026-11-17-0225, „1. Okay 2. … Dreieck … 3.Ja 4. Ja und Ja 5. Ja“):**
- **Probe L2d gebaut** (nur Probe, 26 Stellen): `art/karte3/geo/stand-l2d-probe.json`, Bilder `art/karte3/probe-geo-l2d/`. Neue Prüfungen P13 Arm, P14 Füllung, Eck-Grenze 2 × max (`pruef_geo.py`, Gegenprobe ok).
- Besser: Arme 18 → 7, Füllung 15 → 6, ohne Front 3 → 0, zu viele Ecken 40 → 35. Schlechter: kurze Grenzkanten 17 → 43, Breite 30 → 42, Tiefe über 35 m 3 → 9.
- **Zweiter Prüfer zweimal: nicht zeigbar.** 012149 (Streifen am Rathaus) und 012806 (Dreieck) sind nicht behoben. Nach dem Bauzettel wird nicht weiter geflickt.
- `art/karte3/geo/stand-l2.json`, Karte und Spieldatei sind unverändert (L3).
- **P9 neu** mit der Wege-Ausnahme „Inneres“: P9b 0. P9a 2: Zwei Gehwegfelder liegen im Markt, weil der Generator Endpunkte auf der Feldkante mitzählt. Wird im nächsten L3-Bau behoben.
- Festgehalten: SB16 Eckgrundstück je Front höchstens 2 × max (`stadtbau-regeln.md` Fassung 13); Boote als Wunsch (`ideen.md`); Wasser als eigene Fläche mit Uferkante: **Bauzettel `bauzettel-wasser-form.md` zum Okay**.

**Gesichert 17.11., 03:04 (Auftrag 2026-11-17-0304, „Speichere diese Version ab … Dann okay zu allem“):** Zweig `claude/karte3-stand-l3` und Ordner `art/karte3/staende/stand-l3/` (Spieldatei L3, Kartendaten, Geometrie, beide Teilungen; Anleitung in `art/karte3/staende/stand-l3/LIESMICH.md`). Entschieden: **gerade Rückgrenze in der Blockmitte ohne Sprung** (SB5/SB16, `stadtbau-regeln.md` Fassung 14); **Neubau der Teilung**; Wasser-Bauzettel angenommen (Bau nach der Teilung).

**Probe Neubau 17.11., 05:01 (Auftrag 2026-11-17-0501, „los“):** `tools/karte3/geo_teilung2.py` (Linien zuerst, polygonize, gerade Rückgrenze), neue Prüfung P15 (Knicke in Grenzlinien). Probe an 32 Stellen, Bilder `art/karte3/probe-geo-neubau/`. **Zweiter Prüfer: nicht zeigbar.** Regelmäßige Blöcke deutlich besser (keine Kerben, gerade Rückgrenze); gebogene, schiefe, keilförmige und sehr tiefe Blöcke schlechter (Sterne, Keile, Kleinstgrundstücke, Hof-Streifen, Tiefe über 35 m). 012806-Dreieck noch da. Während der Probe wieder geflickt (F55). Karte und Spieldatei unverändert (Stand L3).

**Als Nächstes (Fragen an den Projektinhaber):**
1. **Richtung:** Neubau nur für regelmäßige Blöcke; gebogene, schiefe und Keilblöcke nach SB16 b als wenige große Grundstücke oder ein Grundstück, bis es dafür ein Vorbild gibt? Oder erst ein Vorbild für Bogen- und Keilblöcke suchen?
2. **Hof:** Mindestgröße (Vorbild Kohlhöfen rund 58 × 62 m) statt eines 12-m-Streifens?
3. **Mindesttiefe** eines Altstadt-Grundstücks (Vorschlag 12 m, A23 Haus 12–16 m)?
4. Danach Wasser (`bauzettel-wasser-form.md`, Okay liegt vor) und Hafen/Gewerbe.

**Ältere offene Punkte** (vor dem Geometrie-Neubau; prüfen, ob sie mit L2/L3 erledigt sind): Wohnhof der 50er je Riegel oder je Block (Frage); N1 Altstadt am Hafen (eigener Bauzettel); Bauzettel Kai/Ecken und Läden (Fragen offen); Hof-Grundstück nördlich des Rathauses; danach **Lieferung B** (Häuser).

## Stand vor dem Geometrie-Neubau (Fassung 18, Auftrag 2026-11-15-1706)
**Gebaut 17:06–17:16** nach dem Okay zur Probe („Passt glaube ich, sehe ja“): `art/karte3/karte.json` und `dist/der-block-karte3.html` mit der neuen Teilung (`teilung.py`: N2–N4, Linien schließen an; Wohnhof der 50er; Siedlung der 30er, 11–20 m). 3 383 Grundstücke. Ladetest und Sturzkarte bestanden. Neu zum Testen: je Nutzung ein Grundstück, gemeldeter Altstadtblock, zwei Befundstellen, Siedlung.
1. **Stand 19:56 (Auftrag 2026-11-15-1938):** Das Schließen offener Flächen von 18:22 war ein Flicken ohne Verständnis der Ursache (F50) und ist **zurückgenommen** (Linien wie 17:16; die Behebung der hellen Treppen in `welt3.py` bleibt). **Als Nächstes: Okay zu `bauzettel-teilung-fassung3.md`** abwarten – Grundstücke zuerst als Flächen aus der Regel, Linien und Felder daraus (behebt F15 14 Stellen, F16 34 Treppenlinien, F14). Erst F17/F18 schreiben, dann Probe, zweiter Prüfer, Okay, Stadt.
2. **Frage an den Projektinhaber:** Wohnhof der 50er – ein Grundstück je Riegel (Vorbild Leipzig Windmühlenstraße: sechs Flurstücke für einen Straßenzug; dann wäre ein Riegel kaufbar, K15) oder je Block wie heute?
3. **Vor Lieferung B beheben** (Messung `pruef_bau.py`, Tabellen im Bauzettel 4+5):
   - F15: 3 offene Grundflächen bei (1775, 835), (2211, 1167) Gewerbe, (1186, 1679); F14: 3 offene Enden an einer Blockgrenze bei (1119, 1618–1635); F14b 0,0 %.
   - F8/F4 an schrägen Straßen (Gründerzeit 32 „Streifen“, meist Messung); F4 Gewerbe 86 %, Hafen 87 %; F12a 10; F12b Gewerbe 86 %; F12c 13 Blöcke.
   - Offene Befunde des zweiten Prüfers: Auftrag 1442 – 1.4, 2.1, 2.3, 2.6, 3.4, 3.5; Auftrag 1600 – 1.4 (Keil bei (724, 915)), 2.3 (Platz der Siedlung), 3.4.
4. **N1** (beschlossen 14:42, „(c) gemischt“): Altstadt am Hafen dicht wie das Lübecker Gründungsviertel, zum Wall hin Gassen 55–60 m. Eigener Bauzettel und Probe. Dazu die Kopfgrundstücke an der Querstraße: Lübeck Depenau zeigt traufständige Häuser von 8 m Tiefe (`stadtbau-regeln.md`, letzter Abschnitt); Grundstückstiefe dort nicht gefunden.
5. **Danach Lieferung B** (Häuser).

**Dev-Buch** für den 16.11. beim ersten Auftrag des nächsten Tags nachziehen (Logbuch 15.11. aus `entscheidungen.md`, dann `python3 tools/buch.py`).

**Danach wie bisher:** Lieferung B (Häuser, `bauzettel-karte3-schritt4-5.md`; Eckhäuser traufständig; Haupthaus 12–14 m; Seitenflügel SB7 – braucht N1); später SB13, SB14, V1–V4 je mit Bauzettel und Probe; V5 abgelehnt.

## Fehler, die im nächsten Chat drohen (alt und neu)
| Fehler | Was passiert ist | Wie vermeiden |
|---|---|---|
| F53 | Prüfer meldete „0“, sah aber den Rand nicht (GeometryCollection → Abstand nan) | „0“ erst glauben, wenn die Gegenprobe am selben Stand anschlägt; Eingabeart prüfen |
| F50 | offene Flächen mit neuen Linien „zugemacht“ ohne die Ursache; Kreuz- und Doppellinien nicht gemessen | Ursache bis zum Code verfolgen; messen, was die Behebung kaputt machen kann; nach drei Flicken neu bauen |
| F49 | Teilprüfungen (Enden, Feldkanten) statt „jede Fläche geschlossen“; Farbe unter Straßen nie gemessen | das Gemeinte als Ganzes messen, was der Spieler sieht |
| F48 | Startbefehl erst nach dem Bau; Altstadt-Ecke 14 m ohne Quelle (bei „wie du es für richtig hältst“); F14 maß zur Feldmitte; Gegenprobe verglich nur eine Summe | Startbefehl gleich nach dem Eintrag; freie Entscheidungen brauchen ein Vorbild; Toleranzen an der Kante messen; Gegenproben an den Stellen |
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
| 4 + 5 | `bauzettel-karte3-schritt4-5.md`. **Lieferung 0** (Kreuzungen, Kreisverkehr) fertig. **Lieferung A:** acht Sonderflächen und Flächenplan gebaut; Viertelgrenzen auf den Straßen (F43). **Teilung der Grundstücke nach Vorbild:** in der Stadt gebaut 15.11., 17:16 (Aufträge 1442, 1600, 1706). **Lieferung B** (Häuser) nach den offenen Befunden. |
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
- **16.11., 19:04–19:41 (Auftrag 2026-11-16-1904, „1. Grünblock ist gut 2. Ja 3. Passt“):** Entscheidungen festgehalten: Mischblöcke → Grünblock, L-Blöcke beschlossen, Rückgrenze springend (SB5 geändert, `stadtbau-regeln.md` Fassung 10), Ecken eckig. **L1 gebaut** (nur Stand-Datei, Generator und Spieldatei unverändert): `geo_raum.py`, `geo_bloecke.py`, `geo_bild.py` → `art/karte3/geo/stand-l1.json`, Bilder `art/karte3/probe-geo-l1/`. P1 = 0, 297 Blöcke (heute 296), Flächen je Art fast gleich. Abweichungen (Nutzung abgelesen, Güterbahnhof bleibt Gewerbe, Keile unter 6 m → Straßenraum) im Bauzettel. Zweiter Prüfer zwei Runden, alles behoben. **Nächster Schritt: Okay zu L1, dann L2 (Teilung).** Offen: Dammbreite (3,61 statt 2,24 ha), Kaistraße und Wallring übereinander bei 745/1985.
- **16.11., 20:17–20:58 (Auftrag 2026-11-16-2017, Wortlaut 20:13: „1. Passt. 2. Wie du meinst 3. So wie es passender wäre 4. …“):** L1 abgenommen. Böschung = Bahn (als Gras gezeichnet); Block am Güterbahnhof an der Sackgasse geteilt (`geo_bloecke.hals_teilung`, Hals unter 12 m; jetzt alle Blöcke 1 : 1 zu heute außer den Plätzen); Kaistraße/Wallring kein Fehler (mein Hinweis war ungeprüft). **L2 als Probe** (`geo_teilung.py` → `art/karte3/geo/stand-l2-probe.json`, Bilder `art/karte3/probe-geo-l2/` mit Vorbild): besser als Stand A bei P3 (2 statt 33), P4 (33 statt 74), P6 (0 statt 3), P7 (78 statt 74 %), spitze Winkel (6 statt 11); schlechter bei Stufen unter 2 m (35 statt 23) und Tiefe über 35 m (46 statt 33). Prüferfehler **F53** gefunden und behoben (Loader: GeometryCollection → P4/P6/P10 sahen den Straßenrand nicht). Zweiter Prüfer: **nicht baureif**, Befunde im Bauzettel (Abschnitt L2). **Nächster Schritt:** Antworten auf die Fragen (35 m bei kleinem Rest, Sprunghöhe), dann die Befunde an der Ursache beheben, neue Probe, Prüfer, Okay, Stadt.
- **16.11., 21:14 (Auftrag 2026-11-16-2114):** 35 m gilt im Blockrand immer; Sprung der Rückgrenze nach Hamburg (rund 10 m). Neue Regel **SB16 „Ordnung vor Dichte“** als Vorschlag (`stadtbau-regeln.md`, letzter Abschnitt): einfache Formen, an Problemstellen weniger und größere Grundstücke (Eck, Hof, Innenhof). Ursache der markierten Stelle nachgewiesen (Auftrag, Feld `ursache`). Nichts gebaut. **Nächster Schritt: Okay zu SB16, dann neue Probe L2.**
- **17.11., 05:01 (Auftrag 2026-11-17-0501, „los“):** Probe Neubau der Teilung gebaut und gemessen, zweiter Prüfer: nicht zeigbar; P15 neu; F55. Karte und Spieldatei unverändert.
- **17.11., 03:04 (Auftrag 2026-11-17-0304, „Speichere diese Version ab … Dann okay zu allem“):** Stand L3 gesichert (Zweig `claude/karte3-stand-l3`); gerade Rückgrenze ohne Sprung; Bauzettel Neubau der Teilung zum Okay; Wasser angenommen.
- **17.11., 02:25 (Auftrag 2026-11-17-0225, „1. Okay … 5. Ja“):** Probe L2d an 26 Stellen gebaut, zweimal geprüft, nicht zeigbar (Streifen am Rathaus, Dreieck 012806, mehr kurze Kanten); P13/P14 neu; P9 neu gemessen; Wasser-Bauzettel zum Okay; SB16 Fassung 13; Boote als Wunsch. Karte und Spieldatei unverändert.
- **17.11., 01:41 (Auftrag 2026-11-17-0141, „1. An sich ja, aber … Bilder im Archiv 2 2. Was wäre besser? … Boote … Gebäude am Hafen kaufen … 3. Inwiefern?“):** 22 Fotos ausgewertet, vier Ursachen in der Teilung nachgewiesen, Bauzettel `bauzettel-teilung-l3b.md` zum Okay; Fragen 2 und 3 beantwortet. Nichts gebaut.
- **16.11., 23:54 – 17.11., 01:10 (Auftrag 2026-11-16-2354, „1. Weiter gehts mit L3 2. Realistisch“):** L3 gebaut, `dist/der-block-karte3.html` jetzt aus der Geometrie. P8 Wasser und P9b nicht eingehalten (offen), zweiter Prüfer „baureif mit Befunden“. Startbefehl erst nach dem Bau (F54). Hafen/Gewerbe „realistisch“ mit Vorbild in der nächsten Teilungsrunde. **Nächster Schritt: vier Fragen oben.**
- **16.11., 23:23 (Auftrag 2026-11-16-2323, „1. Weiter zur stadt“):** L2 in der ganzen Stadt mit der Teilung der zweiten Probe (`geo_teilung.py` aus e249170) → `art/karte3/geo/stand-l2.json`. Prüfer: P2 ohne Plätze, Eck-Gegenprobe sicher über der Grenze. Messung ganze Stadt besser als Stand A außer P12. Generator, Karte, Spieldatei unverändert. **Nächster Schritt: L3.**
- **16.11., 22:53 (Auftrag 2026-11-16-2253, „1. Ja 2. Hof-Grundstück 3. Siehe Bilder“; 22:57 „Erst Runde fertig“):** Entscheidungen festgehalten; Prüfer nachgebessert (P5-Tiefe ab Front, Gegenprobe nur Grenzwerte, Einzelfälle eck/zus/hof, Frontläufe, P4 eigene Front); Ursache der markierten Stellen: Wahl über die Fehlerzahl (Ring in normalen Blöcken). Dritte Probe nach festem Maß. Zweiter Prüfer: nicht baureif, misst schlechter als die zweite Probe.
- **16.11., 21:58 (Auftrag 2026-11-16-2158, „Lets go“):** SB16 beschlossen; Hinweis zum flachen Klon in der Übergabe. Prüfer ergänzt (P3, P4, P5, P12, Gegenprobe), Ausgangswerte an denselben Blöcken. **L2 neu gebaut nach SB16 als Probe** (Reihen mit gerader Rückgrenze, Eckgrundstück bis zur Tiefe beider Reihen, Hof mit Gang, zusammenlegen statt flicken, Wahl je Block). Zweiter Prüfer: nicht baureif. Nichts in Karte oder Spieldatei.
- **16.11., 21:30 (Auftrag 2026-11-16-2130, „pack mir alles was ich brauche für die übergabe in eine zip bitte“):** Übergabe-Paket als ZIP (Inhalt in `docs/plan/uebergabe-zip.md`), ausdrücklicher Wunsch – Ausnahme zu CLAUDE.md 11.
- **16.11., 18:47–18:53 (Auftrag 2026-11-16-1847, „okay“ zu Fassung 2):** **L0 erledigt:** momepy/geopandas installiert; `pruef_geo.py` (P1–P7, P9–P11, Gegenprobe ok, Bildstellen 1/3/4 schlagen an, Bild 3 oben rechts nicht); Vorbild `art/vorbilder/messung-hamburg-1115/karoviertel-grundstuecke.json` (7 Grundstücke); Ausgangswerte Stand A in `art/karte3/geo/ausgangswerte-stand-a.json` (u. a. P6 147 lose Enden, P10 157 kurze Kanten / 51 spitze Winkel, P7 73 %). Versatz bei P10 nur Info (Hamburg). **Nächster Schritt: L1** (Straßenraum, Blöcke, Nutzung); vorher Antworten auf Frage 3 (Mischblöcke), vor L2 Frage 4 (L-Blöcke); Fragen 1, 2, 5 gelten nach Vorschlag, solange nichts anderes kommt.
- **16.11., 18:11–18:28 (Auftrag 2026-11-16-1811, „Einverstnaden“):** **Bauzettel `bauzettel-karte3-geometrie.md`, Fassung 2, zum Okay** (nicht gebaut). Richtung nur noch Linien → Vielecke → Formen und Felder. Straßenraum aus den Mittellinien, Außenkante eckig, Bogen nur an der Fahrbahn. Blöcke = Stadt − Straßenraum − Wasser − Damm. Grün- und Viertelregeln ziehen von den Feldern auf Vielecke um. Teilung nach Fassung 4 auf genauen Blöcken mit `split`. Prüfungen P1–P11 (neu P10: sichtbare Splitter, Versätze, Winkel; P11: Zuordnung alt/neu). Lieferungen L0–L3. Zweiter Prüfer fand in Fassung 1 elf Fehler, alle eingearbeitet. **Nächster Schritt: Okay und fünf Fragen** (Rückgrenze springend oder gerade, eckige Blockecken, Mischblöcke, L-Blöcke, Probestellen).
- **16.11., 18:06 (Auftrag 2026-11-16-1806, „Sollen wir nicht dann die ganze Map mit den neuen Tools einfach kurz neu bauen? …“, vier Bilder):** Nur beantwortet. Der Generator rechnet in allen sechs Modulen zwischen Raster und Vielecken hin und her (Raster-Stellen: lage 8, netz 12, gen 11, flaechen 20, teilung 4, geometrie 6; shapely nirgends). Vorschlag: **Neubau von Karte 3 als reine Geometrie** (Straßen als Bänder aus Mittellinien, Blöcke als Fläche dazwischen, Teilung der Block-Vielecke nach Vanegas 2012 und SB-Regeln, Boden als Formen, Felder zuletzt aus den Vielecken). Pakete: networkx (da), momepy/geopandas installierbar (Formmaße als Prüfung); scikit-geometry nicht verfügbar. Kein Versprechen „beim ersten Versuch richtig“. Bilder: Teilungsfehler (Keile, schräge Rückgrenzen, Fächer an gebogenen Gassen), Treppen an der Gehwegkante (Schritt-2-Datei). **Nächster Schritt: Okay zum Bauzettel „Karte 3 als Geometrie“.**
- **16.11., 16:05–17:50 (Auftrag 2026-11-16-1605, „Los“):** **Probe „Boden als Formen“** in eigener Datei `dist/der-block-karte3-probe-formen.html`. Flächen sind eigene flache Körper aus ihren Vielecken (`boden_formen.py`, shapely), Schalter `BODEN_FORMEN=1` in `welt3.py`, Motor `P_FORM`/`formB`/`FMAP` nur mit Formen. Prüfung `pruef_formen.py` (Ausgangswert `--ohne-formen`, Gegenprobe). Die fünf Zipfel-Stellen sind 0 (vorher bis 2,6 m). Die Spiellogik ist unverändert (L1), Ladetest bestanden, Hauptspieldatei und Karte 2 unverändert. **Zweiter Prüfer: so nicht baureif** – die Daten selbst sind fehlerhaft (Vielecke aus Feldern zurückgerechnet: Höcker am Wendekreis, Basketballplatz, Feldtreppen am Grün, Spalt und Band). Alles in `bauzettel-boden-formen.md`. **Nächster Schritt: Okay zu einem Bauzettel „Vielecke aus der Geometrie“ (flaechen.py) und zwei Fragen (Spalt, Grundstück gegen Band).**
- **16.11., 15:56 (Auftrag 2026-11-16-1556, Frage „Warum gehen die zipfel nicht weg? … hast du wieder rückwärts gearbeitet?“):** Nur beantwortet. Ja, rückwärts: Die genauen Vielecke werden zu einem 0,5-m-Raster und dann zu einer Textur mit 1,5-m-Bildpunkten (`welt_motor.html` 94–97, Bodenart per `texelFetch`); der Shader rät die Kante zurück, an Ecken falsch. shapely ist installiert, aber nirgends benutzt. Vorschlag: jede Fläche als eigener flacher Körper aus ihrem Vieleck, Gehweg und Fahrbahn aus den Straßenlinien (shapely) – Bauzettel nach Okay.
- **16.11., 14:39–15:15 (Auftrag 2026-11-16-1439, „Gut, bitte sorg dafür dass wir ab jetzt nötige Pakete installieren … Einverstanden mit allem, bei 3: realistisch“):**
  - **Pakete:** Regel 17 in CLAUDE.md und Nachtrag in `arbeitsregeln.md`; `requirements.txt` (u. a. shapely); `tools/start.py` installiert fehlende Pakete vor jedem Bauschritt. Netz in der Arbeitsumgebung: nur Paketmanager.
  - **Probe Boden, Schritt 2:** Grünfaden am Markt behoben (Regel „Faden“ in `boden_fein.py`, nur auf Straßenfeldern; echtes Grün bleibt). Zwei Reste offen: Rathaus-Südostecke 0,4 × 0,8 m und Grundstücksecke an der Einmündung der Fußgängerzone bis 0,9 m. Ursache bis zur Zeile: Das Gehwegfeld ist 1,5 m fein (`glaetten` 115–121). Lösung wäre ein feineres Gehwegfeld mit Shader-Änderung (teilt Karte 2) – eigener Bauzettel, Okay. Messung ok (Nähte 1 m²), Ladetest ok; zweiter Prüfer Runde 3. Alles in `probe-boden-1116.md`.
  - **Bauzettel `bauzettel-kai-ecken.md` zum Okay** (nicht gebaut): Kaistreifen 15–20 m an den Frachtmolen in Hafen West, Stadthafen wie heute (Vorbild Hamburg 1915, Cuxhaven); Ecken leicht gerundet lassen (Hamburg Grundkarte, Fluchtliniengesetz 1875). Zwei Fragen.
  - **Nächster Schritt:** Abnahme der Probe durch den Projektinhaber, Antworten zum Bauzettel Kai/Ecken.
- **16.11., 14:24 (Auftrag 2026-11-16-1422, Frage Wendeplatten am Rand):** gemessen: in Hafen West enden vier Ladestraßen mit Wendekreisen 5,5 m vor dem Wasser, die Ladestraßen laufen mit der Fahrbahnkante 2,2 m (Kaiweg 4,5 m) neben der Kaikante. Das war so gebaut (Bauzettel Schritt 3: „Ladestraßen an der Kaikante“). Ein Vorbild für eine Straße so dicht an einer Frachtkaje gibt es nicht; Hamburg Landungsbrücken: Hafenstraße 30–60 m hinter der Kaikante. Vorschlag: Kaistreifen mit Vorbild (Kranbahn, Gleis) – Bauzettel nach Okay.
- **16.11., 14:21 (Auftrag 2026-11-16-1421, „Lass uns einrichten, dass du Pakete installieren kannst …“):** Paket-Installationen schaltet der Projektinhaber frei (Einstellungen > Funktionen > Netzwerk-Egress zulassen; bei Team/Enterprise der Inhaber unter Organisationseinstellungen > Funktionen > Code-Ausführung, „nur Paketmanager“ reicht); gilt erst in einem neuen Chat. Nützlich: `shapely` (genaue Vieleck-Geometrie statt 0,5-m-Raster). Gemeldete Zipfel der Probe: Grünstreifen am Markt (oben, unten), Rathaus-Südostecke, Grundstücksecke an der Einmündung der Fußgängerzone – Ursachen noch nicht nachgewiesen, Vorschlag zum Okay.
- **16.11., 12:51 und 13:00–14:13 (Aufträge 2026-11-16-1251 „Lets try, wir können ja immer zurück“ und 1300 „mach ruhig weiter mit dem neubau“):** **Probe Boden aus den Flächen (SB15)** in eigener Datei `dist/der-block-karte3-probe-boden.html`; Hauptspieldatei unverändert. Vielecke je Grundstück in `karte.json` (`flaechen`), `boden_fein.py` (feine Karte, glattes Gehwegfeld), `welt3.py` mit `BODEN_NEU=1`, Prüfung `pruef_boden.py` (N0–N3b, Gegenproben 2 m und 0,3 m). Nähte 1 265 → 1 m², Rathaus-Ostkante gerade (0,10 m), Markt ohne Streifen; kein Shader geändert. Zweiter Prüfer zwei Runden; offen: Rathaus-Nordostecke 0,3 m, Kerbe am Wendekreis (alt), Sonderflächen an Fahrbahnen folgen dem Bordstein (Rechteck zu groß), Form der Ecken (Frage). Alles in `probe-boden-1116.md`. **Nächster Schritt: Abnahme der Probe durch den Projektinhaber, dann Stadt (Felder aus den Vielecken, Schalter dauerhaft).**
- **16.11., 12:54 (Auftrag 2026-11-16-1253, Frage „Karos drunterlegen?“):** beantwortet: Karo als Muster verdeckt nur; Karos als Raster für alles lösen die Nähte, geben aber Treppen – der Neubau ist das mit 0,5-m-Karos aus den Linien. Neubau (Auftrag 2026-11-16-1251, Okay „Lets try, wir können ja immer zurück“) angefangen, wartet auf die Antwort.
- **16.11., 12:43 (Auftrag 2026-11-16-1242, „1. Ja 2. Ja 3. lass es, wir bauen eh neu. gibt es risiken?“):** SB15 beschlossen (Gehweg bis zur Grundstücksgrenze, Flächen als lückenlose Polygone). **Okay zum Neubau des Bodens** nach `bauzettel-boden-flaechen.md`, zuerst Probe an 5 Stellen; 01:56 bleibt bis dahin. Risiken im Bauzettel (Polygone heute nicht lückenlos: 63 m² Lücke, 86 m² doppelt; 34 Blöcke ohne Polygon; Grün; Shader mit Karte 2 geteilt). **Nächster Schritt: Prüfungen N0–N3 schreiben, Ausgangswerte messen, dann Probe.**
- **16.11., 12:31 (Auftrag 2026-11-16-1231, Meldung mit drei Bildern: Lücken am Markt, eingebeulte Rathausseite, roter Zipfel):** Nur beantwortet, nichts geändert. Grundproblem nachgewiesen: Boden aus drei Geometrien ohne gemeinsame Kante (Straßenbänder weich im Shader, Flächen hart in Feldern, Rechtecke/Linien); im Spalt eine geerbte Farbe (`welt3.py` 107, 114, 144, 155; `welt_motor.html` 95). 59 321 m² Straßenfläche in fremder Farbe. Zipfel und Beule stammen aus der Änderung von 01:56. Drei-Flicken-Grenze erreicht → **Bauzettel `bauzettel-boden-flaechen.md` zum Okay** (Flächen als Polygone, Straßenraum = alles dazwischen, Gehweg bis zur Grundstücksgrenze; drei Fragen).
- **16.11., 01:56–02:46 (Auftrag 2026-11-16-0156, „Einverstanden. Mach es ruhig richtig, auch mit messen usw.“):** Regel 4b zurückgenommen (sie hatte zwei echte Grundstücke westlich des Rathauses geschluckt: rote Arme, Fehler F52). Streifen Nr. 299 an der Ursache behoben: Die Sonderfläche (Rechteck) reicht an bestehenden Straßen bis an den Gehweg (`netz.sonder_maske`: Feldmitte höchstens 3 m vor der Grundfläche, auch seitlich, nur angehängte Felder; benutzt in `flaechen.py`, `gen.py`, `welt3.py`, `pruef_netz.py`). Rot außerhalb der Straßenbänder nur innerhalb der Grundflächen (0 m² davor). Neue feste Prüfungen F6b (Zungen) und F6c (höchstens 4,5 m über die Grundfläche); F6 jetzt unabhängig vom Generator. Gemessen vorher/nachher: Zungen 1 → 0, Linien über Sonderflächen 0 → 0, F14-Lücke am Rathaus weg, 13 Probestellen gleich, Bauprüfung sonst gleich, Ladetest bestanden; zweiter Prüfer vor dem Zeigen (Ecken, „platz“ und F6 nachgebessert). **Nebenwirkung:** Der Block um das Rathaus ist neu geteilt; nördlich davon ein Hof-Grundstück (945 m², 63 × 15 m) von Straße zu Straße – Befund des zweiten Prüfers, Frage an den Projektinhaber (`befunde-1116-0156.md`). Stand A neu gesichert.
- **16.11., 01:24 (Auftrag 2026-11-16-0124, „Lets go … schnell …“):** Reststreifen an Sonderflächen gehören zur Sonderfläche (`flaechen.py` 4b); Straßenfelder außerhalb des Bands nie rot (`welt3.py`). Gebaut, Ladetest bestanden, **nicht gemessen** (Projektinhaber sieht nach); Stand A neu gesichert.
- **16.11., 01:17 (Auftrag 2026-11-16-0117, Meldung Flächenverteilung am Rathaus):** Ursachen nachgewiesen, nichts geändert: roter Überlauf (welt3.py 106–107, 142–144; 7 Sonderflächen, 2 081 m²) und Reststreifen am Rathaus (Grundfläche nicht auf dem Raster, netz.py 255). Vorschlag zum Okay.
- **16.11., 01:10 (Auftrag 2026-11-16-0109, „Ja zum Vorschlag … einzigartige passende Architektur …“):** Bauzettel `bauzettel-laeden-karte3.md` zum Okay (Zuordnung alte → neue Viertel, Läden mit eigener Bauform zuerst, dann Läden in normalen Häusern; nur Lage). **Nächster Schritt: Antworten auf die vier Fragen dort, dann Probe.** Danach Lieferung B (Häuser).
- **16.11., 00:39 (Auftrag 2026-11-16-0038, „ja ist okay, weiter …“):** Markt auf dem 3-m-Raster (60 × 81 m); Linienenden am Markt 7 → 2, F15 offene Flächen 1 → 0; Stand A neu gesichert. Frage nach dem Plan für Läden und Betriebe beantwortet (Lieferung C, Regeln A4, A26, O7, SB8b; Namen aus `ladenliste-v1.md`, Plätze noch aus Karte 2) – Platzierungsregel für Karte 3 fehlt noch.
- **16.11., 00:06 (Auftrag 2026-11-16-0006, „Wir bleiben bei A, bessern noch die kleinigkeiten aus und machen weiter.“):** **Stand A bleibt, Stand B ist verworfen.** Behoben: Hof-Streifen neben dem Rathaus, schräge und doppelte Linien am Rathaus, Kleinstlinien (`befunde-1116-0006.md`); Stand A neu gesichert (`art/karte3/staende/karte-stand-a.json`, Zweig `claude/karte3-stand-a`). Offen mit Vorschlag: Markt auf das Raster legen, Rand der Baufläche zum Grün als Linie (eigener Bauzettel), Brücke am Stadthafen (nicht untersucht). Dev-Buch für 14. und 15.11. nachgezogen. **Nächster Schritt: Lieferung B (Häuser) – Bauzettel `bauzettel-karte3-schritt4-5.md`, vorher kurzer Bauzettel zum Okay.**
- **23:41 (Auftrag 2026-11-15-2340):** sieben Bildschirmfotos ohne Text (Stand A und B): Hof-Formen in Stand B, großer Hof-Streifen neben der Sonderfläche in der Altstadt, versetzte Linien an der Sonderfläche, Linienenden am Markt, Brücke am Stadthafen, Rand des Gewerbes zum Grün. Nur gesichtet, nichts geändert; Rückfrage, was je Bild gemeint ist.
- **22:51 (Auftrag 2026-11-15-2250, Nachricht 22:50):** Probe Fassung 4 vom Projektinhaber abgenommen bis auf zwei Stellen; beide behoben (`befunde-1115-2250.md`). **Die Stadt ist jetzt mit Fassung 4 gebaut = Stand A** (aktuelle Karte und Spieldatei; gesichert in `art/karte3/staende/karte-stand-a.json`, Zweig `claude/karte3-stand-a`). **Stand B** zum Vergleich (Mindesttiefe 12 m, Gasse, Hof ohne Zipfel; `TEILUNG=B`): `art/karte3/staende/karte-stand-b.json`; Vergleichsbild `art/karte3/probe-geometrie-ab.png`. Für dreieckige Blöcke kein Vorbild gefunden. **Nächster Schritt: Der Projektinhaber vergleicht A und B und entscheidet.**
- **22:26 (Auftrag 2026-11-15-2224, Nachricht 22:24, „1. nein 2. Passt … lets go“):** F1: 35 m nicht für Gewerbe, Hafen, Speicher; F2: Gang 6 m passt. Fassung 4 als **Probe** gebaut (eigene Funktionen in `geometrie.py`, Generator ruft sie nicht; Bild `art/karte3/probe-geometrie-f4.png`). Besser (tiefer 35 m 19 → 0, Keile 13 → 1), aber **nicht baureif**: zweiter Prüfer vor dem Zeigen fand durchgesteckte und zu flache Grundstücke, Riesen-Hof, Sackgang (`befunde-1115-2224.md`). Angehalten (Bauzettel Ablauf 5). **Nächster Schritt: vier Entscheidungen des Projektinhabers** (Mindesttiefe, Hof-Form, Gang öffentlich oder privat, dreieckige Blöcke), dann neuer Bauzettel.
- **22:17 (Auftrag 2026-11-15-2217, „Einverstanden mit beidem“):** Tiefe höchstens 35 m, große Reste als Hof-Grundstück, kleine an den Nachbarn (SB5). **Nächster Schritt: Okay zu `bauzettel-teilung-fassung4.md`** (Tiefe, Reste, Keile, gebogene Straße, Kopfzone nur an kurzer Seite; Fragen F1, F2). Danach: Prüfungen, Probe an 13 Stellen, zweiter Prüfer vor dem Zeigen, Okay, Stadt.
- **21:36 (Auftrag 2026-11-15-2136, Okay „Mach“):** gestückelte schwarze Linien an den Wegen in Platte West (Meldung 21:29) behoben: `flaechen.grenzen` Schritt 2 zeichnet Grenzen zwischen Blöcken nur bei direkter Berührung. F16 54 Linien/981 m → 21/147 m (Rest: andere Ursache, offen); Grenzen an Sonderflächen unverändert. Bild `art/karte3/pruef-platte-wege-2136.png`.
- **21:05 (Auftrag 2026-11-15-2105, Okay „Wir machen jetzt weiter, es reicht. Lass die Stadt bauen.“):** Teilung als Geometrie in der Stadt: `tools/karte3/geometrie.py` (ein Modul für Probe und Generator) in `flaechen.plan`; Karte und `dist/der-block-karte3.html` neu, Ladetest und Sturzkarte bestanden. Besser: offene Flächen 14 → 1, krumme Rückgrenzen 13 → 8. **Schlechter: 54 Dreiecke im Block, mehr Streifen, 38 offene Linienenden, 2 ohne Zugang.** Zweiter Prüfer: 25 Befunde (Keile, Endgrundstücke außerhalb min–max, Winkelhalbierende, Sehne an gebogener Straße). Alles in `befunde-1115-2105.md`, nichts behoben. Neuer Fehler F51 (Probe ohne Prüfer gezeigt). **Nächster Schritt: Entscheidung des Projektinhabers** (Rückgrenze gerade oder springend; Reste als eigenes Grundstück; Keile an Nachbarn), dann ein Bauzettel für alle Befunde zusammen.
- **20:41 (Auftrag 2026-11-15-2041, Okay „Ja mach..“):** SB5 als reine Geometrie, **nur Probe**: `tools/karte3/probe_geometrie.py` → `art/karte3/probe-geometrie.png` (neun gemeldete Blöcke, links heute, rechts Probe, Hamburg oben). Messung erfüllt: lückenlos (höchstens 1,5 m²), keine Überlappung, keine Streifen, jedes Grundstück an der Straße. Regel der Probe: Umriss bis zur Gehwegkante (höchstens 1 m vereinfacht); L-Form nur bei zwei Stücken ab 20 %; jeder Punkt zur nächsten gleich laufenden Straßenseite (= gerade Mittellinie); Schnitte rechtwinklig nur innerhalb der Straßenseite, Endgrundstücke reichen zur Querseite; Kopfzone ab 55 m im Blockrand. Stadt, teilung.py, flaechen.py, Karte, Spieldatei unverändert. **Nächster Schritt: Entscheidung des Projektinhabers am Bild**; erst danach zweiter Prüfer und Bauzettel für den Einbau.
- **20:37 (Frage):** „Wieso klappt so eine simple Aufgabe nicht?“ – Antwort: Raster statt Geometrie, dann geflickt; keine neue Regel nötig, SB5 reicht. Vorschlag: SB5 als reine Geometrie als Probe an den neun gemeldeten Blöcken, zum Okay. Der Vorschlag „L-förmige Blöcke“ bleibt unbeschlossen.
- **20:27 (Auftrag 2026-11-15-2027):** Vorbild für L-Blöcke: kein echter L-Block mit Flurstücken gefunden; Hamburg Neustadt gemessen (Straßengrundstücke rechtwinklig je Straße, Rest ein großes Grundstück). Regelvorschlag in `stadtbau-regeln.md`, Bauzettel Fassung 3 ergänzt (F19 Streifen, Ausgangswert 9) – zum Okay.
- **20:15 (Auftrag 2026-11-15-2015):** Regel „auch gemeldete Fehler nur mit Okay“, **Okay-Sperre** in der Abnahme, Drei-Flicken-Grenze (CLAUDE.md 3). Ursachen der Befunde nachgewiesen, nichts geändert: drei Ursachen im Code (`befunde-1115-2007.md`, „Ursachen, nachgewiesen“). Nächster Schritt: Bauzettel Fassung 3 um L-förmige Blöcke ergänzen, Okay abwarten.
- **20:08 (Auftrag 2026-11-15-2008):** neun weitere Befunde (`befunde-1115-2007.md`), nichts behoben; Vorschlag, die Ausnahme „gemeldete Fehler ohne Rückfrage“ zu streichen und eine Okay-Sperre in die Abnahme zu bauen – zur Entscheidung.
- **19:38 (Auftrag 1938, Meldungen 19:37 und 19:44):** Flicken von 18:22 zurückgenommen; Bauzettel Teilung Fassung 3 zum Okay.
- **17:58 (Auftrag 1758):** Meldung offene Grundflächen und helle Treppen – behoben (F15, `welt3.py`).
- **17:06 (Auftrag 1706):** Okay zur Probe, Stadt gebaut; Siedlung heißt „der 30er“; Suche im Netz (Leipzig Windmühlenstraße, Lübeck Depenau, Gründungsviertel).
- **16:00 (Auftrag 1600):** Linien müssen bis 0,5 m genau anschließen (F14/F14b neu, offene Enden 3 098 → 5 im Probebau); 50er als Wohnhof (SB8b); Kleinsiedlung Reutershagen als Vorbild für SB9 (Siedlung 11–20 m); Altstadt-Ecke bleibt 20 m.

## Vorbilder und Referenzen
Alles steht in **`docs/plan/stadtbau-regeln.md`** (Fassung 8): Regeln SB1–SB14 und SB8b mit Quelle, Ort im Code und Prüfung. Dazu die Abschnitte „Vorbildstädte“, „Auswertung der drei Altstadtkarten“ und „Auswertung der Katasterkarten“. Die Bilder liegen in `art/vorbilder/` (Liste in `art/vorbilder/LIESMICH.md`):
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
| Farbige Flächen mit dunklen Linien (Nutzung, Grundstücke) | Teilung nach Vorbild gebaut (15.11., 17:16); zwei bekannte Befundstellen als Sprungpunkt | Fehler – bitte melden |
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
