#!/usr/bin/env python3
# THE BLOCK – Prüfstand der Hauptfassung (Strang M, Paket M0; Auftrag siehe docs/plan/bauzettel-pruefstand-mh.md).
# Lässt alle Prüfungen der neuen Seite laufen und schreibt je Prüfung Rückgabewert, Dauer und die letzten Zeilen.
# Aufruf: python3 tools/pruefstand_mh.py <art> [--jobs N] [--datei <html>] [--nur a,b] [--zeit <s>] [--ziel <ordner>]
#   art: node   Rechentests test/k3-*.cjs (ohne -welt, ohne -mutationen), mit --ohne-gegenproben wo der Test es kennt
#        mut    die Gegenproben-Läufe: je test/k3-<x>-mutationen.cjs (eine Liste verfälschter Kerne) der Rechentest test/k3-<x>.cjs ohne --ohne-gegenproben
#               (er baut je Zeile eine verfälschte Kopie und muss auf jeder rot werden); liest der Test die Liste nicht, läuft die Liste selbst (Spur E)
#               berichtigt 09.12., 01:4x: vorher lief immer die Liste – bei den meisten nur Daten, rc 0 ohne Wirkung
#        welt   Welttests test/k3-*-welt.cjs und karte3-lade.cjs auf der Hauptfassung (Standard dist/der-block-spiel-raster-stadt.html)
#        liste  nur auflisten, was zu jeder Art gehört (und was ausgenommen ist, mit Grund)
# Ergebnis: <ziel>/<art>/<name>.txt (ganze Ausgabe) und <ziel>/ergebnis.json (je Prüfung: art, rc, dauer, datei, letzte Zeilen; wird zusammengeführt).
# Ein Ergebnis gilt erst, wenn der Lauf sein Ende gemeldet hat (F23): rc steht nur nach dem Ende im Ergebnis; Zeitgrenze → rc „zeit“.
import sys, os, re, json, time, glob, subprocess, hashlib
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
HAUPT = os.path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html')
# Ausgenommen, mit Grund (gelten nicht als Prüfung der Hauptfassung)
AUSNAHMEN = {
    'k3-einzel-gegenprobe': 'Werkzeug, braucht Test, Mutationsdatei und Namen als Argument',
    'k3-taxi-anfahrt-saaten': 'Werkzeug, braucht Saaten als Argument',
    'k3-stand-gesamt': 'Hilfsmodul der Wächter (wird von den Tests geladen), kein eigener Test',
    'k3-stellen-einmal': 'Hilfsmodul der Gegenproben-Stellen, läuft über k3-gegenproben-stellen',
    'k3-gruppe': 'Hilfsmodul der Welttests (Gruppen-Erwartung, M0), geprüft von k3-gruppe-pruef',
}
# Browser-Tests ohne „-welt“ im Namen: laufen auf der Hauptfassung (sonst nähmen sie ihre alte Vorgabe-Datei, F87) – ergänzt 09.12., 02:0x
WELT_AUCH = ['k3-autos-bild', 'k3-flug', 'k3-verkehr-motor', 'k3-wagenwahl']
LANG = {'k3-geldleiter': 3600, 'k3-pleiten-messung': 3600, 'k3-leistung': 900}   # Langläufe: eigene Zeitgrenze

def liste(art):
    alle = sorted(os.path.basename(f)[:-4] for f in glob.glob('test/k3-*.cjs'))
    if art == 'node': return [n for n in alle if not n.endswith('-welt') and not n.endswith('-mutationen') and n not in AUSNAHMEN and n not in WELT_AUCH]
    if art == 'mut': return [n[:-len('-mutationen')] for n in alle if n.endswith('-mutationen')]
    if art == 'welt': return ['karte3-lade'] + [n for n in alle if n.endswith('-welt')] + WELT_AUCH
    return []

def kennt(name, flag):
    try: return flag in open('test/%s.cjs' % name).read()
    except OSError: return False

def lauf(art, name, datei, zeit, ziel):
    wd = os.path.join('/tmp/pruefstand-mh', art, name); os.makedirs(wd, exist_ok=True)
    cmd = ['node', os.path.join(ROOT, 'test', name + '.cjs')]
    if art == 'mut' and not kennt(name, name + '-mutationen'): cmd = ['node', os.path.join(ROOT, 'test', name + '-mutationen.cjs')]   # Liste läuft selbst (Spur E)
    if art == 'node' and kennt(name, '--ohne-gegenproben'): cmd.append('--ohne-gegenproben')
    if art == 'welt': cmd.append(datei)
    t0 = time.time(); out = os.path.join(ziel, art, name + '.txt'); os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w') as fo:
        fo.write('$ ' + ' '.join(cmd) + '\n# Ordner ' + wd + '\n'); fo.flush()
        try: rc = subprocess.run(cmd, cwd=wd if art == 'welt' else ROOT, stdout=fo, stderr=subprocess.STDOUT, timeout=LANG.get(name, zeit)).returncode
        except subprocess.TimeoutExpired: rc = 'zeit'
    d = round(time.time() - t0)
    zeilen = open(out, errors='replace').read().splitlines()
    return name, dict(art=art, rc=rc, dauer=d, befehl=' '.join(cmd[1:]).replace(ROOT + '/', ''), ende=zeilen[-12:], zeit=time.strftime('%Y-%m-%d %H:%M'))

def main():
    av = sys.argv[1:]
    def opt(k, d=None):
        if k in av: i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
        return d
    jobs = int(opt('--jobs', '3')); datei = os.path.abspath(opt('--datei', HAUPT)); nur = opt('--nur'); zeit = int(opt('--zeit', '1800'))
    ziel = opt('--ziel', 'art/karte3/pruefstand-m0')
    art = av[0] if av else 'liste'
    if art == 'liste':
        for a in ('node', 'mut', 'welt'): print(a, len(liste(a)), ' '.join(liste(a)))
        print('ausgenommen:'); [print('  ', k, '–', v) for k, v in AUSNAHMEN.items()]; return
    namen = liste(art)
    if nur: namen = [n for n in namen if n in nur.split(',')]
    os.makedirs(ziel, exist_ok=True); ej = os.path.join(ziel, 'ergebnis.json')
    print('%s: %d Prüfungen, %d gleichzeitig%s' % (art, len(namen), jobs, ', Datei ' + datei if art == 'welt' else ''), flush=True)
    sha = hashlib.sha1(open(datei, 'rb').read()).hexdigest()[:12] if art == 'welt' else None
    with ThreadPoolExecutor(jobs) as ex:
        for name, r in ex.map(lambda n: lauf(art, n, datei, zeit, ziel), namen):
            if sha: r['datei'] = os.path.relpath(datei, ROOT); r['sha1'] = sha
            E = json.load(open(ej)) if os.path.exists(ej) else {}
            E[art + ':' + name] = r; json.dump(E, open(ej, 'w'), indent=1, ensure_ascii=False)
            print('%-34s rc=%-5s %5ds' % (name, r['rc'], r['dauer']), flush=True)
    print('ENDE', art)

if __name__ == '__main__': main()
