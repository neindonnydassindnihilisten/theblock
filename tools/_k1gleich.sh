#!/bin/sh
# Karte 1 muss gleich dem gesperrten Preset bleiben: neu erzeugen und vergleichen, danach Karte 2 wieder herstellen ist nicht nötig (eigener Ordner)
cd "$(dirname "$0")/.." && python3 tools/stadtgen.py derblock >/dev/null 2>&1 && python3 tools/preset.py list 2>/dev/null | grep "der-block-v81 " | grep -q "^\*" && echo "Karte 1 gleich dem gesperrten Preset" || { echo "Karte 1 weicht ab"; exit 1; }
