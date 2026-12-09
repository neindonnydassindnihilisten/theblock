# Kurzstand Strang M (Stand 09.12.2026, 11:1x – U1b fertig)

## Stand
- **M0 fertig** (Lauf H 09.12., 00:48–02:22; `docs/plan/pruefstand-m0.md`). **M0b offen:** Gegenproben-Läufe aller 57 Kerne (`python3 tools/pruefstand_mh.py mut --jobs 2`), nebenher (W-M0-2).
- **M1 fertig** (M1a Aktionsschicht-Kern, M1b Kampf/Leben/Inventar, M1c Einbau mit Taste E und Menü L; Einzelheiten unten und in `bauzettel-aktionen-mh.md`).
- **U1b fertig** (Lauf M 09.12., 10:18–11:1x, Auftrag 2026-12-09-1019-u1b, Bauzettel `bauzettel-betrag-mh.md`; Wunsch 09:41 „simples Menü zum anpassen“): Betragsmenü.
  - Die sechs Geld-Handlungen (abheben, einzahlen, ins/aus Versteck, Fach einlegen/leeren) haben im Menü L je einen Eintrag „… – Betrag wählen …“ → Betragszeile: W/S bzw. ↑/↓ ± Schritt, A/D bzw. ←/→ ± 100 DM, Q höchstens, **Enter** ausführen, Esc/Rücktaste zurück; Zeilen klickbar. Gebühr am fremden Automaten sichtbar; Höchstwert 0 = „nichts möglich“, Enter fragt den Kern nach dem Grund (W-U1b-1…3).
  - Grenzen in `aktionen_schicht.js` (Block BETRAG, aus Töpfen und Regeln der Kerne), Zeile in eigener Datei `tools/karte3/betrag_schicht.js` (vor spiel.js eingebaut, Mauswächter vor der Kampfprobe), `spiel.js` nur 4 Haken + `MK`. Feste Varianten der sechs entfernt. Kerne unverändert.
  - Sprungpunkt „Test: Aktion – Betrag am Geldautomaten“ (eigene Bank mit Schalter) in „Neu zum Testen“.
- **U1 fertig** (Lauf M 09.12., 08:18–09:2x, Auftrag 2026-12-09-0818-u1, Bauzettel `bauzettel-menue-mh.md`): Hauptmenü und Pause.
  - Kern `src/k3/menue.js` (`K3.Menue3`, ohne Seite): Menü-Automat (haupt, spiel, pause, einst, laden, seite, frage, beendet, warte_taste), Einstellungen (Auflösung 100/75/50 %, Lautstärke, stumm, Startsicht, Tasten mit Tausch; Esc/1–4 fest, Tasten anderer Schichten gesperrt), Seitenbuch (jede Speicherung eine Seite, alle Reste bleiben, die jüngsten 4 voll).
  - Schicht `tools/karte3/menue_frueh.js` (erstes Skript nach `<body>`: Tasten- und Mauswächter, Ton-Regler, `window.__pause`) und `menue_schicht.js` (Blatt, abgerissene Seite mit Resten, Befehle; Hülle um `Sp.speichere`, auch Handlung „Speichern“ und Probe A11 werden Seiten). `welt3.py` MH-M U1: Haken `if(!window.__pause)schritt(dt)` und Auflösungsfaktor im Motor beim Bau, 2 Sprungpunkte.
  - Datei startet im Hauptmenü (Welt steht); Esc = Pause; Speichern nur nach den Regeln von A11 (eigene Wohnung); Laden in der frischen Welt direkt, sonst Neuladen (`#menue-laden=<nr>`, `#menue-neu`).
  - Unter Automatisierung ist das Menü aus, außer `?menue=1` (W-U1-1) – die alten Welttests laufen unverändert.
  - Hauptfassung neu gebaut mit `MH_M=1 MH_H=1` (sha1 0593f6da03b0), Ladetest ok.

## Gemessen (U1b)
- Welttest `test/k3-betrag-welt.cjs` (BW0–BW8, rund 4 min, aus `/tmp/test-m`, mit `?menue=1`): Ausgangswert auf der Hauptfassung vor U1b 0 von 8 bzw. Fassung 2 (`art/karte3/betrag-welt-ausgangswert.txt`); jetzt **9 von 9** auf Probe (`art/karte3/betrag-welt.txt`); Gegenproben **13 von 13** (`art/karte3/betrag-welt-gegenproben.txt`). Alter Welttest `k3-aktionen-welt.cjs` auf der Hauptfassung **8 von 8** (AW7: leere Betragsvariante an fremden Orten erlaubt, W-U1b-4). Ladetest der Hauptfassung ok (`art/karte3/betrag-ladetest.txt`).
- Zweiter Prüfer: 14 Befunde, 12 behoben, 1 teilweise (Leertaste, „Menü von außen geschlossen“ ungeprüft), 1 offen (Fußzeilen nennen feste Tasten trotz Umbelegung – alle Menüs, U2). LM20–LM22.
- fal-Bilder U1b: 0 von 5.

## Gemessen (U1)
- Node `node --max-old-space-size=6000 test/k3-menue.cjs` (MN1–MN7, ~5 s; mit echter Welt aus D der Hauptfassung): Ausgangswert 0 von 7 (`art/karte3/menue-ausgangswert.txt`), jetzt **7 von 7**; Gegenproben `test/k3-menue-mutationen.cjs` **21 von 21** (eine gleichwertige ersetzt, LM13).
- Welttest `test/k3-menue-welt.cjs` (MW0–MW7, ~3,5 min, aus `/tmp/arb-m`): Ausgangswert auf der alten Hauptfassung 0 von 7; jetzt **8 von 8** auf Probe und Hauptfassung (`art/karte3/menue-welt.txt`); Gegenproben start, pause, tasten, seite, aufl (`art/karte3/menue-welt-gegenproben.txt`).
- Ein Spielstand ≈ 0,58 MB (Wirtschaft 320 KB, Geld 179 KB) → 4 volle Seiten.
- Zweiter Prüfer: 25 Befunde, behoben (Bauzettel Abschnitt „Zweiter Prüfer“; LM17–LM19). Ungeprüft: Esc bei gefangener Maus (Pointer-Lock) und Esc in der Drinnen-Ansicht.
- fal-Bilder U1: 0 von 5.

## Gemessen (M1c)
- Welttest `test/k3-aktionen-welt.cjs` (Playwright, AW0–AW7, rund 4 min; aus `/tmp/arb-m`): Ausgangswert auf der alten Hauptfassung 0 von 8 (`art/karte3/aktionen-welt-ausgangswert.txt`); jetzt **8 von 8** (`art/karte3/aktionen-welt.txt`). AW2: an allen 6 Sprungpunkten Ort-Angebote der Seite = Node (gesamt.js + gesamt_c.js auf D derselben Datei).
- Gegenproben (`--gegenprobe=<art>`): hinweis, e, menue, teil, ort, kampf, variante, feilschen, direkt – Beleg `art/karte3/aktionen-welt-gegenproben.txt`.
- Zweiter Prüfer: 17 Befunde, alle behoben (u. a. Feilschen nicht in 50-Pf-Schritten, Beträge nicht wie die Probe, E hätte „Betrieb kaufen“ ausgelöst, Menü-Eintrag wirkte am nächsten statt am gezeigten Ort, Test an vier Stellen zahnlos – LM14–LM16).

## Gemessen (M1b)
- `node --max-old-space-size=6000 test/k3-aktionen.cjs` (A1–A8, rund 6 min ohne Gegenproben): Ausgangswert auf aktionen.js vom Stand M1a 6 von 8 (A1, A8 rot; `art/karte3/aktionen-m1b-ausgangswert.txt`); jetzt **8 von 8 grün** (`art/karte3/aktionen-lauf.txt`); Gegenproben **34 von 34 wie erwartet** (33 + Vergleichslauf; eine gleichwertige ersetzt, LM13; `art/karte3/aktionen-gegenproben.txt`). Ganzer Lauf mit Gegenproben rund 65 min.
- A8 Zusammenspiel: Schlag auf Crew-Mitglied → Respekt 0 → −5; Schlag in eine Prügelei → Szene gestört; im Krankenhaus kein Schlag, nach der Entlassung wieder; Wurfwaffen zählen ins Gewicht, Gewichtsgrenze am Waffenkauf, Polizei II zieht ein, Liegende schweigen.
- Zweiter Prüfer: 16 Befunde, alle behoben (Bauzettel Abschnitt 8); offen nur „Börse hinter einer Wand“ ohne Gegenprobe.

## Gemessen (M1a)
- `node --max-old-space-size=6000 test/k3-aktionen.cjs` (A1–A7, rund 4 min ohne Gegenproben): Ausgangswert ohne Kern 0 von 7 (`art/karte3/aktionen-ausgangswert.txt`); jetzt **7 von 7 grün** (`art/karte3/aktionen-lauf.txt`); Gegenproben **20 von 20 wie erwartet** (19 rot, Vergleichslauf ROT leer; `art/karte3/aktionen-gegenproben.txt`).
- A2: jede gebaute Handlung am echten Ort ausgeführt, Folge im Zustand nachgewiesen, Gegenlage (weit weg, frische Welt) abgelehnt. A3: Ereignisse kommen an. A4: am Rand innen angeboten und vom Kern nicht als „zu weit“ abgelehnt, 1 m außen nicht angeboten (51 Handlungen, bis 4 Orte je Art). A5 keine Seitenzugriffe, A6 keine Buchungen und `G.pruefe()` = 0, A7 Gleichlauf.
- Gegenproben: 19 verfälschte Fassungen (`test/k3-aktionen-mutationen.cjs`, darunter eine im Kern `polizei2.js`) – jede muss rot werden.
- Zweiter Prüfer: 27 Befunde, eingearbeitet bis auf die drei unter „offen“. Danach durch Messausgabe und Gegenproben selbst gefunden: sieben schwache Prüfstellen (LM8–LM10) und ein echter Fehler im Kern (16 Überall-Handlungen verdrängten die Orte aus der Liste, LM9) – alle behoben.

## Offen (M1a)
- **Auto klauen** wird überall angeboten: `autoklau.js` hat keine Abfrage „Wagen in Reichweite“ (W-M1-4). Der Kern lehnt zu weit selbst ab.
- A4 zählt übersprungene Fälle (Ort liegt nicht 1 m außen frei) noch nicht sichtbar mit (LM8, Regel) – nachziehen in M1c.
- Liste zeigt höchstens 12, je Handlung das nächste Ziel (W-M1-1); Orte draußen während Fahrt/drinnen/Gewahrsam aus (W-M1-2).

## Für jeden Lauf
- Projekt liegt unter `/home/user/theblock`; Tests verweisen auf `/home/claude/theblock` → `ln -sfn /home/user/theblock /home/claude/theblock`.
- Klon vertiefen (Wächter brauchen alte Commits, F78): `git fetch --filter=blob:none --unshallow origin claude/project-thread-u7fbq2`.
- `start.py` mit `TZ=Europe/Berlin` aufrufen (sonst Stempel in UTC, Abnahme sieht keinen Start nach dem Auftrag).
- Tests schreiben Ausgaben ins Projekt (`art/karte3/*probelauf*.json`, Bilder in `art/karte3/innen/`): vor dem Commit `git checkout -- art/karte3/` für alles, was nicht zum Paket gehört.

## Fragen an den Projektinhaber
0000. (U1b) Betragsmenü so lassen (Enter führt aus, Start 100 DM bzw. „alles“, Waschen/Bestechen fest, kein Eintippen; W-U1b-1…3)?
000. (U1) Start im Hauptmenü, Esc = Pause, Speichern nur in der eigenen Wohnung (bis das Kesselhaus kommt), 4 ladbare Seiten, alle Reste am Rand (W-U1-1…9) – so lassen? Aussehen nur als Platzhalter (Papier, keine Bilder) – sollen Bilder kommen (fal, bis 5)?
00. (M1c) beantwortet 09.12., 09:41: Taste E bleibt so (W-M1-9); Beträge über ein einfaches Menü zum Anpassen (→ U1b).
1. **Beantwortet 09.12., 09:41: Ja** (entscheidungen.md) – Wächter: `welt_motor.html` und alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, neuer Bezug)?
2. **Beantwortet 09.12., 09:41: Ja** – Fahrtest Teil 4: Schaden der Probe für diesen Teil abschalten (Regel im Spiel bleibt)?
3. **Beantwortet 09.12., 09:41: Ja** – Testzahlen an die Daten von D aus den Daten zählen (Vorschlag 6.6)?

## Sprungpunkte
- U1b: „Test: Aktion – Betrag am Geldautomaten“ (Neu zum Testen).
- U1: „Test: Menü – Pause und Einstellungen“, „Test: Menü – Speichern als Seite“ (Neu zum Testen). Das Hauptmenü erscheint beim Öffnen der Datei.
- M1c: „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“.

## Abnahme
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1019-u1b` (11:12): Anforderungen 1–3 erfüllt. Rot nur fremde Daueranforderungen (Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert; Übergabe-Pfad AKTUELL_2026-12-07; Start und Lesenachweis des laufenden Auftrags H1b).
- U1b: Hauptfassung sha1 0886a10a4b9c (F1, P, M1, U1, H1c, U1b) als AKTUELL_2026-12-09 im Projekt, H1c-Stand umbenannt in `2026-12-09-1040_hauptspiel-raster-stadt-h1c.html`, README nachgezogen.
- Gemeinsamer Startstempel `docs/plan/start.json` gilt für beide Stränge (eine Datei, ein Stempel): beim Zusammenführen zählt der jüngste; vor der eigenen Abnahme `start.py` noch einmal laufen lassen, danach den Stempel des laufenden anderen Laufs nicht überschreiben.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-0818-u1` (09:19): Anforderungen 1–4 erfüllt. Rot nur die zwei bekannten fremden Daueranforderungen (Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert; Übergabe-Pfad AKTUELL_2026-12-07).
- Hauptfassung sha1 0593f6da03b0 im Projekt als AKTUELL_2026-12-09 (M1-Stand umbenannt in `2026-12-09-0757_hauptspiel-raster-stadt-m1.html`), README nachgezogen.

## Nächstes Paket
- **U2** (HUD und Meldungen: Geld nur bei Änderung + Portemonnaie, Armbanduhr der Figur statt Daueranzeige, Fahndung, Leben, Waffe; Meldungen; Aktionsanzeige), dann **U3** (Stadtplan mit festen Straßen-/Viertelnamen als Platzhalter, Minikarte, Ping nur Karte/Radar, Telefon, Inventar, Statistikseite im Pausenmenü), dann K1–K4.
- Bau in einen eigenen, leeren Ordner – der Bau leert ihn (LM20). Bau der Hauptfassung (rund 45 s): `env MH_M=1 MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.
