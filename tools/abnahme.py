# THE BLOCK – Abnahme-Check (Arbeitsregel 12.11.2026, 2:48: „ein Check, der wirklich prüft, ob die Aufgabe gründlich und richtig erledigt ist,
# den Vorstellungen und Anforderungen entsprechend")
# Aufruf: python3 tools/abnahme.py [auftrag-id]      ohne Angabe: der letzte Auftrag.   Register: docs/plan/auftraege.json
# Ablauf, der damit erzwungen wird:
#   1. VOR der Arbeit wird der Auftrag im Wortlaut eingetragen und in einzelne Anforderungen zerlegt (jeder Satz, jeder Wunsch eine Zeile).
#   2. Jede Anforderung bekommt eine Prüfung: einen Befehl mit erwarteter Ausgabe, eine Datei mit Textstelle – oder „braucht den Blick des Projektinhabers".
#   3. NACH der Arbeit läuft dieser Check. Er führt alle Prüfungen frisch aus (alte Ergebnisse zählen nicht) und dazu die Daueranforderungen
#      (Quellen-Check, Kartenprüfer, Karte 1 unverändert, Verkehrsmessung, keine fremden Daten im Projekt, Docs nachgezogen).
#   4. „erfüllt" ohne bestandene Prüfung ist ein Fehler. „teilweise", „offen", „nicht möglich" brauchen einen Satz, was fehlt – der steht im Bericht.
#   5. Der Bericht (docs/plan/abnahme-letzter.md) geht in die Antwort. tools/pack.sh bricht ab, wenn der Check Fehler meldet.
# Grenze: Ob etwas gefällt, entscheidet der Projektinhaber. Der Check sorgt dafür, dass ihm nichts als fertig gemeldet wird, was es nicht ist.
import sys, json, os, re, subprocess, time, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
D = json.load(open('docs/plan/auftraege.json')); arg = [a for a in sys.argv[1:] if not a.startswith('-')]
A = next((a for a in D['auftraege'] if a['id'] == arg[0]), None) if arg else D['auftraege'][-1]
if not A: print('Auftrag nicht gefunden'); sys.exit(1)
fehler = []; zeilen = []
def lauf(befehl, zeit=600):
    try: r = subprocess.run(befehl, shell=True, capture_output=True, text=True, timeout=zeit); return r.returncode, (r.stdout + r.stderr)
    except subprocess.TimeoutExpired: return 99, 'Zeit abgelaufen'
def pruefe(p):
    """liefert (bestanden, Beleg)"""
    if p['art'] == 'befehl':
        code, out = lauf(p['befehl']); ok = bool(code == 0 or p.get('code_egal')) and all(re.search(e, out) for e in p.get('erwartet', [])) and not any(re.search(e, out) for e in p.get('verboten', []))
        z_ = [z for z in out.strip().split('\n') if z.strip()]; fz = [z for z in z_ if '✗' in z or 'FEHL' in z or 'PASST NICHT' in z]
        return bool(ok), ((fz[0] if fz and not ok else (z_[-1] if z_ else '')) + ('' if ok else ' (Rückgabewert %d)' % code))[:200]
    if p['art'] == 'datei':
        if not os.path.exists(p['datei']): return False, p['datei'] + ' fehlt'
        txt = open(p['datei'], errors='replace').read(); fehlt = [t for t in p.get('enthaelt', []) if t not in txt]
        return (not fehlt), (p['datei'] + (' ohne „%s"' % fehlt[0] if fehlt else ' vorhanden und belegt'))
    if p['art'] == 'blick': return None, 'braucht den Blick des Projektinhabers: ' + p.get('was', '')
    return False, 'unbekannte Prüfung'
print('=== Abnahme: %s (%s) ===\n„%s"\n' % (A['id'], A['zeit'], A['wortlaut'][:300]))
if len(A['anforderungen']) < max(1, A['wortlaut'].count('.') // 3): fehler.append('Der Auftrag ist zu grob zerlegt: %d Anforderungen für diesen Wortlaut' % len(A['anforderungen']))
ZEICHEN = {'erfüllt': '✔', 'teilweise': '◐', 'offen': '○', 'nicht möglich': '✗'}
for q in A['anforderungen']:
    st = q.get('status')
    if st not in ZEICHEN: fehler.append('Anforderung %s hat keinen Stand' % q['nr']); continue
    beleg = ''
    if st == 'erfüllt':
        if not q.get('pruefung'): fehler.append('Anforderung %s ist „erfüllt" ohne Prüfung' % q['nr'])
        else:
            for p in q['pruefung']:
                ok, b = pruefe(p); beleg += ('; ' if beleg else '') + b
                if ok is False: fehler.append('Anforderung %s („%s"): Prüfung nicht bestanden – %s' % (q['nr'], q['text'][:50], b))
    else:
        if not q.get('fehlt'): fehler.append('Anforderung %s ist „%s" ohne Angabe, was fehlt' % (q['nr'], st))
        beleg = q.get('fehlt', '')
    zeilen.append('| %s | %s | %s | %s |' % (q['nr'], q['text'], ZEICHEN[st] + ' ' + st, beleg.replace('|', '/')))
    print('%s %-13s %s\n      %s' % (ZEICHEN[st], st, q['text'], beleg))
# ---- Daueranforderungen (gelten für jeden Auftrag; aus den Arbeitsregeln)
print('\nDaueranforderungen:'); dauer = []
for name, p in D['dauer'].items():
    ok, b = pruefe(p); dauer.append('| %s | %s | %s |' % (name, '✔' if ok else '✗', b.replace('|', '/'))); print('%s %s – %s' % ('✔' if ok else '✗', name, b))
    if ok is False: fehler.append('Daueranforderung „%s" nicht bestanden – %s' % (name, b))
n = {k: sum(1 for q in A['anforderungen'] if q.get('status') == k) for k in ZEICHEN}
kopf = '# Abnahme-Bericht %s (%s)\n\nAuftrag im Wortlaut: „%s"\n\n**%d erfüllt · %d teilweise · %d offen · %d nicht möglich · Fehler im Check: %d**\n\n' % (A['id'], time.strftime('%d.%m.%Y'), A['wortlaut'], n['erfüllt'], n['teilweise'], n['offen'], n['nicht möglich'], len(fehler))
open('docs/plan/abnahme-letzter.md', 'w').write(kopf + '| Nr. | Anforderung | Stand | Beleg oder was fehlt |\n|---|---|---|---|\n' + '\n'.join(zeilen) + '\n\n## Daueranforderungen\n| Regel | | Beleg |\n|---|---|---|\n' + '\n'.join(dauer) +
                                         ('\n\n## Fehler\n' + '\n'.join('- ' + f for f in fehler) if fehler else '') + '\n')
print('\n%d erfüllt · %d teilweise · %d offen · %d nicht möglich' % (n['erfüllt'], n['teilweise'], n['offen'], n['nicht möglich']))
if fehler: print('\nFEHLER (%d):' % len(fehler)); [print('  ✗', f) for f in fehler]; sys.exit(1)
print('Abnahme-Check ohne Fehler. Bericht: docs/plan/abnahme-letzter.md')
