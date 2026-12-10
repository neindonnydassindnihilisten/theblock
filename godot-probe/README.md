# THE BLOCK – Godot-Probe (Vergleichsversuch, 10.12.2026)

Die leere Stadt aus dem Fundament (`2026-12-10-2034_fundament.html`) in Godot 4.8, zum Vergleich mit dem eigenen WebGL-Motor.
Die Entscheidung F1 (eigener Motor, Stop-Motion) bleibt bestehen; das hier ist nur ein Versuch.

- `projekt/` – das Godot-Projekt (Skripte, Shader, Werkzeuge). Die Stadtdaten werden aus der Fundament-Datei erzeugt, nicht eingecheckt.
- `tools/` – die Kette: `alles_bauen.sh` (Fundament-Datei → Geometrie abgreifen → Kacheln → Godot-Szene → Mac-App).
- Geometrie: Der eigene Motor baut die Stadt in Chromium; `abgreifen.cjs` liest die fertigen Puffer aus. Darum sind Häuser, Raster, Dächer und Böden **dieselben Dreiecke** (1 759 527) wie im Spiel.
- Shader: aus den Shadern des Motors übersetzt (`P_KIT`, `P_GRUND`, `P_FORM`, Himmel). Licht: Tabelle `K3.Licht3` des Fundaments (Sonne, Himmel, Boden je Viertelstunde).
- Figur: Papierpuppe mit denselben Teilen und Gelenken wie im Motor, als Godot-Szene mit AnimationPlayer (12 Bilder/s, ohne Überblenden).
- Prüfungen (ohne Bild, `-- --taste=W --sekunden=3`): Laufen 6,86 m in 3 s (Fundament 6,9 m), Rennen 16,7 m.
