#!/usr/bin/env python3
# Sammelt alle fal-Links aus art/**/urls.json und alt/art/**/urls.json -> docs/plan/originale.json und tools/originale-laden.sh (Arbeitsregel 12.11., 16:09)
import json, glob, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MUSTER = r'https://[a-z0-9.]*fal\.media/[^"\s\\)]+'
rows = []
def lauf(o, pfad, f):
    if isinstance(o, dict):
        for k, v in o.items(): lauf(v, pfad + [str(k)], f)
    elif isinstance(o, list):
        for i, v in enumerate(o): lauf(v, pfad + [str(i)], f)
    elif isinstance(o, str):
        for u in re.findall(MUSTER, o): rows.append((f, '_'.join(pfad), u))
# seit der Trennung (13.11.) liegen die Bilder des alten Spiels in alt/art; im Ordner des Projektinhabers heißen sie weiter art/...
_ohne = lambda f: f[4:] if f.startswith('alt/') else f
for f in sorted(glob.glob('art/**/urls.json', recursive=True) + glob.glob('alt/art/**/urls.json', recursive=True), key=_ohne):
    try: lauf(json.load(open(f)), [], os.path.dirname(_ohne(f)))
    except Exception:
        for u in sorted(set(re.findall(MUSTER, open(f).read()))): rows.append((os.path.dirname(_ohne(f)), 'bild', u))
seen = set(); out = []
for d, n, u in rows:
    if u in seen: continue
    seen.add(u); ext = os.path.splitext(u.split('?')[0])[1] or '.png'; n = re.sub(r'[^A-Za-z0-9_äöüß-]', '_', n)[:70]
    out.append(dict(ordner=d, name=n + ext, url=u))
json.dump(out, open('docs/plan/originale.json', 'w'), ensure_ascii=False, indent=0)
sh = ['#!/bin/sh', '# Lädt alle fal-Originale in voller Auflösung in den Ordner originale/ neben diesem Skript.', '# Aufruf im Terminal:  sh originale-laden.sh     (läuft auf dem eigenen Rechner, nicht in Claude)',
      '# Schon geladene Dateien werden übersprungen; abgelaufene Links stehen am Ende in originale/FEHLT.txt', 'cd "$(dirname "$0")"; mkdir -p originale; : > originale/FEHLT.txt',
      'hol(){ mkdir -p "originale/$1"; [ -s "originale/$1/$2" ] && return; curl -fsSL --retry 2 -o "originale/$1/$2" "$3" || { rm -f "originale/$1/$2"; echo "$1/$2  $3" >> originale/FEHLT.txt; }; }']
sh += ['hol "%s" "%s" "%s"' % (r['ordner'], r['name'], r['url']) for r in out]
sh.append('echo "Fertig: $(find originale -type f ! -name FEHLT.txt | wc -l) Dateien, $(wc -l < originale/FEHLT.txt) fehlen (siehe originale/FEHLT.txt)"')
open('tools/originale-laden.sh', 'w').write('\n'.join(sh) + '\n'); print(len(out), 'Originale gelistet')

# Fassung zum Doppelklicken auf dem Mac: lädt direkt in den Ordner, in dem die Datei liegt; prüft vorher, was schon da ist (Auftrag 12.11., 16:39)
kom = ['#!/bin/sh', '# Doppelklick genügt. Sichert alle fal-Originale in voller Auflösung in DIESEN Ordner (Unterordner art/...).',
       '# Erst wird geprüft, was schon da ist; geladen wird nur, was fehlt. Abgelaufene Links stehen am Ende in FEHLT.txt',
       'cd "$(dirname "$0")"; DA=0; NEU=0; N=0', 'hol(){ if [ "$MODUS" = pruef ]; then if [ -s "$1/$2" ]; then DA=$((DA+1)); else NEU=$((NEU+1)); fi; return; fi',
       '  [ -s "$1/$2" ] && return; N=$((N+1)); mkdir -p "$1"; echo "$N/$NEU  $1/$2"; curl -fsSL --retry 2 -o "$1/$2" "$3" || { rm -f "$1/$2"; echo "$1/$2  $3" >> FEHLT.txt; }; }', 'liste(){']
kom += ['hol "%s" "%s" "%s"' % (r['ordner'], r['name'], r['url']) for r in out]
kom += ['}', 'MODUS=pruef; liste', 'echo "Stand der Liste: %d Bilder. Schon gesichert: $DA. Es fehlen: $NEU."' % len(out),
        'if [ "$NEU" = 0 ]; then echo "Alles gesichert, nichts zu tun. Dieses Fenster kann geschlossen werden."; exit 0; fi',
        ': > FEHLT.txt; MODUS=lade; liste', 'echo; echo "Fertig: $(find art -type f | wc -l) Dateien im Ordner, $(wc -l < FEHLT.txt) nicht ladbar (siehe FEHLT.txt)"', 'echo "Dieses Fenster kann geschlossen werden."']
open('tools/Originale laden.command', 'w').write('\n'.join(kom) + '\n'); os.chmod('tools/Originale laden.command', 0o755)
