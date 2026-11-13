# THE BLOCK – Dev-Karteneditor für Karte 2 (12.11.2026, 4:50; Wunsch: „so effortless wie möglich und so tief wie möglich eingreifen, mit so wenig Handgriffen wie möglich;
# kombiniert mit den Presets"). Ein Aufruf = ändern, Karte bauen, prüfen, Vorher-Nachher-Bild.
#
#   python3 tools/kartenedit.py tu "<Befehl>" ["<Befehl>" …] [--voll] [-m "Notiz"]   Änderungen eintragen, bauen, prüfen, Bild
#   python3 tools/kartenedit.py wo <Name|Ladenart|Straße|G3>                          finden: was liegt wo (Felder)
#   python3 tools/kartenedit.py zeig <x,y|Name> [Radius]                              Ausschnitt mit Raster und Beschriftung
#   python3 tools/kartenedit.py liste                                                 alle Schritte
#   python3 tools/kartenedit.py zurueck [n]                                           letzte n Schritte zurücknehmen und neu bauen
#   python3 tools/kartenedit.py bauen [--voll]                                        nur bauen und prüfen (--voll: mit Verkehrsmessung und Abnahme-Bildern)
#   python3 tools/kartenedit.py sichern <zusatz> [-m "Notiz"]                         Preset (mit Änderungsliste)       ·  presets: Liste
#   python3 tools/kartenedit.py hol <preset>                                          Änderungsliste eines Presets einsetzen und neu bauen
#   python3 tools/kartenedit.py vergleich <preset>                                    Bild: was ist gegenüber dem Preset anders
#
# Befehle für „tu" (Koordinaten in Feldern, 1 Feld = 3 m; Größen BreitexTiefe in Feldern):
#   setze rathaus 372,540                      Sonderbau an die nächste freie Stelle am Gehweg bei diesem Punkt        (supermarkt:Alda für eine bestimmte Filiale)
#   groesse fitness 20x12 [hof=8] [h=3]        Größe, Hof, Geschosse; weitere Felder als name=wert (n, marke, form, innen, d)
#   neu kino 430,512 20x12 [h=3] [hof=6] [n=Kino] [parkplatz=1] [vorplatz=1]      neuer Sonderbau (eigener Bau mit Fläche)
#   weg club                                   Sonderbau entfernen
#   laden kneipe 300,500 [marke=…]             Laden ins nächste passende Haus   ·   laden-weg friseur
#   grundstueck G3 330,610 12x9                Grundstück setzen oder verschieben ·   grundstueck-weg G6
#   frei 300,400,320,420                       Fläche frei halten (kein Haus)
#   einbahn an|aus|drehen 400,530              nächste Straße zum Punkt
#   platz Markt 300,400,320,420 [boden=WALK]   Platz anlegen                      ·   platz-weg Markt
#   bau Kino2 300,400 20x12 h=3 [art=halle]    fester Bau ohne Laden               ·   bau-weg Kino2
#   cfg hafen.hallen=16                        beliebiger Wert der Kartenbeschreibung (JSON-Wert)
import sys, os, json, re, subprocess, shutil, time, glob, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
ORD = 'art/karte2'; AE = ORD + '/aenderungen.json'; ED = ORD + '/edit'; os.makedirs(ED, exist_ok=True)
def lade(): return json.load(open(AE)) if os.path.exists(AE) else dict(hinweis='Änderungsliste des Karteneditors (tools/kartenedit.py). Karte = Generator + Beschreibung + diese Schritte.', schritte=[])
def schreib(d): json.dump(d, open(AE, 'w'), indent=1, ensure_ascii=False)
def block(): return json.load(open(ORD + '/block.json'))
def zahl(s): return float(s) if '.' in s else int(s)
def punkt(s): return [zahl(v) for v in s.split(',')]
def wert(s):
    try: return json.loads(s)
    except Exception: return s
def lauf(befehl, zeit=900):
    r = subprocess.run(befehl, shell=True, capture_output=True, text=True, timeout=zeit); return r.returncode, r.stdout + r.stderr


def parse(text):
    """Befehlstext → (Schritt, Punkt fürs Bild)"""
    t = text.split(); k = t[0]; opt = {}; frei = []
    for w in t[1:]:
        if '=' in w and not re.match(r'^[\w.]+=', w) is None and k != 'cfg': a, b = w.split('=', 1); opt[a] = wert(b)
        else: frei.append(w)
    def gr(s): b, tf = s.lower().split('x'); return zahl(b), zahl(tf)
    if k == 'setze': return dict(op='sonderbau_setzen', wer=frei[0], bei=punkt(frei[1]), **({'umkreis': opt['umkreis']} if 'umkreis' in opt else {})), punkt(frei[1])
    if k == 'groesse':
        f = dict(opt)
        if len(frei) > 1: f['b'], f['t'] = gr(frei[1])
        return dict(op='sonderbau_aendern', wer=frei[0], felder=f), frei[0]
    if k == 'neu':
        b, tf = gr(frei[2]); e = dict(s=frei[0], bei=punkt(frei[1]), b=b, t=tf, **opt)
        if e.get('hof') and 'hofname' not in e: e['hofname'] = 'Hof'
        return dict(op='sonderbau_neu', eintrag=e), punkt(frei[1])
    if k == 'weg': return dict(op='sonderbau_weg', wer=frei[0]), frei[0]
    if k == 'laden': return dict(op='laden_neu', s=frei[0], bei=punkt(frei[1]), **opt), punkt(frei[1])
    if k == 'laden-weg': return dict(op='laden_weg', s=frei[0], **opt), None
    if k == 'grundstueck':
        b, tf = gr(frei[2]) if len(frei) > 2 else (12, 9); p = punkt(frei[1]); return dict(op='grundstueck_setzen', id=frei[0], f=[p[0], p[1], b, tf], **opt), p
    if k == 'grundstueck-weg': return dict(op='grundstueck_weg', id=frei[0]), frei[0]
    if k == 'frei': f = punkt(frei[0]); return dict(op='frei', f=f), [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]
    if k == 'einbahn': return dict(op='einbahn', was=frei[0], bei=punkt(frei[1])), punkt(frei[1])
    if k == 'platz': f = punkt(frei[1]); return dict(op='platz_neu', n=frei[0], f=[[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]], **opt), [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]
    if k == 'platz-weg': return dict(op='platz_weg', n=frei[0]), None
    if k == 'bau':
        p = punkt(frei[1]); b, tf = gr(frei[2]); return dict(op='bau_neu', eintrag=dict(art=opt.pop('art', 'halle'), n=frei[0], x=p[0], y=p[1], b=b, t=tf, h=opt.pop('h', 1), d=opt.pop('d', 'flach'), **opt)), p
    if k == 'bau-weg': return dict(op='bau_weg', n=frei[0]), None
    if k == 'cfg': a, b = text[4:].split('=', 1); return dict(op='cfg', pfad=a.strip(), wert=wert(b.strip())), None
    raise SystemExit('Befehl nicht verstanden: ' + text)


def finde(B, name):
    """alles, was so heißt: (Art, Name, x, y)"""
    n = name.lower(); s, _, marke = n.partition(':'); out = []
    for e in B.get('sonderbauten', []):
        if (s in (e['s'], e['n'].lower())) and (not marke or e['marke'].lower() == marke): out.append(('Sonderbau', '%s %s' % (e['n'], e['marke']), sum(q[0] for q in e['bau']) / 4, sum(q[1] for q in e['bau']) / 4))
    for hs, g in zip(B['haus'], B['gebaeude']):
        if g['laden'] and n in (g['laden']['s'], (g['laden'].get('marke') or '').lower()) and not g['laden'].get('eigenbau'): out.append(('Laden', '%s %s (%s, Haus %d)' % (g['laden']['s'], g['laden'].get('marke') or '', g['viertel'], g['nr']), sum(q[0] for q in hs['p']) / len(hs['p']), sum(q[1] for q in hs['p']) / len(hs['p'])))
        elif n == (g.get('name') or '').lower() or n == 'haus%d' % g['nr']: out.append(('Bau', g.get('name') or g['art'], sum(q[0] for q in hs['p']) / len(hs['p']), sum(q[1] for q in hs['p']) / len(hs['p'])))
    for o in B.get('orte2', []):
        if n in o['n'].lower(): out.append(('Ort', o['n'], o['x'], o['y']))
    for o in B.get('orte', []):
        if n in (o.get('n') or '').lower() and o.get('p'): out.append(('Platz', o['n'], sum(q[0] for q in o['p']) / len(o['p']), sum(q[1] for q in o['p']) / len(o['p'])))
    for g in B.get('grundstuecke', []):
        if n in (g['id'].lower(), g['n'].lower()): out.append(('Grundstück', '%s %s' % (g['id'], g['n']), sum(q[0] for q in g['f']) / 4, sum(q[1] for q in g['f']) / 4))
    KN = {k['id']: k for k in B['netz']['knoten']}; str_ = {}
    for k in B['netz']['kanten']:
        if k['n'] and n in k['n'].lower(): a, b = KN[k['a']], KN[k['b']]; str_.setdefault(k['n'], []).append(((a['x'] + b['x']) / 2, (a['y'] + b['y']) / 2))
    for nm, pp in str_.items(): out.append(('Straße', '%s (%d Abschnitte)' % (nm, len(pp)), sum(p[0] for p in pp) / len(pp), sum(p[1] for p in pp) / len(pp)))
    for v, wahl in (('platte', lambda x, y: y < 200), ):
        pass
    return out


def ort(B, a):
    if re.match(r'^-?[\d.]+,-?[\d.]+$', a): return punkt(a), a
    tr = finde(B, a)
    if not tr: raise SystemExit('nichts gefunden: ' + a)
    return [tr[0][2], tr[0][3]], tr[0][1]


def bild(B, x, y, r, datei, quelle=None, titel=''):
    """Ausschnitt um (x, y) mit Raster alle 10 Felder und Beschriftung"""
    from PIL import Image, ImageDraw, ImageFont
    K = 3; S = max(4, min(14, int(900 / (2 * r)))); x0, y0 = max(0, int(x - r)), max(0, int(y - r)); x1, y1 = min(B['w'], int(x + r)), min(B['h'], int(y + r))
    g0 = Image.open(quelle or ORD + '/grundriss.png').convert('RGB'); im = g0.crop((x0 * K, y0 * K, x1 * K, y1 * K)).resize(((x1 - x0) * S, (y1 - y0) * S), Image.NEAREST); g = ImageDraw.Draw(im)
    F = lambda n, f=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if f else ''), n)
    P = lambda q: ((q[0] - x0) * S, (q[1] - y0) * S)
    def tx(q, s, n=15, farbe=(0, 0, 0), a='la'): g.text(P(q), s, font=F(n, True), fill=farbe, stroke_width=3, stroke_fill=(255, 255, 255), anchor=a)
    for gx in range((x0 // 10 + 1) * 10, x1, 10):
        g.line([P((gx, y0)), P((gx, y1))], fill=(255, 255, 255) if gx % 50 else (255, 240, 120), width=1); g.text((P((gx, y0))[0] + 2, 2), str(gx), font=F(12), fill=(0, 0, 0), stroke_width=2, stroke_fill=(255, 255, 255))
    for gy in range((y0 // 10 + 1) * 10, y1, 10):
        g.line([P((x0, gy)), P((x1, gy))], fill=(255, 255, 255) if gy % 50 else (255, 240, 120), width=1); g.text((2, P((x0, gy))[1] + 2), str(gy), font=F(12), fill=(0, 0, 0), stroke_width=2, stroke_fill=(255, 255, 255))
    if quelle is None:
        inn = lambda q: x0 <= q[0] <= x1 and y0 <= q[1] <= y1
        for e in B.get('sonderbauten', []):
            if e['hof']: g.polygon([P(q) for q in e['hof']], outline=(20, 150, 60))
            g.polygon([P(q) for q in e['bau']], outline=(20, 150, 60)); g.polygon([(p[0] + 1, p[1] + 1) for p in [P(q) for q in e['bau']]], outline=(20, 150, 60))
            if inn(e['bau'][0]): tx(e['bau'][0], '%s %s' % (e['n'], e['marke']), 16, (10, 100, 40), 'lb')
        for hs, gb in zip(B['haus'], B['gebaeude']):
            c = (sum(q[0] for q in hs['p']) / len(hs['p']), min(q[1] for q in hs['p']))
            if gb['laden'] and not gb['laden'].get('eigenbau') and inn(c): tx(c, gb['laden']['s'], 13, (170, 20, 20), 'mb')
        for gs in B.get('grundstuecke', []):
            g.polygon([P(q) for q in gs['f']], outline=(255, 225, 60))
            if inn(gs['f'][0]): tx(gs['f'][0], gs['id'], 16, (120, 90, 0), 'lb')
        KN = {k['id']: k for k in B['netz']['knoten']}
        for k, e in zip(B['netz']['kanten'], B['vec']['edges']):
            a, b = KN[k['a']], KN[k['b']]; m = ((a['x'] + b['x']) / 2, (a['y'] + b['y']) / 2)
            if not inn(m): continue
            if k['einbahn']:
                d = math.hypot(b['x'] - a['x'], b['y'] - a['y']) or 1; ux, uy = (b['x'] - a['x']) / d, (b['y'] - a['y']) / d; cx, cy = P(m)
                g.polygon([(cx + ux * 12, cy + uy * 12), (cx - ux * 8 - uy * 8, cy - uy * 8 + ux * 8), (cx - ux * 8 + uy * 8, cy - uy * 8 - ux * 8)], fill=(230, 90, 20), outline=(0, 0, 0))
            elif k['n'] and k['laenge'] > 30: tx(m, k['n'], 12, (60, 60, 60), 'mm')
    if titel: g.rectangle([0, im.size[1] - 26, im.size[0], im.size[1]], fill=(255, 255, 255)); g.text((6, im.size[1] - 23), titel, font=F(16, True), fill=(0, 0, 0))
    im.save(datei); return datei


def bauen(voll=False):
    """Generator → Prüfer → Spurnetz → Belegung (→ Verkehr, Abnahme-Bilder). Gibt eine Zusammenfassung zurück."""
    t0 = time.time(); z = {}
    code, out = lauf('python3 tools/stadtgen.py derblock2')
    if code or not os.path.exists(ORD + '/block.json'): print(out[-1500:]); raise SystemExit('Generator ist abgebrochen – Änderung zurücknehmen mit: kartenedit.py zurueck')
    z['generator'] = [l.strip() for l in out.split('\n') if re.search(r'Sonderbau|Grundstück|Einbahn|fehlt|verworfen|keine freie|Häuser nach', l)]
    code, out = lauf('python3 tools/stadt_pruef.py %s/block.json' % ORD); z['pruefer'] = (re.findall(r'\d+ Regeln geprüft · \d+ passen nicht', out) or ['Prüfer ohne Ergebnis: ' + out[-300:]])[0]
    z['fehler'] = [l.strip()[:160] + ' → ' + n.strip()[:200] for l, n in zip(out.split('\n'), out.split('\n')[1:]) if 'PASST NICHT' in l]
    code, out = lauf('python3 tools/spurnetz.py %s/block.json' % ORD); z['spurnetz'] = '%d Regeln passen nicht' % out.count('PASST NICHT'); z['fehler'] += [l.strip()[:200] for l in out.split('\n') if 'PASST NICHT' in l]
    lauf('python3 tools/belegung.py ' + ORD)
    if voll:
        code, out = lauf('node test/verkehr2-blase.cjs %s 10 8,12,18,22 1,2,3' % ORD); z['verkehr'] = (re.findall(r'Summe über.*', out) or ['Verkehrsmessung ohne Ergebnis'])[0][:170]
        lauf('python3 tools/karte2_abnahme.py ' + ORD); lauf('python3 tools/verkehr_zuschauen.py ' + ORD)
    else:
        code, out = lauf('node test/verkehr2-blase.cjs %s 5 12,22 1' % ORD); z['verkehr (kurz)'] = (re.findall(r'Summe über.*', out) or ['Verkehrsmessung ohne Ergebnis'])[0][:170]
    z['sekunden'] = round(time.time() - t0); return z


def zeigen(z):
    for l in z['generator']: print('  ·', l)
    print('  Prüfer:', z['pruefer'], '· Spurnetz:', z['spurnetz']); [print('  ✗', f) for f in z['fehler']]
    for k in ('verkehr', 'verkehr (kurz)'):
        if k in z: print('  %s: %s' % (k.capitalize(), z[k]))
    print('  Dauer: %d s' % z['sekunden'])


if __name__ == '__main__':
    a = sys.argv[1:]; voll = '--voll' in a; a = [x for x in a if x != '--voll']; notiz = ''
    if '-m' in a: i = a.index('-m'); notiz = a[i + 1]; a = a[:i] + a[i + 2:]
    if not a: print(open(__file__).read().split('import sys')[0]); sys.exit(0)
    k = a[0]
    if k == 'wo':
        for art, nm, x, y in finde(block(), ' '.join(a[1:])): print('%-11s %-52s %6.1f,%.1f' % (art, nm, x, y))
    elif k == 'zeig':
        B = block(); (x, y), nm = ort(B, a[1]); r = int(a[2]) if len(a) > 2 else 45; print(bild(B, x, y, r, '%s/zeig-%d-%d.png' % (ED, x, y), titel='%s · Mitte %d,%d · Raster 10 Felder (30 m)' % (nm, x, y)))
    elif k == 'liste':
        for st in lade()['schritte']: print('%3d  %s%s' % (st['nr'], st['text'], ('   # ' + st['notiz']) if st.get('notiz') else ''))
    elif k == 'tu':
        D = lade(); B0 = block(); shutil.copy(ORD + '/grundriss.png', ED + '/vorher.png'); stellen = []; n0 = len(D['schritte'])
        for text in a[1:]:
            st, wo = parse(text); st.update(nr=len(D['schritte']) + 1, text=text, **({'notiz': notiz} if notiz else {})); D['schritte'].append(st)
            if isinstance(wo, str):
                tr = finde(B0, wo); wo = [tr[0][2], tr[0][3]] if tr else None
            stellen.append((text, wo))
        schreib(D)
        try: z = bauen(voll)
        except SystemExit as e:
            D['schritte'] = D['schritte'][:n0]; schreib(D); print(e); print('Schritte nicht übernommen; Karte wird wiederhergestellt …'); bauen(False); sys.exit(1)
        B = block(); print('Schritt %s eingetragen und gebaut:' % ', '.join(str(n0 + i + 1) for i in range(len(a) - 1))); zeigen(z)
        from PIL import Image
        for i, (text, wo) in enumerate(stellen):
            if isinstance(wo, list) or wo is None:
                if wo is None: continue
            tr = None
            if text.split()[0] in ('setze', 'groesse', 'neu'):                      # zeigen, wo der Bau wirklich gelandet ist
                tr = finde(B, text.split()[1])
            x, y = (tr[0][2], tr[0][3]) if tr else wo
            if tr: print('  %s liegt jetzt bei %.0f,%.0f' % (tr[0][1].strip(), x, y))
            v = bild(B0, x, y, 40, ED + '/_v.png', quelle=ED + '/vorher.png', titel='vorher'); n = bild(B, x, y, 40, ED + '/_n.png', titel='nachher: ' + text)
            A, C = Image.open(v), Image.open(n); im = Image.new('RGB', (A.size[0] + C.size[0] + 10, max(A.size[1], C.size[1])), (255, 255, 255)); im.paste(A, (0, 0)); im.paste(C, (A.size[0] + 10, 0))
            f = '%s/schritt-%03d.png' % (ED, n0 + i + 1); im.save(f); print('  Bild:', f)
    elif k == 'zurueck':
        D = lade(); n = int(a[1]) if len(a) > 1 else 1; weg = D['schritte'][-n:]; D['schritte'] = D['schritte'][:-n] if n else D['schritte']; schreib(D)
        print('zurückgenommen:', '; '.join(s['text'] for s in weg) or '–'); zeigen(bauen(voll))
    elif k == 'bauen': zeigen(bauen(voll))
    elif k == 'sichern':
        code, out = lauf('python3 tools/preset.py save %s --ordner %s -m "%s"' % (a[1], ORD, notiz or 'Karteneditor, %d Schritte' % len(lade()['schritte']))); print(out.strip().split('\n')[-1])
    elif k == 'presets': print(lauf('python3 tools/preset.py list')[1])
    elif k == 'hol':
        q = glob.glob('presets/%s/karte/aenderungen.json' % a[1]); D = json.load(open(q[0])) if q else dict(lade(), schritte=[])
        schreib(D); print('Änderungsliste aus %s eingesetzt: %d Schritte%s' % (a[1], len(D['schritte']), '' if q else ' (das Preset hat keine Liste: Stand ohne Editor-Schritte)')); zeigen(bauen(voll))
    elif k == 'vergleich':
        from PIL import Image, ImageChops
        q = 'presets/%s/karte/grundriss.png' % a[1]; A = Image.open(q).convert('RGB'); C = Image.open(ORD + '/grundriss.png').convert('RGB'); d = ImageChops.difference(A, C).convert('L').point(lambda v: 255 if v > 24 else 0)
        import numpy as np
        from scipy import ndimage
        m = ndimage.binary_dilation(np.array(d) > 0, iterations=6); rot = Image.new('RGB', C.size, (255, 0, 0)); aus = Image.composite(Image.blend(C, rot, .45), Image.blend(C, Image.new('RGB', C.size, (255, 255, 255)), .35), Image.fromarray((m * 255).astype('uint8')))
        f = '%s/vergleich-%s.png' % (ED, a[1]); aus.save(f); lab, nn = ndimage.label(m); print('%d Stellen anders als %s (rot) · Bild: %s' % (nn, a[1], f))
        for sl in ndimage.find_objects(lab)[:25]: print('   bei %d,%d (%d × %d Felder)' % ((sl[1].start + sl[1].stop) / 6, (sl[0].start + sl[0].stop) / 6, (sl[1].stop - sl[1].start) / 3, (sl[0].stop - sl[0].start) / 3))
    else: print('unbekannt:', k)
