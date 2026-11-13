#!/bin/sh
# Alle wichtigen Tests nacheinander, Ergebnis je Test in test/ergebnis/<name>.txt und eine Übersicht.
# Aufruf: sh tools/alltests.sh [ordner]   (Standard: test/ergebnis)
# Vorher und nachher laufen lassen, dann die beiden Übersichten vergleichen:
#   diff test/ergebnis-v20/uebersicht.txt test/ergebnis/uebersicht.txt
cd "$(dirname "$0")/.." || exit 1   # immer aus dem Projektordner
# Hinweis: Die Tests öffnen file:///home/claude/theblock/alt/dist/test.html. Liegt das Projekt woanders, einmal anpassen:
#   sed -i "s#/home/claude/theblock#$(pwd)#g" test/*.cjs
START=$(date +%s);OUT=${1:-test/ergebnis};mkdir -p $OUT;: > $OUT/uebersicht.txt
node build.mjs > $OUT/build.txt 2>&1 || { echo "BAUEN FEHLGESCHLAGEN" | tee $OUT/uebersicht.txt; exit 1; }
# Doppelte Namen zwischen den Modulen lassen das Spiel beim Start abstürzen
d=$(grep -ohE "^(const|let|function|class) +[A-Za-z_$][A-Za-z0-9_$]*" src/*.js | awk '{print $2}' | sort | uniq -d | tr '\n' ' ')
if [ -n "$d" ]; then echo "DOPPELTE NAMEN: $d" | tee -a $OUT/uebersicht.txt; else echo "namen      ok" | tee -a $OUT/uebersicht.txt; fi
# Server für die Mehrspieler-Tests
(cd dist && python3 -m http.server 8765 >/dev/null 2>&1 &) ; sleep 1
for t in systems e2e new loop play traffic police handling phys gears weap bottle tear street taxi taxiroute taxihail jobs heist ruf kohle npc neon stadt city kit editor flicker mp kitnet dev devakt v21 beutel karte halle rennen ego ego3 ego4 ego5 autos leute fassade; do
  [ -f test/$t.cjs ] || continue
  timeout 600 node test/$t.cjs > $OUT/$t.txt 2>&1; rc=$?
  # Schriften von Google laden in der Testumgebung nicht ("Failed to load resource"), das ist kein Fehler
  f=$(grep -E "FAIL|NICHT angekommen|Error:|TypeError|ReferenceError|PAGE " $OUT/$t.txt | grep -vc "Failed to load resource")
  if [ $rc -ne 0 ]; then s="ABBRUCH($rc)"; elif [ "$f" -gt 0 ]; then s="FEHLER($f)"; else s="ok"; fi
  printf "%-10s %s\n" $t "$s" | tee -a $OUT/uebersicht.txt
done
echo "fertig nach $(( ($(date +%s)-START)/60 )) Minuten" | tee -a $OUT/uebersicht.txt
