#!/usr/bin/env python3
# THE BLOCK – Prüfung der Bevölkerung für Stufe 2 (Bauzettel docs/plan/bauzettel-stufe2-leute.md, Runde 1; LB1–LB9).
# Aufruf: python3 tools/leben/pruef_bevoelkerung.py [bevoelkerung.json] [--ohne-lb9]     Rückgabewert 1 bei Befund.
# Vor dem Generator geschrieben (Regel 14). Misst nur, ändert nichts. Wahrheit sind die Hausdaten der Kartenrunde.
import sys, os, json, collections, subprocess, hashlib, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
DATEI = ARGS[0] if ARGS else 'art/karte3/leben/bevoelkerung.json'
HAEUSER = 'art/karte3/kartenrunde-s1/haeuser.json'; WIRT = 'art/karte3/kartenrunde-s1/wirtschaft.json'; GEH = 'art/karte3/gehwege.json'
ANTEIL = 0.03
ALTER = [((14, 17), 5), ((18, 24), 9), ((25, 34), 22), ((35, 44), 17), ((45, 54), 16), ((55, 64), 14), ((65, 85), 17)]   # Berlin 1995 ohne unter 14 (bevoelkerung.md 2), in Prozent
GRUPPEN = dict(kiezgroesse=55, hafenleute=47, baeckerei=20, dealer=27, hehler=16, taschendieb=23, autoknacker=23, schmuggler=4, penner=16, flaschensammler=12, strassenmusiker=11)
PLATTE = ('Platte Ost', 'Platte West'); HAFENV = 'Hafenvorstadt mit der Meile'
AUSGEHEN = ('Altstadt', HAFENV, 'Bahnhofsviertel')                                # Gesamtplan Frage 7: Einfache gehen dort aus
KNEIPEN = ('kneipe', 'hafenkneipe', 'club', 'cafe', 'gaststaette_schale')
erg = []
def teil(nr, was, befunde):
    erg.append((nr, was, befunde)); print(('ok   ' if not befunde else 'ROT  ') + nr + ' ' + was + ('' if not befunde else ': ' + ' · '.join(str(b) for b in befunde[:4]) + (' … (%d)' % len(befunde) if len(befunde) > 4 else '')))
if not os.path.exists(DATEI):
    for nr in range(1, 10): teil('LB%d' % nr, '', ['Datei %s fehlt' % DATEI])
    print('Bevölkerung: 0 von 9 grün'); sys.exit(1)
B = json.load(open(DATEI)); P = B['personen']; O = B['orte']
K = json.load(open(HAEUSER))['koerper']; G = json.load(open(GEH)); WI = json.load(open(WIRT))
soll_b = collections.Counter(); soll_ap = collections.Counter(); geb = {}
for k in K:
    soll_b[k['haus']] += k.get('bewohner') or 0; soll_ap[k['haus']] += k.get('arbeitsplaetze') or 0; geb[k['haus']] = k.get('viertel')
schicht = {h['id']: h['s'] for h in WI['haeuser']}; laden = {l['id']: l for l in WI['laeden']}
par = list(range(len(G['punkte'])))
def f(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for e in G['kanten']: par[f(e[0])] = f(e[1])
gross = collections.Counter(f(i) for i in range(len(par))).most_common(1)[0][0]
oi = {o['id']: o for o in O}
# LB1: 3 % je Gebiet
bw_g = collections.Counter(); bn_g = collections.Counter()
for h, n in soll_b.items(): bw_g[geb[h]] += n
for p in P: bn_g[oi[p['h']]['v']] += 1
teil('LB1', 'Benannte sind 3 %% der Bewohner je Gebiet (%d von %d)' % (len(P), sum(soll_b.values())),
     ['%s: %d statt %d' % (g, bn_g[g], round(ANTEIL * n)) for g, n in bw_g.items() if abs(bn_g[g] - round(ANTEIL * n)) > 1] + ([] if abs(len(P) - round(ANTEIL * sum(soll_b.values()))) <= len(bw_g) else ['Summe %d' % len(P)]))
# LB2: Benannte + Namenlose = Bewohner je Haus
bn_h = collections.Counter(p['h'] for p in P); bef = []
for h, n in soll_b.items():
    o = oi.get('H:' + h)
    if n and not o: bef.append('Haus %s fehlt' % h); continue
    if o and (o.get('n', 0) + bn_h['H:' + h] != n or o.get('n', 0) < 0 or o.get('b') != n): bef.append('%s: %d Namenlose + %d Benannte, Haus hat %d' % (h, o.get('n', 0), bn_h['H:' + h], n))
teil('LB2', 'Benannte + Namenlose = Bewohner je Haus', bef + [p['id'] + ' wohnt nicht in einem Haus' for p in P if not p['h'].startswith('H:')])
# LB3: alles hängt am großen Gehwegnetz
bef = ['Ort %s ohne Punkt im großen Netz' % o['id'] for o in O if not (isinstance(o.get('k'), int) and 0 <= o['k'] < len(par) and f(o['k']) == gross)]
for p in P:
    for feld in ('h', 'ar', 'kn', 'ek'):
        v = p.get(feld)
        if v and not v.startswith('aus:') and v not in oi: bef.append('%s.%s zeigt auf %s' % (p['id'], feld, v))
teil('LB3', 'Jeder Ort hängt am großen Gehwegnetz, jeder Verweis einer Person stimmt (%d Orte)' % len(O), bef)
# LB4: Alter ab 14 nach Verteilung, Lage passt zum Alter
bef = [p['id'] + ' Alter %s' % p['a'] for p in P if not 14 <= p['a'] <= 85]
for (a, b), proz in ALTER:
    ist = 100 * sum(1 for p in P if a <= p['a'] <= b) / max(1, len(P))
    if abs(ist - proz) > 2: bef.append('%d–%d: %.1f %% statt %d %%' % (a, b, ist, proz))
bef += [p['id'] + ' Schule mit %d' % p['a'] for p in P if p['l'] == 'schule' and p['a'] > 27] + [p['id'] + ' Rente mit %d' % p['a'] for p in P if p['l'] == 'rente' and p['a'] < 55]
bef += [p['id'] + ' Arbeit unter 16' for p in P if p['l'] == 'arbeit' and p['a'] < 16] + [p['id'] + ' Lage ' + str(p['l']) for p in P if p['l'] not in ('arbeit', 'rente', 'schule', 'ohne', 'zuhause')]
teil('LB4', 'Alter ab 14 nach Verteilung (± 2 Punkte), Lage passt zum Alter', bef)
# LB5: Hälfte der Arbeitenden in der Stadt, nie mehr Leute als Arbeitsplätze
arb = [p for p in P if p['l'] == 'arbeit']; stadt = [p for p in arb if not p['ar'].startswith('aus:')]; bef = []
if abs(100 * len(stadt) / max(1, len(arb)) - 50) > 2: bef.append('in der Stadt arbeiten %.1f %% statt 50 %%' % (100 * len(stadt) / max(1, len(arb))))
je = collections.Counter(p['ar'] for p in stadt)
for o_id, n in je.items():
    o = oi[o_id]; ap = o.get('ap') or 0
    if n > ap: bef.append('%s: %d Benannte auf %d Arbeitsplätzen' % (o_id, n, ap))
bef += [p['id'] + ' ohne Dienstzeit' for p in arb if not (isinstance(p.get('d'), list) and len(p['d']) == 2)] + [p['id'] + ' Arbeit ohne Lage Arbeit' for p in P if p['l'] != 'arbeit' and p.get('ar')]
bef += ['Ort %s: ap %s, Hausdaten %s' % (o['id'], o.get('ap'), soll_ap[o['id'][2:]]) for o in O if o['id'].startswith('H:') and (o.get('ap') or 0) != soll_ap[o['id'][2:]]]
teil('LB5', 'Hälfte der Arbeitenden in der Stadt (%d von %d), nie mehr Leute als Arbeitsplätze' % (len(stadt), len(arb)), bef)
# LB6: jeder offene Laden hat Personal
teil('LB6', 'Jeder offene Laden hat mindestens einen Benannten als Personal',
     ['%s (%s)' % (l['id'], l['art']) for l in WI['laeden'] if l['art'] != 'leer' and (l.get('ap') or 0) >= 1 and je['L:' + l['id']] < 1])
# LB7: Gruppen in genauer Zahl am richtigen Ort
gz = collections.Counter(p.get('g') for p in P if p.get('g')); bef = ['%s: %d statt %d' % (g, gz[g], n) for g, n in GRUPPEN.items() if gz[g] != n] + ['unbekannte Gruppe ' + g for g in gz if g not in GRUPPEN]
bef += [p['id'] + ' Kiezgröße wohnt in ' + oi[p['h']]['v'] for p in P if p.get('g') == 'kiezgroesse' and oi[p['h']]['v'] not in PLATTE]
bef += [p['id'] + ' Hafenleute wohnt in ' + oi[p['h']]['v'] for p in P if p.get('g') == 'hafenleute' and oi[p['h']]['v'] != HAFENV]
bef += [p['id'] + ' Bäckerei-Kette arbeitet in ' + str(p.get('ar')) for p in P if p.get('g') == 'baeckerei' and not (p.get('ar', '').startswith('L:') and oi[p['ar']]['art'] == 'baeckerei')]
bef += [p['id'] + ' Gruppe unter 16' for p in P if p.get('g') and p['a'] < 16]
if sum(1 for p in P if p.get('korb')) != 10: bef.append('Korbfreunde: %d statt 10' % sum(1 for p in P if p.get('korb')))
teil('LB7', 'Gruppen in genauer Zahl am richtigen Wohn- und Arbeitsort', bef)
# LB8: Schicht des Hauses, Auto ab 18, Stammkneipe ist eine Kneipe, Einfache gehen in Altstadt, Hafenvorstadt, Bahnhofsviertel aus
bef = [p['id'] + ' Schicht %s, Haus %s' % (p['s'], schicht.get(p['h'][2:])) for p in P if p['s'] != schicht.get(p['h'][2:])]
bef += [p['id'] + ' Auto mit %d' % p['a'] for p in P if p.get('auto') and p['a'] < 18]
bef += [p['id'] + ' Stammkneipe ' + p['kn'] + ' ist ' + oi[p['kn']]['art'] for p in P if p.get('kn') and oi[p['kn']]['art'] not in KNEIPEN]
bef += [p['id'] + ' einfach, Stammkneipe in ' + oi[p['kn']]['v'] for p in P if p.get('kn') and p['s'] == 'einfach' and not p.get('g') and oi[p['kn']]['v'] not in AUSGEHEN]
bef += [p['id'] + ' Temperament ' + str(p.get('t')) for p in P if p.get('t') not in ('mutig', 'aengstlich', 'neugierig', 'aggressiv')]
bef += ['doppelte Kennung'] if len({p['id'] for p in P}) != len(P) or len(oi) != len(O) else []
teil('LB8', 'Schicht wie das Haus, Auto ab 18, Stammkneipe ist eine Kneipe am richtigen Ort, Temperament gesetzt', bef)
# LB9: gleicher Startwert, gleiche Datei
if '--ohne-lb9' in sys.argv: teil('LB9', 'gleicher Startwert, gleiche Datei (übersprungen)', [])
else:
    tmp = tempfile.mkdtemp(); h = []
    for i in (1, 2):
        r = subprocess.run([sys.executable, 'tools/leben/bevoelkerung.py', '--aus', os.path.join(tmp, 'b%d.json' % i)], capture_output=True, text=True)
        h.append(hashlib.sha1(open(os.path.join(tmp, 'b%d.json' % i), 'rb').read()).hexdigest() if r.returncode == 0 else 'Fehler %d' % i)
    h.append(hashlib.sha1(open(DATEI, 'rb').read()).hexdigest())
    teil('LB9', 'gleicher Startwert, gleiche Datei', [] if len(set(h)) == 1 else ['Prüfsummen ' + ' / '.join(x[:10] for x in h)])
gut = sum(1 for e in erg if not e[2]); print('Bevölkerung: %d von %d grün' % (gut, len(erg))); sys.exit(0 if gut == len(erg) else 1)
