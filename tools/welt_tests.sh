#!/bin/sh
# Sammellauf der Welt-Tests (Bauzettel „Die Welt liest die ganze Karte“, F9). Baut Rohbau und Welt neu und lässt alle Tests der neuen Seite laufen.
# Aufruf: sh tools/welt_tests.sh [arbeitsordner]   – die Prüfbilder landen im Arbeitsordner (Standard: /tmp/welt-tests), nicht im Projekt.
# Ohne Grafikkarte dauern die beiden Autoläufe viele Minuten. Ergebnis je Test: ok / FEHLER / ABBRUCH, dazu der Rückgabewert (Fehler F23: nur fertige Läufe zählen).
P=$(cd "$(dirname "$0")/.." && pwd); A=${1:-/tmp/welt-tests}; mkdir -p "$A"; cd "$P" || exit 1
python3 tools/welt_bau.py > "$A/bau-rohbau.txt" 2>&1 || { echo "BAU ROHBAU FEHLGESCHLAGEN"; exit 1; }
KIT=1 python3 tools/welt_bau.py > "$A/bau-welt.txt" 2>&1 || { echo "BAU WELT FEHLGESCHLAGEN"; exit 1; }
: > "$A/uebersicht.txt"
python3 tools/pruef_strassenhoehe.py > "$A/pruef-strassenhoehe.txt" 2>&1; python3 tools/pruef_welt_karte.py > "$A/pruef-welt-karte.txt" 2>&1; python3 tools/pruef_welt_bau.py > "$A/pruef-welt-bau.txt" 2>&1   # Karte gegen Welt (Bericht, Regel 14:42)
for t in verkehr2-knoten rohbau-bruecke rohbau-kesselhaus welt-strassen welt-boden welt-lieferung2 welt-fahren-verkehr welt-bilder rohbau-1b welt-felder-autolauf; do
  arg=""; [ "$t" = verkehr2-knoten ] && arg="45 8 5 $P/art/karte2/spurnetz.json"   # dieser Test liest das Spurnetz mit relativem Pfad
  s=$(date +%s); (cd "$A" && timeout 1800 node "$P/test/$t.cjs" $arg) > "$A/$t.txt" 2>&1; rc=$?
  f=$(grep -cE "PAGE |TypeError|ReferenceError|Error:|\"zu\":[1-9]|haengt\":true|timeout" "$A/$t.txt")
  leer=$(grep -c 'Fehler \[\]' "$A/$t.txt")
  if [ $rc -ne 0 ]; then z="ABBRUCH($rc)"; elif [ "$f" -gt 0 ]; then z="FEHLER($f)"; else z="ok"; fi
  printf "%-22s %-10s %4ss\n" "$t" "$z" "$(( $(date +%s) - s ))" | tee -a "$A/uebersicht.txt"
done
echo "fertig – Ausgaben in $A" | tee -a "$A/uebersicht.txt"
