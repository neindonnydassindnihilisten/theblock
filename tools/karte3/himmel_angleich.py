#!/usr/bin/env python3
# THE BLOCK – Himmel angleichen (Auftrag 2026-12-07-0040-nacht; Urteil 06.12.: „Die Himmel kommen fast noch hin“, Optik-Plan Schritt 4: gedeckter Himmel nach Referenz 6).
# Vorbild: art/stil/final/06_ost_collage.png – oberer Bildrand im Mittel RGB 203/189/178 (graues, warmes Papierlicht, gemessen 07.12.); stil.md: gedämpfte Farben.
# Keine neuen Bilder: Sättigung senken und zum Papierton der Referenz ziehen, Schraffur bleibt. Liest art/spiel/himmel/{tag,abend,nacht}.webp,
# schreibt art/spiel/himmel/{tag,abend,nacht}_gedeckt.webp. Aufruf: python3 tools/karte3/himmel_angleich.py
from PIL import Image, ImageEnhance
PAPIER = (203, 189, 178)
STAERKE = {'tag': (0.30, 0.45), 'abend': (0.40, 0.35), 'nacht': (0.75, 0.10)}     # (Sättigung, Anteil Papierton)
for n, (sat, mix) in STAERKE.items():
    im = Image.open('art/spiel/himmel/%s.webp' % n).convert('RGB')
    im = ImageEnhance.Color(im).enhance(sat)
    im = Image.blend(im, Image.new('RGB', im.size, PAPIER), mix)
    if n == 'tag': im = ImageEnhance.Contrast(im).enhance(0.85)
    im.save('art/spiel/himmel/%s_gedeckt.webp' % n, quality=88, method=6)
    print(n, 'Sättigung ×%.2f, Papierton %d %%' % (sat, mix * 100))
