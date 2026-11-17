# Gesicherter Stand „L3“ (gesichert 17.11.2026, 03:04, Auftrag 2026-11-17-0304, „Speichere diese Version ab, damit wir hier immer zurückkehren können“)

**Was das ist:** die Spieldatei und die Daten nach Lieferung L3, wie der Projektinhaber sie am 17.11. getestet hat. Dazu gehört die Probe L2d (nur Probe, nicht in der Stadt).

| Datei | Inhalt |
|---|---|
| `der-block-karte3-l3.html` | Spieldatei L3, byte-gleich mit `dist/der-block-karte3.html` (Commit bcca57c, 17.11., 01:02) |
| `karte.json` | Kartenordner L3 (`art/karte3/l3/karte.json`): Felder, Nutzung, Grundstücke aus der Geometrie |
| `stand-l1.json`, `stand-l2.json` | Geometrie: Straßenraum, Blöcke, Wasser, Grün (L1) und Teilung der Stadt (L2, zweite Probe) |
| `geo_teilung-l2.py.txt` | Teilung, mit der `stand-l2.json` gebaut ist (Commit bcca57c) |
| `geo_teilung-probe-l2d.py.txt` | Teilung der Probe L2d (Datei zuletzt geändert 17.11., 02:43; zweiter Prüfer: nicht zeigbar) |

**Zurückkehren:**
- ganzer Stand: Zweig `claude/karte3-stand-l3` (`git checkout claude/karte3-stand-l3`);
- nur die Spieldatei: `der-block-karte3-l3.html` öffnen;
- Karte wieder einsetzen: `karte.json` nach `art/karte3/l3/`, dann `env KARTE3=art/karte3/l3 GEO=1 python3 tools/karte3/welt3.py`.
