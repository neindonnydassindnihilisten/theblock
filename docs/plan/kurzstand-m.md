# Kurzstand Strang M (Stand 09.12.2026, 00:22 – angehalten)

**Angehalten durch den Projektinhaber, 09.12., 00:21** („Stoppe alles bis wir rausgefunden haben warum du diese Info nicht hast“ – Anlass: Kesselhaus als ausbaubare Basis fehlte im Wissen). Nichts neu starten, bis der Projektinhaber es freigibt.

## Stand
- Lauf 1 (begonnen 09.12., 00:18), Paket **M0 angefangen, nicht fertig**.
- Fertig geschrieben, aber nicht geprüft: `tools/pruefstand_mh.py` (Prüfstand: `liste`, `node`, `mut`, `welt`; Ergebnis nach `art/karte3/pruefstand-m0/ergebnis.json`) und der Bauzettel `docs/plan/bauzettel-pruefstand-mh.md`.
- Noch nicht gemacht: Auftrag 2026-12-09-…-m0 in `auftraege.json`, System `pruefstand` in `quellen.json`, `start.py`; die Läufe selbst; Gruppen-Hilfe (6.4) und „Wagen heil“ im Fahrtest (6.5). Kein Test und kein Kern geändert.
- Der angefangene Rechentest-Lauf wurde beim Stopp abgebrochen; seine Teilausgaben sind gelöscht (kein Ergebnis gilt).

## Gemessen
- Ladetest der Hauptfassung `dist/der-block-spiel-raster-stadt.html`: **LADETEST: ok**, 1 min 49 s (09.12., 00:2x). „Neu zum Testen“ dort = 10 Punkte „Test: Spiel – …“.
- `pruefstand_mh.py liste`: 87 Rechentests, 57 Gegenproben-Läufe, 52 Welttests (mit Ladetest); 4 Ausnahmen mit Grund.

## Hinweis für den nächsten Lauf
- Im Container liegt das Projekt unter `/home/user/theblock`; viele Tests verweisen fest auf `/home/claude/theblock` → Verweis anlegen (`ln -sfn /home/user/theblock /home/claude/theblock`).
- Weiter bei M0 laut Bauzettel, sobald freigegeben.
