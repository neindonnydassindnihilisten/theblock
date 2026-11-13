#!/bin/sh
# Sammellauf der Welt-Tests (Bauzettel „Die Welt liest die ganze Karte“, F9). Baut Rohbau und Welt neu und lässt alle Tests der neuen Seite laufen.
# Aufruf: sh tools/welt_tests.sh [arbeitsordner]   – die Prüfbilder landen im Arbeitsordner (Standard: /tmp/welt-tests), nicht im Projekt.
# Ohne Grafikkarte dauern die beiden Autoläufe viele Minuten. Ergebnis je Test: ok / FEHLER / ABBRUCH, dazu der Rückgabewert (Fehler F23: nur fertige Läufe zählen).
P=$(cd "$(dirname "$0")/.." && pwd); A=${1:-/tmp/welt-tests}; mkdir -p "$A"; cd "$P" || exit 1
python3 tools/welt_bau.py > "$A/bau-rohbau.txt" 2>&1 || { echo "BAU ROHBAU FEHLGESCHLAGEN"; exit 1; }
KIT=1 python3 tools/welt_bau.py > "$A/bau-welt.txt" 2>&1 || { echo "BAU WELT FEHLGESCHLAGEN"; exit 1; }
: > "$A/uebersicht.txt"
# Prüfungen „Karte gegen Welt“ (Regeln 14:42 und 16:37) – Berichte; die Zusammenfassung steht in pruefungen.txt
python3 tools/pruef_strassenhoehe.py > "$A/pruef-strassenhoehe.txt" 2>&1
python3 tools/pruef_welt_karte.py > "$A/pruef-welt-karte.txt" 2>&1
python3 tools/pruef_welt_bau.py dist/der-block-welt.html > "$A/pruef-welt-bau.txt" 2>&1
python3 tools/pruef_masse.py dist/der-block-welt.html > "$A/pruef-masse.txt" 2>&1
python3 tools/pruef_sturz.py dist/der-block-welt.html "$A/sturzkarte.png" > "$A/pruef-sturz.txt" 2>&1
python3 tools/pruef_wege.py dist/der-block-welt.html "$A/wegekarte.png" > "$A/pruef-wege.txt" 2>&1
(cd "$A" && node "$P/test/welt-lesen-gleich.cjs" > /dev/null 2>&1 && python3 "$P/tools/welt_lesen_vergleich.py" welt-lesen-motor.json "$P/dist/der-block-welt.html") > "$A/pruef-selbsttest.txt" 2>&1 || echo "SELBSTTEST DER PRÜFWERKZEUGE FEHLGESCHLAGEN" >> "$A/pruef-selbsttest.txt"
{ grep -E "GLEICH" "$A/pruef-selbsttest.txt"; grep -E "^M[0-9]" "$A/pruef-masse.txt" | cut -c1-90; grep -E "^[A-G]  " "$A/pruef-sturz.txt"; grep -E "^W[0-9]" "$A/pruef-wege.txt"; grep -E "^K[0-9]" "$A/pruef-welt-bau.txt" | cut -c1-110; grep -E "^\(" "$A/pruef-strassenhoehe.txt" | cut -c1-110; grep -E "^P[0-9]" "$A/pruef-welt-karte.txt" | cut -c1-110; } > "$A/pruefungen.txt"
for t in verkehr2-knoten rohbau-bruecke rohbau-kesselhaus welt-strassen welt-boden welt-lieferung2 welt-fahren-verkehr welt-bilder rohbau-1b welt-felder-autolauf; do
  arg=""; [ "$t" = verkehr2-knoten ] && arg="45 8 5 $P/art/karte2/spurnetz.json"   # dieser Test liest das Spurnetz mit relativem Pfad
  s=$(date +%s); (cd "$A" && timeout 1800 node "$P/test/$t.cjs" $arg) > "$A/$t.txt" 2>&1; rc=$?
  f=$(grep -cE "PAGE |TypeError|ReferenceError|Error:|\"zu\":[1-9]|haengt\":true|\"fertig\":false|\"abbruch\":true|NICHT BESTANDEN|timeout" "$A/$t.txt")   # seit 13.11.: auch nicht angekommene Autoläufe zählen als Fehler
  leer=$(grep -c 'Fehler \[\]' "$A/$t.txt")
  if [ $rc -ne 0 ]; then z="ABBRUCH($rc)"; elif [ "$f" -gt 0 ]; then z="FEHLER($f)"; else z="ok"; fi
  printf "%-22s %-10s %4ss\n" "$t" "$z" "$(( $(date +%s) - s ))" | tee -a "$A/uebersicht.txt"
done
echo "fertig – Ausgaben in $A" | tee -a "$A/uebersicht.txt"
