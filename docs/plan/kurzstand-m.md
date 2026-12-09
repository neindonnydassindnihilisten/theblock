# Kurzstand Strang M (Stand 09.12.2026, 06:53)

## Stand
- **M0 fertig** (Lauf H 09.12., 00:48–02:22; Ergebnis `docs/plan/pruefstand-m0.md`). **M0b offen:** Gegenproben-Läufe aller 57 Kerne (`python3 tools/pruefstand_mh.py mut --jobs 2`), nebenher in späteren Läufen (W-M0-2).
- **M1a fertig** (Lauf M 09.12., 02:18–04:59, Auftrag 2026-12-09-0218-m1): Aktionsschicht für die Kerne der Gesamtwelt.
  - Liste aller Handlungen aus den Entscheidungen 25.11./27.11.: `docs/plan/aktionen-liste.md` (107 Zeilen; je Quelle, Ort, Radius aus dem Kern, Kern-Aufruf, Ereignis, Folge; 34 Lücken als Lücke mit Paket). Erzeugt aus dem Kern: `node tools/aktionen_liste.cjs` (`--pruef` vergleicht).
  - Kern `src/k3/aktionen.js` (`K3.Aktionen3`): liest Orte aus D (Läden mit Tür, Telefone, Automaten, Verstecke, Wachen, Werkstätten, Händler, Tuner, Wohnungen, Halte, Treffs, Hehler, Fundstellen, Flohmarkt), bietet im Radius des Kerns an, ruft den Kern direkt auf (keine Knöpfe, keine eigenen Buchungen). Bauzettel `bauzettel-aktionen-mh.md`.
  - Spiel unverändert: Hauptfassung, Motor, Kerne, Karte nicht angefasst.
- **M1b fertig** (Lauf M 09.12., 05:18–06:53, Auftrag 2026-12-09-0519-m1b): Kampf, Leben, Inventar in der Aktionsschicht.
  - `src/k3/gesamt_c.js` (`K3.GesamtC3.haenge_an`) hängt die neun Kerne der Spur C wie die Probe-Dateien der Seite an (L, K, Sw, KR, C, Z, I, Wf, E); Unterschied Ermittlung-Tempo (W-M1-6).
  - 17 neue Handlungen: Essen, Krankenhaus, Verband, Schlagen, Schießen, Nachladen, Werfen, Waffe wählen, Waffe/Munition/Wurfwaffe kaufen, Geldbörse aufheben, Ausrüstung kaufen, Sturmhaube auf/ab, im Versteck ablegen/holen. Crews und Szenen „automatisch“ (wirken über Schlag/Schuss, W-M1-7). Wo der Kern seinen Ort selbst sucht, fragt die Schicht ihn (`frage`, W-M1-8). Liste jetzt 117 Zeilen, 96 gebaut.
- **M1c offen:** Einbau in die Hauptfassung (`MH_M=1`, Hinweis „[E] …“ am Ort, Sprungpunkte „Test: Aktion – …“, Ladetest, Sicherung `-vorher.html`).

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

## Abnahme
- `python3 tools/abnahme.py 2026-12-09-0519-m1b` (09.12., 06:52): Anforderungen 1–4 erfüllt, 5 offen (M1c). Rot nur fremde Daueranforderungen: Quellen-Check „verkehr“, Übergabe-Pfad, Startbefehl und Lesenachweis des laufenden H-Auftrags 2026-12-09-0548-h1.
- Früher: `python3 tools/abnahme.py 2026-12-09-0218-m1` (09.12., 05:00): Anforderungen 1–3 erfüllt, 4 offen (M1c). Rot bleiben nur fremde Daueranforderungen: Quellen-Check „verkehr“ (unten), Übergabe-Pfad (unten), Startbefehl und Lesenachweis des laufenden H-Auftrags „haeuser-innen“ (04:48, Lauf H läuft noch).

### Fremde Fehler (seit M0)
- Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert (Fragerunde 09.12.).
- Entscheidungsliste Zeilen 1950/1957: Uhrzeiten nach der letzten Änderung (Einträge 00:50/01:00 aus dem Projekt-Chat).
- Übergabe: Pfad `0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html` fehlt in der Übergabe.

## Fragen an den Projektinhaber
0. (M1) Taste für Handlungen: E für die oberste, 1–9 für die Liste (W-M1-5)? Kippbar bis M1c.
1. Wächter: `welt_motor.html` und alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, neuer Bezug)?
2. Fahrtest Teil 4: Schaden der Probe für diesen Teil abschalten (Regel im Spiel bleibt)?
3. Testzahlen an die Daten von D aus den Daten zählen (Vorschlag 6.6)?

## Sprungpunkte
- Keine neuen (M0 und M1a ändern das Spiel nicht; Sprungpunkte „Test: Aktion – …“ kommen mit M1c).

## Nächstes Paket
- **M1c** (Einbau in die Hauptfassung mit `MH_M=1`: Hinweis „[E] …“ am Ort, Taste nach W-M1-5, Sprungpunkte „Test: Aktion – …“, Ladetest, Sicherung `-vorher.html`; im Browser T aus den `window.__*`-Teilen wie gesamt_probe.js, dazu die C-Teile), dann U (U1–U3).
