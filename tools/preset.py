#!/usr/bin/env python3
"""Karten-Presets: eine erzeugte Karte mit allem, was dazugehört, unter einem Namen sichern
und jederzeit wieder einsetzen.

  python3 tools/preset.py save  [<zusatz>] [-m "Notiz"] [--force]   aktuelle Karte sichern
        Der Name entsteht selbst: <stadtteil>-v<version>[-<zusatz>], z. B. der-block-v82-entwurf1.
        Version aus der Datei VERSION im Projektordner (oder --version 82).
        --ordner art/karte2  sichert einen Zwischenstand (Stufe) statt der Karte im Spiel.
  python3 tools/preset.py list                                   alle Presets zeigen
  python3 tools/preset.py show  <name>                           Einzelheiten
  python3 tools/preset.py check [<name>]                         Prüfsummen nachrechnen (ohne Name: alle)
  python3 tools/preset.py load  <name> [--mit-generator]         Preset ins Spiel einsetzen
  python3 tools/preset.py diff  <a> <b>                          zwei Presets vergleichen
  python3 tools/preset.py lock  <name> / unlock <name>           Preset gegen Überschreiben sperren

Ein Preset liegt in presets/<name>/ und enthält:
  karte/      block.json, bauauftrag.json, bericht.json, pruef.json, Pläne (png)
  generator/  die Werkzeuge, mit denen die Karte erzeugt wurde (stadtgen.py, Beschreibung, Prüfer)
  doku/       alle Plan-Dokumente (docs/plan/*.md) im Stand des Sicherns
  preset.json Name, Zeit, Notiz, Kennzahlen, Fassung je Dokument, Prüfsumme je Datei

Jedes save/lock/load schreibt eine Zeile ins Karten-Logbuch docs/plan/karten-logbuch.md.

'load' sichert die Karte, die gerade im Spiel liegt, vorher selbst als Preset '_vorher'.
Danach die Welt neu bauen (python3 tools/welt_bau.py), damit das Spiel die Karte bekommt.
"""
import sys, os, json, hashlib, shutil, datetime, glob, re

P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KARTE = os.path.join(P, 'art', 'block')
ZIEL = os.path.join(P, 'presets')
# Was zur Karte gehört (alles, was der Generator und der Prüfer schreiben). Alte Sicherungen (*_v76*) nicht.
KARTEN_DATEIEN = ['block.json', 'bauauftrag.json', 'bericht.json', 'pruef.json']
KARTEN_BILDER = ['grundriss.png', 'netz.png', 'pruef.png', 'pruef2.png', 'hoehe.png', 'zonen.png', 'orte.png']
PFLICHT = ['block.json']
GENERATOR = ['tools/stadtgen.py', 'tools/stadt_pruef.py']  # dazu die Beschreibung(en) tools/stadt_*.py


def sha(pfad):
    h = hashlib.sha256()
    with open(pfad, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def ende(msg, code=1):
    print(msg)
    sys.exit(code)


def name_ok(n):
    if not re.fullmatch(r'[A-Za-z0-9_][A-Za-z0-9_.\-]{0,60}', n):
        ende('Name nur aus Buchstaben, Ziffern, _ - . (ohne Leerzeichen): ' + n)
    return n


def ordner(n):
    return os.path.join(ZIEL, name_ok(n))


def lies(n):
    f = os.path.join(ordner(n), 'preset.json')
    if not os.path.exists(f):
        ende('Preset gibt es nicht: %s  (vorhanden: %s)' % (n, ', '.join(alle()) or 'keins'))
    return json.load(open(f))


def alle():
    if not os.path.isdir(ZIEL):
        return []
    return sorted(d for d in os.listdir(ZIEL) if os.path.exists(os.path.join(ZIEL, d, 'preset.json')))


def spielversion():
    f = os.path.join(P, 'VERSION')
    if os.path.exists(f):
        v = open(f).read().strip()
        if v:
            return 'V' + v.lstrip('Vv')
    try:
        c = open(os.path.join(P, 'CLAUDE.md'), encoding='utf-8').read()
        v = re.findall(r'\bV(\d{2,3})\b', c)
        return 'V' + str(max(int(x) for x in v)) if v else None
    except Exception:
        return None


def kennzahlen(blockjson):
    try:
        d = json.load(open(blockjson, encoding='utf-8'))
    except Exception as ex:
        return dict(stadt='(block.json nicht lesbar: %s)' % str(ex)[:60], felder=[None, None], gebaeude=None, schluessel=[])
    netz = d.get('netz') or {}
    welt = d.get('welt') or {}
    geb = d.get('gebaeude') or []
    k = dict(
        stadt=d.get('name'), felder=[d.get('w'), d.get('h')], massstab_m=d.get('massstab'),
        generator=d.get('gen'),
        haeuser=len(d.get('haus') or []), gebaeude=len(geb),
        kaufbar=sum(1 for g in geb if isinstance(g, dict) and g.get('kaufbar')),
        bewohner=sum(int(g.get('bewohner') or 0) for g in geb if isinstance(g, dict)),
        kreuzungen=len(netz.get('knoten') or []), kanten=len(netz.get('kanten') or []),
        viertel=len(d.get('viertel') or []), orte=len(d.get('orte') or []),
        kacheln=[welt.get('nx'), welt.get('ny')] if welt else None,
        hoehe=bool(d.get('hoehe') or d.get('hm')),
        schluessel=sorted(d.keys()),
    )
    return k


def pruefstand():
    """Ergebnis des Prüfers, soweit vorhanden (nur lesen, nichts neu rechnen)."""
    out = {}
    f = os.path.join(KARTE, 'bericht.json')
    if os.path.exists(f):
        try:
            b = json.load(open(f, encoding='utf-8'))
            e = b.get('ergebnis')
            if isinstance(e, list):
                out['regeln'] = len(e)
                out['fehler'] = sum(1 for x in e if isinstance(x, dict) and str(x.get('status', x.get('ok', ''))).lower() in ('fehler', 'false', 'rot'))
            elif isinstance(e, dict):
                out['regeln'] = len(e)
                out['fehler'] = sum(1 for x in e.values() if (isinstance(x, dict) and (x.get('ok') is False or str(x.get('status', '')).lower() == 'fehler')) or x is False)
        except Exception as ex:
            out['hinweis'] = 'bericht.json nicht lesbar: %s' % ex
    f = os.path.join(KARTE, 'pruef.json')
    if os.path.exists(f):
        try:
            out['funde'] = len(json.load(open(f, encoding='utf-8')))
        except Exception:
            pass
    return out


def beschreibungen():
    return sorted(os.path.relpath(f, P) for f in glob.glob(os.path.join(P, 'tools', 'stadt_*.py')) if not f.endswith('stadt_pruef.py'))


def kopiere_ordner_nach(zielordner, quelle):
    """Zwischenstand einer Karte (z. B. art/karte2 mit Stufe 1) statt der Karte im Spiel."""
    os.makedirs(os.path.join(zielordner, 'karte'), exist_ok=True)
    os.makedirs(os.path.join(zielordner, 'generator'), exist_ok=True)
    dateien = {}
    q = os.path.join(P, quelle)
    if not os.path.isdir(q): ende('Ordner fehlt: ' + q)
    for f in sorted(os.listdir(q)):
        if os.path.isfile(os.path.join(q, f)):
            z = os.path.join(zielordner, 'karte', f); shutil.copy2(os.path.join(q, f), z)
            dateien['karte/' + f] = dict(sha256=sha(z), bytes=os.path.getsize(z))
    for rel in GENERATOR + beschreibungen() + ['tools/gelaende.py'] + sorted(os.path.relpath(f, P) for f in glob.glob(os.path.join(P, 'tools', 'karte2_*.py'))):
        f = os.path.join(P, rel)
        if os.path.exists(f):
            z = os.path.join(zielordner, 'generator', os.path.basename(rel)); shutil.copy2(f, z)
            dateien['generator/' + os.path.basename(rel)] = dict(sha256=sha(z), bytes=os.path.getsize(z))
    return dateien


def stufen_kennzahlen(zielordner):
    k = dict(stadt=None, felder=[None, None], gebaeude=None, schluessel=[]); pr = {}
    for f in sorted(glob.glob(os.path.join(zielordner, 'karte', 'stufe*.json')), reverse=True):
        try:
            d = json.load(open(f, encoding='utf-8'))
            k.update(stadt=d.get('stadt'), felder=d.get('felder') or [None, None], stufe=d.get('stufe'), massstab_m=d.get('massstab_m'), hoehe=d.get('hoehe'), strassen=len(d.get('strassen') or []))
            e = d.get('pruefung') or []
            pr = dict(regeln=len(e), fehler=sum(1 for x in e if not x.get('ok')))
            break
        except Exception:
            pass
    return k, pr


def kopiere_karte_nach(zielordner):
    os.makedirs(os.path.join(zielordner, 'karte'), exist_ok=True)
    os.makedirs(os.path.join(zielordner, 'generator'), exist_ok=True)
    dateien = {}
    for n in KARTEN_DATEIEN + KARTEN_BILDER:
        q = os.path.join(KARTE, n)
        if os.path.exists(q):
            z = os.path.join(zielordner, 'karte', n)
            shutil.copy2(q, z)
            dateien['karte/' + n] = dict(sha256=sha(z), bytes=os.path.getsize(z))
        elif n in PFLICHT:
            ende('Es fehlt ' + q + ' – erst die Karte erzeugen.')
    for rel in GENERATOR + beschreibungen():
        q = os.path.join(P, rel)
        if os.path.exists(q):
            z = os.path.join(zielordner, 'generator', os.path.basename(rel))
            shutil.copy2(q, z)
            dateien['generator/' + os.path.basename(rel)] = dict(sha256=sha(z), bytes=os.path.getsize(z))
    return dateien


DOKU = os.path.join(P, 'docs', 'plan')
LOGBUCH = os.path.join(DOKU, 'karten-logbuch.md')
LOGKOPF = """# THE BLOCK – Karten-Logbuch

Wird von `tools/preset.py` geschrieben, nicht von Hand. Jede gesicherte Karte steht hier mit Stadtteil, Spielversion, Kennzahlen, Prüfergebnis und den Fassungen der Plan-Dokumente, nach denen sie erzeugt wurde. So lässt sich jede Karte zurückverfolgen. Die Karte selbst liegt in `presets/<name>/`, samt Kopie aller Plan-Dokumente (`doku/`) und des Generator-Stands (`generator/`).

Name eines Presets: `<stadtteil>-v<spielversion>[-<zusatz>]`.

| Zeit | Vorgang | Preset | Stadtteil | Version | Felder | Gebäude | Prüfung | Notiz |
|---|---|---|---|---|---|---|---|---|
"""


def slug(t):
    t = (t or 'karte').lower()
    for a_, b_ in (('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss')):
        t = t.replace(a_, b_)
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-') or 'karte'


def auto_name(zusatz=None, version=None):
    stadt = None
    try:
        stadt = json.load(open(os.path.join(KARTE, 'block.json'), encoding='utf-8')).get('name')
    except Exception:
        pass
    v = (version or spielversion() or 'V0').lstrip('Vv')
    return slug(stadt) + '-v' + slug(v) + ('-' + slug(zusatz) if zusatz else '')


def doku_kopieren(zielordner):
    """Alle Plan-Dokumente mitsichern; je Dokument die Titelzeile (dort steht die Fassung)."""
    out, fass = {}, {}
    z = os.path.join(zielordner, 'doku')
    os.makedirs(z, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(DOKU, '*.md'))):
        b = os.path.basename(f)
        if b == 'karten-logbuch.md':
            continue
        shutil.copy2(f, os.path.join(z, b))
        out['doku/' + b] = dict(sha256=sha(os.path.join(z, b)), bytes=os.path.getsize(f))
        try:
            kopf = open(f, encoding='utf-8').readline().strip().lstrip('# ').strip()
        except Exception:
            kopf = ''
        fass[b] = kopf
    return out, fass


def logbuch(vorgang, meta):
    if not os.path.exists(LOGBUCH):
        open(LOGBUCH, 'w', encoding='utf-8').write(LOGKOPF)
    k = meta.get('kennzahlen', {})
    p = meta.get('pruefung') or {}
    pr = ('%s Regeln, %s Fehler' % (p.get('regeln', '?'), p['fehler'])) if 'fehler' in p else '–'
    fe = k.get('felder') or [None, None]
    z = '| %s | %s | `%s` | %s | %s | %s×%s | %s | %s | %s |\n' % (
        datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), vorgang, meta['name'], k.get('stadt'), meta.get('spielversion'),
        fe[0], fe[1], k.get('gebaeude'), pr, (meta.get('notiz') or '').replace('|', '/'))
    open(LOGBUCH, 'a', encoding='utf-8').write(z)


def cmd_save(n, notiz='', force=False, still=False, ordner_quelle=None):
    o = ordner(n)
    if os.path.exists(os.path.join(o, 'preset.json')):
        alt = json.load(open(os.path.join(o, 'preset.json')))
        if alt.get('gesperrt'):
            ende('Preset %s ist gesperrt (lock). Anderen Namen nehmen oder erst unlock.' % n)
        if not force:
            ende('Preset %s gibt es schon (vom %s). Anderen Namen nehmen oder --force.' % (n, alt.get('zeit')))
        shutil.rmtree(o)
    dateien = kopiere_ordner_nach(o, ordner_quelle) if ordner_quelle else kopiere_karte_nach(o)
    dd, fassungen = doku_kopieren(o)
    dateien.update(dd)
    meta = dict(
        name=n, zeit=datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), notiz=notiz,
        spielversion=spielversion(), gesperrt=False,
        kennzahlen=kennzahlen(os.path.join(o, 'karte', 'block.json')),
        pruefung=pruefstand(), doku=fassungen, dateien=dateien,
    )
    if ordner_quelle:
        meta['kennzahlen'], meta['pruefung'] = stufen_kennzahlen(o); meta['zwischenstand'] = ordner_quelle
    try:
        src = open(os.path.join(o, 'generator', os.path.basename(beschreibungen()[0])), encoding='utf-8').read()
        m = re.search(r'seed\s*=\s*(\d+)', src)
        if m:
            meta['seed'] = int(m.group(1))
    except Exception:
        pass
    json.dump(meta, open(os.path.join(o, 'preset.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    logbuch('gesichert', meta)
    if not still:
        k = meta['kennzahlen']
        print('Gesichert: presets/%s  (%s, %s×%s Felder, %s Gebäude, %s Dateien, %.1f MB)' % (
            n, k['stadt'], k['felder'][0], k['felder'][1], k['gebaeude'], len(dateien), sum(d['bytes'] for d in dateien.values()) / 1e6))
    return meta


def cmd_check(n, still=False):
    meta = lies(n)
    o = ordner(n)
    schlecht = []
    for rel, d in meta['dateien'].items():
        f = os.path.join(o, rel)
        if not os.path.exists(f):
            schlecht.append(rel + ' fehlt')
        elif sha(f) != d['sha256']:
            schlecht.append(rel + ' verändert')
    if not still:
        print('%-28s %s' % (n, 'in Ordnung (%d Dateien)' % len(meta['dateien']) if not schlecht else 'BESCHÄDIGT: ' + '; '.join(schlecht)))
    return schlecht


def aktuell():
    """Name des Presets, das gerade im Spiel liegt (gleiche block.json), sonst None."""
    f = os.path.join(KARTE, 'block.json')
    if not os.path.exists(f):
        return None
    h = sha(f)
    for n in alle():
        d = json.load(open(os.path.join(ZIEL, n, 'preset.json')))['dateien'].get('karte/block.json')
        if d and d['sha256'] == h and not n.startswith('_'):
            return n
    return None


def cmd_list():
    ns = alle()
    if not ns:
        ende('Noch keine Presets. Anlegen: python3 tools/preset.py save <name> -m "Notiz"', 0)
    akt = aktuell()
    print('%-2s %-26s %-17s %-9s %-10s %-8s %s' % ('', 'Name', 'gesichert', 'Felder', 'Gebäude', 'Prüfung', 'Notiz'))
    for n in ns:
        m = json.load(open(os.path.join(ZIEL, n, 'preset.json')))
        k = m['kennzahlen']
        p = m.get('pruefung') or {}
        pr = ('%s Fehler' % p['fehler']) if 'fehler' in p else '–'
        print('%-2s %-26s %-17s %-9s %-10s %-8s %s' % (
            '*' if n == akt else ('🔒' if m.get('gesperrt') else ''), n, m['zeit'],
            '%s×%s' % tuple(k['felder']), k['gebaeude'], pr, m.get('notiz', '')))
    print('\n* = liegt gerade im Spiel' + ('' if akt else '   (die Karte im Spiel ist in keinem Preset gesichert!)'))


def cmd_show(n):
    m = lies(n)
    print(json.dumps({k: v for k, v in m.items() if k not in ('dateien', 'doku')}, indent=1, ensure_ascii=False))
    print('Plan-Dokumente im Stand des Sicherns:')
    for b_, kopf in (m.get('doku') or {}).items():
        print('  %-28s %s' % (b_, kopf[:110]))
    for rel, d in m['dateien'].items():
        print('  %-34s %9d Bytes  %s' % (rel, d['bytes'], d['sha256'][:12]))


def cmd_load(n, mit_generator=False):
    schlecht = cmd_check(n, still=True)
    if schlecht:
        ende('Preset %s ist beschädigt, wird nicht eingesetzt: %s' % (n, '; '.join(schlecht)))
    meta = lies(n)
    o = ordner(n)
    if os.path.exists(os.path.join(KARTE, 'block.json')) and aktuell() is None:
        cmd_save('_vorher', notiz='selbst gesichert vor load ' + n, force=True, still=True)
        print('Die bisherige Karte war in keinem Preset; gesichert als presets/_vorher.')
    # Alles entfernen, was zur alten Karte gehört, damit nichts Gemischtes liegen bleibt
    for x in KARTEN_DATEIEN + KARTEN_BILDER:
        f = os.path.join(KARTE, x)
        if os.path.exists(f):
            os.remove(f)
    os.makedirs(KARTE, exist_ok=True)
    for rel in meta['dateien']:
        if rel.startswith('karte/'):
            shutil.copy2(os.path.join(o, rel), os.path.join(KARTE, os.path.basename(rel)))
        elif mit_generator and rel.startswith('generator/'):
            shutil.copy2(os.path.join(o, rel), os.path.join(P, 'tools', os.path.basename(rel)))
    logbuch('ins Spiel eingesetzt', meta)
    k = meta['kennzahlen']
    print('Eingesetzt: %s  (%s, %s×%s Felder, %s Gebäude)%s' % (n, k['stadt'], k['felder'][0], k['felder'][1], k['gebaeude'],
                                                             ' samt Generator' if mit_generator else ''))
    print('Jetzt: python3 tools/welt_bau.py (und KIT=1 python3 tools/welt_bau.py)')


def cmd_diff(a, b):
    A, B = lies(a), lies(b)
    ka, kb = A['kennzahlen'], B['kennzahlen']
    print('%-14s %-22s %-22s' % ('', a, b))
    for key in ['stadt', 'felder', 'haeuser', 'gebaeude', 'kaufbar', 'bewohner', 'kreuzungen', 'kanten', 'viertel', 'orte', 'kacheln', 'hoehe']:
        va, vb = ka.get(key), kb.get(key)
        print('%-14s %-22s %-22s %s' % (key, va, vb, '' if va == vb else '≠'))
    print('%-14s %-22s %-22s' % ('seed', A.get('seed'), B.get('seed')))
    print('%-14s %-22s %-22s' % ('Prüfung', A.get('pruefung'), B.get('pruefung')))
    na = set(ka.get('schluessel', [])) - set(kb.get('schluessel', []))
    nb = set(kb.get('schluessel', [])) - set(ka.get('schluessel', []))
    if na or nb:
        print('Schichten nur in %s: %s' % (a, sorted(na) or '–'))
        print('Schichten nur in %s: %s' % (b, sorted(nb) or '–'))
    gl = [r for r in A['dateien'] if r in B['dateien'] and A['dateien'][r]['sha256'] == B['dateien'][r]['sha256']]
    print('Gleiche Dateien: %s' % (', '.join(gl) or 'keine'))


def cmd_lock(n, zu):
    m = lies(n)
    m['gesperrt'] = zu
    json.dump(m, open(os.path.join(ordner(n), 'preset.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    logbuch('gesperrt (abgenommen)' if zu else 'entsperrt', m)
    print('%s ist jetzt %s.' % (n, 'gesperrt' if zu else 'entsperrt'))


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help', 'help'):
        ende(__doc__, 0)
    c, rest = a[0], a[1:]
    flags = [x for x in rest if x.startswith('--')]
    notiz = ''
    if '-m' in rest:
        i = rest.index('-m')
        notiz = rest[i + 1] if i + 1 < len(rest) else ''
        rest = rest[:i] + rest[i + 2:]
    pos = [x for x in rest if not x.startswith('--')]
    version = None
    if '--version' in rest:
        i = rest.index('--version')
        version = rest[i + 1] if i + 1 < len(rest) else None
        pos = [x for x in pos if x != version]
    quelle0 = None
    if '--ordner' in rest:
        i = rest.index('--ordner'); quelle0 = rest[i + 1] if i + 1 < len(rest) else None
        pos = [x for x in pos if x != quelle0]
    if c == 'save' and len(pos) <= 1:
        quelle = quelle0
        nm = auto_name(pos[0] if pos else None, version)
        if quelle:                                   # Stadtteil aus dem Zwischenstand, nicht aus der Karte im Spiel
            try:
                st = json.load(open(sorted(glob.glob(os.path.join(P, quelle, 'stufe*.json')))[-1], encoding='utf-8')).get('stadt')
                nm = slug(st) + '-v' + slug((version or spielversion() or 'V0').lstrip('Vv')) + ('-' + slug(pos[0]) if pos else '')
            except Exception:
                pass
        cmd_save(nm, notiz, '--force' in flags, ordner_quelle=quelle)
    elif c == 'list':
        cmd_list()
    elif c == 'show' and len(pos) == 1:
        cmd_show(pos[0])
    elif c == 'check':
        bad = 0
        for n in (pos or alle()):
            bad += bool(cmd_check(n))
        sys.exit(1 if bad else 0)
    elif c == 'load' and len(pos) == 1:
        cmd_load(pos[0], '--mit-generator' in flags)
    elif c == 'diff' and len(pos) == 2:
        cmd_diff(pos[0], pos[1])
    elif c in ('lock', 'unlock') and len(pos) == 1:
        cmd_lock(pos[0], c == 'lock')
    else:
        ende(__doc__)
