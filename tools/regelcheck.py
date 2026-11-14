#!/usr/bin/env python3
# THE BLOCK – Regelprüfungen für die Abnahme (Auftrag 14.11.2026, 01:40: „Werkzeuge halten die Regeln ein, nicht das Gedächtnis“).
# Aufruf: python3 tools/regelcheck.py start | uhrzeit | bauzettel        (Rückgabewert 1 bei Fehler; die Abnahme ruft alle drei als Daueranforderung)
#   start      Hat der letzte Auftrag ein „system“, muss tools/start.py für dieses System nach dem Auftrag gelaufen sein und der Quellen-Check bestehen.
#   uhrzeit    Überschriften „## TT.MM.JJJJ, HH:MM“ in der Entscheidungsliste: keine in der Zukunft, und je Tag aufsteigend (F25: geschätzte Uhrzeiten).
#   bauzettel  Jeder Bauzettel ab dem 14.11.2026 hat die Abschnitte „## Quellen“ und „## Annahmen“ (Bible 31.8: wichtige Annahmen kennzeichnen; F35).
import sys, os, re, json, time, glob, subprocess, datetime as dt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)

def start():
    A = json.load(open('docs/plan/auftraege.json'))['auftraege'][-1]; sy = A.get('system')
    if not sy: print('ok – letzter Auftrag %s ohne System (Frage oder Doku)' % A['id']); return True
    if not os.path.exists('docs/plan/start.json'): print('FEHLER: tools/start.py %s nicht gelaufen' % sy); return False
    S = json.load(open('docs/plan/start.json'))
    if S.get('system') != sy or S.get('zeit', '') < A['zeit']: print('FEHLER: kein Start für System „%s“ nach %s (letzter Start: %s %s)' % (sy, A['zeit'], S.get('system'), S.get('zeit'))); return False
    if A['zeit'] >= '2026-11-14 10:49':                                         # Arbeitsweise 14.11., 10:49: sechs Pflichtfragen schriftlich beantwortet (Feld „vorab“)
        v = A.get('vorab') or {}; fehlt = [k for k in ('f1', 'f2', 'f3', 'f4', 'f5', 'f6') if len(str(v.get(k, '')).strip()) < 40]
        if fehlt: print('FEHLER: Auftrag %s – Pflichtfragen nicht (ausreichend) beantwortet: %s' % (A['id'], ', '.join(fehlt))); return False
    r = subprocess.run([sys.executable, 'tools/quellencheck.py', sy], capture_output=True, text=True)
    if r.returncode: print('FEHLER: Quellen-Check „%s“ nicht bestanden' % sy); return False
    print('ok – Start für „%s“ um %s, Quellen-Check bestanden' % (sy, S['zeit'])); return True

def uhrzeiten():
    jetzt = dt.datetime.now(); fehl = []; letzte = {}
    stand = dt.datetime.fromtimestamp(os.path.getmtime('docs/plan/entscheidungen.md'))   # letzte Änderung der Datei: keine Überschrift darf später liegen (F25: Zeit vorausgeschätzt)
    for nr, z in enumerate(open('docs/plan/entscheidungen.md').read().split('\n'), 1):
        m = re.match(r'^## (\d{2})\.(\d{2})\.(\d{4}), (\d{1,2}):(\d{2})', z)
        if not m: continue
        t = dt.datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4]), int(m[5]))
        if t < dt.datetime(2026, 11, 14): continue                                  # ältere Einträge: vor dieser Regel
        if t > jetzt + dt.timedelta(minutes=1): fehl.append('Zeile %d: %s liegt in der Zukunft' % (nr, t.strftime('%d.%m. %H:%M')))
        elif t > stand + dt.timedelta(minutes=1): fehl.append('Zeile %d: %s liegt nach der letzten Änderung der Datei (%s) – Uhrzeit geschätzt?' % (nr, t.strftime('%d.%m. %H:%M'), stand.strftime('%H:%M')))
        tag = t.date()
        if tag in letzte and t < letzte[tag]: fehl.append('Zeile %d: %s ist früher als der Eintrag davor (%s)' % (nr, t.strftime('%H:%M'), letzte[tag].strftime('%H:%M')))
        letzte[tag] = max(t, letzte.get(tag, t))
    # seit 14.11., 03:08 (F25 wieder: „Ergebnis B0 (… 03:20)“ um 03:07 geschrieben): Zeitangaben „(TT.MM.JJJJ, HH:MM)“ in allen Plan-Docs von heute
    for f in glob.glob('docs/plan/*.md'):
        st = dt.datetime.fromtimestamp(os.path.getmtime(f))
        for m in re.finditer(r'(\d{2})\.(\d{2})\.(\d{4}), (\d{1,2}):(\d{2})', open(f).read()):
            t = dt.datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4]), int(m[5]))
            if t.date() == jetzt.date() and t > st + dt.timedelta(minutes=1): fehl.append('%s: %s liegt nach der letzten Änderung der Datei (%s)' % (os.path.basename(f), t.strftime('%H:%M'), st.strftime('%H:%M')))
    print('ok – Uhrzeiten stimmen' if not fehl else 'FEHLER: ' + ' · '.join(fehl[:5])); return not fehl

def bauzettel():
    fehl = []
    for f in sorted(glob.glob('docs/plan/bauzettel-*.md')):
        kopf = open(f).readline(); m = re.search(r'(\d{2})\.(\d{2})\.(\d{4})', kopf)
        if not m or dt.date(int(m[3]), int(m[2]), int(m[1])) < dt.date(2026, 11, 14): continue
        s = open(f).read()
        for a in ('## Quellen', '## Annahmen'):
            if a not in s: fehl.append('%s ohne „%s“' % (os.path.basename(f), a))
    print('ok – neue Bauzettel haben Quellen und Annahmen' if not fehl else 'FEHLER: ' + ' · '.join(fehl)); return not fehl

if __name__ == '__main__':
    was = sys.argv[1] if len(sys.argv) > 1 else ''
    f = dict(start=start, uhrzeit=uhrzeiten, bauzettel=bauzettel).get(was)
    if not f: print(__doc__ or 'Aufruf: regelcheck.py start|uhrzeit|bauzettel'); sys.exit(2)
    sys.exit(0 if f() else 1)
