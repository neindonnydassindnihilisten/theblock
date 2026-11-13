"""Eine fertige Spiel-HTML (z. B. vom Kollegen direkt bearbeitet) zurück in die Module zerlegen.
Aufruf: python3 tools/split.py spiel.html ausgabe_ordner
Schneidet an den ersten Zeilen der Module in src/ (die müssen unverändert sein), lässt die eingebetteten Daten
(MUS_B64, FIGIMG_SRC, KIT_SRC, KIT_META) weg und schreibt ausgabe_ordner/<modul>.js und template.html.
Danach pro Datei zusammenführen:  git merge-file -p src/X.js basis/X.js ausgabe_ordner/X.js > neu/X.js
(basis = der Stand, von dem beide ausgegangen sind; build.mjs-Reihenfolge siehe dort)."""
import re, sys, os, base64
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
order = re.search(r"const parts=\[([^\]]+)\]", open('build.mjs').read()).group(1)
parts = [p.strip().strip("'") for p in order.split(',')]
s = open(src, encoding='utf8').read()
i, j = s.rfind('<script>'), s.rfind('</script>')
open(f'{out}/template.html', 'w').write(s[:i][:-1] if s[:i].endswith('\n') else s[:i])
js = s[i + 8:j]
pos = []
for p in parts:
    first = open(f'src/{p}.js').read().split('\n')[0] + '\n'
    k = js.find(first)
    if k < 0: sys.exit(f'Anfang von {p} nicht gefunden: {first!r}')
    pos.append(k)
pos.append(js.rfind('})();'))
for k, p in enumerate(parts):
    t = js[pos[k]:pos[k + 1]]
    t = t[:-1] if t.endswith('\n\n') or (t.endswith('\n') and k == len(parts) - 1) else t
    m = re.search(r"const MUS_B64='([A-Za-z0-9+/=]+)';\n?", t)
    if m: open(f'{out}/musik.mp3', 'wb').write(base64.b64decode(m.group(1))); t = t.replace(m.group(0), '')
    open(f'{out}/{p}.js', 'w').write(t)
print('ok', len(parts), 'Module')
