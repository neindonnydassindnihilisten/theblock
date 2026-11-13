# THE BLOCK – Spurnetz für den neuen Verkehr (Verkehr 2, Gesamtplan Phase 4)
# Aufruf: python3 tools/spurnetz.py art/karte2/block.json   →  <ordner>/spurnetz.json, spurnetz.png, spurnetz-bericht.json
#
# Grundsatz 1: Jede Tatsache steht einmal, und zwar in der Karte. Der Verkehr errät nichts mehr:
# Spuren, Abbiegespuren, Bögen über die Kreuzung, wer wem ausweicht und die Ampelphasen stehen hier.
# Regeln: docs/plan/verkehr.md (Fassung 3), docs/plan/strassenbau.md (S8, S19), Studie GTA 3 (R7–R9), SUMO-Prinzip „Feinde je Bogen".
# Einheiten: Felder (1 Feld = 3 m) und Sekunden.
import sys, json, math, collections
import numpy as np
from PIL import Image, ImageDraw

PF = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2/block.json'
ORD = PF.rsplit('/', 1)[0]
D = json.load(open(PF)); NZ = D['netz']; ED = D['vec']['edges']; FM = D['massstab']; W, H = D['w'], D['h']
KN = {k['id']: k for k in NZ['knoten']}; KA = NZ['kanten']
hyp = math.hypot
RANG = dict(schnell=4, haupt=3, sammel=2, wohn=1, gasse=0)
KMH = lambda v: v / 3.6 / FM                                     # km/h → Felder je Sekunde

# ---------------------------------------------------------------- Querschnitt je Klasse (Straßenbau Abschnitt 2)
# Spurbreite 1 Feld (3 m). Abstand der Spurmitte von der Straßenmitte, von außen (rechts) nach innen.
import os
ZWEI = set(os.environ['ZWEI'].split(',')) if os.environ.get('ZWEI') else set(D.get('spurplan', {}).get('zwei_plus_zwei', ['Achse', 'Magistrale', 'Kaistraße', 'Wallstraße']))   # Hauptstraßen 2 + 2; die übrigen 1 + 1 mit Abbiegespur
def querschnitt(k):
    if k['kl'] == 'schnell': return [2.6, 1.5]
    if k['kl'] == 'haupt': return [1.5, 0.5] if k['n'] in ZWEI else [1.5]
    if k['kl'] == 'sammel': return [0.8]
    if k['kl'] == 'wohn': return [0.75]
    return [0.6]
TASCHE_OFF = 0.5; TASCHE_LEN = 12.0                              # Abbiegespur links: 36 m, Platz für etwa fünf Autos


def dicht(p, step=1.0):
    out = [tuple(p[0])]
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1]); n = max(1, int(round(L / step)))
        for i in range(1, n + 1): out.append((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
    return out


def laenge(p): return sum(hyp(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:]))


def stueck(p, s0, s1):
    """Teil einer Linie zwischen den Bogenlängen s0 und s1."""
    out = []; s = 0.0
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1])
        if L <= 0: continue
        if s + L >= s0 and s <= s1:
            t0 = max(0.0, (s0 - s) / L); t1 = min(1.0, (s1 - s) / L)
            q0 = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); q1 = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
            if not out: out.append(q0)
            out.append(q1)
        s += L
    return out


def bei(p, s):
    """Punkt und Richtung an Bogenlänge s."""
    acc = 0.0
    for a, b in zip(p, p[1:]):
        L = hyp(b[0] - a[0], b[1] - a[1])
        if L <= 0: continue
        if acc + L >= s:
            t = (s - acc) / L; return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        acc += L
    a, b = p[-2], p[-1]; L = hyp(b[0] - a[0], b[1] - a[1]) or 1
    return tuple(b), ((b[0] - a[0]) / L, (b[1] - a[1]) / L)


# ---------------------------------------------------------------- Knoten: Radius der Kreuzungsfläche
arme = collections.defaultdict(list)
for k in KA: arme[k['a']].append(k['id']); arme[k['b']].append(k['id'])
RAD = {}
for kid, kn in KN.items():
    ws = [ED[i]['w'] for i in arme[kid]]
    RAD[kid] = 0.0 if kn.get('art') == 'ausfahrt' else (max(ws) / 2 + 1.2 if len(ws) >= 3 else 2.0 if kn.get('art') == 'wende' else 1.0)
    if len(ws) >= 3:                                                 # spitze Ecke (unter 80°): größere Kreuzungsfläche, sonst wird der Rechtsbogen zu eng (V4)
        ri_ = []
        for i in arme[kid]:
            pp = ED[i]['p']; q = pp[1] if KA[i]['a'] == kid else pp[-2]; ri_.append(math.atan2(q[1] - kn['y'], q[0] - kn['x']))
        ri_.sort(); dw = [math.degrees((b - a) % (2 * math.pi)) for a, b in zip(ri_, ri_[1:] + ri_[:1])]
        if min(dw) < 80: RAD[kid] += 1.0

# ---------------------------------------------------------------- Richtungen: je Kante zwei (Einbahn: eine), jede mit ihren Spuren
RI = []          # Richtungen
for k in KA:
    P = dicht(ED[k['id']]['p'], 1.0); L = laenge(P)
    ra, rb = min(RAD[k['a']], L * .3), min(RAD[k['b']], L * .3)
    mitte = stueck(P, ra, L - rb)
    zprof = k.get('z') or []
    for vz in ((1,) if k.get('einbahn') else (1, -1)):
        p = mitte if vz == 1 else mitte[::-1]
        von, zu = (k['a'], k['b']) if vz == 1 else (k['b'], k['a'])
        offs = querschnitt(k)
        if k.get('einbahn'): offs = [0.0]
        zz = zprof if vz == 1 else zprof[::-1]
        RI.append(dict(id=len(RI), kante=k['id'], vz=vz, von=von, zu=zu, len=round(laenge(p), 2), kl=k['kl'], n=k['n'], rang=RANG[k['kl']], tempo=round(KMH(k['tempo']), 2),
                       p=p, spuren=[dict(off=o, s0=0.0, darf='') for o in offs], z=zz, steigung=k.get('steigung_max', 0)))
ein_ri = collections.defaultdict(list); aus_ri = collections.defaultdict(list)
for r in RI: ein_ri[r['zu']].append(r['id']); aus_ri[r['von']].append(r['id'])


def spurpunkt(r, si, s):
    (x, y), (tx, ty) = bei(r['p'], s); o = r['spuren'][si]['off']
    return (x - ty * o, y + tx * o), (tx, ty)                    # rechts der Fahrtrichtung (Bild: y nach unten)


def dreh(din, dout):
    cr = din[0] * dout[1] - din[1] * dout[0]; dt = din[0] * dout[0] + din[1] * dout[1]; w = math.degrees(math.atan2(cr, dt))
    return 'g' if abs(w) < 40 else 'u' if abs(w) > 150 else 'r' if w > 0 else 'l'


# ---------------------------------------------------------------- Abbiegespuren (Taschen) an Ampeln: Hauptstraße 1 + 1, wenn es dort links geht und Gegenverkehr kommt
def richtungen_am_knoten(kid):
    """je ankommender Richtung: mögliche Ausfahrten mit Drehsinn."""
    out = {}
    for ri in ein_ri[kid]:
        r = RI[ri]; din = bei(r['p'], r['len'])[1]; ziele = []
        for rj in aus_ri[kid]:
            q = RI[rj]
            if q['kante'] == r['kante']: continue
            ziele.append((rj, dreh(din, bei(q['p'], 0)[1])))
        out[ri] = ziele
    return out


ZIELE = {kid: richtungen_am_knoten(kid) for kid in KN}
TASCHEN = 0
for kid, kn in KN.items():
    if kn.get('regel') != 'ampel': continue
    for ri, ziele in ZIELE[kid].items():
        r = RI[ri]
        if r['kl'] != 'haupt' or len(r['spuren']) != 1 or not any(d == 'l' for _, d in ziele): continue
        gegen = any(dreh(bei(r['p'], r['len'])[1], tuple(-v for v in bei(RI[rj]['p'], RI[rj]['len'])[1])) == 'g' for rj in ein_ri[kid] if rj != ri)
        if not gegen and len(set(d for _, d in ziele)) < 2: continue        # auch am Ende einer Einmündung: Linksabbieger und Rechtsabbieger bekommen je eine Spur
        tl = min(TASCHE_LEN, r['len'] * .4)
        if tl < 6: continue
        r['spuren'].append(dict(off=TASCHE_OFF, s0=round(r['len'] - tl, 2), darf='', tasche=True)); TASCHEN += 1

# ---------------------------------------------------------------- Welche Spur darf wohin (Studie R8): innen links, außen rechts, geradeaus bei ein oder zwei Spuren immer
for kid in KN:
    for ri, ziele in ZIELE[kid].items():
        r = RI[ri]; n = len(r['spuren']); ds = set(d for _, d in ziele)
        for si, sp in enumerate(r['spuren']):
            if n == 1: sp['darf'] = ''.join(sorted(ds))
            elif sp.get('tasche'): sp['darf'] = 'l'
            elif any(s.get('tasche') for s in r['spuren']): sp['darf'] = ''.join(sorted(ds - {'l'})) or ''.join(sorted(ds))
            else:
                innen = si == n - 1; d = set()
                if 'g' in ds: d.add('g')
                if innen and 'l' in ds: d.add('l')
                if not innen and 'r' in ds: d.add('r')
                if innen and 'r' in ds and 'g' not in ds and 'l' not in ds: d.add('r')
                if not innen and 'l' in ds and 'g' not in ds and 'r' not in ds: d.add('l')
                sp['darf'] = ''.join(sorted(d)) or ''.join(sorted(ds))

# ---------------------------------------------------------------- Bögen über die Kreuzung: je erlaubter Bewegung eine eigene Linie (Verkehr Regel 1)
BO = []


def bezier(a, da, b, db, n=10):
    L = hyp(b[0] - a[0], b[1] - a[1]); c = L * .42
    p1 = (a[0] + da[0] * c, a[1] + da[1] * c); p2 = (b[0] - db[0] * c, b[1] - db[1] * c); out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append((u ** 3 * a[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * b[0], u ** 3 * a[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * b[1]))
    return out


for kid, kn in KN.items():
    art = kn.get('art')
    if art == 'ausfahrt': continue
    if art == 'wende' or (len(ein_ri[kid]) == 1 and len(aus_ri[kid]) == 1 and RI[ein_ri[kid][0]]['kante'] == RI[aus_ri[kid][0]]['kante']):
        for ri in ein_ri[kid]:                                       # Wendestelle: Schleife zurück in die Gegenrichtung
            r = RI[ri]; q = next((RI[j] for j in aus_ri[kid] if RI[j]['kante'] == r['kante']), None)
            if not q: continue
            a, da = spurpunkt(r, 0, r['len']); b, db = spurpunkt(q, 0, 0)
            m = (kn['x'] + da[0] * 2.6, kn['y'] + da[1] * 2.6)
            p = bezier(a, da, m, (-da[1], da[0]), 5)[:-1] + bezier(m, (-da[1], da[0]), b, db, 5)
            BO.append(dict(id=len(BO), kn=kid, von=[ri, 0], zu=[q['id'], 0], dreh='u', p=p)); r['spuren'][0]['darf'] = 'u'
        continue
    for ri, ziele in ZIELE[kid].items():
        r = RI[ri]
        for si, sp in enumerate(r['spuren']):
            for rj, d in ziele:
                if d not in sp['darf']: continue
                if d == 'u': continue
                q = RI[rj]; m = sum(1 for s_ in q['spuren'] if not s_.get('tasche'))      # Taschen liegen am anderen Ende
                n = sum(1 for s_ in r['spuren'] if not s_.get('tasche'))
                zj = (m - 1) if d == 'l' else 0 if d == 'r' else min(si, m - 1) if not sp.get('tasche') else m - 1
                if d == 'g' and n == 1 and m == 2: zj = 0
                a, da = spurpunkt(r, si, r['len']); b, db = spurpunkt(q, zj, 0)
                BO.append(dict(id=len(BO), kn=kid, von=[ri, si], zu=[rj, zj], dreh=d, p=bezier(a, da, b, db)))
# Kehrtwende nur, wo es sonst keinen Ausweg gibt
for r in RI:
    if KN[r['zu']].get('art') == 'ausfahrt': continue
    for si, sp in enumerate(r['spuren']):
        if not any(b['von'] == [r['id'], si] for b in BO): sp['ohne_ausweg'] = True

ALAT = 2.4 / FM                                                    # Querbeschleunigung im Bogen: 2,4 m/s² (Verkehr Regel 4)
for b in BO:
    b['len'] = round(laenge(b['p']), 2)
    da = (b['p'][1][0] - b['p'][0][0], b['p'][1][1] - b['p'][0][1]); db = (b['p'][-1][0] - b['p'][-2][0], b['p'][-1][1] - b['p'][-2][1])
    w = abs(math.atan2(da[0] * db[1] - da[1] * db[0], da[0] * db[0] + da[1] * db[1]))
    rad = b['len'] / w if w > .15 else 999
    b['radius'] = round(min(rad, 999), 1)
    b['vmax'] = round(min(RI[b['von'][0]]['tempo'], RI[b['zu'][0]]['tempo'], math.sqrt(ALAT * rad)) if rad < 999 else min(RI[b['von'][0]]['tempo'], RI[b['zu'][0]]['tempo']), 2)
    b['vmax'] = max(b['vmax'], 0.9)


# ---------------------------------------------------------------- Feinde: welche Bögen kreuzen sich oder münden in dieselbe Spur (SUMO-Prinzip)
def schnitt(p, q):
    """erster Schnittpunkt zweier Linien: (s auf p, s auf q) oder None."""
    sp = 0.0
    for a, b in zip(p, p[1:]):
        La = hyp(b[0] - a[0], b[1] - a[1]); sq = 0.0
        for c, d in zip(q, q[1:]):
            Lq = hyp(d[0] - c[0], d[1] - c[1])
            den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
            if abs(den) > 1e-9:
                t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
                u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den
                if 0 <= t <= 1 and 0 <= u <= 1: return sp + La * t, sq + Lq * u
            sq += Lq
        sp += La
    return None


je_kn = collections.defaultdict(list)
for b in BO: je_kn[b['kn']].append(b['id'])
for b in BO: b['kreuzt'] = []; b['weicht'] = []
ACHSE = {}                                                         # Richtung → Achse am Knoten (0 Nord-Süd, 1 Ost-West), wie im Generator
for r in RI:
    d = bei(r['p'], r['len'])[1]; ACHSE[r['id']] = 1 if abs(d[0]) > abs(d[1]) else 0
OHNE_REGEL = 0
for kid, ids in je_kn.items():
    kn = KN[kid]; regel = kn.get('regel')
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            A, B = BO[ids[i]], BO[ids[j]]
            if A['von'] == B['von']: continue                              # aus derselben Spur: einer nach dem anderen, kein Konflikt
            sx = None
            if A['zu'] == B['zu']: sx = (A['len'] - .5, B['len'] - .5)      # münden in dieselbe Spur
            else:
                sx = schnitt(A['p'], B['p'])
            if not sx: continue
            A['kreuzt'].append([B['id'], round(sx[0], 2), round(sx[1], 2)]); B['kreuzt'].append([A['id'], round(sx[1], 2), round(sx[0], 2)])
            ra, rb = RI[A['von'][0]], RI[B['von'][0]]
            da = bei(ra['p'], ra['len'])[1]; db = bei(rb['p'], rb['len'])[1]
            gegen = da[0] * db[0] + da[1] * db[1] < -.6                       # kommen sich entgegen
            cr = da[0] * db[1] - da[1] * db[0]                                # < 0: B kommt für A von rechts

            def wer():
                """1: A weicht B, -1: B weicht A, 0: gleichberechtigt (nur durch Phasen getrennt)"""
                if regel == 'ampel':
                    if gegen and A['dreh'] == 'l' and B['dreh'] != 'l': return 1
                    if gegen and B['dreh'] == 'l' and A['dreh'] != 'l': return -1
                    if ACHSE[ra['id']] == ACHSE[rb['id']]:                       # gleiche Achse, gleiche Phase: Rechtsabbieger und Linksabbieger in dieselbe Spur
                        return 1 if A['dreh'] == 'l' else -1 if B['dreh'] == 'l' else 0
                    return 0
                if regel == 'vorfahrt':
                    vf = kn.get('vorfahrt')
                    pa, pb = (ra['kante'] in vf, rb['kante'] in vf) if vf else (ra['rang'], rb['rang'])
                    if pa != pb: return 1 if pa < pb else -1
                if gegen:
                    if A['dreh'] == 'l' and B['dreh'] != 'l': return 1
                    if B['dreh'] == 'l' and A['dreh'] != 'l': return -1
                    return 1 if A['id'] > B['id'] else -1                         # zwei Linksabbieger, die sich doch kreuzen: fester Vorrang
                if cr < -.3: return 1                                             # rechts vor links
                if cr > .3: return -1
                return 1 if A['dreh'] != 'g' and B['dreh'] == 'g' else -1 if B['dreh'] != 'g' and A['dreh'] == 'g' else (1 if A['id'] > B['id'] else -1)
            w = wer()
            if w == 1: A['weicht'].append(B['id'])
            elif w == -1: B['weicht'].append(A['id'])
            elif regel != 'ampel': OHNE_REGEL += 1

# ---------------------------------------------------------------- Ampelphasen (Verkehr: eine Uhr für die Stadt, eigene Phase für Linksabbieger)
GELB = 2.0; LINKS = 4.5; FUSS = 4.0; RAEUM = 1.2
for kid, kn in KN.items():
    if kn.get('regel') != 'ampel': continue
    g0, g1 = kn.get('gruen') or [8, 8]; phasen = []; ids = je_kn[kid]
    for ax, g in ((0, g0), (1, g1)):
        hier = [BO[i] for i in ids if ACHSE[BO[i]['von'][0]] == ax]
        if not hier: continue
        # Linksabbieger mit Gegenverkehr bekommen eine eigene Phase; im Hauptgrün dürfen sie fahren, wenn die Lücke reicht
        geschuetzt = [b['id'] for b in hier if b['dreh'] == 'l' and b['weicht']]
        phasen.append(dict(art='gruen', achse=ax, d=g, frei=[b['id'] for b in hier]))
        if geschuetzt: phasen.append(dict(art='links', achse=ax, d=LINKS, frei=geschuetzt))
        phasen.append(dict(art='raeumen', achse=ax, d=GELB, frei=[]))
    phasen.append(dict(art='fuss', d=FUSS, frei=[])); phasen.append(dict(art='raeumen', d=RAEUM, frei=[]))
    kn['phasen'] = phasen; kn['umlauf'] = round(sum(p['d'] for p in phasen), 1)
    kn['versatz'] = round(((kn['x'] + kn['y']) / KMH(50)) % kn['umlauf'], 1)             # grobe grüne Welle: versetzt nach Lage

# ---------------------------------------------------------------- Prüfung
PR = []


def zeile(nr, regel, wert, ok): PR.append(dict(nr=nr, regel=regel, wert=wert, ok=ok))


aus_von = collections.defaultdict(list); ein_zu = collections.defaultdict(list)
for b in BO: aus_von[tuple(b['von'])].append(b['id']); ein_zu[tuple(b['zu'])].append(b['id'])
EIN = [r['id'] for r in RI if KN[r['von']].get('art') == 'ausfahrt']; AUS = [r['id'] for r in RI if KN[r['zu']].get('art') == 'ausfahrt']
ohne = [(r['id'], si) for r in RI if r['id'] not in AUS for si in range(len(r['spuren'])) if not aus_von[(r['id'], si)]]
zeile('V1', 'Jede Spur hat am Ende mindestens einen Bogen (außer an der Ausfahrt am Kartenrand)', '%d Spuren · %d ohne Bogen' % (sum(len(r['spuren']) for r in RI), len(ohne)), not ohne)
ohne2 = [(r['id'], si) for r in RI if r['id'] not in EIN for si, sp in enumerate(r['spuren']) if not sp.get('tasche') and not ein_zu[(r['id'], si)]]
zeile('V2', 'In jede Spur führt mindestens ein Bogen (außer an der Einfahrt; Abbiegespuren erreicht man durch Spurwechsel)', '%d ohne Zufahrt' % len(ohne2), not ohne2)
# Zusammenhang über Richtungen: von jeder Einfahrt überallhin, von überall zu einer Ausfahrt
nach = collections.defaultdict(set); vor = collections.defaultdict(set)
for b in BO: nach[b['von'][0]].add(b['zu'][0]); vor[b['zu'][0]].add(b['von'][0])


def erreich(start, g):
    seen = set(start); st = list(start)
    while st:
        x = st.pop()
        for y in g[x]:
            if y not in seen: seen.add(y); st.append(y)
    return seen


vorw = erreich(EIN, nach); rueck = erreich(AUS, vor)
zeile('V3', 'Von jeder Einfahrt ist jede Richtung erreichbar, und von jeder Richtung eine Ausfahrt', '%d Richtungen · %d nicht erreichbar · %d ohne Weg hinaus' % (len(RI), len(RI) - len(vorw), len(RI) - len(rueck)),
      len(vorw) == len(RI) and len(rueck) == len(RI))
eng = [b['id'] for b in BO if b['dreh'] != 'u' and b['radius'] < 1.5]
zeile('V4', 'Kein Bogen enger als 4,5 m Radius (Wendeschleifen ausgenommen)', '%d Bögen · engster %.1f m · %d zu eng' % (len(BO), min(b['radius'] for b in BO if b['dreh'] != 'u') * FM, len(eng)), not eng)
zeile('V5', 'Jeder Konflikt ohne Ampel hat eine Vorfahrt', '%d Konfliktpaare · %d ohne Regel' % (sum(len(b['kreuzt']) for b in BO) // 2, OHNE_REGEL), OHNE_REGEL == 0)
nie = []; zus = 0
for kid, kn in KN.items():
    if 'phasen' not in kn: continue
    gr = collections.defaultdict(set)
    for pi, ph in enumerate(kn['phasen']):
        for i in ph['frei']: gr[i].add(pi)
    nie += [i for i in je_kn[kid] if not gr[i]]
    for i in je_kn[kid]:
        for j, _, _ in BO[i]['kreuzt']:
            if j > i and gr[i] & gr[j] and j not in BO[i]['weicht'] and i not in BO[j]['weicht']: zus += 1
zeile('V6', 'An jeder Ampel hat jeder Bogen Grün, und zwei kreuzende Bögen haben nur zusammen Grün, wenn einer dem anderen weicht', '%d Ampeln · %d Bögen ohne Grün · %d Paare zusammen grün ohne Vorrang' % (
    sum(1 for k in KN.values() if 'phasen' in k), len(nie), zus), not nie and zus == 0)
kurz = [r['id'] for r in RI for sp in r['spuren'] if sp.get('tasche') and r['len'] - sp['s0'] < 6]
zeile('V7', 'Abbiegespuren sind mindestens 6 Felder (18 m) lang', '%d Abbiegespuren · %d zu kurz' % (TASCHEN, len(kurz)), not kurz)
stumm = [r['id'] for r in RI if r['len'] < 4]
zeile('V8', 'Keine Richtung kürzer als 4 Felder zwischen zwei Kreuzungsflächen (Verkehr Regel 14)', 'kürzeste %.1f Felder · %d zu kurz' % (min(r['len'] for r in RI), len(stumm)), not stumm)
LK = collections.Counter()
for k in KA:
    q = querschnitt(k); LK['einbahn' if k.get('einbahn') else '2+2' if len(q) == 2 else '1+1'] += k['laenge']
tot = sum(LK.values())
zeile('S19', 'Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis)', ' · '.join('%s %.0f %%' % (a, LK[a] / tot * 100) for a in ('1+1', '2+2', 'einbahn')), None)

# ---------------------------------------------------------------- Ausgabe
r2 = lambda p: [[round(x, 2), round(y, 2)] for x, y in p]
OUT = dict(stadt=D['name'], felder=[W, H], massstab_m=FM, einheiten='Felder und Sekunden', spurbreite=1.0,
           knoten=[dict(id=k['id'], x=k['x'], y=k['y'], z=k.get('z', 0), art=k.get('art'), regel=k.get('regel'), radius=round(RAD[k['id']], 2),
                        **({a: k[a] for a in ('phasen', 'umlauf', 'versatz') if a in k})) for k in NZ['knoten']],
           richtungen=[dict(id=r['id'], kante=r['kante'], vz=r['vz'], von=r['von'], zu=r['zu'], len=r['len'], kl=r['kl'], n=r['n'], rang=r['rang'], tempo=r['tempo'],
                            p=r2(r['p'][::2] + ([r['p'][-1]] if len(r['p']) % 2 == 0 else [])), z=r['z'], spuren=r['spuren']) for r in RI],
           boegen=[dict(id=b['id'], kn=b['kn'], von=b['von'], zu=b['zu'], dreh=b['dreh'], len=b['len'], radius=b['radius'], vmax=b['vmax'], p=r2(b['p']), kreuzt=b['kreuzt'], weicht=b['weicht']) for b in BO],
           einfahrten=EIN, ausfahrten=AUS, pruefung=PR)
json.dump(OUT, open(ORD + '/spurnetz.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(dict(stadt=D['name'], pruefung=PR, kennzahlen=dict(richtungen=len(RI), spuren=sum(len(r['spuren']) for r in RI), boegen=len(BO), abbiegespuren=TASCHEN,
                                                             ampeln=sum(1 for k in KN.values() if 'phasen' in k), spur_km=round(sum(r['len'] * len([s for s in r['spuren'] if not s.get('tasche')]) for r in RI) * FM / 1000, 1))),
          open(ORD + '/spurnetz-bericht.json', 'w'), indent=1, ensure_ascii=False)
print('Spurnetz: %d Richtungen, %d Spuren, %d Bögen, %d Abbiegespuren, %d Ampeln' % (len(RI), sum(len(r['spuren']) for r in RI), len(BO), TASCHEN, sum(1 for k in KN.values() if 'phasen' in k)))
for z in PR: print('%-4s %-12s %s: %s' % (z['nr'], {True: 'passt', False: 'PASST NICHT', None: 'Hinweis'}[z['ok']], z['regel'], z['wert']))

# ---------------------------------------------------------------- Bild
S = 4; im = Image.new('RGB', (W * S, H * S), (238, 234, 222)); g = ImageDraw.Draw(im)
for e in ED: g.line([(x * S, y * S) for x, y in dicht(e['p'], 2)], fill=(70, 70, 74), width=int(e['w'] * S), joint='curve')
FARB = dict(g=(250, 250, 250), l=(255, 170, 40), r=(90, 200, 255), u=(255, 90, 200))
for r in RI:
    for si, sp in enumerate(r['spuren']):
        pts = [spurpunkt(r, si, s)[0] for s in np.arange(sp['s0'], r['len'] + .01, 1.0)]
        if len(pts) > 1: g.line([(x * S, y * S) for x, y in pts], fill=(255, 170, 40) if sp.get('tasche') else (235, 235, 235), width=2)
for b in BO: g.line([(x * S, y * S) for x, y in b['p']], fill=FARB[b['dreh']], width=1)
for k in KN.values():
    if k.get('regel') == 'ampel': g.ellipse([k['x'] * S - 9, k['y'] * S - 9, k['x'] * S + 9, k['y'] * S + 9], outline=(230, 40, 30), width=3)
im.save(ORD + '/spurnetz.png')
