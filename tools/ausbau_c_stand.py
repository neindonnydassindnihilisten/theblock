#!/usr/bin/env python3
# THE BLOCK – Ausbau-Läufe, Spur C: Herzschlag der Sperre schreiben, committen, hochladen (Lehre LC1, 27.11.2026: der Herzschlag wurde von Hand
# geschrieben und war älter als der letzte Stand). Angelegt in Lauf 3 (28.11.2026).
# Aufruf: python3 tools/ausbau_c_stand.py "<Commit-Nachricht>" [--paket "<Paket und Stand>"] [--notiz "<was als Nächstes kommt>"] [--frei|--fertig] [--erledigt "<Paket>"] [--naechstes "<Paket>"] [--jetzt "<was läuft, seit wann, wie weit, Ende>"]
# Lädt nur nach claude/ausbau-kampf hoch und nur, wenn dieser Zweig ausgecheckt ist. Uhrzeit nur aus der Uhr des Rechners (F25).
import sys, os, json, subprocess, datetime, zoneinfo
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
ZWEIG = 'claude/ausbau-kampf'; SPERRE = 'docs/plan/auto-lauf-c.json'

def lauf(*a, **k): return subprocess.run(a, capture_output=True, text=True, **k)

def main():
    arg = sys.argv[1:]
    if not arg or arg[0].startswith('--'): print('FEHLER: Commit-Nachricht fehlt'); return 1
    def wert(n): return arg[arg.index(n) + 1] if n in arg and arg.index(n) + 1 < len(arg) else None
    if lauf('git', 'rev-parse', '--abbrev-ref', 'HEAD').stdout.strip() != ZWEIG: print('FEHLER: nicht im Zweig ' + ZWEIG); return 1
    jetzt = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).replace(microsecond=0)
    S = json.load(open(SPERRE, encoding='utf-8'))
    S['herzschlag'] = jetzt.isoformat()
    if wert('--paket'): S['paket'] = wert('--paket')
    if wert('--notiz'): S['notiz'] = wert('--notiz')
    if wert('--erledigt') and wert('--erledigt') not in S.setdefault('erledigt', []): S['erledigt'].append(wert('--erledigt'))
    if wert('--naechstes'): S['naechstes_paket'] = wert('--naechstes')
    if wert('--jetzt'): S['jetzt'] = wert('--jetzt')  # Wunsch 29.11., 14:26/16:3x: was läuft, seit wann, wie weit, Ende
    S['status'] = 'fertig' if '--fertig' in arg else 'frei' if '--frei' in arg else 'läuft'   # --fertig: Lauf 10 (Regel 30.11., 00:31: ab 11:00 Sperre „fertig“)
    with open(SPERRE, 'w', encoding='utf-8') as f: json.dump(S, f, ensure_ascii=False, indent=1); f.write('\n')
    lauf('git', 'add', '-A')
    nachricht = arg[0] + '\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01SiMaTXUPqTf7Lc13kjVxyM'
    c = lauf('git', 'commit', '-q', '-m', nachricht)
    if c.returncode: print('FEHLER beim Commit: ' + (c.stdout + c.stderr).strip()[:300]); return 1
    for versuch in range(4):
        p = lauf('git', '-c', 'push.negotiate=true', 'push', 'origin', 'HEAD:' + ZWEIG)
        if p.returncode == 0: break
        import time; time.sleep(2 ** (versuch + 1))
    else: print('FEHLER beim Hochladen: ' + p.stderr.strip()[:300]); return 1
    fern = lauf('git', 'ls-remote', 'origin', ZWEIG).stdout.split()[:1]; hier = lauf('git', 'rev-parse', 'HEAD').stdout.strip()
    print(('ok' if fern and fern[0] == hier else 'FEHLER: Stand auf dem Server weicht ab') + ' – ' + hier[:7] + ' · Herzschlag ' + S['herzschlag'] + ' · Status ' + S['status'])
    return 0 if fern and fern[0] == hier else 1

sys.exit(main())
