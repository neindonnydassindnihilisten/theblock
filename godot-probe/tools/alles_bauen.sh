#!/bin/sh
# THE BLOCK – Godot-Probe: ganze Kette von der Fundament-Datei bis zur Mac-App.
# Aufruf: sh tools/alles_bauen.sh <fundament.html> <godot-programm>
# Braucht: node mit playwright (Chromium), python3 mit numpy und Pillow, Godot 4.8 mit macOS-Vorlage.
set -e
HIER=$(cd "$(dirname "$0")/.." && pwd); F=$1; G=$2; A=${ARBEIT:-/tmp/godot-probe-arbeit}
mkdir -p "$A/geo"
python3 - "$F" "$A/D.json" <<'PY'
import json, sys
s = open(sys.argv[1], encoding='utf-8').read(); i = s.find('{"feld":'); D, _ = json.JSONDecoder().raw_decode(s, i); json.dump(D, open(sys.argv[2], 'w'))
PY
node "$HIER/tools/abgreifen.cjs" "$F" "$A/geo"                       # Geometrie, wie der eigene Motor sie baut
node "$HIER/tools/licht_abgreifen.cjs" "$F" "$HIER/projekt/daten/licht.json"   # Laternen und Tageslicht-Tabelle
python3 "$HIER/tools/bilder_auspacken.py" "$A/D.json" "$HIER/projekt/tex"
python3 "$HIER/tools/vorbereiten.py" "$A/geo" "$A/D.json" "$HIER/projekt"
"$G" --headless --path "$HIER/projekt" --import
"$G" --headless --path "$HIER/projekt" --script res://werkzeuge/stadt_bauen.gd
"$G" --headless --path "$HIER/projekt" --script res://werkzeuge/figur_bauen.gd
"$G" --headless --path "$HIER/projekt" --export-release "macOS" "${AUS:-$A/THE-BLOCK-Godot-Probe.zip}"
