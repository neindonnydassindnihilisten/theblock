# Kurzstand Strang M (Stand 09.12.2026, 02:22)

## Stand
- **M0 fertig** (gemacht vom H-Lauf 09.12., 00:48–09.12.2026, 02:22, Auftrag 2026-12-09-0048-m0; Status „teilweise“ nur wegen M0b). Ergebnis: `docs/plan/pruefstand-m0.md`.
- **M0b offen:** Gegenproben-Läufe aller 57 Kerne (`python3 tools/pruefstand_mh.py mut --jobs 2`), je Kern ein ganzer Testlauf pro Gegenprobe – viele Stunden; nebenher in späteren Läufen (Wahl W-M0-2).
- Nächstes Paket Strang M: **M1** Aktionsschicht (Plan Abschnitt 4).

## Gemessen
- 140 Prüfungen auf `dist/der-block-spiel-raster-stadt.html`: vorher 66 grün, nachher 102 grün, 38 rot – jede rote mit Ursache oder „nicht gefunden“ (Tabelle in pruefstand-m0.md).
- Rot bleiben: 21 Wächter (Motor seit 9873efd geändert), Folgen der Daten von D (taxi T2, polizei P5/P10, lieferwagen, npc N4, npc2 B8, lieferwagen-welt, vorfuehrung-welt), schon vorher rot (gesamt G7, geldleiter GL3/GL4, verkehr, verkehr-motor, polizei2-welt), Spielfassung (ui-welt: Fenster startet zu), Totalschaden in Fahrtest Teil 4, Daten (bilder-welt hinterhaus); Ursache nicht gefunden: gesamt-welt (Messen nicht zuletzt, Endhalt Linie 1), innen-nahtlos-welt Y4 (Nachbarn nicht geschnitten), npc-welt (Kiosk Fall leer), oepnv-welt (Fahrschein nicht gekauft).
- Gegenproben: Gruppen-Hilfe (Name, Gruppe), fahren/ecke --gegenprobe, k3-gruppe-pruef --gegenprobe: alle schlagen an (`art/karte3/pruefstand-m0/nachher/gegenproben/`).

## Für jeden Lauf
- Projekt liegt unter `/home/user/theblock`; Tests verweisen auf `/home/claude/theblock` → `ln -sfn /home/user/theblock /home/claude/theblock`.
- Klon vertiefen (Wächter brauchen alte Commits, F78): `git fetch --filter=blob:none --unshallow origin claude/project-thread-u7fbq2`.
- `start.py` mit `TZ=Europe/Berlin` aufrufen (sonst Stempel in UTC, Abnahme sieht keinen Start nach dem Auftrag).
- Tests schreiben Ausgaben ins Projekt (`art/karte3/*probelauf*.json`, Bilder in `art/karte3/innen/`): vor dem Commit `git checkout -- art/karte3/` für alles, was nicht zum Paket gehört.

## Abnahme (fremde Fehler, nicht von M0)
- Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert (Fragerunde 09.12.).
- Entscheidungsliste Zeilen 1950/1957: Uhrzeiten nach der letzten Änderung (Einträge 00:50/01:00 aus dem Projekt-Chat).
- Übergabe: Pfad `0-spielversionen/AKTUELL_2026-12-07_hauptspiel-raster-stadt.html` fehlt in der Übergabe.

## Fragen an den Projektinhaber
1. Wächter: `welt_motor.html` und alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, neuer Bezug)?
2. Fahrtest Teil 4: Schaden der Probe für diesen Teil abschalten (Regel im Spiel bleibt)?
3. Testzahlen an die Daten von D aus den Daten zählen (Vorschlag 6.6)?

## Sprungpunkte
- Keine neuen (M0 ändert das Spiel nicht; Hauptfassung unverändert).
