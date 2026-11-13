#!/usr/bin/env python3
# THE BLOCK – Dev-Buch bauen: docs/buch/dev-buch.md  →  dist/THE-BLOCK-Dev-Buch.pdf   (Auftrag 13.11.2026, 12:15)
# Aufruf: python3 tools/buch.py            (aus dem Projektordner)
# Der Text steht in docs/buch/dev-buch.md (gewöhnliches Markdown). Zusätze:
#   @bild pfad | Bildunterschrift                  ein Bild über die Satzbreite
#   @bilder pfad1 ; pfad2 [; pfad3] | Unterschrift mehrere Bilder nebeneinander
#   > Text                                         Kasten (Zitat des Projektinhabers, Lehre)
#   # Überschrift                                  neues Kapitel auf neuer Seite; das Inhaltsverzeichnis entsteht daraus
# Bilder werden verkleinert (höchstens 1500 px breit, JPEG) und eingebettet; fehlt ein Bild, bricht der Bau ab.
# Neue Einträge: im Kapitel „Logbuch“ unten anhängen (Datum, was passiert ist, Bild), bei größeren Schritten ein eigenes Kapitel.
import os, re, io, sys, base64, html, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
import markdown
from PIL import Image
QUELLE, ZIEL = 'docs/buch/dev-buch.md', 'dist/THE-BLOCK-Dev-Buch.pdf'
MAXB = 1500

def bild(pfad, maxb=MAXB):
    pfad = pfad.strip()
    if not os.path.exists(pfad): sys.exit('Bild fehlt: ' + pfad)
    im = Image.open(pfad)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); grund = Image.new('RGB', im.size, (250, 248, 242)); grund.paste(im, mask=im.split()[3]); im = grund
    else: im = im.convert('RGB')
    if im.width > maxb: im = im.resize((maxb, round(im.height * maxb / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.width, im.height

def figur(zeile):
    kopf, _, unter = zeile.partition('|'); art, _, rest = kopf.partition(' ')
    pfade = [p for p in rest.split(';') if p.strip()]
    n = len(pfade); teile = []
    for p in pfade:
        src, w, h = bild(p, MAXB if n == 1 else 900)
        teile.append('<img src="%s" style="aspect-ratio:%d/%d">' % (src, w, h))
    return '<figure class="b%d">%s<figcaption>%s</figcaption></figure>' % (n, ''.join('<div>%s</div>' % t for t in teile), html.escape(unter.strip()))

roh = open(QUELLE, encoding='utf-8').read()
meta = dict(re.findall(r'^%(\w+):\s*(.+)$', roh, re.M)); roh = re.sub(r'^%\w+:.*\n', '', roh, flags=re.M)
bloecke = []
def merk(m): bloecke.append(figur(m.group(0)[1:])); return '\n\nFIGUR%dFIGUR\n\n' % (len(bloecke) - 1)
roh = re.sub(r'^@bild(?:er)? .+$', merk, roh, flags=re.M)
koerper = markdown.markdown(roh, extensions=['tables', 'sane_lists'])
koerper = re.sub(r'<p>FIGUR(\d+)FIGUR</p>', lambda m: bloecke[int(m.group(1))], koerper)
kapitel = re.findall(r'<h1>(.+?)</h1>', koerper)
# Kapitel zählen: Vorwort, Anhang und Logbuch ohne Nummer
zaehler = [0]
def h1b(m):
    t = m.group(1)
    if t.startswith(('Vorwort', 'Anhang', 'Logbuch')): return '<h1><span class="nr"></span>%s</h1>' % t
    zaehler[0] += 1; return '<h1><span class="nr">%d</span>%s</h1>' % (zaehler[0], t)
koerper = re.sub(r'<h1>(.+?)</h1>', h1b, koerper)
z = 0; inhalt = []
for t in kapitel:
    if t.startswith(('Vorwort', 'Anhang', 'Logbuch')): inhalt.append('<li class="ohne">%s</li>' % t)
    else: z += 1; inhalt.append('<li><span>%d</span>%s</li>' % (z, t))
titelbild = bild(meta['titelbild'])[0] if meta.get('titelbild') else ''
CSS = '''
@page { size: A4; margin: 20mm 19mm 22mm 19mm; }
* { box-sizing: border-box; }
body { font-family: "Bitstream Charter", "DejaVu Serif", serif; font-size: 10.6pt; line-height: 1.5; color: #1d1c1a; margin: 0; }
h1, h2, h3, .titel, figcaption, table, .inhalt, .stand { font-family: "Inter", "DejaVu Sans", sans-serif; }
h1 { page-break-before: always; font-size: 23pt; line-height: 1.15; margin: 0 0 7mm; padding-top: 2mm; font-weight: 800; letter-spacing: -0.3pt; }
h1 .nr { display: block; font-size: 10pt; font-weight: 700; color: #b8452c; letter-spacing: 1.5pt; margin-bottom: 2mm; }
h1 .nr:not(:empty)::before { content: "KAPITEL "; }
h2 { font-size: 12.5pt; margin: 6mm 0 2mm; font-weight: 700; page-break-after: avoid; }
p { margin: 0 0 3mm; text-align: left; hyphens: auto; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 3mm; padding-left: 5.5mm; } li { margin-bottom: 1mm; }
strong { font-weight: 700; }
blockquote { margin: 4mm 0; padding: 3mm 5mm; background: #f3efe4; border-left: 1.2mm solid #b8452c; page-break-inside: avoid; }
blockquote p { margin: 0 0 1.5mm; } blockquote p:last-child { margin: 0; }
figure { margin: 5mm 0; page-break-inside: avoid; display: flex; flex-wrap: wrap; gap: 2.5mm; justify-content: center; }
figure div { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; align-items: flex-start; }
figure img { max-width: 100%; max-height: 98mm; width: auto; height: auto; border: 0.25mm solid #cfc9bb; }
figure.b1 img { max-height: 112mm; }
figcaption { flex: 0 0 100%; font-size: 8.2pt; line-height: 1.35; color: #5d5a54; text-align: center; padding: 0 6mm; }
table { border-collapse: collapse; width: 100%; font-size: 8.6pt; line-height: 1.35; margin: 3mm 0 5mm; }
th { text-align: left; border-bottom: 0.5mm solid #1d1c1a; padding: 1.2mm 2mm 1.2mm 0; }
td { border-bottom: 0.2mm solid #cfc9bb; padding: 1.2mm 2mm 1.2mm 0; vertical-align: top; }
tr { page-break-inside: avoid; }
td:first-child, th:first-child { white-space: nowrap; padding-right: 4mm; }
.breit td:first-child { white-space: normal; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 8.6pt; }
.deckel { height: 252mm; display: flex; flex-direction: column; }
.deckel img { width: 100%; height: 118mm; object-fit: cover; border: 0.3mm solid #1d1c1a; }
.titel { font-size: 46pt; font-weight: 900; letter-spacing: -1.5pt; line-height: 1; margin: 16mm 0 3mm; }
.unter { font-family: "Inter", sans-serif; font-size: 15pt; color: #b8452c; font-weight: 600; margin-bottom: 8mm; }
.stand { margin-top: auto; font-size: 9.5pt; color: #5d5a54; line-height: 1.5; }
.inhalt { page-break-before: always; } .inhalt h2 { font-size: 18pt; margin-bottom: 6mm; }
.inhalt ol { list-style: none; padding: 0; } .inhalt li { font-size: 11pt; padding: 1.6mm 0; border-bottom: 0.2mm solid #cfc9bb; margin: 0; }
.inhalt li span { display: inline-block; width: 9mm; color: #b8452c; font-weight: 700; } .inhalt li.ohne { padding-left: 9mm; color: #5d5a54; }
'''
seite = '''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>
<div class="deckel">%s<div class="titel">%s</div><div class="unter">%s</div><div class="stand">%s</div></div>
<div class="inhalt"><h2>Inhalt</h2><ol>%s</ol></div>
%s</body></html>''' % (html.escape(meta.get('titel', 'Dev-Buch')), CSS, ('<img src="%s">' % titelbild) if titelbild else '', html.escape(meta.get('titel', '')), html.escape(meta.get('untertitel', '')),
                      html.escape(meta.get('stand', '')).replace(' · ', '<br>'), ''.join(inhalt), koerper)
os.makedirs('dist', exist_ok=True); tmp = 'dist/.dev-buch.html'; open(tmp, 'w', encoding='utf-8').write(seite)
from playwright.sync_api import sync_playwright
fuss = '<div style="width:100%%;font-family:Inter,sans-serif;font-size:7.5pt;color:#8a867d;padding:0 19mm;display:flex;justify-content:space-between"><span>%s</span><span><span class="pageNumber"></span></span></div>' % html.escape(meta.get('fuss', 'THE BLOCK – Dev-Buch'))
with sync_playwright() as p:
    b = p.chromium.launch(); s = b.new_page(); s.goto('file://' + os.path.abspath(tmp)); s.wait_for_timeout(600)
    s.pdf(path=ZIEL, format='A4', print_background=True, display_header_footer=True, header_template='<span></span>', footer_template=fuss, prefer_css_page_size=True)
    b.close()
os.remove(tmp)
from pypdf import PdfReader
r = PdfReader(ZIEL); print('geschrieben: %s · %d Seiten · %.1f MB · %d Kapitel · %d Bildblöcke' % (ZIEL, len(r.pages), os.path.getsize(ZIEL) / 1e6, len(kapitel), len(bloecke)))
