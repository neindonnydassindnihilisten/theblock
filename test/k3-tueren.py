#!/usr/bin/env python3
# THE BLOCK – Prüfung der Haustüren (tools/karte3/tueren.py, Auftrag 2026-12-07-0040-nacht). Ohne Browser.
#  U1 jedes Haus an der Straße hat mindestens eine Haustür; keine Haustür liegt näher als 0,5 m an einer Ladentür
#  U2 jede Haustür liegt auf einer Straßenwand ihres Hauses (≤ 0,05 m), mit Eckpfeiler 0,5 m (nur an echten Ecken über 20°) + halbe Türachse 1,1 m Abstand zum Wandende
#  U3 Türachsen (2,2 m) und Ladenachsen (3,0 m) auf derselben Wand überlappen nicht
#  U4 an Straßenwänden über 25 m kein Stück über 25 m ohne Haustür (Ausnahme wird gezählt und gemeldet, wenn Läden die Wand füllen)
#  U5 verschobene Ladentüren liegen höchstens 1,5 m von der alten Stelle und auf einer Straßenwand
#  U6 eine Haustür der Karte, die auf einer Straßenwand liegt und keine Ladentür ist, bleibt erhalten (an der Hausecke rückt sie höchstens 1,6 m hinter den Eckpfeiler)
# Aufruf: python3 test/k3-tueren.py [<tueren-spiel.json>] [--gegenprobe]   (Gegenprobe: alle neuen Türen weg → U1 muss rot werden)
import sys, os, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'karte3'))
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import tueren as TU

arg = [a for a in sys.argv[1:] if not a.startswith('--')]
R = json.load(open(arg[0] if arg else 'art/karte3/stadt-haeuser/tueren-spiel.json'))
K, L, S = TU.laden()
LT = {l['id']: tuple(l['tuer']) for l in L if l.get('tuer')}
if '--gegenprobe' in sys.argv:
    alt = {}
    for k in K:
        if k.get('tuer') and k.get('haus'): alt.setdefault(k['haus'], []).append(list(k['tuer']))
    R['haeuser'] = {h: [p for p in v if any(math.dist(p, q) < 0.05 for q in alt.get(h, []))] for h, v in R['haeuser'].items()}
E = {n: [] for n in ('U1', 'U2', 'U3', 'U4', 'U5', 'U6')}
def ok(n, c, t):
    if not c: E[n].append(t)
H = {}
for k in K:
    if k.get('haus') and k.get('art') in TU.ARTEN and k.get('teil') != 'og': H.setdefault(k['haus'], []).append(k)
n_str = n_t = n_lang = 0
for haus, KK in H.items():
    W = [w for k in KK for w in TU.strassenwaende(k, S)]
    if not W: continue
    n_str += 1; T = R['haeuser'].get(haus, []); n_t += len(T)
    lt = {}
    for k in KK:
        for lid in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])):
            if lid in LT: lt[lid] = tuple(R['laeden'].get(lid, LT[lid]))
    ok('U1', len(T) >= 1, haus + ': keine Haustür')
    for p in T: ok('U1', all(math.dist(p, q) > 0.5 for q in lt.values()), haus + ': Haustür auf Ladentür %s' % p)
    per = {}
    for p in T:
        best = min(((TU._nah(p, w['A'], w['B']), w) for w in W), key=lambda q: q[0][0])
        (d, t), w = best; tm = t * w['l']
        ok('U2', d <= 0.05 and w['e0'] + TU.HT - 0.01 <= tm <= w['l'] - w['e1'] - TU.HT + 0.01, haus + ': Haustür %s %.2f m neben der Wand, %.2f m vom Ende' % (p, d, min(tm, w['l'] - tm)))
        per.setdefault(id(w), (w, []))[1].append((tm, TU.HT, 'T'))
    for lid, q in lt.items():
        d, t = min((TU._nah(q, w['A'], w['B']) + (w,) for w in W), key=lambda z: z[0])[:2], None
        best = min(((TU._nah(q, w['A'], w['B']), w) for w in W), key=lambda z: z[0][0])
        if best[0][0] <= 1.5: per.setdefault(id(best[1]), (best[1], []))[1].append((best[0][1] * best[1]['l'], TU.HLS if lid in R.get('schmal', []) else TU.HL, 'L'))
        if lid in R['laeden']: ok('U5', math.dist(R['laeden'][lid], LT[lid]) <= TU.VERSCHUB + 0.01 and best[0][0] <= 0.05, '%s: Ladentür %s um %.2f m verschoben' % (haus, lid, math.dist(R['laeden'][lid], LT[lid])))
    for w, A in per.values():
        A.sort()
        for (a, ha, ra), (b, hb, rb) in zip(A, A[1:]): ok('U3', b - hb >= a + ha - 0.01, '%s: %s bei %.2f und %s bei %.2f überlappen' % (haus, ra, a, rb, b))
    for w in W:
        if w['l'] <= TU.ABST: continue
        tt = sorted([0.0] + [t for t, h, r in per.get(id(w), (w, []))[1] if r == 'T'] + [w['l']]); g = max(b - a for a, b in zip(tt, tt[1:]))
        if g > TU.ABST + 0.01:
            voll = sum(2 * h for t, h, r in per.get(id(w), (w, []))[1] if r == 'L') > w['l'] - 2 * TU.ECK - 2 * TU.HT
            if voll: n_lang += 1
            else: ok('U4', False, '%s: Straßenwand %.1f m, Stück %.1f m ohne Haustür' % (haus, w['l'], g))
    for k in KK:
        if not k.get('tuer'): continue
        p = tuple(k['tuer'])
        if any(math.dist(p, LT[l]) <= 0.5 for l in LT if l in lt or math.dist(p, LT[l]) <= 0.5): continue
        dw = min(((TU._nah(p, w['A'], w['B']), w) for w in W), key=lambda z: z[0][0])
        if dw[0][0] > 1.5 or dw[1]['l'] - dw[1]['e0'] - dw[1]['e1'] < 2 * TU.HT: continue
        w_ = dw[1]; tm = dw[0][1] * w_['l']                                          # entlang der Wand messen (die Tür der Karte liegt bis 1,5 m neben der Wand)
        ok('U6', any(TU._nah(q, w_['A'], w_['B'])[0] <= 0.05 and abs(TU._nah(q, w_['A'], w_['B'])[1] * w_['l'] - tm) <= TU.ECK + TU.HT + 0.05 for q in T), haus + ': Haustür der Karte %s fehlt (auch nicht bis 1,6 m daneben auf ihrer Wand)' % (p,))
print('Haustüren: %d Häuser an der Straße, %d Haustüren, %d Ladentüren verschoben, %d Wände voller Läden (U4 ausgenommen)' % (n_str, n_t, len(R['laeden']), n_lang))
rot = 0
for n, e in E.items():
    if e: rot += 1; print(n, 'ROT  %d Befunde: ' % len(e) + ' · '.join(e[:6]))
    else: print(n, 'ok')
if '--gegenprobe' in sys.argv:
    gut = bool(E['U1']); print('GEGENPROBE: ' + ('U1 schlägt an (gewollt)' if gut else 'U1 schlägt NICHT an – Prüfung taugt nicht')); sys.exit(0 if gut else 1)
sys.exit(1 if rot else 0)
