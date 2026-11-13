#!/bin/sh
# Eine ZIP mit allem: CLAUDE.md, fertige Spieldatei, Projektordner, Screenshots.
# Aufruf (aus dem Projektordner): sh tools/pack.sh 24 test/bild1.png test/bild2.png
# Die ZIP landet neben dem Projektordner (eine Ebene höher), ältere THE-BLOCK-V*.zip dort werden entfernt.
V=$1;shift
# Quellen-Check (Arbeitsregel 12.11.): ohne bestandenen Check wird nicht gepackt
P0=$(cd "$(dirname "$0")/.." && pwd); (cd "$P0" && python3 tools/quellencheck.py) || { echo "ABBRUCH: Quellen-Check nicht bestanden"; exit 1; }
# Abnahme-Check (Arbeitsregel 12.11., 2:48): der letzte Auftrag muss Punkt für Punkt geprüft sein
(cd "$P0" && python3 tools/abnahme.py) || { echo "ABBRUCH: Abnahme-Check nicht bestanden"; exit 1; }
# Version festhalten (tools/preset.py benennt Karten-Presets danach)
P=$(cd "$(dirname "$0")/.." && pwd);echo "$V" > "$P/VERSION";OUTDIR=$(dirname "$P");S=$(mktemp -d)
mkdir -p $S/THE-BLOCK-V$V/screenshots
for f in "$@";do cp "$P/$f" $S/THE-BLOCK-V$V/screenshots/ 2>/dev/null || cp "$f" $S/THE-BLOCK-V$V/screenshots/;done
cp "$P/CLAUDE.md" $S/THE-BLOCK-V$V/;cp "$P/dist/the-block.html" $S/THE-BLOCK-V$V/THE_BLOCK_V$V.html
# Web-Fassung (Bilder als eigene Dateien, braucht einen Webserver)
[ -d "$P/dist/web" ] && cp -r "$P/dist/web" $S/THE-BLOCK-V$V/web && rm -f $S/THE-BLOCK-V$V/web/test.html
cp -r "$P" $S/THE-BLOCK-V$V/theblock;rm -rf $S/THE-BLOCK-V$V/theblock/node_modules $S/THE-BLOCK-V$V/theblock/dist/test.html $S/THE-BLOCK-V$V/theblock/dist/web $S/THE-BLOCK-V$V/theblock/test/*.png $S/THE-BLOCK-V$V/theblock/dist/the-block.html
# Nur gesperrte (abgenommene) Karten-Stände kommen in die ZIP; Zwischenstände bleiben im Projekt und stehen im Karten-Logbuch (Sendegrenze 400 MiB, Fehlerliste F13, 12.11.)
for d in $S/THE-BLOCK-V$V/theblock/presets/*/; do grep -q '"gesperrt": true' "$d/preset.json" 2>/dev/null || rm -rf "$d"; done
# Spieldatei liegt schon oben als THE_BLOCK_V$V.html (doppelt entfernt wegen 400-MB-Grenze beim Senden, 12.11.)
cd $S;rm -f "$OUTDIR"/THE-BLOCK-V*.zip;zip -qr "$OUTDIR/THE-BLOCK-V$V.zip" THE-BLOCK-V$V;ls -la "$OUTDIR/THE-BLOCK-V$V.zip";rm -rf $S
