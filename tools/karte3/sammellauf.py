# Sammellauf Karte 3 (Auftrag 2026-11-18-0048): alle Prüfer und Tests der Karte 3 in einem Befehl, Zusammenfassung in art/karte3/pruefungen.txt.
"""Aufruf: python3 tools/karte3/sammellauf.py [--schnell] [--motor]
  --schnell  ohne die langen Verkehrsläufe (Blase 3 min statt 10, Fußgänger 2 min)
  --motor    dazu die Spieldatei im Browser (Verkehr im Motor, Ladetest „Neu zum Testen“; rund 25 Minuten)
Je Prüfung: ok / Befunde (Zahl, mit dem Wert des letzten Laufs daneben) / FEHLER (Absturz oder Test rot). Rückgabewert 1, wenn ein Test rot ist,
ein Absturz vorkommt oder Befunde mehr geworden sind als im letzten Lauf. Gegenproben laufen mit (jede muss anschlagen).
Nicht dabei: pruef_l3.py (braucht 3,5 GB, nur einzeln), Prüfer der Verlaufs-Stände (pruef_bau, pruef_boden, pruef_formen)."""
import os, re, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUS = 'art/karte3/pruefungen.txt'
HAUS = 'art/karte3/stadt-haeuser'


def liste(schnell, motor):
    py = sys.executable; S = [
        ('Netz (S-Regeln, Blöcke, Sonderflächen)', [py, 'tools/karte3/pruef_netz.py'], None),
        ('Geometrie Stand L2 (P1–P15)', [py, 'tools/karte3/pruef_geo.py', 'art/karte3/geo/stand-l2.json'], 'geo'),
        ('Wasser in der Spieldatei (m² falsch)', [py, 'tools/karte3/pruef_wasser.py', 'dist/der-block-karte3.html'], 'mess'),
        ('Häuser H1–H26', [py, 'tools/karte3/pruef_haeuser.py', HAUS + '/haeuser.json'], 'codes'),
        ('Läden L1–L22', [py, 'tools/karte3/pruef_laeden.py', HAUS + '/laeden.json'], 'codes'),
        ('Spurnetz V1–V15', [py, 'tools/karte3/pruef_spurnetz3.py'], None),
        ('Spurnetz Gegenprobe', [py, 'tools/karte3/pruef_spurnetz3.py', '--gegenprobe'], 'gegen'),
        ('Gehwege G1–G7', [py, 'tools/karte3/pruef_gehwege3.py'], None),
        ('Gehwege Gegenprobe', [py, 'tools/karte3/pruef_gehwege3.py', '--gegenprobe'], 'gegen'),
        ('Bevölkerung B1–B12', [py, 'tools/karte3/pruef_bevoelkerung3.py'], None),
        ('Bevölkerung Gegenprobe', [py, 'tools/karte3/pruef_bevoelkerung3.py', '--gegenprobe'], 'gegen'),
        ('Fundament F1–F9', ['node', 'test/k3-fundament.cjs'], 'test'),
        ('Benannte, eine Spielwoche', ['node', 'test/k3-leute.cjs'], 'test'),
        ('Verkehr um den Spieler', ['node', 'test/k3-blase.cjs'] + (['3', '1'] if schnell else []), 'test'),
        ('Fußgänger mit Verkehr', ['node', 'test/k3-fuss.cjs'] + (['2', '1'] if schnell else ['10', '2']), 'test'),
        ('Fußgänger Gegenprobe', ['node', 'test/k3-fuss.cjs', '2', '1', '--gegenprobe'], 'test'),
        ('Fahrphysik Fassung 5/6 (Zielwerte, Bildrate, Gänge, Automatik, Drift, Federung)', ['node', 'test/k3-fahren.cjs'], 'test'),
        ('Fahrphysik Gegenprobe (Bremse halbiert, Haftung hinten ×3)', ['node', 'test/k3-fahren.cjs', '--gegenprobe'], 'test'),
        ('Drift Fassung 6 (halten, abfangen, Dreher, nur Handbremse, Lenkung, 17 Wagen)', ['node', 'test/k3-drift.cjs'], 'test'),
        ('Drift Turbo GT (D1–D9, E1–E6 mit seinem Tempo)', ['node', 'test/k3-drift.cjs', '--wagen', 'sport'], 'test'),
        ('Automatik rückwärts mit S', ['node', 'test/k3-automatik.cjs'], 'test'),

        ('Fahren rundum (Ego am Steuer, Armaturen, Ton gleich dem alten Spiel)', ['node', 'test/k3-cockpit.cjs'], 'test'),
        ('Fahren rundum Gegenprobe (Lenkung verstellt)', ['node', 'test/k3-cockpit.cjs', '--gegenprobe'], 'test'),
        ('Rechenzeit Verkehr', ['node', 'test/k3-leistung.cjs', '1' if schnell else '2'], 'test'),
        ('Sturzkarte der Spieldatei', [py, 'tools/pruef_sturz.py', 'dist/der-block-karte3.html', os.path.join(tempfile.gettempdir(), 'k3-sturz.png')], 'sturz'),
    ]
    if motor:
        S += [('Verkehr und Fußgänger im Motor', ['node', ROOT + '/test/k3-verkehr-motor.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Fahren in der Spieldatei', ['node', ROOT + '/test/k3-fahren-welt.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Wagenwahl im Entwickler-Menü (17 Wagen, Start Turbo GT)', ['node', ROOT + '/test/k3-wagenwahl.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Drift durch enge Ecken (Probe Fassung 8)', ['node', ROOT + '/test/k3-ecke-welt.cjs', ROOT + '/dist/der-block-karte3-probe-fahren8.html'], 'browser'),
              ('Zeitlupe (Probe Fassung 8)', ['node', ROOT + '/test/k3-zeitlupe-welt.cjs', ROOT + '/dist/der-block-karte3-probe-fahren8.html'], 'browser'),
              ('Enge Ecken Gegenprobe (Wagen lenkt kaum)', ['node', ROOT + '/test/k3-ecke-welt.cjs', ROOT + '/dist/der-block-karte3-probe-fahren8.html', '--gegenprobe'], 'browser'),
              ('Fahren Gegenprobe (ohne Wände)', ['node', ROOT + '/test/k3-fahren-welt.cjs', '--gegenprobe', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Fahren rundum in der Spieldatei (Ego, Armaturen, Automatik, Kamera, Spuren, Ton, Aufprall)', ['node', ROOT + '/test/k3-cockpit-welt.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Flug-Sicht', ['node', ROOT + '/test/k3-flug.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser'),
              ('Ladetest „Neu zum Testen“', ['node', ROOT + '/test/karte3-lade.cjs', ROOT + '/dist/der-block-karte3.html'], 'browser')]
    return S


def befunde(text, art=None):
    if art == 'codes':                                                    # Zeilen „H20   45 […]“: Summe der Zahlen je Prüfung
        return sum(int(m.group(2)) for m in re.finditer(r'^([A-Z]+\d+[a-z]?)\s+(\d+)\b', text, re.M))
    if art == 'geo':                                                      # „ERGEBNIS: nicht eingehalten: P3, P4, …“ – Zahl der nicht eingehaltenen Prüfungen
        m = re.search(r'ERGEBNIS: nicht eingehalten: (.*)', text); return len(m.group(1).split(',')) if m else 0
    if art == 'mess':                                                     # Messwert ohne Grenze: falsches Land + falsches Wasser in m² (gerundet)
        m = re.search(r'"falsch_land_m2": ([\d.]+), "falsch_wasser_m2": ([\d.]+)', text); return round(float(m.group(1)) + float(m.group(2))) if m else 0
    m = re.findall(r'(\d+) Befunde', text)
    return int(m[-1]) if m else 0


def vorher():
    w = {}
    if os.path.exists(AUS):
        for z in open(AUS, encoding='utf-8'):
            m = re.match(r'(.{58}) Befunde +(\d+)', z)
            if m: w[m.group(1).strip()] = int(m.group(2))
    return w


if __name__ == '__main__':
    os.chdir(ROOT); a = sys.argv[1:]; alt = vorher(); zeilen = []; rot = 0; t0 = time.time()
    arb = tempfile.mkdtemp(prefix='k3-sammel-')                          # Browser-Tests aus einem Arbeitsordner (sie legen Bilder ab)
    for name, cmd, art in liste('--schnell' in a, '--motor' in a):
        t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True, cwd=arb if art == 'browser' else ROOT)
        out = (r.stdout or '') + (r.stderr or ''); letzte = (out.strip().splitlines() or [''])[-1][:110]; dt = time.time() - t
        if art == 'gegen': st = 'ok' if r.returncode == 0 and 'False' not in out.split('Gegenprobe')[-1] else 'FEHLER'
        elif art in ('test', 'browser'): st = 'ok' if r.returncode == 0 else 'FEHLER'
        elif art == 'rot': st = 'ok (rot wie erwartet)' if r.returncode == 1 and 'Traceback' not in out else 'FEHLER (Gegenprobe schlägt nicht an)'
        elif art == 'sturz': st = 'ok' if r.returncode == 0 and not re.search(r'\s[1-9]\d* Schritte an', out) else 'FEHLER'
        else:
            n = befunde(out, art)
            st = 'ok' if n == 0 and r.returncode in (0, 1) and 'Traceback' not in out else ('Befunde %5d' % n if 'Traceback' not in out else 'FEHLER')
            if n and name in alt: st += ' (letzter Lauf %d)' % alt[name]
            if n and name in alt and n > alt[name]: rot += 1; st += ' – MEHR'
        if 'Traceback' in out: st = 'FEHLER'
        if st.startswith('FEHLER'): rot += 1
        zeilen.append('%-58s %-34s %5.0f s   %s' % (name, st, dt, letzte)); print(zeilen[-1], flush=True)
    kopf = 'Sammellauf Karte 3, %s (%.0f s)%s' % (time.strftime('%d.%m.%Y %H:%M'), time.time() - t0, '' if '--motor' in a else ' – ohne Browser-Tests (--motor)')
    open(AUS, 'w', encoding='utf-8').write(kopf + '\n' + '\n'.join(zeilen) + '\n' + ('SAMMELLAUF: %d rot' % rot if rot else 'SAMMELLAUF: ok (Befunde siehe oben, keine mehr als im letzten Lauf)') + '\n')
    print(open(AUS, encoding='utf-8').read().splitlines()[-1]); sys.exit(1 if rot else 0)
