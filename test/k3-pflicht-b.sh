#!/bin/sh
# THE BLOCK – Spur B: die acht Pflichtprüfungen nach einer Änderung an verkehr.js (ausbau-lauf-b.md Punkt 8); $1 = Vorsilbe der Ausgabedateien
cd /home/claude/theblock; A=art/karte3/ausbau-b; : > $A/$1-nach-rueckgabewerte.txt
# Lauf 15 (LB45): zuerst, ob jede Gegenprobe der Spur ihre Stelle noch genau einmal findet
node test/k3-gegenproben-stellen.cjs > $A/$1-nach-gegenproben-stellen.txt 2>&1; echo "gegenproben-stellen rc=$?" >> $A/$1-nach-rueckgabewerte.txt
node test/k3-gegenproben-stellen.cjs --selbsttest >> $A/$1-nach-gegenproben-stellen.txt 2>&1; echo "gegenproben-stellen-selbsttest rc=$?" >> $A/$1-nach-rueckgabewerte.txt
for t in verkehr blase fuss gesamt oepnv taxi lieferwagen strassenbahn; do
  case $t in verkehr|blase|fuss) arg="";; *) arg="--ohne-gegenproben";; esac
  s=$(date +%s); node test/k3-$t.cjs $arg > $A/$1-nach-$t.txt 2>&1; rc=$?; echo "$t rc=$rc dauer=$(( $(date +%s)-s ))s" >> $A/$1-nach-rueckgabewerte.txt
done; echo ENDE >> $A/$1-nach-rueckgabewerte.txt
