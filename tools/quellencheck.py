# THE BLOCK – Quellen-Check (Arbeitsregel „Quellen zuerst", 12.11.2026)
# Aufruf: python3 tools/quellencheck.py [system]      Systeme: siehe docs/plan/quellen.json → "systeme"
# Zweck: erzwingt, dass Recherche und Studien benutzt werden. Läuft VOR jedem Bauschritt und beim Packen (tools/pack.sh bricht bei Fehlern ab).
# Was geprüft wird:
#   1. Jedes Prinzip der Studien (R-Nummern in docs/plan/re3-studie.md) steht im Register docs/plan/quellen.json.
#   2. Für das aktive System hat jeder Eintrag einen entschiedenen Stand: drin / offen / verworfen. „ungeprüft" ist ein Fehler.
#   3. „drin" muss belegt sein: Datei existiert und enthält den angegebenen Text. „verworfen" braucht eine Begründung.
#   4. Das Doc des Systems enthält den Quellen-Abgleich und nennt jede Quelle des Systems.
#   5. Wurde eine Quelle (Studie, Recherche) nach dem letzten Abgleich geändert, muss der Abgleich neu gemacht werden.
# Ausgabe: die Leseliste (was vor dem Bau ganz zu lesen ist), offene Punkte, Fehler. Rückgabewert 1 bei Fehlern.
import sys, json, re, os, hashlib, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
REG = 'docs/plan/quellen.json'; D = json.load(open(REG))
arg = [a for a in sys.argv[1:] if not a.startswith('-')]; STEMPEL = '--abgeglichen' in sys.argv
systeme = arg or D['aktiv']
fehler = []; hinweis = []
def h(pfad): return hashlib.sha1(open(pfad, 'rb').read()).hexdigest()[:12] if os.path.exists(pfad) else None
# 1. Studien → Register
bekannt = {e['id'] for e in D['eintraege']}
for z in open('docs/plan/re3-studie.md'):
    m = re.match(r'\| (R\d+) \| (.+?) \| (.+?) \| (.+?) \|', z)
    if m and m.group(1) not in bekannt: fehler.append('Prinzip %s („%s") steht in der Studie, aber nicht im Register' % (m.group(1), m.group(2)[:60]))
for s in systeme:
    if s not in D['systeme']: fehler.append('System „%s" ist im Register nicht angelegt' % s); continue
    S = D['systeme'][s]; E = [e for e in D['eintraege'] if s in e['systeme']]
    print('\n=== Quellen-Check: %s ===' % s)
    print('Vor dem Bau ganz lesen:'); [print('  -', q) for q in S['lesen']]
    doc = open(S['doc']).read() if os.path.exists(S['doc']) else ''
    if not re.search(S.get('abschnitt', 'Quellen'), doc): fehler.append('%s: im Doc %s fehlt der Quellen-Abgleich' % (s, S['doc']))
    # 5. Quellen geändert seit dem letzten Abgleich?
    for q in S['lesen']:
        if q == S['doc']: continue                      # das eigene Doc ändert sich bei jedem Schritt; es steht auf der Leseliste, zählt aber nicht als fremde Quelle
        if STEMPEL: S.setdefault('stand', {})[q] = h(q)
        elif S.get('stand', {}).get(q) != h(q): fehler.append('%s: Quelle %s wurde seit dem letzten Abgleich geändert oder nie abgeglichen → lesen, Register nachziehen, dann --abgeglichen' % (s, q))
    if STEMPEL: S['abgeglichen'] = time.strftime('%Y-%m-%d')
    n = dict(drin=0, offen=0, verworfen=0)
    for e in E:
        st = e.get('status', 'ungeprüft')
        if st not in n: fehler.append('%s: %s („%s") ist %s – entscheiden: drin, offen oder verworfen' % (s, e['id'], e['inhalt'][:50], st)); continue
        n[st] += 1
        if st == 'drin':
            wo = e.get('wo') or ''
            if ':' not in wo: fehler.append('%s: %s ist „drin", aber ohne Beleg (Datei:Text)' % (s, e['id'])); continue
            datei, text = wo.split(':', 1)
            if not os.path.exists(datei) or text not in open(datei).read(): fehler.append('%s: %s ist „drin", aber „%s" steht nicht in %s' % (s, e['id'], text, datei))
        if st == 'verworfen' and not e.get('grund'): fehler.append('%s: %s ist verworfen, aber ohne Begründung' % (s, e['id']))
        if st == 'offen': hinweis.append('%s offen: %s – %s' % (s, e['id'], e['inhalt'][:90]))
        if e['id'] not in doc and e.get('im_doc', True) and st != 'offen' and not re.search(re.escape(e.get('stichwort', e['id'])), doc): fehler.append('%s: %s kommt im Doc %s nicht vor' % (s, e['id'], S['doc']))
    print('Einträge: %d drin · %d offen · %d verworfen' % (n['drin'], n['offen'], n['verworfen']))
if STEMPEL: json.dump(D, open(REG, 'w'), indent=1, ensure_ascii=False)
if hinweis: print('\nOffen (kein Fehler, aber vor dem nächsten Schritt ansehen):'); [print('  ·', x) for x in hinweis]
if fehler: print('\nFEHLER (%d):' % len(fehler)); [print('  ✗', x) for x in fehler]; sys.exit(1)
print('\nQuellen-Check bestanden.')
