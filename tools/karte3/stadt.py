# Vorbild: SB7, SB8 – ganze Stadt in einem Lauf (Auftrag 2026-11-18-0048, Nachtarbeit; entschieden nach Vorschlag: die Stadt mit Häusern wird Hauptspieldatei).
"""Baut die Stadt mit Häusern und Läden aus dem Stand (art/karte3/geo/stand-l2.json) und schreibt die Hauptspieldatei.

    python3 tools/karte3/stadt.py [--aus dist/der-block-karte3.html] [--ohne-pruefung]

Kette: laeden.py → haeuser.py (mit Läden) → pruef_haeuser.py und pruef_laeden.py (Bericht pruefung.txt) → haeuser_probe.py (Kopie von art/karte3/l3
mit Häusern in einem Arbeitsordner) → welt3.py → Spieldatei. art/karte3/l3 selbst bleibt ohne Häuser (Grundlage für die Prüfer von Boden und Wasser).
Wird von hand_uebernehmen.py am Ende aufgerufen, damit die Häuser bei einem Neubau der Grundstücke nicht verloren gehen.
"""
import os, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORD = 'art/karte3/stadt-haeuser'


def lauf(cmd, ausgabe=None, pflicht=True):
    t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    if ausgabe: open(os.path.join(ROOT, ausgabe), 'w').write(r.stdout)
    if r.returncode != 0 and pflicht: print(r.stdout[-2000:], r.stderr[-2000:]); sys.exit('Fehler in: ' + ' '.join(cmd))
    print('%-70s %5.0f s' % (' '.join(c.replace(ROOT + '/', '') for c in cmd[1:3]), time.time() - t)); return r


if __name__ == '__main__':
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1] if '--aus' in a else 'dist/der-block-karte3.html'
    py = sys.executable
    lauf([py, 'tools/karte3/laeden.py', '--aus', ORD])
    lauf([py, 'tools/karte3/haeuser.py', '--aus', ORD, '--laeden', ORD + '/laeden.json'])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_haeuser.py', ORD + '/haeuser.json'], ausgabe=ORD + '/pruefung.txt', pflicht=False)       # Befunde brechen nicht ab, sie stehen im Bericht
        print('\n'.join(r.stdout.strip().splitlines()[-3:]))
        r = lauf([py, 'tools/karte3/pruef_laeden.py', ORD + '/laeden.json'], ausgabe=ORD + '/pruefung-laeden.txt', pflicht=False)
        print('\n'.join(r.stdout.strip().splitlines()[-2:]))
    arb = os.path.join(tempfile.gettempdir(), 'theblock-l3-stadt')
    r = lauf([py, 'tools/karte3/haeuser_probe.py', ORD + '/haeuser.json', arb, '--aus', aus]); print(r.stdout.strip())
