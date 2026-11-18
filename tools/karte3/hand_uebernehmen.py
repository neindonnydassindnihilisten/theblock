"""Grundstücke von Hand in die Karte übernehmen (Auftrag 2026-11-17-1505).

Ablauf: Datei aus dem Grundstücks-Editor (grundstuecke-hand.json) prüfen → art/karte3/geo/hand.json → Teilung (geo_teilung2, Blöcke von Hand
werden nicht selbst geteilt) → Prüfung der Hand-Blöcke → stand-l2.json → L3 (geo_karte) → Stadt mit Läden und Häusern (stadt.py, darin welt3) → Editor neu.
Prüfung je Block von Hand (vor dem Bau geschrieben, mit Gegenprobe):
  passt_nicht   Block hat sich seit dem Zeichnen verändert (Straße verlegt) – der Generator teilt ihn dann selbst
  ohne_front    Grundstück ohne Straßenfront, das kein Hof ist (kein Zugang)
  hof_ohne_zugang  Hof (im Editor markiert) ohne Zugang: weder Front ab 6 m an der Straße (Gang) noch eine Durchfahrt im Haus davor bzw. daneben
                (Antwort vor 15:41: „Durchfahrt oder Gang, eins von beidem muss da sein. Wenn ein hof zugänge zu straßen hat, zählt das direkt als beides“)
  durchfahrt_lose  Durchfahrt, die nicht an der Straße liegt oder zu keinem Hof führt
  klein         Grundstück unter 30 m²
  offen_m       Länge der Linien, die keine Fläche schließen (fallen weg)
Aufruf: python3 tools/karte3/hand_uebernehmen.py <datei> [--nur-pruefen] [--ordner <arbeitsordner>] [--gegenprobe]
  --nur-pruefen: nur Teilung und Prüfung, nichts an Karte und Spieldatei
  --ordner: alles in einen Arbeitsordner schreiben (Test), Projektdateien bleiben unberührt
Rückgabewert 1, wenn die Datei nicht lesbar ist oder ein Block nicht passt."""
import datetime, json, os, shutil, subprocess, sys
import shapely
from shapely.geometry import LineString
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_teilung as GT

KLEIN = 30.0

GANG = GT.GANG          # 6 m: Hof mit eigener Front ab 6 m hat einen Gang zur Straße (SB13)
DF_ANSCHLUSS = 3.0      # m gemeinsame Grenze: die Durchfahrt führt durch das Haus in den Hof dahinter oder daneben

def pruefe(hand, stand, gegenprobe=False):
    H = hand['bloecke']; D = stand
    E = dict(bloecke=len(H), passt_nicht=[], ohne_front=[], hof_ohne_zugang=[], durchfahrt_lose=[], klein=[], offen_m=0.0, je_block={})
    K = json.load(open('art/karte3/karte.json')); Z, _ = GT.zugang(K, D); ZB = Z.buffer(GT.AN); shapely.prepare(ZB)
    gs = {}
    for g in D['grundstuecke']: gs.setdefault(str(g['block']), []).append(g)
    BL = {str(b['id']): GT.vv(b['p']) for b in D['bloecke']}
    alle_l = shapely.union_all([LineString([(l[0], l[1]), (l[2], l[3])]) for l in D['linien']]).buffer(.1) if D['linien'] else None   # einmal (Prüfer 1505, Befund 2)
    if alle_l is not None: shapely.prepare(alle_l)
    for bid, h in H.items():
        Pb = BL.get(bid)
        if Pb is None: E['passt_nicht'].append(bid); continue
        c = Pb.centroid
        if abs(Pb.area - h['flaeche']) > max(1.0, .005 * Pb.area) or ((c.x - h['mitte'][0]) ** 2 + (c.y - h['mitte'][1]) ** 2) ** .5 > 1.0:
            E['passt_nicht'].append(bid); continue
        G = gs.get(bid, [])
        if gegenprobe and G: G = [dict(G[0], art='innen')] + G[1:]
        of = [g['id'] for g in G if g['art'] == 'innen']
        PG = {g['id']: GT.vv(g['p']) for g in G}
        hz = []
        for g in G:
            if g['art'] != 'hof': continue
            P = PG[g['id']]
            if GT.front_laenge(P, ZB) >= GANG - .5: continue                       # Gang: zählt als Zugang (Grenze wie der Generator, GT.fehlerzahl: GANG − 0,5; Prüfer 1539, Befund 3)
            ok = False
            for x, y in h.get('durchfahrten', ()):
                q = shapely.Point(x, y)
                if q.distance(ZB.boundary) > .6 and not ZB.contains(q): continue        # nur Durchfahrten an der Straße (Prüfer 1539, Befund 2)
                if q.distance(P) < .5: ok = True; break                                 # Durchfahrt am Hof selbst (kurze Front)
                haus = [i for i, Q in PG.items() if Q.distance(q) < .5 and i != g['id']]
                if any(PG[i].boundary.intersection(P.boundary).length >= DF_ANSCHLUSS for i in haus): ok = True; break
            if not ok: hz.append(g['id'])
        dl = []
        for x, y in h.get('durchfahrten', ()):
            q = shapely.Point(x, y)
            if q.distance(ZB.boundary) > .6 and not ZB.contains(q): dl.append([x, y]); continue
            haus = [i for i, Q in PG.items() if Q.distance(q) < .5]
            hoefe = [PG[g['id']] for g in G if g['art'] == 'hof']
            if not any(PG[i].boundary.intersection(Hh.boundary).length >= DF_ANSCHLUSS or Hh.distance(q) < .5 for i in haus for Hh in hoefe): dl.append([x, y])
        E['hof_ohne_zugang'] += hz; E['durchfahrt_lose'] += dl
        kl = [g['id'] for g in G if GT.vv(g['p']).area < KLEIN]
        offen = 0.0
        for l in h['linien']:
            s = LineString([(l[0], l[1]), (l[2], l[3])])
            if alle_l is None: offen += s.length; continue
            offen += s.difference(alle_l).length
        E['ohne_front'] += of; E['klein'] += kl; E['offen_m'] += offen
        E['je_block'][bid] = dict(grundstuecke=len(G), hoefe=sum(g['art'] == 'hof' for g in G), ohne_front=len(of), hof_ohne_zugang=len(hz), durchfahrt_lose=len(dl), klein=len(kl), offen_m=round(offen, 1))
    E['offen_m'] = round(E['offen_m'], 1)
    return E

def lauf(cmd, env=None):
    r = subprocess.run(cmd, capture_output=True, text=True, env=dict(os.environ, **(env or {})))
    if r.returncode != 0: print(r.stdout[-2000:], r.stderr[-2000:]); raise SystemExit('Fehler in: ' + ' '.join(cmd))
    return r

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]
    if not a: raise SystemExit(__doc__)
    try:
        hand = json.load(open(a[0])); assert hand.get('version') == 1 and isinstance(hand.get('bloecke'), dict)
        for bid, h in hand['bloecke'].items(): assert int(bid) > 0 and len(h['mitte']) == 2 and all(len(l) == 4 for l in h['linien'])
    except Exception as e: print('Datei nicht lesbar:', e); sys.exit(1)
    ordner = a[a.index('--ordner') + 1] if '--ordner' in a else None
    ziel_hand = os.path.join(ordner, 'hand.json') if ordner else 'art/karte3/geo/hand.json'
    neu = os.path.join(ordner, 'stand-l2-neu.json') if ordner else 'art/karte3/geo/stand-l2-neu.json'
    if ordner: os.makedirs(ordner, exist_ok=True)
    if not ordner and os.path.exists(ziel_hand):                   # alte hand.json sichern (Prüfer 1505, Befund 8)
        os.makedirs('art/karte3/geo/hand-sicherung', exist_ok=True)
        shutil.copyfile(ziel_hand, 'art/karte3/geo/hand-sicherung/hand-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S') + '.json')
    if os.path.abspath(a[0]) != os.path.abspath(ziel_hand): shutil.copyfile(a[0], ziel_hand)
    r = lauf([sys.executable, 'tools/karte3/geo_teilung2.py', '--hand', ziel_hand, '--aus', neu])
    print(r.stdout.strip()); print(r.stderr.strip())
    E = pruefe(hand, json.load(open(neu)), '--gegenprobe' in a)
    print(json.dumps(E, ensure_ascii=False))
    if '--gegenprobe' in a: print('Gegenprobe (ein Grundstück als ohne Front gezählt) schlägt an:', len(E['ohne_front']) > len(pruefe(hand, json.load(open(neu)))['ohne_front'])); sys.exit(0)
    if E['passt_nicht']: print('Blöcke passen nicht mehr (Straße verlegt?):', E['passt_nicht'], '– nichts gebaut; im neuen Editor neu zeichnen.'); sys.exit(1)
    if E['hof_ohne_zugang'] or E['durchfahrt_lose']:                       # „eins von beidem muss da sein“ (Antwort vor 15:41): kein Bau ohne Zugang
        print('Nichts gebaut – Hof ohne Zugang:', E['hof_ohne_zugang'], 'Durchfahrt ohne Straße oder Hof:', E['durchfahrt_lose']); sys.exit(1)
    if '--nur-pruefen' in a: sys.exit(0)
    stand = os.path.join(ordner, 'stand-l2.json') if ordner else 'art/karte3/geo/stand-l2.json'
    shutil.copyfile(neu, stand)
    if ordner: print('Arbeitsordner: Karte und Spieldatei nicht gebaut (nur im Projekt).'); sys.exit(0)
    lauf([sys.executable, 'tools/karte3/geo_karte.py'])
    r = lauf([sys.executable, 'tools/karte3/stadt.py']); print(r.stdout.strip().splitlines()[-1])     # Nacht 18.11.: Spieldatei mit Häusern und Läden (stadt.py)
    r = lauf([sys.executable, 'tools/karte3/hand_editor.py']); print(r.stdout.strip())
    sys.exit(0)
