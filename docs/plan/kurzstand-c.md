# Kurzstand Spur C „Leben, Kampf, Crews“ (Fassung 2, 29.11.2026, Lauf 4)

Zweig `claude/ausbau-kampf`. Plan: `docs/plan/ausbau-1127.md` (Abschnitt 2 Spur C, Abschnitt 3 Regeln, Nachträge 5 und 6). Anweisung: `docs/plan/ausbau-lauf-c.md`. Sperre: `docs/plan/auto-lauf-c.json`. Wahlen: `docs/plan/wahlen-c.md`. Lehren: `docs/plan/lehren-c.md` (LC1–LC11). Stopp: 29.11.2026 um 21:30 Uhr.

## 1. Stand der Pakete
| Paket | Stand | Belege |
|---|---|---|
| C1 Leben, Verletzung, Tod, Krankenhaus | fertig (Lauf 1–2) | `bauzettel-leben-ab.md`, `art/karte3/leben-test.txt` |
| C2 Nahkampf | fertig: 11 von 11, Gegenproben 225 von 225, Ladetest ok, zweiter Prüfer eingearbeitet | `bauzettel-nahkampf-ab.md` Fassung 2, `art/karte3/nahkampf-test.txt` |
| C3 Schusswaffen und Waffenhandel | fertig: 11 von 11, Gegenproben 253 von 253 (19 im Nachlauf nach neuen Fällen, 1 gleichwertig entfernt), Ladetest ok | `bauzettel-schusswaffen-ab.md` Fassung 2, `art/karte3/schuss-test.txt` |
| C4 Reaktionen auf Kampf | fertig: 7 von 7, Gegenproben 152 von 152 (15 im Nachlauf), Ladetest ok; Blöcke AUSBAU-C in `npc.js`, `polizei.js`, `npc2.js` | `bauzettel-kampfreaktion-ab.md` Fassung 2, `art/karte3/kampfreaktion-test.txt` |
| C5 Crews und Reviere | Kern Fassung 2 nach dem zweiten Prüfer, Prüfung 6 von 6, Ladetest ok; Gegenproben (190) siehe Abschnitt 6 | `bauzettel-crews-ab.md` Fassung 2, `art/karte3/crews-test.txt` |
| C6 Szenen am Straßenrand, C7 Heists | offen | – |

## 2. Sprungpunkte in der Probe-Spieldatei `dist/der-block-karte3-probe-c.html` (Gruppe „Neu zum Testen“)
- Test: Crews – Meile (Revier der [Crew Meile])
- Test: Crews – Hafenkneipe (Revier der [Crew Hafen])
- Test: Reaktionen – Markt (Zeugen, Panik, Meldung)
- Test: Reaktionen – Kiosk (Polizei schießt ab Stufe 2)
- Test: Schusswaffen – Hafenkneipe (kaufen, Munition)
- Test: Schusswaffen – Markt (schießen, Schrot nach Abstand, tot)
- Test: Nahkampf – Kiosk (Schläger und Messer: umstoßen, umhauen, Geldbörse) · Test: Nahkampf – Markt (Faust: wehren oder fliehen)
- Test: Leben – Apotheke (Verband) · Test: Leben – Imbiss (Essen) · Test: Leben – Krankenhaus (Behandlung, Wiedereinstieg)
Entwickler-Menü (H): „Leben (Probe)“, „Nahkampf (Probe)“, „Schusswaffen (Probe)“, „Reaktionen (Probe)“, „Crews (Probe)“. Alles Sichtbare ist Platzhalter (Zettel, Knöpfe); Mitglieder der Crews sehen aus wie alle Läufer.

## 3. Schnittstellen der Kerne der Spur (nur über diese benutzen)
- **Leben** `K3.Leben3` (`src/k3/leben.js`): `schaden(n, art, daten)`, `gesperrt()`, `liegt()`, `krankenhaus`, `heile`; Ereignis `spieler_verletzt`.
- **Nahkampf** `K3.Nahkampf3`: `waehle`, `nimm`, `schlag()`, `verletze(m, n, {art, waffe, d})` (von außen: Schuss), `liegt(m)`, `stand(m)` (Kopie!), `k` (Zustände je Läufer); Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`, `nahkampf_umgehauen`, `geldboerse_faellt`.
- **Schuss** `K3.Schuss3`: `gib`, `waehle`, `schiesse()`, `lade()`, `kaufe(w)`, `kaufe_munition(w)`, `munition(w)`, `haendler()`, `probelauf(...)`; Ereignisse `schuss`, `waffe_gekauft`.
- **Kampfreaktion** `K3.Kampfreaktion3`: `tat(art, x, y, daten)`, `z`, `ziel` (Einheiten im Visier); Taten `koerperverletzung`, `schuesse`, `toetung` (Auslöser `spieler`); Polizei schießt (`polizei_schuss`).
- **Crews** `K3.Crews3`: `revier(x, y)`, `mitglied(m)`, `nimm_auf(m, crew, waffe)`, `respekt(c)`, `setze(c, wert)`, `haltung(c)`, `angreifer`, `vergeltung`; Ereignisse `crew_respekt`, `crew_angriff`, `gefahr` (Auslöser `crew`).
- Alle über `verknuepfe({ W, F, N, N2, K, L, P, Q, G, Wi, daten, im_auto })` – dieselbe Verknüpfung in Probe und Prüfung (F58).
- Bestehende Kerne (Geld, Wirtschaft, Polizei I/II, NPC I/II): siehe Fassung 1 dieses Kurzstands in der git-Geschichte (Commit a8b406f) und die Köpfe der Dateien.

## 4. Bauen und prüfen
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_C=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/<leerer-ordner> --aus dist/der-block-karte3-probe-c.html` (der Bauordner wird geleert). Eigener Teil in `welt3.py` zwischen `# AUSBAU-C Anfang` und `# AUSBAU-C Ende`.
- Prüfung je Kern: `node test/k3-<system>.cjs [--ohne-gegenproben]` (Systeme der Spur: leben, nahkampf, schuss, kampfreaktion, crews); Ladetest aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-<system>-welt.cjs`.
- Teil-Lauf von Gegenproben (nur ausgewählte Zeilen): Muster in `/tmp/claude-0/c/mutsub.cjs` (nicht im Projekt; bei Bedarf neu schreiben: Zeile anwenden, Prüfung mit `--mutation --kern <datei>` starten, „ROT:“ lesen).
- Hauptspieldatei unverändert: `git diff --quiet f9005ac -- dist/der-block-karte3.html src/k3/fahren.js src/k3/verkehr.js tools/welt_motor.html alt && echo unveraendert`.
- Start: `python3 tools/start.py <system> <auftrag-id>`; Abnahme: `python3 tools/abnahme.py`; Stand hochladen: `python3 tools/ausbau_c_stand.py "<Nachricht>" [--paket …] [--notiz …] [--frei] [--erledigt …] [--naechstes …]`.

## 5. Regeln, die sich in Lauf 4 bewährt haben
1. Gegenproben-Läufe dauern 1–2 Stunden: im Prüfmodus beim ersten Rot abbrechen (LC7); nicht erkannte Zeilen danach einzeln nachlaufen lassen; gleichwertige mit Begründung aus der Datei nehmen.
2. Herzschlag mindestens alle 30 Minuten hochladen, auch während Prüfläufen (LC11). Arbeit aus einem Arbeitsbaum zum Herzschlag sichern.
3. Ereignisse eine Runde später lesen (LC6); künstliche Ablehnungen nur für die geprüfte Meldung (LC9).
4. Werte mit Schwellen in ganzen Schritten abklingen lassen (LC10).
5. Zweiter Prüfer findet jedes Mal Lücken (C1–C5: 30, 28, 20, 18 grüne Varianten) – erst danach gilt ein Paket als fertig.
6. Ein Fall mit dem Spieler „jede Runde neu hingestellt“ verdeckt Bewegungsfehler (Befund C5/1): mindestens ein Fall mit stehendem Spieler.

## 6. Gegenproben C5
Siehe `art/karte3/crews-test.txt` (wird vom vollen Lauf geschrieben) und den Abschnitt „Schlussstand“ unten.

## 7. Fragen an den Projektinhaber (alles kippbar, Wahlen in `wahlen-c.md`)
1. Rettungswagen sichtbar (statt „nach 60 s abgeholt“)?
2. Wurf- und Sprengwaffen (Molli, Granate, Raketenwerfer)?
3. Tote bleiben in der Liste der Benannten von NPC II (höchstens 3000) – braucht NPC II ein „vergessen“?
4. Polizisten zu Fuß, Aussteigen, Schüsse ins Auto (heute schießt die Polizei aus dem Wagen und nie ins Auto)?
5. Stärke der Polizei und der Crews (Trefferchance, Schaden, wie viele zugleich)?
6. Vier Kampfstile wie in San Andreas / Sleeping Dogs?
7. Hehler und Waffenhändler mit Spur A abgleichen?
8. Crews: Sprühen und Blöcke erobern; Namen, Farben, Bosse; Mitglieder im Bild erkennbar (Motor); Schutzgeld und Aufträge.
9. Wie nah soll ein Angreifer ohne Waffe kommen; sollen Crew-Mitglieder bei der eigenen Gefahr in NPC I ganz ausgenommen werden?

## 8. Nächstes Paket
C6 Szenen am Straßenrand (Prügelei, Streit, Überfall unter Leuten; `erfahrungen.md` 12 und 13) – Verbindungsplan → Bauzettel → Prüfung zuerst.

## Grenzen der Spur
Nicht ändern: `dist/der-block-karte3.html`, `src/k3/fahren.js`, `src/k3/verkehr.js`, `tools/welt_motor.html`, `alt/`, `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md`. Gemeinsame Dateien nur an Stellen „AUSBAU-C Anfang/Ende“. Keine Namen, Sprüche, Slang, Designs (nur `[Platzhalter]`), keine fal-Bilder, nichts online, nichts ins claude.ai-Projekt, keine Prüfer lockern, Abnahme und Quellen-Check nicht umgehen.
