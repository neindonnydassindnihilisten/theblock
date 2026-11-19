# Vorbild: SB7, SB8 – ganze Stadt in einem Lauf (Auftrag 2026-11-18-0048, Nachtarbeit; entschieden nach Vorschlag: die Stadt mit Häusern wird Hauptspieldatei).
"""Baut die Stadt mit Häusern und Läden aus dem Stand (art/karte3/geo/stand-l2.json) und schreibt die Hauptspieldatei.

    python3 tools/karte3/stadt.py [--aus dist/der-block-karte3.html] [--ohne-pruefung]

Kette: laeden.py → haeuser.py (mit Läden) → pruef_haeuser.py und pruef_laeden.py (Bericht pruefung.txt) → sonderbauten.py → daecher.py (Bericht pruefung-daecher.txt) → spurnetz3.py, gehwege3.py und bevoelkerung3.py (mit Prüfung) → haeuser_probe.py (Kopie von art/karte3/l3
mit Häusern in einem Arbeitsordner) → welt3.py (VERKEHR3: Verkehr mit) → Spieldatei. art/karte3/l3 selbst bleibt ohne Häuser (Grundlage für die Prüfer von Boden und Wasser).
Wird von hand_uebernehmen.py am Ende aufgerufen, damit die Häuser bei einem Neubau der Grundstücke nicht verloren gehen.
"""
import os, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORD = 'art/karte3/stadt-haeuser'


def lauf(cmd, ausgabe=None, pflicht=True, env=None):
    t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT, env=dict(os.environ, **(env or {})))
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
    # Sonderbauten (Auftrag 2026-11-18-1847, Kesselhaus abgenommen 18:47): nach den Häusern, mit eigener Prüfung (Befunde brechen nicht ab)
    lauf([py, 'tools/karte3/sonderbauten.py', ORD + '/haeuser.json', '--aus', ORD])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_sonder.py', ORD + '/haeuser.json'], ausgabe=ORD + '/pruefung-sonder.txt', pflicht=False); print(r.stdout.strip().splitlines()[-1])
    # Dächer (Auftrag 2026-11-19-0506, Probe 2 abgenommen 05:05 „Ich fand die Dächer tatsächlich voll ok jetzt“): Dach aus dem Grundriss, Pult, Geländer, Oberlichter; mit Prüfung
    lauf([py, 'tools/karte3/daecher.py', ORD + '/haeuser.json', '--aus', ORD])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_daecher.py', ORD + '/haeuser.json'], ausgabe=ORD + '/pruefung-daecher.txt', pflicht=False); print(r.stdout.strip().splitlines()[-1])
    # Verkehr (Nacht 18.11.): Spurnetz aus den Straßen, Parkplätze nicht vor Einfahrten; Bevölkerung als Daten; beides mit Prüfung
    lauf([py, 'tools/karte3/spurnetz3.py', '--haeuser', ORD + '/haeuser.json'])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_spurnetz3.py'], ausgabe='art/karte3/spurnetz-pruefung.txt', pflicht=False); print(r.stdout.strip().splitlines()[-1])
    lauf([py, 'tools/karte3/gehwege3.py'])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_gehwege3.py'], ausgabe='art/karte3/gehwege-pruefung.txt', pflicht=False); print(r.stdout.strip().splitlines()[-1])
    lauf([py, 'tools/karte3/bevoelkerung3.py'])
    if '--ohne-pruefung' not in a:
        r = lauf([py, 'tools/karte3/pruef_bevoelkerung3.py'], ausgabe='art/karte3/bevoelkerung-pruefung.txt', pflicht=False); print(r.stdout.strip().splitlines()[-1])
    arb = os.path.join(tempfile.gettempdir(), 'theblock-l3-stadt')
    r = lauf([py, 'tools/karte3/haeuser_probe.py', ORD + '/haeuser.json', arb, '--aus', aus], env={'VERKEHR3': 'art/karte3/spurnetz.json'}); print(r.stdout.strip())
