#!/usr/bin/env python3
# THE BLOCK – Blatt der Nahtrunde (test/nahtrunde.cjs): alle Bilder mit Prüfart, Feld und Größe beschriftet, fünf je Zeile.
# Aufruf: python3 tools/nahtrunde_blatt.py <arbeitsordner>   → <arbeitsordner>/nahtrunde.png
import sys, os, json
from PIL import Image, ImageDraw
A = sys.argv[1] if len(sys.argv) > 1 else '.'
J = json.load(open(os.path.join(A, 'nahtrunde.json'))); S = J['stellen']
NAMEN = dict(A='Sturz ueber 1 m', B='Stufe Strasse', C='Platte endet auf Strasse', D='Brueckenrand ohne Gelaender', E='Hang zu steil', F='Stufe Hof/Platz', G='Buckel/Kante', H='Kante an Platz', I='Ufer-Kante')   # Grundschrift ohne Umlaute
w, h = 320, 210; spalten = 5; zeilen = max(1, (len(S) + spalten - 1) // spalten)
blatt = Image.new('RGB', (w * spalten, (h + 22) * zeilen), 'white'); d = ImageDraw.Draw(blatt)
for k, s in enumerate(S):
    x, y = (k % spalten) * w, (k // spalten) * (h + 22)
    try: blatt.paste(Image.open(os.path.join(A, s['bild'])).resize((w, h)), (x, y + 22))
    except Exception: pass
    d.text((x + 4, y + 4), '%s %s · Feld %d,%d · %.1f m · %d P.' % (s['art'], NAMEN.get(s['art'], ''), s['feld'][0], s['feld'][1], s['max'], s['punkte']), fill=(0, 0, 0))
blatt.save(os.path.join(A, 'nahtrunde.png')); print('Blatt:', os.path.join(A, 'nahtrunde.png'), len(S), 'Stellen')
