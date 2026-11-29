#!/usr/bin/env python3
# THE BLOCK – Daten der Wirtschaft (Gamedesign-Lauf 2, 25.11.2026, Auftrag 2026-11-25-1221-gamedesign; Bauzettel docs/plan/bauzettel-wirtschaft-gd.md).
# Hilfsfunktion, keine Bauregel der Karte: liest Bevölkerung und Läden und schreibt, was der Rechenkern src/k3/wirtschaft.js braucht. Karte, Generator,
# bevoelkerung.json und laeden.json bleiben unverändert (gamedesign-1125.md, Nachtrag 11:21: „Als Daten zur Probe“).
#   Häuser: Bewohner ohne die Benannten (Hintergrund), Viertel, Schicht (arm wie bevoelkerung3.py ARM; wohlhabend: ganze Häuser in Altstadt/Nordvorstadt bis ~5 %)
#   Läden: Art, Lage, Arbeitsplätze, Öffnungszeiten (bevoelkerung.json → orte → auf), Kette
#   Benannte: Haus, Lage, Arbeitsladen, Schicht des Hauses, Besuche in Läden je Tagtyp (Minute, Laden, Tätigkeit) aus dem Tagesplan
# Aufruf: python3 tools/karte3/wirtschaft_daten.py  → art/karte3/wirtschaft.json
import json, os, sys, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
sys.path.insert(0, 'tools/karte3')
AUS = 'art/karte3/wirtschaft.json'
BESUCH = ('einkauf', 'kiosk', 'kneipe')               # Tätigkeiten im Plan, bei denen ein Benannter in einem Laden kauft
TAGE = ('werktag', 'samstag', 'sonntag')

def wuerfel(*t):                                       # fester Zufall je Ding (gleich bei jedem Lauf)
    return int(hashlib.sha1('|'.join(map(str, t)).encode()).hexdigest()[:8], 16) / 0xFFFFFFFF

def main():
    B = json.load(open('art/karte3/bevoelkerung.json')); O = B['orte']; P = B['personen']
    T = json.load(open('daten/wirtschaft.json'))
    L = {l['id']: l for l in json.load(open('art/karte3/stadt-haeuser/laeden.json'))['laeden']}
    from bevoelkerung3 import ARM
    benannte_je_haus = {}
    for p in P: benannte_je_haus[p['wohnung']] = benannte_je_haus.get(p['wohnung'], 0) + 1
    hs = [(k[2:], o) for k, o in O.items() if o['art'] == 'haus' and o['bewohner'] > 0]
    gesamt = sum(o['bewohner'] for _, o in hs)
    schicht = {h: ('arm' if o['viertel'] in ARM else 'einfach') for h, o in hs}
    # Wohlhabende: je Viertel ein Anteil der 5 %, Häuser in fester Würfelreihenfolge, bis der Anteil erreicht ist (ganze Häuser)
    # AUSBAU-D Anfang (Spur D, Paket D5, Bauzettel docs/plan/bauzettel-villen-ab.md): Wohlhabende nicht mehr zufällig im Viertel, sondern in den besseren Lagen –
    # „am Teich die besseren Häuser“ (viertel-karte3.md, Ostvorstadt), sanierte Bürgerhäuser um Markt und Kirche (Altstadt), Häuser am Volkspark (Nordvorstadt).
    # Umwidmung ganzer bestehender Häuser (keine neuen Grundstücke, keine neuen Formen); je Lage die nächsten Häuser zuerst („erste Reihe“). Anteil gesamt bleibt 5 %.
    import shapely
    from shapely.geometry import Polygon, Point
    LG = json.load(open('art/karte3/lage.json')); OR = {o['n']: o['p'] for o in LG['orte']}
    TEICH = Polygon(next(w['p'] for w in LG['wasser'] if w['n'] == 'Stadtteich'))
    KIRCHE = next(sf['ring'] for sf in LG['sonderflaechen'] if sf['n'] == 'Kirche mit Kirchhof'); KIRCHE = Polygon([(KIRCHE[0], KIRCHE[1]), (KIRCHE[2], KIRCHE[1]), (KIRCHE[2], KIRCHE[3]), (KIRCHE[0], KIRCHE[3])])
    MARKT = Point(OR['Markt mit Rathaus']).buffer(1).union(KIRCHE)
    PARK = Polygon(next(v['p'] for v in LG['viertel'] if v['n'] == 'Volkspark'))
    LAGEN_D = (('Ostvorstadt', TEICH, 0.5), ('Altstadt', MARKT, 0.3), ('Nordvorstadt', PARK, 0.2))   # (Viertel, Ort, Anteil der 5 %) – eigene Wahl WD14
    for v, ort, anteil in LAGEN_D:
        ziel = gesamt * T['wohlhabend_anteil'] * anteil; n = 0
        for h, o in sorted((x for x in hs if x[1]['viertel'] == v), key=lambda x: (round(ort.distance(Point(x[1]['x'], x[1]['y'])), 1), x[0])):
            if n + o['bewohner'] > ziel + 20: continue
            schicht[h] = 'wohlhabend'; n += o['bewohner']
            if n >= ziel - 20: break
    # AUSBAU-D Ende
    haeuser = [dict(id=h, x=o['x'], y=o['y'], v=o['viertel'], s=schicht[h], b=o['bewohner'] - benannte_je_haus.get('H:' + h, 0), bw=o['bewohner']) for h, o in hs]
    tuer = {}                                            # Ladentür aus haeuser.json (Körper mit diesem Laden) – für den Zettel vor dem Laden in der Probe
    for k in json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']:
        for l in (k.get('laeden') or ([k['laden']] if k.get('laden') else [])):
            if k.get('tuer'): tuer.setdefault(l, [round(k['tuer'][0], 1), round(k['tuer'][1], 1)])
    laeden = []
    for k, o in O.items():
        if not k.startswith('L:') or o.get('leer') or o['art'] == 'leer': continue
        l = L[k[2:]]
        laeden.append(dict(id=k[2:], art=o['art'], x=o['x'], y=o['y'], v=o['viertel'], ap=o.get('arbeitsplaetze', 0), auf=o.get('auf'), name=l.get('name'), marke=bool(l.get('marke')), tuer=tuer.get(k[2:])))
    benannte = []
    for p in P:
        bes = {t: [[e[0], e[3][2:], e[2]] for e in p['plan'][t] if e[2] in BESUCH and str(e[3]).startswith('L:')] for t in TAGE}
        benannte.append(dict(id=p['id'], haus=p['wohnung'][2:], lage=p['lage'], arbeit=p['arbeit'][2:] if p['arbeit'] and p['arbeit'].startswith('L:') else None,
                             s=schicht.get(p['wohnung'][2:], p['schicht']), besuche=bes))
    out = dict(stand='25.11.2026, Auftrag 2026-11-25-1221-gamedesign', quelle='bevoelkerung.json (orte, personen), laeden.json, daten/wirtschaft.json', bewohner=gesamt,
               haeuser=haeuser, laeden=laeden, benannte=benannte)
    json.dump(out, open(AUS, 'w'), ensure_ascii=False, separators=(',', ':'))
    w = sum(h['bw'] for h in haeuser if h['s'] == 'wohlhabend')
    print('%s: %d Häuser (%d Bewohner, davon wohlhabend %d = %.1f %%, %d Häuser), %d Läden, %d Benannte, %d Besuche am Werktag · %.2f MB' % (
        AUS, len(haeuser), gesamt, w, 100 * w / gesamt, sum(1 for h in haeuser if h['s'] == 'wohlhabend'), len(laeden), len(benannte),
        sum(len(b['besuche']['werktag']) for b in benannte), os.path.getsize(AUS) / 1e6))

if __name__ == '__main__':
    main()
