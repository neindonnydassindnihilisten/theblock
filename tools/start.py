#!/usr/bin/env python3
# THE BLOCK – Startbefehl vor jedem Bauschritt (Auftrag 14.11.2026, 01:40; Grund: Regeln wurden im Schwung übersprungen – Quellen-Check, Fehlerliste, Uhrzeit).
# Aufruf: python3 tools/start.py <system> [auftrag-id]
#   1. zeigt die echte Uhrzeit (für Überschriften in Docs: genau diese Zeit, nicht schätzen – F25)
#   2. lässt den Quellen-Check für das System laufen und zeigt die Leseliste
#   3. zeigt die Fehlerliste (Titel F1 … Fn) und die Kurzregeln aus CLAUDE.md
#   4. schreibt den Stempel docs/plan/start.json (System, Zeit, Auftrag) – die Abnahme verlangt ihn für jeden Auftrag mit „system“
# Rückgabewert 1, wenn der Quellen-Check fehlschlägt (dann erst die Quellen in Ordnung bringen, nicht bauen).
import sys, os, re, json, time, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)

PFLICHTFRAGEN = [   # verdichtet aus F1–F37; jede Antwort mit Beleg (Zahl, Datei, Bild), nicht „ja“
    ('f1', 'Welche Daten benutzt der Schritt, und was bedeuten sie wirklich? Zahlen aus den Daten (Größe, Anzahl, Zusammenhang) – nicht aus dem Namen schließen (F17, F35, F37).'),
    ('f2', 'Welche Annahmen stecken drin, auch die selbstverständlichen? Je Annahme: wie geprüft, Ergebnis (F35, F36, F37).'),
    ('f3', 'Ist das die Ursache oder eine Stelle? Gab es denselben Grund schon einmal (ursachen.md, Fehlerliste)? Gehört es in den Generator statt in die Welt (U2)?'),
    ('f4', 'Womit wird gemessen, und steht das Werkzeug vor dem Bau? Ausgangswert (F27, F30, F32).'),
    ('f5', 'Welches Bild aus Sicht der Figur zeigt das Ergebnis, vorher und nachher? Wann sieht es der Projektinhaber (F33, F37)?'),
    ('f6', 'Was ist der kleinste Schritt, nach dem der Projektinhaber einschreiten kann? Was wird nicht angefasst?'),
]

def main():
    arg = [a for a in sys.argv[1:] if not a.startswith('-')]
    if not arg: print('Aufruf: python3 tools/start.py <system> [auftrag-id]'); sys.exit(2)
    system = arg[0]; auftrag = arg[1] if len(arg) > 1 else None
    jetzt = time.strftime('%d.%m.%Y, %H:%M')
    print('=== Start: System „%s“ · %s ===' % (system, jetzt))
    print('Überschrift für Docs, genau so:  ## %s – …\n' % jetzt)
    r = subprocess.run([sys.executable, 'tools/quellencheck.py', system], capture_output=True, text=True); print(r.stdout.strip()); ok = r.returncode == 0
    regeln = open('docs/plan/arbeitsregeln.md').read()
    fl = re.findall(r'^\| (F\d+) \| ([^|]+)\|', regeln, re.M) + re.findall(r'\*\*(F\d+) – ([^*]+)\*\*', regeln)   # Tabelle F1–F23, danach Nachträge
    print('\nFehlerliste (%d) – vor dem Bau lesen, was zum Schritt passt:' % len(fl))
    for nr, t in fl: print('  %-4s %s' % (nr, t[:110]))
    cl = open('CLAUDE.md').read(); kurz = re.findall(r'^\d+\. \*\*([^*]+)\*\*', cl.split('## 3.')[0], re.M)
    print('\nKurzregeln (CLAUDE.md 2):'); [print('  ·', k) for k in kurz]
    STUDIEN = ['docs/plan/re3-studie.md', 'docs/plan/gta2-studie.md', 'docs/plan/vorbilder.md', 'docs/plan/gameplay-recherche.md', 'docs/plan/ideen.md']   # Auftrag 14.11., 01:52: „Habe das Gefühl, dass du dich darauf auch nicht beruhst“
    q = json.load(open('docs/plan/quellen.json')); fehlt = [f for f in STUDIEN[:3] if f not in q['systeme'].get(system, {}).get('lesen', [])]
    print('\nStudien (GTA und andere Spiele):', ', '.join(os.path.basename(f) for f in STUDIEN))
    if fehlt: print('  ! nicht in der Leseliste von „%s“: %s – prüfen, ob sie dazugehören' % (system, ', '.join(os.path.basename(f) for f in fehlt)))
    pr = [e for e in q['eintraege'] if system in e.get('systeme', []) and re.match(r'R\d', e['id']) and e.get('status') == 'offen']
    if pr: print('  offene R-Prinzipien für „%s“:' % system); [print('   ', e['id'], e['inhalt'][:100]) for e in pr]
    print('GTA-Originaldaten auf dem Rechner (nur lesen): $HOME/mnt/Files--data (San Andreas), Files--1350288941_data (Vice City), Files--1379268102_standartnaya_papka_data (GTA 3); Quelltexte /home/claude/quellen/re3 und /sa – Werte dort nachsehen, bevor eine Zahl gesetzt wird.')
    print('\nPFLICHTFRAGEN (Arbeitsweise 14.11., 10:49) – schriftlich in auftraege.json, Feld „vorab“, Schlüssel f1 … f6:')
    for k, q in PFLICHTFRAGEN: print('  %s  %s' % (k, q))
    print('\nVor dem Bau: Annahmen jedes Punkts aufschreiben und an den Daten prüfen; Ausgangswerte messen; Bauzettel mit „## Quellen“ und „## Annahmen“ zum Okay.')
    json.dump(dict(system=system, zeit=time.strftime('%Y-%m-%d %H:%M'), auftrag=auftrag, quellen_ok=ok), open('docs/plan/start.json', 'w'), ensure_ascii=False, indent=1)
    if not ok: print('\nQUELLEN-CHECK NICHT BESTANDEN – erst die Quellen in Ordnung bringen.'); sys.exit(1)

if __name__ == '__main__': main()
