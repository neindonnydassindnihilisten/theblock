# THE BLOCK – Daten Fundsachen und Flohmarkt (Ausbau-Lauf 9 der Spur A, 29.11.2026, Auftrag 2026-11-29-0010-ausbau-a; Bauzettel docs/plan/bauzettel-fund-ab.md).
# Orte als Daten, keine neuen Gebäude und keine Bilder (erfahrungen.md 10 „Fundregeln“, 20 Lehre 2 „Der Ort entscheidet, nicht der Zufall je Feld“):
#   tonnen     Tonnenplätze: an der Haustür jedes bewohnten Altbaus (Stellvertreter für den Hof), im Plattenbau einer je Block (Fassung 2) – mit Schicht, Bewohnern und „mix“ (Mixtape bis 200 m)
#   container  am Sichtpunkt jedes Betriebs mit Hof und jedes großen Markts (npc-daten.json laeden, sonst Tür) – Schicht „einfach“
#   flohmarkt  die Sonderfläche „Flohmarkt“ aus karte.json (Grund, Mitte) – für Paket A8b
# Sperrmüll ist kein eigener Ort: er steht am Termin des Viertels an einem Tonnenplatz (fester Zufall im Kern). Alles fest (sortiert nach Kennung), byte-gleich bei gleichem Stand.
# Aufruf: python3 tools/karte3/fund_daten.py [ausgabe] → art/karte3/fund-daten.json
import json, math, hashlib, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
G = json.load(open('art/karte3/gehwege.json')); P = G['punkte']; T = G['tueren']
W = json.load(open('art/karte3/wirtschaft.json'))
ND = json.load(open('art/karte3/npc-daten.json'))['laeden']
K = json.load(open('art/karte3/karte.json'))
CONTAINER_ARTEN = ['lager', 'spedition', 'schrottplatz', 'bootswerft', 'baumarkt', 'fischhalle', 'supermarkt', 'kaufhalle', 'discounter']   # A: Höfe der Betriebe (wie Tagelohn A3) und die großen Märkte
MIX_M = 200   # A: Tonträger stecken öfter in Sachen nahe einem Mixtape-Laden (altes Spiel: near 'kopier' = Mixtape-Laden)
mix = [ND.get(l['id'], l.get('tuer') or [l['x'], l['y']]) for l in W['laeden'] if l['art'] == 'mixtape']
# Fassung 2 (Lauf 9, nach dem zweiten Prüfer): im Plattenbau ein gemeinsamer Müllplatz je Block (an der Tür des mittleren Hauses nach Kennung) statt einer Tonne je Eingang;
# im Altbau steht die Tonne an der Haustür als Stellvertreter für den Hof (die Karte hat noch keine begehbaren Höfe – offen, Frage an den Projektinhaber). Jeder Platz trägt die Zahl der Bewohner (b).
KOERPER = json.load(open('art/karte3/stadt-haeuser/haeuser.json'))['koerper']
art, blk = {}, {}
for k_ in KOERPER:
    if k_.get('haus') and k_.get('teil') in ('vorder', 'hochhaus', 'fluegel', 'eg', 'og', 'riegel', 'zwickel', 'hofbau'):
        art.setdefault(k_['haus'], {}); art[k_['haus']][k_['art']] = art[k_['haus']].get(k_['art'], 0) + 1; blk[k_['haus']] = k_['block']
haupt = lambda h: max(art[h].items(), key=lambda a: a[1])[0] if h in art else None
wohn = sorted((h for h in W['haeuser'] if h['b'] > 0 and h['id'] in T and T[h['id']] is not None), key=lambda h: h['id'])
tonnen, platte = [], {}
for h in wohn:
    if haupt(h['id']) == 'platte': platte.setdefault(blk[h['id']], []).append(h); continue
    x, y = P[T[h['id']]]
    tonnen.append(dict(id='T' + h['id'], art='tonne', haus=h['id'], haeuser=[h['id']], b=h['b'], s=h['s'], v=h['v'], x=round(x, 1), y=round(y, 1), platte=0, mix=1 if any(math.dist((x, y), m[:2]) <= MIX_M for m in mix) else 0))
for b_, hs in sorted(platte.items()):
    m_ = hs[len(hs) // 2]; x, y = P[T[m_['id']]]
    tonnen.append(dict(id='T' + m_['id'], art='tonne', haus=m_['id'], haeuser=[h['id'] for h in hs], b=sum(h['b'] for h in hs), s=m_['s'], v=m_['v'], x=round(x, 1), y=round(y, 1), platte=1, mix=1 if any(math.dist((x, y), m[:2]) <= MIX_M for m in mix) else 0))
tonnen.sort(key=lambda t: t['id'])
container = []
for l in sorted((l for l in W['laeden'] if l['art'] in CONTAINER_ARTEN), key=lambda l: l['id']):
    p = ND.get(l['id']) or l.get('tuer') or [l['x'], l['y']]
    # Fassung 2: Betriebe und Märkte ohne Schicht eines fremden Hauses – immer „einfach“ (A)
    container.append(dict(id='C' + l['id'], art='container', laden=l['id'], laden_art=l['art'], s='einfach', v=l['v'], x=round(p[0], 1), y=round(p[1], 1), mix=1 if any(math.dist(p[:2], m[:2]) <= MIX_M for m in mix) else 0))
# MH-H H1d (Lauf H 10, 09.12.2026, Auftrag 2026-12-09-1348-h1d; Meldung 09.12., 13:39 „das soll ein container sein, ist aber direkt im eingang drin“):
# Tonne, Sperrmüll und Container stehen nicht mehr auf dem Türpunkt, sondern neben der Tür an der Wand (tools/karte3/dinge_lage.py, Regeln D1–D5 wie test/k3-dinge-frei.cjs).
# tuer = alter Türpunkt (Bezug, auch für mix), x/y/r = Kasten (r: Drehung wie kasten() im Motor), sp = Platz des Sperrmülls, vor = Standpunkt der Figur. Kein Platz → bleibt an der Tür, ohne_platz zählt.
from dinge_lage import Lage
LG = Lage(); ohne_platz = []
for t in tonnen:
    t['tuer'] = [t['x'], t['y']]
    ei = lambda k, hs=set(t['haeuser']): k['haus'] in hs
    q = LG.stelle(t['tuer'], 'tonne', t['id'], gruppe=t['haus'], eigen=ei) or LG.stelle(t['tuer'], 'tonne', t['id'], gruppe=t['haus'], eigen=ei, fremd=45.0)   # letzter Rückfall: fremdes Haus ohne Laden bis 45 m (eingebaute Reihenhäuser an Gassen)
    if q: t.update(x=q['x'], y=q['y'], r=q['r'], vor=q['vor']); LG.belege(q['F'], t['id'], t['haus'])
    else: ohne_platz.append(t['id'])
for t in tonnen:
    # Sperrmüll steht neben seiner Tonne (Griffweite: von dort erreicht man beide, wie vorher am selben Punkt – test/k3-fund.cjs F3), sonst irgendwo neben der Tür
    ei = lambda k, hs=set(t['haeuser']): k['haus'] in hs
    q = LG.stelle((t['x'], t['y']), 'sperrmuell', 'S' + t['haus'], gruppe=t['haus'], hoechstens=1.4, eigen=ei) or LG.stelle((t['x'], t['y']), 'sperrmuell', 'S' + t['haus'], gruppe=t['haus'], hoechstens=5.0, eigen=ei) \
        or LG.stelle((t['x'], t['y']), 'sperrmuell', 'S' + t['haus'], gruppe=t['haus'], hoechstens=5.0, eigen=ei, fremd=45.0) \
        or LG.stelle(t['tuer'], 'sperrmuell', 'S' + t['haus'], gruppe=t['haus'], eigen=ei) or LG.stelle((t['x'], t['y']), 'sperrmuell', 'S' + t['haus'], gruppe=t['haus'], eigen=ei, fremd=45.0)
    # D8 (WH55): am eigenen Haus, oder ≤ 5 m von der Tonne, oder ≤ 15 m von der Haustür – sonst stellt das Haus keinen Sperrmüll raus (kein_sp), statt ihn weit weg zu stellen
    if q and q['wo'] == 'fremd' and math.dist((q['x'], q['y']), (t['x'], t['y'])) > 5 and math.dist((q['x'], q['y']), t['tuer']) > 15: q = None; t['kein_sp'] = 1
    if q: t['sp'] = [q['x'], q['y']]; t['spr'] = q['r']; LG.belege(q['F'], 'S' + t['haus'], t['haus'])
    elif not t.get('kein_sp'): ohne_platz.append('S' + t['haus'])
for c in container:
    c['tuer'] = [c['x'], c['y']]
    q = LG.stelle(LG.ladentuer.get(c['laden']) or c['tuer'], 'container', c['id'], gruppe=c['id'], eigen=lambda k, l=c['laden']: l in k['laeden'])
    if q: c.update(x=q['x'], y=q['y'], r=q['r'], vor=q['vor']); LG.belege(q['F'], c['id'])
    else: ohne_platz.append(c['id'])
fl = next(s for s in K['sonderflaechen'] if s['n'] == 'Flohmarkt')
flohmarkt = dict(n=fl['n'], viertel=fl['viertel'], grund=fl['grund'], x=fl['x'], y=fl['y'], vorbild=fl['vorbild'])
d = dict(stand='29.11.2026, Ausbau-Lauf 9 der Spur A', quelle='tools/karte3/fund_daten.py; wirtschaft.json, gehwege.json, npc-daten.json, karte.json',
         tonnen=tonnen, container=container, ohne_platz=ohne_platz, lage='H1d: neben der Tür an der Wand (dinge_lage.py)', viertel=sorted({t['v'] for t in tonnen}), flohmarkt=flohmarkt, container_arten=CONTAINER_ARTEN, mix_m=MIX_M)
s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
AUS = sys.argv[1] if len(sys.argv) > 1 else 'art/karte3/fund-daten.json'
open(AUS, 'w').write(s)
print('fund-daten.json:', len(tonnen), 'Tonnenplätze (davon Platte', sum(t['platte'] for t in tonnen), ';', ', '.join('%s %d' % (k, sum(1 for t in tonnen if t['s'] == k)) for k in ('arm', 'einfach', 'wohlhabend')), '; mix', sum(t['mix'] for t in tonnen), '),',
      len(container), 'Container, ohne Platz', len(ohne_platz), ohne_platz[:8], 'Flohmarkt', flohmarkt['grund'], '· sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
