#!/bin/sh
# THE BLOCK – Ist das alte Spiel eingefroren? (Daueranforderung der Abnahme)
# Vergleicht die Git-Bäume von alt/ mit dem Stand der Trennung (Commit 933d839, 13.11.2026, 11:40).
# Seit 14.11.2026 ohne Git-Marke: Die Marke alt-getrennt-1113 gab es nur in der alten Sitzung, und ein flacher Klon hat den Commit nicht.
# Die Baum-Prüfsummen gehen auch im flachen Klon. Dazu: keine ungesicherten Änderungen in alt/.
cd "$(dirname "$0")/.." || exit 2
fehl=0
while read -r pfad soll; do
  ist=$(git rev-parse "HEAD:$pfad" 2>/dev/null)
  if [ "$ist" != "$soll" ]; then echo "GEÄNDERT: $pfad"; fehl=1; fi
done <<EOF
alt/src b4764e584b03069da756ab72d93fc336453c3b21
alt/build.mjs 87f69b1f9f062be67f49eb9ece2e929aa9e91659
alt/art ad4c0b0e928780947bb067be93078fd527517f90
alt/tools 1b195ac9f24077a9aa1a25efcf8e90a15cde2c7c
alt/CLAUDE-alt.md 18c012b0f2f0ee97cdf56e04b56996623013a915
EOF
offen=$(git status --porcelain alt/src alt/build.mjs alt/art alt/tools alt/CLAUDE-alt.md)
if [ -n "$offen" ]; then echo "GEÄNDERT (nicht gesichert):"; echo "$offen"; fehl=1; fi
if [ $fehl = 0 ]; then echo "alt unverändert"; else echo "alt GEÄNDERT"; fi
