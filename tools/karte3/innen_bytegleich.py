# AUSBAU-E (Auftrag 2026-11-29-2319-ausbau-e): Prüfung „ohne Schalter byte-gleich“ – baut die Hauptspieldatei und die Gamedesign-Probe ohne INNEN neu
# und vergleicht sie Byte für Byte mit den Dateien im Zweig (beide unverändert seit f9005ac). Aufruf: python3 tools/karte3/innen_bytegleich.py
import os, sys, subprocess, tempfile, filecmp
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
T = tempfile.mkdtemp(prefix='innen-byte-'); env = {k: v for k, v in os.environ.items() if k != 'INNEN'}; env['VERKEHR3'] = 'art/karte3/spurnetz.json'; fehler = 0
for name, ziel, extra in (('Hauptspieldatei', 'dist/der-block-karte3.html', {}), ('Gamedesign-Probe', 'dist/der-block-karte3-probe-gamedesign.html', {'GAMEDESIGN': '1'})):
    aus = os.path.join(T, os.path.basename(ziel))
    r = subprocess.run([sys.executable, 'tools/karte3/haeuser_probe.py', 'art/karte3/stadt-haeuser/haeuser.json', os.path.join(T, 'arb-' + name), '--aus', aus], env=dict(env, **extra), capture_output=True, text=True)
    gleich = r.returncode == 0 and filecmp.cmp(aus, ziel, shallow=False)
    alt = subprocess.run(['git', 'diff', '--quiet', 'f9005ac', '--', ziel]).returncode == 0
    print('%s: %s neu gebaut ohne INNEN %s; Datei im Zweig %s f9005ac' % (name, ziel, 'BYTE-GLEICH' if gleich else 'UNGLEICH (Rückgabe %d)' % r.returncode, 'gleich' if alt else 'UNGLEICH'))
    fehler += (not gleich) + (not alt)
print('ERGEBNIS: byte-gleich' if not fehler else 'ERGEBNIS: %d Abweichungen' % fehler); sys.exit(1 if fehler else 0)
