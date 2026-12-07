#!/usr/bin/env python3
# THE BLOCK – Spieldatei für den GPU-Test auf dem Mac teilen (Auftrag 2026-12-07-0040-nacht; claude/the-block-gpu-tests.md: Artifact-Dateien höchstens 32 MiB je Datei).
# Liest die gebaute Spieldatei, nimmt die Daten (const D=…) heraus und legt sie als Dateien daneben: d.json (ohne Bilder) und bilder<N>.json (Bild-Adressen,
# je höchstens 24 MB). index.html lädt sie beim Start synchron (XMLHttpRequest) und setzt die Bilder wieder ein; sonst ist die Datei unverändert.
# Nur für den Test, nicht als Spieldatei für den Projektinhaber. Aufruf: python3 tools/karte3/mac_teilen.py <spieldatei.html> <ordner>
import sys, os, json, re
quelle, ziel = sys.argv[1], sys.argv[2]; os.makedirs(ziel, exist_ok=True)
s = open(quelle, encoding='utf-8').read()
i = s.index('const D=') + len('const D='); j = s.index(';\n', i)
D = json.loads(s[i:j]); bilder = []
def weg(o):                                                                      # Hilfsfunktion: lange data:-Adressen durch @bild<N> ersetzen
    if isinstance(o, dict): return {k: weg(v) for k, v in o.items()}
    if isinstance(o, list): return [weg(v) for v in o]
    if isinstance(o, str) and o.startswith('data:') and len(o) > 4000: bilder.append(o); return '@bild%d' % (len(bilder) - 1)
    return o
D2 = weg(D); teile = [[]]; g = 0
for n, b in enumerate(bilder):
    if g + len(b) > 24e6: teile.append([]); g = 0
    teile[-1].append(n); g += len(b)
for k, t in enumerate(teile): json.dump({str(n): bilder[n] for n in t}, open(os.path.join(ziel, 'bilder%d.json' % k), 'w'), separators=(',', ':'))
json.dump(D2, open(os.path.join(ziel, 'd.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
lader = ("(()=>{const h=u=>{const x=new XMLHttpRequest();x.open('GET',u,false);x.send();if(x.status&&x.status!==200)throw new Error(u+' '+x.status);return JSON.parse(x.responseText)};"
         "const d=h('d.json'),B={};for(let k=0;k<%d;k++)Object.assign(B,h('bilder'+k+'.json'));"
         "const zu=o=>{if(Array.isArray(o))return o.map(zu);if(o&&typeof o==='object'){for(const k in o)o[k]=zu(o[k]);return o}if(typeof o==='string'&&o.startsWith('@bild'))return B[o.slice(5)];return o};return zu(d)})()") % len(teile)
open(os.path.join(ziel, 'index.html'), 'w', encoding='utf-8').write(s[:i] + lader + s[j:])
for f in sorted(os.listdir(ziel)): print('%-14s %6.1f MB' % (f, os.path.getsize(os.path.join(ziel, f)) / 1e6))
