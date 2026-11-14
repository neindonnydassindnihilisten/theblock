#!/bin/sh
# Schnellprüfung nach einem kleinen Fehler (Regel 13.11., 19:21): nur die Welt neu bauen, dann Sturzkarte und Bauprüfung (gemessen 19 Sekunden).
# Der volle Sammellauf (tools/welt_tests.sh) und die Bildrunde laufen einmal am Ende einer Lieferung; die Autoläufe nur, wenn sich Bewegung oder Kollision ändert.
# Aufruf: sh tools/welt_schnell.sh [arbeitsordner]   – danach die betroffene Stelle gezielt ansehen (Bild oder Höhenschnitt).
P=$(cd "$(dirname "$0")/.." && pwd); A=${1:-/tmp/welt-schnell}; mkdir -p "$A"; cd "$P" || exit 1
s=$(date +%s)
KIT=1 python3 tools/welt_bau.py > "$A/bau-welt.txt" 2>&1 || { echo "BAU WELT FEHLGESCHLAGEN"; exit 1; }
python3 tools/pruef_sturz.py dist/der-block-welt.html "$A/sturzkarte.png" > "$A/pruef-sturz.txt" 2>&1 || echo "STURZKARTE FEHLGESCHLAGEN"
python3 tools/pruef_welt_bau.py dist/der-block-welt.html > "$A/pruef-welt-bau.txt" 2>&1 || echo "BAUPRÜFUNG FEHLGESCHLAGEN"
python3 tools/pruef_wege.py dist/der-block-welt.html "$A/wegekarte.png" > "$A/pruef-wege.txt" 2>&1 || echo "WEGE-PRÜFUNG FEHLGESCHLAGEN"
grep -E "^[A-J]  " "$A/pruef-sturz.txt"; grep -E "^K[0-9]" "$A/pruef-welt-bau.txt" | cut -c1-120; grep -E "^W[0-9]" "$A/pruef-wege.txt" | cut -c1-120
echo "Schnellprüfung fertig in $(( $(date +%s) - s )) s – Ausgaben in $A (Rohbau nicht neu gebaut)"
