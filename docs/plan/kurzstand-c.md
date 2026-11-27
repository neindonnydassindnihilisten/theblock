# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 1, 27.11.2026, Lauf 1 – nach dem Lesen, vor dem ersten Paket)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, Abschnitt 3 Regeln). Anweisung: `docs/plan/ausbau-lauf-c.md`. Sperre: `docs/plan/auto-lauf-c.json`. Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md`. Stopp: 28.11.2026, 21:30.

## 1. Stand
- Gelesen in Lauf 1 (ganz): `ausbau-1127.md`, `CLAUDE.md`, `uebergabe-gamedesign.md` 1–9 und Anhang E, Fehlerliste (F1–F23 Tabelle, F24–F80 Titel, F56–F80 Text), `gamedesign-1125.md` 1–3 (Fragerunden, Nachträge, Wahlen Lauf 1–2 im Wortlaut, übrige Wahlen nur Überschriften), `verbindungen.md`, `erfahrungen.md`, `re3-studie.md`, `gta2-studie.md`, `vorbilder.md`, `pruefer-vorlage.md`, `src/k3/fundament.js`, Köpfe und Schnittstellen von `geld.js`, `polizei.js`, `polizei2.js`, `npc.js`, Bauweg `tools/karte3/welt3.py` (Probe-Teil), `polizei2_probe.js`, Prüfung und Gegenproben Polizei II als Muster.
- Pakete: C1 Leben, Verletzung, Tod, Krankenhaus – **als Nächstes**. C2–C7 offen.

## 2. Schnittstellen der benutzten Kerne (nur über diese benutzen)
- **Fundament** `K3`: `Welt` (`melde_an(name, stufe, system)`, `schritt()`, `laufe(spielsek)`, `laufe_echt(s)`, `pruefsumme()`, `spieler {x,y,blick,tempo}`), Stufen `uhr, ereignisse, stufen, stadt, leute, verkehr, bewegung, folgen`; `SCHRITT` 1/30 s, 1 echte s = 30 Spielsekunden; `Ereignisse.melde(art, {x,y,reichweite,dauer,von,daten})` (wirkt in der nächsten Runde, Grenze 200 je Spielminute), `hoere(fn, arten)`; `Plaetze`; `Zufall` (eigener Strang je System über `melde_an`), `wuerfel(...)`.
- **Geld** `K3.Geld3`: Beträge in Pfennig; `topf(id, art, besitzer)`, `stand(id)` (gibt den Topf selbst zurück – Vorher-Werte als Zahl kopieren, F69), `bezahle(nach, b, {grund, nurSauber})`, `buche(von, nach, b, grund, {wie})`, `verliere_bar('tod')` (Bargeld vergeht an der Senke „tod“, Ereignis `geld_verloren`), `verliere_bar('ueberfall', an)`, `schoepfe(nach, b, sorte, quelle)` nur Quellen `start, entwickler, auswaerts`. Spieler-Bargeld: Topf `sp:bar` (`s` sauber, `w` schwarz). Kassen der Läden: `kasse:<Laden-id>`.
- **Polizei I** `K3.Polizei3`: `tat({nr, art, x, y, daten})`, `meldung(T, 'zeuge'|'polizei', gesehen, einheit)`, `fahndung {stufe, beschreibung, ort}`, `einheiten`, `lage(u)`, `frei(x1,y1,x2,y2)` (Wände), `ende(...)`.
- **Polizei II** `K3.Polizei2K3`: `inventar {waffen: [], ware}` (Platzhalter-Inventar; Festnahme zieht es ein), `gewahrsam`, `drin`, `festnahme()`, `kaution()`, Ereignisse `festnahme`, `freigelassen`; Daten `art/karte3/polizei2-daten.json` (Wache, Unterschlupfe, Kleidungsläden, Werkstätten).
- **NPC I/II** `K3.Npc3`, `K3.Npc23`: Ereignisarten in `ARTEN` (hören, sehen, Schwere, Klasse), `verarbeite(...)`, `frei()` (Wände); NPC II `mag`, Gerücht je Viertel.
- **Probe-Seite:** Kerne hängen als `window.__geld()`, `__polizei()`, `__polizei2()`, `__npc()`, `__npc2()`, `__betriebe()` an der Seite; Figur `window.__sp` (`x, z`), Welt `W.spieler` (`x, y`); Knöpfe in `#devknoepfe`; Zettel `div.zettel`.
- **Daten:** `art/karte3/wirtschaft.json` (327 Läden, darunter 11 Apotheken mit Tür), `lage.json` → `sonderflaechen` (Krankenhaus Nordvorstadt, Ring [1409,560,1604,800]; Hospital (Stift) Altstadt), `gehwege.json` (Punkte, Kanten, Türen), `polizei-daten.json`, `polizei2-daten.json`, `geld-orte.json`, `daten/preise.json`, `daten/erfahrung-altes-spiel.json`.

## 3. Bauen und prüfen
- Probe-Spieldatei der Spur (Bauweg wie die Gamedesign-Probe, zusätzlich `AUSBAU_C=1`): `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/c-arb --aus dist/der-block-karte3-probe-c.html`. Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]`; Gegenproben in `test/k3-<system>-mutationen.cjs`; Ladetest `node test/k3-<system>-welt.cjs` aus einem Arbeitsordner.
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Start: `python3 tools/start.py <system> <auftrag-id>`; Abnahme: `python3 tools/abnahme.py`.
- Flacher Klon (F78): Tests alter Kerne vergleichen mit alten Commits; vor dem Nachmessen `git cat-file -t <commit>`, sonst `git fetch --deepen=60 origin claude/ausbau-kampf`.

## 4. Regeln, die sich bewährt haben (Anhang E der Übergabe, verdichtet)
1. Gegenproben sind **Mutationen des Kerns** in eigener Datei, je Regel und je Zahl aus REGELN mindestens eine; höchstens 2 zugleich; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt; vor dem Lauf prüfen, dass sie überhaupt eine Zahl ändert; der unveränderte Kern gibt im Mutationsmodus „ROT:“ leer aus; gleicher Modus wie der Vergleichslauf (F65, F68, F71–F73).
2. **Sollwerte in einer eigenen Tabelle des Tests**, nie aus Feldern des Kerns; wird eine Prüfung rot, Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben (F56, F66).
3. Prüfung **vor** dem Kern, Ausgangswert als Datei (F60, F73); jeder Fall einer Berichtigung am alten Kern einzeln rot (F79).
4. Jeder Fall prüft zuerst, dass er etwas enthält („Fall leer“ = rot); Vorher-Werte als Zahl kopieren; eigene Welt und eigene Kopie der Daten je Fall; zählen über Zähler (F69, F71, F72, F80).
5. Zeitregeln mit Ober- und Untergrenze und mit Einstieg mitten im Zustand; Grenzen beidseitig knapp; Sichtregeln in allen Zuständen; „nie passieren darf“ mit dem Spieler nah, aber unsichtbar (F70, F77).
6. Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten; Langläufe über mindestens zwei volle Kreisläufe (F67).
7. Abhängigkeiten als Übergabe, nicht über Pfade (F68). Ein Kern, der einen geprüften Kern nutzt, prüft dessen Gleichlauf mit und ohne sich.
8. Ladetest zu jedem Kern, der den Spieler bewegt (die Bildschleife überschreibt Werte, die Node nie überschreibt); der Ladetest startet am Tag 0.
9. Jeder Zustand des Spielers (Fahrgast, drinnen, Gewahrsam, neu: bewusstlos/Krankenhaus) mit allen Kernen prüfen, die ihn lesen (F75).
10. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung. Befunde sind Fehler.
11. Sprungpunkte im selben Bau anlegen und in der Spieldatei suchen (`grep -o '"Test: …'`), bevor etwas darüber gesagt wird; Texte gegen den Kern lesen (F64, F80).
12. Neue Kommentare nur auf eigene Zeile, danach `node --check` (F59). Uhrzeiten nur aus `date` (F25, F63).
13. Tests auf denselben Daten wie die Spieldatei (F58).

## 5. Grenzen der Spur
- Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“.
- Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.

## 6. Nächstes Paket
C1 Leben, Verletzung, Tod, Krankenhaus: Verbindungsplan → `bauzettel-leben-ab.md` → Prüfung `test/k3-leben.cjs` zuerst → Kern `src/k3/leben.js` → Probe `dist/der-block-karte3-probe-c.html` → zweiter Prüfer.
