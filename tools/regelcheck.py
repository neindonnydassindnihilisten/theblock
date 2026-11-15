#!/usr/bin/env python3
# THE BLOCK – Regelprüfungen für die Abnahme (Auftrag 14.11.2026, 01:40: „Werkzeuge halten die Regeln ein, nicht das Gedächtnis“).
# Aufruf: python3 tools/regelcheck.py start | uhrzeit | bauzettel | vorbild | gelesen | probe | uebergabe   (Rückgabewert 1 bei Fehler; die Abnahme ruft alle als Daueranforderung)
#   start      Hat der letzte Auftrag ein „system“, muss tools/start.py für dieses System nach dem Auftrag gelaufen sein und der Quellen-Check bestehen.
#   uhrzeit    Überschriften „## TT.MM.JJJJ, HH:MM“ in der Entscheidungsliste: keine in der Zukunft, und je Tag aufsteigend (F25: geschätzte Uhrzeiten).
#   bauzettel  Jeder Bauzettel ab dem 14.11.2026 hat die Abschnitte „## Quellen“ und „## Annahmen“ (Bible 31.8: wichtige Annahmen kennzeichnen; F35).
#   (Regeln 15.11.2026, 13:14 nach F45 – „1. Alles 2. Umsetzen vor Stadt bauen“:)
#   vorbild    Jede Datei des Kartengenerators nennt im Kopf ihr Vorbild (SB-Nummern aus docs/plan/stadtbau-regeln.md); jede öffentliche Funktion der
#              Formregel-Dateien (netz, flaechen, teilung) trägt „Vorbild: SB…“ oder „Hilfsfunktion“. Unbekannte SB-Nummern sind Fehler.
#   gelesen    Aufträge mit „system“ ab 15.11., 13:14: Feld „gelesen“ hat für jedes Doc der Leseliste des Schritts (start.py) ein wörtliches Zitat (mind. 40 Zeichen),
#              das im Doc steht, und die Regel, die daraus für den Schritt gilt.
#   probe      Aufträge mit „neue_regel“: erst Probe, dann Stadt – Feld „probe“ (Bild existiert, mindestens 4 Stellen) und „pruefer_vorab“ (Antwort des zweiten
#              Prüfers auf „Was davon gibt es in echt nicht?“, docs/plan/pruefer-vorlage.md) und „probe_okay“ (Wortlaut des Projektinhabers).
#   vollstaendig  Übergabe vollständig (Auftrag 15.11., 13:52 „double check“): jeder genannte Pfad existiert, die höchste Fehlernummer F… und die höchste SB-Regel
#              stehen drin, jeder Auftrag von heute ist mit seiner Uhrzeit erwähnt, fünf Regeln, Arbeitsstand sauber und hochgeladen (ohne --ohne-git).
#   uebergabe  Aufträge mit „lieferung“: docs/plan/uebergabe.md ist nach dem Auftrag neu gefasst und hat „## Die fünf wichtigsten Regeln für den nächsten Schritt“ mit 5 Punkten.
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

AB = '2026-11-15 13:14'
GEN = ['tools/karte3/%s.py' % n for n in ('lage', 'netz', 'flaechen', 'teilung', 'gen')]; FORM = GEN[1:4]

def vorbild():
    sb = set(re.findall(r'^\| (SB\d+) \|', open('docs/plan/stadtbau-regeln.md').read(), re.M)); fehl = []
    for f in GEN:
        z = open(f).read().split('\n')
        if not any('Vorbild: SB' in x for x in z[:15]): fehl.append('%s: Kopf ohne „Vorbild: SB…“' % f)
        for n in set(re.findall(r'\bSB\d+\b', '\n'.join(z))) - sb: fehl.append('%s: %s steht nicht in stadtbau-regeln.md' % (f, n))
        if f in FORM:
            for k, x in enumerate(z):
                m = re.match(r'def ([a-z]\w*)\(', x)
                if m and not re.search(r'Vorbild: SB\d|Hilfsfunktion', '\n'.join(z[k:k + 4])): fehl.append('%s: Funktion %s ohne Vorbild' % (os.path.basename(f), m[1]))
    print('ok – jede Bauregel nennt ihr Vorbild (%d SB-Regeln)' % len(sb) if not fehl else 'FEHLER: ' + ' · '.join(fehl[:8])); return not fehl

def _auftrag(): return json.load(open('docs/plan/auftraege.json'))['auftraege'][-1]

def gelesen():
    A = _auftrag()
    if not A.get('system') or A['zeit'] < AB: print('ok – Auftrag %s braucht keinen Lesenachweis' % A['id']); return True
    sys.path.insert(0, 'tools'); import start as ST
    liste = ST.leseliste(A['system'], A.get('schritt')); g = A.get('gelesen') or {}; fehl = []
    for d in liste:
        e = g.get(d)
        if not e: fehl.append('%s ohne Nachweis' % d); continue
        zit = (e.get('zitat') or '').strip(); txt = re.sub(r'\s+', ' ', open(d).read())
        if len(zit) < 40: fehl.append('%s: Zitat zu kurz' % d)
        elif re.sub(r'\s+', ' ', zit) not in txt: fehl.append('%s: Zitat steht nicht im Doc' % d)
        if len((e.get('regel') or '').strip()) < 30: fehl.append('%s: keine Regel für den Schritt' % d)
    print('ok – %d Docs gelesen und belegt' % len(liste) if not fehl else 'FEHLER: Lesenachweis – ' + ' · '.join(fehl[:6])); return not fehl

def probe():
    A = _auftrag()
    if not A.get('neue_regel'): print('ok – Auftrag %s ohne neue Bauregel' % A['id']); return True
    P = A.get('probe') or {}; fehl = []
    if not P.get('bild') or not os.path.exists(P['bild']): fehl.append('Probebild fehlt')
    if len(P.get('stellen', [])) < 4: fehl.append('weniger als 4 Probestellen')
    if len(str(A.get('pruefer_vorab', ''))) < 100: fehl.append('zweiter Prüfer vor dem Bau fehlt („Was davon gibt es in echt nicht?“)')
    if len(str(A.get('probe_okay', ''))) < 2: fehl.append('Okay des Projektinhabers zur Probe fehlt')
    print('ok – Probe, Prüfer und Okay vor dem Bau' if not fehl else 'FEHLER: erst Probe, dann Stadt – ' + ' · '.join(fehl)); return not fehl

def uebergabe():
    A = _auftrag()
    if not A.get('lieferung'): print('ok – Auftrag %s ist keine Lieferung' % A['id']); return True
    f = 'docs/plan/uebergabe.md'; st = dt.datetime.fromtimestamp(os.path.getmtime(f)).strftime('%Y-%m-%d %H:%M'); s = open(f).read(); fehl = []
    if st < A['zeit']: fehl.append('uebergabe.md älter als der Auftrag')
    m = re.search(r'## Die fünf wichtigsten Regeln für den nächsten Schritt\n(.*?)(?:\n## |\Z)', s, re.S)
    if not m or len(re.findall(r'^\d\. ', m[1], re.M)) != 5: fehl.append('Abschnitt „Die fünf wichtigsten Regeln für den nächsten Schritt“ mit 5 Punkten fehlt')
    print('ok – Übergabe neu gefasst' if not fehl else 'FEHLER: ' + ' · '.join(fehl)); return not fehl

def vollstaendig():
    f = 'docs/plan/uebergabe.md'; s = open(f).read(); fehl = []
    for p in sorted(set(re.findall(r'`([^`\s<>*]+)`', s))):
        if p.startswith(('claude/', 'http', 'HEAD', 'origin', 'neindonnydassindnihilisten/')) or '=' in p or not re.search(r'/|\.(md|py|json|cjs|html|png|jpg|gif|sh)$', p): continue
        kand = [p, 'docs/plan/' + p, 'tools/' + p, 'tools/karte3/' + p, 'art/vorbilder/' + p, 'art/karte3/' + p, 'test/' + p]
        if not any(glob.glob(k) or os.path.exists(k.rstrip('/')) for k in kand): fehl.append('Pfad fehlt: %s' % p)
    fmax = max(int(n) for n in re.findall(r'\*\*F(\d+) –', open('docs/plan/arbeitsregeln.md').read()))
    if 'F%d' % fmax not in s: fehl.append('höchster Fehler F%d nicht erwähnt' % fmax)
    sbmax = max(int(n) for n in re.findall(r'^\| SB(\d+) \|', open('docs/plan/stadtbau-regeln.md').read(), re.M))
    if 'SB%d' % sbmax not in s: fehl.append('SB%d nicht erwähnt' % sbmax)
    heute = time.strftime('%Y-%m-%d')
    for A in json.load(open('docs/plan/auftraege.json'))['auftraege']:
        if A['zeit'].startswith(heute) and A['zeit'][11:] >= '12:00' and A['zeit'][11:] not in s: fehl.append('Auftrag %s (%s) nicht erwähnt' % (A['id'], A['zeit'][11:]))
    m = re.search(r'## Die fünf wichtigsten Regeln für den nächsten Schritt\n(.*?)(?:\n## |\Z)', s, re.S)
    if not m or len(re.findall(r'^\d\. ', m[1], re.M)) != 5: fehl.append('fünf Regeln fehlen')
    if '--ohne-git' not in sys.argv:
        st = subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout.strip()
        st = '\n'.join(z for z in st.split('\n') if z and not z.endswith('docs/plan/start.json') and not z.endswith('abnahme-letzter.md'))
        if st: fehl.append('nicht eingecheckt: ' + st.replace('\n', ', ')[:200])
        lok = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
        fern = subprocess.run(['git', 'ls-remote', 'origin', 'claude/karte3'], capture_output=True, text=True, timeout=60).stdout.split()
        if not fern or fern[0] != lok: fehl.append('nicht hochgeladen (lokal %s, GitHub %s)' % (lok[:7], fern[0][:7] if fern else '–'))
    print('ok – Übergabe vollständig' if not fehl else 'FEHLER: ' + ' · '.join(fehl[:10])); return not fehl

if __name__ == '__main__':
    was = sys.argv[1] if len(sys.argv) > 1 else ''
    f = dict(start=start, uhrzeit=uhrzeiten, bauzettel=bauzettel, vorbild=vorbild, gelesen=gelesen, probe=probe, uebergabe=uebergabe, vollstaendig=vollstaendig).get(was)
    if not f: print(__doc__ or 'Aufruf: regelcheck.py start|uhrzeit|bauzettel'); sys.exit(2)
    sys.exit(0 if f() else 1)
