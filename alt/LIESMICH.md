# alt/ – das alte Spiel, eingefroren am 13.11.2026

Hier liegt alles, was vor dem neuen Motor entstanden ist: das alte Spiel (Fassungen 1 bis 82, online Fassung 55) mit Code, Bildern, Tests, Werkzeugen, Docs und Karte 1.

**Regeln**
- Nichts hier wird weiterentwickelt. Aus diesem Ordner wird kein Code ins neue Spiel übernommen.
- Die Spielideen, Regeln, Zahlen und Lehren daraus stehen in `../docs/plan/erfahrungen.md`; die Preise in `../daten/preise.json`; alle Tabellen in `../daten/erfahrung-altes-spiel.json`.
- Der Abnahme-Check der neuen Seite prüft, dass `src`, `art`, `tools` und `build.mjs` hier unverändert bleiben (Marke `alt-getrennt-1113` in git) und dass nichts Neues hierher verweist.
- Der Stand unmittelbar vor der Trennung ist in git als `vor-trennung-1113` markiert.

**Inhalt**
| Ordner | Was |
|---|---|
| `CLAUDE-alt.md` | die alte Projektübersicht mit jeder Fassung im Wortlaut (1.194 Zeilen) |
| `src/`, `build.mjs` | 40 Module und der Bau des alten Spiels |
| `art/` | alle Bilder des alten Spiels (alter Stil), dazu Karte 1 (`art/block`) |
| `tools/` | Werkzeuge für die alten Bilder, die Kiez-Karte, Karte 1; `pack.sh`, `alltests.sh` |
| `test/` | 115 Tests und ihre Bilder |
| `docs/` | Doku des Kollegen, Zusammenführungs-Stände, alte Übersichten |
| `presets/der-block-v81` | Karte 1 als gesperrter Stand |
| `dist/` | das gebaute alte Spiel |

**Bauen und spielen**
```
cd alt
node build.mjs            # baut dist/the-block.html (eine Datei, offline spielbar) und dist/web/
```
Geprüft am 13.11.: Der Bau aus diesem Ordner ergibt Byte für Byte dieselben Dateien wie vor der Trennung.

**Tests** (aus diesem Ordner starten, sie öffnen `alt/dist/test.html`): `node test/<name>.cjs`, alle zusammen `sh tools/alltests.sh`. Die festen Pfade in den Tests wurden auf `alt/` umgestellt. Nach der Trennung lief nur eine Stichprobe (`gears.cjs`): Sie lädt das Spiel aus `alt/dist` und macht ihre ersten Bilder, bricht dann an einer späteren Stelle ab. Ob sie vor der Trennung bestand, ist nicht geprüft – viele alte Tests zielten auf die alte Stadt und waren schon vorher überholt.

**Nicht mehr möglich aus diesem Ordner:** Karte 1 neu erzeugen (der Kartengenerator gehört zur neuen Seite; die fertige Karte 1 liegt in `art/block/block.json`, ihre Einstellung als Kopie in `tools/stadt_derblock.py`). Dafür den git-Stand `vor-trennung-1113` nehmen.
