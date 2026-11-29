#!/usr/bin/env python3
# THE BLOCK – Orte für Geld (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; Bauzettel docs/plan/bauzettel-geld-gd.md).
# Hilfsfunktion, keine Bauregel der Karte: legt nur Daten zur Probe an, baut kein Gebäude (gamedesign-1125.md, Nachtrag 11:21 „Als Daten zur Probe“).
#   Geldautomaten: einer an der Tür jeder Bank und der Post (laeden.json → Art bank/post; Tür aus haeuser.json → Körper mit „laden“, Punkt im Gehwegnetz aus gehwege.json → tueren).
#     Vorbild: re3-studie.md R22 (Automat als Anziehungspunkt mit Warteschlange) → im Spiel ein Platz im Fundament.
#   Verstecke: zwei Platzhalter an Fußwegen („weg“) nahe dem Start, mindestens 40 m auseinander (entschieden nach Vorschlag, kippbar).
# Aufruf: python3 tools/karte3/geld_orte.py  → art/karte3/geld-orte.json  (bricht ab, wenn eine Bank keine Tür im Netz hat – Annahme 3 im Bauzettel)
import json, math, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
AUS = 'art/karte3/geld-orte.json'
EIGENE_BANK = 'Schweinspart'          # Konto des Spielers (Platzhalter-Marke der Karte); andere Automaten kosten Gebühr

def main():
    L = json.load(open('art/karte3/stadt-haeuser/laeden.json'))['laeden']
    H = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']
    G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
    K = json.load(open('art/karte3/l3/karte.json')); start = K['orte'][0]
    haus_von = {}
    for k in H:
        for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])):
            if k.get('tuer'): haus_von.setdefault(l, (k['haus'], k['tuer']))
    automaten = []
    for l in L:
        if l['art'] not in ('bank', 'post') or l.get('leer'): continue
        if l['id'] not in haus_von: sys.exit('Laden %s (%s) hat keinen Körper mit Tür' % (l['id'], l['name']))
        haus, tuer = haus_von[l['id']]
        if haus not in T: sys.exit('Haus %s der Bank %s hat keine Tür im Gehwegnetz' % (haus, l['id']))
        q = P[T[haus]]
        # AUSBAU-D Anfang (Spur D, Paket D2, Bauzettel docs/plan/bauzettel-banken-ab.md): neue Post-Stellen ohne Automat (1996 standen Automaten an Bankstellen; Postbank-Automat nur am Hauptpostamt, wie bisher);
        # Hauptstellen (die Banken des Bestands, nicht ausbau D) mit zwei Automaten im Vorraum, damit die Stadt das Soll 1 je 2 181 EW erreicht (Bundesbank, Monatsbericht März 1998, S. 37)
        if l['art'] == 'post' and l.get('ausbau') == 'D': continue
        zahl = 2 if l['art'] == 'bank' and l.get('ausbau') != 'D' else 1
        for n_ in range(zahl):
            dx, dy = q[0] - tuer[0], q[1] - tuer[1]; d_ = math.hypot(dx, dy) or 1.0
            xy = (q[0] + n_ * 1.5 * -dy / d_, q[1] + n_ * 1.5 * dx / d_)       # zweiter Automat 1,5 m daneben, quer zur Richtung Tür → Gehweg
            automaten.append(dict(id='GA-' + l['id'] + ('' if n_ == 0 else '-%d' % (n_ + 1)), laden=l['id'], bank=l['name'], art=l['art'], eigene=l['name'] == EIGENE_BANK,
                                  schalter=l['art'] == 'bank' and l['name'] == EIGENE_BANK and n_ == 0,
                                  haus=haus, x=round(xy[0], 2), y=round(xy[1], 2), tuer=[round(tuer[0], 2), round(tuer[1], 2)], viertel=l['viertel'], strasse=l.get('strasse')))
        # AUSBAU-D Ende
    # Verstecke: Mitten von Fußweg-Kanten (Höfe, Parks), nächst dem Start, ab 15 m Länge, 40 m Abstand untereinander
    wege = []
    for e in G['kanten']:
        if e[2] != 'weg' or e[3] < 15: continue
        a, b = P[e[0]], P[e[1]]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        wege.append((math.dist(m, (start['x'], start['z'])), m))
    wege.sort(); verstecke = []
    for d, m in wege:
        if all(math.dist(m, (v['x'], v['y'])) >= 40 for v in verstecke):
            verstecke.append(dict(id='V%d' % (len(verstecke) + 1), name='Versteck %d (Platzhalter)' % (len(verstecke) + 1), x=round(m[0], 2), y=round(m[1], 2), abstand_start=round(d, 1)))
        if len(verstecke) == 2: break
    out = dict(stand='25.11.2026, Auftrag 2026-11-25-1135-gamedesign', quelle='laeden.json, haeuser.json, gehwege.json, l3/karte.json (Start)',
               eigene_bank=EIGENE_BANK, automaten=automaten, verstecke=verstecke)
    json.dump(out, open(AUS, 'w'), ensure_ascii=False, indent=1)
    print('%s: %d Automaten (%s), %d Verstecke' % (AUS, len(automaten), ', '.join('%s %s' % (a['bank'], a['laden']) for a in automaten), len(verstecke)))

if __name__ == '__main__':
    main()
